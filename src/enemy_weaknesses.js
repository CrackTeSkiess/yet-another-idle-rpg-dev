"use strict";

/*
    Weaknesses (docs/bestiary.md, B7): each family of creatures is weak to some kinds of damage and resists others, and a creature can
    differ from its family (Enemy.weaknesses: {kind: "weak" | "resists" | "neutral"}, only where it differs). The kind of a hit of the
    hero is the weapon type of the blow (weapon_types in combat_stances.js; the blows of a wand or a staff are magic and have none of
    these kinds) or the element of the spell (Spell.element in data/spells.js). The hero's hits deal ×config.weakness_damage_multiplier
    where it's weak and ×config.resistance_damage_multiplier where it resists (models/combat.js); enemies' blows aren't affected. Fire
    also stops a creature's regeneration for a few of its actions (enemy_traits.regenerates.fire_stop_actions).
    What the hero knows of them is in bestiary_knowledge.js: a family's once one of its creatures is mastered, a creature's own once it is.
    The combat balance model (combat_balance.js) counts them for the sword and the spells of its loadouts.
*/

import { config } from "./config.js";

const damage_kinds = {
    sword: {name: "swords"},
    spear: {name: "spears"},
    axe: {name: "axes"},
    hammer: {name: "hammers"},
    dagger: {name: "daggers"},
    fire: {name: "fire", element: true},
    frost: {name: "frost", element: true},
    lightning: {name: "lightning", element: true},
};

const weakness_levels = ["weak", "resists", "neutral"];

//two weaknesses and one or two resistances per family; the per-class balance of each kind is checked by combat_balance.js
const family_weaknesses = {
    beast: {spear: "weak", fire: "weak", hammer: "resists"}, //quick on its feet, but it fears fire and a hunter's spear
    bird: {lightning: "weak", sword: "weak", hammer: "resists"},
    reptile: {frost: "weak", axe: "weak", dagger: "resists"}, //cold-blooded, and its scales turn a small blade
    insect: {fire: "weak", hammer: "weak", spear: "resists"}, //chitin cracks under a blow, and a point slips off it
    aquatic: {lightning: "weak", spear: "weak", fire: "resists"},
    fabled: {dagger: "weak", axe: "weak", lightning: "resists"},
    dragon: {frost: "weak", spear: "weak", fire: "resists", dagger: "resists"},
    human: {dagger: "weak", axe: "weak", spear: "resists"},
    eldritch: {fire: "weak", dagger: "weak", sword: "resists"},
    construct: {hammer: "weak", lightning: "weak", sword: "resists", dagger: "resists"},
    spirit: {frost: "weak", lightning: "weak", spear: "resists", axe: "resists"}, //blows go through it
    undead: {fire: "weak", hammer: "weak", frost: "resists", lightning: "resists"},
};

/**
 * @param {Object} enemy an Enemy or a template
 * @returns {Object} {kind: "weak" | "resists"}: its family's, with its own differences
 */
function get_enemy_weaknesses(enemy) {
    const weaknesses = {...(family_weaknesses[enemy?.family] || {}), ...(enemy?.weaknesses || {})};
    Object.keys(weaknesses).forEach(kind => {
        if(weaknesses[kind] === "neutral") {
            delete weaknesses[kind];
        }
    });
    return weaknesses;
}

/**
 * @param {Object} enemy
 * @returns {Boolean} whether its weaknesses differ from its family's
 */
function has_own_weaknesses(enemy) {
    const family = family_weaknesses[enemy?.family] || {};
    return Object.keys(enemy?.weaknesses || {}).some(kind => (enemy.weaknesses[kind] === "neutral" ? undefined : enemy.weaknesses[kind]) !== family[kind]);
}

/**
 * @param {Object} enemy
 * @param {String|null} kind a key of damage_kinds, or null (unarmed, a wand's blow, a spell without an element)
 * @returns {Number} the multiplier of the hero's hit of that kind on it
 */
function get_weakness_multiplier(enemy, kind) {
    if(!kind) {
        return 1;
    }
    const level = get_enemy_weaknesses(enemy)[kind];
    return level === "weak" ? config.weakness_damage_multiplier : level === "resists" ? config.resistance_damage_multiplier : 1;
}

/**
 * @param {Object} weaknesses {kind: level}
 * @returns {String} "Weak to fire and spears; resists hammers"
 */
function describe_weaknesses(weaknesses) {
    const list = (level) => {
        const names = Object.keys(damage_kinds).filter(kind => weaknesses[kind] === level).map(kind => damage_kinds[kind].name);
        return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
    };
    const parts = [];
    const weak = list("weak");
    const resists = list("resists");
    if(weak) {
        parts.push(`weak to ${weak}`);
    }
    if(resists) {
        parts.push(`resists ${resists}`);
    }
    if(!parts.length) {
        return "No weakness";
    }
    const text = parts.join("; ");
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export { damage_kinds, weakness_levels, family_weaknesses, get_enemy_weaknesses, has_own_weaknesses, get_weakness_multiplier, describe_weaknesses };
