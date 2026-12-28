# Gameplay improvements: plan

This plan covers gameplay improvements that fit the game: a text idle RPG where skills grow by doing, progress is slow, and
the world changes with seasons, moon phases, weather and the regression loops. The numbers are those of the list they
came from; 10 (automatic retreat), 15 (action queue) and 16 (gear sets per activity) were dropped.

Each section says what exists, what to add, and what it changes in saves, regressions, the verifier and the tests. The
phases at the end give the order of the pull requests.

Rules for every phase:

- new saved state gets a default in `load()` for older saves;
- each new piece of saved state is classified as kept or reset in `build_regressed_save()`;
- new text keys go in `locales/english.js`;
- the verifier checks every new id and reference;
- one headless test per phase, then the whole suite;
- one changelog line per visible change, with spoilers wrapped.

## 1. Adventurers' guild contracts

### What exists

- `src/data/guilds.js`: the "Adventurer" guild, with ranks F, E, D, C, B, A, X and `xp_scaling: 4`.
- `GuildMemberComponent` on the hero: join, guild xp, ranks.
- The `guild_ranks` condition (`conditions.js`).
- The "Adventurers' guild" location (Town square): background noise only, no NPC.
- The `is_registered_adventurer` flag, read by one trader item group and set nowhere.

Bugs found while reading:

- `increaseGuildRank()` returns when the current rank is `<= target_rank`, so a rank can never go up;
- the component is not saved.

### Plan

**Join the guild.** A receptionist NPC (`npcs.js`) stands in the Adventurers' guild. Her "register" textline costs a fee
(`success_conditions.money.remove`), needs hero level 5, sets `is_registered_adventurer` and calls `joinGuild`.

**A contract engine shared with commissions (12).**

- `src/contracts.js` holds the state and the logic; `src/data/contracts.js` holds the templates.
- A template: `{id, board, kind, target, count: [min, max], min_quality, rank, conditions, rewards}`.
  - `kind` is `kill` (an enemy id or an enemy tag), `gather` (an item id), `deliver` (an item id, or a `component_type` / tag,
    with an optional `min_quality`) or `craft` (a recipe result).
  - `rank` is the lowest guild rank that gets the template.
- State: `contract_state = {boards: {board_id: {offers, refreshed}}, active: [...], completed: {id: count}}`.
- A board draws `n` offers from the templates whose rank and conditions fit. It refreshes every Monday of the game
  calendar (`day_of_week`).
- The hero takes up to `config.guild_contract_slots` contracts (3, +1 at ranks C and A) and can give one up.
- Progress uses the same hooks as the omens. The omen hook becomes a single `report_game_event(event, details)`, which calls
  both `advance_omen_progress` and `advance_contract_progress`, so `kill_target`, gathering and crafting stay readable.
- A `deliver` contract is handed in at the board. That needs `items_by_id` with `min_quality`: the condition finds the stacks
  at that quality or above, and the removal (`remove_on_success`) takes those stacks, not the template's key.

**Rank up.**

- Guild xp needed: `config.guild_rank_base_xp × xp_scaling^rank`.
- With enough xp, the receptionist offers the rank exam: a `ChallengeZone` against a guild examiner, one per rank (see 8 for
  the fights). Winning it calls `increaseGuildRank` (fixed).
- Each rank unlocks:

  | Rank | Unlock |
  |---|---|
  | E | the guild's trader (the group gated by `is_registered_adventurer`) |
  | D, C | more contract slots and better templates |
  | B | a guild bed in the guild hall (a `LocationHousing`) |
  | A | the right to take on the guardians (8) |
  | X | a title |

- Achievements: "Registered", "Seasoned contractor" (50 contracts), "Rank A".
- A new omen, "Contractor": finish 3 contracts in this life.

**Save and regression.**

- Saved as `guild: {guilds, xp, ranks}` and `contracts: contract_state`; missing in older saves means not a member.
- Both are world state: a regression resets them, like reputation.
- A memory, "Guild exams", given by the first rank exam won, lets the receptionist register the hero for free and skip the
  exams below the highest rank reached. The exams stay; only the paperwork is skipped.

**Verifier.** Contract targets exist, ranks are within the guild's ranks, quality is between 0 and 300, and boards are known.

### Done (phase B)

