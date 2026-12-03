# LoreOut vs You Are Exceptional, and what the planner got wrong

Checked on 2026-11-30 against the LoreOut install at `G:\LoreOut` (MO2 profile `LoreOut`).

## Does LoreOut change YAE?

Yes. LoreOut doesn't replace any YAE files (scripts, MCM config, `pppl.ini` and the perk menu ini are untouched). All of its changes are plugin overrides that load after `You Are Exceptional.esp`:

| Plugin | What it changes in YAE |
|---|---|
| **LoreOutPerks.esp** (LoreOut Patches) | 159 perk records, 6 skill records, the tag-skill bonus global, the backgrounds list, 3 trait/perk ability spells, 120 recipes, and the game setting for S.P.E.C.I.A.L. points at creation |
| YAE - Damage Nerf Patch.esp (optional YAE file that LoreOut enables) | 92 perk records, the skills perk, 14 weapon-type spells |
| LoreOutWeaponChanges / ItemChanges / ArmorChanges / NPCs.esp | recipes, a food effect, the Blood Pack and Glowing Blood Pack effects, 2 armors, eyewear and companion lists |
| M8r Complex Sorter (+ part 2) | item names and recipe categories only (sorting) |
| YAE_Munitions_Patch, YAE + PBT Compatibility Patch | compatibility patches (they load before the LoreOut patches) |

### The differences that matter for a build

1. **Tag skill bonus: +15 instead of +20.** LoreOut sets `yaeTagSkillPointsIncrease` to 15. Multitalented's text follows it.
2. **28 S.P.E.C.I.A.L. points at creation instead of 21.** LoreOutPerks.esp sets the game setting `uSPECIALPoints` to 35 (vanilla 28). That total counts the 1 every attribute starts at, so 28 points are left to spend.
3. **Perks are trimmed.** 118 of 260 perks differ. 90 of them lose ranks: most 3-rank perks become 2 ranks, with higher skill requirements per rank (typically 15/30 instead of 10/20/30), and stronger effects per rank. Some become a single rank (Concentrated Fire, Cold Shoulder, Barrage of Bullets, Breaking Bad, Unlicensed Ordnance, Hotwire, Moving Target, Battalion Bravado, Lone Wanderer and others). The full list is below.
4. **General perks are easier to get.** Educated needs only Intelligence 3 (YAE: 3 in every attribute). Multitalented needs only Luck 3 at level 10. Concentrated Fire is one rank at level 7 with Perception 5. Critical Banker is 2 ranks (level 3 Luck 2, level 5 Luck 4).
5. **Weapon skills no longer scale damage.** YAE multiplies weapon damage by the weapon skill (skill/100, ×0.3 at 15 or below) for Artillery, Handguns, Longarms, Unarmed and Weaponry. LoreOut removes those 44 entries from the skills perk and rewrites the six skill descriptions (they now say the skill affects accuracy, not raw damage).
6. **9 backgrounds removed**, leaving 41: Brotherhood Scribe, Brotherhood Squire, the four Institute divisions, Mothman Cultist, Out-Of-Time Astronaut and Stray Atom Cat.
7. **Trait "Big Chungus" is renamed "The Fatman"** (same effect). Lone Wanderer's ability values change (and the perk becomes one rank).
8. **Law Enforcer needs Medicine instead of Influence and Opportunity.** It becomes 2 ranks (Medicine 30 at level 1, Medicine 50 at level 5) with ±15% / ±30% instead of ±10/20/30%. The game still lists it under Influence, so this looks like a mistake in LoreOut's patch.
9. Some LoreOut rank chains are half-edited. Zombie Hunter rank 2 still links to YAE's rank 3, Melting Point rank 1 still says 3 ranks, and Lead Belly is split across two LoreOut plugins. The planner takes the shorter of the chain and the rank count.
10. **Blood Pack and Glowing Blood Pack lose YAE's blood effect.** YAE gives all three blood items (Blood Pack, Glowing Blood Pack, Irradiated Blood) its `yaeEffect_RestoreHealthBlood`. On Survival difficulty, that effect quenches thirst for a (-Vampire-) Blood Drinker (1/2/3 stages by rank) and gives everyone else a disease effect. `LoreOutItemChanges.esp` restores the vanilla healing effects on the Blood Pack and the Glowing Blood Pack, and M8r Complex Sorter carries that version forward. So in LoreOut, Irradiated Blood is the only item that quenches vampire thirst. YAE's Chemistry Station recipe for it needs Pharmacist I (given automatically at Medicine 25): 3 Radstag Meat or 2 Yao Guai Meat, plus 1 Empty Blood Bag.

## What was wrong in the planner (checked against YAE itself)

| Rule | Planner had | The mod does | Source |
|---|---|---|---|
| Starting skill value | flat 5 | 2 × governing attribute + Luck (Gambling, Opportunity: Luck only), capped at 100 | `SPECIALskillsEffectScript`, `yaeSPECIALmultiplier*` globals, `yae<Attr>SkillsDisplay` lists |
| Tag bonus | 15 | 20 in YAE, 15 in LoreOut | `yaeTagSkillPointsIncrease` |
| Skill points per level | 15 + INT (+3 Educated) | **10** + INT × 1 (+3 Educated) | `SkillPointsScript`, `yaeBaseSkillPointsPerLevel` = 10 |
| Skill points at level 1 | 0 | 0 (correct) | `InitScript` |
| Perk points | not budgeted | 1 per level, 2 on every 5th level; Training ranks cost one; 25 skill points can be traded for 1 | YAE's `pppl.ini`, `ControllerScript` |
| SPECIAL perks | placeholder names | names were right ("Strength Training" etc.), 9 ranks, need base attribute below 10 | perk records |
| Bobblehead | counted toward the cap | correct, and it also raises skills (it raises the base value) | YAE's `QF_PerksQuest` |
| Multitalented 4th tag | open question | gets the normal tag bonus | perk text follows the global |
| "Below 50" damage penalty note | shown | not in the mod. YAE's threshold is 15, and LoreOut has no penalty | `yaePlayerSkillsPerk` |
| Traits | 3 | 24, pick 2 (+1 with NeverEnding Backstory) | `yaeTraitsDefault`, `yaeTraitsNumber` |
| Backgrounds | none | 50 (41 in LoreOut) plus 5 Skill Packages in both, pick 1, with skill changes and free perks | `yaeBackgroundsDefault`, `QF_yaeBackgroundsQuest`, `SkillPointsTriggerScript` |

