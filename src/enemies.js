"use strict";

import { bestiary_modules } from "./data/bestiary/index.js";
import { run_region_hooks } from "./data/regions/index.js";

import LevelableComponent from "./components/levelable_component.js";
import { config } from "./config.js";
import { character } from "./data/character.js";
import { add_active_effect } from "./main.js";

let enemy_templates = {};
let enemy_killcount = {};
//enemy templates; locations create new enemies based on them

const enemy_sizes = {
    SMALL: "small",
    MEDIUM: "medium",
    LARGE: "large",
}

//tag: skill
const droprate_modifier_skills_for_tags = {
    "beast": "Butchering",
}

//tag: [skills], since some skills might be tag-specific and some might affect multiple tags
const enemy_tag_to_skill_mapping = {
    small: ["Pest killer"],
    large: ["Giant slayer"],
}

const tags_for_droprate_modifier_skills = {};
Object.keys(droprate_modifier_skills_for_tags).forEach(tag => {
    tags_for_droprate_modifier_skills[droprate_modifier_skills_for_tags[tag]] = tag;
});

//used for updating display of bestiary when item is first obtained; autofilled
const droplist = {};

//damage types of enemy blows (Enemy.attack_damage_type); the hero's spells and wand or staff blows are "magic" too
const attack_damage_types = ["physical", "magic"];

//families of creatures (Enemy.family, docs/bestiary.md, B1), shown in the bestiary; every bestiary enemy has one (the verifier checks it)
const enemy_families = {
    beast: {name: "Beast", description: "Animals of fur and fang: rats, wolves, boars, bears, goats and the like"},
    bird: {name: "Bird", description: "Feathered creatures that strike from above"},
    reptile: {name: "Reptile", description: "Scaled, cold-blooded creatures: snakes, lizards, turtles and their stranger cousins"},
    insect: {name: "Insect", description: "Creatures of chitin and many legs: ants, dragonflies, scarabs, weavers and worse"},
    aquatic: {name: "Aquatic", description: "Creatures of rivers, lakes and shores: crabs, frogs and what lurks in deep water"},
    fabled: {name: "Fabled beast", description: "Creatures of old tales and bestiaries, half animal and half wonder"},
    dragon: {name: "Dragon", description: "Wyrms and their kin, the oldest and proudest of beasts"},
    human: {name: "Human", description: "People, for better or worse"},
    eldritch: {name: "Eldritch", description: "Things that should not be, and whose mere presence unsettles the mind"},
    construct: {name: "Construct", description: "Made, not born: animated armour, golems and stranger works"},
    spirit: {name: "Spirit", description: "Restless shapes of wind, flame and memory"},
    undead: {name: "Undead", description: "What died, and would not stay dead"},
};

class Enemy {

    #levelable;
    active_effects = {};

    constructor({
        name, 
        id,
        description, 
        xp_value = 1, 
        stats, 
        rank,
        family, //one of enemy_families (docs/bestiary.md); required for bestiary enemies
        loot_list = [], 
        size = "small",
        add_to_bestiary = true,
        tags = [],
        on_hit,
        on_damaged = (attacker) => { },
        on_death = (attacker) => { },
        memory_note, //{memory, text}: a translation key shown in the bestiary once the memory is remembered (see data/memories.js)
        book_note, //{book, text}: a translation key shown in the bestiary once the book is read (items.js, book_stats)
        attack_damage_type = "physical", //"magic": its blows are reduced by the hero's magic resistance instead of defense (casters, docs/magic.md M4)
        traits = [], //ids of enemy_traits (enemy_traits.js, docs/bestiary.md B2), applied in the fight (models/combat.js)
        trait_conditions = {}, //{trait_id: conditions}: a trait it only has when its conditions hold where it comes out (B4: a stag enrages in autumn)
        habits, //how it lives and hunts: shown in the bestiary once it's observed (bestiary_knowledge.js)
        weaknesses = {}, //{damage kind: "weak" | "resists" | "neutral"}: where it differs from its family (enemy_weaknesses.js, docs/bestiary.md B7)
    }) {
                    
        this.name = name;
        this.id = id;
        this.rank = rank; //from 1 (F−) to 21 (S+): its monster class and sub-tier (data/monster_classes.js); also the bestiary's order
        this.family = family;
        this.description = description; //try to keep it short
        this.xp_value = xp_value;
        this.stats = stats;
        //only magic, defense and magic_resistance can be 0 in stats, other things will cause issues
        this.stats.max_health = stats.health;
        //magic resistance (docs/magic.md): a share of the defense, unless the template has its own
        this.has_own_magic_resistance = typeof stats.magic_resistance === "number";
        if(!this.has_own_magic_resistance) {
            this.stats.magic_resistance = Math.round((stats.defense || 0) * config.enemy_magic_resistance_share);
        }
        this.loot_list = loot_list;
        this.tags = {};

        this.#levelable = new LevelableComponent(stats);

        if(tags.length) {
            for(let i = 0; i < tags.length; i++) {
                this.tags[tags[i]] = true;
            }
        } else if(Object.keys(tags).length) {
            Object.keys(tags).forEach(tag => {
                this.tags[tag] = true;
            })
        }

        this.tags[size] = true;

        this.add_to_bestiary = add_to_bestiary; //generally set it false only for SOME of challenges and keep true for everything else

        if(size !== enemy_sizes.SMALL && size !== enemy_sizes.MEDIUM && size !== enemy_sizes.LARGE) {
            throw new Error(`No such enemy size option as "${size}"!`);
        } else {
            this.size = size;
        }

        this.on_hit = on_hit || ((target, succeeded) => { });
        this.has_on_hit = !!on_hit; //the "venomous" trait needs one (enemy_traits.js)
        this.on_damaged = on_damaged;
        this.on_death = on_death;
        //try to limit the usage of those 3

        this.memory_note = memory_note;
        this.book_note = book_note;
        this.attack_damage_type = attack_damage_type;
        this.traits = traits;
        this.trait_conditions = trait_conditions; //resolved when it comes out (CombatZone.get_next_enemies(), with the context)
        this.habits = habits;
        this.weaknesses = weaknesses;
    }

    init() {
        const levelable = this.getLevelableComponent();
        levelable.stats.full.attack_power = this.stats.attack;
        levelable.stats.full.attack_points = levelable.stats.full.dexterity * Math.sqrt(levelable.stats.full.intuition);
        levelable.stats.full.evasion_points = levelable.stats.full.agility * Math.sqrt(levelable.stats.full.intuition);
    }

    getLevelableComponent() {
        return this.#levelable;
    }

    getAttackSpeed() {
        return this.getLevelableComponent().getAttackSpeed();
    }

    getAttackPower() {
        return this.getLevelableComponent().getAttackPower();
    }

    getFullStats() {
        return this.getLevelableComponent().getFullStats();
    }

    isWearingArmor() {
        return false;
    }

    getEquipment() {
        return {};
    }

    /**
     * 
     * @param {*}
     * @returns [actual damage taken; Boolean if target should faint] 
     */
    /**
     * @param {String} [damage_type] "physical" (reduced by defense + defense_modifier) or "magic" (reduced by magic_resistance, docs/magic.md)
     * @param {Boolean} [ignore_resistance] magic damage that ignores magic resistance
     */
    takeDamage({damage_values, can_faint = true, defense_modifier = 0, damage_type = "physical", ignore_resistance = false}) {

        //TODO: move this to levelable, only make a shortcut in Person?

        /*
        TODO:
                - damage types: "physical", "elemental", "magic"
                - each with it's own defense on equipment (and potentially spells)
                - damage elements (for elemental damage type)
                - resistance skills
        */

        const levelable = this.getLevelableComponent();
        let fainted;
    
        //the same rule for both types: what goes through the protection, at least 5% of the damage
        const protection = damage_type === "magic"
            ? (ignore_resistance ? 0 : (levelable.stats.full.magic_resistance || 0))
            : levelable.stats.full.defense + defense_modifier;
        damage_values = damage_values.map(val => {
            if(val < 1) {
                return Math.max(Math.ceil(10*val)/10, 0);
            } else {
                return Math.ceil(10*Math.max(val - protection, val*0.05, 1))/10;
            }
        });
        const damage_taken = damage_values.reduce((a,b)=>a+b);
        levelable.stats.full.health -= damage_taken;
    
        if(levelable.stats.full.health <= 0 && can_faint) {
            fainted = true;
            levelable.stats.full.health = 0;
        } else {
            fainted = false;
        }
    
        return {damage_taken, fainted};
    }

    get_loot({drop_chance_modifier = 1} = {}) {
        // goes through items and calculates drops
        // result is in form [{item: Item, count: item_count}, {...}, {...}]
        let loot = [];
        let item;
        
        for (let i = 0; i < this.loot_list.length; i++) {
            item = this.loot_list[i];
            if (enemy_killcount[this.name] % Math.round(1/item.chance) == 0 //bad luck mitigation - guaranteed drop every nth kill
                || item.chance * this.get_droprate_modifier(drop_chance_modifier) >= Math.random()    // checks if it should drop
            ) {
            
                let item_count = 1;
                if("count" in item) {
                    item_count = Math.round(Math.random() * (item["count"]["max"] - item["count"]["min"]) + item["count"]["min"]);
                    // calculates how much drops (from range min-max, both inclusive)
                }
                loot.push({item_id: item.item_name, "count": item_count });
            }
        }

        return loot;
    }

    /**
     * does kinda nothing nowadays, used to be more important, but leaving it in case some more things impacting droprate are added
     * @param {*} drop_chance_modifier 
     * @returns 
     */
    get_droprate_modifier(drop_chance_modifier = 1) {
        let droprate_modifier = 1 * drop_chance_modifier;

        Object.keys(this.tags).forEach(tag => {
            if(droprate_modifier_skills_for_tags[tag]) {
                droprate_modifier *= character.getTotalSkillCoefficient({ skill_id: droprate_modifier_skills_for_tags[tag], scaling_type: "multiplicative" });
            }
        });

        return droprate_modifier;
    }

    hasShield() {
        return false; // ¯\_(ツ)_/¯
    }
    getBlockStrength() {
        return 0;
    }

//atk/spd/hit/ddg/def/attack_count?

    addActiveEffectBonus(active_effects) {
        const levelable = this.getLevelableComponent();

        //method copies from hero class
        //enemies don't have stats split by category, or update stats method, so the calculations will be simpler and less accurate
        //leaving the changed/removed lines from hero for reference/comparison in case we decide to 
        //TODO merge them into a single method in the stathaver / levelable / other class?

        levelable.stats.flat.active_effects = {};
        levelable.stats.multiplier.active_effects = {};
        //levelable.bonus_skill_levels.flat.active_effects = {};
        //levelable.xp_bonuses.multiplier.active_effects = {};

        Object.keys(active_effects).forEach(effect_key => {
            let multiplier = 1;

            //let effects = this.getEffectWithBonuses(active_effects[effect_key]);
            let effects = active_effects[effect_key];
            for(const [key, value] of Object.entries(effects.stats)) {
                if(value.flat) {
                    levelable.stats.flat.active_effects[key] = (levelable.stats.flat.active_effects[key] || 0) + value.flat*multiplier;
                }

                if(value.multiplier) {
                    levelable.stats.multiplier.active_effects[key] = (levelable.stats.multiplier.active_effects[key] || 1) * value.multiplier*multiplier;
                }

            }
            //for(const [key, value] of Object.entries(effects.bonus_skill_levels)) {
            //    levelable.bonus_skill_levels.flat.active_effects[key] = (levelable.bonus_skill_levels.flat.active_effects[key] || 0) + value;
            //}
            //for(const [key, value] of Object.entries(effects.xp_multipliers)) {
            //    levelable.xp_bonuses.multiplier.active_effects[key] = (levelable.xp_bonuses.multiplier.active_effects[key] || 1) * value;
            //}
        });

        //TODO update stats -> full = (base + flat.active_eff) *multiplier. active_eff
        this.#updateStats();
    }

    #updateStats() {
        const levelable = this.getLevelableComponent();
        //const equipment = this.getEquipment();
        //const skills_needing_update = {};
        const missing_health = Math.max((levelable.stats.full["max_health"] - levelable.stats.full["health"]), 0) || 0;   
        const missing_stamina = Math.max((levelable.stats.full["max_stamina"] - levelable.stats.full["stamina"]), 0) || 0;   
        const missing_mana = Math.max((levelable.stats.full["max_mana"] - levelable.stats.full["mana"]), 0) || 0;   
        //to avoid fully restoring all whenever this function is called

        //Object.keys(levelable.bonus_skill_levels.full).forEach(bonus_target => {
        //    if(bonus_target.includes("category_")) {
        //        return;
        //        //this does not get calculated separately as it will instead be included individually for each skill
        //    }
            
        //    const category = "category_"+skills[bonus_target].category;
        //    levelable.bonus_skill_levels.full[bonus_target] = 
        //            (levelable.bonus_skill_levels.flat.equipment[bonus_target] || 0) 
        //            + (levelable.bonus_skill_levels.flat.active_effects[bonus_target] || 0) 
        //            + (levelable.bonus_skill_levels.flat.skills[bonus_target] || 0)
        //            + (levelable.bonus_skill_levels.flat.equipment[category] || 0) 
        //            + (levelable.bonus_skill_levels.flat.active_effects[category] || 0) 
        //            + (levelable.bonus_skill_levels.flat.skills[category] || 0);
            
        //    const bonus = levelable.bonus_skill_levels.full[bonus_target];

        //    if(bonus != 0){
        //        this.updateDisplayedSkillLevel(skills[bonus_target]);
        //    }        
        //});

