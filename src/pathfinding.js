"use strict";

import { get_worn_major } from "./affixes.js";
import { skills } from "./data/skills.js";
import { character } from "./data/character.js";
import { get_context, current_location } from "./main.js";
import { process_conditions } from "./conditions.js";
import { passages } from "./data/passages.js";


const speed_modifiers_from_skills = {};
const default_travel_skill = "Running";
const default_travel_time = 60; //realistically shouldn't be relied upon, try to define travel times for every connection
const max_modifier_from_skill = 4;
//skills that shorten every travel (their own coefficient, e.g. Wanderlust: ×0.9 at max level), on top of the connection's skills
const global_travel_skills = ["Wanderlust"];

/**
 * a connection of connected_locations (docs/world.md, W1) can have start_conditions (conditions.js, with a conditions_text shown
 * when they fail: the way is drawn greyed and pathfinding leaves it out) and a travel_cost (money taken on departure, a toll),
 * which travel_cost_waived (conditions) can waive; alternative_conditions (an array of conditions, W6) are other ways to open it,
 * any one of which is enough
 * @param {Object} connection 
 * @param {Object} [context] get_context()
 * @returns {Boolean} true if the way can be taken
 */
function is_connection_open(connection, context = get_context()) {
    if(!connection.start_conditions) {
        return true;
    }
    return !!process_conditions([connection.start_conditions], context)
        || (connection.alternative_conditions || []).some(conditions => !!process_conditions([conditions], context));
}

/**
 * @param {Passage} passage data/passages.js (docs/world.md, W3)
 * @param {Object} [context] get_context()
 * @returns {Boolean} true if the passage runs for the hero: its places are known (where it leaves from may be the hero's own place) and
 *                    its conditions hold
 */
function is_passage_open(passage, context = get_context()) {
    const from = locations_ref?.[passage.from];
    const to = locations_ref?.[passage.to];
    if(!from || !to) {
        return false;
    }
    if(!(from.canBeStarted(context) || from.id === current_location?.id) || !to.canBeStarted(context)) {
        return false;
    }
    return !passage.conditions || !!process_conditions([passage.conditions], context);
}
let locations_ref = null; //the locations the last fill_connections was given, for is_passage_open

/**
 * @param {Object} connection 
 * @param {Object} [context] get_context()
 * @returns {Number} money taken when leaving by that way
 */
function get_connection_toll(connection, context = get_context()) {
    if(!connection.travel_cost) {
        return 0;
    }
    if(connection.travel_cost_waived && process_conditions([connection.travel_cost_waived], context)) {
        return 0;
    }
    return connection.travel_cost;
}

class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    add_to_queue(location_element) {
        this.queue.push(location_element);
        this.queue.sort((a,b) => a[0] - b[0]);
    }
    
    shift_from_queue() {
        if(this.is_queue_empty()) {
            return "Queue is empty";
        } 

        return this.queue.shift();
    }

    is_queue_empty() {
        return this.queue.length == 0;
    }
}

class Pathfinder {
    constructor() {
        this.adjacent = {};
        this.vertice_count = 0;
        this.costs = {}; //path key: {target id: tolls (and fares) along the fastest way there}, filled by find_shortest_paths
        this.routes = {}; //path key: {target id: {from, passage, wait}}, the step that reaches the target on the fastest way
        this.passage_edges = {}; //location id: [passages that leave from there and run for the hero] (docs/world.md, W3)
    }

    /**
     * @param {String} starting_location 
     * @param {Boolean} with_passages 
     * @returns {String} key of the paths found from there, with or without passages
     */
    get_path_key(starting_location, with_passages) {
        return with_passages ? `${starting_location}|passages` : starting_location;
    }

    /**
     * @returns {Boolean} true if some passage runs for the hero
     */
    has_passages() {
        return Object.keys(this.passage_edges).length > 0;
    }

    /**
     * Creates connection from 1 to 2 with provided travel time. Does it one way only, as travel times can be assymetrical
     * @param {*} loc1 
     * @param {*} loc2 
     * @param {*} distance 
     */
    add_connection(loc1, loc2, travel_time, toll = 0) {

        if(!this.adjacent[loc1]) {
            this.adjacent[loc1] = [];
        }

        this.adjacent[loc1].push([loc2,travel_time,toll]);
    }

    /**
     * recalculates the cached modifiers of all travel skills; called at the start of fill_connections, as their levels may have changed
     * since the last fill (the cache is shared by all pathfinders, so it was never updated after the first one before)
     */
    update_time_skill_modifiers() {
        Object.keys(speed_modifiers_from_skills).forEach(skill_id => {
            this.update_time_skill_modifier(skill_id);
        });
        global_travel_skills.forEach(skill_id => this.update_time_skill_modifier(skill_id));
    }

