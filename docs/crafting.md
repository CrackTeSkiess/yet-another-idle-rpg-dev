# Crafting up to class S

What the materials of `docs/materials.md` are crafted into. One material tier per monster class (F = 1 … S = 7). The new
recipes are in `src/crafting_recipes.js`:

- the processing recipes are in the block "processing of the higher tier materials";
- tools, jewelry, medicine and food are in the block after it;
- component rows are inline in the existing component recipes.

## Level ranges

The processing recipes of a class share a `recipe_level` range. The success chance grows over the range, and the station
tier adds to the skill level (`get_success_chance`).

| Class | Level range |
|---|---|
| D | 12–22 |
| C | 20–30 |
| B | 28–38 |
| A | 36–46 |
| S | 44–56 |

All crafting skills go up to 60.

## Processing

Every recipe below starts locked (`is_unlocked: false`).

| Class | Recipe | Skill | Materials → result | Unlocked by |
|---|---|---|---|---|
| C | White iron ingot, Black iron ingot | Smelting | 5 ore + 1 coal → 1 | Smelting 20 |
| C | White iron chainmail, Black iron chainmail | Forging | 2 ingots → 1 | Forging 20 |
| B | White steel ingot, Black steel ingot | Smelting | 2 white/black iron ingots + 4 Atratan ore + 2 coal → 1 | Smelting 28 |
| B | White steel chainmail, Black steel chainmail | Forging | 2 ingots → 1 | Forging 28 |
| D | Nettle cloth | Crafting | 8 Nettle fiber → 1 | holding 20 Nettle fiber |
| C | Piece of direwolf leather | Butchering | 6 hides → 1 | Butchering 20 |
| C | Processed almiraj fur | Butchering | 6 furs → 1 | Butchering 20 |
| C | Processed crab chitin | Butchering | 5 chitin → 1 | Butchering 20 |
| C | Gold ingot | Smelting | 5 Gold ore + 1 coal → 1 (levels 24–34) | holding 10 Gold ore |
| B | Piece of bandersnatch leather | Butchering | 6 hides → 1 | Butchering 28 |
| A | Meteoric iron ingot | Smelting | 5 ore + 2 Atratan ore + 2 coal → 1 | Smelting 36 |
| A | Meteoric iron chainmail | Forging | 2 ingots → 1 | Forging 36 |
| A | Processed ironwood | Woodworking | 1 log → 3 | each clear of the Primeval forest |
| A | Golden silk cloth | Crafting | 5 Golden coccoon → 1 | holding 5 Golden coccoon |
| S | Aeonite ingot | Smelting | 15 ore + 1 Aeon crystal + 4 coal → 3 | Smelting 44 |
| S | Aeonite chainmail | Forging | 2 ingots → 1 | Forging 44 |
| S | Processed heartwood | Woodworking | 1 Ageless heartwood → 3 | Woodworking 44 |
| S | Aeon silk cloth | Crafting | 5 Aeon silk → 1 | Crafting 44 |
| S | Processed nightmane pelt | Butchering | 6 pelts → 1 | Butchering 44 |
| S | Piece of catoblepas leather | Butchering | 6 hides + 2 Belmart leaf → 1 | Butchering 44 |
| S | Processed ancient bone | Butchering | 5 bones → 1 | Butchering 44 |

White and black iron and steel ingots were already sold by traders, but nothing could make them or use them. Now they
can be made, and they make components.

**Unlock sources**

- Skill milestones (`milestones` in `src/data/skills.js`) are replayed every time a save loads, so saves that are already
  past a level get the recipe.
- Item count rewards (`src/data/item_count_rewards.js`) are one-time. Claimed ones are re-applied on load.
- The Primeval forest's `repeatable_reward` gives Processed ironwood on every clear, like the Motherwood woodcutting.

## Component rows

Each row of a component recipe takes one material: the player picks the material, and the row gives the component.
Component recipes are unlocked by default, so having the material is the only gate. The counts follow
`material_count_per_type`.

