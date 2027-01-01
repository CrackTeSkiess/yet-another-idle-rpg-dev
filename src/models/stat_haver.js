"use strict";

import { achievements } from "../data/achievements.js";


class StatHaver {
    constructor(data) {
        this.base_stats = {
            max_health: data.max_health || data.health || 60,
            health: data.health || 60,
            health_regeneration_flat: data.health_regeneration_flat ?? 0, //in combat
            health_regeneration_percent: data.health_regeneration_percent ?? 0, //in combat
            health_loss_flat: data.health_loss_flat ?? 0, //despite the name, it's values below 0 that mean actual health loss
            health_loss_percent: data.health_loss_percent ?? 0, //like health_loss_flat, values below 0 are a loss (a share of max health per minute)
            max_stamina: data.max_stamina ?? 40,
            stamina: data.stamina ?? 40,
            stamina_regeneration_flat: data.stamina_regeneration_flat ?? 0, //in combat
            stamina_regeneration_percent: data.stamina_regeneration_percent ?? 0, //in combat
            stamina_efficiency: data.stamina_efficiency || 1,
            max_mana: data.max_mana ?? 0, //0 until the awakening (magic.js), which adds it through the "magic" source
            mana: data.mana ?? 0,
            mana_regeneration_flat: data.mana_regeneration_flat ?? 0, //per minute, everywhere (update() in main.js)
            mana_regeneration_percent: data.mana_regeneration_percent ?? 0,
            mana_efficiency: data.mana_efficiency ?? 1, //divides the mana cost of spells
            magic_resistance: data.magic_resistance ?? 0, //reduces magic damage, as defense reduces physical damage
            strength: data.strength ?? 12,
            agility: data.agility ?? 8,
            dexterity: data.dexterity ?? 10,
            intuition: data.intuition ?? 10,
            magic: data.magic ?? 0,
            attack_speed: data.attack_speed || 1,
            crit_rate: data.crit_rate ?? 0.05,
            crit_multiplier: data.crit_multiplier || 1.3,
            attack_power: data.attack_power ?? 0,
            attack_count: data.attack_count ?? 1,
            defense: data.defense ?? 0,
            block_strength: data.block_strength ?? 0,
            block_chance: data.block_chance ?? 0,
            evasion_points: data.evasion_points ?? 0, //EP
            attack_points: data.attack_points ?? 0, //AP
            heat_tolerance: data.heat_tolerance ?? 0, //raises the temperature at which a place scorches (W7, weather.js)
            cold_tolerance: data.cold_tolerance ?? 0,
            water_breathing: data.water_breathing ?? 0, //above 0, the hero breathes under water: a submerged place doesn't drown them (W8)
            fey_sight: data.fey_sight ?? 0, //above 0, the hero sees through glamours: a bewildering place doesn't confuse them (W10)
            ash_ward: data.ash_ward ?? 0, //above 0, the ash doesn't reach the hero's lungs and eyes: an ashfall place doesn't choke them (W12)
            gale_footing: data.gale_footing ?? 0, //above 0, the hero keeps their feet in a gale: a gale place neither weighs on them nor throws them (W13)
            unarmed_power: data.unarmed_power || 1, //base damage for unarmed, as it has no weapon dmg to scale with
            armor_penetration: data.armor_penetration ?? 0,
        };

        this.stats = {
            full: {...this.base_stats}, 
            total_flat: {},
            total_multiplier: {},
            flat: {
                race: {},
                height: {},
                level: {},
                skills: {},
                equipment: {},
                skill_milestones: {},
                books: {},
                light_level: {},
                environment: {},
                achievements: {},
                soul_upgrades: {},
                gems: {},
                affixes: {}, //the affixes of the worn equipment (src/affixes.js)
                magic: {}, //the awakening and the Meditation bonus once awakened (magic.js)
            },
            multiplier: {
                race: {},
                height: {},
                skills: {},
                skill_milestones: {},
                equipment: {},
                books: {},
                stance: {},
                light_level: {},
                environment: {},
                achievements: {},
                soul_upgrades: {},
                gems: {},
                affixes: {},
                magic: {},
            },
        };
    }
}


export default StatHaver;