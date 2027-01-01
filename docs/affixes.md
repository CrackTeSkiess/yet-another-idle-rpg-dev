# Affixes: plan

Rarity makes equipment stronger, but it never makes it different. A mythical spear has the same effects as a common one, only
larger. This plan keeps that and adds affixes: extra effects rolled on crafted equipment. Higher rarity gives more affixes, and
stronger ones.

Rules for every phase:

- **Rarity strengthens and adds.** The existing scaling stays: quality and rarity multiply the base stats as before. Affixes come
  on top, and their number and their strength both grow with rarity.
- **Crafting is the only source.** Affixes are rolled when the hero crafts a piece of equipment. Nothing bought, given as a reward
  or made before this plan carries any. Monsters still drop no equipment.
- **The player has some control.** Materials steer the roll, and one affix per item can be rerolled for essences and money.
- **Original content.** Names of affixes, essences and the skill are original, written in the game's own words.
- **The usual checks.** New saved state works with older saves. New text keys go in `locales/english.js`. The verifier checks
  every new id and reference. Each phase gets one headless test, then a run of the whole suite. Each visible change gets one
  changelog line, spoilers wrapped.

## What exists

- **Quality and rarity** (`src/items.js`). Quality runs from 0 to 250%. It gives the rarity and its multiplier
  (`rarity_multipliers`):

  | Rarity | Quality | Multiplier | Gem sockets |
  | --- | --- | --- | --- |
  | trash | 0–49% | ×1 | 0 |
  | common | 50–99% | ×1 | 1 |
  | uncommon | 100–129% | ×1.1 | 1 |
  | rare | 130–159% | ×1.3 | 2 |
  | epic | 160–199% | ×1.6 | 2 |
  | legendary | 200–246% | ×2 | 3 |
  | mythical | 247–250% | ×2.5 | 3 |

- **What the multiplier does** (`Equippable.calculateStats()`, `calculateBonusSkillLevels()`, the classes' `calculateAttack()`,
  `calculateDefense()`, `calculateShieldStrength()`):
  - attack, defense and block are multiplied by quality/100 and by the multiplier. An iron spear has 11 attack at 90% and
    73 at 250%. A wolf leather armor has 8 defense at 90% and 50 at 250%;
  - a positive flat stat is multiplied by the multiplier (crit rate by its square root); a negative flat stat is left alone;
  - a stat multiplier is multiplied whole by the multiplier's cube root, with two exceptions, described in the next point;
  - bonus skill levels are multiplied by the multiplier and rounded;
  - the value grows with quality and the multiplier, and the gem sockets with the rarity (`config.gem_sockets_by_rarity`).
- **Penalties turn into bonuses.** Multiplying a multiplier below 1 by the cube root raises it above 1 at high rarity. The Boar
  hide cape has −10% agility when common, +5% when epic and +22% when mythical; armor whose material has poor handling does the
  same. Upstream guards two stats against this. Attack speed on an item that isn't a weapon: its penalty shrinks with rarity and
  is gone at legendary, and it never becomes a bonus. Stamina efficiency: its penalty shrinks, and is removed at legendary.
  Agility, evasion and the other stats have no such guard.
- **Which items scale.** Weapons, armor (built from components, or clothing without them), shields and capes have a quality.
  Artifacts, amulets, rings and tools don't (`use_quality: false`, or `getStats()` returns fixed stats).
- **Where equipment is made** (`src/crafting_recipes.js`, called by `use_recipe()` in main.js):
  - `EquipmentRecipe.getResult()`: weapons, armor and shields from two components;
  - `ComponentRecipe.getResult()`: clothing (an `Armor` without components), and the components themselves;
  - the componentless recipe: capes.

  The quality cap grows with the crafting skill: 100 + 2 × level for components, up to 200%, and 100 + 2.8 × level for
  equipment, up to 250%. Traders sell equipment at 40–90% quality, mostly common.
