"use strict";

/*
    the Cinder reaches (docs/world.md, W12): a volcanic land two days beyond Starfall crater, where the smiths of the Ember forge work at the
    foot of a caldera that is never quite asleep, classes A to S

    the way: two days of ash and heat from Starfall crater, shown by the Crater floor's second clear (or, in a later life, remembered: "follow the
    ash road", memory "The Slag king"), for a hero with Heat resistance config.cinder_road_heat_resistance, or whose soul has grown to class
    config.cinder_road_soul_class (a later life finds the road easy)

    the twists:
    - ashfall (weather.js, is_ashfall()): ash falls on the reaches two days out of five (the climate's ashfalls), and all day long while the
      mountain erupts (its ash_events); the location type "ashfall" (the Ashfall plain, the Obsidian fields, the Caldera rim) chokes a hero who
      breathes it, unless an ash ward keeps it out (the stat ash_ward: the ashcloth mantle, the clearlung salve, the Slag crown); the ashwings come
      down with it, and the cinder wraiths walk in it
    - heat: the Caldera rim is scorching by day, and the Lava tubes are scorching of the third stage, which Heat resistance alone can't lift (its
      scaling level is 50, the skill stops at 40): heat tolerance (the Emberskin spell, the emberglass charm, the Slag crown, the desert's cooling
      draught) puts it off
    - the eruptions (world events, 18/07 and 02/09): ash all day, the Lava tubes closed, and the fireroot of the Cinder flats burnt; in July, a
      hero who lines the lava channel with obsidian ("line the lava channel", at the Ember forge) turns the flow away from the flats, or they burn
      ("The burnt flats", five days: the flats are closed)
    - the Ember forge: the second tier 7 forge and smelting station (after the Timeless forge), which the forgemaster lends at reputation 300, or
      to a smith with Forging 45

    zones: the Ashfall plain (A), the Obsidian fields (A+), the Lava tubes (S−), the Caldera rim (S), and the guardian, the Slag king (S+), after
    3 clears of the rim, for adventurers of rank A

    the creatures are in data/bestiary/cinder_reaches.js; the texts are in the "cinder_reaches" section of locales/english.js
*/

const region = {
    id: "Cinder reaches",
    name: "region cinder reaches name",
    description: "region cinder reaches desc",
    classes: {from: "A", to: "S"},
    hub: "Ember forge",
    first_visit_souls: true,
    climate: {
        //hot and dry, with wide days and nights; no rain, but ash two days out of five, and all day long while the mountain erupts
        temperature: 10,
        season_scale: 0.5,
        day_scale: 1.5,
        dry: true,
        ashfalls: {cycle: 5, days: [1, 3], hours: {from: 9, to: 17}},
        ash_events: ["The summer eruption", "The autumn eruption"],
    },
    charted_memory: "Charted cinder reaches",
    charted_achievement: "Ashwalker",
    achievements: ["Ashwalker", "Slag-breaker", "Forge-friend"],
};

const reputation_tiers = {
    "Cinder reaches": [
        {
            message: "The smiths of the Ember forge nod to you at the anvils now. The ash-warden leaves three of her salves at the bunkhouse for you",
            rewards: {items: [{item: "Clearlung salve", count: 3}]},
        },
        {
            message: "The forgemaster says you've stood enough ash to be trusted with fire: you may use the Ember forge",
        },
        {
            message: "The forgemaster gives you a ruby the old smiths of the caldera set in their king's crown, which the lava gave back",
            rewards: {items: [{item: "Radiant ruby", count: 1}]},
        },
        {
            message: "The smiths strike their anvils all together as you pass, which they do only for one of their own",
            rewards: {achievements: ["Forge-friend"]},
        },
    ],
};

const market_neighbours = {
    "Cinder reaches": ["Town"],
};

