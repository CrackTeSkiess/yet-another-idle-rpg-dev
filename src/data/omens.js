"use strict";

/*
    omens: goals the hourglass sets for a life (see regression.js); config.omen_count of them are drawn when a loop ends,
    for the next life, shown in the limbo (where each can be rerolled for stored souls) and followed from waking up

    a fulfilled omen adds its soul_bonus to the omen multiplier of that life, which multiplies all its souls when it ends
    (before the death loss); the omens of a life are gone when it ends, fulfilled or not

    event: what moves an omen forward, reported by main.js with details:
        kill ({class_index, enemy, soul_pressure, first_kill}): a bestiary kill by the hero, outside of special combats; first_kill
            when that kind was never killed in any life before (enemy_killcount, kept by a regression)
        clear ({class_index}): a combat zone cleared, not a story fight
        craft ({amount}), gather ({amount}), level ({level}): the hero's character level after a level up, and on waking up
        lingering: souls of the last death taken back
        vengeance ({enemy}): the hero's nemesis killed (see regression.js)
        contract ({board, template_id}): a contract or a commission handed in (see contracts.js)
        cast ({spell, school}): a spell cast, in combat or not (magic.js)
        end ({cause, kills}): the life ends, with the kills of the whole loop
    fail_event: an event that makes the omen fail for good (the "Unbroken" omen fails at the first wound)
    target: how much progress fulfils it; prepare(context) can override it and set details that the omen keeps
            (context: {soul_index, highest_level, known_enemies: [{name, class_index}], unknown_enemies: [{name, class_index}],
            lingering: {location_id} or null, nemesis: {enemy} or null, awakened: Boolean})
    advance(omen, details): progress after the event
    start(omen, {character_level}): on waking up, before any event
    getParams(omen, {get_location_name}): params of the description (a translation key, like the name)
    isAvailable(context): whether it can be drawn
    weight: how likely it is to be drawn, relative to the others
*/

import { config } from "../config.js";
import { monster_classes } from "./monster_classes.js";

const omen_events = ["kill", "clear", "craft", "gather", "level", "lingering", "end", "wound", "vengeance", "contract", "cast", "discover"];

class Omen {
    constructor({id, name, description, event, fail_event = null, target = 1, soul_bonus = 0.05, weight = 1,
                 prepare = () => ({}), start = () => {}, advance = (omen) => omen.progress + 1, getParams = (omen) => [omen.target],
                 isAvailable = () => true}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.event = event;
        this.fail_event = fail_event;
        this.target = target;
        this.soul_bonus = soul_bonus;
        this.weight = weight;
        this.prepare = prepare;
        this.start = start;
        this.advance = advance;
        this.getParams = getParams;
        this.isAvailable = isAvailable;
    }

    /**
     * @param {Object} context see the top of the file
     * @returns {Object} the omen of a life, as saved: {id, target, progress, done, failed, ...details from prepare()}
     */
    draw(context) {
        return {id: this.id, target: this.target, progress: 0, done: false, failed: false, ...this.prepare(context)};
    }
}

/**
 * @returns {Number} index of the lowest monster class that omens about the hero's frontier ask for: one below the soul's class
 */
function get_frontier_class_index(context) {
    return Math.max(0, (context.soul_index || 0) - 1);
}

const omens = {};

omens["Hunt"] = new Omen({
    name: "omen hunt name",
    description: "omen hunt desc",
    event: "kill",
    target: 200,
    prepare: (context) => ({class_index: get_frontier_class_index(context)}),
    advance: (omen, {class_index}) => omen.progress + ((class_index ?? -1) >= omen.class_index ? 1 : 0),
    getParams: (omen) => [omen.target, monster_classes[omen.class_index]?.id],
});

omens["Prey"] = new Omen({
    //one kind of monster from the bestiary, preferably of the hero's frontier
    name: "omen prey name",
    description: "omen prey desc",
    event: "kill",
    target: 50,
    prepare: (context) => {
        const frontier = get_frontier_class_index(context);
        const enemies = context.known_enemies || [];
        const best_class = Math.max(...enemies.map(enemy => enemy.class_index));
        const candidates = enemies.filter(enemy => enemy.class_index >= Math.min(frontier, best_class));
        return {enemy: candidates[Math.floor(Math.random() * candidates.length)]?.name};
    },
    advance: (omen, {enemy}) => omen.progress + (enemy === omen.enemy ? 1 : 0),
    getParams: (omen) => [omen.target, omen.enemy],
    isAvailable: (context) => (context.known_enemies || []).length > 0,
});

