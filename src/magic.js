"use strict";

/*
    magic (docs/magic.md; spells in data/spells.js)

    magic_state, saved as "magic" (older saves have none: not awakened):
        awakened: set by the reward awaken (the magus, data/dialogues.js); kept by a regression, as it belongs to the soul
        known_spells: [spell ids], learned with rewards.spells; kept by a regression, like recipes
        loadout: [spell ids], the combat spells in order of priority, of which get_spell_slots() count; kept
        keep_up: {spell id: true}, utility spells recast outside combat zones when their effect has ended; kept
        recasts: {spell id: minutes left}, utility spells with recast_minutes that can't be cast again yet (ticked by update()); kept
    spell_cooldowns: spell id -> hero actions left before it can be cast again; not saved, emptied when a fight starts

    an awakened hero gets the "magic" stat source (get_magic_stat_bonus(), applied by Hero.addMagicBonus() on every stat update):
    config.awakened_magic and as much magic as the hero's levels gave intuition (get_level_magic(), M5), awakened_max_mana, the mana
    regeneration (a share of the max mana, config.awakened_mana_regen and Meditation's share); races multiply magic and mana as before;
    Spellcasting, Mana control and Meditation multiply magic (skill_stat_multipliers, data/skills.js), and milestones add to it
    mana regenerates in update() (main.js), × get_mana_regen_multiplier() while meditating or sleeping

    spell power = (magic / 10) × focus power × the school skill's coefficient × the focus's affinity: the focus power is that of the wand
    or staff in hand (Weapon.getFocusPower(), M3), without one config.unfocused_spell_power_share of a focus of the held weapon's tier
    (get_focus_power()); the numbers come from the combat balance model (combat_balance.js, M5)
    the casting itself is in main.js (cast_spell(), resolve_spell_cast()) and models/combat.js (a spell instead of an attack)
    weapon brands (M6): a spell with a brand gives an effect; while it is active, each blow of the hero that lands (not a wand's nor a
    staff's) takes get_brand_mana_cost() and adds a hit of the spell's element, get_brand_damage() (use_brand_on_blow() in main.js,
    models/combat.js)

    a spell's required conditions and its damage modifiers (the weather) are checked against get_context() (main.js), which main.js
    passes in with set_magic_context_provider(), as this file can't import main.js
    broken time (W14): a region's school_bonuses (data/regions.js) multiply the mana cost, the power and the effects' length of a school's
    spells cast in its places (get_school_place_bonus(), from set_school_place_bonus_provider(): main.js passes the hero's place)
*/

import { config } from "./config.js";
import { character } from "./data/character.js";
import { skills } from "./data/skills.js";
import { spells, cast_conditions } from "./data/spells.js";
import { guilds } from "./data/guilds.js";
import { process_conditions } from "./conditions.js";

const magic_state = {
    awakened: false,
    known_spells: [],
    loadout: [],
    keep_up: {},
    recasts: {},
};

const spell_cooldowns = {};

let get_magic_context = () => null;
//school => {mana_cost, power, duration} multipliers where the hero is (W14: Chronomancy in the Unwound lands; main.js passes
//get_place_school_bonus() for the hero's place)
let get_school_place_bonus = () => ({mana_cost: 1, power: 1, duration: 1});

/**
 * @param {Function} provider () => the context of conditions (get_context() in main.js)
 */
function set_magic_context_provider(provider) {
    get_magic_context = provider;
}

/**
 * @param {Function} provider (school) => {mana_cost, power, duration}: multipliers to the school's spells where the hero is (W14)
 */
function set_school_place_bonus_provider(provider) {
    get_school_place_bonus = provider;
}

/**
 * @param {Object} conditions one condition object
 * @returns {Boolean} if they're met now (false without a context)
 */
function are_conditions_met(conditions) {
    const context = get_magic_context();
    if(!context) {
        return false;
    }
    return process_conditions([conditions], context) >= 1;
}

const mages_guild_id = "Mages";

function is_awakened() {
    return magic_state.awakened;
}

function knows_spell(spell_id) {
    return magic_state.known_spells.includes(spell_id);
}

/**
 * @returns {Object} {stat: {flat}} of the "magic" stat source: nothing before the awakening
 */
