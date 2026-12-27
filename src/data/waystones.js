"use strict";

/*
    waystones (docs/world.md, W3): old standing stones in the hubs of the far regions and in the Town; touching one attunes the hero to
    it (waystones.js), and "Waystep" goes from an attuned stone to another at once, for mana once awakened, or for a waystone shard

    new Waystone({location_id, name, attune_conditions, attune_conditions_text})
        location_id: the safe location the stone stands in (one stone per location)
        name: how it's called in the log and the menu ("the Town waystone")
        attune_conditions, attune_conditions_text: conditions.js, what attuning asks for (by default a soul of config.waystone_soul_class)
    this file is pure data, with config for the default conditions
*/

import { config } from "../config.js";

class Waystone {
    constructor({location_id, name, attune_conditions, attune_conditions_text}) {
        this.location_id = location_id;
        this.name = name;
        this.attune_conditions = attune_conditions || {regression: {soul_class: {at_least: config.waystone_soul_class}}};
        this.attune_conditions_text = attune_conditions_text || `it only answers a soul of class ${config.waystone_soul_class} or above`;
    }
}

const waystones = {};

/**
 * @param {Waystone} waystone registered under its location
 */
function add_waystone(waystone) {
    waystones[waystone.location_id] = waystone;
}

add_waystone(new Waystone({location_id: "Town square", name: "the Town waystone"}));
add_waystone(new Waystone({location_id: "Riverbank", name: "the river waystone"}));
add_waystone(new Waystone({location_id: "Mountain camp", name: "the mountain waystone"}));
add_waystone(new Waystone({location_id: "Swampland tribe", name: "the swamp waystone"}));
add_waystone(new Waystone({location_id: "Motherwood", name: "the Motherwood waystone"}));
add_waystone(new Waystone({location_id: "Starfall crater", name: "the crater waystone"}));
add_waystone(new Waystone({location_id: "Hollow of ages", name: "the hollow waystone"}));

export { Waystone, waystones, add_waystone };
