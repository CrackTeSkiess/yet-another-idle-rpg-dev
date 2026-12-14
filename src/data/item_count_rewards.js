"use strict";

/*
    One-time rewards given the first time the hero holds at least `count` of an item at once
    (counting every stack of that item id, regardless of quality)

    {
        item_id: String, //key in item_templates
        count: Number,
        message: String, //logged when the reward is given; optional
        rewards: Object, //same format as everywhere else (see process_rewards() in main.js)
    }

    which ones were already given is kept in claimed_item_count_rewards and saved
*/

const item_count_rewards = {};
const claimed_item_count_rewards = {};

(function(){
    item_count_rewards["boar meat stockpile"] = {
        item_id: "Boar meat",
        count: 30,
        message: "With this much boar meat at hand, you figure you could render some of it down into fat",
        rewards: {
            recipes: [{category: "cooking", subcategory: "items", recipe_id: "Animal fat"}],
        },
    };
})();

export { item_count_rewards, claimed_item_count_rewards };