function get_magic_stat_bonus() {
    if(!magic_state.awakened) {
        return {};
    }
    return {
        magic: {flat: config.awakened_magic + get_level_magic()},
        max_mana: {flat: config.awakened_max_mana},
        mana_regeneration_percent: {flat: config.mana_regen_percent},
        mana_regeneration_flat: {flat: Math.round(1000 * (config.awakened_mana_regen + get_meditation_mana_regen())) / 1000},
    };
}

/**
 * @returns {Number} magic that the hero's levels give once awakened: as much as they gave intuition (LevelableComponent.getLevelBonus())
 */
function get_level_magic() {
    return character.getLevelableComponent?.()?.stats?.flat?.level?.intuition || 0;
}

/**
 * @returns {Number} mana per minute that Meditation adds once awakened
 */
function get_meditation_mana_regen() {
    if(!skills["Meditation"]) {
        return 0;
    }
    return Math.round(1000 * config.meditation_mana_regen_per_level * Math.min(skills["Meditation"].max_level, character.getTotalSkillLevel("Meditation"))) / 1000;
}

/**
 * @param {Object} data
 * @param {Boolean} data.is_meditating
 * @param {Boolean} data.is_sleeping
 * @param {String} data.location_id
 * @returns {Number} multiplier to the mana regeneration
 */
function get_mana_regen_multiplier({is_meditating = false, is_sleeping = false, location_id} = {}) {
    let multiplier = 1;
    if(is_meditating) {
        multiplier *= config.meditation_mana_multiplier;
        if(config.mana_rich_locations.includes(location_id)) {
            multiplier *= 2;
        }
    }
    if(is_sleeping) {
        multiplier *= config.sleeping_mana_multiplier;
    }
    return multiplier;
}

/**
 * @returns {Number} mana regenerated per minute, see get_mana_regen_multiplier()
 */
function get_mana_regeneration(context = {}) {
    if(!magic_state.awakened) {
        return 0;
    }
    return character.getManaRegenerationTotal() * get_mana_regen_multiplier(context);
}

/**
 * @returns {Object|null} the wand or staff in the hero's hand, if any
 */
function get_held_focus_weapon() {
    const weapon = character.getEquipment?.()?.weapon;
    return weapon?.tags?.["focus weapon"] ? weapon : null;
}

/**
 * @returns {Number} the focus power of the wand or staff in hand (its focus's tier, quality and rarity); without one,
 * config.unfocused_spell_power_share of a focus of the tier of the weapon in hand (tier 1 unarmed): a hero who fights with a sword
 * still channels through the metal they trust
 */
function get_focus_power() {
    const focus_weapon = get_held_focus_weapon();
    if(focus_weapon) {
        return focus_weapon.getFocusPower();
    }
    return get_unfocused_spell_power(character.getEquipment?.()?.weapon);
}

/**
 * @param {Object} [weapon] the weapon in hand, if any
 * @returns {Number} focus power without a focus: config.unfocused_spell_power_share of config.focus_power_by_tier at the weapon's tier
 */
function get_unfocused_spell_power(weapon) {
    const tier = Math.max(1, Math.min(config.focus_power_by_tier.length, weapon?.getItemTier?.() || 1));
    return Math.round(10 * config.unfocused_spell_power_share * config.focus_power_by_tier[tier - 1]) / 10;
}

/**
 * @param {String} school skill id
 * @returns {Number} 1 + config.focus_affinity_bonus if the focus in hand favours that school (its gem, data/gems.js focus_affinities), else 1
 */
function get_focus_affinity_multiplier(school) {
    return get_held_focus_weapon()?.getFocusSchool() === school ? 1 + config.focus_affinity_bonus : 1;
}

/**
 * @param {String} school skill id
 * @returns {Number} the school skill's coefficient (×8 at max level, like weapon skills)
 */
function get_school_multiplier(school) {
    return character.getTotalSkillCoefficient({skill_id: school, scaling_type: "multiplicative"});
}

/**
 * @param {String} school
 * @returns {Number} multiplier to the duration of the school's effects (×2 at max level)
 */
function get_spell_duration_multiplier(school) {
    return get_school_multiplier(school) ** (1/3) * get_school_place_bonus(school).duration;
}

/**
 * @param {Spell} spell
 * @returns {Number} the spell's power before its own power: (magic / 10) × focus × school × the focus's affinity
 */
function get_spell_power(spell) {
    return (character.getFullStats().magic / 10) * get_focus_power() * get_school_multiplier(spell.school) * get_focus_affinity_multiplier(spell.school)
           * get_school_place_bonus(spell.school).power; //broken time (W14)
}

