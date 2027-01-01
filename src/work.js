"use strict";

/*
    magic at work (docs/magic.md, M7): active effects that help the hero's work, not their fights. An ActiveEffect takes `work`:
    - gathering: {activity_id | "all": time multiplier} (0.85: 15% faster), read by getActivityEfficiency() (models/location.js);
    - in_the_dark: the gathering multipliers only apply in a dark place (a location whose light level is "dark", or a "normal" one at night);
    - station_tiers: {category: bonus}, added to the tier of the station the hero crafts at (success chance and quality), up to
      config.max_station_tier, and only for a category the station has;
    - garden_growth: a multiplier of the garden's growth (garden.js).
    Spells give them (Light, Forge heart, Deep sight, Verdant touch, Quickened hands, in data/spells.js), and so can potions and food.
    The effects come from main.js through set_work_context_provider() ({active_effects, is_dark, equipment_work}), so this module imports
    nothing of it. equipment_work ({activity_id: time multiplier}) is what the work affixes of the worn equipment give (docs/affixes.md).
*/

import { config } from "./config.js";

let work_context_provider = () => ({active_effects: {}, is_dark: false, equipment_work: {}});

/**
 * @param {Function} provider returns {active_effects, is_dark}: the hero's active effects and whether their place is dark now
 */
function set_work_context_provider(provider) {
    work_context_provider = provider;
}

/**
 * @returns {Array} [{effect_id, work}] of the active effects that have a `work` part
 */
function get_active_work() {
    const {active_effects = {}} = work_context_provider() || {};
    return Object.keys(active_effects)
        .filter(effect_id => active_effects[effect_id]?.work && active_effects[effect_id].duration > 0)
        .map(effect_id => ({effect_id, work: active_effects[effect_id].work}));
}

/**
 * @param {String} activity_id an activities.js key (e.g. "mining")
 * @returns {Number} the multiplier of the gathering time from the active effects (1: none)
 */
function get_gathering_work_multiplier(activity_id) {
    const {is_dark = false, equipment_work = {}} = work_context_provider() || {};
    return get_active_work().reduce((multiplier, {work}) => {
        if(!work.gathering || (work.in_the_dark && !is_dark)) {
            return multiplier;
        }
        return multiplier * (work.gathering[activity_id] ?? 1) * (work.gathering.all ?? 1);
    }, equipment_work[activity_id] ?? 1);
}

/**
 * @param {String} activity_id
 * @returns {Boolean} whether the worn equipment's affixes speed up this gathering
 */
function is_gathering_quickened_by_equipment(activity_id) {
    const {equipment_work = {}} = work_context_provider() || {};
    return (equipment_work[activity_id] ?? 1) < 1;
}

/**
 * @param {String} activity_id
 * @returns {Array} [effect_id] of the active effects that speed up this gathering now (for the tooltip)
 */
function get_gathering_work_effects(activity_id) {
    const {is_dark = false} = work_context_provider() || {};
    return get_active_work()
        .filter(({work}) => work.gathering && (!work.in_the_dark || is_dark) && (work.gathering[activity_id] || work.gathering.all))
        .map(({effect_id}) => effect_id);
}

/**
 * @param {String} category a crafting category (crafting, forging, smelting, cooking, alchemy, butchering, woodworking)
 * @returns {Number} the tiers the active effects add to a station of that category
 */
function get_station_tier_bonus(category) {
    return get_active_work().reduce((bonus, {work}) => bonus + (work.station_tiers?.[category] || 0), 0);
}

/**
 * @param {Object} location a location with a crafting station (or none)
 * @param {String} category
 * @returns {Number} the station's tier for that category with the effects' bonus, up to config.max_station_tier; its own value (0 or none) if it has none
 */
function get_effective_station_tier(location, category) {
    const base = location?.crafting?.tiers?.[category];
    if(!(base > 0)) {
        //no station of that category: as it was (the recipes' default tier applies to an undefined one)
        return base;
    }
    return Math.max(base, Math.min(config.max_station_tier, base + get_station_tier_bonus(category)));
}

/**
 * @returns {Number} the multiplier of the garden's growth from the active effects (1: none)
 */
function get_garden_work_multiplier() {
    return get_active_work().reduce((multiplier, {work}) => multiplier * (work.garden_growth ?? 1), 1);
}

const work_keys = ["gathering", "in_the_dark", "station_tiers", "garden_growth"];

export { set_work_context_provider, get_gathering_work_multiplier, get_gathering_work_effects, get_station_tier_bonus,
         get_effective_station_tier, get_garden_work_multiplier, work_keys, is_gathering_quickened_by_equipment };
