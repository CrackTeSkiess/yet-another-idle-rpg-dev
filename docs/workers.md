# Workers: plan

Gathering takes the hero's whole time. While the hero mines, they don't fight, craft, explore or travel. Past the early
classes, the materials of one piece of equipment take more hours to gather than the fights that make it worth having. This
plan lets the hero employ people who gather for them while they do something else.

Rules for every phase:

- **Workers relieve the hero, they don't replace them.** A worker is slower than a skilled hero, costs money, works only
  during the day, and only where the hero has opened the way. A hero who gathers still gathers faster, keeps Patience and
  the spells of M7, and is the only one who gains the gathering skills' xp.
- **The world replays the same way in every loop.** Candidates are drawn from a fixed table, the same week after week in
  every loop, like the market rushes. Workers are people of the world: a regression resets them, as it resets the rest
  of the world.
- **Original content.** Names, peoples and places are original, written in the game's own words.
- **The usual checks.** New saved state gets a default in `load()` for older saves and is classified as kept or reset by
  a regression. New text keys go in `locales/english.js`. The verifier checks every new id and reference. Each phase gets
  one headless test, then a run of the whole suite. Each visible change gets one changelog line, spoilers wrapped.

## What exists

- **Gathering** (`src/activities.js`, `LocationGatheringActivity` in `src/models/location.js`). An activity has
  `gained_resources`: `time_period: [slowest, fastest]` (minutes per attempt), `skill_required: [bottom, top]`, and resources with
  `chance` and `ammount` ranges. `getActivityEfficiency()` reads the hero's place in the skill range,
  `(level − bottom + 1) / (top − bottom + 1)` clamped to 0–1. It interpolates geometrically (`slerp`) between the two ends,
  then multiplies by Patience (×0.9 at max), the rain (×1.2 for mining and woodcutting outdoors), a sandstorm, and the
  M7 work effects. Each attempt rolls every resource. Fishing rolls a quality from the skill level. A gathering needs the
  tool of its type in the hero's slot. Tools lend bonus skill levels: iron +3, steel +5, and so on up to aeonite.
- **Time.** At `tickrate` 1, one real second is one in-game minute (six asleep), so an in-game day lasts 24 real minutes.
  The balance model's 60-hour life is 150 in-game days.
- **No offline progress.** Nothing runs while the tab is closed. HackTimer keeps timers running in a background tab.
- **Jobs** (fieldwork, patrolling) pay the hero for a working period, 15 to 60 copper per two hours.
- **The chest** (`player_storage`) is shared by every home the hero owns. A "Soulbound" upgrade can keep it, the money,
  the equipment and the homes. **Property upgrades** (`src/data/property_upgrades.js`) take money and materials.
  **The garden** grows in `tick_gardens()`, called from `update_timer()`.
- **Market saturation** (`src/market_saturation.js`). Selling `n` units of an item in a region multiplies its price by
  `56 / (56 + n)`, down to a tenth. Each in-game day a region recovers 5 units, or 1/360 of the saturation if that is more,
  and 20% of the rest trickles into its neighbours.

### How long gathering takes

The table gives minutes per unit of the main resource, at the bottom, the middle and the top of the activity's skill range.
It counts the chance and the amount, and leaves out Patience, rain and spells.

| Resource (place) | Skill range | Value | Bottom | Middle | Top |
| --- | --- | --- | --- | --- | --- |
| Iron ore (Nearby cave) | 7–24 | 5 | 300 | 52 | 10 |
| Wood log (Forest road) | 7–22 | 20 | 400 | 110 | 30 |
| Hickory wood log (Carya Canyon) | 20–35 | 50 | 400 | 134 | 45 |
| Ironwood log (Motherwood) | 30–45 | 120 | 900 | 232 | 60 |
| Meteoric iron ore (Starfall crater) | 32–48 | 220 | 1800 | 329 | 40 |
| Rime-iron ore (Glacier foot) | 30–45 | 150 | 600 | 200 | 44 |
| Obsidian (Cinder flats) | 32–46 | 320 | 400 | 151 | 38 |
| Aeonite ore (Hollow of ages) | 40–55 | 550 | 2400 | 253 | 30 |
| Aeon crystal (Hollow of ages) | 40–55 | 800 | 24000 | 5367 | 1200 |

What the recipes need:

- An ingot takes 5 ores.
- An aeonite ingot takes 5 ores and a third of an aeon crystal.
- A plate vest takes 15 ingots.
- A full plate set (helmet, vest, greaves, gloves, shoes) takes 54 ingots.

So a full aeonite plate set is 270 ores and 18 crystals. Both come from the same attempts, so the crystals set the pace:
about 360 in-game hours of mining at the top of the range, six real hours of the hero's time. At the middle of the range,
it takes ten times longer.

The same set in iron is 270 iron ores, 45 in-game hours at the top. This is the brake that the plan removes.

## Goals

