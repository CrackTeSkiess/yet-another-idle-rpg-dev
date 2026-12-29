"use strict";

/*
    Gullhaven (docs/world.md, W6): a fishing hamlet beyond the Saltmarsh coast, classes F to E, and one of the other cradles

    a hero from the village reaches it by the coast, a day past Brinemouth's lighthouse; the net-mender who lives there gives them
    the memory "Gullhaven" (data/origins.js), and from then on a life that starts on the very first day can begin on its beach instead
    of in the village. The hero born there is found washed up by the net-mender, who gives them a gutting knife and the loft over her
    hut; the way to the village is long (the coast, Brinemouth, the Kingsway and the town), and the origin opens the Forest road at its
    end, which in the village the elder would have opened

    four small zones (the crab beach, the gull rocks, the wreckers' cellar and, across the sandbar at low tide, the seal skerry), a
    watch to keep for a few coppers, fishing, and three small tasks for the hamlet: the crabs, the wreckers and the seals
    the creatures are in data/bestiary/gullhaven.js; the texts are in the "gullhaven" section of locales/english.js
*/

const region = {
    id: "Gullhaven",
    name: "region gullhaven name",
    description: "region gullhaven desc",
    classes: {from: "F", to: "E"},
    hub: "Gullhaven",
    first_visit_souls: true,
    achievements: ["Child of the tide"],
};

//another cradle (data/origins.js): chosen in the limbo once the net-mender gave the memory
const origin = {
    id: "Gullhaven",
    name: "origin gullhaven name",
    description: "origin gullhaven desc",
    location: "Gullhaven",
    memory: "Gullhaven",
    //the road to the village: everything on it is open in a fresh world, except the Forest road, which the elder opens in the village
    rewards: {
        locations: [{location: "Forest road"}],
    },
    wake_text: "origin gullhaven wake",
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Gullhaven": ["Brinemouth"],
};

const market_demand = {
    //a hamlet that lives on fish: it pays little for fish, and the salt and spice the smack brings are cheap there
    "Gullhaven": [
        {material_types: ["small fish", "medium fish", "large fish"], multiplier: 0.8},
        {tags: ["sea goods"], multiplier: 0.85},
    ],
};

