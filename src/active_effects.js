import { run_region_hooks } from "./data/regions/index.js";


const effect_templates = {}; 
//templates, since some effects will appear across multiple items but with different durations

class ActiveEffect {
    /**
     * 
     * @param {Object} effect_data
     * @param {String} effect_data.name
     * @param {String} [effect_data.id]
     * @param {Number} effect_data.duration
     * @param {Object} effect_data.effects {stats}
     * @param {Object} [effect_data.work] magic at work (M7, src/work.js): {gathering: {activity_id | "all": time multiplier}, in_the_dark,
     * station_tiers: {category: bonus}, garden_growth}
     */
    constructor({name, id, description = null, duration, effects, tags, potency, group_tags, affected_by_travel = true, base_xp_value = 1, work = null}) {
        this.name = name;
        this.id = id;
        this.description = description;
        this.duration = duration ?? 0;
        this.effects = effects;
        if(!this.effects.bonus_skill_levels) {
            this.effects.bonus_skill_levels = {};
        }
        if(!this.effects.stats) {
            this.effects.stats = {};
        }
        this.affected_by_travel = affected_by_travel;
        this.base_xp_value = base_xp_value; //used only for xp gains on effects from sources other than consumables, with xp gains being affected by duration
        this.tags = tags || {};
        this.group_tags = group_tags || {}; //used for grouping and prioritizing highest in group; instead of simple 'true', values are Numbers with higher = more important
        this.tags["effect"] = true;
        this.potency = potency || 0;
        this.work = work;
        //todo: implement buff/debuff removal; use potency to check if effect A should remove effect B (the stronger survives)
        //or make it work with group_tags instead?
    }
}

//weather effects
(()=>{
    effect_templates["Wet"] = new ActiveEffect({
        name: "Wet",
        effects: {
            stats: {
                cold_tolerance: {flat: -5},
            }
        },
        tags: {"debuff": true},
    });

    effect_templates["Cold"] = new ActiveEffect({
        name: "Cold",
        effects: {
            stats: {
                stamina_efficiency: {multiplier: 0.8},
                strength: {multiplier: 0.9},
            }
        },
        group_tags: {cold: 1},
        tags: {"debuff": true},
    });
    effect_templates["Very cold"] = new ActiveEffect({
        name: "Very cold",
        effects: {
            stats: {
                stamina_efficiency: {multiplier: 0.6},
                dexterity: {multiplier: 0.8},
                agility: {multiplier: 0.8},
                strength: {multiplier: 0.8},
            }
        },
        group_tags: {cold: 2},
        tags: {"debuff": true},
    });
    effect_templates["Freezing"] = new ActiveEffect({
        name: "Freezing",
        effects: {
            stats: {
                stamina_efficiency: {multiplier: 0.3},
                dexterity: {multiplier: 0.6},
                agility: {multiplier: 0.6},
                strength: {multiplier: 0.6},
                health_regeneration_flat: {multiplier: 0.6},
                health_regeneration_percent: {multiplier: 0.6},
            },
            xp_multipliers: {
                all: 0.6,
            }
        },
        group_tags: {cold: 3},
        tags: {"debuff": true},
    });
    effect_templates["Hypothermia"] = new ActiveEffect({
        name: "Hypothermia",
        effects: {
            stats: {
                stamina_efficiency: {multiplier: 0.1},
                dexterity: {multiplier: 0.3},
                agility: {multiplier: 0.3},
                strength: {multiplier: 0.4},
                health_regeneration_flat: {multiplier: 0.2},
                health_regeneration_percent: {multiplier: 0.2},
            },
            xp_multipliers: {
                all: 0.3,
            }
        },
        group_tags: {cold: 4},
        tags: {"debuff": true},
    });
})();
/////////////////////////////////////////