        //this.addAllSkillLevelBonus();
        //this.addAllStanceBonus();

        Object.keys(levelable.stats.full).forEach(stat => {
            let stat_sum = 0;
            let stat_mult = 1;

            //if(stat === "block_chance") {
            //    stat_sum = config.base_block_chance + Math.round(this.getTotalLevelBonus("Shield blocking") * 10000)/10000;
            //} else if(stat === "attack_points") {
            //    stat_sum = Math.sqrt(levelable.stats.full.intuition) * levelable.stats.full.dexterity * this.getTotalSkillCoefficient({scaling_type: "multiplicative", skill_id:"Combat"});
            //} else if(stat === "evasion_points") {
            //    stat_sum = levelable.stats.full.agility * Math.sqrt(levelable.stats.full.intuition) * this.getTotalSkillCoefficient({scaling_type: "multiplicative", skill_id:"Evasion"});
            //} else {
                //just sum all flats
                Object.values(levelable.stats.flat).forEach(piece => {
                    stat_sum += (piece[stat] || 0);
                });
            //}

            Object.values(levelable.stats.multiplier).forEach(piece => {
                stat_mult *= (piece[stat] || 1);
            });

            levelable.stats.full[stat] = (levelable.base_stats[stat] + stat_sum) * stat_mult;

            levelable.stats.total_flat[stat] =  levelable.base_stats[stat] + stat_sum;
            levelable.stats.total_multiplier[stat] = stat_mult || 1;

            if(stat === "health") {
                levelable.stats.full.health = Math.max(0, levelable.stats.full["max_health"] - missing_health);
            } else if(stat === "stamina") {
                levelable.stats.full.stamina = Math.max(0, levelable.stats.full["max_stamina"] - missing_stamina);
            } else if(stat === "mana") {
                levelable.stats.full.mana = Math.max(0, levelable.stats.full["max_mana"] - missing_mana);
            }
        });

        
        //if(equipment.weapon != null) { 
        //    //has weapon
        //    levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * equipment.weapon.getAttack() * levelable.stats.total_multiplier.attack_power;
        //} else {
        //    //has no weapon
        //    //levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * (1+skills["Unarmed"].getCurrentLvl()*0.1) * levelable.stats.total_multiplier.attack_power;
        //    levelable.stats.full.attack_power = (levelable.stats.full.strength/10) * levelable.stats.total_multiplier.attack_power * levelable.stats.full.unarmed_power;
        //}
        
        levelable.stats.total_flat.attack_power = levelable.stats.full.attack_power/levelable.stats.total_multiplier.attack_power;
        //Object.keys(levelable.xp_bonuses.total_multiplier).forEach(bonus_target => {
        //    levelable.xp_bonuses.total_multiplier[bonus_target] = 
        //            (levelable.xp_bonuses.multiplier.race[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.levels[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.skills[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.books[bonus_target] || 1)
        //            * (levelable.xp_bonuses.multiplier.active_effects[bonus_target] || 1);
        //});

        //return skills_needing_update;
    }
}

const enemy_abilites = {
    bufotoxin(duration) {
        let statuses = ["Irritation", "Confusion", "Hallucinations",
            "Weak necrotizing venom", "Mild necrotizing venom",
            "Paralysing poison", "Infected lungs", "Convulsive poison"];

        add_active_effect(
            statuses[Math.floor(Math.random() * statuses.length)],
            duration);
    },
    stone_gaze(duration) {
        add_active_effect("petrified", duration);
    }
};

