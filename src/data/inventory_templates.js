"use strict";

import { TradeItem, TradeItemGroup } from "../models/trade_item.js";
import { run_region_hooks } from "./regions/index.js";


const item_conditions = { //key: conditions, for easier assignment
    gang_cleared: {
        location_clears: {
            "Gang hideout": {
                at_least: 1,
            }
        }
    },
    gang_not_cleared: {
        location_clears: {
            "Gang hideout": {
                at_most: 0,
            }
        }
    },
    swamp_quest_not_done: {
        quests_not_completed: ["In Times of Need"],
    },
    swamp_quest_done: {
        quests_completed: ["In Times of Need"],
    },
    registered_adventurer: {
        flags: ["is_registered_adventurer"],
    },
    slums_respected: { //docs/gameplay.md, 2 (Done, R1): the Slums reputation tier "Respected"
        reputation: {Slums: 300},
    },
    rank_1_adventurer: {
        guild_ranks: {
            "Adventurer": 1,
        }
    },
    gardeners_calendar_read: {
        flags: ["has_gardeners_calendar"], //set by the book's rewards (items.js), replayed on load
    },
    //ranks of the Mages' guild (data/guilds.js), for its library
    mages_apprentice: {guild_ranks: {Mages: 1}},
    mages_journeyman: {guild_ranks: {Mages: 2}},
    mages_adept: {guild_ranks: {Mages: 3}},
    mages_magus: {guild_ranks: {Mages: 4}},
}

const inventory_templates = {};

inventory_templates["Basic"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Cheap iron spear", count: [1], quality: [40, 90], chance: 0.8}),
            new TradeItem({item_name: "Cheap iron dagger", count: [1], quality: [40, 90], chance: 0.8}),
            new TradeItem({item_name: "Cheap iron sword", count: [1], quality: [40, 90], chance: 0.8}),
            new TradeItem({item_name: "Cheap iron axe", count: [1], quality: [40, 90], chance: 0.8}),
            new TradeItem({item_name: "Cheap iron battle hammer", count: [1], quality: [40, 90], chance: 0.8}),

            new TradeItem({item_name: "Cheap iron spear", count: [1], quality: [91, 120], chance: 0.4}),
            new TradeItem({item_name: "Cheap iron dagger", count: [1], quality: [91, 120], chance: 0.4}),
            new TradeItem({item_name: "Cheap iron sword", count: [1], quality: [91, 120], chance: 0.4}),
            new TradeItem({item_name: "Cheap iron axe", count: [1], quality: [91, 120], chance: 0.4}),
            new TradeItem({item_name: "Cheap iron battle hammer", count: [1], quality: [91, 120], chance: 0.4}),

            new TradeItem({item_name: "Iron spear", count: [1], quality: [70, 90], chance: 0.4}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [70, 90], chance: 0.4}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [70, 90], chance: 0.4}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [70, 90], chance: 0.4}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [70, 90], chance: 0.4}),

            new TradeItem({item_name: "Wooden training shield", count: [1], quality: [100,100]}),
            new TradeItem({item_name: "Cheap wooden shield", count: [1], quality: [40, 90]}),
            new TradeItem({item_name: "Cheap wooden shield", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Crude wooden shield", count: [1], chance: 0.7, quality: [40, 90]}),
            new TradeItem({item_name: "Crude wooden shield", count: [1], chance: 0.4, quality: [91, 120]}),

            new TradeItem({item_name: "Cheap leather vest", count: [1], quality: [40, 90]}),
            new TradeItem({item_name: "Cheap leather vest", count: [1], chance: 0.5, quality: [91, 120]}),
            new TradeItem({item_name: "Cheap leather pants", count: [1], quality: [40, 90]}),
            new TradeItem({item_name: "Cheap leather pants", count: [1], chance: 0.5, quality: [91, 120]}),
            new TradeItem({item_name: "Cheap leather hat", count: [1], quality: [40, 90]}),
            new TradeItem({item_name: "Cheap leather hat", count: [1], chance: 0.5, quality: [91, 120]}),
            new TradeItem({item_name: "Cheap leather shoes", count: [1], chance: 0.5, quality: [91, 120]}),

            new TradeItem({item_name: "Leather shoes", count: [1], chance: 0.4, quality: [91, 120]}),
            new TradeItem({item_name: "Leather vest", count: [1], chance: 0.7, quality: [70, 120]}),
            new TradeItem({item_name: "Leather pants", count: [1], chance: 0.7, quality: [70, 120]}),
            new TradeItem({item_name: "Leather hat", count: [1], chance: 0.7, quality: [70, 120]}),
            new TradeItem({item_name: "Leather gloves", count: [1], chance: 0.7, quality: [70, 120]}),
            new TradeItem({item_name: "Work shoes", count: [1,2], chance: 0.6, quality: [100, 100]}),

            new TradeItem({item_name: "Wolf leather armor", count: [1], chance: 0.3, quality: [60, 120]}),
            new TradeItem({item_name: "Wolf leather armored pants", count: [1], chance: 0.3, quality: [60, 120]}),
            new TradeItem({item_name: "Wolf leather helmet", count: [1], chance: 0.3, quality: [60, 120]}),

            new TradeItem({item_name: "Rat pelt cape", count: [1,3], chance: 1, quality: [70, 120]}),

            new TradeItem({item_name: "Stale bread", count: [7,14]}),
            new TradeItem({item_name: "Bread kwas", count: [3,5], chance: 0.6}),
            new TradeItem({item_name: "Fresh bread", count: [4,7]}),
            new TradeItem({item_name: "Weak healing powder", count: [2,5]}),
            new TradeItem({item_name: "Cooking herbs", count: [2,4], chance: 0.5}),

            //seeds for the garden (garden.js)
            new TradeItem({item_name: "Golmoon seeds", count: [2,5], chance: 0.8}),
            new TradeItem({item_name: "Oneberry seeds", count: [2,5], chance: 0.6}),
            new TradeItem({item_name: "Herb seeds", count: [2,5], chance: 0.8}),

            new TradeItem({item_name: "Coal", count: [5,20]}),

            new TradeItem({item_name: "ABC for kids", count: [1], chance: 1}),
            new TradeItem({item_name: "Old combat manual", count: [1], chance: 0.5}),
            new TradeItem({item_name: "Butchering and you", count: [1], chance: 0.2}),
            new TradeItem({item_name: "Medicine for dummies", count: [1], chance: 0.2}),
            new TradeItem({item_name: "Ode to Whimsy, and other poems", count: [1], chance: 0.2}),
            new TradeItem({item_name: "A Glint On The Sand", count: [1], chance: 0.2}),
            new TradeItem({item_name: "Almanac of rains", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Gardener's calendar", count: [1], chance: 0.4}),
            
            new TradeItem({item_name: "Glass phial", count: [5,10], chance: 1}),
            new TradeItem({item_name: "Glass bottle", count: [4,8], chance: 1}),

            new TradeItem({item_name: "Camping supplies", count: [1,3], chance: 1}),
            new TradeItem({item_name: "Coil of rope", count: [1,3], chance: 1}),


            new TradeItem({item_name: "Old pickaxe", count: [1], chance: 1}),
            new TradeItem({item_name: "Old axe", count: [1], chance: 1}),
            new TradeItem({item_name: "Old sickle", count: [1], chance: 1}),
            new TradeItem({item_name: "Old shovel", count: [1], chance: 1}),
        ]
    }),
    new TradeItemGroup({
        //the rarer crops of the garden (data/garden.js), once the "Gardener's calendar" was read
        start_conditions: item_conditions.gardeners_calendar_read,
        items: [
            new TradeItem({item_name: "Moonpetal seeds", count: [1,3], chance: 0.7}),
            new TradeItem({item_name: "Everbloom seed", count: [1], chance: 0.15}),
        ],
    }),
];

