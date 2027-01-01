"use strict";

/*
    affixes of crafted equipment (docs/affixes.md; families in data/affixes.js)

    - rolled when a piece of equipment is crafted (roll_affixes(), called by use_recipe() in main.js): as many as its rarity gives
      (config.affix_counts_by_rarity, config.major_affixes_by_rarity), drawn by weight among the families of its slot and tier,
      at most one of each group
    - an item keeps [[family_id, roll], ...] sorted by id (Equippable.affixes, in its inventory key when there are some)
    - a value is the family's range at the roll, grown with the item's tier, then multiplied by the rarity (get_affix_value())
    - the stats of the affixes of all worn items are summed, percents too, into the "affixes" stat source
      (Person.addAllEquipmentBonus()); skill levels go with the equipment's
    - reforging (A4): the affix chosen for it carries its state, [id, roll, reforges, pending]: how many times it was reforged, and 1
      while offers paid for wait for the hero's choice; it's the only one of the item that can be reforged from then on

    this module reads items through their fields and methods only (tags, equip_slot, use_quality, getRarity, getItemTier), and takes
    the rarity multiplier as a parameter, so it doesn't import items.js
*/

import { affix_families, affix_slots } from "./data/affixes.js";
import { config } from "./config.js";

/**
 * @param {Object} item
 * @returns {String|null} where its affixes are drawn from (one of affix_slots), null if it can't have any
 */
function get_affix_slot(item) {
    if(!item?.tags?.equippable || item.use_quality === false) {
        return null;
    }
    if(item.tags.weapon) {
        return "weapon";
    }
    if(item.tags.shield) {
        return "shield";
    }
    if(affix_slots.includes(item.equip_slot)) {
        return item.equip_slot;
    }
    return null;
}

/**
 * @param {Object} item
 * @returns {Boolean} whether it can carry affixes: weapons, armor (with or without components), shields and capes
 */
function can_have_affixes(item) {
    return !!get_affix_slot(item);
}

/**
 * @param {Object} item
 * @returns {Number} the tier its affixes are scaled by (F = 1 to S = 7)
 */
function get_affix_tier(item) {
    if(item?.components) {
        return item.getItemTier();
    }
    return Math.max(1, Math.min(7, item?.component_tier || item?.item_tier || 1));
}

/**
 * @param {String} rarity
 * @returns {{ordinary: Number, major: Number}} how many affixes an item of that rarity gets
 */
function get_affix_counts(rarity) {
    return {
        ordinary: config.affix_counts_by_rarity[rarity] || 0,
        major: config.major_affixes_by_rarity[rarity] || 0,
    };
}

/**
 * @param {Number} roll
 * @returns {Number} the roll, within 0 and 1, rounded to config.affix_roll_step
 */
function round_affix_roll(roll) {
    const step = config.affix_roll_step;
    const clamped = Math.min(1, Math.max(0, Number(roll) || 0));
    return Math.round(Math.round(clamped / step) * step * 1000) / 1000;
}

/**
 * @param {Array} list affixes as saved ([[id, roll], ...], or [{id, roll}, ...]); the reforged one as [id, roll, reforges, pending]
 * @returns {Array} [[id, roll], ...]: known families only, one of each, rolls rounded, sorted by id; the first reforged one keeps
 *                  its state (reforges a whole number from 1, pending 0 or 1)
 */
function normalize_affixes(list) {
    if(!Array.isArray(list)) {
        return [];
    }
    const seen = new Set();
    const normalized = [];
    let has_reforged = false;
    list.forEach(entry => {
        const [id, roll, reforges, pending] = Array.isArray(entry) ? entry : [entry?.id, entry?.roll, entry?.reforges, entry?.pending];
        if(!affix_families[id] || seen.has(id)) {
            return;
        }
        seen.add(id);
        const affix = [id, round_affix_roll(roll)];
        if(!has_reforged && Number.isInteger(reforges) && reforges >= 1) {
            has_reforged = true;
            affix.push(reforges, pending === 1 ? 1 : 0);
        }
        normalized.push(affix);
    });
    return normalized.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
}

/**
 * @param {Array} affixes an item's
 * @returns {{id: String, roll: Number, reforges: Number, pending: Boolean}|null} its reforged affix, if one was chosen
 */
function get_reforge_state(affixes) {
    const entry = (affixes || []).find(affix => affix.length > 2);
    return entry ? {id: entry[0], roll: entry[1], reforges: entry[2], pending: entry[3] === 1} : null;
}

