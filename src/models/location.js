"use strict";
import { clamp, slerp, random_range } from "../misc.js";
import AvailabilityComponent from "../components/availability_component.js";
import { activities } from "../activities.js";
import { availabilities } from "../data/component_references.js";
import { enemy_templates, Enemy } from "../enemies.js";
import { market_regions } from "../market_saturation.js";
import { skills } from "../data/skills.js";
import { location_types } from "../data/locations.js";
import { character } from "../data/character.js";
import { availability_havers } from "../data/component_references.js";
import { get_soul_pressure_multipliers } from "../data/monster_classes.js";
import { get_enemy_soul_pressure } from "../regression.js";
import { Rewards } from "../rewards.js";
import { is_hero_in_rain, is_hero_in_sandstorm } from "../weather.js";
import { get_gathering_work_multiplier } from "../work.js";
import { config } from "../config.js";
import { process_conditions } from "../conditions.js";
import { is_bed_rented } from "../inns.js";
import { strata } from "../data/dungeon.js";
import { dungeon_state, get_stratum, draw_floor_group, get_floor_rank } from "../dungeon.js";


availabilities["location"] = {};

class LocationHousing {
    #availability;
    /**
     * @param {Object} param0 
     * @param {Object} [param0.rent] {price, nights}: an inn's bed (docs/world.md, W1), the hero's only while rented (inns.js);
     *                               its availability is then ignored
     */
    constructor({
        is_unlocked = true, 
        sleeping_xp_per_tick = 1,
        text_to_sleep = "sleep text generic",
        rent = null,
    }) {
        this.#availability = new AvailabilityComponent({is_unlocked});
        this.sleeping_xp_per_tick = sleeping_xp_per_tick;
        this.text_to_sleep = text_to_sleep
        this.rent = rent;
        this.location_id = null; //set by its SafeLocation
    }
    getAvailabilityComponent() {
        return this.#availability;
    }
    isUnlocked() {
        if(this.rent) {
            return is_bed_rented(this.location_id);
        }
        return this.#availability.getStatus().is_unlocked;
    }
}

/**
 * Makes a location purchasable: until it is bought, the location stays locked and is offered for sale
 * in the "Buy a property" list of the location named in sold_at; buying it unlocks it (ownership is the location's own availability)
 */
class LocationProperty {
    /**
     * @param {Object} param0
     * @param {Number} param0.price in base currency units (1W)
     * @param {String} param0.sold_at id of the location where it can be bought; usually the one it's connected to
     * @param {String} param0.sale_description shown in the tooltip of the offer
     * @param {Array} param0.upgrades ids of the upgrades the home can take (data/property_upgrades.js), bought from its own menu
     */
    constructor({
        price,
        sold_at,
        sale_description = "",
        upgrades = [],
    }) {
        this.price = price;
        this.sold_at = sold_at;
        this.sale_description = sale_description;
        this.upgrades = upgrades;
    }
}

class LocationCrafting {
    #availability;

    /**
     * 
     * @param {Object} param0
     * @param {Boolean} param0.is_unlocked
     * @param {String} param0.use_text
     * @param {Object} param0.tiers
     * @param {Number} param0.tiers.crafting
     * @param {Number} param0.tiers.forging
     * @param {Number} param0.tiers.smelting
     * @param {Number} param0.tiers.cooking
     * @param {Number} param0.tiers.alchemy
     * @param {Number} param0.tiers.butchering
     * @param {Number} param0.tiers.woodworking
     */
    constructor({
        is_unlocked = true,
        use_text = "craft text generic",
        tiers = {
            crafting: 1,
            forging: 1,
            smelting: 1,
            cooking: 1,
            alchemy: 1,
            butchering: 1,
            woodworking: 1,
        }
    }) {
        this.#availability = new AvailabilityComponent({is_unlocked});
        this.use_text = use_text;
        this.tiers = {
            crafting: tiers.crafting ?? 0,
            forging: tiers.forging ?? 0,
            smelting: tiers.smelting ?? 0,
            cooking: tiers.cooking ?? 0,
            alchemy: tiers.alchemy ?? 0,
            butchering: tiers.butchering ?? 0,
            woodworking: tiers.woodworking ?? 0,
        }
        
    }
    getAvailabilityComponent() {
        return this.#availability;
    }
}

class BaseLocation {

    #availability;