| Recipe group | Materials (new rows) | Count per component |
|---|---|---|
| Forging: Short blade, Long blade, Axe head, Hammer head | white iron, black iron, white steel, black steel, meteoric iron and aeonite ingots | 2, 3, 4, 4 |
| Forging: Short hilt, Medium handle, Long shaft | the same ingots | 1, 2, 4 |
| Forging: Shield base | the same ingots | 5 |
| Forging: exteriors (helmet, chestplate, leg armor, glove, shoes) | white/black iron chainmail, white/black steel chainmail, meteoric iron and aeonite chainmail | 3, 5, 4, 3, 3 |
| Forging: exteriors, **plate** | steel, white iron, black iron, white steel, black steel, meteoric iron and aeonite ingots | 9, 15, 12, 9, 9 (3 × chainmail) |
| Crafting: exteriors | Piece of direwolf, bandersnatch and catoblepas leather | 3, 5, 4, 3, 3 |
| Crafting: handles | Processed crab chitin, Processed ancient bone | 1, 2, 4 |
| Woodworking: handles | Processed ironwood, Processed heartwood | 1, 2, 4 |
| Woodworking: Shield base, Shield handle | Processed ironwood, Processed heartwood | 6, 4 |
| Crafting: Hat, Shirt, Pants, Gloves | Nettle, Golden silk and Aeon silk cloth; Processed almiraj fur, Processed nightmane pelt | 3, 5, 3, 2 |
| Crafting: Shoes | Processed almiraj fur, Processed nightmane pelt (no cloth shoes, as for wool, linen and silk) | 2 |

**Plates** have no material item. A plate component is forged directly from ingots, at three times the chainmail count.

**Fixed row:** the gryphonfeather row of the forging "Leg armor exterior" gave "Gryphonfeather mail", the material, so
`getResult()` threw. It now gives "Gryphonfeather greaves".

The verifier checks every row:

- a material is used in one row only;
- the result is something the recipe can build;
- all results of a recipe are the same kind of component, and they match its `component_type` (case ignored).

## Equipment

| Item | Recipe | Materials | Notes |
|---|---|---|---|
| Almiraj fur cape | Crafting / Cape | 8 Processed almiraj fur | tier 4, agility ×1.03 |
| Nightmane cape | Crafting / Cape | 8 Processed nightmane pelt | tier 7, defense 14, agility and EP ×1.05 |
| Almiraj horn charm | Crafting / Amulet | 2 Almiraj horn | tier 4, +3 intuition, EP ×1.05 |
| Golden silk scarf | Crafting / Amulet | 5 Golden silk cloth | tier 6 |
| Aeon silk scarf | Crafting / Amulet | 5 Aeon silk cloth | tier 7 |
| Gold ring | Crafting / **Ring** (new) | 2 Gold ingot | tier 3, with quality, one gem socket |
| Gastrolith pendant | Crafting / items | 1 Polished gastrolith + 2 Gold ingot (levels 36–46) | defense ×1.12, max health ×1.05; unlocked by holding a gastrolith |
| Aeon pendant | Crafting / items | 1 Aeon crystal + 3 Gold ingot (levels 44–56) | attack power, defense and max health ×1.08; Crafting 44 |

How the Ring recipe is built:

- `crafting_recipes.equipment["Ring"]` is a `ComponentRecipe` with `item_type: "Ring"`;
- `ComponentRecipe.getResult()` now builds a `Ring` for results tagged `ring`;
- `Ring` keeps an `item_tier`, which the quality roll needs;
- the Ring recipe starts locked and is unlocked with the Gold ingot.

The two pendants are item recipes. They have no quality, like trophies.

## Tools

Forging item recipes: a handle component plus a head component.

| Metal | Handles | Levels | Bonus | Value | Unlocked by |
|---|---|---|---|---|---|
| Black steel | Hickory | 28–38 | +7 | 8000 | Forging 28 |
| Meteoric iron | Ironwood | 36–46 | +9 | 20000 | Forging 36 |
| Aeonite | Heartwood | 44–56 | +12 | 50000 | Forging 44 |

Steel tools give +5. Each tool takes the same parts as its steel version:

- pickaxe: medium handle + long blade;
- chopping axe: medium handle + axe head;
- sickle: short handle + short blade;
- shovel: long handle + axe head.

## Medicine and food