const market_demand = {
    //the reaches have glass and fire, and want water and all that grows
    "Cinder reaches": [
        {tags: ["cinder goods"], multiplier: 0.8},
        {tags: ["food"], multiplier: 1.3},
    ],
    "Town": [{tags: ["cinder goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted cinder reaches"] = new Memory({
        name: "memory charted cinder reaches name",
        description: "memory charted cinder reaches desc",
    });
    memories["The Slag king"] = new Memory({
        //from beating the guardian; in a later life, the forgemaster opens the way to the rim at once ("slag remember")
        name: "memory slag king name",
        description: "memory slag king desc",
    });
    memories["The summer eruption"] = new Memory({
        name: "memory summer eruption name",
        description: "memory summer eruption desc",
    });
    memories["The burnt flats"] = new Memory({
        name: "memory burnt flats name",
        description: "memory burnt flats desc",
    });
    memories["The autumn eruption"] = new Memory({
        name: "memory autumn eruption name",
        description: "memory autumn eruption desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Ashwalker"] = new Achievement({
        //every secret of the Cinder reaches charted
        name: "achievement ashwalker name",
        description: "achievement ashwalker desc",
        title: "achievement ashwalker title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Slag-breaker"] = new Achievement({
        //the region's guardian
        name: "achievement slag-breaker name",
        description: "achievement slag-breaker desc",
        title: "achievement slag-breaker title",
        bonuses: {
            xp_multipliers: {
                "Heat resistance": 1.15,
            }
        }
    });
    achievements["Forge-friend"] = new Achievement({
        //Cinder reaches reputation 1000
        name: "achievement forge-friend name",
        description: "achievement forge-friend desc",
        title: "achievement forge-friend title",
        bonuses: {
            xp_multipliers: {
                Forging: 1.1,
                Smelting: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, UsableItem, Artifact, Amulet, Cape, Book, BookData, book_stats}) {
    item_templates["Fireroot"] = new OtherItem({
        //picked on the Cinder flats (burnt during the eruptions); the clearlung salve's herb, and the emberglass's flux
        name: "Fireroot",
        description: "A black root that grows under the ash and drinks the heat of the ground. Broken, it's red inside, and smells of smoke and pepper",
        value: 160,
        tags: {"cinder goods": true},
    });
    item_templates["Obsidian"] = new OtherItem({
        //mined on the Cinder flats once the Obsidian fields are cleared twice; the emberglass's glass, and the lava channel's lining
        name: "Obsidian",
        description: "A lump of black volcanic glass, glossy and heavy, with edges sharper than any blade a smith can make",
        value: 320,
        tags: {"cinder goods": true},
    });
    item_templates["Emberglass"] = new OtherItem({
        //the forgemaster teaches it ("emberglass"): obsidian melted with fireroot, at a smelting station
        name: "Emberglass",
        description: "Obsidian melted with fireroot in the heat of the Ember forge, until a red glow is caught in the black glass and stays there. It's warm to the touch, always",
        value: 1300,
        tags: {"cinder goods": true},
    });
    item_templates["Fire opal"] = new OtherItem({
        //from the glass vent of the Cinder flats (exploration), and the old caldera road
        name: "Fire opal",
        description: "An opal with a fire inside it that moves when you turn it, red and orange and gold, grown in the heat of a vent of the flats",
        value: 1600,
        tags: {"cinder goods": true},
    });
    //loot
    item_templates["Ash hound pelt"] = new OtherItem({
        name: "Ash hound pelt",
        description: "The grey pelt of an ash hound, coarse and warm, that sheds ash instead of hair. The smiths line their gloves with it",
        value: 420,
        tags: {"cinder goods": true},
    });
    item_templates["Cinder carapace"] = new OtherItem({
        name: "Cinder carapace",
        description: "A plate of a cinder beetle's shell, black and rough like burnt bread, and still warm long after the beetle is cold",
        value: 460,
    });
    item_templates["Ashwing feather"] = new OtherItem({
        name: "Ashwing feather",
        description: "A long black feather of an ashwing, that leaves a smudge of ash on anything it touches",
        value: 500,
    });
    item_templates["Obsidian fang"] = new OtherItem({
        name: "Obsidian fang",
        description: "A fang of black glass broken off an obsidian adder, sharp enough to shave with. There's still venom in the groove of it",
        value: 600,
        tags: {"cinder goods": true},
    });
    item_templates["Golem heartstone"] = new OtherItem({
        name: "Golem heartstone",
        description: "The heart of an obsidian golem: a lump of red glass carved with the marks of the old smiths, which glows faintly when it's near a forge",
        value: 900,
        tags: {"cinder goods": true},
    });
    item_templates["Magma worm scale"] = new OtherItem({
        name: "Magma worm scale",
        description: "A scale of a magma worm, black on the outside and red on the inside, that doesn't melt in a forge's fire",
        value: 1300,
    });
    item_templates["Salamander skin"] = new OtherItem({
        name: "Salamander skin",
        description: "The red skin of a lava salamander, as tough as boiled leather and as hot as a stove for days after the salamander is dead",
        value: 1300,
    });
    item_templates["Caldera drake scale"] = new OtherItem({
        name: "Caldera drake scale",
        description: "A scale of a caldera drake as big as a hand, black with a seam of red through it, like cooling lava",
        value: 1500,
    });
    item_templates["Wraith ember"] = new OtherItem({
        name: "Wraith ember",
        description: "The red glow that was a cinder wraith's heart, caught in a jar of clay. It still burns, with nothing to burn",
        value: 1500,
    });
    item_templates["Molten core"] = new OtherItem({
        name: "Molten core",
        description: "The heart of a molten colossus: a ball of rock that's still liquid inside a skin of black glass, and will be for a hundred years",
        value: 1900,
        tags: {"cinder goods": true},
    });
    //the ash-warden's salve, and the gear that keeps the ash out or the heat off
    item_templates["Clearlung salve"] = new UsableItem({
        name: "Clearlung salve",
        description: "A grey salve of fireroot and fat that you rub under your nose and on your eyelids, as the ash-wardens do. For an hour, the ash doesn't get in",
        value: 700,
        effects: [{effect: "Clear lungs", duration: 60}],
    });
    item_templates["Ashcloth mantle"] = new Cape({
        affix_themes: {"of the ashen veil": 4, "of the oasis": 2}, //what its hide makes likelier (docs/affixes.md)
        //sold by the obsidian trader: the cloth the smiths wear on the plain, woven with ash hound wool
        name: "Ashcloth mantle",
        description: "A long grey mantle with a hood and a veil, of a cloth woven from ash hound wool that the ash doesn't go through. The smiths wear them out on the plain",
        value: 3200,
        item_tier: 6,
        base_defense: 8,
        base_stats: {
            ash_ward: {
                flat: 1,
            },
            heat_tolerance: {
                flat: 4,
            },
        }
    });
    item_templates["Emberglass charm"] = new Amulet({
        //the forgemaster teaches it ("charm")
        name: "Emberglass charm",
        value: 4600,
        item_tier: 7,
        description: "A drop of emberglass around a fire opal, on a chain of silver. While you wear it, the heat of the world is a little further away, and your arm a little stronger",
        stats: {
            heat_tolerance: {
                flat: 6,
            },
            strength: {
                multiplier: 1.05,
            },
        }
    });
    //the guardian's trophy and the forge's ledger
    item_templates["Slag crown"] = new Artifact({
        name: "Slag crown",
        description: "The crown of the last king of the caldera, a ring of black slag with rubies in it, that came out of the lava with him. It's always warm, and the ash and the heat "
                   + "keep away from whoever wears it",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            heat_tolerance: {
                flat: 8,
            },
            ash_ward: {
                flat: 1,
            },
            strength: {
                multiplier: 1.08,
            },
            max_health: {
                multiplier: 1.05,
            },
        }
    });
    item_templates["Ledger of the Ember forge"] = new Book({
        //found by the Slag king; read, it teaches the old smiths' fire (book_stats below)
        name: "Ledger of the Ember forge",
        description: "A ledger bound in iron, kept by the smiths of the caldera before the lava took their town: what was forged, with what, at what heat, for three hundred years",
        value: 60000,
        additional_description: "Forging xp is 20% higher and Smelting xp 15% higher, and your heat tolerance is 2 degrees higher",
    });
    book_stats["Ledger of the Ember forge"] = new BookData({
        required_time: 1440,
        literacy_xp_rate: 8,
        bonuses: {
            xp_multipliers: {
                Forging: 1.2,
                Smelting: 1.15,
            },
            stats: {
                heat_tolerance: {flat: 2},
            },
        },
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Clear lungs"] = new ActiveEffect({
        //the clearlung salve: the stat ash_ward, so an ashfall place doesn't choke the hero
        name: "Clear lungs",
        description: "The ash doesn't get into your lungs or your eyes",
        effects: {
            stats: {
                ash_ward: {flat: 1},
            }
        },
        group_tags: {ash_ward: 1},
        tags: {"buff": true},
    });
    effect_templates["Emberskin"] = new ActiveEffect({
        //the spell (Elementalism): heat tolerance, which puts off the scorching places, the lava tubes included
        name: "Emberskin",
        description: "Your skin drinks the heat like a smith's hands do",
        effects: {
            stats: {
                heat_tolerance: {flat: 10},
            }
        },
        group_tags: {emberskin: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Choking ash"] = new ActiveEffect({
        //the ashwing's
        name: "Choking ash",
        effects: {
            stats: {
                stamina_efficiency: {multiplier: 0.8},
                intuition: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {choking_ash: 1},
    });
    effect_templates["Glass venom"] = new ActiveEffect({
        //the obsidian adder's fangs
        name: "Glass venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -25},
                agility: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {glass_venom: 1},
    });
    effect_templates["Cinder burns"] = new ActiveEffect({
        //the salamanders' and the colossi's
        name: "Cinder burns",
        effects: {
            stats: {
                health_loss_flat: {flat: -30},
            }
        },
        tags: {"debuff": true},
        group_tags: {cinder_burns: 1},
    });
    effect_templates["Molten slag"] = new ActiveEffect({
        //the Slag king's hammer
        name: "Molten slag",
        effects: {
            stats: {
                health_loss_flat: {flat: -45},
                attack_speed: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {molten_slag: 1},
    });
}

function spells({spells, Spell}) {
    spells["Emberskin"] = new Spell({
        //the fire-speaker teaches it to an awakened hero with Elementalism 25; keep it up in the Lava tubes
        name: "spell emberskin name",
        description: "spell emberskin desc",
        school: "Elementalism",
        utility: true,
        mana_cost: 20,
        effect: {id: "Emberskin", duration: 30},
        xp: 6,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["forgemaster"] = new DialogueComponent({
        //the master of the Ember forge: the enclave, the eruptions, emberglass, the forge itself and the Slag king
        name: "forgemaster",
        description: "forgemaster description",
        textlines: {
            "hello": new Textline({
                name: "forgemaster hello",
                text: "forgemaster hello answ",
                rewards: {
                    textlines: [{dialogue: "forgemaster", lines: ["enclave", "eruptions", "emberglass"]}],
                },
                locks_lines: ["hello"],
            }),
            "enclave": new Textline({
                name: "forgemaster enclave",
                text: "forgemaster enclave answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["enclave"],
            }),
            "eruptions": new Textline({
                name: "forgemaster eruptions",
                text: "forgemaster eruptions answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["eruptions"],
            }),
            "emberglass": new Textline({
                //for a smelter who can melt it
                name: "forgemaster emberglass",
                text: "forgemaster emberglass answ",
                is_unlocked: false,
                display_conditions: {skills: {Smelting: 35}},
                rewards: {
                    recipes: [{category: "smelting", subcategory: "items", recipe_id: "Emberglass"}],
                    textlines: [{dialogue: "forgemaster", lines: ["charm"]}],
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["emberglass"],
            }),
            "charm": new Textline({
                //for a crafter who can make it
                name: "forgemaster charm",
                text: "forgemaster charm answ",
                is_unlocked: false,
                display_conditions: {skills: {Crafting: 38}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Emberglass charm"}],
                },
                locks_lines: ["charm"],
            }),
            "anvil": new Textline({
                //once the reaches trust the hero (reputation 300)
                name: "forgemaster anvil",
                text: "forgemaster anvil answ",
                display_conditions: {reputation: {"Cinder reaches": 300}},
                rewards: {
                    crafting: ["Ember forge"],
                },
                locks_lines: ["anvil", "anvil smith"],
            }),
            "anvil smith": new Textline({
                //or a smith good enough to be trusted with it at once (Forging 45)
                name: "forgemaster anvil smith",
                text: "forgemaster anvil smith answ",
                display_conditions: {skills: {Forging: 45}},
                rewards: {
                    crafting: ["Ember forge"],
                },
                locks_lines: ["anvil", "anvil smith"],
            }),
            "king": new Textline({
                //3 clears of the Caldera rim
                name: "forgemaster king",
                text: "forgemaster king answ",
                is_unlocked: false,
                locks_lines: ["king", "slag remember"],
            }),
            "slag remember": new Textline({
                //a later life (memory "The Slag king"): the forgemaster opens the way to the rim at once
                name: "forgemaster slag remember",
                text: "forgemaster slag remember answ",
                display_conditions: {regression: {memories: {all: ["The Slag king"]}}},
                rewards: {
                    locations: [{location: "Obsidian fields"}, {location: "Lava tubes"}, {location: "Caldera rim"}, {location: "Fight the Slag king"}],
                },
                locks_lines: ["slag remember", "king"],
            }),
        },
    });

    dialogues["obsidian trader"] = new DialogueComponent({
        name: "obsidian trader",
        description: "obsidian trader description",
        textlines: {
            "hello": new Textline({
                name: "obsidian trader hello",
                text: "obsidian trader hello answ",
                rewards: {
                    textlines: [{dialogue: "obsidian trader", lines: ["glass"]}],
                },
                locks_lines: ["hello"],
            }),
            "glass": new Textline({
                name: "obsidian trader glass",
                text: "obsidian trader glass answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["glass"],
            }),
        },
    });

    dialogues["ash-warden"] = new DialogueComponent({
        //the ash, the salve, and the lava channel when the mountain erupts
        name: "ash-warden",
        description: "ash-warden description",
        textlines: {
            "hello": new Textline({
                name: "ash-warden hello",
                text: "ash-warden hello answ",
                rewards: {
                    textlines: [{dialogue: "ash-warden", lines: ["ash", "salve"]}],
                },
                locks_lines: ["hello"],
            }),
            "ash": new Textline({
                name: "ash-warden ash",
                text: "ash-warden ash answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Breathing: 600},
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["ash"],
            }),
            "salve": new Textline({
                name: "ash-warden salve",
                text: "ash-warden salve answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Clearlung salve"}],
                },
                locks_lines: ["salve"],
            }),
            "channel": new Textline({
                //while the mountain erupts in July: what the lava channel needs
                name: "ash-warden channel",
                text: "ash-warden channel answ",
                display_conditions: {world_events: {active: "The summer eruption"}},
                locks_lines: ["channel"],
            }),
        },
    });

    dialogues["fire-speaker"] = new DialogueComponent({
        //an old elementalist who came to the caldera to listen to the fire: Emberskin
        name: "fire-speaker",
        description: "fire-speaker description",
        textlines: {
            "hello": new Textline({
                name: "fire-speaker hello",
                text: "fire-speaker hello answ",
                rewards: {
                    textlines: [{dialogue: "fire-speaker", lines: ["fire"]}],
                },
                locks_lines: ["hello"],
            }),
            "fire": new Textline({
                name: "fire-speaker fire",
                text: "fire-speaker fire answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {"Heat resistance": 600},
                    reputation: {"Cinder reaches": 20},
                },
                locks_lines: ["fire"],
            }),
            "emberskin": new Textline({
                //an awakened hero who has some Elementalism (docs/world.md: the reaches teach the later fire spells)
                name: "fire-speaker emberskin",
                text: "fire-speaker emberskin answ",
                display_conditions: {magic: {awakened: true, lacks_spells: ["Emberskin"]}, skills: {Elementalism: 25}},
                rewards: {
                    spells: ["Emberskin"],
                },
                locks_lines: ["emberskin"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Obsidian trader"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Fireroot", count: [5, 12]}),
                new TradeItem({item_name: "Obsidian", count: [3, 8]}),
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Clearlung salve", count: [1, 3], chance: 0.7}),
                new TradeItem({item_name: "Ashcloth mantle", count: [1], chance: 0.5}),
                new TradeItem({item_name: "Emberglass", count: [1, 2], chance: 0.4}),
                new TradeItem({item_name: "Fire opal", count: [1], chance: 0.2}),
                new TradeItem({item_name: "Emberglass charm", count: [1], chance: 0.15}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["obsidian trader"] = new TraderComponent({
        inventory_template: "Obsidian trader",
        is_unlocked: true,
        trade_text: "Look at the obsidian trader's wares",
        profit_margin: 1.5,
    });
}

const npcs = [
    {id: "forgemaster", name: "forgemaster", dialogue: "forgemaster"},
    {id: "obsidianTrader", name: "obsidian trader", dialogue: "obsidian trader", trader: "obsidian trader"},
    {id: "ashWarden", name: "ash-warden", dialogue: "ash-warden"},
    {id: "fireSpeaker", name: "fire-speaker", dialogue: "fire-speaker"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationCrafting, LocationGatheringActivity, GameAction, config}) {
    const eruptions = ["The summer eruption", "The autumn eruption"];

    locations["Ember forge"] = new SafeLocation({
        connected_locations: [{location: locations["Starfall crater"], custom_text: "Take the long road back to [Starfall crater]", travel_time: 2880}],
        description: "A town of smiths at the foot of a caldera that smokes day and night: stone forges with chimneys like towers, a hall of anvils that never goes quiet, and "
                   + "everywhere the glow of fire through the ash. Above it all, the mountain, and the red light at its top",
        name: "Ember forge",
        region: "Cinder reaches",
        market_region: "Cinder reaches",
        is_unlocked: false,
        npcs: ["forgemaster", "obsidianTrader", "ashWarden", "fireSpeaker"],
        housing: new LocationHousing({
            //the smiths' bunkhouse: a bed, by the night
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text smiths bunkhouse",
            rent: {price: 800, nights: 3},
        }),
        crafting: new LocationCrafting({
            //the Ember forge itself (docs/world.md, W12): the second tier 7 forge and smelting station, lent at reputation 300 or to a smith of
            //Forging 45 (the forgemaster's "anvil" lines)
            is_unlocked: false,
            use_text: "craft ember forge",
            tiers: {
                forging: 7,
                smelting: 7,
                crafting: 5,
            },
        }),
        getBackgroundNoises: function() {
            return ["*Hammers ring on a dozen anvils at once*", "*A forge's bellows breathe out with a roar*", "*Ash patters on the roofs like dry rain*",
                    "*Far up the mountain, something rumbles*"];
        },
    });
    //the road from Starfall crater: two days of ash and heat, for a hero who can bear the heat, or whose soul has grown strong
    locations["Starfall crater"].connected_locations.push({location: locations["Ember forge"], custom_text: "Take the road through the ash to the [Ember forge]",
        travel_time: 2880, azimuth: 60,
        start_conditions: {skills: {"Heat resistance": config.cinder_road_heat_resistance}},
        alternative_conditions: [{regression: {soul_class: {at_least: config.cinder_road_soul_class}}}],
        conditions_text: `two days of ash and heat (Heat resistance ${config.cinder_road_heat_resistance}, or a soul of class ${config.cinder_road_soul_class})`});
    //the Crater floor's second clear shows the road (the forge town is unlocked; the heat or the soul still guard the way)
    locations["Crater floor"].rewards_with_clear_requirement.push({
        required_clear_count: 2,
        locations: [{location: "Ember forge"}],
        rumours: ["Cinder reaches"],
        messages: ["From the rim of the crater floor, far to the east, you see a column of smoke that never moves, and a road of grey ash leading to it. The scarab hunters say there are smiths at the end of it"],
    });
    locations["Starfall crater"].actions = {
        ...(locations["Starfall crater"].actions || {}),
        //a later life (memory "The Slag king"): the hero knows where the ash road leaves the crater, and needs no clears of the crater floor to find it
        "follow the ash road": new GameAction({
            action_id: "follow the ash road",
            starting_text: "Look for the road of ash to the east",
            description: "You remember a road of grey ash leaving the crater to the east, towards a column of smoke, and a forge town at the foot of a mountain on fire",
            action_text: "Searching the crater's eastern rim for the road",
            success_text: "There it is, under the dust of the crater: a road of grey ash going east, and at the end of it, very far away, the smoke of the Ember forge",
            display_conditions: {
                regression: {memories: {all: ["The Slag king"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 60,
            success_chances: [1],
            rewards: {
                locations: [{location: "Ember forge"}],
            },
        }),
    };

    locations["Cinder flats"] = new SafeLocation({
        connected_locations: [{location: locations["Ember forge"], custom_text: "Walk back up to the [Ember forge]", travel_time: 60}],
        description: "A wide flat of black sand and cracked rock below the forge town, where fireroot grows under the ash and black glass glints between the stones. Past it, "
                   + "the grey of the Ashfall plain, and the black shine of the Obsidian fields",
        name: "Cinder flats",
        region: "Cinder reaches",
        is_unlocked: true,
        //closed for five days after a summer eruption nobody channelled (world event "The burnt flats")
        start_conditions: {world_events: {inactive: "The burnt flats"}},
        getBackgroundNoises: function() {
            return ["*The wind blows ash across the sand in long grey ribbons*", "*A crack in the rock hisses out a breath of steam*", "*Glass crunches under your boots*"];
        },
    });
    locations["Ember forge"].connected_locations.push({location: locations["Cinder flats"], custom_text: "Go down to the [Cinder flats]", travel_time: 60, azimuth: 200});
    locations["Cinder flats"].activities = {
        "fireroot": new LocationGatheringActivity({
            //burnt while the mountain erupts
            activity_name: "herbalism",
            starting_text: "Dig fireroot out of the ash",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            display_conditions: {world_events: {inactive: eruptions}},
            gained_resources: {
                resources: [{name: "Fireroot", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.8]}],
                time_period: [90, 30],
                skill_required: [30, 44],
            },
            require_tool: false,
        }),
        "obsidian": new LocationGatheringActivity({
            //once the Obsidian fields are cleared twice
            activity_name: "mining",
            starting_text: "Break obsidian out of the flats",
            skill_xp_per_tick: 6,
            is_unlocked: false,
            gained_resources: {
                resources: [{name: "Obsidian", ammount: [[1, 1], [1, 2]], chance: [0.3, 0.7]}],
                time_period: [120, 40],
                skill_required: [32, 46],
            },
            require_tool: true,
        }),
        "glass vent": new LocationGatheringActivity({
            //found by exploring the flats ("The glass vent")
            activity_name: "mining",
            starting_text: "Mine the glass vent",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Obsidian", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.7]},
                    {name: "Fire opal", chance: [0.04, 0.12]},
                ],
                time_period: [120, 40],
                skill_required: [38, 52],
            },
            require_tool: true,
        }),
    };

    locations["Ashfall plain"] = new CombatZone({
        description: "A grey plain under a grey sky, where the ash lies knee-deep and drifts like snow, and grey hounds run through it in packs",
        enemies_list: [
            {enemy: "Ash hound", weight: 2},
            {enemy: "Cinder beetle", weight: 1.5},
            {enemy: "Ashwing", weight: 1},
            //the ashwings come down with the ash
            {enemy: "Ashwing", weight: 2, conditions: {weather: {ashfall: true}}},
        ],
        types: [{type: "ashfall", stage: 1, xp_gain: 5}, {type: "open", stage: 1}],
        enemy_count: 30,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Ashfall plain",
        leave_text: "Walk back to the flats",
        parent_location: locations["Cinder flats"],
        first_reward: {
            xp: 20000,
            reputation: {"Cinder reaches": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Obsidian fields"}],
            },
        ],
    });
    locations["Cinder flats"].connected_locations.push({location: locations["Ashfall plain"], custom_text: "Wade out into the [Ashfall plain]", travel_time: 30, azimuth: 250});

    locations["Obsidian fields"] = new CombatZone({
        description: "Fields of black volcanic glass that broke as it cooled, a maze of shards as tall as a man and sharp as knives, where giants of glass still walk their rounds",
        enemies_list: [
            {enemy: "Obsidian adder", weight: 2},
            {enemy: "Obsidian golem", weight: 1.5},
            {enemy: "Cinder beetle", weight: 0.5},
        ],
        types: [{type: "ashfall", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Obsidian fields",
        leave_text: "Pick your way back to the flats",
        parent_location: locations["Cinder flats"],
        first_reward: {
            xp: 24000,
            reputation: {"Cinder reaches": 30},
        },
        repeatable_reward: {
            xp: 12000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                activities: [{location: "Cinder flats", activity: "obsidian"}],
                messages: ["With the golems broken, the smiths come down to the flats again with their picks: there's obsidian to break out of the ground, and they show you where"],
            },
            {
                required_clear_count: 3,
                locations: [{location: "Lava tubes"}],
            },
        ],
        unlock_text: "Past the plain, the ash gives way to black glass, and something tall and glassy walks among the shards",
    });
    locations["Cinder flats"].connected_locations.push({location: locations["Obsidian fields"], custom_text: "Walk out to the [Obsidian fields]", travel_time: 60, azimuth: 300});

    locations["Lava tubes"] = new CombatZone({
        //closed while the mountain erupts: the tubes run full
        description: "Tunnels the lava dug through the mountain, where it still runs in a red river down the middle, and the air is so hot it shakes. No one goes in without a ward against heat",
        enemies_list: [
            {enemy: "Magma worm", weight: 2},
            {enemy: "Lava salamander", weight: 1.5},
        ],
        types: [{type: "scorching", stage: 3, xp_gain: 8}, {type: "dark", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Lava tubes",
        leave_text: "Climb back out into the air",
        parent_location: locations["Ember forge"],
        is_under_roof: true,
        is_temperature_static: true,
        static_temperature: 44,
        start_conditions: {world_events: {inactive: eruptions}},
        first_reward: {
            xp: 32000,
            reputation: {"Cinder reaches": 30},
        },
        repeatable_reward: {
            xp: 16000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Caldera rim"}],
            },
        ],
        unlock_text: "Beyond the fields, a mouth opens in the side of the mountain, and a red light shines out of it, and heat",
    });
    locations["Ember forge"].connected_locations.push({location: locations["Lava tubes"], custom_text: "Go into the [Lava tubes]", travel_time: 90, azimuth: 20});

    locations["Caldera rim"] = new CombatZone({
        description: "The rim of the caldera, a ridge of black rock above a lake of fire, with the ruins of the old smiths' town burnt along it and the smoke rising past you into the sky",
        enemies_list: [
            {enemy: "Caldera drake", weight: 2},
            {enemy: "Cinder wraith", weight: 1.5},
            {enemy: "Molten colossus", weight: 1},
            //the wraiths walk in the ash, and the salamanders come up with the lava when the mountain erupts
            {enemy: "Cinder wraith", weight: 1.5, conditions: {weather: {ashfall: true}}},
            //one entry per eruption: a list in "active" needs all of its events at once
            ...eruptions.map(event_id => ({enemy: "Lava salamander", weight: 2, conditions: {world_events: {active: event_id}}})),
        ],
        types: [{type: "scorching", stage: 2, xp_gain: 6}, {type: "ashfall", stage: 2, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Caldera rim",
        leave_text: "Climb back down the mountain",
        parent_location: locations["Ember forge"],
        temperature_modifier: 8,
        first_reward: {
            xp: 40000,
            reputation: {"Cinder reaches": 30},
        },
        repeatable_reward: {
            xp: 20000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Slag king"}],
                textlines: [{dialogue: "forgemaster", lines: ["king"]}],
                //the forgemaster's shortcut is for a later life: in this one, the hero found the way up alone
                locks: {textlines: {"forgemaster": ["slag remember"]}},
            },
        ],
        unlock_text: "From the end of the lava tubes, a path climbs out onto the rim of the caldera, where the old smiths' town burned",
    });
    locations["Ember forge"].connected_locations.push({location: locations["Caldera rim"], custom_text: "Climb up to the [Caldera rim]", travel_time: 120, azimuth: 0});

    locations["Fight the Slag king"] = new ChallengeZone({
        //the region's guardian (S+): one fight per loop, like the other guardians; for adventurers of rank A
        description: "On the highest point of the rim, above the forge he died for, a throne of black slag, and on it the last king of the caldera, who came back out of the lava",
        enemy_count: 1,
        types: [{type: "scorching", stage: 2, xp_gain: 8}, {type: "ashfall", stage: 2, xp_gain: 6}],
        enemies_list: ["The Slag king"],
        is_unlocked: false,
        name: "Fight the Slag king",
        leave_text: "Run back down the rim",
        parent_location: locations["Ember forge"],
        temperature_modifier: 8,
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 60000,
        },
        repeatable_reward: {
            items: ["Slag crown", "Ledger of the Ember forge"],
            achievements: ["Slag-breaker"],
            memories: ["The Slag king"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The forgemaster tells you who sits on the throne of slag at the top of the rim, and what he was",
    });
    locations["Ember forge"].connected_locations.push({location: locations["Fight the Slag king"], custom_text: "Climb to the throne of [the Slag king]", travel_time: 150});

    locations["Ember forge"].actions = {
        //the summer eruption (world event): ten obsidians and a miner's hand line the lava channel, and the flow goes past the flats
        "line the lava channel": new GameAction({
            action_id: "line the lava channel",
            starting_text: "Line the lava channel with obsidian",
            description: "The lava is coming down the mountain towards the Cinder flats, and the old channel that would turn it is cracked. Ten obsidians and someone who knows "
                       + "how to set stone would line it again",
            action_text: "Setting obsidian into the channel, with the lava coming",
            success_text: "You set the last of the obsidian as the lava reaches the channel. It hisses, and turns, and runs away past the flats into the old bed. Behind you, "
                        + "the smiths cheer",
            failure_texts: {
                unable_to_begin: ["You'd need ten obsidians to line the channel"],
                conditional_loss: ["The obsidian cracks as you set it: you'd need a miner's hand for this (Mining 30)"],
            },
            display_conditions: {
                world_events: {active: "The summer eruption"},
            },
            start_conditions: {
                items_by_id: {"Obsidian": {count: 10, remove_on_success: true}},
            },
            success_conditions: [{skills: {Mining: 30}}],
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 120,
            success_chances: [1],
            rewards: {
                flags: ["is_lava_channel_lined"],
            },
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The summer eruption"] = new WorldEvent({
        //three days: ash all day, the lava tubes closed, the fireroot burnt; a lined channel turns the lava from the flats, or they burn
        name: "world event summer eruption name",
        description: "world event summer eruption desc",
        notice_text: "world event summer eruption notice",
        witness_text: "world event summer eruption witness",
        start: {year: 999, month: 7, day: 18, hour: 6, minute: 0},
        duration: 4320,
        location_id: "Ember forge",
        memory: "The summer eruption",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Obsidian", count: 4}]},
        outcomes: [
            {
                id: "turned",
                name: "world event summer eruption outcome turned",
                text: "world event summer eruption outcome turned text",
                conditions: {flags: ["is_lava_channel_lined"]},
                rewards: {reputation: {"Cinder reaches": 100}, items: [{item: "Emberglass", count: 2}]},
            },
            {
                id: "burnt",
                name: "world event summer eruption outcome burnt",
                text: "world event summer eruption outcome burnt text",
            },
        ],
    });
    world_events["The burnt flats"] = new WorldEvent({
        //five days after a summer eruption nobody turned: the Cinder flats are under the lava, and closed
        name: "world event burnt flats name",
        description: "world event burnt flats desc",
        notice_text: "world event burnt flats notice",
        witness_text: "world event burnt flats witness",
        start: {year: 999, month: 7, day: 21, hour: 6, minute: 0},
        duration: 7200,
        location_id: "Ember forge",
        memory: "The burnt flats",
        noticed_from: "location",
        follows: {event: "The summer eruption", outcome: "burnt"},
        witness_rewards: {items: [{item: "Obsidian", count: 3}]},
    });
    world_events["The autumn eruption"] = new WorldEvent({
        //two days: ash all day, the lava tubes closed, the fireroot burnt, and the salamanders up on the rim
        name: "world event autumn eruption name",
        description: "world event autumn eruption desc",
        notice_text: "world event autumn eruption notice",
        witness_text: "world event autumn eruption witness",
        start: {year: 999, month: 9, day: 2, hour: 6, minute: 0},
        duration: 2880,
        location_id: "Ember forge",
        memory: "The autumn eruption",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Salamander skin", count: 1}]},
    });
}

function exploration({add_site}) {
    add_site("Ember forge", [
        {id: "ember forge first anvil", name: "The first anvil", kind: "lore", effort: 300,
         text: "In the oldest forge of the town, an anvil of black rock worn into a hollow by ten thousand blows, which the smiths say came down from the caldera with the "
             + "first of them, when the old town burned"},
        {id: "ember forge smiths cache", name: "A smith's cache", kind: "item", effort: 600,
         target: [{item: "Emberglass", count: 1}, {item: "Clearlung salve", count: 2}],
         text: "Under a loose stone of a forge nobody has used since the last eruption, a smith's cache wrapped in ashcloth",
         rewards: {money: 5000}},
        {id: "ember forge cooling hall", name: "The cooling hall", kind: "lore", effort: 900,
         conditions: {skills: {"Heat resistance": 25}}, conditions_text: "skin that can bear the heat of the deepest forge (Heat resistance 25)",
         text: "Behind the biggest forge, a hall cut into the mountain where the old smiths cooled their blades in a pool of oil. On the wall, the names of every blade, "
             + "and of every smith who died making one"},
        {id: "ember forge kings smithy", name: "The king's smithy", kind: "item", effort: 1500, deep: true,
         conditions: {skills: {"Heat resistance": 35, Forging: 50}}, conditions_text: "a smith who can bear the heat of the king's own forge (Heat resistance 35, Forging 50)",
         target: [{item: "Radiant ruby", count: 1}, {item: "Molten core", count: 1}],
         text: "At the back of the cooling hall, where the heat comes through the rock, a smithy that was the old king's: his anvil, his tongs, and on the floor, where he "
             + "dropped it running for the rim, one last thing he was making",
         rewards: {money: 14000}},
    ]);
    add_site("Cinder flats", [
        {id: "cinder flats buried caravan", name: "The buried caravan", kind: "lore", effort: 300,
         text: "Under the sand of the flats, the carts of a caravan that came too late, or left too late: wheels, bones, and a strongbox of glass beads, all of it melted into "
             + "one black lump"},
        {id: "cinder flats glass vent", name: "The glass vent", kind: "resource", effort: 600, target: "glass vent",
         conditions: {skills: {Mining: 40}}, conditions_text: "a miner's eye for where the glass runs (Mining 40)",
         text: "A crack in the flats that breathes out heat, and around it, the rock has turned to glass. In the glass, every so often, a fire opal"},
        {id: "cinder flats pilgrims pack", name: "A pilgrim's pack", kind: "item", effort: 800,
         target: [{item: "Clearlung salve", count: 2}, {item: "Fireroot", count: 4}],
         text: "Half-buried in the ash at the edge of the flats, a pack left by someone who came to see the mountain, and saw it",
         rewards: {money: 5500}},
        {id: "cinder flats old caldera road", name: "The old caldera road", kind: "item", effort: 1600, deep: true,
         conditions: {skills: {Breathing: 35}}, conditions_text: "lungs that can follow the old road through the thickest ash (Breathing 35)",
         target: [{item: "Radiant ruby", count: 1}, {item: "Fire opal", count: 2}],
         text: "Under the ash, the paved road the old smiths took up the mountain to their town, and along it, the offerings they left for the fire: still there, because nobody "
             + "else could breathe long enough to find them",
         rewards: {money: 15000}},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the forgemaster's commissions: what the forge needs
        id: "forgemaster",
        name: "board forgemaster",
        location_id: "Ember forge",
        npc_id: "forgemaster",
        region: "Cinder reaches",
        refresh: "commission",
        conditions: {skills: {Smelting: 30}},
        gifts: [{items: [{item: "Clearlung salve", count: 2}]}, {items: [{item: "Emberglass", count: 2}]}, {items: [{item: "Radiant ruby", count: 1}]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Cinder reaches": 5}, ...data, board: "forgemaster", kind: "deliver"});
    commission({id: "forgemaster obsidian", target: {item: "Obsidian"}, count: [5, 10], conditions: {skills: {Smelting: 30}}});
    commission({id: "forgemaster heartstones", target: {item: "Golem heartstone"}, count: [2, 4], conditions: {skills: {Smelting: 35}}});
    commission({id: "forgemaster emberglass", target: {item: "Emberglass"}, count: [2, 4], conditions: {skills: {Smelting: 40}}});
    commission({id: "forgemaster molten cores", target: {item: "Molten core"}, count: [1, 2], conditions: {skills: {Smelting: 45}}});

    //the Adventurers' guild posts the reaches' bounties in the hall of anvils
    add_board(new ContractBoard({
        id: "Adventurers' guild (Cinder reaches)",
        name: "board guild cinder reaches",
        location_id: "Ember forge",
        guild_id: "Adventurer",
        region: "Cinder reaches",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Cinder reaches": 5}, ...data, board: "Adventurers' guild (Cinder reaches)"});
    guild({id: "guild cinder plain", rank: 5, kind: "kill", target: {enemies: ["Ash hound", "Cinder beetle"]}, count: [8, 15], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild cinder ashwings", rank: 5, kind: "kill", target: {enemies: ["Ashwing"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild cinder fields", rank: 5, kind: "kill", target: {enemies: ["Obsidian adder", "Obsidian golem"]}, count: [6, 12], per_unit: {money: 1800, guild_xp: 460}});
    guild({id: "guild cinder survey", rank: 5, kind: "survey", target: {region: "Cinder reaches"}, count: [2, 4], per_unit: {money: 1200, guild_xp: 140}});
    guild({id: "guild bounty obsidian golem", rank: 5, kind: "kill", target: {enemies: ["Obsidian golem"]}, count: [3, 5], per_unit: {money: 3400, guild_xp: 850}, weight: 0.3});
    guild({id: "guild cinder tubes", rank: 6, kind: "kill", target: {enemies: ["Magma worm", "Lava salamander"]}, count: [5, 10], per_unit: {money: 6500, guild_xp: 3200}});
    guild({id: "guild cinder rim", rank: 6, kind: "kill", target: {enemies: ["Caldera drake", "Cinder wraith"]}, count: [4, 8], per_unit: {money: 8000, guild_xp: 4000}});
    guild({id: "guild bounty molten colossus", rank: 6, kind: "kill", target: {enemies: ["Molten colossus"]}, count: [2, 4], per_unit: {money: 12000, guild_xp: 6000}, weight: 0.3});
}

function recipes({recipes, ItemRecipe}) {
    recipes.smelting.items["Emberglass"] = new ItemRecipe({
        //the forgemaster teaches it ("emberglass")
        name: "Emberglass",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Obsidian", count: 4}, {material_id: "Fireroot", count: 1}, {material_type: "coal", count: 2}],
        result: {result_id: "Emberglass", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [40, 50],
        recipe_skill: "Smelting",
    });
    recipes.crafting.items["Emberglass charm"] = new ItemRecipe({
        //the forgemaster teaches it ("charm")
        name: "Emberglass charm",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Emberglass", count: 2}, {material_id: "Fire opal", count: 1}, {material_id: "Silver ingot", count: 1}],
        result: {result_id: "Emberglass charm", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [42, 52],
        recipe_skill: "Crafting",
    });
    recipes.alchemy.items["Clearlung salve"] = new ItemRecipe({
        //the ash-warden teaches it ("salve")
        name: "Clearlung salve",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Fireroot", count: 3}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Clearlung salve", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [32, 42],
        recipe_skill: "Alchemy",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the forgemaster's crews mine obsidian and gather what grows in the ash; natives of the region, faster there and heedless of its hazards
    worker_names["Cinder reaches"] = {
        names: ["Aske", "Brennan", "Calla", "Dax", "Emberly", "Flint", "Garra", "Hesta", "Isolt", "Jett", "Kerrin", "Lyra"],
        family_names: ["Ashwell", "Slagmoor", "Cinderby", "Smelt", "Charwood", "Bellows"],
    };
    worker_halls["Forge hands"] = new WorkerHall({
        id: "Forge hands",
        npc: "forgemaster",
        location: "Ember forge",
        region: "Cinder reaches",
        grades: {from: "A", to: "S"},
        skills: ["Herbalism", "Mining"],
        natives: true,
        reputation_region: "Cinder reaches",
    });
}

export default {
    id: "Cinder reaches",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, contracts, recipes,
    worker_halls: add_worker_halls,
};
