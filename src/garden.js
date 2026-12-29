"use strict";

/*
    the garden (docs/gameplay.md item 14, data in data/garden.js): plots where the hero plants seeds and harvests crops

    garden_state: {location_id: [plot | null]}, saved as "garden"; a plot is
        {crop, planted (world minutes), growth (minutes of growth so far), sprouted, state: "growing" | "ripe" | "wilted", ripe_since}
    tick_garden() runs with the game time (update_timer() in main.js), so crops grow wherever the hero is, asleep or not;
    growth pauses outside the crop's seasons, and a crop that needs a full moon waits in the ground until one comes

    a regression resets the garden with the rest of the world (even "Soulbound deeds" doesn't keep it); older saves have none
*/

import { crops, gardens } from "./data/garden.js";
import { locations } from "./data/locations.js";
import { skills } from "./data/skills.js";
import { character } from "./data/character.js";
import { current_game_time } from "./game_time.js";
import { get_world_minutes } from "./data/world_events.js";
import { config } from "./config.js";
import { get_book_effect } from "./items.js";
import { get_garden_work_multiplier } from "./work.js";

const garden_state = {};

const minutes_per_day = 24 * 60;

/**
 * @param {String} location_id
 * @param {Function} are_conditions_met (conditions) => Boolean
 * @returns {Boolean} if the hero can garden there now
 */
function is_garden_available(location_id, are_conditions_met = () => true) {
    const garden = gardens[location_id];
    if(!garden || !locations[location_id]) {
        return false;
    }
    if(locations[location_id].property && !locations[location_id].isUnlocked()) {
        return false;
    }
    //alternative_conditions: other ways to get it, any of which is enough
    return are_conditions_met(garden.conditions || {}) || (garden.alternative_conditions || []).some(conditions => are_conditions_met(conditions));
}

/**
 * @param {String} location_id
 * @returns {Array} the garden's plots (null: empty), created when missing
 */
function get_garden_plots(location_id) {
    const garden = gardens[location_id];
    if(!garden) {
        return [];
    }
    garden_state[location_id] ||= [];
    while(garden_state[location_id].length < garden.plots) {
        garden_state[location_id].push(null);
    }
    return garden_state[location_id];
}

/**
 * @returns {Number} share of Herbalism's max level the hero has, from 0 to 1
 */
function get_herbalism_share() {
    return Math.min(1, character.getTotalSkillLevel("Herbalism") / (skills["Herbalism"]?.max_level || 60));
}

/**
 * @returns {Number} how much faster crops grow, from Herbalism and books
 */
function get_growth_multiplier() {
    //the "Gardener's calendar" (book) adds to it
    //magic at work (M7, src/work.js): Verdant touch
    return (1 + config.garden_growth_skill_bonus * get_herbalism_share()) * get_book_effect("garden_growth_multiplier") * get_garden_work_multiplier();
}

/**
 * @param {Object} crop
 * @returns {Number} minutes of growth the crop needs to ripen
 */
function get_crop_growth_needed(crop) {
    return crop.grow_days * minutes_per_day;
}

/**
 * @param {Object} plot
 * @returns {Number} from 0 to 1
 */
function get_plot_progress(plot) {
    const crop = crops[plot?.crop];
    if(!crop) {
        return 0;
    }
    return Math.min(1, plot.growth / get_crop_growth_needed(crop));
}

/**
 * @param {Object} plot a growing one
 * @returns {Number} in-game minutes until it's ripe, at the current growth speed and if it stays in season
 */
function get_plot_time_left(plot) {
    const crop = crops[plot?.crop];
    if(!crop) {
        return 0;
    }
    return Math.max(0, Math.ceil((get_crop_growth_needed(crop) - plot.growth) / get_growth_multiplier()));
}

/**
 * @returns {Boolean} if the moon is full now
 */
function is_full_moon() {
    return current_game_time.getMoonPhaseName(current_game_time.getMoonPhase()) === "Full";
}

/**
 * @param {String} location_id
 * @param {Number} plot_index
 * @param {String} seed_id
 * @param {Function} [are_conditions_met]
 * @returns {String|null} why that seed can't be planted there now, or null
 */
function get_plant_obstacle(location_id, plot_index, seed_id, are_conditions_met) {
    if(!is_garden_available(location_id, are_conditions_met)) {
        return "You have no garden here";
    }
    const plots = get_garden_plots(location_id);
    if(!(plot_index >= 0 && plot_index < plots.length)) {
        return "There's no such plot";
    }
    if(plots[plot_index]) {
        return "Something already grows in that plot";
    }
    const crop = Object.values(crops).find(crop => crop.seed === seed_id);
    if(!crop) {
        return "That can't be planted";
    }
    if(!crop.seasons.includes(current_game_time.getSeason())) {
        return `${crop.product} doesn't grow in ${current_game_time.getSeason().toLowerCase()}`;
    }
    const carried = Object.values(character.getItems()).some(stack => stack.item.id === seed_id && stack.count > 0);
    if(!carried) {
        return `You have no ${seed_id}`;
    }
    return null;
}

