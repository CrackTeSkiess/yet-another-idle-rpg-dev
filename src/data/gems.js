"use strict";

import { config } from "../config.js";

/*
    gems are set into the sockets of equipment (Gem and Equippable.gems in items.js); each gives a bonus that depends on its type
    and on the kind of item it's set in (get_socket_category()): a weapon, armor (head, torso, arms, legs, feet, cape), a shield
    or jewelry (amulet, ring); artifacts and tools have no sockets

    an item's sockets come from its rarity (config.gem_sockets_by_rarity); jewelry has config.gem_jewelry_sockets

    a gem's tier matches a monster class (F to S, see monster_classes.js): each tier multiplies the bonus by config.gem_tier_multiplier,
    and config.gem_fuse_count gems of a tier fuse into one of the next (so a gem is worth that many of the tier below)

    effects: for each category, {stat: {flat}} adds to the stat and {stat: {bonus}} multiplies it by 1 + bonus (0.02: +2%);
    the values are those of the first tier; a type that has no effect for a category can't be set into such items

    the bonuses of all the gems the hero wears are summed (bonuses too, they don't multiply each other)
    and form the "gems" source of their stats (Person.addAllEquipmentBonus())
*/

const gem_tiers = [
    {id: "cracked",   name: "Cracked",   class_id: "F", description: "Full of cracks, it barely catches the light."},
    {id: "cloudy",    name: "Cloudy",    class_id: "E", description: "Milky and dull, but whole."},
    {id: "clear",     name: "Clear",     class_id: "D", description: "Clean enough to see through."},
    {id: "polished",  name: "Polished",  class_id: "C", description: "Cut and polished by a skilled hand."},
    {id: "brilliant", name: "Brilliant", class_id: "B", description: "It scatters the light into every colour."},
    {id: "radiant",   name: "Radiant",   class_id: "A", description: "It glows faintly, even in the dark."},
    {id: "aeonic",    name: "Aeonic",    class_id: "S", description: "It feels older than the world, and hums with power."},
];

const gem_base_value = 30; //value of a gem of the first tier; each tier is worth config.gem_fuse_count of the one below

const gem_types = {
    ruby: {
        name: "ruby",
        effects: {
            weapon: {attack_power: {bonus: 0.02}},
            armor: {max_health: {flat: 5}},
            shield: {block_strength: {bonus: 0.03}},
            jewelry: {strength: {flat: 1}},
        },
    },
    emerald: {
        name: "emerald",
        effects: {
            weapon: {attack_speed: {bonus: 0.01}},
            armor: {evasion_points: {bonus: 0.008}},
            shield: {evasion_points: {bonus: 0.008}},
            jewelry: {agility: {flat: 1}},
        },
    },
    topaz: {
        name: "topaz",
        effects: {
            weapon: {crit_rate: {flat: 0.005}},
            armor: {attack_points: {bonus: 0.008}},
            shield: {attack_points: {bonus: 0.008}},
            jewelry: {dexterity: {flat: 1}},
        },
    },
    sapphire: {
        name: "sapphire",
        effects: {
            weapon: {crit_multiplier: {flat: 0.03}},
            armor: {max_stamina: {flat: 3}},
            shield: {stamina_regeneration_flat: {flat: 0.1}},
            jewelry: {intuition: {flat: 1}},
        },
    },
    diamond: {
        name: "diamond",
        effects: {
            weapon: {armor_penetration: {flat: 8}},
            armor: {defense: {flat: 2}},
            shield: {defense: {flat: 3}},
            jewelry: {max_health: {bonus: 0.02}},
        },
    },
    amethyst: {
        name: "amethyst",
        effects: {
            armor: {cold_tolerance: {flat: 0.25}, heat_tolerance: {flat: 0.25}},
            shield: {cold_tolerance: {flat: 0.25}, heat_tolerance: {flat: 0.25}},
            jewelry: {magic: {flat: 1}},
        },
    },
};

/*
    foci (docs/magic.md, M3): a gem in a setting, made at the Mages' workshop (crafting_recipes.js) and turned into a wand (on a short handle)
    or a staff (on a long handle); add_foci() in items.js makes one focus template per gem, named "<gem> focus" (e.g. "Cracked ruby focus")
    - its tier is the gem's, so the monster class; its focus power is config.focus_power_by_tier, its attack config.focus_attack_share
      of a long blade of the same tier
    - school: spells of that school get config.focus_affinity_bonus more power while it's held (magic.js); stats: the focus's own
      component stats, scaled by the tier
    - setting: the metal its recipe takes besides the gem, by tier (silver up to class C, gold for B, meteoric iron for A, aeonite for S)
*/
const focus_affinities = {
    ruby: {school: "Elementalism"},
    emerald: {school: "Mending"},
    diamond: {school: "Warding"},
    amethyst: {school: "Chronomancy"},
    sapphire: {stats: (tier_index) => ({mana_efficiency: {multiplier: Math.round(100 * (1.06 + 0.02 * tier_index)) / 100}})},
    topaz: {stats: (tier_index) => ({mana_regeneration_flat: {flat: Math.round(100 * 0.05 * config.gem_tier_multiplier ** tier_index) / 100}})},
};

const focus_settings = [
    {material_id: "Silver ingot", count: 1},
    {material_id: "Silver ingot", count: 1},
    {material_id: "Silver ingot", count: 2},
    {material_id: "Silver ingot", count: 2},
    {material_id: "Gold ingot", count: 2},
    {material_id: "Meteoric iron ingot", count: 1},
    {material_id: "Aeonite ingot", count: 1},
];