    constructor({
        name, 
        id,
        description, 
        is_unlocked = true, 
        types = [], //{type, xp per tick}
        light_level = "normal",
        description_texts, 
        getDescription,
        tags = {},
        is_temperature_static = false,
        static_temperature = null,
        reverse_day_night_temperatures = false,
        temperature_range_modifier = 1,
        temperature_modifier = 0,
        is_under_roof = false,
        entrance_rewards = {}, //rewards gained on entering it
        start_conditions = {}, //conditions to enter it and see it among the connected locations, e.g. a world event (see conditions.js)
        region = null, //id of its region of the atlas (data/regions.js); a combat zone or a challenge without one is in its parent location's
        climate = null, //a climate of its own (weather.js, W8: Thunderhead isle's storm), else its region's; its zones share it
    }) {


        this.name = name;
        this.id = id || name;
        this.#availability = new AvailabilityComponent({is_unlocked, start_conditions});
        availabilities["location"][this.id] = this.#availability;
        this.description = description;
        this.description_texts = description_texts; //put all possible values used in getDescription in this so they can be verified properly
        this.getDescription = getDescription || function(){return description;}

        this.types = types;

        this.light_level = light_level; //not really used for this type
        this.tags = tags;
        this.entrance_rewards = new Rewards(entrance_rewards);

        this.is_temperature_static = is_temperature_static; //true -> uses static temperature, either provided or default
        this.static_temperature = static_temperature;
        this.reverse_day_night_temperatures = reverse_day_night_temperatures; //true -> nights are warmer, days are colder
        this.temperature_range_modifier = temperature_range_modifier; //multiplier to how much temperature varies from base; lower value will make both max and min temps closer do base
        this.temperature_modifier = temperature_modifier; //flat modifier to temperature, applied AFTER range modifier
        this.is_under_roof = is_under_roof; //only for weather display
        this.region = region;
        this.climate = climate;
    }

    getAvailabilityComponent() {
        return this.#availability;
    }

    //calculates total penalty with and without hero skills
    get_total_effect() {
        const effects = {multipliers: {}, flats: {}};
        const hero_effects = {multipliers: {}, flats: {}};
        
        //iterate over types of location
        for(let i = 0; i < this.types.length; i++) {
            const type = location_types[this.types[i].type].stages[this.types[i].stage];

            if(!type.related_skill || !type.effects || !is_location_type_active(this.types[i].type)) { 
                continue; 
            }

            //iterate over effects each type has 

            Object.keys(type.effects).forEach(stat => { 
                if(type.effects[stat].multiplier) {
                    effects.multipliers[stat] = (effects.multipliers[stat] || 1) * type.effects[stat].multiplier;
                
                    hero_effects.multipliers[stat] = (hero_effects.multipliers[stat] || 1) * get_location_type_penalty(this.types[i].type, this.types[i].stage, stat, "multiplier");
                }

                if(type.effects[stat].flat) {
                    effects.flats[stat] = (effects.flats[stat] || 0) + type.effects[stat].flat;
                
                    hero_effects.flats[stat] = (hero_effects.flats[stat] || 0) + get_location_type_penalty(this.types[i].type, this.types[i].stage, stat, "flat");
                }
            });
        }

        return {base_penalty: effects, hero_penalty: hero_effects};
    }
}

class SafeLocation extends BaseLocation {
    constructor({
                name, 
                id,
                description, 
                connected_locations = [], 
                is_unlocked = true, 
                npcs = [],
                interactables = [],
                market_region = null,
                types = [], //{type, xp per tick}
                housing = null,
                crafting = null,
                property = null, //LocationProperty; a purchasable location should start locked
                light_level = "normal",
                getDescription,
                background_noises = [],
                getBackgroundNoises,
                tags = {},
                is_temperature_static = false,
                static_temperature = null,
                reverse_day_night_temperatures = false,
                temperature_range_modifier = 1,
                temperature_modifier = 0,
                is_under_roof = false,
                entrance_rewards, //rewards gained on entering it, because why not
                start_conditions = {}, //e.g. closed while a world event lasts (the Slums during the "Quarantine"); a hero inside can still leave
                region = null, //id of its region of the atlas (data/regions.js), required
                climate = null, //a climate of its own (weather.js, W8), which its zones share
            }) {
        // always a safe zone

        super({
            name, id, description, getDescription,
            types, light_level, tags, 
            is_temperature_static, static_temperature, reverse_day_night_temperatures, temperature_range_modifier, temperature_modifier, is_under_roof,
            entrance_rewards, is_unlocked, start_conditions, region, climate
        });

        this.background_noises = background_noises;
        this.getBackgroundNoises = getBackgroundNoises || function(){return background_noises;}
        this.connected_locations = connected_locations; 
        //[{location: Location, custom_text: String (replaces 'Go to [X]'), travel_time: Number, travel_time_skills: [String] (skill ids, if skipped defaults to ['Running'])}]
        //for combat zones, it's symmetrical; otherwise it doesn't have to be as such
        //for challenge zones, travel times are expected to be 0 and therefore not displayed, so setting them to something different would require display changes

        this.npcs = npcs;
        this.interactables = interactables;

        this.market_region = market_region; //for separate regions for market saturation
        if(market_region) {
            market_regions[market_region] = true;
        }
        this.activities = {};
        this.actions = {};
        this.housing = housing;
        if(housing) {
            this.housing.location_id = this.id;
            if(!housing.rent) { //a rented bed is saved with the rents (inns.js)
                availabilities["location"][this.id+":housing"] = this.housing.getAvailabilityComponent();
            }
        }
        this.crafting = crafting;
        if(crafting) {
            availabilities["location"][this.id+":crafting"] = this.crafting.getAvailabilityComponent();
        }
        this.property = property;

        this.tags["safe_zone"] = true;
    }
}

