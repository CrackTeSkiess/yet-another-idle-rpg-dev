"use strict";

/*
    the Unwound lands (docs/world.md, W14): past the Hollow of ages, where time has come apart around the foundry where the hourglasses were
    cast, the cracked one at the hero's belt among them; class S, the last region of the world

    the way: two days from the Hollow of ages, by the Hour's edge, shown by the Silken galleries' third clear (the threads of the aeon weavers
    lead out of the hollow into a place where the hours fray) or, in a later life, remembered ("follow the frayed threads": the memory "The
    first weaver" or "The Unwinder"); the road needs the memory "The first weaver", or a soul of class config.unwound_road_soul_class

    the twists:
    - broken time: the region is timeless (no day or night; the clock shows the stopped hour, clock_text), and Chronomancy works differently
      there: its spells cost half the mana, with half again the power and effects that last half again as long (school_bonuses, magic.js)
    - zones that replay their last fight: leaving the Fields of the last dawn or the foundry's furnace and casting floor before the clear takes
      back the last fight won there, and its enemies come again (replays_last_fight, models/location.js)
    - the Still hour, a village whose people live the same hour again and again: a mirror of the hero's loops; they remember the hero in a
      later life (memory "The Still hour": the bell-keeper's "again" line; memory "The Unwinder": the founder's "unwinder remember"), and the
      bell-keeper sees the loops
    - the hour strikes (world event, 12/11): once a year, the great clock of the Still hour tries to strike noon; mended (five aeon glasses and
      a crafter's hand, "mend the great clock"), it strikes, and the village lives one new hour; otherwise the hour is lost ("The lost hour",
      three days: the dawn over the fields goes out, and the hourglass-blower doesn't know the hero)

    the story: the old founder of the Hourglass foundry tells why the hero loops (her "why" line, after three clears of the casting floor):
    the founders cast the hourglasses through which the hours of the living run, and the great hourglass that held the hours of everything;
    it cracked, the Unwinder came out of the crack, and the foundry broke; the small glasses went out into the world, and the crack runs
    through the one at the hero's belt, so that its sand flows back. Beating the Unwinder doesn't mend it: the loop goes on (the memory "The
    Unwinder" changes the limbo's introduction)

    zones: the Fields of the last dawn (S−), the Broken orrery (S, constructs), the Hourglass foundry in three parts (the outer foundry, the
    furnace of hours, the casting floor: S, S+), and the guardian, the Unwinder (S+), for adventurers of rank A

    the creatures are in data/bestiary/unwound_lands.js; the texts are in the "unwound_lands" section of locales/english.js
*/

const hour_strikes = "The hour strikes";
const lost_hour = "The lost hour";

const region = {
    id: "Unwound lands",
    name: "region unwound lands name",
    description: "region unwound lands desc",
    classes: {from: "S", to: "S"},
    hub: "Still hour",
    first_visit_souls: true,
    timeless: true,
    clock_text: "clock unwound lands",
    //broken time: Chronomancy is cheaper and stronger there
    school_bonuses: {Chronomancy: {mana_cost: 0.5, power: 1.5, duration: 1.5}},
    //hired workers (docs/workers.md) can't be sent there
    closed_to_workers: "workers closed unwound lands",
    climate: {
        //no seasons, no days: the air of one mild grey morning, always, and it never rains
        temperature: 2,
        season_scale: 0,
        day_scale: 0,
        dry: true,
    },
    charted_memory: "Charted unwound lands",
    charted_achievement: "Timekeeper",
    achievements: ["Timekeeper", "Unwound", "Hour-friend"],
};

const reputation_tiers = {
    "Unwound lands": [
        {
            message: "The people of the Still hour say your name before you've said it, as if they had always known it. The time-scholar leaves three of her tonics at the inn for you",
            rewards: {items: [{item: "Hourglass tonic", count: 3}]},
        },
        {
            message: "The hourglass-blower says her furnace has decided you belong to the hour: she would lend you her glasshouse, if you asked",
        },
        {
            message: "The bell-keeper gives you an amethyst that was in the great clock's works when it stopped, and that has been humming the same note ever since",
            rewards: {items: [{item: "Aeonic amethyst", count: 1}]},
        },
        {
            message: "For the first time in a thousand years, the people of the Still hour change one thing in their hour: they all stop, and turn, and bow to you",
            rewards: {achievements: ["Hour-friend"]},
        },
    ],
};

const market_neighbours = {
    "Unwound lands": ["Town"],
};

const market_demand = {
    //the stopped hour has sand and glass and time, and wants what grows where time passes
    "Unwound lands": [
        {tags: ["aeon goods"], multiplier: 0.8},
        {tags: ["food"], multiplier: 1.3},
    ],
    "Town": [{tags: ["aeon goods"], multiplier: 1.3}],
};

function memories({memories, Memory}) {
    memories["Charted unwound lands"] = new Memory({
        name: "memory charted unwound lands name",
        description: "memory charted unwound lands desc",
    });
    memories["The Still hour"] = new Memory({
        //the bell-keeper's "hello": in a later life, the people of the Still hour remember the hero (the "again" lines)
        name: "memory still hour name",
        description: "memory still hour desc",
    });
    memories["The Unwinder"] = new Memory({
        //from beating the guardian; the limbo's introduction says why the sand flows back, the founder opens the foundry at once ("unwinder
        //remember"), and the frayed threads can be followed out of the Hollow of ages without the galleries
        name: "memory unwinder name",
        description: "memory unwinder desc",
        limbo_intro: "limbo intro unwound",
    });
    memories["The hour strikes"] = new Memory({
        name: "memory hour strikes name",
        description: "memory hour strikes desc",
    });
    memories["The lost hour"] = new Memory({
        name: "memory lost hour name",
        description: "memory lost hour desc",
    });
}