/**
 * @param {String} gem_id
 * @returns {String} id of the focus made from that gem
 */
function get_focus_id(gem_id) {
    return `${gem_id} focus`;
}

const socket_categories = ["weapon", "armor", "shield", "jewelry"];
const armor_slots = ["head", "torso", "arms", "legs", "feet", "cape"];

/**
 * @param {String} type_id key of gem_types
 * @param {Number} tier_index index in gem_tiers
 * @returns {String} id of the gem's item template, e.g. "Cracked ruby"
 */
function get_gem_id(type_id, tier_index) {
    return `${gem_tiers[tier_index].name} ${gem_types[type_id].name}`;
}

//gem item id -> {type_id, tier_index}; the templates are made from it in items.js
const gem_list = {};
gem_tiers.forEach((tier, tier_index) => {
    Object.keys(gem_types).forEach(type_id => {
        gem_list[get_gem_id(type_id, tier_index)] = {type_id, tier_index};
    });
});

/**
 * @param {Number} tier_index
 * @returns {Number} value of a gem of that tier
 */
function get_gem_value(tier_index) {
    return gem_base_value * config.gem_fuse_count ** tier_index;
}

/**
 * @param {String} gem_id
 * @returns {String|null} id of the gem that fusing it gives (same type, next tier), null for the last tier
 */
function get_next_gem_id(gem_id) {
    const gem = gem_list[gem_id];
    if(!gem || gem.tier_index >= gem_tiers.length - 1) {
        return null;
    }
    return get_gem_id(gem.type_id, gem.tier_index + 1);
}

/**
 * @param {Object} item an equippable
 * @returns {String|null} what kind of socket it has ("weapon", "armor", "shield", "jewelry"), null if it can't hold gems
 */
function get_socket_category(item) {
    if(!item?.tags?.equippable) {
        return null;
    }
    if(item.tags.weapon) {
        return "weapon";
    }
    if(item.tags.shield) {
        return "shield";
    }
    if(armor_slots.includes(item.equip_slot)) {
        return "armor";
    }
    if(item.equip_slot === "amulet" || item.equip_slot === "ring") {
        return "jewelry";
    }
    return null;
}

/**
 * @param {Object} item an equippable
 * @param {Number} [quality] another quality than the item's (e.g. for a crafting preview)
 * @returns {Number} how many gems it can hold
 */
function get_socket_count(item, quality) {
    const category = get_socket_category(item);
    if(!category) {
        return 0;
    }
    if(category === "jewelry") {
        return config.gem_jewelry_sockets;
    }
    return config.gem_sockets_by_rarity[item.getRarity(quality)] || 0;
}

function round_gem_value(value) {
    if(Math.abs(value) >= 10) {
        return Math.round(value);
    } else if(Math.abs(value) >= 1) {
        return Math.round(10 * value) / 10;
    } else {
        return Math.round(1000 * value) / 1000;
    }
}

/**
 * @param {String} gem_id
 * @param {String} category see get_socket_category()
 * @returns {Object|null} {stat: {flat} or {bonus}} the gem gives in such a socket, null if it can't be set there
 */
function get_gem_bonus(gem_id, category) {
    const gem = gem_list[gem_id];
    const effects = gem && gem_types[gem.type_id].effects[category];
    if(!effects) {
        return null;
    }
    const scale = config.gem_tier_multiplier ** gem.tier_index;
    const bonus = {};
    Object.keys(effects).forEach(stat => {
        bonus[stat] = {};
        if(effects[stat].flat) {
            bonus[stat].flat = round_gem_value(effects[stat].flat * scale);
        }
        if(effects[stat].bonus) {
            bonus[stat].bonus = round_gem_value(effects[stat].bonus * scale);
        }
    });
    return bonus;
}

/**
 * adds the bonus to the total (both {stat: {flat, bonus}}), summing bonuses too
 * @param {Object} total
 * @param {Object} bonus
 * @returns {Object} the total
 */
function add_gem_bonus(total, bonus) {
    Object.keys(bonus || {}).forEach(stat => {
        total[stat] ||= {};
        if(bonus[stat].flat) {
            total[stat].flat = (total[stat].flat || 0) + bonus[stat].flat;
        }
        if(bonus[stat].bonus) {
            total[stat].bonus = (total[stat].bonus || 0) + bonus[stat].bonus;
        }
    });
    return total;
}

/**
 * @param {Array} gem_ids
 * @returns {Array} the known gems, in a set order (by type, then highest tier first), so that items with the same gems have the same key
 */
function sort_gems(gem_ids) {
    const type_order = Object.keys(gem_types);
    return (Array.isArray(gem_ids) ? gem_ids : []).filter(gem_id => gem_list[gem_id]).sort((a, b) => {
        const gem_a = gem_list[a];
        const gem_b = gem_list[b];
        return (type_order.indexOf(gem_a.type_id) - type_order.indexOf(gem_b.type_id)) || (gem_b.tier_index - gem_a.tier_index);
    });
}

/**
 * @param {Number} tier_index
 * @returns {String} a random gem of that tier
 */
function get_random_gem_id(tier_index) {
    const type_ids = Object.keys(gem_types);
    const tier = Math.max(0, Math.min(gem_tiers.length - 1, tier_index));
    return get_gem_id(type_ids[Math.floor(Math.random() * type_ids.length)], tier);
}

export {
    gem_tiers, gem_types, gem_list, socket_categories,
    get_gem_id, get_gem_value, get_next_gem_id, get_socket_category, get_socket_count,
    get_gem_bonus, add_gem_bonus, sort_gems, get_random_gem_id, focus_affinities, focus_settings, get_focus_id,
};