- **Materials** (`material_properties` in `src/crafting_component_filling.js`): 58 entries of tier 1 to 7, each with a `group`
  (wood, metal, leather, cloth, bone, mail, plate...). `fill_components()` generates the components; region modules add their
  own materials and components.
- **Gems**, the model to follow (`src/data/gems.js`): the ids go in `Equippable.gems` and in the inventory key only when there
  are some. `getItemFromKey()` passes them on, `getGemStats()` is kept apart from `getStats()`, and `Person.addAllEquipmentBonus()`
  sums them into the `gems` stat source. `get_saved_item_key()` (regression.js) adds them for imprints and kept items.
- **Salvaging** (`src/salvage.js`, the "Salvaging" skill) gives back components, materials and gems.
- **Stations** have tiers. `get_effective_station_tier()` reads them, with the Forge heart (M7).
- **The combat model** (`src/combat_balance.js`) uses an average weapon per tier and leaves out every equipment bonus but
  attack, defense and block.

## Decisions

The user chose these:

1. **Number of affixes by rarity:**

   | Rarity | Affixes |
   | --- | --- |
   | trash, common | 0 |
   | uncommon | 1 |
   | rare | 2 |
   | epic | 3 |
   | legendary | 3, plus 1 major |
   | mythical | 4, plus 1 major |

2. **Crafting only**: no equipment drops from monsters.
3. **Fix the penalties** in A1: a penalty shrinks with rarity and never becomes a bonus.
4. **Rerolls cost essences and money**, not souls.

Recommended, to confirm along the way:

- **Affixes only on the items that have a quality**: weapons, armor, clothing, shields and capes. Artifacts, amulets, rings and
  tools keep their fixed stats. Tools have no quality, so the work affixes go on armor instead (see "Pools").
- **A roll is stored, not a value.** Each affix keeps a roll between 0 and 1. Its value is computed from the roll, the item's tier
  and its rarity, so a later balance change applies to items already made.
- **The name keeps its id.** Items without an id take `getName()` as their id, so affixes never change `getName()`. The inventory
  and the tooltips use a new `getDisplayName()`.

## Mechanics

### Rolling

- `can_have_affixes(item)` holds for weapons, armor (with or without components), shields and capes.
- `roll_item_affixes(item)` (`src/affixes.js`) runs on the result of the three recipes in `use_recipe()`. The count comes from the
  rolled quality's rarity (`config.affix_counts_by_rarity`, `config.major_affixes_by_rarity`).
- Each affix is drawn by weight among the families allowed for the item's slot and tier. An item holds at most one affix of each
  family. Majors are drawn from their own pool.
- A roll is uniform between 0 and 1, rounded to steps of `config.affix_roll_step` (0.05), so identical items still share a key.

### Strength

An affix family has a range `[min, max]` at tier 1 and grows with the item's tier (`getItemTier()`, F = 1 to S = 7):

- a flat affix (+agility, +cold tolerance) multiplies its range by `config.affix_flat_tier_growth`^(tier − 1);
- a percent affix (+4% attack power) multiplies its range by `config.affix_percent_tier_growth`^(tier − 1);
- skill levels grow by steps with the tier (+1 at F, up to +4 at S for an ordinary affix).

Then rarity multiplies the value, as it does the base stats: a flat value and the bonus part of a percent value are multiplied by
`rarity_multipliers`. A mythical item has more affixes, and each is ×2.5 the common value. A5 sets the ranges so that this double
scaling stays within the combat model's goals.

### Pools

An affix family (`src/data/affixes.js`) has an `id`, a `kind` (`prefix` or `suffix`, for the name), `slots` (weapon, shield,
head, torso, arms, legs, feet, cape), `min_tier`, `weight`, what it gives, and its texts. The first pools:

- **Attack**, on weapons: attack power %, attack points %, crit rate, crit damage, armor penetration, attack speed % (small).
- **Defense**, on armor, shields and capes: defense %, max health, health regeneration, evasion points %, block chance on shields,
  magic resistance.
- **Attributes**, on every slot: strength, agility, dexterity, intuition, magic (awakened heroes only).
- **Stamina and mana**: max stamina, stamina regeneration, max mana, mana regeneration.
- **Skills**, by slot: a weapon's affix raises its own weapon skill, armor raises Evasion or Shield blocking, and `arms` can raise
  a gathering or crafting skill.
- **Protections**: cold and heat tolerance are ordinary affixes. Water breathing, fey sight, ash ward and gale footing fully lift
  their hazard, so they are rare (`weight` 0.2), and their `min_tier` is the class of their region.
- **Work**, on head and arms, low weight: gathering time of one kind of activity, crafting quality of one skill.

### Materials steer the roll

A `material_properties` entry, a hand-made component or a cape template can take `affix_themes: {family_id: weight multiplier}`. A
component keeps its material's themes, and the item multiplies the weights of its components. Each material group has default
themes: metal favours attack and defense, leather agility and evasion, cloth magic and mana, bone crit, wood attack speed.
Some materials have their own: frostfur cold tolerance, emberglass heat, moonbark fey sight, stormfeather gale footing.

### Majors

A major is an effect, not a stat. One comes on legendary and mythical items. The first majors:

| Major | Slots | Effect |
| --- | --- | --- |
| Flame edge, Frost edge, Storm edge | weapon | each landed blow adds a magic hit of the element, a share of the attack; fire sears |
| Bane of a family | weapon | more damage against one family (the twelve families) |
| Leech | weapon | heals a share of the damage dealt |
| Thorns | torso, shield | returns a share of the damage taken in melee |
| Second wind | torso, cape | once per fight, heals a share of the health when it falls below a quarter |
| Soul hunger | any | more souls from kills |
| Gem finder | any | a higher chance of a gem drop |
| Tireless | legs, feet | less stamina spent |
| Wayfarer | feet, cape | shorter travel times |

The elemental hits reuse the weapon brands' code (`use_brand_on_blow()`, M6) and the families' weaknesses (B7). A major keeps a
roll like any affix, and rarity multiplies it.

### Names

`getDisplayName()` puts the strongest prefix before the name and the strongest suffix after it: "Keen iron spear of the bear". A
major gives the item its own title in the tooltip. The tooltip lists each affix with its value and its roll as a share of the
best ("92%").

### Essences and rerolling

- **Essences** are seven items, one per tier, with original names. Salvaging an item with affixes gives one essence of the item's
  tier per affix, and two per major, on top of what salvaging gives now.
- **Rerolling**: at a crafting station whose effective tier reaches the item's, an item with affixes that isn't worn shows
  [reforge]. The hero picks one affix. From then on only that affix can be rerolled on the item (its reforge state, see "Done (A4)").
- A reroll costs `config.reforge_essences` essences of the item's tier and `config.reforge_money_share` × the item's value. It
  offers two new affixes of the same kind (ordinary or major), and the hero keeps one of them or the old one.
- The offers come from a seed: the item's key and its number of rerolls (`reforges`). Closing the window and opening it again
  shows the same offers, so the hero can't fish for free.
- **The skill "Enchanting"** (crafting category) gains xp from each reroll. Its level raises the lowest roll of the offers, and at
  level 20 a third offer is added.

## Display

- The inventory shows the display name, and a mark of the affix count next to the gem sockets.
- The tooltip lists the affixes after the stats and before the gems: each value, its roll, the major's text.
- The crafting preview says how many affixes each end of the quality range would bring.
- The character's stats window shows an "Affixes" source next to "Gems".
- The reforge window: the chosen affix, the offers, the cost, the Enchanting level.

## Saves, regression, verifier