function achievements({achievements, Achievement}) {
    achievements["Timekeeper"] = new Achievement({
        //every secret of the Unwound lands charted
        name: "achievement timekeeper name",
        description: "achievement timekeeper desc",
        title: "achievement timekeeper title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
            }
        }
    });
    achievements["Unwound"] = new Achievement({
        //the region's guardian, the last of the world
        name: "achievement unwound name",
        description: "achievement unwound desc",
        title: "achievement unwound title",
        bonuses: {
            xp_multipliers: {
                Chronomancy: 1.15,
                Spellcasting: 1.05,
            }
        }
    });
    achievements["Hour-friend"] = new Achievement({
        //Unwound lands reputation 1000
        name: "achievement hour-friend name",
        description: "achievement hour-friend desc",
        title: "achievement hour-friend title",
        bonuses: {
            xp_multipliers: {
                Chronomancy: 1.1,
                Smelting: 1.1,
            }
        }
    });
}

function items({item_templates, OtherItem, Material, UsableItem, Artifact, Amulet, Book, BookData, book_stats}) {
    item_templates["Aeon sand"] = new OtherItem({
        //dug at the Hour's edge, where the frayed hours settle, and from the creatures of the lands; the aeon glass's sand
        name: "Aeon sand",
        description: "A fine grey sand that falls upwards if you don't close your hand on it, made of the hours that leaked out of the foundry when it broke",
        value: 320,
        tags: {"aeon goods": true},
    });
    item_templates["Aeon glass"] = new OtherItem({
        //the clock-mender teaches it ("glass"): aeon sand melted with potash, at a smelting station; the great clock's glass
        name: "Aeon glass",
        description: "Aeon sand melted into a glass as clear as air, which holds the hour it was made in: look into it, and you see the light of that moment, still",
        value: 1300,
        tags: {"aeon goods": true},
    });
    //loot
    item_templates["Hourmoth wing"] = new OtherItem({
        name: "Hourmoth wing",
        description: "A grey wing of an hourmoth, dusted with sand that falls off it upwards. Whatever it brushes feels a little older",
        value: 1200,
    });
    item_templates["Echo hound fang"] = new OtherItem({
        name: "Echo hound fang",
        description: "A fang of an echo hound, that bites a moment before your fingers close on it",
        value: 1200,
    });
    item_templates["Dawn sigil"] = new OtherItem({
        name: "Dawn sigil",
        description: "A badge of gilt bronze in the shape of a rising sun, worn by the knights who fell in the battle of the last dawn, still warm from a sun that never rose",
        value: 1250,
    });
    item_templates["Aeon shell"] = new OtherItem({
        name: "Aeon shell",
        description: "A plate of an aeon tortoise's shell, grey stone grown in rings, one for every century the tortoise has lived",
        value: 1400,
        tags: {"aeon goods": true},
    });
    item_templates["Brass moon shard"] = new OtherItem({
        name: "Brass moon shard",
        description: "A curved shard of a brass moon of the broken orrery, engraved with part of a sea that doesn't exist",
        value: 1400,
        tags: {"aeon goods": true},
    });
    item_templates["Orrery gear"] = new OtherItem({
        name: "Orrery gear",
        description: "A gear of brass and blue enamel from an orrery warden, which goes on turning slowly in your palm, as if it were still in the works",
        value: 1450,
        tags: {"aeon goods": true},
    });
    item_templates["Sandglass heart"] = new OtherItem({
        name: "Sandglass heart",
        description: "The heart of a sandglass golem: a little hourglass of thick glass that turns itself over whenever its sand runs out",
        value: 1500,
        tags: {"aeon goods": true},
    });
    item_templates["Founder's seal"] = new OtherItem({
        name: "Founder's seal",
        description: "A founder's seal of black iron, with the mark of the foundry on it: an hourglass inside a circle. The hourglass on it is cracked",
        value: 1800,
    });
    item_templates["Wraith sand"] = new OtherItem({
        name: "Wraith sand",
        description: "A handful of what an aeon wraith was, caught in a jar: sand that glitters with the lights of a thousand moments, none of them yours",
        value: 1800,
    });
    //the time-scholar's tonic, and the hourglass-blower's pendant
    item_templates["Hourglass tonic"] = new UsableItem({
        name: "Hourglass tonic",
        description: "A tonic of aeon sand and hourmoth dust, which the people of the Still hour drink when they want their one hour to last. For an hour, you're a little quicker than the moment",
        value: 900,
        effects: [{effect: "Unhurried", duration: 60}],
    });
    item_templates["Pocket hourglass"] = new Amulet({
        //the hourglass-blower teaches it ("pendant")
        name: "Pocket hourglass",
        value: 4800,
        item_tier: 7,
        description: "A little hourglass of aeon glass on a chain of gold, whose sand you can stop with a thought. It doesn't crack, unlike some",
        stats: {
            attack_speed: {
                multiplier: 1.04,
            },
            magic: {
                multiplier: 1.05,
            },
        }
    });
    //the guardian's trophy and the founder's daybook
    item_templates["Unwinder's mainspring"] = new Artifact({
        name: "Unwinder's mainspring",
        description: "A spring of black glass that was coiled in the Unwinder's heart, and that still tries to uncoil in your hand. Whoever carries it is never quite where time expects them",
        value: 3000,
        tags: {unique: true, unsellable: true},
        stats: {
            attack_speed: {
                multiplier: 1.08,
            },
            agility: {
                multiplier: 1.06,
            },
            magic: {
                multiplier: 1.06,
            },
        }
    });
    item_templates["Founder's daybook"] = new Book({
        //found by the Unwinder; read, it teaches what the founders knew of time (book_stats below)
        name: "Founder's daybook",
        description: "The daybook of the first founder of the Hourglass foundry, written in a hand that slants backwards: how the hours of the living are cast, and how they come undone",
        value: 70000,
        additional_description: "Chronomancy xp is 25% higher, Spellcasting xp 10% higher, and Smelting xp 10% higher",
    });
    book_stats["Founder's daybook"] = new BookData({
        required_time: 1440,
        literacy_xp_rate: 8,
        bonuses: {
            xp_multipliers: {
                Chronomancy: 1.25,
                Spellcasting: 1.1,
                Smelting: 1.1,
            },
        },
    });
}