Perk data compared with the plugin:
- **7 perks were missing:** Caravanner's Entourage (Barter), Fumbled Prosperity (Lockpicking), Pathological Parent (Medicine), Miss Fortune and Impatient Bodyguard (Opportunity), Unexpected Hospitality (Persuasion), Sticky Fingers (Pickpocket).
- **73 perks had at least one wrong requirement.** Most are small: the last rank of the SPECIAL perks is level 10, not 9, and prerequisite perks apply to rank 1 only. Some are real errors:
  - Reaper of Souls needs Opportunity 50/55/60, not "any skill".
  - Professional Pugilist needs Unarmed 30 and Gambling 30, not Brawl Proficiency rank 3. YAE also has a bug here: its record links into Brawl Proficiency's ranks.
  - Lecherous Lunges needs Sinister Skewer rank 1. Evisceration needs Wild Wrath 1 and Savage Strikes 1.
  - War Reserve Stockpile and Primeval Pallet have proper level steps.
  - Silent Steps rank 1 is level 3.
- **Papyrus Debugger** has 2 ranks, not 3.
- **Many names differ slightly**, for example Frozen Blight, Cola Aficionado, Commonwealth Cowpoke, Unlicensed Ordnance, Refined Reactor, and the (-Divine-)/(-Mutation-)/(-Vampire-) prefixes. Old saved builds are mapped to the new names.
- **Law Enforcer is an Influence perk.** It needs Influence and Opportunity 25/30/35 at levels 1/5/10. The old planner had it under Medicine with Medicine 30/35/40.
- **Perks exclude each other and backgrounds.** Many perks can't be taken with a background that grants them, or with traits like Hydrophobic and Guardian Angel. These are now shown as requirements.

Data bugs in YAE itself:
- Escaped Convict's description is a copy of Eccentric Electrician's. The script gives Gambling, Stealth, Survival and Weaponry +5, and Influence and Opportunity −5.
- Party Girl needs level 3 but Party Boy needs level 5.

## LoreOut perk changes, perk by perk

Format: YAE → LoreOut. Where only the numbers in the effect changed, the new LoreOut text is quoted.

### General

- **Concentrated Fire**: ranks 5 → 1. requirements: Lv 1, Perception 1 / Lv 3, Perception 3 / Lv 5, Perception 5 / Lv 7, Perception 7 / Lv 10, Perception 9 → Lv 7, Perception 5. new effect text, rank 1: “Mark them for death! Extra attacks on the same body part in V.A.T.S. receive a +25% bonus to accuracy and damage.”
- **Critical Banker**: ranks 5 → 2. requirements: Lv 1, Luck 1 / Lv 3, Luck 3 / Lv 5, Luck 5 / Lv 7, Luck 7 / Lv 10, Luck 9 → Lv 3, Luck 2 / Lv 5, Luck 4. new effect text, rank 2: “Your patience yields fruit in battle later. You may save 2 extra Critical Meters for use in V.A.T.S. as needed. When banked, there is also a 7% chance you could stock an additional Critical Meter!”
- **Educated**: requirements: Lv 1, Strength 3, Perception 3, Endurance 3, Charisma 3, Intelligence 3, Agility 3, Luck 3 → Lv 1, Intelligence 3. description reworded (same numbers)
- **Multitalented**: requirements: Lv 10, Strength 3, Perception 3, Endurance 3, Charisma 3, Intelligence 3, Agility 3, Luck 3 → Lv 10, Luck 3. new effect text, rank 1: “Whoever said three is the magic number was wrong! Upon taking this Perk, you may immediately tag another Skill, granting it a +15 bonus.”

### Artillery

- **Fluid Proficiency**: ranks 3 → 2. requirements: Lv 1, Artillery 10 / Lv 5, Artillery 20 / Lv 10, Artillery 30 → Lv 1, Artillery 15 / Lv 5, Artillery 30
- **Budget Blasters**: ranks 3 → 2. requirements: Lv 1, Artillery 10 / Lv 5, Artillery 20 / Lv 10, Artillery 30 → Lv 1, Artillery 15 / Lv 5, Artillery 30. new effect text, rank 2: “Hot, cold, melted? It's fully up to you. Guns that fire a liquid have a 30% chance to both refill spent ammo, and +15% better V.A.T.S. accuracy.”
- **Internal Inferno**: ranks 3 → 2. requirements: Lv 1, Artillery 30, Fluid Proficiency 1 / Lv 5, Artillery 35 / Lv 10, Artillery 40 → Lv 1, Artillery 30, Fluid Proficiency 1 / Lv 5, Artillery 50. new effect text, rank 1: “Turn all of their bodies into a living sauna! While using the Flamer, you deal +15% more damage with both its flames and Critical Strikes.”; rank 2: “Bathe them all with purifying hellfire! While using the Flamer, you now deal +30% more damage with both its flames and Critical Strikes.”
- **Arctic Assault**: ranks 3 → 2. requirements: Lv 1, Artillery 30, Fluid Proficiency 1 / Lv 5, Artillery 35 / Lv 10, Artillery 40 → Lv 1, Artillery 30, Fluid Proficiency 1 / Lv 5, Artillery 50. new effect text, rank 2: “Your icy fog claims souls as it drifts by. Cryolators now deal +30% damage and have +10% Critical Hit chance.”
- **Cold Shoulder**: ranks 3 → 1. requirements: Lv 1, Artillery 30, Budget Blasters 1 / Lv 5, Artillery 35 / Lv 10, Artillery 40 → Lv 1, Artillery 35, Budget Blasters 1. new effect text, rank 1: “You always take your ice puns way too literal. When using the Cryolator, you have a 10% chance to both cripple and/or stagger your victims.”
- **Heavy Proficiency**: ranks 3 → 2. requirements: Lv 1, Artillery 10 / Lv 5, Artillery 20 / Lv 10, Artillery 30 → Lv 1, Artillery 15 / Lv 5, Artillery 30. new effect text, rank 1: “Your countless empty cartridges cover the battlefield. When using Heavy Guns, you deal +15% damage and have +10% better hip-fire accuracy.”; rank 2: “Bigger always means better! When using Heavy Guns, you deal +30% damage and have +20% better hip-fire accuracy.”
- **Macho Machinery**: ranks 3 → 2. requirements: Lv 1, Artillery 10 / Lv 5, Artillery 20 / Lv 10, Artillery 30 → Lv 1, Artillery 15 / Lv 5, Artillery 30. new effect text, rank 1: “Your muscles are adapting to the weight. While using Heavy Guns, your range and ability to charge the Critical Meter is improved by +15%.”
- **Steadfast Soldier**: ranks 3 → 2. requirements: Lv 1, Artillery 30, Heavy Proficiency 1 / Lv 5, Artillery 35 / Lv 10, Artillery 40 → Lv 1, Artillery 30, Heavy Proficiency 1 / Lv 5, Artillery 50. new effect text, rank 1: “Heavy gear makes for some heavy gains. While using Heavy Guns, your defense and V.A.T.S. Action Point consumption is improved by +15%.”; rank 2: “Scars and cuts are just part of the job. While using a Heavy Guns, your defense and V.A.T.S. Action Point consumption is improved by +30%.”
- **Barrage of Bullets**: ranks 3 → 1. requirements: Lv 1, Artillery 30, Macho Machinery 1 / Lv 5, Artillery 35 / Lv 10, Artillery 40 → Lv 1, Artillery 35, Macho Machinery 1. new effect text, rank 1: “More force than they could ever hope to handle. Heavy Guns have a 10% chance to stagger enemies, and pierce through 20% of their defenses.”

