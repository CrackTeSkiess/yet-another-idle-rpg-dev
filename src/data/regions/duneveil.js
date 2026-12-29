"use strict";

/*
    Duneveil (docs/world.md, W7): a desert two days south of the Town farms, classes C to B

    the way: the desert road from the Town farms is closed to a stranger; the desert guide waiting at the farms takes a hero across for a
    fee ("hire", the flag has_desert_guide, for this life), and a hero with Heat resistance 15, or who remembers the road ("The desert
    road", the well-keeper's map), needs nobody; the spice caravan comes back from Mirage well to the Town square every week, and takes
    passengers out once the oasis knows them (Duneveil reputation 100)

    Mirage well is the hub (the well-keeper, the water-seller, the spice merchant, the glassblower and the guild's branch), with the
    caravanserai (an inn) and the Shaded courtyard (a property, whose "Sun kiln" makes it a tier 5 kiln); salt is raked from the pan and
    sage cut in the oasis gardens; the Glass flats, a half day out, give sand for glass and, rarely, sunglass (the region's material: the
    glassblower teaches the "Sunglass lens", the water-seller the "Cooling draught")

    the twist is the climate (Region's climate, weather.js): scorching days (the location type "scorching", only while it's hot, which
    Heat resistance lightens and heat tolerance puts off: a sun hat, water, a cooling draught), cold nights (the cold statuses), no rain,
    and sandstorms on two days of every nine, when the dust devils come out on the Sandsea, the worms rise, and gathering and exploring
    are slower; the Buried city is cool under the sand

    zones: the Red dunes and Scorpion rocks (C), the Sandsea (B), the Buried city's gate, halls and Sunken palace (B, the palace starts
    over when the hero leaves it), and the guardian, the Sun-eaten king (B+), after 3 clears of the palace

    events: "The great caravan" (25/06/999, in summer, three days at Mirage well: rare goods), "The autumn rains" (05/09/999, in autumn, a
    week: it rains in the desert, and the oasis gardens bloom with rainbloom, found nowhere else); the calendar's seasons are months 1–3
    spring, 4–6 summer, 7–9 autumn, 10–12 winter (game_time.js), and the desert's winter days don't scorch
    the creatures are in data/bestiary/duneveil.js; the texts are in the "duneveil" section of locales/english.js
*/

const region = {
    id: "Duneveil",
    name: "region duneveil name",
    description: "region duneveil desc",
    classes: {from: "C", to: "B"},
    hub: "Mirage well",
    first_visit_souls: true,
    charted_memory: "Charted duneveil",
    charted_achievement: "Sand-walker",
    achievements: ["Sand-walker", "Sunbreaker", "Friend of the wells"],
    //hot days, cold nights, mild seasons, no rain but the week of the autumn rains, and sandstorms on two days of every nine, from 10:00 to
    //20:00 (weather.js)
    climate: {
        temperature: 13,
        season_scale: 0.4,
        day_scale: 3,
        dry: true,
        sandstorms: {cycle: 9, days: [2, 6], hours: {from: 10, to: 20}},
        rain_events: ["The autumn rains"],
    },
};

