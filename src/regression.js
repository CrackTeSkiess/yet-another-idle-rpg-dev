"use strict";

import { config } from "./config.js";
import { soul_upgrades } from "./data/soul_upgrades.js";

/*
    regression: the cracked hourglass the hero wakes up with can send them back to that awakening

    souls are gathered from kills during a loop and only get stored when the hourglass is turned;
    stored souls are spent on permanent upgrades (data/soul_upgrades.js) in the limbo, between two loops

    regressing keeps skills and knowledge (recipes, books, bestiary, achievements...), everything else is reset;
    material things (money, items, properties) only survive through "Soulbound" upgrades (see get_kept_material);
    it's done by starting a fresh game and merging the kept parts of the previous save into it (see build_regressed_save)
*/

const regression_state = {
    loop_souls: 0,   //gathered in the current loop, not spendable yet
    stored_souls: 0, //spendable in the limbo
    total_souls: 0,  //all souls ever stored
    loop_count: 0,
    upgrades: {},    //upgrade_id: level
    is_in_limbo: false,
};

/**
 * @param {Number} rank enemy rank
 * @param {Number} lifetime_kills how many of that enemy were killed before, in all loops
 * @returns {Number} souls for killing it, before the soul gain multiplier
 */
function get_souls_for_kill({rank, lifetime_kills}) {
    const base = (rank || 1) ** 2;
    const decay = Math.max(config.soul_kill_decay_floor, 1 / (1 + lifetime_kills / config.soul_kill_decay_scale));
    const first_kill_bonus = lifetime_kills === 0 ? base * config.soul_first_kill_multiplier : 0;
    return base * decay + first_kill_bonus;
}

function get_upgrade_level(upgrade_id) {
    return regression_state.upgrades[upgrade_id] || 0;
}

function get_soul_gain_multiplier() {
    let multiplier = 1;
    Object.keys(regression_state.upgrades).forEach(upgrade_id => {
        multiplier *= soul_upgrades[upgrade_id]?.getBonus(get_upgrade_level(upgrade_id)).soul_gain || 1;
    });
    return multiplier;
}

function add_loop_souls(souls) {
    regression_state.loop_souls += souls * get_soul_gain_multiplier();
}

/**
 * @returns {Number|null} cost of the next level, or null if the upgrade is maxed or doesn't exist
 */
function get_upgrade_cost(upgrade_id) {
    const upgrade = soul_upgrades[upgrade_id];
    if(!upgrade || get_upgrade_level(upgrade_id) >= upgrade.max_level) {
        return null;
    }
    return upgrade.getCost(get_upgrade_level(upgrade_id));
}

/**
 * @returns {Boolean} whether it was bought
 */
function buy_upgrade(upgrade_id) {
    const cost = get_upgrade_cost(upgrade_id);
    if(cost === null || cost > regression_state.stored_souls) {
        return false;
    }
    regression_state.stored_souls -= cost;
    regression_state.upgrades[upgrade_id] = get_upgrade_level(upgrade_id) + 1;
    return true;
}

/**
 * @returns {Array} bonuses of all bought upgrades, each {stats, xp_multipliers}, ready to be added to the hero
 */
function get_upgrade_bonuses() {
    return Object.keys(regression_state.upgrades)
        .filter(upgrade_id => soul_upgrades[upgrade_id])
        .map(upgrade_id => {
            const {stats, xp_multipliers} = soul_upgrades[upgrade_id].getBonus(get_upgrade_level(upgrade_id));
            return {stats, xp_multipliers};
        });
}

/**
 * @param {Object} upgrades upgrade_id: level, as in regression_state.upgrades
 * @returns {Object} what material things a regression keeps: {money: share from 0 to 1, equipment, storage, properties: Boolean}
 */
function get_kept_material(upgrades = regression_state.upgrades) {
    const kept = {money: 0, equipment: false, storage: false, properties: false};
    Object.keys(upgrades || {}).forEach(upgrade_id => {
        const keeps = soul_upgrades[upgrade_id]?.getBonus(upgrades[upgrade_id] || 0).keeps;
        if(!keeps) {
            return;
        }
        kept.money = Math.min(1, kept.money + (keeps.money || 0));
        kept.equipment ||= !!keeps.equipment;
        kept.storage ||= !!keeps.storage;
        kept.properties ||= !!keeps.properties;
    });
    return kept;
}

/**
 * moves souls of the current loop to the stored ones and marks the start of a new loop; called right before regressing
 */