### Barter

- **Founder's Discount**: ranks 3 → 2. requirements: Lv 1, Barter 20, Influence 20, Not Background: Misplaced Minuteman / Lv 3, Barter 25, Influence 25, Not Background: Misplaced Minuteman / Lv 5, Barter 30, Influence 30, Not Background: Misplaced Minuteman → Lv 1, Barter 30 / Lv 3, Barter 50. new effect text, rank 1: “You literally made the entire business for them from scratch, why should you pay more? The prices of Settlement vendors are 25% in your favor.”; rank 2: “If they're dealing on your turf, they play by your rules. The prices of Settlement vendors are 50% in your favor.”

### Chemistry

- **Breaking Bad**: ranks 3 → 1. requirements: Lv 1, Chemistry 25, Gambling 25, Not Background: Drug Dealer / Lv 5, Chemistry 35, Gambling 35, Not Background: Drug Dealer / Lv 10, Chemistry 45, Gambling 45, Not Background: Drug Dealer → Lv 1, Chemistry 25, Gambling 25
- **Jolly Green Giant Slayer**: ranks 3 → 2. requirements: Lv 1, Chemistry 25, Science 25 / Lv 5, Chemistry 30, Science 30 / Lv 10, Chemistry 35, Science 35 → Lv 1, Chemistry 30 / Lv 5, Chemistry 50
- **Melting Point**: ranks 3 → 2. requirements: Lv 1, Chemistry 30 / Lv 5, Chemistry 35 / Lv 10, Chemistry 40 → Lv 1, Chemistry 30 / Lv 5, Chemistry 50. new effect text, rank 1: “Acid showers aren't exactly healthy. When using Acid Soakers, you have both +10% damage and hip-fire accuracy.”

### Demolitions

- **Unlicensed Ordnance**: ranks 3 → 1. requirements: Lv 1, Demolitions 25, Gambling 25 / Lv 5, Demolitions 35, Gambling 35 / Lv 10, Demolitions 45, Gambling 45 → Lv 5, Demolitions 25, Gambling 25. description reworded (same numbers)
- **Pyromaniac**: ranks 3 → 2. requirements: Lv 1, Demolitions 30 / Lv 5, Demolitions 35 / Lv 10, Demolitions 40 → Lv 1, Demolitions 30 / Lv 5, Demolitions 50. new effect text, rank 1: “Your infatuations never stopped with just matches. You deal +10% damage with fire-based weapons, and +30% for Molotov Cocktail flames!”; rank 2: “Here comes some very warm greetings, my friend! You now deal +20% damage with fire-based weapons, and +60% for Molotov Cocktail flames!”
- **Stay Frosty**: ranks 3 → 2. requirements: Lv 1, Demolitions 30 / Lv 5, Demolitions 35 / Lv 10, Demolitions 40 → Lv 1, Demolitions 30 / Lv 5, Demolitions 50. new effect text, rank 2: “Ice to meet you. Will you be free-zer later? You now deal +20% damage with cold-based weapons. This is +30% for Cryogenic bombs!”
- **Dynamite Performance!**: ranks 3 → 2. new effect text, rank 1: “You just can't wait for that loud boom! Grenades can now be shot at while in V.A.T.S., causing them to explode for an additional +15% damage!!”; rank 2: “Your impatience while in battle is well rewarded! Grenades can now be shot at while in V.A.T.S., causing them to explode for an additional +30% damage!!”
- **KABOOM Cognoscente**: ranks 3 → 2. requirements: Lv 1, Demolitions 30 / Lv 5, Demolitions 40 / Lv 10, Demolitions 50 → Lv 1, Demolitions 30 / Lv 5, Demolitions 50. new effect text, rank 1: “Why waste ammo double tapping your enemies, when you could just end the fight with one try? Your damage with all explosives has been increased by +25%.”; rank 2: “You never want that beautiful, deafening loud shriek in your ears to ever stop! Your damage with all explosives is now been increased by +50%!”
- **Gigaton of Gunpowder**: ranks 3 → 2. requirements: Lv 1, Demolitions 30, Not Background: Shipwrecked Pirate / Lv 5, Demolitions 40, Not Background: Shipwrecked Pirate / Lv 10, Demolitions 50, Not Background: Shipwrecked Pirate → Lv 1, Demolitions 25 / Lv 5, Demolitions 50

### Engineering

- **Massachusetts Oil Tycoon**: ranks 3 → 2
- **Hotwire**: requirements: Lv 1, Engineering 25, Not Background: Foreign Infiltrator → Lv 1, Engineering 25. description reworded (same numbers)
- **Heavy Duty Hustle**: ranks 3 → 2. requirements: Lv 1, Engineering 30, Not Background: Stray Atom Cat / Lv 5, Engineering 40, Not Background: Stray Atom Cat / Lv 10, Science 50, Not Background: Stray Atom Cat → Lv 1, Engineering 25 / Lv 5, Engineering 50
- **Strong DeTURRET**: ranks 3 → 1. requirements: Lv 1, Engineering 30, Not Background: Machinist Extraordinaire / Lv 3, Engineering 40, Not Background: Machinist Extraordinaire / Lv 5, Engineering 50, Not Background: Machinist Extraordinaire → Lv 1, Engineering 30. description reworded (same numbers)

### Fitness

