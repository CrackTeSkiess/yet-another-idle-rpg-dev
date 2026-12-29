"use strict";
import { current_game_time, Game_Time, night_time } from "./game_time.js";
import { current_location } from "./main.js";
import { regions, get_location_region_id } from "./data/regions.js";
import { character } from "./data/character.js";
import { config } from "./config.js";
import { world_events, get_world_minutes } from "./data/world_events.js";

const base_temperature = 20; //in celsius

let previous_temperature_components;

const seasonal_temperature_modifiers = {
    Winter: -20,
    Spring: -5,
    Summer: 0,
    Autumn: -8,
};

const daytime_temperature_modifiers = {
    Plus: 3, //14:00
    Minus: -8, //5:00
};

//for additional pseudo-randomization
const daycount_temperature_modifier = {
    0: 0,
    1: -1,
    2: 0,
    3: -2,
    4: 3,
    5: 6,
    6: 1,
    7: -2,
    8: 0,
    9: -5,
    10: -1,
};

// 0: no rain; other: rain plus temperature modifier
const rain_cycle = {
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: -1,
    5: -2,
    6: -2,
    7: -2,
    8: 0,
    9: 0,
    10: 0,
    11: -1,
    12: 0,
};

/**
 * 
 * @param {Game_Time} time 
 * @returns {String} just 
 */
function get_temperature_peak_time(time) {
        if (time.hour >= 14 || time.hour < 5) return "Plus";
        else return "Minus";
}

/**
 * @param {Game_Time} time 
 * @returns {Object} {season, daytime, daycount, rain}: the parts of the temperature's change from the base, before a climate scales them
 */
function get_temperature_components(time) {
    return {
        season: seasonal_temperature_modifiers[time.getSeason()],
        daytime: daytime_temperature_modifiers[get_temperature_peak_time(time)],
        daycount: daycount_temperature_modifier[time.day_count%11],
        rain: rain_cycle[time.day_count%13],
    };
}

/**
 * @description the climate of a place (docs/world.md, W7): its own (a location's climate, which its zones share, W8: Thunderhead isle's
 *              storm), else its region's (data/regions.js, Region's climate), else none (the first world's)
 * @param {Object} location 
 * @returns {Object|null} {temperature, season_scale, day_scale, dry, always_rains, rain_events, sandstorms, ashfalls, ash_events, gales, gale_events}
 */
function get_climate(location = current_location) {
    if(!location) {
        return null;
    }
    const own = location.climate || location.parent_location?.climate;
    if(own) {
        return own;
    }
    return regions[get_location_region_id(location)]?.climate || null;
}

/**
 * @param {Object} components from get_temperature_components()
 * @param {Object|null} climate 
 * @returns {Number} the change from the base temperature, before the place's range modifier; without a climate, the sum of the parts
 */
function combine_temperature_components(components, climate) {
    return components.season * (climate?.season_scale ?? 1)
         + components.daytime * (climate?.day_scale ?? 1)
         + components.daycount
         + (climate?.dry ? 0 : components.rain);
}


function get_temperature_at(time) {
    if(!current_location) {
        throw new Error(`Cannot provide temperature when current_location is '${typeof current_location}'!`);
    }

    if(current_location?.is_temperature_static) {
        if(current_location.static_temperature !== null) {
           return current_location.static_temperature;
        } else {
            return base_temperature;
        }
    }
    
    const location_modifier = current_location.temperature_range_modifier; //modifier to how much it differs from base, applied before location's flat modifier

    if(isNaN(location_modifier)) {
        throw new Error(`Temperature modifier for "${current_location.name}" is not a number!`);
    }

    const climate = get_climate();
    let total_modifier = current_location.temperature_modifier + (climate?.temperature || 0)
                           + location_modifier*combine_temperature_components(get_temperature_components(time), climate);

    return base_temperature + total_modifier;
}

/**
 * @description the temperature of any place, unsmoothed (hired workers' sites, docs/workers.md: what grows on hot days); the same parts as
 *              get_temperature_at(), which reads the hero's place
 * @param {Object} location
 * @param {Game_Time} [time]
 * @returns {Number}
 */