function close_loop() {
    const souls = Math.floor(regression_state.loop_souls);
    regression_state.stored_souls += souls;
    regression_state.total_souls += souls;
    regression_state.loop_souls = 0;
    regression_state.loop_count += 1;
    regression_state.is_in_limbo = true;
    return souls;
}

function load_regression_state(saved) {
    Object.assign(regression_state, {loop_souls: 0, stored_souls: 0, total_souls: 0, loop_count: 0, upgrades: {}, is_in_limbo: false}, saved || {});
}

//save keys that survive a regression; everything else comes from the fresh game
const kept_save_keys = [
    //statistics
    "total_playtime", "total_deaths", "total_crafting_attempts", "total_crafting_successes", "total_kills", "total_crits_done",
    "total_crits_taken", "total_hits_done", "total_hits_taken", "strongest_hit", "gathered_materials",
    //knowledge
    "books", "enemy_killcount", "item_log", "picked_textlines", "claimed_item_count_rewards",
    //preferences
    "language", "options", "message_filters", "skill_list_state", "skill_category_order", "are_finished_quests_hidden",
    "favourite_consumables", "favourite_items", "favourite_locations", "faved_stances",
    //real time based
    "last_rewarded_export",
    "regression",
];
//availability categories that survive a regression: known recipes, finished achievements and learned stances
//locations are not kept, so bought properties (which are just unlocked locations) are lost along with the rest of the world,
//unless "Soulbound deeds" is bound
const kept_availability_categories = ["recipe", "achievement", "stance"];
//who the hero is
const kept_character_keys = ["name", "titles", "selected_title", "bio"];

/**
 * @param {Object} fresh save data of a new game
 * @param {Object} previous save data from right before regressing
 * @param {String} hero_id key of the hero in save_data.levels.person
 * @param {Array} property_ids ids of locations that are properties, kept if "Soulbound deeds" is bound
 * @returns {Object} save data of the new loop: the fresh game, with skills and knowledge of the previous one,
 *                   and the material things that soul upgrades bound in earlier limbos keep
 */
function build_regressed_save({fresh, previous, hero_id, property_ids = []}) {
    const save = structuredClone(fresh);

    kept_save_keys.forEach(key => {
        if(key in previous) {
            save[key] = structuredClone(previous[key]);
        }
    });

    save.availabilities ||= {};
    kept_availability_categories.forEach(category => {
        if(previous.availabilities?.[category]) {
            save.availabilities[category] = structuredClone(previous.availabilities[category]);
        }
    });

    save.character ||= {};
    kept_character_keys.forEach(key => {
        if(key in (previous.character || {})) {
            save.character[key] = structuredClone(previous.character[key]);
        }
    });

    save.global_flags ||= {};
    save.global_flags.is_hero_created = previous.global_flags?.is_hero_created ?? save.global_flags.is_hero_created;

    //skills are kept, hero level is not
    const previous_skills = previous.levels?.person?.[hero_id]?.skill_xp;
    if(previous_skills && save.levels?.person?.[hero_id]) {
        save.levels.person[hero_id].skill_xp = structuredClone(previous_skills);
    }

    //material things are lost, unless kept by soul upgrades; previous.regression has the upgrades bound before this regression
    const kept = get_kept_material(previous.regression?.upgrades);
    if(kept.money > 0) {
        save.character.money = (save.character.money || 0) + Math.floor((previous.character?.money || 0) * kept.money);
    }
    if(kept.equipment && previous.character?.equipment) {
        save.character.equipment ||= {};
        Object.keys(previous.character.equipment).forEach(slot => {
            if(previous.character.equipment[slot]) {
                save.character.equipment[slot] = structuredClone(previous.character.equipment[slot]);
            }
        });
    }
    if(kept.storage && previous.inventories?.storage) {
        save.inventories ||= {};
        save.inventories.storage = structuredClone(previous.inventories.storage);
    }
    if(kept.properties) {
        save.availabilities.location ||= {};
        property_ids.forEach(property_id => {
            //the location itself is the ownership, its bed and crafting station have their own availabilities
            [property_id, property_id + ":housing", property_id + ":crafting"].forEach(availability_id => {
                if(previous.availabilities?.location?.[availability_id] !== undefined) {
                    save.availabilities.location[availability_id] = previous.availabilities.location[availability_id];
                }
            });
        });
    }

    return save;
}

export {
    regression_state,
    get_souls_for_kill, add_loop_souls, get_soul_gain_multiplier,
    get_upgrade_level, get_upgrade_cost, buy_upgrade, get_upgrade_bonuses, get_kept_material,
    close_loop, load_regression_state, build_regressed_save,
};