- **Rapid Recovery**: ranks 3 → 2
- **Moving Target**: ranks 3 → 1. requirements: Lv 1, Fitness 30 / Lv 5, Fitness 35 / Lv 10, Fitness 40 → Lv 6, Fitness 50. new effect text, rank 1: “Your serpentine swagger is swift! While moving, both Damage and Energy Resistances are increased by +25. These bonuses are doubled when sprinting.”
- **Shoelace Express**: ranks 3 → 2
- **Rubber Muscles**: ranks 3 → 2

### Gambling

- **Idiot Savant**: requirements: Lv 3, Gambling 30 / Lv 5, Gambling 40 / Lv 7, Gambling 50 → Lv 3, Gambling 30, Intelligence at most 3 / Lv 5, Gambling 40, Intelligence at most 2 / Lv 7, Gambling 50, Intelligence at most 1. description reworded (same numbers)

### Gunsmithery

- **Doctor Feelgood**: requirements: Lv 1, Gunsmithery 25, Medicine 25, Not Background: Medical Practitioner → Lv 1, Gunsmithery 25, Medicine 25. description reworded (same numbers)
- **Handmade Havoc**: description reworded (same numbers)
- **War Reserve Stockpile**: ranks 3 → 1. requirements: Lv 1, Gunsmithery 25, Gambling 25, Handmade Havoc 1 / Lv 5, Gunsmithery 35, Gambling 35 / Lv 10, Gunsmithery 45, Gambling 45 → Lv 5, Gunsmithery 25, Gambling 25, Handmade Havoc 1
- **Modern Warfare**: requirements: Lv 1, Gunsmithery 15 / Lv 5, Gunsmithery 30 / Lv 10, Gunsmithery 50 → Lv 1, Gunsmithery 30 / Lv 5, Gunsmithery 50 / Lv 10, Gunsmithery 65. description reworded (same numbers)
- **Scrapyard Solutions**: description reworded (same numbers)
- **Firearm Calibration**: ranks 3 → 1. requirements: Lv 1, Gunsmithery 30 / Lv 5, Gunsmithery 50 / Lv 10, Gunsmithery 70 → Lv 1, Gunsmithery 50. new effect text, rank 1: “Regular maintenance of your equipment is important. Hip-fire accuracy with all firearms is increased by +25%.”

### Hacking

- **EXE.cutioner**: ranks 3 → 2. requirements: Lv 1, Hacking 25, Engineering 25 / Lv 5, Hacking 30, Engineering 30 / Lv 10, Hacking 35, Engineering 35 → Lv 1, Hacking 30 / Lv 5, Hacking 35

### Handguns

- **Brimstone Believer**: new effect text, rank 1: “Bright as day, before guiding foes into darkness. Craft a new receiver that makes the Flare Gun explode on impact, igniting those nearby for 5 seconds. While caught on fire, enemies have 15% reduced Energy Resist. The Flare Gun and its ammunition may be crafted at any chem workbench.”; rank 2: “Your sending out an S.O.S. ... but not for you! Everything set ablaze from a flare now stays that way for 6 seconds. While caught on fire, enemies must endure a 30% decreased Energy Resist.”; rank 3: “Pull the trigger, and baptize them in purifying hellfire! All flames birthed by flares now last for a total of 7 seconds. While caught on fire, enemies suffer from 50% lowered Energy Resist.”
- **Pistol Proficiency**: ranks 3 → 2. requirements: Lv 1, Handguns 10 / Lv 5, Handguns 20 / Lv 10, Handguns 30 → Lv 1, Handguns 15 / Lv 5, Handguns 30. new effect text, rank 1: “Your most trusted sidearm, that's been there since the very beginning. When using Pistols, you gain +15% to damage and hit chance in V.A.T.S.”; rank 2: “Small, yet very fierce. When using Pistols, you now have +30% to damage and +20% to hit chance in V.A.T.S.”
- **Hollowed Shots**: ranks 3 → 2. requirements: Lv 1, Handguns 10 / Lv 5, Handguns 20 / Lv 10, Handguns 30 → Lv 1, Handguns 15 / Lv 5, Handguns 30. new effect text, rank 1: “Where you're aiming is just as important as anything else. Pistols have a slight chance to inflict minor bleed, and deal +15% damage with sneak attacks.”; rank 2: “Small wounds can quickly make for very huge problems. Pistols have a decent chance to inflict medium bleed, and deal +30% damage with sneak attacks.”
- **Target Practice**: ranks 3 → 2. requirements: Lv 1, Handguns 30, Pistol Proficiency 1 / Lv 5, Handguns 35 / Lv 10, Handguns 40 → Lv 1, Handguns 30, Pistol Proficiency 1 / Lv 5, Handguns 50. new effect text, rank 1: “Hit further and much more often! While using Pistols, your hip-fire accuracy and Action Point costs in V.A.T.S. are improved by +15%.”; rank 2: “Multiple targets are not an issue! While using Pistols, your hip-fire accuracy and Action Point costs in V.A.T.S. are now improved by +30%.”
- **Take It Away!**: ranks 3 → 1. requirements: Lv 1, Handguns 30, Hollowed Shots 1 / Lv 5, Handguns 35 / Lv 10, Handguns 40 → Lv 1, Handguns 35, Hollowed Shots 1. description reworded (same numbers)
- **Revolver Proficiency**: ranks 3 → 2. requirements: Lv 1, Handguns 10 / Lv 5, Handguns 20 / Lv 10, Handguns 30 → Lv 1, Handguns 15 / Lv 5, Handguns 30
- **Cylinder Specialist**: ranks 3 → 2. requirements: Lv 1, Handguns 10 / Lv 5, Handguns 20 / Lv 10, Handguns 30 → Lv 1, Handguns 10 / Lv 5, Handguns 30. new effect text, rank 2: “Six rounds to put you six feet under. Revolvers now have a 33% chance to recover ammo after firing the last shot, and reload 20% faster.”
- **Saturday Night Special**: ranks 3 → 2. requirements: Lv 1, Handguns 30, Revolver Proficiency 1 / Lv 5, Handguns 35 / Lv 10, Handguns 40 → Lv 1, Handguns 30, Revolver Proficiency 1 / Lv 5, Handguns 50. new effect text, rank 1: “Cheap to make, but it gets the job done. Revolvers have a +3% chance to Critical Hit, and they consume -15% less Action Points in V.A.T.S.”; rank 2: “Time to paint the town a deep red. Revolvers now have a +5% chance to Critical Hit, and they consume -25% less Action Points in V.A.T.S.”
- **Hand Cannoneer**: ranks 3 → 2. requirements: Lv 1, Handguns 30, Cylinder Specialist 1 / Lv 5, Handguns 35 / Lv 10, Handguns 40 → Lv 1, Handguns 30, Cylinder Specialist 1 / Lv 5, Handguns 50. new effect text, rank 1: “It always packs one hell of a kick! When using Revolvers, you have +15% to Critical Strike damage, and a 10% chance to inflict stagger.”; rank 2: “You only need one good clean shot. When using Revolvers, you have +30% to Critical Strike damage, and a 15% chance to inflict stagger.”
- **Magnum Opus**: new effect text, rank 1: “The epitome of heavy hitters! Revolver stagger chance is doubled, have further reduced Action Point cost in V.A.T.S. and deal +15% damage when not aiming!”
- **The Big Bang**: new effect text, rank 1: “You only need one good clean shot. Revolvers lose -30% Accuracy, but gain +10% to Critical Hit Chance and +25% damage boost with Critical Strikes.”
- **Shaken Not Stirred**: requirements: Lv 10, Handguns 30, Gambling 30, Not Background: Secret Agent → Lv 10, Handguns 30, Gambling 30. new effect text, rank 1: “Your sophisticated charm is as deadly as your choice of weapon. While influenced by alcohol, speech checks and sneaking are easier, while you also deal +15% more damage with silenced pistols.”

