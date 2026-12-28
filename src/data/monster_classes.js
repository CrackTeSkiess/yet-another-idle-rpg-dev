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
    to 320k, 2.5M and 23.5M, which keeps an S soul at about 3240 h; the twelve B and A creatures of docs/bestiary.md (B5) took
    them to 450k, 3.5M and 26M, which keeps the B, A and S souls at 180, 480 and 3180 h, as before them; the eight S creatures (B6)
    took S to 34.5M (an S soul at 3180 h again, rather than 2160 h); the ten denizens of the Undercroft (docs/world.md, W4) took A and S
    to 3.9M and 36M (480 and 3180 h again, rather than 420 and 3000 h); the F, E and C creatures of Gullhaven, the Saltmarsh coast and
    Stillpeak (W6) took S to 36.5M (3180 h again, rather than 3120 h); the C and B creatures of Duneveil (W7) took B, A and S to 520k,
    4.4M and 38M (180, 480 and 3240 h, rather than 120, 420 and 3060 h); the B and A creatures of the Scattered isles (W8) took A and S to
    5M and 40.5M (480 and 3240 h again, rather than 420 and 2940 h); the B and A creatures of Frostmarch (W9) took B, A and S to 540k,
    5.8M and 43.5M (180, 480 and 3240 h again, rather than 120, 420 and 2880 h); the B and A creatures of the Gloamwood and Mirefen (W10)
    took B, A and S to 580k, 6.6M and 46.5M (180, 480 and 3240 h again, rather than 120, 420 and 2880 h)
*/

const monster_classes = [
    {id: "F", min_rank: 1,  soul_value: 1,   soul_threshold: 0},
    {id: "E", min_rank: 4,  soul_value: 6,   soul_threshold: 200},
    {id: "D", min_rank: 7,  soul_value: 20,  soul_threshold: 2500},
    {id: "C", min_rank: 10, soul_value: 50,  soul_threshold: 25000},
    {id: "B", min_rank: 13, soul_value: 120, soul_threshold: 580000},
    {id: "A", min_rank: 16, soul_value: 300, soul_threshold: 8000000},
    {id: "S", min_rank: 19, soul_value: 800, soul_threshold: 63500000},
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

/*
    stat bands of the sub-tiers (docs/bestiary.md, "Stat bands"): [min, max] of health, attack (× attack_count) and defense (as blows see
    it: a shell's included), taken from the farmable creatures (guardians left out); a new creature stays inside the band of its rank,
    a creature with a strong trait at its low end. bestiary_report() in the dev console lists those outside
*/
const monster_stat_bands = {
    1:  {health: [20, 40],        attack: [4, 8],       defense: [0, 2]},
    2:  {health: [60, 120],       attack: [15, 35],     defense: [3, 10]},
    3:  {health: [150, 250],      attack: [20, 35],     defense: [6, 15]},
    4:  {health: [250, 350],      attack: [35, 50],     defense: [15, 25]},
    5:  {health: [350, 500],      attack: [45, 60],     defense: [20, 30]},
    6:  {health: [500, 700],      attack: [55, 75],     defense: [25, 40]},
    7:  {health: [400, 700],      attack: [40, 70],     defense: [25, 45]},
    8:  {health: [600, 1200],     attack: [80, 150],    defense: [30, 60]},
    9:  {health: [800, 2400],     attack: [150, 320],   defense: [50, 80]},
    10: {health: [800, 1500],     attack: [100, 200],   defense: [20, 60]},
    11: {health: [1800, 2500],    attack: [150, 300],   defense: [40, 150]},
    12: {health: [2000, 5000],    attack: [350, 500],   defense: [40, 110]},
    13: {health: [3500, 4500],    attack: [400, 720],   defense: [50, 200]},
    14: {health: [6000, 8000],    attack: [400, 600],   defense: [450, 700]},
    15: {health: [9000, 12000],   attack: [500, 700],   defense: [400, 600]},
    16: {health: [9000, 12000],   attack: [650, 800],   defense: [600, 1100]},
    17: {health: [12500, 17000],  attack: [450, 850],   defense: [400, 600]},
    18: {health: [18000, 22000],  attack: [500, 950],   defense: [700, 1000]},
    19: {health: [22000, 25000],  attack: [525, 950],   defense: [550, 700]},
    20: {health: [22000, 27000],  attack: [600, 1100],  defense: [650, 800]},
    21: {health: [28000, 32000],  attack: [1100, 1400], defense: [800, 1000]},
};

/**
 * @param {Object} creature {rank, health, attack, defense}: attack already × attack_count, defense as blows see it
 * @returns {Array} [{stat, value, band}] the stats outside the band of its rank (none without a band)
 */
function get_stat_band_issues({rank, health, attack, defense}) {
    const band = monster_stat_bands[rank];
    if(!band) {
        return [];
    }
    const values = {health, attack, defense};
    return Object.keys(band).filter(stat => values[stat] < band[stat][0] || values[stat] > band[stat][1])
                            .map(stat => ({stat, value: values[stat], band: band[stat]}));
}

/**
 * @description per class and sub-tier: the creatures, their soul value and their stats against the band (bestiary_report() in the dev
 *              console; pure, also runs in node)
 * @param {Array} creatures [{name, rank, health, attack, defense, farmable}]
 * @returns {Object} {classes: [{id, count, farmable, subtiers: [{label, rank, soul_value, creatures: [{name, farmable, issues}]}]}], outside: [names]}
 */
function build_bestiary_report(creatures) {
    const outside = [];
    const classes = monster_classes.map(monster_class => {
        const subtiers = monster_subtiers.map((subtier, index) => {
            const rank = monster_class.min_rank + index;
            const list = creatures.filter(creature => creature.rank === rank).sort((a, b) => a.name.localeCompare(b.name)).map(creature => {
                const issues = get_stat_band_issues(creature);
                if(issues.length) {
                    outside.push(creature.name);
                }
                return {name: creature.name, farmable: !!creature.farmable, issues};
            });
            return {label: get_monster_class_label(rank), rank, soul_value: Math.round(get_soul_value(rank) * 10) / 10, creatures: list};
        });
        const all = subtiers.flatMap(subtier => subtier.creatures);
        return {id: monster_class.id, count: all.length, farmable: all.filter(creature => creature.farmable).length, subtiers};
    });
    return {classes, outside};
}

/**
 * @param {Object} report from build_bestiary_report()
 * @returns {String} the report as text
 */
function format_bestiary_report(report) {
    const lines = [];
    report.classes.forEach(monster_class => {
        lines.push(`Class ${monster_class.id}: ${monster_class.count} creatures, ${monster_class.farmable} farmable`);
        monster_class.subtiers.forEach(subtier => {
            const names = subtier.creatures.map(creature => creature.name + (creature.farmable ? "" : " (not farmable)")
                + (creature.issues.length ? ` [${creature.issues.map(issue => `${issue.stat} ${Math.round(issue.value)} outside ${issue.band.join("–")}`).join(", ")}]` : ""));
            lines.push(`  ${subtier.label.padEnd(3)} (${subtier.soul_value} souls): ${names.join("; ") || "-"}`);
        });
    });
    lines.push(`Outside their band: ${report.outside.length ? report.outside.join(", ") : "none"}`);
    return lines.join("\n");
}

export { monster_classes, monster_subtiers, ranks_per_class, max_monster_rank, get_monster_class, get_monster_subtier, get_monster_class_label,
         get_soul_class, get_class_by_id, get_soul_value, get_soul_pressure_gap, get_soul_pressure_multipliers,
         monster_stat_bands, get_stat_band_issues, build_bestiary_report, format_bestiary_report };
