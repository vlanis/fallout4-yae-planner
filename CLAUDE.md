# YAE Build Planner

A character build planner for the Fallout 4 mod **You Are Exceptional (YAE)** by Augoeides (Nexus mod 76739). YAE replaces Fallout 4's perk chart with Fallout 3 / New Vegas-style skills, tag skills, traits, backgrounds and skill-gated perks.

The planner is a single, self-contained web page. It has no build step at runtime, no framework and no backend.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: markup, CSS, JS, and the game data as JSON in `<script type="application/json" id="yaedata">`. |
| `tools/extract/` | Node scripts that read the installed mod and regenerate the JSON. See its README. Never hand-edit the JSON in `index.html`; change `gen.js` and rebuild. |
| `tests/planner.test.js` | jsdom smoke tests. Run `node tests/planner.test.js` (needs `npm i jsdom`; set `JSDOM_PATH` if it's installed elsewhere). |
| `LoreOut-vs-YAE.md` | Report: what LoreOut changes in YAE, and what the old planner data got wrong. |

The page is also published as a claude.ai artifact (the "YAE Build Planner" artifact). The artifact host has rules that the code already follows. Keep following them if it will be republished there:
- Use inline scripts and styles only. Fonts may load from Google Fonts. Any other network request is blocked.
- Don't use `alert`, `confirm`, `prompt` or downloads. Confirmations use a "tap again" pattern instead.
- Wrap `localStorage` access in try/catch.
- Call clipboard writes only from a click handler, with a fallback.

## Data source

All data comes from the installed mod in the LoreOut modpack (`G:\LoreOut`, MO2, profile `LoreOut`). YAE lives in `mods/You Are Exceptional - Skills and Perk Overhaul` (plugin, Papyrus sources under `Scripts/Source/User/YAE`, MCM config, `F4SE/Plugins/pppl.ini`).

There are two rule sets, chosen with a switch at the top of the page (`S.rs`):
- `y` (default, first button): `You Are Exceptional.esp` on its own, with MCM defaults.
- `l`: the final records after every override that loads later. These come from LoreOutPerks.esp and the other LoreOut patches, plus the YAE Damage Nerf patch.

Perk names, ranks, requirements and descriptions are the in-game ones. Rank count = the shorter of the NNAM chain and rank 1's DATA rank count. This handles a broken chain in YAE and LoreOut's half-cut chains.

## Look and layout

- Pip-Boy style: phosphor on near-black in dark mode, dark ink on pale paper in light mode. Fonts are VT323 (titles) and Share Tech Mono (body).
- **Pip-Boy Color**: every page color is a `color-mix()` of one variable, `--pip` (default `#3cff5a`). This covers background, panels, text, dimmed text, lines and highlights, in both modes through `light-dark()`. Only `--warn` (over budget) and `--tag` (tagged skills) are fixed, so they stay recognisable.
  - The rounded *Pip-Boy Color* button at the right of the Rules row opens a bubble (`#pipPop`) with Red/Green/Blue sliders and *Default green*.
  - `applyPip()` brightens picks whose brightest channel is below 110, so text stays readable; the sliders keep the exact value.
  - The color is a per-viewer preference, not part of `S`. It's stored in `localStorage` key `yae-pip` and in the URL.
  - Never add a literal color; derive new tokens from `--pip`.
- A sticky top bar shows level, skill points per level (what the next level-up pays), skill points left, perk points left, S.P.E.C.I.A.L. points left, and tags used out of available.
- A second row of the sticky bar (`#sbar`) shows the seven current attribute totals. It appears only while the S.P.E.C.I.A.L. section is scrolled up behind the bar (`syncSbar()` on scroll and resize).
- Sections in order: rules switch (header), S.P.E.C.I.A.L., Traits, Backgrounds, General perks (+ skill-point trade), SPECIAL perks, Skills (cards with expandable perk bubbles), Summary, Save and share.
- The layout is mobile-first: 44px touch targets, grids that collapse to one column, and `align-items:start` so expanding one card doesn't stretch its neighbours.

## Data model

All state lives in one object `S`. It is saved to `localStorage` under the key `yae-planner-v1`, and also kept in the page URL as `#b-<code>`, followed by `-c<rrggbb>` when the Pip-Boy color isn't the default (`syncHash()`, 300 ms after each `save()`, via `location.replace` so it adds no history entries). On load, and on `hashchange`, a code in the URL opens that build, and a color in the URL wins over the saved color (`fromHash()`; `colorIn()` finds the `-c` part). Without a code the page starts blank (keeping the saved rule set): the saved build is copied to `localStorage` key `yae-planner-prev` (`keepPrev()`), and a *Resume last build* button (`#resume`, `syncResume()` from `stats()`) offers it while the build is empty (`isEmpty()`). *Reset build* also calls `keepPrev()`, so a reset can be undone. The Save and share box copies and loads the same code; Load also accepts a full link.

**Build code** (`encode()` / `decode()`): a byte layout, base62-encoded (`0-9A-Za-z`) because the artifact host only passes a plain `#name` (letters, digits, hyphens) between the artifact link and `location.hash`. The first byte is the format version (2; version 1 had no book fields and still decodes). Then come:
- the rule set, the level, and the name as UTF-8;
- per attribute, one byte of creation − 1 and Training ranks, followed by a bobblehead mask;
- the Training and bobblehead levels, then the Educated level;
- the skill-point mask and values;
- the tag mask, the trait mask, the background index and trades;
- the perks, as varint(index gap × 16 + rank);
- version 2 adds the book (attribute index + 1, or 0) and the level it was read at.

Numbers are 7-bit varints. A typical build is about 50 characters; a heavy level-60 build is about 200.

**Indexes follow the order in `DATA`** (sections and perks, `NAMES`, `TRAITS`, `BGS`). If regenerating the data reorders or inserts entries, old links decode to the wrong picks. Bump the version byte in that case, and keep a decoder for the old version if links need to survive.

```js
S = {
  name, level,                 // level 1-300
  rs: "l" | "y",               // rule set
  spec: { S:{c,l,b,tl,bl}, ... }, // c = creation points (1-10), l = Training ranks (0-9), b = bobblehead,
                               // tl = level each Training rank was taken at, bl = level the bobblehead was found at
  edu: 2,                      // level Educated was taken at
  book: "" | "S".."L",         // attribute raised by the one "You're SPECIAL!" book
  bookLv: 1,                   // level the book was read at
  alloc: { "Handguns": 12 },   // skill points spent per skill (on top of everything else)
  tags: ["Handguns", ...],
  perks: { "Handguns::Pistol Proficiency": 2, "General::Educated": 1 },  // id -> picked rank
  traits: ["Big Chungus", ...],// YAE trait names (LoreOut display names come from data)
  bg: "Drug Dealer" | "",
  trade: 0                     // skill-point -> perk-point trades (25 for 1)
}
```

- **Perk ids** are `"<Section>::<Perk name>"`. The section is the one the in-game menu uses, from the separators in `yaePerks`, so Law Enforcer is under Influence. General perks use `General`. Bubble ids: `T::<trait>`, `B::<background>`, `SKILL::<skill>`, `ATTR::<letter>`.
- **`clean()`** validates every loaded or imported build. It maps old perk names through `DATA.alias` and moves perks to their current section. It matches typed trait names to the real list, drops a background that the rule set doesn't have, clamps ranks to the rule set, and deletes picked ranks of perks the background grants. Run all new state fields through it.

### `DATA` (generated)

- `skills`: `[{n, a (governing attribute letter), y (YAE description), l? (LoreOut description)}]`
- `attrs`: attribute letter → description (from the Training perks)
- `sections`: `[[section, [perk names in menu order]]]`; the first is `General`
- `perks`: name → `{y: ranks, l?: ranks}`; a rank is `[requirement tokens, description]`
- `traits`: `[{n, d, r (requirements), ln?, ld? (LoreOut name/description)}]`
- `bgs`: `[{n, q (quote), g (gear text), m {skill: +/-n}, p [[perk, perkline ranks]], x? (removed by LoreOut), k? (Skill Package)}]`. The five Skill Packages come last, so adding them kept old link indexes valid.
- `alias`: old planner perk names → current names

Requirement tokens: `Lv N`, `<Skill> N`, `<Attribute> N`, `<Attribute> at most N`, `<Perk> N`, `<PerkA> or <PerkB> N`, `Not <Perk>`, `Not Trait: X`, `Not Background: X`, `Male`, `Female`. They are checked by `reqOk()`.

## Rules as implemented (verified in the mod)

| Rule | Value | Where it comes from |
|---|---|---|
| Starting skill | 2 × governing attribute + 1 × Luck (Gambling, Opportunity: Luck only), cap 100. Raising an attribute later adds the same amounts | `SPECIALskillsEffectScript`, `yaeSPECIALmultiplier*` |
| Tag slots | 3, +1 with Multitalented (same bonus) | `yaeTagSkillsNumber` |
| Tag bonus | YAE 20, LoreOut 15 | `yaeTagSkillPointsIncrease` |
| Skill points per level | 10 + Intelligence × 1, +3 with Educated. **Not retroactive**: each level-up (`OnStoryIncreaseLevel`) pays with the base Intelligence and perks held at that moment, so something taken while at level N first counts on the level-up to N+1. The planner sums level by level (`perAt`, `intAt`, `eduAt`) using the recorded levels; new picks default to the current level and can be edited on the Intelligence card and under General perks | `SkillPointsScript`, `SkillPointsTriggerScript` and globals |
| Skill points at level 1 | 0 | `InitScript` |
| Equivalent Exchange | +10 skill points per rank | perk text |
| Perk points | 1 per level from level 2, 2 at every multiple of 5 | YAE's `pppl.ini` |
| Skill → perk point trade | 25 skill points for 1 perk point | `ControllerScript.SkillPointExchange*` |
| Training (SPECIAL) perks | 9 ranks, base attribute must be below 10, each costs a perk point, raises base by 1 | perk records, `QF_yaePerksQuest` |
| Bobblehead | raises base attribute by 1 (so it counts toward the Training cap and toward skills) and can reach 11 | YAE's `QF_PerksQuest` |
| You're SPECIAL! book | vanilla book, one per game: opens the S.P.E.C.I.A.L. menu for one point, raising one base attribute by 1 but not past 10. It counts toward the Training cap and, from the next level-up, toward Intelligence skill points. YAE recalculates skills when the level-up menu closes. The planner assumes the book is read before any bobblehead for that attribute (a bobblehead first could leave the attribute already at 10). | vanilla behaviour (book text is in localized strings, not readable from the plugin); `LevelUpMenuScript` |
| Traits | pick 2, +1 with NeverEnding Backstory | `yaeTraitsNumber` |
| Backgrounds | pick 1; skill changes; bonus perks are free (perklines rank up at levels 1/10/20, 2-rank at 1/10, Pre-war Presence at 1/5/10/15/20). Plus 5 Skill Packages (+10 to one skill group, no perks or gear) that `InitScript.AddBackgrounds` adds to the same menu in both rule sets; they take the same pick | `QF_yaeBackgroundsQuest` (stages 901-905 for packages), `SkillPointsTriggerScript`, `InitScript` |
| Skill cap | 100 | `PRKF/yaePerkMenu.ini` |
| S.P.E.C.I.A.L. at creation | YAE 21 points, LoreOut 28 (`RULES[rs].pool`); each attribute 1-10 | GMST `uSPECIALPoints` (the total, counting the 1 each attribute starts at): vanilla 28, LoreOutPerks.esp 35 |

Trait effects applied to numbers (`TFX`, `UNDERDOG` in the script):
- Extrovert: Influence, Persuasion and Zoology +10.
- Introvert: Hacking, Lockpicking and Stealth +10.
- Paranormal Paranoia: Barter, Gambling, Influence and Persuasion −10.
- Vertically Challenged: Stealth +25.
- Built Different: no Intelligence term in skill points per level.
- Underdog Adventure: fixed skill bases and no level-up skill points.

Trait S.P.E.C.I.A.L. changes are ability spells (temporary modifiers), so they don't affect base values, skills or requirements. They are not modelled.

Simplifications that remain:
- Only Intelligence gains and Educated carry a "taken at level". Equivalent Exchange pays a flat amount, so its timing doesn't matter. Built Different and Underdog Adventure are picked at the start.
- Requirements are shown (green, red, or grey for Male/Female), not enforced.
- The trait limit and background limit are enforced. Tags are enforced.
- The MCM "random skill points" option and the other MCM toggles are not modelled (defaults are assumed).

## Open decisions and gaps

1. **Enforce perk requirements?** For example, grey out a rank whose requirements aren't met.
2. **Character sex**: Male/Female requirements are grey. Gender-variant perks are merged ("Action Boy/Girl"). Party Girl needs level 3, Party Boy level 5.
3. **Vanilla perks unlocked by skill rank** (passive unlocks at key ranks; `SPECIALskillsPerksScript`): not shown yet.
4. **Trait SPECIAL modifiers** could be shown as an "effective" value.

## Testing

`tests/planner.test.js` loads `index.html` in jsdom and checks:
- skill formulas, tag bonuses per rule set, and point budgets;
- the trait limit, background skill changes and free perks;
- the rule switch;
- migration of old saved builds.

Patterns:
- Shim `window.CSS = { escape }`.
- Wait about 300 ms after load.
- Dispatch `change` on checkboxes and `click` on buttons.
- For bubbles, dispatch `pointerover` with `pointerType` `"mouse"`.

## Conventions

- Keep everything in one HTML file.
- Treat loaded and imported data as text: escape it with `esc()` before it goes into HTML.
- Wrap new event logic in the existing delegated `click` and `change` handlers. They dispatch on `data-*` attributes: `data-d`, `data-tag`, `data-rs` (reset skill), `data-rules`, `data-pr`, `data-ad`, `data-k`, `data-id`, `data-tr`, `data-bg`, `data-bob`.
- New state fields must be added to `encode()`/`decode()` too (append them and bump the version byte), or they won't survive a shared link.
- After a state change call `stats()` (which also refreshes the info bubble) and `save()` (which also updates the URL), and re-render only what changed where practical. Attribute, trait and background changes affect every skill value (`refreshAllSkills()`).