class CombatZone extends BaseLocation {
    constructor({name, 
                id,
                 description, 
                 getDescription,
                 is_unlocked = true, 
                 types = [], //{type, xp_gain}
                 enemy_groups_list = [],
                 is_enemy_groups_list_random = true,
                 predefined_lineup_on_nth_group = 1,
                 enemies_list = [], 
                 enemy_group_size = [1,1],
                 enemy_count = 30,
                 enemy_stat_variation = 0,
                 parent_location, 
                 leave_text,
                 first_reward = {},
                 repeatable_reward = {},
                 entrance_rewards = {},
                 light_level = null, //generally handled through type for those
                 rewards_with_clear_requirement = [], //array of Rewards objects, with `required_clear_count: Number` on each
                 otherUnlocks,
                 unlock_text,
                 is_challenge = false,
                 tags = {},
                 is_temperature_static = false,
                 static_temperature = null,
                 reverse_day_night_temperatures = false,
                 temperature_range_modifier = 1,
                 temperature_modifier = 0,
                 is_under_roof = false,
                 start_conditions = {}, //e.g. {world_events: {active: "Wolf raid"}} for a zone that is only there during a world event
                 first_clear_soul_multiplier, //souls of the first clear in all loops, × the zone's highest soul value (default: config.soul_first_clear_multiplier)
                 resets_progress_on_leave = false, //true: leaving before the clear starts the zone's groups over (a fight in several phases)
                 replays_last_fight = false, //true (W14, broken time): leaving before the clear takes back the last fight won, which comes again
                 region = null, //its region of the atlas, when it isn't its parent location's
                }) {

        super({
            name, id, description, getDescription,
            types, light_level, tags, 
            is_temperature_static, static_temperature, reverse_day_night_temperatures, temperature_range_modifier, temperature_modifier, is_under_roof,
            entrance_rewards, is_unlocked, start_conditions, region
        });

        this.unlock_text = unlock_text;
        this.otherUnlocks = otherUnlocks;

        //spawn tables (docs/bestiary.md, B2): an entry of enemies_list is an enemy id, or {enemy, weight = 1, conditions, conditions_text}
        //for one that comes out more or less often, or only at some hours, seasons, moon phases or weathers (conditions.js, checked with
        //get_context() when a group is drawn); an entry of enemy_groups_list is {enemies, weight = 1, conditions, conditions_text};
        //every zone keeps at least one entry without conditions (the verifier checks it)
        this.enemy_groups_list = enemy_groups_list.map(group => ({weight: 1, ...group})); //predefined enemy teams, names only
        this.is_enemy_groups_list_random = is_enemy_groups_list_random; //only used when enemy_groups_list is present; false will result in enemy groups being used in the provided order
        this.predefined_lineup_on_nth_group = predefined_lineup_on_nth_group; //if not 0, every nth fight will be from enemy_groups_list instead of randomized from enemies_list
        this.enemies_list = enemies_list; //sets enemy_spawns (see the setter); possible enemies (to be used if there's no enemy_groups_list or if it exists but is to only be used every n fights)
        this.enemy_group_size = enemy_group_size; // [min, max], used only if enemy_groups_list is not provided; 
        //                                           up to 8 enemies should fit in display without triggering a scroll bar,
        //                                           but actual number that can be handled is limited solely by game performance
        if(!this.enemy_groups_list){
            if(this.enemy_group_size[0] < 1) {
                this.enemy_group_size[0] = 1;
                console.error(`Minimum enemy group size in zone "${this.name}" is set to unallowed value of ${this.enemy_group_size[0]} and was corrected to lowest value possible of 1`);
            }
            if(this.enemy_group_size[0] > 8) {
                this.enemy_group_size[0] = 8;
                console.error(`Minimum enemy group size in zone "${this.name}" is set to unallowed value of ${this.enemy_group_size[0]} and was corrected to highest value possible of 8`);
            }
            if(this.enemy_group_size[1] < 1) {
                this.enemy_group_size[1] = 1;
                console.error(`Maximum enemy group size in zone "${this.name}" is set to unallowed value of ${this.enemy_group_size[1]} and was corrected to lowest value possible of 1`);
            }
            if(this.enemy_group_size[1] > 8) {
                this.enemy_group_size[1] = 8;
                console.error(`Maximum enemy group size in zone "${this.name}" is set to unallowed value of ${this.enemy_group_size[1]} and was corrected to highest value possible of 8`);
            }
        }
        this.enemy_count = enemy_count; //how many enemy groups need to be killed for the clearing reward

        if(this.enemy_groups_list.length == 0 && this.enemies_list.length == 0 ) {
            throw new Error(`No enemies provided for zone "${this.name}"`);
        }

        this.enemy_groups_killed = 0; //killcount for clearing

        this.enemy_stat_variation = enemy_stat_variation; // e.g. 0.1 means each stat can go 10% up/down from base value; random for each enemy in group
        if(this.enemy_stat_variation < 0) {
            this.enemy_stat_variation = 0;
            console.error(`Stat variation for enemies in zone "${this.name}" is set to unallowed value and was corrected to a default 0`);
        }

        this.parent_location = parent_location;

        this.leave_text = leave_text; //text on option to leave
        this.first_reward = new Rewards(first_reward); //reward for first clear
        this.repeatable_reward = new Rewards(repeatable_reward); //reward for each clear, including first; all unlocks should be in this, just in case
        this.rewards_with_clear_requirement = rewards_with_clear_requirement; //rewards that are only given on N-th clear

        this.is_challenge = is_challenge;
        //challenges can be completed only once 

        this.first_clear_soul_multiplier = first_clear_soul_multiplier;
        this.resets_progress_on_leave = resets_progress_on_leave;
        //broken time (docs/world.md, W14): leaving undoes the last fight won since the hero came in (one fight back), and the same enemies
        //come again first (replay_last_fight(), called by change_location() in main.js; saved with the zone's progress)
        this.replays_last_fight = replays_last_fight;
        this.last_drawn_group = null; //enemy ids of the fight drawn last
        this.last_won_group = null; //enemy ids of the last fight won since the hero came in, while the clear isn't complete
        this.replay_group = null; //enemy ids of the fight that comes again

        //skills and their xp gain on every tick, based on location types;
        this.gained_skills = this.types
            ?.map(type => {return {skill: skills[location_types[type.type].stages[type.stage || 1].related_skill], xp: type.xp_gain, type: type.type}})
            .filter(skill => skill.skill);
       
        const temp_types = this.types.map(type => type.type);
        if(temp_types.includes("bright")) {
            this.light_level = "bright";
        }
        else if(temp_types.includes("dark")) {
            this.light_level = "dark";
        } else {
            this.light_level = "normal";
        }

        this.tags.combat_zone = true;
    }

