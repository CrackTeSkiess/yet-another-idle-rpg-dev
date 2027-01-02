# CLAUDE.md

Guidance for working in this repository. Draft — extend as the codebase is explored further.

## What this is

**Yet Another Idle RPG** — a text-based idle RPG by Miktaew, playable in the browser. This is the
**dev** repository (`miktaew/yet-another-idle-rpg-dev`); the stable one is `miktaew/yet-another-idle-rpg`.
Both are published with GitHub Pages from the `gh-pages` branch; `master` often contains code that isn't
live yet. Current version: `src/game_version.js` (`v0.6`, in development — see `changelog.html`).

Plain vanilla JavaScript (ES modules, ES2022), HTML and CSS. No framework, no runtime dependencies, no
`package.json` committed (it is in `.gitignore`), no test suite, no linter config.

## Running locally

ES modules need an HTTP server (CORS); opening `index.html` from disk won't work.

```bash
python3 -m http.server 8000      # or: npx live-server
# then open http://localhost:8000/
```

`index.html` currently loads `src/main.js` directly (the `dist/bundle.js` script tag is commented
out), so source edits show up after a reload, without a build step.

### Build (optional)

`build.js` bundles `src/main.js` into `dist/bundle.js` (minified, with a sourcemap) using esbuild. It then
rewrites the `?version=` cache-busting query strings for `dist/bundle.js` and `style.css` in
`index.html` to the current game version. The script fails if those strings are missing from
`index.html`, even inside the commented-out tag.

```bash
npm i --no-save esbuild && node build.js
```

`dist/` is committed. It was rebuilt for the v0.6 release (after the hired workers, H4), then again after the affixes (A5), but it goes stale again with every change to
`src/`, so rebuild it before a release (`index.html` loads `src/main.js` meanwhile). esbuild warns about one `??` in `display.js` whose
left side is never null; it is harmless.

### Publishing