### Influence

- **Battalion Bravado**: ranks 3 → 1. requirements: Lv 1, Influence 30, Not Background: Discharged Soldier / Lv 5, Influence 35, Not Background: Discharged Soldier / Lv 10, Influence 40, Not Background: Discharged Soldier → Lv 1, Influence 50. new effect text, rank 1: “Your friends are taught to aim their firearms against the most sensitive locations. Humanoid companions are +20% more accurate in battle, and have a +13% chance to Critical Strike.”
- **Law Enforcer**: ranks 3 → 2. requirements: Lv 1, Influence 25, Opportunity 25 / Lv 5, Influence 30, Opportunity 30 / Lv 10, Influence 35, Opportunity 35 → Lv 1, Medicine 30 / Lv 5, Medicine 50. new effect text, rank 1: “Stop right there, criminal scum! I'm onto your foul ways! You deal +15% damage to and take -15% less damage from raiders, gunners and triggermen.”; rank 2: “War never changes. Relate this to those who are wicked. You deal +30% damage to and take -30% less damage from raiders, gunners and triggermen.”

### Lockpicking

- **Scrounger**: ranks 3 → 2. requirements: Lv 1, Lockpicking 30 / Lv 3, Lockpicking 35 / Lv 5, Lockpicking 40 → Lv 3, Lockpicking 30 / Lv 7, Lockpicking 35

### Longarms

- **Rifle Proficiency**: ranks 3 → 2. requirements: Lv 1, Longarms 10 / Lv 5, Longarms 20 / Lv 10, Longarms 30 → Lv 1, Longarms 15 / Lv 5, Longarms 30. new effect text, rank 1: “Like shooting fish in a barrel. When using Rifles, you gain +15% damage, and some increase to hip-fire accuracy.”; rank 2: “The longer your barrel, the shorter their lifespan. When using Rifles, you now have +30% damage, and a decent increase to hip-fire accuracy.”
- **Longarm of the Law**: ranks 3 → 2. requirements: Lv 1, Longarms 10 / Lv 5, Longarms 20 / Lv 10, Longarms 30 → Lv 1, Longarms 15 / Lv 5, Longarms 30. new effect text, rank 1: “Justice from afar. When using Rifles, your hit chance in V.A.T.S. increases by 15%, and there is a 15% chance to cripple a limb.”; rank 2: “About to be dead weight. When using Rifles, your hit chance in V.A.T.S. increases by +20%, and there is a 30% chance to cripple a limb.”
- **Suppressing Fire!**: ranks 3 → 1. new effect text, rank 1: “Locked and loaded! Rifles have a chance to stagger those hit, and consume -25% less Action Points while in V.A.T.S.”
- **Sharpshooter**: ranks 3 → 2
- **Downtown Sniper**: new effect text, rank 1: “The further away they are, the better. Rifles gain strong range, deal +10% damage between 40 to 70 yards, and +20% damage beyond 70+ yards.”
- **Shotgun Proficiency**: ranks 3 → 2. requirements: Lv 1, Longarms 10 / Lv 5, Longarms 20 / Lv 10, Longarms 30 → Lv 1, Longarms 10 / Lv 5, Longarms 30
- **Pump Action Hero**: ranks 3 → 2. new effect text, rank 1: “You only need a few shells to storm a fort. When using Shotguns, you charge the Critical Meter a bit faster, and have +15% increased range.”; rank 2: “Just one shell can release mayhem. When using Shotguns, you now charge the Critical Meter a somewhat faster, and have +30% increased range.”
- **Shellslinger**: ranks 3 → 2. requirements: Lv 1, Longarms 30, Shotgun Proficiency 1 / Lv 5, Longarms 35 / Lv 10, Longarms 40 → Lv 1, Longarms 30, Shotgun Proficiency 1 / Lv 5, Longarms 40. new effect text, rank 2: “Load in the red, then make all of them dead! Shotguns now reload +20% faster, while attacks in V.A.T.S. consume 30% less Action Points!”
- **Lethal Force**: ranks 3 → 2. requirements: Lv 1, Longarms 30, Pump Action Hero 1 / Lv 5, Longarms 35 / Lv 10, Longarms 40 → Lv 1, Longarms 30, Pump Action Hero 1 / Lv 5, Longarms 40
- **Point Blank**: new effect text, rank 1: “Your distance matters! Shotguns use less Action Points, and deal up to +30% damage within 30 feet. The closer they are, the stronger your shots.”

### Medicine

