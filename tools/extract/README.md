# Data extraction

Rebuilds the planner data in `index.html` from the installed mod (MO2 install at `G:/LoreOut`, profile `LoreOut`). Needs Node only.

Run in this folder, in order:

```
node scan.js        # maps the profile's plugins to mod folders -> loc.json
node perks.js       # every perk in the YAE perk menu, original and final -> perks.json
node bgscript.js    # backgrounds: skill changes and free perks from the quest script -> bgs.json
node skills.js      # skill descriptions -> skills.json
node gen.js         # builds yaedata.json (both rule sets) and prints mapping warnings
node build.js ../../index.html yaedata.json   # injects the data into the page
node conflicts.js   # optional: loose files in higher-priority mods that override YAE files
```

- `esp.js` is a minimal Fallout 4 plugin reader. `db.js` loads YAE plus every active plugin that has it as a master, in load order. "Original" means the record as `You Are Exceptional.esp` has it; "final" means after all overrides.
- Paths to the install and the YAE script sources are at the top of `scan.js`, `conflicts.js`, `bgscript.js` and `gen.js`.
- Rule numbers that come from scripts and MCM defaults (skill point formula, SPECIAL multipliers, tag bonus, perk points per level) are written into `DEF`, `MULT`, `RULES` and `PROG` in `index.html`. Recheck them by hand if the mod changes.
