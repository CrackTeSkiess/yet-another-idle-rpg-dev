"use strict";

/*
    the Underdeep (docs/world.md, W11; it takes the place of M8, docs/magic.md): a whole world under the Mysterious depths, where the
    lantern-keepers of Glimmerhold keep a town lit at the edge of the dark, classes B to S

    the way: the Mysterious depths' second gate doesn't open to strength. An awakened hero with a full bar of mana pours all of it into the
    circle carved on it ("open the second gate"): Spellcasting config.underdeep_gate_spellcasting and Strength of mind
    config.underdeep_gate_strength_of_mind at least, a sure thing fifteen levels above both; the gate takes the whole bar on every attempt
    (the action's price). Beyond it, a stair goes down for a day to Glimmerhold. In a later life, the memory "The Thing below" (its guardian)
    opens the gate without the test ("lay your hand on the second gate"), and the lantern-warden opens the way down at once ("deep remember")

    the twists:
    - no day or night (the region is timeless): no night's dark, no Night vision, and nothing reads the hour, the season or the moon here
    - the Stir (stir.js): every twenty hours, for four, the Thing below turns in its sleep: the crystals sing (singing crystal can only be mined
      then), the stalkers and the anglers come out (more of them), the underground sea heaves (the ferry to the Glass shore doesn't cross), and
      the Thing below comes up to the last landing (its fight is only open then)
    - the eldritch fault and the stair are eldritch of the third stage, which Strength of mind alone can't lift (its scaling level is 50, the
      skill stops at 40): the Mind ward (a Warding spell the mind-keeper teaches) and the Lucid draught lend it levels
    - the dimming (a world event, 03/10): the great lantern of Glimmerhold falters for two days; five deepcrystals relight it, or the long dark
      follows (three days: the deep trader shuts his stall, and the stalkers come out of the fungal forest in numbers)

    zones: the Fungal forest (B), the Underground sea (A), the Crystal galleries (A, from the Glass shore across the sea), the Eldritch fault
    (S−), the upper, middle and lower Abyssal stair (S, the lower starts over when left), and the guardian, the Thing below (S+), after 3 clears
    of the lower stair, for adventurers of rank A, while the deep stirs

    the creatures are in data/bestiary/underdeep.js; the texts are in the "underdeep" section of locales/english.js
*/

const region = {
    id: "Underdeep",
    name: "region underdeep name",
    description: "region underdeep desc",
    classes: {from: "B", to: "S"},
    hub: "Glimmerhold",
    first_visit_souls: true,
    timeless: true,
    charted_memory: "Charted underdeep",
    charted_achievement: "Deepwalker",
    achievements: ["Deepwalker", "Bane of the deep", "Lantern-friend"],
};

const reputation_tiers = {
    "Underdeep": [
        {
            message: "The lantern-keepers stop shading their lamps when you pass. The mind-keeper leaves three of her draughts at the inn for you",
            rewards: {items: [{item: "Lucid draught", count: 3}]},
        },
        {
            message: "The crystal cutter says the deep has decided to keep you. You may use his wheel and his tools",
        },
        {
            message: "The lantern-warden gives you a sapphire that was found in the galleries before Glimmerhold had a name",
            rewards: {items: [{item: "Radiant sapphire", count: 1}]},
        },
        {
            message: "The lantern-keepers light a lamp for you on the great lantern's stair, which they do only for their own",
            rewards: {achievements: ["Lantern-friend"]},
        },
    ],
};

const market_neighbours = {
    "Underdeep": ["Village"],
};

