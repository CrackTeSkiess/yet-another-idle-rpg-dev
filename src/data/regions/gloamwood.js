"use strict";

/*
    The Gloamwood (docs/world.md, W10): a forest of endless dusk beyond the Motherwood, where the fey hold court, classes B to A

    the way: at night, wisps dance at the edge of the Primeval forest (its third clear shows them: the Thorn court becomes known, and a
    rumour of the region); a hero who follows them through the night, from 21:00 to 4:00, reaches the court in a day, if their mind holds
    against the wisps' glamours (Strength of mind config.gloamwood_strength_of_mind) or sees through them (fey sight: the Clear sight spell,
    the moonbark tincture); the way back is always open. In a later life, the memory "The wisps' way" (the herald's "wisps") lets the hero
    look for the wisps from the Motherwood, without the Primeval forest's clears

    the Thorn court is the hub (the herald, the Briar queen and her bargains, the seer, the moonbark carver), with the Moonbark grove an hour
    away (moonbark, more under the full moon); moonbark is the region's material: the seer teaches the tincture (fey sight), the carver, once
    the court knows the hero, the charm

    the twists:
    - glamours (the location type "bewildering", data/locations.js): a weight on the hero's aim, guard and wits, lightened by Strength of mind,
      and gone while the hero sees through glamours (the stat fey_sight)
    - illusory creatures (the trait "illusory", enemy_traits.js): a quarter of the hero's blows strike a reflection, fewer with Strength of
      mind; spells and magic blows find the true one
    - bargains (Textline.price, main.js): the Briar queen gives boons for a share of the hero's health, mana or this life's souls, and the
      court's revels take a day of the hero's time (a location action)
    - the wild hunt (a world event, 21/09): for one night, the hunt rides out of the Moonlit glade; a hero who stands against it (clears "The
      wild hunt") wins the court's favour for the rest of the loop ("The court's revel": a trader of rarer things, a longer dance), and if no
      one stands, the court scorns the mortals ("The court's scorn": the queen grants nothing but sight)
    - the moon: the Moonlit glade is closed at the new moon, and the moon harts only come out at the full moon

    zones: the Wisp-lit path (B), the Hollow oaks (B), the Mirror pools (B+, illusory creatures), the Moonlit glade (A), the wild hunt (A, one
    night), and the guardian, the Lantern widow (A+), after 3 clears of the Moonlit glade, for adventurers of rank A

    the creatures are in data/bestiary/gloamwood.js; the texts are in the "gloamwood" section of locales/english.js
*/

const region = {
    id: "Gloamwood",
    name: "region gloamwood name",
    description: "region gloamwood desc",
    classes: {from: "B", to: "A"},
    hub: "Thorn court",
    first_visit_souls: true,
    charted_memory: "Charted gloamwood",
    charted_achievement: "Wisp-walker",
    achievements: ["Wisp-walker", "Lantern-breaker", "Friend of the court"],
    //an endless dusk: mild, and hardly moved by the seasons or the hours
    climate: {
        temperature: 9,
        season_scale: 0.4,
        day_scale: 0.3,
    },
};

const reputation_tiers = {
    "Gloamwood": [
        {
            message: "The fey of the court stop laughing when you pass, which is a kind of respect. The seer leaves three phials of tincture by your bed",
            rewards: {items: [{item: "Moonbark tincture", count: 3}]},
        },
        {
            message: "The court knows your name now, or the name they gave you. The moonbark carver will show you his charms",
        },
        {
            message: "The Briar queen gives you a stone that was a dewdrop on her crown, and it doesn't dry",
            rewards: {items: [{item: "Brilliant emerald", count: 1}]},
        },
        {
            message: "The Briar queen calls you a friend of the court, which no mortal has been in a hundred years",
            rewards: {achievements: ["Friend of the court"]},
        },
    ],
};

//markets whose saturation trickles into each other (market_saturation.js)
const market_neighbours = {
    "Gloamwood": ["Town"],
};

const market_demand = {
    //the fey love what glitters and what's made by hand, and give their own wonders away for a song; outside, those wonders are dear
    "Gloamwood": [
        {tags: ["gem"], multiplier: 1.25},
        {tags: ["fey goods"], multiplier: 0.8},
    ],
    "Town": [{tags: ["fey goods"], multiplier: 1.3}],
    "Brinemouth": [{tags: ["fey goods"], multiplier: 1.25}],
};

