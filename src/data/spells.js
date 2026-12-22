"use strict";

/*
    spells (docs/magic.md): the hero learns them with rewards.spells (learn_spell() in magic.js) or with skill milestones
    (unlocks.spells); known spells are kept by a regression

    school: the skill (category "Magic") that scales the spell and gains its xp
    combat: can be put in the loadout; in combat, the first spell of the loadout that is ready is cast instead of an attack
    utility: can be cast from the "Magic" tab (next to the stances) outside combat; a utility spell with an effect can be kept up (recast when it ends)
    mana_cost: divided by the hero's mana_efficiency
    drains_mana: the cast takes all the mana, mana_cost being the least it needs (Close wound)
    cooldown: in hero actions (combat only): a spell with a cooldown of 2 can be cast every second action
    recast_minutes: utility spells: in-game minutes before it can be cast again (magic_state.recasts, saved)
    cast_condition: when the loadout may cast it (cast_conditions below)
    required: one condition object (see conditions.js), besides knowing the spell, to cast it; required_text (a translation key) says
              what it needs, shown while it isn't met
    damage: {power, target_count, all_targets, modifiers}: magic damage, spell power × power, reduced by the target's magic_resistance;
            target_count opponents (the last ones still standing), or all of them; modifiers: [{conditions, multiplier, text}], applied
            when their conditions are met (e.g. the weather, as in the weather condition), text being a translation key
    heal: {power}: health restored, spell power × power
    heals_wounds: wounds it closes (regression.js), only cast when there is one
    cleanse: removes the hero's active effects tagged "debuff"
    effect: {id, duration}: an effect_templates id given to the hero, duration (minutes) × the school's duration multiplier
    xp: school xp per cast (a damage spell also gives the xp value of the enemies it hits, like weapon skills)
    name and description are translation keys
*/

const cast_conditions = {
    always: "always",
    health_below: "health_below", //below config.heal_cast_threshold of max health
    effect_inactive: "effect_inactive", //its effect isn't active
    has_debuff: "has_debuff", //an active effect of the hero is tagged "debuff"
};

class Spell {
    constructor({id, name, description, school, combat = false, utility = false, mana_cost, drains_mana = false, cooldown = 0, recast_minutes = 0,
                 cast_condition = cast_conditions.always, required = null, required_text = null, damage = null, heal = null, heals_wounds = 0,
                 cleanse = false, effect = null, xp = 1}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.school = school;
        this.combat = combat;
        this.utility = utility;
        this.mana_cost = mana_cost;
        this.drains_mana = drains_mana;
        this.cooldown = cooldown;
        this.recast_minutes = recast_minutes;
        this.cast_condition = cast_condition;
        this.required = required;
        this.required_text = required_text;
        this.damage = damage;
        this.heal = heal;
        this.heals_wounds = heals_wounds;
        this.cleanse = cleanse;
        this.effect = effect;
        this.xp = xp;
    }

    /**
     * @returns {Boolean} if it can be kept up: a utility spell whose effect is the whole point
     */
    canBeKeptUp() {
        return this.utility && !!this.effect;
    }
}

const spells = {};

spells["Spark"] = new Spell({
    name: "spell spark name",
    description: "spell spark desc",
    school: "Elementalism",
    combat: true,
    mana_cost: 6,
    cooldown: 2,
    damage: {power: 1.6, target_count: 1},
    xp: 2,
});

spells["Mend"] = new Spell({
    name: "spell mend name",
    description: "spell mend desc",
    school: "Mending",
    combat: true,
    utility: true,
    mana_cost: 8,
    cooldown: 3,
    cast_condition: cast_conditions.health_below,
    heal: {power: 3},
    xp: 4,
});

spells["Ward"] = new Spell({
    name: "spell ward name",
    description: "spell ward desc",
    school: "Warding",
    combat: true,
    utility: true,
    mana_cost: 10,
    cast_condition: cast_conditions.effect_inactive,
    effect: {id: "Ward", duration: 10},
    xp: 5,
});

spells["Warmth"] = new Spell({
    name: "spell warmth name",
    description: "spell warmth desc",
    school: "Warding",
    utility: true,
    mana_cost: 5,
    effect: {id: "Warmth", duration: 60},
    xp: 3,
});