//consumables' effects
(()=>{
    effect_templates["Basic meal"] = new ActiveEffect({
        name: "Basic meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 0.5},
            }
        },
        tags: {"buff": true, "food": true},
    });

    effect_templates["Well hydrated"] = new ActiveEffect({
        name: "Well hydrated",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 1},
            }
        },
        tags: {"buff": true, "food": true},
    });

    effect_templates["Weak healing powder"] = new ActiveEffect({
        name: "Weak healing powder",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 2},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Healing powder"] = new ActiveEffect({
        name: "Healing powder",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 5},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Potent healing powder"] = new ActiveEffect({
        name: "Potent healing powder",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 9},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Weak healing potion"] = new ActiveEffect({
        name: "Weak healing potion",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 8},
                health_regeneration_percent: {flat: 1},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Healing potion"] = new ActiveEffect({
        name: "Healing potion",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 20},
                health_regeneration_percent: {flat: 2},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Potent healing potion"] = new ActiveEffect({
        name: "Potent healing potion",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 36},
                health_regeneration_percent: {flat: 3},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    //the healing potions of classes B and A (docs/bestiary.md, B5), from the blood of the creatures of those classes;
    //the combat model's healing goal (src/combat_balance.js) compares them with Mend
    effect_templates["Troll-blood draught"] = new ActiveEffect({
        name: "Troll-blood draught",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 50},
                health_regeneration_percent: {flat: 4},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Dragonblood tonic"] = new ActiveEffect({
        name: "Dragonblood tonic",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 70},
                health_regeneration_percent: {flat: 5},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Phoenix draught"] = new ActiveEffect({
        //the healing of class S (docs/bestiary.md, B6)
        name: "Phoenix draught",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 90},
                health_regeneration_percent: {flat: 6},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Weak healing balm"] = new ActiveEffect({
        name: "Weak healing balm",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 5},
                health_regeneration_percent: {flat: 0.5},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Healing balm"] = new ActiveEffect({
        name: "Healing balm",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 12},
                health_regeneration_percent: {flat: 1},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Potion of sapping"] = new ActiveEffect({
        name: "Potion of sapping",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: -5},
                stamina_regeneration_percent: {flat: -5},
            }
        },
        //not tagged as poison/debuff since its supposed to be from a utility item (quick way to reduce stamina)
    });

    effect_templates["Moonlight balm"] = new ActiveEffect({
        name: "Moonlight balm",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 18},
                health_regeneration_percent: {flat: 1.5},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Everbloom vigor"] = new ActiveEffect({
        name: "Everbloom vigor",
        effects: {
            stats: {
                health_regeneration_flat: {flat: 20},
                health_regeneration_percent: {flat: 3},
                stamina_regeneration_flat: {flat: 3},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Mild antipoison"] = new ActiveEffect({
        //the snakebite remedy (docs/bestiary.md, B3): the first antidote, weaker than the serum's
        name: "Mild antipoison",
        effects: {
            bonus_skill_levels: {
                "Poison resistance": 3,
            }
        },
        tags: { "buff": true, "medicine": true },
        group_tags: {antipoison: 1},
    });
    effect_templates["Weak antipoison"] = new ActiveEffect({
        name: "Weak antipoison",
        effects: {
            bonus_skill_levels: {
                "Poison resistance": 5,
            }
        },
        tags: { "buff": true, "medicine": true },
        group_tags: {antipoison: 2},
    });
    effect_templates["Antipoison"] = new ActiveEffect({
        name: "Antipoison",
        effects: {
            bonus_skill_levels: {
                "Poison resistance": 10,
            }
        },
        tags: { "buff": true, "medicine": true },
        group_tags: {antipoison: 3}, //stronger than the serum's "Weak antipoison", which can't replace it
    });


    effect_templates["Cheap meat meal"] = new ActiveEffect({
        name: "Cheap meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 1},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Simple meat meal"] = new ActiveEffect({
        name: "Simple meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 1},
                health_regeneration_flat: {flat: 1},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Decent meat meal"] = new ActiveEffect({
        name: "Decent meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 2},
                health_regeneration_flat: {flat: 2},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Tasty meat meal"] = new ActiveEffect({
        name: "Tasty meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 3},
                health_regeneration_flat: {flat: 3},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Hearty monster meal"] = new ActiveEffect({
        name: "Hearty monster meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 5},
                health_regeneration_flat: {flat: 5},
                max_health: {multiplier: 1.05},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Stored sunlight"] = new ActiveEffect({
        name: "Stored sunlight",
        effects: {
            stats: {
                cold_tolerance: {flat: 6},
            }
        },
        tags: {"buff": true, "medicine": true},
    });
    effect_templates["Hot meal"] = new ActiveEffect({
        name: "Hot meal",
        effects: {
            stats: {
                cold_tolerance: {flat: 3},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Slight food poisoning"] = new ActiveEffect({
        name: "Slight food poisoning",
        effects: {
            stats: {
                health_loss_flat: {flat: -0.5},
            }
        },
        tags: {"debuff": true, "poison": true},
    });
    effect_templates["Serious food poisoning"] = new ActiveEffect({
        name: "Serious food poisoning",
        effects: {
            stats: {
                health_loss_flat: {flat: -15},
            }
        },
        tags: {"debuff": true, "poison": true},
    });
	effect_templates["Tough meat meal"] = new ActiveEffect({
        name: "Tough meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: .5},
                health_regeneration_flat: {flat: .1},
            }
        },
        tags: {"buff": true, "food": true},
    });
	effect_templates["Simple seafood soup"] = new ActiveEffect({
        name: "Simple seafood soup",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 1.5},
                health_regeneration_flat: {flat: .5},
            }
        },
        tags: {"buff": true, "food": true},
    });
	effect_templates["Varied meat meal"] = new ActiveEffect({
        name: "Varied meat meal",
        effects: {
            stats: {
                stamina_regeneration_flat: {flat: 2},
                health_regeneration_flat: {flat: 1},
            }
        },
        tags: {"buff": true, "food": true},
    });
	effect_templates["Varied seafood meal"] = new ActiveEffect({
        name: "Varied seafood meal",
        effects: {
            xp_multipliers: {
                all: 1.25
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Sweet dessert"] = new ActiveEffect({
        name: "Sweet dessert",
        effects: {
            xp_multipliers: {
                all: 1.05,
            },
            stats: {
                strength: {multiplier: 1.05},
                agility: {multiplier: 1.05},
                stamina_regeneration_flat: {flat: 1},
            }
        },
        tags: {"buff": true, "food": true},
    });
    effect_templates["Tipsy"] = new ActiveEffect({
        name: "Tipsy",
        description: "You feel funny...",
        effects: {
            stats: {
                agility: {multiplier: 1.1},
                dexterity: {multiplier: 0.8},
            }
        },
        tags: {"debuff": true, "poison": true},
    });
    effect_templates["Coffee"] = new ActiveEffect({
        name: "Coffee",
        effects: {
            stats: {
                agility: {multiplier: 1.1},
                dexterity: {multiplier: 1.1},
            }
        },
        tags: {"buff": true, "food": true},
    });
})();


