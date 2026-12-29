"use strict";

/*
    the Scattered isles (docs/world.md, W8): islands far out at sea, two and a half days by ship from Brinemouth, classes B to A

    the way: the isles ship leaves the Harbour twice a week (the fare is the gate); it comes back twice a week, and the fishing fleet takes
    anyone home for nothing once a week, if slowly, so that a hero who spent their last coin is never stranded; there is no road

    Shellharbour, on Turtleback isle, is the hub (the harbourmaster, the pearl trader, the fishwife, the tide-speaker and the guild's
    branch), with the Driftwood inn and the Stilt house (a property, whose "Pearl-shell workshop" makes it a tier 6 workbench and still);
    fish and kelp are taken from the reefs, pearls from the Pearl lagoon (more under a full moon, black ones during the pearl moon), and coral
    from the lagoon's coral garden, once found (the region's materials: the tide-speaker teaches the "Deepbreath draught", the pearl trader
    the "Coral charm" and, once the isles know the hero, the "Pearl pendant")

    the twists:
    - under water (the location type "submerged", models/location.js, data/locations.js): the Coral shelf and the Sunken temple drown the
      hero, a share of their health every minute (Breathing lightens it), unless they breathe under water (the stat water_breathing): the
      Deepbreath draught, or Tidebreath, a Warding spell the tide-speaker teaches an awakened hero
    - island hopping: small boats from Shellharbour to Thunderhead isle and Wrecker's atoll and back, at set hours (passages); the atoll
      can also be reached over the reef at low tide (tides.js), or swum to (Swimming 35)
    - Thunderhead isle lies under a storm that never ends: Stormwatch cove has a climate of its own (always_rains, weather.js), which its
      zone shares, and the lightning's creatures live there

    zones: Turtleback shallows (B), the Coral shelf (B+, under water), Thunderhead heights (A, the storm), Wrecker's atoll (A, the
    wreckers), the Sunken temple's steps, nave and sanctum (A to A+, deep under water; the sanctum starts over when the hero leaves it),
    and the guardian, the Maw (A+), after 3 clears of the sanctum, for adventurers of rank A

    events: "The turtle hatching" (10/07/999, two nights in Shellharbour: the monitors come down to the beach for the hatchlings), "The pearl
    moon" (28/08/999, three nights of full moon, the months having 30 days: black pearls in the lagoon)
    the creatures are in data/bestiary/scattered_isles.js; the texts are in the "scattered_isles" section of locales/english.js
*/

const region = {
    id: "Scattered isles",
    name: "region scattered isles name",
    description: "region scattered isles desc",
    classes: {from: "B", to: "A"},
    hub: "Shellharbour",
    first_visit_souls: true,
    charted_memory: "Charted isles",
    charted_achievement: "Islander",
    achievements: ["Islander", "Mawbreaker", "Pearl of the isles"],
    //warm and mild all year, the sea keeping the days and the nights close (weather.js); Thunderhead isle has its own storm (Stormwatch cove)
    climate: {
        temperature: 6,
        season_scale: 0.4,
        day_scale: 0.5,
    },
};

//Thunderhead isle's weather: the isles' climate, under a storm that never ends
const thunderhead_climate = {
    temperature: 3,
    season_scale: 0.4,
    day_scale: 0.4,
    always_rains: true,
};