    /**
     * Updates travel time modifier from given skill, as to not calculate it repeatedly for every possible connection
     * @param {*} skill_id 
     */
    update_time_skill_modifier(skill_id) {
        if(global_travel_skills.includes(skill_id)) {
            speed_modifiers_from_skills[skill_id] = character.getTotalSkillCoefficient({skill_id, scaling_type: "multiplicative"});
        } else {
            speed_modifiers_from_skills[skill_id] = 1/(max_modifier_from_skill**(skills[skill_id].getCurrentLvl()/skills[skill_id].max_level));
        }
    }

    /**
     * @returns modifier applied to every travel time, from the global travel skills
     */
    get_global_travel_modifier() {
        //and wayfarer (a major affix of the feet and the cape, docs/affixes.md)
        return global_travel_skills.reduce((modifier, skill_id) => modifier * speed_modifiers_from_skills[skill_id], 1 - get_worn_major("wayfarer"));
    }

    /**
     * 
     * @param {Array} used_skills 
     * @returns total speed modifier from provided skills, calculated via geometric average 
     */
    get_total_skills_modifier(used_skills) {
        let skill_modifier = 1;
        for(let j = 0; j < used_skills.length; j++) {
            if(!(used_skills[j] in speed_modifiers_from_skills)) {
                this.update_time_skill_modifier(used_skills[j]);
            }
            skill_modifier *= speed_modifiers_from_skills[used_skills[j]];
        }

        return skill_modifier ** used_skills.length;
    }

    /**
     * fills in connections for all locations and calculates direct travel times depending on relevant skills
     * @param {*} locations 
     */
    fill_connections(locations) {
        this.update_time_skill_modifiers();
        const global_modifier = this.get_global_travel_modifier();
        const context = get_context();
        locations_ref = locations;
        //passages (docs/world.md, W3) are kept apart: only paths found with_passages take them, with their wait
        Object.values(passages).forEach(passage => {
            if(is_passage_open(passage, context)) {
                if(!this.passage_edges[passage.from]) {
                    this.passage_edges[passage.from] = [];
                }
                this.passage_edges[passage.from].push(passage);
            }
        });
        Object.values(locations).forEach(location => {
            //don't bother if it's unavailable, unless the hero is there (a location closed while they're in it can still be left)
            if(location.canBeStarted(get_context()) || location.id === current_location?.id) {
                if(location.tags.combat_zone) {
                    
                    const travel_time_to_here = location.parent_location.connected_locations.find(x => x.location === location).travel_time ?? default_travel_time;

                    const used_skills = location.parent_location.connected_locations.find(x => x.location === location).travel_time_skills || [default_travel_skill];

                    const skill_modifier = this.get_total_skills_modifier(used_skills) * global_modifier;

                    this.add_connection(location.id, location.parent_location.id, travel_time_to_here*skill_modifier);
                } else {
                    for(let i = 0; i < location.connected_locations.length; i++) {
                        const connection = location.connected_locations[i];
                        //check if the connected one is available, and the way to it open
                        if(connection.location.canBeStarted(context) && is_connection_open(connection, context)) {

                            const used_skills = connection.travel_time_skills || [default_travel_skill];
                            
                            const skill_modifier = this.get_total_skills_modifier(used_skills) * global_modifier;

                            this.add_connection(location.id, connection.location.id, (connection.travel_time ?? default_travel_time)*skill_modifier,
                                                get_connection_toll(connection, context));
                        }
                    }
                }
            }
        });
    }

