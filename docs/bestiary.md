# Bestiary: plan

The goal is at least ten creatures per monster class, and a finer scale inside each class. This plan also makes the bestiary itself
worth reading: families, habitats, creatures that only come out at night or in some seasons, a few shared combat traits, and
knowledge that grows with each kind hunted.

Rules for every phase:

- a creature keeps its monster class: only its rank moves (see "Sub-tiers"), so soul pressure, gems, materials and guardians
  don't change for what exists;
- the creatures and zones are original or come from old folklore and medieval bestiaries, written in the game's own words;
- every new creature lives in at least one farmable combat zone, and drops the materials of its class (`docs/materials.md`);
- new text keys go in `locales/english.js`, the verifier checks every new id and reference, one headless test per phase, then the whole
  suite, one changelog line per visible change (spoilers wrapped).

## What exists

| Class | Ranks | Farmable creatures in the bestiary | Guardian |
|---|---|---|---|
| F | 1–2 | 6: starving wolf rat, wolf rat, mana-gorged wolf rat, elite wolf rat, young wolf, starving wolf | |
| E | 3–4 | 2: wolf, elite wolf rat guardian (Mysterious gate) | |
| D | 5–6 | 9: boar, red ant queen, slums thug, angry mountain goat, huge dragonfly, unicorn (in no zone), dragonfly queen, boar matriarch, grizzly squirrel | |
| C | 7 | 6: direwolf, direwolf hunter, red ant swarm, river crab, almiraj, grand old boar | Horned elder |
| B | 8 | 5: wall rat, bandersnatch, forest bear, stone crab, frog | Lake matriarch |
| A | 9–10 | 7: starmetal scarab, grizzly bear, alligator, giant snake, basilisk, snapping turtle, owlbear | Starfall colossus |
| S | 11+ | 4: catoblepas, bone gnawer, nightmane, aeon weaver | The first weaver |

- 39 farmable creatures plus 4 guardians, and 26 story or exam opponents outside the bestiary.
- Class E is almost empty: between the village wolves and the boars, the hero fights the same two creatures.
- The unicorn has a template, but no zone spawns it. It has the goat's stats and loot.
- Most zones hold a single kind. A zone picks its enemies uniformly from a fixed list: nothing depends on the hour, the
  season, the moon or the weather, though the game tracks all four.
- The first kill shows everything in the bestiary: stats, loot and chances. After that, killing more teaches nothing.
- The bestiary is one list sorted by rank. It has no families, no habitats, no sense of what is still missing.
- Tags are loose. `beast`, `insect`, `aquatic`, `human`, `construct` and `eldritch` exist, `Butchering` reads `beast`,
  `Pest killer` reads `small` and `Giant slayer` reads `large`.

## Decisions (recommended)

1. **Three sub-tiers per class**, written F−, F, F+ … S−, S, S+. A rank is `3 × class index + sub-tier`, from 1 (F−) to 21 (S+).
2. **Twelve farmable creatures per class** (84 in all, 45 of them new), at least three per sub-tier. Guardians and story fights
   don't count. The verifier enforces at least ten per class.
3. **Families**: each creature belongs to one of twelve families, shown in the bestiary and used by the traits and the
   optional weaknesses.
4. **Traits**: nine shared combat behaviours (pack, flying, shell, regenerates, enrages, venomous, drains, ambush, rises again),
   each implemented once and given to several creatures, plus the eldritch "unnatural" aura.
5. **Spawn tables**: a zone's list takes weights and conditions (hours, season, moon phase, weather), so some creatures only
   come out at night, in summer, under a new moon or in the rain. Every zone keeps at least one unconditional entry.
6. **Knowledge**: the kill count of each kind (already saved and kept by a regression) gives four levels of knowledge, with
   small bonuses against that kind. Creatures not met yet show as "???" with their class and habitat.
7. **Loot**: the class materials of `docs/materials.md`, plus about fifteen new items: a few trophies (for the altar), a few
   reagents, and three healing potions for classes B, A and S, which close the gap that M5 left (Mend outheals every potion
   from B on).
8. **Souls**: decay stays per kind, so hunting many kinds pays more than farming one. The soul thresholds are raised with the
   balance model to keep an S soul at about 3200 h.
9. **Weaknesses** (families against weapon types and spell elements): an optional last phase, shared with the "Later" list of
   `docs/magic.md`.

## Sub-tiers

### Ranks

| Class | F | E | D | C | B | A | S |
|---|---|---|---|---|---|---|---|
| Ranks (−, plain, +) | 1, 2, 3 | 4, 5, 6 | 7, 8, 9 | 10, 11, 12 | 13, 14, 15 | 16, 17, 18 | 19, 20, 21 |

- `monster_classes` gets `min_rank` 1, 4, 7, 10, 13, 16, 19. `get_monster_subtier(rank)` returns 0, 1 or 2, and
  `get_monster_class_label(rank)` returns "C−", "C" or "C+". The verifier accepts ranks 1 to 21.
- Guardians are the + of their class. Story and exam opponents take the plain sub-tier of their class, unless a fight needs
  otherwise.
- Ranks are not saved (the bestiary saves kill counts by name), so nothing needs a migration.
- What reads the rank keeps reading the class: soul pressure, gem drops, the nemesis, the soul model, contracts and the combat
  model. The bestiary sorts by rank as before, which now sorts by sub-tier.

### Soul values

