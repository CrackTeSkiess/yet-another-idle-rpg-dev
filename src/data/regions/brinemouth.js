"use strict";

/*
    Brinemouth (docs/world.md, W5): the second city, a harbour where the river meets the sea, classes D to C

    the Kingsway ends at the Old town (a day from the Crossroads inn); the Harbour is the hub, with the Fish market, the Shipwrights'
    yard (where the river packet and the Kingsway coach leave, data/passages.js), the Sailors' rest (an inn), the Harbour loft (a
    property, whose "Dockside forge" makes it a tier 4 forge) and Lighthouse point; the Old town has the guild's branch, the temple of
    the tides and its altar (blessings, like the altar of the town's temple)

    the twist is the tide (tides.js): the Smugglers' caves, the Lighthouse rocks and the region's guardian, Old Brinejaw, can only be
    reached at low tide; the ways to them are greyed out at high tide and open again when the tide turns, on the same table in every loop

    imports and exports (data/market_demand.js): the importer sells sea goods (tag "sea goods") that inland markets pay more for, and the
    harbour pays more for timber and cloth (ships and sails) and less for fish

    the event "The regatta" (14/06/999, 10:00–20:00, the Harbour): three contests, like the town's summer fair
    the creatures are in data/bestiary/brinemouth.js; the texts are in the "brinemouth" section of locales/english.js
*/

const region = {
    id: "Brinemouth",
    name: "region brinemouth name",
    description: "region brinemouth desc",
    classes: {from: "D", to: "C"},
    hub: "Harbour",
    first_visit_souls: true,
    charted_memory: "Charted Brinemouth",
    charted_achievement: "Tidewise",
    achievements: ["Tidewise", "Brinejaw's bane", "Freedom of Brinemouth"],
};