- **Plague Doctor**: ranks 3 → 2. requirements: Lv 1, Medicine 10 / Lv 5, Medicine 20 / Lv 10, Medicine 30 → Lv 1, Medicine 15 / Lv 5, Medicine 30. new effect text, rank 1: “Sickness is often just a tiny step beyond healthy. You possess +25% poison resistance, and deal +25% damage against already poisoned foes.”
- **Prescribed Overdose**: new effect text, rank 1: “Most medical professionals avoid oxygen bubbles in their needles, while others actively seek them. The damage caused by the Syringer raises by +15%, halved for its durations and effects.”; rank 2: “They're going to need 30 cc's of pain, stat! Don't worry though, you've got their needs covered. The damage provided by the Syringer increases by +30%, halved for its durations and effects.”; rank 3: “All of your enemies health issues have been thoroughly evaluated. Estimated time of death: now. The damage inflicted by the Syringer improves by +50%, halved for its durations and effects.”
- **Pharmaceutical Studies**: ranks 3 → 1. requirements: Lv 1, Medicine 25, Gambling 25, Not Background: Institute BioScience Division / Lv 5, Medicine 35, Gambling 35, Not Background: Institute BioScience Division / Lv 10, Medicine 45, Gambling 45, Not Background: Institute BioScience Division → Lv 1, Medicine 25, Gambling 25
- **Advantageous Allergy**: ranks 3 → 2. requirements: Lv 1, Medicine 30, Gambling 30 / Lv 5, Medicine 40, Gambling 40 / Lv 10, Medicine 50, Gambling 50 → Lv 1, Medicine 30, Gambling 30 / Lv 5, Medicine 50, Gambling 50
- **Emergency Medical Attention**: requirements: Lv 1, Medicine 30 / Lv 5, Medicine 35 / Lv 10, Medicine 40 → Lv 1, Medicine 30 / Lv 5, Medicine 40 / Lv 10, Medicine 50
- **Pale Ambitions**: ranks 3 → 1. requirements: Lv 1, Medicine 25, Fitness 25 / Lv 5, Medicine 30, Fitness 30 / Lv 10, Medicine 35, Fitness 35 → Lv 10, Medicine 35. new effect text, rank 1: “Hit them at their weakest! You deal +10% damage to those below 50% health or +20% damage to those below 35% health.”
- **Scaly Skinned**: ranks 3 → 2. requirements: Lv 1, Medicine 30, Gambling 30, Not Background: Carnival Freak / Lv 5, Medicine 50, Gambling 50, Not Background: Carnival Freak / Lv 10, Medicine 70, Gambling 70, Not Background: Carnival Freak → Lv 1, Medicine 30, Gambling 30 / Lv 5, Medicine 50, Gambling 50
- **Adamantium Skeleton**: ranks 3 → 2

### Opportunity

- **Swift Learner**: ranks 3 → 2. requirements: Lv 1, Opportunity 20 / Lv 5, Opportunity 35 / Lv 10, Opportunity 50 → Lv 1, Opportunity 15 / Lv 5, Opportunity 30. new effect text, rank 1: “Knowledge is power! Prepare to expand your mental realm! Activities outside of combat earn an additional +25% XP.”; rank 2: “The wastes are vast, something new always awaits you. Activities outside of combat earn an additional +50% XP.”
- **Better Criticals**: ranks 3 → 2
- **Ricochet**: ranks 3 → 1. requirements: Lv 1, Opportunity 30 / Lv 5, Opportunity 50 / Lv 10, Opportunity 70 → Lv 5, Opportunity 50. description reworded (same numbers)

### Persuasion

- **Confirmed Bachelor**: ranks 3 → 1. new effect text, rank 1: “They may have misinterpreted your friendliness, but that doesn't mean you won't take advantage of them. Against men, you deal +10% more damage, and they are somewhat easier to persuade.”
- **Black Widow**: ranks 3 → 1. requirements: Lv 1, Persuasion 30, Influence 30, Female / Lv 5, Persuasion 35, Influence 35, Female / Lv 10, Persuasion 40, Influence 40, Female → Lv 5, Persuasion 35, Influence 35, Female. new effect text, rank 1: “Your allure is dangerous to more than just their eager eyes. Against men, you deal +10% more damage, and they are somewhat easier to persuade.”
- **Cherchez La Femme**: ranks 3 → 1. new effect text, rank 1: “They may have misinterpreted your friendliness, but that doesn't mean you won't take advantage of them. Against women, you deal +10% more damage, and they are somewhat easier to persuade.”

### Pickpocket

- **Yoink!**: ranks 3 → 2. requirements: Lv 1, Pickpocket 25, Not Background: Lowlife Legerdemain / Lv 5, Pickpocket 50, Not Background: Lowlife Legerdemain / Lv 10, Pickpocket 75, Not Background: Lowlife Legerdemain → Lv 3, Pickpocket 50 / Lv 9, Pickpocket 50. description reworded (same numbers)
- **Quickened Cutpurse**: ranks 3 → 2. requirements: Lv 1, Pickpocket 30 / Lv 5, Pickpocket 35 / Lv 10, Pickpocket 40 → Lv 1, Pickpocket 30 / Lv 5, Pickpocket 50

### Salvage

- **Compost Crofter**: requirements: Lv 1, Salvage 15, Not Background: Rural Farmhand → Lv 1, Salvage 15. description reworded (same numbers)
- **Funky Fabrications**: requirements: Lv 5, Salvage 25, Not Background: Workshop Welder / Lv 10, Salvage 50, Not Background: Workshop Welder → Lv 5, Salvage 25 / Lv 10, Salvage 50. description reworded (same numbers)
- **Garbage Genius**: ranks 3 → 1. requirements: Lv 1, Salvage 25, Gambling 25, Funky Fabrications 1, Not Background: Institute Facilities Division / Lv 5, Salvage 35, Gambling 35, Funky Fabrications 1, Not Background: Institute Facilities Division / Lv 10, Salvage 45, Gambling 45, Funky Fabrications 1, Not Background: Institute Facilities Division → Lv 1, Salvage 25, Gambling 25, Funky Fabrications 1
- **Repurposed Pipes**: requirements: Lv 1, Salvage 25, Not Background: Escaped Convict, Not Background: Plumber From Another Mother → Lv 1, Salvage 25. description reworded (same numbers)
- **Zombie Hunter**: ranks 3 → 2. requirements: Lv 1, Salvage 25, Survival 25 / Lv 5, Salvage 30, Survival 30 / Lv 10, Salvage 35, Survival 35 → Lv 7, Salvage 30 / Lv 12, Salvage 45. new effect text, rank 1: “They always seem to guard the nicest junk parts. You deal +15% more damage to all ghouls, with this bonus damage doubled against their limbs.”; rank 2: “Teach them that is your apocalypse, not their's! You deal +30% more damage to all ghouls, with this bonus damage doubled against their limbs.”

### Science