//regular enemies
(function(){
    /*
    lore note:
    wolf rats are semi-magical creatures that feed on natural magical energy; cave near the village, where they live, is filled up with it on lower levels, 
    providing them with a perfect environment;
    rats on the surface are ones that were kicked out (because space is limited and they were weak), half starving and trying to quench their hunger by eating plants and stuff
    

    */
    enemy_templates["Starving wolf rat"] = new Enemy({
        name: "Starving wolf rat",
        description: "Rat with size of a dog, starved and weakened",
        xp_value: 1,
        rank: 1,
        family: "beast",
        habits: "Driven out of the nests by stronger rats, it roams the fields around the village and bites at anything that might be food",
        size: "small",
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 20, attack: 4, agility: 5, dexterity: 4, magic: 0, intuition: 5, attack_speed: .8, defense: 0, magic_resistance: 1},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01}
        ]
    });

    enemy_templates["Wolf rat"] = new Enemy({
        name: "Wolf rat",
        description: "Rat with size of a dog",
        xp_value: 1,
        rank: 1,
        family: "beast",
        habits: "Lives in large nests deep in the caves and comes out to forage in groups, squealing to call the others",
        size: "small",
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 30, attack: 6, agility: 6, dexterity: 5, intuition: 6, magic: 0, attack_speed: 1, defense: 1, magic_resistance: 3},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01},
        ]
    });
    enemy_templates["Elite wolf rat"] = new Enemy({
        name: "Elite wolf rat",
        description: "Rat with size of a dog, much more ferocious than its relatives",
        xp_value: 4,
        rank: 2,
        family: "beast",
        habits: "Leads the foraging groups of its nest. It never fights alone, and the others grow bolder around it",
        traits: ["pack"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 80, attack: 32, agility: 30, dexterity: 24, intuition: 24, magic: 0, attack_speed: 1.5, defense: 8, magic_resistance: 8},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
        ]
    });
    enemy_templates["Mana-gorged wolf rat"] = new Enemy({
        //a caster (docs/magic.md, M4): its blows are magic, against the hero's magic resistance (a share of the defense, and wards);
        //one in four rats of the cave depths
        name: "Mana-gorged wolf rat",
        description: "A wolf rat that gorged itself on the mana pooled in the depths of the cave. Its fur crackles with sparks, and its bite burns like one",
        xp_value: 2,
        rank: 2,
        family: "beast",
        habits: "Lies for days by the pools of mana in the depths, and lashes out with stray sparks when disturbed",
        size: "small",
        tags: ["living", "beast", "wolf rat"],
        stats: {health: 24, attack: 4, agility: 6, dexterity: 5, intuition: 7, magic: 0, attack_speed: 1, defense: 0, magic_resistance: 6},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.01},
        ]
    });
    enemy_templates["Elite wolf rat guardian"] = new Enemy({
        name: "Elite wolf rat guardian",
        description: "It's no longer dog-sized, but rather around the size of an average wolf, with thicker skin, longer claws and pure insanity in the eyes",
        xp_value: 15,
        rank: 6,
        family: "beast",
        habits: "Sleeps across the entrance of the deepest nest and wakes at the faintest smell of an intruder",
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "wolf rat", "monster"],
        stats: {health: 600, attack: 60, agility: 50, dexterity: 50, intuition: 50, magic: 0, attack_speed: 1.2, defense: 30, magic_resistance: 20},
        loot_list: [
            {item_name: "Rat tail", chance: 0.04},
            {item_name: "Rat fang", chance: 0.04},
            {item_name: "Rat pelt", chance: 0.02},
            {item_name: "Weak monster bone", chance: 0.005},
        ]
    });
    enemy_templates["Wall rat"] = new Enemy({
        name: "Wall rat",
        description: "They don't live in the walls, they ARE the walls. Insane writhing masses of teeth, fangs, and tails, that make no logical sense. An abomination that cannot exist, and yet it does",
        xp_value: 50,
        rank: 13,
        family: "eldritch",
        habits: "Never seen leaving the walls it's part of. Those who stay too long near it hear whispers that aren't there",
        traits: ["unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "wolf rat", "monster", "eldritch"],
        stats: {health: 4000, attack: 100, agility: 2, dexterity: 120, intuition: 200, magic: 0, attack_speed: 2, attack_count: 4, defense: 20, magic_resistance: 40},
        loot_list: [
            {item_name: "Rat tail", chance: 0.08},
            {item_name: "Rat fang", chance: 0.08},
        ],
    });

    enemy_templates["Starving wolf"] = new Enemy({
        name: "Starving wolf", description: "A big, wild and hungry canine", 
        xp_value: 5,
        rank: 3,
        family: "beast",
        habits: "Cast out of its pack or the last of one, it follows travellers on the forest road from a distance, waiting for a weakness",
        traits: ["pack"],
        tags: ["living", "beast"],
        stats: {health: 200, attack: 22, agility: 34, dexterity: 34, intuition: 32, magic: 0, attack_speed: 1, defense: 12},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Young wolf"] = new Enemy({
        name: "Young wolf",
        description: "A small, wild canine",
        xp_value: 5,
        rank: 3,
        family: "beast",
        habits: "Hunts with its siblings at the edge of the forest, learning the ways of the pack",
        traits: ["pack"],
        tags: ["living", "beast"],
        stats: {health: 150, attack: 25, agility: 34, dexterity: 30, intuition: 24, magic: 0, attack_speed: 1.4, defense: 6},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.03},
            {item_name: "Wolf pelt", chance: 0.01},
        ],
        size: enemy_sizes.SMALL,
    });

    enemy_templates["Wolf"] = new Enemy({
        name: "Wolf",
        description: "A large, wild canine",
        xp_value: 8,
        rank: 4,
        family: "beast",
        habits: "Hunts in packs that circle their prey and strike together; a lone wolf is rarely alone for long",
        traits: ["pack"],
        tags: ["living", "beast"],
        stats: {health: 250, attack: 40, agility: 50, dexterity: 50, intuition: 40, magic: 0, attack_speed: 1.3, defense: 20},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.04},
            {item_name: "Wolf pelt", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0005}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Direwolf"] = new Enemy({
        name: "Direwolf",
        description: "A powerful wild wolf variant of unmatched ferocity",
        xp_value: 20,
        rank: 10,
        family: "beast",
        habits: "Rules the deeper forest with a pack of its kind, and drives off any other predator from its hunting grounds",
        traits: ["pack"],
        tags: ["living", "beast"],
        stats: {health: 1000, attack: 160, agility: 160, dexterity: 70, intuition: 70, magic: 0, attack_speed: 1.4, defense: 30},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.08},
            {item_name: "Wolf pelt", chance: 0.04},
            {item_name: "High quality wolf fang", chance: 0.001},
            {item_name: "Weak monster bone", chance: 0.02},
            {item_name: "Direwolf hide", chance: 0.02}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Direwolf hunter"] = new Enemy({
        name: "Direwolf hunter",
        description: "A powerful wild wolf variant of unmatched ferocity, the strongest and heaviest out of all direwolves",
        xp_value: 30,
        rank: 11,
        family: "beast",
        habits: "The pack's chosen hunter, sent ahead to bring down the largest prey. The pack is never far behind",
        traits: ["pack"],
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 240, agility: 130, dexterity: 80, intuition: 90, magic: 0, attack_speed: 1.1, defense: 40},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.06},
            {item_name: "Weak monster bone", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0015},
            {item_name: "Direwolf hide", chance: 0.03}
        ],
        size: enemy_sizes.MEDIUM,
    });

    //creatures of classes F and E (docs/bestiary.md, B3): the fields, the caves, the forest, and three new zones (the Bandit camp, the
    //Town sewers and the Rocky ledge); their stats stay inside the bands of their sub-tier (bestiary_report() in the dev console)
    enemy_templates["Crop beetle"] = new Enemy({
        name: "Crop beetle",
        description: "A beetle as big as a fist, with a green and gold shell that turns a blade aside. Farmers hate it more than the rats",
        xp_value: 1,
        rank: 1,
        family: "insect",
        habits: "Chews through the grain of the fields from spring to autumn, and digs itself into the cold earth for the winter",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary crop beetle field note"}, //docs/bestiary.md, B6
        traits: ["shell"],
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 30, attack: 5, agility: 3, dexterity: 5, intuition: 4, magic: 0, attack_speed: 0.7, defense: 1, magic_resistance: 2},
    });
    enemy_templates["Cave bat"] = new Enemy({
        name: "Cave bat",
        description: "A bat with a wingspan wider than your arms, whose shrieks echo through the tunnels long before you see it",
        xp_value: 1,
        rank: 1,
        family: "beast",
        habits: "Hangs in clusters from the ceilings of the cave and drops on whatever disturbs its sleep, flitting out of reach between bites",
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 22, attack: 5, agility: 12, dexterity: 6, intuition: 6, magic: 0, attack_speed: 1.4, defense: 0, magic_resistance: 2},
    });
    enemy_templates["Carrion crow"] = new Enemy({
        name: "Carrion crow",
        description: "A big black crow with a beak like an awl. It's far too bold for a bird, and looks at you as if it's waiting",
        xp_value: 2,
        rank: 2,
        family: "bird",
        habits: "Circles the fields by day, picking at what the rats leave behind, and hoards anything that shines",
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 60, attack: 15, agility: 32, dexterity: 22, intuition: 20, magic: 0, attack_speed: 1.2, defense: 3, magic_resistance: 3},
        loot_list: [
            {item_name: "Shiny trinket", chance: 0.04},
        ],
    });
    enemy_templates["Giant centipede"] = new Enemy({
        name: "Giant centipede",
        description: "A centipede as long as a man is tall, with a hundred legs clicking on the stone and a pair of hooked fangs",
        xp_value: 3,
        rank: 2,
        family: "insect",
        habits: "Hunts the rats of the cave depths in the dark, and its bite leaves a burning venom",
        traits: ["venomous"],
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 70, attack: 18, agility: 24, dexterity: 22, intuition: 15, magic: 0, attack_speed: 1.1, defense: 6, magic_resistance: 4},
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Centipede venom", 5);
                return "The centipede's fangs leave a burning venom in the wound";
            }
        },
    });
    enemy_templates["Stray dog"] = new Enemy({
        name: "Stray dog",
        description: "A big, mangy dog that ran away from a farm long ago. What's left of its trust in people went with it",
        xp_value: 5,
        rank: 3,
        family: "beast",
        habits: "Roams the edge of the forest at night with others like it, and comes close to the village when it's hungry",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 160, attack: 22, agility: 32, dexterity: 30, intuition: 26, magic: 0, attack_speed: 1.3, defense: 7, magic_resistance: 5},
        loot_list: [
            {item_name: "Wolf pelt", chance: 0.01},
        ],
    });
    enemy_templates["Viper"] = new Enemy({
        name: "Viper",
        description: "A thick, short snake with a zigzag down its back. It strikes faster than the eye can follow",
        xp_value: 5,
        rank: 3,
        family: "reptile",
        habits: "Basks on the warm stones of the forest in summer, and only bites when stepped on, but then it bites hard",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary viper field note"}, //docs/bestiary.md, B6
        traits: ["venomous"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 150, attack: 30, agility: 40, dexterity: 38, intuition: 20, magic: 0, attack_speed: 1.6, defense: 6, magic_resistance: 5},
        loot_list: [
            {item_name: "Viper venom", chance: 0.05},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Viper bite", 10);
                return "The viper's bite burns with venom";
            }
        },
    });

    enemy_templates["Badger"] = new Enemy({
        name: "Badger",
        description: "A squat, striped beast with claws made for digging. It doesn't look dangerous, until it decides you're the threat",
        xp_value: 8,
        rank: 4,
        family: "beast",
        habits: "Digs its setts among the roots of the deep forest. It backs down from nothing, and a wounded one fights like a cornered wolf",
        traits: ["enrages"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 300, attack: 40, agility: 35, dexterity: 45, intuition: 35, magic: 0, attack_speed: 1.1, defense: 22, magic_resistance: 10},
        loot_list: [
            {item_name: "Wolf pelt", chance: 0.03},
            {item_name: "Animal fat", chance: 0.02},
        ],
    });
    enemy_templates["Hornet swarm"] = new Enemy({
        name: "Hornet swarm",
        description: "A cloud of hornets as long as your thumb, droning so loud you feel it in your teeth",
        xp_value: 8,
        rank: 4,
        family: "insect",
        habits: "Builds its paper nests high in the trees of the deep forest in summer, and the whole swarm comes out when one is touched",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary hornet swarm field note"}, //docs/bestiary.md, B6
        traits: ["venomous", "flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 260, attack: 12, attack_count: 3, agility: 80, dexterity: 60, intuition: 30, magic: 0, attack_speed: 1.4, defense: 15, magic_resistance: 8},
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Hornet stings", 10);
                return "The hornets' stings swell and burn";
            }
        },
    });
    enemy_templates["Highway bandit"] = new Enemy({
        name: "Highway bandit",
        description: "A ragged robber with a rusty blade and a scarf over the face, who'd rather you handed over your purse",
        xp_value: 8,
        rank: 4,
        family: "human",
        habits: "Lies in wait along the forest road with the rest of the band, and never attacks alone",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 320, attack: 42, agility: 45, dexterity: 48, intuition: 40, magic: 0, attack_speed: 1.2, defense: 22, magic_resistance: 10},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.05},
        ],
    });
    enemy_templates["Giant leech"] = new Enemy({
        name: "Giant leech",
        description: "A slick black leech as long as your leg. Once it latches on, it swells visibly with every gulp",
        xp_value: 10,
        rank: 5,
        family: "aquatic",
        habits: "Drifts in the stagnant water of the town's sewers and fastens itself on anything warm that wades through",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["living"],
        stats: {health: 460, attack: 45, agility: 20, dexterity: 50, intuition: 25, magic: 0, attack_speed: 0.9, defense: 24, magic_resistance: 10},
    });
    enemy_templates["Mountain lynx"] = new Enemy({
        name: "Mountain lynx",
        description: "A grey cat the size of a wolf, with tufted ears and paws as wide as your palm",
        xp_value: 10,
        rank: 5,
        family: "beast",
        habits: "Waits motionless on the ledges above the mountain path, and drops on its prey from above before it knows anything is there",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 440, attack: 55, agility: 70, dexterity: 60, intuition: 50, magic: 0, attack_speed: 1.3, defense: 24, magic_resistance: 12},
        loot_list: [
            {item_name: "Wolf pelt", chance: 0.03},
        ],
    });
    enemy_templates["Cliff eagle"] = new Enemy({
        name: "Cliff eagle",
        description: "A great brown eagle with talons that could carry off a lamb, or try to carry off you",
        xp_value: 10,
        rank: 5,
        family: "bird",
        habits: "Nests on the cliffs above the mountain path and hunts by day, diving from high above and climbing out of reach",
        traits: ["flying"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 400, attack: 48, agility: 80, dexterity: 60, intuition: 55, magic: 0, attack_speed: 1.4, defense: 22, magic_resistance: 12},
    });
    enemy_templates["Bandit archer"] = new Enemy({
        name: "Bandit archer",
        description: "A bandit with a hunting bow and a quiver of crooked arrows, who keeps well behind the others",
        xp_value: 10,
        rank: 5,
        family: "human",
        habits: "Covers the band from the trees around the camp, and shoots at whoever comes too close to the loot",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 420, attack: 55, agility: 50, dexterity: 65, intuition: 50, magic: 0, attack_speed: 1.0, defense: 22, magic_resistance: 12},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.05},
        ],
    });
    enemy_templates["Rat king"] = new Enemy({
        name: "Rat king",
        description: "A dozen wolf rats whose tails grew knotted together into one writhing mass. It shouldn't be able to move, and yet it hunts",
        xp_value: 15,
        rank: 6,
        family: "beast",
        habits: "Lies at the heart of the sewers, fed by the rats around it. Its wounds close as fast as one rat takes the place of another",
        traits: ["regenerates"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "wolf rat", "monster"],
        stats: {health: 520, attack: 30, attack_count: 2, agility: 40, dexterity: 55, intuition: 50, magic: 0, attack_speed: 1.2, defense: 28, magic_resistance: 15},
        loot_list: [
            {item_name: "Rat king's knot", chance: 0.1},
            {item_name: "Rat pelt", chance: 0.05},
            {item_name: "Rat tail", chance: 0.1},
        ],
    });
    enemy_templates["Bandit chief"] = new Enemy({
        name: "Bandit chief",
        description: "A broad, scarred man in a stolen mail shirt, who leads the band with a heavy blade and a heavier fist",
        xp_value: 15,
        rank: 6,
        family: "human",
        habits: "Keeps to the camp and counts the loot, and only comes out when his men are losing. Wounded, he fights in a blind rage",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 650, attack: 65, agility: 55, dexterity: 65, intuition: 60, magic: 0, attack_speed: 1.2, defense: 35, magic_resistance: 15},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.3, count: {min: 1, max: 3}},
            {item_name: "Iron ore", chance: 0.1, count: {min: 1, max: 2}},
        ],
    });
    enemy_templates["Barghest"] = new Enemy({
        //a spirit with magic blows (attack_damage_type, docs/magic.md M4), on the darkest nights only
        name: "Barghest",
        description: "A black hound as big as a calf, with eyes like coals. Its paws leave no prints, and its bite chills more than it tears",
        xp_value: 15,
        rank: 6,
        family: "spirit",
        habits: "Walks the forest and the edge of the village on moonless nights. Folk say it feeds on the warmth of those it bites",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary barghest field note"}, //docs/bestiary.md, B6
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["monster"],
        stats: {health: 520, attack: 60, agility: 60, dexterity: 60, intuition: 70, magic: 0, attack_speed: 1.2, defense: 25, magic_resistance: 60},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Barghest fang", chance: 0.1},
        ],
    });

    //docs/bestiary.md, B4: classes D and C
    enemy_templates["Stag"] = new Enemy({
        //its enrage only comes in the rut (trait_conditions)
        name: "Stag",
        description: "A red deer as tall as a man at the shoulder, crowned with a wide spread of antlers",
        xp_value: 12,
        rank: 7,
        family: "beast",
        habits: "Grazes the forest clearings at dawn and dusk. Shy most of the year, but in the autumn rut it charges anything that comes near its hinds",
        traits: ["enrages"],
        trait_conditions: {enrages: {season: {yes: "Autumn"}}},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 650, attack: 60, agility: 70, dexterity: 60, intuition: 60, magic: 0, attack_speed: 1.1, defense: 30},
        loot_list: [
            {item_name: "Mountain goat hide", chance: 0.04},
        ],
    });

    enemy_templates["Gang enforcer"] = new Enemy({
        name: "Gang enforcer",
        description: "A broad, scarred brute with an iron-studded club, who collects the gang's debts in person",
        xp_value: 15,
        rank: 8,
        family: "human",
        habits: "Stays in the back rooms of the gang's hideout and only comes out when the thugs can't handle something. Hurt him, and he stops holding back",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 1000, attack: 110, agility: 70, dexterity: 80, intuition: 70, magic: 0, attack_speed: 1.2, defense: 50},
    });

    enemy_templates["Wolpertinger"] = new Enemy({
        name: "Wolpertinger",
        description: "A hare with a roe's antlers, a pheasant's wings and the fangs of a marten. Hunters swear it's real, and nobody believes them",
        xp_value: 20,
        rank: 9,
        family: "fabled",
        habits: "Comes out at the edge of the forest clearings at dusk, and only for a moment. It leaps from the grass at whoever lingers there",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary wolpertinger field note"}, //docs/bestiary.md, B6
        traits: ["flying", "ambush"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 900, attack: 160, agility: 220, dexterity: 160, intuition: 120, magic: 0, attack_speed: 1.4, defense: 50},
        loot_list: [
            {item_name: "Wolpertinger antler", chance: 0.1},
        ],
    });

    enemy_templates["Giant pike"] = new Enemy({
        name: "Giant pike",
        description: "A pike longer than a rowing boat, with a jaw full of backward-pointing teeth",
        xp_value: 25,
        rank: 10,
        family: "aquatic",
        habits: "Lurks in the reeds of the shallows, still as a log, and lunges at whatever wades in. It drags crabs off the shore when it's hungry",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 1200, attack: 170, agility: 150, dexterity: 120, intuition: 80, magic: 0, attack_speed: 1.2, defense: 35},
        loot_list: [
            {item_name: "Pike", chance: 0.06},
        ],
    });

    enemy_templates["Leucrota"] = new Enemy({
        name: "Leucrota",
        description: "A lean beast the size of a donkey, with a badger's head, a lion's legs and a mouth split from ear to ear, lined with a single ridge of bone",
        xp_value: 25,
        rank: 10,
        family: "fabled",
        habits: "Hunts the canyon ledges at night. It calls out in a human voice, names and cries for help, and waits for whoever comes to answer",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary leucrota far note"}, //docs/bestiary.md, B6
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "monster"],
        stats: {health: 1400, attack: 190, agility: 200, dexterity: 150, intuition: 130, magic: 0, attack_speed: 1.3, defense: 45},
        loot_list: [
            {item_name: "Direwolf hide", chance: 0.03},
            {item_name: "Weak monster bone", chance: 0.03},
        ],
    });

    enemy_templates["Yale"] = new Enemy({
        name: "Yale",
        description: "A goat-like beast as big as a horse, with tusks like a boar's and two long horns it can swivel, one forward and one back",
        xp_value: 30,
        rank: 11,
        family: "fabled",
        habits: "Grazes the high meadows in small herds. It fights with one horn and keeps the other back, swinging it forward when the first one breaks",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 2400, attack: 200, agility: 120, dexterity: 100, intuition: 100, magic: 0, attack_speed: 1, defense: 75},
        loot_list: [
            {item_name: "Mountain goat horn", chance: 0.04},
            {item_name: "Almiraj fur", chance: 0.02},
        ],
    });

    enemy_templates["Snow leopard"] = new Enemy({
        name: "Snow leopard",
        description: "A big grey cat with smoky rosettes and a tail as long as its body, almost invisible against the rocks",
        xp_value: 30,
        rank: 11,
        family: "beast",
        weaknesses: {frost: "resists"},
        habits: "Stalks the almiraj warrens of the high meadows from the rocks above. It comes down more often in winter, when hunger drives it",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 1900, attack: 260, agility: 280, dexterity: 200, intuition: 150, magic: 0, attack_speed: 1.4, defense: 40},
        loot_list: [
            {item_name: "Almiraj fur", chance: 0.04},
        ],
    });

    enemy_templates["Kelpie"] = new Enemy({
        //a water spirit horse with magic blows (attack_damage_type, docs/magic.md M4), out in the rain or at night
        name: "Kelpie",
        description: "A black horse standing in the shallows, its mane dripping with river weed. Its eyes are those of something that has never been a horse",
        xp_value: 40,
        rank: 12,
        family: "fabled",
        weaknesses: {lightning: "weak"},
        habits: "Rises from the river in the rain and at night, and waits on the shore for a rider. Whoever touches it can't let go, and it drinks their strength as it drags them under",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary kelpie far note"}, //docs/bestiary.md, B6
        traits: ["drains"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 3000, attack: 380, agility: 160, dexterity: 120, intuition: 150, magic: 0, attack_speed: 0.9, defense: 60, magic_resistance: 120},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Kelpie mane", chance: 0.1},
        ],
    });

    enemy_templates["Bonnacon"] = new Enemy({
        name: "Bonnacon",
        description: "A bull-like beast with a horse's mane and horns that curl back on themselves, useless for fighting. It has another weapon",
        xp_value: 40,
        rank: 12,
        family: "fabled",
        habits: "Grazes the canyon ledges in herds. When threatened, it sprays scalding dung over a whole stone's throw, and a hurt one sprays more",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 3800, attack: 360, agility: 60, dexterity: 120, intuition: 80, magic: 0, attack_speed: 0.8, defense: 70},
        loot_list: [
            {item_name: "Direwolf hide", chance: 0.04},
            {item_name: "Weak monster bone", chance: 0.04},
        ],
        on_hit: () => {
            if(Math.random() < 0.25) {
                add_active_effect("Caustic burns", 10);
                return "The bonnacon's scalding dung burns your skin";
            }
        },
    });

    //docs/bestiary.md, B5: classes B and A
    enemy_templates["Eyeless crawler"] = new Enemy({
        name: "Eyeless crawler",
        description: "A pale, blind thing as long as a man, crawling on far too many joints. It turns towards the sound of your heartbeat",
        xp_value: 55,
        rank: 13,
        family: "eldritch",
        habits: "Crawls out of the cracks of the writhing depths, where no light has ever been. Thinking clearly near it is hard, as if the dark had seeped into your head",
        traits: ["unnatural"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "monster", "eldritch"],
        stats: {health: 3800, attack: 450, agility: 120, dexterity: 220, intuition: 60, magic: 0, attack_speed: 1.3, defense: 200},
        loot_list: [
            {item_name: "Monster bone", chance: 0.03},
        ],
    });

    enemy_templates["Wolverine"] = new Enemy({
        name: "Wolverine",
        description: "A squat, heavy-shouldered beast no larger than a dog, that even bears step aside for",
        xp_value: 60,
        rank: 13,
        family: "beast",
        habits: "Takes over the bears' den when it pleases, and eats whatever the bears leave. It never backs down, and a wounded one fights twice as hard",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 3600, attack: 650, agility: 220, dexterity: 260, intuition: 160, magic: 0, attack_speed: 1.6, defense: 200},
        loot_list: [
            {item_name: "Bear hide", chance: 0.04},
        ],
    });

    enemy_templates["Mountain troll"] = new Enemy({
        name: "Mountain troll",
        description: "A hulking, grey-skinned giant with a jutting jaw and moss growing in the folds of its hide. Cuts close on it while you watch",
        xp_value: 75,
        rank: 14,
        family: "fabled",
        weaknesses: {fire: "weak"},
        habits: "Lives among the rocks of the high pass and throws boulders at whatever crosses it. Its wounds close almost as fast as they open, and its blood keeps some of that power for a while",
        traits: ["regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "monster"],
        stats: {health: 6200, attack: 550, agility: 80, dexterity: 150, intuition: 60, magic: 0, attack_speed: 0.7, defense: 460},
        loot_list: [
            {item_name: "Troll blood", chance: 0.1},
            {item_name: "Monster bone", chance: 0.04},
        ],
    });

    enemy_templates["Amphisbaena"] = new Enemy({
        //two blows per action (attack_count): one from each head
        name: "Amphisbaena",
        description: "A serpent with a head at each end of its body, and both of them awake",
        xp_value: 75,
        rank: 14,
        family: "reptile",
        habits: "Lies coiled in a hoop among the brambles, a head at each side, so nothing can creep up on it. When it strikes, both heads bite at once",
        traits: ["venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 6500, attack: 290, attack_count: 2, agility: 260, dexterity: 320, intuition: 140, magic: 0, attack_speed: 1.2, defense: 450},
        loot_list: [
            {item_name: "Monster bone", chance: 0.04},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Amphisbaena venom", 15);
                return "The amphisbaena's fangs leave their venom in you";
            }
        },
    });

    enemy_templates["Wyvern"] = new Enemy({
        name: "Wyvern",
        description: "A two-legged dragon the size of a horse, with leathery wings and a barbed tail",
        xp_value: 90,
        rank: 15,
        family: "dragon",
        habits: "Nests on the cliffs above the high pass and dives on whatever moves below. The barb of its tail is full of venom",
        traits: ["flying", "venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 9500, attack: 600, agility: 320, dexterity: 300, intuition: 180, magic: 0, attack_speed: 1.1, defense: 400},
        loot_list: [
            {item_name: "Monster bone", chance: 0.05},
            {item_name: "Bandersnatch hide", chance: 0.03},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Wyvern venom", 15);
                return "The wyvern's barbed tail stings you";
            }
        },
    });

    enemy_templates["Lake serpent"] = new Enemy({
        name: "Lake serpent",
        description: "A long, finned neck rises out of the lake, then another loop of the same body much further out",
        xp_value: 85,
        rank: 15,
        family: "aquatic",
        habits: "Lives in the deep middle of the lake and only comes near the shore when the rain hides it, to hunt the frogs",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary lake serpent far note"}, //docs/bestiary.md, B6
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 10500, attack: 650, agility: 260, dexterity: 280, intuition: 120, magic: 0, attack_speed: 1, defense: 440},
        loot_list: [
            {item_name: "Frog hide", chance: 0.04},
            {item_name: "Monster bone", chance: 0.04},
        ],
    });

    enemy_templates["Whispering mass"] = new Enemy({
        //an eldritch caster with magic blows (attack_damage_type, docs/magic.md M4)
        name: "Whispering mass",
        description: "A heap of flesh that shifts and folds over itself, covered in mouths. All of them are whispering",
        xp_value: 90,
        rank: 15,
        family: "eldritch",
        habits: "Fills the deepest tunnels of the writhing depths. Blades sink into it without finding anything vital, and its whispers go straight to the mind, where no armour helps",
        traits: ["unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["monster", "eldritch"],
        stats: {health: 9000, attack: 520, agility: 100, dexterity: 220, intuition: 300, magic: 0, attack_speed: 1, defense: 400, magic_resistance: 300},
        attack_damage_type: "magic",
        loot_list: [],
    });

    enemy_templates["Cockatrice"] = new Enemy({
        name: "Cockatrice",
        description: "A rooster's head and legs on the coiling body of a serpent, as large as a calf",
        xp_value: 130,
        rank: 16,
        family: "reptile",
        habits: "Hatches from eggs left in the warm mud of the sunken grove. Its gaze stiffens the limbs of whoever meets it, and its bite carries venom",
        traits: ["venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 9500, attack: 700, agility: 300, dexterity: 380, intuition: 200, magic: 0, attack_speed: 1.4, defense: 600},
        loot_list: [
            {item_name: "Monster beak", chance: 0.04},
            {item_name: "Alligator skin", chance: 0.03},
        ],
        on_hit: () => {
            const roll = Math.random();
            if(roll < 0.15) {
                add_active_effect("Cockatrice glance", 10);
                return "You meet the cockatrice's gaze, and your limbs stiffen";
            } else if(roll < 0.3) {
                add_active_effect("Cockatrice venom", 15);
                return "The cockatrice's bite leaves its venom in you";
            }
        },
    });

    enemy_templates["Star wisp"] = new Enemy({
        //a spirit with magic blows (attack_damage_type, docs/magic.md M4), out at night only
        name: "Star wisp",
        description: "A drifting mote of pale light, as bright as a star seen up close. It hums with a sound you feel in your teeth",
        xp_value: 130,
        rank: 16,
        family: "spirit",
        weaknesses: {lightning: "resists"},
        habits: "Rises from the glassy floor of the crater at night, where the star's metal still remembers the sky. Its touch burns with a cold light, and blades pass through it more often than not",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary star wisp far note"}, //docs/bestiary.md, B6
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["monster"],
        stats: {health: 9000, attack: 680, agility: 400, dexterity: 300, intuition: 300, magic: 0, attack_speed: 1.2, defense: 600, magic_resistance: 900},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Meteoric iron ore", chance: 0.02},
        ],
    });

    enemy_templates["Manticore"] = new Enemy({
        name: "Manticore",
        description: "A lion's body, a man's face with three rows of teeth, and a scorpion's tail bristling with spines",
        xp_value: 220,
        rank: 17,
        family: "fabled",
        habits: "Lairs in the caves of the eyrie and waits above the paths. Its first leap comes from nowhere, and the spines it flings from its tail are poisoned",
        traits: ["venomous", "ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "monster"],
        stats: {health: 14000, attack: 820, agility: 300, dexterity: 380, intuition: 260, magic: 0, attack_speed: 1.2, defense: 520},
        loot_list: [
            {item_name: "Manticore spine", chance: 0.05},
            {item_name: "Monster bone", chance: 0.05},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Manticore venom", 15);
                return "One of the manticore's spines sinks into you";
            }
        },
    });

    enemy_templates["Gryphon"] = new Enemy({
        name: "Gryphon",
        description: "An eagle's head and wings on the body of a lion, larger than a warhorse",
        xp_value: 260,
        rank: 18,
        family: "fabled",
        habits: "Rules the eyrie and the skies around it. It strikes from above and is gone again before a blade can reach it",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 19000, attack: 880, agility: 360, dexterity: 400, intuition: 280, magic: 0, attack_speed: 1.1, defense: 720},
        loot_list: [
            {item_name: "Gryphon feather", chance: 0.08},
            {item_name: "Gryphon pinion", chance: 0.01},
        ],
    });

    enemy_templates["Lindworm"] = new Enemy({
        name: "Lindworm",
        description: "A wingless dragon with only two forelegs, dragging its serpent's body through the black water",
        xp_value: 280,
        rank: 18,
        family: "dragon",
        habits: "Sleeps coiled among the drowned roots of the sunken grove. Its bite rots the flesh, and its blood, they say, gives strength to whoever dares to drink it",
        traits: ["venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 21000, attack: 900, agility: 240, dexterity: 360, intuition: 220, magic: 0, attack_speed: 0.9, defense: 720},
        loot_list: [
            {item_name: "Lindworm blood", chance: 0.1},
            {item_name: "Alligator skin", chance: 0.04},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Lindworm venom", 15);
                return "The lindworm's bite starts to rot your flesh";
            }
        },
    });

    //docs/bestiary.md, B6: class S
    enemy_templates["Miasma wraith"] = new Enemy({
        //a spirit with magic blows that drains, out at night only
        name: "Miasma wraith",
        description: "A shape of green mist with a face that never stays the same, drifting a hand's breadth above the poisoned grass",
        xp_value: 300,
        rank: 19,
        family: "spirit",
        weaknesses: {fire: "weak"},
        habits: "Gathers out of the meadow's fumes after nightfall, and feeds on the warmth of the living until they are as cold as the mist",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary miasma wraith far note"}, //docs/bestiary.md, B6
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["monster"],
        stats: {health: 22000, attack: 720, agility: 380, dexterity: 380, intuition: 400, magic: 0, attack_speed: 1.3, defense: 560, magic_resistance: 900},
        attack_damage_type: "magic",
        loot_list: [],
    });
    enemy_templates["Hart of ages"] = new Enemy({
        //its blows slow the hero ("Weight of years", Chronomancy-like)
        name: "Hart of ages",
        description: "A white stag with antlers like the branches of an old oak. Moss grows on them, and the years seem to slow down around it",
        xp_value: 320,
        rank: 19,
        family: "fabled",
        habits: "Walks the edge of the nightmane pasture, where the light still reaches. Whatever its antlers touch grows old for a moment, and moves like it",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 24000, attack: 820, agility: 380, dexterity: 400, intuition: 320, magic: 0, attack_speed: 1.2, defense: 640, magic_resistance: 300},
        loot_list: [
            {item_name: "Nightmane pelt", chance: 0.02},
            {item_name: "Monster bone", chance: 0.04},
            {item_name: "Ageless antler", chance: 0.01},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Weight of years", 10);
                return "The hart's antlers brush you, and your arms feel decades older";
            }
        },
    });
    enemy_templates["Boneyard revenant"] = new Enemy({
        //rises again, out at night only
        name: "Boneyard revenant",
        description: "The bones of a giant, put back together all wrong and walking. Something in its empty chest still burns",
        xp_value: 380,
        rank: 20,
        family: "undead",
        habits: "Pulls itself out of the boneyard at night, and doesn't stay down the first time it falls",
        book_note: {book: "Bestiary of the far wilds", text: "bestiary boneyard revenant far note"}, //docs/bestiary.md, B6
        traits: ["rises_again"],
        size: enemy_sizes.LARGE,
        tags: ["undead", "monster"],
        stats: {health: 22000, attack: 900, agility: 240, dexterity: 380, intuition: 200, magic: 0, attack_speed: 1, defense: 700},
        loot_list: [
            {item_name: "Ancient bone", chance: 0.03},
            {item_name: "Monster bone", chance: 0.05},
        ],
    });
    enemy_templates["Timeworn sentinel"] = new Enemy({
        //a shell: two thirds of its defense, with an explicit magic resistance (docs/bestiary.md, B2)
        name: "Timeworn sentinel",
        description: "A statue of grey stone, taller than a door, worn smooth by the ages. It guards the galleries for a master no one remembers",
        xp_value: 380,
        rank: 20,
        family: "construct",
        habits: "Stands still among the webs for years at a time, then walks its rounds again. The weavers leave it alone, and it leaves them alone",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct"],
        stats: {health: 23000, attack: 760, agility: 150, dexterity: 400, intuition: 200, magic: 0, attack_speed: 0.9, defense: 470, magic_resistance: 105},
        loot_list: [
            {item_name: "Aeonite ore", chance: 0.03},
        ],
    });
    enemy_templates["Hydra"] = new Enemy({
        //regenerates, and grows a head (one more blow) for each quarter of its health lost (the "heads" trait)
        name: "Hydra",
        description: "A swamp serpent with many necks, as thick as tree trunks. Cut one and the stump splits, and two heads hiss where there was one",
        xp_value: 450,
        rank: 21,
        family: "dragon",
        weaknesses: {fire: "weak"},
        habits: "Lies in the flooded heart of the hollow with only its eyes above the water. The more it bleeds, the more heads it bites with",
        traits: ["regenerates", "heads"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 28000, attack: 1100, agility: 300, dexterity: 480, intuition: 300, magic: 0, attack_speed: 1, defense: 820, magic_resistance: 300},
        loot_list: [
            {item_name: "Catoblepas hide", chance: 0.03},
            {item_name: "Monster bone", chance: 0.05},
            {item_name: "Hydra scale", chance: 0.01},
        ],
    });
    enemy_templates["Star-eater worm"] = new Enemy({
        //a shell (two thirds of its defense, explicit magic resistance) and an ambush
        name: "Star-eater worm",
        description: "A worm as long as a river barge, its hide plated with the star's metal it swallowed. It hears footsteps through the stone",
        xp_value: 450,
        rank: 21,
        family: "insect",
        habits: "Bores through the molten rock of the crater's heart, eating the star's metal, and bursts out under whatever walks above it",
        traits: ["shell", "ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "insect"],
        stats: {health: 29000, attack: 1150, agility: 200, dexterity: 450, intuition: 260, magic: 0, attack_speed: 0.8, defense: 560, magic_resistance: 125},
        loot_list: [
            {item_name: "Meteoric iron ore", chance: 0.04},
            {item_name: "Aeonite ore", chance: 0.02},
        ],
    });
    enemy_templates["Ember phoenix"] = new Enemy({
        //flying, rises again, and its talons burn ("Phoenix fire", a burn, not a poison)
        name: "Ember phoenix",
        description: "A bird of living flame, with a long tail of sparks. It cries like a kettle left on the fire",
        xp_value: 450,
        rank: 21,
        family: "spirit",
        weaknesses: {fire: "resists"},
        habits: "Nests in the burning heart of the crater. When it falls, it burns down to ash and rises from it, once; its ash is warm for days",
        traits: ["flying", "rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["monster"],
        stats: {health: 28000, attack: 1100, agility: 520, dexterity: 520, intuition: 380, magic: 0, attack_speed: 1.3, defense: 800, magic_resistance: 600},
        loot_list: [
            {item_name: "Phoenix ash", chance: 0.08},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Phoenix fire", 10);
                return "The phoenix's talons set you on fire";
            }
        },
    });
    enemy_templates["Elder wyrm"] = new Enemy({
        name: "Elder wyrm",
        description: "A dragon older than the mountain's name, its scales gone grey and thick as shields. It speaks, but only to itself",
        xp_value: 520,
        rank: 21,
        family: "dragon",
        habits: "Sleeps on the highest ledge of the mountain, above the eyrie, and wakes in a fury when its sleep is disturbed, even more so once it bleeds",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 32000, attack: 1300, agility: 320, dexterity: 520, intuition: 420, magic: 0, attack_speed: 0.9, defense: 950, magic_resistance: 600},
        loot_list: [
            {item_name: "Ancient bone", chance: 0.03},
            {item_name: "Monster bone", chance: 0.06},
            {item_name: "Wyrm scale", chance: 0.01},
        ],
    });

    enemy_templates["Boar"] = new Enemy({
        name: "Boar",
        description: "A big wild creature, with thick skin and large tusks",
        xp_value: 10,
        rank: 7,
        family: "beast",
        habits: "Roots in the forest floor from dusk to dawn. Cornered or wounded, it charges blindly at whatever hurt it",
        traits: ["enrages"],
        tags: ["living", "beast"],
        stats: {health: 600, attack: 50, agility: 30, dexterity: 50, intuition: 60, magic: 0, attack_speed: 1, defense: 35},
        loot_list: [
            {item_name: "Boar hide", chance: 0.04},
            {item_name: "Boar meat", chance: 0.02},
            {item_name: "Boar tusk", chance: 0.02},
            {item_name: "High quality boar tusk", chance: 0.0005},
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Boar matriarch"] = new Enemy({
        name: "Boar matriarch",
        description: "A huge boar sow, enraged by threatening her children",
        xp_value: 20,
        rank: 9,
        family: "beast",
        habits: "Guards her litter without rest. The more she bleeds, the fiercer she fights",
        traits: ["enrages"],
        tags: ["living", "beast"],
        stats: {health: 2400, attack: 300, agility: 80, dexterity: 500, intuition: 100, magic: 0, attack_speed: 1.5, defense: 70},
        loot_list: [
            {item_name: "Boar hide", chance: 0.08},
            {item_name: "Boar meat", chance: 0.05},
            {item_name: "Boar tusk", chance: 0.05},
            {item_name: "High quality boar tusk", chance: 0.002},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Grand old boar"] = new Enemy({
        name: "Grand old boar",
        description: "An ancient, solitary boar. Giant in stature and honed by age",
        xp_value: 30,
        rank: 12,
        family: "beast",
        habits: "Keeps to a territory of its own that every other boar avoids, and remembers every wound it ever took",
        traits: ["enrages"],
        tags: ["living", "beast"],
        stats: {health: 4800, attack: 400, agility: 100, dexterity: 600, intuition: 150, magic: 0, attack_speed: 1, defense: 105},
        loot_list: [
            {item_name: "Boar hide", chance: 0.12},
            {item_name: "Boar meat", chance: 0.08},
            {item_name: "Boar tusk", chance: 0.1},
            {item_name: "High quality boar tusk", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Angry mountain goat"] = new Enemy({
        name: "Angry mountain goat",
        description: "It's a mountain goat and it's angry",
        xp_value: 15,
        rank: 8,
        family: "beast",
        habits: "Grazes the high slopes in herds and charges anything that climbs up to them, for no reason anyone has found",
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 600, attack: 120, agility: 100, dexterity: 60, magic: 0, intuition: 60, attack_speed: 0.5, defense: 50},
        loot_list: [
            {item_name: "Mountain goat hide", chance: 0.04},
            {item_name: "Goat meat", chance: 0.02},
            {item_name: "Mountain goat horn", chance: 0.02},
            {item_name: "Pristine mountain goat horn", chance: 0.0005},
        ],
    });

    enemy_templates["Forest bear"] = new Enemy({
        name: "Forest bear",
        description: "A mighty and dangerous predator with thick skin, sharp teeth, and dangerous claws",
        xp_value: 60,
        rank: 14,
        family: "beast",
        habits: "Wanders alone through the woods, fishing the streams and raiding hives; it fights when it's surprised",
        tags: ["living", "beast"],
        stats: {health: 6000, attack: 600, agility: 160, dexterity: 200, intuition: 200, magic: 0, attack_speed: 0.8, defense: 500},
        loot_list: [
            {item_name: "Bear hide", chance: 0.05},
            {item_name: "Bear meat", chance: 0.1},
            {item_name: "Bear claw", chance: 0.1},
            {item_name: "Sharp bear claw", chance: 0.002},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Frog"] = new Enemy({
        name: "Frog",
        description: "A huge beast with muscular legs and a mouth large enough to swallow a direwolf whole",
        xp_value: 80,
        rank: 15,
        family: "aquatic",
        habits: "Waits half-buried in the mud of the lake shore, and swallows whatever comes in reach. Its skin oozes a numbing poison",
        traits: ["venomous"],
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 500, agility: 250, dexterity: 300, intuition: 100, magic: 0, attack_speed: 0.8, defense: 400},
        loot_list: [
            {item_name: "Frog meat", chance: 0.08},
            {item_name: "Frog hide", chance: 0.05},
            {item_name: "Toxin gland", chance: 0.1},
            {item_name: "Bufonite", chance: 0.002},
            {item_name: "Weak monster bone", chance: 0.05},
        ],
        size: enemy_sizes.LARGE,
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.1) {
                add_active_effect("Sticky", 30);
                return "The frog's long tongue leaves you covered in sticky saliva!";
            } else if (roll < 0.2) {
                enemy_abilites.bufotoxin(10);
                return "The frog's attack leaves some of its toxins on you!";
            }
        },
        on_damaged: (character) => {
            const roll = Math.random();
            if (character.getEquipment().weapon == null && roll < 0.1) {
                enemy_abilites.bufotoxin(10);
                return "Touching the frog with your bare hands leaves them covered in toxins!";
            }
            else if (character.getEquipment().weapon != null && roll < 0.05) {
                enemy_abilites.bufotoxin(10);
                return "Striking the frog causes some toxins to splash on you!";
            }
        },
    });

    enemy_templates["Red ant swarm"] = new Enemy({
        name: "Red ant swarm",
        description: "A swarm of angry red ants, each the size of a regular rat",
        xp_value: 20,
        rank: 10,
        family: "insect",
        habits: "Pours out of the nests in the fields whenever the queen is threatened, biting as one",
        tags: ["living", "insect"],
        stats: {health: 600, attack: 4, agility: 100, dexterity: 200, intuition: 100, magic: 0, attack_speed: 1.5, attack_count: 30, defense: 10},
        size: enemy_sizes.SMALL,
        loot_list: [
            {item_name: "Oneberry", chance: 0.005},
            {item_name: "Golmoon leaf", chance: 0.005},
            {item_name: "Belmart leaf", chance: 0.005},
            {item_name: "Wood log", chance: 0.002},
        ],
    });

    enemy_templates["Red ant queen"] = new Enemy({
        name: "Red ant queen",
        description: "A red ant queen, despite her decent size she's not much of a fighter",
        xp_value: 10,
        rank: 7,
        family: "insect",
        habits: "Never leaves the heart of her nest unless it's dug up, and relies on her swarm to defend her",
        tags: ["living", "insect"],
        stats: {health: 200, attack: 20, agility: 50, dexterity: 200, intuition: 100, magic: 0, attack_speed: 0.5, defense: 20},
        size: enemy_sizes.SMALL,
    });

    enemy_templates["Huge dragonfly"] = new Enemy({
        name: "Huge dragonfly",
        description: "A huge, hostile dragonfly, with a nasty poisoned stinger",
        xp_value: 15,
        rank: 8,
        family: "insect",
        habits: "Darts between the trees of the infested woods hunting smaller insects, and stings anything that comes too close to its eggs",
        traits: ["flying", "venomous"],
        tags: ["living", "insect"],
        stats: {health: 300, attack: 40, agility: 200, dexterity: 150, intuition: 100, magic: 0, attack_speed: 1.5, defense: 5},
        size: enemy_sizes.SMALL,
        on_hit: () => {
            const roll = Math.random();
            if(roll < 0.2) {
                add_active_effect("Dragonfly venom", 10);
                return "The dragonfly quickly stabs you with its stinger and retreats";
            }
        },
    });

    enemy_templates["Dragonfly queen"] = new Enemy({
        name: "Dragonfly queen",
        description: "An exceptionally huge, hostile dragonfly, with a nasty poisoned stinger",
        xp_value: 30,
        rank: 9,
        family: "insect",
        habits: "Keeps to the heart of the infested woods, where the swarm lays its eggs, and dives at intruders from above",
        traits: ["flying", "venomous"],
        tags: ["living", "insect"],
        stats: {health: 800, attack: 80, agility: 280, dexterity: 200, intuition: 100, magic: 0, attack_speed: 1.1, defense: 10},
        size: enemy_sizes.SMALL,
        on_hit: () => {
            const roll = Math.random();
            if(roll < 0.2) {
                add_active_effect("Dragonfly queen venom", 10);
                return "The dragonfly queen quickly stabs you with its large stinger and retreats";
            }
        },
    });

    enemy_templates["Slums thug"] = new Enemy({
        name: "Slums thug",
        description: "A nasty thug with shabby equipment",
        xp_value: 10,
        rank: 7,
        family: "human",
        habits: "Works for whoever pays in the narrow streets of the slums, and never picks a fight without friends nearby",
        traits: ["pack"],
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 500, attack: 60, agility: 60, dexterity: 60, magic: 0, intuition: 60, attack_speed: 1.7, defense: 45},
    });
	
	enemy_templates["River crab"] = new Enemy({
        name: "River crab",
        description: "A crab the size of a small boulder",
        xp_value: 30,
        rank: 11,
        family: "aquatic",
        habits: "Lies on the riverbed, half-hidden in the sand, and claws at whatever wades past. Blades slide off its shell",
        traits: ["shell"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 2000, attack: 75, agility: 120, dexterity: 90, intuition: 50, magic: 0, attack_speed: 1.3, attack_count: 2, defense: 97, magic_resistance: 22},
        loot_list: [
            {item_name: "Crab meat", chance: 0.02},
            {item_name: "Crab chitin", chance: 0.03},
        ]
    });

	enemy_templates["Stone crab"] = new Enemy({
        name: "Stone crab",
        description: "A crab the size of a large boulder, and about as hard to crack open",
        xp_value: 50,
        rank: 14,
        family: "aquatic",
        habits: "Gathers in the waterfall basin to spawn, basking on the warm stones, and is hardly told apart from them",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 7000, attack: 160, agility: 180, dexterity: 160, intuition: 120, magic: 0, attack_speed: 1.7, attack_count: 2, defense: 467, magic_resistance: 105},
        loot_list: [
            {item_name: "Crab meat", chance: 0.05},
            {item_name: "Crab claw", chance: 0.01},
            {item_name: "Giant crab claw", chance: 0.005},
            {item_name: "Crab chitin", chance: 0.05},
        ]
    });

	enemy_templates["Alligator"] = new Enemy({
        name: "Alligator",
        description: "An alligator in it's natural habitat is one of the deadliest predators in nature",
        xp_value: 150,
        rank: 17,
        family: "reptile",
        habits: "Floats unseen among the swamp's roots, only its eyes above the water, and strikes in a single lunge",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 16750, attack: 830, agility: 250, dexterity: 350, intuition: 120, magic: 0, attack_speed: 1.6, defense: 545},
        loot_list: [
            {item_name: "Alligator meat", chance: 0.02},
            {item_name: "Alligator skin", chance: 0.01},
            {item_name: "Polished gastrolith", chance: 0.002},
        ]
    });

	enemy_templates["Snapping turtle"] = new Enemy({
        name: "Snapping turtle",
        description: "A large turtle with an incredibly dense shell",
        xp_value: 250,      //in between alligator and snake because it'll probably take the longest to kill during post-completion grinding
        rank: 18,
        family: "reptile",
        habits: "Rests at the bottom of the swamp for hours, and snaps at anything that steps on its shell",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 22000, attack: 525, agility: 230, dexterity: 220, intuition: 130, magic: 0, attack_speed: 0.9, defense: 667, magic_resistance: 150},
        loot_list: [
            {item_name: "Turtle meat", chance: 0.02},
            {item_name: "Turtle shell", chance: 0.005},
            {item_name: "Polished gastrolith", chance: 0.004},
        ]
    });

	enemy_templates["Giant snake"] = new Enemy({
        name: "Giant snake",
        description: "This large snake is fast enough to catch even the most cautious warriors by surprise",
        xp_value: 300,  //more than alligator and turtle because initially the most dangerous
        rank: 17,
        family: "reptile",
        habits: "Coils in the branches over the swamp's paths, and drops on its prey before it knows it's there",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 12500, attack: 440, agility: 260, dexterity: 460, intuition: 150, magic: 0, attack_speed: 2.7, defense: 385},
        loot_list: [
            {item_name: "Giant snake meat", chance: 0.02},
            {item_name: "Giant snake skin", chance: 0.01},
        ]
    });

    enemy_templates["Grizzly bear"] = new Enemy({
        name: "Grizzly bear",
        description: "An especially vicious version of the already mighty and dangerous predator with thicker skin, sharper teeth, and more dangerous claws",
        xp_value: 120,
        rank: 16,
        family: "beast",
        habits: "Claims a whole stretch of the wilds as its own, and is said to never back away from a fight",
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 800, agility: 180, dexterity: 250, intuition: 250, magic: 0, attack_speed: 0.9, defense: 600},
        loot_list: [
            {item_name: "Bear meat", chance: 0.1},
            {item_name: "Bear hide", chance: 0.1},
            {item_name: "Bear claw", chance: 0.2},
            {item_name: "Sharp bear claw", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });
    enemy_templates["Owlbear"] = new Enemy({
        name: "Owlbear",
        description: "A squat, burly species of gryphon, with the front part of an owl and the hindquarters of a bear. While its large heft makes it worse at flying than its kin, it is still more agile than it looks",
        xp_value: 180,
        rank: 18,
        family: "fabled",
        habits: "Nests in hollow trees of the Motherwood, hunting with an owl's silence and a bear's strength",
        tags: ["living", "beast"],
        stats: {health: 18000, attack: 900, agility: 240, dexterity: 300, intuition: 300, magic: 0, attack_speed: 1, defense: 700},
        loot_list: [
            {item_name: "Animal fat", chance: 0.2},
            {item_name: "Bear hide", chance: 0.2},
            {item_name: "Gryphon feather", chance: 0.1},
            {item_name: "Gryphon pinion", chance: 0.002},
            {item_name: "Monster beak", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

    enemy_templates["Bandersnatch"] = new Enemy({
        name: "Bandersnatch",
        description: "An ambush predator that prefers to hide its body high in the trees and swipe at prey with its extremely elongated limbs and neck",
        xp_value: 100,
        rank: 13,
        family: "fabled",
        habits: "Hides in the treetops for days, perfectly still, until its long arms can reach down and snatch its prey",
        tags: ["living", "beast"],
        stats: {health: 4000, attack: 720, agility: 260, dexterity: 320, intuition: 360, magic: 0, attack_speed: 1.5, defense: 80},
        loot_list: [
            {item_name: "Bandersnatch claw", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.12},
            {item_name: "Monster bone", chance: 0.02},
            {item_name: "Frumious claw", chance: 0.0015},
            {item_name: "Bandersnatch hide", chance: 0.05}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Grizzly squirrel"] = new Enemy({
        name: "Grizzly squirrel",
        description: "Small and furious",
        xp_value: 40,
        rank: 9,
        family: "beast",
        habits: "Hoards nuts in the hollows of the old trees, and defends them with a fury far beyond its size",
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 800, attack: 320, agility: 300, dexterity: 240, intuition: 240, magic: 0, attack_speed: 3, defense: 80},
        loot_list: []
    });

    enemy_templates["Basilisk"] = new Enemy({
        name: "Basilisk",
        description: "A many limbed cousin of the alligator. Hypnotizes prey with its bulbous eyes before chomping down",
        xp_value: 200,
        rank: 17,
        family: "reptile",
        habits: "Lies in wait among the brambles of the Motherwood, and freezes its prey with a stare before biting",
        traits: ["venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 18000, attack: 830, agility: 300, dexterity: 400, intuition: 200, magic: 0, attack_speed: 1.6, defense: 545},
        loot_list: [
            {item_name: "Alligator meat", chance: 0.05},
            {item_name: "Alligator skin", chance: 0.02},
            {item_name: "Monster bone", chance: 0.02},
            {item_name: "Evil eye", chance: 0.002},
        ],
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.3) {
                enemy_abilites.stone_gaze(30);
                return "The basilisk makes eye contact!";
            }
        },
    });

    enemy_templates["Catoblepas"] = new Enemy({
        name: "Catoblepas",
        description: "A huge bovine creature, with a scaly hide, a shaggy mane and horns so huge it cannot freely lift its head. "
            + "Because it feeds exclusively on toxic plants, even with its head down it's poisonous breath is enough to drive away most predators. "
            + "If forced to defend itself by raising its head, it's paralyzing gaze combined with the full extend of its toxic breath is incredibly deadly",
        xp_value: 300,
        rank: 19,
        family: "fabled",
        habits: "Wanders the miasma meadow with its head low, grazing on poisoned grass. Its breath and its gaze are both deadly",
        traits: ["venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 25000, attack: 525, agility: 100, dexterity: 100, intuition: 130, magic: 0, attack_speed: 0.3, defense: 545},
        loot_list: [
            {item_name: "Monster bone", chance: 0.03},
            {item_name: "Alligator skin", chance: 0.03},
            {item_name: "Catoblepas liver", chance: 0.03},
            {item_name: "Evil eye", chance: 0.003},
            {item_name: "Catoblepas hide", chance: 0.02},
            {item_name: "Catoblepas meat", chance: 0.05}
        ],
        on_hit: (character) => {
            const roll = Math.random();
            if(roll < 0.2) {
                enemy_abilites.stone_gaze(30);
                add_active_effect("Deadly necrotizing venom", 10);
                add_active_effect("Infected lungs", 10);
                return "The catoblepas manages to raise its head and makes eye contact!";
            }
        },
    });

    //TODO unicorn
    enemy_templates["Unicorn"] = new Enemy({
        name: "Unicorn",
        description: "A white horse with a single spiraling horn, said to graze the high slopes only on full moon nights. It's no gentler than the goats around it, and much harder to catch",
        xp_value: 15,
        rank: 8,
        family: "fabled",
        habits: "Seen only on the high slopes under a full moon. By day, nobody knows where it goes",
        book_note: {book: "Field guide to lesser beasts", text: "bestiary unicorn field note"}, //docs/bestiary.md, B6
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 1200, attack: 150, agility: 100, dexterity: 70, magic: 0, intuition: 60, attack_speed: 0.5, defense: 60},
        loot_list: [
            {item_name: "Mountain goat hide", chance: 0.04},
            {item_name: "Goat meat", chance: 0.02},
            {item_name: "Mountain goat horn", chance: 0.02},
            {item_name: "Pristine mountain goat horn", chance: 0.0005},
            {item_name: "Unicorn hair", chance: 0.1},
        ],
    });

    enemy_templates["Almiraj"] = new Enemy({
        name: "Almiraj",
        description: "A large, golden-furred hare with a single spiraling horn. Alone, it flees from anything bigger than itself, but a whole warren will charge at whatever comes too close",
        xp_value: 30,
        rank: 12,
        family: "fabled",
        habits: "Lives in warrens under the alpine meadow. One flees, but a warren charges together at anything that threatens it",
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 480, agility: 260, dexterity: 80, intuition: 180, magic: 0, attack_speed: 0.8, defense: 40},
        loot_list: [
            {item_name: "Wolf fang", chance: 0.12},
            {item_name: "Wolf pelt", chance: 0.06},
            {item_name: "Weak monster bone", chance: 0.02},
            {item_name: "High quality wolf fang", chance: 0.0015},
            {item_name: "Almiraj fur", chance: 0.04},
            {item_name: "Almiraj horn", chance: 0.02}
        ],
        size: enemy_sizes.MEDIUM,
    });

    enemy_templates["Starmetal scarab"] = new Enemy({
        name: "Starmetal scarab",
        description: "A beetle the size of a boar, drawn to the metal of fallen stars. It grinds the ore with its mandibles, and its shell took on the color, and the hardness, of what it eats",
        xp_value: 140,
        rank: 16,
        family: "insect",
        weaknesses: {lightning: "weak"},
        habits: "Burrows in the crater floor, grinding the star metal. Blades glance off its shell, but a heavy blow can crack it",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "insect"],
        //meteoric metal disrupts magic: about three times as much magic resistance as defense, so a mage needs a weapon here
        //(a mage kills it at about half the speed of a weapon user, combat_balance.js)
        stats: {health: 9000, attack: 650, agility: 150, dexterity: 280, intuition: 200, magic: 0, attack_speed: 1, defense: 733, magic_resistance: 3400},
        loot_list: [
            {item_name: "Meteoric iron ore", chance: 0.03},
        ],
    });

    enemy_templates["Bone gnawer"] = new Enemy({
        name: "Bone gnawer",
        description: "A hulking scavenger with jaws like millstones. It has fed for ages on the bones of the giants that came to the hollow to die, and sees anyone walking among them as a rival",
        xp_value: 320,
        rank: 19,
        family: "beast",
        habits: "Spends its life cracking the giants' bones for their marrow, and treats any intruder as one more meal",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 24000, attack: 950, agility: 280, dexterity: 380, intuition: 250, magic: 0, attack_speed: 1.1, defense: 700},
        loot_list: [
            {item_name: "Monster bone", chance: 0.1},
            {item_name: "Ancient bone", chance: 0.02},
        ],
    });

    enemy_templates["Nightmane"] = new Enemy({
        name: "Nightmane",
        description: "A gaunt black horse with a mane of living shadow. It hunts in the darkest parts of the hollow, and the darkness seems to follow it wherever it runs",
        xp_value: 400,
        rank: 20,
        family: "fabled",
        habits: "Grazes in the darkest corners of the hollow and hunts whatever strays from the light",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        //the shadow it carries swallows part of any spell
        stats: {health: 26000, attack: 1100, agility: 450, dexterity: 450, intuition: 380, magic: 0, attack_speed: 1.4, defense: 650, magic_resistance: 450},
        loot_list: [
            {item_name: "Monster bone", chance: 0.03},
            {item_name: "Nightmane pelt", chance: 0.03},
        ],
    });

    enemy_templates["Aeon weaver"] = new Enemy({
        name: "Aeon weaver",
        description: "A spider as large as a cart, spinning webs that neither age nor rot. Its threads lash out through time itself, which no armour stops, and its bite numbs the limbs of its prey until they can barely move",
        xp_value: 400,
        rank: 20,
        family: "insect",
        habits: "Spins its webs across the galleries of the hollow, and waits for prey to be caught in their unchanging threads",
        size: enemy_sizes.LARGE,
        tags: ["living", "insect"],
        //a caster (M4): about 0.6 of its old physical attack, against the hero's magic resistance
        stats: {health: 22000, attack: 600, agility: 380, dexterity: 560, intuition: 420, magic: 0, attack_speed: 1.8, defense: 750, magic_resistance: 500},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Aeon silk", chance: 0.03},
            {item_name: "Aeon crystal", chance: 0.002},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Paralysing poison", 20);
                return "The aeon weaver's bite numbs your limbs!";
            }
        },
    });
})();