const reputation_tiers = {
    Brinemouth: [
        {
            message: "Fishermen at the harbour wave at you, and the fishmonger slips you a few skewers \"for the road\"",
            rewards: {items: [{item: "Fish skewer", count: 5}]},
        },
        {
            message: "The harbour council knows your name. The harbourmaster is more willing to haggle over the loft",
            property_discount: 0.1,
        },
        {
            message: "Sailors in the Sailors' rest drink to your health",
            property_discount: 0.15,
            rewards: {items: [{item: "Polished sapphire", count: 1}]},
        },
        {
            message: "Brinemouth grants you the freedom of the city",
            property_discount: 0.2,
            rewards: {achievements: ["Freedom of Brinemouth"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Brinemouth": ["Kingsway"],
};

const market_demand = {
    //the harbour builds ships (timber) and sails (cloth), and has more fish than it can eat; sea goods come in by ship
    "Brinemouth": [
        {material_types: ["raw wood", "wood"], multiplier: 1.3},
        {material_types: ["fabric", "raw fabric"], multiplier: 1.2},
        {material_types: ["small fish", "medium fish", "large fish"], multiplier: 0.75},
        {tags: ["sea goods"], multiplier: 0.8},
    ],
    //inland, the sea goods are dear
    "Town": [{tags: ["sea goods"], multiplier: 1.3}],
    "Village": [{tags: ["sea goods"], multiplier: 1.25}],
    "Kingsway": [{tags: ["sea goods"], multiplier: 1.15}],
};

function memories({memories, Memory}) {
    memories["Charted Brinemouth"] = new Memory({
        name: "memory charted brinemouth name",
        description: "memory charted brinemouth desc",
    });
    memories["The regatta"] = new Memory({
        name: "memory regatta name",
        description: "memory regatta desc",
    });
    memories["Old Brinejaw"] = new Memory({
        //from beating the guardian; in a later life, the harbourmaster tells the hero where its cave is ("brinejaw remember")
        name: "memory old brinejaw name",
        description: "memory old brinejaw desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Tidewise"] = new Achievement({
        name: "achievement tidewise name",
        description: "achievement tidewise desc",
        title: "achievement tidewise title",
        bonuses: {
            xp_multipliers: {
                Swimming: 1.1,
            }
        }
    });
    achievements["Brinejaw's bane"] = new Achievement({
        //the region's guardian (docs/world.md, W5)
        name: "achievement brinejaws bane name",
        description: "achievement brinejaws bane desc",
        title: "achievement brinejaws bane title",
        bonuses: {
            xp_multipliers: {
                Fishing: 1.15,
            }
        }
    });
    achievements["Freedom of Brinemouth"] = new Achievement({
        //Brinemouth reputation 1000
        name: "achievement freedom of brinemouth name",
        description: "achievement freedom of brinemouth desc",
        title: "achievement freedom of brinemouth title",
        bonuses: {
            xp_multipliers: {
                Haggling: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Artifact}) {
    //sea goods: cheap at the harbour, dear inland (market_demand above)
    item_templates["Sea salt"] = new OtherItem({
        name: "Sea salt",
        description: "A sack of coarse grey salt from the pans along the coast. Inland, where every barrel of meat needs it, it's worth a good deal more",
        value: 50,
        tags: {"sea goods": true},
    });
    item_templates["Southern spice"] = new OtherItem({
        name: "Southern spice",
        description: "A little box of red bark and black seeds from beyond the sea. Its smell fills the room as soon as you open it",
        value: 400,
        tags: {"sea goods": true},
    });
    item_templates["Smuggled brandy"] = new OtherItem({
        name: "Smuggled brandy",
        description: "A flask of strong brandy that never paid the harbour's duty. The innkeepers inland don't ask where it came from",
        value: 250,
        tags: {"sea goods": true},
    });
    item_templates["Coral comb"] = new OtherItem({
        name: "Coral comb",
        description: "A comb carved from red coral, brought by ship from warmer seas. Ladies in the town would pay a lot for one",
        value: 700,
        tags: {"sea goods": true},
    });
    //loot
    item_templates["Eel skin"] = new OtherItem({
        name: "Eel skin",
        description: "A long strip of slick grey skin. Dried, it makes the toughest laces and belts there are",
        value: 80,
    });
    item_templates["Gull feather"] = new OtherItem({
        name: "Gull feather",
        description: "A long white feather of a storm gull. Scribes in the old town cut them into quills",
        value: 70,
    });
    item_templates["Drowned locket"] = new OtherItem({
        name: "Drowned locket",
        description: "A silver locket from the great storm, green with salt. Inside, a lock of hair and a portrait the sea has almost washed away",
        value: 600,
    });
    item_templates["Tide pearl"] = new OtherItem({
        name: "Tide pearl",
        description: "A pearl the colour of the sea at dusk, which seems to swell and shrink with the tide. Priests of the tides prize them above gold",
        value: 2000,
    });
    item_templates["Brinejaw's fang"] = new Artifact({
        //the trophy of the region's guardian
        name: "Brinejaw's fang",
        description: "A fang of the old conger, as long as your hand and still sharp, with a harpoon's barb stuck in its root",
        value: 1500,
        tags: {unique: true, unsellable: true},
        stats: {
            strength: {
                multiplier: 1.1,
            },
            dexterity: {
                multiplier: 1.1,
            },
        }
    });
}

function dialogues({dialogues, DialogueComponent, Textline, DialogueAction}) {
    dialogues["harbourmaster"] = new DialogueComponent({
        //the harbourmaster: the tides, the sewers, the smugglers, and Old Brinejaw
        name: "harbourmaster",
        description: "harbourmaster description",
        textlines: {
            "hello": new Textline({
                name: "harbourmaster hello",
                text: "harbourmaster hello answ",
                rewards: {
                    textlines: [{dialogue: "harbourmaster", lines: ["tides", "sewers", "smugglers"]}],
                },
                locks_lines: ["hello"],
            }),
            "tides": new Textline({
                name: "harbourmaster tides",
                text: "harbourmaster tides answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Swimming: 200},
                },
                locks_lines: ["tides"],
            }),
            "sewers": new Textline({
                name: "harbourmaster sewers",
                text: "harbourmaster sewers answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Brinemouth sewers"}],
                },
                locks_lines: ["sewers"],
            }),
            "smugglers": new Textline({
                name: "harbourmaster smugglers",
                text: "harbourmaster smugglers answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Smugglers' caves"}],
                },
                locks_lines: ["smugglers"],
            }),
            "brinejaw": new Textline({
                //5 clears of the Lighthouse rocks
                name: "harbourmaster brinejaw",
                text: "harbourmaster brinejaw answ",
                is_unlocked: false,
                locks_lines: ["brinejaw"],
            }),
            "brinejaw remember": new Textline({
                //a later life (memory "Old Brinejaw"): the hero knows where the old conger's cave is
                name: "harbourmaster brinejaw remember",
                text: "harbourmaster brinejaw remember answ",
                display_conditions: {regression: {memories: {all: ["Old Brinejaw"]}}},
                rewards: {
                    locations: [{location: "Fight Old Brinejaw"}],
                },
                locks_lines: ["brinejaw remember", "brinejaw"],
            }),
        },
    });

    dialogues["fishmonger"] = new DialogueComponent({
        name: "fishmonger",
        description: "fishmonger description",
        textlines: {
            "hello": new Textline({
                name: "fishmonger hello",
                text: "fishmonger hello answ",
                rewards: {
                    textlines: [{dialogue: "fishmonger", lines: ["fish"]}],
                },
                locks_lines: ["hello"],
            }),
            "fish": new Textline({
                name: "fishmonger fish",
                text: "fishmonger fish answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Fishing: 300},
                },
                locks_lines: ["fish"],
            }),
        },
    });

    dialogues["shipwright"] = new DialogueComponent({
        name: "shipwright",
        description: "shipwright description",
        textlines: {
            "hello": new Textline({
                name: "shipwright hello",
                text: "shipwright hello answ",
                rewards: {
                    textlines: [{dialogue: "shipwright", lines: ["boats"]}],
                },
                locks_lines: ["hello"],
            }),
            "boats": new Textline({
                name: "shipwright boats",
                text: "shipwright boats answ",
                is_unlocked: false,
                rewards: {
                    rumours: ["River"],
                },
                locks_lines: ["boats"],
            }),
        },
    });

    dialogues["tide priestess"] = new DialogueComponent({
        //the priestess of the temple of the tides: the offerings at the tide altar, and the drowned quarter
        name: "tide priestess",
        description: "tide priestess description",
        textlines: {
            "hello": new Textline({
                name: "tide priestess hello",
                text: "tide priestess hello answ",
                rewards: {
                    textlines: [{dialogue: "tide priestess", lines: ["offerings", "drowned"]}],
                },
                locks_lines: ["hello"],
            }),
            "offerings": new Textline({
                name: "tide priestess offerings",
                text: "tide priestess offerings answ",
                is_unlocked: false,
                rewards: {
                    flags: ["are_tide_blessings_unlocked"],
                },
                locks_lines: ["offerings"],
            }),
            "drowned": new Textline({
                name: "tide priestess drowned",
                text: "tide priestess drowned answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Drowned quarter"}],
                },
                locks_lines: ["drowned"],
            }),
        },
    });

    dialogues["brinemouth guild clerk"] = new DialogueComponent({
        name: "brinemouth guild clerk",
        description: "brinemouth guild clerk description",
        textlines: {
            "hello": new Textline({
                name: "brinemouth guild clerk hello",
                text: "brinemouth guild clerk hello answ",
                locks_lines: ["hello"],
            }),
        },
    });

    dialogues["sailors' rest keeper"] = new DialogueComponent({
        name: "sailors' rest keeper",
        description: "sailors' rest keeper description",
        textlines: {
            "hello": new Textline({
                name: "sailors' rest keeper hello",
                text: "sailors' rest keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "sailors' rest keeper", lines: ["isles", "regatta"]}],
                },
                locks_lines: ["hello"],
            }),
            "isles": new Textline({
                name: "sailors' rest keeper isles",
                text: "sailors' rest keeper isles answ",
                is_unlocked: false,
                locks_lines: ["isles"],
            }),
            "regatta": new Textline({
                name: "sailors' rest keeper regatta",
                text: "sailors' rest keeper regatta answ",
                is_unlocked: false,
                locks_lines: ["regatta"],
            }),
        },
    });

    //the tide altar, in the temple of the tides: offerings give the blessing of the moon phase, like the altar of the town's temple
    //(rewards.blessing, grant_blessing() in main.js), once the priestess explained them and while no blessing is active
    const offering_display = {flags: ["are_tide_blessings_unlocked"], effect_groups: {inactive: "blessing"}};
    const offering = (id, tier, start_conditions) => new DialogueAction({
        action_id: `tide altar offer ${id}`,
        is_unlocked: true,
        repeatable: true,
        starting_text: `tide altar ${id}`,
        description: "",
        action_text: "",
        success_text: `tide altar ${id} answ`,
        failure_texts: {
            unable_to_begin: [`tide altar ${id} not`],
        },
        display_conditions: offering_display,
        start_conditions,
        attempt_duration: 0,
        success_chances: [1],
        rewards: {
            blessing: {tier},
        },
    });
    dialogues["tide altar"] = new DialogueComponent({
        name: "tide altar",
        description: "tide altar description",
        textlines: {
            "closer look": new Textline({
                name: "tide altar look",
                text: "tide altar look answ",
            }),
            "wait": new Textline({
                name: "tide altar wait",
                text: "tide altar wait answ",
                display_conditions: {flags: ["are_tide_blessings_unlocked"], effect_groups: {active: "blessing"}},
            }),
        },
        actions: {
            "fish": offering("fish", 1, {items_by_material_type: {"medium fish": {count: 3, remove_on_success: true}}}),
            "pearl": offering("pearl", 2, {items_by_id: {"Tide pearl": {count: 1, remove_on_success: true}}}),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Brinemouth fishmonger"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Fish skewer", count: [3, 8]}),
                new TradeItem({item_name: "Fried fish", count: [2, 6]}),
                new TradeItem({item_name: "Fish steak", count: [1, 4], chance: 0.7}),
                new TradeItem({item_name: "Crab bisque", count: [1, 3], chance: 0.5}),
                new TradeItem({item_name: "Clam broth", count: [1, 3], chance: 0.5}),
                new TradeItem({item_name: "Wooden fishing pole", count: [1], quality: [90, 120], chance: 0.7}),
                new TradeItem({item_name: "Ash wood fishing pole", count: [1], quality: [80, 110], chance: 0.4}),
            ],
        }),
    ];
    inventory_templates["Brinemouth importer"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Sea salt", count: [5, 15]}),
                new TradeItem({item_name: "Southern spice", count: [1, 4], chance: 0.8}),
                new TradeItem({item_name: "Coral comb", count: [1, 2], chance: 0.5}),
                new TradeItem({item_name: "Clear sapphire", count: [1], chance: 0.3}),
                new TradeItem({item_name: "Waystone shard", count: [1], chance: 0.1}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["brinemouth fishmonger"] = new TraderComponent({
        inventory_template: "Brinemouth fishmonger",
        is_unlocked: true,
        trade_text: "Buy from the fishmonger",
        profit_margin: 2,
    });
    traders["brinemouth importer"] = new TraderComponent({
        //a small margin: the sea goods are worth carrying inland
        inventory_template: "Brinemouth importer",
        is_unlocked: true,
        trade_text: "See what the ships brought in",
        profit_margin: 1.3,
    });
}

const npcs = [
    {id: "harbourmaster", name: "harbourmaster", dialogue: "harbourmaster"},
    {id: "brinemouthImporter", name: "importer", trader: "brinemouth importer"},
    {id: "fishmonger", name: "fishmonger", dialogue: "fishmonger", trader: "brinemouth fishmonger"},
    {id: "shipwright", name: "shipwright", dialogue: "shipwright"},
    {id: "tidePriestess", name: "priestess of the tides", dialogue: "tide priestess"},
    {id: "brinemouthGuildClerk", name: "guild clerk", dialogue: "brinemouth guild clerk"},
    {id: "sailorsRestKeeper", name: "keeper of the Sailors' rest", dialogue: "sailors' rest keeper"},
];

const interactables = [
    {id: "tideAltar", name: "the tide altar", dialogue: "tide altar"},
];

//the ways that the sea covers at high tide (tides.js)
const at_low_tide = {start_conditions: {tide: "low"}, conditions_text: "only at low tide"};

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting, LocationActivity,
                    LocationGatheringActivity, GameAction, config, get_tide_text}) {
    locations["Old town"] = new SafeLocation({
        connected_locations: [{location: locations["Crossroads inn"], custom_text: "Take the Kingsway back to the [Crossroads inn]", travel_time: 1080}],
        description: "Brinemouth's old town: steep streets of grey stone that run down to the sea, a temple of the tides with green copper domes, "
                    + "and a branch of the adventurers' guild in a former customs house. The lower streets have been under water since the great storm",
        name: "Old town",
        region: "Brinemouth",
        market_region: "Brinemouth",
        is_unlocked: true,
        npcs: ["tidePriestess", "brinemouthGuildClerk"],
        interactables: ["tideAltar"],
        getBackgroundNoises: function() {
            return ["*The temple bells ring for the turn of the tide*", "*Gulls fight over something in the gutter*", "*A clerk hurries past with an armful of ledgers*"];
        },
    });
    locations["Crossroads inn"].connected_locations.push({location: locations["Old town"], custom_text: "Follow the Kingsway to [Brinemouth]", travel_time: 1080, azimuth: 90});

    locations["Harbour"] = new SafeLocation({
        connected_locations: [{location: locations["Old town"], custom_text: "Climb up to the [Old town]", travel_time: 20}],
        description: "Quays of black stone where the river meets the sea, crowded with ships from everywhere: fishing boats, river packets, "
                    + "and tall merchantmen unloading salt, spice and coral. The harbourmaster's office overlooks it all",
        name: "Harbour",
        region: "Brinemouth",
        market_region: "Brinemouth",
        is_unlocked: true,
        npcs: ["harbourmaster", "brinemouthImporter"],
        getBackgroundNoises: function() {
            return ["*Dockers sing as they haul a crate up from a hold*", "*A ship's bell rings across the water*", "*The smell of tar and fish is everywhere*", "*A sailor curses in a language you don't know*"];
        },
    });
    locations["Old town"].connected_locations.push({location: locations["Harbour"], custom_text: "Go down to the [Harbour]", travel_time: 20, azimuth: -90});

    locations["Fish market"] = new SafeLocation({
        connected_locations: [{location: locations["Harbour"], custom_text: "Go back to the [Harbour]", travel_time: 10}],
        description: "A long hall open to the sea wind, with tables of fish, crabs and eels still twitching, and fishwives who shout the prices "
                    + "louder than the gulls",
        name: "Fish market",
        region: "Brinemouth",
        market_region: "Brinemouth",
        is_unlocked: true,
        npcs: ["fishmonger"],
        getBackgroundNoises: function() {
            return ["\"Fresh mackerel! Caught this morning!\"", "*A fishwife guts a fish in three quick strokes*", "*A cat steals a sprat and runs*"];
        },
    });
    locations["Harbour"].connected_locations.push({location: locations["Fish market"], custom_text: "Go to the [Fish market]", travel_time: 10, azimuth: 0});

    locations["Shipwrights' yard"] = new SafeLocation({
        connected_locations: [{location: locations["Harbour"], custom_text: "Go back to the [Harbour]", travel_time: 15}],
        description: "Slipways where ships are built and mended, smelling of pitch and fresh wood. The river packet and the Kingsway coach both "
                    + "leave from the yard's gate",
        name: "Shipwrights' yard",
        region: "Brinemouth",
        is_unlocked: true,
        npcs: ["shipwright"],
        getBackgroundNoises: function() {
            return ["*Mallets ring on wooden pegs*", "*A saw rasps through a plank*", "*Pitch bubbles in a cauldron*"];
        },
    });
    locations["Harbour"].connected_locations.push({location: locations["Shipwrights' yard"], custom_text: "Go to the [Shipwrights' yard]", travel_time: 15, azimuth: 150});

    locations["Sailors' rest"] = new SafeLocation({
        connected_locations: [{location: locations["Harbour"], custom_text: "Go back out to the [Harbour]", travel_time: 5}],
        description: "An inn on the quay with low beams hung with nets and lanterns. Sailors between two ships rent its rooms by the night",
        name: "Sailors' rest",
        region: "Brinemouth",
        is_unlocked: true,
        npcs: ["sailorsRestKeeper"],
        housing: new LocationHousing({
            sleeping_xp_per_tick: 3,
            text_to_sleep: "sleep text inn",
            rent: {price: 600, nights: 3},
        }),
        getBackgroundNoises: function() {
            return ["*Someone plays a squeezebox, badly*", "*A table of sailors roars with laughter*", "*The floor creaks like a deck*"];
        },
        temperature_range_modifier: 0.6,
        is_under_roof: true,
    });
    locations["Harbour"].connected_locations.push({location: locations["Sailors' rest"], custom_text: "Go into the [Sailors' rest]", travel_time: 5, azimuth: 60});

    locations["Harbour loft"] = new SafeLocation({
        connected_locations: [{location: locations["Harbour"], custom_text: "Go down to the [Harbour]", travel_time: 5}],
        description: "A loft over an old sail warehouse, with a big window on the harbour, a bed, a workbench and a cold hearth",
        name: "Harbour loft",
        region: "Brinemouth",
        is_unlocked: false,
        property: new LocationProperty({
            price: 60000,
            sold_at: "Harbour",
            sale_description: "A loft over an old sail warehouse on the quay, with a bed, a workbench and a hearth; the warehouse below could take a forge",
            upgrades: ["Dockside forge", "Feather bed"],
        }),
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 6,
            text_to_sleep: "sleep text bed",
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft loft",
            tiers: {
                crafting: 2,
                cooking: 2,
                forging: 1,
                smelting: 1,
            }
        }),
        getBackgroundNoises: function() {
            return ["*Waves slap against the quay below*", "*Ropes creak on the ships moored outside*", "*Gulls walk on the roof*"];
        },
        temperature_range_modifier: 0.4,
        is_under_roof: true,
    });
    locations["Harbour"].connected_locations.push({location: locations["Harbour loft"], custom_text: "Go up to your [Harbour loft]", travel_time: 5});

    locations["Lighthouse point"] = new SafeLocation({
        connected_locations: [{location: locations["Harbour"], custom_text: "Walk back along the shore to the [Harbour]", travel_time: 60}],
        //the place is drawn again when the tide turns (check_tide_turn() in main.js), as its ways open and close
        getDescription: function() {
            return "A spit of rock at the mouth of the harbour, under a lighthouse of white stone. At low tide the sea draws back from the rocks "
                    + `below, and the mouths of caves appear in the cliff. ${get_tide_text()}`;
        },
        name: "Lighthouse point",
        region: "Brinemouth",
        is_unlocked: true,
        getBackgroundNoises: function() {
            return ["*Waves boom against the rocks*", "*The lighthouse lamp turns overhead*", "*Storm gulls shriek over the cliff*"];
        },
    });
    locations["Harbour"].connected_locations.push({location: locations["Lighthouse point"], custom_text: "Walk out to [Lighthouse point]", travel_time: 60, azimuth: -30});

    locations["Brinemouth sewers"] = new CombatZone({
        description: "Tunnels of old brick under the old town, half flooded with every tide, where rats and eels grow fat on what the city throws away",
        enemies_list: [{enemy: "Bilge rat", weight: 2}, {enemy: "Sewer eel", weight: 1.2}],
        types: [{type: "dark", stage: 1, xp_gain: 3}, {type: "narrow", stage: 1, xp_gain: 3}],
        enemy_count: 30,
        enemy_group_size: [2, 4],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Brinemouth sewers",
        leave_text: "Climb back up to the streets",
        parent_location: locations["Old town"],
        first_reward: {
            xp: 2000,
            reputation: {Brinemouth: 20},
        },
        repeatable_reward: {
            xp: 1000,
        },
    });
    locations["Old town"].connected_locations.push({location: locations["Brinemouth sewers"], custom_text: "Climb down into the [Brinemouth sewers]", travel_time: 30});

    locations["Drowned quarter"] = new CombatZone({
        description: "The lower streets of the old town, flooded since the great storm: roofs and chimneys stick out of the water, and the dead of the storm walk the drowned streets",
        enemies_list: [
            {enemy: "Drowned sailor", weight: 2},
            {enemy: "Tidecaller", weight: 0.4},
            {enemy: "Tidecaller", weight: 1, conditions: {hours: {from: 20, to: 4}}},
        ],
        types: [{type: "wet", stage: 1, xp_gain: 5}, {type: "dark", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned quarter",
        leave_text: "Wade back up to dry streets",
        parent_location: locations["Old town"],
        first_reward: {
            xp: 5000,
            reputation: {Brinemouth: 30},
        },
        repeatable_reward: {
            xp: 2500,
        },
    });
    locations["Old town"].connected_locations.push({location: locations["Drowned quarter"], custom_text: "Wade into the [Drowned quarter]", travel_time: 20});

    locations["Smugglers' caves"] = new CombatZone({
        description: "Caves under the lighthouse that the sea fills at high tide. At low tide, boats slip in without lights, and the smugglers unload",
        enemies_list: [{enemy: "Smuggler", weight: 2}, {enemy: "Drowned sailor", weight: 0.4}],
        types: [{type: "dark", stage: 1, xp_gain: 4}, {type: "wet", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Smugglers' caves",
        leave_text: "Get out before the tide comes in",
        parent_location: locations["Lighthouse point"],
        first_reward: {
            xp: 4000,
            reputation: {Brinemouth: 30},
        },
        repeatable_reward: {
            xp: 2000,
        },
    });
    locations["Lighthouse point"].connected_locations.push({location: locations["Smugglers' caves"], custom_text: "Climb down into the [Smugglers' caves]", travel_time: 30, ...at_low_tide});

    locations["Lighthouse rocks"] = new CombatZone({
        description: "The rocks below the lighthouse, uncovered at low tide, slippery with weed and loud with the nests of storm gulls",
        enemies_list: [{enemy: "Storm gull", weight: 2}, {enemy: "River crab", weight: 0.8}],
        types: [{type: "open", stage: 2, xp_gain: 4}, {type: "wet", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [2, 4],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Lighthouse rocks",
        leave_text: "Climb back up to the lighthouse",
        parent_location: locations["Lighthouse point"],
        first_reward: {
            xp: 4000,
            reputation: {Brinemouth: 20},
        },
        repeatable_reward: {
            xp: 2000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 5,
                locations: [{location: "Fight Old Brinejaw"}],
                textlines: [{dialogue: "harbourmaster", lines: ["brinejaw"]}],
            },
        ],
    });
    locations["Lighthouse point"].connected_locations.push({location: locations["Lighthouse rocks"], custom_text: "Go down onto the [Lighthouse rocks]", travel_time: 20, ...at_low_tide});

    locations["Fight Old Brinejaw"] = new ChallengeZone({
        //the region's guardian (C+): one fight per loop, like the other guardians
        description: "At the bottom of the rocks, a sea cave opens at the lowest of the tide. Something huge moves in the water inside",
        enemy_count: 1,
        types: [{type: "wet", stage: 1, xp_gain: 6}, {type: "aquatic", stage: 1, xp_gain: 6}],
        enemies_list: ["Old Brinejaw"],
        is_unlocked: false,
        name: "Fight Old Brinejaw",
        leave_text: "Scramble back up the rocks",
        parent_location: locations["Lighthouse point"],
        first_reward: {
            xp: 8000,
        },
        repeatable_reward: {
            items: ["Brinejaw's fang"],
            achievements: ["Brinejaw's bane"],
            memories: ["Old Brinejaw"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        start_conditions: {tide: "low"}, //the cave is under water at high tide
        unlock_text: "The gulls are gone from the rocks, and in the cave below, something old has woken up. Its cave only opens at low tide",
    });
    locations["Lighthouse point"].connected_locations.push({location: locations["Fight Old Brinejaw"], custom_text: "Go into the [sea cave]", travel_time: 30});

    locations["Harbour"].activities = {
        "fishing": new LocationGatheringActivity({
            activity_name: "fishing",
            starting_text: "Fish from the end of the pier",
            skill_xp_per_tick: 4,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Minnow", ammount: [[1, 2], [2, 4]], chance: [0.3, 0.9]},
                    {name: "Mackerel shark", chance: [0.05, 0.35]},
                ],
                time_period: [90, 30],
                skill_required: [15, 30],
            },
            require_tool: true,
        }),
    };

    locations["Lighthouse point"].activities = {
        "swimming": new LocationActivity({
            activity_name: "swimming",
            starting_text: "Swim in the cove below the lighthouse",
            infinite: false,
            availability_seasons: ["Spring", "Summer", "Autumn"],
            skill_xp_per_tick: 6,
            is_unlocked: true,
            applied_effects: [{effect: "Wet", duration: 30}],
        }),
        "tide pools": new LocationGatheringActivity({
            //found by exploring the point ("The tide pools")
            activity_name: "digging",
            starting_text: "Dig for clams in the tide pools",
            skill_xp_per_tick: 6,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Clam", ammount: [[1, 3], [2, 4]], chance: [0.4, 1.0]}],
                time_period: [60, 20],
                skill_required: [10, 25],
            },
            require_tool: true,
        }),
    };

    //contests of the regatta ("The regatta" world event): only while it lasts; the first win of each gives money and a gem
    const regatta_contest = ({action_id, starting_text, description, action_text, success_text, random_loss, conditional_loss, success_conditions, rewards}) => new GameAction({
        action_id, starting_text, description, action_text, success_text,
        failure_texts: {random_loss, conditional_loss},
        is_unlocked: true,
        display_conditions: {world_events: {active: "The regatta"}},
        success_conditions,
        attempt_duration: 15,
        success_chances: [0.3, 0.9],
        rewards,
    });
    locations["Harbour"].actions = {
        "regatta rowing": regatta_contest({
            action_id: "regatta rowing",
            starting_text: "Row in the regatta",
            description: "Crews of six race across the harbour and back. One of them is a rower short. The prize is three silver and a sapphire",
            action_text: "Rowing for all you're worth",
            success_text: "Your boat crosses the line half a length ahead. The crew lifts you on their shoulders",
            random_loss: ["Another boat pulls ahead in the last strokes"],
            conditional_loss: ["Your oar keeps catching the water wrong, and the boat drifts sideways"],
            success_conditions: [{stats: {strength: 60}}, {stats: {strength: 150}}],
            rewards: {money: 3000, items: ["Polished sapphire"]},
        }),
        "regatta swim": regatta_contest({
            action_id: "regatta swim",
            starting_text: "Swim the harbour race",
            description: "Swimmers race from the lighthouse to the fish market quay. The prize is three silver and an emerald",
            action_text: "Swimming through the swell",
            success_text: "You touch the quay first, and the crowd on the fish market roars",
            random_loss: ["A wave pushes you off course right before the quay"],
            conditional_loss: ["The cold and the swell are too much for you. A boat fishes you out"],
            success_conditions: [{skills: {Swimming: 15}}, {skills: {Swimming: 40}}],
            rewards: {money: 3000, items: ["Polished emerald"]},
        }),
        "regatta knots": regatta_contest({
            action_id: "regatta knots",
            starting_text: "Try the knot-tying contest",
            description: "Old sailors judge who can tie the ten knots of the harbour fastest. The prize is three silver and a topaz",
            action_text: "Tying knots",
            success_text: "Your last knot holds when the judge tugs at it, and you're the fastest by far",
            random_loss: ["Your bowline slips at the last moment"],
            conditional_loss: ["Your fingers fumble every knot. The old sailors laugh"],
            success_conditions: [{stats: {dexterity: 60}}, {stats: {dexterity: 150}}],
            rewards: {money: 3000, items: ["Polished topaz"]},
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The regatta"] = new WorldEvent({
        //three contests at the Harbour (locations above), only while it lasts
        name: "world event regatta name",
        description: "world event regatta desc",
        notice_text: "world event regatta notice",
        witness_text: "world event regatta witness",
        start: {year: 999, month: 6, day: 14, hour: 10, minute: 0},
        duration: 600,
        location_id: "Harbour",
        memory: "The regatta",
        noticed_from: "location",
    });
}

function exploration({add_site}) {
    add_site("Harbour", [
        {id: "harbour old wall", name: "The old harbour wall", kind: "lore", effort: 90,
         text: "Under the weed of the oldest quay, marks cut in the stone: the height of every great tide since the harbour was built. "
             + "The highest, from the great storm, is above your head"},
        {id: "harbour bottle", name: "A message in a bottle", kind: "item", effort: 200,
         target: [{item: "Sea salt", count: 5}],
         text: "Wedged between two piles of the pier, a bottle with a letter in it, and a little purse: a sailor's last wages, sent home and never delivered",
         rewards: {money: 800}},
    ]);
    add_site("Old town", [
        {id: "old town great storm", name: "The night of the great storm", kind: "lore", effort: 150,
         text: "In the temple, a fresco of the great storm: the sea standing up like a wall, the lower town going under, and a priestess "
             + "on the temple steps, singing to the waves. The priestess of the fresco looks like the shade that sings in the drowned quarter"},
        {id: "old town merchant chest", name: "A drowned merchant's chest", kind: "item", effort: 320,
         conditions: {skills: {Swimming: 15}}, conditions_text: "it lies in a flooded cellar (Swimming 15)",
         target: [{item: "Clear sapphire", count: 1}, {item: "Coral comb", count: 1}],
         text: "In a flooded cellar of the lower streets, an iron-bound chest that the storm never opened",
         rewards: {money: 2000}},
    ]);
    add_site("Lighthouse point", [
        {id: "lighthouse tide pools", name: "The tide pools", kind: "resource", effort: 240, target: "tide pools",
         text: "Behind the point, a stretch of pools that the tide fills and empties twice a day, full of clams"},
        {id: "lighthouse wreck", name: "The wreck under the point", kind: "item", effort: 600, deep: true,
         conditions: {skills: {Swimming: 40}}, conditions_text: "a wreck far below the surface (Swimming 40)",
         target: [{item: "Brilliant sapphire", count: 1}, {item: "Tide pearl", count: 1}],
         text: "Deep below the point, the wreck of a merchantman that the lighthouse came too late for. Its strongroom is still shut",
         rewards: {money: 8000}},
    ]);
}

function passages({add_passage, Passage}) {
    //the river packet: from the harbour up the river to the Riverbank twice a week, and back down, faster with the current
    add_passage(new Passage({
        id: "river packet up",
        name: "the river packet",
        kind: "ship",
        from: "Shipwrights' yard",
        to: "Riverbank",
        fare: 800,
        duration: 900,
        departures: {days_of_week: ["Tue", "Sat"], hours: [8]},
        description: "A broad-bellied packet boat, towed by horses along the bank where the current is strong, up to the Riverbank.",
    }));
    add_passage(new Passage({
        id: "river packet down",
        name: "the river packet",
        kind: "ship",
        from: "Riverbank",
        to: "Shipwrights' yard",
        fare: 800,
        duration: 600,
        departures: {days_of_week: ["Wed", "Sun"], hours: [9]},
        description: "The packet boat drifts back down to Brinemouth with the current, loaded with flour and timber.",
    }));
    //the Kingsway coach: from the town square to Brinemouth twice a week (the toll is in the fare), and back
    add_passage(new Passage({
        id: "kingsway coach",
        name: "the Kingsway coach",
        kind: "wagon",
        from: "Town square",
        to: "Shipwrights' yard",
        fare: 1500,
        duration: 1500,
        departures: {days_of_week: ["Mon", "Thu"], hours: [6]},
        description: "The mail coach to Brinemouth's shipwrights' gate, with four horses changed at the Crossroads inn.",
    }));
    add_passage(new Passage({
        id: "kingsway coach back",
        name: "the Kingsway coach",
        kind: "wagon",
        from: "Shipwrights' yard",
        to: "Town square",
        fare: 1500,
        duration: 1500,
        departures: {days_of_week: ["Tue", "Fri"], hours: [6]},
        description: "The mail coach back to the town, leaving from the shipwrights' gate.",
    }));
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the guild's branch in the old town (docs/world.md, W5)
        id: "Adventurers' guild (Brinemouth)",
        name: "board guild brinemouth",
        location_id: "Old town",
        guild_id: "Adventurer",
        region: "Brinemouth",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {Brinemouth: 5}, ...data, board: "Adventurers' guild (Brinemouth)"});
    guild({id: "guild brinemouth sewers", rank: 2, kind: "kill", target: {enemies: ["Bilge rat", "Sewer eel"]}, count: [10, 20], per_unit: {money: 80, guild_xp: 30}});
    guild({id: "guild brinemouth eel skins", rank: 2, kind: "deliver", target: {item: "Eel skin"}, count: [5, 10], per_unit: {money: 100, guild_xp: 40}});
    guild({id: "guild brinemouth survey", rank: 2, kind: "survey", target: {region: "Brinemouth"}, count: [2, 4], per_unit: {money: 300, guild_xp: 40}});
    guild({id: "guild brinemouth drowned", rank: 3, kind: "kill", target: {enemies: ["Drowned sailor"]}, count: [8, 15], per_unit: {money: 300, guild_xp: 100}});
    guild({id: "guild brinemouth smugglers", rank: 3, kind: "kill", target: {enemies: ["Smuggler"]}, count: [8, 15], per_unit: {money: 280, guild_xp: 100}});
    guild({id: "guild brinemouth gulls", rank: 3, kind: "kill", target: {enemies: ["Storm gull"]}, count: [8, 15], per_unit: {money: 250, guild_xp: 90}});
    guild({id: "guild brinemouth feathers", rank: 3, kind: "deliver", target: {item: "Gull feather"}, count: [6, 12], per_unit: {money: 100, guild_xp: 60}});
    guild({id: "guild bounty tidecaller", rank: 3, kind: "kill", target: {enemies: ["Tidecaller"]}, count: [2, 3], per_unit: {money: 1500, guild_xp: 400}, weight: 0.3});
    guild({id: "guild brinemouth pearls", rank: 4, kind: "deliver", target: {item: "Tide pearl"}, count: [1, 2], per_unit: {money: 2500, guild_xp: 600}});

    add_board(new ContractBoard({
        //the fishmonger's commissions: fish of a quality, for a hero who can fish
        id: "fishmonger",
        name: "board fishmonger",
        location_id: "Fish market",
        npc_id: "fishmonger",
        region: "Brinemouth",
        refresh: "commission",
        conditions: {skills: {Fishing: 5}},
        gifts: [{items: ["Ash wood fishing pole"]}, {items: [{item: "Fish steak", count: 5}]}, {items: ["Tide pearl"]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {Brinemouth: 5}, ...data, board: "fishmonger", kind: "deliver"});
    commission({id: "fishmonger minnows", target: {item: "Minnow"}, count: [10, 20], conditions: {skills: {Fishing: 5}}});
    commission({id: "fishmonger pike", target: {item: "Pike"}, count: [3, 6], conditions: {skills: {Fishing: 10}}});
    commission({id: "fishmonger mackerel sharks", target: {item: "Mackerel shark"}, count: [2, 5], conditions: {skills: {Fishing: 15}}});
}

function property_upgrades({property_upgrades, PropertyUpgrade}) {
    property_upgrades["Dockside forge"] = new PropertyUpgrade({
        //makes the Harbour loft a tier 4 forge and furnace (its station has 1 of each; docs/world.md, W5)
        name: "Dockside forge",
        description: "A forge and a furnace in the warehouse under the loft, with a chimney through the roof and the sea wind for a bellows",
        price: 40000,
        materials: [{material_type: "stone brick", count: 30}, {item_id: "Iron ingot", count: 20}],
        effects: {
            crafting_tiers: {forging: 3, smelting: 3},
        },
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the harbourmaster's list of dockhands between ships: fishers, and diggers for the mudflats; natives of the region, faster there and heedless of its hazards
    worker_names["Brinemouth"] = {
        names: ["Arlo", "Bree", "Cormac", "Delphine", "Ewan", "Fiora", "Gil", "Hollis", "Ines", "Jarl", "Kittie", "Loic"],
        family_names: ["Saltash", "Tarrant", "Keelson", "Wherry", "Brackley", "Netley"],
    };
    worker_halls["Harbour hands"] = new WorkerHall({
        id: "Harbour hands",
        npc: "harbourmaster",
        location: "Harbour",
        region: "Brinemouth",
        grades: {from: "D", to: "C"},
        skills: ["Fishing", "Digging"],
        natives: true,
        reputation_region: "Brinemouth",
    });
}

export default {
    id: "Brinemouth",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, dialogues, inventory_templates, traders,
    npcs, interactables, locations, world_events, exploration, passages, contracts, property_upgrades,
    worker_halls: add_worker_halls,
};
