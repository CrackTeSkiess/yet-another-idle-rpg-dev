"use strict";

/*
    the hero's attunement to the waystones (docs/world.md, W3; the stones are in data/waystones.js)

    waystone_state.attuned: location_id: true for each stone the hero is attuned to; saved as "waystones", reset by a regression with the
    world, unless "Attuned soul" is bound (keeps.waystones, see build_regressed_save in regression.js)
*/

import { waystones } from "./data/waystones.js";

const waystone_state = {
    attuned: {},
};

/**
 * @param {String} location_id 
 * @returns {Boolean} true if the hero is attuned to the stone there
 */
function is_waystone_attuned(location_id) {
    return !!waystones[location_id] && !!waystone_state.attuned[location_id];
}

/**
 * @param {String} location_id 
 * @returns {Boolean} true if it was attuned now (false if there's no stone there, or if it was attuned already)
 */
function attune_waystone(location_id) {
    if(!waystones[location_id] || waystone_state.attuned[location_id]) {
        return false;
    }
    waystone_state.attuned[location_id] = true;
    return true;
}

/**
 * @returns {Array} ids of the locations of the stones the hero is attuned to, in the order of data/waystones.js
 */
function get_attuned_waystones() {
    return Object.keys(waystones).filter(location_id => waystone_state.attuned[location_id]);
}

/**
 * @param {Object} [saved] save_data.waystones ({attuned}); older saves have none
 */
function load_waystone_state(saved) {
    waystone_state.attuned = {};
    Object.keys(saved?.attuned || {}).forEach(location_id => {
        if(waystones[location_id] && saved.attuned[location_id]) {
            waystone_state.attuned[location_id] = true;
        }
    });
}

export { waystone_state, is_waystone_attuned, attune_waystone, get_attuned_waystones, load_waystone_state };
