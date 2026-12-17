"use strict";

import { config } from "../config.js";

/*
    monster classes, from F (weakest) to S (strongest)

    an enemy's class comes from its rank (see enemies.js): the class with the highest min_rank that is not above it;
    ranks above the last min_rank are all S

    soul_value: souls for a kill of an enemy of the lowest rank of the class, before the decay and the soul gain multiplier;
                each rank above min_rank multiplies it by config.soul_value_rank_multiplier
    soul_threshold: total souls ever stored (regression_state.total_souls) that the hero's soul needs to reach this class;
                spending souls doesn't lower it

    monsters of a class above both the hero's soul class and config.soul_pressure_free_class are strengthened by the soul pressure
    (config.soul_pressure_multipliers, once per class of difference), see get_soul_pressure_multipliers()

    the numbers are tuned with the balance model (src/balance_model.js, balance_report() in the dev console)
*/

const monster_classes = [
    {id: "F", min_rank: 1,  soul_value: 1,   soul_threshold: 0},
    {id: "E", min_rank: 3,  soul_value: 6,   soul_threshold: 200},
    {id: "D", min_rank: 5,  soul_value: 20,  soul_threshold: 2500},
    {id: "C", min_rank: 7,  soul_value: 50,  soul_threshold: 25000},
    {id: "B", min_rank: 8,  soul_value: 120, soul_threshold: 250000},
    {id: "A", min_rank: 9,  soul_value: 300, soul_threshold: 2000000},
    {id: "S", min_rank: 11, soul_value: 800, soul_threshold: 18000000},
];

monster_classes.forEach((monster_class, index) => {
    monster_class.index = index;
});

/**
 * @param {Number} rank enemy rank
 * @returns {Object} class of an enemy of that rank
 */
function get_monster_class(rank) {
    let result = monster_classes[0];
    for(let i = 0; i < monster_classes.length; i++) {
        if((rank || 1) >= monster_classes[i].min_rank) {
            result = monster_classes[i];
        }
    }
    return result;
}

/**
 * @param {Number} total_souls all souls ever stored
 * @returns {Object} class of the hero's soul
 */
function get_soul_class(total_souls) {
    let result = monster_classes[0];
    for(let i = 0; i < monster_classes.length; i++) {
        if((total_souls || 0) >= monster_classes[i].soul_threshold) {
            result = monster_classes[i];
        }
    }
    return result;
}

/**
 * @param {String} class_id
 * @returns {Object|undefined}
 */
function get_class_by_id(class_id) {
    return monster_classes.find(monster_class => monster_class.id === class_id);
}

/**
 * @param {Number} rank enemy rank
 * @returns {Number} souls for a kill of an enemy of that rank, before the decay and the soul gain multiplier
 */
function get_soul_value(rank) {
    const monster_class = get_monster_class(rank);
    return monster_class.soul_value * config.soul_value_rank_multiplier ** Math.max(0, (rank || 1) - monster_class.min_rank);
}

/**
 * @param {Number} rank enemy rank
 * @param {Number} total_souls all souls ever stored by the hero
 * @param {Object} [options]
 * @param {Boolean} [options.crushing] "Crushing pressure" loop challenge: the free class is ignored
 *                                     and the soul withstands one class less, so monsters of its own class are pressed too
 * @returns {Number} how many classes the enemy is above what the hero's soul withstands (0 if none)
 */
function get_soul_pressure_gap(rank, total_souls, {crushing = false} = {}) {
    const soul_index = get_soul_class(total_souls).index;
    if(crushing) {
        return Math.max(0, get_monster_class(rank).index - soul_index + 1);
    }
    const free_index = get_class_by_id(config.soul_pressure_free_class)?.index ?? 0;
    const withstood = Math.max(soul_index, free_index);
    return Math.max(0, get_monster_class(rank).index - withstood);
}

/**
 * @param {Number} gap from get_soul_pressure_gap()
 * @returns {Object} stat: multiplier, for each stat in config.soul_pressure_multipliers (all 1 if gap is 0)
 */
function get_soul_pressure_multipliers(gap) {
    const multipliers = {};
    Object.keys(config.soul_pressure_multipliers).forEach(stat => {
        multipliers[stat] = config.soul_pressure_multipliers[stat] ** gap;
    });
    return multipliers;
}

export { monster_classes, get_monster_class, get_soul_class, get_class_by_id, get_soul_value, get_soul_pressure_gap, get_soul_pressure_multipliers };