spells["Light"] = new Spell({
    name: "spell light name",
    description: "spell light desc",
    school: "Elementalism",
    utility: true,
    mana_cost: 4,
    effect: {id: "Magic light", duration: 60},
    xp: 2,
});

spells["Clarity"] = new Spell({
    name: "spell clarity name",
    description: "spell clarity desc",
    school: "Mending",
    utility: true,
    mana_cost: 10,
    effect: {id: "Clarity", duration: 60},
    xp: 5,
});

//from M2 (docs/magic.md): school milestones (skills.js), the library's grimoires (items.js, the Mages' guild) and memories

spells["Frost lance"] = new Spell({
    //Elementalism 10
    name: "spell frost lance name",
    description: "spell frost lance desc",
    school: "Elementalism",
    combat: true,
    mana_cost: 10,
    cooldown: 3,
    damage: {power: 2.2, target_count: 1, modifiers: [{conditions: {weather: {temperature: {max: 0}}}, multiplier: 1.25, text: "spell modifier frost"}]},
    xp: 3,
});

spells["Chain lightning"] = new Spell({
    //the "Grimoire of storms" (Journeyman)
    name: "spell chain lightning name",
    description: "spell chain lightning desc",
    school: "Elementalism",
    combat: true,
    mana_cost: 18,
    cooldown: 4,
    damage: {power: 0.9, target_count: 3, modifiers: [{conditions: {weather: {raining: true}}, multiplier: 1.25, text: "spell modifier rain"}]},
    xp: 5,
});

spells["Firestorm"] = new Spell({
    //the "Grimoire of fire" (Magus)
    name: "spell firestorm name",
    description: "spell firestorm desc",
    school: "Elementalism",
    combat: true,
    mana_cost: 35,
    cooldown: 6,
    damage: {power: 0.8, all_targets: true, modifiers: [{conditions: {weather: {raining: true}}, multiplier: 0.75, text: "spell modifier rain weak"}]},
    xp: 8,
});

spells["Starfall"] = new Spell({
    //Elementalism 40, cast only with the memory of the falling star (a world event, data/world_events.js)
    name: "spell starfall name",
    description: "spell starfall desc",
    school: "Elementalism",
    combat: true,
    mana_cost: 60,
    cooldown: 10,
    required: {regression: {memories: {all: ["Falling star"]}}},
    required_text: "spell starfall required",
    damage: {power: 6, target_count: 1},
    xp: 12,
});

spells["Purge"] = new Spell({
    //Mending 10
    name: "spell purge name",
    description: "spell purge desc",
    school: "Mending",
    combat: true,
    utility: true,
    mana_cost: 12,
    cooldown: 5,
    cast_condition: cast_conditions.has_debuff,
    cleanse: true,
    xp: 4,
});

spells["Renewal"] = new Spell({
    //the "Grimoire of renewal" (Apprentice)
    name: "spell renewal name",
    description: "spell renewal desc",
    school: "Mending",
    utility: true,
    mana_cost: 20,
    effect: {id: "Renewal", duration: 30},
    xp: 6,
});

spells["Close wound"] = new Spell({
    //the "Grimoire of flesh" (Magus), cast only from Mending 40; once a day, and it takes all the mana
    name: "spell close wound name",
    description: "spell close wound desc",
    school: "Mending",
    utility: true,
    mana_cost: 100,
    drains_mana: true,
    recast_minutes: 1440,
    required: {skills: {Mending: 40}},
    required_text: "spell close wound required",
    heals_wounds: 1,
    xp: 20,
});

spells["Bulwark"] = new Spell({
    //Warding 15; its block chance only matters with a shield
    name: "spell bulwark name",
    description: "spell bulwark desc",
    school: "Warding",
    combat: true,
    mana_cost: 16,
    cast_condition: cast_conditions.effect_inactive,
    effect: {id: "Bulwark", duration: 10},
    xp: 5,
});

spells["Aegis"] = new Spell({
    //the "Grimoire of the aegis" (Adept); it adds to Ward (another group)
    name: "spell aegis name",
    description: "spell aegis desc",
    school: "Warding",
    combat: true,
    mana_cost: 30,
    cast_condition: cast_conditions.effect_inactive,
    effect: {id: "Aegis", duration: 10},
    xp: 8,
});

Object.keys(spells).forEach(spell_id => {
    spells[spell_id].id = spell_id;
});

export { spells, Spell, cast_conditions };