function effects({effect_templates, ActiveEffect}) {
    effect_templates["Unhurried"] = new ActiveEffect({
        //the hourglass tonic
        name: "Unhurried",
        description: "Your moments last a little longer than everyone else's",
        effects: {
            stats: {
                attack_speed: {multiplier: 1.06},
                agility: {multiplier: 1.05},
            }
        },
        group_tags: {unhurried: 1},
        tags: {"buff": true},
    });
    effect_templates["Lost moments"] = new ActiveEffect({
        //the aeon wraiths'
        name: "Lost moments",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.88},
                agility: {multiplier: 0.9},
            }
        },
        tags: {"debuff": true},
        group_tags: {lost_moments: 1},
    });
    effect_templates["Unwound hours"] = new ActiveEffect({
        //the Unwinder's
        name: "Unwound hours",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.8},
                agility: {multiplier: 0.85},
                health_loss_flat: {flat: -40},
            }
        },
        tags: {"debuff": true},
        group_tags: {unwound_hours: 1},
    });
}

function spells({spells, Spell, cast_conditions}) {
    spells["Rewind"] = new Spell({
        //the time-scholar teaches it to an awakened hero with Chronomancy 35: the last moments of the fight undo themselves, and the wounds
        //dealt in them; cheaper and stronger in the Unwound lands, like all of Chronomancy
        name: "spell rewind name",
        description: "spell rewind desc",
        school: "Chronomancy",
        combat: true,
        mana_cost: 45,
        cooldown: 7,
        required: {regression: {loops: {at_least: 1}}},
        required_text: "spell chronomancy required",
        cast_condition: cast_conditions.health_below,
        heal: {power: 8},
        xp: 10,
    });
}

function dialogues({dialogues, DialogueComponent, Textline}) {
    dialogues["bell-keeper"] = new DialogueComponent({
        //the keeper of the Still hour's bell, its eldest: the hour, the village, and the hero's loops
        name: "bell-keeper",
        description: "bell-keeper description",
        textlines: {
            "hello": new Textline({
                name: "bell-keeper hello",
                text: "bell-keeper hello answ",
                rewards: {
                    textlines: [{dialogue: "bell-keeper", lines: ["hour", "village"]}],
                    memories: ["The Still hour"],
                },
                locks_lines: ["hello", "again"],
            }),
            "again": new Textline({
                //a later life (memory "The Still hour"): the bell-keeper remembers the hero, as the whole village does
                name: "bell-keeper again",
                text: "bell-keeper again answ",
                display_conditions: {regression: {memories: {all: ["The Still hour"]}}},
                rewards: {
                    reputation: {"Unwound lands": 40},
                },
                locks_lines: ["again", "hello", "hour", "village"],
            }),
            "hour": new Textline({
                name: "bell-keeper hour",
                text: "bell-keeper hour answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["hour"],
            }),
            "village": new Textline({
                name: "bell-keeper village",
                text: "bell-keeper village answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["village"],
            }),
            "mirror": new Textline({
                //a hero who has lived a few lives: the bell-keeper sees the loops in them, as in the village's hour
                name: "bell-keeper mirror",
                text: "bell-keeper mirror answ",
                display_conditions: {regression: {loops: {at_least: 3}}},
                rewards: {
                    skill_xp: {Meditation: 800},
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["mirror"],
            }),
            "strike": new Textline({
                //while the hour strikes: what the clock needs
                name: "bell-keeper strike",
                text: "bell-keeper strike answ",
                display_conditions: {world_events: {active: hour_strikes}},
                locks_lines: ["strike"],
            }),
        },
    });

    dialogues["clock-mender"] = new DialogueComponent({
        //the mender of the Still hour's great clock: the clock, aeon glass, and the mending
        name: "clock-mender",
        description: "clock-mender description",
        textlines: {
            "hello": new Textline({
                name: "clock-mender hello",
                text: "clock-mender hello answ",
                rewards: {
                    textlines: [{dialogue: "clock-mender", lines: ["clock"]}],
                },
                locks_lines: ["hello"],
            }),
            "clock": new Textline({
                //opens the mending of the great clock (an action of the Still hour)
                name: "clock-mender clock",
                text: "clock-mender clock answ",
                is_unlocked: false,
                rewards: {
                    actions: [{location: "Still hour", action: "mend the great clock"}],
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["clock"],
            }),
            "glass": new Textline({
                //for a smelter who can melt it
                name: "clock-mender glass",
                text: "clock-mender glass answ",
                display_conditions: {skills: {Smelting: 40}},
                rewards: {
                    recipes: [{category: "smelting", subcategory: "items", recipe_id: "Aeon glass"}],
                },
                locks_lines: ["glass"],
            }),
        },
    });

    dialogues["old founder"] = new DialogueComponent({
        //the last founder of the Hourglass foundry, who left it when it broke: the foundry, the hourglass at the hero's belt, and why the hero loops
        name: "old founder",
        description: "old founder description",
        textlines: {
            "hello": new Textline({
                name: "old founder hello",
                text: "old founder hello answ",
                rewards: {
                    textlines: [{dialogue: "old founder", lines: ["foundry", "hourglass"]}],
                },
                locks_lines: ["hello"],
            }),
            "foundry": new Textline({
                name: "old founder foundry",
                text: "old founder foundry answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["foundry"],
            }),
            "hourglass": new Textline({
                //the cracked hourglass at the hero's belt is one of the foundry's
                name: "old founder hourglass",
                text: "old founder hourglass answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Chronomancy: 800},
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["hourglass"],
            }),
            "why": new Textline({
                //3 clears of the casting floor: why the hero loops, and what waits at the heart of the foundry
                name: "old founder why",
                text: "old founder why answ",
                is_unlocked: false,
                rewards: {
                    locations: [{location: "Fight the Unwinder"}],
                    reputation: {"Unwound lands": 30},
                },
                locks_lines: ["why", "unwinder remember"],
            }),
            "after": new Textline({
                //the Unwinder beaten: the loop goes on
                name: "old founder after",
                text: "old founder after answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Unwound lands": 30},
                },
                locks_lines: ["after"],
            }),
            "unwinder remember": new Textline({
                //a later life (memory "The Unwinder"): the founder knows the hero, and opens the foundry at once
                name: "old founder unwinder remember",
                text: "old founder unwinder remember answ",
                display_conditions: {regression: {memories: {all: ["The Unwinder"]}}},
                rewards: {
                    locations: [{location: "Broken orrery"}, {location: "Outer foundry"}, {location: "Furnace of hours"}, {location: "Casting floor"},
                                {location: "Fight the Unwinder"}],
                },
                locks_lines: ["unwinder remember", "why"],
            }),
        },
    });

    dialogues["hourglass-blower"] = new DialogueComponent({
        //the Still hour's glassblower, who blows the village's hourglasses: the trade, the pendant, and her glasshouse
        name: "hourglass-blower",
        description: "hourglass-blower description",
        textlines: {
            "hello": new Textline({
                name: "hourglass-blower hello",
                text: "hourglass-blower hello answ",
                rewards: {
                    textlines: [{dialogue: "hourglass-blower", lines: ["sand"]}],
                },
                locks_lines: ["hello"],
            }),
            "sand": new Textline({
                name: "hourglass-blower sand",
                text: "hourglass-blower sand answ",
                is_unlocked: false,
                rewards: {
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["sand"],
            }),
            "pendant": new Textline({
                //for a crafter who can make it
                name: "hourglass-blower pendant",
                text: "hourglass-blower pendant answ",
                display_conditions: {skills: {Crafting: 42}},
                rewards: {
                    recipes: [{category: "crafting", subcategory: "items", recipe_id: "Pocket hourglass"}],
                },
                locks_lines: ["pendant"],
            }),
            "glasshouse": new Textline({
                //once the hour trusts the hero (reputation 300)
                name: "hourglass-blower glasshouse",
                text: "hourglass-blower glasshouse answ",
                display_conditions: {reputation: {"Unwound lands": 300}},
                rewards: {
                    crafting: ["Still hour"],
                },
                locks_lines: ["glasshouse", "furnace"],
            }),
            "furnace": new Textline({
                //or a smelter good enough to be trusted with it at once (Smelting 45)
                name: "hourglass-blower furnace",
                text: "hourglass-blower furnace answ",
                display_conditions: {skills: {Smelting: 45}},
                rewards: {
                    crafting: ["Still hour"],
                },
                locks_lines: ["glasshouse", "furnace"],
            }),
        },
    });

    dialogues["time-scholar"] = new DialogueComponent({
        //a chronomancer who came to study the Still hour and stayed in it: Rewind, and the tonic
        name: "time-scholar",
        description: "time-scholar description",
        textlines: {
            "hello": new Textline({
                name: "time-scholar hello",
                text: "time-scholar hello answ",
                rewards: {
                    textlines: [{dialogue: "time-scholar", lines: ["broken time"]}],
                },
                locks_lines: ["hello"],
            }),
            "broken time": new Textline({
                name: "time-scholar broken time",
                text: "time-scholar broken time answ",
                is_unlocked: false,
                rewards: {
                    skill_xp: {Chronomancy: 800},
                    reputation: {"Unwound lands": 20},
                },
                locks_lines: ["broken time"],
            }),
            "rewind": new Textline({
                //an awakened hero who knows some Chronomancy (docs/world.md: the Unwound lands teach it)
                name: "time-scholar rewind",
                text: "time-scholar rewind answ",
                display_conditions: {magic: {awakened: true, lacks_spells: ["Rewind"]}, skills: {Chronomancy: 35}},
                rewards: {
                    spells: ["Rewind"],
                },
                locks_lines: ["rewind"],
            }),
            "tonic": new Textline({
                //for an alchemist who can make it
                name: "time-scholar tonic",
                text: "time-scholar tonic answ",
                display_conditions: {skills: {Alchemy: 38}},
                rewards: {
                    recipes: [{category: "alchemy", subcategory: "items", recipe_id: "Hourglass tonic"}],
                },
                locks_lines: ["tonic"],
            }),
        },
    });
}

function inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) {
    inventory_templates["Hourglass-blower"] = [
        new TradeItemGroup({
            items: [
                new TradeItem({item_name: "Aeon sand", count: [4, 10]}),
                new TradeItem({item_name: "Glass phial", count: [5, 10]}),
                new TradeItem({item_name: "Potash", count: [4, 8]}),
                new TradeItem({item_name: "Hourglass tonic", count: [1, 3], chance: 0.7}),
                new TradeItem({item_name: "Aeon glass", count: [1, 2], chance: 0.4}),
                new TradeItem({item_name: "Pocket hourglass", count: [1], quality: [80, 120], chance: 0.3}),
            ],
        }),
    ];
}

