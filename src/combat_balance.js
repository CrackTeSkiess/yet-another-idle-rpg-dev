"use strict";

import { enemy_traits, get_illusion_miss_chance } from "./enemy_traits.js";

/*
    rough model of combat for the balance of magic (M5, docs/magic.md): the damage per minute of reference builds against the real
    enemies of each monster class, the mana they spend and the healing they get, compared with the goals of the plan

    - the frontier: at each class, the hero has every skill they train at the same share of its max level: the share at which a
      weapon user (a sword of the class's tier) kills the median enemy of the class in assumptions.frontier_hits hits, as in the
      guardian check of phase F
    - the builds, at that share:
      - "weapon": a sword, Swordsmanship and the common skills;
      - "wand" and "staff": the spells of the class's loadout, each cast when it's off cooldown and affordable (the first in the list
        first, as pick_combat_spell() does), and blows of the focus weapon otherwise; the school, the focus weapon's skill,
        Spellcasting, Mana control and the common skills;
      - "hybrid": a sword, and the same spells without a focus (config.unfocused_spell_power_share of a focus of the sword's tier)
      - "spellblade" (M6): a sword and a weapon brand (assumptions.brand), learned once the school's level at the frontier reaches its
        milestone: each blow that lands adds a hit of the brand's element while the mana lasts; over a session, the share of branded
        blows is what a full bar and the regeneration pay for
    - stats come from the base stats, the awakening, the skills' milestones and the skills whose coefficient multiplies a stat
      (skill_stat_multipliers in data/skills.js); equipment bonuses, stances, gems, effects and soul upgrades are left out on both sides
    - a hit deals max(power × u − protection, 5% of power × u), u uniform in [0.8, 1.2], with the base crit; blows land with
      assumptions.blow_hit_chance, spells always; protection is the defense for sword blows, the magic resistance for spells and the
      blows of a wand or a staff
    - mana regenerates per minute, so per action it's the regeneration divided by the attacks per minute
    - traits of the enemies (enemy_traits.js, docs/bestiary.md B2): a shell multiplies the defense against sword blows (not magic);
      regeneration adds its healing over a fight at the frontier (assumptions.enemy_actions_per_hero_action of its actions for each
      hit of the hero), and rising again adds its share of health; an illusory one (W10) takes a share of the sword's blows (and their
      brand) on its reflections, lessened by Strength of mind, as trained as the other skills at the frontier; the other traits are left out
    - weaknesses (enemy_weaknesses.js, docs/bestiary.md B7): the sword's blows and the spells' elements get the multipliers of the
      enemy's weaknesses (assumptions.weaknesses); the blows of a wand or a staff and spells without an element have no kind. The goal
      weakness_spread keeps each kind of damage's mean multiplier over a class's enemies in a range, so that no weapon or element is
      the answer to a whole class, nor useless there

    runs in the browser (magic_balance_report() in the dev console, with the data of get_combat_balance_data() in main.js)
    and in node, given the same data
*/