function get_place_temperature(location, time = current_game_time) {
    if(!location) {
        return base_temperature;
    }
    const place = location.tags?.combat_zone && location.parent_location ? location.parent_location : location;
    if(place.is_temperature_static) {
        return place.static_temperature ?? base_temperature;
    }
    const climate = get_climate(place);
    return base_temperature + (place.temperature_modifier || 0) + (climate?.temperature || 0)
         + (place.temperature_range_modifier ?? 1) * combine_temperature_components(get_temperature_components(time), climate);
}

/**
 * @description calculates temperature in a simple deterministic manner, based on time of year, time of day, daycount, and location modifier
 */ 
function get_current_temperature() {
    return get_temperature_at(current_game_time);
}

/**
 * 
 * @returns temperature that's "smoothed" based on current temperature, temperature at next change and time between last and next change
 */
function get_current_temperature_smoothed() {

    if(!current_location) {
        return 0;
    }

    if(!previous_temperature_components) {
        previous_temperature_components = get_temperature_components(current_game_time);
    }

    let prev_temperature_time;
    let next_temperature_time;
    let total_minutes_betwen_changes;

    if(current_game_time.hour >= 14) {
        //next change is at 5 next day
        next_temperature_time = {hours: 5, days: 1};
        prev_temperature_time = {hour: 14};
        total_minutes_betwen_changes = 900;
        previous_temperature_components = get_temperature_components(current_game_time);
    } else if(current_game_time.hour < 5) {
        //next change is at 5 same day
        next_temperature_time = {hours: 5, days: 0};
        prev_temperature_time = {hour: 14};
        total_minutes_betwen_changes = 900;

    } else if(current_game_time.hour >= 5) {
        //next change is at 14
        next_temperature_time = {hours: 14, days: 0};
        prev_temperature_time = {hour: 5};
        total_minutes_betwen_changes = 540;
        previous_temperature_components = get_temperature_components(current_game_time);
    }

    if(current_location.is_temperature_static) {
        return current_location.static_temperature;
    }

    let minutes_passed;

    if(current_game_time.hour < prev_temperature_time.hour) {
        //day change occured
        minutes_passed = 60*(24-prev_temperature_time.hour + current_game_time.hour) + current_game_time.minute;
    } else {
        //no day change
        minutes_passed = 60*(current_game_time.hour-prev_temperature_time.hour) + current_game_time.minute;
    }

    const ratio = minutes_passed/total_minutes_betwen_changes;
    
    //grab the next temperature modifier at adequately incremented time
    const next_temperature_components = get_temperature_components(new Game_Time({
                                                        year: current_game_time.year,
                                                        month: current_game_time.month,
                                                        day: current_game_time.day + next_temperature_time.days,
                                                        hour: next_temperature_time.hours,
                                                        minute: 0,
                                                        day_count: current_game_time.day_count+next_temperature_time.days,
                                                    }));


    const location_modifier = current_location.temperature_range_modifier; //modifier to how much it differs from base, applied before location's flat modifier

    if(isNaN(location_modifier)) {
        throw new Error(`Temperature modifier for "${current_location.name}" is not a number!`);
    }

    //the climate of the place's region scales the parts (seasons, day and night, rain) and adds its own temperature (W7)
    const climate = get_climate();
    const previous_temperature_modifier = combine_temperature_components(previous_temperature_components, climate);
    const next_temperature_modifier = combine_temperature_components(next_temperature_components, climate);

    //calculate from prev, next and how close timewise it is, include location modifiers

    return Math.round(
            10*(
                base_temperature 
                + (current_location.temperature_modifier || 0) 
                + (climate?.temperature || 0)
                + location_modifier
                    * (previous_temperature_modifier
                        +
                        ratio*(next_temperature_modifier - previous_temperature_modifier)
              )))/10;
}

/**
 * based on a simple 13-long cycle; never in a dry climate (W7, the desert), always in a stormy one (W8, Thunderhead isle)
 */
function is_raining(location = current_location) {
    const climate = get_climate(location);
    if(climate?.always_rains) {
        return true;
    }
    if(climate?.dry) {
        return is_climate_rain_event(climate);
    }
    return is_rain_day(current_game_time.day_count);
}

/**
 * @param {Object} climate a region's climate
 * @param {Number} minutes_before how long ago it may have ended
 * @returns {Boolean} one of the climate's rain_events (world events, e.g. "The autumn rains") is under way, or ended less than minutes_before ago:
 *          the only rain a dry climate gets (only the event's dates count, not its conditions)
 */