1. **Fewer hours spent gathering for crafting.** With a crew of the right grade, the materials of one piece of equipment of
   their tier take a few in-game days to gather instead of tens of hours of the hero's own time.
2. **A choice, not a chore.** The hero decides who to employ, where to send them, how to pay them, and how to bring their
   finds home. Once the orders are given, a crew needs nothing until its stockpile is full or its purse is empty.
3. **No money machine.** Each find costs a share of its value. Past a modest flow, selling the output to traders
   pays less than the wages, because of the market's saturation.
4. **A use for the world and the loops.** Halls in the regions, reputation, tools, homes and memories all feed it.

## Decisions (recommended)

1. **Workers are hired at halls, in person.** Each hall is an NPC with a "Hire workers" menu. The first are the Village reeve
   and the Adventurers' guild's hands. A hall offers a few candidates a week.

   A candidate has a name, a grade (F to S, like the monster classes), one gathering skill and its level, a hiring fee
   and, from H2, a potential and a trait. The table is fixed, so the same people come in the same week of every loop.
2. **Orders can be given from anywhere.** From the journal's "Workers" tab the hero sends a worker to a gathering activity:
   - the activity must be unlocked in this life, and the hero must have been to its place;
   - the worker's level, with their tool's bonus, must be at least the bottom of the activity's range;
   - the activity must be open to workers.

   The worker walks there by the fastest way, without the hero's skills, and the purse pays any toll or fare.
3. **Workers use the hero's formula with their own level, and they are slower.** Their time per attempt is multiplied by
   `config.worker_time_multiplier` (1.25). They work a shift, `config.worker_shift` (6:00 to 18:00). Rain and sandstorms
   slow them as they slow the hero. Patience and the M7 effects don't apply, as those belong to the hero.
4. **Finds go to a stockpile at the site.** The hero collects it there, or, from H3, a carter takes it to the chest. A
   full stockpile stops its workers.
5. **Pay is piecework.**
   - Each find costs `config.worker_piece_share` (0.5) of its base value, paid at once from the **purse**. The purse is
     coin the hero leaves with any hall.
   - With an empty purse, workers stop. After `config.worker_unpaid_days` (3) days without pay they leave.
   - From H2, a worker can be hired "for a share" instead: they keep `config.worker_kind_share` (0.6) of their finds
     and cost no coin. This lets a poor hero employ people too.
6. **Workers cost slots.** `config.worker_base_slots` (2). From H2, Stewardship adds one at levels 10, 20, 30 and 40. From
   H3, each home with a Bunkhouse adds one. At most `config.workers_per_activity` (3) workers share one activity.
7. **Workers reset with the world.** A regression ends their service, empties the stockpiles and takes back the tools they
   hold. The purse counts as money for "Soulbound purse". An anchor brings them back as they were.

   What carries over to later lives:
   - Stewardship, which is a skill;
   - from H4, the memory "Familiar faces": the halls show every candidate's trait and potential, and a hand who served the
     hero in an earlier life waives the fee and learns faster ("you have taught them this once").
8. **Workers' finds aren't the hero's.** They report `worker_gather`, not `gather`, so gather contracts and omens still
   count only the hero's own finds. Their items are real items: deliveries, commissions and item count rewards take them
   once they are in the inventory or the chest.
9. **Some places stay the hero's alone.**
   - The Unwound lands are closed to workers: broken time holds no one but a looper.
   - A place with an active hazard (the Glass flats in the heat, the Pearl lagoon under water) stops workers who aren't
     natives of its region.
   - Resources whose conditions read the hero (stats, effects, items) aren't found by workers. Those that read the world are
     found as usual: time, season, moon, weather, world events, tide and the Stir.

## Mechanics

### Halls and candidates

The data goes in `src/data/workers.js`, and region modules add theirs with a `worker_halls` hook. A `WorkerHall` has:

- `id`, `npc`, `location`;
- `region`, whose natives the hall's workers become;
- `grades: {from, to}`;
- `skills`: the gathering skills it offers;
- `count`: candidates a week, 4 by default;
- `conditions`, and `grade_conditions` (`{grade: conditions}`, e.g. a reputation tier for its higher grades).

The guild's hall reads its grade from the hero's guild rank: rank C offers hands of grade C and below.