GitHub Pages serves the `gh-pages` branch. `master` keeps loading `src/main.js`, for development and the headless tests (they import
`/src/...` modules, which must be the page's own instances). The published version loads the bundle instead, as upstream's releases do:

1. On `master`: rebuild `dist/` (`node build.js`), date the version's entry in `changelog.html`, and check the bundle: serve a copy whose
   `index.html` loads `dist/bundle.js`, start a new game and load a save of the live version (v0.5.5.30 is commit `e335643`), and call
   `Verify_Game_Objects()` after Play (a v0.5.5 save first goes through the hero creation, new in v0.6).
2. Make `gh-pages` that tree with the `dist/bundle.js` script tag active in `index.html` and the `src/main.js` one commented out, and
   push it. The repository's Settings → Pages must deploy from that branch.

Saves live in each site's own localStorage. `is_on_dev()` and `is_on_main()` (main.js) only recognise Miktaew's two addresses, so a fork's
site uses the main save keys and a dummy hit counter.

## Validating changes

There are no automated tests. Validation means running the game in a browser and checking:

- **`Verify_Game_Objects()`** in the browser console. It is the built-in content checker
  (`src/verifier.js`): it checks IDs against their keys, references between items, effects, skills,
  locations, dialogues, recipes, NPCs and traders, stat names, missing translations, and more. Run it
  after any content change.
- **Dev console**: set `enable_dev_mode: true` in `src/config.js` (keep it `false` in commits). This puts
  helpers on `window`: `give({...rewards})`, `add_active_effect(key, minutes)`, `add_money`, `add_xp`,
  `add_skill_xp`, `go_to(location)` (it takes the travel time from a connected location), `set_flag`, `set_speed(n)`, `simulate_combat`, `list_items()`,
  `add_souls(n)`, `set_total_souls(n)`, `give_gems(tier, count)`, `balance_report()`, `bestiary_report()`, `regress()`, `knock_out()` (a defeat in the current combat location), `set_wounds(n)`,
  `magic_balance_report()`, `list_locations()`, `list_dialogues()`, `list_flags()`, `show_data_viewer()`, etc.
  (see `enable_dev_console()` in `src/main.js`).
- Headless check: Playwright and Chromium are available in cloud sessions. Serve the repo, load the page
  and collect `pageerror` and failed requests. That is enough to catch broken imports.

## Layout

```
index.html          main page (UI skeleton; inline handlers call functions exposed on window)
style.css           all styling
help.html           in-game help page
changelog.html      player-facing changelog (collapsible sections per version)
docs/               design notes (materials.md: materials by monster class and their sources; crafting.md: their recipes and stations;
                    zones.md: the class C to S zones added for the last sources; gameplay.md: the plan of the next
                    gameplay improvements; magic.md: the plan of magic, in phases M1 to M8, and what each did (M1 to M7, and M8 in W11);
                    bestiary.md: the plan of the bestiary: sub-tiers, families, traits, spawn tables, knowledge, 45 new creatures, phases B1 to B7;
                    world.md: the plan of a far larger world: regions and the atlas, exploration, ways of travel, the Undercroft,
                    other cradles, 14 new regions, phases W1 to W14, and what each did;
                    workers.md: the plan of hired workers who gather while the hero does something else, phases H1 to H4;
                    affixes.md: the plan of affixes rolled on crafted equipment, more and stronger with rarity, phases A1 to A5;
                    qol.md: the plan of quality-of-life tools (equipment sets, search, comparison, "go there", the item encyclopedia,
                    pinned objectives, keys), a layout for every screen (phones), time away, skill masteries, NPC schedules and the
                    chronicle, phases U1 to U3, T1, Q1 to Q4, G1 to G3)
build.js            esbuild bundling + version string rewrite in index.html
locales/english.js  all translatable text (dialogues, UI, skills, locations, achievements...)
resources/          fonts, images, HackTimer (keeps timers running in background tabs)
src/
  main.js           core: game state, tick loop (update/run), rewards, combat flow, XP,
                    crafting, save/load, options, window.* exports, dev console (~6.4k lines)
  display.js        all DOM rendering/updates (~6.1k lines)
  config.js         tunables (dev mode, tickrate, XP caps, racial/height bonuses...)
  game_version.js   single source of the version string
  translation.js    TranslationManager (lazy-loads locales/<lang>.js; mofu# variants)
  verifier.js       Verify_Game_Objects()
  items.js, enemies.js, active_effects.js, crafting_recipes.js, crafting_component_filling.js,
  quests.js, activities.js, combat_stances.js, conditions.js, rewards.js, delayed_rewards.js,
  trade.js, market_saturation.js, weather.js, game_time.js, pathfinding.js, races.js,
  reputation.js, character_creation.js, particles.js, misc.js, regression.js, balance_model.js, combat_balance.js,
  contracts.js (contract engine), salvage.js (taking equipment apart), properties.js (home upgrades),
  garden.js (garden plots and crops), magic.js (mana, spells, casting state),
                    enemy_traits.js (traits of creatures), bestiary_knowledge.js (knowledge levels from the kill counts),
                    enemy_weaknesses.js (weaknesses of families against weapon types and spell elements),
                    inns.js (rented beds), exploration.js (what was explored, charted discoveries),
                    waystones.js (the attuned waystones), dungeon.js (the descent of the Undercroft, floors' pools),
                    tides.js (the tide table of the coast), stir.js (the Stir of the Underdeep), work.js (effects that help work, M7),
                    workers.js (hired workers, H1 of docs/workers.md), worker_balance.js (their balance model),
                    affixes.js (affixes of crafted equipment, docs/affixes.md)
  data/             content definitions and registries: locations, dialogues, skills, npcs,
                    traders, inventory_templates, interactables, achievements, guilds,
                    storage, character, component_references, soul_upgrades, monster_classes,
                    loop_challenges, memories, omens, world_events, gems, contracts,
                    market_demand, property_upgrades, garden, spells, regions, exploration (discoveries),
                    passages (ships, caravans, wagons on timetables), waystones, dungeon (the Undercroft's strata, relics),
                    origins (where a fresh life can begin), workers (the halls that hire out workers),
                    regions/ (one module per region of the new world: kingsway.js, brinemouth.js, gullhaven.js, saltmarsh.js,
                    stillpeak.js, duneveil.js, scattered_isles.js, frostmarch.js, gloamwood.js, mirefen.js, underdeep.js,
                    cinder_reaches.js, skyreach.js, unwound_lands.js;
                    index.js lists them),
                    bestiary/ (their creatures, one file per region)
  models/           classes: Location types, Person/Hero/NPC, Interactable, Skill, Combat,
                    GameAction/DialogueAction, Achievement, StatHaver, TradeItem, Story
  components/       composable parts: availability, dialogue, inventory, equipment,
                    levelable, trader, bio, notification, guild_member
  ui/               combat_display.js
  mods/             debug_screen.js (DataViewer, imported by main.js), map.js,
                    glassmaking.js (proof-of-concept content mod, not imported; its content is in the core now)
```

## Architecture notes

- **Content is defined as data objects** that are registered in module-level maps keyed by ID:
  `item_templates[...]`, `locations[...]`, `dialogues[...]`, `enemy_templates[...]`,
  `recipes[...]`, `skills[...]`, `effect_templates[...]`. A newer style uses registry classes
  (`NPCRegistry`, `interactableRegistry` with `add/get/getAll`). The registry key must match
  the object's `id`/`name`; the verifier checks this. Objects created outside their core file
  (e.g. in mods) must set `id` explicitly (see `src/mods/glassmaking.js`).
- **Component system**: entities such as NPCs and interactables are built from components. Availability
  (unlocked/locked/finished + display/start conditions) is mixed into class prototypes through
  `fill_availability_methods()` (`src/component_management.js`) for every class listed in
  `availability_havers`. Shared lookup tables (`availabilities`, `talkables`, `levels`, `bios`)
  live in `src/data/component_references.js` and are filled when objects are registered.
- **Conditions** take a context object: call `get_context()` and pass its *result*, not the function
  (`canBeDisplayed(get_context())`). `process_conditions()` ignores keys it doesn't know: they are listed in `condition_keys`
  (`conditions.js`, add a new key there), and the verifier reports any other key, in availabilities and in traders' stock.
- **Rewards** go through `process_rewards({rewards, source_type, source_name, ...})` in `main.js`.
  A single shape covers items, money, XP, unlocks (locations, textlines, activities, actions, recipes),
  flags, and more. Delayed rewards go through `prepare_delayed_rewards` / `tick_delayed_rewards`.
- **Time**: durations in content are in in-game minutes. `config.tickrate` sets ticks per second;
  `set_speed` scales it in dev mode.
- **Text / i18n**: dialogue and UI text is looked up by key in `locales/english.js` through
  `translationManager.getText(key, language)` or `translate(key, params)`. Elements with a
  `data-translation` attribute are filled by `translateUI`. A `mofu#<key>` entry overrides
  `<key>` when "mofu mofu mode" is on. New text keys must be added to the locale file, and the
  verifier reports missing ones.
- **Time conditions**: `season`, `moon_phase` and `day_of_week` take `{yes, not}`, each a string or an array of strings
  (a list of seasons since W9), and `hours` (`{from, to}`, wraps past midnight). Gathering
  resources can carry `conditions` plus a `conditions_text` that is shown in the tooltip.
  `weather: {raining, rained_recently, temperature: {min, max}, sandstorm}` reads `get_context().weather` (`is_raining()`,
  `has_rained_recently()`: today or yesterday, the temperature shown where the hero is, and `is_sandstorm()`); a context without it meets no
  weather condition. Other conditions: `items_by_tag` and `items_by_material_type` (`{key: {count, remove_on_success}}`, all stacks counted
  together; a game action takes the cheapest first, `remove_matching_items()`), and `effect_groups: {active, inactive}` (group tags of
  the active effects, `context.active_effect_groups`). The verifier checks them. Mining and woodcutting have a
  `rain_time_multiplier` (1.2; 1 for other gathering) applied in `getActivityEfficiency()` when `is_hero_in_rain()` (raining, and the
  place isn't `is_under_roof`). `LocationActivity` takes `display_conditions`: `can_work()` checks them, so an activity under way stops
  when they fail. `SafeLocation` takes `start_conditions` (closed: hidden from the connections and pathfinding, but a hero inside can
  still leave, see `fill_connections()`).
- **Item count rewards** (`src/data/item_count_rewards.js`): a one-time reward given the first time the
  hero holds N of an item. It is checked every tick. The ids of claimed rewards are saved, and their
  unlocks are re-applied on load.
- **Habit skills**: `Stubbornness`, `Greed`, `Curiosity`, `Patience` and `Wanderlust` gain XP from behaviour, not from
  training. The hooks are in `kill_player`, `add_money_to_character`, `start_textline`, the gathering tick (1 xp per minute of a
  `GATHERING` activity) and `change_location` (1 xp per minute of travel). Curiosity counts each textline once
  (`picked_textlines`, saved). Patience's coefficient (0.9 at max) multiplies the gathering time in `getActivityEfficiency()`;
  Wanderlust's multiplies every travel time (`global_travel_skills` in `pathfinding.js`). `fill_connections()` recalculates
  the travel skills' cached modifiers, so a level-up applies without a reload. (Gluttony, which grows by eating, is older.)
  `Piety` gains 25 xp per altar offering (50 for a greater one, in `grant_blessing()`); its coefficient (1.5 at max) multiplies
  the duration of blessings.
- **Temple altar** (`docs/gameplay.md` item 3): the interactable `"altar1"` ("the altar") is in the Temple. Interactables have their own
  "Interact with something" menu (`location_choice_divs["interactables"]`). Its dialogue `"altar 1"` has four offerings (coins,
  five healing herbs, a gem, a trophy), shown once the priestess's "services" line set `are_temple_blessings_unlocked` and while no
  blessing is active (`effect_groups: {inactive: "blessing"}`). The reward `blessing: {tier}` calls `grant_blessing()`: the effect of
  the current moon phase from `blessing_effects` (`active_effects.js`, lesser and greater for each phase, `group_tags.blessing` 1 or 2;
  the verifier checks them) for `config.blessing_duration` × the Piety coefficient. `game_stats.altar_offerings` counts offerings in
  all lives (saved, kept by a regression); at `config.devout_offerings`, the achievement "Devout". The memory "Altar offering" shows
  the priestess's "recognise" line in later lives.
- **Reputation tiers** (`src/data/reputation_tiers.js`): `character.reputation` has the regions Village, Slums, Town and Swamp.
  Reputation isn't saved: `load()` rebuilds it by replaying quests, quest tasks and clear rewards, so a new source of reputation
  that isn't replayed must be added back on load. Textlines record theirs in `textline_reputation` (saved), and the outcomes of
  world events are read from `world_event_state.outcomes`. At 100, 300, 600 and 1000, `check_reputation_tiers()` (every tick)
  processes a region's tier rewards once and saves its id in `claimed_reputation_tiers`; `load()` replays their unlocks without
  achievements. Both keys are reset by a regression. A tier can have a `property_discount`: `get_property_price()` (locations.js)
  takes it off the price of properties sold in that region (`get_location_region()`). The verifier checks the tiers.
  The other rewards of the first world's tiers (R1, "Done (R1)" in `docs/gameplay.md`) are content gated by `reputation` conditions: the
  elder's, the craftsman's, the guard's, the suspicious man's and the chief's lines (two books, free training, a stash, "The chief's trial"
  at Swamp 1000), the suspicious trader's hidden stock (Slums 300), calmer slums (600) and the town council's contracts on the guild's board
  (Town 300 and 600, a template's `client`).
- **Guild and contracts** (`src/contracts.js`, data in `src/data/contracts.js`, `docs/gameplay.md` items 1 and 12): a `ContractBoard`
  is a guild's board (`guild_id`, weekly offers) or an NPC's commissions (`npc_id`, `refresh: "commission"`, one offer at a time, the next
  `config.commission_refresh_days` after a hand-in, `config.commission_refused_days` after a refusal, a gift every
  `config.commission_gift_every`). A `ContractTemplate` has a `kind` (`kill`: `target.enemies`, the hero's bestiary kills; `gather` and
  `craft`: `target.item`, counted from `report_game_event`; `deliver`: `target.item` in the inventory at hand-in, optional `min_quality`,
  lowest qualities taken first), a `count` range, a guild `rank`, `conditions`, and `per_unit` money and guild xp or a `value_multiplier`
  (commissions: × the item's value at that quality). Count and rewards are fixed when the offer is drawn. `contract_state` is saved as
  `contracts`; its `reputation` is added back on load (reputation isn't saved). Boards show under "Contracts" at their location
  (`get_location_boards()`, refreshed lazily when the location is drawn; a commission board only once one of its templates fits); `take_contract`, `hand_in_contract`, `abandon_contract` and
  `refuse_commission` are on `window`. The Adventurers' guild: the receptionist's "guild register" action (level 5, 5 silver), ranks
  F to X, guild xp `config.guild_rank_base_xp × xp_scaling^(rank-1)` for the exam to a rank (condition `guild_exam: {guild: rank}`),
  exams are `ChallengeZone`s "Guild exam (E)" … "(X)" whose `repeatable_reward` has `guild_rank`. Rewards take `guilds`, `guild_rank`
  and `guild_xp`. `getGuildRank()` is -1 outside a guild. The guild component is saved as `guild`. A regression resets both;
  `regression_state.highest_guild_ranks` and the memory "Guild exams" (free registration, no xp needed for exams up to that rank) stay.
  The journal's "Guild" tab is `update_displayed_guilds()`. The verifier checks boards, templates and the guild rewards.
- **Titles**: an achievement can have a `title` translation key. `character.selected_title` stores an
  achievement id and is saved. The selector next to the hero's name is filled by
  `update_displayed_character_title()`.
- **Regression** (`src/regression.js`, upgrades in `src/data/soul_upgrades.js`): the hero starts with a
  "Cracked hourglass". Kills by the hero add souls (`soul value × max(floor, 1/(1 + lifetime kills / scale))`,
  plus a first-kill bonus; the soul value comes from the monster class, the other tunables are in `config.js`). Turning the hourglass (`turn_hourglass()`)
  stores the souls and starts the hero over, keeping what `build_regressed_save()` lists: skills, known
  recipes, achievements, stances, books, bestiary, picked textlines, stats and options. It takes two reloads:
  `regress()` puts the save under `"regression pending"`. On startup, a pending regression starts a fresh
  game, and `finish_pending_regression()` merges the kept parts into it, writes the save and reloads. That save
  opens the limbo, where souls buy upgrades. Upgrades are a `soul_upgrades` bonus source on the hero
  (`setSoulUpgradeBonuses`). Saves without `regression` data get the hourglass on load. New saved state
  must be classified as kept or reset there. Material things (money, equipment, the personal chest,
  properties) are reset unless a "Soulbound" upgrade keeps them: its `getBonus(level).keeps` is read by
  `get_kept_material()`, using the upgrades of the save being regressed. They are bought in the limbo, after
  the current regression, so they apply from the next one on. The carried inventory is always lost.
  Death also regresses: `kill_player` gives a wound for each defeat in combat (`wound_state`, saved as
  `wounds`, reset by a regression), and a defeat with `config.max_wounds` wounds calls `die()`. Eight hours of
  uninterrupted sleep in a bed (`add_sleep_time`) heal all wounds. `regression_state.last_end` says whether the
  loop ended by `"hourglass"` or `"death"`. An **anchor** (`regression_state.anchor`, set by `set_anchor_here()`
  while sleeping, paid with stored souls: `anchor_cost_base × level^anchor_cost_exponent`) is a full save
  without its `regression` part. `build_regressed_save()` uses it as the base instead of the fresh game, so a
  regression returns to that moment with the current meta progress. Saves from before anchors (no
  `regression.has_anchors`) get a free anchor at their current state on load (`give_free_anchor()`).
  The souls block shrinks the inventory list through `--soul_div_height` (one line per shown row: souls, wounds, anchors, challenges, lingering souls, nemesis, resonance, omens, foreseen world event).
  Step 3 mechanics: more `keeps` (`pocket`: favourite stacks of the carried inventory, unique items excluded;
  `paths`: the unlocked bit of locations that are neither properties nor `ChallengeZone`s; `level_share`: the hero starts
  at that share of `regression_state.highest_character_level`, written to `levels.person[hero].total_xp`, which is what
  v0.6 loads, and to `character.xp`), and `max_wounds` from upgrades (`get_max_wounds()`; use it, not
  `config.max_wounds`). The first clear of a combat zone in all loops (`regression_state.cleared_zones`) gives
  `config.soul_first_clear_multiplier` × the zone's highest soul value (`register_zone_clear()` in `finish_combat_round`).
  The `hardcore_regression` option makes every defeat in combat a death. Conditions take
  `regression: {loops: {at_least, at_most}, last_end: {yes, not}, soul_class: {at_least, at_most}, has_anchor}`
  (`last_end` is `"hourglass"`, `"death"` or `"none"`); `get_context()` provides the state, and the verifier checks
  the values on every availability.
  Step 4, **loop challenges** (`src/data/loop_challenges.js`): toggled in the limbo (`toggle_challenge()`, only while
  `is_in_limbo`) into `regression_state.active_challenges`, applied when the hero wakes up (`apply_challenge_rules()` in
  `leave_limbo()`: forbidden slots are emptied, sleep ends) and emptied by `close_loop()`. A challenge has `forbidden_slots`
  and/or `rules` (`no_sleep`, `no_trade`, `glass_soul`, `crushing_pressure`), checked with `has_challenge_rule()` in
  `character_equip_item`, `start_sleeping`, `can_trade` (called by `startTrade` in `index.html`), `kill_player`, and
  `get_enemy_soul_pressure()` (use it rather than `get_soul_pressure_gap()` directly). Souls are multiplied by 1 + the sum
  of the active `soul_bonus` (in `get_soul_gain_multiplier()`). Clearing a combat zone (not a story fight) whose class is
  at least the soul class masters the active challenges at that class (`regression_state.challenge_records`: id → class
  index); each class mastered, lower ones included, adds `config.challenge_mastery_soul_bonus` to all souls.
  Step 5, **past lives**: `close_loop()` (called by `regress()` with the level, `game_stats.total_playtime` and
  `game_stats.total_kills`) appends an entry to `regression_state.loop_history` (`{life, end, souls, level, kills, playtime,
  wounds, challenges, soul_class}`; kills and playtime are the loop's own, counted from `loop_start`, which is set at startup
  when missing; `loop_wounds` counts healed wounds too), keeps the last `config.loop_history_size`, and updates `loop_end_counts`
  and `best_loop`. The limbo lists the last `config.loop_history_shown` in a collapsible "Past lives". `total_kills` counts the
  kills that count for the bestiary (it was never incremented before). **Regression achievements** ("Revenant", "Twice-born",
  "Wheel of lives", "Unscathed", "Unbroken glass", "Challenger", "Ascended soul", "Foretold" (step 8), "Fate-changer" (step 11), "Avenger" (step 13), "Resonant soul" (step 14), in `data/achievements.js`, each with a title)
  are earned when their check in `regression_achievement_checks` (`regression.js`) is true: `grant_regression_achievements()`
  runs at startup (so after each regression) and when a challenge is mastered. A new one needs an achievement and a check.
  Step 6, **memories** (`src/data/memories.js`): knowledge kept through regressions, unlike `global_flags`, which belong to
  the world of one loop. `rewards.memories: [id]` calls `remember()` (`regression_state.memories`: id → life it was first
  remembered in), and the condition `regression: {memories: {all, any, none}}` checks them (`get_context()` lists the ids).
  That's how content lets the hero use in a later loop what they learned in an earlier one: the village elder's `"deja vu"`
  textline (shown with the memory "Elder's request", given by `"need to"`) skips his introduction and gives the same rewards.
  The same goes for the old craftsman (`"lessons"`, "Craftsman's lessons"), the village guard (`"drills"`, "Guard's drills"),
  the farm supervisor (`"boars"`, "The boar problem", no strength test) and the swampland chief (`"swampchief remember"`,
  "Tribe customs").
  When a memory is added to a textline, also lock the shortcut from the normal line (`locks_lines`), so it can't be used in
  the same loop. `catch_up_memories()` (startup) remembers what textlines in `picked_textlines` give, for saves that went
  past them before the memory existed. The limbo lists the memories; the verifier checks ids in rewards and conditions.
  Step 7, **lingering souls**: a death (`die()` → `regress({cause: "death", location_id})`, a story fight's parent location
  for a `ChallengeZone`) stores only part of the loop's souls; `config.death_soul_loss` of them become
  `regression_state.lingering_souls` (`{amount, location_id, life}`), also written in that life's history entry. Reaching that
  place in the next life (`check_lingering_souls()` at the end of `change_location()` and in `leave_limbo()`, not in the limbo)
  adds them to the loop's souls (`recover_lingering_souls()`); the next `close_loop()`, by death or hourglass, makes the ones
  not taken back fade (`faded_souls`, shown in the limbo). Turning the hourglass loses nothing. The balance model doesn't
  simulate deaths, so it doesn't account for this.
  Step 8, **omens** (`src/data/omens.js`): `config.omen_count` goals drawn for the next life by `draw_omens()` (in `regress()`, right
  after `close_loop()`), into `regression_state.omens` (`{life, list, rerolls, started}`; none before the first regression). The limbo
  lists them, and each can be rerolled for stored souls (`reroll_omen()`, cost from the last life's souls, doubled for each reroll in
  the same limbo). `start_omens()` runs on waking up. main.js reports events with `report_game_event(event, details)`, which advances
  the omens (`advance_omen_progress`) and then the contracts: `kill`
  (`kill_target`), `clear` (`finish_combat_round`, not story fights), `craft` (next to each `total_crafting_successes`), `gather`,
  `level` (`add_xp_to_character`), `lingering` (`check_lingering_souls`), `wound` (`kill_player`, it makes "Unbroken" fail), `vengeance`
  (`kill_target`, step 13), and
  `close_loop()` reports `end`. A new omen needs an `event`, a `target` or `prepare()`, an `advance()` and texts; `isAvailable(context)`
  limits when it's drawn. Each fulfilled omen adds its `soul_bonus` to `get_omen_soul_multiplier()`, which multiplies the loop's souls
  in `close_loop()` (before the death loss). History entries get `omens` / `omen_total`, and fulfilling them all earns "Foretold".
  Step 9, **several anchors**: the hero keeps up to `get_anchor_slots()` anchors (`config.anchor_slots` + the `anchor_slots` of
  upgrades, "Notched hourglass"). `regression_state.anchor` is the destination of the next regression (null: the awakening) and
  `spare_anchors` holds the others (same format, with a `created` time). `set_anchor()` makes the new one the destination: the old
  destination becomes a spare if there's room, otherwise `get_anchor_to_replace()` goes (the destination, or the oldest spare when
  the destination is the awakening). In the limbo, the hero can wake up elsewhere: `finish_pending_regression()` keeps the save the
  regression was made from under `"regression source"` (`"dev regression source"` on the dev site) until `leave_limbo()` removes it,
  and `change_wake_destination(spare_index | null)` calls `choose_destination()`, puts that save back as a pending regression with the
  limbo's `regression_state` and reloads, so the regression is built again from the other anchor. The save also gets
  `regression_material_upgrades` (the upgrades from before the limbo), which `build_regressed_save()` uses for what Soulbound upgrades
  keep. Spare anchors can be released in the limbo (`release_limbo_anchor()`). The `has_anchor` condition is about the destination.
  Step 10, **world events** (`src/data/world_events.js`): each loop replays the same days, so an event at a fixed in-game date (`start`,
  `duration` in minutes, `location_id`) happens in every loop. Being awake while it lasts, anywhere, outside or at its location
  (`noticed_from`), notices it and gives its memory (`memory`, in `data/memories.js`). In later loops, the souls block then shows the next
  foreseen one (`get_foreseen_world_events()`: remembered, not over, not witnessed in this loop), waking up lists them, and the limbo has a
  "Chronicle" of the known ones (their memories are left out of the memories list), each still to come or not at the destination. Being
  awake at its location witnesses it (`witness_rewards`, once per loop). `check_world_events()` runs every tick, in `change_location()` and
  in `leave_limbo()`, once `run()` has set `has_game_started`. `world_event_state` (`noticed`, `witnessed`) is saved as `world_events` and
  reset by a regression like the rest of the world (an anchor keeps its own). Content depends on an event with the condition
  `world_events: {active, inactive, witnessed, not_witnessed}` (`get_context()` lists the active ones; a list in `active` or `witnessed` needs
  all of them, in `inactive` or `not_witnessed` none: for "any of them", give one entry per event, W12's salamanders; an event's own `conditions` decide
  whether it happens in a loop). Traders take `display_conditions` for that. When an event starts or ends where the hero is, the location
  is redrawn if nothing is shown on top of it. No game time passes in the limbo (`update()` only autosaves there, `tick_autosaves()`), so
  the hero wakes up at the moment the regression goes back to. Current events: "Falling star" (03/04/999 22:00, Village, the "Star shard"
  trinket) and "Merchant caravan" (06/04/999 10:00–20:00, Village, the caravan trader sells steel gear).
  Step 11, **changing fate**: an event can have `outcomes` (`[{id, name, text, conditions, rewards}]`). When it has run its course (it
  leaves the active ones at or after its end, not because its conditions failed), the first outcome whose conditions are met is its
  outcome in this loop (`resolve_world_event_outcome()`, wherever the hero is, asleep or not), saved in `world_event_state.outcomes` (event
  id → outcome id, in the save's `world_events`), and its rewards are processed. A hero who noticed the event reads its text and learns it:
  `learn_world_event_outcome()` keeps `regression_state.event_outcomes` (event id → `{outcome, life}`), and an outcome other than the one
  learned last time counts in `changed_fates` (achievement "Fate-changer"). Witnessing an event that `follows` another teaches the hero how
  that one ended. A consequence is an event with `follows: {event, outcome}`: it only happens in loops where that event ended that way
  (`doesFollow()`), and it isn't foreseen once that event ended otherwise (`canFollow()`). The condition `world_events: {outcomes: {event_id:
  outcome_id | [ids]}}` checks how events ended. Locations take `start_conditions` (BaseLocation, CombatZone), which hide them from the
  connected locations and pathfinding: a combat zone with an event condition sends the hero back to its `parent_location` when the event
  ends (and on load). Being in a combat zone of the event's location counts as being at it (`is_at_world_event_location()`). The chronicle
  and the souls tooltip show the last outcome learned and what a consequence needs. Content: "Wolf raid" (08/04/999 20:00, 6 h, Village):
  clearing "Village outskirts" (only there during the raid) sets `is_wolf_raid_repelled`, so it ends "repelled" (reputation, a thank-you
  from the elder, "Village feast" on 09/04 18:00) rather than "ravaged" ("Ravaged village", 09/04 06:00 for three days: the village
  market is closed). Phase C (`docs/gameplay.md` item 6): "Fever in the slums" (12/04 08:00, 3 days, Slums; the old woman's "fever
  remedies", 10 medicines, set `is_slums_fever_contained`: "contained" gives "Grateful slums", a week in which she sells remedies;
  "spread" gives "Quarantine", 15/04, 2 days, which closes the Slums through their `start_conditions`), "Summer fair" (15/04
  10:00–22:00, Town square: the fair merchant and three contests, location actions with `display_conditions`) and "River flood"
  (20/04 06:00, 2 days, Village; the millers' "reinforce bank" sets `is_riverbank_reinforced`: "held", or "flooded" and "Ruined mill",
  22/04, 5 days, which closes the village fieldwork and the mill's grinding). `check_world_events()` refreshes the pathing when events
  start or end.
  Step 12, **soul imprints**: the "Soul imprint" upgrade gives `imprint_slots` (`get_imprint_slots()`, applies right away). In the limbo,
  `get_limbo_imprint_choices()` reads the save the regression was made from (`read_regression_source()`): the items it wore (keys from
  `get_saved_item_key()`), then the equippable items it carried, unique ones excluded. `imprint_item(key)` takes
  `get_imprint_cost(value)` stored souls (`config.imprint_cost_per_value` × the item's base value, at least `config.imprint_min_cost`),
  adds the key to `regression_state.limbo_imprints` and the item to the inventory. When the destination is changed, `build_regressed_save()`
  adds the imprinted items again, unless the destination already holds them (`does_save_hold_item()`), and an item the destination already
  holds can't be imprinted. `leave_limbo()` and `close_loop()` empty the list. Without the source save (it's removed on waking up), nothing
  can be imprinted.
  Step 13, **nemesis**: `combat.js` passes the enemy that dealt the blow (`fighter.name`, an `enemy_templates` key; none in special
  combats) to `kill_player({killer})`, then `die({killer})` and `regress({killer})`. With a death, `close_loop()` writes it in the history entry
  (`killer`) and makes it `regression_state.nemesis` (`{enemy, life, location_id, times}`; a death by the same kind adds to `times`, another kind
  replaces it, the hourglass keeps it). Until avenged, the hero deals ×(1 + `config.nemesis_damage_bonus`) damage to that kind
  (`get_nemesis_damage_multiplier()` in `combat.js`, also in story fights), and enemies of that kind show ☠ (`get_enemy_name_html()`, the bestiary too).
  The hero's first kill of one (`avenge_nemesis()` in `kill_target`, bestiary kills only) gives `config.nemesis_soul_multiplier` × its soul value
  (× the soul gain multiplier), counts in `vengeances` (achievement "Avenger"), sets `avenged` (the life) on the entry of the life it ended, and
  clears the nemesis. The "Vengeance" omen (event `vengeance`) is only drawn while there's a nemesis (`context.nemesis`). The souls block, the limbo
  intro, the past lives and waking up show it. The dev console's `knock_out(enemy_id)` takes the killer. The balance model doesn't simulate deaths.
  Once `regress()` has saved, `is_regression_under_way` makes later calls to it (and `kill_player`) do nothing until the page reloads, and the
  combat is ended: several enemies striking at once could otherwise end the loop twice (a phantom life in the history).
  Step 14, **resonance**: `regression_state.loop_start.skill_levels` holds the sum of the hero's skill levels per skill category (parent skills left out) when the
  life started (`get_skill_levels_by_category()` in main.js; set at startup when missing, then by `close_loop()`). `close_loop()` (given
  `skill_levels` by `regress()`) writes the levels gained per category in the history entry (`skill_levels`) and its `calling`, the category
  with the most (`get_calling()`). In the limbo, `resonate_with_life(life)` (`resonate_with_past_life()` in main.js, which asks to confirm)
  takes `get_resonance_cost()` stored souls (`config.resonance_cost_share` of the souls that life stored, at least `config.resonance_min_cost`)
  and sets `regression_state.resonance` (`{life, category, bonus}`, bonus = `config.resonance_bonus_per_level` per level gained in the calling,
  up to `config.resonance_max_bonus`): `get_upgrade_bonuses()` adds a `category_<calling>` xp multiplier while it's set, so for the whole
  next life. One per limbo, and each past life once (`resonated` on its entry; `get_resonance_obstacle()` says why not). `close_loop()` writes
  it in the entry (`resonance`) and clears it. `resonated_callings` counts the callings resonated with ("Resonant soul" at
  `config.resonance_achievement_callings`). The limbo's "Resonance" section lists the lives with a calling; past lives, the souls block and
  waking up show it. Lives from before resonance have no calling.
- **Monster classes and long-term balance** (`src/data/monster_classes.js`): classes F, E, D, C, B, A, S come from the
  enemy `rank`. Each class has three **sub-tiers** (`docs/bestiary.md`, B1): ranks 1–3 are F−, F and F+, 4–6 E, 7–9 D, 10–12 C,
  13–15 B, 16–18 A, 19–21 S (`get_monster_subtier()`, `get_monster_class_label()`: "C+"; the verifier requires a whole number from 1 to
  `max_monster_rank`, 21). Zone guardians are the + of their class, story and exam opponents the middle one. Each class has a
  `soul_value` (souls per kill at its lower sub-tier; each sub-tier above takes a third of the geometric step to the next class's,
  the S ones ×`config.soul_value_rank_multiplier`, see `get_soul_value()`) and a `soul_threshold`: the hero's **soul class** comes from
  `regression_state.total_souls` (spending doesn't lower it). **Soul pressure**: in combat zones (not `ChallengeZone`
  story fights), `get_next_enemies()` multiplies the stats of an enemy whose class is above both the soul class and
  `config.soul_pressure_free_class` (C) by `config.soul_pressure_multipliers`, once per class of difference (one more, and
  without the free class, with the "Crushing pressure" challenge), and sets
  `enemy.soul_pressure` (shown as ▲ next to the class badge). Soul upgrades can have `base_max_level` + `levels_per_class`
  (max level grows with the soul class, `getMaxLevel()`) and a `required_class`. **Attributes** are soul upgrades with
  `category: "attribute"` (`soul_attributes` in `soul_upgrades.js`): a flat bonus to one basic stat per level, `max_level:
  Infinity`, cost ×1.15 per level, listed in their own compact section of the limbo with "+1" and "Max"
  (`buy_soul_upgrade(id, {max: true})`). The tunables are set with a rough model,
  `src/balance_model.js` (`balance_report(assumptions)` in the dev console, also runs in node with an enemy list): with the
  default assumptions (60 h loops, 40 kills/h at the frontier, two omens of +5% fulfilled per loop (`omen_soul_bonus`), no loop
  challenges) an S-class soul takes about 3200 h (3600 h without omens) and the first S kill about 550 h; with loop challenges
  (`challenge_soul_bonus`, `challenge_ramp_penalty`, `mastered_challenges`) about 1900–2400 h. The model buys the cheapest upgrade first, so it spreads souls over the attributes. The model doesn't simulate combat: re-run it and check its assumptions after changing souls,
  thresholds, upgrades or challenges. Soul decay is counted per monster kind, so new monsters of a class make that class faster:
  re-run the model after adding monsters too (the S threshold went from 15M to 18M when the Hollow of ages added three S monsters, and
  B, A and S went to 320k, 2.5M and 23.5M with the sub-tiers, which raised the souls of most monsters, then to 450k, 3.5M and 26M with
  B5's twelve B and A creatures, and S to 34.5M with B6's eight S creatures, then A and S to 3.9M and 36M with the Undercroft's ten
  denizens, and S to 36.5M with W6's nineteen F, E and C creatures, then B, A and S to 520k, 4.4M and 38M with W7's thirteen C and B
  creatures, then A and S to 5M and 40.5M with W8's fourteen B and A creatures, then B, A and S to 540k, 5.8M and 43.5M with W9's fourteen B and A
  creatures, then to 580k, 6.6M and 46.5M with W10's seventeen B and A creatures, then A and S to 7.2M and 52.5M with W11's fourteen B to S creatures, then to 8M and 57.5M with W12's eleven A and S creatures, then S to 63.5M with W13's eleven A and S creatures, then to 71M with W14's ten S creatures).
  **Families** (`enemy_families` in `enemies.js`: beast, bird, reptile, insect, aquatic, fabled, dragon, human, eldritch, construct,
  spirit, undead): `Enemy.family`, required on bestiary enemies (the verifier checks it), shown in the bestiary tooltip. The bestiary
  list is grouped by class: `refresh_bestiary_layout()` sorts the entries by rank and rebuilds the `.bestiary_class_header`s
  ("Class C — 7 of 12 known, 1 mastered", out of the bestiary templates of that class) and the family counts on top.
  **Spawn tables** (B2): a `CombatZone`'s `enemies_list` entries are ids or `{enemy, weight, conditions, conditions_text}`, its
  `enemy_groups_list` entries `{enemies, weight, conditions}`; the zone keeps them in `enemy_spawns`, and `enemies_list` is an accessor
  (ids when read, a new table when assigned: to put a table back, save and restore `enemy_spawns`, or the conditions are lost). A creature
  can have several entries in a zone (B4: the kelpie in the rain, and at night). `get_next_enemies({context})` draws by weight among the entries whose conditions hold (time,
  weather, world events, regression, flags; the verifier checks the keys and that each zone keeps an unconditional entry);
  `set_new_combat()` passes `get_context()`. `get_farmable_enemy_ids()` leaves out what only comes out at times (the unicorn, full moon
  nights on the Gentle mountain slope): the combat model and the omens use it. **Traits** (`src/enemy_traits.js`, `Enemy.traits`): pack,
  flying, shell, regenerates, enrages, venomous (a name for its `on_hit`), drains, ambush, rises again, heads (one more blow per quarter of
  health lost, `get_extra_heads()`), unnatural, illusory (W10: a share of the hero's blows strike a reflection and do nothing, less with Strength of
  mind, `get_illusion_miss_chance()`; spells and the blows of a wand or a staff never do); `Combat` applies them
  (`setAttackLoop()`, `doAttackLoop()`, `doCombatAction()`; unnatural through the hero's `enemy_traits` stat source,
  `updateUnnaturalPresence()`). `trait_conditions: {trait_id: conditions}` (spawn keys) makes a trait conditional: `get_next_enemies()`
  keeps it only when they hold with the context (the stag enrages in autumn). A shell gives ×1.5 defense against blows but not a hammer's nor magic, so the shelled creatures carry
  two thirds of their old defense and an explicit magic resistance. **Knowledge** (`src/bestiary_knowledge.js`): levels from
  `enemy_killcount` (encountered 1, observed 10, studied 50, mastered 200; nothing saved); studied and mastered give damage bonuses next to
  the nemesis multiplier. The bestiary shows the level (◆ marks), and from observed the `habits` line, the traits explained and when the
  creature comes out (`describe_spawn_conditions()`; `get_enemy_habitats()` makes one habitat of a creature's entries in a zone: "in the
  rain or at night", "more in winter"); a creature never killed of a zone the hero can reach (linked to where the hero is
  through open places, `get_reachable_location_ids()`) shows as "???" (`update_bestiary_unknown_entries()`, on startup and on unlocks).
  Combat zones' tooltips list their known creatures (`get_zone_creatures_html()`). **Weaknesses** (B7, `src/enemy_weaknesses.js`): each family
  (`family_weaknesses`) is weak to two kinds of damage and resists one or two; the kinds are the weapon types of physical blows (sword, spear,
  axe, hammer, dagger; a wand's or a staff's blows have none) and the elements of spells (`Spell.element`: fire, frost, lightning). An enemy's
  `weaknesses` lists only where it differs (`"neutral"` removes one). `Combat.doCombatAction()` multiplies the hero's hits by
  `config.weakness_damage_multiplier` or `config.resistance_damage_multiplier` (story fights too), and fire stops a regenerating creature's
  healing for `enemy_traits.regenerates.fire_stop_actions` of its actions (`seared_actions`). Mastering one creature teaches its family's
  weaknesses (`get_weakness_knowledge()`): the others of the family show them, unless they differ. The combat model counts them for the sword
  and the spells, and its goal `weakness_spread` keeps each kind's mean over a class between 0.85 and 1.2: re-run it after changing the table,
  a family or an element. The combat model counts shell, regeneration, rising
  again (`get_blow_defense()`, `get_effective_health()`) and illusions (for the sword's blows, with the build's share of Strength of mind). **Stat bands** (B3): `monster_stat_bands` in `monster_classes.js` gives each rank
  a health, attack and defense range (`docs/bestiary.md`); `get_stat_band_issues()` checks a creature, and `bestiary_report()` (dev console,
  `build_bestiary_report()`) lists the creatures of each sub-tier, which can be farmed and which are outside their band. Keep new creatures
  inside their band, then re-run `magic_balance_report()`: the class medians of defense and health move with each creature (B3's E
  creatures were tuned to keep them). B3 content: 16 F and E creatures in the older zones and in "Bandit camp" (Forest road, after 2 clears
  of the Deep forest), "Town sewers" (Slums) and "Rocky ledge" (Mountain path); the "Snakebite remedy" (holding 5 viper venoms teaches it).
  B4 content: 9 D and C creatures in the Forest clearing, Gang hideout, Riverbank shore and Alpine meadow, and "Canyon ledges" (Carya Canyon,
  opened by the Precarious tree bridge's `first_reward`, replayed on load); the C creatures keep the class's median defense at 40.
  B5 content: 12 B and A creatures in the Bears' den, Bramble path, Water's edge (the lake serpent, in the rain) and Crater floor (star wisps,
  at night), and four zones: "High pass" and "Eyrie" (Mountain camp, 3 clears of the Alpine meadow, then of the High pass), "Writhing
  depths" (Nearby cave, 3 clears of the Writhing tunnel) and "Sunken grove" (Swampland tribe, the Swamp reputation tier 600). Their healing
  potions (Troll-blood draught, Dragonblood tonic) let the combat model check healing from E to A; a `UsableItem` with `cleanses` (the
  Unicorn draught) removes the `debuff` effects when used, like the Purge spell.
  B6 content: 8 S creatures in the Miasma meadow and Giants' boneyard (at night), Nightmane pasture and Silken galleries, and three zones:
  "Crater heart" (Starfall crater, 3 clears of the Crater floor), "Drowned hollow" (Hollow of ages, 2 clears of the Silken galleries, the
  hydra) and "Wyrm's roost" (Mountain camp, 3 clears of the Eyrie, and guild rank A through `start_conditions`); the "Phoenix draught" (holding
  3 phoenix ash), so healing is checked from E to S. Every class holds 12 creatures (13 or 14 with the Undercroft's denizens, W4), and the verifier wants `config.bestiary_min_per_class`
  (10) farmable ones per class (non-guardian bestiary creatures of an unconditional entry of a non-challenge combat zone). Bestiary
  achievements ("Naturalist" F–D, "Monster hunter" C–A, "Slayer of ages" S: every creature killed in any life; "Bestiarist": 50 kinds
  studied) are `bestiary_achievements` in `bestiary_knowledge.js`, granted by `grant_bestiary_achievements()` (startup, a kind's first
  kill and its 50th). The kill event's `first_kill` (no kill of that kind before) drives the omen "First sight", drawn with
  `unknown_enemies`. The guild has kill contracts for the new creatures and bounties (weight 0.3) on the rare ones. Two books ("Field guide
  to lesser beasts", sold by the antiquarian of the Antique store; "Bestiary of the far wilds", the mages' library for adepts) carry the
  `book_note`s of twelve rare creatures, also shown on their "???" entries.
- **Gems** (`src/data/gems.js`): six types (ruby, emerald, topaz, sapphire, diamond, amethyst) in seven tiers that match the monster
  classes (Cracked F … Aeonic S); `gem_list` maps each id (`"Cracked ruby"`) to `{type_id, tier_index}`, and `add_gems()` in items.js
  makes their templates (class `Gem`, item_type `"GEM"`, tag `gem`; value ×`config.gem_fuse_count` per tier). An `Equippable` has
  `gems` (ids, kept sorted by `sort_gems()` so that the same gems give the same key), `getSocketCount(quality)` (from the rarity,
  `config.gem_sockets_by_rarity`; amulets and rings `config.gem_jewelry_sockets`; artifacts and tools none) and `getGemStats()`,
  kept apart from `getStats()` (Artifact, Amulet and Ring override that one). A gem's bonus depends on the kind of socket
  (`get_socket_category()`: weapon, armor (head, torso, arms, legs, feet, cape), shield, jewelry): `effects[category]` is
  `{stat: {flat}}` or `{stat: {bonus}}` (0.02: +2%) at the first tier, ×`config.gem_tier_multiplier` per tier; a type without
  an effect for a category can't go there. `Person.addAllEquipmentBonus()` sums the gems of all worn items, bonuses too, into
  the `gems` stat source. Gems are part of the item: the inventory key gets `gems` (only when there are some, so other keys
  don't change), `getItemFromKey()` passes them on, the value includes them, the equipment load and the v0.6 inventory load
  pass them to `getItem()`, and `get_saved_item_key()` (regression.js) adds them; no migration is needed. `socket_gem({gem_key,
  item_key | equip_slot, socket_index})` (main.js) builds a new item from the key with the gem (a worn item is replaced by a new
  instance, as it may be the item of an inventory stack), moves the favourite, uses up the gem and asks before destroying one
  already in that socket; `fuse_gems(gem_key, times)` turns `config.gem_fuse_count` gems into one of the next tier. Kills by the
  hero (not special combats) drop a random gem of the enemy's class with `config.gem_drop_chance` (`roll_gem_drop()`, called in
  combat.js next to `get_loot()`). In the inventory, gems have [socket] (a menu of the worn and carried items that can hold it,
  `create_gem_socket_menu()` in display.js) and [fuse]; items show their sockets (◆ a gem, ◇ empty) and list them in the tooltip.
  The verifier checks the types, stats, tiers (as many as monster classes) and the gem config.
- **Affixes** (`src/affixes.js`, families in `src/data/affixes.js`, plan and "Done (A1)" in `docs/affixes.md`): crafted weapons, armor,
  clothing, shields and capes roll extra effects, as many as their rarity gives (`config.affix_counts_by_rarity`: 0 up to common, 1
  uncommon, 2 rare, 3 epic and legendary, 4 mythical, plus `config.major_affixes_by_rarity`). Tools, jewelry, artifacts and components
  have none (`get_affix_slot()`). An `Equippable` keeps `affixes` (`[[family_id, roll], ...]`, sorted by id, `normalize_affixes()`): a
  roll from 0 to 1, not a value, so a change of the numbers applies to items already made. The key gets `affixes` only when there are
  some (like gems), `getItemFromKey()` passes them on, the load passes them in every equipment branch, and `get_saved_item_key()` adds
  them. `get_affix_value()` is the family's `range` at the roll, grown with the item's tier (`get_affix_tier()`: `getItemTier()`, or a
  cape's `item_tier`) and × the rarity multiplier (its square root for `rarity_scaling: "sqrt"`). `getAffixEffects()` (cached in a
  private field, not saved) is summed over the worn items into the `affixes` stat source (`Person.addAllEquipmentBonus()`), percents
  additively. `getName()` stays the item's name (some items' id is their name), `getDisplayName()` adds the best prefix and suffix: use
  it wherever a player reads an item's name. Crafting rolls them per item in `get_crafted_item_entries()` (main.js), for both branches
  that make equipment. A family needs a `name` (plain text in the data, like item names), valid slots, a stat of `stat_names` or a skill, and the verifier checks that
  every slot of every tier has enough groups for a mythical item. A2 ("Done (A2)"): 48 families; a family takes `weapon_types` (a weapon's own
  skill), `work: activity_id` (gathering time, summed over the worn items by `get_equipment_work_multipliers()` and passed to work.js as
  `equipment_work`, so `getActivityEfficiency()` counts it) or `flag` (water breathing, fey sight, ash ward, gale footing: no number, rare, from the
  tier of their region). `affix_themes` (`{family_id: weight multiplier}`) steer the draw: `affix_themes_by_group` per material group and a
  material's own, put on its components by `fill_components()`, and a cape's or a piece of clothing's in its template; the crafting preview lists
  the likeliest (`get_likely_affixes()`). A3 ("Done (A3)"): **majors** (`kind: "major"`, `major` of `major_effects`, one on legendary and
  mythical items): edges, banes, leech, thorns, second wind (in `Combat.doCombatAction()`), soul hunger (`get_soul_gain_multiplier()`), gem finder
  (`roll_gem_drop()`), tireless (`use_stamina()`) and wayfarer (`get_global_travel_modifier()`). They read `get_worn_major(key)` (the hero's, set by
  `Person.addAllEquipmentBonus()` through `set_worn_majors()`, capped by `config.major_affix_caps`). An enemy that falls to the hero goes through
  `Combat.defeatEnemy()`, thorns too. **Penalties**: `scale_multiplier_by_rarity()` (items.js) caps a
  multiplier below 1 at 1 (it used to turn into a bonus at high rarity), except a weapon's own attack speed. A4 ("Done (A4)"): **essences** (`affix_essences`, one per tier, tag
  `essence`) come from salvaging affixed items (one per affix, two per major); `begin_reforge(item_key, affix_id)` / `finish_reforge(item_key,
  index | -1)` (main.js, carried items, at a station of the item's tier) reroll one affix per item into seeded offers (`get_reforge_offers()`). The
  reforged affix carries its state in the key, `[id, roll, reforges, pending]` (`get_reforge_state()`). The skill "Enchanting" raises the offers'
  lowest roll and adds a third at 20. A5 ("Done (A5)"): the affix model, `src/affix_balance.js` (pure; `affix_balance_report(assumptions)` in the dev
  console, data from `get_affix_balance_data()`): a sword user at the combat model's frontier of each class, with a set of the class's tier, against
  a calibrated threat; goals: an epic set at mean rolls +15–25%, a mythical one at perfect rolls (families as they come) at most +60%, the best
  families under a class's step, a flat defense affix under its part's defense, perfecting an S affix 40+ essences. Each combat family adds about
  the same (≈1% on an epic item), so values are small; attributes are percents on a few slots; a family can take its own `tier_growth` (Rending 1.9);
  leech heals a share of the max health per blow. Re-run the model after changing a range, a slot, a growth, a major's cap or the combat model.
- **Materials by class** (`docs/materials.md`): one material tier per monster class (F = 1 … S = 7), the `tier` of the material's
  entry in `material_properties` (`src/crafting_component_filling.js`). `crafting_component_manager.fill_components()` generates
  the components of each entry (named from the key, or `name`, unless `custom_names` says otherwise) but never recipes. The new
  materials (class D to S) are items in `items.js` (raw ones in the lootable and gatherable sections, processed ones after the
  processed bones) with `material_properties` entries of tier 3 to 7 (recipes: see "Crafting by class"). Generic recipes that take a
  `material_type` (charcoal from any `raw wood`, sinew from any `raw meat`, a hook from any `metal`) use the cheapest
  matching item, so they accept the new ones too. Sources: enemy `loot_list`s (direwolves, crabs, bandersnatch, alligator,
  snapping turtle, catoblepas, almiraj, and the monsters of the zones below) and gathering resources (Forest road, Carya
  Canyon, Forest lake, Swampland tribe, Motherwood, whose woodcutting is unlocked by clearing the Primeval forest).
- **Zones of class C to S** (`docs/zones.md`): "Alpine meadow" (almiraj, C, Mountain camp, after 2 clears of the Gentle mountain
  slope); "Starfall crater" (a hub off the Motherwood, after 2 clears of the Bramble path) with "Crater floor" (Starmetal scarab,
  A), whose clear unlocks mining of meteoric iron ore; "Hollow of ages" (a hub off the Motherwood, after 3 clears of the Miasma
  meadow) with "Giants' boneyard" (Bone gnawer, S; its clear unlocks digging ancient bones, 2 clears unlock the next two),
  "Nightmane pasture" (Nightmane, S, rank 20) and "Silken galleries" (Aeon weaver, S, rank 20; its clear unlocks mining aeonite
  ore and aeon crystals, and the "search the hollow" action, Forging 40–55, which finds the "Timeless forge", the tier 7 station).
  Unlocks go through `rewards_with_clear_requirement` (replayed on load) and `repeatable_reward`, so older saves get them.
- **Zone guardians** (`docs/gameplay.md` item 8): one `ChallengeZone` per class from C up, opened by 5 clears of the class's zone
  (`rewards_with_clear_requirement`): "Fight the horned elder" (C, Mountain camp, Alpine meadow), "Fight the lake matriarch" (B, Forest
  lake, Water's edge), "Fight the starfall colossus" (A, Starfall crater, Crater floor) and "Fight the first weaver" (S, Hollow of ages,
  Silken galleries). The A and S fights also need guild rank A (`start_conditions: {guild_ranks: {Adventurer: 5}}`). Their enemies have
  the tag `guardian`. A won challenge locks itself (`is_locked`), so the replayed unlock doesn't reopen it: one fight per loop, until a
  regression resets the world. Put a challenge's xp in `first_reward`: a challenge always takes the first-clear branch of
  `get_location_rewards()`, so the xp of its `repeatable_reward` is never given (the older story fights lose theirs). The rewards are
  a unique trophy (an `Artifact` without the `trophy` tag, so the altar doesn't take it), an achievement with a title, and for S the
  memory "The first weaver". A `CombatZone` takes `first_clear_soul_multiplier` (guardians: `config.guardian_soul_multiplier`, 100,
  instead of `config.soul_first_clear_multiplier`), passed to `register_zone_clear()`. The first weaver has two groups in order; with
  `resets_progress_on_leave`, leaving between them starts the fight over (`change_location()`). An enemy takes `memory_note: {memory,
  text}`, shown in its bestiary tooltip once the memory is remembered (giving a memory refreshes those tooltips). `balance_report()`
  leaves the guardians out. "Bleeding" (the matriarch) and "Starmetal splinters" (hitting the colossus) only hit the hero.
- **Weapon stances** (`docs/gameplay.md` item 9): a `Stance` takes `required_weapons` (`weapon_types` in `combat_stances.js`). Riposte
  (sword), Long reach (spear), Cleave (axe), Shattering blow (hammer) and Flurry (dagger) are unlocked by the milestone 10 of their weapon
  skill (`unlocks: {stances: [id]}`, given through `process_rewards`). Read the stance a fight uses with `get_active_stance()` (main.js):
  it falls back to the normal stance when the weapon doesn't allow the current one. `check_stance_weapon()` (every tick, and on
  equipping or taking off an item) sends a chosen stance the weapon no longer allows back to the normal stance; `change_stance()`
  refuses one, except on load (`skip_weapon_check`, the equipment is loaded after the stance). The list greys such stances out.
- **Crafting by class** (`docs/crafting.md`): processing recipes of the class C to S materials share a level range per class
  (C 20–30, B 28–38, A 36–46, S 44–56), start locked and are unlocked by skill milestones (`milestones` in `skills.js`, replayed
  on every load), item count rewards (e.g. holding 10 Gold ore) or a location reward (Processed ironwood, Primeval forest). Component
  rows are inline in the existing component recipes (component recipes are unlocked, the material is the gate); plates are forged
  straight from ingots (3 × the chainmail count). The verifier checks that each row's material is unique in its recipe, that the
  result can be built by `getResult()`, and that all results are one kind of component matching the recipe's `component_type`.
  `crafting_recipes.equipment["Ring"]` makes rings (`ComponentRecipe.getResult()` builds a `Ring`, which keeps an `item_tier`).
  A `UsableItem` with `heals_wounds` closes wounds when used (`heal_wounds()` in regression.js, called by `use_item()`), even if its
  effect is still active (Everbloom elixir). Stations: Artisans' quarter (tier 3, open), "Townhouse workshop" (tier 4, a property
  sold at the Townhouse), "Overgrown workshop" in the Motherwood (tier 5–6, "search ruins" action, unlocked by clearing the Primeval
  forest), "Timeless forge" in the Hollow of ages (tier 7, see "Zones of class C to S"). Older materials were re-tiered to their monster class (bear leather 5, alligator, snakeskin, turtleshell and gryphonfeather
  6), and chainmails are worth 0.75 × their two ingots. `update_item_recipe_visibility()` adds recipes unlocked since the last
  display (e.g. by a milestone reached while crafting) instead of throwing. Values: crafted items are worth about 1.2–1.5 × their
  ingredients (up to 3 × for the rarest: wound-closing elixir, pendants without quality), and the third healing tier gives 1.5 to 1.8 × the
  second; an effect meant to win over a weaker one of the same kind needs a strictly higher `group_tags` value (an equal one
  replaces it). See "Balance" in `docs/crafting.md`.
- **Properties**: a `SafeLocation` with `property: new LocationProperty({price, sold_at, sale_description})`
  (`src/models/location.js`) is a home the hero can buy. It starts locked and usually has a `LocationHousing`,
  and it is connected both ways to another location, like the Shack. Unowned properties are listed under
  "Buy a property" at the `sold_at` location (`get_properties_for_sale()` in `src/data/locations.js`).
  `buy_property()` in `main.js` takes the money and calls `unlock_location()`. Owning a property just means
  the location is unlocked, so it is saved with the other location availabilities and needs no save key of
  its own. A regression resets it with the rest of the world, unless "Soulbound deeds" is bound. A kept
  property can be cut off until the way to it is unlocked again, so fast travel only lists targets with a
  finite travel time (`is_fast_travel_target()` in `display.js`). Its bed is a fast travel target, and its chest
  is the global `player_storage` (saved as `inventories.storage.player`). The verifier checks `sold_at`, the price, the connections, and that the
  property has a bed or a crafting station. Current ones are "Slum hovel" (Slums, 8S), "Townhouse"
  (Artisans' quarter, 40S, with a kitchen) and "Townhouse workshop" (Townhouse, 50S, a tier 4 crafting station, no bed).
  **Upgrades** (`docs/gameplay.md` item 14): `LocationProperty.upgrades` lists ids of `property_upgrades`
  (`src/data/property_upgrades.js`: price, `materials` as `{item_id | material_type, count}`, `effects`: `sleep_multiplier`,
  `wound_healing_minutes`, `warm_sleep`, `crafting_tiers`). `src/properties.js` keeps `property_upgrade_state` (saved as
  `property_upgrades`; older saves: none) and applies `crafting_tiers` to the home's station when an upgrade is bought or loaded
  (the page reloads on each regression, so they're never added twice). Read the other effects with
  `get_property_upgrade_effects(location_id)` (sleeping in `update()`, the cold status). "Improve your home" in an owned home
  calls `buy_property_upgrade(id)`. `build_regressed_save()` keeps the upgrades of the homes "Soulbound deeds" keeps.
- **Garden** (`src/garden.js`, data in `src/data/garden.js`, `docs/gameplay.md` item 14): `gardens` (Townhouse once owned, Village
  from reputation 300) have `config.garden_plots` plots; `crops` are planted from items with the `seed` tag (sold by the village
  trader, gathered with herbalism). `garden_state` (saved as `garden`, emptied by a regression, even with the deeds) is grown by
  `tick_garden(minutes)`, called from `update_timer()`: growth only in the crop's `seasons`, `needs_full_moon` waits for one to
  sprout, a ripe crop wilts after `config.garden_wilt_days` unless `never_wilts`. Herbalism speeds growth and raises the yield, and so
  does the "Gardener's calendar" (book), whose flag `has_gardeners_calendar` makes the village trader sell the rarer seeds.
  "Tend the garden" (`update_displayed_garden()`) calls `plant_seed`, `harvest_garden_plot` and `dig_up_garden_plot`.
- **Books** (`book_stats` and the "//books" items in `src/items.js`, `docs/gameplay.md` item 18): a `BookData` has a reading time,
  literacy xp, `bonuses` (xp multipliers, stats), `rewards` (processed when finished, and again with `only_unlocks` on every load, so
  flags and memories come back after a regression; books are kept by one), `effects` (`book_effect_kinds`: guild xp of contracts,
  blessing duration, garden growth, the rain forecast; read them with `get_book_effect(effect)`, nothing to save) and `stance_unlock:
  {skill, level, stance}` (stance manuals: `check_book_stance_unlocks()` when a book is finished or a skill levels up). An enemy takes
  `book_note: {book, text}`, shown in the bestiary once the book is read (`is_book_read()`). The verifier checks them.
- **Salvaging** (`src/salvage.js`, `docs/gameplay.md` item 11): `get_salvage_sources()` indexes what equipment is made of from the
  component, componentless and tool recipes. `salvage_item(key, {all})` (main.js; [salvage] on unworn equipment, shift+click for
  every unfavourite stack of that name) gives back the components at a quality share from the "Salvaging" skill
  (`config.salvage_quality_min` to `_max`), or half of the materials of an item without components, and the gems. Unique items,
  artifacts, favourites and items without a known recipe can't be taken apart.
- **Regional prices** (`src/data/market_demand.js`, `docs/gameplay.md` item 13): `get_market_demand({item, region, is_selling})`
  multiplies the matching rules of the region (by tag or `material_type`), of the season and of the weekly rush
  (`get_market_rush(week)`, a hash of the week's number, so the same in every loop). `Item.getValue({region, is_selling})` and
  `getValueOfMultiple()` apply it; buying prices (`is_selling: false`, the trader's items) move half as much. Pass `is_selling`
  wherever a trader's price is shown. The memory "Market rushes" (given by the "Atlas of markets") lists the next rushes in the limbo's
  chronicle and shows another region's rush in the trade window.
- **Magic** (`src/magic.js`, spells in `src/data/spells.js`, plan and "Done (M1)" to "Done (M5)" in `docs/magic.md`): `magic_state` (`awakened`,
  `known_spells`, `loadout`, `keep_up`, `recasts`) is saved as `magic`, the mana as `character.mana_to_full`; a regression keeps `magic` and
  fills the mana. An awakened hero gets the stat source `magic` (`Hero.addMagicBonus()`, from `get_magic_stat_bonus()`); `update()`
  regenerates mana (`get_mana_regeneration()`: ×6 meditating, ×2 in `config.mana_rich_locations`, ×3 asleep), ticks `recasts` and calls
  `keep_up_spells()`. The mana bar is hidden until the awakening. In combat, `Combat.doAttackLoop` casts `pick_combat_spell()` (the first
  spell of the first `get_spell_slots()` of the loadout that is off cooldown, affordable, whose `required` conditions hold and whose
  `cast_condition` holds) instead of the hero's attack, through `doSpellAction()` → `doCombatAction({spell})` (`damage_type: "magic"`, never
  evaded or blocked; `target_count` last opponents standing, or `all_targets`) and `resolve_spell_cast()` (main.js: mana, heal, effect,
  `cleanse` of `debuff` effects, `heals_wounds`, xp, the `cast` event, cooldown, or the `recast_minutes` wait of a utility spell).
  `cast_spell(id)` casts a utility spell. `takeDamage({damage_type})` uses `magic_resistance` for magic; an enemy without its own gets
  `config.enemy_magic_resistance_share` × its defense (also after the stat variation and soul pressure in `get_next_enemies()`). Spell
  damage is `get_spell_damage()`: `magic / 10 × get_focus_power() × the school coefficient × power × the damage modifiers met`
  (`damage.modifiers: [{conditions, multiplier, text}]`, e.g. weather). magic.js reads conditions through `set_magic_context_provider()`
  (main.js passes `get_context`). Skills: "Spellcasting" (parent, category "Magic") with Elementalism, Mending, Warding, Chronomancy,
  and "Mana control"; school milestones teach spells (`unlocks: {spells}`). Rewards `awaken: true` and `spells: [id]`; condition
  `magic: {awakened, knows_spells, lacks_spells}` (`context.magic`). The priestess's "fate 3" or the receptionist's "mages" line (rank E) opens the
  "Mages guild"; its magus ("magus" dialogue) awakens the hero after the location action "sit in the circle" (Meditation 5) for
  `config.awakening_fee`, recognises one awakened in an earlier life ("recognise"), or skips the circle for one whose fate was read
  (memory "Fate reading", "remember"; the Town square action "find the grey tower" opens the guild then). The Mages' guild has exams
  ("Mages' exam (Apprentice)" … "(Archmagus)", opened by the magus's "exam <rank>" lines), `exam_memory` "Mages' trials" (a guild's
  `exam_memory` is what `get_guild_exam_rank()` reads), `spell_slot_ranks`, a contract board whose kill contracts count kills by spell
  (`target.by_spell`, `kill_target({by_spell})`), and a library (the "mages' librarian", grimoires by rank). The "Arcana" omen counts
  casts. The spells are in the "Magic" tab next to the stances (`update_displayed_spells()`; `update_displayed_spell_recasts()` updates
  the countdown of a recast). M3, equipment: a focus (`add_foci()` in items.js, one per gem, `focus_affinities` and `focus_settings` in
  `gems.js`) is a `WeaponComponent` of type `focus`; on a short handle it makes a wand, on a long one a staff (`Weapon.weapon_type`,
  `getFocusPower()`, `config.weapon_type_stats`). `get_focus_power()` reads the weapon in hand (without a focus,
  `get_unfocused_spell_power()`: `config.unfocused_spell_power_share` of `focus_power_by_tier` at the weapon's tier, 1 unarmed), and spells
  of the focus's school get ×(1 + `config.focus_affinity_bonus`). The hero's blows with a wand or staff deal magic damage, from magic.
  Foci, wands and staffs are made only at the "Mages' workshop" (opened by the Apprentice exam, tiers `get_mages_workshop_tier()`, from the
  Mages rank): a recipe's `station_locations` (`isAvailableAt()`) binds it to locations, and a component row's `extra_materials` (the
  setting) are taken with its material. Mana tonics, silver ring and pendant (`magic_resistance`; the silver ingot recipe is unlocked by
  holding 10 silver ore), the "Channeling" stance (wand or staff, Spellcasting 10) and the soul attributes "Soul magic" and "Soul
  reservoir" (`requires_awakening`). `catch_up_mages_exam_unlocks()` (startup) replays the exams' unlocks for older saves.
  M4, the world: the hero's magic resistance adds `config.armor_magic_resistance_share` of the defense before the multipliers (`Person`,
  `stats.armor_magic_resistance`). An enemy with `attack_damage_type: "magic"` (a caster: the mana-gorged wolf rat of the Cave depths,
  the aeon weaver, two exam opponents) deals magic blows, still evadable and blockable. Magical creatures have their own `magic_resistance`,
  which soul pressure multiplies. `Combat.addFighterModifier()` / `useFighterModifiers()` keep per-fighter modifiers counted in actions,
  applied by `setAttackLoop()` (`attack_speed`, `attack_power`, `attack_count` as `extra_hits`); a spell's `enemy_effect` and `caster_effect`
  add them (actions × the duration multiplier, `get_spell_combat_effect_actions()`), and `damage.ignores_resistance` skips magic resistance
  (`takeDamage({ignore_resistance})`). Chronomancy (Stillness, Echo, Borrowed moment, Unravel) needs a regression (`required`); the magus's
  "time" (memory "Fate reading") and "weaver" (memory "The first weaver") lines and the Chronomancy milestones 15 and 30 teach it.
  M5, balance: magic grows like strength. `skill_stat_multipliers` (data/skills.js) lists the skills whose coefficient multiplies a stat,
  read by `Person.addAllSkillLevelBonus()` and by the model; magic's are Spellcasting, Mana control and Meditation, and the schools and those
  skills have flat magic milestones. Once awakened, levels add their intuition gains as magic (`get_level_magic()`); before, magic is 0
  whatever the milestones (`Person`). Mana: a flat `config.awakened_mana_regen` on top of the share of max mana. `src/combat_balance.js` is
  the combat balance model (pure, also runs in node): with `get_combat_balance_data()` (main.js: farmable zone enemies, average sword, wand
  and staff per tier, skills, spells, potions), it finds each class's frontier and compares a wand, a staff and a sword with spells to a
  sword user against the goals of `docs/magic.md` (`magic_balance_report(assumptions)` in the dev console). Re-run it after changing magic
  numbers, weapons, skills' stat milestones or enemies' defense and magic resistance; it leaves out equipment bonuses, stances and effects.
  M6, weapon brands: a `Spell` with `brand: {power, mana_per_hit, xp}` ("Flame brand", "Frost brand", "Storm brand", Elementalism 14, 20
  and 25) gives an effect of the group tag `brand` (one at a time); while it's active, each landed blow of the hero that isn't a spell nor a
  wand's or a staff's takes `get_brand_mana_cost()` and adds a magic hit of the spell's element (`use_brand_on_blow()` in main.js, called by
  `doCombatAction()`; the element's weakness instead of the weapon's, the blow's crit; fire sears, `Combat.searTarget()`). The combat model's
  "spellblade" build checks it (goals `spellblade` and `brand_bar_blows`, from the class where the brand's milestone is reached at the
  frontier, `learned_at`). M7, magic at work (`src/work.js`, "Done (M7)"): an `ActiveEffect` takes `work` (`gathering: {activity_id | "all": time
  multiplier}`, read by `getActivityEfficiency()`; `in_the_dark`, those only count in a dark place, `is_hero_in_the_dark()`: the `dark` light level, or a
  `normal` one at night; `station_tiers: {category: bonus}`, read through `get_effective_station_tier()` by `use_recipe()` and the recipe tooltips, up to
  `config.max_station_tier`; `garden_growth`, in `get_growth_multiplier()`); main.js passes the active effects and the darkness with
  `set_work_context_provider()`. Light, and the utility spells Deep sight (Elementalism 6), Forge heart (Elementalism 30 or the "Grimoire of the hearth"),
  Verdant touch (Mending 6) and Quickened hands (Chronomancy 10) have such effects; the verifier checks the keys and that a work spell costs no more than
  the flat regeneration of its effect's duration. M8 (the magic dungeon) is W11's Underdeep (`docs/world.md`).
  The verifier checks spells, rewards, conditions, guilds, the magic config, foci, wands and staffs, station locations, extra materials,
  enemies' `attack_damage_type`, spells' combat modifiers, brands and `skill_stat_multipliers`.
- **Regions, ways and inns** (`src/data/regions.js`, `src/inns.js`, plan and "Done (W1)" in `docs/world.md`): a `Region` (`id`, `name`,
  `description`: `region <id> name/desc` texts, `classes: {from, to}`, `hub`, `first_visit_souls`, `achievements`) groups places;
  every location needs one (`region` on a `BaseLocation`, or the table `existing_region_places` at the end of `data/locations.js`; zones
  and challenges take their parent's, `get_location_region_id()`), and the verifier checks that its zones' creatures fit its classes.
  `regression_state.visited_regions` and `region_rumours` (reward `rumours: [region_id]`) are kept by regressions; the first visit in all
  lives of a region with `first_visit_souls` gives `config.region_first_visit_soul_multiplier` × the soul value of its highest creature
  (`register_region_visit()`). The journal's "Atlas" tab is `update_displayed_atlas()`; fast travel is grouped by region. A connection
  takes `travel_cost` (a toll paid on departure along the fastest path, `Pathfinder.get_travel_cost()`, waived by `travel_cost_waived`
  conditions), `start_conditions` + `conditions_text` (a closed way is out of the pathfinding, `is_connection_open()`, and greyed;
  paths are found again before each departure, and on gear changes and level-ups, `refresh_conditional_ways()`) and `alternative_conditions`
  (a list, with `start_conditions` only: the way is also open when any of them holds, W6: the climb to Stillpeak). An inn is a
  `LocationHousing({rent: {price, nights}})`: `rent_bed()`, `inn_state.rented` saved as `rented_beds` (reset by a regression),
  `tick_rented_beds()` ends rents. **Skips** for a later life: with a guild's `exam_memory`, the condition `guild_reinstatement: {guild:
  rank}` (the highest rank of a past life, above the current one) shows the receptionist's and the magus's "reinstate" lines, whose
  reward `guild_reinstatement` gives the skipped exams' `repeatable_reward`s (without rank and memory) for
  `config.guild_reinstatement_fee_per_rank` × the rank; the Village garden's `alternative_conditions` (Herbalism), the guard's "hi
  strong" (Combat) and the elder's "amulet remember" (memory "The elder's first flock") get around the Village reputation gates.
- **Exploration** (`src/exploration.js`, data in `src/data/exploration.js`, "Done (W2)" in `docs/world.md`): `add_site(location_id,
  [discoveries])` makes a safe place a site (`exploration_sites`; ids unique in `discoveries`), and the IIFE before "setup ids" in
  data/locations.js gives each site the activity "exploring" (`Exploring`, a `Training` with `tags.exploring`, skill "Exploration"),
  listed under its own "Explore" menu (not "Train"). A discovery has a `kind` (`location`: a connected location to unlock, `resource`: a
  gathering of the site to unlock, `item`: `[{item, count}]`, `textline`: `{dialogue, lines}`, `lore`: its `text`), an `effort` in minutes
  at the base rate, `conditions` + `conditions_text`, `deep` (for a later life: books don't chart it; a zone it opens takes
  `is_deep_secret`, which the region class check skips) and `rewards`. Each minute, `explore_tick()` reports `survey` (1/60 of an hour,
  with the region) and adds `get_exploration_rate()` (Exploration coefficient × 1/Wanderlust's × the dark, lightened by Night vision ×
  the rain) to the site; finds come lowest effort first among those whose conditions hold (`get_next_discovery()`), the same in every
  loop, and `give_discovery()` gives the kind's reward and its rewards, reports `discover` (omen "Wayfarer") and checks the charts.
  `get_next_discovery_at()` (main.js; use it, not the bare one) marks found what is already had another way. `can_work()` stops exploring
  when nothing is left in reach, unless a `survey` contract of the region (`target.region`, count in hours) is under way.
  `exploration_state` is saved as `exploration` and reset by a regression; `regression_state.charted` (id → life) is kept, and a charted
  discovery costs `config.charted_effort_share`. The reward `chart: [region_id]` charts a region's non-deep discoveries (the
  "Wayfarer's atlas"). A `Region`'s `charted_memory` is given once all its discoveries are charted (`check_charted_progress()`, also the
  achievement "Cartographer"); with it, arriving at a site of the region finds its charted discoveries at once
  (`find_charted_discoveries()`, in `change_location()` and `leave_limbo()`). The atlas counts the secrets and keeps the charted lore.
  The verifier checks sites, discoveries, survey templates, `chart` and `charted_memory`.
- **Ways of travel** (`src/data/passages.js`, `src/data/waystones.js`, `src/waystones.js`, "Done (W3)" in `docs/world.md`): a `Passage`
  (`kind` from `passage_kinds`, `from`, `to`, `fare`, `duration`, `departures: {days_of_week, hours}`, `conditions` + `conditions_text`)
  leaves on a timetable; `getWait(week_minute)` (`get_week_minute()`: day_count 0 is a Sunday). `Pathfinder.find_shortest_paths(start,
  {with_passages, start_week_minute})` weighs a passage with its wait from the moment the hero reaches its start plus its duration; the
  road buttons keep the road-only `travel_times`, and fast travel (`change_location({fast_travel: true})`) and the atlas use
  `get_best_travel()` (main.js; road unless passages are faster; fares are tolls; no money for them: on foot). The travel list of a
  passage's start lists it ("Take …", `take_passage(id)`: fare, wait, trip, Wanderlust xp for the trip only), refreshed each tick by
  `update_displayed_passage_departures()`; `game_stats.passages_taken` and `waysteps` are kept by regressions. Waystones (a registry,
  their own "Waystone" menu): `attune_to_waystone()` (`attune_conditions`, default soul class `config.waystone_soul_class`),
  `waystone_state` saved as `waystones`, reset by a regression unless "Attuned soul" (`keeps.waystones`); `waystep(id)` costs
  `config.waystep_mana_cost` mana once awakened, else a "Waystone shard" (`get_waystep_cost()`). A location with `milestone_of: [ids]`
  opens with the first of them (`open_milestones()`, in `unlock_location()` and at startup): the "Riverside waycamp". The verifier
  checks passages, waystones and milestones.
- **The Undercroft** (`src/dungeon.js`, data in `src/data/dungeon.js`, "Done (W4)" in `docs/world.md`): a `DungeonZone` (models/location.js,
  "Undercroft", off the "Dungeon entrance") of `dungeon_floor_count` (100) floors in ten `strata` of ten. Its `types`, `gained_skills`,
  `light_level`, description and title (`get_display_name()`) follow `dungeon_state.floor`; `CombatZone.get_next_enemies()` is now
  `draw_enemy_group()` + `create_enemies()`, and the zone replaces the draw (`draw_floor_group()`): the floor's pool (`get_floor_pool()`: the
  echoes, farmable bestiary creatures of the world above within one rank of `get_floor_rank(floor)`, fed by `set_dungeon_echoes()` at the end of
  data/locations.js, and the stratum's `denizen`), or its `guardian` alone on a landing (the tenth floor of a stratum) not reached in this life.
  `finish_combat_round()` hands its fights to `finish_dungeon_fight()`: `config.dungeon_floor_fights` clear a floor (`clear_dungeon_floor()`),
  then `descend_dungeon()` ("Take the stairs down", or `toggle_dungeon_auto_descend()`). A landing (`reach_dungeon_landing()`) opens the camp
  "Undercroft landing" (a bed; the zone's `parent_location` getter is the camp once it's open, else the entrance), gives the memory
  "Undercroft landings" and its chest once per life; entering (`enter_dungeon()` in `change_location()`) starts below the landing
  (`get_dungeon_landing()`: the one of this life, or with the memory the one ten floors above the record, `get_remembered_landing()`, so the
  camp also opens at startup, `open_dungeon_landing_camp()`). `regression_state.dungeon_record` (kept) pays souls for each deeper floor
  (`register_dungeon_record()`) and gives four achievements (`dungeon_record_achievements`, checks in `regression_achievement_checks`); floors
  25, 50, 75 and 100 hold a relic once per life (`dungeon_relics`). `dungeon_state` is saved as `dungeon`, reset by a regression. A floor's
  clear reports `clear` and masters loop challenges (`master_challenges_at()`). The verifier checks the strata, pools, relics, achievements
  and the zone, and leaves the Undercroft out of the farmable minimum; the dungeon guardians aren't fought in challenge zones.
- **Region modules** (`src/data/regions/`, `src/data/bestiary/`, "Done (W5)" in `docs/world.md`): each region of the new world is one file that
  imports nothing and exports `{id, region, reputation_tiers, market_neighbours, market_demand, npcs, interactables}` plus hooks (`memories`,
  `achievements`, `items`, `effects`, `dialogues`, `inventory_templates`, `traders`, `locations`, `world_events`, `exploration`, `passages`,
  `contracts`, `property_upgrades`, `recipes`), all optional, documented in `regions/index.js`. Each core registry file imports `region_modules` (or
  `bestiary_modules`, whose `enemies()` runs in enemies.js) and calls its hook before its ids are set, with the registry and the classes it
  needs, so a new region needs no edit of the core: add its module to `index.js`, its texts in a section of `locales/english.js` (spread into
  `english` and `translations_for_verifier`). The `locations` hook runs after the first world's places, so it can push connections onto them.
  The registry files call the hooks through `run_region_hooks({hook, registry, parts, modules, entries})` (`regions/index.js`), which notes any
  key a hook gives another object (`region_overwrites`, reported by the verifier): a new id must never take one of the first world's or another
  region's (W9's longhouse once replaced the Swampland tribe's, whose quest would then have unlocked the northern property). Check new ids.
  Reputation isn't saved: give a new region's reputation on first clears (replayed on load), textlines, contracts or event outcomes, not on a
  zone's later clears nor on location actions. A `Region` takes `charted_achievement`. Content: the Kingsway (E–D: the toll bridge, the
  Crossroads inn, the highwayman captain, "Raiders on the road") and Brinemouth (D–C: the harbour, the Harbour loft with its "Dockside forge",
  the tide altar, Old Brinejaw, "The regatta", the river packet and the Kingsway coach, sea goods dear inland), and W6's Gullhaven (F–E, an
  origin: the net-mender, the Net loft, four zones, the smack from the Harbour), the Saltmarsh coast (C: the Saltpans, salt raking, four zones,
  the Old Shellback) and Stillpeak (F–E, an origin above the Mountain path: the abbot's teachings and early awakening, four zones), and W7's
  Duneveil (C–B, a desert two days south of the Town farms: the desert guide, Mirage well, the Shaded courtyard and its Sun kiln, sunglass,
  six zones with the three-part Buried city, the Sun-eaten king, "The great caravan" and "The autumn rains"), and W8's Scattered isles (B–A,
  by ship from the Harbour: Shellharbour, the tide-speaker, the pearl trader, the Stilt house and its Pearl-shell workshop, island boats and
  the reef path at low tide, Stormwatch cove's endless storm, six zones with the three-part Sunken temple under water, the Maw, "The turtle
  hatching" and "The pearl moon"), and W9's Frostmarch (B–A, two days north of the Mountain camp once the High pass shows the cairns, for a hero
  with cold tolerance 10 or Cold resistance 15: Rimehold, the march-warden, the furrier and the smith, the Hearth hall, the Rimehold longhouse and its
  Rime forge, rime-iron and frostfur, the Frostfur coat, the dog sledge, the frozen lake to the Hermit's isle in winter only, six zones with the
  Aurora fields at night and the herds by season on the Tundra, the Frostback, "The thaw" and "The long night"), and W10's Gloamwood (B–A, a day
  from the Motherwood once the Primeval forest shows the wisps, at night only, for a hero with Strength of mind 10 or fey sight: the Thorn court,
  the herald, the Briar queen's bargains, the seer (the Clear sight spell) and the moonbark carver, the Moonbark grove, five zones with the Mirror
  pools' illusory creatures and the Moonlit glade closed at the new moon, the Lantern widow, "The wild hunt" and its consequences "The court's
  revel" or "The court's scorn") and Mirefen (A, a day by punt from the Swampland tribe once the Sunken grove shows it, for Swamp reputation 1000
  or Poison resistance 25: the bog witch, her cauldron lent at reputation 300 (the reward `crafting: [location_id]`), the Peat banks, the Leech
  fields, the Wisp marsh at night and the three-part drowned keep, the Mire-mother, "The rot bloom", which closes the Sunken grove), and W11's
  Underdeep (B–S, M8's magic dungeon, timeless, a day below the Mysterious depths' second gate, which takes a full bar of mana: Glimmerhold, the
  lantern-warden, the deep trader, the crystal cutter and his wheel (tier 6, lent at reputation 300), the mind-keeper (the Lucid draught, the Mind
  ward spell), the Lamplit rest, the Fungal forest, the Underground sea, the ferry to the Glass shore (closed while the deep stirs), the Crystal
  galleries, the Eldritch fault (eldritch 3), the three-part Abyssal stair, the Thing below (only while the deep stirs), "The dimming" and its
  consequence "The long dark"), and W12's Cinder reaches (A–S, two days from Starfall crater once the Crater floor shows the ash road, for Heat
  resistance 20 or a soul of class A: the Ember forge, the forgemaster (emberglass, the charm, the forge itself, tier 7, lent at reputation 300 or
  to a smith of Forging 45), the obsidian trader, the ash-warden (the Clearlung salve), the fire-speaker (the Emberskin spell), the Smiths'
  bunkhouse, the Cinder flats and their obsidian, the Ashfall plain, the Obsidian fields, the Lava tubes (scorching 3), the Caldera rim, the Slag
  king, "The summer eruption" and its consequence "The burnt flats", which closes the flats, and "The autumn eruption"), and W13's Skyreach (A–S,
  the Gryphon ledge above the Mountain camp once the Eyrie's fifth clear shows it, then the gryphon flight at dawn, for rank A and 8 gold, or the
  Wind stair, for Climbing or Equilibrium 40: the Windward abbey, the wind-prior, the storm-scribe (the Windstep spell), the balance-keeper (the
  ropes, the Gale-grip balm) and the featherwright (stormfeather weave, the Stormfeather cloak), guest cells, the Stray isle, the Drifting isles
  and the Storm crown (gales that throw the hero onto the Stray isle; the crown always rains), the three-part Sunspire, the Thunder roc, "The great
  tempest" with its eye over the abbey, and its consequence "The torn sky-bridge", which closes the Sunspire), and W14's Unwound lands (S, the
  last region, timeless, a day past the Hour's edge, which the Silken galleries' third clear shows, for one who beat the first weaver or a soul of
  class A: the Still hour, the bell-keeper, the clock-mender (aeon glass, the great clock), the old founder (why the hero loops), the
  hourglass-blower (the Pocket hourglass, her glasshouse lent at reputation 300 or to a smelter of Smelting 45) and the time-scholar (the Rewind
  spell, the Hourglass tonic), the Fields of the last dawn, the Broken orrery, the three-part Hourglass foundry, the Unwinder (its memory changes
  the limbo's introduction), "The hour strikes" and its consequence "The lost hour", which closes the fields). The `items` hook also gets `Book`, `BookData` and `book_stats`, and `locations` gets `get_stir_text`.
  The `dialogues` hook also gets `config`, the bestiary's `enemies()` gets `add_active_effect`, `recipes({recipes, ItemRecipe})` runs in
  crafting_recipes.js before `register_recipes()`, so a region's recipes are registered and their unlocks saved, `spells({spells, Spell,
  cast_conditions})` runs in data/spells.js before the ids are set, and the `items` hook gets `Amulet` and `Cape`.
- **Origins** (`src/data/origins.js`, "Done (W6)" in `docs/world.md`): an `Origin` (`id`, `name`, `description`, `location`, `memory`, `rewards`,
  `wake_text`); the Village (`village_origin_id`) needs no memory, and a region module adds one with its `origin` part. Once its memory
  is remembered (`is_origin_available()`), the limbo's "Where you wake up" lists it next to the anchors; `choose_wake_origin(id)` (main.js)
  calls `choose_origin()`, which keeps it in `regression_state.origin` (kept; null is the Village), and makes the awakening the destination
  (`change_wake_destination(null)`, a reload) when an anchor was. `leave_limbo()` calls `wake_at_origin()` when there's no anchor: it sets
  `origin_state.current`, gives the origin's `rewards` (its way to the Village) and moves the hero there with its wake text. Where the life
  began is saved as `origin` (only when it isn't the Village; `load()` ignores an unknown id) and written in the history entry (`origin`, the
  past lives: "Began …"). The condition `regression: {origin: {yes, not}}` reads it (the Village by default): the elder's "stranger" line
  replaces his introduction for a hero born elsewhere, the net-mender's and the abbot's first lines differ for one born there. The verifier
  checks the origins and the key.
- **Tides** (`src/tides.js`): `get_tide(time)` (`{state: "low" | "high", next_change}`) follows a fixed table, `config.tide_cycle_minutes`
  (745) a cycle, its first `config.tide_low_share` low water, the same in every loop. `get_context()` sets `context.tide`; the condition
  `tide: "low"` (the verifier checks the value) closes a way at high tide (with a `conditions_text`), or a challenge through its own
  `start_conditions`. `check_tide_turn()` (main.js, every tick) refreshes the ways when the tide turns. `get_tide_description()` describes it
  (Lighthouse point's `getDescription`, through the `locations` hook's `get_tide_text`).
- **The Stir and timeless places** (`src/stir.js`, data/regions.js, "Done (W11)" in `docs/world.md`): a `Region` with `timeless` has no day or
  night: `is_night_at(location, time)` (use it, not `is_night()`, for what depends on the hero's place: the light penalty, exploring, Night vision's
  xp) is false there, the clock shows the Stir, and the verifier refuses `hours`, `season`, `day_of_week` and `moon_phase` conditions on its places
  (`get_timeless_issues()`). The Stir follows a fixed table like the tides (`config.stir_cycle_minutes` 1200, its first `config.stir_share`
  "stirring"); `get_context().stir` and the condition `stir: "stirring" | "still"` (also a spawn key) read it, and `check_time_gates()` watches it
  with the hour (`gate_condition_keys`). The eldritch type has a third stage scaled to 50 levels of Strength of mind (the skill stops at 40): the
  Mind ward (+10, `bonus_skill_levels`) and the Lucid draught (+5, the same group) lend the rest.
- **Broken time** (data/regions.js, magic.js, models/location.js, "Done (W14)" in `docs/world.md`): a `Region` takes `clock_text` (a text key the
  clock shows instead of the time, `get_place_clock_text()`) and `school_bonuses` (`{school: {mana_cost, power, duration}}`,
  `get_place_school_bonus()`), which magic.js applies to the hero's place through `set_school_place_bonus_provider()` (spell power, mana cost,
  a brand's mana per blow, effect durations). A `CombatZone` with `replays_last_fight` takes back the last fight won there when the hero leaves
  before the clear (`replay_last_fight()` in `change_location()`, after `note_fight_won()` in `finish_combat_round()`), and draws that group first
  when they come back (`replay_group`); `last_won_group` and `replay_group` are saved as `locations[id].broken_time`. A `Memory` takes
  `limbo_intro`, a text key that replaces the limbo's introduction once it is remembered (`get_limbo_intro_text()`, display.js). The verifier
  checks the four keys.
- **Climates and heat** (weather.js, "Done (W7)" in `docs/world.md`): a `Region` takes `climate` (`{temperature, season_scale, day_scale, dry,
  rain_events, sandstorms: {cycle, days, hours: {from, to}}}`; the verifier checks it), read for every place of the region (`get_climate()`;
  none in the first world, which doesn't change). A dry climate has no rain but during its `rain_events` (world events, by their dates).
  `is_sandstorm()` (days whose day_count modulo the cycle is listed, between the hours) slows gathering (`config.sandstorm_gathering_multiplier`)
  and exploring (`config.exploration_sandstorm_multiplier`) out of doors (`is_hero_in_sandstorm()`), and spawn entries read it through the
  condition `weather: {sandstorm}`. The location type `scorching` (skill Heat resistance) only weighs while it's hot: a `LocationType` takes
  `is_active`, and `is_scorching_now()` holds when the smoothed temperature reaches `get_scorching_threshold()` (`config.scorching_temperature`
  + the hero's heat tolerance: a sun hat, the Waterskin, the Cooling draught). `get_total_effect()` and the zones' skill xp skip an inactive
  type, `update()` reapplies a place's penalties when one of its conditional types flips (`get_active_types_key()`, models/location.js), and
  the display greys it out and says why. The calendar's seasons are months 1–3 spring, 4–6 summer (the game starts on the 1st of April), 7–9
  autumn and 10–12 winter (`getSeason()`, game_time.js).
  A `SafeLocation` can take a `climate` of its own, which its zones share (`get_climate()`: the place, its parent, then the region); W8's
  `always_rains` makes it rain there all year (Stormwatch cove). **Under water** ("Done (W8)"): the location type `submerged` (skill Breathing)
  drowns the hero, a `health_loss_percent` below 0 being a loss each minute (like `health_loss_flat`), unless the stat `water_breathing`
  (`Person.getWaterBreathing()`: the "Deepbreath" and "Tidebreath" effects) is above 0, which makes the type inactive.
  **Frozen ground** ("Done (W9)"): the location type `frozen` (skill Cold resistance) weighs on stamina, dexterity, agility and attack speed only
  while `is_frozen_now()`: the smoothed temperature at most `get_freezing_threshold()` (`config.frozen_temperature` minus the hero's cold
  tolerance: the Frostfur coat, the spiced mead, the Rime-iron torc, Cold resistance).
  **Glamours** ("Done (W10)"): the location type `bewildering` (skill Strength of mind) weighs on aim, guard and intuition unless the stat
  `fey_sight` (`Person.getFeySight()`: the "Fey sight" effect, the Widow's lantern) is above 0, which makes the type inactive.
  **Ash** ("Done (W12)"): a climate's `ashfalls` (`{cycle, days, hours}`, like sandstorms) and `ash_events` (world events: ash all day) make ash
  fall (`is_ashfall()`, the condition `weather: {ashfall}`, also a spawn key); the location type `ashfall` (skill Breathing) weighs only then
  (`is_ashfall_now()`), unless the stat `ash_ward` (`Person.getAshWard()`: the Ashcloth mantle, the Clearlung salve, the Slag crown) is above 0.
  The scorching type has a third stage scaled to 50 levels of Heat resistance (the skill stops at 40), so only heat tolerance lifts it (the Lava
  tubes are 44°C: Emberskin's +10, or the emberglass charm and the mantle).
  **Gales** ("Done (W13)"): a climate's `gales` (`{cycle, share}`: a gale for the first share of each cycle of minutes, the same in every loop) and
  `gale_events` (world events: no pause) make a gale blow (`is_gale()`, the condition `weather: {gale}`, also a spawn key); the location type
  `gale` (skill Equilibrium) weighs only then (`is_gale_now()`), unless the stat `gale_footing` (`Person.getGaleFooting()`: the Stormfeather cloak,
  the Gale-grip balm, Windstep, the Thunder plume) is above 0. A gale place with `gale_throw` (`{to, chance, text}`; assign it after the zone is
  built, like `climate`) may throw such a hero (`check_gale_throw()` in main.js, every tick: a roll `config.gale_throw_grace_minutes` after arriving
  or the gale's rise, then every `config.gale_throw_interval`, at the chance × (1 − Equilibrium's level / its highest)): a fifth of their health,
  Equilibrium xp, out of the fight onto one of `to`. Read a skill's level with `getCurrentLvl()`: skills have no `current_level` field.
- **Bargains** (main.js, "Done (W10)" in `docs/world.md`): a `Textline` takes `price: {health_share, mana, souls_share}` (a share of the max
  health, never the last of it; mana, awakened heroes only; a share of this life's souls, `take_loop_souls()`), shown next to the line
  (`get_textline_price_html()`). `start_textline()` takes it before the rewards, or refuses with a message and gives nothing when
  `get_price_obstacle()` finds it can't be paid. The verifier checks the keys and values. W11: a `GameAction` (location or dialogue action) takes a
  `price` too, with `mana_share` (0 to 1, 1 the whole bar; textlines take it as well): `start_game_action()` refuses one that can't be paid,
  `finish_game_action()` takes it on every attempt whose conditions are met, won or lost, and the buttons show it. The condition
  `magic: {full_mana: true}` holds for an awakened hero whose bar is full.
- **Time and stat gates** (main.js, "Done (W9)" in `docs/world.md`): `check_time_gates()` (every tick, acting on each new in-game hour) watches the
  places whose start conditions read the time (`hours`, `season`, `day_of_week`, `moon_phase`) and the ways whose conditions do
  (`get_time_gates()`, found once): when one opens or closes, it finds the paths again, sends a hero out of a zone that has just closed (to its
  parent location) and redraws the place next to it if nothing is on top (the Aurora fields, only at night; the frozen lake, only in winter; the Moonlit glade, closed at the new moon).
  `check_stat_gates()` (every tick) does the same for the ways out of the hero's place that need `stats` (the north road's cold tolerance), so
  gear and effects open or close them at once. A zone closed by a world event already sends the hero back (`check_world_events()`).
- **Hired workers** (`src/workers.js`, halls in `src/data/workers.js`, "Done (H1)" in `docs/workers.md`): a `WorkerHall` (an NPC at a place,
  `grades`, `skills`, `conditions`, a `guild` whose rank caps the grade) offers `config.worker_hall_candidates` candidates a week, drawn from a hash of
  the hall, the week and the slot (the same in every loop). `hire_worker(hall_id, seed)` (main.js) takes the fee; `send_worker(id, location_id,
  activity_id)` checks `get_send_obstacle()` and walks them along `find_plain_route()` (pathfinding.js: open roads and passages, the purse pays tolls);
  `tick_workers()` (from `update_timer()`, through `tick_hired_workers()`, not in the limbo) works them during `config.worker_shift`, with the shared
  `get_gathering_efficiency()` (models/location.js; `getActivityEfficiency()` uses it too) and the site's context (`get_worksite_context()`: the site's
  weather, `get_place_temperature()`), pays each find from `worker_state.purse` (`config.worker_piece_share` × the base value) and puts it in the
  site's stockpile (`collect_stockpile()` at the site). `worker_state` is saved as `workers` (`load_worker_state()` checks every part) and reset by a
  regression; `game_stats.workers_hired` and `worker_gathered` are kept. A `LocationActivity` takes `workers: false` + `workers_text` (a text key) to
  close it to workers; a resource whose conditions read the hero must take `workers: false` (the verifier checks the condition keys); a `Region`
  takes `closed_to_workers` (a text key). The "workers" message type has its own filter. `worker_balance_report()` (dev console) runs the model;
  re-run it after changing gathering activities, item values or the worker config.
  H2 ("Done (H2)"): workers grow to a `potential` (drawn after the H1 draws, `draw_growth()`; H1 saves take their seed's, `get_growth_from_seed()`),
  a level costing `config.worker_level_minutes` × `config.worker_level_growth`^(levels above `hire_level`); `worker_traits` (data/workers.js) change
  the efficiency, shift, share, xp or unpaid days; terms are `"coin"` or `"share"` (`get_worker_share()`, × Stewardship's coefficient); a tool the
  hero hands them (`give_tool_to_worker()`, `worker.tool` is an inventory key) adds its bonus levels and comes back on leaving. The habit skill
  "Stewardship" gains 1 xp per worker-hour (uncapped) and gives slots (`config.stewardship_slot_levels`) and the reveal of traits and potentials.
  H3 ("Done (H3)"): carters (`set_haul_order()` at a hall; at `config.haul_hours` `dispatch_carters()` sends each ordered stockpile to the nearest
  owned property with a bed, `get_owned_home_ids()`, as a load in `worker_state.hauls` that `tick_hauls()` delivers to the chest), the "Bunkhouse"
  upgrade (effect `worker_slots`, on every property with a bed, read through `set_extra_slots_provider()`), and the garden hand (`send_worker_to_garden()`,
  a site with `garden: true`, tended by `tend_garden_as_worker()`: harvest into the chest, replant from it).
  H4 ("Done (H4)"): thirteen regional halls, one per region module's `worker_halls` hook (with `worker_names[region]`); a hall's `natives`
  work × `config.worker_native_time_multiplier` in its region and ignore its hazards (`is_native_at()`); its `reputation_region` gates its
  highest grade at `config.worker_reputation_grade_tier` (a grade condition the constructor adds) and cuts the share at the 600 tier
  (`get_hall_share_cut()`). `worker_state.employed_minutes` gives the memory "Familiar faces" (traits and potentials shown); the kept
  `regression_state.past_hands` (seeds, `remember_past_hand()`) waives a returning candidate's fee and speeds their learning. The reward
  `stockpile_raid: {region, share}` (the Kingsway's raiders) robs a region's stockpiles. Achievements "Employer", "Crew boss", "Many hands" and
  "Steward" (`grant_worker_achievements()`); the model's goal 6 checks that each hall of natives has work of its grades in its region.
- **Inline HTML handlers**: `index.html` and the generated HTML call functions through `window.*`
  assignments at the bottom of `main.js`. A function used from markup must be exported there.
- **Screen layouts** (`docs/qol.md`, "Done (U1)" and "Done (U2)"): the boxes of the main screen keep their absolute positions and fixed
  sizes; the rules at the end of `style.css` move them below 1680 and 1260 px (three columns with the message log in a drawer, toggled by
  `toggleMessageDrawer()` in `index.html`; two columns). Below 820 px is the phone: one panel at a time, named by the body's class
  (`phone_panel_place`, `_hero`, `_inventory`, `_journal`, `_skills`, `_messages`, set by `showPhonePanel()` from the tab bar), the
  boxes of that panel in a flex column of 410 px, a status strip on top and the bottom panel in a menu. `watchPhoneLayout()` (index.html)
  copies the bars, the place and the time into the strip and sets `phone_trade_open`, `phone_storage_open`, `phone_crafting_open`,
  `phone_dialogue_open` and `phone_combat_shown` from the game's own DOM with `MutationObserver`s, so the game's code doesn't know about
  the phone. Messages light the tab they're about through their `data-message_type` (`phone_tab_of_message`). A new box needs a place in
  each layout and a panel on the phone; an item button needs a `data-label` (shown as a button on the phone, without its brackets); an
  item row's `display` belongs to the inventory's filters, so the phone lays out its cells inside it. The viewport tag is rewritten by a
  script in the head (`width=412` on a phone narrower than that, `width=540` on an upright tablet), and a fixed panel wider than a phone
  must be able to scroll or reflow (the options, the limbo, the loading screen and the creation do on the phone).
- **Saving on hide**: `save_on_hide()` (main.js) saves on `visibilitychange` to hidden and on `pagehide`. Reload the page on purpose
  only with `reload_page()`, never `window.location.reload()`: it sets `is_page_reloading`, without which the save on hide would
  overwrite what was just written to localStorage (an import, the backup, a hard reset, a regression). A headless test that writes a
  save straight into localStorage and then reloads meets the same save: after writing, it must stop later writes of that key in the
  page (wrap `Storage.prototype.setItem`; a capturing `pagehide` listener doesn't run first in Chromium).
- **Save / load** (`create_save` / `load` in `main.js`): JSON in localStorage. The keys are
  `"save data"` / `"backup save"` on main and `"dev save data"` / `"dev backup save"` on the dev
  site; export and import use base64. `load()` keeps saves from older versions working, with
  `compare_game_version(...)` checks and key renames. **Any change to saved state needs a migration
  path in `load()`.** Never break existing saves.

## Conventions

- Every source file starts with `"use strict";`. Use ES module imports with explicit `.js` extensions.
- Use `snake_case` for functions and variables, `PascalCase` for classes. Newer model code uses camelCase
  methods (`getAvailabilityComponent()`).
- Functions with several parameters take a destructured object with defaults, e.g.
  `change_location({location_id, skip_travel_time = false})`.
- The misspelling `ammount` (and `loose` for "lose") is established in data and APIs. Keep it for
  consistency; don't "fix" keys, because saves and content depend on them.
- DOM: the project is moving away from `.innerHTML`. Use `insert_HTML` / `set_HTML` from `display.js`,
  or `innerText` / `textContent` for plain text.
- 4-space indentation, double quotes, `if(` without a space (match the surrounding code).
- When a change is visible to players, add a line to the current version's section in `changelog.html`
  (wrap spoilers in `<span class="spoiler">`).
- Keep `config.enable_dev_mode` set to `false` in commits.

## Known issues / gotchas

- **A textline is finished once it's locked.** Locks (`locks_lines`, `rewards.locks.textlines`) set textlines locked, not
  finished, so `Textline.isFinished()` returns true for either. Before that, every check of a textline's `isFinished()` failed:
  the guard's third stance was never offered, and NPC descriptions never changed. `catch_up_finished_textlines()` (startup)
  gives the third stance to saves that missed it.

- **The cap on single skill xp gains was never applied** (upstream, fixed in R2): `levelable_component.js` compared `typeof
  skillXP.xp_to_next_lvl === Number` (the constructor, not `"number"`), so `config.skill_xp_gains_cap` (0.1: a gain is at most a tenth of
  the xp to the next level) did nothing and one big gain could raise a skill many levels. It applies now, to every `add_xp_to_skill()` call
  that doesn't pass `cap_gained_xp: false`. The rule: a gain that repeats (a blow, a tick of an activity, a cast, a meal, money earned) is
  capped; a one-time reward or a sum of per-minute gains is not, and passes `cap_gained_xp: false` (`rewards.skill_xp`, loading, the
  Wanderlust xp of a trip or a passage, Piety's offerings, the garden's harvest, a gale's throw, the dev console's `add_skill_xp`). In tests,
  call `add_xp_to_skill()` with `cap_gained_xp: false`, or give `skill_xp` through `process_rewards()`.
  The uncapped gains had hidden a bug of the same age: `updateStatsAndDisplay()` added the magic bonus and the location penalties before
  `#updateStats()` summed the bonus skill levels, so an effect lending levels (the Mind ward in the Eldritch fault) only weighed at the next
  recalculation, which a level-up used to bring at once. `#updateBonusSkillLevels()` now runs first.

- **Import paths must match file names exactly, including case.** Upstream development happens on a
  case-insensitive filesystem, where `../models/NPC.js` happily resolves to `npc.js`. On Linux and on
  GitHub Pages it returns a 404 and the game never starts. This happened before with `npcs.js` and
  `interactables.js`, and it is fixed now. After adding or renaming a file, load the game on a
  case-sensitive server.
- `Verify_Game_Objects()` needs a hero. Before one is created (on a new game's creation screen), it only
  prints an error, because dialogue texts can depend on the hero's race. With a hero, it reports no
  issue on the current content.
- **`prepareGame()` (inline in `index.html`, called by `<body onload>`) can run before `main.js` has
  finished.** `main.js` has a top-level `await` (it loads the translations), and the `load` event does
  not wait for it. Inside `prepareGame()`, don't assume that game-generated DOM (inventory items,
  tooltips, skill bars...) exists yet: look it up lazily when an event fires. An exception thrown
  there skips every listener registered after it (tooltips, trade, storage, message filters, stance
  list). This happened before with `.item_tooltip`, and it is fixed now.
- **Textline rewards dropped `skills`**: a `Textline` keeps its rewards in a `Rewards` (`src/rewards.js`), which copies only the keys it
  lists, so `skills: [id]` was lost. It's listed now (W6: the abbot's teachings unlock Meditation), and the verifier checks the ids. A key
  that `process_rewards()` handles must be added there too to work in a textline. `process_rewards()` gives `skill_xp` before it unlocks
  `skills`, and a locked skill (Meditation starts locked) gains no xp, so don't give xp in the reward that unlocks it.
  Quests' rewards and zones' `repeatable_reward` are `Rewards` too. `global_activities` was dropped the same way, so swimming and climbing
  never came (the elder's "more training", its stand-in quest, the Nearby cave's zone); it's copied now (W8), and
  `catch_up_global_activities()` (startup) gives them to saves that went past those.
- Reward fields that take a list (`achievements`, `textlines`, `recipes`...) need an array, even for a
  single entry. A string is iterated character by character, and `process_rewards` throws. This happened
  with the temple priest's `"fate"` textline, and it is fixed now.
- **Recipe availabilities are keyed `"category/subcategory/id"`**, because recipe ids are not unique
  (`"Short hilt"` exists in crafting, forging and woodworking). `register_recipes()` at the end of
  `crafting_recipes.js` assigns ids and registers them. Code that adds recipes later (mods) must call it
  again, or those unlocks won't be saved. Older v0.6 saves stored every recipe under one `"undefined"` key
  (the constructor registered them before ids existed), so their recipe unlocks were lost. `load()` skips
  that key and recovers what it can: recipes from finished actions and from the swampland cook's two
  textlines. Recipes given with `give()` in such a save cannot be recovered.
- **Finishing a book threw** (upstream, since the toolcrafting update): `update_displayed_book()` set the reading progress bar, which
  `end_reading()` had just removed, so the book's bonuses and rewards were skipped and the game loop stopped until a reload. The bar is
  only updated while that book is being read now. To test reading, set `book_stats[id].accumulated_time` near the end, call
  `start_reading(id)` and wait a few ticks.
- **Textlines that cost money**: a money start condition with `remove` was never taken (`canBeStarted()` removes nothing, and a
  textline's `start_conditions` written as `[{...}]` is wrapped once more by the availability, so it wasn't even checked).
  `start_textline()` takes it now; write a textline's `start_conditions` as an object.
- **Money display conditions**: content writes them `money: 5000` (and start/success conditions `money: {number, remove}`), but
  `process_conditions()` read `money.number`, so the short form never hid anything (the gate guard's fee, the priestess's ritual).
  `get_money_condition()` reads both forms now, and the verifier rejects any other.
- **Unknown condition keys**: the swampland trader's two stocks used `quests_finished` / `quests_not_finished`, which conditions
  don't read (`quests_completed` / `quests_not_completed`), so both stocks were always sold. The verifier now reports unknown keys.
- **Dialogue actions**: `finish_game_action()` passed `dialogue_source` to `get_game_action_result()`, which looked the action up by a
  `dialogue_key` it never got, so every dialogue action that met its conditions threw (the gate guard's fee did nothing). It now
  passes the action itself. In tests, start a dialogue action by clicking its `[data-location_action]` element.
- **Combat effect popups**: `do_effect_animation()` (`src/ui/combat_display.js`) shows the message of an enemy's `on_hit` (or a
  fighter's `on_damaged`) in the `.combat_effect_popup` of the target's fighter div, so every fighter div needs one. The hero's had
  none, so every `on_hit` message on the hero (frogs, dragonflies, basilisk) threw and cut the attack short. This is fixed now.
- **The hero's dodging ignored their evasion points** (upstream, since the "combat rewrite", c5de678): `Combat.doCombatAction()` met an enemy's
  blow with agility × √intuition for every target, so the Evasion skill's coefficient, the stances' and the light's multipliers and evasion bonuses
  (the Elusive affix, the emerald) did nothing in combat, while the dodge chance next to the hero's health (`combat_display.js`) counted them. The
  hero's `evasion_points` count now (enemies keep agility × √intuition); a dark place lowers them, as it lowers the hero's attack points.
- **Armour penetration was never applied** (upstream): items showed it (the wolf and bandersnatch trophies, the matriarch's tooth, the frumious
  blade and beak hammer head, the diamond in a weapon), but no code read the stat. A physical blow of a fighter now takes it off the target's
  defense, at most `config.armor_penetration_max_share` (0.5) of it (`doCombatAction()`, before `takeDamage()`); spells and magic blows ignore it.
- **There's no `hit_chance` stat.** Hit chance comes from `attack_points` (dexterity × √intuition). Berserk had `hit_chance: 1.2` in its
  multipliers, which did nothing; it's `attack_points` now, and the verifier checks that stance multipliers are real stats.
- **Deliveries**: the availability keeps its start conditions as `[conditions]`, and `finish_game_action()` read `items_by_id` on the
  array itself, so `remove_on_success` never took the items of a delivery. It reads `start_conditions[0]` now.
- **Location actions with a duration**: `start_game_action()` only put dialogue actions on the content stack, so a location action
  with a duration threw on every tick and never showed ("search for delivery" in the Village). Location actions are on the stack too.
- Dialogue owners are registered under `dialogue_owners["npc"]` and `dialogue_owners["interactable"]`
  (singular). The only interactable (`src/data/interactables.js`) is the temple's `"altar1"`. Interactables used to share the
  "Talk to someone" menu's key, so the altar's menu replaced the priestess's; they have their own key now, and
  `start_game_action_display()` handles an action of an interactable's dialogue.
- `src/mods/glassmaking.js` is a proof-of-concept content mod that nothing imports. It loads, and the
  verifier passes with it. Inventory templates are lists of `TradeItemGroup`s, so a mod wraps the trade
  items it adds in a group. Its content (sand, potash, raw glass, phials, the book) is in the core now, in a newer form,
  so importing it would overwrite the core definitions with older ones: it's only an example of a mod.
- **The journal's "Story" tab throws** (upstream): its button calls `showStory()`, which is defined nowhere, and `src/models/story.js`
  holds two empty classes. `docs/qol.md` plans the chronicle there (G3).
- The local clone may be shallow (`git rev-parse --is-shallow-repository`). Run `git fetch --unshallow`
  for the full history.

## Git

- `master` is the development branch upstream; `gh-pages` is what is deployed.
- Commit messages upstream are short and informal ("achievements wip", "rat wip", "fixes").