function traders({traders, TraderComponent}) {
    traders["hourglass-blower"] = new TraderComponent({
        inventory_template: "Hourglass-blower",
        is_unlocked: true,
        trade_text: "Look at the hourglass-blower's wares",
        profit_margin: 1.5,
        //the lost hour: she doesn't know the hero for three days
        display_conditions: {world_events: {inactive: lost_hour}},
    });
}

const npcs = [
    {id: "bellKeeper", name: "bell-keeper", dialogue: "bell-keeper"},
    {id: "clockMender", name: "clock-mender", dialogue: "clock-mender"},
    {id: "oldFounder", name: "old founder", dialogue: "old founder"},
    {id: "hourglassBlower", name: "hourglass-blower", dialogue: "hourglass-blower", trader: "hourglass-blower"},
    {id: "timeScholar", name: "time-scholar", dialogue: "time-scholar"},
];

function locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationCrafting, LocationGatheringActivity, GameAction, config}) {
    locations["Hour's edge"] = new SafeLocation({
        connected_locations: [{location: locations["Hollow of ages"], custom_text: "Go back down the frayed road to the [Hollow of ages]", travel_time: 1440}],
        description: "The place where the hours begin to fray: a grey plain at the end of the road out of the Hollow of ages, where the shadows point every way at once, "
                   + "a bird hangs in the air without beating its wings, and sand drifts upwards off the dunes into a sky without a sun",
        name: "Hour's edge",
        region: "Unwound lands",
        is_unlocked: false,
        getBackgroundNoises: function() {
            return ["*A gust of wind blows, then blows again, the same gust*", "*Sand hisses as it falls upwards off a dune*",
                    "*Somewhere, a clock ticks twice and stops*"];
        },
    });
    //the frayed road: two days out of the Hollow of ages, for a hero who beat the first weaver, or whose soul has grown strong enough
    locations["Hollow of ages"].connected_locations.push({location: locations["Hour's edge"], custom_text: "Follow the frayed road out of the hollow to the [Hour's edge]",
        travel_time: 1440,
        start_conditions: {regression: {memories: {all: ["The first weaver"]}}},
        alternative_conditions: [{regression: {soul_class: {at_least: config.unwound_road_soul_class}}}],
        conditions_text: `a road where the hours fray, that only those who have unravelled the first weaver's web can walk (the memory "The first weaver"), or a soul of class ${config.unwound_road_soul_class}`});
    //the Silken galleries' third clear: the aeon weavers' threads lead out of the hollow, to a place where the hours fray
    locations["Silken galleries"].rewards_with_clear_requirement.push({
        required_clear_count: 3,
        locations: [{location: "Hour's edge"}],
        rumours: ["Unwound lands"],
        messages: ["At the back of the galleries, the aeon weavers' threads don't end: they run out of the hollow along a road where the dust hangs in the air without settling, towards a place where the hours fray"],
    });
    locations["Hollow of ages"].actions = {
        ...(locations["Hollow of ages"].actions || {}),
        //a later life (memory "The first weaver" or "The Unwinder"): the hero knows where the threads lead, and needs no clears of the galleries
        "follow the frayed threads": new GameAction({
            action_id: "follow the frayed threads",
            starting_text: "Follow the aeon weavers' threads out of the hollow",
            description: "You remember threads of the aeon weavers that ran out of the galleries, along a road where the hours fray",
            action_text: "Following the threads through the silk and the dust",
            success_text: "There, at the back of the galleries, the threads, running out of the hollow along a road where the dust doesn't settle",
            display_conditions: {
                regression: {memories: {any: ["The first weaver", "The Unwinder"]}},
            },
            is_unlocked: true,
            repeatable: false,
            attempt_duration: 120,
            success_chances: [1],
            rewards: {
                locations: [{location: "Hour's edge"}],
            },
        }),
    };
    locations["Hour's edge"].activities = {
        "aeon sand": new LocationGatheringActivity({
            //where the frayed hours settle
            activity_name: "digging",
            starting_text: "Dig up the aeon sand that settles in the dunes",
            skill_xp_per_tick: 6,
            is_unlocked: true,
            gained_resources: {
                resources: [{name: "Aeon sand", ammount: [[1, 2], [2, 3]], chance: [0.3, 0.8]}],
                time_period: [100, 35],
                skill_required: [35, 48],
            },
            require_tool: true,
        }),
    };

    locations["Still hour"] = new SafeLocation({
        connected_locations: [{location: locations["Hour's edge"], custom_text: "Walk back out of the stopped hour to the [Hour's edge]", travel_time: 1440}],
        description: "A village at the gate of a ruined foundry, stuck in one grey hour of one grey morning: the same baker takes the same loaf out of the same oven, the same "
                   + "child chases the same dog across the square, and over it all a great clock shows the hour before noon, and doesn't move",
        name: "Still hour",
        region: "Unwound lands",
        market_region: "Unwound lands",
        is_unlocked: false,
        npcs: ["bellKeeper", "clockMender", "oldFounder", "hourglassBlower", "timeScholar"],
        housing: new LocationHousing({
            //the Unchanging inn: the same room, the same night, by the night
            sleeping_xp_per_tick: 4,
            text_to_sleep: "sleep text unchanging inn",
            rent: {price: 1000, nights: 3},
        }),
        crafting: new LocationCrafting({
            //the hourglass-blower's glasshouse, lent at reputation 300 or to a smelter of Smelting 45
            is_unlocked: false,
            use_text: "craft still hour glasshouse",
            tiers: {
                smelting: 7,
                crafting: 7,
                alchemy: 6,
                cooking: 3,
            },
        }),
        getBackgroundNoises: function() {
            return ["*The baker opens the oven, as he did a moment ago*", "*A dog barks, and the same child laughs*", "*The great clock ticks, and its hands don't move*",
                    "*Somewhere in the ruined foundry, glass rings like a bell*"];
        },
    });
    //a day further, into the stopped hour
    locations["Hour's edge"].connected_locations.push({location: locations["Still hour"], custom_text: "Walk into the stopped hour, to the [Still hour]", travel_time: 1440, azimuth: 90});
    //the Hour's edge is found with the road: the Still hour with it
    locations["Silken galleries"].rewards_with_clear_requirement.at(-1).locations.push({location: "Still hour"});
    locations["Hollow of ages"].actions["follow the frayed threads"].rewards.locations.push({location: "Still hour"});

    locations["Still hour"].actions = {
        //the hour strikes (world event): five aeon glasses and a crafter's hand mend the great clock, and it strikes noon
        "mend the great clock": new GameAction({
            action_id: "mend the great clock",
            starting_text: "Mend the great clock with aeon glass",
            description: "The great clock of the Still hour has stood at the hour before noon for a thousand years, with its glass cracked. Five aeon glasses and a "
                       + "crafter's hand would mend its works, so that, when its day comes, it can strike",
            action_text: "Setting aeon glass into the works of the great clock",
            success_text: "You set the last glass into the works, and for a moment, the hands of the great clock tremble. The clock-mender holds her breath. They don't move, "
                        + "not yet: but when the day comes, the clock will be able to strike",
            failure_texts: {
                unable_to_begin: ["You'd need five aeon glasses to mend the great clock"],
                conditional_loss: ["The glass doesn't sit right in the works: you'd need a crafter's hand for this (Crafting 40)"],
            },
            start_conditions: {
                items_by_id: {"Aeon glass": {count: 5, remove_on_success: true}},
            },
            success_conditions: [{skills: {Crafting: 40}}],
            is_unlocked: false,
            repeatable: false,
            attempt_duration: 180,
            success_chances: [1],
            rewards: {
                flags: ["is_great_clock_mended"],
            },
        }),
    };

    //the dawn over the fields goes out while the hour is lost
    const dawn_open = {world_events: {inactive: lost_hour}};

    locations["Fields of the last dawn"] = new CombatZone({
        //broken time: leaving before the clear takes back the last fight won
        description: "Fields of grey grass under a dawn that has been breaking for a thousand years and never finished, where the battle of the last dawn is still being fought "
                   + "by those who fell in it, and moths drink the hours out of the light",
        enemies_list: [
            {enemy: "Hourmoth", weight: 1.5},
            {enemy: "Echo hound", weight: 1.5},
            {enemy: "Lingering knight", weight: 1},
            {enemy: "Aeon tortoise", weight: 0.8},
        ],
        types: [{type: "open", stage: 2, xp_gain: 5}, {type: "eldritch", stage: 1, xp_gain: 6}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: true,
        name: "Fields of the last dawn",
        leave_text: "Walk back into the stopped hour",
        parent_location: locations["Still hour"],
        start_conditions: dawn_open,
        replays_last_fight: true,
        first_reward: {
            xp: 34000,
            reputation: {"Unwound lands": 30},
        },
        repeatable_reward: {
            xp: 17000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Broken orrery"}],
            },
        ],
    });
    locations["Still hour"].connected_locations.push({location: locations["Fields of the last dawn"], custom_text: "Walk out into the [Fields of the last dawn]", travel_time: 60, azimuth: 90});

    locations["Broken orrery"] = new CombatZone({
        description: "An orrery of the heavens as big as a valley, its brass sun fallen into the middle of it, its moons and its planets still flying the paths they were set on "
                   + "around nothing, and the wardens that wind it still at work",
        enemies_list: [
            {enemy: "Brass moon", weight: 1.5},
            {enemy: "Orrery warden", weight: 1.5},
            {enemy: "Hourmoth", weight: 0.5},
        ],
        types: [{type: "open", stage: 1, xp_gain: 4}, {type: "eldritch", stage: 2, xp_gain: 7}],
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name: "Broken orrery",
        leave_text: "Climb back out of the orrery",
        parent_location: locations["Still hour"],
        first_reward: {
            xp: 38000,
            reputation: {"Unwound lands": 30},
        },
        repeatable_reward: {
            xp: 19000,
        },
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                locations: [{location: "Outer foundry"}],
            },
        ],
        unlock_text: "Beyond the fields, in a valley where the dawn's light bends, something huge turns: the moons and the planets of an orrery, flying around a fallen sun",
    });
    locations["Still hour"].connected_locations.push({location: locations["Broken orrery"], custom_text: "Go down into the [Broken orrery]", travel_time: 120, azimuth: 120});

    //the Hourglass foundry, in three parts, behind the village: the furnace and the casting floor replay their last fight when left
    const foundry = ({name, description, enemies_list, types, xp, unlock_text, replays = false, rewards_with_clear_requirement}) => new CombatZone({
        description,
        enemies_list,
        types,
        enemy_count: 30,
        enemy_group_size: [1, 2],
        enemy_stat_variation: 0.1,
        is_unlocked: false,
        name,
        leave_text: "Go back out through the foundry gate",
        parent_location: locations["Still hour"],
        replays_last_fight: replays,
        is_under_roof: true,
        first_reward: {
            xp,
            reputation: {"Unwound lands": 30},
        },
        repeatable_reward: {
            xp: xp / 2,
        },
        rewards_with_clear_requirement,
        unlock_text,
    });
    locations["Outer foundry"] = foundry({
        name: "Outer foundry",
        description: "The outer halls of the Hourglass foundry, where the sand was sifted and the glass was blown: long cold rooms full of moulds and broken glasses, where "
                   + "golems of sand still carry their loads",
        enemies_list: [
            {enemy: "Sandglass golem", weight: 2},
            {enemy: "Orrery warden", weight: 1},
        ],
        types: [{type: "eldritch", stage: 2, xp_gain: 7}],
        xp: 40000,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Furnace of hours"}]}],
        unlock_text: "Past the orrery, the gate of the foundry stands open, as it has since the day it broke",
    });
    locations["Furnace of hours"] = foundry({
        name: "Furnace of hours",
        description: "The furnace hall of the foundry, where the hours were melted into glass, its fire gone out a thousand years ago and still warm, and the founders' echoes "
                   + "at work in front of it",
        enemies_list: [
            {enemy: "Founder's echo", weight: 1.5},
            {enemy: "Sandglass golem", weight: 1.5},
        ],
        types: [{type: "eldritch", stage: 2, xp_gain: 7}, {type: "dark", stage: 1, xp_gain: 4}],
        xp: 44000,
        replays: true,
        rewards_with_clear_requirement: [{required_clear_count: 2, locations: [{location: "Casting floor"}]}],
        unlock_text: "Past the outer halls, the furnace of the foundry, and figures in leather aprons at work in front of it, who aren't quite there",
    });
    locations["Casting floor"] = foundry({
        name: "Casting floor",
        description: "The casting floor at the heart of the foundry, where the great hourglass was cast: a pit of black glass and sand, the mould of it still there, cracked from "
                   + "top to bottom, and the wraiths of the hours that leaked out of the crack",
        enemies_list: [
            {enemy: "Aeon wraith", weight: 2},
            {enemy: "Founder's echo", weight: 1},
        ],
        types: [{type: "eldritch", stage: 2, xp_gain: 8}, {type: "dark", stage: 1, xp_gain: 4}],
        xp: 48000,
        replays: true,
        rewards_with_clear_requirement: [
            {
                required_clear_count: 3,
                textlines: [{dialogue: "old founder", lines: ["why"]}],
                //the founder's shortcut is for a later life: in this one, the hero found the way in alone
                locks: {textlines: {"old founder": ["unwinder remember"]}},
                messages: ["In the cracked mould at the bottom of the pit, something shifts, and the hours pour out of it like sand. The old founder in the Still hour will know what it is"],
            },
        ],
        unlock_text: "At the heart of the foundry, beyond the furnace, a pit of black glass, and a mould as tall as a tower, cracked from top to bottom",
    });
    locations["Still hour"].connected_locations.push(
        {location: locations["Outer foundry"], custom_text: "Go through the gate into the [Outer foundry]", travel_time: 60, azimuth: 0},
        {location: locations["Furnace of hours"], custom_text: "Go in to the [Furnace of hours]", travel_time: 90, azimuth: 0},
        {location: locations["Casting floor"], custom_text: "Go down to the [Casting floor]", travel_time: 120, azimuth: 0},
    );

    locations["Fight the Unwinder"] = new ChallengeZone({
        //the region's guardian (S+), the last of the world: one fight per loop, like the other guardians; for adventurers of rank A. Two phases,
        //in order: leaving between them starts the fight over
        description: "In the cracked mould of the great hourglass, a shape of black glass and running sand as tall as the furnace, with a crack from top to bottom through "
                   + "which the hours pour out: the Unwinder, which came out of the crack when the foundry broke",
        enemy_groups_list: [
            {enemies: ["The Unwinder"]},
            {enemies: ["The Unwinder", "Aeon wraith", "Aeon wraith"]},
        ],
        is_enemy_groups_list_random: false,
        enemy_count: 2,
        resets_progress_on_leave: true,
        types: [{type: "eldritch", stage: 2, xp_gain: 8}, {type: "dark", stage: 1, xp_gain: 4}],
        is_unlocked: false,
        name: "Fight the Unwinder",
        leave_text: "Climb out of the mould and run",
        parent_location: locations["Still hour"],
        start_conditions: {guild_ranks: {Adventurer: 5}},
        first_reward: {
            xp: 180000,
        },
        repeatable_reward: {
            items: ["Unwinder's mainspring", "Founder's daybook"],
            achievements: ["Unwound"],
            memories: ["The Unwinder"],
            textlines: [{dialogue: "old founder", lines: ["after"]}],
        },
        first_clear_soul_multiplier: config.guardian_soul_multiplier,
        unlock_text: "The old founder tells you what came out of the crack in the great hourglass, and why the sand in yours flows back",
        is_under_roof: true,
    });
    locations["Still hour"].connected_locations.push({location: locations["Fight the Unwinder"], custom_text: "Go down into the mould to face [the Unwinder]", travel_time: 150});
}