const default_combat_assumptions = {
    frontier_hits: 10,          //hits a weapon user needs for the median enemy of the class they farm
    blow_hit_chance: 0.85,      //share of blows (sword, wand, staff) that land; spells always land
    session_actions: 600,       //actions of a long stay in a zone, from a full bar: the sustained damage
    group_size: 1,              //opponents a spell with several targets hits (1: single target, the fair comparison)
    enemy_actions_per_hero_action: 1, //actions of a regenerating enemy for each hit of the hero (traits, enemy_traits.js)
    focus_affinity: true,       //the focus favours the school of the damage spells (a ruby for Elementalism)
    weaknesses: true,           //the enemies' weaknesses count for the sword and the spells' elements (B7)
    brand: "Flame brand",       //the brand of the spellblade (M6), the same at every class: the three brands share their numbers
    //the hero's level at the frontier of each class (index): levels add strength, intuition, health, and magic once awakened
    //(LevelableComponent.getLevelBonus(), magic.js get_level_magic())
    character_levels: [3, 8, 12, 16, 20, 24, 28],
    weapon_skill: "Swords",
    school: "Elementalism",
    healing_school: "Mending",
    healing_spell: "Mend",
    //trained by every build (strength, agility, health, intuition, and mana regeneration once awakened)
    common_skills: ["Weightlifting", "Climbing", "Breathing", "Equilibrium", "Swimming", "Running", "Fortitude", "Meditation"],
    //trained by the builds that cast, besides the school and the skill of their focus weapon
    magic_skills: ["Spellcasting", "Mana control"],
    //damage spells of the caster at each class (index), in the order of the loadout
    loadouts: [["Spark"], ["Frost lance", "Spark"], ["Frost lance", "Spark"], ["Frost lance", "Spark"],
               ["Frost lance", "Spark"], ["Starfall", "Frost lance", "Spark"], ["Starfall", "Frost lance", "Spark"]],
    //the healing consumable at each class, for the healing goal: the best per minute that is made at that class's level
    //(Healing potion: Alchemy 7–17, Potent healing potion: 20–30, the level range of class C recipes; Troll-blood draught: 28–38,
    //Dragonblood tonic: 36–46, docs/bestiary.md B5; Phoenix draught: 44–56, B6), checked from E to S (healing_checked_classes)
    healing_effects: ["Weak healing potion", "Healing potion", "Healing potion", "Potent healing potion",
                      "Troll-blood draught", "Dragonblood tonic", "Phoenix draught"],
    healing_checked_classes: [1, 2, 3, 4, 5, 6],
    armoured_defense_ratio: 2,   //heavily armoured: defense at least this × the class's median, and magic resistance under half the defense
    resistant_ratio: 2,          //magic-resistant: magic resistance at least this × the class's median defense
    first_checked_class: 1,      //E: the goals don't apply to F, where the hero is level 3 and can hardly be awakened yet
    middle_classes: [2, 3, 4],   //D to B: the middle game, for the spell rate
    goals: {
        average: [0.9, 1.1],     //caster damage / weapon damage against enemies of average defense
        armoured: [1.5, 3],
        resistant: [0.3, 0.6],
        bar_spells: [8, 12],     //spells of the loadout a full bar pays for
        actions_per_spell: [4, 6], //in the middle game, sustained
        healing: [0.7, 1.4],     //Mend's healing per minute (with all the regeneration) / the consumable's
        hybrid: [0.95, 1.3],     //a sword with spells cast without a focus / the sword alone, against enemies of average defense
        weakness_spread: [0.85, 1.2], //geometric mean of a kind of damage's multiplier over the class's enemies (each kind, B7)
        spellblade: [1.1, 1.35], //a sword with a brand / the sword alone, against enemies of average defense, over a session (M6)
        brand_bar_blows: [25, 60], //branded blows a full bar pays for (M6)
    },
};

/**
 * @param {Object} skill {max_level, max_level_coefficient}
 * @param {Number} level
 * @returns {Number} the skill's multiplicative coefficient at that level (Skill.get_coefficient)
 */
function get_skill_coefficient(skill, level) {
    return Math.round((skill.max_level_coefficient || 1) ** (level / skill.max_level) * 1000) / 1000;
}

/**
 * @param {Number} level of the hero
 * @returns {Object} the stats its levels gave (LevelableComponent.getLevelBonus()): strength and intuition on odd levels, health on all
 */
function get_level_gains(level) {
    const gains = {strength: 0, intuition: 0, max_health: 0};
    for(let i = 2; i <= level; i++) {
        if(i % 2 === 1) {
            gains.strength += Math.ceil(i / 10);
            gains.intuition += Math.ceil(i / 10);
        }
        gains.max_health += 10 * Math.ceil(i / 10);
    }
    return gains;
}

/**
 * @param {Object} data
 * @param {Array} skill_ids
 * @param {Number} share of the max level
 * @returns {Object} skill id -> level
 */
function get_levels(data, skill_ids, share) {
    const levels = {};
    skill_ids.forEach(skill_id => {
        if(data.skills[skill_id]) {
            levels[skill_id] = Math.round(share * data.skills[skill_id].max_level);
        }
    });
    return levels;
}

/**
 * @param {Object} data
 * @param {String} stat
 * @param {Object} levels skill id -> level
 * @param {Object} [extra] {flat} added to the base (the awakening)
 * @returns {Number} (base + flat bonuses) × multipliers, as Person computes it
 */
