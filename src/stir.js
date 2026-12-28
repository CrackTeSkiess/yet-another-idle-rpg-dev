"use strict";

/*
    the Stir (docs/world.md, W11): under the earth there is no day or night, but the Underdeep has a rhythm of its own. Something at the
    bottom of the Abyssal stair turns in its sleep, the crystals sing, the underground sea heaves, and then the deep goes still again; on a
    fixed table, so the same in every loop

    a cycle lasts config.stir_cycle_minutes (1200: twenty hours, so the Stir comes four hours earlier each day, and always on the hour),
    counted from the first minute of the calendar; the first config.stir_share of each cycle is the Stir ("stirring"), the rest is "still"

    the condition stir: "stirring" | "still" (conditions.js) reads context.stir, which get_context() (main.js) fills from get_stir(); the
    places and ways that read it open and close with it (main.js, check_time_gates(), which looks at the Stir as well as the hour)

    nothing here is saved
*/

import { config } from "./config.js";
import { get_world_minutes } from "./data/world_events.js";

const stir_states = ["stirring", "still"];

/**
 * @param {Object} time {year, month, day, hour, minute} (current_game_time)
 * @returns {{state: String, next_change: Number}} "stirring" or "still", and the world minute when it changes (get_world_minutes())
 */
function get_stir(time) {
    const minutes = get_world_minutes(time);
    const cycle = config.stir_cycle_minutes;
    const stir_minutes = Math.round(cycle * config.stir_share);
    const position = ((minutes % cycle) + cycle) % cycle;
    if(position < stir_minutes) {
        return {state: "stirring", next_change: minutes - position + stir_minutes};
    }
    return {state: "still", next_change: minutes - position + cycle};
}

/**
 * @param {Object} time {year, month, day, hour, minute} (current_game_time)
 * @returns {String} e.g. "The deep stirs, until 14:00", shown in place of the time of day in the Underdeep (display.js) and at Glimmerhold
 */
function get_stir_description(time) {
    const {state, next_change} = get_stir(time);
    const minutes_of_day = ((next_change % 1440) + 1440) % 1440;
    const clock = `${String(Math.floor(minutes_of_day / 60)).padStart(2, "0")}:${String(minutes_of_day % 60).padStart(2, "0")}`;
    return `${state === "stirring" ? "The deep stirs" : "The deep is still"}, until ${clock}`;
}

export { stir_states, get_stir, get_stir_description };
