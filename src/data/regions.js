"use strict";

import { region_modules } from "./regions/index.js";
import { is_night } from "../game_time.js";

/*
    regions of the atlas (docs/world.md, W1): every place of the world belongs to one

    a safe place names its region (SafeLocation's region); a combat zone or a challenge belongs to the region of its
    parent location, unless it names one of its own (see get_location_region_id())

    a region is not a market region: only settlements have a reputation and market rules (market_region, get_location_region()
    in data/locations.js); a region of the atlas only groups places

    id: key of regions
    name, description: translation keys
    classes: {from, to}, monster class ids; the creatures of the region's combat zones (not its challenges) must be inside them
    hub: id of the safe place of the region that the atlas measures travel times to
    first_visit_souls: the first visit of the region in all lives gives config.region_first_visit_soul_multiplier × the highest soul
        value of its creatures (regression_state.visited_regions); off for the regions of the world as it was before W1, whose
        first clears already pay
    achievements: ids of its achievements, which the atlas counts
    climate (W7): the region's own weather, read by weather.js for its places (none: the first world's):
        temperature: added to its places' temperature
        season_scale, day_scale: how much the seasons and the hours move it (1: as in the first world; the desert: mild seasons, wide
            days and nights)
        dry: no rain, except while one of rain_events (world event ids) is under way, by its dates (the desert's autumn rains)
        sandstorms: {cycle, days, hours: {from, to}}: storms on the days whose day_count modulo cycle is in days, between those hours
        ashfalls: {cycle, days, hours: {from, to}}: ash falls the same way (W12), and all day long during the climate's ash_events (world events)
    timeless (W11): no day or night there (the Underdeep, under the earth): its places are never in the night's dark (is_night_at()), the
        clock shows the deep's own rhythm instead of the time of day (the Stir, stir.js), and no condition of its places, ways, zones,
        actions, activities or discoveries may read the hour, the season, the day of the week or the moon (the verifier checks it)
    clock_text (W14): a translation key the clock shows in a timeless region in place of the Stir (the Unwound lands, where the hours
        stopped)
    school_bonuses (W14): {school: {mana_cost, power, duration}}, multipliers to the spells of a school cast in the region's places
        (get_place_school_bonus(), read by magic.js): in the Unwound lands, Chronomancy is cheaper and stronger
    closed_to_workers (docs/workers.md, H1): a text key saying why hired workers can't be sent to its places (the Unwound lands: broken
        time holds no one but a looper); null: they can

    the atlas (journal) lists the regions the hero is in, has visited in any life (regression_state.visited_regions), has heard of
    (rewards.rumours, regression_state.region_rumours) or has a place unlocked in
*/

class Region {
    constructor({id, name, description, classes, hub, first_visit_souls = false, achievements = [], charted_memory = null, charted_achievement = null,
                 climate = null, timeless = false, clock_text = null, school_bonuses = {}, closed_to_workers = null}) {
        this.id = id;
        this.closed_to_workers = closed_to_workers; //a text key: why hired workers can't be sent there (docs/workers.md), null: they can
        this.climate = climate;
        this.timeless = timeless; //no day or night there (W11)
        this.clock_text = clock_text; //what the clock shows there, if it's timeless and not the Stir (W14)
        this.school_bonuses = school_bonuses; //{school: {mana_cost, power, duration}} (W14)
        //the achievement given with the charted memory (docs/world.md, W5)
        this.charted_achievement = charted_achievement;
        //exploration (docs/world.md, W2): the memory given once every discovery of the region is charted; with it, arriving at one of its
        //places finds there at once what was charted (main.js, find_charted_discoveries())
        this.charted_memory = charted_memory;
        this.name = name;
        this.description = description;
        this.classes = classes;
        this.hub = hub;
        this.first_visit_souls = first_visit_souls;
        this.achievements = achievements; //ids of the region's achievements, counted in the atlas
    }
}

const regions = {};