    /**
     * @returns {Array} the ids of the enemies of the spawn table, names only (as before spawn tables)
     */
    get enemies_list() {
        return this.enemy_spawns.map(spawn => spawn.enemy);
    }

    /**
     * @param {Array} list enemy ids or spawn entries {enemy, weight = 1, conditions, conditions_text}: the new spawn table
     */
    set enemies_list(list) {
        this.enemy_spawns = (list || []).map(entry => typeof entry === "string" ? {enemy: entry, weight: 1} : {weight: 1, ...entry});
    }

    /**
     * @returns {Array} ids of the enemies that come out whatever the conditions: what can be farmed there (a creature of full moon
     *                  nights or of a world event is left out); the combat balance model and the omens use it
     */
    get_farmable_enemy_ids() {
        const unconditional = (entry) => !entry.conditions || !Object.keys(entry.conditions).length;
        return [...new Set([...this.enemy_spawns.filter(unconditional).map(spawn => spawn.enemy),
                            ...this.enemy_groups_list.filter(unconditional).flatMap(group => group.enemies)])];
    }

    /**
     * @param {Object} spawn an entry of the spawn table (enemy_spawns or enemy_groups_list)
     * @param {Object} [context] get_context(); without it, only the entries without conditions come out
     * @returns {Boolean} whether it can come out now
     */
    is_spawn_available(spawn, context) {
        if(!spawn.conditions || !Object.keys(spawn.conditions).length) {
            return true;
        }
        return !!context && process_conditions([spawn.conditions], context) >= 1;
    }

    /**
     * @param {Object} [context] get_context(): conditional entries of the spawn table only come out when their conditions hold
     */
    get_next_enemies({context} = {}) {

        const enemies = [];
        const enemy_group = this.draw_enemy_group({context});
        return this.create_enemies(enemy_group, {context, enemies});
    }

    /**
     * @param {Object} [context] get_context()
     * @returns {Array} enemy ids of the next fight
     */
    draw_enemy_group({context} = {}) {
        let enemy_group = [];

        //broken time (W14): the fight the hero walked away from comes first
        if(this.replay_group?.length) {
            enemy_group = this.replay_group.filter(enemy_id => enemy_templates[enemy_id]);
            this.replay_group = null;
            if(enemy_group.length) {
                this.last_drawn_group = enemy_group;
                return enemy_group;
            }
        }

        if(this.enemy_groups_list.length > 0 && this.enemy_groups_killed%this.predefined_lineup_on_nth_group == 0 && (this.enemy_groups_killed > 0 || this.predefined_lineup_on_nth_group == 1)) { // PREDEFINED GROUPS EXIST
            
            if(this.is_enemy_groups_list_random) { 
                //choose randomly, by weight, among the groups that can come out now
                const groups = this.enemy_groups_list.filter(group => this.is_spawn_available(group, context));
                enemy_group = pick_weighted(groups.length ? groups : this.enemy_groups_list)?.enemies || []; //names
            } else { 
                //choose in order provided
                const index = this.enemy_groups_killed % this.enemy_groups_list.length;
                enemy_group = this.enemy_groups_list[index].enemies; //names
            }
            

        } else {  // PREDEFINED GROUPS DON'T EXIST

            const group_size = this.enemy_group_size[0] + Math.round(Math.random() * (this.enemy_group_size[1] - this.enemy_group_size[0]));
            //each enemy is drawn by weight among those that can come out now
            const spawns = this.enemy_spawns.filter(spawn => this.is_spawn_available(spawn, context));
            for(let i = 0; i < group_size; i++) {
                enemy_group.push(pick_weighted(spawns.length ? spawns : this.enemy_spawns)?.enemy);
            }
        }
        this.last_drawn_group = enemy_group;
        return enemy_group;
    }

