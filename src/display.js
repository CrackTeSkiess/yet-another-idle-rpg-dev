"use strict";

import { current_trader, to_buy, to_sell } from "./trade.js";
import { skills } from "./data/skills.js";
import { get_next_skill_milestone, get_unlocked_skill_rewards } from "./models/skill.js";
import { character, cold_status_temperatures, lowest_tolerable_temperature } from "./data/character.js";
import { game_options, 
    can_work, current_location, 
    active_effects, enough_time_for_earnings, 
    get_current_book, last_location_with_bed, 
    last_combat_location, faved_stances, 
    selected_stance, is_stance_usable, format_required_weapons, 
    global_flags,
    unlocked_beds,
    favourite_consumables,
    travel_times, 
    favourite_items,
    get_context,
    can_change_wake_destination, get_foreseen_world_events, world_event_state,
    get_limbo_imprint_choices,
    get_location_boards, get_contract_description, get_contract_rewards, get_guild_exam_rank, get_board_place_name,
    get_garden_condition_checker,
    get_exploration_rate, get_next_discovery_at, get_conditions_checker,
    get_best_travel, get_waystep_cost, get_waystone_shard_count,
    can_reach_worker, get_owned_home_ids,
    get_reforge_obstacle, get_reforge_cost, get_pending_reforge_offers,
    translate} from "./main.js";
import { contract_boards, contract_templates } from "./data/contracts.js";
import { contract_state, get_board_offers, get_board_contracts, get_guild_contracts, get_contract_slots, get_contract_progress,
         is_contract_ready } from "./contracts.js";
import { guilds, get_guild_xp_for_rank, get_guild_rank_name } from "./data/guilds.js";
import { activities } from "./activities.js";
import { format_time, current_game_time, seasons, night_time } from "./game_time.js";
import { book_stats, item_templates, Weapon, Armor, Shield, rarity_multipliers, getItemRarity, getItemFromKey, item_log, get_book_effect, is_book_read } from "./items.js";
import { favourite_locations, location_types, locations, get_properties_for_sale, get_property_price, get_region_locations } from "./data/locations.js";
import { regions, get_location_region_id, is_timeless_place, get_place_clock_text } from "./data/regions.js";
import { get_stir_description } from "./stir.js";
import { get_reputation_tier } from "./data/reputation_tiers.js";
import { get_location_type_penalty, is_location_type_active } from "./models/location.js";
import { is_connection_open, get_connection_toll, is_passage_open } from "./pathfinding.js";
import { passages as passages_registry, passage_kinds, week_days, get_week_minute, format_week_minute, get_passages_from } from "./data/passages.js";
import { waystones } from "./data/waystones.js";
import { is_waystone_attuned, get_attuned_waystones } from "./waystones.js";
import { dungeon_state, get_floor_fights, can_descend, is_guardian_floor, get_stratum } from "./dungeon.js";
import { get_rent_minutes_left } from "./inns.js";
import { exploration_sites, discoveries } from "./data/exploration.js";
import { exploration_state, get_site_progress, is_discovery_charted, get_discovery_cost, get_region_discoveries } from "./exploration.js";
import { enemy_killcount, enemy_templates, enemy_families } from "./enemies.js";
import { enemy_traits } from "./enemy_traits.js";
import { knowledge_levels, get_knowledge_level, is_known_at_least, get_next_knowledge_level, get_weakness_knowledge, is_family_weakness_known } from "./bestiary_knowledge.js";
import { family_weaknesses, describe_weaknesses } from "./enemy_weaknesses.js";
import { expo, format_reading_time, stat_names, round_item_price, format_working_time, task_type_names, celsius_to_fahrenheit, is_a_older_than_b, select_outline_class } from "./misc.js"
//import { stances } from "./combat_stances.js";
import { recipes, get_recipe_xp_value, find_recipe_material, get_component_stats } from "./crafting_recipes.js";
import { effect_templates } from "./active_effects.js";
import { player_storage } from "./data/storage.js";
import { quests } from "./quests.js";
import { get_current_light_level, get_current_light_level_for_roofed_location, get_current_temperature_smoothed, is_raining, is_rain_day,
         is_sandstorm, get_next_sandstorm, get_scorching_threshold, is_scorching_now, get_freezing_threshold, get_climate,
         is_ashfall, is_climate_ash_event, get_next_ashfall, is_gale, is_climate_gale_event, get_next_gale } from "./weather.js";
import { PointyStarParticle, RainParticle, SnowParticle } from "./particles.js";
import { get_game_version } from "./game_version.js";
import { playable_races } from "./races.js";
import { config } from "./config.js";
import { height_stats } from "./models/person.js";
import NPCRegistry from "./data/npcs.js";
import { stances } from "./combat_stances.js";
import { achievements } from "./data/achievements.js";
import interactableRegistry from "./data/interactables.js";
import { regression_state, get_upgrade_cost, get_upgrade_level, wound_state, get_anchor_cost,
         get_hero_soul_class, get_upgrade_max_level, get_upgrade_unlock_class, get_max_wounds,
         get_active_challenges, get_challenge_soul_multiplier, get_challenge_mastery_count, get_mastery_soul_multiplier, get_enemy_soul_pressure,
         get_current_omens, get_omen_soul_multiplier, get_omen_reroll_cost, get_anchor_slots, get_all_anchors, get_anchor_to_replace,
         get_imprint_slots, get_soul_gain_multiplier, get_resonance_bonus, get_resonance_cost, get_resonance_obstacle,
         get_available_origins, get_wake_origin } from "./regression.js";
import { loop_challenges } from "./data/loop_challenges.js";
import { origins } from "./data/origins.js";
import { memories } from "./data/memories.js";
import { world_events, get_world_minutes, format_world_date } from "./data/world_events.js";
import { omens } from "./data/omens.js";
import { monster_classes, monster_subtiers, get_monster_class, get_monster_subtier, get_monster_class_label, get_soul_value } from "./data/monster_classes.js";
import { soul_upgrades } from "./data/soul_upgrades.js";
import { gem_list, gem_tiers, socket_categories, get_gem_bonus, get_next_gem_id } from "./data/gems.js";
import { affix_families } from "./data/affixes.js";
import { can_have_affixes, get_affix_counts, get_affix_tier, get_affix_value, get_likely_affixes, get_reforge_state } from "./affixes.js";
import { get_salvage_obstacle } from "./salvage.js";
import { get_available_property_upgrades, has_property_upgrade, get_property_upgrade_obstacle, format_upgrade_material } from "./properties.js";
import { property_upgrades } from "./data/property_upgrades.js";
import { is_garden_available, get_garden_plots, get_plot_progress, get_plot_time_left, get_plant_obstacle } from "./garden.js";
import { crops, gardens } from "./data/garden.js";
import { worker_state, get_worker_slots, get_send_obstacle, get_expected_daily_output, get_stockpile_count, get_stockpile_capacity,
         get_location_halls, get_hall_candidates, is_gathering_activity, count_workers_at, get_worker_share, are_traits_revealed,
         are_potentials_revealed, get_tool_bonus, get_skill_tool_type, get_worker_xp_to_next_level, get_worker_xp_multiplier,
         get_worker_shift, get_garden_obstacle } from "./workers.js";
import { worker_halls } from "./data/workers.js";
import { get_market_demand, get_market_rush, is_item_in_market_rush, get_next_market_rushes } from "./data/market_demand.js";
import { magic_state, is_awakened, knows_spell, get_spell_slots, get_spell_power, get_spell_mana_cost, get_school_place_bonus, get_spell_effect_duration, get_mana_regen_multiplier,
    get_meditation_mana_regen, get_focus_power, get_school_multiplier, get_spell_damage, get_active_spell_modifiers, are_spell_requirements_met, get_spell_combat_effect_actions,
    get_brand_damage, get_brand_mana_cost } from "./magic.js";
import { get_effective_station_tier, get_station_tier_bonus, get_gathering_work_effects, is_gathering_quickened_by_equipment } from "./work.js";
import { spells } from "./data/spells.js";
let activity_anim; //for the activity and gameAction animation interval

let location_choice_divs = {}; //for dropdowns
const action_div = document.getElementById("location_actions_div");
const trade_div = document.getElementById("trade_div");
const storage_div = document.getElementById("storage_div");

const location_name_span = document.getElementById("location_name_span");
const location_icon_span = document.getElementById("location_icon_span");
const location_types_div = document.getElementById("location_types_div");
const location_tooltip = document.getElementById("location_name_tooltip");

//for visual effects
let canvas;
let context;
let background_animation;
let background_animation_timeout;
let background_animation_particles = [];

//inventory display
const inventory_div = document.getElementById("inventory_content_div");
let item_divs = {};
let open_gem_socket_menu = null; //inventory key of the gem whose socket menu is open, see create_gem_socket_menu()
let open_reforge_menu = null; //inventory key of the item whose reforge menu is open, see create_reforge_menu()
let trader_item_divs = {};
let storage_item_divs = {};
let item_buying_divs = {};
let item_selling_divs = {};
const trader_inventory_div = document.getElementById("trader_inventory_div");
const storage_inventory_div = document.getElementById("storage_inventory_div");

//message log
const message_log = document.getElementById("message_box_div");
let dynamic_loot_message = null;
let dynamic_clear_message = null;

//enemy info
const combat_div = document.getElementById("combat_div");

const enemy_count_div = document.getElementById("enemy_count_div");
const clear_count_div = document.getElementById("clear_count_div");

//character health display
const current_health_value_div = document.getElementById("character_health_value");
const current_health_bar = document.getElementById("character_healthbar_current");
const health_tooltip_div = document.getElementById("character_health_tooltip");

//character stamina display
const current_stamina_value_div = document.getElementById("character_stamina_value");
const current_stamina_bar = document.getElementById("character_stamina_bar_current");
const stamina_tooltip_div = document.getElementById("character_stamina_tooltip");

//character mana display (magic.js): hidden until the awakening
const character_mana_div = document.getElementById("character_mana_div");
const current_mana_value_div = document.getElementById("character_mana_value");
const current_mana_bar = document.getElementById("character_mana_bar_current");
const mana_tooltip_div = document.getElementById("character_mana_tooltip");

//character xp display
const character_xp_div = document.getElementById("character_xp_div");
const character_level_div = document.getElementById("character_level_div");
const xp_bar_tooltip_div = document.getElementById("character_xp_tooltip");

//active effects display
const active_effects_tooltip = document.getElementById("effects_tooltip");
const active_effect_count = document.getElementById("active_effect_count");

const time_field = document.getElementById("time_div");
const weather_field = document.getElementById("weather_div");

const skill_bar_divs = {};
const skill_list = document.getElementById("skill_list");
const skill_category_order = [];

const stance_bar_divs = {};
const stance_list = document.getElementById("stance_list");

const booklist_entry_divs = {};
const booklist_list = document.getElementById("books_list");

const bestiary_entry_divs = {};
const bestiary_unknown_divs = {}; //"???" entries: creatures never killed that live in an unlocked zone (docs/bestiary.md, B2)
const bestiary_list = document.getElementById("bestiary_list");

const combat_switch = document.getElementById("switch_to_combat")
const inventory_switch = document.getElementById("switch_to_inventory")

const quest_entry_divs = {};
const quest_list = document.getElementById("quest_list");
const quest_hiding_button = document.getElementById("quest_hiding_button");

const data_entry_divs = {
    reputation: document.getElementById("data_tab_reputation_div"),
};

const achievement_entry_divs = {};
const achievement_list = document.getElementById("achievement_list");
const achievement_box = document.getElementById("achievement_box_div");

const items_entry_divs = {};
const items_list = document.getElementById("data_tab_item_log_div");

const journal_box_to_controller = {
    achievement_box_div: "journal_show_achievements",
}

const dialogue_div_to_talkable = new WeakMap();
//this has no need to clear entries if HTMLElement used as a key stops existing, because that will be handled automatically and it just feels illegal

const notification_sources = new Map();

let skill_sorting = "name";
let skill_sorting_direction = "asc";

const inventory_sorting = {
    character: "name",
    trader: "name",
    storage: "name",
}

const inventory_sorting_direction = {
    character: "asc",
    trader: "asc",
    storage: "asc",
}

const message_count = {
    message_combat: 0,
    message_unlocks: 0,
    message_loot: 0,
    message_events: 0,
    message_background: 0,
    message_crafting: 0,
    message_workers: 0,
};

const dynamic_loot_message_types = {
    combat_loot: true,
    gathered_loot: true,
    total_gathered_loot: true,
}

const dynamic_clear_message_types = {
    location_xp_reward: true,
}


const stats_divs = {strength: document.getElementById("strength_slot"), agility: document.getElementById("agility_slot"),
                    dexterity: document.getElementById("dexterity_slot"), intuition: document.getElementById("intuition_slot"),
                    magic: document.getElementById("magic_slot"), 
                    attack_speed: document.getElementById("attack_speed_slot"), attack_power: document.getElementById("attack_power_slot"), 
                    defense: document.getElementById("defense_slot"), crit_rate: document.getElementById("crit_rate_slot"), 
                    crit_multiplier: document.getElementById("crit_multiplier_slot"),
                    magic_resistance: document.getElementById("magic_resistance_slot"),
                    };

const other_combat_divs = {attack_points: document.getElementById("hit_chance_slot"), defensive_action: document.getElementById("defensive_action_slot"),
                           defensive_points: document.getElementById("defensive_action_chance_slot")
                          };

let effect_divs = {};

//equipment slots
const equipment_slots_divs = {head: document.getElementById("head_slot"), torso: document.getElementById("torso_slot"),
                              arms: document.getElementById("arms_slot"), ring: document.getElementById("ring_slot"),
                              weapon: document.getElementById("weapon_slot"), "off-hand": document.getElementById("off-hand_slot"),
                              legs: document.getElementById("legs_slot"), feet: document.getElementById("feet_slot"),
                              amulet: document.getElementById("amulet_slot"), artifact: document.getElementById("artifact_slot"),
                              cape: document.getElementById("cape_slot"),
                              pickaxe: document.getElementById("pickaxe_slot"),
                              axe: document.getElementById("axe_slot"),
                              sickle: document.getElementById("sickle_slot"),
                              shovel: document.getElementById("shovel_slot"),
                              fishing_pole: document.getElementById("fishing_slot"),
};

const rarity_colors = {
    trash: "#d3d3d3",
    common: "#ffffff",
    uncommon: "#90ee90",
    rare: "#0000ff",
    epic: "#ffc0cb",
    legendary: "#800080",
    mythical: "#ffa500"
}

const rarity_outlines = {};
Object.keys(rarity_colors).forEach(rarity => {
    rarity_outlines[rarity] = select_outline_class(rarity_colors[rarity]);
});

const crafting_pages = {};

let selected_crafting_category;
let selected_crafting_subcategory;

const loading_progress_div = document.getElementById("loading_screen_loading_progress");

const backup_load_button = document.getElementById("backup_load_button");
const other_save_load_button = document.getElementById("import_other_save_button");

const export_button_tooltip = document.getElementById("export_button_tooltip");

const default_dialogue_return_text = "Nevermind";

/**
 * general function for clearing HTML content of an element, for easier management if approach changes
 * @param {HTMLElement} element 
 */
function clear_HTML_content(element) {
    if(!element) {return;}
    element.replaceChildren();
}

/**
 * general function for inserting (adding) HTML content to an element, for easier management if approach changes
 * @param {HTMLElement} element 
 * @param {String} html_string
 */
function insert_HTML(element, html_string) {
    element.insertAdjacentHTML("beforeend", html_string);
}

/**
 * general function for setting HTML content of an element, for easier management if approach changes
 * @param {HTMLElement} element 
 * @param {String} html_string
 */
function set_HTML(element, html_string) {
    clear_HTML_content(element);
    element.insertAdjacentHTML("beforeend", html_string);
}

function capitalize_first_letter(some_string) {
    return some_string.charAt(0).toUpperCase() + some_string.slice(1);
}

function uncapitalize_first_letter(some_string) {
    return some_string.charAt(0).toLowerCase() + some_string.slice(1);
}

/**
 * If item was obtained at least once, returns its name. If it wasn't, returns "???" instead.
 * @param {String} item_id 
 * @returns 
 */
function obscure_name(item_id) {
    return item_log.is_known(item_id) ? item_templates[item_id].getName() : "???";
}

function obscure_name_to_type(item_id) {
    return item_log.is_known(item_id) ? item_templates[item_id].getName() : "Unknown " + (item_templates[item_id].material_type || item_templates[item_id].component_type || "material");
}

function create_floating_effect(text, pos) {
    const effect_elem = document.createElement("div");
    pos.x = pos.x + Math.random()*80-40;

    effect_elem.style.top = pos.y + "px";
    effect_elem.style.left = pos.x + "px";
    effect_elem.classList.add("floating_effect");
    effect_elem.innerText = text;

    effect_elem.posX = pos.x;
    effect_elem.posY = pos.y;

    document.body.appendChild(effect_elem);
    
    let timer = 0;

    let anim_interval;
    if(Math.random() > 0.5) {
        anim_interval = setInterval(()=> {
            effect_elem.style.top = effect_elem.posY - 2*timer**0.95 + "px";
            effect_elem.style.left = effect_elem.posX - Math.sin(timer/10)*20 + "px";
            effect_elem.style.opacity = (100-timer**.95)/100;
            timer++;
        }, 30);
    } else {
        anim_interval = setInterval(()=> {
            effect_elem.style.top = effect_elem.posY - 2*timer**0.95 + "px";
            effect_elem.style.left = effect_elem.posX - Math.cos(timer/8)*16 + "px";
            effect_elem.style.opacity = (100-timer**.95)/100;
            timer++;
        }, 30);
    }

    setTimeout(()=>{
        clearInterval(anim_interval);
        effect_elem.remove();
    }, 4*1000);
}

function clear_skill_bars() {
    Object.keys(skill_bar_divs).forEach(function(key) {
        delete skill_bar_divs[key];
    });
}

function clear_action_div() {
    while(action_div.lastElementChild) {
        action_div.removeChild(action_div.lastElementChild);
        location_choice_divs = {};
    }
}

/**
 * @param {Item} item
 * @param {Object} options
 * @param {String} options.class_name
 * @param {Boolean} options.skip_quality
 * @param {Array} options.quality array with 1 or 2 values (1 - show only it, instead of item's; 2 - show start comparison between the two)
 */
const socket_category_names = {weapon: "a weapon", armor: "armor (head, torso, arms, legs, feet, cape)", shield: "a shield", jewelry: "jewelry (amulet, ring)"};

/**
 * @param {Object} bonus {stat: {flat, bonus}} of gems (see data/gems.js)
 * @returns {String} e.g. "attack power +2%, hp +5"
 */
function format_gem_bonus(bonus) {
    const parts = [];
    Object.keys(bonus || {}).forEach(stat => {
        const name = stat_names[stat] ?? stat.replaceAll("_", " ");
        if(bonus[stat].flat) {
            parts.push(`${name} +${Math.round(1000 * bonus[stat].flat) / 1000}`);
        }
        if(bonus[stat].bonus) {
            parts.push(`${name} +${Math.round(1000 * bonus[stat].bonus) / 10}%`);
        }
    });
    return parts.join(", ");
}

function create_gem_mark(gem_id) {
    if(!gem_id) {
        return `<span class="gem_mark gem_empty">◇</span>`;
    }
    return `<span class="gem_mark gem_${gem_list[gem_id]?.type_id}">◆</span>`;
}

/**
 * @param {Object} item 
 * @returns {String} HTML marks of its sockets (◆ a gem, ◇ empty), empty if it has none
 */
function create_socket_marks(item) {
    const socket_count = item?.getSocketCount?.() || 0;
    if(!socket_count) {
        return "";
    }
    const gems = item.getActiveGems();
    let marks = "";
    for(let i = 0; i < socket_count; i++) {
        marks += create_gem_mark(gems[i]);
    }
    return ` <span class="item_sockets">${marks}</span>`;
}

/**
 * the list of the items the hero wears or carries that can hold the gem, with their sockets: clicking one sets the gem there
 * @param {String} gem_key inventory key of the gem
 * @returns {HTMLDivElement}
 */
function create_gem_socket_menu(gem_key) {
    const menu = document.createElement("div");
    menu.classList.add("gem_socket_menu");
    const gem = character.getItems()[gem_key]?.item;
    if(!gem) {
        return menu;
    }

    const can_hold = (item) => item?.tags?.equippable && item.getSocketCount() > 0 && get_gem_bonus(gem.id, item.getSocketCategory());
    const targets = [];
    const equipment = character.getEquipment();
    Object.keys(equipment).forEach(equip_slot => {
        if(can_hold(equipment[equip_slot])) {
            targets.push({item: equipment[equip_slot], equip_slot});
        }
    });
    Object.keys(character.getItems()).forEach(item_key => {
        if(can_hold(character.getItems()[item_key].item)) {
            targets.push({item: character.getItems()[item_key].item, item_key});
        }
    });

    if(!targets.length) {
        const empty = document.createElement("div");
        empty.classList.add("gem_socket_target");
        empty.textContent = `Nothing you wear or carry can hold ${gem.getName().toLowerCase()}`;
        menu.appendChild(empty);
        return menu;
    }

    targets.forEach(target => {
        const row = document.createElement("div");
        row.classList.add("gem_socket_target");
        const item = target.item;
        const bonus_text = format_gem_bonus(get_gem_bonus(gem.id, item.getSocketCategory()));

        const name = document.createElement("span");
        name.classList.add("gem_socket_target_name");
        let name_html = `${item.getDisplayName()}`;
        if(item.use_quality && item.quality) {
            name_html += ` [<b class="${rarity_outlines[item.getRarity()]}" style="color: ${rarity_colors[item.getRarity()]}">${item.quality}%</b>]`;
        }
        if(target.equip_slot) {
            name_html += ` (worn)`;
        }
        insert_HTML(name, name_html + ":");
        row.appendChild(name);

        const gems = item.getActiveGems();
        for(let i = 0; i < item.getSocketCount(); i++) {
            const socket = document.createElement("span");
            socket.classList.add("gem_socket_slot", "item_controls");
            socket.dataset.socket_index = i;
            if(gems[i]) {
                insert_HTML(socket, `[${create_gem_mark(gems[i])} ${gems[i]}]`);
                socket.title = `Set ${gem.getName()} here (${bonus_text}); the ${gems[i]} will be destroyed`;
                socket.classList.add("gem_socket_taken");
            } else {
                insert_HTML(socket, `[${create_gem_mark(null)} set]`);
                socket.title = `Set ${gem.getName()} here: ${bonus_text}`;
            }
            socket.addEventListener("click", () => {
                window.socket_gem({gem_key, item_key: target.item_key, equip_slot: target.equip_slot, socket_index: i});
                refresh_gem_socket_menu();
            });
            row.appendChild(socket);
        }
        menu.appendChild(row);
    });
    return menu;
}

/**
 * redraws the open socket menu (or removes it if its gem is gone)
 */
function refresh_gem_socket_menu() {
    inventory_div.querySelectorAll(".gem_socket_menu").forEach(menu => menu.remove());
    if(!open_gem_socket_menu) {
        return;
    }
    if(!character.getItems()[open_gem_socket_menu] || !item_divs[open_gem_socket_menu]) {
        open_gem_socket_menu = null;
        return;
    }
    item_divs[open_gem_socket_menu].appendChild(create_gem_socket_menu(open_gem_socket_menu));
}

function toggle_gem_socket_menu(gem_key) {
    open_gem_socket_menu = open_gem_socket_menu === gem_key ? null : gem_key;
    refresh_gem_socket_menu();
}

/**
 * @param {Object} item
 * @param {Array} affix [id, roll]
 * @returns {String} HTML of the affix as it would be on the item
 */
function format_item_affix(item, [id, roll]) {
    const family = affix_families[id];
    const value = get_affix_value({family, roll, tier: get_affix_tier(item), rarity_multiplier: rarity_multipliers[item.getRarity()] || 1});
    const label = family.kind === "major" ? `<b>${family.name}</b>` : family.name;
    return `<span class="item_affix item_affix_${family.kind}">${label}: ${format_affix_effect(family, value)}</span> <span class="affix_roll">(${Math.round(100 * roll)}%)</span>`;
}

/**
 * the reforge menu of a carried item with affixes (docs/affixes.md, A4): its affixes that can be reforged with the cost, or, once one is
 * paid for, its offers and the old affix to keep
 * @param {String} item_key
 * @returns {HTMLDivElement}
 */
function create_reforge_menu(item_key) {
    const menu = document.createElement("div");
    menu.classList.add("reforge_menu");
    const item = character.getItems()[item_key]?.item;
    if(!item?.affixes?.length) {
        return menu;
    }
    const state = get_reforge_state(item.affixes);
    const add_row = (html, {button, title, on_click, disabled = false}) => {
        const row = document.createElement("div");
        row.classList.add("reforge_row");
        if(button) {
            const control = document.createElement("span");
            control.classList.add("reforge_button", "item_controls");
            if(disabled) {
                control.classList.add("reforge_disabled");
            }
            control.innerText = button;
            if(title) {
                control.title = title;
            }
            control.addEventListener("click", (event) => {
                event.stopPropagation();
                if(!disabled) {
                    on_click();
                }
            });
            row.appendChild(control);
        }
        const text = document.createElement("span");
        insert_HTML(text, html);
        row.appendChild(text);
        menu.appendChild(row);
    };

    if(state?.pending) {
        const obstacle = get_reforge_obstacle(item, state.id, {paying: false});
        add_row(`Reforging the ${affix_families[state.id].name}: choose what it becomes${obstacle ? ` <i>(${obstacle})</i>` : ""}`, {});
        get_pending_reforge_offers(item_key).forEach((offer, index) => {
            add_row(format_item_affix(item, offer), {button: "[take]", disabled: !!obstacle, title: obstacle || "Put it in place of the old affix",
                on_click: () => {
                    open_reforge_menu = window.finish_reforge(item_key, index) || null;
                    refresh_reforge_menu();
                }});
        });
        const old = item.affixes.find(affix => affix[0] === state.id);
        add_row(format_item_affix(item, old), {button: "[keep]", disabled: !!obstacle, title: obstacle || "Keep the old affix",
            on_click: () => {
                open_reforge_menu = window.finish_reforge(item_key, -1) || null;
                refresh_reforge_menu();
            }});
        return menu;
    }

    item.affixes.filter(affix => !state || affix[0] === state.id).forEach(affix => {
        const cost = get_reforge_cost(item, affix[0]);
        const obstacle = get_reforge_obstacle(item, affix[0]);
        const cost_text = `${cost.essences} ${cost.essence_id?.toLowerCase()} and ${format_money(cost.money)}`;
        add_row(`${format_item_affix(item, affix)} <span class="reforge_cost">(${cost_text})</span>`, {button: "[reforge]", disabled: !!obstacle,
            title: obstacle || `Pay ${cost_text} for new offers` + (state ? "" : "; from then on, only this affix can be reforged on it"),
            on_click: () => {
                open_reforge_menu = window.begin_reforge(item_key, affix[0]) || item_key;
                refresh_reforge_menu();
            }});
    });
    if(state) {
        add_row(`<i>Reforged ${state.reforges} time${state.reforges > 1 ? "s" : ""}: only the ${affix_families[state.id].name} can be reforged</i>`, {});
    }
    return menu;
}

/**
 * redraws the open reforge menu (or forgets it if its item is gone)
 */
function refresh_reforge_menu() {
    inventory_div.querySelectorAll(".reforge_menu").forEach(menu => menu.remove());
    if(!open_reforge_menu) {
        return;
    }
    if(!character.getItems()[open_reforge_menu] || !item_divs[open_reforge_menu]) {
        open_reforge_menu = null;
        return;
    }
    item_divs[open_reforge_menu].appendChild(create_reforge_menu(open_reforge_menu));
}

function toggle_reforge_menu(item_key) {
    open_reforge_menu = open_reforge_menu === item_key ? null : item_key;
    refresh_reforge_menu();
}

function create_item_tooltip(item, options = {}, is_trade = false) {
    let item_tooltip = document.createElement("span");
    item_tooltip.classList.add(options?.class_name || "item_tooltip");
    insert_HTML(item_tooltip, create_item_tooltip_content({item, options, is_trade}));
    return item_tooltip;
}

function round(number) {
    return +number.toFixed(1);
}


/**
 * Writes comparison of hovered equippable item vs one currently equipped in same slot, to be used in item tooltip
 *
 * @param {Object} item the item being hovered
 * @param {Number} quality
 * @returns {String} HTML string
 */
function create_equipment_comparison(item, quality) {
    if(!item?.equip_slot) {
        return "";
    }

    const worn = character.getEquipment()[item.equip_slot];
    if(!worn || worn === item) {
        return "";
    }

    let comparison = "";

    const flat_line = (label, mine, theirs) => {
        const delta = Math.round(((mine || 0) - (theirs || 0))*100)/100;
        if(!delta) {
            return;
        }
        const better = delta > 0 ? "comparison_better" : "comparison_worse";
        comparison += `<br><span class="${better}">${label}: ${delta > 0 ? "+" : ""}${delta}</span>`;
    };

    const multiplier_line = (label, mine, theirs) => {
        const multi = 1 + Math.round(((mine || 1) / (theirs || 1) - 1) * 100) / 100;
        if(multi == 1) {
            return;
        }
        const better = multi > 1 ? "comparison_better" : "comparison_worse";
        comparison += `<br><span class="${better}">${label}: ${multi > 0 ? "x" : "x"}${multi}</span>`;
    };


    if(item.getAttack && worn.getAttack) {
        flat_line("Attack", item.getAttack(quality), worn.getAttack());
    } else if(item.getDefense && worn.getDefense) {
        flat_line("Defense", item.getDefense(quality), worn.getDefense());
    } else if(item.getShieldStrength && worn.getShieldStrength) {
        flat_line("Block", item.getShieldStrength(quality), worn.getShieldStrength());
    }

    const mine = item.getStats(quality);
    const theirs = worn.getStats();
    for(const stat_key of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
        const label = capitalize_first_letter(stat_names[stat_key] ?? stat_key.replace("_", " "));
        if(mine[stat_key]?.flat != null || theirs[stat_key]?.flat != null) {
            flat_line(label, mine[stat_key]?.flat, theirs[stat_key]?.flat);
        }
        if(mine[stat_key]?.multiplier != null || theirs[stat_key]?.multiplier != null) {
            multiplier_line(label, mine[stat_key]?.multiplier, theirs[stat_key]?.multiplier);
        }
    }

    //gems: only the item's own, a preview at another quality has none
    const my_gems = (!quality || quality === item.quality) ? (item.getGemStats?.() || {}) : {};
    const their_gems = worn.getGemStats?.() || {};
    for(const stat_key of new Set([...Object.keys(my_gems), ...Object.keys(their_gems)])) {
        const label = `Gems: ${stat_names[stat_key] ?? stat_key.replaceAll("_", " ")}`;
        if(my_gems[stat_key]?.flat || their_gems[stat_key]?.flat) {
            flat_line(label, my_gems[stat_key]?.flat, their_gems[stat_key]?.flat);
        }
        if(my_gems[stat_key]?.bonus || their_gems[stat_key]?.bonus) {
            const delta = Math.round(((my_gems[stat_key]?.bonus || 0) - (their_gems[stat_key]?.bonus || 0)) * 1000) / 10;
            if(delta) {
                comparison += `<br><span class="${delta > 0 ? "comparison_better" : "comparison_worse"}">${label}: ${delta > 0 ? "+" : ""}${delta}%</span>`;
            }
        }
    }

    //affixes: only the item's own, a preview at another quality has none
    const my_affixes = (!quality || quality === item.quality) ? (item.getAffixEffects?.() || {stats: {}}) : {stats: {}};
    const their_affixes = worn.getAffixEffects?.() || {stats: {}};
    for(const stat_key of new Set([...Object.keys(my_affixes.stats), ...Object.keys(their_affixes.stats)])) {
        const label = `Affixes: ${stat_names[stat_key] ?? stat_key.replaceAll("_", " ")}`;
        const mine_stat = my_affixes.stats[stat_key];
        const theirs_stat = their_affixes.stats[stat_key];
        if(mine_stat?.flat || theirs_stat?.flat) {
            flat_line(label, mine_stat?.flat, theirs_stat?.flat);
        }
        if(mine_stat?.bonus || theirs_stat?.bonus) {
            const delta = Math.round(((mine_stat?.bonus || 0) - (theirs_stat?.bonus || 0)) * 1000) / 10;
            if(delta) {
                comparison += `<br><span class="${delta > 0 ? "comparison_better" : "comparison_worse"}">${label}: ${delta > 0 ? "+" : ""}${delta}%</span>`;
            }
        }
    }

    if(!comparison) {
        return "";
    } else {
        return "<br><br>Compared to equipped:" + comparison;
    }

}

/**
 * @param {Object} item an equippable
 * @param {Array} [qualities] [low, high] for a crafting preview
 * @returns {String} HTML of its sockets and gems, empty if it can't hold any
 */
function create_sockets_tooltip(item, qualities) {
    if(!item.getSocketCount) {
        return "";
    }
    const category = item.getSocketCategory();
    if(qualities?.length) {
        //a preview at other qualities: only the number of sockets
        const low = item.getSocketCount(qualities[0]);
        const high = item.getSocketCount(qualities[qualities.length - 1]);
        if(!low && !high) {
            return "";
        }
        return `<br><br>Gem sockets: ${low === high ? low : low + " - " + high}`;
    }
    const socket_count = item.getSocketCount();
    if(!socket_count) {
        return "";
    }
    const gems = item.getActiveGems();
    let html = `<br><br>Gem sockets: ${gems.length}/${socket_count}`;
    for(let i = 0; i < socket_count; i++) {
        if(gems[i]) {
            html += `<br>${create_gem_mark(gems[i])} ${gems[i]}: ${format_gem_bonus(get_gem_bonus(gems[i], category))}`;
        } else {
            html += `<br>${create_gem_mark(null)} empty`;
        }
    }
    return html;
}

/**
 * @param {Object} family an AffixFamily (data/affixes.js)
 * @param {Number} value its value on an item (get_affix_value())
 * @returns {String} e.g. "attack power +3.2%", "strength +2", "Swimming level +1"
 */
function format_affix_effect(family, value) {
    if(family.major) {
        //small shares (leech) with two decimals
        return (family.text || "").replace("{value}", value < 0.05 ? `${Math.round(10000 * value) / 100}%` : `${Math.round(1000 * value) / 10}%`);
    }
    if(family.type === "skill") {
        return `${skills[family.skill]?.getName() ?? family.skill} level +${value}`;
    }
    if(family.type === "work") {
        return `${family.work} ${Math.round(1000 * value) / 10}% faster`;
    }
    const name = stat_names[family.stat] ?? family.stat.replaceAll("_", " ");
    if(family.flag) {
        return name;
    }
    if(family.type === "percent") {
        //most are below a percent (A5), so two decimals there
        return `${name} +${value < 0.01 ? Math.round(10000 * value) / 100 : Math.round(1000 * value) / 10}%`;
    }
    return `${name} +${value < 1 ? Math.round(1000 * value) / 1000 : value < 10 ? Math.round(100 * value) / 100 : Math.round(10 * value) / 10}`;
}

/**
 * @param {Object} item an equippable
 * @param {Array} [qualities] [low, high] for a crafting preview
 * @returns {String} HTML of its affixes (each with its roll, as a share of the best one), empty if it has none
 */
function create_affixes_tooltip(item, qualities) {
    if(!can_have_affixes(item)) {
        return "";
    }
    if(qualities?.length) {
        //a preview at other qualities: only how many affixes it would get
        const low = get_affix_counts(item.getRarity(qualities[0]));
        const high = get_affix_counts(item.getRarity(qualities[qualities.length - 1]));
        const low_count = low.ordinary + low.major;
        const high_count = high.ordinary + high.major;
        if(!low_count && !high_count) {
            return "";
        }
        //and the likeliest ones, which its materials steer (docs/affixes.md)
        const likely = get_likely_affixes({item, context: {awakened: is_awakened()}})
            .map(({family, share}) => `${family.name} ${Math.round(100 * share)}%`);
        return `<br><br>Affixes: ${low_count === high_count ? low_count : low_count + " - " + high_count}`
               + (likely.length ? `<br><span class="affix_likely">Likeliest: ${likely.join(", ")}</span>` : "");
    }
    if(!item.affixes?.length) {
        return "";
    }
    const tier = get_affix_tier(item);
    const rarity_multiplier = rarity_multipliers[item.getRarity()] || 1;
    //a major gives the item a title of its own (docs/affixes.md)
    const major = item.affixes.map(([id]) => affix_families[id]).find(family => family?.kind === "major");
    let html = major ? `<br><br><span class="item_affix_major item_major_title">~ ${major.name} ~</span>` : "";
    html += `<br><br>Affixes:`;
    item.affixes.forEach(([id, roll]) => {
        const family = affix_families[id];
        if(!family) {
            return;
        }
        const value = get_affix_value({family, roll, tier, rarity_multiplier});
        const label = family.kind === "major" ? `<b>${family.name}</b>` : family.name;
        html += `<br><span class="item_affix item_affix_${family.kind}">${label}: ${format_affix_effect(family, value)}</span> <span class="affix_roll">(${Math.round(100 * roll)}%)</span>`;
    });
    //reforging (A4)
    const reforge = get_reforge_state(item.affixes);
    if(reforge) {
        html += `<br><span class="affix_roll">${affix_families[reforge.id]?.name}: reforged ${reforge.reforges} time${reforge.reforges > 1 ? "s" : ""}`
              + `${reforge.pending ? ", offers waiting" : ""}</span>`;
    }
    return html;
}

/**
 * @param {Object} gem 
 * @returns {String} HTML of what the gem gives in each kind of socket
 */
function create_gem_tooltip(gem) {
    const tier = gem_tiers[gem.gem_tier];
    let html = `<br><br>Tier: ${tier?.name} (class ${tier?.class_id})<br>Set into:`;
    socket_categories.forEach(category => {
        const bonus = get_gem_bonus(gem.id, category);
        html += `<br>- ${socket_category_names[category]}: ${bonus ? format_gem_bonus(bonus) : "can't be set"}`;
    });
    const next_gem_id = get_next_gem_id(gem.id);
    if(next_gem_id) {
        html += `<br><br>${config.gem_fuse_count} can be fused into ${get_article(next_gem_id)} ${next_gem_id.toLowerCase()}`;
    }
    return html;
}

/**
 * @param {Object} params
 * @param {Item} params.item
 * @param {Object} params.options
 * @param {String} params.options.class_name
 * @param {String} params.options.trader
 * @param {Boolean} params.options.skip_quality
 * @param {Array} params.options.quality array with 1 or 2 values (1 - show only it, instead of item's; 2 - show start comparison between the two)
 */
/**
 * @param {Item} item
 * @param {String} region market region
 * @returns {String} html of the line about the region's demand for the item (data/market_demand.js), empty when it's normal
 */
function get_market_demand_note(item, region) {
    const demand = get_market_demand({item, region});
    let note = "";
    if(demand > 1.001) {
        note = `<br><span class="market_demand_high">Sells well here</span>`;
    } else if(demand < 0.999) {
        note = `<br><span class="market_demand_low">Sells poorly here</span>`;
    }
    if(is_item_in_market_rush(item, region)) {
        note += ` <span class="market_demand_rush">(wanted this week)</span>`;
    }
    return note;
}

/**
 * @param {String} [school] the school a focus favours (data/gems.js focus_affinities)
 * @returns {String} a line of a tooltip about it, empty if none
 */
function get_focus_affinity_text(school) {
    if(!school) {
        return "";
    }
    return `<br>Affinity: ${school} spells (+${Math.round(100 * config.focus_affinity_bonus)}% power)`;
}

function create_item_tooltip_content({item, options={}, is_trade = false}) {
    let item_tooltip = "";

    //different function used depending if its in trade (oh the horror...)
    const value_function = is_trade?"getValue":"getBaseValue";
    
    item_tooltip = `<b>${item.getDisplayName?.() ?? item.getName()}</b>`;
    if(item.description) {
        item_tooltip += `<br>${item.description}`;
    }

    let show_quality = item.quality && !options.skip_quality && item.use_quality;
    let quality = item.quality;
    if (show_quality && options?.quality && options.quality[0]) {
        quality = options.quality[0];
    }

    if(show_quality) {
        if(options?.quality?.length == 2) {
            const outline_class_1 = rarity_outlines[item.getRarity(options.quality[0])];
            const outline_class_2 = rarity_outlines[item.getRarity(options.quality[1])];
                
            item_tooltip += `<br><br><b>Quality: <span class="${outline_class_1}" style="color: ${rarity_colors[item.getRarity(options.quality[0])]}"> ${options.quality[0]}% </span> - <span class="${outline_class_2}" style="color: ${rarity_colors[item.getRarity(options.quality[1])]}"> ${options.quality[1]}% </span>`;
            item_tooltip += `<br>[<span class="${outline_class_1}" style="color: ${rarity_colors[item.getRarity(options.quality[0])]}">${item.getRarity(options.quality[0])}</span>-<span class="${outline_class_2}" style="color: ${rarity_colors[item.getRarity(options.quality[1])]}">${item.getRarity(options.quality[1])}</span>] </b>`;
        } else {
            const outline_class = rarity_outlines[item.getRarity(quality)];
                
            item_tooltip += `<br><br><b class="${outline_class}" style="color: ${rarity_colors[item.getRarity(quality)]}">Quality: ${quality}% [${item.getRarity(quality)}]</b>`;
        }
    }
    if(item.tags.unique) {
        item_tooltip += `<br><b class="item_unique outline_white">Unique</b>`;
    }

    //add stats if can be equipped
    if(item.item_type === "EQUIPPABLE") { 
        item_tooltip += `<br>Slot: <b>${item.equip_slot}</b>`;
        if(item.equip_slot === "weapon") {
            item_tooltip += `<br>Type: <b>${item.weapon_type}</b>`;
        }

        if(item.components) {
            let component_description = `<br><br><span class="item_component_list">`;
            const components = Object.keys(item.components);

            if (item.components) {
                //TODO future proof by looping through all components, not just static 2
                component_description += `[${item_templates[item.components[components[0]]].name}]`;
                if(!item.components[components[1]]) {
                    component_description += `<br>+<br>no [${components[1]}]`;
                } else {
                    component_description += `<br>+<br>[${item_templates[item.components[components[1]]].name}]`;
                }
            }

            component_description += `</span>`;
            item_tooltip += component_description;
        }

        if(show_quality && options?.quality?.length == 2) {
            if(item.getAttack) {
                item_tooltip += 
                    `<br><br>Attack: ${round(item.getAttack(options.quality[0]))} - ${round(item.getAttack(options.quality[1]))}`;
                if(item.tags["focus weapon"]) {
                    item_tooltip += `<br>Focus power: ${item.getFocusPower(options.quality[0])} - ${item.getFocusPower(options.quality[1])}` + get_focus_affinity_text(item.getFocusSchool());
                }
            } else if(item.getDefense) { 
                item_tooltip += 
                    `<br><br>Defense: ${round(item.getDefense(options.quality[0]))} - ${round(item.getDefense(options.quality[1]))}`;
            } else if (item.offhand_type === "shield") {
                const block_multiplier = item.tags.ignore_skill ? character.getStats().total_multiplier.block_strength : 1;
                item_tooltip += 
                    `<br><br>Can block up to: ${round(item.getShieldStrength(options.quality[0])*block_multiplier)} - ${round(item.getShieldStrength(options.quality[1])*block_multiplier)} damage [base: ${item.getShieldStrength(options.quality[0])}-${item.getShieldStrength(options.quality[1])}]`;
            }

            const equip_stats_0 = item.getStats(options.quality[0]);
            const equip_stats_1 = item.getStats(options.quality[1]);
            if(Object.keys(equip_stats_0).length > 0) {
                item_tooltip += `<br>`;
            }
            Object.keys(equip_stats_0).forEach(effect_key => {
                if(equip_stats_0[effect_key].flat != null) {
                    item_tooltip += 
                    `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: +${equip_stats_0[effect_key].flat} - ${equip_stats_1[effect_key].flat}`;
                }
                if(equip_stats_0[effect_key].multiplier != null) {
                    item_tooltip += 
                    `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: x${equip_stats_0[effect_key].multiplier ?? 1} - ${equip_stats_1[effect_key].multiplier ?? 1}`;
                }
            });
        } else {
            if(item.getAttack) {
                item_tooltip += 
                    `<br><br>Attack: ${Math.round(10*item.getAttack())/10}`;
                if(item.tags["focus weapon"]) {
                    item_tooltip += `<br>Focus power: ${item.getFocusPower()}` + get_focus_affinity_text(item.getFocusSchool());
                }
            } else if(item.getDefense) { 
                item_tooltip += 
                `<br><br>Defense: ${Math.round(10*item.getDefense())/10}`;
            } else if(item.offhand_type === "shield") {
                if(item.tags.ignore_skill) {
                    item_tooltip += 
                `<br><br>Can block up to: ${Math.round(10*item.getShieldStrength())/10} damage [unaffected by skill]`;
                } else {
                    item_tooltip += 
                `<br><br>Can block up to: ${Math.round(10*item.getShieldStrength()*(character.getStats().total_multiplier.block_strength))/10} damage [base: ${item.getShieldStrength()}]`;
                }
            }

            const equip_stats = item.getStats();
            if(Object.keys(equip_stats).length > 0) {
                item_tooltip += `<br>`;
            }
            Object.keys(equip_stats).forEach(function(effect_key) {

                if(equip_stats[effect_key].flat != null) {
                    const sign = equip_stats[effect_key].flat > 0?"+":"";
                        item_tooltip +=
                    `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: ${sign}${equip_stats[effect_key].flat}`;
                }
                if(equip_stats[effect_key].multiplier != null) {
                        item_tooltip +=
                    `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: x${equip_stats[effect_key].multiplier}`;
                    }
                });
        }
        const equip_bonus_skill_levels = item.getBonusSkillLevels();
        if(Object.keys(equip_bonus_skill_levels).length > 0) {
            item_tooltip += `<br>`;
        }
        Object.keys(equip_bonus_skill_levels).forEach(skill_key => {
            if(skill_key.includes("category_")) {
                item_tooltip +=  `<br>${skill_key} skills level: +${equip_bonus_skill_levels[skill_key]}`;
            } else {
                item_tooltip += `<br>${skills[skill_key].getName()} level: +${equip_bonus_skill_levels[skill_key]}`;
            }
        });

        item_tooltip += create_affixes_tooltip(item, show_quality ? options?.quality : null);
        item_tooltip += create_sockets_tooltip(item, show_quality ? options?.quality : null);
    }

    if(item.tags.gem) {
        item_tooltip += create_gem_tooltip(item);
    }

    if(item.component_stats) {
        if(item.component_tier) {
            item_tooltip += `<br><br>Component tier: ${item.component_tier}`;
        }
        if(Object.keys(item.component_stats).length > 0 || item?.attack_value !== 0 || item?.attack_multiplier !== 1 || item?.defense_value !== 0) {
            item_tooltip += `<br><br>Basic stats: `;
        }
        if(item?.attack_value) {
            item_tooltip += `<br>Attack power: +${item.attack_value}`;
        }
        if(item?.attack_multiplier && item.attack_multiplier !== 1) {
            item_tooltip += `<br>Size-specific attack power: x${item.attack_multiplier}`;
        }
        if(item.tags.focus) {
            item_tooltip += `<br>Focus power: ${item.focus_power}` + get_focus_affinity_text(item.focus_school);
        }
        if(item?.defense_value) {
            item_tooltip += `<br>Defense: +${item.defense_value}`;
        }

        Object.keys(item.component_stats).forEach(function(effect_key) {
            if(item.component_stats[effect_key].flat != null) {
                const sign = item.component_stats[effect_key].flat > 0?"+":"";
                item_tooltip += 
                `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: ${sign}${item.component_stats[effect_key].flat}`;
            }
            if(item.component_stats[effect_key].multiplier != null) {
                item_tooltip += 
                `<br>${capitalize_first_letter(effect_key).replace("_"," ")}: x${item.component_stats[effect_key].multiplier}`;
            }
        });
    }

    //for singular tooltips (i.e. not ones in crafting), add comparison with worn item
    if(!(options?.quality?.length > 1)) {
        item_tooltip += create_equipment_comparison(item, quality);
    }

    if(item?.base_size) {
        item_tooltip += `<br><br>Size: ${item.getSize()}cm`;
    }

    if (item.effects?.length > 0) {
        item_tooltip += "<br><br>Effects: "

        for (let i = 0; i < item.effects.length; i++) {
            item_tooltip += create_effect_tooltip({ effect_name: item.effects[i].effect, duration: item.effects[i].duration, add_bonus: true }).outerHTML;
        }
    }

    if(item.heals_wounds) {
        item_tooltip += `<br><br>Closes ${item.heals_wounds > 1 ? item.heals_wounds + " wounds" : "one wound"}`;
    }
    if(item.cleanses) {
        item_tooltip += "<br><br>Washes away venoms, curses and other harmful effects";
    }

    if (item.item_type === "BOOK") {
        if(!item.isFinished()) {
            item_tooltip += `<br><br>Time to read: ${item.getRemainingTime()} minutes`;
        }
        else {
            item_tooltip += `<br><br>Reading it provided ${character.name} with:`;
            if(Object.keys(book_stats[item.name].bonuses).length > 0) {
                item_tooltip += `<br>- ${format_bonuses(book_stats[item.name].bonuses)}`;
            }
            if(book_stats[item.name].rewards?.skills) {
                if(book_stats[item.name].rewards.skills.length == 1) {
                    item_tooltip += `<br>- a new skill`;
                } else {
                    item_tooltip += `<br>- new skills`;
                }
            }
            if(book_stats[item.name].rewards?.recipes) {
                if(book_stats[item.name].rewards.recipes.length == 1) {
                    item_tooltip += `<br>- a new recipe`;
                } else {
                    item_tooltip += `<br>- new recipes`;
                }
            }
            if(item.flavor_description) {
                item_tooltip += `<br><br><span class="italic">"${item.flavor_description}"</span>`;
            }
            if(item.additional_description) {
                item_tooltip += `<br><br><span>${item.additional_description}</span>`;
            }
        }
        
    }

    if(item.material_type) {
        item_tooltip += `<br><br>Material type: ${item.material_type}`;
    }

    if(!item.quality || !item.use_quality) {
        const count_in_main = character.getItems()[item.getInventoryKey()]?.count;

        if(count_in_main) {
            item_tooltip += `<br><br>Count in player inventory: ${count_in_main}`;
            //always show how much player currently has in inventory; this makes it easier to find (with no need for scrolling) when buying, crafting, or taking out of storage
        }
    }

    if(!item.tags.unique && item.getBaseValue()) {
        if(!options.skip_quality && options?.quality?.length == 2) { 
            //ignore quality, instead use quality passed as param
            item_tooltip += `<br><br>Value: ${format_money(
            round_item_price(
                item[value_function]({quality:options.quality[0], region:current_location?.market_region, is_selling: !options.trader})))} - ${format_money(round_item_price(item.getBaseValue({quality:options.quality[1]})
            ))}`;
        } else {
            item_tooltip += `<br><br>Value: ${format_money(round_item_price(item[value_function]({quality, region:current_location?.market_region, multiplier: ((options && options.trader) ? NPCRegistry.get(current_trader).getTraderComponent().getProfitMargin(current_location.market_region) : 1), is_selling: !options?.trader})))}`;
            if(item.saturates_market) {
                //before saturation, but with the region's demand (data/market_demand.js)
                const demand = (is_trade && current_location?.market_region) ? get_market_demand({item, region: current_location.market_region, is_selling: !options?.trader}) : 1;
                item_tooltip += ` [originally ${format_money(round_item_price(item.getBaseValue({quality, region:current_location?.market_region}) * ((options && options.trader) ? NPCRegistry.get(current_trader).getTraderComponent().getProfitMargin(current_location.market_region) : 1) * demand || 1))}]`
            }
        }
        if(is_trade && current_location?.market_region) {
            item_tooltip += get_market_demand_note(item, current_location.market_region);
        }
    }

    return item_tooltip;
}

function xp_target_name(target) {
    if(target === "all" || target === "hero" || target === "all_skill") {
        return target.replace("_", " ");
    }
    if(target.includes("category_")) {
        return target.replace("category_", "") + " skills";
    }
    if(!skills[target]) {
        console.warn(`An xp multiplier names "${target}", which is not a skill, a category`
            + ` or an aggregate.`);
        return target;
    }
    return skills[target].getName();
}

/** 
 * @param {Object} item_effect from item effects[]
 */

function create_effect_tooltip({effect_name, duration, add_bonus=false}) {
    const effect = effect_templates[effect_name];
    const tooltip = document.createElement("div");

    let tooltip_html_content = "";

    tooltip.classList.add("active_effect_tooltip");

    const name_span = document.createElement("span");
    name_span.classList.add("active_effect_name");
    insert_HTML(name_span, `'${effect.name}' : `);
    const duration_span = document.createElement("span");
    duration_span.classList.add("active_effect_duration");
    duration_span.innerText = ""+ format_time({time: {minutes: duration}});
    const top_div = document.createElement("div");
    top_div.classList.add("active_effect_name_and_duration");
    top_div.appendChild(name_span);
    top_div.appendChild(duration_span);
    tooltip.appendChild(top_div);

    if(effect.description) {
        const description_p = document.createElement("div");
        description_p.classList.add("active_effect_description");
        description_p.innerText = effect.description;
        tooltip.appendChild(description_p);
    }

    const effects_div = document.createElement("div");

    let effects;
    if(add_bonus) {
        effects = character.getEffectWithBonuses(effect);
    } else {
        effects = effect.effects;
    }

    for(const [key, stat_value] of Object.entries(effects.stats)) {
        tooltip_html_content += `<br>${capitalize_first_letter(stat_names[key])}`;
        
        let flat = false;
        if(stat_value.flat) {
            const sign = stat_value.flat > 0? "+":"";
            tooltip_html_content += `: ${sign}${Math.round(100*stat_value.flat)/100}`;
            flat = true;

            
        }
        if(stat_value.multiplier) {
            if(flat) {
                tooltip_html_content += `, x${Math.round(100*stat_value.multiplier)/100}`;
            } else {
                tooltip_html_content += `: x${Math.round(100*stat_value.multiplier)/100}`;
            }
        }
    }

    
    const xp_multipliers = Object.keys(effects.xp_multipliers);
    if(xp_multipliers.length > 0) {
        //Same three cases models/skill.js handles, including category_ - which this copy
        //did not, so a category target would have asked the skill registry for it.
        const name = capitalize_first_letter(xp_target_name(xp_multipliers[0]));
        if(tooltip_html_content || tooltip.innerText) {
            tooltip_html_content += `<br>${name} xp gain: x${effects.xp_multipliers[xp_multipliers[0]]}`;
        } else {
            tooltip_html_content = `${name} xp gain: x${effects.xp_multipliers[xp_multipliers[0]]}`;
        }
        for(let i = 1; i < xp_multipliers.length; i++) {
            let name;
            if(xp_multipliers[i] !== "all" && xp_multipliers[i] !== "hero" && xp_multipliers[i] !== "all_skill") {
                name = skills[xp_multipliers[i]].getName();
            } else {
                name = xp_multipliers[i].replace("_"," ");
            }
            tooltip_html_content += `<br>${name} xp gain: x${effects.xp_multipliers[xp_multipliers[i]]}`;
        }
    }

    //magic at work (M7, src/work.js)
    if(effect.work) {
        const work_lines = describe_effect_work(effect.work);
        if(work_lines.length) {
            tooltip_html_content += (tooltip_html_content ? "<br>" : "") + work_lines.join("<br>");
        }
    }

    insert_HTML(tooltip, tooltip_html_content);
    tooltip.appendChild(effects_div);
    return tooltip;
}

/**
 * @param {Object} work an effect's `work` part (M7, src/work.js)
 * @returns {Array} lines that describe it, e.g. "Mining time: x0.8 (in the dark)"
 */
function describe_effect_work(work) {
    const lines = [];
    const dark = work.in_the_dark ? " (in the dark)" : "";
    Object.keys(work.gathering || {}).forEach(activity_id => {
        const name = activity_id === "all" ? "Gathering" : capitalize_first_letter(activities[activity_id]?.name || activity_id);
        lines.push(`${name} time: x${Math.round(100*work.gathering[activity_id])/100}${dark}`);
    });
    Object.keys(work.station_tiers || {}).forEach(category => {
        lines.push(`${capitalize_first_letter(translate("ui " + category))} stations: ${translate("word tier")} +${work.station_tiers[category]}`);
    });
    if(work.garden_growth) {
        lines.push(`Garden growth: x${Math.round(100*work.garden_growth)/100}`);
    }
    return lines;
}

/**
 * @param {String} activity_id
 * @returns {String} " (quickened by Light, Deep sight)" when effects speed up that gathering now, else ""
 */
function get_gathering_work_text(activity_id) {
    const names = get_gathering_work_effects(activity_id).map(effect_id => effect_templates[effect_id]?.name || effect_id);
    if(is_gathering_quickened_by_equipment(activity_id)) {
        names.push("your gear");
    }
    return names.length ? ` (quickened by ${names.join(", ")})` : "";
}

function end_activity_animation(remove) {
    clearInterval(activity_anim);
    const div = document.getElementById("action_status_div");
    if(remove && div) {
        clear_HTML_content(div);
    }
}

/**
 * writes message to the message log; automatically swaps "%HeroName%" for player character name
 * @param {String} message_to_add text to display
 * @param {String} message_type used for adding proper class to html element
 */
 function log_message(message_to_add, message_type) {
    if(typeof message_to_add === 'undefined') {
        return;
    }

    message_to_add = message_to_add.replaceAll("%HeroName%", character.name).replaceAll("\n","<br>");
    //message_to_add = message_to_add.replaceAll("%HeroName%", character.name).replaceAll("<br>","\n");

    let message = document.createElement("div");
    message.classList.add("message_common");
    if(message_type) {
        message.dataset.message_type = message_type; //the phone layout lights the tab that the message is about (index.html)
    }

    let class_to_add = "message_default";
    let group_to_add = "message_events";

    //selects proper class to add based on argument
    switch(message_type) {
        case "enemy_defeated":
            class_to_add = "message_victory";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "hero_defeat":
            class_to_add = "message_hero_defeated";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "enemy_attacked":
            class_to_add = "message_enemy_attacked";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "enemy_attacked_critically":
            class_to_add = "message_enemy_attacked_critically";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "hero_attacked":
            class_to_add = "message_hero_attacked";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "hero_missed":
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;
        case "hero_blocked":
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;    
        case "enemy_missed":
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;    
        case "hero_attacked_critically":
            class_to_add = "message_hero_attacked_critically";
            group_to_add = "message_combat";
            message_count.message_combat += 1;
            break;

        case "combat_loot":
            class_to_add = "message_items_obtained";
            group_to_add = "message_loot";
            message_count.message_loot += 1;
            break;
        case "gathered_loot":
            class_to_add = "message_items_obtained";
            group_to_add = "message_loot";
            message_count.message_loot += 1;
            break;
        case "total_gathered_loot":
            class_to_add = "message_total_items_obtained";
            group_to_add = "message_loot";
            message_count.message_loot += 1;
            break;
        case "location_reward":
            group_to_add = "message_loot";
            message_count.message_loot += 1;
            break;
        case "location_xp_reward":
            group_to_add = "message_loot";
            message_count.message_loot += 1;
            break;
        case "skill_raised":
            class_to_add = "message_skill_leveled_up";
            group_to_add = "message_unlocks";
            message_count.message_unlocks += 1;
            break;
        case "level_up":
            group_to_add = "message_unlocks";
            message_count.message_unlocks += 1;
            break;
        case "activity_unlocked": 
            //currently uses default style class
            group_to_add = "message_unlocks";
            message_count.message_unlocks += 1;
            break;
        case "location_unlocked":
            class_to_add = "message_location_unlocked";
            group_to_add = "message_unlocks";
            message_count.message_unlocks += 1;
            break;
        case "dialogue_unlocked":
            group_to_add = "message_unlocks";
            message_count.message_unlocks += 1;
            break;

        case "message_travel":
            class_to_add = "message_travel";
            group_to_add = "message_events";
            message_count.message_events += 1;
            break;
        case "export_reward":
            class_to_add = "message_export_reward";
            group_to_add = "message_events";
            message_count.message_events += 1;
            break;
        case "activity_finished":
            group_to_add = "message_events";
            message_count.message_events += 1;
            break;
        case "activity_money":
            group_to_add = "message_events";
            message_count.message_events += 1;
            break;
        case "notification":
            message_count.message_events += 1;
            group_to_add = "message_events";
            class_to_add = "message_notification";
            break;
        case "background":
            message_count.message_background +=1;
            group_to_add = "message_background";
            break;
        case "crafting":
            message_count.message_crafting +=1;
            group_to_add = "message_crafting";
            break;
        case "workers":
            //hired workers (docs/workers.md): arrivals, full stockpiles, an empty purse, departures
            message_count.message_workers +=1;
            group_to_add = "message_workers";
            break;
        case "message_critical":
            message_count.message_events += 1;
            group_to_add = "message_events";
            class_to_add = "message_critical";
            break;
    }

    if(dynamic_loot_message_types[message_type] && game_options.do_dynamic_loot_message) {
        if(dynamic_loot_message) {
            dynamic_loot_message.remove();
            message_count.message_loot--; //count gets increased in the other place, so this is necessary to balance it (since the actual message number stays unchanged in this case)
        }

        dynamic_loot_message = message;
    }

    if(dynamic_clear_message_types[message_type] && game_options.do_dynamic_loot_message) {
        if(dynamic_clear_message) {
            dynamic_clear_message.remove();
            message_count.message_loot--; //same as above
        }

        dynamic_clear_message = message;
    }

    if(group_to_add === "message_combat" && message_count.message_combat > 80
    || group_to_add === "message_loot" && message_count.message_loot > 28
    || group_to_add === "message_unlocks" && message_count.message_unlocks > 40
    || group_to_add === "message_events" && message_count.message_events > 40
    || group_to_add === "message_background" && message_count.message_background > 28
    || group_to_add === "message_crafting" && message_count.message_crafting > 28
    || group_to_add === "message_workers" && message_count.message_workers > 28
    ) {
        // find first child with specified group
        // delete it
        message_log.removeChild(message_log.getElementsByClassName(group_to_add)[0]);
        message_count[group_to_add]--;
    }
        
    message.classList.add(class_to_add, group_to_add);
    set_HTML(message, message_to_add);
    //message.innerText = message_to_add;
    insert_HTML(message, "<div class='message_border'> </>");

    message_log.appendChild(message);

    const button_id = group_to_add.replace("_","_show_"); //not the best way but likelihood of the ids being changed is quite low
    if(document.getElementById(button_id).classList.contains("active_selection_button")) {
        //scroll the message log but only if added message is in a not hidden category
        message_log.scrollTop = message_log.scrollHeight;
    }
    
}

function unassign_dynamic_messages() {
    dynamic_loot_message = null;
    dynamic_clear_message = null;
}

function format_bonuses(bonuses) {
    let formatted = '';

    if(bonuses.stats) {
        let temp = '';
        Object.keys(bonuses.stats).forEach(stat => {
            if(bonuses.stats[stat].flat) {
                if(formatted) {
                    formatted += `, +${bonuses.stats[stat].flat} ${stat_names[stat]}`;
                } else {
                    formatted = `+${bonuses.stats[stat].flat} ${stat_names[stat]}`;
                }
            }
            if(bonuses.stats[stat].multiplier) {
                if(temp) {
                    temp += `, x${bonuses.stats[stat].multiplier} ${stat_names[stat]}`;
                } else {
                    temp = `x${bonuses.stats[stat].multiplier} ${stat_names[stat]}`;
                }
            }
        });

        if(formatted) {
            if(temp) {
                formatted += ", " + temp;
            }
        } else {
            formatted = temp;
        }
    }

    if(bonuses.xp_multipliers) {
        const xp_multipliers = Object.keys(bonuses.xp_multipliers);
        const name = xp_target_name(xp_multipliers[0]);

        if(formatted) {
            formatted += `, x${bonuses.xp_multipliers[xp_multipliers[0]]} ${name} xp gain`;
        } else {
            formatted = `x${bonuses.xp_multipliers[xp_multipliers[0]]} ${name} xp gain`;
        }
        for(let i = 1; i < xp_multipliers.length; i++) {
            let name;
            if(xp_multipliers[i] !== "all" && xp_multipliers[i] !== "hero" && xp_multipliers[i] !== "all_skill") {
                name = skills[xp_multipliers[i]].getName();
            } else {
                name = xp_multipliers[i].replace("_"," ");
            }
            formatted += `, x${bonuses.xp_multipliers[xp_multipliers[i]]} ${name} xp gain`;
        }
    }

    return formatted;
}

function clear_message_log() {
    clear_HTML_content(message_log);
}

/**
 * @param {Array} loot_list [{item, count},...] 
 */
function log_loot({loot_list, is_combat=false, is_a_summary=false, is_dynamic=false}) {

    let message;
    let message_type;
    if(is_combat) {
        message_type = "combat_loot";
        message = 'Looted "';
    } else if(is_a_summary) {
        message_type = "total_gathered_loot";
        message = 'Gained in total: "';
    } else {
        message_type = "gathered_loot";
        message = 'Gained "';
    }

    const recent_loot = Object.values(loot_list.recent);
    const total_loot = Object.values(loot_list.total);

    if(recent_loot.length == 0) {
        //if dynamic is enabled, it will already be displayed; if not, there's nothing to display anyway
        return;
    }

    const loot_to_use = is_dynamic?total_loot:recent_loot;
    let gains_msg = is_dynamic?`(+${recent_loot[0].item_count})`:"";

    let item;
    if(loot_to_use[0].item_id) {
        item = item_templates[loot_to_use[0].item_id];
    } else if(loot_to_use[0].item_key) {
        item = getItemFromKey(loot_to_use[0].item_key);
    }

    message += item.getName() + `" x` + loot_to_use[0].item_count + gains_msg;

    if(loot_to_use.length > 1) {
        for(let i = 1; i < loot_to_use.length; i++) {
            gains_msg = is_dynamic&&recent_loot[i]?`(+${recent_loot[i].item_count})`:"";

            if(loot_to_use[i].item_id) {
                item = item_templates[loot_to_use[i].item_id];
            } else if(loot_to_use[i].item_key) {
                item = getItemFromKey(loot_to_use[i].item_key);
            }
            message += (`, "` + item.getName() + `" x` + loot_to_use[i].item_count + gains_msg);
        }
    }
    
    log_message(message, message_type);
}

function log_location_xp(current_xp, location_name) {
    log_message(`Obtained a total of ${current_xp.total}xp (${current_xp.recent}xp x${current_xp.count}) for clearing ${location_name}`, "location_xp_reward");
}


/**
 * Originally created for activities, despite the name, but is now used for actions as well.
 * @param {Object} settings 
 */
function start_activity_animation(settings) {
    end_activity_animation();
    activity_anim = setInterval(() => { //sets a tiny little "animation" for activity text
        const action_status_div = document.getElementById("action_status_div");
        
        //small safeguard in case something clears out activity without cancelling the animation
        if(!action_status_div) {
            end_activity_animation();
            return;
        }
        let end = "";
        if(action_status_div.innerText.endsWith("...")) {
            end = "...";
        } else if(action_status_div.innerText.endsWith("..")) {
            end = "..";
        } else if(action_status_div.innerText.endsWith(".")) {
            end = ".";
        }

        if(settings?.book_title) {
            const html_content = action_status_div.innerText;
            set_HTML(action_status_div, html_content.split(",")[0] + `, ${format_reading_time(item_templates[settings.book_title].getRemainingTime())} left` + end);
        }

        if(end.length < 3){
            insert_HTML(action_status_div, ".");
        } else {
            const html_content = action_status_div.innerText;
            set_HTML(action_status_div, html_content.substring(0, html_content.length - 3));
        }

     }, 600);
}

function update_displayed_trader() {
    action_div.style.display = "none";
    trade_div.style.display = "inherit";
    document.getElementById("trader_cost_mult_value").textContent = `${Math.round(100 * (NPCRegistry.get(current_trader).getTraderComponent().getProfitMargin(current_location.market_region)))}%`
    update_displayed_market_rush();
    update_displayed_trader_inventory();
}

/**
 * the weekly rush of the trader's market region, if there's one this week (data/market_demand.js)
 */
function update_displayed_market_rush() {
    const rush_div = document.getElementById("trader_market_rush");
    if(!rush_div) {
        return;
    }
    const rush = get_market_rush();
    if(current_location?.market_region && rush.region === current_location.market_region) {
        rush_div.textContent = `Wanted this week: ${rush.material_type} (×${rush.multiplier} when sold)`;
        rush_div.style.display = "block";
    } else if(regression_state.memories?.["Market rushes"]) {
        //the "Atlas of markets" (book) gives the memory: the rush of another region
        rush_div.textContent = `Wanted this week in the ${rush.region}: ${rush.material_type} (×${rush.multiplier} when sold there)`;
        rush_div.style.display = "block";
    } else {
        rush_div.textContent = "";
        rush_div.style.display = "none";
    }
}

function update_displayed_storage() {
    action_div.style.display = "none";
    storage_div.style.display = "inherit";
    update_displayed_storage_inventory();
}

function update_displayed_money() {
    set_HTML(document.getElementById("money_div"), `Your purse contains: ${format_money(character.money)}`);
}

function update_displayed_total_price(total_price) {
    set_HTML(document.getElementById("trade_price_value"), format_money(total_price));
}

/**
 * 
 * @returns {HTMLElement}
 */
function create_trade_buttons() {

    const trade_buttons = document.createElement("div");
    trade_buttons.classList.add("trade_ammount_buttons");

    const trade_button_5 = document.createElement("div");
    trade_button_5.classList.add("trade_ammount_button");
    trade_button_5.innerText = "5";
    trade_button_5.setAttribute("data-trade_ammount", 5);
    trade_buttons.appendChild(trade_button_5);

    const trade_button_10 = document.createElement("div");
    trade_button_10.classList.add("trade_ammount_button");
    trade_button_10.innerText = "10";
    trade_button_10.setAttribute("data-trade_ammount", 10);
    trade_buttons.appendChild(trade_button_10);

    const trade_button_max = document.createElement("div");
    trade_button_max.classList.add("trade_ammount_button");
    trade_button_max.innerText = "all";
    trade_button_max.setAttribute("data-trade_ammount", Infinity);
    trade_buttons.appendChild(trade_button_max);
    
    return trade_buttons;
}

function sort_displayed_inventory({sort_by, target = "character", change_direction = false}) {
    let plus;
    let minus;


    if (sort_by) {
        if(change_direction) {
            if(sort_by === inventory_sorting[target]) {
                if(inventory_sorting_direction[target] === "asc") {
                    inventory_sorting_direction[target] = "desc";
                } else {
                    inventory_sorting_direction[target] = "asc";
                }
            } else {
                inventory_sorting_direction[target] = "asc";
            }
        }
    }
    else {
        sort_by = inventory_sorting[target];
    }

    //target = trader_inventory_div;
    plus = inventory_sorting_direction[target]==="asc"?1:-1;
    minus = inventory_sorting_direction[target]==="asc"?-1:1;
    inventory_sorting[target] = sort_by || "name";


    if(target === "trader") {
        target = trader_inventory_div;
    } else if(target === "character") {
        target = inventory_div;
    } else if(target === "storage"){
        target = storage_inventory_div;
    } else {
        console.warn(`Something went wrong, no such inventory as '${target}'`);
        return;
    }

    [...target.children].sort((a,b) => {
        //equipped items on top
        if(a.classList.contains("equipped_item_control") && !b.classList.contains("equipped_item_control")) {
            return -1;
        } else if(!a.classList.contains("equipped_item_control") && b.classList.contains("equipped_item_control")){
            return 1;
        } 

        //traded items on bottom
        if(a.classList.contains("item_to_trade") && !b.classList.contains("item_to_trade")) {
            return 1;
        } else if(!a.classList.contains("item_to_trade") && b.classList.contains("item_to_trade")) {
            return -1;
        }

        //equippables below non-equippables
        if(a.classList.contains("character_item_equippable") && !b.classList.contains("character_item_equippable")) {
            return 1;
        } else if(!a.classList.contains("character_item_equippable") && b.classList.contains("character_item_equippable")){
            return -1;
        } 
        if(a.classList.contains("trader_item_equippable") && !b.classList.contains("trader_item_equippable")) {
            return 1;
        } else if(!a.classList.contains("trader_item_equippable") && b.classList.contains("trader_item_equippable")){
            return -1;
        } 
        if(a.classList.contains("storage_item_equippable") && !b.classList.contains("storage_item_equippable")) {
            return 1;
        } else if(!a.classList.contains("storage_item_equippable") && b.classList.contains("storage_item_equippable")){
            return -1;
        } 

        //components below non-components
        if(a.children[0].children[0].children[0].innerText === "[Comp]" && b.children[0].children[0].children[0].innerText !== "[Comp]") {
            return 1;
        } else if(a.children[0].children[0].children[0].innerText !== "[Comp]" && b.children[0].children[0].children[0].innerText === "[Comp]") {
            return -1;
        }

        //books below non-books
        if(a.children[0].children[0].children[0].innerText === "[Book]" && b.children[0].children[0].children[0].innerText !== "[Book]") {
            return 1;
        } else if(a.children[0].children[0].children[0].innerText !== "[Book]" && b.children[0].children[0].children[0].innerText === "[Book]") {
            return -1;
        }


        const slot_a = a.dataset.item_slot;
        const slot_b = b.dataset.item_slot;
        /*
        //tools above non-tools
        if(!tool_slots.includes(slot_a) && tool_slots.includes(slot_b)) {
            return 1;
        } else if(tool_slots.includes(slot_a) && !tool_slots.includes(slot_b)){
            return -1;
        }
        */
        
        //other items by properties, name or otherwise by value
        if(sort_by === "type") {
            //slot
            
            if(slot_a != slot_b) { 
                return Object.keys(equipment_slots_divs).indexOf(a.dataset.item_slot) - Object.keys(equipment_slots_divs).indexOf(b.dataset.item_slot);
            }

            //usable
            if(a.classList.contains("character_item_usable") != b.classList.contains("character_item_usable")) {
                return b.classList.contains("character_item_usable") > a.classList.contains("character_item_usable") ? plus : minus;
            }
            if(a.classList.contains("trader_item_usable") != b.classList.contains("trader_item_usable")) {
                return b.classList.contains("trader_item_usable") > a.classList.contains("trader_item_usable") ? plus : minus;
            }
            if(a.classList.contains("storage_item_usable") != b.classList.contains("storage_item_usable")) {
                return b.classList.contains("storage_item_usable") > a.classList.contains("storage_item_usable") ? plus : minus;
            }

            let item_template_a = null;
            let item_template_b = null;

            if (target === inventory_div) {
                item_template_a = item_templates[JSON.parse(a.dataset.character_item).id];
                item_template_b = item_templates[JSON.parse(b.dataset.character_item).id];
            }
            else if (target === trader_inventory_div) {
                item_template_a = item_templates[JSON.parse(a.dataset.trader_item).id];
                item_template_b = item_templates[JSON.parse(b.dataset.trader_item).id];
            }
            else if (target === storage_inventory_div) {
                item_template_a = item_templates[JSON.parse(a.dataset.storage_item).id];
                item_template_b = item_templates[JSON.parse(b.dataset.storage_item).id];
            }

            if (item_template_a && item_template_b) {
                if (item_template_a.material_type != item_template_b.material_type) { 
                    return item_template_a.material_type > item_template_b.material_type ? plus : minus;
                }
                if (item_template_a.component_type != item_template_b.component_type) { 
                    return item_template_a.component_type > item_template_b.component_types ? plus : minus;
                }
                if (item_template_a.component_tier != item_template_b.component_tier) { 
                    return item_template_a.component_tier > item_template_b.component_tier ? plus : minus;
                }
                if (item_template_a.item_tier != item_template_b.item_tier) { 
                    return item_template_a.item_tier > item_template_b.item_tier ? plus : minus;
                }
            }

            //...otherwise, fall back to sorting by name in the parts below
        }

        if(sort_by === "name" || sort_by === "type") {
            const name_a = a.querySelector(".item_name").innerText.toLowerCase().replaceAll('"',"");
            const name_b = b.querySelector(".item_name").innerText.toLowerCase().replaceAll('"',"");
            if(name_a > name_b) {
                return plus;
            } else if(name_a < name_b) {
                return minus;
            } else {
                //if same name, sort based on quality 
                //works similar to sorting by value but is more precise
                //(shouldn't be possible to reach this for quality-less items)
                let value_a = Number.parseInt(a.dataset.item_quality);
                let value_b = Number.parseInt(b.dataset.item_quality);
                
                if(value_a > value_b) {
                    return plus;
                } else {
                    return minus;
                }
            }

        } else {
            
            let value_a = Number.parseInt(a.getAttribute(`data-item_value`));
            let value_b = Number.parseInt(b.getAttribute(`data-item_value`));
      
            if(value_a > value_b) {
                return plus;
            } else {
                if(value_a === value_b && "item_quality" in a.dataset && "item_quality" in b.dataset) {
                    if(Number.parseInt(a.dataset.item_quality) > Number.parseInt(b.dataset.item_quality)) {
                        return plus;
                    } else {
                        return minus;
                    }
                }
                return minus;
            }
        }
    }).forEach(node => target.appendChild(node));
}

function update_displayed_trader_inventory({item_key, trader_sorting="name", sorting_direction="asc", was_anything_new_added=false} = {}) {
    const trader = NPCRegistry.get(current_trader).getTraderComponent();
    const inventory = trader.getTradeInventory();

    //removal of unneeded divs
    if(!item_key){
        Object.keys(trader_item_divs).forEach(div_key => {
            if(!inventory[div_key]) {
                trader_item_divs[div_key].remove();
                delete trader_item_divs[div_key];
            }
        });
        Object.keys(item_selling_divs).forEach(div_key => {
            if(to_sell.items.filter(x => x.item_key === div_key).length === 0){
                //not in trade list - remove
                item_selling_divs[div_key].remove();
                delete item_selling_divs[div_key];
            }
        });
    }

    //creation of missing divs and updating of others

    if(item_key) {
        //key passed -> deal only with this singular item
        let item_count = inventory[item_key].count;

        //find if item is in to_buy, if so then grab the count and subtract it
        for(let i = 0; i < to_buy.items.length; i++) {
                if(item_key === to_buy.items[i].item_key) {
                    item_count -= Number(to_buy.items[i].count);

                    if(item_count == 0) {
                        trader_item_divs[item_key]?.remove();
                        delete trader_item_divs[item_key];
                        return;
                    }
                    if(item_count < 0) {
                        //shouldn't be possible to reach but who knows
                        throw new Error('Something is wrong with trader item count');
                    }
                    break;
                }
        }

        was_anything_new_added = trader_item_divs[item_key];
        const item_div = create_inventory_item_div({key: item_key, item_count, target: "trader", is_trade: true});

        if(trader_item_divs[item_key]) {
            trader_item_divs[item_key].replaceWith(item_div);
            trader_item_divs[item_key] = item_div;
        } else {
            trader_item_divs[item_key] = item_div;
            trader_inventory_div.appendChild(item_div);
        }
    } else {
        //no key passed - go through all items

        //go through inventory items
        Object.keys(inventory).forEach(inventory_key => {
            let item_count = inventory[inventory_key].count;

            //find if item is in to_buy, if so then grab the count and subtract it
            for(let i = 0; i < to_buy.items.length; i++) {
                if(inventory_key === to_buy.items[i].item_key) {
                    item_count -= Number(to_buy.items[i].count);

                    if(item_count == 0) {
                        trader_item_divs[inventory_key]?.remove();
                        delete trader_item_divs[inventory_key];
                        return;
                    }
                    if(item_count < 0) {
                        //shouldn't be possible to reach but who knows
                        throw new Error('Something is wrong with trader item count');
                    }
                    break;
                }
            }

            if(!trader_item_divs[inventory_key]) {
                //item is not present in display, create a new one
                trader_item_divs[inventory_key] = create_inventory_item_div({key: inventory_key, item_count, target: "trader", is_trade: true});
                trader_inventory_div.appendChild(trader_item_divs[inventory_key]);
                was_anything_new_added = true;
            } else {
                //item is present
                
                //grab the displayed count
                let div_count = Number.parseInt(trader_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText.replace("x",""));
                if(Number.isNaN(div_count)) {
                    div_count = 0;
                }
                //compare displayed count with actual count, update display to proper value if they differ
                if(div_count != item_count) {
                    if(item_count > 1) {
                        trader_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ` x${item_count}`;
                    } else {
                        trader_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ``;
                    }
                }

                //overwrite tooltip (for displayed prices)
                const tooltip_div = trader_item_divs[inventory_key].querySelector(".item_tooltip");
                tooltip_div.replaceWith(create_item_tooltip(inventory[inventory_key].item, {trader: true}, true));

                const price_span = trader_item_divs[inventory_key].getElementsByClassName("item_value")[0];
                set_HTML(price_span, `${format_money(round_item_price(inventory[inventory_key].item.getValue({region: current_location.market_region, multiplier: (trader.getProfitMargin(current_location.market_region) || 1), is_selling: false})), true)}`);
            }
        });

        //go through to_sell items
        for(let i = 0; i < to_sell.items.length; i++) {
            const key = to_sell.items[i].item_key;
            if(!item_selling_divs[key]) {
                //item not present - add to display
                item_selling_divs[key] = create_inventory_item_div({target: "trader", trade_index: i, is_trade: true});
                trader_inventory_div.appendChild(item_selling_divs[key]);
            } else {
                //verify and update count
                
                let div_count = trader_item_divs[key]?.dataset.item_count ?? 0;

                let item_count = to_sell.items[i].count;
                if(div_count !== item_count) {
                    if(item_count > 1) {
                        item_selling_divs[key].getElementsByClassName("item_count")[0].innerText = ` x${item_count}`;
                    } else {
                        item_selling_divs[key].getElementsByClassName("item_count")[0].innerText = ``;
                    }
                }
            }
        }
    }
    
    if(was_anything_new_added) {
        sort_displayed_inventory({target: "trader", sort_by: trader_sorting, direction: sorting_direction});
    }
}

/**
 * updates displayed inventory of the character (only inventory, worn equipment is managed by separate method)
 * 
 * if item_key/equip_slot is passed, it will instead only update the display of that one item
 * 
 * @param {Object} data
 * @param {Boolean} data.is_trade whethere player is in trade, affecting whether displayed price be basic or trade-specific
 */
function update_displayed_character_inventory({item_key, equip_slot, character_sorting, sorting_direction="asc", was_anything_new_added=false, is_trade=false, skip_sorting=false} = {}) {    
    //removal of unneeded divs

    const equipment = character.getEquipment();

    if(!item_key){
        Object.keys(item_divs).forEach(div_key => {
            if(item_divs[div_key].classList.contains("equipped_item_control")) {
                //since equipment is keyed with slots and not item_keys, there might be something different under it, so needs additional check
                //div_key is the slot
                const item_key = item_divs[div_key].dataset.character_item;
                if(!equipment[div_key] || item_key !== equipment[div_key].getInventoryKey()) {
                    //character has nothing in this slot - remove
                    //character has something else in this slot - remove, will be recreated later
                    item_divs[div_key].remove();
                    delete item_divs[div_key];
                }
            } else {
                if(!character.getItems()[div_key]) {
                    item_divs[div_key].remove();
                    delete item_divs[div_key];
                }
            }
        });

        Object.keys(item_buying_divs).forEach(div_key => {
            if(to_buy.items.filter(x => x.item_key === div_key).length === 0){
                //not in trade list - remove
                item_buying_divs[div_key].remove();
                delete item_buying_divs[div_key];
            }
        });
    }
    //creation of missing divs and updating of others
    if(item_key) {
        //specific item to be updated
        let item_count = character.getItems()[item_key].count;

        //find if item is in to_sell, if so then grab the count and subtract it
        for(let i = 0; i < to_sell.items.length; i++) {
            if(item_key === to_sell.items[i].item_key) {
                item_count -= Number(to_sell.items[i].count);
                if(item_count == 0) {
                    item_divs[item_key]?.remove();
                    delete item_divs[item_key];
                    return;
                }
                if(item_count < 0) {
                    //shouldn't be possible to reach but who knows
                    throw new Error('Something is wrong with character item count');
                }
                break;
            }
        }

        was_anything_new_added = trader_item_divs[item_key];
        const item_div = create_inventory_item_div({key: item_key, item_count, target: "character", is_trade: is_trade});

        if(item_divs[item_key]) {
            item_divs[item_key].replaceWith(item_div);
            item_divs[item_key] = item_div;
        } else {
            item_divs[item_key] = item_div;
            inventory_div.appendChild(item_div);
        }

    } else if(equip_slot){
        //specific item slot to be updated
        const equip_div = create_inventory_item_div({key: equip_slot, target: "character", is_equipped: true, is_trade});

        if(item_divs[equip_slot]) {
            item_divs[equip_slot].replaceWith(equip_div);
            item_divs[equip_slot] = equip_div;
        } else {
            item_divs[equip_slot] = equip_div;
            inventory_div.appendChild(equip_div);
        }
    } else {
        //inventory items
        Object.keys(character.getItems()).forEach(inventory_key => {
            let item_count = character.getItems()[inventory_key].count;

            //find if item is in to_sell, if so then grab the count and subtract it
            for(let i = 0; i < to_sell.items.length; i++) {
                if(inventory_key === to_sell.items[i].item_key) {
                    item_count -= Number(to_sell.items[i].count);

                    if(item_count == 0) {
                        item_divs[inventory_key]?.remove();
                        delete item_divs[inventory_key];
                        return;
                    }
                    if(item_count < 0) {
                        //shouldn't be possible to reach but who knows
                        throw new Error('Something is wrong with character item count');
                    }
                    break;
                }
            }

            if(!item_divs[inventory_key]) {
                //not in display, add it
                item_divs[inventory_key] = create_inventory_item_div({key: inventory_key, item_count, target: "character", is_trade});
                inventory_div.appendChild(item_divs[inventory_key]);
                was_anything_new_added = true;
            } else {
                //in display, just update it
                let div_count = Number.parseInt(item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText.replace("x",""));
                if(Number.isNaN(div_count)) {
                    div_count = 0;
                }
                if(div_count != item_count) {
                    if(item_count > 1) {
                        item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ` x${item_count}`;
                    } else {
                        item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ``;
                    }
                }

                //overwrite tooltip (for displayed prices)
                const tooltip_div = item_divs[inventory_key].querySelector(".item_tooltip");
                tooltip_div.replaceWith(create_item_tooltip(character.getItems()[inventory_key].item, {}, is_trade));

                //grab and update price div, do it for all as trading can affect prices of multiple items
                if(!character.getItems()[inventory_key].item.tags.unsellable) {
                    const price_span = item_divs[inventory_key].getElementsByClassName("item_value")[0];
                    if(is_trade) {
                        set_HTML(price_span, `${format_money(round_item_price(character.getItems()[inventory_key].item.getValue({region: current_location.market_region})), true)}`);
                    } else {
                        set_HTML(price_span, `${format_money(round_item_price(character.getItems()[inventory_key].item.getBaseValue()), true)}`);
                    }
                }
            }
        });

        Object.keys(equipment).forEach(eq_slot => {
            if(!item_divs[eq_slot]) {
                if(equipment[eq_slot]) {
                    if(equipment[eq_slot]?.tags.tool) {
                        //don't display the equipped tools
                        return;
                    }
    
                    item_divs[eq_slot] = create_inventory_item_div({key: eq_slot, target: "character", is_equipped: true,is_trade});
                    inventory_div.appendChild(item_divs[eq_slot]);
                    was_anything_new_added = true;
                }
            }
        });

        for(let i = 0; i < to_buy.items.length; i++) {
            const key = to_buy.items[i].item_key;
            if(!item_buying_divs[key]) {
                item_buying_divs[key] = create_inventory_item_div({target: "character", trade_index: i,is_trade});
                inventory_div.appendChild(item_buying_divs[key]);
            } else {
                //verify and update count
                
                let div_count = item_divs[key]?.dataset.item_count ?? 0;

                let item_count = to_buy.items[i].count;
                if(div_count !== item_count) {
                    if(item_count > 1) {
                        item_buying_divs[key].getElementsByClassName("item_count")[0].innerText = ` x${item_count}`;
                    } else {
                        item_buying_divs[key].getElementsByClassName("item_count")[0].innerText = ``;
                    }
                }
            }
        }
    }
    
    if(was_anything_new_added && !skip_sorting) {
        sort_displayed_inventory({target: "character", sort_by: character_sorting, direction: sorting_direction});
    }
}

function update_displayed_storage_inventory({item_key, sorting_direction="asc", was_anything_new_added=false} = {}) {
    const inventory = player_storage.getItems();

    //removal of unneeded divs
    if(!item_key){
        Object.keys(storage_item_divs).forEach(div_key => {
            if(!inventory[div_key]) {
                storage_item_divs[div_key].remove();
                delete storage_item_divs[div_key];
            }
        });
    }

    //creation of missing divs and updating of others
    if(item_key) {
        const item_count = inventory[item_key].count;
        storage_item_divs[item_key].remove();
        delete storage_item_divs[item_key];
        storage_item_divs[item_key] = create_inventory_item_div({key: item_key, item_count, target: "storage"});
        storage_inventory_div.appendChild(storage_item_divs[item_key]);
        was_anything_new_added = true;
    } else {
        Object.keys(inventory).forEach(inventory_key => {
            let item_count = inventory[inventory_key].count;


            if(!storage_item_divs[inventory_key]) {
                //not in display, add it
                storage_item_divs[inventory_key] = create_inventory_item_div({key: inventory_key, item_count, target: "storage"});
                storage_inventory_div.appendChild(storage_item_divs[inventory_key]);
                was_anything_new_added = true;
            } else {
                //in display, just update it
                let div_count = Number.parseInt(storage_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText.replace("x",""));
                if(Number.isNaN(div_count)) {
                    div_count = 0;
                }
                if(div_count != item_count) {
                    if(item_count > 1) {
                        storage_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ` x${item_count}`;
                    } else {
                        storage_item_divs[inventory_key].getElementsByClassName("item_count")[0].innerText = ``;
                    }
                }
            }
        });

    }
    
    if(!item_key && was_anything_new_added) {
        sort_displayed_inventory({target: "storage", direction: sorting_direction});
    }
}

function exit_displayed_storage() {
    action_div.style.display = "";
    storage_div.style.display = "none";
}

/**
 * creates a single item div for hero/trader, used to fill displayed inventories
 * @param {Object} params
 * @param {String} params.key inventory key /or/ equip slot if is_equipped
 * @param {Number} params.item_count
 * @param {String} params.target character/trader/storage
 * @param {Boolean} params.is_equipped
 * @param {Number} params.trade_index index in to_buy/to_sell
 * @param {Boolean} params.is_trade true => item is either in trader or being traded (affects display, skipping some elements)
 * @returns 
 */
function create_inventory_item_div({key, item_count, target, is_equipped, trade_index, is_trade = false}) {

    const item_control_div = document.createElement("div");
    const item_div = document.createElement("div");
    const item_name_div = document.createElement("div");
    const item_additional = document.createElement("div");
    item_additional.classList.add("item_additional_content");

    let target_item;
    let target_class_name;
    let item_class;
    let options = {};
    let price_multiplier = 1;
    if(target === "trader") {
        options.trader = true;
        price_multiplier = NPCRegistry.get(current_trader).getTraderComponent().getProfitMargin(current_location.market_region) || price_multiplier;
    } else if(target === "storage") {
        options.storage = true;
    }

    if(is_equipped) {
        target_item = character.getEquipment()[key];
        key = target_item.getInventoryKey();
        item_count = item_count ?? 1;
        item_class = "equipped_item";
        target_class_name = "character_item";
    } else {
        item_class = "inventory_item";
        if(target === "character") {
            if(typeof trade_index === "undefined") {
                target_item = character.getItems()[key].item;
                item_count = item_count || character.getItems()[key].count;
            } else {
                target_item = NPCRegistry.get(current_trader).getTraderComponent().getTradeInventory()[to_buy.items[trade_index].item_key].item;
                item_count = item_count || to_buy.items[trade_index].count;
            }
            target_class_name = "character_item";
        } else if(target === "trader") {
            if(typeof trade_index === "undefined") {
                target_item = NPCRegistry.get(current_trader).getTraderComponent().getTradeInventory()[key].item;
                item_count = item_count || NPCRegistry.get(current_trader).getTraderComponent().getTradeInventory()[key].count;
            } else {
                target_item = character.getItems()[to_sell.items[trade_index].item_key].item;
                item_count = item_count || to_sell.items[trade_index].count;
            }
            target_class_name = "trader_item";
        } else if(target === "storage") {
            target_item = player_storage.getItems()[key].item;
            item_count = item_count || player_storage.getItems()[key].count;
            target_class_name = "storage_item";
        } else {
            throw new Error(`"${target}" is not a correct inventory owner`);
        }
    }

    if(target_item.use_quality) {
        item_control_div.dataset.item_quality = target_item.quality;
    }

    clear_HTML_content(item_name_div);
    let item_name_div_content = "";
    if(target_item.tags?.equippable) {
        if(target_item.tags.tool) {
            item_name_div_content = `<span class = "item_slot" >[tool]</span> <span class="item_name">${target_item.getName()}</span>`;
        } else {
            item_name_div_content = `<span class = "item_slot" >[${target_item.equip_slot}]</span> <span class="item_name">${target_item.getDisplayName()}</span>`;
        }
        item_name_div.classList.add(`${item_class}_name`);
        item_div.appendChild(item_name_div);

        item_control_div.classList.add(`${item_class}_control`, `${target_class_name}_control`, `${target_class_name}_equippable`);
        item_control_div.appendChild(item_div);

        if(typeof trade_index !== "undefined") {
            item_div.classList.add(`${item_class}`, `${target_class_name}`, `trade_item_equippable`);
        } else {
            item_div.classList.add(`${item_class}`, `${target_class_name}`, `item_equippable`);
        }
        item_control_div.dataset.item_slot = target_item.equip_slot;
        //
    } else if(target_item.tags.component) {
        //
        item_name_div_content = `<span class = "item_category">[Comp]</span> <span class="item_name">${target_item.getName()}</span>`;
        item_name_div.classList.add(`${item_class}_name`);
        item_div.appendChild(item_name_div);

        item_control_div.classList.add(`${item_class}_control`, `${target_class_name}_control`, `${target_class_name}_component`);
        item_control_div.appendChild(item_div);

        item_div.classList.add(`${item_class}`, `${target_class_name}`, "item_component");
        //
    } else if(target_item.tags.book) {
        //
        item_name_div_content = `<span class = "item_category">[Book]</span> <span class = "book_name item_name">"${target_item.name}"</span>`;
        item_name_div.classList.add(`${item_class}`);

        if(target_item.isFinished()) {
            item_div.classList.add("book_finished");
        } else if(get_current_book() === target_item.name) {
            item_control_div.classList.add("book_active");
        }
        //
    } else {
        //
        item_name_div_content = `<span class = "item_category"></span> <span class = "item_name">${target_item.getDisplayName?.() ?? target_item.getName()}</span>`;
    }

    if (target_item.use_quality && target_item.quality) {
        item_name_div_content += ` [<b class="${rarity_outlines[target_item.getRarity()]}" style="color: ${ rarity_colors[target_item.getRarity()] } ">${target_item.quality}%</b>]`;
    }

    if(target_item.tags?.equippable) {
        item_name_div_content += create_socket_marks(target_item);
    }

    if(item_count > 1) {
        item_name_div_content += `<span class="item_count"> x${item_count}</span>`;
    } else {
        item_name_div_content += `<span class="item_count"></span>`;
    }

    insert_HTML(item_name_div, item_name_div_content);

    item_name_div.classList.add(`${item_class}_name`);

    if(target === "character") {
        const item_faving_div = document.createElement("div");
        item_faving_div.classList.add("item_fav_div");
        const icon = document.createElement("i");
        icon.classList.add("material-icons", "item_fav_icon");
        if(typeof trade_index === "undefined") {
            if(favourite_items[key]) {
                icon.innerText = 'star';
                item_control_div.classList.add("character_item_faved");
            } else {
                icon.innerText = 'star_border';
            }
        }
        item_faving_div.appendChild(icon);

        item_div.appendChild(item_faving_div);
    }

    item_div.appendChild(item_name_div);

    item_div.classList.add(`${item_class}`, `${target_class_name}`, `item_${target_item.item_type.toLowerCase()}`);

    item_div.appendChild(create_item_tooltip(target_item, options, is_trade));

    item_control_div.classList.add(`${item_class}_control`, `${target_class_name}_control`, `${target_class_name}_${target_item.item_type.toLowerCase()}`);
    item_control_div.setAttribute(`data-${target_class_name}`, `${target_item.getInventoryKey()}`);
    item_control_div.setAttribute("data-item_count", `${item_count}`);
    item_control_div.setAttribute("data-item_value", `${target_item.getBaseValue()}`); //is only used as sorting param
    item_control_div.appendChild(item_div);

    if(target === "character") {
        if(target_item.item_type === "USABLE") {
            const item_use_button = document.createElement("div");
            item_use_button.classList.add("item_use_button");
            item_use_button.innerText = "[use]";
            item_use_button.dataset.label = "use"; //a phone shows the buttons as buttons, without the brackets (style.css, U2)
            const item_auto_use_button = document.createElement("div");
            item_auto_use_button.classList.add("item_auto_use_button");
            item_auto_use_button.innerText = "auto";

            if(favourite_consumables[target_item.id]) {
                item_auto_use_button.classList.add("item_auto_use_button_active");
            }

            item_additional.appendChild(item_use_button);
            item_additional.appendChild(item_auto_use_button);
        } else if(target_item.item_type === "BOOK") {
            const item_read_button = document.createElement("div");
            item_read_button.classList.add("item_use_button");
            item_read_button.innerText = "[read]";
            item_read_button.dataset.label = "read";
            item_additional.appendChild(item_read_button);

            item_div.classList.add("item_book");
        }
        if(typeof trade_index === "undefined" && target_item.tags.gem) {
            const socket_button = document.createElement("span");
            socket_button.classList.add("gem_socket_button", "item_controls");
            socket_button.innerText = "[socket]";
            socket_button.dataset.label = "socket";
            socket_button.title = "Set it into something you wear or carry";
            socket_button.addEventListener("click", () => toggle_gem_socket_menu(key));
            item_additional.appendChild(socket_button);

            const next_gem_id = get_next_gem_id(target_item.id);
            if(next_gem_id) {
                const fuse_button = document.createElement("span");
                fuse_button.classList.add("gem_fuse_button", "item_controls");
                fuse_button.innerText = "[fuse]";
                fuse_button.dataset.label = "fuse";
                fuse_button.title = `Fuse ${config.gem_fuse_count} into ${get_article(next_gem_id)} ${next_gem_id.toLowerCase()} (shift+click: as many as you can)`;
                fuse_button.addEventListener("click", (event) => {
                    window.fuse_gems(key, event.shiftKey ? Infinity : 1);
                    refresh_gem_socket_menu();
                });
                item_additional.appendChild(fuse_button);
            }
        }
        if(typeof trade_index === "undefined" && target_item.tags.equippable) {
            if(!is_equipped) {
                let item_equip_span = document.createElement("span");
                insert_HTML(item_equip_span, "[equip]")
                item_equip_span.dataset.label = "equip";
                item_equip_span.classList.add("equip_item_button", "item_controls");
                item_additional.appendChild(item_equip_span);

                //taking it apart (salvage.js); favourites are kept
                if(!favourite_items[key] && !get_salvage_obstacle(target_item)) {
                    const salvage_button = document.createElement("span");
                    salvage_button.classList.add("salvage_item_button", "item_controls");
                    salvage_button.innerText = "[salvage]";
                    salvage_button.dataset.label = "salvage";
                    salvage_button.title = "Take it apart for its parts (shift+click: all of them that aren't favourites)";
                    salvage_button.addEventListener("click", (event) => {
                        event.stopPropagation();
                        window.salvage_item(key, {all: event.shiftKey});
                    });
                    item_additional.appendChild(salvage_button);
                }
                //reforging an affix (docs/affixes.md, A4)
                if(target === "character" && target_item.affixes?.length) {
                    const reforge_button = document.createElement("span");
                    reforge_button.classList.add("reforge_item_button", "item_controls");
                    reforge_button.innerText = get_reforge_state(target_item.affixes)?.pending ? "[reforge: choose]" : "[reforge]";
                    reforge_button.dataset.label = get_reforge_state(target_item.affixes)?.pending ? "reforge: choose" : "reforge";
                    reforge_button.title = "Reforge one of its affixes with essences, at a crafting station of its tier";
                    reforge_button.addEventListener("click", (event) => {
                        event.stopPropagation();
                        toggle_reforge_menu(key);
                    });
                    item_additional.appendChild(reforge_button);
                }
            } else {
                let item_unequip_div = document.createElement("div");
                insert_HTML(item_unequip_div, "[take off]")
                item_unequip_div.dataset.label = "take off";
                item_unequip_div.classList.add("unequip_item_button", "item_controls");
                item_additional.appendChild(item_unequip_div);
            }
        }
    } 

    let item_value_span = document.createElement("span");
    item_value_span.classList.add("item_value", "item_controls");

    if(!target_item.tags.unsellable) {
        item_additional.appendChild(create_trade_buttons());
        insert_HTML(item_value_span, `${format_money(round_item_price(target_item.getValue({region: current_location?.market_region, multiplier: price_multiplier, is_selling: target !== "trader"})), true)}`);
    } else {
        item_control_div.setAttribute("data-unsellable", "true");
        clear_HTML_content(item_value_span);
    }

    item_additional.appendChild(item_value_span);
    item_control_div.appendChild(item_additional);

    if(target === "character" && typeof trade_index === "undefined" && target_item.tags.gem && open_gem_socket_menu === key) {
        item_control_div.appendChild(create_gem_socket_menu(key));
    }
    if(target === "character" && typeof trade_index === "undefined" && open_reforge_menu === key) {
        item_control_div.appendChild(create_reforge_menu(key));
    }

    if(typeof trade_index !== "undefined") {
        item_control_div.classList.add('item_to_trade');
    }

    return item_control_div;
}

/**
 * updates the displayed worn items + attaches tooltips
 */
function update_displayed_equipment() {
    const equipment = character.getEquipment();
    Object.keys(equipment_slots_divs).forEach(function(key) {
        let eq_tooltip; 

        if(equipment[key] == null) { //no item in slot
            eq_tooltip = document.createElement("span");
            eq_tooltip.classList.add("item_tooltip");
            set_HTML(equipment_slots_divs[key], `${key.replace("_"," ")} slot`);
            equipment_slots_divs[key].classList.add("equipment_slot_empty");
            set_HTML(eq_tooltip, `Your ${key.replace("_"," ")} slot`);
        } else {
            set_HTML(equipment_slots_divs[key], equipment[key].getDisplayName() + create_socket_marks(equipment[key]));
            equipment_slots_divs[key].classList.remove("equipment_slot_empty");
            
            eq_tooltip = create_item_tooltip(equipment[key]);
        }
        equipment_slots_divs[key].appendChild(eq_tooltip);
    });
}

/**
 * updates displayed star icon to match whether target is in favs or not
 * @param {HTMLDivElement} node 
 * @param {Boolean} is_fav 
 */
function update_fav_display(node, is_fav) {
    if(is_fav) {
        node.children[0].innerText = "star";
        node.parentNode.parentNode.classList.add("character_item_faved");
    } else {
        node.children[0].innerText = "star_border";
        node.parentNode.parentNode.classList.remove("character_item_faved");
    }
}

function update_displayed_book(book_id) {
    const book = item_templates[book_id];
    const book_key = book.getInventoryKey();

    if(book.isFinished()) {
        item_divs[book_key].classList.add("book_finished");
        item_divs[book_key].classList.remove("book_active");
    } else if(get_current_book() === book.name) {
        item_divs[book_key].classList.add("book_active");
    } else {
        item_divs[book_key].classList.remove("book_active");
    }

    item_divs[book_key].getElementsByClassName("item_tooltip")[0].remove();
    item_divs[book_key].getElementsByClassName("item_book")[0].appendChild(create_item_tooltip(book));


    //the bar is only there while the book is being read: end_reading() redraws the location before calling this, and a book
    //can be redrawn while something else is going on (it threw, which skipped the finished book's bonuses and stopped the game loop)
    const progress_bar = document.getElementById("action_progress_bar");
    if(progress_bar && get_current_book() === book_id) {
        const percent = Math.min(book_stats[book_id].accumulated_time / book_stats[book_id].required_time, 1);
        progress_bar.style.width = 385*percent+"px";
    }
}

function update_displayed_normal_location(location) {
    clear_action_div();
    clear_HTML_content(location_types_div);
    combat_div.style.display = "none";
    location_tooltip.innerText = "";

    document.documentElement.style.setProperty('--location_desc_tooltip_visibility', "hidden");

    enemy_count_div.style.display = "none";
    clear_count_div.style.display = "none";
    document.documentElement.style.setProperty('--actions_div_height', getComputedStyle(document.body).getPropertyValue('--actions_div_height_default'));
    document.documentElement.style.setProperty('--actions_div_top', getComputedStyle(document.body).getPropertyValue('--actions_div_top_default'));
    
    inventory_switch.click();
    combat_switch.style.pointerEvents = "none";
    combat_switch.style.cursor = "default";
    combat_switch.style.color = "gray";

    location_name_span.innerText = current_location.name;
    document.getElementById("location_description_div").innerText = current_location.getDescription();

    update_location_icon(location);

    /////////////////////////////////
    //add butttons to change location

    const available_locations = location.connected_locations.filter(loc => (loc.location.canBeStarted(get_context()) && !loc.location.is_challenge));
    const has_passages = get_passages_from(location.id).some(passage => passage_has_known_target(passage)); //docs/world.md, W3: a passage can be the only way out
    if(available_locations.length > 0 || has_passages) {
        location_choice_divs["locations"] = create_location_choice_dropdown({name: "Move somewhere else", icon: "directions", class_name: "choice_travel"});

        location_choice_divs["locations"].append(...create_location_choices({location: location, category: "travel"}));
    }
    
    /////////////////////////////
    //add buttons for fast travel

    const available_fast_travel = 
    [
        ...Object.keys(favourite_locations).filter(key => is_fast_travel_target(key)), 
        ...Object.keys(unlocked_beds).filter(key => is_fast_travel_target(key))
    ];

    if((available_fast_travel.length + (last_combat_location?1:0)) > 0) {
        location_choice_divs["fast_travel"] = create_location_choice_dropdown({name: "Fast travel", icon: "directions", class_name: "choice_travel"});

        location_choice_divs["fast_travel"].append(...create_location_choices({location: location, category: "fast_travel"}));
    }

    /////////////////////////////
    //add button to open crafting
    if(global_flags.is_crafting_unlocked) {
        if(location.crafting?.isUnlocked()) {
            const crafting_button = document.createElement("div");
            crafting_button.classList.add("location_choices", "choice_craft");
            crafting_button.setAttribute("onclick", 'openCraftingWindow()');
            insert_HTML(crafting_button, `<i class="material-icons">construction</i> ${translate(location.crafting.use_text)}`);
            location_choice_divs["crafting"] = crafting_button;
            //action_div.appendChild(crafting_button);

            crafting_button.appendChild(create_crafting_station_tooltip(location.crafting));
        }
    }

    ///////////////////////////
    //add button to go to sleep

    if(location.housing?.isUnlocked()) { 
        const start_sleeping_div = document.createElement("div");
        
        insert_HTML(start_sleeping_div, '<i class="material-icons">bed</i>  ' + translate(location.housing.text_to_sleep));
        start_sleeping_div.id = "start_sleeping_div";
        start_sleeping_div.setAttribute('onclick', 'start_sleeping()');

        const open_storage_div = document.createElement("div");
        
        insert_HTML(open_storage_div, '<i class="material-icons">inventory_2</i>  Open your personal chest');
        open_storage_div.id = "open_storage_div";
        open_storage_div.setAttribute('onclick', 'openStorage()');

        location_choice_divs["sleeping"] = start_sleeping_div;
        if(!location.housing.rent) { //a rented room at an inn doesn't hold the personal chest
            location_choice_divs["storage"] = open_storage_div;
        }
        //action_div.appendChild(start_sleeping_div);
        //action_div.appendChild(open_storage_div);
    }

    //an inn's bed is rented for some nights (docs/world.md, W1; inns.js)
    if(location.housing?.rent) {
        const rent_div = document.createElement("div");
        const {price, nights} = location.housing.rent;
        const minutes_left = get_rent_minutes_left(location.id);
        rent_div.id = "rent_bed_div";
        rent_div.classList.add("location_choices", "choice_rent");
        if(minutes_left > 0) {
            insert_HTML(rent_div, `<i class="material-icons">hotel</i> Stay ${nights} more night${nights > 1 ? "s" : ""} for ${format_money(price)} `
                                + `<span class="rent_time_left">(${format_time({time: {minutes: minutes_left}})} left)</span>`);
        } else {
            insert_HTML(rent_div, `<i class="material-icons">hotel</i> Rent a bed for ${nights} night${nights > 1 ? "s" : ""}, ${format_money(price)}`);
        }
        rent_div.setAttribute("onclick", "rent_bed()");
        location_choice_divs["rent"] = rent_div;
    }

    ///////////////////////////////////////////////
    //add the upgrades of an owned home (properties.js)

    if(location.property && location.isUnlocked() && get_available_property_upgrades(location.id).length > 0) {
        location_choice_divs["property_upgrades"] = create_location_choice_dropdown({name: "Improve your home", icon: "handyman", class_name: "choice_property"});

        location_choice_divs["property_upgrades"].append(...create_location_choices({location: location, category: "property_upgrade"}));
    }

    /////////////////////////////////
    //add the garden's plots (garden.js)

    if(is_garden_available(location.id, get_garden_condition_checker())) {
        location_choice_divs["garden"] = create_location_choice_dropdown({name: "Tend the garden", icon: "local_florist", class_name: "choice_garden"});

        location_choice_divs["garden"].append(...create_garden_choices(location));
    }
    
    ////////////////////////////////////
    //add buttons for starting dialogues

    const talkable_npcs = location.npcs.filter(npc_id => {
        const npc = NPCRegistry.get(npc_id);
        if(!npc.canBeDisplayed(get_context()) || !npc.getDialogueComponent().canBeDisplayed(get_context())) {
            return false;
        } else {
            let lines_available = Object.keys(npc.getAvailableTextlines(get_context())).length;
            let actions_available = Object.keys(npc.getAvailableActions(get_context())).length;

            return lines_available + actions_available > 0;
        }
    });

    if(talkable_npcs.length > 0) {
        location_choice_divs["dialogues"] = create_location_choice_dropdown({name: "Talk to someone", icon: "question_answer", class_name: "choice_dialogue"});

        location_choice_divs["dialogues"].append(...create_location_choices({location: location, category: "talk"}));
    }

    /////////////////////////
    //add buttons for trading

    const tradeable_npcs = location.npcs.filter(npc_id => {
        const npc = NPCRegistry.get(npc_id);
        return npc.tags.trader && npc.canBeDisplayed(get_context()) && npc.canBeTradedWith(get_context());
    });

    if(tradeable_npcs.length > 0) {
        location_choice_divs["traders"] = create_location_choice_dropdown({name: "Visit a merchant", icon: "storefront", class_name: "choice_trade"});

        location_choice_divs["traders"].append(...create_location_choices({location: location, category: "trade"}));
    }

    ///////////////////////////////////
    //add buttons for buying properties

    if(get_properties_for_sale(location.id).length > 0) {
        location_choice_divs["properties"] = create_location_choice_dropdown({name: "Buy a property", icon: "home", class_name: "choice_property"});

        location_choice_divs["properties"].append(...create_location_choices({location: location, category: "property"}));
    }

    ///////////////////////////////////////////
    //add the contract board and commissions (contracts.js)

    if(get_location_boards(location.id).length > 0) {
        location_choice_divs["contracts"] = create_location_choice_dropdown({name: "Contracts", icon: "assignment", class_name: "choice_contracts"});

        location_choice_divs["contracts"].append(...create_location_choices({location: location, category: "contracts"}));
    }

    ///////////////////////////////////////////
    //hired workers (docs/workers.md): halls where they're hired, and the stockpile of a site where they work

    if(get_location_halls(location.id, get_context()).length > 0) {
        location_choice_divs["halls"] = create_location_choice_dropdown({name: "Hire workers", icon: "groups", class_name: "choice_halls"});

        location_choice_divs["halls"].append(...create_hall_choices(location));
    }

    if(get_stockpile_count(location.id) > 0 || count_workers_at(location.id) > 0) {
        location_choice_divs["stockpile"] = create_location_choice_dropdown({name: "Your workers here", icon: "inventory_2", class_name: "choice_stockpile"});

        location_choice_divs["stockpile"].append(...create_stockpile_choices(location));
    }

     ////////////////////////////////////
    //add buttons for using interactables

    const interactables = location.interactables.filter(interactable_id => {
        const interactable = interactableRegistry.get(interactable_id);
        if(!interactable.canBeDisplayed(get_context()) || !interactable.getDialogueComponent().canBeDisplayed(get_context())) {
            return false;
        } else {
            let lines_available = Object.keys(interactable.getAvailableTextlines(get_context())).length;
            let actions_available = Object.keys(interactable.getAvailableActions(get_context())).length;

            return lines_available + actions_available > 0;
        }
    });

    if(interactables.length > 0) {
        //its own key: sharing "dialogues" replaced the people to talk to where there are both (the temple's priestess and altar)
        location_choice_divs["interactables"] = create_location_choice_dropdown({name: "Interact with something", icon: "question_answer", class_name: "choice_interact"});

        location_choice_divs["interactables"].append(...create_location_choices({location: location, category: "interact"}));
    }
    

    ///////////////////////////
    //add buttons to start jobs

    const available_jobs = Object.values(location.activities).filter(activity => activities[activity.activity_name].type === "JOB" 
                                                                    && activities[activity.activity_name].canBeDisplayed(get_context())
                                                                    && activity.canBeDisplayed(get_context())
                                                                    && activities[activity.activity_name].base_skills_names.filter(skill => !skills[skill].isUnlocked()).length == 0);
    
    if(available_jobs.length > 0) {
        location_choice_divs["jobs"] = create_location_choice_dropdown({name: "Find work", icon: "work_outline", class_name: "choice_work"});

        location_choice_divs["jobs"].append(...create_location_choices({location: location, category: "work"}));
    }


    ///////////////////////////////
    //add buttons to start training

    const available_trainings = Object.values(location.activities).filter(activity => activities[activity.activity_name].type === "TRAINING" 
                                                                    && !activities[activity.activity_name].tags?.exploring
                                                                    && activities[activity.activity_name].canBeDisplayed(get_context())
                                                                    && activity.canBeDisplayed(get_context())
                                                                    && activities[activity.activity_name].base_skills_names.filter(skill => !skills[skill].isUnlocked()).length == 0);
    
    if(available_trainings.length > 0) {
        location_choice_divs["trainings"] = create_location_choice_dropdown({name: "Train", icon: "fitness_center", class_name: "choice_train"});

        location_choice_divs["trainings"].append(...create_location_choices({location: location, category: "train"}));
    }

    ////////////////////////////////
    //exploring (docs/world.md, W2)

    const available_explorations = Object.values(location.activities).filter(activity => activities[activity.activity_name]?.tags?.exploring
                                                                    && activity.canBeDisplayed(get_context()));
    if(available_explorations.length > 0) {
        location_choice_divs["explorations"] = create_location_choice_dropdown({name: "Explore", icon: "explore", class_name: "choice_explore"});

        location_choice_divs["explorations"].append(...create_location_choices({location: location, category: "explore"}));
    }

    ////////////////////////////////
    //a waystone (docs/world.md, W3)

    if(waystones[location.id]) {
        location_choice_divs["waystone"] = create_location_choice_dropdown({name: "Waystone", icon: "auto_awesome", class_name: "choice_waystone"});

        location_choice_divs["waystone"].append(...create_location_choices({location: location, category: "waystone"}));
    }

    ////////////////////////////////
    //add buttons to start gathering

    if(global_flags.is_gathering_unlocked) {
        const available_gatherings = Object.values(location.activities).filter(activity => activities[activity.activity_name].type === "GATHERING" 
                                                                        && activities[activity.activity_name].canBeDisplayed(get_context())
                                                                        && activity.canBeDisplayed(get_context())
                                                                        && activities[activity.activity_name].base_skills_names.filter(skill => !skills[skill].isUnlocked()).length == 0);
        
        
        if(available_gatherings.length > 0) {
            location_choice_divs["gatherings"] = create_location_choice_dropdown({name: "Gather resources", icon: "search", class_name: "choice_gather"});
    
            location_choice_divs["gatherings"].append(...create_location_choices({location: location, category: "gather"}));
        }
        
    }

    const available_actions = Object.values(location.actions).filter(action => action.canBeDisplayed(get_context()));
    if(available_actions.length > 0) {
        location_choice_divs["actions"] = create_location_choice_dropdown({name: "Take an action", icon: "circle", class_name: "choice_action"});

        location_choice_divs["actions"].append(...create_location_choices({location: location, category: "action"}));
    }

    ////////////////////////////
    //add buttons for challenges

    const available_challenges = location.connected_locations.filter(loc => (loc.location.is_challenge && loc.location.canBeStarted(get_context())));
    if(available_challenges.length > 0) {
        location_choice_divs["challenges"] = create_location_choice_dropdown({name: "Take on a challenge", icon: "warning_amber", class_name: "choice_travel"});

        location_choice_divs["challenges"].append(...create_location_choices({location: location, category: "challenge"}));
    }


    action_div.append(...Object.values(location_choice_divs));
}

/**
 * @param {Object} rewards rewards of a contract (see get_contract_rewards in main.js)
 * @returns {String} them, as a list for a tooltip
 */
function format_contract_rewards(rewards) {
    const lines = [];
    if(rewards.money) {
        lines.push(format_money(rewards.money));
    }
    Object.keys(rewards.guild_xp || {}).forEach(guild_id => {
        lines.push(`${format_number(rewards.guild_xp[guild_id])} guild xp`);
    });
    Object.keys(rewards.reputation || {}).forEach(region => {
        lines.push(`${rewards.reputation[region]} ${region} reputation`);
    });
    return lines.map(line => `- ${line}`).join("<br>");
}

/**
 * @param {Object} contract 
 * @returns {String} progress text, e.g. "12/20" or "held: 3/5"
 */
function format_contract_progress(contract) {
    const progress = get_contract_progress(contract, character.getItems());
    const kind = contract_templates[contract.template_id].kind;
    if(kind === "survey") {
        return `${Math.floor(progress * 10) / 10}/${contract.count} h`; //hours of exploring, counted by the minute
    }
    const prefix = kind === "deliver" ? "held: " : "";
    return `${prefix}${progress}/${contract.count}`;
}

/**
 * @param {Location} location 
 * @returns {Array} divs of the boards at the location: per board a header, then the contracts taken there, then its offers
 */
function create_contract_choices(location) {
    const choices = [];
    get_location_boards(location.id).forEach(board_id => {
        const board = contract_boards[board_id];
        const header = document.createElement("div");
        header.classList.add("contract_entry", "contract_board_header");
        let header_text = translate(board.name);
        if(board.guild_id) {
            const rank = character.getGuildMemberComponent().getGuildRank({guild_id: board.guild_id});
            header_text += ` [rank ${get_guild_rank_name(board.guild_id, rank)}, contracts: ${get_guild_contracts(board.guild_id).length}/${get_contract_slots(board.guild_id, rank)}]`;
        }
        insert_HTML(header, header_text);
        choices.push(header);

        get_board_contracts(board_id).forEach(contract => {
            const div = document.createElement("div");
            const ready = is_contract_ready(contract, character.getItems());
            div.classList.add("contract_entry", "contract_choice", "location_choice", ready ? "contract_ready" : "contract_taken");
            div.dataset.contract = contract.uid;
            insert_HTML(div, `<i class="material-icons location_choice_icon">${ready ? "assignment_turned_in" : "assignment_ind"}</i> `
                            + `${get_contract_description(contract)} (${format_contract_progress(contract)}) `
                            + (ready ? `<span class="contract_action" onclick="event.stopPropagation(); hand_in_contract(${contract.uid})">[hand in]</span> ` : "")
                            + `<span class="contract_action" onclick="event.stopPropagation(); abandon_contract(${contract.uid})">[give up]</span>`);
            if(ready) {
                div.setAttribute("onclick", `hand_in_contract(${contract.uid})`);
            }
            const tooltip = document.createElement("div");
            tooltip.classList.add("job_tooltip");
            insert_HTML(tooltip, `${ready ? "Done! Hand it in to get:" : "When done, hand it in here to get:"}<br>${format_contract_rewards(get_contract_rewards(contract))}`);
            div.appendChild(tooltip);
            choices.push(div);
        });

        const offers = get_board_offers(board_id);
        offers.forEach(offer => {
            const div = document.createElement("div");
            div.classList.add("contract_entry", "contract_choice", "location_choice", "contract_offer");
            div.dataset.offer = offer.uid;
            const refuse = board.refresh === "commission" ? ` <span class="contract_action" onclick="event.stopPropagation(); refuse_commission(this.parentNode.dataset.board, ${offer.uid})">[refuse]</span>` : "";
            insert_HTML(div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ${get_contract_description(offer)} `
                            + `<span class="contract_action">[take]</span>${refuse}`);
            div.dataset.board = board_id;
            div.setAttribute("onclick", `take_contract(this.dataset.board, ${offer.uid})`);
            const tooltip = document.createElement("div");
            tooltip.classList.add("job_tooltip");
            insert_HTML(tooltip, `Take this ${board.refresh === "commission" ? "commission" : "contract"}, then hand it in here to get:<br>${format_contract_rewards(get_contract_rewards(offer))}`);
            div.appendChild(tooltip);
            choices.push(div);
        });

        if(!offers.length && !get_board_contracts(board_id).length) {
            const div = document.createElement("div");
            div.classList.add("contract_entry", "contract_none");
            insert_HTML(div, board.refresh === "weekly" ? "No contracts for you until next Monday" : "Nothing to ask of you for now, come back in a few days");
            choices.push(div);
        }
    });
    return choices;
}

/**
 * @param {Number} minutes
 * @returns {String} rounded up to hours, e.g. "1D 5h"
 */
function format_garden_time(minutes) {
    return format_time({time: {minutes: Math.max(60, Math.ceil(minutes / 60) * 60)}}).trim();
}

/**
 * @param {String} label text of the button
 * @param {String} handler name of the window function, called with the plot index (and the seed id, if given)
 * @param {Number} plot_index
 * @param {Object} [options]
 * @param {String} [options.seed_id]
 * @param {String} [options.obstacle] shown as the title of a disabled button
 * @returns {HTMLElement}
 */
function create_garden_button(label, handler, plot_index, {seed_id, obstacle} = {}) {
    const button = document.createElement("span");
    button.classList.add("garden_action");
    button.textContent = `[${label}]`;
    button.dataset.plot_index = plot_index;
    if(seed_id) {
        button.dataset.seed_id = seed_id;
    }
    if(obstacle) {
        button.classList.add("garden_action_disabled");
        button.title = obstacle;
    } else {
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            if(seed_id) {
                window[handler](plot_index, seed_id);
            } else {
                window[handler](plot_index);
            }
        });
    }
    return button;
}

/**
 * @param {Location} location a location with a garden (data/garden.js)
 * @returns {Array} an entry for each plot: what grows in it, and what can be done with it
 */
function create_garden_choices(location) {
    const condition_checker = get_garden_condition_checker();
    const seeds = Object.values(character.getItems()).filter(stack => stack.item.tags?.seed && stack.count > 0)
                    .map(stack => stack.item.id).filter((seed_id, index, list) => list.indexOf(seed_id) === index);

    return get_garden_plots(location.id).map((plot, plot_index) => {
        const entry = document.createElement("div");
        entry.classList.add("location_choice", "garden_plot");
        entry.dataset.plot_index = plot_index;

        const text = document.createElement("span");
        text.classList.add("garden_plot_text");
        const crop = crops[plot?.crop];
        const buttons = [];

        if(!plot || !crop) {
            text.textContent = `Plot ${plot_index + 1}: empty`;
            if(seeds.length === 0) {
                text.textContent += " (you have no seeds)";
            }
            seeds.forEach(seed_id => {
                buttons.push(create_garden_button(`plant ${seed_id}`, "plant_seed", plot_index,
                    {seed_id, obstacle: get_plant_obstacle(location.id, plot_index, seed_id, condition_checker)}));
            });
        } else if(plot.state === "ripe") {
            entry.classList.add("garden_plot_ripe");
            text.textContent = `Plot ${plot_index + 1}: ${crop.product}, ripe`;
            if(!crop.never_wilts) {
                const wilts_in = config.garden_wilt_days * 24 * 60 - (get_world_minutes(current_game_time) - plot.ripe_since);
                text.textContent += ` (wilts in ${format_garden_time(wilts_in)})`;
            }
            buttons.push(create_garden_button("harvest", "harvest_garden_plot", plot_index));
        } else if(plot.state === "wilted") {
            entry.classList.add("garden_plot_wilted");
            text.textContent = `Plot ${plot_index + 1}: wilted ${crop.product}`;
            buttons.push(create_garden_button("clear", "harvest_garden_plot", plot_index));
        } else {
            const progress = Math.floor(100 * get_plot_progress(plot));
            if(!plot.sprouted) {
                text.textContent = `Plot ${plot_index + 1}: ${crop.product}, waiting for a full moon to sprout`;
            } else if(!crop.seasons.includes(current_game_time.getSeason())) {
                text.textContent = `Plot ${plot_index + 1}: ${crop.product}, ${progress}% grown, resting until ${crop.seasons.map(season => season.toLowerCase()).join(" or ")}`;
            } else {
                text.textContent = `Plot ${plot_index + 1}: ${crop.product}, ${progress}% grown (about ${format_garden_time(get_plot_time_left(plot))} left)`;
            }
            buttons.push(create_garden_button("dig up", "dig_up_garden_plot", plot_index));
        }

        entry.append(text, ...buttons);
        return entry;
    });
}

/**
 * redraws the garden dropdown of the location in place (keeping it expanded), if it's the current one and it's shown
 * @param {Location} location
 */
function update_displayed_garden(location) {
    const dropdown = location_choice_divs["garden"];
    if(!location || location.id !== current_location?.id || !dropdown?.isConnected) {
        return;
    }
    dropdown.querySelectorAll(".garden_plot").forEach(elem => elem.remove());
    dropdown.append(...create_garden_choices(location));
}

/**
 * redraws the contract dropdown of the current location in place (keeping it expanded), if it's shown
 */
function update_displayed_contracts() {
    const dropdown = location_choice_divs["contracts"];
    if(!current_location || !dropdown?.isConnected) {
        return;
    }
    dropdown.querySelectorAll(".contract_entry").forEach(elem => elem.remove());
    dropdown.append(...create_contract_choices(current_location));
}

/*
    hired workers (docs/workers.md, workers.js)
*/

/**
 * @param {String} label 
 * @param {Function} on_click 
 * @param {String} [obstacle] why it can't be used (greyed out, shown on hover)
 * @returns {HTMLElement} a [label] button of a worker entry
 */
function create_worker_button(label, on_click, obstacle = null) {
    const button = document.createElement("span");
    button.classList.add("worker_action");
    button.textContent = `[${label}]`;
    if(obstacle) {
        button.classList.add("worker_action_disabled");
        button.title = obstacle;
    } else {
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            on_click();
        });
    }
    return button;
}

/**
 * @param {String} skill_id 
 * @returns {String} the skill's first name, even if the hero doesn't know it yet (the worker does)
 */
function get_worker_skill_name(skill_id) {
    const names = skills[skill_id]?.names;
    return names ? Object.values(names)[0] : skill_id;
}

/**
 * @param {String} grade 
 * @returns {String} the grade's badge (the colours of the monster classes)
 */
function get_worker_grade_badge(grade) {
    return get_class_badge_html({class_id: grade, title: `grade ${grade}`});
}

/**
 * @param {Object} entry a worker or a candidate
 * @returns {String} their trait and what it does, once the hero can tell traits (empty otherwise, or without one)
 */
function get_worker_trait_text(entry, {with_description = false} = {}) {
    if(!are_traits_revealed()) {
        return "";
    }
    if(!entry.trait) {
        return with_description ? "No particular trait" : "";
    }
    const name = translate(`workers trait ${entry.trait}`);
    return with_description ? `${capitalize_first_letter(name)}: ${translate(`workers trait ${entry.trait} desc`)}` : name;
}

/**
 * @param {Object} worker 
 * @returns {String} their terms: what they're paid by the piece, or the share they keep
 */
function get_worker_terms_text(worker) {
    const share = Math.round(100 * get_worker_share(worker));
    return worker.terms === "share" ? `keeps ${share}% of what they find` : `paid ${share}% by the piece`;
}

/**
 * @param {Object} worker 
 * @returns {String} their orders: the activity they're posted to, or the garden they tend (H3)
 */
function get_worker_task_text(worker) {
    if(worker.site?.garden) {
        return "tending the garden";
    }
    return locations[worker.site?.location_id]?.activities?.[worker.site?.activity_id]?.starting_text || worker.site?.activity_id || "";
}

/**
 * @param {Object} worker 
 * @returns {String} what the worker does now
 */
function get_worker_status_text(worker) {
    let text = translate(`workers status ${worker.status || "waiting"}`);
    if(worker.status === "walking") {
        text += ` to ${locations[worker.destination || worker.site?.location_id]?.name || "their hall"} (${format_working_time(Math.max(1, Math.ceil(worker.walking_minutes)))} left)`;
    } else if(worker.status_reason) {
        text += `: ${translate(worker.status_reason)}`;
    }
    return text;
}

/**
 * @param {String} location_id 
 * @param {String} activity_id 
 * @returns {String} the workers sent to that activity, for its tooltip (empty without any)
 */
function get_site_workers_html(location_id, activity_id) {
    if(!location_id) {
        return "";
    }
    const posted = worker_state.hired.filter(worker => worker.site?.location_id === location_id && worker.site.activity_id === activity_id);
    if(!posted.length) {
        return "";
    }
    return "<br><br>Your workers here:" + posted.map(worker => `<br>${worker.name} (${get_worker_skill_name(worker.skill_id)} ${worker.level}): ${get_worker_status_text(worker)}`).join("");
}

/**
 * @returns {Array} [{location, activity_id, activity}] the gathering activities of the places the hero can go to now
 */
function get_open_gathering_sites() {
    const context = get_context();
    const sites = [];
    Object.values(locations).forEach(location => {
        if(location.tags?.combat_zone || !location.activities || !location.canBeStarted?.(context)) {
            return;
        }
        Object.keys(location.activities).forEach(activity_id => {
            const activity = location.activities[activity_id];
            if(is_gathering_activity(activity) && activity.canBeDisplayed(context)) {
                sites.push({location, activity_id, activity});
            }
        });
    });
    return sites;
}

/**
 * @param {Location} location a hall's place
 * @returns {Array} the entries of its "Hire workers" menu: the purse, then each hall's candidates of the week
 */
function create_hall_choices(location) {
    const context = get_context();
    const choices = [];
    const halls = get_location_halls(location.id, context);
    if(!halls.length) {
        return choices;
    }
    const sites = get_open_gathering_sites();

    const purse = document.createElement("div");
    purse.classList.add("hall_entry", "location_choice", "hall_purse");
    const purse_text = document.createElement("span");
    set_HTML(purse_text, `Workers' purse: ${format_money(worker_state.purse)}${worker_state.purse ? "" : " (empty)"} `);
    purse.append(purse_text,
        create_worker_button("leave 1 silver", () => window.deposit_to_purse(halls[0], 1000), character.money < 1000 ? "you don't have that much" : null),
        create_worker_button("leave a tenth", () => window.deposit_to_purse(halls[0], Math.floor(character.money / 10)), character.money < 10 ? "you have nothing to leave" : null),
        create_worker_button("leave all", () => window.deposit_to_purse(halls[0], "all"), character.money < 1 ? "you have nothing to leave" : null),
        create_worker_button("take back all", () => window.withdraw_from_purse(halls[0], "all"), worker_state.purse < 1 ? "the purse is empty" : null));
    const purse_tooltip = document.createElement("div");
    purse_tooltip.classList.add("job_tooltip");
    set_HTML(purse_tooltip, `Your workers paid by the piece take their due from this purse for each thing they find (${Math.round(100 * config.worker_piece_share)}% of its base value, `
                           + `less with Stewardship), and the tolls and fares on their way. You can fill it and empty it at any hall.`);
    purse.appendChild(purse_tooltip);
    choices.push(purse);
    choices.push(...create_haul_order_choices());

    halls.forEach(hall_id => {
        const hall = worker_halls[hall_id];
        const header = document.createElement("div");
        header.classList.add("hall_entry", "hall_header");
        const keeper = capitalize_first_letter(NPCRegistry.get(hall.npc)?.name || hall.npc);
        set_HTML(header, `${keeper}'s hands this week [your workers: ${worker_state.hired.length}/${get_worker_slots()}]`);
        choices.push(header);
        const hall_notes = get_hall_notes(hall);
        if(hall_notes) {
            const notes = document.createElement("div");
            notes.classList.add("hall_entry", "hall_notes");
            set_HTML(notes, hall_notes);
            choices.push(notes);
        }

        const candidates = get_hall_candidates(hall_id, context);
        candidates.forEach(candidate => {
            const entry = document.createElement("div");
            entry.classList.add("hall_entry", "location_choice", "hall_candidate");
            entry.dataset.seed = candidate.seed;
            const text = document.createElement("span");
            const trait = get_worker_trait_text(candidate);
            const potential = are_potentials_revealed() ? `, potential ${candidate.potential}` : "";
            set_HTML(text, `${get_worker_grade_badge(candidate.grade)} ${candidate.name}, ${get_worker_skill_name(candidate.skill_id)} ${candidate.level}${potential}${trait ? ` (${trait})` : ""}`
                         + (candidate.hired ? " (hired)" : candidate.past_hand ? ` — knew you in another life, no fee ` : ` — fee ${format_money(candidate.fee)} `));
            entry.appendChild(text);
            if(candidate.past_hand) {
                entry.classList.add("hall_candidate_past");
            }
            if(candidate.hired) {
                entry.classList.add("hall_candidate_hired");
            } else {
                const no_slot = worker_state.hired.length >= get_worker_slots() ? translate("workers obstacle slots") : null;
                entry.appendChild(create_worker_button("hire", () => window.hire_worker(hall_id, candidate.seed, "coin"),
                                                       no_slot || (character.money < candidate.fee ? translate("workers obstacle fee") : null)));
                entry.appendChild(create_worker_button("for a share", () => window.hire_worker(hall_id, candidate.seed, "share"), no_slot));
            }
            const can_work = sites.filter(({location: site, activity}) =>
                activities[activity.activity_name].base_skills_names?.[0] === candidate.skill_id
                && candidate.level >= (activity.gained_resources.skill_required?.[0] ?? 0) && activity.workers !== false);
            const tooltip = document.createElement("div");
            tooltip.classList.add("job_tooltip");
            const shift = are_traits_revealed() ? get_worker_shift(candidate) : config.worker_shift;
            const share = Math.round(100 * get_worker_share({...candidate, terms: "share"}));
            const trait_line = get_worker_trait_text(candidate, {with_description: true});
            set_HTML(tooltip, `Grade ${candidate.grade}, ${get_worker_skill_name(candidate.skill_id)} level ${candidate.level}`
                            + (are_potentials_revealed() ? `, who could grow to level ${candidate.potential}` : `; they'll get better with work, up to a point`)
                            + `. They work from ${shift.from}:00 to ${shift.to}:00, a little slower than you would at the same level.`
                            + (trait_line ? `<br>${trait_line}.` : "")
                            + (candidate.past_hand ? `<br>You employed them in another life. They don't remember it, but they trust you: no fee, and they learn `
                                                     + `${Math.round(100 * (config.worker_past_hand_xp_multiplier - 1))}% faster.` : "")
                            + `<br><br>Hired for the fee, they're paid for each thing they find, from the purse. Hired for a share, they cost no coin but keep `
                            + `${share}% of what they find.<br><br>`
                            + (can_work.length ? `They could work, of what you've found:<br>${can_work.slice(0, 8).map(({location: site, activity}) => `${site.name}: ${activity.starting_text}`).join("<br>")}${can_work.length > 8 ? `<br>and ${can_work.length - 8} more` : ""}`
                                               : "Nothing you've found yet suits their skill."));
            entry.appendChild(tooltip);
            choices.push(entry);
        });
        if(!candidates.length) {
            const none = document.createElement("div");
            none.classList.add("hall_entry");
            none.textContent = "Nobody to hire here for now";
            choices.push(none);
        }
    });
    return choices;
}

/**
 * @param {WorkerHall} hall
 * @returns {String} what sets a regional hall apart (H4): its natives, the grade that waits for the hero's standing, the smaller share; "" if nothing
 */
function get_hall_notes(hall) {
    const notes = [];
    const region_name = regions[hall.region] ? translate(regions[hall.region].name) : hall.region;
    if(hall.natives) {
        notes.push(`Natives of ${region_name}: there, they work ${Math.round(100 * (1 / config.worker_native_time_multiplier - 1))}% faster and pay no heed to its dangers`);
    }
    if(hall.reputation_region) {
        const standing = character.reputation?.[hall.reputation_region] || 0;
        const rep_name = regions[hall.reputation_region] ? translate(regions[hall.reputation_region].name) : hall.reputation_region;
        const gated = Object.keys(hall.grade_conditions || {}).filter(grade => hall.grade_conditions[grade]?.reputation?.[hall.reputation_region]);
        gated.forEach(grade => {
            const tier = hall.grade_conditions[grade].reputation[hall.reputation_region];
            notes.push(standing >= tier ? `Grade ${grade} hands come to you for your standing in ${rep_name}`
                                        : `Grade ${grade} hands wait for your standing in ${rep_name} (${standing}/${tier})`);
        });
        notes.push(standing >= config.worker_reputation_share_tier
            ? `For your standing in ${rep_name}, they ask ${Math.round(100 * config.worker_reputation_share_cut)}% less of what they find`
            : `With a standing of ${config.worker_reputation_share_tier} in ${rep_name}, they would ask ${Math.round(100 * config.worker_reputation_share_cut)}% less`);
    }
    return notes.join(". ") + (notes.length ? "." : "");
}

/**
 * @returns {Array} the carters' entries of a hall (H3): each site with a stockpile, workers or a standing order, with [order carters]
 *                  or [cancel carters]
 */
function create_haul_order_choices() {
    const site_ids = new Set([...Object.keys(worker_state.stockpiles).filter(location_id => get_stockpile_count(location_id) > 0),
                              ...worker_state.hired.filter(worker => worker.site && !worker.site.garden).map(worker => worker.site.location_id),
                              ...Object.keys(worker_state.haul_orders)]);
    if(!site_ids.size) {
        return [];
    }
    const choices = [];
    const header = document.createElement("div");
    header.classList.add("hall_entry", "hall_header");
    header.textContent = `Carters, at ${config.haul_hours.map(hour => `${hour}:00`).join(" and ")}`;
    const tooltip = document.createElement("div");
    tooltip.classList.add("job_tooltip");
    set_HTML(tooltip, `With a standing order, carters take a site's stockpile to your chest, by way of the nearest of your homes with a bed. `
                    + `They ask ${format_money(Math.ceil(10 * config.haul_fee_per_unit_hour))} for ten things for each hour of the way (an hour at least), and the tolls, from the purse. `
                    + `Without a home, or with a short purse, nothing leaves.`);
    header.appendChild(tooltip);
    choices.push(header);
    [...site_ids].filter(location_id => locations[location_id]).forEach(location_id => {
        const entry = document.createElement("div");
        entry.classList.add("hall_entry", "location_choice", "hall_haul_order");
        entry.dataset.site = location_id;
        const text = document.createElement("span");
        const is_on = !!worker_state.haul_orders[location_id];
        text.textContent = `${locations[location_id].name}: ${get_stockpile_count(location_id)} in the stockpile${is_on ? ", carters ordered" : ""} `;
        entry.append(text, is_on ? create_worker_button("cancel carters", () => window.set_haul_order(location_id, false))
                                 : create_worker_button("order carters", () => window.set_haul_order(location_id, true),
                                                        get_owned_home_ids().length === 0 ? "you have no home with a bed" : null));
        choices.push(entry);
    });
    return choices;
}

/**
 * @param {Location} location a gathering site
 * @returns {Array} the entries of its "Your workers here" menu: the stockpile, then the workers sent there
 */
function create_stockpile_choices(location) {
    const choices = [];
    const count = get_stockpile_count(location.id);
    const capacity = get_stockpile_capacity(location.id);
    const header = document.createElement("div");
    header.classList.add("stockpile_entry", "location_choice", "stockpile_header");
    const header_text = document.createElement("span");
    set_HTML(header_text, `Stockpile (${count}/${capacity}) `);
    header.append(header_text, create_worker_button("collect", () => window.collect_stockpile(), count ? null : "nothing to collect yet"));
    choices.push(header);

    const stockpile = worker_state.stockpiles[location.id] || {};
    Object.keys(stockpile).forEach(item_key => {
        const entry = document.createElement("div");
        entry.classList.add("stockpile_entry", "stockpile_item");
        let name = item_key;
        try {
            name = getItemFromKey(item_key).getName();
        } catch(error) {
            name = item_key;
        }
        entry.textContent = `${name} x${stockpile[item_key]}`;
        choices.push(entry);
    });

    worker_state.hired.filter(worker => worker.site?.location_id === location.id).forEach(worker => {
        const entry = document.createElement("div");
        entry.classList.add("stockpile_entry", "stockpile_worker");
        set_HTML(entry, `${get_worker_grade_badge(worker.grade)} ${worker.name}, ${get_worker_task_text(worker)}: ${get_worker_status_text(worker)}`);
        choices.push(entry);
    });
    return choices;
}

/**
 * redraws the "Hire workers" menu of the current location in place, if it's shown
 * @param {Location} location 
 */
function update_displayed_halls(location) {
    const dropdown = location_choice_divs["halls"];
    if(!location || location.id !== current_location?.id || !dropdown?.isConnected) {
        return;
    }
    dropdown.querySelectorAll(".hall_entry").forEach(elem => elem.remove());
    dropdown.append(...create_hall_choices(location));
}

/**
 * redraws the "Your workers here" menu of the current location in place, if it's shown
 * @param {Location} location 
 */
function update_displayed_stockpile(location) {
    const dropdown = location_choice_divs["stockpile"];
    if(!location || location.id !== current_location?.id || !dropdown?.isConnected) {
        return false;
    }
    dropdown.querySelectorAll(".stockpile_entry").forEach(elem => elem.remove());
    dropdown.append(...create_stockpile_choices(location));
    return true;
}

//workers whose "send to" list is open in the journal's tab, kept open when it's redrawn
const open_worker_send_menus = new Set();
//and those whose list of tools to hand them is open
const open_worker_tool_menus = new Set();

/**
 * @param {Object} worker 
 * @returns {String} how they grow: the time to their next level, or that they've learned all they can, and their trait
 */
function get_worker_growth_text(worker) {
    let text;
    if(worker.level >= worker.potential) {
        text = are_potentials_revealed() ? "At their potential" : "They seem to have learned all they can";
    } else {
        const minutes = Math.max(1, Math.ceil((get_worker_xp_to_next_level(worker) - worker.xp) / get_worker_xp_multiplier(worker)));
        text = `Next level after about ${format_working_time(minutes)} of work`;
    }
    const trait = get_worker_trait_text(worker, {with_description: true});
    return trait ? `${text}. ${trait}` : text;
}

/**
 * @param {Object} worker 
 * @returns {Array} [item_key] the tools in the inventory the worker could use
 */
function get_tools_for_worker(worker) {
    const tool_type = get_skill_tool_type(worker.skill_id);
    if(!tool_type) {
        return [];
    }
    const items = character.getItems();
    return Object.keys(items).filter(item_key => items[item_key].item.tags?.tool && items[item_key].item.equip_slot === tool_type);
}

/**
 * @param {Object} worker 
 * @returns {HTMLElement} the tool they hold, with [hand a tool] and [take back] when the hero is with them or at their hall
 */
function create_worker_tool_line(worker) {
    const line = document.createElement("div");
    line.classList.add("worker_entry_tool");
    if(!get_skill_tool_type(worker.skill_id)) {
        return line;
    }
    let name = null;
    if(worker.tool) {
        try {
            name = getItemFromKey(worker.tool).getName();
        } catch(error) {
            name = worker.tool;
        }
    }
    const text = document.createElement("span");
    text.textContent = `Tool: ${name || "an old one of their own"} `;
    line.appendChild(text);
    const reachable = can_reach_worker(worker);
    const away = reachable ? null : "only where they are, or at their hall";
    const tools = get_tools_for_worker(worker);
    line.appendChild(create_worker_button("hand a tool", () => {
        if(open_worker_tool_menus.has(worker.id)) {
            open_worker_tool_menus.delete(worker.id);
        } else {
            open_worker_tool_menus.add(worker.id);
        }
        update_displayed_workers({force: true});
    }, away || (tools.length ? null : "you carry no tool they could use")));
    if(worker.tool) {
        line.appendChild(create_worker_button("take back", () => window.take_tool_from_worker(worker.id), away));
    }
    return line;
}

/**
 * @param {Object} worker 
 * @returns {HTMLElement} the tools of the inventory that can be handed to the worker
 */
function create_worker_tool_menu(worker) {
    const menu = document.createElement("div");
    menu.classList.add("worker_send_menu");
    const tools = can_reach_worker(worker) ? get_tools_for_worker(worker) : [];
    if(!tools.length) {
        menu.textContent = `You have no tool to hand ${worker.name} here.`;
        return menu;
    }
    tools.forEach(item_key => {
        const item = character.getItems()[item_key].item;
        const option = document.createElement("div");
        option.classList.add("worker_send_option");
        const bonus = item.getBonusSkillLevels?.()?.[worker.skill_id] || 0;
        option.textContent = `${item.getName()}${bonus ? ` (+${bonus} ${get_worker_skill_name(worker.skill_id)})` : ""}`;
        option.addEventListener("click", (event) => {
            event.stopPropagation();
            open_worker_tool_menus.delete(worker.id);
            window.give_tool_to_worker(worker.id, item_key);
        });
        menu.appendChild(option);
    });
    return menu;
}

/**
 * @param {Object} worker 
 * @returns {HTMLElement} the list of the activities the worker can be sent to
 */
function create_worker_send_menu(worker) {
    const menu = document.createElement("div");
    menu.classList.add("worker_send_menu");
    const context = get_context();
    const options = get_open_gathering_sites().filter(({location, activity_id}) =>
        !(worker.site?.location_id === location.id && worker.site.activity_id === activity_id)
        && !get_send_obstacle(worker, location.id, activity_id, context));
    //gardens a garden hand could tend (H3)
    const garden_options = Object.keys(gardens).filter(location_id => locations[location_id]
        && !(worker.site?.garden && worker.site.location_id === location_id)
        && !get_garden_obstacle(worker, location_id, is_garden_available(location_id, get_garden_condition_checker())));
    if(!options.length && !garden_options.length) {
        menu.textContent = `Nothing you've found suits ${worker.name}'s skill and level.`;
        return menu;
    }
    garden_options.forEach(location_id => {
        const option = document.createElement("div");
        option.classList.add("worker_send_option", "worker_send_garden");
        option.textContent = `${locations[location_id].name}: tend your garden`;
        option.addEventListener("click", (event) => {
            event.stopPropagation();
            open_worker_send_menus.delete(worker.id);
            window.send_worker_to_garden(worker.id, location_id);
        });
        menu.appendChild(option);
    });
    options.forEach(({location, activity_id, activity}) => {
        const option = document.createElement("div");
        option.classList.add("worker_send_option");
        const range = activity.gained_resources.skill_required;
        option.textContent = `${location.name}: ${activity.starting_text}${range ? ` (${range[0]}–${range[1]})` : ""}`;
        option.addEventListener("click", (event) => {
            event.stopPropagation();
            open_worker_send_menus.delete(worker.id);
            window.send_worker(worker.id, location.id, activity_id);
        });
        menu.appendChild(option);
    });
    return menu;
}

/**
 * fills the journal's "Workers" tab: the purse, the slots and the crew's expected piecework, then each worker with their orders
 * @param {Object} [param0]
 * @param {Boolean} [param0.force] draw it even if the tab isn't shown
 */
function update_displayed_workers({force = false} = {}) {
    const box = document.getElementById("workers_box_div");
    const header = document.getElementById("workers_header");
    const list = document.getElementById("workers_list");
    if(!box || !header || !list || (!force && box.style.display !== "block")) {
        return;
    }
    clear_HTML_content(header);
    clear_HTML_content(list);

    const outputs = worker_state.hired.map(worker => get_expected_daily_output(worker));
    const piecework = outputs.reduce((sum, output) => sum + output.piecework, 0);
    insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">Workers' purse</span><span class="data_entry_value">${format_money(worker_state.purse) || "empty"}</span></div>`
                      + `<div class="data_entry"><span class="data_entry_name">Workers employed</span><span class="data_entry_value">${worker_state.hired.length}/${get_worker_slots()}</span></div>`
                      + `<div class="data_entry"><span class="data_entry_name">Expected piecework a day</span><span class="data_entry_value">${format_money(Math.round(piecework)) || "nothing"}</span></div>`);
    const orders = Object.keys(worker_state.haul_orders).filter(location_id => locations[location_id]);
    if(orders.length || worker_state.hauls.length) {
        const loads = worker_state.hauls.map(haul => `${locations[haul.from]?.name || haul.from} (${format_working_time(Math.max(1, Math.ceil(haul.minutes_left)))} left)`);
        insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">Carters ordered</span><span class="data_entry_value">${orders.map(location_id => locations[location_id].name).join(", ") || "none"}</span></div>`
                          + (loads.length ? `<div class="data_entry"><span class="data_entry_name">Loads on the road</span><span class="data_entry_value">${loads.join(", ")}</span></div>` : ""));
    }
    if(!worker_state.hired.length) {
        insert_HTML(list, `<div class="data_entry"><span class="data_entry_name">You employ nobody. Hire workers at a hall: the village reeve, or the Adventurers' guild once you're a member.</span></div>`);
        return;
    }

    worker_state.hired.forEach((worker, index) => {
        const entry = document.createElement("div");
        entry.classList.add("worker_entry");
        entry.dataset.worker = worker.id;
        const site = worker.site ? locations[worker.site.location_id] : null;
        const found = Object.keys(worker.found_today || {}).map(item_id => `${item_id} x${worker.found_today[item_id]}`).join(", ");
        const tool_bonus = get_tool_bonus(worker);
        const potential = are_potentials_revealed() ? `, potential ${worker.potential}` : "";
        insert_HTML(entry, `<div class="worker_entry_name">${get_worker_grade_badge(worker.grade)} ${worker.name} — ${get_worker_skill_name(worker.skill_id)} ${worker.level}`
                         + `${tool_bonus ? ` (+${tool_bonus} from their tool)` : ""}${potential}, ${get_worker_terms_text(worker)}</div>`
                         + `<div class="worker_entry_growth">${get_worker_growth_text(worker)}</div>`
                         + `<div class="worker_entry_site">${site ? `${site.name}: ${get_worker_task_text(worker)}` : `no orders (${worker_halls[worker.hall] ? locations[worker_halls[worker.hall].location]?.name : ""})`} — ${get_worker_status_text(worker)}</div>`
                         + (site && worker.site.garden ? `<div class="worker_entry_found">Harvested today: ${found || "nothing yet"}; ripe crops go to your chest, and the same seeds are planted again from it</div>`
                            : site ? `<div class="worker_entry_found">Today: ${found || "nothing yet"}, about ${Math.round(outputs[index].units)} a day for `
                                 + `${worker.terms === "share" ? "you" : format_money(Math.round(outputs[index].piecework)) || "nothing"}</div>` : ""));
        entry.appendChild(create_worker_tool_line(worker));
        const buttons = document.createElement("div");
        buttons.classList.add("worker_entry_buttons");
        buttons.append(
            create_worker_button("send to…", () => {
                if(open_worker_send_menus.has(worker.id)) {
                    open_worker_send_menus.delete(worker.id);
                } else {
                    open_worker_send_menus.add(worker.id);
                }
                update_displayed_workers({force: true});
            }),
            create_worker_button("recall", () => window.recall_worker(worker.id), worker.site || worker.walking_minutes > 0 ? null : "they're waiting at their hall"),
            create_worker_button("dismiss", () => window.dismiss_hired_worker(worker.id)),
        );
        entry.appendChild(buttons);
        if(open_worker_send_menus.has(worker.id)) {
            entry.appendChild(create_worker_send_menu(worker));
        }
        if(open_worker_tool_menus.has(worker.id)) {
            entry.appendChild(create_worker_tool_menu(worker));
        }
        list.appendChild(entry);
    });
}

/**
 * fills the journal's guild tab: rank and guild xp in each guild the hero belongs to, and all the contracts taken
 */
/**
 * the atlas (docs/world.md, W1): the regions the hero has been to, in this life or an earlier one, or heard of
 */
/**
 * @param {String} location_id 
 * @returns {String} what exploring a place still holds: what's found, the time to the next find at the hero's pace, what's out of reach
 */
function get_exploration_summary_html(location_id) {
    const progress = get_site_progress(location_id, get_conditions_checker());
    if(!progress) {
        return "";
    }
    const pace = get_exploration_rate();
    get_next_discovery_at(location_id); //marks found what's already had, so the next one is right
    const next = get_site_progress(location_id, get_conditions_checker()).next;
    let html = `Found ${progress.found} of ${progress.total} secrets here`;
    if(next) {
        const minutes = Math.max(0, get_discovery_cost(next) - progress.effort) / (pace.rate || 1);
        html += `<br>Next find in about ${format_time({time: {minutes: Math.ceil(minutes)}})} of exploring at your pace`;
        if(is_discovery_charted(next.id)) {
            html += ` (you remember something here)`;
        }
    } else if(progress.out_of_reach.length) {
        html += `<br>Nothing more you can find for now`;
    } else {
        html += `<br>Nothing left to find`;
    }
    if(progress.out_of_reach.length) {
        html += `<br>Something lies beyond your reach: ${progress.out_of_reach.map(discovery => discovery.conditions_text || "?").join("; ")}`;
    }
    const factors = [`Exploration ×${pace.skill.toFixed(2)}`];
    if(pace.wanderlust !== 1) {
        factors.push(`Wanderlust ×${pace.wanderlust.toFixed(2)}`);
    }
    if(pace.dark !== 1) {
        factors.push(`the dark ×${pace.dark.toFixed(2)}`);
    }
    if(pace.sandstorm !== 1) {
        factors.push(`the sandstorm ×${pace.sandstorm.toFixed(2)}`);
    }
    if(pace.rain !== 1) {
        factors.push(`the rain ×${pace.rain.toFixed(2)}`);
    }
    html += `<br>Your pace: ×${pace.rate.toFixed(2)} (${factors.join(", ")})`;
    const found = (exploration_state.sites[location_id]?.found || []).map(id => discoveries[id]?.name).filter(Boolean);
    if(found.length) {
        html += `<br>Found: ${found.join(", ")}`;
    }
    return html;
}

function create_exploration_tooltip(location_id) {
    const tooltip = document.createElement("div");
    tooltip.classList.add("job_tooltip", "exploration_tooltip");
    insert_HTML(tooltip, get_exploration_summary_html(location_id));
    return tooltip;
}

function update_displayed_atlas() {
    const list = document.getElementById("atlas_list");
    if(!list) {
        return;
    }
    clear_HTML_content(list);

    const here = current_location ? get_location_region_id(current_location) : null;
    //places found: those linked to where the hero is through open places (many places are unlocked from the start, but out of reach)
    const reachable = get_reachable_location_ids();
    const shown = Object.values(regions).filter(region => region.id === here
                                                      || regression_state.visited_regions?.[region.id] !== undefined
                                                      || regression_state.region_rumours?.[region.id] !== undefined
                                                      || get_region_locations(region.id).some(location => !location.is_challenge && reachable.has(location.id)));
    const known_count = Object.keys(regions).length;
    insert_HTML(list, `<div class="atlas_header">${shown.length} of ${known_count} regions known</div>`);

    shown.forEach(region => {
        const places = get_region_locations(region.id).filter(location => !location.is_challenge);
        const found = places.filter(location => reachable.has(location.id)).length;
        const is_visited = region.id === here || regression_state.visited_regions?.[region.id] !== undefined || found > 0;
        const classes = region.classes.from === region.classes.to ? region.classes.from : `${region.classes.from}–${region.classes.to}`;

        const entry = document.createElement("div");
        entry.classList.add("atlas_entry");
        if(region.id === here) {
            entry.classList.add("atlas_current");
        }
        entry.setAttribute("data-region", region.id);

        let html = `<div class="atlas_entry_header"><span class="atlas_region_name">${translate(region.name)}</span>`
                 + `<span class="atlas_region_classes">class ${classes}</span></div>`;
        if(is_visited) {
            let way;
            if(region.id === here) {
                way = "you are here";
            } else if(Number.isFinite(travel_times[current_location?.id]?.[region.hub]) || Number.isFinite(get_best_travel(region.hub).time)) {
                way = `${format_fast_travel_time(region.hub)} to ${locations[region.hub]?.name || region.hub}`;
            } else {
                way = "no known way from here";
            }
            html += `<div class="atlas_region_details">Places found: ${found} of ${places.length} · ${way}</div>`;
        } else {
            html += `<div class="atlas_region_details">Heard of, never visited</div>`;
        }
        const secrets = get_region_discoveries(region.id, get_location_region_id, locations);
        if(secrets.length && is_visited) {
            const found_secrets = secrets.filter(discovery => exploration_state.sites[discovery.location_id]?.found.includes(discovery.id)).length;
            const charted_secrets = secrets.filter(discovery => is_discovery_charted(discovery.id)).length;
            html += `<div class="atlas_region_details">Secrets found: ${found_secrets} of ${secrets.length}`
                  + (charted_secrets > found_secrets ? ` · ${charted_secrets} known from other lives` : "") + `</div>`;
        }
        if(region.achievements?.length) {
            const earned = region.achievements.filter(achievement_id => achievements[achievement_id]?.isFinished()).length;
            html += `<div class="atlas_region_details">Feats: ${earned} of ${region.achievements.length}</div>`;
        }
        const lore = secrets.filter(discovery => discovery.kind === "lore" && is_discovery_charted(discovery.id));
        html += `<div class="atlas_tooltip job_tooltip">${translate(region.description)}`
              + lore.map(discovery => `<br><br><b>${discovery.name}</b>: ${discovery.text}`).join("") + `</div>`;
        insert_HTML(entry, html);
        list.appendChild(entry);
    });
}

function update_displayed_guilds() {
    const header = document.getElementById("guild_header");
    const list = document.getElementById("guild_list");
    if(!header || !list) {
        return;
    }
    clear_HTML_content(header);
    clear_HTML_content(list);

    const member = character.getGuildMemberComponent();
    const joined = Object.keys(guilds).filter(guild_id => member.belongsToGuild({guild_id}));
    if(!joined.length) {
        insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">You aren't a member of any guild</span></div>`);
    }
    joined.forEach(guild_id => {
        const rank = member.getGuildRank({guild_id});
        const xp = member.getGuildXP({guild_id});
        const is_max = rank >= guilds[guild_id].rank_names.length - 1;
        const exam = get_guild_exam_rank(guild_id);
        insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">${guilds[guild_id].name}</span>`
                          + `<span class="data_entry_value">rank ${get_guild_rank_name(guild_id, rank)}</span></div>`);
        let progress_name;
        let progress_value;
        if(!guilds[guild_id].has_exams) {
            return; //no exams yet: nothing to show beyond the rank
        } else if(is_max) {
            progress_name = "Guild xp (highest rank)";
            progress_value = format_number(xp);
        } else if(exam !== undefined) {
            progress_name = `Exam for rank ${get_guild_rank_name(guild_id, exam)}`;
            progress_value = "available";
        } else {
            progress_name = `Guild xp for the exam to rank ${get_guild_rank_name(guild_id, rank + 1)}`;
            progress_value = `${format_number(xp)}/${format_number(get_guild_xp_for_rank(guild_id, rank + 1))}`;
        }
        insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">${progress_name}</span><span class="data_entry_value">${progress_value}</span></div>`);
    });
    if(joined.length || contract_state.total_completed) {
        insert_HTML(header, `<div class="data_entry"><span class="data_entry_name">Contracts handed in (this life)</span><span class="data_entry_value">${contract_state.total_completed}</span></div>`);
    }

    contract_state.active.forEach(contract => {
        const ready = is_contract_ready(contract, character.getItems());
        insert_HTML(list, `<div class="data_entry guild_contract_entry${ready ? " contract_ready" : ""}"><span class="data_entry_name">${get_contract_description(contract)} — ${get_board_place_name(contract.board)}</span>`
                        + `<span class="data_entry_value">${ready ? "done" : format_contract_progress(contract)}</span></div>`);
    });
}

function update_location_icon() {
    if(current_location.housing && current_location.housing.isUnlocked()) {
        set_HTML(location_icon_span, '<i class="material-icons location_bed_icon">bed</i>');
    } else if(favourite_locations[current_location.id]) {
        set_HTML(location_icon_span, '<i class="material-icons">star</i>');
    } else {
        set_HTML(location_icon_span, '<i class="material-icons">star_border</i>');
    }
}

function create_location_choice_dropdown({name, icon, class_name}) {

    const elem = document.createElement("div");
    insert_HTML(elem, `<i class="material-icons">${icon}</i> ${name}`);
    elem.classList.add("location_choice_dropdown", class_name);

    elem.addEventListener("click", (event)=>{
        let target = event.target;
        if(target.classList.contains("material-icons")) {
            target = target.parentNode;
        }

        if(target.classList.contains("location_choice_dropdown")) {
            target.classList.toggle("location_choice_dropdown_expanded");

            //done after toggling class, so it will trigger if class was NOT present when clicked
            if(target.classList.contains("location_choice_dropdown_expanded")) {
                target.scrollIntoView({block: "end", inline: "nearest", behavior: "smooth"});
            }
        }
    });

    return elem;
}

/**
 * 
 * @param {*} location 
 * @param {*} category 
 * @return {Array} an array of html nodes presenting the available choices
 */
function create_location_choices({location, category, is_combat = false}) {
    let choice_list = [];

    if(category === "talk") {
        for(let i = 0; i < location.npcs.length; i++) { 
            const npc = NPCRegistry.get(location.npcs[i]);
            const dialogue = npc.getDialogueComponent();

            if(!npc.canBeDisplayed(get_context()) || !dialogue.canBeDisplayed(get_context())) {
                continue;
            }

            const lines_available = Object.values(dialogue.textlines).filter(textline => {
                return textline.canBeDisplayed(get_context());
            }).length;

            const actions_available = Object.values(dialogue.actions).filter(action => {
                return action.canBeDisplayed(get_context());
            }).length;
            
            if(!lines_available && !actions_available) {
                continue;
            }
            
            const dialogue_div = document.createElement("div");
            
            insert_HTML(dialogue_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + dialogue.getStartingText({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled}));
            dialogue_div.classList.add("start_dialogue", "location_choice");
            dialogue_div.setAttribute("onclick", "start_dialogue(event);");
            dialogue_div_to_talkable.set(dialogue_div, npc);
            choice_list.push(dialogue_div);
        }
    } else if (category === "trade") {
        for(let i = 0; i < location.npcs.length; i++) { 
            const npc = NPCRegistry.get(location.npcs[i]);
            if(!npc.tags.trader) {
                continue;
            }

            const trader = npc.getTraderComponent();
            
            if(!npc.canBeDisplayed(get_context()) || !trader.canBeDisplayed(get_context())) { //skip if trader is not available
                continue;
            }
            
            const trader_div = document.createElement("div");  

            insert_HTML(trader_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + trader.trade_text);
            trader_div.classList.add("start_trade", "location_choice");
            trader_div.setAttribute("data-trader", location.npcs[i]);
            trader_div.setAttribute("onclick", "startTrade(this.getAttribute('data-trader'));");
            choice_list.push(trader_div);
        }
    } else if (category === "property") {
        get_properties_for_sale(location.id).forEach(property_location => {
            const property_div = document.createElement("div");
            const price = get_property_price(property_location);
            const affordability_class = character.money >= price ? "" : " property_unaffordable";
            const discount_text = price < property_location.property.price ? ` <span class="property_discount">(reputation: -${Math.round(100*(1 - price/property_location.property.price))}%)</span>` : "";

            insert_HTML(property_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> Buy the [${property_location.name}] for <span class="property_price${affordability_class}">${format_money(price)}</span>${discount_text}`);
            property_div.classList.add("start_property", "location_choice");
            property_div.setAttribute("data-property", property_location.id);
            property_div.setAttribute("onclick", "buy_property(this.getAttribute('data-property'));");

            const property_tooltip = document.createElement("div");
            property_tooltip.classList.add("job_tooltip");
            let tooltip_content = property_location.property.sale_description ? `${property_location.property.sale_description}<br><br>` : "";
            tooltip_content += "Owning it gives you:<br>" + get_property_benefits(property_location).map(benefit => `- ${benefit}`).join("<br>");
            insert_HTML(property_tooltip, tooltip_content);
            property_div.appendChild(property_tooltip);

            choice_list.push(property_div);
        });
    } else if (category === "property_upgrade") {
        get_available_property_upgrades(location.id).forEach(upgrade_id => {
            const upgrade = property_upgrades[upgrade_id];
            const upgrade_div = document.createElement("div");
            upgrade_div.setAttribute("data-property_upgrade", upgrade_id);
            if(has_property_upgrade(location.id, upgrade_id)) {
                insert_HTML(upgrade_div, `<i class="material-icons location_choice_icon">check_box</i> ${upgrade.name} (installed)`);
                upgrade_div.classList.add("property_upgrade_installed", "location_choice");
            } else {
                const affordability_class = get_property_upgrade_obstacle(location.id, upgrade_id) ? " property_unaffordable" : "";
                const costs = [format_money(upgrade.price), ...upgrade.materials.map(material => format_upgrade_material(material))];
                insert_HTML(upgrade_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> Get a [${upgrade.name}]: <span class="property_price${affordability_class}">${costs.join(", ")}</span>`);
                upgrade_div.classList.add("start_property_upgrade", "location_choice");
                upgrade_div.setAttribute("onclick", "buy_property_upgrade(this.getAttribute('data-property_upgrade'));");
            }

            const upgrade_tooltip = document.createElement("div");
            upgrade_tooltip.classList.add("job_tooltip");
            let tooltip_content = `${upgrade.description}<br><br>` + get_property_upgrade_effect_lines(location, upgrade).map(line => `- ${line}`).join("<br>");
            const obstacle = has_property_upgrade(location.id, upgrade_id) ? null : get_property_upgrade_obstacle(location.id, upgrade_id);
            if(obstacle) {
                tooltip_content += `<br><br><i>${obstacle}</i>`;
            }
            insert_HTML(upgrade_tooltip, tooltip_content);
            upgrade_div.appendChild(upgrade_tooltip);

            choice_list.push(upgrade_div);
        });
    } else if (category === "contracts") {
        choice_list.push(...create_contract_choices(location));
    } else if (category === "interact") {
        for(let i = 0; i < location.interactables.length; i++) { 
            const interactable = interactableRegistry.get(location.interactables[i]);
            const dialogue = interactable.getDialogueComponent();

            if(!interactable.canBeDisplayed(get_context()) || !dialogue.canBeDisplayed(get_context())) {
                continue;
            }

            const lines_available = Object.values(dialogue.textlines).filter(textline => {
                return textline.canBeDisplayed(get_context());
            }).length;

            const actions_available = Object.values(dialogue.actions).filter(action => {
                return action.canBeDisplayed(get_context());
            }).length;
            
            if(!lines_available && !actions_available) {
                continue;
            }
            
            const dialogue_div = document.createElement("div");
            
            insert_HTML(dialogue_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + dialogue.getStartingText({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled}));
            dialogue_div.classList.add("start_dialogue", "location_choice");
            dialogue_div.setAttribute("onclick", "start_dialogue(event);");
            choice_list.push(dialogue_div);
            dialogue_div_to_talkable.set(dialogue_div, interactable);
        }
    } else if (category === "work") {
        Object.keys(location.activities).forEach(key => {
            if(!activities[location.activities[key].activity_name]?.isUnlocked() 
                || !location.activities[key]?.canBeDisplayed(get_context()) 
                || activities[location.activities[key].activity_name].type !== "JOB") 
            {
                return;
            }
            
            const activity_div = document.createElement("div");

            activity_div.classList.add("activity_div", "location_choice");
            activity_div.setAttribute("data-activity", key);
            

            if(can_work(location.activities[key])) {
                activity_div.classList.add("start_activity");
                activity_div.setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");
            } else {
                activity_div.classList.add("activity_unavailable");
            }

            const job_tooltip = document.createElement("div");
            let job_tooltip_content = "";
            job_tooltip.classList.add("job_tooltip");
            if(!location.activities[key].infinite){
                if(location.activities[key].availability_time) {
                    job_tooltip_content = `Available from ${location.activities[key].availability_time.start} to ${location.activities[key].availability_time.end} <br>`;
                }
                if(location.activities[key].availability_seasons) {
                    if(location.activities[key].availability_seasons.length === 3) {
                        const unavailable_seasons = seasons.filter(x => !location.activities[key].availability_seasons.includes(x));
                        job_tooltip_content += `Not available during ${unavailable_seasons.toString().replaceAll(",",", ")} <br>`;
                    } else {
                        job_tooltip_content += `Available during ${location.activities[key].availability_seasons.toString().replaceAll(",",", ")} <br>`;
                    }
                }
            }
            const {gathering_time_needed} =  location.activities[key].getActivityEfficiency();
            job_tooltip_content += `Pays ${format_money(location.activities[key].get_payment())} per every ` +  
                    `${format_working_time(gathering_time_needed)} worked`;
            insert_HTML(job_tooltip, job_tooltip_content);
            activity_div.appendChild(job_tooltip);
    
            insert_HTML(activity_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + location.activities[key].starting_text);
            choice_list.push(activity_div);
        });
    } else if (category === "explore") {
        Object.keys(location.activities).forEach(key => {
            if(!activities[location.activities[key].activity_name]?.tags?.exploring || !location.activities[key]?.canBeDisplayed(get_context())) {
                return;
            }
            const activity_div = document.createElement("div");
            activity_div.classList.add("activity_div", "location_choice");
            activity_div.setAttribute("data-activity", key);
            if(can_work(location.activities[key])) {
                activity_div.classList.add("start_activity");
                activity_div.setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");
            } else {
                activity_div.classList.add("activity_unavailable");
            }
            activity_div.appendChild(create_exploration_tooltip(location.id));
            const progress = get_site_progress(location.id, get_conditions_checker());
            insert_HTML(activity_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + location.activities[key].starting_text
                                    + ` <span class="exploration_count">(${progress.found} of ${progress.total} found)</span>`);
            choice_list.push(activity_div);
        });
    } else if (category === "train") {
        Object.keys(location.activities).forEach(key => {
            if(!activities[location.activities[key].activity_name]?.canBeDisplayed(get_context())
                || activities[location.activities[key].activity_name].tags?.exploring
                || !location.activities[key]?.canBeDisplayed(get_context())
                || activities[location.activities[key].activity_name].type !== "TRAINING"
                || activities[location.activities[key].activity_name].base_skills_names.filter(skill => !skills[skill].isUnlocked()).length > 0) 
            {
                return;
            }

            const activity_div = document.createElement("div");

            activity_div.classList.add("activity_div", "start_activity", "location_choice");
            activity_div.setAttribute("data-activity", key);
            activity_div.setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");

            if(location.activities[key].availability_seasons) {
                const activity_tooltip = document.createElement("div");
                activity_tooltip.classList.add("job_tooltip");
                if(location.activities[key].availability_seasons.length === 3) {
                    const unavailable_seasons = seasons.filter(x => !location.activities[key].availability_seasons.includes(x));
                    insert_HTML(activity_tooltip, `Not available during ${unavailable_seasons.toString().replaceAll(",",", ")} <br>`);
                } else {
                    insert_HTML(activity_tooltip, `Available during ${location.activities[key].availability_seasons.toString().replaceAll(",",", ")} <br>`);
                }
                activity_div.appendChild(activity_tooltip);
            }

            insert_HTML(activity_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + location.activities[key].starting_text);
            choice_list.push(activity_div);
        });
    } else if (category === "gather") {
        Object.keys(location.activities).forEach(key => {
            if(!activities[location.activities[key].activity_name]?.canBeDisplayed(get_context())
                || !location.activities[key]?.canBeDisplayed(get_context())
                || activities[location.activities[key].activity_name].type !== "GATHERING"
                || activities[location.activities[key].activity_name].base_skills_names.filter(skill => !skills[skill].isUnlocked()).length > 0) 
            {
                return;
            }

            const activity_div = document.createElement("div");

            activity_div.classList.add("activity_div", "start_activity", "location_choice");
            activity_div.setAttribute("data-activity", key);
            

            if(can_work(location.activities[key])) {
                activity_div.classList.add("start_activity");
                activity_div.setAttribute("onclick", "start_activity(this.getAttribute('data-activity'));");
            } else {
                activity_div.classList.add("activity_unavailable");
            }

            activity_div.appendChild(create_gathering_tooltip(location.activities[key]));

            insert_HTML(activity_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + location.activities[key].starting_text);
            choice_list.push(activity_div);
        });
    } else if (category === "travel") {
        if(!is_combat){
            for(let i = 0; i < location.connected_locations.length; i++) { 
                
                if(!location.connected_locations[i].location.canBeStarted(get_context())) { //skip if not unlocked or if finished
                    continue;
                }
                if(location.connected_locations[i].location.is_challenge) {
                    continue;
                    //challenges displayed separately
                }

                const action = document.createElement("div");
                let action_html_content = "";

                //a way whose conditions fail is shown greyed, with what it needs (docs/world.md, W1)
                const connection = location.connected_locations[i];
                if(!is_connection_open(connection)) {
                    action.classList.add("travel_normal", "travel_closed", "location_choice");
                    const text = "custom_text" in connection ? connection.custom_text : `Go to [${connection.location.name}]`;
                    insert_HTML(action, `<div class='location_choice_icon_box'><i class="material-icons location_choice_icon">block</i></div> ${text}`
                                      + (connection.conditions_text ? ` <span class="travel_conditions_text">(${connection.conditions_text})</span>` : ""));
                    choice_list.push(action);
                    continue;
                }
                const toll = get_connection_toll(connection);
                
                const travel_time = format_time({time: {minutes: travel_times[location.id][location.connected_locations[i].location.id]}})
                                  + (toll > 0 ? `, toll ${format_money(toll)}` : "");

                if(location.connected_locations[i].location.tags.safe_zone) {// check again if connected location is normal or combat
                    action.classList.add("travel_normal");
                    if("custom_text" in location.connected_locations[i]) {
                        action_html_content = `<div class='location_choice_icon_box'><i class="material-icons location_choice_icon">check_box_outline_blank</i></div> ` + location.connected_locations[i].custom_text + " [" + travel_time + "]";
                    } else {
                        action_html_content = `<div class='location_choice_icon_box'><i class="material-icons location_choice_icon">check_box_outline_blank</i></div> ` + "Go to [" + location.connected_locations[i].location.name+"]"+" [" + travel_time + "]";
                    }
                } else {
                    action.classList.add("travel_combat");
                    if("custom_text" in location.connected_locations[i]) {
                        action_html_content = `<div class='location_choice_icon_box'><i class="material-icons">warning_amber</i></div> ` + location.connected_locations[i].custom_text + " [" + travel_time + "]";
                    } else {
                        action_html_content = `<div class='location_choice_icon_box'><i class="material-icons">warning_amber</i></div>  ` + "Enter the [" + location.connected_locations[i].location.name+"] [" + travel_time + "]";
                    }
                }

                insert_HTML(action, action_html_content);

                //a combat zone's tooltip lists the creatures known to live there (docs/bestiary.md, B2)
                if(!location.connected_locations[i].location.tags.safe_zone) {
                    const creatures = get_zone_creatures_html(location.connected_locations[i].location);
                    if(creatures) {
                        const zone_tooltip = document.createElement("div");
                        zone_tooltip.classList.add("job_tooltip", "zone_creatures_tooltip");
                        set_HTML(zone_tooltip, creatures);
                        action.appendChild(zone_tooltip);
                    }
                }
            
                action.classList.add("action_travel", "location_choice");
                action.setAttribute("data-travel", location.connected_locations[i].location.id);
                action.setAttribute("onclick", "change_location({location_id: this.getAttribute('data-travel')});");
        
                choice_list.push(action);
            } 
            choice_list.push(...create_passage_choices(location));
        } else {
            const action = document.createElement("div");
            let action_html_content = "";
            action.classList.add("travel_normal", "action_travel", "location_choice");

            const travel_time = format_time({time: {minutes: travel_times[location.id][location.parent_location.id]}});
            let travel_time_text = "";
            if(travel_time) {
                travel_time_text = " [" + travel_time + "]";
            }
            if(location.leave_text) {
                action_html_content = location.leave_text + travel_time_text;
            } else {
                action_html_content = "Go back to [" + location.parent_location.name + "]" + travel_time_text;
            }

            insert_HTML(action, action_html_content);
            action.setAttribute("data-travel", location.parent_location.id);
            action.setAttribute("onclick", "change_location({location_id:this.getAttribute('data-travel')});");

            choice_list.push(action);
        }

        if(last_location_with_bed && location.tags.combat_zone) {
            const last_bed = locations[last_location_with_bed];

            const action = document.createElement("div");
            let action_html_content = "";
            action.classList.add("action_travel", "travel_normal", "location_choice");

            const travel_time = format_time({time: {minutes: travel_times[location.id][last_bed.id]}});
            
            if(!is_combat) {
                action_html_content += `<i class="material-icons location_choice_icon">check_box_outline_blank</i> `
            }
            if(travel_time) {
                action_html_content += `Quick return to [${last_bed.name}]` +" [" + travel_time + "]";
            } else {
                action_html_content += `Quick return to [${last_bed.name}]`;
            }

            insert_HTML(action, action_html_content);
            action.setAttribute("data-travel", last_bed.name);
            action.setAttribute("onclick", "change_location({location_id:this.getAttribute('data-travel')});");
    
            choice_list.push(action);
        }

        if(location.is_dungeon) {
            choice_list.push(...create_dungeon_choices());
        }

        choice_list.sort((a,b) => b.classList.contains("travel_normal") - a.classList.contains("travel_normal"));
    } else if (category === "challenge") {
        const available_challenges = location.connected_locations.filter(loc => (loc.location.is_challenge && loc.location.canBeDisplayed(get_context())));
       
        for(let i = 0; i < available_challenges.length; i++) { 
            const action = document.createElement("div");
            let action_html_content = "";
            action.classList.add("travel_combat", "location_choice");
            if("custom_text" in available_challenges[i]) {
                action_html_content = `<i class="material-icons">warning_amber</i>  ` + available_challenges[i].custom_text;
            } else {
                action_html_content = `<i class="material-icons">warning_amber</i>  ` + "Enter the " + available_challenges[i].location.name;
            }
            
            insert_HTML(action, action_html_content);
            action.classList.add("action_travel");
            action.setAttribute("data-travel", available_challenges[i].location.id);
            action.setAttribute("onclick", "change_location({location_id:this.getAttribute('data-travel')});");
    
            choice_list.push(action);
        }
    } else if (category === "action") {
        Object.keys(location.actions).forEach(key => {
            if(!location.actions[key].canBeDisplayed(get_context())) {
                return;
            }

            const location_action_div = document.createElement("div");

            location_action_div.classList.add("location_action_div", "start_game_action", "location_choice");
            location_action_div.setAttribute("data-location_action", key);
            location_action_div.setAttribute("onclick", "start_game_action(this.getAttribute('data-location_action'));");

            location_action_div.appendChild(create_location_action_tooltip(location.actions[key]));
    
            insert_HTML(location_action_div, `<i class="material-icons location_choice_icon">check_box_outline_blank</i> ` + location.actions[key].starting_text
                                             + get_textline_price_html(location.actions[key].price));
            choice_list.push(location_action_div);
        });
    } else if (category === "fast_travel") {
        choice_list = create_fast_travel_choices();
    } else if (category === "waystone") {
        choice_list = create_waystone_choices(location);
    }

    return choice_list;
}

/**
 * a location can be fast travelled to if it's available and there's a known way there
 * (after a regression, favourites and kept properties can be cut off until the way to them is unlocked again)
 * @param {String} location_id 
 */
function is_fast_travel_target(location_id) {
    return location_id !== current_location.id 
        && locations[location_id]?.canBeStarted(get_context())
        && (Number.isFinite(travel_times[current_location.id]?.[location_id]) || Number.isFinite(get_best_travel(location_id).time));
}

/**
 * @param {String} location_id 
 * @returns {String} the time of the fastest way there, and its passages and their fares when it takes some (docs/world.md, W3)
 */
function format_fast_travel_time(location_id) {
    const best = get_best_travel(location_id);
    let text = format_time({time: {minutes: best.time}});
    if(best.with_passages) {
        const names = [...new Set(best.passages.map(passage_id => get_passage_short_name(passage_id)))];
        text += `, by ${names.join(" and ")}` + (best.cost > 0 ? `, ${format_money(best.cost)}` : "");
    }
    return text;
}

/**
 * @param {String} passage_id 
 * @returns {String} its name without the article ("river barge")
 */
function get_passage_short_name(passage_id) {
    const name = passages_by_id(passage_id)?.name || passage_id;
    return name.replace(/^the /, "");
}

/**
 * @param {String} passage_id 
 * @returns {Passage} 
 */
function passages_by_id(passage_id) {
    return passages_registry[passage_id];
}

/**
 * @param {Passage} passage 
 * @returns {String} when it leaves next and how long until then, e.g. "leaves Thu 06:00, in 20h"
 */
function get_passage_departure_text(passage) {
    const now = get_week_minute(current_game_time);
    const wait = passage.getWait(now);
    if(!Number.isFinite(wait)) {
        return "doesn't run";
    }
    if(wait < 1) {
        return "leaves now";
    }
    return `leaves ${format_week_minute(now + wait)}, in ${format_time({time: {minutes: wait}})}`;
}

/**
 * @param {Passage} passage 
 * @returns {String} its timetable, e.g. "Mon, Thu at 06:00"
 */
function format_passage_timetable(passage) {
    const days = passage.departures.days_of_week.length === 7 ? "every day" 
                : (passage.departures.days_of_week.length === 6 && !passage.departures.days_of_week.includes("Sun")) ? "every day but Sunday"
                : week_days.filter(day => passage.departures.days_of_week.includes(day)).join(", ");
    const hours = passage.departures.hours.map(hour => `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`);
    return `${days} at ${hours.join(", ")}`;
}

/**
 * @param {Location} location 
 * @returns {Array} the choices of the passages that leave from there (docs/world.md, W3), greyed when they won't take the hero
 */
/**
 * a passage is offered once its destination is known (unlocked)
 */
function passage_has_known_target(passage) {
    return !!locations[passage.to]?.canBeStarted(get_context());
}

function create_passage_choices(location) {
    const choices = [];
    get_passages_from(location.id).forEach(passage => {
        const target = locations[passage.to];
        if(!passage_has_known_target(passage)) {
            return;
        }
        const icon = passage_kinds[passage.kind]?.icon || "directions_boat";
        const action = document.createElement("div");
        action.setAttribute("data-passage", passage.id);
        const tooltip = document.createElement("div");
        tooltip.classList.add("job_tooltip", "passage_tooltip");
        set_HTML(tooltip, (passage.description ? `${passage.description}<br>` : "")
                         + `Leaves ${format_passage_timetable(passage)}, ${format_time({time: {minutes: passage.duration}})} on the way`
                         + `<br>Fare: ${format_money(passage.fare)}`);
        if(!is_passage_open(passage)) {
            action.classList.add("travel_normal", "travel_closed", "travel_passage", "location_choice");
            insert_HTML(action, `<div class='location_choice_icon_box'><i class="material-icons location_choice_icon">block</i></div> `
                              + `Take ${passage.name} to [${target.name}]`
                              + (passage.conditions_text ? ` <span class="travel_conditions_text">(${passage.conditions_text})</span>` : ""));
            action.appendChild(tooltip);
            choices.push(action);
            return;
        }
        action.classList.add("travel_normal", "action_travel", "travel_passage", "location_choice");
        insert_HTML(action, `<div class='location_choice_icon_box'><i class="material-icons location_choice_icon">${icon}</i></div> `
                          + `Take ${passage.name} to [${target.name}] [<span class="passage_departure">${get_passage_departure_text(passage)}</span>; `
                          + `${format_time({time: {minutes: passage.duration}})}, ${format_money(passage.fare)}]`);
        action.appendChild(tooltip);
        action.setAttribute("onclick", "take_passage(this.getAttribute('data-passage'));");
        choices.push(action);
    });
    return choices;
}

/**
 * updates when the passages shown in the travel list leave (the clock moves while the hero stands there)
 */
function update_displayed_passage_departures() {
    const travel = location_choice_divs["locations"];
    if(!travel) {
        return;
    }
    travel.querySelectorAll("[data-passage] .passage_departure").forEach(element => {
        const passage = passages_by_id(element.closest("[data-passage]").getAttribute("data-passage"));
        if(passage) {
            element.textContent = get_passage_departure_text(passage);
        }
    });
}

/**
 * @param {Location} location 
 * @returns {Array} the waystone's choices (docs/world.md, W3): attuning to it, then a step to each other attuned stone
 */
function create_waystone_choices(location) {
    const choices = [];
    const waystone = waystones[location.id];
    if(!waystone) {
        return choices;
    }
    if(!is_waystone_attuned(location.id)) {
        const action = document.createElement("div");
        action.classList.add("location_choice", "waystone_choice");
        action.setAttribute("onclick", "attune_to_waystone();");
        insert_HTML(action, `<i class="material-icons location_choice_icon">touch_app</i> Lay your hand on ${waystone.name}`);
        const tooltip = document.createElement("div");
        tooltip.classList.add("job_tooltip", "waystone_tooltip");
        set_HTML(tooltip, `An old standing stone, worn smooth, with a hum you feel more than hear.<br>Attuning to it asks that ${waystone.attune_conditions_text}`);
        action.appendChild(tooltip);
        choices.push(action);
        return choices;
    }
    const targets = get_attuned_waystones().filter(location_id => location_id !== location.id);
    const cost = get_waystep_cost();
    const cost_text = cost.mana ? `${cost.mana} mana` : (cost.shard ? `a waystone shard (${get_waystone_shard_count()} left)` 
                                                                    : (is_awakened() ? `${config.waystep_mana_cost} mana or a waystone shard` : "a waystone shard"));
    if(targets.length === 0) {
        const action = document.createElement("div");
        action.classList.add("location_choice", "waystone_choice", "activity_unavailable");
        insert_HTML(action, `<i class="material-icons location_choice_icon">auto_awesome</i> ${capitalize_first_letter(waystone.name)} hums. Attune to another stone to step to it`);
        choices.push(action);
        return choices;
    }
    targets.forEach(location_id => {
        const target = locations[location_id];
        const action = document.createElement("div");
        action.classList.add("location_choice", "waystone_choice", "travel_normal");
        action.setAttribute("data-waystep", location_id);
        const is_open = target?.canBeStarted(get_context());
        if(cost.missing || !is_open) {
            action.classList.add("activity_unavailable");
        } else {
            action.classList.add("action_travel");
            action.setAttribute("onclick", "waystep(this.getAttribute('data-waystep'));");
        }
        insert_HTML(action, `<i class="material-icons location_choice_icon">auto_awesome</i> Waystep to [${target?.name || location_id}] `
                          + `[${format_time({time: {minutes: config.waystep_minutes}})}, ${is_open ? cost_text : "closed"}]`);
        choices.push(action);
    });
    return choices;
}

function create_fast_travel_choices() {
    let choice_list = [];

    let available_fast_travel = 
    [
        ...Object.keys(favourite_locations).filter(key => (key !== current_location.id)),
        ...Object.keys(unlocked_beds).filter(key => (key !== current_location.id && locations[key].canBeStarted(get_context())))
    ];

    if(last_combat_location && !available_fast_travel.includes(last_combat_location)) {
        available_fast_travel.push(last_combat_location);
    }
    available_fast_travel = [...new Set(available_fast_travel)]; //a favourite can also be a rented bed

    available_fast_travel = available_fast_travel.sort((a,b) => {
        if(locations[a].housing?.isUnlocked() && !locations[b].housing?.isUnlocked()) {
            return -1;
        } else if(!locations[a].housing?.isUnlocked() && locations[b].housing?.isUnlocked()) {
            return 1;
        } else {
            if(locations[a].tags.safe_zone && !locations[b].tags.safe_zone) {
                return -1;
            } else if(!locations[a].tags.safe_zone && locations[b].tags.safe_zone) {
                return 1;
            } else {
                return 0;
            }
        }
    });

    //grouped by region of the atlas (docs/world.md, W1): the hero's own first, then in the atlas's order
    const region_order = Object.keys(regions);
    const here = get_location_region_id(current_location);
    const get_region_rank = (location_id) => {
        const region_id = get_location_region_id(locations[location_id]);
        return region_id === here ? -1 : (region_order.includes(region_id) ? region_order.indexOf(region_id) : region_order.length);
    };
    available_fast_travel = available_fast_travel.filter(location_id => is_fast_travel_target(location_id))
                                                 .sort((a,b) => get_region_rank(a) - get_region_rank(b));
    const shown_regions = new Set(available_fast_travel.map(location_id => get_location_region_id(locations[location_id])));
    let last_region;

    for(let i = 0; i < available_fast_travel.length; i++) { 
        if(!is_fast_travel_target(available_fast_travel[i])) { //skip if not unlocked, finished, unreachable, or the current location
            continue;
        }

        const region_id = get_location_region_id(locations[available_fast_travel[i]]);
        if(shown_regions.size > 1 && region_id !== last_region) {
            const header = document.createElement("div");
            header.classList.add("fast_travel_region_header");
            header.setAttribute("data-region", region_id || "");
            header.textContent = regions[region_id] ? translate(regions[region_id].name) : "Elsewhere";
            choice_list.push(header);
            last_region = region_id;
        }

        const action = document.createElement("div");
        let action_html_content = "";
        const travel_time = format_fast_travel_time(available_fast_travel[i]);

        if(locations[available_fast_travel[i]].tags.safe_zone) {
        
            action.classList.add("travel_normal");

            if(locations[available_fast_travel[i]].housing?.isUnlocked()) {
                action_html_content = `<i class="material-icons">bed</i> <span class="fast_travel_name">` + "Travel to [" + locations[available_fast_travel[i]].name+"] [" + travel_time + "]</span>";
            } else {
                action_html_content = `<i class="material-icons location_choice_icon">check_box_outline_blank</i> <span class="fast_travel_name">` + "Travel to [" + locations[available_fast_travel[i]].name+"] [" + travel_time + "]</span>";
            }
            
            action.classList.add("action_travel", "location_choice");
            action.setAttribute("data-travel", locations[available_fast_travel[i]].id);
            action.setAttribute("onclick", "change_location({location_id:this.getAttribute('data-travel'), event, fast_travel: true});");
        } else {            
            action.classList.add("travel_combat");
            
            action_html_content = `<i class="material-icons">warning_amber</i> <span class="fast_travel_name">Travel to [${locations[available_fast_travel[i]].name}] [${travel_time}] </span>`;
            
            action.classList.add("action_travel", "location_choice");
            action.setAttribute("data-travel", locations[available_fast_travel[i]].id);
            action.setAttribute("onclick", "change_location({location_id: this.getAttribute('data-travel'), event, fast_travel: true});");
        }

        insert_HTML(action, action_html_content);

        if(!locations[available_fast_travel[i]].housing?.isUnlocked() && locations[available_fast_travel[i]].id !== last_combat_location) {
            const removal_button = document.createElement("span");
            insert_HTML(removal_button, `<i class="material-icons fast_travel_removal_button">close</i>`);
            removal_button.setAttribute("onclick","remove_location_from_favourites({location_id:this.parentNode.getAttribute('data-travel')})");
            action.appendChild(removal_button);
        }

        choice_list.push(action);
    }
    return choice_list;
}

function remove_fast_travel_choice({location_id}) {
    if(!location_choice_divs["fast_travel"]) {
        return;
    }
    
    const element = location_choice_divs["fast_travel"].querySelector(`[data-travel="${location_id}"`);

    if(!element) {
        return;
    }

    if(location_id === last_combat_location || locations[location_id].housing?.isUnlocked()) {
        //remove only button
        element.getElementsByClassName("fast_travel_removal_button")[0].parentNode.remove();
    } else {
        //remove full element
        element.remove();
    }
}

/**
 * @returns {Array} the Undercroft's choices (docs/world.md, W4): the stairs down once the floor is cleared, and going down on one's own
 */
function create_dungeon_choices() {
    const choices = [];
    if(can_descend()) {
        const action = document.createElement("div");
        action.classList.add("travel_normal", "action_travel", "location_choice", "dungeon_descend_choice");
        insert_HTML(action, `Take the stairs down to floor [${dungeon_state.floor + 1}]`
                            + ` [${format_time({time: {minutes: config.dungeon_descend_minutes}})}]`);
        action.setAttribute("onclick", "descend_dungeon();");
        choices.push(action);
    }
    const toggle = document.createElement("div");
    toggle.classList.add("travel_normal", "action_travel", "location_choice", "dungeon_auto_descend_choice");
    insert_HTML(toggle, `<i class="material-icons location_choice_icon">${dungeon_state.auto_descend ? "check_box" : "check_box_outline_blank"}</i> `
                        + "Go down on your own once a floor is cleared");
    toggle.setAttribute("onclick", "toggle_dungeon_auto_descend();");
    choices.push(toggle);
    return choices;
}

/**
 * the Undercroft's counts: the fights left on the floor, and the floor with the deepest one ever cleared
 */
function update_dungeon_counts() {
    const floor = dungeon_state.floor;
    let left;
    if(dungeon_state.cleared) {
        left = "cleared";
    } else if(is_guardian_floor(floor)) {
        left = `the guardian of the ${get_stratum(floor).id.toLowerCase()}`;
    } else {
        const fights = get_floor_fights(floor);
        left = `${Math.max(0, fights - dungeon_state.fights)} / ${fights}`;
    }
    enemy_count_div.children[0].children[1].innerText = left;
    clear_count_div.children[0].children[0].innerText = `Floor [${floor}], deepest ever [${regression_state.dungeon_record || 0}]`;
}

function update_displayed_combat_location(location, {keep_tab = false} = {}) {

    document.documentElement.style.setProperty('--location_desc_tooltip_visibility', "visible");
    clear_action_div();
    clear_HTML_content(location_types_div);
    let action;

    update_location_icon(location);

    clear_count_div.style.display = "block";
    enemy_count_div.style.display = "block";
    combat_div.style.display = "block";

    if(!game_options.disable_combat_autoswitch && !keep_tab) {
        combat_switch.click();
        combat_switch.classList.add("active_selection_button");
        inventory_switch.classList.remove("active_selection_button");
    } 
    combat_switch.style.pointerEvents = "auto";
    combat_switch.style.cursor = "pointer";
    combat_switch.style.color = "white";

    document.documentElement.style.setProperty('--actions_div_height', getComputedStyle(document.body).getPropertyValue('--actions_div_height_combat'));
    document.documentElement.style.setProperty('--actions_div_top', getComputedStyle(document.body).getPropertyValue('--actions_div_top_combat'));


    if(location.is_dungeon) {
        update_dungeon_counts();
    } else {
        enemy_count_div.children[0].children[1].innerText = location.enemy_count - location.enemy_groups_killed % location.enemy_count + " / " + location.enemy_count;
        clear_count_div.children[0].children[0].innerText = "Clears: [" + Math.floor(location.enemy_groups_killed / location.enemy_count) +"]";
    }

    action = create_location_choices({location: location, category: "travel", is_combat: true});

    action_div.append(...action);

    location_name_span.innerText = current_location.get_display_name?.() || current_location.name;
    if(current_location.types.length == 0) {
        document.documentElement.style.setProperty('--location_name_div_width', '390px');
    } else {
        document.documentElement.style.setProperty('--location_name_div_width', '250px');
    }

    location_tooltip.innerText = current_location.getDescription();
    //and the creatures known to live there (docs/bestiary.md, B2)
    const zone_creatures = get_zone_creatures_html(current_location);
    if(zone_creatures) {
        insert_HTML(location_tooltip, "<br><br>" + zone_creatures);
    }
    //broken time (docs/world.md, W14)
    if(current_location.replays_last_fight) {
        insert_HTML(location_tooltip, "<br><br><i>Time is unwound here: if you leave before the clear, the last fight you won hasn't happened yet, and comes again</i>");
    }
    location_tooltip.classList.add("location_tooltip");
    
    document.getElementById("location_description_div").innerText = current_location.getDescription();
    create_location_types_display(current_location);
}

function update_location_kill_count(location) {
    if(location.is_dungeon) {
        update_dungeon_counts();
        return;
    }
    enemy_count_div.children[0].children[1].innerText = location.enemy_count - location.enemy_groups_killed % location.enemy_count + " / " + location.enemy_count;
    clear_count_div.children[0].children[0].innerText = "Clears: [" + Math.floor(location.enemy_groups_killed / location.enemy_count) +"]";
}

/**
 * @param {Object} [price] a bargain's price (Textline.price, docs/world.md W10; GameAction.price, W11): {health_share, mana, mana_share, souls_share}
 * @returns {String} what it costs, after the textline's name or the action's text ("" for one without a price)
 */
function get_textline_price_html(price) {
    if(!price) {
        return "";
    }
    const parts = [];
    if(price.health_share) {
        parts.push(`${Math.round(100*price.health_share)}% of your health`);
    }
    if(price.mana) {
        parts.push(`${price.mana} mana`);
    }
    if(price.mana_share) {
        parts.push(price.mana_share >= 1 ? "all your mana" : `${Math.round(100*price.mana_share)}% of your mana`);
    }
    if(price.souls_share) {
        parts.push(`${Math.round(100*price.souls_share)}% of this life's souls`);
    }
    return ` <span class="textline_price">[price: ${parts.join(", ")}]</span>`;
}

function create_location_types_display(current_location){
    for(let i = 0; i < current_location.types?.length; i++) {
        const type_div = document.createElement("div");

        //a type that weighs only at times (W7: scorching, while it's hot; W8: submerged, without water breathing; W9: frozen, while the cold
        //reaches the hero; W10: bewildering, without fey sight; W12: ashfall, while ash falls on a hero without an ash ward; W13: gale, while a gale
        //blows on a hero whose footing doesn't hold) is greyed out when it doesn't
        const is_active = is_location_type_active(current_location.types[i].type);
        insert_HTML(type_div, current_location.types[i].type + (current_location.types[i].stage>1?` ${"I".repeat(current_location.types[i].stage)}`:""));
        type_div.classList.add("location_type_div");
        if(!is_active) {
            type_div.classList.add("location_type_inactive");
        }

        const type_tooltip = document.createElement("div");
        let type_tooltip_html_content = translate(location_types[current_location.types[i].type].stages[current_location.types[i].stage].description);
        if(!is_active) {
            const why = {
                scorching: `: it's cooler than ${Math.round(10*get_scorching_threshold())/10}°C`,
                submerged: ": you can breathe under water",
                bewildering: ": you see through the glamours (fey sight)",
                frozen: `: you're warm enough (it weighs at or below ${Math.round(10*get_freezing_threshold())/10}°C)`,
                ashfall: is_ashfall() ? ": your ash ward keeps the ash out of your lungs and eyes" : ": no ash is falling now",
                gale: is_gale() ? ": your footing holds against the gale" : ": no gale is blowing now",
            }[current_location.types[i].type] || "";
            type_tooltip_html_content += `<br><i>It doesn't weigh on you now${why}</i>`;
        }
        //a gale place that throws (W13, check_gale_throw() in main.js): the chance of each roll, lowered by Equilibrium
        if(current_location.types[i].type === "gale" && current_location.gale_throw) {
            const equilibrium = skills["Equilibrium"];
            const share = equilibrium ? Math.min(1, equilibrium.getCurrentLvl() / equilibrium.max_level) : 0;
            const chance = Math.round(1000 * current_location.gale_throw.chance * (1 - share)) / 10;
            type_tooltip_html_content += `<br><i>While it weighs on you, a gale may throw you off this place: a ${chance}% chance each hour (less with Equilibrium)</i>`;
        }
        type_tooltip.classList.add("location_type_tooltip");

        const {type, stage} = current_location.types[i];
        const {effects} = location_types[type].stages[stage];
        if(Object.keys(effects || {}).length > 0) {
            type_tooltip_html_content += `<br>`;

            Object.keys(effects).forEach(stat => {
                if(effects[stat].multiplier) {
                    const base = effects[stat].multiplier;
                    const actual = get_location_type_penalty(type, stage, stat, "multiplier");
                    type_tooltip_html_content += `<br>${stat_names[stat]} x${Math.round(1000*actual)/1000}`;
                    if(base != actual) {
                        type_tooltip_html_content += ` [base: x${effects[stat].multiplier}]`;
                    }
                }
                if(effects[stat].flat) {
                    const base = effects[stat].flat;
                    const actual = get_location_type_penalty(type, stage, stat, "flat");
                    type_tooltip_html_content += `<br>${stat_names[stat]}: ${Math.round(1000*actual)/1000}`;
                    if(base != actual) {
                        type_tooltip_html_content += ` [base: ${effects[stat].flat}]`;
                    }
                }
                
            });

        } //other effects to be done when/if they are added

        insert_HTML(type_tooltip, type_tooltip_html_content);
        type_div.appendChild(type_tooltip);
        location_types_div.appendChild(type_div);
    }
}

function update_displayed_location_types(current_location) {
    clear_HTML_content(location_types_div);
    create_location_types_display(current_location);
}

function open_crafting_window() {
    action_div.style.display = "none";
    document.getElementById("crafting_window").style.display = "block";

    //only show available categories
    let first_available_category = null;

    const elements = document.getElementById('crafting_mainpage_buttons').children;
    for (let i = 0; i < elements.length; i++) {
        let is_available = current_location.crafting.tiers[elements[i].dataset.crafting_category]

        elements[i].style.opacity = is_available ? "1" : "0.33";
        elements[i].style.pointerEvents = is_available ? "auto" : "none";

        if (is_available && !first_available_category) {
            first_available_category = elements[i];
        }
        if (!is_available && selected_crafting_category == elements[i].dataset.crafting_category) {
            selected_crafting_category = null;
        }
    }

    if (!selected_crafting_category || !selected_crafting_subcategory) {
        if (!first_available_category) {
            throw new Error(`${current_location} has crafting enabled but no available crafting stations!`);
        }

        first_available_category.click();
    }

    update_displayed_crafting_recipes();
    update_recipe_station_visibility();
}

/**
 * hides the recipes that only some stations have (station_locations, e.g. foci at the Mages' workshop) when elsewhere
 * @param {Object} [only] {category, subcategory, recipe_id} to update just that one
 */
function update_recipe_station_visibility(only) {
    Object.keys(recipes).forEach(category => {
        Object.keys(recipes[category]).forEach(subcategory => {
            Object.keys(recipes[category][subcategory]).forEach(recipe_id => {
                const recipe = recipes[category][subcategory][recipe_id];
                if(!recipe.station_locations || (only && (only.category !== category || only.subcategory !== subcategory || only.recipe_id !== recipe_id))) {
                    return;
                }
                const recipe_div = crafting_pages[category]?.[subcategory]?.querySelector(`[data-recipe_id="${recipe_id}"]`);
                if(recipe_div) {
                    recipe_div.style.display = recipe.isAvailableAt(current_location?.id) ? "" : "none";
                }
            });
        });
    });
}

function close_crafting_window() {
    action_div.style.display = "block";
    document.getElementById("crafting_window").style.display = "none";
    update_displayed_normal_location(current_location);
}

/**
 * @param {*} location a location with a property component
 * @returns {Array} short plain-text descriptions of what owning it gives
 */
/**
 * @param {Location} location a home
 * @param {PropertyUpgrade} upgrade
 * @returns {Array} what the upgrade does in that home, as lines of text (effects that don't apply there are left out)
 */
function get_property_upgrade_effect_lines(location, upgrade) {
    const lines = [];
    const effects = upgrade.effects;
    if(location.housing) {
        if(effects.sleep_multiplier) {
            lines.push(`sleep heals, rests and trains your Sleeping skill ${effects.sleep_multiplier}× as fast`);
        }
        if(effects.wound_healing_minutes) {
            lines.push(`${effects.wound_healing_minutes/60} hours of sleep heal your wounds, instead of ${config.wound_healing_sleep_minutes/60}`);
        }
        if(effects.warm_sleep) {
            lines.push("you don't get cold while you sleep here");
        }
        if(effects.worker_slots) {
            lines.push(`you can employ ${effects.worker_slots} more worker${effects.worker_slots === 1 ? "" : "s"} while you own this home`);
        }
    }
    Object.keys(effects.crafting_tiers || {}).forEach(category => {
        if(location.crafting?.tiers[category] > 0) {
            lines.push(`${translate("ui " + category)} ${translate("word tier")} +${effects.crafting_tiers[category]}`);
        }
    });
    return lines;
}

function get_property_benefits(location) {
    const benefits = [];
    if(location.housing?.isUnlocked()) {
        benefits.push("a bed to rest in, which you can fast travel back to from anywhere");
        benefits.push("access to your personal chest, the same one as in all your other homes");
    }
    if(location.crafting?.isUnlocked()) {
        const tiers = Object.keys(location.crafting.tiers).filter(crafting_category => location.crafting.tiers[crafting_category] > 0)
                            .map(crafting_category => `${translate("ui " + crafting_category)} ${translate("word tier")} ${location.crafting.tiers[crafting_category]}`);
        benefits.push(`a crafting station (${tiers.join(", ")})`);
    }
    if(location.is_under_roof) {
        benefits.push("a roof over your head");
    }
    return benefits;
}

function create_crafting_station_tooltip(location_crafting) {
    const tooltip = document.createElement("div");
    let html_content = "";
    Object.keys(location_crafting.tiers).forEach(crafting_category => {
        //magic at work (M7, src/work.js): Forge heart raises the tier while it lasts
        const bonus = location_crafting.tiers[crafting_category] > 0 ? get_station_tier_bonus(crafting_category) : 0;
        html_content += capitalize_first_letter(translate("ui " + crafting_category)) + " " + translate("word tier") + ": " + location_crafting.tiers[crafting_category]
                        + (bonus ? ` (+${bonus} from your magic, up to ${config.max_station_tier})` : "") + "<br>";
    });
    tooltip.classList.add("crafting_station_tooltip");
    insert_HTML(tooltip, html_content);
    return tooltip;
}

/**
 * switches between main pages of crafting menu (crafting, alchemy, cooking, etc)
 * @param {String} category 
 */
function switch_crafting_recipes_page(category) {
    selected_crafting_category = category;

    //only show buttons for subcategories that exist
    const elements = document.getElementById('crafting_subpage_buttons').children;
    for (let i = 0; i < elements.length; i++) {
        elements[i].style.display = recipes[category][elements[i].dataset.crafting_subcategory] ? "" : "none";
    }

    elements[0].click();

    unexpand_displayed_recipes();
}

/**
 * switches between subpages of a crafting page (items-components-equipment)
 * @param {String} category 
 * @param {String} subcategory 
 */
function switch_crafting_recipes_subpage(subcategory) {
    selected_crafting_subcategory = subcategory;

    const elements = document.querySelectorAll(`[data-crafting_category][data-crafting_subcategory]`);
    for (let i = 0; i < elements.length; i++) {
        if (elements[i].dataset.crafting_category == selected_crafting_category && elements[i].dataset.crafting_subcategory == selected_crafting_subcategory) {
            elements[i].style.display = "";
        }
        else {
            elements[i].style.display = "none";
        }
    }

    unexpand_displayed_recipes();
}

function unexpand_displayed_recipes() {
    const classes = ["selected_recipe", "selected_component_list", "selected_component_category"];
    for(let i = 0; i < classes.length; i++) {
        const elements = document.getElementsByClassName(classes[i]);
        for(let j = 0 ; j < elements.length; j++) {
            elements[j].classList.remove(classes[i]);
        }
    }
}

function get_recipe_page(category, subcategory) {
    if (!crafting_pages[category]) {
        crafting_pages[category] = {};
    }
    if (!crafting_pages[category][subcategory]) {
        crafting_pages[category][subcategory] = document.querySelector(`[data-crafting_category="${category}"][data-crafting_subcategory="${subcategory}"]`);
    }
    if (!crafting_pages[category][subcategory]) {
        let new_category = document.createElement('div');
        new_category.classList.add("crafting_category");
        new_category.classList.add("crafting_recipe_list");
        new_category.dataset.crafting_category = category;
        new_category.dataset.crafting_subcategory = subcategory;


        crafting_pages[category][subcategory] = document.getElementById("recipe_categories").appendChild(new_category);
    }

    return crafting_pages[category][subcategory];
}

function create_displayed_crafting_recipes() {
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            if(recipe_subcategory === "items") {
                clear_HTML_content(get_recipe_page(recipe_category, recipe_subcategory));
            }
            Object.keys(recipes[recipe_category][recipe_subcategory]).forEach(recipe => {
                add_crafting_recipe_to_display({category: recipe_category, subcategory: recipe_subcategory, recipe_id: recipe});
            });
        });
    });

    update_item_recipe_visibility();
}

function add_crafting_recipe_to_display({ category, subcategory, recipe_id }) {
    if (!recipes[category] || !recipes[category][subcategory] || !recipes[category][subcategory][recipe_id]) {
        throw new Error(`No such recipe as "${subcategory}/${subcategory}/${recipe_id}"`);
    }

    const recipe = recipes[category][subcategory][recipe_id];
    if(!recipe.isUnlocked()) {
        return;
    }
    const recipe_div = document.createElement("div");

    const recipe_name_span = document.createElement("span");
    recipe_name_span.innerText = recipe.name;

    recipe_div.append(recipe_name_span);
    recipe_div.classList.add("recipe_div");
    recipe_div.dataset.recipe_id = recipe_id;

    if(subcategory === "items") {
        recipe_name_span.classList.add("recipe_item_name");
        const result_count = recipe.getResult().count;
        set_HTML(recipe_div.children[0], '<i class="material-icons icon" style="visibility:hidden"> keyboard_double_arrow_down </i>' + recipe_div.children[0].innerText + (result_count>1?` x${result_count}`:''));
        //invisible icon added just so it properly matches in height and text position with recipes in other subcategories
        if(!recipe.get_availability().available_ammount) {
            recipe_div.classList.add("recipe_unavailable");
        }

        recipe_div.addEventListener("click", (event)=>{
            if(event.target.classList.contains("recipe_item_name") && !event.target.parentNode.classList.contains("recipe_unavailable")) {
                window.useRecipe(event.target);
            } else if(event.target.classList.contains("craft_ammount_button")) {
                window.useRecipe(event.target.parentNode, Number(event.target.dataset.craft_ammount));
            }
        });
        recipe_div.append(create_craft_amount_buttons());
        recipe_div.append(create_recipe_tooltip({category, subcategory, recipe_id}));
    } else if(subcategory === "components") {
        recipe_name_span.classList.add("recipe_name");
        set_HTML(recipe_div.children[0], '<i class="material-icons icon crafting_dropdown_icon"> keyboard_double_arrow_down </i>' + recipe_div.children[0].innerText);
        const material_selection = document.createElement("div");
        material_selection.classList.add("folded_material_list");
        recipe_div.addEventListener("click", (event)=>{
            if(event.target.classList.contains("recipe_name") || event.target.classList.contains("crafting_dropdown_icon")) {
                window.updateDisplayedMaterialChoice({category, subcategory, recipe_id});
                toggle_exclusive_class({element: recipe_div, class_name: "selected_recipe"});
            } 
        });

        recipe_div.append(material_selection);
    } else if(recipe.recipe_type === "component" || recipe.recipe_type === "componentless") {
        //component but from other category, which generally means clothing, or componentless, which currently means only capes
        
        recipe_name_span.classList.add("recipe_name");
        
        if(recipe.item_type === "Armor") {
            recipe_div.classList.add("clothing_recipe");
        }

        set_HTML(recipe_div.children[0], '<i class="material-icons icon crafting_dropdown_icon"> keyboard_double_arrow_down </i>' + recipe_div.children[0].innerText);
        const material_selection = document.createElement("div");
        material_selection.classList.add("folded_material_list");
        recipe_div.addEventListener("click", (event)=>{
            if(event.target.classList.contains("recipe_name") || event.target.classList.contains("crafting_dropdown_icon")) {

                remove_class_from_all("selected_component_list");
                remove_class_from_all("selected_component_category");
                
                window.updateDisplayedMaterialChoice({category, subcategory, recipe_id});
                toggle_exclusive_class({element: recipe_div, class_name: "selected_recipe"});
            } 
        });

        recipe_div.append(material_selection);
    } else if(subcategory === "equipment") {
        if(recipe.item_type === "Armor") {
            recipe_div.classList.add("armor_recipe");
        } else if(recipe.item_type === "Weapon") {
            recipe_div.classList.add("weapon_recipe");
        } else if(recipe.item_type === "Shield") {
            recipe_div.classList.add("shield_recipe");
        } else {
            console.warn(`Recipe "${category}" -> "${subcategory}" -> "${recipe_id}" has wrong type of resulting item ("${recipe.item_type}")`)
        }

        recipe_name_span.classList.add("recipe_name");
        
        set_HTML(recipe_div.children[0], '<i class="material-icons icon crafting_dropdown_icon"> keyboard_double_arrow_down </i>' +  recipe_div.children[0].innerText);

        const component_selections = document.createElement("div");

        for (var i = 0; i < recipe.components.length; i++) {
            const component_selection = document.createElement("div");

            set_HTML(component_selection, `<span class="crafting_selection"><i class="material-icons icon subcrafting_dropdown_icon"> keyboard_double_arrow_down </i>Select a [${recipe.components[i]}]</span>`);
        
            const component_list = document.createElement("div");
            component_selection.appendChild(component_list);

            component_selections.append(component_selection);
        }

        recipe_div.addEventListener("click", (event)=>{
            if(event.target.classList.contains("recipe_name") || event.target.classList.contains("crafting_dropdown_icon")) {

                remove_class_from_all("selected_component_list");
                remove_class_from_all("selected_component_category");

                toggle_exclusive_class({element: recipe_div, class_name: "selected_recipe"});

                window.updateDisplayedComponentChoice({category, subcategory, recipe_id});

                update_recipe_tooltip({category, subcategory, recipe_id, components: []});
            }
        });

        const accept_recipe_button = document.createElement("div");
        insert_HTML(accept_recipe_button, "<span class='recipe_creation_span'>Create</span>");

        accept_recipe_button.classList.add("recipe_creation_button");
        accept_recipe_button.append(create_craft_amount_buttons());

        accept_recipe_button.addEventListener("click", (event)=>{
            if(event.target.classList.contains("recipe_creation_button")) {
                window.useRecipe(event.target);
            } else if(!event.target.classList.contains("craft_ammount_button")) {
                window.useRecipe(event.target.parentNode);
            } else {
                window.useRecipe(event.target.parentNode.parentNode, Number(event.target.dataset.craft_ammount));
            }
        });

        recipe_div.append(component_selections);
        recipe_div.append(accept_recipe_button);
        accept_recipe_button.append(create_recipe_tooltip({category, subcategory, recipe_id, components: []}));
    } else {
        throw new Error(`No such crafting subcategory as "${subcategory}"`);
    }

    get_recipe_page(category, subcategory).appendChild(recipe_div);
    if(recipe.station_locations) {
        update_recipe_station_visibility({category, subcategory, recipe_id});
    }
}

function create_craft_amount_buttons() {
    const craft_amount_buttons = document.createElement("div");
    craft_amount_buttons.classList.add("craft_ammount_buttons");
        
    const button_5 = document.createElement("div");
    button_5.innerText = "5";
    button_5.dataset.craft_ammount = 5;
    button_5.classList.add("craft_ammount_button");
    craft_amount_buttons.append(button_5);

    const button_10 = document.createElement("div");
    button_10.innerText = "10";
    button_10.dataset.craft_ammount = 10;
    button_10.classList.add("craft_ammount_button");
    craft_amount_buttons.append(button_10);

    const button_all = document.createElement("div");
    button_all.innerText = "all";
    button_all.dataset.craft_ammount = Infinity;
    button_all.classList.add("craft_ammount_button");

    craft_amount_buttons.append(button_all);

    return craft_amount_buttons;
}

/**
 * updates all displayed recipes; 
 * needs to be called whenever something is crafted (in case some recipe became unavailable due to lack of materials) and/or whenever a crafting-related skill levels up
 */
function update_displayed_crafting_recipes() {
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            Object.keys(recipes[recipe_category][recipe_subcategory]).forEach(recipe => {
                if(recipes[recipe_category][recipe_subcategory][recipe].isUnlocked()){
                    if(crafting_pages[recipe_category][recipe_subcategory].querySelector(`[data-recipe_id="${recipe}"]`)) {
                        update_displayed_crafting_recipe({category: recipe_category, subcategory: recipe_subcategory, recipe_id: recipe});
                    } else {
                        add_crafting_recipe_to_display({category: recipe_category, subcategory: recipe_subcategory, recipe_id: recipe});
                    }
                }
            })
        })
    });
}

/**
 * updates description and display color, based on resource availability and skill lvl
 */
function update_displayed_crafting_recipe({category, subcategory, recipe_id}) {
    const recipe_div = crafting_pages[category][subcategory].querySelector(`[data-recipe_id="${recipe_id}"]`);
    const recipe = recipes[category][subcategory][recipe_id];

    if(subcategory === "items") {
        if(recipe.get_availability().available_ammount) {
            recipe_div.classList.remove("recipe_unavailable");
        } else {
            recipe_div.classList.add("recipe_unavailable");
        }
        update_recipe_tooltip({category, subcategory, recipe_id});
    } else if (subcategory === "components" || recipe.recipe_type === "component") {
        //if(recipe.get_availability().available_ammount) {
        //    recipe_div.classList.remove("recipe_unavailable");
        //} else {
        //    recipe_div.classList.add("recipe_unavailable");
        //}
        update_recipe_tooltip({category, subcategory, recipe_id});
    } else if (subcategory === "equipment") {
        //if(recipe.get_availability().available_ammount) {
        //    recipe_div.classList.remove("recipe_unavailable");
        //} else {
        //    recipe_div.classList.add("recipe_unavailable");
        //}
        //update_recipe_tooltip({category, subcategory, recipe_id, material: null, components: []});
        //shouldn't actually be needed as tooltip already updates when opening recipe and when selecting components
    } else {
        console.error(`No such crafting subcategory as "${subcategory}"`);
    }
}

/**
 * creates a tooltip for the >final result<
 */
function create_recipe_tooltip({category, subcategory, recipe_id, material, components}) {
    const recipe = recipes[category][subcategory][recipe_id];
    const tooltip = document.createElement("div");
    tooltip.classList.add("recipe_tooltip");
    if(subcategory === "items") {
        set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id}));
        tooltip.classList.add("items_recipe_tooltip");
    } else if(subcategory === "components" || recipe.recipe_type === "component") {
        if(!material) {
            throw new Error(`Component recipes require passing a material, but recipe "${category}" -> "${subcategory}" -> "${recipe_id}" had none!`);
        }
        set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id, material}));
        tooltip.classList.add("component_recipe_tooltip");
    } else if(subcategory === "equipment") {
        set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id, material, components}));
        tooltip.classList.add("equipment_recipe_tooltip");
    } else {
        console.error(`No such crafting subcategory as "${subcategory}"`);
    }
    return tooltip;
}

function update_item_recipe_tooltips() {
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            if(recipe_subcategory === "items") {
                Object.keys(recipes[recipe_category][recipe_subcategory]).forEach(recipe => {
                    if(recipes[recipe_category][recipe_subcategory][recipe].isUnlocked()){
                        update_recipe_tooltip({category: recipe_category, subcategory: "items", recipe_id: recipe});
                    }
                });
            }
        });
    });
}

function update_recipe_tooltip({category, subcategory, recipe_id, components}) {
    const recipe = recipes[category][subcategory][recipe_id];
    if(subcategory === "items") {
        const tooltip = crafting_pages[category][subcategory].querySelector(`[data-recipe_id="${recipe_id}"]`).querySelector(`.${subcategory}_recipe_tooltip`);

        set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id}));
    } else if(subcategory === "components" || recipe.recipe_type === "component" || recipe.recipe_type === "componentless") {
        const material_selections_div = crafting_pages[category][subcategory].querySelector(`[data-recipe_id='${recipe_id}']`).children[1];
        for(let i = 0; i < material_selections_div.children.length; i++) {
            const tooltip = material_selections_div.children[i].querySelector(`[data-recipe_id="${recipe_id}"]`)?.querySelector(`.${subcategory}_recipe_tooltip`);
            if(!tooltip) {
                return;
            }
            const material_key = material_selections_div.children[i].dataset.item_key;
            const {id} = JSON.parse(material_key);
            const material_recipe = recipe.materials.filter(material => material.material_id === id);
            
            set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id, material: material_recipe[0]}));
        }
    } else if(subcategory === "equipment") {
        const tooltip = crafting_pages[category][subcategory].querySelector(`[data-recipe_id="${recipe_id}"]`)?.querySelector(`.${subcategory}_recipe_tooltip`);
        if(!tooltip) {
            return;
        }
        set_HTML(tooltip, create_recipe_tooltip_content({category, subcategory, recipe_id, components}));
    } else {
        console.error(`No such crafting subcategory as "${subcategory}"`);
    }
}

function create_recipe_tooltip_content({category, subcategory, recipe_id, material, components}) {
    const recipe = recipes[category][subcategory][recipe_id];
    const station_tier = get_effective_station_tier(current_location, category) || 1;
    let tooltip = "";

    if(subcategory === "items") {   //TODO base on result present? class?
        const success_chance = Math.round(100*recipe.get_success_chance(station_tier));
        tooltip += `Success rate: <b><span style="color:${success_chance > 74?"lime":success_chance>49?"yellow":success_chance>24?"orange":"red"}">${success_chance}%</span></b><br><br>Materials required:<br>`;
        for (let i = 0; i < recipe.materials.length; i++) {
            const material = find_recipe_material({material: recipe.materials[i], ignore_stop: true});

            //base type
            let main_name = recipe.materials[i].material_type ? "Any " + recipe.materials[i].material_type + ":" : obscure_name_to_type(recipe.materials[i].material_id);
            let any_available = recipe.materials[i].count <= material.count;

            tooltip += `<span style="color:${any_available?"lime":"red"}"><b>${main_name} x${material.count}/${recipe.materials[i].count}</b></span><br>`;

            //specific items - either material type, or materials with quality
            if (recipe.materials[i].material_type || (material.items.length > 0 && material.items[0].quality)) {
                let mat_list = "";
                for (let j = 0; j < material.items.length; j++) {
                    let sub_name = material.items[j].item.getName();
                    mat_list += `<span style="color:${material.items[j].count >= recipe.materials[i].count?"lime":"red"}"><b>${sub_name} x${material.items[j].count || 0}/${recipe.materials[i].count}</b></span><br>`;
                }

                tooltip+=`<div class="crafting_tooltip_mat_list">${mat_list}</div>`;
            }
        }
        const xp_val_1 = get_recipe_xp_value({category, subcategory, recipe_id});
        tooltip += `<br>XP value: ${xp_val_1}`;
        tooltip += `<br>Result: <br><div class="recipe_result">${create_item_tooltip_content({item: item_templates[recipe.getResult().result_id], options: {skip_quality: true, anchor_tooltip: true}})}</div>`;
    } else if(!components) {
        //some component
        let name = obscure_name_to_type(material.material_id);

        //TODO maybe allow material type?
        tooltip += `Material${material.extra_materials?.length ? "s" : ""} required:<br>`;
        if(character.getItems()[item_templates[material.material_id].getInventoryKey()]?.count >= material.count) {
            tooltip += `<span style="color:lime"><b>${name} x${character.getItems()[item_templates[material.material_id].getInventoryKey()]?.count || 0}/${material.count}</b></span><br>`;
        } else {
            tooltip += `<span style="color:red"><b>${name} x${character.getItems()[item_templates[material.material_id].getInventoryKey()]?.count || 0}/${material.count}</b></span><br>`;
        }
        (material.extra_materials || []).forEach(extra => {
            const held = character.getItems()[item_templates[extra.material_id].getInventoryKey()]?.count || 0;
            tooltip += `<span style="color:${held >= extra.count ? "lime" : "red"}"><b>${obscure_name_to_type(extra.material_id)} x${held}/${extra.count}</b></span><br>`;
        });

        const result_tier = item_templates[material.result_id].component_tier ?? item_templates[material.result_id].item_tier;
        const quality_range = recipe.get_quality_range(station_tier - result_tier);

        const xp_val_1 = get_recipe_xp_value({category, subcategory, recipe_id, material_count: material.count, result_tier: result_tier, rarity_multiplier: rarity_multipliers[getItemRarity(quality_range[0])]});
        const xp_val_2 = get_recipe_xp_value({category, subcategory, recipe_id, material_count: material.count, result_tier: result_tier, rarity_multiplier: rarity_multipliers[getItemRarity(quality_range[1])]});

        tooltip += `<br>XP value: ${xp_val_1} - ${xp_val_2}<br>`;
        tooltip += `<br>Result:<br><div class="recipe_result">${create_item_tooltip_content({item: item_templates[material.result_id], options: {quality: quality_range}})}</div>`;
    } else {
        if (components.length < recipe.components.length) {
            tooltip += `Result:<br><div class="recipe_result">Select one component from each category</div>`;
        } else if(components.length == recipe.components.length) {
            let item = "";
            
            if(recipe.item_type === "Weapon") {
                item = new Weapon(
                    {
                        components: {
                            head: components[0].item.id,
                            handle: components[1].item.id,
                        },
                    }
                );
            } else if(recipe.item_type === "Armor") {
                item = new Armor(
                    {
                        components: {
                            internal: components[0].item.id,
                            external: components[1].item.id,
                        },
                    }
                );
            } else if(recipe.item_type === "Shield") {
                item = new Shield(
                    {
                        components: {
                            shield_base: components[0].item.id,
                            handle: components[1].item.id,
                        },
                    }
                );
            } else {
                throw new Error(`Recipe "${category}" -> "${subcategory}" -> "${recipe_id}" has an incorrect item type "${recipe.item_type}"`)
            }

            const component_stats = get_component_stats(components);
            const quality_range = recipe.get_quality_range(station_tier - component_stats.max_tier, component_stats.weighted_quality);

            const xp_val_1 = get_recipe_xp_value({category, subcategory, recipe_id, selected_components: components, rarity_multiplier: rarity_multipliers[getItemRarity(quality_range[0])]});
            const xp_val_2 = get_recipe_xp_value({category, subcategory, recipe_id, selected_components: components, rarity_multiplier: rarity_multipliers[getItemRarity(quality_range[1])]});
            tooltip += `<br>XP value: ${xp_val_1} - ${xp_val_2}<br>`;
            tooltip += `Result:<br><div class="recipe_result">${create_item_tooltip_content({item, options: {quality: quality_range}})}</div>`;
        } else {
            throw new Error(`Somehow recipe "${category}" -> "${subcategory}" -> "${recipe_id}" received more components than there should be (${components.length} instead of ${recipe.components.length})`)
        }
    }

    return tooltip;
}


/**
 * 
 * updates the list of selectable components for equipment crafting;
 * generally called for the recipe that was just used
 * @param {Object} data
 * @param {Object} data.category
 * @param {Object} data.subcategory
 * @param {Object} data.recipe_id
 * @param {Object} data.component_keys used to automatically select components with passed keys (to keep them selected after crafting was performed and display was reloaded)
 * 
 * @returns 
 */
function update_displayed_component_choice({category, subcategory, recipe_id, component_keys = {}}) {
    const recipe_div = crafting_pages[category][subcategory].querySelector(`[data-recipe_id="${recipe_id}"]`);
    const recipe = recipes[category][subcategory][recipe_id];

    if (!recipe.components) {
        return;
    }

    const component_selections_div = crafting_pages[category][subcategory].querySelector(`[data-recipe_id='${recipe_id}']`).children[1].children;

    for (let i = 0; i < recipe.components.length; i++) {
        clear_HTML_content(component_selections_div[i].children[1]);

        const components = Object.values(character.getItems())
            .filter(item => recipe.components[i] === item.item.component_type)
            .sort((a, b) => {
                if (a.item.component_tier != b.item.component_tier) {
                    return b.item.component_tier - a.item.component_tier;
                } else if (a.item.item_name != b.item.item_name) {
                    return b.item.item_name - b.item.item_name;
                } else {
                    return b.item.quality - a.item.quality;
                }
        });

        for(let j = 0; j < components.length; j++) {
            const item_div = document.createElement("div");
            insert_HTML(item_div, `<i class="material-icons icon selected_component_icon"> check </i>${components[j].item.name}, ${components[j].item.quality}%, x${components[j].count}`);
            item_div.classList.add("selectable_component");
            item_div.dataset.item_key = components[j].item.getInventoryKey();
            item_div.dataset.item_quality = components[j].item.quality;
            item_div.dataset.item_name = components[j].item.getName();
            item_div.dataset.component_tier = components[j].item.component_tier;
            item_div.appendChild(create_item_tooltip(components[j].item, {class_name: "recipe_tooltip"}));
            
            item_div.addEventListener("click", () => {
                toggle_exclusive_class({element: item_div, siblings_only: true, class_name: "selected_component"});
                const components = [];
                const component_1_key = recipe_div.children[1].children[0].children[1].querySelector(".selected_component")?.dataset.item_key;
                if(component_1_key && character.getItems()[component_1_key]) {
                    components.push(character.getItems()[component_1_key]);
                }

                const component_2_key = recipe_div.children[1].children[1].children[1].querySelector(".selected_component")?.dataset.item_key;
                if(component_2_key && character.getItems()[component_2_key]) {
                    components.push(character.getItems()[component_2_key]);
                }
                update_recipe_tooltip({category, subcategory, recipe_id, components});
            });
                
            component_selections_div[i].children[1].appendChild(item_div);

            if(component_keys[item_div.dataset.item_key]) {
                item_div.click();
            }
        }
    }

    if(!is_element_above_x(recipe_div.querySelector(".recipe_creation_button"), document.getElementById("exit_crafting_button"))) {
        recipe_div.querySelector(".recipe_creation_button").scrollIntoView({block: "end", inline: "nearest"});
    }
}

/**
 * updates the list of selectable materials for component crafting;
 * displays only the materials available in inventory; those that are in too low number are grayed out and unselectable
 */
function update_displayed_material_choice({category, subcategory, recipe_id, refreshing}) {
    const recipe = recipes[category][subcategory][recipe_id];

    const material_selections_div = crafting_pages[category][subcategory].querySelector(`[data-recipe_id='${recipe_id}']`).children[1];
    
    clear_HTML_content(material_selections_div);

    if (!recipe.materials) {
        return;
    }

    for (let i = 0; i < recipe.materials.length; i++) {
        const material_recipe = recipe.materials[i];

        //hide recipes which use undiscovered materials
        if (!item_log.is_known(material_recipe.material_id)) {
            continue;
        }

        const material = find_recipe_material({material: material_recipe, ignore_stop: true});

        const item_div = document.createElement("div");
        const name_span = document.createElement("span");
        insert_HTML(name_span, `<i class="material-icons icon selected_material_icon"> check </i>${item_templates[material_recipe.result_id].getName()}`);
        name_span.classList.add("recipe_comp_name");
        item_div.append(name_span);
        item_div.classList.add("selectable_material");
        item_div.dataset.item_key = item_templates[material_recipe.material_id].getInventoryKey();

        //materials the row takes besides this one (e.g. a focus's setting)
        const has_extra_materials = (material_recipe.extra_materials || []).every(extra =>
            (character.getItems()[item_templates[extra.material_id].getInventoryKey()]?.count || 0) >= extra.count);

        if(material_recipe.count <= material.count && has_extra_materials) {
            item_div.addEventListener("click", (event)=>{
                item_div.classList.add("selected_material");
                if(event.target.classList.contains("selectable_material")) {
                    window.useRecipe(event.target.parentNode);
                } else if(!event.target.classList.contains("craft_ammount_button")) {
                    window.useRecipe(event.target.parentNode.parentNode);
                } else{
                    window.useRecipe(event.target.parentNode.parentNode.parentNode, Number(event.target.dataset.craft_ammount));
                }
                item_div.classList.remove("selected_material"); //this is so stupid
            });
        } else {
            item_div.classList.add("recipe_unavailable");
        }

        item_div.append(create_craft_amount_buttons());
        item_div.append(create_recipe_tooltip({category, subcategory, recipe_id, material: material_recipe}));
        material_selections_div.appendChild(item_div);
    }
    if(!refreshing) {
        material_selections_div.lastChild?.scrollIntoView();
    }
}

function update_item_recipe_visibility() {
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            if(recipe_subcategory !== "items") {
                //no need to deal with other recipe types as they would be folded and will be reloaded on unfolding
                return;
            }
            Object.keys(recipes[recipe_category][recipe_subcategory]).forEach(recipe => {
                if(!recipes[recipe_category][recipe_subcategory][recipe].isUnlocked()) {
                    return;
                }
                let recipe_div = crafting_pages[recipe_category][recipe_subcategory].querySelector(`[data-recipe_id="${recipe}"]`);
                if(!recipe_div) {
                    //unlocked since the recipes were last displayed (e.g. by a skill milestone reached while crafting)
                    add_crafting_recipe_to_display({category: recipe_category, subcategory: recipe_subcategory, recipe_id: recipe});
                    recipe_div = crafting_pages[recipe_category][recipe_subcategory].querySelector(`[data-recipe_id="${recipe}"]`);
                    if(!recipe_div) {
                        return;
                    }
                }
                if(!recipes[recipe_category][recipe_subcategory][recipe].get_availability().available_ammount) {
                    recipe_div.classList.add("recipe_unavailable");
                } else {
                    recipe_div.classList.remove("recipe_unavailable");
                }
            });
        })
    });
}

function create_location_action_tooltip(location_action) {
    const action_tooltip = document.createElement("div");
    action_tooltip.classList.add("job_tooltip","location_action_tooltip");
    action_tooltip.innerText = location_action.description;
    if(location_action.keep_progress) {
        action_tooltip.innerText += "\n\nPausing this task will not waste your progress";
    }

    return action_tooltip;
}

/**
 * 
 * @param {LocationActivity} location_activity 
 */
function create_gathering_tooltip(location_activity) {
    const gathering_tooltip = document.createElement("div");
    gathering_tooltip.classList.add("job_tooltip");
    gathering_tooltip.dataset.job_tooltip = location_activity.activity_id;
    
    const {gathering_time_needed, gained_resources, is_slowed_by_rain} = location_activity.getActivityEfficiency();

    let skill_names = "";
    let tooltip_content = "";

    //TODO mayhap extract to its own method
    if(location_activity.availability_seasons) {
        if(location_activity.availability_seasons.length === 3) {
            const unavailable_seasons = seasons.filter(x => !location_activity.availability_seasons.includes(x));
            tooltip_content += `Not available during ${unavailable_seasons.join(", ")} <br>`;
        } else {
            tooltip_content += `Available during ${location_activity.availability_seasons.join(", ")} <br>`;
        }
    }

    for(let i = 0; i < activities[location_activity.activity_name].base_skills_names.length; i++) {
        skill_names += skills[activities[location_activity.activity_name].base_skills_names[i]].getName();
    }

    if(location_activity.gained_resources.skill_required) {
        tooltip_content += `<span class="activity_efficiency_info">Efficiency scaling:<br>"${skill_names}" skill lvl ${location_activity.gained_resources.skill_required[0]} to ${location_activity.gained_resources.skill_required[1]}</span><br><br>`;
    }

    tooltip_content += `Every ${format_working_time(gathering_time_needed)}${is_slowed_by_rain ? " (slowed by the rain)" : ""}${get_gathering_work_text(location_activity.activity_name)}, chance to find:`;
    for(let i = 0; i < gained_resources.length; i++) {
        const count = gained_resources[i].count;
        tooltip_content += `<br>x${count[0]===count[1]?count[0]:`${count[0]}-${count[1]}`} "${obscure_name(gained_resources[i].name)}" at ${Math.round(100*gained_resources[i].chance)}%`;
        if(gained_resources[i].conditions_text) {
            tooltip_content += ` (${gained_resources[i].conditions_text})`;
        }
    }
    tooltip_content += get_site_workers_html(current_location?.id, location_activity.activity_id);

    set_HTML(gathering_tooltip, tooltip_content);
    return gathering_tooltip;
}

/**
 * Updates gathering tooltip, both for location view and for an ongoing gathering
 * @param {LocationActivity} activity 
 * @returns 
 */
function update_gathering_tooltip(activity) {
    if(!activity.gained_resources) {
        return; //not a gathering (e.g. exploring, whose menu entry also has a tooltip)
    }
    let parent = document.querySelector(`[data-activity="${activity.activity_id}"]`);
    let gathering_tooltip;
    if(parent) {
        gathering_tooltip = parent.getElementsByClassName("job_tooltip")[0];
    } else {
        gathering_tooltip = document.getElementById("gathering_progress_bar_max")?.querySelector(`[data-job_tooltip="${activity.activity_id}"]`);
    }

    if(!gathering_tooltip) {
        return;
    }
    
    const {gathering_time_needed, gained_resources, is_slowed_by_rain} = activity.getActivityEfficiency();

    let skill_names = "";
    let tooltip_content = "";
    for(let i = 0; i < activities[activity.activity_name].base_skills_names.length; i++) {
        skill_names += skills[activities[activity.activity_name].base_skills_names[i]].getName();
    }

    if(activity.gained_resources.skill_required) {
        tooltip_content = `<span class="activity_efficiency_info">Efficiency scaling:<br>"${skill_names}" skill lvl ${activity.gained_resources.skill_required[0]} to ${activity.gained_resources.skill_required[1]}</span><br><br>`;
    }
    tooltip_content += `Every ${format_working_time(gathering_time_needed)}${is_slowed_by_rain ? " (slowed by the rain)" : ""}${get_gathering_work_text(activity.activity_name)}, chance to find:`;
    for (let i = 0; i < gained_resources.length; i++) {
        tooltip_content += `<br>x${gained_resources[i].count[0] === gained_resources[i].count[1] ? gained_resources[i].count[0] : `${gained_resources[i].count[0]}-${gained_resources[i].count[1]}`} "${obscure_name(gained_resources[i].name)} " at ${Math.round(100*gained_resources[i].chance)}%`;
        if(gained_resources[i].conditions_text) {
            tooltip_content += ` (${gained_resources[i].conditions_text})`;
        }
    }
    tooltip_content += get_site_workers_html(current_location?.id, activity.activity_id);
    set_HTML(gathering_tooltip, tooltip_content);
}

function update_displayed_health() { //call it when using healing items, resting or getting hit
    const full_stats = character.getFullStats();

    const total_regen = character.getHealthRegenerationTotal() + character.getHealthLossTotal();
    const sign = total_regen > 0 ? "+":"";
    current_health_value_div.innerText = Math.ceil(full_stats.health) + "/" + Math.ceil(full_stats.max_health)
        + (total_regen != 0 ? " ("+ sign + expo({number: total_regen, precision: 1}) + "/s) " : "")
        + " hp";
    current_health_bar.style.width = (full_stats.health*100/full_stats.max_health).toString() +"%";
}
function update_displayed_stamina() { //call it when eating, resting or fighting
    const full_stats = character.getFullStats();

    const total_regen = character.getStaminaRegenerationTotal();
    const sign = total_regen > 0 ? "+":"";
    current_stamina_value_div.innerText = Math.round(full_stats.stamina) + "/" + Math.round(full_stats.max_stamina)
        + (total_regen != 0 ? " (" + sign + expo({number: total_regen, precision: 1}) + "/s) " : " ")
        + "stamina";
    current_stamina_bar.style.width = (full_stats.stamina*100/full_stats.max_stamina).toString() +"%";
}

/**
 * the mana bar (magic.js): hidden before the awakening; the "Magic" tab's mana line too
 */
function update_displayed_mana() {
    if(!character_mana_div) {
        return;
    }
    const awakened = is_awakened();
    character_mana_div.style.visibility = awakened ? "visible" : "hidden";
    if(!awakened) {
        return;
    }
    const full_stats = character.getFullStats();
    const regen = character.getManaRegenerationTotal();
    current_mana_value_div.innerText = Math.floor(full_stats.mana) + "/" + Math.round(full_stats.max_mana)
        + (regen > 0 ? " (+" + expo({number: regen, precision: 2}) + "/min) " : " ")
        + "mana";
    current_mana_bar.style.width = (full_stats.max_mana > 0 ? full_stats.mana*100/full_stats.max_mana : 0).toString() + "%";

    const tab_mana = document.getElementById("magic_mana_value");
    if(tab_mana) {
        tab_mana.innerText = `${Math.floor(full_stats.mana)}/${Math.round(full_stats.max_mana)}`;
    }
    //slots can change with Spellcasting or the guild rank: redraw the loadout then
    if(magic_list_div && Number(magic_list_div.dataset.slots || 0) !== get_spell_slots()) {
        update_displayed_spells();
    }
}

/**
 * mana bar tooltip: max mana, efficiency, regeneration and its multipliers
 */
function update_mana_bar_tooltip() {
    if(!mana_tooltip_div || !is_awakened()) {
        return;
    }
    const full_stats = character.getFullStats();
    let html_content = "<b>Max mana:</b> " + Math.round(full_stats.max_mana) + "<br>";
    html_content += create_stat_breakdown("max_mana");
    html_content += "<br>------------------------<br><b>Mana efficiency:</b> " + Math.round(100*full_stats.mana_efficiency)/100 + "<br>";
    html_content += create_stat_breakdown("mana_efficiency");
    html_content += "<br>------------------------<br><b>Mana regen:</b> " + Math.round(100*character.getManaRegenerationTotal())/100 + " per minute<br>";
    html_content += `(${Math.round(100*full_stats.mana_regeneration_percent)/100}% of the max mana, + ${Math.round(100*full_stats.mana_regeneration_flat)/100} flat, of which ${get_meditation_mana_regen()} from Meditation)`;
    html_content += `<br>×${get_mana_regen_multiplier({is_meditating: true})} while meditating (×${get_mana_regen_multiplier({is_meditating: true, location_id: config.mana_rich_locations[0]})} where the magical energy is strong), ×${get_mana_regen_multiplier({is_sleeping: true})} while sleeping`;
    set_HTML(mana_tooltip_div, html_content);
}

const magic_list_div = document.getElementById("magic_list");

/**
 * @param {Spell} spell 
 * @returns {String} a short line of what the spell does, with the hero's current numbers
 */
function get_spell_effect_text(spell) {
    const parts = [];
    if(spell.damage) {
        const targets = spell.damage.all_targets ? ", all targets" : (spell.damage.target_count > 1 ? `, up to ${spell.damage.target_count} targets` : "");
        //the damage now, with the modifiers met where the hero is (the weather); every modifier is listed, the active ones marked
        const active = get_active_spell_modifiers(spell);
        const modifiers = (spell.damage.modifiers || []).map(modifier => {
            const is_active = active.includes(modifier);
            return `<span class="spell_modifier${is_active ? " spell_modifier_active" : ""}">${translate(modifier.text)}${is_active ? " (now)" : ""}</span>`;
        });
        //its element, against the weaknesses of creatures (enemy_weaknesses.js, docs/bestiary.md B7)
        const element = spell.element ? ` of ${spell.element}${spell.element === "fire" ? " (stops regeneration)" : ""}` : "";
        parts.push(`${Math.round(10 * get_spell_damage(spell))/10} magic damage${element}${spell.damage.ignores_resistance ? " (ignores magic resistance)" : ""}${targets}`
                   + (modifiers.length ? ` [${modifiers.join(", ")}]` : ""));
    }
    if(spell.heal) {
        parts.push(`heals ${Math.round(10 * get_spell_power(spell) * spell.heal.power)/10} hp`);
    }
    if(spell.cleanse) {
        parts.push("removes harmful effects");
    }
    if(spell.heals_wounds) {
        parts.push(spell.heals_wounds > 1 ? `closes ${spell.heals_wounds} wounds` : "closes a wound");
    }
    if(spell.effect) {
        //magic at work (M7, src/work.js): what its effect does for gathering, crafting and the garden
        const work = effect_templates[spell.effect.id]?.work;
        const work_text = work ? ` (${describe_effect_work(work).join(", ").toLowerCase()})` : "";
        parts.push(`${spell.effect.id} for ${format_working_time(get_spell_effect_duration(spell))}${work_text}`);
    }
    if(spell.brand) {
        //a weapon brand (M6, docs/magic.md): the hit it adds to each blow that lands, and what that blow takes
        const element = spell.element ? ` of ${spell.element}${spell.element === "fire" ? " (stops regeneration)" : ""}` : "";
        parts.push(`each blow that lands: +${Math.round(10 * get_brand_damage(spell))/10} magic damage${element} for ${get_brand_mana_cost(spell)} mana (not with a wand or a staff)`);
    }
    if(spell.enemy_effect) {
        const targets = spell.enemy_effect.all_targets ? "every enemy" : (spell.enemy_effect.target_count > 1 ? `up to ${spell.enemy_effect.target_count} enemies` : "the last enemy standing");
        parts.push(`${describe_combat_modifier_stats(spell.enemy_effect.stats)} on ${targets}, for ${get_spell_combat_effect_actions(spell, spell.enemy_effect)} of its attacks`);
    }
    if(spell.caster_effect) {
        parts.push(`${describe_combat_modifier_stats(spell.caster_effect.stats)} for your next ${get_spell_combat_effect_actions(spell, spell.caster_effect)} actions`);
    }
    return parts.join(", ");
}

/**
 * @param {Object} stats the stats of a spell's enemy_effect or caster_effect ({attack_speed: {multiplier}, attack_count: {flat}, ...})
 * @returns {String} e.g. "attack speed ×0.8", "+1 hit per attack"
 */
function describe_combat_modifier_stats(stats) {
    return Object.keys(stats).map(stat => {
        if(stat === "attack_count") {
            return `+${stats[stat].flat} hit${stats[stat].flat > 1 ? "s" : ""} per attack`;
        }
        return `${stat_names[stat] || stat.replace("_", " ")} ×${stats[stat].multiplier}`;
    }).join(", ");
}

/**
 * @param {Spell} spell
 * @returns {String} its mana cost, cooldown and recast delay, for the "Magic" tab
 */
function get_spell_cost_text(spell) {
    let text = spell.drains_mana ? `all the mana (at least ${get_spell_mana_cost(spell)})` : `${get_spell_mana_cost(spell)} mana`;
    if(spell.cooldown) {
        text += `, every ${spell.cooldown} actions`;
    }
    if(spell.recast_minutes) {
        text += `, once every ${format_working_time(spell.recast_minutes)}`;
        if(magic_state.recasts[spell.id]) {
            text += ` <span class="spell_recast" data-spell_recast="${spell.id}">(again in ${format_working_time(magic_state.recasts[spell.id])})</span>`;
        }
    }
    return text;
}

const spell_cast_condition_texts = {
    always: "whenever ready",
    health_below: () => `below ${Math.round(100*config.heal_cast_threshold)}% health`,
    effect_inactive: "when its effect isn't active",
    has_debuff: "when a harmful effect is active",
};

/**
 * the "Magic" tab (next to the stances): mana, the loadout of combat spells, and the known spells by school with [cast] and "keep up"
 * redrawn on changes (awakening, a new spell, the loadout, keep up, the number of slots), not on every cast
 */
function update_displayed_spells() {
    if(!magic_list_div) {
        return;
    }
    clear_HTML_content(magic_list_div);
    if(!is_awakened()) {
        magic_list_div.dataset.slots = 0;
        insert_HTML(magic_list_div, `<div class="magic_info">You can't feel any mana. Perhaps someone in town knows more about it.</div>`);
        return;
    }
    const full_stats = character.getFullStats();
    const slots = get_spell_slots();
    magic_list_div.dataset.slots = slots;

    const known = magic_state.known_spells.map(spell_id => spells[spell_id]).filter(spell => spell);
    const combat_spells = known.filter(spell => spell.combat);

    let html = `<div class="magic_info">Mana: <span id="magic_mana_value">${Math.floor(full_stats.mana)}/${Math.round(full_stats.max_mana)}</span>`
             + ` — spell power ×${Math.round(100 * full_stats.magic / 10 * get_focus_power())/100} (magic ${Math.round(10*full_stats.magic)/10})</div>`;
    html += `<div class="magic_section_header">Spell slots (${slots})</div>`
          + `<div class="magic_info">In combat, the first ready spell of the slots, in order, is cast instead of an attack</div>`
          + `<div class="spell_loadout">`;
    for(let i = 0; i < slots; i++) {
        const current = magic_state.loadout[i] || "";
        html += `<select class="spell_slot_select" data-spell_slot="${i}" onchange="set_spell_loadout_slot(${i}, this.value)">`
              + `<option value=""${current ? "" : " selected"}>${i+1}. (empty)</option>`;
        combat_spells.forEach(spell => {
            html += `<option value="${spell.id}"${spell.id === current ? " selected" : ""}>${i+1}. ${translate(spell.name)}</option>`;
        });
        html += `</select>`;
    }
    html += `</div>`;

    const schools = [...new Set(known.map(spell => spell.school))];
    schools.forEach(school => {
        html += `<div class="magic_section_header">${skills[school].names[0]} (×${Math.round(100*get_school_multiplier(school))/100})</div>`;
        //broken time (W14): the school's spells cast here
        const place_bonus = get_school_place_bonus(school);
        if(place_bonus.mana_cost !== 1 || place_bonus.power !== 1 || place_bonus.duration !== 1) {
            html += `<div class="magic_info">Here, time is unwound: ${school} spells cost ×${place_bonus.mana_cost} mana, with ×${place_bonus.power} power`
                  + ` and effects that last ×${place_bonus.duration}</div>`;
        }
        known.filter(spell => spell.school === school).forEach(spell => {
            const kinds = [spell.combat ? "combat" : null, spell.utility ? "utility" : null].filter(x => x).join(", ");
            const condition = typeof spell_cast_condition_texts[spell.cast_condition] === "function" ? spell_cast_condition_texts[spell.cast_condition]() : spell_cast_condition_texts[spell.cast_condition];
            let controls = "";
            if(spell.utility) {
                controls += `<span class="spell_cast_button" onclick="cast_spell('${spell.id}')">[cast]</span>`;
            }
            if(spell.canBeKeptUp()) {
                controls += `<label class="spell_keep_up"><input type="checkbox" data-spell_keep_up="${spell.id}" onclick="toggle_spell_keep_up('${spell.id}')"${magic_state.keep_up[spell.id] ? " checked" : ""}> keep up</label>`;
            }
            //what it still needs, besides being known (data/spells.js, required)
            const missing = are_spell_requirements_met(spell) ? "" : `<div class="spell_entry_required">${translate(spell.required_text)}</div>`;
            html += `<div class="spell_entry${missing ? " spell_entry_unusable" : ""}" data-spell="${spell.id}">`
                  + `<div class="spell_entry_line"><span class="spell_name">${translate(spell.name)}</span>`
                  + `<span class="spell_cost">${get_spell_cost_text(spell)}</span>${controls}</div>`
                  + `<div class="spell_entry_details">${get_spell_effect_text(spell)} (${kinds}${spell.combat ? `; ${condition}` : ""})</div>`
                  + missing
                  + `<div class="spell_entry_description">${translate(spell.description)}</div>`
                  + `</div>`;
        });
    });
    insert_HTML(magic_list_div, html);
}

/**
 * updates the wait before a once-a-day spell (Close wound) can be cast again, in the "Magic" tab, without redrawing it (main.js calls it every
 * minute while a spell waits; the tab is redrawn when the wait starts or ends)
 */
function update_displayed_spell_recasts() {
    magic_list_div?.querySelectorAll("[data-spell_recast]").forEach(span => {
        const minutes = magic_state.recasts[span.dataset.spell_recast];
        if(minutes > 0) {
            span.textContent = `(again in ${format_working_time(minutes)})`;
        }
    });
}

/**
 * updates displayed stats and their breakdowns (including health and stamina)
 */
function update_displayed_stats() {
    const full_stats = character.getFullStats();
    const equipment = character.getEquipment();
    Object.keys(stats_divs).forEach(function(key){
        if(key === "crit_rate" || key === "crit_multiplier") {
            stats_divs[key].innerText = `${(full_stats[key]*100).toFixed(1)}%`;
        } 
        else if(key === "attack_speed") {
            stats_divs[key].innerText = `${(character.getAttackSpeed()).toFixed(1)}`;
        }
        else if(key === "attack_power") {
            stats_divs[key].innerText = `${(character.getAttackPower()).toFixed(1)}`;
        }
        else {
            stats_divs[key].innerText = `${(full_stats[key]).toFixed(1)}`;
        }
        update_stat_description(key);
    });

    const attack_stats = document.querySelector?.("[data-character_attack_div]")?.getElementById?.("attack_stats");

    const ap = Math.round(full_stats.attack_points);
    other_combat_divs.attack_points.innerText = `${ap}`;

    if(equipment["off-hand"] != null && equipment["off-hand"].offhand_type === "shield") { //HAS SHIELD
        const dp = (full_stats.block_chance*100).toFixed(1)
        other_combat_divs.defensive_action.classList.remove("stat_name");
        other_combat_divs.defensive_action.classList.add("stat_name_short");
        other_combat_divs.defensive_points.classList.remove("stat_value");
        other_combat_divs.defensive_points.classList.add("stat_value_long");
        other_combat_divs.defensive_action.innerText = "Block:";
        other_combat_divs.defensive_points.innerText = `${dp}% / ${expo({number: character.getBlockStrength()})}`;
        other_combat_divs.defensive_points.parentNode.children[2].children[0].innerText = "Chance to block an attack";
    }
    else { //NO SHIELD
        const ep = Math.round(full_stats.evasion_points);
        other_combat_divs.defensive_action.classList.remove("stat_name_short");
        other_combat_divs.defensive_action.classList.add("stat_name");
        other_combat_divs.defensive_points.classList.remove("stat_value_long");
        other_combat_divs.defensive_points.classList.add("stat_value");
        other_combat_divs.defensive_action.innerText = "EP : ";
        other_combat_divs.defensive_points.innerText = `${ep}`;
        other_combat_divs.defensive_points.parentNode.children[2].children[0].innerText = 
        "Evasion points, a total value of everything that contributes to the evasion chance, except for some situational skills and modifiers";

        if(attack_stats) attack_stats.children[3].innerText = `EP: ${Math.round(ep)} `;
    }

    update_stat_description("defensive_points");
    update_stat_description("attack_points");
    update_bar_tooltips();

    let atk = character.getAttackPower();
    if(atk > 100) {
        atk = Math.round(atk);
    } else {
        atk = Math.round(10*atk)/10;
    }
    if(attack_stats) {
        attack_stats.children[0].innerText = `Atk: ${atk}`;
        attack_stats.children[1].innerText = `Spd: ${Math.round(character.getAttackSpeed()*100)/100}`;
        attack_stats.children[2].innerText = `AP:  ${Math.round(ap)}`;
        attack_stats.children[4].innerText = `Def: ${Math.round(full_stats.defense)} `;
    }
}

function update_stat_description(stat) {
    let target;

    if(stats_divs[stat]){
        target = stats_divs[stat].parentNode.children[2].children[1];
    } else if(other_combat_divs[stat] && stat !== "defensive_action") {
        target = other_combat_divs[stat].parentNode.children[2].children[1]; 
    } else {
        return;
    }

    set_HTML(target, create_stat_breakdown(stat));
    
    return;
}

function update_bar_tooltips(){
    update_health_bar_tooltip();
    update_stamina_bar_tooltip();
    update_mana_bar_tooltip();
    update_xp_bar_tooltip();
}

/**
 * health bar tooltip, max health only
 */
function update_health_bar_tooltip() {
    const full_stats = character.getFullStats();

    let html_content = "<b>Max health:</b> " + Math.ceil(full_stats.max_health) + "<br>";
    html_content += create_stat_breakdown("max_health");

    if(full_stats.health_regeneration_flat) {
        html_content += "<br>------------------------<br><b>Health regen (flat):</b> " + Math.round(10*full_stats.health_regeneration_flat)/10 + "<br>";
        html_content += create_stat_breakdown("health_regeneration_flat");
    }

    if(full_stats.health_regeneration_percent) {
        html_content += "<br>------------------------<br><b>Health regen (%):</b> " + Math.round(10*full_stats.health_regeneration_percent)/10 + "<br>";
        html_content += create_stat_breakdown("health_regeneration_percent");
    }

    if(full_stats.health_loss_flat) {
        html_content += "<br>------------------------<br><b>Health loss (flat):</b> " + Math.round(10*full_stats.health_loss_flat)/10 + "<br>";
        html_content += create_stat_breakdown("health_loss_flat");
    }

    if(full_stats.health_loss_percent) {
        html_content += "<br>------------------------<br><b>Health loss (%):</b> " + Math.round(10*full_stats.health_loss_percent)/10 + "<br>";
        html_content += create_stat_breakdown("health_loss_percent");
    }

    const health_recovery_balance = full_stats.health_regeneration_flat + full_stats.health_loss_flat + full_stats.max_health * (full_stats.health_regeneration_percent + full_stats.health_loss_percent)/100;

    html_content += "<br>------------------------<br><b>Total health balance:</b> " + (health_recovery_balance>0?"+":"") + Math.round(10*health_recovery_balance)/10 + "<br>";

    set_HTML(health_tooltip_div, html_content);
}

/**
 * stamina bar tooltip, max and efficiency only
 */
function update_stamina_bar_tooltip() {
    const full_stats = character.getFullStats();
    let html_content;
    html_content = "<b>Max stamina:</b> " + Math.round(full_stats.max_stamina) + "<br>";
    html_content += create_stat_breakdown("max_stamina");

    if(full_stats.stamina_efficiency != 1) {
        html_content += "<br>------------------------<br><b>Stamina efficiency:</b> " + Math.round(100*full_stats.stamina_efficiency)/100 + "<br>";
        html_content += create_stat_breakdown("stamina_efficiency");
    }

    if(full_stats.stamina_regeneration_flat) {
        html_content += "<br>------------------------<br><b>Stamina regen (flat):</b> " + Math.round(10*full_stats.stamina_regeneration_flat)/10 + "<br>";
        html_content += create_stat_breakdown("stamina_regeneration_flat");
    }

    if(full_stats.stamina_regeneration_percent) {
        html_content += "<br>------------------------<br><b>Stamina regen (%):</b> " + Math.round(10*full_stats.stamina_regeneration_percent)/10 + "<br>";
        html_content += create_stat_breakdown("stamina_regeneration_percent");
    }

    set_HTML(stamina_tooltip_div, html_content);
}

function update_xp_bar_tooltip() {

    const total_multiplier = character.getTotalXPMultipliers();

    let html_content = "";
    if(total_multiplier.all != 1) {
        html_content += "<b>Global xp multiplier:</b> " + Math.round(100*total_multiplier.all)/100 + "<br>";
        html_content += create_xp_bonus_breakdown("all", false);
    } else {
        html_content += "<b>No global xp multipliers</b><br>";
    }

    if(total_multiplier.hero != 1) {
        html_content += "<br>------------------------<br><b>Hero xp multiplier:</b> " + Math.round(100*total_multiplier.hero)/100 
                                        + " (with global: " + Math.round(character.getMainXPGain()*100)/100 +")<br>";
        html_content += create_xp_bonus_breakdown("hero", false);
    }

    if(total_multiplier.all_skill != 1) {
        html_content += "<br>------------------------<br><b>Skill xp multiplier:</b> " + Math.round(100*total_multiplier.all_skill)/100
                                        + " (with global: " + Math.round(character.getSkillsOveralXPGain()*100)/100 +")<br>";
        html_content += create_xp_bonus_breakdown("all_skill", false);
    }

    set_HTML(xp_bar_tooltip_div, html_content);
}

/**
 * creates full breakdown for provided stat
 * @param {} stat 
 * @returns 
 */
function create_stat_breakdown(stat) {
    const stats = character.getStats();
    const base_stats = character.getBaseStats();
    const equipment = character.getEquipment();

    let html_string = "";

    if(stat === "attack_power") {
        html_string += 
        `<br>Breakdown:
        <br>Base value (weapon * str/10): ${Math.round(100 * stats.total_flat.attack_power)/100}`;
    } else if (stat === "attack_points"){
        html_string += 
        `<br>Breakdown:
        <br>Base value: ${Math.round(100* stats.total_flat.attack_points)/100}`;
    } else if(stat === "defensive_points"){
        if(equipment["off-hand"] != null && equipment["off-hand"].offhand_type === "shield") {
            stat = "block_chance";
        } else {
            stat = "evasion_points";
        }
        html_string += 
            `<br>Breakdown:
            <br>Base value: ${Math.round(100 * stats.total_flat[stat])/100}`;
    } else {
       html_string += 
        `<br>Breakdown:
        <br>Base value: ${Math.round(100*base_stats[stat])/100}`;
    }

    Object.keys(stats.flat).forEach(stat_type => {
        if(stats.flat[stat_type][stat] && stats.flat[stat_type][stat] !== 0) {
            const sign = stats.flat[stat_type][stat]>=0?"+":"";
            html_string +=  `<br>${capitalize_first_letter(stat_type.replace("_"," "))}: ${sign}${Math.round(100*stats.flat[stat_type][stat])/100}`;
        }
    });

    if(stat === "magic_resistance" && stats.armor_magic_resistance) {
        //the share of the defense that also counts against magic (Person, config.armor_magic_resistance_share)
        html_string += `<br>Armour (${Math.round(100*config.armor_magic_resistance_share)}% of the defense): +${Math.round(100*stats.armor_magic_resistance)/100}`;
    }

    Object.keys(stats.multiplier).forEach(stat_type => {
        if(stats.multiplier[stat_type][stat] && stats.multiplier[stat_type][stat] !== 1) {
            html_string +=  `<br>${capitalize_first_letter(stat_type.replace("_"," "))}: x${Math.round(100*stats.multiplier[stat_type][stat])/100}`;
        }
    });

    return html_string;
}

/**
 * creates full breakdown for provided bonus category (skill id, skill category, all, all skill, hero)
 * @param {String} bonus xp category 
 * @param {*} include_multipliers 
 * @returns 
 */
function create_xp_bonus_breakdown(bonus, include_multipliers) {
    let html_string = "";
    let xp_bonus_value = 1;

    if(include_multipliers) {
        if(bonus !== "all") {
            if(bonus !== "all_skill" && bonus !== "hero") {
                xp_bonus_value = character.getSkillXPGainBonus(bonus);
            } else {
                xp_bonus_value *= (character.getTotalXPMultipliers().all || 1);
            }
        }
    }

    html_string += `<br>Breakdown:
        <br>Base value: ${Math.round(100*xp_bonus_value)/100}`;
    
    const xp_bonuses = character.getXPBonuses();
    Object.keys(xp_bonuses.multiplier).forEach(bonus_type => {
        if(xp_bonuses.multiplier[bonus_type]?.[bonus] && xp_bonuses.multiplier[bonus_type]?.[bonus] !== 1) {
            html_string +=  `<br>${capitalize_first_letter(bonus_type.replace("_"," "))}: x${Math.round(100*xp_bonuses.multiplier[bonus_type][bonus])/100}`;
        }
    });

    return html_string;
}

function update_displayed_effects() {
    const effect_count = Object.keys(active_effects).length;
    active_effect_count.innerText = effect_count;

    let buffCount = Object.values(active_effects).reduce((total, effect) => {
        if (effect.tags.buff) {
            total.buffs++;
            total.lowestBuff = Math.min(effect.duration, total.lowestBuff);
        }
        else {
            total.debuffs++;
            total.lowestDebuff = Math.min(effect.duration, total.lowestDebuff);
        }
        return total;
    }, { buffs: 0, debuffs: 0, lowestBuff: Infinity, lowestDebuff: Infinity });

    let displayText = "";
    if (buffCount.buffs > 0) {
        displayText += `<b class="comparison_better">${buffCount.buffs} buff${buffCount.buffs > 1 ? "s" : ""} (${format_time({time: {minutes: buffCount.lowestBuff}})})</b> `;
    }
    if (buffCount.debuffs > 0) {
        displayText += `<b class="comparison_worse">${buffCount.debuffs} debuff${buffCount.debuffs > 1 ? "s" : ""} (${format_time({time: {minutes: buffCount.lowestDebuff}})})</b> `;
    }
    if (!displayText) {
        displayText = "No active effects";
    }

    set_HTML(active_effect_count, displayText);

    if(effect_count > 0) {
        //effects exist, refresh the whole displayed content
        clear_HTML_content(active_effects_tooltip);
        
        Object.values(effect_divs).forEach(eff => {
            eff.remove();
        });

        effect_divs = {};
        Object.values(active_effects).forEach(effect => {
            effect_divs[effect.name] = create_effect_tooltip({effect_name: effect.name, duration: effect.duration, add_bonus: true});
            active_effects_tooltip.appendChild(effect_divs[effect.name]);
        });
    } else {
        //no effects
        set_HTML(active_effects_tooltip, 'No active effects');
        effect_divs = {};
    }
    update_displayed_effect_durations();
}

function update_displayed_effect_durations() {
    Object.keys(effect_divs).forEach(key => {
        if(!active_effects[key]?.duration) {
            effect_divs[key].remove();
            delete effect_divs[key];
        } else {
            effect_divs[key].querySelector(".active_effect_duration").innerText = format_time({time: {minutes: active_effects[key].duration}, round: false});
        }
    });
}

function update_displayed_time() {
    //no day or night under the earth (W11): the deep's own rhythm, the Stir, in place of the time of day; where the hours stopped (W14), its
    //region's clock text
    const clock_text = get_place_clock_text(current_location);
    let time_of_the_day = clock_text ? translate(clock_text)
                        : is_timeless_place(current_location) ? get_stir_description(current_game_time) : current_game_time.getTimeOfDaySimple();

    //color coding like it used to be done with icon?

    set_HTML(time_field, current_game_time.toString() + ", <b>" + time_of_the_day + "</b>");
}

function update_displayed_temperature() {
    const temperature = get_current_temperature_smoothed();
    let displayed_temperature = Math.round(10*(game_options.use_uncivilised_temperature_scale?celsius_to_fahrenheit(temperature):temperature))/10;
    let html_content;
    const temperature_unit = game_options.use_uncivilised_temperature_scale?"°F":"°C";

    //whether temperature is low enough to give any cold effect
    const is_cold = temperature < (cold_status_temperatures[0]-character.getColdTolerance())?true:false;
    let temperature_class = "normal_temperature";
    if(is_cold) {
        temperature_class = "cold_temperature";
    } else if(is_scorching_now()) {
        //a scorching place while it's hot (W7)
        temperature_class = "hot_temperature";
    }

    displayed_temperature = displayed_temperature.toString();
    if(!displayed_temperature.includes(".")) {
        //checks if there's a decimal, adds a trailing zero if not
        displayed_temperature += ".0";
    }

    clear_HTML_content(weather_field);

    if(current_location.is_under_roof) {
        html_content = displayed_temperature + temperature_unit;
    } else {
        if(is_gale()) {
            //a gale blowing (W13, the climate of the region, and its tempests)
            html_content = `<span class="material-icons icon">storm</span><span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
        } else if(is_ashfall()) {
            //ash falling (W12, the climate of the region, and its eruptions)
            html_content = `<span class="material-icons icon">volcano</span><span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
        } else if(is_sandstorm()) {
            //a sandstorm (W7, the climate of the region)
            html_content = `<span class="material-icons icon">air</span><span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
        } else if(is_raining()) {
            if(temperature > 0) {
                //rain/clouds
                html_content = `<span class="material-icons icon">cloud</span><span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
            } else {
                //snow
                html_content =  `<span class="material-icons icon">ac_unit</span><span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
            }
        } else {
            //normal weather, no icon
            html_content =  `<span class="${temperature_class}">` + displayed_temperature + temperature_unit+"</span>";
        }
    }

    insert_HTML(weather_field, html_content);

    weather_field.appendChild(create_temperature_tooltip());
}

function create_temperature_tooltip() {
    const tooltip = document.createElement("div");
    
    const cold_tolerance = character.getColdTolerance();

    tooltip.id = "temperature_tooltip";
    clear_HTML_content(tooltip);
    let html_content = `Moon phase: <strong>${current_game_time.getMoonPhaseName(current_game_time.getMoonPhase())}</strong><br><br>`;
    //the climate of the region (W7): its sandstorms, and the heat where it scorches
    const climate = get_climate();
    //the "Almanac of rains" (book): the rain cycle (weather.js) of the next days, which a dry climate doesn't get
    const forecast_days = get_book_effect("rain_forecast_days");
    if(forecast_days > 0 && !climate?.dry) {
        const days = [];
        for(let i = 1; i <= forecast_days; i++) {
            days.push(`${i === 1 ? "tomorrow" : `in ${i} days`}: ${is_rain_day(current_game_time.day_count + i) ? "<strong>rain</strong>" : "dry"}`);
        }
        html_content += `Forecast: ${days.join(", ")}<br><br>`;
    }
    if(climate?.sandstorms) {
        const storm = get_next_sandstorm();
        if(storm) {
            const when = storm.days === 0 ? (is_sandstorm() ? "<strong>blowing now</strong>, until " + storm.to + ":00" : `today, ${storm.from}:00 to ${storm.to}:00`)
                                           : `${storm.days === 1 ? "tomorrow" : `in ${storm.days} days`}, ${storm.from}:00 to ${storm.to}:00`;
            html_content += `Sandstorm: ${when}<br><br>`;
        }
    }
    //ashfall (W12): the climate's ash days, and all day long during an eruption
    if(climate?.ashfalls || climate?.ash_events) {
        if(is_climate_ash_event(climate)) {
            html_content += `Ashfall: <strong>falling all day</strong>, the mountain is erupting<br><br>`;
        } else {
            const ash = get_next_ashfall();
            if(ash) {
                const when = ash.days === 0 ? (is_ashfall() ? "<strong>falling now</strong>, until " + ash.to + ":00" : `today, ${ash.from}:00 to ${ash.to}:00`)
                                             : `${ash.days === 1 ? "tomorrow" : `in ${ash.days} days`}, ${ash.from}:00 to ${ash.to}:00`;
                html_content += `Ashfall: ${when}<br><br>`;
            }
        }
    }
    //gales (W13): the climate's table, and without a pause during a tempest
    if(climate?.gales || climate?.gale_events) {
        if(is_climate_gale_event(climate)) {
            html_content += `Gale: <strong>blowing without a pause</strong>, a tempest is on the isles<br><br>`;
        } else {
            const gale = get_next_gale();
            if(gale) {
                const when = gale.now ? `<strong>blowing now</strong>, for ${format_reading_time(gale.minutes)} more` : `rises in ${format_reading_time(gale.minutes)}, for ${format_reading_time(gale.duration)}`;
                html_content += `Gale: ${when}<br><br>`;
            }
        }
    }
    const to_scale = value => Math.round(10*(game_options.use_uncivilised_temperature_scale ? celsius_to_fahrenheit(value) : value))/10;
    //a warm climate (W7) or a scorching place shows where the heat starts to weigh; a cold one (W9) or a frozen place, where the ice does
    if(current_location.types?.some(type => type.type === "scorching") || (climate && (climate.temperature || 0) >= 0)) {
        const threshold = get_scorching_threshold();
        const heat_tolerance = character.getHeatTolerance();
        html_content += `Scorching above: <strong>${to_scale(threshold)}</strong> (<strong>${to_scale(config.scorching_temperature)}</strong> base plus <strong>${Math.round(10*heat_tolerance)/10}°C</strong> heat protection)<br>`;
        html_content += create_stat_breakdown("heat_tolerance") + "<br>";
    }
    if(current_location.types?.some(type => type.type === "frozen") || (climate?.temperature || 0) < 0) {
        html_content += `Frozen at or below: <strong>${to_scale(get_freezing_threshold())}</strong> (<strong>${to_scale(config.frozen_temperature)}</strong> base minus <strong>${Math.round(10*cold_tolerance)/10}°C</strong> cold protection)<br><br>`;
    }
    if(!game_options.use_uncivilised_temperature_scale) {
        html_content += `Lowest tolerable temperature: <strong>${Math.round(10*(lowest_tolerable_temperature - cold_tolerance))/10}</strong>`;
        html_content += `<br>(<strong>${lowest_tolerable_temperature}</strong> base minus <strong>${Math.round(10*cold_tolerance)/10}</strong> cold protection)<br>`;
        html_content += create_stat_breakdown("cold_tolerance");
    } else {
        html_content += `Lowest tolerable temperature: <strong>${Math.round(10*(celsius_to_fahrenheit(lowest_tolerable_temperature - cold_tolerance)))/10}</strong>`;
        html_content += `<br>(<strong>${Math.round(10*celsius_to_fahrenheit(lowest_tolerable_temperature))/10}</strong> base minus <strong>${Math.round(10*celsius_to_fahrenheit(cold_tolerance)-320)/10}</strong> cold protection)<br>`;
        html_content += create_stat_breakdown("cold_tolerance");
        html_content += `<br>Scale conversion: x1.8`;
    }

    insert_HTML(tooltip, html_content);

    return tooltip;
}

/** 
 * formats money to a nice string in form x..x G xx S xx C (gold/silver/copper) 
 * @param {Number} num value to be formatted
 * @param {Boolean} round if the value should be rounded a bit
 */
function format_money(num) {
    let value;
    const sign = num >= 0 ? '' : '-';
    num = Math.abs(num);
    
    if(num > 0) {
        value = (num%10 != 0 ? `${num%10}<span class="coin coin_wood">W</span>` : '');

        if(num > 9) {
            value = (Math.floor(num/10)%100 != 0?`${Math.floor(num/10)%100}<span class="coin coin_copper">C</span>${value?" ":""}` :'') + value;
            if(num > 999) {
                value = (Math.floor(num/1000)%100 != 0?`${Math.floor(num/1000)%100}<span class="coin coin_silver">S</span>${value?" ":""}` :'') + value;
                if(num > 99999) {
                    value = `${Math.floor(num/100000)}<span class="coin coin_gold">G</span>${value?" ":""}` + value;
                }
            
            }  
        }

        return sign + value;

    } else {
        return 'nothing';
    }
}

function update_displayed_character_xp(did_level = false) {
    /*
    character_xp_div
        character_xp_bar_max
            character_xp_bar_current
        charaxter_xp_value
    */

    const levelable = character.getLevelableComponent();
    character_xp_div.children[0].children[0].style.width = `${100*levelable.current_xp/levelable.xp_to_next_lvl}%`;
    character_xp_div.children[1].innerText = `${expo({number: levelable.current_xp})} / ${expo({number: levelable.xp_to_next_lvl})} xp`;

    if(did_level) {
        character_level_div.innerText = `Level: ${levelable.current_level}`;
        update_displayed_health();
    }
}

function update_displayed_xp_bonuses() {
    update_xp_bar_tooltip();
}

function update_displayed_stamina_efficiency() {
    update_stamina_bar_tooltip();
}

/**
 * updates displayed reputation, only showing regions where value is > 0, with the tier reached there (data/reputation_tiers.js)
 */
function update_displayed_reputation() {
    clear_HTML_content(data_entry_divs.reputation);

    Object.keys(character.reputation).forEach(reputation_region => {
        if(character.reputation[reputation_region] > 0) {
            const tier = get_reputation_tier(reputation_region);
            const rep_div = document.createElement("div");
            const rep_name_span = document.createElement("span");
            const rep_value_span = document.createElement("span");
            rep_div.classList.add("data_entry");
            rep_name_span.classList.add("data_entry_name");
            rep_value_span.classList.add("data_entry_value");

            clear_HTML_content(rep_name_span);
            clear_HTML_content(rep_value_span);

            insert_HTML(rep_name_span, capitalize_first_letter(reputation_region) + " reputation");
            insert_HTML(rep_value_span, `${character.reputation[reputation_region]} (${tier.name}${tier.next !== null ? `, next at ${tier.next}` : ""})`);

            rep_div.appendChild(rep_name_span);
            rep_div.appendChild(rep_value_span);

            data_entry_divs.reputation.appendChild(rep_div);
        }
    });
}

function update_displayed_item_log() {
    clear_HTML_content(items_list);

    let html_content = `<div class="data_entry">
    <span class="data_entry_name"><b>Item</b></span>
    <span class="data_entry_value"><b>Record</b></span>
    <span class="data_entry_value"><b>Total</b></span>
</div>`;

    Object.values(item_log.items).forEach(item => {
        if(!item_templates[item.id] || item_templates[item.id].components) {
            return;
            /*
            skip stuff with components 
                bundling things with same name but different composition seems like a bad approach,
                and so does keeping each combination separate since it would potentially create way too many options
            */
        }

        html_content += `<div class="data_entry"><span class="data_entry_name">${item_templates[item.id]?.getName() || item.id}</span>`;

        if(item.quality_highest > 0 && item_templates[item.id].use_quality) {
            const color = rarity_colors[getItemRarity(item.quality_highest)];
            const outline_class = select_outline_class(color);
            //html_content += `${item.quality_lowest}-${item.quality_highest}%`;
            html_content += `<span class="${outline_class} data_entry_value" style="color: ${color}">${item.quality_highest}%</span>`; 
            //skip the lowest and show just the highest, seems better for display purposes?
        }

        html_content += `<span class="data_entry_value">${item.number < 1e6? item.number : expo({number: item.number, precision: 2, treshold: 6})}</span></div>`;
        //html_content += create_item_tooltip(item_templates[item.id]).outerHTML;
    });

    insert_HTML(items_list, html_content);

    //if(do_sorting) {
    sort_displayed_item_log();
    //}
}

function sort_displayed_item_log() {
    [...items_list.children].sort((a,b) => {
        const text_a = a.querySelector(".data_entry_name").innerText;
        const text_b = b.querySelector(".data_entry_name").innerText;

        return text_a.localeCompare(text_b);

    }).forEach(node=>items_list.appendChild(node));
}


/**
 * 
 * @param {String} npc_id 
 * @param {Object} textlines that still belong to the dialogue, but are to be displayed alone for some reason (i.e. because they are from dialogue branching)
 * @param {String} origin - the key of textline that created a dialogue branch, ignored if textlines is not passed
 */
function update_displayed_dialogue({npc_id, interactable_id, textlines, origin}) {
    const target_id = npc_id || interactable_id;
    const target = npc_id ? NPCRegistry.get(npc_id) : interactableRegistry.get(interactable_id);
    const dialogue = target.getDialogueComponent();
    
    clear_action_div();
    const dialogue_name_div = document.createElement("div");
    insert_HTML(dialogue_name_div, capitalize_first_letter(target.getName({is_mofu_mofu_enabled: global_flags.is_mofu_mofu_enabled})));
    dialogue_name_div.id = "dialogue_name_div";
    action_div.appendChild(dialogue_name_div);

    const dialogue_answer_div = document.createElement("div");
    dialogue_answer_div.id = "dialogue_answer_div";
    action_div.appendChild(dialogue_answer_div);
    if(!textlines) {
        //no textlines specified => show all available + trade option (if npc and a trader)
        Object.keys(dialogue.textlines).forEach(key => { //add buttons for textlines
            if(dialogue.textlines[key].canBeDisplayed(get_context()) && !dialogue.textlines[key].is_branch_only) { 
                //do only if text_line is not unavailable and not a branch
                if(dialogue.textlines[key].required_flags) {
                    if(dialogue.textlines[key].required_flags.yes && !Array.isArray(dialogue.textlines[key].required_flags.yes) || dialogue.textlines[key].required_flags.no && !Array.isArray(dialogue.textlines[key].required_flags.no)) {
                        console.error(`Textline "${key}" in dialogue with "${target_id}" (${target.tags.npc?"npc":"interactable"}) has required flag passed as a single value but it should be an array!`)
                    }
                    if(dialogue.textlines[key].required_flags.yes) {
                        for(let i = 0; i < dialogue.textlines[key].required_flags.yes.length; i++) {
                            
                            if(!global_flags[dialogue.textlines[key].required_flags.yes[i]]) {
                                return;
                            }
                        }
                    }
                    if(dialogue.textlines[key].required_flags.no) {
                        for(let i = 0; i < dialogue.textlines[key].required_flags.no.length; i++) {
                            if(global_flags[dialogue.textlines[key].required_flags.no[i]]) {
                                return;
                            }
                        }
                    }
                }
                
                const textline_div = document.createElement("div");
                insert_HTML(textline_div, `"${translate(dialogue.textlines[key].name)}"` + get_textline_price_html(dialogue.textlines[key].price));
                textline_div.classList.add("dialogue_textline");
                textline_div.setAttribute("data-textline", key);
                textline_div.setAttribute("onclick", `start_textline(this.getAttribute('data-textline'))`);
                action_div.appendChild(textline_div);
            }
        });

        Object.keys(dialogue.actions).forEach(key => { //add buttons for actions
            if(dialogue.actions[key].canBeDisplayed(get_context())) { 
                const dialogue_action_div = document.createElement("div");
                insert_HTML(dialogue_action_div, `${translate(dialogue.actions[key].starting_text)}` + get_textline_price_html(dialogue.actions[key].price));
                dialogue_action_div.classList.add("dialogue_textline");
                dialogue_action_div.setAttribute("data-location_action", key);
                dialogue_action_div.setAttribute("onclick", `start_game_action(this.getAttribute('data-location_action'), event)`);
                action_div.appendChild(dialogue_action_div);
                
            }
        });

        if(target.tags.trader) {
            const trader = target.getTraderComponent();
            if(trader.canBeDisplayed(get_context())) {
                const trade_div = document.createElement("div");
                insert_HTML(trade_div, `<i class="material-icons">storefront</i>  ` + trader.trade_from_dialogue_text);
                trade_div.classList.add("dialogue_trade")
                trade_div.setAttribute("data-trader", target_id);
                trade_div.setAttribute("onclick", "startTrade(this.getAttribute('data-trader'))")
                action_div.appendChild(trade_div);
            }
        }

        const end_dialogue_div = document.createElement("div");

        insert_HTML(end_dialogue_div, "<i class='material-icons'>arrow_back</i> " + dialogue.ending_text);
        end_dialogue_div.classList.add("end_dialogue_button");
        end_dialogue_div.setAttribute("onclick", "end_dialogue()");

        action_div.appendChild(end_dialogue_div);
    } else {
        //textlines are passed, use only them instead of all the dialogue has (minus branches)
        for(let i = 0; i < textlines.length; i++) {
            const key = textlines[i];
            //get key from passed array, read relevant entry from dialogue
            if(dialogue.textlines[key].canBeDisplayed(get_context())) { //do only if text_line is not unavailable
                if(dialogue.textlines[key].required_flags) {
                    if(dialogue.textlines[key].required_flags.yes && !Array.isArray(dialogue.textlines[key].required_flags.yes) || dialogue.textlines[key].required_flags.no && !Array.isArray(dialogue.textlines[key].required_flags.no)) {
                        console.error(`Textline "${key}" in dialogue with "${target_id}" (${target.tags.npc?"npc":"interactable"}) has required flag passed as a single value but it should be an array!`)
                    }
                    if(dialogue.textlines[key].required_flags.yes) {
                        for(let i = 0; i < dialogue.textlines[key].required_flags.yes.length; i++) {
                            
                            if(!global_flags[dialogue.textlines[key].required_flags.yes[i]]) {
                                return;
                            }
                        }
                    }
                    if(dialogue.textlines[key].required_flags.no) {
                        for(let i = 0; i < dialogue.textlines[key].required_flags.no.length; i++) {
                            if(global_flags[dialogue.textlines[key].required_flags.no[i]]) {
                                return;
                            }
                        }
                    }
                }
                
                const textline_div = document.createElement("div");
                insert_HTML(textline_div, `"${translate(dialogue.textlines[key].name)}"` + get_textline_price_html(dialogue.textlines[key].price));
                textline_div.classList.add("dialogue_textline");
                textline_div.setAttribute("data-textline", key);
                textline_div.setAttribute("onclick", `start_textline(this.getAttribute('data-textline'), ${origin})`); //additional param compared to when there's no textlines passed
                action_div.appendChild(textline_div);
            }
        }

        const backstep_dialogue_div = document.createElement("div");

        insert_HTML(backstep_dialogue_div, "<i class='material-icons'>arrow_back</i> " + default_dialogue_return_text);
        backstep_dialogue_div.classList.add("backstep_dialogue_button");
        backstep_dialogue_div.setAttribute("onclick", `start_dialogue(event)`);

        dialogue_div_to_talkable.set(backstep_dialogue_div, target);

        action_div.appendChild(backstep_dialogue_div);
    }

}

function update_displayed_textline_answer({text, is_description}) {
    text = translate(text);

    //a very stupid easter egg that totally won't be annoying - 1% chance to have a random word in dialogue replaced with "rat" if your hero's name contains that word
    if(character.isRat()) {
        if(Math.random() <= 1) {
            const words = text.split(" ");
            const index = Math.floor(words.length * Math.random());
            if(words[index].length === 3) {
                words[index] === "rat";
            } else if(words[index].length > 3){
                let index_to_cut = 0;
                if(words[index][0] === words[index][0].toUpperCase()) {
                    index_to_cut = 1;
                }
                words[index] = words[index].slice(0, index_to_cut) + "rat" + words[index].slice(index_to_cut + 3);
            }

            text = words.join(" ");
        }
    }
    
    if(is_description) {
        document.getElementById("dialogue_answer_div").innerText =  "*"+text+"*";
        document.getElementById("dialogue_answer_div").classList.remove("italic");
    } else {
        document.getElementById("dialogue_answer_div").innerText = text;
        document.getElementById("dialogue_answer_div").classList.add("italic");
    }
}

function exit_displayed_trade() {
    action_div.style.display = "";
    trade_div.style.display = "none";
}

function start_activity_display(current_activity) {
    const base_activity = activities[current_activity.activity_name];
    const is_job = base_activity.type === "JOB";

    clear_action_div();
    const action_status_div = document.createElement("div");
    action_status_div.innerText = base_activity.action_text;
    action_status_div.id = "action_status_div";

    const action_xp_div = document.createElement("div");
    action_xp_div.id = "action_xp_div";
    if (!base_activity.base_skills_names) {
        console.warn(`Activity "${current_activity.activity_name}" has no skills assigned!`);
    }

    const action_end_div = document.createElement("div");
    action_end_div.setAttribute("onclick", "end_activity()");
    action_end_div.id = "action_end_div";

    const action_end_text = document.createElement("div");
    action_end_text.innerText = `Finish ${current_activity.activity_name}`;
    action_end_text.id = "action_end_text";

    action_end_div.appendChild(action_end_text);

    if(is_job) {
        const action_end_earnings = document.createElement("div");        
        action_end_earnings.innerText = `(earnings: ${format_money(0)})`;
        action_end_earnings.id = "action_end_earnings";

        action_end_div.appendChild(action_end_earnings);
    }

    action_div.appendChild(action_status_div);
    action_div.appendChild(action_xp_div);

    if(current_activity.gathering_time_needed != 1) {
        const action_progress_bar_max = document.createElement("div");
        const action_progress_bar = document.createElement("div");
        action_progress_bar_max.appendChild(action_progress_bar);
        action_progress_bar.id = "gathering_progress_bar";
        action_progress_bar.style.width = 385*current_activity.gathering_time/current_activity.gathering_time_needed+"px";
        action_progress_bar_max.id = "gathering_progress_bar_max";
        action_div.appendChild(action_progress_bar_max);
        if (current_activity.gained_resources) {
            action_progress_bar_max.appendChild(create_gathering_tooltip(current_activity));
        }
    }
    
    action_div.appendChild(action_end_div);

    if(is_job) 
    {
        const time_info_div = document.createElement("div");
        time_info_div.id = "time_for_earnings_div";
        action_div.insertBefore(time_info_div, action_div.children[2]);
    }

    if(base_activity.tags?.exploring) {
        const exploration_div = document.createElement("div");
        exploration_div.id = "exploration_progress_div";
        action_div.insertBefore(exploration_div, action_div.children[2]);
    }

    start_activity_animation();
    update_displayed_ongoing_activity(current_activity);
}

function update_displayed_ongoing_activity(current_activity) {
    const base_activity = activities[current_activity.activity_name];

    if(base_activity.type === "JOB") {
        set_HTML(document.getElementById("action_end_earnings"), `(earnings: ${format_money(current_activity.earnings)})`);
        const time_info_div = document.getElementById("time_for_earnings_div");
        
        if(!enough_time_for_earnings(current_activity)) {
            time_info_div.innerText = `There's not enough time left to earn more, but ${character.name} might still learn something...`;
        } else {
            time_info_div.innerText = `Next earnings in: ${format_working_time(current_activity.gathering_time_needed - current_activity.gathering_time%current_activity.gathering_time_needed)}`;
        }
    }

    if(base_activity.tags?.exploring) {
        const exploration_div = document.getElementById("exploration_progress_div");
        if(exploration_div) {
            set_HTML(exploration_div, get_exploration_summary_html(current_location.id));
        }
    }

    const action_xp_div = document.getElementById("action_xp_div");
    if(!action_xp_div) {
        console.warn(`Failed to find htmlElement with id "action_xp_div" for activity "${current_activity.activity_id}"`);
        return;
    }

    const is_obj = typeof current_activity.gained_skills === "object";

    const skill_names = is_obj ? Object.keys(current_activity.gained_skills) : base_activity.base_skills_names;
    const xp_rates = is_obj ? Object.values(current_activity.gained_skills) : current_activity.skill_xp_per_tick;
    for(let i = 0; i < skill_names.length; i++) {
        if(i > 0) {
            insert_HTML(action_xp_div, "<br><br>");
        } else {
            action_xp_div.innerText = "";
        }

        const skill = skills[skill_names[i]];
        const xp_rate = xp_rates[i];
        const is_maxed = character.getTotalSkillLevel(skill.skill_id) == skill.max_level;

        if (base_activity.type !== "GATHERING") {
            action_xp_div.innerText += `Getting ${xp_rate} base xp per in-game minute to `;
        } else {
            action_xp_div.innerText += `Getting ${xp_rate} base xp per gathering cycle to `;
        }

        if (is_maxed) {
            action_xp_div.innerText += ` ${skill.getName()} (Maxed out!)`;
        } else {
            const percent_xp = is_maxed ? "Max" : `${Math.floor(10000 * skill.getCurrentXP() / skill.getXPToNextLvl()) / 100}%`
            const curr_xp = is_maxed ? "Max" : `${Math.floor(skill.getCurrentXP())}`;
            const needed_xp = is_maxed ? "Max" : `${Math.ceil(skill.getXPToNextLvl())}`;
            const time_needed = Math.ceil((needed_xp - curr_xp) / (xp_rate * character.getSkillXPGain(skill.skill_id))) * (current_activity.xp_given_per_working_period?current_activity.gathering_time_needed:1);

            action_xp_div.innerText += ` ${skill.getName()} (${percent_xp}  [${expo({number: curr_xp})} / ${expo({number: needed_xp})}])`;
            insert_HTML(action_xp_div, `<br>Next level in ${format_reading_time(time_needed)} (${format_time({ time: { minutes: time_needed / 60 }, long_names: true })}realtime)`);
        }
    }

    if(current_activity.gathering_time_needed != 1) {
        document.getElementById("gathering_progress_bar").style.width = 385*current_activity.gathering_time/current_activity.gathering_time_needed+"px";
    }
}

function start_game_action_display({npc_id, interactable_id, action_key}) {
    clear_action_div();

    let action;
    if(npc_id) {
        action = NPCRegistry.get(npc_id).getDialogueComponent().actions[action_key];
    } else if(interactable_id) {
        action = interactableRegistry.get(interactable_id).getDialogueComponent().actions[action_key];
    } else {
        action = current_location.actions[action_key];
    }
    const action_status_div = document.createElement("div");
    action_status_div.innerText = action.action_text;
    action_status_div.id = "action_status_div";
    action_div.appendChild(action_status_div);

    const action_progress_bar_max = document.createElement("div");
    const action_progress_bar = document.createElement("div");
    action_progress_bar_max.appendChild(action_progress_bar);
    action_progress_bar.id = "action_progress_bar";
    action_progress_bar.style.width = "0px";
    action_progress_bar_max.id = "action_progress_bar_max";
    action_div.appendChild(action_progress_bar_max);

    const action_end_div = document.createElement("div");
    action_end_div.setAttribute("onclick", "end_game_action()");
    action_end_div.id = "action_end_div";


    const action_end_text = document.createElement("div");
    action_end_text.innerText = `Give up for now`;
    action_end_text.id = "action_end_text";


    action_end_div.appendChild(action_end_text);
    action_div.appendChild(action_end_div);


    start_activity_animation();
}

function update_game_action_progress_bar(percent) {
    document.getElementById("action_progress_bar").style.width = 385*percent+"px";
}

function set_game_action_finish_text(text) {
    document.getElementById("action_status_div").innerText = text;
}

function update_game_action_finish_button() {
    document.getElementById("action_end_div").innerText = "Finish";
}

/**
 * Pseudo-generalized function for updating displayed content
 * @param {*} param0 
 */
function fill_action_box({content_type, data}) {

    let text = '';
    if(data.special?.upstack_result_message) {
        text = data.special.upstack_result_message;
    }

    if(content_type === "dialogue") {
        update_displayed_dialogue({npc_id: data.npc_id, interactable_id: data.interactable_id});
        if(!text) {
            if(data.npc_id) {
                text = NPCRegistry.get(data.npc_id).getDescription();
            } else if(data.interactable_id) {
                text = interactableRegistry.get(data.interactable_id).getDescription();
            }
        }
        update_displayed_textline_answer({text, is_description: true});
    } else if(content_type === "dialogue_answer") {
        update_displayed_dialogue({npc_id: data.npc_id, interactable_id: data.interactable_id});
        if(!text) {
            text = data.text;
        }
        update_displayed_textline_answer({text});
    } else if(content_type === "dialogue_branch") {
        update_displayed_dialogue({npc_id: data.npc_id, interactable_id: data.interactable_id, textlines: data.textlines});
        if(!text) {
            text = data.text;
        }
        update_displayed_textline_answer({text});
    } else if(content_type === "action") {
        start_game_action_display({npc_id: data.npc_id, interactable_id: data.interactable_id, action_key: data.action_key});
    } else if(content_type === "activity") {
        start_activity_display(data.activity);
    } else {
        throw new Error(`Error on filling action box content: no such content type as "${content_type}"`);
    }

    //call stack addition in starting dialogues / textlines / actions / activities
    //pass proper data as param
    //do whatever is needed, like setting 'current_x' values
    //then call fill_action_box with proper data
}

function start_sleeping_display(){
    clear_action_div();

    const action_status_div = document.createElement("div");
    action_status_div.innerText = "Sleeping...";
    action_status_div.id = "action_status_div";

    const action_end_div = document.createElement("div");
    action_end_div.setAttribute("onclick", "end_sleeping()");
    action_end_div.id = "action_end_div";


    const action_end_text = document.createElement("div");
    action_end_text.innerText = `Wake up`;
    action_end_text.id = "action_end_text";

    
    action_end_div.appendChild(action_end_text);

    action_div.appendChild(action_status_div);
    action_div.appendChild(action_end_div);
    update_displayed_anchor_button({is_sleeping: true});
    start_activity_animation();
}

/**
 * the button for anchoring a regression point, shown while sleeping once regression is known
 * @param {Object} param0
 * @param {Boolean} param0.is_sleeping 
 */
function update_displayed_anchor_button({is_sleeping}) {
    let anchor_button = document.getElementById("anchor_button");
    const is_regression_known = regression_state.loop_count > 0 || regression_state.stored_souls > 0 || get_all_anchors().length > 0;
    if(!is_sleeping || !is_regression_known) {
        anchor_button?.remove();
        return;
    }
    if(!anchor_button) {
        anchor_button = document.createElement("div");
        anchor_button.id = "anchor_button";
        anchor_button.addEventListener("click", () => window.set_anchor_here());
        action_div.appendChild(anchor_button);
    }

    const cost = get_anchor_cost(character.getCurrentLvl());
    const is_here = regression_state.anchor?.location_id === current_location?.id;
    anchor_button.textContent = `Anchor this moment as your regression point (${cost} souls)`;
    anchor_button.classList.toggle("anchor_button_disabled", cost > regression_state.stored_souls);
    const slots = get_anchor_slots();
    const replaced = get_anchor_to_replace();
    anchor_button.title = (cost > regression_state.stored_souls ? `You have ${regression_state.stored_souls} stored souls. ` : "")
                        + "Dying or turning the hourglass brings you back to your anchor instead of to your awakening. "
                        + (slots > 1 ? `You can keep ${slots} anchors, and choose where to wake up in the limbo.` : "You can only have one.")
                        + (regression_state.anchor ? `\nCurrent anchor: ${locations[regression_state.anchor.location_id]?.name || regression_state.anchor.location_id}, ${regression_state.anchor.game_time}` : "")
                        + (is_here ? " (here)" : "")
                        + (replaced && slots > 1 ? `\nA new anchor replaces the one in ${locations[replaced.location_id]?.name || replaced.location_id}, ${replaced.game_time}` : "");
}

function start_reading_display(title) {
    clear_action_div();

    const action_status_div = document.createElement("div");
    action_status_div.innerText = `Reading the book, ${format_reading_time(item_templates[title].getRemainingTime())} left`;
    action_status_div.id = "action_status_div";


    const action_progress_bar_max = document.createElement("div");
    const action_progress_bar = document.createElement("div");
    action_progress_bar_max.appendChild(action_progress_bar);
    action_progress_bar.id = "action_progress_bar";
    action_progress_bar.style.width = "0px";
    action_progress_bar_max.id = "action_progress_bar_max";
    action_div.appendChild(action_progress_bar_max);


    const action_end_div = document.createElement("div");
    action_end_div.setAttribute("onclick", "end_reading()");
    action_end_div.id = "action_end_div";


    const action_end_text = document.createElement("div");
    action_end_text.innerText = `Stop reading for now`;
    action_end_text.id = "action_end_text";

    action_end_div.appendChild(action_end_text);

    action_div.appendChild(action_status_div);
    action_div.appendChild(action_end_div);
    start_activity_animation({book_title: title});
}

/**
 * //creates new skill bar
 * @param {Skill} skill 
 */
function create_new_skill_bar(skill) {
    if(!skill_bar_divs[skill.category]) {
        skill_bar_divs[skill.category] = {};

        const skill_category_div = document.createElement("div");
        insert_HTML(skill_category_div, `<i class="material-icons icon skill_dropdown_icon"> keyboard_double_arrow_down </i>${skill.category} skills`);
        skill_category_div.dataset.skill_category = skill.category;
        skill_category_div.classList.add("skill_category_div");

        //add reordering buttons
        const btn_up = document.createElement('a');
        btn_up.className = "material-icons icon";
        btn_up.style.float = 'right';
        btn_up.innerText = 'keyboard_arrow_up';
        btn_up.addEventListener("click", () => {
            let idx = skill_category_order.indexOf(skill.category);
            if (idx > 0) {
                [skill_category_order[idx], skill_category_order[idx - 1]] = [skill_category_order[idx - 1], skill_category_order[idx]];
                sort_displayed_skill_categories();
                update_skill_category_order();
            }
        });
        const btn_down = document.createElement('a');
        btn_down.className = "material-icons icon";
        btn_down.style.float = 'right';
        btn_down.innerText = 'keyboard_arrow_down';
        btn_down.addEventListener("click", () => {
            let idx = skill_category_order.indexOf(skill.category);
            if (idx < skill_category_order.length - 1) {
                [skill_category_order[idx], skill_category_order[idx + 1]] = [skill_category_order[idx + 1], skill_category_order[idx]];
                sort_displayed_skill_categories();
                update_skill_category_order();
            }
        });
        skill_category_div.appendChild(btn_up);
        skill_category_div.appendChild(btn_down);

        const skill_category_skills = document.createElement("div");
        skill_category_skills.dataset.skill_category_skills = true;
        skill_category_div.appendChild(skill_category_skills);
        
        skill_list.appendChild(skill_category_div);

        skill_category_div.addEventListener("click", (event)=>{
            if(event.target.classList.contains("skill_category_div")) {
                event.target.classList.toggle("skill_category_expanded");
            } else if(event.target.classList.contains("skill_dropdown_icon")) {
                event.target.parentNode.classList.toggle("skill_category_expanded");
            }
        })

        if(skill_category_order.indexOf(skill.category) == -1) {
            skill_category_order.push(skill.category);
        }
    }
    if(skill_bar_divs[skill.category][skill.skill_id]) {
        console.trace(`Tried to create a skillbar for skill "${skill.skill_id}", but it already has one!`);
        return;
    }
    skill_bar_divs[skill.category][skill.skill_id] = document.createElement("div");

    const skill_bar_max = document.createElement("div");
    const skill_bar_current = document.createElement("div");
    const skill_bar_text = document.createElement("div");
    const skill_bar_name = document.createElement("div");
    const skill_bar_xp = document.createElement("div");

    const skill_tooltip = document.createElement("div");
    const tooltip_xp = document.createElement("div");
    const tooltip_xp_gain = document.createElement("div");
    const tooltip_desc = document.createElement("div");
    const tooltip_effect = document.createElement("div");
    const tooltip_milestones = document.createElement("div");
    const tooltip_next = document.createElement("div");
    
    skill_bar_max.classList.add("skill_bar_max");
    skill_bar_current.classList.add("skill_bar_current");
    skill_bar_text.classList.add("skill_bar_text");
    skill_bar_name.classList.add("skill_bar_name");
    skill_bar_xp.classList.add("skill_bar_xp");
    skill_tooltip.classList.add("skill_tooltip");
    tooltip_next.classList.add("skill_tooltip_next_milestone");

    skill_bar_text.appendChild(skill_bar_name);
    skill_bar_text.append(skill_bar_xp);

    tooltip_xp_gain.classList.add("skill_xp_gain");

    skill_tooltip.appendChild(tooltip_xp);
    skill_tooltip.appendChild(tooltip_xp_gain);
    skill_tooltip.appendChild(tooltip_desc);
    skill_tooltip.appendChild(tooltip_effect);
    skill_tooltip.appendChild(tooltip_milestones);
    skill_tooltip.appendChild(tooltip_next);

    let html_content = `<span class="skill_id">id: "${skill.skill_id}"</span><br><br>${skill.description}<br>`;
    if(skill.flavour_text) {
        html_content += `<br><span class="skill_flavour_text">"${skill.flavour_text}"</span>`;
    }

    if(skill.parent_skill) {
        html_content += `<br>Parent skill: ${skill.parent_skill}<br><br>`; 
    }
    
    insert_HTML(tooltip_desc, html_content);
    skill_bar_max.appendChild(skill_bar_text);
    skill_bar_max.appendChild(skill_bar_current);
    skill_bar_max.appendChild(skill_tooltip);

    skill_bar_divs[skill.category][skill.skill_id].appendChild(skill_bar_max);
    skill_bar_divs[skill.category][skill.skill_id].setAttribute("data-skill", skill.skill_id);
    skill_bar_divs[skill.category][skill.skill_id].classList.add("skill_div");
    skill_list.querySelector(`[data-skill_category=${skill.category}]`).querySelector("[data-skill_category_skills]").appendChild(skill_bar_divs[skill.category][skill.skill_id]);

    //sorts skill_list div alphabetically
    sort_displayed_skills({});
    sort_displayed_skill_categories();
    update_displayed_skill_xp_gain(skill);
}

/**
 * 
 * @param {Skill} skill 
 * @param {Boolean} leveled_up 
 * @returns 
 */
function update_displayed_skill_bar(skill, leveled_up=true) {
    /*
    skill_bar divs: 
        skill -> children (1): 
            skill_bar_max -> children(3): 
                skill_bar_text -> children(2):
                    skill_bar_name,
                    skill_bar_xp
                skill_bar_current, 
                skill_tooltip -> children(5):
                    tooltip_xp,
                    tooltip_xp_gain,
                    tooltip_desc,
                    tooltip_effect,
                    tooltip_milestones,
                    tooltip_next
    */
    if(!skill_bar_divs[skill.category]?.[skill.skill_id]) {
        create_new_skill_bar(skill);
    }

    update_displayed_skill_level(skill);

    if (skill.getCurrentXP() !== "Max") {
        skill_bar_divs[skill.category][skill.skill_id].children[0].classList.remove("skill_bar_capped");
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[0].children[1].innerText = `${100*Math.floor(skill.getCurrentXP()/skill.getXPToNextLvl()*1000)/1000}%`;
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[0].innerText = `${expo({number: skill.getCurrentXP()})} / ${expo({number: skill.getXPToNextLvl()})}`;

    } else {
        skill_bar_divs[skill.category][skill.skill_id].children[0].classList.add("skill_bar_capped");
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[0].children[1].innerText = `Max!`;
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[0].innerText = `Maxed out!`;
    }
    //skill_bar_xp && tooltip_xp

    skill_bar_divs[skill.category][skill.skill_id].children[0].children[1].style.width = `${100*skill.getCurrentXP()/skill.getXPToNextLvl()}%`;
    //skill_bar_current

    if(get_unlocked_skill_rewards(skill.skill_id)) {
        set_HTML(skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[4], `<br>${get_unlocked_skill_rewards(skill.skill_id)}`);
    }

    if(typeof get_next_skill_milestone(skill.skill_id) !== "undefined") {
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[5].innerText  = `lvl ${get_next_skill_milestone(skill.skill_id)}: ???`;
    } else {
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[5].innerText = "";
    }

    if(typeof skill.get_effect_description !== "undefined") {
        skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[3].innerText = `${skill.get_effect_description()}`;
        //tooltip_effect
    }
    
    if(leveled_up) {
        sort_displayed_skills({sort_by: skill_sorting}); //in case of a name change on levelup
    }
}

function update_displayed_skill_level(skill) {
    if(!skill_bar_divs[skill.category]?.[skill.skill_id]) {
        return;
    }

    const skillXP = skill.getDefaultSkillXP();

    let html_content = `${skill.getName()} : level ${skillXP.current_level}/${skill.max_level}`;
    const bonus = character.getBonusSkillLevels()[skill.skill_id];
    if(bonus != 0) {
        html_content += ` <b>[${bonus>0?"+":""}${bonus}]</b>`;
    }

    set_HTML(skill_bar_divs[skill.category][skill.skill_id].children[0].children[0].children[0], html_content);
}

function update_displayed_skill_description(skill) {
    if(!skill_bar_divs[skill.category][skill.skill_id]) {
        return;
    }
    skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[3].innerText = `${skill.get_effect_description()}`;
}

function update_displayed_skill_xp_gain(skill) {
    if(!skill_bar_divs[skill.category] || !skill_bar_divs[skill.category][skill.skill_id]){
        return;
    }
    const xp_gain = Math.round(100*skill.get_parent_xp_multiplier()*character.getSkillXPGain(skill.skill_id))/100 ?? 1;
    let html_content = `XP gain: x${xp_gain}<br>`;
    if(skill.can_level) {
        html_content += `<span>XP cost scaling: x${skill.xp_scaling}</span>`
    } else {
        html_content += "<br>This skill cannot receive xp and levels can only be gained from temporary sources."
    }
    set_HTML(skill_bar_divs[skill.category][skill.skill_id].children[0].children[2].children[1], html_content);
}

function update_all_displayed_skills_xp_gain(){
    Object.keys(skill_bar_divs).forEach(category => {
        Object.keys(skill_bar_divs[category]).forEach(skill_id => {
            update_displayed_skill_xp_gain(skills[skill_id]);
        });
    });
}

function sort_displayed_skills({sort_by="name", change_direction=false}) {
    if(change_direction){
        if(sort_by && sort_by === skill_sorting) {
            if(skill_sorting_direction === "asc") {
                skill_sorting_direction = "desc";
            } else {
                skill_sorting_direction = "asc";
            }
        } else {
            if(sort_by === "level") {
                skill_sorting_direction = "desc";
            } else {
                skill_sorting_direction = "asc";
            }
        }
    }

    skill_sorting = sort_by;

    let plus = skill_sorting_direction=="asc"?1:-1;
    let minus = skill_sorting_direction==="asc"?-1:1;
    for(let i = 0; i < skill_list.children.length; i++) {
        
        [...skill_list.children[i].querySelector("[data-skill_category_skills]").children].sort((a,b) => {
            let elem_a;
            let elem_b;
            if (sort_by === "level") {
                skill_sorting = sort_by;
                elem_a = skills[a.getAttribute("data-skill")].getCurrentLvl();
                elem_b = skills[b.getAttribute("data-skill")].getCurrentLvl();
            } else if (sort_by === "progress") {
                if (isNaN(skills[a.getAttribute("data-skill")].getCurrentXP())) return 1;
                if (isNaN(skills[b.getAttribute("data-skill")].getCurrentXP())) return -1;

                elem_a = -skills[a.getAttribute("data-skill")].getCurrentXP() / skills[a.getAttribute("data-skill")].getXPToNextLvl();
                elem_b = -skills[b.getAttribute("data-skill")].getCurrentXP() / skills[b.getAttribute("data-skill")].getXPToNextLvl();
            } else {
                elem_a = skills[a.getAttribute("data-skill")].getName();
                elem_b = skills[b.getAttribute("data-skill")].getName();
                skill_sorting = "name";
            }
    
            if(elem_a > elem_b) {
                return plus;
            } else {
                return minus;
            }
    
    
        }).forEach(node=>skill_list.children[i].querySelector("[data-skill_category_skills").appendChild(node));
    }
}

/**
 * sorts displayed skill categories alphabeticaly
 */
function sort_displayed_skill_categories() {
    [...skill_list.children].sort((a, b) => {

        let pos_a = skill_category_order.indexOf(a.dataset.skill_category);
        let pos_b = skill_category_order.indexOf(b.dataset.skill_category);

        if (pos_a == -1 || pos_b == -1) {
            //if it doesn't have a specific position assigned, place it alphabetically
            return a.dataset.skill_category > b.dataset.skill_category ? 1 : -1;
        }
        else {
            return pos_a > pos_b ? 1 : -1;
        }
    }).forEach(node=>skill_list.appendChild(node));
}

function update_skill_category_order() {
    skill_category_order.length = 0;
    [...skill_list.children].forEach((elem, idx) => {
        skill_category_order[idx] = elem.dataset.skill_category;
    });
}

/**
 * @description updates the list of stances, 
 */
function update_displayed_stance_list(current_stance) {
    clear_HTML_content(stance_list);

    Object.keys(stance_bar_divs).forEach(bar => {
        delete stance_bar_divs[bar];
    })

    set_HTML(stance_list, 
        `<tr class="stance_list_entry stance_list_header">
            <th class="stance_list_header stance_list_header_fav">Fav</th>
            <th class="stance_list_header stance_list_header_select">Select</th>
            <th class="stance_list_header stance_list_header_name">Name</th>
        </tr>`
    ); //why is this not in .html file...?

    Object.keys(stances).forEach(stance => {
        if(stances[stance].isUnlocked()) {
            stance_bar_divs[stance] = document.createElement("tr");
            stance_bar_divs[stance].classList.add("stance_list_entry");
            stance_bar_divs[stance].dataset.stance = stance;
            //a weapon stance without its weapon is greyed out (its tooltip says which weapon); selecting it is refused in change_stance()
            if(!is_stance_usable(stances[stance])) {
                stance_bar_divs[stance].classList.add("stance_unavailable");
            }

            const fav_selection = `<td class="stances_button stances_button_checkbox"><input type="checkbox" id="stances_fav_${stance}" name="stance_fav_selection" onclick="fav_stance('${stance}')"></td>`;
            const stance_selection = `<td class="stances_button stances_button_radio"><input type="radio" id="stances_select_${stance}" name="stance_list_selection" onclick="select_stance('${stance}')"></td>`;
            const stance_info = 
                `<td class="stances_name"><label for="stances_select_${stance}">${stances[stance].name}</td>`

            set_HTML(stance_bar_divs[stance], fav_selection + stance_selection + stance_info);
            
            const stance_tooltip_row = document.createElement("td");
            
            stance_tooltip_row.appendChild(create_stance_tooltip(stances[stance]));
            stance_bar_divs[stance].appendChild(stance_tooltip_row);
            stance_list.append(stance_bar_divs[stance]);
        }
    });

    //different stamina cost: cheaper first; same stamina cost: sort alphabetically
    [...stance_list.children].sort((a,b)=>{
        const stance_a = stances[a.getAttribute("data-stance")];
        const stance_b = stances[b.getAttribute("data-stance")];
        if(!stance_b) {
            return 1;
        } else if(!stance_a) {
            return -1;
        }

        if(!stance_a || !stance_b || !stance_a.isUnlocked() || !stance_b.isUnlocked()) {
            console.error(`No such stance as either '${stance_a}' or '${stance_b}', or at least one of them is not yet unlocked!`);
        }
        
        if(stance_a.stamina_cost < stance_b.stamina_cost) {
            return -1;
        } else if(stance_a.stamina_cost > stance_b.stamina_cost) {
            return 1;
        } else {
            if(stance_a.name > stance_b.name) {
                return 1;
            } else {
                return -1;
            }
        }
    }).forEach(node=>stance_list.appendChild(node));

    update_displayed_stance(current_stance);
    update_displayed_faved_stances(stances);
}

function create_stance_tooltip(stance) {
    const tooltip_div = document.createElement("div");
    tooltip_div.classList.add("stance_tooltip");
    let html_content = 
        `<div>${stance.name}</div><br>
        <div>${stance.getDescription()}</div><br>
        ${stance.required_weapons.length ? `<div class="${is_stance_usable(stance) ? "" : "stance_weapon_missing"}">Needs ${format_required_weapons(stance)}</div>` : ""}
        <div>Stamina cost: ${stance.stamina_cost}</div>
        <div class='stance_tooltip_stats'>${create_stance_tooltip_stats(stance)}</div`;

    let target_count = stance.target_count;
    if(target_count > 1 && stance.related_skill) {
        target_count = target_count + Math.round(target_count * character.getTotalSkillLevel(stance.related_skill)/skills[stance.related_skill].max_level);
    }

    if(target_count > 1) {
        html_content += `
            <br><div class='stance_tooltip_hitcount'>${stance.randomize_target_count?"Randomly hits up to":"Hits up to"} ${target_count} enemies</div>`;
    }

    insert_HTML(tooltip_div, html_content);
    return tooltip_div;
}

function create_stance_tooltip_stats(stance) {
    let desc = "";
    const stats = stance.getStats()
    Object.keys(stats).forEach(stat => {
        desc += `<br>x${Math.round(100*stats[stat])/100} ${stat_names[stat]}`;
    });

    return desc;
}

function update_stance_tooltip(stance) {
    set_HTML(stance_bar_divs[stance.id].querySelector(".stance_tooltip_stats"),  create_stance_tooltip_stats(stance));

    let target_count = stance.target_count;
    if(target_count > 1){
        if(stance.related_skill) {
            target_count = target_count + Math.round(target_count * character.getTotalSkillLevel(stance.related_skill)/skills[stance.related_skill].max_level);
        }
        set_HTML(stance_bar_divs[stance.id].querySelector(".stance_tooltip_hitcount"), `${stance.randomize_target_count?"Randomly hits up to":"Hits up to"} ${target_count} enemies</div>`);
    } 
}

/**
 * 
 * @param {Object} stance current stance 
 */
function update_displayed_stance(stance) {
    const stance_div = document.getElementById("character_stance_div");
    
    stance_bar_divs[stance.id].children[1].children[0].checked = true;

    if(!stance_div) {
        return;
    }

    stance_div.children[0].innerText = stance.name;

    const selection = document.getElementById("character_stance_selection");

    if(selection.children) {
        if(selection.querySelector(`[data-stance='${stance.id}']`)) {
            selection.querySelector(`[data-stance='${stance.id}']`).children[0].checked = true;
        } else if(!faved_stances[stance.id] && selection.querySelector('[data-stance] :checked')) {
            selection.querySelector('[data-stance] :checked').checked = false;
        }
    }
}

function update_displayed_faved_stances() {    
    const list = document.getElementById("character_stance_selection");
    
    let html_content = "";
    Object.keys(faved_stances).forEach(stance => {
        stance_bar_divs[stance].children[0].children[0].checked = true;

        html_content += `<div data-stance="${stance}"><input type="radio" id="stances_quick_select_${stance}" name="stance_quick_selection" onclick="select_stance('${stance}')">
            <label for="stances_quick_select_${stance}">${stances[stance].name}</div>`;
    });


    if(list) {
        set_HTML(list, html_content);

        //different stamina cost: cheaper first; same stamina cost: sort alphabetically
        [...list.children].sort((a,b)=>{
            const stance_a = stances[a.getAttribute("data-stance")];
            const stance_b = stances[b.getAttribute("data-stance")];

            if(!stance_a || !stance_b) {
                console.error(`No such stance as either '${stance_a}' or '${stance_b}'!`);
            }
            
            if(stance_a.stamina_cost < stance_b.stamina_cost) {
                return -1;
            } else if(stance_a.stamina_cost > stance_b.stamina_cost) {
                return 1;
            } else {
                if(stance_a.name > stance_b.name) {
                    return 1;
                } else {
                    return -1;
                }
            }
        }).forEach(node=>list.appendChild(node));

        //mark selected stance as checked in quick selection
        if(list.children && list.querySelector(`[data-stance='${selected_stance}']`)) {
            list.querySelector(`[data-stance='${selected_stance}']`).children[0].checked = true;
        }
    }
}

/**
 * creates a new bestiary entry;
 * called when a new enemy is killed (or, you know, loading a save)
 * @param {String} enemy_name 
 */
function create_new_bestiary_entry(enemy_name) {
    const enemy = enemy_templates[enemy_name];

    //a creature met for the first time replaces its "???" entry
    bestiary_unknown_divs[enemy_name]?.remove();
    delete bestiary_unknown_divs[enemy_name];

    bestiary_entry_divs[enemy_name] = create_bestiary_entry_content(enemy_name);

    bestiary_entry_divs[enemy_name].setAttribute("data-bestiary_rank", enemy.rank);
    bestiary_entry_divs[enemy_name].setAttribute("data-enemy_id", enemy_name);
    bestiary_entry_divs[enemy_name].setAttribute("data-knowledge", get_knowledge_level(enemy_name));
    bestiary_entry_divs[enemy_name].classList.add("bestiary_entry_div");
    bestiary_list.appendChild(bestiary_entry_divs[enemy_name]);

    refresh_bestiary_layout();
}

/**
 * sorts the bestiary by rank (class and sub-tier), then name, with the "???" entries after the known ones of their rank, puts a header
 * before each class and the counts per family on top (docs/bestiary.md)
 */
function refresh_bestiary_layout() {
    [...bestiary_list.querySelectorAll(".bestiary_class_header, .bestiary_family_summary")].forEach(header => header.remove());
    [...bestiary_list.children].sort((a,b)=> {
        const rank_a = parseInt(a.getAttribute("data-bestiary_rank"));
        const rank_b = parseInt(b.getAttribute("data-bestiary_rank"));
        if(rank_a != rank_b) {
            return rank_a - rank_b;
        }
        const unknown_a = a.classList.contains("bestiary_unknown_entry");
        const unknown_b = b.classList.contains("bestiary_unknown_entry");
        if(unknown_a !== unknown_b) {
            return unknown_a ? 1 : -1;
        }
        return a.querySelector(".bestiary_entry_name").innerText
            .localeCompare(b.querySelector(".bestiary_entry_name").innerText);
    }).forEach(node=>bestiary_list.appendChild(node));
    add_bestiary_class_headers();
    add_bestiary_family_summary();
}

/**
 * @returns {Object} class index: number of bestiary enemies of that class (docs/bestiary.md)
 */
function get_bestiary_class_totals() {
    const totals = {};
    Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary).forEach(enemy => {
        const index = get_monster_class(enemy.rank).index;
        totals[index] = (totals[index] || 0) + 1;
    });
    return totals;
}

/**
 * puts a header before the first entry of each class in the bestiary: "C — 7 of 12 known, 2 mastered"
 */
function add_bestiary_class_headers() {
    const totals = get_bestiary_class_totals();
    const entries = [...bestiary_list.querySelectorAll(".bestiary_entry_div")];
    const known = {};
    const mastered = {};
    entries.filter(entry => !entry.classList.contains("bestiary_unknown_entry")).forEach(entry => {
        const index = get_monster_class(parseInt(entry.getAttribute("data-bestiary_rank"))).index;
        known[index] = (known[index] || 0) + 1;
        if(parseInt(entry.getAttribute("data-knowledge")) === knowledge_levels.length - 1) {
            mastered[index] = (mastered[index] || 0) + 1;
        }
    });
    let last_index = -1;
    entries.forEach(entry => {
        const index = get_monster_class(parseInt(entry.getAttribute("data-bestiary_rank"))).index;
        if(index !== last_index) {
            const header = document.createElement("div");
            header.classList.add("bestiary_class_header");
            set_HTML(header, `${get_class_badge_html({class_id: monster_classes[index].id})} Class ${monster_classes[index].id} — ${known[index] || 0} of ${totals[index] || known[index] || 0} known`
                             + (mastered[index] ? `, ${mastered[index]} mastered` : ""));
            bestiary_list.insertBefore(header, entry);
            last_index = index;
        }
    });
}

/**
 * puts the counts per family on top of the bestiary: the known kinds of each family, out of all of them
 */
function add_bestiary_family_summary() {
    const totals = {};
    const known = {};
    Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary && enemy_families[enemy.family]).forEach(enemy => {
        totals[enemy.family] = (totals[enemy.family] || 0) + 1;
        if(enemy_killcount[enemy.name]) {
            known[enemy.family] = (known[enemy.family] || 0) + 1;
        }
    });
    if(!Object.values(known).some(count => count > 0)) {
        return;
    }
    const summary = document.createElement("div");
    summary.classList.add("bestiary_family_summary");
    set_HTML(summary, "Families: " + Object.keys(enemy_families).filter(family_id => totals[family_id]).map(family_id =>
        `<span title="${enemy_families[family_id].description}${is_family_weakness_known(family_id) ? `. ${describe_weaknesses(family_weaknesses[family_id] || {})}` : ""}">`
        + `${enemy_families[family_id].name} ${known[family_id] || 0}/${totals[family_id]}</span>`).join(" · "));
    bestiary_list.insertBefore(summary, bestiary_list.firstChild);
}

/**
 * @returns {Set} ids of the locations the hero can go to from where they are: open (canBeStarted) and linked to the current location
 *                through open ones. Many zones and places are unlocked from the start behind a locked one (the Slums behind the Town
 *                outskirts), so being unlocked isn't enough. Before the game starts (no current location), every open location
 */
function get_reachable_location_ids() {
    const context = get_context();
    const reachable = new Set();
    if(!current_location) {
        Object.values(locations).forEach(location => {
            if(location.canBeStarted?.(context)) {
                reachable.add(location.id);
            }
        });
        return reachable;
    }
    const queue = [current_location];
    reachable.add(current_location.id);
    while(queue.length) {
        const location = queue.shift();
        const neighbours = [...(location.connected_locations || []).map(connection => connection.location), location.parent_location].filter(Boolean);
        neighbours.forEach(neighbour => {
            if(!reachable.has(neighbour.id) && neighbour.canBeStarted?.(context)) {
                reachable.add(neighbour.id);
                queue.push(neighbour);
            }
        });
    }
    return reachable;
}

/**
 * @param {String} enemy_id
 * @param {Set} [reachable] from get_reachable_location_ids(), when it's called for many creatures
 * @returns {Array} [{location, spawn, spawns, share}] the combat zones the hero can go to where it comes out: its spawn entries (or the
 *                  groups with it; spawn is the first) and the share of the zone's spawn weight they have
 */
function get_enemy_habitats(enemy_id, reachable = get_reachable_location_ids()) {
    const habitats = [];
    Object.values(locations).forEach(location => {
        if(!location.tags?.combat_zone || !reachable.has(location.id)) {
            return;
        }
        //all its entries there: a creature can have several (B4: the kelpie in the rain or at night, the snow leopard more in winter)
        const spawns = (location.enemy_spawns || []).filter(entry => entry.enemy === enemy_id);
        const groups = (location.enemy_groups_list || []).filter(entry => entry.enemies.includes(enemy_id));
        if(!spawns.length && !groups.length) {
            return;
        }
        const own = spawns.length ? spawns : groups;
        const entries = spawns.length ? location.enemy_spawns : location.enemy_groups_list;
        const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
        const weight = own.reduce((sum, entry) => sum + entry.weight, 0);
        habitats.push({location, spawn: own[0], spawns: own, share: total > 0 ? weight / total : 1});
    });
    return habitats;
}

/**
 * @param {Object} spawn an entry of a spawn table (CombatZone)
 * @returns {String} when it comes out, e.g. "under a full moon, at night" (its conditions_text if it has one); "" without conditions
 */
function describe_spawn_conditions(spawn) {
    const conditions = spawn?.conditions;
    if(!conditions || !Object.keys(conditions).length) {
        return "";
    }
    if(spawn.conditions_text) {
        return translate(spawn.conditions_text);
    }
    const list = (value) => [value].flat().map(entry => String(entry).toLowerCase()).join(" or ");
    const parts = [];
    if(conditions.moon_phase?.yes) {
        parts.push(`under a ${list(conditions.moon_phase.yes)} moon`);
    }
    if(conditions.moon_phase?.not) {
        parts.push(`except under a ${list(conditions.moon_phase.not)} moon`);
    }
    if(conditions.hours) {
        const {from, to} = conditions.hours;
        if(from === night_time.start && to === night_time.end) {
            parts.push("at night");
        } else if(from === night_time.end && to === night_time.start) {
            parts.push("by day");
        } else {
            parts.push(`from ${from}:00 to ${to}:00`);
        }
    }
    if(conditions.season?.yes) {
        parts.push(`in ${list(conditions.season.yes)}`);
    }
    if(conditions.season?.not) {
        parts.push(`except in ${list(conditions.season.not)}`);
    }
    if(conditions.day_of_week?.yes) {
        parts.push(`on ${[conditions.day_of_week.yes].flat().join(" or ")}`);
    }
    if(conditions.weather) {
        if(conditions.weather.raining === true) {
            parts.push("in the rain");
        } else if(conditions.weather.raining === false) {
            parts.push("when it's dry");
        }
        if(conditions.weather.rained_recently === true) {
            parts.push("after rain");
        }
        if(conditions.weather.ashfall === true) {
            parts.push("in ashfall");
        } else if(conditions.weather.ashfall === false) {
            parts.push("when no ash falls");
        }
        if(conditions.weather.gale === true) {
            parts.push("in gales");
        } else if(conditions.weather.gale === false) {
            parts.push("when the wind drops");
        }
        if(conditions.weather.sandstorm === true) {
            parts.push("in sandstorms");
        } else if(conditions.weather.sandstorm === false) {
            parts.push("when the air is still");
        }
        if(typeof conditions.weather.temperature?.min === "number") {
            parts.push(`above ${conditions.weather.temperature.min}°C`);
        }
        if(typeof conditions.weather.temperature?.max === "number") {
            parts.push(`below ${conditions.weather.temperature.max}°C`);
        }
    }
    if(conditions.stir === "stirring") {
        parts.push("when the deep stirs");
    } else if(conditions.stir === "still") {
        parts.push("when the deep is still");
    }
    if(conditions.world_events?.active) {
        parts.push(`during the ${[conditions.world_events.active].flat().map(event_id => translate(world_events[event_id]?.name || event_id).toLowerCase()).join(" or ")}`);
    }
    if(!parts.length) {
        parts.push("only at times");
    }
    return parts.join(", ");
}

/**
 * @param {Object} habitat from get_enemy_habitats()
 * @param {Boolean} with_details when it comes out and how rare it is (an observed creature)
 * @returns {String} e.g. "Gentle mountain slope (under a full moon, at night, rare)"
 */
function describe_habitat(habitat, with_details) {
    if(!with_details) {
        return habitat.location.name;
    }
    //several entries: "in the rain or at night"; an unconditional one next to conditional ones: "more in winter"
    const texts = (habitat.spawns || [habitat.spawn]).map(spawn => describe_spawn_conditions(spawn));
    const conditional = [...new Set(texts.filter(text => text))];
    const when = !conditional.length ? "" : (texts.every(text => text) ? conditional.join(" or ") : "more " + conditional.join(" or "));
    const details = [when, habitat.share <= 0.1 ? "rare" : ""].filter(text => text);
    return habitat.location.name + (details.length ? ` (${details.join(", ")})` : "");
}

/**
 * keeps a "???" entry in the bestiary for each creature that's never been killed and lives in a combat zone the hero can reach:
 * its class, family and where it lives (docs/bestiary.md, B2); called on startup and when a location is unlocked
 */
function update_bestiary_unknown_entries() {
    const reachable = get_reachable_location_ids();
    Object.values(enemy_templates).filter(enemy => enemy.add_to_bestiary).forEach(enemy => {
        const habitats = enemy_killcount[enemy.name] ? [] : get_enemy_habitats(enemy.name, reachable);
        if(!habitats.length) {
            bestiary_unknown_divs[enemy.name]?.remove();
            delete bestiary_unknown_divs[enemy.name];
            return;
        }
        const entry_div = bestiary_unknown_divs[enemy.name] || document.createElement("div");
        entry_div.classList.add("bestiary_entry_div", "bestiary_unknown_entry");
        entry_div.setAttribute("data-bestiary_rank", enemy.rank);
        entry_div.setAttribute("data-enemy_id", enemy.name);
        entry_div.replaceChildren();

        const name_div = document.createElement("div");
        name_div.classList.add("bestiary_entry_name");
        set_HTML(name_div, `${get_class_badge_html({class_id: get_monster_class(enemy.rank).id, label: get_monster_class_label(enemy.rank), title: get_monster_class_title(enemy.rank)})} ???`);
        const kill_counter = document.createElement("div");
        kill_counter.classList.add("bestiary_entry_kill_count");
        kill_counter.innerText = "0";

        const tooltip = document.createElement("div");
        tooltip.classList.add("bestiary_entry_tooltip");
        const family = enemy_families[enemy.family];
        const weakness_knowledge = get_weakness_knowledge(enemy.name);
        set_HTML(tooltip, `An unknown creature: you've never fought one.<br><br>Class: ${get_monster_class_label(enemy.rank)} (${monster_subtiers[get_monster_subtier(enemy.rank)].id} ${get_monster_class(enemy.rank).id})`
                          + (family ? `<br>Family: ${family.name}` : "")
                          + `<br>Lives in: ${habitats.map(habitat => describe_habitat(habitat, false)).join(", ")}`
                          + (weakness_knowledge.known ? `<br>${describe_weaknesses(weakness_knowledge.weaknesses)} (like others of its family)` : ""));
        //a read book tells when the rare ones come out, before the hero meets one (docs/bestiary.md, B6)
        if(enemy.book_note && is_book_read(enemy.book_note.book)) {
            const tooltip_book = document.createElement("div");
            tooltip_book.classList.add("bestiary_book_note");
            tooltip_book.innerText = `${enemy.book_note.book}: ${translate(enemy.book_note.text)}`;
            tooltip.appendChild(tooltip_book);
        }

        entry_div.append(name_div, kill_counter, tooltip);
        if(!bestiary_unknown_divs[enemy.name]) {
            bestiary_unknown_divs[enemy.name] = entry_div;
            bestiary_list.appendChild(entry_div);
        }
    });
    refresh_bestiary_layout();
}

/**
 * @param {Object} location a combat zone
 * @returns {String} html: the creatures known to live there (with when they come out, once observed), and how many are unknown
 */
function get_zone_creatures_html(location) {
    const ids = [...new Set([...(location.enemies_list || []), ...(location.enemy_groups_list || []).flatMap(group => group.enemies)])]
        .filter(enemy_id => enemy_templates[enemy_id]?.add_to_bestiary);
    if(!ids.length) {
        return "";
    }
    const known = ids.filter(enemy_id => enemy_killcount[enemy_id]).sort((a, b) => enemy_templates[a].rank - enemy_templates[b].rank);
    const unknown = ids.length - known.length;
    const reachable = get_reachable_location_ids();
    const lines = known.map(enemy_id => {
        const habitat = get_enemy_habitats(enemy_id, reachable).find(entry => entry.location === location);
        const details = habitat && is_known_at_least(enemy_id, "observed") ? describe_habitat(habitat, true).slice(location.name.length) : "";
        return `- ${get_enemy_name_html(enemy_templates[enemy_id])}${details}`;
    });
    if(unknown) {
        lines.push(`- ??? (${unknown} unknown creature${unknown > 1 ? "s" : ""})`);
    }
    return `Creatures:<br>${lines.join("<br>")}`;
}

/**
 * @param {String} enemy_name
 * @returns {String} html of the kill count in the bestiary list, with a mark per knowledge level past "encountered"
 */
function get_bestiary_kill_count_html(enemy_name) {
    const level = get_knowledge_level(enemy_name);
    const marks = level >= 2 ? `<span class="bestiary_knowledge_mark bestiary_knowledge_${knowledge_levels[level].id}" title="${knowledge_levels[level].name}: ${knowledge_levels[level].description}">${"◆".repeat(level - 1)}</span> ` : "";
    return `${marks}${enemy_killcount[enemy_name]}`;
}

function create_bestiary_entry_content(enemy_name) {
    const entry_div = document.createElement("div");

    const name_div = document.createElement("div");
    set_HTML(name_div, get_enemy_name_html(enemy_templates[enemy_name]));
    name_div.classList.add("bestiary_entry_name");
    const kill_counter = document.createElement("div");
    set_HTML(kill_counter, get_bestiary_kill_count_html(enemy_name));
    kill_counter.classList.add("bestiary_entry_kill_count");
    
    entry_div.appendChild(name_div);
    entry_div.appendChild(kill_counter);
    entry_div.appendChild(create_bestiary_entry_tooltip(enemy_name));
    return entry_div;
}

function create_bestiary_entry_tooltip(enemy_name) {
    const enemy = enemy_templates[enemy_name];
    const bestiary_tooltip = document.createElement("div");
    bestiary_tooltip.classList.add("bestiary_entry_tooltip");

    const tooltip_xp = document.createElement("div"); //base xp enemy gives
    const pressure = get_enemy_soul_pressure(enemy.rank);
    const family = enemy_families[enemy.family];
    insert_HTML(tooltip_xp, `<br>Class: ${get_monster_class_label(enemy.rank)} (${monster_subtiers[get_monster_subtier(enemy.rank)].id} ${get_monster_class(enemy.rank).id})` 
                            + (pressure > 0 ? ` (${pressure} above what your soul withstands: stronger than listed)` : "")
                            + (family ? `<br><span title="${family.description}">Family: ${family.name}</span>` : "")
                            + `<br>Base xp value: ${enemy.xp_value} <br><br>`);
    const tooltip_desc = document.createElement("div"); //enemy description
    tooltip_desc.innerText = enemy.description;

    //what the hero knows of it (bestiary_knowledge.js): its level, the next one, its habits, traits and where it lives
    const knowledge = get_knowledge_level(enemy_name);
    const is_observed = is_known_at_least(enemy_name, "observed");
    const next_knowledge = get_next_knowledge_level(enemy_name);
    const tooltip_knowledge = document.createElement("div");
    tooltip_knowledge.classList.add("bestiary_knowledge_note");
    insert_HTML(tooltip_knowledge, `<br>Knowledge: ${knowledge_levels[knowledge].name} (${knowledge_levels[knowledge].description})`
                                   + (next_knowledge ? `<br>${next_knowledge.level.name} in ${next_knowledge.kills_left} more kill${next_knowledge.kills_left > 1 ? "s" : ""}` : ""));
    const tooltip_habits = document.createElement("div");
    if(is_observed && enemy.habits) {
        tooltip_habits.classList.add("bestiary_habits_note");
        tooltip_habits.innerText = enemy.habits;
    }
    const tooltip_traits = document.createElement("div");
    if(enemy.traits?.length) {
        tooltip_traits.classList.add("bestiary_traits");
        if(is_observed) {
            //a trait with conditions (trait_conditions, B4) says when it has it, e.g. "Enrages (in autumn)"
            const when = (trait_id) => enemy.trait_conditions?.[trait_id] ? ` (${describe_spawn_conditions({conditions: enemy.trait_conditions[trait_id]})})` : "";
            insert_HTML(tooltip_traits, "<br>Traits:<br>" + enemy.traits.map(trait_id => `- ${enemy_traits[trait_id].name}${when(trait_id)}: ${enemy_traits[trait_id].description}`).join("<br>"));
        } else {
            insert_HTML(tooltip_traits, "<br>Traits: " + enemy.traits.map(trait_id => enemy_traits[trait_id].name).join(", ")
                                        + ` <span class="bestiary_hint">(observe it to learn more)</span>`);
        }
    }
    //weaknesses (enemy_weaknesses.js, B7): from mastering it, or another of its family when it doesn't differ from them
    const weakness_knowledge = get_weakness_knowledge(enemy_name);
    const tooltip_weaknesses = document.createElement("div");
    tooltip_weaknesses.classList.add("bestiary_weaknesses");
    if(weakness_knowledge.known) {
        insert_HTML(tooltip_weaknesses, `<br>${describe_weaknesses(weakness_knowledge.weaknesses)}`
                                        + (weakness_knowledge.differs ? ` <span class="bestiary_hint">(unlike others of its family)</span>` : ""));
    } else if(weakness_knowledge.family_known) {
        insert_HTML(tooltip_weaknesses, `<br><span class="bestiary_hint">Its weaknesses aren't those of its family: master it to learn them</span>`);
    } else if(is_observed && family) {
        insert_HTML(tooltip_weaknesses, `<br><span class="bestiary_hint">Weaknesses: master it, or another ${family.name.toLowerCase()}, to learn them</span>`);
    }
    const habitats = get_enemy_habitats(enemy_name);
    const tooltip_habitat = document.createElement("div");
    if(habitats.length) {
        tooltip_habitat.innerText = "Lives in: " + habitats.map(habitat => describe_habitat(habitat, is_observed)).join(", ");
    }

    const tooltip_tags = document.createElement("div"); //enemy description

    Object.keys(enemy.tags).forEach(tag => {
        tooltip_tags.innerText += `[${tag}] `
    });

    insert_HTML(tooltip_tags, "<br><br>");

    const tooltip_stats = document.createElement("div"); //base enemy stats
    insert_HTML(tooltip_stats, "Stats: <br>");

    const stat_line_0 = document.createElement("div");
    stat_line_0.classList.add("grid_container");
    stat_line_0.append(create_bestiary_stat_entry(enemy, "Health"), create_bestiary_stat_entry(enemy, "Defense"));

    const stat_line_2 = document.createElement("div");
    stat_line_2.classList.add("grid_container");
    stat_line_2.append(create_bestiary_stat_entry(enemy, "Attack power"), create_bestiary_stat_entry(enemy, "Attack speed"));

    const stat_line_4 = document.createElement("div");
    stat_line_4.classList.add("grid_container");
    stat_line_4.append(create_bestiary_stat_entry(enemy, "AP"), create_bestiary_stat_entry(enemy, "EP"));

    //magic (docs/magic.md, M4): its magic resistance, and the kind of its blows
    const stat_line_6 = document.createElement("div");
    stat_line_6.classList.add("grid_container");
    stat_line_6.append(create_bestiary_stat_entry(enemy, "Magic resistance"), create_bestiary_stat_entry(enemy, "Blows"));
    
    tooltip_stats.appendChild(stat_line_0);
    tooltip_stats.appendChild(stat_line_2);
    tooltip_stats.appendChild(stat_line_4);
    tooltip_stats.appendChild(stat_line_6);
    if(!enemy.has_own_magic_resistance) {
        const default_note = document.createElement("div");
        default_note.classList.add("bestiary_magic_note");
        default_note.innerText = `(its magic resistance is ${Math.round(100*config.enemy_magic_resistance_share)}% of its defense)`;
        tooltip_stats.appendChild(default_note);
    }
    if(enemy.attack_damage_type === "magic") {
        const caster_note = document.createElement("div");
        caster_note.classList.add("bestiary_magic_note");
        caster_note.innerText = "Its blows are magic: your magic resistance stops them, not your defense";
        tooltip_stats.appendChild(caster_note);
    }

    const tooltip_drops = document.createElement("div"); //enemy drops
    tooltip_drops.classList.add("loot_slots_div");
    if(enemy.loot_list.length > 0) {
        tooltip_drops.appendChild(create_bestiary_loot_line());
    }

    for(let i = 0; i < enemy.loot_list.length; i++) {
        tooltip_drops.appendChild(create_bestiary_loot_line(enemy, enemy.loot_list[i]));
    }
    
    bestiary_tooltip.appendChild(tooltip_desc);

    //what the hero remembers of the fight from a past life (e.g. the first weaver's second phase)
    if(enemy.memory_note && regression_state.memories?.[enemy.memory_note.memory]) {
        const tooltip_memory = document.createElement("div");
        tooltip_memory.classList.add("bestiary_memory_note");
        tooltip_memory.innerText = translate(enemy.memory_note.text);
        bestiary_tooltip.appendChild(tooltip_memory);
    }
    //what a book says about it (the guardians, "Hunter's notes on guardians")
    if(enemy.book_note && is_book_read(enemy.book_note.book)) {
        const tooltip_book = document.createElement("div");
        tooltip_book.classList.add("bestiary_book_note");
        tooltip_book.innerText = `${enemy.book_note.book}: ${translate(enemy.book_note.text)}`;
        bestiary_tooltip.appendChild(tooltip_book);
    }

    bestiary_tooltip.appendChild(tooltip_habits);
    bestiary_tooltip.appendChild(tooltip_knowledge);
    bestiary_tooltip.appendChild(tooltip_traits);
    bestiary_tooltip.appendChild(tooltip_weaknesses);
    bestiary_tooltip.appendChild(tooltip_habitat);
    bestiary_tooltip.appendChild(tooltip_xp);
    bestiary_tooltip.appendChild(tooltip_tags);
    bestiary_tooltip.appendChild(tooltip_stats);
    bestiary_tooltip.appendChild(tooltip_drops);

    return bestiary_tooltip;
}

function update_bestiary_entry_tooltip(enemy_name) {
    const tooltip = bestiary_entry_divs[enemy_name].querySelector(".bestiary_entry_tooltip");
    tooltip.replaceWith(create_bestiary_entry_tooltip(enemy_name));
}


/**
 * updates the entire bestiary entry of an enemy
 * @param {String} enemy_name 
 */
function update_bestiary_entry(enemy_name) {
    set_HTML(bestiary_entry_divs[enemy_name], create_bestiary_entry_content(enemy_name));
}

/**
 * @param {String} enemy_name 
 */
function update_bestiary_entry_killcount(enemy_name) {
    const entry = bestiary_entry_divs[enemy_name];
    set_HTML(entry.children[1], get_bestiary_kill_count_html(enemy_name));
    //the next knowledge level shows more of it (its habits, its traits explained, when it comes out) and counts in the headers
    const knowledge = get_knowledge_level(enemy_name);
    if(parseInt(entry.getAttribute("data-knowledge")) !== knowledge) {
        entry.setAttribute("data-knowledge", knowledge);
        update_bestiary_entry_tooltip(enemy_name);
        //mastering it teaches the weaknesses of its family (B7): the others of the family show them too
        if(knowledge === knowledge_levels.length - 1) {
            const family_id = enemy_templates[enemy_name]?.family;
            Object.keys(bestiary_entry_divs).filter(other => other !== enemy_name && enemy_templates[other]?.family === family_id).forEach(other => update_bestiary_entry_tooltip(other));
            update_bestiary_unknown_entries();
        }
        refresh_bestiary_layout();
    } else if(get_next_knowledge_level(enemy_name)) {
        //the kills left to the next level
        update_bestiary_entry_tooltip(enemy_name);
    }
}

/**
 * redraws the name of a bestiary entry, if there's one: its class badge, and the mark of the nemesis
 * @param {String} enemy_name 
 */
function update_bestiary_entry_name(enemy_name) {
    const name_div = bestiary_entry_divs[enemy_name]?.querySelector(".bestiary_entry_name");
    if(name_div && enemy_templates[enemy_name]) {
        set_HTML(name_div, get_enemy_name_html(enemy_templates[enemy_name]));
    }
}

function create_bestiary_loot_line(enemy, loot) {
    const loot_line = document.createElement("div");
    const loot_name = document.createElement("div");
    const loot_chance = document.createElement("div");
    const loot_chance_base = document.createElement("div");
    const loot_chance_current = document.createElement("div");

    loot_line.classList.add("loot_slot_div");
    loot_name.classList.add("loot_name");
    loot_chance.classList.add("loot_chance");
    loot_chance_base.classList.add("loot_chance_base");
    loot_chance_current.classList.add("loot_chance_current");

    if(enemy) {
        //create based on data passed
        loot_name.innerText = `${obscure_name(loot.item_name)}`;
        loot_chance_base.innerText = `[${loot.chance*100}%]`;
        loot_chance_current.innerText = `${Math.round(10000*loot.chance*enemy.get_droprate_modifier())/100}%`;
        loot_chance.append(loot_chance_current, loot_chance_base);
        loot_line.append(loot_name, loot_chance);
    } else {
        //create a header line
        loot_name.innerText = `Item name`;
        loot_chance_base.innerText = `base %`;
        loot_chance_current.innerText = `current %`;
        loot_chance.append(loot_chance_current, loot_chance_base);
        loot_line.append(loot_name, loot_chance);
    }

    return loot_line;
}

function create_bestiary_stat_entry(enemy, stat_name) {
    const stat_entry = document.createElement("div");
    const stat_name_div = document.createElement("div");
    const stat_value_div = document.createElement("div");

    stat_entry.classList.add("stat_slot_div");
    stat_name_div.classList.add("stat_name");
    stat_value_div.classList.add("stat_value");


    switch(stat_name) {
        case "Health": 
            stat_name_div.innerText = "Health:";
            stat_value_div.innerText = `${enemy.stats.health}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "Defense":
            stat_name_div.innerText = `Defense:`;
            stat_value_div.innerText = `${enemy.stats.defense}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "Attack power":
            stat_name_div.innerText = "Attack power:";
            stat_value_div.innerText = `${enemy.stats.attack}`;
            if(enemy.stats.attack_count > 1) {
                stat_value_div.innerText += `x${enemy.stats.attack_count}`;
            }
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "Magic resistance":
            stat_name_div.innerText = "Magic res.:";
            stat_value_div.innerText = `${enemy.stats.magic_resistance}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "Blows":
            stat_name_div.innerText = "Blows:";
            stat_value_div.innerText = enemy.attack_damage_type === "magic" ? "magic ✦" : "physical";
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "Attack speed":
            stat_name_div.innerText = `Attack speed:`;
            stat_value_div.innerText = `${enemy.stats.attack_speed}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "AP":
            stat_name_div.innerText = "AP:";
            stat_value_div.innerText = `${Math.round(enemy.stats.dexterity * Math.sqrt(enemy.stats.intuition || 1))}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
        case "EP":
            stat_name_div.innerText = "EP:";
            stat_value_div.innerText = `${Math.round(enemy.stats.agility * Math.sqrt(enemy.stats.intuition || 1))}`;
            stat_entry.append(stat_name_div, stat_value_div);
        break;
    }

    return stat_entry;
}

function clear_bestiary() {
    Object.keys(bestiary_entry_divs).forEach((enemy) => {
        delete bestiary_entry_divs[enemy];
    });
    Object.keys(bestiary_unknown_divs).forEach((enemy) => {
        delete bestiary_unknown_divs[enemy];
    });
}

/**
 * creates a new booklist entry;
 * called when a new enemy is killed (or, you know, loading a save)
 * @param {String} enemy_name 
 */
function create_new_booklist_entry(book_name) {
    booklist_entry_divs[book_name] = document.createElement("div");
    
    let book = item_templates[book_name];

    let name_div = document.createElement("div");
    name_div.innerText = book_name;
    name_div.classList.add("anthology_entry_name");

    let tooltip = create_item_tooltip(book);//document.createElement("div");
    tooltip.classList.add("anthology_entry_tooltip")
    //tooltip.appendChild(create_item_tooltip(book));

    booklist_entry_divs[book_name].appendChild(name_div);
    booklist_entry_divs[book_name].appendChild(tooltip);
    booklist_entry_divs[book_name].setAttribute("data-book", book_name);
    booklist_entry_divs[book_name].classList.add("anthology_entry_div");

    booklist_list.appendChild(booklist_entry_divs[book_name]);

    //sorts by title
    [...booklist_list.children].sort((a, b) =>
                                    a.getAttribute("data-book")
                                        .localeCompare(b.getAttribute("data-book")))
                                .forEach(node=>booklist_list.appendChild(node));
}

/**
 * updates the anthology entry of a book (style and tooltip);
 * @param {String} book_name 
 */
function update_booklist_entry(book_name, read) {
    if(!booklist_entry_divs[book_name]) {
        create_new_booklist_entry(book_name);
    }

    set_HTML(booklist_entry_divs[book_name].children[1], create_item_tooltip_content({item: item_templates[book_name]}));
    booklist_entry_divs[book_name].style.display = read ? "flex" : "none";
}

function clear_booklist() {
    Object.keys(booklist_entry_divs).forEach((book) => {
        delete booklist_entry_divs[book];
    });
}

function clear_skill_list(){
    clear_HTML_content(skill_list);
    //remove skill bars from display
}

/**
 * Adds quest to display
 * @param {String} quest_id 
 * @returns 
 */
function add_quest_to_display(quest_id) {
    if(quest_entry_divs[quest_id]) {
        console.warn(`Tried to add quest "${quest_id}" to display, but it's already there!`);
        return;
    } else if(quests[quest_id].is_hidden) {
        //do not display hidden quests (that's the whole point)
        console.warn(`Tried to add quest "${quest_id}" to display, but it's a hidden quest!`);
        return;
    }

    const quest = quests[quest_id];

    const quest_div = create_displayed_quest_content(quest_id);
    quest_entry_divs[quest_id] = quest_div;
    quest_list.appendChild(quest_div);

    if(quest.isFinished()) {
        quest_div.classList.add("quest_finished");
    }

    sort_displayed_quests();
}

/**
 * updates name, description and task list
 * @param {*} quest_id
 * @returns 
 */
function update_displayed_quest(quest_id) {
    
    if(quests[quest_id].is_hidden) {
        console.warn(`Tried to update display of quest "${quest_id}", but it's a hidden quest!`);
        console.trace()
        return;
    } else if(!quest_entry_divs[quest_id]) {
        console.warn(`Tried to update display of quest "${quest_id}", but it's not in display!`);
        return;
    }

    const quest = quests[quest_id];

    const quest_div = document.querySelector(`[data-quest_id="${quest_id}"]`);
    const quest_name_div = quest_div.querySelector(".quest_name_div");
    quest_name_div.innerText = quest.getQuestName();

    const quest_description_div = quest_div.querySelector(".quest_description_div");
    quest_description_div.innerText = quest.getQuestDescription() ?? "";

    if(quest.isFinished()) {
        quest_div.classList.add("quest_finished");
    }
    
    update_displayed_quest_tasks(quest_id);

    sort_displayed_quests();
}

function sort_displayed_quests() {
        [...quest_list.children].sort((a,b) => {
            let quest_a = quests[a.getAttribute("data-quest_id")];
            let quest_b = quests[b.getAttribute("data-quest_id")];
            if(quest_a.isFinished() && !quest_b.isFinished()) {
                return 1;
            } else if(!quest_a.isFinished() && quest_b.isFinished()) {
                return -1;
            } else {
                if(quest_a.display_priority !== quest_b.display_priority) {
                    return quest_a.display_priority - quest_b.display_priority;
                } else {
                    if(quest_a.getQuestName() > quest_b.getQuestName()) {
                        return 1;
                    } else {
                        return -1;
                    }
                }
            }
    
        }).forEach(node=>quest_list.appendChild(node));
    
}

/**
 * Creates and returns a quest div to be used by other functions
 * @param {String} quest_id 
 * @returns {HTMLDivElement}
 */
function create_displayed_quest_content(quest_id) {

    const quest = quests[quest_id];

    const quest_div = document.createElement("div");
    quest_div.dataset.quest_id = quest_id;
    const quest_description_div = document.createElement("div");
    const quest_name_div = document.createElement("div");
    quest_div.classList.add("quest_div");
    //add an icon to show whether finished or active
    //add a dropdown icon

    quest_name_div.innerText = quest.getQuestName();
    quest_name_div.classList.add("quest_name_div");

    quest_description_div.innerText = quest.getQuestDescription();
    quest_description_div.classList.add("quest_description_div");

    quest_div.appendChild(quest_name_div);
    quest_div.appendChild(quest_description_div);
    quest_div.appendChild(create_displayed_quest_tasks_content(quest_id));

    quest_div.addEventListener("click", (event) => {
        if(event.target.classList.contains("quest_name_div")) {
            quest_div.classList.toggle("quest_div_expanded");
        }
    });

    return quest_div;
}

function create_displayed_quest_tasks_content(quest_id) {
    const quest = quests[quest_id];
    const quest_tasks_div = document.createElement("div");
    quest_tasks_div.classList.add("quest_task_list_div");
    //put task description and tasks into it
    //set color based on completion status

    let unfinished_index = quest.quest_tasks.findIndex(x => !x.isFinished());
    unfinished_index = unfinished_index==-1?quest.quest_tasks.length:unfinished_index;

    for(let i = 0; i < unfinished_index; i++) {
        if(!quest.quest_tasks[i].is_hidden) {
            quest_tasks_div.appendChild(create_displayed_quest_task(quest_id, i));
        }
    }

    if(unfinished_index !== quest.quest_tasks.length) {
        //there should still be an unfinished task left, add it do display as well
        if(!quest.quest_tasks[unfinished_index].is_hidden) {
            quest_tasks_div.appendChild(create_displayed_quest_task(quest_id, unfinished_index));
        }
    }

    return quest_tasks_div;
}

function create_displayed_quest_task(quest_id, task_index) {
    const task = quests[quest_id].quest_tasks[task_index];
    const task_div = document.createElement("div");
    task_div.classList.add("quest_task_div");

    const task_status_icon_span = document.createElement("span");
    task_status_icon_span.classList.add("task_status_icon");
    let icon_html;
    if(task.isFinished()) {
        task_div.classList.add("task_finished");
        icon_html = '<i class="material-icons">check_box</i>';
    } else {
        icon_html = '<i class="material-icons">check_box_outline_blank</i>';
    }

    insert_HTML(task_status_icon_span, icon_html);

    const task_desc_div = document.createElement("div");
    task_desc_div.classList.add("task_description_div");
    task_desc_div.innerText = task.task_description;

    const task_conditions_div = document.createElement("div");

    /*
    task_group (any/all): {
        task_type (kill/kill_any/clear/something_else?): { <- quest_event_type
            task_target_id (some related id): { <- quest_event_target
                target: Number,
                current: Number,
                requirements: [], //additional triggers needed, like "weapon_unarmed"
    */
    //goes through the properties and sets up display
    let total_tasks = 0;
    Object.keys(task.task_condition).forEach(task_group => {
        if(Object.keys(task.task_condition[task_group]).length) {
            const task_condition_div = document.createElement("div");
            task_condition_div.classList.add("task_condition_div");
            task_condition_div.innerText += task_group + ":";
            Object.keys(task.task_condition[task_group]).forEach(task_type => {
                const task_type_div = document.createElement("div");
                task_type_div.classList.add("task_type_div");
                task_type_div.innerText += task_type_names[task_type] +":";
                Object.keys(task.task_condition[task_group][task_type]).forEach(task_target_id => {
                    const task_target_div = document.createElement("div");
                    task_target_div.classList.add("task_target_div");
                    task_target_div.innerText += task_target_id + ": " + task.task_condition[task_group][task_type][task_target_id].current +"/"+task.task_condition[task_group][task_type][task_target_id].target;
                    task_type_div.appendChild(task_target_div);
                    total_tasks++;
                });
                task_condition_div.appendChild(task_type_div);
            });

            task_conditions_div.appendChild(task_condition_div);
        }
    });
    
    if(total_tasks == 1) {
        //hides the "any"/"all" texts if there's only 1 task, as there's no point in displaying them in this specific case
        const divs = task_conditions_div.getElementsByClassName("task_condition_div");
        for(let i = 0; i < divs.length; i++) {
            divs.item(i).innerText = divs.item(i).innerText.replace("any:","").replace("all:","");
        }
    }

    task_div.appendChild(task_status_icon_span);
    task_div.appendChild(task_desc_div);
    task_div.appendChild(task_conditions_div);
    return task_div;
}

function update_displayed_quest_task(quest_id, task_index) {
    const quest = quests[quest_id];
    if(quest.quest_tasks[task_index].is_hidden || quest.is_hidden) {
        return;
    }

    const quest_div = document.querySelector(`[data-quest_id="${quest_id}"]`);
    const quest_task_list_div = quest_div.querySelector(".quest_task_list_div");
    const task_div = quest_task_list_div.children.item(task_index) || quest_task_list_div.children.item(task_index-1);

    task_div.replaceWith(create_displayed_quest_task(quest_id, task_index));
}

function update_displayed_quest_tasks(quest_id) {
    const quest_div = document.querySelector(`[data-quest_id="${quest_id}"]`);
    const tasks_div = quest_div.querySelector(".quest_task_list_div");
    tasks_div.replaceWith(create_displayed_quest_tasks_content(quest_id)); //replace task list
    tasks_div.remove();
    //might need to go deeper with tasks if their content becomes foldable
}

function change_completed_quest_visibility() {
    if(quest_hiding_button.checked) {
        document.documentElement.style.setProperty("--completed_quest_display", "none");
    } else {
        document.documentElement.style.setProperty("--completed_quest_display", "block");
    }
}

/**
 * refreshes the title shown next to hero's name and the list of titles to choose from (in bio tab)
 */
function update_displayed_character_title() {
    //the select itself is what's shown next to the name, so selected option is the displayed title
    const title_select = document.getElementById("character_title_select");

    clear_HTML_content(title_select);
    const none_option = document.createElement("option");
    none_option.value = "";
    none_option.textContent = "(no title)";
    title_select.appendChild(none_option);

    let available_count = 0;
    Object.keys(achievements).forEach(id => {
        if(!achievements[id].title || !achievements[id].isFinished()) {
            return;
        }
        const option = document.createElement("option");
        option.value = id;
        option.textContent = translate(achievements[id].title);
        title_select.appendChild(option);
        available_count++;
    });

    title_select.value = character.selected_title || "";
    title_select.style.display = available_count > 0 ? "" : "none";
}

/**
 * souls line under the purse; hidden until the hero has gathered any or has already regressed
 */
function update_displayed_souls() {
    const soul_div = document.getElementById("soul_div");
    const anchors = get_all_anchors();
    const is_known = regression_state.loop_count > 0 || regression_state.stored_souls > 0 || regression_state.loop_souls >= 1 
                    || wound_state.wounds > 0 || anchors.length > 0;
    soul_div.style.display = is_known ? "" : "none";
    //the inventory list below has a fixed height, so it gets shorter by as many lines as are shown here (20px each, plus padding and border)
    const challenges = get_active_challenges();
    const lingering = regression_state.lingering_souls;
    const life_omens = get_current_omens();
    const foreseen = get_foreseen_world_events();
    const nemesis = regression_state.nemesis;
    const resonance = regression_state.resonance;
    const line_count = 1 + (wound_state.wounds > 0 ? 1 : 0) + (anchors.length ? 1 : 0) + (challenges.length ? 1 : 0) + (lingering ? 1 : 0)
                        + (nemesis ? 1 : 0) + (resonance ? 1 : 0) + (life_omens.length ? 1 : 0) + (foreseen.length ? 1 : 0);
    document.documentElement.style.setProperty("--soul_div_height", is_known ? `${line_count * 20 + 5}px` : "0px");
    if(!is_known) {
        return;
    }

    if(!soul_div.children.length) {
        const soul_value = document.createElement("span");
        soul_value.id = "soul_value";
        const turn_button = document.createElement("span");
        turn_button.id = "turn_hourglass_button";
        turn_button.textContent = "Turn the hourglass";
        turn_button.addEventListener("click", () => window.turn_hourglass());

        const wound_value = document.createElement("div");
        wound_value.id = "wound_value";

        const anchor_line = document.createElement("div");
        anchor_line.id = "anchor_line";
        const anchor_value = document.createElement("span");
        anchor_value.id = "anchor_value";
        const anchor_release_button = document.createElement("span");
        anchor_release_button.id = "anchor_release_button";
        anchor_release_button.textContent = "Release";
        anchor_release_button.addEventListener("click", () => window.release_current_anchor());
        anchor_line.append(anchor_value, anchor_release_button);

        const challenge_line = document.createElement("div");
        challenge_line.id = "challenge_line";

        const lingering_line = document.createElement("div");
        lingering_line.id = "lingering_line";

        const nemesis_line = document.createElement("div");
        nemesis_line.id = "nemesis_line";

        const resonance_line = document.createElement("div");
        resonance_line.id = "resonance_line";

        const omen_line = document.createElement("div");
        omen_line.id = "omen_line";

        const world_event_line = document.createElement("div");
        world_event_line.id = "world_event_line";

        soul_div.append(soul_value, turn_button, wound_value, anchor_line, challenge_line, lingering_line, nemesis_line, resonance_line, omen_line, world_event_line);
    }

    const world_event_line = document.getElementById("world_event_line");
    world_event_line.style.display = foreseen.length ? "" : "none";
    if(foreseen.length) {
        const next = foreseen[0];
        const is_now = next.isInTime(get_world_minutes(current_game_time));
        world_event_line.textContent = is_now 
                                        ? `Now: ${translate(next.name)} in ${get_location_display_name(next.location_id)}, until ${format_short_world_date(next.getEndDate())}`
                                        : `Foreseen: ${translate(next.name)}, ${format_short_world_date(next.start)} in ${get_location_display_name(next.location_id)}`;
        world_event_line.classList.toggle("world_event_now", is_now);
        world_event_line.title = "What you remember of this world's days, from your past lives:\n"
                                + foreseen.map(event => `• ${translate(event.name)}: ${format_world_date(event.start)} to ${format_world_date(event.getEndDate())}, `
                                                      + `${get_location_display_name(event.location_id)}. ${translate(event.description)}${get_world_event_fate_text(event)}`).join("\n");
    }

    const omen_line = document.getElementById("omen_line");
    omen_line.style.display = life_omens.length ? "" : "none";
    if(life_omens.length) {
        const fulfilled = life_omens.filter(omen => omen.done).length;
        omen_line.textContent = `Omens: ${fulfilled}/${life_omens.length} fulfilled (souls x${format_multiplier(get_omen_soul_multiplier())} when this life ends)`;
        omen_line.title = (regression_state.is_in_limbo ? "Omens drawn for your next life:\n" : "Omens of this life, drawn by the hourglass:\n")
                        + life_omens.map(omen => `${omen.done ? "✓" : (omen.failed ? "✗" : "•")} ${get_omen_line_text(omen)}`).join("\n")
                        + "\nEach fulfilled omen makes all the souls of this life worth more when it ends";
    }

    const resonance_line = document.getElementById("resonance_line");
    resonance_line.style.display = resonance ? "" : "none";
    if(resonance) {
        resonance_line.textContent = `Resonance: life ${resonance.life}, +${Math.round(resonance.bonus * 100)}% ${resonance.category} skill xp`;
        resonance_line.title = (regression_state.is_in_limbo ? "Your next life" : "This life") + ` resonates with life ${resonance.life}, `
                                + `${get_article(resonance.category)} ${resonance.category} life: ${resonance.category} skills gain more xp until it ends`;
    }

    const nemesis_line = document.getElementById("nemesis_line");
    nemesis_line.style.display = nemesis ? "" : "none";
    if(nemesis) {
        nemesis_line.textContent = `Nemesis: ${nemesis.enemy} (+${Math.round(config.nemesis_damage_bonus * 100)}% damage to it)`;
        nemesis_line.title = get_nemesis_text(nemesis);
    }

    const lingering_line = document.getElementById("lingering_line");
    lingering_line.style.display = lingering ? "" : "none";
    if(lingering) {
        lingering_line.textContent = `Lingering: ${format_number(lingering.amount)} souls in ${locations[lingering.location_id]?.name || lingering.location_id}`;
        lingering_line.title = "Souls that slipped from the hourglass when you died. Reach that place in this life to take them back: "
                                + "they fade when this loop ends";
    }

    const challenge_line = document.getElementById("challenge_line");
    challenge_line.style.display = challenges.length ? "" : "none";
    if(challenges.length) {
        challenge_line.textContent = `Challenges: ${challenges.map(challenge => translate(challenge.name)).join(", ")} (souls x${format_multiplier(get_challenge_soul_multiplier())})`;
        challenge_line.title = "Loop challenges, chosen in the limbo for this loop:\n" 
                                + challenges.map(challenge => `${translate(challenge.name)}: ${translate(challenge.description)}`).join("\n")
                                + `\nClear a combat zone of class ${get_hero_soul_class().id} or higher to master them at your soul's class`;
    }

    const wound_value = document.getElementById("wound_value");
    wound_value.style.display = wound_state.wounds > 0 ? "" : "none";
    const max_wounds = get_max_wounds();
    wound_value.textContent = `Wounds: ${wound_state.wounds}/${max_wounds}` + (wound_state.wounds >= max_wounds ? " - next defeat is death" : "");
    wound_value.classList.toggle("wound_value_deadly", wound_state.wounds >= max_wounds);
    wound_value.title = "You get a wound each time you lose consciousness in combat. Losing consciousness with "
                        + `${max_wounds} wounds is death, which turns the hourglass. A full night of sleep in a bed heals all wounds`;

    const anchor = regression_state.anchor;
    const spare_count = regression_state.spare_anchors.length;
    const anchor_line = document.getElementById("anchor_line");
    anchor_line.style.display = anchors.length ? "" : "none";
    document.getElementById("anchor_release_button").style.display = anchor ? "" : "none";
    if(anchors.length) {
        document.getElementById("anchor_value").textContent = anchor 
                                                            ? `Anchor: ${locations[anchor.location_id]?.name || anchor.location_id}` + (spare_count ? ` (+${spare_count} more)` : "")
                                                            : `Anchors: ${spare_count} (you return to your first awakening)`;
        anchor_line.title = (anchor ? `Your regression point: ${locations[anchor.location_id]?.name || anchor.location_id}, ${anchor.game_time}, character level ${anchor.character_level}.`
                                      + " Dying or turning the hourglass brings you back to it"
                                    : "Dying or turning the hourglass brings you back to your very first awakening")
                            + (spare_count ? `\nOther anchors (you can choose to wake up there in the limbo): `
                                             + regression_state.spare_anchors.map(spare => `${locations[spare.location_id]?.name || spare.location_id}, ${spare.game_time}`).join("; ") : "");
    }

    let text = `Souls: ${Math.floor(regression_state.loop_souls)}`;
    if(regression_state.stored_souls > 0) {
        text += ` (${regression_state.stored_souls} stored)`;
    }
    const soul_class = get_hero_soul_class();
    set_HTML(document.getElementById("soul_value"), `${get_class_badge_html({class_id: soul_class.id})} ${text}`);
    soul_div.title = "Souls of slain creatures, caught by the cracked hourglass. They are only kept once the hourglass is turned"
                    + (regression_state.loop_count > 0 ? `\nLoops lived through: ${regression_state.loop_count}` : "")
                    + `\n${get_soul_class_text()}\n${get_soul_class_tooltip()}`;
}

/**
 * @param {Object} date {year, month, day, hour, minute}
 * @returns {String} e.g. "03/04 22:00", without the year
 */
function format_short_world_date(date) {
    return format_world_date(date).replace(/\/\d+ /, " ");
}

/**
 * @param {String} location_id 
 * @returns {String} the location's name, or its id if there's no such location
 */
function get_location_display_name(location_id) {
    return locations[location_id]?.name || location_id;
}

/**
 * @param {Object} params
 * @param {String} params.class_id 
 * @param {String} [params.label] text of the badge (an enemy's class and sub-tier, "C+"); the class by default
 * @param {Number} [params.soul_pressure] classes of soul pressure on the enemy, shown as arrows
 * @param {String} [params.title] tooltip
 * @returns {String} html of a small badge with the class
 */
function get_class_badge_html({class_id, label = class_id, soul_pressure = 0, title = ""}) {
    const pressure = soul_pressure > 0 ? `<span class="soul_pressure_mark">${"▲".repeat(soul_pressure)}</span>` : "";
    return `<span class="monster_class_badge monster_class_${class_id}" title="${title}">${label}</span>${pressure}`;
}

/**
 * @param {Number} rank enemy rank
 * @returns {String} e.g. "C+-class monster (the upper sub-tier of C)"
 */
function get_monster_class_title(rank) {
    const monster_class = get_monster_class(rank);
    return `${get_monster_class_label(rank)}-class monster (the ${monster_subtiers[get_monster_subtier(rank)].id} sub-tier of ${monster_class.id})`;
}

/**
 * @param {Object} enemy enemy or enemy template
 * @returns {String} html of the enemy's name with a badge of its class (and soul pressure, for enemies in combat)
 */
function get_enemy_name_html(enemy) {
    if(!enemy.rank) {
        return enemy.name;
    }
    const monster_class = get_monster_class(enemy.rank);
    const pressure = enemy.soul_pressure || 0;
    const title = get_monster_class_title(enemy.rank)
                + (pressure > 0 ? `, ${pressure} class${pressure > 1 ? "es" : ""} above what your soul withstands: stronger than usual` : "");
    const nemesis = regression_state.nemesis;
    const nemesis_mark = nemesis?.enemy === enemy.name && !regression_state.is_in_limbo
                        ? ` <span class="nemesis_mark" title="Your nemesis: one of these killed you in life ${nemesis.life}. `
                          + `You deal +${Math.round(config.nemesis_damage_bonus * 100)}% damage to it, and killing one avenges you">☠</span>` 
                        : "";
    return `${get_class_badge_html({class_id: monster_class.id, label: get_monster_class_label(enemy.rank), soul_pressure: pressure, title})} ${enemy.name}${nemesis_mark}`;
}

/**
 * @param {Object} nemesis regression_state.nemesis
 * @returns {Number} souls that avenging the hero would give now (before the omens of the life)
 */
function get_vengeance_souls(nemesis) {
    const rank = enemy_templates[nemesis.enemy]?.rank || 1;
    return Math.floor(config.nemesis_soul_multiplier * get_soul_value(rank) * get_soul_gain_multiplier());
}

/**
 * @param {String} word 
 * @returns {String} "an" or "a", as said before the word (by its first letter)
 */
function get_article(word) {
    return /^[aeiou]/i.test(word || "") ? "an" : "a";
}

/**
 * @param {Object} nemesis regression_state.nemesis
 * @returns {String} what the nemesis is and what avenging the hero gives, for tooltips and the limbo
 */
function get_nemesis_text(nemesis) {
    const place = nemesis.location_id ? ` in ${locations[nemesis.location_id]?.name || nemesis.location_id}` : "";
    return `${get_article(nemesis.enemy) === "an" ? "An" : "A"} ${nemesis.enemy} killed you in life ${nemesis.life}${place}` 
            + (nemesis.times > 1 ? ` (its kind has killed you ${nemesis.times} times in a row)` : "") + ". "
            + `Until you kill one, you deal +${Math.round(config.nemesis_damage_bonus * 100)}% damage to them. `
            + `Killing one avenges you: the hourglass draws about ${format_number(get_vengeance_souls(nemesis))} souls from it. `
            + "Dying to another kind of monster makes that one your nemesis instead";
}

/**
 * @param {String} class_id 
 * @returns {String} "an" or "a", as said before the letter of the class ("an F-class", "a B-class")
 */
function get_class_article(class_id) {
    return "AEFHILMNORSX".includes(class_id[0]) ? "an" : "a";
}

/**
 * @returns {String} short text with the class of the hero's soul and what the next one needs
 */
function get_soul_class_text() {
    const soul_class = get_hero_soul_class();
    const next_class = monster_classes[soul_class.index + 1];
    return `Soul class: ${soul_class.id}` 
            + (next_class ? ` | Class ${next_class.id} at ${format_number(next_class.soul_threshold)} souls stored in all (now ${format_number(regression_state.total_souls)})` : "");
}

/**
 * @returns {String} explanation of soul classes and soul pressure, for tooltips
 */
function get_soul_class_tooltip() {
    const free_class = config.soul_pressure_free_class;
    return "Your soul grows with all the souls you ever stored, from class F to class S, like the monsters you face. "
            + `Monsters of a class above both your soul and class ${free_class} press on your soul: they are stronger, more so for each class of difference. `
            + "A stronger soul also lets you bind more levels of most soul upgrades";
}

/**
 * @param {Object} omen an omen of a life, as saved (see data/omens.js)
 * @returns {String} its name, what it asks for, its progress and its soul bonus
 */
function get_omen_line_text(omen) {
    const template = omens[omen.id];
    const progress = omen.done ? "fulfilled" : (omen.failed ? "lost" : `${format_number(omen.progress)}/${format_number(omen.target)}`);
    return `${translate(template.name)}: ${get_omen_description(omen)} (${progress}, +${Math.round(template.soul_bonus * 100)}% souls)`;
}

/**
 * @param {Object} omen 
 * @returns {String} what the omen asks for
 */
function get_omen_description(omen) {
    const template = omens[omen.id];
    return translate(template.description, template.getParams(omen, {get_location_name: (location_id) => locations[location_id]?.name || location_id}));
}

/**
 * @returns {HTMLElement} where the hero wakes up (the destination of this regression), and the other places they could wake up at:
 *                        the awakening and the spare anchors
 */
function create_limbo_destinations() {
    const container = document.createElement("div");
    container.id = "limbo_destination_list";
    const can_change = can_change_wake_destination();

    const title = document.createElement("div");
    title.id = "limbo_destination_title";
    title.textContent = `Where you wake up (anchors: ${get_all_anchors().length}/${get_anchor_slots()})`;
    const intro = document.createElement("div");
    intro.id = "limbo_destination_intro";
    const available_origins = get_available_origins();
    const has_anchors = get_all_anchors().length > 0;
    const intro_parts = [];
    if(has_anchors) {
        intro_parts.push("The hourglass holds every moment you anchored. You may wake up at another of them, or on your very first day: "
                        + "the sand turns once more, and everything you did here stays done.");
    }
    if(available_origins.length > 1) {
        intro_parts.push(has_anchors ? "Your very first day can also begin elsewhere, in a place you remember from a past life."
                                     : "Your very first day can begin elsewhere, in a place you remember from a past life.");
    }
    if(has_anchors && !can_change) {
        intro_parts.push("(The sand has settled: in this limbo, you can't change where you wake up.)");
    }
    intro.textContent = intro_parts.join(" ");
    container.append(title, intro);

    //waking up on the first day needs no new regression while that's already the destination, only the choice of where it begins
    const add_row = ({text, details, is_current, spare_index, origin_id}) => {
        const row = document.createElement("div");
        row.classList.add("limbo_destination");
        row.classList.toggle("limbo_destination_current", is_current);

        const name = document.createElement("div");
        name.classList.add("limbo_destination_name");
        name.textContent = text + (is_current ? " (you wake up here)" : "");
        const description = document.createElement("div");
        description.classList.add("limbo_destination_description");
        description.textContent = details;
        row.append(name, description);

        if(!is_current) {
            const buttons = document.createElement("div");
            buttons.classList.add("limbo_destination_buttons");
            const wake_button = document.createElement("span");
            wake_button.classList.add("limbo_upgrade_buy", "limbo_destination_wake");
            wake_button.textContent = "Wake up here";
            if(origin_id && !regression_state.anchor) {
                wake_button.addEventListener("click", () => window.choose_wake_origin(origin_id));
            } else if(can_change) {
                wake_button.addEventListener("click", () => origin_id ? window.choose_wake_origin(origin_id) : window.change_wake_destination(spare_index));
            } else {
                wake_button.classList.add("limbo_button_disabled");
            }
            buttons.appendChild(wake_button);
            if(spare_index !== null) {
                const release_button = document.createElement("span");
                release_button.classList.add("limbo_upgrade_buy", "limbo_destination_release");
                release_button.textContent = "Release";
                release_button.title = "Forget this anchor; the souls paid for it are not returned";
                release_button.addEventListener("click", () => window.release_limbo_anchor(spare_index));
                buttons.appendChild(release_button);
            }
            row.appendChild(buttons);
        }
        container.appendChild(row);
    };

    const describe = (anchor) => `${anchor.game_time}, character level ${anchor.character_level}, anchored in life ${(anchor.loop || 0) + 1}`;
    //other cradles (docs/world.md, W6, data/origins.js)
    const wake_origin = get_wake_origin();
    available_origins.forEach(origin => {
        add_row({text: `Your first awakening, ${translate(origin.name)}`, details: translate(origin.description),
                 is_current: !regression_state.anchor && origin.id === wake_origin.id, spare_index: null, origin_id: origin.id});
    });
    if(regression_state.anchor) {
        add_row({text: `Anchor: ${locations[regression_state.anchor.location_id]?.name || regression_state.anchor.location_id}`,
                 details: describe(regression_state.anchor), is_current: true, spare_index: null});
    }
    regression_state.spare_anchors.forEach((spare, index) => {
        add_row({text: `Anchor: ${locations[spare.location_id]?.name || spare.location_id}`, details: describe(spare), is_current: false, spare_index: index});
    });
    return container;
}

/**
 * @returns {HTMLElement} the items of the life that ended that can be imprinted ("Soul imprint"), each with its cost in souls
 */
function create_limbo_imprints() {
    const container = document.createElement("div");
    container.id = "limbo_imprint_list";
    const slots = get_imprint_slots();
    const used = regression_state.limbo_imprints.length;
    const choices = get_limbo_imprint_choices();

    const title = document.createElement("div");
    title.id = "limbo_imprint_title";
    title.textContent = `Imprints (${used}/${slots})`;
    const intro = document.createElement("div");
    intro.id = "limbo_imprint_intro";
    intro.textContent = "Your soul can hold on to some of what your past life wore and carried. An imprinted item is with you when you wake up.";
    container.append(title, intro);

    const add_note = (text) => {
        const note = document.createElement("div");
        note.classList.add("limbo_imprint");
        note.textContent = text;
        container.appendChild(note);
    };
    if(slots === 0) {
        add_note("Bind \"Soul imprint\" to imprint items of the life that ended.");
        return container;
    }
    if(!choices) {
        add_note("The sand has settled: what your past life held is out of reach in this limbo.");
        return container;
    }
    if(choices.length === 0) {
        add_note("Your past life held nothing your soul could imprint.");
        return container;
    }

    choices.forEach(choice => {
        const row = document.createElement("div");
        row.classList.add("limbo_imprint");
        row.dataset.item_key = choice.key;
        row.classList.toggle("limbo_imprint_done", choice.is_imprinted);

        const name = document.createElement("div");
        name.classList.add("limbo_imprint_name");
        name.textContent = choice.name + (choice.slot ? ` (worn: ${choice.slot})` : "");

        const button = document.createElement("div");
        button.classList.add("limbo_upgrade_buy", "limbo_imprint_button");
        if(choice.is_imprinted) {
            button.textContent = "Imprinted";
            button.classList.add("limbo_button_disabled");
        } else if(choice.is_present) {
            button.textContent = "Already yours where you wake up";
            button.classList.add("limbo_button_disabled");
        } else {
            button.textContent = `Imprint (${format_number(choice.cost)} souls)`;
            if(used >= slots || choice.cost > regression_state.stored_souls) {
                button.classList.add("limbo_button_disabled");
            } else {
                button.addEventListener("click", () => window.imprint_item(choice.key));
            }
        }
        row.append(name, button);
        container.appendChild(row);
    });
    return container;
}

/**
 * @param {Object} skill_levels {category: levels gained}
 * @returns {String} the levels a life gained, most first ("Gathering +30, Combat +12")
 */
function format_skill_levels_gained(skill_levels) {
    return Object.keys(skill_levels || {}).sort((a, b) => skill_levels[b] - skill_levels[a])
                .map(category => `${category} +${skill_levels[category]}`).join(", ");
}

/**
 * @returns {HTMLElement} the past lives the next one can resonate with (see resonate_with_life() in regression.js)
 */
function create_limbo_resonance() {
    const container = document.createElement("div");
    container.id = "limbo_resonance_list";
    const resonance = regression_state.resonance;

    const title = document.createElement("div");
    title.id = "limbo_resonance_title";
    title.textContent = "Resonance";
    const intro = document.createElement("div");
    intro.id = "limbo_resonance_intro";
    intro.textContent = "Each life had a calling: what it trained the most. One past life can resonate with your next one, which then learns "
                        + `its calling faster (+${Math.round(config.resonance_bonus_per_level * 100)}% skill xp for each level it gained there, `
                        + `up to +${Math.round(config.resonance_max_bonus * 100)}%). Each past life can only resonate once.`;
    container.append(title, intro);

    const lives = regression_state.loop_history.filter(entry => entry.calling && entry.skill_levels?.[entry.calling])
                                               .slice(-config.loop_history_shown).reverse();
    if(lives.length === 0) {
        const note = document.createElement("div");
        note.classList.add("limbo_resonance");
        note.textContent = "None of your past lives had a calling yet: a life has one once its skills gain levels.";
        container.appendChild(note);
        return container;
    }

    lives.forEach(entry => {
        const levels = entry.skill_levels[entry.calling];
        const row = document.createElement("div");
        row.classList.add("limbo_resonance");
        row.dataset.life = entry.life;
        const is_chosen = resonance?.life === entry.life;
        row.classList.toggle("limbo_resonance_chosen", is_chosen);
        row.title = `Levels gained in life ${entry.life}: ${format_skill_levels_gained(entry.skill_levels)}`;

        const name = document.createElement("div");
        name.classList.add("limbo_resonance_name");
        name.textContent = `Life ${entry.life}: ${get_article(entry.calling)} ${entry.calling} life (+${levels} levels), `
                            + `+${Math.round(get_resonance_bonus(levels) * 100)}% ${entry.calling} skill xp`;

        const button = document.createElement("div");
        button.classList.add("limbo_upgrade_buy", "limbo_resonance_button");
        const obstacle = get_resonance_obstacle(entry);
        if(is_chosen) {
            button.textContent = "Resonating";
            button.classList.add("limbo_button_disabled");
        } else if(obstacle === "resonated") {
            button.textContent = `Resonated in life ${entry.resonated}`;
            button.classList.add("limbo_button_disabled");
        } else {
            button.textContent = `Resonate (${format_number(get_resonance_cost(entry))} souls)`;
            if(obstacle !== null) {
                button.classList.add("limbo_button_disabled");
            } else {
                button.addEventListener("click", () => window.resonate_with_past_life(entry.life));
            }
        }
        row.append(name, button);
        container.appendChild(row);
    });
    return container;
}

/**
 * @returns {HTMLElement} the omens drawn for the next life, each with a button to reroll it
 */
function create_limbo_omens() {
    const container = document.createElement("div");
    container.id = "limbo_omen_list";
    const life_omens = get_current_omens();

    const title = document.createElement("div");
    title.id = "limbo_omen_title";
    title.textContent = "Omens of the next life";
    const intro = document.createElement("div");
    intro.id = "limbo_omen_intro";
    intro.textContent = "The sand in the hourglass settles into omens: things your next life could achieve. "
                        + "Each one you fulfil makes all the souls of that life worth more when it ends. You may stir the sand to change one.";
    container.append(title, intro);

    if(life_omens.length === 0) {
        const empty = document.createElement("div");
        empty.classList.add("limbo_omen");
        empty.textContent = "The sand is still. Your next life will have no omens.";
        container.appendChild(empty);
        return container;
    }

    const cost = get_omen_reroll_cost();
    life_omens.forEach((omen, index) => {
        const template = omens[omen.id];
        const row = document.createElement("div");
        row.classList.add("limbo_omen");
        row.dataset.omen_id = omen.id;

        const name = document.createElement("div");
        name.classList.add("limbo_omen_name");
        name.textContent = `${translate(template.name)} (+${Math.round(template.soul_bonus * 100)}% souls)`;

        const description = document.createElement("div");
        description.classList.add("limbo_omen_description");
        description.textContent = get_omen_description(omen);

        const reroll_button = document.createElement("div");
        reroll_button.classList.add("limbo_upgrade_buy", "limbo_omen_reroll");
        reroll_button.textContent = `Stir the sand (${format_number(cost)} souls)`;
        reroll_button.title = "Replace this omen with another one. Each stir in this limbo costs twice as much as the one before";
        if(cost > regression_state.stored_souls) {
            reroll_button.classList.add("limbo_button_disabled");
        } else {
            reroll_button.addEventListener("click", () => window.reroll_loop_omen(index));
        }

        row.append(name, description, reroll_button);
        container.appendChild(row);
    });
    return container;
}

/**
 * @param {Number} number 
 * @returns {String} number with thousands separated by spaces (so 15000000 => 15 000 000)
 */
function format_number(number) {
    return Math.floor(number).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * @param {Number} multiplier 
 * @returns {String} multiplier with at most 2 decimals (1.8, 2.25)
 */
function format_multiplier(multiplier) {
    return `${Math.round(multiplier * 100) / 100}`;
}

let is_limbo_history_open = false; //kept across redraws of the limbo
let is_limbo_memories_open = false;

/**
 * @param {Number} seconds 
 * @returns {String} real playtime, e.g. "3 h 25 min" or "12 min"
 */
function format_playtime(seconds) {
    const minutes = Math.floor((seconds || 0) / 60);
    const hours = Math.floor(minutes / 60);
    return hours > 0 ? `${format_number(hours)} h ${minutes % 60} min` : (minutes > 0 ? `${minutes} min` : "under a minute");
}

/**
 * @returns {HTMLElement} collapsible list of the past loops (lives), most recent first
 */
function create_limbo_history() {
    const history = regression_state.loop_history;
    const counts = regression_state.loop_end_counts;

    const container = document.createElement("details");
    container.id = "limbo_history";
    container.open = is_limbo_history_open;
    container.addEventListener("toggle", () => {is_limbo_history_open = container.open;});

    const summary = document.createElement("summary");
    summary.id = "limbo_history_title";
    summary.textContent = `Past lives (${regression_state.loop_count})`;
    container.appendChild(summary);

    const overview = document.createElement("div");
    overview.id = "limbo_history_overview";
    overview.textContent = `Turned the hourglass ${counts.hourglass || 0} time${counts.hourglass === 1 ? "" : "s"}, died ${counts.death || 0} time${counts.death === 1 ? "" : "s"}`
                            + (regression_state.best_loop ? ` | Best life: life ${regression_state.best_loop.life}, ${format_number(regression_state.best_loop.souls)} souls` : "");
    container.appendChild(overview);

    if(history.length === 0) {
        const empty = document.createElement("div");
        empty.classList.add("limbo_history_entry");
        empty.textContent = regression_state.loop_count > 0 ? "Your earlier lives left no clear memory." : "This is your first life.";
        container.appendChild(empty);
        return container;
    }

    history.slice(-config.loop_history_shown).reverse().forEach(entry => {
        const row = document.createElement("div");
        row.classList.add("limbo_history_entry", entry.end === "death" ? "limbo_history_death" : "limbo_history_hourglass");

        const head = document.createElement("div");
        head.classList.add("limbo_history_head");
        head.textContent = `Life ${entry.life}: ${entry.end === "death" ? "died" : "turned the hourglass"}`
                            + ` | ${format_number(entry.souls)} souls | level ${entry.level} | ${format_number(entry.kills)} kills | ${format_playtime(entry.playtime)}`;

        const details = document.createElement("div");
        details.classList.add("limbo_history_details");
        let lingering_text = "";
        if(entry.lingering) {
            const is_waiting = regression_state.lingering_souls?.life === entry.life;
            lingering_text = ` | Left ${format_number(entry.lingering)} souls in ${locations[entry.lingering_location]?.name || entry.lingering_location} `
                            + `(${entry.lingering_recovered ? "taken back" : (is_waiting ? "still there" : "faded")})`;
        }
        let killer_text = "";
        if(entry.killer) {
            killer_text = ` | Killed by ${get_article(entry.killer)} ${entry.killer}`
                        + (entry.avenged ? ` (avenged in life ${entry.avenged})` : (regression_state.nemesis?.life === entry.life ? " (not avenged yet)" : ""));
        }
        details.textContent = `Soul class ${entry.soul_class} | ${entry.wounds} wound${entry.wounds === 1 ? "" : "s"}`
                            + (entry.origin && origins[entry.origin] ? ` | Began ${translate(origins[entry.origin].name)}` : "")
                            + (entry.calling ? ` | Calling: ${entry.calling} (+${entry.skill_levels[entry.calling]} levels)` : "")
                            + (entry.resonance ? ` | Resonated with life ${entry.resonance.life} (${entry.resonance.category})` : "")
                            + (entry.challenges.length ? ` | Challenges: ${entry.challenges.map(id => translate(loop_challenges[id]?.name || id)).join(", ")}` : "")
                            + (entry.omen_total ? ` | Omens ${entry.omens}/${entry.omen_total}` : "")
                            + killer_text + lingering_text;

        row.append(head, details);
        container.appendChild(row);
    });

    return container;
}

/**
 * @returns {HTMLElement} collapsible list of the memories (data/memories.js) the hero kept, in the order they were remembered
 */
function create_limbo_memories() {
    //memories of world events are in the chronicle instead
    const event_memories = Object.values(world_events).map(event => event.memory);
    const remembered = Object.keys(regression_state.memories || {}).filter(memory_id => memories[memory_id] && !event_memories.includes(memory_id))
                        .sort((a, b) => regression_state.memories[a] - regression_state.memories[b]);

    const container = document.createElement("details");
    container.id = "limbo_memories";
    container.open = is_limbo_memories_open;
    container.addEventListener("toggle", () => {is_limbo_memories_open = container.open;});

    const summary = document.createElement("summary");
    summary.id = "limbo_memories_title";
    summary.textContent = `Memories (${remembered.length})`;
    summary.title = "What you learned stays with you through every loop, even when the world forgets it";
    container.appendChild(summary);

    if(remembered.length === 0) {
        const empty = document.createElement("div");
        empty.classList.add("limbo_memory");
        empty.textContent = "Nothing yet. Some of what you learn could stay with you.";
        container.appendChild(empty);
        return container;
    }

    remembered.forEach(memory_id => {
        const row = document.createElement("div");
        row.classList.add("limbo_memory");
        row.dataset.memory_id = memory_id;

        const name = document.createElement("div");
        name.classList.add("limbo_memory_name");
        name.textContent = `${translate(memories[memory_id].name)} (life ${regression_state.memories[memory_id]})`;

        const description = document.createElement("div");
        description.classList.add("limbo_memory_description");
        description.textContent = translate(memories[memory_id].description);

        row.append(name, description);
        container.appendChild(row);
    });
    return container;
}

let is_limbo_chronicle_open = true;

/**
 * @param {WorldEvent} event 
 * @returns {String} what the hero knows of how the event can end: the outcome it had in their last life that knew it, 
 *                   and, for a consequence of another event, which outcome of that one it needs; empty if none (starts with a space)
 */
function get_world_event_fate_text(event) {
    let text = "";
    if(event.follows) {
        const followed = world_events[event.follows.event];
        const outcome_names = [event.follows.outcome].flat().map(outcome_id => translate(followed?.getOutcome(outcome_id)?.name || outcome_id));
        text += ` Only if ${translate(followed?.name || event.follows.event)} ends this way: ${outcome_names.join(" or ")}.`;
    }
    const known = regression_state.event_outcomes?.[event.id];
    if(known && event.getOutcome(known.outcome)) {
        text += ` Last time (life ${known.life}): ${translate(event.getOutcome(known.outcome).name)}.`;
    }
    return text;
}

/**
 * @returns {HTMLElement} the world events the hero remembers, in order, with whether each is still to come when they wake up
 *                        (in the limbo, the game's time is already the time of the destination); null if they remember none
 */
/**
 * @returns {HTMLElement} the weekly rushes (data/market_demand.js) of the next weeks, from the one the hero wakes up in;
 * shown in the chronicle with the memory "Market rushes"
 */
function create_limbo_market_rushes() {
    const container = document.createElement("div");
    container.id = "limbo_market_rushes";

    const title = document.createElement("div");
    title.classList.add("limbo_world_event_name");
    title.textContent = "Market rushes";
    title.title = translate(memories["Market rushes"].description);
    container.appendChild(title);

    get_next_market_rushes(config.market_rushes_shown).forEach((rush, index) => {
        const row = document.createElement("div");
        row.classList.add("limbo_market_rush");
        let when;
        if(index === 0) {
            when = "This week";
        } else if(index === 1) {
            when = "Next week";
        } else {
            when = `In ${index} weeks`;
        }
        row.textContent = `${when}: the ${rush.region} market wants ${rush.material_type} (×${rush.multiplier})`;
        container.appendChild(row);
    });
    return container;
}

function create_limbo_chronicle() {
    const all_events = Object.values(world_events).sort((a, b) => a.getStartMinutes() - b.getStartMinutes());
    const known = all_events.filter(event => regression_state.memories?.[event.memory]);
    const knows_rushes = !!regression_state.memories?.["Market rushes"];
    if(known.length === 0 && !knows_rushes) {
        return null;
    }
    const now = get_world_minutes(current_game_time);

    const container = document.createElement("details");
    container.id = "limbo_chronicle";
    container.open = is_limbo_chronicle_open;
    container.addEventListener("toggle", () => {is_limbo_chronicle_open = container.open;});

    const summary = document.createElement("summary");
    summary.id = "limbo_chronicle_title";
    summary.textContent = `Chronicle (${known.length}/${all_events.length})`;
    summary.title = "Each loop replays the same days: what you once saw happen, you can now see coming";
    container.appendChild(summary);

    const intro = document.createElement("div");
    intro.id = "limbo_chronicle_intro";
    intro.textContent = `You will wake up on ${format_world_date(current_game_time)}.`;
    container.appendChild(intro);

    known.forEach(event => {
        const row = document.createElement("div");
        row.classList.add("limbo_world_event");
        row.dataset.event_id = event.id;

        let status;
        if(world_event_state.witnessed[event.id]) {
            status = "already witnessed";
            row.classList.add("limbo_world_event_past");
        } else if(!event.canFollow(world_event_state.outcomes)) {
            status = "won't happen in this life";
            row.classList.add("limbo_world_event_past");
        } else if(event.getEndMinutes() <= now) {
            status = "already over when you wake up";
            row.classList.add("limbo_world_event_past");
        } else if(event.isInTime(now)) {
            status = "happening when you wake up";
        } else {
            status = "to come";
        }

        const name = document.createElement("div");
        name.classList.add("limbo_world_event_name");
        name.textContent = `${format_world_date(event.start)}: ${translate(event.name)}, ${get_location_display_name(event.location_id)} (${status})`;

        const description = document.createElement("div");
        description.classList.add("limbo_world_event_description");
        description.textContent = `${translate(event.description)} Until ${format_world_date(event.getEndDate())}.${get_world_event_fate_text(event)}`;
        if(world_event_state.outcomes[event.id]) {
            description.textContent += ` In this life: ${translate(event.getOutcome(world_event_state.outcomes[event.id])?.name || world_event_state.outcomes[event.id])}.`;
        }

        row.append(name, description);
        container.appendChild(row);
    });

    if(knows_rushes) {
        container.appendChild(create_limbo_market_rushes());
    }

    if(known.length < all_events.length) {
        const unknown = document.createElement("div");
        unknown.id = "limbo_chronicle_unknown";
        const count = all_events.length - known.length;
        unknown.textContent = `The sand hints at ${count} more ${count === 1 ? "thing" : "things"} these days hold, that you haven't seen yet.`;
        container.appendChild(unknown);
    }
    return container;
}

/**
 * (re)draws the limbo: stored souls, the soul upgrades that can be bought with them, the omens and challenges of the next loop,
 * the past lives and the memories
 */
/**
 * @returns {String} the limbo's words about the hero's nemesis (with a space before), or nothing without one
 */
function get_limbo_nemesis_text() {
    const nemesis = regression_state.nemesis;
    if(!nemesis) {
        return "";
    }
    const souls = format_number(get_vengeance_souls(nemesis));
    if(regression_state.last_end === "death" && nemesis.life === regression_state.loop_count) {
        return ` You still see the ${nemesis.enemy} that dealt the killing blow: its kind is your nemesis now. In your next life, you will deal `
                + `+${Math.round(config.nemesis_damage_bonus * 100)}% damage to them, and killing one will avenge you (about ${souls} souls).`;
    }
    return ` Your nemesis, the ${nemesis.enemy} that killed you in life ${nemesis.life}, still waits for your vengeance (about ${souls} souls).`;
}

/**
 * @returns {String} the limbo's introduction: its usual words, or those of the last remembered memory that has a limbo_intro (W14)
 */
function get_limbo_intro_text() {
    const remembered = Object.entries(regression_state.memories || {})
        .filter(([memory_id]) => memories[memory_id]?.limbo_intro)
        .sort((a, b) => a[1] - b[1]);
    if(remembered.length) {
        return translate(memories[remembered[remembered.length - 1][0]].limbo_intro);
    }
    return "Between two heartbeats, in a place without time, the souls you gathered drift around the hourglass. "
           +"Some of them could be bound to you for good, before the sand settles and you wake up again.";
}

function update_limbo_screen() {
    let limbo_screen = document.getElementById("limbo_screen");
    if(!limbo_screen) {
        limbo_screen = document.createElement("div");
        limbo_screen.id = "limbo_screen";
        document.body.appendChild(limbo_screen);
    }
    clear_HTML_content(limbo_screen);

    const panel = document.createElement("div");
    panel.id = "limbo_panel";

    const title = document.createElement("div");
    title.id = "limbo_title";
    title.textContent = "Limbo";

    const intro = document.createElement("div");
    intro.id = "limbo_intro";
    const lingering = regression_state.lingering_souls;
    const faded = regression_state.faded_souls;
    intro.textContent = (regression_state.last_end === "death" ? "You died. Before your body even hit the ground, the hourglass caught your soul and turned on its own. " : "")
                       +get_limbo_intro_text()
                       +(lingering ? ` ${format_number(lingering.amount)} souls slipped through the crack as you fell, and linger in ${locations[lingering.location_id]?.name || lingering.location_id}. `
                                     +"Reach that place in your next life to take them back, or they will fade." : "")
                       +(faded ? ` The ${format_number(faded.amount)} souls you left in ${locations[faded.location_id]?.name || faded.location_id} have faded.` : "")
                       +get_limbo_nemesis_text();

    const status = document.createElement("div");
    status.id = "limbo_status";
    status.textContent = `Loop ${regression_state.loop_count} | Stored souls: ${regression_state.stored_souls}`;
    const soul_class_line = document.createElement("div");
    soul_class_line.id = "limbo_soul_class";
    soul_class_line.textContent = get_soul_class_text();
    soul_class_line.title = get_soul_class_tooltip();
    status.appendChild(soul_class_line);

    const upgrade_list = document.createElement("div");
    upgrade_list.id = "limbo_upgrade_list";
    Object.keys(soul_upgrades).filter(upgrade_id => soul_upgrades[upgrade_id].category !== "attribute").forEach(upgrade_id => {
        const upgrade = soul_upgrades[upgrade_id];
        const level = get_upgrade_level(upgrade_id);
        const cost = get_upgrade_cost(upgrade_id);

        const row = document.createElement("div");
        row.classList.add("limbo_upgrade");
        row.dataset.upgrade_id = upgrade_id;

        const name = document.createElement("div");
        name.classList.add("limbo_upgrade_name");
        const max_level = get_upgrade_max_level(upgrade_id);
        name.textContent = `${translate(upgrade.name)} (${level}/${max_level}`
                            + (max_level < upgrade.max_level ? `, up to ${upgrade.max_level} with a stronger soul)` : ")");

        const description = document.createElement("div");
        description.classList.add("limbo_upgrade_description");
        description.textContent = translate(upgrade.description);
        if(upgrade.getBonus(1)?.keeps) {
            //bought after the current regression already happened
            description.textContent += " (from your next regression on)";
        }

        const effect = document.createElement("div");
        effect.classList.add("limbo_upgrade_effect");
        effect.textContent = (level > 0 ? `Now: ${upgrade.getEffectText(level)}` : "Not bound yet")
                            + (cost !== null ? ` | Next: ${upgrade.getEffectText(level + 1)}` : "");

        const buy_button = document.createElement("div");
        buy_button.classList.add("limbo_upgrade_buy");
        if(cost === null) {
            const unlock_class = get_upgrade_unlock_class(upgrade_id);
            buy_button.textContent = unlock_class ? `Needs ${get_class_article(unlock_class.id)} ${unlock_class.id}-class soul` : "Maxed";
            buy_button.classList.add("limbo_button_disabled");
        } else {
            buy_button.textContent = `Bind (${cost} souls)`;
            if(cost > regression_state.stored_souls) {
                buy_button.classList.add("limbo_button_disabled");
            } else {
                buy_button.addEventListener("click", () => window.buy_soul_upgrade(upgrade_id));
            }
        }

        row.append(name, description, effect, buy_button);
        upgrade_list.appendChild(row);
    });

    //attributes: repeatable flat stats, one compact line each
    const attribute_list = document.createElement("div");
    attribute_list.id = "limbo_attribute_list";
    const attribute_title = document.createElement("div");
    attribute_title.id = "limbo_attribute_title";
    attribute_title.textContent = "Attributes";
    attribute_title.title = "Flat bonuses to your basic stats, with no limit: each level costs 15% more than the one before";
    attribute_list.appendChild(attribute_title);
    Object.keys(soul_upgrades).filter(upgrade_id => soul_upgrades[upgrade_id].category === "attribute"
                                    && (!soul_upgrades[upgrade_id].requires_awakening || magic_state.awakened)).forEach(upgrade_id => {
        const upgrade = soul_upgrades[upgrade_id];
        const level = get_upgrade_level(upgrade_id);
        const cost = get_upgrade_cost(upgrade_id);

        const row = document.createElement("div");
        row.classList.add("limbo_attribute");
        row.dataset.upgrade_id = upgrade_id;
        row.title = translate(upgrade.description);

        const name = document.createElement("span");
        name.classList.add("limbo_attribute_name");
        name.textContent = translate(upgrade.name);

        const effect = document.createElement("span");
        effect.classList.add("limbo_attribute_effect");
        effect.textContent = level > 0 ? `${upgrade.getEffectText(level)} (level ${level})` : "-";

        const buy_button = document.createElement("span");
        buy_button.classList.add("limbo_upgrade_buy", "limbo_attribute_buy");
        buy_button.textContent = `+1 (${format_number(cost)})`;
        const max_button = document.createElement("span");
        max_button.classList.add("limbo_upgrade_buy", "limbo_attribute_max");
        max_button.textContent = "Max";
        max_button.title = "Bind as many levels as your stored souls allow";
        if(cost > regression_state.stored_souls) {
            buy_button.classList.add("limbo_button_disabled");
            max_button.classList.add("limbo_button_disabled");
        } else {
            buy_button.addEventListener("click", () => window.buy_soul_upgrade(upgrade_id));
            max_button.addEventListener("click", () => window.buy_soul_upgrade(upgrade_id, {max: true}));
        }

        row.append(name, effect, buy_button, max_button);
        attribute_list.appendChild(row);
    });

    const challenge_list = document.createElement("div");
    challenge_list.id = "limbo_challenge_list";
    const challenge_title = document.createElement("div");
    challenge_title.id = "limbo_challenge_title";
    const mastery_count = get_challenge_mastery_count();
    challenge_title.textContent = `Challenges for the next loop (souls x${format_multiplier(get_challenge_soul_multiplier())})`;
    const challenge_intro = document.createElement("div");
    challenge_intro.id = "limbo_challenge_intro";
    const soul_class = get_hero_soul_class();
    challenge_intro.textContent = "You may take on challenges for the loop you are about to start: they last until it ends, and its souls are worth more. "
                                + `Clear a combat zone of class ${soul_class.id} or higher with a challenge on to master it at your soul's class: `
                                + `each class a challenge is mastered at makes all souls worth ${Math.round(config.challenge_mastery_soul_bonus * 100)}% more, for good`
                                + (mastery_count > 0 ? ` (now ${mastery_count} mastered, souls x${format_multiplier(get_mastery_soul_multiplier())})` : "");
    challenge_list.append(challenge_title, challenge_intro);
    Object.keys(loop_challenges).forEach(challenge_id => {
        const challenge = loop_challenges[challenge_id];
        const is_active = regression_state.active_challenges.includes(challenge_id);
        const record = regression_state.challenge_records[challenge_id];

        const row = document.createElement("div");
        row.classList.add("limbo_challenge");
        row.classList.toggle("limbo_challenge_active", is_active);
        row.dataset.challenge_id = challenge_id;
        row.addEventListener("click", () => window.toggle_loop_challenge(challenge_id));

        const name = document.createElement("div");
        name.classList.add("limbo_challenge_name");
        name.textContent = `${is_active ? "☑" : "☐"} ${translate(challenge.name)} (+${Math.round(challenge.soul_bonus * 100)}% souls)`;

        const description = document.createElement("div");
        description.classList.add("limbo_challenge_description");
        description.textContent = translate(challenge.description);

        const mastery = document.createElement("div");
        mastery.classList.add("limbo_challenge_mastery");
        mastery.textContent = typeof record === "number" 
                                ? `Mastered at class ${monster_classes[record]?.id}` + (record < soul_class.index ? ` (can be mastered at class ${soul_class.id})` : "")
                                : "Not mastered yet";

        row.append(name, description, mastery);
        challenge_list.appendChild(row);
    });

    const wake_button = document.createElement("div");
    wake_button.id = "limbo_wake_button";
    wake_button.textContent = regression_state.last_destination 
                                ? `Wake up at your anchor (${locations[regression_state.last_destination]?.name || regression_state.last_destination})` 
                                : "Wake up";
    wake_button.addEventListener("click", () => window.leave_limbo());

    const destinations = get_all_anchors().length > 0 || get_available_origins().length > 1 ? [create_limbo_destinations()] : [];
    const chronicle = create_limbo_chronicle();
    panel.append(title, intro, status, create_limbo_history(), create_limbo_memories(), upgrade_list, attribute_list, create_limbo_omens(), challenge_list, 
                 create_limbo_imprints(), create_limbo_resonance(), ...(chronicle ? [chronicle] : []), ...destinations, wake_button);
    limbo_screen.appendChild(panel);
}

function close_limbo_screen() {
    document.getElementById("limbo_screen")?.remove();
}

function update_displayed_achievements() {
    Object.keys(achievements).forEach(id => {
        if(achievements[id].isFinished()){
            add_achievement_to_display(id, false);
        }
    });
    sort_displayed_achievements();
}

function add_achievement_to_display(achievement_id, do_sorting) {
    if(achievement_entry_divs[achievement_id]) {
        console.warn(`Tried to add quest "${achievement_id}" to display, but it's already there!`);
        return;
    }

    const achievement = achievements[achievement_id];

    const achievement_div = create_displayed_achievement_content(achievement_id);
    achievement_entry_divs[achievement_id] = achievement_div;
    achievement_div.classList.add("achievement_div");
    achievement_list.appendChild(achievement_div);

    notification_sources.set(achievement_div, achievement);

    if(do_sorting) {
        sort_displayed_achievements();
    }

    const controller = document.getElementById(journal_box_to_controller["achievement_box_div"]);
    
    if(controller) {
        if(controller.classList.contains("hidden")) {
            controller.classList.remove("hidden");
        }

        if(!achievement.getNotificationComponent().isFinished()) {
            controller.classList.add("active_notification");
            achievement_div.classList.add("active_notification");
            achievement_div.dataset.notification_source = true;
        }
    }
}

function sort_displayed_achievements() {
    [...achievement_list.children].sort((a,b) => {
        
        const text_a = a.querySelector(".achievement_name").innerText;
        const text_b = b.querySelector(".achievement_name").innerText;

        return text_a.localeCompare(text_b);

    }).forEach(node=>achievement_list.appendChild(node));
    
}

function create_displayed_achievement_content(achievement_id) {
    const elem = document.createElement("div");

    const achievement_name = document.createElement("div");
    achievement_name.innerText = translate(achievements[achievement_id].name);
    achievement_name.classList.add("achievement_name");

    const tooltip = document.createElement("div");
    tooltip.classList.add("achievement_tooltip");

    const tooltip_desc = document.createElement("div");
    tooltip_desc.classList.add("achievement_tooltip_desc");
    tooltip_desc.innerText = translate(achievements[achievement_id].description);

    const tooltip_bonuses = document.createElement("div");
    tooltip_bonuses.classList.add("achievement_tooltip_bonuses");

    insert_HTML(tooltip_bonuses, format_bonuses(achievements[achievement_id].bonuses));

    tooltip.appendChild(tooltip_desc);
    tooltip.appendChild(tooltip_bonuses);

    elem.appendChild(achievement_name);
    elem.appendChild(tooltip);
    return elem;
}

function find_notificationable_tab(element) {
    
    while(!("notificationable_tab" in element.dataset)) {
        element = element.parentElement;
    }
    return element;
}

function remove_displayed_notification(element) {
    element.classList.remove("active_notification");
    delete element.dataset.notification_source;

    const tab = find_notificationable_tab(element);
    const controller = document.getElementById(journal_box_to_controller[tab.id]);
    if(!tab.querySelector("[data-notification_source")) {
        controller.classList.remove("active_notification");
    }
}

function fill_character_bio() {
    const bio = character.getBioComponent();
    const age_div = document.getElementById("character_age_div");
    age_div.innerText = translate("age") + ": "+ translate(bio.age);

    const gender_div = document.getElementById("character_gender_div");
    gender_div.innerText = translate("gender") + ": "+ translate(bio.gender);

    const height_div = document.getElementById("character_height_div");
    height_div.innerText = translate("height") + ": "+ translate(bio.height);

    if(config.use_height_bonuses && Object.keys(height_stats[bio.height]).length > 0) {
        height_div.appendChild(create_height_tooltip(bio.height, "character_height_tooltip"));
    }

    const race_div = document.getElementById("character_race_div");
    race_div.innerText = translate("race") + ": "+ translate(playable_races[bio.race].name);

    race_div.appendChild(create_race_tooltip(playable_races[bio.race], "character_race_tooltip"));
    gender_div.appendChild(create_gender_tooltip(bio.gender, "character_gender_tooltip"));
}

function create_race_tooltip(race, css_class) {
    const tooltip = document.createElement("div");
    tooltip.classList.add(css_class);

    let tooltip_content = "";

    tooltip_content += translate(race.description);
    if(race.gameplay_description) {
        tooltip_content += "\n\n" + translate(race.gameplay_description);
    }

    if(config.use_racial_bonuses) {
        if(Object.keys(race.stats).length > 0) {
            tooltip_content += `\n`;
        }

        Object.keys(race.stats).forEach(effect_key => {
            if(race.stats[effect_key].multiplier != null) {
                tooltip_content +=
            `\n${capitalize_first_letter(translate(effect_key+" long"))}: x${race.stats[effect_key].multiplier}`;
            }
        });
    }

    /*
    if(Object.keys(race.stats).length !== 0 && Object.keys(race.xp_multipliers).length !== 0) {
        tooltip_content += "\n";
    }

    Object.keys(race.xp_multipliers).forEach(effect_key => {
        if(race.xp_multipliers[effect_key] != null) {
            tooltip_content +=
        `\n${capitalize_first_letter(translate(effect_key))}: x${race.xp_multipliers[effect_key]}`;
        }
    });
    */
    tooltip.innerText = tooltip_content;
            

    return tooltip;
}

function create_height_tooltip(height_key, css_class) {
    const stats = height_stats[height_key];
    const tooltip = document.createElement("div");
    tooltip.classList.add(css_class);

    let tooltip_content = "";
    Object.keys(stats).forEach(effect_key => {
        if(stats[effect_key].multiplier != null) {
            tooltip_content +=
        `${capitalize_first_letter(translate(effect_key+" long"))}: x${stats[effect_key].multiplier}\n`;
        }
    });
    
    tooltip.innerText = tooltip_content;

    return tooltip;
}

function create_gender_tooltip(gender_key, css_class) {
    const tooltip = document.createElement("div");
    tooltip.classList.add(css_class);

    let tooltip_content = translate("ui " + gender_key + " tooltip");
    
    tooltip.innerText = tooltip_content;

    return tooltip;
}

function start_rain_animation() {
    start_background_animation("rain");
}

function start_snow_animation() {
    start_background_animation("snow");
}


function start_stars_animation() {
    start_background_animation("stars");
}

function start_background_animation(type) {
    
    
    stop_background_animation();

    let particle_class;
    switch(type) {
        case "snow":
            particle_class = SnowParticle;
            canvas = document.getElementById("foreground_canvas");
            break;
        case "rain":
            particle_class = RainParticle;
            canvas = document.getElementById("foreground_canvas");
            break;
        case "stars":
            particle_class = PointyStarParticle;
            canvas = document.getElementById("background_canvas");
            break;
        default:
            break;
    }

    
    context = canvas.getContext("2d");
    canvas.width = context.canvas.clientWidth;
    
    canvas.height = context.canvas.clientHeight;
    background_animation_particles = [];
    for(let i = 0; i < Math.ceil((canvas.width*canvas.height)/5000); i++) {
        background_animation_particles.push(new particle_class({canvas}));
    }

    do_background_animation();
}

function stop_background_animation() {
    canvas = canvas || document.getElementById("foreground_canvas");
    context = context || canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    cancelAnimationFrame(background_animation);
    clearTimeout(background_animation_timeout);
}

function do_background_animation() {
    background_animation_timeout = setTimeout(() => {
        background_animation = requestAnimationFrame(do_background_animation);
        context.clearRect(0,0,canvas.width, canvas.height);
        for(let i = 0; i < background_animation_particles.length; i++) {
            background_animation_particles[i].draw();
        }
    }, 1000/60);
}

function set_light_based_background_color(is_sky_visible) {
    let background_color_value;
    let background_visibility;
    if(is_sky_visible) {
        background_visibility = (get_current_light_level()-40)/60;
        if(is_raining()) {
            background_color_value = window.getComputedStyle(document.body).getPropertyValue("--rain_background_color");
        } else {
            background_color_value = window.getComputedStyle(document.body).getPropertyValue("--default_background_color");
        }
    } else {
        background_visibility = get_current_light_level_for_roofed_location()/100;
        background_color_value = window.getComputedStyle(document.body).getPropertyValue("--indoor_background_color");
    }

    document.documentElement.style.setProperty('--background_color', background_color_value);
    document.documentElement.style.setProperty('--background_opacity', background_visibility);
}

function update_export_button_tooltip(time_passed, time_until_reward) {
    if(time_passed > time_until_reward) {
        //just say reward is available
        export_button_tooltip.innerText = "Reward available!";
    } else {
        //calculate irl time needed until reward
        let time_needed = time_until_reward - time_passed;
        time_needed /= 1000;
        const seconds = Math.floor(time_needed%60);
        time_needed = Math.floor(time_needed/60);
        const minutes = Math.floor(time_needed%60);
        time_needed = Math.floor(time_needed/60);
        const hours = time_needed;

        export_button_tooltip.innerText = `Reward available in: ${hours}:${minutes}:${seconds} real time`;
    }
}

function update_backup_load_button(date_string){
    if(date_string) {
        backup_load_button.innerText = `Load the backup autosave [${date_string.replaceAll("_",":")}]`;
        backup_load_button.style["background-image"] = `var(--options_gradient);`;
        backup_load_button.style["background-color"] = "transparent";
        backup_load_button.style.color = "white";
        backup_load_button.style.cursor = "pointer";
    } else {
        backup_load_button.style["background-image"] = "none";
        backup_load_button.style["background-color"] = "#181818";
        backup_load_button.style.color = "gray";
        backup_load_button.style.cursor = "not-allowed";
    }
}

function update_other_save_load_button(date_string, is_dev) {
    if(is_dev) {
        other_save_load_button.innerText = `Import save from main version`;
    } else {
        other_save_load_button.innerText = `Import save from dev version`;
    }
    if(date_string !== undefined) {
        other_save_load_button.style["background-image"] = `var(--options_gradient);`;
        other_save_load_button.style["background-color"] = "transparent";
        other_save_load_button.style.color = "white";
        other_save_load_button.style.cursor = "pointer";
        if(date_string) {
            other_save_load_button.innerText += ` [${date_string.replaceAll("_",":")}]`;
        } else {
            other_save_load_button.innerText += ` [unknown date]`;
        }
    } else {
        other_save_load_button.style["background-image"] = "none";
        other_save_load_button.style["background-color"] = "#181818";
        other_save_load_button.style.color = "gray";
        other_save_load_button.style.cursor = "not-allowed";
    }
    
}

function hide_loading_screen() {
    document.getElementById("loading_screen").style.visibility = "hidden";
}

function set_loading_screen_versions(save_version) {
    const loading_screen = document.getElementById("loading_screen_version_info");
    const current_version = get_game_version();
    let html_content = `Save game version: ${save_version || "none"}<br> Current game version: ${current_version}<br>`;
    if(save_version) {
      if(save_version === current_version) {
        html_content += "<div class='top_border'>No changes since the last time you played~</div>"
        } else if(is_a_older_than_b(save_version, current_version)) {
            html_content += "<div class='top_border'>Game has been updated since the last time you played, check the changelog for more details</div>";
        } else {
            html_content += "<div class='top_border'>Your save is from a newer version of the game. Continuing is likely to lead to multiple issues!</div>";
        }
    }

    set_HTML(loading_screen, html_content);
}

function set_loading_screen_progress(message) {
    loading_progress_div.innerText = message;
}

function hide_loading_text() {
    document.getElementById("loading_screen_loading_text").classList.add("fade");
}

function set_loading_screen_success() {
    const loading_screen_errors_field = document.getElementById("loading_screen_status");
    loading_screen_errors_field.classList.remove('loading_screen_status_warnings');
    loading_screen_errors_field.classList.add('loading_screen_status_good');

    loading_screen_errors_field.innerText = 'No issues in the loading process :)';
}

function set_loading_screen_errors_warning() {
    const loading_screen_errors_field = document.getElementById("loading_screen_status");
    loading_screen_errors_field.classList.remove('loading_screen_status_warnings');
    loading_screen_errors_field.classList.add('loading_screen_status_errors');

    loading_screen_errors_field.innerText = 'An error has occured on loading! Please open the browser console to check for details and then let the developer know!';
}

function set_loading_screen_warnings_warning() {
    const loading_screen_errors_field = document.getElementById("loading_screen_status");
    loading_screen_errors_field.classList.add('loading_screen_status_warnings');
    loading_screen_errors_field.innerText = "A potential issue has occured on loading. Please open the browser console to check for details.";
}

function show_play_button() {
    const play_button = document.getElementById("loading_screen_play_button");
    play_button.classList.remove("none_display");
    play_button.classList.add("fade_in");
}

function set_play_button_text(text) {
    const play_button = document.getElementById("loading_screen_play_button");
    play_button.innerText = text;
}

/**
 * Toggles a specificed class for target 'element', removing it from any other element that might have had it.
 * If 'siblings_only' is true, class will be removed only from siblings
 * @param {Object} params
 * @param {HTMLElement} params.element
 * @param {Boolean} [params.siblings_only]
 * @param {String} params.class_name
 */
function toggle_exclusive_class({element, siblings_only=false, class_name}) {
    const elems = siblings_only?element.parentNode.querySelectorAll(`.${class_name}`):document.getElementsByClassName(class_name);
    const has_class = element.classList.contains(class_name);
    for(let i = 0; i < elems.length; i++) {
        elems[i].classList.remove(class_name);
    }

    if(!has_class) {
        element.classList.add(class_name);
    }
}
function remove_class_from_all(class_name) {
    const elems = document.getElementsByClassName(class_name);
    while(elems.length > 0) {
        elems.item(0).classList.remove(class_name);
    }
}

function is_element_above_x(element, x) {
    const rect = element.getBoundingClientRect();
    const rect2 = x.getBoundingClientRect();

    return rect.bottom <= rect2.top;
}

export {
    update_displayed_mana,
    update_displayed_spells, update_displayed_spell_recasts,
    get_enemy_name_html,
    get_article,
    update_bestiary_entry_name,
    format_number,
    update_displayed_character_title,
    update_displayed_anchor_button,
    get_property_benefits,
    update_displayed_souls,
    update_limbo_screen,
    close_limbo_screen,
    fill_action_box,
    start_activity_animation, end_activity_animation,
    update_displayed_trader, update_displayed_trader_inventory, update_displayed_character_inventory, sort_displayed_inventory,
    create_item_tooltip,
    update_displayed_money,
    log_message,
    clear_action_div,
    update_displayed_normal_location, update_displayed_combat_location, update_displayed_garden,
    update_displayed_workers, update_displayed_stockpile, update_displayed_halls,
    log_loot, log_location_xp,
    update_displayed_equipment, update_displayed_health, update_displayed_stamina, update_displayed_stats, update_displayed_effects, update_displayed_effect_durations,
    capitalize_first_letter,
    format_money,
    update_displayed_time, update_displayed_temperature,
    update_displayed_character_xp,
    update_displayed_dialogue, update_displayed_textline_answer,
    exit_displayed_trade,
    start_activity_display, start_sleeping_display,
    create_new_skill_bar, update_displayed_skill_bar, update_displayed_skill_description, update_displayed_skill_level,
    update_displayed_skill_xp_gain,
    update_all_displayed_skills_xp_gain,
    clear_skill_bars,
    update_displayed_ongoing_activity,
    clear_skill_list,
    clear_message_log,
    remove_fast_travel_choice,
    create_new_bestiary_entry, update_bestiary_entry, update_bestiary_entry_killcount, clear_bestiary, update_bestiary_entry_tooltip,
    update_bestiary_unknown_entries, get_enemy_habitats, describe_spawn_conditions, get_zone_creatures_html,
    start_reading_display,
    sort_displayed_skills,
    update_displayed_xp_bonuses, update_displayed_stance_list, update_displayed_stamina_efficiency, 
    update_displayed_stance, update_displayed_faved_stances, update_stance_tooltip,
    update_gathering_tooltip,
    update_displayed_location_types,
    open_crafting_window, close_crafting_window,
    switch_crafting_recipes_page, switch_crafting_recipes_subpage,
    create_displayed_crafting_recipes, 
    update_displayed_component_choice, update_displayed_material_choice, 
    update_recipe_tooltip, update_displayed_crafting_recipes,
    update_item_recipe_visibility, update_item_recipe_tooltips,
    update_displayed_book, uncapitalize_first_letter,
    update_backup_load_button, update_other_save_load_button,
    start_game_action_display,
    set_game_action_finish_text,
    update_game_action_progress_bar, update_game_action_finish_button,
    update_displayed_storage, exit_displayed_storage, update_displayed_storage_inventory,
    update_location_icon, update_location_kill_count,
    skill_list,
    update_booklist_entry, booklist_entry_divs,
    add_quest_to_display, update_displayed_quest, update_displayed_quest_task, change_completed_quest_visibility,
    start_rain_animation, start_snow_animation, start_stars_animation, stop_background_animation,
    update_displayed_total_price,
    skill_category_order,
    update_export_button_tooltip,
    update_displayed_reputation,
    update_displayed_guilds,
    update_displayed_atlas,
    update_displayed_passage_departures,
    update_displayed_contracts,
    hide_loading_screen, set_loading_screen_versions, set_loading_screen_errors_warning, 
    set_loading_screen_progress, hide_loading_text, show_play_button, set_loading_screen_warnings_warning, set_play_button_text,
    create_floating_effect,
    update_fav_display,
    update_displayed_item_log,
    set_HTML,
    set_light_based_background_color,
    unassign_dynamic_messages,
    fill_character_bio, create_race_tooltip, create_height_tooltip, create_gender_tooltip,
    insert_HTML, clear_HTML_content,
    add_achievement_to_display, update_displayed_achievements, sort_displayed_achievements,
    remove_displayed_notification, notification_sources,
    dialogue_div_to_talkable
}