- **Key**: `affixes: [[id, roll], ...]` sorted by id; the reforged affix carries its state (`[id, roll, reforges, pending]`). They are added only when there are
  some, so the keys of other items don't change and no migration is needed. `getItemFromKey()` passes them on, as it does the gems.
  Saves from before keep their items, without affixes.
- **Stats**: `getAffixEffects()` is kept apart from `getStats()`. `Person.addAllEquipmentBonus()` sums the affixes of the worn items
  into the `affixes` stat source. The majors are read by the combat and by the places that apply them.
- **Value**: the value grows by `config.affix_value_share` per affix, more for a major.
- **Regression**: `get_saved_item_key()` adds the affixes, so imprints, kept equipment and the pocket keep them. The Enchanting
  skill is kept like every skill, and the essences are materials that the rules of the carried inventory and the chest govern.
- **Penalties** (A1): in `calculateStats()`, every multiplier below 1 shrinks with rarity and never becomes a bonus. A weapon's own
  attack speed keeps scaling as upstream wants. Stats are computed, not saved, so items already made follow the new rule.
- **Verifier**: the families (ids, slots, tiers, weights, texts, stats that exist, skills that exist), the themes (family ids), the
  majors' parameters, the essences, the config, and that every slot of every tier has enough families for a mythical item.

## Balance

- The combat model counts the affixes of a build's equipment. It expects the rarity a crafter of that class reaches, the mean roll,
  and the pools' weights (`expected_affix_bonus()`).
- Goals, tuned in A5:
  - a full set of epic items with mean rolls adds 15–25% to the power at the frontier (damage × survivability);
  - a full mythical set with perfect rolls adds at most 60%;
  - no single affix is worth more than the item's own base stat of that kind at the same rarity;
  - the soul thresholds don't need to move. If they do, re-run the soul model.
- Essences, the reroll cost and the Enchanting curve are set so that perfecting one affix of an S item takes several lives of
  salvaging, not one evening.

## Phases

| Phase | Content |
| --- | --- |
| A1 | The engine: `src/affixes.js`, `src/data/affixes.js` with a first pool of stat affixes, rolling in the three recipes, the key, `getItemFromKey()`, `get_saved_item_key()`, the `affixes` stat source, the value, `getDisplayName()`, the tooltip, the verifier, and the penalty fix. |
| A2 | The pools: every ordinary family (attributes, stamina and mana, skills, protections, work), the themes of the material groups and of the region materials, the names, the crafting preview. |
| A3 | The majors: the elemental edges, banes, leech, thorns, second wind, soul hunger, gem finder, tireless, wayfarer, and their hooks in combat, travel and drops. |
| A4 | Essences and rerolls: the seven essences, salvaging, [reforge] at stations, the seeded offers, the Enchanting skill. |
| A5 | Balance: the combat model with affixes, tuning the ranges and costs, then the help page, the docs and the changelog. |

## Done (A1)

- **Engine** (`src/affixes.js`): `get_affix_slot()` (weapon, shield, cape, head, torso, arms, legs, feet; tools, jewelry, artifacts
  and components have none), `roll_affixes({item, quality, rng, context})` (`config.affix_counts_by_rarity` ordinary affixes, then
  `config.major_affixes_by_rarity` majors, drawn by weight among the families of the slot and tier, one per group, rolls rounded to
  `config.affix_roll_step`), `normalize_affixes()` (known ids, one of each, clamped, rounded, sorted by id), `get_affix_value()`
  (`range` at the roll, × `config.affix_flat_tier_growth` or `config.affix_percent_tier_growth` per tier above the first, or
  `config.affix_skill_levels_per_tier` more levels, then × the rarity multiplier or its square root), `get_affix_effects()`,
  `get_affixed_name()` (the best prefix, lower-casing the name after it, and the best suffix) and `get_affix_value_multiplier()`.
  It doesn't import items.js: the rarity multiplier is a parameter.