A sub-tier's soul value is the geometric step between its class and the next one: `soul_value × (next soul_value /
soul_value)^(sub-tier / 3)`. S keeps `config.soul_value_rank_multiplier` (1.4) between its sub-tiers.

| Class | − | plain | + |
|---|---|---|---|
| F | 1 | 1.8 | 3.3 |
| E | 6 | 9 | 13.4 |
| D | 20 | 27 | 37 |
| C | 50 | 67 | 90 |
| B | 120 | 163 | 221 |
| A | 300 | 416 | 577 |
| S | 800 | 1120 | 1568 |

Existing creatures move a little. The owlbear goes from 420 to 577 and the boar matriarch from 28 to 37. The wolf stays at 6 and
the nightmane at 1120.

### Display

- The class badge in combat shows the sub-tier ("C+"), with the ▲ of soul pressure as before.
- The bestiary groups entries by class, with a header per class ("C — 7 of 12 known") and the sub-tier on each entry.
- A zone's tooltip lists the creatures known to live there.

### Stat bands

New creatures stay inside the band of their sub-tier, taken from what exists (guardians left out). The combat model and a new
`bestiary_report()` list those outside it.

| Sub-tier | Health | Attack | Defense |
|---|---|---|---|
| F− / F / F+ | 20–40 / 60–120 / 150–250 | 4–8 / 15–35 / 20–35 | 0–2 / 3–10 / 6–15 |
| E− / E / E+ | 250–350 / 350–500 / 500–700 | 35–50 / 45–60 / 55–75 | 15–25 / 20–30 / 25–40 |
| D− / D / D+ | 400–700 / 600–1200 / 800–2400 | 40–70 / 80–150 / 150–320 | 25–45 / 30–60 / 50–80 |
| C− / C / C+ | 800–1500 / 1800–2500 / 2000–5000 | 100–200 / 150–300 / 350–500 | 20–60 / 40–150 / 40–110 |
| B− / B / B+ | 3500–4500 / 6000–8000 / 9000–12000 | 400–720 / 400–600 / 500–700 | 50–200 / 450–700 / 400–600 |
| A− / A / A+ | 9000–12000 / 12500–17000 / 18000–22000 | 650–800 / 450–850 / 500–950 | 600–1100 / 400–600 / 700–1000 |
| S− / S / S+ | 22000–25000 / 22000–27000 / 28000–32000 | 525–950 / 600–1100 / 1100–1400 | 550–700 / 650–800 / 800–1000 |

S+ has no farmable creature yet: its band sits between the nightmane and the first weaver. A creature with a strong trait (a
shell, regeneration) sits at the low end of its band.

## Families

| Family | Who | Notes |
|---|---|---|
| Beast | rats, wolves, boars, bears, goats, big cats, badgers, dogs, the stag, the wolverine | keeps the `beast` tag (Butchering) |
| Bird | crows, eagles | `beast` tag too |
| Reptile | snakes, the alligator, the turtle, the basilisk, the cockatrice | `beast` tag too |
| Insect | ants, dragonflies, beetles, hornets, the centipede, scarabs, weavers, the star-eater worm | |
| Aquatic | crabs, the frog, the pike, the leech, the lake serpent | |
| Fabled beast | unicorn, almiraj, bandersnatch, owlbear, catoblepas, nightmane, yale, bonnacon, leucrota, gryphon, manticore, wolpertinger, kelpie, mountain troll, hart of ages | `beast` tag too |
| Dragon | wyvern, lindworm, hydra, elder wyrm | `beast` tag too |
| Human | thugs, bandits | |
| Eldritch | wall rat, eyeless crawler, whispering mass | |
| Construct | timeworn sentinel (and the exam constructs) | `inanimate` |
| Spirit | the barghest, the star wisp, the miasma wraith, the ember phoenix | |
| Undead | boneyard revenant | |

An enemy gets a `family` (one of these ids). The verifier requires one on every bestiary enemy.

## Traits

`traits: [id]` on a template. Each trait is implemented once (`src/enemy_traits.js`), shown in the bestiary with its explanation,
and left out of the combat model except where noted.

| Trait | Effect | Counter |
|---|---|---|
| Pack | +10% attack for each other member of its kind still standing | multi-target spells, Cleave |
| Flying | ×1.5 evasion against blows, except a spear's | spears, spells |
| Shell | ×1.5 defense | a hammer ignores it (Shattering blow) |
| Regenerates | heals 2% of its max health each action | burst damage (fire stops it, with weaknesses) |
| Enrages | below 30% health: ×1.5 attack, ×1.2 attack speed | finish it fast, Stillness |
| Venomous | its hits poison (the existing `on_hit` effects) | antidotes, Purge |
| Drains | heals by half of the damage it deals | defense, wards |
| Ambush | its first blow of a fight hits twice as hard | Ward, high health |
| Rises again | the first time it falls, it gets back up with 40% health | — |
| Unnatural | while it stands, the hero's intuition is lowered by 10%, less with Strength of mind | Strength of mind |

They use what combat already has: `on_hit`, `on_damaged`, `on_death`, and the per-fighter modifiers of `Combat`
(`addFighterModifier()`). The model counts shell, regeneration and rises again, which change how long a fight lasts.

## Spawn tables

- `enemies_list` and `enemy_groups_list` entries can be objects: `{enemy, weight = 1, conditions}` for a single enemy, and
  `{enemies, weight, conditions}` for a group. Plain strings still work.
- `get_next_enemies()` draws among the entries whose conditions hold, with `get_context()`. The keys are the usual ones: `hours`,
  `season`, `moon_phase`, `weather`, `world_events` and `regression`.
- "Night" is `hours: {from: 20, to: 5}`. A rare creature has a weight of about 0.05.
- The zone's tooltip and the creature's habitat line show when it comes out ("at night", "in summer", "under a new moon",
  "in the rain"), once the creature is known.
- The verifier checks every entry's enemy and condition keys, and that every zone keeps at least one unconditional entry, so a
  zone is never empty.

## Knowledge

The kill count of each kind (`enemy_killcount`, saved and kept by a regression) gives a level of knowledge. No new state is saved.

| Level | Kills | What it gives |
|---|---|---|
| Unknown | 0 | the entry shows "???" with its class, sub-tier and family, and the zones it lives in, once one of them is unlocked |
| Encountered | 1 | what the bestiary shows today: description, stats, loot |
| Observed | 10 | a line on its habits, its traits explained, when it comes out |
| Studied | 50 | +5% damage against that kind |
| Mastered | 200 | another +5% damage, −10% damage taken from it, its weaknesses (with the optional phase) |

- The bonuses go through the same place as the nemesis bonus (`get_nemesis_damage_multiplier()` in combat.js).
- 200 kills is twice the soul decay scale (100): mastery comes after the souls of a kind have faded, so it rewards hunting it anyway.
- The bestiary shows the level of each entry, and a counter per class and per family.

## New creatures

★ marks a new creature or a new item, ✓ one that exists.

### Class F

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Starving wolf rat | F− | Beast | Infested field | | | rat parts |
| ✓ Wolf rat | F− | Beast | Eastern storehouse, Infested field, Cave room, Cave depths | | | rat parts |
| ★ Crop beetle | F− | Insect | Infested field | spring to autumn | shell | none |
| ★ Cave bat | F− | Beast | Cave room, Hidden tunnel | | flying | none |
| ✓ Mana-gorged wolf rat | F | Beast | Cave depths | | (caster) | rat parts |
| ✓ Elite wolf rat | F | Beast | Hidden tunnel, Pitch black tunnel | | pack | rat parts |
| ★ Carrion crow | F | Bird | Village outskirts, Infested field | daytime | flying | ★ Shiny trinket (junk that sells) |
| ★ Giant centipede | F | Insect | Cave depths | | venomous | none |
| ✓ Young wolf | F+ | Beast | Village outskirts, Forest, Deep forest | | pack | wolf parts |
| ✓ Starving wolf | F+ | Beast | Village outskirts, Forest, Deep forest | | pack | wolf parts |
| ★ Stray dog | F+ | Beast | Village outskirts | night | pack | Wolf pelt |
| ★ Viper | F+ | Reptile | Forest | summer | venomous | ★ Viper venom (alchemy: antidotes) |

### Class E

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Wolf | E− | Beast | Village outskirts, Deep forest | | pack | wolf parts |
| ★ Badger | E− | Beast | Deep forest | | enrages | Wolf pelt, Animal fat |
| ★ Hornet swarm | E− | Insect | Deep forest | summer | venomous, flying | none |
| ★ Highway bandit | E− | Human | ★ Bandit camp | | pack | ★ Stolen goods (junk that sells) |
| ★ Giant leech | E | Aquatic | ★ Town sewers | | drains | none |
| ★ Mountain lynx | E | Beast | ★ Rocky ledge | | ambush | Wolf pelt |
| ★ Cliff eagle | E | Bird | ★ Rocky ledge | daytime | flying | none |
| ★ Bandit archer | E | Human | ★ Bandit camp | | pack | Stolen goods |
| ✓ Elite wolf rat guardian | E+ | Beast | Mysterious gate | | | rat parts, Weak monster bone |
| ★ Rat king | E+ | Beast | ★ Town sewers (every fifth group) | | regenerates | ★ Rat king's knot (trophy) |
| ★ Bandit chief | E+ | Human | ★ Bandit camp (every fifth group) | | enrages | Stolen goods, an iron weapon |
| ★ Barghest | E+ | Spirit | Village outskirts | night, new moon | drains, magic blows | ★ Barghest fang (trophy) |

### Class D

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Boar | D− | Beast | Forest clearing | | enrages | boar parts |
| ✓ Red ant queen | D− | Insect | Red ant nest | | | none |
| ✓ Slums thug | D− | Human | Gang hideout | | pack | none |
| ★ Stag | D− | Beast | Forest clearing | | enrages in autumn | Mountain goat hide |
| ✓ Angry mountain goat | D | Beast | Gentle mountain slope | | | goat parts |
| ✓ Huge dragonfly | D | Insect | Infested woods | | flying, venomous | none |
| ✓ Unicorn (placed) | D | Fabled beast | Gentle mountain slope | full moon nights, rare | | ★ Unicorn hair (trophy, reagent) |
| ★ Gang enforcer | D | Human | Gang hideout (every fifth group) | | enrages | none |
| ✓ Dragonfly queen | D+ | Insect | Infested woods | | flying, venomous | none |
| ✓ Boar matriarch | D+ | Beast | Primeval forest | | enrages | boar parts |
| ✓ Grizzly squirrel | D+ | Beast | Primeval forest, Bramble path | | | none |
| ★ Wolpertinger | D+ | Fabled beast | Forest clearing | dusk, rare | flying, ambush | ★ Wolpertinger antler (trophy) |

### Class C

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Direwolf | C− | Beast | Forest den | | pack | wolf parts, Direwolf hide |
| ✓ Red ant swarm | C− | Insect | Red ant nest | | | herbs |
| ★ Giant pike | C− | Aquatic | Riverbank shore | | ambush | Crab meat |
| ★ Leucrota | C− | Fabled beast | ★ Canyon ledges | night | ambush (it mimics voices) | Direwolf hide, Weak monster bone |
| ✓ River crab | C | Aquatic | Riverbank shore | | shell | Crab meat, Crab chitin |
| ✓ Direwolf hunter | C | Beast | Forest den | | pack | wolf parts, Direwolf hide |
| ★ Yale | C | Fabled beast | Alpine meadow | | | Mountain goat horn, Almiraj fur |
| ★ Snow leopard | C | Beast | Alpine meadow | more in winter | ambush | Almiraj fur |
| ✓ Almiraj | C+ | Fabled beast | Alpine meadow | | | Almiraj fur, Almiraj horn |
| ✓ Grand old boar | C+ | Beast | Primeval forest | | enrages | boar parts |
| ★ Kelpie | C+ | Fabled beast | Riverbank shore | rain or night | drains, magic blows | ★ Kelpie mane (trophy) |
| ★ Bonnacon | C+ | Fabled beast | ★ Canyon ledges | | enrages, its hits burn | Direwolf hide, Weak monster bone |

### Class B

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Wall rat | B− | Eldritch | Writhing tunnel | | unnatural | rat parts |
| ✓ Bandersnatch | B− | Fabled beast | Primeval forest, Bramble path | | | Bandersnatch hide, claws |
| ★ Eyeless crawler | B− | Eldritch | ★ Writhing depths | | unnatural | Monster bone |
| ★ Wolverine | B− | Beast | Bears' den | | enrages | Bear hide |
| ✓ Forest bear | B | Beast | Bears' den | | | bear parts |
| ✓ Stone crab | B | Aquatic | Crab spawning grounds | | shell | crab parts |
| ★ Mountain troll | B | Fabled beast | ★ High pass | | regenerates | ★ Troll blood (reagent), Monster bone |
| ★ Amphisbaena | B | Reptile | Bramble path | | venomous, two blows per action | Monster bone |
| ✓ Frog | B+ | Aquatic | Water's edge | | venomous | frog parts, Bufonite |
| ★ Wyvern | B+ | Dragon | ★ High pass | | flying, venomous | Monster bone, Bandersnatch hide |
| ★ Lake serpent | B+ | Aquatic | Water's edge | rain | | Frog hide, Monster bone |
| ★ Whispering mass | B+ | Eldritch | ★ Writhing depths | | unnatural, magic blows | none |

### Class A

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Starmetal scarab | A− | Insect | Crater floor | | shell | Meteoric iron ore |
| ✓ Grizzly bear | A− | Beast | Primeval forest, Crater floor | | | bear parts |
| ★ Cockatrice | A− | Reptile | ★ Sunken grove | | venomous (its glance slows) | Monster beak, Alligator skin |
| ★ Star wisp | A− | Spirit | Crater floor | night | flying, magic blows | Meteoric iron ore (rare) |
| ✓ Alligator | A | Reptile | The swamplands | | | alligator parts |
| ✓ Giant snake | A | Reptile | The swamplands | | | snake parts |
| ✓ Basilisk | A | Reptile | Bramble path | | venomous | Evil eye, Alligator skin |
| ★ Manticore | A | Fabled beast | ★ Eyrie | | venomous, ambush | Monster bone, ★ Manticore spine (trophy) |
| ✓ Snapping turtle | A+ | Reptile | The swamplands | | shell | Turtle shell |
| ✓ Owlbear | A+ | Fabled beast | Bramble path, Crater floor | | | Gryphon feather, Monster beak |
| ★ Gryphon | A+ | Fabled beast | ★ Eyrie | | flying | Gryphon feather, Gryphon pinion |
| ★ Lindworm | A+ | Dragon | ★ Sunken grove | | venomous | ★ Lindworm blood (reagent), Alligator skin |

### Class S

| Creature | Sub-tier | Family | Zone | Spawn | Traits | Loot |
|---|---|---|---|---|---|---|
| ✓ Catoblepas | S− | Fabled beast | Miasma meadow | | venomous | Catoblepas hide and meat |
| ✓ Bone gnawer | S− | Beast | Giants' boneyard | | | Ancient bone |
| ★ Miasma wraith | S− | Spirit | Miasma meadow | night | drains, magic blows | none |
| ★ Hart of ages | S− | Fabled beast | Nightmane pasture | | its blows slow the hero (Chronomancy) | Nightmane pelt, ★ Ageless antler (trophy) |
| ✓ Nightmane | S | Fabled beast | Nightmane pasture | | | Nightmane pelt |
| ✓ Aeon weaver | S | Insect | Silken galleries | | magic blows | Aeon silk, Aeon crystal |
| ★ Boneyard revenant | S | Undead | Giants' boneyard | night | rises again | Ancient bone |
| ★ Timeworn sentinel | S | Construct | Silken galleries | | shell | Aeonite ore |
| ★ Hydra | S+ | Dragon | ★ Drowned hollow | | regenerates, one more blow for each quarter of health lost | Catoblepas hide, ★ Hydra scale (trophy) |
| ★ Star-eater worm | S+ | Insect | ★ Crater heart | | shell, ambush | Meteoric iron ore, Aeonite ore |
| ★ Ember phoenix | S+ | Spirit | ★ Crater heart | | flying, rises again | ★ Phoenix ash (reagent) |
| ★ Elder wyrm | S+ | Dragon | ★ Wyrm's roost | | enrages | Ancient bone, ★ Wyrm scale (trophy) |

Counts: F 12 (6 new), E 12 (10 new), D 12 (3 new and the unicorn placed), C 12 (6 new), B 12 (7 new), A 12 (5 new), S 12 (8 new).

## New zones

| Zone | Off | Class | Opens | Creatures |
|---|---|---|---|---|
| Bandit camp | Forest road | E | 2 clears of the Deep forest | highway bandits and archers, the chief every fifth group |
| Town sewers | Slums | E | reaching the Slums | giant leeches and wolf rats, the rat king every fifth group |
| Rocky ledge | Mountain path | E | open | mountain lynx, cliff eagles |
| Canyon ledges | Carya Canyon | C | crossing the Precarious tree bridge | leucrotas (night), bonnacons |
| High pass | Mountain camp | B | 3 clears of the Alpine meadow | mountain trolls, wyverns |
| Writhing depths | Nearby cave | B | 3 clears of the Writhing tunnel | eyeless crawlers, whispering masses, wall rats |
| Eyrie | Mountain camp (past the High pass) | A | 3 clears of the High pass | gryphons, manticores |
| Sunken grove | Swampland tribe | A | Swamp reputation 600 (the chief's trial, left for later in `docs/gameplay.md`) | cockatrices, lindworms |
| Crater heart | Starfall crater | S | 3 clears of the Crater floor | star-eater worms, ember phoenixes |
| Drowned hollow | Hollow of ages | S | 2 clears of the Silken galleries | the hydra |
| Wyrm's roost | Mountain camp (past the Eyrie) | S | 3 clears of the Eyrie and guild rank A | the elder wyrm |

- Openings go through `rewards_with_clear_requirement` (replayed on load), so older saves get them.
- The Writhing depths are the first step of the magic dungeon of `docs/magic.md` ("Later"). The "Dungeon entrance" in the town is
  left alone: it belongs to the upstream game.
- New creatures in existing zones join their spawn tables with a weight. Zones that held a single kind now hold two or three.

## Loot and new items

- Each new creature drops the materials of its class that fit its body: leather from fur, bone or chitin otherwise, and meat
  where it can be eaten. Insects and spirits drop little, as the existing ones do.
- Trophies (`trophy` tag, so the altar takes them): Rat king's knot, Barghest fang, Unicorn hair, Wolpertinger antler, Kelpie mane,
  Manticore spine, Ageless antler, Hydra scale and Wyrm scale. Each is worth about three kills of its creature.
- Junk that sells: Shiny trinket and Stolen goods.
- Reagents and the healing potions that M5 lacks:
  - Viper venom: an antidote (Alchemy ~8);
  - Troll blood: "Troll-blood draught", healing for class B (Alchemy ~36);
  - Lindworm blood: "Dragonblood tonic", healing for class A (Alchemy ~44);
  - Phoenix ash: "Phoenix draught", healing for class S (Alchemy ~52).
- With these potions, the combat model checks healing at every class (`healing_checked_classes` from E to S).

## Achievements, contracts and books

- Achievements with titles: "Naturalist" (every creature of F to D), "Monster hunter" (C to A), "Slayer of ages" (S), and
  "Bestiarist" (50 kinds studied). A check like the regression achievements' does it at startup and on each kill.
- The guild's kill contracts get the new creatures of their rank. Bounties for the rare ones (barghest, wolpertinger, unicorn)
  pay more and count only kills under their conditions.
- An omen, "First sight": kill three kinds never killed in any life (`report_game_event("kill")` already carries the enemy).
- Two books: "Field guide to lesser beasts" (antique store) and "Bestiary of the far wilds" (the mages' library, Adept). Their
  `book_note`s tell where and when the rare creatures of F to D and of C to S come out.

## Balance

- **Souls**: decay counts per kind, so 45 new kinds bring more souls at full value. `balance_report()` is re-run, and the soul
  thresholds from C up are raised until an S soul takes about 3200 h again (the S threshold went from 15M to 18M for three new S
  creatures, so expect it near 25M).
- **Combat**: the combat model takes the median of each class's farmable creatures. New creatures inside their bands keep the
  medians close, and `magic_balance_report()` must still meet its 38 goals.
- `bestiary_report()` (dev console): per class and sub-tier, the count, the soul value, and each creature's stats against its band.

## Saves, regression, verifier

- **Saves**: nothing new is saved. Knowledge comes from the saved kill counts, zones are unlocked like the others, and the new items
  are ordinary items.
- **Regression**: the new zones reset with the world. The bestiary and the knowledge levels are kept.
- **Verifier**:
  - ranks from 1 to 21;
  - a known family on every bestiary enemy, known traits;
  - every bestiary enemy in at least one farmable combat zone (the unicorn would have been caught);
  - at least `config.bestiary_min_per_class` (10) farmable creatures per class;
  - spawn entries: enemy, condition keys and weights;
  - an unconditional entry in every zone.
- **Tests**: one headless test per phase.

## Phases

Each phase is one pull request with its tests, docs and changelog.

| Phase | Content |
|---|---|
| B1 | sub-tiers (ranks, soul values, badges), families, re-ranking every enemy, the bestiary grouped by class, verifier, soul model |
| B2 | spawn tables, traits, knowledge levels, "???" entries and habitats, the unicorn placed |
| B3 | classes F and E: 16 creatures, Bandit camp, Town sewers, Rocky ledge, viper venom and the antidote |
| B4 | classes D and C: 9 creatures, Canyon ledges |
| B5 | classes B and A: 12 creatures, High pass, Writhing depths, Eyrie, Sunken grove, the B and A healing potions |
| B6 | class S: 8 creatures, Crater heart, Drowned hollow, Wyrm's roost, the S potion; achievements, contracts, omen, books, balance pass |
| B7 | weaknesses: each family against weapon types and spell elements (fire, frost, lightning), shown at "Mastered" |

## Done (B1)

- **Sub-tiers** (`src/data/monster_classes.js`): `min_rank` 1, 4, 7, 10, 13, 16, 19; `monster_subtiers` (lower "−", middle, upper
  "+"), `ranks_per_class`, `max_monster_rank` (21), `get_monster_subtier(rank)` and `get_monster_class_label(rank)`. `get_soul_value()`
  takes a third of the geometric step to the next class per sub-tier (the table above), and S steps by
  `config.soul_value_rank_multiplier` (1.4).
- **Re-ranking**: every enemy got the rank of the table in "What exists", guardians the + of their class (horned elder C+, lake
  matriarch B+, starfall colossus A+, the first weaver S+), the guild examiners and the mages' exam opponents the middle sub-tier of the
  class they test (Animated armour E, Warded duelist D, Conjured wisp C, Tower golem A, Bound construct S). Classes didn't change, only
  the ranks inside them, so soul pressure, gem drops and the zones' first-clear souls keep their class.
- **Families**: `enemy_families` (`src/enemies.js`, the twelve of "Families", each with a name and a description) and `Enemy.family`,
  given to every enemy (examiners and exam opponents included, though they're not in the bestiary).
- **Display**: the class badge shows the sub-tier ("A+", same colour as the class; its title "A+-class monster (the upper sub-tier of
  A)"); the bestiary is grouped by class, under headers "Class C — 1 of 7 known" (out of the bestiary enemies of that class, rebuilt by
  each new entry); the bestiary tooltip gives "Class: A+ (upper A)" and "Family: Fabled beast" (the description as its title). The
  zones' habitats are for B2. The help page's "Combat" section explains classes and sub-tiers.
- **Verifier**: ranks from 1 to 21, classes starting at the rank of their first sub-tier, each rank worth more souls than the one below,
  a known family on every enemy that has one and on every bestiary enemy. The minimum per class waits for B6 (it can only pass then).
- **Souls**: the sub-tiers raised the souls of most monsters (owlbear 420 → 577, frog 120 → 221), so B, A and S went from 250k, 2M and
  18M to 320k, 2.5M and 23.5M: `balance_report()` gives an S soul at 3240 h and the first S kill at 536 h (3240 h and 539 h before).
- **Saves**: nothing new is saved (ranks and families are content).
- **Test**: `t_bestiaryA` (29 checks).

## Done (B2)

- **Spawn tables** (`CombatZone`, `src/models/location.js`): an entry of `enemies_list` is an enemy id or `{enemy, weight = 1, conditions,
  conditions_text}`, one of `enemy_groups_list` `{enemies, weight = 1, conditions, conditions_text}`. The zone keeps them in `enemy_spawns`;
  `enemies_list` is now an accessor that gives the ids (as before) and replaces the table when it's assigned, so older code that reads or
  assigns it still works. `get_next_enemies({context})` draws each enemy (or a random group) by weight among the entries whose conditions
  hold (`process_conditions()`); without a context only the unconditional ones come out. `set_new_combat()` passes `get_context()`.
  `get_farmable_enemy_ids()` gives what comes out whatever the conditions: the combat model and the omens use it, so a creature of full
  moon nights isn't a farming target. Night is `hours: {from: 20, to: 4}`, as `night_time` in `game_time.js`.
- **The unicorn** comes out on the Gentle mountain slope on full moon nights (weight 0.05: about one creature in 21 then), with a
  description, its habits and ★ Unicorn hair (10%, a material with the `trophy` tag, so the altar takes it; its recipe waits for B5).
  Its stats are unchanged.
- **Traits** (`src/enemy_traits.js`): the ten of the table, each with a name and a description, and `traits` on the Enemy. The fight
  (`models/combat.js`) applies them: pack (+10% attack for each other pack hunter *of its family* still standing) and enrages in
  `setAttackLoop()`; regenerates when it acts; flying (evasion) and shell (defense) against the hero's blows, from the weapon type of the
  blow (a spear against flying, a hammer against a shell; spells and magic blows go through a shell); ambush on its first blow of the
  fight; drains after its damage; rises again when it would fall; unnatural through the hero's stat source `enemy_traits`
  (`Hero.setEnemyTraitPenalties()`), updated when the fight starts, when an unnatural creature falls and when the fight ends. Venomous is
  the name of what its `on_hit` already does (the verifier requires one). Assigned as in the plan: pack (elite wolf rat, the three
  wolves, slums thug, direwolf, direwolf hunter), enrages (the three boars), flying and venomous (the dragonflies), shell (river crab,
  stone crab, starmetal scarab, snapping turtle), venomous (frog, basilisk, catoblepas), unnatural (wall rat).
- **Shell compensation**: the four shelled creatures lost a third of their defense (×1.5 gives it back against blows) and keep their
  magic resistance as an explicit value, so a sword sees the same defense as before, spells the same resistance, and a hammer does
  better.
- **Knowledge** (`src/bestiary_knowledge.js`): `knowledge_levels` (unknown, encountered 1, observed 10, studied 50, mastered 200) from
  `enemy_killcount`; nothing is saved. Studied +5% damage, mastered +10% and 10% less damage taken, next to the nemesis multiplier in
  `doCombatAction()`.
- **Bestiary**: each entry has a mark per level past encountered (◆ observed, ◆◆ studied, ◆◆◆ mastered) and its tooltip gives the level,
  the kills to the next one, the habits (`habits`, a line on every bestiary creature, from observed), its traits (named, then explained
  from observed) and where it lives ("Lives in", with when it comes out and "rare" from observed: `describe_spawn_conditions()`, or a
  spawn's `conditions_text`). A creature never killed that lives in a zone the hero can reach (the zone open and its parent unlocked)
  shows as "???" with its class, family and zones (`update_bestiary_unknown_entries()`, on startup and on each unlock). The class headers
  count the known ones and the mastered ones, and a line on top counts the known kinds of each family.
- **Zones**: the travel choice to a combat zone and the zone's name, inside it, have a tooltip with the creatures known to live there
  (and when they come out, once observed) and how many are still unknown (`get_zone_creatures_html()`).
- **Model** (`combat_balance.js`): a shell multiplies the defense against sword blows (`get_blow_defense()`), regeneration and rising
  again add health at the frontier (`get_effective_health()`, `assumptions.enemy_actions_per_hero_action`). With the compensation, the
  goals of `docs/magic.md` all hold (38 of 38). The soul model doesn't change (ranks didn't).
- **Verifier**: spawn weights (a number above 0), spawn condition keys (hours, season, moon_phase, day_of_week, weather, world_events,
  regression, flags) and their values (seasons are checked now), an unconditional entry in every zone (groups in order can't have
  conditions), every bestiary enemy spawned by a combat zone, known traits (once each), venomous with an `on_hit`, habits as text.
- **Saves**: nothing new is saved.

## Done (B3)

- **Sixteen creatures of classes F and E** (`src/enemies.js`, after the B2 creatures): the table above, each with a description, its
  habits, its family and its traits. Their stats sit inside the band of their sub-tier (a shell counts ×1.5 on the defense); the E ones
  were tuned so the class keeps the medians the combat model reads (defense 24, health 440), which keeps the goals of `docs/magic.md`
  (38 of 38; the E healing staff, 0.70, is still the tightest). The venomous ones poison through their `on_hit`: "Centipede venom",
  "Viper bite" and "Hornet stings" (the hornets also take 10% of the hero's dexterity), all `debuff` and `poison`. The barghest bites with magic
  (`attack_damage_type: "magic"`) and has its own magic resistance. The rat king strikes twice and regenerates; the hornet swarm stings
  three times, for less each.
- **Spawns in existing zones**: Infested field (crop beetles except in winter), Cave room and Hidden tunnel (cave bats), Cave depths
  (giant centipedes), Forest (stray dogs at night, vipers in summer, carrion crows by day), Deep forest (badgers, hornet swarms in summer,
  the barghest on moonless nights, weight 0.1) and Village outskirts (stray dogs, the barghest). The outskirts are only open during the
  Wolf raid, so the plan's outskirts creatures also live elsewhere: stray dogs in the Forest at night, the barghest in the Deep forest.
  The carrion crow (F) isn't in the Infested field: its 60 health and 15 attack knocked out a fresh hero who clears the field's F− rats
  in seconds, so it lives in the Forest, by day (the raid is at night, so not in the outskirts either).
- **Three zones** (`src/data/locations.js`): "Bandit camp" (off the Forest road, 90 minutes away, opened by 2 clears of the Deep forest
  through its `rewards_with_clear_requirement`, so older saves get it; highway bandits twice as often as archers, the chief and two of
  his men every fifth group), "Town sewers" (off the Slums, open, narrow and dark, under a roof; giant leeches and wolf rats, the rat
  king and three wolf rats every fifth group) and "Rocky ledge" (off the Mountain path, open, a climb that Climbing shortens; mountain lynxes,
  cliff eagles by day). Each gives 400 xp on its first clear and 200 after; the camp gives Town reputation and the sewers Slums reputation.
- **Items** (`src/items.js`): Shiny trinket and Stolen goods (junk that sells), Viper venom, Rat king's knot and Barghest fang (trophies,
  so the altar takes them). The bandit chief drops stolen goods and iron ore rather than "an iron weapon": a loot entry can't carry an
  equippable's quality, and iron ore is what he would have melted his loot into.
- **The remedy**: an "Antidote" already existed (catoblepas liver, class S), so the viper's is the "Snakebite remedy" (alchemy, levels
  4–12, two viper venoms and a glass phial): an hour of "Mild antipoison" (Poison resistance +3, weaker than the serum's, in the same
  `antipoison` group). Its recipe is learned by holding 5 viper venoms (`item_count_rewards["viper venom"]`).
- **Stat bands** (`src/data/monster_classes.js`): `monster_stat_bands` (the table of "Stat bands", one entry per rank) and
  `get_stat_band_issues({rank, health, attack, defense})`. `build_bestiary_report(creatures)` and `format_bestiary_report()` give, per
  class and sub-tier, the creatures, which can be farmed and which are outside their band; `bestiary_report()` in the dev console prints
  it for the bestiary creatures, guardians left out (attack × attack count, defense ×1.5 with a shell). It counts 12 creatures in F (8
  farmable) and 12 in E (9 farmable); "farmable" means an unconditional spawn, and the plan's ten per class are B6's goal.
  Outside their band, all older: the mana-gorged wolf rat, red ant queen and swarm, huge dragonfly, dragonfly queen, wall rat, stone
  crab, basilisk, giant snake, snapping turtle and catoblepas. They were left as they are.
- **"???" entries**: a creature counts as reachable when its zone can be reached from where the hero is, through open places
  (`get_reachable_location_ids()` in `display.js`), and no longer when the zone is open and its parent unlocked: the Slums (and so the
  sewers) are unlocked from the start, behind the Town outskirts.
- **Saves**: nothing new is saved. The soul model doesn't move (S soul at about 3240 h, first S kill at about 536 h): the new creatures
  are F and E.

## Done (B4)

- **Nine creatures of classes D and C** (`src/enemies.js`, after the B3 creatures): the tables above, each with a description, its
  habits, its family and its traits, inside the band of its sub-tier. Classes D and C now hold 12 creatures each, 10 of them farmable
  (C counts 13 in the bestiary headers, the horned elder included).
- **Conditional traits**: a template takes `trait_conditions: {trait_id: conditions}` (the condition keys of a spawn). When the
  creature comes out, `CombatZone.get_next_enemies()` keeps such a trait only if its conditions hold with the context (none without
  one), so the stag only enrages in autumn. The bestiary says when ("Enrages (in autumn)"), and the verifier checks that the trait is
  one of the creature's and that the keys are spawn keys.
- **Habitats with several entries**: a creature can have several entries in a zone (the kelpie in the rain, and at night; the snow
  leopard always, and more in winter). `get_enemy_habitats()` makes one habitat of them, with all its entries (`spawns`) and their
  share together, and the bestiary reads "in the rain or at night", or "more in winter" when an unconditional entry sits next to
  conditional ones.
- **Spawns in existing zones**: Forest clearing (stags, weight 0.25; a wolpertinger from 18:00 to 21:00, weight 0.03, about 2.5% of
  what comes out at dusk), Gang hideout (the enforcer and two thugs every fifth group; that group is no harder than four or five thugs,
  as the enforcer doesn't hunt in a pack, but he enrages), Riverbank shore (giant pikes, weight 0.3; the kelpie, 0.1 in the rain and 0.1
  at night) and Alpine meadow (yales, 0.4; snow leopards, 0.15, and 0.25 more in winter).
- **Canyon ledges** (`src/data/locations.js`): off Carya Canyon, 60 minutes away, class C, 40 groups of 2–3, 2500 xp on the first clear
  and 1000 after. Bonnacons always, leucrotas at night (weight 1.5). The Precarious tree bridge is a challenge fought once, so it opens
  the ledges through a `first_reward`, which is replayed on load: saves that crossed the bridge before get them.
- **Items and effects**: Wolpertinger antler (200) and Kelpie mane (350), trophies. The bonnacon's hits leave "Caustic burns" one time
  in four (25 health a minute for 10 minutes, a `debuff`, not a poison). The giant pike drops "Pike", the fish, rather than crab meat.
  The kelpie strikes with magic and has its own magic resistance (120).
- **Balance**: the combat model reads each class's median defense, so the C creatures keep it at 40 (snow leopard 40) and stay out of
  the "armoured" group unless they belong there (the yale 75 and the bonnacon 70, under twice the median): the goals of `docs/magic.md`
  still hold (38 of 38), with the same C ratios as before. The Forest clearing's daytime spawns deal about 6% more damage per second
  than boars alone. The soul model moves a little, as new monsters of a class make it faster (decay is per kind): S soul at about
  3180 h (3240 before), first S kill at about 514 h (536); the thresholds are left as they are.
- **Saves**: nothing new is saved.

## Done (B5)

- **Twelve creatures of classes B and A** (`src/enemies.js`, after the B4 creatures): the tables above, each with a description, its
  habits, its family and its traits, inside the band of its sub-tier (the bands count attack × blows, so the amphisbaena bites twice
  for 290). Classes B and A now hold 12 creatures each, 11 of them farmable (13 in the bestiary headers, the guardian included).
- **Zones** (`src/data/locations.js`):
  - "High pass", off the Mountain camp (180 minutes): mountain trolls and wyverns (weight 0.6), opened by 3 clears of the Alpine meadow.
  - "Eyrie", also off the Mountain camp (240 minutes, "past the high pass": a combat zone can't lead to another one, and a hub would
    have been a place with nothing else in it): manticores and gryphons (0.6), opened by 3 clears of the High pass. The Wyrm's roost of
    B6 will sit there too.
  - "Writhing depths", off the Nearby cave: eyeless crawlers, whispering masses and wall rats (0.5 each), opened by 3 clears of the
    Writhing tunnel. It's the first step of the magic dungeon of `docs/magic.md` ("Later").
  - "Sunken grove", off the Swampland tribe: cockatrices and lindworms (0.6), shown by the tribe's hunters at Swamp reputation 600 (the
    third tier's reward in `data/reputation_tiers.js`; the chief's trial of `docs/gameplay.md` is still for later).
  - Each has 50 groups, 8000 xp on the first clear and 3000 after at B, 18000 and 6000 at A. Clear counts and reached tiers are replayed
    on load, so older saves get the zones they had earned.
- **Spawns in existing zones**: a wolverine in the Bears' den (0.4), an amphisbaena group in the Bramble path, the lake serpent at the
  Water's edge in the rain (0.3), and two star wisps among the Crater floor's groups at night. The lake serpent and the star wisp are
  not farming targets.
- **Items and effects**: Manticore spine (900, a trophy), Troll blood (200) and Lindworm blood (350), reagents. Five venoms, all
  poisons (amphisbaena 20 health a minute, wyvern 30 and a slower swing, cockatrice 40, manticore 60 and a weaker hand, lindworm 70),
  and the cockatrice's glance, a curse that slows the swing and the legs (×0.7) for ten minutes. The whispering mass and the star wisp
  strike with magic and have their own magic resistance (300 and 900).
- **Potions** (`src/crafting_recipes.js`, unlocked by holding their reagents, `data/item_count_rewards.js`):
  - "Troll-blood draught" (troll blood, bloodroot, silver thistle, a phial; Alchemy 28–38): 50 health a minute and 4% of max health,
    for 10 minutes;
  - "Dragonblood tonic" (lindworm blood, bloodroot, silver thistle, a bottle; 36–46): 70 and 5%;
  - "Unicorn draught" (the unicorn hair of B2, silver thistle, a phial; 20–30): a `UsableItem` with `cleanses` washes away the harmful
    effects (tagged `debuff`) when used, like the Purge spell (`use_item()`), and this one leaves a weak antipoison for an hour.
- **Balance**:
  - The combat model checks the healing goal at B and A now (`healing_checked_classes` from E to A, with the two potions), so 42 goals:
    all hold. Mend against the draught and the tonic: 1.12 and 0.98 at B (wand, staff), 1.07 and 0.93 at A.
  - The median defenses stay at 400 (B) and 600 (A). Low-defense creatures and magic resistance make spells weaker than blows, so the
    B− creatures sit at the top of their band (200) and the whispering mass's resistance is 300: B's average ratio is 0.95 (it was 1.00).
  - Souls: twelve more kinds at full value made the B, A and S souls come at 120, 300 and 2820 h (180, 480 and 3180 before). The soul
    thresholds of B, A and S went from 320k, 2.5M and 23.5M to 450k, 3.5M and 26M, which gives 180, 480 and 3180 h again; the first A
    and S kills come at 220 and 480 h (222 and 514 before).
- **Saves**: nothing new is saved.

## Done (B6)

- **Eight creatures of class S** (`src/enemies.js`, after the B5 creatures): the table above, each with a description, its habits, its
  family and its traits, inside the band of its sub-tier. Every class now holds 12 creatures, with 10 or 11 of them farmable.
  - The miasma wraith (S−) drains and strikes with magic (magic resistance 900). It comes out of the Miasma meadow's fumes from 20:00 to
    04:00, so it isn't a farming target.
  - The hart of ages (S−): its blows (15%) put the "Weight of years" on the hero, a curse that slows the swing (×0.75) for ten minutes.
  - The boneyard revenant (S) rises again, among the Giants' bones at night only.
  - The timeworn sentinel (S, a construct) has a shell: two thirds of the defense of its band and a magic resistance of 105.
  - The hydra (S+) regenerates and has a new trait, **"Many heads"** (`heads` in `src/enemy_traits.js`): for each quarter of its health
    lost, one more blow each time it attacks, up to three (`get_extra_heads()`, added to the extra hits in `Combat.setAttackLoop()`, with
    "Another head!" and a line in the log when one grows).
  - The star-eater worm (S+) has a shell and strikes from ambush.
  - The ember phoenix (S+) flies and rises again; its talons (20%) set the hero on fire ("Phoenix fire", 80 health a minute, a burn and
    not a poison, so antidotes don't help).
  - The elder wyrm (S+) enrages.
- **Zones** (`src/data/locations.js`):

  | Zone | Off | Opened by | Groups | Creatures |
  |---|---|---|---|---|
  | Crater heart | Starfall crater (60 minutes, Climbing) | 3 clears of the Crater floor | 50, of 1 or 2 | star-eater worms, ember phoenixes (0.6) |
  | Drowned hollow | Hollow of ages (120 minutes) | 2 clears of the Silken galleries | 40 | the hydra |
  | Wyrm's roost | Mountain camp, past the Eyrie (300 minutes, Climbing and Running) | 3 clears of the Eyrie | 30 | the elder wyrm |

  - First clears give 35000 xp (40000 for the roost), later ones 9000 (10000).
  - The roost also needs the guild's rank A (`start_conditions`). Until then, it is hidden from the connections and pathfinding, and its
    wyrm isn't shown as "???" in the bestiary.
  - The clears are replayed on load, so older saves get the zones they had earned.
- **Spawns in existing zones**:
  - the miasma wraith in the Miasma meadow at night (0.5);
  - the revenant in the Giants' boneyard at night (0.6);
  - the hart among the nightmanes (0.6);
  - the sentinel among the aeon weavers (0.5).

  Three more spawns bring classes F and E to ten farmable creatures each:
  - stray dogs in the Town sewers;
  - carrion crows over the Bandit camp;
  - cliff eagles on the Rocky ledge at any hour (more by day).
- **Items**:
  - three trophies (the altar takes them): Ageless antler (2000), Hydra scale (2600) and Wyrm scale (3000);
  - Phoenix ash (500), a reagent;
  - the "Phoenix draught" (phoenix ash, an everbloom, 4 bloodroot and a bottle; Alchemy 44–56). Holding 3 phoenix ash teaches it. It
    heals 90 health a minute and 6% of max health for 10 minutes. It's worth 1100, against 700 for the dragonblood tonic.
- **Achievements** (`data/achievements.js`, with titles; checks in `bestiary_knowledge.js`, `bestiary_achievements`):

  | Achievement | Condition | Bonus |
  |---|---|---|
  | "Naturalist" | every creature of F to D killed | Butchering xp ×1.1 |
  | "Monster hunter" | every creature of C to A killed | Giant slayer xp ×1.1 |
  | "Slayer of ages" | every creature of S killed | all skills ×1.03 |
  | "Bestiarist" | `config.bestiarist_studied_kinds` (50) kinds studied | all skills ×1.02 |

  - Kills count from any life (they're kept by a regression), and guardians are left out.
  - `grant_bestiary_achievements()` (main.js) runs on startup, when a kind is killed for the first time, and when a kind reaches 50
    kills.
- **Contracts** (`src/data/contracts.js`):
  - Seventeen guild kill contracts for the creatures of B3 to B6, each at the rank of its class.
  - Seven **bounties** on the rare ones: barghest, wolpertinger, unicorn, kelpie, lake serpent, star wisp, and the wraith or revenant.
    - Each is drawn less often (weight 0.3) and asks for 1 to 3 kills.
    - Each pays at least three times the median kill of its rank.
    - These creatures only come out under their conditions, so a bounty only counts kills made then.
- **Omen "First sight"** (`src/data/omens.js`): slay three kinds never slain in any life.
  - The kill event carries `first_kill`, set when `enemy_killcount` had none of that kind.
  - It's drawn when at least three farmable bestiary creatures have never been killed and are at most one class above the soul's. main.js
    passes `unknown_enemies` (`get_omen_unknown_enemies()`) to `draw_omens()` and `reroll_omen()`.
- **Books** (`book_stats` and the books in `src/items.js`): their `book_note`s tell where and when twelve rare creatures come out. A read
  book also shows its note on the "???" entry of a creature never met, so it helps to find them.

  | Book | Sold by | Bonus | Notes on |
  |---|---|---|---|
  | "Field guide to lesser beasts" | the new antiquarian of the Antique store | Pest killer ×1.1 | crop beetle, viper, hornet swarm, barghest, wolpertinger, unicorn |
  | "Bestiary of the far wilds" | the mages' library, for adepts | Giant slayer ×1.1 | leucrota, kelpie, lake serpent, star wisp, miasma wraith, boneyard revenant |
- **Verifier**: each class must have at least `config.bestiary_min_per_class` (10) farmable creatures in the bestiary. These are the
  creatures of an unconditional entry of a combat zone that isn't a challenge, guardians left out. The verifier names the classes
  below the minimum.
- **Balance**:
  - The combat model checks the healing goal at S too (`healing_checked_classes` from E to S, with the phoenix draught), so 44 goals:
    all hold. Mend against the draught: 1.00 with a wand, 0.87 with a staff.
  - The S medians are 727.5 defense and 25500 health. E's moved from 24 to 23 defense and from 440 to 430 health (the stray dogs and
    crows), and its goals still hold.
  - Souls: eight more S kinds at full value made an S soul come at 2160 h. The S threshold went from 26M to 34.5M, which gives 3180 h
    again. B and A stay at 180 and 480 h, and the first A and S kills come at 220 and 480 h.
- **Saves**: nothing new is saved. The achievements come from the kill counts, the zones from the clears, the antiquarian has no state.

## Done (B7)

- **Weaknesses** (`src/enemy_weaknesses.js`):
  - Eight kinds of damage (`damage_kinds`):
    - the five weapon types whose blows are physical: sword, spear, axe, hammer, dagger;
    - the three elements: fire, frost, lightning.
    - A wand's or a staff's blows are magic and have no kind. Spells without an element (Spark, Starfall, Unravel) have none either.
  - `family_weaknesses`: each family is weak to two kinds and resists one or two.
  - The hero's hits deal ×`config.weakness_damage_multiplier` (1.25) where the creature is weak, and ×`config.resistance_damage_multiplier`
    (0.8) where it resists (`get_weakness_multiplier()`).
    - It's applied in `Combat.doCombatAction()`, story fights too: it's the creature's nature.
    - Enemies' blows aren't affected.

  | Family | Weak to | Resists |
  |---|---|---|
  | Beast | spears, fire | hammers |
  | Bird | swords, lightning | hammers |
  | Reptile | axes, frost | daggers |
  | Insect | hammers, fire | spears |
  | Aquatic | spears, lightning | fire |
  | Fabled beast | axes, daggers | lightning |
  | Dragon | spears, frost | daggers, fire |
  | Human | axes, daggers | spears |
  | Eldritch | daggers, fire | swords |
  | Construct | hammers, lightning | swords, daggers |
  | Spirit | frost, lightning | spears, axes |
  | Undead | hammers, fire | frost, lightning |

- **Creatures that differ** from their family (`Enemy.weaknesses`, `{kind: "weak" | "resists" | "neutral"}`, only where they differ):
  - Mountain troll: weak to fire, like trolls of the tales.
  - Hydra: weak to fire (it sears the necks), unlike other dragons.
  - Ember phoenix: resists fire.
  - Kelpie: weak to lightning, a water horse.
  - Starmetal scarab: weak to lightning (its metal shell).
  - Miasma wraith: weak to fire.
  - Snow leopard: resists frost.
  - Star wisp: resists lightning.
- **Spell elements** (`Spell.element`): Frost lance is frost, Chain lightning lightning, Firestorm fire. The Magic tab says "magic damage of
  frost" or "of fire (stops regeneration)".
- **Fire stops regeneration**: a hit of fire on a creature that regenerates stops its healing for its next
  `enemy_traits.regenerates.fire_stop_actions` (3) actions. The fight shows "Seared!". `Combat.seared_actions` counts them.
  - This mostly concerns the rat king, the mountain troll and the hydra.
- **Knowledge** (`bestiary_knowledge.js`):
  - Mastering a creature (200 kills) teaches what its family is weak to and resists, and the creature's own differences
    (`is_family_weakness_known()`, `get_weakness_knowledge()`).
  - The other creatures of the family then show the family's weaknesses, "???" entries too, unless they differ: those say that their
    weaknesses aren't those of their family until they are mastered.
  - The family counts on top of the bestiary give a known family's weaknesses in their tooltip.
  - Mastering a creature redraws the tooltips of its family.
  - An observed creature whose family is unknown says how to learn them.
- **Balance**:
  - The combat model (`combat_balance.js`) counts the weaknesses for the sword's blows and the spells' elements (assumption
    `weaknesses`, on by default).
  - A new goal, `weakness_spread`, keeps the geometric mean of each kind's multiplier over each class's farmable enemies between 0.85 and
    1.2, from E to S (48 checks). No weapon or element answers a whole class, and none is useless there.
  - The table was tuned so that the sword (the model's weapon) and frost (the wand's main spell) stay close in every class.
    - Insects resist spears, not swords: a sword-resistant insect guardian made the armoured goal fail.
    - Fabled beasts aren't both weak to swords and resistant to frost, which made the wand lose 35% against them.
    - Humans are weak to axes rather than swords, which kept E's wand above 0.9.
  - All 92 goals hold, and the 44 older ones also hold with `weaknesses: false`.
  - The report lists each kind's mean per class. The most marked:
    - beasts make spears and fire strong in F (×1.17, ×1.22) and hammers weak (×0.84);
    - reptiles make axes and frost strong in A (×1.18, ×1.13).
- **Verifier**:
  - Every family has an entry with a weakness and a resistance, of known kinds and levels.
  - The kinds are elements or weapon types, and every weapon type but wand and staff is a kind.
  - A creature's own entries must differ from its family's.
  - A spell's element is an element, on a damage spell.
  - It also checks the two multipliers and `fire_stop_actions`.
- **Saves**: nothing new is saved. The knowledge comes from the kill counts.