- **Fixes first.** `increaseGuildRank()` only raises the rank now and says whether it did; `getGuildRank()` returns -1 outside
  the guild, so `guild_ranks: {Adventurer: 0}` fails for a non-member (it used to compare `undefined` and pass or fail by
  accident). The component is saved as `guild: {guilds, xp, ranks}` (`getSaveData()` / `loadSaveData()`); older saves have no
  `guild` and load as non-members. A bug found on the way: `finish_game_action()` passed `dialogue_source` to
  `get_game_action_result()`, which read `dialogue_key`, so every dialogue action that met its conditions threw (paying the gate
  guard's fee to enter the town did nothing). It now gets the action itself.
- **`report_game_event(event, details)`** (main.js) replaces the direct calls to `advance_omen_progress`: it advances the omens,
  then the contracts, and redraws the contracts once. The details: `kill` `{enemy}`, `gather` `{item_id, amount}`, `craft`
  `{item_id, amount, items}` (`amount` counts crafts, as the omens did; `items` counts the items made), `clear` `{zone_id}`, and
  the rest as before.
- **The engine** (`src/contracts.js`, data in `src/data/contracts.js`):
  - a `ContractBoard` is `{id, name, location_id, guild_id | npc_id, region, refresh: "weekly" | "commission", offer_count,
    offers_per_rank, conditions, gifts}`; a `ContractTemplate` is `{id, board, kind, target: {enemies} | {item}, count: [min, max],
    min_quality, rank, conditions, per_unit: {money, guild_xp}, value_multiplier, reputation, rewards, weight}`;
  - `contract_state = {boards: {id: {offers, week, next_offer_day, handed_in, gifts}}, active, completed, total_completed,
    reputation, next_uid}`, saved as `contracts`. `load_contract_state()` drops contracts and offers whose template or board is
    gone;
  - boards refresh when the location is shown (`refresh_contract_boards()`): a weekly board draws new offers when the week index
    (`Math.floor((day_count - 1) / 7)`, day 1 is a Monday) changes; a commission board offers one when `next_offer_day` is reached;
  - an offer's count, rewards and quality are fixed when it's drawn, so the tooltip shows what the hero will get;
  - `kill` counts the hero's kills of the listed enemies (bestiary kills only), `gather` and `craft` the items gathered or made
    while the contract is held, `deliver` what is in the inventory at hand-in: the lowest qualities that fit go first;
  - reputation from contracts is kept in `contract_state.reputation`, because reputation isn't saved: `load()` adds it back.
- **The guild.** The "guild receptionist" (Adventurers' guild) explains ranks and contracts. The "guild register" dialogue action
  needs hero level `config.guild_registration_level` (5) and takes `config.guild_registration_fee` (5 silver). The board offers
  `config.guild_board_offers` (4) + 1 per rank, of the ranks from two below the hero's to the hero's, refreshed each Monday; the
  hero holds `config.guild_contract_slots` (3) + 1 at C and A. About 44 templates from F to X (kills, gathering, deliveries, one
  craft) give money, guild xp and Town reputation (2 at F, 8 at A and X).
- **Ranks.** The exam to rank r needs `100 × 4^(r-1)` guild xp (100 for E, 25 600 for X); the receptionist then offers it
  (condition `guild_exam: {Adventurer: r}`) and unlocks a `ChallengeZone` "Guild exam (E)" ... "(X)" against a guild examiner
  (ranks 3, 5, 7, 8, 9, 11, not in the bestiary). Winning it raises the rank (`guild_rank` reward). Unlocks: E opens the guild
  trader's rank 1 group (registration opens the `is_registered_adventurer` one), C and A a contract slot, B a bunk in the guild
  hall (`LocationHousing`), A the achievement "Rank A" (a title, Combat xp ×1.05; the guardians come with phase D), X the title
  of "Rank X". Achievements "Registered" and "Seasoned contractor" (50 contracts, a title). Omen "Contractor": hand in 3
  contracts, drawn once the hero has reached level 5.
- **Regression.** `guild` and `contracts` are reset; `regression_state.highest_guild_ranks` is kept (`record_guild_rank()`).
  The first exam won gives the memory "Guild exams": the receptionist then registers the hero for free ("remember" textline),
  and the exams up to the highest rank reached don't need the guild xp. The exams themselves stay.
- The journal's "Guild" tab (empty before) shows the rank, the guild xp toward the next exam, the contracts handed in and the
  contracts held, wherever they were taken.
- New rewards: `guilds: [id]`, `guild_rank: {guild: rank}`, `guild_xp: {guild: amount}`. The verifier checks them, the boards
  (location, guild or NPC at the location, region, refresh, gifts, name) and the templates (board, kind, enemies in the
  bestiary, items, counts, quality from 0 to 300 on items that have one, ranks within the guild's, rewards, regions).
- Found but not fixed: `inventory_templates.js` gates the swampland groups with `quests_finished` / `quests_not_finished`,
  which `conditions.js` doesn't know (it reads `quests_completed` / `quests_not_completed`), so they aren't gated at all.

## 2. Reputation tiers

### What exists

- `character.reputation` has the regions `Village`, `Slums` and `Town`.
- Rewards and quests give reputation; there's a `reputation` condition.
- Traders lower their margin with it, down to half at 1000 (`getProfitMargin`).
- `reputation.js` ends on "for future: some unlocks for reaching certain values?".
- A textline can't give reputation (`dialogue_component.js`).

### Plan

**Tiers.** `src/data/reputation_tiers.js` gives each region a list of tiers:

| Tier | Reputation | Name |
|---|---|---|
| 1 | 0 | stranger |
| 2 | 100 | known |
| 3 | 300 | respected |
| 4 | 600 | honoured |
| 5 | 1000 | hero of the region |

- Each tier has `rewards`.
- `ReputationManager.add_reputation` checks the tiers. A new tier processes its rewards once and saves its id, like
  `item_count_rewards`: the unlocks are re-applied on load.
- The reputation tab shows the tier name and the next threshold.

**Content.**

| Region | Rewards |
|---|---|
| Village | the elder's and the old craftsman's lines; the guard trains for free; at 600, a plot for the garden (14) |
| Town | the gate opens at night; the Townhouse 10% cheaper; at 600, the guild's best contracts (1) |
| Slums | the suspicious trader's hidden stock; the Slum hovel cheaper; at 600, the gang leaves the hero alone (a calmer slums location) |
| Swamp (new region) | the tanner's and tailor's commissions (12); the chief's trial textline |

- `Swamp` is added to `character.reputation`, with a 0 default on load.
- The Swampland tribe gives reputation for its quests.
- Textlines can give reputation: rewards are processed once per pick, and reputation isn't replayed on load, so a guard is
  enough.

**Save and regression.** The claimed tiers are saved with the reputation (`reputation_tiers`) and reset with it.

### Done (phase A)

- `src/data/reputation_tiers.js`: thresholds 100, 300, 600 and 1000 ("Known", "Respected", "Honoured", "Hero"; below them,
  "Stranger"). `check_reputation_tiers()` runs every tick after the item count rewards: a new tier logs its message and
  processes its rewards once. The claimed ids (`"Village:0"`...) are saved as `claimed_reputation_tiers`, and their unlocks
  are replayed on load, achievements left out (they are restored with the other availabilities, bonuses included). A regression
  resets them with the reputation, so tiers are reached again in each loop; their achievements stay.
- Rewards in this phase:

  | Region | Known | Respected | Honoured | Hero |
  |---|---|---|---|---|
  | Village | 5 healing balms | 3 thick healing balms | "Pride of the village" (Haggling xp ×1.1) | "Hero of the village" (all skills xp ×1.02) |
  | Town | properties −5% | −10% | −15% | −20% |
  | Slums | properties −10% | −20% | −25% | −30% |
  | Swamp | 3 serums | "Friend of the tribe" (Swimming xp ×1.1) | message | message |

  The discount is the region of the place where the property is sold (`get_location_region()`: `market_region`, else the
  `sold_at` of a property, else the parent location), applied by `get_property_price()` to the offer and to `buy_property()`.
- The `Swamp` region: 300 from the tasks of "In Times of Need" and 100 from the clears of the swamplands (5, 10 and 20).
- Reputation isn't saved: `load()` rebuilds it by replaying quests, quest tasks and clear rewards. Textlines can give it now:
  `start_textline()` records it per textline in `textline_reputation` (saved, reset by a regression), and `load()` adds it
  back. `load()` also adds back the reputation of world event outcomes, which was lost on reload before (the "repelled" wolf
  raid's +50 Village).
- The verifier checks the tiers (regions, counts, discounts, rewards).
- Left for later: the rewards that need another feature or more content (the elder's and craftsman's lines, free training,
  the gate at night, the suspicious trader's stock, a calmer slums, the guild's best contracts (B), the swamp commissions (B),
  the chief's trial, the garden plot (E)).

### Done (R1)

The rewards left for later, with what the earlier phases already gave (the Village garden from 300 in phase E, the tanner's
commissions in phase B; there is no tailor's board). Two premises of the plan don't exist in the game: the town gate never
closes at night, and the gang never harasses the hero. Those two rewards were adapted, keeping their idea:

| Region | Respected (300) | Honoured (600) | Hero (1000) |
|---|---|---|---|
| Village | the elder's "chronicle" line: the "Village chronicle" (Farming and Herbalism xp ×1.1) | the old craftsman's "notebook" line (once he has taught the hero): "Craftsman's notebook" (Crafting and Forging xp ×1.1); the guard's "trust" line (once met): free training, 2000 Combat xp, 1000 Evasion, 1000 Shield blocking | — |
| Town | the town council's contracts of ranks E and D on the guild's board (instead of the gate at night) | its contracts of ranks C to A, the best-paid on the board | — |
| Slums | the suspicious trader's hidden stock: Cloudy and Clear gems of the six types, a Waystone shard | once the gang hideout is cleared: calmer slums (description and noises: the thieves look the other way, instead of the gang leaving the hero alone), and the suspicious man's "stash" line (2S, a Polished ruby and a Polished sapphire) | — |
| Swamp | — | — | the chief's "trial" line (after "In Times of Need") opens "The chief's trial", a `ChallengeZone` off the Swampland tribe: the "Tribe champion" (rank 17, like the guild's examiner for rank A, not in the bestiary), 10000 xp, the "Champion's torc" (max health and strength ×1.1, unique) and the achievement "Champion of the tribe" (title "the Champion", Poison resistance xp ×1.1); won once per life |

- Each line is a textline with `display_conditions: {reputation}` that locks itself, so nothing new is saved: textlines' availabilities
  already are. The tier messages say who wants a word with the hero.
- A `ContractTemplate` takes `client`, a text key shown before its description ("Town council: kill 10 × Direwolf / Direwolf hunter",
  `get_contract_description()`); the verifier checks its translation. The council's ten templates (`council …` in `data/contracts.js`)
  have `conditions: {reputation: {Town: 300 | 600}}`, about 1.5 × the money and a bit more guild xp than the guild's own of the same rank,
  and twice their reputation.
- The hidden stock is a `TradeItemGroup` of `inventory_templates["Slums"]` with `start_conditions` (`item_conditions.slums_respected`).

## 3. The temple altar

### What exists

- `interactableRegistry` holds `"altar1"`, with the dialogue `"altar 1"` and one "closer look" textline.
- Locations take `interactables`, and `display.js` already draws an "Interact with something" menu.
- It's placed nowhere.

### Plan

**Place it.** The altar goes in the "Temple" (`interactables: ["altar1"]`).

**Offerings.**

- Offerings are `DialogueAction`s of the altar: money (`success_conditions.money.remove`), or items (`start_conditions.items_by_id` with
  `remove_on_success`): healing herbs, a gem, a trophy.
- Each gives a blessing: a new active effect, `group_tags: {blessing: 1}`, 24 h. The blessing depends on the moon phase,
  through the conditions on the actions:

  | Moon phase | Blessing |
  |---|---|
  | full | health regeneration and max health |
  | new | critical chance |
  | waxing | xp ×1.1 |
  | waning | defense |

- One offering a day: the action is hidden while a blessing is active.
- A gem offering gives a stronger blessing (group value 2).

**Other content.**

- The temple priest's "fate" textline mentions the altar.
- With the memory of a past offering, the priest recognises the hero's soul (7).
- An achievement, "Devout": 30 offerings.

**Save.** None: blessings are active effects, and the action availabilities are already saved.

### Done (phase C)

- **The altar** is in the Temple (`interactables: ["altar1"]`, named "the altar"). Interactables now have their own "Interact with
  something" menu (`location_choice_divs["interactables"]`); they used to share the "Talk to someone" menu's key and replaced it.
  `start_game_action_display()` handles an action of an interactable's dialogue.
- **Offerings** (`dialogues["altar 1"]`), shown once the priestess has explained them (flag `are_temple_blessings_unlocked`, from her
  "services" line) and while no blessing is active (`effect_groups: {inactive: "blessing"}`; a "wait" line is shown instead):

  | Offering | Takes | Blessing |
  |---|---|---|
  | coins | 1 silver (`config.altar_coin_offering`) | lesser |
  | herbs | 5 healing herbs (`items_by_material_type`, the cheapest first) | lesser |
  | gem | any gem (`items_by_tag: {gem}`) | greater |
  | trophy | any hunting trophy (`items_by_tag: {trophy}`, a tag added to the trophies) | greater |

- **Blessings** (`blessing_effects` in `active_effects.js`, `group_tags: {blessing: 1 | 2}`): the reward `blessing: {tier}` calls
  `grant_blessing()`, which takes the effect of the current moon phase and gives it for `config.blessing_duration` (24 h) × the
  Piety coefficient:

  | Moon phase | Lesser | Greater |
  |---|---|---|
  | full | health regeneration 2, max health ×1.1 | 4, ×1.2 |
  | new | critical chance +3% | +6% |
  | waxing | all xp ×1.1 | ×1.2 |
  | waning | defense ×1.1 | ×1.2 |

  A trophy counts as greater too, because it's worth as much as a gem to a hunter. The verifier checks that each phase has both
  tiers.
- **Piety** xp: 25 per offering, 50 for a greater one. `game_stats.altar_offerings` counts them in all lives (saved, kept by a
  regression); at 30, the achievement "Devout" (title, Piety xp ×1.1).
- **The priestess**: "services" also unlocks her "altar" line, and "fate" now ends on the altar. The memory "Altar offering"
  (given by every offering) shows her "recognise" line in a later life: she sees the soul that made offerings and opens them at
  once. This replaces the "Seen beyond" free blessing of item 7.
- **New conditions** (`conditions.js`, checked by the verifier): `items_by_tag` and `items_by_material_type` (`{key: {count,
  remove_on_success}}`, all stacks counted together; `remove_matching_items()` takes the cheapest first) and `effect_groups:
  {active, inactive}` (`get_context()` gives `active_effect_groups`).
- **Found on the way**:
  - deliveries never took their items: the availability keeps its start conditions as `[conditions]`, and `finish_game_action()`
    read `items_by_id` on the array itself, so `remove_on_success` did nothing. It reads the first element now, so every delivery
    of the game takes its items (bonemeal, crab meat, wood logs and the like);
  - location actions with a duration never showed: `start_game_action()` only put dialogue actions on the content stack, so a
    location action threw on every tick ("search for delivery" in the Village was broken). It's now on the stack too.

## 4. Glassmaking

This is already in the game. The book "A Glint On The Sand" teaches:

- the recipes for potash, raw glass, the glass phial and the glass bottle;
- sand digging at the Village and the Lake beach.

`src/mods/glassmaking.js` is an older copy of the same content.

Plan: remove the mod, or keep it as the example of a mod with a note that its content is in the core, and fix the line in
`CLAUDE.md`. Nothing else to do.

Done (phase A): the mod is kept as an example. Its header says where its content is in the core and that importing it would
overwrite the core definitions with older ones; `CLAUDE.md` says the same.

## 5. Weather that matters

### What exists

- Rain on a 13-day cycle (`is_raining()`), a temperature, the cold and wet statuses, and light levels (night, dark
  locations).
- Gathering resources take `conditions` and a `conditions_text`.

### Plan

**A new condition.** `weather: {raining: true|false, temperature: {min, max}}` in `conditions.js`. `get_context()` gives
`raining` and the smoothed temperature, and the verifier checks the keys.

**Gathering.**

| Activity | Change |
|---|---|
| Fishing | a second row of the river and lake fish while it rains (more bites), and a rain-only fish |
| Herbalism | in the swamp, more gloomcaps (an existing mushroom) after rain: while it rains and the day after; the cycle gives that day |
| Woodcutting and mining | slower in the rain outside: `time_period` ×1.2 through a rain-only row |
| Hot days (25 °C and up) | sunpetal, a new herb, for a hot-weather potion against heat |

**Forecast.** The rain cycle is known in advance. The "Almanac of rains" book (18) shows the next three days in the weather
tooltip.

**Combat.** Nothing for now. A change for both sides is invisible, and one for the hero only would punish idling outside.

**Save.** None.

### Done (phase C)

- **The condition** `weather: {raining, rained_recently, temperature: {min, max}}` (`get_context().weather`: `is_raining()`,
  `has_rained_recently()` (today or yesterday) and the shown temperature where the hero is). A context without weather meets no
  weather condition. `is_rain_day(day_count)` uses a safe modulo.
- **Gathering**:

  | Place | Rain rows |
  |---|---|
  | Village river | trout |
  | Riverbank rapids | trout, Stormfin |
  | Lake beach | carp, Stormfin |
  | Forest lake | carp |
  | Waterfall basin | salmon, Stormfin |
  | Swampland tribe | gloomcaps while it rains and the day after (`rained_recently`) |
  | Town outskirts, Carya Canyon | Sunpetal from 25 °C (hot afternoons) |

  Stormfin is a new rain-only fish (200, with quality). Mining and woodcutting take ×1.2 time in the rain when the place isn't
  under a roof: a `rain_time_multiplier` on the activity (1 for other gathering) rather than a rain-only row, which would have
  changed the drops too. The tooltip says "(slowed by the rain)".
- **Sunpetal draught** (alchemy 12–22, sunpetal ×2 and a glass phial, unlocked by holding 4 sunpetals): heat has no effect in
  the game (`heat_tolerance` is unused), so the potion gives "Stored sunlight", cold tolerance +6 for 4 h, instead of a
  protection against heat.
- The forecast came with the "Almanac of rains" (phase F, item 18): the weather tooltip shows the rain of the next three days.

## 6. More world events

### What exists

The framework of regression steps 10 and 11: fixed dates, being awake to notice an event, memories, outcomes, consequences
and the chronicle. Three stories use it: the falling star, the merchant caravan, and the wolf raid with its feast or its
ravaged village.

### Plan

Three stories in the first weeks, so a loop of normal length sees them.

**Fever in the slums** (12/04/999, three days, Slums).

- The old woman of the slums asks for healing potions and antidotes: a delivery action, 10 potions.
- "contained": Slums reputation, and the slums trader sells medicine cheaper for a week.
- "spread": a consequence, "Quarantine" (15/04, two days): the gate guard lets nobody through from the slums.

**Summer fair** (15/04/999 10:00–22:00, Town square). The game calendar starts in summer.

- A fair trader with rare stock (`display_conditions` on the event).
- Three contests, as `GameAction`s with stat or skill success chances: arm wrestling (strength), a race (agility and
  Running), a riddle contest (intuition).
- Each first win gives money and an item.
- Witnessing it gives a memory, which shows the contests in the chronicle.

**River flood** (20/04/999, two days, Village).

- "held": the hero has finished "It won't mill itself" and reinforced the mill race (a new millers' action).
- "flooded": "Ruined mill", 22/04, five days; the millers can't grind, and fieldwork is closed.

**Save.** None beyond what exists. Outcomes and witnessed events are already saved.

### Done (phase C)

| Event | When | Where | Outcomes and consequences |
|---|---|---|---|
| Fever in the slums | 12/04 08:00, 3 days | Slums | "contained" (the old woman gets 10 medicines: Slums +50) → "Grateful slums" (a week: she sells remedies at a low margin, 1.5); "spread" → "Quarantine" (15/04, 2 days, seen from the Town outskirts) |
| Summer fair | 15/04 10:00–22:00 | Town square | three contests and the fair merchant |
| River flood | 20/04 06:00, 2 days | Village | "held" (the riverbank reinforced: Village +50); "flooded" → "Ruined mill" (22/04, 5 days) |

- Each event has a memory of its name (the chronicle in later loops).
- **Fever**: the old woman's "fever" line and her action "fever remedies" (`items_by_tag: {medicine: 10}`, any medicine, the
  cheapest first) set `is_slums_fever_contained`. The quarantine closes the Slums (`start_conditions` on the location, now
  passed by `SafeLocation`): nobody can go in, and a hero inside can still leave (`fill_connections()` keeps the current
  location's ways out). "Contained" gives the old woman a trader for a week instead of a cheaper slums trader.
- **Fair**: the "fair merchant" (Town square, which now has a trade region) sells silver thistle, moonpetal, sunpetal, glass
  bottles, healing potions and, now and then, cloudy gems.
  The contests are location actions with `display_conditions` on the event (arm wrestling: strength 30–80, a cloudy ruby; race:
  agility 30–80 and Running 5–20, a cloudy topaz; riddles: intuition 20–60, a cloudy sapphire), 10 minutes, 30% to 90%. The
  first win of each gives 1 silver and its gem; a loss can be retried.
- **Flood**: the Eastern mill is a windmill, so the mill race became the riverbank by the mill. After "It won't mill itself",
  the millers' "river" line and their action "reinforce bank" (10 stone bricks and 10 wood logs, strength 15–40, 30 minutes) set
  `is_riverbank_reinforced`. During "Ruined mill", the village fieldwork and the millstones (the mill's weightlifting) are closed:
  `LocationActivity` takes `display_conditions`, and `can_work()` checks them, so an activity under way stops.
- Pathing is refreshed when an event starts or ends (`check_world_events()`), so a closed location leaves the routes at once.

## 7. Memories for more NPCs

### What exists

The elder's "déjà vu" pattern:

- a memory given by `rewards.memories`;
- a textline shown with `regression: {memories: {all: [...]}}`;
- `locks_lines` on the normal path;
- `catch_up_memories()` for saves that went past the textline before the memory existed.

### Plan

Memories carry knowledge, never power:

| NPC | Memory | Effect in a later life |
|---|---|---|
| Old craftsman | "Craftsman's lessons" | skips his introduction and gives the same recipe unlocks |
| Village guard | "Guard's drills" | the sparring is offered at once |
| Farm supervisor | "The boar problem" | he believes the hero knows the boars' den: the strength test is skipped, the boars must still be killed |
| Suspicious man | "The gang's hideout" | direct access to the gang fight |
| Swampland chief | "Tribe customs" | the greeting ritual is skipped |
| Temple priest | "Seen beyond" | he sees the hero's past lives and gives one free blessing per life (3) |

Each needs:

- the memory in `data/memories.js`;
- the shortcut textline;
- the lock on the normal line;
- an entry in `catch_up_memories()`;
- a test that the shortcut gives the same rewards.

### Done (phase A)

| NPC | Memory, given by | Shortcut textline (shown with the memory) | Locks |
|---|---|---|---|
| Old craftsman | "Craftsman's lessons", "learn" | "lessons": the tools, gathering and crafting, the reminders | hello, learn, leave |
| Village guard | "Guard's drills", "teach" | "drills": what "hello" gives, and both sparrings | hello, teach |
| Farm supervisor | "The boar problem", "fight" | "boars" (unlocked with "fight", while the strength isn't proved): the boar hunt and the quest's first task | fight, fight0 |
| Swampland chief | "Tribe customs", "swampchief help" | "swampchief remember": what "help" gives (the cook, the quest's first task) | meet, explain, help |

- Each normal line locks its shortcut too, so it can't be used in the same loop. `catch_up_memories()` already reads every
  textline's `rewards.memories`, so it needed no entry.
- The suspicious man is left out: his lines are tied to the "Lost memory" quest and to the gate, and skipping them would skip
  story. The temple priest comes with the altar (phase C).
- Found while testing: `Textline.isFinished()` was never true. Locks used to set textlines finished and now set them locked,
  so the checks of `isFinished()` never passed: the guard never offered his third stance ("wide") after both sparrings, and the
  swamp NPCs' descriptions never changed. A locked textline counts as finished again, and `catch_up_finished_textlines()`
  (startup) gives the third stance to saves that missed it.

## 8. Zone guardians

### What exists

- `ChallengeZone`s: story fights with no stat variation and no soul pressure.
- Trophies (`Artifact`s with stats).
- Achievements with titles.
- `on_hit` effects, and `on_damaged` on fighters.

### Plan

**Guardians.** One per class from C up, each in a `ChallengeZone` next to its region:

| Class | Guardian | Place | Rank | Trait |
|---|---|---|---|---|
| C | Horned elder (almiraj) | Alpine meadow | 7 | very fast, low health |
| B | Mire matriarch (alligator) | Swamp | 8 | its bite applies a new "Bleeding" effect (`health_loss_flat`) |
| A | Starfall colossus (scarab) | Crater floor | 10 | huge defense; hitting it hurts (`on_damaged`) |
| S | The first weaver | Silken galleries | 13 | paralysing poison and summoned weavers (two phases: a second group after the first) |

- Stats: about ×1.6 the strongest monster of the class. Checked with `simulate_combat` against a hero geared for that class.
- Unlock: 5 clears of the class's zones, and from rank A of the guild for A and S (1).
- Rewards:
  - a unique trophy (an `Artifact`, between the pendants and the class's best gear);
  - an achievement with a title;
  - souls, through a new `souls` reward in `process_rewards`, at `config.guardian_soul_multiplier` × the class's soul value;
  - for S, a memory of the fight that shows its phases in the bestiary.
- A guardian can be fought again in every loop. The souls come only the first time across all loops (`cleared_zones`).

**Save.** None beyond the location clears, which are already saved.

### Done (phase D)

| Class | Guardian | Fight (`ChallengeZone`) | From | Unlock | Trophy | Title |
|---|---|---|---|---|---|---|
| C | Horned elder (almiraj, rank 7): 2.2 attacks a second, 3200 health | Fight the horned elder | Mountain camp | 5 clears of the Alpine meadow | Horned elder's horn (agility ×1.15, attack speed ×1.1) | the Swift |
| B | Lake matriarch (frog, rank 8): its bite causes "Bleeding" (25%) | Fight the lake matriarch | Forest lake | 5 clears of the Water's edge | Matriarch's tooth (attack power ×1.15, crit +4%, armor penetration +150) | the Lakebane |
| A | Starfall colossus (scarab, rank 10): defense 1500 (1760 before phase F); hitting it causes "Starmetal splinters" (15%) | Fight the starfall colossus | Starfall crater | 5 clears of the Crater floor, and guild rank A | Colossus shell (defense ×1.25, block ×1.15, health ×1.1) | the Starbreaker |
| S | The first weaver (rank 13): paralysing poison (20%), two phases | Fight the first weaver | Hollow of ages | 5 clears of the Silken galleries, and guild rank A | First thread (attack power ×1.2, attack speed, agility and defense ×1.15) | the Timeless |

- Changed from the plan: the alligator is rank 9 (class A), so the B guardian is a frog, at the Forest lake. A "Mire
  matriarch" in the swamp would have been class A. The A guardian is fought from the crater itself, next to the Crater floor.
- Stats: attack and the main stats are about ×1.6 the base monster's. Health is ×1.6 too, except for the colossus (×1.36 the
  snapping turtle's, the sturdiest of class A), and the elder trades health for speed. They weren't checked against a geared
  hero with `simulate_combat`; the balance pass of phase F checked them with a rough model instead (see "Done (phase F)" in item 18).
- Enemies have the tag `guardian`. "Bleeding" is `health_loss_flat` -40, and it isn't a poison, so poison resistance doesn't help.
  "Starmetal splinters" is -60 and dexterity ×0.9. Both only hit the hero (`target.tags.main_character`).
- Unlock: `rewards_with_clear_requirement` (5 clears) of the class's zone, replayed on load. For A and S, the zone has
  `start_conditions: {guild_ranks: {Adventurer: 5}}`, so it stays hidden until rank A. A challenge locks itself when won
  (`is_locked`), so the replayed unlock doesn't bring it back: one fight per loop. A regression resets the clears and the
  lock with the rest of the world, and the "paths" upgrade doesn't keep ChallengeZones.
- Rewards: `first_reward` gives the xp (a challenge always takes the first-clear branch, so xp in `repeatable_reward` would be
  lost). `repeatable_reward` gives the trophy, the achievement and, for S, the memory. Trophies are unique and unsellable.
  They aren't hunting trophies (no `trophy` tag), so the altar doesn't take them.
- Souls: no new `souls` reward. A `CombatZone` takes `first_clear_soul_multiplier`, which `register_zone_clear()` uses instead
  of `config.soul_first_clear_multiplier` (20). Guardians use `config.guardian_soul_multiplier` (100), so the souls still come
  only the first time across all loops (`cleared_zones`). `balance_report()` leaves the guardians out: they can't be farmed.
- The first weaver: `enemy_groups_list` in order (`is_enemy_groups_list_random: false`, `enemy_count: 2`). The first group is
  the weaver. The second is "The first weaver (unbound)" (faster, 25000 health) with two aeon weavers. With
  `resets_progress_on_leave`, leaving before the clear starts the zone's groups over (`change_location()`).
- Bestiary: an enemy takes `memory_note: {memory, text}`. Once the memory is remembered, `create_bestiary_entry_tooltip()` shows
  the text. Giving a memory refreshes the tooltips of the killed enemies that need it, because the weaver's entry exists before
  the win.
- Verifier: memory notes (memory and translation), `first_clear_soul_multiplier` (a number above 0), `resets_progress_on_leave`
  only with more than one group, and each `guardian` is fought in a challenge with `config.guardian_soul_multiplier`.

## 9. Weapon stances

### What exists

- 7 stances, each with `related_skill` and `stat_multipliers`.
- The "Weapon mastery" and "Stance mastery" skills.
- Weapon types: axe, dagger, hammer, sword, spear, staff, wand (each with its skill).
- No stance asks for a weapon.

### Plan

**Weapon requirement.** `Stance` gets `required_weapons` (weapon types).

- The stance list greys out a stance the weapon doesn't allow, with a tooltip.
- Unequipping or changing the weapon falls back to the normal stance.
- The combat code reads the stance through one getter, which checks the weapon.

**Five stances**, each with its own skill (like "Berserker's stride"), unlocked by the weapon skill's milestones at 10:

| Weapon | Stance | Multipliers | Targets | Stamina |
|---|---|---|---|---|
| Sword | Riposte | agility ×1.2, block ×1.2, attack power ×0.9 | 1 | 2 |
| Spear | Long reach | hit chance ×1.2, attack speed ×0.9 | 2 | 3 |
| Axe | Cleave | attack power ×1.15, agility ×0.8 | 2 | 3 |
| Hammer | Crushing blow | attack power ×1.4, attack speed ×0.7 | 1 | 3 |
| Dagger | Flurry | attack speed ×1.4, attack power ×0.75 | 1 | 2 |

The stance skills scale the penalties like the others.

**Books.** One stance book per weapon (18) unlocks the stance early, at level 5.

**Save.** None: stances and skills are already saved and kept by a regression.

**Verifier.** Weapon types exist, and the related skill exists.

### Done (phase D)

- `Stance` takes `required_weapons` (from `weapon_types` in `combat_stances.js`: sword, spear, axe, hammer, dagger) and has
  `allowsWeapon()`. The five stances are "riposte", "long reach", "cleave", "shattering blow" and "flurry", each with its skill
  (parent "Stance mastery", up to 30). The hammer's stance is "Shattering blow", because "Crushing Force" already exists.
- Unlock: the milestone 10 of Swords, Spears, Axes, Hammers and Daggers has `unlocks: {stances: [id]}`, collected by
  `Skill` like the recipe unlocks and given through `process_rewards` (`rewards.stances`).
- `get_active_stance()` (main.js) is the stance the fight uses: the current stance if the weapon allows it, else the normal
  stance. `Combat` (targets, stamina, skill xp) and `Hero.addAllStanceBonus()` read it. `check_stance_weapon()` runs every tick
  and when an item is equipped or taken off: a chosen stance the weapon no longer allows goes back to the normal stance, with
  a message. `change_stance()` refuses such a stance, except on load (`skip_weapon_check`), where the equipment comes after.
- The list greys out a stance the weapon doesn't allow (`stance_unavailable`), and its tooltip says which weapon it needs.
- "Long reach" raises `attack_points` (×1.2): there's no `hit_chance` stat, and hit chance comes from attack points. Berserk had
  `hit_chance: 1.2`, which did nothing; it's `attack_points` now.
- The stance books (one per weapon, unlocking the stance at 5) came with the books of item 18 (phase F).
- Verifier: stance ids, related skills, `required_weapons` among `weapon_types`, stat multipliers that are real stats, every
  item's `weapon_type` among `weapon_types`, and stance ids in milestone unlocks.

## 11. Salvaging

### What exists

- Equipment is built from components (weapon: head and handle; shield: base and handle; armor: internal and external
  parts).
- Its value comes from the components and the quality.
- Old gear can only be sold.

### Plan

**Salvage.** A [salvage] button on equipment in the inventory: not worn, not a favourite, not unique, not an artifact.

- It gives back the components, at a quality of `item quality × (0.4 + 0.4 × level / max level)` of a new "Salvaging" skill
  (category Crafting).
- An item without components (capes, scarves, pendants) gives back half of its recipe's materials, rounded down: at least
  one of the main material.
- Salvaging is instant and gives skill xp by tier.
- "Salvage all": every unfavourite piece of that kind, after a confirmation.

**Balance.** A component back at 40–80% of the quality is worth less than the item sold, unless the hero crafts with it.

**Save.** None: an inventory change, and the skill is saved like the others.

### Done (phase E)

- `src/salvage.js`: `get_salvage_sources()` indexes, once, what each item is made of: the rows of the component recipes (the
  item's own components), the rows of the componentless equipment recipes (capes, scarves, jewelry), and the equipment
  `ItemRecipe`s (tools: materials divided by the result's count).
- `get_salvage_obstacle(item)` refuses what isn't equipment, unique items, artifacts and items made from nothing known (the old
  tools sold by traders). `salvage_item()` (main.js) also refuses favourites.
- An item with components gives one of each, at `max(config.salvage_min_quality, item quality × share)`, rounded to the crafting
  quality precision. Without components: half of each material, at least one of the main one (the highest value × count).
  Gems in its sockets come back as they are. The share is `config.salvage_quality_min` (0.4) to `salvage_quality_max` (0.8) of
  the "Salvaging" skill (Crafting, child of Crafting mastery, max level 40).
- Xp: `config.salvage_xp_per_tier` × tier^1.2, the tier being the highest of the item and of its parts (a tool has no tier of its own).
- Inventory: [salvage] on unworn equipment that can be taken apart; shift+click takes apart every stack of that name that isn't a
  favourite, after a confirmation (`salvage_item(key, {all: true})`). The message log lists the parts.
- Verifier: every salvageable item gives at least one existing item, and the quality shares are in order.

## 12. Artisans' commissions

### What exists

- Item quality.
- The NPC craftsmen: old craftsman, swampland tailor and tanner, town traders.
- Delivery actions (`items_by_id` with `remove_on_success`).
- Nothing rewards high quality.

### Plan

**Commissions** use the contract engine of 1, with `board: <npc id>`.

- Each NPC offers one commission at a time, from `src/data/contracts.js`. Templates depend on the hero's crafting skills, so
  what's asked can be made.
- Examples:

  | NPC | Commission |
  |---|---|
  | Old craftsman | an iron short blade of quality 80+ |
  | Swampland tanner | 5 processed hides of quality 100+ |
  | Town armor trader | a chestplate of quality 120+ at tier 4 |
  | Town alchemist | 10 healing potions |

- Rewards:
  - money at 1.5 to 2 × the item's value at that quality;
  - reputation in the NPC's region (2);
  - sometimes a book (18) or a recipe;
  - every 10 commissions to one NPC, a gift: a tool or a better station tier.
- A commission refreshes 3 days after it's done, or after 7 days if refused.

**Save and regression.** In `contract_state`, reset by a regression.

### Done (phase B)

- Four commission boards (`refresh: "commission"`), shown under "Contracts" where the NPC stands, once one of their commissions
  fits the hero's skills (or one is under way): the old craftsman (Village,
  once crafting is unlocked), the swampland tanner (after "In Times of Need"), the town smith and the town alchemist (Artisans'
  quarter). The town smith takes the place of the armor trader of the plan, and the alchemist sells potions.
- Each board offers one commission at a time, drawn from the templates whose skill conditions the hero meets (Crafting,
  Forging, Butchering or Alchemy levels), so what is asked can be made. Examples: a cheap leather vest of quality 100+ at
  Crafting 3, an iron short blade 80+ at Forging 5, a white iron plate vest 120+ at Forging 30, 3 to 6 potent healing potions at
  Alchemy 20.
- Rewards: money at 1.5 to 2 × the value of the item at the required quality (fixed when the commission is offered) and 3
  reputation in the board's region. No guild xp.
- The next commission comes `config.commission_refresh_days` (3) days after one is handed in, `config.commission_refused_days`
  (7) after one is refused or given up. Every `config.commission_gift_every` (10) commissions to one NPC, a gift from the board's
  list: the craftsman gives iron tools then healing powder, the smith steel tools then white iron ingots, the tanner leather, the
  alchemist potions then an Everbloom elixir. Books and station tiers wait for phase F.

## 13. Regional prices

### What exists

- Market saturation per region, with trickle between neighbours (`market_region_mapping`): Village, Slums, Town, Swamp.
- Trader margins with haggling and reputation.

### Plan

**Regional demand.** `src/data/market_demand.js` gives each region multipliers by item tag or `material_type`, between 0.7
and 1.3:

| Region | Pays more for | Pays less for |
|---|---|---|
| Village | tools and food | jewelry |
| Town | jewelry, cloth and books | raw meat |
| Slums | medicine | — |
| Swamp | metal | hides and herbs |

- Seasons change some of them: pelts and food pay more in winter.
- The demand multiplies the price the hero sells at, after saturation. Buying prices move half as much, so buying in one
  region and selling in another pays little after the margin, but selling loot where it's wanted pays.
- The tooltip says "sells well here" or "sells poorly here".

**A weekly rush.** Each week one region wants one material more (×1.5), drawn from the date. Every loop has the same rushes,
and a memory (`"Market rushes"`, from the "Atlas of markets" book, 18) shows them all in the chronicle.

**Save.** None: the data is static, and the rushes come from the date.

### Done (phase E)

- `src/data/market_demand.js`: `market_demand[region]` (rules `{tags | material_types, multiplier}`) and `seasonal_demand` (with
  `seasons`). The multipliers of all the rules that match an item are multiplied, with the weekly rush, then kept between
  `config.market_demand_min` (0.5) and `market_demand_max` (2).

| Region | More | Less |
|---|---|---|
| Village | tools ×1.25, food ×1.15 | amulets and rings ×0.75 |
| Town | amulets and rings ×1.3, fabric ×1.2, books ×1.2 | raw meat ×0.8 |
| Slums | medicine ×1.3 | — |
| Swamp | metal and raw metal ×1.3 | pelts and leather ×0.75, healing and culinary herbs ×0.7 |
| Winter, everywhere | pelts ×1.2, food ×1.15 | — |

- Prices: `Item.getValue({region, is_selling})` and `getValueOfMultiple()` (trade.js) multiply the trader margin by
  `get_market_demand()`; the saturation modifier doesn't depend on the value, so it's the same as applying it after saturation.
  A price the hero buys at (`is_selling: false`: the trader's items) moves by half: `1 + (demand − 1) / 2`. Without a region,
  nothing changes (crafting, contracts and commissions use base values).
- Trade tooltips say "Sells well here" or "Sells poorly here", and "(wanted this week)" for the rush. The "[originally …]" price
  includes the demand, so it only shows the saturation.
- Weekly rush: `get_market_rush(week)` hashes the week's number (`floor((day_count − 1) / 7)`) into one region and one of
  `market_rush_materials`, ×`config.market_rush_multiplier` (1.5). Every loop has the same ones. The trade window of that region
  shows "Wanted this week: …".
- The memory "Market rushes" adds the next `config.market_rushes_shown` (6) weeks to the limbo's chronicle. Its source is the
  "Atlas of markets" (phase F, item 18), which also shows another region's rush in every trade window.
- Verifier: regions are market regions, tags and material types are on some item, multipliers are between 0.7 and 1.3 (not 1),
  seasons exist, the rush materials exist, and the demand bounds are in order.

## 14. Property upgrades and the garden

### What exists

- The Slum hovel, the Townhouse (a kitchen) and the Townhouse workshop.
- `LocationHousing` (`sleeping_xp_per_tick`); sleeping heals wounds after 8 hours.
- The `player_storage` chest.
- Delayed rewards (`prepare_delayed_rewards`).

### Plan

**Upgrades.** `LocationProperty` gets `upgrades: [{id, price, materials, effects}]`, bought from the property's own menu:

| Upgrade | Price | Effect |
|---|---|---|
| Feather bed | 10S + 20 pelts | sleep 1.5 × faster; wounds healed after 6 hours instead of 8 |
| Hearth | 5S + 20 stone bricks | no cold status while sleeping there; cooking station tier +1 |
| Workbench | 30S + ironwood (Townhouse workshop) | crafting and woodworking tier +1 |

**Garden.** At the Townhouse, and at the Village plot of reputation 2.

- Plots (`config.garden_plots`, 3) take seeds: new items, sold by the village trader and gathered with herbalism.
- A crop grows for a few days, only in its seasons, and is harvested by hand. A plot left too long wilts after 3 days.
- Crops: healing herbs, cooking herbs, moonpetal (needs a full moon to sprout), everbloom (S, very slow).
- The Herbalism skill speeds growth and raises the yield.
- Growth goes on while the hero is anywhere, like the game time.

**Save.**

- `property_upgrades: {location_id: [ids]}` and `garden: {location_id: [{crop, planted, state}]}`.
- A regression resets them with the property. "Soulbound deeds" keeps the upgrades of the properties it keeps, but empties
  the garden.
- Older saves get empty objects.

### Done (phase E)

**Upgrades.**

- `src/data/property_upgrades.js` defines them once (`PropertyUpgrade`: name, description, price, `materials`, `effects`), and
  `LocationProperty.upgrades` lists the ids a home can take: the Slum hovel and the Townhouse take the feather bed and the hearth,
  the Townhouse workshop the workbench.
- Materials are `{item_id, count}` or `{material_type, count}`; the cheapest matching stacks are taken first (`remove_matching_items()`).
- Effects: `sleep_multiplier` (health, stamina and Sleeping xp in `do_sleeping()`), `wound_healing_minutes` (passed to
  `add_sleep_time()`), `warm_sleep` (no cold status while sleeping there) and `crafting_tiers` (added to the home's station when the
  upgrade is bought or loaded, only to categories it already has). The hovel's hearth only keeps it warm: it has no kitchen.
- `src/properties.js` keeps `property_upgrade_state` (`{location_id: [ids]}`, saved as `property_upgrades`). "Improve your home" in
  an owned home lists them (installed ones greyed); `buy_property_upgrade(id)` asks to confirm.
- A regression resets them with the world; `build_regressed_save()` copies the upgrades of the homes "Soulbound deeds" keeps.

**Garden.**

- `src/data/garden.js`: `crops` (seed, product, `grow_days`, `seasons`, `yield`, `tier`, `needs_full_moon`, `never_wilts`) and
  `gardens` (`{plots, conditions}`): the Townhouse (once owned) and the Village (reputation 300, the second tier; its message says so).

| Crop | Seed (source) | Days | Seasons | Yield |
|---|---|---|---|---|
| Golmoon leaf | Golmoon seeds (village trader, Forest road herbalism) | 3 | spring to autumn | 3–6 |
| Oneberry | Oneberry seeds (village trader, Forest road herbalism) | 4 | summer, autumn | 3–6 |
| Cooking herbs | Herb seeds (village trader, Motherwood herbalism) | 2 | spring to autumn | 2–4 |
| Moonpetal | Moonpetal seeds (Motherwood herbalism) | 5, after a full moon | all | 1–3 |
| Everbloom | Everbloom seed (Motherwood herbalism, rare) | 24, never wilts | all | 1–2 |

- `src/garden.js`: `garden_state` (`{location_id: [plot | null]}`, a plot being `{crop, planted, growth, sprouted, state, ripe_since}`,
  saved as `garden`). `tick_garden()` runs from `update_timer()`, so crops grow wherever the hero is, asleep or travelling.
  Growth pauses outside the crop's seasons; a ripe crop wilts after `config.garden_wilt_days` (3).
- Herbalism: growth ×(1 + `config.garden_growth_skill_bonus` (0.5) × level share), yield ×(1 + `garden_yield_skill_bonus` (1) ×
  level share). A harvest gives `config.garden_harvest_xp` × tier^1.2 Herbalism xp and reports a `gather` event (contracts, omens).
- "Tend the garden" lists the plots: [plant …] for each seed carried (greyed with the reason when it can't), [harvest], [clear] a
  wilted one, [dig up] a growing one. It's redrawn every in-game hour and when a crop ripens or wilts there; the log tells when one does.
- A regression empties the garden (it isn't a kept key, even with the deeds). The "Gardener's calendar" (phase F, item 18) makes
  the village market sell moonpetal and everbloom seeds, and crops grow 10% faster.
- Verifier: crops (seed items with the `seed` tag, one crop per seed, products, seasons, yield, tier), seeds without a crop, gardens
  in safe locations, upgrades (materials, effects, crafting categories) and that each upgrade a home lists does something there.

## 17. More habit skills

### What exists

Stubbornness (knock-outs), Greed (money earned) and Curiosity (textlines), category Character, xp from hooks in `main.js`.

### Plan

| Skill | Gains xp from | Effect (max) |
|---|---|---|
| Patience | each minute spent gathering, fishing above all | gathering time −10% |
| Gluttony | each food eaten | food effect duration +25% |
| Wanderlust | each minute of travel, and each first visit | travel time −10% |
| Piety | each offering at the altar (3) | blessings last +50% |

The hooks go in the gathering tick, `use_item` (food tag), `change_location` and the offering actions. The skills are kept by
regression like the others.

### Done (phase A)

- Gluttony was already in the game (it grows by eating and strengthens food effects, `skill_consumable_tags`), so it was left
  as it is.
- Patience: 1 xp per minute of gathering (`GATHERING` activities); `max_level_coefficient` 0.9 multiplies the gathering time
  in `getActivityEfficiency()`. Milestones: Persistence, then the gathering skills' xp.
- Wanderlust: 1 xp per minute of travel in `change_location()` (first visits aren't counted: that would need new saved
  state); its coefficient multiplies every travel time (`global_travel_skills` in `pathfinding.js`). Milestones: Running,
  stamina, then Swimming and Climbing.
- Both: 20 levels, `base_xp_cost` 50, `xp_scaling` 1.6 (level 10 after about 9 000 xp).
- Found on the way: the travel skills' modifiers were cached once and never updated, so a Running level-up shortened travel
  only after a reload. `fill_connections()` now recalculates them.

### Done (phase C)

- Piety: xp from each altar offering (25, 50 for a greater one); 15 levels, `base_xp_cost` 20, `xp_scaling` 1.5, and
  `max_level_coefficient` 1.5 multiplies the duration of blessings. Milestones: Persistence xp ×1.05 at 5, all xp ×1.02 at 10.

## 18. More books

### What exists

- 12 books (`BookData`: reading time, literacy xp, bonuses, rewards).
- They are sold by traders and kept by a regression.

### Plan

Books that open the new systems:

| Book | Source | Effect |
|---|---|---|
| Stance manuals: sword, spear, axe, hammer, dagger | weapon trader, guild trader | the stance at weapon skill 5 instead of 10 (9) |
| Guild charter | receptionist | guild xp, the contract rules in the help |
| Almanac of rains | village trader | the three-day rain forecast (5) |
| Atlas of markets | caravan trader (world event) | the weekly rushes (13) |
| Salvager's handbook | commissions | Salvaging xp ×1.5 (11) |
| Gardener's calendar | village trader | the moonpetal and everbloom crops (14) |
| Lives of the saints | temple | Piety xp, blessings +10% (3, 17) |
| Hunter's notes on guardians | guild rank B | the guardians' traits in the bestiary (8) |

**Save.** None.

### Done (phase F)

| Book | Source | Effect |
|---|---|---|
| Manual of the riposte, … long reach, … cleave, … shattering blow, … flurry | weapon trader (town), guild rank E, 60% each | the stance at weapon skill 5 (`stance_unlock`), its stance skill's xp ×1.25 |
| Guild charter | the receptionist, on registering (and on the "remember" line) | guild xp of contracts ×1.1, the rules in its text |
| Almanac of rains | village trader (40%) | the rain of the next three days in the weather tooltip |
| Atlas of markets | caravan trader (the "Merchant caravan" world event) | the memory "Market rushes", another region's rush in every trade window, Haggling xp ×1.1 |
| Salvager's handbook | the town smith's first commission gift, with the steel axe | Salvaging xp ×1.5 |
| Gardener's calendar | village trader (40%) | crops grow ×1.1; the flag `has_gardeners_calendar` opens a village trader group of moonpetal (70%) and everbloom (15%) seeds |
| Lives of the saints | the priestess's "saints" line (after "services" or "recognise"), for a donation of `config.saints_book_donation` (1 silver), once per life | blessings ×1.1 longer, Piety xp ×1.5 |
| Hunter's notes on guardians | the guild exam for rank B | the guardians' notes in the bestiary |

- `BookData` takes `effects` (`book_effect_kinds` in items.js: `guild_xp_multiplier`, `blessing_duration_multiplier`,
  `garden_growth_multiplier` multiply; `rain_forecast_days` takes the highest) and `stance_unlock: {skill, level, stance}`.
  `get_book_effect(effect)` combines the effects of the books read, so nothing is saved: books are, and they're kept by a regression.
- Stance manuals: `check_book_stance_unlocks()` (main.js) runs when a book is finished and when a skill levels up (not while loading;
  stances are saved). A manual read before level 5 teaches the stance at 5; one read after it teaches it at once.
- An enemy takes `book_note: {book, text}`, shown in its bestiary tooltip once the book is read (like `memory_note`). The five guardian
  enemies have one; finishing the book redraws their tooltips.
- The calendar's trade group needs a condition: its reward sets a flag, and book rewards are replayed on load (`only_unlocks`
  processes flags), so the flag comes back after a regression with the book.
- The help page has a "Guild and contracts" section.
- Found on the way:
  - Finishing a book threw: `update_displayed_book()` set the reading progress bar, which `end_reading()` had just removed. The
    exception skipped the book's bonuses and rewards, and stopped the game loop until a reload (upstream, since the toolcrafting
    update). The bar is only updated while that book is read now.
  - A textline's money start condition with `remove` was never taken: `canBeStarted()` doesn't remove anything, and a textline's
    `start_conditions` written as `[{...}]` is wrapped once more by the availability, so it wasn't even checked. `start_textline()`
    takes the money now (either form), so the priestess's ritual costs its 30 silver.
- Verifier: book stats and book items match, xp bonuses name skills, effects are known and valid, stance manuals name a skill and a
  stance and come before the skill's milestone, flags exist, and enemy book notes name a book and have a translation.

**Balance pass.**

- Guardians, with a rough model (`max(attack − defense, 5% of attack)` per hit): a hero who kills the zone's base monster in 10 hits
  (attack = its defense + a tenth of its health). "DT" is the damage taken in one fight against the base monster; a group of n takes
  about n(n+1)/2 DT.

  | Guardian | Hits to kill | Damage taken | Worst encounter of the zone | Ratio |
  |---|---|---|---|---|
  | Horned elder (C) | 18 (×1.8) | 8.1 DT | 3 almiraj: 6 DT | 1.3 |
  | Lake matriarch (B) | 20 (×2) | 3.6 DT, and bleeding | 1 frog: 1 DT | 3.6 |
  | Starfall colossus (A), defense 1760 | 125 (×12.5) | 18 DT, and splinters | 3 scarabs: 6 DT | 3.0 |
  | Starfall colossus (A), defense 1500 | 60 (×6) | 8.6 DT | 3 scarabs: 6 DT | 1.4 |
  | The first weaver (S), both phases | 33 (×3.3), then two aeon weavers | about 11.6 DT | 2 aeon weavers: 3 DT | about 3.9 |

  Flat defense makes the colossus a wall for a hero whose attack is just above the scarabs' defense: a fight twelve times as long,
  under splinters. Its defense is 1500 now (×1.36 the scarab's, like its health is ×1.36 the snapping turtle's). The others stay: the
  first weaver is the last fight, and the matriarch is fought from a zone of single frogs.
- Economy: traders sell at their margin (×4 at the village market, ×20 in town, ×6–8 elsewhere), which Haggling and reputation
  can halve at most, while the regional demand is at most ×2 when selling (×1.5 for the weekly rush), so buying in one region to sell
  in another loses money, and so does salvaging bought gear. The one close call is the old woman's remedies during "Grateful slums"
  (margin 1.5): with Haggling and reputation at their highest they cost about 1.29 × their value, against 1.3 for medicine sold in
  the Slums, before saturation, for one week. Not worth a change. Seeds give about what they cost
  (moonpetal seeds 25 for 1–3 moonpetals of 50, ×4 at the trader), more with Herbalism, which is slow money rather than a loop.
- The soul model doesn't change: phases E and F add no monster and change no soul value (the colossus keeps its rank).
  `balance_report()` still gives about 3240 h for an S-class soul.

## Phases

Each phase is one pull request with its tests, docs and changelog.

| Phase | Content | Why this order |
|---|---|---|
| A (done) | 4 (mod), 2 (reputation tiers, Swamp region), 7 (memories), 17 (Patience, Wanderlust; Gluttony existed) | small, no new engine |
| B (done) | the contract engine, 1 (guild, ranks, exams), 12 (commissions), `report_game_event` | the biggest engine, used by two features |
| C (done) | 3 (altar, Piety), 5 (weather condition and content), 6 (three events) | content on existing systems |
| D (done) | 9 (weapon stances), 8 (guardians) | combat; the guardians need guild rank A |
| E (done) | 11 (salvaging), 13 (regional prices), 14 (upgrades and garden) | economy |
| F (done) | 18 (books), a balance pass, the balance model if souls changed | ties everything together |
