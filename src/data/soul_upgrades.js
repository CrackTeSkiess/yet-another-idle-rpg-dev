"use strict";

/*
    permanent upgrades bought with stored souls, in the limbo between two loops (see regression.js)

    cost of the next level is base_cost * cost_scaling^current_level
    the level can't go above getMaxLevel(soul class index): base_max_level, plus levels_per_class for each soul class above F
    (see data/monster_classes.js), up to max_level; upgrades without base_max_level can always reach max_level;
    an upgrade with required_class can't be bought at all before the hero's soul reaches that class
    getBonus(level) returns the total bonus at that level:
        stats and xp_multipliers are added to the hero as a bonus source (same format as for achievements),
        soul_gain is a multiplier for souls gathered from kills
        max_wounds is added to config.max_wounds (applies right away)
        anchor_slots is added to config.anchor_slots (applies right away)
        imprint_slots: how many items of the life that ended can be imprinted in a limbo (applies right away, see get_imprint_slots)
        keeps says what else survives a regression (see build_regressed_save), from the next regression on:
            money: share of the money that is kept (0 to 1); equipment, storage, properties, paths, waystones: true if kept;
            pocket: how many favourite stacks of the carried inventory are kept; level_share: share of the highest character level to start at
    name and description are translation keys
    category "attribute" marks the repeatable flat bonuses to the basic stats (no max level, each level costs more),
    shown in their own compact list in the limbo

    material things (money, items, properties) are lost on regression unless the matching "Soulbound" upgrade is bound;
    since upgrades are bought in the limbo, after a regression already happened, they apply from the next regression on
*/

import { get_class_by_id } from "./monster_classes.js";
import { config } from "../config.js";

class SoulUpgrade {
    constructor({id, name, description, category = "general", max_level, base_max_level, levels_per_class = 0, required_class, base_cost, cost_scaling, getBonus, getEffectText,
                 requires_awakening = false}) {
        this.id = id;
        this.category = category; //"general" or "attribute"
        this.requires_awakening = requires_awakening; //only shown and bought once the hero is awakened to magic (magic.js, docs/magic.md)
        this.name = name;
        this.description = description;
        this.max_level = max_level;
        this.base_max_level = base_max_level ?? max_level;
        this.levels_per_class = levels_per_class;
        this.required_class = required_class; //id of the soul class needed to buy it at all (data/monster_classes.js), optional
        this.base_cost = base_cost;
        this.cost_scaling = cost_scaling;
        this.getBonus = getBonus;
        this.getEffectText = getEffectText;
    }

    getCost(current_level) {
        return Math.round(this.base_cost * this.cost_scaling ** current_level);
    }

    /**
     * @param {Number} soul_class_index index of the hero's soul class (0 for F)
     * @returns {Number} highest level that can be bought with that soul class
     */
    getMaxLevel(soul_class_index) {
        if(this.required_class && (soul_class_index || 0) < get_class_by_id(this.required_class).index) {
            return 0;
        }
        return Math.min(this.max_level, this.base_max_level + this.levels_per_class * (soul_class_index || 0));
    }
}

const soul_upgrades = {};

soul_upgrades["Sharpened soul"] = new SoulUpgrade({
    name: "soul upgrade sharpened soul name",
    description: "soul upgrade sharpened soul desc",
    max_level: 40,
    base_max_level: 10,
    levels_per_class: 5,
    base_cost: 150,
    cost_scaling: 1.3,
    getBonus: (level) => ({xp_multipliers: {all_skill: 1 + 0.05 * level}}),
    getEffectText: (level) => `+${5 * level}% skill xp`,
});

soul_upgrades["Hardened body"] = new SoulUpgrade({
    name: "soul upgrade hardened body name",
    description: "soul upgrade hardened body desc",
    max_level: 40,
    base_max_level: 10,
    levels_per_class: 5,
    base_cost: 180,
    cost_scaling: 1.3,
    getBonus: (level) => ({stats: {max_health: {multiplier: 1 + 0.02 * level}}}),
    getEffectText: (level) => `+${2 * level}% max health`,
});

soul_upgrades["Soul harvest"] = new SoulUpgrade({
    name: "soul upgrade soul harvest name",
    description: "soul upgrade soul harvest desc",
    max_level: 40,
    base_max_level: 10,
    levels_per_class: 5,
    base_cost: 300,
    cost_scaling: 1.35,
    getBonus: (level) => ({soul_gain: 1 + 0.1 * level}),
    getEffectText: (level) => `+${10 * level}% souls`,
});

soul_upgrades["Soulbound purse"] = new SoulUpgrade({
    name: "soul upgrade soulbound purse name",
    description: "soul upgrade soulbound purse desc",
    max_level: 5,
    base_cost: 1000,
    cost_scaling: 1.8,
    getBonus: (level) => ({keeps: {money: 0.1 * level}}),
    getEffectText: (level) => `keeps ${10 * level}% of your money`,
});

soul_upgrades["Soulbound deeds"] = new SoulUpgrade({
    name: "soul upgrade soulbound deeds name",
    description: "soul upgrade soulbound deeds desc",
    max_level: 1,
    required_class: "D",
    base_cost: 5000,
    cost_scaling: 1,
    getBonus: (level) => ({keeps: {properties: level > 0}}),
    getEffectText: () => "keeps the properties you bought",
});

soul_upgrades["Soulbound chest"] = new SoulUpgrade({
    name: "soul upgrade soulbound chest name",
    description: "soul upgrade soulbound chest desc",
    max_level: 1,
    required_class: "C",
    base_cost: 15000,
    cost_scaling: 1,
    getBonus: (level) => ({keeps: {storage: level > 0}}),
    getEffectText: () => "keeps the contents of your personal chest",
});