/**
 * puts a crop in a plot (the seed is taken by main.js)
 * @param {String} location_id
 * @param {Number} plot_index
 * @param {String} crop_id
 */
function plant_crop(location_id, plot_index, crop_id) {
    const crop = crops[crop_id];
    get_garden_plots(location_id)[plot_index] = {
        crop: crop_id,
        planted: get_world_minutes(current_game_time),
        growth: 0,
        sprouted: !crop.needs_full_moon,
        state: "growing",
        ripe_since: null,
    };
}

/**
 * grows every crop of every garden
 * @param {Number} minutes in-game minutes that passed
 * @returns {Array} what changed: [{location_id, plot_index, crop, change: "sprouted" | "ripe" | "wilted"}]
 */
function tick_garden(minutes) {
    const changes = [];
    if(!(minutes > 0)) {
        return changes;
    }
    const season = current_game_time.getSeason();
    const now = get_world_minutes(current_game_time);
    const growth_multiplier = get_growth_multiplier();

    Object.keys(garden_state).forEach(location_id => {
        garden_state[location_id].forEach((plot, plot_index) => {
            const crop = crops[plot?.crop];
            if(!crop) {
                return;
            }
            if(plot.state === "growing") {
                if(!plot.sprouted) {
                    if(!is_full_moon()) {
                        return;
                    }
                    plot.sprouted = true;
                    changes.push({location_id, plot_index, crop: crop.id, change: "sprouted"});
                }
                if(!crop.seasons.includes(season)) {
                    return;
                }
                plot.growth += minutes * growth_multiplier;
                if(plot.growth >= get_crop_growth_needed(crop)) {
                    plot.growth = get_crop_growth_needed(crop);
                    plot.state = "ripe";
                    plot.ripe_since = now;
                    changes.push({location_id, plot_index, crop: crop.id, change: "ripe"});
                }
            } else if(plot.state === "ripe" && !crop.never_wilts) {
                if(now - plot.ripe_since >= config.garden_wilt_days * minutes_per_day) {
                    plot.state = "wilted";
                    changes.push({location_id, plot_index, crop: crop.id, change: "wilted"});
                }
            }
        });
    });
    return changes;
}

/**
 * @param {Object} crop
 * @param {Number} [herbalism_share] of whoever harvests (a garden hand's, H3); the hero's by default
 * @returns {Number} how many products a harvest gives now (random, raised by Herbalism)
 */
function roll_crop_yield(crop, herbalism_share = get_herbalism_share()) {
    const [min, max] = crop.yield;
    const base = min + Math.floor(Math.random() * (max - min + 1));
    return Math.max(1, Math.round(base * (1 + config.garden_yield_skill_bonus * herbalism_share)));
}

/**
 * empties a ripe or wilted plot
 * @param {String} location_id
 * @param {Number} plot_index
 * @param {Object} [param2]
 * @param {Number} [param2.count] the yield, already rolled (a garden hand's, H3)
 * @returns {{crop: Object, count: Number}|null} what was harvested (count 0 for a wilted crop), null if there was nothing
 */
function harvest_plot(location_id, plot_index, {count = null} = {}) {
    const plots = get_garden_plots(location_id);
    const plot = plots[plot_index];
    const crop = crops[plot?.crop];
    if(!crop || (plot.state !== "ripe" && plot.state !== "wilted")) {
        return null;
    }
    plots[plot_index] = null;
    return {crop, count: plot.state === "ripe" ? (count ?? roll_crop_yield(crop)) : 0};
}

/**
 * @param {String} location_id
 * @param {Number} plot_index
 * @returns {Object|null} the plot that was dug up (whatever its state), null if it was empty
 */
function dig_up_plot(location_id, plot_index) {
    const plots = get_garden_plots(location_id);
    const plot = plots[plot_index];
    if(!plot) {
        return null;
    }
    plots[plot_index] = null;
    return plot;
}

/**
 * @param {Object} data saved garden ({location_id: [plot | null]}); unknown gardens and crops are skipped
 */
function load_garden_state(data) {
    Object.keys(data || {}).forEach(location_id => {
        if(!gardens[location_id] || !Array.isArray(data[location_id])) {
            return;
        }
        const plots = get_garden_plots(location_id);
        data[location_id].slice(0, plots.length).forEach((plot, plot_index) => {
            if(!plot || !crops[plot.crop] || !["growing", "ripe", "wilted"].includes(plot.state)) {
                return;
            }
            plots[plot_index] = {
                crop: plot.crop,
                planted: plot.planted ?? 0,
                growth: Math.max(0, Number(plot.growth) || 0),
                sprouted: plot.sprouted ?? true,
                state: plot.state,
                ripe_since: plot.ripe_since ?? null,
            };
        });
    });
}

export { garden_state, is_garden_available, get_garden_plots, get_growth_multiplier, get_plot_progress, get_plot_time_left, is_full_moon,
    get_plant_obstacle, plant_crop, tick_garden, harvest_plot, dig_up_plot, load_garden_state, roll_crop_yield };