/**
 * @param {Spell} spell
 * @returns {Array} the damage modifiers whose conditions are met now (the weather where the hero is)
 */
function get_active_spell_modifiers(spell) {
    return (spell.damage?.modifiers || []).filter(modifier => are_conditions_met(modifier.conditions));
}

/**
 * @param {Spell} spell
 * @returns {Number} the product of its active damage modifiers
 */
function get_spell_damage_multiplier(spell) {
    return get_active_spell_modifiers(spell).reduce((product, modifier) => product * modifier.multiplier, 1);
}

/**
 * @param {Spell} spell
 * @returns {Number} damage of one hit before the target's magic resistance (and the crit and the ±20% of every hit)
 */
function get_spell_damage(spell) {
    if(!spell.damage) {
        return 0;
    }
    return get_spell_power(spell) * spell.damage.power * get_spell_damage_multiplier(spell);
}

/**
 * @param {Object} active_effects the hero's
 * @returns {Spell|null} the brand whose effect is active (M6), if any: one at a time, as their effects share the group tag "brand"
 */
function get_active_brand(active_effects = {}) {
    return Object.values(spells).find(spell => spell.brand && spell.effect && active_effects[spell.effect.id]) || null;
}

/**
 * @param {Spell} spell a brand
 * @returns {Number} mana a branded blow takes, after mana efficiency
 */
function get_brand_mana_cost(spell) {
    return Math.round(10 * spell.brand.mana_per_hit * get_school_place_bonus(spell.school).mana_cost / (character.getFullStats().mana_efficiency || 1)) / 10;
}

/**
 * @param {Spell} spell a brand
 * @returns {Number} damage of the hit a branded blow adds, before the target's magic resistance, its weaknesses and the crit
 */
function get_brand_damage(spell) {
    return get_spell_power(spell) * spell.brand.power;
}

/**
 * @param {Spell} spell
 * @returns {Boolean} if its required conditions, besides knowing it, are met
 */
function are_spell_requirements_met(spell) {
    return !spell.required || are_conditions_met(spell.required);
}

/**
 * @param {Spell} spell
 * @returns {Number} minutes the spell's effect lasts
 */
function get_spell_effect_duration(spell) {
    if(!spell.effect) {
        return 0;
    }
    return Math.round(spell.effect.duration * get_spell_duration_multiplier(spell.school));
}

/**
 * @param {Spell} spell
 * @param {Object} effect its enemy_effect or caster_effect ({stats, actions, text})
 * @returns {Number} the actions the modifier lasts in the fight: its actions × the school's duration multiplier, like effects
 */
function get_spell_combat_effect_actions(spell, effect) {
    return Math.max(1, Math.round(effect.actions * get_spell_duration_multiplier(spell.school)));
}

/**
 * @param {Spell} spell
 * @returns {Number} mana the spell costs, after mana efficiency; for a spell that drains the mana, the least it needs
 */
function get_spell_mana_cost(spell) {
    return Math.round(10 * spell.mana_cost * get_school_place_bonus(spell.school).mana_cost / (character.getFullStats().mana_efficiency || 1)) / 10;
}

/**
 * @param {Spell} spell
 * @returns {Number} mana a cast takes now: its cost, or all the mana for a spell that drains it
 */
function get_spell_mana_spent(spell) {
    const cost = get_spell_mana_cost(spell);
    return spell.drains_mana ? Math.max(cost, character.getFullStats().mana) : cost;
}

/**
 * @returns {Number} spells of the loadout that count: config.spell_slots_base, + Spellcasting, + the Mages' guild ranks
 */
function get_spell_slots() {
    let slots = config.spell_slots_base;
    if(skills["Spellcasting"] && character.getTotalSkillLevel("Spellcasting") >= config.spell_slots_spellcasting_level) {
        slots++;
    }
    const rank = character.getGuildMemberComponent().getGuildRank({guild_id: mages_guild_id});
    (guilds[mages_guild_id]?.spell_slot_ranks || []).forEach(slot_rank => {
        if(rank >= slot_rank) {
            slots++;
        }
    });
    return Math.min(slots, config.spell_slots_max);
}

/**
 * @param {Spell} spell
 * @param {Object} active_effects the hero's (main.js)
 * @returns {Boolean} if its cast condition allows the loadout to cast it now
 */