- **Families** (`src/data/affixes.js`): `AffixFamily` (`id`, `group`, `kind`, `name`, `slots`, `min_tier`, `weight`, `stat` + `type`
  or `skill`, `range`, `growth`, `rarity_scaling`, `requires_awakening`). A first pool of fourteen: six for weapons (attack power,
  hit, crit multiplier, armor penetration, crit rate, attack speed), four for armor, shields and capes (defense, evasion, health,
  magic resistance), four attributes everywhere.
- **Items**: `Equippable.affixes` (`[[id, roll], ...]`), in the key when there are some (`createInventoryKey()`), passed on by
  `getItemFromKey()` in every branch. `getAffixEffects()` is cached in a private field, so the worn equipment's save doesn't hold it.
  `Item.getDisplayName()` is `getName()`, `Equippable`'s adds the affixes; the inventory, the equipment slots, the tooltip and the
  gem socket menu show it. `getBaseValue()` adds `config.affix_value_share` per affix (`config.major_affix_value_share` a major).
- **Crafting**: `get_crafted_item_entries({result, all_crafted})` (main.js) makes the inventory entries of both crafting branches that
  make equipment (components and componentless, and equipment): each item that can have affixes rolls its own, and the keys are the
  items' own (`getItemFromKey(key).getInventoryKey()`), so identical rolls stack.
- **Stats**: `Person.addAllEquipmentBonus()` sums the affixes of the worn items into the `affixes` source (flat and `1 + bonus`, declared in
  `StatHaver`), and their skill levels into the equipment's. The stats window lists the source, and the comparison tooltip too.
- **Saves**: the worn equipment is saved whole, with `affixes`; `load()` passes them in the four equipment branches and the inventory's
  three component branches, and rebuilds clothing and capes from the template when they have gems or affixes. `get_saved_item_key()`
  adds them. Older saves need nothing: their items have none.
- **Penalties**: `scale_multiplier_by_rarity()` (items.js) keeps upstream's × cube root of the rarity multiplier and caps a penalty at
  1. The Boar hide cape's agility: 0.9, 0.93, 0.98, then 1 from epic on (it was 1.05, 1.13 and 1.22); no equipment template has a
  penalty that turns into a bonus. A weapon's own attack speed still grows (0.88 to 1.2 on a spear). A penalty that reaches 1 is dropped.
- **Verifier**: the families (id, kind, name, slots, min tier, weight, stat or skill that exists and has a name, type, range, growth, rarity
  scaling), the config, that each slot of each tier can draw as many groups as a mythical item gets, and the items' `affix_themes`.

## Done (A2)

- **Pools** (`src/data/affixes.js`, 48 families in 28 groups): on weapons, attack power, hit, crit multiplier, armor penetration, crit
  rate, attack speed and the weapon's own skill (`weapon_types`: "of the duelist" only on swords, "of the pikeman" on spears...); on what's
  worn (armor, clothing, shields, capes), defense flat ("Sturdy") and % ("Tempered", one group), evasion, block strength (shields), max
  health, health regeneration, magic resistance, max stamina, stamina regeneration, cold and heat tolerance (in degrees, growth "percent"),
  Evasion (torso, legs, feet, cape) and Shield blocking (shields); everywhere, the five attributes (magic only for an awakened hero, like
  max mana and mana regeneration); on the arms, a crafting skill (Forging, Crafting, Smelting, Cooking, Alchemy, Woodworking; weight 0.25);
  on the head and arms, **work** affixes (`work: activity_id`, "Delving" for mining, "Felling", "Gleaning", "Angling", "Digging"; weight 0.3).
- **Protections**: "of the tide" (water breathing, head), "of clear sight" (fey sight, head), from tier 5, "of the ashen veil" (ash ward;
  head, torso, cape) and "of sure footing" (gale footing; feet, cape), from tier 6, weight 0.2. They are `flag`s: growth "none", and the
  tooltip shows no number (they only need to be above 0).
