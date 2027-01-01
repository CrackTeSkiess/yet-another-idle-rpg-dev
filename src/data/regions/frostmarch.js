"use strict";

/*
    Frostmarch (docs/world.md, W9): the snowfields and glaciers north of the mountains, two days over the High pass from the Mountain camp,
    classes B to A

    the way: the north road leaves the Mountain camp, over the snowfields; it opens once the High pass has been cleared three times (its
    trolls gone, the cairns of the road can be seen), or at once with the memory "The north road" (the march-warden tells of the cairns),
    and only a hero dressed for the snow takes it (cold tolerance config.north_road_cold_tolerance: wool, a fur cape, a scarf, a hot meal)
    or used to it (Cold resistance config.north_road_cold_resistance); the way back down is always open

    Rimehold is the hub (the march-warden and her bounties, the furrier, the smith of rime-iron), with the Hearth hall (an inn, warm all
    year) and the Rimehold longhouse (a property, whose "Rime forge" makes it a tier 6 forge and furnace); rime-iron is mined at the Glacier foot
    (more when the thaw uncovers the veins), frostfur is taken from the beasts and worked by the furrier's art into the warmest coat there is
    (the region's materials: the furrier teaches the processed fur, the smith the ingot and, once the march knows the hero, the torc)

    the twists:
    - the frozen ground (the location type "frozen", models/location.js, data/locations.js): ice underfoot and numb hands, a weight on the
      hero's dexterity, agility and blows while the cold reaches them (the temperature + their cold tolerance at most
      config.frozen_temperature, weather.js); Cold resistance lightens it, and warm clothes put it off
    - the climate (data/regions.js): cold all year, and bitter in winter; the cold statuses (data/character.js) weigh outside, the Hearth
      hall is warm, and the Rimehold longhouse with its hearth keeps a sleeper warm
    - the frozen lake: Icewater shore's way over the ice to the hermit's isle is only open in winter (season), and the Aurora fields only
      at night (hours); both are looked at again every in-game hour (check_time_gates() in main.js)

    zones: the Glacier tongue (B), the Ice caves (B+, closed while "The thaw" floods them), the Tundra (A, the herds come by season: elk in
    spring and summer, mammoths in autumn and winter), the Aurora fields (A, at night), the Barrow of the old kings (A, undead), the Frozen
    grotto under the hermit's isle (A, a secret), and the guardian, the Frostback (A+), after 3 clears of the Barrow, for adventurers of rank A

    events: "The thaw" (15/05/999, five days at midsummer: meltwater floods the Ice caves and uncovers rime-iron at the Glacier foot), "The long
    night" (15/11/999, three days of darkness at midwinter: the lights come down off the fields, and their creatures roam the Tundra and the glacier)
    the creatures are in data/bestiary/frostmarch.js; the texts are in the "frostmarch" section of locales/english.js
*/

const region = {
    id: "Frostmarch",
    name: "region frostmarch name",
    description: "region frostmarch desc",
    classes: {from: "B", to: "A"},
    hub: "Rimehold",
    first_visit_souls: true,
    charted_memory: "Charted frostmarch",
    charted_achievement: "Marcher",
    achievements: ["Marcher", "Frostbreaker", "Shield of the march"],
    //cold all year, below freezing on summer nights and far below it in winter (weather.js)
    climate: {
        temperature: -10,
        season_scale: 1,
        day_scale: 1,
    },
};

