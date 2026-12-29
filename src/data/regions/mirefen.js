"use strict";

/*
    Mirefen (docs/world.md, W10): the drowned fens past the swamp, where a bog witch lives among the peat and the dead of an old war walk under
    the water, class A

    the way: the Sunken grove's third clear shows the witch's punt, poled by nobody, waiting among the dead trees (her house becomes known, and
    a rumour of the region); the punt only comes for friends of the swamp tribe (Swamp reputation config.mirefen_swamp_reputation), and a body
    hardened to poisons (Poison resistance config.mirefen_poison_resistance) can wade through the rot without it; the way back is always open.
    In a later life, the memory "The witch's punt" (the witch's "punt") lets the hero call for it from the tribe without the grove's clears,
    and the punt then comes for them, whatever the tribe thinks of them

    the Bog witch's house is the hub (the bog witch, her reagents, her cauldron: a tier 6 alchemy station she lends to those the fen trusts,
    Mirefen reputation 300; a hammock; the peat-cutter), with the Peat banks an hour away (peat, a fuel for the forge, and witch-moss)

    the twists:
    - the rot (the location type "miasma", Poison resistance) hangs over the leech fields and the drowned keep
    - the Wisp marsh is only there at night (hours, looked at every in-game hour), when the corpse lights rise
    - the drowned keep in three parts, the last of which (the chapel) starts over when the hero leaves it
    - the rot bloom (a world event, 12/08): for three days, the fen blooms, the leeches swarm out of the fields, and the rot drifts into the
      Sunken grove, which closes (its start conditions, set below)

    zones: the Leech fields (A), the Wisp marsh (A, at night), the drowned keep's gate, halls and chapel (A to A+), and the guardian, the
    Mire-mother (A+), after 3 clears of the chapel, for adventurers of rank A

    the creatures are in data/bestiary/mirefen.js; the texts are in the "mirefen" section of locales/english.js
*/

const region = {
    id: "Mirefen",
    name: "region mirefen name",
    description: "region mirefen desc",
    classes: {from: "A", to: "A"},
    hub: "Bog witch's house",
    first_visit_souls: true,
    charted_memory: "Charted mirefen",
    charted_achievement: "Fen-strider",
    achievements: ["Fen-strider", "Mire-breaker", "Witch's apprentice"],
    //warm and wet, the fog never quite lifts
    climate: {
        temperature: 15,
        season_scale: 0.8,
        day_scale: 0.4,
    },
};

const reputation_tiers = {
    "Mirefen": [
        {
            message: "The bog witch stops calling you \"the wet one\". She leaves two of her draughts on your hammock",
            rewards: {items: [{item: "Witch's draught", count: 2}]},
        },
        {
            message: "The fen trusts you, the witch says, which means it hasn't drowned you yet. She'll let you use her cauldron",
        },
        {
            message: "The peat-cutter gives you a stone he found a man's height down in the peat, purple and clear",
            rewards: {items: [{item: "Radiant amethyst", count: 1}]},
        },
        {
            message: "The bog witch calls you her apprentice, in front of the frogs",
            rewards: {achievements: ["Witch's apprentice"]},
        },
    ],
};

const market_neighbours = {
    "Mirefen": ["Swamp"],
};