function world_events({world_events, WorldEvent}) {
    world_events[hour_strikes] = new WorldEvent({
        //once a year, on the day the foundry broke, the great clock of the Still hour tries to strike noon; mended, it does
        name: "world event hour strikes name",
        description: "world event hour strikes desc",
        notice_text: "world event hour strikes notice",
        witness_text: "world event hour strikes witness",
        start: {year: 999, month: 11, day: 12, hour: 11, minute: 0},
        duration: 1440,
        location_id: "Still hour",
        memory: "The hour strikes",
        noticed_from: "location",
        witness_rewards: {items: [{item: "Aeon sand", count: 5}]},
        outcomes: [
            {
                id: "struck",
                name: "world event hour strikes outcome struck",
                text: "world event hour strikes outcome struck text",
                conditions: {flags: ["is_great_clock_mended"]},
                rewards: {reputation: {"Unwound lands": 100}, items: [{item: "Aeon glass", count: 2}, {item: "Hourglass tonic", count: 3}]},
            },
            {
                id: "silent",
                name: "world event hour strikes outcome silent",
                text: "world event hour strikes outcome silent text",
            },
        ],
    });
    world_events[lost_hour] = new WorldEvent({
        //three days after a strike nobody made possible: the dawn over the fields goes out, and the hourglass-blower doesn't know the hero
        name: "world event lost hour name",
        description: "world event lost hour desc",
        notice_text: "world event lost hour notice",
        witness_text: "world event lost hour witness",
        start: {year: 999, month: 11, day: 13, hour: 11, minute: 0},
        duration: 4320,
        location_id: "Still hour",
        memory: "The lost hour",
        noticed_from: "location",
        follows: {event: hour_strikes, outcome: "silent"},
        witness_rewards: {items: [{item: "Aeon sand", count: 3}]},
    });
}

