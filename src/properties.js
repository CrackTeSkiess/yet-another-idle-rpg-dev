"use strict";

/*
    property upgrades (data/property_upgrades.js): which upgrades the hero bought for each home, and what they do

    property_upgrade_state: {location_id: [upgrade ids]}, saved as "property_upgrades"; a regression resets it with the rest of
    the world, except for the homes "Soulbound deeds" keeps (build_regressed_save() in regression.js)

    crafting tiers are added straight to the home's crafting station when the upgrade is bought or loaded (each page load
    starts from the data's tiers, and a regression always reloads the page)
*/

import { property_upgrades } from "./data/property_upgrades.js";
import { locations } from "./data/locations.js";
import { character } from "./data/character.js";

const property_upgrade_state = {};

/**
 * @param {String} location_id
 * @returns {Array} ids of the upgrades bought for that home
 */
function get_property_upgrades(location_id) {
    return property_upgrade_state[location_id] || [];
}

/**
 * @param {String} location_id
 * @param {String} upgrade_id
 * @returns {Boolean}
 */
function has_property_upgrade(location_id, upgrade_id) {
    return get_property_upgrades(location_id).includes(upgrade_id);
}

/**
 * @param {String} location_id
 * @returns {Array} ids of the upgrades the home can take (bought or not)
 */
function get_available_property_upgrades(location_id) {
    return (locations[location_id]?.property?.upgrades || []).filter(upgrade_id => property_upgrades[upgrade_id]);
}

/**
 * @param {String} location_id
 * @returns {{sleep_multiplier: Number, wound_healing_minutes: Number|null, warm_sleep: Boolean, crafting_tiers: Object, worker_slots: Number}}
 *          the combined effects of the upgrades bought for that home
 */
function get_property_upgrade_effects(location_id) {
    const effects = {sleep_multiplier: 1, wound_healing_minutes: null, warm_sleep: false, crafting_tiers: {}, worker_slots: 0};
    get_property_upgrades(location_id).forEach(upgrade_id => {
        const upgrade_effects = property_upgrades[upgrade_id]?.effects;
        if(!upgrade_effects) {
            return;
        }
        if(upgrade_effects.sleep_multiplier) {
            effects.sleep_multiplier *= upgrade_effects.sleep_multiplier;
        }
        if(upgrade_effects.wound_healing_minutes) {
            effects.wound_healing_minutes = Math.min(effects.wound_healing_minutes ?? Infinity, upgrade_effects.wound_healing_minutes);
        }
        if(upgrade_effects.warm_sleep) {
            effects.warm_sleep = true;
        }
        if(upgrade_effects.worker_slots) {
            effects.worker_slots += upgrade_effects.worker_slots;
        }
        Object.keys(upgrade_effects.crafting_tiers || {}).forEach(category => {
            effects.crafting_tiers[category] = (effects.crafting_tiers[category] || 0) + upgrade_effects.crafting_tiers[category];
        });
    });
    return effects;
}

/**
 * @param {Object} material {item_id, count} or {material_type, count}
 * @returns {Function} (item) => Boolean
 */
function get_material_matcher(material) {
    if(material.item_id) {
        return item => item.id === material.item_id;
    }
    return item => item.material_type === material.material_type;
}

/**
 * @param {Object} material {item_id, count} or {material_type, count}
 * @returns {Number} how many matching items the hero carries
 */
function count_material_in_inventory(material) {
    const matches = get_material_matcher(material);
    return Object.values(character.getItems()).filter(stack => matches(stack.item)).reduce((sum, stack) => sum + stack.count, 0);
}

/**
 * @param {Object} material {item_id, count} or {material_type, count}
 * @returns {String} e.g. "20 pelts" or "10 Processed ironwood"
 */
function format_upgrade_material(material) {
    if(material.item_id) {
        return `${material.count} ${material.item_id}`;
    }
    const plural = material.count > 1 && !material.material_type.endsWith("s") ? "s" : "";
    return `${material.count} ${material.material_type}${plural}`;
}

/**
 * @param {String} location_id
 * @param {String} upgrade_id
 * @param {Object} [param2]
 * @param {Boolean} [param2.check_costs] also check money and materials
 * @returns {String|null} why it can't be bought now, or null
 */
function get_property_upgrade_obstacle(location_id, upgrade_id, {check_costs = true} = {}) {
    const location = locations[location_id];
    const upgrade = property_upgrades[upgrade_id];
    if(!location?.property || !upgrade || !get_available_property_upgrades(location_id).includes(upgrade_id)) {
        return "This home can't take that";
    }
    if(!location.isUnlocked()) {
        return `You don't own the ${location.name}`;
    }
    if(has_property_upgrade(location_id, upgrade_id)) {
        return `Your ${location.name} already has it`;
    }
    if(check_costs) {
        if(character.money < upgrade.price) {
            return "You can't afford it yet";
        }
        const missing = upgrade.materials.filter(material => count_material_in_inventory(material) < material.count);
        if(missing.length) {
            return `You need ${missing.map(material => format_upgrade_material(material)).join(", ")}`;
        }
    }
    return null;
}

/**
 * marks the upgrade as bought and applies what it changes on the home itself (crafting tiers)
 * @param {String} location_id
 * @param {String} upgrade_id
 */
function apply_property_upgrade(location_id, upgrade_id) {
    if(has_property_upgrade(location_id, upgrade_id)) {
        return;
    }
    property_upgrade_state[location_id] ||= [];
    property_upgrade_state[location_id].push(upgrade_id);

    const crafting = locations[location_id]?.crafting;
    const tiers = property_upgrades[upgrade_id]?.effects?.crafting_tiers || {};
    if(crafting) {
        Object.keys(tiers).forEach(category => {
            if(crafting.tiers[category] > 0) {
                crafting.tiers[category] += tiers[category];
            }
        });
    }
}

/**
 * @param {Object} data saved property_upgrades ({location_id: [upgrade ids]}); unknown homes and upgrades are skipped
 */
function load_property_upgrades(data) {
    Object.keys(data || {}).forEach(location_id => {
        if(!Array.isArray(data[location_id])) {
            return;
        }
        data[location_id].forEach(upgrade_id => {
            if(get_available_property_upgrades(location_id).includes(upgrade_id)) {
                apply_property_upgrade(location_id, upgrade_id);
            } else {
                console.warn(`Skipped the saved upgrade "${upgrade_id}" of "${location_id}", which can't take it`);
            }
        });
    });
}

export { property_upgrade_state, get_property_upgrades, has_property_upgrade, get_available_property_upgrades, get_property_upgrade_effects,
    get_property_upgrade_obstacle, apply_property_upgrade, load_property_upgrades, get_material_matcher, count_material_in_inventory,
    format_upgrade_material };