function is_cast_condition_met(spell, active_effects = {}) {
    const stats = character.getFullStats();
    switch(spell.cast_condition) {
        case cast_conditions.health_below:
            return stats.health < stats.max_health * config.heal_cast_threshold;
        case cast_conditions.effect_inactive:
            return !active_effects[spell.effect?.id];
        case cast_conditions.has_debuff:
            return has_debuff(active_effects);
        default:
            return true;
    }
}

/**
 * @param {Object} active_effects the hero's
 * @returns {Boolean} if one of them is tagged "debuff"
 */
function has_debuff(active_effects = {}) {
    return Object.values(active_effects).some(effect => effect.tags?.debuff);
}

/**
 * @param {String} spell_id
 * @returns {String|null} why the spell can't be cast now ("requirements", "cooldown", "recast", "mana"), or null
 */
function get_cast_obstacle(spell_id) {
    const spell = spells[spell_id];
    if(!magic_state.awakened) {
        return "not awakened";
    }
    if(!spell || !knows_spell(spell_id)) {
        return "unknown spell";
    }
    if(!are_spell_requirements_met(spell)) {
        return "requirements";
    }
    if((spell_cooldowns[spell_id] || 0) > 0) {
        return "cooldown";
    }
    if((magic_state.recasts[spell_id] || 0) > 0) {
        return "recast";
    }
    if(character.getFullStats().mana < get_spell_mana_cost(spell)) {
        return "mana";
    }
    return null;
}

/**
 * @param {Object} active_effects the hero's
 * @returns {Spell|null} the first spell of the loadout that is known, ready, affordable and whose condition is met
 */
function pick_combat_spell(active_effects = {}) {
    if(!magic_state.awakened) {
        return null;
    }
    const loadout = magic_state.loadout.slice(0, get_spell_slots());
    for(let i = 0; i < loadout.length; i++) {
        const spell = spells[loadout[i]];
        if(!spell?.combat || get_cast_obstacle(spell.id)) {
            continue;
        }
        if(!is_cast_condition_met(spell, active_effects)) {
            continue;
        }
        return spell;
    }
    return null;
}

function start_spell_cooldown(spell) {
    if(spell.cooldown > 0) {
        spell_cooldowns[spell.id] = spell.cooldown;
    }
}

/**
 * called after each action of the hero in combat (an attack or a spell)
 */
function tick_spell_cooldowns() {
    Object.keys(spell_cooldowns).forEach(spell_id => {
        spell_cooldowns[spell_id]--;
        if(spell_cooldowns[spell_id] <= 0) {
            delete spell_cooldowns[spell_id];
        }
    });
}

function reset_spell_cooldowns() {
    Object.keys(spell_cooldowns).forEach(spell_id => delete spell_cooldowns[spell_id]);
}

/**
 * @param {Spell} spell a utility spell just cast
 */
function start_spell_recast(spell) {
    if(spell.recast_minutes > 0) {
        magic_state.recasts[spell.id] = spell.recast_minutes;
    }
}

/**
 * @param {Number} minutes in-game minutes passed (update() in main.js)
 */
function tick_spell_recasts(minutes = 1) {
    const ended = [];
    Object.keys(magic_state.recasts).forEach(spell_id => {
        magic_state.recasts[spell_id] -= minutes;
        if(magic_state.recasts[spell_id] <= 0) {
            delete magic_state.recasts[spell_id];
            ended.push(spell_id);
        }
    });
    return ended;
}

/**
 * @returns {Boolean} if the hero wasn't awakened before
 */
function awaken() {
    if(magic_state.awakened) {
        return false;
    }
    magic_state.awakened = true;
    return true;
}

/**
 * @param {String} spell_id
 * @returns {Boolean} if it's a new spell; a new combat spell goes into a free slot of the loadout
 */
function learn_spell(spell_id) {
    if(!spells[spell_id] || knows_spell(spell_id)) {
        return false;
    }
    magic_state.known_spells.push(spell_id);
    if(spells[spell_id].combat && magic_state.loadout.length < get_spell_slots()) {
        magic_state.loadout.push(spell_id);
    }
    return true;
}

/**
 * @param {Number} slot_index
 * @param {String|null} spell_id a known combat spell, or null to empty the slot
 * @returns {Boolean} if the loadout changed
 */