function exploration({add_site}) {
    add_site("Hour's edge", [
        {id: "hours edge last milestone", name: "The last milestone", kind: "lore", effort: 300,
         text: "A milestone at the side of the road, carved with the miles to the Still hour. They go down as you walk towards it, and then up again, and the last one says "
             + "the village is as far away as it ever was"},
        {id: "hours edge stopped traveller", name: "The stopped traveller", kind: "item", effort: 600,
         target: [{item: "Aeon sand", count: 6}, {item: "Hourglass tonic", count: 1}],
         text: "A traveller caught in the middle of a step on the road, a thousand years old and not a day older, with a pack on their back that you can open, and that they "
             + "won't miss for another thousand",
         rewards: {money: 6000}},
        {id: "hours edge frayed hour", name: "The frayed hour", kind: "lore", effort: 900,
         conditions: {skills: {Chronomancy: 20}}, conditions_text: "an ear for time (Chronomancy 20)",
         text: "Out on the plain, a place where the hour has worn so thin that you can see through it: the same plain, a thousand years ago, green, with a foundry's smoke "
             + "going up behind it, and a crowd on the road, all walking away"},
        {id: "hours edge first hourglass", name: "The first hourglass", kind: "item", effort: 1600, deep: true,
         conditions: {skills: {Chronomancy: 40, "Strength of mind": 35}}, conditions_text: "a mind that can bear the hours undone, and the time to read them (Chronomancy 40, Strength of mind 35)",
         target: [{item: "Aeonic amethyst", count: 1}, {item: "Sandglass heart", count: 1}],
         text: "In a dune that falls upwards forever, the first hourglass the founders ever cast, whole, its sand still running, and around it, the bones of whoever "
             + "tried to carry it away",
         rewards: {money: 15000}},
    ]);
    add_site("Still hour", [
        {id: "still hour stopped clock", name: "The great clock", kind: "lore", effort: 300,
         text: "Up in the clock tower, the works of the great clock, cracked across one glass, and on the wall, a thousand years of marks: one for each time the clock tried to strike"},
        {id: "still hour bell-keepers cupboard", name: "The bell-keeper's cupboard", kind: "item", effort: 600,
         target: [{item: "Aeon glass", count: 1}, {item: "Hourglass tonic", count: 2}],
         text: "Under the bell, a cupboard where the bell-keepers kept what they couldn't use in one hour: which, it turns out, is nearly everything",
         rewards: {money: 6500}},
        {id: "still hour door", name: "The door that isn't there", kind: "lore", effort: 900,
         conditions: {skills: {"Strength of mind": 30}}, conditions_text: "a mind that can bear to look at it (Strength of mind 30)",
         text: "At the end of the village's one street, a door in no wall, that opens onto the next hour. Through it, you see the village as it will be when the clock strikes: "
             + "the baker takes out a new loaf, and the child catches the dog"},
        {id: "still hour founders vault", name: "The founders' vault", kind: "item", effort: 1700, deep: true,
         conditions: {skills: {Chronomancy: 45}}, conditions_text: "the craft to open a lock that is only locked now (Chronomancy 45)",
         target: [{item: "Aeonic amethyst", count: 1}, {item: "Founder's seal", count: 1}],
         text: "Under the old founder's house, a vault whose lock is locked only in this hour: you open it in the next one. In it, the founders' pay, a thousand years unpaid",
         rewards: {money: 16000}},
    ]);
}

