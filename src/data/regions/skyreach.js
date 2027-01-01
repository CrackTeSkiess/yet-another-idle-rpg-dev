"use strict";

/*
    Skyreach (docs/world.md, W13): isles of rock that float in the wind above the Wyrm's roost, where the sky-monks of the Windward abbey keep a
    library of storm magic and walk ropes between towers that sway, classes A to S

    the way: the gryphon riders' ledge above the Eyrie, shown by the Eyrie's fifth clear (or, in a later life, remembered: "find the gryphon
    riders", memory "The Thunder roc"); their gryphons fly up to the abbey at dawn, for adventurers of rank A who pay the fare, and not in a
    tempest; or the Wind stair, half a day up stones that float in the wind, for a hero with Climbing config.wind_stair_climbing (or
    Equilibrium config.wind_stair_equilibrium); the way down the stair is open to anyone, slowly

    the twists:
    - gales (weather.js, is_gale()): a gale blows over the isles for the first share of every cycle of the climate's gales table, the same in
      every loop, and without a pause while the great tempest lasts (its gale_events); the location type "gale" (the Drifting isles, the Storm
      crown, the Upper sunspire) weighs on a hero whose footing doesn't hold (the stat gale_footing: the stormfeather cloak, the gale-grip balm,
      the Windstep spell, the roc's plume); the gale kites, the tempest shades and the storm drakes come out with it
    - thrown between isles: on the Drifting isles and the Storm crown, a gale may throw a hero whose footing doesn't hold onto the Stray isle
      (gale_throw, check_gale_throw() in main.js): a share of their health, the fight lost, and the walk back; Equilibrium lowers the chance,
      to nothing at its highest level
    - the Storm crown is always under a storm (its own climate, always_rains)
    - the great tempest (world event, 05/08): two days of gales; the eye of the tempest passes over the abbey, and a hero who clears it keeps
      the creatures of the eye off the sky-bridge to the Sunspire, or they tear it ("The torn sky-bridge", four days: the Sunspire is closed)

    zones: the Drifting isles (A), the Storm crown (S−), the lower, middle and upper Sunspire (S, the upper starts over when left), and the
    guardian, the Thunder roc (S+), after 3 clears of the upper Sunspire, for adventurers of rank A

    the creatures are in data/bestiary/skyreach.js; the texts are in the "skyreach" section of locales/english.js
*/

const gales = {cycle: 480, share: 0.3}; //a gale for 144 minutes of every 8 hours
const tempest = "The great tempest";

const region = {
    id: "Skyreach",
    name: "region skyreach name",
    description: "region skyreach desc",
    classes: {from: "A", to: "S"},
    hub: "Windward abbey",
    first_visit_souls: true,
    climate: {
        //cold and thin, and the wind never quite still: a gale for a few hours, three times a day, and two days without a pause in the tempest
        temperature: -6,
        season_scale: 0.7,
        day_scale: 1.2,
        gales,
        gale_events: [tempest],
    },
    charted_memory: "Charted skyreach",
    charted_achievement: "Cloudstrider",
    achievements: ["Cloudstrider", "Roc-slayer", "Windward friend"],
};

const reputation_tiers = {
    "Skyreach": [
        {
            message: "The sky-monks bow to you on the ropes now. The balance-keeper leaves three jars of her balm in your cell",
            rewards: {items: [{item: "Gale-grip balm", count: 3}]},
        },
        {
            message: "The featherwright gives you a bundle of the best stormfeathers of the year, the ones the gales bring only to the abbey's own towers",
            rewards: {items: [{item: "Stormfeather", count: 12}]},
        },
        {
            message: "The wind-prior gives you a topaz that fell out of a thundercloud onto the abbey's roof a hundred years ago, and that still hums in a storm",
            rewards: {items: [{item: "Radiant topaz", count: 1}]},
        },
        {
            message: "The monks ring every wind-bell of the abbey as you cross the courtyard, which they do only for one of their own",
            rewards: {achievements: ["Windward friend"]},
        },
    ],
};

const market_neighbours = {
    "Skyreach": ["Town"],
};

