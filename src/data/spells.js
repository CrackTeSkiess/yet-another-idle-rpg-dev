"use strict";

/*
    spells (docs/magic.md): the hero learns them with rewards.spells (learn_spell() in magic.js); known spells are kept by a regression

    school: the skill (category "Magic") that scales the spell and gains its xp
    combat: can be put in the loadout; in combat, the first spell of the loadout that is ready is cast instead of an attack
    utility: can be cast from the "Magic" tab (next to the stances) outside combat; a utility spell with an effect can be kept up (recast when it ends)
    mana_cost: divided by the hero's mana_efficiency
    cooldown: in hero actions (combat only): a spell with a cooldown of 2 can be cast every second action
    cast_condition: when the loadout may cast it (cast_conditions below)
    damage: {power, target_count}: magic damage, spell power × power, reduced by the target's magic_resistance
    heal: {power}: health restored, spell power × power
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
    constructor({id, name, description, school, combat = false, utility = false, mana_cost, cooldown = 0, cast_condition = cast_conditions.always,
                 damage = null, heal = null, effect = null, xp = 1}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.school = school;
        this.combat = combat;
        this.utility = utility;
        this.mana_cost = mana_cost;
        this.cooldown = cooldown;
        this.cast_condition = cast_condition;
        this.damage = damage;
        this.heal = heal;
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

Object.keys(spells).forEach(spell_id => {
    spells[spell_id].id = spell_id;
});

export { spells, Spell, cast_conditions };