function memories({memories, Memory}) {
    memories["Gullhaven"] = new Memory({
        //the cradle (data/origins.js): from the net-mender's first words, in any life
        name: "memory gullhaven name",
        description: "memory gullhaven desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Child of the tide"] = new Achievement({
        //begin a life in Gullhaven (the net-mender's "washed up")
        name: "achievement child of the tide name",
        description: "achievement child of the tide desc",
        title: "achievement child of the tide title",
        bonuses: {
            xp_multipliers: {
                Fishing: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem}) {
    item_templates["Sea glass"] = new OtherItem({
        name: "Sea glass",
        description: "A pebble of green glass, rubbed smooth and cloudy by the sand. Children in the hamlet trade them like coins",
        value: 15,
    });
    item_templates["Fox pelt"] = new OtherItem({
        name: "Fox pelt",
        description: "The red pelt of a cliff fox, with a white chest. Furriers inland make collars of them",
        value: 40,
    });
    item_templates["Seal pelt"] = new OtherItem({
        name: "Seal pelt",
        description: "A thick grey pelt that keeps out the water. Fishermen line their boots and hoods with it",
        value: 80,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["net-mender"] = new DialogueComponent({
        //the one who takes the hero in: finds the hero born here washed up on the beach (data/origins.js), or meets a traveller;
        //either way, the hero remembers the hamlet from then on (memory "Gullhaven")
        name: "net-mender",
        description: "net-mender description",
        textlines: {
            "washed up": new Textline({
                //the hourglass intro of a life born here
                name: "net-mender washed up",
                text: "net-mender washed up answ",
                display_conditions: {regression: {origin: {yes: "Gullhaven"}}},
                rewards: {
                    items: [{item: "Cheap iron dagger", quality: 50}],
                    locations: [{location: "Net loft"}],
                    textlines: [{dialogue: "net-mender", lines: ["crabs", "hamlet"]}],
                    achievements: ["Child of the tide"],
                    memories: ["Gullhaven"],
                },
                locks_lines: ["washed up", "hello"],
            }),
            "hello": new Textline({
                name: "net-mender hello",
                text: "net-mender hello answ",
                display_conditions: {regression: {origin: {not: "Gullhaven"}}},
                rewards: {
                    textlines: [{dialogue: "net-mender", lines: ["crabs", "hamlet", "loft"]}],
                    memories: ["Gullhaven"],
                },
                locks_lines: ["hello", "washed up"],
            }),
            "hamlet": new Textline({
                name: "net-mender hamlet",
                text: "net-mender hamlet answ",
                is_unlocked: false,
                rewards: {
                    rumours: ["Saltmarsh coast", "Brinemouth"],
                },
                locks_lines: ["hamlet"],
            }),
            "loft": new Textline({
                //a traveller can sleep in the loft too, for a small price
                name: "net-mender loft",
                text: "net-mender loft answ",
                is_unlocked: false,
                display_conditions: {money: 200},
                start_conditions: {money: {number: 200, remove: true}},
                rewards: {
                    locations: [{location: "Net loft"}],
                },
                locks_lines: ["loft"],
            }),
            "crabs": new Textline({
                name: "net-mender crabs",
                text: "net-mender crabs answ",
                is_unlocked: false,
                locks_lines: ["crabs"],
            }),
            "crabs done": new Textline({
                //the first clear of the Crab beach
                name: "net-mender crabs done",
                text: "net-mender crabs done answ",
                is_unlocked: false,
                rewards: {
                    items: [{item: "Wooden fishing pole", quality: 60}, {item: "Fish skewer", count: 5}],
                },
                locks_lines: ["crabs done"],
            }),
        },
    });

    dialogues["old lookout"] = new DialogueComponent({
        //the hamlet's watch: the wreckers in the cellar under the cliff
        name: "old lookout",
        description: "old lookout description",
        textlines: {
            "hello": new Textline({
                name: "old lookout hello",
                text: "old lookout hello answ",
                rewards: {
                    activities: [{location: "Gullhaven", activity: "keeping watch"}],
                    textlines: [{dialogue: "old lookout", lines: ["lights"]}],
                },
                locks_lines: ["hello"],
            }),
            "lights": new Textline({
                name: "old lookout lights",
                text: "old lookout lights answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Wreckers' cellar"}],
                },
                locks_lines: ["lights"],
            }),
            "lights done": new Textline({
                //the first clear of the Wreckers' cellar
                name: "old lookout lights done",
                text: "old lookout lights done answ",
                is_unlocked: false,
                rewards: {
                    money: 600,
                    items: [{item: "Cheap iron spear", quality: 70}],
                },
                locks_lines: ["lights done"],
            }),
        },
    });

    dialogues["gullhaven fishwife"] = new DialogueComponent({
        name: "gullhaven fishwife",
        description: "gullhaven fishwife description",
        textlines: {
            "hello": new Textline({
                name: "gullhaven fishwife hello",
                text: "gullhaven fishwife hello answ",
                rewards: {
                    textlines: [{dialogue: "gullhaven fishwife", lines: ["seals"]}],
                },
                locks_lines: ["hello"],
            }),
            "seals": new Textline({
                name: "gullhaven fishwife seals",
                text: "gullhaven fishwife seals answ",
                is_unlocked: false,
                locks_lines: ["seals"],
            }),
            "seals done": new Textline({
                //the first clear of the Seal skerry
                name: "gullhaven fishwife seals done",
                text: "gullhaven fishwife seals done answ",
                is_unlocked: false,
                rewards: {
                    money: 1000,
                    items: [{item: "Weak healing powder", count: 3}],
                },
                locks_lines: ["seals done"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Gullhaven fishwife"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Fish skewer", count: [3, 8]}),
                new TradeItem({item_name: "Fried fish", count: [1, 4], chance: 0.7}),
                new TradeItem({item_name: "Stale bread", count: [2, 5]}),
                new TradeItem({item_name: "Weak healing powder", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Wooden fishing pole", count: [1], quality: [60, 90], chance: 0.6}),
                new TradeItem({item_name: "Iron shovel", count: [1], quality: [60, 90], chance: 0.4}),
                new TradeItem({item_name: "Cheap iron dagger", count: [1], quality: [40, 70], chance: 0.5}),
                new TradeItem({item_name: "Cheap iron spear", count: [1], quality: [40, 70], chance: 0.5}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["gullhaven fishwife"] = new TraderComponent({
        inventory_template: "Gullhaven fishwife",
        is_unlocked: true,
        trade_text: "Buy from the fishwife",
        profit_margin: 2,
    });
}

const npcs = [
    {id: "netMender", name: "net-mender", dialogue: "net-mender"},
    {id: "oldLookout", name: "old lookout", dialogue: "old lookout"},
    {id: "gullhavenFishwife", name: "fishwife", dialogue: "gullhaven fishwife", trader: "gullhaven fishwife"},
];

//the sandbar to the skerry is under water at high tide (tides.js)
const at_low_tide = {start_conditions: {tide: "low"}, conditions_text: "only at low tide"};

function locations({locations, SafeLocation, CombatZone, LocationHousing, LocationCrafting, LocationActivity, LocationGatheringActivity}) {
    locations["Gullhaven"] = new SafeLocation({
        //its way to the Saltmarsh coast is added by data/regions/saltmarsh.js, which comes later
        connected_locations: [],
        description: "A dozen huts of tarred wood and turf at the back of a grey beach, with boats drawn up on the shingle, nets drying on poles, "
                    + "and gulls on every roof. Out to sea, a skerry of black rock where seals bark",
        name: "Gullhaven",
        region: "Gullhaven",
        market_region: "Gullhaven",
        is_unlocked: true,
        npcs: ["netMender", "oldLookout", "gullhavenFishwife"],
        getBackgroundNoises: function() {
            return ["*Waves drag the shingle back and forth*", "*A gull lands on a boat and screams at you*", "*The net-mender hums as she knots*", "*Seals bark from the skerry*"];
        },
    });

    locations["Net loft"] = new SafeLocation({
        connected_locations: [{location: locations["Gullhaven"], custom_text: "Climb down into [Gullhaven]", travel_time: 5}],
        description: "The loft over the net-mender's hut, smelling of tar and salt: a straw bed between coils of rope, and a hearth below to cook on",
        name: "Net loft",
        region: "Gullhaven",
        is_unlocked: false,
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 1,
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft cook",
            tiers: {
                cooking: 1,
            }
        }),
        temperature_range_modifier: 0.5,
        is_under_roof: true,
    });
    locations["Gullhaven"].connected_locations.push({location: locations["Net loft"], custom_text: "Climb up to the [Net loft]", travel_time: 5});

    locations["Crab beach"] = new CombatZone({
        description: "The wide grey beach south of the huts, where the crabs come out of their burrows as the tide goes out, and fleas boil up from the wrack",
        enemies_list: [{enemy: "Sand crab", weight: 2}, "Sand flea swarm"],
        types: [{type: "open", stage: 1, xp_gain: 1}],
        enemy_count: 15,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Crab beach",
        leave_text: "Walk back to the huts",
        parent_location: locations["Gullhaven"],
        first_reward: {
            xp: 30,
            textlines: [{dialogue: "net-mender", lines: ["crabs done"]}],
        },
        repeatable_reward: {
            xp: 15,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Gull rocks"}],
            },
        ],
    });
    locations["Gullhaven"].connected_locations.push({location: locations["Crab beach"], custom_text: "Go down to the [Crab beach]", travel_time: 10, azimuth: 160});

    locations["Gull rocks"] = new CombatZone({
        description: "A heap of black rocks north of the hamlet, white with droppings, where the gulls nest and a fox has its den in the grass on top",
        enemies_list: [{enemy: "Rock gull", weight: 2}, {enemy: "Cliff fox", weight: 0.6}],
        types: [{type: "open", stage: 1, xp_gain: 1}, {type: "rough", stage: 1, xp_gain: 1}],
        enemy_count: 20,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Gull rocks",
        leave_text: "Climb back down to the huts",
        parent_location: locations["Gullhaven"],
        first_reward: {
            xp: 80,
        },
        repeatable_reward: {
            xp: 40,
        },
        unlock_text: "With the crabs thinned out, you can walk the beach north to the rocks where the gulls nest",
    });
    locations["Gullhaven"].connected_locations.push({location: locations["Gull rocks"], custom_text: "Climb the [Gull rocks]", travel_time: 20, azimuth: 20});

    locations["Wreckers' cellar"] = new CombatZone({
        description: "An old smokehouse cellar dug into the cliff, where wreckers hide what they strip from ships, with a lookout at every turn of the stairs",
        enemies_list: [{enemy: "Wrecker lookout", weight: 2}, {enemy: "Cliff fox", weight: 0.4}],
        types: [{type: "dark", stage: 1, xp_gain: 2}, {type: "narrow", stage: 1, xp_gain: 2}],
        enemy_count: 20,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Wreckers' cellar",
        leave_text: "Climb back out into the daylight",
        parent_location: locations["Gullhaven"],
        first_reward: {
            xp: 250,
            textlines: [{dialogue: "old lookout", lines: ["lights done"]}],
        },
        repeatable_reward: {
            xp: 120,
        },
    });
    locations["Gullhaven"].connected_locations.push({location: locations["Wreckers' cellar"], custom_text: "Go down into the [Wreckers' cellar]", travel_time: 30, azimuth: 60});

    locations["Seal skerry"] = new CombatZone({
        description: "A skerry of black rock off the beach, reached over a sandbar when the sea is out. The seals that haul out there don't share it",
        enemies_list: ["Bull seal"],
        types: [{type: "wet", stage: 1, xp_gain: 2}],
        enemy_count: 15,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Seal skerry",
        leave_text: "Wade back over the sandbar",
        parent_location: locations["Gullhaven"],
        first_reward: {
            xp: 400,
            textlines: [{dialogue: "gullhaven fishwife", lines: ["seals done"]}],
        },
        repeatable_reward: {
            xp: 200,
        },
    });
    locations["Gullhaven"].connected_locations.push({location: locations["Seal skerry"], custom_text: "Cross the sandbar to the [Seal skerry]", travel_time: 30, azimuth: -100, ...at_low_tide});

    locations["Gullhaven"].activities = {
        "keeping watch": new LocationActivity({
            //the old lookout's watch for ships in trouble ("hello"), paid by the hamlet
            activity_name: "patrolling",
            starting_text: "Keep watch on the cliff for ships in trouble",
            get_payment: () => 40,
            is_unlocked: false,
            working_period: 60*2,
            skill_xp_per_tick: 1,
        }),
        "fishing": new LocationGatheringActivity({
            activity_name: "fishing",
            starting_text: "Fish from the boats drawn up on the beach",
            skill_xp_per_tick: 1,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Minnow", ammount: [[1, 2], [1, 3]], chance: [0.3, 0.9]}],
                time_period: [90, 40],
                skill_required: [0, 10],
            },
            require_tool: true,
        }),
        "swimming": new LocationActivity({
            activity_name: "swimming",
            starting_text: "Swim in the cold sea off the beach",
            infinite: false,
            availability_seasons: ["Spring", "Summer", "Autumn"],
            skill_xp_per_tick: 2,
            is_unlocked: true,
            applied_effects: [{effect: "Wet", duration: 30}],
        }),
    };
}

function exploration({add_site}) {
    add_site("Gullhaven", [
        {id: "gullhaven figurehead", name: "The figurehead in the dunes", kind: "lore", effort: 60,
         text: "Half buried in the dunes behind the huts, the figurehead of a ship: a woman holding an hourglass to her chest. The net-mender "
             + "says the sea brought it in the year she was born, and that it brings in other things like it, now and then"},
        {id: "gullhaven driftwood chest", name: "A chest in the wrack", kind: "item", effort: 150,
         target: [{item: "Sea glass", count: 5}, {item: "Healing balm", count: 1}],
         text: "Tangled in the weed of the high-water line after a storm, a small sea chest, swollen shut",
         rewards: {money: 300}},
    ]);
}

function passages({add_passage, Passage}) {
    //the fishing smack the shipwright builds "for the Gullhaven run": down the coast to the hamlet and back, twice a week
    add_passage(new Passage({
        id: "gullhaven smack",
        name: "the Gullhaven smack",
        kind: "ship",
        from: "Harbour",
        to: "Gullhaven",
        fare: 400,
        duration: 600,
        departures: {days_of_week: ["Mon", "Thu"], hours: [5]},
        description: "A fishing smack that sails down the coast to Gullhaven with salt and bread, and comes back with fish.",
    }));
    add_passage(new Passage({
        id: "gullhaven smack back",
        name: "the Gullhaven smack",
        kind: "ship",
        from: "Gullhaven",
        to: "Harbour",
        fare: 400,
        duration: 600,
        departures: {days_of_week: ["Tue", "Fri"], hours: [5]},
        description: "The smack sails back up the coast to Brinemouth's harbour, low in the water with the hamlet's catch.",
    }));
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the net-mender's cousins, nephews and neighbours, who all fish (Gullhaven has no standing to earn: the higher grade is open at once); natives of the region, faster there and heedless of its hazards
    worker_names["Gullhaven"] = {
        names: ["Ailsa", "Bram", "Cluny", "Dory", "Erik", "Finna", "Gunnar", "Hild", "Ivar", "Jenna", "Kirsty", "Lorne"],
        family_names: ["Skerry", "Tidewell", "Shingle", "Strand", "Harle", "Selkirk"],
    };
    worker_halls["Gullhaven nets"] = new WorkerHall({
        id: "Gullhaven nets",
        npc: "netMender",
        location: "Gullhaven",
        region: "Gullhaven",
        grades: {from: "F", to: "E"},
        skills: ["Fishing"],
        natives: true,
    });
}

export default {
    id: "Gullhaven",
    region, origin, market_neighbours, market_demand, memories, achievements, items, dialogues, inventory_templates, traders,
    npcs, locations, exploration, passages,
    worker_halls: add_worker_halls,
};
