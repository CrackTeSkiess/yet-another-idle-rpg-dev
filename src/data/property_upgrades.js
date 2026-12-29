"use strict";

import { run_region_hooks } from "./regions/index.js";

/*
    property upgrades (docs/gameplay.md item 14): improvements the hero buys for a home they own, from the home's own menu

    a property lists the ids of the upgrades it can take in LocationProperty.upgrades; an upgrade costs money and materials
    (each {item_id, count} or {material_type, count}, the cheapest matching stacks are taken first)

    effects:
        sleep_multiplier: health, stamina and Sleeping xp gained while sleeping there are multiplied by it
        wound_healing_minutes: uninterrupted sleep there that heals all wounds, instead of config.wound_healing_sleep_minutes
        warm_sleep: no cold status while sleeping there
        crafting_tiers: {crafting_category: tiers}, added to the tiers of the home's crafting station (if it has one)
        worker_slots: more workers the hero can employ while they own the home (docs/workers.md, H3)

    bought upgrades are kept in property_upgrade_state (properties.js), saved as "property_upgrades"
*/

class PropertyUpgrade {
    /**
     * @param {Object} param0
     * @param {String} param0.name
     * @param {String} param0.description
     * @param {Number} param0.price in base currency units (1W)
     * @param {Array} param0.materials [{item_id, count} | {material_type, count}]
     * @param {Object} param0.effects see above
     */
    constructor({name, description = "", price = 0, materials = [], effects = {}}) {
        this.name = name;
        this.description = description;
        this.price = price;
        this.materials = materials;
        this.effects = effects;
    }
}

const property_upgrades = {};

property_upgrades["Feather bed"] = new PropertyUpgrade({
    name: "Feather bed",
    description: "A deep mattress stuffed with down and soft furs, in place of the old one. You sleep better, and you heal faster",
    price: 10000,
    materials: [{material_type: "pelt", count: 20}],
    effects: {
        sleep_multiplier: 1.5,
        wound_healing_minutes: 360,
    },
});

property_upgrades["Hearth"] = new PropertyUpgrade({
    name: "Hearth",
    description: "A proper stone hearth that keeps the place warm through the night, and a better fire to cook on",
    price: 5000,
    materials: [{material_type: "stone brick", count: 20}],
    effects: {
        warm_sleep: true,
        crafting_tiers: {cooking: 1},
    },
});

property_upgrades["Workbench"] = new PropertyUpgrade({
    name: "Workbench",
    description: "A heavy workbench of ironwood, with vices and clamps that hold anything still. Finer work becomes possible",
    price: 30000,
    materials: [{item_id: "Processed ironwood", count: 10}],
    effects: {
        crafting_tiers: {crafting: 1, woodworking: 1},
    },
});

//room for hired hands (docs/workers.md, H3): every home with a bed can take one (data/locations.js adds it to their lists)
property_upgrades["Bunkhouse"] = new PropertyUpgrade({
    name: "Bunkhouse",
    description: "A plank bunkhouse out back, with bunks and a stove, where hired hands can sleep between shifts. You can keep one more of them in your service",
    price: 15000,
    materials: [{material_type: "wood", count: 30}],
    effects: {
        worker_slots: 1,
    },
});

//the upgrades of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "property_upgrades", registry: property_upgrades, parts: {property_upgrades, PropertyUpgrade}});

Object.keys(property_upgrades).forEach(upgrade_id => {
    property_upgrades[upgrade_id].id = upgrade_id;
});

export { property_upgrades, PropertyUpgrade };
