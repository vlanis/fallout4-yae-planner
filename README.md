# YAE Build Planner

A character build planner for the Fallout 4 mod [You Are Exceptional](https://www.nexusmods.com/fallout4/mods/76739) (YAE) by Augoeides. YAE replaces Fallout 4's perk chart with Fallout 3 / New Vegas-style skills, tag skills, traits, backgrounds and skill-gated perks. The planner lets you lay out a whole character before you play: S.P.E.C.I.A.L., tags, traits, background, skill points and perks. It keeps track of every budget the mod uses.

It is a single web page (`index.html`) with no install and no server. Download it and open it in any modern browser, or put it on any static web host.

## What it does

- **Uses the mod's own data.** Perk names, rank counts, requirements and descriptions are read from `You Are Exceptional.esp`, and the rules come from its scripts and MCM defaults. Nothing is guessed from forum posts.
- **Two rule sets.** *You Are Exceptional* (default) is the mod on its own. *LoreOut* applies the changes made by the LoreOut modpack: a +15 tag bonus instead of +20, 28 S.P.E.C.I.A.L. points at creation instead of 21, 118 perks with fewer ranks or different requirements, no skill-based weapon damage, and 41 backgrounds instead of 50. [LoreOut-vs-YAE.md](LoreOut-vs-YAE.md) lists every difference.
- **Calculates skills the way the mod does.** Each skill starts at 2 × its governing attribute + Luck (Gambling and Opportunity use Luck only). On top of that come your tag bonus, trait and background changes, and the points you spend. Skills are capped at 100.
- **Tracks every budget.**
  - Skill points: 10 + Intelligence per level, +3 with Educated, +10 per Equivalent Exchange rank. Each level-up is counted with the Intelligence and perks you had at that moment, exactly as in game.
  - Perk points: 1 per level, 2 on every fifth level.
  - S.P.E.C.I.A.L. points at creation: 21 (28 with the LoreOut rules).
  - Tag slots, trait picks and the background pick.
- **Shows requirements.** Hover over (or tap) any perk, trait, background, skill or attribute name for its in-game description. Perk requirements turn green when met and red when not.

## How to use it

Work from top to bottom; the page is laid out in the order you make choices in game.

1. **Rules.** At the top, pick *You Are Exceptional* or *LoreOut*.
2. **S.P.E.C.I.A.L.** Spend the creation points (21, or 28 with the LoreOut rules) with − and +. Tick *Bobblehead* when you plan to collect that attribute's bobblehead. Tick *You're SPECIAL!* on the one attribute you'll raise with that book: it adds 1, up to 10.
3. **Traits.** Pick 2 (3 once you take NeverEnding Backstory). Picked traits show their full text below the list. Traits that change skills, such as Extrovert or Vertically Challenged, apply to the skill cards right away.
4. **Backgrounds.** Pick 1. A card below shows its quote, skill changes, bonus perks and starting gear. Its bonus perks are free and appear as dashed "background" chips; perklines gain ranks at levels 1, 10 and 20. Below the list are the five Skill Packages (Military Training, Overprepared Outdoorsman, Social Butterfly, Unlawful Investigator, Walking Library): each gives +10 to one group of skills, with no perks or gear, and uses the same pick.
5. **General perks** and **SPECIAL perks** (the Training perks). Each Training rank costs a perk point and raises its attribute by 1. You can take one only while the attribute, counting the bobblehead, is below 10.
6. **Skills.**
   - **Tag** marks a tag skill (3 slots, 4 with Multitalented).
   - − / + or typing a number spends skill points.
   - *N perks* opens the skill's perks. Use − / + on a perk to add or remove ranks.
   - *Reset skill* (tap twice) refunds that skill's points and perks.
7. **Level.** Set your level in the sticky bar at the top. Everything else updates from it.
8. **Summary.** Reports the totals and any budget you've gone over.

### Reading the sticky bar

The bar at the top stays visible while you scroll. It shows:
- your level, and the skill points your next level-up will give;
- skill points left, perk points left and S.P.E.C.I.A.L. points left;
- tags used out of the tags available.

A number turns red when you're over budget. Once the S.P.E.C.I.A.L. section has scrolled away, a second row appears with all seven attribute values.

### When you took something matters

Skill points from a level-up use the Intelligence and Educated you had at that moment; the mod doesn't pay them back for earlier levels. So the planner asks when you took them:
- Each Intelligence Training rank, the Intelligence bobblehead and the You're SPECIAL! book (when it's on Intelligence) show a *taken at* / *found at* / *read at level* box on the Intelligence card.
- Educated shows one under General perks.

New picks use your current level. Change the number to match your plan. Something taken while at level N counts from the level-up to N+1.

### Pip-Boy Color

Like the in-game Pip-Boy, the page can be recolored. Click the round *Pip-Boy Color* button at the right of the Rules row and move the Red, Green and Blue sliders. Every color on the page follows: background, panels, titles, attribute letters and dimmed text. The exceptions are red for over budget and amber for tagged skills. *Default green* restores the original color. Very dark choices are brightened a little so text stays readable.

### Optional: trading skill points

YAE's menu lets you trade 25 skill points for 1 perk point. Use the counter under General perks to plan trades.

## Saving and sharing

- **Saved automatically.** Your build is stored in this browser. Opening the planner's plain address (without a `#b-…` code) starts a blank build; a *Resume last build* button at the top brings back the one you were working on. It stays until you change the blank build.
- **Reset can be undone.** After *Reset build*, the same *Resume last build* button brings the cleared build back.
- **The link is the build.** The page address ends with `#b-…`, a short code for the whole build (about 50 characters for a typical build). Copy the page address and anyone who opens it gets the same build. If you changed the Pip-Boy color, the address also ends with `-c` and the color's hex code (for example `-cffb642`), so they see your color too.
- **Save and share box.** *Copy build code* copies the code on its own. *Load code below* accepts a code or a full link. *Reset build* (tap twice) starts over.

## Limits

- Perk requirements are shown but not enforced. You can pick a perk whose requirements are red.
- The planner doesn't know your character's sex, so Male/Female requirements are grey. Paired perks are merged (for example Action Boy/Girl).
- S.P.E.C.I.A.L. changes from traits (for example Brains Over Brawn) are temporary effects in game. They don't change skills or requirements, so the planner doesn't add them.
- MCM options are assumed to be at their defaults (for example random skill points off, backgrounds on).
- Links made with this version may not open correctly after a future data update that reorders perks, traits or backgrounds.

## For developers

| Path | What it is |
|---|---|
| `index.html` | The whole app. The game data is embedded as JSON in `<script id="yaedata">`. |
| `tools/extract/` | Node scripts that read the installed mod and regenerate that JSON. See [its README](tools/extract/README.md). |
| `tests/planner.test.js` | jsdom smoke tests: `npm i jsdom`, then `node tests/planner.test.js`. |
| `TargetMods/` | Versions and SHA-256 checksums of the YAE and LoreOut files the data was read from. The mod files themselves aren't included. |
| `LoreOut-vs-YAE.md` | What the LoreOut modpack changes in YAE, perk by perk. |
| `CLAUDE.md` | Detailed notes on rules, data model and conventions. |

The mod requires Fallout 4 v1.10.163.
