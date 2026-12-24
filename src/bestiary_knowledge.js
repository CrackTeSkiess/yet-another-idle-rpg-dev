"use strict";

/*
    What the hero knows of each kind of creature (docs/bestiary.md, B2), from the kills of the bestiary (enemy_killcount, kept by
    a regression): nothing to save. Unknown creatures of an unlocked zone show as "???" with their class, family and habitat;
    an observed one shows its habits, its traits explained and when it comes out; studying and mastering it give small bonuses in
    the fight (models/combat.js, next to the nemesis multiplier).
*/

import { enemy_killcount, enemy_templates } from "./enemies.js";
import { get_monster_class } from "./data/monster_classes.js";
import { config } from "./config.js";
import { get_enemy_weaknesses, has_own_weaknesses } from "./enemy_weaknesses.js";

const knowledge_levels = [
    {id: "unknown", name: "Unknown", kills: 0, description: "You've never fought one"},
    {id: "encountered", name: "Encountered", kills: 1, description: "You know what it looks like and what it can do"},
    {id: "observed", name: "Observed", kills: 10, description: "You know its habits, its traits and when it comes out"},
    {id: "studied", name: "Studied", kills: 50, description: "You know where to strike: +5% damage to it"},
    {id: "mastered", name: "Mastered", kills: 200, description: "You know it inside out: +10% damage to it, 10% less damage from it, and its weaknesses"},
];

//bonuses of each level (the index of knowledge_levels): damage dealt to that kind, damage taken from it
const knowledge_damage_multipliers = [1, 1, 1, 1.05, 1.1];
const knowledge_damage_taken_multipliers = [1, 1, 1, 1, 0.9];

/**
 * @param {String} enemy_id an enemy_templates key
 * @returns {Number} the index of the hero's knowledge level of that kind in knowledge_levels
 */
function get_knowledge_level(enemy_id) {
    const kills = enemy_killcount[enemy_id] || 0;
    let level = 0;
    knowledge_levels.forEach((knowledge_level, index) => {
        if(kills >= knowledge_level.kills) {
            level = index;
        }
    });
    return level;
}

/**
 * @param {String} enemy_id
 * @param {String} level_id an id of knowledge_levels
 * @returns {Boolean} whether the hero knows that kind at least that well
 */
function is_known_at_least(enemy_id, level_id) {
    return get_knowledge_level(enemy_id) >= knowledge_levels.findIndex(level => level.id === level_id);
}

/**
 * @param {String} enemy_id
 * @returns {Number} the multiplier of the hero's damage to that kind
 */
function get_knowledge_damage_multiplier(enemy_id) {
    return knowledge_damage_multipliers[get_knowledge_level(enemy_id)];
}

/**
 * @param {String} enemy_id
 * @returns {Number} the multiplier of the damage that kind deals the hero
 */
function get_knowledge_damage_taken_multiplier(enemy_id) {
    return knowledge_damage_taken_multipliers[get_knowledge_level(enemy_id)];
}

/**
 * @param {String} enemy_id
 * @returns {Object|null} the next level and the kills it needs, or null once mastered
 */
function get_next_knowledge_level(enemy_id) {
    const next = knowledge_levels[get_knowledge_level(enemy_id) + 1];
    return next ? {level: next, kills_left: next.kills - (enemy_killcount[enemy_id] || 0)} : null;
}

/*
    weaknesses (enemy_weaknesses.js, docs/bestiary.md B7): mastering a creature teaches what its family is weak to and resists, and
    its own differences; a creature that doesn't differ from its family shows them once any of its family is mastered
*/

/**
 * @param {String} family_id an id of enemy_families
 * @returns {Boolean} whether a creature of that family in the bestiary is mastered
 */
function is_family_weakness_known(family_id) {
    return Object.values(enemy_templates).some(enemy => enemy.add_to_bestiary && enemy.family === family_id && is_known_at_least(enemy.name, "mastered"));
}

/**
 * @param {String} enemy_id
 * @returns {Object} {known, family_known, differs, weaknesses}: weaknesses ({kind: level}) are only given when known
 */
function get_weakness_knowledge(enemy_id) {
    const enemy = enemy_templates[enemy_id];
    const family_known = !!enemy?.family && is_family_weakness_known(enemy.family);
    const differs = has_own_weaknesses(enemy);
    const known = !!enemy && (is_known_at_least(enemy_id, "mastered") || (family_known && !differs));
    return {known, family_known, differs, weaknesses: known ? get_enemy_weaknesses(enemy) : null};
}

/*
    achievements of the bestiary (docs/bestiary.md, B6; data/achievements.js): every creature of some classes killed at least once,
    guardians left out (they have their own achievements), or config.bestiarist_studied_kinds kinds studied; kills are kept by a
    regression, so they count all lives. main.js checks them on startup, at each first kill of a kind and each kind newly studied.
*/
const bestiary_achievements = {
    "Naturalist": {classes: ["F", "E", "D"]},
    "Monster hunter": {classes: ["C", "B", "A"]},
    "Slayer of ages": {classes: ["S"]},
    "Bestiarist": {studied: true},
};

/**
 * @param {Array} classes ids of monster classes
 * @returns {Array} keys of the bestiary creatures of those classes, guardians left out
 */
function get_bestiary_creatures_of_classes(classes) {
    return Object.keys(enemy_templates).filter(enemy_id => enemy_templates[enemy_id].add_to_bestiary && !enemy_templates[enemy_id].tags?.guardian
                                                         && classes.includes(get_monster_class(enemy_templates[enemy_id].rank).id));
}

/**
 * @param {String} achievement_id a key of bestiary_achievements
 * @returns {{done: Number, total: Number}} how far the hero is
 */
function get_bestiary_achievement_progress(achievement_id) {
    const achievement = bestiary_achievements[achievement_id];
    if(achievement.studied) {
        const studied = Object.keys(enemy_killcount).filter(enemy_id => enemy_templates[enemy_id]?.add_to_bestiary && is_known_at_least(enemy_id, "studied")).length;
        return {done: studied, total: config.bestiarist_studied_kinds};
    }
    const creatures = get_bestiary_creatures_of_classes(achievement.classes);
    return {done: creatures.filter(enemy_id => enemy_killcount[enemy_id] > 0).length, total: creatures.length};
}

/**
 * @returns {Array} ids of the bestiary achievements whose condition is met
 */
function get_earned_bestiary_achievements() {
    return Object.keys(bestiary_achievements).filter(achievement_id => {
        const {done, total} = get_bestiary_achievement_progress(achievement_id);
        return total > 0 && done >= total;
    });
}

export { is_family_weakness_known, get_weakness_knowledge, bestiary_achievements, get_bestiary_creatures_of_classes, get_bestiary_achievement_progress, get_earned_bestiary_achievements,
         knowledge_levels, knowledge_damage_multipliers, knowledge_damage_taken_multipliers, get_knowledge_level, is_known_at_least,
         get_knowledge_damage_multiplier, get_knowledge_damage_taken_multiplier, get_next_knowledge_level };
