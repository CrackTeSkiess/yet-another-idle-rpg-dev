"use strict";

/*
    hired workers who gather while the hero does something else (docs/workers.md)

    halls (data/workers.js) offer a few candidates a week, drawn from a fixed table (a hash of the hall, the week and the slot, like the
    market rushes), so the same people come in the same week of every loop; a hired one is gone from the hall until the next week

    a worker is sent (from the journal's "Workers" tab) to a gathering activity of a place the hero has opened, walks there by the
    fastest open way (find_plain_route() in pathfinding.js, without the hero's travel skills; the purse pays the tolls and fares), works
    during the shift (config.worker_shift) with the hero's formula at their own level (get_gathering_efficiency() in models/location.js),
    slower by config.worker_time_multiplier, slowed by the rain and sandstorms of the site, and puts the finds in the site's stockpile
    (worker_state.stockpiles), which the hero collects there

    pay is piecework: each find takes config.worker_piece_share of its base value from the purse (coin left at a hall); a worker whose find
    can't be paid stops ("unpaid") and leaves after config.worker_unpaid_days days without pay; a full stockpile, a closed activity and an
    active hazard of the place (config.worker_hazard_types) idle them

    main.js ties it to the game: tick_workers() is called from update_timer(), hiring, sending, collecting and the purse go through main.js
    (money, messages, the inventory), and the state is saved as "workers"; a regression resets it with the rest of the world
*/

import { config } from "./config.js";
import { worker_halls, worker_names, worker_traits } from "./data/workers.js";
import { locations } from "./data/locations.js";
import { activities } from "./activities.js";
import { item_templates, getItem, getItemFromKey } from "./items.js";
import { character } from "./data/character.js";
import { current_game_time } from "./game_time.js";
import { regions, get_location_region_id } from "./data/regions.js";
import { process_conditions } from "./conditions.js";
import { random_range } from "./misc.js";
import { get_gathering_efficiency, get_skill_range_modifier } from "./models/location.js";
import { is_raining, is_sandstorm, is_ashfall, is_gale, get_place_temperature } from "./weather.js";

const worker_state = {
    next_id: 1,
    hired: [], //see create_worker()
    purse: 0, //coin left at the halls, which pays the piecework, tolls and fares
    stockpiles: {}, //location_id: {item_key: count}
    halls: {}, //hall_id: {week, hired_seeds: [seeds hired from it that week]}
    haul_orders: {}, //location_id: true: carters take that site's stockpile to the chest at config.haul_hours (H3)
    hauls: [], //loads on their way to the chest: [{id, from, to, minutes_left, items: [{item_key, count}]}]
    next_haul_id: 1,
    last_haul_stamp: null, //day_count * 24 + hour of the last haul hour handled, so that it's handled once
    employed_minutes: 0, //minutes of this life with at least one worker employed (H4: "Familiar faces" after config.familiar_faces_days)
};

//not saved: the efficiency of each worker at their site, recomputed each in-game hour, on a level-up, on a change of tool or site
const efficiency_cache = {};
//not saved: the sites whose full stockpile was already told
const full_stockpiles_told = {};

/**
 * @param {Number} [day_count]
 * @returns {Number} the week, as the guild boards count them (contracts.js)
 */
function get_worker_week(day_count = current_game_time.day_count) {
    return Math.floor((day_count - 1) / 7);
}

/**
 * @param {String} text
 * @returns {Number} a 32 bit hash of the text (FNV-1a, then mixed)
 */