//combat effects
(()=>{
    effect_templates["Irritation"] = new ActiveEffect({
        name: "Irritation",
        description: "Sensations caused by a foreign substance are making it difficult to concentrate",
        effects: {
            stats: {
                intuition: {multiplier: 0.75},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {psychedelic: 1},
    });
    effect_templates["Confusion"] = new ActiveEffect({
        name: "Confusion",
        description: "An intoxicating substance is making you unable to think clearly",
        effects: {
            stats: {
                intuition: {multiplier: 0.5},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {psychedelic: 2},
    });
    effect_templates["Hallucinations"] = new ActiveEffect({
        name: "Hallucinations",
        description: "A psychedelic substance is making it hard to tell what's real",
        effects: {
            stats: {
                intuition: {multiplier: 0.25},
            }
        },
        tags: {"debuff": true, "poison": true},
        group_tags: {psychedelic: 3},
    });

    effect_templates["Sticky"] = new ActiveEffect({
        name: "Sticky",
        description: "Covered in a sticky substance that restricts your movements",
        effects: {
            stats: {
                dexterity: { multiplier: 0.75 },
                agility: { multiplier: 0.75 },
                attack_speed: { multiplier: 0.75 }
            }
        },
        tags: { "debuff": true },
        base_xp_value: 2,
    });

    effect_templates["Weak necrotizing venom"] = new ActiveEffect({
        name: "Weak necrotizing venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -5},
            }
        },
        tags: { "debuff": true, "poison": true },
    });
    effect_templates["Mild necrotizing venom"] = new ActiveEffect({
        name: "Mild necrotizing venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -15},
            }
        },
        tags: { "debuff": true, "poison": true },
    });
    effect_templates["Deadly necrotizing venom"] = new ActiveEffect({
        name: "Deadly necrotizing venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -155 },
            }
        },
        tags: { "debuff": true, "poison": true },
    });

    effect_templates["Paralysing poison"] = new ActiveEffect({
        name: "Paralysing poison",
        effects: {
            stats: {
                attack_speed: { multiplier: 0.5 }
            }
        },
        tags: { "debuff": true, "poison": true },
    });
    effect_templates["Infected lungs"] = new ActiveEffect({
        name: "Infected lungs",
        effects: {
            stats: {
                stamina_efficiency: { multiplier: 0.5 }
            }
        },
        tags: { "debuff": true, "poison": true },
    });
    effect_templates["Convulsive poison"] = new ActiveEffect({
        name: "Convulsive poison",
        description: "Hands are trembling, making it hard to strike with precision",
        effects: {
            stats: {
                dexterity: { multiplier: 0.5 },
                crit_rate: { multiplier: 0.5 }
            }
        },
        tags: { "debuff": true, "poison": true },
    });

    effect_templates["Dragonfly venom"] = new ActiveEffect({
        name: "Dragonfly venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -10},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {dragonfly_venom: 1},
    });
    effect_templates["Dragonfly queen venom"] = new ActiveEffect({
        name: "Dragonfly queen venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -20},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {dragonfly_venom: 2},
    });

    //venoms of the creatures of classes F and E (docs/bestiary.md, B3)
    effect_templates["Centipede venom"] = new ActiveEffect({
        name: "Centipede venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -3},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {centipede_venom: 1},
    });
    effect_templates["Viper bite"] = new ActiveEffect({
        name: "Viper bite",
        effects: {
            stats: {
                health_loss_flat: {flat: -5},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {viper_venom: 1},
    });
    effect_templates["Hornet stings"] = new ActiveEffect({
        name: "Hornet stings",
        effects: {
            stats: {
                health_loss_flat: {flat: -6},
                dexterity: {multiplier: 0.9},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {hornet_venom: 1},
    });

    effect_templates["Caustic burns"] = new ActiveEffect({
        //the bonnacon's scalding dung (docs/bestiary.md, B4); a burn, not a poison, so poison resistance doesn't help
        name: "Caustic burns",
        description: "Burns from the bonnacon's scalding dung. They sting for a long while",
        effects: {
            stats: {
                health_loss_flat: {flat: -25},
            }
        },
        tags: { "debuff": true },
        group_tags: {caustic_burns: 1},
    });
    //the venoms of classes B and A (docs/bestiary.md, B5)
    effect_templates["Amphisbaena venom"] = new ActiveEffect({
        name: "Amphisbaena venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -20},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {amphisbaena_venom: 1},
    });
    effect_templates["Wyvern venom"] = new ActiveEffect({
        name: "Wyvern venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -30},
                attack_speed: {multiplier: 0.9},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {wyvern_venom: 1},
    });
    effect_templates["Cockatrice venom"] = new ActiveEffect({
        name: "Cockatrice venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -40},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {cockatrice_venom: 1},
    });
    effect_templates["Cockatrice glance"] = new ActiveEffect({
        //the cockatrice's gaze: a lesser petrification, a curse rather than a poison
        name: "Cockatrice glance",
        description: "Your limbs are stiff and heavy, as if they were slowly turning to stone",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.7},
                agility: {multiplier: 0.7},
            }
        },
        tags: { "debuff": true, "curse": true },
        group_tags: {cockatrice_glance: 1},
    });
    effect_templates["Manticore venom"] = new ActiveEffect({
        name: "Manticore venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -60},
                dexterity: {multiplier: 0.9},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {manticore_venom: 1},
    });
    effect_templates["Lindworm venom"] = new ActiveEffect({
        name: "Lindworm venom",
        effects: {
            stats: {
                health_loss_flat: {flat: -70},
            }
        },
        tags: { "debuff": true, "poison": true },
        group_tags: {lindworm_venom: 1},
    });
    //class S (docs/bestiary.md, B6)
    effect_templates["Weight of years"] = new ActiveEffect({
        //the hart of ages: a moment of old age, a curse rather than a poison
        name: "Weight of years",
        description: "Your arms move like an old man's, slow and careful",
        effects: {
            stats: {
                attack_speed: {multiplier: 0.75},
            }
        },
        tags: { "debuff": true, "curse": true },
        group_tags: {weight_of_years: 1},
    });
    effect_templates["Phoenix fire"] = new ActiveEffect({
        //the ember phoenix's talons; a burn, not a poison, so poison resistance doesn't help
        name: "Phoenix fire",
        description: "Flames that cling to you and won't go out",
        effects: {
            stats: {
                health_loss_flat: {flat: -80},
            }
        },
        tags: { "debuff": true },
        group_tags: {phoenix_fire: 1},
    });

    //zone guardians (see the guardians in enemies.js)
    effect_templates["Bleeding"] = new ActiveEffect({
        //the lake matriarch's bite; a wound, not a poison, so poison resistance doesn't help
        name: "Bleeding",
        description: "A deep bite that won't stop bleeding",
        effects: {
            stats: {
                health_loss_flat: {flat: -40},
            }
        },
        tags: { "debuff": true },
    });
    effect_templates["Starmetal splinters"] = new ActiveEffect({
        //hitting the starfall colossus drives shards of its shell into the hero's hands
        name: "Starmetal splinters",
        description: "Shards of star metal stuck in your hands, cutting deeper with every swing",
        effects: {
            stats: {
                health_loss_flat: {flat: -60},
                dexterity: {multiplier: 0.9},
            }
        },
        tags: { "debuff": true },
    });

    effect_templates["Petrified"] = new ActiveEffect({
        name: "Petrified",
        effects: {
            stats: {
                attack_speed: { multiplier: 0 },
                dexterity: { multiplier: 0 },
                agility: { multiplier: 0 },
            }
        },
        tags: { "debuff": true, "curse": true },
    });
})();

