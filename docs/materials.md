# Materials up to class S

One material tier per monster class: F = 1, E = 2, D = 3, C = 4, B = 5, A = 6, S = 7. The tier is the `tier` of the
material's entry in `material_properties` (`src/crafting_component_filling.js`); it sets the stats and the value of the
components generated from it, and the quality of crafted components (`station tier - component tier`).

This file lists the materials only. **No recipe uses the new ones yet**: the processed forms (ingots, leathers, cloths...)
and the generated components exist as items but can't be crafted. Recipes are the next step.

✓ existed before, ★ new.

## Equipment materials

| Class | Metal | Wood | Soft leather (interiors) | Hard leather (exteriors) | Fabric | Bone / shell |
|---|---|---|---|---|---|---|
| F (1) | Low quality iron ore ✓ | Rough wood log ✓ | Rat pelt ✓ | | | |
| E (2) | Iron ore ✓ | Wood log ✓ | Wolf pelt ✓ | Wolf pelt ✓ | Wool ✓ | |
| D (3) | Iron + Atratan ore ✓ (steel) | Ash wood log ✓ | Mountain goat hide ✓ | Boar hide ✓ | ★ Nettle fiber | Weak monster bone ✓ |
| C (4) | White / black iron ore ✓ | Hickory wood log ✓ | ★ Almiraj fur | ★ Direwolf hide | Flax ✓ | ★ Crab chitin |
| B (5) | White / black steel ✓ | Alchemical wood ✓ | Bear hide ✓ | ★ Bandersnatch hide | Coccoon ✓ | Monster bone ✓ |
| A (6) | ★ Meteoric iron ore | ★ Ironwood log | Giant snake skin ✓ | Alligator skin ✓ | ★ Golden coccoon | Turtle shell ✓, Gryphon feather ✓ |
| S (7) | ★ Aeonite ore | ★ Ageless heartwood | ★ Nightmane pelt | ★ Catoblepas hide | ★ Aeon silk | ★ Ancient bone |

## Ingredients (alchemy, cooking, jewelry)

| Class | Ingredients |
|---|---|
| C | ★ Bloodroot (herb), ★ Almiraj horn |
| B | ★ Moonpetal (herb, full moon nights only), ★ Gold ore |
| A | ★ Gloomcap (mushroom), ★ Polished gastrolith |
| S | ★ Everbloom (herb), ★ Catoblepas meat, ★ Aeon crystal |

The plan named the A ingredient "Star sapphire"; it became "Polished gastrolith" so that it isn't mistaken for a sapphire gem.

## New items

| Raw material | Value | Processed form | Value | `material_properties` key | Tier |
|---|---|---|---|---|---|
| Nettle fiber | 10 | Nettle cloth | 30 | `nettle` | 3 |
| Almiraj fur | 40 | Processed almiraj fur | 80 | `almiraj fur` | 4 |
| Direwolf hide | 40 | Piece of direwolf leather | 80 | `direwolf leather` | 4 |
| Crab chitin | 45 | Processed crab chitin | 60 | `chitin` | 4 |
| Bandersnatch hide | 70 | Piece of bandersnatch leather | 120 | `bandersnatch leather` | 5 |
| Gold ore | 25 | Gold ingot | 80 | (none, for jewelry) | |
| Meteoric iron ore | 220 | Meteoric iron ingot, Meteoric iron chainmail | 1000, 450 | `meteoric iron`, `meteoric iron chainmail`, `meteoric iron plate` | 6 |
| Ironwood log | 120 | Processed ironwood | 90 | `ironwood` | 6 |
| Golden coccoon | 120 | Golden silk cloth | 250 | `golden silk` | 6 |
| Aeonite ore | 550 | Aeonite ingot, Aeonite chainmail | 2500, 1100 | `aeonite`, `aeonite chainmail`, `aeonite plate` | 7 |
| Ageless heartwood | 300 | Processed heartwood | 220 | `heartwood` | 7 |
| Nightmane pelt | 120 | Processed nightmane pelt | 450 | `nightmane` | 7 |
| Catoblepas hide | 120 | Piece of catoblepas leather | 450 | `catoblepas leather` | 7 |
| Aeon silk | 300 | Aeon silk cloth | 600 | `aeon silk` | 7 |
| Ancient bone | 350 | Processed ancient bone | 300 | `ancient bone` | 7 |

Ingredients: Bloodroot 25, Almiraj horn 60, Moonpetal 50, Gloomcap 60, Polished gastrolith 300, Everbloom 250,
Catoblepas meat 120, Aeon crystal 800.

The components are named after the key, as for the older materials: `Meteoric iron long blade`, `Meteoric iron plate vest`,
`Ironwood shield base` (shield "Ironwood shield"), `Golden silk shirt`, `Nightmane hat`, `Catoblepas leather greaves`,
`Chitin long handle`... Metals make weapon heads, handles and shield bases; chainmail and plate make armor exteriors (the
chest piece is a "vest"); woods make handles and shield parts; soft leathers and cloths make interiors; hard leathers make
exteriors; bones make handles.

## Sources

| Material | Source |
|---|---|
| Nettle fiber | Forest road, herbalism |
| Bloodroot | Carya Canyon, herbalism |
| Direwolf hide | Direwolf (2%), Direwolf hunter (3%) |
| Crab chitin | River crab (3%), Stone crab (5%) |
| Almiraj fur, Almiraj horn | Almiraj (4%, 2%); **the almiraj isn't placed in any zone yet** |
| Bandersnatch hide | Bandersnatch (5%) |
| Moonpetal | Motherwood, herbalism, at night under a full moon |
| Gold ore | Forest lake, mining (with the silver) |
| Ironwood log | Motherwood, woodcutting (new activity, unlocked by clearing the Primeval forest) |
| Ageless heartwood | Motherwood, woodcutting (rare) |
| Golden coccoon | Motherwood, animal care (rare) |
| Everbloom | Motherwood, herbalism (rare) |
| Gloomcap | Swampland tribe, herbalism |
| Polished gastrolith | Alligator (0.2%), Snapping turtle (0.4%) |
| Catoblepas hide, Catoblepas meat | Catoblepas (2%, 5%) |
| Meteoric iron ore | **none yet**: needs a new class A zone (a crater) |
| Aeonite ore, Aeon crystal | **none yet**: need a class S mine |
| Nightmane pelt | **none yet**: needs the nightmane, a new class S beast |
| Aeon silk | **none yet**: needs a new class S creature or place |
| Ancient bone | **none yet**: needs a new class S zone |

Only the Miasma meadow (Catoblepas) is a class S zone today, so most S materials wait for new zones.

## Not done

- Recipes for the new materials (smelting, tanning, weaving, woodworking, butchering) and for their components.
- Re-tiering the older materials to match the class of the monsters they come from (bear leather 4 → 5; alligator and
  snakeskin 5 → 6; turtleshell and gryphonfeather 4 → 6). It would make gear already crafted from them stronger and lower the
  quality rolled at stations of a lower tier, so it is left for a separate decision.