function hash_text(text) {
    let hash = 0x811c9dc5;
    for(let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
    hash ^= hash >>> 16;
    return hash >>> 0;
}

/**
 * @param {Number} seed
 * @returns {Function} () => a number in [0, 1), the same sequence for the same seed
 */
function seeded_random(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function get_grade_index(grade) {
    return config.worker_grades.indexOf(grade);
}

/**
 * @param {WorkerHall} hall
 * @param {Object} context get_context()
 * @returns {Boolean} whether the hall can be used now
 */
function is_hall_open(hall, context) {
    return !!process_conditions([hall.conditions || {}], context);
}

/**
 * @param {WorkerHall} hall
 * @param {Object} context get_context()
 * @returns {Number} index (config.worker_grades) of the highest grade the hall offers now, below its lowest when it offers none
 */
function get_hall_max_grade_index(hall, context) {
    const from = get_grade_index(hall.grades.from);
    let max = get_grade_index(hall.grades.to);
    if(hall.guild) {
        const rank = character.getGuildMemberComponent().getGuildRank({guild_id: hall.guild});
        max = Math.min(max, Math.min(rank, config.worker_grades.length - 1));
    }
    for(let index = from + 1; index <= max; index++) {
        const conditions = hall.grade_conditions?.[config.worker_grades[index]];
        if(conditions && !process_conditions([conditions], context)) {
            return index - 1;
        }
    }
    return max;
}

/**
 * @param {WorkerHall} hall
 * @returns {Object} {names, family_names} the hall draws its candidates' names from
 */
function get_hall_names(hall) {
    const region_names = worker_names[hall.region] || worker_names.default;
    return {
        names: hall.names || region_names.names || worker_names.default.names,
        family_names: hall.family_names || region_names.family_names || worker_names.default.family_names,
    };
}

/**
 * @param {Function} random from seeded_random(), after the draws of the grade, skill, level and name
 * @param {String} grade
 * @param {Number} level at hire
 * @returns {Object} {potential, trait} (H2), drawn after the rest so that the H1 draws stay the same
 */
function draw_growth(random, grade, level) {
    const [lowest, highest] = config.worker_grade_potentials[grade];
    const drawn = lowest + Math.floor(random() * (highest - lowest + 1));
    const potential = Math.min(config.worker_max_level, Math.max(level, drawn));
    const trait_ids = Object.keys(worker_traits);
    const trait = random() < config.worker_trait_chance ? trait_ids[Math.floor(random() * trait_ids.length)] : null;
    return {potential, trait};
}

/**
 * @param {Number} seed a candidate's
 * @param {String} grade
 * @param {Number} level
 * @returns {Object} {potential, trait} that candidate was drawn with (for workers hired before H2)
 */
function get_growth_from_seed(seed, grade, level) {
    const random = seeded_random(seed);
    for(let i = 0; i < 5; i++) {
        random(); //grade, skill, level, name, family name
    }
    return draw_growth(random, grade, level);
}

/**
 * @param {Object} param0
 * @param {String} param0.hall_id
 * @param {Number} param0.week
 * @param {Number} param0.slot
 * @param {Number} param0.max_grade_index the highest grade the hall offers now
 * @returns {Object} the candidate of that slot that week: {seed, hall, slot, week, name, grade, skill_id, level, potential, trait, fee}
 */
function draw_candidate({hall_id, week, slot, max_grade_index}) {
    const hall = worker_halls[hall_id];
    const seed = hash_text(`${hall_id}|${week}|${slot}`);
    const random = seeded_random(seed);
    const from = get_grade_index(hall.grades.from);
    const grade = config.worker_grades[from + Math.floor(random() * (Math.max(from, max_grade_index) - from + 1))];
    const skill_id = hall.skills[Math.floor(random() * hall.skills.length)];
    const [lowest, highest] = config.worker_grade_levels[grade];
    const level = lowest + Math.floor(random() * (highest - lowest + 1));
    const {names, family_names} = get_hall_names(hall);
    const name = `${names[Math.floor(random() * names.length)]} ${family_names[Math.floor(random() * family_names.length)]}`;
    const {potential, trait} = draw_growth(random, grade, level);
    return {seed, hall: hall_id, slot, week, name, grade, skill_id, level, potential, trait, fee: config.worker_hiring_fees[grade]};
}

/**
 * @param {String} hall_id
 * @param {Object} context get_context()
 * @param {Number} [week]
 * @returns {Array} the hall's candidates this week ({...draw_candidate(), hired}), none when the hall is closed
 */
function get_hall_candidates(hall_id, context, week = get_worker_week()) {
    const hall = worker_halls[hall_id];
    if(!hall || !is_hall_open(hall, context)) {
        return [];
    }
    const max_grade_index = get_hall_max_grade_index(hall, context);
    if(max_grade_index < get_grade_index(hall.grades.from)) {
        return [];
    }
    const hall_record = worker_state.halls[hall_id];
    const hired_seeds = hall_record?.week === week ? hall_record.hired_seeds : [];
    const candidates = [];
    for(let slot = 0; slot < hall.count; slot++) {
        const candidate = draw_candidate({hall_id, week, slot, max_grade_index});
        const hired = hired_seeds.includes(candidate.seed);
        //a candidate employed in an earlier life remembers the hero: no fee (once hired in this life, the seed is in the list too)
        const past_hand = !hired && is_past_hand(candidate.seed);
        candidates.push({...candidate, hired, past_hand, fee: past_hand ? 0 : candidate.fee});
    }
    return candidates;
}

/**
 * @param {String} location_id
 * @param {Object} context get_context()
 * @returns {Array} ids of the halls at that place that can be used now
 */
function get_location_halls(location_id, context) {
    return Object.keys(worker_halls).filter(hall_id => worker_halls[hall_id].location === location_id && is_hall_open(worker_halls[hall_id], context));
}

/**
 * @returns {Number} the hero's level of Stewardship (H2)
 */
function get_stewardship_level() {
    return character.getSkillXPObject({skill_id: "Stewardship"})?.current_level || 0;
}

/**
 * @returns {Number} Stewardship's coefficient, which multiplies the share workers are paid or keep (×0.8 at its highest level)
 */
function get_stewardship_coefficient() {
    return character.getTotalSkillCoefficient({skill_id: "Stewardship", scaling_type: "multiplicative"}) || 1;
}

/**
 * @returns {Boolean} the halls and the tab show the workers' traits (Stewardship, or the memory "Familiar faces" from H4)
 */
function are_traits_revealed() {
    return get_stewardship_level() >= config.stewardship_trait_level || is_crew_known();
}

/**
 * @returns {Boolean} the halls and the tab show the workers' potentials
 */
function are_potentials_revealed() {
    return get_stewardship_level() >= config.stewardship_potential_level || is_crew_known();
}

//whether the hero knows the halls' people from an earlier life (H4, the memory "Familiar faces"); set by main.js
let crew_knowledge_provider = () => false;
function set_crew_knowledge_provider(provider) {
    crew_knowledge_provider = provider;
}
function is_crew_known() {
    return !!crew_knowledge_provider();
}

//the seeds of the candidates the hero employed in earlier lives (H4, regression_state.past_hands); set by main.js
let past_hands_provider = () => [];
function set_past_hands_provider(provider) {
    past_hands_provider = provider;
}

/**
 * @param {Number} seed a candidate's
 * @returns {Boolean} the hero employed that candidate in an earlier life (the same hall, the same week, the same slot)
 */
function is_past_hand(seed) {
    const list = past_hands_provider();
    return Array.isArray(list) && list.includes(seed);
}

//whether the hero has the garden of a place now (garden.js, through main.js): (location_id, context) => Boolean
let garden_availability_provider = () => false;
function set_garden_availability_provider(provider) {
    garden_availability_provider = provider;
}

//workers slots that other sources give (H3: the homes' Bunkhouses); set by main.js
let extra_slots_provider = () => 0;
function set_extra_slots_provider(provider) {
    extra_slots_provider = provider;
}

/**
 * @returns {Number} how many workers the hero can employ at once
 */
function get_worker_slots() {
    const stewardship = get_stewardship_level();
    const from_stewardship = config.stewardship_slot_levels.filter(level => stewardship >= level).length;
    return config.worker_base_slots + from_stewardship + (extra_slots_provider() || 0);
}

/**
 * @param {Object} candidate from get_hall_candidates()
 * @param {String} terms "coin" (piecework from the purse) or "share" (they keep a share of their finds, H2)
 * @returns {Object} the new worker, now employed
 */
function create_worker(candidate, terms = "coin") {
    const hall = worker_halls[candidate.hall];
    const worker = {
        id: worker_state.next_id++,
        seed: candidate.seed,
        hall: candidate.hall,
        name: candidate.name,
        grade: candidate.grade,
        skill_id: candidate.skill_id,
        level: candidate.level,
        hire_level: candidate.level,
        xp: 0, //minutes of work towards the next level
        potential: candidate.potential ?? candidate.level,
        trait: candidate.trait || null,
        past_hand: !!candidate.past_hand, //H4: employed in an earlier life, they learn faster
        home_region: hall.region,
        terms: terms === "share" ? "share" : "coin",
        tool: null, //the inventory key of the tool the hero handed them
        place: hall.location, //where they are (where they walk from)
        site: null, //{location_id, activity_id}: where they are sent
        walking_minutes: 0,
        progress: 0, //minutes worked towards the next attempt
        unpaid_minutes: 0,
        unpaid_cost: 0, //what the find that couldn't be paid cost; they work again once the purse holds it
        found_today: {}, //item_id: count
        found_day: current_game_time.day_count,
        status: "waiting",
        status_reason: null,
    };
    worker_state.hired.push(worker);
    const record = worker_state.halls[candidate.hall];
    if(!record || record.week !== candidate.week) {
        worker_state.halls[candidate.hall] = {week: candidate.week, hired_seeds: []};
    }
    worker_state.halls[candidate.hall].hired_seeds.push(candidate.seed);
    return worker;
}

function get_worker(worker_id) {
    return worker_state.hired.find(worker => worker.id === worker_id) || null;
}

const tool_bonus_cache = {};
/**
 * @param {Object} worker
 * @returns {Number} the bonus levels of the tool the worker holds, in their skill
 */
function get_tool_bonus(worker) {
    if(!worker.tool) {
        return 0;
    }
    const key = `${worker.tool}|${worker.skill_id}`;
    if(tool_bonus_cache[key] === undefined) {
        let bonus = 0;
        try {
            bonus = getItemFromKey(worker.tool)?.getBonusSkillLevels?.()?.[worker.skill_id] || 0;
        } catch(error) {
            bonus = 0;
        }
        tool_bonus_cache[key] = bonus;
    }
    return tool_bonus_cache[key];
}

/**
 * @param {String} skill_id
 * @returns {String|null} the tool type (equip slot) the gatherings of that skill use, null if none
 */
function get_skill_tool_type(skill_id) {
    const activity = Object.values(activities).find(activity => activity.type === "GATHERING" && activity.base_skills_names?.[0] === skill_id && activity.required_tool_type);
    return activity?.required_tool_type || null;
}

/**
 * @param {Object} worker
 * @returns {Object|null} the worker's trait (data/workers.js, worker_traits)
 */
function get_worker_trait(worker) {
    return worker_traits[worker.trait] || null;
}

/**
 * @param {Object} worker
 * @returns {Number} the worker's level in their skill, with their tool's bonus
 */
function get_worker_skill_level(worker) {
    return worker.level + get_tool_bonus(worker);
}

/**
 * @param {Object} worker
 * @returns {Number} minutes of work to their next level (Infinity at their potential)
 */
function get_worker_xp_to_next_level(worker) {
    if(worker.level >= worker.potential) {
        return Infinity;
    }
    return Math.round(config.worker_level_minutes * config.worker_level_growth ** (worker.level - (worker.hire_level ?? worker.level)));
}

/**
 * @param {Object} worker
 * @returns {Number} × the xp they gain (their trait)
 */
function get_worker_xp_multiplier(worker) {
    return (get_worker_trait(worker)?.xp_multiplier || 1) * (worker.past_hand ? config.worker_past_hand_xp_multiplier : 1);
}

/**
 * @param {Object} worker
 * @param {Number} minutes of work
 * @param {Function} on_event
 */
function add_worker_xp(worker, minutes, on_event) {
    if(worker.level >= worker.potential) {
        worker.xp = 0;
        return;
    }
    worker.xp += minutes * get_worker_xp_multiplier(worker);
    let needed = get_worker_xp_to_next_level(worker);
    while(worker.xp >= needed && worker.level < worker.potential) {
        worker.xp -= needed;
        worker.level++;
        delete efficiency_cache[worker.id];
        on_event({type: "level", worker, at_potential: worker.level >= worker.potential});
        needed = get_worker_xp_to_next_level(worker);
    }
    if(worker.level >= worker.potential) {
        worker.xp = 0;
    }
}

/**
 * @param {Object} location
 * @returns {String|null} a text key: why workers can't be sent to that place's region, null if they can
 */
function get_region_worker_closure(location) {
    return regions[get_location_region_id(location)]?.closed_to_workers || null;
}

/**
 * @param {Object} location a gathering site
 * @param {Object} worker
 * @returns {String|null} the type (config.worker_hazard_types) of the place that stops the worker now, null if none
 */
function get_active_hazard(location, worker) {
    if(!location?.types?.length || is_native_at(worker, location)) {
        return null;
    }
    for(const {type} of location.types) {
        if(!config.worker_hazard_types.includes(type)) {
            continue;
        }
        if(type === "scorching" && get_place_temperature(location) < config.scorching_temperature) {
            continue;
        }
        if(type === "frozen" && get_place_temperature(location) > config.frozen_temperature) {
            continue;
        }
        if(type === "ashfall" && !is_ashfall(location)) {
            continue;
        }
        if(type === "gale" && !is_gale(location)) {
            continue;
        }
        return type;
    }
    return null;
}

/**
 * @param {Object} worker
 * @param {Object} location
 * @returns {Boolean} the worker comes from a hall of natives (H4) of that place's region: faster there, and its hazards don't stop them
 */
function is_native_at(worker, location) {
    return !!worker && !!location && !!worker_halls[worker.hall]?.natives && get_location_region_id(location) === worker.home_region;
}

/**
 * @param {Object} location_activity
 * @returns {Boolean} it's a gathering activity
 */
function is_gathering_activity(location_activity) {
    return !!location_activity?.gained_resources && activities[location_activity.activity_name]?.type === "GATHERING";
}

/**
 * @param {String} location_id
 * @param {String} activity_id
 * @param {Number} [except_id] a worker not to count
 * @returns {Number} workers sent to that activity
 */
function count_workers_at(location_id, activity_id, except_id = null) {
    return worker_state.hired.filter(worker => worker.id !== except_id && worker.site?.location_id === location_id
                                            && (activity_id === undefined || worker.site.activity_id === activity_id)).length;
}

/**
 * @param {String} location_id
 * @returns {Number} units the site's stockpile holds
 */
function get_stockpile_capacity(location_id) {
    return config.stockpile_capacity_per_worker * Math.max(1, count_workers_at(location_id));
}

/**
 * @param {String} location_id
 * @returns {Number} units in the site's stockpile
 */
function get_stockpile_count(location_id) {
    return Object.values(worker_state.stockpiles[location_id] || {}).reduce((sum, count) => sum + count, 0);
}

/**
 * @param {Object} worker
 * @param {String} location_id
 * @param {String} activity_id
 * @param {Object} context get_context()
 * @returns {String|null} a text key: why the worker can't be sent there, null if they can (the way is found when they're sent)
 */
function get_send_obstacle(worker, location_id, activity_id, context) {
    const location = locations[location_id];
    const location_activity = location?.activities?.[activity_id];
    if(!location || location.tags?.combat_zone || !is_gathering_activity(location_activity)) {
        return "workers obstacle no activity";
    }
    if(get_region_worker_closure(location)) {
        return get_region_worker_closure(location);
    }
    if(location_activity.workers === false) {
        return location_activity.workers_text || "workers obstacle not for workers";
    }
    if(get_worker_trait(worker)?.home_region_only && get_location_region_id(location) !== worker.home_region) {
        return "workers obstacle homesick";
    }
    if(!location.canBeStarted(context) || !location_activity.canBeDisplayed(context) || !activities[location_activity.activity_name].canBeDisplayed(context)) {
        return "workers obstacle not open";
    }
    if(activities[location_activity.activity_name].base_skills_names?.[0] !== worker.skill_id) {
        return "workers obstacle skill";
    }
    if(get_worker_skill_level(worker) < (location_activity.gained_resources.skill_required?.[0] ?? 0)) {
        return "workers obstacle level";
    }
    if(count_workers_at(location_id, activity_id, worker.id) >= config.workers_per_activity) {
        return "workers obstacle crowded";
    }
    return null;
}

/**
 * @param {Object} worker
 * @param {String} location_id a garden's place
 * @param {Boolean} is_available whether the hero has that garden now (garden.js, is_garden_available())
 * @returns {String|null} a text key: why the worker can't tend that garden, null if they can
 */
function get_garden_obstacle(worker, location_id, is_available) {
    if(!is_available) {
        return "workers obstacle no garden";
    }
    if(worker.skill_id !== "Herbalism" || get_grade_index(worker.grade) < get_grade_index(config.worker_garden_grade)) {
        return "workers obstacle garden hand";
    }
    if(worker_state.hired.filter(other => other.id !== worker.id && other.site?.garden && other.site.location_id === location_id).length >= config.workers_per_garden) {
        return "workers obstacle garden taken";
    }
    return null;
}

/**
 * @param {Object} worker
 * @param {Object} param1
 * @param {String} param1.location_id where they go
 * @param {Object} param1.route {time, cost} from find_plain_route()
 * @param {String} [param1.activity_id] the activity they're sent to, none when they go back to their hall
 * @param {Boolean} [param1.garden] they're sent to tend the garden of that place (H3)
 */
function set_worker_walking(worker, {location_id, activity_id = null, route, garden = false}) {
    worker_state.purse = Math.max(0, worker_state.purse - (route.cost || 0));
    worker.site = garden ? {location_id, activity_id: null, garden: true} : activity_id ? {location_id, activity_id} : null;
    worker.destination = location_id;
    worker.walking_minutes = route.time;
    worker.progress = 0;
    worker.unpaid_cost = 0;
    worker.unpaid_minutes = 0;
    delete efficiency_cache[worker.id];
    if(route.time <= 0) {
        worker.place = location_id;
        worker.destination = null;
        worker.status = worker.site ? "working" : "waiting";
    } else {
        worker.status = "walking";
    }
}

/**
 * @param {Number} worker_id
 * @returns {Object|null} the worker, no longer employed (main.js gives back the tool they held)
 */
function dismiss_worker(worker_id) {
    const index = worker_state.hired.findIndex(worker => worker.id === worker_id);
    if(index === -1) {
        return null;
    }
    const [worker] = worker_state.hired.splice(index, 1);
    delete efficiency_cache[worker.id];
    return worker;
}

/**
 * @param {Object} location
 * @returns {Object} {rain, sandstorm} multipliers of the time per attempt from the weather of that place (the hero's rules)
 */
function get_site_weather_multipliers(location, location_activity) {
    if(location.is_under_roof) {
        return {rain: 1, sandstorm: 1};
    }
    return {
        rain: is_raining(location) ? (activities[location_activity.activity_name]?.rain_time_multiplier || 1) : 1,
        sandstorm: is_sandstorm(location) ? config.sandstorm_gathering_multiplier : 1,
    };
}

/**
 * @param {Object} worker
 * @param {Object} [param1]
 * @param {Boolean} [param1.fresh] skip the cache
 * @returns {Object|null} {gathering_time_needed, gained_resources, quality_range} of the worker at their site, null without a site
 */
function get_worker_efficiency(worker, {fresh = false} = {}) {
    if(!worker.site) {
        return null;
    }
    const location = locations[worker.site.location_id];
    const location_activity = location?.activities?.[worker.site.activity_id];
    if(!is_gathering_activity(location_activity)) {
        return null;
    }
    const level = get_worker_skill_level(worker);
    const key = `${current_game_time.day_count}|${current_game_time.hour}|${level}|${worker.site.location_id}|${worker.site.activity_id}|${worker.tool || ""}`;
    if(!fresh && efficiency_cache[worker.id]?.key === key) {
        return efficiency_cache[worker.id].efficiency;
    }
    const trait = get_worker_trait(worker);
    const weather = trait?.ignores_weather ? {rain: 1, sandstorm: 1} : get_site_weather_multipliers(location, location_activity);
    const efficiency = get_gathering_efficiency({
        location_activity,
        skill_modifier: get_skill_range_modifier(level, location_activity.gained_resources.skill_required),
        time_multiplier: config.worker_time_multiplier * weather.rain * weather.sandstorm * (trait?.time_multiplier || 1)
                         * (is_native_at(worker, location) ? config.worker_native_time_multiplier : 1),
        quality_level: level,
    });
    if(trait?.rare_chance_multiplier) {
        efficiency.gained_resources.forEach(resource => {
            if(resource.top_chance <= trait.rare_chance_limit) {
                resource.chance = Math.min(1, resource.chance * trait.rare_chance_multiplier);
            }
        });
    }
    efficiency.gathering_time_needed = Math.max(1, efficiency.gathering_time_needed);
    efficiency.is_slowed = weather.rain > 1 || weather.sandstorm > 1;
    efficiency_cache[worker.id] = {key, efficiency};
    return efficiency;
}

/**
 * @param {Object} [worker]
 * @returns {Object} {from, to}: the hours a worker works (their trait's, or config.worker_shift)
 */
function get_worker_shift(worker) {
    return (worker && get_worker_trait(worker)?.shift) || config.worker_shift;
}

/**
 * @param {Number} [hour]
 * @param {Object} [worker]
 * @returns {Boolean} whether it's the shift of that worker (of the workers, without one)
 */
function is_worker_shift(hour = current_game_time.hour, worker = null) {
    const {from, to} = get_worker_shift(worker);
    return from < to ? (hour >= from && hour < to) : (hour >= from || hour < to);
}

/**
 * @param {Object} worker
 * @returns {Number} on coin terms, the share of a find's base value the worker is paid; on share terms, the share of each find they keep
 */
function get_worker_share(worker) {
    const base = worker.terms === "share" ? config.worker_kind_share : config.worker_piece_share;
    const reduction = (get_worker_trait(worker)?.share_reduction || 0) + get_hall_share_cut(worker.hall);
    return Math.max(config.worker_min_share, (base - reduction) * get_stewardship_coefficient());
}

/**
 * @param {String} hall_id
 * @returns {Number} what the hall's people take off their share for the hero's standing in its region (H4): config.worker_reputation_share_cut
 *                   from the tier config.worker_reputation_share_tier, else 0
 */
function get_hall_share_cut(hall_id) {
    const region = worker_halls[hall_id]?.reputation_region;
    if(!region || !((character.reputation?.[region] || 0) >= config.worker_reputation_share_tier)) {
        return 0;
    }
    return config.worker_reputation_share_cut;
}

/**
 * @param {Object} worker
 * @returns {Number} share of a find's base value the worker is paid on coin terms (0 on share terms)
 */
function get_piece_share(worker) {
    return worker.terms === "share" ? 0 : get_worker_share(worker);
}

/**
 * @param {Object} worker
 * @returns {Number} days without pay after which the worker leaves
 */
function get_worker_unpaid_days(worker) {
    return get_worker_trait(worker)?.unpaid_days || config.worker_unpaid_days;
}

/**
 * @param {Number} value
 * @returns {Number} the value rounded up or down by chance, so that its expected value holds
 */
function round_by_chance(value) {
    const floor = Math.floor(value);
    return floor + (Math.random() < value - floor ? 1 : 0);
}

/**
 * @param {String} item_id
 * @returns {Number} the base value of an item (quality 100), for the piecework
 */
function get_base_value(item_id) {
    return item_templates[item_id]?.value || 0;
}

/**
 * @param {Object} param0
 * @param {Object} param0.worker
 * @param {Object} param0.efficiency from get_worker_efficiency()
 * @param {Object} param0.context the site's context
 * @param {Function} param0.on_event (event) => {}
 * @returns {Boolean} false if the worker stopped (unpaid, full)
 */
function roll_worker_attempt({worker, efficiency, context, on_event}) {
    const location_id = worker.site.location_id;
    for(const resource of efficiency.gained_resources) {
        if(resource.workers === false) {
            continue;
        }
        if(resource.conditions && !process_conditions(resource.conditions, context)) {
            continue;
        }
        if(Math.random() >= resource.chance) {
            continue;
        }
        const room = get_stockpile_capacity(location_id) - get_stockpile_count(location_id);
        if(room <= 0) {
            return false;
        }
        let found = random_range(resource.count[0], resource.count[1]);
        if(worker.terms === "share") {
            //they keep their share; the hero's part is rounded by chance
            found = round_by_chance(found * (1 - get_worker_share(worker)));
        }
        const count = Math.min(room, found);
        if(count <= 0) {
            continue;
        }
        if(worker.terms === "coin") {
            const cost = round_by_chance(get_piece_share(worker) * get_base_value(resource.name) * count);
            if(worker_state.purse < cost) {
                worker.unpaid_cost = cost;
                worker.status = "unpaid";
                on_event({type: "unpaid", worker});
                return false;
            }
            worker_state.purse -= cost;
        }
        const quality = efficiency.quality_range ? Math.round(random_range(efficiency.quality_range[0], efficiency.quality_range[1]) / 4) * 4 : null;
        const item = quality ? getItem({...item_templates[resource.name], quality}) : getItem({...item_templates[resource.name]});
        const item_key = item.getInventoryKey();
        worker_state.stockpiles[location_id] ||= {};
        worker_state.stockpiles[location_id][item_key] = (worker_state.stockpiles[location_id][item_key] || 0) + count;
        worker.found_today[resource.name] = (worker.found_today[resource.name] || 0) + count;
        on_event({type: "found", worker, item_id: resource.name, count});
    }
    return true;
}

/**
 * @param {Object} worker
 * @param {Object} context get_context() for the site (see main.js, get_worksite_context())
 * @returns {Object} {status, reason}: what the worker at their site does now, if they don't walk
 */
function get_site_status(worker, context) {
    const location = locations[worker.site.location_id];
    if(worker.site.garden) {
        if(!location || !garden_availability_provider(worker.site.location_id, context)) {
            return {status: "idle", reason: "workers reason no garden"};
        }
        if(worker.unpaid_cost > 0 && worker_state.purse < worker.unpaid_cost) {
            return {status: "unpaid", reason: "workers reason unpaid"};
        }
        if(!is_worker_shift(current_game_time.hour, worker)) {
            return {status: "resting", reason: null};
        }
        return {status: "working", reason: null};
    }
    const location_activity = location?.activities?.[worker.site.activity_id];
    if(!location || !is_gathering_activity(location_activity)) {
        return {status: "idle", reason: "workers reason closed"};
    }
    if(worker.unpaid_cost > 0 && worker_state.purse < worker.unpaid_cost) {
        return {status: "unpaid", reason: "workers reason unpaid"};
    }
    if(!location.canBeStarted(context) || !location_activity.canBeDisplayed(context) || !activities[location_activity.activity_name].canBeDisplayed(context)) {
        return {status: "idle", reason: "workers reason closed"};
    }
    const hazard = get_active_hazard(location, worker);
    if(hazard) {
        return {status: "idle", reason: "workers reason hazard", hazard};
    }
    if(get_stockpile_count(worker.site.location_id) >= get_stockpile_capacity(worker.site.location_id)) {
        return {status: "idle", reason: "workers reason full"};
    }
    if(!is_worker_shift(current_game_time.hour, worker)) {
        return {status: "resting", reason: null};
    }
    return {status: "working", reason: null};
}

/**
 * raiders take a share of every stockpile of a region (H4: the outcome "burned" of "Raiders on the road", reward stockpile_raid)
 * @param {String} region_id
 * @param {Number} share 0 to 1, of each stack (rounded down, at least one of a stack of several)
 * @returns {Object} {location_id: units taken}, only the sites that lost something
 */
function raid_region_stockpiles(region_id, share) {
    const taken = {};
    Object.keys(worker_state.stockpiles).forEach(location_id => {
        if(!locations[location_id] || get_location_region_id(locations[location_id]) !== region_id) {
            return;
        }
        const stockpile = worker_state.stockpiles[location_id];
        Object.keys(stockpile).forEach(item_key => {
            const count = stockpile[item_key];
            const amount = Math.min(count, Math.max(count > 1 ? 1 : 0, Math.floor(count * share)));
            if(amount <= 0) {
                return;
            }
            stockpile[item_key] -= amount;
            if(stockpile[item_key] <= 0) {
                delete stockpile[item_key];
            }
            taken[location_id] = (taken[location_id] || 0) + amount;
        });
        if(!Object.keys(stockpile).length) {
            delete worker_state.stockpiles[location_id];
        }
    });
    return taken;
}

/**
 * runs the workers for some minutes of game time (called from update_timer() in main.js)
 * @param {Object} param0
 * @param {Number} param0.minutes
 * @param {Function} param0.get_site_context (location) => the context of conditions at that place
 * @param {Function} param0.on_event (event) => {}: {type: "arrived" | "found" | "full" | "unpaid" | "left" | "worked", worker, ...}
 */
function tick_workers({minutes, get_site_context, on_event, tend_garden = () => true}) {
    tick_hauls(minutes, on_event);
    if(worker_state.hired.length) {
        worker_state.employed_minutes += minutes;
        if(worker_state.employed_minutes >= config.familiar_faces_days * 24 * 60 && !is_crew_known()) {
            on_event({type: "familiar"}); //main.js gives the memory "Familiar faces" (H4)
        }
    }
    [...worker_state.hired].forEach(worker => {
        if(worker.found_day !== current_game_time.day_count) {
            worker.found_day = current_game_time.day_count;
            worker.found_today = {};
        }
        if(worker.walking_minutes > 0) {
            worker.walking_minutes -= minutes;
            worker.status = "walking";
            if(worker.walking_minutes > 0) {
                return;
            }
            worker.walking_minutes = 0;
            worker.place = worker.destination || worker.site?.location_id || worker.place;
            worker.destination = null;
            on_event({type: "arrived", worker});
        }
        if(!worker.site) {
            worker.status = "waiting";
            worker.status_reason = null;
            return;
        }
        const context = get_site_context(locations[worker.site.location_id]);
        const {status, reason, hazard} = get_site_status(worker, context);
        worker.status = status;
        worker.status_reason = reason;
        worker.status_hazard = hazard || null;
        if(status === "unpaid") {
            worker.unpaid_minutes += minutes;
            if(worker.unpaid_minutes >= get_worker_unpaid_days(worker) * 24 * 60) {
                dismiss_worker(worker.id);
                on_event({type: "left", worker});
            }
            return;
        }
        if(worker.unpaid_cost > 0) {
            //the purse holds what they're owed again
            worker.unpaid_cost = 0;
            worker.unpaid_minutes = 0;
        }
        if(status === "idle" && reason === "workers reason full") {
            if(!full_stockpiles_told[worker.site.location_id]) {
                full_stockpiles_told[worker.site.location_id] = true;
                on_event({type: "full", worker, location_id: worker.site.location_id});
            }
            return;
        }
        if(status !== "working") {
            return;
        }
        on_event({type: "worked", worker, minutes});
        add_worker_xp(worker, minutes, on_event);
        if(worker.site.garden) {
            //main.js harvests the ripe plots into the chest and replants them (H3); false when the purse couldn't pay
            if(!tend_garden(worker)) {
                worker.status = "unpaid";
                worker.status_reason = "workers reason unpaid";
                on_event({type: "unpaid", worker});
            }
            return;
        }
        worker.progress += minutes;
        let efficiency = get_worker_efficiency(worker);
        while(efficiency && worker.progress >= efficiency.gathering_time_needed) {
            worker.progress -= efficiency.gathering_time_needed;
            if(!roll_worker_attempt({worker, efficiency, context, on_event})) {
                worker.progress = 0;
                if(worker.status !== "unpaid" && !full_stockpiles_told[worker.site.location_id]) {
                    full_stockpiles_told[worker.site.location_id] = true;
                    worker.status = "idle";
                    worker.status_reason = "workers reason full";
                    on_event({type: "full", worker, location_id: worker.site.location_id});
                }
                break;
            }
            efficiency = get_worker_efficiency(worker);
        }
    });
}

/**
 * moves the loads on the road; one that arrives is handed to main.js ("delivered"), which puts it in the chest
 * @param {Number} minutes
 * @param {Function} on_event
 */
function tick_hauls(minutes, on_event) {
    if(!worker_state.hauls.length) {
        return;
    }
    const arrived = [];
    worker_state.hauls.forEach(haul => {
        haul.minutes_left -= minutes;
        if(haul.minutes_left <= 0) {
            arrived.push(haul);
        }
    });
    if(arrived.length) {
        worker_state.hauls = worker_state.hauls.filter(haul => haul.minutes_left > 0);
        arrived.forEach(haul => on_event({type: "delivered", haul}));
    }
}

/**
 * @param {Number} [day_count]
 * @param {Number} [hour]
 * @returns {Boolean} it's a haul hour that wasn't handled yet; marks it handled
 */
function take_haul_hour(day_count = current_game_time.day_count, hour = current_game_time.hour) {
    if(!config.haul_hours.includes(hour)) {
        return false;
    }
    const stamp = day_count * 24 + hour;
    if(worker_state.last_haul_stamp === stamp) {
        return false;
    }
    worker_state.last_haul_stamp = stamp;
    return true;
}

/**
 * @param {Number} units
 * @param {Object} route {time, cost} from find_plain_route()
 * @returns {Number} what carters ask to take that many units along that way
 */
function get_haul_fee(units, route) {
    return Math.ceil(config.haul_fee_per_unit_hour * units * Math.max(1, route.time / 60)) + (route.cost || 0);
}

/**
 * @param {Object} param0
 * @param {String} param0.from the site
 * @param {String} param0.to the home it goes to
 * @param {Object} param0.route {time, cost}
 * @returns {Object|null} the load now on the road, its fee paid from the purse; null if there's nothing, or the purse is short
 */
function dispatch_haul({from, to, route}) {
    const units = get_stockpile_count(from);
    if(!units) {
        return null;
    }
    const fee = get_haul_fee(units, route);
    if(worker_state.purse < fee) {
        return null;
    }
    worker_state.purse -= fee;
    const haul = {id: worker_state.next_haul_id++, from, to, minutes_left: Math.max(1, route.time), items: take_stockpile(from), fee};
    worker_state.hauls.push(haul);
    return haul;
}

/**
 * @param {String} location_id
 * @param {Boolean} is_on
 */
function set_haul_order_state(location_id, is_on) {
    if(is_on) {
        worker_state.haul_orders[location_id] = true;
    } else {
        delete worker_state.haul_orders[location_id];
    }
}

/**
 * @param {String} location_id
 * @returns {Array} [{item_key, count}] what the stockpile held, now emptied
 */
function take_stockpile(location_id) {
    const stockpile = worker_state.stockpiles[location_id] || {};
    const items = Object.keys(stockpile).filter(key => stockpile[key] > 0).map(item_key => ({item_key, count: stockpile[item_key]}));
    delete worker_state.stockpiles[location_id];
    delete full_stockpiles_told[location_id];
    return items;
}

/**
 * @param {Object} worker
 * @returns {Object} {units, piecework} expected per day at their site, at the current weather (0 without a site)
 */
function get_expected_daily_output(worker) {
    if(worker.site?.garden) {
        return {units: 0, piecework: 0, garden: true};
    }
    const efficiency = get_worker_efficiency(worker);
    if(!efficiency) {
        return {units: 0, piecework: 0};
    }
    const {from, to} = get_worker_shift(worker);
    const shift_minutes = ((to - from + 24) % 24 || 24) * 60;
    const attempts = shift_minutes / efficiency.gathering_time_needed;
    const hero_part = worker.terms === "share" ? 1 - get_worker_share(worker) : 1;
    let units = 0;
    let piecework = 0;
    efficiency.gained_resources.forEach(resource => {
        if(resource.workers === false) {
            return;
        }
        const count = resource.chance * (resource.count[0] + resource.count[1]) / 2 * attempts * hero_part;
        units += count;
        if(worker.terms === "coin") {
            piecework += count * get_piece_share(worker) * get_base_value(resource.name);
        }
    });
    return {units, piecework};
}

/**
 * @param {Object} data save data ("workers"), missing in older saves
 */
function load_worker_state(data) {
    worker_state.next_id = 1;
    worker_state.hired = [];
    worker_state.purse = 0;
    worker_state.stockpiles = {};
    worker_state.halls = {};
    worker_state.haul_orders = {};
    worker_state.hauls = [];
    worker_state.next_haul_id = 1;
    worker_state.last_haul_stamp = null;
    worker_state.employed_minutes = 0;
    if(!data) {
        return;
    }
    worker_state.purse = Math.max(0, Number(data.purse) || 0);
    worker_state.employed_minutes = Math.max(0, Number(data.employed_minutes) || 0);
    (data.hired || []).forEach(saved => {
        if(!worker_halls[saved.hall] || !saved.skill_id) {
            return;
        }
        const hall = worker_halls[saved.hall];
        const worker = {...saved};
        worker.found_today ||= {};
        worker.level = Math.max(1, Number(worker.level) || 1);
        if(worker.hire_level === undefined) {
            //hired before H2: their potential and trait come from their seed, as they would have been drawn
            const growth = config.worker_grade_potentials[worker.grade] ? get_growth_from_seed(worker.seed, worker.grade, worker.level)
                                                                         : {potential: worker.level, trait: null};
            worker.hire_level = worker.level;
            worker.potential = growth.potential;
            worker.trait = growth.trait;
        }
        worker.potential = Math.max(worker.level, Math.min(config.worker_max_level, Number(worker.potential) || worker.level));
        worker.xp = Math.max(0, Number(worker.xp) || 0);
        worker.trait = worker_traits[worker.trait] ? worker.trait : null;
        worker.terms = worker.terms === "share" ? "share" : "coin";
        worker.past_hand = worker.past_hand === true; //H4: a candidate employed in an earlier life
        if(worker.tool) {
            let tool = null;
            try {
                tool = getItemFromKey(worker.tool);
            } catch(error) {
                tool = null;
            }
            if(!tool) {
                worker.tool = null; //an item that no longer exists
            }
        }
        worker.place = locations[worker.place] ? worker.place : hall.location;
        const is_garden_site = worker.site?.garden && garden_site_check(worker.site.location_id);
        if(worker.site && !is_garden_site && !is_gathering_activity(locations[worker.site.location_id]?.activities?.[worker.site.activity_id])) {
            //an activity that no longer exists: they go back to their hall
            worker.site = null;
            worker.place = hall.location;
            worker.walking_minutes = 0;
            worker.destination = null;
        }
        if(worker.destination && !locations[worker.destination]) {
            worker.destination = null;
        }
        worker.walking_minutes = Math.max(0, Number(worker.walking_minutes) || 0);
        worker.progress = Math.max(0, Number(worker.progress) || 0);
        worker.unpaid_minutes = Math.max(0, Number(worker.unpaid_minutes) || 0);
        worker.unpaid_cost = Math.max(0, Number(worker.unpaid_cost) || 0);
        worker_state.hired.push(worker);
    });
    worker_state.next_id = Math.max(Number(data.next_id) || 1, ...worker_state.hired.map(worker => worker.id + 1));
    Object.keys(data.stockpiles || {}).forEach(location_id => {
        if(!locations[location_id]) {
            return;
        }
        Object.keys(data.stockpiles[location_id] || {}).forEach(item_key => {
            let item = null;
            try {
                item = getItemFromKey(item_key);
            } catch(error) {
                item = null;
            }
            if(!item || !(data.stockpiles[location_id][item_key] > 0)) {
                return; //an item that no longer exists is dropped
            }
            worker_state.stockpiles[location_id] ||= {};
            worker_state.stockpiles[location_id][item_key] = data.stockpiles[location_id][item_key];
        });
    });
    Object.keys(data.halls || {}).forEach(hall_id => {
        if(worker_halls[hall_id] && Array.isArray(data.halls[hall_id]?.hired_seeds)) {
            worker_state.halls[hall_id] = {week: data.halls[hall_id].week, hired_seeds: [...data.halls[hall_id].hired_seeds]};
        }
    });
    Object.keys(data.haul_orders || {}).forEach(location_id => {
        if(locations[location_id]) {
            worker_state.haul_orders[location_id] = true;
        }
    });
    (Array.isArray(data.hauls) ? data.hauls : []).forEach(haul => {
        if(!locations[haul?.to] || !Array.isArray(haul.items)) {
            return;
        }
        const items = haul.items.filter(entry => {
            if(!(entry?.count > 0)) {
                return false;
            }
            try {
                return !!getItemFromKey(entry.item_key);
            } catch(error) {
                return false;
            }
        });
        if(items.length) {
            worker_state.hauls.push({id: Number(haul.id) || worker_state.next_haul_id, from: haul.from, to: haul.to,
                                     minutes_left: Math.max(1, Number(haul.minutes_left) || 1), items, fee: Number(haul.fee) || 0});
        }
    });
    worker_state.next_haul_id = Math.max(Number(data.next_haul_id) || 1, ...worker_state.hauls.map(haul => haul.id + 1));
    worker_state.last_haul_stamp = Number.isFinite(data.last_haul_stamp) ? data.last_haul_stamp : null;
}

//whether a place has a garden (data/garden.js, through main.js), for loading: (location_id) => Boolean
let garden_site_check = () => false;
function set_garden_site_check(check) {
    garden_site_check = check;
}

export {
    worker_state, get_worker_week, hash_text, seeded_random, get_grade_index, is_hall_open, get_hall_max_grade_index, draw_candidate,
    draw_growth, get_growth_from_seed, get_stewardship_level, get_stewardship_coefficient, are_traits_revealed, are_potentials_revealed,
    set_crew_knowledge_provider, set_extra_slots_provider, get_tool_bonus, get_skill_tool_type, get_worker_trait, get_worker_xp_to_next_level,
    get_worker_xp_multiplier, add_worker_xp, get_worker_shift, get_worker_share, get_worker_unpaid_days,
    get_garden_obstacle, set_garden_availability_provider, set_garden_site_check, tick_hauls, take_haul_hour, get_haul_fee, dispatch_haul,
    set_haul_order_state,
    get_hall_candidates, get_location_halls, get_worker_slots, create_worker, get_worker, get_worker_skill_level, get_region_worker_closure,
    get_active_hazard, is_gathering_activity, count_workers_at, get_stockpile_capacity, get_stockpile_count, get_send_obstacle,
    set_worker_walking, dismiss_worker, get_worker_efficiency, is_worker_shift, get_piece_share, get_base_value, tick_workers,
    take_stockpile, get_expected_daily_output, load_worker_state, get_site_status,
    is_native_at, get_hall_share_cut, set_past_hands_provider, is_past_hand, raid_region_stockpiles, is_crew_known,
};
