"use strict";

/*
    rough model of the long-term progression: how many hours of play it takes to reach each soul class
    and to first kill a monster of each class, with the current tunables (config.js, data/monster_classes.js, data/soul_upgrades.js)

    it doesn't simulate combat; the hero's strength is an assumption (class_ramp_hours, shortened by loops and soul upgrades),
    so the results are only as good as the assumptions, which are all in default_assumptions and can be overridden

    runs in the browser (balance_report() in the dev console, with the real enemies)
    and in node, given a list of enemies {name, rank}
*/

import { config } from "./config.js";
import { monster_classes, get_monster_class, get_soul_class, get_soul_value } from "./data/monster_classes.js";
import { soul_upgrades } from "./data/soul_upgrades.js";

const default_assumptions = {
    hours: 6000,                //simulated play time
    step_hours: 0.25,
    loop_hours: 60,             //play time of a loop before the hourglass is turned (or the hero dies)
    kills_per_hour: 40,         //against monsters of the highest class the hero can farm
    lower_class_speedup: 1.6,   //kills per hour are multiplied by this for each class below that one
    max_kills_per_hour: 300,
    //play time into the first loop after which a class can be farmed, without soul pressure (index = class index);
    //classes above S (used for the soul pressure) continue the last ratio
    class_ramp_hours: [0, 3, 8, 18, 35, 60, 100],
    loop_ramp_factor: 0.92,     //each loop lived through makes the ramp shorter (kept skills, knowledge)...
    min_loop_ramp_factor: 0.5,  //...down to this
    //how much each soul upgrade bonus shortens the ramp: ramp / (1 + sum of effect * bonus)
    upgrade_ramp_effects: {all_skill: 0.3, max_health: 0.5, equipment: 0.2, money: 0.1, storage: 0.05, properties: 0.05,
                           pocket: 0.02, paths: 0.1, level_share: 0.3, max_wounds: 0.05, anchor_slots: 0.02,
                           imprint_slots: 0.015, //per item that can be imprinted in the limbo (the souls each imprint costs aren't counted)
                           attribute_levels: 0.0015}, //per level of any attribute upgrade (repeatable flat stats)
    //loop challenges (data/loop_challenges.js), from the second loop on; none by default
    challenge_soul_bonus: 0,    //sum of the soul_bonus of the challenges taken each loop
    challenge_ramp_penalty: 0,  //how much longer the ramp is with them: ramp * (1 + penalty)
    mastered_challenges: 0,     //how many challenges get mastered at each soul class reached
    //omens (data/omens.js), from the second loop on (the first ones are drawn when the first loop ends):
    //sum of the soul_bonus of the omens fulfilled each loop; by default two of the three, at +5% each
    omen_soul_bonus: 0.1,
};

/**
 * @param {Number} class_index may be above the last class (soul pressure)
 * @param {Array} ramp class_ramp_hours
 * @returns {Number} hours into the first loop needed to farm monsters of that effective class
 */
function get_ramp_hours(class_index, ramp) {
    if(class_index < ramp.length) {
        return ramp[class_index];
    }
    const ratio = ramp[ramp.length - 1] / ramp[ramp.length - 2];
    return ramp[ramp.length - 1] * ratio ** (class_index - ramp.length + 1);
}

