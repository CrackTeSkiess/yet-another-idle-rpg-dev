"use strict";

/*
    Stillpeak cloister (docs/world.md, W6): a monastery high above the Mountain path, classes F to E, and one of the other cradles

    a hero from the village climbs up to it from the Mountain path (Climbing 10, or remembering the way); the abbot gives them the memory
    "Stillpeak" (data/origins.js), and from then on a life that starts on the very first day can begin at its gate instead of in the
    village. The hero born there is found by the monks in the snow at the gate, with the hourglass; the pilgrims' road goes down to the
    Mountain path, and the origin opens it and the cave below, through which the village is an hour's walk

    the cloister teaches: meditation and enduring the cold (trainings), Strength of mind (the abbot, once the rime spirit of the ice cellar
    is laid to rest), Mana control (to an awakened hero), and an early awakening, another way than the magus's: a night's vigil in the
    snow (Meditation config.cloister_vigil_meditation_level) and an offering of config.cloister_awakening_fee; it teaches no fire

    four small zones: the hare fields, the goat trails, the wolf pass and the ice cellar under the cloister
    the creatures are in data/bestiary/stillpeak.js; the texts are in the "stillpeak" section of locales/english.js
*/

const region = {
    id: "Stillpeak",
    name: "region stillpeak name",
    description: "region stillpeak desc",
    classes: {from: "F", to: "E"},
    hub: "Stillpeak cloister",
    first_visit_souls: true,
    achievements: ["Snowborn"],
};

//another cradle (data/origins.js): chosen in the limbo once the abbot gave the memory
const origin = {
    id: "Stillpeak",
    name: "origin stillpeak name",
    description: "origin stillpeak desc",
    location: "Stillpeak cloister",
    memory: "Stillpeak",
    //the pilgrims' road down to the Mountain path, and the cave below it, through which the village is reached; in the village, the elder
    //and the cave's climb would have opened them
    rewards: {
        locations: [{location: "Mountain path"}, {location: "Nearby cave"}],
    },
    wake_text: "origin stillpeak wake",
};

//markets whose saturation trickles into each other (market_saturation.js): the cellarer trades with the village below
const market_neighbours = {
    "Stillpeak": ["Village"],
};

