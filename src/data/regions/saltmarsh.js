"use strict";

/*
    the Saltmarsh coast (docs/world.md, W6): a day of salt pans, cliffs and wrecks between Brinemouth's lighthouse and Gullhaven, class C

    the Saltpans are the hub: the salt workers' huts, where salt is raked from the pans (Sea salt, a sea good worth more inland),
    driftwood gathered and seaweed cut at low tide; from there, the rock pools (only at low tide, tides.js), the gull cliffs, the wreck
    cove and, behind it, the kelp shallows, whose fifth clear wakes the region's guardian, the Old Shellback (C+)

    the guild's branch in Brinemouth posts the coast's contracts (data/regions/brinemouth.js has the board)
    the creatures are in data/bestiary/saltmarsh.js; the texts are in the "saltmarsh" section of locales/english.js
*/

const region = {
    id: "Saltmarsh coast",
    name: "region saltmarsh name",
    description: "region saltmarsh desc",
    classes: {from: "C", to: "C"},
    hub: "Saltpans",
    first_visit_souls: true,
    charted_memory: "Charted saltmarsh",
    charted_achievement: "Salt in the blood",
    achievements: ["Salt in the blood", "Shellbreaker"],
};

function memories({memories, Memory}) {
    memories["Charted saltmarsh"] = new Memory({
        name: "memory charted saltmarsh name",
        description: "memory charted saltmarsh desc",
    });
    memories["The Old Shellback"] = new Memory({
        //from beating the guardian; in a later life, the salt warden believes the hero at once ("shellback remember")
        name: "memory old shellback name",
        description: "memory old shellback desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Salt in the blood"] = new Achievement({
        //every secret of the coast charted
        name: "achievement salt in the blood name",
        description: "achievement salt in the blood desc",
        title: "achievement salt in the blood title",
        bonuses: {
            xp_multipliers: {
                Digging: 1.1,
            }
        }
    });
    achievements["Shellbreaker"] = new Achievement({
        //the region's guardian
        name: "achievement shellbreaker name",
        description: "achievement shellbreaker desc",
        title: "achievement shellbreaker title",
        bonuses: {
            xp_multipliers: {
                Swimming: 1.15,
            }
        }
    });
}

function items({item_templates, OtherItem, Artifact}) {
    item_templates["Seaweed"] = new OtherItem({
        name: "Seaweed",
        description: "A bundle of brown kelp, cut at low tide. Farmers inland spread it on their fields, and the poor eat it",
        value: 20,
    });
    item_templates["Ink sac"] = new OtherItem({
        name: "Ink sac",
        description: "The ink sac of a tidepool octopus, full of a black ink that scribes say never fades",
        value: 150,
    });
    item_templates["Shellback's carapace"] = new Artifact({
        //the trophy of the region's guardian
        name: "Shellback's carapace",
        description: "A plate of the Old Shellback's shell, as wide as a shield, still crusted with barnacles. It's lighter than it looks",
        value: 1500,
        tags: {unique: true, unsellable: true},
        stats: {
            max_health: {
                multiplier: 1.1,
            },
            defense: {
                multiplier: 1.1,
            },
        }
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["salt warden"] = new DialogueComponent({
        //the warden of the salt pans: the coast, the wreckers, and the Old Shellback
        name: "salt warden",
        description: "salt warden description",
        textlines: {
            "hello": new Textline({
                name: "salt warden hello",
                text: "salt warden hello answ",
                rewards: {
                    activities: [{location: "Saltpans", activity: "salt raking"}],
                    textlines: [{dialogue: "salt warden", lines: ["coast", "wreckers"]}],
                },
                locks_lines: ["hello"],
            }),
            "coast": new Textline({
                name: "salt warden coast",
                text: "salt warden coast answ",
                is_unlocked: false,
                rewards: {
                    rumours: ["Gullhaven"],
                },
                locks_lines: ["coast"],
            }),
            "wreckers": new Textline({
                name: "salt warden wreckers",
                text: "salt warden wreckers answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Wreck cove"}],
                },
                locks_lines: ["wreckers"],
            }),
            "shellback": new Textline({
                //5 clears of the Kelp shallows
                name: "salt warden shellback",
                text: "salt warden shellback answ",
                is_unlocked: false,
                locks_lines: ["shellback"],
            }),
            "shellback remember": new Textline({
                //a later life (memory "The Old Shellback"): the hero describes the old crab, and the warden tells them where it sleeps
                name: "salt warden shellback remember",
                text: "salt warden shellback remember answ",
                display_conditions: {regression: {memories: {all: ["The Old Shellback"]}}},
                rewards: {
                    locations: [{location: "Fight the Old Shellback"}],
                },
                locks_lines: ["shellback remember", "shellback"],
            }),
        },
    });
}