function get_upgrade_effects(upgrades) {
    const effects = {soul_gain: 1, all_skill: 0, max_health: 0, equipment: 0, money: 0, storage: 0, properties: 0,
                     pocket: 0, paths: 0, level_share: 0, max_wounds: 0, anchor_slots: 0, imprint_slots: 0, attribute_levels: 0};
    Object.keys(upgrades).forEach(upgrade_id => {
        if(soul_upgrades[upgrade_id].category === "attribute") {
            effects.attribute_levels += upgrades[upgrade_id];
            return;
        }
        const bonus = soul_upgrades[upgrade_id].getBonus(upgrades[upgrade_id]);
        effects.soul_gain *= bonus.soul_gain || 1;
        effects.all_skill += (bonus.xp_multipliers?.all_skill || 1) - 1;
        effects.max_health += (bonus.stats?.max_health?.multiplier || 1) - 1;
        effects.equipment += bonus.keeps?.equipment ? 1 : 0;
        effects.money += bonus.keeps?.money || 0;
        effects.storage += bonus.keeps?.storage ? 1 : 0;
        effects.properties += bonus.keeps?.properties ? 1 : 0;
        effects.pocket += bonus.keeps?.pocket || 0;
        effects.paths += bonus.keeps?.paths ? 1 : 0;
        effects.level_share += bonus.keeps?.level_share || 0;
        effects.max_wounds += bonus.max_wounds || 0;
        effects.anchor_slots += bonus.anchor_slots || 0;
        effects.imprint_slots += bonus.imprint_slots || 0;
    });
    return effects;
}

/**
 * @param {Object} params
 * @param {Array} params.enemies [{name, rank}], only those that can be farmed (bestiary enemies)
 * @param {Object} [params.assumptions] overrides of default_assumptions
 * @returns {Object} {soul_classes: [{id, hours, loop}], first_kills: [{id, hours, loop}], loops: [...], upgrades, total_souls}
 */
