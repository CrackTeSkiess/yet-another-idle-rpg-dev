"use strict";

const config = {

    enable_dev_mode: false, //allows access to some cheat-y function in browser console, like giving item, changing locations, speeding game up, etc

    trade_price_recovery_flat: 5, //flat recovery of market saturation
    trade_price_recovery_ratio: 1/360, //% recover of market saturation
    //larger of two is used (sold count * ratio or flat value)
    market_saturation_trickle_rate: 0.2, //what % of saturation difference trickles to neighboring market regions every in-game day

    time_between_export_rewards: 1000*60*60*20, //1000 miliseconds -> 1s, x60 -> 1m, x60 -> 1h, x20 -> 20h

    enemy_crit_chance: 0.1,
    enemy_crit_damage: 2, //multiplier

    default_character_name: "Hero",

    tickrate: 1,
    //how many ticks per second
    //1 is the default value; going too high might make the game unstable

    time_speedup_when_sleeping: 6,

    global_xp_multiplier: 1, //this does not ignore the xp gain cap

    base_xp_cost: 10, //base xp for level up of a levelable character/npc

    skill_xp_gains_cap: 0.1, //limits xp per single gain, as a relation of xp needed to next level (0.1 = need to gain it at least 10 times)
    crafting_skill_xp_gains_cap: 0.25, //same but for crafting skills

    base_block_chance: 0.75, //+ another 0.2 from the skill

    do_hero_creation: true,

    //when changing either, make sure to remove text in hero creation panel that says they are purely cosmetic
    use_racial_bonuses: false, //check detailed bonuses in race.js; current values were not tested and might be terribly unbalanced
    use_height_bonuses: false, //based on relative height (short/average/tall), not on universal height


    equipment_crafting_quality_precision: 2,
    item_crafting_quality_precision: 4,

    ui_element_for_enemy_display: "enemies_div",
    ui_element_for_hero_combat_display: "character_combat_management",

    //regression (cracked hourglass); souls for a kill are soul value * max(decay_floor, 1/(1 + lifetime kills of that enemy / decay_scale))
    //soul value comes from the monster class of the enemy (data/monster_classes.js)
    soul_kill_decay_scale: 100, //lower means farming the same enemy stops paying off sooner
    soul_kill_decay_floor: 0.05,
    soul_first_kill_multiplier: 5, //bonus for the first kill of an enemy type ever, as a multiplier of its soul value
    soul_first_clear_multiplier: 20, //bonus for the first clear of a combat zone ever (story fights included), as a multiplier of the highest soul value among its enemies
    guardian_soul_multiplier: 100, //the same for zone guardians (classes C to S, data/locations.js), whose zones set it as their first_clear_soul_multiplier
    region_first_visit_soul_multiplier: 50, //the first visit of a region of the atlas in all lives (data/regions.js, regions with first_visit_souls), as a multiplier of the highest soul value among its creatures
    bestiarist_studied_kinds: 50, //kinds of creatures studied (50 kills each, bestiary_knowledge.js) for the achievement "Bestiarist"
    bestiary_min_per_class: 10, //the verifier wants at least this many farmable bestiary creatures in each monster class (docs/bestiary.md)
    weakness_damage_multiplier: 1.25, //the hero's hits of a kind a creature is weak to (enemy_weaknesses.js, docs/bestiary.md B7)
    resistance_damage_multiplier: 0.8, //and of a kind it resists
    soul_value_rank_multiplier: 1.4, //soul value of each sub-tier of the last class (S) above its lowest, as a multiplier (the other classes step towards the next one, data/monster_classes.js)
    //soul pressure: monsters of a class above the hero's soul class are stronger, once per class of difference;
    //monsters up to the free class never are, so a hero without souls can still go through that part of the game
    soul_pressure_free_class: "C",
    soul_pressure_multipliers: {health: 1.5, attack: 1.3, defense: 1.2, agility: 1.1, dexterity: 1.1, magic_resistance: 1.2},
    //(an enemy without its own magic resistance gets its share of the pressured defense instead, models/location.js)
    //losing consciousness in combat gives a wound; losing it again with max_wounds wounds is death, which triggers a regression
    max_wounds: 2,
    wound_healing_sleep_minutes: 480, //uninterrupted sleep in a bed (in game minutes) that heals all wounds
    //cost in stored souls of anchoring a regression point, base * max(1, character level)^exponent
    anchor_cost_base: 60,
    anchor_cost_exponent: 1.5,
    anchor_slots: 1, //anchors the hero can keep at once, before soul upgrades
    //loop challenges (data/loop_challenges.js): each soul class a challenge was mastered at adds this to all souls gathered
    challenge_mastery_soul_bonus: 0.01,
    loop_history_size: 50, //past lives kept in the limbo's history
    loop_history_shown: 10, //past lives listed in the limbo, most recent first
    loop_achievement_min_kills: 200, //kills in a loop for it to count for "Unscathed" and "Unbroken glass"
    //share of the loop's souls that slip from the hourglass at a death and linger where the hero fell;
    //they can be taken back by reaching that place in the next life (0 turns this off)
    death_soul_loss: 0.5,
    //omens (data/omens.js): goals drawn for each life when the previous one ends; each fulfilled one adds its soul_bonus to the
    //multiplier of all the souls of that life
    omen_count: 3,
    omen_min_level: 5, //lowest character level the "Growth" omen asks for...
    omen_level_margin: 3, //...and at least that many levels above the one the hero wakes up with
    //rerolling an omen in the limbo costs this share of the souls the last life stored (at least the min), doubled for each reroll in the same limbo
    omen_reroll_cost_share: 0.02,
    omen_reroll_min_cost: 10,
    //soul imprints (step 12): in the limbo, an item of the life that ended can be imprinted to wake up with it, for this share of its value in souls
    imprint_cost_per_value: 0.5,
    imprint_min_cost: 50,
    //nemesis (step 13): the monster that killed the hero; until avenged, the hero deals this much more damage to it (0.25: +25%),
    //and killing it gives this multiplier of its soul value in souls
    nemesis_damage_bonus: 0.25,
    nemesis_soul_multiplier: 25,
    //resonance (step 14): a past life gives this much more xp per level it gained in its calling (0.01: +1%), up to the max, to the
    //skills of that category in the next life; it costs this share of the souls that life stored (at least the min)
    resonance_bonus_per_level: 0.01,
    resonance_max_bonus: 0.5,
    resonance_cost_share: 0.1,
    resonance_min_cost: 50,
    resonance_achievement_callings: 3, //different callings resonated with for "Resonant soul"
    //gems (data/gems.js): sockets of an item by its rarity; jewelry (amulet, ring) has gem_jewelry_sockets, artifacts and tools none
    gem_sockets_by_rarity: {trash: 0, common: 1, uncommon: 1, rare: 2, epic: 2, legendary: 3, mythical: 3},
    gem_jewelry_sockets: 1,
    gem_tier_multiplier: 1.45, //bonus of a gem compared to the same gem of the tier below
    gem_fuse_count: 3, //gems of the same kind fused into one of the next tier

    //affixes (docs/affixes.md, src/affixes.js, data/affixes.js): rolled on crafted equipment, more of them with rarity
    affix_counts_by_rarity: {trash: 0, common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 3, mythical: 4},
    major_affixes_by_rarity: {trash: 0, common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 1, mythical: 1},
    affix_roll_step: 0.05, //rolls are rounded to this step, so that identical items still share a key
    affix_flat_tier_growth: 1.4, //a flat affix compared to the same affix on an item of the tier below (like gems)
    affix_percent_tier_growth: 1.05, //a percent affix compared to the tier below (the stats it multiplies already grow with the tier)
    affix_skill_levels_per_tier: 0.2, //a skill affix gains this many levels per tier above the first
    affix_value_share: 0.15, //value of an item: +15% per ordinary affix
    major_affix_value_share: 0.5, //and +50% for a major one
    affix_work_max_share: 0.5, //the work affixes of all worn items make a gathering at most 50% faster
    armor_penetration_max_share: 0.5, //armor penetration takes at most this share of the target's defense (models/combat.js)
    //essences and reforging (docs/affixes.md, A4)
    essence_base_value: 60, //a faint essence (tier 1)
    essence_value_growth: 2.5, //each tier above
    reforge_essences: 2, //essences of the item's tier for one reforge of an ordinary affix
    reforge_major_essences: 4, //of a major
    reforge_money_share: 0.1, //and that share of the item's value
    reforge_offers: 2, //offers to choose from (or keep the old affix)
    enchanting_third_offer_level: 20, //a third offer from that Enchanting level
    enchanting_min_roll: 0.5, //the lowest roll of the offers at the highest Enchanting level (raised in proportion below it)
    enchanting_xp_per_tier: 30, //Enchanting xp of a reforge, × the item's tier ^ 1.2
    //the most the worn majors of one effect give together (data/affixes.js, docs/affixes.md A3)
    major_affix_caps: {edge: 0.3, bane: 0.6, leech: 0.015, thorns: 0.5, second_wind: 0.15, soul_hunger: 0.2, gem_finder: 1, tireless: 0.5, wayfarer: 0.3},

    //salvaging (src/salvage.js): parts come back at a share of the item's quality, from min to max with the Salvaging level
    salvage_quality_min: 0.4,
    salvage_quality_max: 0.8,
    salvage_min_quality: 10, //lowest quality a part comes back at
    salvage_xp_per_tier: 5, //Salvaging xp per item, × its tier^1.2

    market_rush_multiplier: 1.5, //price of the material a region wants in this week's rush (data/market_demand.js)
    market_demand_min: 0.5, //bounds of the product of all the demand multipliers that match an item
    market_demand_max: 2,
    market_rushes_shown: 6, //weeks of rushes the limbo's chronicle lists, with the memory "Market rushes"

    garden_plots: 3, //plots in each garden (data/garden.js)
    garden_wilt_days: 3, //days a ripe crop waits to be harvested before it wilts
    garden_growth_skill_bonus: 0.5, //crops grow up to 1.5× as fast at max Herbalism
    garden_yield_skill_bonus: 1, //and give up to twice as much
    garden_harvest_xp: 8, //Herbalism xp per harvest, × the crop's tier^1.2
    max_station_tier: 7, //magic at work (M7, src/work.js): an effect (Forge heart) raises a station's tier up to this one
    gem_drop_chance: 0.01, //chance that a kill by the hero drops a random gem of the enemy's class (see roll_gem_drop() in main.js)
    //adventurers' guild (data/guilds.js, contracts.js): guild xp for the exam to rank r is guild_rank_base_xp × xp_scaling^(r - 1)
    guild_rank_base_xp: 100,
    guild_registration_fee: 5000, //5 silver (money is in wood coins: 10 per copper, 1000 per silver); free with the memory "Guild exams"
    //exploration (docs/world.md, W2, exploration.js): effort a minute is 1 × the Exploration skill × Wanderlust (its travel coefficient
    //inverted) × these when they apply; the dark (a dark place, or the night outside) is lightened by Night vision, up to no penalty at its max level
    exploration_dark_multiplier: 0.5,
    exploration_rain_multiplier: 0.8,
    charted_effort_share: 0.25, //a discovery found in an earlier life (or charted by a book) costs this share of its effort
    cartographer_discoveries: 15, //discoveries charted for the achievement "Cartographer"
    //waystones (docs/world.md, W3, data/waystones.js): attuning one asks for a soul of this class; "Waystep" goes between two attuned
    //stones in waystep_minutes, for waystep_mana_cost mana once awakened, or for a "Waystone shard"
    waystone_soul_class: "C",
    waystep_mana_cost: 40,
    waystep_minutes: 5,
    seasoned_traveller_passages: 10, //passages taken in all lives for the achievement "Seasoned traveller"
    //tides at Brinemouth (docs/world.md, W5, tides.js): a cycle of high and low water, of which low water is the first share
    tide_cycle_minutes: 745,
    tide_low_share: 0.35,
    //the Stir in the Underdeep (docs/world.md, W11, stir.js): a cycle of the deep's own, of which the Stir is the first share
    stir_cycle_minutes: 1200,
    stir_share: 0.2,
    //heat and sandstorms (docs/world.md, W7, weather.js): a "scorching" place weighs on the hero while its temperature is at least
    //scorching_temperature + the hero's heat tolerance (Heat resistance lightens it, like Breathing thin air); a sandstorm, where the
    //hero is out in it, makes gathering take longer and exploring slower
    scorching_temperature: 35,
    sandstorm_gathering_multiplier: 1.5,
    exploration_sandstorm_multiplier: 0.5,
    desert_guide_fee: 4000, //4 silver: the desert guide at the Town farms takes a hero to Mirage well (data/regions/duneveil.js)
    desert_road_heat_resistance: 15, //a hero this used to the heat takes the desert road without a guide
    //the cold of the north (docs/world.md, W9, weather.js): a "frozen" place weighs on the hero while the cold that reaches them, its
    //temperature + their cold tolerance (warm clothes, a fur, Cold resistance), is at most frozen_temperature; the north road over the
    //High pass takes a hero dressed for the snow (cold tolerance north_road_cold_tolerance) or used to it (Cold resistance)
    frozen_temperature: 0,
    north_road_cold_tolerance: 10,
    north_road_cold_resistance: 15,
    //the Gloamwood (docs/world.md, W10): the wisps' way from the Motherwood, at night, holds for a mind with this much Strength of mind
    //(or eyes that see through glamours); Mirefen: the bog witch sends her punt for friends of the swamp tribe (Swamp reputation), and a body
    //hardened to poisons (Poison resistance) wades through the rot without it
    gloamwood_strength_of_mind: 10,
    mirefen_swamp_reputation: 1000,
    mirefen_poison_resistance: 25,
    //the Underdeep (docs/world.md, W11, data/regions/underdeep.js): the second gate of the Mysterious depths takes a full bar of mana from a
    //hero with this Spellcasting and Strength of mind (sure with 15 levels more of each); the ferry across the underground sea takes a fare
    underdeep_gate_spellcasting: 15,
    underdeep_gate_strength_of_mind: 10,
    underdeep_ferry_fare: 600,
    //the Cinder reaches (docs/world.md, W12): the road from Starfall crater is two days of ash and heat, for a hero with this Heat resistance,
    //or whose soul has grown to this class
    cinder_road_heat_resistance: 20,
    cinder_road_soul_class: "A",
    //Skyreach (docs/world.md, W13, data/regions/skyreach.js): the Wind stair takes this Climbing (or this Equilibrium); a gale may throw a hero
    //whose footing doesn't hold off a place with a gale_throw (check_gale_throw() in main.js): the first roll this long after they arrive or
    //the gale rises, then one every interval, at the place's chance lowered by Equilibrium (none at its highest level); they lose this share
    //of their health (never the last of it), and their balance learns from it
    wind_stair_climbing: 40,
    wind_stair_equilibrium: 40,
    gale_throw_grace_minutes: 20,
    gale_throw_interval: 60,
    gale_throw_health_share: 0.2,
    gale_throw_equilibrium_xp: 400,
    //the Unwound lands (docs/world.md, W14, data/regions/unwound_lands.js): the frayed road out of the Hollow of ages is for a hero who
    //unravelled the first weaver's web (the memory "The first weaver"), or whose soul has grown to this class
    unwound_road_soul_class: "A",
    //the Undercroft (docs/world.md, W4, data/dungeon.js)
    dungeon_floor_fights: 15, //fights that clear a floor (a guardian's floor: the guardian alone)
    dungeon_group_size: [1, 3], //enemies in a fight, from the floor's pool
    dungeon_denizen_weight: 1.5, //weight of the stratum's denizen in a floor's pool (an echo of the floor's rank weighs about 1)
    dungeon_descend_minutes: 5, //time to take the stairs down to the next floor
    dungeon_chest_gems: 3, //gems of the stratum's class in a landing's chest
    village_garden_herbalism_level: 20, //a herbalist this skilled gets the Village garden without its reputation (data/garden.js, docs/world.md, W1)
    guard_respect_combat_level: 20, //the village guard's "hi" line, for a fighter this skilled, at Village reputation 50 instead of 200 (W1)
    guild_reinstatement_fee_per_rank: 4000, //a guild reinstates a member who remembers its exams at their highest past rank for this × the rank index (docs/world.md, W1)
    guild_registration_level: 5,
    guild_contract_slots: 3, //contracts held at once, +1 for each of the guild's contract_slot_ranks reached
    guild_board_offers: 4, //offers on the guild's board, +1 per rank
    commission_refresh_days: 3, //a new commission this many days after one is handed in
    commission_refused_days: 7, //or after one is refused or given up
    commission_gift_every: 10, //commissions to one artisan between two gifts
    contract_achievement_count: 50, //contracts and commissions handed in within one life for "Seasoned contractor"
    altar_coin_offering: 1000, //1 silver for a blessing at the temple altar
    altar_herb_offering: 5, //healing herbs for a blessing
    blessing_duration: 24*60, //in-game minutes of a blessing of the temple altar (before Piety)
    piety_xp_per_offering: 25, //per offering, ×2 for a greater one (a gem or a trophy)
    saints_book_donation: 1000, //1 silver to the priestess for "Lives of the saints" (data/dialogues.js; its textline says "1 silver")
    devout_offerings: 30, //offerings in all lives for the achievement "Devout"
    //magic (docs/magic.md, src/magic.js, spells in data/spells.js)
    //the numbers of magic are set with the combat balance model (combat_balance.js, magic_balance_report() in the dev console, M5)
    awakened_magic: 10, //magic of an awakened hero, before the race's multiplier (spell power is magic/10 × focus power × school);
                        //levels add as much magic as they add intuition, and Spellcasting, Mana control and Meditation multiply it
    awakened_max_mana: 60, //max mana of an awakened hero, before the race's multiplier
    mana_regen_percent: 0.5, //% of the max mana regenerated each minute once awakened
    awakened_mana_regen: 1.3, //flat mana regenerated each minute once awakened (in combat too: about one action a minute)
    meditation_mana_multiplier: 6, //mana regeneration while meditating
    mana_rich_locations: ["Nearby cave", "Canyon shrine"], //where meditating doubles that again (the wolf rats' magical energy; the shrine found by exploring, docs/world.md W2)
    sleeping_mana_multiplier: 3, //mana regeneration while sleeping
    meditation_mana_regen_per_level: 0.03, //flat mana per minute per level of Meditation, once awakened
    enemy_magic_resistance_share: 0.15, //magic resistance of an enemy without its own value: this share of its defense
    armor_magic_resistance_share: 0.3, //the hero's defense also counts for this share against magic damage, on top of their magic resistance (M4)
    unfocused_spell_power_share: 0.5, //focus power without a wand or staff in hand: this share of a focus of the tier of the weapon held (tier 1 unarmed)
    //foci, wands and staffs (M3, items.js add_foci(), magic.js get_focus_power()): a focus is made from a gem, so its tier is the gem's
    focus_power_by_tier: [7, 12, 18, 44, 58, 94, 150], //focus power of a focus of each tier (F to S) at 100% quality, before its rarity
    focus_attack_share: 0.6, //attack of a focus: this share of a long blade of the same tier (its blows deal magic damage, see combat.js)
    focus_affinity_bonus: 0.2, //spells of a focus's school (ruby Elementalism, emerald Mending, diamond Warding, amethyst Chronomancy)
    staff_spell_power_multiplier: 1.15, //a staff's focus power, compared to a wand with the same focus
    weapon_type_stats: { //stats of a wand or a staff on top of those of its components
        wand: {mana_efficiency: {multiplier: 1.15}},
        staff: {attack_speed: {multiplier: 0.75}},
    },
    mages_workshop_base_tier: 2, //the Mages' workshop's crafting and alchemy tier: this + the hero's rank in the Mages' guild, at most 7
    heal_cast_threshold: 0.6, //a healing spell in the loadout is cast below this share of max health
    spell_slots_base: 1, //spells in the combat loadout
    spell_slots_spellcasting_level: 10, //one more slot at this level of Spellcasting
    spell_slots_max: 4,
    mana_control_xp_per_mana: 0.5, //Mana control xp per point of mana spent
    awakening_fee: 5000, //5 silver paid to the magus for the awakening, as much as registering at the Adventurers' guild
    novice_grimoire_price: 1000, //1 silver for the magus's "Novice's grimoire" (teaches Clarity)
    awakening_meditation_level: 5, //Meditation needed for the test in the circle
    //the early awakening of Stillpeak cloister (docs/world.md, W6, data/regions/stillpeak.js): a harder test, a smaller offering
    cloister_vigil_meditation_level: 10, //Meditation needed to sit the abbot's vigil through
    cloister_awakening_fee: 3000, //3 silver offered to the cloister

    //hired workers (docs/workers.md, src/workers.js, data/workers.js), tuned with src/worker_balance.js (worker_balance_report())
    worker_grades: ["F", "E", "D", "C", "B", "A", "S"], //like the monster classes
    worker_grade_levels: {F: [6, 13], E: [13, 20], D: [17, 23], C: [22, 30], B: [31, 39], A: [39, 46], S: [46, 53]}, //skill level at hire, tuned with worker_balance_report()
    worker_hiring_fees: {F: 50, E: 200, D: 500, C: 1500, B: 5000, A: 12000, S: 20000}, //coin terms
    worker_hall_candidates: 4, //candidates a hall offers each week (a hall's count)
    worker_time_multiplier: 1.25, //a worker's time per attempt, compared to the hero's formula at the same level
    worker_shift: {from: 6, to: 18}, //hours of work
    worker_piece_share: 0.5, //each find costs this share of its base value, from the purse
    worker_unpaid_days: 3, //days without pay before a worker leaves
    worker_base_slots: 2, //workers employed at once
    workers_per_activity: 3, //workers posted to one activity at most
    stockpile_capacity_per_worker: 60, //units a site's stockpile holds per worker posted there
    //growth (H2): the level a worker can grow to, drawn in their grade's band (at least their level at hire), and the minutes of work a
    //level takes: worker_level_minutes × worker_level_growth^(levels above the hire level); tuned with worker_balance_report()
    worker_grade_potentials: {F: [12, 18], E: [18, 26], D: [24, 32], C: [30, 38], B: [38, 46], A: [46, 54], S: [52, 60]},
    worker_max_level: 60,
    worker_level_minutes: 1100,
    worker_level_growth: 1.08,
    worker_trait_chance: 0.6, //chance that a candidate has a trait (data/workers.js, worker_traits)
    worker_kind_share: 0.6, //share terms: the share of each find the worker keeps (they cost no coin)
    worker_min_share: 0.1, //the lowest share traits and Stewardship can bring a worker to
    stewardship_slot_levels: [10, 20, 30, 40], //Stewardship levels that each add a worker slot
    stewardship_trait_level: 10, //Stewardship level from which the halls and the tab show traits
    stewardship_potential_level: 20, //and potentials
    //logistics (H3): carters take a site's stockpile to the chest at these hours, for haul_fee_per_unit_hour × units × hours of the way
    //(at least an hour) and the tolls, from the purse; a garden hand (Herbalism, from grade worker_garden_grade) tends a garden
    haul_hours: [6, 18],
    haul_fee_per_unit_hour: 0.5,
    worker_garden_grade: "E",
    workers_per_garden: 1,
    //the world (H4): natives of a regional hall work at × worker_native_time_multiplier in its region and pay no heed to its hazards; a
    //hall's highest grade waits for the region's reputation tier worker_reputation_grade_tier, and from worker_reputation_share_tier its
    //people ask worker_reputation_share_cut less; after familiar_faces_days of days with workers in one life, the memory "Familiar faces"
    //(their traits and potentials are known); a candidate employed in an earlier life (regression_state.past_hands, the last
    //worker_past_hands_max) is hired without a fee and learns × worker_past_hand_xp_multiplier
    worker_native_time_multiplier: 0.9,
    worker_reputation_grade_tier: 300,
    worker_reputation_share_tier: 600,
    worker_reputation_share_cut: 0.05,
    familiar_faces_days: 10,
    worker_past_hands_max: 500,
    worker_past_hand_xp_multiplier: 1.5,
    crew_boss_workers: 6,
    many_hands_hires: 100,
    //location types that stop a worker who isn't a native of the place's region (H4); scorching, frozen, ashfall and gale only while
    //they weigh on the place (the heat, the cold, the ash, a gale)
    worker_hazard_types: ["scorching", "frozen", "ashfall", "gale", "aquatic", "submerged", "miasma", "bewildering", "eldritch"],
};


export {config};