    /**
     * Finds shortest paths from starting location to all using Dijkstra with priority queue; 
     * as of v0.5 it's a bit too much as there's only a single connection between any given A and B, but routes are likely to become more complicated in future
     * with passages (docs/world.md, W3), a passage's weight is the wait for its next departure after the hero gets there, plus its duration:
     * leaving later never arrives earlier, so the search stays right
     * @param {String} starting_location location id
     * @param {Object} [options]
     * @param {Boolean} [options.with_passages] also take the passages that run for the hero
     * @param {Number} [options.start_week_minute] minute of the week of the departure (get_week_minute()), for the waits
     */
    find_shortest_paths(starting_location, {with_passages = false, start_week_minute = 0} = {}) {
        const priority_queue = new PriorityQueue();
        const distance = {};
        const cost = {}; //tolls and fares along the fastest way
        const route = {}; //target: {from, passage, wait}
        const done = new Set();

        priority_queue.add_to_queue([0,starting_location]);
        distance[starting_location] = 0;
        cost[starting_location] = 0;

        while(!priority_queue.is_queue_empty()) {
            const [, loc1] = priority_queue.shift_from_queue();
            if(done.has(loc1)) {
                continue;
            }
            done.add(loc1);
            const edges = [...(this.adjacent[loc1] || [])];
            if(with_passages) {
                (this.passage_edges[loc1] || []).forEach(passage => {
                    const wait = passage.getWait(start_week_minute + (distance[loc1] || 0));
                    edges.push([passage.to, wait + passage.duration, passage.fare, passage.id, wait]);
                });
            }
            for(const [loc2, weight, toll, passage_id, wait] of edges) {

                if(distance[loc1] == undefined) distance[loc1] = Infinity;
                if(distance[loc2] == undefined) distance[loc2] = Infinity;

                if(distance[loc2] > distance[loc1] + weight) {
                    distance[loc2] = distance[loc1] + weight;
                    cost[loc2] = (cost[loc1] || 0) + (toll || 0);
                    route[loc2] = {from: loc1, passage: passage_id || null, wait: wait || 0};
                    priority_queue.add_to_queue([distance[loc2], loc2]);
                }
            }
        }

        Object.keys(distance).forEach(target => {
            distance[target] = Math.round(distance[target]);
        });
        const key = this.get_path_key(starting_location, with_passages);
        this.costs[key] = cost;
        this.routes[key] = route;
        return distance;
    } 

    /**
     * @param {String} from location id, whose paths were found
     * @param {String} to location id
     * @returns {Number} tolls along the fastest way
     */
    get_travel_cost(from, to, {with_passages = false} = {}) {
        return this.costs[this.get_path_key(from, with_passages)]?.[to] || 0;
    }

    /**
     * @param {String} from location id, whose paths were found
     * @param {String} to location id
     * @param {Object} [options]
     * @param {Boolean} [options.with_passages] the paths found with passages
     * @returns {Array} the steps of the fastest way, in order: [{from, to, passage, wait}] (passage: an id, or null for a road; wait: minutes
     *                  waited for it)
     */
    get_route(from, to, {with_passages = false} = {}) {
        const route = this.routes[this.get_path_key(from, with_passages)];
        const steps = [];
        let current = to;
        while(route && route[current] && current !== from && steps.length < 1000) {
            steps.unshift({from: route[current].from, to: current, passage: route[current].passage, wait: route[current].wait || 0});
            current = route[current].from;
        }
        return current === from ? steps : [];
    }
}

/**
 * @description the way a hired worker walks (docs/workers.md): the fastest by the open roads between safe places and the passages that run,
 *              without the hero's travel skills (a passage weighs its duration: the worker takes the next one that leaves)
 * @param {String} from location id
 * @param {String} to location id
 * @param {Object} options
 * @param {Object} options.locations the locations registry
 * @param {Object} [options.context] get_context()
 * @returns {Object|null} {time, cost} (minutes, tolls and fares), null when there's no way
 */
function find_plain_route(from, to, {locations, context = get_context()}) {
    if(from === to) {
        return {time: 0, cost: 0};
    }
    const is_open_place = location => location && !location.tags?.combat_zone && location.canBeStarted(context);
    const distance = {[from]: 0};
    const cost = {[from]: 0};
    const done = new Set();
    const queue = new PriorityQueue();
    queue.add_to_queue([0, from]);
    while(!queue.is_queue_empty()) {
        const [, current_id] = queue.shift_from_queue();
        if(done.has(current_id)) {
            continue;
        }
        if(current_id === to) {
            return {time: Math.round(distance[to]), cost: cost[to] || 0};
        }
        done.add(current_id);
        const current = locations[current_id];
        const edges = [];
        (current?.connected_locations || []).forEach(connection => {
            if(is_open_place(connection.location) && is_connection_open(connection, context)) {
                edges.push([connection.location.id, connection.travel_time ?? default_travel_time, get_connection_toll(connection, context)]);
            }
        });
        Object.values(passages).forEach(passage => {
            if(passage.from === current_id && is_open_place(locations[passage.to]) && is_passage_open(passage, context)) {
                edges.push([passage.to, passage.duration, passage.fare || 0]);
            }
        });
        edges.forEach(([target, weight, toll]) => {
            if(distance[target] === undefined || distance[target] > distance[current_id] + weight) {
                distance[target] = distance[current_id] + weight;
                cost[target] = (cost[current_id] || 0) + (toll || 0);
                queue.add_to_queue([distance[target], target]);
            }
        });
    }
    return null;
}

export {Pathfinder, speed_modifiers_from_skills, is_connection_open, get_connection_toll, is_passage_open, find_plain_route};