function contracts({add_board, add_template, ContractBoard}) {
    add_board(new ContractBoard({
        //the hourglass-blower's commissions: what her glasshouse needs
        id: "hourglass-blower",
        name: "board hourglass-blower",
        location_id: "Still hour",
        npc_id: "hourglassBlower",
        region: "Unwound lands",
        refresh: "commission",
        conditions: {skills: {Crafting: 30}},
        gifts: [{items: [{item: "Hourglass tonic", count: 2}]}, {items: [{item: "Aeon glass", count: 2}]}, {items: [{item: "Aeonic amethyst", count: 1}]}],
    }));
    const commission = data => add_template({value_multiplier: [1.5, 2], reputation: {"Unwound lands": 5}, ...data, board: "hourglass-blower", kind: "deliver"});
    commission({id: "hourglass-blower sand", target: {item: "Aeon sand"}, count: [6, 12], conditions: {skills: {Crafting: 30}}});
    commission({id: "hourglass-blower wings", target: {item: "Hourmoth wing"}, count: [2, 4], conditions: {skills: {Crafting: 34}}});
    commission({id: "hourglass-blower glass", target: {item: "Aeon glass"}, count: [2, 4], conditions: {skills: {Crafting: 40}}});
    commission({id: "hourglass-blower hearts", target: {item: "Sandglass heart"}, count: [1, 2], conditions: {skills: {Crafting: 45}}});

    //the Adventurers' guild posts the lands' bounties at the Unchanging inn
    add_board(new ContractBoard({
        id: "Adventurers' guild (Unwound lands)",
        name: "board guild unwound lands",
        location_id: "Still hour",
        guild_id: "Adventurer",
        region: "Unwound lands",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));
    const guild = data => add_template({reputation: {"Unwound lands": 5}, ...data, board: "Adventurers' guild (Unwound lands)"});
    guild({id: "guild unwound fields", rank: 6, kind: "kill", target: {enemies: ["Hourmoth", "Echo hound", "Lingering knight"]}, count: [6, 12], per_unit: {money: 6800, guild_xp: 3300}});
    guild({id: "guild unwound orrery", rank: 6, kind: "kill", target: {enemies: ["Brass moon", "Orrery warden", "Aeon tortoise"]}, count: [5, 10], per_unit: {money: 7600, guild_xp: 3700}});
    guild({id: "guild unwound foundry", rank: 6, kind: "kill", target: {enemies: ["Sandglass golem", "Founder's echo", "Aeon wraith"]}, count: [4, 8], per_unit: {money: 8800, guild_xp: 4300}});
    guild({id: "guild unwound survey", rank: 6, kind: "survey", target: {region: "Unwound lands"}, count: [2, 4], per_unit: {money: 1500, guild_xp: 180}});
    guild({id: "guild bounty aeon wraith", rank: 6, kind: "kill", target: {enemies: ["Aeon wraith"]}, count: [2, 4], per_unit: {money: 13000, guild_xp: 6500}, weight: 0.3});
}

function recipes({recipes, ItemRecipe}) {
    recipes.smelting.items["Aeon glass"] = new ItemRecipe({
        //the clock-mender teaches it ("glass")
        name: "Aeon glass",
        is_unlocked: false,
        recipe_type: "material",
        materials: [{material_id: "Aeon sand", count: 4}, {material_id: "Potash", count: 1}, {material_type: "coal", count: 2}],
        result: {result_id: "Aeon glass", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [40, 50],
        recipe_skill: "Smelting",
    });
    recipes.crafting.items["Pocket hourglass"] = new ItemRecipe({
        //the hourglass-blower teaches it ("pendant")
        name: "Pocket hourglass",
        is_unlocked: false,
        recipe_type: "equipment",
        materials: [{material_id: "Aeon glass", count: 2}, {material_id: "Sandglass heart", count: 1}, {material_id: "Gold ingot", count: 1}],
        result: {result_id: "Pocket hourglass", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [42, 52],
        recipe_skill: "Crafting",
    });
    recipes.alchemy.items["Hourglass tonic"] = new ItemRecipe({
        //the time-scholar teaches it ("tonic")
        name: "Hourglass tonic",
        is_unlocked: false,
        recipe_type: "usable",
        materials: [{material_id: "Aeon sand", count: 2}, {material_id: "Hourmoth wing", count: 1}, {material_id: "Glass phial", count: 1}],
        result: {result_id: "Hourglass tonic", count: 1},
        success_chance: [0.1, 1],
        recipe_level: [38, 48],
        recipe_skill: "Alchemy",
    });
}

export default {
    id: "Unwound lands",
    region, reputation_tiers, market_neighbours, market_demand, memories, achievements, items, effects, spells, dialogues, inventory_templates,
    traders, npcs, locations, world_events, exploration, contracts, recipes,
};