function simulate_progression({enemies, assumptions = {}}) {
    const a = {...default_assumptions, ...assumptions};
    const free_index = monster_classes.find(c => c.id === config.soul_pressure_free_class)?.index ?? 0;

    const kills = {};
    const upgrades = {};
    Object.keys(soul_upgrades).forEach(id => upgrades[id] = 0);
    let total_souls = 0, stored_souls = 0, loop_souls = 0;
    let loop = 0, loop_time = 0;
    const soul_classes = [{id: monster_classes[0].id, hours: 0, loop: 0}];
    const first_kills = [];
    const loops = [];

    const types = enemies.map(enemy => ({name: enemy.name, rank: enemy.rank, class_index: get_monster_class(enemy.rank).index, value: get_soul_value(enemy.rank)}));

    for(let time = 0; time < a.hours; time += a.step_hours) {
        const effects = get_upgrade_effects(upgrades);
        const ramp_factor = Math.max(a.min_loop_ramp_factor, a.loop_ramp_factor ** loop)
                          / (1 + Object.keys(a.upgrade_ramp_effects).reduce((sum, key) => sum + a.upgrade_ramp_effects[key] * effects[key], 0));
        const soul_index = get_soul_class(total_souls).index;
        const with_challenges = loop > 0;
        const challenge_ramp = with_challenges ? 1 + a.challenge_ramp_penalty : 1;
        const soul_gain = effects.soul_gain
                        * (with_challenges ? 1 + a.challenge_soul_bonus : 1)
                        * (with_challenges ? 1 + config.challenge_mastery_soul_bonus * a.mastered_challenges * (soul_index + 1) : 1);

        //highest effective class reachable now, and the best enemy to farm
        let frontier = 0;
        types.forEach(type => {
            const gap = Math.max(0, type.class_index - Math.max(soul_index, free_index));
            if(get_ramp_hours(type.class_index + gap, a.class_ramp_hours) * ramp_factor * challenge_ramp <= loop_time) {
                frontier = Math.max(frontier, type.class_index + gap);
            }
        });

        let best = null;
        types.forEach(type => {
            const gap = Math.max(0, type.class_index - Math.max(soul_index, free_index));
            const effective = type.class_index + gap;
            if(get_ramp_hours(effective, a.class_ramp_hours) * ramp_factor * challenge_ramp > loop_time) {
                return;
            }
            const rate = Math.min(a.max_kills_per_hour, a.kills_per_hour * a.lower_class_speedup ** (frontier - effective));
            const lifetime = kills[type.name] || 0;
            const decay = Math.max(config.soul_kill_decay_floor, 1 / (1 + lifetime / config.soul_kill_decay_scale));
            const first_bonus = lifetime === 0 ? config.soul_first_kill_multiplier * type.value : 0;
            const souls_per_hour = rate * type.value * decay + first_bonus / a.step_hours;
            if(!best || souls_per_hour > best.souls_per_hour) {
                best = {type, rate, souls_per_hour};
            }
        });

        if(best) {
            const count = best.rate * a.step_hours;
            const lifetime = kills[best.type.name] || 0;
            if(lifetime === 0) {
                loop_souls += config.soul_first_kill_multiplier * best.type.value * soul_gain;
                const class_id = monster_classes[best.type.class_index].id;
                if(!first_kills.some(entry => entry.id === class_id)) {
                    first_kills.push({id: class_id, hours: time, loop});
                }
            }
            //integral of the decay over the kills of this step
            const scale = config.soul_kill_decay_scale;
            const floor_kills = scale * (1 / config.soul_kill_decay_floor - 1);
            const decaying = Math.max(0, Math.min(lifetime + count, floor_kills) - lifetime);
            const souls = best.type.value * (scale * Math.log((1 + (lifetime + decaying) / scale) / (1 + lifetime / scale))
                                              + (count - decaying) * config.soul_kill_decay_floor);
            loop_souls += souls * soul_gain;
            kills[best.type.name] = lifetime + count;
        }

        loop_time += a.step_hours;
        if(loop_time >= a.loop_hours) {
            //turn the hourglass: store the souls (multiplied by the fulfilled omens), buy the cheapest upgrades the soul class allows
            const stored_now = Math.floor(loop_souls * (loop > 0 ? 1 + a.omen_soul_bonus : 1));
            total_souls += stored_now;
            stored_souls += stored_now;
            loop_souls = 0;
            loop++;
            loop_time = 0;

            const soul_class = get_soul_class(total_souls);
            if(soul_class.index >= soul_classes.length) {
                for(let i = soul_classes.length; i <= soul_class.index; i++) {
                    soul_classes.push({id: monster_classes[i].id, hours: time, loop});
                }
            }

            let bought = true;
            while(bought) {
                bought = false;
                let cheapest = null;
                Object.keys(soul_upgrades).forEach(id => {
                    const upgrade = soul_upgrades[id];
                    if(upgrade.requires_awakening || upgrades[id] >= upgrade.getMaxLevel(soul_class.index)) {
                        //the model doesn't simulate magic, so the magic attributes aren't bought
                        return;
                    }
                    const cost = upgrade.getCost(upgrades[id]);
                    if(cost <= stored_souls && (!cheapest || cost < cheapest.cost)) {
                        cheapest = {id, cost};
                    }
                });
                if(cheapest) {
                    stored_souls -= cheapest.cost;
                    upgrades[cheapest.id]++;
                    bought = true;
                }
            }
            loops.push({loop, hours: time, stored: stored_now, total_souls, soul_class: soul_class.id, frontier, upgrades: {...upgrades}});
        }
    }

    return {soul_classes, first_kills, loops, upgrades, total_souls, assumptions: a};
}

/**
 * @returns {String} readable summary of simulate_progression()
 */
function format_progression_report(result) {
    const lines = [];
    const fmt = hours => hours >= 100 ? `${Math.round(hours)} h` : `${Math.round(hours * 10) / 10} h`;
    lines.push("Soul class reached (total souls stored):");
    result.soul_classes.forEach(entry => {
        const threshold = monster_classes.find(c => c.id === entry.id).soul_threshold;
        lines.push(`  ${entry.id}: ${fmt(entry.hours)} (loop ${entry.loop}, ${threshold} souls)`);
    });
    lines.push("First kill of a monster of each class:");
    result.first_kills.forEach(entry => lines.push(`  ${entry.id}: ${fmt(entry.hours)} (loop ${entry.loop})`));
    lines.push(`After ${result.assumptions.hours} h: ${result.total_souls} souls stored in all, upgrades: `
                + Object.keys(result.upgrades).filter(id => result.upgrades[id]).map(id => `${id} ${result.upgrades[id]}`).join(", "));
    return lines.join("\n");
}

export { default_assumptions, simulate_progression, format_progression_report };