omens["Conquest"] = new Omen({
    name: "omen conquest name",
    description: "omen conquest desc",
    event: "clear",
    target: 5,
    prepare: (context) => ({class_index: get_frontier_class_index(context)}),
    advance: (omen, {class_index}) => omen.progress + ((class_index ?? -1) >= omen.class_index ? 1 : 0),
    getParams: (omen) => [omen.target, monster_classes[omen.class_index]?.id],
});

omens["Forge"] = new Omen({
    name: "omen forge name",
    description: "omen forge desc",
    event: "craft",
    target: 40,
    advance: (omen, {amount}) => omen.progress + (amount || 0),
});

omens["Gatherer"] = new Omen({
    name: "omen gatherer name",
    description: "omen gatherer desc",
    event: "gather",
    target: 150,
    advance: (omen, {amount}) => omen.progress + (amount || 0),
});

omens["Growth"] = new Omen({
    //the best level of all lives; raised on waking up if the hero already starts close to it (anchor, "Soul echo")
    name: "omen growth name",
    description: "omen growth desc",
    event: "level",
    prepare: (context) => ({target: Math.max(config.omen_min_level, context.highest_level || 0)}),
    start: (omen, {character_level}) => {
        omen.target = Math.max(omen.target, (character_level || 0) + config.omen_level_margin);
    },
    advance: (omen, {level}) => Math.max(omen.progress, level || 0),
});

omens["Unbroken"] = new Omen({
    //checked when the life ends: by the hourglass, after a real loop of fighting, without a single wound
    name: "omen unbroken name",
    description: "omen unbroken desc",
    event: "end",
    fail_event: "wound",
    soul_bonus: 0.1,
    advance: (omen, {cause, kills}) => omen.progress + (cause === "hourglass" && (kills || 0) >= config.loop_achievement_min_kills ? 1 : 0),
    getParams: () => [config.loop_achievement_min_kills],
});

omens["Return"] = new Omen({
    //only when souls linger from the death that ended the last life
    name: "omen return name",
    description: "omen return desc",
    event: "lingering",
    prepare: (context) => ({location_id: context.lingering?.location_id}),
    getParams: (omen, {get_location_name} = {}) => [get_location_name ? get_location_name(omen.location_id) : omen.location_id],
    isAvailable: (context) => !!context.lingering,
});

omens["Vengeance"] = new Omen({
    //only while the hero has a nemesis: the monster that killed them, not avenged yet
    name: "omen vengeance name",
    description: "omen vengeance desc",
    event: "vengeance",
    prepare: (context) => ({enemy: context.nemesis?.enemy}),
    advance: (omen, {enemy}) => omen.progress + (enemy === omen.enemy ? 1 : 0),
    getParams: (omen) => [omen.enemy],
    isAvailable: (context) => !!context.nemesis,
});

omens["Defiance"] = new Omen({
    //monsters strengthened by the soul pressure; from soul class C (below that, the pressed classes are too far) to A
    name: "omen defiance name",
    description: "omen defiance desc",
    event: "kill",
    target: 25,
    soul_bonus: 0.1,
    advance: (omen, {soul_pressure}) => omen.progress + ((soul_pressure || 0) > 0 ? 1 : 0),
    isAvailable: (context) => (context.soul_index || 0) >= 3 && (context.soul_index || 0) < monster_classes.length - 1,
});

omens["Contractor"] = new Omen({
    //contracts of the adventurers' guild and artisans' commissions (contracts.js); drawn once a past life reached the level to register
    name: "omen contractor name",
    description: "omen contractor desc",
    event: "contract",
    target: 3,
    isAvailable: (context) => (context.highest_level || 0) >= config.guild_registration_level,
});

omens["Arcana"] = new Omen({
    //spells cast (magic.js), utility spells and those kept up included; only for a hero awakened to magic (it's kept by a regression)
    name: "omen arcana name",
    description: "omen arcana desc",
    event: "cast",
    target: 250,
    isAvailable: (context) => !!context.awakened,
});

omens["First sight"] = new Omen({
    //docs/bestiary.md, B6: kinds never killed in any life; drawn while there are enough of them that can be farmed, up to one class
    //above the soul's
    name: "omen first sight name",
    description: "omen first sight desc",
    event: "kill",
    target: 3,
    advance: (omen, {first_kill}) => omen.progress + (first_kill ? 1 : 0),
    isAvailable: (context) => (context.unknown_enemies || []).filter(enemy => enemy.class_index <= (context.soul_index || 0) + 1).length >= 3,
});

omens["Wayfarer"] = new Omen({
    //docs/world.md, W2: discoveries found by exploring in this life (data/exploration.js), charted ones included
    name: "omen wayfarer name",
    description: "omen wayfarer desc",
    event: "discover",
    target: 3,
    advance: (omen) => omen.progress + 1,
});

Object.keys(omens).forEach(omen_id => {
    omens[omen_id].id = omen_id;
});

export { omens, omen_events, Omen };