- **Work**: `get_affix_effects()` returns `work` (`{activity_id: share of the time saved}`); `get_equipment_work_multipliers()` sums the worn
  items' shares, at most `config.affix_work_max_share` (0.5), into time multipliers. main.js passes them to work.js as `equipment_work`
  (`set_work_context_provider()`), and `get_gathering_work_multiplier()` starts from them, so `getActivityEfficiency()` counts them. The
  gathering tooltip says "quickened by your gear" (`is_gathering_quickened_by_equipment()`). Workers don't wear the hero's gear.
- **Themes**: `affix_themes_by_group` (data/affixes.js) gives each group of `material_properties` its defaults (metal: Keen, Rending,
  Sturdy, Tempered, strength; mail and plate: defense and health; leather: evasion, agility, Evasion; hard leather: between; cloth: magic
  resistance, intuition, magic and mana, cold; bone: crit; wood: attack speed and hit). `fill_components()` merges them with the
  material's own `affix_themes` (turtleshell: water breathing, gryphonfeather: gale footing, golden silk and heartwood: fey sight, bear
  leather and almiraj fur: cold, alchemical wood and aeon silk: magic...) onto every component it makes. Capes take theirs in their
  template (`Equippable` keeps `item_data.affix_themes`): the Frostfur coat cold ×3, the Stormfeather cloak gale footing ×4, the Ashcloth
  mantle ash ward ×4. A frostfur coat rolls cold tolerance about half the time, a rat pelt cape a fifth.
- **Preview**: a crafting preview lists, after the count, the four likeliest families of the first affix with their chance
  (`get_likely_affixes()`), so the player sees what the materials steer.
- **Strength**: `config.affix_percent_tier_growth` is 1.05 (1.34 at S): what a percent multiplies already grows with the tier.
- **Verifier**: a work affix names a gathering activity, a flag is flat without growth, `weapon_types` are weapon types on a weapon-only
  family, and `affix_themes_by_group` and the materials' `affix_themes` name known groups and families.

## Done (A3)

- **Majors** (`src/data/affixes.js`, `kind: "major"`, `major`: one of `major_effects`, a `text` with `{value}`): Flame, Frost and Storm edge
  (`element`; swords, spears, axes, hammers and daggers, not wands and staffs, whose blows are already magic), twelve banes (`family`, one per
  family of `enemy_families`, weight 1/8 each), Leech (weapons), Thorns (torso, shield), Second wind (torso, cape), Soul hunger and Gem finder
  (every slot, weight 0.6), Tireless (legs, feet) and Wayfarer (feet, cape). Their value is a share: `range` × `affix_percent_tier_growth` per
  tier × the square root of the rarity multiplier. A legendary item gets 3 ordinary affixes and one major, a mythical one 4 and one.
- **Worn majors**: `get_affix_effects()` returns `majors` (`{key: value}`, `get_major_key()`: `"edge:fire"`, `"bane:beast"`, `"leech"`);
  `Person.addAllEquipmentBonus()` calls `set_worn_majors()` for the hero, and `get_worn_major(key)` sums them up to
  `config.major_affix_caps` of their effect; `get_worn_edges()` lists the edges. Nothing is saved: the equipment is.