const npcs = [
    {id: "saltWarden", name: "salt warden", dialogue: "salt warden"},
];

//the rocks that the sea covers at high tide (tides.js)
const at_low_tide = {start_conditions: {tide: "low"}, conditions_text: "only at low tide"};

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationGatheringActivity, config}) {
    locations["Saltpans"] = new SafeLocation({
        connected_locations: [
            {location: locations["Lighthouse point"], custom_text: "Walk the coast back to [Lighthouse point]", travel_time: 1200},
            {location: locations["Gullhaven"], custom_text: "Walk down the coast to [Gullhaven]", travel_time: 1200},
        ],
        description: "Square pans of grey mud behind a sea wall, where the sun and the wind turn sea water into salt, and the salt workers' "
                    + "huts huddle against the dunes. North are the gull cliffs, south a cove where ships come to grief",
        name: "Saltpans",
        region: "Saltmarsh coast",
        is_unlocked: true,
        npcs: ["saltWarden"],
        getBackgroundNoises: function() {
            return ["*Salt workers rake the pans in long rows*", "*The wind hisses through the marram grass*", "*Far off, gulls scream over the cliffs*"];
        },
    });
    locations["Lighthouse point"].connected_locations.push({location: locations["Saltpans"], custom_text: "Follow the coast south to the [Saltpans]", travel_time: 1200, azimuth: 170});
    locations["Gullhaven"].connected_locations.push({location: locations["Saltpans"], custom_text: "Walk up the coast to the [Saltpans]", travel_time: 1200, azimuth: 10});

    locations["Rock pools"] = new CombatZone({
        description: "A shelf of black rock below the cliffs that the sea leaves at low tide, full of pools as deep as wells, and of what lives in them",
        enemies_list: [{enemy: "Tidepool octopus", weight: 2}, {enemy: "Spinecrab", weight: 0.6}],
        types: [{type: "wet", stage: 1, xp_gain: 4}, {type: "rough", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Rock pools",
        leave_text: "Climb back up before the tide turns",
        parent_location: locations["Saltpans"],
        first_reward: {
            xp: 4000,
        },
        repeatable_reward: {
            xp: 2000,
        },
    });
    locations["Saltpans"].connected_locations.push({location: locations["Rock pools"], custom_text: "Go down to the [Rock pools]", travel_time: 40, azimuth: -60, ...at_low_tide});

    locations["Gull cliffs"] = new CombatZone({
        description: "White cliffs north of the pans, loud with gulls and skuas, where the egg gatherers go down on ropes and don't always come back up",
        enemies_list: [{enemy: "Great skua", weight: 2}, {enemy: "Storm gull", weight: 1}],
        types: [{type: "open", stage: 2, xp_gain: 4}, {type: "rough", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Gull cliffs",
        leave_text: "Climb back down to the pans",
        parent_location: locations["Saltpans"],
        first_reward: {
            xp: 4000,
        },
        repeatable_reward: {
            xp: 2000,
        },
    });
    locations["Saltpans"].connected_locations.push({location: locations["Gull cliffs"], custom_text: "Climb the [Gull cliffs]", travel_time: 60, azimuth: 0});

    locations["Wreck cove"] = new CombatZone({
        description: "A cove of black sand strewn with the ribs of ships that the wreckers' false lights drew onto the rocks. The wreckers camp among them",
        enemies_list: [{enemy: "Wrecker", weight: 2}, {enemy: "Cove moray", weight: 1.2}],
        types: [{type: "open", stage: 1, xp_gain: 4}, {type: "wet", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Wreck cove",
        leave_text: "Walk back over the dunes",
        parent_location: locations["Saltpans"],
        first_reward: {
            xp: 5000,
        },
        repeatable_reward: {
            xp: 2500,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Kelp shallows"}],
            },
        ],
    });
    locations["Saltpans"].connected_locations.push({location: locations["Wreck cove"], custom_text: "Go down to the [Wreck cove]", travel_time: 60, azimuth: 160});

    locations["Kelp shallows"] = new CombatZone({
        description: "Beyond the cove, a bay so thick with kelp that boats can't row through it. Something under the weed moves against the tide",
        enemies_list: [{enemy: "Kelp strangler", weight: 2}, {enemy: "Spinecrab", weight: 1}],
        types: [{type: "wet", stage: 1, xp_gain: 5}, {type: "aquatic", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Kelp shallows",
        leave_text: "Wade back to the cove",
        parent_location: locations["Saltpans"],
        first_reward: {
            xp: 6000,
        },
        repeatable_reward: {
            xp: 3000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 5,
                locations: [{location: "Fight the Old Shellback"}],
                textlines: [{dialogue: "salt warden", lines: ["shellback"]}],
            },
        ],
        unlock_text: "With the wreckers gone from the cove, you can wade out to the kelp beyond it",
    });
    locations["Saltpans"].connected_locations.push({location: locations["Kelp shallows"], custom_text: "Wade out into the [Kelp shallows]", travel_time: 90, azimuth: 140});

    locations["Fight the Old Shellback"] = new ChallengeZone({
        //the region's guardian (C+): one fight per loop, like the other guardians
        description: "At the edge of the shallows, the kelp heaves, and a shell as big as a boat rises out of the water on legs like masts",
        enemy_count: 1,
        types: [{type: "wet", stage: 1, xp_gain: 6}, {type: "aquatic", stage: 1, xp_gain: 6}],
        enemies_list: ["Old Shellback"],
        is_unlocked: false,
        name: "Fight the Old Shellback",
        leave_text: "Wade back to the shore",
        parent_location: locations["Saltpans"],
        first_reward: {
            xp: 8000,
        },
        repeatable_reward: {
            items: ["Shellback's carapace"],
            achievements: ["Shellbreaker"],
            memories: ["The Old Shellback"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The kelp shallows are empty, and at their edge, something huge stirs under the weed",
    });
    locations["Saltpans"].connected_locations.push({location: locations["Fight the Old Shellback"], custom_text: "Wade out to the [Old Shellback]", travel_time: 90});

    locations["Saltpans"].activities = {
        "salt raking": new LocationGatheringActivity({
            //opened by the salt warden ("hello"): sea salt, worth more inland (data/regions/brinemouth.js, market_demand)
            activity_name: "digging",
            starting_text: "Rake salt in the pans",
            skill_xp_per_tick: 6,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Sea salt", ammount: [[1, 1], [1, 2]], chance: [0.3, 0.8]}],
                time_period: [120, 40],
                skill_required: [15, 30],
            },
            require_tool: true,
        }),
        "driftwood": new LocationGatheringActivity({
            activity_name: "woodcutting",
            starting_text: "Gather driftwood along the tide line",
            skill_xp_per_tick: 4,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Wood log", ammount: [[1, 2], [2, 3]], chance: [0.4, 0.9]}],
                time_period: [90, 30],
                skill_required: [10, 25],
            },
            require_tool: true,
        }),
        "seaweed": new LocationGatheringActivity({
            activity_name: "herbalism",
            starting_text: "Cut seaweed on the rocks",
            skill_xp_per_tick: 4,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Seaweed", ammount: [[1, 3], [2, 5]], chance: [0.5, 1], conditions: [{tide: "low"}], conditions_text: "only at low tide"}],
                time_period: [60, 20],
                skill_required: [10, 25],
            },
            require_tool: true,
        }),
    };
}

function exploration({add_site}) {
    add_site("Saltpans", [
        {id: "saltpans false lights", name: "The wreckers' lamps", kind: "lore", effort: 120,
         text: "In a hollow of the dunes, a heap of lamps with red glass, and poles to hang them on: the false lights that show a safe "
             + "harbour where there are only rocks. The salt workers swear they've never seen them"},
        {id: "saltpans salt cache", name: "A salt smugglers' cache", kind: "item", effort: 300,
         target: [{item: "Sea salt", count: 10}, {item: "Smuggled brandy", count: 2}],
         text: "Under the floor of an empty salt hut, a cache of salt that never paid the harbour's duty, and two flasks to keep the cold out",
         rewards: {money: 1000}},
        {id: "saltpans figurehead wreck", name: "The wreck of the figurehead", kind: "lore", effort: 450,
         conditions: {skills: {Swimming: 20}}, conditions_text: "it lies below the low tide line (Swimming 20)",
         text: "At the bottom of the cove, the wreck of a ship without a figurehead. In its cabin, a log whose last page speaks of an "
             + "hourglass carried for a passenger who never came aboard"},
        {id: "saltpans pearl bed", name: "The pearl bed", kind: "item", effort: 700, deep: true,
         conditions: {skills: {Swimming: 35}}, conditions_text: "a bed of oysters far out in the kelp (Swimming 35)",
         target: [{item: "Tide pearl", count: 2}, {item: "Ink sac", count: 2}],
         text: "Far out in the kelp, where the Old Shellback once fed, a bed of oysters older than the salt pans",
         rewards: {money: 4000}},
    ]);
}

function contracts({add_template}) {
    //on the board of the guild's branch in Brinemouth (data/regions/brinemouth.js), which comes earlier
    const guild = data => add_template({reputation: {Brinemouth: 5}, ...data, board: "Adventurers' guild (Brinemouth)"});
    guild({id: "guild saltmarsh wreckers", rank: 3, kind: "kill", target: {enemies: ["Wrecker"]}, count: [8, 15], per_unit: {money: 300, guild_xp: 100}});
    guild({id: "guild saltmarsh skuas", rank: 3, kind: "kill", target: {enemies: ["Great skua"]}, count: [8, 15], per_unit: {money: 250, guild_xp: 90}});
    guild({id: "guild saltmarsh ink", rank: 3, kind: "deliver", target: {item: "Ink sac"}, count: [3, 6], per_unit: {money: 200, guild_xp: 70}});
    guild({id: "guild saltmarsh survey", rank: 3, kind: "survey", target: {region: "Saltmarsh coast"}, count: [2, 4], per_unit: {money: 400, guild_xp: 60}});
    guild({id: "guild bounty kelp strangler", rank: 4, kind: "kill", target: {enemies: ["Kelp strangler"]}, count: [5, 10], per_unit: {money: 500, guild_xp: 150}});
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the salt-warden's rakers, cutters and gatherers of the marsh; the coast answers to Brinemouth, whose standing brings the grade C hands and lowers their share; natives of the region, faster there and heedless of its hazards
    worker_names["Saltmarsh coast"] = {
        names: ["Annis", "Barnaby", "Colm", "Dilys", "Eamon", "Freya", "Gethin", "Hazel", "Iolo", "Kerra", "Leyton", "Morwen"],
        family_names: ["Saltcote", "Rushby", "Fenwick", "Marsham", "Samphire", "Wadeley"],
    };
    worker_halls["Saltpans rakers"] = new WorkerHall({
        id: "Saltpans rakers",
        npc: "saltWarden",
        location: "Saltpans",
        region: "Saltmarsh coast",
        grades: {from: "D", to: "C"},
        skills: ["Digging", "Woodcutting", "Herbalism"],
        natives: true,
        reputation_region: "Brinemouth",
    });
}

export default {
    id: "Saltmarsh coast",
    region, memories, achievements, items, dialogues, npcs, locations, exploration, contracts,
    worker_halls: add_worker_halls,
};
