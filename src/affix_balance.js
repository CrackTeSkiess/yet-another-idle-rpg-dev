"use strict";

import { get_build, find_frontier_share, get_median, get_geometric_mean, get_levels, get_level_gains, get_stat, get_skill_coefficient,
         get_expected_hit, get_blow_defense, get_effective_health, get_enemy_magic_resistance, default_combat_assumptions } from "./combat_balance.js";
import { roll_affixes, get_affix_effects, get_affix_pool, get_affix_value, get_major_key } from "./affixes.js";
import { affix_families } from "./data/affixes.js";
import { config } from "./config.js";

/*
    rough model of what affixes are worth in a fight (A5, docs/affixes.md): the power of a sword user at the frontier of each class
    (combat_balance.js: the share of the max level at which they kill the median enemy in frontier_hits hits), with a set of the class's
    tier and a rarity, against the same set without affixes

    - power against an enemy = the damage the hero deals per attack time × how long they last (their health over the damage they take per
      attack time, less regeneration and leech, at least assumptions.min_net_damage_share of it); the gain over a class is the geometric mean
      of the power ratios over its farmable enemies, minus 1
    - the damage taken: defense is taken off each hit, down to 5% of it, so near the enemies' attack a little more defense makes the hero
      almost untouchable, a jump that says nothing of how much faster they farm. The enemies' blows are therefore a calibrated threat: blows
      that the set's defense without affixes halves (assumptions.threat_defense_share), as many as take assumptions.fight_health_share of the
      hero's health while they kill that enemy without affixes
    - the hero: the combat model's "weapon" build (strength, health, the sword's blow, its speed) plus dexterity, agility and intuition
      from the same skills and levels; the Combat and Evasion skills at the same share (attack and evasion points); the set's sword and
      armour at the rarity's multiplier (data.armor_defense: the mean defense of the tier's armour parts, by slot)
    - hits land with assumptions.blow_hit_chance for the hero and assumptions.enemy_hit_chance for the enemies; attack and evasion points
      move them along get_hit_chance() (misc.js), calibrated to those chances
    - what the affixes change: attributes (strength, dexterity, agility, intuition), attack power, attack points, crit rate and multiplier,
      armour penetration (up to config.armor_penetration_max_share of the defense), attack speed, defense, evasion points, health and its
      regeneration, the levels of Swords and Evasion; the majors edge (a magic hit of the share of the blow, with the element's weakness),
      bane (its family's enemies), leech (a share of the max health per landed blow), thorns and second wind (once per fight: the share of the health more), capped as worn
      (config.major_affix_caps). Stamina, mana, magic, magic resistance, tolerances, protections, work and the majors outside fights
      (soul hunger, gem finder, tireless, wayfarer) are left out, as the shield's block
    - sets: the mean one averages the effects of assumptions.samples sets drawn with roll_affixes() (weights, groups), every roll at
      assumptions.mean_roll (the expected bonus: the power of the average set, not the average power, which a few lucky sets would sway);
      the best one chooses, slot after slot, the family that adds the most power, rolls at 1

    runs in the browser (affix_balance_report() in the dev console, with get_affix_balance_data() in main.js) and in node, given the data
*/

const default_affix_assumptions = {
    slots: ["weapon", "head", "torso", "arms", "legs", "feet", "cape"], //a sword user's set, without a shield
    armor_slots: ["head", "torso", "arms", "legs", "feet"],
    enemy_hit_chance: 0.75,     //share of the enemies' blows that land on the hero before the affixes
    min_net_damage_share: 0.5,  //regeneration and leech never take more than this share off the damage taken
    threat_defense_share: 0.5,  //the set's defense without affixes takes this share off the enemies' blows (the calibrated threat)
    fight_health_share: 0.3,    //share of the hero's health a fight against an enemy of the class takes without affixes
    samples: 200,               //mean sets drawn
    mean_roll: 0.5,
    seed: 12345,
    first_checked_class: 1,     //E: the hero of class F is level 3, with nothing crafted yet
    //perfecting (A4): reforging a mythical S sword until the offers bring this family at this roll, at the highest Enchanting level
    perfecting: {family: "keen", roll: 0.95},
    goals: {
        epic_mean: [0.15, 0.25],       //a full epic set at mean rolls
        mythical_perfect: [0, 0.6],    //a full mythical set at perfect rolls (the families as they come: reforging changes one affix per item)
        mythical_best: [0, 3],         //the ceiling: a full mythical set, the best families at perfect rolls, under a class's step (×4)
        single_affix: [0, 1],          //the best flat defense affix / the armour part's own defense, same tier and rarity
        perfecting_essences: [40, 1000], //Timeless essences it takes (each comes from salvaging an affix of an S item): several lives
    },
};