//the world as it was before W1, in eleven regions
regions["Village"] = new Region({
    charted_memory: "Charted village",
    name: "region village name",
    description: "region village desc",
    classes: {from: "F", to: "D"},
    hub: "Village",
});
regions["Caves"] = new Region({
    charted_memory: "Charted caves",
    name: "region caves name",
    description: "region caves desc",
    classes: {from: "F", to: "B"},
    hub: "Nearby cave",
});
regions["Mountains"] = new Region({
    charted_memory: "Charted mountains",
    name: "region mountains name",
    description: "region mountains desc",
    classes: {from: "E", to: "S"},
    hub: "Mountain camp",
});
regions["Forest road"] = new Region({
    charted_memory: "Charted forest road",
    name: "region forest road name",
    description: "region forest road desc",
    classes: {from: "F", to: "B"},
    hub: "Forest road",
});
regions["Town"] = new Region({
    name: "region town name",
    description: "region town desc",
    classes: {from: "D", to: "C"},
    hub: "Town square",
});
regions["Slums"] = new Region({
    charted_memory: "Charted slums",
    name: "region slums name",
    description: "region slums desc",
    classes: {from: "F", to: "D"},
    hub: "Slums",
});
regions["River"] = new Region({
    name: "region river name",
    description: "region river desc",
    classes: {from: "C", to: "B"},
    hub: "Riverbank",
});
regions["Swamp"] = new Region({
    name: "region swamp name",
    description: "region swamp desc",
    classes: {from: "A", to: "A"},
    hub: "Swampland tribe",
});
regions["Motherwood"] = new Region({
    charted_memory: "Charted Motherwood",
    name: "region motherwood name",
    description: "region motherwood desc",
    classes: {from: "D", to: "S"},
    hub: "Motherwood",
});
regions["Starfall crater"] = new Region({
    name: "region starfall crater name",
    description: "region starfall crater desc",
    classes: {from: "A", to: "S"},
    hub: "Starfall crater",
});
regions["Hollow of ages"] = new Region({
    name: "region hollow of ages name",
    description: "region hollow of ages desc",
    classes: {from: "S", to: "S"},
    hub: "Hollow of ages",
});

//the Undercroft (docs/world.md, W4): a hundred floors under the town, from F to S; its hub is its landing camp
regions["Undercroft"] = new Region({
    name: "region undercroft name",
    description: "region undercroft desc",
    classes: {from: "F", to: "S"},
    hub: "Undercroft landing",
    achievements: ["Delver", "Deep delver", "Abyss walker", "Heart of the Undercroft"],
});

//the regions added from W5 on, each in its own module (data/regions/index.js)
region_modules.forEach(module => {
    if(module.region) {
        regions[module.region.id] = new Region(module.region);
    }
});

Object.keys(regions).forEach(region_id => {
    regions[region_id].id = region_id;
});

/**
 * @param {Object} location a location object (not an id)
 * @returns {String|undefined} id of the region it belongs to: its own, or that of its parent location (combat zones and challenges)
 */
function get_location_region_id(location) {
    for(let depth = 0; location && depth < 5; depth++) {
        if(location.region) {
            return location.region;
        }
        location = location.parent_location;
    }
    return undefined;
}

/**
 * @param {Object} location
 * @returns {Boolean} it's in a region without day or night (W11: the Underdeep)
 */
function is_timeless_place(location) {
    return !!regions[get_location_region_id(location)]?.timeless;
}

/**
 * @param {Object} location
 * @param {Object} [time] current_game_time by default
 * @returns {Boolean} it's night there: night above (is_night()), and not in a timeless region, where no night falls
 */
function is_night_at(location, time) {
    return !is_timeless_place(location) && is_night(time);
}

/**
 * @param {Object} location
 * @returns {String|null} translation key of what the clock shows there in place of the Stir (W14), if its region is timeless and has one
 */
function get_place_clock_text(location) {
    const region = regions[get_location_region_id(location)];
    return region?.timeless && region.clock_text || null;
}

/**
 * @param {Object} location
 * @param {String} school skill id of a school of magic
 * @returns {{mana_cost: Number, power: Number, duration: Number}} multipliers to that school's spells cast there (W14), 1 when none
 */
function get_place_school_bonus(location, school) {
    const bonus = regions[get_location_region_id(location)]?.school_bonuses?.[school] || {};
    return {mana_cost: bonus.mana_cost ?? 1, power: bonus.power ?? 1, duration: bonus.duration ?? 1};
}

export { Region, regions, get_location_region_id, is_timeless_place, is_night_at, get_place_clock_text, get_place_school_bonus };