function memories({memories, Memory}) {
    memories["Stillpeak"] = new Memory({
        //the cradle (data/origins.js): from the abbot's first words, in any life
        name: "memory stillpeak name",
        description: "memory stillpeak desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Snowborn"] = new Achievement({
        //begin a life at the cloister (the abbot's "snow")
        name: "achievement snowborn name",
        description: "achievement snowborn desc",
        title: "achievement snowborn title",
        bonuses: {
            xp_multipliers: {
                Meditation: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem}) {
    item_templates["Snow hare pelt"] = new OtherItem({
        name: "Snow hare pelt",
        description: "A soft white pelt, warm as a fire. The monks line their mittens with them",
        value: 30,
    });
    item_templates["Frost beetle shell"] = new OtherItem({
        name: "Frost beetle shell",
        description: "The shell of a frost beetle, cold to the touch even in your hand. Alchemists keep potions cool in them",
        value: 50,
    });
    item_templates["Rime shard"] = new OtherItem({
        name: "Rime shard",
        description: "A splinter of frost that doesn't melt, left behind by a rime spirit. It whispers, if you hold it to your ear",
        value: 150,
    });
}

function dialogues({dialogues, DialogueComponent, Textline, config}) {
    dialogues["abbot"] = new DialogueComponent({
        //the abbot of Stillpeak: finds the hero born here in the snow at the gate (data/origins.js), or welcomes a pilgrim; either way,
        //the hero remembers the cloister from then on (memory "Stillpeak"); teaches, and can awaken the hero after the vigil
        name: "abbot",
        description: "abbot description",
        textlines: {
            "snow": new Textline({
                //the hourglass intro of a life born here
                name: "abbot snow",
                text: "abbot snow answ",
                display_conditions: {regression: {origin: {yes: "Stillpeak"}}},
                rewards: {
                    items: [{item: "Cheap iron spear", quality: 50}],
                    locations: [{location: "Guest cell"}],
                    textlines: [{dialogue: "abbot", lines: ["teachings", "wolves", "vigil"]}],
                    achievements: ["Snowborn"],
                    memories: ["Stillpeak"],
                },
                locks_lines: ["snow", "hello"],
            }),
            "hello": new Textline({
                name: "abbot hello",
                text: "abbot hello answ",
                display_conditions: {regression: {origin: {not: "Stillpeak"}}},
                rewards: {
                    locations: [{location: "Guest cell"}],
                    textlines: [{dialogue: "abbot", lines: ["teachings", "wolves", "vigil"]}],
                    memories: ["Stillpeak"],
                },
                locks_lines: ["hello", "snow"],
            }),
            "teachings": new Textline({
                name: "abbot teachings",
                text: "abbot teachings answ",
                is_unlocked: false,
                rewards: {
                    //Meditation starts locked (the meditating activity unlocks it, data/skills.js); a reward's skill_xp comes before its
                    //skills (process_rewards), so xp given with the unlock would be lost
                    activities: [{location: "Stillpeak cloister", activity: "meditating"}, {location: "Stillpeak cloister", activity: "enduring"}],
                    skills: ["Meditation"],
                },
                locks_lines: ["teachings"],
            }),
            "wolves": new Textline({
                name: "abbot wolves",
                text: "abbot wolves answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Wolf pass"}],
                },
                locks_lines: ["wolves"],
            }),
            "vigil": new Textline({
                //the early awakening: another way than the magus's (docs/world.md, W6)
                name: "abbot vigil",
                text: "abbot vigil answ",
                is_unlocked: false,
                display_conditions: {magic: {awakened: false}},
                rewards: {
                    actions: [{location: "Stillpeak cloister", action: "keep the vigil"}],
                },
                locks_lines: ["vigil"],
            }),
            "awaken": new Textline({
                //unlocked by keeping the vigil; the offering is taken by start_textline() (main.js)
                name: "abbot awaken",
                text: "abbot awaken answ",
                is_unlocked: false,
                display_conditions: {
                    money: config.cloister_awakening_fee,
                    magic: {awakened: false},
                },
                start_conditions: {
                    money: {
                        number: config.cloister_awakening_fee,
                        remove: true,
                    },
                },
                rewards: {
                    awaken: true,
                    spells: ["Mend", "Ward", "Warmth", "Light"],
                },
                locks_lines: ["awaken"],
            }),
            "mana": new Textline({
                //an awakened hero, however they were awakened
                name: "abbot mana",
                text: "abbot mana answ",
                display_conditions: {magic: {awakened: true}},
                rewards: {
                    skill_xp: {"Mana control": 300},
                },
                locks_lines: ["mana"],
            }),
            "mind": new Textline({
                //the first clear of the Ice cellar: the rime spirit's cold works on the mind
                name: "abbot mind",
                text: "abbot mind answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {"Strength of mind": 500},
                },
                locks_lines: ["mind"],
            }),
        },
    });

    dialogues["cellarer"] = new DialogueComponent({
        name: "cellarer",
        description: "cellarer description",
        textlines: {
            "hello": new Textline({
                name: "cellarer hello",
                text: "cellarer hello answ",
                rewards: {
                    activities: [{location: "Stillpeak cloister", activity: "terraces"}],
                },
                locks_lines: ["hello"],
            }),
            "cellar": new Textline({
                //the first clear of the Wolf pass
                name: "cellarer cellar",
                text: "cellarer cellar answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Ice cellar"}],
                },
                locks_lines: ["cellar"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Cloister cellarer"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Fresh bread", count: [2, 6]}),
                new TradeItem({item_name: "Stale bread", count: [3, 8]}),
                new TradeItem({item_name: "Bread kwas", count: [1, 4], chance: 0.7}),
                new TradeItem({item_name: "Cooking herbs", count: [2, 5], chance: 0.7}),
                new TradeItem({item_name: "Weak healing powder", count: [1, 3], chance: 0.7}),
                new TradeItem({item_name: "Healing balm", count: [1, 2], chance: 0.3}),
                new TradeItem({item_name: "Cheap iron spear", count: [1], quality: [40, 70], chance: 0.5}),
                new TradeItem({item_name: "Cheap wooden shield", count: [1], quality: [40, 70], chance: 0.4}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["cloister cellarer"] = new TraderComponent({
        inventory_template: "Cloister cellarer",
        is_unlocked: true,
        trade_text: "See what the cellarer can spare",
        profit_margin: 1.8,
    });
}

const npcs = [
    {id: "abbot", name: "abbot", dialogue: "abbot"},
    {id: "cellarer", name: "cellarer", dialogue: "cellarer", trader: "cloister cellarer"},
];

function locations({locations, SafeLocation, CombatZone, LocationHousing, LocationActivity, LocationGatheringActivity, GameAction, config}) {
    locations["Stillpeak cloister"] = new SafeLocation({
        connected_locations: [{location: locations["Mountain path"], custom_text: "Take the pilgrims' road down to the [Mountain path]", travel_time: 960, travel_time_skills: ["Climbing"]}],
        description: "A cloister of grey stone on a shoulder of the mountain, above the clouds: a bell tower, a courtyard where monks sit in the "
                    + "snow without shivering, terraces of hardy greens, and a cellar dug into the ice under it all",
        name: "Stillpeak cloister",
        region: "Stillpeak",
        market_region: "Stillpeak",
        is_unlocked: true,
        npcs: ["abbot", "cellarer"],
        getBackgroundNoises: function() {
            return ["*The bell tolls for the hour of silence*", "*A monk sweeps snow from the courtyard, slowly*", "*The wind sings in the bell tower*"];
        },
    });
    //the climb up: hard for a stranger, easy for one who remembers the way
    locations["Mountain path"].connected_locations.push({location: locations["Stillpeak cloister"], custom_text: "Climb up to [Stillpeak cloister]",
        travel_time: 960, travel_time_skills: ["Climbing"], azimuth: 40,
        start_conditions: {skills: {Climbing: 10}}, alternative_conditions: [{regression: {memories: {all: ["Stillpeak"]}}}],
        conditions_text: "a hard climb (Climbing 10), unless you remember the way"});

    locations["Guest cell"] = new SafeLocation({
        connected_locations: [{location: locations["Stillpeak cloister"], custom_text: "Go back out into the [Stillpeak cloister]", travel_time: 5}],
        description: "A bare cell of the guest wing: a cot, a blanket, a window on nothing but cloud",
        name: "Guest cell",
        region: "Stillpeak",
        is_unlocked: false,
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 1,
        }),
        temperature_range_modifier: 0.5,
        is_under_roof: true,
    });
    locations["Stillpeak cloister"].connected_locations.push({location: locations["Guest cell"], custom_text: "Go to your [Guest cell]", travel_time: 5});

    locations["Hare fields"] = new CombatZone({
        description: "Steep meadows below the cloister, between boulders, where white hares graze and marmots whistle from their burrows",
        enemies_list: [{enemy: "Snow hare", weight: 2}, {enemy: "Rock marmot", weight: 1}],
        types: [{type: "open", stage: 1, xp_gain: 1}, {type: "thin air", stage: 1, xp_gain: 1}],
        enemy_count: 15,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Hare fields",
        leave_text: "Walk back up to the cloister",
        parent_location: locations["Stillpeak cloister"],
        first_reward: {
            xp: 30,
        },
        repeatable_reward: {
            xp: 15,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Goat trails"}],
            },
        ],
    });
    locations["Stillpeak cloister"].connected_locations.push({location: locations["Hare fields"], custom_text: "Go down to the [Hare fields]", travel_time: 20, azimuth: -150});

    locations["Goat trails"] = new CombatZone({
        description: "Narrow trails along the cliffs above the cloister, worn by the hooves of wild goats that don't give way",
        enemies_list: [{enemy: "Wild goat", weight: 2}, {enemy: "Rock marmot", weight: 0.6}],
        types: [{type: "narrow", stage: 1, xp_gain: 1}, {type: "thin air", stage: 1, xp_gain: 1}],
        enemy_count: 20,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Goat trails",
        leave_text: "Climb back down to the cloister",
        parent_location: locations["Stillpeak cloister"],
        first_reward: {
            xp: 80,
        },
        repeatable_reward: {
            xp: 40,
        },
        unlock_text: "From the hare fields, you spot the goat trails along the cliffs above the cloister",
    });
    locations["Stillpeak cloister"].connected_locations.push({location: locations["Goat trails"], custom_text: "Climb the [Goat trails]", travel_time: 30, azimuth: 60});

    locations["Wolf pass"] = new CombatZone({
        description: "The saddle the pilgrims' road crosses on its way down, windswept and littered with bones, where a pack of grey wolves follows the pilgrims",
        enemies_list: [{enemy: "Pass wolf", weight: 2}, {enemy: "Wild goat", weight: 0.5}],
        types: [{type: "open", stage: 1, xp_gain: 2}, {type: "thin air", stage: 1, xp_gain: 2}],
        enemy_count: 20,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Wolf pass",
        leave_text: "Walk back up to the cloister",
        parent_location: locations["Stillpeak cloister"],
        first_reward: {
            xp: 250,
            textlines: [{dialogue: "cellarer", lines: ["cellar"]}],
        },
        repeatable_reward: {
            xp: 120,
        },
    });
    locations["Stillpeak cloister"].connected_locations.push({location: locations["Wolf pass"], custom_text: "Go down to the [Wolf pass]", travel_time: 60, azimuth: -120});

    locations["Ice cellar"] = new CombatZone({
        description: "The cloister's stores, dug deep into the ice under the mountain: frozen rooms of meat and grain, beetles in the dark, "
                    + "and at the bottom, a room the monks no longer go into",
        enemies_list: [{enemy: "Frost beetle", weight: 2}, {enemy: "Rime spirit", weight: 0.8}],
        types: [{type: "dark", stage: 1, xp_gain: 2}, {type: "narrow", stage: 1, xp_gain: 2}],
        enemy_count: 20,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Ice cellar",
        leave_text: "Climb back up the frozen stairs",
        parent_location: locations["Stillpeak cloister"],
        first_reward: {
            xp: 400,
            textlines: [{dialogue: "abbot", lines: ["mind"]}],
        },
        repeatable_reward: {
            xp: 200,
        },
    });
    locations["Stillpeak cloister"].connected_locations.push({location: locations["Ice cellar"], custom_text: "Go down into the [Ice cellar]", travel_time: 10});

    locations["Stillpeak cloister"].activities = {
        "meditating": new LocationActivity({
            //the abbot's teachings ("teachings")
            activity_name: "meditating",
            starting_text: "Sit with the monks in the hall of silence",
            skill_xp_per_tick: 2,
            is_unlocked: false,
        }),
        "enduring": new LocationActivity({
            activity_name: "enduring",
            starting_text: "Sit in the snow of the courtyard, like the monks",
            skill_xp_per_tick: 2,
            is_unlocked: false,
        }),
        "terraces": new LocationActivity({
            //the cellarer's terraces ("hello"): a few coppers and a bowl of soup
            activity_name: "fieldwork",
            starting_text: "Work the cloister's terraces",
            get_payment: () => 30,
            is_unlocked: false,
            working_period: 60*2,
            availability_time: {start: 6, end: 18},
            availability_seasons: ["Spring", "Summer", "Autumn"],
            skill_xp_per_tick: 1,
        }),
        "herb slopes": new LocationGatheringActivity({
            //the slopes below the walls, where the cloister's lay hands gather (docs/workers.md, H4: the cellarer's hall)
            activity_name: "herbalism",
            starting_text: "Gather herbs on the slopes below the walls",
            skill_xp_per_tick: 2,
            gained_resources: {
                resources: [
                    {name: "Golmoon leaf", chance: [0.1, 0.6]},
                    {name: "Belmart leaf", chance: [0.1, 0.6]},
                    {name: "Oneberry", chance: [0.05, 0.35]},
                ],
                time_period: [120, 25],
                skill_required: [2, 17],
            },
            require_tool: true,
        }),
    };

    locations["Stillpeak cloister"].actions = {
        //the abbot's vigil (dialogue "abbot", "vigil"): a night in the snow, with a mind quiet enough to feel the mana
        "keep the vigil": new GameAction({
            action_id: "keep the vigil",
            starting_text: "Keep the vigil in the snow of the courtyard",
            description: "The abbot says that those who sit the whole night through, without moving, feel the mana in the cold. A very quiet mind is needed",
            action_text: "Sitting still in the snow, through the night",
            success_text: "Near dawn, the cold stops hurting. Something warm stirs under your skin and flows with your breath. The abbot, who sat with you all night, smiles",
            failure_texts: {
                conditional_loss: ["Long before dawn, the cold is all you can think of, and you go inside shivering. The abbot says your mind isn't quiet enough yet (Meditation)"],
            },
            display_conditions: {
                magic: {awakened: false},
            },
            success_conditions: [
                {
                    skills: {
                        "Meditation": config.cloister_vigil_meditation_level,
                    },
                },
            ],
            is_unlocked: false,
            attempt_duration: 600,
            success_chances: [1],
            rewards: {
                textlines: [{dialogue: "abbot", lines: ["awaken"]}],
            },
        }),
    };
}