- **Backyard Batteries**: requirements: Lv 1, Science 15, Not Background: Eccentric Electrician / Lv 5, Science 30, Not Background: Eccentric Electrician → Lv 1, Science 15 / Lv 5, Science 30. description reworded (same numbers)
- **Power Source Production**: ranks 3 → 1
- **Sci-Fi Shenanigans**: requirements: Lv 1, Science 15, Not Background: Institute Advanced Systems Division / Lv 5, Science 30, Not Background: Institute Advanced Systems Division / Lv 10, Science 50, Not Background: Institute Advanced Systems Division → Lv 1, Science 15 / Lv 5, Science 30 / Lv 10, Science 50
- **Nuclear Fanatic**: new effect text, rank 1: “You are enthralled by the emerald brilliance that most know as radiation. Your curiosity with the mysterious atom grants you +15% damage with any attack that uses such a strange light.”; rank 2: “Condemned as an invisible plague, yet you know that radiation secretly guides this ignorant world to its real form! Your true studies of the atom now grants you an extra +30% damage with any attack that releases such holy beams.”; rank 3: “Your unwavering worship of the emerald divinity has provided you with insight into the irradiated realm. Your devotion to the unseen atom now grants you an extra +50% damage with any attack that unleashes such sacred blasts.”
- **Refined Reactor**: ranks 3 → 2. requirements: Lv 1, Science 30, Not Background: Brotherhood Squire / Lv 5, Science 50, Not Background: Brotherhood Squire / Lv 10, Science 70, Not Background: Brotherhood Squire → Lv 1, Science 30 / Lv 5, Science 50
- **Nerd Rage!**: ranks 3 → 2. requirements: Lv 1, Science 30, Gambling 30, Not Background: Out-Of-Time Astronaut / Lv 5, Science 35, Gambling 35, Not Background: Out-Of-Time Astronaut / Lv 10, Science 40, Gambling 40, Not Background: Out-Of-Time Astronaut → Lv 5, Science 30, Gambling 30 / Lv 13, Science 40, Gambling 40, Not Background: Out-Of-Time Astronaut. new effect text, rank 1: “Genius is ANGRY! Genius crush puny, inadequate foes! Whenever you're at 30% health or lower, you gain +30 damage resist and also deal +25% more damage. Furthermore, when health drops below this threshold time temporarily slows.”; rank 2: “With enough stress, even patience can surpass intellect. While at 30% health or lower, you now have +50 damage resist and also deal +50% more damage.”

### Stealth

- **Guerrilla Tactics**: ranks 5 → 3. new effect text, rank 1: “Positioning and surprise are everything on the battlefield. Your sneak attacks via ranged deals +25% damage, with melee inflicting +100% damage instead.”; rank 2: “Take them out from the shadows, at your violent leisure. Your sneak attacks via ranged now causes +50% damage, with melee granting +150% damage instead.”; rank 3: “Your decisive strike will be the last thing they ever hear. Your sneak attacks via ranged now does +75% damage, with melee dealing +200% damage instead.”
- **Mister Sandman**: ranks 3 → 2. requirements: Lv 1, Stealth 30 / Lv 5, Stealth 35 / Lv 10, Stealth 40 → Lv 5, Stealth 30 / Lv 10, Stealth 35. description reworded (same numbers)

### Survival

- **Lead Belly**: ranks 3 → 2. requirements: Lv 1, Survival 30 / Lv 3, Survival 40 / Lv 5, Survival 50 → Lv 1, Survival 30 / Lv 2, Survival 50
- **Shoreside Slaughterer**: requirements: Lv 1, Survival 25, Science 25, Not Background: Frantic Fisherman / Lv 5, Survival 30, Science 30, Not Background: Frantic Fisherman / Lv 10, Survival 35, Science 35, Not Background: Frantic Fisherman → Lv 1, Survival 30 / Lv 5, Survival 40 / Lv 10, Survival 50. new effect text, rank 1: “I'm pretty sure they're what happens when a crab gets boiled in toxic waste. Damage dealt to and taken from any mirelurks is improved by 5%, with these values doubled against royalty.”; rank 2: “Imagine carrying a house on your back the day after hosting a wild party in it. Damage dealt to and taken from any mirelurks is now improved by 10%, with these values doubled against royalty.”; rank 3: “If anyone asks, you're just giving mother nature a firm hand with the ecosystem. Damage dealt to and taken from any mirelurks is now improved by 15%, with these values doubled against royalty.”
- **Experimental Formulae**: ranks 3 → 1. requirements: Lv 1, Survival 25, Chemistry 25, Distilled Drinks 1, Not Background: Propane Salesman / Lv 5, Survival 35, Chemistry 35, Not Background: Propane Salesman / Lv 10, Survival 45, Chemistry 45, Not Background: Propane Salesman → Lv 1, Survival 25, Chemistry 25, Distilled Drinks 1
- **Lone Wanderer**: ranks 5 → 1. requirements: Lv 1, Survival 30, Gambling 30 / Lv 3, Survival 35, Gambling 35 / Lv 5, Survival 40, Gambling 40 / Lv 7, Survival 45, Gambling 45 / Lv 10, Survival 50, Gambling 50 → Lv 7, Survival 45, Gambling 30. new effect text, rank 1: “The vast wastelands are yours alone to conquer! When alone or with your trusty dog, you gain +25 Action Points and +100 carry weight. Finally, damage dealt and resisted is improved by 25%.”

### Tinkering

- **Damascus Dedication**: description reworded (same numbers)
- **Ergonomic Equipment**: ranks 3 → 2. new effect text, rank 1: “It feels like you're wearing nothing at all! The weight of all currently equipped armor is reduced by -25%.”; rank 2: “At this point, all of your equipment is practically a secondary, removable skin! The weight of all currently equipped armor is reduced by -50%.”
- **Treacherous Traps**: new effect text, rank 1: “Bear traps are like tiny metal pets that you feed with anyone you don't like. The damage caused by all of your traps is improved by +15%, and this bonus is doubled when used against animals.”; rank 2: “They've given you far too much prep time. A certain dark knight would be proud. The damage inflicted from your traps is increased by +30%, which is doubled again when used on animals.”; rank 3: “Don't chase after your foes, make them to come to you... and suffer for it! The damage dealt by your traps is now raised by +50%, and this amount is doubled further versus animals.”

### Unarmed

