"use strict";

import { config } from "../config.js";

/*
    monster classes, from F (weakest) to S (strongest)

    an enemy's class comes from its rank (see enemies.js): the class with the highest min_rank that is not above it;
    each class has three sub-tiers (docs/bestiary.md, B1), so three ranks: the lower one (F−), the middle one (F) and the upper
    one (F+); ranks go from 1 (F−) to 21 (S+), the verifier checks it

    soul_value: souls for a kill of an enemy of the lower sub-tier of the class, before the decay and the soul gain multiplier;
                each sub-tier above it takes a third of the step to the next class (geometrically), and the sub-tiers of the last
                class multiply it by config.soul_value_rank_multiplier (see get_soul_value())
    soul_threshold: total souls ever stored (regression_state.total_souls) that the hero's soul needs to reach this class;
                spending souls doesn't lower it

    monsters of a class above both the hero's soul class and config.soul_pressure_free_class are strengthened by the soul pressure
    (config.soul_pressure_multipliers, once per class of difference), see get_soul_pressure_multipliers()

    the numbers are tuned with the balance model (src/balance_model.js, balance_report() in the dev console); with the sub-tiers
    (B1), existing monsters moved up within their class and gave more souls, so B, A and S went from 250k, 2M and 18M
    to 320k, 2.5M and 23.5M, which keeps an S soul at about 3240 h
*/

const monster_classes = [
    {id: "F", min_rank: 1,  soul_value: 1,   soul_threshold: 0},
    {id: "E", min_rank: 4,  soul_value: 6,   soul_threshold: 200},
    {id: "D", min_rank: 7,  soul_value: 20,  soul_threshold: 2500},
    {id: "C", min_rank: 10, soul_value: 50,  soul_threshold: 25000},
    {id: "B", min_rank: 13, soul_value: 120, soul_threshold: 320000},
    {id: "A", min_rank: 16, soul_value: 300, soul_threshold: 2500000},
    {id: "S", min_rank: 19, soul_value: 800, soul_threshold: 23500000},
];

//the three sub-tiers of a class (docs/bestiary.md): a rank is 3 × the class index + 1 + the sub-tier
const monster_subtiers = [
    {id: "lower", sign: "−"},
    {id: "middle", sign: ""},
    {id: "upper", sign: "+"},
];
const ranks_per_class = monster_subtiers.length;
const max_monster_rank = monster_classes.length * ranks_per_class;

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
 * @returns {Number} sub-tier of an enemy of that rank in its class: 0 (lower, "C−"), 1 (middle, "C") or 2 (upper, "C+")
 */
function get_monster_subtier(rank) {
    const monster_class = get_monster_class(rank);
    return Math.max(0, Math.min(ranks_per_class - 1, (rank || 1) - monster_class.min_rank));
}

/**
 * @param {Number} rank enemy rank
 * @returns {String} its class and sub-tier, e.g. "C−", "C" or "C+"
 */
function get_monster_class_label(rank) {
    return get_monster_class(rank).id + monster_subtiers[get_monster_subtier(rank)].sign;
}

/**
 * @param {Number} rank enemy rank
 * @returns {Number} souls for a kill of an enemy of that rank, before the decay and the soul gain multiplier;
 *                   each sub-tier is a third of the geometric step to the next class (F: 1, 1.82, 3.3; E: 6 ...),
 *                   the last class steps by config.soul_value_rank_multiplier
 */
function get_soul_value(rank) {
    const monster_class = get_monster_class(rank);
    const next_class = monster_classes[monster_class.index + 1];
    const step = next_class ? (next_class.soul_value / monster_class.soul_value) ** (1 / ranks_per_class) : config.soul_value_rank_multiplier;
    return monster_class.soul_value * step ** Math.max(0, (rank || 1) - monster_class.min_rank);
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

export { monster_classes, monster_subtiers, ranks_per_class, max_monster_rank, get_monster_class, get_monster_subtier, get_monster_class_label,
         get_soul_class, get_class_by_id, get_soul_value, get_soul_pressure_gap, get_soul_pressure_multipliers };