//zone guardians: one per class from C up, fought alone in a ChallengeZone next to their region (see data/locations.js),
//about 1.6 × the strongest monster of their class
(function(){
    enemy_templates["Horned elder"] = new Enemy({
        name: "Horned elder",
        description: "The oldest almiraj of the meadow, its fur gone white and its horn as long as a spear. It never flees, and strikes faster than the eye can follow",
        xp_value: 300,
        rank: 12,
        family: "fabled",
        habits: "Watches over the meadow's warrens from the highest rock, and comes down only when one of them is in danger",
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "guardian"],
        stats: {health: 3200, attack: 770, agility: 420, dexterity: 150, intuition: 290, magic: 0, attack_speed: 2.2, defense: 65},
        loot_list: [
            {item_name: "Almiraj fur", chance: 1},
            {item_name: "Almiraj horn", chance: 1},
        ],
        book_note: {book: "Hunter's notes on guardians", text: "bestiary horned elder hunter note"},
    });

    enemy_templates["Lake matriarch"] = new Enemy({
        name: "Lake matriarch",
        description: "A frog the size of a hut, mother of half the lake. Its mouth is lined with hooked teeth, and its bite leaves wounds that won't close",
        xp_value: 800,
        rank: 15,
        family: "aquatic",
        habits: "Lies at the deepest point of the lake, and rises only when the lake's frogs are threatened",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "guardian"],
        stats: {health: 19200, attack: 800, agility: 400, dexterity: 480, intuition: 160, magic: 0, attack_speed: 0.9, defense: 640},
        loot_list: [
            {item_name: "Frog hide", chance: 1},
            {item_name: "Toxin gland", chance: 1},
            {item_name: "Bufonite", chance: 0.2},
        ],
        on_hit: (target) => {
            if(target?.tags?.main_character && Math.random() < 0.25) {
                add_active_effect("Bleeding", 10);
                return "The matriarch's teeth tear a wound that won't stop bleeding!";
            }
        },
        book_note: {book: "Hunter's notes on guardians", text: "bestiary lake matriarch hunter note"},
    });

    enemy_templates["Starfall colossus"] = new Enemy({
        name: "Starfall colossus",
        description: "A scarab grown for centuries on the heart of the fallen star. Its shell is solid star metal, and every blow against it sends sharp splinters flying",
        xp_value: 1600,
        rank: 18,
        family: "insect",
        habits: "Has not left the heart of the crater for centuries, feeding on the fallen star itself",
        size: enemy_sizes.LARGE,
        tags: ["living", "insect", "guardian"],
        stats: {health: 30000, attack: 1040, agility: 240, dexterity: 450, intuition: 320, magic: 0, attack_speed: 0.9, defense: 1500}, //defense 1760 before the balance pass of phase F (docs/gameplay.md item 8)
        loot_list: [
            {item_name: "Meteoric iron ore", chance: 1},
        ],
        on_damaged: (attacker) => {
            if(attacker?.tags?.main_character && Math.random() < 0.15) {
                add_active_effect("Starmetal splinters", 10);
                return "Splinters of star metal fly from the colossus's shell into your hands!";
            }
        },
        book_note: {book: "Hunter's notes on guardians", text: "bestiary starfall colossus hunter note"},
    });

    enemy_templates["The first weaver"] = new Enemy({
        name: "The first weaver",
        description: "The spider that spun the first web of the hollow, before there were kingdoms to forget. Its silk holds time itself still",
        xp_value: 3000,
        rank: 21,
        family: "insect",
        habits: "Sleeps at the center of the oldest web of the hollow, holding together what time would unravel",
        size: enemy_sizes.LARGE,
        tags: ["living", "insect", "guardian"],
        //its blows stay physical (the last fight, balanced in phase F of docs/gameplay.md), but time-spun silk turns spells aside
        stats: {health: 35200, attack: 1600, agility: 610, dexterity: 900, intuition: 670, magic: 0, attack_speed: 1.8, defense: 1200, magic_resistance: 800},
        loot_list: [
            {item_name: "Aeon silk", chance: 1},
        ],
        on_hit: (target) => {
            if(target?.tags?.main_character && Math.random() < 0.2) {
                add_active_effect("Paralysing poison", 20);
                return "The first weaver's bite numbs your whole body!";
            }
        },
        //the memory of the fight, given by winning it, tells about its second phase
        memory_note: {memory: "The first weaver", text: "bestiary first weaver note"},
        book_note: {book: "Hunter's notes on guardians", text: "bestiary first weaver hunter note"},
    });

    enemy_templates["The first weaver (unbound)"] = new Enemy({
        //the second phase of the fight: the weaver tears its own web and calls its brood
        name: "The first weaver (unbound)",
        description: "Free of its web, the first weaver moves faster and hits harder, and its brood answers its call",
        xp_value: 3000,
        rank: 21,
        family: "insect",
        size: enemy_sizes.LARGE,
        tags: ["living", "insect", "guardian"],
        stats: {health: 25000, attack: 1800, agility: 700, dexterity: 950, intuition: 700, magic: 0, attack_speed: 2.2, defense: 1000, magic_resistance: 700},
        loot_list: [
            {item_name: "Aeon crystal", chance: 1},
        ],
        book_note: {book: "Hunter's notes on guardians", text: "bestiary first weaver unbound hunter note"},
        on_hit: (target) => {
            if(target?.tags?.main_character && Math.random() < 0.2) {
                add_active_effect("Paralysing poison", 20);
                return "The first weaver's bite numbs your whole body!";
            }
        },
    });
})();


