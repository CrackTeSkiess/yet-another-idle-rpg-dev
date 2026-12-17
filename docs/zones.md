# Zones of class C to S

Places added so that every material of `docs/materials.md` can be obtained, and so that there is a tier 7 station
(`docs/crafting.md`). All are in `src/data/locations.js`; the monsters are in `src/enemies.js`.

## Map

```
Mountain camp ── Alpine meadow (C)                    unlocked by 2 clears of the Gentle mountain slope

Motherwood ┬─ Bramble path (A) ── 2 clears ──> Starfall crater ── Crater floor (A)
           │                                    (mining: meteoric iron ore, gold ore; unlocked by clearing the Crater floor)
           │
           └─ Miasma meadow (S) ── 3 clears ──> Hollow of ages ┬─ Giants' boneyard (S)
                                                               │    (clearing it unlocks digging: ancient bones;
                                                               │     2 clears unlock the two zones below)
                                                               ├─ Nightmane pasture (S)
                                                               ├─ Silken galleries (S)
                                                               │    (clearing it unlocks mining: aeonite ore, aeon crystals,
                                                               │     and the "search the hollow" action)
                                                               └─ Timeless forge (tier 7 station)
                                                                    found by "search the hollow" (Forging 40 to 55)
```

The hubs (Starfall crater, Hollow of ages) are safe locations reached from the Motherwood; they start locked and are
unlocked by `rewards_with_clear_requirement` of the zone before them. Those rewards are replayed on load
(`only_unlocks`), so saves that already have the clears get the new places when they load. The combat zones of a hub start
unlocked, like the Primeval forest in the Motherwood: they can only be reached through the hub. The gathering activities
and the forge search are in the `repeatable_reward` of their zone, so every clear unlocks them (once).

## Monsters

| Monster | Rank (class) | HP | Attack | Speed | Defense | Loot | Notes |
|---|---|---|---|---|---|---|---|
| Almiraj | 7 (C) | 2000 | 480 | 0.8 | 40 | Almiraj fur 4%, horn 2% (and the wolf loot it already had) | existed, had no zone and no description; groups of 2 to 3 |
| Starmetal scarab | 9 (A) | 9000 | 650 | 1 | 1100 | Meteoric iron ore 3% | insect, very high defense |
| Bone gnawer | 11 (S) | 24000 | 950 | 1.1 | 700 | Monster bone 10%, Ancient bone 2% | |
| Nightmane | 12 (S) | 26000 | 1100 | 1.4 | 650 | Monster bone 3%, Nightmane pelt 3% | fast and strong |
| Aeon weaver | 12 (S) | 22000 | 1000 | 1.8 | 750 | Aeon silk 3%, Aeon crystal 0.2% | insect; its bite can give "Paralysing poison" (attack speed ×0.5, 20 min, 15% of hits) |

For comparison: Owlbear and Basilisk (rank 10) have 18000 HP and 830–900 attack, the Catoblepas (rank 11) 25000 HP.

| Zone | Monsters | Types | First clear | Repeatable |
|---|---|---|---|---|
| Alpine meadow | Almiraj ×2–3 | open 1, thin air 1 | 3000 xp | 1200 xp |
| Crater floor | 3 or 2 scarabs, an owlbear, or a grizzly bear with a scarab | open 2, perilous 1 | 16000 xp | 5000 xp, crater mining |
| Giants' boneyard | Bone gnawer ×1–2 | dark 1, open 1 | 25000 xp | 7000 xp, bone digging |
| Nightmane pasture | Nightmane ×1–2 | dark 2, open 1 | 30000 xp | 8000 xp |
| Silken galleries | Aeon weaver ×1–2 | narrow 2, dark 2 | 30000 xp | 8000 xp, hollow mining, forge search |

## Gathering

| Place | Activity | Resources | Skill | Period |
|---|---|---|---|---|
| Starfall crater | mining (pickaxe) | Meteoric iron ore (1–2), Gold ore | 32–48 | 180 → 60 min |
| Hollow of ages | digging, `bones` (shovel) | Ancient bone, Monster bone | 35–50 | 180 → 60 min |
| Hollow of ages | mining (pickaxe) | Aeonite ore (1–3), Aeon crystal (1% → 5%) | 40–55 | 240 → 60 min |

## Timeless forge

A safe location next to the Hollow of ages: crafting, forging, smelting, woodworking and butchering 7, alchemy 6, cooking 4
(`use_text` "craft timeless"). It is a normal location, so "Remembered paths" keeps it.

## Balance

Soul decay is counted per monster kind, so more kinds in a class make that class faster to farm. With the three new S
monsters (two of rank 12, worth 1120 souls), the balance model reached an S soul in 2700 h instead of 3240 h, so the S
`soul_threshold` went from 15 000 000 to 18 000 000. With the default assumptions the model gives again an S soul at
about 3240 h (3600 h without omens) and a first S kill at about 540 h; with loop challenges about 1900–2400 h.
