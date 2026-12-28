"use strict";

/*
    Traits of creatures (docs/bestiary.md, B2): an enemy template lists them in `traits` (ids of enemy_traits), and the fight
    applies them (models/combat.js) through the functions below. The bestiary explains them once the creature is observed.
    The combat balance model (combat_balance.js) counts the ones that change how long a fight lasts: shell, regenerates,
    rises again.
*/

const enemy_traits = {
    pack: {
        name: "Pack",
        description: "Hunts in packs: +10% attack for each other pack hunter of its family still standing",
        attack_bonus_per_ally: 0.1,
    },
    flying: {
        name: "Flying",
        description: "Flies out of reach: ×1.5 evasion against blows, except a spear's",
        evasion_multiplier: 1.5,
        countered_by: "spear",
    },
    shell: {
        name: "Shell",
        description: "A hard shell: ×1.5 defense against blows; a hammer ignores it",
        defense_multiplier: 1.5,
        countered_by: "hammer",
    },
    regenerates: {
        name: "Regenerates",
        description: "Heals 2% of its max health each time it acts; fire stops it for its next 3 actions",
        heal_share: 0.02,
        fire_stop_actions: 3, //a hit of fire (a spell's element, enemy_weaknesses.js) stops the healing for that many of its actions
    },
    enrages: {
        name: "Enrages",
        description: "Below 30% health, it enrages: ×1.5 attack and ×1.2 attack speed",
        health_below: 0.3,
        attack_multiplier: 1.5,
        speed_multiplier: 1.2,
    },
    venomous: {
        name: "Venomous",
        description: "Its hits can poison",
    },
    drains: {
        name: "Drains",
        description: "Heals by half of the damage it deals",
        heal_share: 0.5,
    },
    ambush: {
        name: "Ambush",
        description: "Its first blow of a fight hits twice as hard",
        first_blow_multiplier: 2,
    },
    rises_again: {
        name: "Rises again",
        description: "The first time it falls, it gets back up with 40% of its health",
        health_share: 0.4,
    },
    heads: {
        //the hydra (docs/bestiary.md, B6)
        name: "Many heads",
        description: "For each quarter of its health lost, another head bites: one more blow each time it attacks",
        health_step: 0.25,
        max_extra_heads: 3,
    },
    unnatural: {
        name: "Unnatural",
        description: "Its presence is wrong: while it stands, your intuition is 10% lower (less with Strength of mind)",
        intuition_penalty: 0.1,
        related_skill: "Strength of mind",
    },
    illusory: {
        //the fey woods (docs/world.md, W10): like flying, left out of the combat model; magic is its answer, as the spear is a flyer's
        name: "Illusory",
        description: "Hides among its own reflections: a quarter of your blows strike a reflection and do nothing (fewer with Strength of mind); spells and magic blows find the true one",
        miss_chance: 0.25,
        related_skill: "Strength of mind",
    },
};

/**
 * @param {Object} enemy an Enemy or a template
 * @param {String} trait_id
 * @returns {Boolean}
 */
function has_trait(enemy, trait_id) {
    return !!enemy?.traits?.includes(trait_id);
}

/**
 * @param {Enemy} enemy
 * @param {Array} allies the fighters of its side
 * @returns {Number} its attack multiplier from the pack: other pack hunters of its family still standing
 */
function get_pack_multiplier(enemy, allies) {
    if(!has_trait(enemy, "pack")) {
        return 1;
    }
    const others = allies.filter(ally => ally !== enemy && ally.is_alive && has_trait(ally, "pack") && ally.family === enemy.family).length;
    return 1 + enemy_traits.pack.attack_bonus_per_ally * others;
}

/**
 * @param {Enemy} enemy
 * @returns {Boolean} whether it's enraged now (below the health threshold)
 */
function is_enraged(enemy) {
    if(!has_trait(enemy, "enrages")) {
        return false;
    }
    const stats = enemy.getFullStats();
    return stats.health > 0 && stats.health < enemy_traits.enrages.health_below * stats.max_health;
}

/**
 * @param {Enemy} enemy
 * @returns {Number} the blows its heads add to each attack: one for each quarter of its health lost (the "heads" trait)
 */
function get_extra_heads(enemy) {
    if(!has_trait(enemy, "heads")) {
        return 0;
    }
    const stats = enemy.getFullStats();
    if(!(stats.max_health > 0) || stats.health <= 0) {
        return 0;
    }
    const lost = 1 - stats.health / stats.max_health;
    return Math.min(enemy_traits.heads.max_extra_heads, Math.floor(lost / enemy_traits.heads.health_step + 1e-9));
}

/**
 * @param {Object} data
 * @param {Enemy} data.target
 * @param {String} [data.weapon_type] the weapon type of the blow (weapon_types, combat_stances.js); none for an enemy's blow
 * @param {Boolean} data.is_magic whether it's a spell or a magic blow (shell doesn't stop it)
 * @returns {Number} the defense the target's shell adds against this blow (added to defense_modifier)
 */
function get_shell_defense_bonus({target, weapon_type, is_magic}) {
    if(!has_trait(target, "shell") || is_magic || weapon_type === enemy_traits.shell.countered_by) {
        return 0;
    }
    return (enemy_traits.shell.defense_multiplier - 1) * (target.getFullStats().defense || 0);
}

/**
 * @param {Object} data
 * @param {Enemy} data.target
 * @param {String} [data.weapon_type] the weapon type of the blow
 * @returns {Number} the multiplier of the target's evasion against this blow
 */
function get_flying_evasion_multiplier({target, weapon_type}) {
    if(!has_trait(target, "flying") || weapon_type === enemy_traits.flying.countered_by) {
        return 1;
    }
    return enemy_traits.flying.evasion_multiplier;
}

/**
 * heals an enemy, up to its max health
 * @param {Enemy} enemy
 * @param {Number} amount
 * @returns {Number} the health it got back
 */
function heal_enemy(enemy, amount) {
    const stats = enemy.getLevelableComponent().stats.full;
    const healed = Math.max(0, Math.min(amount, stats.max_health - stats.health));
    stats.health += healed;
    return healed;
}

/**
 * @param {Array} opponents the hero's opponents
 * @param {Number} skill_share the hero's level of Strength of mind / its max level
 * @returns {Number} the multiplier of the hero's intuition while an unnatural creature stands (1 without one)
 */
function get_unnatural_intuition_multiplier(opponents, skill_share) {
    if(!opponents.some(enemy => enemy.is_alive && has_trait(enemy, "unnatural"))) {
        return 1;
    }
    return 1 - enemy_traits.unnatural.intuition_penalty * (1 - Math.min(Math.max(skill_share, 0), 1));
}

/**
 * @param {Object} data
 * @param {Enemy} data.target
 * @param {Boolean} data.is_magic whether it's a spell or a magic blow (they find the true one)
 * @param {Number} data.skill_share the hero's level of Strength of mind / its max level
 * @returns {Number} the chance that a blow of the hero strikes one of the target's reflections instead (the "illusory" trait)
 */
function get_illusion_miss_chance({target, is_magic, skill_share}) {
    if(!has_trait(target, "illusory") || is_magic) {
        return 0;
    }
    return enemy_traits.illusory.miss_chance * (1 - Math.min(Math.max(skill_share || 0, 0), 1));
}

export { enemy_traits, has_trait, get_pack_multiplier, is_enraged, get_extra_heads, get_shell_defense_bonus, get_flying_evasion_multiplier, heal_enemy,
         get_unnatural_intuition_multiplier, get_illusion_miss_chance };