function set_loadout_slot(slot_index, spell_id) {
    if(slot_index < 0 || slot_index >= get_spell_slots()) {
        return false;
    }
    if(spell_id !== null && (!spells[spell_id]?.combat || !knows_spell(spell_id))) {
        return false;
    }
    const loadout = magic_state.loadout.slice(0, get_spell_slots());
    if(spell_id === null) {
        if(slot_index >= loadout.length) {
            return false;
        }
        loadout.splice(slot_index, 1);
    } else {
        const previous_index = loadout.indexOf(spell_id);
        if(previous_index !== -1) {
            //a spell is in one slot at most: swap the two
            loadout[previous_index] = loadout[slot_index];
        }
        if(slot_index >= loadout.length) {
            loadout.push(spell_id);
        } else {
            loadout[slot_index] = spell_id;
        }
    }
    magic_state.loadout = loadout.filter(id => id);
    return true;
}

/**
 * @param {String} spell_id
 * @returns {Boolean} the new state
 */
function toggle_keep_up(spell_id) {
    if(!spells[spell_id]?.canBeKeptUp() || !knows_spell(spell_id)) {
        return false;
    }
    if(magic_state.keep_up[spell_id]) {
        delete magic_state.keep_up[spell_id];
        return false;
    } else {
        magic_state.keep_up[spell_id] = true;
        return true;
    }
}

/**
 * @param {Object} active_effects the hero's
 * @returns {Array<Spell>} spells kept up whose effect has ended and that can be cast now
 */
function get_spells_to_keep_up(active_effects = {}) {
    if(!magic_state.awakened) {
        return [];
    }
    return Object.keys(magic_state.keep_up)
        .map(spell_id => spells[spell_id])
        .filter(spell => spell?.canBeKeptUp() && !active_effects[spell.effect.id] && !get_cast_obstacle(spell.id));
}

function get_magic_save_data() {
    return {
        awakened: magic_state.awakened,
        known_spells: [...magic_state.known_spells],
        loadout: [...magic_state.loadout],
        keep_up: {...magic_state.keep_up},
        recasts: {...magic_state.recasts},
    };
}

/**
 * @param {Object} data the save's "magic" (none in older saves: not awakened; none from before M2: no recasts)
 */
function load_magic_state(data) {
    magic_state.awakened = !!data?.awakened;
    magic_state.known_spells = (data?.known_spells || []).filter(spell_id => spells[spell_id]);
    magic_state.loadout = (data?.loadout || []).filter(spell_id => spells[spell_id]?.combat && magic_state.known_spells.includes(spell_id));
    magic_state.keep_up = {};
    Object.keys(data?.keep_up || {}).forEach(spell_id => {
        if(spells[spell_id]?.canBeKeptUp() && magic_state.known_spells.includes(spell_id)) {
            magic_state.keep_up[spell_id] = true;
        }
    });
    magic_state.recasts = {};
    Object.keys(data?.recasts || {}).forEach(spell_id => {
        if(spells[spell_id] && data.recasts[spell_id] > 0) {
            magic_state.recasts[spell_id] = Math.min(data.recasts[spell_id], spells[spell_id].recast_minutes || 0);
        }
    });
    reset_spell_cooldowns();
}

export { magic_state, spell_cooldowns, mages_guild_id, set_magic_context_provider, set_school_place_bonus_provider, get_school_place_bonus, is_awakened, knows_spell, get_magic_stat_bonus,
    get_meditation_mana_regen, get_mana_regen_multiplier, get_mana_regeneration, get_focus_power, get_unfocused_spell_power, get_level_magic, get_school_multiplier,
    get_held_focus_weapon, get_focus_affinity_multiplier, get_active_brand, get_brand_mana_cost, get_brand_damage,
    get_spell_duration_multiplier, get_spell_power, get_active_spell_modifiers, get_spell_damage_multiplier, get_spell_damage,
    are_spell_requirements_met, get_spell_effect_duration, get_spell_combat_effect_actions, get_spell_mana_cost, get_spell_mana_spent, get_spell_slots, has_debuff,
    is_cast_condition_met, get_cast_obstacle, pick_combat_spell, start_spell_cooldown, tick_spell_cooldowns, reset_spell_cooldowns,
    start_spell_recast, tick_spell_recasts, awaken, learn_spell, set_loadout_slot, toggle_keep_up, get_spells_to_keep_up,
    get_magic_save_data, load_magic_state };