//challenge enemies
(function(){
    enemy_templates["Village guard (heavy)"] = new Enemy({
        name: "Village guard (heavy)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 5,
        family: "human",
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 300, attack: 50, agility: 20, dexterity: 80, magic: 0, intuition: 20, attack_speed: 0.2, defense: 30},
    });
    enemy_templates["Village guard (quick)"] = new Enemy({
        name: "Village guard (quick)", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 5,
        family: "human",
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 300, attack: 20, agility: 20, dexterity: 50, magic: 0, intuition: 20, attack_speed: 2, defense: 10},
    });
    //docs/gameplay.md, 2 (Done, R1): the tribe's champion, fought in "The chief's trial" (Swamp reputation 1000), as strong as a class A
    //creature of the middle sub-tier, like the guild's examiner for rank A
    enemy_templates["Tribe champion"] = new Enemy({
        name: "Tribe champion",
        description: "",
        add_to_bestiary: false,
        xp_value: 1,
        rank: 17,
        family: "human",
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 13000, attack: 800, agility: 260, dexterity: 280, magic: 0, intuition: 260, attack_speed: 1.2, defense: 580},
    });
    //examiners of the adventurers' guild rank exams (story fights, see "Guild exam (E)" and the next ones in data/locations.js),
    //about as strong as the monsters of the class of the rank they test for
    [
        {name: "E", rank: 5, stats: {health: 400, attack: 45, agility: 50, dexterity: 55, magic: 0, intuition: 45, attack_speed: 1.3, defense: 25}},
        {name: "D", rank: 8, stats: {health: 900, attack: 70, agility: 60, dexterity: 70, magic: 0, intuition: 65, attack_speed: 1.4, defense: 45}},
        {name: "C", rank: 11, stats: {health: 1800, attack: 180, agility: 160, dexterity: 120, magic: 0, intuition: 100, attack_speed: 1.5, defense: 60}},
        {name: "B", rank: 14, stats: {health: 6000, attack: 550, agility: 200, dexterity: 220, magic: 0, intuition: 220, attack_speed: 1.1, defense: 450}},
        {name: "A", rank: 17, stats: {health: 12000, attack: 780, agility: 240, dexterity: 270, magic: 0, intuition: 270, attack_speed: 1.1, defense: 600}},
        {name: "X", rank: 20, stats: {health: 24000, attack: 950, agility: 300, dexterity: 320, magic: 0, intuition: 320, attack_speed: 1.1, defense: 750}},
    ].forEach(({name, rank, stats}) => {
        enemy_templates[`Guild examiner (${name})`] = new Enemy({
            name: `Guild examiner (${name})`,
            description: "",
            add_to_bestiary: false,
            xp_value: 1,
            rank,
            family: "human",
            tags: ["living", "human"],
            size: enemy_sizes.MEDIUM,
            stats,
        });
    });
    //opponents of the Mages' guild exams (story fights, "Mages' exam (Apprentice)" and the next ones in data/locations.js): about as strong
    //as the monsters of a class, but made for spells: armour too thick for most weapons, too quick to be hit, or several at once;
    //their magic resistance is set, low, rather than the usual share of the defense
    [
        //plated: weapons barely scratch it
        {id: "Animated armour", rank: 5, family: "construct", tags: ["inanimate", "construct"], size: enemy_sizes.MEDIUM,
         stats: {health: 220, attack: 28, agility: 10, dexterity: 40, magic: 0, intuition: 20, attack_speed: 0.7, defense: 150, magic_resistance: 2}},
        //evasive: blades miss, spells don't
        {id: "Warded duelist", rank: 8, family: "human", tags: ["living", "human"], size: enemy_sizes.MEDIUM,
         stats: {health: 600, attack: 60, agility: 400, dexterity: 70, magic: 0, intuition: 80, attack_speed: 1.4, defense: 40, magic_resistance: 12}},
        //three at once, evasive, and their fire is magic (M4: a reason for wards)
        {id: "Conjured wisp", rank: 11, family: "construct", tags: ["inanimate", "construct"], size: enemy_sizes.SMALL, attack_damage_type: "magic",
         stats: {health: 450, attack: 66, agility: 800, dexterity: 130, magic: 0, intuition: 120, attack_speed: 1.6, defense: 60, magic_resistance: 20}},
        //plated
        {id: "Tower golem", rank: 17, family: "construct", tags: ["inanimate", "construct"], size: enemy_sizes.LARGE,
         stats: {health: 9000, attack: 650, agility: 80, dexterity: 260, magic: 0, intuition: 260, attack_speed: 0.8, defense: 1600, magic_resistance: 120}},
        //plated and huge, and it strikes with the magic that binds it
        {id: "Bound construct", rank: 20, family: "construct", tags: ["inanimate", "construct"], size: enemy_sizes.LARGE, attack_damage_type: "magic",
         stats: {health: 22000, attack: 570, agility: 200, dexterity: 330, magic: 0, intuition: 330, attack_speed: 1, defense: 2600, magic_resistance: 280}},
    ].forEach(({id, rank, family, tags, size, stats, attack_damage_type}) => {
        enemy_templates[id] = new Enemy({
            name: id,
            description: "",
            add_to_bestiary: false,
            xp_value: 1,
            rank,
            family,
            tags,
            size,
            stats,
            attack_damage_type,
        });
    });
    enemy_templates["Suspicious wall"] = new Enemy({
        name: "Suspicious wall", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 2,
        family: "construct",
        tags: ["inanimate"],
        size: enemy_sizes.LARGE,
        stats: {health: 10000, attack: 0, agility: 0, dexterity: 0, magic: 0, intuition: 0, attack_speed: 0.000001, defense: 100},
    });

    enemy_templates["Suspicious man"] = new Enemy({
        name: "Suspicious man", 
        description: "", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 8,
        family: "human",
        tags: ["living", "human"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 400, attack: 60, agility: 60, dexterity: 60, magic: 0, intuition: 60, attack_speed: 2, defense: 30},
    });

    enemy_templates["Angry-looking mountain goat"] = new Enemy({
        name: "Angry-looking mountain goat", 
        description: "It's a mountain goat and it's angry", 
        add_to_bestiary: false,
        xp_value: 1,
        rank: 8,
        family: "beast",
        tags: ["living", "beast"],
        size: enemy_sizes.MEDIUM,
        stats: {health: 1200, attack: 150, agility: 100, dexterity: 70, magic: 0, intuition: 60, attack_speed: 0.5, defense: 60},
    });
	enemy_templates["Giant crab"] = new Enemy({
        name: "Giant crab",
        description: "This was the biggest crab you had ever seen. It's also the smallest crab you had ever seen",  //descriptions of challenge fights aren't visible, but this is a joke based on the fact that the player hasn't seen any other crab enemies yet
        add_to_bestiary: false,
        xp_value: 1,
        rank: 20,
        family: "aquatic",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 30000, attack: 250, agility: 600, dexterity: 1000, intuition: 70, magic: 0, attack_speed: 1.3, attack_count: 2, defense: 4000},
    });

	enemy_templates["Enraged giant crab"] = new Enemy({     //not working at present, not sure where the problem is
        name: "Enraged giant crab",
        description: "Graa~! Crab battle!",     //reference to the Metal Gear Solid 3 flash animation "Crab Battle"
        add_to_bestiary: false,
        xp_value: 1,
        rank: 20,
        family: "aquatic",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 22000, attack: 400, agility: 450, dexterity: 700, intuition: 100, magic: 0, attack_speed: 1.6, attack_count: 2, defense: 2000},
        loot_list: [{item_name: "Giant crab claw", chance: 1}],
    });

    enemy_templates["Warthog"] = new Enemy({
        name: "Warthog",
        description: "A large, aggressive porcine creature with a tough hide and large tusks",
        xp_value: 30,
        add_to_bestiary: false,
        rank: 14,
        family: "beast",
        tags: ["living", "beast"],
        stats: {health: 12000, attack: 600, agility: 80, dexterity: 800, intuition: 100, magic: 0, attack_speed: 0.6, defense: 600},
        loot_list: [
            {item_name: "Boar hide", chance: 0.08},
            {item_name: "Boar meat", chance: 0.1},
            {item_name: "Boar tusk", chance: 0.05},
            {item_name: "High quality boar tusk", chance: 0.005},
        ],
        size: enemy_sizes.LARGE,
    });

    /*
        the Undercroft (docs/world.md, W4, data/dungeon.js): the denizen of each stratum lives only down there, among the echoes of the
        creatures of the world above; the guardian of each landing is fought once per life, the first time the hero reaches it
    */
    enemy_templates["Lantern moth"] = new Enemy({
        name: "Lantern moth",
        description: "A moth as large as a hand, whose belly glows with a soft yellow light. It flutters at your face as if you were the light",
        xp_value: 3,
        rank: 2,
        family: "insect",
        habits: "Swarms in the root cellars, drawn to any light. The cellars' dust is the powder of its wings",
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 80, attack: 18, agility: 34, dexterity: 24, intuition: 18, magic: 0, attack_speed: 1.3, defense: 4},
        loot_list: [],
    });
    enemy_templates["Rattling bones"] = new Enemy({
        name: "Rattling bones",
        description: "A skeleton held together by nothing you can see, its jaw clattering as it walks. Its bones are brown with age",
        xp_value: 8,
        rank: 4,
        family: "undead",
        habits: "Climbs out of the niches of the old crypts when the living pass. Knocked apart, it pulls itself together again, once",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 300, attack: 42, agility: 35, dexterity: 45, intuition: 30, magic: 0, attack_speed: 1.1, defense: 18},
        loot_list: [
            {item_name: "Weak monster bone", chance: 0.02},
        ],
    });
    enemy_templates["Blind eel"] = new Enemy({
        name: "Blind eel",
        description: "A pale eel as long as a man, without eyes, whose mouth opens wider than its head",
        xp_value: 15,
        rank: 6,
        family: "aquatic",
        habits: "Hunts by touch in the black water of the sunken halls, and strikes at whatever wades past it",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 600, attack: 65, agility: 60, dexterity: 60, intuition: 40, magic: 0, attack_speed: 1.3, defense: 26},
        loot_list: [],
    });
    enemy_templates["Sporeling"] = new Enemy({
        name: "Sporeling",
        description: "A mushroom that walks on a tangle of pale roots, puffing spores with every step. It has no face, but it turns towards you",
        xp_value: 15,
        rank: 8,
        family: "fabled",
        habits: "Wanders the fungal deeps in small herds. Cut, it grows back what it lost before your eyes",
        traits: ["regenerates"],
        size: enemy_sizes.SMALL,
        tags: ["living", "monster"],
        stats: {health: 900, attack: 100, agility: 60, dexterity: 80, intuition: 60, magic: 0, attack_speed: 1, defense: 40},
        loot_list: [
            {item_name: "Bloodroot", chance: 0.03},
        ],
    });
    enemy_templates["Forge golem"] = new Enemy({
        name: "Forge golem",
        description: "A figure of black iron plates riveted together, with a cold furnace for a chest. Something still glows deep inside it",
        xp_value: 25,
        rank: 10,
        family: "construct",
        habits: "Still guards the forgotten forge for masters long dead. Its plates turn most blades, but a hammer rings through them",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct"],
        stats: {health: 1300, attack: 170, agility: 80, dexterity: 150, intuition: 60, magic: 0, attack_speed: 0.8, defense: 30, magic_resistance: 30},
        loot_list: [
            {item_name: "White iron ore", chance: 0.03},
            {item_name: "Black iron ore", chance: 0.03},
        ],
    });
    enemy_templates["Ossuary hound"] = new Enemy({
        name: "Ossuary hound",
        description: "A hound of bare bones bound with dried sinew, with embers for eyes. It hunts in silence, and never alone",
        xp_value: 35,
        rank: 12,
        family: "undead",
        habits: "Runs through the bone galleries in packs, following the smell of the living through passages too narrow to turn in",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 3000, attack: 420, agility: 220, dexterity: 120, intuition: 150, magic: 0, attack_speed: 1.1, defense: 40},
        loot_list: [
            {item_name: "Monster bone", chance: 0.02},
        ],
    });
    enemy_templates["Vault lurker"] = new Enemy({
        name: "Vault lurker",
        description: "A thing like a giant crayfish without a shell, pale and soft, whose hide is as tough as old leather. Its claws close like a vice",
        xp_value: 65,
        rank: 14,
        family: "aquatic",
        habits: "Hides among the rotten chests of the drowned vault and seizes whoever swims past. It has grown fat on the vault's guards",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic"],
        stats: {health: 7000, attack: 520, agility: 200, dexterity: 250, intuition: 140, magic: 0, attack_speed: 1.1, defense: 520},
        loot_list: [
            {item_name: "Gold ore", chance: 0.04},
            {item_name: "Crab chitin", chance: 0.03},
        ],
    });
    enemy_templates["Name-caller"] = new Enemy({
        name: "Name-caller",
        description: "A shape of darker dark, at the edge of your light. It whispers your name in the voice of someone you lost",
        xp_value: 130,
        rank: 16,
        family: "spirit",
        habits: "Haunts the whispering dark and calls to the living to lure them from the light. Its touch chills the mind more than the flesh",
        traits: ["unnatural"],
        size: enemy_sizes.MEDIUM,
        tags: ["monster"],
        stats: {health: 10000, attack: 720, agility: 380, dexterity: 300, intuition: 320, magic: 0, attack_speed: 1.2, defense: 600, magic_resistance: 900},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Gloomcap", chance: 0.02},
        ],
    });
    enemy_templates["Root horror"] = new Enemy({
        name: "Root horror",
        description: "A knot of roots and pale flesh as large as a cart, with too many mouths along its length. It feeds on the roots of the mountains",
        xp_value: 260,
        rank: 18,
        family: "eldritch",
        habits: "Burrows between the starless roots and gnaws at them. Wounds close over in it, and its mere presence weighs on the mind",
        traits: ["regenerates", "unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "eldritch"],
        stats: {health: 20000, attack: 900, agility: 220, dexterity: 380, intuition: 240, magic: 0, attack_speed: 0.9, defense: 750},
        loot_list: [
            {item_name: "Ironwood log", chance: 0.03},
            {item_name: "Ageless heartwood", chance: 0.005},
        ],
    });
    enemy_templates["Echo knight"] = new Enemy({
        name: "Echo knight",
        description: "A knight of grey light in armour of a fashion no one has worn in a thousand years. Its blows are real enough",
        xp_value: 380,
        rank: 20,
        family: "spirit",
        habits: "An echo of one of the delvers who reached the heart of the Undercroft and never left. Struck down, it gathers itself again",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["monster"],
        stats: {health: 24000, attack: 950, agility: 420, dexterity: 480, intuition: 360, magic: 0, attack_speed: 1.2, defense: 720},
        loot_list: [
            {item_name: "Aeonite ore", chance: 0.02},
            {item_name: "Ancient bone", chance: 0.01},
        ],
    });

    //the guardians of the landings (one per stratum, data/dungeon.js)
    enemy_templates["Gnaw-mother"] = new Enemy({
        name: "Gnaw-mother",
        description: "A rat as large as a pig, bald and scarred, with a litter swarming at her feet. She has gnawed through every door of the cellars",
        xp_value: 15,
        rank: 3,
        family: "beast",
        habits: "Nests at the bottom of the root cellars, on the first landing, and grows wild when her litter is threatened",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast", "guardian"],
        stats: {health: 400, attack: 40, agility: 35, dexterity: 30, intuition: 25, magic: 0, attack_speed: 1.2, defense: 12},
        loot_list: [
            {item_name: "Rat pelt", chance: 1},
        ],
    });
    enemy_templates["Crypt warden"] = new Enemy({
        name: "Crypt warden",
        description: "A tall skeleton in the rags of a priest's robe, with a heavy key hanging from its neck. It still keeps the crypts' door",
        xp_value: 30,
        rank: 5,
        family: "undead",
        habits: "Stands before the landing of the old crypts, and lets no one of the living through. It doesn't stay down at the first blow",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "guardian"],
        stats: {health: 800, attack: 70, agility: 50, dexterity: 55, intuition: 50, magic: 0, attack_speed: 1.1, defense: 28},
        loot_list: [
            {item_name: "Weak monster bone", chance: 1},
        ],
    });
    enemy_templates["Drowned knight"] = new Enemy({
        name: "Drowned knight",
        description: "A knight in armour green with age, water pouring from the joints of its plates. What is left inside doesn't need to breathe",
        xp_value: 45,
        rank: 7,
        family: "undead",
        habits: "Walks the bottom of the sunken halls, where it drowned guarding the landing. Its armour turns blades, but not a hammer",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "guardian"],
        stats: {health: 1100, attack: 90, agility: 55, dexterity: 70, intuition: 60, magic: 0, attack_speed: 1, defense: 30, magic_resistance: 20},
        loot_list: [
            {item_name: "Atratan ore", chance: 1},
        ],
    });
    enemy_templates["Mother of spores"] = new Enemy({
        name: "Mother of spores",
        description: "A mushroom as tall as a house, whose cap breathes clouds of spores. Sporelings bud from its roots as you watch",
        xp_value: 80,
        rank: 9,
        family: "fabled",
        habits: "Grows over the landing of the fungal deeps, and all the deeps' sporelings come from it. It heals faster than most can cut",
        traits: ["regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "guardian"],
        stats: {health: 3600, attack: 300, agility: 60, dexterity: 100, intuition: 100, magic: 0, attack_speed: 0.8, defense: 70},
        loot_list: [
            {item_name: "Bloodroot", chance: 1},
        ],
    });
    enemy_templates["Anvil warden"] = new Enemy({
        name: "Anvil warden",
        description: "A golem twice the height of a man, with an anvil for a head and hammers for hands. The forge's fire still burns in its chest",
        xp_value: 150,
        rank: 11,
        family: "construct",
        habits: "The last work of the forgotten forge's masters, set to guard its landing. Each of its blows rings like a hammer on an anvil",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct", "guardian"],
        stats: {health: 3800, attack: 380, agility: 100, dexterity: 200, intuition: 100, magic: 0, attack_speed: 0.9, defense: 100, magic_resistance: 60},
        loot_list: [
            {item_name: "White iron ore", chance: 1},
            {item_name: "Black iron ore", chance: 1},
        ],
    });
    enemy_templates["Bone mason"] = new Enemy({
        name: "Bone mason",
        description: "A giant of bones of many kinds, built as carefully as the walls around it. It is still building, and it needs more bones",
        xp_value: 250,
        rank: 13,
        family: "undead",
        habits: "Built the bone galleries, one bone at a time, and guards their landing. Knocked apart, it rebuilds itself",
        traits: ["rises_again"],
        size: enemy_sizes.LARGE,
        tags: ["undead", "guardian"],
        stats: {health: 7000, attack: 760, agility: 160, dexterity: 250, intuition: 160, magic: 0, attack_speed: 1, defense: 180},
        loot_list: [
            {item_name: "Monster bone", chance: 1},
        ],
    });
    enemy_templates["Vault leviathan"] = new Enemy({
        name: "Vault leviathan",
        description: "A serpent of the deep sea, trapped in the drowned vault when the sea withdrew. It has grown in the dark for ages, and it is hungry",
        xp_value: 700,
        rank: 15,
        family: "aquatic",
        habits: "Coils around the landing of the drowned vault, under the water. It strikes before you see it",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "aquatic", "guardian"],
        stats: {health: 18000, attack: 780, agility: 200, dexterity: 320, intuition: 160, magic: 0, attack_speed: 0.9, defense: 580},
        loot_list: [
            {item_name: "Gold ore", chance: 1},
            {item_name: "Crab chitin", chance: 1},
        ],
    });
    enemy_templates["The many-mouthed"] = new Enemy({
        name: "The many-mouthed",
        description: "A mass of darkness full of mouths, each speaking a different word. The more of it you cut away, the more mouths open",
        xp_value: 1200,
        rank: 17,
        family: "eldritch",
        habits: "Fills the landing of the whispering dark. Every wound you deal it opens another mouth, and every mouth bites",
        traits: ["heads", "unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["monster", "eldritch", "guardian"],
        stats: {health: 25000, attack: 900, agility: 300, dexterity: 400, intuition: 300, magic: 0, attack_speed: 1.2, defense: 600, magic_resistance: 700},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Gloomcap", chance: 1},
            {item_name: "Polished gastrolith", chance: 0.5},
        ],
    });
    enemy_templates["Rootbound titan"] = new Enemy({
        name: "Rootbound titan",
        description: "A giant of stone held fast by the roots of the mountains, which grow through it. It has been waking for a thousand years",
        xp_value: 1800,
        rank: 19,
        family: "fabled",
        habits: "Holds up the landing of the starless roots. The roots that bind it heal it as fast as they hold it",
        traits: ["regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "guardian"],
        stats: {health: 34000, attack: 1100, agility: 200, dexterity: 450, intuition: 250, magic: 0, attack_speed: 0.8, defense: 700},
        loot_list: [
            {item_name: "Ironwood log", chance: 1},
            {item_name: "Ageless heartwood", chance: 1},
        ],
    });
    enemy_templates["The king of echoes"] = new Enemy({
        name: "The king of echoes",
        description: "A figure on a throne of grey light, made of the echoes of every creature that died in the Undercroft. When it rises, they rise with it",
        xp_value: 3000,
        rank: 21,
        family: "spirit",
        habits: "Rules the heart of the Undercroft, at the bottom of the hundred floors. Each blow it lands draws a little of your life into it",
        traits: ["drains"],
        size: enemy_sizes.LARGE,
        tags: ["monster", "guardian"],
        stats: {health: 45000, attack: 1500, agility: 450, dexterity: 600, intuition: 450, magic: 0, attack_speed: 1.3, defense: 950, magic_resistance: 1200},
        loot_list: [
            {item_name: "Aeon crystal", chance: 1},
            {item_name: "Ancient bone", chance: 1},
        ],
    });

})();

//the creatures of the regions added from W5 on (data/bestiary/index.js)
run_region_hooks({hook: "enemies", registry: enemy_templates, parts: {enemy_templates, Enemy, enemy_sizes, add_active_effect}, modules: bestiary_modules});

Object.keys(enemy_templates).forEach(enemy_key => {
    enemy_templates[enemy_key].id = enemy_key;

    enemy_templates[enemy_key].loot_list.forEach(item => {
        droplist[item.item_name] = true;
    });
});


export {Enemy, enemy_templates, enemy_killcount, tags_for_droprate_modifier_skills, enemy_tag_to_skill_mapping, droplist, attack_damage_types, enemy_families};