function is_climate_rain_event(climate, minutes_before = 0) {
    const now = get_world_minutes(current_game_time);
    return (climate?.rain_events || []).some(id => {
        const event = world_events[id];
        return event && now >= event.getStartMinutes() && now < event.getEndMinutes() + minutes_before;
    });
}

/**
 * @param {Number} day_count 
 * @returns {Boolean} whether it rains on that day (the cycle is the same everywhere)
 */
function is_rain_day(day_count) {
    return rain_cycle[((day_count%13)+13)%13] < 0;
}

/**
 * @returns {Boolean} it rains, or it rained the day before (for what grows after rain, the condition weather.rained_recently)
 */
function has_rained_recently(location = current_location) {
    const climate = get_climate(location);
    if(climate?.always_rains) {
        return true;
    }
    if(climate?.dry) {
        return is_climate_rain_event(climate, 1440);
    }
    return is_rain_day(current_game_time.day_count) || is_rain_day(current_game_time.day_count - 1);
}

/**
 * @description sandstorms (docs/world.md, W7): a climate's sandstorms: {cycle, days, hours: {from, to}} blow on the days whose day_count
 *              modulo cycle is in days, between those hours, the same in every loop
 * @param {Number} day_count 
 * @param {Object} climate 
 * @returns {Boolean} whether that day has a sandstorm in that climate
 */
function is_sandstorm_day(day_count, climate = get_climate()) {
    const storms = climate?.sandstorms;
    if(!storms) {
        return false;
    }
    return storms.days.includes(((day_count % storms.cycle) + storms.cycle) % storms.cycle);
}

/**
 * @returns {Boolean} a sandstorm blows where the hero is (outside or not: the zones' spawns read it, weather.sandstorm)
 */
function is_sandstorm(location = current_location) {
    const climate = get_climate(location);
    if(!climate?.sandstorms || !is_sandstorm_day(current_game_time.day_count, climate)) {
        return false;
    }
    const {from, to} = climate.sandstorms.hours;
    return current_game_time.hour >= from && current_game_time.hour < to;
}

/**
 * @returns {Boolean} the hero is out in a sandstorm (gathering and exploring are slower)
 */
function is_hero_in_sandstorm() {
    return is_sandstorm() && !!current_location && !current_location.is_under_roof;
}

/**
 * @returns {Object|null} the next sandstorm where the hero is: {days, from, to} (days: 0 today), within two cycles; null without any
 */
function get_next_sandstorm() {
    const climate = get_climate();
    const storms = climate?.sandstorms;
    if(!storms) {
        return null;
    }
    for(let days = 0; days < 2 * storms.cycle; days++) {
        if(!is_sandstorm_day(current_game_time.day_count + days, climate)) {
            continue;
        }
        if(days === 0 && current_game_time.hour >= storms.hours.to) {
            continue;
        }
        return {days, from: storms.hours.from, to: storms.hours.to};
    }
    return null;
}

/**
 * @description ashfall (docs/world.md, W12): a climate's ashfalls: {cycle, days, hours: {from, to}} fall on the days whose day_count modulo
 *              cycle is in days, between those hours, the same in every loop, like sandstorms; and all day long while one of its ash_events
 *              (world events: the eruptions) is under way (only the event's dates count, like rain_events)
 * @param {Number} day_count
 * @param {Object} climate
 * @returns {Boolean} whether ash falls on that day in that climate, by its cycle
 */
function is_ash_day(day_count, climate = get_climate()) {
    const ash = climate?.ashfalls;
    if(!ash) {
        return false;
    }
    return ash.days.includes(((day_count % ash.cycle) + ash.cycle) % ash.cycle);
}

/**
 * @param {Object} climate
 * @returns {Boolean} one of the climate's ash_events (an eruption) is under way
 */
function is_climate_ash_event(climate) {
    const now = get_world_minutes(current_game_time);
    return (climate?.ash_events || []).some(id => {
        const event = world_events[id];
        return event && now >= event.getStartMinutes() && now < event.getEndMinutes();
    });
}

/**
 * @param {Object} location
 * @returns {Boolean} ash falls where the hero is (under a roof or not: the zones' spawns read it, weather.ashfall)
 */
