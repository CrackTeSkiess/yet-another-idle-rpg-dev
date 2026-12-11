"use strict";

/*
    permanent upgrades bought with stored souls, in the limbo between two loops (see regression.js)

    cost of the next level is base_cost * cost_scaling^current_level
    getBonus(level) returns the total bonus at that level:
        stats and xp_multipliers are added to the hero as a bonus source (same format as for achievements),
        soul_gain is a multiplier for souls gathered from kills
    name and description are translation keys
*/

class SoulUpgrade {
    constructor({id, name, description, max_level, base_cost, cost_scaling, getBonus, getEffectText}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.max_level = max_level;
        this.base_cost = base_cost;
        this.cost_scaling = cost_scaling;
        this.getBonus = getBonus;
        this.getEffectText = getEffectText;
    }

    getCost(current_level) {
        return Math.round(this.base_cost * this.cost_scaling ** current_level);
    }
}

const soul_upgrades = {};

soul_upgrades["Sharpened soul"] = new SoulUpgrade({
    name: "soul upgrade sharpened soul name",
    description: "soul upgrade sharpened soul desc",
    max_level: 10,
    base_cost: 150,
    cost_scaling: 1.6,
    getBonus: (level) => ({xp_multipliers: {all_skill: 1 + 0.05 * level}}),
    getEffectText: (level) => `+${5 * level}% skill xp`,
});

soul_upgrades["Hardened body"] = new SoulUpgrade({
    name: "soul upgrade hardened body name",
    description: "soul upgrade hardened body desc",
    max_level: 10,
    base_cost: 180,
    cost_scaling: 1.5,
    getBonus: (level) => ({stats: {max_health: {multiplier: 1 + 0.02 * level}}}),
    getEffectText: (level) => `+${2 * level}% max health`,
});

soul_upgrades["Soul harvest"] = new SoulUpgrade({
    name: "soul upgrade soul harvest name",
    description: "soul upgrade soul harvest desc",
    max_level: 10,
    base_cost: 300,
    cost_scaling: 1.8,
    getBonus: (level) => ({soul_gain: 1 + 0.1 * level}),
    getEffectText: (level) => `+${10 * level}% souls`,
});

Object.keys(soul_upgrades).forEach(upgrade_id => {
    soul_upgrades[upgrade_id].id = upgrade_id;
});

export { soul_upgrades };