The week's candidates are drawn from a hash of the hall's id, the week number and the slot, like `get_market_rush()`.
The hash gives the name (from the region's list of names), the skill, the grade, the level and, from H2, the potential and
the trait. A hired candidate is gone until the next week. `hall_state` keeps who was hired from which hall that week.

The level at hire is drawn within a band for each grade, `config.worker_grade_levels`. The potential (H2) is drawn above it,
capped at the skill's max level (60). The bands are tuned by the model.

| Grade | Level at hire | Potential (H2) | Typical activities |
| --- | --- | --- | --- |
| F | 4–9 | 12–18 | rough wood, sand, low quality iron ore, minnows |
| E | 10–16 | 18–26 | iron ore, wood logs, clams, flax |
| D | 15–21 | 24–32 | ash wood, silver ore, coal, river fish |
| C | 22–29 | 30–38 | hickory, salt, sea fish, desert sage |
| B | 29–36 | 38–46 | ironwood, coccoons, pearls, rime-iron |
| A | 36–43 | 46–54 | meteoric iron, moonbark, deepcrystal, obsidian |
| S | 43–49 | 52–60 | aeonite and aeon crystals, ancient bones |

The hiring fee comes from `config.worker_hiring_fees`, by grade, from 50 (F) to 20000 (S). It is tuned by the model against
the hero's income at that class's frontier. A worker hired for a share pays no fee.

### Work

`src/workers.js` holds `worker_state` and `tick_workers(minutes)`, which `update_timer()` calls like `tick_gardens()`. No game
time passes in the limbo, so workers stop there too.

Each minute of a worker's shift at an open activity adds to the worker's `progress`. When it reaches the worker's time per
attempt, the worker rolls the activity's resources, as the hero's gathering tick does. A call with several minutes, during
sleep, can roll several times.

The efficiency is a pure function shared with the hero:

```js
get_gathering_efficiency({activity, location, skill_level, time_multiplier, context})
```

`getActivityEfficiency()` calls it with the hero's level, Patience, rain and the M7 multiplier, so its results don't change.
A worker calls it with their level (plus the tool's bonus levels from H2), `config.worker_time_multiplier`, and the worksite's
context, `get_worksite_context(location)`: the time, the weather at that place and the world's state.

The weather functions need a location parameter for that: `is_raining_at()` and `is_sandstorm_at()` read the climate of
the site, not the hero's. Each worker's efficiency is cached, and recomputed:

- each in-game hour (the weather);
- on a level-up;
- on a change of tool;
- when they are sent elsewhere.

A worker's **status** is one of:

- walking (with the time left);
- working;
- resting (outside the shift);
- idle, with the reason: a full stockpile, the activity closed (its `display_conditions`, a world event), an active hazard,
  or no pay;
- leaving (unpaid).

The tab and the activity's tooltip show it.

**Finds** go to `worker_state.stockpiles[location_id]`. They count in `game_stats.worker_gathered`, kept like the other stats.
A stockpile holds `config.stockpile_capacity_per_worker` (60) units per worker posted there, all items counted. "Collect the
stockpile", at the site, moves it to the inventory.

**Pay**:

- On coin terms, each find takes `worker_piece_share` × its base value × the count from the purse before it goes to the
  stockpile. The base value is `item_templates[id].value`, at quality 100 for fish. If the purse is short, the find is lost
  and the worker stops ("unpaid").
- On share terms (H2), the worker keeps `worker_kind_share` of each find's count. The remainder is rounded up or down by
  chance, so the expected share holds.
- The purse is filled and emptied at any hall ("Leave coin" / "Take coin back"). It is shown in the tab with the expected
  piecework per day of the whole crew.

### Growth (H2)

A worker gains xp for each minute of work. A level takes `config.worker_level_minutes` × `config.worker_level_growth`^(levels
above the hire level), up to the potential. The model tunes it so that a worker reaches their potential in 10 to 20 in-game
days of work, four to eight real hours.

**Traits.** One per worker, or none. Each trait is shown once revealed (Stewardship 10, or the memory):

| Trait | Effect |
| --- | --- |
| strong back | time per attempt ×0.85 |
| keen-eyed | resources whose chance is at most 0.1 at the top of the range: chance ×1.5 |
| steady | not slowed by rain or sandstorms |
| night owl | works from 18:00 to 6:00 instead |
| quick learner | worker xp ×1.5 |
| thrifty | piecework share −0.1 |
| homesick | works only in their home region, piecework share −0.15 |
| restless | leaves after 1 unpaid day; xp ×1.25 |

**Tools.** A worker comes with an old tool of their skill. At their hall or their site, the hero can hand them one of
their own: its bonus skill levels count for the worker, as they do for the hero. When the worker leaves, or is dismissed,
the tool goes back into the hero's inventory, or into the chest if the hero is elsewhere. This gives a use to the iron to
aeonite tools beyond the hero's own slot.

**Stewardship**, a habit skill (category "Character", max level 40), gains 1 xp per hour worked by any worker, uncapped
like the other sums of per-minute gains. Its effects:

- a worker slot at levels 10, 20, 30 and 40;
- traits shown at 10, potentials at 20;
- its coefficient multiplies the piecework share (×0.8 at max).

It is kept by a regression like every skill. A later life starts with the slots and the eye of the earlier ones.

**Fishing quality.** A worker's fish roll their quality from the worker's level with the hero's formula.

### Logistics (H3)

- **Carters.** At any hall, a standing order per site sends its stockpile to the chest at the end of each shift. The load
  arrives after the travel time from the site to the nearest owned home with a bed (`get_best_travel()`, without the
  hero's skills), through `prepare_delayed_rewards`. The fee is `config.haul_fee_per_unit_hour` × units × hours, plus tolls and
  fares, from the purse. Without a home, or with a short purse, nothing leaves.
- **Bunkhouse**, a property upgrade (money and wood logs or planks), effect `worker_slots: 1`. It can go in every home,
  which makes up to seven more slots with the seven current homes.
- **The garden hand.** A worker with Herbalism (grade E and up) can be posted to a garden. They harvest ripe crops into the
  chest and replant the same seed from the chest, on the usual piecework.

### The world (H4)

Halls in the regions. Their workers are natives of the region: they work ×0.9 there and ignore its hazards.

| Hall (NPC at) | Region | Grades | Skills |
| --- | --- | --- | --- |
| Crossroads inn | Kingsway | E–D | mining, fishing |
| Harbour | Brinemouth | D–C | fishing, digging |
| Gullhaven | Gullhaven | F–E | fishing |
| Saltpans | Saltmarsh coast | D–C (C in the plan) | digging, woodcutting, herbalism |
| Stillpeak | Stillpeak | F–E | herbalism |
| Mirage well | Duneveil | C–B | digging, herbalism |
| Shellharbour | Scattered isles | B–A | fishing, mining, herbalism |
| Rimehold | Frostmarch | B–A | mining, fishing |
| Moonbark grove | Gloamwood | B–A | woodcutting |
| Peat banks | Mirefen | A | digging, herbalism |
| Glimmerhold | Underdeep | A–S | herbalism, mining |
| Ember forge | Cinder reaches | A–S | herbalism, mining |
| Windward abbey | Skyreach | B–A (A–S in the plan) | herbalism |

- **Reputation.** A hall's higher grade needs the region's reputation tier 300. Tier 600 lowers the piecework share there by
  0.05. Reputation isn't saved, and these are checked like any other condition, so nothing needs replaying.
- **Memories.** Employing workers for 10 days in one life gives "Familiar faces". The candidates a hero employed are kept in
  `regression_state.past_hands` (candidate seeds), for the fee waived and the faster learning.
- **World events.** Events that close an activity idle its workers (the Ruined mill, the burnt flats). In loops where the
  "Raiders on the road" aren't stopped, they take a third of the Kingsway's stockpiles.
- **Achievements**, with titles:
  - "Employer": a first hire;
  - "Crew boss": six workers at once;
  - "Many hands": 100 hires over all lives, `game_stats.workers_hired`, kept;
  - "Steward": Stewardship 40.
- **Balance pass** over all halls.

## Display

- **Journal, "Workers" tab** (`update_displayed_workers()`):
  - the purse, the slots used, and the crew's expected piecework per day;
  - for each worker: name, grade badge, skill, level and potential ("?" until revealed), trait, terms, site, status, and finds
    today;
  - actions: send to… (a menu of the activities they can do), recall to their hall, dismiss.
- **At a hall: "Hire workers"**, listed like the contract boards (`get_location_halls()`). Each candidate shows the same facts
  and the fee, with "Hire for coin" and, from H2, "Hire for a share". There are also "Leave coin", "Take coin back", "Hand a
  tool" (H2) and the carters' orders (H3).
- **At a site**, "Stockpile (n/capacity)" with [collect]. The gathering activity's tooltip lists the workers posted there
  with their status.
- **Messages**, in a new filter "workers":
  - a worker arrives;
  - a stockpile is full;
  - the purse runs dry;
  - a worker leaves;
  - a load reaches the chest (H3).

## Saves, regression, verifier

- Saved as `workers`:

  ```js
  {
      next_id,
      hired: [{id, seed, hall, name, grade, skill_id, level, xp, potential, trait, home_region, terms, tool,
               site: {location_id, activity_id} | null, walking_minutes, progress, unpaid_minutes, found_today}],
      purse,
      stockpiles: {location_id: {item_key: count}},
      halls: {hall_id: {week, hired_seeds}},
      haul_orders: {location_id: true},
  }
  ```

  Older saves load with none. An unknown activity or location sends the worker back to their hall. An unknown item in a
  stockpile is dropped.
- **Regression:** `workers` is reset by `build_regressed_save()`, with tools given back to nobody: they were material.
  `get_kept_material().money` applies to the money plus the purse. Kept: `game_stats.worker_gathered`,
  `game_stats.workers_hired`, `regression_state.past_hands`, the memory and the skill. An anchor keeps its own `workers`.
- **Verifier:**
  - halls: NPC, location, region, grades within the classes, gathering skills, the name lists, the conditions' keys;
  - traits and the config keys;
  - that every gathering activity is open to workers, or marked `workers: false` with a reason;
  - that resources with conditions on the hero are marked `workers: false`;
  - the Bunkhouse effect and the Stewardship milestones.

## Balance

A model, `src/worker_balance.js` (pure, runs in node like `src/combat_balance.js`), with `worker_balance_report()` in the
dev console. For each gathering activity and each grade that can work it, it gives:

- units per day at hire and at potential, against a hero at the top of the range;
- the piecework per unit and per day;
- the days a crew of three takes for the reference pieces of its tier;
- the days to reach the potential;
- what selling the output brings, with the saturation curve, the daily recovery and the trickle.

Goals:

1. **Speed.** Per minute of work, a worker gathers 20–35% as fast as a hero at the top of the range at hire, and 70–90% at their
   potential.
2. **Relief.** Three workers of the right grade gather the raw materials of their tier's plate vest (15 ingots: 75 ores and
   the coal) in at most 2 in-game days at potential, and 8 at hire. The aeon crystals are counted apart, as a target of 3
   days per vest at potential.
3. **Growth.** A worker reaches their potential in 10–20 in-game days of work.
4. **No money machine.** On coin terms, selling more of one kind in one region than about 16 units a day pays less than
   their piecework. That figure is `0.2 × 56 × (1/share − 1) + 5`, the flow that holds the saturation where the price falls
   to the share. On share terms, the hero's part is worth at most the income of the hero's own gathering at the top of the
   range.
5. **Affordable.** The hiring fees of a crew of the frontier grade cost at most two in-game days of the hero's income at that
   class's frontier. That income is the combat model's farmable loot × the kills per hour of the balance model.

Re-run it after changing gathering activities, item values, the worker config or the halls.

## Phases

- **H1, the core.**
  - `src/workers.js` and `src/data/workers.js`: halls and the weekly candidates, hiring on coin terms, the purse;
  - orders and walking, the shift, the shared efficiency with the worksite's context, finds into stockpiles;
  - piecework, unpaid workers stopping and leaving, collecting, two slots and three per activity;
  - closed places and active hazards;
  - two halls: the Village reeve (F–E) and the guild's hands (up to the guild rank);
  - the Workers tab, the hall menu, the stockpile at sites, tooltips, messages;
  - save, regression, verifier, the model and its report, help, changelog, a test.
- **H2, growth and people.**
  - worker xp, levels and potential;
  - the eight traits;
  - Stewardship (slots, share, reveal);
  - handing tools;
  - share terms;
  - fishing quality.
- **H3, logistics.**
  - carters to the chest;
  - the Bunkhouse;
  - the garden hand.
- **H4, the world.**
  - the thirteen regional halls with natives and reputation;
  - "Familiar faces" and past hands;
  - the raiders and the closing events;
  - achievements and titles;
  - the last balance pass.

H1 alone already removes most of the brake. H2 makes it a long-term system, kept through the loops by Stewardship.

## Done (H1)

- **Engine** (`src/workers.js`, data in `src/data/workers.js`): `worker_state` (`next_id`, `hired`, `purse`, `stockpiles`, `halls`,
  `haul_orders`), saved as `workers`, reset by a regression with the world (`game_stats.workers_hired` and `worker_gathered`, item id →
  count, are kept). A `WorkerHall` (`id`, `npc`, `location`, `region`, `grades`, `guild`, `skills`, `count`, `conditions`,
  `grade_conditions`, `names`, `family_names`) is in `worker_halls`; region modules add theirs with the `worker_halls` hook (H4). The
  week's candidates (`get_hall_candidates()`) come from `seeded_random(hash_text("hall|week|slot"))`, drawn in the order grade, skill,
  level, name, so the same people come in the same week of every loop; a hire is kept in `halls[hall] = {week, hired_seeds}`. The guild's
  hall caps the grade at the hero's rank in it (rank X: S).
- **Workers** hold `id, seed, hall, name, grade, skill_id, level, xp, potential, trait, home_region, terms, tool, place, destination,
  site, walking_minutes, progress, unpaid_minutes, unpaid_cost, found_today, found_day, status, status_reason`: `place` is where they
  stand (where they walk from), `destination` where they walk to, two fields the plan didn't list.
- **Orders**: `get_send_obstacle()` (a text key: no activity, closed region, `workers: false`, not open, skill, level, crowded) and
  `find_plain_route()` (pathfinding.js: a Dijkstra over the open roads between non-combat places the hero can enter, and the open passages
  by their duration, fares as costs; the hero's skills don't shorten it). The purse pays the tolls. A worker who arrives works during
  `config.worker_shift`; `get_site_status()` stops them when unpaid, closed (the activity's or the place's conditions), facing a hazard
  (`config.worker_hazard_types`, for the weather-bound ones only while they weigh), with a full stockpile, or outside the shift.
- **Efficiency**: `get_gathering_efficiency()` (models/location.js) is shared with the hero's `getActivityEfficiency()`; a worker passes
  their place in the skill range, `config.worker_time_multiplier` × the site's rain and sandstorm (`get_site_weather_multipliers()`), and
  their level as the quality level. The site's context (`get_worksite_context()` in main.js) reads the weather of the site, not the
  hero's (`is_raining(location)`, `get_place_temperature(location)` in weather.js). Workers already roll the quality of fish from
  their level (planned for H2). Resources whose conditions read the hero must be `workers: false` (the verifier checks the keys).
- **Piecework**: each find costs `config.worker_piece_share` × its base value, rounded by chance; a find the purse can't pay stops the
  worker (`unpaid`), who leaves after `config.worker_unpaid_days`. Stockpiles hold `config.stockpile_capacity_per_worker` × the workers
  posted there.
- **Display**: the journal's "Workers" tab (`update_displayed_workers()`: purse, slots, the crew's expected piecework, each worker with
  [send to…], [recall], [dismiss]), "Hire workers" at a hall (the purse's buttons and the candidates, `update_displayed_halls()`), "Your
  workers here" at a site (the stockpile with [collect], `update_displayed_stockpile()`; `refresh_location_worker_menus()` redraws the
  place when the menu should appear or go), the workers in the gathering tooltips, and the "workers" message filter.
- **Content**: the village reeve (`villageReeve`, the Village, F–E, every gathering skill, once the hero can gather) and the guild's hands
  (`guildReceptionist`, F up to the guild rank, for members). The Unwound lands are `closed_to_workers` (a `Region` key, a text key).
- **Model** (`src/worker_balance.js`, `worker_balance_report()` in the dev console, data from `get_worker_balance_data()`): goal 1 is
  read per activity as "some candidates of its right grade gather 20–35% at hire" (the band's lowest level at most 35%, its highest at
  least 20%), for all but 15% of the activities, with a median between 20 and 35%; a strict check at the middle of the band can't hold
  for 66 activities with seven bands. With the bands F 6–13, E 13–20, D 17–23, C 22–30, B 31–39, A 39–46, S 46–53: 2 misses of 66
  (Gullhaven's fishing, 0–10, is too easy for any grade; the Stray isle's stormfeathers), median 23%; relief at hire 0.5 to 6.1 days
  for a vest's ores (meteoric iron 5.2, aeonite 6.1); 16.2 units a day hold a region's price at the share, under a crew's median output
  (29.6); a crew's fees cost 0.4 to 1.95 days of the income at their class. The checks at potential come with H2.
- **Verifier**: the config, the halls (npc in its place, region, grades, guild, skills, names, conditions), the name lists, every
  gathering's `workers` flag and `workers_text`, the resources' condition keys and the regions' `closed_to_workers`.

## Done (H2)

- **Growth**: `draw_growth()` draws the potential (`config.worker_grade_potentials`, the plan's bands, at least the hire level, at most
  `config.worker_max_level`) and the trait after the H1 draws, so the H1 candidates are the same people. A worker keeps `hire_level`; each
  minute of work is a point of xp (× the trait's), and a level takes `config.worker_level_minutes` (1100) × `config.worker_level_growth`
  (1.08)^(levels above the hire level), up to the potential (`add_worker_xp()`, a "level" event). Workers saved by H1 (no `hire_level`)
  get the potential and trait of their seed on load (`get_growth_from_seed()`).
- **Traits** (`worker_traits` in data/workers.js, effect keys in `worker_trait_effects`, texts `workers trait <id>` and `<id> desc`):
  `config.worker_trait_chance` (0.6) of the candidates have one. Strong back and keen-eyed change the efficiency (the efficiency's resources
  carry `top_chance`, the chance at the top of the range), steady skips the site's weather, night owl has its own `shift`
  (`get_worker_shift()`), thrifty and homesick lower the share, homesick adds the obstacle "workers obstacle homesick" outside the home
  region, restless leaves after one unpaid day.
- **Stewardship** (data/skills.js, "Character", max 40, 10 xp × 1.15 a level): 1 xp per worker-hour, uncapped (`tick_hired_workers()`), a
  slot at each of `config.stewardship_slot_levels`, traits shown from `config.stewardship_trait_level` (10) and potentials from
  `config.stewardship_potential_level` (20) (`are_traits_revealed()`, `are_potentials_revealed()`, which H4's memory also opens), and its
  coefficient (0.8 at 40) multiplies the share (`get_worker_share()`, at least `config.worker_min_share`). It applies to both terms.
- **Share terms**: `hire_worker(hall, seed, "share")`, no fee; each find's count × (1 − the share) goes to the stockpile, rounded by
  chance, and the purse pays nothing but the tolls.
- **Tools**: `give_tool_to_worker(id, item_key)` and `take_tool_from_worker(id)` (main.js) where the worker stands or at their hall
  (`can_reach_worker()`); the tool must be of the skill's type (`get_skill_tool_type()`, the gathering activities' `required_tool_type`),
  and its bonus levels count (`get_tool_bonus()`, `get_worker_skill_level()`), for the obstacles too. A worker who leaves or is dismissed
  gives it back: into the inventory if the hero is where they are, otherwise into the chest. A regression takes the tools workers hold,
  with the world.
- **Fish quality** came with H1 (the worker's level, with their tool's bonus now).
- **Display**: the halls show [hire] and [for a share], the trait and potential once revealed and the share in the tooltip; the tab shows
  the level with the tool's bonus, the potential, the terms, the time to the next level, the trait and the tool line ([hand a tool], [take
  back]).