function memories({memories, Memory}) {
    memories["Charted gloamwood"] = new Memory({
        name: "memory charted gloamwood name",
        description: "memory charted gloamwood desc",
    });
    memories["The wisps' way"] = new Memory({
        //from the herald ("wisps"); in a later life, the Motherwood's "follow the wisps" opens the way without clearing the Primeval forest
        name: "memory wisps way name",
        description: "memory wisps way desc",
    });
    memories["The Lantern widow"] = new Memory({
        //from beating the guardian; in a later life, the herald opens the Moonlit glade and the widow's grave at once ("widow remember")
        name: "memory lantern widow name",
        description: "memory lantern widow desc",
    });
    memories["The wild hunt"] = new Memory({
        name: "memory wild hunt name",
        description: "memory wild hunt desc",
    });
    memories["The court's revel"] = new Memory({
        name: "memory court revel name",
        description: "memory court revel desc",
    });
    memories["The court's scorn"] = new Memory({
        name: "memory court scorn name",
        description: "memory court scorn desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Wisp-walker"] = new Achievement({
        //every secret of the Gloamwood charted
        name: "achievement wisp-walker name",
        description: "achievement wisp-walker desc",
        title: "achievement wisp-walker title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Lantern-breaker"] = new Achievement({
        //the region's guardian
        name: "achievement lantern-breaker name",
        description: "achievement lantern-breaker desc",
        title: "achievement lantern-breaker title",
        bonuses: {
            xp_multipliers: {
                "Strength of mind": 1.15,
            }
        }
    });
    achievements["Friend of the court"] = new Achievement({
        //Gloamwood reputation 1000
        name: "achievement friend of the court name",
        description: "achievement friend of the court desc",
        title: "achievement friend of the court title",
        bonuses: {
            xp_multipliers: {
                Woodcutting: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, UsableItem, Artifact, Amulet}) {
    //fey goods: given away at the court, dear outside the wood (market_demand above); moonbark is the region's material
    item_templates["Moonbark"] = new OtherItem({
        name: "Moonbark",
        description: "A strip of silver bark from a tree of the Gloamwood, that glows faintly in the dark like the moon behind a cloud. It never rots",
        value: 140,
        tags: {"fey goods": true},
    });
    item_templates["Glimmer dust"] = new OtherItem({
        name: "Glimmer dust",
        description: "A pinch of dust that sparkles in every colour and drifts up out of your palm if you breathe on it. The fey shed it like we shed hair",
        value: 260,
        tags: {"fey goods": true},
    });
    item_templates["Moonbark tincture"] = new UsableItem({
        //fey sight: the glamours of the wood (the location type "bewildering") don't touch the hero; the seer teaches it
        name: "Moonbark tincture",
        description: "A phial of silver liquid that smells of rain at night. Two drops in each eye, and for two hours the glamours of the fey are only paint",
        value: 520,
        effects: [{effect: "Fey sight", duration: 120}],
    });
    //loot
    item_templates["Duskwing scale"] = new OtherItem({
        name: "Duskwing scale",
        description: "A scale from the wing of a dusk moth, as big as a coin and the colour of the sky an hour after sunset",
        value: 320,
        tags: {"fey goods": true},
    });
    item_templates["Hollow owl feather"] = new OtherItem({
        name: "Hollow owl feather",
        description: "A long grey feather of a hollow owl, so soft that it makes no sound however you wave it",
        value: 360,
    });
    item_templates["Heartwood knot"] = new OtherItem({
        name: "Heartwood knot",
        description: "A knot of wood from the heart of an oakheart, warm to the touch and slowly beating, like a seed that hasn't decided to grow yet",
        value: 520,
        tags: {"fey goods": true},
    });
    item_templates["Glimmer fox pelt"] = new OtherItem({
        name: "Glimmer fox pelt",
        description: "The pelt of a glimmer fox, which shows a different colour from every side, and sometimes a different fox",
        value: 620,
        tags: {"fey goods": true},
    });
    item_templates["Nymph's tear"] = new OtherItem({
        name: "Nymph's tear",
        description: "A drop of water that doesn't spill, from a mirror nymph. Look into it, and something looks back",
        value: 700,
        tags: {"fey goods": true},
    });
    item_templates["Hunt silver"] = new OtherItem({
        name: "Hunt silver",
        description: "A bell of pale silver from the harness of the wild hunt. It rings by itself on September nights",
        value: 850,
        tags: {"fey goods": true},
    });
    item_templates["Moonhart antler"] = new OtherItem({
        name: "Moonhart antler",
        description: "An antler of a moon hart, white and smooth as a candle, that gives off a light like the full moon's",
        value: 950,
        tags: {"fey goods": true},
    });
    item_templates["Thorn steel"] = new OtherItem({
        name: "Thorn steel",
        description: "A shard of a thorn knight's armour: not metal, but a thorn grown so hard and sharp that it cuts steel",
        value: 900,
        tags: {"fey goods": true},
    });
    //the carver's charm and the guardian's trophy
    item_templates["Moonbark charm"] = new Amulet({
        name: "Moonbark charm",
        value: 3600,
        item_tier: 6,
        description: "A disc of moonbark carved with a closed eye, on a chain of silver, that the fey give to the mortals they like. It keeps your wits your own",
        stats: {
            intuition: {
                multiplier: 1.06,
            },
            magic_resistance: {
                flat: 60,
            },
        }
    });
    item_templates["Widow's lantern"] = new Artifact({
        //the trophy of the region's guardian: what she carried, which shows things as they are (fey sight, for good)
        name: "Widow's lantern",
        description: "A lantern of black iron with a cold blue flame that the Lantern widow carried through the wood for three hundred years. In its light, no glamour holds",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            fey_sight: {
                flat: 1,
            },
            intuition: {
                multiplier: 1.08,
            },
            max_health: {
                multiplier: 1.06,
            },
        }
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Fey sight"] = new ActiveEffect({
        //the stat fey_sight: the glamours of the wood (the location type "bewildering") don't weigh on the hero
        name: "Fey sight",
        effects: {
            stats: {
                fey_sight: {flat: 1},
            }
        },
        tags: {"buff": true},
        group_tags: {fey_sight: 1},
    });
    //the Briar queen's boons (bargains, data/regions/gloamwood.js): one at a time
    effect_templates["Thorn blessing"] = new ActiveEffect({
        name: "Thorn blessing",
        effects: {
            stats: {
                strength: {multiplier: 1.1},
                defense: {multiplier: 1.1},
            }
        },
        tags: {"buff": true},
        group_tags: {fey_boon: 1},
    });
    effect_templates["Glamour"] = new ActiveEffect({
        name: "Glamour",
        effects: {
            stats: {
                evasion_points: {multiplier: 1.15},
                attack_points: {multiplier: 1.1},
            }
        },
        tags: {"buff": true},
        group_tags: {fey_boon: 1},
    });
    effect_templates["Queen's favour"] = new ActiveEffect({
        name: "Queen's favour",
        effects: {
            xp_multipliers: {
                all: 1.1,
            }
        },
        tags: {"buff": true},
        group_tags: {queens_favour: 1},
    });
    effect_templates["Dream dust"] = new ActiveEffect({
        //the dusk moth's wings
        name: "Dream dust",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.85},
                evasion_points: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {dream_dust: 1},
    });
    effect_templates["Widow's chill"] = new ActiveEffect({
        //the Lantern widow's touch
        name: "Widow's chill",
        effects: {
            stats: {
                health_loss_flat: {flat: -30},
                intuition: {multiplier: 0.85},
            }
        },
        tags: {"debuff": true},
        group_tags: {widows_chill: 1},
    });
}

function spells({spells, Spell}) {
    spells["Clear sight"] = new Spell({
        //the court's seer teaches it to an awakened hero with Mending 15 (docs/world.md, W10: the Gloamwood teaches Mending); keep it up in the wood
        name: "spell clear sight name",
        description: "spell clear sight desc",
        school: "Mending",
        utility: true,
        mana_cost: 15,
        effect: {id: "Fey sight", duration: 30},
        xp: 5,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["thorn herald"] = new DialogueComponent({
        //the herald of the Thorn court: the court, the wisps' way, the hunt, the glade and the Lantern widow
        name: "thorn herald",
        description: "thorn herald description",
        textlines: {
            "hello": new Textline({
                name: "thorn herald hello",
                text: "thorn herald hello answ",
                rewards: {
                    textlines: [{dialogue: "thorn herald", lines: ["court", "wisps", "hunt"]}],
                },
                locks_lines: ["hello"],
            }),
            "court": new Textline({
                name: "thorn herald court",
                text: "thorn herald court answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Gloamwood": 20},
                },
                locks_lines: ["court"],
            }),
            "wisps": new Textline({
                name: "thorn herald wisps",
                text: "thorn herald wisps answ",
                is_unlocked: false,
                rewards: {
                    memories: ["The wisps' way"],
                },
                locks_lines: ["wisps"],
            }),
            "hunt": new Textline({
                name: "thorn herald hunt",
                text: "thorn herald hunt answ",
                is_unlocked: false,
                locks_lines: ["hunt"],
            }),
            "glade": new Textline({
                //3 clears of the Mirror pools
                name: "thorn herald glade",
                text: "thorn herald glade answ",
                is_unlocked: false,
                locks_lines: ["glade"],
            }),
            "widow": new Textline({
                //3 clears of the Moonlit glade
                name: "thorn herald widow",
                text: "thorn herald widow answ",
                is_unlocked: false,
                locks_lines: ["widow", "widow remember"],
            }),
            "widow remember": new Textline({
                //a later life (memory "The Lantern widow"): the herald opens the glade and the widow's grave at once
                name: "thorn herald widow remember",
                text: "thorn herald widow remember answ",
                display_conditions: {regression: {memories: {all: ["The Lantern widow"]}}},
                rewards: {
                    locations: [{location: "Mirror pools"}, {location: "Moonlit glade"}, {location: "Fight the Lantern widow"}],
                },
                locks_lines: ["widow remember", "widow", "glade"],
            }),
            "revel": new Textline({
                //the court's favour, after a hero stood against the hunt
                name: "thorn herald revel",
                text: "thorn herald revel answ",
                display_conditions: {world_events: {active: "The court's revel"}},
                locks_lines: ["revel"],
            }),
            "scorn": new Textline({
                //nobody stood against the hunt
                name: "thorn herald scorn",
                text: "thorn herald scorn answ",
                display_conditions: {world_events: {active: "The court's scorn"}},
                locks_lines: ["scorn"],
            }),
        },
    });

    //the Briar queen's bargains (Textline.price, paid in start_textline()): a boon at a time, and none of the dearer ones while the court
    //scorns the mortals; sight is always granted
    const no_scorn = {world_events: {inactive: "The court's scorn"}};
    dialogues["briar queen"] = new DialogueComponent({
        name: "briar queen",
        description: "briar queen description",
        textlines: {
            "hello": new Textline({
                name: "briar queen hello",
                text: "briar queen hello answ",
                rewards: {
                    textlines: [{dialogue: "briar queen", lines: ["bargains", "thorn blessing", "glamour", "sight", "favour"]}],
                },
                locks_lines: ["hello"],
            }),
            "bargains": new Textline({
                name: "briar queen bargains",
                text: "briar queen bargains answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Gloamwood": 20},
                },
                locks_lines: ["bargains"],
            }),
            "thorn blessing": new Textline({
                name: "briar queen thorn blessing",
                text: "briar queen thorn blessing answ",
                is_unlocked: false,
                price: {health_share: 0.4},
                display_conditions: {effect_groups: {inactive: "fey_boon"}, ...no_scorn},
                rewards: {
                    active_effects: {"Thorn blessing": 360},
                },
            }),
            "glamour": new Textline({
                name: "briar queen glamour",
                text: "briar queen glamour answ",
                is_unlocked: false,
                price: {mana: 50},
                display_conditions: {effect_groups: {inactive: "fey_boon"}, magic: {awakened: true}, ...no_scorn},
                rewards: {
                    active_effects: {"Glamour": 360},
                },
            }),
            "sight": new Textline({
                name: "briar queen sight",
                text: "briar queen sight answ",
                is_unlocked: false,
                price: {health_share: 0.25},
                display_conditions: {effect_groups: {inactive: "fey_sight"}},
                rewards: {
                    active_effects: {"Fey sight": 240},
                },
            }),
            "favour": new Textline({
                //a share of the souls of this life (never the stored ones), for three days of quicker learning
                name: "briar queen favour",
                text: "briar queen favour answ",
                is_unlocked: false,
                price: {souls_share: 0.2},
                display_conditions: {effect_groups: {inactive: "queens_favour"}, regression: {loops: {at_least: 1}}, ...no_scorn},
                rewards: {
                    active_effects: {"Queen's favour": 4320},
                },
            }),
        },
    });

    dialogues["court seer"] = new DialogueComponent({
        //glamours, the tincture, and the Clear sight spell (Mending)
        name: "court seer",
        description: "court seer description",
        textlines: {
            "hello": new Textline({
                name: "court seer hello",
                text: "court seer hello answ",
                rewards: {
                    textlines: [{dialogue: "court seer", lines: ["glamours", "tincture"]}],
                },
                locks_lines: ["hello"],
            }),
            "glamours": new Textline({
                name: "court seer glamours",
                text: "court seer glamours answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {"Strength of mind": 500},
                    reputation: {"Gloamwood": 20},
                },
                locks_lines: ["glamours"],
            }),
            "tincture": new Textline({
                name: "court seer tincture",
                text: "court seer tincture answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Moonbark tincture"}],
                },
                locks_lines: ["tincture"],
            }),
            "sight": new Textline({
                //an awakened hero who has some Mending
                name: "court seer sight",
                text: "court seer sight answ",
                display_conditions: {magic: {awakened: true, lacks_spells: ["Clear sight"]}, skills: {Mending: 15}},
                rewards: {
                    spells: ["Clear sight"],
                },
                locks_lines: ["sight"],
            }),
        },
    });

    dialogues["moonbark carver"] = new DialogueComponent({
        //moonbark, and the charm made from it
        name: "moonbark carver",
        description: "moonbark carver description",
        textlines: {
            "hello": new Textline({
                name: "moonbark carver hello",
                text: "moonbark carver hello answ",
                rewards: {
                    textlines: [{dialogue: "moonbark carver", lines: ["bark"]}],
                },
                locks_lines: ["hello"],
            }),
            "bark": new Textline({
                name: "moonbark carver bark",
                text: "moonbark carver bark answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Gloamwood": 20},
                },
                locks_lines: ["bark"],
            }),
            "charm": new Textline({
                //once the court knows the hero (reputation 300)
                name: "moonbark carver charm",
                text: "moonbark carver charm answ",
                display_conditions: {reputation: {"Gloamwood": 300}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Moonbark charm"}],
                },
                locks_lines: ["charm"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Moonbark carver"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Moonbark", count: [3, 8]}),
                new TradeItem({item_name: "Glimmer dust", count: [1, 4], chance: 0.7}),
                new TradeItem({item_name: "Moonbark tincture", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Moonbark charm", count: [1], chance: 0.2}),
            ],
        }),
    ];
    //only during the court's revel, after a hero stood against the hunt (traders.js: display_conditions)
    inventory_templates["Court revel"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Moonbark tincture", count: [2, 5]}),
                new TradeItem({item_name: "Nymph's tear", count: [1, 2], chance: 0.6}),
                new TradeItem({item_name: "Moonhart antler", count: [1], chance: 0.5}),
                new TradeItem({item_name: "Moonbark charm", count: [1], chance: 0.6}),
                new TradeItem({item_name: "Radiant emerald", count: [1], chance: 0.3}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["moonbark carver"] = new TraderComponent({
        inventory_template: "Moonbark carver",
        is_unlocked: true,
        trade_text: "Look at the carver's moonbark",
        profit_margin: 1.4,
    });
    traders["court revel"] = new TraderComponent({
        inventory_template: "Court revel",
        is_unlocked: true,
        trade_text: "Look at the revel's wonders",
        profit_margin: 1.3,
        display_conditions: {world_events: {active: "The court's revel"}},
    });
}

const npcs = [
    {id: "thornHerald", name: "herald", dialogue: "thorn herald", trader: "court revel"},
    {id: "briarQueen", name: "Briar queen", dialogue: "briar queen"},
    {id: "courtSeer", name: "seer", dialogue: "court seer"},
    {id: "moonbarkCarver", name: "moonbark carver", dialogue: "moonbark carver", trader: "moonbark carver"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationGatheringActivity, GameAction, config}) {
    locations["Thorn court"] = new SafeLocation({
        connected_locations: [{location: locations["Motherwood"], custom_text: "Follow the wisps back out to the [Motherwood]", travel_time: 1440}],
        description: "A great ring of thorn trees under a sky that is always an hour after sunset, with lanterns of glimmer hanging from the branches. The fey sit "
                    + "on thrones of root and briar and watch you, laughing at something you can't hear",
        name: "Thorn court",
        region: "Gloamwood",
        market_region: "Gloamwood",
        is_unlocked: false,
        npcs: ["thornHerald", "briarQueen", "courtSeer", "moonbarkCarver"],
        getBackgroundNoises: function() {
            return ["*Somewhere, a harp plays a tune you almost remember*", "*A fey laughs behind you, and isn't there when you turn*", "*The thorns creak and lean towards you*", "*A wisp settles on your shoulder, then goes*"];
        },
        temperature_range_modifier: 0.5,
    });
    //the wisps' way (docs/world.md, W10): only at night (looked at every in-game hour, check_time_gates() in main.js), and only for a mind that
    //holds against the wisps' glamours, or eyes that see through them (the stat fey_sight, looked at every tick)
    locations["Motherwood"].connected_locations.push({location: locations["Thorn court"], custom_text: "Follow the wisps into the dusk, to the [Thorn court]",
        travel_time: 1440, azimuth: 30,
        start_conditions: {hours: {from: 21, to: 4}, skills: {"Strength of mind": config.gloamwood_strength_of_mind}},
        alternative_conditions: [{hours: {from: 21, to: 4}, stats: {fey_sight: 1}}],
        conditions_text: `the wisps dance only at night (from 21:00 to 4:00), and lead astray a mind that can't hold against them (Strength of mind ${config.gloamwood_strength_of_mind}) unless your eyes see through glamours`});
    //the Primeval forest's third clear shows the wisps (the court's place is unlocked; the night and the mind still guard it)
    locations["Primeval forest"].rewards_with_clear_requirement.push({
        required_clear_count: 3,
        locations: [{location: "Thorn court"}],
        rumours: ["Gloamwood"],
        messages: ["At the edge of the forest, as night falls, you see wisps of pale light dancing between the trees, leading deeper in, where it's never quite night and never quite day"],
    });
    locations["Motherwood"].actions = {
        ...(locations["Motherwood"].actions || {}),
        //a later life (memory "The wisps' way"): the hero knows where the wisps dance, and needs no clears of the Primeval forest to find them
        "follow the wisps": new GameAction({
            action_id: "follow the wisps",
            starting_text: "Look for the wisps at the forest's edge",
            description: "You remember the herald's words: at night, at the edge of the Primeval forest, the wisps of the court dance for whoever looks for them",
            action_text: "Waiting at the forest's edge for the dusk",
            success_text: "There they are, pale lights between the trees, drifting away from you and waiting, drifting and waiting, towards a place where the dusk never ends",
            display_conditions: {
                regression: {memories: {all: ["The wisps' way"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 120,
            success_chances: [1],
            rewards: {
                locations: [{location: "Thorn court"}],
            },
        }),
    };
    //the court's revels: a day of the hero's time for what the dance teaches (a bargain paid in time); twice as long a lesson in the revel
    locations["Thorn court"].actions = {
        "dance with the court": new GameAction({
            action_id: "dance with the court",
            starting_text: "Dance with the court",
            description: "The fey take a mortal's time as they take everything: gladly, and more of it than you meant to give. A day of dancing, and your mind is never quite the same",
            action_text: "Dancing in the ring of thorns, to a harp you can't see",
            success_text: "You stumble out of the ring at dusk, and it's the next day's dusk. Your feet ache, and something in your head has been rearranged and is steadier for it",
            is_unlocked: true,
            repeatable: true,
            attempt_duration: 1440,
            success_chances: [1],
            display_conditions: {world_events: {inactive: "The court's revel"}},
            rewards: {
                skill_xp: {"Strength of mind": 1500, "Equilibrium": 800},
            },
        }),
        "dance in the revel": new GameAction({
            action_id: "dance in the revel",
            starting_text: "Dance in the court's revel",
            description: "The court dances for the mortal who stood against the hunt, and the dance is wilder for it",
            action_text: "Whirling through the revel, from one fey's arms to the next",
            success_text: "You come back to yourself a day later, laughing, with glimmer in your hair and a mind as steady as a stone",
            is_unlocked: true,
            repeatable: true,
            attempt_duration: 1440,
            success_chances: [1],
            display_conditions: {world_events: {active: "The court's revel"}},
            rewards: {
                skill_xp: {"Strength of mind": 3000, "Equilibrium": 1600},
            },
        }),
    };

    locations["Moonbark grove"] = new SafeLocation({
        connected_locations: [{location: locations["Thorn court"], custom_text: "Walk back to the [Thorn court]", travel_time: 60}],
        description: "A grove of tall trees with silver bark that glows like the moon behind a cloud, and moss so deep your feet vanish in it. Beyond them, "
                    + "the trees open on a glade, and the grass there is white",
        name: "Moonbark grove",
        region: "Gloamwood",
        is_unlocked: true,
        getBackgroundNoises: function() {
            return ["*The silver bark hums softly when the wind touches it*", "*An owl hoots three times, then laughs*", "*Something walks in the moss and leaves no prints*"];
        },
    });
    locations["Thorn court"].connected_locations.push({location: locations["Moonbark grove"], custom_text: "Walk to the [Moonbark grove]", travel_time: 60, azimuth: 0});

    locations["Wisp-lit path"] = new CombatZone({
        description: "A path through the dusk, lit by wisps that bob along it and lead travellers in circles, where the sprites of the briars wait for the lost",
        enemies_list: [
            {enemy: "Gloam wisp", weight: 2},
            {enemy: "Briar sprite", weight: 1.5},
            {enemy: "Dusk moth", weight: 1},
        ],
        types: [{type: "bewildering", stage: 1, xp_gain: 6}, {type: "dark", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Wisp-lit path",
        leave_text: "Turn your back on the wisps",
        parent_location: locations["Thorn court"],
        first_reward: {
            xp: 10000,
            reputation: {"Gloamwood": 30},
        },
        repeatable_reward: {
            xp: 5000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Hollow oaks"}],
            },
        ],
    });
    locations["Thorn court"].connected_locations.push({location: locations["Wisp-lit path"], custom_text: "Follow the [Wisp-lit path]", travel_time: 30, azimuth: 60});

    locations["Hollow oaks"] = new CombatZone({
        description: "Oaks so old they're hollow, wide enough to walk into, where owls nest in the dark of the trunks and some of the trees walk at night",
        enemies_list: [
            {enemy: "Hollow owl", weight: 1.5},
            {enemy: "Oakheart", weight: 1},
            {enemy: "Briar sprite", weight: 1},
            {enemy: "Dusk moth", weight: 0.5},
        ],
        types: [{type: "bewildering", stage: 1, xp_gain: 6}, {type: "narrow", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Hollow oaks",
        leave_text: "Find your way out between the trunks",
        parent_location: locations["Thorn court"],
        first_reward: {
            xp: 12000,
            reputation: {"Gloamwood": 30},
        },
        repeatable_reward: {
            xp: 6000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Mirror pools"}],
            },
        ],
        unlock_text: "Past the wisps, the path goes under oaks so old they're hollow, and something in them watches you",
    });
    locations["Thorn court"].connected_locations.push({location: locations["Hollow oaks"], custom_text: "Go among the [Hollow oaks]", travel_time: 45, azimuth: 120});

    locations["Mirror pools"] = new CombatZone({
        //illusory creatures: blows strike reflections (enemy_traits.js); magic finds them
        description: "Still black pools among the roots, each as smooth as a mirror, where what you see in the water isn't always what stands beside you",
        enemies_list: [
            {enemy: "Glimmer fox", weight: 1.5},
            {enemy: "Mirror nymph", weight: 1.5},
            {enemy: "Gloam wisp", weight: 0.5},
        ],
        types: [{type: "bewildering", stage: 2, xp_gain: 7}, {type: "wet", stage: 1}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Mirror pools",
        leave_text: "Step away from the water without looking into it",
        parent_location: locations["Thorn court"],
        first_reward: {
            xp: 14000,
            reputation: {"Gloamwood": 30},
        },
        repeatable_reward: {
            xp: 7000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Moonlit glade"}],
                textlines: [{dialogue: "thorn herald", lines: ["glade"]}],
            },
        ],
        unlock_text: "Beyond the oaks, among the roots, black pools as still as mirrors, and in them, the sky of another wood",
    });
    locations["Thorn court"].connected_locations.push({location: locations["Mirror pools"], custom_text: "Go down to the [Mirror pools]", travel_time: 60, azimuth: -60});

    locations["Moonlit glade"] = new CombatZone({
        //closed at the new moon (moon_phase, looked at every in-game hour); the moon harts come out at the full moon
        description: "A glade of white grass under a moon that is always there, where the thorn knights keep watch for their queen and the hounds of the hunt sleep between rides",
        enemies_list: [
            {enemy: "Hunt hound", weight: 1.5},
            {enemy: "Thorn knight", weight: 1.5},
            {enemy: "Moon hart", weight: 2, conditions: {moon_phase: {yes: "Full"}}},
        ],
        types: [{type: "bewildering", stage: 2, xp_gain: 7}, {type: "open", stage: 1, xp_gain: 5}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Moonlit glade",
        leave_text: "Walk back into the trees",
        parent_location: locations["Moonbark grove"],
        start_conditions: {moon_phase: {not: "New"}},
        first_reward: {
            xp: 22000,
            reputation: {"Gloamwood": 30},
        },
        repeatable_reward: {
            xp: 11000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Lantern widow"}],
                textlines: [{dialogue: "thorn herald", lines: ["widow"]}],
            },
        ],
        unlock_text: "The herald says you may walk in the queen's glade now. Past the moonbark trees, the grass is white under a moon that never sets",
    });
    locations["Moonbark grove"].connected_locations.push({location: locations["Moonlit glade"], custom_text: "Walk into the [Moonlit glade]", travel_time: 45, azimuth: 0});

    locations["The wild hunt"] = new CombatZone({
        //only there while the hunt rides (world event "The wild hunt"); clearing it once is standing against it (the event's outcome)
        description: "The wild hunt rides through the court: hounds as white as bone, riders with antlers and lanterns, a horn that calls the blood out of your veins. Stand, or run",
        enemies_list: [
            {enemy: "Hunt hound", weight: 2},
            {enemy: "Hunt rider", weight: 1.5},
        ],
        types: [{type: "bewildering", stage: 1, xp_gain: 6}, {type: "open", stage: 2, xp_gain: 6}],
        enemy_count: 20,
        enemy_group_size: [1, 3],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "The wild hunt",
        leave_text: "Run for the thorns",
        parent_location: locations["Thorn court"],
        start_conditions: {world_events: {active: "The wild hunt"}},
        first_reward: {
            xp: 20000,
            flags: ["is_wild_hunt_stood"],
        },
        repeatable_reward: {
            xp: 8000,
        },
    });
    locations["Thorn court"].connected_locations.push({location: locations["The wild hunt"], custom_text: "Stand against [The wild hunt]", travel_time: 5});

    locations["Fight the Lantern widow"] = new ChallengeZone({
        //the region's guardian (A+): one fight per loop, like the other guardians; like the A and S ones, for adventurers of rank A
        description: "At the heart of the grove, where no moonlight falls, a woman in grey walks with a lantern of cold blue fire, looking for the husband the hunt took "
                   + "three hundred years ago. She thinks you're him. Then she sees you aren't",
        enemy_count: 1,
        types: [{type: "bewildering", stage: 2, xp_gain: 8}, {type: "dark", stage: 2, xp_gain: 6}],
        enemies_list: ["The Lantern widow"],
        is_unlocked: false,
        name: "Fight the Lantern widow",
        leave_text: "Run from the cold light",
        parent_location: locations["Moonbark grove"],
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 40000,
        },
        repeatable_reward: {
            items: ["Widow's lantern"],
            achievements: ["Lantern-breaker"],
            memories: ["The Lantern widow"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "With the glade's knights fallen, a cold blue light walks among the moonbark trees, where no moonlight falls",
    });
    locations["Moonbark grove"].connected_locations.push({location: locations["Fight the Lantern widow"], custom_text: "Follow the cold light, to [the Lantern widow]", travel_time: 30});

    locations["Moonbark grove"].activities = {
        "moonbark": new LocationGatheringActivity({
            //more bark under the full moon, when the trees shed it
            activity_name: "woodcutting",
            starting_text: "Strip moonbark from the silver trees",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [
                    {name: "Moonbark", ammount: [[1, 1], [1, 2]], chance: [0.2, 0.6]},
                    {name: "Moonbark", ammount: [[1, 2], [2, 3]], chance: [0.2, 0.5],
                     conditions: [{moon_phase: {yes: "Full"}}], conditions_text: "more under the full moon"},
                ],
                time_period: [120, 40],
                skill_required: [30, 45],
            },
            require_tool: true,
        }),
        "old moonbark": new LocationGatheringActivity({
            //found by exploring the grove ("The old stand")
            activity_name: "woodcutting",
            starting_text: "Strip the bark of the old moonbark stand",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Moonbark", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.7]},
                    {name: "Glimmer dust", chance: [0.05, 0.15]},
                ],
                time_period: [120, 40],
                skill_required: [40, 55],
            },
            require_tool: true,
        }),
    };
}

function world_events({world_events, WorldEvent}) {
    world_events["The wild hunt"] = new WorldEvent({
        //one night at the autumn equinox: the hunt rides through the court (the zone "The wild hunt"); standing against it decides the court's mood
        name: "world event wild hunt name",
        description: "world event wild hunt desc",
        notice_text: "world event wild hunt notice",
        witness_text: "world event wild hunt witness",
        start: {year: 999, month: 9, day: 21, hour: 20, minute: 0},
        duration: 600,
        location_id: "Thorn court",
        memory: "The wild hunt",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Hunt silver", count: 1}]},
        outcomes: [
            {
                id: "stood",
                name: "world event wild hunt outcome stood",
                text: "world event wild hunt outcome stood text",
                conditions: {flags: ["is_wild_hunt_stood"]},
                rewards: {reputation: {"Gloamwood": 100}},
            },
            {
                id: "rode",
                name: "world event wild hunt outcome rode",
                text: "world event wild hunt outcome rode text",
            },
        ],
    });
    world_events["The court's revel"] = new WorldEvent({
        //the court's favour for the rest of the loop: the revel's trader and its dance (locations and traders above)
        name: "world event court revel name",
        description: "world event court revel desc",
        notice_text: "world event court revel notice",
        witness_text: "world event court revel witness",
        start: {year: 999, month: 9, day: 22, hour: 8, minute: 0},
        duration: 86400,
        location_id: "Thorn court",
        memory: "The court's revel",
        noticed_from: "location",
        follows: {event: "The wild hunt", outcome: "stood"},
        witness_rewards: {items: [{item: "Glimmer dust", count: 3}]},
    });
    world_events["The court's scorn"] = new WorldEvent({
        //nobody stood: the Briar queen grants nothing but sight for the rest of the loop (dialogues above)
        name: "world event court scorn name",
        description: "world event court scorn desc",
        notice_text: "world event court scorn notice",
        witness_text: "world event court scorn witness",
        start: {year: 999, month: 9, day: 22, hour: 8, minute: 0},
        duration: 86400,
        location_id: "Thorn court",
        memory: "The court's scorn",
        noticed_from: "location",
        follows: {event: "The wild hunt", outcome: "rode"},
        witness_rewards: {memories: ["The wild hunt"]},
    });
}

function exploration({add_site}) {
    add_site("Thorn court", [
        {id: "thorn court oldest guest", name: "The court's oldest guest", kind: "lore", effort: 250,
         text: "Asleep on a throne of roots at the edge of the ring, an old man in clothes four hundred years out of fashion, who came to dance for one night. "
             + "The fey put a blanket over him every evening, and say he's still enjoying himself"},
        {id: "thorn court changeling cradle", name: "A changeling's cradle", kind: "item", effort: 500,
         target: [{item: "Glimmer dust", count: 3}, {item: "Moonbark tincture", count: 1}],
         text: "Under the thorns, a cradle of woven briars, empty, with a mortal child's rattle in it. Whoever was taken, the fey took them long ago",
         rewards: {money: 3000}},
        {id: "thorn court first queen", name: "The first queen's crown", kind: "item", effort: 1200, deep: true,
         conditions: {skills: {"Strength of mind": 30}}, conditions_text: "a mind that sees the court as it is under its glamours (Strength of mind 30)",
         target: [{item: "Radiant emerald", count: 1}, {item: "Thorn steel", count: 2}],
         text: "Under the glamour of the court's ring, the court as it really is: a ring of dead thorns around a grave, and on the grave, the crown of a queen before the Briar queen",
         rewards: {money: 8000}},
    ]);
    add_site("Moonbark grove", [
        {id: "moonbark grove ring", name: "The ring of mushrooms", kind: "lore", effort: 300,
         text: "A ring of white mushrooms in the moss, perfectly round, and inside it the moss is flattened as if by dancing feet. The carver says never to step inside one, "
             + "and won't say why"},
        {id: "moonbark grove old stand", name: "The old stand", kind: "resource", effort: 600, target: "old moonbark",
         conditions: {skills: {Woodcutting: 30}}, conditions_text: "a woodcutter's eye for the oldest trees (Woodcutting 30)",
         text: "Deep in the grove, a stand of moonbark trees so old their bark is thick as a hand and glows like the full moon, shedding glimmer when you touch it"},
        {id: "moonbark grove widow grave", name: "The widow's grave", kind: "lore", effort: 800,
         text: "Under a moonbark tree, two graves side by side, one empty. On the stone of the full one, a woman's name, and under it, in a later hand: "
             + "\"She went to look for him\""},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the court's tasks, posted by the herald on the thorns: the fey pay mortals to do what they find dull
        id: "Adventurers' guild (Gloamwood)",
        name: "board guild gloamwood",
        location_id: "Thorn court",
        guild_id: "Adventurer",
        region: "Gloamwood",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Gloamwood": 5}, ...data, board: "Adventurers' guild (Gloamwood)"});
    guild({id: "guild gloam wisps", rank: 4, kind: "kill", target: {enemies: ["Gloam wisp", "Briar sprite"]}, count: [8, 15], per_unit: {money: 700, guild_xp: 200}});
    guild({id: "guild gloam oaks", rank: 4, kind: "kill", target: {enemies: ["Hollow owl", "Dusk moth"]}, count: [8, 15], per_unit: {money: 800, guild_xp: 220}});
    guild({id: "guild gloam survey", rank: 4, kind: "survey", target: {region: "Gloamwood"}, count: [2, 4], per_unit: {money: 800, guild_xp: 100}});
    guild({id: "guild bounty oakheart", rank: 4, kind: "kill", target: {enemies: ["Oakheart"]}, count: [3, 5], per_unit: {money: 2000, guild_xp: 550}, weight: 0.3});
    guild({id: "guild gloam pools", rank: 4, kind: "kill", target: {enemies: ["Glimmer fox", "Mirror nymph"]}, count: [6, 12], per_unit: {money: 1100, guild_xp: 300}});
    guild({id: "guild gloam glade", rank: 5, kind: "kill", target: {enemies: ["Hunt hound", "Thorn knight"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild gloam moonbark", rank: 5, kind: "deliver", target: {item: "Moonbark"}, count: [8, 15], per_unit: {money: 350, guild_xp: 80}});
    guild({id: "guild bounty moon hart", rank: 5, kind: "kill", target: {enemies: ["Moon hart"]}, count: [3, 5], per_unit: {money: 3500, guild_xp: 900}, weight: 0.3});

    add_board(new ContractBoard({
        //the carver's commissions: bark, and the wonders the fey shed
        id: "moonbark carver",
        name: "board moonbark carver",
        location_id: "Thorn court",
        npc_id: "moonbarkCarver",
        region: "Gloamwood",
        refresh: "commission",
        conditions: {skills: {Woodcutting: 30}},
        gifts: [{items: [{item: "Moonbark tincture", count: 2}]}, {items: [{item: "Glimmer dust", count: 3}]}, {items: ["Moonbark charm"]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Gloamwood": 5}, ...data, board: "moonbark carver", kind: "deliver"});
    commission({id: "carver moonbark", target: {item: "Moonbark"}, count: [5, 10], conditions: {skills: {Woodcutting: 30}}});
    commission({id: "carver heartwood", target: {item: "Heartwood knot"}, count: [2, 4], conditions: {skills: {Woodcutting: 35}}});
    commission({id: "carver nymph tears", target: {item: "Nymph's tear"}, count: [2, 3], conditions: {skills: {Woodcutting: 40}}});
}

function recipes({recipes, ItemRecipe}) {
    //the region's material (docs/world.md, W10): the seer teaches the tincture, the carver the charm
    recipes.alchemy.items["Moonbark tincture"] = new ItemRecipe({
        name: "Moonbark tincture",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Moonbark", count: 2}, {material_id: "Glimmer dust", count: 1}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Moonbark tincture", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [28, 38],
        recipe_skill: "Alchemy",
    });
    recipes.crafting.items["Moonbark charm"] = new ItemRecipe({
        name: "Moonbark charm",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Moonbark", count: 4}, {material_id: "Silver ingot", count: 1}, {material_id: "Glimmer dust", count: 2}],
        result: {result_id: "Moonbark charm", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Crafting",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the moonbark carver's apprentices cut the grove's pale wood, which only the court's own may cut without a bargain; natives of the region, faster there and heedless of its hazards
    worker_names["Gloamwood"] = {
        names: ["Ashling", "Bramble", "Corvin", "Dusk", "Elowen", "Fennick", "Glimmer", "Hollin", "Ivy", "Juniper", "Kestrel", "Lumen"],
        family_names: ["Thornwood", "Moonbark", "Mosslight", "Briarly", "Nightshade", "Fernhollow"],
    };
    worker_halls["Moonbark cutters"] = new WorkerHall({
        id: "Moonbark cutters",
        npc: "moonbarkCarver",
        location: "Thorn court",
        region: "Gloamwood",
        grades: {from: "B", to: "A"},
        skills: ["Woodcutting"],
        natives: true,
        reputation_region: "Gloamwood",
    });
}

export default {
    id: "Gloamwood",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, contracts, recipes,
    worker_halls: add_worker_halls,
};