| Item | Skill | Materials | Levels | Effect | Unlocked by |
|---|---|---|---|---|---|
| Potent healing potion | Alchemy | 4 Bloodroot + 4 Silver thistle + Glass phial | 20–30 | "Potent healing potion" (existing effect, was unused), 10 min | holding 10 Bloodroot |
| Moonlight balm | Alchemy | 3 Moonpetal + 1 Healing balm | 28–38 | "Moonlight balm" (new): +25 hp regen, +2% hp regen, 120 min | holding 5 Moonpetal |
| Antidote | Alchemy | 1 Catoblepas liver + 2 Gloomcap + Glass phial | 36–46 | "Antipoison" (existing, was unused, raised to +10 Poison resistance), 120 min | holding 10 Gloomcap |
| Everbloom elixir | Alchemy | 1 Everbloom + 2 Moonpetal + Glass bottle | 44–56 | "Everbloom vigor" (new), 60 min, and **closes one wound** | holding an Everbloom |
| Catoblepas steak | Cooking | 2 Catoblepas meat + 1 Catoblepas liver + 2 Cooking herbs | 44–56 | "Hearty monster meal" (new): +4 stamina and hp regen, max health ×1.05, 240 min | holding 5 Catoblepas meat |

How the Everbloom elixir closes a wound:

- a `UsableItem` can have `heals_wounds`;
- `use_item()` calls `heal_wounds()` (regression.js) when the hero has a wound;
- the item is used up even if its effect is already active;
- the tooltip says how many wounds it closes.

## Stations

The quality of a crafted component depends on `station tier - result tier` (15 points per tier for components). A tier 7
component crafted at a tier 1 station loses 90 quality points.

| Station | Tiers | Access |
|---|---|---|
| Village | all 1 | from the start |
| Swampland tribe | crafting, cooking, alchemy, butchering, woodworking 2; forging, smelting 1 | existing |
| Artisans' quarter (guild workshops) | crafting, forging, smelting, woodworking, butchering 3 | open |
| Townhouse workshop | crafting, forging, smelting, woodworking, butchering 4; alchemy 3 | property, 100,000, sold at the Townhouse (so after buying it) |
| Overgrown workshop (Motherwood) | crafting, forging, smelting, butchering, alchemy 5; woodworking 6; cooking 3 | "Search the ruins" action in the Motherwood (Woodworking 25–40), unlocked by clearing the Primeval forest |
| Tier 7 | | left for the future class S zones |

The Townhouse workshop is a property without a bed, so a regression takes it away unless "Soulbound deeds" is bound. The
Overgrown workshop is a normal location, so "Remembered paths" keeps it.

## Re-tiering and values

Older materials now match the class of the monsters they come from (`material_properties`):

| Material | Tier before | Tier now |
|---|---|---|
| bear leather | 4 | 5 |
| alligator, snakeskin | 5 | 6 |
| turtleshell, turtleshell plate, turtle shellplate, gryphonfeather | 4 | 6 |

The capes follow: Bear hide cape tier 5, Gryphonfeather cape tier 6.

Effects of the re-tiering:

- gear made of these materials gets the stats and value of its new tier;
- their components roll a lower quality at low-tier stations;
- saved items are rebuilt from the templates, so they change too. No migration is needed.

Chainmails are worth 0.75 × the two ingots they take (like iron and steel chainmail):

| Chainmail | Value |
|---|---|
| White iron, black iron | 240 |
| White steel, black steel | 600 |
| Meteoric iron | 1500 |
| Aeonite | 3750 (shown as 3800 after price rounding) |

## Crafting screen fix

`update_item_recipe_visibility()` (display.js) runs after each craft. It expected every unlocked recipe to be displayed
already. A recipe unlocked by a skill milestone during that craft had no display yet, so the function threw. This could
already happen with the Forging 10 milestone. The recipe is now added to the display on the fly.

## Not done

- Tier 7 stations (they wait for the class S zones).
- Sources for meteoric iron ore, aeonite ore, aeon crystals, nightmane pelts, aeon silk and ancient bones (see
  `docs/materials.md`): their recipes exist, but the materials can't be obtained yet.
- Placing the almiraj in a zone (its fur and horn have no source).
- Balance passes on the new consumables and on the station prices.
