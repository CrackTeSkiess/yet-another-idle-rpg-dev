"use strict";

import { skills } from "./data/skills.js";
import { character } from "./data/character.js";
import { get_context, current_location } from "./main.js";


const speed_modifiers_from_skills = {};
const default_travel_skill = "Running";
const default_travel_time = 60; //realistically shouldn't be relied upon, try to define travel times for every connection
const max_modifier_from_skill = 4;
//skills that shorten every travel (their own coefficient, e.g. Wanderlust: ×0.9 at max level), on top of the connection's skills
const global_travel_skills = ["Wanderlust"];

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
    }

    /**
     * Creates connection from 1 to 2 with provided travel time. Does it one way only, as travel times can be assymetrical
     * @param {*} loc1 
     * @param {*} loc2 
     * @param {*} distance 
     */
    add_connection(loc1, loc2, travel_time) {

        if(!this.adjacent[loc1]) {
            this.adjacent[loc1] = [];
        }

        this.adjacent[loc1].push([loc2,travel_time]);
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
        return global_travel_skills.reduce((modifier, skill_id) => modifier * speed_modifiers_from_skills[skill_id], 1);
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
                        if(location.connected_locations[i].location.canBeStarted(get_context())) { //check if the connected one is available

                            const used_skills = location.connected_locations[i].travel_time_skills || [default_travel_skill];
                            
                            const skill_modifier = this.get_total_skills_modifier(used_skills) * global_modifier;

                            this.add_connection(location.id, location.connected_locations[i].location.id, (location.connected_locations[i].travel_time ?? default_travel_time)*skill_modifier);
                        }
                    }
                }
            }
        });
    }

    /**
     * Finds shortest paths from starting location to all using Dijkstra with priority queue; 
     * as of v0.5 it's a bit too much as there's only a single connection between any given A and B, but routes are likely to become more complicated in future
     * @param {String} starting_location location id
     */
    find_shortest_paths(starting_location) {
        const priority_queue = new PriorityQueue();
        const distance = {};

        priority_queue.add_to_queue([0,starting_location]);
        distance[starting_location] = 0;

        while(!priority_queue.is_queue_empty()) {
            const [, loc1] = priority_queue.shift_from_queue();
            if(this.adjacent[loc1]) { //a minor check for that singular case of having only 1 location, therefore no adjacents, which would throw an error in next line
                for(const [loc2, weight] of this.adjacent[loc1]) {

                    if(distance[loc1] == undefined) distance[loc1] = Infinity;
                    if(distance[loc2] == undefined) distance[loc2] = Infinity;

                    if(distance[loc2] > distance[loc1] + weight) {
                        distance[loc2] = distance[loc1] + weight;
                        priority_queue.add_to_queue([distance[loc2], loc2]);
                    }
                }
            }
        }

        Object.keys(distance).forEach(target => {
            distance[target] = Math.round(distance[target]);
        });
        return distance;
    } 
}

export {Pathfinder, speed_modifiers_from_skills};
