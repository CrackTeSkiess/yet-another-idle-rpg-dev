"use strict";

/*
    regional demand (docs/gameplay.md item 13): what each market region pays more or less for

    a rule matches an item that has one of its `tags` or whose `material_type` is in its `material_types`; the multipliers of
    all the rules that match (the region's, the season's and the weekly rush) are multiplied together

    the demand multiplies the price the hero sells at, after market saturation; buying prices move half as much
    (get_market_demand() with is_selling false), so buying in one region to sell in another pays little after the trader's margin

    weekly rush: each week, one region wants one material more; it's drawn from the week's number, so every loop has the same
    rushes, and the memory "Market rushes" lists the next ones in the limbo's chronicle

    nothing here is saved: the data is static and the rushes come from the date
*/

import { current_game_time } from "../game_time.js";
import { config } from "../config.js";
import { region_modules } from "./regions/index.js";

const market_demand = {
    "Village": [
        {tags: ["tool"], multiplier: 1.25},
        {tags: ["food"], multiplier: 1.15},
        {tags: ["amulet", "ring"], multiplier: 0.75},
    ],
    "Town": [
        {tags: ["amulet", "ring"], multiplier: 1.3},
        {material_types: ["fabric", "raw fabric"], multiplier: 1.2},
        {tags: ["book"], multiplier: 1.2},
        {material_types: ["raw meat"], multiplier: 0.8},
    ],
    "Slums": [
        {tags: ["medicine"], multiplier: 1.3},
    ],
    "Swamp": [
        {material_types: ["metal", "raw metal"], multiplier: 1.3},
        {material_types: ["pelt", "processed pelt", "piece of leather"], multiplier: 0.75},
        {material_types: ["healing herb", "culinary herb"], multiplier: 0.7},
    ],
};

/**
 * rules that apply in every region during some seasons
 */
const seasonal_demand = [
    {seasons: ["Winter"], material_types: ["pelt", "processed pelt"], multiplier: 1.2},
    {seasons: ["Winter"], tags: ["food"], multiplier: 1.15},
];

/**
 * materials a weekly rush can be about
 */
const market_rush_materials = [
    "pelt", "processed pelt", "piece of leather", "bone", "animal tooth", "raw metal", "metal", "raw wood", "wood", "coal",
    "healing herb", "culinary herb", "disinfectant herb", "raw fabric", "fabric", "meat", "small fish", "medium fish", "fat", "stone brick",
];

const market_rush_regions = Object.keys(market_demand);

//the markets of the regions added from W5 on (data/regions/index.js); added after the rush regions, so the weekly rushes stay what they were
region_modules.forEach(module => Object.keys(module.market_demand || {}).forEach(region => {
    market_demand[region] = [...(market_demand[region] || []), ...module.market_demand[region]];
}));

/**
 * @param {Object} rule
 * @param {Item} item
 * @returns {Boolean}
 */
function does_demand_rule_match(rule, item) {
    if(rule.tags?.some(tag => item.tags?.[tag])) {
        return true;
    }
    if(item.material_type && rule.material_types?.includes(item.material_type)) {
        return true;
    }
    return false;
}

/**
 * @param {Number} [day_count] defaults to the current day
 * @returns {Number} the week's number, from 0 (the first week of the world)
 */
function get_market_week(day_count = current_game_time.day_count) {
    return Math.max(0, Math.floor((day_count - 1) / 7));
}

/**
 * a small integer hash, so that each week gets the same rush in every loop
 * @param {Number} week
 * @returns {Number} an unsigned 32-bit integer
 */
function hash_week(week) {
    let h = Math.imul(week + 0x9e3779b9, 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
}

/**
 * @param {Number} [week] defaults to the current week
 * @returns {{week: Number, region: String, material_type: String, multiplier: Number}}
 */
function get_market_rush(week = get_market_week()) {
    const hash = hash_week(week);
    return {
        week,
        region: market_rush_regions[hash % market_rush_regions.length],
        material_type: market_rush_materials[(hash >>> 8) % market_rush_materials.length],
        multiplier: config.market_rush_multiplier,
    };
}

/**
 * @param {Number} [week] defaults to the current week
 * @returns {Number} day_count of the first day of that week
 */
function get_market_week_start(week = get_market_week()) {
    return week * 7 + 1;
}

/**
 * @param {Object} param0
 * @param {Item} param0.item
 * @param {String} param0.region market region
 * @param {Boolean} [param0.is_selling] true when the hero sells; buying prices move half as much
 * @param {String} [param0.season] defaults to the current one
 * @param {Number} [param0.week] defaults to the current one
 * @returns {Number} price multiplier (1 when nothing matches)
 */
function get_market_demand({item, region, is_selling = true, season = current_game_time.getSeason(), week} = {}) {
    if(!item || !region || !market_demand[region]) {
        return 1;
    }

    let demand = 1;
    for(const rule of market_demand[region]) {
        if(does_demand_rule_match(rule, item)) {
            demand *= rule.multiplier;
        }
    }
    for(const rule of seasonal_demand) {
        if(rule.seasons.includes(season) && does_demand_rule_match(rule, item)) {
            demand *= rule.multiplier;
        }
    }
    const rush = get_market_rush(week);
    if(rush.region === region && item.material_type === rush.material_type) {
        demand *= rush.multiplier;
    }

    demand = Math.min(config.market_demand_max, Math.max(config.market_demand_min, demand));

    if(!is_selling) {
        demand = 1 + (demand - 1) / 2;
    }
    return demand;
}

/**
 * @param {Item} item
 * @param {String} region
 * @returns {Boolean} if the current weekly rush is about this item in that region
 */
function is_item_in_market_rush(item, region) {
    const rush = get_market_rush();
    return !!region && rush.region === region && item?.material_type === rush.material_type;
}

/**
 * @param {Number} count how many weeks
 * @param {Number} [from_week] defaults to the current one
 * @returns {Array} rushes of the next weeks, the current one first
 */
function get_next_market_rushes(count, from_week = get_market_week()) {
    const rushes = [];
    for(let i = 0; i < count; i++) {
        rushes.push(get_market_rush(from_week + i));
    }
    return rushes;
}

export { market_demand, seasonal_demand, market_rush_materials, get_market_demand, get_market_rush, get_market_week, get_market_week_start,
    get_next_market_rushes, is_item_in_market_rush, does_demand_rule_match };
