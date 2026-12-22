"use strict";
import AvailabilityComponent from "./components/availability_component.js";
import { character } from "./data/character.js";
import { availabilities, availability_havers } from "./data/component_references.js";
import { skills } from "./data/skills.js";

const stances = {};
availabilities["stance"] = {};

//the types a Weapon can have (see the Weapon class in items.js); a stance can ask for some of them (required_weapons)
const weapon_types = ["sword", "spear", "axe", "hammer", "dagger", "wand", "staff"];

class Stance {

    #availability;

    constructor(
            {
                name,
                id,
                related_skill,
                target_count = 1,
                randomize_target_count = false,
                is_unlocked = false,
                stat_multipliers = {},
                stamina_cost = 1,
                description = "",
                required_weapons = [], //weapon types (weapon_types); empty: any weapon, or none
            }
        ) {
            
        if(related_skill && !skills[related_skill]) {
            throw(`Tried to attach skill "${related_skill}" to stance "${name}", but such a skill doesnt exist!`);
        }

        this.name = name;
        this.id = id;
        this.related_skill = related_skill;
        this.description = description;
        if(this.target_count < 1) {
            throw("Combat stance cannot target less than 1 enemy!");
        }  
        this.target_count = target_count;
        this.randomize_target_count = randomize_target_count; //if true, the actual target count is a random number in range [1, target_count]
        this.#availability = new AvailabilityComponent({is_unlocked});
        availabilities["stance"][this.id] = this.#availability;
        this.stat_multipliers = stat_multipliers;
        this.stamina_cost = stamina_cost;
        this.required_weapons = required_weapons;
    }

    /**
     * @param {String} [weapon_type] type of the weapon held (none: unarmed)
     * @returns {Boolean} whether the stance can be used with it
     */
    allowsWeapon(weapon_type) {
        return this.required_weapons.length === 0 || this.required_weapons.includes(weapon_type);
    }

    getAvailabilityComponent() {
        return this.#availability;
    }

    getDescription = function(){
        if(this.description) {
            return this.description;
        } else if(this.related_skill) {
            return skills[this.related_skill].description;
        }
    }

    getStats = function() {
        if(!this.related_skill) {
            //no skill, nothing to scale stats with
            return this.stat_multipliers;
        } else {
            const multipliers = {};
            Object.keys(this.stat_multipliers).forEach(stat => {
                if(this.stat_multipliers[stat] < 1) {
                    multipliers[stat] = this.stat_multipliers[stat] + (1 - this.stat_multipliers[stat]) * character.getTotalSkillLevel(this.related_skill)/(2*skills[this.related_skill].max_level);
                    //div by 2 because penalties don't get fully nullified, only cut in half (e.g. x0.2->x0.6)
                }
                else {
                    multipliers[stat] =  this.stat_multipliers[stat] + (this.stat_multipliers[stat]-1) * character.getTotalSkillLevel(this.related_skill)/skills[this.related_skill].max_level;
                }
            });
            return multipliers;
        }
    }
}

stances["normal"] = new Stance({
    name: "Normal Stance",
    id: "normal",
    is_unlocked: true,
    description: "A normal and basic stance. It doesn't excell in anything, but also doesn't suffer any major flaws and is energy efficient.",
    stat_multipliers: {}
})

stances["quick"] = new Stance({
    name: "Quick Steps",
    id: "quick",
    related_skill: "Quick steps",
    description: "A swift and precise technique that abandons strength in favor of greater speed",
    stat_multipliers: {
        attack_power: 0.8,
        attack_speed: 1.2
    },
    stamina_cost: 2,
});

stances["heavy"] = new Stance({
    name: "Crushing Force",
    id: "heavy",
    related_skill: "Heavy strike",
    stat_multipliers: {
        //attack multis are stronger than they appear since enemies have defense stat
        attack_power: 1.2,
        attack_speed: 0.8
    },
    stamina_cost: 2,
});

stances["defensive"] = new Stance({
    name: "Defensive Measures",
    id: "defensive",
    related_skill: "Defensive measures",
    stat_multipliers: {
        attack_power: 0.8,
        attack_speed: 0.8,
        evasion_points: 1.2,
        block_strength: 1.1,
    },
    target_count: 1,
    stamina_cost: 2,
});

stances["wide"] = new Stance({
    name: "Broad Arc",
    id: "wide",
    related_skill: "Wide swing",
    stat_multipliers: {
        attack_power: 0.4,
        attack_speed: 0.8,
    },
    target_count: 4,
    stamina_cost: 4,
});

stances["berserk"] = new Stance({
    name: "Berserker's Stride",
    id: "berserk",
    related_skill: "Berserker's stride",
    stat_multipliers: {
        attack_power: 1.2,
        attack_points: 1.2, //accuracy: was hit_chance, which isn't a stat, so it did nothing (the hit chance comes from attack points)
        agility: 0.4,
        block_strength: 0.4,
    },
    target_count: 3,
    randomize_target_count: true,
    stamina_cost: 4,
});

stances["flowing water"] = new Stance({
    name: "Flowing Water",
    id: "flowing water",
    related_skill: "Flowing water",
    stat_multipliers: {
        attack_power: 1.2,
        agility: 1.2,
        attack_speed: 1.2,
    },
    target_count: 2,
    stamina_cost: 4,
});

//weapon stances: each needs its weapon, and is unlocked by that weapon skill's milestone at level 10 (data/skills.js)
stances["riposte"] = new Stance({
    name: "Riposte",
    id: "riposte",
    related_skill: "Riposte",
    required_weapons: ["sword"],
    stat_multipliers: {
        agility: 1.2,
        block_strength: 1.2,
        attack_power: 0.9,
    },
    stamina_cost: 2,
});

stances["long reach"] = new Stance({
    name: "Long Reach",
    id: "long reach",
    related_skill: "Long reach",
    required_weapons: ["spear"],
    stat_multipliers: {
        attack_points: 1.2, //accuracy (the hit chance comes from attack points)
        attack_speed: 0.9,
    },
    target_count: 2,
    stamina_cost: 3,
});

stances["cleave"] = new Stance({
    name: "Cleave",
    id: "cleave",
    related_skill: "Cleave",
    required_weapons: ["axe"],
    stat_multipliers: {
        attack_power: 1.15,
        agility: 0.8,
    },
    target_count: 2,
    stamina_cost: 3,
});

stances["shattering blow"] = new Stance({
    name: "Shattering Blow",
    id: "shattering blow",
    related_skill: "Shattering blow",
    required_weapons: ["hammer"],
    stat_multipliers: {
        attack_power: 1.4,
        attack_speed: 0.7,
    },
    stamina_cost: 3,
});

stances["flurry"] = new Stance({
    name: "Flurry",
    id: "flurry",
    related_skill: "Flurry",
    required_weapons: ["dagger"],
    stat_multipliers: {
        attack_speed: 1.4,
        attack_power: 0.75,
    },
    stamina_cost: 2,
});

//magic (docs/magic.md, M3): with a wand or a staff, spells cost less mana and blows come slower; unlocked by Spellcasting 10 (data/skills.js)
stances["channeling"] = new Stance({
    name: "Channeling",
    id: "channeling",
    related_skill: "Channeling",
    required_weapons: ["wand", "staff"],
    stat_multipliers: {
        mana_efficiency: 1.25,
        attack_speed: 0.8,
    },
    stamina_cost: 1,
});

availability_havers.push(Stance);

export {stances, weapon_types};