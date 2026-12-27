"use strict";

/*
    exploration state (docs/world.md, W2; discoveries in data/exploration.js)

    exploration_state: what this life found; saved as "exploration", reset by a regression with the rest of the world
        sites: {location_id: {effort, found: [discovery ids]}}, effort being the progress towards the next discovery
        found_count: discoveries found in this life
        minutes: minutes spent exploring in this life
    regression_state.charted (regression.js): discovery id: life it was first found in; kept by regressions, so a charted
        discovery costs config.charted_effort_share of its effort in later lives

    main.js computes the rate (get_exploration_rate()), gives what a discovery gives and reports the events
*/

import { config } from "./config.js";
import { exploration_sites, discoveries } from "./data/exploration.js";
import { regression_state } from "./regression.js";

const exploration_state = {
    sites: {},
    found_count: 0,
    minutes: 0,
};

function get_site_state(location_id) {
    exploration_state.sites[location_id] ||= {effort: 0, found: []};
    return exploration_state.sites[location_id];
}

/**
 * @param {String} discovery_id
 * @returns {Boolean} true if it was found in this life
 */
function is_discovery_found(discovery_id) {
    const discovery = discoveries[discovery_id];
    return !!discovery && !!exploration_state.sites[discovery.location_id]?.found.includes(discovery_id);
}

/**
 * @param {String} discovery_id
 * @returns {Boolean} true if it was found in any life (or charted by a book)
 */
function is_discovery_charted(discovery_id) {
    return regression_state.charted?.[discovery_id] !== undefined;
}

/**
 * @param {String} discovery_id
 * @returns {Boolean} true if it wasn't charted before
 */
function chart_discovery(discovery_id) {
    regression_state.charted ||= {};
    if(regression_state.charted[discovery_id] !== undefined) {
        return false;
    }
    regression_state.charted[discovery_id] = regression_state.loop_count + 1;
    return true;
}

/**
 * @param {Discovery} discovery
 * @returns {Number} minutes of exploring at the base rate it takes to find
 */
function get_discovery_cost(discovery) {
    return discovery.effort * (is_discovery_charted(discovery.id) ? config.charted_effort_share : 1);
}

/**
 * @param {String} location_id
 * @param {Function} are_conditions_met (conditions) => Boolean
 * @returns {Discovery|null} the next one to find there: the lowest effort among those not found whose conditions hold
 */
function get_next_discovery(location_id, are_conditions_met = () => true) {
    const site = exploration_sites[location_id];
    if(!site) {
        return null;
    }
    const found = exploration_state.sites[location_id]?.found || [];
    let next = null;
    site.discoveries.forEach(discovery => {
        if(found.includes(discovery.id) || (discovery.conditions && !are_conditions_met(discovery.conditions))) {
            return;
        }
        if(!next || discovery.effort < next.effort) {
            next = discovery;
        }
    });
    return next;
}

/**
 * @param {String} location_id
 * @param {Function} are_conditions_met
 * @returns {Object} {found, total, out_of_reach: [discoveries not found whose conditions fail], next, effort, cost}
 */
function get_site_progress(location_id, are_conditions_met = () => true) {
    const site = exploration_sites[location_id];
    if(!site) {
        return null;
    }
    const state = exploration_state.sites[location_id] || {effort: 0, found: []};
    const next = get_next_discovery(location_id, are_conditions_met);
    return {
        found: state.found.length,
        total: site.discoveries.length,
        out_of_reach: site.discoveries.filter(discovery => !state.found.includes(discovery.id) && discovery.conditions && !are_conditions_met(discovery.conditions)),
        next,
        effort: state.effort,
        cost: next ? get_discovery_cost(next) : 0,
    };
}

/**
 * marks a discovery found in this life and charts it
 * @param {String} discovery_id
 * @returns {Boolean} true if it wasn't found yet
 */
function mark_discovery_found(discovery_id) {
    const discovery = discoveries[discovery_id];
    if(!discovery) {
        return false;
    }
    const state = get_site_state(discovery.location_id);
    if(state.found.includes(discovery_id)) {
        return false;
    }
    state.found.push(discovery_id);
    exploration_state.found_count++;
    chart_discovery(discovery_id);
    return true;
}

/**
 * adds some exploring at a site
 * @param {String} location_id
 * @param {Number} effort effort of this minute (the rate)
 * @param {Function} are_conditions_met
 * @returns {Array} discoveries found (already marked found; main.js gives what they give)
 */
function add_exploration_effort(location_id, effort, are_conditions_met = () => true) {
    const state = get_site_state(location_id);
    exploration_state.minutes++;
    state.effort += effort;
    const found = [];
    let next = get_next_discovery(location_id, are_conditions_met);
    while(next && state.effort >= get_discovery_cost(next)) {
        state.effort -= get_discovery_cost(next);
        mark_discovery_found(next.id);
        found.push(next);
        next = get_next_discovery(location_id, are_conditions_met);
    }
    if(!next) {
        state.effort = 0; //nothing left to find for now: what's left over isn't kept for something out of reach
    }
    return found;
}

/**
 * @param {String} region_id
 * @param {Function} get_region_id (location) => region id
 * @param {Object} locations
 * @returns {Array} the discoveries of the sites of that region
 */
function get_region_discoveries(region_id, get_region_id, locations) {
    return Object.values(exploration_sites).filter(site => locations[site.location_id] && get_region_id(locations[site.location_id]) === region_id)
                                           .flatMap(site => site.discoveries);
}

function load_exploration_state(saved) {
    exploration_state.sites = {};
    exploration_state.found_count = 0;
    exploration_state.minutes = 0;
    if(!saved) {
        return;
    }
    Object.keys(saved.sites || {}).forEach(location_id => {
        if(!exploration_sites[location_id]) {
            return; //a site that's gone
        }
        exploration_state.sites[location_id] = {
            effort: Number(saved.sites[location_id].effort) || 0,
            found: (saved.sites[location_id].found || []).filter(id => discoveries[id]?.location_id === location_id),
        };
    });
    exploration_state.found_count = Number(saved.found_count) || 0;
    exploration_state.minutes = Number(saved.minutes) || 0;
}

export {
    exploration_state, get_site_state, is_discovery_found, is_discovery_charted, chart_discovery, get_discovery_cost,
    get_next_discovery, get_site_progress, mark_discovery_found, add_exploration_effort, get_region_discoveries, load_exploration_state,
};