const market_demand = {
    //the deep has crystals and mushrooms, and wants all that grows under the sun
    "Underdeep": [
        {tags: ["deep goods"], multiplier: 0.8},
        {tags: ["food"], multiplier: 1.3},
    ],
    "Town": [{tags: ["deep goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted underdeep"] = new Memory({
        name: "memory charted underdeep name",
        description: "memory charted underdeep desc",
    });
    memories["The Thing below"] = new Memory({
        //from beating the guardian; in a later life, the second gate opens to a hand on it, and the lantern-warden opens the way down ("deep remember")
        name: "memory thing below name",
        description: "memory thing below desc",
    });
    memories["The dimming"] = new Memory({
        name: "memory dimming name",
        description: "memory dimming desc",
    });
    memories["The long dark"] = new Memory({
        name: "memory long dark name",
        description: "memory long dark desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Deepwalker"] = new Achievement({
        //every secret of the Underdeep charted
        name: "achievement deepwalker name",
        description: "achievement deepwalker desc",
        title: "achievement deepwalker title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Bane of the deep"] = new Achievement({
        //the region's guardian
        name: "achievement bane of the deep name",
        description: "achievement bane of the deep desc",
        title: "achievement bane of the deep title",
        bonuses: {
            xp_multipliers: {
                "Strength of mind": 1.15,
            }
        }
    });
    achievements["Lantern-friend"] = new Achievement({
        //Underdeep reputation 1000
        name: "achievement lantern-friend name",
        description: "achievement lantern-friend desc",
        title: "achievement lantern-friend title",
        bonuses: {
            xp_multipliers: {
                Crafting: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, UsableItem, Artifact, Amulet, Book, BookData, book_stats}) {
    item_templates["Glowcap"] = new OtherItem({
        //gathered in Glimmerhold's beds once the fungal forest is cleared twice; the Lucid draught's herb
        name: "Glowcap",
        description: "A little mushroom with a cap that glows a soft blue, grown on the walls of the deep. The lantern-keepers eat them, brew them, and read by them",
        value: 120,
        tags: {"deep goods": true},
    });
    item_templates["Deepcrystal"] = new OtherItem({
        //mined on the Glass shore
        name: "Deepcrystal",
        description: "A pale crystal that grows in the dark under the underground sea, faintly warm, with a light deep inside it that never quite goes out",
        value: 300,
        tags: {"deep goods": true},
    });
    item_templates["Cut deepcrystal"] = new OtherItem({
        //the crystal cutter teaches it ("crystals"); it relights the great lantern, and goes into the pendant
        name: "Cut deepcrystal",
        description: "A deepcrystal cut by the lantern-keepers' rules, so that its light comes out of it instead of staying in. It's how Glimmerhold is lit",
        value: 1100,
        tags: {"deep goods": true},
    });
    item_templates["Singing crystal"] = new OtherItem({
        //only mined while the deep stirs
        name: "Singing crystal",
        description: "A deepcrystal that grew while the deep was stirring, and remembers it: if you hold it to your ear, it hums a note too low to hear",
        value: 1400,
        tags: {"deep goods": true},
    });
    //loot
    item_templates["Shambler spores"] = new OtherItem({
        name: "Shambler spores",
        description: "A pouch of grey spores shaken off a spore shambler. The lantern-keepers plant them on their walls, at a safe distance",
        value: 260,
    });
    item_templates["Stalker pelt"] = new OtherItem({
        name: "Stalker pelt",
        description: "The grey, velvet skin of a cave stalker, so soft it's hard to feel, and so silent that a cloak of it makes no sound at all",
        value: 320,
        tags: {"deep goods": true},
    });
    item_templates["Cave eel skin"] = new OtherItem({
        name: "Cave eel skin",
        description: "A long white skin of a cave eel, tough as leather and smooth as glass. The ferryman's boat is sewn of them",
        value: 380,
    });
    item_templates["Glass shell"] = new OtherItem({
        name: "Glass shell",
        description: "A plate of a glasshell crab's shell, as clear as a window, with a faint rainbow in it when you tilt it",
        value: 480,
        tags: {"deep goods": true},
    });
    item_templates["Angler's lantern"] = new OtherItem({
        name: "Angler's lantern",
        description: "The lure of a lantern angler, a bulb of cold light that still glows on the end of its stalk. Don't look at it for long",
        value: 700,
        tags: {"deep goods": true},
    });
    item_templates["Prism shard"] = new OtherItem({
        name: "Prism shard",
        description: "A splinter of a prism stalker, which shows a dozen of your own faces in it, none of them quite looking where you are",
        value: 650,
    });
    item_templates["Weeping eye"] = new OtherItem({
        name: "Weeping eye",
        description: "An eye of a many-eyed crawler, as big as a fist and as hard as a stone, that still weeps. It doesn't stop looking at you",
        value: 1200,
    });
    item_templates["Whispering stone"] = new OtherItem({
        name: "Whispering stone",
        description: "A grey stone from the walls of the eldritch fault, that still whispers when the room is quiet. The mind-keeper keeps hers in a box of lead",
        value: 1200,
    });
    item_templates["Sentinel core"] = new OtherItem({
        name: "Sentinel core",
        description: "The heart of an abyssal sentinel, a sphere of black stone with lines carved on it that nobody alive can read. It's heavier than it should be",
        value: 1500,
    });
    item_templates["Choir's echo"] = new OtherItem({
        name: "Choir's echo",
        description: "A wisp of the hollow choir caught in a jar, still singing its single note. You can hear names in it, if you listen",
        value: 1500,
    });
    item_templates["Abyssal tooth"] = new OtherItem({
        name: "Abyssal tooth",
        description: "A grey tooth as long as your forearm from the bottom of the world, which never stops being cold",
        value: 1800,
    });
    //the mind-keeper's draught: a smaller ward than the spell, for those with no mana to spend
    item_templates["Lucid draught"] = new UsableItem({
        name: "Lucid draught",
        description: "A blue draught of glowcaps steeped in cold water, that tastes like the smell after rain. For an hour, the mind stands a little straighter against what isn't meant to be",
        value: 900,
        effects: [{effect: "Lucid mind", duration: 60}],
    });
    item_templates["Deepcrystal pendant"] = new Amulet({
        //the crystal cutter teaches it ("pendant")
        name: "Deepcrystal pendant",
        value: 4200,
        item_tier: 6,
        description: "A drop of cut deepcrystal on a silver chain, with a singing crystal at its heart. Spells break on it like waves on a rock, and the mind stays clear",
        stats: {
            magic_resistance: {
                multiplier: 1.08,
            },
            intuition: {
                multiplier: 1.05,
            },
        }
    });
    //the guardian's trophy and its grimoire
    item_templates["Eye of the Thing below"] = new Artifact({
        name: "Eye of the Thing below",
        description: "An eye of the Thing below, black and as big as your head, that closed when it died and opened again in your hands. It sees what's coming, a little before it does",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            magic_resistance: {
                multiplier: 1.1,
            },
            intuition: {
                multiplier: 1.08,
            },
            evasion_points: {
                multiplier: 1.05,
            },
        }
    });
    item_templates["Grimoire of the deep"] = new Book({
        //found by the Thing below; read, it teaches a mind to stand against the deep (book_stats below)
        name: "Grimoire of the deep",
        description: "A book of black pages found by the Thing below, written by a mage who went down the stair before there was a Glimmerhold, and came back. Its last pages are blank",
        value: 60000,
        additional_description: "Strength of mind xp is 20% higher and Warding xp 10% higher, and your magic resistance is 5% higher",
    });
    book_stats["Grimoire of the deep"] = new BookData({
        required_time: 1440,
        literacy_xp_rate: 8,
        bonuses: {
            xp_multipliers: {
                "Strength of mind": 1.2,
                Warding: 1.1,
            },
            stats: {
                magic_resistance: {multiplier: 1.05},
            },
        },
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Mind ward"] = new ActiveEffect({
        //the spell (M8's Mind ward, Warding): levels of Strength of mind, which lighten the eldritch places and the unnatural creatures; of one group
        //with the Lucid draught's, and stronger
        name: "Mind ward",
        description: "A ward of calm around your thoughts, that the deep slides off",
        effects: {
            bonus_skill_levels: {
                "Strength of mind": 10,
            }
        },
        group_tags: {mind_ward: 2},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Lucid mind"] = new ActiveEffect({
        //the Lucid draught
        name: "Lucid mind",
        description: "Your thoughts are cool and clear, and harder to bend",
        effects: {
            bonus_skill_levels: {
                "Strength of mind": 5,
            }
        },
        group_tags: {mind_ward: 1},
        tags: {"buff": true},
    });
    effect_templates["Spore cough"] = new ActiveEffect({
        //the spore shambler's spores
        name: "Spore cough",
        effects: {
            stats: {
                health_loss_flat: {flat: -15},
                stamina_efficiency: {multiplier: 0.85},
            }
        },
        tags: {"debuff": true},
        group_tags: {spore_cough: 1},
    });
    effect_templates["Whispers"] = new ActiveEffect({
        //the whisperer in the rock's and the Thing below's
        name: "Whispers",
        effects: {
            stats: {
                intuition: {multiplier: 0.8},
                dexterity: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {whispers: 1},
    });
}

function spells({spells, Spell}) {
    spells["Mind ward"] = new Spell({
        //the mind-keeper teaches it to an awakened hero with Warding 15 (docs/magic.md, M8); keep it up in the fault and on the stair
        name: "spell mind ward name",
        description: "spell mind ward desc",
        school: "Warding",
        utility: true,
        mana_cost: 25,
        effect: {id: "Mind ward", duration: 30},
        xp: 6,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["lantern-warden"] = new DialogueComponent({
        //the warden of Glimmerhold: the town, the Stir, the depths, the dimming and the Thing below
        name: "lantern-warden",
        description: "lantern-warden description",
        textlines: {
            "hello": new Textline({
                name: "lantern-warden hello",
                text: "lantern-warden hello answ",
                rewards: {
                    textlines: [{dialogue: "lantern-warden", lines: ["glimmerhold", "stir"]}],
                },
                locks_lines: ["hello"],
            }),
            "glimmerhold": new Textline({
                name: "lantern-warden glimmerhold",
                text: "lantern-warden glimmerhold answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["glimmerhold"],
            }),
            "stir": new Textline({
                name: "lantern-warden stir",
                text: "lantern-warden stir answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["stir"],
            }),
            "depths": new Textline({
                //3 clears of the crystal galleries
                name: "lantern-warden depths",
                text: "lantern-warden depths answ",
                is_unlocked: false,
                locks_lines: ["depths"],
            }),
            "dimming": new Textline({
                //while the great lantern falters (world event "The dimming")
                name: "lantern-warden dimming",
                text: "lantern-warden dimming answ",
                display_conditions: {world_events: {active: "The dimming"}},
                locks_lines: ["dimming"],
            }),
            "thing": new Textline({
                //3 clears of the lower stair
                name: "lantern-warden thing",
                text: "lantern-warden thing answ",
                is_unlocked: false,
                locks_lines: ["thing", "deep remember"],
            }),
            "deep remember": new Textline({
                //a later life (memory "The Thing below"): the warden opens the way down at once
                name: "lantern-warden deep remember",
                text: "lantern-warden deep remember answ",
                display_conditions: {regression: {memories: {all: ["The Thing below"]}}},
                rewards: {
                    locations: [{location: "Underground sea"}, {location: "Glass shore"}, {location: "Eldritch fault"}, {location: "Upper abyssal stair"},
                                {location: "Middle abyssal stair"}, {location: "Lower abyssal stair"}, {location: "Fight the Thing below"}],
                },
                locks_lines: ["deep remember", "thing"],
            }),
        },
    });

    dialogues["deep trader"] = new DialogueComponent({
        name: "deep trader",
        description: "deep trader description",
        textlines: {
            "hello": new Textline({
                name: "deep trader hello",
                text: "deep trader hello answ",
                rewards: {
                    textlines: [{dialogue: "deep trader", lines: ["sun"]}],
                },
                locks_lines: ["hello"],
            }),
            "sun": new Textline({
                name: "deep trader sun",
                text: "deep trader sun answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["sun"],
            }),
        },
    });

    dialogues["crystal cutter"] = new DialogueComponent({
        //deepcrystal, singing crystal, his wheel (lent at reputation 300) and the pendant
        name: "crystal cutter",
        description: "crystal cutter description",
        textlines: {
            "hello": new Textline({
                name: "crystal cutter hello",
                text: "crystal cutter hello answ",
                rewards: {
                    textlines: [{dialogue: "crystal cutter", lines: ["crystals", "singing"]}],
                },
                locks_lines: ["hello"],
            }),
            "crystals": new Textline({
                name: "crystal cutter crystals",
                text: "crystal cutter crystals answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Cut deepcrystal"}],
                    textlines: [{dialogue: "crystal cutter", lines: ["pendant"]}],
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["crystals"],
            }),
            "singing": new Textline({
                name: "crystal cutter singing",
                text: "crystal cutter singing answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["singing"],
            }),
            "pendant": new Textline({
                //for a crafter who can make it
                name: "crystal cutter pendant",
                text: "crystal cutter pendant answ",
                is_unlocked: false,
                display_conditions: {skills: {Crafting: 36}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Deepcrystal pendant"}],
                },
                locks_lines: ["pendant"],
            }),
            "wheel": new Textline({
                //once the deep trusts the hero (reputation 300)
                name: "crystal cutter wheel",
                text: "crystal cutter wheel answ",
                display_conditions: {reputation: {"Underdeep": 300}},
                rewards: {
                    crafting: ["Glimmerhold"],
                },
                locks_lines: ["wheel"],
            }),
        },
    });

    dialogues["mind-keeper"] = new DialogueComponent({
        //minds against the deep: the eldritch, the Lucid draught and the Mind ward
        name: "mind-keeper",
        description: "mind-keeper description",
        textlines: {
            "hello": new Textline({
                name: "mind-keeper hello",
                text: "mind-keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "mind-keeper", lines: ["minds", "draught"]}],
                },
                locks_lines: ["hello"],
            }),
            "minds": new Textline({
                name: "mind-keeper minds",
                text: "mind-keeper minds answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {"Strength of mind": 600},
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["minds"],
            }),
            "draught": new Textline({
                name: "mind-keeper draught",
                text: "mind-keeper draught answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Lucid draught"}],
                },
                locks_lines: ["draught"],
            }),
            "ward": new Textline({
                //an awakened hero who has some Warding (docs/magic.md, M8)
                name: "mind-keeper ward",
                text: "mind-keeper ward answ",
                display_conditions: {magic: {awakened: true, lacks_spells: ["Mind ward"]}, skills: {Warding: 15}},
                rewards: {
                    spells: ["Mind ward"],
                },
                locks_lines: ["ward"],
            }),
        },
    });

    dialogues["deep ferryman"] = new DialogueComponent({
        name: "deep ferryman",
        description: "deep ferryman description",
        textlines: {
            "hello": new Textline({
                name: "deep ferryman hello",
                text: "deep ferryman hello answ",
                rewards: {
                    textlines: [{dialogue: "deep ferryman", lines: ["sea", "fault"]}],
                },
                locks_lines: ["hello"],
            }),
            "sea": new Textline({
                name: "deep ferryman sea",
                text: "deep ferryman sea answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Underdeep": 20},
                },
                locks_lines: ["sea"],
            }),
            "fault": new Textline({
                name: "deep ferryman fault",
                text: "deep ferryman fault answ",
                is_unlocked: false,
                locks_lines: ["fault"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Deep trader"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Glowcap", count: [5, 12]}),
                new TradeItem({item_name: "Deepcrystal", count: [3, 8]}),
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Lucid draught", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Cut deepcrystal", count: [1, 2], chance: 0.4}),
                new TradeItem({item_name: "Singing crystal", count: [1], chance: 0.2}),
                new TradeItem({item_name: "Deepcrystal pendant", count: [1], chance: 0.15}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["deep trader"] = new TraderComponent({
        //his stall is shut in the long dark (world event, if the great lantern wasn't relit)
        inventory_template: "Deep trader",
        is_unlocked: true,
        trade_text: "Look at the deep trader's stall",
        profit_margin: 1.5,
        display_conditions: {world_events: {inactive: "The long dark"}},
    });
}

const npcs = [
    {id: "lanternWarden", name: "lantern-warden", dialogue: "lantern-warden"},
    {id: "deepTrader", name: "deep trader", dialogue: "deep trader", trader: "deep trader"},
    {id: "crystalCutter", name: "crystal cutter", dialogue: "crystal cutter"},
    {id: "mindKeeper", name: "mind-keeper", dialogue: "mind-keeper"},
    {id: "deepFerryman", name: "deep ferryman", dialogue: "deep ferryman"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationCrafting, LocationGatheringActivity, GameAction, config, get_stir_text}) {
    const gate_spellcasting = config.underdeep_gate_spellcasting;
    const gate_mind = config.underdeep_gate_strength_of_mind;

    locations["Glimmerhold"] = new SafeLocation({
        connected_locations: [{location: locations["Mysterious depths"], custom_text: "Climb the long stair back up to the [Mysterious depths]", travel_time: 1440}],
        getDescription: function() {
            return "A town of stone houses on the ledges of a cavern so big its roof is lost in the dark, lit by a thousand lamps of cut crystal and, above them all, the great "
                 + `lantern, burning on its tower over the black water of the underground sea. There's no day here, and no night. ${get_stir_text()}`;
        },
        name: "Glimmerhold",
        region: "Underdeep",
        market_region: "Underdeep",
        is_unlocked: false,
        npcs: ["lanternWarden", "deepTrader", "crystalCutter", "mindKeeper"],
        housing: new LocationHousing({
            //the Lamplit rest: an inn, by the night
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text lamplit rest",
            rent: {price: 600, nights: 3},
        }),
        crafting: new LocationCrafting({
            //the crystal cutter's wheel: lent to those the deep trusts ("wheel", Underdeep reputation 300)
            is_unlocked: false,
            use_text: "craft crystal cutter",
            tiers: {
                crafting: 6,
                alchemy: 4,
            },
        }),
        getBackgroundNoises: function() {
            return ["*Somewhere below, the underground sea slaps against the ledges*", "*A lantern-keeper climbs past with a basket of crystals*",
                    "*The great lantern hums on its tower*", "*Water drips, far off, in the dark*"];
        },
        is_under_roof: true,
        is_temperature_static: true,
        static_temperature: 16,
    });
    //the second gate of the Mysterious depths (docs/magic.md, M8): a full bar of mana poured into its circle, by a hero who knows how to pour it
    locations["Mysterious depths"].connected_locations.push({location: locations["Glimmerhold"], custom_text: "Go down the long stair to [Glimmerhold]",
        travel_time: 1440, azimuth: 180});
    locations["Mysterious depths"].actions = {
        ...(locations["Mysterious depths"].actions || {}),
        "open the second gate": new GameAction({
            action_id: "open the second gate",
            starting_text: "Pour your mana into the second gate",
            description: "The circle carved on the gate is a spell, and an old one. It doesn't want strength: it wants mana, all of it, from a mind steady enough to hold the pattern",
            action_text: "Pouring your mana into the circle",
            success_text: "The circle drinks the last of your mana and lights up, line by line, until the whole gate glows. Then, without a sound, it isn't there any more. "
                        + "Behind it, a stair goes down further than you can see, lit by little crystal lamps",
            failure_texts: {
                unable_to_begin: ["The circle doesn't answer to strength, nor to an empty hand. It wants mana: a whole bar of it, from someone who has been awakened to it"],
                conditional_loss: ["The pattern of the circle slides away from your mind before you can pour anything into it. You'd need more skill with mana, and a steadier mind"],
                random_loss: [
                    "The circle drinks your mana and lights up halfway, then goes dark again. Your mind slipped",
                    "The lines of the circle burn bright, then fade. The gate stays shut, and you're empty",
                ],
            },
            display_conditions: {
                regression: {memories: {none: ["The Thing below"]}},
            },
            start_conditions: {
                magic: {awakened: true, full_mana: true},
            },
            success_conditions: [
                {
                    skills: {
                        Spellcasting: gate_spellcasting,
                        "Strength of mind": gate_mind,
                    },
                },
                {
                    skills: {
                        Spellcasting: gate_spellcasting + 15,
                        "Strength of mind": gate_mind + 15,
                    },
                },
            ],
            price: {mana_share: 1},
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 60,
            success_chances: [0.25, 1],
            rewards: {
                locations: [{location: "Glimmerhold"}],
            },
        }),
        "lay your hand on the second gate": new GameAction({
            //a later life (memory "The Thing below"): the gate remembers the hero
            action_id: "lay your hand on the second gate",
            starting_text: "Lay your hand on the second gate",
            description: "You've been through this gate, in another life, and further down than anyone. You wonder if it remembers you",
            action_text: "Laying your hand on the circle",
            success_text: "The circle lights up under your palm, all at once, as if it had been waiting for you. The gate is gone, and the stair goes down",
            display_conditions: {
                regression: {memories: {all: ["The Thing below"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 10,
            success_chances: [1],
            rewards: {
                locations: [{location: "Glimmerhold"}],
            },
        }),
    };
    locations["Glimmerhold"].activities = {
        "glowcaps": new LocationGatheringActivity({
            //the lantern-keepers' beds, once the fungal forest is cleared twice
            activity_name: "herbalism",
            starting_text: "Pick glowcaps in the lantern-keepers' beds",
            skill_xp_per_tick: 6,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Glowcap", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.8]}],
                time_period: [90, 30],
                skill_required: [28, 42],
            },
            require_tool: false,
        }),
    };

    locations["Glass shore"] = new SafeLocation({
        connected_locations: [{location: locations["Glimmerhold"], custom_text: "Take the ferryman's boat back to [Glimmerhold]", travel_time: 240}],
        getDescription: function() {
            return "A beach of black shingle on the far side of the underground sea, where the cavern walls are crystal from the water up, and glow. Old boats lie on the shingle, "
                 + `and paths lead up into the galleries, and down, to where the rock splits open. ${get_stir_text()}`;
        },
        name: "Glass shore",
        region: "Underdeep",
        is_unlocked: false,
        npcs: ["deepFerryman"],
        getBackgroundNoises: function() {
            return ["*The crystal walls ring faintly, like glass touched with a wet finger*", "*Something big moves far out in the black water*", "*Shingle crunches under your boots*"];
        },
        is_under_roof: true,
        is_temperature_static: true,
        static_temperature: 14,
        unlock_text: "With the eels and the crabs of the shore thinned out, the ferryman agrees to take you across the underground sea, to the Glass shore",
    });
    //the ferry: it doesn't cross while the deep stirs (the Stir, stir.js), and the ferryman takes a fare
    locations["Glimmerhold"].connected_locations.push({location: locations["Glass shore"], custom_text: "Take the ferryman's boat across the sea, to the [Glass shore]",
        travel_time: 240, azimuth: 90, travel_cost: config.underdeep_ferry_fare,
        start_conditions: {stir: "still"},
        conditions_text: "the ferryman won't cross while the deep stirs and the sea heaves"});
    locations["Glass shore"].activities = {
        "deepcrystal": new LocationGatheringActivity({
            activity_name: "mining",
            starting_text: "Mine deepcrystal from the walls of the shore",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Deepcrystal", ammount: [[1, 1], [1, 2]], chance: [0.3, 0.7]}],
                time_period: [120, 40],
                skill_required: [30, 45],
            },
            require_tool: true,
        }),
        "singing crystal": new LocationGatheringActivity({
            //found by exploring the shore ("The singing vein"); the vein only gives singing crystal while the deep stirs
            activity_name: "mining",
            starting_text: "Mine the singing vein",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Deepcrystal", ammount: [[1, 1], [1, 2]], chance: [0.3, 0.6]},
                    {name: "Singing crystal", chance: [0.05, 0.15], conditions: [{stir: "stirring"}], conditions_text: "only while the deep stirs"},
                ],
                time_period: [120, 40],
                skill_required: [35, 50],
            },
            require_tool: true,
        }),
    };

    locations["Fungal forest"] = new CombatZone({
        description: "A forest of giant mushrooms in a cavern below the town, their caps as wide as houses and glowing a soft blue, with crawling things grazing between their stems",
        enemies_list: [
            {enemy: "Glowcap crawler", weight: 2},
            {enemy: "Spore shambler", weight: 1.5},
            {enemy: "Cave stalker", weight: 1},
            //the stalkers come out to hunt when the deep stirs, and in the long dark
            {enemy: "Cave stalker", weight: 2, conditions: {stir: "stirring"}},
            {enemy: "Cave stalker", weight: 3, conditions: {world_events: {active: "The long dark"}}},
        ],
        types: [{type: "dark", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Fungal forest",
        leave_text: "Climb back up to the town",
        parent_location: locations["Glimmerhold"],
        is_under_roof: true,
        first_reward: {
            xp: 15000,
            reputation: {"Underdeep": 30},
        },
        repeatable_reward: {
            xp: 7500,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                activities: [{location: "Glimmerhold", activity: "glowcaps"}],
                messages: ["The lantern-keepers come down behind you with baskets: with the crawlers thinned out, they can tend their glowcap beds again, and they let you pick there"],
            },
            {
                required_clear_count: 3,
                locations: [{location: "Underground sea"}],
            },
        ],
    });
    locations["Glimmerhold"].connected_locations.push({location: locations["Fungal forest"], custom_text: "Go down into the [Fungal forest]", travel_time: 45, azimuth: 200});

    locations["Underground sea"] = new CombatZone({
        description: "The shore of the underground sea, a black water that stretches out further than the great lantern's light, cold and still, with white things moving in it",
        enemies_list: [
            {enemy: "Cave eel", weight: 2},
            {enemy: "Glasshell crab", weight: 1.5},
            {enemy: "Lantern angler", weight: 1},
            //the anglers rise to the shallows when the deep stirs
            {enemy: "Lantern angler", weight: 2, conditions: {stir: "stirring"}},
        ],
        types: [{type: "dark", stage: 2, xp_gain: 6}, {type: "wet", stage: 1}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Underground sea",
        leave_text: "Back away from the water",
        parent_location: locations["Glimmerhold"],
        is_under_roof: true,
        first_reward: {
            xp: 20000,
            reputation: {"Underdeep": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Glass shore"}],
            },
        ],
        unlock_text: "Past the fungal forest, the cavern opens onto a black sea, and white things move along its shore",
    });
    locations["Glimmerhold"].connected_locations.push({location: locations["Underground sea"], custom_text: "Walk down to the shore of the [Underground sea]", travel_time: 60, azimuth: 120});

    locations["Crystal galleries"] = new CombatZone({
        description: "Galleries of living crystal above the Glass shore, where every wall is a mirror and every mirror shows a dozen of you, and some of them move on their own",
        enemies_list: [
            {enemy: "Prism stalker", weight: 2},
            {enemy: "Crystal golem", weight: 1.5},
        ],
        types: [{type: "narrow", stage: 1, xp_gain: 4}, {type: "eldritch", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Crystal galleries",
        leave_text: "Find your way back to the shore",
        parent_location: locations["Glass shore"],
        is_under_roof: true,
        first_reward: {
            xp: 24000,
            reputation: {"Underdeep": 30},
        },
        repeatable_reward: {
            xp: 12000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Eldritch fault"}],
                textlines: [{dialogue: "lantern-warden", lines: ["depths"]}],
            },
        ],
    });
    locations["Glass shore"].connected_locations.push({location: locations["Crystal galleries"], custom_text: "Climb up into the [Crystal galleries]", travel_time: 45, azimuth: 30});

    locations["Eldritch fault"] = new CombatZone({
        description: "A crack in the floor of the deep, wide as a road and deeper than anything, where the rock is wrong: it bends when you don't look at it, and things crawl up out of it",
        enemies_list: [
            {enemy: "Many-eyed crawler", weight: 2},
            {enemy: "Whisperer in the rock", weight: 1.5},
        ],
        types: [{type: "eldritch", stage: 3, xp_gain: 8}, {type: "dark", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Eldritch fault",
        leave_text: "Crawl back out of the fault",
        parent_location: locations["Glass shore"],
        is_under_roof: true,
        first_reward: {
            xp: 32000,
            reputation: {"Underdeep": 30},
        },
        repeatable_reward: {
            xp: 16000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Upper abyssal stair"}],
            },
        ],
        unlock_text: "Behind the last gallery, the crystal gives way to grey rock, and the rock splits open on a crack that goes down forever. Something in it is looking up",
    });
    locations["Glass shore"].connected_locations.push({location: locations["Eldritch fault"], custom_text: "Go down into the [Eldritch fault]", travel_time: 90, azimuth: 160});

    const stair = ({name, description, enemies_list, required, next, xp, unlock_text, resets = false, rewards_with_clear_requirement}) => new CombatZone({
        description,
        enemies_list,
        types: [{type: "eldritch", stage: required, xp_gain: 8}, {type: "dark", stage: 3, xp_gain: 6}],
        enemy_count: next ? 30 : 25,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name,
        leave_text: "Climb back up the stair",
        parent_location: locations["Glass shore"],
        is_under_roof: true,
        resets_progress_on_leave: resets,
        first_reward: {
            xp,
            reputation: {"Underdeep": 30},
        },
        repeatable_reward: {
            xp: xp / 2,
        },
        rewards_with_clear_requirement,
        unlock_text,
    });
    locations["Upper abyssal stair"] = stair({
        name: "Upper abyssal stair",
        description: "A stair cut into the wall of the fault by someone who came before people, its steps as high as your knee, going down into a dark the lanterns can't touch",
        enemies_list: [
            {enemy: "Abyssal sentinel", weight: 2},
            {enemy: "Many-eyed crawler", weight: 1},
        ],
        required: 2,
        next: true,
        xp: 36000,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Middle abyssal stair"}]}],
        unlock_text: "At the bottom of the fault, a stair goes down along its wall, and a faceless statue stands on its first landing",
    });
    locations["Middle abyssal stair"] = stair({
        name: "Middle abyssal stair",
        description: "The stair goes on down, landing after landing, and from below comes a single note, sung by a thousand voices, that never ends",
        enemies_list: [
            {enemy: "Hollow choir", weight: 2},
            {enemy: "Abyssal sentinel", weight: 1},
        ],
        required: 3,
        next: true,
        xp: 40000,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Lower abyssal stair"}]}],
        unlock_text: "Below the sentinels, the stair goes on, and from further down comes singing",
    });
    locations["Lower abyssal stair"] = stair({
        //starts over when the hero leaves it
        name: "Lower abyssal stair",
        description: "The last flight of the stair, where the walls are gone and there's only the steps and the dark, and across them, a mouth",
        enemies_list: [
            {enemy: "Abyssal maw", weight: 2},
            {enemy: "Hollow choir", weight: 1},
        ],
        required: 3,
        next: false,
        xp: 44000,
        resets: true,
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Thing below"}],
                textlines: [{dialogue: "lantern-warden", lines: ["thing"]}],
                //the warden's shortcut is for a later life: in this one, the hero found the way down alone
                locks: {textlines: {"lantern-warden": ["deep remember"]}},
            },
        ],
        unlock_text: "Past the choir, the walls of the fault fall away, and the stair goes down alone, into the dark, to something that breathes",
    });
    locations["Glass shore"].connected_locations.push(
        {location: locations["Upper abyssal stair"], custom_text: "Go down the [Upper abyssal stair]", travel_time: 120, azimuth: 170},
        {location: locations["Middle abyssal stair"], custom_text: "Go down the [Middle abyssal stair]", travel_time: 160, azimuth: 175},
        {location: locations["Lower abyssal stair"], custom_text: "Go down the [Lower abyssal stair]", travel_time: 200, azimuth: 180},
    );

    locations["Fight the Thing below"] = new ChallengeZone({
        //the region's guardian (S+): one fight per loop, like the other guardians; for adventurers of rank A, and only while the deep stirs
        description: "At the bottom of the stair, the last landing, and past it the dark. When the deep stirs, something comes up out of it: the Thing below, which the whole deep "
                   + "moves with when it dreams",
        enemy_count: 1,
        types: [{type: "eldritch", stage: 3, xp_gain: 10}, {type: "dark", stage: 3, xp_gain: 6}],
        enemies_list: ["The Thing below"],
        is_unlocked: false,
        name: "Fight the Thing below",
        leave_text: "Flee up the stair",
        parent_location: locations["Glass shore"],
        is_under_roof: true,
        start_conditions: {guild_ranks: {Adventurer: 5}, stir: "stirring"},
        first_reward: {
            xp: 60000,
        },
        repeatable_reward: {
            items: ["Eye of the Thing below", "Grimoire of the deep"],
            achievements: ["Bane of the deep"],
            memories: ["The Thing below"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The lantern-warden tells you what sleeps below the stair, and that it only comes up when the deep stirs",
    });
    //when the Stir ends during the fight, the Thing sinks back (check_time_gates() in main.js)
    locations["Fight the Thing below"].close_text = "The deep goes still, and the Thing below sinks back into the dark. You climb back up the stair";
    locations["Glass shore"].connected_locations.push({location: locations["Fight the Thing below"], custom_text: "Go down to the last landing, to [the Thing below]", travel_time: 240});

    locations["Glimmerhold"].actions = {
        //the dimming (world event): five cut deepcrystals for the great lantern
        "relight the great lantern": new GameAction({
            action_id: "relight the great lantern",
            starting_text: "Bring cut deepcrystals to the great lantern",
            description: "The great lantern is failing, and the lantern-keepers are running out of crystals to feed it. Five cut deepcrystals would see it through",
            action_text: "Setting the crystals into the great lantern",
            success_text: "One by one, the crystals catch, and the great lantern blazes up over the town, brighter than anyone remembers. Below, in the town, people are cheering",
            failure_texts: {
                unable_to_begin: ["You'd need five cut deepcrystals to feed the great lantern"],
            },
            display_conditions: {
                world_events: {active: "The dimming"},
            },
            start_conditions: {
                items_by_id: {"Cut deepcrystal": {count: 5, remove_on_success: true}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 60,
            success_chances: [1],
            rewards: {
                flags: ["is_great_lantern_relit"],
            },
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The dimming"] = new WorldEvent({
        //two days: the great lantern of Glimmerhold falters; five cut deepcrystals relight it ("relight the great lantern"), or the long dark follows
        name: "world event dimming name",
        description: "world event dimming desc",
        notice_text: "world event dimming notice",
        witness_text: "world event dimming witness",
        start: {year: 999, month: 10, day: 3, hour: 6, minute: 0},
        duration: 2880,
        location_id: "Glimmerhold",
        memory: "The dimming",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Glowcap", count: 5}]},
        outcomes: [
            {
                id: "relit",
                name: "world event dimming outcome relit",
                text: "world event dimming outcome relit text",
                conditions: {flags: ["is_great_lantern_relit"]},
                rewards: {reputation: {"Underdeep": 100}, items: [{item: "Lucid draught", count: 3}]},
            },
            {
                id: "dark",
                name: "world event dimming outcome dark",
                text: "world event dimming outcome dark text",
            },
        ],
    });
    world_events["The long dark"] = new WorldEvent({
        //three days after a dimming nobody saw through: the deep trader shuts his stall, and the stalkers come out of the fungal forest in numbers
        name: "world event long dark name",
        description: "world event long dark desc",
        notice_text: "world event long dark notice",
        witness_text: "world event long dark witness",
        start: {year: 999, month: 10, day: 5, hour: 6, minute: 0},
        duration: 4320,
        location_id: "Glimmerhold",
        memory: "The long dark",
        noticed_from: "location",
        follows: {event: "The dimming", outcome: "dark"},
        witness_rewards: {items: [{item: "Stalker pelt", count: 2}]},
    });
}

function exploration({add_site}) {
    add_site("Glimmerhold", [
        {id: "glimmerhold first lantern", name: "The first lantern", kind: "lore", effort: 300,
         text: "On the lowest ledge of the town, a lamp of rough, uncut crystal on a stone post, that still burns. It's the first one, the lantern-keepers say, lit by those who "
             + "came down the stair fleeing something above, so long ago that nobody remembers what"},
        {id: "glimmerhold dropped purse", name: "A dropped purse", kind: "item", effort: 500,
         target: [{item: "Lucid draught", count: 2}, {item: "Cut deepcrystal", count: 1}],
         text: "Between two stones of a stair nobody uses any more, a leather purse that somebody dropped a long time ago",
         rewards: {money: 4000}},
        {id: "glimmerhold sealed door", name: "The sealed door", kind: "lore", effort: 800,
         conditions: {skills: {"Strength of mind": 20}}, conditions_text: "a mind that can look at the carvings without looking away (Strength of mind 20)",
         text: "At the back of the town, a door of black stone carved with the same lines as the second gate, and the same faceless statues as the stair. Glimmerhold was "
             + "built against it, and nobody has ever opened it"},
        {id: "glimmerhold builders vault", name: "The builders' vault", kind: "item", effort: 1400, deep: true,
         conditions: {skills: {"Strength of mind": 35}}, conditions_text: "a mind that can follow the carvings all the way in (Strength of mind 35)",
         target: [{item: "Radiant diamond", count: 1}, {item: "Sentinel core", count: 1}],
         text: "Behind the sealed door, which opens for a mind that follows its lines all the way, a vault of those who built the stair: empty shelves, and on the floor, "
             + "where it fell, one last thing they left behind",
         rewards: {money: 12000}},
    ]);
    add_site("Glass shore", [
        {id: "glass shore old boats", name: "The old boats", kind: "lore", effort: 300,
         text: "On the shingle, a row of boats of white eel skin, rotted through, and the bones of the ferrymen who rowed them, all of them facing out to sea. The ferryman says "
             + "they were waiting for the deep to go still"},
        {id: "glass shore singing vein", name: "The singing vein", kind: "resource", effort: 600, target: "singing crystal",
         conditions: {skills: {Mining: 35}}, conditions_text: "a miner's ear for the rock (Mining 35)",
         text: "Where the crystal walls meet the shingle, a vein of deepcrystal that hums when the deep stirs. What grows in it then sings"},
        {id: "glass shore message", name: "A message in a jar", kind: "item", effort: 800,
         target: [{item: "Deepcrystal", count: 3}, {item: "Angler's lantern", count: 1}],
         text: "Washed up on the shingle, a jar sealed with wax, and in it a letter from someone on the other side of the underground sea, which has no other side",
         rewards: {money: 5000}},
        {id: "glass shore far shore", name: "The far shore", kind: "item", effort: 1600, deep: true,
         conditions: {skills: {"Strength of mind": 40}}, conditions_text: "a mind that can row out past where the lanterns stop (Strength of mind 40)",
         target: [{item: "Radiant sapphire", count: 1}, {item: "Choir's echo", count: 1}],
         text: "Rowed out past the last light, a shore that the ferryman swears isn't there: black sand, a ring of standing stones, and in the middle, the sender of the letter, "
             + "long dead, still holding the pen",
         rewards: {money: 14000}},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the crystal cutter's commissions: what his wheel needs
        id: "crystal cutter",
        name: "board crystal cutter",
        location_id: "Glimmerhold",
        npc_id: "crystalCutter",
        region: "Underdeep",
        refresh: "commission",
        conditions: {skills: {Crafting: 20}},
        gifts: [{items: [{item: "Lucid draught", count: 2}]}, {items: [{item: "Cut deepcrystal", count: 2}]}, {items: [{item: "Radiant sapphire", count: 1}]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Underdeep": 5}, ...data, board: "crystal cutter", kind: "deliver"});
    commission({id: "cutter deepcrystal", target: {item: "Deepcrystal"}, count: [5, 10], conditions: {skills: {Crafting: 20}}});
    commission({id: "cutter glass shells", target: {item: "Glass shell"}, count: [3, 6], conditions: {skills: {Crafting: 25}}});
    commission({id: "cutter prism shards", target: {item: "Prism shard"}, count: [2, 4], conditions: {skills: {Crafting: 30}}});
    commission({id: "cutter singing crystal", target: {item: "Singing crystal"}, count: [1, 2], conditions: {skills: {Crafting: 35}}});

    //the Adventurers' guild posts the deep's bounties by the great lantern
    add_board(new ContractBoard({
        id: "Adventurers' guild (Underdeep)",
        name: "board guild underdeep",
        location_id: "Glimmerhold",
        guild_id: "Adventurer",
        region: "Underdeep",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Underdeep": 5}, ...data, board: "Adventurers' guild (Underdeep)"});
    guild({id: "guild deep fungi", rank: 4, kind: "kill", target: {enemies: ["Glowcap crawler", "Spore shambler"]}, count: [8, 15], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild deep stalkers", rank: 4, kind: "kill", target: {enemies: ["Cave stalker"]}, count: [6, 12], per_unit: {money: 900, guild_xp: 240}});
    guild({id: "guild deep shore", rank: 5, kind: "kill", target: {enemies: ["Cave eel", "Glasshell crab"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild deep galleries", rank: 5, kind: "kill", target: {enemies: ["Prism stalker", "Crystal golem"]}, count: [6, 12], per_unit: {money: 1700, guild_xp: 440}});
    guild({id: "guild deep survey", rank: 5, kind: "survey", target: {region: "Underdeep"}, count: [2, 4], per_unit: {money: 1100, guild_xp: 130}});
    guild({id: "guild bounty lantern angler", rank: 5, kind: "kill", target: {enemies: ["Lantern angler"]}, count: [3, 5], per_unit: {money: 3200, guild_xp: 800}, weight: 0.3});
    guild({id: "guild deep fault", rank: 6, kind: "kill", target: {enemies: ["Many-eyed crawler", "Whisperer in the rock"]}, count: [5, 10], per_unit: {money: 6500, guild_xp: 3200}});
    guild({id: "guild deep stair", rank: 6, kind: "kill", target: {enemies: ["Abyssal sentinel", "Hollow choir"]}, count: [4, 8], per_unit: {money: 8000, guild_xp: 4000}});
    guild({id: "guild bounty abyssal maw", rank: 6, kind: "kill", target: {enemies: ["Abyssal maw"]}, count: [2, 4], per_unit: {money: 12000, guild_xp: 6000}, weight: 0.3});
}

function recipes({recipes, ItemRecipe}) {
    recipes.crafting.items["Cut deepcrystal"] = new ItemRecipe({
        //the crystal cutter teaches it ("crystals")
        name: "Cut deepcrystal",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Deepcrystal", count: 3}],
        result: {result_id: "Cut deepcrystal", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Crafting",
    });
    recipes.crafting.items["Deepcrystal pendant"] = new ItemRecipe({
        //the crystal cutter teaches it ("pendant")
        name: "Deepcrystal pendant",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Cut deepcrystal", count: 2}, {material_id: "Singing crystal", count: 1}, {material_id: "Silver ingot", count: 1}],
        result: {result_id: "Deepcrystal pendant", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [40, 50],
        recipe_skill: "Crafting",
    });
    recipes.alchemy.items["Lucid draught"] = new ItemRecipe({
        //the mind-keeper teaches it ("draught")
        name: "Lucid draught",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Glowcap", count: 3}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Lucid draught", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [30, 40],
        recipe_skill: "Alchemy",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the lantern-warden lends out the hold's crystal miners and the gatherers of the fungal forest; natives of the region, faster there and heedless of its hazards
    worker_names["Underdeep"] = {
        names: ["Ambra", "Brannoc", "Corra", "Delve", "Eryn", "Fosk", "Garnet", "Halun", "Inka", "Jet", "Krell", "Lume"],
        family_names: ["Deepvein", "Lanternson", "Stonehollow", "Shaftwick", "Gloomby", "Cavell"],
    };
    worker_halls["Glimmerhold hands"] = new WorkerHall({
        id: "Glimmerhold hands",
        npc: "lanternWarden",
        location: "Glimmerhold",
        region: "Underdeep",
        grades: {from: "A", to: "S"},
        skills: ["Herbalism", "Mining"],
        natives: true,
        reputation_region: "Underdeep",
    });
}

export default {
    id: "Underdeep",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, contracts, recipes,
    worker_halls: add_worker_halls,
};