- **Hooks**: in `Combat.doCombatAction()` (models/combat.js), a bane multiplies the hero's hits on its family, story fights too, next to the
  weaknesses; an edge adds, after a landed blow that isn't a spell nor magic, a magic hit of the share × the blow's damage with the element's
  weakness instead of the weapon's (fire sears), like a brand but without mana; leech heals the share of what the blow, brand and edges dealt
  (`heal_hero_in_combat()`, main.js, no xp); when an enemy's blow lands, the second wind heals once per fight (`Combat.second_wind_used`)
  below a quarter of the health, and thorns deal the share of the damage taken back to the one who struck, unless its blow was magic,
  with no defense against it. A thorns kill goes through `Combat.defeatEnemy()` (the death message, xp, loot, gem, `kill_target()`; the
  hero's own kills use it too), ends the round when it was the last one, and the fallen enemy doesn't act again. Outside fights:
  `get_soul_gain_multiplier()` (regression.js) × 1 + soul hunger, `roll_gem_drop()` × 1 + gem finder, `use_stamina()` × 1 − tireless,
  `get_global_travel_modifier()` (pathfinding.js) × 1 − wayfarer.
- **Display**: a major gives the tooltip a title ("~ Flame edge ~") and its line reads its text with the value; the name keeps the best
  prefix and suffix.
- **Verifier**: a major's effect, text, element or family, range, growth and cap, and a major for every slot at every tier.

## Done (A4)

- **Essences** (`affix_essences` in `src/data/affixes.js`, items made by `add_essences()` in items.js, tag `essence`, `essence_tier`): Faint,
  Dim, Clear, Bright, Vivid, Radiant and Timeless essence, tiers 1 to 7, worth `config.essence_base_value` × `config.essence_value_growth` per
  tier above the first. `get_salvage_result()` (salvage.js) adds one of the item's tier (`get_affix_tier()`) per ordinary affix and two per major.
- **Reforge state**: the affix chosen for reforging carries it, `[id, roll, reforges, pending]` (`normalize_affixes()` keeps it on the first such
  affix only; `get_reforge_state()` reads it). It is part of the key like the rest of the affixes, so keys, saves, `get_saved_item_key()` and the
  load need nothing more; an item without it keeps its old key. The value and the effects ignore it.
- **Offers** (`get_reforge_offers()`, affixes.js): drawn from a seed of the item (id, components, quality, affixes without their state), the
  affix and the number of the reforge, so they stay the same while the hero chooses, and the next reforge draws others. They are of the same
  kind (ordinary or major), never the old affix nor a group of the item's other affixes, with the themes of the item; `config.reforge_offers`
  (2), one more from `config.enchanting_third_offer_level` (20) of Enchanting, rolled from `config.enchanting_min_roll` × the Enchanting level's
  share of its highest (0.5 at 40) up to 1.
- **Reforging** (main.js): `begin_reforge(item_key, affix_id)` takes one of the stack, `config.reforge_essences` essences of its tier
  (`config.reforge_major_essences` for a major) and `config.reforge_money_share` × its value, gives Enchanting xp (`config.enchanting_xp_per_tier`
  × tier^1.2), and marks the affix reforged and waiting; `finish_reforge(item_key, index | -1)` puts the chosen offer in its place (reforged, not
  waiting) or keeps the old one. `get_reforge_obstacle()` says why not: another affix was reforged before, offers wait, no station of the item's
  tier where the hero is (`get_reforge_station_tier()`: the highest effective tier of the place's open station), too few essences or coins.
  Only carried items: a worn one has to be taken off first.
- **Enchanting** (data/skills.js): a crafting skill under Crafting mastery, like Salvaging; its description gives the offers and the lowest roll.
- **Display**: [reforge] on carried items with affixes ("[reforge: choose]" while offers wait) opens a menu under the item
  (`create_reforge_menu()`): the affixes that can be reforged with their cost, or the offers with [take] and the old affix with [keep]. The tooltip
  says how many times the affix was reforged.
- **Verifier**: one essence per tier and its item, the reforge config, and the Enchanting skill.

## Done (A5)

- **The model** (`src/affix_balance.js`, pure, also runs in node; `affix_balance_report(assumptions)` in the dev console, data from
  `get_affix_balance_data()` in main.js: the combat model's data with the enemies' families, the mean defense of each tier's armour parts by slot,
  the rarity multipliers). For each class from E, it takes the combat model's frontier (`find_frontier_share()`, `get_build()` "weapon") and
  compares the power of a sword user with a set of the class's tier and a rarity to the same set without affixes. Power against an enemy is the
  damage dealt per attack time × how long the hero lasts; the gain over a class is the geometric mean over its farmable enemies. Hits land at
  the calibrated chances (0.85 for the hero, 0.75 for the enemies) and move along `get_hit_chance()` with the attack and evasion points. The
  enemies' blows are a calibrated threat: blows that the set's defense halves, as many as take `fight_health_share` (0.3) of the hero's health in
  a fight without affixes. (The real attacks would make defense a cliff: near an enemy's attack, a little more makes the hero untouchable.)
  Three sets: an epic one at mean rolls (the power of the average of 200 drawn sets, not the average power, which a few lucky sets would sway), a
  mythical one at perfect rolls (the families as they come, since reforging changes one affix per item), and the ceiling, a mythical one whose
  families are chosen slot after slot for the most power, at perfect rolls. Non-combat affixes, stamina, mana, magic resistance and the majors
  outside fights count for nothing.
- **Goals and results**: epic at mean rolls +15–25% (the model: +15.5% to +17.8% from E to S), mythical at perfect rolls at most +60% (+53.5% to
  +58.6%), the ceiling under a class's step, ×4 (+137% to +190%), the best flat defense affix at most its armour part's defense (5–8%), and
  perfecting Keen at 0.95 on a mythical S sword about 35 reforges, 69 Timeless essences (at least 40). The plan's "a full mythical set with perfect
  rolls" meant the families as they come; with the families chosen, no ranges can keep both the epic goal and +60%: a set holds up to 28 ordinary
  affixes and 7 majors, so the ceiling's gain is about the epic set's to the sixth power.
- **What changed to get there**:
  - Each combat family adds about the same power (about 1% on an epic item at a mean roll): the ranges are set from the model, so each is small.
    The widest gap was the attributes: a point of strength already weighs about 4% at class E, so they are percents now (`of the ox`, `of the hare`,
    `of steady hands`, `of insight`, `of the arcane`).
  - Attributes on a few slots (strength on weapon, torso, arms, shield; agility on legs, feet, cape; dexterity on weapon, arms, head; intuition and
    magic on weapon, head, cape), life on head, torso, legs and shields, Evasion levels on feet and capes: on every slot, a set stacked one seven times.
  - Growth: `config.affix_flat_tier_growth` 1.4 (the hero's health and armour grow about that much a class), a family's own `tier_growth` (Rending:
    1.9, like the enemies' defense), `config.affix_skill_levels_per_tier` 0.2. Ranges are narrower (the highest 1.5 × the lowest), so a perfect
    roll is a fifth above a mean one.
  - Majors: edges 3–6%, second wind 4–8% (cap 15%), leech a share of the **max health** per blow that deals damage (0.25–0.5%, cap 1.5%: a share
    of the damage grew with the enemies' health, which is far above the hero's at the higher classes, so nothing could bound it), edge cap 30%.
  - Display: percents below 1% and majors below 5% with two decimals, flat values below 1 with three.
- **Two combat fixes found on the way** (see CLAUDE.md, known issues): the enemies' blows met the hero's agility × √intuition instead of their
  evasion points, so the Evasion skill, the stances, the light and the Elusive affix did nothing for dodging; and armour penetration was applied
  nowhere. Both count now, penetration up to `config.armor_penetration_max_share` (half) of the target's defense.
- The soul thresholds don't move: the model's sets change the frontier by less than a sub-tier (epic) and well under a class (the ceiling), and the
  soul model doesn't simulate combat.

## Open questions

- Should the crafting skill bias the roll (a higher roll for a master smith), or only quality? The plan leaves it to quality and
  to Enchanting.
- Should jewelry (amulets, rings) get a quality, and then affixes? That changes their stats, so it's left out.
- Should high-rarity trader stock, or rewards, ever carry affixes? The decision says no.
