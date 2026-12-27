"use strict";

/*
    the garden (docs/gameplay.md item 14): crops grown from seeds in the plots of a garden, see garden.js for the growth

    crops[crop_id]: {
        seed: id of the seed item that plants it,
        product: id of the item harvested,
        grow_days: in-game days of growth (in its seasons) until it's ripe, before the Herbalism speed-up,
        seasons: the seasons it grows in (it can only be planted in them, and growth pauses outside of them),
        yield: [min, max] products per harvest, before the Herbalism bonus,
        tier: like a material's tier, scales the Herbalism xp of a harvest,
        needs_full_moon: it only sprouts on a night of full moon (it waits in the ground until then),
        never_wilts: a ripe one doesn't wilt (others wilt config.garden_wilt_days after ripening),
    }

    gardens[location_id]: {plots, conditions}: where the hero can garden; conditions are checked with process_conditions(),
    and a property's garden also needs the property to be owned
*/

import { reputation_tier_thresholds } from "./reputation_tiers.js";
import { config } from "../config.js";

const crops = {};

crops["Golmoon leaf"] = {
    seed: "Golmoon seeds",
    product: "Golmoon leaf",
    grow_days: 3,
    seasons: ["Spring", "Summer", "Autumn"],
    yield: [3, 6],
    tier: 1,
};

crops["Oneberry"] = {
    seed: "Oneberry seeds",
    product: "Oneberry",
    grow_days: 4,
    seasons: ["Summer", "Autumn"],
    yield: [3, 6],
    tier: 1,
};

crops["Cooking herbs"] = {
    seed: "Herb seeds",
    product: "Cooking herbs",
    grow_days: 2,
    seasons: ["Spring", "Summer", "Autumn"],
    yield: [2, 4],
    tier: 1,
};

crops["Moonpetal"] = {
    seed: "Moonpetal seeds",
    product: "Moonpetal",
    grow_days: 5,
    seasons: ["Spring", "Summer", "Autumn", "Winter"],
    yield: [1, 3],
    tier: 4,
    needs_full_moon: true,
};

crops["Everbloom"] = {
    seed: "Everbloom seed",
    product: "Everbloom",
    grow_days: 24,
    seasons: ["Spring", "Summer", "Autumn", "Winter"],
    yield: [1, 2],
    tier: 7,
    never_wilts: true,
};

Object.keys(crops).forEach(crop_id => {
    crops[crop_id].id = crop_id;
});

const gardens = {};

gardens["Townhouse"] = {
    //a small yard behind the townhouse, once it's the hero's
    plots: config.garden_plots,
    conditions: {},
};

gardens["Village"] = {
    //a plot the villagers lend to someone they've come to count on (second tier of Village reputation), or to a skilled herbalist,
    //which a later life may already be (skills are kept by a regression, docs/world.md, W1)
    plots: config.garden_plots,
    conditions: {reputation: {Village: reputation_tier_thresholds[1]}},
    alternative_conditions: [{skills: {Herbalism: config.village_garden_herbalism_level}}],
};

/**
 * @param {String} seed_id
 * @returns {Object|undefined} the crop that seed plants
 */
function get_crop_by_seed(seed_id) {
    return Object.values(crops).find(crop => crop.seed === seed_id);
}

export { crops, gardens, get_crop_by_seed };