soul_upgrades["Soulbound gear"] = new SoulUpgrade({
    name: "soul upgrade soulbound gear name",
    description: "soul upgrade soulbound gear desc",
    max_level: 1,
    required_class: "B",
    base_cost: 60000,
    cost_scaling: 1,
    getBonus: (level) => ({keeps: {equipment: level > 0}}),
    getEffectText: () => "keeps everything you have equipped",
});

soul_upgrades["Soulbound pocket"] = new SoulUpgrade({
    name: "soul upgrade soulbound pocket name",
    description: "soul upgrade soulbound pocket desc",
    max_level: 5,
    base_max_level: 1,
    levels_per_class: 1,
    base_cost: 2000,
    cost_scaling: 2,
    getBonus: (level) => ({keeps: {pocket: level}}),
    getEffectText: (level) => `keeps ${level} favourite stack${level > 1 ? "s" : ""} of the items you carry`,
});

soul_upgrades["Soul imprint"] = new SoulUpgrade({
    name: "soul upgrade soul imprint name",
    description: "soul upgrade soul imprint desc",
    max_level: 5,
    base_max_level: 1,
    levels_per_class: 1,
    base_cost: 1500,
    cost_scaling: 2.5,
    getBonus: (level) => ({imprint_slots: level}),
    getEffectText: (level) => `imprint ${level} item${level > 1 ? "s" : ""} of the life that ended, in the limbo`,
});

soul_upgrades["Soul echo"] = new SoulUpgrade({
    name: "soul upgrade soul echo name",
    description: "soul upgrade soul echo desc",
    max_level: 5,
    base_max_level: 1,
    levels_per_class: 1,
    base_cost: 3000,
    cost_scaling: 2.2,
    getBonus: (level) => ({keeps: {level_share: 0.1 * level}}),
    getEffectText: (level) => `start again at ${10 * level}% of your highest character level`,
});

soul_upgrades["Remembered paths"] = new SoulUpgrade({
    name: "soul upgrade remembered paths name",
    description: "soul upgrade remembered paths desc",
    max_level: 1,
    required_class: "C",
    base_cost: 25000,
    cost_scaling: 1,
    getBonus: (level) => ({keeps: {paths: level > 0}}),
    getEffectText: () => "keeps the places you discovered",
});

soul_upgrades["Attuned soul"] = new SoulUpgrade({
    //docs/world.md, W3: the waystones (data/waystones.js) stay attuned through regressions
    name: "soul upgrade attuned soul name",
    description: "soul upgrade attuned soul desc",
    max_level: 1,
    required_class: "B",
    base_cost: 60000,
    cost_scaling: 1,
    getBonus: (level) => ({keeps: {waystones: level > 0}}),
    getEffectText: () => "keeps the waystones you are attuned to",
});

soul_upgrades["Enduring soul"] = new SoulUpgrade({
    name: "soul upgrade enduring soul name",
    description: "soul upgrade enduring soul desc",
    max_level: 2,
    required_class: "C",
    base_cost: 20000,
    cost_scaling: 4,
    getBonus: (level) => ({max_wounds: level}),
    getEffectText: (level) => `+${level} wound${level > 1 ? "s" : ""} before death`,
});

soul_upgrades["Notched hourglass"] = new SoulUpgrade({
    name: "soul upgrade notched hourglass name",
    description: "soul upgrade notched hourglass desc",
    max_level: 2,
    required_class: "D",
    base_cost: 3000,
    cost_scaling: 4,
    getBonus: (level) => ({anchor_slots: level}),
    getEffectText: (level) => `${config.anchor_slots + level} anchors at once`,
});

//attributes: repeatable flat bonuses to the basic stats, bought one level at a time with no max level;
//each level costs cost_scaling times more than the one before, so they keep soaking up souls for the whole game
const soul_attributes = [
    {id: "Soul strength", stat: "strength", per_level: 1, label: "strength"},
    {id: "Soul agility", stat: "agility", per_level: 1, label: "agility"},
    {id: "Soul dexterity", stat: "dexterity", per_level: 1, label: "dexterity"},
    {id: "Soul intuition", stat: "intuition", per_level: 1, label: "intuition"},
    {id: "Soul vitality", stat: "max_health", per_level: 10, label: "max health"},
    {id: "Soul stamina", stat: "max_stamina", per_level: 5, label: "max stamina"},
    {id: "Soul guard", stat: "defense", per_level: 1, label: "defense", base_cost: 300},
    //magic (docs/magic.md, M3): shown once the hero is awakened; skills multiply magic as they multiply strength (M5), so it costs the same
    {id: "Soul magic", stat: "magic", per_level: 1, label: "magic", requires_awakening: true},
    {id: "Soul reservoir", stat: "max_mana", per_level: 5, label: "max mana", requires_awakening: true},
];

soul_attributes.forEach(({id, stat, per_level, label, base_cost = 200, requires_awakening = false}) => {
    soul_upgrades[id] = new SoulUpgrade({
        name: `soul upgrade ${stat} name`,
        description: `soul upgrade ${stat} desc`,
        requires_awakening,
        category: "attribute",
        max_level: Infinity,
        base_cost,
        cost_scaling: 1.15,
        getBonus: (level) => ({stats: {[stat]: {flat: per_level * level}}}),
        getEffectText: (level) => `+${per_level * level} ${label}`,
    });
});

Object.keys(soul_upgrades).forEach(upgrade_id => {
    soul_upgrades[upgrade_id].id = upgrade_id;
});

export { soul_upgrades };