const reputation_tiers = {
    "Scattered isles": [
        {
            message: "The fishwives of Shellharbour wave you over and hand you a few draughts their divers swear by",
            rewards: {items: [{item: "Deepbreath draught", count: 3}]},
        },
        {
            message: "The islanders count you as one of their own. The owner of the Stilt house lowers the price",
            property_discount: 0.1,
        },
        {
            message: "The pearl divers take you out to their own beds, and the eldest presses a stone from the deep into your hand",
            property_discount: 0.15,
            rewards: {items: [{item: "Brilliant sapphire", count: 1}]},
        },
        {
            message: "The tide-speaker hangs a string of shells around your neck: the isles will always take you in",
            property_discount: 0.2,
            rewards: {achievements: ["Pearl of the isles"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Scattered isles": ["Brinemouth"],
};

const market_demand = {
    //the isles grow no grain and no timber worth the name, and every nail comes by ship; pearls and coral are what they send away
    "Scattered isles": [
        {material_types: ["raw wood", "wood"], multiplier: 1.25},
        {material_types: ["metal"], multiplier: 1.2},
        {tags: ["isle goods"], multiplier: 0.8},
    ],
    //on the mainland, the isles' goods are dear
    "Brinemouth": [{tags: ["isle goods"], multiplier: 1.2}],
    "Town": [{tags: ["isle goods"], multiplier: 1.3}],
    "Duneveil": [{tags: ["isle goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted isles"] = new Memory({
        name: "memory charted isles name",
        description: "memory charted isles desc",
    });
    memories["The Maw"] = new Memory({
        //from beating the guardian; in a later life, the tide-speaker opens the way down to the Sunken temple at once ("maw remember")
        name: "memory maw name",
        description: "memory maw desc",
    });
    memories["The turtle hatching"] = new Memory({
        name: "memory turtle hatching name",
        description: "memory turtle hatching desc",
    });
    memories["The pearl moon"] = new Memory({
        name: "memory pearl moon name",
        description: "memory pearl moon desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Islander"] = new Achievement({
        //every secret of the Scattered isles charted
        name: "achievement islander name",
        description: "achievement islander desc",
        title: "achievement islander title",
        bonuses: {
            xp_multipliers: {
                Swimming: 1.1,
            }
        }
    });
    achievements["Mawbreaker"] = new Achievement({
        //the region's guardian
        name: "achievement mawbreaker name",
        description: "achievement mawbreaker desc",
        title: "achievement mawbreaker title",
        bonuses: {
            xp_multipliers: {
                Breathing: 1.15,
            }
        }
    });
    achievements["Pearl of the isles"] = new Achievement({
        //Scattered isles reputation 1000
        name: "achievement pearl of the isles name",
        description: "achievement pearl of the isles desc",
        title: "achievement pearl of the isles title",
        bonuses: {
            xp_multipliers: {
                Fishing: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Material, UsableItem, Artifact, Amulet}) {
    //isle goods: cheap in Shellharbour, dear on the mainland (market_demand above); pearls and coral are the region's materials
    item_templates["Seed pearl"] = new OtherItem({
        name: "Seed pearl",
        description: "A pearl no bigger than a grain of rice, from the beds of the Pearl lagoon. A string of them makes a necklace; one alone, a draught",
        value: 150,
        tags: {"isle goods": true},
    });
    item_templates["Sea pearl"] = new OtherItem({
        name: "Sea pearl",
        description: "A round white pearl as big as a pea, with a light inside it like the moon's. One of these pays for a fishing boat",
        value: 900,
        tags: {"isle goods": true},
    });
    item_templates["Black pearl"] = new OtherItem({
        //only during the pearl moon (world event), and from the Maw
        name: "Black pearl",
        description: "A pearl the colour of deep water, green and violet where the light touches it. The divers say the moon makes them, one night a year",
        value: 4000,
        tags: {"isle goods": true},
    });
    item_templates["Red coral"] = new OtherItem({
        name: "Red coral",
        description: "A branch of coral as red as blood, hard as stone once it's out of the water. Jewellers on the mainland carve it into charms",
        value: 250,
        tags: {"isle goods": true},
    });
    item_templates["Reef snapper"] = new Material({
        name: "Reef snapper",
        description: "A red fish with a big mouth and a bigger appetite, that the isles' cooks grill on driftwood",
        use_quality: true,
        base_size: 60,
        value: 180,
        material_type: "medium fish",
    });
    item_templates["Deepbreath draught"] = new UsableItem({
        //breathing under water (the location type "submerged"): the tide-speaker teaches it
        name: "Deepbreath draught",
        description: "A thick green draught of kelp with a ground pearl in it, that tastes of the sea. For three hours, the water fills your lungs like air",
        value: 500,
        effects: [{effect: "Deepbreath", duration: 180}],
    });
    //loot
    item_templates["Shark fin"] = new OtherItem({
        name: "Shark fin",
        description: "The grey fin of a reef shark. The cooks of the town make a soup of it that costs more than a sword",
        value: 250,
        tags: {"isle goods": true},
    });
    item_templates["Jelly silk"] = new OtherItem({
        name: "Jelly silk",
        description: "A coil of the clear threads of a glass jelly, dried, still stinging faintly. Woven, it makes a cloth as light as air",
        value: 180,
    });
    item_templates["Monitor hide"] = new OtherItem({
        name: "Monitor hide",
        description: "The scaly hide of a bloodtongue monitor, tough enough to turn a knife",
        value: 350,
    });
    item_templates["Siren scale"] = new OtherItem({
        name: "Siren scale",
        description: "A scale as big as a palm, silver and blue, that hums faintly when you hold it to your ear",
        value: 700,
    });
    item_templates["Storm feather"] = new OtherItem({
        name: "Storm feather",
        description: "A long black feather that crackles when you stroke it, and makes your hair stand up",
        value: 600,
    });
    item_templates["Stormhorn"] = new OtherItem({
        name: "Stormhorn",
        description: "A black ram's horn, curled three times, scorched at the tip where the lightning struck it",
        value: 550,
    });
    item_templates["Corsair's plunder"] = new OtherItem({
        name: "Corsair's plunder",
        description: "A pouch of rings, coins and a silver cup, taken from a ship the wreckers drove onto the reef",
        value: 1200,
    });
    item_templates["Drowned gold"] = new OtherItem({
        name: "Drowned gold",
        description: "An offering of the drowned god's temple, a disc of gold stamped with a fish, green with the sea",
        value: 1500,
    });
    //jewels of pearl and coral (the pearl trader teaches them)
    item_templates["Coral charm"] = new Amulet({
        name: "Coral charm",
        value: 1600,
        item_tier: 5,
        description: "A charm of red coral carved into a fish, on a silver chain. The isles' sailors swear it keeps them from drowning, and it keeps them alive at least",
        stats: {
            max_health: {
                multiplier: 1.06,
            },
            defense: {
                multiplier: 1.05,
            },
        }
    });
    item_templates["Pearl pendant"] = new Amulet({
        name: "Pearl pendant",
        value: 3600,
        item_tier: 6,
        description: "A sea pearl set in gold, glowing faintly like the moon on the water. It turns hostile magic aside, and keeps the mind clear",
        stats: {
            magic_resistance: {
                multiplier: 1.12,
            },
            intuition: {
                flat: 5,
            },
        }
    });
    item_templates["Tooth of the Maw"] = new Artifact({
        //the trophy of the region's guardian
        name: "Tooth of the Maw",
        description: "A tooth as long as an arm, from the mouth at the bottom of the whirlpool. Held to the ear, it roars like the sea",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            strength: {
                multiplier: 1.1,
            },
            max_health: {
                multiplier: 1.12,
            },
        }
    });
}

function effects({effect_templates, ActiveEffect}) {
    //breathing under water: the draught and the spell are of one group, so the last one taken replaces the other
    effect_templates["Deepbreath"] = new ActiveEffect({
        name: "Deepbreath",
        effects: {
            stats: {
                water_breathing: {flat: 1},
            }
        },
        tags: {"buff": true, "medicine": true},
        group_tags: {water_breathing: 1},
    });
    effect_templates["Tidebreath"] = new ActiveEffect({
        name: "Tidebreath",
        description: "The sea itself breathes for you",
        effects: {
            stats: {
                water_breathing: {flat: 1},
            }
        },
        tags: {"buff": true, "spell": true},
        group_tags: {water_breathing: 1},
    });
    effect_templates["Jelly sting"] = new ActiveEffect({
        name: "Jelly sting",
        effects: {
            stats: {
                health_loss_flat: {flat: -20},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {jelly_sting: 1},
    });
    effect_templates["Festering bite"] = new ActiveEffect({
        name: "Festering bite",
        effects: {
            stats: {
                health_loss_flat: {flat: -25},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {festering_bite: 1},
    });
}

function spells({spells, Spell}) {
    spells["Tidebreath"] = new Spell({
        //the tide-speaker of Shellharbour teaches it to an awakened hero (docs/world.md, W8); keep it up under water
        name: "spell tidebreath name",
        description: "spell tidebreath desc",
        school: "Warding",
        utility: true,
        mana_cost: 12,
        effect: {id: "Tidebreath", duration: 60},
        xp: 4,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    //the old sailor of Brinemouth's Sailors' rest, who lost an eye to the isles, is where the hero first hears of them
    dialogues["sailors' rest keeper"].textlines["isles"].rewards.rumours = ["Scattered isles"];

    dialogues["isles harbourmaster"] = new DialogueComponent({
        //the ships and the boats
        name: "isles harbourmaster",
        description: "isles harbourmaster description",
        textlines: {
            "hello": new Textline({
                name: "isles harbourmaster hello",
                text: "isles harbourmaster hello answ",
                rewards: {
                    textlines: [{dialogue: "isles harbourmaster", lines: ["isles", "boats"]}],
                },
                locks_lines: ["hello"],
            }),
            "isles": new Textline({
                name: "isles harbourmaster isles",
                text: "isles harbourmaster isles answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Scattered isles": 20},
                },
                locks_lines: ["isles"],
            }),
            "boats": new Textline({
                name: "isles harbourmaster boats",
                text: "isles harbourmaster boats answ",
                is_unlocked: false,
                locks_lines: ["boats"],
            }),
        },
    });

    dialogues["pearl trader"] = new DialogueComponent({
        //pearls and coral, and the jewels made from them
        name: "pearl trader",
        description: "pearl trader description",
        textlines: {
            "hello": new Textline({
                name: "pearl trader hello",
                text: "pearl trader hello answ",
                rewards: {
                    textlines: [{dialogue: "pearl trader", lines: ["pearls", "jewels"]}],
                },
                locks_lines: ["hello"],
            }),
            "pearls": new Textline({
                name: "pearl trader pearls",
                text: "pearl trader pearls answ",
                is_unlocked: false,
                locks_lines: ["pearls"],
            }),
            "jewels": new Textline({
                name: "pearl trader jewels",
                text: "pearl trader jewels answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Coral charm"}],
                },
                locks_lines: ["jewels"],
            }),
            "pendant": new Textline({
                //once the isles know the hero (reputation 300)
                name: "pearl trader pendant",
                text: "pearl trader pendant answ",
                display_conditions: {reputation: {"Scattered isles": 300}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Pearl pendant"}],
                },
                locks_lines: ["pendant"],
            }),
        },
    });

    dialogues["isles fishwife"] = new DialogueComponent({
        name: "isles fishwife",
        description: "isles fishwife description",
        textlines: {
            "hello": new Textline({
                name: "isles fishwife hello",
                text: "isles fishwife hello answ",
                rewards: {
                    textlines: [{dialogue: "isles fishwife", lines: ["kelp"]}],
                },
                locks_lines: ["hello"],
            }),
            "kelp": new Textline({
                name: "isles fishwife kelp",
                text: "isles fishwife kelp answ",
                is_unlocked: false,
                locks_lines: ["kelp"],
            }),
        },
    });

    dialogues["tide-speaker"] = new DialogueComponent({
        //the priestess of the sea: breathing under water, the drowned god's temple, and the Maw
        name: "tide-speaker",
        description: "tide-speaker description",
        textlines: {
            "hello": new Textline({
                name: "tide-speaker hello",
                text: "tide-speaker hello answ",
                rewards: {
                    textlines: [{dialogue: "tide-speaker", lines: ["breath", "drowned"]}],
                },
                locks_lines: ["hello"],
            }),
            "breath": new Textline({
                name: "tide-speaker breath",
                text: "tide-speaker breath answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Deepbreath draught"}],
                },
                locks_lines: ["breath"],
            }),
            "drowned": new Textline({
                name: "tide-speaker drowned",
                text: "tide-speaker drowned answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Scattered isles": 20},
                },
                locks_lines: ["drowned"],
            }),
            "tidebreath": new Textline({
                //a hero awakened, who knows enough Warding, learns to breathe the sea; hidden once it's known (spells are kept by a regression)
                name: "tide-speaker tidebreath",
                text: "tide-speaker tidebreath answ",
                display_conditions: {
                    magic: {awakened: true, lacks_spells: ["Tidebreath"]},
                    skills: {Warding: 10},
                },
                rewards: {
                    spells: ["Tidebreath"],
                },
            }),
            "temple": new Textline({
                //3 clears of the Coral shelf
                name: "tide-speaker temple",
                text: "tide-speaker temple answ",
                is_unlocked: false,
                locks_lines: ["temple"],
            }),
            "maw": new Textline({
                //3 clears of the Drowned sanctum
                name: "tide-speaker maw",
                text: "tide-speaker maw answ",
                is_unlocked: false,
                locks_lines: ["maw"],
            }),
            "maw remember": new Textline({
                //a later life (memory "The Maw"): she opens the way down to the temple, its sanctum and the Maw at once
                name: "tide-speaker maw remember",
                text: "tide-speaker maw remember answ",
                display_conditions: {regression: {memories: {all: ["The Maw"]}}},
                rewards: {
                    locations: [{location: "Temple steps"}, {location: "Drowned nave"}, {location: "Drowned sanctum"}, {location: "Fight the Maw"}],
                },
                locks_lines: ["maw remember", "maw", "temple"],
            }),
        },
    });

    dialogues["driftwood innkeeper"] = new DialogueComponent({
        name: "driftwood innkeeper",
        description: "driftwood innkeeper description",
        textlines: {
            "hello": new Textline({
                name: "driftwood innkeeper hello",
                text: "driftwood innkeeper hello answ",
                rewards: {
                    textlines: [{dialogue: "driftwood innkeeper", lines: ["hatching", "moon"]}],
                },
                locks_lines: ["hello"],
            }),
            "hatching": new Textline({
                name: "driftwood innkeeper hatching",
                text: "driftwood innkeeper hatching answ",
                is_unlocked: false,
                locks_lines: ["hatching"],
            }),
            "moon": new Textline({
                name: "driftwood innkeeper moon",
                text: "driftwood innkeeper moon answ",
                is_unlocked: false,
                locks_lines: ["moon"],
            }),
        },
    });

    dialogues["isles guild clerk"] = new DialogueComponent({
        name: "isles guild clerk",
        description: "isles guild clerk description",
        textlines: {
            "hello": new Textline({
                name: "isles guild clerk hello",
                text: "isles guild clerk hello answ",
                locks_lines: ["hello"],
            }),
        },
    });

    dialogues["castaway"] = new DialogueComponent({
        //on the spit of Wrecker's atoll: the wreckers, and the reef path
        name: "castaway",
        description: "castaway description",
        textlines: {
            "hello": new Textline({
                name: "castaway hello",
                text: "castaway hello answ",
                rewards: {
                    textlines: [{dialogue: "castaway", lines: ["wreckers", "reef"]}],
                },
                locks_lines: ["hello"],
            }),
            "wreckers": new Textline({
                name: "castaway wreckers",
                text: "castaway wreckers answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Scattered isles": 20},
                },
                locks_lines: ["wreckers"],
            }),
            "reef": new Textline({
                name: "castaway reef",
                text: "castaway reef answ",
                is_unlocked: false,
                locks_lines: ["reef"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Isles fishwife"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Reef snapper", count: [2, 6], quality: [80, 120]}),
                new TradeItem({item_name: "Seaweed", count: [3, 10]}),
                new TradeItem({item_name: "Eel", count: [1, 3], quality: [80, 120], chance: 0.6}),
                new TradeItem({item_name: "Deepbreath draught", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Glass phial", count: [3, 8], chance: 0.7}),
            ],
        }),
    ];
    inventory_templates["Isles pearl trader"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Seed pearl", count: [3, 8]}),
                new TradeItem({item_name: "Red coral", count: [2, 6]}),
                new TradeItem({item_name: "Sea pearl", count: [1, 2], chance: 0.5}),
                new TradeItem({item_name: "Coral comb", count: [1, 2], chance: 0.6}),
                new TradeItem({item_name: "Tide pearl", count: [1, 2], chance: 0.5}),
            ],
        }),
    ];
    inventory_templates["Pearl moon divers"] = [
        //only during "The pearl moon" (world event): the divers sell what the moon gave them
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Sea pearl", count: [2, 5]}),
                new TradeItem({item_name: "Black pearl", count: [1], chance: 0.6}),
                new TradeItem({item_name: "Seed pearl", count: [5, 15]}),
                new TradeItem({item_name: "Radiant sapphire", count: [1], chance: 0.2}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["isles fishwife"] = new TraderComponent({
        inventory_template: "Isles fishwife",
        is_unlocked: true,
        trade_text: "Look at the fishwife's catch",
        profit_margin: 1.5,
    });
    traders["isles pearl trader"] = new TraderComponent({
        //a small margin: the isles' goods are worth carrying to the mainland
        inventory_template: "Isles pearl trader",
        is_unlocked: true,
        trade_text: "Look at the pearl trader's trays",
        profit_margin: 1.3,
    });
    traders["pearl moon divers"] = new TraderComponent({
        inventory_template: "Pearl moon divers",
        is_unlocked: true,
        trade_text: "Buy from the pearl divers",
        profit_margin: 2.5,
        display_conditions: {world_events: {active: "The pearl moon"}},
    });
}

const npcs = [
    {id: "islesHarbourmaster", name: "harbourmaster", dialogue: "isles harbourmaster"},
    {id: "pearlTrader", name: "pearl trader", dialogue: "pearl trader", trader: "isles pearl trader"},
    {id: "islesFishwife", name: "fishwife", dialogue: "isles fishwife", trader: "isles fishwife"},
    {id: "tideSpeaker", name: "tide-speaker", dialogue: "tide-speaker"},
    {id: "driftwoodInnkeeper", name: "keeper of the Driftwood inn", dialogue: "driftwood innkeeper"},
    {id: "islesGuildClerk", name: "guild clerk", dialogue: "isles guild clerk"},
    {id: "castaway", name: "castaway", dialogue: "castaway"},
    {id: "pearlMoonDivers", name: "pearl divers", trader: "pearl moon divers"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting,
                    LocationActivity, LocationGatheringActivity, config}) {
    //only ships and boats reach the isles (passages below)
    locations["Shellharbour"] = new SafeLocation({
        connected_locations: [],
        description: "A town of white houses on the back of Turtleback isle, around a harbour full of fishing boats and drying nets. Shells crunch underfoot "
                    + "in every street, and on the beach, the pearl divers lie in the sun between dives",
        name: "Shellharbour",
        region: "Scattered isles",
        market_region: "Scattered isles",
        is_unlocked: true,
        npcs: ["islesHarbourmaster", "pearlTrader", "islesFishwife", "tideSpeaker", "islesGuildClerk"],
        getBackgroundNoises: function() {
            return ["*Gulls fight over a fish head on the quay*", "*A diver comes up laughing, a shell in her hand*", "*Waves slap against the hulls in the harbour*", "*Someone sings while mending a net*"];
        },
    });

    locations["Driftwood inn"] = new SafeLocation({
        connected_locations: [{location: locations["Shellharbour"], custom_text: "Go back out to [Shellharbour]", travel_time: 5}],
        description: "An inn built from the timbers of wrecked ships, with a figurehead over the door and portholes for windows. It smells of rum and grilled fish",
        name: "Driftwood inn",
        region: "Scattered isles",
        market_region: "Scattered isles",
        is_unlocked: true,
        npcs: ["driftwoodInnkeeper"],
        housing: new LocationHousing({
            sleeping_xp_per_tick: 3,
            text_to_sleep: "sleep text inn",
            rent: {price: 1500, nights: 3},
        }),
        getBackgroundNoises: function() {
            return ["*Fishermen argue about a storm over their rum*", "*The timbers creak as if the inn were still at sea*", "*A parrot swears at a cat*"];
        },
        is_under_roof: true,
    });
    locations["Shellharbour"].connected_locations.push({location: locations["Driftwood inn"], custom_text: "Go into the [Driftwood inn]", travel_time: 5, azimuth: 60});

    locations["Stilt house"] = new SafeLocation({
        connected_locations: [{location: locations["Shellharbour"], custom_text: "Go back to [Shellharbour]", travel_time: 10}],
        description: "A house of wood and woven palm on stilts over the lagoon, with the sea under the floorboards. A hammock, a workbench, a stove, and a still for brewing",
        name: "Stilt house",
        region: "Scattered isles",
        market_region: "Scattered isles",
        is_unlocked: false,
        property: new LocationProperty({
            price: 75000,
            sold_at: "Shellharbour",
            sale_description: "A house on stilts over the lagoon, with a hammock, a workbench, a stove and a still; its shell floor could hold a jeweller's workshop",
            upgrades: ["Pearl-shell workshop", "Feather bed"],
        }),
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 6,
            text_to_sleep: "sleep text bed",
        }),
        crafting: new LocationCrafting({
            is_unlocked: true,
            use_text: "craft stilt house",
            tiers: {
                crafting: 2,
                cooking: 2,
                alchemy: 3,
            }
        }),
        getBackgroundNoises: function() {
            return ["*The sea laps at the stilts under the floor*", "*Little fish flash in the water between the boards*", "*The palm roof rustles in the breeze*"];
        },
        is_under_roof: true,
    });
    locations["Shellharbour"].connected_locations.push({location: locations["Stilt house"], custom_text: "Go to your [Stilt house]", travel_time: 10});

    locations["Pearl lagoon"] = new SafeLocation({
        connected_locations: [{location: locations["Shellharbour"], custom_text: "Wade back to [Shellharbour]", travel_time: 60}],
        description: "A lagoon of clear green water inside the reef, where the pearl beds lie a few fathoms down. Out at its edge, the water turns dark blue "
                    + "over the Coral shelf, and further still, the sea turns slowly around a whirlpool that never closes",
        name: "Pearl lagoon",
        region: "Scattered isles",
        is_unlocked: true,
        types: [{type: "aquatic", stage: 1}],
        getBackgroundNoises: function() {
            return ["*The water is so clear that you see your own shadow on the sand below*", "*A turtle surfaces, breathes, and is gone*", "*Far out, the whirlpool hisses*"];
        },
    });
    locations["Shellharbour"].connected_locations.push({location: locations["Pearl lagoon"], custom_text: "Wade out into the [Pearl lagoon]", travel_time: 60, azimuth: 200});

    locations["Stormwatch cove"] = new SafeLocation({
        //Thunderhead isle: a storm that never ends (a climate of its own, which its zone shares, weather.js)
        connected_locations: [],
        description: "A cove of black shingle under the cliffs of Thunderhead isle, where the boatmen land and leave as fast as they can. Rain lashes down, "
                    + "the thunder never stops, and on the heights above, lightning strikes the same rocks again and again",
        name: "Stormwatch cove",
        region: "Scattered isles",
        is_unlocked: true,
        climate: thunderhead_climate,
        getBackgroundNoises: function() {
            return ["*Thunder rolls over the isle and doesn't stop*", "*Rain runs down the cliffs in sheets*", "*A flash, and the rocks above you smoke*"];
        },
    });

    locations["Castaway spit"] = new SafeLocation({
        connected_locations: [],
        description: "A spit of white sand at the end of Wrecker's atoll, with a hut made of a ship's hull turned upside down. Wrecks lie all along the reef, "
                    + "and on the far side of the atoll, the wreckers' fires smoke",
        name: "Castaway spit",
        region: "Scattered isles",
        is_unlocked: true,
        npcs: ["castaway"],
        getBackgroundNoises: function() {
            return ["*A crab scuttles into the hull of a wreck*", "*The wind whistles through the ribs of a sunken ship*", "*Far off, someone laughs by a fire*"];
        },
    });
    //the reef path: dry at low tide (tides.js), or a long swim
    locations["Shellharbour"].connected_locations.push({location: locations["Castaway spit"], custom_text: "Walk the reef path to [Castaway spit]",
        travel_time: 240, azimuth: -60,
        start_conditions: {tide: "low"},
        alternative_conditions: [{skills: {Swimming: 35}}],
        conditions_text: "the reef path is only out of the water at low tide (or swim it, Swimming 35)"});
    locations["Castaway spit"].connected_locations.push({location: locations["Shellharbour"], custom_text: "Walk the reef path back to [Shellharbour]",
        travel_time: 240,
        start_conditions: {tide: "low"},
        alternative_conditions: [{skills: {Swimming: 35}}],
        conditions_text: "the reef path is only out of the water at low tide (or swim it, Swimming 35)"});

    locations["Turtleback shallows"] = new CombatZone({
        description: "The warm shallows around Turtleback isle, waist-deep over white sand, where sharks come in at dusk and the monitors lie on the beach above",
        enemies_list: [
            {enemy: "Reef shark", weight: 1.5},
            {enemy: "Reef shark", weight: 1.5, conditions: {hours: {from: 17, to: 22}}},
            {enemy: "Glass jelly", weight: 1.5},
            {enemy: "Bloodtongue monitor", weight: 1},
            {enemy: "Bloodtongue monitor", weight: 2.5, conditions: {world_events: {active: "The turtle hatching"}}},
        ],
        types: [{type: "aquatic", stage: 1, xp_gain: 6}, {type: "open", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Turtleback shallows",
        leave_text: "Wade back up the beach",
        parent_location: locations["Shellharbour"],
        first_reward: {
            xp: 10000,
            reputation: {"Scattered isles": 30},
        },
        repeatable_reward: {
            xp: 5000,
            global_activities: ["swimming"],
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Coral shelf"}],
            },
        ],
    });
    locations["Shellharbour"].connected_locations.push({location: locations["Turtleback shallows"], custom_text: "Go down to the [Turtleback shallows]", travel_time: 30, azimuth: 120});

    locations["Coral shelf"] = new CombatZone({
        //under water (the location type "submerged"): Deepbreath or Tidebreath
        description: "Under the dark blue water at the edge of the lagoon, a forest of coral, red and white, that drops away into the deep. Something sings down there",
        enemies_list: [
            {enemy: "Coral serpent", weight: 2},
            {enemy: "Clamjaw", weight: 1.5},
            {enemy: "Reef siren", weight: 1},
            {enemy: "Reef siren", weight: 1.5, conditions: {hours: {from: 20, to: 5}}},
        ],
        types: [{type: "submerged", stage: 1, xp_gain: 6}, {type: "aquatic", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Coral shelf",
        leave_text: "Swim back up to the light",
        parent_location: locations["Pearl lagoon"],
        first_reward: {
            xp: 12000,
            reputation: {"Scattered isles": 30},
        },
        repeatable_reward: {
            xp: 6000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Temple steps"}],
                textlines: [{dialogue: "tide-speaker", lines: ["temple"]}],
            },
        ],
        unlock_text: "Beyond the pearl beds, the lagoon's floor drops away into a forest of coral: you could dive there, if you could breathe",
    });
    locations["Pearl lagoon"].connected_locations.push({location: locations["Coral shelf"], custom_text: "Dive down to the [Coral shelf]", travel_time: 30, azimuth: 180});

    locations["Thunderhead heights"] = new CombatZone({
        description: "The heights of Thunderhead isle, wet grass and black crags under a storm that never ends, where the lightning strikes every minute and something rides it",
        enemies_list: [
            {enemy: "Thunderwing", weight: 2},
            {enemy: "Stormhorn ram", weight: 1.5},
            {enemy: "Squall wraith", weight: 1},
            {enemy: "Squall wraith", weight: 1.5, conditions: {hours: {from: 20, to: 5}}},
        ],
        types: [{type: "rough", stage: 2, xp_gain: 7}, {type: "open", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Thunderhead heights",
        leave_text: "Climb back down to the cove",
        parent_location: locations["Stormwatch cove"],
        first_reward: {
            xp: 20000,
            reputation: {"Scattered isles": 30},
        },
        repeatable_reward: {
            xp: 10000,
            global_activities: ["climbing"],
        },
    });
    locations["Stormwatch cove"].connected_locations.push({location: locations["Thunderhead heights"], custom_text: "Climb up to [Thunderhead heights]", travel_time: 90, azimuth: 0});

    locations["Wrecker's atoll"] = new CombatZone({
        description: "The far side of the atoll, where the wreckers light their false beacons and strip the ships the reef breaks. Their fires burn all night",
        enemies_list: [
            {enemy: "Atoll corsair", weight: 2.5},
            {enemy: "Corsair sea-witch", weight: 1},
            {enemy: "Bloodtongue monitor", weight: 0.5},
        ],
        types: [{type: "open", stage: 1, xp_gain: 6}, {type: "rough", stage: 1, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Wrecker's atoll",
        leave_text: "Slip back to the spit",
        parent_location: locations["Castaway spit"],
        first_reward: {
            xp: 20000,
            reputation: {"Scattered isles": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
    });
    locations["Castaway spit"].connected_locations.push({location: locations["Wrecker's atoll"], custom_text: "Go to the wreckers' side of [Wrecker's atoll]", travel_time: 60, azimuth: 90});

    locations["Temple steps"] = new CombatZone({
        description: "Deep under the whirlpool's edge, broad steps of green stone go down to the doors of a temple, its columns grown over with coral",
        enemies_list: [{enemy: "Drowned acolyte", weight: 2}, {enemy: "Coral golem", weight: 1}, {enemy: "Clamjaw", weight: 0.5}],
        types: [{type: "submerged", stage: 2, xp_gain: 7}, {type: "aquatic", stage: 2, xp_gain: 6}, {type: "dark", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Temple steps",
        leave_text: "Kick back up towards the light",
        parent_location: locations["Pearl lagoon"],
        first_reward: {
            xp: 20000,
            reputation: {"Scattered isles": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Drowned nave"}],
            },
        ],
        unlock_text: "Under the Coral shelf, at the edge of the whirlpool, broad green steps go down into the dark: a temple the sea took long ago",
    });
    locations["Pearl lagoon"].connected_locations.push({location: locations["Temple steps"], custom_text: "Dive down to the [Temple steps]", travel_time: 45, azimuth: 170});

    locations["Drowned nave"] = new CombatZone({
        description: "The nave of the drowned god's temple, where the acolytes still sing in the green dark and pearls glimmer in the eyes of the statues",
        enemies_list: [{enemy: "Drowned acolyte", weight: 1.5}, {enemy: "Coral golem", weight: 1}, {enemy: "Deep priestess", weight: 1}],
        types: [{type: "submerged", stage: 2, xp_gain: 7}, {type: "aquatic", stage: 2, xp_gain: 6}, {type: "dark", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned nave",
        leave_text: "Swim back out through the doors",
        parent_location: locations["Pearl lagoon"],
        first_reward: {
            xp: 24000,
        },
        repeatable_reward: {
            xp: 12000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Drowned sanctum"}],
            },
        ],
        unlock_text: "Past the doors, the temple's nave opens in the dark, and you hear singing under the water",
    });
    locations["Pearl lagoon"].connected_locations.push({location: locations["Drowned nave"], custom_text: "Dive down into the [Drowned nave]", travel_time: 55, azimuth: 160});

    locations["Drowned sanctum"] = new CombatZone({
        //starts over when the hero leaves it before it's cleared (resets_progress_on_leave)
        description: "The sanctum at the heart of the temple, right under the whirlpool, where the water turns and roars, and the priestesses keep the god's beast fed",
        enemies_list: [{enemy: "Deep priestess", weight: 2}, {enemy: "Coral golem", weight: 1}],
        types: [{type: "submerged", stage: 2, xp_gain: 8}, {type: "aquatic", stage: 2, xp_gain: 7}, {type: "dark", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned sanctum",
        leave_text: "Flee back up through the nave (the priestesses will be back)",
        parent_location: locations["Pearl lagoon"],
        resets_progress_on_leave: true,
        first_reward: {
            xp: 28000,
        },
        repeatable_reward: {
            xp: 14000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Maw"}],
                textlines: [{dialogue: "tide-speaker", lines: ["maw"]}],
            },
        ],
        unlock_text: "At the end of the nave, a door opens onto a sanctum right under the whirlpool, and the water there turns and roars",
    });
    locations["Pearl lagoon"].connected_locations.push({location: locations["Drowned sanctum"], custom_text: "Dive down into the [Drowned sanctum]", travel_time: 65, azimuth: 150});

    locations["Fight the Maw"] = new ChallengeZone({
        //the region's guardian (A+): one fight per loop, like the other guardians; like the A and S ones, for adventurers of rank A
        description: "At the bottom of the whirlpool, the sea turns around a mouth as wide as a harbour, and the mouth opens",
        enemy_count: 1,
        types: [{type: "submerged", stage: 2, xp_gain: 9}, {type: "aquatic", stage: 2, xp_gain: 8}],
        enemies_list: ["The Maw"],
        is_unlocked: false,
        name: "Fight the Maw",
        leave_text: "Swim for your life",
        parent_location: locations["Pearl lagoon"],
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 40000,
        },
        repeatable_reward: {
            items: ["Tooth of the Maw"],
            achievements: ["Mawbreaker"],
            memories: ["The Maw"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The priestesses of the sanctum have fallen, and the whirlpool above it turns faster, as if something under it were hungry",
    });
    locations["Pearl lagoon"].connected_locations.push({location: locations["Fight the Maw"], custom_text: "Dive into the [whirlpool]", travel_time: 70});

    locations["Shellharbour"].activities = {
        "reef fishing": new LocationGatheringActivity({
            activity_name: "fishing",
            starting_text: "Fish from the reef's edge",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Reef snapper", chance: [0.3, 0.7]},
                    {name: "Mackerel shark", chance: [0.05, 0.2]},
                    {name: "Eel", chance: [0.03, 0.15]},
                ],
                roll_quality: true,
                time_period: [90, 30],
                skill_required: [25, 40],
            },
            require_tool: true,
        }),
        "kelp wrack": new LocationGatheringActivity({
            activity_name: "herbalism",
            starting_text: "Gather kelp from the wrack line",
            skill_xp_per_tick: 5,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Seaweed", ammount: [[1, 2], [2, 4]], chance: [0.5, 1]}],
                time_period: [60, 20],
                skill_required: [15, 30],
            },
            require_tool: true,
        }),
    };
    locations["Pearl lagoon"].activities = {
        "pearl beds": new LocationGatheringActivity({
            //no tool but your lungs; more pearls under a full moon, and black ones during the pearl moon (world event)
            activity_name: "fishing",
            starting_text: "Dive for pearls in the beds",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Seed pearl", ammount: [[1, 1], [1, 2]], chance: [0.2, 0.6]},
                    {name: "Sea pearl", ammount: [[1, 1], [1, 1]], chance: [0.01, 0.05]},
                    {name: "Sea pearl", ammount: [[1, 1], [1, 1]], chance: [0.03, 0.1],
                     conditions: [{moon_phase: {yes: "Full"}}], conditions_text: "more under a full moon"},
                    {name: "Black pearl", ammount: [[1, 1], [1, 1]], chance: [0.02, 0.08],
                     conditions: [{world_events: {active: "The pearl moon"}}], conditions_text: "only during the pearl moon"},
                ],
                time_period: [120, 40],
                skill_required: [25, 45],
            },
        }),
        "coral garden": new LocationGatheringActivity({
            //found by exploring the lagoon ("The coral garden")
            activity_name: "mining",
            starting_text: "Break coral from the coral garden",
            skill_xp_per_tick: 6,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Red coral", ammount: [[1, 1], [1, 2]], chance: [0.2, 0.6]}],
                time_period: [120, 40],
                skill_required: [25, 40],
            },
            require_tool: true,
        }),
        "swimming": new LocationActivity({
            activity_name: "swimming",
            starting_text: "Swim laps across the lagoon",
            skill_xp_per_tick: 3,
            is_unlocked: true,
            applied_effects: [{effect: "Wet", duration: 30}],
        }),
    };
    locations["Stormwatch cove"].activities = {
        "climbing": new LocationActivity({
            activity_name: "climbing",
            starting_text: "Climb the wet cliffs of the cove",
            skill_xp_per_tick: 3,
            is_unlocked: true,
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The turtle hatching"] = new WorldEvent({
        //two nights in which the turtles hatch on Turtleback's beaches, and the monitors come down to the shallows for them (locations above)
        name: "world event turtle hatching name",
        description: "world event turtle hatching desc",
        notice_text: "world event turtle hatching notice",
        witness_text: "world event turtle hatching witness",
        start: {year: 999, month: 7, day: 10, hour: 20, minute: 0},
        duration: 2880,
        location_id: "Shellharbour",
        memory: "The turtle hatching",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Seed pearl", count: 3}]},
    });
    world_events["The pearl moon"] = new WorldEvent({
        //three nights of full moon (the months have 30 days: day_count 148 to 151, game_time.js) in which the pearl beds give black pearls
        name: "world event pearl moon name",
        description: "world event pearl moon desc",
        notice_text: "world event pearl moon notice",
        witness_text: "world event pearl moon witness",
        start: {year: 999, month: 8, day: 28, hour: 18, minute: 0},
        duration: 4320,
        location_id: "Pearl lagoon",
        memory: "The pearl moon",
        noticed_from: "location",
    });
}

function exploration({add_site}) {
    add_site("Shellharbour", [
        {id: "shellharbour turtle stone", name: "The turtle stone", kind: "lore", effort: 200,
         text: "On the highest point of the isle, a stone carved with a turtle carrying a town on its back. The islanders touch it before every voyage, "
             + "and say that the isle is the turtle, asleep, and that it will wake one day and swim away"},
        {id: "shellharbour smugglers jar", name: "A smuggler's jar", kind: "item", effort: 400,
         target: [{item: "Corsair's plunder", count: 1}, {item: "Seed pearl", count: 5}],
         text: "Under the floor of a ruined net shed, a sealed jar that someone hid from the harbourmaster and never came back for",
         rewards: {money: 3000}},
    ]);
    add_site("Pearl lagoon", [
        {id: "pearl lagoon coral garden", name: "The coral garden", kind: "resource", effort: 450, target: "coral garden",
         text: "In a corner of the lagoon, where a warm current comes in through a gap in the reef, a garden of red coral grows close to the surface"},
        {id: "pearl lagoon temple bell", name: "The drowned bell", kind: "lore", effort: 700,
         conditions: {skills: {Swimming: 30}}, conditions_text: "a long dive towards the whirlpool (Swimming 30)",
         text: "Caught in the coral at the edge of the deep, a bronze bell as big as a man, cast with fishes and waves. When the whirlpool turns faster, "
             + "it rings, and the islanders on the beach fall silent",
         rewards: {skill_xp: {Swimming: 400}}},
    ]);
    add_site("Stormwatch cove", [
        {id: "stormwatch glass tree", name: "The glass tree", kind: "lore", effort: 300,
         text: "On a ledge above the cove, a tree of green glass, branching like lightning: where a bolt struck the sand of a hollow, again and again, for a thousand years"},
        {id: "stormwatch eyrie cache", name: "A thunderwing's nest", kind: "item", effort: 800,
         conditions: {skills: {Climbing: 30}}, conditions_text: "high on the crags, in the rain (Climbing 30)",
         target: [{item: "Storm feather", count: 3}, {item: "Sea pearl", count: 1}],
         text: "In a crack of the highest crag, an empty nest lined with black feathers and the shiny things the birds picked up from the wrecks",
         rewards: {skill_xp: {Climbing: 400}}},
    ]);
    add_site("Castaway spit", [
        {id: "castaway spit ships log", name: "The ship's log", kind: "lore", effort: 250,
         text: "In the castaway's hut, the log of the ship he came on: the last page tells of a beacon on the atoll, a sudden reef, and laughter in the dark"},
        {id: "castaway spit wreckers hoard", name: "The wreckers' hoard", kind: "item", effort: 1000, deep: true,
         conditions: {skills: {Swimming: 45}}, conditions_text: "in the hold of a wreck, under the reef, at the end of a long breath (Swimming 45)",
         target: [{item: "Drowned gold", count: 2}, {item: "Black pearl", count: 1}],
         text: "Deep in the hold of the oldest wreck, chained to the keel, the chest where the first wreckers of the atoll hid their best",
         rewards: {money: 8000}},
    ]);
}

function passages({add_passage, Passage}) {
    //the isles ship: from Brinemouth's harbour twice a week, two and a half days out, and back twice a week
    add_passage(new Passage({
        id: "isles ship",
        name: "the isles ship",
        kind: "ship",
        from: "Harbour",
        to: "Shellharbour",
        fare: 6000,
        duration: 3600,
        departures: {days_of_week: ["Tue", "Sat"], hours: [6]},
        description: "A broad, slow brigantine that carries timber, iron and grain out to the Scattered isles, and the odd passenger who can pay.",
    }));
    add_passage(new Passage({
        id: "isles ship back",
        name: "the isles ship",
        kind: "ship",
        from: "Shellharbour",
        to: "Harbour",
        fare: 6000,
        duration: 3600,
        departures: {days_of_week: ["Mon", "Thu"], hours: [6]},
        description: "The brigantine sails back to Brinemouth with pearls, coral and dried fish in its hold.",
    }));
    add_passage(new Passage({
        //so that a hero who spent their last coin is never stranded on the isles
        id: "isles fishing fleet",
        name: "the fishing fleet",
        kind: "ship",
        from: "Shellharbour",
        to: "Harbour",
        fare: 0,
        duration: 5760,
        departures: {days_of_week: ["Sun"], hours: [4]},
        description: "The isles' fishing fleet takes its catch to Brinemouth's fish market once a week, fishing all the way, and anyone who hauls nets sails for nothing.",
    }));
    //island hopping: small boats from Shellharbour, at set hours; the boatmen bring everyone back for nothing
    add_passage(new Passage({
        id: "thunderhead boat",
        name: "the Thunderhead boat",
        kind: "barge",
        from: "Shellharbour",
        to: "Stormwatch cove",
        fare: 300,
        duration: 240,
        departures: {hours: [7, 15]},
        description: "A stout open boat with a brave boatman, that runs out to Thunderhead isle and into its storm twice a day.",
    }));
    add_passage(new Passage({
        id: "thunderhead boat back",
        name: "the Thunderhead boat",
        kind: "barge",
        from: "Stormwatch cove",
        to: "Shellharbour",
        fare: 0,
        duration: 240,
        departures: {hours: [11, 19]},
        description: "The boatman runs back to Shellharbour, bailing as he goes. He never leaves anyone on Thunderhead.",
    }));
    add_passage(new Passage({
        id: "atoll boat",
        name: "the atoll boat",
        kind: "barge",
        from: "Shellharbour",
        to: "Castaway spit",
        fare: 300,
        duration: 150,
        departures: {hours: [8]},
        description: "A fishing boat that drops lobster pots along the atoll every morning, and lands at the castaway's spit.",
    }));
    add_passage(new Passage({
        id: "atoll boat back",
        name: "the atoll boat",
        kind: "barge",
        from: "Castaway spit",
        to: "Shellharbour",
        fare: 0,
        duration: 150,
        departures: {hours: [17]},
        description: "The fishing boat picks up its pots in the evening and sails back to Shellharbour before the wreckers' fires are lit.",
    }));
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the guild's branch on the quay of Shellharbour
        id: "Adventurers' guild (Scattered isles)",
        name: "board guild scattered isles",
        location_id: "Shellharbour",
        guild_id: "Adventurer",
        region: "Scattered isles",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Scattered isles": 5}, ...data, board: "Adventurers' guild (Scattered isles)"});
    guild({id: "guild isles sharks", rank: 4, kind: "kill", target: {enemies: ["Reef shark", "Glass jelly"]}, count: [8, 15], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild isles monitors", rank: 4, kind: "kill", target: {enemies: ["Bloodtongue monitor"]}, count: [6, 12], per_unit: {money: 800, guild_xp: 220}});
    guild({id: "guild isles coral", rank: 4, kind: "kill", target: {enemies: ["Coral serpent", "Clamjaw"]}, count: [6, 12], per_unit: {money: 900, guild_xp: 250}});
    guild({id: "guild isles survey", rank: 4, kind: "survey", target: {region: "Scattered isles"}, count: [2, 4], per_unit: {money: 800, guild_xp: 100}});
    guild({id: "guild bounty reef siren", rank: 4, kind: "kill", target: {enemies: ["Reef siren"]}, count: [3, 5], per_unit: {money: 2000, guild_xp: 550}, weight: 0.3});
    guild({id: "guild isles storm", rank: 5, kind: "kill", target: {enemies: ["Thunderwing", "Stormhorn ram"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild isles wreckers", rank: 5, kind: "kill", target: {enemies: ["Atoll corsair", "Corsair sea-witch"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild isles temple", rank: 5, kind: "kill", target: {enemies: ["Drowned acolyte", "Coral golem"]}, count: [6, 12], per_unit: {money: 1700, guild_xp: 450}});
    guild({id: "guild isles drowned gold", rank: 5, kind: "deliver", target: {item: "Drowned gold"}, count: [2, 4], per_unit: {money: 2500, guild_xp: 500}});
    guild({id: "guild bounty squall wraith", rank: 5, kind: "kill", target: {enemies: ["Squall wraith"]}, count: [3, 5], per_unit: {money: 3500, guild_xp: 900}, weight: 0.3});

    add_board(new ContractBoard({
        //the pearl trader's commissions: pearls and coral, for a hero who can dive
        id: "pearl trader",
        name: "board pearl trader",
        location_id: "Shellharbour",
        npc_id: "pearlTrader",
        region: "Scattered isles",
        refresh: "commission",
        conditions: {skills: {Fishing: 15}},
        gifts: [{items: [{item: "Deepbreath draught", count: 3}]}, {items: [{item: "Sea pearl", count: 2}]}, {items: ["Coral charm"]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Scattered isles": 5}, ...data, board: "pearl trader", kind: "deliver"});
    commission({id: "pearl trader seed pearls", target: {item: "Seed pearl"}, count: [5, 10], conditions: {skills: {Fishing: 15}}});
    commission({id: "pearl trader coral", target: {item: "Red coral"}, count: [4, 8], conditions: {skills: {Mining: 20}}});
    commission({id: "pearl trader sea pearls", target: {item: "Sea pearl"}, count: [1, 3], conditions: {skills: {Fishing: 30}}});
}

function property_upgrades({property_upgrades, PropertyUpgrade}) {
    property_upgrades["Pearl-shell workshop"] = new PropertyUpgrade({
        //makes the Stilt house a tier 6 workbench and still (its station has 2 of crafting and 3 of alchemy; docs/world.md, W8)
        name: "Pearl-shell workshop",
        description: "A floor of mother-of-pearl, a jeweller's bench with lenses and fine tools, and a copper still, where the light off the lagoon makes the finest work easy",
        price: 70000,
        materials: [{material_type: "wood", count: 20}, {item_id: "Red coral", count: 15}, {item_id: "Sea pearl", count: 2}],
        effects: {
            crafting_tiers: {crafting: 4, alchemy: 3},
        },
    });
}

function recipes({recipes, ItemRecipe}) {
    //the region's materials (docs/world.md, W8): the tide-speaker teaches the draught, the pearl trader the jewels
    recipes.alchemy.items["Deepbreath draught"] = new ItemRecipe({
        name: "Deepbreath draught",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Seaweed", count: 2}, {material_id: "Seed pearl", count: 1}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Deepbreath draught", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [28, 38],
        recipe_skill: "Alchemy",
    });
    recipes.crafting.items["Coral charm"] = new ItemRecipe({
        name: "Coral charm",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Red coral", count: 3}, {material_id: "Silver ingot", count: 1}],
        result: {result_id: "Coral charm", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [28, 38],
        recipe_skill: "Crafting",
    });
    recipes.crafting.items["Pearl pendant"] = new ItemRecipe({
        name: "Pearl pendant",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Sea pearl", count: 1}, {material_id: "Gold ingot", count: 2}],
        result: {result_id: "Pearl pendant", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Crafting",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the isles' harbourmaster hires out fishers, reef miners and gatherers between the boats; natives of the region, faster there and heedless of its hazards
    worker_names["Scattered isles"] = {
        names: ["Ari", "Belo", "Coralie", "Dimi", "Eko", "Faro", "Gaia", "Hoku", "Isla", "Joa", "Kai", "Lani"],
        family_names: ["Reefwalker", "Shellby", "Driftwood", "Pearlman", "Tidecaller", "Outrigger"],
    };
    worker_halls["Shellharbour hands"] = new WorkerHall({
        id: "Shellharbour hands",
        npc: "islesHarbourmaster",
        location: "Shellharbour",
        region: "Scattered isles",
        grades: {from: "B", to: "A"},
        skills: ["Fishing", "Mining", "Herbalism"],
        natives: true,
        reputation_region: "Scattered isles",
    });
}

export default {
    id: "Scattered isles",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, passages, contracts, property_upgrades, recipes,
    worker_halls: add_worker_halls,
};