inventory_templates["Basic plus"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Iron spear", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [40, 80], chance: 0.8}),

            new TradeItem({item_name: "Iron spear", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [81, 120], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [70, 100], chance: 0.5}),
            
            new TradeItem({item_name: "Steel spear", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [81, 120], chance: 0.4}),

            new TradeItem({item_name: "Wooden shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Wooden shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.6, quality: [40, 80]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Steel shield", count: [1], chance: 0.3, quality: [81, 100]}),
            new TradeItem({item_name: "Ash wood shield", count: [1], chance: 0.3, quality: [81, 100]}),

            new TradeItem({item_name: "Leather vest", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather pants", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather hat", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather shoes", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Leather gloves", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Work shoes", count: [2,3], chance: 0.6, quality: [100, 100]}),

            new TradeItem({item_name: "Wolf leather armor", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather armored pants", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather helmet", count: [1], chance: 0.8, quality: [91, 120]}),

            new TradeItem({item_name: "Rat pelt cape", count: [1,2], chance: 0.6, quality: [70, 120]}),
            new TradeItem({item_name: "Wolf pelt cape", count: [1], chance: 0.9, quality: [70, 120]}),
            
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.6, quality: [81, 120]}),
            
            new TradeItem({item_name: "Stale bread", count: [4,10]}),
            new TradeItem({item_name: "Fresh bread", count: [2,5]}),
            new TradeItem({item_name: "Bread kwas", count: [1,3]}),
            new TradeItem({item_name: "Weak healing powder", count: [2,5]}),
            new TradeItem({item_name: "Oneberry juice", count: [2,5]}),
            new TradeItem({item_name: "Cooking herbs", count: [1,4], chance: 0.6}),

            new TradeItem({item_name: "Coal", count: [20,50]}),

            new TradeItem({item_name: "Twist liek a snek", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Butchering and you", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Medicine for dummies", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Ode to Whimsy, and other poems", count: [1], chance: 0.4}),
            new TradeItem({item_name: "A Glint On The Sand", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Counting Mice", count: [1], chance: 0.9}),

            new TradeItem({item_name: "Glass phial", count: [5,10], chance: 1}),
            new TradeItem({item_name: "Glass bottle", count: [4,8], chance: 1}),

            new TradeItem({item_name: "Camping supplies", count: [1], chance: 1}),
            new TradeItem({item_name: "Coil of rope", count: [1], chance: 1}),

            new TradeItem({item_name: "Iron sickle", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron pickaxe", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron chopping axe", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron shovel", count: [1], chance: 0.8}),
        ]
    }),
];

inventory_templates["Intermediate"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Iron spear", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [100, 120], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [80, 100], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [81, 120], chance: 0.8}),

            new TradeItem({item_name: "Wooden shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Wooden shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.6, quality: [40, 80]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Steel shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Ash wood shield", count: [1], chance: 0.4, quality: [81, 120]}),

            new TradeItem({item_name: "Leather vest", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather pants", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather hat", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather shoes", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Leather gloves", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Work shoes", count: [2,3], chance: 0.6, quality: [100, 100]}),

            new TradeItem({item_name: "Goat leather vest", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather pants", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather hat", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather shoes", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather gloves", count: [1], chance: 0.5, quality: [81, 120]}),

            new TradeItem({item_name: "Wolf leather armor", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather armored pants", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather helmet", count: [1], chance: 0.8, quality: [91, 120]}),
            
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.8, quality: [81, 120]}),

            new TradeItem({item_name: "Steel chainmail armor", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Steel chainmail pants", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Steel chainmail helmet", count: [1], chance: 0.6, quality: [81, 120]}),

            new TradeItem({item_name: "Wolf pelt cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Boar hide cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Goat hide cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Bear hide cape", count: [1], chance: 0.5, quality: [70, 120]}),
            
            
            new TradeItem({item_name: "Fresh bread", count: [4,10]}),
            new TradeItem({item_name: "Bread kwas", count: [2,5]}),
            new TradeItem({item_name: "Weak healing powder", count: [2,5]}),
            new TradeItem({item_name: "Oneberry juice", count: [2,5]}),
            new TradeItem({item_name: "Healing powder", count: [2,5]}),
            new TradeItem({item_name: "Healing potion", count: [2,5]}),
            new TradeItem({item_name: "Cooking herbs", count: [2,5], chance: 0.8}),

            new TradeItem({item_name: "Coal", count: [20,50]}),

            new TradeItem({item_name: "Twist liek a snek", count: [1], chance: 1}),
            new TradeItem({item_name: "Butchering and you", count: [1], chance: 1}),
            new TradeItem({item_name: "Medicine for dummies", count: [1], chance: 1}),
            new TradeItem({item_name: "Ode to Whimsy, and other poems", count: [1], chance: 0.4}),
            new TradeItem({item_name: "A Glint On The Sand", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Wood for Witches", count: [1], chance: 0.2}),
            new TradeItem({item_name: "Counting Mice", count: [1], chance: 0.9}),

            new TradeItem({item_name: "Glass phial", count: [10,16], chance: 1}),
            new TradeItem({item_name: "Glass bottle", count: [6,12], chance: 1}),

            new TradeItem({item_name: "Camping supplies", count: [1], chance: 1}),
            new TradeItem({item_name: "Coil of rope", count: [1], chance: 1}),

            new TradeItem({item_name: "Iron sickle", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron pickaxe", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron chopping axe", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron shovel", count: [1], chance: 1}),
        ]
    })
];

inventory_templates["Slums"] = [
    new TradeItemGroup({
        start_conditions: item_conditions.gang_not_cleared,
        items: [
            new TradeItem({item_name: "Iron spear", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [70, 90], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [40, 80], chance: 0.8}),

            new TradeItem({item_name: "Iron spear", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [81, 120], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [70, 100], chance: 0.5}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [70, 100], chance: 0.5}),
            
            new TradeItem({item_name: "Steel spear", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [81, 120], chance: 0.4}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [81, 120], chance: 0.4}),

            new TradeItem({item_name: "Wooden shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Wooden shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.6, quality: [40, 80]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Steel shield", count: [1], chance: 0.3, quality: [81, 100]}),
            new TradeItem({item_name: "Ash wood shield", count: [1], chance: 0.3, quality: [81, 100]}),

            new TradeItem({item_name: "Leather vest", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather pants", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather hat", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather shoes", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Leather gloves", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Work shoes", count: [2,3], chance: 0.6, quality: [100, 100]}),

            new TradeItem({item_name: "Wolf leather armor", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather armored pants", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather helmet", count: [1], chance: 0.8, quality: [91, 120]}),

            new TradeItem({item_name: "Rat pelt cape", count: [1,2], chance: 0.6, quality: [70, 120]}),
            new TradeItem({item_name: "Wolf pelt cape", count: [1], chance: 0.9, quality: [70, 120]}),
            
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.8, quality: [40, 80]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.6, quality: [81, 120]}),
            
            new TradeItem({item_name: "Stale bread", count: [4,10]}),
            new TradeItem({item_name: "Fresh bread", count: [2,5]}),
            new TradeItem({item_name: "Bread kwas", count: [1,3]}),
            new TradeItem({item_name: "Weak healing powder", count: [2,5]}),
            new TradeItem({item_name: "Oneberry juice", count: [2,5]}),
            new TradeItem({item_name: "Cooking herbs", count: [1,4], chance: 0.6}),

            new TradeItem({item_name: "Coal", count: [20,50]}),

            new TradeItem({item_name: "Twist liek a snek", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Butchering and you", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Medicine for dummies", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Ode to Whimsy, and other poems", count: [1], chance: 0.4}),
            new TradeItem({item_name: "A Glint On The Sand", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Counting Mice", count: [1], chance: 0.9}),

            new TradeItem({item_name: "Glass phial", count: [5,10], chance: 1}),
            new TradeItem({item_name: "Glass bottle", count: [4,8], chance: 1}),

            new TradeItem({item_name: "Camping supplies", count: [1], chance: 1}),
            new TradeItem({item_name: "Coil of rope", count: [1], chance: 1}),

            new TradeItem({item_name: "Iron sickle", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron pickaxe", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron chopping axe", count: [1], chance: 0.8}),
            new TradeItem({item_name: "Iron shovel", count: [1], chance: 0.8}),
        ]
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.gang_cleared,
        items: [
            new TradeItem({item_name: "Iron spear", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron dagger", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron sword", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron axe", count: [1], quality: [100, 120], chance: 0.8}),
            new TradeItem({item_name: "Iron battle hammer", count: [1], quality: [100, 120], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [80, 100], chance: 0.8}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [80, 100], chance: 0.8}),

            new TradeItem({item_name: "Steel spear", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [81, 120], chance: 0.8}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [81, 120], chance: 0.8}),

            new TradeItem({item_name: "Wooden shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Wooden shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], quality: [40, 80]}),
            new TradeItem({item_name: "Cheap iron shield", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.6, quality: [40, 80]}),
            new TradeItem({item_name: "Iron shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Steel shield", count: [1], chance: 0.4, quality: [81, 120]}),
            new TradeItem({item_name: "Ash wood shield", count: [1], chance: 0.4, quality: [81, 120]}),

            new TradeItem({item_name: "Leather vest", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather pants", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather hat", count: [1], chance: 0.9, quality: [81, 120]}),
            new TradeItem({item_name: "Leather shoes", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Leather gloves", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Work shoes", count: [2,3], chance: 0.6, quality: [100, 100]}),

            new TradeItem({item_name: "Goat leather vest", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather pants", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather hat", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather shoes", count: [1], chance: 0.5, quality: [81, 120]}),
            new TradeItem({item_name: "Goat leather gloves", count: [1], chance: 0.5, quality: [81, 120]}),

            new TradeItem({item_name: "Wolf leather armor", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather armored pants", count: [1], chance: 0.8, quality: [91, 120]}),
            new TradeItem({item_name: "Wolf leather helmet", count: [1], chance: 0.8, quality: [91, 120]}),
            
            new TradeItem({item_name: "Iron chainmail armor", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail pants", count: [1], chance: 0.8, quality: [81, 120]}),
            new TradeItem({item_name: "Iron chainmail helmet", count: [1], chance: 0.8, quality: [81, 120]}),

            new TradeItem({item_name: "Steel chainmail armor", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Steel chainmail pants", count: [1], chance: 0.6, quality: [81, 120]}),
            new TradeItem({item_name: "Steel chainmail helmet", count: [1], chance: 0.6, quality: [81, 120]}),

            new TradeItem({item_name: "Wolf pelt cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Boar hide cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Goat hide cape", count: [1], chance: 0.9, quality: [70, 120]}),
            new TradeItem({item_name: "Bear hide cape", count: [1], chance: 0.5, quality: [70, 120]}),
            
            
            new TradeItem({item_name: "Fresh bread", count: [4,10]}),
            new TradeItem({item_name: "Bread kwas", count: [2,5]}),
            new TradeItem({item_name: "Weak healing powder", count: [2,5]}),
            new TradeItem({item_name: "Oneberry juice", count: [2,5]}),
            new TradeItem({item_name: "Healing powder", count: [2,5]}),
            new TradeItem({item_name: "Healing potion", count: [2,5]}),
            new TradeItem({item_name: "Cooking herbs", count: [2,5], chance: 0.8}),

            new TradeItem({item_name: "Coal", count: [20,50]}),

            new TradeItem({item_name: "Twist liek a snek", count: [1], chance: 1}),
            new TradeItem({item_name: "Butchering and you", count: [1], chance: 1}),
            new TradeItem({item_name: "Medicine for dummies", count: [1], chance: 1}),
            new TradeItem({item_name: "Ode to Whimsy, and other poems", count: [1], chance: 0.4}),
            new TradeItem({item_name: "A Glint On The Sand", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Wood for Witches", count: [1], chance: 0.2}),
            new TradeItem({item_name: "Counting Mice", count: [1], chance: 0.9}),

            new TradeItem({item_name: "Glass phial", count: [10,16], chance: 1}),
            new TradeItem({item_name: "Glass bottle", count: [6,12], chance: 1}),

            new TradeItem({item_name: "Camping supplies", count: [1], chance: 1}),
            new TradeItem({item_name: "Coil of rope", count: [1], chance: 1}),

            new TradeItem({item_name: "Iron sickle", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron pickaxe", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron chopping axe", count: [1], chance: 1}),
            new TradeItem({item_name: "Iron shovel", count: [1], chance: 1}),
        ]
    }),
    new TradeItemGroup({
        //what he keeps under the counter, for someone the slums trust: stones that fell off a noble's carriage, and a waystone's chip
        start_conditions: item_conditions.slums_respected,
        items: [
            new TradeItem({item_name: "Cloudy ruby", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Cloudy emerald", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Cloudy topaz", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Cloudy sapphire", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Cloudy diamond", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Cloudy amethyst", count: [1], chance: 0.4}),
            new TradeItem({item_name: "Clear ruby", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Clear emerald", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Clear topaz", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Clear sapphire", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Clear diamond", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Clear amethyst", count: [1], chance: 0.25}),
            new TradeItem({item_name: "Waystone shard", count: [1, 2], chance: 0.5}),
        ]
    }),
]

inventory_templates["Swamp"] = 
[
    new TradeItemGroup({
        start_conditions: item_conditions.swamp_quest_not_done,
        items: [
            new TradeItem({item_name: "Alligator jerky", count: [1,2]}),
            new TradeItem({item_name: "Snake jerky", count: [1,2]}),
            new TradeItem({item_name: "Turtle jerky", count: [1,2]}),

            new TradeItem({item_name: "Cooking herbs", count: [1,3]}),
            new TradeItem({item_name: "Wild onion", count: [1,3]}),
            new TradeItem({item_name: "Wild garlic", count: [1,3]}),
            new TradeItem({item_name: "Wild potato", count: [1,3]}),
        ]
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.swamp_quest_done,
        items: [
            new TradeItem({item_name: "Alligator jerky", count: [2,5]}),
            new TradeItem({item_name: "Snake jerky", count: [2,5]}),
            new TradeItem({item_name: "Turtle jerky", count: [2,5]}),

            new TradeItem({item_name: "Cooking herbs", count: [3,6]}),
            new TradeItem({item_name: "Wild onion", count: [3,6]}),
            new TradeItem({item_name: "Wild garlic", count: [3,6]}),
            new TradeItem({item_name: "Wild potato", count: [5,9]}),

            new TradeItem({item_name: "Alligator armor", count: [1], quality: [70, 100], chance: 0.05}),
            new TradeItem({item_name: "Alligator helmet", count: [1], quality: [70, 100], chance: 0.05}),
            new TradeItem({item_name: "Alligator armored pants", count: [1], quality: [70, 100], chance: 0.05}),

            new TradeItem({item_name: "Turtleshell platemail armor", count: [1], quality: [70, 100], chance: 0.01}),
            new TradeItem({item_name: "Turtleshell platemail helmet", count: [1], quality: [70, 100], chance: 0.01}),
            new TradeItem({item_name: "Turtleshell platemail pants", count: [1], quality: [70, 100], chance: 0.01}),
            new TradeItem({item_name: "Turtleshell shield", count: [1], quality: [70, 100], chance: 0.01}),

            new TradeItem({item_name: "Shellfish desires", count: [1], chance: 0.5}),

            new TradeItem({item_name: "Healing balm", count: [1,2], chance: 0.15}),
            new TradeItem({item_name: "Healing powder", count: [1,3], chance: 0.2}),
            new TradeItem({item_name: "Healing potion", count: [1,3], chance: 0.25}),

            new TradeItem({item_name: "Oneberry", count: [1,4], chance: 0.1}),
            new TradeItem({item_name: "Silver thistle", count: [1,3], chance: 0.1}),
            new TradeItem({item_name: "Golmoon leaf", count: [1,3], chance: 0.1}),
            new TradeItem({item_name: "Belmart leaf", count: [1,3], chance: 0.1}),
        ]
    })
];

inventory_templates["Cafe trader"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Fresh bread", count: [2,5]}), //for clients with simpler taste
            new TradeItem({item_name: "Bread kwas", count: [8,12]}),
            new TradeItem({item_name: "Cooked clam", count: [4,6]}),
            new TradeItem({item_name: "Crab bisque", count: [4,6]}),
            new TradeItem({item_name: "Kingsized frog legs", count: [4,6]}),
            new TradeItem({item_name: "Fish steak", count: [4,6]}),
            new TradeItem({item_name: "Apple pie", count: [4,6]}),
            new TradeItem({item_name: "Carrot cake", count: [4,6]}),
            new TradeItem({item_name: "Oneberry cookie", count: [8,12]}), //more, because they are smaller or something
            new TradeItem({item_name: "Cider", count: [4,6]}),
            new TradeItem({item_name: "Black coffee", count: [4,6]}),
        ]
    })
]

inventory_templates["Resource trader"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Iron ore", count: [240,320]}),
            new TradeItem({item_name: "Atratan ore", count: [240,320]}),
            new TradeItem({item_name: "Coal", count: [240,320]}),
            new TradeItem({item_name: "Charcoal", count: [240,320]}),
            new TradeItem({item_name: "Wood log", count: [240,320]}),
            new TradeItem({item_name: "Ash wood log", count: [240,320]}),
            new TradeItem({item_name: "Piece of willow wood", count: [240,320]}),

            new TradeItem({item_name: "Cooking herbs", count: [240,320]}),

            new TradeItem({item_name: "Wolf pelt", count: [240,320]}),
            new TradeItem({item_name: "Boar hide", count: [240,320]}),
            new TradeItem({item_name: "Mountain goat hide", count: [240,320]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "White iron ore", count: [120,200]}),
            new TradeItem({item_name: "Black iron ore", count: [120,200]}),

            new TradeItem({item_name: "Bear hide", count: [120,200]}),

            new TradeItem({item_name: "Hickory wood log", count: [120,200]}),
        ],
    }),
]

inventory_templates["Processed resource trader"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Iron ingot", count: [120,200]}),
            new TradeItem({item_name: "Steel ingot", count: [120,200]}),

            new TradeItem({item_name: "Raw Glass", count: [60,100]}),

            new TradeItem({item_name: "Processed wood", count: [120,200]}),
            new TradeItem({item_name: "Processed ash wood", count: [120,200]}),

            new TradeItem({item_name: "Processed wolf pelt", count: [120,200]}),
            new TradeItem({item_name: "Piece of boar leather", count: [120,200]}),
            new TradeItem({item_name: "Processed boar hide", count: [120,200]}),
            new TradeItem({item_name: "Piece of wolf leather", count: [120,200]}),
            new TradeItem({item_name: "Processed goat hide", count: [80,120]}),
            new TradeItem({item_name: "Piece of goat leather", count: [80,120]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "White iron ingot", count: [60,100]}),
            new TradeItem({item_name: "Black iron ingot", count: [60,100]}),

            new TradeItem({item_name: "Alchemical Wood", count: [60,100]}),
            new TradeItem({item_name: "Processed hickory wood", count: [60,100]}),

            new TradeItem({item_name: "Processed bear hide", count: [60,100]}),
            new TradeItem({item_name: "Piece of bear leather", count: [60,100]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.rank_1_adventurer,
        items: [
            new TradeItem({item_name: "White steel ingot", count: [40,70]}),
            new TradeItem({item_name: "Black steel ingot", count: [40,70]}),
        ],
    }),
]

inventory_templates["Alchemist"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Belmart leaf", count: [240,320]}),
            new TradeItem({item_name: "Golmoon leaf", count: [240,320]}),
            new TradeItem({item_name: "Oneberry", count: [240,320]}),

            new TradeItem({item_name: "Healing powder", count: [60,100]}),
            new TradeItem({item_name: "Oneberry juice", count: [60,100]}),
            new TradeItem({item_name: "Healing potion", count: [60,100]}),
            new TradeItem({item_name: "Healing balm", count: [60,100]}),
            new TradeItem({item_name: "Serum", count: [60,100]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "Silver thistle", count: [120,200]}),
            new TradeItem({item_name: "Potent healing powder", count: [40,80]}),
        ],
    }),
]

//the library of the Mages' guild (its librarian, data/npcs.js): grimoires by guild rank (items.js), and some reagents
inventory_templates["Mages' library"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Novice's grimoire", count: [1]}),
            new TradeItem({item_name: "Golmoon leaf", count: [20,40]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.mages_apprentice,
        items: [
            new TradeItem({item_name: "Grimoire of renewal", count: [1]}),
            new TradeItem({item_name: "Moonpetal", count: [2,4], chance: 0.5}),
            new TradeItem({item_name: "Silver ingot", count: [3,6]}), //for the settings of foci (M3)
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.mages_journeyman,
        items: [
            new TradeItem({item_name: "Grimoire of storms", count: [1]}),
            new TradeItem({item_name: "Grimoire of the hearth", count: [1]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.mages_adept,
        items: [
            new TradeItem({item_name: "Grimoire of the aegis", count: [1]}),
            new TradeItem({item_name: "Bestiary of the far wilds", count: [1]}), //docs/bestiary.md, B6
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.mages_magus,
        items: [
            new TradeItem({item_name: "Grimoire of fire", count: [1]}),
            new TradeItem({item_name: "Grimoire of mending flesh", count: [1]}),
        ],
    }),
]

//the antiquarian of the antique store (docs/bestiary.md, B6)
inventory_templates["Antiquarian"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Field guide to lesser beasts", count: [1]}),
            new TradeItem({item_name: "Wayfarer's atlas", count: [1]}),
        ],
    }),
    //waystone shards (docs/world.md, W3), for a soul the stones answer
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Waystone shard", count: [2,4]}),
        ],
        start_conditions: {regression: {soul_class: {at_least: "C"}}},
    }),
]

//the summer fair in the town square ("Summer fair" world event, data/world_events.js): rare herbs, gems and fine glass
inventory_templates["Summer fair"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Silver thistle", count: [5,10]}),
            new TradeItem({item_name: "Moonpetal", count: [3,6], chance: 0.8}),
            new TradeItem({item_name: "Sunpetal", count: [5,10]}),
            new TradeItem({item_name: "Glass bottle", count: [5,10]}),
            new TradeItem({item_name: "Healing potion", count: [5,10]}),

            new TradeItem({item_name: "Cloudy ruby", count: [1], chance: 0.5}),
            new TradeItem({item_name: "Cloudy emerald", count: [1], chance: 0.5}),
            new TradeItem({item_name: "Cloudy topaz", count: [1], chance: 0.5}),
            new TradeItem({item_name: "Cloudy sapphire", count: [1], chance: 0.5}),
        ],
    }),
]

//the old woman of the slums, for a week after the fever was contained ("Grateful slums" world event): remedies at cost
inventory_templates["Slums remedies"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Healing powder", count: [10,20]}),
            new TradeItem({item_name: "Oneberry juice", count: [10,20]}),
            new TradeItem({item_name: "Healing potion", count: [5,10]}),
            new TradeItem({item_name: "Healing balm", count: [5,10]}),
        ],
    }),
]

//the merchant caravan that stops in the village during the "Merchant caravan" world event (data/world_events.js): town gear, early
inventory_templates["Caravan"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Steel dagger", count: [1], quality: [100,140], chance: 0.6}),
            new TradeItem({item_name: "Steel sword", count: [1], quality: [100,140], chance: 0.6}),
            new TradeItem({item_name: "Steel spear", count: [1], quality: [100,140], chance: 0.6}),
            new TradeItem({item_name: "Steel battle hammer", count: [1], quality: [100,140], chance: 0.6}),
            new TradeItem({item_name: "Steel axe", count: [1], quality: [100,140], chance: 0.6}),

            new TradeItem({item_name: "Steel chainmail armor", count: [1], quality: [100,140], chance: 0.5}),
            new TradeItem({item_name: "Steel chainmail helmet", count: [1], quality: [100,140], chance: 0.5}),
            new TradeItem({item_name: "Steel chainmail pants", count: [1], quality: [100,140], chance: 0.5}),
            new TradeItem({item_name: "Steel shield", count: [1], quality: [100,140], chance: 0.5}),

            new TradeItem({item_name: "Atlas of markets", count: [1], chance: 1}),
        ],
    }),
]

inventory_templates["Weapon trader"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Steel dagger", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel sword", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel spear", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel battle hammer", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel axe", count: [1,3], quality: [100,140]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "Black iron dagger", count: [1,3], quality: [100,140], chance: 0.9}),
            new TradeItem({item_name: "White iron dagger", count: [1,3], quality: [100,140], chance: 0.3}),
            new TradeItem({item_name: "Black iron sword", count: [1,3], quality: [100,140], chance: 0.9}),
            new TradeItem({item_name: "White iron sword", count: [1,3], quality: [100,140], chance: 0.3}),
            new TradeItem({item_name: "Black iron spear", count: [1,3], quality: [100,140], chance: 0.9}),
            new TradeItem({item_name: "White iron spear", count: [1,3], quality: [100,140], chance: 0.3}),
            new TradeItem({item_name: "Black iron axe", count: [1,3], quality: [100,140], chance: 0.3}),
            new TradeItem({item_name: "White iron axe", count: [1,3], quality: [100,140], chance: 0.9}),
            new TradeItem({item_name: "Black iron battle hammer", count: [1,3], quality: [100,140], chance: 0.3}),
            new TradeItem({item_name: "White iron battle hammer", count: [1,3], quality: [100,140], chance: 0.9}),
        ],
    }),
    new TradeItemGroup({
        //stance manuals (items.js): the weapon's stance at skill 5 instead of 10
        start_conditions: item_conditions.rank_1_adventurer,
        items: [
            new TradeItem({item_name: "Manual of the riposte", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Manual of the long reach", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Manual of the cleave", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Manual of the shattering blow", count: [1], chance: 0.6}),
            new TradeItem({item_name: "Manual of the flurry", count: [1], chance: 0.6}),
        ],
    }),
]

inventory_templates["Armor trader"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Steel chainmail armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel chainmail helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel chainmail pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "Steel plate armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel plate helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Steel plate pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "Steel shield", count: [1,3], quality: [100,140]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "Black iron chainmail armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Black iron chainmail helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Black iron chainmail pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "White iron plate armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "White iron plate helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "White iron plate pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "Black iron shield", count: [1,3], quality: [100,140]}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.rank_1_adventurer,
        items: [
            new TradeItem({item_name: "Black chainmail armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Black chainmail helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "Black chainmail pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "White plate armor", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "White plate helmet", count: [1,3], quality: [100,140]}),
            new TradeItem({item_name: "White plate pants", count: [1,3], quality: [100,140]}),

            new TradeItem({item_name: "Black shield", count: [1,3], quality: [100,140]}),
        ],
    }),
]