const market_demand = {
    //the fen grows what the alchemists of the town want, and wants what doesn't rot
    "Mirefen": [
        {tags: ["fen goods"], multiplier: 0.8},
        {material_types: ["metal", "raw metal"], multiplier: 1.2},
    ],
    "Town": [{tags: ["fen goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted mirefen"] = new Memory({
        name: "memory charted mirefen name",
        description: "memory charted mirefen desc",
    });
    memories["The witch's punt"] = new Memory({
        //from the witch ("punt"); in a later life, the tribe's "call for the witch's punt" opens the way without the Sunken grove's clears
        name: "memory witch punt name",
        description: "memory witch punt desc",
    });
    memories["The Mire-mother"] = new Memory({
        //from beating the guardian; in a later life, the witch opens the drowned keep at once ("mother remember")
        name: "memory mire-mother name",
        description: "memory mire-mother desc",
    });
    memories["The rot bloom"] = new Memory({
        name: "memory rot bloom name",
        description: "memory rot bloom desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Fen-strider"] = new Achievement({
        //every secret of Mirefen charted
        name: "achievement fen-strider name",
        description: "achievement fen-strider desc",
        title: "achievement fen-strider title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Mire-breaker"] = new Achievement({
        //the region's guardian
        name: "achievement mire-breaker name",
        description: "achievement mire-breaker desc",
        title: "achievement mire-breaker title",
        bonuses: {
            xp_multipliers: {
                "Poison resistance": 1.15,
            }
        }
    });
    achievements["Witch's apprentice"] = new Achievement({
        //Mirefen reputation 1000
        name: "achievement witch's apprentice name",
        description: "achievement witch's apprentice desc",
        title: "achievement witch's apprentice title",
        bonuses: {
            xp_multipliers: {
                Alchemy: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Material, UsableItem, Artifact}) {
    item_templates["Peat"] = new Material({
        //a fuel, like coal: any recipe that takes a "coal" takes it
        name: "Peat",
        description: "A brick of dark, fibrous peat cut out of the fen and dried. It burns slow and hot, with a smell of smoke and old leaves",
        value: 5,
        material_type: "coal",
    });
    item_templates["Witch-moss"] = new OtherItem({
        name: "Witch-moss",
        description: "A grey-green moss that grows only on the peat of the fen, and drinks poisons out of the water around it. The witch swears by it",
        value: 160,
        tags: {"fen goods": true},
    });
    item_templates["Rotbloom spores"] = new OtherItem({
        //the rot bloom's (world event) and the Mire-mother's
        name: "Rotbloom spores",
        description: "A pinch of yellow spores from the flowers that bloom on the fen once a year. Breathed, they rot you from inside; brewed right, they cure rot",
        value: 600,
        tags: {"fen goods": true},
    });
    //loot
    item_templates["Leech oil"] = new OtherItem({
        name: "Leech oil",
        description: "A phial of dark oil pressed out of a bog leech. The alchemists of the town put it in their salves to make the blood flow",
        value: 380,
        tags: {"fen goods": true},
    });
    item_templates["Lurker hide"] = new OtherItem({
        name: "Lurker hide",
        description: "The brown, warty hide of a peat lurker, which never dries and never quite stops smelling of the fen",
        value: 560,
        tags: {"fen goods": true},
    });
    item_templates["Drowned iron"] = new OtherItem({
        name: "Drowned iron",
        description: "A piece of armour from a soldier of the drowned keep, black with three hundred years of peat water, and somehow not rusted",
        value: 480,
    });
    item_templates["Corpse candle"] = new OtherItem({
        name: "Corpse candle",
        description: "The pale, waxy heart of a corpse light, which still glows faintly green. The witch makes her lamps of them",
        value: 640,
        tags: {"fen goods": true},
    });
    item_templates["Drowned crest"] = new OtherItem({
        name: "Drowned crest",
        description: "The crest of a knight of the drowned keep, a silver heron on a black shield, from a house nobody remembers",
        value: 780,
    });
    item_templates["Mourning veil"] = new OtherItem({
        name: "Mourning veil",
        description: "A veil of black lace from a drowned lady, wet and cold, that never tears",
        value: 980,
    });
    //the witch's draught: cleanses, and the fen's rot doesn't take you for a while
    item_templates["Witch's draught"] = new UsableItem({
        name: "Witch's draught",
        description: "A muddy brown draught that tastes like the fen smells, which is the point. It purges every poison and sickness, and for an hour, the rot finds nothing to eat",
        value: 1100,
        cleanses: true,
        effects: [{effect: "Fen ward", duration: 60}],
    });
    //the guardian's trophy
    item_templates["Mire-mother's heart"] = new Artifact({
        name: "Mire-mother's heart",
        description: "The heart of the Mire-mother, a black stone as big as a fist that still beats once an hour, and fills the hand that holds it with the fen's slow strength",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            max_health: {
                multiplier: 1.08,
            },
            health_regeneration_flat: {
                flat: 20,
            },
            stamina_efficiency: {
                multiplier: 1.05,
            },
        }
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Fen ward"] = new ActiveEffect({
        //the witch's draught
        name: "Fen ward",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 30},
                stamina_efficiency: {multiplier: 1.1},
            }
        },
        tags: {"buff": true},
        group_tags: {fen_ward: 1},
    });
    effect_templates["Bog rot"] = new ActiveEffect({
        //the peat lurker's and the Mire-mother's bite
        name: "Bog rot",
        effects: {
            stats: {
                health_loss_flat: {flat: -40},
                stamina_efficiency: {multiplier: 0.85},
            }
        },
        tags: {"debuff": true},
        group_tags: {bog_rot: 1},
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["bog witch"] = new DialogueComponent({
        //the fen, the punt, her brews, her cauldron and the Mire-mother
        name: "bog witch",
        description: "bog witch description",
        textlines: {
            "hello": new Textline({
                name: "bog witch hello",
                text: "bog witch hello answ",
                rewards: {
                    textlines: [{dialogue: "bog witch", lines: ["fen", "punt", "brews", "keep"]}],
                },
                locks_lines: ["hello"],
            }),
            "fen": new Textline({
                name: "bog witch fen",
                text: "bog witch fen answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Mirefen": 20},
                },
                locks_lines: ["fen"],
            }),
            "punt": new Textline({
                name: "bog witch punt",
                text: "bog witch punt answ",
                is_unlocked: false,
                rewards: {
                    memories: ["The witch's punt"],
                },
                locks_lines: ["punt"],
            }),
            "brews": new Textline({
                name: "bog witch brews",
                text: "bog witch brews answ",
                is_unlocked: false,
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Witch's draught"}],
                    reputation: {"Mirefen": 20},
                },
                locks_lines: ["brews"],
            }),
            "keep": new Textline({
                name: "bog witch keep",
                text: "bog witch keep answ",
                is_unlocked: false,
                locks_lines: ["keep"],
            }),
            "cauldron": new Textline({
                //once the fen trusts the hero (reputation 300)
                name: "bog witch cauldron",
                text: "bog witch cauldron answ",
                display_conditions: {reputation: {"Mirefen": 300}},
                rewards: {
                    crafting: ["Bog witch's house"],
                },
                locks_lines: ["cauldron"],
            }),
            "mother": new Textline({
                //3 clears of the drowned chapel
                name: "bog witch mother",
                text: "bog witch mother answ",
                is_unlocked: false,
                locks_lines: ["mother", "mother remember"],
            }),
            "mother remember": new Textline({
                //a later life (memory "The Mire-mother"): the witch opens the drowned keep and the Mire-mother's pool at once
                name: "bog witch mother remember",
                text: "bog witch mother remember answ",
                display_conditions: {regression: {memories: {all: ["The Mire-mother"]}}},
                rewards: {
                    locations: [{location: "Wisp marsh"}, {location: "Drowned gate"}, {location: "Drowned halls"}, {location: "Drowned chapel"},
                                {location: "Fight the Mire-mother"}],
                },
                locks_lines: ["mother remember", "mother"],
            }),
        },
    });

    dialogues["peat-cutter"] = new DialogueComponent({
        name: "peat-cutter",
        description: "peat-cutter description",
        textlines: {
            "hello": new Textline({
                name: "peat-cutter hello",
                text: "peat-cutter hello answ",
                rewards: {
                    textlines: [{dialogue: "peat-cutter", lines: ["peat", "bloom"]}],
                },
                locks_lines: ["hello"],
            }),
            "peat": new Textline({
                name: "peat-cutter peat",
                text: "peat-cutter peat answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Digging: 400},
                    reputation: {"Mirefen": 20},
                },
                locks_lines: ["peat"],
            }),
            "bloom": new Textline({
                name: "peat-cutter bloom",
                text: "peat-cutter bloom answ",
                is_unlocked: false,
                locks_lines: ["bloom"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Bog witch"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Witch-moss", count: [3, 8]}),
                new TradeItem({item_name: "Peat", count: [10, 30]}),
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Witch's draught", count: [1, 3], chance: 0.6}),
                new TradeItem({item_name: "Rotbloom spores", count: [1, 2], chance: 0.3}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["bog witch"] = new TraderComponent({
        inventory_template: "Bog witch",
        is_unlocked: true,
        trade_text: "Look at the witch's jars",
        profit_margin: 1.4,
    });
}

const npcs = [
    {id: "bogWitch", name: "bog witch", dialogue: "bog witch", trader: "bog witch"},
    {id: "peatCutter", name: "peat-cutter", dialogue: "peat-cutter"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationCrafting, LocationGatheringActivity, GameAction, config}) {
    locations["Bog witch's house"] = new SafeLocation({
        connected_locations: [{location: locations["Swampland tribe"], custom_text: "Pole the punt back to the [Swampland tribe]", travel_time: 1440}],
        description: "A crooked house on stilts of black bog oak, in the middle of the fen, with frogs on the roof, jars in every window, and a cauldron "
                    + "bubbling on the porch. The fog never quite lifts, and somewhere out in it, something always splashes",
        name: "Bog witch's house",
        region: "Mirefen",
        market_region: "Mirefen",
        is_unlocked: false,
        npcs: ["bogWitch", "peatCutter"],
        housing: new LocationHousing({
            is_unlocked: true,
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text hammock",
        }),
        crafting: new LocationCrafting({
            //the witch's cauldron: lent to those the fen trusts ("cauldron", Mirefen reputation 300)
            is_unlocked: false,
            use_text: "craft witch cauldron",
            tiers: {
                alchemy: 6,
                cooking: 2,
            },
        }),
        getBackgroundNoises: function() {
            return ["*The cauldron on the porch bubbles and burps*", "*A hundred frogs sing, then stop all at once*", "*Something big splashes out in the fog*", "*The witch hums to her jars*"];
        },
        is_under_roof: true,
        temperature_range_modifier: 0.5,
    });
    //the witch's punt (docs/world.md, W10): for friends of the tribe, or a body that the rot can't take, or a hero who remembers how to call it
    locations["Swampland tribe"].connected_locations.push({location: locations["Bog witch's house"], custom_text: "Take the witch's punt into the fen, to the [Bog witch's house]",
        travel_time: 1440, azimuth: 200,
        start_conditions: {reputation: {Swamp: config.mirefen_swamp_reputation}},
        alternative_conditions: [{skills: {"Poison resistance": config.mirefen_poison_resistance}}, {regression: {memories: {all: ["The witch's punt"]}}}],
        conditions_text: `the witch's punt only comes for friends of the tribe (Swamp reputation ${config.mirefen_swamp_reputation}), and only a body hardened to poisons `
                       + `(Poison resistance ${config.mirefen_poison_resistance}) could wade through the rot without it`});
    //the Sunken grove's third clear shows the punt (the witch's house is unlocked; the way still needs the tribe's trust)
    locations["Sunken grove"].rewards_with_clear_requirement.push({
        required_clear_count: 3,
        locations: [{location: "Bog witch's house"}],
        rumours: ["Mirefen"],
        messages: ["Among the dead trees at the far edge of the grove, a flat-bottomed punt waits on the black water, with a pole in it and nobody to pole it. The tribe's hunters say it's the bog witch's, and that it comes for her friends"],
    });
    //the rot bloom (world event) drifts into the grove: it's closed while the fen blooms
    locations["Sunken grove"].getAvailabilityComponent().start_conditions = [{world_events: {inactive: "The rot bloom"}}];
    locations["Swampland tribe"].actions = {
        ...(locations["Swampland tribe"].actions || {}),
        //a later life (memory "The witch's punt"): the hero knows how to call the punt, and needs no clears of the Sunken grove
        "call for the witch's punt": new GameAction({
            action_id: "call for the witch's punt",
            starting_text: "Call for the witch's punt",
            description: "You remember what the witch told you: three knocks on a dead tree at the edge of the water, and her name, and the punt comes",
            action_text: "Knocking on a dead tree at the water's edge",
            success_text: "Out of the fog, poled by nobody, the witch's punt slides up to the bank and waits for you",
            display_conditions: {
                regression: {memories: {all: ["The witch's punt"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 60,
            success_chances: [1],
            rewards: {
                locations: [{location: "Bog witch's house"}],
            },
        }),
    };

    locations["Peat banks"] = new SafeLocation({
        connected_locations: [{location: locations["Bog witch's house"], custom_text: "Wade back to the [Bog witch's house]", travel_time: 60}],
        description: "Long black banks of peat rising out of the fen water, cut into steps by generations of peat-cutters, with grey moss growing on every ledge "
                    + "and the rot drifting low over the water",
        name: "Peat banks",
        region: "Mirefen",
        is_unlocked: true,
        getBackgroundNoises: function() {
            return ["*A bubble of gas breaks the surface with a sigh*", "*The peat squelches under your feet*", "*A heron takes off, slow and grey*"];
        },
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Peat banks"], custom_text: "Wade out to the [Peat banks]", travel_time: 60, azimuth: 90});
    locations["Peat banks"].activities = {
        "peat": new LocationGatheringActivity({
            activity_name: "digging",
            starting_text: "Cut peat out of the banks",
            skill_xp_per_tick: 5,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Peat", ammount: [[1, 2], [2, 4]], chance: [0.5, 1]}],
                time_period: [90, 30],
                skill_required: [20, 35],
            },
            require_tool: true,
        }),
        "witch-moss": new LocationGatheringActivity({
            activity_name: "herbalism",
            starting_text: "Gather witch-moss from the ledges",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Witch-moss", ammount: [[1, 1], [1, 2]], chance: [0.2, 0.6]}],
                time_period: [120, 40],
                skill_required: [30, 45],
            },
            require_tool: false,
        }),
        "bog amber": new LocationGatheringActivity({
            //found by exploring the banks ("The deep cut")
            activity_name: "digging",
            starting_text: "Dig in the deep cut for what the peat kept",
            skill_xp_per_tick: 7,
            is_unlocked: false,
            gained_resources: {
                resources: [
                    {name: "Peat", ammount: [[1, 2], [2, 3]], chance: [0.4, 0.8]},
                    {name: "Drowned iron", chance: [0.04, 0.12]},
                    {name: "Rotbloom spores", chance: [0.02, 0.06]},
                ],
                time_period: [120, 40],
                skill_required: [35, 50],
            },
            require_tool: true,
        }),
    };

    locations["Leech fields"] = new CombatZone({
        description: "Flooded fields where the fen's old farmers grew rice, before the war, now knee-deep in warm black water full of leeches as long as your arm",
        enemies_list: [
            {enemy: "Bog leech", weight: 2},
            {enemy: "Peat lurker", weight: 1.5},
            {enemy: "Drowned soldier", weight: 1},
            {enemy: "Bog leech", weight: 3, conditions: {world_events: {active: "The rot bloom"}}},
        ],
        types: [{type: "miasma", stage: 1, xp_gain: 6}, {type: "wet", stage: 1}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Leech fields",
        leave_text: "Wade back to dry peat",
        parent_location: locations["Bog witch's house"],
        first_reward: {
            xp: 20000,
            reputation: {"Mirefen": 30},
        },
        repeatable_reward: {
            xp: 10000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Wisp marsh"}],
            },
        ],
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Leech fields"], custom_text: "Wade into the [Leech fields]", travel_time: 45, azimuth: 150});

    locations["Wisp marsh"] = new CombatZone({
        //only at night (hours, looked at every in-game hour), when the corpse lights rise
        description: "Open marsh under the stars, where the corpse lights rise out of the water at night and float over the reeds, and the drowned follow them",
        enemies_list: [
            {enemy: "Corpse light", weight: 2},
            {enemy: "Bog leech", weight: 1},
            {enemy: "Drowned soldier", weight: 1},
        ],
        types: [{type: "dark", stage: 2, xp_gain: 6}, {type: "wet", stage: 1}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Wisp marsh",
        leave_text: "Turn your back on the lights",
        parent_location: locations["Bog witch's house"],
        start_conditions: {hours: {from: 20, to: 5}},
        first_reward: {
            xp: 22000,
            reputation: {"Mirefen": 30},
        },
        repeatable_reward: {
            xp: 11000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Drowned gate"}],
                textlines: [{dialogue: "bog witch", lines: ["keep"]}],
            },
        ],
        unlock_text: "Past the leech fields, the marsh opens under the sky, and at night, lights rise out of the water there",
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Wisp marsh"], custom_text: "Go out into the [Wisp marsh]", travel_time: 60, azimuth: 240});

    locations["Drowned gate"] = new CombatZone({
        description: "The gatehouse of a keep that sank into the fen three hundred years ago, its towers leaning out of the water, where its soldiers still stand guard",
        enemies_list: [
            {enemy: "Drowned soldier", weight: 2},
            {enemy: "Heron knight", weight: 1},
        ],
        types: [{type: "miasma", stage: 1, xp_gain: 6}, {type: "wet", stage: 1}, {type: "narrow", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned gate",
        leave_text: "Climb back out over the wall",
        parent_location: locations["Bog witch's house"],
        first_reward: {
            xp: 24000,
            reputation: {"Mirefen": 30},
        },
        repeatable_reward: {
            xp: 12000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Drowned halls"}],
            },
        ],
        unlock_text: "The witch tells you where the old keep sank, and out in the fen, you find its towers leaning out of the water",
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Drowned gate"], custom_text: "Pole out to the [Drowned gate]", travel_time: 120, azimuth: 300});

    locations["Drowned halls"] = new CombatZone({
        description: "The keep's halls, half under water, where knights in black armour walk between the pillars and corpse lights drift under the vaults",
        enemies_list: [
            {enemy: "Heron knight", weight: 2},
            {enemy: "Corpse light", weight: 1},
            {enemy: "Drowned soldier", weight: 1},
        ],
        types: [{type: "miasma", stage: 2, xp_gain: 7}, {type: "wet", stage: 1}, {type: "dark", stage: 1, xp_gain: 4}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned halls",
        leave_text: "Wade back to the gate",
        parent_location: locations["Bog witch's house"],
        first_reward: {
            xp: 26000,
            reputation: {"Mirefen": 30},
        },
        repeatable_reward: {
            xp: 13000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 2,
                locations: [{location: "Drowned chapel"}],
            },
        ],
        unlock_text: "Past the gate, the keep's halls go down under the water, and something in black armour walks in them",
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Drowned halls"], custom_text: "Go down into the [Drowned halls]", travel_time: 150, azimuth: 310});

    locations["Drowned chapel"] = new CombatZone({
        //starts over when the hero leaves it
        description: "The keep's chapel, at the bottom of the halls, where the drowned ladies of the house pray to nothing in the dark, and do not like to be interrupted",
        enemies_list: [
            {enemy: "Drowned lady", weight: 2},
            {enemy: "Heron knight", weight: 1},
        ],
        types: [{type: "miasma", stage: 2, xp_gain: 7}, {type: "wet", stage: 1}, {type: "dark", stage: 2, xp_gain: 6}],
        enemy_count: 25,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Drowned chapel",
        leave_text: "Flee back up to the halls",
        parent_location: locations["Bog witch's house"],
        resets_progress_on_leave: true,
        first_reward: {
            xp: 30000,
            reputation: {"Mirefen": 30},
        },
        repeatable_reward: {
            xp: 15000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Fight the Mire-mother"}],
                textlines: [{dialogue: "bog witch", lines: ["mother"]}],
            },
        ],
        unlock_text: "At the bottom of the halls, a chapel door stands open on the dark, and you hear praying",
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Drowned chapel"], custom_text: "Go down to the [Drowned chapel]", travel_time: 180, azimuth: 320});

    locations["Fight the Mire-mother"] = new ChallengeZone({
        //the region's guardian (A+): one fight per loop, like the other guardians; for adventurers of rank A
        description: "Under the drowned chapel, the keep's well opens on a pool as wide as a lake, and in it lies the Mire-mother, the fen's oldest thing, "
                   + "which drowned the keep when its lord tried to drain her home",
        enemy_count: 1,
        types: [{type: "miasma", stage: 2, xp_gain: 8}, {type: "wet", stage: 1}],
        enemies_list: ["The Mire-mother"],
        is_unlocked: false,
        name: "Fight the Mire-mother",
        leave_text: "Run from the pool",
        parent_location: locations["Bog witch's house"],
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 42000,
        },
        repeatable_reward: {
            items: ["Mire-mother's heart"],
            achievements: ["Mire-breaker"],
            memories: ["The Mire-mother"],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "With the drowned ladies silent, the witch tells you what sleeps under the chapel, and that it's waking",
    });
    locations["Bog witch's house"].connected_locations.push({location: locations["Fight the Mire-mother"], custom_text: "Go down the keep's well, to [the Mire-mother]", travel_time: 200});
}

function world_events({world_events, WorldEvent}) {
    world_events["The rot bloom"] = new WorldEvent({
        //three days in late summer: the fen blooms, the leeches swarm (Leech fields), and the rot drifts into the Sunken grove, which closes
        name: "world event rot bloom name",
        description: "world event rot bloom desc",
        notice_text: "world event rot bloom notice",
        witness_text: "world event rot bloom witness",
        start: {year: 999, month: 8, day: 12, hour: 6, minute: 0},
        duration: 4320,
        location_id: "Bog witch's house",
        memory: "The rot bloom",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Rotbloom spores", count: 3}]},
    });
}

function exploration({add_site}) {
    add_site("Bog witch's house", [
        {id: "witch house jars", name: "The witch's jars", kind: "lore", effort: 250,
         text: "Behind the house, a shelf of jars the witch doesn't sell: in each one, floating in green water, a little wooden doll with a name carved on its back. "
             + "Some of the names are of the tribe's people. She says they're for luck"},
        {id: "witch house sunk punt", name: "A sunken punt", kind: "item", effort: 500,
         target: [{item: "Witch's draught", count: 2}, {item: "Corpse candle", count: 1}],
         text: "Under the stilts, in the black water, an older punt sunk in the peat, with a sealed box still in it",
         rewards: {money: 3000}},
    ]);
    add_site("Peat banks", [
        {id: "peat banks bog man", name: "The bog man", kind: "lore", effort: 300,
         text: "In the face of a fresh cut, a man's face, brown as leather and perfectly kept, with a rope around his neck. The peat-cutter says the fen gives one up every "
             + "few years, and they put them back, because the fen wants them"},
        {id: "peat banks deep cut", name: "The deep cut", kind: "resource", effort: 600, target: "bog amber",
         conditions: {skills: {Digging: 30}}, conditions_text: "a digger's feel for the peat (Digging 30)",
         text: "Past the last of the cut banks, an old trench as deep as a house, where the peat is so old it has turned almost to coal, and things are buried in it"},
        {id: "peat banks war chest", name: "The keep's war chest", kind: "item", effort: 1200, deep: true,
         conditions: {skills: {"Poison resistance": 30}}, conditions_text: "a body that can breathe the rot at the bottom of the cut (Poison resistance 30)",
         target: [{item: "Radiant amethyst", count: 1}, {item: "Drowned crest", count: 2}],
         text: "At the very bottom of the deep cut, where the rot pools like water, an iron chest with a silver heron on its lid: the drowned keep's pay, never paid",
         rewards: {money: 9000}},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the witch's commissions: what her brews need
        id: "bog witch",
        name: "board bog witch",
        location_id: "Bog witch's house",
        npc_id: "bogWitch",
        region: "Mirefen",
        refresh: "commission",
        conditions: {skills: {Alchemy: 20}},
        gifts: [{items: [{item: "Witch's draught", count: 2}]}, {items: [{item: "Rotbloom spores", count: 2}]}, {items: [{item: "Radiant amethyst", count: 1}]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Mirefen": 5}, ...data, board: "bog witch", kind: "deliver"});
    commission({id: "witch moss", target: {item: "Witch-moss"}, count: [5, 10], conditions: {skills: {Alchemy: 20}}});
    commission({id: "witch leech oil", target: {item: "Leech oil"}, count: [3, 6], conditions: {skills: {Alchemy: 25}}});
    commission({id: "witch corpse candles", target: {item: "Corpse candle"}, count: [2, 4], conditions: {skills: {Alchemy: 30}}});

    //the Adventurers' guild posts the fen's bounties on the witch's porch
    add_board(new ContractBoard({
        id: "Adventurers' guild (Mirefen)",
        name: "board guild mirefen",
        location_id: "Bog witch's house",
        guild_id: "Adventurer",
        region: "Mirefen",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Mirefen": 5}, ...data, board: "Adventurers' guild (Mirefen)"});
    guild({id: "guild fen leeches", rank: 5, kind: "kill", target: {enemies: ["Bog leech", "Peat lurker"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 400}});
    guild({id: "guild fen lights", rank: 5, kind: "kill", target: {enemies: ["Corpse light"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild fen keep", rank: 5, kind: "kill", target: {enemies: ["Drowned soldier", "Heron knight"]}, count: [6, 12], per_unit: {money: 1600, guild_xp: 420}});
    guild({id: "guild fen survey", rank: 5, kind: "survey", target: {region: "Mirefen"}, count: [2, 4], per_unit: {money: 1000, guild_xp: 120}});
    guild({id: "guild bounty drowned lady", rank: 5, kind: "kill", target: {enemies: ["Drowned lady"]}, count: [3, 5], per_unit: {money: 3800, guild_xp: 950}, weight: 0.3});
}

function recipes({recipes, ItemRecipe}) {
    recipes.alchemy.items["Witch's draught"] = new ItemRecipe({
        //the witch teaches it ("brews")
        name: "Witch's draught",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Witch-moss", count: 3}, {material_id: "Rotbloom spores", count: 1}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Witch's draught", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [36, 46],
        recipe_skill: "Alchemy",
    });
}

function add_worker_halls({worker_halls, WorkerHall, worker_names}) {
    //hired workers (docs/workers.md, H4): the peat cutter's kin cut the banks and gather the fen's herbs for the witch; natives of the region, faster there and heedless of its hazards
    worker_names["Mirefen"] = {
        names: ["Agnes", "Bartle", "Cress", "Dorran", "Edda", "Fenella", "Gorse", "Hob", "Isa", "Jubal", "Kelda", "Lettice"],
        family_names: ["Peatman", "Mirewell", "Sedge", "Reedley", "Turfwick", "Marshall"],
    };
    worker_halls["Peat cutters"] = new WorkerHall({
        id: "Peat cutters",
        npc: "peatCutter",
        location: "Bog witch's house",
        region: "Mirefen",
        grades: {from: "A", to: "A"},
        skills: ["Digging", "Herbalism"],
        natives: true,
        reputation_region: "Mirefen",
    });
}

export default {
    id: "Mirefen",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, dialogues, inventory_templates, traders,
    npcs, locations, world_events, exploration, contracts, recipes,
    worker_halls: add_worker_halls,
};
