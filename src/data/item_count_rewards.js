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

    //higher tier materials (see docs/crafting.md)
    item_count_rewards["nettle fiber bundle"] = {
        item_id: "Nettle fiber",
        count: 20,
        message: "Running the nettle fibers between your fingers, you realize they could be spun and woven into a coarse but sturdy cloth",
        rewards: {
            recipes: [{category: "crafting", subcategory: "items", recipe_id: "Nettle cloth"}],
        },
    };
    item_count_rewards["silver ore hoard"] = {
        //magic (docs/magic.md): silver goes into the settings of foci, and into rings and pendants that ward off magic
        item_id: "Silver ore",
        count: 10,
        message: "With this much silver ore, you could smelt it into ingots. Mages want silver for their foci, and it makes rings that turn spells aside",
        rewards: {
            recipes: [{category: "smelting", subcategory: "items", recipe_id: "Silver ingot"}, {category: "crafting", subcategory: "equipment", recipe_id: "Ring"}],
        },
    };
    item_count_rewards["gold ore hoard"] = {
        item_id: "Gold ore",
        count: 10,
        message: "With this much gold ore, you could smelt it into ingots, and turn those into rings",
        rewards: {
            recipes: [{category: "smelting", subcategory: "items", recipe_id: "Gold ingot"}, {category: "crafting", subcategory: "equipment", recipe_id: "Ring"}],
        },
    };
    item_count_rewards["golden coccoons"] = {
        item_id: "Golden coccoon",
        count: 5,
        message: "The golden coccoons glimmer in your hands. Unraveled like ordinary silk, they would make a precious cloth",
        rewards: {
            recipes: [{category: "crafting", subcategory: "items", recipe_id: "Golden silk cloth"}],
        },
    };
    item_count_rewards["polished gastrolith"] = {
        item_id: "Polished gastrolith",
        count: 1,
        message: "The gastrolith is perfectly smooth. Set in gold, it would make a fine pendant",
        rewards: {
            recipes: [{category: "crafting", subcategory: "items", recipe_id: "Gastrolith pendant"}],
        },
    };
    item_count_rewards["bloodroot bundle"] = {
        item_id: "Bloodroot",
        count: 10,
        message: "The bloodroot stains your fingers red. Mixed with silver thistle, it should make a much stronger healing potion",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Potent healing potion"}],
        },
    };
    item_count_rewards["moonpetal bundle"] = {
        item_id: "Moonpetal",
        count: 5,
        message: "The moonpetals still glow faintly. Worked into a healing balm, they might keep it working much longer",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Moonlight balm"}],
        },
    };
    item_count_rewards["sunpetal bundle"] = {
        item_id: "Sunpetal",
        count: 4,
        message: "The sunpetals are still warm in your hands. Steeped and bottled, they might keep that warmth for later",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Sunpetal draught"}],
        },
    };
    item_count_rewards["viper venom"] = {
        item_id: "Viper venom",
        count: 5,
        message: "Old herbalists say a snake's venom holds the cure for its own bite. Mixed with a little care, these few drops could make a remedy",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Snakebite remedy"}],
        },
    };
    item_count_rewards["gloomcap bundle"] = {
        item_id: "Gloomcap",
        count: 10,
        message: "Gloomcaps are said to absorb poisons. With the right binder, they could make a proper antidote",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Antidote"}],
        },
    };
    item_count_rewards["everbloom"] = {
        item_id: "Everbloom",
        count: 1,
        message: "The everbloom doesn't wilt, even torn from the ground. Its essence could mend more than flesh",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Everbloom elixir"}],
        },
    };
    item_count_rewards["catoblepas meat"] = {
        item_id: "Catoblepas meat",
        count: 5,
        message: "The catoblepas meat is dark and dense. Cooked right, with its liver, it could make a truly fortifying meal",
        rewards: {
            recipes: [{category: "cooking", subcategory: "items", recipe_id: "Catoblepas steak"}],
        },
    };
    //the reagents of docs/bestiary.md, B5
    item_count_rewards["unicorn hair"] = {
        item_id: "Unicorn hair",
        count: 1,
        message: "The unicorn hair stays clean whatever you touch with it. Left to soak, it might wash a draught clean of any venom",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Unicorn draught"}],
        },
    };
    item_count_rewards["troll blood"] = {
        item_id: "Troll blood",
        count: 3,
        message: "A cut on your finger closes as soon as the troll blood touches it. Thinned with bloodroot, it would make a healing potion like no other",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Troll-blood draught"}],
        },
    };
    item_count_rewards["lindworm blood"] = {
        item_id: "Lindworm blood",
        count: 3,
        message: "The lindworm blood is still hot in its flask. Tempered with bloodroot, it would make a tonic for the hardest fights",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Dragonblood tonic"}],
        },
    };
    //docs/bestiary.md, B6
    item_count_rewards["phoenix ash"] = {
        item_id: "Phoenix ash",
        count: 3,
        message: "The phoenix ash glows again each time you breathe on it. Stirred into a draught, it might bring a body back from the brink",
        rewards: {
            recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Phoenix draught"}],
        },
    };
})();

export { item_count_rewards, claimed_item_count_rewards };