    /**
     * a fight was won in the zone (finish_combat_round() in main.js): broken time remembers it until the clear is complete (W14)
     */
    note_fight_won() {
        if(!this.replays_last_fight) {
            return;
        }
        this.last_won_group = this.enemy_groups_killed % this.enemy_count === 0 ? null : (this.last_drawn_group ? [...this.last_drawn_group] : null);
    }

    /**
     * the hero leaves the zone (change_location() in main.js): in broken time (W14), the last fight won since they came in is taken back,
     * one fight of progress, and its enemies come again first
     * @returns {Boolean} if a fight was taken back
     */
    replay_last_fight() {
        if(!this.replays_last_fight || !this.last_won_group?.length || this.enemy_groups_killed % this.enemy_count === 0) {
            this.last_won_group = null;
            return false;
        }
        this.enemy_groups_killed -= 1;
        this.replay_group = this.last_won_group;
        this.last_won_group = null;
        return true;
    }

    /**
     * @param {Array} enemy_group enemy ids
     * @param {Object} [param1]
     * @param {Object} [param1.context] get_context(), for conditional traits
     * @param {Array} [param1.enemies] the list to fill
     * @returns {Array} the enemies, with their stat variation, soul pressure and traits
     */
    create_enemies(enemy_group, {context, enemies = []} = {}) {
        for(let i = 0; i < enemy_group.length; i++) {
            const enemy = enemy_templates[enemy_group[i]];
            let stats;

            if(this.enemy_stat_variation != 0) {

                const variation = Math.random() * this.enemy_stat_variation;

                const base = 1 + variation;
                const vary = 2 * variation;
                stats = {
                    health: Math.round(enemy.stats.health * (base - Math.random() * vary)),
                    attack: Math.round(enemy.stats.attack * (base - Math.random() * vary)),
                    agility: Math.round(enemy.stats.agility * (base - Math.random() * vary)),
                    dexterity: Math.round(enemy.stats.dexterity * (base - Math.random() * vary)),
                    magic: Math.round(enemy.stats.magic * (base - Math.random() * vary)),
                    intuition: Math.round(enemy.stats.intuition * (base - Math.random() * vary)),
                    attack_speed: Math.round(enemy.stats.attack_speed * (base - Math.random() * vary) * 100) / 100,
                    attack_count: Math.round((enemy.stats.attack_count || 1) * (base - Math.random() * vary)),
                    defense: Math.round(enemy.stats.defense * (base - Math.random() * vary)),
                    //an enemy without its own magic resistance gets its share of the varied defense (Enemy constructor)
                    magic_resistance: enemy.has_own_magic_resistance ? Math.round(enemy.stats.magic_resistance * (base - Math.random() * vary)) : undefined,
                };
            } else {
                stats = {...enemy.stats, attack_count: enemy.stats.attack_count || 1};
                if(!enemy.has_own_magic_resistance) {
                    delete stats.magic_resistance; //computed again from the defense, after soul pressure
                }
            }

            //soul pressure: monsters above what the hero's soul withstands are stronger; challenges (story fights) are left as they are
            const soul_pressure = this.is_challenge ? 0 : get_enemy_soul_pressure(enemy.rank);
            if(soul_pressure > 0) {
                const multipliers = get_soul_pressure_multipliers(soul_pressure);
                Object.keys(multipliers).forEach(stat => {
                    if(typeof stats[stat] === "number") {
                        stats[stat] = Math.round(stats[stat] * multipliers[stat]);
                    }
                });
            }

            const newEnemy = new Enemy({...enemy, stats});
            //a trait with conditions (trait_conditions, docs/bestiary.md B4) is only there when they hold now; without a context, never
            if(Object.keys(enemy.trait_conditions || {}).length) {
                newEnemy.traits = enemy.traits.filter(trait_id => !enemy.trait_conditions[trait_id]
                                                                || (!!context && process_conditions([enemy.trait_conditions[trait_id]], context) >= 1));
            }
            newEnemy.soul_pressure = soul_pressure;
            newEnemy.is_alive = true
            newEnemy.init();

            enemies.push(newEnemy);
        }
        return enemies;
    }
}

