"use strict";

/*
    inns (docs/world.md, W1): a LocationHousing with rent: {price, nights} is a bed that the hero rents for that many nights
    (days of 24 hours) for that price, and that is theirs until then: a bed to sleep in (wounds heal there like in any bed) and
    a fast travel target; renting again before the end adds the nights to what's left

    inn_state.rented: location_id: minutes of the calendar (get_world_minutes()) until which its bed is rented; saved as
    "rented_beds" and reset by a regression, like the rest of the world (an anchor keeps its own)
*/

import { current_game_time } from "./game_time.js";
import { get_world_minutes } from "./data/world_events.js";

const inn_state = {
    rented: {},
};

/**
 * @returns {Number} minutes of the calendar now
 */
function get_now_minutes() {
    return get_world_minutes(current_game_time);
}

/**
 * @param {String} location_id
 * @returns {Boolean} true if the bed of that location is rented now
 */
function is_bed_rented(location_id) {
    return (inn_state.rented[location_id] ?? -Infinity) > get_now_minutes();
}

/**
 * @param {String} location_id
 * @returns {Number} minutes left until the rent ends (0 if not rented)
 */
function get_rent_minutes_left(location_id) {
    return Math.max(0, (inn_state.rented[location_id] ?? 0) - get_now_minutes());
}

/**
 * rents the bed for more nights (the money is taken by the caller)
 * @param {String} location_id
 * @param {Number} nights
 */
function extend_rent(location_id, nights) {
    const start = Math.max(inn_state.rented[location_id] ?? 0, get_now_minutes());
    inn_state.rented[location_id] = start + nights * 24 * 60;
}

/**
 * @returns {Array} ids of the locations whose rent has ended since the last call; they are forgotten
 */
function take_expired_rents() {
    const now = get_now_minutes();
    const expired = Object.keys(inn_state.rented).filter(location_id => inn_state.rented[location_id] <= now);
    expired.forEach(location_id => delete inn_state.rented[location_id]);
    return expired;
}

function load_inn_state(saved) {
    inn_state.rented = {};
    Object.keys(saved || {}).forEach(location_id => {
        if(Number.isFinite(saved[location_id])) {
            inn_state.rented[location_id] = saved[location_id];
        }
    });
}

export { inn_state, is_bed_rented, get_rent_minutes_left, extend_rent, take_expired_rents, load_inn_state };
