"use strict";

import { current_game_time, is_night, format_time } from "./game_time.js";
import { item_templates, item_log, getItem, book_stats, rarity_multipliers, getArmorSlot, getItemFromKey, getItemRarity, get_book_effect, Weapon} from "./items.js";
import { loot_sold_count, market_region_mapping, recover_item_prices, trickle_market_saturations, set_loot_sold_count, capped_at } from "./market_saturation.js";
import { locations, favourite_locations, location_types, get_property_price } from "./data/locations.js";
import { claimed_reputation_tiers, get_reached_reputation_tier_ids, get_reputation_tier_entry, reputation_tier_names } from "./data/reputation_tiers.js";
import { skills, skill_stat_multipliers } from "./data/skills.js";
import { which_skills_affect_skill } from "./models/skill.js";
import { enemy_killcount, enemy_templates, tags_for_droprate_modifier_skills } from "./enemies.js";
import { is_in_trade, start_trade, cancel_trade, accept_trade, exit_trade,
         add_to_buying_list, remove_from_buying_list, add_to_selling_list, remove_from_selling_list} from "./trade.js";
import { character, 
         time_until_wet,
         cold_status_temperatures,
         time_until_cold,
         time_until_cold_when_wet,
         cold_status_effects,
         hero_id,
         } from "./data/character.js";
import { activities } from "./activities.js";
import { end_activity_animation, 
         update_displayed_character_inventory, update_displayed_trader_inventory, sort_displayed_inventory, sort_displayed_skills,
         update_displayed_money, log_message,
         update_displayed_combat_location, update_displayed_normal_location, update_displayed_garden,
         update_displayed_workers, update_displayed_stockpile, update_displayed_halls,
         log_loot, update_displayed_equipment,
         update_displayed_health, update_displayed_stamina,
         format_money, update_displayed_stats,
         update_displayed_effects, update_displayed_effect_durations,
         update_displayed_time, update_displayed_character_xp, 
         start_sleeping_display,
         create_new_skill_bar, update_displayed_skill_bar, update_displayed_skill_description,
         update_displayed_ongoing_activity, 
         remove_fast_travel_choice,
         create_new_bestiary_entry,
         start_reading_display,
         update_displayed_xp_bonuses, 
         update_displayed_skill_xp_gain, update_all_displayed_skills_xp_gain, update_displayed_stance_list, 
         update_displayed_stamina_efficiency, update_displayed_stance, update_displayed_faved_stances,
         update_gathering_tooltip,
         open_crafting_window,
         update_displayed_location_types,
         close_crafting_window,
         switch_crafting_recipes_page,
         switch_crafting_recipes_subpage,
         create_displayed_crafting_recipes,
         update_displayed_component_choice,
         update_displayed_material_choice,
         update_recipe_tooltip,
         update_displayed_crafting_recipes,
         update_item_recipe_visibility,
         update_item_recipe_tooltips,
         update_displayed_book,
         update_backup_load_button,
         update_other_save_load_button,
         set_game_action_finish_text,
         update_game_action_progress_bar,
         update_game_action_finish_button,
         update_displayed_storage_inventory,
         update_location_icon,
         skill_list,
         update_booklist_entry,
         update_displayed_temperature,
         update_displayed_quest,
         start_rain_animation,
         start_snow_animation,
         stop_background_animation,
         skill_category_order,
         update_displayed_total_price,
         start_stars_animation,
         update_export_button_tooltip,
         update_displayed_reputation,
         hide_loading_screen,
         set_loading_screen_versions,
         set_loading_screen_errors_warning,
         set_loading_screen_progress,
         hide_loading_text,
         show_play_button,
         set_loading_screen_warnings_warning,
         fill_action_box,
         update_bestiary_entry_killcount, update_bestiary_unknown_entries,
         update_bestiary_entry_tooltip,
         set_play_button_text,
         create_floating_effect,
         booklist_entry_divs,
         update_location_kill_count,
         change_completed_quest_visibility,
         update_fav_display,
         update_displayed_item_log,
         set_light_based_background_color,
         unassign_dynamic_messages,
         fill_character_bio,
         insert_HTML,
         log_location_xp,
         update_displayed_achievements,
         update_displayed_character_title,
         update_displayed_souls,
         update_limbo_screen,
         format_number,
         update_displayed_anchor_button,
         close_limbo_screen,
         get_property_benefits,
         notification_sources,
         remove_displayed_notification,
         add_achievement_to_display,
         sort_displayed_achievements,
         dialogue_div_to_talkable,
         get_article,
         update_bestiary_entry_name,
         update_displayed_guilds, update_displayed_atlas, update_displayed_passage_departures,
         update_displayed_contracts,
         update_displayed_mana,
         update_displayed_spells, update_displayed_spell_recasts,
        } from "./display.js";
import { update_displayed_fighters_stats, update_displayed_health_of_fighter, } from "./ui/combat_display.js";
import { compare_game_version, crafting_tags_to_skills, get_component_name, is_a_older_than_b, get_item_mapping, random_range, skill_consumable_tags, rtp, write_availability_status, npc_key_mapping, format_working_time } from "./misc.js";
import { stances } from "./combat_stances.js";
import { recipes, get_recipe_xp_value, get_component_stats } from "./crafting_recipes.js";
import { game_version, get_game_version } from "./game_version.js";
import { ActiveEffect, effect_templates, blessing_effects } from "./active_effects.js";
import { open_storage, close_storage, move_item_to_storage, remove_item_from_storage, player_storage, is_storage_open } from "./data/storage.js";
import { Verify_Game_Objects } from "./verifier.js";
import { process_conditions } from "./conditions.js";
import { item_count_rewards, claimed_item_count_rewards } from "./data/item_count_rewards.js";
import { get_soul_class, get_soul_value, get_monster_class, monster_classes, build_bestiary_report, format_bestiary_report } from "./data/monster_classes.js";
import { enemy_traits } from "./enemy_traits.js";
import { soul_upgrades } from "./data/soul_upgrades.js";
import { simulate_progression, format_progression_report } from "./balance_model.js";
import { simulate_combat_balance, format_combat_balance_report } from "./combat_balance.js";
import { simulate_affix_balance, format_affix_balance_report } from "./affix_balance.js";
import { build_worker_balance_report } from "./worker_balance.js";
import { regression_state, remember_past_hand, get_souls_for_kill, add_loop_souls, buy_upgrade, get_upgrade_bonuses, get_kept_material, close_loop, load_regression_state, build_regressed_save,
         wound_state, add_wound, heal_wounds, is_next_defeat_deadly, add_sleep_time, reset_sleep_streak, get_anchor_cost, set_anchor, release_anchor,
         get_anchor_slots, get_all_anchors, get_anchor_to_replace, release_spare_anchor, choose_destination,
         record_character_level, record_guild_rank, register_zone_clear, register_region_visit, add_region_rumour, get_max_wounds,
         get_active_challenges, has_challenge_rule, get_forbidden_slots, get_challenge_soul_multiplier, toggle_challenge, register_challenge_clear,
         get_hero_soul_class, get_earned_regression_achievements, remember, recover_lingering_souls, take_loop_souls,
         get_current_omens, get_omen_soul_multiplier, draw_omens, reroll_omen, start_omens, advance_omens,
         learn_world_event_outcome, get_imprint_slots, get_imprint_cost, get_saved_item_key, avenge_nemesis,
         get_resonance_cost, get_resonance_bonus, get_resonance_obstacle, resonate_with_life, register_dungeon_record,
         origin_state, get_wake_origin, choose_origin, get_life_origin_id, is_origin_available } from "./regression.js";
import { origins, village_origin_id } from "./data/origins.js";
import { loop_challenges } from "./data/loop_challenges.js";
import { memories } from "./data/memories.js";
import { guilds, get_guild_xp_for_rank, get_guild_rank_name } from "./data/guilds.js";
import { contract_boards, contract_templates } from "./data/contracts.js";
import { contract_state, load_contract_state, get_contract_slots, refresh_boards, get_board_offers, take_offer, refuse_offer, give_up_contract,
         get_delivery, is_contract_ready, advance_contracts, complete_contract, get_board_contracts } from "./contracts.js";
import { omens } from "./data/omens.js";
import { world_events, get_world_minutes, format_world_date } from "./data/world_events.js";
import { get_tide } from "./tides.js";
import { get_stir } from "./stir.js";
import { quests, questManager, active_quests } from "./quests.js";
import { is_location_type_active, get_active_types_key } from "./models/location.js";
import { get_current_temperature_smoothed, get_place_temperature, is_raining, has_rained_recently, is_hero_in_rain, is_sandstorm, is_hero_in_sandstorm, is_ashfall, is_gale, is_gale_now } from "./weather.js";
import { Pathfinder, speed_modifiers_from_skills, is_connection_open, get_connection_toll, is_passage_open } from "./pathfinding.js";
import { passages, passage_kinds, get_week_minute, format_week_minute } from "./data/passages.js";
import { waystones } from "./data/waystones.js";
import { waystone_state, is_waystone_attuned, attune_waystone, get_attuned_waystones, load_waystone_state } from "./waystones.js";
import { dungeon_floor_count } from "./data/dungeon.js";
import { dungeon_state, enter_dungeon, can_descend, go_down_one_floor, get_floor_fights, get_floor_rank, get_stratum, get_stratum_index, is_landing_floor,
         get_floor_relic, get_dungeon_landing, load_dungeon_state } from "./dungeon.js";
import { translationManager } from "./translation.js";
import { characterCreator } from "./character_creation.js";
import { config } from "./config.js";
import { gem_list, get_gem_bonus, get_next_gem_id, get_random_gem_id } from "./data/gems.js";
import { get_salvage_obstacle, get_salvage_result, get_salvage_xp } from "./salvage.js";
import { get_equipment_work_multipliers, can_have_affixes, roll_affixes, get_worn_major, get_affix_tier, get_reforge_state, get_reforge_offers } from "./affixes.js";
import { affix_essences, affix_families } from "./data/affixes.js";
import { property_upgrade_state, get_property_upgrade_effects, get_property_upgrade_obstacle, apply_property_upgrade, load_property_upgrades,
    get_material_matcher, format_upgrade_material } from "./properties.js";
import { property_upgrades } from "./data/property_upgrades.js";
import { garden_state, is_garden_available, get_plant_obstacle, plant_crop, tick_garden, harvest_plot, dig_up_plot, load_garden_state,
         get_garden_plots, roll_crop_yield } from "./garden.js";
import { get_crop_by_seed, crops, gardens } from "./data/garden.js";
import { worker_state, get_hall_candidates, get_location_halls, get_worker_slots, create_worker, get_worker, get_send_obstacle, set_worker_walking,
         dismiss_worker, tick_workers, take_stockpile, load_worker_state, get_stockpile_count, get_stockpile_capacity, count_workers_at,
         get_skill_tool_type, get_worker_unpaid_days, are_potentials_revealed, get_garden_obstacle, set_garden_availability_provider,
         set_garden_site_check, take_haul_hour, dispatch_haul, get_haul_fee, set_haul_order_state, set_extra_slots_provider,
         get_worker_share, get_piece_share, get_base_value, get_worker_skill_level, set_crew_knowledge_provider, set_past_hands_provider,
         raid_region_stockpiles } from "./workers.js";
import { worker_halls } from "./data/workers.js";
import { find_plain_route } from "./pathfinding.js";
import { inn_state, is_bed_rented, extend_rent, take_expired_rents, load_inn_state } from "./inns.js";
import { regions, get_location_region_id, is_night_at, is_timeless_place, get_place_school_bonus } from "./data/regions.js";
import { exploration_sites, discoveries } from "./data/exploration.js";
import { exploration_state, get_next_discovery, get_site_progress, mark_discovery_found, add_exploration_effort, is_discovery_found,
         is_discovery_charted, chart_discovery, get_region_discoveries, load_exploration_state } from "./exploration.js";
import { magic_state, set_magic_context_provider, set_school_place_bonus_provider, is_awakened, get_mana_regeneration, get_spell_power, get_spell_effect_duration, get_spell_mana_cost,
    get_spell_mana_spent, get_cast_obstacle, has_debuff, start_spell_cooldown, reset_spell_cooldowns, start_spell_recast, tick_spell_recasts, awaken,
    learn_spell, set_loadout_slot, toggle_keep_up, get_spells_to_keep_up, get_magic_save_data, load_magic_state,
    get_active_brand, get_brand_mana_cost, get_brand_damage } from "./magic.js";
import { set_work_context_provider, get_effective_station_tier } from "./work.js";
import { spells } from "./data/spells.js";
import NPCRegistry from "./data/npcs.js";
import { inventories } from "./components/inventory_component.js";
import { levels, availabilities } from "./data/component_references.js";
import { dialogues } from "./data/dialogues.js";
import { flag_to_status, status_to_flag } from "./components/availability_component.js";
import { height_values } from "./models/person.js";
import { playable_races } from "./races.js";
import { fill_availability_methods } from "./component_management.js";
import Combat from "./models/combat.js";
import { Rewards } from "./rewards.js";
import { ReputationManager } from "./reputation.js";
import { DataViewer } from "./mods/debug_screen.js";
import { traders } from "./data/traders.js";
import { dialogue_owners } from "./components/dialogue_component.js";
import { delayed_rewards } from "./delayed_rewards.js";
import { achievements } from "./data/achievements.js";
import { get_earned_bestiary_achievements, knowledge_levels } from "./bestiary_knowledge.js";
import { damage_kinds, get_enemy_weaknesses } from "./enemy_weaknesses.js";
import interactableRegistry from "./data/interactables.js";

fill_availability_methods();

const save_key = "save data";
const dev_save_key = "dev save data";
const backup_key = "backup save";
const dev_backup_key = "dev backup save";
const regression_key = "regression pending";
const dev_regression_key = "dev regression pending";
//the save a regression was made from, kept while in the limbo so the regression can be made again with another destination
const regression_source_key = "regression source";
const dev_regression_source_key = "dev regression source";

const global_flags = {
    is_gathering_unlocked: false,
    is_crafting_unlocked: false,
    is_strength_proved: false, //this role could be fulfilled by a quest, but it was originally added before that mechanic; besides, flags are cool and elegant
    is_mofu_mofu_enabled: true,
    is_guard_met: false, //village guard, for a few textlines
    is_hero_created: false, //changed after going through hero creation panel
    is_registered_adventurer: false, //joining the guild, unlocks some stuff
    are_temple_blessings_unlocked: false, //in case new blessings are added, easier to keep them available without redoing some dialogue
    does_know_about_ritual: false,
    is_memory_restored: false, //no use yet
    is_wolf_raid_repelled: false, //"Village outskirts" cleared during the "Wolf raid" world event, which decides how it ends
    is_slums_fever_contained: false, //remedies brought to the old woman during the "Fever in the slums" world event
    is_riverbank_reinforced: false, //the millers' riverbank reinforced before the "River flood" world event
    has_gardeners_calendar: false, //the "Gardener's calendar" was read (book rewards are replayed on load, so it comes back after a regression)
};
const flag_unlock_texts = {
    is_gathering_unlocked: "You have gained the ability to gather new materials! Remember to equip your tools first <br>[Note: equipped tools do not appear in inventory as you will be swapping them very rarely]",
    is_crafting_unlocked: "You have gained the ability to craft items and equipment!",
}

const play_button = document.getElementById("loading_screen_play_button");

const languages = {
    english: "english",
};

let language = languages.english;

let is_loading_error = false;


//some random stats to keep count of in case they ever become relevant
const game_stats = {
    total_playtime: 0, //in seconds
    total_deaths: 0,
    total_crafting_attempts: 0,
    total_crafting_successes: 0,
    total_kills: 0,
    total_crits_done: 0,
    total_crits_taken: 0,
    total_hits_done: 0,
    total_hits_taken: 0,
    strongest_hit: 0,
    gathered_materials: {},
    altar_offerings: 0, //offerings at the temple altar, in all lives (kept by a regression, like the other statistics)
    passages_taken: 0, //passages boarded, in all lives (docs/world.md, W3)
    waysteps: 0, //steps between waystones, in all lives (docs/world.md, W3)
    worker_gathered: {}, //item_id: count found by hired workers, in all lives (docs/workers.md)
    workers_hired: 0, //workers hired, in all lives (docs/workers.md)
}


//keeping the time to use it for export bonus
let last_rewarded_export = 0;

//textlines ("dialogue name:textline key") the hero has picked at least once; used for Curiosity skill xp
const picked_textlines = {};
//reputation given by textlines picked in this loop ("dialogue:textline": {region: amount}); textline rewards aren't replayed on load,
//unlike those of quests and location clears, so this is saved and added back (reset by a regression, like reputation)
const textline_reputation = {};

//world events of this loop (data/world_events.js): noticed and witnessed ones, and the outcomes of those that ended (event_id: outcome_id),
//are saved, and reset by a regression with the rest of the world; active ones are only kept to see when one starts or ends
const world_event_state = {noticed: {}, witnessed: {}, active: {}, outcomes: {}};
//set by run(): before it, the save is still being loaded and the world doesn't move
let has_game_started = false;
//set once a regression is saved: the page reloads, and nothing more can happen in this loop (another blow can still land before it does)
let is_regression_under_way = false;
//set by reload_page(), so that the save on hiding the page doesn't overwrite what a regression, an import or a reset just wrote
let is_page_reloading = false;

//temperature
let current_temperature = 20;
let was_active_types = ""; //which of the current place's types weighed on the hero at the last minute (W7: scorching, W8: submerged), to redraw when it changes

let rain_counter = 0;
const cold_status_counters = [0,0,0,0];

let was_raining = false;
let was_starry = false;

//current Combat object
let current_combat = null;

//current location
let current_location;

let current_activity;

let game_action_interval;
let game_action_tick;
let current_game_action;

//loot from currently active source (combat location or specific activity), used for display if dynamic loot logging option is enabled
const current_loot = {
    recent: {},
    total: {},
}

//xp from current combat zone
const current_xp = {
    recent: 0,
    total: 0,
    count: 0,
}

//time needed to travel from A to B
let travel_times = {};
let pathfinder;

//locations for fast travel
let unlocked_beds = {};

//resting, true -> health regenerates
let is_resting = true;

//sleeping, true -> health regenerates, timer goes up faster
let is_sleeping = false;
let is_free_anchor_pending = false; //set when loading a save from before anchors existed (see give_free_anchor)

let last_location_with_bed = null; //actually last location where player slept!
let last_combat_location = null;

//reading, either null or book name
let is_reading = null;

//ticks between saves, 60 = ~1 minute
const save_period = 60;
let save_counter = 0;

//ticks between backup saves, 60 = ~1 minute
const backup_period = 3600;
let backup_counter = 0;

//can be changed without reloading if dev mode is active, hence not a const
let tickrate = config.tickrate;

//accumulates deviations
let time_variance_accumulator = 0;
//all 3 used for calculating and adjusting tick durations
let time_adjustment = 0;
let start_date;
let end_date;

/**
 * {id, type}
 */
let current_dialogue_source = {};
const active_effects = {};
//e.g. health regen from food

const pending_rewards = {};

let selected_stance = stances["normal"];
let current_stance = stances["normal"];
const faved_stances = {};

const favourite_consumables = {};
//consumables that are to be used automatically if their effect runs out

const favourite_items = {};
//items to be displayed with "show faves" option in inventory

//stuff from options panel
const game_options = {
    uniform_text_size_in_action: false,
    auto_return_to_bed: true,
    hardcore_regression: false, //every defeat in combat is death (a regression) instead of a wound
    remember_message_log_filters: false,
    remember_sorting_options: false, //not in use?
    combat_disable_autoswitch: false,

    do_dynamic_loot_message: false, //aplies to location xp message as well

    auto_use_when_longest_runs_out: true, //can't actually be changed by a player; despite the name, it decides whether to first use longest-duration item or shortest-duration item
    use_uncivilised_temperature_scale: false, //true -> swap Celsius for Fahrenheit
    do_background_animations: false,
    change_background_color: false,
    skip_play_button: false, //not really skips, just automatically clicks it right after loading
    mofu_mofu_mode: true,
    do_enemy_onhit_animations: true,
    expo_threshold: 9,
    hide_max_level_skills: false,
    use_text_outlines_for_tooltips: true,
    use_text_outlines_for_bars: true,

    stop_crafting_on_material_change: true, //not changeable
};

let message_log_filters = {
    unlocks: true,
    events: true,
    combat: true,
    loot: true,
    crafting: true,
    background: true,
    workers: true,
};

//holds the stack of dialogues/textlines and actions/activities
const content_stack = [];
const content_stack_removal_options = {TOP: "top", ALL: "all"};


//character name
const name_field = document.getElementById("character_name_field");
name_field.value = character.name;
name_field.addEventListener("change", () => character.name = name_field.value.toString().trim().length>0?name_field.value:"Hero");

const time_field = document.getElementById("time_div");
time_field.innerText = current_game_time.toString();

const full_stats = character.getFullStats();

function option_uniform_textsize(option) {
    //doesn't really force same textsize, just changes some variables so they match
    const checkbox = document.getElementById("options_textsize");
    if(checkbox.checked || option) {
        game_options.uniform_text_size_in_action = true;    
        document.documentElement.style.setProperty('--options_action_textsize', '20px');
    } else {
        game_options.uniform_text_size_in_action = false;
        document.documentElement.style.setProperty('--options_action_textsize', '16px');
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_bed_return(option) {
    const checkbox = document.getElementById("options_bed_return");

    if(option !== undefined) {
        game_options.auto_return_to_bed = option;
        checkbox.checked = option;
    } else {
        game_options.auto_return_to_bed = checkbox.checked;
    }
}

/**
 * @param {Boolean} [option] value from a save; without it, the value comes from the checkbox (and turning it on asks for confirmation)
 */
function option_hardcore_regression(option) {
    const checkbox = document.getElementById("options_hardcore_regression");

    if(option !== undefined) {
        game_options.hardcore_regression = !!option;
        checkbox.checked = !!option;
    } else {
        if(checkbox.checked && !window.confirm("Hardcore: every defeat in combat will be death, which turns the hourglass. Wounds no longer protect you. Turn it on?")) {
            checkbox.checked = false;
        }
        game_options.hardcore_regression = checkbox.checked;
    }
}

function option_remember_filters(option) {
    const checkbox = document.getElementById("options_save_messagelog_settings");
    if(checkbox.checked || option) {
        game_options.remember_message_log_filters = true;
    } else {
        game_options.remember_message_log_filters = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;

        if(message_log_filters.unlocks){
            document.documentElement.style.setProperty('--message_unlocks_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_unlocks_display', 'none');
            document.getElementById("message_show_unlocks").classList.remove("active_selection_button");
        }

        if(message_log_filters.combat) {
            document.documentElement.style.setProperty('--message_combat_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_combat_display', 'none');
            document.getElementById("message_show_combat").classList.remove("active_selection_button");
        }

        if(message_log_filters.events) {
            document.documentElement.style.setProperty('--message_events_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_events_display', 'none');
            document.getElementById("message_show_events").classList.remove("active_selection_button");
        }

        if(message_log_filters.loot) {
            document.documentElement.style.setProperty('--message_loot_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_loot_display', 'none');
            document.getElementById("message_show_loot").classList.remove("active_selection_button");
        }

        if(message_log_filters.crafting) {
            document.documentElement.style.setProperty('--message_crafting_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_crafting_display', 'none');
            document.getElementById("message_show_crafting").classList.remove("active_selection_button");
        }

        if(message_log_filters.background) {
            document.documentElement.style.setProperty('--message_background_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_background_display', 'none');
            document.getElementById("message_show_background").classList.remove("active_selection_button");
        }

        if(message_log_filters.workers) {
            document.documentElement.style.setProperty('--message_workers_display', 'inline-block');
        } else {
            document.documentElement.style.setProperty('--message_workers_display', 'none');
            document.getElementById("message_show_workers").classList.remove("active_selection_button");
        }
    }
}

function option_combat_autoswitch(option) {
    const checkbox = document.getElementById("options_dont_autoswitch_to_combat");

    if(checkbox.checked || option) {
        game_options.disable_combat_autoswitch = true;
    } else {
        game_options.disable_combat_autoswitch = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_expo_threshold(option) {
    const input = document.getElementById("options_expo_threshold");

    game_options.expo_threshold = option || input.value || 0;

    if(option !== undefined) {
        input.value = option;
    }
    input.nextElementSibling.value = '1e'+game_options.expo_threshold;
}

function option_use_uncivilised_temperature_scale(option) {
    const checkbox = document.getElementById("options_use_uncivilised_temperature_scale");
    if(checkbox.checked || option) {
        game_options.use_uncivilised_temperature_scale = true;
    } else {
        game_options.use_uncivilised_temperature_scale = false;
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }

    update_displayed_temperature();
}

function option_do_background_animations(option) {
    const checkbox = document.getElementById("options_do_background_animations");
    if(checkbox.checked || option) {
        game_options.do_background_animations = true;
    } else {
        game_options.do_background_animations = false;
        stop_background_animation();
        
        window.removeEventListener("resize", start_snow_animation);
        window.removeEventListener("resize", start_rain_animation);
        window.removeEventListener("resize", start_stars_animation);
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_change_background_color(option) {
    const checkbox = document.getElementById("options_change_background_color");
    if(checkbox.checked || option) {
        game_options.change_background_color = true;
        set_light_based_background_color(!current_location.is_under_roof);
    } else {
        game_options.change_background_color = false;
        document.documentElement.style.setProperty('--background_opacity', 0);
    }

    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_skip_play_button(option) {
    const checkbox = document.getElementById("options_skip_play_button");
    if(checkbox.checked || option) {
        game_options.skip_play_button = true;
    } else {
        game_options.skip_play_button = false;
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_mofu_mofu_mode(option) {
    const checkbox = document.getElementById("options_mofu_mofu_mode");

    if(option !== undefined) {
        checkbox.checked = option;
    }

    if(checkbox.checked) {
        game_options.mofu_mofu_mode = true;
        global_flags.is_mofu_mofu_enabled = true;
    } else {
        game_options.mofu_mofu_mode = false;
        global_flags.is_mofu_mofu_enabled = false;
    }
}

function option_do_enemy_onhit_animations(option) {
    const checkbox = document.getElementById("options_do_enemy_onhit_animations");
    if(checkbox.checked || option) {
        game_options.do_enemy_onhit_animations = true;
    } else {
        game_options.do_enemy_onhit_animations = false;
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_hide_max_level_skills(option) {
    const checkbox = document.getElementById("options_hide_max_level_skills");
    if(checkbox.checked || option) {
        game_options.hide_max_level_skills = true;
        document.documentElement.style.setProperty('--maxxed_skill_display', 'none');
    } else {
        game_options.hide_max_level_skills = false;
        document.documentElement.style.setProperty('--maxxed_skill_display', 'block');
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_use_text_outlines_for_tooltips(option) {
    const checkbox = document.getElementById("options_tooltip_outline");
    if(checkbox.checked || option) {
        game_options.use_text_outlines_for_tooltips = true;
        document.documentElement.style.setProperty('--outline_white', document.documentElement.style.getPropertyValue("--outline_white_default"));
        document.documentElement.style.setProperty('--outline_black', document.documentElement.style.getPropertyValue("--outline_white_default"));
    } else {
        game_options.use_text_outlines_for_tooltips = false;
        document.documentElement.style.setProperty('--outline_white', '0');
        document.documentElement.style.setProperty('--outline_black', '0');
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_use_text_outlines_for_bars(option) {
    const checkbox = document.getElementById("options_bar_outline");
    if(checkbox.checked || option) {
        game_options.use_text_outlines_for_bars = true;
        document.getElementById("character_xp_value").classList.add("outline_black_static");
        document.getElementById("character_stamina_value").classList.add("outline_black_static");
        document.getElementById("character_mana_value").classList.add("outline_black_static");
        document.getElementById("character_health_value").classList.add("outline_black_static");
    } else {
        game_options.use_text_outlines_for_bars = false;
        document.getElementById("character_xp_value").classList.remove("outline_black_static");
        document.getElementById("character_stamina_value").classList.remove("outline_black_static");
        document.getElementById("character_mana_value").classList.remove("outline_black_static");
        document.getElementById("character_health_value").classList.remove("outline_black_static");
    }
    
    if(option !== undefined) {
        checkbox.checked = option;
    }
}

function option_do_dynamic_loot_message(option) {
    const checkbox = document.getElementById("options_dynamic_message");
    clear_loot_information(); //reset it in both cases

    if(option !== undefined) {
        checkbox.checked = option;
    }

    if(checkbox.checked) {
        game_options.do_dynamic_loot_message = true;
    } else {
        game_options.do_dynamic_loot_message = false;
    }
}


/**
 * Main translation wrapper. Supports 3 text placeholders:
 * 
 * {%param(value)%}, which requires additional array of params and inserts them at specified order
 * 
 * {%translation(key)%}, which is self explanatory
 * 
 * and {%dynamic(key)%}, which dynamically selects string based on the key, requires manual setup for each (see get_dynamic_translation function);
 * intended mostly for smaller text inserts based on age/race/gender/height
 * @param {*} text_id 
 * @param {*} params
 * @returns 
 */
function translate(text_id, params = []) {    
    let text = translationManager.getText(text_id, language);
    const regex = /\{%\s*(\w+)\s*(?:\(([^)]*)\))?\s*%\}/g; //scary stuff

    text = text.replace(regex, (_, name, value) => {
        if(name === "param") {
            return params[value] ?? "";
        } else if(name === "dynamic") {
            return get_dynamic_translation(value);
        } else if(name === "translation") {
            return translationManager.getText(value, language);
        }
    });

    return text;
}

function get_dynamic_translation(key) {
    const bio = character.getBioComponent();
    if(key === "gendered playful") {
        return bio.gender === "male" ? (bio.age === "middle-aged" ? "Jii-san" : "Onii-san") : (bio.age === "middle-aged" ? "Baa-san" : "Onee-san");
    } else if(key === "HeroName") {
        return character.name;
    }
}

function get_current_dialogue(alternative_source) {
    let target_registry;
    let source = alternative_source || current_dialogue_source;
    if(source.type === "npc") {
        target_registry = NPCRegistry;
    } else if(source.type === "interactable") {
        target_registry = interactableRegistry;
    } else {
        throw new Error(`Incorrect dialogue source type, "${source.type}" is not valid!`);
    }

    return target_registry.get(source.id).getDialogueComponent()
}

function update_pathing() {
    pathfinder = new Pathfinder();
    pathfinder.fill_connections(locations);
    travel_times = {};
    travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
}

/**
 * @returns {Boolean} true if some way between locations has start_conditions or a toll waived by conditions, which can change
 *                    with the hero's gear, skills or money, so the paths are found again before each departure
 *                    (a few hundred ways: cheap enough not to be cached, and content added later by mods is seen)
 */
function has_conditional_connections() {
    return Object.values(locations).some(location => location.connected_locations?.some(connection =>
                                                    connection.start_conditions || connection.travel_cost_waived));
}

let last_tide_state = null; //the tide at the last tick (tides.js), to see it turn

/**
 * when the tide turns (docs/world.md, W5), the ways that need low or high water open or close: the hero's location is drawn again
 */
function check_tide_turn() {
    const state = get_tide(current_game_time).state;
    if(state === last_tide_state) {
        return;
    }
    const was_known = last_tide_state !== null;
    last_tide_state = state;
    if(was_known) {
        refresh_conditional_ways();
    }
}

let last_gate_hour = null; //the in-game hour at the last tick, to see the places and ways that open with the time (W9) change
let last_gate_stir = null; //the Stir at the last tick (W11, stir.js), for the same
let time_gates = null; //those places and ways, found once (get_time_gates())
const time_condition_keys = ["hours", "season", "day_of_week", "moon_phase"];
const gate_condition_keys = [...time_condition_keys, "stir"]; //what the time gates watch: the time above, and the Stir below (W11)

/**
 * @param {Object|Array} conditions 
 * @param {Array} [keys] the condition keys to look for (time_condition_keys, the time above, by default)
 * @returns {Boolean} some of them read the time (the hour, the season, the day of the week, the moon)
 */
function has_time_condition(conditions, keys = time_condition_keys) {
    return [conditions].flat().filter(Boolean).some(condition => keys.some(key => condition[key] !== undefined));
}

/**
 * @returns {Object} {locations: [location], connections: [{from, connection}]}: the places whose own start_conditions read the time (W9: the
 *          Aurora fields, only at night) and the ways whose conditions do (the frozen lake, only in winter)
 */
function get_time_gates() {
    if(time_gates) {
        return time_gates;
    }
    time_gates = {locations: [], connections: []};
    Object.values(locations).forEach(location => {
        if(has_time_condition(location.getAvailabilityComponent?.()?.start_conditions, gate_condition_keys)) {
            time_gates.locations.push(location);
        }
        (location.connected_locations || []).forEach(connection => {
            if(has_time_condition(connection.start_conditions, gate_condition_keys) || has_time_condition(connection.alternative_conditions, gate_condition_keys)) {
                time_gates.connections.push({from: location, connection});
            }
        });
    });
    return time_gates;
}

/**
 * places and ways that open and close with the time (W9) or the Stir (W11): on each new hour and each turn of the Stir, if one of them
 * changed, finds the paths again, sends the hero out of a zone that has just closed (to its parent location), and redraws the location
 * if one of them is next to it and nothing is shown on top of it
 */
function check_time_gates() {
    const hour = current_game_time.hour;
    const stir = get_stir(current_game_time).state;
    if(hour === last_gate_hour && stir === last_gate_stir) {
        return;
    }
    const was_known = last_gate_hour !== null;
    last_gate_hour = hour;
    last_gate_stir = stir;
    const gates = get_time_gates();
    if(!was_known || (!gates.locations.length && !gates.connections.length) || !current_location) {
        return;
    }
    const context = get_context();
    const key = gates.locations.map(location => location.canBeStarted(context) ? 1 : 0).join("")
              + "|" + gates.connections.map(({connection}) => is_connection_open(connection, context) ? 1 : 0).join("");
    if(key === check_time_gates.last_key) {
        return;
    }
    const was_first_key = check_time_gates.last_key === undefined;
    check_time_gates.last_key = key;
    if(was_first_key) {
        return;
    }
    if(pathfinder) {
        update_pathing();
    }
    if(current_location.tags.combat_zone && current_location.parent_location && gates.locations.includes(current_location) && !current_location.canBeStarted(context)) {
        log_message(current_location.close_text || `${current_location.name} closes around you, and you make your way back`, "location_unlocked");
        change_location({location_id: current_location.parent_location.id});
        return;
    }
    const is_next_to = gates.locations.some(location => current_location.connected_locations?.some(connection => connection.location === location))
                    || gates.connections.some(({from}) => from === current_location);
    if(is_next_to && current_location.tags.safe_zone && content_stack.length === 0 && !is_in_trade() && !is_sleeping && !is_reading && !current_dialogue_source?.id && !current_game_action) {
        reload_normal_location();
    }
}

let gale_throw_state = {location_id: null, next_roll: null}; //when the gale may next throw the hero (W13, check_gale_throw())

/**
 * @param {Object} location
 * @returns {Number} the chance that a gale throws the hero off that place at a roll: the place's gale_throw.chance, lowered by Equilibrium
 *          (none at its highest level), 0 when nothing would throw them (no gale, or a footing that holds)
 */
function get_gale_throw_chance(location = current_location) {
    const throw_data = location?.gale_throw;
    if(!throw_data || location !== current_location || !is_gale_now()) {
        return 0;
    }
    const equilibrium = skills["Equilibrium"];
    const share = equilibrium ? Math.min(1, equilibrium.getCurrentLvl() / equilibrium.max_level) : 0;
    return throw_data.chance * (1 - share);
}

/**
 * the floating isles (docs/world.md, W13): while a gale blows on a place that has a gale_throw ({to: [location ids], chance, text}), and the
 * hero's footing doesn't hold (is_gale_now()), it may throw them off: config.gale_throw_grace_minutes after they arrive or the gale rises,
 * then every config.gale_throw_interval minutes, get_gale_throw_chance(); a thrown hero loses config.gale_throw_health_share of their
 * health (never the last of it), the fight is over, and they land on one of the places of `to` that's open to them
 */
function check_gale_throw() {
    const throw_data = current_location?.gale_throw;
    if(!throw_data || is_regression_under_way || !is_gale_now()) {
        gale_throw_state = {location_id: null, next_roll: null};
        return;
    }
    const now = get_world_minutes(current_game_time);
    if(gale_throw_state.location_id !== current_location.id || gale_throw_state.next_roll === null) {
        gale_throw_state = {location_id: current_location.id, next_roll: now + config.gale_throw_grace_minutes};
        return;
    }
    if(now < gale_throw_state.next_roll) {
        return;
    }
    gale_throw_state.next_roll = now + config.gale_throw_interval;
    if(Math.random() >= get_gale_throw_chance()) {
        return;
    }
    const context = get_context();
    const landings = (throw_data.to || []).filter(id => locations[id] && locations[id].canBeStarted(context));
    if(landings.length === 0) {
        return;
    }
    const landing = landings[Math.floor(Math.random() * landings.length)];
    const loss = Math.min(full_stats.health - 1, full_stats.max_health * config.gale_throw_health_share);
    if(loss > 0) {
        update_health({ammount_to_loose: loss, add_xp: false});
    }
    log_message(throw_data.text || `The gale tears you off ${current_location.name} and throws you through the air, and you land, hard, on ${locations[landing].name}`, "location_unlocked");
    //a one-time reward, not a repeated gain: no cap on single gains (levelable_component.js)
    add_xp_to_skill({skill: skills["Equilibrium"], xp_to_add: config.gale_throw_equilibrium_xp, cap_gained_xp: false});
    gale_throw_state = {location_id: null, next_roll: null};
    change_location({location_id: landing, skip_travel_time: true});
}

let stat_gate_state = null; //{location_id, key}: the ways out of the hero's location that need stats (W9), open (1) or not, at the last tick

/**
 * ways that need stats (W9: the north road, cold tolerance) open and close with what the hero wears and the effects on them (a hot meal
 * wears off): each tick, where the hero stands, sees if one of them changed, and if so finds the paths again and redraws
 */
function check_stat_gates() {
    const gated = current_location?.tags.safe_zone ? (current_location.connected_locations || []).filter(connection =>
        [connection.start_conditions, ...(connection.alternative_conditions || [])].some(conditions => conditions?.stats)) : [];
    if(!gated.length) {
        stat_gate_state = null;
        return;
    }
    const context = get_context();
    const key = gated.map(connection => is_connection_open(connection, context) ? 1 : 0).join("");
    if(stat_gate_state?.location_id === current_location.id && stat_gate_state.key !== key) {
        refresh_conditional_ways();
    }
    stat_gate_state = {location_id: current_location.id, key};
}

/**
 * the ways out of the hero's location that have conditions may have opened or closed (a skill level, a piece of gear): finds the paths
 * again and redraws the location if nothing is shown on top of it
 */
function refresh_conditional_ways() {
    if(!pathfinder || !current_location?.tags.safe_zone || !current_location.connected_locations?.some(connection => connection.start_conditions || connection.travel_cost_waived)) {
        return;
    }
    update_pathing();
    if(content_stack.length === 0 && !is_in_trade() && !is_sleeping && !is_reading && !current_dialogue_source?.id && !current_game_action) {
        reload_normal_location();
    }
}

const passage_origins = new Set(Object.values(passages).map(passage => passage.from)); //places where a passage leaves (W3)
let passage_paths_cache = null; //{pathfinder, location_id, minute, distances}: the paths with passages found last (docs/world.md, W3)

/**
 * @returns {Object|null} {target id: minutes} from where the hero stands, passages and their waits included (docs/world.md, W3),
 *                        or null if no passage runs for the hero
 */
function get_passage_travel_times() {
    if(!pathfinder || !current_location || !pathfinder.has_passages()) {
        return null;
    }
    const minute = get_world_minutes(current_game_time);
    if(passage_paths_cache?.pathfinder === pathfinder && passage_paths_cache.location_id === current_location.id && passage_paths_cache.minute === minute) {
        return passage_paths_cache.distances;
    }
    const distances = pathfinder.find_shortest_paths(current_location.id, {with_passages: true, start_week_minute: get_week_minute(current_game_time)});
    passage_paths_cache = {pathfinder, location_id: current_location.id, minute, distances};
    return distances;
}

/**
 * the fastest way from where the hero stands, for fast travel and the atlas: by road, or by passages when they are faster (with the wait
 * for their departures, docs/world.md, W3)
 * @param {String} location_id 
 * @returns {Object} {time, cost (tolls and fares), steps (of the route with passages), passages (ids), with_passages}
 */
function get_best_travel(location_id) {
    const road_time = travel_times[current_location?.id]?.[location_id] ?? Infinity;
    const road = {time: road_time, cost: pathfinder?.get_travel_cost(current_location?.id, location_id) || 0, steps: [], passages: [], with_passages: false};
    const by_passage = get_passage_travel_times();
    if(!by_passage || !(by_passage[location_id] < road_time)) {
        return road;
    }
    const steps = pathfinder.get_route(current_location.id, location_id, {with_passages: true});
    const used = steps.filter(step => step.passage).map(step => step.passage);
    if(used.length === 0) {
        return road;
    }
    return {time: by_passage[location_id], cost: pathfinder.get_travel_cost(current_location.id, location_id, {with_passages: true}),
            steps, passages: used, with_passages: true};
}

/**
 * boards a passage that leaves from where the hero stands (docs/world.md, W3): pays the fare, waits for the departure, then travels its
 * duration, and arrives
 * @param {String} passage_id 
 */
function take_passage(passage_id) {
    const passage = passages[passage_id];
    if(!passage || current_location?.id !== passage.from || !current_location.tags.safe_zone) {
        return;
    }
    const target = locations[passage.to];
    if(!target?.canBeStarted(get_context())) {
        return;
    }
    if(!pathfinder) {
        update_pathing();
    }
    if(!is_passage_open(passage)) {
        log_message(`${passage.name.charAt(0).toUpperCase() + passage.name.slice(1)} won't take you${passage.conditions_text ? ` (${passage.conditions_text})` : ""}`, "location_unlocked");
        return;
    }
    if(character.money < passage.fare) {
        log_message(`You can't pay the fare of ${format_money(passage.fare)} for ${passage.name}`, "location_unlocked");
        return;
    }
    if(current_activity) {
        end_activity();
    }
    character.money -= passage.fare;
    update_displayed_money();

    const wait = passage.getWait(get_week_minute(current_game_time));
    const verb = passage_kinds[passage.kind]?.verb || "board";
    log_message(`${wait >= 1 ? `You wait ${format_time({time: {minutes: wait}})}, then ${verb}` : `You ${verb}`} ${passage.name} to ${target.name}`
              + (passage.fare > 0 ? ` (${format_money(passage.fare)})` : ""), "message_travel");
    record_passage_taken(passage);
    progress_time({value: wait + passage.duration, source: "travel"});
    //habit skill: the minutes on the way, not the wait (a sum of one gain per minute, so not capped as a single gain)
    add_xp_to_skill({skill: skills["Wanderlust"], xp_to_add: passage.duration, cap_gained_xp: false});
    change_location({location_id: passage.to, skip_travel_time: true});
}

/**
 * counts a passage taken (game_stats.passages_taken) and reports it
 * @param {Passage} passage 
 */
function record_passage_taken(passage) {
    game_stats.passages_taken = (game_stats.passages_taken || 0) + 1;
    report_game_event("passage", {passage_id: passage.id, kind: passage.kind, from: passage.from, to: passage.to});
    if(game_stats.passages_taken >= config.seasoned_traveller_passages) {
        process_rewards({rewards: {achievements: ["Seasoned traveller"]}, source_type: "location", source_name: passage.from});
    }
}

/**
 * @returns {Number} waystone shards the hero carries (docs/world.md, W3)
 */
function get_waystone_shard_count() {
    return Object.values(character.getItems()).filter(stack => stack.item.id === "Waystone shard").reduce((sum, stack) => sum + stack.count, 0);
}

/**
 * @returns {Object} what a Waystep would take now: {mana} once awakened with enough of it, else {shard: true} with a shard, else
 *                   {missing: true}; mana goes first, so a mage keeps the shards
 */
function get_waystep_cost() {
    if(is_awakened() && full_stats.mana >= config.waystep_mana_cost) {
        return {mana: config.waystep_mana_cost};
    }
    if(get_waystone_shard_count() > 0) {
        return {shard: true};
    }
    return {missing: true};
}

/**
 * attunes the hero to the waystone where they stand (docs/world.md, W3), if its conditions hold
 */
function attune_to_waystone() {
    const waystone = waystones[current_location?.id];
    if(!waystone || is_waystone_attuned(waystone.location_id)) {
        return;
    }
    if(waystone.attune_conditions && !process_conditions([waystone.attune_conditions], get_context())) {
        log_message(`You lay your hand on ${waystone.name}, but it stays cold: ${waystone.attune_conditions_text}`, "location_unlocked");
        return;
    }
    attune_waystone(waystone.location_id);
    const count = get_attuned_waystones().length;
    log_message(`You lay your hand on ${waystone.name}. It hums, and you feel the other stones you know, far away`
              + (count > 1 ? ` (${count} stones attuned)` : ""), "location_unlocked");
    report_game_event("attune", {location_id: waystone.location_id});
    if(count === Object.keys(waystones).length) {
        process_rewards({rewards: {achievements: ["Stonewalker"]}, source_type: "location", source_name: waystone.location_id});
    }
    if(content_stack.length === 0 && !is_in_trade() && !is_sleeping && !is_reading && !current_dialogue_source?.id && !current_game_action) {
        reload_normal_location();
    }
}

/**
 * goes from the attuned waystone where the hero stands to another attuned one at once (docs/world.md, W3), for mana or a shard
 * @param {String} location_id where the other stone stands
 */
function waystep(location_id) {
    const here = current_location?.id;
    if(!waystones[here] || !is_waystone_attuned(here) || location_id === here || !is_waystone_attuned(location_id)) {
        return;
    }
    if(!locations[location_id]?.canBeStarted(get_context())) {
        log_message(`${waystones[location_id].name} doesn't answer: the way there is closed`, "location_unlocked");
        return;
    }
    const cost = get_waystep_cost();
    if(cost.missing) {
        log_message(`Stepping between the stones takes ${is_awakened() ? `${config.waystep_mana_cost} mana or ` : ""}a waystone shard`, "location_unlocked");
        return;
    }
    if(current_activity) {
        end_activity();
    }
    if(cost.mana) {
        full_stats.mana = Math.max(0, full_stats.mana - cost.mana);
        update_displayed_mana();
    } else {
        remove_matching_items(item => item.id === "Waystone shard", 1);
    }
    log_message(`You step into ${waystones[here].name} and out of ${waystones[location_id].name}`
              + (cost.mana ? ` (${cost.mana} mana)` : " (a waystone shard crumbles)"), "message_travel");
    game_stats.waysteps = (game_stats.waysteps || 0) + 1;
    report_game_event("waystep", {from: here, to: location_id});
    progress_time({value: config.waystep_minutes, source: "travel"});
    change_location({location_id, skip_travel_time: true});
}

/**
 * Changes current_location value without triggering a full location change
 * @param {String} location_key 
 */
function change_current_location(location_key) {
    current_location = locations[location_key];
}

/**
 * 
 * @param {Object} params
 * @param {Event} params.event
 * @param {Boolean} params.skip_combat used to not call start_combat function, used in loading as it's only called after 'PLAY' button is clicked
 */
function change_location({location_id, event, skip_travel_time = false, do_quest_events = true, skip_combat = false, fast_travel = false}) {
    if(event?.target.classList.contains("fast_travel_removal_button")) {
        return;
    }

    const previous_location = current_location;
    let location = locations[location_id] || current_location;

    if(location_id !== current_location?.name && !location.canBeStarted(get_context())) {
        //refuse to change location if it's finished and it's not the current one
        return;
    }

    //ways that open or close with the hero's gear, skills or money (docs/world.md, W1) are checked again before each departure
    if(previous_location && previous_location.id !== location.id && pathfinder && has_conditional_connections()) {
        update_pathing();
    }

    //a way that closed since it was drawn (docs/world.md, W1) can't be taken, unless there's another way there
    if(previous_location && previous_location.id !== location.id && !skip_travel_time) {
        const direct = previous_location.connected_locations?.find(connection => connection.location === location);
        if(direct && !is_connection_open(direct) && !Number.isFinite(travel_times[previous_location.id]?.[location.id])) {
            log_message(`The way to ${location.name} is closed to you${direct.conditions_text ? ` (${direct.conditions_text})` : ""}`, "location_unlocked");
            return;
        }
    }

    //fast travel takes passages when they are faster, with their waits and fares (docs/world.md, W3); without the money for the fares,
    //the hero goes by road if there's one
    let passage_travel = null;
    if(fast_travel && previous_location && previous_location.id !== location.id && !skip_travel_time) {
        const best = get_best_travel(location.id);
        if(best.with_passages) {
            if(character.money >= best.cost) {
                passage_travel = best;
            } else if(!Number.isFinite(travel_times[previous_location.id]?.[location.id])) {
                log_message(`You can't pay the fares of ${format_money(best.cost)} on the way to ${location.name}`, "location_unlocked");
                return;
            } else {
                log_message(`You can't pay the fares of ${format_money(best.cost)}, so you go to ${location.name} on foot`, "message_travel");
            }
        }
    }

    //tolls along the way are paid on departure
    const toll = (previous_location && previous_location.id !== location.id && !skip_travel_time) 
                    ? (passage_travel ? passage_travel.cost : (pathfinder?.get_travel_cost(previous_location.id, location.id) || 0)) : 0;
    if(toll > 0) {
        if(character.money < toll) {
            log_message(`You can't pay the toll of ${format_money(toll)} on the way to ${location.name}`, "location_unlocked");
            return;
        }
        character.money -= toll;
        update_displayed_money();
        if(passage_travel) {
            const fares = passage_travel.passages.reduce((sum, passage_id) => sum + (passages[passage_id]?.fare || 0), 0);
            if(toll - fares > 0) {
                log_message(`You pay a toll of ${format_money(toll - fares)} on the way to ${location.name}`, "message_travel");
            }
        } else {
            log_message(`You pay a toll of ${format_money(toll)} on the way to ${location.name}`, "message_travel");
        }
    }
    if(passage_travel) {
        passage_travel.steps.filter(step => step.passage).forEach(step => {
            const passage = passages[step.passage];
            const verb = passage_kinds[passage.kind]?.verb || "board";
            log_message(`${step.wait >= 1 ? `You wait ${format_time({time: {minutes: step.wait}})}, then ${verb}` : `You ${verb}`} ${passage.name}`
                      + ` to ${locations[passage.to]?.name || passage.to}` + (passage.fare > 0 ? ` (${format_money(passage.fare)})` : ""), "message_travel");
            record_passage_taken(passage);
        });
    }

    if(current_combat) {
        end_combat();
    }

    if(!location) {
        throw `No such location as "${location_id}"`;
    }

    //a fight in several phases (the first weaver) starts over when the hero leaves before winning it
    if(previous_location?.resets_progress_on_leave && previous_location.id !== location.id) {
        previous_location.enemy_groups_killed -= previous_location.enemy_groups_killed % previous_location.enemy_count;
    }
    //broken time (docs/world.md, W14): the last fight won there is taken back, and comes again
    if(previous_location?.replays_last_fight && previous_location.id !== location.id && previous_location.replay_last_fight()) {
        log_message(`As you leave ${previous_location.name}, time unwinds behind you: the last fight you won there hasn't happened yet`, "message_travel");
    }

    if(do_quest_events) {
        do_quest_event({
            quest_event_type: "enter_location",
            quest_event_target: location.id,
            quest_event_count: 1,
        });
    } 

    if(typeof current_location !== "undefined" && current_location.id !== location.id){
        //so it's not called when initializing the location on page load or on reloading current location due to new unlocks
        const region_id = get_location_region_id(location);
        if(region_id && region_id !== get_location_region_id(current_location) && regions[region_id]) {
            log_message(`[ ${translate(regions[region_id].name)} ]`, "message_travel");
        }
        log_message(`[ Entering ${location.name} ]`, "message_travel");
    }

    if(location.crafting) {
        update_displayed_crafting_recipes();
    }

    clear_loot_information();

    //going down into the Undercroft starts below the deepest landing (docs/world.md, W4); a save loaded there stays on its floor
    if(location.is_dungeon && previous_location && previous_location.id !== location.id) {
        enter_dungeon();
        log_message(`You go down into the Undercroft, to floor ${dungeon_state.floor}`, "message_travel");
    }
    
    current_location = location;

    //broken time (W14): a school's spells cost and do something else in a region with school_bonuses, so the "Magic" tab shows them anew
    const bonus_region = place => regions[get_location_region_id(place)]?.school_bonuses;
    if(previous_location && is_awakened() && (Object.keys(bonus_region(previous_location) || {}).length || Object.keys(bonus_region(location) || {}).length)
       && get_location_region_id(previous_location) !== get_location_region_id(location)) {
        update_displayed_spells();
    }

    if(!pathfinder) {
        pathfinder = new Pathfinder();
        pathfinder.fill_connections(locations);
    }

    if(!travel_times[current_location.id]) {
        travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
    }

    if(previous_location && !skip_travel_time) {
        const travel_time = passage_travel ? passage_travel.time : travel_times[previous_location.id][current_location.id];
        progress_time({value: travel_time, source: "travel"});
        //habit skill: each minute of travel, not the waits for passages
        const waits = passage_travel ? passage_travel.steps.reduce((sum, step) => sum + (step.wait || 0), 0) : 0;
        if(travel_time - waits > 0 && Number.isFinite(travel_time)) {
            //a sum of one gain per minute of travel, so not capped as a single gain
            add_xp_to_skill({skill: skills["Wanderlust"], xp_to_add: travel_time - waits, cap_gained_xp: false});
        }
    }

    update_displayed_temperature();
    if(game_options.change_background_color) {
        set_light_based_background_color(!current_location.is_under_roof);
    }
    
    character.updateStatsAndDisplay();

    if(current_location.tags.safe_zone) { 
        update_displayed_normal_location(current_location);
    } else {
        update_displayed_combat_location(current_location);
        if(!skip_combat) {
            start_combat();
        }

        if(!current_location.is_challenge) {
            last_combat_location = current_location.id;
        }
    }

    if(current_location.housing?.isUnlocked()) {
        unlocked_beds[location_id] = true;
    }

    process_rewards({rewards: current_location.entrance_rewards});
    visit_current_region();
    find_charted_discoveries(location_id);
    check_lingering_souls();
    check_world_events();
}

/**
 * records the first visit of the hero's region in all lives (docs/world.md, W1), which gives souls in a region with first_visit_souls
 */
/**
 * @returns {Function} (conditions) => Boolean, for the conditions of discoveries and gardens
 */
function get_conditions_checker() {
    const context = get_context();
    return (conditions) => !!process_conditions([conditions || {}], context);
}

/**
 * @returns {Object} {rate, skill, wanderlust, dark, rain}: effort of a minute of exploring where the hero is, and its factors
 */
function get_exploration_rate() {
    const skill = character.getTotalSkillCoefficient({skill_id: "Exploration", scaling_type: "multiplicative"}) || 1;
    const wanderlust = 1 / (character.getTotalSkillCoefficient({skill_id: "Wanderlust", scaling_type: "multiplicative"}) || 1);
    let dark = 1;
    if(current_location && (current_location.light_level === "dark" || (current_location.light_level === "normal" && is_night_at(current_location)))) {
        //Night vision lightens the dark, up to no penalty at its max level
        const night_vision = skills["Night vision"];
        const share = night_vision ? Math.min(1, character.getTotalSkillLevel("Night vision") / night_vision.max_level) : 0;
        dark = config.exploration_dark_multiplier + (1 - config.exploration_dark_multiplier) * share;
    }
    const rain = (current_location && !current_location.is_under_roof && is_hero_in_rain()) ? config.exploration_rain_multiplier : 1;
    //a sandstorm (W7, weather.js) hides what's a few steps away
    const sandstorm = is_hero_in_sandstorm() ? config.exploration_sandstorm_multiplier : 1;
    return {rate: skill * wanderlust * dark * rain * sandstorm, skill, wanderlust, dark, rain, sandstorm};
}

/**
 * @param {Discovery} discovery 
 * @returns {Boolean} true if what it gives is had already (its place, its gathering or its lines were unlocked another way, e.g. by
 *                    "Remembered paths"), so it's found without any effort
 */
function is_discovery_already_had(discovery) {
    if(discovery.kind === "location") {
        return !!locations[discovery.target]?.isUnlocked();
    }
    if(discovery.kind === "resource") {
        return !!locations[discovery.location_id]?.activities?.[discovery.target]?.isUnlocked();
    }
    if(discovery.kind === "textline") {
        const dialogue = dialogues[discovery.target?.dialogue];
        return !!dialogue && (discovery.target.lines || []).every(line => dialogue.textlines[line]?.isUnlocked() || dialogue.textlines[line]?.isFinished());
    }
    return false;
}

/**
 * @param {String} location_id 
 * @returns {Discovery|null} the next discovery to find at that place; those already had are marked found on the way
 */
function get_next_discovery_at(location_id) {
    if(!location_id || !exploration_sites[location_id]) {
        return null;
    }
    const are_conditions_met = get_conditions_checker();
    let next = get_next_discovery(location_id, are_conditions_met);
    while(next && is_discovery_already_had(next)) {
        mark_discovery_found(next.id);
        next = get_next_discovery(location_id, are_conditions_met);
    }
    return next;
}

/**
 * @param {Discovery} discovery 
 * @returns {Object} what finding it gives: its kind's reward, then its own rewards
 */
function get_discovery_rewards(discovery) {
    const rewards = {...discovery.rewards};
    if(discovery.kind === "location") {
        rewards.locations = [...(rewards.locations || []), {location: discovery.target}];
    } else if(discovery.kind === "resource") {
        rewards.activities = [...(rewards.activities || []), {location: discovery.location_id, activity: discovery.target}];
    } else if(discovery.kind === "item") {
        rewards.items = [...(rewards.items || []), ...discovery.target];
    } else if(discovery.kind === "textline") {
        rewards.textlines = [...(rewards.textlines || []), {dialogue: discovery.target.dialogue, lines: [...discovery.target.lines]}];
    }
    return rewards;
}

/**
 * gives what a discovery gives (it's marked found already)
 * @param {Discovery} discovery 
 * @param {Object} [options]
 * @param {Boolean} [options.was_charted] it was charted before this find
 */
function give_discovery(discovery, {was_charted = false} = {}) {
    log_message(`Discovered: ${discovery.name}${was_charted ? " (you knew where to look)" : ""}${discovery.text ? `. ${discovery.text}` : ""}`, "location_unlocked");
    process_rewards({rewards: get_discovery_rewards(discovery), source_type: "discovery", source_name: discovery.name, inform_overall: true});
    report_game_event("discover", {discovery_id: discovery.id, kind: discovery.kind, deep: discovery.deep, location_id: discovery.location_id,
                                   region: get_location_region_id(locations[discovery.location_id])});
    check_charted_progress();
    if(document.getElementById("atlas_box_div")?.style.display === "block") {
        update_displayed_atlas();
    }
}

/**
 * @param {Location} location 
 * @returns {Boolean} whether a survey contract (docs/world.md, W2) of its region is taken and not done yet
 */
function has_unfinished_survey(location) {
    if(!location) {
        return false;
    }
    const region_id = get_location_region_id(location);
    return contract_state.active.some(contract => contract_templates[contract.template_id]?.kind === "survey"
                                                && contract_templates[contract.template_id].target.region === region_id && contract.progress < contract.count);
}

/**
 * gives the memories of the regions whose discoveries are all charted, and the achievement "Cartographer"
 */
function check_charted_progress() {
    const new_memories = Object.values(regions).filter(region => region.charted_memory && memories[region.charted_memory]
                                                             && !regression_state.memories?.[region.charted_memory])
                                               .filter(region => {
                                                   const list = get_region_discoveries(region.id, get_location_region_id, locations);
                                                   return list.length && list.every(discovery => is_discovery_charted(discovery.id));
                                               })
                                               .map(region => region.charted_memory);
    if(new_memories.length) {
        process_rewards({rewards: {memories: new_memories}, source_type: "exploration", source_name: "exploration"});
    }
    //a region's own achievement for charting it (docs/world.md, W5), also for a hero who had its memory before the achievement existed
    const new_achievements = Object.values(regions).filter(region => region.charted_achievement && achievements[region.charted_achievement]
                                                                   && !achievements[region.charted_achievement].isFinished()
                                                                   && regression_state.memories?.[region.charted_memory])
                                                   .map(region => region.charted_achievement);
    if(new_achievements.length) {
        process_rewards({rewards: {achievements: new_achievements}, source_type: "exploration", source_name: "exploration"});
    }
    const charted_count = Object.keys(regression_state.charted || {}).filter(id => discoveries[id]).length;
    if(achievements["Cartographer"] && !achievements["Cartographer"].isFinished() && charted_count >= config.cartographer_discoveries) {
        process_rewards({rewards: {achievements: ["Cartographer"]}, source_type: "exploration", source_name: "exploration"});
    }
}

/**
 * with the memory of a region charted (data/regions.js, charted_memory), arriving at one of its places finds there at once what was
 * charted, as long as its conditions hold
 * @param {String} location_id 
 */
function find_charted_discoveries(location_id) {
    const site = exploration_sites[location_id];
    if(!site || !has_game_started || regression_state.is_in_limbo) {
        return;
    }
    const memory = regions[get_location_region_id(locations[location_id])]?.charted_memory;
    if(!memory || !regression_state.memories?.[memory]) {
        return;
    }
    const are_conditions_met = get_conditions_checker();
    site.discoveries.filter(discovery => is_discovery_charted(discovery.id) && !is_discovery_found(discovery.id)
                                      && (!discovery.conditions || are_conditions_met(discovery.conditions)))
                    .forEach(discovery => {
                        const was_had = is_discovery_already_had(discovery);
                        mark_discovery_found(discovery.id);
                        if(!was_had) {
                            give_discovery(discovery, {was_charted: true});
                        }
                    });
}

/**
 * a minute of exploring where the hero is
 */
function explore_tick() {
    const location_id = current_location?.id;
    if(!location_id || !exploration_sites[location_id]) {
        return;
    }
    report_game_event("survey", {amount: 1/60, region: get_location_region_id(current_location), location_id});
    const next = get_next_discovery_at(location_id);
    if(!next) {
        return; //only a survey to finish
    }
    const charted_before = Object.fromEntries(exploration_sites[location_id].discoveries.map(discovery => [discovery.id, is_discovery_charted(discovery.id)]));
    const found = add_exploration_effort(location_id, get_exploration_rate().rate, get_conditions_checker());
    found.forEach(discovery => give_discovery(discovery, {was_charted: charted_before[discovery.id]}));
    if(found.length && !get_next_discovery_at(location_id)) {
        const out_of_reach = get_site_progress(location_id, get_conditions_checker())?.out_of_reach || [];
        if(out_of_reach.length) {
            log_message(`There's nothing more you can find here for now, but something lies beyond your reach (${out_of_reach.map(discovery => discovery.conditions_text).filter(Boolean).join("; ")})`, "location_unlocked");
        } else {
            log_message(`You've found everything there is to find at the ${current_location.name}`, "location_unlocked");
        }
    }
}

function visit_current_region() {
    if(regression_state.is_in_limbo || !current_location) {
        return;
    }
    const region_id = get_location_region_id(current_location);
    const region = regions[region_id];
    if(!region) {
        return;
    }
    const souls = register_region_visit(region_id, region.first_visit_souls ? get_region_soul_value(region_id) : 0);
    if(souls > 0) {
        log_message(`First visit of ${translate(region.name)}, in all your lives: the hourglass draws ${Math.floor(souls)} souls from the land`, "activity_unlocked");
        update_displayed_souls();
    }
    //the atlas shows the travel times from where the hero is: redrawn when it's open
    if(souls !== null || document.getElementById("atlas_box_div")?.style.display === "block") {
        update_displayed_atlas();
    }
}

/**
 * @param {String} region_id 
 * @returns {Number} highest soul value among the creatures of the region's combat zones (challenges left out)
 */
function get_region_soul_value(region_id) {
    const zones = Object.values(locations).filter(location => location.tags.combat_zone && !location.is_challenge && get_location_region_id(location) === region_id);
    return get_soul_value(Math.max(0, ...zones.map(zone => get_zone_max_rank(zone))));
}

function handle_location_icon_click() {
    if(current_location.housing && current_location.housing.isUnlocked()) {
        return;
        //nothing
    } else if(favourite_locations[current_location.id]) {
        remove_location_from_favourites({location_id: current_location.id, update_choices: false});
    } else {
        add_location_to_favourites({location_id: current_location.id});
    }
}

/**
 * 
 * @param {Object} selected_activity - {id} of activity in Location's activities list??
 */
function start_activity(selected_activity) {
    current_activity = Object.assign({},current_location.activities[selected_activity]);
    current_activity.id = selected_activity;

    if(!activities[current_activity.activity_name]) {
        throw `No such activity as ${current_activity.activity_name} could be found`;
    }

    if(activities[current_activity.activity_name].type === "JOB") {
        if(!can_work(current_activity)) {
            current_activity = null;
            return;
        }
    } else if(activities[current_activity.activity_name].type === "TRAINING") {
        if(!can_work(current_activity)) {
            current_activity = null;
            return;
        }
    } else if(activities[current_activity.activity_name].type === "GATHERING") { 
        
        let has_proper_tool = !activities[current_activity.activity_name].required_tool_type || character.getEquipment()[activities[current_activity.activity_name].required_tool_type];
        //just check if slot is not empty

        if(!has_proper_tool) {
            log_message("You need to equip a proper tool to do that!");
            current_activity = null;
            return;
        }
    } else throw `"${activities[current_activity.activity_name].type}" is not a valid activity type!`;

    current_activity.earnings = 0;
    current_activity.gathering_time = 0;
    current_activity.gathered_materials = {};
    current_activity.gathering_time_needed = current_activity.getActivityEfficiency().gathering_time_needed;

    add_to_content_stack({content_type: "activity", data: {activity: current_activity}});

    //start_activity_display(current_activity);
}

function end_activity() {
    
    log_message(`%HeroName% finished ${current_activity.activity_name}`, "activity_finished");
    
    if(current_activity.earnings) {
        log_message(`%HeroName% earned ${format_money(current_activity.earnings)}`, "activity_money");
        add_money_to_character(current_activity.earnings);
    }

    if(current_activity.gathered_materials) {
        const loot = []; 
        Object.keys(current_activity.gathered_materials).forEach(mat_key => {
            loot.push({item_id: mat_key, count: current_activity.gathered_materials[mat_key]});
        });

        if(!game_options.do_dynamic_loot_message) {
            process_current_loot({loot_list: loot, is_summary: true});
        }
    }
    end_activity_animation(); //clears the "animation"
    current_activity = null;
    clear_loot_information();
    remove_from_content_stack(content_stack_removal_options.TOP);
}

/**
 * Starts selected action, checks conditions if applicable, launches action animations
 * @param {String} action_key
 * @param {String} source either "location" or "dialogue"
 * @returns 
 */
function start_game_action(action_key, event) {
    current_game_action = action_key;
    let game_action;
    if(current_dialogue_source.id) {
        game_action = get_current_dialogue().actions[action_key];
    } else{
        game_action = current_location.actions[action_key];
    }
    let conditions_status; //[0,...,1]

    if(current_dialogue_source.type === "npc") {
        add_to_content_stack({content_type:"action", data: {npc_id: current_dialogue_source.id, action_key: action_key}});
    } else if(current_dialogue_source.type === "interactable") {
        add_to_content_stack({content_type:"action", data: {interactable_id: current_dialogue_source.id, action_key: action_key}});
    } else {
        //a location's action: without this, its display (progress bar, result, "Finish") was never drawn, and every tick of an action
        //with a duration threw (e.g. the Village's "search for delivery", in the quest "It won't mill itself")
        add_to_content_stack({content_type:"action", data: {action_key: action_key}});
    }

    //start_game_action_display(selected_action);

    if(!game_action.canBeStarted(get_context())) {
        finish_game_action({action_key, conditions_status: -1, dialogue_source: current_dialogue_source});
        return;
    }
    const price_obstacle = get_price_obstacle(game_action.price);
    if(price_obstacle) {
        //an action with a price (W11) can't be tried without it
        finish_game_action({action_key, conditions_status: -1, dialogue_source: current_dialogue_source, message: price_obstacle});
        return;
    }
    
    if(!game_action.check_conditions_on_finish) {
        conditions_status = game_action.getConditionsStatus(get_context());

        if(conditions_status == 0) {
            finish_game_action({action_key, conditions_status: 0, dialogue_source: current_dialogue_source});
            return;
        }
    }

    if(event && game_action.floating_click_effects) {
        const random_effect = game_action.floating_click_effects[Math.floor(Math.random()*game_action.floating_click_effects.length)];
        create_floating_effect(random_effect, {x: event.pageX, y: event.pageY});
    }

    if(game_action.attempt_duration > 0) {
        let current_iterations = game_action.keep_progress?game_action.accumulated_progress:0;
        const total_iterations = game_action.attempt_duration/0.1;

        //kept in a variable rather than passed inline, so the interval can be re-armed at a new speed without losing the progress
        game_action_tick = ()=>{
            if(current_iterations >= total_iterations - 1) {
                stop_game_action_interval();
                finish_game_action({action_key, conditions_status, dialogue_source: current_dialogue_source});
            }

            current_iterations++;
            if(game_action.keep_progress) {
                game_action.accumulated_progress = current_iterations;
            }
            update_game_action_progress_bar(current_iterations/total_iterations);
        };
        game_action_interval = setInterval(game_action_tick, game_action_period());
    } else {
        update_game_action_progress_bar(1);
        finish_game_action({action_key, conditions_status, dialogue_source: current_dialogue_source});
    }
}

//the action ticker's period at the current speed
function game_action_period() {
    return 1000 * 0.1 / tickrate;
}

function stop_game_action_interval() {
    clearInterval(game_action_interval);
    game_action_interval = undefined;
    game_action_tick = undefined;
}

//re-arms the running action at the current speed, used for speed changing in dev mode
function rearm_game_action_interval() {
    if(!game_action_tick) {
        return;
    }
    clearInterval(game_action_interval);
    game_action_interval = setInterval(game_action_tick, game_action_period());
}
/**
 * Handles the finish, successful or not, of a game action. Not to be mistaken for end_game_action
 * @param {String} action_key 
 * @param {Number} conditions_status
 * @param {String} dialogue_key optional, only passed if action is from dialogue instead of from location
 */
function finish_game_action({action_key, conditions_status, dialogue_source, message}){
    end_activity_animation(true);

    let action;
    let dialogue_id;
    //a location's action has no dialogue source (an empty one), which get_current_dialogue would refuse
    let dialogue = dialogue_source?.id ? get_current_dialogue(dialogue_source) : null;
    if(dialogue) {
        action = dialogue.actions[action_key];
        dialogue_id = dialogue.id;
    } else {
        action = current_location.actions[action_key];
    }

    if(typeof conditions_status === 'undefined') {
        if(dialogue) {
            conditions_status = dialogue.actions[action_key].getConditionsStatus(get_context());
        } else {
            conditions_status = current_location.actions[action_key].getConditionsStatus(get_context());
        }
    }
    
    let result_message = 'If you see this, Miktaew screwed something up. Whoops!';

    const price_obstacle = conditions_status > 0 ? get_price_obstacle(action.price) : null;
    if(conditions_status == -1) {
        //not meeting requirements to begin
        result_message = message || action.failure_texts.unable_to_begin[Math.floor(action.failure_texts.unable_to_begin.length * Math.random())];
    } else if(price_obstacle) {
        //the price (W11) can no longer be paid at the end of the attempt: nothing happens
        result_message = price_obstacle;
    } else if(conditions_status == 0) {
        //lost by failing to meet conditions, nothing to check, deal with it
        result_message = action.failure_texts.conditional_loss[Math.floor(action.failure_texts.conditional_loss.length * Math.random())];
    } else {
        if(action.price) {
            //each attempt takes the price (W11: the second gate drinks the whole bar of mana, opened or not)
            pay_price(action.price);
        }
        const action_result = get_game_action_result({action, conditions_status});
        let is_won = false;
        if(action_result > Math.random()) {
            //win

            result_message = action.getSuccessText({character});
            if(!action.getAvailabilityComponent().isRepeatable()) {
                lock_action({dialogue_key: dialogue_id, location_key: current_location.id, action_key});
            } else {
                action.completion_count++;
            }
            process_rewards({rewards: action.rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            process_mixed_rewards({mixed_rewards: action.mixed_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            is_won = true;
        } else {
            //random loss

            const lines = action.failure_texts.random_loss;
            result_message = lines?.length
                ? lines[Math.floor(lines.length * Math.random())]
                : result_message;

            process_rewards({rewards: action.failure_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
            process_mixed_rewards({mixed_rewards: action.mixed_failure_rewards, source_type: "action", source_name: dialogue_source.id || current_location.id});
        }

        const success_conditions = action.getAvailabilityComponent().success_conditions;
        //the availability keeps the start conditions as [conditions] (for process_conditions); reading the keys of the array itself
        //meant that remove_on_success removed nothing (deliveries of bonemeal, crab meat, wood logs and the like kept the items)
        const start_conditions = action.getAvailabilityComponent().start_conditions[0] || {};

        if(success_conditions[0]?.money?.remove) {
            character.money -= success_conditions[0].money.number;
            update_displayed_money();
        }
        Object.keys(success_conditions[0]?.items_by_id || {}).forEach(item_id => {
            //no need to check if they are in inventory, as without them action would have been conditionally failed before reaching here
            if(success_conditions[0].items_by_id[item_id].remove) {
                character.removeFromInventory([{item_key: item_templates[item_id].getInventoryKey(), item_count: success_conditions[0].items_by_id[item_id].count}]);
            }
        });
        Object.keys(start_conditions.items_by_id || {}).forEach(item_id => {
            //again no need to check
            if(start_conditions.items_by_id[item_id].remove_on_success && is_won || start_conditions.items_by_id[item_id].remove_on_fail && !is_won) {
                character.removeFromInventory([{item_key: item_templates[item_id].getInventoryKey(), item_count: start_conditions.items_by_id[item_id].count}]);
                update_displayed_character_inventory();
            }
        });
        //items asked by tag or material type: the cheapest matching ones go
        Object.keys(start_conditions.items_by_tag || {}).forEach(tag => {
            const condition = start_conditions.items_by_tag[tag];
            if(condition.remove_on_success && is_won || condition.remove_on_fail && !is_won) {
                remove_matching_items(item => item.tags?.[tag], condition.count);
            }
        });
        Object.keys(start_conditions.items_by_material_type || {}).forEach(material_type => {
            const condition = start_conditions.items_by_material_type[material_type];
            if(condition.remove_on_success && is_won || condition.remove_on_fail && !is_won) {
                remove_matching_items(item => item.material_type === material_type, condition.count);
            }
        });
    }

    update_game_action_finish_button();

    if(!dialogue_source.id) {
        set_game_action_finish_text(result_message);
    } else {
        pass_data_down_the_content_stack({data: {upstack_result_message: result_message}});

        if(action.attempt_duration == 0) { //if action is instant, just jump back to dialogue without bothering with display of results, leave that stuff to dialogue answer
            remove_from_content_stack(content_stack_removal_options.TOP);
        }
    }
}

/**
 * removes items that match, the cheapest first (for conditions by tag or material type, see conditions.js)
 * @param {Function} matches (item) => Boolean
 * @param {Number} count how many to remove
 */
function remove_matching_items(matches, count) {
    const stacks = Object.keys(character.getItems()).filter(item_key => matches(character.getItems()[item_key].item))
                                                    .sort((a, b) => character.getItems()[a].item.getValue({}) - character.getItems()[b].item.getValue({}));
    let left = count;
    const removals = [];
    for(const item_key of stacks) {
        if(left <= 0) {
            break;
        }
        const taken = Math.min(left, character.getItems()[item_key].count);
        removals.push({item_key, item_count: taken});
        left -= taken;
    }
    if(removals.length) {
        character.removeFromInventory(removals);
        update_displayed_character_inventory();
    }
}

/**
 * Handles quitting a game action, no matter the results. Not to be mistaken for finish_game_action which deals with what happens on timer finish (and with the results)
 */
function end_game_action() {
    end_activity_animation();
    stop_game_action_interval();
    current_game_action = null;
    remove_from_content_stack(content_stack_removal_options.TOP);
}

/**
 * 
 * @param {GameAction} action the action itself (a location's or a dialogue's; it used to be looked up from a key that
 * finish_game_action never passed, so every dialogue action that met its conditions threw)
 * @param {Number} conditions_status assumed to be more than 0
 * @returns {Number} chance of success
 */
function get_game_action_result({action, conditions_status}) {
    if(action.success_chances.length == 1) {
        return action.success_chances[0];
    } else if(conditions_status == 1 && action.success_chances[1]) {
        return action.success_chances[1];
    } else {
        return action.success_chances[0] + (action.success_chances[1]-action.success_chances[0]) * conditions_status;
    }
}

/**
 * @description Globally unlocks an activity and adds a proper message to the message log, local children might still need to be unlocked separately. NOT called on loading a save.
 * @param {String} activity_id
 */
function unlock_global_activity({activity_id}) {
    if(!activities[activity_id].isUnlocked()){
        activities[activity_id].setUnlocked();
        
        let message = "";
        if(activities[activity_id].unlock_text) {
           message = rtp(activities[activity_id].unlock_text)+":\n";
        }
        log_message(message + `Gained the ability of "${activities[activity_id].name}"`, "activity_unlocked");
    }
}

/**
 * @description Unlocks an activity and adds a proper message to the message log
 * @param {Object} activity_data {activity, location_name}
 */
function unlock_activity(activity_data) {
    if(!activity_data.activity.isUnlocked()){
        activity_data.activity.setUnlocked();
        
        if(!activity_data.skip_message) {
            let message = "";
            if(locations[activity_data.location].activities[activity_data.activity.activity_id].unlock_text) {
                message = locations[activity_data.location].activities[activity_data.activity.activity_id].unlock_text+":\n";
            }

            if(
                (activities[activity_data.activity.activity_name].type !== "GATHERING" || global_flags.is_gathering_unlocked) 
                && 
                activities[activity_data.activity.activity_name].isUnlocked()
                &&
                activities[activity_data.activity.activity_name].base_skills_names.filter(skill_id => skills[skill_id].isUnlocked()).length > 0
            ) {
                log_message(message + `Unlocked activity "${activity_data.activity.activity_name}" in location "${activity_data.location}"`, "activity_unlocked");
            }
        }
        
    }
}

function unlock_action(action_data) {
    if(!action_data.action.isUnlocked()) {
        action_data.action.setUnlocked();
            
        if(!action_data.skip_message) {
            let message = "";
            if(action_data.location) {
                if(locations[action_data.location].actions[action_data.action.action_id].unlock_text) {
                    message = locations[action_data.location].actions[action_data.action.action_id].unlock_text+":\n";
                    log_message(message + `Unlocked action "${action_data.action.action_name}" in location "${action_data.location}"`, "activity_unlocked");
                }
            } else if(action_data.dialogue) {
                const action = dialogues[action_data.dialogue].actions[action_data.action.action_id];
                if(action.unlock_text) {
                    message = action.unlock_text+":\n";
                    log_message(message + `Unlocked action "${action_data.action.action_name}" with "${action_data.npc}"`, "activity_unlocked");
                }
            }
        }
    }
}

function lock_action({location_key, dialogue_key, action_key}) {
    if(dialogue_key) {
        dialogues[dialogue_key].actions[action_key].setFinished();
    } else  {
        locations[location_key].actions[action_key].setFinished();
    }
}

function add_money_to_character(money_num) {
    character.money += money_num;
    update_displayed_money();

    if(money_num > 0) {
        add_xp_to_skill({skill: skills["Greed"], xp_to_add: money_num / 10});
    }
}

/**
 * @description Handles health change from beneficial and harmful sources
 * @param {Object} params
 * @param {Number} params.ammount 
 * @param {Boolean} params.add_xp 
 * @param {Number} params.xp_to_add skippable
 * @returns 
 */
/**
 * heals the hero in a fight by a major affix (leech, second wind; docs/affixes.md), without xp
 * @param {Number} ammount
 */
function heal_hero_in_combat(ammount) {
    if(ammount > 0) {
        update_health({ammount_to_restore: Math.round(10 * ammount) / 10, add_xp: false});
    }
}

function update_health({ammount_to_restore = 0, ammount_to_loose = 0, add_xp = true} = {}) {

    if(!ammount_to_restore && !ammount_to_loose) {
        //no change, nothing to do
        return;
    }

    //actual change: smaller between missing and balance of lose/restoration
    const actual_health_change = Math.min(full_stats.max_health - full_stats.health, ammount_to_restore-ammount_to_loose);
    //actual healing: smaller between missing+lose and restoration
    const actual_healing_done = Math.min(full_stats.max_health - full_stats.health + ammount_to_loose, ammount_to_restore);

    //anything changed - update health and display
    if(actual_health_change) {
        full_stats.health += actual_health_change;

        update_displayed_health();
    }

    //anything actually healed - add xp
    if(actual_healing_done && add_xp && actual_healing_done > 0) {
        add_xp_to_skill({skill: skills["Regeneration"], xp_to_add: actual_healing_done});
    }

    //out of hp - set hp to 0, kill
    if(full_stats.health <= 0) {
        full_stats.health = 0;
        kill_player({is_combat: "parent_location" in current_location});
    }
}

//single tick of resting
function do_resting() {
    if(full_stats.health < full_stats.max_health) {
        const resting_heal_ammount =  Math.round(Math.max(full_stats.max_health * 0.01, 2) * (1 + 3*character.getTotalSkillLevel("Regeneration")/skills["Regeneration"].max_level));

        update_health({ammount_to_restore: resting_heal_ammount});
    }

    if(full_stats.stamina < full_stats.max_stamina) {
        const resting_stamina_ammount = Math.round(Math.max(full_stats.max_stamina/120, 2));
        //todo: scale it with skill as well

        full_stats.stamina += (resting_stamina_ammount);
        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina;
        } 
        
        update_displayed_stamina();
    }
}

/**
 * @param {Number} [multiplier] from the upgrades of the home the hero sleeps in (a feather bed, properties.js)
 */
function do_sleeping(multiplier = 1) {
    if(full_stats.health < full_stats.max_health) {
        const sleeping_heal_ammount = Math.round(multiplier * Math.max(full_stats.max_health * 0.04, 5) * (1 + character.getTotalSkillLevel("Sleeping")/skills["Sleeping"].max_level) * (1 + 3*character.getTotalSkillLevel("Regeneration")/skills["Regeneration"].max_level));
        
        update_health({ammount_to_restore: sleeping_heal_ammount});
    }

    if(full_stats.stamina < full_stats.max_stamina) {
        const sleeping_stamina_ammount = Math.round(multiplier * Math.max(full_stats.max_stamina/30, 5) * (1 + character.getTotalSkillLevel("Sleeping")/skills["Sleeping"].max_level));

        full_stats.stamina += (sleeping_stamina_ammount);
        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina;
        } 
        update_displayed_stamina();
    }
}

function start_sleeping() {
    if(has_challenge_rule("no_sleep")) {
        log_message("You can't fall asleep during this loop (Sleepless challenge)");
        return false;
    }
    start_sleeping_display();
    is_sleeping = true;
    reset_sleep_streak();

    last_location_with_bed = current_location.id;
}

function end_sleeping() {
    is_sleeping = false;
    reset_sleep_streak();
    change_location({location_id: current_location.id, skip_travel_time: true});
    end_activity_animation();
}

/**
 * rents the bed of the current location, an inn's (docs/world.md, W1; inns.js), for its nights; renting it again adds them
 */
function rent_bed() {
    const rent = current_location?.housing?.rent;
    if(!rent) {
        return;
    }
    if(character.money < rent.price) {
        log_message(`You can't afford a bed at the ${current_location.name}, it costs ${format_money(rent.price)}`);
        return;
    }
    const was_rented = is_bed_rented(current_location.id);
    character.money -= rent.price;
    update_displayed_money();
    extend_rent(current_location.id, rent.nights);
    unlocked_beds[current_location.id] = true;
    log_message(was_rented ? `You pay for ${rent.nights} more night${rent.nights > 1 ? "s" : ""} at the ${current_location.name}`
                           : `You rent a bed at the ${current_location.name} for ${rent.nights} night${rent.nights > 1 ? "s" : ""}`, "activity_unlocked");
    change_location({location_id: current_location.id, skip_travel_time: true});
}

/**
 * ends the rents that ran out: the bed is no longer the hero's (called every tick)
 */
function tick_rented_beds() {
    const expired = take_expired_rents();
    expired.forEach(location_id => {
        delete unlocked_beds[location_id];
        if(last_location_with_bed === location_id) {
            last_location_with_bed = null;
        }
        log_message(`Your rent at the ${locations[location_id]?.name || location_id} has run out`, "location_unlocked");
        if(current_location?.id === location_id) {
            if(is_sleeping) {
                end_sleeping();
            } else if(current_location.tags.safe_zone && content_stack.length === 0 && !is_in_trade() && !is_reading) {
                reload_normal_location();
            }
        }
    });
}

function start_reading(book_key) {
    
    const book_id = is_JSON(book_key)?JSON.parse(book_key).id:book_key;
    if(current_location?.tags.combat_zone) {
        return; //no reading in combat areas
    }

    if(is_reading === book_id) {
        end_reading();
        return; 
        //reading the same one, cancel
    } else if(is_reading) {
        end_reading();
    }

    if(item_templates[book_id].isFinished()) {
        return; //already read
    }

    if(is_sleeping) {
        end_sleeping();
    }
    if(current_activity) {
        end_activity();
    }


    is_reading = book_id;
    start_reading_display(book_id);

    update_displayed_book(is_reading);
}

function end_reading() {
    change_location({location_id: current_location.id, skip_travel_time: true});
    end_activity_animation();
    
    const book_id = is_reading;
    is_reading = null;

    update_displayed_book(book_id);
}

function do_reading() {
    item_templates[is_reading].addProgress();

    update_displayed_book(is_reading);
    const book = book_stats[is_reading];
    add_xp_to_skill({skill: skills["Literacy"], xp_to_add: book.literacy_xp_rate});

    if(item_templates[is_reading].isFinished()) {
        const book_id = is_reading;
        log_message(`Finished the book "${is_reading}"`);
        update_booklist_entry(is_reading, true);
        end_reading();

        character.addBookBonus(book.bonuses);
        character.updateStatsAndDisplay();
        process_rewards({rewards: book.rewards});
        check_book_stance_unlocks();
        on_book_effects_changed(book_id);
    }
}

/**
 * stance manuals (BookData.stance_unlock): a read manual teaches its stance once its weapon skill reaches the manual's level,
 * before the skill's own milestone; called when a book is finished and when a weapon skill levels up (stances are saved)
 * @param {String} [skill_id] only the manuals of that skill
 */
function check_book_stance_unlocks(skill_id) {
    Object.keys(book_stats).forEach(book_id => {
        const unlock = book_stats[book_id].stance_unlock;
        if(!unlock || (skill_id && unlock.skill !== skill_id) || !item_templates[book_id]?.isFinished()) {
            return;
        }
        if(skills[unlock.skill].getCurrentLvl() >= unlock.level && stances[unlock.stance] && !stances[unlock.stance].isUnlocked()) {
            unlock_combat_stance(unlock.stance);
        }
    });
}

/**
 * redraws what a finished book's effects change (BookData.effects, enemies' book_note)
 * @param {String} book_id
 */
function on_book_effects_changed(book_id) {
    if(book_stats[book_id].effects?.rain_forecast_days) {
        update_displayed_temperature();
    }
    Object.keys(enemy_killcount).filter(enemy_id => enemy_templates[enemy_id]?.book_note?.book === book_id).forEach(enemy_id => {
        update_bestiary_entry_tooltip(enemy_id);
    });
    //the "???" entries of the creatures it tells about (docs/bestiary.md, B6)
    if(Object.values(enemy_templates).some(enemy => enemy.book_note?.book === book_id)) {
        update_bestiary_unknown_entries();
    }
}

function get_current_book() {
    return is_reading;
}


/**
 * processes rewards and logs all necessary messages
 * @param {Object} rewards_data
 * @param {Object} rewards_data.rewards //the standard object with rewards
 * @param {String} rewards_data.source_type //location, gameAction, textline
 * @param {Boolean} rewards_data.is_first_clear //exclusively for location rewards (and only for a single message to be logged)
 * @param {Boolean} rewards_data.inform_overall //if unlocks are to be logged
 * @param {Boolean} rewards_data.inform_textline //if textline unlock is to be logged (requires inform_overall to also be true)
 * @param {String} rewards_data.source_name //in case it's needed for logging a message
 * @param {Boolean} rewards_data.only_unlocks //processes only unlock-type rewards (skips money, item, etc; doesn't skip rep)
 */
function process_rewards({rewards = {}, source_type, source_name, is_first_clear, inform_overall = true, inform_textline = true, only_unlocks = false, is_from_loading = false}) {
   
    if(rewards.chance && (Math.random() > rewards.chance)) {
        return;
    }

    let was_any_location_availability_changed = false;
    let is_current_location_reload_needed = false;
    if(rewards.messages && !is_from_loading) {
        for(let i = 0; i < rewards.messages.length; i++) {
            log_message(rewards.messages[i]);
        }
    }

    if(rewards.progress_timer) {
        progress_time({value: rewards.progress_timer});
        if(inform_overall) {
            log_message(`Some time has passed...`);
        }
    }

    if(rewards.money && typeof rewards.money === "number" && !only_unlocks) {
        if(inform_overall) {
            log_message(`%HeroName% earned ${format_money(rewards.money)}`);
        }
        add_money_to_character(rewards.money);
    }

    if(rewards.xp && typeof rewards.xp === "number" && !only_unlocks) {
        if(source_type === "location") {
            if(inform_overall) {
                if(is_first_clear) {
                    log_message(`Obtained ${rewards.xp}xp for clearing ${source_name} for the first time`, "location_reward");
                } else if(game_options.do_dynamic_loot_message){
                    log_location_xp(current_xp, source_name);
                } else {
                    log_message(`Obtained additional ${rewards.xp}xp for clearing ${source_name}`, "location_xp_reward");
                }
            }
        } else {
            //other sources
            log_message(`Gained ${rewards.xp}xp`, "location_reward");
        }
        add_xp_to_character(rewards.xp);
    }

    if(rewards.skill_xp && !only_unlocks) {
        Object.keys(rewards.skill_xp).forEach(skill_key => {
            if(typeof rewards.skill_xp[skill_key] === "number") {
                if(inform_overall) {
                    log_message(`%HeroName% gained ${rewards.skill_xp[skill_key]}xp to ${skills[skill_key].getName()}`);
                }
                add_xp_to_skill({skill: skills[skill_key], xp_to_add: rewards.skill_xp[skill_key], cap_gained_xp: false});
            }
        });
    }

    if(rewards.items && !only_unlocks) {
        for(let i = 0; i < rewards.items.length; i++) {
            const entry = rewards.items[i];
            const is_bare_name = typeof entry === "string";
            const item_id = is_bare_name ? entry : entry.item;
            const template = item_templates[item_id];

            if(!template) {
                console.error(`No such item as "${item_id}" - reward skipped.`);
                continue;
            }

            const count = is_bare_name ? 1 : (entry.count || 1);
            const quality = is_bare_name ? undefined : entry.quality;

            const item = quality ? getItem({...template, quality}) : template;

            log_message(`%HeroName% obtained "${item.getName()} x${count}"`);
            character.addToInventory([{item_key: item.getInventoryKey(), count}]);
        }
    }

    if(rewards.active_effects && !only_unlocks) {
        Object.keys(rewards.active_effects).forEach(effect_key => {
            log_message(`%HeroName% obtained became subjected to ${effect_templates[effect_key].name}`);
            add_active_effect(effect_key, rewards.active_effects[effect_key]);
        });
    }
    
    if(rewards.locations) {
        for(let i = 0; i < rewards.locations.length; i++) {
            was_any_location_availability_changed = 
                unlock_location({location: locations[rewards.locations[i].location], skip_message: (inform_overall && rewards.locations[i].skip_message || is_from_loading)}) 
                || was_any_location_availability_changed;
                
        }
    }

    if(rewards.flags) {
        for(let i = 0; i < rewards.flags.length; i++) {
            const flag = global_flags[rewards.flags[i]];
            global_flags[rewards.flags[i]] = true;
            if(!flag && flag_unlock_texts[rewards.flags[i]] && inform_overall) {
                log_message(`${flag_unlock_texts[rewards.flags[i]]}`, "activity_unlocked");
            }
        }
    }

    if(rewards.textlines) {
        for(let i = 0; i < rewards.textlines.length; i++) {
            let any_unlocked = false;
            
            const dialogue = dialogues[rewards.textlines[i].dialogue || rewards.textlines[i].npc];
            for(let j = 0; j < rewards.textlines[i].lines.length; j++) {
                if(!dialogue.textlines[rewards.textlines[i].lines[j]].isUnlocked()) {
                    any_unlocked = true;
                    dialogue.textlines[rewards.textlines[i].lines[j]].setUnlocked();
                }
            }

            if(any_unlocked && inform_textline && inform_overall && !rewards.textlines[i].skip_message && source_name !== rewards.textlines[i].dialogue) {
                if(dialogue_owners["npc"][dialogue.name]) {
                    log_message(`You should talk to ${NPCRegistry.get(dialogue_owners["npc"][dialogue.name]).getName({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled})}`, "dialogue_unlocked");
                } else if(dialogue_owners["interactable"]?.[dialogue.name]) {
                    log_message(`You should check ${interactableRegistry.get(dialogue_owners["interactable"][dialogue.name]).getName({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled})}`, "dialogue_unlocked");
                }
            }
        }
    }

    if(rewards.npcs) {
        for(let i = 0; i < rewards.npcs?.length; i++) {
            const npc = NPCRegistry.get(rewards.npcs[i].npc);
            if(!npc.isUnlocked()) {
                npc.setUnlocked();
                if(!rewards.npcs[i].skip_message) {
                    log_message(`You can now interact with ${npc.name}`, "activity_unlocked");
                }
            }
        }
    }

    if(rewards.dialogues) {
        for(let i = 0; i < rewards.dialogues?.length; i++) {
            const dialogue = dialogues[rewards.dialogues[i]]
            if(!dialogue.isUnlocked()) {
                dialogue.setUnlocked();
                log_message(`You can now talk with ${dialogue.name}`, "activity_unlocked");
            }
        }
    }

    if(rewards.traders) { 
        for(let i = 0; i < rewards.traders.length; i++) {
            const trader = traders[rewards.traders[i].trader];
            if(!trader.isUnlocked()) {
                trader.setUnlocked();
                if(!rewards.traders[i].skip_message) {
                    if(trader.getUnlockMessage()) {
                        log_message(trader.getUnlockMessage(), "activity_unlocked");
                    } else {
                        log_message(`You can now trade with ${trader.name}`, "activity_unlocked");
                    }
                }
            }
        }
    }

    if(rewards.housing) {
        for(let i = 0; i < rewards.housing.length; i++){
            locations[rewards.housing[i]].housing.setUnlocked();

            if(favourite_locations[rewards.housing[i]]) {
                //unfavourite the location as it will be added to fast travel anyways due to having housing=true
                remove_location_from_favourites({location_id: rewards.housing[i]});
            }
        }
    }

    if(rewards.crafting) {
        for(let i = 0; i < rewards.crafting.length; i++) {
            locations[rewards.crafting[i]].crafting.setUnlocked();
            log_message(`You can now use a crafting station in ${locations[rewards.crafting[i]].name}`, "activity_unlocked");
        }
    }

    if(rewards.global_activities) {
        for(let i = 0; i < rewards.global_activities?.length; i++) {
            unlock_global_activity({activity_id: rewards.global_activities[i]});
        }
    }

    if(rewards.activities) {
        for(let i = 0; i < rewards.activities?.length; i++) {
            if(!locations[rewards.activities[i].location].activities[rewards.activities[i].activity].tags?.gathering || global_flags.is_gathering_unlocked) {

                unlock_activity({location: locations[rewards.activities[i].location].name, 
                                activity: locations[rewards.activities[i].location].activities[rewards.activities[i].activity],
                                skip_message: is_from_loading,
                            });

            }
        }
    }

    if(rewards.actions) {
        for(let i = 0; i < rewards.actions?.length; i++) {
            if(rewards.actions[i].dialogue) {
                unlock_action({
                                dialogue: rewards.actions[i].dialogue,
                                action: dialogues[rewards.actions[i].dialogue].actions[rewards.actions[i].action],
                                skip_message: is_from_loading,
                            });
            } else if(rewards.actions[i].location){
                unlock_action({
                                location: locations[rewards.actions[i].location]?.name,
                                action: locations[rewards.actions[i].location].actions[rewards.actions[i].action],
                                skip_message: is_from_loading,
                            });
            }
        }
    }

    if(rewards.stances) {  
        for(let i = 0; i < rewards.stances.length; i++) {
            unlock_combat_stance(rewards.stances[i]);
        }
    }

    if(rewards.skills) {
        for(let i = 0; i < rewards.skills.length; i++) {
            if(!skills[rewards.skills[i]].isUnlocked()) {
                
                skills[rewards.skills[i]].setUnlocked();
                create_new_skill_bar(skills[rewards.skills[i]]);
                update_displayed_skill_bar(skills[rewards.skills[i]], false);
                if(inform_overall) {
                    log_message(`Unlocked new skill: ${skills[rewards.skills[i]].getName()}`);
                }

                if(source_type === "skill") {
                    if(!which_skills_affect_skill[rewards.skills[i]]) {
                        which_skills_affect_skill[rewards.skills[i]] = [];
                    }

                    if(skills[source_name]) {
                        which_skills_affect_skill[rewards.skills[i]].push(source_name);
                        //shouldn't cause issues, as it will only trigger on skill unlocks by other skills
                    } else {
                        console.error(`Tried to register skill "${source_name}" as related to "${rewards.skills[i]}", but the former does not exist!`);
                    }
                }

                //update all related skills; may be none if unlock was not from another skill, so need to check with '?'
                for(let j = 0; j < which_skills_affect_skill[rewards.skills[i]]?.length; j++) {
                    update_displayed_skill_bar(skills[which_skills_affect_skill[rewards.skills[i]][j]], false);
                }
            }
        }
    }

    if(rewards.recipes) {
        for(let i = 0; i < rewards.recipes.length; i++) {
            if(!recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].isUnlocked()) {
                recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].setUnlocked();
                if(inform_overall) {
                    log_message(`Unlocked new recipe: ${recipes[rewards.recipes[i].category][rewards.recipes[i].subcategory][rewards.recipes[i].recipe_id].name}`);
                }
            }
        }
    }

    if(rewards.quests) {
        for(let i = 0; i < rewards.quests.length; i++) {
            if(!questManager.isQuestActive(rewards.quests[i]) && !questManager.isQuestFinished(rewards.quests[i])) {
                questManager.startQuest({quest_id: rewards.quests[i]});
                if(inform_overall) {
                    //log_message(`Received a new quest: ${quests[rewards.quests[i]].getQuestName()}`);
                    //already done in quests
                }
            }
        }
    }

    if(rewards.quest_progress) {
        for(let i = 0; i < rewards.quest_progress.length; i++) {
            const quest_id = rewards.quest_progress[i].quest_id;
            const task_index = rewards.quest_progress[i].task_index;
            if(task_index == quests[quest_id].getCompletedTaskCount()) {
                if(quests[quest_id]?.quest_tasks[task_index]) {
                    questManager.finishQuestTask({quest_id: quest_id, task_index: task_index, skip_warning: true});
                } else {
                    console.warn(`Tried to complete ${task_index}'th task for quest '${quest_id}', but either quest or index does not exist!`);
                }
            }
        }
    }

    if(rewards.achievements) {
        let any = false;
        for(let i = 0; i < rewards.achievements.length; i++) {
            if(!achievements[rewards.achievements[i]].isFinished()) {
                achievements[rewards.achievements[i]].setFinished();
                any = true;
                character.addAchievementBonus(achievements[rewards.achievements[i]].bonuses);
                add_achievement_to_display(rewards.achievements[i]);
                log_message(`Unlocked a new achievement: "${translate(achievements[rewards.achievements[i]].name)}"`);
                if(achievements[rewards.achievements[i]].title) {
                    log_message(`New title available: "${translate(achievements[rewards.achievements[i]].title)}" (click next to your name to set it)`);
                }
            }
        }

        if(any) {
            character.updateStatsAndDisplay();
            sort_displayed_achievements();
            update_displayed_character_title();
        }
    }

    if(rewards.rumours) {
        //regions of the atlas the hero has heard of (data/regions.js), kept through regressions like the regions visited
        rewards.rumours.forEach(region_id => {
            if(!regions[region_id]) {
                console.warn(`Tried to give a rumour of region "${region_id}", but no such region exists!`);
                return;
            }
            if(add_region_rumour(region_id) && inform_overall && !is_from_loading && !regression_state.visited_regions?.[region_id]) {
                log_message(`A new region in your atlas, heard of but never seen: ${translate(regions[region_id].name)}`);
            }
        });
        update_displayed_atlas();
    }

    if(rewards.chart) {
        //regions whose secrets are charted (docs/world.md, W2), deep ones left out: exploring finds them for a share of their effort,
        //in this life and the next ones; knowledge, so given again on load (nothing changes then)
        rewards.chart.forEach(region_id => {
            if(!regions[region_id]) {
                console.warn(`Tried to chart region "${region_id}", but no such region exists!`);
                return;
            }
            const charted = get_region_discoveries(region_id, get_location_region_id, locations).filter(discovery => !discovery.deep && chart_discovery(discovery.id));
            if(charted.length && inform_overall && !is_from_loading) {
                log_message(`Your atlas marks ${charted.length} secret${charted.length > 1 ? "s" : ""} of ${translate(regions[region_id].name)}`);
            }
        });
        if(!is_from_loading) {
            check_charted_progress();
        }
    }

    if(rewards.memories) {
        //knowledge that survives regression (data/memories.js)
        rewards.memories.forEach(memory_id => {
            if(!memories[memory_id]) {
                console.warn(`Tried to give memory "${memory_id}", but no such memory exists!`);
                return;
            }
            if(remember(memory_id)) {
                if(inform_overall && !is_from_loading) {
                    log_message(`You will remember this, whatever happens: ${translate(memories[memory_id].name)}`);
                }
                //bestiary entries that show what the hero remembers of a fight (the first weaver's second phase)
                Object.keys(enemy_killcount).filter(enemy_id => enemy_templates[enemy_id]?.memory_note?.memory === memory_id).forEach(enemy_id => {
                    update_bestiary_entry_tooltip(enemy_id);
                });
            }
        });
    }

    if(rewards.stockpile_raid && !only_unlocks && !is_from_loading) {
        //hired workers (H4): raiders take a share of the stockpiles of a region ("Raiders on the road" burned)
        const {region, share} = rewards.stockpile_raid;
        const taken = raid_region_stockpiles(region, share);
        const sites = Object.keys(taken);
        if(sites.length && inform_overall) {
            const total = sites.reduce((sum, location_id) => sum + taken[location_id], 0);
            log_message(`Raiders took ${total} thing${total === 1 ? "" : "s"} from your workers' stockpiles in ${translate(regions[region]?.name || region)}`
                        + ` (${sites.map(location_id => get_worker_place_name(location_id)).join(", ")})`, "workers");
            update_displayed_workers();
        }
    }

    if(rewards.awaken) {
        //the awakening (magic.js): kept by regressions, saved as "magic", so giving it again on load does nothing
        if(awaken()) {
            character.updateStatsAndDisplay();
            full_stats.mana = full_stats.max_mana;
            update_displayed_mana();
            if(inform_overall && !is_from_loading) {
                log_message("Something that was always there opens inside you, like an eye. %HeroName% can feel mana now", "activity_unlocked");
            }
            update_displayed_spells();
        }
    }

    if(rewards.spells) {
        //known spells are saved as "magic" and kept by regressions
        let has_learned = false;
        rewards.spells.forEach(spell_id => {
            if(learn_spell(spell_id)) {
                has_learned = true;
                if(inform_overall && !is_from_loading) {
                    log_message(`%HeroName% learned a new spell: ${translate(spells[spell_id].name)}`, "activity_unlocked");
                }
            }
        });
        if(has_learned) {
            update_displayed_spells();
        }
    }

    if(rewards.guilds) {
        //membership is saved on its own ("guild"), so joining again on load does nothing
        rewards.guilds.forEach(guild_id => {
            if(!guilds[guild_id]) {
                console.warn(`Tried to join guild "${guild_id}", but no such guild exists!`);
                return;
            }
            const member = character.getGuildMemberComponent();
            if(!member.belongsToGuild({guild_id})) {
                member.joinGuild({guild_id});
                record_guild_rank(guild_id, 0);
                if(inform_overall && !is_from_loading) {
                    log_message(`%HeroName% joined the ${guilds[guild_id].name}, at rank ${get_guild_rank_name(guild_id, 0)}`, "activity_unlocked");
                }
                update_displayed_guilds();
            }
        });
    }

    if(rewards.guild_rank) {
        Object.keys(rewards.guild_rank).forEach(guild_id => {
            raise_guild_rank(guild_id, rewards.guild_rank[guild_id], {inform: inform_overall && !is_from_loading});
        });
    }

    if(rewards.guild_reinstatement && !only_unlocks && !is_from_loading) {
        Object.keys(rewards.guild_reinstatement).forEach(guild_id => {
            reinstate_guild_rank(guild_id, rewards.guild_reinstatement[guild_id]);
        });
    }

    if(rewards.guild_xp && !only_unlocks) {
        Object.keys(rewards.guild_xp).forEach(guild_id => {
            add_guild_xp(guild_id, rewards.guild_xp[guild_id], {inform: inform_overall});
        });
    }

    if(rewards.blessing && !only_unlocks && !is_from_loading) {
        grant_blessing({tier: rewards.blessing.tier});
    }

    if(rewards.locks) {
        if(rewards.locks.textlines) {
            Object.keys(rewards.locks.textlines).forEach(dialogue_key => {
                const dialogue = dialogues[dialogue_key];
                for(let i = 0; i < rewards.locks.textlines[dialogue_key].length; i++) {
                    dialogue.textlines[rewards.locks.textlines[dialogue_key][i]].setLocked();
                }
            });
        }
        if(rewards.locks.npcs) {
            for(let i = 0; i < rewards.locks.npcs.length; i++) {
                NPCRegistry.get(rewards.locks.npcs[i]).setLocked();
                if(current_location.npcs.includes(rewards.locks.npcs[i])) {
                    is_current_location_reload_needed = true;
                }
            }
        }
        if(rewards.locks.locations) {
            for(let i = 0; i < rewards.locks.locations.length; i++) {
                was_any_location_availability_changed = lock_location({location: locations[rewards.locks.locations[i]]}) || was_any_location_availability_changed;
            }
        }

        if(rewards.locks.quests) {
            for(let i = 0; i < rewards.locks.quests.length; i++) {
                questManager.finishQuest({quest_id: rewards.locks.quests[i], skip_rewards: true})
            }
        }
        if(rewards.locks.actions) {
            for(let i = 0; i < rewards.locks.actions.length; i++) {
                lock_action({
                            dialogue_key: rewards.locks.actions[i].dialogue,
                            location_key: rewards.locks.actions[i].location,
                            action_key: rewards.locks.actions[i].action
                        });
            }
        }
    }

    if(rewards.reputation) {
        Object.keys(rewards.reputation).forEach(region => {
            ReputationManager.add_reputation({region, reputation: rewards.reputation[region]});
        });
        update_displayed_reputation();
    }

    if(was_any_location_availability_changed && !is_from_loading) {
        update_pathing();
        //shouldn't need any display updates
    }

    if(rewards.move_to && !only_unlocks) {
        if(source_type !== "action") {
            change_location({location_id: rewards.move_to.location});
        } else {
            //changes the current_location without breaking the action display (finishing it will trigger location reload anyway)
            change_current_location(rewards.move_to.location);
        }
    } else if(is_current_location_reload_needed) {
        change_location({location_id: current_location.id});
    }
}

/**
 * 
 * @param {Object} rewards_data
 * @param {Array} rewards_data.mixed_rewards [{chance_to_be_in_mix, rewards: [Rewards]}]
 */
function process_mixed_rewards({mixed_rewards, source_type, source_name, is_first_clear, inform_overall = true, inform_textline = true}) {
    const arr = mixed_rewards.rewards_array;

    const total_rewards = {};

    for(let i = 0; i < arr.length; i++) {
        if(arr[i].chance_to_be_in_mix && (Math.random() > arr[i].chance_to_be_in_mix)) {
            continue;
        }

        const selected_rewards = arr[i].possible_rewards[random_range(0, arr[i].possible_rewards.length-1)];

        if(selected_rewards.money) {
            total_rewards.money = (total_rewards.money || 0) + selected_rewards.money;
        }

        if(selected_rewards.xp) {
            total_rewards.xp = (total_rewards.xp || 0 ) + selected_rewards.xp;
        }

        if(selected_rewards.skill_xp) {
            if(!total_rewards.skill_xp) {
                total_rewards.skill_xp = {};
            }
            Object.keys(selected_rewards.skill_xp).forEach(skill_id => {
                total_rewards.skill_xp = (total_rewards.skill_xp || 0)  + selected_rewards.skill_xp[skill_id];
            });
        }

        if(selected_rewards.items) {
            if(!total_rewards.items) {
                total_rewards.items = [];
            }
            for(let i = 0; i < selected_rewards.items.length; i++) {
                if(typeof selected_rewards.items[i] === "string") {
                    total_rewards.items.push(selected_rewards.items[i]);
                } else {
                    let found = false;
                    for(let j = 0; j < total_rewards.items.length; j++) {
                        if(typeof total_rewards.items[j] === "string") {
                            continue;
                        } else {
                            if(total_rewards.items[j].item === selected_rewards.items[i].item && total_rewards.items[j].quality === selected_rewards.items[i].quality) {
                                found = true;
                                total_rewards.items[j].count = (total_rewards.items[j].count || 1) + (selected_rewards.items[i].count || 1);
                            }
                        }
                    }
                    if(!found) {
                        total_rewards.items.push(selected_rewards.items[i]);
                    }
                }
            }
        }

        //effect durations are summed
        if(selected_rewards.active_effects) {
            if(!total_rewards.active_effects) {
                total_rewards.active_effects = {};
            }
            Object.keys(selected_rewards.active_effects).forEach(effect_id => {
                total_rewards.active_effects[effect_id] = total_rewards.active_effects[effect_id] ?? 0;
                total_rewards.active_effects[effect_id] += selected_rewards.active_effects[effect_id];
            });
        }

        //unlocks can just be processed here since there's nothing to sum up anyway
        process_rewards({
            rewards: selected_rewards,
            source_type, source_name, is_first_clear, inform_overall, inform_textline, only_unlocks: true, is_from_loading: false,
        });
        
    }
    
    //non-unlock rewards get processed together because it looks better in message log; unlocks will go through it again, but won't do anything new
    process_rewards({
        rewards: total_rewards,
        source_type, source_name, is_first_clear, inform_overall, inform_textline, only_unlocks: false, is_from_loading: false,
    });
}


/**
 * 
 * @param {Object} data
 * @param {Object} data.delayed_rewards {id, delay} 
 */
function prepare_delayed_rewards({delayed_rewards, source_type, inform_textline, source_name}) {
    if(!pending_rewards[delayed_rewards.id]) {
        pending_rewards[delayed_rewards.id] = {delay: delayed_rewards.delay};
    } else {
        pending_rewards[delayed_rewards.id].delay = Math.min(delayed_rewards.delay, pending_rewards[delayed_rewards.id].delay);
    }

    pending_rewards[delayed_rewards.id].source = {source_type, inform_textline, source_name};
}

function tick_delayed_rewards(time_in_minutes = 1) {
    Object.keys(pending_rewards).forEach(key => {
        pending_rewards[key].delay -= (time_in_minutes ?? 1);

        if(pending_rewards[key].delay <= 0) {
            process_rewards({rewards: delayed_rewards[key], ...pending_rewards[key].source});
            delete pending_rewards[key];
        }
    });
}

/**
 * 
 * @param {*} selected_activity location activity property (job or training)
 * @returns if current time is within working hours
 */
function can_work(selected_activity) {
    //closed by its display conditions (e.g. during a world event); the ongoing activity is a copy, so its original is looked up
    const original_activity = selected_activity.getAvailabilityComponent ? selected_activity : current_location?.activities?.[selected_activity.id];
    if(original_activity?.getAvailabilityComponent && !original_activity.canBeDisplayed(get_context())) {
        return false;
    }

    //exploring: only while there's something left to find here, or a survey of the region to finish (docs/world.md, W2)
    if(activities[selected_activity.activity_name]?.tags?.exploring && !get_next_discovery_at(current_location?.id) && !has_unfinished_survey(current_location)) {
        return false;
    }

    //if can start at all
    if(!selected_activity.infinite) {
        if(selected_activity.availability_time){
            if(selected_activity.availability_time.end > selected_activity.availability_time.start) {
                //ends on the same day
                if(current_game_time.hour * 60 + current_game_time.minute > selected_activity.availability_time.end*60
                    ||  //too late
                    current_game_time.hour * 60 + current_game_time.minute < selected_activity.availability_time.start*60
                    ) {  //too early
                    
                    return false;
                }
                if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason())) {
                    //can't be done in current season
                    return false;
                }  
            } else { //ends on the next day (i.e. working through the night)
                if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason(1))) {
                    //ends on new season during which it's not available
                    return false;
                }  

                if(current_game_time.hour * 60 + current_game_time.minute > selected_activity.availability_time.start*60
                    //too late
                    ||
                    current_game_time.hour * 60 + current_game_time.minute < selected_activity.availability_time.end*60
                    //too early

                ) {  
                    return false;
                }
            }
        } else {
            if(!selected_activity.availability_seasons?.includes(current_game_time.getSeason())) {
                //can't be done in current season
                return false;
            }  
        }
    }

    return true;
}

/**
 * 
 * @param {} selected_job location job property
 * @returns if there's enough time to earn anything
 */
function enough_time_for_earnings(selected_job) {

    if(!selected_job.infinite) {
        //if enough time for at least 1 working period
        if(selected_job.availability_time.end > selected_job.availability_time.start) {
            //ends on the same day
            if(current_game_time.hour * 60 + current_game_time.minute + selected_job.gathering_time_needed - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60
                ||  //not enough time left for another work period
                current_game_time.hour * 60 + current_game_time.minute < selected_job.availability_time.start*60
                ) {  //too early to start (shouldn't be allowed to start and get here at all)
                return false;
            }
        } else {
            //ends on the next day (i.e. working through the night)
  
            if(!selected_job.availability_time.includes(current_game_time.getSeason(1))) {
                //ends on new season during which it's not available
                return false;
            } 

            if(current_game_time.hour * 60 + current_game_time.minute > selected_job.availability_time.start*60
                //timer is past the starting hour, so it's the same day as job starts
                && 
                current_game_time.hour * 60 + current_game_time.minute + selected_job.working_period  - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60 + 24*60
                //time available on this day + time available on next day are less than time needed
                ||
                current_game_time.hour * 60 + current_game_time.minute < selected_job.availability_time.start*60
                //timer is less than the starting hour, so it's the next day
                &&
                current_game_time.hour * 60 + current_game_time.minute + selected_job.working_period  - selected_job.gathering_time%selected_job.gathering_time_needed > selected_job.availability_time.end*60
                //time left on this day is not enough to finish
                ) {  
                return false;
            }
        }
    }

    return true;
}

/**
 * 
 * @param {String} npc_id 
 */
function start_dialogue(event) {
    const target = dialogue_div_to_talkable.get(event.target);
    if(target.tags.npc) {
        add_to_content_stack({content_type: "dialogue", data: {npc_id: target.id}});
    } else {
        add_to_content_stack({content_type: "dialogue", data: {interactable_id: target.id}});
    }
}

function end_dialogue() {
    current_dialogue_source = {};
    remove_from_content_stack(content_stack_removal_options.TOP);
}

function reload_normal_location() {
    update_displayed_normal_location(current_location);
}

/**
 * @description called when textline in dialogue is clicked
 * @param {String} textline_key 
 */
function start_textline(textline_key){

    //todo: it can be NPC or Interactable...

    const dialogue = get_current_dialogue();
    const textline = dialogue.textlines[textline_key];

    if(!textline.canBeStarted(get_context())) {
        //this generally shouldn't be reachable:
        //handle everything with display_conditions, only use start_conditions for things like taking money from player
        return;
    }

    //a textline's price: its money start condition with remove (written as {money} or [{money}], which the availability wraps once more);
    //nothing took it before, so the priestess's ritual was free
    const money_condition = textline.getAvailabilityComponent().start_conditions.flat()[0]?.money;
    if(money_condition?.remove) {
        if(character.money < money_condition.number) {
            return;
        }
        character.money -= money_condition.number;
        update_displayed_money();
    }

    //a bargain's price (the fey, docs/world.md W10): health, mana or this life's souls, paid before the boon
    if(textline.price) {
        const obstacle = get_price_obstacle(textline.price);
        if(obstacle) {
            log_message(obstacle, "hero_missed");
            return;
        }
        pay_price(textline.price);
    }

    process_rewards({rewards: textline.rewards, source_type: "textline", inform_textline: false, source_name: current_dialogue_source.id});
    prepare_delayed_rewards({delayed_rewards: textline.delayed_rewards, source_type: "textline", inform_textline: false, source_name: current_dialogue_source.id});

    //curiosity only grows from asking new things, so it can't be farmed by repeating the same line
    const picked_textline_key = dialogue.name + ":" + textline_key;
    if(textline.rewards?.reputation) {
        const record = textline_reputation[picked_textline_key] ||= {};
        Object.keys(textline.rewards.reputation).forEach(region => {
            record[region] = (record[region] || 0) + textline.rewards.reputation[region];
        });
    }
    if(!picked_textlines[picked_textline_key]) {
        picked_textlines[picked_textline_key] = true;
        add_xp_to_skill({skill: skills["Curiosity"], xp_to_add: 3});
    }

    if(textline.otherUnlocks) {
        textline.otherUnlocks();
    }

    
    let text = get_textline_answer(textline);

    let data = {text: text};

    if(current_dialogue_source.type === "npc") {
        data.npc_id = current_dialogue_source.id;
    } else if(current_dialogue_source.type === "interactable") {
        data.interactable_id = current_dialogue_source.id;
    }

    if(textline.branches_into?.length) {
        fill_action_box({content_type: "dialogue_branch", data: {...data, textlines: textline.branches_into}});
    } else {
        fill_action_box({content_type: "dialogue_answer", data});
    }
}

/**
 * @param {Object} price a bargain's price (Textline.price, docs/world.md W10; GameAction.price, W11): {health_share, mana, mana_share, souls_share}
 * @returns {String|null} why the hero can't pay it now, or null
 */
function get_price_obstacle(price) {
    if(!price) {
        return null;
    }
    if(price.health_share && !(full_stats.health > price.health_share * full_stats.max_health)) {
        return "You haven't the health left to pay that price";
    }
    if(price.mana && (!is_awakened() || !(full_stats.mana >= price.mana))) {
        return "You haven't the mana to pay that price";
    }
    if(price.mana_share && (!is_awakened() || !(full_stats.mana >= price.mana_share * full_stats.max_mana - 0.5))) {
        return "You haven't the mana to pay that price";
    }
    if(price.souls_share && !(regression_state.loop_souls >= 1)) {
        return "You have gathered no souls in this life to pay that price with";
    }
    return null;
}

/**
 * takes a bargain's price: a share of the max health (never the last of it), mana, a share of the max mana, a share of this life's
 * souls (take_loop_souls())
 * @param {Object} price {health_share, mana, mana_share, souls_share}
 */
function pay_price(price) {
    if(price.health_share) {
        full_stats.health = Math.max(1, full_stats.health - price.health_share * full_stats.max_health);
        update_displayed_health();
    }
    if(price.mana || price.mana_share) {
        full_stats.mana = Math.max(0, full_stats.mana - (price.mana || 0) - (price.mana_share || 0) * full_stats.max_mana);
        update_displayed_mana();
    }
    if(price.souls_share) {
        const taken = take_loop_souls(price.souls_share);
        log_message(`You gave away ${format_number(taken)} souls of this life`, "hero_missed");
        update_displayed_souls();
    }
}

/**
 * Attaches context to textline's .getText()
 * @param {Textline} textline 
 * @returns textline answer
 */
function get_textline_answer(textline) {
    return textline.getText(get_context());
}

/**
 * 
 * @returns context for condition processing
 */
function get_context() {
    const context = {
        character,
        current_game_time,
        season: current_game_time.getSeason(),
        global_flags,
        height_values,
        playable_races,
        locations,
        quests,
        regression: {
            loop_count: regression_state.loop_count,
            last_end: regression_state.last_end,
            soul_class: get_soul_class(regression_state.total_souls).id,
            soul_classes: monster_classes.map(monster_class => monster_class.id),
            has_anchor: !!regression_state.anchor,
            memories: Object.keys(regression_state.memories || {}),
            origin: get_life_origin_id(), //other cradles (docs/world.md, W6)
        },
    };
    //guild_id: rank of the exam the hero can take now (see get_guild_exam_rank), for the condition guild_exam
    context.guild_exams = {};
    context.guild_reinstatements = {}; //guild_id: rank the guild can reinstate the hero at, for the condition guild_reinstatement
    Object.keys(guilds).forEach(guild_id => {
        context.guild_exams[guild_id] = get_guild_exam_rank(guild_id);
        context.guild_reinstatements[guild_id] = get_guild_reinstatement_rank(guild_id);
    });
    //for the condition weather: the temperature is the one shown (updated every minute of game time)
    context.weather = {
        raining: is_raining(),
        rained_recently: has_rained_recently(),
        sandstorm: is_sandstorm(),
        ashfall: is_ashfall(),
        gale: is_gale(),
        temperature: current_temperature,
    };
    //for the condition magic (magic.js)
    context.magic = {awakened: is_awakened(), known_spells: [...magic_state.known_spells],
                     full_mana: (full_stats.max_mana || 0) > 0 && full_stats.mana >= full_stats.max_mana - 0.5};
    //for the condition tide (docs/world.md, W5; tides.js)
    context.tide = get_tide(current_game_time).state;
    //for the condition stir (docs/world.md, W11; stir.js)
    context.stir = get_stir(current_game_time).state;
    //group tags of the active effects, for the condition effect_groups (e.g. no offering while a blessing is active)
    context.active_effect_groups = [...new Set(Object.keys(active_effects).flatMap(effect_key => Object.keys(effect_templates[effect_key]?.group_tags || {})))];
    context.world_events = {
        active: get_active_world_event_ids(context),
        witnessed: Object.keys(world_event_state.witnessed),
        outcomes: {...world_event_state.outcomes},
    };
    return context;
}

//broken time (W14): the school bonuses of the region the hero is in (Chronomancy in the Unwound lands)
set_school_place_bonus_provider(school => get_place_school_bonus(current_location, school));

/**
 * @returns {Boolean} the hero's place is dark now: a dark place, or a place of normal light at night (not in a timeless region)
 */
function is_hero_in_the_dark() {
    return !!current_location && (current_location.light_level === "dark" || (current_location.light_level === "normal" && is_night_at(current_location)));
}

//magic at work (M7, src/work.js): the effects that help gathering, crafting and the garden
set_work_context_provider(() => ({active_effects, is_dark: is_hero_in_the_dark(),
                                  equipment_work: get_equipment_work_multipliers(Object.values(character.getEquipment?.() || {}))}));

//hired workers' logistics (H3): the Bunkhouses' slots, and the gardens a garden hand can tend
set_extra_slots_provider(() => get_bunkhouse_slots());
set_garden_availability_provider((location_id, context) => is_garden_available(location_id, conditions => !!process_conditions([conditions || {}], context)));
set_garden_site_check(location_id => !!gardens[location_id]);
//the world (H4): the memory "Familiar faces" reveals the candidates' traits and potentials, and the candidates of earlier lives
set_crew_knowledge_provider(() => regression_state.memories?.["Familiar faces"] !== undefined);
set_past_hands_provider(() => regression_state.past_hands);

//magic.js checks spells' required conditions and damage modifiers (the weather) against it; null before the game is ready
set_magic_context_provider(() => {
    try {
        return get_context();
    } catch(error) {
        return null;
    }
});

/**
 * @param {Object} context context without its world_events part, for the events' own conditions
 * @returns {Array} ids of the world events happening now
 */
function get_active_world_event_ids(context) {
    const now = get_world_minutes(current_game_time);
    return Object.values(world_events).filter(event => event.isInTime(now) && event.doesFollow(world_event_state.outcomes) 
                                                    && process_conditions([event.conditions], context))
                                      .map(event => event.id);
}

/**
 * @returns {Array} world events the hero remembers (they noticed them in a past loop) that aren't over and weren't witnessed
 *                  in this loop, soonest first, without those that follow an event that ended otherwise in this loop;
 *                  in the limbo, "now" is when the hero will wake up
 */
function get_foreseen_world_events() {
    const now = get_world_minutes(current_game_time);
    return Object.values(world_events).filter(event => regression_state.memories?.[event.memory] && !world_event_state.witnessed[event.id] 
                                                       && event.getEndMinutes() > now && event.canFollow(world_event_state.outcomes))
                                      .sort((a, b) => a.getStartMinutes() - b.getStartMinutes());
}

/**
 * @param {WorldEvent} event 
 * @returns {Boolean} whether the hero is at the event's location, or in one of its combat zones
 */
function is_at_world_event_location(event) {
    return event.location_id === current_location.id || event.location_id === current_location.parent_location?.id;
}

/**
 * @param {WorldEvent} event 
 * @returns {Boolean} whether the hero, awake, can notice the event from where they are (at its location, they always can)
 */
function can_notice_world_event(event) {
    if(is_at_world_event_location(event) || event.noticed_from === "anywhere") {
        return true;
    }
    return event.noticed_from === "outside" && !current_location.is_under_roof;
}

/**
 * decides how a world event that just ended turned out in this loop (the first outcome whose conditions are met) and processes it;
 * the hero reads it and learns it only if they noticed the event
 * @param {WorldEvent} event 
 * @param {Object} context 
 * @returns {Boolean} whether it had an outcome
 */
function resolve_world_event_outcome(event, context) {
    if(event.outcomes.length === 0 || world_event_state.outcomes[event.id]) {
        return false;
    }
    const outcome = event.outcomes.find(outcome => process_conditions([outcome.conditions], context));
    if(!outcome) {
        return false;
    }
    world_event_state.outcomes[event.id] = outcome.id;
    process_rewards({rewards: outcome.rewards, source_type: "world_event", source_name: event.id});
    if(world_event_state.noticed[event.id]) {
        log_message(translate(outcome.text), "activity_unlocked");
        learn_world_event_ending(event);
    }
    return true;
}

/**
 * the hero learns how the event ended in this loop (they keep it through regressions, for the chronicle), and is told if fate changed
 * @param {WorldEvent} event 
 */
function learn_world_event_ending(event) {
    const outcome = event.getOutcome(world_event_state.outcomes[event.id]);
    if(outcome && learn_world_event_outcome(event.id, outcome.id)) {
        log_message(translate("world event fate changed", {event: translate(event.name), outcome: translate(outcome.name)}), "activity_unlocked");
        grant_regression_achievements();
    }
}

/**
 * notices and witnesses the world events happening now (data/world_events.js), once per loop each, and shows the content that
 * depends on them when one starts or ends where the hero is; called every tick and on changing location, not in the limbo
 */
function check_world_events() {
    if(!has_game_started || regression_state.is_in_limbo || !current_location) {
        return;
    }
    const context = get_context();
    const active_ids = context.world_events.active;
    const previous = world_event_state.active;
    world_event_state.active = Object.fromEntries(active_ids.map(event_id => [event_id, true]));
    const ended_ids = Object.keys(previous).filter(event_id => !world_event_state.active[event_id]);
    const changed_ids = [...active_ids.filter(event_id => !previous[event_id]), ...ended_ids];
    let needs_reload = changed_ids.some(event_id => world_events[event_id]?.location_id === current_location.id);
    let was_anything_new = changed_ids.length > 0;

    //an event that ran its course (not one whose conditions stopped being met) has its outcome, wherever the hero is
    const now = get_world_minutes(current_game_time);
    ended_ids.forEach(event_id => {
        const event = world_events[event_id];
        if(event && now >= event.getEndMinutes() && resolve_world_event_outcome(event, context)) {
            needs_reload = needs_reload || event.location_id === current_location.id;
        }
    });

    if(!is_sleeping) {
        active_ids.forEach(event_id => {
            const event = world_events[event_id];
            if(!world_event_state.noticed[event_id] && can_notice_world_event(event)) {
                world_event_state.noticed[event_id] = true;
                was_anything_new = true;
                log_message(translate(event.notice_text), "activity_unlocked");
                process_rewards({rewards: {memories: [event.memory]}, source_type: "world_event", source_name: event_id});
            }
            if(is_at_world_event_location(event) && !world_event_state.witnessed[event_id]) {
                world_event_state.witnessed[event_id] = true;
                was_anything_new = true;
                needs_reload = true;
                log_message(translate(event.witness_text), "activity_unlocked");
                process_rewards({rewards: event.witness_rewards, source_type: "world_event", source_name: event_id});
                if(event.follows && world_events[event.follows.event]) {
                    //seeing the consequences tells how the event it follows ended
                    learn_world_event_ending(world_events[event.follows.event]);
                }
            }
        });
    }

    if(was_anything_new) {
        update_displayed_souls();
    }

    //locations that open or close with an event (start_conditions, e.g. the Slums during the "Quarantine") change the travel times
    if(changed_ids.length > 0 && pathfinder) {
        update_pathing();
    }

    //a combat zone that is only there during an event (e.g. "Village outskirts") sends the hero back when it ends
    if(changed_ids.length > 0 && current_location.tags.combat_zone && current_location.parent_location && !current_location.canBeStarted(get_context())) {
        change_location({location_id: current_location.parent_location.id});
        return;
    }

    //redraws the location only when nothing is shown on top of it; otherwise it's redrawn when that ends
    if(needs_reload && current_location.tags.safe_zone && content_stack.length === 0 && !is_in_trade() && !is_sleeping && !is_reading) {
        reload_normal_location();
    }
}

function unlock_combat_stance(stance_id) {
    if(!stances[stance_id]) {
        console.warn(`Tried to unlock stance "${stance_id}", but no such stance exists!`);
        return;
    }

    if(!stances[stance_id].isUnlocked()) {
        log_message(`You have learned a new stance: "${stances[stance_id].name}"`, "location_unlocked");
    }
    stances[stance_id].setUnlocked();
    update_displayed_stance_list(current_stance);
}

/**
 * @returns {String|undefined} the type of the weapon the hero holds (items.js, Weapon), none when unarmed
 */
function get_hero_weapon_type() {
    return character.getEquipment().weapon?.weapon_type;
}

/**
 * @param {Object} stance
 * @returns {Boolean} whether the hero's weapon allows that stance (stances with required_weapons, combat_stances.js)
 */
function is_stance_usable(stance) {
    return !!stance && stance.allowsWeapon(get_hero_weapon_type());
}

/**
 * the stance the hero fights with: the current one, unless the weapon doesn't allow it (then the normal one);
 * the combat code and the stats read the stance through this
 * @returns {Object} stance
 */
function get_active_stance() {
    return is_stance_usable(current_stance) ? current_stance : stances["normal"];
}

/**
 * falls back to the normal stance when the weapon no longer allows the selected one (weapon changed or taken off);
 * called when equipment changes and on every tick
 */
function check_stance_weapon() {
    if(!is_stance_usable(selected_stance)) {
        log_message(`${selected_stance.name} needs ${format_required_weapons(selected_stance)}: back to the normal stance`);
        change_stance({stance_id: "normal"});
    } else if(!is_stance_usable(current_stance)) {
        change_stance({stance_id: "normal", is_temporary: true});
    }
}

/**
 * @param {Object} stance
 * @returns {String} e.g. "a sword", "a sword or a spear"
 */
function format_required_weapons(stance) {
    return stance.required_weapons.map(type => `${/^[aeiou]/.test(type) ? "an" : "a"} ${type}`).join(" or ");
}

function change_stance({stance_id, is_temporary = false, skip_weapon_check = false}) {
    if(!is_temporary && !skip_weapon_check && stances[stance_id] && !is_stance_usable(stances[stance_id])) {
        //a weapon stance without its weapon: the selection is refused (the list shows the one still selected)
        log_message(`${stances[stance_id].name} needs ${format_required_weapons(stances[stance_id])}`);
        update_displayed_stance(selected_stance);
        return;
    }
    if(is_temporary) {
        if(!stances[stance_id]) {
            throw new Error(`No such stance as "${stance_id}"`);
        }
        if(!stances[stance_id].isUnlocked()) {
            throw new Error(`Stance "${stance_id}" is not yet unlocked!`);
        }

    } else {
        selected_stance = stances[stance_id];
        update_displayed_stance(selected_stance);
    }
    
    current_stance = stances[stance_id];

    character.updateStatsAndDisplay();
    if(current_combat && !current_combat.is_special_combat) {
        current_combat.resetCombatLoops(true); //param will be used to award 'Persistence' xp only when change was due to low stamina and not to a player click
        update_displayed_fighters_stats();
    }
}

/**
 * @description handle faving/unfaving of stances
 * @param {String} stance_id 
 */
function fav_stance(stance_id) {
    if(faved_stances[stance_id]) {
        delete faved_stances[stance_id];
    } else if(stances[stance_id].isUnlocked()){
        faved_stances[stance_id] = true;
    } else {
        console.warn(`Tried to fav a stance '${stance_id}' despite it not being unlocked!`);
    }
    update_displayed_faved_stances();
}

/**
 * @description sets attack cooldowns and new enemies, either from provided list or from current location, called whenever a new enemy group starts
 * @param {List<Enemy>} enemies 
 */
function set_new_combat({enemies} = {}) {

    if(current_combat) {
        end_combat();
    }

    if(!current_location.get_next_enemies){
        return;
    }

    enemies ||= current_location.get_next_enemies({context: get_context()}); //conditional spawns (docs/bestiary.md, B2)

    reset_spell_cooldowns(); //cooldowns of spells last one fight (magic.js)
    current_combat = new Combat({attackers: [character], defenders: enemies});

    current_combat.start();
}

function start_combat() {
    if(current_combat == null) {
        set_new_combat();
    }
}

function finish_combat_round(was_special_combat) {
    if(current_location.is_dungeon) {
        finish_dungeon_fight();
        return;
    }
    current_location.enemy_groups_killed += 1;
    if(!was_special_combat) {
        current_location.note_fight_won?.(); //broken time (W14)
    }
    if(current_location.enemy_groups_killed > 0 && current_location.enemy_groups_killed % current_location.enemy_count == 0) {
        //a first clear sends the hero back to the parent location, so the zone is remembered first
        const cleared_zone = current_location;
        get_location_rewards(current_location);

        if(!was_special_combat) {
            do_quest_event({
                quest_event_type: "clear",
                quest_event_target: cleared_zone.id,
                quest_event_count: 1,
            });

            const souls = register_zone_clear(cleared_zone.id, get_zone_soul_value(cleared_zone), cleared_zone.first_clear_soul_multiplier);
            if(souls > 0) {
                log_message(`First clear of ${cleared_zone.name}, in all your lives: the hourglass draws ${Math.floor(souls)} souls from the place`, "activity_unlocked");
                update_displayed_souls();
            }

            //story fights don't count for loop challenges (or omens), as they aren't affected by soul pressure either
            if(!cleared_zone.is_challenge) {
                report_game_event("clear", {class_index: get_monster_class(get_zone_max_rank(cleared_zone)).index, zone_id: cleared_zone.id});
                master_challenges_at(get_monster_class(get_zone_max_rank(cleared_zone)).index);
            }
        }
    }
    update_location_kill_count(current_location);
    set_new_combat();
}

/**
 * a combat zone (or a floor of the Undercroft) of that class was cleared: the active loop challenges are mastered at that class if it's
 * at least the soul class
 * @param {Number} class_index 
 */
function master_challenges_at(class_index) {
    const mastered = register_challenge_clear(class_index);
    if(mastered.length) {
        grant_regression_achievements();
        const soul_class = get_hero_soul_class();
        mastered.forEach(challenge_id => {
            log_message(`Challenge mastered at class ${soul_class.id}: ${translate(loop_challenges[challenge_id].name)}. `
                        + `Every soul you gather from now on is worth a little more`, "activity_unlocked");
        });
        update_displayed_souls();
    }
}

/**
 * the end of a fight in the Undercroft (docs/world.md, W4): it counts for the floor, whose last fight opens the stairs down
 */
function finish_dungeon_fight() {
    dungeon_state.fights += 1;
    if(!dungeon_state.cleared && dungeon_state.fights >= get_floor_fights(dungeon_state.floor)) {
        clear_dungeon_floor(dungeon_state.floor);
    }
    if(!current_location?.is_dungeon) {
        return;
    }
    if(dungeon_state.auto_descend && can_descend()) {
        descend_dungeon();
        return;
    }
    update_location_kill_count(current_location);
    set_new_combat();
}

/**
 * the hero won the last fight of a floor of the Undercroft: the deepest floor ever pays souls, a landing opens its camp and its chest, and
 * some floors hold a relic
 * @param {Number} floor 
 */
function clear_dungeon_floor(floor) {
    const zone = current_location;
    const class_index = get_monster_class(Math.round(get_floor_rank(floor))).index;
    dungeon_state.cleared = true;
    dungeon_state.deepest = Math.max(dungeon_state.deepest || 0, floor);
    log_message(floor < dungeon_floor_count ? `Floor ${floor} of the Undercroft is cleared: the stairs down are open`
                                            : `The last floor of the Undercroft is cleared: there is nothing deeper than this`, "activity_unlocked");

    const souls = register_dungeon_record(floor, get_soul_value(Math.round(get_floor_rank(floor))));
    if(souls !== null) {
        if(souls > 0) {
            log_message(`Floor ${floor}, the deepest you have ever been in all your lives: the hourglass draws ${Math.floor(souls)} souls from the dark`, "activity_unlocked");
        }
        grant_regression_achievements();
        update_displayed_souls();
    }

    const relic = get_floor_relic(floor);
    if(relic) {
        dungeon_state.relics[floor] = true;
        log_message(`In the dust of floor ${floor}, something has waited a long time for you`, "activity_unlocked");
        process_rewards({rewards: {items: [relic]}, source_type: "location", source_name: zone.name});
    }

    if(is_landing_floor(floor) && (dungeon_state.landing || 0) < floor) {
        reach_dungeon_landing(floor);
    }

    report_game_event("clear", {class_index, zone_id: zone.id, floor});
    master_challenges_at(class_index);
    if(current_location === zone) {
        update_displayed_combat_location(zone, {keep_tab: true});
    }
}

/**
 * the hero reached a landing of the Undercroft (the last floor of a stratum) in this life: its camp opens, with its bed, the hero will
 * start below it from now on, and its chest is found once
 * @param {Number} floor 
 */
function reach_dungeon_landing(floor) {
    dungeon_state.landing = floor;
    const stratum = get_stratum(floor);
    log_message(`Floor ${floor} is a landing. Delvers of old made camp here, and their ropes still lead up: you will start below it from now on`, "activity_unlocked");
    const rewards = {memories: ["Undercroft landings"]};
    if(!dungeon_state.chests[floor]) {
        dungeon_state.chests[floor] = true;
        const class_index = get_monster_class(Math.round(get_floor_rank(floor))).index;
        const gems = {};
        for(let i = 0; i < config.dungeon_chest_gems; i++) {
            const gem_id = get_random_gem_id(class_index);
            gems[gem_id] = (gems[gem_id] || 0) + 1;
        }
        rewards.items = [...stratum.chest, ...Object.keys(gems).map(gem_id => ({item: gem_id, count: gems[gem_id]}))];
        log_message(`The delvers left a chest at the landing of the ${stratum.id.toLowerCase()}`, "activity_unlocked");
    }
    process_rewards({rewards, source_type: "location", source_name: current_location?.name});
    open_dungeon_landing_camp();
}

/**
 * opens the camp of the Undercroft's landings once the hero has one (reached in this life, or remembered from an earlier one); leaving
 * the Undercroft then goes up to it
 * @param {Object} [param0]
 * @param {Boolean} [param0.skip_message]
 */
function open_dungeon_landing_camp({skip_message = false} = {}) {
    const camp = locations["Undercroft landing"];
    if(!camp || camp.isUnlocked() || get_dungeon_landing() < 1) {
        return;
    }
    unlock_location({location: camp, skip_message});
    if(pathfinder && current_location) {
        update_pathing(); //the Undercroft's way out is the camp now
    }
}

/**
 * takes the stairs down to the next floor of the Undercroft, once the current one is cleared
 */
function descend_dungeon() {
    if(!current_location?.is_dungeon || !can_descend()) {
        return;
    }
    const previous_stratum = get_stratum_index(dungeon_state.floor);
    go_down_one_floor();
    if(current_combat) {
        end_combat();
    }
    const stratum = get_stratum(dungeon_state.floor);
    log_message(`You go down to floor ${dungeon_state.floor}` + (get_stratum_index(dungeon_state.floor) !== previous_stratum ? `, into the ${stratum.id.toLowerCase()}` : ""), "message_travel");
    progress_time({value: config.dungeon_descend_minutes, source: "travel"});
    character.updateStatsAndDisplay(); //the stratum's location types
    update_displayed_combat_location(current_location, {keep_tab: true});
    start_combat();
}

/**
 * @param {Boolean} [value] whether the hero goes down on their own once a floor is cleared (default: the other way)
 */
function toggle_dungeon_auto_descend(value) {
    dungeon_state.auto_descend = typeof value === "boolean" ? value : !dungeon_state.auto_descend;
    if(current_location?.is_dungeon) {
        update_displayed_combat_location(current_location, {keep_tab: true}); //on a cleared floor, the hero goes down at the end of this fight
    }
}

/**
 * @param {CombatZone} zone 
 * @returns {Number} highest soul value among the enemies of the zone (see monster_classes.js)
 */
function get_zone_soul_value(zone) {
    return get_soul_value(get_zone_max_rank(zone));
}

/**
 * @param {CombatZone} zone 
 * @returns {Number} highest rank among the enemies of the zone, which gives its monster class (0 if it has none)
 */
function get_zone_max_rank(zone) {
    const enemy_ids = [...(zone.enemies_list || []), ...(zone.enemy_groups_list || []).flatMap(group => group.enemies)];
    return Math.max(0, ...enemy_ids.filter(enemy_id => enemy_templates[enemy_id]).map(enemy_id => enemy_templates[enemy_id].rank || 0));
}

/**
 * @param {String} equip_slot 
 * @returns {String} names of the active loop challenges that keep that slot empty
 */
function get_challenge_names_forbidding_slot(equip_slot) {
    return get_active_challenges().filter(challenge => challenge.forbidden_slots.includes(equip_slot)).map(challenge => translate(challenge.name)).join(", ");
}

/**
 * @returns {Boolean} whether the hero may trade with merchants (not with the "Ascetic" loop challenge); logs why not
 */
function can_trade() {
    if(has_challenge_rule("no_trade")) {
        log_message("Merchants won't deal with you during this loop (Ascetic challenge)");
        return false;
    }
    return true;
}

/**
 * applies the active loop challenges when the hero wakes up: forbidden equipment goes back to the inventory, sleep ends
 */
function apply_challenge_rules() {
    const equipment = character.getEquipment();
    const removed = get_forbidden_slots().filter(slot => equipment[slot]);
    removed.forEach(slot => character_unequip_item(slot));
    if(removed.length) {
        log_message(`Your loop challenges make you put away what you wore in these slots: ${removed.join(", ")}`);
    }
    if(is_sleeping && has_challenge_rule("no_sleep")) {
        end_sleeping();
    }
}

/**
 * sets enemy to dead, disabled their attack, checks if that was the last enemy in group
 * @param {Enemy} enemy 
 * @return {Boolean} if that was the last of an enemy group
 */
function kill_target({target_index, fighter_index, is_target_an_attacker, do_quest_events = true, is_special_combat, by_spell = null}) {
    //target is the one getting killed, fighter is the one attacking the target
    const target = is_target_an_attacker ? current_combat.attackers[target_index] : current_combat.defenders[target_index];
    const fighter = is_target_an_attacker ? current_combat.defenders[fighter_index] : current_combat.attackers[fighter_index];

    if(target.tags.main_character) {
        console.error("Main character was designed as a target of kill_target()!");

    }
    
    target.is_alive = false;
    update_displayed_health_of_fighter({fighter_index: target_index, is_attacker: is_target_an_attacker});

    if(fighter.tags.main_character && target.add_to_bestiary && !is_target_an_attacker && !is_special_combat) {
        add_loop_souls(get_souls_for_kill({rank: target.rank, lifetime_kills: enemy_killcount[target.name] || 0}));
        //by_spell: the id of the spell that dealt the killing blow, if any (contracts that ask for kills by spells, data/contracts.js)
        //first_kill: that kind was never killed in any life (the "First sight" omen, docs/bestiary.md B6)
        report_game_event("kill", {class_index: get_monster_class(target.rank).index, enemy: target.name, soul_pressure: target.soul_pressure || 0, by_spell,
                                   first_kill: !enemy_killcount[target.name]},
                          {update_display: false});
        //the kind of monster that killed the hero at their last death: the first one killed since avenges them
        const vengeance = avenge_nemesis(target.name, get_soul_value(target.rank));
        if(vengeance) {
            log_message(`Vengeance! ${get_article(target.name) === "an" ? "An" : "A"} ${target.name}, like the one that killed you in life ${vengeance.nemesis.life}, falls by your hand. `
                        + `The hourglass draws ${format_number(vengeance.souls)} souls from it`, "activity_unlocked");
            report_game_event("vengeance", {enemy: target.name}, {update_display: false});
            grant_regression_achievements();
            update_bestiary_entry_name(target.name);
        }
        update_displayed_souls();
    }

    if(target.add_to_bestiary && !is_target_an_attacker && !is_special_combat) {
        game_stats.total_kills++; //the kills that count for the bestiary; was never counted before the loop history
        if(enemy_killcount[target.name]) {
            enemy_killcount[target.name] += 1;
            update_bestiary_entry_killcount(target.name);
        } else {
            enemy_killcount[target.name] = 1;
            create_new_bestiary_entry(target.name);
        }
        //a new kind, or a kind newly studied, can complete an achievement of the bestiary (docs/bestiary.md, B6)
        if(enemy_killcount[target.name] === 1 || enemy_killcount[target.name] === knowledge_levels.find(level => level.id === "studied").kills) {
            grant_bestiary_achievements();
        }
    }

    if(fighter.tags.main_character && do_quest_events && !is_special_combat) {
        do_quest_event({
            quest_event_type: "kill",
            quest_event_target: target.id,
            quest_event_count: 1,
        });

        Object.keys(target.tags || {}).forEach(tag => {
            do_quest_event({
                quest_event_type: "kill_any",
                quest_event_target: tag,
                quest_event_count: 1,
            });
        })
    }
}

/**
 * @param {Object} param0 
 * @param {Boolean} param0.is_combat 
 * @param {String} [param0.killer] key of the enemy that dealt the blow (enemy_templates), if it was one; if it's death, it becomes the nemesis
 */
function kill_player({is_combat = true, killer = null}) {
    if(is_regression_under_way) {
        return;
    }
    add_xp_to_skill({skill: skills["Stubbornness"], xp_to_add: 5, cap_gained_xp: false});

    if(is_combat) {
        game_stats.total_deaths++;
        if(game_stats.total_deaths >= 10) {
            process_rewards({rewards: {achievements: ["Not dead yet"]}, source_type: "death", source_name: "death count"});
        }

        //in hardcore, and with the "Glass soul" loop challenge, any defeat in combat is death
        if((game_options.hardcore_regression || has_challenge_rule("glass_soul") || is_next_defeat_deadly()) && die({killer})) {
            return;
        }

        log_message("%HeroName% has lost consciousness", "hero_defeat");
        const wounds = add_wound();
        report_game_event("wound");
        if(is_next_defeat_deadly()) {
            log_message(`%HeroName% suffered a grievous wound (${wounds}/${get_max_wounds()}). Losing consciousness again before it heals will be your death! A full night of sleep in a bed heals all wounds`, "hero_defeat");
        } else {
            log_message(`%HeroName% suffered a grievous wound (${wounds}/${get_max_wounds()}). A full night of sleep in a bed heals all wounds`, "hero_defeat");
        }
        update_displayed_souls();

        update_displayed_health();
        if(game_options.auto_return_to_bed && last_location_with_bed) {
            change_location({location_id: last_location_with_bed});
            start_sleeping();
        } else {
            change_location({location_id: current_location.parent_location.id});
        }
    }

    add_active_effect("Recovering", 2);
}

function use_stamina({stamina_to_use = 1, skip_persistence_xp_for_stance_change = false}) {

    //todo: move to hero?
    
    //tireless (a major affix of the legs and feet, docs/affixes.md) spends less
    full_stats.stamina -= stamina_to_use * (1 - get_worn_major("tireless"))/(full_stats.stamina_efficiency || 1);

    if(full_stats.stamina < 0)  {
        full_stats.stamina = 0;
    }

    if(full_stats.stamina < 1) {

        //double the gain if hp under 20%
        if(full_stats.health/full_stats.max_health < 0.2) {
            stamina_to_use *= 2;
        }
        for(let i = 0; i < cold_status_effects.length; i++) {
            if(active_effects[cold_status_effects[i]]) {
                stamina_to_use *= (1.19**i); //~x2 at i==4
            }
        }

        if(!skip_persistence_xp_for_stance_change) {
            add_xp_to_skill({skill: skills["Persistence"], xp_to_add: stamina_to_use});
        }
        update_displayed_stats();
    }

    update_displayed_stamina();
}

/**
 * adds xp to skills, handles their levelups and tooltips
 * @param skill - skill object 
 * @param {Number} xp_to_add 
 * @param {Boolean} should_info 
 * @returns {Boolean}
 */
function add_xp_to_skill({skill, xp_to_add = 1, should_info = true, use_bonus = true, add_to_parent = true, cap_gained_xp = true, is_from_loading = false, do_quest_events = true})
{
    if(!skill.canGainXP(get_context())) {
        return;
    }

    let {leveled, prev_name, new_name, was_hidden, message, unlocks} = character.addXPToSkill({skill, xp_to_add, should_info, use_bonus, add_to_parent, cap_gained_xp, is_from_loading, do_quest_events});

    const is_visible = skill.visibility_treshold <= skill.getTotalXP();

    if(was_hidden && is_visible) {
        //skill only now became visible, so it needs to be added to display
        create_new_skill_bar(skill);
        update_displayed_skill_bar(skill, false);
        
        if(typeof should_info === "undefined" || should_info) {
            log_message(`Unlocked new skill: ${skill.getName()}`, "skill_raised");
        }
    } 
    
    if(is_visible) {
        if(prev_name !== new_name) { //skill name has changed; this may trigger on levelup OR on becoming visible
            if(which_skills_affect_skill[skill.skill_id]) {
                for(let i = 0; i < which_skills_affect_skill[skill.skill_id].length; i++) {
                    update_displayed_skill_bar(skills[which_skills_affect_skill[skill.skill_id][i]], false);
                }
            }

            Object.keys(booklist_entry_divs).forEach(book_id => {
                //update anthology entry
                const bonuses = book_stats[book_id]?.bonuses?.xp_multipliers || {};
                if(bonuses[skill.skill_id]) {
                    update_booklist_entry(book_id, true);
                }
            });
            Object.keys(character.getItems()).forEach(inv_key => {
                //update equippable/useable/book item
                const item = getItemFromKey(inv_key);
                if(item.tags.usable) {
                    const effects = item.effects;
                    for(let i = 0; i < effects.length; i++) {
                        if(effect_templates[effects[i].effect].effects?.bonus_skill_levels?.[skill.skill_id]) {
                            update_displayed_character_inventory({item_key: inv_key});
                            return;
                        }
                    }
                } else if(item.tags.book) {
                    const bonuses = book_stats[item.id]?.bonuses?.xp_multipliers || {};
                    if(bonuses[skill.skill_id]) {
                        update_displayed_character_inventory({item_key: inv_key});
                    }
                } else if(item.tags.equippable) {
                    const bonuses = item.getBonusSkillLevels();
                    if(bonuses[skill.skill_id]) {
                        update_displayed_character_inventory({item_key: inv_key});
                    }
                }
            });
            Object.keys(character.getEquipment()).forEach(eq_slot => {
                //update equipped item
                if(!character.getEquipment()[eq_slot]) {
                    return;
                }
                const bonuses = character.getEquipment()[eq_slot].getBonusSkillLevels(); {
                    if(bonuses[skill.skill_id]) {
                        update_displayed_equipment();
                        update_displayed_character_inventory({equip_slot: eq_slot});
                    }
                }
            });
        }

        if(typeof message !== "undefined"){ 
        //not undefined => levelup happened and levelup message was returned
            leveled = true;

            update_displayed_skill_bar(skill, true);

            if(typeof should_info === "undefined" || should_info)
            {
                character.updateStatsAndDisplay();
            }

            if(typeof skill.get_effect_description !== "undefined")
            {
                update_displayed_skill_description(skill);
            }

            if(skill.is_parent) {
                update_all_displayed_skills_xp_gain();
            } else {
                update_displayed_skill_xp_gain(skill);
            }

            //no point doing any checks for optimization
            update_displayed_stamina_efficiency();
            
            process_rewards({source_name: skill.skill_id, source_type: "skill", rewards: unlocks, inform_overall: should_info});
            if(!is_from_loading) {
                check_book_stance_unlocks(skill.skill_id); //stance manuals teach their stance before the skill's milestone
            }
            
            if(typeof should_info === "undefined" || should_info){
                log_message(message, "skill_raised");
            }

            if(prev_name !== new_name) { //skill name has changed
                //display of skill name in other places (like tooltips of other skills) is handled slightly earlier
                if(!was_hidden && (typeof should_info === "undefined" || should_info)) {
                    log_message(`Skill ${prev_name} upgraded to ${new_name}`, "skill_raised");
                }

                if(current_location?.connected_locations && !current_activity) {
                    Object.keys(current_location.activities).forEach(activity_key => {
                        if(activities[current_location.activities[activity_key].activity_name].base_skills_names.includes(skill.skill_id)
                            || (skill.skill_id === "Patience" && activities[current_location.activities[activity_key].activity_name].type === "GATHERING")) {
                            update_gathering_tooltip(current_location.activities[activity_key]);
                        }
                    });
                }

                update_displayed_effects();
                //a bit lazy, but there shouldn't ever be enough to have any performance impact
            }

            if(speed_modifiers_from_skills[skill.skill_id] && !is_from_loading) {
                //check if skill affects any travel times, update pathing if so
                pathfinder = new Pathfinder();
                pathfinder.fill_connections(locations);
                travel_times = {};
                travel_times[current_location.id] = pathfinder.find_shortest_paths(current_location.id);
                //shouldn't need any display updates
            }
            if(!is_from_loading) {
                refresh_conditional_ways(); //a way out that needs this skill may be open now (docs/world.md, W1)
            }

            if(tags_for_droprate_modifier_skills[skill.skill_id]) { 
                //this skill affects some droprates, so bestiary update is required
                
                //go through enemy types that were killed, check if relevant tag is present, update related display if so
                Object.keys(enemy_killcount).forEach(enemy_id => {
                    if(enemy_templates[enemy_id].tags[tags_for_droprate_modifier_skills[skill.skill_id]]) {
                        //update_bestiary_entry(enemy_id);
                        update_bestiary_entry_tooltip(enemy_id);
                    }
                });
            }

            if(do_quest_events) {
                questManager.catchQuestEvent({
                    quest_event_type: "reach_skill",
                    quest_event_target: skill.skill_id,
                    quest_event_count: skill.getCurrentLvl(),
                });
            }
        } else {
            update_displayed_skill_bar(skill, false);
        }
    } else {
        //
    }

    return leveled;
}

/**
 * adds xp to character, handles levelups
 * @param {Number} xp_to_add 
 * @param {Boolean} should_info 
 */
function add_xp_to_character(xp_to_add, should_info = true, use_bonus) {
    const level_up = character.addXP({xp_to_add, use_bonus});
    
    if(level_up) {
        if(should_info) {
            log_message(level_up, "level_up");
        }
        
        full_stats.health = full_stats.max_health; //free healing on level up, because it's a nice thing to have
        character.updateStatsAndDisplay();
        report_game_event("level", {level: character.getCurrentLvl()});
    }

    update_displayed_character_xp(level_up);
}

/**
 * @param {Location} location game Location object
 * @description handles all the rewards for clearing location (both first and subsequent clears), adding xp and unlocking stuff
 */
function get_location_rewards(location) {

    let should_return = false;

    if(location.enemy_groups_killed == location.enemy_count || location.is_challenge) { //first clear

        if(location.is_challenge) {
            lock_location({location, challenge_self_lock: true});
        }
        should_return = true;
        
        if(location.first_reward) {
            process_rewards({rewards: location.first_reward, source_type: "location", source_name: location.name, is_first_clear: true, source_id: location.id});
        }
    } else if(location.repeatable_reward.xp && typeof location.repeatable_reward.xp === "number") {
        current_xp.recent = location.repeatable_reward.xp;
        current_xp.total += location.repeatable_reward.xp;
        current_xp.count++;
        
        process_rewards({rewards: {xp: location.repeatable_reward.xp}, source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});
    }

    if(location.rewards_with_clear_requirement) {
        for(let i = 0; i < location.rewards_with_clear_requirement.length; i++) {
            if(location.enemy_groups_killed == location.enemy_count * location.rewards_with_clear_requirement[i].required_clear_count)
            {
                //only once, on N-th clear
                process_rewards({rewards: location.rewards_with_clear_requirement[i], source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});
            }
        }
    }

    //calls in first clear give xp, this call omits xp to avoid repeating it
    //repeatable rewards are indeed intended to be called on first clear as well (with the exception of xp, duh)
    process_rewards({rewards: {...location.repeatable_reward, xp: null}, source_type: "location", source_name: location.name, is_first_clear: false, source_id: location.id});

    if(location.otherUnlocks) {
        location.otherUnlocks();
    }

    //return if need be; additional check in case it was already performed by rewards
    if(should_return && current_location?.tags.combat_zone) {
        change_location({location_id: current_location.parent_location.id}); //go back to parent location, only on first clear
    }
}

/**
 * Performs logging of provided loot
 * @param {*} param0 
 */
function process_current_loot({loot_list, is_combat, is_summary}) {
    current_loot.recent = {};

    loot_list.forEach(loot_list_entry => {
        const key = loot_list_entry.item_id || loot_list_entry.item_key;

        current_loot.recent[key] = {item_id: loot_list_entry.item_id, item_key: loot_list_entry.item_key, item_count: loot_list_entry.count};
        
        if(!current_loot.total[key] && loot_list_entry.count) {
            current_loot.total[key] = {item_id: loot_list_entry.item_id, item_key: loot_list_entry.item_key, item_count: loot_list_entry.count};
        } else {
            current_loot.total[key].item_count += loot_list_entry.count;
        }
    });
    
    log_loot({loot_list: current_loot, is_combat, is_dynamic: game_options.do_dynamic_loot_message, is_a_summary: is_summary && !game_options.do_dynamic_loot_message});
}

function clear_loot_information() {
    //called whenever changing a location or stopping an activity
    current_loot.recent = {};
    current_loot.total = {};
    current_xp.recent = 0;
    current_xp.total = 0;
    current_xp.count = 0;
    unassign_dynamic_messages();
}

/**
 * 
 * @param location game location object 
 * @returns whether it was actually unlocked (false meaning it was already available before)
 */
/**
 * opens the milestones (docs/world.md, W3: places halfway along a long road, with milestone_of) of the places the hero knows
 * (unlocked or finished), without reloading the location; called when a location is unlocked, and at startup for older saves
 * @param {Object} [param0]
 * @param {Boolean} [param0.skip_message]
 * @returns {Array} the milestones opened
 */
function open_milestones({skip_message = false} = {}) {
    const opened = [];
    Object.values(locations).forEach(location => {
        if(!location.milestone_of || location.isUnlocked()) {
            return;
        }
        if(location.milestone_of.some(location_id => locations[location_id]?.isUnlocked() || locations[location_id]?.isFinished?.())) {
            location.setUnlocked(); //its bed becomes a fast travel target once the hero has been there, like any other bed
            opened.push(location);
            if(!skip_message) {
                log_message(`You know a place to stop on the long road now: the ${location.name}`, "location_unlocked");
            }
        }
    });
    return opened;
}

function unlock_location({location, skip_message}) {
    let was_unlocked = false;
    if(!location.isUnlocked()){
        location.setUnlocked();
        was_unlocked = true;
        if(has_game_started) {
            update_bestiary_unknown_entries(); //the creatures of the zones it opens show as "???" in the bestiary (docs/bestiary.md, B2)
        }
        if(!skip_message) {
            const message = location.unlock_text || `Unlocked location "${location.name}"`;
            log_message(message, "location_unlocked");
        }

        //a milestone on the road to it opens with it (docs/world.md, W3)
        open_milestones({skip_message});

        //reloads the current location just in case it needs the new unlock to be added to current display
        //current action check most probably unnecessary
        if(current_location && !current_dialogue_source.id && !current_game_action) {
            //travel times have to include the new location before it's displayed, otherwise its travel time shows up empty
            update_pathing();
            change_location({location_id: current_location.id, skip_travel_time: true});
        }
    }

    if(location.housing?.isUnlocked()) {
        unlocked_beds[location.id] = true;
    }

    return was_unlocked;
}

/**
 * 
 * @param {*} param0 
 * @returns whether it was actually locked (false meaning it was already locked before)
 */
function lock_location({location, challenge_self_lock = false}) {
    let was_locked = false;
    if(favourite_locations[location.id]) {
        delete favourite_locations[location.id];
        if(!challenge_self_lock) {
            remove_fast_travel_choice({location_id: location.id});
        }
    }

    if(!location.isLocked()) {
        was_locked = true;
        location.setLocked();
    }
    if(last_combat_location === location.id) {
        last_combat_location = null;
    }

    return was_locked;
}

function add_location_to_favourites({location_id}) {
    if(favourite_locations[location_id]) {
        console.warn(`Tried to favourite location "${locations[location_id].name}" despite it already being in favourites`);
        return;
    }

    favourite_locations[location_id] = true;
    update_location_icon();
}

function remove_location_from_favourites({location_id, update_choices = true}) {
    if(!favourite_locations[location_id]) {
        console.warn(`Tried to unfavourite location "${locations[location_id].name}" despite it not being in favourites`);
        return;
    }

    delete favourite_locations[location_id];
    update_location_icon();
    if(update_choices) {
        remove_fast_travel_choice({location_id});
    }
}

function end_combat() {
    if(current_combat) {
        current_combat.end();
        current_combat = null;
    }
}

/**
 * the inventory entries of what a recipe made: one per quality, and for equipment that can have affixes one per quality and affixes,
 * each crafted item rolling its own (roll_affixes() in src/affixes.js)
 * @param {Object} param0 
 * @param {Item} param0.result the recipe's result (getResult())
 * @param {Object} param0.all_crafted {quality: count}
 * @returns {Array} [{item_key, count}]
 */
function get_crafted_item_entries({result, all_crafted}) {
    const parsed_key = JSON.parse(result.getInventoryKey());
    delete parsed_key.affixes;
    const affixable = can_have_affixes(result);
    const counts = {};
    const canonical_keys = {};
    Object.keys(all_crafted).map(x => Number(x)).forEach(quality => {
        const plain_key = JSON.stringify({...parsed_key, quality});
        if(!affixable) {
            counts[plain_key] = (counts[plain_key] || 0) + all_crafted[quality];
            return;
        }
        for(let i = 0; i < all_crafted[quality]; i++) {
            const affixes = roll_affixes({item: result, quality, context: {awakened: magic_state.awakened}});
            let item_key = plain_key;
            if(affixes.length) {
                const raw_key = JSON.stringify({...parsed_key, quality, affixes});
                //the item's own key, so that it's found again under the same string
                canonical_keys[raw_key] ??= getItemFromKey(raw_key).getInventoryKey();
                item_key = canonical_keys[raw_key];
            }
            counts[item_key] = (counts[item_key] || 0) + 1;
        }
    });
    return Object.keys(counts).map(item_key => ({item_key, count: counts[item_key]}));
}

function use_recipe(target, ammount_wanted_to_craft = 1) {

    const category = target.parentNode.parentNode.dataset.crafting_category;
    const subcategory = target.parentNode.parentNode.dataset.crafting_subcategory;
    const recipe_id = target.parentNode.dataset.recipe_id;
    //magic at work (M7, src/work.js): Forge heart raises the station's tier
    const station_tier = get_effective_station_tier(current_location, category);

    if(!category || !subcategory || !recipe_id) {
        //shouldn't be possible to reach this
        throw new Error(`Tried to use a recipe but either category, subcategory, or recipe id was not passed: ${category} - ${subcategory} - ${recipe_id}`);
    } else if(!recipes[category][subcategory][recipe_id]) {
        //shouldn't be possible to reach this
        throw new Error(`Tried to use a recipe that doesn't exist: ${category} -> ${subcategory} -> ${recipe_id}`);
    } else {
        const selected_recipe = recipes[category][subcategory][recipe_id];
        if(!selected_recipe.isAvailableAt(current_location.id)) {
            //a recipe of another station (station_locations, e.g. foci at the Mages' workshop): hidden here, see update_recipe_station_visibility()
            return;
        }
        const recipe_div = document.querySelector(`[data-crafting_category="${category}"][data-crafting_subcategory="${subcategory}"] [data-recipe_id="${recipe_id}"]`);
        let leveled = false;
        let xp_to_add;
        if(subcategory === "items") {
            const { available_ammount, materials } = selected_recipe.get_availability();    //TODO check, using new method
            let ammount_that_can_be_crafted = Math.min(ammount_wanted_to_craft, available_ammount);

            let attempted_crafting_ammount = ammount_that_can_be_crafted; //ammount that will be attempted (e.g. 100)
            let successful_crafting_ammount; //ammount that will succeed (e.g. 100 * 75.6% success = 75.6 -> 75 + 60% for another 1)
            //all 3 are 'crafting actions', not result counts

            if(ammount_that_can_be_crafted > 0) { 
                const success_chance = selected_recipe.get_success_chance(station_tier);
                let {result_id, count} = selected_recipe.getResult();

                const scale_results = selected_recipe.scale_results && count > 1;

                const recipe_skill = skills[selected_recipe.recipe_skill];

                const needed_xp = (recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP()) || Infinity;
                //const xp_per_craft = get_recipe_xp_value({category, subcategory, recipe_id});
                const xp_per_craft = Math.min(recipe_skill.getXPToNextLvl()*config.crafting_skill_xp_gains_cap, get_recipe_xp_value({category, subcategory, recipe_id})*character.getSkillXPGain(recipe_skill.skill_id));
                const estimated_xp_per_craft = xp_per_craft * success_chance;
                const needed_crafts = Math.ceil(needed_xp/estimated_xp_per_craft);
                
                attempted_crafting_ammount = Math.min(needed_crafts, ammount_that_can_be_crafted);
                successful_crafting_ammount = Math.floor(attempted_crafting_ammount*success_chance);
                
                //chance to get 1 more if it was not an integer
                const variable_craft = Math.random()<(attempted_crafting_ammount*success_chance - successful_crafting_ammount)?1:0;
                successful_crafting_ammount += variable_craft;
                
                //const current_gained_xp = (attempted_crafting_ammount-1)*estimated_xp_per_craft + (variable_craft?xp_per_craft:(xp_per_craft/4));
                const current_gained_xp = (successful_crafting_ammount + (attempted_crafting_ammount-successful_crafting_ammount)/4)*xp_per_craft;
                let success = 0;
                let fail = 0;
                
                if(attempted_crafting_ammount < ammount_that_can_be_crafted && current_gained_xp < needed_xp) {
                    //if more can be crafted and failed to get enough for a levelup, try to make up to 3 more (since it's 1/4th per fail and there's already 1 fail)
                    for(let i = 0; i < 2 && attempted_crafting_ammount+success+fail < ammount_that_can_be_crafted; i++) {
                        
                        if(Math.random()<success_chance) {
                            success++;
                        } else {
                            fail++;
                        }
                        
                        if((current_gained_xp + xp_per_craft*(success+fail/4)) >= needed_xp) {
                            break;
                        }
                    }
                    attempted_crafting_ammount += success + fail;
                    successful_crafting_ammount += success;
                }

                xp_to_add = current_gained_xp + xp_per_craft*(success+fail/4);

                game_stats.total_crafting_attempts += attempted_crafting_ammount;
                game_stats.total_crafting_successes += successful_crafting_ammount;
                report_game_event("craft", {amount: successful_crafting_ammount, items: successful_crafting_ammount * (count || 1), item_id: result_id});

                //remove used materials
                for (let i = 0; i < selected_recipe.materials.length; i++) {
                    let to_remove = selected_recipe.materials[i].count * attempted_crafting_ammount;

                    for (let j = 0; j < materials[i].items.length && to_remove > 0; j++) {
                        const removed = Math.min(materials[i].items[j].count, to_remove);
                        const key = materials[i].items[j].item.inventory_key;

                        character.removeFromInventory([{ item_key: key, item_count: removed }]);

                        to_remove -= removed;
                    }
                }

                const final_result_count =  count * successful_crafting_ammount; 
                //recipe is either full success or full fail

                const fuzzy_result = count * attempted_crafting_ammount * success_chance;
                const fuzzy_final_result_count = Math.floor(fuzzy_result) + (Math.random()<(fuzzy_result - Math.floor(fuzzy_result))?1:0);
                //recipe can be a partial success; ignores successful_crafting_ammount for crafting gains but still uses it for xp as of now
 
                const final_count = scale_results ? fuzzy_final_result_count : final_result_count;

                if(final_count) {
                    character.addToInventory([{item_key: item_templates[result_id].getInventoryKey(), count: final_count}]);
                    let msg = `Created ${item_templates[result_id].getName()}`;
                    if(attempted_crafting_ammount > 1 || scale_results) {
                        msg+=` [${final_count} out of ${count*attempted_crafting_ammount}]`;
                    } else {
                        msg+= ` x${final_count}`;
                    }
                    log_message(msg, "crafting");
                } else {
                    let msg = `Failed to create ${item_templates[result_id].getName()}`;
                    if(attempted_crafting_ammount > 1 || scale_results) {
                        msg+=` [0 out of ${count*attempted_crafting_ammount}]`;
                    } else {
                        msg+= ` x${count*attempted_crafting_ammount}`;
                    }
                    log_message(msg, "crafting");
                }

                leveled = add_xp_to_skill({skill: recipe_skill, xp_to_add: xp_to_add, cap_gained_xp: false, use_bonus: false});
                //no cap, as it was already capped; skip bonus as it was already added
                Object.keys(item_templates[result_id].tags).forEach(tag => {
                    const skill_id = crafting_tags_to_skills[tag];
                    if(skill_id) {
                        let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: xp_to_add/2, cap_gained_xp: true, use_bonus: false});
                        //cap, as it's assumed to not be a crafting skill; skip bonus as it was already added
                        if(leveled) {
                            character.addActiveEffectBonus(active_effects);
                            character.updateStatsAndDisplay();
                            Object.keys(character.getItems()).forEach(item_key => {
                                if(character.getItems()[item_key].item.tags.medicine) {
                                    //update display if medicine skill leveled up, as it would affect tooltips
                                    update_displayed_character_inventory({item_key});
                                }
                            });
                        }
                    }
                });
                
                if(attempted_crafting_ammount < ammount_that_can_be_crafted) {
                    use_recipe(target, ammount_that_can_be_crafted - attempted_crafting_ammount);
                }
                
                update_item_recipe_visibility();
                update_item_recipe_tooltips();
                
                if(leveled) {
                    //reload all recipe tooltips of matching category, except it's kinda pointless if reload happens anyway?
                }
            } else {
                console.warn(`Tried to use a recipe without having enough materials!`);
            }
            
        } else if(subcategory === "components" || selected_recipe.recipe_type === "component" || selected_recipe.recipe_type === "componentless" ) {
            //either component, clothing, or componentless
            //read the selected material, pass it as param

            const material_div = recipe_div.children[1].querySelector(".selected_material");
            if(!material_div) {
                return;
            } else {
                const material_1_key = material_div.dataset.item_key;
                const {id} = JSON.parse(material_1_key);
                const recipe_material = selected_recipe.materials.filter(x=> x.material_id===id)[0];
                //materials the row takes besides the chosen one (e.g. a focus's setting), without quality
                const extra_materials = (recipe_material.extra_materials || []).map(extra => ({
                    ...extra, item_key: item_templates[extra.material_id].getInventoryKey(),
                    held: character.getItems()[item_templates[extra.material_id].getInventoryKey()]?.count || 0,
                }));

                if(recipe_material.count <= character.getItems()[material_1_key]?.count && extra_materials.every(extra => extra.held >= extra.count)) {

                    const recipe_skill = skills[selected_recipe.recipe_skill];
                    let ammount_that_can_be_crafted = Math.min(ammount_wanted_to_craft, Math.floor(character.getItems()[material_1_key].count/recipe_material.count),
                                                               ...extra_materials.map(extra => Math.floor(extra.held/extra.count)));
                    let needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                    let accumulated_xp = 0;
                    let crafted_items = {};
                    let crafted_count = 0;
                    const all_crafted = {};
                    const result = selected_recipe.getResult(character.getItems()[material_1_key].item, station_tier);

                    let quality;

                    for(let i = 0; i < ammount_that_can_be_crafted; i++) {
                        //loop for every item to be crafted, as they differ in quality and resultingly in xp too
                        const result_tier = result.component_tier ?? result.item_tier;
                        quality = selected_recipe.roll_quality(station_tier - result_tier);

                        crafted_items[quality] = (crafted_items[quality]+1 || 1);
                        all_crafted[quality] = (all_crafted[quality]+1 || 1);
                        crafted_count++;

                        accumulated_xp += Math.min(
                            recipe_skill.getXPToNextLvl()*config.crafting_skill_xp_gains_cap, 
                            get_recipe_xp_value({category, subcategory, recipe_id, material_count:recipe_material.count, result_tier: result_tier, rarity_multiplier: rarity_multipliers[getItemRarity(quality)]})* character.getSkillXPGain(recipe_skill.skill_id)
                        );
                        if(accumulated_xp  >= needed_xp) {
                            const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                            const highest_qual = qualities[0];

                            if(crafted_count > 1) {
                                log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                            } else {
                                log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                            }

                            add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, cap_gained_xp: false, use_bonus: false});

                            crafted_items = {};
                            crafted_count = 0;
                            accumulated_xp = 0;
                            needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                        }
                    }
                    game_stats.total_crafting_attempts+=ammount_that_can_be_crafted;
                    game_stats.total_crafting_successes+=ammount_that_can_be_crafted;
                    report_game_event("craft", {amount: ammount_that_can_be_crafted, item_id: result.id, item: result});

                    if(crafted_count > 0) {
                        const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                        const highest_qual = qualities[0];

                        if(crafted_count > 1) {
                            log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");

                        } else {
                            log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                        }
                        add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, cap_gained_xp: false, use_bonus: false});
                    }

                    //keys of the crafted items, by quality and affixes, added (together with count) to the inventory
                    character.addToInventory(get_crafted_item_entries({result, all_crafted}));

                    //remove used mats
                    character.removeFromInventory([{item_key: material_1_key, item_count: recipe_material.count*ammount_that_can_be_crafted},
                                                   ...extra_materials.map(extra => ({item_key: extra.item_key, item_count: extra.count*ammount_that_can_be_crafted}))]);

                    //update display
                    material_div.classList.remove("selected_material");
                    if(character.getItems()[material_1_key]) { 
                        //if item is still present in inventory + if there's not enough of it = change recipe color
                        if(recipe_material.count > character.getItems()[material_1_key].count) { 
                            material_div.classList.add("recipe_unavailable");
                        }
                    } else {
                        material_div.remove();
                    }
                    
                    update_displayed_material_choice({category, subcategory, recipe_id, refreshing: true});
                    update_displayed_crafting_recipes();
                } else {
                    console.log("Tried to create an item without having necessary materials");
                }
            }
            
        } else if (subcategory === "equipment") {
            let ammount_that_can_be_crafted = ammount_wanted_to_craft;
            const comp = [];
            const component_keys = {};

            //read the selected components, pass them as params
            for (var i = 0; i < selected_recipe.components.length; i++) {
                const component_1_key = recipe_div.children[1].children[i].children[1].querySelector(".selected_component")?.dataset.item_key;
                if(!component_1_key) {
                    return;
                }
                if(!character.getItems()[component_1_key] || !character.getItems()[component_1_key].count) {
                    //a probably unnecessary check to see if they are actually in inventory
                    //no need to check how many there is as crafting always takes only 1
                    throw new Error(`Tried to create item with components that are not present in the inventory!`);
                }

                ammount_that_can_be_crafted = Math.min(ammount_that_can_be_crafted, character.getItems()[component_1_key].count);
                comp.push(character.getItems()[component_1_key]);
                component_keys[component_1_key] = true;
            }

            const recipe_skill = skills[selected_recipe.recipe_skill]; //should always be "Crafting" but who knows what changes in the future?
            let needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
            let accumulated_xp = 0;
            let crafted_items = {};
            let crafted_count = 0;
            const all_crafted = {};
            const result = selected_recipe.getResult(comp, station_tier);

            let quality;

            const component_stats = get_component_stats(comp);

            const comp_quality_weighted = component_stats.weighted_quality;
            const comp_tier_max = component_stats.max_tier;

            for(let i = 0; i < ammount_that_can_be_crafted; i++) {
                quality = selected_recipe.roll_quality(comp_quality_weighted, station_tier-comp_tier_max);

                crafted_items[quality] = (crafted_items[quality]+1 || 1);
                all_crafted[quality] = (all_crafted[quality]+1 || 1);
                crafted_count++;

                accumulated_xp += Math.min(
                    recipe_skill.getXPToNextLvl(), 
                    get_recipe_xp_value({category, subcategory, recipe_id, selected_components: comp, rarity_multiplier: rarity_multipliers[getItemRarity(quality)]})*character.getSkillXPGain(recipe_skill.skill_id)
                );
                            
                if(accumulated_xp >= needed_xp) {
                    const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                    const highest_qual = qualities[0];

                    if(crafted_count > 1) {
                        log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                    } else {
                        log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                    }

                    add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, use_bonus: false, cap_gained_xp: false});

                    crafted_items = {};
                    crafted_count = 0;
                    accumulated_xp = 0;
                    needed_xp = recipe_skill.getTotalXPToNextLvl() - recipe_skill.getTotalXP();
                }
            }

            game_stats.total_crafting_attempts+=ammount_that_can_be_crafted;
            game_stats.total_crafting_successes+=ammount_that_can_be_crafted;
            report_game_event("craft", {amount: ammount_that_can_be_crafted, item_id: result.id, item: result});

            if(crafted_count > 0) {
                const qualities = Object.keys(crafted_items).map(x => Number(x)).sort((a,b)=>b-a);
                const highest_qual = qualities[0];

                if(crafted_count > 1) {
                    log_message(`Created ${result.getName()} x${crafted_count} [highest quality: ${highest_qual}% x${crafted_items[highest_qual]}] (+${Math.floor(accumulated_xp)} xp)`, "crafting");

                } else {
                    log_message(`Created ${result.getName()} [${highest_qual}% quality] x1 (+${Math.floor(accumulated_xp)} xp)`, "crafting");
                }
                add_xp_to_skill({skill: recipe_skill, xp_to_add: accumulated_xp, use_bonus: false, cap_gained_xp: false});
            }

            //keys of the crafted items, by quality and affixes, added (together with count) to the inventory
            character.addToInventory(get_crafted_item_entries({result, all_crafted}));

            //remove used mats
            for (let i in comp) {
                character.removeFromInventory([{ item_key: comp[i].item.getInventoryKey(), item_count: ammount_that_can_be_crafted }]);
            }

            update_displayed_component_choice({ category, subcategory, recipe_id, component_keys });
        }  
    }
}

function add_to_content_stack({content_type, data, what_to_remove = content_stack_removal_options.TOP}) {
    content_stack.push({content_type, data, what_to_remove});

    switch_action_box_content();
}

function remove_from_content_stack() {
    const content = content_stack.pop();
    const what_to_remove = content.what_to_remove || content_stack_removal_options.TOP;

    if(what_to_remove === content_stack_removal_options.TOP) {
        //nothing - already done
    } else if(what_to_remove === content_stack_removal_options.ALL) {
        //clear it completely, which will default to location display
        while(content_stack[0]) {
            content_stack.pop();
        }
    } else {
        throw new Error(`No such content stack removal option as "${what_to_remove}"`);
    }

    switch_action_box_content();
}

function pass_data_down_the_content_stack({data}) {
    if(content_stack.length > 1) {
        content_stack[content_stack.length - 2].data.special = data;
    }
}

function switch_action_box_content() {
    //cancel everything when switching
    if(current_dialogue_source) {
        current_dialogue_source = {};
    } else if(current_activity) {
        current_activity = null;
        end_activity_animation();
    } else if(current_game_action) {
        current_game_action = null;
        end_activity_animation();
        stop_game_action_interval();
    }

    if(content_stack.length) {
        let {content_type, data} = content_stack[content_stack.length - 1];

        if(content_type.startsWith("dialogue")) {
            if(data.npc_id) {
                current_dialogue_source.id = data.npc_id;
                current_dialogue_source.type = "npc";
            } else if(data.interactable_id) {
                current_dialogue_source.id = data.interactable_id;
                current_dialogue_source.type = "interactable";
            }
        
        }
        if(content_type === "dialogue") {

            //nothing?
        } else if(content_type === "dialogue_answer") {
            //no need to handle this one? (and it's expected to not appear here), as there's no need to put the answer to the stack
        } else if(content_type === "dialogue_branch") {
            //need to handle this one, to allow infinite depth branching?
        } else if(content_type === "action") {
            //everything else is handled in action code
            if(data.npc_id) {
                current_dialogue_source.id = data.npc_id;
                current_dialogue_source.type = "npc";
            } else if(data.interactable_id) {
                current_dialogue_source.id = data.interactable_id;
                current_dialogue_source.type = "interactable";
            }
            current_game_action = data.action_key;
        } else if(content_type === "activity") {
            current_activity = data.activity;
            //no need to do much as nothing should be stackable on top of it
        } else {
            throw new Error(`Error on switching action box content: no such content type as "${content_type}"`);
        }

        if(content_type) {
            //something -> pass it forward
            fill_action_box({content_type, data});
        } else {
            //nothing -> shouldn't be possible
        }
        
    } else {
        //stack is empty, just display the current location

        change_location({location_id: current_location.id, skip_travel_time: true});
    }
}

function character_equip_item(item_key) {
    const equip_slot = character.getItems()[item_key]?.item?.equip_slot;
    if(equip_slot && get_forbidden_slots().includes(equip_slot)) {
        log_message(`You can't equip anything in the ${equip_slot} slot during this loop (${get_challenge_names_forbidding_slot(equip_slot)} challenge)`);
        return;
    }
    character.equipItemFromInventory(item_key);
    check_stance_weapon();
    update_displayed_stance_list(current_stance);
    refresh_conditional_ways();
    if(current_combat) {
        current_combat.resetCombatLoops(true);
        update_displayed_fighters_stats();
    } else if(current_location.tags.safe_zone) {
        //update resource gathering tooltips in case there's a skill lvl bonus change
        //done on any change as of now, but could be slightly optimized
        Object.keys(current_location.activities).forEach(activity_key => {
            if(current_location.activities[activity_key].gained_resources) {
                update_gathering_tooltip(current_location.activities[activity_key]);
            }
        });
    }
}

function character_unequip_item(item_slot) {
    character.unequipItem(item_slot);
    check_stance_weapon();
    update_displayed_stance_list(current_stance);
    refresh_conditional_ways();
    if(current_combat) {
        current_combat.resetCombatLoops(true);
        update_displayed_fighters_stats();
    }
}

/**
 * @param {Object} param0
 * @param {String} [param0.item_key] inventory key of an item the hero carries
 * @param {String} [param0.equip_slot] slot of an item the hero wears
 * @returns {Object|null} the item
 */
function get_socket_target({item_key, equip_slot}) {
    if(equip_slot) {
        return character.getEquipment()[equip_slot] || null;
    }
    return character.getItems()[item_key]?.item || null;
}

/**
 * @param {Object} item an equippable
 * @param {String} gem_id
 * @returns {String|null} why the gem can't be set into the item, null if it can
 */
function get_socket_obstacle(item, gem_id) {
    if(!item?.tags?.equippable || !item.getSocketCount() || !item_templates[gem_id]?.tags.gem) {
        return `${item?.getName?.() || "This"} has no socket`;
    }
    if(!get_gem_bonus(gem_id, item.getSocketCategory())) {
        return `${gem_id} can't be set into ${get_socket_category_name(item.getSocketCategory())}`;
    }
    return null;
}

function get_socket_category_name(category) {
    return {weapon: "a weapon", armor: "armor", shield: "a shield", jewelry: "jewelry"}[category] || category;
}

/**
 * sets a gem the hero carries into an item they carry or wear; the gem is used up, and a gem already in that socket is destroyed
 * @param {Object} param0
 * @param {String} param0.gem_key inventory key of the gem
 * @param {String} [param0.item_key] inventory key of the item, if it's carried
 * @param {String} [param0.equip_slot] slot of the item, if it's worn
 * @param {Number} [param0.socket_index] socket to fill (index in item.gems); by default the first empty one
 * @param {Boolean} [param0.skip_confirmation] replaces a gem without asking
 * @returns {String|null} inventory key of the item with the gem, null if nothing was done
 */
function socket_gem({gem_key, item_key, equip_slot, socket_index, skip_confirmation = false}) {
    const gem = character.getItems()[gem_key]?.item;
    const item = get_socket_target({item_key, equip_slot});
    if(!gem?.tags.gem || !item) {
        return null;
    }
    const obstacle = get_socket_obstacle(item, gem.id);
    if(obstacle) {
        log_message(obstacle);
        return null;
    }

    const socket_count = item.getSocketCount();
    const gems = item.getActiveGems();
    if(socket_index === undefined || socket_index === null) {
        if(gems.length >= socket_count) {
            log_message(`All the sockets of ${item.getName()} are taken: choose a gem to replace`);
            return null;
        }
        socket_index = gems.length;
    }
    if(!Number.isInteger(socket_index) || socket_index < 0 || socket_index >= socket_count) {
        return null;
    }

    const replaced = socket_index < gems.length ? gems[socket_index] : null;
    if(replaced && !skip_confirmation
        && !window.confirm(`Set ${gem.getName()} into ${item.getName()} in place of ${replaced}?\n\nThe ${replaced} will be destroyed.`)) {
        return null;
    }

    const new_gems = [...gems];
    new_gems[socket_index] = gem.id;
    const old_key = item.getInventoryKey();
    const key_data = JSON.parse(old_key);
    key_data.gems = new_gems;
    const new_item = getItemFromKey(JSON.stringify(key_data));
    const new_key = new_item.getInventoryKey();

    if(favourite_items[old_key]) {
        add_item_to_favourites(new_key);
    }
    character.removeFromInventory([{item_key: gem_key, item_count: 1}]);
    if(equip_slot) {
        //a new instance: the worn one may also be the item of an inventory stack
        character.getEquipment()[equip_slot] = new_item;
        character.addAllEquipmentBonus();
        character.updateStatsAndDisplay();
        update_displayed_equipment();
        if(favourite_items[old_key] && !character.getItems()[old_key]) {
            remove_item_from_favourites(old_key);
        }
        if(current_combat) {
            current_combat.resetCombatLoops(true);
            update_displayed_fighters_stats();
        }
    } else {
        character.removeFromInventory([{item_key: old_key, item_count: 1}]);
        character.addToInventory([{item_key: new_key, count: 1}], true);
    }

    if(replaced) {
        log_message(`You set ${gem.getName()} into ${item.getName()}, destroying the ${replaced}`, "crafting");
    } else {
        log_message(`You set ${gem.getName()} into ${item.getName()}`, "crafting");
    }
    update_displayed_character_inventory();
    return new_key;
}

/**
 * fuses config.gem_fuse_count gems of the same kind into one of the next tier
 * @param {String} gem_key inventory key of the gems
 * @param {Number} [times] fusions to do (as many as possible if Infinity)
 * @returns {Number} fusions done
 */
function fuse_gems(gem_key, times = 1) {
    const entry = character.getItems()[gem_key];
    const next_gem_id = get_next_gem_id(entry?.item?.id);
    if(!entry?.item?.tags.gem || !next_gem_id) {
        return 0;
    }
    const fusions = Math.min(times, Math.floor(entry.count / config.gem_fuse_count));
    if(!(fusions >= 1)) {
        log_message(`Fusing gems takes ${config.gem_fuse_count} of the same kind`);
        return 0;
    }
    const gem_name = entry.item.getName();
    character.removeFromInventory([{item_key: gem_key, item_count: fusions * config.gem_fuse_count}]);
    character.addToInventory([{item_key: item_templates[next_gem_id].getInventoryKey(), count: fusions}]);
    log_message(`You fuse ${fusions * config.gem_fuse_count} ${gem_name.toLowerCase()}s into ${fusions > 1 ? fusions + " " : ""}${next_gem_id.toLowerCase()}${fusions > 1 ? "s" : ""}`, "crafting");
    return fusions;
}

/**
 * takes equipment from the inventory apart (see salvage.js): its parts come back, at a share of its quality
 * @param {String} item_key 
 * @param {Object} [options]
 * @param {Boolean} [options.all] the whole stack, and every other stack of the same item that isn't a favourite, after a confirmation
 * @param {Boolean} [options.skip_confirmation]
 * @returns {Number} how many items were taken apart
 */
function salvage_item(item_key, {all = false, skip_confirmation = false} = {}) {
    const entry = character.getItems()[item_key];
    if(!entry) {
        return 0;
    }
    if(favourite_items[item_key]) {
        log_message("You won't take apart one of your favourites");
        return 0;
    }
    const obstacle = get_salvage_obstacle(entry.item);
    if(obstacle) {
        log_message(obstacle);
        return 0;
    }

    const name = entry.item.getName();
    let keys = [item_key];
    if(all) {
        keys = Object.keys(character.getItems()).filter(key => !favourite_items[key]
            && character.getItems()[key].item.getName() === name && !get_salvage_obstacle(character.getItems()[key].item));
        const total = keys.reduce((sum, key) => sum + character.getItems()[key].count, 0);
        if(!skip_confirmation && !window.confirm(`Take apart all ${total} ${name} that aren't favourites?`)) {
            return 0;
        }
    }

    const parts = {}; //"id|quality" -> {item_id, quality, count}
    const removed = [];
    let salvaged = 0;
    let xp = 0;
    keys.forEach(key => {
        const {item, count} = character.getItems()[key];
        const taken = all ? count : 1;
        const result = get_salvage_result(item);
        result.items.forEach(part => {
            const part_key = `${part.item_id}|${part.quality || ""}`;
            parts[part_key] ||= {...part, count: 0};
            parts[part_key].count += part.count * taken;
        });
        xp += get_salvage_xp(result.tier) * taken;
        salvaged += taken;
        removed.push({item_key: key, item_count: taken});
    });

    character.removeFromInventory(removed);
    const parts_list = Object.values(parts);
    if(parts_list.length) {
        character.addToInventory(parts_list.map(part => ({...part})));
    }
    add_xp_to_skill({skill: skills["Salvaging"], xp_to_add: xp});

    const parts_text = parts_list.map(part => `${part.item_id}${part.quality ? ` [${part.quality}%]` : ""} x${part.count}`).join(", ");
    log_message(`You take apart ${name}${salvaged > 1 ? ` x${salvaged}` : ""}: ${parts_text || "nothing worth keeping"}`, "crafting");
    return salvaged;
}

/**
 * @returns {Number} the highest tier of the station where the hero is, effects counted (get_effective_station_tier()), 0 without an open one
 */
function get_reforge_station_tier() {
    const crafting = current_location?.crafting;
    if(!crafting || (crafting.isUnlocked && !crafting.isUnlocked())) {
        return 0;
    }
    return Math.max(0, ...Object.keys(crafting.tiers || {}).map(category => get_effective_station_tier(current_location, category) || 0));
}

/**
 * @param {Object} item an equippable with affixes
 * @param {String} affix_id
 * @returns {{essence_id: String, essences: Number, money: Number}} what one reforge of that affix costs (docs/affixes.md, A4)
 */
function get_reforge_cost(item, affix_id) {
    const essence = affix_essences.find(entry => entry.tier === get_affix_tier(item));
    const is_major = affix_families[affix_id]?.kind === "major";
    return {essence_id: essence?.id, essences: is_major ? config.reforge_major_essences : config.reforge_essences,
            money: Math.max(1, Math.round(config.reforge_money_share * item.getValue({})))};
}

/**
 * @returns {{share: Number, offer_count: Number}} what the hero's Enchanting gives the offers
 */
function get_enchanting_bonus() {
    const level = Math.min(skills["Enchanting"].max_level, character.getTotalSkillLevel("Enchanting"));
    return {share: level / skills["Enchanting"].max_level, offer_count: config.reforge_offers + (level >= config.enchanting_third_offer_level ? 1 : 0)};
}

/**
 * @param {Object} item
 * @param {String} affix_id
 * @param {Object} [options]
 * @param {Boolean} [options.paying] to start one (the cost counts), or to choose among offers already paid for
 * @returns {String|null} why that affix of the item can't be reforged now
 */
function get_reforge_obstacle(item, affix_id, {paying = true} = {}) {
    if(!item?.affixes?.length || !item.affixes.some(affix => affix[0] === affix_id)) {
        return "It has no such affix";
    }
    const state = get_reforge_state(item.affixes);
    if(state && state.id !== affix_id) {
        return `Only its ${affix_families[state.id].name} can be reforged now`;
    }
    const tier = get_affix_tier(item);
    if(get_reforge_station_tier() < tier) {
        return `It needs a crafting station of tier ${tier} or more`;
    }
    if(paying) {
        if(state?.pending) {
            return "Choose among the offers first";
        }
        const cost = get_reforge_cost(item, affix_id);
        if((character.getItems()[item_templates[cost.essence_id]?.getInventoryKey()]?.count || 0) < cost.essences) {
            return `It takes ${cost.essences} ${cost.essence_id?.toLowerCase()}`;
        }
        if(character.money < cost.money) {
            return `It takes ${format_money(cost.money)}`;
        }
    }
    return null;
}

/**
 * replaces one of an inventory stack by the same item with other affixes
 * @returns {String} the new key
 */
function replace_item_affixes(item_key, affixes) {
    const key_data = JSON.parse(item_key);
    key_data.affixes = affixes;
    const new_item = getItemFromKey(JSON.stringify(key_data));
    const new_key = new_item.getInventoryKey();
    if(favourite_items[item_key]) {
        add_item_to_favourites(new_key);
    }
    character.removeFromInventory([{item_key, item_count: 1}]);
    character.addToInventory([{item_key: new_key, count: 1}], true);
    if(favourite_items[item_key] && !character.getItems()[item_key]) {
        remove_item_from_favourites(item_key);
    }
    return new_key;
}

/**
 * pays for a reforge of one affix of a carried item (docs/affixes.md, A4): from then on only that affix can be reforged on it; the
 * offers (get_reforge_offers()) wait for the hero's choice (finish_reforge())
 * @param {String} item_key
 * @param {String} affix_id
 * @returns {String|null} the item's new key
 */
function begin_reforge(item_key, affix_id) {
    const item = character.getItems()[item_key]?.item;
    const obstacle = get_reforge_obstacle(item, affix_id);
    if(obstacle) {
        log_message(obstacle);
        return null;
    }
    const cost = get_reforge_cost(item, affix_id);
    const state = get_reforge_state(item.affixes);
    character.removeFromInventory([{item_key: item_templates[cost.essence_id].getInventoryKey(), item_count: cost.essences}]);
    character.money -= cost.money;
    update_displayed_money();
    const affixes = item.affixes.map(([id, roll]) => id === affix_id ? [id, roll, (state?.reforges || 0) + 1, 1] : [id, roll]);
    const new_key = replace_item_affixes(item_key, affixes);
    add_xp_to_skill({skill: skills["Enchanting"], xp_to_add: config.enchanting_xp_per_tier * get_affix_tier(item) ** 1.2});
    log_message(`You reforge the ${affix_families[affix_id].name} of ${item.getDisplayName()}`, "crafting");
    update_displayed_character_inventory();
    return new_key;
}

/**
 * @param {String} item_key a carried item whose reforge waits for a choice
 * @returns {Array} [[id, roll], ...] its offers
 */
function get_pending_reforge_offers(item_key) {
    const item = character.getItems()[item_key]?.item;
    const state = get_reforge_state(item?.affixes);
    if(!state?.pending) {
        return [];
    }
    const {share, offer_count} = get_enchanting_bonus();
    return get_reforge_offers({item, affix_id: state.id, reforges: state.reforges, enchanting_share: share, offer_count,
                               context: {awakened: magic_state.awakened}});
}

/**
 * takes one of the offers of a paid reforge, or keeps the old affix
 * @param {String} item_key
 * @param {Number} choice an index of the offers, or -1 to keep the old affix
 * @returns {String|null} the item's new key
 */
function finish_reforge(item_key, choice) {
    const item = character.getItems()[item_key]?.item;
    const state = get_reforge_state(item?.affixes);
    if(!state?.pending) {
        return null;
    }
    if(get_reforge_obstacle(item, state.id, {paying: false})) {
        log_message(get_reforge_obstacle(item, state.id, {paying: false}));
        return null;
    }
    const offers = get_pending_reforge_offers(item_key);
    const offer = Number.isInteger(choice) && choice >= 0 ? offers[choice] : null;
    const affixes = item.affixes.map(([id, roll]) => {
        if(id !== state.id) {
            return [id, roll];
        }
        return offer ? [offer[0], offer[1], state.reforges, 0] : [id, roll, state.reforges, 0];
    });
    const new_key = replace_item_affixes(item_key, affixes);
    if(offer) {
        log_message(`The ${affix_families[state.id].name} becomes ${affix_families[offer[0]].name}`, "crafting");
    } else {
        log_message(`You keep the ${affix_families[state.id].name}`, "crafting");
    }
    update_displayed_character_inventory();
    return new_key;
}

/**
 * a kill by the hero can drop a gem of the enemy's class
 * @param {Object} param0
 * @param {Number} param0.rank enemy rank
 * @param {Number} [param0.drop_chance_modifier]
 * @returns {String|null} id of the gem dropped
 */
function roll_gem_drop({rank, drop_chance_modifier = 1}) {
    //gem finder (a major affix, docs/affixes.md) makes it likelier
    if(!(Math.random() < config.gem_drop_chance * drop_chance_modifier * (1 + get_worn_major("gem_finder")))) {
        return null;
    }
    return get_random_gem_id(get_monster_class(rank).index);
}

function use_item(item_key) { 
    const {id} = JSON.parse(item_key);
    const item_effects = item_templates[id].effects;
    let used = false;
    for(let i = 0; i < item_effects.length; i++) {
        used = add_active_effect(item_effects[i].effect,item_effects[i].duration, true) || used;
        /*
        const duration = item_templates[id].effects[i].duration;
        if(!active_effects[item_effects[i].effect] || active_effects[item_effects[i].effect].duration < duration) {

            active_effects[item_effects[i].effect] = new ActiveEffect({...effect_templates[item_effects[i].effect], duration});
            used = true;
        }
        */
    }

    //some medicine also closes wounds (e.g. Everbloom elixir); it's used up even if its effect is already active
    if(item_templates[id].heals_wounds && wound_state.wounds > 0) {
        const healed = heal_wounds(item_templates[id].heals_wounds);
        log_message(`${item_templates[id].getName()} closed ${healed > 1 ? healed + " of your wounds" : "one of your wounds"}`, "activity_unlocked");
        update_displayed_souls();
        used = true;
    }

    //some medicine also washes away the harmful effects (tagged "debuff"), like the Purge spell (e.g. Unicorn draught)
    if(item_templates[id].cleanses) {
        const removed = Object.keys(active_effects).filter(effect_id => active_effects[effect_id].tags?.debuff);
        removed.forEach(effect_id => delete active_effects[effect_id]);
        if(removed.length) {
            log_message(`${item_templates[id].getName()} washed away ${removed.join(", ")}`, "activity_unlocked");
            used = true;
        }
    }

    if(used) {
        update_displayed_effects();
        character.addActiveEffectBonus(active_effects);
        character.updateStatsAndDisplay();

        const recovered = [];
        Object.keys(item_templates[id].recovery_chances).forEach(recoverable => {
            const chance = item_templates[id].recovery_chances[recoverable];
            if(chance > Math.random()) {
                recovered.push({item_id: recoverable});
            }
        });
        character.addToInventory(recovered);

        //update consuming-related skills if relevant tags are present
        Object.keys(skill_consumable_tags).forEach(skill_id => {
            if(item_templates[id].tags[skill_consumable_tags[skill_id]]) {
                let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: (item_templates[id].value/10)**.6667});
                //if levelup, update all related tooltips
                if(leveled) {
                    character.addActiveEffectBonus(active_effects);
                    character.updateStatsAndDisplay();
                    Object.keys(character.getItems()).forEach(item_key => {
                        if(character.getItems()[item_key].item.tags[skill_consumable_tags[skill_id]]) {
                            update_displayed_character_inventory({item_key});
                        }
                    });
                }
            }
        });

        character.removeFromInventory([{item_key}]);
    }
}

function add_consumable_to_favourites(item_id) {
    if(!item_templates[item_id]) {
        throw new Error(`Tried to add "${item_id}" to auto consume, but no such item exists.`);
    } else if(!item_templates[item_id].tags.usable) {
        throw new Error(`Tried to add "${item_id}" to auto consume, but it's not a consumable.`);
    }
    favourite_consumables[item_id] = true;
    //update autouse button display? currently done in .html
}

function remove_consumable_from_favourites(item_id) {
    if(!favourite_consumables[item_id]) {
        throw new Error(`Tried to remove "${item_id}" from auto consume, but it's not there.`);
    }
    delete favourite_consumables[item_id];
    if(character.getItems()[item_templates[item_id].getInventoryKey()]) {
        //update autouse button display? currently done in .html
    }
}

function change_consumable_favourite_status(item_id) {
    if(!item_templates[item_id]) {
        throw new Error(`Tried to change "${item_id}" auto consum status, but no such item exists.`);
    } else if(!item_templates[item_id].tags.usable) {
        throw new Error(`Tried to change "${item_id}" auto consume status, but it's not a consumable.`);
    }

    if(favourite_consumables[item_id]) {
        remove_consumable_from_favourites(item_id);
    } else {
        add_consumable_to_favourites(item_id);
    }

    if(character.getItems()[item_templates[item_id].getInventoryKey()]) {
        //update autouse button display? currently done in .html
    }
}

function add_item_to_favourites(item_key) {
    favourite_items[item_key] = true;
}

function remove_item_from_favourites(item_key) {
    delete favourite_items[item_key];
}

function change_item_favourite_status(target, item_key) {
    if(item_key in favourite_items) {
        remove_item_from_favourites(item_key);
        update_fav_display(target, false);
    } else {
        add_item_to_favourites(item_key);
        update_fav_display(target, true);
    }

    if(character.getItems()[item_key]) {
        //it's in inventory, update display in inventory
        update_displayed_character_inventory({item_key});
    } 


    const equip_slot = getItemFromKey(item_key).equip_slot;
    if(equip_slot && character.getEquipment()[equip_slot]?.getInventoryKey() === item_key) {
        //it's in equips, update equipment part of inventory display
        update_displayed_character_inventory({equip_slot});
    }
}

/**
 * 
 * @param {String} effect_key 
 * @param {Number} duration 
 * @param {Boolean} was_xp_added whether this code should skip xp gain for relevant skill (if such exists) 
 * @returns {Boolean} whether effect was in fact applied (it wasn't active, it had shorter duration, or a weaker was active)
 */
function add_active_effect(effect_key, duration = 1, skip_xp){
    if(!effect_templates[effect_key]) {
        throw new Error(`No such active effect available as "${effect_key}"`);
    }
    let do_not_apply_because_stronger_is_active = false; //readable names are good, right?
    const was_already_active = active_effects[effect_key];
    const old_duration = active_effects[effect_key]?.duration ?? 0;

    if(!was_already_active) {
        Object.keys(active_effects).forEach(effect => {
            if(do_not_apply_because_stronger_is_active) {
                return;
            }
            Object.keys(effect_templates[effect].group_tags).forEach(group_tag => {
                if(do_not_apply_because_stronger_is_active) {
                    return;
                }
                if(group_tag in effect_templates[effect_key].group_tags) {
                    if(effect_templates[effect].group_tags[group_tag] > effect_templates[effect_key].group_tags[group_tag]) {
                        //stronger effect is active, skip
                        do_not_apply_because_stronger_is_active = true; 
                    } else {
                        //existing effect is weaker, aply the effect normally, remove the weaker
                        delete active_effects[effect];
                    }
                }
            });
        });

        if(do_not_apply_because_stronger_is_active) {
            //shouldn't need any recalculations or display updates as nothing was changed
            return;
        }
    } else {
        delete active_effects[effect_key];
    }
    active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    update_displayed_effects();
    
    if(!was_already_active) {
        character.addActiveEffectBonus(active_effects);
        character.updateStatsAndDisplay();
    }

    //no need to check for whether effect was activated, code won't reach this point if it wasn't
    if(!skip_xp) {
        //update consuming-related skills if relevant tags are present
        Object.keys(skill_consumable_tags).forEach(skill_id => {
            if(effect_templates[effect_key].tags[skill_consumable_tags[skill_id]]) {
                let leveled = add_xp_to_skill({skill: skills[skill_id], xp_to_add: (effect_templates[effect_key].base_xp_value * active_effects[effect_key].duration **.3333)});
                //if levelup, update all related tooltips
                if(leveled) {
                    character.addActiveEffectBonus(active_effects);
                    character.updateStatsAndDisplay();
                    Object.keys(character.getItems()).forEach(item_key => {
                        if(character.getItems()[item_key].item.tags[skill_consumable_tags[skill_id]]) {
                            update_displayed_character_inventory({item_key});
                        }
                    });
                }
            }
        });
    }

    return old_duration < active_effects[effect_key].duration;
}

//TODO - wip
function add_active_effect_to_enemy(target, effect_key, duration = 1, skip_xp){
    if(!effect_templates[effect_key]) {
        throw new Error(`No such active effect available as "${effect_key}"`);
    }

    let active_effects = target.active_effects;

    let do_not_apply_because_stronger_is_active = false; //readable names are good, right?
    const was_already_active = active_effects[effect_key];
    const old_duration = active_effects[effect_key]?.duration ?? 0;

    if(!was_already_active) {
        Object.keys(active_effects).forEach(effect => {
            if(do_not_apply_because_stronger_is_active) {
                return;
            }
            Object.keys(effect_templates[effect].group_tags).forEach(group_tag => {
                if(do_not_apply_because_stronger_is_active) {
                    return;
                }
                if(group_tag in effect_templates[effect_key].group_tags) {
                    if(effect_templates[effect].group_tags[group_tag] > effect_templates[effect_key].group_tags[group_tag]) {
                        //stronger effect is active, skip
                        do_not_apply_because_stronger_is_active = true; 
                    } else {
                        //existing effect is weaker, aply the effect normally, remove the weaker
                        delete active_effects[effect];
                    }
                }
            });
        });

        if(do_not_apply_because_stronger_is_active) {
            //shouldn't need any recalculations or display updates as nothing was changed
            return;
        }
    } else {
        delete active_effects[effect_key];
    }
    active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    update_displayed_effects();
    
    if(!was_already_active) {
        target.addActiveEffectBonus(active_effects);
        target.updateStatsAndDisplay();
    }

    //no need to check for whether effect was activated, code won't reach this point if it wasn't

    return old_duration < active_effects[effect_key].duration;
}



/**
 * gives the rewards of each reputation tier (see data/reputation_tiers.js) the first time the hero reaches it
 */
function check_reputation_tiers() {
    Object.keys(character.reputation).forEach(region => {
        get_reached_reputation_tier_ids(region).forEach(tier_id => {
            if(claimed_reputation_tiers[tier_id]) {
                return;
            }
            claimed_reputation_tiers[tier_id] = true;
            const tier = get_reputation_tier_entry(tier_id);
            const index = Number(tier_id.split(":")[1]);
            log_message(`${region} reputation: ${reputation_tier_names[index + 1]}. ${tier.message || ""}`, "activity_unlocked");
            if(tier.rewards) {
                process_rewards({rewards: tier.rewards, source_type: "reputation", source_name: tier_id});
            }
        });
    });
}

/**
 * adds reputation without processing any other reward (for reputation that is rebuilt on load)
 * @param {Object} reputation {region: amount}
 */
function add_reputation_from(reputation) {
    Object.keys(reputation || {}).forEach(region => {
        if(region in character.reputation) {
            ReputationManager.add_reputation({region, reputation: reputation[region]});
        }
    });
}

/**
 * raises the hero's rank in a guild (never lowers it) and remembers the highest rank reached in any loop
 * @param {String} guild_id
 * @param {Number} rank_index
 * @returns {Boolean} whether the rank went up
 */
function raise_guild_rank(guild_id, rank_index, {inform = true} = {}) {
    if(!guilds[guild_id]) {
        console.warn(`Tried to raise the rank in guild "${guild_id}", but no such guild exists!`);
        return false;
    }
    const member = character.getGuildMemberComponent();
    if(!member.increaseGuildRank({guild_id, target_rank: rank_index})) {
        return false;
    }
    record_guild_rank(guild_id, rank_index);
    if(inform) {
        log_message(`%HeroName% is now a rank ${get_guild_rank_name(guild_id, rank_index)} member of the ${guilds[guild_id].name}`, "activity_unlocked");
    }
    update_displayed_guilds();
    return true;
}

/**
 * @param {String} guild_id
 * @param {Number} xp
 */
function add_guild_xp(guild_id, xp, {inform = true} = {}) {
    const member = character.getGuildMemberComponent();
    if(!member.belongsToGuild({guild_id}) || !xp) {
        return;
    }
    const exam_before = get_guild_exam_rank(guild_id);
    member.addGuildXP({guild_id, xp_to_add: xp});
    if(inform) {
        log_message(`%HeroName% gained ${format_number(xp)} guild xp`);
    }
    const exam_after = get_guild_exam_rank(guild_id);
    if(inform && exam_after !== undefined && exam_after !== exam_before) {
        log_message(`%HeroName% can now take the exam for rank ${get_guild_rank_name(guild_id, exam_after)} at the ${guilds[guild_id].name}`, "activity_unlocked");
    }
    update_displayed_guilds();
}

/**
 * the effects of a cast that aren't damage (docs/magic.md): mana, healing, the effect, xp, the "cast" event
 * damage is dealt by the combat (models/combat.js), which calls this too
 * @param {Object} data
 * @param {Spell} data.spell
 * @param {Boolean} [data.in_combat] starts the spell's cooldown, and messages go to the combat log
 * @param {Boolean} [data.quiet] no message (spells kept up)
 * @param {Number} [data.xp_bonus] more school xp (the xp value of the enemies a damage spell hit)
 */
function resolve_spell_cast({spell, in_combat = false, quiet = false, xp_bonus = 0}) {
    const cost = get_spell_mana_spent(spell);
    full_stats.mana = Math.max(0, full_stats.mana - cost);
    const spell_name = translate(spell.name);

    if(spell.cleanse) {
        //removes the harmful effects (tagged "debuff": poisons, bleeding...)
        const removed = Object.keys(active_effects).filter(effect_id => active_effects[effect_id].tags?.debuff);
        removed.forEach(effect_id => delete active_effects[effect_id]);
        if(removed.length) {
            character.addActiveEffectBonus(active_effects);
            character.updateStatsAndDisplay();
            update_displayed_effects();
        }
        if(!quiet) {
            log_message(`%HeroName% cast ${spell_name}` + (removed.length ? ` and was cleansed of ${removed.join(", ")}` : ""), in_combat ? "hero_blocked" : "activity_finished");
        }
    }
    if(spell.heals_wounds) {
        const healed = heal_wounds(spell.heals_wounds);
        if(!quiet) {
            log_message(`%HeroName% cast ${spell_name}: ${healed > 1 ? healed + " wounds closed" : (healed ? "a wound closed" : "no wound to close")}`, "activity_unlocked");
        }
        update_displayed_souls();
    }

    if(spell.heal) {
        const healing = Math.round(10 * get_spell_power(spell) * spell.heal.power) / 10;
        const missing = full_stats.max_health - full_stats.health;
        update_health({ammount_to_restore: healing, add_xp: false});
        if(!quiet) {
            log_message(`%HeroName% cast ${spell_name} and recovered ${Math.round(10 * Math.min(missing, healing)) / 10} hp`, in_combat ? "hero_blocked" : "activity_finished");
        }
    }
    if(spell.effect) {
        const duration = get_spell_effect_duration(spell);
        add_active_effect(spell.effect.id, duration);
        if(!quiet) {
            log_message(`%HeroName% cast ${spell_name} (${spell.effect.id}, ${format_working_time(duration)})`, in_combat ? "hero_blocked" : "activity_finished");
        }
    }

    const has_school_leveled = add_xp_to_skill({skill: skills[spell.school], xp_to_add: spell.xp + xp_bonus});
    const has_control_leveled = add_xp_to_skill({skill: skills["Mana control"], xp_to_add: cost * config.mana_control_xp_per_mana});
    if(in_combat) {
        start_spell_cooldown(spell);
    } else {
        start_spell_recast(spell);
    }
    const has_recast_started = !in_combat && spell.recast_minutes > 0;
    report_game_event("cast", {spell: spell.id, school: spell.school});
    update_displayed_mana();
    //the "Magic" tab only when its numbers change: redrawing it on every cast would close a slot's list while it's being chosen
    //(new slots from Spellcasting redraw it through update_displayed_mana()), and the wait of a once-a-day spell
    if(has_school_leveled || has_control_leveled || has_recast_started) {
        update_displayed_spells();
    }
}

/**
 * a blow of the hero landed with a brand active (M6, docs/magic.md): takes the brand's mana and gives its xp
 * (models/combat.js calls it for blows that aren't a wand's or a staff's)
 * @param {Object} [options]
 * @param {Boolean} [options.give_xp] false in story fights, where weapon skills get no xp either
 * @returns {Object|null} {spell, damage} of the hit to add (before resistance, weaknesses and the crit), null without a brand or the mana
 */
function use_brand_on_blow({give_xp = true} = {}) {
    const spell = get_active_brand(active_effects);
    if(!spell) {
        return null;
    }
    const cost = get_brand_mana_cost(spell);
    if(full_stats.mana < cost) {
        return null;
    }
    full_stats.mana = Math.max(0, full_stats.mana - cost);
    let has_leveled = false;
    if(give_xp) {
        has_leveled = add_xp_to_skill({skill: skills[spell.school], xp_to_add: spell.brand.xp || 1}) || has_leveled;
        has_leveled = add_xp_to_skill({skill: skills["Mana control"], xp_to_add: cost * config.mana_control_xp_per_mana}) || has_leveled;
    }
    update_displayed_mana();
    if(has_leveled) {
        update_displayed_spells();
    }
    return {spell, damage: get_brand_damage(spell)};
}

/**
 * casts a utility spell, from the "Magic" tab or to keep it up
 * @param {String} spell_id 
 * @param {Object} [options]
 * @param {Boolean} [options.is_kept_up] recast because it's kept up: no message
 * @returns {Boolean} if it was cast
 */
function cast_spell(spell_id, {is_kept_up = false} = {}) {
    const spell = spells[spell_id];
    let obstacle = get_cast_obstacle(spell_id);
    if(!obstacle && spell?.heals_wounds && wound_state.wounds === 0) {
        obstacle = "no wounds";
    } else if(!obstacle && spell?.cleanse && !spell.heal && !spell.effect && !has_debuff(active_effects)) {
        obstacle = "no debuff";
    }
    if(!spell?.utility || obstacle) {
        if(!is_kept_up && spell) {
            if(obstacle === "mana") {
                log_message(`Not enough mana to cast ${translate(spell.name)} (${get_spell_mana_cost(spell)} needed)`);
            } else if(!spell.utility) {
                log_message(`${translate(spell.name)} can only be cast in combat, from the spell slots`);
            } else if(obstacle === "requirements") {
                log_message(`${translate(spell.name)}: ${translate(spell.required_text)}`);
            } else if(obstacle === "recast") {
                log_message(`${translate(spell.name)} can't be cast again yet (${format_working_time(magic_state.recasts[spell_id])})`);
            } else if(obstacle === "no wounds") {
                log_message(`%HeroName% has no wound for ${translate(spell.name)} to close`);
            } else if(obstacle === "no debuff") {
                log_message(`Nothing for ${translate(spell.name)} to cleanse`);
            }
        }
        return false;
    }
    if(regression_state.is_in_limbo || is_sleeping) {
        return false;
    }
    resolve_spell_cast({spell, quiet: is_kept_up, in_combat: false});
    return true;
}

/**
 * recasts the spells kept up whose effect has ended, if there's mana; not in combat zones, so they leave the mana to the loadout,
 * and not while sleeping
 */
function keep_up_spells() {
    if(!current_location || "parent_location" in current_location || is_sleeping) {
        return;
    }
    get_spells_to_keep_up(active_effects).forEach(spell => cast_spell(spell.id, {is_kept_up: true}));
}

/**
 * @param {Number} slot_index 
 * @param {String|null} spell_id 
 */
function set_spell_loadout_slot(slot_index, spell_id) {
    if(set_loadout_slot(Number(slot_index), spell_id || null)) {
        update_displayed_spells();
    }
}

function toggle_spell_keep_up(spell_id) {
    toggle_keep_up(spell_id);
    update_displayed_spells();
}

/**
 * an offering at the temple altar: the blessing of the current moon phase (active_effects.js), for config.blessing_duration × Piety,
 * Piety xp, and the count of offerings (kept through regressions) for "Devout"
 * @param {Number} tier 1 a lesser blessing, 2 a greater one
 */
function grant_blessing({tier = 1} = {}) {
    const phase = current_game_time.getMoonPhaseName(current_game_time.getMoonPhase());
    const effect_id = blessing_effects[phase]?.[Math.min(Math.max(tier, 1), 2) - 1];
    if(!effect_id) {
        console.error(`No blessing for the moon phase "${phase}"`);
        return;
    }
    const piety = character.getTotalSkillCoefficient({skill_id: "Piety", scaling_type: "multiplicative"});
    //"Lives of the saints" (book) lengthens them
    const duration = Math.round(config.blessing_duration * piety * get_book_effect("blessing_duration_multiplier"));
    add_active_effect(effect_id, duration, true);
    log_message(`The altar's stone feels warm under your hand: ${effect_id} (${Math.round(duration/6)/10} hours)`, "activity_unlocked");
    //a reward for the offering, not a repeated gain: not capped
    add_xp_to_skill({skill: skills["Piety"], xp_to_add: config.piety_xp_per_offering * tier, cap_gained_xp: false});
    game_stats.altar_offerings++;
    if(game_stats.altar_offerings >= config.devout_offerings) {
        process_rewards({rewards: {achievements: ["Devout"]}, source_type: "action", source_name: "altar1"});
    }
}

/**
 * @param {String} guild_id
 * @returns {Number|undefined} the rank whose exam the hero can take now: the one above theirs, once they have its guild xp, or
 *                             right away if they remember the guild's exams (its exam_memory: "Guild exams", "Mages' trials") and
 *                             reached that rank in a past life
 */
function get_guild_exam_rank(guild_id) {
    const member = character.getGuildMemberComponent();
    if(!guilds[guild_id]?.has_exams || !member.belongsToGuild({guild_id})) {
        return undefined;
    }
    const next = member.getGuildRank({guild_id}) + 1;
    if(next >= guilds[guild_id].rank_names.length) {
        return undefined;
    }
    if(member.getGuildXP({guild_id}) >= get_guild_xp_for_rank(guild_id, next)) {
        return next;
    }
    const exam_memory = guilds[guild_id].exam_memory;
    if(exam_memory && regression_state.memories?.[exam_memory] && next <= (regression_state.highest_guild_ranks?.[guild_id] ?? 0)) {
        return next;
    }
    return undefined;
}

/**
 * a later life skips what it has outgrown (docs/world.md, W1): a guild reinstates a member who remembers its exams (its exam_memory)
 * at the highest rank they reached in a past life, for a fee, without the exams
 * @param {String} guild_id 
 * @returns {Number|undefined} that rank, if it's above the hero's
 */
function get_guild_reinstatement_rank(guild_id) {
    const member = character.getGuildMemberComponent();
    const exam_memory = guilds[guild_id]?.exam_memory;
    if(!exam_memory || !regression_state.memories?.[exam_memory] || !member.belongsToGuild({guild_id})) {
        return undefined;
    }
    const highest = regression_state.highest_guild_ranks?.[guild_id] ?? 0;
    return highest > member.getGuildRank({guild_id}) ? highest : undefined;
}

/**
 * @param {Number} rank_index 
 * @returns {Number} the fee of a reinstatement at that rank
 */
function get_guild_reinstatement_fee(rank_index) {
    return config.guild_reinstatement_fee_per_rank * rank_index;
}

/**
 * reinstates the hero at a rank of a guild without its exams (rewards.guild_reinstatement); the exams skipped give their other rewards
 * (a bed, a workshop, recipes, achievements...) as if passed
 * @param {String} guild_id 
 * @param {Number} rank_index 
 */
function reinstate_guild_rank(guild_id, rank_index) {
    const member = character.getGuildMemberComponent();
    const current = member.getGuildRank({guild_id});
    Object.values(locations).filter(location => location.repeatable_reward?.guild_rank?.[guild_id] > current
                                             && location.repeatable_reward.guild_rank[guild_id] <= rank_index)
                            .sort((a, b) => a.repeatable_reward.guild_rank[guild_id] - b.repeatable_reward.guild_rank[guild_id])
                            .forEach(exam => {
        const rewards = {...exam.repeatable_reward};
        delete rewards.guild_rank;
        delete rewards.memories;
        process_rewards({rewards, source_type: "location", source_name: exam.id, inform_overall: true});
    });
    raise_guild_rank(guild_id, rank_index);
}

/**
 * reports something the hero did to everything that follows it: the omens of this life and the contracts taken
 * @param {String} event one of omen_events (data/omens.js) or contract kinds (data/contracts.js): kill, gather, craft, clear...
 * @param {Object} details {amount, enemy, item_id, item...}, depending on the event
 */
function report_game_event(event, details = {}, {update_display = true} = {}) {
    advance_omen_progress(event, details, {update_display});
    advance_contract_progress(event, details);
}

/**
 * advances the contracts taken (contracts.js) and says which ones can be handed in now
 */
function advance_contract_progress(event, details = {}) {
    if(!contract_state.active.length) {
        return;
    }
    const ready = advance_contracts(event, details);
    ready.forEach(contract => {
        log_message(`Contract done: ${get_contract_description(contract)}. Hand it in at the ${get_board_place_name(contract.board)}`, "activity_unlocked");
    });
    if(ready.length) {
        update_displayed_guilds();
        update_displayed_contracts();
    }
}

/**
 * @param {Object} contract a contract or an offer
 * @returns {String} what it asks, e.g. "Kill 20 Wolf rats"
 */
function get_contract_description(contract) {
    const template = contract_templates[contract.template_id];
    const task = describe_contract_task(contract, template);
    //docs/gameplay.md, 2 (Done, R1): who the contract is for, e.g. "Town council: kill 12 × Direwolf / Direwolf hunter"
    return template.client ? `${translate(template.client)}: ${task.charAt(0).toLowerCase()}${task.slice(1)}` : task;
}

/**
 * @param {Object} contract
 * @param {ContractTemplate} template
 * @returns {String} what the contract asks, e.g. "Kill 12 × Boar / Boar matriarch"
 */
function describe_contract_task(contract, template) {
    const quality = contract.min_quality ? ` of ${contract.min_quality}% quality or better` : "";
    if(template.kind === "kill") {
        return `Kill ${contract.count} × ${template.target.enemies.join(" / ")}${template.target.by_spell ? " with spells" : ""}`;
    } else if(template.kind === "gather") {
        return `Gather ${contract.count} × ${template.target.item}`;
    } else if(template.kind === "craft") {
        return `Craft ${contract.count} × ${template.target.item}`;
    } else if(template.kind === "survey") {
        return `Explore ${translate(regions[template.target.region]?.name)} for ${contract.count} hours`;
    } else {
        return `Deliver ${contract.count} × ${template.target.item}${quality}`;
    }
}

/**
 * @param {String} board_id
 * @returns {String} where the board is, for messages
 */
function get_board_place_name(board_id) {
    const board = contract_boards[board_id];
    return board.npc_id ? `${translate(board.name)} (${board.location_id})` : board.location_id;
}

/**
 * @param {Object} contract a contract or an offer
 * @returns {Object} the rewards it gives when handed in (see rewards.js)
 */
function get_contract_rewards(contract) {
    const template = contract_templates[contract.template_id];
    const board = contract_boards[contract.board];
    const rewards = {...(template.rewards || {})};
    if(contract.rewards.money) {
        rewards.money = contract.rewards.money;
    }
    if(contract.rewards.guild_xp && board.guild_id) {
        //the "Guild charter" (book) adds to the guild xp of contracts
        rewards.guild_xp = {[board.guild_id]: Math.round(contract.rewards.guild_xp * get_book_effect("guild_xp_multiplier"))};
    }
    if(template.reputation) {
        rewards.reputation = {...template.reputation};
    }
    return rewards;
}

/**
 * @param {Array} board_ids
 * @returns {Array} the boards among those the hero can use now, after drawing new offers on those that are due
 */
function refresh_contract_boards(board_ids) {
    const context = get_context();
    const are_conditions_met = (conditions) => !!process_conditions([conditions || {}], context);
    refresh_boards({
        day_count: current_game_time.day_count,
        get_rank: (guild_id) => character.getGuildMemberComponent().getGuildRank({guild_id}),
        are_conditions_met,
        get_item_value: (item_id, quality) => item_templates[item_id].getBaseValue({quality}),
        board_ids,
    });
    return board_ids.filter(board_id => {
        const board = contract_boards[board_id];
        if(!are_conditions_met(board.conditions)) {
            return false;
        }
        if(board.guild_id) {
            return true;
        }
        //an artisan's commissions are shown once they could ask for something the hero can make, or while something is under way
        return get_board_offers(board_id).length || get_board_contracts(board_id).length
               || Object.values(contract_templates).some(template => template.board === board_id && are_conditions_met(template.conditions));
    });
}

/**
 * @param {String} location_id
 * @returns {Array} ids of the boards at that location the hero can use now (with fresh offers); commission boards only once
 * one of their commissions fits the hero's skills
 */
function get_location_boards(location_id) {
    return refresh_contract_boards(Object.keys(contract_boards).filter(board_id => contract_boards[board_id].location_id === location_id));
}

/**
 * @param {String} board_id
 * @returns {Boolean} whether the hero is at the board and can use it
 */
function can_use_board(board_id) {
    const board = contract_boards[board_id];
    if(!board || current_location?.id !== board.location_id) {
        return false;
    }
    return !!process_conditions([board.conditions || {}], get_context());
}

function take_contract(board_id, uid) {
    if(!can_use_board(board_id)) {
        return;
    }
    const board = contract_boards[board_id];
    const rank = board.guild_id ? character.getGuildMemberComponent().getGuildRank({guild_id: board.guild_id}) : 0;
    const offer = get_board_offers(board_id).find(offer => offer.uid === uid);
    const obstacle = take_offer(board_id, uid, {rank, day_count: current_game_time.day_count});
    if(obstacle === "no free slot") {
        log_message(`You can't take more contracts from the ${guilds[board.guild_id].name} for now (${get_contract_slots(board.guild_id, rank)} at your rank)`);
        return;
    } else if(obstacle) {
        return;
    }
    log_message(`Contract taken: ${get_contract_description(offer)}`);
    //a kill, gathering or crafting contract starts from zero; a delivery may already be ready
    update_displayed_contracts();
    update_displayed_guilds();
}

function refuse_commission(board_id, uid) {
    if(!can_use_board(board_id)) {
        return;
    }
    const offer = get_board_offers(board_id).find(offer => offer.uid === uid);
    if(!offer || !window.confirm(`Refuse this commission (${get_contract_description(offer)})? The ${translate(contract_boards[board_id].name)} won't have another one for ${config.commission_refused_days} days`)) {
        return;
    }
    refuse_offer(board_id, uid, current_game_time.day_count);
    update_displayed_contracts();
}

function abandon_contract(uid) {
    const contract = contract_state.active.find(contract => contract.uid === uid);
    if(!contract || !window.confirm(`Give up this contract (${get_contract_description(contract)})? Its progress will be lost`)) {
        return;
    }
    give_up_contract(uid, current_game_time.day_count);
    log_message(`Contract given up: ${get_contract_description(contract)}`);
    update_displayed_contracts();
    update_displayed_guilds();
}

function hand_in_contract(uid) {
    const contract = contract_state.active.find(contract => contract.uid === uid);
    if(!contract || !can_use_board(contract.board)) {
        return;
    }
    const template = contract_templates[contract.template_id];
    if(!is_contract_ready(contract, character.getItems())) {
        log_message(`This contract isn't done yet: ${get_contract_description(contract)}`);
        return;
    }
    if(template.kind === "deliver") {
        const delivery = get_delivery(contract, character.getItems());
        character.removeFromInventory(delivery.map(({item_key, count}) => ({item_key, item_count: count})));
        update_displayed_character_inventory();
    }
    const {gift} = complete_contract(uid, current_game_time.day_count);
    log_message(`Contract handed in: ${get_contract_description(contract)}`, "activity_unlocked");
    process_rewards({rewards: get_contract_rewards(contract), source_type: "contract", source_name: template.id});
    if(gift) {
        log_message(`As thanks for your ${contract_state.boards[contract.board].handed_in} commissions, the ${translate(contract_boards[contract.board].name)} gives you a gift`, "activity_unlocked");
        process_rewards({rewards: gift, source_type: "contract", source_name: contract.board});
    }
    report_game_event("contract", {board: contract.board, template_id: template.id});
    if(contract_state.total_completed >= config.contract_achievement_count) {
        process_rewards({rewards: {achievements: ["Seasoned contractor"]}, source_type: "contract", source_name: template.id});
    }
    update_displayed_contracts();
    update_displayed_guilds();
}

/**
 * gives each item count reward (see data/item_count_rewards.js) the first time hero holds enough of the item
 */
function check_item_count_rewards() {
    const unclaimed = Object.keys(item_count_rewards).filter(reward_id => !claimed_item_count_rewards[reward_id]);
    if(unclaimed.length === 0) {
        return;
    }

    //count held items, only for ids that matter, in a single pass over inventory
    const watched_ids = new Set(unclaimed.map(reward_id => item_count_rewards[reward_id].item_id));
    const held = {};
    const items = character.getItems();
    Object.keys(items).forEach(item_key => {
        const {id} = JSON.parse(item_key);
        if(watched_ids.has(id)) {
            held[id] = (held[id] || 0) + items[item_key].count;
        }
    });

    unclaimed.forEach(reward_id => {
        const {item_id, count, message, rewards} = item_count_rewards[reward_id];
        if((held[item_id] || 0) >= count) {
            claimed_item_count_rewards[reward_id] = true;
            if(message) {
                log_message(message, "activity_unlocked");
            }
            process_rewards({rewards, source_type: "item count", source_name: reward_id});
        }
    });
}

function add_xp_to_activity_skills() {
    if(current_activity.gained_skills) {
        const gained_skills = current_activity.gained_skills;
        Object.keys(gained_skills).forEach(skill_key => {
            add_xp_to_skill({skill: skills[skill_key], xp_to_add: gained_skills[skill_key]});
        });
    } else {
        const skill_names = activities[current_activity.activity_name].base_skills_names;
        for (let i = 0; i < skill_names?.length; i++) {
            add_xp_to_skill({skill: skills[skill_names[i]], xp_to_add: current_activity.skill_xp_per_tick[i]});
        }
    }
}

/**
 * @param {String} achievement_id id of a finished achievement that has a title, or empty string / null for no title
 */
function select_character_title(achievement_id) {
    if(!achievement_id) {
        character.selected_title = null;
    } else if(achievements[achievement_id]?.title && achievements[achievement_id].isFinished()) {
        character.selected_title = achievement_id;
    } else {
        console.warn(`Achievement "${achievement_id}" doesn't exist, isn't finished, or has no title.`);
    }
    update_displayed_character_title();
}

function add_all_achievement_bonuses() {
    Object.keys(achievements).forEach(id => {
        if(achievements[id].isFinished()) {
            character.addAchievementBonus(achievements[id].bonuses);
        }
    });
}

/*
    regression (see regression.js); it takes two page reloads:
    1. regress() stores the current save under the pending regression key and reloads
    2. on startup, a pending regression makes the game start fresh, then finish_pending_regression() merges
       the kept parts of the pending save into it, writes the result as the save and reloads
    3. the merged save loads normally and opens the limbo
    the pending save is kept under the regression source key until the hero wakes up: choosing another place to wake up
    (change_wake_destination()) puts it back as a pending regression, with the regression state of the limbo
*/
function get_regression_key() {
    return is_on_dev() ? dev_regression_key : regression_key;
}

function get_regression_source_key() {
    return is_on_dev() ? dev_regression_source_key : regression_source_key;
}

/**
 * @returns {Boolean} whether the place to wake up can still be changed (in the limbo, with the regression's source save kept)
 */
function can_change_wake_destination() {
    return regression_state.is_in_limbo && !!read_regression_source();
}

/**
 * @returns {Object|null} the save the current limbo's regression was made from, or null if it's missing or belongs to another limbo
 *                        (e.g. left behind by an imported save)
 */
function read_regression_source() {
    let source = null;
    try {
        source = JSON.parse(localStorage.getItem(get_regression_source_key()));
    } catch(error) {
        console.error("The save the regression was made from could not be read", error);
        return null;
    }
    if(!source?.regression || source.regression.loop_count !== regression_state.loop_count) {
        return null;
    }
    return source;
}

function get_pending_regression() {
    try {
        const pending = localStorage.getItem(get_regression_key());
        return pending ? JSON.parse(pending) : null;
    } catch(error) {
        console.error("Pending regression could not be read, ignoring it", error);
        return null;
    }
}

function turn_hourglass() {
    if(!character.getItems()[item_templates["Cracked hourglass"].getInventoryKey()]) {
        log_message("You need to have the hourglass with you to turn it");
        return;
    }
    const omen_multiplier = get_omen_soul_multiplier();
    const souls = Math.floor(regression_state.loop_souls * omen_multiplier);
    const kept = get_kept_material();
    const kept_material = [];
    if(kept.money > 0) {
        kept_material.push(`${Math.round(kept.money * 100)}% of your money`);
    }
    if(kept.equipment) {
        kept_material.push("everything you have equipped");
    }
    if(kept.storage) {
        kept_material.push("the contents of your personal chest");
    }
    if(kept.properties) {
        kept_material.push("the properties you bought");
    }
    if(kept.pocket > 0) {
        kept_material.push(`${kept.pocket} favourite stack${kept.pocket > 1 ? "s" : ""} of the items you carry`);
    }
    if(kept.paths) {
        kept_material.push("the places you discovered");
    }
    if(kept.level_share > 0) {
        const level = Math.floor(Math.max(regression_state.highest_character_level || 0, character.getCurrentLvl()) * kept.level_share);
        kept_material.push(`a character level of ${level} (${Math.round(kept.level_share * 100)}% of your highest)`);
    }
    const anchor = regression_state.anchor;
    const lost_things = `${kept_material.length ? "the rest of your items and money" : "items, money"}, character level, quests, `
                        + `${kept.paths ? "" : "unlocked places, "}and the passing of time`;
    const confirmed = window.confirm(
        "Turn the cracked hourglass?\n\n"
        +(anchor ? `You will wake up at your anchor, in ${get_location_name(anchor.location_id)} on ${anchor.game_time}. `
                 : "You will wake up in the village again, as on the very first day. ")
        +`You will keep your skills, known recipes, finished books, achievements, the bestiary, and the ${souls} souls gathered in this life`
        +(omen_multiplier > 1 ? ` (with x${Math.round(omen_multiplier * 100) / 100} from its fulfilled omens)` : "")+". "
        +(kept_material.length ? `Your soulbound upgrades also keep ${kept_material.join(", ")}. ` : "")
        +(anchor ? `Everything else (${lost_things}) goes back to how it was at that moment.`
                 : `Everything else (${lost_things}) will be lost.`)
        +(get_all_anchors().length ? "\n\nIn the limbo, you can choose to wake up elsewhere: "
                                    +(anchor ? "on the very first day" : "") + (regression_state.spare_anchors.length ? `${anchor ? " or " : ""}at another anchor` : "")+"." : "")
    );
    if(confirmed) {
        regress({cause: "hourglass"});
    }
}

/**
 * losing consciousness with too many wounds: the hourglass takes the hero back, whether they carry it or not
 * @param {Object} [param0]
 * @param {String} [param0.killer] key of the enemy that dealt the killing blow, if known: it becomes the nemesis
 * @returns {Boolean} whether the regression started (it doesn't if the game couldn't be saved)
 */
function die({killer = null} = {}) {
    log_message("%HeroName% has died", "hero_defeat");
    //souls linger where the hero fell; a story fight can't be entered again, so they linger at the place it's in
    const death_place = current_location?.is_challenge ? (current_location.parent_location?.id || null) : (current_location?.id || null);
    return regress({cause: "death", location_id: death_place, killer: enemy_templates[killer] ? killer : null});
}

/**
 * takes back the souls left at the last death, if the hero is where they linger
 */
function check_lingering_souls() {
    const amount = recover_lingering_souls(current_location?.id);
    if(amount > 0) {
        log_message(`Where you fell in your past life, the hourglass catches the souls it lost: ${format_number(amount)} souls are yours again`, "activity_unlocked");
        report_game_event("lingering", {}, {update_display: false});
        update_displayed_souls();
    }
}

/**
 * moves the omens of the current life forward (see data/omens.js) and tells which were fulfilled or lost
 * @param {String} event 
 * @param {Object} [details] 
 * @param {Object} [options]
 * @param {Boolean} [options.update_display] false when the caller updates the souls block right after anyway
 */
function advance_omen_progress(event, details = {}, {update_display = true} = {}) {
    const {fulfilled, failed} = advance_omens(event, details);
    fulfilled.forEach(omen => {
        log_message(`Omen fulfilled: ${get_omen_text(omen)}. The souls of this life will be worth x${Math.round(get_omen_soul_multiplier() * 100) / 100} when it ends`, "activity_unlocked");
    });
    failed.forEach(omen => {
        log_message(`Omen lost: ${get_omen_text(omen)}`);
    });
    if(update_display && (fulfilled.length || failed.length)) {
        update_displayed_souls();
    }
}

/**
 * @param {Object} omen an omen of a life, as saved
 * @returns {String} its name and what it asks for
 */
function get_omen_text(omen) {
    const template = omens[omen.id];
    return `${translate(template.name)} (${translate(template.description, template.getParams(omen, {get_location_name}))})`;
}

/**
 * @returns {Array} [{name, class_index}] of the monsters in the bestiary that can still be fought outside of story fights, for omens
 */
function get_omen_known_enemies() {
    //what comes out whatever the conditions (the unicorn of full moon nights is left out, docs/bestiary.md B2)
    const farmable = new Set(Object.values(locations).filter(location => !location.is_challenge)
                            .flatMap(location => location.get_farmable_enemy_ids?.() || []));
    return Object.keys(enemy_killcount).filter(enemy_id => farmable.has(enemy_id) && enemy_templates[enemy_id])
                    .map(enemy_id => ({name: enemy_id, class_index: get_monster_class(enemy_templates[enemy_id].rank).index}));
}

/**
 * @returns {Array} [{name, class_index}] of the farmable bestiary monsters never killed in any life, for the "First sight" omen
 */
function get_omen_unknown_enemies() {
    const farmable = new Set(Object.values(locations).filter(location => !location.is_challenge)
                            .flatMap(location => location.get_farmable_enemy_ids?.() || []));
    return [...farmable].filter(enemy_id => enemy_templates[enemy_id]?.add_to_bestiary && !enemy_killcount[enemy_id])
                        .map(enemy_id => ({name: enemy_id, class_index: get_monster_class(enemy_templates[enemy_id].rank).index}));
}

/**
 * rerolls an omen of the next life, in the limbo
 * @param {Number} index 
 */
function reroll_loop_omen(index) {
    if(reroll_omen(index, {known_enemies: get_omen_known_enemies(), unknown_enemies: get_omen_unknown_enemies(), awakened: is_awakened()})) {
        update_limbo_screen();
        update_displayed_souls();
    }
}

function get_location_name(location_id) {
    return locations[location_id]?.name || location_id;
}

/**
 * @returns {Object|null} current save data, ready to be an anchor
 */
function create_anchor_snapshot() {
    const save = create_save();
    if(!save) {
        return null;
    }
    const snapshot = JSON.parse(save);
    //the kept parts of a regression come from the save being regressed, and without this the anchor would contain itself
    delete snapshot.regression;
    snapshot.is_sleeping = false;
    return snapshot;
}

/**
 * anchors the current moment as the regression point; only while sleeping in a bed, paid with stored souls
 */
function set_anchor_here() {
    if(!is_sleeping || !current_location?.housing?.isUnlocked()) {
        log_message("You can only anchor yourself while sleeping in a bed");
        return;
    }
    const character_level = character.getCurrentLvl();
    const cost = get_anchor_cost(character_level);
    if(cost > regression_state.stored_souls) {
        log_message(`Anchoring this moment needs ${cost} stored souls, but you only have ${regression_state.stored_souls}`);
        return;
    }

    const previous_anchor = regression_state.anchor;
    const replaced = get_anchor_to_replace();
    const confirmed = window.confirm(
        `Anchor this moment for ${cost} stored souls?\n\n`
        +`From now on, dying or turning the hourglass will bring you back here, to ${current_location.name} on ${current_game_time.toString()}, `
        +"instead of to your awakening. You keep your skills and knowledge, as with any regression."
        +(replaced ? `\n\nThis replaces ${get_anchor_description(replaced)}.` 
                   : (previous_anchor ? `\n\n${get_anchor_description(previous_anchor)[0].toUpperCase() + get_anchor_description(previous_anchor).slice(1)} is kept: `
                                        +"in the limbo, you can choose to wake up there instead." : ""))
    );
    if(!confirmed) {
        return;
    }

    if(!set_anchor({save: create_anchor_snapshot(), location_id: current_location.id, character_level, game_time: current_game_time.toString()})) {
        return;
    }
    log_message("You hold the hourglass tight as you drift off. The sand inside stops for a moment: this is now your anchor", "activity_unlocked");
    update_displayed_souls();
    update_displayed_anchor_button({is_sleeping});
    save_to_localStorage({key: is_on_dev() ? dev_save_key : save_key});
}

function release_current_anchor() {
    const anchor = regression_state.anchor;
    if(!anchor) {
        return;
    }
    const confirmed = window.confirm(
        `Release your anchor in ${get_location_name(anchor.location_id)} (${anchor.game_time})?\n\n`
        +"Dying or turning the hourglass will then bring you back to your very first awakening"
        +(regression_state.spare_anchors.length ? ", unless you choose another anchor in the limbo" : "")+". The souls paid for it are not returned."
    );
    if(!confirmed) {
        return;
    }
    release_anchor();
    log_message("You let go of your anchor. The sand in the hourglass flows freely again", "activity_unlocked");
    update_displayed_souls();
    update_displayed_anchor_button({is_sleeping});
}

/**
 * saves from before anchors existed get one at their current state, for free
 */
function give_free_anchor() {
    is_free_anchor_pending = false;
    if(regression_state.anchor) {
        return;
    }
    set_anchor({
        save: create_anchor_snapshot(), location_id: current_location.id, character_level: character.getCurrentLvl(), 
        game_time: current_game_time.toString(), is_free: true
    });
    log_message("The hourglass feels heavier, as if it had caught this very moment. If you were to die, this is where you would wake up again", "activity_unlocked");
    update_displayed_souls();
}

/**
 * @param {Object} param0 
 * @param {String} param0.cause "hourglass" or "death"
 * @param {String} [param0.location_id] where the hero died
 * @param {String} [param0.killer] enemy that killed the hero
 */
function regress({cause = "hourglass", location_id = null, killer = null} = {}) {
    if(is_regression_under_way) {
        //the page is already reloading for one; another blow landing before it does mustn't end the loop a second time
        return true;
    }
    const state_before = structuredClone(regression_state);
    record_character_level(character.getCurrentLvl());
    close_loop({cause, character_level: character.getCurrentLvl(), playtime: game_stats.total_playtime, kills: game_stats.total_kills, location_id, killer,
                skill_levels: get_skill_levels_by_category()});
    draw_omens({known_enemies: get_omen_known_enemies(), unknown_enemies: get_omen_unknown_enemies(), awakened: is_awakened()});
    const save = create_save();
    if(!save) {
        //create_save() already reported the problem; don't leave the souls half-moved
        load_regression_state(state_before);
        return false;
    }
    localStorage.setItem(get_regression_key(), save);
    is_regression_under_way = true;
    end_combat();
    reload_page();
    return true;
}

/**
 * called on startup after a fresh game was set up, if a regression is pending
 */
function finish_pending_regression(pending_save) {
    try {
        const property_ids = Object.keys(locations).filter(location_id => locations[location_id].property);
        //discovered places kept by "Remembered paths": not homes (that's "Soulbound deeds") and not story fights
        const path_location_ids = Object.keys(locations).filter(location_id => !locations[location_id].property && !locations[location_id].is_challenge);
        const can_pocket_item = (inventory_key) => {
            const item = getItemFromKey(inventory_key);
            return !!item && !item.tags?.unique;
        };
        const levelable = character.getLevelableComponent();
        const get_total_xp_for_level = (level) => levelable.base_xp_cost * (1 - levelable.xp_scaling ** level) / (1 - levelable.xp_scaling);
        const regressed_save = build_regressed_save({fresh: JSON.parse(create_save()), previous: pending_save, hero_id, property_ids,
                                                     path_location_ids, can_pocket_item, get_total_xp_for_level});
        localStorage.setItem(is_on_dev() ? dev_save_key : save_key, JSON.stringify(regressed_save));
        try {
            localStorage.setItem(get_regression_source_key(), JSON.stringify(pending_save));
        } catch(error) {
            //without it, the place to wake up just can't be changed in the limbo
            console.warn("The save the regression was made from could not be kept", error);
            localStorage.removeItem(get_regression_source_key());
        }
    } catch(error) {
        //keep the pending save aside instead of failing on every startup; the regular save from before regressing loads instead
        console.error("Regression failed, the save from before it will be loaded instead", error);
        localStorage.setItem(get_regression_key() + " (failed)", JSON.stringify(pending_save));
    }
    localStorage.removeItem(get_regression_key());
    reload_page();
}

function open_limbo() {
    update_limbo_screen();
}

/**
 * @param {Object|null} anchor 
 * @returns {String} where and when an anchor is, or the awakening for null
 */
function get_anchor_description(anchor) {
    return anchor ? `your anchor in ${get_location_name(anchor.location_id)} (${anchor.game_time}, character level ${anchor.character_level})` 
                  : `your very first awakening, ${translate(get_wake_origin().name)}`;
}

/**
 * in the limbo: makes the regression again, to wake up at another anchor or at the awakening;
 * what was done in the limbo (upgrades, challenges, omens...) is kept
 * @param {Number|null} spare_index position in spare_anchors, or null for the awakening
 * @returns {Boolean} true if the regression is made again (the page reloads)
 */
function change_wake_destination(spare_index) {
    if(!regression_state.is_in_limbo) {
        return false;
    }
    const source = read_regression_source();
    if(!source) {
        log_message("The sand has settled: you can't choose another place to wake up in this limbo");
        return false;
    }
    const target = spare_index === null ? null : regression_state.spare_anchors[spare_index];
    if(spare_index !== null && !target) {
        return false;
    }
    if(!window.confirm(`Wake up at ${get_anchor_description(target)} instead?\n\n`
                      +"The hourglass turns once more. Your skills, knowledge and souls stay the same, and so does what you did in this limbo.")) {
        return false;
    }
    if(!choose_destination(spare_index)) {
        return false;
    }
    //material things kept by soul upgrades still depend on the upgrades bound before this regression, not on those bound in the limbo
    source.regression_material_upgrades ??= source.regression.upgrades;
    source.regression = structuredClone(regression_state);
    try {
        localStorage.setItem(get_regression_key(), JSON.stringify(source));
    } catch(error) {
        console.error("The regression could not be made again", error);
        choose_destination(null); //nothing changed in the save, so neither should the state
        return false;
    }
    reload_page();
    return true;
}

/**
 * in the limbo: where a life that starts on the very first day begins (other cradles, docs/world.md, W6, data/origins.js);
 * if the hero would wake up at an anchor, the regression is made again to the awakening (change_wake_destination)
 * @param {String} origin_id 
 */
function choose_wake_origin(origin_id) {
    if(!regression_state.is_in_limbo || !is_origin_available(origins[origin_id])) {
        return;
    }
    const previous = regression_state.origin;
    choose_origin(origin_id);
    if(regression_state.anchor) {
        if(!change_wake_destination(null)) {
            regression_state.origin = previous;
        }
        return;
    }
    update_limbo_screen();
}

/**
 * on waking up on the very first day (leave_limbo): the life begins at the chosen origin (docs/world.md, W6), whose rewards
 * open the way and whose location the hero wakes up in
 * @returns {Origin} the origin
 */
function wake_at_origin() {
    const origin = get_wake_origin();
    origin_state.current = origin.id === village_origin_id ? null : origin.id;
    if(origin.id !== village_origin_id) {
        process_rewards({rewards: origin.rewards, source_type: "origin", source_name: origin.id, inform_overall: false});
        change_location({location_id: origin.location, skip_travel_time: true});
    }
    return origin;
}

/**
 * in the limbo: releases an anchor that isn't the destination
 * @param {Number} spare_index position in spare_anchors
 */
function release_limbo_anchor(spare_index) {
    const anchor = regression_state.spare_anchors[spare_index];
    if(!regression_state.is_in_limbo || !anchor) {
        return;
    }
    if(!window.confirm(`Release ${get_anchor_description(anchor)}?\n\nThe souls paid for it are not returned.`)) {
        return;
    }
    release_spare_anchor(spare_index);
    update_limbo_screen();
    update_displayed_souls();
}

/**
 * @param {String} upgrade_id 
 * @param {Object} [options]
 * @param {Boolean} [options.max] buy as many levels as the stored souls allow
 */
function buy_soul_upgrade(upgrade_id, {max = false} = {}) {
    if(!regression_state.is_in_limbo || (soul_upgrades[upgrade_id]?.requires_awakening && !magic_state.awakened)) {
        return;
    }
    const bought = buy_upgrade(upgrade_id);
    while(max && bought && buy_upgrade(upgrade_id)) {
        //keeps buying
    }
    if(bought) {
        character.setSoulUpgradeBonuses(get_upgrade_bonuses());
        character.updateStatsAndDisplay();
        update_limbo_screen();
        update_displayed_souls();
    }
}

/**
 * @param {String} item_key 
 * @returns {Boolean} whether the hero carries or wears the item
 */
function is_item_held(item_key) {
    return !!character.getItems()[item_key] || Object.values(character.getEquipment()).some(item => item?.getInventoryKey() === item_key);
}

/**
 * soul imprints: in the limbo, items of the life that ended can be imprinted, so that the hero wakes up with them
 * @returns {Array|null} [{key, name, slot (where it was worn, or null), value, cost, is_imprinted, is_present (the hero already has it
 *                       where they wake up)}]: the items that life wore, then the equippable ones it carried (unique ones excluded);
 *                       null outside the limbo or if that life can't be read anymore
 */
function get_limbo_imprint_choices() {
    if(!regression_state.is_in_limbo) {
        return null;
    }
    const source = read_regression_source();
    if(!source) {
        return null;
    }
    const choices = [];
    const add_choice = (item_key, slot) => {
        if(!item_key || choices.some(choice => choice.key === item_key)) {
            return;
        }
        let item;
        try {
            item = getItemFromKey(item_key);
        } catch(error) {
            return; //an item that doesn't exist anymore
        }
        if(!item || item.tags?.unique || (!slot && item.item_type !== "EQUIPPABLE")) {
            return;
        }
        const value = item.getBaseValue();
        const is_imprinted = regression_state.limbo_imprints.includes(item_key);
        choices.push({key: item_key, name: item.getName(), slot, value, cost: get_imprint_cost(value), is_imprinted, 
                      is_present: !is_imprinted && is_item_held(item_key)});
    };
    Object.keys(source.character?.equipment || {}).forEach(slot => add_choice(get_saved_item_key(source.character.equipment[slot]), slot));
    const carried = source.inventories?.person?.[hero_id] || {};
    Object.keys(carried).filter(item_key => carried[item_key]?.count > 0).forEach(item_key => add_choice(item_key, null));
    return choices;
}

/**
 * imprints an item of the life that ended: paid with stored souls, it's in the hero's inventory when they wake up
 * @param {String} item_key 
 */
function imprint_item(item_key) {
    if(!regression_state.is_in_limbo) {
        return;
    }
    const choice = get_limbo_imprint_choices()?.find(entry => entry.key === item_key);
    if(!choice || choice.is_imprinted || choice.is_present) {
        return;
    }
    if(regression_state.limbo_imprints.length >= get_imprint_slots()) {
        log_message("Your soul can't hold another imprint");
        return;
    }
    if(regression_state.stored_souls < choice.cost) {
        log_message(`Imprinting ${choice.name} takes ${format_number(choice.cost)} souls`);
        return;
    }
    if(!window.confirm(`Imprint ${choice.name} for ${format_number(choice.cost)} souls?\n\nYou will wake up with it. The souls are not returned.`)) {
        return;
    }
    regression_state.stored_souls -= choice.cost;
    regression_state.limbo_imprints.push(item_key);
    character.addToInventory([{item_key, count: 1}]);
    update_displayed_character_inventory();
    update_limbo_screen();
    update_displayed_souls();
}

/**
 * @returns {Object} {category: sum of the levels of the hero's skills in it}, for the calling of a life (see regression.js);
 * parent skills are left out, as their levels follow their children's and would count them twice
 */
function get_skill_levels_by_category() {
    const levels = {};
    Object.values(skills).forEach(skill => {
        const level = skill.getCurrentLvl() || 0;
        if(level > 0 && !skill.is_parent) {
            levels[skill.category] = (levels[skill.category] || 0) + level;
        }
    });
    return levels;
}

/**
 * in the limbo, the next life resonates with a past one (see resonate_with_life() in regression.js)
 * @param {Number} life 
 */
function resonate_with_past_life(life) {
    const entry = regression_state.loop_history.find(past_life => past_life.life === life);
    const obstacle = get_resonance_obstacle(entry);
    if(obstacle === "souls") {
        log_message(`Resonating with life ${life} takes ${format_number(get_resonance_cost(entry))} souls`);
        return;
    }
    if(obstacle !== null) {
        return;
    }
    const cost = get_resonance_cost(entry);
    const bonus = Math.round(get_resonance_bonus(entry.skill_levels[entry.calling]) * 100);
    if(!window.confirm(`Resonate with life ${life} for ${format_number(cost)} souls?\n\nIt was ${get_article(entry.calling)} ${entry.calling} life `
                        + `(+${entry.skill_levels[entry.calling]} levels): your next life gains +${bonus}% ${entry.calling} skill xp. `
                        + "Only one past life can resonate with the next one, and each past life only once. The souls are not returned.")) {
        return;
    }
    if(!resonate_with_life(life)) {
        return;
    }
    character.setSoulUpgradeBonuses(get_upgrade_bonuses());
    character.updateStatsAndDisplay();
    grant_regression_achievements();
    update_limbo_screen();
    update_displayed_souls();
}

/**
 * remembers the memories given by textlines the hero already picked, in any loop (picked_textlines is kept by regression),
 * so that memories added to content a save already went past still reach it; silent
 */
function catch_up_memories() {
    Object.values(dialogues).forEach(dialogue => {
        Object.keys(dialogue.textlines).forEach(textline_key => {
            const memory_ids = dialogue.textlines[textline_key].rewards?.memories;
            if(memory_ids?.length && picked_textlines[dialogue.name + ":" + textline_key]) {
                memory_ids.filter(memory_id => memories[memory_id]).forEach(memory_id => remember(memory_id));
            }
        });
    });
}

/**
 * locked textlines didn't count as finished for a while (Textline.isFinished()), so what was unlocked by checking it never was:
 * the guard's third stance after both sparrings; called on startup
 */
function catch_up_finished_textlines() {
    const guard_lines = dialogues["village guard"].textlines;
    if(guard_lines["quick"].isFinished() && guard_lines["heavy"].isFinished() && !guard_lines["wide"].isUnlocked()) {
        guard_lines["wide"].setUnlocked();
    }
    //the priestess's line that opens the Mages' guild (magic, docs/magic.md) came after "fate", which older saves may have picked already
    const priest_lines = dialogues["temple priest"].textlines;
    if(priest_lines["fate"].isFinished() && !priest_lines["fate 3"].isUnlocked() && !priest_lines["fate 3"].isFinished()) {
        priest_lines["fate 3"].setUnlocked();
    }
    //the magus's line about the guild (M2) came after the awakening and the recognition, which saves from M1 may have picked already
    const magus_lines = dialogues["magus"].textlines;
    if((magus_lines["awaken"].isFinished() || magus_lines["recognise"].isFinished()) && !magus_lines["guild"].isUnlocked() && !magus_lines["guild"].isFinished()) {
        magus_lines["guild"].setUnlocked();
    }
}

/**
 * swimming and climbing (global activities) were never given: Rewards didn't copy global_activities, so the elder's "more training", the quest
 * that stands in for it and the zones that teach them lost them; this gives them to saves that went past those (the quest is replayed on load,
 * a zone's repeatable reward once it has been cleared); called on startup
 */
function catch_up_global_activities() {
    const ids = [];
    const elder_line = dialogues["village elder"]?.textlines["more training"];
    if(elder_line?.isFinished()) {
        ids.push(...(elder_line.rewards?.global_activities || []));
    }
    Object.values(locations).forEach(location => {
        if(location.repeatable_reward?.global_activities && location.enemy_count && location.enemy_groups_killed >= location.enemy_count) {
            ids.push(...location.repeatable_reward.global_activities);
        }
    });
    ids.forEach(id => {
        if(activities[id] && !activities[id].isUnlocked()) {
            activities[id].setUnlocked();
        }
    });
}

/**
 * the unlocks that the exams of the Mages' guild give since M3 (the Mages' workshop, the tonic recipes), for heroes who passed them before;
 * the rank is what the exams gave, so it's read rather than the cleared exams; called on startup
 */
function catch_up_mages_exam_unlocks() {
    const rank = character.getGuildMemberComponent().getGuildRank({guild_id: "Mages"});
    Object.values(locations).filter(location => location.repeatable_reward?.guild_rank?.Mages && location.repeatable_reward.guild_rank.Mages <= rank).forEach(exam => {
        const {locations: unlocked_locations, recipes: unlocked_recipes} = exam.repeatable_reward;
        process_rewards({rewards: {locations: unlocked_locations, recipes: unlocked_recipes}, inform_overall: false, only_unlocks: true, is_from_loading: true});
    });
}

/**
 * gives the achievements of the bestiary (bestiary_knowledge.js) whose condition is met and that aren't finished yet; called on startup
 * (kills are kept by a regression, and older saves may already have earned them) and when a kill completes one
 */
function grant_bestiary_achievements() {
    const earned = get_earned_bestiary_achievements().filter(achievement_id => achievements[achievement_id] && !achievements[achievement_id].isFinished());
    if(earned.length) {
        process_rewards({rewards: {achievements: earned}, source_type: "bestiary", source_name: "bestiary"});
    }
}

/**
 * gives the regression achievements (data/achievements.js) whose condition is met and that aren't finished yet;
 * called on startup (so also right after a regression, as it reloads) and when a loop challenge is mastered
 */
function grant_regression_achievements() {
    const earned = get_earned_regression_achievements().filter(achievement_id => achievements[achievement_id] && !achievements[achievement_id].isFinished());
    if(earned.length) {
        process_rewards({rewards: {achievements: earned}, source_type: "regression", source_name: "regression"});
    }
}

/**
 * turns a loop challenge on or off in the limbo, for the loop that starts on waking up
 */
function toggle_loop_challenge(challenge_id) {
    if(toggle_challenge(challenge_id)) {
        update_limbo_screen();
        update_displayed_souls();
    }
}

function leave_limbo() {
    regression_state.is_in_limbo = false;
    localStorage.removeItem(get_regression_source_key());
    if(regression_state.limbo_imprints.length) {
        const names = regression_state.limbo_imprints.map(item_key => {
            try {
                return getItemFromKey(item_key).getName();
            } catch(error) {
                return null;
            }
        }).filter(name => name);
        log_message(`The imprints held: you wake up with ${names.join(", ")}`, "activity_unlocked");
        regression_state.limbo_imprints = [];
    }
    close_limbo_screen();
    update_displayed_souls();
    if(regression_state.last_destination) {
        log_message(`You wake up in ${get_location_name(regression_state.last_destination)}, at your anchor, with the feeling that you have lived through this before`, "activity_unlocked");
    } else {
        log_message(translate(wake_at_origin().wake_text), "activity_unlocked");
    }
    const challenges = get_active_challenges();
    if(challenges.length) {
        log_message(`Loop challenges: ${challenges.map(challenge => translate(challenge.name)).join(", ")}. `
                    + `The souls of this loop are worth x${Math.round(get_challenge_soul_multiplier() * 100) / 100}`, "activity_unlocked");
        apply_challenge_rules();
    }
    start_omens({character_level: character.getCurrentLvl()});
    report_game_event("level", {level: character.getCurrentLvl()}, {update_display: false});
    const life_omens = get_current_omens();
    if(life_omens.length) {
        log_message(`The sand in the hourglass draws omens for this life: ${life_omens.map(omen => get_omen_text(omen)).join("; ")}`, "activity_unlocked");
    }
    update_displayed_souls();
    if(regression_state.lingering_souls) {
        log_message(`${format_number(regression_state.lingering_souls.amount)} souls linger where you died, in ${get_location_name(regression_state.lingering_souls.location_id)}. `
                    + "Reach that place in this life to take them back, before they fade", "activity_unlocked");
    }
    check_lingering_souls(); //in case the hero wakes up right where they fell
    find_charted_discoveries(current_location?.id); //exploration (docs/world.md, W2): waking up at a charted place
    const resonance = regression_state.resonance;
    if(resonance) {
        log_message(`Your past life ${resonance.life} resonates with this one: +${Math.round(resonance.bonus * 100)}% ${resonance.category} skill xp`, "activity_unlocked");
    }
    if(regression_state.nemesis) {
        update_bestiary_entry_name(regression_state.nemesis.enemy); //drawn in the limbo, without the mark
        log_message(`You remember the ${regression_state.nemesis.enemy} that killed you in life ${regression_state.nemesis.life}. `
                    + `Your nemesis: you deal +${Math.round(config.nemesis_damage_bonus * 100)}% damage to its kind, and killing one will avenge you`, "activity_unlocked");
    }
    const foreseen = get_foreseen_world_events();
    if(foreseen.length) {
        log_message(`You remember what is to come: ${foreseen.map(event => `${translate(event.name)} (${get_location_name(event.location_id)}, ${format_world_date(event.start)})`).join("; ")}`, "activity_unlocked");
    }
    check_world_events();
    save_to_localStorage({key: is_on_dev() ? dev_save_key : save_key});
}

/**
 * buys a property (a location with a property component) that's sold at the current location;
 * owning it simply means that the location is unlocked, so it's saved with all the other location unlocks
 * @param {String} location_id 
 */
function buy_property(location_id) {
    const location = locations[location_id];
    if(!location?.property) {
        console.warn(`Tried to buy "${location_id}", which is not a property that can be bought`);
        return;
    }
    if(location.isUnlocked()) {
        log_message(`You already own the ${location.name}`);
        return;
    }
    if(current_location?.id !== location.property.sold_at) {
        log_message(`The ${location.name} can only be bought in the ${location.property.sold_at}`);
        return;
    }

    const price = get_property_price(location);
    if(character.money < price) {
        log_message(`You can't afford the ${location.name} yet, it costs ${format_money(price)}`);
        return;
    }

    const confirmed = window.confirm(
        `Buy the ${location.name} for ${format_money(price).replace(/<[^>]*>/g, "")}?\n\n`
        +"Owning it gives you:\n"
        +get_property_benefits(location).map(benefit => `- ${benefit}`).join("\n")
    );
    if(!confirmed) {
        return;
    }

    character.money -= price;
    update_displayed_money();
    log_message(`You bought the ${location.name} for ${format_money(price)}! It's now one of your homes: you can rest there, use your personal chest, and fast travel back to it from anywhere`, "location_unlocked");
    unlock_location({location, skip_message: true});
}

/**
 * buys an upgrade (data/property_upgrades.js) for the home the hero is in: takes its price and materials (the cheapest
 * matching stacks first) and applies it (properties.js)
 * @param {String} upgrade_id
 * @param {Object} [param1]
 * @param {Boolean} [param1.skip_confirmation]
 * @returns {Boolean} if it was bought
 */
function buy_property_upgrade(upgrade_id, {skip_confirmation = false} = {}) {
    const location_id = current_location?.id;
    const upgrade = property_upgrades[upgrade_id];
    const obstacle = get_property_upgrade_obstacle(location_id, upgrade_id);
    if(obstacle) {
        log_message(obstacle);
        return false;
    }

    const costs = [format_money(upgrade.price).replace(/<[^>]*>/g, ""), ...upgrade.materials.map(material => format_upgrade_material(material))];
    if(!skip_confirmation && !window.confirm(`Get a ${upgrade.name} for your ${current_location.name}, for ${costs.join(", ")}?\n\n${upgrade.description}`)) {
        return false;
    }

    character.money -= upgrade.price;
    update_displayed_money();
    upgrade.materials.forEach(material => {
        remove_matching_items(get_material_matcher(material), material.count);
    });
    apply_property_upgrade(location_id, upgrade_id);

    log_message(`Your ${current_location.name} now has a ${upgrade.name}`, "activity_unlocked");
    update_displayed_normal_location(current_location);
    return true;
}

/**
 * Handles preliminary management of quest events, simplifying work by automatically providing all the additional data
 * @param {Object} quest_event_data 
 */
function do_quest_event({quest_event_type, quest_event_target, quest_event_count}) {

    questManager.catchQuestEvent({
        quest_event_type,
        quest_event_target,
        quest_event_count,
        additional_quest_tags: {
            location: current_location?.id || "",
            season: current_game_time.getSeason() || "",
            //just whatever might be possibly needed, to be updated as things expand
        }
    })
}

/**
 * 
 */
function give_export_reward() {
    add_active_effect("Spark of Inspiration", 1800);
    log_message("Gained a Spark of Inspiration!", "export_reward");
}

function get_date() {
    const date = new Date();
    const year = date.getFullYear();
    const month_num = date.getMonth()+1;
    const month = month_num > 9 ? month_num.toString() : "0" + month_num.toString();
    const day = date.getDate() > 9 ? date.getDate().toString() : "0" + date.getDate().toString();
    const hour = date.getHours() > 9 ? date.getHours().toString() : "0" + date.getHours().toString();
    const minute = date.getMinutes() > 9 ? date.getMinutes().toString() : "0" + date.getMinutes().toString();
    const second = date.getSeconds() > 9 ? date.getSeconds().toString() : "0" + date.getSeconds().toString();
    return `${year}-${month}-${day} ${hour}_${minute}_${second}`;
}

function process_hovered_notificationable(event) {
    let target = event.target;
    if("notificationable_tab" in target.dataset || target.querySelector("[data-notificationable_tab]")) {
        return;
    }

    while(!("notificationable_tab" in target.dataset) && !("notification_source" in target.dataset)) {
        target = target.parentElement;
    }

    if("notificationable_tab" in target.dataset || target.querySelector("[data-notificationable_tab]")) {
        return;
    }

    const source = notification_sources.get(target);
    if(!source) {
        console.warn('Failed to get source for element with notification!');
        return;
    }

    source.getNotificationComponent().setFinished();
    remove_displayed_notification(target);
}

function is_on_dev() {
    return window.location.href === "https://miktaew.github.io/yet-another-idle-rpg-dev/";
}
function is_on_main() {
    return window.location.href === "https://miktaew.github.io/yet-another-idle-rpg/";
}

function is_JSON(str) {
    try {
        return (JSON.parse(str) && !!str);
    } catch (e) {
        return false;
    }
}

/**
 * puts all important stuff into a string
 * @returns string with save data
 */
function create_save() {
    try{
        const save_data = {};
        save_data["game version"] = game_version;
        save_data["current time"] = current_game_time;
        save_data["language"] = language;
        save_data.saved_at = get_date();
        save_data.total_playtime = game_stats.total_playtime;
        save_data.total_deaths = game_stats.total_deaths;
        save_data.total_crafting_attempts = game_stats.total_crafting_attempts;
        save_data.total_crafting_successes = game_stats.total_crafting_successes;
        save_data.total_kills = game_stats.total_kills;
        save_data.total_crits_done = game_stats.total_crits_done;
        save_data.total_crits_taken = game_stats.total_crits_taken;
        save_data.total_hits_done = game_stats.total_hits_done;
        save_data.total_hits_taken = game_stats.total_hits_taken;
        save_data.strongest_hit = game_stats.strongest_hit;
        save_data.gathered_materials = game_stats.gathered_materials;
        save_data.altar_offerings = game_stats.altar_offerings;
        save_data.passages_taken = game_stats.passages_taken;
        save_data.waysteps = game_stats.waysteps;
        save_data.worker_gathered = game_stats.worker_gathered;
        save_data.workers_hired = game_stats.workers_hired;
        save_data.global_flags = global_flags;
        save_data.claimed_item_count_rewards = Object.keys(claimed_item_count_rewards);
        save_data.claimed_reputation_tiers = Object.keys(claimed_reputation_tiers);
        save_data.textline_reputation = textline_reputation;
        save_data.guild = character.getGuildMemberComponent().getSaveData();
        save_data.contracts = contract_state;
        save_data.property_upgrades = property_upgrade_state;
        save_data.garden = garden_state;
        save_data.workers = worker_state; //hired workers (docs/workers.md)
        save_data.rented_beds = inn_state.rented;
        save_data.exploration = exploration_state;
        save_data.waystones = waystone_state;
        save_data.dungeon = dungeon_state;
        if(origin_state.current) {
            save_data.origin = origin_state.current; //where this life began (docs/world.md, W6), when not in the village
        }
        save_data.magic = get_magic_save_data();
        save_data.picked_textlines = Object.keys(picked_textlines);
        save_data.world_events = {
            noticed: Object.keys(world_event_state.noticed), 
            witnessed: Object.keys(world_event_state.witnessed),
            outcomes: world_event_state.outcomes,
        };
        save_data.regression = regression_state;
        save_data.wounds = wound_state.wounds;
        save_data.last_rewarded_export = last_rewarded_export || 0;
        save_data["character"] = {
                                name: character.name, titles: character.titles, selected_title: character.selected_title,
                                bio: character.getBio(), equipment: character.getEquipment(),
                                money: character.money, 
                                xp: {
                                    total_xp: character.getTotalXP(),
                                },
                                hp_to_full: full_stats.max_health - full_stats.health,
                                stamina_to_full: full_stats.max_stamina - full_stats.stamina,
                                mana_to_full: full_stats.max_mana - full_stats.mana,
                                reputation: character.reputation,
                            };
        //stats don't get saved, they will be recalculated upon loading

        save_data.rain_counter = rain_counter;
        save_data.cold_status_counters = cold_status_counters;

        save_data.are_finished_quests_hidden = document.getElementById("quest_hiding_button").checked;
       
        //Object.keys(character.getEquipment()).forEach(key =>{
            //save_data["character"].equipment[key] = true;
            //need to rewrite equipment loading first
        //});

        save_data["favourite_consumables"] = favourite_consumables;
        save_data["favourite_items"] = favourite_items;

        save_data["skill_category_order"] = skill_category_order;

        save_data["levels"] = {};

        Object.keys(levels).forEach(key => {
            save_data["levels"][key] = {};

            Object.keys(levels[key]).forEach(levelable_key => {
                const levelable = levels[key][levelable_key];

                save_data["levels"][key][levelable_key] = {
                    total_xp: levelable.total_xp,
                    skill_xp: {},
                };

                Object.keys(levelable.skill_progress).forEach(skill_id => {
                    save_data["levels"][key][levelable_key].skill_xp[skill_id] = levelable.skill_progress[skill_id].total_xp;
                });
            });
        });
        
        save_data["current location"] = current_location.id;

        save_data["locations"] = {};
        Object.keys(locations).forEach(function(key) { 
            save_data["locations"][key] = {};

            if(locations[key].tags.combat_zone && locations[key].enemy_groups_killed) {
                save_data["locations"][key]["enemy_groups_killed"] = locations[key].enemy_groups_killed;
            }
            //broken time (W14): the fight to take back on leaving, and the one that comes again
            if(locations[key].replays_last_fight && (locations[key].last_won_group || locations[key].replay_group)) {
                save_data["locations"][key]["broken_time"] = {last_won: locations[key].last_won_group, replay: locations[key].replay_group};
            }

            if(locations[key].actions) {
                save_data["locations"][key]["actions"] = {};
                Object.keys(locations[key].actions).forEach(action_key => {
                    if(locations[key].actions[action_key].isUnlocked()) {
                        save_data["locations"][key]["actions"][action_key] = {};
                        if(locations[key].actions[action_key].keep_progress) {
                            save_data["locations"][key]["actions"][action_key].accumulated_progress = locations[key].actions[action_key].accumulated_progress;
                        }
                        if(locations[key].actions[action_key].repeatable) {
                            save_data["locations"][key]["actions"][action_key].completion_count = locations[key].actions[action_key].completion_count;
                        }
                    }
                    
                });
            }
        }); //save locations' (and their activities'/actions') unlocked status and their killcounts

        save_data.favourite_locations = favourite_locations;


        if(current_activity) {
            save_data["current_activity"] = {activity_id: current_activity.id,
                                             earnings: current_activity.earnings,
                                             gathering_time: current_activity.gathering_time,
                                             gathered_materials: current_activity.gathered_materials,
                                            };
        }

        //all the unlock/finish/lock statues
        save_data["availabilities"] = {};

        Object.keys(availabilities).forEach(category_key => {
            save_data["availabilities"][category_key] = {};
            Object.keys(availabilities[category_key]).forEach(availability_id => {
                save_data["availabilities"][category_key][availability_id] = status_to_flag(availabilities[category_key][availability_id].getStatus());
            }); 
        });


        save_data["npcs"] = {};
        const npcs = NPCRegistry.getAll();
        Object.keys(npcs).forEach(npc_key => {
            //const npc_availability = npcs[npc_key].getAvailabilityComponent();
            //const dialogue_availability = npcs[npc_key].getDialogueAvailability();
            //const trader_availability = npcs[npc_key].getTraderAvailability();

            const dialogue = npcs[npc_key].getDialogueComponent();
            const trader = npcs[npc_key].getTraderComponent();

            save_data["npcs"][npc_key] = {
                dialogue: {
                    textlines: {},
                    actions: {},
                },
                trader: {
                    last_refresh: (trader.last_refresh == -1 || trader?.can_refresh?.())? -1 : trader.last_refresh,
                }
            }

            
            /*
            no need to save since availabilities get saved separately?

            //write_availability_status(save_data["npcs"][npc_key], npc_availability);
            //write_availability_status(save_data["npcs"][npc_key]["dialogue"], dialogue_availability);
            //write_availability_status(save_data["npcs"][npc_key]["trader"], trader_availability);

            Object.keys(dialogue.textlines).forEach(textline_key => {
                //const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key] = {};
                //write_availability_status(save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key], textline_availability);
            });
            */

            Object.keys(dialogue.actions).forEach(action_key => {
                //const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key] = {};
                //write_availability_status(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key], action_availability);

                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["accumulated_progress"] = dialogue.actions[action_key].getCurrentProgress();
                save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["completion_count"] = dialogue.actions[action_key].getCompletionCount();
            });
        });

        save_data["inventories"] = {};
        Object.keys(inventories).forEach(inventory_category => {
            save_data["inventories"][inventory_category] = {};
            Object.keys(inventories[inventory_category]).forEach(inventory_owner => {
                save_data["inventories"][inventory_category][inventory_owner] = {};
                const items = inventories[inventory_category][inventory_owner].getItems();
                Object.keys(items).forEach(inventory_key => {
                    save_data["inventories"][inventory_category][inventory_owner][inventory_key] = {count: items[inventory_key].count};
                });
            });
        });

        save_data["books"] = {};
        Object.keys(book_stats).forEach(book => {
            if(book_stats[book].accumulated_time > 0) {
                save_data["books"][book] = {
                    accumulated_time: book_stats[book].accumulated_time
                };
            }
        });

        save_data["quests"] = {};
        Object.keys(quests).forEach(quest_id => {
            //save quest status and their tasks' statuses

            save_data["quests"][quest_id] = {
                is_active: quest_id in active_quests,
                is_finished: quests[quest_id].isFinished(),
                task_status: [],
            };

            for(let i = 0; i < quests[quest_id].quest_tasks.length; i++) {
                if(quests[quest_id].quest_tasks[i].isFinished()) {
                    save_data["quests"][quest_id].task_status[i] = {is_finished: true};
                } else {
                    if(quest_id in active_quests){
                        //save the progress and return, as only up to the first not-completed needs to be saved, anything after that cannot have  progress
                        save_data["quests"][quest_id].task_status[i] = {progress: active_quests[quest_id].quest_tasks[i].task_condition};
                        return;
                    }
                }
            }
        });

        save_data["is_reading"] = is_reading;

        save_data["is_sleeping"] = is_sleeping;

        save_data["active_effects"] = active_effects;

        save_data["pending_rewards"] = pending_rewards;

        save_data["enemy_killcount"] = enemy_killcount;
        save_data["item_log"] = item_log.items;

        save_data["loot_sold_count"] = loot_sold_count;

        save_data["last_combat_location"] = last_combat_location;
        save_data["last_location_with_bed"] = last_location_with_bed;

        save_data["options"] = game_options;

        save_data["stances"] = {};
        save_data["current_stance"] = current_stance;
        save_data["selected_stance"] = selected_stance;
        save_data["faved_stances"] = faved_stances;

        save_data["message_filters"] = {
            unlocks: document.documentElement.style.getPropertyValue('--message_unlocks_display') !== "none",
            events: document.documentElement.style.getPropertyValue('--message_events_display') !== "none",
            combat: document.documentElement.style.getPropertyValue('--message_combat_display') !== "none",
            loot: document.documentElement.style.getPropertyValue('--message_loot_display') !== "none",
            background: document.documentElement.style.getPropertyValue('--message_background_display') !== "none",
            crafting: document.documentElement.style.getPropertyValue('--message_crafting_display') !== "none",
            workers: document.documentElement.style.getPropertyValue('--message_workers_display') !== "none",
        };

        save_data["skill_list_state"] = {};
        for (let i = 0; i < skill_list.childElementCount; i++) {
            save_data["skill_list_state"][i] = skill_list.children[i].classList.contains("skill_category_expanded");
        }

        return JSON.stringify(save_data);
    } catch(error) {
        console.error("Something went wrong on saving the game!");
        console.error(error);
        log_message("FAILED TO CREATE A SAVE FILE, PLEASE CHECK CONSOLE FOR ERRORS AND REPORT IT", "message_critical");
    }
} 

//encodes provided text (presumably: JSONified save data) to base64, necessary as 'btoa' does not support any characters outside of Latin1 encoding
function to_base64(text) {
    const bytes = new TextEncoder().encode(text);
    let latin1 = "";
    for(let i = 0; i < bytes.length; i++) {
        latin1 += String.fromCharCode(bytes[i]);
    }
    return btoa(latin1);
}

function from_base64(encoded) {
    const latin1 = atob(encoded);
    const bytes = new Uint8Array(latin1.length);
    for(let i = 0; i < latin1.length; i++) {
        bytes[i] = latin1.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
}

/**
 * called from index.html
 * @returns save string encoded to base64
 */
function save_to_file() {
    if(Date.now() - last_rewarded_export > config.time_between_export_rewards) {
        last_rewarded_export = Date.now();
        give_export_reward();
    }

    //will create save twice...
    save_progress();
    return to_base64(create_save());
}

/**
 * saves game state to localStorage, on manual saves also logs message about it being done
 * @param {Boolean} is_manual 
 */
function save_to_localStorage({key, is_manual}) {
    const save = create_save();
    if(save) {
        localStorage.setItem(key, save);
        if(is_manual) {
            log_message("Saved the game manually");
            save_counter = 0;
        }
    }
    return JSON.parse(save).saved_at;
}

function save_progress() {
    if(is_on_dev()) {
        save_to_localStorage({key: dev_save_key, is_manual: true});
    } else {
        save_to_localStorage({key: save_key, is_manual: true});
    }
}

//core function for loading
function load(save_data) {
    try{
        //single loading method
        
        //current enemies are not saved

        let any_warnings = false;

        current_game_time.loadTime(save_data["current time"]);
        time_field.innerText = current_game_time.toString();
        //set game time

        Object.keys(save_data.global_flags||{}).forEach(flag => {
            
            if(flag === "is_deep_forest_beaten") { //compatibility for pre-0.5
                global_flags["is_strength_proved"] = save_data.global_flags[flag];
            } else {
                global_flags[flag] = save_data.global_flags[flag];
            }
        });

        if(save_data.language) {
            if(languages[save_data.language]) {
                language = save_data.language;
            } else {
                if(save_data.language !== "mofu_english") {
                    console.warn(`Language ${save_data.language} could not be found.`);
                }
            }
            
        }

        //if last export was in past, read normally; if last export was somehow in feature, replace it with "this moment", 
        //for some edge cases like people having wrong year in their system and then fixing it
        last_rewarded_export = save_data.last_rewarded_export < Date.now() ? (save_data.last_rewarded_export || last_rewarded_export) : Date.now();

        game_stats.total_playtime = save_data.total_playtime || 0;
        game_stats.total_deaths = save_data.total_deaths || 0;
        game_stats.total_crafting_attempts = save_data.total_crafting_attempts || 0;
        game_stats.total_crafting_successes = save_data.total_crafting_successes || 0;
        game_stats.total_kills = save_data.total_kills || 0;
        game_stats.total_crits_done = save_data.total_crits_done || 0;
        game_stats.total_crits_taken = save_data.total_crits_taken || 0;
        game_stats.total_hits_done = save_data.total_hits_done || 0;
        game_stats.total_hits_taken = save_data.total_hits_taken || 0;
        game_stats.strongest_hit = save_data.strongest_hit || 0;
        game_stats.gathered_materials = save_data.gathered_materials || {};
        game_stats.altar_offerings = save_data.altar_offerings || 0;
        game_stats.passages_taken = save_data.passages_taken || 0; //older saves: none (docs/world.md, W3)
        game_stats.waysteps = save_data.waysteps || 0;
        game_stats.worker_gathered = save_data.worker_gathered || {}; //older saves: nothing (docs/workers.md)
        game_stats.workers_hired = save_data.workers_hired || 0;

        (save_data.picked_textlines || []).forEach(key => {
            picked_textlines[key] = true;
        });

        //world events noticed and witnessed in this loop, and outcomes of those that ended; older saves have none
        (save_data.world_events?.noticed || []).forEach(event_id => {
            world_event_state.noticed[event_id] = true;
        });
        (save_data.world_events?.witnessed || []).forEach(event_id => {
            world_event_state.witnessed[event_id] = true;
        });
        Object.keys(save_data.world_events?.outcomes || {}).forEach(event_id => {
            if(world_events[event_id]?.getOutcome(save_data.world_events.outcomes[event_id])) {
                world_event_state.outcomes[event_id] = save_data.world_events.outcomes[event_id];
            }
        });

        //saves from before anchors existed get one for free at their current state, so that their first death doesn't send them back to the very start
        is_free_anchor_pending = !save_data.regression?.has_anchors;
        load_regression_state(save_data.regression);
        wound_state.wounds = Math.min(save_data.wounds || 0, get_max_wounds());

        //reputation is rebuilt by replaying the rewards that gave it (quests, location clears); textlines and world event
        //outcomes aren't replayed, so the reputation they gave in this loop is added back here
        Object.keys(save_data.textline_reputation || {}).forEach(textline_id => {
            textline_reputation[textline_id] = save_data.textline_reputation[textline_id];
            add_reputation_from(textline_reputation[textline_id]);
        });
        Object.keys(world_event_state.outcomes).forEach(event_id => {
            add_reputation_from(world_events[event_id].getOutcome(world_event_state.outcomes[event_id])?.rewards?.reputation);
        });
        //guild membership and contracts (missing in older saves: not a member, no contracts); contracts aren't replayed either
        character.getGuildMemberComponent().loadSaveData(save_data.guild);
        load_contract_state(save_data.contracts);
        add_reputation_from(contract_state.reputation);
        //upgrades of the homes (missing in older saves: none)
        load_property_upgrades(save_data.property_upgrades);
        //crops in the gardens (missing in older saves: none)
        load_garden_state(save_data.garden);
        //hired workers (missing in older saves: none, docs/workers.md)
        load_worker_state(save_data.workers);
        //beds rented at inns (missing in older saves: none)
        load_inn_state(save_data.rented_beds);
        load_exploration_state(save_data.exploration); //older saves: nothing explored yet
        load_waystone_state(save_data.waystones); //older saves: no stone attuned (docs/world.md, W3)
        load_dungeon_state(save_data.dungeon); //older saves: the descent never started (docs/world.md, W4)
        //where this life began (docs/world.md, W6); older saves, and lives begun in the village, have none
        origin_state.current = origins[save_data.origin] ? save_data.origin : null;
        //the awakening and spells (missing in older saves: not awakened); the stat bonuses come with the stat update below
        load_magic_state(save_data.magic);
        //tiers reached before: their unlocks are given again, without their messages and items (same as item count rewards)
        (save_data.claimed_reputation_tiers || []).forEach(tier_id => {
            const tier = get_reputation_tier_entry(tier_id);
            if(tier) {
                claimed_reputation_tiers[tier_id] = true;
                if(tier.rewards) {
                    //achievements are restored with the other availabilities (and their bonuses by add_all_achievement_bonuses)
                    process_rewards({rewards: {...tier.rewards, achievements: undefined}, only_unlocks: true, inform_overall: false, is_from_loading: true});
                }
            }
        });

        (save_data.claimed_item_count_rewards || []).forEach(reward_id => {
            //saves from before this mechanic simply have none claimed
            if(item_count_rewards[reward_id]) {
                claimed_item_count_rewards[reward_id] = true;
                //unlocks are not saved on their own, so they are re-applied (same as for finished books)
                process_rewards({rewards: item_count_rewards[reward_id].rewards, only_unlocks: true, inform_overall: false, is_from_loading: true});
            }
        });

        name_field.value = save_data.character.name;
        character.name = save_data.character.name;
        const bio = character.getBioComponent();
        Object.keys(bio).forEach(info => {
            bio[info] = save_data.character?.bio?.[info];
        });

        last_location_with_bed = save_data.last_location_with_bed;
        last_combat_location = save_data.last_combat_location;

        game_options.uniform_text_size_in_action = save_data.options?.uniform_text_size_in_action;
        option_uniform_textsize(game_options.uniform_text_size_in_action);

        game_options.auto_return_to_bed = save_data.options?.auto_return_to_bed;
        option_bed_return(game_options.auto_return_to_bed);

        option_hardcore_regression(save_data.options?.hardcore_regression ?? false);

        game_options.disable_combat_autoswitch = save_data.options?.disable_combat_autoswitch;
        option_combat_autoswitch(game_options.disable_combat_autoswitch);

        game_options.remember_message_log_filters = save_data.options?.remember_message_log_filters;
        if(save_data.message_filters) {
            Object.keys(message_log_filters).forEach(filter => {
                message_log_filters[filter] = save_data.message_filters[filter] ?? true;
            })
        }

        option_remember_filters(game_options.remember_message_log_filters);


        game_options.do_background_animations = save_data.options?.do_background_animations;
        option_do_background_animations(game_options.do_background_animations);

        game_options.skip_play_button = save_data.options?.skip_play_button;
        option_skip_play_button(game_options.skip_play_button);

        game_options.mofu_mofu_mode = save_data.options?.mofu_mofu_mode;
        option_mofu_mofu_mode(game_options.mofu_mofu_mode);

        game_options.do_enemy_onhit_animations = save_data.options?.do_enemy_onhit_animations;
        option_do_enemy_onhit_animations(game_options.do_enemy_onhit_animations);

        game_options.expo_threshold = save_data.options?.expo_threshold;
        option_expo_threshold(game_options.expo_threshold);

        game_options.hide_max_level_skills = save_data.options?.hide_max_level_skills;
        option_hide_max_level_skills(game_options.hide_max_level_skills);

        game_options.use_text_outlines_for_tooltips = save_data.options?.use_text_outlines_for_tooltips;
        option_use_text_outlines_for_tooltips(game_options.use_text_outlines_for_tooltips);

        game_options.use_text_outlines_for_bars = save_data.options?.use_text_outlines_for_bars;
        option_use_text_outlines_for_bars(game_options.use_text_outlines_for_bars);

        document.getElementById("quest_hiding_button").checked = save_data.are_finished_quests_hidden;
        change_completed_quest_visibility();

        //compatibility for old saves, can be removed at some point
        const is_from_before_eco_rework = compare_game_version("v0.3.5", save_data["game version"]) == 1;

        character.money = (save_data.character.money || 0) * ((is_from_before_eco_rework == 1)*10 || 1);
        update_displayed_money();

        rain_counter = save_data.rain_counter || 0;
        for(let i = 0; i < save_data.cold_status_counters?.length; i++) {
            cold_status_counters[i] = save_data.cold_status_counters[i] || 0;
        }

        Object.keys(save_data.favourite_consumables || {}).forEach(key => {
            favourite_consumables[key] = true;
        });
        Object.keys(save_data.favourite_items || {}).forEach(key =>{
            favourite_items[key] = true;
        })

        update_displayed_reputation();
        update_displayed_guilds();

        set_loading_screen_progress("Checking out your books");
        
        if(save_data.skill_category_order) {
            save_data.skill_category_order.forEach((elem, idx) => {
                skill_category_order[idx] = elem;
            });
        }

        Object.keys(save_data["availabilities"] || {}).forEach(category_key => {
            if(!availabilities[category_key]) {
                console.error(`No such category of availability having elements as "${category_key}"`);
                return;
            }
            Object.keys(save_data["availabilities"][category_key]).forEach(availability_id => {
                if(category_key === "recipe" && availability_id === "undefined") {
                    //older saves stored every recipe under this one meaningless key; handled right below
                    return;
                }
                if(!availabilities[category_key][availability_id]) {
                    console.error(`No such element with availability as "${category_key}" -> "${availability_id}"`);
                    return;
                }

                availabilities[category_key][availability_id].setStatus(flag_to_status(save_data["availabilities"][category_key][availability_id]));
            });
        });

        if(save_data["availabilities"]?.["recipe"]?.["undefined"] !== undefined) {
            //recipe unlocks were not saved back then; books, skills, cleared locations and item count rewards get replayed anyway,
            //so recover the ones from finished actions and from textlines too
            const recipes_to_recover = [];
            const finished_actions = [];
            Object.values(dialogues).forEach(dialogue => finished_actions.push(...Object.values(dialogue.actions || {})));
            Object.values(locations).forEach(location => finished_actions.push(...Object.values(location.actions || {})));
            finished_actions.filter(action => action.isFinished()).forEach(action => recipes_to_recover.push(...(action.rewards?.recipes || [])));

            //textlines don't keep track of having been picked, but the only two that teach recipes left traces:
            //"swampcook history" only gets unlocked by "swampcook yeslore", and "swampcook noloreteach" only gets locked by itself
            const swampcook_lines = dialogues["swampland cook"]?.textlines || {};
            if(swampcook_lines["swampcook history"]?.isUnlocked()) {
                recipes_to_recover.push(...(swampcook_lines["swampcook yeslore"]?.rewards?.recipes || []));
            }
            if(swampcook_lines["swampcook noloreteach"]?.isLocked()) {
                recipes_to_recover.push(...(swampcook_lines["swampcook noloreteach"].rewards?.recipes || []));
            }

            process_rewards({rewards: {recipes: recipes_to_recover}, only_unlocks: true, inform_overall: false, is_from_loading: true});
        }

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            if(save_data.books) {
                let total_book_xp = 0;
                const literacy_xp = save_data.skills["Literacy"].total_xp;
                Object.keys(save_data.books).forEach(book=>{
                    if(!item_templates[book]) {
                        console.warn(`Book ${book} couldn't be found and was skipped!`);
                        any_warnings = true;
                    }

                    if(save_data.books[book].accumulated_time > 0) {
                        if(save_data.books[book].is_finished) {
                            item_templates[book].setAsFinished();
                            character.addBookBonus(book_stats[book].bonuses);
                            process_rewards({rewards: book_stats[book].rewards, only_unlocks: true, inform_overall: false, is_from_loading: true});

                            total_book_xp += book_stats[book].required_time * book_stats[book].literacy_xp_rate;
                        } else {
                            item_templates[book].addProgress(save_data.books[book].accumulated_time);
                            total_book_xp += book_stats[book].accumulated_time * book_stats[book].literacy_xp_rate;
                        }
                    }

                    update_booklist_entry(book, save_data.books[book].is_finished);
                });
                if(total_book_xp > literacy_xp) {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: total_book_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                    console.warn(`Saved XP for "Literacy skill" was less than it should be based on progress with books (${literacy_xp} vs ${total_book_xp}), so it was adjusted to match it!`);
                    any_warnings = true;
                } else {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: literacy_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                }
            }
        } else {
            if(save_data.books) {
                let total_book_xp = 0;
                const literacy_xp = save_data.levels["person"]["main_character"].skill_xp["Literacy"];
                Object.keys(save_data.books).forEach(book_id=>{
                    if(!item_templates[book_id]) {
                        console.warn(`Book ${book_id} couldn't be found and was skipped!`);
                        any_warnings = true;
                    }

                    if(save_data.books[book_id].accumulated_time > 0) {

                        item_templates[book_id].addProgress(save_data.books[book_id].accumulated_time);
                        total_book_xp += book_stats[book_id].accumulated_time * book_stats[book_id].literacy_xp_rate;
                        
                        if(item_templates[book_id].isFinished()) {
                            character.addBookBonus(book_stats[book_id].bonuses);
                            process_rewards({rewards: book_stats[book_id].rewards, only_unlocks: true, inform_overall: false, is_from_loading: true});
                        }
                    }

                    update_booklist_entry(book_id, save_data.books[book_id].is_finished);
                });
                if(total_book_xp > literacy_xp) {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: total_book_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                    console.warn(`Saved XP for "Literacy skill" was less than it should be based on progress with books (${literacy_xp} vs ${total_book_xp}), so it was adjusted to match it!`);
                    any_warnings = true;
                } else {
                    add_xp_to_skill({skill: skills["Literacy"], should_info: false, xp_to_add: literacy_xp, use_bonus: false, cap_gained_xp: false, is_from_loading: true});
                }
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            add_xp_to_character(save_data.character.xp.total_xp, false);
            Object.keys(save_data.skills).forEach(key => { 
                if(key === "Literacy") {
                    return; //done separately, for compatibility with older saves (can be eventually removed)
                }
                if(skills[key] && !skills[key].is_parent){
                    if(save_data.skills[key].total_xp > 0) {
                        add_xp_to_skill({
                                            skill: skills[key], xp_to_add: save_data.skills[key].total_xp, 
                                            should_info: false, add_to_parent: true, use_bonus: false, cap_gained_xp: false,
                                            is_from_loading: true
                                        });
                    }
                } else if(save_data.skills[key].total_xp > 0) {
                        console.warn(`Skill "${key}" couldn't be found!`);
                        any_warnings = true;
                }
            }); //add xp to skills


            //unlock stances
            if(save_data["stances"]) {
                Object.keys(save_data["stances"]).forEach(stance => {
                    if(save_data["stances"]) {
                        stances[stance].setUnlocked();
                    } 
                });
            }
        } else {
            Object.keys(save_data.levels).forEach(category => {
                if(!levels[category]) {
                    console.warn(`XP owner category "${category}" couldn't be found!`);
                    return;
                }
                Object.keys(save_data.levels[category]).forEach(xp_target => {
                    if(!levels[category][xp_target]) {
                        console.warn(`XP target "${xp_target}" couldn't be found!`);
                        return;
                    }

                    if(xp_target === hero_id) {
                        add_xp_to_character(save_data.levels[category][xp_target].total_xp, false, false);
                    } else {
                        levels[category][xp_target].addXP({xp_to_add: save_data.levels[category][xp_target].total_xp, use_bonus: false});
                    }

                    Object.keys(save_data.levels[category][xp_target].skill_xp).forEach(skill_id => {
                        if(!skills[skill_id]) {
                            console.warn(`Skill "${skill_id}" couldn't be found!`);
                            return;
                        }

                        if(xp_target === hero_id) {
                            add_xp_to_skill({
                                skill: skills[skill_id], 
                                xp_to_add: save_data.levels[category][xp_target].skill_xp[skill_id],
                                should_info: false,
                                use_bonus: false,
                                add_to_parent: true,
                                cap_gained_xp: false,
                                is_from_loading: true,
                            });
                        } else {
                            levels[category][xp_target].addXPToSkill({
                                skill: skills[skill_id], 
                                xp_to_add: save_data.levels[category][xp_target].skill_xp[skill_id],
                                should_info: false,
                                use_bonus: false,
                                add_to_parent: true,
                                cap_gained_xp: false,
                            });
                        }
                    });
                });
            });
        }

        update_displayed_stance_list(current_stance);

        if(save_data.faved_stances) {
            Object.keys(save_data.faved_stances).forEach(stance_id=> {
                if(stances[stance_id] && stances[stance_id].isUnlocked()) {
                    fav_stance(stance_id);
                }
            });
        }
        update_displayed_faved_stances();

        if(save_data.current_stance) {
            current_stance = stances[save_data.current_stance.id] || stances[save_data.current_stance];
            selected_stance = stances[save_data.selected_stance.id] || stances[save_data.selected_stance];

            change_stance({stance_id: selected_stance.id, skip_weapon_check: true}); //the equipment is loaded after this
        }

        Object.keys(save_data.character.equipment).forEach(function(key){
            if(save_data.character.equipment[key] != null) {
                const quality_mult = compare_game_version("v0.4.4", save_data["game version"]) == 1?100:1; //x100 if its from before quality rework
                if(key === "weapon") {
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    let components;
                    if(save_data.character.equipment[key].components) {
                        components = save_data.character.equipment[key].components
                    } else {
                        const {head, handle} = save_data.character.equipment[key];
                        components = {head, handle};
                    }

                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                    if(!item_templates[components.head]){
                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                        any_warnings = true;
                    } else if(!item_templates[components.handle]) {
                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                        any_warnings = true;
                    } else {
                        const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE", gems: save_data.character.equipment[key].gems, affixes: save_data.character.equipment[key].affixes});
                        character._equipItem(item, true);
                    }
                } else if(key === "off-hand") {
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    let components;
                    if(save_data.character.equipment[key].components) {
                        components = save_data.character.equipment[key].components
                    } else {
                        const {shield_base, handle} = save_data.character.equipment[key];
                        components = {shield_base, handle};
                    }

                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                    if(!item_templates[components.shield_base]){
                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                        any_warnings = true;
                    } else if(!item_templates[components.handle]) {
                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                        any_warnings = true;
                    } else {
                        const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE", gems: save_data.character.equipment[key].gems, affixes: save_data.character.equipment[key].affixes});
                        character._equipItem(item, true);
                    }
                } else if(save_data.character.equipment[key].equip_slot === "artifact" || save_data.character.equipment[key].tags?.tool) {
                    //no components
                    character._equipItem(getItem({...item_templates[save_data.character.equipment[key].id]}), true);
                } else { //armor
                    
                    const {quality, equip_slot} = save_data.character.equipment[key];
                    
                    if(save_data.character.equipment[key].components && save_data.character.equipment[key].components.internal.includes(" [component]")) {
                        //compatibility for armors from before v0.4.3
                        const item = getItem({...item_templates[save_data.character.equipment[key].components.internal.replace(" [component]","")], quality:quality*quality_mult});
                        character._equipItem(item, true);
                    } else if(save_data.character.equipment[key].components) {
                        let components = save_data.character.equipment[key].components;
                        
                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                        if(!item_templates[components.internal]){
                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                            any_warnings = true;
                        } else if(components.external && !item_templates[components.external]) {
                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                            any_warnings = true;
                        } else {
                            const item = getItem({components, quality:quality*quality_mult, equip_slot, item_type: "EQUIPPABLE", gems: save_data.character.equipment[key].gems, affixes: save_data.character.equipment[key].affixes});
                            character._equipItem(item, true);
                        }
                    } else {
                        const item = getItem({...item_templates[save_data.character.equipment[key].name], quality:quality*quality_mult, gems: save_data.character.equipment[key].gems, affixes: save_data.character.equipment[key].affixes});
                        character._equipItem(item, true);
                    }

                }
            }
        }); //equip proper items

        if(character.getEquipment().weapon === null) {
            character._equipItem(null, true);
        }
        //the stance list was drawn before the weapon was there: weapon stances are greyed out by it
        update_displayed_stance_list(current_stance);

        if(save_data.item_log) {
            item_log.items = save_data.item_log;
        }
        update_displayed_item_log();

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            const item_list = [];

            Object.keys(save_data.character.inventory).forEach(key => {
                if(is_JSON(key)) {
                    //case where this is False is left as compatibility for saves before v0.4.4
                    let {id, components, quality} = JSON.parse(key);
                    if(id && !quality) { 
                        //id is just a key of item_templates
                        //if it's present, item is "simple" (no components)
                        //and if it has no quality, it's something non-equippable
                        const mapped_item = get_item_mapping(id);
                        id = mapped_item.item_id;
                        if(item_templates[id]) {
                            const new_item_key = item_templates[id].getInventoryKey();

                            if(id === "Coal" && is_a_older_than_b(save_data["game version"], "v0.4.6.12")) {
                                item_list.push({item_key: item_templates["Charcoal"].getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            } else {
                                item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.character.inventory[key].count), quality: quality});
                            }
                        } else {
                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                            any_warnings = true;
                            return;
                        }
                    } else if(components) {
                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                        const {head, handle, shield_base, internal, external} = components;
                        if(head) { //weapon
                            if(!item_templates[head]){
                                console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[handle]) {
                                console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else if(shield_base){ //shield
                            if(!item_templates[shield_base]){
                                console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[handle]) {
                                console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else if(internal) { //armor
                            if(!item_templates[internal]){
                                console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else if(!item_templates[external]) {
                                console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            } else {
                                let equip_slot = getArmorSlot(internal);
                                if(!equip_slot) {
                                    return;
                                }
                                const item = getItem({components, quality, equip_slot:  getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                item_list.push({item_key: item.getInventoryKey(), count: save_data.character.inventory[key].count, quality: quality});
                            }
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                        }
                    } else if(quality) { //no comps but quality (clothing / artifact /)
                        const item_id = get_component_name(id);
                        //const new_item_key = item_templates[item_id].getInventoryKey();
                        item_list.push({item_id: item_id, count: save_data.character.inventory[key].count, quality: quality});
                    } else {
                        console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                    }
                } else { //older savefile, probably can be deleted at this point
                    if(Array.isArray(save_data.character.inventory[key])) { //is a list of unstackable items (equippables or books), needs to be added 1 by 1
                        for(let i = 0; i < save_data.character.inventory[key].length; i++) {
                            if(save_data.character.inventory[key][i].item_type === "EQUIPPABLE" ) {
                                if(save_data.character.inventory[key][i].equip_slot === "weapon") {
                                    
                                    const {quality} = save_data.character.inventory[key][i];
                                    let components;
                                    if(save_data.character.inventory[key][i].components) {
                                        components = save_data.character.inventory[key][i].components
                                    } else {
                                        const {head, handle} = save_data.character.inventory[key][i];
                                        components = {head, handle};
                                    }

                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                    if(!item_templates[components.head]){
                                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                                        any_warnings = true;
                                    } else if(!item_templates[components.handle]) {
                                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                                        any_warnings = true;
                                    } else {
                                        const item = getItem({item_type: "EQUIPPABLE", equip_slot: "weapon", components});
                                        item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                    }
                                } else if(save_data.character.inventory[key][i].equip_slot === "off-hand") {
                                    const {quality} = save_data.character.inventory[key][i];
                                    let components;
                                    if(save_data.character.inventory[key][i].components) {
                                        components = save_data.character.inventory[key][i].components
                                    } else {
                                        const {shield_base, handle} = save_data.character.inventory[key][i];
                                        components = {shield_base, handle};
                                    }

                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                    if(!item_templates[components.shield_base]){
                                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                                        any_warnings = true;
                                    } else if(!item_templates[components.handle]) {
                                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                                        any_warnings = true;
                                    } else {
                                        const item = getItem({item_type: "EQUIPPABLE", equip_slot: "off-hand", components});
                                        item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                    }
                                } else if(save_data.character.inventory[key][i].equip_slot === "artifact" || save_data.character.inventory[key][i].equip_slot === "amulet") {
                                    item_list.push({item_key: key, count: 1});
                                } else { //armor    
                                    if(save_data.character.inventory[key][i].components && save_data.character.inventory[key][i].components.internal.includes(" [component]")) {
                                        //compatibility for armors from before v0.4.3
                                        //const item = getItem({item_type: "EQUIPPABLE", equip_slot: "weapon", components});
                                        item_list.push({item_key: key, count: 1});
                                    } else if(save_data.character.inventory[key][i].components) {
                                        let components = save_data.character.inventory[key][i].components;

                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                        if(!item_templates[components.internal]){
                                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                                            any_warnings = true;
                                        } else if(components.external && !item_templates[components.external]) {
                                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                                            any_warnings = true;
                                        } else {
                                            const item = getItem({item_type: "EQUIPPABLE", components});
                                            item_list.push({item_key: item.getInventoryKey(), count: 1, quality: save_data.character.inventory[key][i].quality*100});
                                        }
                                    } else {
                                        item_list.push({item_id: key, count: 1});
                                    }
                                }
                            } else {
                                item_list.push({item_id: key, count: 1, quality: save_data.character.inventory[key][i].quality*100});
                            }
                            
                        }
                    } else { //is stackable 
                        if(item_templates[key]) {
                            item_list.push({item_id: key, count: save_data.character.inventory[key].count});
                        } else {
                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]}" couldn't be found!`);
                            any_warnings = true;
                            return;
                        }
                    }
                }
            }); //add all loaded items to list

            const skip_item_log = !is_a_older_than_b(save_data["game version"], "v0.5.5.9");
            character.addToInventory(item_list, skip_item_log); // and then to inventory
        } else {
            Object.keys(save_data["inventories"]).forEach(inventory_category => {
                if(!inventories[inventory_category]) {
                    console.warn(`No such inventory category as "${inventory_category}" was found`);
                    any_warnings = true;
                    return;
                }
                Object.keys(save_data["inventories"][inventory_category]).forEach(inventory_owner => {

                    const saved_inventory = save_data["inventories"][inventory_category][inventory_owner];
                    const inventory = inventories[inventory_category][inventory_owner];
                    const item_list = [];

                    if(!inventory) {
                        console.warn(`No such inventory owner as "${inventory_owner}" was found`);
                        any_warnings = true;
                        return;
                    }

                    Object.keys(saved_inventory).forEach(key => {
                        let {id, components, quality, gems, affixes} = JSON.parse(key);
                        if(id && !quality) { 
                            //id is just a key of item_templates
                            //if it's present, item is "simple" (no components)
                            //and if it has no quality, it's something non-equippable
                            const mapped_item = get_item_mapping(id);
                            id = mapped_item.item_id;
                            if(item_templates[id]) {
                                const new_item_key = item_templates[id].getInventoryKey();

                                if(id === "Coal" && is_a_older_than_b(save_data["game version"], "v0.4.6.12")) {
                                    item_list.push({item_key: item_templates["Charcoal"].getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                } else {
                                    item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * saved_inventory[key].count), quality: quality});
                                }
                            } else {
                                console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        } else if(components) {
                            Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                            const {head, handle, shield_base, internal, external} = components;
                            if(head) { //weapon
                                if(!item_templates[head]){
                                    console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE", gems, affixes});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else if(shield_base){ //shield
                                if(!item_templates[shield_base]){
                                    console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE", gems, affixes});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else if(internal) { //armor
                                if(!item_templates[internal]){
                                    console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[external]) {
                                    console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    let equip_slot = getArmorSlot(internal);
                                    if(!equip_slot) {
                                        return;
                                    }
                                    const item = getItem({components, quality, equip_slot:  getArmorSlot(internal), item_type: "EQUIPPABLE", gems, affixes});
                                    item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                                }
                            } else {
                                console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                            }
                        } else if(quality) { //no comps but quality (clothing / artifact /)
                            const item_id = get_component_name(id);
                            //const new_item_key = item_templates[item_id].getInventoryKey();
                            if((gems?.length || affixes?.length) && item_templates[item_id]) {
                                //socketed or affixed (capes, clothing): the gems and affixes are part of the key
                                const item = getItem({...item_templates[item_id], quality, gems, affixes});
                                item_list.push({item_key: item.getInventoryKey(), count: saved_inventory[key].count, quality: quality});
                            } else {
                                item_list.push({item_id: item_id, count: saved_inventory[key].count, quality: quality});
                            }
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                        }
                    });
                    
                    if(inventory_owner === hero_id) {
                        character.addToInventory(item_list, true);
                    } else {
                        inventory.addToInventory(item_list);
                    }
                });
            });
        }

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            const storage_item_list = [];
            if(save_data.player_storage) {
                Object.keys(save_data.player_storage.inventory).forEach(function(key){
                    if(is_JSON(key)) {
                        let {id, components, quality} = JSON.parse(key);
                        if(id && !quality) { 
                            //id is just a key of item_templates
                            //if it's present, item is "simple" (no components)
                            //and if it has no quality, it's something non-equippable

                            const mapped_item = get_item_mapping(id);
                            id = mapped_item.item_id;

                            if(item_templates[id]) {
                                const new_item_key = item_templates[id].getInventoryKey();
                                storage_item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.player_storage.inventory[key].count), quality: quality});
                            } else {
                                console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        } else if(components) {

                            Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                            const {head, handle, shield_base, internal, external} = components;
                            if(head) { //weapon
                                if(!item_templates[head]){
                                    console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else if(shield_base){ //shield
                                if(!item_templates[shield_base]){
                                    console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[handle]) {
                                    console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else if(internal) { //armor
                                if(!item_templates[internal]){
                                    console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else if(!item_templates[external]) {
                                    console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                    any_warnings = true;
                                    return;
                                } else {
                                    let equip_slot = getArmorSlot(internal);
                                    if(!equip_slot) {
                                        return;
                                    }
                                    const item = getItem({components, quality, equip_slot: getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                    storage_item_list.push({item_key: item.getInventoryKey(), count: save_data.player_storage.inventory[key].count, quality: quality});
                                }
                            } else {
                                console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                            }
                        } else if(quality) { //no comps but quality (clothing / artifact?)
                            const item_id = get_component_name(id);
                            storage_item_list.push({item_id: item_id, count: save_data.player_storage.inventory[key].count, quality: quality});
                        } else {
                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                        }
                    } //storage didn't exist before everything became stackable, so no need to check the other case
                }); //add all loaded items to list

                player_storage.addToInventory(storage_item_list); // and then to storage inventory
            }
        }

        set_loading_screen_progress("Meowing at your cat");

        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            Object.keys(save_data.dialogues).forEach(function(dialogue_key) {
                const key = npc_key_mapping[dialogue_key];
                if(key) {
                    const npc = NPCRegistry.get(key);
                    const dialogue = npc.getDialogueComponent();
                    const dialogue_availability = npc.getDialogueAvailability();

                    write_availability_status(dialogue_availability, save_data.dialogues[dialogue_key]);
                    
                    
                    if(save_data.dialogues[dialogue_key].textlines) {  
                        Object.keys(save_data.dialogues[dialogue_key].textlines).forEach(textline_key => {
                            if(dialogue.textlines[textline_key]) {
                                const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                                write_availability_status(textline_availability, save_data["dialogues"][dialogue_key]["textlines"][textline_key]);
                            } else {
                                console.warn(`Textline "${textline_key}" in npc "${dialogue_key}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        });
                    }
                    if(save_data.dialogues[dialogue_key].actions) {  
                        Object.keys(save_data.dialogues[dialogue_key].actions).forEach(action_key => {
                            if(dialogue.actions[action_key]) {

                                const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                                write_availability_status(action_availability, save_data["dialogues"][dialogue_key]["actions"][action_key]);

                                dialogue.actions[action_key].setCurrentProgress(save_data.dialogues[dialogue_key].actions[action_key]["accumulated_progress"]);
                                dialogue.actions[action_key].setCompletionCount(save_data.dialogues[dialogue_key].actions[action_key]["completion_count"]);

                            } else {
                                console.warn(`Textline "${action_key}" in npc "${dialogue_key}" couldn't be found!`);
                                any_warnings = true;
                                return;
                            }
                        });
                    }
                }
            });

            Object.keys(save_data.traders).forEach(function(trader_key) { 
                const key = npc_key_mapping[trader_key];
                if(key) {
                    const npc = NPCRegistry.get(key);
                    if(npc?.tags?.trader) {
                        const trader = npc.getTraderComponent();
                        const trader_availability = npc.getTraderAvailability();
                        
                        write_availability_status(trader_availability, save_data.traders[trader_key]);
                        if(trader_key === "suspicious trader") {
                            trader_availability.setStatus({is_unlocked: true, is_locked: false, is_finished: false});
                        }
                        
                        let trader_item_list = [];

                        if(save_data.traders[trader_key].inventory) {
                            Object.keys(save_data.traders[trader_key].inventory).forEach(function(key){
                                if(is_JSON(key)) {
                                    let {id, components, quality} = JSON.parse(key);
                                    if(id && !quality) { 
                                        //id is just a key of item_templates
                                        //if it's present, item is "simple" (no components)
                                        //and if it has no quality, it's something non-equippable and not a component

                                        const mapped_item = get_item_mapping(id);
                                        id = mapped_item.item_id;

                                        if(item_templates[id]) {
                                            const new_item_key = item_templates[id].getInventoryKey();
                                            trader_item_list.push({item_key: new_item_key, count: Math.round(mapped_item.item_count * save_data.traders[trader_key].inventory[key].count), quality: quality});
                                        } else {
                                            console.warn(`Inventory item "${key}" from save on version "${save_data["game version"]} couldn't be found!`);
                                            any_warnings = true;
                                            return;
                                        }
                                    } else if(components) {

                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                        const {head, handle, shield_base, internal, external} = components;

                                        if(head) { //weapon
                                            if(!item_templates[head]){
                                                console.warn(`Skipped item: weapon head component "${head}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[handle]) {
                                                console.warn(`Skipped item: weapon handle component "${handle}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                const item = getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else if(shield_base){ //shield
                                            if(!item_templates[shield_base]){
                                                console.warn(`Skipped item: shield base component "${shield_base}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[handle]) {
                                                console.warn(`Skipped item: shield handle component "${handle}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                const item = getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else if(internal) { //armor
                                            if(!item_templates[internal]){
                                                console.warn(`Skipped item: internal armor component "${internal}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else if(!item_templates[external]) {
                                                console.warn(`Skipped item: external armor component "${external}" couldn't be found!`);
                                                any_warnings = true;
                                                return;
                                            } else {
                                                if(!getArmorSlot(internal)) {
                                                    return;
                                                }

                                                const item = getItem({components, quality, equip_slot: getArmorSlot(internal), item_type: "EQUIPPABLE"});
                                                trader_item_list.push({item_key: item.getInventoryKey(), count: save_data.traders[trader_key].inventory[key].count, quality});
                                            }
                                        } else {
                                            console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} seems to refer to non-existing item type!`);
                                        }
                                    } else if(quality) { //no comps but quality (clothing / artifact?)
                                        const item_id = get_component_name(id);
                                        trader_item_list.push({item_id: item_id, count: save_data.traders[trader_key].inventory[key].count, quality});
                                    } else {
                                        console.error(`Intentory key "${key}" from save on version "${save_data["game version"]} is incorrect!`);
                                    }
                                    
                                } else { //compatibility for saves before v0.4.4
                                    if(Array.isArray(save_data.traders[trader_key].inventory[key])) { //is a list of unstackable (equippable or book) item, needs to be added 1 by 1
                                        for(let i = 0; i < save_data.traders[trader_key].inventory[key].length; i++) {
                                            if(save_data.traders[trader_key].inventory[key][i].item_type === "EQUIPPABLE"){
                                                if(save_data.traders[trader_key].inventory[key][i].equip_slot === "weapon") {
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    let components;
                                                    if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        components = save_data.traders[trader_key].inventory[key][i].components
                                                    } else {
                                                        const {head, handle} = save_data.traders[trader_key].inventory[key][i];
                                                        components = {head, handle};
                                                    }

                                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                    if(!item_templates[components.head]){
                                                        console.warn(`Skipped item: weapon head component "${components.head}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else if(!item_templates[components.handle]) {
                                                        console.warn(`Skipped item: weapon handle component "${components.handle}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else {
                                                        const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "weapon"});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    }
                                                } else if(save_data.traders[trader_key].inventory[key][i].equip_slot === "off-hand") {
                                                    
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    let components;
                                                    if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        components = save_data.traders[trader_key].inventory[key][i].components
                                                    } else {
                                                        const {shield_base, handle} = save_data.traders[trader_key].inventory[key][i];
                                                        components = {shield_base, handle};
                                                    }

                                                    Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                    if(!item_templates[components.shield_base]){
                                                        console.warn(`Skipped item: shield base component "${components.shield_base}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else if(!item_templates[components.handle]) {
                                                        console.warn(`Skipped item: shield handle "${components.handle}" couldn't be found!`);
                                                        any_warnings = true;
                                                    } else {
                                                        //trader_item_list.push({item_key: key, count: 1, quality: quality*100});
                                                        const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "off-hand"});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    }
                                                } else { //armor
                                                    const {quality} = save_data.traders[trader_key].inventory[key][i];
                                                    if(save_data.traders[trader_key].inventory[key][i].components && save_data.traders[trader_key].inventory[key][i].components.internal.includes(" [component]")) {
                                                        //compatibility for armors from before v0.4.3
                                                        const item = getItem({...item_templates[key]});
                                                        trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                    } else if(save_data.traders[trader_key].inventory[key][i].components) {
                                                        let components = save_data.traders[trader_key].inventory[key][i].components;

                                                        Object.keys(components).forEach(comp => components[comp] = get_component_name(components[comp]));

                                                        if(!item_templates[components.internal]){
                                                            console.warn(`Skipped item: internal armor component "${components.internal}" couldn't be found!`);
                                                            any_warnings = true;
                                                        } else if(components.external && !item_templates[components.external]) {
                                                            console.warn(`Skipped item: external armor component "${components.external}" couldn't be found!`);
                                                            any_warnings = true;
                                                        } else {
                                                            //trader_item_list.push({item_key: key, count: 1, quality: quality*100});
                                                            const item = getItem({components, item_type: "EQUIPPABLE", equip_slot: "armor"});
                                                            trader_item_list.push({item_key: item.getInventoryKey(), count: 1, quality: quality*100});
                                                        }
                                                    } else { //no components, so clothing? not sure, it's old stuff
                                                        trader_item_list.push({item_id: key, count: 1, quality: quality*100});
                                                    }
                                                }
                                            } else {
                                                console.warn(`Skipped item, no such item type as "${0}" could be found`)
                                                any_warnings = true;
                                            }
                                        }
                                    } else {
                                        save_data.traders[trader_key].inventory[key].item.value = item_templates[key].value;
                                        if(item_templates[key].item_type === "EQUIPPABLE") {
                                            save_data.traders[trader_key].inventory[key].item.equip_effect = item_templates[key].equip_effect;
                                        } else if(item_templates[key].item_type === "USABLE") {
                                            save_data.traders[trader_key].inventory[key].item.use_effect = item_templates[key].use_effect;
                                        }
                                        trader_item_list.push({item_id: key, count: save_data.traders[trader_key].inventory[key].count});
                                    }
                                }
                            });
                        }

                        trader.last_refresh = save_data.traders[trader_key].last_refresh ?? -1;
                        trader.emptyInventory();
                        trader.addToInventory(trader_item_list);
                    }
                }
            });
        } else {
            Object.keys(save_data.npcs).forEach(npc_key => {

                const npc = NPCRegistry.get(npc_key);

                if(!npc) {
                    console.warn(`Could not find npc "${npc_key}"`);
                    any_warnings = true;
                    return;
                }
                //dialogue - textline, action, unlock status of all 3
                //trader - inventory, unlock status
                //inventory

                //const npc_availability = npc.getAvailabilityComponent();
                //const dialogue_availability = npc.getDialogueAvailability();
                //const trader_availability = npc.getTraderAvailability();
                
                const dialogue = npc.getDialogueComponent();
                const trader = npc.getTraderComponent();

                //write_availability_status(npc_availability, save_data["npcs"][npc_key]);
                //write_availability_status(dialogue_availability, save_data["npcs"][npc_key]["dialogue"]);
                //write_availability_status(trader_availability, save_data["npcs"][npc_key]["trader"]);

                Object.keys(save_data["npcs"][npc_key]["dialogue"]["textlines"]).forEach(textline_key => {
                    if(!dialogue.textlines[textline_key]) {
                        console.warn(`Could not find textline "${textline_key}" of npc "${npc_key}"`);
                        any_warnings = true;
                        return;
                    }
                    //const textline_availability = dialogue.textlines[textline_key].getAvailabilityComponent();
                    //write_availability_status(textline_availability, save_data["npcs"][npc_key]["dialogue"]["textlines"][textline_key]);
                });

                Object.keys(save_data["npcs"][npc_key]["dialogue"]["actions"]).forEach(action_key => {
                    if(!dialogue.actions[action_key]) {
                        console.warn(`Could not find dialogue action "${action_key}" of npc "${npc_key}"`);
                        any_warnings = true;
                        return;
                    }
                    //const action_availability = dialogue.actions[action_key].getAvailabilityComponent();
                    //write_availability_status(action_availability, save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]);

                    dialogue.actions[action_key].setCurrentProgress(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["accumulated_progress"]);
                    dialogue.actions[action_key].setCompletionCount(save_data["npcs"][npc_key]["dialogue"]["actions"][action_key]["completion_count"]);
                });

                if(npc.tags.trader) {
                    trader.last_refresh = save_data["npcs"][npc_key]["trader"]["last_refresh"] ?? -1;
                    //trader.emptyInventory();
                }
            });
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1")) {
            //compatibility for some dialogues
            process_rewards({
                rewards: new Rewards({
                    textlines: [{dialogue: "village elder", lines: ["crab rumors"]}]
                }),
                inform_overall: false,
            });

            if(NPCRegistry.get("villageGuard").getDialogueComponent().textlines["hello"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        flags: ["is_guard_met"],
                        textlines: [
                            {dialogue: "village elder", lines: ["about guard"]},
                            {dialogue: "old craftsman", lines: ["about guard"]},
                            {dialogue: "village millers", lines: ["about guard"]},
                        ],
                    }),
                    inform_overall: false,
                });
            }

            if(NPCRegistry.get("villageGuard").getDialogueComponent().textlines["wide"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "village guard", lines: ["hi", "tips 2", "serious", "teach more"]}]
                    }),
                    inform_overall: false,
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.2")) {
            //dealt with boars but didn't yet start task to deal with ants -> unlock additional line for winter, that explains that more work will be available after winter ends
            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
            if(supervisor.textlines["defeated boars"].isFinished() && !supervisor.textlines["troubled"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "farm supervisor", lines: ["troubled unavailable"]}]
                    }),
                    inform_overall: false,
                });
            }
            const elder = NPCRegistry.get("villageElder").getDialogueComponent();
            if(elder.textlines["money"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        textlines: [{dialogue: "village elder", lines: ["other work"]}]
                    }),
                    inform_overall: false,
                });
            }

            if(elder.textlines["cleared cave"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        locks: {
                            textlines: {"village elder": ["leave for materials"]}
                        }
                    }),
                    inform_overall: false,
                });
            }
        }

        set_loading_screen_progress("Hiding rats in your walls");

        Object.keys(save_data.locations || {}).forEach(function(key) {
            if(locations[key]) {
                if(save_data.locations[key].is_unlocked) {
                    locations[key].setUnlocked();
                }

                if(save_data.locations[key].is_finished) {
                    locations[key].setFinished();
                }

                if("parent_location" in locations[key]) { // if combat zone
                    locations[key].enemy_groups_killed = save_data?.locations[key]?.enemy_groups_killed || 0;
                    //broken time (W14); older saves have none
                    if(locations[key].replays_last_fight) {
                        const broken_time = save_data.locations[key].broken_time;
                        const ids = list => Array.isArray(list) && list.every(id => enemy_templates[id]) ? list : null;
                        locations[key].last_won_group = ids(broken_time?.last_won);
                        locations[key].replay_group = ids(broken_time?.replay);
                    }

                    if(is_a_older_than_b(save_data["game version"], "v0.4.6")) { //compatibility patch for pre-rep and/or pre-rewrite of rewards with required clear count
                        if(locations[key].rewards_with_clear_requirement) {
                            //process rewards with clear req, as these won't be checked on further clears
                            for(let i = 0; i < locations[key].rewards_with_clear_requirement.length; i++) {
                                if(locations[key].enemy_groups_killed == locations[key].enemy_count * locations[key].rewards_with_clear_requirement[i].required_clear_count)
                                {
                                    //always do it if there was enough or more than enough clears
                                    process_rewards({
                                                        rewards: locations[key].rewards_with_clear_requirement[i], source_type: "location", 
                                                        source_name: locations[key].name, is_first_clear: false, source_id: locations[key].id,
                                                        is_from_loading: true
                                                    });
                                }
                            }
                        }
                    } else {
                        if(locations[key].rewards_with_clear_requirement) {
                            //process rewards with clear req, as these won't be checked on further clears
                            for(let i = 0; i < locations[key].rewards_with_clear_requirement.length; i++) {
                                if(locations[key].enemy_groups_killed >= locations[key].enemy_count * locations[key].rewards_with_clear_requirement[i].required_clear_count)
                                {
                                    //always do it if there was enough or more than enough clears
                                    process_rewards({
                                                        rewards: locations[key].rewards_with_clear_requirement[i], source_type: "location", 
                                                        source_name: locations[key].name, is_first_clear: false, source_id: locations[key].id, 
                                                        only_unlocks: true, is_from_loading: true
                                                    });
                                }
                            }
                        }
                    }

                    if(locations[key].first_reward && locations[key].enemy_groups_killed >= locations[key].enemy_count) {
                        //process first clear reward, as it won't be checked on further clears
                        process_rewards({
                            rewards: locations[key].first_reward, 
                            source_type: "location",
                            is_first_clear: true, 
                            source_id: location.id,
                            is_from_loading: true,
                            only_unlocks: true,
                        });
                    }
                }


                if(is_a_older_than_b(save_data["game version"], "v0.6")) {
                    //unlock activities
                    if(save_data.locations[key].unlocked_activities) {
                        for(let i = 0; i < save_data.locations[key].unlocked_activities.length; i++) {
                            if(!locations[key].activities[save_data.locations[key].unlocked_activities[i]]) {
                                continue;
                            }
                            if(save_data.locations[key].unlocked_activities[i] === "plowing the fields") { //old compatibility patch
                                locations[key].activities["fieldwork"].setUnlocked();
                            } else {
                                locations[key].activities[save_data.locations[key].unlocked_activities[i]].setUnlocked();
                            }
                        }
                    }

                    if(save_data.locations[key].actions) {
                        Object.keys(save_data.locations[key].actions).forEach(action_key => {
                            if(save_data.locations[key].actions[action_key].is_unlocked) {
                                locations[key].actions[action_key].setUnlocked();
                                if(locations[key].actions[action_key].keep_progress && save_data.locations[key].actions[action_key].accumulated_progress) {
                                    locations[key].actions[action_key].accumulated_progress = save_data.locations[key].actions[action_key].accumulated_progress;
                                }
                                if(locations[key].actions[action_key].repeatable) {
                                    locations[key].actions[action_key].completion_count = save_data.locations[key].actions[action_key].completion_count || 0;
                                }
                            }

                            if(save_data.locations[key].actions[action_key].is_finished) {
                                locations[key].actions[action_key].setFinished();
                            }

                        });
                    }
                } else {
                    if(save_data.locations[key].actions) {
                        Object.keys(save_data.locations[key].actions).forEach(action_key => {
                            if(locations[key].actions[action_key].isUnlocked()) {
                                if(locations[key].actions[action_key].keep_progress && save_data.locations[key].actions[action_key].accumulated_progress) {
                                    locations[key].actions[action_key].accumulated_progress = save_data.locations[key].actions[action_key].accumulated_progress;
                                }
                                if(locations[key].actions[action_key].repeatable) {
                                    locations[key].actions[action_key].completion_count = save_data.locations[key].actions[action_key].completion_count || 0;
                                }
                            }
                        });
                    }
                }

                if(save_data.locations[key].housing_unlocked) {
                    if(!Object.keys(locations[key].housing).length) {
                        console.warn(`Location "${locations[key].name}" was saved as having a bed unlocked, but it no longer has this mechanic and was skipped!`);
                        any_warnings = true;
                    } else {
                        locations[key].housing.setUnlocked();
                        if(save_data.locations[key].is_unlocked) { //if location itself is unlocked
                            unlocked_beds[key] = true;
                        }
                    }
                } else if(locations[key].housing?.isUnlocked()){ 
                    unlocked_beds[key] = true;
                }

                if(save_data.locations[key].crafting_unlocked) {
                    if(!Object.keys(locations[key].crafting).length) {
                        console.warn(`Location "${locations[key].name}" was saved as having a crafting unlocked, but it no longer has this mechanic and was skipped!`);
                        any_warnings = true;
                    } else {
                        locations[key].crafting.setUnlocked();
                    }
                }
                

            } else {
                console.warn(`Location "${key}" couldn't be found!`);
                any_warnings = true;
                return;
            }
        }); //load for locations their unlocked status and their killcounts

        if(is_a_older_than_b(save_data["game version"], "v0.5")) {
            //unlock status was swapped from local activity to global activity, so a need for this
            if(locations["Nearby cave"].activities["climbing"].isUnlocked()) {
                activities["climbing"].setUnlocked();
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.4")) {
            //lake camp was fused with lake beach
            if(save_data.locations["Lake camp"]?.is_unlocked) {
                locations["Lake beach"].housing.setUnlocked();

                if(save_data["current location"] === "Lake camp") {
                    save_data["current location"] = "Lake beach";
                }
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.11")) {
            if(locations["Lake beach"].actions["create lake camp"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        crafting: ["Lake beach"],
                    }), 
                    inform_overall: false
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.5.1.5")) {
            if(last_location_with_bed === "Lake camp") {
                last_location_with_bed = "Lake beach";
            }

            if(locations["Lake beach"].actions["create lake camp"].isFinished()) {
                process_rewards({
                    rewards: new Rewards({
                        housing: ["Lake beach"],
                    }), 
                    inform_overall: false
                });
            }
        }

        if(is_a_older_than_b(save_data["game version"], "v0.4.6.7")) {
            locations["Town square"].getAvailabilityComponent().setStatus({is_unlocked: false});
            if(save_data["current location"] === "Town square") {
                save_data["current location"] = "Village";
            }
            //tiny lock and location swap as it was accidentally unlocked in 4.6.0 - 4.6.6
        }
        
        if(is_a_older_than_b(save_data["game version"], "v0.6")) {
            Object.keys(save_data.activities).forEach(activity_key => {
                if(activities[activity_key]) {
                    activities[activity_key].getAvailabilityComponent().setStatus({is_unlocked: save_data.activities[activity_key].is_unlocked || false});
                } else if(activity_key === "plowing the fields") { //old compatibility patch
                    activities["fieldwork"].getAvailabilityComponent().setStatus({is_unlocked: save_data.activities[activity_key].is_unlocked || false});
                } else {
                    console.warn(`Activity "${activity_key}" couldn't be found!`);
                    any_warnings = true;
                }
            });
        }
        
        if(is_a_older_than_b(save_data["game version"], "v0.5")) {
            //save from before v0.5: 
            // - split sold count equally between traders
            // - add an "Old shovel"
            const loot_count = {};
            const divisor = Object.keys(market_region_mapping).length;
            Object.keys(save_data.loot_sold_count).forEach(loot_key => {
                const count = save_data.loot_sold_count[loot_key];
                Object.keys(market_region_mapping).forEach(region_key => {
                    if(!loot_count[region_key]) {
                        loot_count[region_key] = {};
                    }
                    
                    loot_count[region_key][loot_key] = [{sold: 0, recovered: 0}];
                    loot_count[region_key][loot_key][0].sold = Math.floor(count.sold/divisor);
                    loot_count[region_key][loot_key][0].recovered = Math.floor(count.recovered/divisor);
                });
            });
            set_loot_sold_count(loot_count);
            
            if(NPCRegistry.get("oldCraftsman").getDialogueComponent().textlines["learn"].isFinished()) {
                character.addToInventory([{item_id: "Old shovel"}]);
            }
        } else if(is_a_older_than_b(save_data["game version"], "v0.5.0.22") && is_a_older_than_b("v0.5", save_data["game version"])) {
            //save between 0.5 and trickle rate fix
            const loot_count = {};
            
            Object.keys(save_data.loot_sold_count).forEach(region_key => {
                loot_count[region_key] = {};
                Object.keys(save_data.loot_sold_count[region_key]).forEach(trade_key => {
                    loot_count[region_key][trade_key] = [];
                    for(let i = 0; i < save_data.loot_sold_count[region_key][trade_key].length; i++) {
                        if(save_data.loot_sold_count[region_key][trade_key][i].sold > capped_at) {
                            console.warn(`Encountered a large sold count (${save_data.loot_sold_count[region_key][trade_key][i].sold}) of a trade group "${trade_key}" at tier ${i}. Due to the save being from a game version where a certain bug`
                                    + ` could make these values keep growing by themselves, it was reduced to ${capped_at}, and it's recovered_count was lowered proportionally.`);

                            const ratio = save_data.loot_sold_count[region_key][trade_key][i].recovered/save_data.loot_sold_count[region_key][trade_key][i].sold;
                            save_data.loot_sold_count[region_key][trade_key][i].sold = capped_at;
                            save_data.loot_sold_count[region_key][trade_key][i].recovered = capped_at*ratio;
                        }

                        loot_count[region_key][trade_key].push({sold: save_data.loot_sold_count[region_key][trade_key][i].sold, recovered: save_data.loot_sold_count[region_key][trade_key][i].recovered});
                    }
                });
            });

            set_loot_sold_count(loot_count);
        } else {
            //set it normally
            set_loot_sold_count(save_data.loot_sold_count || {});
        }

        //load active effects if save is not from before their rework
        if(compare_game_version(save_data["game version"], "v0.4.4") >= 0){
            Object.keys(save_data.active_effects).forEach(function(effect) {
                active_effects[effect] =  new ActiveEffect({...effect_templates[effect], duration: save_data.active_effects[effect].duration});
            });
            character.addActiveEffectBonus(active_effects);
        }

        set_loading_screen_progress("Hiding from the vet");

        if(save_data.character.hp_to_full == null || save_data.character.hp_to_full >= full_stats.max_health) {
            full_stats.health = 1;
        } else {
            full_stats.health = full_stats.max_health - save_data.character.hp_to_full;
        }
        
        //if missing hp is null (save got corrupted) or its more than max_health, set health to minimum allowed (which is 1)
        //otherwise just do simple substraction
        //then same with stamina below
        if(save_data.character.stamina_to_full == null || save_data.character.stamina_to_full >= full_stats.max_stamina) {
            full_stats.stamina = 0;
        } else {
            full_stats.stamina = full_stats.max_stamina - save_data.character.stamina_to_full;
        }

        set_loading_screen_progress("Hiding rats in your walls (again!)");

        if(save_data["enemy_killcount"]) {
            Object.keys(save_data["enemy_killcount"]).forEach(enemy_name => {
                enemy_killcount[enemy_name] = save_data["enemy_killcount"][enemy_name];
                create_new_bestiary_entry(enemy_name);
            });
        }

        set_loading_screen_progress("Looking for things that can be done tomorrow instead");

        if(save_data["quests"]) {
            Object.keys(save_data["quests"]).forEach(quest => {

                if(save_data["quests"][quest].is_finished) {
                    //finished => all tasks are also finished, don't care about their specifics
                    for(let i = 0; i < quests[quest].quest_tasks.length; i++) {
                        quests[quest].quest_tasks[i].setFinished();
                    }
                    questManager.startQuest({quest_id: quest, should_inform: false});
                    questManager.finishQuest({quest_id: quest, should_inform: false, only_unlocks: true, is_from_loading: true});

                } else if(save_data["quests"][quest].is_active) {
                    questManager.startQuest({quest_id: quest, should_inform: false});
                    //active => at least 1 task is unfinished and its specifics matter
                    for(let i = 0; i < save_data["quests"][quest].task_status.length-1; i++) {
                        //set all but last to finished
                        questManager.finishQuestTask({quest_id: quest, task_index: i, only_unlocks: true, skip_warning: true, skip_message: true, is_from_loading: true});
                    }

                    //set progress of the first unfinished task
                    const unfinished_index = save_data["quests"][quest].task_status.length-1;
                    const first_unfinished_task = save_data["quests"][quest].task_status[unfinished_index].progress;


                    Object.keys(first_unfinished_task || {}).forEach(task_group => {
                        if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group]) {
                            console.warn(`Skipped loading progress for quest "${quest}", no such task group as "${task_group}" was present.`);
                            any_warnings = true;
                            return;
                        }
                        Object.keys(first_unfinished_task[task_group]).forEach(task_type =>{
                            if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type]) {
                                console.warn(`Skipped loading progress for quest "${quest}", no such task type as "${task_type}" was present.`);
                                any_warnings = true;
                                return;
                            }
                            Object.keys(first_unfinished_task[task_group][task_type]).forEach(task_target_id => {
                                if(!quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type][task_target_id]) {
                                    console.warn(`Skipped loading progress for quest "${quest}", no such task target as "${task_target_id}" was present.`);
                                    any_warnings = true;
                                    return;
                                }
                                quests[quest].quest_tasks[unfinished_index].task_condition[task_group][task_type][task_target_id].current = first_unfinished_task[task_group][task_type][task_target_id].current;
                            });
                        });
                    });
                    if(!quests[quest].is_hidden) {
                        update_displayed_quest(quest);
                    }
                }
            });
        }

        //save from before quests, need to manually setup story quests
        if(is_a_older_than_b(save_data["game version"], "v0.5.0")){
            
            let elder = NPCRegistry.get("villageElder").getDialogueComponent();
            let puppy = NPCRegistry.get("suspiciousMan").getDialogueComponent();
            //memory line
            questManager.startQuest({quest_id: "Lost memory", should_inform: false});
            if(elder.textlines["what happened"].isFinished()) {
                questManager.finishQuestTask({quest_id: "Lost memory", task_index: 0, skip_message: true});

                if(elder.textlines["need to"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Lost memory", task_index: 1, skip_message: true});

                    if(elder.textlines["cleared cave"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Lost memory", task_index: 2, skip_message: true});
                        if(puppy.textlines["defeated"].isFinished()) {
                            questManager.finishQuestTask({quest_id: "Lost memory", task_index: 3, skip_message: true});
                        }
                    }
                }
            }

            //rat saga line
            if(locations["Suspicious wall"].isFinished()) {
                questManager.startQuest({quest_id: "The Infinite Rat Saga", should_inform: false});

                if(locations["Mysterious gate"].enemy_groups_killed >= locations["Mysterious gate"].enemy_count) {
                    questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 0, skip_message: true});

                    if(locations["Nearby cave"].actions["open the gate"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 1, skip_message: true});

                        if(locations["Writhing tunnel"].enemy_groups_killed >= locations["Writhing tunnel"].enemy_count) {
                            questManager.finishQuestTask({quest_id: "The Infinite Rat Saga", task_index: 2, skip_message: true});
                        }
                    }
                }
            }

            
            //slums line
            if(puppy.textlines["gang"].isFinished()) {
                questManager.startQuest({quest_id: "Light in the darkness", should_inform: false});
                questManager.finishQuestTask({quest_id: "Light in the darkness", task_index: 0, skip_message: true});

                if(locations["Gang hideout"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Light in the darkness", task_index: 1, skip_message: true});
                }
            }

            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();

            //town farm quest
            if(supervisor.textlines["fight0"].isFinished() || supervisor.textlines["fight"].isFinished()) {
                questManager.startQuest({quest_id: "Ploughs to swords", should_inform: false});

                if(supervisor.textlines["fight"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 0, skip_message: true});
                    
                    if(supervisor.textlines["defeated boars"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 1, skip_message: true});
                    }
                }
            }
        }

        //repeated because "fight" textline was originally not included, causing issues
        if(is_a_older_than_b(save_data["game version"], "v0.5.0.7") && is_a_older_than_b("v0.5.0", save_data["game version"])){ 
            let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
             if(supervisor.textlines["fight0"].isFinished() || supervisor.textlines["fight"].isFinished()) {
                questManager.startQuest({quest_id: "Ploughs to swords", should_inform: false});

                if(supervisor.textlines["fight"].isFinished()) {
                    questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 0, skip_message: true});
                    
                    if(supervisor.textlines["defeated boars"].isFinished()) {
                        questManager.finishQuestTask({quest_id: "Ploughs to swords", task_index: 1, skip_message: true});
                    }
                }
            }
        }

        //continuation for compatibility
        let supervisor = NPCRegistry.get("farmSupervisor").getDialogueComponent();
        if(supervisor.textlines["defeated boars"].getAvailabilityComponent().getStatus().is_finished) {
            supervisor.textlines["troubled"].setUnlocked();
        }
        
        set_loading_screen_progress("Mixing catnip with more catnip");

        if(save_data["recipes"]) {
            Object.keys(save_data["recipes"]).forEach(category => {
                Object.keys(save_data["recipes"][category]).forEach(subcategory => {
                    Object.keys(save_data["recipes"][category][subcategory]).forEach(recipe_id => {
                        if(!recipes[category][subcategory][recipe_id]) {
                            if(is_a_older_than_b(save_data["game version"], "v0.5.0")){
                                if(
                                    (
                                        category === "crafting" 
                                        && subcategory === "items" 
                                        && (recipes["butchering"]["items"][recipe_id] || recipes["woodworking"]["items"][recipe_id])
                                    )
                                    || recipe_id === "Shield base" 
                                    || recipe_id === "Shield handle"
                                ) {
                                    //don't warn as they were moved to different category
                                    return;
                                }
                            }

                            console.warn(`Could not find recipe "${category}"->"${subcategory}"->"${recipe_id}". It might have been removed.`);
                            any_warnings = true;
                            return;
                        }
                        if(save_data["recipes"][category][subcategory][recipe_id].is_unlocked) {
                            recipes[category][subcategory][recipe_id].setUnlocked();
                        }
                        if(save_data["recipes"][category][subcategory][recipe_id].is_finished) {
                            recipes[category][subcategory][recipe_id].setFinished();
                        }
                    });
                });
            });
        }

        Object.keys(save_data.pending_rewards || {}).forEach(key => {
            prepare_delayed_rewards({
                delayed_rewards: {id: save_data.pending_rewards[key].id, delay: save_data.pending_rewards[key].delay}, 
                ...save_data.pending_rewards[key].source
            });
        });
        

        set_loading_screen_progress("Doing some finishing pats");

        if(save_data.favourite_locations) {
            Object.keys(save_data.favourite_locations).forEach(location_key => {
                if(locations[location_key]) {
                    if(!locations[location_key]?.housing?.isUnlocked()) { 
                        //tiny little check that's not even worth including a version comparison in it
                        //adds location to favs only if it is not an unlocked housing
                        favourite_locations[location_key] = true;
                    }
                } else {
                    console.warn(`Saved favourite locations included "${location_key}", which is not a valid location id`);
                    any_warnings = true;
                }
            });
        }

        if(save_data.skill_list_state) {
            Object.keys(save_data.skill_list_state).forEach(index => {
                if (skill_list.childElementCount > 0 && save_data.skill_list_state[index]) {
                    skill_list.children[index].classList.add("skill_category_expanded");
                }
            })
        }

        add_all_achievement_bonuses();
        update_displayed_achievements();

        if(!save_data.regression) {
            //saves from before the hourglass existed: the hero only now notices it
            character.addToInventory([{item_id: "Cracked hourglass"}]);
            dialogues["village elder"].textlines["hourglass"].setUnlocked();
            log_message("While mending your pants, you find a small cracked hourglass sewn into their waistband. You can't remember putting it there", "activity_unlocked");
        }
        character.setSoulUpgradeBonuses(get_upgrade_bonuses());

        //missing in saves from before titles; select_character_title() ignores invalid ids with a warning
        if(save_data.character.selected_title) {
            select_character_title(save_data.character.selected_title);
        } else {
            update_displayed_character_title();
        }

        character.updateStatsAndDisplay();
        //mana, once max_mana includes the awakening (missing in older saves: a full bar)
        const mana_to_full = save_data.character.mana_to_full;
        full_stats.mana = (typeof mana_to_full === "number" && mana_to_full >= 0) ? Math.max(0, full_stats.max_mana - mana_to_full) : full_stats.max_mana;
        update_displayed_mana();
        update_displayed_spells();
        update_displayed_character_inventory();

        update_all_displayed_skills_xp_gain();

        update_displayed_health();
        //load current health
        
        update_displayed_effects();
        
        create_displayed_crafting_recipes();
        let loaded_location = locations[save_data["current location"]];
        if(loaded_location && !loaded_location.canBeStarted(get_context()) && loaded_location.parent_location) {
            //a combat zone that is only there for a while (e.g. during a world event), and isn't anymore
            loaded_location = loaded_location.parent_location;
        }
        change_location({location_id: loaded_location?.id ?? save_data["current location"], skip_travel_time: true, do_quest_events: false, skip_combat: true});

        //temperature and background are location dependent so display settings are loaded after location is set
        game_options.use_uncivilised_temperature_scale = save_data.options?.use_uncivilised_temperature_scale;
        option_use_uncivilised_temperature_scale(game_options.use_uncivilised_temperature_scale);

        game_options.change_background_color = save_data.options?.change_background_color;
        option_change_background_color(game_options.change_background_color);

        game_options.do_dynamic_loot_message = save_data.options?.do_dynamic_loot_message;
        option_do_dynamic_loot_message(game_options.do_dynamic_loot_message);

        //set activity if any saved
        if(save_data.current_activity) {
            //search for it in location from save_data
            const activity_id = save_data.current_activity.activity_id;
            if(typeof activity_id !== "undefined" && current_location.activities[activity_id] && activities[current_location.activities[activity_id].activity_name]) {
                
                start_activity(activity_id);
                if(activities[current_location.activities[activity_id].activity_name].type === "JOB") {
                    current_activity.earnings = save_data.current_activity.earnings * ((is_from_before_eco_rework == 1)*10 || 1);
                    document.getElementById("action_end_earnings").innerText = `(earnings: ${format_money(current_activity.earnings)})`;
                } else if(activities[current_location.activities[activity_id].activity_name].type === "GATHERING") {
                    //current_activity.gathered_materials = save_data.current_activity.gathered_materials || {};
                    //pretty sure this was used only for logging purposes, but let's just leave it commented out instead of deleting
                }

                current_activity.gathering_time = save_data.current_activity.gathering_time;
                
            } else {
                console.warn(`Couldn't find saved activity "${activity_id}"! It might have been removed`);
                any_warnings = true;
            }
        }

        if(save_data.is_sleeping) {
            start_sleeping();
        }
        if(save_data.is_reading) {
            start_reading(save_data.is_reading);
        }

        if(any_warnings) {
            set_loading_screen_warnings_warning();
        }

        update_displayed_time();
        set_loading_screen_versions(save_data["game version"]);
    } catch(error) {
        set_loading_screen_versions(save_data["game version"]);
        throw error;
    }
} 

/**
 * called from index.html;
 * loads game from file by resetting everything that needs to be reset and then calling main loading method with same parameter;
 * @param {String} save_string 
 */
function load_from_file(save_string) {
    try{
        //the regression source belongs to the save being replaced
        localStorage.removeItem(get_regression_source_key());
        if(is_on_dev()) {
            localStorage.setItem(dev_save_key, from_base64(save_string));
        } else {
            localStorage.setItem(save_key, from_base64(save_string));
        }        
        reload_page();
    } catch (error) {
        console.error("Something went wrong on preparing to load from file!");
        console.error(error);
    }
} 

/**
 * loads the game from localStorage
 * it's called when page is refreshed, so there's no need for it to reset anything
 */
function load_from_localstorage() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(dev_save_key)){
                load(JSON.parse(localStorage.getItem(dev_save_key)));
                log_message("Loaded dev save. If you want to use save from live version, import it through options panel or manually");
            } else {
                //no need to check if it should import or do a fresh start (in case it's a result of hard reset), as that's already handled elsewhere
                load(JSON.parse(localStorage.getItem(save_key)));
                log_message("Dev save was not found. Loaded live version save.");
            }
        } else {
            load(JSON.parse(localStorage.getItem(save_key)));
        }
    } catch(error) {
        is_loading_error = true;
        set_loading_screen_progress("Something went wrong 😭");
        set_loading_screen_errors_warning();
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function load_backup() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(dev_backup_key)){
                localStorage.removeItem(get_regression_source_key());
                localStorage.setItem(dev_save_key, localStorage.getItem(dev_backup_key));
                reload_page();
            } else {
                console.log("Can't load backup as there is none yet.");
                log_message("Can't load backup as there is none yet.");
            }
        } else {
            if(localStorage.getItem(backup_key)){
                localStorage.removeItem(get_regression_source_key());
                localStorage.setItem(save_key, localStorage.getItem(backup_key));
                reload_page();
            } else {
                console.log("Can't load backup as there is none yet.")
                log_message("Can't load backup as there is none yet.");
            }
        }
    } catch(error) {
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function load_other_release_save() {
    try{
        if(is_on_dev()) {
            if(localStorage.getItem(save_key)){
                localStorage.setItem(dev_save_key, localStorage.getItem(save_key));
                reload_page();
            } else {
                console.log("There are no saves on the other release.")
                log_message("There are no saves on the other release.");
            }
        } else {
            if(localStorage.getItem(dev_save_key)){
                localStorage.setItem(save_key, localStorage.getItem(dev_save_key));
                reload_page();
            } else {
                console.log("There are no saves on the other release.");
                log_message("There are no saves on the other release.");
            }
        }
    } catch(error) {
        console.error("Something went wrong on loading from localStorage!");
        console.error(error);
    }
}

function hard_reset() {
    let confirmation = prompt(`This will erase all your progress and you will have to start from the very beginning. If you are sure this is what you want, type "reset" below`);

    if(confirmation === "reset" || confirmation === `"reset"`) {
        localStorage.removeItem(get_regression_source_key());
        if(is_on_dev()) {
            localStorage.removeItem(dev_save_key);
            localStorage.setItem("skip_live_import", "true");
        } else {
            localStorage.removeItem(save_key);
        }
        reload_page();
        return false;
    } else {
        console.log("Hard reset was cancelled.");
    }
}

//update game time
function update_timer(time_in_minutes) {
    const was_night = is_night(current_game_time);
    const passed_minutes = time_in_minutes || (is_sleeping ? config.time_speedup_when_sleeping : 1);
    current_game_time.goUp(passed_minutes);

    //character.updateStatsAndDisplay(); //done every second, probably only used for day-night cycle at this point
    const daynight_change = was_night !== is_night(current_game_time);
    if(daynight_change) {
        character.updateStatsAndDisplay();
    }
    
    update_displayed_time();
    tick_delayed_rewards(time_in_minutes);
    tick_gardens(passed_minutes);
    tick_hired_workers(passed_minutes);
}

/**
 * grows the crops of all gardens (garden.js) and tells about the ones that ripened or wilted
 * @param {Number} minutes 
 */
let last_garden_redraw_hour = null;
function tick_gardens(minutes) {
    const changes = tick_garden(minutes);
    if(!changes.length) {
        //the shown growth is redrawn every in-game hour
        if(last_garden_redraw_hour !== current_game_time.hour) {
            last_garden_redraw_hour = current_game_time.hour;
            update_displayed_garden(current_location);
        }
        return;
    }
    changes.forEach(({location_id, crop, change}) => {
        if(change === "ripe") {
            log_message(`Your ${crop} in the ${location_id} garden is ripe`, "activity_unlocked");
        } else if(change === "wilted") {
            log_message(`Your ${crop} in the ${location_id} garden wilted, it was left too long`, "activity_unlocked");
        }
    });
    if(changes.some(change => change.location_id === current_location?.id)) {
        update_displayed_garden(current_location);
    }
}

/**
 * @returns {Function} (conditions) => Boolean, to check a garden's conditions now
 */
function get_garden_condition_checker() {
    return get_conditions_checker();
}

/**
 * plants a seed the hero carries in an empty plot of the garden they're in
 * @param {Number} plot_index 
 * @param {String} seed_id 
 * @returns {Boolean} if it was planted
 */
function plant_seed(plot_index, seed_id) {
    const location_id = current_location?.id;
    const obstacle = get_plant_obstacle(location_id, plot_index, seed_id, get_garden_condition_checker());
    if(obstacle) {
        log_message(obstacle);
        return false;
    }
    const crop = get_crop_by_seed(seed_id);
    character.removeFromInventory([{item_key: item_templates[seed_id].getInventoryKey(), item_count: 1}]);
    update_displayed_character_inventory();
    plant_crop(location_id, plot_index, crop.id);
    log_message(`You plant ${seed_id} in your garden${crop.needs_full_moon ? "; they'll wait for a full moon to sprout" : ""}`, "crafting");
    update_displayed_garden(current_location);
    return true;
}

/**
 * harvests a ripe plot (or clears a wilted one) of the garden the hero is in
 * @param {Number} plot_index 
 * @returns {Number} how many products were harvested
 */
function harvest_garden_plot(plot_index) {
    const location_id = current_location?.id;
    if(!is_garden_available(location_id, get_garden_condition_checker())) {
        return 0;
    }
    const harvest = harvest_plot(location_id, plot_index);
    if(!harvest) {
        return 0;
    }
    if(harvest.count > 0) {
        character.addToInventory([{item_id: harvest.crop.product, count: harvest.count}]);
        update_displayed_character_inventory();
        //the reward of a whole crop, not a repeated gain: not capped
        add_xp_to_skill({skill: skills["Herbalism"], xp_to_add: config.garden_harvest_xp * harvest.crop.tier ** 1.2, cap_gained_xp: false});
        game_stats.gathered_materials[harvest.crop.product] = (game_stats.gathered_materials[harvest.crop.product] || 0) + harvest.count;
        report_game_event("gather", {amount: harvest.count, item_id: harvest.crop.product});
        log_message(`You harvest ${harvest.crop.product} x${harvest.count}`, "crafting");
    } else {
        log_message(`You clear away the wilted ${harvest.crop.product}`, "crafting");
    }
    update_displayed_garden(current_location);
    return harvest.count;
}

/**
 * digs up whatever grows in a plot of the garden the hero is in (the seed is lost)
 * @param {Number} plot_index 
 */
function dig_up_garden_plot(plot_index) {
    const location_id = current_location?.id;
    if(!is_garden_available(location_id, get_garden_condition_checker())) {
        return false;
    }
    const plot = dig_up_plot(location_id, plot_index);
    if(plot) {
        log_message(`You dig up the ${plot.crop}`, "crafting");
        update_displayed_garden(current_location);
    }
    return !!plot;
}

/*
    hired workers (docs/workers.md, workers.js): hiring at halls, orders, the purse and the stockpiles; workers.js runs their work
*/

/**
 * @param {Object} location 
 * @param {Object} [base] get_context(), when it's already at hand
 * @returns {Object} the context of conditions at a worker's site: the hero's, with the weather of that place
 */
function get_worksite_context(location, base = get_context()) {
    return {
        ...base,
        weather: {
            raining: is_raining(location),
            rained_recently: has_rained_recently(location),
            sandstorm: is_sandstorm(location),
            ashfall: is_ashfall(location),
            gale: is_gale(location),
            temperature: get_place_temperature(location),
        },
    };
}

/**
 * @param {String} location_id 
 * @returns {String} the name of a place as the messages show it
 */
function get_worker_place_name(location_id) {
    return locations[location_id]?.name || location_id;
}

/**
 * @param {Object} event from tick_workers()
 */
function handle_worker_event(event) {
    const {worker} = event;
    if(event.type === "found") {
        game_stats.worker_gathered[event.item_id] = (game_stats.worker_gathered[event.item_id] || 0) + event.count;
        //not "gather": gather contracts and omens count only the hero's own finds
        report_game_event("worker_gather", {amount: event.count, item_id: event.item_id});
    } else if(event.type === "arrived") {
        if(worker.site) {
            log_message(`${worker.name} reached the ${get_worker_place_name(worker.site.location_id)} and starts work there`, "workers");
        } else {
            log_message(`${worker.name} is back at ${get_worker_place_name(worker.place)}`, "workers");
        }
    } else if(event.type === "full") {
        log_message(`The stockpile at the ${get_worker_place_name(event.location_id)} is full: your workers there stopped`, "workers");
    } else if(event.type === "unpaid") {
        log_message(`${worker.name} stops working: the purse can't pay for what they find`, "workers");
    } else if(event.type === "left") {
        const days = get_worker_unpaid_days(worker);
        log_message(`${worker.name} left your service, unpaid for ${days} day${days === 1 ? "" : "s"}`, "workers");
        return_worker_tool(worker);
    } else if(event.type === "delivered") {
        deliver_haul(event.haul);
    } else if(event.type === "familiar") {
        if(regression_state.memories?.["Familiar faces"] === undefined) {
            process_rewards({rewards: {memories: ["Familiar faces"]}, source_type: "workers", source_name: "Familiar faces"});
            log_message("You know the halls' people now, what each is good for and how far they can go: you will remember their faces", "workers");
        }
    } else if(event.type === "level") {
        let text = `${worker.name} is now ${get_skill_display_name(worker.skill_id)} ${worker.level}`;
        if(event.at_potential) {
            text += are_potentials_revealed() ? ", as far as they can go" : ": they seem to have learned all they can";
        }
        log_message(text, "workers");
    }
}

//the achievements of hired workers (H4): [id, check]
const worker_achievement_checks = [
    ["Employer", () => (game_stats.workers_hired || 0) >= 1 || worker_state.hired.length > 0],
    ["Crew boss", () => worker_state.hired.length >= config.crew_boss_workers],
    ["Many hands", () => (game_stats.workers_hired || 0) >= config.many_hands_hires],
    ["Steward", () => (skills["Stewardship"]?.getCurrentLvl() || 0) >= (skills["Stewardship"]?.max_level || Infinity)],
];

/**
 * grants the achievements of hired workers whose check holds (after a hire, a gain of Stewardship, and at startup)
 */
function grant_worker_achievements() {
    const due = worker_achievement_checks.filter(([id, check]) => achievements[id] && !achievements[id].isFinished() && check()).map(([id]) => id);
    if(due.length) {
        process_rewards({rewards: {achievements: due}, source_type: "workers", source_name: "workers"});
    }
}

/**
 * @param {String} skill_id 
 * @returns {String} the skill's name, even if the hero hasn't unlocked it
 */
function get_skill_display_name(skill_id) {
    return Object.values(skills[skill_id]?.names || {})[0] || skill_id;
}

/**
 * @param {Object} worker 
 * @returns {Boolean} the hero can hand that worker a tool or take theirs back: at the place where they stand, or at their hall
 */
function can_reach_worker(worker) {
    if(!current_location || !worker) {
        return false;
    }
    if(worker.walking_minutes <= 0 && worker.place === current_location.id) {
        return true;
    }
    return worker_halls[worker.hall]?.location === current_location.id && can_use_hall(worker.hall);
}

/**
 * gives back the tool a worker held: into the inventory if the hero is where they are, else into the chest
 * @param {Object} worker no longer employed, or giving it back
 * @param {Object} [param1]
 * @param {Boolean} [param1.to_inventory]
 */
function return_worker_tool(worker, {to_inventory = false} = {}) {
    if(!worker?.tool) {
        return;
    }
    const item_key = worker.tool;
    worker.tool = null;
    const name = getItemFromKey(item_key)?.getName?.() || item_key;
    if(to_inventory || (current_location && worker.walking_minutes <= 0 && worker.place === current_location.id)) {
        character.addToInventory([{item_key, count: 1}]);
        update_displayed_character_inventory();
        log_message(`${worker.name} gives you back the ${name}`, "workers");
    } else {
        player_storage.addToInventory([{item_key, count: 1}]);
        update_displayed_storage_inventory();
        log_message(`${worker.name}'s ${name} was put in your chest`, "workers");
    }
}

/**
 * hands one of the hero's tools to a worker (their skill's tool type), whose bonus levels count for them; the one they held comes back
 * @param {Number} worker_id 
 * @param {String} item_key a tool in the inventory
 * @returns {Boolean} if it was handed
 */
function give_tool_to_worker(worker_id, item_key) {
    const worker = get_worker(worker_id);
    if(!worker || !can_reach_worker(worker)) {
        return false;
    }
    const tool_type = get_skill_tool_type(worker.skill_id);
    const stack = character.getItems()[item_key];
    if(!tool_type || !stack || stack.item.equip_slot !== tool_type || !stack.item.tags?.tool) {
        return false;
    }
    if(worker.tool) {
        return_worker_tool(worker, {to_inventory: true});
    }
    character.removeFromInventory([{item_key, item_count: 1}]);
    worker.tool = item_key;
    update_displayed_character_inventory();
    log_message(`You hand ${worker.name} the ${stack.item.getName()}`, "workers");
    update_displayed_workers({force: true});
    return true;
}

/**
 * takes back the tool a worker holds, into the inventory
 * @param {Number} worker_id 
 */
function take_tool_from_worker(worker_id) {
    const worker = get_worker(worker_id);
    if(!worker?.tool || !can_reach_worker(worker)) {
        return false;
    }
    return_worker_tool(worker, {to_inventory: true});
    update_displayed_workers({force: true});
    return true;
}

/**
 * @returns {Array} ids of the properties the hero owns that have a bed (not a workshop): where carters take the loads (H3)
 */
function get_owned_home_ids() {
    return Object.values(locations).filter(location => location.property && location.housing && !location.housing.rent && location.isUnlocked())
                                   .map(location => location.id);
}

/**
 * @returns {Number} the worker slots that the Bunkhouses of the homes the hero owns give (H3)
 */
function get_bunkhouse_slots() {
    return Object.values(locations).filter(location => location.property && location.isUnlocked())
                                   .reduce((sum, location) => sum + (get_property_upgrade_effects(location.id).worker_slots || 0), 0);
}

//why the carters of a site couldn't leave at the last haul hour, so that it's told once: location_id -> text (not saved)
const haul_problems_told = {};

/**
 * at a haul hour (config.haul_hours): carters take the stockpile of each site with a standing order towards the nearest home with a bed
 * @returns {Boolean} if something changed
 */
function dispatch_carters() {
    const orders = Object.keys(worker_state.haul_orders);
    if(!orders.length) {
        return false;
    }
    const homes = get_owned_home_ids();
    const context = get_context();
    if(!pathfinder) {
        update_pathing();
    }
    let changed = false;
    const tell = (location_id, text) => {
        if(haul_problems_told[location_id] !== text) {
            haul_problems_told[location_id] = text;
            log_message(text, "workers");
        }
    };
    orders.forEach(location_id => {
        const units = get_stockpile_count(location_id);
        if(!units) {
            return;
        }
        const place = get_worker_place_name(location_id);
        if(!homes.length) {
            tell(location_id, `The carters at the ${place} have nowhere to take the stockpile: you have no home with a bed`);
            return;
        }
        let best = null;
        homes.forEach(home_id => {
            const route = find_plain_route(location_id, home_id, {locations, context});
            if(route && (!best || route.time < best.route.time)) {
                best = {home_id, route};
            }
        });
        if(!best) {
            tell(location_id, `The carters at the ${place} find no open way to any of your homes`);
            return;
        }
        const haul = dispatch_haul({from: location_id, to: best.home_id, route: best.route});
        if(!haul) {
            tell(location_id, `The carters at the ${place} won't leave: the purse can't pay their ${format_money(get_haul_fee(units, best.route))}`);
            return;
        }
        delete haul_problems_told[location_id];
        changed = true;
        log_message(`Carters leave the ${place} with ${units} thing${units === 1 ? "" : "s"} for your chest, by way of your ${get_worker_place_name(best.home_id)} `
                    + `(${format_working_time(best.route.time)}, ${format_money(haul.fee)})`, "workers");
    });
    return changed;
}

/**
 * a load reached the hero's home: it goes into the chest
 * @param {Object} haul from worker_state.hauls
 */
function deliver_haul(haul) {
    const items = haul.items.filter(entry => entry.count > 0);
    if(!items.length) {
        return;
    }
    player_storage.addToInventory(items.map(entry => ({item_key: entry.item_key, count: entry.count})));
    update_displayed_storage_inventory();
    const names = items.map(entry => {
        let name = entry.item_key;
        try {
            name = getItemFromKey(entry.item_key).getName();
        } catch(error) {
            name = entry.item_key;
        }
        return `${name} x${entry.count}`;
    });
    log_message(`A load from the ${get_worker_place_name(haul.from)} reached your chest: ${names.join(", ")}`, "workers");
}

/**
 * sets or cancels the carters' standing order of a site, from any hall
 * @param {String} location_id 
 * @param {Boolean} is_on 
 * @returns {Boolean} if it changed
 */
function set_haul_order(location_id, is_on) {
    if(!current_location || !get_location_halls(current_location.id, get_context()).length || !locations[location_id]) {
        return false;
    }
    set_haul_order_state(location_id, !!is_on);
    log_message(is_on ? `Carters will take the stockpile at the ${get_worker_place_name(location_id)} to your chest at ${config.haul_hours.map(hour => `${hour}:00`).join(" and ")}`
                      : `No more carters for the ${get_worker_place_name(location_id)}`, "workers");
    update_displayed_halls(current_location);
    update_displayed_workers();
    return true;
}

/**
 * a garden hand's minute of work: the ripe plots are harvested into the chest (paid by the piece, or for a share), the wilted ones
 * cleared, and the empty ones replanted with the seed that grew there, taken from the chest
 * @param {Object} worker posted to a garden
 * @returns {Boolean} false if the purse couldn't pay a harvest
 */
function tend_garden_as_worker(worker) {
    const location_id = worker.site.location_id;
    const plots = get_garden_plots(location_id);
    worker.site.replant ||= {};
    const herbalism_share = Math.min(1, get_worker_skill_level(worker) / (skills["Herbalism"]?.max_level || 60));
    const garden_name = get_worker_place_name(location_id);
    for(let plot_index = 0; plot_index < plots.length; plot_index++) {
        const plot = plots[plot_index];
        const crop = crops[plot?.crop];
        if(crop && plot.state === "ripe") {
            const count = roll_crop_yield(crop, herbalism_share);
            const cost = Math.ceil(get_piece_share(worker) * get_base_value(crop.product) * count);
            if(cost > worker_state.purse) {
                worker.unpaid_cost = cost;
                return false;
            }
            worker_state.purse -= cost;
            harvest_plot(location_id, plot_index, {count});
            let kept = count;
            if(worker.terms === "share") {
                const value = count * (1 - get_worker_share(worker));
                kept = Math.floor(value) + (Math.random() < value - Math.floor(value) ? 1 : 0);
            }
            if(kept > 0) {
                player_storage.addToInventory([{item_id: crop.product, count: kept}]);
                update_displayed_storage_inventory();
                game_stats.worker_gathered[crop.product] = (game_stats.worker_gathered[crop.product] || 0) + kept;
                worker.found_today[crop.product] = (worker.found_today[crop.product] || 0) + kept;
            }
            log_message(`${worker.name} harvests ${crop.product} x${count} in your garden at the ${garden_name}`
                        + (kept > 0 ? `${kept < count ? ` (${kept} for you)` : ""}: into your chest` : ", and keeps it as their share"), "workers");
            worker.site.replant[plot_index] = crop.id;
        } else if(crop && plot.state === "wilted") {
            harvest_plot(location_id, plot_index);
            log_message(`${worker.name} clears away the wilted ${crop.product} in your garden at the ${garden_name}`, "workers");
            worker.site.replant[plot_index] = crop.id;
        }
        if(!plots[plot_index] && crops[worker.site.replant[plot_index]]) {
            const replant = crops[worker.site.replant[plot_index]];
            if(!replant.seasons.includes(current_game_time.getSeason())) {
                continue;
            }
            const seed = item_templates[replant.seed];
            const seed_key = seed?.getInventoryKey();
            if(seed_key && player_storage.getItems()[seed_key]?.count > 0) {
                player_storage.removeFromInventory([{item_key: seed_key, item_count: 1}]);
                update_displayed_storage_inventory();
                plant_crop(location_id, plot_index, replant.id);
                delete worker.site.replant[plot_index];
                log_message(`${worker.name} plants ${replant.seed} from your chest in your garden at the ${garden_name}`, "workers");
            }
        }
    }
    if(location_id === current_location?.id) {
        update_displayed_garden(current_location);
    }
    return true;
}

/**
 * posts a garden hand (Herbalism, from config.worker_garden_grade) to one of the hero's gardens
 * @param {Number} worker_id 
 * @param {String} location_id the garden's place
 * @returns {Boolean} if they were sent
 */
function send_worker_to_garden(worker_id, location_id) {
    const worker = get_worker(worker_id);
    if(!worker) {
        return false;
    }
    const obstacle = get_garden_obstacle(worker, location_id, is_garden_available(location_id, get_garden_condition_checker()));
    if(obstacle) {
        log_message(`${worker.name} can't be sent there: ${translate(obstacle)}`, "workers");
        return false;
    }
    if(!pathfinder) {
        update_pathing();
    }
    const route = find_plain_route(worker.place, location_id, {locations, context: get_context()});
    if(!route) {
        log_message(`${worker.name} can't be sent there: ${translate("workers obstacle no way")}`, "workers");
        return false;
    }
    if(route.cost > worker_state.purse) {
        log_message(`${worker.name} can't be sent there: ${translate("workers obstacle toll")} (${format_money(route.cost)})`, "workers");
        return false;
    }
    set_worker_walking(worker, {location_id, route, garden: true});
    log_message(route.time > 0 ? `${worker.name} sets out to tend your garden at the ${get_worker_place_name(location_id)} (${format_working_time(route.time)} away)`
                               : `${worker.name} starts tending your garden at the ${get_worker_place_name(location_id)}`, "workers");
    update_displayed_workers();
    refresh_location_worker_menus();
    return true;
}

/**
 * runs the hired workers (called from update_timer())
 * @param {Number} minutes 
 */
let last_workers_redraw_minute = null;
let stewardship_minutes = 0; //worker-minutes not yet counted for Stewardship (1 xp per hour); not saved
function tick_hired_workers(minutes) {
    if(regression_state.is_in_limbo || (!worker_state.hired.length && !worker_state.hauls.length && !Object.keys(worker_state.haul_orders).length)) {
        return;
    }
    let base_context = null;
    const site_contexts = {};
    let changed = false;
    const slots_before = get_worker_slots();
    tick_workers({
        minutes,
        get_site_context: location => {
            base_context ||= get_context();
            return site_contexts[location.id] ||= get_worksite_context(location, base_context);
        },
        on_event: event => {
            handle_worker_event(event);
            if(event.type === "worked") {
                stewardship_minutes += event.minutes;
            } else {
                changed = true;
            }
        },
        tend_garden: worker => tend_garden_as_worker(worker),
    });
    if(take_haul_hour()) {
        changed = dispatch_carters() || changed;
    }
    if(stewardship_minutes >= 60) {
        const hours = Math.floor(stewardship_minutes / 60);
        stewardship_minutes -= hours * 60;
        //a sum of per-minute gains: uncapped
        add_xp_to_skill({skill: skills["Stewardship"], xp_to_add: hours, cap_gained_xp: false});
        grant_worker_achievements();
        if(get_worker_slots() !== slots_before) {
            log_message(`You can now employ ${get_worker_slots()} workers at once`, "workers");
            changed = true;
        }
    }
    const stamp = Math.floor((current_game_time.hour * 60 + current_game_time.minute) / 10);
    if(changed || stamp !== last_workers_redraw_minute) {
        last_workers_redraw_minute = stamp;
        update_displayed_workers();
        refresh_location_worker_menus();
    }
}

/**
 * updates the "Your workers here" menu of the hero's place; when it should appear or go (a worker arrived or left), redraws the place,
 * if nothing is shown on top of it
 */
function refresh_location_worker_menus() {
    if(!current_location) {
        return;
    }
    const should_show = get_stockpile_count(current_location.id) > 0 || count_workers_at(current_location.id) > 0;
    const is_shown = update_displayed_stockpile(current_location);
    if(should_show !== is_shown && current_location.tags.safe_zone && content_stack.length === 0 && !is_in_trade() && !is_sleeping && !is_reading) {
        reload_normal_location();
    }
}

/**
 * @param {String} hall_id 
 * @returns {Boolean} the hero is at that hall and can use it
 */
function can_use_hall(hall_id) {
    return !!current_location && get_location_halls(current_location.id, get_context()).includes(hall_id);
}

/**
 * hires a candidate of the hall the hero is at, on coin terms (the fee now, piecework from the purse) or for a share of their finds
 * (no fee, no piecework)
 * @param {String} hall_id 
 * @param {Number} seed the candidate's
 * @param {String} [terms] "coin" or "share"
 * @returns {Object|null} the new worker
 */
function hire_worker(hall_id, seed, terms = "coin") {
    terms = terms === "share" ? "share" : "coin";
    if(!can_use_hall(hall_id)) {
        return null;
    }
    const candidate = get_hall_candidates(hall_id, get_context()).find(entry => entry.seed === seed);
    if(!candidate) {
        return null;
    }
    if(candidate.hired) {
        log_message(`${candidate.name} was hired already`, "workers");
        return null;
    }
    if(worker_state.hired.length >= get_worker_slots()) {
        log_message(`You can't employ more than ${get_worker_slots()} workers at once`, "workers");
        return null;
    }
    const fee = terms === "coin" ? candidate.fee : 0;
    if(character.money < fee) {
        log_message(`You can't pay ${candidate.name}'s fee of ${format_money(fee)}`, "workers");
        return null;
    }
    character.money -= fee;
    update_displayed_money();
    const worker = create_worker(candidate, terms);
    game_stats.workers_hired = (game_stats.workers_hired || 0) + 1;
    remember_past_hand(candidate.seed);
    let how = terms === "coin" ? `for ${format_money(fee)}` : `for a share of what they find`;
    if(candidate.past_hand && terms === "coin") {
        how = "without a fee: they knew you in another life";
    } else if(candidate.past_hand) {
        how += ": they knew you in another life";
    }
    log_message(`You hired ${worker.name} (${get_skill_display_name(worker.skill_id)} ${worker.level}) ${how}. Send them to work from the journal's "Workers" tab`, "workers");
    grant_worker_achievements();
    update_displayed_workers();
    update_displayed_halls(current_location);
    return worker;
}

/**
 * sends a worker to a gathering activity: they walk there by the fastest open way (the purse pays the tolls and fares)
 * @param {Number} worker_id 
 * @param {String} location_id 
 * @param {String} activity_id 
 * @returns {Boolean} if they were sent
 */
function send_worker(worker_id, location_id, activity_id) {
    const worker = get_worker(worker_id);
    if(!worker) {
        return false;
    }
    const context = get_context();
    const obstacle = get_send_obstacle(worker, location_id, activity_id, context);
    if(obstacle) {
        log_message(`${worker.name} can't be sent there: ${translate(obstacle)}`, "workers");
        return false;
    }
    if(!pathfinder) {
        update_pathing();
    }
    const route = find_plain_route(worker.place, location_id, {locations, context});
    if(!route) {
        log_message(`${worker.name} can't be sent there: ${translate("workers obstacle no way")}`, "workers");
        return false;
    }
    if(route.cost > worker_state.purse) {
        log_message(`${worker.name} can't be sent there: ${translate("workers obstacle toll")} (${format_money(route.cost)})`, "workers");
        return false;
    }
    set_worker_walking(worker, {location_id, activity_id, route});
    if(route.time > 0) {
        log_message(`${worker.name} sets out for the ${get_worker_place_name(location_id)} (${format_working_time(route.time)} away)`, "workers");
    } else {
        log_message(`${worker.name} starts work at the ${get_worker_place_name(location_id)}`, "workers");
    }
    update_displayed_workers();
    refresh_location_worker_menus();
    return true;
}

/**
 * calls a worker back to their hall, where they wait for orders
 * @param {Number} worker_id 
 */
function recall_worker(worker_id) {
    const worker = get_worker(worker_id);
    if(!worker) {
        return false;
    }
    const hall_location = worker_halls[worker.hall].location;
    if(!pathfinder) {
        update_pathing();
    }
    //without an open way (a closed road behind them), they still find theirs home
    const route = find_plain_route(worker.place, hall_location, {locations, context: get_context()}) || {time: 0, cost: 0};
    set_worker_walking(worker, {location_id: hall_location, route: {...route, cost: Math.min(route.cost, worker_state.purse)}});
    log_message(`${worker.name} heads back to ${get_worker_place_name(hall_location)}`, "workers");
    update_displayed_workers();
    refresh_location_worker_menus();
    return true;
}

/**
 * ends a worker's service (the fee isn't given back)
 * @param {Number} worker_id 
 * @param {Object} [param1]
 * @param {Boolean} [param1.skip_confirmation]
 */
function dismiss_hired_worker(worker_id, {skip_confirmation = false} = {}) {
    const worker = get_worker(worker_id);
    if(!worker) {
        return false;
    }
    if(!skip_confirmation && !window.confirm(`Dismiss ${worker.name}? They go home, and their fee isn't given back.`)) {
        return false;
    }
    dismiss_worker(worker_id);
    log_message(`${worker.name} leaves your service`, "workers");
    return_worker_tool(worker);
    update_displayed_workers();
    refresh_location_worker_menus();
    return true;
}

/**
 * leaves coin with the hall the hero is at, for the workers' piecework
 * @param {String} hall_id 
 * @param {Number|String} amount a number, or "all"
 */
function deposit_to_purse(hall_id, amount) {
    if(!can_use_hall(hall_id)) {
        return 0;
    }
    const value = Math.floor(Math.min(character.money, amount === "all" ? character.money : Number(amount) || 0));
    if(value <= 0) {
        return 0;
    }
    character.money -= value;
    worker_state.purse += value;
    update_displayed_money();
    log_message(`You leave ${format_money(value)} in the workers' purse`, "workers");
    update_displayed_workers();
    update_displayed_halls(current_location);
    return value;
}

/**
 * takes coin back from the workers' purse, at a hall
 * @param {String} hall_id 
 * @param {Number|String} amount a number, or "all"
 */
function withdraw_from_purse(hall_id, amount) {
    if(!can_use_hall(hall_id)) {
        return 0;
    }
    const value = Math.floor(Math.min(worker_state.purse, amount === "all" ? worker_state.purse : Number(amount) || 0));
    if(value <= 0) {
        return 0;
    }
    worker_state.purse -= value;
    character.money += value; //not earned: no Greed xp
    update_displayed_money();
    log_message(`You take ${format_money(value)} back from the workers' purse`, "workers");
    update_displayed_workers();
    update_displayed_halls(current_location);
    return value;
}

/**
 * moves the stockpile of the site the hero is at into the inventory
 * @returns {Number} units collected
 */
function collect_stockpile() {
    const location_id = current_location?.id;
    if(!location_id || !get_stockpile_count(location_id)) {
        return 0;
    }
    const items = take_stockpile(location_id);
    const count = items.reduce((sum, item) => sum + item.count, 0);
    character.addToInventory(items);
    update_displayed_character_inventory();
    log_message(`You collect what your workers gathered here (${count})`, "workers");
    refresh_location_worker_menus();
    update_displayed_workers();
    return count;
}

function progress_time({value = 0, source}) {
    update_timer(value);

    update_effect_durations({time_in_minutes: value, is_sleep: is_sleeping, is_travel: source==="travel"});
}

/**
 * 
 * @param {Object} param0
 * @param {String} param0.source skipped -> assume it's normal game ticks
 */
function update_effect_durations({time_in_minutes = 1, is_travel}) {
    let were_stats_updated = false;
    Object.keys(active_effects).forEach(key => {
        if(!is_travel || is_travel && active_effects[key].affected_by_travel) {

            if(time_in_minutes == 1 && is_sleeping && active_effects[key].tags.debuff) {
                time_in_minutes = config.time_speedup_when_sleeping;
            }

            active_effects[key].duration-= time_in_minutes;
            if(active_effects[key].duration <= 0) {
                //duration ended - remove effect
                delete active_effects[key];
                character.addActiveEffectBonus(active_effects);
                character.updateStatsAndDisplay();
                were_stats_updated = true; //only for use later, as skipping update in here would be bad
            }
        }
    });

    return were_stats_updated;
}

/**
 * saves the game and makes a backup in regular intervals (irl time, independent from tickrate); called every tick
 */
function autosave() {
    if(is_on_dev()) {
        save_to_localStorage({key: dev_save_key});
    } else {
        save_to_localStorage({key: save_key});
    }
}

/**
 * reloads the page on purpose (a regression, an import, a reset...): the save on hiding the page must not undo what was just written
 */
function reload_page() {
    is_page_reloading = true;
    window.location.reload();
}

/**
 * saves when the page is hidden or closed, so that closing the game, or a phone freezing it in the background, loses nothing
 * (docs/qol.md, U1); not before the game started, nor while a regression or a deliberate reload is under way
 */
function save_on_hide() {
    if(!has_game_started || is_regression_under_way || is_page_reloading) {
        return;
    }
    try {
        autosave();
        save_counter = 0;
    } catch(error) {
        console.error("Could not save on hiding the page", error);
    }
}

document.addEventListener("visibilitychange", () => {
    if(document.visibilityState === "hidden") {
        save_on_hide();
    }
});
window.addEventListener("pagehide", save_on_hide);

function tick_autosaves() {
    save_counter += 1;
    if(save_counter >= save_period*tickrate) {
        save_counter = 0;
        autosave();
        console.log("Auto-saved the game!");
    } //save in regular intervals, irl time independent from tickrate

    backup_counter += 1;
    if(backup_counter >= backup_period*tickrate) {
        backup_counter = 0;
        let saved_at;
        if(is_on_dev()) {
            saved_at = save_to_localStorage({key: dev_backup_key});
        } else {
            saved_at = save_to_localStorage({key: backup_key});
        }

        if(saved_at) {
            update_backup_load_button(saved_at);
        }
        console.log("Created an automatic backup!");
    }
}

function update() {
    setTimeout(() => {
        end_date = Date.now();
        //basically when previous tick ends, used for timer smoothing

        time_variance_accumulator += ((end_date - start_date) - 1000/tickrate);
        //duration of previous tick, minus time it was supposed to take
        //important to keep it between setting end_date and start_date, so they are 2 completely separate values

        start_date = Date.now();
        /*
        basically when current tick starts
        so before this assignment, start_date is when previous tick started
        and end_date is when previous_tick ended
        */

        if(regression_state.is_in_limbo) {
            //the world waits for the hero in the limbo: no game time passes and nothing happens there, but the game is still saved
            tick_autosaves();
            game_stats.total_playtime += 1/tickrate;
            update();
            return;
        }

        let were_stats_updated = false;
        const prev_day = current_game_time.day;
        update_timer();
        check_world_events();
        check_tide_turn();
        check_time_gates();
        check_stat_gates();
        check_gale_throw();

        check_item_count_rewards();
        check_reputation_tiers();
        tick_rented_beds();
        if(current_location?.tags.safe_zone && passage_origins.has(current_location.id)) {
            update_displayed_passage_departures();
        }

        if(start_date - last_rewarded_export > config.time_between_export_rewards) {
            document.getElementById("save_to_file_button").classList.add("export_button_with_reward");
        } else {
            document.getElementById("save_to_file_button").classList.remove("export_button_with_reward");
        }

        update_export_button_tooltip(start_date - last_rewarded_export, config.time_between_export_rewards);

        const curr_day = current_game_time.day;
        if(curr_day > prev_day) {
            recover_item_prices(config.trade_price_recovery_flat, config.trade_price_recovery_ratio);
            trickle_market_saturations(config.market_saturation_trickle_rate);
            if(is_in_trade()) {
                //update displayed prices due to recovery
                update_displayed_character_inventory({is_trade: true});
                update_displayed_trader_inventory();
            }
        }

        //update effect durations and displays;
        were_stats_updated = were_stats_updated || update_effect_durations({time_in_minutes: 1});
        update_displayed_effect_durations();
        update_displayed_effects();

        const new_temperature = get_current_temperature_smoothed();

        if(!current_location.is_under_roof) {
            //not under roof, background animations can happen
            if(is_raining()) {
                if(rain_counter >= time_until_wet) {
                //been in rain long enough, add wet even if present
                    add_active_effect("Wet",30);
                } else {
                    //haven't been in rain long enough, increase the counter

                    if(new_temperature < 0)
                        //snowing, doesn't soak the player as much the rain
                        rain_counter += 0.25
                    else 
                        rain_counter++;
                }

                if(!was_raining && game_options.do_background_animations) {

                    window.removeEventListener("resize", start_stars_animation);

                    if(new_temperature >= 0) {
                        window.addEventListener("resize", start_rain_animation);
                        window.removeEventListener("resize", start_snow_animation);
                        start_rain_animation();
                    } else {
                        window.addEventListener("resize", start_snow_animation);
                        window.removeEventListener("resize", start_rain_animation);
                        start_snow_animation();
                    }
                }

                was_raining = true && game_options.do_background_animations;
            } else {
                //not raining

                if(rain_counter > 0) {
                    //not in rain -> reduce rain counter
                    rain_counter--;
                }
                was_raining = false;

                //not in rain -> sky visible
                if(!was_starry && is_night()) {

                    if(game_options.do_background_animations) {
                        window.addEventListener("resize", start_stars_animation);
                        window.removeEventListener("resize", start_snow_animation);
                        window.removeEventListener("resize", start_rain_animation);
                        start_stars_animation();
                    }
                    was_starry = true && game_options.do_background_animations;
                } else if(was_starry && !is_night()) {
                    stop_background_animation();
                    window.removeEventListener("resize", start_stars_animation);
                }
            }

            if(game_options.change_background_color) {
                set_light_based_background_color(true);
            }
            
        } else {
            //under roof
            if(was_raining || was_starry) {
                //was animation - stop doing that
                stop_background_animation();
                window.removeEventListener("resize", start_stars_animation);
                window.removeEventListener("resize", start_snow_animation);
                window.removeEventListener("resize", start_rain_animation);
            }
            was_raining = false;
            was_starry = false;
            if(game_options.change_background_color) {
                set_light_based_background_color(false);
            }
        }

        //temperature changed => update stats if needed, update display
        if(current_temperature !== new_temperature) {
            if(!were_stats_updated) {
                character.updateStatsAndDisplay();
            }

            update_displayed_temperature();
        }
        
        current_temperature = new_temperature;

        //some types weigh on the hero only at times (LocationType's is_active: scorching while it's hot, W7; submerged without water breathing,
        //W8): when that changes, the stats and the types are redrawn
        const active_types = get_active_types_key(current_location);
        if(active_types !== was_active_types) {
            was_active_types = active_types;
            character.updateStatsAndDisplay();
            update_displayed_location_types(current_location);
        }

        //add cold status if applicable (not while sleeping by a hearth, properties.js)
        let was_effect_added = false;
        const is_kept_warm = is_sleeping && get_property_upgrade_effects(current_location.id).warm_sleep;
        for(let i = cold_status_temperatures.length - 1; i >= 0; i--) {
            if(!is_kept_warm && current_temperature + character.getColdTolerance() <= cold_status_temperatures[i]) {
                if((active_effects["Wet"] && cold_status_counters[i] >= time_until_cold_when_wet) || (cold_status_counters[i] >= time_until_cold)) {
                    if(was_effect_added) {
                        continue;
                    }
                    add_active_effect(cold_status_effects[i],60);
                } else {
                    cold_status_counters[i]++;
                }

                add_xp_to_skill({skill: skills["Cold resistance"], xp_to_add: 0.2});
            } else {
                if(cold_status_counters[i] > 0) {
                    cold_status_counters[i]--;
                }
            }
        }

        if("parent_location" in current_location){ //if it's a combat zone

            //use consumables if their longest effect ran out
            //remove them from list if there are no more in inventory
            Object.keys(favourite_consumables).forEach(item_id => {
                const inv_key = item_templates[item_id].getInventoryKey();
                if(!character.getItems()[inv_key]) {
                    //if out of item, remove it from auto-consume
                    remove_consumable_from_favourites(item_id);
                    return;
                }

                const effects = item_templates[item_id].effects.sort((a,b) => {
                    if(game_options.auto_use_when_longest_runs_out) {
                        return b.duration-a.duration;
                    } else {
                        return a.duration-b.duration;
                    }
                });

                //if effect not active, use item and return
                if(!active_effects[effects[0].effect]) {
                    use_item(inv_key);
                    //use will call 'remove item' which will call 'remove consumable from favs', so nothing more to do here
                    return;
                }
            });


            //go through location's types, check if any of them apply active effects, if so then add them
            for(let i = 0; i < current_location.types.length; i++) {
                const effect_key = current_location.types[i].type;
                const stage = current_location.types[i].stage;
                if(location_types[effect_key].stages[stage].applied_effects) {
                    for(let j = 0; j < location_types[effect_key].stages[stage].applied_effects.length; j++) {
                        add_active_effect(location_types[effect_key].stages[stage].applied_effects[j].effect, location_types[effect_key].stages[stage].applied_effects[j].duration);
                    }
                }
            }

            add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
        } else { //everything other than combat
            if(is_sleeping) {
                const home_effects = get_property_upgrade_effects(current_location.id);
                do_sleeping(home_effects.sleep_multiplier);
                add_xp_to_skill({skill: skills["Sleeping"], xp_to_add: (current_location.housing?.sleeping_xp_per_tick || 0) * home_effects.sleep_multiplier});
                if(add_sleep_time(config.time_speedup_when_sleeping, home_effects.wound_healing_minutes ?? undefined)) {
                    log_message("After a full night of sleep, your wounds have healed", "activity_unlocked");
                    update_displayed_souls();
                }
            }
            else {
                if(is_resting) {
                    do_resting();
                }
                if(is_reading) {
                    do_reading();
                }
            } 

            check_stance_weapon();
            if(selected_stance.id !== current_stance.id) {
                change_stance({stance_id: selected_stance.id});
            }

            if(current_activity) { //in activity

                //if effects: add them
                if(current_activity.applied_effects) {
                    for(let i = 0; i < current_activity.applied_effects.length; i++) {
                        add_active_effect(current_activity.applied_effects[i].effect, current_activity.applied_effects[i].duration);
                    }
                }

                if(activities[current_activity.activity_name].type === "TRAINING") {
                    add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.5});
                } else {
                    add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
                }

                //ticks are varied for gathering activities, 1 second for most other activities
                current_activity.gathering_time += 1;

                if(activities[current_activity.activity_name].type === "GATHERING") {
                    //habit skill: each minute spent gathering
                    add_xp_to_skill({skill: skills["Patience"], xp_to_add: 1});
                }

                if(activities[current_activity.activity_name].tags?.exploring) {
                    explore_tick();
                }

                if(!current_activity.xp_given_per_working_period) {
                    add_xp_to_activity_skills();
                }

                if(current_activity.gathering_time >= current_activity.gathering_time_needed) { 
                    const {gathering_time_needed, gained_resources, quality_range} = current_activity.getActivityEfficiency();
                    const items = [];

                    //add xp
                    if(current_activity.xp_given_per_working_period) {
                        add_xp_to_activity_skills();
                    }

                    //add resource drops (if defined)
                    if (gained_resources) {
                        for(let resource of gained_resources) {
                            if(resource.conditions && !process_conditions(resource.conditions, get_context())) {
                                //resource only available at specific times (e.g. at full moon)
                                continue;
                            }
                            if(Math.random() > (1-resource.chance)) {
                                const count = random_range(resource.count[0], resource.count[1]);
                                const quality = quality_range ? Math.round(random_range(quality_range[0], quality_range[1]) / 4) * 4 : null;

                                items.push({item_id: resource.name, quality: quality, count: count});


                                game_stats.gathered_materials[resource.name] = (game_stats.gathered_materials[resource.name] || 0) + count;
                                current_activity.gathered_materials[resource.name] = (current_activity.gathered_materials[resource.name] || 0) + count;
                                report_game_event("gather", {amount: count, item_id: resource.name});
                            }
                        }

                        if(items.length > 0) {
                            process_current_loot({loot_list: items});
                            character.addToInventory(items);
                        }

                        update_gathering_tooltip(current_activity);
                    }

                    //if job: payment
                    if (activities[current_activity.activity_name].type === "JOB") {
                        current_activity.earnings += current_activity.get_payment();
                    }

                    current_activity.gathering_time = 0;
                    current_activity.gathering_time_needed = gathering_time_needed;
                }

                update_displayed_ongoing_activity(current_activity);

                if(!can_work(current_activity)) {
                    end_activity();
                }
                
            } else {
                //no current activity

                add_xp_to_skill({skill: skills["Breathing"], xp_to_add: 0.1});
                const divs = document.getElementsByClassName("activity_div");
                //go through all displayed activities, if they are of proper type check if they are available and if there's a change, modify their display
                for(let i = 0; i < divs.length; i++) {
                    const activity = current_location.activities[divs[i].getAttribute("data-activity")];

                    if(activities[activity.activity_name].type === "JOB" || activities[activity.activity_name].type === "TRAINING") {
                        if(can_work(activity)) {
                            divs[i].classList.remove("activity_unavailable");
                            divs[i].classList.add("start_activity");
                            divs[i].setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");
                        } else {
                            divs[i].classList.remove("start_activity");
                            divs[i].classList.add("activity_unavailable");
                        }
                        
                    }
                }
            }

            let sounds = current_location.getBackgroundNoises();
            if(sounds.length > 0){
                if(Math.random() < 1/600) {
                    log_message(`"${sounds[Math.floor(Math.random()*sounds.length)]}"`, "background");
                }
            }
            if (current_activity && Math.random() < 1/100) {
                sounds = activities[current_activity.activity_name].getBackgroundNoises();
                if(sounds.length > 0){
                    log_message(`"${sounds[Math.floor(Math.random()*sounds.length)]}"`, "background");
                }
            }
        }

        let health_to_add = 0;
        let health_to_subtract = 0
        //health regen
        if(full_stats.health_regeneration_flat) {
            health_to_add += full_stats.health_regeneration_flat;
        }
        if(full_stats.health_regeneration_percent) {
            health_to_add += full_stats.max_health * full_stats.health_regeneration_percent/100;
        }
        //health loss
        if(full_stats.health_loss_flat) {
            health_to_subtract -= full_stats.health_loss_flat;
        }
        if(full_stats.health_loss_percent) {
            //below 0 is a loss, like health_loss_flat (as the stats' tooltip and getHealthLossTotal() read it)
            health_to_subtract -= full_stats.max_health * full_stats.health_loss_percent/100;
        }

        update_health({ammount_to_restore: health_to_add, ammount_to_loose: health_to_subtract});

        //stamina regen
        if(full_stats.stamina_regeneration_flat) {
            full_stats.stamina += full_stats.stamina_regeneration_flat;
        }
        if(full_stats.stamina_regeneration_percent) {
            full_stats.stamina += full_stats.max_stamina * full_stats.stamina_regeneration_percent/100;
        }
        //mana regen (magic.js): more while meditating or sleeping, none before the awakening
        if(is_awakened()) {
            const mana_before = full_stats.mana;
            full_stats.mana = Math.max(0, Math.min(full_stats.max_mana, full_stats.mana + get_mana_regeneration({
                is_meditating: current_activity?.activity_name === "meditating",
                is_sleeping,
                location_id: current_location?.id,
            })));
            if(full_stats.mana !== mana_before) {
                update_displayed_mana();
            }
            //a once-a-day spell (Close wound): the tab is redrawn when its wait ends, otherwise only the countdown changes
            if(tick_spell_recasts(1).length) {
                update_displayed_spells();
            } else if(Object.keys(magic_state.recasts).length) {
                update_displayed_spell_recasts();
            }
            keep_up_spells();
        }

        if(full_stats.stamina > full_stats.max_stamina) {
            full_stats.stamina = full_stats.max_stamina
        } else if(full_stats.stamina < 0) {
            full_stats.stamina = 0;
        }

        if(full_stats.stamina_regeneration_flat || full_stats.stamina_regeneration_percent) {
            update_displayed_stamina();
        }
        
        tick_autosaves();

        if(!is_sleeping && current_location && current_location.light_level === "normal" && is_night_at(current_location)) {
            add_xp_to_skill({skill: skills["Night vision"], xp_to_add: 1});
        }

        //add xp to proper skills based on location types
        if(current_location) {
            const skills = current_location.gained_skills;
            let leveled = false;
            for(let i = 0; i < skills?.length; i++) {
                //a type that weighs only at times (W7: scorching, while it's hot) trains its skill only then
                if(skills[i].type && !is_location_type_active(skills[i].type)) {
                    continue;
                }
                leveled = add_xp_to_skill({skill: current_location.gained_skills[i].skill, xp_to_add: current_location.gained_skills[i].xp}) || leveled;
            }
            if(leveled){
                update_displayed_location_types(current_location);
            }
        }

        //limiting maximum adjustment, to avoid any absurd results;
        if(time_variance_accumulator <= 100/tickrate && time_variance_accumulator >= -100/tickrate) {
            time_adjustment = time_variance_accumulator;
        }
        else {
            if(time_variance_accumulator > 100/tickrate) {
                time_adjustment = 100/tickrate;
            }
            else {
                if(time_variance_accumulator < -100/tickrate) {
                    time_adjustment = -100/tickrate;
                }
            }
        }

        game_stats.total_playtime += 1/tickrate;
        update();
    }, 1000/tickrate - time_adjustment);
    //uses time_adjustment based on time_variance_accumulator for more precise overall stabilization
    //(instead of only stabilizing relative to previous tick, it stabilizes relative to sum of deviations)
    //probably completely unnecessary lol, but hey, it sounds cool
}

function run() {
    if(typeof current_location === "undefined") {
        change_location({location_id: "Village", skip_travel_time: true});
    } 

    if(current_location.tags.combat_zone) {
        start_combat();
    }
    
    update_displayed_health();
    if(config.do_hero_creation) {
        fill_character_bio();
    }
    update_displayed_character_title();
    update_displayed_souls();
    if(!regression_state.loop_start) {
        //a new game, or a save from before the loop history: the current loop is counted from now on
        regression_state.loop_start = {playtime: game_stats.total_playtime, kills: game_stats.total_kills};
    }
    if(!regression_state.loop_start.skill_levels) {
        //and the same for the skill levels, which saves from before resonance don't have
        regression_state.loop_start.skill_levels = get_skill_levels_by_category();
    }
    catch_up_memories();
    catch_up_finished_textlines();
    catch_up_global_activities();
    catch_up_mages_exam_unlocks();
    if(open_milestones({skip_message: true}).length && pathfinder && current_location) { //saves from before the milestones (docs/world.md, W3)
        update_pathing();
    }
    open_dungeon_landing_camp({skip_message: true}); //a landing remembered from an earlier life (docs/world.md, W4)
    update_bestiary_unknown_entries(); //creatures of the unlocked zones never killed show as "???" (docs/bestiary.md, B2)
    update_displayed_guilds();
    update_displayed_mana();
    update_displayed_spells();
    grant_regression_achievements();
    grant_bestiary_achievements();
    grant_worker_achievements(); //hired workers (docs/workers.md, H4)
    check_charted_progress(); //exploration (docs/world.md, W2): for discoveries charted before their region's memory or the achievement existed
    if(regression_state.is_in_limbo) {
        open_limbo();
    }
        
    has_game_started = true;
    start_date = Date.now();
    update();

    if(game_options.change_background_color) {
        set_light_based_background_color(!current_location.is_under_roof);
    }
}

window.equip_item = character_equip_item;
window.turn_hourglass = turn_hourglass;
window.buy_soul_upgrade = buy_soul_upgrade;
window.leave_limbo = leave_limbo;
window.change_wake_destination = change_wake_destination;
window.choose_wake_origin = choose_wake_origin;
window.release_limbo_anchor = release_limbo_anchor;
window.imprint_item = imprint_item;
window.resonate_with_past_life = resonate_with_past_life;
window.socket_gem = socket_gem;
window.begin_reforge = begin_reforge;
window.finish_reforge = finish_reforge;
window.fuse_gems = fuse_gems;
window.buy_property_upgrade = buy_property_upgrade;
window.plant_seed = plant_seed;
window.harvest_garden_plot = harvest_garden_plot;
window.hire_worker = hire_worker;
window.send_worker = send_worker;
window.recall_worker = recall_worker;
window.dismiss_hired_worker = dismiss_hired_worker;
window.deposit_to_purse = deposit_to_purse;
window.withdraw_from_purse = withdraw_from_purse;
window.collect_stockpile = collect_stockpile;
window.give_tool_to_worker = give_tool_to_worker;
window.take_tool_from_worker = take_tool_from_worker;
window.send_worker_to_garden = send_worker_to_garden;
window.set_haul_order = set_haul_order;
window.dig_up_garden_plot = dig_up_garden_plot;
window.salvage_item = salvage_item;
window.toggle_loop_challenge = toggle_loop_challenge;
window.reroll_loop_omen = reroll_loop_omen;
window.can_trade = can_trade;
window.set_anchor_here = set_anchor_here;
window.release_current_anchor = release_current_anchor;
window.buy_property = buy_property;
window.rent_bed = rent_bed;
window.take_passage = take_passage;
window.attune_to_waystone = attune_to_waystone;
window.waystep = waystep;
window.descend_dungeon = descend_dungeon;
window.toggle_dungeon_auto_descend = toggle_dungeon_auto_descend;
window.update_displayed_atlas = update_displayed_atlas;
window.update_displayed_workers = update_displayed_workers;
window.take_contract = take_contract;
window.cast_spell = cast_spell;
window.set_spell_loadout_slot = set_spell_loadout_slot;
window.toggle_spell_keep_up = toggle_spell_keep_up;
window.refuse_commission = refuse_commission;
window.abandon_contract = abandon_contract;
window.hand_in_contract = hand_in_contract;
window.unequip_item = character_unequip_item;

window.change_location = change_location;
window.reload_normal_location = reload_normal_location;
window.handleLocationIconClick = handle_location_icon_click;
window.remove_location_from_favourites = remove_location_from_favourites;

window.start_dialogue = start_dialogue;
window.end_dialogue = end_dialogue;
window.start_textline = start_textline;

window.remove_fast_travel_choice = remove_fast_travel_choice;

window.start_activity = start_activity;
window.end_activity = end_activity;

window.start_game_action = start_game_action;
window.end_game_action = end_game_action;

window.start_sleeping = start_sleeping;
window.end_sleeping = end_sleeping;

window.start_reading = start_reading;
window.end_reading = end_reading;

window.start_trade = start_trade;
window.exit_trade = exit_trade;
window.add_to_buying_list = add_to_buying_list;
window.remove_from_buying_list = remove_from_buying_list;
window.add_to_selling_list = add_to_selling_list;
window.remove_from_selling_list = remove_from_selling_list;
window.cancel_trade = cancel_trade;
window.accept_trade = accept_trade;
window.is_in_trade = is_in_trade;
window.update_displayed_total_price = update_displayed_total_price;

window.open_storage = open_storage;
window.exit_storage = close_storage;
window.move_item_to_storage = move_item_to_storage;
window.remove_item_from_storage = remove_item_from_storage;
window.is_storage_open = is_storage_open;

window.format_money = format_money;
window.get_character_money = character.getOwnedMoney.bind(character);

window.use_item = use_item;
window.change_consumable_favourite_status = change_consumable_favourite_status;
window.change_item_favourite_status = change_item_favourite_status;
window.update_fav_display = update_fav_display;

window.select_character_title = select_character_title;

window.sort_displayed_inventory = sort_displayed_inventory;
window.update_displayed_character_inventory = update_displayed_character_inventory;
window.update_displayed_trader_inventory = update_displayed_trader_inventory;
window.update_displayed_storage_inventory = update_displayed_storage_inventory;

window.sort_displayed_skills = sort_displayed_skills;

window.change_stance = change_stance;
window.fav_stance = fav_stance;

window.openCraftingWindow = open_crafting_window;
window.closeCraftingWindow = close_crafting_window;
window.switchCraftingRecipesPage = switch_crafting_recipes_page;
window.switchCraftingRecipesSubpage = switch_crafting_recipes_subpage;
window.useRecipe = use_recipe;
window.updateDisplayedComponentChoice = update_displayed_component_choice;
window.updateDisplayedMaterialChoice = update_displayed_material_choice;
window.updateRecipeTooltip = update_recipe_tooltip;

window.remove_from_content_stack = remove_from_content_stack;

window.option_uniform_textsize = option_uniform_textsize;
window.option_bed_return = option_bed_return;
window.option_hardcore_regression = option_hardcore_regression;
window.option_combat_autoswitch = option_combat_autoswitch;
window.option_remember_filters = option_remember_filters;
window.option_use_uncivilised_temperature_scale = option_use_uncivilised_temperature_scale;
window.option_do_background_animations = option_do_background_animations;
window.option_change_background_color = option_change_background_color;
window.option_skip_play_button = option_skip_play_button;
window.option_mofu_mofu_mode = option_mofu_mofu_mode;
window.option_do_enemy_onhit_animations = option_do_enemy_onhit_animations;
window.option_expo_threshold = option_expo_threshold;
window.option_hide_max_level_skills = option_hide_max_level_skills;
window.option_use_text_outlines_for_tooltips = option_use_text_outlines_for_tooltips;
window.option_use_text_outlines_for_bars = option_use_text_outlines_for_bars;
window.option_do_dynamic_loot_message = option_do_dynamic_loot_message;

window.change_completed_quest_visibility = change_completed_quest_visibility;

window.getDate = get_date;

window.isOnDev = is_on_dev;

window.saveProgress = save_progress;
window.save_to_file = save_to_file;
window.load_progress = load_from_file;
window.loadBackup = load_backup;
window.importOtherReleaseSave = load_other_release_save;
window.hardReset = hard_reset;
window.get_game_version = get_game_version;

window.process_hovered_notificationable = process_hovered_notificationable;

window.run = run;

//Verify_Game_Objects();

//speed multiplier for dev mode, not saved
let game_speed = 1;

function set_game_speed(multiplier) {
    const allowed = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
    //tickrate later divides some 
    if(!allowed.includes(multiplier)) {
        console.error(`Speed must be one of ${allowed.join(", ")}.`);
        return game_speed;
    }
    if(multiplier >= 200) {
        console.warn('Too high game speed might cause issues, as well as make combat behave a lot differently than it would normally.');
    }
    game_speed = multiplier;
    //tickrate from config, so function sets speed relative to it and not to previous speed
    tickrate = config.tickrate * game_speed;

    //an action already running holds its own interval, which has to be re-armed to be affected by speed change
    rearm_game_action_interval();
    return game_speed;
}

/**
 * @returns {Array} [{name, rank, health, attack, defense, farmable}] the bestiary's creatures (guardians left out) for build_bestiary_report():
 *                  attack × attack_count, defense as blows see it (with a shell), farmable if a combat zone other than a story fight spawns it
 *                  whatever the conditions
 */
function get_bestiary_report_creatures() {
    const farmable = new Set(Object.values(locations).filter(location => location.tags?.combat_zone && !location.is_challenge)
                                                     .flatMap(location => location.get_farmable_enemy_ids?.() || []));
    return Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary && !enemy.tags.guardian).map(enemy => ({
        name: enemy.name,
        rank: enemy.rank,
        health: enemy.stats.health,
        attack: enemy.stats.attack * (enemy.stats.attack_count || 1),
        defense: enemy.stats.defense * ((enemy.traits || []).includes("shell") ? enemy_traits.shell.defense_multiplier : 1),
        farmable: farmable.has(enemy.name),
    }));
}

/**
 * @description the data of the workers' balance model (worker_balance.js, worker_balance_report() in the dev console): the gathering
 *              activities workers can be sent to, the base values of what they give, the loot of a kill at each class's frontier (the
 *              median of the farmable creatures' expected loot) and the market's saturation
 * @returns {Object}
 */
function get_worker_balance_data() {
    const values = {};
    const activities_data = [];
    Object.values(locations).forEach(location => {
        Object.keys(location.activities || {}).forEach(activity_id => {
            const location_activity = location.activities[activity_id];
            const activity = activities[location_activity.activity_name];
            if(activity?.type !== "GATHERING" || !location_activity.gained_resources || location_activity.workers === false) {
                return;
            }
            const gathering = location_activity.gained_resources;
            activities_data.push({
                location: location.id,
                region: get_location_region_id(location),
                id: activity_id,
                skill: activity.base_skills_names[0],
                time_period: gathering.time_period,
                skill_required: gathering.skill_required || [0, 1],
                resources: gathering.resources.map(resource => {
                    values[resource.name] ??= item_templates[resource.name]?.value || 0;
                    return {name: resource.name, chance: resource.chance, ammount: resource.ammount, workers: resource.workers,
                            material_type: item_templates[resource.name]?.material_type || null};
                }),
            });
        });
    });

    const zone_enemies = new Set();
    Object.values(locations).forEach(location => (location.get_farmable_enemy_ids?.() || []).forEach(enemy_id => zone_enemies.add(enemy_id)));
    const loot_by_class = {};
    Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary && zone_enemies.has(enemy.name) && !enemy.tags.guardian).forEach(enemy => {
        const loot = (enemy.loot_list || []).reduce((sum, drop) => {
            const count = drop.count ? (drop.count.min + drop.count.max) / 2 : 1;
            return sum + drop.chance * count * (item_templates[drop.item_name]?.value || 0);
        }, 0);
        const class_id = get_monster_class(enemy.rank).id;
        (loot_by_class[class_id] ||= []).push(loot);
    });
    const income_per_kill = {};
    Object.keys(loot_by_class).forEach(class_id => {
        const list = loot_by_class[class_id].sort((a, b) => a - b);
        income_per_kill[class_id] = list[Math.floor(list.length / 2)];
    });

    return {
        activities: activities_data,
        //the halls (H4): natives work their own region faster
        halls: Object.values(worker_halls).map(hall => ({id: hall.id, region: hall.region, grades: hall.grades, skills: hall.skills, natives: hall.natives})),
        values,
        income_per_kill,
        saturation: {param: Math.round(capped_at / 9), trickle: config.market_saturation_trickle_rate, flat: config.trade_price_recovery_flat},
        config: {
            worker_grades: config.worker_grades, worker_grade_levels: config.worker_grade_levels, worker_hiring_fees: config.worker_hiring_fees,
            worker_time_multiplier: config.worker_time_multiplier, worker_shift: config.worker_shift, worker_piece_share: config.worker_piece_share,
            worker_grade_potentials: config.worker_grade_potentials, worker_level_minutes: config.worker_level_minutes,
            worker_level_growth: config.worker_level_growth, worker_kind_share: config.worker_kind_share, worker_max_level: config.worker_max_level,
            worker_native_time_multiplier: config.worker_native_time_multiplier,
        },
    };
}

/**
 * @description the data of the combat balance model (combat_balance.js, magic_balance_report() in the dev console): the farmable enemies of the
 *              combat zones, the average sword, wand and staff of each tier, the skills' stat milestones and coefficients, the base stats,
 *              the awakening, the spells and the healing consumables
 * @returns {Object}
 */
function get_combat_balance_data() {
    const zone_enemies = new Set();
    Object.values(locations).forEach(location => {
        //what can be farmed: the creatures that only come out at times (the unicorn of full moon nights) are left out
        (location.get_farmable_enemy_ids?.() || []).forEach(enemy_id => zone_enemies.add(enemy_id));
    });
    const enemies = Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary && zone_enemies.has(enemy.name)).map(enemy => ({
        name: enemy.name,
        class_index: get_monster_class(enemy.rank).index,
        health: enemy.stats.health,
        defense: enemy.stats.defense,
        own_magic_resistance: enemy.has_own_magic_resistance ? enemy.stats.magic_resistance : null,
        attack: enemy.stats.attack,
        attack_speed: enemy.stats.attack_speed,
        traits: [...(enemy.traits || [])], //shell, regenerates, rises again (enemy_traits.js) change the fight in the model
        guardian: !!enemy.tags.guardian,
        weaknesses: get_enemy_weaknesses(enemy), //{damage kind: "weak" | "resists"} (enemy_weaknesses.js, B7)
        family: enemy.family, //for the banes of the affix model (affix_balance.js)
    }));

    //the average of every head of that type and tier on every handle of that type and tier, at 100% quality
    const average_weapon = (head_type, handle_type, tier) => {
        const heads = Object.values(item_templates).filter(item => item.component_type === head_type && item.component_tier === tier);
        const handles = Object.values(item_templates).filter(item => item.component_type === handle_type && item.component_tier === tier);
        let attack = 0, attack_speed = 0, mana_efficiency = 0, focus_power = 0, count = 0;
        heads.forEach(head => handles.forEach(handle => {
            const weapon = new Weapon({components: {head: head.id, handle: handle.id}, quality: 100});
            attack += weapon.getAttack();
            attack_speed += weapon.getStats().attack_speed?.multiplier || 1;
            mana_efficiency += weapon.getStats().mana_efficiency?.multiplier || 1;
            focus_power += weapon.getFocusPower();
            count++;
        }));
        return count ? {attack: attack / count, attack_speed: attack_speed / count, mana_efficiency: mana_efficiency / count, focus_power: focus_power / count} : null;
    };
    const weapons = monster_classes.map((monster_class, index) => ({
        sword: average_weapon("long blade", "short handle", index + 1),
        wand: average_weapon("focus", "short handle", index + 1),
        staff: average_weapon("focus", "long handle", index + 1),
    }));

    const skill_data = {};
    Object.keys(skills).forEach(skill_id => {
        const milestones = {};
        Object.keys(skills[skill_id].milestones || {}).forEach(level => {
            if(skills[skill_id].milestones[level].stats) {
                milestones[level] = skills[skill_id].milestones[level].stats;
            }
        });
        skill_data[skill_id] = {max_level: skills[skill_id].max_level, max_level_coefficient: skills[skill_id].max_level_coefficient, milestones};
    });

    //the milestone that teaches a spell, if one does: {skill, level}
    const spell_milestones = {};
    Object.keys(skills).forEach(skill_id => {
        Object.keys(skills[skill_id].milestones || {}).forEach(level => {
            (skills[skill_id].milestones[level].unlocks?.spells || []).forEach(spell_id => {
                spell_milestones[spell_id] = {skill: skill_id, level: Number(level)};
            });
        });
    });
    const spell_data = {};
    Object.keys(spells).forEach(spell_id => {
        const spell = spells[spell_id];
        spell_data[spell_id] = {school: spell.school, mana_cost: spell.mana_cost, cooldown: spell.cooldown, damage_power: spell.damage?.power || 0,
                                target_count: spell.damage?.target_count || 1, all_targets: !!spell.damage?.all_targets,
                                ignores_resistance: !!spell.damage?.ignores_resistance, heal_power: spell.heal?.power || 0, element: spell.element,
                                brand: spell.brand ? {power: spell.brand.power, mana_per_hit: spell.brand.mana_per_hit} : null,
                                learned_at: spell_milestones[spell_id] || null};
    });

    const healing = {};
    Object.keys(effect_templates).forEach(effect_id => {
        const stats = effect_templates[effect_id].effects?.stats || {};
        if(stats.health_regeneration_flat || stats.health_regeneration_percent) {
            healing[effect_id] = {flat: stats.health_regeneration_flat?.flat || 0, percent: stats.health_regeneration_percent?.flat || 0};
        }
    });

    return {
        classes: monster_classes.map(monster_class => monster_class.id),
        enemies,
        weapons,
        skills: skill_data,
        stat_multipliers: skill_stat_multipliers,
        base_stats: {...character.getBaseStats()},
        //an awakened hero's levels give magic (magic.js get_level_magic()), and a flat regeneration on top of the share of max mana
        awakening: {magic: config.awakened_magic, level_magic: true, max_mana: config.awakened_max_mana,
                    mana_regeneration_percent: config.mana_regen_percent, mana_regeneration_flat: config.awakened_mana_regen},
        heal_cast_threshold: config.heal_cast_threshold,
        enemy_magic_resistance_share: config.enemy_magic_resistance_share,
        meditation_mana_regen_per_level: config.meditation_mana_regen_per_level,
        unfocused_spell_power_share: config.unfocused_spell_power_share,
        focus_affinity_bonus: config.focus_affinity_bonus,
        spells: spell_data,
        healing,
        damage_kinds: Object.keys(damage_kinds),
        weakness_multipliers: {weak: config.weakness_damage_multiplier, resists: config.resistance_damage_multiplier},
    };
}

/**
 * @description the data of the affix balance model (affix_balance.js, affix_balance_report() in the dev console): the combat model's, the
 * mean defense of the armour parts of each tier by slot (an interior and an exterior of that tier, or the best tier below when there is none),
 * and the rarity multipliers
 */
function get_affix_balance_data() {
    const armor_types = {head: "helmet", torso: "chestplate", arms: "glove", legs: "leg armor", feet: "shoes"};
    const mean_defense = (component_type, tier) => {
        const parts = Object.values(item_templates).filter(item => item.component_type === component_type && item.component_tier <= tier && item.defense_value > 0);
        if(!parts.length) {
            return 0;
        }
        const best_tier = Math.max(...parts.map(part => part.component_tier));
        const of_tier = parts.filter(part => part.component_tier === best_tier);
        return of_tier.reduce((sum, part) => sum + part.defense_value, 0) / of_tier.length;
    };
    const armor_defense = monster_classes.map((monster_class, index) => {
        const by_slot = {};
        Object.keys(armor_types).forEach(slot => {
            by_slot[slot] = mean_defense(`${armor_types[slot]} interior`, index + 1) + mean_defense(`${armor_types[slot]} exterior`, index + 1);
        });
        return by_slot;
    });
    return {combat: get_combat_balance_data(), armor_defense, rarity_multipliers: {...rarity_multipliers}};
}

/**
 * development console, can be enabled in config.js
 * exposes a bunch of useful functions to browser console
 *
 *     add_active_effect("Coffee", 1800)
 *     give({items: [{item: "Iron sword", quality: 120}], money: 50000}) //can use any valid reward argument
 *     goto("Slums")
 *     set_speed(100)
 */
function enable_dev_console() {
    const list = (registry) => Object.keys(registry).sort();
    const dataViewer = new DataViewer();

    const real_add_active_effect = add_active_effect;

    const helpers = {
        //duration is in in-game minutes, like every duration in content
        add_active_effect: (effect_key, duration = 600) => {
            if(!effect_templates[effect_key]) {
                console.error(`No such effect as "${effect_key}". Try list_effects().`);
                return;
            }
            real_add_active_effect(effect_key, duration);
            return `${effect_key} for ${duration} minutes`;
        },

        give: (rewards) => {
            process_rewards({rewards, source_type: "dev console", source_name: "dev console"});
            return Object.keys(rewards);
        },
        //gives count gems of each type of a tier (0: Cracked to 6: Aeonic, see data/gems.js)
        give_gems: (tier_index = 0, count = 3) => {
            const gem_ids = Object.keys(gem_list).filter(gem_id => gem_list[gem_id].tier_index === tier_index);
            if(!gem_ids.length) {
                console.error(`No gems of tier ${tier_index}: tiers go from 0 to ${Math.max(...Object.values(gem_list).map(gem => gem.tier_index))}.`);
                return;
            }
            character.addToInventory(gem_ids.map(gem_id => ({item_key: item_templates[gem_id].getInventoryKey(), count})));
            return gem_ids;
        },

        /*
            adds all buff-type effects at once, selecting strongest possible effect for mutually exclusive ones,
            and skipping the rest;
            returns applied and skipped effects
        */
        add_best_effects: (duration = 1800) => {
            if(typeof duration !== "number" || !(duration > 0)) {
                console.error(`Duration has to be a positive number of in-game minutes, got "${duration}".`);
                return;
            }

            const buffs = Object.keys(effect_templates).filter(key => effect_templates[key].tags?.buff);
            const applied = [];
            const skipped = [];
            buffs.sort().forEach(key => {
                real_add_active_effect(key, duration);
                (active_effects[key] ? applied : skipped).push(key);
            });

            return skipped.length
                ? {applied, held_back_by_a_stronger_effect: skipped}
                : applied;
        },
        add_money: (amount) => { add_money_to_character(amount); return character.money; },
        add_souls: (amount) => { regression_state.loop_souls += amount; update_displayed_souls(); return regression_state.loop_souls; },
        regress: () => regress(),
        //loses consciousness as if defeated in combat (adds a wound, or dies with too many), by the given enemy (key) if any
        knock_out: (killer = null) => {
            if(!current_location?.parent_location) {
                console.error("Only works in a combat location. Try go_to() one first.");
                return;
            }
            kill_player({is_combat: true, killer});
            return wound_state.wounds;
        },
        set_wounds: (amount) => { wound_state.wounds = Math.max(0, Math.min(amount, get_max_wounds())); update_displayed_souls(); return wound_state.wounds; },
        //sets the souls stored in all loops, which give the soul class; doesn't change the spendable ones
        set_total_souls: (amount) => { 
            regression_state.total_souls = Math.max(0, amount); 
            update_displayed_souls(); 
            return get_soul_class(regression_state.total_souls).id; 
        },
        //the damage per minute of a sword, a wand, a staff and a sword with spells against the enemies of each class, the mana and the healing,
        //against the goals of docs/magic.md (M5); assumptions override default_combat_assumptions of combat_balance.js
        magic_balance_report: (assumptions = {}) => {
            const result = simulate_combat_balance({data: get_combat_balance_data(), assumptions});
            console.log(format_combat_balance_report(result));
            return result;
        },
        //what affixes add to a sword user's power at the frontier of each class: an epic set at mean rolls, a mythical one with the best
        //families at perfect rolls, against the goals of docs/affixes.md (A5); assumptions override default_affix_assumptions of affix_balance.js
        affix_balance_report: (assumptions = {}) => {
            const result = simulate_affix_balance({data: get_affix_balance_data(), assumptions});
            console.log(format_affix_balance_report(result));
            return result;
        },
        affix_balance_data: () => get_affix_balance_data(),
        //hired workers (docs/workers.md): for each gathering activity, the grade that fits it, its speed against the hero at hire and at
        //potential, a crew's days for a plate vest's ores, the money-machine flow and the fees; assumptions override default_worker_assumptions
        worker_balance_report: (assumptions = {}) => {
            const result = build_worker_balance_report(get_worker_balance_data(), assumptions);
            console.log(result.lines.join("\n"));
            return result;
        },
        //per class and sub-tier: the bestiary's creatures (guardians left out), their soul value and their stats against the bands
        //of docs/bestiary.md (monster_stat_bands in data/monster_classes.js)
        bestiary_report: () => {
            const result = build_bestiary_report(get_bestiary_report_creatures());
            console.log(format_bestiary_report(result));
            return result;
        },
        //estimates the hours of play to each soul class with the current tunables; assumptions override default_assumptions of balance_model.js
        balance_report: (assumptions = {}) => {
            //only what can be farmed: zone guardians are fought once per loop
            const enemies = Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary && !enemy.tags.guardian).map(enemy => ({name: enemy.name, rank: enemy.rank}));
            const result = simulate_progression({enemies, assumptions});
            console.log(format_progression_report(result));
            return result;
        },
        add_xp: (amount) => { add_xp_to_character(amount); return character.getCurrentLvl(); },
        add_skill_xp: (skill, amount) => {
            if(!skills[skill]) {
                console.error(`No such skill as "${skill}". Try list_skills().`);
                return;
            }
            add_xp_to_skill({skill: skills[skill], xp_to_add: amount, cap_gained_xp: false});
            return skills[skill].getCurrentLvl();
        },

        //goes to specified location, unlocks it if needed
        go_to: (location_name) => {
            if(!locations[location_name]) {
                console.error(`No such location as "${location_name}". Try list_locations().`);
                return;
            }
            unlock_location({location: locations[location_name], skip_message: true});
            change_location({location_id: location_name});
            return location_name;
        },

        set_flag: (flag, value = true) => {
            if(!(flag in global_flags)) {
                console.error(`No such flag as "${flag}". Known: ${list(global_flags).join(", ")}`);
                return;
            }
            global_flags[flag] = value;
            return `${flag} = ${value}`;
        },

        simulate_combat: ({use_hero, fighter_locations}) => {
            if(current_location.tags.combat_zone) {
                change_location({location_id: current_location.parent_location.id});
                console.warn('Cannot simulate while another fight is happening - retreated from ongoing combat');
            }

            for(let i = 0; i < fighter_locations.length; i++) {
                if(!locations[fighter_locations[i]]) {
                    console.error('No such location as '+location[fighter_locations[i]]);
                    return;
                }
            }

            let attackers;
            let defenders;

            if(use_hero) {
                attackers = [character];
                defenders = locations[fighter_locations[0]].get_next_enemies();
            } else {
                attackers = locations[fighter_locations[0]].get_next_enemies();
                defenders = locations[fighter_locations[1]].get_next_enemies();
            }

            let combat_window = document.getElementById("combat_window");
            if(!combat_window) {
                combat_window = document.createElement("div");
                combat_window.id = "combat_window";

                const attacker_box = document.createElement("div");
                attacker_box.id = "attacker_box";
                const defender_box = document.createElement("div");
                defender_box.id = "defender_box";

                const exit_button = document.createElement("div");
                exit_button.id = "combat_window_exit";
                exit_button.innerText = translate("ui exit");

                exit_button.addEventListener("click", () => {
                    change_location({location_id: current_location.id});
                    combat_window.remove();
                });

                combat_window.append(attacker_box, defender_box, exit_button);
            }

            document.body.append(combat_window);
            
            current_combat = new Combat({
                attackers,
                defenders,
                attackers_ui_slot: combat_window.querySelector("#attacker_box"),
                defenders_ui_slot: combat_window.querySelector("#defender_box"),
                is_special_combat: true,
            });
            current_combat.start();
        },

        show_data_viewer: () => dataViewer.show_debug_window(),
        sort_data_viewer: (key) => dataViewer.sort(key),

        list_effects: () => list(effect_templates),
        list_items: () => list(item_templates),
        list_locations: () => list(locations),
        list_skills: () => list(skills),
        list_quests: () => list(quests),
        list_dialogues: () => list(dialogues),
        list_flags: () => list(global_flags),

        set_speed: (multiplier) => set_game_speed(multiplier),
    };

    Object.keys(helpers).forEach(name => { window[name] = helpers[name]; });

    console.log("Dev console is active. Available functions:\n");
    console.log(Object.keys(helpers).join("(),\n") + "()");
}

window.Verify_Game_Objects = Verify_Game_Objects;

set_loading_screen_progress("Waking up from a nyap...");

set_loading_screen_progress("Translating the meows");
await translationManager.init(language);
translationManager.translateUI(language);

//a pending regression starts a fresh game, which then gets the kept parts of the previous save (see finish_pending_regression)
const pending_regression = get_pending_regression();

//check if there's an existing save file, otherwise just do some initial setup
if(!pending_regression && (!is_on_dev() && save_key in localStorage || is_on_dev() && (dev_save_key in localStorage || !("skip_live_import" in localStorage) && save_key in localStorage ))) {
    load_from_localstorage();
    character.updateStatsAndDisplay();
    update_displayed_xp_bonuses();
    if(is_free_anchor_pending && !is_loading_error) {
        give_free_anchor();
    }
} else {
    set_loading_screen_versions();
    character.addToInventory([
                                //{item_id: "Cheap iron sword", quality: 50},
                                {item_id: "Cheap leather pants", quality: 40},
                                {item_id: "Stale bread", count: 5},
                                {item_id: "Cracked hourglass"},
                            ]);

    add_xp_to_character(0);
    character.money = 102;
    update_displayed_money();
    character.updateStatsAndDisplay();

    update_displayed_stance_list(current_stance);
    change_stance({stance_id: "normal"});
    create_displayed_crafting_recipes();
    change_location({location_id: "Village", skip_travel_time: true});
    questManager.startQuest({quest_id: "Lost memory"});

    last_rewarded_export = Date.now() - 1000*60*60*16; //reduces timer by 16 hours, making first reward export appear in 4 hours from starting
}

if(pending_regression) {
    set_loading_screen_progress("The sand flows back up...");
    finish_pending_regression(pending_regression);
} else if(!is_loading_error) {
    set_loading_screen_progress("Waiting for you to click 'PLAY'");
    hide_loading_text();
    show_play_button();
} else {
    hide_loading_text();
    set_play_button_text("Play...?");
    show_play_button();
}

play_button.addEventListener("click", hide_loading_screen);

if(!global_flags.is_hero_created && config.do_hero_creation) {
    characterCreator.fill_creation_panel();
    //run is triggered from confirming hero creation
} else {
    play_button.addEventListener("click", run);
    characterCreator.remove_creation_panel();
}

if(config.use_racial_bonuses) {
    character.addRaceBonus();
}

if(config.use_height_bonuses) {
    character.addHeightBonus();
}

function add_stuff_for_testing() {
    const items = [];
    for(let i = 1; i < 250; i++) {
        items.push({item_id: "Iron sword", quality:i});
        items.push({item_id: "Cheap iron sword", quality:i});
    }
    character.addToInventory(items);
}

function add_all_stuff_to_inventory(count = 10){
    Object.keys(item_templates).forEach(item => {
        character.addToInventory([
            {item_id: item, count: count},
        ]);
    })
}

function add_all_active_effects(duration){
    Object.keys(effect_templates).forEach(effect_key => {
        active_effects[effect_key] = new ActiveEffect({...effect_templates[effect_key], duration});
    });
    character.addActiveEffectBonus(active_effects);
    update_displayed_effects();
}

//character.addToInventory([{item_id: "Iron sword", count: 20, quality: 100}]);
//character.addToInventory([{item_id: "Iron sword", count: 20, quality: 120}]);
//character.addToInventory([{item_id: "Potion of sapping", count: 20}]);

//add_stuff_for_testing();
//add_all_stuff_to_inventory();
//add_all_active_effects(120);
//add_consumable_to_favourites("Stale bread");

update_displayed_equipment();
sort_displayed_inventory({sort_by: "name", target: "character"});

if (game_options.skip_play_button && !is_loading_error) {
    play_button.click();
}

if(is_on_dev()) {
    log_message("It looks like you are playing on the dev release. It is recommended to keep the developer console open (in Chrome/Firefox/Edge it's at F12 => 'Console' tab) in case of any errors/warnings appearing in there.", "notification");

    if(localStorage[dev_backup_key]) {
        update_backup_load_button(JSON.parse(localStorage[dev_backup_key]).saved_at);
    } else {
        update_backup_load_button();
    }

    if(localStorage[save_key]) {
        update_other_save_load_button(JSON.parse(localStorage[save_key]).saved_at || "", true);
    } else {
        update_other_save_load_button(null, true);
    }
} else {
    if(localStorage[backup_key]) {
        update_backup_load_button(JSON.parse(localStorage[backup_key]).saved_at);
    } else {
        update_backup_load_button();
    }

    if(localStorage[dev_save_key]) {
        update_other_save_load_button(JSON.parse(localStorage[dev_save_key]).saved_at || "");
    } else {
        update_other_save_load_button();
    }
}


//attach proper hitcounter, plus noindex for dev page
if(is_on_dev()) {
    insert_HTML(
        document.head,
        `<meta name="robots" content="noindex">`
    );
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?url=https%3A%2F%2Fmiktaew.github.io%2Fyet-another-idle-rpg-dev%2F&label=Visitors&color=%23084298&message=&style=flat&tz=UTC">`
    );
} else if(is_on_main()) {
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?url=https%3A%2F%2Fmiktaew.github.io%2Fyet-another-idle-rpg%2F&label=Visitors&color=%23084298&message=&style=flat&tz=UTC">`
    );
} else {
    insert_HTML(
        document.getElementById("bottom_panel_div"), 
        `<img id = "hits_counter" src="https://hitscounter.dev/api/hit?label=dummy+hit+counter&color=%23084298&message=&style=flat&tz=UTC">`
    );
}

if (config.enable_dev_mode) {
    const dataViewer = new DataViewer();
    enable_dev_console();
}

export { 
    current_combat,
    current_location,
    can_work, active_effects, get_combat_balance_data,
    enough_time_for_earnings, add_xp_to_skill,
    get_current_book,
    last_location_with_bed, last_combat_location,
    current_stance, selected_stance, change_stance, faved_stances, get_active_stance, is_stance_usable, format_required_weapons, 
    game_options, global_flags,
    character_equip_item,
    unlocked_beds,
    favourite_consumables,
    remove_consumable_from_favourites,
    get_context,
    travel_times,
    language, languages,
    add_active_effect, add_xp_to_character,
    favourite_items, remove_item_from_favourites,
    run,
    tickrate,
    finish_combat_round, use_stamina,
    heal_hero_in_combat,
    game_stats, 
    kill_target, kill_player,
    process_current_loot, roll_gem_drop,
    socket_gem, fuse_gems, salvage_item, begin_reforge, finish_reforge, get_reforge_obstacle, get_reforge_cost, get_pending_reforge_offers, get_enchanting_bonus, get_socket_obstacle, buy_property_upgrade, plant_seed, harvest_garden_plot, dig_up_garden_plot,
    get_worksite_context, get_worker_balance_data, can_reach_worker, get_owned_home_ids, grant_worker_achievements,
    get_garden_condition_checker, get_exploration_rate, get_next_discovery_at, get_conditions_checker,
    get_best_travel, get_waystep_cost, get_waystone_shard_count,
    flag_unlock_texts,
    remove_location_from_favourites,
    change_location, change_current_location, update_pathing,
    process_rewards,
    can_change_wake_destination,
    get_foreseen_world_events, world_event_state,
    get_limbo_imprint_choices,
    get_location_boards, get_contract_description, get_contract_rewards, get_guild_exam_rank, get_board_place_name,
    report_game_event,
    resolve_spell_cast,
    use_brand_on_blow,
    translate
};
