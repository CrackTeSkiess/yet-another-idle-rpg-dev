"use strict";

/*
    tides (docs/world.md, W5): the sea at Brinemouth rises and falls twice a day, on a fixed table, so the same in every loop

    a tide cycle lasts config.tide_cycle_minutes (745: twelve hours and twenty-five minutes, so low water comes almost an hour later
    each day), counted from the first minute of the calendar; the first config.tide_low_share of each cycle is low water, the rest
    high water

    the condition tide: "low" | "high" (conditions.js) reads context.tide, which get_context() (main.js) fills from get_tide(); a way
    with a tide condition opens and closes as the tide turns (main.js redraws the place when it does)

    nothing here is saved
*/

import { config } from "./config.js";
import { get_world_minutes } from "./data/world_events.js";

const tide_states = ["low", "high"];

/**
 * @param {Object} time {year, month, day, hour, minute} (current_game_time)
 * @returns {{state: String, next_change: Number}} "low" or "high", and the world minute when it turns (get_world_minutes())
 */
function get_tide(time) {
    const minutes = get_world_minutes(time);
    const cycle = config.tide_cycle_minutes;
    const low_minutes = Math.round(cycle * config.tide_low_share);
    const position = ((minutes % cycle) + cycle) % cycle;
    if(position < low_minutes) {
        return {state: "low", next_change: minutes - position + low_minutes};
    }
    return {state: "high", next_change: minutes - position + cycle};
}

/**
 * @param {Object} time {year, month, day, hour, minute} (current_game_time)
 * @returns {String} e.g. "Low tide, until 14:05", shown at the places where the tide matters
 */
function get_tide_description(time) {
    const {state, next_change} = get_tide(time);
    const minutes_of_day = ((next_change % 1440) + 1440) % 1440;
    const clock = `${String(Math.floor(minutes_of_day / 60)).padStart(2, "0")}:${String(minutes_of_day % 60).padStart(2, "0")}`;
    return `${state === "low" ? "Low" : "High"} tide, until ${clock}`;
}

export { tide_states, get_tide, get_tide_description };
