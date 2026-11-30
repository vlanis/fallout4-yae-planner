# TargetMods

Copied on 2026-12-01 from the LoreOut install (`G:\LoreOut\mods`). These are the files the planner data was checked against.

| Path | Source mod folder (Nexus id, version) | What it is |
|---|---|---|
| `mods/You Are Exceptional - Skills and Perk Overhaul/` | same name (76739, 3.0.0.0s) | The original YAE mod, complete. It holds `You Are Exceptional.esp`, the Papyrus sources, the MCM config, `pppl.ini` and the perk menu ini. It also bundles its own copy of the Damage Nerf patch, which LoreOut doesn't use. |
| `mods/LoreOut/LoreOutPerks.esp` | `LoreOut Patches` (99136, 2.0.2.0) | LoreOut's perk patch. It overrides 159 YAE perks, 6 skill records, the tag bonus, the backgrounds list and 3 ability spells. |
| `mods/LoreOut/YAE - Damage Nerf Patch.esp` | `YAE Damage Nerf 1.18` (76739, 3.0.0.0i) | The copy LoreOut loads. It differs from the one inside the YAE folder and wins over it. It overrides 92 YAE perks and the skills perk. |
| `mods/LoreOut/LoreOutItemChanges.esp` | `LoreOut Patches` (99136, 2.0.2.0) | Mostly item changes. It is included because it also edits rank 1 of Lead Belly, a vanilla perk record that the YAE perk menu uses. |

Load order in the LoreOut profile: You Are Exceptional.esp → YAE_Munitions_Patch.esp → YAE - Damage Nerf Patch.esp → YAE + PBT Compatibility Patch.esp → … → LoreOutItemChanges.esp → LoreOutPerks.esp.

The LoreOut plugins have other masters (Fallout4.esm, the DLCs, and many other mods), so open them in xEdit together with a full load order.

`tools/extract` still reads from `G:\LoreOut`, not from this folder.

## File hashes (SHA-256)

[`SHA256SUMS.txt`](SHA256SUMS.txt) lists all 535 files under `mods/`. To check them, run this from this folder (Git Bash or any shell with `sha256sum`):

```
sha256sum -c SHA256SUMS.txt --quiet
```

It prints nothing when every file matches. The files the planner data comes from:

| File | SHA-256 |
|---|---|
| `mods/You Are Exceptional - Skills and Perk Overhaul/You Are Exceptional.esp` | `bfa5339530e8d8364843ed47cb42ad2da84894ce37a4a0f6870c342534022c7a` |
| `mods/You Are Exceptional - Skills and Perk Overhaul/YAE - Damage Nerf Patch.esp` (bundled, unused by LoreOut) | `cf72da0c9d50f2e6ff874fdb1af0e6eb617114effcfd43f1cd28956b8c4c6965` |
| `mods/You Are Exceptional - Skills and Perk Overhaul/MCM/Config/YAE/config.json` | `54d8660d009a176d4c70c9d71879069fe98cb95f7bc8e10af63c25157de763ff` |
| `mods/You Are Exceptional - Skills and Perk Overhaul/F4SE/Plugins/pppl.ini` | `d8d63ecf6f7e4b7adde03bed427d55b659b421e5d7ce97c5a9b3d1233c7f11b8` |
| `mods/You Are Exceptional - Skills and Perk Overhaul/PRKF/yaePerkMenu.ini` | `8821061b52520919c252cce9560cbbd98235d0e41c0d15914d8842d72b1b1e4e` |
| `mods/You Are Exceptional - Skills and Perk Overhaul/meta.ini` | `7fb9c1438e2b27e924f4bf987f2602fbdf5edb53c0e49a1639a29284d00cd1b7` |
| `mods/LoreOut/LoreOutPerks.esp` | `335b8cf5febc47633d855ae4b9a2955e2db2ba66a0ba8f6f5811590c776e9c2c` |
| `mods/LoreOut/YAE - Damage Nerf Patch.esp` | `b81d622e3bdbf8d8ee1b186ec98534c844064114c86f8f184da389ed340fdc15` |
| `mods/LoreOut/LoreOutItemChanges.esp` | `2757462736e107945af06592ef5e86a56e0098ffb943fca68820460633329652` |

The Papyrus sources under `Scripts/Source/User/YAE/` are covered by the manifest.

To rebuild the manifest after updating the mods, run this from this folder:

```
find mods -type f | LC_ALL=C sort | while IFS= read -r f; do sha256sum "$f"; done > SHA256SUMS.txt
```
