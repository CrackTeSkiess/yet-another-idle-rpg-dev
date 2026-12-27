"use strict";

import { region_modules } from "./regions/index.js";

/*
    other cradles (docs/world.md, W6): where a life that starts on the very first day begins

    the village is the first one; a region module can add another (its "origin"), which the hero can choose in the limbo once they
    remember it (its memory, given when they first get there in some life); the choice is kept (regression_state.origin) and only
    matters when the hero wakes up at the awakening, not at an anchor

    on waking up there (leave_limbo() in main.js), the origin's rewards are given (the places to unlock, so that the village stays
    reachable by road, and the textlines of whoever finds the hero) and the hero is moved to its location; the life remembers where it
    began (origin_state in regression.js, saved with the world, so an anchor keeps its own), which the condition
    regression: {origin: {yes, not}} reads, e.g. for the lines of the one who takes the hero in
*/

class Origin {
    /**
     * @param {Object} param0
     * @param {String} param0.id
     * @param {String} param0.name translation key, e.g. "on the beach of Gullhaven"
     * @param {String} param0.description translation key
     * @param {String} param0.location where the hero wakes up
     * @param {String} [param0.memory] the memory it takes to choose it (none for the village)
     * @param {Object} [param0.rewards] given on waking up there (unlocks: locations, textlines...)
     * @param {String} param0.wake_text translation key of the message on waking up there
     */
    constructor({id, name, description, location, memory = null, rewards = {}, wake_text}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.location = location;
        this.memory = memory;
        this.rewards = rewards;
        this.wake_text = wake_text;
    }
}

const village_origin_id = "Village";

const origins = {};

origins[village_origin_id] = new Origin({
    id: village_origin_id,
    name: "origin village name",
    description: "origin village desc",
    location: "Village",
    wake_text: "origin village wake",
});

region_modules.forEach(module => {
    if(module.origin) {
        origins[module.origin.id] = new Origin(module.origin);
    }
});

export { origins, Origin, village_origin_id };