- **Brawl Proficiency**: ranks 3 → 2. new effect text, rank 1: “Your actions appear to have no wasted movement. Unarmed combat consumes -15% lowered Action Points in V.A.T.S. and when performing power attacks.”
- **Human Battering Ram**: ranks 3 → 2. requirements: Lv 1, Unarmed 10 / Lv 5, Unarmed 20 / Lv 10, Unarmed 30 → Lv 1, Unarmed 15 / Lv 5, Unarmed 30. new effect text, rank 1: “Iron fists? More like iron shoulders. Unarmed combat has slightly better V.A.T.S. range and damage. Foes who are targeted in V.A.T.S. have a 15% chance to be plowed backward.”; rank 2: “Take them for one long, wild ride. Unarmed combat has fairly better V.A.T.S. range and damage. Foes who are targeted in V.A.T.S. have a 30% chance to be knocked backwards.”
- **Street Fighter**: ranks 3 → 2. requirements: Lv 1, Unarmed 10 / Lv 5, Unarmed 15 / Lv 10, Unarmed 20 → Lv 1, Unarmed 10 / Lv 5, Unarmed 25. new effect text, rank 1: “You're ready to fight. Anytime, anywhere. When using just Fists, you deal +15% more damage and charge the Critical Meter in V.A.T.S. +15% faster.”; rank 2: “Put your entire shoulder into it! When using just Fists, you now deal +30% more damage and charge the Critical Meter in V.A.T.S. +50% faster.”
- **Wild Wrath**: ranks 3 → 2. requirements: Lv 1, Unarmed 10 / Lv 5, Unarmed 15 / Lv 10, Unarmed 20 → Lv 1, Unarmed 10 / Lv 4, Unarmed 15
- **Savage Strikes**: ranks 3 → 2. requirements: Lv 1, Unarmed 30, Wild Wrath 1 / Lv 5, Unarmed 35 / Lv 10, Unarmed 40 → Lv 1, Unarmed 30, Wild Wrath 1 / Lv 5, Unarmed 50. new effect text, rank 1: “Those hooked blades can easily slip through many openings. Claw attacks have 25% armor penetration, with a 33% chance to also inflict bleed.”; rank 2: “You can just think of them as sharp, extended metal fingers. Claw attacks have 50% armor penetration, with a 66% chance to also inflict bleed.”
- **Drunken Master**: new effect text, rank 1: “Are all of you stumbling about, or is that just me? While influenced by alcohol, you gain +2 STR and your bare hands deal +15% damage.”

### Weaponry

- **Martial Proficiency**: ranks 3 → 2. requirements: Lv 1, Weaponry 10 / Lv 5, Weaponry 20 / Lv 10, Weaponry 30 → Lv 1, Weaponry 15 / Lv 5, Weaponry 30. new effect text, rank 1: “Your true skill shines when wielding a tool. Weaponry combat has -15% lowered Action Point cost in V.A.T.S. and when performing power attacks.”; rank 2: “Objects are merely extensions of your arm. Weaponry combat has -30% lowered Action Point cost in V.A.T.S. and when performing power attacks.”
- **Battle Dancer**: ranks 3 → 2
- **Deceptive Thrusts**: ranks 3 → 2. new effect text, rank 1: “You are an artisan with the knife! Piercing weapons deal +15% more damage, and have a +5% chance to Critical Hit.”; rank 2: “Even the smallest needle is able to sew the threads of victory. Piercing weapons deal +30% more damage, and have a +15% chance to Critical Hit.”
- **Sinister Skewer**: ranks 3 → 2. requirements: Lv 1, Weaponry 30, Deceptive Thrusts 1 / Lv 5, Weaponry 35 / Lv 10, Weaponry 40 → Lv 1, Weaponry 30, Deceptive Thrusts 1 / Lv 5, Weaponry 50
- **The Big Leagues**: ranks 3 → 2. requirements: Lv 1, Weaponry 10 / Lv 5, Weaponry 15 / Lv 10, Weaponry 20 → Lv 1, Weaponry 15 / Lv 5, Weaponry 30
- **Overwhelming Pressure**: ranks 3 → 2. requirements: Lv 1, Weaponry 30, The Big Leagues 1 / Lv 5, Weaponry 35 / Lv 10, Weaponry 40 → Lv 1, Weaponry 30, The Big Leagues 1 / Lv 5, Weaponry 50. new effect text, rank 1: “Crush them before they even have a chance to react. Blunt weapons deal +15% more damage with power attacks, and have a 15% chance to stagger.”; rank 2: “Smash on through and just keep going! Blunt weapons now deal +30% more damage with power attacks, and have a 20% chance to stagger.”
- **Weighted Wallop**: requirements: Lv 10, Weaponry 50, The Big Leagues 1, Overwhelming Pressure 1 → Lv 1, Weaponry 50, The Big Leagues 1, Overwhelming Pressure 1. new effect text, rank 1: “The density of a hundred hits as one. Blunt weapons deal another +10% damage with power attacks, which also have -20% reduced Action Point cost.”
- **Swordsmanship**: ranks 3 → 2. requirements: Lv 1, Weaponry 10 / Lv 5, Weaponry 15 / Lv 10, Weaponry 20 → Lv 1, Weaponry 15 / Lv 5, Weaponry 30. new effect text, rank 1: “One clean slice. One more enemy slain. Slashing weapons gain +10% to damage, and for charging the Critical Meter.”; rank 2: “You cut steel, as easy as you do butter. Slashing weapons deal +30% damage, and charge the Critical Meter +30% faster.”
- **Exploited Extremities**: ranks 3 → 2. requirements: Lv 1, Weaponry 30, Swordsmanship 1 / Lv 5, Weaponry 35 / Lv 10, Weaponry 40 → Lv 1, Weaponry 30, Swordsmanship 1 / Lv 5, Weaponry 45
- **Skincarver**: requirements: Lv 10, Weaponry 50, Swordsmanship 1, Exploited Extremities 1, Not Background: Wandering Barbarian → Lv 10, Weaponry 50, Swordsmanship 1, Exploited Extremities 1. new effect text, rank 1: “The blade brings both safety and destruction. Slashing weapons have +30% Critical Strikes and deal +15% more damage against enemies who have natural flesh.”

### Zoology

- **Attack Dog**: ranks 3 → 2. requirements: Lv 1, Zoology 30 / Lv 3, Zoology 35 / Lv 5, Zoology 40 → Lv 1, Zoology 25 / Lv 3, Zoology 45
- **Wilderness Warrior**: ranks 3 → 2. requirements: Lv 1, Zoology 25, Survival 25, Not Background: Big-Game Hunter / Lv 5, Zoology 30, Survival 30, Not Background: Big-Game Hunter / Lv 10, Zoology 35, Survival 35, Not Background: Big-Game Hunter → Lv 1, Zoology 30 / Lv 5, Zoology 45
