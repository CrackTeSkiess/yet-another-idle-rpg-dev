"use strict";

/*
    the Kingsway (docs/world.md, W5): the old royal road from the town to Brinemouth, classes E to D

    Town outskirts → Toll bridge (a toll, waived for those the town knows: Town reputation 300) → Crossroads inn (the hub: a rented bed,
    a pedlar, the innkeeper's rumours) → Brinemouth; the Warden's fort, a short walk off the inn, has the road warden's bounties and a
    board of the Adventurers' guild

    zones: Highwaymen's copse (E), Old quarry (E–D), Barrowfield (D), Reedmere ford (D) and the Burned farmstead (D), which only stands
    after the raiders burned the road ("Raiders on the road" ended "burned"); the story fight with the highwayman captain opens with 3
    clears of the copse, or at once for a hero who remembers beating him

    the event "Raiders on the road" (10/05/999 18:00, 12 h): if the copse was cleared before it ends, the road holds; otherwise it burns
    the creatures are in data/bestiary/kingsway.js; the texts are in the "kingsway" section of locales/english.js
*/

const region = {
    id: "Kingsway",
    name: "region kingsway name",
    description: "region kingsway desc",
    classes: {from: "E", to: "D"},
    hub: "Crossroads inn",
    first_visit_souls: true,
    charted_memory: "Charted Kingsway",
    charted_achievement: "Roadwise",
    achievements: ["Roadwise", "Captain's end", "Warden of the Kingsway"],
};