/**
 * @param {Number} attack_points
 * @param {Number} evasion_points
 * @returns {Number} get_hit_chance() of misc.js (copied: misc.js imports main.js)
 */
function get_hit_chance(attack_points, evasion_points) {
    let result = attack_points / (attack_points + evasion_points);
    if(result >= 0.80) {
        result = 0.971 + (result - 0.8) ** 1.4;
    } else if(result >= 0.70) {
        result = 0.846 + (result - 0.7) ** 0.9;
    } else if(result >= 0.6) {
        result = 0.688 + (result - 0.6) ** 0.8;
    } else if(result >= 0.50) {
        result = 0.53 + (result - 0.5) ** 0.8;
    } else if(result >= 0.40) {
        result = 0.331 + (result - 0.4) ** 0.7;
    } else if(result >= 0.3) {
        result = 0.173 + (result - 0.3) ** 0.8;
    } else if(result >= 0.20) {
        result = 0.073 + (result - 0.2);
    } else if(result >= 0.10) {
        result = 0.03 + (result - 0.1) ** 1.1;
    } else {
        result = result * 0.3;
    }
    return Math.min(1, Math.max(0, result));
}

/**
 * @param {Number} chance a hit chance
 * @returns {Number} the evasion points that give it against 1 attack point
 */
function get_calibrated_evasion(chance) {
    let low = 0.0001, high = 1000;
    for(let i = 0; i < 60; i++) {
        const middle = Math.sqrt(low * high);
        if(get_hit_chance(1, middle) > chance) {
            low = middle;
        } else {
            high = middle;
        }
    }
    return Math.sqrt(low * high);
}

/**
 * @param {Number} seed
 * @returns {Function} a seeded rng in [0, 1)
 */