/**
 * the Undercroft (docs/world.md, W4): one combat zone for the hundred floors of the dungeon; its fights, location types and description
 * follow the floor the hero is on (dungeon_state), and leaving it goes up to the landing camp once the hero has reached a landing
 */
class DungeonZone extends CombatZone {
    constructor({entrance, ...data}) {
        //the creatures that live only there, for the bestiary and the zone's tooltip (its echoes are listed in their own zones)
        const own_creatures = strata.flatMap(stratum => [stratum.denizen, stratum.guardian]);
        super({...data, parent_location: entrance, enemies_list: own_creatures, enemy_count: Number.MAX_SAFE_INTEGER, enemy_group_size: [1, 1]});
        this.is_dungeon = true;
        this.landing_camp = null; //set by data/locations.js
        delete this.getDescription; //BaseLocation's would hide the method below
    }

    get parent_location() {
        return this.landing_camp?.isUnlocked() ? this.landing_camp : this.entrance;
    }
    set parent_location(location) {
        this.entrance = location;
    }

    //the current floor's stratum gives the location types, the skills they train and the light
    get types() {
        return get_stratum(dungeon_state.floor).types;
    }
    set types(value) {
    }
    get gained_skills() {
        return this.types.map(type => ({skill: skills[location_types[type.type].stages[type.stage || 1].related_skill], xp: type.xp_gain, type: type.type}))
                         .filter(skill => skill.skill);
    }
    set gained_skills(value) {
    }
    get light_level() {
        return this.types.some(type => type.type === "dark") ? "dark" : "normal";
    }
    set light_level(value) {
    }

    getDescription() {
        const stratum = get_stratum(dungeon_state.floor);
        return `Floor ${dungeon_state.floor} of the Undercroft, in the ${stratum.id.toLowerCase()}. ${stratum.description}`;
    }

    /**
     * @returns {String} the name with the floor, for the location's title
     */
    get_display_name() {
        return `${this.name}, floor ${dungeon_state.floor}`;
    }

    /**
     * @returns {Array} the denizens of the strata: what can be farmed there besides the echoes, which are farmed in their own zones too;
     *                  the guardians fight once per landing and life
     */
    get_farmable_enemy_ids() {
        return strata.map(stratum => stratum.denizen);
    }

    draw_enemy_group() {
        return draw_floor_group(dungeon_state.floor);
    }

    /**
     * @returns {Number} rank of the current floor, rounded (its soul value, its class)
     */
    get_floor_rank() {
        return Math.round(get_floor_rank(dungeon_state.floor));
    }
}

class ChallengeZone extends CombatZone {
    constructor(data) 
    {
        super({...data, enemy_stat_variation: 0, is_challenge: true});
    }
}

class LocationActivity {

    #availability;

    constructor({activity_name, 
                 starting_text, 
                 get_payment = ()=>{return 1},
                 is_unlocked, 
                 working_period = 1,
                 infinite = true,
                 availability_time,
                 availability_seasons,
                 gained_skills, //{skill_1: xp_gain, skill_2: xp_gain, ...}
                 skill_xp_per_tick = 1, //only used for default skills (attached to activity of activity_name key in activities)
                 xp_given_per_working_period = false, //true => xp every working period, false => xp every in-game minute
                 unlock_text,
                 gained_resources,
                 require_tool = false,
                 applied_effects = [],
                 display_conditions = {}, //e.g. closed while a world event lasts; an ongoing activity stops when they fail (can_work in main.js)
                 workers = true, //false: hired workers can't be sent to it (docs/workers.md), with workers_text (a text key) saying why
                 workers_text = null,
                })
    {
        this.workers = workers;
        this.workers_text = workers_text;
        this.activity_name = activity_name; //name of activity from activities.js
        this.starting_text = starting_text; //text displayed on button to start action

        this.get_payment = get_payment;
        this.unlock_text = unlock_text;
        this.working_period = working_period; //if exists -> time that needs to be worked to earn anything; only for jobs
        this.infinite = infinite; //if true -> can be done 24/7, otherwise requires availability time/season

        if(availability_time && availability_seasons) {
            this.infinite = false;
        }

        if(!this.infinite) {
            if(!(availability_seasons || availability_time)) {
                console.error("Activity is set to limited availability, but has neither availability_seasons nor availability_time provided for it");
            }
        } else if((availability_time || availability_seasons)) {
            this.infinite = false;
        }

        this.#availability = new AvailabilityComponent({is_unlocked: is_unlocked ?? true, display_conditions});
        
        //unrelated to component
        this.availability_time = availability_time; //if not infinite -> hours between which it's available; used only for work and for training
        this.availability_seasons = availability_seasons; //if not infinite -> seasons when it's available; used for work and for training

        this.gained_skills = gained_skills;
        this.skill_xp_per_tick = skill_xp_per_tick.length ? skill_xp_per_tick : [skill_xp_per_tick]; //skill xp gained per game tick (default -> 1 in-game minute)

        this.require_tool = require_tool; //if false, can be started without tool equipped

        this.applied_effects = applied_effects;

        this.gained_resources = gained_resources ? new GainedResources(gained_resources) : null; 
        /*
            {
                resources: [{name, ammount: [[min,max], [min,max]], chance: [min,max]}], 
                time_period: [min,max], 
                skill_required: [min_efficiency, max_efficiency]
                scales_with_skill: deprecated, all checks are done through 'skill_required'
                roll_quality: boolean, whether dropped items have quality
            }
        */
        //every 2-value array is oriented [starting_value, value_with_required_skill_level], except for subarrays of ammount (which are for randomizing gained item count) and for skill_required
        //                                                                                   (ammount array itself follows the mentioned orientation)
        //ammounts can be skipped if they are meant to be [[1,1],[1,1]] (auto-filled just below the comments)
        //value start scaling after reaching min_efficiency skill lvl, before that they are just all at min
        //skill required refers to level of every skill

        for(let i = 0; i < this.gained_resources?.resources.length; i++) {
            if(!this.gained_resources.resources[i].ammount) {
                this.gained_resources.resources[i].ammount = [[1,1],[1,1]];
            }
        }
    }