const reputation_tiers = {
    "Frostmarch": [
        {
            message: "The people of Rimehold nod to you in the street, and the hearth-keeper sends over a few flasks of her mead",
            rewards: {items: [{item: "Spiced mead", count: 3}]},
        },
        {
            message: "The march counts you as one of its own. The owner of the longhouse by the wall lowers the price",
            property_discount: 0.1,
        },
        {
            message: "The march-warden takes you up on the wall at dawn, and gives you a stone found in the ice of the glacier",
            property_discount: 0.15,
            rewards: {items: [{item: "Brilliant ruby", count: 1}]},
        },
        {
            message: "The march-warden hangs a shield of rime-iron over your door: you are one of the shields of the march",
            property_discount: 0.2,
            rewards: {achievements: ["Shield of the march"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Frostmarch": ["Town"],
};

const market_demand = {
    //the march grows nothing but lichen and fur, and every sack of grain and plank comes over the pass; furs, ivory and rime-iron go south
    "Frostmarch": [
        {material_types: ["raw wood", "wood"], multiplier: 1.3},
        {tags: ["food"], multiplier: 1.2},
        {tags: ["march goods"], multiplier: 0.8},
    ],
    //south of the mountains, the march's goods are dear
    "Town": [{tags: ["march goods"], multiplier: 1.3}],
    "Brinemouth": [{tags: ["march goods"], multiplier: 1.25}],
    "Duneveil": [{tags: ["march goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted frostmarch"] = new Memory({
        name: "memory charted frostmarch name",
        description: "memory charted frostmarch desc",
    });
    memories["The north road"] = new Memory({
        //from the march-warden ("cairns"); in a later life, the Mountain camp's "follow the cairns" opens the road without clearing the High pass
        name: "memory north road name",
        description: "memory north road desc",
    });
    memories["The Frostback"] = new Memory({
        //from beating the guardian; in a later life, the march-warden opens the Barrow and the Frostback's lair at once ("frostback remember")
        name: "memory frostback name",
        description: "memory frostback desc",
    });
    memories["The thaw"] = new Memory({
        name: "memory thaw name",
        description: "memory thaw desc",
    });
    memories["The long night"] = new Memory({
        name: "memory long night name",
        description: "memory long night desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Marcher"] = new Achievement({
        //every secret of Frostmarch charted
        name: "achievement marcher name",
        description: "achievement marcher desc",
        title: "achievement marcher title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Frostbreaker"] = new Achievement({
        //the region's guardian
        name: "achievement frostbreaker name",
        description: "achievement frostbreaker desc",
        title: "achievement frostbreaker title",
        bonuses: {
            xp_multipliers: {
                "Cold resistance": 1.15,
            }
        }
    });
    achievements["Shield of the march"] = new Achievement({
        //Frostmarch reputation 1000
        name: "achievement shield of the march name",
        description: "achievement shield of the march desc",
        title: "achievement shield of the march title",
        bonuses: {
            xp_multipliers: {
                Mining: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Material, UsableItem, Artifact, Amulet, Cape}) {
    //march goods: cheap in Rimehold, dear south of the mountains (market_demand above); rime-iron and frostfur are the region's materials
    item_templates["Frostfur"] = new Material({
        name: "Frostfur",
        description: "A thick white pelt from a beast of the north, so dense that snow lies on it without melting. Worked, nothing is warmer",
        value: 120,
        material_type: "pelt",
        tags: {"march goods": true},
    });
    item_templates["Processed frostfur"] = new Material({
        //the furrier teaches it ("coat")
        name: "Processed frostfur",
        description: "Frostfur scraped, oiled and softened in the furrier's way. A coat of it keeps out a cold that kills",
        value: 450,
        material_type: "processed pelt",
        tags: {"march goods": true},
    });
    item_templates["Rime-iron ore"] = new OtherItem({
        name: "Rime-iron ore",
        description: "A pale blue ore from the veins under the glacier, cold to the touch even by a fire. The smiths of the march say it remembers the ice",
        value: 150,
        tags: {"march goods": true},
    });
    item_templates["Rime-iron ingot"] = new OtherItem({
        //the smith teaches it ("rime"); it goes into the torc and the Rimehold longhouse's Rime forge
        name: "Rime-iron ingot",
        description: "An ingot of rime-iron, pale as frost, that rings like a bell when struck. It never rusts, and it never quite warms",
        value: 900,
        tags: {"march goods": true},
    });
    item_templates["Ice char"] = new Material({
        name: "Ice char",
        description: "A red-bellied fish from under the ice of the lake, fat with the cold. The people of the march smoke it for the winter",
        use_quality: true,
        base_size: 50,
        value: 160,
        material_type: "medium fish",
    });
    item_templates["Spiced mead"] = new UsableItem({
        //sold in the Hearth hall: warmth for the road (an effect of the group "warmth", like the Warmth spell, which one replaces the other)
        name: "Spiced mead",
        description: "A flask of hot honey wine with pepper and juniper in it, that the people of the march drink before going out into the snow. It burns all the way down",
        value: 300,
        effects: [{effect: "Mead glow", duration: 180}],
        tags: {"food": true},
    });
    //loot
    item_templates["Rime fang"] = new OtherItem({
        name: "Rime fang",
        description: "A long, clear fang like an icicle, from an icicle bat. It doesn't melt in the hand",
        value: 300,
    });
    item_templates["Elk antler"] = new OtherItem({
        name: "Elk antler",
        description: "A broad, branching antler of a rime elk, frosted white at the tips. The carvers of the march make combs and knife handles of it",
        value: 400,
        tags: {"march goods": true},
    });
    item_templates["Mammoth ivory"] = new OtherItem({
        name: "Mammoth ivory",
        description: "A length of yellowed tusk from a mammoth of the tundra, as heavy as a man. In the south, it's worth more than gold",
        value: 1000,
        tags: {"march goods": true},
    });
    item_templates["Aurora mote"] = new OtherItem({
        name: "Aurora mote",
        description: "A mote of light the colour of the northern lights, green and violet, that floats a little above your palm and won't go out",
        value: 700,
    });
    item_templates["Barrow silver"] = new OtherItem({
        name: "Barrow silver",
        description: "A torc of black silver from the grave of an old king of the march, so cold it numbs your fingers",
        value: 900,
    });
    item_templates["Ice wyrm scale"] = new OtherItem({
        name: "Ice wyrm scale",
        description: "A scale of an ice wyrm, as clear as a pane of ice and as hard as steel",
        value: 900,
    });
    //the furrier's coat and the smith's torc
    item_templates["Frostfur coat"] = new Cape({
        affix_themes: {"of the hearth": 3}, //what its hide makes likelier (docs/affixes.md)
        //the Cape recipe's frostfur row (recipes below): the warmest cape there is
        name: "Frostfur coat",
        description: "A long coat of white frostfur with a deep hood, that the people of the march wear in the worst of the winter. Inside it, the cold is a rumour",
        value: 3500,
        item_tier: 6,
        base_defense: 9,
        base_stats: {
            cold_tolerance: {
                flat: 14,
            },
        }
    });
    item_templates["Rime-iron torc"] = new Amulet({
        name: "Rime-iron torc",
        value: 3800,
        item_tier: 6,
        description: "A torc of twisted rime-iron with gold at its ends, that the march's warriors wear. It holds the cold away from the heart, and the heart steady",
        stats: {
            cold_tolerance: {
                flat: 6,
            },
            max_health: {
                multiplier: 1.06,
            },
        }
    });
    item_templates["Heart of the Frostback"] = new Artifact({
        //the trophy of the region's guardian
        name: "Heart of the Frostback",
        description: "A stone of blue ice from the chest of the beast under the glacier, as big as a fist, that beats slowly in your hand and never melts",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            defense: {
                multiplier: 1.1,
            },
            max_health: {
                multiplier: 1.08,
            },
            cold_tolerance: {
                flat: 8,
            },
        }
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Mead glow"] = new ActiveEffect({
        //of one group with the Warmth spell: the last one taken replaces the other
        name: "Mead glow",
        effects: {
            stats: {
                cold_tolerance: {flat: 8},
            }
        },
        tags: {"buff": true},
        group_tags: {warmth: 1},
    });
    effect_templates["Frostbite"] = new ActiveEffect({
        //the ice wyrm's breath
        name: "Frostbite",
        effects: {
            stats: {
                health_loss_flat: {flat: -25},
                agility: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {frostbite: 1},
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["march-warden"] = new DialogueComponent({
        //the warden of Rimehold: the march, the north road's cairns, her bounties, the barrow and the Frostback
        name: "march-warden",
        description: "march-warden description",
        textlines: {
            "hello": new Textline({
                name: "march-warden hello",
                text: "march-warden hello answ",
                rewards: {
                    textlines: [{dialogue: "march-warden", lines: ["march", "cairns"]}],
                },
                locks_lines: ["hello"],
            }),
            "march": new Textline({
                name: "march-warden march",
                text: "march-warden march answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Frostmarch": 20},
                },
                locks_lines: ["march"],
            }),
            "cairns": new Textline({
                name: "march-warden cairns",
                text: "march-warden cairns answ",
                is_unlocked: false,
                rewards: {
                    memories: ["The north road"],
                },
                locks_lines: ["cairns"],
            }),
            "barrow": new Textline({
                //3 clears of the Tundra
                name: "march-warden barrow",
                text: "march-warden barrow answ",
                is_unlocked: false,
                locks_lines: ["barrow"],
            }),
            "frostback": new Textline({
                //3 clears of the Barrow of the old kings
                name: "march-warden frostback",
                text: "march-warden frostback answ",
                is_unlocked: false,
                locks_lines: ["frostback", "frostback remember"],
            }),
            "frostback remember": new Textline({
                //a later life (memory "The Frostback"): she opens the barrow and the Frostback's lair at once
                name: "march-warden frostback remember",
                text: "march-warden frostback remember answ",
                display_conditions: {regression: {memories: {all: ["The Frostback"]}}},
                rewards: {
                    locations: [{location: "Barrow of the old kings"}, {location: "Fight the Frostback"}],
                },
                locks_lines: ["frostback remember", "frostback", "barrow"],
            }),
        },
    });

    dialogues["furrier"] = new DialogueComponent({
        //frostfur and the coat made from it
        name: "furrier",
        description: "furrier description",
        textlines: {
            "hello": new Textline({
                name: "furrier hello",
                text: "furrier hello answ",
                rewards: {
                    textlines: [{dialogue: "furrier", lines: ["furs", "coat"]}],
                },
                locks_lines: ["hello"],
            }),
            "furs": new Textline({
                name: "furrier furs",
                text: "furrier furs answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Frostmarch": 20},
                },
                locks_lines: ["furs"],
            }),
            "coat": new Textline({
                name: "furrier coat",
                text: "furrier coat answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "butchering", subcategory: "items", recipe_id: "Processed frostfur"}],
                },
                locks_lines: ["coat"],
            }),
        },
    });

    dialogues["rime smith"] = new DialogueComponent({
        //rime-iron
        name: "rime smith",
        description: "rime smith description",
        textlines: {
            "hello": new Textline({
                name: "rime smith hello",
                text: "rime smith hello answ",
                rewards: {
                    textlines: [{dialogue: "rime smith", lines: ["rime"]}],
                },
                locks_lines: ["hello"],
            }),
            "rime": new Textline({
                name: "rime smith rime",
                text: "rime smith rime answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "smelting", subcategory: "items", recipe_id: "Rime-iron ingot"}],
                },
                locks_lines: ["rime"],
            }),
            "torc": new Textline({
                //once the march knows the hero (reputation 300)
                name: "rime smith torc",
                text: "rime smith torc answ",
                display_conditions: {reputation: {"Frostmarch": 300}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Rime-iron torc"}],
                },
                locks_lines: ["torc"],
            }),
        },
    });

    dialogues["hearth-keeper"] = new DialogueComponent({
        //the keeper of the Hearth hall: the beds, the thaw and the long night
        name: "hearth-keeper",
        description: "hearth-keeper description",
        textlines: {
            "hello": new Textline({
                name: "hearth-keeper hello",
                text: "hearth-keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "hearth-keeper", lines: ["thaw", "night"]}],
                },
                locks_lines: ["hello"],
            }),
            "thaw": new Textline({
                name: "hearth-keeper thaw",
                text: "hearth-keeper thaw answ",
                is_unlocked: false,
                locks_lines: ["thaw"],
            }),
            "night": new Textline({
                name: "hearth-keeper night",
                text: "hearth-keeper night answ",
                is_unlocked: false,
                locks_lines: ["night"],
            }),
        },
    });

    dialogues["ice-fisher"] = new DialogueComponent({
        //on Icewater shore: the lake, and the hermit beyond it
        name: "ice-fisher",
        description: "ice-fisher description",
        textlines: {
            "hello": new Textline({
                name: "ice-fisher hello",
                text: "ice-fisher hello answ",
                rewards: {
                    textlines: [{dialogue: "ice-fisher", lines: ["lake", "hermit"]}],
                },
                locks_lines: ["hello"],
            }),
            "lake": new Textline({
                name: "ice-fisher lake",
                text: "ice-fisher lake answ",
                is_unlocked: false,
                locks_lines: ["lake"],
            }),
            "hermit": new Textline({
                name: "ice-fisher hermit",
                text: "ice-fisher hermit answ",
                is_unlocked: false,
                locks_lines: ["hermit"],
            }),
        },
    });

    dialogues["tundra hunter"] = new DialogueComponent({
        //at the Cairn camp: the herds and the lights
        name: "tundra hunter",
        description: "tundra hunter description",
        textlines: {
            "hello": new Textline({
                name: "tundra hunter hello",
                text: "tundra hunter hello answ",
                rewards: {
                    textlines: [{dialogue: "tundra hunter", lines: ["herds", "lights"]}],
                },
                locks_lines: ["hello"],
            }),
            "herds": new Textline({
                name: "tundra hunter herds",
                text: "tundra hunter herds answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Frostmarch": 20},
                },
                locks_lines: ["herds"],
            }),
            "lights": new Textline({
                name: "tundra hunter lights",
                text: "tundra hunter lights answ",
                is_unlocked: false,
                locks_lines: ["lights"],
            }),
        },
    });

    dialogues["hermit of the lake"] = new DialogueComponent({
        //on the hermit's isle, reached over the ice in winter: the cold, and what's under the isle
        name: "hermit of the lake",
        description: "hermit of the lake description",
        textlines: {
            "hello": new Textline({
                name: "hermit of the lake hello",
                text: "hermit of the lake hello answ",
                rewards: {
                    textlines: [{dialogue: "hermit of the lake", lines: ["cold", "grotto"]}],
                },
                locks_lines: ["hello"],
            }),
            "cold": new Textline({
                name: "hermit of the lake cold",
                text: "hermit of the lake cold answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {"Cold resistance": 500},
                    reputation: {"Frostmarch": 20},
                },
                locks_lines: ["cold"],
            }),
            "grotto": new Textline({
                name: "hermit of the lake grotto",
                text: "hermit of the lake grotto answ",
                is_unlocked: false,
                locks_lines: ["grotto"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Rimehold furrier"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Frostfur", count: [3, 8]}),
                new TradeItem({item_name: "Processed frostfur", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Frostfur coat", count: [1], quality: [80, 120], chance: 0.5}),
                new TradeItem({item_name: "Wool scarf", count: [1], quality: [80, 120], chance: 0.6}),
                new TradeItem({item_name: "Wool gloves", count: [1], quality: [80, 120], chance: 0.6}),
            ],
        }),
    ];
    inventory_templates["Rimehold smith"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Rime-iron ore", count: [3, 8]}),
                new TradeItem({item_name: "Rime-iron ingot", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Coal", count: [5, 10]}),
                new TradeItem({item_name: "Rime-iron torc", count: [1], chance: 0.2}),
            ],
        }),
    ];
    inventory_templates["Hearth hall"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Spiced mead", count: [3, 8]}),
                new TradeItem({item_name: "Goat stew", count: [2, 5]}),
                new TradeItem({item_name: "Ice char", count: [1, 4], quality: [80, 120], chance: 0.6}),
            ],
        }),
    ];
    inventory_templates["Tundra hunter"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Frostfur", count: [2, 5]}),
                new TradeItem({item_name: "Elk antler", count: [1, 2], chance: 0.6}),
                new TradeItem({item_name: "Mammoth ivory", count: [1], chance: 0.3}),
                new TradeItem({item_name: "Spiced mead", count: [1, 3], chance: 0.5}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["rimehold furrier"] = new TraderComponent({
        inventory_template: "Rimehold furrier",
        is_unlocked: true,
        trade_text: "Look at the furrier's pelts",
        profit_margin: 1.4,
    });
    traders["rimehold smith"] = new TraderComponent({
        inventory_template: "Rimehold smith",
        is_unlocked: true,
        trade_text: "Look at the smith's rime-iron",
        profit_margin: 1.4,
    });
    traders["hearth hall"] = new TraderComponent({
        inventory_template: "Hearth hall",
        is_unlocked: true,
        trade_text: "Buy something warm",
        profit_margin: 1.5,
    });
    traders["tundra hunter"] = new TraderComponent({
        inventory_template: "Tundra hunter",
        is_unlocked: true,
        trade_text: "Look at the hunter's take",
        profit_margin: 1.6,
    });
}

const npcs = [
    {id: "marchWarden", name: "march-warden", dialogue: "march-warden"},
    {id: "rimeholdFurrier", name: "furrier", dialogue: "furrier", trader: "rimehold furrier"},
    {id: "rimeSmith", name: "smith", dialogue: "rime smith", trader: "rimehold smith"},
    {id: "hearthKeeper", name: "hearth-keeper", dialogue: "hearth-keeper", trader: "hearth hall"},
    {id: "iceFisher", name: "ice-fisher", dialogue: "ice-fisher"},
    {id: "tundraHunter", name: "tundra hunter", dialogue: "tundra hunter", trader: "tundra hunter"},
    {id: "lakeHermit", name: "hermit", dialogue: "hermit of the lake"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting,
                    LocationActivity, LocationGatheringActivity, GameAction, config}) {
    locations["Rimehold"] = new SafeLocation({
        connected_locations: [{location: locations["Mountain camp"], custom_text: "Take the north road back down to the [Mountain camp]", travel_time: 2880}],
        description: "A town of turf-roofed longhouses behind a wall of black stone, at the edge of the snowfields. Smoke rises from every roof, sledges creak "
                    + "through the streets, and to the north, the glacier fills the sky like a second, whiter mountain",
        name: "Rimehold",
        region: "Frostmarch",
        market_region: "Frostmarch",
        is_unlocked: false,
        npcs: ["marchWarden", "rimeholdFurrier", "rimeSmith"],
        getBackgroundNoises: function() {
            return ["*Sledge dogs howl in their pens*", "*Snow slides off a roof with a soft thump*", "*A hammer rings on rime-iron, like a bell*", "*The wind whistles over the wall*"];
        },
    });
    //the north road: open for a hero dressed for the snow or used to it (docs/world.md, W9); the stat is looked at every tick
    //(check_stat_gates() in main.js), so a hot meal or the Warmth spell opens it for as long as it lasts
    locations["Mountain camp"].connected_locations.push({location: locations["Rimehold"], custom_text: "Follow the cairns of the north road to [Rimehold]",
        travel_time: 2880, azimuth: 0,
        start_conditions: {stats: {cold_tolerance: config.north_road_cold_tolerance}},
        alternative_conditions: [{skills: {"Cold resistance": config.north_road_cold_resistance}}],
        conditions_text: `two days over the snowfields: you need clothes for the snow (cold tolerance ${config.north_road_cold_tolerance}) or a body used to it (Cold resistance ${config.north_road_cold_resistance})`});
    //the High pass's third clear shows the cairns (the road's place is unlocked; the cold still guards it)
    locations["High pass"].rewards_with_clear_requirement[0].locations.push({location: "Rimehold"});
    locations["High pass"].rewards_with_clear_requirement[0].rumours = ["Frostmarch"];
    locations["High pass"].rewards_with_clear_requirement[0].messages.push("Above the pass, you see cairns of black stone, one every mile: a road going north, over the snowfields");
    locations["Mountain camp"].actions = {
        ...(locations["Mountain camp"].actions || {}),
        //a later life (memory "The north road"): the hero knows the cairns, and needs no clears of the High pass to find the road
        "follow the cairns": new GameAction({
            action_id: "follow the cairns",
            starting_text: "Look for the cairns of the north road",
            description: "You remember the march-warden's words: the road north starts above the High pass, marked with cairns of black stone every mile",
            action_text: "Climbing above the pass, looking for the first cairn",
            success_text: "There it is, a cairn of black stones with a white one on top, and beyond it the next, and the next, going north over the snow",
            display_conditions: {
                regression: {memories: {all: ["The north road"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 120,
            success_chances: [1],
            rewards: {
                locations: [{location: "Rimehold"}],
            },
        }),
    };

    locations["Hearth hall"] = new SafeLocation({
        connected_locations: [{location: locations["Rimehold"], custom_text: "Go back out into the cold of [Rimehold]", travel_time: 5}],
        description: "A great hall with a fire down the middle as long as a ship, benches of fur along the walls, and beds in the lofts above. Whatever the weather outside, it's warm in here",
        name: "Hearth hall",
        region: "Frostmarch",
        market_region: "Frostmarch",
        is_unlocked: true,
        npcs: ["hearthKeeper"],
        housing: new LocationHousing({
            sleeping_xp_per_tick: 3,
            text_to_sleep: "sleep text inn",
            rent: {price: 1200, nights: 3},
        }),
        getBackgroundNoises: function() {
            return ["*The long fire crackles and spits*", "*Hunters sing a slow song about a bear*", "*Someone's dog sleeps on your feet*"];
        },
        is_under_roof: true,
        is_temperature_static: true,
        static_temperature: 20,
    });
    locations["Rimehold"].connected_locations.push({location: locations["Hearth hall"], custom_text: "Go into the [Hearth hall]", travel_time: 5, azimuth: 90});

    locations["Rimehold longhouse"] = new SafeLocation({
        connected_locations: [{location: locations["Rimehold"], custom_text: "Go back to [Rimehold]", travel_time: 10}],
        description: "A longhouse of stone and turf, half sunk into the ground against the cold, with a sleeping bench, a workbench, a small forge and a furnace at the far end",
        name: "Rimehold longhouse",
        region: "Frostmarch",
        market_region: "Frostmarch",
        is_unlocked: false,
        property: new LocationProperty({
            price: 85000,
            sold_at: "Rimehold",
            sale_description: "A longhouse half sunk into the ground, with a bed, a workbench, a small forge and a furnace; its stone floor could take a great forge of rime-iron",
            upgrades: ["Rime forge", "Hearth", "Feather bed"],
        }),
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 6,
            text_to_sleep: "sleep text bed",
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft longhouse",
            tiers: {
                crafting: 2,
                cooking: 1,
                forging: 2,
                smelting: 2,
            }
        }),
        getBackgroundNoises: function() {
            return ["*The wind moans over the turf roof*", "*Embers tick in the forge*", "*Snow hisses against the shutters*"];
        },
        temperature_range_modifier: 0.4,
        temperature_modifier: 12,
        is_under_roof: true,
    });
    locations["Rimehold"].connected_locations.push({location: locations["Rimehold longhouse"], custom_text: "Go to your [Longhouse]", travel_time: 10});

    locations["Glacier foot"] = new SafeLocation({
        connected_locations: [{location: locations["Rimehold"], custom_text: "Walk back to [Rimehold]", travel_time: 120}],
        description: "The foot of the glacier, a cliff of blue ice as high as a castle that creaks and booms all day. Meltwater runs out of caves at its base, "
                    + "and in the black rock beside it, the miners of the march dig for rime-iron",
        name: "Glacier foot",
        region: "Frostmarch",
        is_unlocked: true,
        temperature_modifier: -4,
        getBackgroundNoises: function() {
            return ["*The glacier booms like a drum*", "*A block of ice falls from the cliff and shatters*", "*Pickaxes ring in the black rock*"];
        },
    });
    locations["Rimehold"].connected_locations.push({location: locations["Glacier foot"], custom_text: "Walk north to the [Glacier foot]", travel_time: 120, azimuth: 0});

    locations["Icewater shore"] = new SafeLocation({
        connected_locations: [{location: locations["Rimehold"], custom_text: "Walk back to [Rimehold]", travel_time: 90}],
        description: "The shore of a long black lake under the mountains, where the ice-fishers sit by their holes. Far out on the water, a small isle with a single hut",
        name: "Icewater shore",
        region: "Frostmarch",
        is_unlocked: true,
        npcs: ["iceFisher"],
        temperature_modifier: -2,
        getBackgroundNoises: function() {
            return ["*The ice of the lake groans and sings*", "*A fisher pulls a red-bellied fish out of the hole*", "*Somewhere under the ice, something knocks*"];
        },
    });
    locations["Rimehold"].connected_locations.push({location: locations["Icewater shore"], custom_text: "Walk west to the [Icewater shore]", travel_time: 90, azimuth: -90});

    locations["Hermit's isle"] = new SafeLocation({
        //over the ice in winter (the way back is always open: the hermit rows a stranded visitor ashore)
        connected_locations: [{location: locations["Icewater shore"], custom_text: "Go back to the [Icewater shore] (over the ice, or in the hermit's boat)", travel_time: 240}],
        description: "A rock in the middle of the lake, with a hut of stones and a smoking chimney, and a hermit who has lived there longer than anyone remembers. Under the rock, the lake hums",
        name: "Hermit's isle",
        region: "Frostmarch",
        is_unlocked: true,
        npcs: ["lakeHermit"],
        temperature_modifier: -6,
        getBackgroundNoises: function() {
            return ["*The hermit's goat bleats at you*", "*The wind sweeps snow across the ice*", "*Deep under your feet, the lake hums*"];
        },
    });
    //the frozen lake: only in winter is the ice thick enough to walk on (looked at every in-game hour, check_time_gates() in main.js)
    locations["Icewater shore"].connected_locations.push({location: locations["Hermit's isle"], custom_text: "Walk over the frozen lake to the [Hermit's isle]",
        travel_time: 240, azimuth: -90,
        start_conditions: {season: {yes: "Winter"}},
        conditions_text: "the lake only freezes hard enough to walk on in winter"});

    locations["Cairn camp"] = new SafeLocation({
        connected_locations: [{location: locations["Rimehold"], custom_text: "Go back to [Rimehold]", travel_time: 180}],
        description: "A hunters' camp of hide tents around a great cairn, out on the tundra, where the herds pass. At night, the sky to the north fills with green and violet lights",
        name: "Cairn camp",
        region: "Frostmarch",
        market_region: "Frostmarch",
        is_unlocked: true,
        npcs: ["tundraHunter"],
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text bedroll",
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft cook",
            tiers: {
                cooking: 1,
            }
        }),
        getBackgroundNoises: function() {
            return ["*The hide tents flap in the wind*", "*A hunter scrapes a frostfur pelt by the fire*", "*Far off, a mammoth trumpets*"];
        },
    });
    locations["Rimehold"].connected_locations.push({location: locations["Cairn camp"], custom_text: "Go out onto the tundra to the [Cairn camp]", travel_time: 180, azimuth: 60});

    locations["Glacier tongue"] = new CombatZone({
        description: "The lower glacier, a tongue of broken blue ice full of crevasses, where lynxes hunt the hares and the bats hang under the ice bridges",
        enemies_list: [
            {enemy: "Snow lynx", weight: 1.5},
            {enemy: "Rime beetle", weight: 1.5},
            {enemy: "Icicle bat", weight: 1},
            {enemy: "Aurora wisp", weight: 1, conditions: {world_events: {active: "The long night"}}},
        ],
        types: [{type: "frozen", stage: 1, xp_gain: 6}, {type: "rough", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Glacier tongue",
        leave_text: "Climb back down off the ice",
        parent_location: locations["Glacier foot"],
        temperature_modifier: -8,
        first_reward: {
            xp: 10000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 5000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Ice caves"}],
            },
        ],
    });
    locations["Glacier foot"].connected_locations.push({location: locations["Glacier tongue"], custom_text: "Climb onto the [Glacier tongue]", travel_time: 60, azimuth: 30});

    locations["Ice caves"] = new CombatZone({
        //closed while "The thaw" floods it (world event): the hero inside is sent back to the Glacier foot
        description: "Caves of blue ice under the glacier, where the light comes through the walls as through deep water and the trolls of the north keep their dens",
        enemies_list: [
            {enemy: "Ice troll", weight: 2},
            {enemy: "Icicle bat", weight: 1},
            {enemy: "Rime beetle", weight: 1},
        ],
        types: [{type: "frozen", stage: 2, xp_gain: 7}, {type: "dark", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Ice caves",
        leave_text: "Crawl back out to the daylight",
        parent_location: locations["Glacier foot"],
        is_temperature_static: true,
        static_temperature: -14,
        start_conditions: {world_events: {inactive: "The thaw"}},
        first_reward: {
            xp: 12000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 6000,
        },
        unlock_text: "Behind a curtain of icicles at the foot of the glacier, you find the mouth of a cave of blue ice, and troll tracks going in",
    });
    locations["Glacier foot"].connected_locations.push({location: locations["Ice caves"], custom_text: "Go into the [Ice caves]", travel_time: 45, azimuth: -20});

    locations["Tundra"] = new CombatZone({
        //the herds by season: rime elk in spring and summer, mammoths in autumn and winter; the lights come down in the long night
        description: "The open tundra beyond the Cairn camp, flat and white to the edge of the world, where the herds pass and the bears and the wolves follow them",
        enemies_list: [
            {enemy: "Tundra wolf", weight: 2},
            {enemy: "Snow bear", weight: 1.5},
            {enemy: "Frost giant", weight: 0.7},
            {enemy: "Rime elk", weight: 2, conditions: {season: {yes: ["Spring", "Summer"]}}},
            {enemy: "Tusked mammoth", weight: 2, conditions: {season: {yes: ["Autumn", "Winter"]}}},
            {enemy: "Aurora wisp", weight: 1.5, conditions: {world_events: {active: "The long night"}}},
        ],
        types: [{type: "frozen", stage: 1, xp_gain: 7}, {type: "open", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Tundra",
        leave_text: "Head back to the camp's fires",
        parent_location: locations["Cairn camp"],
        temperature_modifier: -4,
        first_reward: {
            xp: 20000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Barrow of the old kings"}],
                textlines: [{dialogue: "march-warden", lines: ["barrow"]}],
            },
        ],
    });
    locations["Cairn camp"].connected_locations.push({location: locations["Tundra"], custom_text: "Go out onto the [Tundra]", travel_time: 60, azimuth: 0});

    locations["Aurora fields"] = new CombatZone({
        //only at night (hours, looked at every in-game hour: a hero there at dawn is sent back to the camp, check_time_gates() in main.js)
        description: "Snowfields under the northern lights, where the green and violet curtains of the sky come down so low that you could touch them, and things of light walk on the snow",
        enemies_list: [
            {enemy: "Aurora wisp", weight: 2},
            {enemy: "Aurora drake", weight: 1},
            {enemy: "Aurora drake", weight: 1, conditions: {world_events: {active: "The long night"}}},
        ],
        types: [{type: "frozen", stage: 1, xp_gain: 7}, {type: "open", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Aurora fields",
        leave_text: "Walk back to the camp under the lights",
        parent_location: locations["Cairn camp"],
        temperature_modifier: -6,
        start_conditions: {hours: {from: 19, to: 6}},
        first_reward: {
            xp: 22000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 11000,
        },
    });
    locations["Cairn camp"].connected_locations.push({location: locations["Aurora fields"], custom_text: "Walk out under the lights to the [Aurora fields]", travel_time: 120, azimuth: 20});

    locations["Barrow of the old kings"] = new CombatZone({
        description: "A long mound on the tundra with a door of black stone, where the old kings of the march lie with their silver and their guards, and don't lie still",
        enemies_list: [
            {enemy: "Barrow guard", weight: 2},
            {enemy: "Barrow wight", weight: 1.5},
            {enemy: "Icicle bat", weight: 0.5},
        ],
        types: [{type: "frozen", stage: 1, xp_gain: 7}, {type: "dark", stage: 2, xp_gain: 6}, {type: "narrow", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Barrow of the old kings",
        leave_text: "Back out through the black door",
        parent_location: locations["Cairn camp"],
        is_temperature_static: true,
        static_temperature: -8,
        first_reward: {
            xp: 24000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 12000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Frostback"}],
                textlines: [{dialogue: "march-warden", lines: ["frostback"]}],
            },
        ],
        unlock_text: "With the herds thinned, the hunters show you a long mound on the tundra, with a black door that stands open",
    });
    locations["Cairn camp"].connected_locations.push({location: locations["Barrow of the old kings"], custom_text: "Go down into the [Barrow of the old kings]", travel_time: 150, azimuth: 90});

    locations["Frozen grotto"] = new CombatZone({
        //found by exploring the hermit's isle ("The grotto under the isle")
        description: "A grotto of ice under the hermit's isle, at the bottom of the lake, where the water froze around a wyrm asleep a thousand years ago. It's awake now",
        enemies_list: [
            {enemy: "Ice wyrm", weight: 1.5},
            {enemy: "Ice troll", weight: 1},
            {enemy: "Rime beetle", weight: 0.5},
        ],
        types: [{type: "frozen", stage: 2, xp_gain: 8}, {type: "dark", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Frozen grotto",
        leave_text: "Climb back up the ice to the hut",
        parent_location: locations["Hermit's isle"],
        is_temperature_static: true,
        static_temperature: -18,
        first_reward: {
            xp: 28000,
            reputation: {"Frostmarch": 30},
        },
        repeatable_reward: {
            xp: 14000,
        },
        unlock_text: "Under the hermit's hut, a stair cut in the ice goes down into the lake, and something below breathes",
    });
    locations["Hermit's isle"].connected_locations.push({location: locations["Frozen grotto"], custom_text: "Go down the ice stair into the [Frozen grotto]", travel_time: 30});

    locations["Fight the Frostback"] = new ChallengeZone({
        //the region's guardian (A+): one fight per loop, like the other guardians; like the A and S ones, for adventurers of rank A
        description: "Deep under the glacier, where the ice is black, a beast as big as a hill sleeps with a back of ice like a mountain's flank. The old kings kept it asleep. They're gone",
        enemy_count: 1,
        types: [{type: "frozen", stage: 2, xp_gain: 9}, {type: "dark", stage: 1, xp_gain: 6}],
        enemies_list: ["The Frostback"],
        is_unlocked: false,
        name: "Fight the Frostback",
        leave_text: "Run for the light",
        parent_location: locations["Glacier foot"],
        is_temperature_static: true,
        static_temperature: -20,
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 40000,
        },
        repeatable_reward: {
            items: ["Heart of the Frostback"],
            achievements: ["Frostbreaker"],
            memories: ["The Frostback"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The guards of the old kings have fallen, and under the glacier, something as big as a hill turns over in its sleep",
    });
    locations["Glacier foot"].connected_locations.push({location: locations["Fight the Frostback"], custom_text: "Go down to the black ice under the glacier, to [the Frostback]", travel_time: 90});

    locations["Glacier foot"].activities = {
        "rime-iron vein": new LocationGatheringActivity({
            //more ore while the thaw (world event) washes the rock clean
            activity_name: "mining",
            starting_text: "Mine the rime-iron veins beside the glacier",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Rime-iron ore", ammount: [[1, 1], [1, 2]], chance: [0.2, 0.6]},
                    {name: "Rime-iron ore", ammount: [[1, 2], [2, 3]], chance: [0.2, 0.5],
                     conditions: [{world_events: {active: "The thaw"}}], conditions_text: "more while the thaw washes the rock"},
                ],
                time_period: [120, 40],
                skill_required: [30, 45],
            },
            require_tool: true,
        }),
        "blue seam": new LocationGatheringActivity({
            //found by exploring the Glacier foot ("The blue seam")
            activity_name: "mining",
            starting_text: "Mine the blue seam under the ice",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Rime-iron ore", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.7]}],
                time_period: [120, 40],
                skill_required: [40, 55],
            },
            require_tool: true,
        }),
    };
    locations["Icewater shore"].activities = {
        "ice fishing": new LocationGatheringActivity({
            activity_name: "fishing",
            starting_text: "Fish through a hole in the ice",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Ice char", chance: [0.3, 0.7]},
                    {name: "Pike", chance: [0.05, 0.2]},
                ],
                roll_quality: true,
                time_period: [90, 30],
                skill_required: [25, 40],
            },
            require_tool: true,
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The thaw"] = new WorldEvent({
        //five days in which the meltwater floods the Ice caves (closed, start_conditions) and washes rime-iron out at the Glacier foot
        name: "world event thaw name",
        description: "world event thaw desc",
        notice_text: "world event thaw notice",
        witness_text: "world event thaw witness",
        start: {year: 999, month: 5, day: 15, hour: 6, minute: 0},
        duration: 7200,
        location_id: "Glacier foot",
        memory: "The thaw",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Rime-iron ore", count: 5}]},
    });
    world_events["The long night"] = new WorldEvent({
        //three days of darkness at midwinter: the aurora's creatures roam the Tundra and the Glacier tongue (locations above)
        name: "world event long night name",
        description: "world event long night desc",
        notice_text: "world event long night notice",
        witness_text: "world event long night witness",
        start: {year: 999, month: 11, day: 15, hour: 12, minute: 0},
        duration: 4320,
        location_id: "Rimehold",
        memory: "The long night",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Aurora mote", count: 2}]},
    });
}

function exploration({add_site}) {
    add_site("Rimehold", [
        {id: "rimehold warden roll", name: "The warden's roll", kind: "lore", effort: 200,
         text: "Carved in the stones of the wall by the gate, the names of the march-wardens, one under another, back to a time when the glacier was a day further north. "
             + "Each name has a line through it but the last"},
        {id: "rimehold frozen cellar", name: "A frozen cellar", kind: "item", effort: 400,
         target: [{item: "Spiced mead", count: 3}, {item: "Rime-iron ingot", count: 1}],
         text: "Under a burnt-out longhouse, a cellar sealed with ice, where someone stored their winter and never came back for it",
         rewards: {money: 3000}},
    ]);
    add_site("Glacier foot", [
        {id: "glacier foot frozen hunter", name: "The hunter in the ice", kind: "lore", effort: 300,
         text: "Deep in the clear ice of the cliff, a hunter in old furs with a spear of bone, frozen in mid-stride, looking back over his shoulder. "
             + "Whatever he was running from, it isn't in the ice with him"},
        {id: "glacier foot blue seam", name: "The blue seam", kind: "resource", effort: 600, target: "blue seam",
         conditions: {skills: {Mining: 30}}, conditions_text: "a miner's eye for the rock under the ice (Mining 30)",
         text: "Where the glacier has drawn back a little, a seam of pale blue ore runs under the ice, thicker than any vein the miners work"},
    ]);
    add_site("Icewater shore", [
        {id: "icewater singing ice", name: "The singing ice", kind: "lore", effort: 250,
         text: "On the coldest nights, the ice of the lake sings, long notes that run from shore to shore. The fishers say it's the lake talking to the hermit, and that he answers"},
    ]);
    add_site("Hermit's isle", [
        {id: "hermit isle grotto", name: "The grotto under the isle", kind: "location", effort: 700, target: "Frozen grotto",
         text: "Under the floor of the hermit's hut, a trapdoor, and under it, a stair cut in the ice going down into the lake. The hermit says he keeps it shut for a reason"},
        {id: "hermit isle hoard", name: "The hermit's hoard", kind: "item", effort: 1200, deep: true,
         conditions: {skills: {Climbing: 35}}, conditions_text: "up the ice of the isle's cliff, where nobody looks (Climbing 35)",
         target: [{item: "Radiant ruby", count: 1}, {item: "Barrow silver", count: 2}],
         text: "In a crack high on the isle's cliff, a bundle of oilcloth: what the hermit took from the barrow when he was young, before he came out here to forget it",
         rewards: {money: 8000}},
    ]);
    add_site("Cairn camp", [
        {id: "cairn camp first cairn", name: "The first cairn", kind: "lore", effort: 300,
         text: "The great cairn of the camp has a stone at its heart carved with a road, a wall and a sun. The hunters say the first people of the march built it, "
             + "to tell the ones after them that there was a way south"},
        {id: "cairn camp mammoth graveyard", name: "The mammoth graveyard", kind: "item", effort: 800,
         conditions: {season: {yes: ["Autumn", "Winter"]}}, conditions_text: "where the old mammoths go to die, when the herds pass (autumn or winter)",
         target: [{item: "Mammoth ivory", count: 2}],
         text: "In a hollow of the tundra, under the snow, the bones of a hundred mammoths, where the old ones of the herd come to lie down"},
    ]);
}

function passages({add_passage, Passage}) {
    //the hunters' dog sledges between Rimehold and the Cairn camp, faster than walking, twice a day
    add_passage(new Passage({
        id: "cairn sledge",
        name: "the dog sledge",
        kind: "wagon",
        from: "Rimehold",
        to: "Cairn camp",
        fare: 200,
        duration: 90,
        departures: {hours: [8, 16]},
        description: "A long sledge pulled by twelve shaggy dogs, that runs out to the hunters' camp with salt and flour and comes back with furs.",
    }));
    add_passage(new Passage({
        id: "cairn sledge back",
        name: "the dog sledge",
        kind: "wagon",
        from: "Cairn camp",
        to: "Rimehold",
        fare: 200,
        duration: 90,
        departures: {hours: [11, 19]},
        description: "The sledge runs back to Rimehold, piled with frostfur, the dogs barking all the way.",
    }));
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the march-warden's bounties, on the gate of Rimehold (the guild posts them)
        id: "Adventurers' guild (Frostmarch)",
        name: "board guild frostmarch",
        location_id: "Rimehold",
        guild_id: "Adventurer",
        region: "Frostmarch",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Frostmarch": 5}, ...data, board: "Adventurers' guild (Frostmarch)"});
    guild({id: "guild march glacier", rank: 4, kind: "kill", target: {enemies: ["Snow lynx", "Rime beetle"]}, count: [8, 15], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild march wolves", rank: 4, kind: "kill", target: {enemies: ["Tundra wolf", "Icicle bat"]}, count: [8, 15], per_unit: {money: 800, guild_xp: 220}});
    guild({id: "guild march survey", rank: 4, kind: "survey", target: {region: "Frostmarch"}, count: [2, 4], per_unit: {money: 800, guild_xp: 100}});
    guild({id: "guild bounty ice troll", rank: 4, kind: "kill", target: {enemies: ["Ice troll"]}, count: [3, 5], per_unit: {money: 2000, guild_xp: 550}, weight: 0.3});
    guild({id: "guild march tundra", rank: 5, kind: "kill", target: {enemies: ["Snow bear", "Frost giant"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild march barrow", rank: 5, kind: "kill", target: {enemies: ["Barrow guard", "Barrow wight"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild march lights", rank: 5, kind: "kill", target: {enemies: ["Aurora wisp", "Aurora drake"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild march ivory", rank: 5, kind: "deliver", target: {item: "Mammoth ivory"}, count: [2, 4], per_unit: {money: 2500, guild_xp: 500}});
    guild({id: "guild bounty ice wyrm", rank: 5, kind: "kill", target: {enemies: ["Ice wyrm"]}, count: [3, 5], per_unit: {money: 3500, guild_xp: 900}, weight: 0.3});

    add_board(new ContractBoard({
        //the furrier's commissions: pelts and worked fur
        id: "rimehold furrier",
        name: "board rimehold furrier",
        location_id: "Rimehold",
        npc_id: "rimeholdFurrier",
        region: "Frostmarch",
        refresh: "commission",
        conditions: {skills: {Butchering: 15}},
        gifts: [{items: [{item: "Spiced mead", count: 3}]}, {items: [{item: "Processed frostfur", count: 2}]}, {items: ["Frostfur coat"]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Frostmarch": 5}, ...data, board: "rimehold furrier", kind: "deliver"});
    commission({id: "furrier frostfur", target: {item: "Frostfur"}, count: [5, 10], conditions: {skills: {Butchering: 15}}});
    commission({id: "furrier processed frostfur", target: {item: "Processed frostfur"}, count: [2, 4], conditions: {skills: {Butchering: 28}}});
    commission({id: "furrier elk antlers", target: {item: "Elk antler"}, count: [2, 4], conditions: {skills: {Butchering: 20}}});
}

function property_upgrades({property_upgrades, PropertyUpgrade}) {
    property_upgrades["Rime forge"] = new PropertyUpgrade({
        //makes the Rimehold longhouse a tier 6 forge and furnace (its station has 2 of each; docs/world.md, W9)
        name: "Rime forge",
        description: "A great forge and furnace of black stone, banded with rime-iron that never cracks in the heat, where the march's smiths say any metal can be worked",
        price: 70000,
        materials: [{material_type: "stone brick", count: 30}, {item_id: "Rime-iron ingot", count: 10}],
        effects: {
            crafting_tiers: {forging: 4, smelting: 4},
        },
    });
}

function recipes({recipes, ItemRecipe}) {
    //the region's materials (docs/world.md, W9): the furrier teaches the worked fur, the smith the ingot and the torc; the coat is a row
    //of the Cape recipe, which needs no teaching once the fur is worked
    recipes.butchering.items["Processed frostfur"] = new ItemRecipe({
        name: "Processed frostfur",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Frostfur", count: 6}],
        result: {result_id: "Processed frostfur", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [28, 38],
        recipe_skill: "Butchering",
    });
    recipes.smelting.items["Rime-iron ingot"] = new ItemRecipe({
        name: "Rime-iron ingot",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Rime-iron ore", count: 5}, {material_type: "coal", count: 1}],
        result: {result_id: "Rime-iron ingot", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Smelting",
    });
    recipes.crafting.items["Rime-iron torc"] = new ItemRecipe({
        name: "Rime-iron torc",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Rime-iron ingot", count: 2}, {material_id: "Gold ingot", count: 1}],
        result: {result_id: "Rime-iron torc", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Crafting",
    });
    recipes.crafting.equipment["Cape"].materials.push({material_id: "Processed frostfur", count: 8, result_id: "Frostfur coat"});
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the march-warden keeps the roll of Rimehold's miners and ice fishers; natives of the region, faster there and heedless of its hazards
    worker_names["Frostmarch"] = {
        names: ["Asgeir", "Bodil", "Dagny", "Eirik", "Frode", "Gudrun", "Halvar", "Ingrid", "Jorunn", "Ketil", "Liv", "Magni"],
        family_names: ["Rimeson", "Snowfell", "Icewater", "Hearthsen", "Furwick", "Coldbrook"],
    };
    worker_halls["Rimehold hands"] = new WorkerHall({
        id: "Rimehold hands",
        npc: "marchWarden",
        location: "Rimehold",
        region: "Frostmarch",
        grades: {from: "B", to: "A"},
        skills: ["Mining", "Fishing"],
        natives: true,
        reputation_region: "Frostmarch",
    });
}

export default {
    id: "Frostmarch",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, passages, contracts, property_upgrades, recipes,
    worker_halls: add_worker_halls,
};