inventory_templates["Blacksmith"] = 
[
    new TradeItemGroup({
        items: [
            new TradeItem({item_name: "Short steel blade", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Long steel blade", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel hammer head", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel axe head", count: [1, 3], quality: [110, 150], chance: 0.7}),


            new TradeItem({item_name: "Steel chainmail vest", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel chainmail helmet armor", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel chainmail greaves", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel chainmail glove armor", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel chainmail shoe armor", count: [1, 3], quality: [110, 150], chance: 0.7}),

            new TradeItem({item_name: "Steel plate vest", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel plate helmet armor", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel plate greaves", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel plate glove armor", count: [1, 3], quality: [110, 150], chance: 0.7}),
            new TradeItem({item_name: "Steel plate shoe armor", count: [1, 3], quality: [110, 150], chance: 0.7}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.registered_adventurer,
        items: [
            new TradeItem({item_name: "Short black iron blade", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Long black iron blade", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron hammer head", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron axe head", count: [1, 3], quality: [110, 150], chance: 0.5}),

            new TradeItem({item_name: "Black iron chainmail vest", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black iron chainmail helmet armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black iron chainmail greaves", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black iron chainmail glove armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black iron chainmail shoe armor", count: [1, 3], quality: [110, 150], chance: 0.5}),

            new TradeItem({item_name: "White iron plate vest", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron plate helmet armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron plate greaves", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron plate glove armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White iron plate shoe armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
        ],
    }),
    new TradeItemGroup({
        start_conditions: item_conditions.rank_1_adventurer,
        items: [
            new TradeItem({item_name: "Short black blade", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Long black blade", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White hammer head", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White axe head", count: [1, 3], quality: [110, 150], chance: 0.5}),

            new TradeItem({item_name: "Black chainmail vest", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black chainmail helmet armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black chainmail greaves", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black chainmail glove armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "Black chainmail shoe armor", count: [1, 3], quality: [110, 150], chance: 0.5}),

            new TradeItem({item_name: "White plate vest", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White plate helmet armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White plate greaves", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White plate glove armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
            new TradeItem({item_name: "White plate shoe armor", count: [1, 3], quality: [110, 150], chance: 0.5}),
        ],
    }),
]

//the stocks of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "inventory_templates", registry: inventory_templates, parts: {inventory_templates, TradeItem, TradeItemGroup}});

export default inventory_templates;