const market_demand = {
    //the isles have feathers and wind, and want everything that grows on the ground
    "Skyreach": [
        {tags: ["sky goods"], multiplier: 0.8},
        {tags: ["food"], multiplier: 1.3},
    ],
    "Town": [{tags: ["sky goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted skyreach"] = new Memory({
        name: "memory charted skyreach name",
        description: "memory charted skyreach desc",
    });
    memories["The Thunder roc"] = new Memory({
        //from beating the guardian; in a later life, the wind-prior opens the way to the Sunspire at once ("roc remember"), and the gryphon
        //riders' ledge can be found from the Mountain camp
        name: "memory thunder roc name",
        description: "memory thunder roc desc",
    });
    memories["The great tempest"] = new Memory({
        name: "memory great tempest name",
        description: "memory great tempest desc",
    });
    memories["The torn sky-bridge"] = new Memory({
        name: "memory torn sky-bridge name",
        description: "memory torn sky-bridge desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Cloudstrider"] = new Achievement({
        //every secret of Skyreach charted
        name: "achievement cloudstrider name",
        description: "achievement cloudstrider desc",
        title: "achievement cloudstrider title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Roc-slayer"] = new Achievement({
        //the region's guardian
        name: "achievement roc-slayer name",
        description: "achievement roc-slayer desc",
        title: "achievement roc-slayer title",
        bonuses: {
            xp_multipliers: {
                Equilibrium: 1.15,
            }
        }
    });
    achievements["Windward friend"] = new Achievement({
        //Skyreach reputation 1000
        name: "achievement windward friend name",
        description: "achievement windward friend desc",
        title: "achievement windward friend title",
        bonuses: {
            xp_multipliers: {
                Breathing: 1.1,
                Climbing: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Material, UsableItem, Artifact, Cape, Book, BookData, book_stats}) {
    item_templates["Stormfeather"] = new OtherItem({
        //picked up on the Stray isle, where the gales drop what they carry, and from the gale kites; the stormfeather weave's feather
        name: "Stormfeather",
        description: "A long grey feather that crackles when you stroke it, shed by something that flies in the storms above the isles. The wind can't take it from your hand",
        value: 260,
        tags: {"sky goods": true},
    });
    item_templates["Skymoss"] = new OtherItem({
        //picked on the abbey's terraces; the gale-grip balm's herb
        name: "Skymoss",
        description: "A pale green moss that grows on the windward side of the floating rocks and holds on to them in any gale. It's sticky, and smells of rain",
        value: 150,
        tags: {"sky goods": true},
    });
    item_templates["Stormfeather weave"] = new Material({
        //the featherwright teaches it ("weave"): stormfeathers woven on a cloud ray's hide; a cloak of it is a row of the Cape recipe
        name: "Stormfeather weave",
        description: "Stormfeathers woven tight on a backing of cloud ray hide, in the sky-monks' way. It's as light as a sigh, and the wind slides off it",
        value: 1100,
        tags: {"sky goods": true},
    });
    //loot
    item_templates["Kite talon"] = new OtherItem({
        name: "Kite talon",
        description: "A hooked talon of a gale kite, as long as a finger and sharp enough to hang on to a rock in a gale",
        value: 420,
    });
    item_templates["Driftstone horn"] = new OtherItem({
        name: "Driftstone horn",
        description: "A horn of a driftstone ram, ringed and heavy, worn smooth by a lifetime of butting rocks out of the sky",
        value: 450,
        tags: {"sky goods": true},
    });
    item_templates["Cloud ray hide"] = new OtherItem({
        name: "Cloud ray hide",
        description: "The thin grey hide of a cloud ray, soft as wet silk, that floats away if you let go of it",
        value: 520,
        tags: {"sky goods": true},
    });
    item_templates["Windworn core"] = new OtherItem({
        name: "Windworn core",
        description: "The heart of a windworn sentinel: a sphere of white stone with a whistle carved through it, that sings in the slightest breeze",
        value: 880,
        tags: {"sky goods": true},
    });
    item_templates["Shade essence"] = new OtherItem({
        name: "Shade essence",
        description: "A wisp of what a tempest shade was, caught in a jar: grey, cold, and moving even when the jar is still",
        value: 1250,
    });
    item_templates["Thunder eel skin"] = new OtherItem({
        name: "Thunder eel skin",
        description: "The long blue skin of a thunder eel, which still makes your fingers tingle when you touch it",
        value: 1300,
    });
    item_templates["Storm drake scale"] = new OtherItem({
        name: "Storm drake scale",
        description: "A scale of a storm drake, slate grey with a vein of white through it like a frozen bolt of lightning",
        value: 1450,
    });
    item_templates["Spire cog"] = new OtherItem({
        name: "Spire cog",
        description: "A cog of golden metal from a Sunspire warden, cut so finely that it turns at a breath, and warm as though it had stood in the sun",
        value: 1450,
        tags: {"sky goods": true},
    });
    item_templates["Dawn mote"] = new OtherItem({
        name: "Dawn mote",
        description: "A mote of the light a dawn seraph was made of, which floats above your palm and shines the colour of the first hour of the day",
        value: 1500,
    });
    item_templates["Gilded plume"] = new OtherItem({
        name: "Gilded plume",
        description: "A tail feather of a gilded eagle, gold from quill to tip, and heavier than a feather should be",
        value: 1800,
        tags: {"sky goods": true},
    });
    //the balance-keeper's balm, and the cloak that holds in a gale
    item_templates["Gale-grip balm"] = new UsableItem({
        name: "Gale-grip balm",
        description: "A sticky green balm of skymoss that the sky-monks rub on their soles and palms. For an hour, your feet hold on to the rock as the moss does",
        value: 650,
        effects: [{effect: "Gale grip", duration: 60}],
    });
    item_templates["Stormfeather cloak"] = new Cape({
        affix_themes: {"of sure footing": 4, elusive: 1.3}, //what its hide makes likelier (docs/affixes.md)
        //the Cape recipe's stormfeather weave row (recipes below)
        name: "Stormfeather cloak",
        description: "A long grey cloak of stormfeather weave with a hood, that the sky-monks wear on the ropes. The wind slides off it, and it doesn't pull you off your feet",
        value: 3600,
        item_tier: 7,
        base_defense: 8,
        base_stats: {
            gale_footing: {
                flat: 1,
            },
            cold_tolerance: {
                flat: 4,
            },
        }
    });
    //the guardian's trophy and the abbey's codex
    item_templates["Thunder plume"] = new Artifact({
        name: "Thunder plume",
        description: "The crest feather of the Thunder roc, as long as your arm, which crackles with the storm it came from. Whoever carries it stands in any wind as the roc did",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            gale_footing: {
                flat: 1,
            },
            agility: {
                multiplier: 1.08,
            },
            attack_speed: {
                multiplier: 1.05,
            },
        }
    });
    item_templates["Codex of the winds"] = new Book({
        //found by the Thunder roc; read, it teaches the sky-monks' balance (book_stats below)
        name: "Codex of the winds",
        description: "A codex of thin slate leaves, bound in stormfeather, which the first sky-monks wrote as they learned to live in the wind: how it blows, and how to stand in it",
        value: 60000,
        additional_description: "Equilibrium xp is 20% higher and Breathing xp 15% higher, and Elementalism xp 10% higher",
    });
    book_stats["Codex of the winds"] = new BookData({
        required_time: 1440,
        literacy_xp_rate: 8,
        bonuses: {
            xp_multipliers: {
                Equilibrium: 1.2,
                Breathing: 1.15,
                Elementalism: 1.1,
            },
        },
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Gale grip"] = new ActiveEffect({
        //the gale-grip balm: the stat gale_footing, so a gale place neither weighs on the hero nor throws them
        name: "Gale grip",
        description: "Your feet hold on to the rock in any wind",
        effects: {
            stats: {
                gale_footing: {flat: 1},
            }
        },
        group_tags: {gale_footing: 1},
        tags: {"buff": true},
    });
    effect_templates["Windstep"] = new ActiveEffect({
        //the spell (Elementalism): gale_footing, and a little lighter on the feet
        name: "Windstep",
        description: "The wind holds you up instead of pushing you down",
        effects: {
            stats: {
                gale_footing: {flat: 1},
                agility: {multiplier: 1.05},
            }
        },
        group_tags: {windstep: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Numbing sting"] = new ActiveEffect({
        //the cloud ray's tail
        name: "Numbing sting",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.9},
                agility: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {numbing_sting: 1},
    });
    effect_templates["Thunderstruck"] = new ActiveEffect({
        //the thunder eels' and the storm drakes'
        name: "Thunderstruck",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.85},
                health_loss_flat: {flat: -20},
            }
        },
        tags: {"debuff": true},
        group_tags: {thunderstruck: 1},
    });
    effect_templates["Roc's thunder"] = new ActiveEffect({
        //the Thunder roc's
        name: "Roc's thunder",
        effects: {
            stats: {
                health_loss_flat: {flat: -40},
                attack_speed: {multiplier: 0.85},
                agility: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {rocs_thunder: 1},
    });
}

function spells({spells, Spell}) {
    spells["Windstep"] = new Spell({
        //the storm-scribe teaches it to an awakened hero with Elementalism 30; keep it up on the isles
        name: "spell windstep name",
        description: "spell windstep desc",
        school: "Elementalism",
        utility: true,
        mana_cost: 25,
        effect: {id: "Windstep", duration: 30},
        xp: 6,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["gryphon-master"] = new DialogueComponent({
        //the master of the gryphon riders, on their ledge above the Eyrie: the flights and the Wind stair
        name: "gryphon-master",
        description: "gryphon-master description",
        textlines: {
            "hello": new Textline({
                name: "gryphon-master hello",
                text: "gryphon-master hello answ",
                rewards: {
                    textlines: [{dialogue: "gryphon-master", lines: ["flights", "stair"]}],
                },
                locks_lines: ["hello"],
            }),
            "flights": new Textline({
                name: "gryphon-master flights",
                text: "gryphon-master flights answ",
                is_unlocked: false,
                locks_lines: ["flights"],
            }),
            "stair": new Textline({
                name: "gryphon-master stair",
                text: "gryphon-master stair answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Climbing: 600},
                },
                locks_lines: ["stair"],
            }),
        },
    });

    dialogues["wind-prior"] = new DialogueComponent({
        //the head of the Windward abbey: the abbey, the gales, the isles, the tempest and the Thunder roc
        name: "wind-prior",
        description: "wind-prior description",
        textlines: {
            "hello": new Textline({
                name: "wind-prior hello",
                text: "wind-prior hello answ",
                rewards: {
                    textlines: [{dialogue: "wind-prior", lines: ["abbey", "gales", "isles"]}],
                },
                locks_lines: ["hello"],
            }),
            "abbey": new Textline({
                name: "wind-prior abbey",
                text: "wind-prior abbey answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["abbey"],
            }),
            "gales": new Textline({
                name: "wind-prior gales",
                text: "wind-prior gales answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Equilibrium: 600},
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["gales"],
            }),
            "isles": new Textline({
                name: "wind-prior isles",
                text: "wind-prior isles answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["isles"],
            }),
            "tempest": new Textline({
                //while the great tempest blows: what the eye means for the sky-bridge
                name: "wind-prior tempest",
                text: "wind-prior tempest answ",
                display_conditions: {world_events: {active: tempest}},
                locks_lines: ["tempest"],
            }),
            "roc": new Textline({
                //3 clears of the upper Sunspire
                name: "wind-prior roc",
                text: "wind-prior roc answ",
                is_unlocked: false,
                locks_lines: ["roc", "roc remember"],
            }),
            "roc remember": new Textline({
                //a later life (memory "The Thunder roc"): the prior opens the way to the Sunspire at once
                name: "wind-prior roc remember",
                text: "wind-prior roc remember answ",
                display_conditions: {regression: {memories: {all: ["The Thunder roc"]}}},
                rewards: {
                    locations: [{location: "Storm crown"}, {location: "Lower sunspire"}, {location: "Middle sunspire"}, {location: "Upper sunspire"},
                                {location: "Fight the Thunder roc"}],
                },
                locks_lines: ["roc remember", "roc"],
            }),
        },
    });

    dialogues["storm-scribe"] = new DialogueComponent({
        //the keeper of the abbey's library of storm magic: Windstep
        name: "storm-scribe",
        description: "storm-scribe description",
        textlines: {
            "hello": new Textline({
                name: "storm-scribe hello",
                text: "storm-scribe hello answ",
                rewards: {
                    textlines: [{dialogue: "storm-scribe", lines: ["library"]}],
                },
                locks_lines: ["hello"],
            }),
            "library": new Textline({
                name: "storm-scribe library",
                text: "storm-scribe library answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Elementalism: 600},
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["library"],
            }),
            "windstep": new Textline({
                //an awakened hero who has some Elementalism (docs/world.md: the isles teach the storm's magic)
                name: "storm-scribe windstep",
                text: "storm-scribe windstep answ",
                display_conditions: {magic: {awakened: true, lacks_spells: ["Windstep"]}, skills: {Elementalism: 30}},
                rewards: {
                    spells: ["Windstep"],
                },
                locks_lines: ["windstep"],
            }),
        },
    });

    dialogues["balance-keeper"] = new DialogueComponent({
        //the monk who teaches the ropes: Equilibrium, Breathing, and the balm
        name: "balance-keeper",
        description: "balance-keeper description",
        textlines: {
            "hello": new Textline({
                name: "balance-keeper hello",
                text: "balance-keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "balance-keeper", lines: ["ropes", "breath"]}],
                },
                locks_lines: ["hello"],
            }),
            "ropes": new Textline({
                //opens the rope-walk (the abbey's balancing)
                name: "balance-keeper ropes",
                text: "balance-keeper ropes answ",
                is_unlocked: false,
                rewards: {
                    activities: [{location: "Windward abbey", activity: "balancing"}],
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["ropes"],
            }),
            "breath": new Textline({
                name: "balance-keeper breath",
                text: "balance-keeper breath answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Breathing: 600},
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["breath"],
            }),
            "balm": new Textline({
                //for an alchemist who can make it
                name: "balance-keeper balm",
                text: "balance-keeper balm answ",
                display_conditions: {skills: {Alchemy: 32}},
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Gale-grip balm"}],
                },
                locks_lines: ["balm"],
            }),
        },
    });

    dialogues["featherwright"] = new DialogueComponent({
        //the abbey's weaver of feathers: the trade, and the weave
        name: "featherwright",
        description: "featherwright description",
        textlines: {
            "hello": new Textline({
                name: "featherwright hello",
                text: "featherwright hello answ",
                rewards: {
                    textlines: [{dialogue: "featherwright", lines: ["feathers"]}],
                },
                locks_lines: ["hello"],
            }),
            "feathers": new Textline({
                name: "featherwright feathers",
                text: "featherwright feathers answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Skyreach": 20},
                },
                locks_lines: ["feathers"],
            }),
            "weave": new Textline({
                //for a crafter who can weave it
                name: "featherwright weave",
                text: "featherwright weave answ",
                display_conditions: {skills: {Crafting: 38}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Stormfeather weave"}],
                },
                locks_lines: ["weave"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Featherwright"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Stormfeather", count: [4, 10]}),
                new TradeItem({item_name: "Skymoss", count: [5, 12]}),
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Gale-grip balm", count: [1, 3], chance: 0.7}),
                new TradeItem({item_name: "Stormfeather weave", count: [1, 2], chance: 0.4}),
                new TradeItem({item_name: "Stormfeather cloak", count: [1], quality: [80, 120], chance: 0.3}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["featherwright"] = new TraderComponent({
        inventory_template: "Featherwright",
        is_unlocked: true,
        trade_text: "Look at the featherwright's wares",
        profit_margin: 1.5,
    });
}

const npcs = [
    {id: "gryphonMaster", name: "gryphon-master", dialogue: "gryphon-master"},
    {id: "windPrior", name: "wind-prior", dialogue: "wind-prior"},
    {id: "stormScribe", name: "storm-scribe", dialogue: "storm-scribe"},
    {id: "balanceKeeper", name: "balance-keeper", dialogue: "balance-keeper"},
    {id: "featherwright", name: "featherwright", dialogue: "featherwright", trader: "featherwright"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationCrafting, LocationActivity, LocationGatheringActivity, GameAction, config}) {
    //the Storm crown's storm never leaves it (W8's always_rains), with the gales of the region still blowing through it
    const storm_climate = {...region.climate, always_rains: true};

    locations["Gryphon ledge"] = new SafeLocation({
        connected_locations: [{location: locations["Mountain camp"], custom_text: "Climb back down to the [Mountain camp]", travel_time: 240, travel_time_skills: ["Climbing"]}],
        description: "A wide ledge above the Eyrie, fenced with gryphon bones, where the gryphon riders keep their tamed beasts in pens cut into the cliff. Far above, past the "
                   + "wyrm's roost and the clouds, rocks float in the sky, and a stair of stones goes up to them through the wind",
        name: "Gryphon ledge",
        region: "Skyreach",
        is_unlocked: false,
        npcs: ["gryphonMaster"],
        getBackgroundNoises: function() {
            return ["*A gryphon screeches in its pen, and another answers*", "*The wind howls along the cliff*", "*A rider whistles, and wings beat overhead*"];
        },
        temperature_modifier: -6,
    });
    locations["Mountain camp"].connected_locations.push({location: locations["Gryphon ledge"], custom_text: "Climb past the Eyrie to the [Gryphon ledge]", travel_time: 240,
        travel_time_skills: ["Climbing"]});
    //the Eyrie's fifth clear: the riders have seen the manticores fall, and show the hero their ledge, and the isles above it
    locations["Eyrie"].rewards_with_clear_requirement.push({
        required_clear_count: 5,
        locations: [{location: "Gryphon ledge"}, {location: "Windward abbey"}],
        rumours: ["Skyreach"],
        messages: ["Gryphons with saddles on their backs circle above the empty eyrie, and one of their riders waves you up to a ledge higher on the cliff. Above it, far above, rocks float in the sky"],
    });
    locations["Mountain camp"].actions = {
        ...(locations["Mountain camp"].actions || {}),
        //a later life (memory "The Thunder roc"): the hero knows where the gryphon riders keep their ledge, and needs no clears of the Eyrie
        "find the gryphon riders": new GameAction({
            action_id: "find the gryphon riders",
            starting_text: "Look for the gryphon riders' ledge above the Eyrie",
            description: "You remember a ledge fenced with gryphon bones above the Eyrie, and riders who fly up to the floating isles at dawn",
            action_text: "Climbing along the cliffs above the Eyrie",
            success_text: "There, above the Eyrie, the fence of gryphon bones, and the riders, who look up from their saddles as if they had been waiting for you",
            display_conditions: {
                regression: {memories: {all: ["The Thunder roc"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 120,
            success_chances: [1],
            rewards: {
                locations: [{location: "Gryphon ledge"}, {location: "Windward abbey"}],
            },
        }),
    };

    locations["Windward abbey"] = new SafeLocation({
        connected_locations: [{location: locations["Gryphon ledge"], custom_text: "Climb down the [Wind stair], slowly", travel_time: 1080}],
        description: "An abbey of white stone built across three floating rocks and tied together with ropes and bridges that sway in the wind: towers with wind-bells in every "
                   + "window, a library with shutters bolted against the storms, and monks in grey who walk the ropes between the towers as you'd walk a road",
        name: "Windward abbey",
        region: "Skyreach",
        market_region: "Skyreach",
        is_unlocked: false,
        npcs: ["windPrior", "stormScribe", "balanceKeeper", "featherwright"],
        housing: new LocationHousing({
            //the guest cells: a bed, by the night
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text guest cell",
            rent: {price: 900, nights: 3},
        }),
        crafting: new LocationCrafting({
            //the abbey's workroom, where the featherwright weaves and the balance-keeper makes her balm
            is_unlocked: true,
            use_text: "craft windward workroom",
            tiers: {
                crafting: 6,
                alchemy: 5,
                cooking: 3,
            },
        }),
        getBackgroundNoises: function() {
            return ["*A hundred wind-bells ring at once as the wind changes*", "*A monk runs across a rope bridge, which swings, and doesn't fall*",
                    "*The shutters of the library bang in the wind*", "*Far below, through a gap in the clouds, a gryphon circles*"];
        },
    });
    //the Wind stair: half a day up stones that float in the wind, for a climber, or someone whose balance is good enough
    locations["Gryphon ledge"].connected_locations.push({location: locations["Windward abbey"], custom_text: "Climb the [Wind stair] to the Windward abbey",
        travel_time: 720, azimuth: 0,
        start_conditions: {skills: {Climbing: config.wind_stair_climbing}},
        alternative_conditions: [{skills: {Equilibrium: config.wind_stair_equilibrium}}],
        conditions_text: `half a day up stones that float in the wind (Climbing ${config.wind_stair_climbing}, or Equilibrium ${config.wind_stair_equilibrium})`});
    locations["Windward abbey"].activities = {
        "balancing": new LocationActivity({
            //the balance-keeper's ropes ("ropes")
            activity_name: "balancing",
            starting_text: "Walk the ropes between the towers, like the monks",
            skill_xp_per_tick: 3,
            is_unlocked: false,
        }),
        "skymoss": new LocationGatheringActivity({
            activity_name: "herbalism",
            starting_text: "Pick skymoss on the abbey's windward terraces",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Skymoss", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.8]}],
                time_period: [90, 30],
                skill_required: [30, 44],
            },
            require_tool: false,
        }),
    };

    locations["Stray isle"] = new SafeLocation({
        //where the gales of the Drifting isles and the Storm crown throw a hero whose footing doesn't hold (gale_throw below)
        connected_locations: [{location: locations["Windward abbey"], custom_text: "Cross the long rope bridge back to the [Windward abbey]", travel_time: 120}],
        description: "A lonely rock that floats at the edge of the isles, where the wind drops everything it carries: feathers, branches, the bones of birds, and now and then "
                   + "someone who didn't hold on. A long rope bridge sags back towards the abbey",
        name: "Stray isle",
        region: "Skyreach",
        is_unlocked: true,
        getBackgroundNoises: function() {
            return ["*Feathers drift down out of the sky like snow*", "*The rope bridge creaks in the wind*", "*Something lands with a thump on the far side of the rock*"];
        },
        temperature_modifier: -2,
    });
    locations["Windward abbey"].connected_locations.push({location: locations["Stray isle"], custom_text: "Cross the long rope bridge to the [Stray isle]", travel_time: 120, azimuth: 250});
    locations["Stray isle"].activities = {
        "stormfeathers": new LocationGatheringActivity({
            //the gales drop them here
            activity_name: "herbalism",
            starting_text: "Pick up the stormfeathers the gales dropped",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Stormfeather", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.7]}],
                time_period: [100, 35],
                skill_required: [32, 46],
            },
            require_tool: false,
        }),
    };

    const stray_isle_throw = text => ({to: ["Stray isle"], chance: 0.3, text});

    locations["Drifting isles"] = new CombatZone({
        description: "Rocks of every size that drift around the abbey in the wind, some no bigger than a cart, some with trees and springs on them, close enough to jump between "
                   + "when the wind is kind. Kites hunt between them, and rams leap from one to the next as if the sky were a meadow",
        enemies_list: [
            {enemy: "Gale kite", weight: 1.5},
            {enemy: "Driftstone ram", weight: 1.5},
            {enemy: "Cloud ray", weight: 1},
            {enemy: "Windworn sentinel", weight: 1},
            //the kites ride the gales
            {enemy: "Gale kite", weight: 2, conditions: {weather: {gale: true}}},
        ],
        types: [{type: "gale", stage: 1, xp_gain: 6}, {type: "open", stage: 2, xp_gain: 4}, {type: "thin air", stage: 2, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Drifting isles",
        leave_text: "Jump back to the abbey",
        parent_location: locations["Windward abbey"],
        temperature_modifier: -2,
        first_reward: {
            xp: 22000,
            reputation: {"Skyreach": 30},
        },
        repeatable_reward: {
            xp: 11000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Storm crown"}],
            },
        ],
    });
    locations["Drifting isles"].gale_throw = stray_isle_throw("The gale lifts you off the rock you're standing on and throws you over the sky, end over end, until you land, "
                                                            + "hard, on the Stray isle");
    locations["Windward abbey"].connected_locations.push({location: locations["Drifting isles"], custom_text: "Jump out onto the [Drifting isles]", travel_time: 30, azimuth: 180});

    locations["Storm crown"] = new CombatZone({
        description: "The highest of the floating rocks, a jagged crown of black stone under a thundercloud that has never moved off it, where the lightning strikes ten times a "
                   + "minute and the things that live in the storm come down to feed on it",
        enemies_list: [
            {enemy: "Tempest shade", weight: 1.5},
            {enemy: "Thunder eel", weight: 1.5},
            {enemy: "Storm drake", weight: 1},
            //the shades and the drakes come down with the gale
            {enemy: "Tempest shade", weight: 1, conditions: {weather: {gale: true}}},
            {enemy: "Storm drake", weight: 1.5, conditions: {weather: {gale: true}}},
        ],
        types: [{type: "gale", stage: 2, xp_gain: 7}, {type: "open", stage: 2, xp_gain: 4}, {type: "thin air", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Storm crown",
        leave_text: "Climb back down out of the storm",
        parent_location: locations["Windward abbey"],
        temperature_modifier: -4,
        first_reward: {
            xp: 32000,
            reputation: {"Skyreach": 30},
        },
        repeatable_reward: {
            xp: 16000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Lower sunspire"}],
            },
        ],
        unlock_text: "Above the drifting isles, a crown of black rock rides under a thundercloud that never moves, and the ropes of the abbey reach even there",
    });
    locations["Storm crown"].climate = storm_climate;
    locations["Storm crown"].gale_throw = {...stray_isle_throw("The gale tears you off the crown and through the storm, with the lightning all around you, and drops you on "
                                                             + "the Stray isle"), chance: 0.4};
    locations["Windward abbey"].connected_locations.push({location: locations["Storm crown"], custom_text: "Climb up into the [Storm crown]", travel_time: 90, azimuth: 0});

    //the Sunspire: a tower of gold and glass on the highest isle, past the sky-bridge, closed while the bridge is torn
    const spire_open = {world_events: {inactive: "The torn sky-bridge"}};
    const spire = ({name, description, enemies_list, types, xp, unlock_text, resets = false, rewards_with_clear_requirement}) => new CombatZone({
        description,
        enemies_list,
        types,
        enemy_count: resets ? 25 : 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name,
        leave_text: "Cross the sky-bridge back to the abbey",
        parent_location: locations["Windward abbey"],
        start_conditions: spire_open,
        resets_progress_on_leave: resets,
        first_reward: {
            xp,
            reputation: {"Skyreach": 30},
        },
        repeatable_reward: {
            xp: xp / 2,
        },
        rewards_with_clear_requirement,
        unlock_text,
    });
    locations["Lower sunspire"] = spire({
        name: "Lower sunspire",
        description: "The foot of the Sunspire, a tower of gold and glass that the builders of the isles left on the highest rock, where wardens of gold metal still walk the halls "
                   + "they were made to keep",
        enemies_list: [
            {enemy: "Sunspire warden", weight: 2},
            {enemy: "Thunder eel", weight: 1},
        ],
        types: [{type: "open", stage: 1, xp_gain: 4}, {type: "thin air", stage: 2, xp_gain: 6}],
        xp: 36000,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Middle sunspire"}]}],
        unlock_text: "From the Storm crown, you see it, on the highest of the isles: a tower of gold and glass, and a bridge of rope going out to it from the abbey",
    });
    locations["Middle sunspire"] = spire({
        name: "Middle sunspire",
        description: "The galleries of the Sunspire, where the sun comes through walls of glass and makes shapes of light on the floor, and some of the shapes move",
        enemies_list: [
            {enemy: "Dawn seraph", weight: 2},
            {enemy: "Sunspire warden", weight: 1},
        ],
        types: [{type: "open", stage: 1, xp_gain: 4}, {type: "thin air", stage: 2, xp_gain: 6}],
        xp: 40000,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Upper sunspire"}]}],
        unlock_text: "Past the wardens, a stair goes up into the light, and there's singing in it",
    });
    locations["Upper sunspire"] = spire({
        //starts over when the hero leaves it
        name: "Upper sunspire",
        description: "The top of the Sunspire, open to the sky and the gales, a ring of golden columns around a nest as big as a house, where gilded eagles keep watch for what nests in it",
        enemies_list: [
            {enemy: "Gilded eagle", weight: 2},
            {enemy: "Dawn seraph", weight: 1},
        ],
        types: [{type: "gale", stage: 2, xp_gain: 8}, {type: "open", stage: 2, xp_gain: 4}, {type: "thin air", stage: 2, xp_gain: 6}],
        xp: 44000,
        resets: true,
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Thunder roc"}],
                textlines: [{dialogue: "wind-prior", lines: ["roc"]}],
                //the prior's shortcut is for a later life: in this one, the hero found the way up alone
                locks: {textlines: {"wind-prior": ["roc remember"]}},
            },
        ],
        unlock_text: "Above the galleries, the tower opens to the sky, and something huge has built its nest at the very top",
    });
    locations["Windward abbey"].connected_locations.push(
        {location: locations["Lower sunspire"], custom_text: "Cross the sky-bridge to the [Lower sunspire]", travel_time: 120, azimuth: 30},
        {location: locations["Middle sunspire"], custom_text: "Climb to the [Middle sunspire]", travel_time: 160, azimuth: 30},
        {location: locations["Upper sunspire"], custom_text: "Climb to the [Upper sunspire]", travel_time: 200, azimuth: 30},
    );

    locations["Fight the Thunder roc"] = new ChallengeZone({
        //the region's guardian (S+): one fight per loop, like the other guardians; for adventurers of rank A
        description: "On the nest at the top of the Sunspire, a bird as big as a ship, grey as a thundercloud, with lightning running in its feathers: the Thunder roc, whose wings "
                   + "make the gales of the isles",
        enemy_count: 1,
        types: [{type: "gale", stage: 2, xp_gain: 8}, {type: "thin air", stage: 2, xp_gain: 6}],
        enemies_list: ["The Thunder roc"],
        is_unlocked: false,
        name: "Fight the Thunder roc",
        leave_text: "Run back down the tower",
        parent_location: locations["Windward abbey"],
        start_conditions: {guild_ranks: {Adventurer: 5}, ...spire_open},
        first_reward: {
            xp: 60000,
        },
        repeatable_reward: {
            items: ["Thunder plume", "Codex of the winds"],
            achievements: ["Roc-slayer"],
            memories: ["The Thunder roc"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The wind-prior tells you what nests on the top of the Sunspire, and why the gales of the isles never stop for long",
    });
    locations["Windward abbey"].connected_locations.push({location: locations["Fight the Thunder roc"], custom_text: "Climb to the nest of [the Thunder roc]", travel_time: 220});

    locations["Eye of the tempest"] = new CombatZone({
        //only while the great tempest blows: clearing it keeps the creatures of the eye off the sky-bridge (flag is_sky_bridge_held), or they tear it
        description: "The eye of the great tempest, a circle of still air over the abbey with walls of storm all around it, and in it, the things the storm has carried up from the "
                   + "crown, all of them making for the ropes of the sky-bridge",
        enemies_list: [
            {enemy: "Tempest shade", weight: 2},
            {enemy: "Storm drake", weight: 1},
            {enemy: "Thunder eel", weight: 1},
        ],
        types: [{type: "open", stage: 2, xp_gain: 6}, {type: "thin air", stage: 2, xp_gain: 6}],
        enemy_count: 20,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Eye of the tempest",
        leave_text: "Go back inside the abbey",
        parent_location: locations["Windward abbey"],
        start_conditions: {world_events: {active: tempest}},
        first_reward: {
            xp: 30000,
            flags: ["is_sky_bridge_held"],
        },
        repeatable_reward: {
            xp: 10000,
        },
    });
    locations["Windward abbey"].connected_locations.push({location: locations["Eye of the tempest"], custom_text: "Go out into the [Eye of the tempest]", travel_time: 20});
}

function world_events({world_events, WorldEvent}) {
    world_events[tempest] = new WorldEvent({
        //two days of gales without a pause, no gryphon flights; the eye passes over the abbey, and a hero who clears it holds the sky-bridge
        name: "world event great tempest name",
        description: "world event great tempest desc",
        notice_text: "world event great tempest notice",
        witness_text: "world event great tempest witness",
        start: {year: 999, month: 8, day: 5, hour: 6, minute: 0},
        duration: 2880,
        location_id: "Windward abbey",
        memory: "The great tempest",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Stormfeather", count: 5}]},
        outcomes: [
            {
                id: "held",
                name: "world event great tempest outcome held",
                text: "world event great tempest outcome held text",
                conditions: {flags: ["is_sky_bridge_held"]},
                rewards: {reputation: {"Skyreach": 100}, items: [{item: "Stormfeather weave", count: 2}]},
            },
            {
                id: "torn",
                name: "world event great tempest outcome torn",
                text: "world event great tempest outcome torn text",
            },
        ],
    });
    world_events["The torn sky-bridge"] = new WorldEvent({
        //four days after a tempest nobody held the bridge through: the Sunspire is out of reach
        name: "world event torn sky-bridge name",
        description: "world event torn sky-bridge desc",
        notice_text: "world event torn sky-bridge notice",
        witness_text: "world event torn sky-bridge witness",
        start: {year: 999, month: 8, day: 7, hour: 6, minute: 0},
        duration: 5760,
        location_id: "Windward abbey",
        memory: "The torn sky-bridge",
        noticed_from: "location",
        follows: {event: tempest, outcome: "torn"},
        witness_rewards: {items: [{item: "Stormfeather", count: 3}]},
    });
}

function exploration({add_site}) {
    add_site("Windward abbey", [
        {id: "windward abbey first bell", name: "The first bell", kind: "lore", effort: 300,
         text: "In the oldest tower, a wind-bell of green bronze with no clapper, which the first monks hung there and which rings anyway, when the wind comes from a direction "
             + "it has never come from before"},
        {id: "windward abbey bell-ringers cache", name: "A bell-ringer's cache", kind: "item", effort: 600,
         target: [{item: "Gale-grip balm", count: 2}, {item: "Stormfeather", count: 4}],
         text: "Behind a loose stone of a bell tower, a bell-ringer's cache: what they kept for the day the ropes would break",
         rewards: {money: 5000}},
        {id: "windward abbey storm vault", name: "The storm vault", kind: "lore", effort: 900,
         conditions: {skills: {Elementalism: 30}}, conditions_text: "an ear for the storm's magic (Elementalism 30)",
         text: "Under the library, a vault where the monks keep the lightning they caught: jars of glass and copper that hum, and on the wall, the name of every monk the "
             + "catching killed"},
        {id: "windward abbey builders room", name: "The builders' room", kind: "item", effort: 1500, deep: true,
         conditions: {skills: {Equilibrium: 45, Climbing: 45}}, conditions_text: "the balance and the grip to reach a room under the abbey's lowest rock (Equilibrium 45, Climbing 45)",
         target: [{item: "Radiant topaz", count: 1}, {item: "Spire cog", count: 1}],
         text: "Under the lowest of the abbey's rocks, upside down, a room the builders of the Sunspire left: their tools, a plan of the tower, and a gold cog they never set",
         rewards: {money: 14000}},
    ]);
    add_site("Stray isle", [
        {id: "stray isle strays", name: "The strays", kind: "lore", effort: 300,
         text: "On the far side of the isle, a ring of cairns, one for each of those the gales threw here who didn't get up again, with what they carried laid on top"},
        {id: "stray isle wind-cave", name: "The wind-cave", kind: "item", effort: 600,
         target: [{item: "Skymoss", count: 6}, {item: "Kite talon", count: 2}],
         text: "A cave right through the rock that the wind howls through, and in it, all the wind brought and couldn't take back out",
         rewards: {money: 5500}},
        {id: "stray isle lost rider", name: "The lost rider", kind: "item", effort: 800,
         target: [{item: "Gale-grip balm", count: 2}, {item: "Stormfeather weave", count: 1}],
         text: "The saddle of a gryphon rider, and the rider's pack, caught in a crack of the rock where they fell, years ago",
         rewards: {money: 6000}},
        {id: "stray isle sky anchor", name: "The sky anchor", kind: "item", effort: 1600, deep: true,
         conditions: {skills: {Breathing: 40}}, conditions_text: "lungs that can hold on in the thin air under the isle (Breathing 40)",
         target: [{item: "Radiant topaz", count: 1}, {item: "Gilded plume", count: 1}],
         text: "Under the isle, hanging from a chain into the empty sky, an anchor the builders of the isles left to hold this rock where it is. Things have been caught on it "
             + "for a thousand years",
         rewards: {money: 15000}},
    ]);
}

function passages({add_passage, Passage}) {
    //the gryphon flights: up to the abbey at dawn for adventurers of rank A who pay, down at dusk; none in the great tempest
    add_passage(new Passage({
        id: "gryphon flight",
        name: "the gryphon flight",
        kind: "flight",
        from: "Gryphon ledge",
        to: "Windward abbey",
        fare: 8000,
        duration: 240,
        departures: {hours: [5]},
        conditions: {guild_ranks: {Adventurer: 5}, world_events: {inactive: tempest}},
        conditions_text: "the riders fly only adventurers of rank A, and not in the great tempest",
        description: "The gryphon riders fly up to the Windward abbey at dawn, when the wind is calmest, with whoever the guild vouches for and can pay.",
    }));
    add_passage(new Passage({
        id: "gryphon flight back",
        name: "the gryphon flight",
        kind: "flight",
        from: "Windward abbey",
        to: "Gryphon ledge",
        fare: 8000,
        duration: 180,
        departures: {hours: [18]},
        conditions: {world_events: {inactive: tempest}},
        conditions_text: "the riders don't fly in the great tempest",
        description: "The gryphons glide back down to their ledge at dusk, with the monks' letters and whoever has had enough of the wind.",
    }));
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the featherwright's commissions: what the abbey's workroom needs
        id: "featherwright",
        name: "board featherwright",
        location_id: "Windward abbey",
        npc_id: "featherwright",
        region: "Skyreach",
        refresh: "commission",
        conditions: {skills: {Crafting: 30}},
        gifts: [{items: [{item: "Gale-grip balm", count: 2}]}, {items: [{item: "Stormfeather weave", count: 2}]}, {items: [{item: "Radiant topaz", count: 1}]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Skyreach": 5}, ...data, board: "featherwright", kind: "deliver"});
    commission({id: "featherwright stormfeathers", target: {item: "Stormfeather"}, count: [6, 12], conditions: {skills: {Crafting: 30}}});
    commission({id: "featherwright ray hides", target: {item: "Cloud ray hide"}, count: [2, 4], conditions: {skills: {Crafting: 34}}});
    commission({id: "featherwright weave", target: {item: "Stormfeather weave"}, count: [2, 4], conditions: {skills: {Crafting: 40}}});
    commission({id: "featherwright plumes", target: {item: "Gilded plume"}, count: [1, 2], conditions: {skills: {Crafting: 45}}});

    //the Adventurers' guild posts the isles' bounties in the abbey's gatehouse
    add_board(new ContractBoard({
        id: "Adventurers' guild (Skyreach)",
        name: "board guild skyreach",
        location_id: "Windward abbey",
        guild_id: "Adventurer",
        region: "Skyreach",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Skyreach": 5}, ...data, board: "Adventurers' guild (Skyreach)"});
    guild({id: "guild sky kites", rank: 5, kind: "kill", target: {enemies: ["Gale kite", "Driftstone ram"]}, count: [8, 15], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild sky rays", rank: 5, kind: "kill", target: {enemies: ["Cloud ray", "Windworn sentinel"]}, count: [6, 12], per_unit: {money: 1800, guild_xp: 460}});
    guild({id: "guild sky survey", rank: 5, kind: "survey", target: {region: "Skyreach"}, count: [2, 4], per_unit: {money: 1200, guild_xp: 140}});
    guild({id: "guild bounty windworn sentinel", rank: 5, kind: "kill", target: {enemies: ["Windworn sentinel"]}, count: [3, 5], per_unit: {money: 3400, guild_xp: 850}, weight: 0.3});
    guild({id: "guild sky crown", rank: 6, kind: "kill", target: {enemies: ["Tempest shade", "Thunder eel", "Storm drake"]}, count: [5, 10], per_unit: {money: 6500, guild_xp: 3200}});
    guild({id: "guild sky spire", rank: 6, kind: "kill", target: {enemies: ["Sunspire warden", "Dawn seraph"]}, count: [4, 8], per_unit: {money: 8000, guild_xp: 4000}});
    guild({id: "guild bounty gilded eagle", rank: 6, kind: "kill", target: {enemies: ["Gilded eagle"]}, count: [2, 4], per_unit: {money: 12000, guild_xp: 6000}, weight: 0.3});
}

function recipes({recipes, ItemRecipe}) {
    recipes.crafting.items["Stormfeather weave"] = new ItemRecipe({
        //the featherwright teaches it ("weave"); a cloak of it is a row of the Cape recipe, which needs no teaching once the weave is made
        name: "Stormfeather weave",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Stormfeather", count: 6}, {material_id: "Cloud ray hide", count: 1}],
        result: {result_id: "Stormfeather weave", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [38, 48],
        recipe_skill: "Crafting",
    });
    recipes.crafting.equipment["Cape"].materials.push({material_id: "Stormfeather weave", count: 8, result_id: "Stormfeather cloak"});
    recipes.alchemy.items["Gale-grip balm"] = new ItemRecipe({
        //the balance-keeper teaches it ("balm")
        name: "Gale-grip balm",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Skymoss", count: 3}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Gale-grip balm", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [32, 42],
        recipe_skill: "Alchemy",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the wind-prior sends the abbey's novices to gather on the isles, roped against the gales; natives of the region, faster there and heedless of its hazards
    worker_names["Skyreach"] = {
        names: ["Aeris", "Brisk", "Cirra", "Doran", "Eolande", "Falk", "Galen", "Halcyon", "Iria", "Jasra", "Kite", "Loftus"],
        family_names: ["Windward", "Cloudsley", "Highcliff", "Feathers", "Stormby", "Updraft"],
    };
    worker_halls["Abbey hands"] = new WorkerHall({
        id: "Abbey hands",
        npc: "windPrior",
        location: "Windward abbey",
        region: "Skyreach",
        grades: {from: "B", to: "A"},
        skills: ["Herbalism"],
        natives: true,
        reputation_region: "Skyreach",
    });
}

export default {
    id: "Skyreach",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, passages, contracts, recipes,
    worker_halls: add_worker_halls,
};