function get_stat(data, stat, levels, {flat = 0} = {}) {
    let total_flat = (data.base_stats[stat] || 0) + flat;
    let multiplier = 1;
    Object.keys(levels).forEach(skill_id => {
        const milestones = data.skills[skill_id].milestones || {};
        Object.keys(milestones).forEach(level => {
            const bonus = milestones[level][stat];
            if(Number(level) <= levels[skill_id] && bonus) {
                total_flat += bonus.flat || 0;
                multiplier *= bonus.multiplier || 1;
            }
        });
    });
    (data.stat_multipliers[stat] || []).forEach(skill_id => {
        if(levels[skill_id] !== undefined) {
            multiplier *= get_skill_coefficient(data.skills[skill_id], levels[skill_id]);
        }
    });
    return total_flat * multiplier;
}

/**
 * @param {Number} power of the hit, before the ±20%
 * @param {Number} protection defense or magic resistance
 * @param {Object} crit {rate, multiplier}
 * @returns {Number} average damage of one hit that lands
 */
function get_expected_hit(power, protection, crit = {rate: 0, multiplier: 1}) {
    const one = (hit_power) => {
        let sum = 0;
        for(let i = 0; i <= 8; i++) {
            const damage = hit_power * (0.8 + 0.05 * i);
            sum += Math.max(damage - protection, 0.05 * damage);
        }
        return sum / 9;
    };
    return (1 - crit.rate) * one(power) + crit.rate * one(power * crit.multiplier);
}

/**
 * @param {Object} data
 * @param {Object} enemy
 * @returns {Number} its magic resistance: its own, or config.enemy_magic_resistance_share of its defense (Enemy)
 */
function get_enemy_magic_resistance(data, enemy) {
    return enemy.own_magic_resistance ?? Math.round(enemy.defense * data.enemy_magic_resistance_share);
}

/**
 * the casts of a long stay in a zone: each action, the first spell of the loadout that is off cooldown and affordable, otherwise a blow
 * @returns {Object} {casts: {spell id: count}, blows, actions, mana_spent}
 */
function simulate_casting({loadout, spells, max_mana, regen_per_action, mana_efficiency, actions}) {
    let mana = max_mana;
    const cooldowns = {};
    const casts = {};
    let blows = 0;
    let mana_spent = 0;
    for(let i = 0; i < actions; i++) {
        const spell_id = loadout.find(id => !(cooldowns[id] > 0) && mana >= spells[id].mana_cost / mana_efficiency);
        if(spell_id) {
            mana -= spells[spell_id].mana_cost / mana_efficiency;
            mana_spent += spells[spell_id].mana_cost / mana_efficiency;
            cooldowns[spell_id] = spells[spell_id].cooldown;
            casts[spell_id] = (casts[spell_id] || 0) + 1;
        } else {
            blows++;
        }
        //after every action of the hero (tick_spell_cooldowns() in magic.js)
        Object.keys(cooldowns).forEach(id => cooldowns[id]--);
        mana = Math.min(max_mana, mana + regen_per_action);
    }
    return {casts, blows, actions, mana_spent};
}

/**
 * @param {Object} enemy of the data
 * @returns {Number} its protection against sword blows: its defense, ×1.5 with a shell (enemy_traits.js)
 */
function get_blow_defense(enemy) {
    return enemy.defense * (enemy.traits?.includes("shell") ? enemy_traits.shell.defense_multiplier : 1);
}

/**
 * @param {Object} assumptions
 * @param {Object} enemy of the data
 * @returns {Number} the health a fight at the frontier has to take from it: with what it regenerates, and its second life
 */
function get_effective_health(assumptions, enemy) {
    let health = enemy.health;
    if(enemy.traits?.includes("regenerates")) {
        health *= 1 + enemy_traits.regenerates.heal_share * assumptions.frontier_hits * assumptions.enemy_actions_per_hero_action;
    }
    if(enemy.traits?.includes("rises_again")) {
        health *= 1 + enemy_traits.rises_again.health_share;
    }
    return health;
}

/**
 * @param {Array} values
 * @returns {Number} the median (0 for none)
 */