function is_ashfall(location = current_location) {
    const climate = get_climate(location);
    if(!climate) {
        return false;
    }
    if(is_climate_ash_event(climate)) {
        return true;
    }
    if(!is_ash_day(current_game_time.day_count, climate)) {
        return false;
    }
    const {from, to} = climate.ashfalls.hours;
    return current_game_time.hour >= from && current_game_time.hour < to;
}

/**
 * @returns {Boolean} the hero is in an ashfall place (location type "ashfall") while ash falls on it, and breathes it: an ash ward (the stat
 *          ash_ward: a veil, a salve) keeps it out of their lungs and eyes (models/location.js, LocationType's is_active)
 */
function is_ashfall_now() {
    if(!current_location?.types?.some(type => type.type === "ashfall")) {
        return false;
    }
    return is_ashfall() && !(character?.getAshWard?.() > 0);
}

/**
 * @returns {Object|null} the next ashfall of the climate's cycle where the hero is: {days, from, to} (days: 0 today), within two cycles; null
 *          without any (the eruptions are world events, shown in the chronicle)
 */
function get_next_ashfall() {
    const climate = get_climate();
    const ash = climate?.ashfalls;
    if(!ash) {
        return null;
    }
    for(let days = 0; days < 2 * ash.cycle; days++) {
        if(!is_ash_day(current_game_time.day_count + days, climate)) {
            continue;
        }
        if(days === 0 && current_game_time.hour >= ash.hours.to) {
            continue;
        }
        return {days, from: ash.hours.from, to: ash.hours.to};
    }
    return null;
}

/**
 * @description gales (docs/world.md, W13): a climate's gales: {cycle, share} blow for the first share of each cycle of `cycle` minutes,
 *              counted from the first minute of the calendar, the same in every loop (like the Stir); and without a pause while one of its
 *              gale_events (world events: the tempest) is under way (only the event's dates count, like rain_events)
 * @param {Object} climate
 * @param {Number} [world_minute] minutes since the calendar's start (get_world_minutes())
 * @returns {Boolean} whether a gale of the climate's table blows at that minute
 */
function is_gale_minute(climate, world_minute = get_world_minutes(current_game_time)) {
    const gales = climate?.gales;
    if(!gales) {
        return false;
    }
    const minute = ((world_minute % gales.cycle) + gales.cycle) % gales.cycle;
    return minute < gales.cycle * gales.share;
}

/**
 * @param {Object} climate
 * @returns {Boolean} one of the climate's gale_events (the tempest) is under way
 */
function is_climate_gale_event(climate) {
    const now = get_world_minutes(current_game_time);
    return (climate?.gale_events || []).some(id => {
        const event = world_events[id];
        return event && now >= event.getStartMinutes() && now < event.getEndMinutes();
    });
}

/**
 * @param {Object} location
 * @returns {Boolean} a gale blows where the hero is (under a roof or not: the zones' spawns read it, weather.gale)
 */
function is_gale(location = current_location) {
    const climate = get_climate(location);
    if(!climate) {
        return false;
    }
    return is_climate_gale_event(climate) || is_gale_minute(climate);
}

/**
 * @returns {Boolean} the hero is in a gale place (location type "gale") while a gale blows on it, without a footing that holds against it
 *          (the stat gale_footing: a stormfeather cloak, the Windstep spell, a grip-balm) (models/location.js, LocationType's is_active)
 */
function is_gale_now() {
    if(!current_location?.types?.some(type => type.type === "gale")) {
        return false;
    }
    return is_gale() && !(character?.getGaleFooting?.() > 0);
}

/**
 * @returns {Object|null} where the hero is, the gale blowing now or the next one of the climate's table: {now, minutes, duration}
 *          (now: it blows, and minutes is how long it still blows; otherwise minutes until it rises); null without a table (the tempest is
 *          a world event, shown in the chronicle)
 */
function get_next_gale() {
    const climate = get_climate();
    const gales = climate?.gales;
    if(!gales) {
        return null;
    }
    const world_minute = get_world_minutes(current_game_time);
    const minute = ((world_minute % gales.cycle) + gales.cycle) % gales.cycle;
    const duration = gales.cycle * gales.share;
    if(minute < duration) {
        return {now: true, minutes: Math.ceil(duration - minute), duration};
    }
    return {now: false, minutes: Math.ceil(gales.cycle - minute), duration};
}