/**
 * @param {String} text
 * @returns {Number} a 32 bit hash (FNV-1a, then mixed)
 */
function hash_affix_text(text) {
    let hash = 0x811c9dc5;
    for(let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
    hash ^= hash >>> 16;
    return hash >>> 0;
}

/**
 * @param {Number} seed
 * @returns {Function} () => a number in [0, 1), the same sequence for the same seed
 */
function seeded_affix_random(seed) {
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
 * the offers of a reforge (docs/affixes.md, A4): seeded by the item (what it is, its quality, its affixes) and the number of the reforge,
 * so the same offers come back until the hero chooses
 * @param {Object} param0
 * @param {Object} param0.item an equippable with affixes
 * @param {String} param0.affix_id the affix being reforged
 * @param {Number} param0.reforges the number of this reforge (1 for the first)
 * @param {Number} [param0.enchanting_share] the Enchanting level / its highest: raises the lowest roll, up to config.enchanting_min_roll
 * @param {Number} [param0.offer_count] config.reforge_offers, or one more from config.enchanting_third_offer_level
 * @param {Object} [param0.context] {awakened}
 * @returns {Array} [[id, roll], ...] families of the same kind (ordinary or major), none of the item's other groups, not the affix itself
 */
function get_reforge_offers({item, affix_id, reforges, enchanting_share = 0, offer_count = config.reforge_offers, context = {}}) {
    const family = affix_families[affix_id];
    const slot = get_affix_slot(item);
    if(!family || !slot) {
        return [];
    }
    const base = {id: item.id, components: item.components, quality: item.quality, affixes: (item.affixes || []).map(affix => [affix[0], affix[1]])};
    const rng = seeded_affix_random(hash_affix_text(JSON.stringify(base) + "|" + affix_id + "|" + reforges));
    const others = (item.affixes || []).map(affix => affix[0]).filter(id => id !== affix_id);
    const pool = get_affix_pool({slot, tier: get_affix_tier(item), major: family.kind === "major", taken: others, themes: get_item_affix_themes(item), context, item})
        .filter(entry => entry.family.id !== affix_id);
    const min_roll = Math.min(1, Math.max(0, enchanting_share)) * config.enchanting_min_roll;
    const offers = [];
    for(let i = 0; i < offer_count && pool.length; i++) {
        const drawn = draw_weighted(pool, rng);
        pool.splice(pool.findIndex(entry => entry.family === drawn), 1);
        offers.push([drawn.id, round_affix_roll(min_roll + (1 - min_roll) * rng())]);
    }
    return offers;
}

/**
 * @param {Object} param0
 * @param {String} param0.slot
 * @param {Number} param0.tier
 * @param {Boolean} [param0.major] majors, or ordinary affixes
 * @param {Array} [param0.taken] ids already on the item: their groups are left out
 * @param {Object} [param0.themes] {family_id: weight multiplier} (materials, A2)
 * @param {Object} [param0.context] {awakened}
 * @param {Object} [param0.item] the item, for the families limited to some weapon types
 * @returns {Array} [{family, weight}] the families that can be drawn
 */
function get_affix_pool({slot, tier, major = false, taken = [], themes = {}, context = {}, item}) {
    const taken_groups = new Set(taken.map(id => affix_families[id]?.group));
    return Object.values(affix_families)
        .filter(family => (family.kind === "major") === major && family.slots.includes(slot) && tier >= family.min_tier
                          && !taken_groups.has(family.group) && family.isAvailable(context, item))
        .map(family => ({family, weight: family.weight * (themes[family.id] ?? 1)}))
        .filter(entry => entry.weight > 0);
}

function draw_weighted(entries, rng) {
    const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
    let pick = rng() * total;
    for(const entry of entries) {
        pick -= entry.weight;
        if(pick < 0) {
            return entry.family;
        }
    }
    return entries[entries.length - 1].family;
}

/**
 * @param {Object} item a crafted equippable (or its template)
 * @returns {Object} {family_id: weight multiplier}: the themes of its components or its own (A2)
 */
function get_item_affix_themes(item) {
    const themes = {};
    const sources = [];
    if(item?.affix_themes) {
        sources.push(item.affix_themes);
    }
    (item?.getAffixThemeSources?.() || []).forEach(source => sources.push(source));
    sources.forEach(source => {
        Object.keys(source || {}).forEach(family_id => {
            themes[family_id] = (themes[family_id] ?? 1) * source[family_id];
        });
    });
    return themes;
}

/**
 * @param {Object} param0
 * @param {Object} param0.item a crafted equippable
 * @param {Number} [param0.quality] the quality it's made at (its own by default)
 * @param {Function} [param0.rng] a random number generator (Math.random)
 * @param {Object} [param0.context] {awakened}
 * @returns {Array} [[id, roll], ...] its affixes, sorted by id
 */
function roll_affixes({item, quality, rng = Math.random, context = {}}) {
    const slot = get_affix_slot(item);
    if(!slot) {
        return [];
    }
    const rarity = item.getRarity(quality || item.quality);
    const counts = get_affix_counts(rarity);
    const tier = get_affix_tier(item);
    const themes = get_item_affix_themes(item);
    const chosen = [];
    const draw = (major, count) => {
        for(let i = 0; i < count; i++) {
            const pool = get_affix_pool({slot, tier, major, taken: chosen.map(entry => entry[0]), themes, context, item});
            if(!pool.length) {
                return;
            }
            chosen.push([draw_weighted(pool, rng).id, round_affix_roll(rng())]);
        }
    };
    draw(false, counts.ordinary);
    draw(true, counts.major);
    return normalize_affixes(chosen);
}

/**
 * @param {Object} param0
 * @param {Object} param0.family an AffixFamily
 * @param {Number} param0.roll 0 to 1
 * @param {Number} param0.tier the item's tier (1 to 7)
 * @param {Number} param0.rarity_multiplier the item's (rarity_multipliers in items.js)
 * @returns {Number} the affix's value: a flat amount, a share (0.03 for +3%) or skill levels
 */
function get_affix_value({family, roll, tier = 1, rarity_multiplier = 1}) {
    const [min, max] = family.range;
    let value = min + (max - min) * roll;
    if(family.growth === "flat") {
        value *= (family.tier_growth ?? config.affix_flat_tier_growth) ** (tier - 1);
    } else if(family.growth === "percent") {
        value *= config.affix_percent_tier_growth ** (tier - 1);
    } else if(family.growth === "skill") {
        value += config.affix_skill_levels_per_tier * (tier - 1);
    }
    value *= family.rarity_scaling === "sqrt" ? Math.sqrt(rarity_multiplier) : rarity_multiplier;
    if(family.type === "skill") {
        return Math.max(1, Math.round(value));
    }
    return Math.round(value * 10000) / 10000;
}

/**
 * @param {Object} param0
 * @param {Array} param0.affixes [[id, roll], ...]
 * @param {Number} param0.tier
 * @param {Number} param0.rarity_multiplier
 * @returns {{stats: Object, skills: Object, work: Object, majors: Object}} stats: {stat: {flat, bonus}} (bonus 0.03 for +3%), skills: {skill_id: levels},
 *          work: {activity_id: share of the time saved}, majors: {major key: value} (get_major_key())
 */
function get_affix_effects({affixes, tier, rarity_multiplier}) {
    const stats = {};
    const skills = {};
    const work = {};
    const majors = {};
    (affixes || []).forEach(([id, roll]) => {
        const family = affix_families[id];
        if(!family) {
            return;
        }
        const value = get_affix_value({family, roll, tier, rarity_multiplier});
        if(family.major) {
            const key = get_major_key(family);
            majors[key] = (majors[key] || 0) + value;
        } else if(family.type === "skill") {
            skills[family.skill] = (skills[family.skill] || 0) + value;
        } else if(family.type === "work") {
            work[family.work] = (work[family.work] || 0) + value;
        } else if(family.stat) {
            stats[family.stat] ||= {flat: 0, bonus: 0};
            if(family.type === "percent") {
                stats[family.stat].bonus += value;
            } else {
                stats[family.stat].flat += value;
            }
        }
    });
    return {stats, skills, work, majors};
}

/**
 * @param {Object} family a major AffixFamily
 * @returns {String} what its value adds to: its effect, with its element or family ("edge:fire", "bane:beast", "leech")
 */
function get_major_key(family) {
    const about = family.element || family.family;
    return about ? `${family.major}:${about}` : family.major;
}

//the majors of the hero's worn equipment, {major key: value}, set by Person.addAllEquipmentBonus() through set_worn_majors()
let worn_majors = {};

/**
 * @param {Array} items the hero's worn equipment
 */
function set_worn_majors(items) {
    const majors = {};
    (items || []).forEach(item => {
        if(!item?.affixes?.length || !item.getAffixEffects) {
            return;
        }
        const item_majors = item.getAffixEffects().majors || {};
        Object.keys(item_majors).forEach(key => {
            majors[key] = (majors[key] || 0) + item_majors[key];
        });
    });
    worn_majors = majors;
}

/**
 * @param {String} key a major key ("leech", "bane:beast", "edge:fire")
 * @returns {Number} the summed value of the worn majors of that key, up to config.major_affix_caps of its effect (0 without any)
 */
function get_worn_major(key) {
    const value = worn_majors[key] || 0;
    if(!value) {
        return 0;
    }
    const cap = config.major_affix_caps?.[key.split(":")[0]];
    return cap === undefined ? value : Math.min(cap, value);
}

/**
 * @returns {Array} [{element, share}] the worn edges (a weapon has at most one, but a share is capped all the same)
 */
function get_worn_edges() {
    return Object.keys(worn_majors).filter(key => key.startsWith("edge:"))
        .map(key => ({element: key.split(":")[1], share: get_worn_major(key)}));
}

/**
 * @param {Object} param0 
 * @param {Object} param0.item an equippable (a crafting preview's result)
 * @param {Number} [param0.count] how many to list
 * @param {Object} [param0.context] {awakened}
 * @returns {Array} [{family, share}] the likeliest families of its first affix, with their chance, themes counted
 */
function get_likely_affixes({item, count = 4, context = {}}) {
    const slot = get_affix_slot(item);
    if(!slot) {
        return [];
    }
    const pool = get_affix_pool({slot, tier: get_affix_tier(item), themes: get_item_affix_themes(item), context, item});
    const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
    return pool.sort((a, b) => b.weight - a.weight).slice(0, count).map(entry => ({family: entry.family, share: entry.weight / total}));
}

/**
 * @param {Array} items the worn equipment
 * @returns {Object} {activity_id: time multiplier} of their work affixes, at most config.affix_work_max_share faster
 */
function get_equipment_work_multipliers(items) {
    const shares = {};
    (items || []).forEach(item => {
        if(!item?.affixes?.length) {
            return;
        }
        const {work} = item.getAffixEffects();
        Object.keys(work || {}).forEach(activity_id => {
            shares[activity_id] = (shares[activity_id] || 0) + work[activity_id];
        });
    });
    const multipliers = {};
    Object.keys(shares).forEach(activity_id => {
        multipliers[activity_id] = 1 - Math.min(config.affix_work_max_share, shares[activity_id]);
    });
    return multipliers;
}

/**
 * @param {String} name the item's own name (getName())
 * @param {Array} affixes [[id, roll], ...]
 * @returns {String} the name with its strongest prefix before it and its strongest suffix after it
 */
function get_affixed_name(name, affixes) {
    let prefix = null;
    let suffix = null;
    (affixes || []).forEach(([id, roll]) => {
        const family = affix_families[id];
        if(family?.kind === "prefix" && (!prefix || roll > prefix.roll)) {
            prefix = {name: family.name, roll};
        } else if(family?.kind === "suffix" && (!suffix || roll > suffix.roll)) {
            suffix = {name: family.name, roll};
        }
    });
    let affixed = name;
    if(prefix) {
        //"Keen iron spear": the item's own name loses its capital
        affixed = `${prefix.name} ${affixed.charAt(0).toLowerCase()}${affixed.slice(1)}`;
    }
    if(suffix) {
        affixed = `${affixed} ${suffix.name}`;
    }
    return affixed;
}

/**
 * @param {Array} affixes [[id, roll], ...]
 * @returns {Number} what its affixes multiply an item's value by
 */
function get_affix_value_multiplier(affixes) {
    let multiplier = 1;
    (affixes || []).forEach(([id]) => {
        const family = affix_families[id];
        if(!family) {
            return;
        }
        multiplier += family.kind === "major" ? config.major_affix_value_share : config.affix_value_share;
    });
    return multiplier;
}

export { get_affix_slot, can_have_affixes, get_affix_tier, get_affix_counts, round_affix_roll, normalize_affixes, get_affix_pool,
         get_item_affix_themes, roll_affixes, get_affix_value, get_affix_effects, get_affixed_name, get_affix_value_multiplier,
         get_likely_affixes, get_equipment_work_multipliers, get_major_key, set_worn_majors, get_worn_major, get_worn_edges, get_reforge_state,
         get_reforge_offers };
