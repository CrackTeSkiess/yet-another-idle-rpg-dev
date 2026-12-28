"use strict";

import { character } from "./character.js";
import { region_modules } from "./regions/index.js";

/*
    Reputation tiers of each region (see docs/gameplay.md, 2)

    Every region has the same thresholds (reputation_tier_thresholds) and names (reputation_tier_names, the first one being
    the tier below the first threshold). A region's entry in reputation_tiers lists, for each threshold:
    {
        message: String, //logged when the tier is reached; optional
        rewards: Object, //given once, the first time the tier is reached (see process_rewards() in main.js); optional
        property_discount: Number, //share taken off the price of properties sold in the region (0.1: -10%); optional
    }

    Reached tiers are kept in claimed_reputation_tiers (ids: "region:index") and saved; on load, their unlocks are given again
    (only_unlocks), as reputation itself is rebuilt by replaying the rewards that gave it. A regression resets them, like
    reputation.
*/

const reputation_tier_thresholds = [100, 300, 600, 1000];
const reputation_tier_names = ["Stranger", "Known", "Respected", "Honoured", "Hero"];

const reputation_tiers = {
    Village: [
        {
            message: "People in the village now greet you by name. The elder's wife insists that you take some of her balms",
            rewards: {items: [{item: "Healing balm", count: 5}]},
        },
        {
            message: "The villagers have started to count on you. The old craftsman sends you a few of his best balms, \"for the road\", and the elder lends you a plot of land in the village to grow what you like. He also has a book he would like to show you",
            rewards: {items: [{item: "Thick healing balm", count: 3}]},
        },
        {
            message: "Children in the village play at being you. The old craftsman and the guard would both like a word with you",
            rewards: {achievements: ["Pride of the village"]},
        },
        {
            message: "In the village, your name is spoken with the same respect as the elder's",
            rewards: {achievements: ["Hero of the village"]},
        },
    ],
    Town: [
        {
            message: "A few clerks in the town have learnt your name. Property sellers are a bit more willing to haggle with you",
            property_discount: 0.05,
        },
        {
            message: "Your deeds are known in the town, and property sellers offer you better prices. The town council has started to post work for you on the adventurers' guild board",
            property_discount: 0.1,
        },
        {
            message: "The town council counts you among the people who matter, and gives its best-paid work to you",
            property_discount: 0.15,
        },
        {
            message: "The whole town knows you",
            property_discount: 0.2,
        },
    ],
    Slums: [
        {
            message: "The people of the slums no longer eye you with suspicion, and a roof there costs you less",
            property_discount: 0.1,
        },
        {
            message: "In the slums, you're one of their own now. The suspicious man has started to show you what he keeps under the counter",
            property_discount: 0.2,
        },
        {
            message: "The slums owe you more than they could ever pay back. Even the thieves look the other way now, and the suspicious man would like a word with you",
            property_discount: 0.25,
        },
        {
            message: "In the slums, they would hide you from the whole town guard",
            property_discount: 0.3,
        },
    ],
    Swamp: [
        {
            message: "The tribe's hunters nod at you when you pass by. Their healer gives you a few of her serums",
            rewards: {items: [{item: "Serum", count: 3}]},
        },
        {
            message: "The chief calls you a friend of the tribe, in front of everyone",
            rewards: {achievements: ["Friend of the tribe"]},
        },
        {
            //docs/bestiary.md, B5: the hunters show the way to the Sunken grove (replayed on load, like the other tier unlocks)
            message: "The tribe tells stories about you by the fire. Their hunters show you the way to a sunken grove they never enter themselves",
            rewards: {locations: [{location: "Sunken grove"}]},
        },
        {
            message: "The tribe would follow you into the deepest swamp. The chief wants to see you: there is an old trial no outsider ever took",
        },
    ],
};

const claimed_reputation_tiers = {};

/**
 * @param {Number} value reputation
 * @returns {Number} index of the tier name (0: below the first threshold)
 */
function get_reputation_tier_index(value) {
    let index = 0;
    while(index < reputation_tier_thresholds.length && value >= reputation_tier_thresholds[index]) {
        index++;
    }
    return index;
}

/**
 * @param {String} region
 * @returns {{name: String, index: Number, next: Number|null}} current tier of the hero in the region and the next threshold
 */
function get_reputation_tier(region) {
    const value = character.reputation[region] || 0;
    const index = get_reputation_tier_index(value);
    return {name: reputation_tier_names[index], index, next: reputation_tier_thresholds[index] ?? null};
}

/**
 * @param {String} region
 * @returns {Number} share taken off property prices in the region, from the highest tier reached there
 */
function get_property_discount(region) {
    const tiers = reputation_tiers[region];
    if(!tiers) {
        return 0;
    }
    const index = get_reputation_tier_index(character.reputation[region] || 0);
    let discount = 0;
    for(let i = 0; i < index; i++) {
        discount = Math.max(discount, tiers[i].property_discount || 0);
    }
    return discount;
}

/**
 * @param {String} region
 * @returns {Array} ids ("region:index") of the tiers reached in the region
 */
function get_reached_reputation_tier_ids(region) {
    const index = get_reputation_tier_index(character.reputation[region] || 0);
    const ids = [];
    for(let i = 0; i < index && i < (reputation_tiers[region]?.length || 0); i++) {
        ids.push(region + ":" + i);
    }
    return ids;
}

/**
 * @param {String} tier_id "region:index"
 * @returns {Object|undefined} the tier's entry
 */
function get_reputation_tier_entry(tier_id) {
    const [region, index] = tier_id.split(":");
    return reputation_tiers[region]?.[Number(index)];
}

//the reputations of the regions added from W5 on (data/regions/index.js)
region_modules.forEach(module => Object.assign(reputation_tiers, module.reputation_tiers || {}));

export {
    reputation_tiers, reputation_tier_thresholds, reputation_tier_names, claimed_reputation_tiers,
    get_reputation_tier, get_reputation_tier_index, get_property_discount, get_reached_reputation_tier_ids, get_reputation_tier_entry,
};