- **Model**: goal 1 at potential is read like at hire (the potential band reaches 70–90% for all but 15% of the activities, median in the
  range): 2 misses of 66 (Riverbank fishing, Icewater shore), median 80%. Goal 2 holds at potential too. Goal 3: F 10.9, E 11.2, D 17.4,
  C 17.7, B 15.0, A 16.1, S 13.5 days of work on average (10–20).
- **Verifier**: the potentials (a band per grade reaching the highest hire level, within the max level), the growth numbers, the trait
  chance, the shares, Stewardship and its levels, and each trait's effects and texts.

## Done (H3)

- **Carters**: `set_haul_order(location_id, is_on)` (main.js, at any hall; `worker_state.haul_orders`), listed in the halls' "Carters" entries
  for every site with a stockpile, workers or an order. At each of `config.haul_hours` (6:00 and 18:00, the end of both shifts, the night
  owl's too), `take_haul_hour()` (once per hour, `worker_state.last_haul_stamp`, saved) lets `dispatch_carters()` send each ordered stockpile
  to the nearest home: a property the hero owns with a bed of its own (`get_owned_home_ids()`; free beds and camps don't count, so it's a
  reason to buy one), by `find_plain_route()`. The fee, `get_haul_fee()`: `config.haul_fee_per_unit_hour` (0.5) × units × hours of the way
  (an hour at least), rounded up, plus the tolls, from the purse. With no home, no open way or a short purse, nothing leaves, and the reason is
  told once until it changes. The load travels in `worker_state.hauls` (`{id, from, to, minutes_left, items, fee}`, saved; an unknown item is
  dropped on load), not through delayed rewards, so a regression takes it with the rest of the workers' state; on arrival
  (`tick_hauls()`, a "delivered" event) it goes into the chest, with a message. Measured over the 66 activities (scratch script, every place
  open, the nearest of the seven homes): the fee is a median 14% of the goods' base value, more than it for the 10% of cheap goods far
  from any home (sand, ratfish, peat).
- **Bunkhouse** (`property_upgrades["Bunkhouse"]`: 15000, 30 `wood`, i.e. processed planks; effect `worker_slots: 1`), added at the end of
  data/locations.js to every property with a bed of its own (six; the Townhouse workshop has none). `get_bunkhouse_slots()` (main.js) sums
  the owned homes' through `set_extra_slots_provider()`; the effect lines and the verifier know `worker_slots`. "Soulbound deeds" keeps it
  with the home.
- **The garden hand**: a worker with Herbalism, of `config.worker_garden_grade` (E) or above, one per garden (`config.workers_per_garden`),
  sent by `send_worker_to_garden(id, location_id)` (the send menu lists the gardens; `get_garden_obstacle()`), takes the site
  `{location_id, activity_id: null, garden: true}`. Each minute of their shift, `tend_garden_as_worker()` (main.js, passed to
  `tick_workers()` as `tend_garden`) harvests the ripe plots with the worker's Herbalism level (`roll_crop_yield(crop, share)`,
  `harvest_plot(..., {count})`) into the chest, paid by the piece (or for a share, like other finds), clears the wilted ones, and plants
  again the crop that grew in each plot (`site.replant`, saved with the site) when its seed is in the chest and it's in season. A garden the
  hero no longer has makes them idle (`set_garden_availability_provider()`); a garden site is kept on load (`set_garden_site_check()`). The
  hero's own Herbalism xp and the gather events are left out, as for other workers.