    getAvailabilityComponent() {
        return this.#availability;
    }

    getActivityEfficiency = function () {
        if (!this.gained_resources) {
            return {gathering_time_needed: this.working_period, gained_resources: []};
        }
        let skill_modifier = 1;
        if(this.gained_resources.skill_required && this.gained_resources.skill_required.length == 2){
            let skill_level_sum = 0;
            for (let i = 0; i < activities[this.activity_name].base_skills_names?.length; i++) {
                skill_level_sum += character.getSkillModifier(activities[this.activity_name].base_skills_names[i], this.gained_resources.skill_required);
            }
            skill_modifier = (skill_level_sum/(activities[this.activity_name].base_skills_names?.length || 1));
        }
        const rain_multiplier = is_hero_in_rain() ? (activities[this.activity_name]?.rain_time_multiplier || 1) : 1;
        const sandstorm_multiplier = is_hero_in_sandstorm() ? config.sandstorm_gathering_multiplier : 1;
        const work_multiplier = get_gathering_work_multiplier(this.activity_name);
        const time_multiplier = character.getTotalSkillCoefficient({skill_id: "Patience", scaling_type: "multiplicative"}) * rain_multiplier * sandstorm_multiplier * work_multiplier;
        const quality_skill_id = activities[this.activity_name].base_skills_names?.[0];
        const result = get_gathering_efficiency({location_activity: this, skill_modifier, time_multiplier,
                                                 quality_level: quality_skill_id ? character.getTotalSkillLevel(quality_skill_id) : 0});
        return {...result, is_slowed_by_rain: rain_multiplier > 1, work_multiplier};
    }
}

/**
 * @description the efficiency of a gathering activity for whoever works it (docs/workers.md): the hero (getActivityEfficiency(), with the
 *              average of their skills, Patience, the weather and the M7 effects in time_multiplier) or a hired worker (workers.js, with their
 *              own level, config.worker_time_multiplier and the weather of the site)
 * @param {Object} param0
 * @param {LocationActivity} param0.location_activity a gathering activity (with gained_resources)
 * @param {Number} param0.skill_modifier 0 to 1: the place in the activity's skill range (get_skill_range_modifier())
 * @param {Number} [param0.time_multiplier] multiplies the time per attempt
 * @param {Number} [param0.quality_level] the skill level the quality of the finds is rolled from (fishing)
 * @returns {Object} {gathering_time_needed, gained_resources: [{name, count, chance, conditions, conditions_text, workers, top_chance}], quality_range}
 */
function get_gathering_efficiency({location_activity, skill_modifier, time_multiplier = 1, quality_level = 0}) {
    const gathering = location_activity.gained_resources;
    if(!gathering) {
        return {gathering_time_needed: location_activity.working_period, gained_resources: []};
    }
    const gathering_time_needed = Math.floor(slerp(gathering.time_period, skill_modifier) * time_multiplier);
    const gained_resources = gathering.resources.map(resource => {
        const chance = slerp(resource.chance, skill_modifier);
        const min = Math.round(slerp([resource.ammount[0][0], resource.ammount[1][0]], skill_modifier));
        const max = Math.round(slerp([resource.ammount[0][1], resource.ammount[1][1]], skill_modifier));
        return {name: resource.name, count: [min,max], chance: chance, conditions: resource.conditions, conditions_text: resource.conditions_text,
                workers: resource.workers, top_chance: Array.isArray(resource.chance) ? resource.chance[resource.chance.length - 1] : resource.chance};
    });
    if(!gathering.roll_quality) {
        return {gathering_time_needed, gained_resources};
    }
    const skill = skills[activities[location_activity.activity_name].base_skills_names[0]];
    const quality_cap = Math.min(Math.round(100+2*quality_level),200);
    const quality = (3 * quality_level - skill.max_level) + 130;
    const quality_range = [clamp(Math.round(quality - 15), 10, quality_cap), clamp(Math.round(quality + 10), 10, quality_cap)];
    return {gathering_time_needed, gained_resources, quality_range};
}