//general buffs and blessings
(()=>{
    effect_templates["Fluffy bliss"] = new ActiveEffect({
        name: "Fluffy bliss",
        description: "Mofu mofu....",
        effects: {
            xp_multipliers: {
                all: 1.05,
            }
        },
        tags: { "buff": true},
    });
})();

//blessings of the temple altar (an offering gives the blessing of the current moon phase, see grant_blessing() in main.js);
//a greater one (a gem or a trophy) is group 2, so it replaces a lesser one; tier: [lesser, greater]
const blessing_effects = {
    Full: ["Blessing of the full moon", "Greater blessing of the full moon"],
    New: ["Blessing of the new moon", "Greater blessing of the new moon"],
    Waxing: ["Blessing of the waxing moon", "Greater blessing of the waxing moon"],
    Waning: ["Blessing of the waning moon", "Greater blessing of the waning moon"],
};
(()=>{
    const blessing = (name, tier, description, effects) => {
        effect_templates[name] = new ActiveEffect({
            name,
            description,
            effects,
            tags: {buff: true, blessing: true},
            group_tags: {blessing: tier},
            affected_by_travel: false,
        });
    };
    blessing("Blessing of the full moon", 1, "The full moon's light lingers on you, closing your wounds", 
             {stats: {health_regeneration_flat: {flat: 2}, max_health: {multiplier: 1.1}}});
    blessing("Greater blessing of the full moon", 2, "The full moon's light lingers on you, closing your wounds", 
             {stats: {health_regeneration_flat: {flat: 4}, max_health: {multiplier: 1.2}}});
    blessing("Blessing of the new moon", 1, "In the moonless dark, you see the weak spots others miss", 
             {stats: {crit_rate: {flat: 0.03}}});
    blessing("Greater blessing of the new moon", 2, "In the moonless dark, you see the weak spots others miss", 
             {stats: {crit_rate: {flat: 0.06}}});
    blessing("Blessing of the waxing moon", 1, "Like the growing moon, everything you learn grows a little more", 
             {xp_multipliers: {all: 1.1}});
    blessing("Greater blessing of the waxing moon", 2, "Like the growing moon, everything you learn grows a little more", 
             {xp_multipliers: {all: 1.2}});
    blessing("Blessing of the waning moon", 1, "Like the fading moon, blows seem to fade before they reach you", 
             {stats: {defense: {multiplier: 1.1}}});
    blessing("Greater blessing of the waning moon", 2, "Like the fading moon, blows seem to fade before they reach you", 
             {stats: {defense: {multiplier: 1.2}}});
})();