const reputation_tiers = {
    Kingsway: [
        {
            message: "Travellers on the Kingsway nod at you, and the innkeeper keeps a few healing powders aside for you",
            rewards: {items: [{item: "Healing powder", count: 5}]},
        },
        {
            message: "The road warden counts you among the people who keep the Kingsway safe, and gives you a shard of an old waystone the patrols found",
            rewards: {items: [{item: "Waystone shard", count: 1}]},
        },
        {
            message: "Carters along the Kingsway tell tales of you around their fires",
            rewards: {items: [{item: "Potent healing powder", count: 3}]},
        },
        {
            message: "Nobody on the Kingsway would dare rob a traveller in your name",
            rewards: {achievements: ["Warden of the Kingsway"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js, market_region_mapping; made symmetrical there)
const market_neighbours = {
    "Kingsway": ["Town"],
};

const market_demand = {
    //travellers buy food and tools at the crossroads, and the carters bring furs from the town to sell
    "Kingsway": [
        {tags: ["food"], multiplier: 1.2},
        {tags: ["tool"], multiplier: 1.15},
        {material_types: ["pelt", "processed pelt"], multiplier: 0.85},
    ],
};

function memories({memories, Memory}) {
    memories["Charted Kingsway"] = new Memory({
        //every discovery of the Kingsway charted (data/regions.js, charted_memory)
        name: "memory charted kingsway name",
        description: "memory charted kingsway desc",
    });
    memories["Raiders on the road"] = new Memory({
        name: "memory raiders on the road name",
        description: "memory raiders on the road desc",
    });
    memories["The highwayman captain"] = new Memory({
        //from beating the captain; in a later life, the road warden takes the hero to him at once ("captain remember")
        name: "memory highwayman captain name",
        description: "memory highwayman captain desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Roadwise"] = new Achievement({
        //every discovery of the Kingsway charted (data/regions.js, charted_achievement)
        name: "achievement roadwise name",
        description: "achievement roadwise desc",
        title: "achievement roadwise title",
        bonuses: {
            xp_multipliers: {
                Wanderlust: 1.1,
            }
        }
    });
    achievements["Captain's end"] = new Achievement({
        name: "achievement captains end name",
        description: "achievement captains end desc",
        title: "achievement captains end title",
        bonuses: {
            xp_multipliers: {
                Combat: 1.05,
            }
        }
    });
    achievements["Warden of the Kingsway"] = new Achievement({
        //Kingsway reputation 1000 (reputation_tiers above)
        name: "achievement warden of the kingsway name",
        description: "achievement warden of the kingsway desc",
        title: "achievement warden of the kingsway title",
        bonuses: {
            xp_multipliers: {
                Haggling: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem}) {
    item_templates["Highwayman's mask"] = new OtherItem({
        name: "Highwayman's mask",
        description: "A mask of black cloth with two eye holes, worn thin by a long career on the road. Some collectors in the town pay for those",
        value: 400,
    });
    item_templates["Gravelback scale"] = new OtherItem({
        name: "Gravelback scale",
        description: "A heavy scale, grey and pitted like the quarry's stone. Stonecutters grind them into a powder that polishes marble",
        value: 60,
    });
    item_templates["Barrow trinket"] = new OtherItem({
        name: "Barrow trinket",
        description: "A green-crusted brooch from an old grave. Whoever wore it was buried with honour, long before the road was built",
        value: 150,
    });
    item_templates["Captain's spyglass"] = new OtherItem({
        //from the highwayman captain, once per life
        name: "Captain's spyglass",
        description: "A brass spyglass with a cracked lens, which the captain used to pick his marks from the copse. It still shows the road well enough",
        value: 3000,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["crossroads innkeeper"] = new DialogueComponent({
        //the keeper of the Crossroads inn: the road's news, the copse and the ford, and rumours of Brinemouth
        name: "crossroads innkeeper",
        description: "crossroads innkeeper description",
        textlines: {
            "hello": new Textline({
                name: "crossroads innkeeper hello",
                text: "crossroads innkeeper hello answ",
                rewards: {
                    textlines: [{dialogue: "crossroads innkeeper", lines: ["road", "rumours", "ford"]}],
                },
                locks_lines: ["hello"],
            }),
            "road": new Textline({
                name: "crossroads innkeeper road",
                text: "crossroads innkeeper road answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Highwaymen's copse"}],
                    textlines: [{dialogue: "crossroads innkeeper", lines: ["raiders"]}],
                },
                locks_lines: ["road"],
            }),
            "raiders": new Textline({
                name: "crossroads innkeeper raiders",
                text: "crossroads innkeeper raiders answ",
                is_unlocked: false,
                locks_lines: ["raiders"],
            }),
            "ford": new Textline({
                name: "crossroads innkeeper ford",
                text: "crossroads innkeeper ford answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Reedmere ford"}],
                },
                locks_lines: ["ford"],
            }),
            "rumours": new Textline({
                name: "crossroads innkeeper rumours",
                text: "crossroads innkeeper rumours answ",
                is_unlocked: false,
                rewards: {
                    rumours: ["Brinemouth"],
                },
                locks_lines: ["rumours"],
            }),
            "held": new Textline({
                //the raiders were turned back ("Raiders on the road" ended "held")
                name: "crossroads innkeeper held",
                text: "crossroads innkeeper held answ",
                display_conditions: {world_events: {outcomes: {"Raiders on the road": "held"}}},
                rewards: {
                    items: [{item: "Fried pork", count: 5}],
                },
                locks_lines: ["held"],
            }),
        },
    });

    dialogues["toll keeper"] = new DialogueComponent({
        //the keeper of the toll bridge: the toll, and the old quarry upstream
        name: "toll keeper",
        description: "toll keeper description",
        textlines: {
            "hello": new Textline({
                name: "toll keeper hello",
                text: "toll keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "toll keeper", lines: ["quarry"]}],
                },
                locks_lines: ["hello"],
            }),
            "quarry": new Textline({
                name: "toll keeper quarry",
                text: "toll keeper quarry answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Old quarry"}],
                },
                locks_lines: ["quarry"],
            }),
        },
    });

    dialogues["road warden"] = new DialogueComponent({
        //the warden of the Warden's fort: bounties on the road, the barrows, and the highwayman captain
        name: "road warden",
        description: "road warden description",
        textlines: {
            "hello": new Textline({
                name: "road warden hello",
                text: "road warden hello answ",
                rewards: {
                    textlines: [{dialogue: "road warden", lines: ["bounties", "barrows", "captain"]}],
                },
                locks_lines: ["hello"],
            }),
            "bounties": new Textline({
                name: "road warden bounties",
                text: "road warden bounties answ",
                is_unlocked: false,
                rewards: {
                    flags: ["is_warden_bounties_unlocked"],
                },
                locks_lines: ["bounties"],
            }),
            "barrows": new Textline({
                name: "road warden barrows",
                text: "road warden barrows answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Barrowfield"}],
                },
                locks_lines: ["barrows"],
            }),
            "captain": new Textline({
                name: "road warden captain",
                text: "road warden captain answ",
                is_unlocked: false,
                locks_lines: ["captain"],
            }),
            "captain remember": new Textline({
                //a later life (memory "The highwayman captain"): the hero knows where the captain hides, so no need to clear the copse first
                name: "road warden captain remember",
                text: "road warden captain remember answ",
                display_conditions: {regression: {memories: {all: ["The highwayman captain"]}}},
                rewards: {
                    locations: [{location: "Fight the highwayman captain"}],
                },
                locks_lines: ["captain remember", "captain"],
            }),
            "old map": new Textline({
                //found by exploring the fort (the discovery "The warden's old map")
                name: "road warden old map",
                text: "road warden old map answ",
                is_unlocked: false,
                rewards: {
                    items: [{item: "Waystone shard", count: 1}],
                    skill_xp: {Exploration: 400},
                },
                locks_lines: ["old map"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Kingsway pedlar"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Fresh bread", count: [3, 8]}),
                new TradeItem({item_name: "Apple", count: [5, 12]}),
                new TradeItem({item_name: "Fried pork", count: [2, 5], chance: 0.8}),
                new TradeItem({item_name: "Cider", count: [2, 5], chance: 0.6}),
                new TradeItem({item_name: "Healing powder", count: [2, 5]}),
                new TradeItem({item_name: "Healing potion", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Antidote", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Iron pickaxe", count: [1], quality: [80, 110], chance: 0.6}),
                new TradeItem({item_name: "Iron chopping axe", count: [1], quality: [80, 110], chance: 0.6}),
                new TradeItem({item_name: "Iron sickle", count: [1], quality: [80, 110], chance: 0.6}),
                new TradeItem({item_name: "Wooden fishing pole", count: [1], quality: [80, 110], chance: 0.5}),
                new TradeItem({item_name: "Waystone shard", count: [1], chance: 0.1}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["kingsway pedlar"] = new TraderComponent({
        inventory_template: "Kingsway pedlar",
        is_unlocked: true,
        trade_text: "Look at the pedlar's wares",
        profit_margin: 2.5,
    });
}

const npcs = [
    {id: "crossroadsInnkeeper", name: "innkeeper", dialogue: "crossroads innkeeper"},
    {id: "kingswayPedlar", name: "pedlar", trader: "kingsway pedlar"},
    {id: "tollKeeper", name: "toll keeper", dialogue: "toll keeper"},
    {id: "roadWarden", name: "road warden", dialogue: "road warden"},
];

const toll = {
    travel_cost: 500,
    travel_cost_waived: {reputation: {Town: 300}},
};

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationGatheringActivity}) {
    locations["Toll bridge"] = new SafeLocation({
        connected_locations: [{location: locations["Town outskirts"], custom_text: "Walk back to the [Town outskirts]", travel_time: 480}],
        description: "An old bridge of grey stone, three arches wide, over a slow river. A toll house squats at the town's end of it, "
                    + "with a pole across the road and a keeper who has seen every trick there is to cross without paying",
        name: "Toll bridge",
        region: "Kingsway",
        is_unlocked: true,
        npcs: ["tollKeeper"],
        getBackgroundNoises: function() {
            return ["*The river slides under the arches*", "*A cart rumbles over the bridge, and the keeper counts the coins twice*", "*A heron takes off from below the bridge*"];
        },
    });
    locations["Town outskirts"].connected_locations.push({location: locations["Toll bridge"], custom_text: "Take the [Kingsway] to the toll bridge", travel_time: 480, azimuth: 80});

    locations["Crossroads inn"] = new SafeLocation({
        connected_locations: [{location: locations["Toll bridge"], custom_text: "Go back over the [Toll bridge]", travel_time: 600, ...toll}],
        description: "A long, low inn of timber and stone where the Kingsway meets the drovers' roads. Carters, pilgrims and soldiers crowd "
                    + "its common room, and a pedlar sells what travellers forgot to bring",
        name: "Crossroads inn",
        region: "Kingsway",
        market_region: "Kingsway",
        is_unlocked: true,
        npcs: ["crossroadsInnkeeper", "kingswayPedlar"],
        housing: new LocationHousing({
            sleeping_xp_per_tick: 3,
            text_to_sleep: "sleep text inn",
            rent: {price: 400, nights: 3},
        }),
        getBackgroundNoises: function() {
            return ["*Someone in the common room is singing badly, and loudly*", "*A coach rolls into the yard, its horses steaming*", "*The innkeeper shouts for more ale*", "*Two carters argue about the price of salt in Brinemouth*"];
        },
        temperature_range_modifier: 0.6,
        is_under_roof: true,
    });
    locations["Toll bridge"].connected_locations.push({location: locations["Crossroads inn"], custom_text: "Pay the toll and follow the road to the [Crossroads inn]", travel_time: 600, ...toll});

    locations["Warden's fort"] = new SafeLocation({
        connected_locations: [{location: locations["Crossroads inn"], custom_text: "Walk back down to the [Crossroads inn]", travel_time: 120}],
        description: "A square fort of logs and earth on a hill above the crossroads, where a handful of wardens keep watch on the road. "
                    + "A board by the gate is covered in notices of bounties, and the guild of adventurers has pinned its own beside them",
        name: "Warden's fort",
        region: "Kingsway",
        is_unlocked: true,
        npcs: ["roadWarden"],
        getBackgroundNoises: function() {
            return ["*A warden on the palisade calls out the hour*", "*Horses stamp in the stable*", "*Someone is sharpening a spear*"];
        },
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Warden's fort"], custom_text: "Climb up to the [Warden's fort]", travel_time: 120, azimuth: 30});

    locations["Highwaymen's copse"] = new CombatZone({
        description: "A thicket of hazel and thorn right by the road, where the robbers of the Kingsway wait for travellers who look worth it",
        enemies_list: [{enemy: "Footpad", weight: 2}, "Masked highwayman", {enemy: "Highway bandit", weight: 0.6}],
        types: [{type: "open", stage: 1, xp_gain: 2}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Highwaymen's copse",
        leave_text: "Get back on the road",
        parent_location: locations["Crossroads inn"],
        first_reward: {
            xp: 600,
            reputation: {Kingsway: 20},
        },
        repeatable_reward: {
            xp: 300,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the highwayman captain"}],
                textlines: [{dialogue: "road warden", lines: ["captain"]}],
            },
        ],
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Highwaymen's copse"], custom_text: "Go into the [Highwaymen's copse]", travel_time: 60, azimuth: -40});

    locations["Fight the highwayman captain"] = new ChallengeZone({
        description: "The captain of the highwaymen has come out of the copse with two of his best, and he's not asking for your purse",
        enemy_groups_list: [{enemies: ["Highwayman captain", "Masked highwayman", "Footpad"]}],
        is_enemy_groups_list_random: false,
        enemy_count: 1,
        types: [{type: "open", stage: 1, xp_gain: 3}],
        is_unlocked: false,
        name: "Fight the highwayman captain",
        leave_text: "Run back to the inn",
        parent_location: locations["Crossroads inn"],
        first_reward: {
            xp: 3000,
            reputation: {Kingsway: 50},
        },
        repeatable_reward: {
            items: ["Captain's spyglass"],
            achievements: ["Captain's end"],
            memories: ["The highwayman captain"],
        },
        unlock_text: "The copse is quiet. Too quiet: the captain of the highwaymen must be about to come out himself",
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Fight the highwayman captain"], custom_text: "Face the [highwayman captain]", travel_time: 60});

    locations["Old quarry"] = new CombatZone({
        description: "A quarry upstream of the bridge, abandoned since the lizards that bask on its warm stone started to eat the stonecutters' mules",
        enemies_list: [{enemy: "Gravelback lizard", weight: 2}, "Badger", {enemy: "Mountain lynx", weight: 0.5}],
        types: [{type: "rough", stage: 1, xp_gain: 2}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Old quarry",
        leave_text: "Climb back down to the bridge",
        parent_location: locations["Toll bridge"],
        first_reward: {
            xp: 800,
            activities: [{location: "Toll bridge", activity: "quarrying"}],
        },
        repeatable_reward: {
            xp: 400,
            activities: [{location: "Toll bridge", activity: "quarrying"}],
        },
    });
    locations["Toll bridge"].connected_locations.push({location: locations["Old quarry"], custom_text: "Follow the river up to the [Old quarry]", travel_time: 90, azimuth: 120});

    locations["Barrowfield"] = new CombatZone({
        description: "A field of grassy mounds behind the fort, older than the road. At dusk the mounds open, and the dead inside them walk",
        enemies_list: [
            {enemy: "Mound walker", weight: 2},
            {enemy: "Cairn shade", weight: 0.4},
            {enemy: "Cairn shade", weight: 1.2, conditions: {hours: {from: 20, to: 4}}},
        ],
        types: [{type: "open", stage: 1, xp_gain: 3}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Barrowfield",
        leave_text: "Walk back to the fort",
        parent_location: locations["Warden's fort"],
        first_reward: {
            xp: 1500,
            reputation: {Kingsway: 20},
        },
        repeatable_reward: {
            xp: 700,
        },
    });
    locations["Warden's fort"].connected_locations.push({location: locations["Barrowfield"], custom_text: "Go out to the [Barrowfield]", travel_time: 120, azimuth: 60});

    locations["Reedmere ford"] = new CombatZone({
        description: "A wide ford through reeds and black water, where the drovers' road crosses the mere. Big pike lie in wait in the channels",
        enemies_list: [{enemy: "Reedmere pike", weight: 2}, {enemy: "Giant leech", weight: 0.8}],
        types: [{type: "wet", stage: 1, xp_gain: 3}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Reedmere ford",
        leave_text: "Wade back to the road",
        parent_location: locations["Crossroads inn"],
        first_reward: {
            xp: 1200,
            activities: [{location: "Crossroads inn", activity: "fishing"}],
        },
        repeatable_reward: {
            xp: 600,
            activities: [{location: "Crossroads inn", activity: "fishing"}],
        },
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Reedmere ford"], custom_text: "Take the drovers' road to the [Reedmere ford]", travel_time: 150, azimuth: -120});

    locations["Burned farmstead"] = new CombatZone({
        //only after the raiders burned the road ("Raiders on the road" ended "burned", data/world_events.js)
        description: "What's left of a farm by the road: black beams, a collapsed barn, and the raiders who burned it, camping in the ashes",
        enemies_list: [{enemy: "Road raider", weight: 2}, {enemy: "Masked highwayman", weight: 0.6}],
        types: [{type: "open", stage: 1, xp_gain: 3}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        start_conditions: {world_events: {outcomes: {"Raiders on the road": "burned"}}},
        name: "Burned farmstead",
        leave_text: "Leave the ashes behind",
        parent_location: locations["Crossroads inn"],
        first_reward: {
            xp: 2000,
            reputation: {Kingsway: 30},
        },
        repeatable_reward: {
            xp: 1000,
        },
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Burned farmstead"], custom_text: "Go to the [Burned farmstead]", travel_time: 90, azimuth: 150});

    locations["Toll bridge"].activities = {
        "quarrying": new LocationGatheringActivity({
            //opened by the first clear of the Old quarry, or found by exploring the bridge ("The old quarry face")
            activity_name: "mining",
            starting_text: "Cut stone in the old quarry",
            skill_xp_per_tick: 3,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Iron ore", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.8]},
                    {name: "Coal", ammount: [[1, 2], [1, 3]], chance: [0.2, 0.6]},
                ],
                time_period: [60, 20],
                skill_required: [10, 25],
            },
            require_tool: true,
            unlock_text: "With the lizards gone, the old stonecutters' face is free to work again",
        }),
    };

    locations["Crossroads inn"].activities = {
        "fishing": new LocationGatheringActivity({
            activity_name: "fishing",
            starting_text: "Fish the channels of the Reedmere",
            skill_xp_per_tick: 3,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Minnow", ammount: [[1, 2], [2, 4]], chance: [0.3, 0.9]},
                    {name: "Pike", chance: [0.05, 0.3]},
                ],
                time_period: [90, 30],
                skill_required: [10, 25],
            },
            require_tool: true,
            unlock_text: "With the pike thinned out, the channels of the ford are safe to fish",
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["Raiders on the road"] = new WorldEvent({
        //raiders come down on the Kingsway; with the copse cleared before it ends, they find no scouts and the road holds
        name: "world event raiders on the road name",
        description: "world event raiders on the road desc",
        notice_text: "world event raiders on the road notice",
        witness_text: "world event raiders on the road witness",
        start: {year: 999, month: 5, day: 10, hour: 18, minute: 0},
        duration: 720,
        location_id: "Crossroads inn",
        memory: "Raiders on the road",
        noticed_from: "location",
        outcomes: [
            {
                id: "held",
                name: "world event raiders on the road outcome held",
                text: "world event raiders on the road outcome held text",
                conditions: {location_clears: {"Highwaymen's copse": {at_least: 1}}},
                rewards: {reputation: {Kingsway: 50}},
            },
            {
                id: "burned",
                name: "world event raiders on the road outcome burned",
                text: "world event raiders on the road outcome burned text",
                //hired workers (docs/workers.md, H4): the raiders carry off a third of what the hero's workers piled up along the road
                rewards: {stockpile_raid: {region: "Kingsway", share: 1 / 3}},
            },
        ],
    });
}

function exploration({add_site}) {
    add_site("Crossroads inn", [
        {id: "kingsway milestone", name: "The king's milestone", kind: "lore", effort: 90,
         text: "Behind the stables, a milestone half sunk in nettles: \"Brinemouth, thirty leagues. By order of the king\". "
             + "No one at the inn remembers which king"},
        {id: "kingsway strongbox", name: "A robbers' strongbox", kind: "item", effort: 300,
         conditions: {location_clears: {"Highwaymen's copse": {at_least: 1}}}, conditions_text: "the robbers of the copse watch whoever pokes around",
         target: [{item: "Stolen goods", count: 3}],
         text: "Under a flat stone in a ditch, an iron box the highwaymen buried and never came back for",
         rewards: {money: 1500}},
    ]);
    add_site("Toll bridge", [
        {id: "toll bridge arch", name: "Under the middle arch", kind: "item", effort: 200,
         conditions: {skills: {Swimming: 10}}, conditions_text: "the river runs deep under the arches (Swimming 10)",
         target: [{item: "Cloudy topaz", count: 1}],
         text: "A niche in the stonework of the middle arch, just above the water, where a smuggler left a purse and a gem",
         rewards: {money: 800}},
        {id: "toll bridge quarry face", name: "The old quarry face", kind: "resource", effort: 360, target: "quarrying",
         text: "Upstream, a path the stonecutters used leads round the lizards' ledges to a face of good stone"},
    ]);
    add_site("Warden's fort", [
        {id: "warden's old map", name: "The warden's old map", kind: "textline", effort: 240,
         target: {dialogue: "road warden", lines: ["old map"]},
         text: "In the fort's store room, a map of the road drawn by the first wardens, with marks nobody can explain. The warden would like to see it"},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the road warden's bounties: no guild, for anyone the warden has told about them
        id: "Warden's bounties",
        name: "board warden",
        location_id: "Warden's fort",
        region: "Kingsway",
        refresh: "weekly",
        offer_count: 3,
        conditions: {flags: ["is_warden_bounties_unlocked"]},
    }));
    const bounty = data => add_template({reputation: {Kingsway: 5}, ...data, board: "Warden's bounties"});
    bounty({id: "warden footpads", kind: "kill", target: {enemies: ["Footpad", "Masked highwayman"]}, count: [10, 20], per_unit: {money: 60}});
    bounty({id: "warden lizards", kind: "kill", target: {enemies: ["Gravelback lizard"]}, count: [8, 15], per_unit: {money: 90}});
    bounty({id: "warden barrows", kind: "kill", target: {enemies: ["Mound walker", "Cairn shade"]}, count: [8, 15], per_unit: {money: 150}});
    bounty({id: "warden pike", kind: "kill", target: {enemies: ["Reedmere pike"]}, count: [8, 15], per_unit: {money: 100}});
    bounty({id: "warden raiders", kind: "kill", target: {enemies: ["Road raider"]}, count: [6, 12], per_unit: {money: 250},
            conditions: {world_events: {outcomes: {"Raiders on the road": "burned"}}}});
    bounty({id: "warden survey", kind: "survey", target: {region: "Kingsway"}, count: [2, 4], per_unit: {money: 300}});

    add_board(new ContractBoard({
        //the guild's notices at the fort (docs/world.md, W5)
        id: "Adventurers' guild (Kingsway)",
        name: "board guild kingsway",
        location_id: "Warden's fort",
        guild_id: "Adventurer",
        region: "Kingsway",
        refresh: "weekly",
        offer_count: 2,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {Kingsway: 5}, ...data, board: "Adventurers' guild (Kingsway)"});
    guild({id: "guild kingsway footpads", rank: 1, kind: "kill", target: {enemies: ["Footpad", "Masked highwayman"]}, count: [10, 20], per_unit: {money: 50, guild_xp: 12}});
    guild({id: "guild kingsway lizard scales", rank: 1, kind: "deliver", target: {item: "Gravelback scale"}, count: [5, 10], per_unit: {money: 60, guild_xp: 15}});
    guild({id: "guild kingsway barrows", rank: 2, kind: "kill", target: {enemies: ["Mound walker", "Cairn shade"]}, count: [8, 15], per_unit: {money: 120, guild_xp: 40}});
    guild({id: "guild kingsway pike", rank: 2, kind: "kill", target: {enemies: ["Reedmere pike"]}, count: [8, 15], per_unit: {money: 90, guild_xp: 35}});
    guild({id: "guild kingsway trinkets", rank: 3, kind: "deliver", target: {item: "Barrow trinket"}, count: [3, 6], per_unit: {money: 200, guild_xp: 120}});
    guild({id: "guild bounty highwayman", rank: 2, kind: "kill", target: {enemies: ["Masked highwayman"]}, count: [3, 5], per_unit: {money: 200, guild_xp: 60}, weight: 0.3});
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the innkeeper of the crossroads knows who wants work along the road: miners for the hills and fishers for the meres; natives of the region, faster there and heedless of its hazards
    worker_names["Kingsway"] = {
        names: ["Aldo", "Brisa", "Cade", "Dunstan", "Elva", "Fitch", "Gwen", "Harlan", "Isolde", "Jasper", "Kenna", "Linus"],
        family_names: ["Waymark", "Hedger", "Milestone", "Carter", "Ferris", "Toller"],
    };
    worker_halls["Crossroads hands"] = new WorkerHall({
        id: "Crossroads hands",
        npc: "crossroadsInnkeeper",
        location: "Crossroads inn",
        region: "Kingsway",
        grades: {from: "E", to: "D"},
        skills: ["Mining", "Fishing"],
        natives: true,
        reputation_region: "Kingsway",
    });
}

export default {
    id: "Kingsway",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, dialogues, inventory_templates, traders, npcs,
    locations, world_events, exploration, contracts,
    worker_halls: add_worker_halls,
};