function get_median(values) {
    if(!values.length) {
        return 0;
    }
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * @param {Array} values positive
 * @returns {Number|null} the geometric mean, null for none
 */
function get_geometric_mean(values) {
    if(!values.length) {
        return null;
    }
    return Math.exp(values.reduce((sum, value) => sum + Math.log(value), 0) / values.length);
}

/**
 * @returns {Object} a build's numbers at a share: {levels, attack_power or spell power, speed, mana...}
 */
function get_build({data, assumptions, kind, tier_index, share}) {
    const weapons = data.weapons[tier_index];
    const caster = kind !== "weapon";
    const weapon_kind = ["weapon", "hybrid", "spellblade"].includes(kind) ? "sword" : kind;
    const weapon = weapons[weapon_kind];
    const blow_skill = weapon_kind === "sword" ? assumptions.weapon_skill : (kind === "wand" ? "Wands" : "Staffs");
    let skill_ids = [...assumptions.common_skills, blow_skill];
    if(caster) {
        skill_ids = [...skill_ids, ...assumptions.magic_skills, assumptions.school];
    }
    const levels = get_levels(data, [...new Set(skill_ids)], share);
    //the healing school, for the healing goal only: as trained as the damage school
    const healing_level = Math.round(share * (data.skills[assumptions.healing_school]?.max_level || 0));
    const awakening = caster ? data.awakening : {};
    const level_gains = get_level_gains(assumptions.character_levels[tier_index] || 1);
    const strength = get_stat(data, "strength", levels, {flat: level_gains.strength});
    //no magic before the awakening, whatever the milestones (Person)
    const magic = caster ? get_stat(data, "magic", levels, {flat: (awakening.magic || 0) + (awakening.level_magic ? level_gains.intuition : 0)}) : 0;
    const max_mana = get_stat(data, "max_mana", levels, {flat: awakening.max_mana || 0});
    const max_health = get_stat(data, "max_health", levels, {flat: level_gains.max_health});
    const mana_efficiency = (get_stat(data, "mana_efficiency", levels) || 1) * (weapon.mana_efficiency || 1);
    const speed = (data.base_stats.attack_speed || 1) * (weapon.attack_speed || 1);
    const meditation_level = Math.min(levels["Meditation"] || 0, data.skills["Meditation"]?.max_level || 0);
    const regen_per_minute = caster ? max_mana * ((data.base_stats.mana_regeneration_percent || 0) + (awakening.mana_regeneration_percent || 0)) / 100
                                        + (awakening.mana_regeneration_flat || 0)
                                        + data.meditation_mana_regen_per_level * meditation_level
                                        + get_stat(data, "mana_regeneration_flat", levels) : 0;
    //blows: strength for a sword, magic for a wand or a staff (Person)
    const blow_stat = weapon_kind === "sword" ? strength : magic;
    const blow_power = blow_stat / 10 * weapon.attack * get_skill_coefficient(data.skills[blow_skill], levels[blow_skill]);
    //without a focus, a share of a focus of the weapon's tier (magic.js get_focus_power())
    const focus_power = weapon_kind === "sword" ? data.unfocused_spell_power_share * weapons.wand.focus_power : weapon.focus_power;
    const affinity = weapon_kind !== "sword" && assumptions.focus_affinity ? 1 + data.focus_affinity_bonus : 1;
    const spell_power = caster ? magic / 10 * focus_power * get_skill_coefficient(data.skills[assumptions.school], levels[assumptions.school]) * affinity : 0;
    const healing_power = caster ? magic / 10 * focus_power * get_skill_coefficient(data.skills[assumptions.healing_school], healing_level) : 0;
    return {kind, levels, share, strength, magic, max_mana, max_health, mana_efficiency, speed, regen_per_minute, regen_per_action: regen_per_minute / speed,
            blow_power, blow_protection: weapon_kind === "sword" ? "defense" : "magic_resistance", spell_power, healing_power};
}

/**
 * @returns {Number} the build's damage per minute against the enemy
 */
/**
 * @param {String|null} kind a damage kind (enemy_weaknesses.js), or null
 * @returns {Number} the multiplier of the hero's hits of that kind on the enemy
 */
function get_weakness_multiplier(data, assumptions, enemy, kind) {
    if(!assumptions.weaknesses || !kind) {
        return 1;
    }
    const level = enemy.weaknesses?.[kind];
    return level ? (data.weakness_multipliers?.[level] || 1) : 1;
}

function get_damage_per_minute({data, assumptions, build, casting, enemy}) {
    const crit = {rate: data.base_stats.crit_rate || 0, multiplier: data.base_stats.crit_multiplier || 1};
    const blow_protection = build.blow_protection === "defense" ? get_blow_defense(enemy) : get_enemy_magic_resistance(data, enemy);
    const blow_multiplier = get_weakness_multiplier(data, assumptions, enemy, build.blow_protection === "defense" ? "sword" : null);
    let blow = assumptions.blow_hit_chance * get_expected_hit(build.blow_power * blow_multiplier, blow_protection, crit);
    //a brand (M6): the share of the landed blows it pays for adds a hit of its element, against magic resistance
    if(build.brand?.learned) {
        const spell = build.brand.spell;
        const multiplier = get_weakness_multiplier(data, assumptions, enemy, spell.element);
        blow += assumptions.blow_hit_chance * build.brand.share * get_expected_hit(build.spell_power * spell.brand.power * multiplier, get_enemy_magic_resistance(data, enemy), crit);
    }
    //an illusory enemy (W10): a sword's blows that strike a reflection do nothing, and carry no brand; a wand's or a staff's are magic
    if(build.blow_protection === "defense") {
        blow *= 1 - get_illusion_miss_chance({target: enemy, is_magic: false, skill_share: build.share});
    }
    if(!casting) {
        return build.speed * blow;
    }
    let total = casting.blows * blow;
    Object.keys(casting.casts).forEach(spell_id => {
        const spell = data.spells[spell_id];
        const targets = spell.all_targets ? assumptions.group_size : Math.min(spell.target_count || 1, assumptions.group_size);
        const protection = spell.ignores_resistance ? 0 : get_enemy_magic_resistance(data, enemy);
        const multiplier = get_weakness_multiplier(data, assumptions, enemy, spell.element);
        total += casting.casts[spell_id] * targets * get_expected_hit(build.spell_power * spell.damage_power * multiplier, protection, crit);
    });
    return build.speed * total / casting.actions;
}

/**
 * @returns {Object|null} the spellblade's brand (M6): {spell, learned, cost, bar_blows, share}, share being the part of the landed blows
 * of a session that a full bar and the regeneration pay for; learned once the school's level at the frontier reaches the milestone
 */
function get_brand_use({data, assumptions, build}) {
    const spell = data.spells[assumptions.brand];
    if(!spell?.brand) {
        return null;
    }
    const cost = spell.brand.mana_per_hit / (build.mana_efficiency || 1);
    const learned = !spell.learned_at || (build.levels[spell.learned_at.skill] || 0) >= spell.learned_at.level;
    const landed = assumptions.blow_hit_chance * assumptions.session_actions;
    const share = Math.min(1, (build.max_mana + build.regen_per_action * assumptions.session_actions) / (cost * landed));
    return {spell, learned, cost, bar_blows: build.max_mana / cost, share};
}

/**
 * @returns {Number} hits of a weapon user at that share for the enemy
 */
function get_weapon_hits({data, assumptions, tier_index, share, health, defense}) {
    const build = get_build({data, assumptions, kind: "weapon", tier_index, share});
    const crit = {rate: data.base_stats.crit_rate || 0, multiplier: data.base_stats.crit_multiplier || 1};
    return health / (assumptions.blow_hit_chance * get_expected_hit(build.blow_power, defense, crit));
}

/**
 * @returns {Number} the share of the max level at which a weapon user kills the median enemy in frontier_hits hits (0 to 1)
 */
function find_frontier_share({data, assumptions, tier_index, health, defense}) {
    const hits = (share) => get_weapon_hits({data, assumptions, tier_index, share, health, defense});
    if(hits(0) <= assumptions.frontier_hits) {
        return 0;
    }
    if(hits(1) > assumptions.frontier_hits) {
        return 1;
    }
    let low = 0, high = 1;
    for(let i = 0; i < 30; i++) {
        const middle = (low + high) / 2;
        if(hits(middle) > assumptions.frontier_hits) {
            low = middle;
        } else {
            high = middle;
        }
    }
    return high;
}

/**
 * @param {Object} data from get_combat_balance_data() (main.js)
 * @param {Object} assumptions overrides of default_combat_assumptions
 * @returns {Object} {assumptions, classes: [...], checks: [{class_id, goal, build, value, range, ok}]}
 */
function simulate_combat_balance({data, assumptions = {}}) {
    assumptions = {...default_combat_assumptions, ...assumptions, goals: {...default_combat_assumptions.goals, ...(assumptions.goals || {})}};
    const classes = [];
    const checks = [];
    const check = (class_id, goal, build, value) => {
        if(value === null || value === undefined || Number.isNaN(value)) {
            return;
        }
        const range = assumptions.goals[goal];
        checks.push({class_id, goal, build, value, range, ok: value >= range[0] && value <= range[1]});
    };

    data.classes.forEach((class_id, class_index) => {
        //the frontier comes from the enemies that can be farmed; the guardians (fought once per loop) are only compared
        const class_enemies = data.enemies.filter(enemy => enemy.class_index === class_index && enemy.attack > 0);
        const enemies = class_enemies.filter(enemy => !enemy.guardian);
        if(!enemies.length || !data.weapons[class_index]) {
            return;
        }
        const median_defense = get_median(enemies.map(enemy => get_blow_defense(enemy)));
        const median_health = get_median(enemies.map(enemy => get_effective_health(assumptions, enemy)));
        const share = find_frontier_share({data, assumptions, tier_index: class_index, health: median_health, defense: median_defense});
        const category = (enemy) => {
            const resistance = get_enemy_magic_resistance(data, enemy);
            if(resistance >= assumptions.resistant_ratio * Math.max(median_defense, 1)) {
                return "resistant";
            }
            if(get_blow_defense(enemy) >= assumptions.armoured_defense_ratio * median_defense && resistance < 0.5 * get_blow_defense(enemy)) {
                return "armoured";
            }
            return "average";
        };

        const builds = {};
        ["weapon", "wand", "staff", "hybrid", "spellblade"].forEach(kind => {
            const build = get_build({data, assumptions, kind, tier_index: class_index, share});
            const loadout = (assumptions.loadouts[class_index] || []).filter(spell_id => data.spells[spell_id]);
            build.casting = ["weapon", "spellblade"].includes(kind) ? null : simulate_casting({loadout, spells: data.spells, max_mana: build.max_mana,
                regen_per_action: build.regen_per_action, mana_efficiency: build.mana_efficiency, actions: assumptions.session_actions});
            if(kind === "spellblade") {
                build.brand = get_brand_use({data, assumptions, build});
            }
            if(build.casting) {
                const cast_count = Object.values(build.casting.casts).reduce((sum, count) => sum + count, 0);
                build.actions_per_spell = cast_count ? build.casting.actions / cast_count : Infinity;
                //spells of the session's mix a full bar pays for
                build.bar_spells = cast_count ? build.max_mana / (build.casting.mana_spent / cast_count) : 0;
            }
            builds[kind] = build;
        });

        const per_enemy = class_enemies.map(enemy => {
            const damage = {};
            Object.keys(builds).forEach(kind => {
                damage[kind] = get_damage_per_minute({data, assumptions, build: builds[kind], casting: builds[kind].casting, enemy});
            });
            const ratios = {};
            ["wand", "staff", "hybrid", "spellblade"].forEach(kind => ratios[kind] = damage[kind] / damage.weapon);
            return {name: enemy.name, guardian: enemy.guardian, category: category(enemy), defense: get_blow_defense(enemy), magic_resistance: get_enemy_magic_resistance(data, enemy), damage, ratios};
        });

        const ratios = {};
        ["wand", "staff", "hybrid", "spellblade"].forEach(kind => {
            ratios[kind] = {};
            ["average", "armoured", "resistant"].forEach(group => {
                ratios[kind][group] = get_geometric_mean(per_enemy.filter(entry => entry.category === group).map(entry => entry.ratios[kind]));
            });
        });

        //healing: Mend with all the regeneration (as often as its cooldown allows), against the consumable of the tier
        const healing_spell = data.spells[assumptions.healing_spell];
        const potion = data.healing[assumptions.healing_effects[class_index]];
        const healing = {};
        ["wand", "staff"].forEach(kind => {
            const build = builds[kind];
            if(!healing_spell || !potion) {
                return;
            }
            const casts_per_minute = Math.min(build.regen_per_minute / (healing_spell.mana_cost / build.mana_efficiency), build.speed / Math.max(healing_spell.cooldown, 1));
            //it's cast below the threshold of max health (cast_conditions.health_below), so it heals at most the rest
            const heal = Math.min(build.healing_power * healing_spell.heal_power, (1 - data.heal_cast_threshold) * build.max_health);
            const mend = casts_per_minute * heal;
            const consumable = potion.flat + potion.percent * build.max_health / 100;
            healing[kind] = {mend, consumable, ratio: mend / consumable};
        });

        //each kind of damage over the farmable enemies of the class (B7): the geometric mean of its multiplier
        const weakness_spread = {};
        (data.damage_kinds || []).forEach(kind => {
            weakness_spread[kind] = get_geometric_mean(enemies.map(enemy => get_weakness_multiplier(data, {...assumptions, weaknesses: true}, enemy, kind)));
        });

        classes.push({id: class_id, index: class_index, share, median_defense, median_health, builds, per_enemy, ratios, healing, weakness_spread});

        if(class_index < assumptions.first_checked_class) {
            return;
        }
        ["wand", "staff"].forEach(kind => {
            ["average", "armoured", "resistant"].forEach(group => check(class_id, group, kind, ratios[kind][group]));
            if(assumptions.healing_checked_classes.includes(class_index)) {
                check(class_id, "healing", kind, healing[kind]?.ratio);
            }
        });
        //the bar and the spell rate of the wand: a staff's slower blows give it more mana per action, so more of its actions are spells
        if(assumptions.middle_classes.includes(class_index)) {
            check(class_id, "bar_spells", "wand", builds.wand.bar_spells);
            check(class_id, "actions_per_spell", "wand", builds.wand.actions_per_spell);
        }
        check(class_id, "hybrid", "hybrid", ratios.hybrid.average);
        //the spellblade, once the brand is learned at this frontier
        if(builds.spellblade.brand?.learned) {
            check(class_id, "spellblade", "spellblade", ratios.spellblade.average);
            check(class_id, "brand_bar_blows", "spellblade", builds.spellblade.brand.bar_blows);
        }
        Object.keys(weakness_spread).forEach(kind => check(class_id, "weakness_spread", kind, weakness_spread[kind]));
    });
    return {assumptions, classes, checks};
}

/**
 * @param {Object} result of simulate_combat_balance()
 * @returns {String} a readable report
 */
function format_combat_balance_report(result) {
    const round = (value, digits = 2) => value === null || value === undefined ? "-" : (Math.round(value * 10 ** digits) / 10 ** digits).toString();
    const lines = ["class | share | str / magic | mana (regen/min) | wand avg/arm/res | staff avg/arm/res | hybrid avg | blade avg (branded, bar) | act/spell | bar | heal"];
    result.classes.forEach(entry => {
        const {builds, ratios, healing} = entry;
        lines.push([
            entry.id,
            round(entry.share),
            `${round(builds.weapon.strength, 0)} / ${round(builds.wand.magic, 0)}`,
            `${round(builds.wand.max_mana, 0)} (${round(builds.wand.regen_per_minute, 1)})`,
            `${round(ratios.wand.average)} / ${round(ratios.wand.armoured)} / ${round(ratios.wand.resistant)}`,
            `${round(ratios.staff.average)} / ${round(ratios.staff.armoured)} / ${round(ratios.staff.resistant)}`,
            round(ratios.hybrid.average),
            builds.spellblade.brand?.learned ? `${round(ratios.spellblade.average)} (${round(builds.spellblade.brand.share)}, ${round(builds.spellblade.brand.bar_blows, 0)})` : "-",
            round(builds.wand.actions_per_spell, 1),
            round(builds.wand.bar_spells, 1),
            round(healing.wand?.ratio),
        ].join(" | "));
    });
    //the mean multiplier of each kind of damage over each class's enemies (weaknesses, B7)
    const kinds = Object.keys(result.classes[0]?.weakness_spread || {});
    if(kinds.length) {
        lines.push(`weaknesses | ${kinds.join(" | ")}`);
        result.classes.forEach(entry => lines.push([entry.id, ...kinds.map(kind => round(entry.weakness_spread[kind]))].join(" | ")));
    }
    const failed = result.checks.filter(entry => !entry.ok);
    lines.push(`goals met: ${result.checks.length - failed.length}/${result.checks.length}`);
    failed.forEach(entry => lines.push(`  ${entry.class_id} ${entry.build} ${entry.goal}: ${round(entry.value)} (goal ${entry.range[0]}–${entry.range[1]})`));
    return lines.join("\n");
}

export { default_combat_assumptions, simulate_combat_balance, format_combat_balance_report, get_skill_coefficient, get_stat, get_expected_hit, simulate_casting,
         get_blow_defense, get_effective_health, get_build, find_frontier_share, get_median, get_geometric_mean, get_levels, get_level_gains,
         get_enemy_magic_resistance };