- **Display**: the halls' carters entries ([order carters], [cancel carters]), the Workers tab's "Carters ordered" and "Loads on the road",
  "tending the garden" and its harvests, the send menu's gardens, the Bunkhouse's effect line.
- **Verifier**: `config.haul_hours`, the fee, the garden grade and count, and that an upgrade gives whole worker slots.

## Done (H4)

- **The thirteen regional halls**, each added by its region module's `worker_halls` hook (`add_worker_halls({worker_halls, WorkerHall,
  worker_names})`, documented in regions/index.js), with the region's own names in `worker_names`. The table above holds, except where
  the balance pass or the content asked otherwise:
  - the hall of the Gloamwood is the moonbark carver's at the Thorn court, and the one of Mirefen the peat cutter's at the Bog witch's house,
    as a hall needs its NPC at a safe place; the others are where the table says (the innkeeper of the crossroads, the harbourmaster, the
    net-mender, the salt-warden, the cellarer, the well-keeper, the isles' harbourmaster, the march-warden, the lantern-warden, the forgemaster,
    the wind-prior);
  - the Saltpans' rakers are D–C and the abbey's hands B–A: the Saltmarsh coast's gatherings fit grade D and E, Skyreach's grade B, so a
    C-only or A–S hall had no work of its grades in its region (goal 6 below);
  - Stillpeak had no gathering at all: the cloister got "herb slopes" (Herbalism 2–17, Golmoon and Belmart leaves, oneberries), the
    cellarer's lay hands' work.
- **Natives**: `WorkerHall.natives` (the thirteen; not the reeve nor the guild's hands). `is_native_at(worker, location)` (workers.js): a
  worker of such a hall, at a place of their hall's region (`home_region`). There, `get_worker_efficiency()` multiplies their time by
  `config.worker_native_time_multiplier` (0.9), and `get_active_hazard()` returns nothing, so the region's hazards (the always-on ones too:
  aquatic, submerged, miasma, bewildering, eldritch) don't stop them.
- **Reputation**: `WorkerHall.reputation_region` (a key of `character.reputation`; the Saltmarsh coast answers to Brinemouth; Gullhaven and
  Stillpeak have none, so their higher grade is open at once). The constructor gives the hall's highest grade the grade condition
  `{reputation: {[region]: config.worker_reputation_grade_tier}}` (300) unless `grade_conditions` has one. From
  `config.worker_reputation_share_tier` (600), `get_hall_share_cut()` takes `config.worker_reputation_share_cut` (0.05) off the share of
  that hall's workers, on both terms, in `get_worker_share()` (before Stewardship's coefficient). Nothing is saved: the conditions read the
  reputation as it is.
- **"Familiar faces"**: `worker_state.employed_minutes` (saved, reset by a regression with the rest) counts the minutes of the life with
  at least one worker employed; at `config.familiar_faces_days` (10) days, `tick_workers()` sends a "familiar" event and main.js gives the
  memory. `set_crew_knowledge_provider()` reads it, so `are_traits_revealed()` and `are_potentials_revealed()` hold without Stewardship.
- **Past hands**: `regression_state.past_hands` (kept; older saves get `[]`), the seeds of the candidates hired in any life, the last
  `config.worker_past_hands_max` (500), added by `remember_past_hand()` at each hire. A candidate's seed is the hall, week and slot, the same
  in every loop, so in a later life the same candidate comes back: `get_hall_candidates()` marks them `past_hand` (fee 0), `create_worker()`
  keeps the mark, and they learn × `config.worker_past_hand_xp_multiplier` (1.5, `get_worker_xp_multiplier()`). The hall shows them in green,
  "knew you in another life, no fee", and the hire's message says so.
- **World events**: a place or activity that an event closes already idles its workers, through `get_site_status()`'s conditions (checked:
  the burnt flats). The reward `stockpile_raid: {region, share}` (`Rewards`, `process_rewards()`, not replayed on load) calls
  `raid_region_stockpiles()`: each stack of the region's stockpiles loses a share, rounded down, at least one of a stack of several. The
  outcome "burned" of "Raiders on the road" raids a third of the Kingsway's, and its text says so.
- **Achievements**, with titles and small Stewardship bonuses: "Employer" (a first hire, "the Employer"), "Crew boss"
  (`config.crew_boss_workers`, 6, at once, "the Foreman"), "Many hands" (`config.many_hands_hires`, 100, over all lives, "of Many Hands") and
  "Steward" (Stewardship at its highest, "the Steward"), granted by `grant_worker_achievements()` (main.js) after a hire, after a gain of
  Stewardship and at startup.
- **Display**: each regional hall has a line under its header: its natives, the grade that waits for the hero's standing (with the
  standing so far), the smaller share.
- **Balance**: `get_worker_balance_data()` passes the halls and each activity's region. Where natives of a hall can work an activity of
  their region, goals 1 and 2 count them at × 0.9 (the rows marked "(natives)"), and goal 6 checks that every hall of natives has some work
  of its grades in its region, with a line per hall. All six goals hold: goal 1 has 3 misses of 67 at hire (Gullhaven's fishing, whose
  natives of grade F gather 45–89% as fast as the hero, the blue seam and the old moonbark at 8–19%) and 3 at potential, within the 15%.
- **Verifier**: the hall's region against its place's, `natives`, `reputation_region`, that each skill of a hall of natives has a
  gathering of its region, the H4 config, the memory, the achievements and the `stockpile_raid`s of the world events.

## Open questions

1. **Pay.** Piecework in coin, plus share terms from H2 (recommended)? Or a daily wage, which costs even when nothing is
   found?
2. **Contracts and omens.** Should only the hero's own finds count (recommended)?
3. **Rare finds.** Should workers find rare resources at the hero's chance (recommended; "keen-eyed" improves it), or at a
   reduced one, which keeps the hero the main source of aeon crystals?
4. **Loops.** Should workers be reset (recommended)? A soul upgrade that keeps the crew's levels would make each life start
   with a ready crew, which goes against the loop's "the world forgets you".
5. **Processing.** Workers gather only. An apprentice who smelts ores or saws logs at a station would bypass the crafting
   skills, so it is left out. Should it be planned later?
6. **Stockpiles.** Collecting by hand, then carters from H3 (recommended)? Or finds straight into the chest, which is simpler
   but leaves travel out of it?