/**
 * @param {Number} level a skill level
 * @param {Array} range [bottom, top], an activity's skill_required
 * @returns {Number} 0 to 1, the place of the level in the range (Hero.getSkillModifier() for one skill)
 */
function get_skill_range_modifier(level, range) {
    if(!range || range.length !== 2) {
        return 1;
    }
    return clamp((level - range[0] + 1)/(range[1] - range[0] + 1), 0, 1);
}

class GainedResources {
    resources;  // [{name, ammount: [[min,max], [min,max]], chance: [min,max], conditions?, conditions_text?}]
                // conditions (optional): same format as anywhere else (see conditions.js), resource is skipped while they are not met
                // conditions_text (optional): short description shown in the gathering tooltip, e.g. "only at night, under a full moon"
    time_period;    // [min,max]
    skill_required; // [min_efficiency, max_efficiency]
    roll_quality;   // boolean, whether dropped items have quality

    constructor({ resources, time_period, skill_required, roll_quality = false }) {
        this.resources = resources;
        this.time_period = time_period;
        this.skill_required = skill_required;
        this.roll_quality = roll_quality;
    }
}

class LocationGatheringActivity extends LocationActivity{
    constructor(data) {
        super(data);
        this.xp_given_per_working_period = true;
    }
}

class LocationType{
    constructor({name, related_skill, scaling_lvl, stages = {}, is_active}) {
        this.name = name;
        this.scaling_lvl = scaling_lvl;
        //a type that only weighs on the hero at times (W7: "scorching", only while it's hot): a function, read where the hero is; while it
        //returns false, the type gives neither its effects nor its skill's xp
        this.is_active = is_active;

        if(related_skill) {
            if(!skills[related_skill]) {
                throw new Error(`No such skill as "${related_skill}"`);
            }
            else { 
                this.related_skill = related_skill; //one per each; skill xp defined in location/combat_zone
            }
        }
        this.stages = stages; //up to 3
        /* 
        >number<: {
            description,
            related_skill,
            effects,
            applied_effects // relates to active_effects, just like same-named property on activities
        }

        */
    }
}

/**
 * @param {Array} entries objects with a weight
 * @returns {Object} one of them, drawn by weight (undefined if there's none)
 */
function pick_weighted(entries) {
    if(!entries.length) {
        return undefined;
    }
    const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = Math.random() * total;
    for(let i = 0; i < entries.length; i++) {
        roll -= entries[i].weight;
        if(roll < 0) {
            return entries[i];
        }
    }
    return entries[entries.length - 1];
}

/**
 * @param {String} type id of a location type
 * @returns {Boolean} whether it weighs on the hero now (always, unless the type has is_active)
 */
function is_location_type_active(type) {
    return !location_types[type]?.is_active || !!location_types[type].is_active();
}

/**
 * @param {Object} location 
 * @returns {String} the types of the place that weigh only at times (those with is_active), each with whether it weighs now: the key
 *          changes when one of them flips (update() in main.js redraws the stats then)
 */
function get_active_types_key(location) {
    return (location?.types || []).filter(type => location_types[type.type]?.is_active)
                                   .map(type => `${type.type}:${is_location_type_active(type.type)}`).join();
}

function get_location_type_penalty(type, stage, stat, category) {
    
    const skill = skills[location_types[type].stages[stage].related_skill];

    //maybe give all stages a range of skill lvls where they start scaling and where they get fully nullified?

    const scaling_lvl = location_types[type].stages[stage].scaling_lvl || skill.max_level;

    if(category === "multiplier") {
        const base = location_types[type].stages[stage].effects[stat].multiplier;
    
        return base**(1- Math.min(scaling_lvl, character.getTotalSkillLevel(skill.skill_id))/scaling_lvl);
    } else if(category === "flat") {
        const base = location_types[type].stages[stage].effects[stat].flat;

        return base*(1-Math.min(scaling_lvl, character.getTotalSkillLevel(skill.skill_id))/scaling_lvl)**0.66667;
    } else {
        throw new Error(`Unsupported category of stat effects "${category}", should be either "flat" or "multiplier"!`);
    }   
}

availability_havers.push(BaseLocation, LocationHousing, LocationCrafting, LocationActivity);

export {
    LocationHousing, LocationCrafting, LocationProperty, LocationGatheringActivity, LocationType, LocationActivity,
    SafeLocation, CombatZone, ChallengeZone, DungeonZone,
    get_location_type_penalty, is_location_type_active, get_active_types_key, get_gathering_efficiency, get_skill_range_modifier
};