effect_templates["Recovering"] = new ActiveEffect({
    name: "Recovering",
    effects: {
        xp_multipliers: {
            all: 0.2,
        }
    },
    tags: {"debuff": true},
    affected_by_travel: false,
});

//export reward
effect_templates["Spark of Inspiration"] = new ActiveEffect({
    name: "Spark of Inspiration",
    effects: {
        xp_multipliers: {
            all: 1.5,
        }
    },
    tags: {"buff": true},
    affected_by_travel: false,
});

//spells (data/spells.js): given by casting, their duration grows with the school's level
(()=>{
    effect_templates["Ward"] = new ActiveEffect({
        name: "Ward",
        description: "A thin shell of force that dulls blows and spells alike",
        effects: {
            stats: {
                defense: {multiplier: 1.15},
                magic_resistance: {flat: 10},
            }
        },
        group_tags: {ward: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Warmth"] = new ActiveEffect({
        name: "Warmth",
        description: "A small flame kept alive inside you",
        effects: {
            stats: {
                cold_tolerance: {flat: 6},
            }
        },
        group_tags: {warmth: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Magic light"] = new ActiveEffect({
        name: "Magic light",
        description: "A pale light that follows you around",
        effects: {
            bonus_skill_levels: {
                "Night vision": 3,
            }
        },
        //magic at work (M7, src/work.js): gathering in the dark is a little faster
        work: {gathering: {all: 0.85}, in_the_dark: true},
        group_tags: {magic_light: 1},
        tags: {"buff": true, "spell": true},
    });
    //magic at work (M7, docs/magic.md, src/work.js): the effects of the utility spells of data/spells.js
    effect_templates["Deep sight"] = new ActiveEffect({
        name: "Deep sight",
        description: "The rock shows you its seams, faintly glowing where the ore runs",
        effects: {},
        work: {gathering: {mining: 0.8, digging: 0.8}, in_the_dark: true},
        group_tags: {deep_sight: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Forge heart"] = new ActiveEffect({
        name: "Forge heart",
        description: "A coal of your own fire, banked in the heart of whatever forge you work at",
        effects: {},
        work: {station_tiers: {forging: 1, smelting: 1}},
        group_tags: {forge_heart: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Verdant touch"] = new ActiveEffect({
        name: "Verdant touch",
        description: "Green things lean towards your hands",
        effects: {},
        work: {gathering: {herbalism: 0.85}, garden_growth: 1.3},
        group_tags: {verdant_touch: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Quickened hands"] = new ActiveEffect({
        name: "Quickened hands",
        description: "Your hands work in a moment a little longer than everyone else's",
        effects: {},
        work: {gathering: {all: 0.85}},
        group_tags: {quickened_hands: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Clarity"] = new ActiveEffect({
        name: "Clarity",
        description: "Your thoughts are sharp and calm",
        effects: {
            xp_multipliers: {
                Literacy: 1.1,
                Meditation: 1.1,
            }
        },
        group_tags: {clarity: 1},
        tags: {"buff": true, "spell": true},
        affected_by_travel: false,
    });
    //weapon brands (M6, docs/magic.md): what they do is their spell's brand (data/spells.js), read in combat while the effect is active;
    //they share the group tag "brand" at the same value, so a new brand replaces the old one
    effect_templates["Flame brand"] = new ActiveEffect({
        name: "Flame brand",
        description: "Flames run along your weapon: each blow that lands takes a little mana and burns",
        effects: {},
        group_tags: {brand: 1},
        tags: {"buff": true, "spell": true, "brand": true},
    });
    effect_templates["Frost brand"] = new ActiveEffect({
        name: "Frost brand",
        description: "Rime covers your weapon: each blow that lands takes a little mana and freezes",
        effects: {},
        group_tags: {brand: 1},
        tags: {"buff": true, "spell": true, "brand": true},
    });
    effect_templates["Storm brand"] = new ActiveEffect({
        name: "Storm brand",
        description: "Sparks crawl over your weapon: each blow that lands takes a little mana and shocks",
        effects: {},
        group_tags: {brand: 1},
        tags: {"buff": true, "spell": true, "brand": true},
    });
    //M2 spells (data/spells.js)
    //mana tonics (M3, docs/magic.md): brewed by alchemy, the everbloom one wins over the moonpetal one (group_tags)
    effect_templates["Mana flow"] = new ActiveEffect({
        name: "Mana flow",
        description: "Mana trickles back into you like water into a well",
        effects: {
            stats: {
                mana_regeneration_flat: {flat: 0.6},
            }
        },
        group_tags: {mana_tonic: 1},
        tags: {"buff": true},
    });
    effect_templates["Mana surge"] = new ActiveEffect({
        name: "Mana surge",
        description: "Mana floods back into you, faster than you can spend it",
        effects: {
            stats: {
                mana_regeneration_flat: {flat: 2},
            }
        },
        group_tags: {mana_tonic: 2},
        tags: {"buff": true},
    });
    effect_templates["Renewal"] = new ActiveEffect({
        name: "Renewal",
        description: "A slow warmth that knits flesh back together",
        effects: {
            stats: {
                health_regeneration_percent: {flat: 1},
            }
        },
        group_tags: {renewal: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Bulwark"] = new ActiveEffect({
        //block chance only matters with a shield (flat bonuses to it are added in Person, models/person.js)
        name: "Bulwark",
        description: "Your shield seems to move on its own to meet every blow",
        effects: {
            stats: {
                block_chance: {flat: 0.15},
                block_strength: {multiplier: 1.25},
            }
        },
        group_tags: {bulwark: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Aegis"] = new ActiveEffect({
        //a group of its own: it adds to Ward
        name: "Aegis",
        description: "A dome of force, heavy enough that you can feel its weight",
        effects: {
            stats: {
                defense: {multiplier: 1.3},
                magic_resistance: {multiplier: 1.3},
            }
        },
        group_tags: {aegis: 1},
        tags: {"buff": true, "spell": true},
    });
    effect_templates["Borrowed moment"] = new ActiveEffect({
        //Chronomancy (M4); time borrowed now will be missed later, but not in this life
        name: "Borrowed moment",
        description: "The world seems to move a little slower than you do",
        effects: {
            stats: {
                attack_speed: {multiplier: 1.15},
            }
        },
        group_tags: {borrowed_moment: 1},
        tags: {"buff": true, "spell": true},
    });
})();

//the effects of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "effects", registry: effect_templates, parts: {effect_templates, ActiveEffect}});

Object.keys(effect_templates).forEach(effect_key => {
    effect_templates[effect_key].id = effect_key;
});

export {effect_templates, ActiveEffect, blessing_effects};