function seeded_rng(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * @param {String} slot
 * @param {Number} tier
 * @param {String} rarity
 * @returns {Object} a stand-in item of that slot for the affix engine (a sword for the weapon)
 */
function get_model_item(slot, tier, rarity) {
    return {tags: {equippable: true, weapon: slot === "weapon"}, equip_slot: slot, weapon_type: slot === "weapon" ? "sword" : undefined,
            component_tier: tier, getRarity: () => rarity};
}

/**
 * @param {Array} set [{slot, affixes}]
 * @param {Number} tier
 * @param {Number} rarity_multiplier
 * @returns {Object} {stats: {stat: {flat, bonus}}, skills: {skill: levels}, majors: {key: value, capped}}
 */
function sum_set_effects(set, tier, rarity_multiplier) {
    const stats = {}, skills = {}, majors = {};
    set.forEach(({affixes}) => {
        const effects = get_affix_effects({affixes, tier, rarity_multiplier});
        Object.keys(effects.stats).forEach(stat => {
            stats[stat] ||= {flat: 0, bonus: 0};
            stats[stat].flat += effects.stats[stat].flat;
            stats[stat].bonus += effects.stats[stat].bonus;
        });
        Object.keys(effects.skills).forEach(skill => skills[skill] = (skills[skill] || 0) + effects.skills[skill]);
        Object.keys(effects.majors).forEach(key => majors[key] = (majors[key] || 0) + effects.majors[key]);
    });
    Object.keys(majors).forEach(key => {
        const cap = config.major_affix_caps?.[key.split(":")[0]];
        if(cap !== undefined) {
            majors[key] = Math.min(cap, majors[key]);
        }
    });
    return {stats, skills, majors};
}

/**
 * @returns {Object} the hero of a class at the frontier, with a set of that tier and rarity (without affixes)
 */
function get_frontier_hero({data, assumptions, class_index, rarity}) {
    const combat = data.combat;
    const enemies = combat.enemies.filter(enemy => enemy.class_index === class_index && enemy.attack > 0 && !enemy.guardian);
    if(!enemies.length || !combat.weapons[class_index]?.sword) {
        return null;
    }
    const combat_assumptions = {...default_combat_assumptions, ...(assumptions.combat || {})};
    const median_defense = get_median(enemies.map(enemy => get_blow_defense(enemy)));
    const median_health = get_median(enemies.map(enemy => get_effective_health(combat_assumptions, enemy)));
    const share = find_frontier_share({data: combat, assumptions: combat_assumptions, tier_index: class_index, health: median_health, defense: median_defense});
    const build = get_build({data: combat, assumptions: combat_assumptions, kind: "weapon", tier_index: class_index, share});
    const levels = build.levels;
    const level_gains = get_level_gains(combat_assumptions.character_levels[class_index] || 1);
    const rarity_multiplier = data.rarity_multipliers[rarity] || 1;
    const tier = class_index + 1;
    //a flat bonus is multiplied like the base: (base + flats) × multipliers (get_stat() is linear in the flat)
    const per_flat = (stat, flat = 0) => get_stat(combat, stat, levels, {flat: flat + 1}) - get_stat(combat, stat, levels, {flat});
    const armor = assumptions.armor_slots.reduce((sum, slot) => sum + (data.armor_defense[class_index]?.[slot] || 0), 0) * rarity_multiplier;
    const extra_levels = get_levels(combat, ["Combat", "Evasion"], share);
    return {
        class_index, tier, share, enemies, rarity, rarity_multiplier, combat_assumptions,
        levels: {...levels, ...extra_levels},
        strength: build.strength, strength_per_flat: per_flat("strength", level_gains.strength),
        dexterity: get_stat(combat, "dexterity", levels), dexterity_per_flat: per_flat("dexterity"),
        agility: get_stat(combat, "agility", levels), agility_per_flat: per_flat("agility"),
        intuition: get_stat(combat, "intuition", levels, {flat: level_gains.intuition}), intuition_per_flat: per_flat("intuition", level_gains.intuition),
        max_health: build.max_health, max_health_per_flat: per_flat("max_health", level_gains.max_health),
        defense: get_stat(combat, "defense", levels, {flat: armor}), defense_per_flat: per_flat("defense", armor),
        blow_power: build.blow_power * rarity_multiplier,
        speed: build.speed,
        crit: {rate: combat.base_stats.crit_rate || 0, multiplier: combat.base_stats.crit_multiplier || 1},
        regeneration: combat.base_stats.health_regeneration_flat || 0,
        hero_evasion: get_calibrated_evasion(combat_assumptions.blow_hit_chance),
        enemy_evasion: get_calibrated_evasion(assumptions.enemy_hit_chance),
    };
}

/**
 * @param {Object} hero get_frontier_hero()
 * @param {Object} effects sum_set_effects()
 * @returns {Object} what the hero does with those effects: {blow_power, crit, speed, hit_chance, taken_chance, defense, max_health, regeneration,
 * edges, get_bane(family), armor_penetration, thorns, leech, second_wind}
 */
function get_hero_numbers(data, hero, effects) {
    const stat = (id) => effects.stats[id] || {flat: 0, bonus: 0};
    const combat = data.combat;
    const weapon_skill = hero.combat_assumptions.weapon_skill;
    const swords = combat.skills[weapon_skill];
    const sword_level = hero.levels[weapon_skill] || 0;
    const sword_ratio = get_skill_coefficient(swords, sword_level + (effects.skills[weapon_skill] || 0)) / get_skill_coefficient(swords, sword_level);
    const evasion_skill = combat.skills["Evasion"];
    const evasion_level = hero.levels["Evasion"] || 0;
    const evasion_ratio = evasion_skill ? get_skill_coefficient(evasion_skill, evasion_level + (effects.skills["Evasion"] || 0)) / get_skill_coefficient(evasion_skill, evasion_level) : 1;

    //a flat bonus is multiplied like the base, a percent one adds to the multipliers
    const with_flat = (id) => (hero[id] + stat(id).flat * hero[`${id}_per_flat`]) * (1 + stat(id).bonus);
    const strength = with_flat("strength");
    const dexterity = with_flat("dexterity");
    const agility = with_flat("agility");
    const intuition = with_flat("intuition");
    //attack points: dexterity × √intuition × the Combat coefficient × the weapon skill's coefficient^(1/3); evasion points: agility × √intuition
    //× the Evasion coefficient (Person); only the ratios to the hero without affixes count, the chances being calibrated
    const attack_points = (dexterity / hero.dexterity) * Math.sqrt(intuition / hero.intuition) * sword_ratio ** (1 / 3) * (1 + stat("attack_points").bonus);
    const evasion_points = (agility / hero.agility) * Math.sqrt(intuition / hero.intuition) * evasion_ratio * (1 + stat("evasion_points").bonus);
    const major = (key) => effects.majors[key] || 0;
    return {
        blow_power: hero.blow_power * (strength / hero.strength) * sword_ratio * (1 + stat("attack_power").bonus),
        crit: {rate: Math.min(1, hero.crit.rate + stat("crit_rate").flat), multiplier: hero.crit.multiplier + stat("crit_multiplier").flat},
        speed: hero.speed * (1 + stat("attack_speed").bonus),
        hit_chance: get_hit_chance(attack_points, hero.hero_evasion),
        taken_chance: get_hit_chance(1, hero.enemy_evasion * evasion_points),
        defense: with_flat("defense"),
        max_health: with_flat("max_health"),
        regeneration: hero.regeneration + stat("health_regeneration_flat").flat,
        armor_penetration: stat("armor_penetration").flat,
        edges: Object.keys(effects.majors).filter(key => key.startsWith("edge:")).map(key => ({element: key.split(":")[1], share: effects.majors[key]})),
        get_bane: (family) => major(`bane:${family}`),
        thorns: major("thorns"),
        leech: major("leech"),
        second_wind: major("second_wind"),
    };
}

/**
 * @returns {Number} the damage the hero deals to the enemy per attack time
 */
function get_damage_dealt(data, numbers, enemy) {
    const combat = data.combat;
    const enemy_defense = get_blow_defense(enemy);
    const protection = enemy_defense - Math.min(numbers.armor_penetration, enemy_defense * config.armor_penetration_max_share);
    const blow = get_expected_hit(numbers.blow_power, protection, numbers.crit);
    let dealt = blow;
    numbers.edges.forEach(edge => {
        const weakness = enemy.weaknesses?.[edge.element];
        const multiplier = weakness ? (combat.weakness_multipliers?.[weakness] || 1) : 1;
        dealt += get_expected_hit(blow * edge.share * multiplier, get_enemy_magic_resistance(combat, enemy));
    });
    return numbers.speed * numbers.hit_chance * dealt * (1 + numbers.get_bane(enemy.family));
}

/**
 * @param {Object} hero get_frontier_hero()
 * @param {Object} effects sum_set_effects(), or none
 * @returns {Number} the geometric mean over the class's enemies of the hero's power, see the header
 */
function get_power(data, hero, effects = {stats: {}, skills: {}, majors: {}}) {
    const base = get_hero_numbers(data, hero, {stats: {}, skills: {}, majors: {}});
    const numbers = get_hero_numbers(data, hero, effects);
    const threat = base.defense / get_setting(data, "threat_defense_share");
    const powers = hero.enemies.map(enemy => {
        //the calibrated threat: the blows that take fight_health_share of the health in the fight without affixes
        const base_damage = get_damage_dealt(data, base, enemy);
        const fight_time = get_effective_health(hero.combat_assumptions, enemy) / base_damage;
        const blow_rate = get_setting(data, "fight_health_share") * base.max_health / fight_time / (base.taken_chance * get_expected_hit(threat, base.defense));

        const damage = get_damage_dealt(data, numbers, enemy);
        const incoming = blow_rate * numbers.taken_chance * get_expected_hit(threat, numbers.defense);
        const dealt = damage + numbers.thorns * incoming;
        //leech: each landed blow heals a share of the max health
        const leeched = numbers.leech * numbers.max_health * numbers.speed * numbers.hit_chance;
        const net_incoming = Math.max(incoming * get_setting(data, "min_net_damage_share"), incoming - numbers.regeneration - leeched);
        const lasting = numbers.max_health * (1 + numbers.second_wind) / net_incoming;
        return dealt * lasting;
    });
    return get_geometric_mean(powers);
}

function get_setting(data, key) {
    return data.assumptions?.[key] ?? default_affix_assumptions[key];
}

/**
 * @returns {Number} the mean gain of sets of that rarity at mean rolls
 */
function get_mean_set_gain({data, assumptions, hero, roll = assumptions.mean_roll}) {
    const base = get_power(data, hero);
    const rng = seeded_rng(assumptions.seed + hero.class_index);
    const total = {stats: {}, skills: {}, majors: {}};
    const share = 1 / assumptions.samples;
    for(let i = 0; i < assumptions.samples; i++) {
        const set = assumptions.slots.map(slot => {
            const item = get_model_item(slot, hero.tier, hero.rarity);
            const affixes = roll_affixes({item, rng, context: {awakened: false}}).map(([id]) => [id, roll]);
            return {slot, affixes};
        });
        const effects = sum_set_effects(set, hero.tier, hero.rarity_multiplier);
        Object.keys(effects.stats).forEach(stat => {
            total.stats[stat] ||= {flat: 0, bonus: 0};
            total.stats[stat].flat += effects.stats[stat].flat * share;
            total.stats[stat].bonus += effects.stats[stat].bonus * share;
        });
        Object.keys(effects.skills).forEach(skill => total.skills[skill] = (total.skills[skill] || 0) + effects.skills[skill] * share);
        Object.keys(effects.majors).forEach(key => total.majors[key] = (total.majors[key] || 0) + effects.majors[key] * share);
    }
    return get_power(data, hero, total) / base - 1;
}

/**
 * @returns {Object} {gain, set}: slot after slot, the families that add the most power, at perfect rolls
 */
function get_best_set_gain({data, assumptions, hero}) {
    const base = get_power(data, hero);
    const counts = {ordinary: config.affix_counts_by_rarity[hero.rarity] || 0, major: config.major_affixes_by_rarity[hero.rarity] || 0};
    const set = assumptions.slots.map(slot => ({slot, affixes: []}));
    const power_of = () => get_power(data, hero, sum_set_effects(set, hero.tier, hero.rarity_multiplier));
    set.forEach(entry => {
        const item = get_model_item(entry.slot, hero.tier, hero.rarity);
        ["ordinary", "major"].forEach(kind => {
            for(let i = 0; i < counts[kind]; i++) {
                const pool = get_affix_pool({slot: entry.slot, tier: hero.tier, major: kind === "major", taken: entry.affixes.map(affix => affix[0]),
                                             context: {awakened: false}, item});
                let best = null, best_power = -Infinity;
                pool.forEach(({family}) => {
                    entry.affixes.push([family.id, 1]);
                    const power = power_of();
                    entry.affixes.pop();
                    if(power > best_power) {
                        best_power = power;
                        best = family.id;
                    }
                });
                if(best) {
                    entry.affixes.push([best, 1]);
                }
            }
        });
    });
    return {gain: power_of() / base - 1, set: set.map(entry => ({slot: entry.slot, affixes: entry.affixes.map(affix => affix[0])}))};
}

/**
 * @returns {Number} the best flat defense affix of an armour part over the part's own mean defense, at that tier and rarity
 */
function get_single_affix_ratio({data, assumptions, class_index, rarity}) {
    const rarity_multiplier = data.rarity_multipliers[rarity] || 1;
    const parts = assumptions.armor_slots.map(slot => data.armor_defense[class_index]?.[slot] || 0).filter(value => value > 0);
    if(!parts.length) {
        return null;
    }
    const part = get_median(parts) * rarity_multiplier;
    const best = Math.max(...Object.values(affix_families)
        .filter(family => family.stat === "defense" && family.type === "flat" && family.kind !== "major")
        .map(family => get_affix_value({family, roll: 1, tier: class_index + 1, rarity_multiplier})));
    return best / part;
}

/**
 * @returns {Object} {reforges, essences}: what it takes to bring assumptions.perfecting's family to its roll on a mythical S sword's affix
 * (the offers are distinct families drawn by weight, their rolls even between Enchanting's lowest and 1)
 */
function get_perfecting_cost({assumptions}) {
    const tier = config.max_station_tier ?? 7;
    const item = get_model_item("weapon", tier, "mythical");
    const pool = get_affix_pool({slot: "weapon", tier, context: {awakened: false}, item});
    const target = pool.find(entry => entry.family.id === assumptions.perfecting.family);
    if(!target) {
        return null;
    }
    const total = pool.reduce((sum, entry) => sum + entry.weight, 0) - target.weight / 2; //the affix being reforged is left out of its offers
    const offers = config.reforge_offers + 1; //the third offer from Enchanting's level enchanting_third_offer_level
    const offered = 1 - (1 - target.weight / total) ** offers;
    const min_roll = config.enchanting_min_roll;
    const rolled = (1 - assumptions.perfecting.roll) / (1 - min_roll);
    const reforges = 1 / (offered * rolled);
    return {reforges, essences: reforges * config.reforge_essences};
}

/**
 * @param {Object} param0
 * @param {Object} param0.data get_affix_balance_data() (main.js): {combat, armor_defense, rarity_multipliers}
 * @param {Object} [param0.assumptions] overrides of default_affix_assumptions
 * @returns {Object} {assumptions, classes: [{class_id, share, epic_mean, mythical_perfect, mythical_best, best_set, single_affix}], checks}
 */
function simulate_affix_balance({data, assumptions = {}}) {
    assumptions = {...default_affix_assumptions, ...assumptions, goals: {...default_affix_assumptions.goals, ...(assumptions.goals || {})}};
    const model_data = {...data, assumptions};
    const classes = [];
    const checks = [];
    const check = (class_id, goal, value) => {
        if(value === null || value === undefined || Number.isNaN(value)) {
            return;
        }
        const range = assumptions.goals[goal];
        checks.push({class_id, goal, value, range, ok: value >= range[0] && value <= range[1]});
    };
    data.combat.classes.forEach((class_id, class_index) => {
        if(class_index < assumptions.first_checked_class) {
            return;
        }
        const epic_hero = get_frontier_hero({data, assumptions, class_index, rarity: "epic"});
        const mythical_hero = get_frontier_hero({data, assumptions, class_index, rarity: "mythical"});
        if(!epic_hero || !mythical_hero) {
            return;
        }
        const epic_mean = get_mean_set_gain({data: model_data, assumptions, hero: epic_hero});
        const mythical_perfect = get_mean_set_gain({data: model_data, assumptions, hero: mythical_hero, roll: 1});
        const best = get_best_set_gain({data: model_data, assumptions, hero: mythical_hero});
        const single_affix = get_single_affix_ratio({data, assumptions, class_index, rarity: "mythical"});
        classes.push({class_id, share: epic_hero.share, epic_mean, mythical_perfect, mythical_best: best.gain, best_set: best.set, single_affix});
        check(class_id, "epic_mean", epic_mean);
        check(class_id, "mythical_perfect", mythical_perfect);
        check(class_id, "mythical_best", best.gain);
        check(class_id, "single_affix", single_affix);
    });
    const perfecting = get_perfecting_cost({assumptions});
    check("S", "perfecting_essences", perfecting?.essences);
    return {assumptions, classes, checks, perfecting};
}

/**
 * @param {Object} result simulate_affix_balance()
 * @returns {String} a readable report
 */
function format_affix_balance_report(result) {
    const percent = (value) => `${value >= 0 ? "+" : ""}${Math.round(1000 * value) / 10}%`;
    const lines = ["Affix balance (docs/affixes.md, A5): power of a sword user at the frontier, with a set of the class's tier, over the same set without affixes"];
    result.classes.forEach(entry => {
        lines.push(`Class ${entry.class_id} (skills at ${Math.round(100 * entry.share)}%): epic set, mean rolls ${percent(entry.epic_mean)};`
                   + ` mythical set, perfect rolls ${percent(entry.mythical_perfect)}; the best families at perfect rolls ${percent(entry.mythical_best)};`
                   + ` best flat defense affix / its part ${Math.round(100 * (entry.single_affix ?? 0))}%`);
        lines.push(`    best set: ${entry.best_set.map(slot => `${slot.slot}: ${slot.affixes.join(", ")}`).join(" | ")}`);
    });
    if(result.perfecting) {
        lines.push(`Perfecting "${result.assumptions.perfecting.family}" at ${result.assumptions.perfecting.roll} on a mythical S sword: about ${Math.round(result.perfecting.reforges)} reforges, ${Math.round(result.perfecting.essences)} Timeless essences`);
    }
    const failed = result.checks.filter(entry => !entry.ok);
    lines.push(failed.length ? `Goals missed: ${failed.map(entry => `${entry.class_id} ${entry.goal} ${Math.round(1000 * entry.value) / 1000} (${entry.range.join(" to ")})`).join("; ")}`
                             : `All ${result.checks.length} goals met`);
    return lines.join("\n");
}

export { default_affix_assumptions, simulate_affix_balance, format_affix_balance_report, get_power, get_frontier_hero, sum_set_effects };