function exploration({add_site}) {
    add_site("Stillpeak cloister", [
        {id: "stillpeak bell", name: "The bell without a clapper", kind: "lore", effort: 90,
         text: "In the bell tower, a second bell, older and smaller, that has no clapper. The monks say it rang once by itself, the night "
             + "a stranger was found in the snow at the gate, holding an hourglass. They say it will ring again"},
        {id: "stillpeak hermit cave", name: "The hermit's cave", kind: "item", effort: 240,
         conditions: {skills: {Climbing: 15}}, conditions_text: "a cave in the cliff above the goat trails (Climbing 15)",
         target: [{item: "Healing balm", count: 2}, {item: "Rime shard", count: 1}],
         text: "A cave above the goat trails where a hermit lived and died, long ago. His bowl and his blanket are still there",
         rewards: {money: 400}},
    ]);
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the cellarer sends the cloister's lay brothers and sisters to the herb slopes (the cloister keeps no standing: the higher grade is open at once); natives of the region, faster there and heedless of its hazards
    worker_names["Stillpeak"] = {
        names: ["Aldous", "Benedetta", "Cuthbert", "Dunya", "Emeric", "Felicity", "Gerwin", "Hilde", "Ignatia", "Jerome", "Kunigunde", "Leofric"],
        family_names: ["Stonecroft", "Highmoor", "Scree", "Larchwood", "Crag", "Fellbank"],
    };
    worker_halls["Cloister lay hands"] = new WorkerHall({
        id: "Cloister lay hands",
        npc: "cellarer",
        location: "Stillpeak cloister",
        region: "Stillpeak",
        grades: {from: "F", to: "E"},
        skills: ["Herbalism"],
        natives: true,
    });
}

export default {
    id: "Stillpeak",
    region, origin, market_neighbours, memories, achievements, items, dialogues, inventory_templates, traders, npcs, locations, exploration,
    worker_halls: add_worker_halls,
};