/**
 * @returns {Number} the temperature above which a scorching place weighs on the hero (W7): config.scorching_temperature, raised by
 *          the hero's heat tolerance (a sun hat, a veil, water)
 */
function get_scorching_threshold() {
    return config.scorching_temperature + (character?.getHeatTolerance?.() || 0);
}

/**
 * @returns {Boolean} the hero is in a scorching place (location type "scorching") while it's hot enough to scorch: by day; the desert's
 *          nights are cold, and the type then does nothing (models/location.js, LocationType's is_active)
 */
function is_scorching_now() {
    if(!current_location?.types?.some(type => type.type === "scorching")) {
        return false;
    }
    return get_current_temperature_smoothed() >= get_scorching_threshold();
}

/**
 * @returns {Number} the temperature at or below which a frozen place weighs on the hero (W9): config.frozen_temperature, lowered by the
 *          hero's cold tolerance (warm clothes, a fur coat, Cold resistance, a hot meal)
 */
function get_freezing_threshold() {
    return config.frozen_temperature - (character?.getColdTolerance?.() || 0);
}

/**
 * @returns {Boolean} the hero is in a frozen place (location type "frozen") while the cold reaches them: a hero warm enough for the
 *          weather walks on the ice as on the road (models/location.js, LocationType's is_active)
 */
function is_frozen_now() {
    if(!current_location?.types?.some(type => type.type === "frozen")) {
        return false;
    }
    return get_current_temperature_smoothed() <= get_freezing_threshold();
}

/**
 * @returns {Boolean} it rains and the hero isn't under a roof (gathering outside is slower, see rain_time_multiplier in activities.js)
 */
function is_hero_in_rain() {
    return is_raining() && !!current_location && !current_location.is_under_roof;
}

function get_current_light_level() {
    let light_level;
    if(current_location?.types && current_location.types.filter(t => t.type === "dark").length > 0) {
        light_level = get_current_light_level_for_roofed_location();
    } else {
        //calc based on how far it is from night start/end with 30 minute shift (if night ends at 4, calculate from 3:30, reaching max light level at 4:30)

        const time_dif_from_start = night_time.start*60 - (current_game_time.hour*60+current_game_time.minute) + 30;
        const time_dif_from_end = current_game_time.hour*60 + current_game_time.minute - night_time.end*60 + 30;

        let time_difference;
        if(time_dif_from_end > 0 && time_dif_from_end < 60) {
            time_difference = time_dif_from_end;
        } else if(time_dif_from_start > 0 && time_dif_from_start < 60) {
            time_difference = time_dif_from_start;
        } else {
            time_difference = current_game_time.hour >= night_time.start ? 0 : current_game_time.hour >= night_time.end ? 60 : 0;
        }
        light_level = 40 + time_difference; //technically (time_difference/60) * some scaling duration, but that value is currently also 60
    }

    return light_level;
}

function get_current_light_level_for_roofed_location() {
    let light_level = 100;
    let end_loop = false;
    for(let i = 0; i < current_location.types.length; i++) {
        if(end_loop) { 
            break;
        }

        if(current_location.types[i].type === "dark") {
            switch(current_location.types[i].stage) {
                case 1:
                    light_level = 40;
                    end_loop = true;
                    break;
                case 2:
                    light_level = 20;
                    end_loop = true;
                    break;
                case 3:
                    light_level = 0;
                    end_loop = true;
                    break;
                default:
                    light_level = 100;
                    end_loop = true;
                    break;
            }
        }
    }
    return light_level;
}

export {
    get_current_temperature_smoothed, get_place_temperature, is_raining, get_current_light_level, get_current_light_level_for_roofed_location,
    is_rain_day, has_rained_recently, is_hero_in_rain,
    get_climate, is_sandstorm, is_sandstorm_day, is_hero_in_sandstorm, get_next_sandstorm, get_scorching_threshold, is_scorching_now, get_freezing_threshold, is_frozen_now,
    is_ash_day, is_climate_ash_event, is_ashfall, is_ashfall_now, get_next_ashfall,
    is_gale_minute, is_climate_gale_event, is_gale, is_gale_now, get_next_gale,
};