const reputation_tiers = {
    Duneveil: [
        {
            message: "The water-sellers of Mirage well greet you by name, and one presses a few full waterskins into your hands",
            rewards: {items: [{item: "Waterskin", count: 5}]},
        },
        {
            message: "The oasis council counts you as one of its own. The owner of the Shaded courtyard lowers the price",
            property_discount: 0.1,
        },
        {
            message: "The caravan masters drink mint tea with you in the caravanserai, and the eldest gives you a stone from beyond the sands",
            property_discount: 0.15,
            rewards: {items: [{item: "Brilliant topaz", count: 1}]},
        },
        {
            message: "The well-keeper gives you a key to the old cistern: in Duneveil, there's no greater honour",
            property_discount: 0.2,
            rewards: {achievements: ["Friend of the wells"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Duneveil": ["Town"],
};

const market_demand = {
    //there are no trees in the desert, and every bite of food comes by caravan; spice, salt and glass are what it sends away
    "Duneveil": [
        {material_types: ["raw wood", "wood"], multiplier: 1.3},
        {tags: ["food"], multiplier: 1.2},
        {tags: ["desert goods"], multiplier: 0.8},
    ],
    //in the town and by the sea, the desert's goods are dear
    "Town": [{tags: ["desert goods"], multiplier: 1.3}],
    "Brinemouth": [{tags: ["desert goods"], multiplier: 1.2}],
    "Kingsway": [{tags: ["desert goods"], multiplier: 1.15}],
};

function memories({memories, Memory}) {
    memories["Charted duneveil"] = new Memory({
        name: "memory charted duneveil name",
        description: "memory charted duneveil desc",
    });
    memories["The desert road"] = new Memory({
        //the well-keeper's map ("wells"): in a later life, the desert road is open without a guide
        name: "memory desert road name",
        description: "memory desert road desc",
    });
    memories["The Sun-eaten king"] = new Memory({
        //from beating the guardian; in a later life, the well-keeper opens the way to the Buried city at once ("king remember")
        name: "memory sun-eaten king name",
        description: "memory sun-eaten king desc",
    });
    memories["The great caravan"] = new Memory({
        name: "memory great caravan name",
        description: "memory great caravan desc",
    });
    memories["The autumn rains"] = new Memory({
        name: "memory autumn rains name",
        description: "memory autumn rains desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Sand-walker"] = new Achievement({
        //every secret of Duneveil charted
        name: "achievement sand-walker name",
        description: "achievement sand-walker desc",
        title: "achievement sand-walker title",
        bonuses: {
            xp_multipliers: {
                "Heat resistance": 1.1,
            }
        }
    });
    achievements["Sunbreaker"] = new Achievement({
        //the region's guardian
        name: "achievement sunbreaker name",
        description: "achievement sunbreaker desc",
        title: "achievement sunbreaker title",
        bonuses: {
            xp_multipliers: {
                "Heat resistance": 1.15,
            }
        }
    });
    achievements["Friend of the wells"] = new Achievement({
        //Duneveil reputation 1000
        name: "achievement friend of the wells name",
        description: "achievement friend of the wells desc",
        title: "achievement friend of the wells title",
        bonuses: {
            xp_multipliers: {
                Haggling: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, UsableItem, Artifact}) {
    //desert goods: cheap in Mirage well, dear in the town and by the sea (market_demand above)
    item_templates["Desert spice"] = new OtherItem({
        name: "Desert spice",
        description: "A pouch of red powder ground from a root that only grows under the dunes. The town's cooks swear by it",
        value: 350,
        tags: {"desert goods": true},
    });
    item_templates["Rock salt"] = new OtherItem({
        name: "Rock salt",
        description: "A block of pink salt cut from the crust of the salt pan, cleaner than any sea salt",
        value: 45,
        tags: {"desert goods": true},
    });
    item_templates["Sunglass"] = new OtherItem({
        //the region's material (docs/world.md): gathered on the Glass flats, or from glassback beetles and dust devils
        name: "Sunglass",
        description: "A shard of clear yellow glass that the sun and the lightning fused from the sand of the flats. It's warm to the touch, even at night",
        value: 300,
        tags: {"desert goods": true},
    });
    item_templates["Sunglass lens"] = new OtherItem({
        name: "Sunglass lens",
        description: "A lens ground from sunglass, that gathers the light into a point hot enough to light a fire. Scholars and glassblowers pay a fortune for one",
        value: 1300,
        tags: {"desert goods": true},
    });
    item_templates["Desert sage"] = new OtherItem({
        name: "Desert sage",
        description: "A grey, bitter herb from the oasis gardens. Chewed, it cools the mouth; brewed, it cools the blood",
        value: 40,
    });
    item_templates["Rainbloom"] = new OtherItem({
        //only after the autumn rains (world event), in the oasis gardens
        name: "Rainbloom",
        description: "A white flower that opens once a year, after the autumn rains, and wilts in a week. Healers far away would pay its weight in silver",
        value: 900,
    });
    item_templates["Waterskin"] = new UsableItem({
        name: "Waterskin",
        description: "A goatskin full of cool well water. In the desert, it's worth more than its weight in copper",
        value: 30,
        effects: [{effect: "Quenched", duration: 180}],
    });
    item_templates["Cooling draught"] = new UsableItem({
        name: "Cooling draught",
        description: "A pale green draught of desert sage that keeps the blood cool for hours under the sun",
        value: 300,
        effects: [{effect: "Cooled", duration: 300}],
    });
    //loot
    item_templates["Dune hide"] = new OtherItem({
        name: "Dune hide",
        description: "A sand-coloured hide, thin and tough. Desert folk make it into tents that keep the heat out",
        value: 150,
    });
    item_templates["Scorpion stinger"] = new OtherItem({
        name: "Scorpion stinger",
        description: "The black stinger of a giant scorpion, still full of venom. Alchemists handle it with tongs",
        value: 120,
    });
    item_templates["Sandworm tooth"] = new OtherItem({
        name: "Sandworm tooth",
        description: "A hooked tooth as long as a dagger, from the inner rows of a sandworm's mouth",
        value: 400,
    });
    item_templates["Mummy wrappings"] = new OtherItem({
        name: "Mummy wrappings",
        description: "Strips of yellow linen, stiff with resin and a thousand years of sand. Some say they cure anything, ground into a powder",
        value: 90,
    });
    item_templates["Grave goods"] = new OtherItem({
        name: "Grave goods",
        description: "A bracelet of gold and blue faience from the Buried city, meant to go with its owner into the next life",
        value: 700,
    });
    item_templates["Sun-eaten crown"] = new Artifact({
        //the trophy of the region's guardian
        name: "Sun-eaten crown",
        description: "The crown of the last king of the Buried city, a ring of gold rays, still warm with the sun he swallowed",
        value: 2000,
        tags: {unique: true, unsellable: true},
        stats: {
            intuition: {
                multiplier: 1.1,
            },
            max_health: {
                multiplier: 1.1,
            },
        }
    });
}

function effects({effect_templates, ActiveEffect}) {
    //water and the cooling draught put the heat off (heat tolerance raises the temperature at which a place scorches, weather.js); the
    //draught wins over water (a strictly higher group_tags value)
    effect_templates["Quenched"] = new ActiveEffect({
        name: "Quenched",
        effects: {
            stats: {
                heat_tolerance: {flat: 4},
            }
        },
        tags: {"buff": true},
        group_tags: {cooling: 1},
    });
    effect_templates["Cooled"] = new ActiveEffect({
        name: "Cooled",
        effects: {
            stats: {
                heat_tolerance: {flat: 8},
            }
        },
        tags: {"buff": true, "medicine": true},
        group_tags: {cooling: 2},
    });
    effect_templates["Sand viper venom"] = new ActiveEffect({
        name: "Sand viper venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -8},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {sand_viper_venom: 1},
    });
    effect_templates["Scorpion venom"] = new ActiveEffect({
        name: "Scorpion venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -12},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {scorpion_venom: 1},
    });
}

function dialogues({dialogues, DialogueComponent, Textline, DialogueAction, config}) {
    dialogues["desert guide"] = new DialogueComponent({
        //at the Town farms, waiting for a caravan: takes a first-life hero across the desert for a fee
        name: "desert guide",
        description: "desert guide description",
        textlines: {
            "hello": new Textline({
                name: "desert guide hello",
                text: "desert guide hello answ",
                rewards: {
                    textlines: [{dialogue: "desert guide", lines: ["desert", "heat"]}],
                    rumours: ["Duneveil"],
                },
                locks_lines: ["hello"],
            }),
            "desert": new Textline({
                name: "desert guide desert",
                text: "desert guide desert answ",
                is_unlocked: false,
                rewards: {
                    actions: [{dialogue: "desert guide", action: "hire"}],
                },
                locks_lines: ["desert"],
            }),
            "heat": new Textline({
                name: "desert guide heat",
                text: "desert guide heat answ",
                is_unlocked: false,
                locks_lines: ["heat"],
            }),
            "remember": new Textline({
                //a later life (memory "The desert road"): the hero knows the wells, and the guide knows it
                name: "desert guide remember",
                text: "desert guide remember answ",
                display_conditions: {regression: {memories: {all: ["The desert road"]}}},
                locks_lines: ["remember", "hello"],
            }),
        },
        actions: {
            "hire": new DialogueAction({
                action_id: "hire",
                is_unlocked: false,
                starting_text: "desert guide hire",
                description: "",
                action_text: "",
                success_text: "desert guide hire answ",
                display_conditions: {money: config.desert_guide_fee},
                success_conditions: [{money: {number: config.desert_guide_fee, remove: true}}],
                attempt_duration: 0,
                success_chances: [1],
                rewards: {
                    flags: ["has_desert_guide"],
                },
            }),
        },
    });

    dialogues["well-keeper"] = new DialogueComponent({
        //the keeper of Mirage well: the wells, the Buried city, and the Sun-eaten king
        name: "well-keeper",
        description: "well-keeper description",
        textlines: {
            "hello": new Textline({
                name: "well-keeper hello",
                text: "well-keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "well-keeper", lines: ["wells", "city"]}],
                },
                locks_lines: ["hello"],
            }),
            "wells": new Textline({
                //her map of the wells: in a later life, the desert road needs no guide
                name: "well-keeper wells",
                text: "well-keeper wells answ",
                is_unlocked: false,
                rewards: {
                    memories: ["The desert road"],
                },
                locks_lines: ["wells"],
            }),
            "city": new Textline({
                name: "well-keeper city",
                text: "well-keeper city answ",
                is_unlocked: false,
                rewards: {
                    reputation: {Duneveil: 20},
                },
                locks_lines: ["city"],
            }),
            "king": new Textline({
                //3 clears of the Sunken palace
                name: "well-keeper king",
                text: "well-keeper king answ",
                is_unlocked: false,
                locks_lines: ["king"],
            }),
            "king remember": new Textline({
                //a later life (memory "The Sun-eaten king"): she opens the way to the Buried city and its palace at once
                name: "well-keeper king remember",
                text: "well-keeper king remember answ",
                display_conditions: {regression: {memories: {all: ["The Sun-eaten king"]}}},
                rewards: {
                    locations: [{location: "Buried city gate"}, {location: "Buried halls"}, {location: "Sunken palace"}, {location: "Fight the Sun-eaten king"}],
                },
                locks_lines: ["king remember", "king"],
            }),
        },
    });

    dialogues["water-seller"] = new DialogueComponent({
        name: "water-seller",
        description: "water-seller description",
        textlines: {
            "hello": new Textline({
                name: "water-seller hello",
                text: "water-seller hello answ",
                rewards: {
                    textlines: [{dialogue: "water-seller", lines: ["storms", "draughts"]}],
                },
                locks_lines: ["hello"],
            }),
            "storms": new Textline({
                name: "water-seller storms",
                text: "water-seller storms answ",
                is_unlocked: false,
                locks_lines: ["storms"],
            }),
            "draughts": new Textline({
                name: "water-seller draughts",
                text: "water-seller draughts answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Cooling draught"}],
                },
                locks_lines: ["draughts"],
            }),
        },
    });

    dialogues["glassblower"] = new DialogueComponent({
        name: "glassblower",
        description: "glassblower description",
        textlines: {
            "hello": new Textline({
                name: "glassblower hello",
                text: "glassblower hello answ",
                rewards: {
                    textlines: [{dialogue: "glassblower", lines: ["sunglass"]}],
                },
                locks_lines: ["hello"],
            }),
            "sunglass": new Textline({
                name: "glassblower sunglass",
                text: "glassblower sunglass answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Sunglass lens"}],
                },
                locks_lines: ["sunglass"],
            }),
        },
    });

    dialogues["caravanserai keeper"] = new DialogueComponent({
        name: "caravanserai keeper",
        description: "caravanserai keeper description",
        textlines: {
            "hello": new Textline({
                name: "caravanserai keeper hello",
                text: "caravanserai keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "caravanserai keeper", lines: ["caravan", "rains"]}],
                },
                locks_lines: ["hello"],
            }),
            "caravan": new Textline({
                name: "caravanserai keeper caravan",
                text: "caravanserai keeper caravan answ",
                is_unlocked: false,
                locks_lines: ["caravan"],
            }),
            "rains": new Textline({
                name: "caravanserai keeper rains",
                text: "caravanserai keeper rains answ",
                is_unlocked: false,
                locks_lines: ["rains"],
            }),
        },
    });

    dialogues["duneveil guild clerk"] = new DialogueComponent({
        name: "duneveil guild clerk",
        description: "duneveil guild clerk description",
        textlines: {
            "hello": new Textline({
                name: "duneveil guild clerk hello",
                text: "duneveil guild clerk hello answ",
                locks_lines: ["hello"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Duneveil water-seller"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Waterskin", count: [5, 15]}),
                new TradeItem({item_name: "Desert sage", count: [3, 10]}),
                new TradeItem({item_name: "Cooling draught", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Glass phial", count: [3, 8], chance: 0.8}),
            ],
        }),
    ];
    inventory_templates["Duneveil spice merchant"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Desert spice", count: [2, 6]}),
                new TradeItem({item_name: "Rock salt", count: [5, 15]}),
                new TradeItem({item_name: "Southern spice", count: [1, 3], chance: 0.5}),
                new TradeItem({item_name: "Sun hat", count: [1], quality: [90, 120], chance: 0.7}),
            ],
        }),
    ];
    inventory_templates["Duneveil glassblower"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Glass bottle", count: [2, 6], chance: 0.8}),
                new TradeItem({item_name: "Raw Glass", count: [2, 5], chance: 0.7}),
                new TradeItem({item_name: "Sunglass", count: [1, 2], chance: 0.4}),
            ],
        }),
    ];
    inventory_templates["Great caravan"] = [
        //only during "The great caravan" (world event): goods from beyond the sands
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Southern spice", count: [3, 6]}),
                new TradeItem({item_name: "Desert spice", count: [3, 8]}),
                new TradeItem({item_name: "Sunglass lens", count: [1, 2], chance: 0.7}),
                new TradeItem({item_name: "Coral comb", count: [1, 2], chance: 0.5}),
                new TradeItem({item_name: "Brilliant topaz", count: [1], chance: 0.4}),
                new TradeItem({item_name: "Brilliant ruby", count: [1], chance: 0.3}),
                new TradeItem({item_name: "Waystone shard", count: [1, 2], chance: 0.5}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["duneveil water-seller"] = new TraderComponent({
        inventory_template: "Duneveil water-seller",
        is_unlocked: true,
        trade_text: "Buy water and herbs",
        profit_margin: 1.5,
    });
    traders["duneveil spice merchant"] = new TraderComponent({
        //a small margin: the desert goods are worth carrying north
        inventory_template: "Duneveil spice merchant",
        is_unlocked: true,
        trade_text: "Look at the spice merchant's stall",
        profit_margin: 1.3,
    });
    traders["duneveil glassblower"] = new TraderComponent({
        inventory_template: "Duneveil glassblower",
        is_unlocked: true,
        trade_text: "Buy from the glassblower",
        profit_margin: 2,
    });
    traders["great caravan"] = new TraderComponent({
        inventory_template: "Great caravan",
        is_unlocked: true,
        trade_text: "Trade with the great caravan",
        profit_margin: 3,
        display_conditions: {world_events: {active: "The great caravan"}},
    });
}

const npcs = [
    {id: "desertGuide", name: "desert guide", dialogue: "desert guide"},
    {id: "wellKeeper", name: "well-keeper", dialogue: "well-keeper"},
    {id: "waterSeller", name: "water-seller", dialogue: "water-seller", trader: "duneveil water-seller"},
    {id: "spiceMerchant", name: "spice merchant", trader: "duneveil spice merchant"},
    {id: "glassblower", name: "glassblower", dialogue: "glassblower", trader: "duneveil glassblower"},
    {id: "caravanseraiKeeper", name: "keeper of the caravanserai", dialogue: "caravanserai keeper"},
    {id: "duneveilGuildClerk", name: "guild clerk", dialogue: "duneveil guild clerk"},
    {id: "greatCaravanMaster", name: "master of the great caravan", trader: "great caravan"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting,
                    LocationGatheringActivity, config}) {
    //the guide waits at the Town farms for a caravan that's late
    locations["Town farms"].npcs.push("desertGuide");

    locations["Mirage well"] = new SafeLocation({
        connected_locations: [{location: locations["Town farms"], custom_text: "Take the desert road back to the [Town farms]", travel_time: 2880}],
        description: "An oasis town around a deep well in the shade of date palms: houses of white mud with blue doors, a market under awnings, "
                    + "and the guild's branch in an old watchtower. All around, as far as you can see, the dunes shimmer",
        name: "Mirage well",
        region: "Duneveil",
        market_region: "Duneveil",
        is_unlocked: true,
        npcs: ["wellKeeper", "waterSeller", "spiceMerchant", "glassblower", "duneveilGuildClerk", "greatCaravanMaster"],
        getBackgroundNoises: function() {
            return ["*A camel complains loudly as it's loaded*", "*The well's pulley creaks, and a bucket splashes*", "*Someone haggles over a pouch of spice*", "*The palms rustle in the hot wind*"];
        },
    });
    //the desert road: open with the guide, Heat resistance 15, or the memory of the wells
    locations["Town farms"].connected_locations.push({location: locations["Mirage well"], custom_text: "Take the desert road to [Mirage well]",
        travel_time: 2880, azimuth: 180,
        start_conditions: {flags: ["has_desert_guide"]},
        alternative_conditions: [{skills: {"Heat resistance": config.desert_road_heat_resistance}}, {regression: {memories: {all: ["The desert road"]}}}],
        conditions_text: `two days of sand, with a guide who knows the wells (or Heat resistance ${config.desert_road_heat_resistance}, or the memory of the road)`});

    locations["Caravanserai"] = new SafeLocation({
        connected_locations: [{location: locations["Mirage well"], custom_text: "Go back out to [Mirage well]", travel_time: 5}],
        description: "A square inn of thick walls around a courtyard full of camels, where the caravans stop for the night. Its rooms are cool and dark",
        name: "Caravanserai",
        region: "Duneveil",
        market_region: "Duneveil",
        is_unlocked: true,
        npcs: ["caravanseraiKeeper"],
        housing: new LocationHousing({
            sleeping_xp_per_tick: 3,
            text_to_sleep: "sleep text inn",
            rent: {price: 800, nights: 3},
        }),
        getBackgroundNoises: function() {
            return ["*Camel drivers sing by a fire in the courtyard*", "*Someone pours mint tea from high above the glass*", "*A dog barks at the camels*"];
        },
        temperature_range_modifier: 0.4,
        is_under_roof: true,
    });
    locations["Mirage well"].connected_locations.push({location: locations["Caravanserai"], custom_text: "Go into the [Caravanserai]", travel_time: 5, azimuth: 60});

    locations["Shaded courtyard"] = new SafeLocation({
        connected_locations: [{location: locations["Mirage well"], custom_text: "Go out to [Mirage well]", travel_time: 5}],
        description: "A house of white mud around a courtyard with a fig tree and a small fountain, cool all day. A bed, a workbench, a stove, and a kiln that has seen better days",
        name: "Shaded courtyard",
        region: "Duneveil",
        market_region: "Duneveil",
        is_unlocked: false,
        property: new LocationProperty({
            price: 55000,
            sold_at: "Mirage well",
            sale_description: "A house around a shaded courtyard with a fountain, a bed, a workbench and a stove; its old kiln could be rebuilt for glass and metal",
            upgrades: ["Sun kiln", "Feather bed"],
        }),
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 6,
            text_to_sleep: "sleep text bed",
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft courtyard",
            tiers: {
                crafting: 2,
                cooking: 2,
                alchemy: 2,
                smelting: 1,
            }
        }),
        getBackgroundNoises: function() {
            return ["*The fountain trickles in the shade*", "*Sparrows quarrel in the fig tree*", "*The noise of the market comes faintly over the wall*"];
        },
        temperature_range_modifier: 0.5,
        is_under_roof: true,
    });
    locations["Mirage well"].connected_locations.push({location: locations["Shaded courtyard"], custom_text: "Go to your [Shaded courtyard]", travel_time: 5});

    locations["Glass flats"] = new SafeLocation({
        connected_locations: [{location: locations["Mirage well"], custom_text: "Walk back to [Mirage well]", travel_time: 600}],
        description: "A plain of white sand half a day from the oasis, so flat that the horizon trembles. Lightning and sun have fused patches of it into glass, "
                    + "and beyond it, the Sandsea begins. A broken obelisk sticks out of the sand where the old city lies buried",
        name: "Glass flats",
        region: "Duneveil",
        is_unlocked: true,
        types: [{type: "scorching", stage: 1}, {type: "open", stage: 1}],
        getBackgroundNoises: function() {
            return ["*The sand crunches under your feet like snow*", "*A shard of glass flashes in the sun*", "*The wind whistles over the obelisk*"];
        },
    });
    locations["Mirage well"].connected_locations.push({location: locations["Glass flats"], custom_text: "Walk out to the [Glass flats]", travel_time: 600, azimuth: 200});

    locations["Red dunes"] = new CombatZone({
        description: "Dunes of red sand as high as hills, that the wind moves a little every day. Jackals run along their crests, and vipers sleep in their slopes",
        enemies_list: [{enemy: "Dune jackal", weight: 2}, {enemy: "Sand viper", weight: 1.5}, {enemy: "Glassback beetle", weight: 0.8}],
        types: [{type: "scorching", stage: 1, xp_gain: 5}, {type: "open", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [2, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Red dunes",
        leave_text: "Walk back to the shade of the palms",
        parent_location: locations["Mirage well"],
        first_reward: {
            xp: 4000,
            reputation: {Duneveil: 20},
        },
        repeatable_reward: {
            xp: 2000,
        },
    });
    locations["Mirage well"].connected_locations.push({location: locations["Red dunes"], custom_text: "Go out into the [Red dunes]", travel_time: 60, azimuth: 120});

    locations["Scorpion rocks"] = new CombatZone({
        description: "A ridge of black rocks in the dunes, split by the heat into cracks where the scorpions hide, and where raiders wait for the caravans in the shade",
        enemies_list: [{enemy: "Giant scorpion", weight: 2}, {enemy: "Sand raider", weight: 1.2}, {enemy: "Sand viper", weight: 0.5}],
        types: [{type: "scorching", stage: 1, xp_gain: 5}, {type: "rough", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Scorpion rocks",
        leave_text: "Climb down and head back to the oasis",
        parent_location: locations["Mirage well"],
        first_reward: {
            xp: 6000,
            reputation: {Duneveil: 30},
        },
        repeatable_reward: {
            xp: 3000,
        },
    });
    locations["Mirage well"].connected_locations.push({location: locations["Scorpion rocks"], custom_text: "Go to [Scorpion rocks]", travel_time: 120, azimuth: -60});

    locations["Sandsea"] = new CombatZone({
        description: "The deep desert beyond the flats: dunes on dunes to the end of the world, where nothing grows and something always moves under the sand",
        enemies_list: [
            {enemy: "Sandworm", weight: 1.5},
            {enemy: "Sandworm", weight: 1.5, conditions: {weather: {sandstorm: true}}},
            {enemy: "Sand lion", weight: 1},
            {enemy: "Sand lion", weight: 1.5, conditions: {hours: {from: 20, to: 5}}},
            {enemy: "Dust devil", weight: 2.5, conditions: {weather: {sandstorm: true}}},
        ],
        types: [{type: "scorching", stage: 2, xp_gain: 6}, {type: "open", stage: 2, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Sandsea",
        leave_text: "Turn back towards the flats",
        parent_location: locations["Glass flats"],
        first_reward: {
            xp: 10000,
            reputation: {Duneveil: 30},
        },
        repeatable_reward: {
            xp: 5000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Buried city gate"}],
            },
        ],
    });
    locations["Glass flats"].connected_locations.push({location: locations["Sandsea"], custom_text: "Head out into the [Sandsea]", travel_time: 120, azimuth: 180});

    locations["Buried city gate"] = new CombatZone({
        description: "Where the worms dug deep enough, the sand fell into the gate of a city: two towers of sandstone and a street going down into the cool dark",
        enemies_list: [{enemy: "Sand mummy", weight: 2}, {enemy: "Tomb guardian", weight: 1}],
        types: [{type: "dark", stage: 1, xp_gain: 5}, {type: "narrow", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Buried city gate",
        leave_text: "Climb back up into the sun",
        parent_location: locations["Glass flats"],
        first_reward: {
            xp: 10000,
            reputation: {Duneveil: 30},
        },
        repeatable_reward: {
            xp: 5000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Buried halls"}],
            },
        ],
        unlock_text: "Far out in the Sandsea, the worms have dug the sand away from two sandstone towers: the gate of a buried city",
    });
    locations["Glass flats"].connected_locations.push({location: locations["Buried city gate"], custom_text: "Go down to the [Buried city gate]", travel_time: 180, azimuth: 160});

    locations["Buried halls"] = new CombatZone({
        description: "Halls of painted columns under the sand, where the dead of the city still keep its rites by the light of lamps that never went out",
        enemies_list: [{enemy: "Sand mummy", weight: 1.5}, {enemy: "Tomb guardian", weight: 1}, {enemy: "Hollow priest", weight: 1}],
        types: [{type: "dark", stage: 2, xp_gain: 6}, {type: "narrow", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Buried halls",
        leave_text: "Find your way back to the gate",
        parent_location: locations["Glass flats"],
        first_reward: {
            xp: 12000,
        },
        repeatable_reward: {
            xp: 6000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Sunken palace"}],
            },
        ],
        unlock_text: "Past the gate, the street goes on down into halls of painted columns",
    });
    locations["Glass flats"].connected_locations.push({location: locations["Buried halls"], custom_text: "Go down into the [Buried halls]", travel_time: 200, azimuth: 150});

    locations["Sunken palace"] = new CombatZone({
        //starts over when the hero leaves it before it's cleared (resets_progress_on_leave)
        description: "The palace of the last king, at the bottom of the buried city, its gold still bright in the dark. Its sentinels stand in pairs at every door",
        enemies_list: [{enemy: "Gilded sentinel", weight: 2}, {enemy: "Hollow priest", weight: 1}],
        types: [{type: "dark", stage: 2, xp_gain: 7}, {type: "narrow", stage: 1, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Sunken palace",
        leave_text: "Retreat to the halls (the palace's guards will be back)",
        parent_location: locations["Glass flats"],
        resets_progress_on_leave: true,
        first_reward: {
            xp: 15000,
        },
        repeatable_reward: {
            xp: 7500,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Sun-eaten king"}],
                textlines: [{dialogue: "well-keeper", lines: ["king"]}],
            },
        ],
        unlock_text: "At the end of the halls, a stair goes down to a palace whose gold still shines in the dark",
    });
    locations["Glass flats"].connected_locations.push({location: locations["Sunken palace"], custom_text: "Go down into the [Sunken palace]", travel_time: 220, azimuth: 140});

    locations["Fight the Sun-eaten king"] = new ChallengeZone({
        //the region's guardian (B+): one fight per loop, like the other guardians
        description: "In the throne room at the bottom of the palace, a king of gold and old skin sits on his throne, and the sun he swallowed burns in his chest",
        enemy_count: 1,
        types: [{type: "dark", stage: 1, xp_gain: 8}],
        enemies_list: ["Sun-eaten king"],
        is_unlocked: false,
        name: "Fight the Sun-eaten king",
        leave_text: "Run back up through the palace",
        parent_location: locations["Glass flats"],
        first_reward: {
            xp: 20000,
        },
        repeatable_reward: {
            items: ["Sun-eaten crown"],
            achievements: ["Sunbreaker"],
            memories: ["The Sun-eaten king"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The palace's sentinels have fallen, and in the throne room at its bottom, something stands up",
    });
    locations["Glass flats"].connected_locations.push({location: locations["Fight the Sun-eaten king"], custom_text: "Go down to the [throne room]", travel_time: 240});

    locations["Mirage well"].activities = {
        "salt pan": new LocationGatheringActivity({
            activity_name: "digging",
            starting_text: "Cut salt from the crust of the salt pan",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Rock salt", ammount: [[1, 1], [1, 2]], chance: [0.3, 0.8]}],
                time_period: [120, 40],
                skill_required: [15, 30],
            },
            require_tool: true,
        }),
        "oasis gardens": new LocationGatheringActivity({
            //rainbloom only after the autumn rains (world event)
            activity_name: "herbalism",
            starting_text: "Gather herbs in the oasis gardens",
            skill_xp_per_tick: 5,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Desert sage", ammount: [[1, 2], [2, 4]], chance: [0.4, 1]},
                    {name: "Rainbloom", ammount: [[1, 1], [1, 2]], chance: [0.1, 0.4],
                     conditions: [{world_events: {active: "The autumn rains"}}], conditions_text: "only in the week of the autumn rains"},
                ],
                time_period: [90, 30],
                skill_required: [15, 30],
            },
            require_tool: true,
        }),
    };
    locations["Glass flats"].activities = {
        "glass sand": new LocationGatheringActivity({
            activity_name: "digging",
            starting_text: "Dig for glass sand and sunglass",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Silica Sand", ammount: [[2, 4], [3, 6]], chance: [0.5, 1]},
                    {name: "Sunglass", ammount: [[1, 1], [1, 1]], chance: [0.03, 0.12]},
                ],
                time_period: [120, 40],
                skill_required: [20, 35],
            },
            require_tool: true,
        }),
        "star glass": new LocationGatheringActivity({
            //found by exploring the flats ("The star glass seam")
            activity_name: "digging",
            starting_text: "Dig along the star glass seam",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Sunglass", ammount: [[1, 1], [1, 2]], chance: [0.1, 0.35]}],
                time_period: [150, 60],
                skill_required: [25, 40],
            },
            require_tool: true,
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The great caravan"] = new WorldEvent({
        //three days of rare goods at Mirage well (the trader "great caravan" above)
        name: "world event great caravan name",
        description: "world event great caravan desc",
        notice_text: "world event great caravan notice",
        witness_text: "world event great caravan witness",
        start: {year: 999, month: 6, day: 25, hour: 8, minute: 0},
        duration: 4320,
        location_id: "Mirage well",
        memory: "The great caravan",
        noticed_from: "location",
    });
    world_events["The autumn rains"] = new WorldEvent({
        //a week in which the oasis gardens give rainbloom (locations above): a loop has to last long enough to see it
        name: "world event autumn rains name",
        description: "world event autumn rains desc",
        notice_text: "world event autumn rains notice",
        witness_text: "world event autumn rains witness",
        start: {year: 999, month: 9, day: 5, hour: 6, minute: 0},
        duration: 10080,
        location_id: "Mirage well",
        memory: "The autumn rains",
        noticed_from: "location",
    });
}

function exploration({add_site}) {
    add_site("Mirage well", [
        {id: "mirage well old cistern", name: "The old cistern", kind: "lore", effort: 150,
         text: "Under the well-keeper's house, steps go down to a cistern older than the town, its walls painted with a sun that has a mouth"},
        {id: "mirage well caravan cache", name: "A caravan's cache", kind: "item", effort: 350,
         target: [{item: "Desert spice", count: 3}, {item: "Waterskin", count: 5}],
         text: "Under a palm at the edge of the oasis, a jar buried by a caravan master who never came back for it",
         rewards: {money: 1500}},
        {id: "mirage well salt-eater shrine", name: "The salt-eaters' shrine", kind: "lore", effort: 500,
         conditions: {skills: {"Heat resistance": 15}}, conditions_text: "a day's walk into the heat (Heat resistance 15)",
         text: "Out in the salt pan, a shrine of salt blocks where the desert folk left offerings to the king under the sand, so that he wouldn't wake. "
             + "The last offering is an hourglass of salt, its sand run out",
         rewards: {skill_xp: {"Heat resistance": 300}}},
    ]);
    add_site("Glass flats", [
        {id: "glass flats star glass seam", name: "The star glass seam", kind: "resource", effort: 400, target: "star glass",
         text: "Where a falling star once struck the flats, a seam of glass runs under the sand, yellow and warm"},
        {id: "glass flats obelisk", name: "The broken obelisk", kind: "lore", effort: 600,
         text: "The obelisk's carvings tell of a king who feared the end of his reign and swallowed the sun to stop the days. The city went on, and on, "
             + "until the sand covered it"},
        {id: "glass flats vault of the sun", name: "The vault of the sun", kind: "item", effort: 900, deep: true,
         conditions: {skills: {"Heat resistance": 30}}, conditions_text: "in the hottest hour of the hottest place (Heat resistance 30)",
         target: [{item: "Sunglass lens", count: 2}, {item: "Grave goods", count: 2}],
         text: "At noon, the obelisk's shadow points at a slab in the sand. Under it, a vault where the king kept the treasures he meant to take with him",
         rewards: {money: 6000}},
    ]);
}

function passages({add_passage, Passage}) {
    //the spice caravan: from Mirage well to the Town square every week, and out again for those the oasis knows
    add_passage(new Passage({
        id: "spice caravan north",
        name: "the spice caravan",
        kind: "caravan",
        from: "Mirage well",
        to: "Town square",
        fare: 2500,
        duration: 2400,
        departures: {days_of_week: ["Sun"], hours: [5]},
        description: "A long string of camels loaded with spice and salt, that leaves before dawn to cross the sand in the cool of the morning.",
    }));
    add_passage(new Passage({
        id: "spice caravan south",
        name: "the spice caravan",
        kind: "caravan",
        from: "Town square",
        to: "Mirage well",
        fare: 2500,
        duration: 2400,
        departures: {days_of_week: ["Wed"], hours: [5]},
        conditions: {reputation: {Duneveil: 100}},
        conditions_text: "the caravan master only takes those Mirage well knows (Duneveil reputation 100)",
        description: "The caravan goes back south with cloth, timber and grain, and the master takes a few passengers he knows.",
    }));
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the guild's branch in the old watchtower of Mirage well
        id: "Adventurers' guild (Duneveil)",
        name: "board guild duneveil",
        location_id: "Mirage well",
        guild_id: "Adventurer",
        region: "Duneveil",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {Duneveil: 5}, ...data, board: "Adventurers' guild (Duneveil)"});
    guild({id: "guild duneveil jackals", rank: 3, kind: "kill", target: {enemies: ["Dune jackal", "Sand viper"]}, count: [10, 20], per_unit: {money: 250, guild_xp: 90}});
    guild({id: "guild duneveil raiders", rank: 3, kind: "kill", target: {enemies: ["Sand raider"]}, count: [8, 15], per_unit: {money: 350, guild_xp: 110}});
    guild({id: "guild duneveil stingers", rank: 3, kind: "deliver", target: {item: "Scorpion stinger"}, count: [4, 8], per_unit: {money: 200, guild_xp: 70}});
    guild({id: "guild duneveil survey", rank: 3, kind: "survey", target: {region: "Duneveil"}, count: [2, 4], per_unit: {money: 450, guild_xp: 60}});
    guild({id: "guild duneveil worms", rank: 4, kind: "kill", target: {enemies: ["Sandworm", "Sand lion"]}, count: [6, 12], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild duneveil dead", rank: 4, kind: "kill", target: {enemies: ["Sand mummy", "Tomb guardian"]}, count: [6, 12], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild duneveil grave goods", rank: 4, kind: "deliver", target: {item: "Grave goods"}, count: [2, 4], per_unit: {money: 1200, guild_xp: 300}});
    guild({id: "guild bounty dust devil", rank: 4, kind: "kill", target: {enemies: ["Dust devil"]}, count: [3, 5], per_unit: {money: 1500, guild_xp: 450}, weight: 0.3});

    add_board(new ContractBoard({
        //the glassblower's commissions: glass and sunglass, for a hero who can dig
        id: "glassblower",
        name: "board glassblower",
        location_id: "Mirage well",
        npc_id: "glassblower",
        region: "Duneveil",
        refresh: "commission",
        conditions: {skills: {Digging: 10}},
        gifts: [{items: [{item: "Cooling draught", count: 3}]}, {items: [{item: "Sunglass", count: 3}]}, {items: ["Sunglass lens"]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {Duneveil: 5}, ...data, board: "glassblower", kind: "deliver"});
    commission({id: "glassblower sand", target: {item: "Silica Sand"}, count: [15, 30], conditions: {skills: {Digging: 10}}});
    commission({id: "glassblower raw glass", target: {item: "Raw Glass"}, count: [3, 6], conditions: {skills: {Smelting: 10}}});
    commission({id: "glassblower sunglass", target: {item: "Sunglass"}, count: [2, 4], conditions: {skills: {Digging: 20}}});
}

function property_upgrades({property_upgrades, PropertyUpgrade}) {
    property_upgrades["Sun kiln"] = new PropertyUpgrade({
        //makes the Shaded courtyard a tier 5 kiln and workbench (its station has 1 of smelting and 2 of crafting; docs/world.md, W7)
        name: "Sun kiln",
        description: "The courtyard's old kiln rebuilt with fire bricks and a sunglass window, hot enough for glass and for metal",
        price: 50000,
        materials: [{material_type: "stone brick", count: 30}, {item_id: "Raw Glass", count: 10}, {item_id: "Sunglass", count: 2}],
        effects: {
            crafting_tiers: {smelting: 4, crafting: 3},
        },
    });
}

function recipes({recipes, ItemRecipe}) {
    //the region's material (docs/world.md, W7): the glassblower teaches the lens, the water-seller the draught
    recipes.crafting.items["Sunglass lens"] = new ItemRecipe({
        name: "Sunglass lens",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Sunglass", count: 3}],
        result: {result_id: "Sunglass lens", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [25, 35],
        recipe_skill: "Crafting",
    });
    recipes.alchemy.items["Cooling draught"] = new ItemRecipe({
        name: "Cooling draught",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Desert sage", count: 3}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Cooling draught", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [18, 28],
        recipe_skill: "Alchemy",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the well-keeper knows who digs the dunes and who gathers what grows by the water; natives of the region, faster there and heedless of its hazards
    worker_names["Duneveil"] = {
        names: ["Amaru", "Basim", "Cyra", "Dalia", "Esra", "Farid", "Gulnar", "Hadi", "Imani", "Jibril", "Kesi", "Layla"],
        family_names: ["Duneborn", "Wellside", "Sunreach", "Palmer", "Sirocco", "Datewood"],
    };
    worker_halls["Well hands"] = new WorkerHall({
        id: "Well hands",
        npc: "wellKeeper",
        location: "Mirage well",
        region: "Duneveil",
        grades: {from: "C", to: "B"},
        skills: ["Digging", "Herbalism"],
        natives: true,
        reputation_region: "Duneveil",
    });
}

export default {
    id: "Duneveil",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, passages, contracts, property_upgrades, recipes,
    worker_halls: add_worker_halls,
};
