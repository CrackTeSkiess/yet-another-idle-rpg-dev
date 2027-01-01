"use strict";

import { run_region_hooks } from "./data/regions/index.js";

/*
    item_templates contain some predefined equipment for easier access (instead of having to create them with proper components each time)

    equippable are unstackable, other items stack

    item quality translates into rarity, but also provides another multiplier on top of quality multiplier, starting at uncommon
            quality     rarity         color      additional_multiplier
            0-49%       trash          gray       x1
            50-99%      common         white      x1
            100-129%    uncommon       green      x1.1
            130-159%    rare           blue       x1.3
            160-199%    epic           purple     x1.6
            200-246%    legendary      orange     x2
            247-250%    mythical       ????       x2.5

            quality affects only attack/defense/max block, while additional multiplier affects all stats (except negative effects):
                normally for flat bonuses, cubic root for multipliers (with exception of attack speed on armor)

    basic idea for weapons:

        short blades (daggers/spears) are the fastest but also the weakest, +the most crit rate and crit damage
        blunt heads (blunt weapons) have highest damage, but also lower attack speed
        axe heads have a bit less damage, but a bit less attack speed penalty
        long blades (swords/spears?) have average damage and average attack speed

        long handles (spears) have higher attack multiplier and lower attack speed (so they counter the effects of the short blades), plus an additional built-in x1.5 attack multiplier
        medium handles (axes/blunt weapons) have them average
        short handles have lowest attack multiplier

        so, as a result, attack damage goes blunt > axe > spear > sword > dagger
        and attack speed goes               dagger > sword > spear > axe > blunt
        which kinda makes spears very average, but they also get bonus crit
*/

//as a note, try to not give dexterity/agility from weapons and instead use attack_points/evasion_points, this is in regards of possible skill checks;
//leaving it on armor seems fine on the other hand, as it makes much more sense for worn clothing to impact such a situation

import { round_item_price } from "./misc.js";
import { group_key_prefix, get_item_value_with_market_saturation, get_total_tier_saturation, get_loot_price_multiple} from "./market_saturation.js";
import { character } from "./data/character.js";
import { crafting_component_manager } from "./crafting_component_filling.js";
import { droplist, enemy_killcount, enemy_templates } from "./enemies.js";
import { update_bestiary_entry_tooltip } from "./display.js";
import AvailabilityComponent from "./components/availability_component.js";
import { availabilities, availability_havers } from "./data/component_references.js";
import { Rewards } from "./rewards.js";
import { get_market_demand } from "./data/market_demand.js";
import { gem_list, gem_tiers, get_gem_value, get_socket_category, get_socket_count, get_gem_bonus, add_gem_bonus, sort_gems,
         focus_affinities, focus_settings, get_focus_id } from "./data/gems.js";
import { config } from "./config.js";
import { affix_essences } from "./data/affixes.js";
import { normalize_affixes, get_affix_effects, get_affix_tier, get_affixed_name, get_affix_value_multiplier } from "./affixes.js";

availabilities["item"] = {};

const rarity_multipliers = {
    trash: 1, //low quality alone makes these so bad that no additional nerf should be needed
    common: 1,
    uncommon: 1.1,
    rare: 1.3,
    epic: 1.6,
    legendary: 2,
    mythical: 2.5
};

const item_templates = {};
const item_log = {
    items: {},

    /**
     * @param {Array} items [{item_key or item_id, count},...] - same as add_to_character_inventory()
     */
    log_items(items) {
        for(let i = 0; i < items.length; i++) {
            if(items[i].item_id) {
                this.log_item(items[i].item_id, items[i].count, items[i].quality);
            } else if(items[i].item_key) {
                let item = getItemFromKey(items[i].item_key);
                this.log_item(item.id, items[i].count, item.quality);
            } else {
                console.warn("Tried to log an item, but neither an id nor a key was included!");
            }
        }
    },

    log_item(item_id, number = 1, quality = 0) {
        if (!this.items[item_id]) {
            this.items[item_id] = {
                id: item_id,
                number: 0,
                quality_highest: 0,
                quality_lowest: Number.POSITIVE_INFINITY
            }


            if(droplist[item_id]) { //if item can possibly drop from an enemy
                Object.keys(enemy_killcount).forEach(enemy_key => {
                    if(enemy_templates[enemy_key].loot_list.filter(x => x.item_name === item_id)) {
                        //if item can drop from specific enemy - update that enemey's bestiary tooltip
                        update_bestiary_entry_tooltip(enemy_key);
                    }
                });
            }
        }

        this.items[item_id].number += number;
        this.items[item_id].quality_highest = Math.max(this.items[item_id].quality_highest, quality);
        this.items[item_id].quality_lowest = Math.min(this.items[item_id].quality_lowest, quality);
        
    },

    is_known(item_id) {
        return this.items[item_id];
    }

    //first_run() {
    //    Object.values(character.getItems()).forEach(item => {
    //        this.log_item(item.item.id, item.count, item.item.quality)
    //    });
    //}
}

function getArmorSlot(internal) {
    let equip_slot;
    if(item_templates[internal].component_type === "helmet interior") {
        equip_slot = "head";
    } else if(item_templates[internal].component_type === "chestplate interior") {
        equip_slot = "torso";
    } else if(item_templates[internal].component_type === "leg armor interior") {
        equip_slot = "legs";
    } else if(item_templates[internal].component_type === "glove interior") {
        equip_slot = "arms";
    } else if(item_templates[internal].component_type === "shoes interior") {
        equip_slot = "feet";
    } else {
        console.error(`Component type "${item_templates[internal].component_type}" doesn't correspond to any armor slot!`);
        return null;
    }
    return equip_slot;
}

/**
 * a stat multiplier of equipment at a rarity: × the cube root of the rarity multiplier; a penalty (below 1) shrinks the same way
 * but never becomes a bonus (A1 of docs/affixes.md: a Boar hide cape's agility ×0.9 used to be ×1.22 at mythical),
 * except a weapon's own attack speed, which keeps scaling as upstream wants
 * @param {Object} param0 
 * @param {Number} param0.multiplier
 * @param {Number} param0.rarity_multiplier
 * @param {Boolean} [param0.keeps_penalty_scaling]
 * @returns {Number}
 */
function scale_multiplier_by_rarity({multiplier, rarity_multiplier, keeps_penalty_scaling = false}) {
    const scaled = Math.round(100 * (multiplier * rarity_multiplier**0.33))/100;
    if(multiplier < 1 && !keeps_penalty_scaling) {
        return Math.min(1, scaled);
    }
    return scaled;
}

function getItemRarity(quality) {
    let rarity;
    if(quality < 50) rarity =  "trash";
    else if(quality <= 100) rarity = "common";
    else if(quality < 130) rarity = "uncommon";
    else if(quality < 160) rarity = "rare";
    else if(quality < 200) rarity = "epic";
    else if(quality < 246) rarity = "legendary";
    else rarity = "mythical";

    return rarity;
}

function getEquipmentValue({components, quality = 100}) {
    let value = 0;
    Object.values(components).forEach(component => {
        value += item_templates[component].value;
    });
    return round_item_price(1.25 * value * (quality/100 ) * rarity_multipliers[getItemRarity(quality)]);
}

class Item {

    #availability;

    constructor({name,
                description,
                value = 10,
                tags = {},
                market_saturation_group,
                saturates_market,
                material_type = null,
                use_quality = false,
                quality = null,
                id = null, //passed only on loading, no need to provide it when creating new item objects as it will be filled automatically in that case
                components = null,
                getName = ()=>{return this.name},
                start_conditions = {},
                })
    {
        this.name = name;
        if(this.name?.startsWith(group_key_prefix)) {
            throw new Error(`Item name of item "${this.name}" starts with a forbidden prefix!`);
        }
        this.id = id;
        this.description = description;
        this.saturates_market = saturates_market ?? true;

        this.material_type = material_type;
        
        this.use_quality = use_quality;
        this.quality = quality;
        this.components = components; //meaningless unless it's an equippable that's /meant/ to have components

        /**
         * Use .getValue() instead of this
         */
        this.value = value;
        this.tags = tags;
        this.tags["item"] = true;
        this.market_saturation_group = market_saturation_group;

        if(!this.getName) {
            this.getName = getName;
        }

        if(!this.quality && !this.use_quality && !this.tags.component && !this.components) {
            this.#availability = new AvailabilityComponent({is_unlocked: true, start_conditions});
            //only actually used for setting books as finished
            availabilities["item"][this.id] ||= this.#availability;
        }
    }

    getAvailabilityComponent() {
        return availabilities["item"][this.id]; //to keep it tied with templates rather than with specific instances
    }
    
    _getBasicAvailabilityComponent() {
        return this.#availability;
    }

    getMarketSaturationGroup() {
        return this.market_saturation_group || {group_key: this.id, group_tier: 0};
    }

    /**
     * @returns {String} the name shown to the player: getName(), with the affixes of equipment (getName() stays the id of some items)
     */
    getDisplayName() {
        return this.getName();
    }

    getInventoryKey() {
        if(!this.inventory_key) {
            this.inventory_key = this.createInventoryKey();
        }
        return this.inventory_key;
    }

    createInventoryKey() {
        const key = {};

        if(!this.components) {
            key.id = this.id;
        } else {
            key.components = {};
            Object.keys(this.components).forEach(component => {
                key.components[component] = this.components[component];
            });
        }
        if(this.quality) {
            key.quality = this.quality;
        }
        if(this.gems?.length) {
            key.gems = [...this.gems];
        }
        if(this.affixes?.length) {
            key.affixes = this.affixes.map(affix => [...affix]);
        }
        return JSON.stringify(key);
    }

    getBaseValue({quality, multiplier = 1}={}) {
        quality = quality || this.quality || 100;
        if(this.components) {
            return getEquipmentValue({components: this.components, quality});
        } else {
            return round_item_price(multiplier * this.value * ((quality)/100) * rarity_multipliers[getItemRarity(quality)]);
        }
    }

    /**
     * @param {Object} param0
     * @param {Number} [param0.quality]
     * @param {String} [param0.region] market region: applies its saturation and its demand (data/market_demand.js)
     * @param {Number} [param0.multiplier] e.g. a trader's profit margin
     * @param {Boolean} [param0.is_selling] false for a price the hero buys at (the demand moves it half as much)
     * @returns 
     */
    getValue({quality, region, multiplier, is_selling = true}) {
        quality = quality || this.quality || 100;
        if(!region) {
            return this.getBaseValue({quality, multiplier});
        }

        const demand = get_market_demand({item: this, region, is_selling});
        if(!this.saturates_market) {
            const value = this.getBaseValue({quality, multiplier});
            return demand === 1 ? value : Math.max(1, round_item_price(value * demand));
        } else {
            return this.getValueWithSaturation(region, (multiplier ?? 1) * demand);
        }
    }

    getValueWithSaturation(region, multiplier = 1) {
        const {group_key, group_tier} = this.getMarketSaturationGroup();

        return get_item_value_with_market_saturation({item: this, value: round_item_price(this.getBaseValue() * multiplier), group_key, group_tier, region});
    }

    /**
     * calculates total value for when trading multiple at once
     * @param {Object} param0
     * @param {Number} param0.additional_traded_count
     * @param {Number} param0.price_multiplier from trader profit margin
     * @returns
     */
    getValueOfMultiple({additional_traded_count = 0, count, region, price_multiplier = 1, is_selling = true, stop_multiplier_at = Infinity}) {
        //regional demand (data/market_demand.js); it moves buying prices half as much
        price_multiplier *= get_market_demand({item: this, region, is_selling});

        if(!this.saturates_market) {
            //doesn't saturate market, so it's literally just price * count
            return round_item_price(this.getBaseValue()*price_multiplier) * count;
        } else {
            const {group_key, group_tier} = this.getMarketSaturationGroup();

            const val = this.getBaseValue();
            //start_count: total existing saturation + however many is artificially added to sold (e.g. got 40 already added to selling, need to calc price of next 1)
            const multi_value = get_loot_price_multiple({
                value: round_item_price(val*price_multiplier),
                start_count: get_total_tier_saturation({region, group_key, group_tier}) + additional_traded_count,
                how_many_to_trade: count,
                region,
                is_group: group_key.startsWith(group_key_prefix),
                is_selling,
                stop_multiplier_at,
            });

            return Math.max(count, multi_value);
        }
    }

    getDescription() {
        return this.description;
    }
}

class OtherItem extends Item {
    constructor(item_data) {
        super(item_data);
        this.item_type = "OTHER";
    }
}

class Material extends OtherItem {
    constructor(item_data) {
        super(item_data);
        this.item_type = "MATERIAL";
        this.tags["material"] = true;
        this.quality = Math.round(item_data.quality) || null;

        if (item_data.base_size) {
            this.base_size = item_data.base_size;
        }
    }

    getRarity(quality){
        if(!quality) {
            if(!this.rarity) {
                this.rarity = getItemRarity(this.quality);
            }
            return this.rarity;
        } else {
            return getItemRarity(quality);
        }
    }

    getSize(quality) {
        if(!quality) {
            if(!this.size_value) {
                this.size_value = this.calculateSize(this.quality);
            }
            return this.size_value;
        } else {
            return this.calculateSize(quality);
        }
    }

    calculateSize(quality) {
        return Math.ceil((this.base_size * 10 || 0) / 10  * (quality/100 || this.quality/100 || 1) * (rarity_multipliers[this.getRarity(quality || this.quality)] || 1));
    }
}

class ItemComponent extends Item {
    constructor(item_data) {
        super(item_data);
        this.item_type = "COMPONENT";
        this.component_tier = item_data.component_tier || 1;
        this.component_stats = item_data.component_stats || {};
        this.component_bonus_skill_levels = item_data.component_bonus_skill_levels || {};
        this.tags["component"] = true;
        this.use_quality = item_data.use_quality ?? true;
        this.quality = Math.round(item_data.quality) || 100;

        this.material_id = item_data.material_id;
    }

    getRarity(quality){
        if(!quality) {
            if(!this.rarity) {
                this.rarity = getItemRarity(this.quality);
            }
            return this.rarity;
        } else {
            return getItemRarity(quality);
        }
    }

    getStats() {
        return this.component_stats;
    }

    getBonusSkillLevels() {
        return this.component_bonus_skill_levels;
    }
}

class WeaponComponent extends ItemComponent {
    constructor(item_data) {
        super(item_data);
        if(item_data.component_type !== "axe head" && item_data.component_type !== "hammer head"
        && item_data.component_type !== "short blade" && item_data.component_type !== "long blade"
        && item_data.component_type !== "short handle" && item_data.component_type !== "long handle"
        && item_data.component_type !== "medium handle" && item_data.component_type !== "focus") {
            throw new Error(`No such weapon component type as ${item_data.component_type}`);
        }
        this.component_type = item_data.component_type;
        //"short blade", "long blade", "axe blade", "hammer blade" for heads; "short handle", "medium handle", "long handle" for handles
        //"focus" is a head too (add_foci()): on a short handle it makes a wand, on a long one a staff (docs/magic.md)


        this.attack_value = item_data.attack_value || 0; //can skip this for weapon handles
        if(item_data.component_type === "short handle"){
            this.attack_multiplier = 1;
            this.market_saturation_group = {group_key: group_key_prefix+"handle", group_tier: this.component_tier-1};
        } else if(item_data.component_type === "medium handle"){
            this.attack_multiplier = 1;
            this.market_saturation_group = {group_key: group_key_prefix+"handle", group_tier: this.component_tier-1};
        } else if(item_data.component_type === "long handle"){
            this.attack_multiplier = 1.5;
            this.market_saturation_group = {group_key: group_key_prefix+"handle", group_tier: this.component_tier-1};
        } else {
            this.attack_multiplier = 1;
            this.market_saturation_group = {group_key: group_key_prefix+"weapon", group_tier: this.component_tier-1};
        }

        this.name_prefix = item_data.name_prefix; //to create a name of an item, e.g. "Sharp iron" used to create spear results in "Sharp iron spear"

        if(this.component_type === "focus") {
            //a gem in its setting (add_foci()): the power it gives to spells, its gem and the school it favours, if any
            this.focus_power = item_data.focus_power;
            this.gem_id = item_data.gem_id;
            this.focus_school = item_data.focus_school;
            this.tags["focus"] = true;
        }

        this.tags["weapon component"] = true;
        this.tags["component"] = true;
    }
}

class ShieldComponent extends ItemComponent {
    constructor(item_data) {
        super(item_data);
        if(item_data.component_type !== "shield base" && item_data.component_type !== "shield handle") {
            throw new Error(`No such shield component type as ${item_data.component_type}`);
        }
        this.component_type = item_data.component_type;

        if(item_data.component_type === "shield base") {
            this.market_saturation_group = {group_key: group_key_prefix+"shield", group_tier: this.component_tier-1};
        } else {
            this.market_saturation_group = {group_key: group_key_prefix+"handle", group_tier: this.component_tier-1};
        }
        //properties below only matter for shield type component
        this.shield_strength = item_data.shield_strength;
        this.shield_name = item_data.shield_name || item_data.name;

        this.tags["shield component"] = true;
        this.tags["component"] = true;
    }
}

class ArmorComponent extends ItemComponent {
    constructor(item_data) {
        super(item_data);
        if(item_data.component_type !== "helmet interior" && item_data.component_type !== "helmet exterior"
        && item_data.component_type !== "chestplate interior" && item_data.component_type !== "chestplate exterior"
        && item_data.component_type !== "leg armor interior" && item_data.component_type !== "leg armor exterior"
        && item_data.component_type !== "glove interior" && item_data.component_type !== "glove exterior"
        && item_data.component_type !== "shoes interior" && item_data.component_type !== "shoes exterior") {

            throw new Error(`No such armor component type as ${item_data.component_type}`);
        }
        this.component_type = item_data.component_type;
        this.defense_value = item_data.defense_value;
        //The piece word a full armor name ends in; passed by the generator, never stored.
        this.armor_piece = item_data.armor_piece;

        this.stats = item_data.stats || {};

        this.equip_slot = item_data.equip_slot;

        //only used with external elements
        this.full_armor_name = item_data.full_armor_name;

        //only used with internal elements
        this.armor_name = item_data.armor_name;

        //only used with external elements; name_prefix/name_suffix are used only if full_armor_name is not provided
        this.name_prefix = item_data.name_prefix;
        this.name_suffix = item_data.name_suffix;

        this.tags["armor component"] = true;
        this.tags["component"] = true;

        this.market_saturation_group = {group_key: group_key_prefix+"armor", group_tier: this.component_tier-1};
    }
}

class Gem extends OtherItem {
    /**
     * set into the sockets of equipment, see data/gems.js
     * @param {*} item_data also takes gem_type (key of gem_types) and gem_tier (index in gem_tiers)
     */
    constructor(item_data) {
        super(item_data);
        this.item_type = "GEM";
        this.gem_type = item_data.gem_type;
        this.gem_tier = item_data.gem_tier;
        this.tags["gem"] = true;
    }
}

class UsableItem extends Item {
    constructor(item_data) {
        super(item_data);
        this.item_type = "USABLE";
        this.effects = item_data.effects || {};
        this.recovery_chances = item_data.recovery_chances || {};
        this.heals_wounds = item_data.heals_wounds || 0; //wounds it closes when used (see regression.js)
        this.cleanses = !!item_data.cleanses; //removes the harmful effects (tagged "debuff") when used, see use_item() in main.js
        this.saturates_market = false;

        this.tags["usable"] = true;
    }
}

class Equippable extends Item {
    #affix_effects = null;

    constructor(item_data) {
        super(item_data);
        this.item_type = "EQUIPPABLE";
        this.base_bonus_skill_levels = item_data.base_bonus_skill_levels;

        this.use_quality = item_data.use_quality ?? true;
        this.quality = Math.round(Number(item_data.quality)) || 100;

        //ids of the gems set into it (see data/gems.js), sorted; only the known ones are kept
        this.gems = sort_gems(item_data.gems).filter(gem_id => item_templates[gem_id]?.tags.gem);
        //its affixes, [[family_id, roll], ...] sorted by id (src/affixes.js, data/affixes.js); only crafted equipment has some
        this.affixes = normalize_affixes(item_data.affixes);
        //what its own material makes likelier ({family_id: weight multiplier}): capes and clothing; components carry their own
        if(item_data.affix_themes) {
            this.affix_themes = item_data.affix_themes;
        }

        this.tags["equippable"] = true;
    }

    /**
     * @param {Number} [quality] another quality than its own (e.g. for a crafting preview)
     * @returns {Number} how many gems it can hold (from its rarity, see get_socket_count() in data/gems.js)
     */
    getSocketCount(quality) {
        return get_socket_count(this, quality);
    }

    /**
     * @returns {String|null} kind of socket ("weapon", "armor", "shield", "jewelry"), null if it can't hold gems
     */
    getSocketCategory() {
        return get_socket_category(this);
    }

    /**
     * @returns {Array} ids of the gems that count: those that fit into its sockets
     */
    getActiveGems() {
        return this.gems.slice(0, this.getSocketCount());
    }

    /**
     * bonuses of its gems, kept apart from getStats(): those of all worn items are summed (see Person.addAllEquipmentBonus())
     * @returns {Object} {stat: {flat, bonus}}, bonus being 0.02 for +2%
     */
    getGemStats() {
        if(!this.gem_stats) {
            const category = this.getSocketCategory();
            this.gem_stats = {};
            this.getActiveGems().forEach(gem_id => add_gem_bonus(this.gem_stats, get_gem_bonus(gem_id, category)));
        }
        return this.gem_stats;
    }

    getGemsValue() {
        return this.gems.reduce((sum, gem_id) => sum + (item_templates[gem_id]?.getBaseValue() || 0), 0);
    }

    getBaseValue(args) {
        const own = super.getBaseValue(args);
        return (this.affixes?.length ? round_item_price(own * get_affix_value_multiplier(this.affixes)) : own)
               + (this.gems?.length ? this.getGemsValue() : 0);
    }

    /**
     * what its affixes give (src/affixes.js), kept apart from getStats(): those of all worn items are summed (Person.addAllEquipmentBonus())
     * @returns {{stats: Object, skills: Object}} stats: {stat: {flat, bonus}} (bonus 0.03 for +3%), skills: {skill_id: levels}
     */
    getAffixEffects() {
        //cached in a private field, so that it isn't saved with the worn equipment
        if(!this.#affix_effects) {
            this.#affix_effects = get_affix_effects({affixes: this.affixes, tier: get_affix_tier(this),
                                                     rarity_multiplier: rarity_multipliers[this.getRarity()] || 1});
        }
        return this.#affix_effects;
    }

    getDisplayName() {
        return this.affixes?.length ? get_affixed_name(this.getName(), this.affixes) : this.getName();
    }

    /**
     * @returns {Array} the affix themes of its components ({family_id: weight multiplier}, see get_item_affix_themes() in src/affixes.js)
     */
    getAffixThemeSources() {
        if(!this.components) {
            return [];
        }
        return Object.values(this.components).map(component => item_templates[component]?.affix_themes).filter(themes => themes);
    }

    getItemTier() {
        if(this.components) {
            let tier = 1;
            Object.values(this.components).forEach(component_key => {
                if(item_templates[component_key].component_tier > tier) {
                    tier = item_templates[component_key].component_tier;
                }
            });
            return tier;
        } else if(this.component_tier) {
            return this.component_tier;
        } else { 
            return 1;
        }
    }

    getRarity(quality){
        if(!quality) {
            if(!this.rarity) {
                this.rarity = getItemRarity(this.quality);
            }
            return this.rarity;
        } else {
            return getItemRarity(quality);
        }

    }

    getStats(quality){
        if(!quality) {
            if(!this.stats) {
                this.stats = this.calculateStats(this.quality);
            }
            return this.stats;
        } else {
            return this.calculateStats(quality);
        }
    }

    calculateStats(quality){
        const stats = {};
        if(this.components) {
            //iterate over components
            const components = Object.values(this.components).map(comp => item_templates[comp]).filter(comp => comp);
            for(let i = 0; i < components.length; i++) {
                Object.keys(components[i].component_stats).forEach(stat => {
                    if(!stats[stat]) {
                        stats[stat] = {};
                    }

                    if(stat === "defense" || stat === "attack_power" || stat === "block_strength") { //skip it, it's to be added to the basic defense/attack instead
                        return;
                    }

                    if(components[i].component_stats[stat].multiplier) {
                        stats[stat].multiplier = (stats[stat].multiplier || 1) * components[i].component_stats[stat].multiplier;
                    }
                    if(components[i].component_stats[stat].flat) {
                        stats[stat].flat = (stats[stat].flat || 0) + components[i].component_stats[stat].flat;
                    }
                });
            }

            //iterate over stats and apply rarity bonus if possible
            Object.keys(stats).forEach(stat => {
                if(stats[stat].multiplier) {
                    if(!this.tags["weapon"] && stat === "attack_speed") {
                        //special treatment for atk spd when not on weapon, since this stat would be too powerful otherwise
                        if(stats[stat].multiplier > 1) {
                            //multiply value over 1 by rarity
                            stats[stat].multiplier = Math.round(100 * (1+(stats[stat].multiplier-1) * rarity_multipliers[this.getRarity(quality)]))/100;
                        } else {
                            if(rarity_multipliers[this.getRarity(quality)] >= 2) {
                                //penalty is removed
                                stats[stat].multiplier = 1;
                            } else {
                                //penalty is reduced
                                stats[stat].multiplier = Math.round(100 * (stats[stat].multiplier + (1 - stats[stat].multiplier) * rarity_multipliers[this.getRarity(quality)]/2))/100;
                                //e.g. 90% multi on eq with 1.6 rarity multi should result in 90% + (10%*1.6/2 = 8%) = 98%
                                
                                /*
                                if(stats[stat].multiplier == 1) {
                                    delete stats[stat].multiplier;
                                }*/
                            }
                        }
                    } else {
                        if(stat === "stamina_efficiency") {
                            //special treatment because this one just really should never be a buff
                            if(rarity_multipliers[this.getRarity(quality)] >= 2) {
                                //penalty is removed
                                delete stats[stat].multiplier;
                            } else {
                                //penalty is reduced
                                stats[stat].multiplier = Math.round(100 * (stats[stat].multiplier + (1 - stats[stat].multiplier) * rarity_multipliers[this.getRarity(quality)]/2))/100;
                                //e.g. 90% multi on eq with 1.6 rarity multi should result in 90% + (10%*1.6/2 = 8%) = 98%

                                if(stats[stat].multiplier == 1) {
                                    //can happen with small enough penalties
                                    delete stats[stat].multiplier;
                                }
                            }
                        } else {
                            const scaled = scale_multiplier_by_rarity({multiplier: stats[stat].multiplier, rarity_multiplier: rarity_multipliers[this.getRarity(quality)],
                                                                       keeps_penalty_scaling: this.tags["weapon"] && stat === "attack_speed"});
                            if(scaled === 1) {
                                delete stats[stat].multiplier;
                            } else {
                                stats[stat].multiplier = scaled;
                            }
                        }
                    }
                }

                if(stats[stat].flat){
                    
                    if(stats[stat].flat > 0) {
                        if(stat === "crit_rate") {
                            //special treatment for crit rate as otherwise it would be too good
                            stats[stat].flat = Math.round(100 * stats[stat].flat * rarity_multipliers[this.getRarity(quality)]**0.5)/100;
                        } else {
                            stats[stat].flat = Math.round(100 * stats[stat].flat * rarity_multipliers[this.getRarity(quality)])/100;
                        }
                    } else {
                        stats[stat].flat = Math.round(100 * stats[stat].flat)/100;
                    }
                }
            });
        } else { //no components, only needs to apply quality to already present stats
            let used_stats = this.component_stats || this.base_stats || {};
            Object.keys(used_stats).forEach(stat => {
                stats[stat] = {};

                if(!this.tags["weapon"] && stat === "attack_speed") {
                    //special treatment for atk spd on armor, since this stat is way too powerful
                    if(used_stats[stat].multiplier > 1) {
                        //multiply value over 1 by rarity
                        stats[stat].multiplier = Math.round(100 * (1+(used_stats[stat].multiplier-1) * rarity_multipliers[this.getRarity(quality)]))/100;
                    } else {
                        if(rarity_multipliers[this.getRarity(quality)] >= 2) {
                            //penalty is removed
                            stats[stat].multiplier = 1;
                        } else {
                            //penalty is reduced
                            stats[stat].multiplier = Math.round(100 * (used_stats[stat].multiplier + (1 - used_stats[stat].multiplier) * rarity_multipliers[this.getRarity(quality)]/2))/100;
                            //e.g. 90% multi on eq with 1.6 rarity multi should result in 90% + (10%*1.6/2 = 8%) = 98%
                            
                            if(stats[stat].multiplier == 1) {
                                //can happen with small enough penalties
                                delete stats[stat].multiplier;
                            }
                        }
                    }
                } else {
                    if(used_stats[stat].multiplier) {
                        const scaled = scale_multiplier_by_rarity({multiplier: used_stats[stat].multiplier, rarity_multiplier: rarity_multipliers[this.getRarity(quality)],
                                                                   keeps_penalty_scaling: this.tags["weapon"] && stat === "attack_speed"});
                        if(scaled !== 1) {
                            stats[stat].multiplier = scaled;
                        }
                    }
                }

                if(used_stats[stat].flat){
                    stats[stat].flat = 0;
                    if(used_stats[stat].flat > 0) {
                        stats[stat].flat = Math.round(100 * used_stats[stat].flat * rarity_multipliers[this.getRarity(quality)])/100;
                    } else {
                        stats[stat].flat = Math.round(100 * used_stats[stat].flat)/100;
                    }
                }
            });
        }

        return stats;
    }

    getBonusSkillLevels(quality) {
        if(!quality) {
            if(!this.bonus_skill_levels) {
                this.bonus_skill_levels = this.calculateBonusSkillLevels(this.quality);
            }
            return this.bonus_skill_levels;
        } else {
            return this.calculateBonusSkillLevels(quality);
        }
    }

    calculateBonusSkillLevels(quality) {
        let skill_bonus = {};

        if(this.components) {
            //iterate over components
            const components = Object.values(this.components).map(comp => item_templates[comp]).filter(comp => comp);
            for(let i = 0; i < components.length; i++) {
                Object.keys(components[i].component_bonus_skill_levels).forEach(skill => {
                    skill_bonus[skill] = (skill_bonus[skill] || 0) + components[i].component_bonus_skill_levels[skill];
                });
            }

            //iterate over stats and apply rarity bonus if possible
            Object.keys(skill_bonus).forEach(skill => {
                if(skill_bonus[skill]){
                    if(skill_bonus[skill] > 0) {
                        skill_bonus[skill] = Math.round(skill_bonus[skill] * rarity_multipliers[this.getRarity(quality)]);
                    } else {
                        skill_bonus[skill] = Math.round(skill_bonus[skill]);
                    }
                }
            });
        } else { //no components, only needs to apply quality to already present stats            
            const used_bonus = this.component_bonus_skill_levels || this.base_bonus_skill_levels || {};
            Object.keys(used_bonus).forEach(skill => {
                if(used_bonus[skill] > 0) {
                    skill_bonus[skill] = Math.round(used_bonus[skill] * rarity_multipliers[this.getRarity(quality)]);
                } else {
                    skill_bonus[skill] = Math.round(used_bonus[skill]);
                }
            });
        }

        return skill_bonus;
    }
}

class Artifact extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = "artifact";
        this.stats = item_data.stats;
        this.use_quality = false;

        this.tags["artifact"] = true;
        if(!this.id) {
            this.id = this.getName();
        }
    }

    getStats(){
        return this.stats;
    }
}

class Tool extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = item_data.equip_slot; //tool type is same as equip slot (axe/pickaxe/herb sickle)
        this.use_quality = false;
        this.tags["tool"] = true;
        this.tags[this.equip_slot] = true;
        if(!this.id) {
            this.id = this.getName();
        }
    }
}

class Shield extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = "off-hand";
        this.offhand_type = "shield"; //not like there's any other typ

        if(!item_templates[item_data.components.shield_base]) {
            throw new Error(`No such shield base component as: ${item_data.components.shield_base}`);
        }
        this.components.shield_base = item_data.components.shield_base; //only the name

        if(item_data.components.handle && !item_templates[item_data.components.handle]) {
            throw new Error(`No such shield handle component as: ${item_data.components.handle}`);
        }
        this.components.handle = item_data.components.handle; //only the name
        this.tags = {...this.tags, ...item_templates[this.components.handle].tags, ...item_templates[this.components.shield_base].tags};
        this.tags["shield"] = true;
        if(!this.id) {
            this.id = this.getName();
        }

        this.market_saturation_group = {group_key: group_key_prefix+"shield", group_tier: this.getItemTier()-1};
    }

    getShieldStrength(quality) {
        if(!quality) {
            if(!this.shield_strength) {
                this.shield_strength = this.calculateShieldStrength(this.quality);
            }
            return this.shield_strength;
        } else {
            return this.calculateShieldStrength(quality);
        }
    }

    calculateShieldStrength(quality) {
        return Math.round(
            10 * Math.ceil(10*item_templates[this.components.shield_base].shield_strength
            * (item_templates[this.components.handle].component_stats?.block_strength?.multiplier || 1)
            * (quality/100) * rarity_multipliers[this.getRarity(quality)]))/100;
    }

    getName() {
        return item_templates[this.components.shield_base].shield_name;
    }
}

class Armor extends Equippable {
    /*
        can have no components, effectively being an equippable internal part;

        naming convention:
        if full_armor_name in external
            then full_armor_name
        else use prefix and suffix on internal element
    */
   /**
    * Takes either {components} or {stats}, with {components} having higher priority. Lack of {components} assumes item is a wearable internal part (clothing)
    * @param {*} item_data
    */
    constructor(item_data) {
        super(item_data);

        if(item_data.components) {
            if(!item_templates[item_data.components.internal]) {
                throw new Error(`No such internal armor element as: ${item_data.components.internal}`);
            }

            this.components.internal = item_data.components.internal; //only the name
            this.components.external = item_data.components.external; //only the name

            if(item_templates[this.components.internal].component_type === "helmet interior") {
                this.equip_slot = "head";
            } else if(item_templates[this.components.internal].component_type === "chestplate interior") {
                this.equip_slot = "torso";
            } else if(item_templates[this.components.internal].component_type === "leg armor interior") {
                this.equip_slot = "legs";
            } else if(item_templates[this.components.internal].component_type === "glove interior") {
                this.equip_slot = "arms";
            } else if(item_templates[this.components.internal].component_type === "shoes interior") {
                this.equip_slot = "feet";
            } else {
                throw new Error(`Component type "${item_templates[this.components.internal].component_type}" doesn't correspond to any armor slot!`);
            }
            if(item_data.external && !item_templates[item_data.external]) {
                throw new Error(`No such external armor element as: ${item_data.components.external}`);
            }

            this.market_saturation_group = {group_key: group_key_prefix+"armor", group_tier: this.getItemTier()-1};

        } else {
            //no components, assumed to be the internal part (clothing)
            this.tags["component"] = true;
            this.tags["armor component"] = true;
            this.tags["clothing"] = true;
            this.component_stats = item_data.component_stats || {};
            this.component_bonus_skill_levels = item_data.component_bonus_skill_levels || {};
            delete this.components;

            if(!item_data.name) {
                throw new Error(`Component-less item needs to be provided a name!`);
            }
            this.name = item_data.name;
            if(!item_data.value) {
                throw new Error(`Component-less item "${this.getName()}" needs to be provided a monetary value!`);
            }

            this.component_type = item_data.component_type;
            this.value = item_data.value;
            this.component_tier = item_data.component_tier || 1;
            this.base_defense = item_data.base_defense;

            this.market_saturation_group = {group_key: group_key_prefix+"clothing", group_tier: this.getItemTier()-1};

            if(item_data.component_type === "helmet interior") {
                this.equip_slot = "head";
            } else if(item_data.component_type === "chestplate interior") {
                this.equip_slot = "torso";
            } else if(item_data.component_type === "leg armor interior") {
                this.equip_slot = "legs";
            } else if(item_data.component_type === "glove interior") {
                this.equip_slot = "arms";
            } else if(item_data.component_type === "shoes interior") {
                this.equip_slot = "feet";
            } else {
                throw new Error(`Component type "${item_data.component_type}" doesn't correspond to any armor slot!`);
            }
        }

        this.tags["armor"] = true;
        if(!this.id) {
            this.id = this.getName();
        }
    }

    getDefense(quality) {
        if(!quality) {
            if(!this.defense_value) {
                this.defense_value = this.calculateDefense(this.quality);
            }
            return this.defense_value;
        } else {
            return this.calculateDefense(quality);
        }
    }

    calculateDefense(quality) {
        if(this.components) {
            return Math.ceil(((item_templates[this.components.internal].defense_value || item_templates[this.components.internal].base_defense ||0) +
                                        (item_templates[this.components.external]?.defense_value || 0 ))
                                        * (quality/100 || this.quality/100) * rarity_multipliers[this.getRarity(quality || this.quality)]
            );
        } else {
            return Math.ceil((this.base_defense || 0)  * (quality/100 || this.quality/100) * rarity_multipliers[this.getRarity(quality || this.quality)]);
        }
    }

    getName() {
        /*
        no external => name after internal.armor_name
        external with full_armor_name => use full_armor_name
        otherwise => prefix + internal + suffix
        */

        if(!this.name) {
            if(!this.components.external) {
                this.name = item_templates[this.components.internal].armor_name;
            } else {
                if(item_templates[this.components.external].full_armor_name) {
                    this.name = item_templates[this.components.external].full_armor_name;
                } else {
                    this.name = (item_templates[this.components.external].name_prefix || '') + " " + item_templates[this.components.internal].armor_name.toLowerCase() + " " + (item_templates[this.components.external].name_suffix || '');
                }
            }
        }

        return this.name;
    }
}

class Weapon extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = "weapon";

        if(!item_templates[item_data.components.head]) {
            throw new Error(`No such weapon head as: ${item_data.components.head}`);
        }
        this.components.head = item_data.components.head; //only the name

        if(!item_templates[item_data.components.handle]) {
            throw new Error(`No such weapon handle as: ${item_data.components.handle}`);
        }
        this.components.handle = item_data.components.handle; //only the name

        if(item_templates[this.components.handle].component_type === "long handle"
        && (item_templates[this.components.head].component_type === "short blade" || item_templates[this.components.head].component_type === "long blade")) {
            //long handle + short/long blade = spear
            this.weapon_type = "spear";
        } else if(item_templates[this.components.handle].component_type === "medium handle"
        && item_templates[this.components.head].component_type === "axe head") {
            //medium handle + axe head = axe
            this.weapon_type = "axe";
        } else if(item_templates[this.components.handle].component_type === "medium handle"
        && item_templates[this.components.head].component_type === "hammer head") {
            //medium handle + hammer head = hammer
            this.weapon_type = "hammer";
        } else if(item_templates[this.components.handle].component_type === "short handle"
        && item_templates[this.components.head].component_type === "short blade") {
            //short handle + short blade = dagger
            this.weapon_type = "dagger";
        } else if(item_templates[this.components.handle].component_type === "short handle"
        && item_templates[this.components.head].component_type === "long blade") {
            //short handle + long blade = sword
            this.weapon_type = "sword";
        } else if(item_templates[this.components.handle].component_type === "short handle"
        && item_templates[this.components.head].component_type === "focus") {
            //short handle + focus = wand
            this.weapon_type = "wand";
        } else if(item_templates[this.components.handle].component_type === "long handle"
        && item_templates[this.components.head].component_type === "focus") {
            //long handle + focus = staff
            this.weapon_type = "staff";
        } else {
            throw new Error(`Combination of elements of types ${item_templates[this.components.handle].component_type} and ${item_templates[this.components.head].component_type} does not exist!`);
        }

        this.tags["weapon"] = true;
        this.tags[this.weapon_type] = true;
        if(this.weapon_type === "wand" || this.weapon_type === "staff") {
            //its blows deal magic damage (combat.js), and spells cast while holding it use its focus power (magic.js)
            this.tags["focus weapon"] = true;
        }
        if(!this.id) {
            this.id = this.getName();
        }

        this.market_saturation_group = {group_key: group_key_prefix+"weapon", group_tier: this.getItemTier()-1};
    }

    /**
     * @param {Number} [quality] another quality than its own
     * @returns {Number} the power its focus gives to spells (magic.js), scaled by quality and rarity like the attack; 0 without a focus
     */
    getFocusPower(quality) {
        const focus = item_templates[this.components.head];
        if(!focus?.tags.focus) {
            return 0;
        }
        quality = quality || this.quality;
        const power = focus.focus_power * (quality/100) * rarity_multipliers[this.getRarity(quality)]
                    * (this.weapon_type === "staff" ? config.staff_spell_power_multiplier : 1);
        return Math.round(10 * power) / 10;
    }

    /**
     * @returns {String|undefined} the school of magic its focus favours (config.focus_affinity_bonus), if any
     */
    getFocusSchool() {
        return item_templates[this.components.head]?.focus_school;
    }

    /**
     * the stats of its components, and those of its type (config.weapon_type_stats: a wand's mana efficiency, a staff's slower blows)
     */
    calculateStats(quality) {
        const stats = super.calculateStats(quality);
        const type_stats = config.weapon_type_stats[this.weapon_type] || {};
        Object.keys(type_stats).forEach(stat => {
            stats[stat] = stats[stat] || {};
            if(type_stats[stat].multiplier) {
                stats[stat].multiplier = Math.round(100 * (stats[stat].multiplier || 1) * type_stats[stat].multiplier) / 100;
            }
            if(type_stats[stat].flat) {
                stats[stat].flat = Math.round(100 * ((stats[stat].flat || 0) + type_stats[stat].flat)) / 100;
            }
        });
        return stats;
    }

    getAttack(quality){
        if(!quality) {
            if(!this.attack_power) {
                this.attack_power = this.calculateAttackPower(this.quality);
            }
            return this.attack_power;
        } else {
            return this.calculateAttackPower(quality);
        }
    }

    calculateAttackPower(quality) {
        const _attack = (item_templates[this.components.head].attack_value + item_templates[this.components.handle].attack_value
                        + (item_templates[this.components.handle].component_stats?.attack_power?.flat || 0))
                        * item_templates[this.components.head].attack_multiplier * item_templates[this.components.handle].attack_multiplier
                        * (item_templates[this.components.handle].component_stats?.attack_power?.multiplier || 1)
                        * (quality/100) * rarity_multipliers[this.getRarity(quality)]
        return Math.abs(_attack)<10?Math.ceil(10*_attack)/10:Math.ceil(_attack);
    }

    getName() {
        return `${item_templates[this.components.head].name_prefix} ${this.weapon_type === "hammer" ? "battle hammer" : this.weapon_type}`;
    }
}

class Cape extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.components = undefined;
        this.equip_slot = "cape";
        this.base_stats = item_data.base_stats;
        this.item_tier = item_data.item_tier;

        this.tags["cape"] = true;

        if(!item_data.name) {
            throw new Error(`Component-less item needs to be provided a name!`);
        }
        this.name = item_data.name;
        if(!item_data.value) {
            throw new Error(`Component-less item "${this.getName()}" needs to be provided a monetary value!`);
        }

        this.value = item_data.value;
        this.base_defense = item_data.base_defense;

        if(!this.id) {
            this.id = this.getName();
        }

        this.market_saturation_group = {group_key: group_key_prefix+"cape", group_tier: this.getItemTier()-1};
    }


    getDefense(quality) {
        if(!quality) {
            if(!this.defense_value) {
                this.defense_value = this.calculateDefense(this.quality);
            }
            return this.defense_value;
        } else {
            return this.calculateDefense(quality);
        }
    }
    calculateDefense(quality) {
        return Math.ceil((this.base_defense || 0)  * (quality/100 || this.quality/100) * rarity_multipliers[this.getRarity(quality || this.quality)]);
    }
}

class Amulet extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = "amulet";
        this.stats = item_data.stats;
        this.item_tier = item_data.item_tier;

        this.use_quality = item_data.use_quality ?? false;

        this.tags["amulet"] = true;
        if(!this.id) {
            this.id = this.getName();
        }
    }

    getStats(){
        return this.stats;
    }
}
class Ring extends Equippable {
    constructor(item_data) {
        super(item_data);
        this.equip_slot = "ring";
        this.stats = item_data.stats;
        this.item_tier = item_data.item_tier;
        
        this.use_quality = item_data.use_quality ?? false;

        this.tags["ring"] = true;
        if(!this.id) {
            this.id = this.getName();
        }
    }

    getStats(){
        return this.stats;
    }
}

//////////////////////////////
//////////////////////////////
//////////////////////////////
class BookData{
    constructor({
        required_time = 1,
        required_skills = {literacy: 0},
        literacy_xp_rate = 1,
        finish_reward = {},
        bonuses = {}, //xp/stat bonuses
        rewards = {}, //unlocks, etc
        effects = {}, //what the book changes in other systems once read, see book_effect_kinds and get_book_effect()
        stance_unlock, //{skill, level, stance}: a stance manual teaches the stance once the weapon skill reaches that level (main.js, check_book_stance_unlocks)
    }) {
        this.required_time = required_time;
        this.accumulated_time = 0;
        this.required_skills = required_skills;
        this.literacy_xp_rate = literacy_xp_rate;
        this.finish_reward = finish_reward;
        this.bonuses = bonuses;
        this.rewards = new Rewards(rewards);
        this.effects = effects;
        this.stance_unlock = stance_unlock;
    }
}

const book_stats = {};

/**
 * the effects a read book can have on other systems (BookData.effects), and how those of several books add up:
 * "multiplier" (multiplied together, 1 without any), "max" (the highest, 0 without any)
 */
const book_effect_kinds = {
    guild_xp_multiplier: "multiplier", //guild xp of contracts (main.js, get_contract_rewards)
    blessing_duration_multiplier: "multiplier", //blessings of the temple altar (main.js, grant_blessing)
    garden_growth_multiplier: "multiplier", //growth of crops (garden.js, get_growth_multiplier)
    rain_forecast_days: "max", //days of rain forecast in the weather tooltip (display.js)
};

/**
 * @param {String} effect a key of book_effect_kinds
 * @returns {Number} the effect of all the books read
 */
function get_book_effect(effect) {
    const kind = book_effect_kinds[effect];
    let result = kind === "multiplier" ? 1 : 0;
    Object.keys(book_stats).forEach(book_id => {
        const value = book_stats[book_id].effects?.[effect];
        if(value === undefined || !item_templates[book_id]?.isFinished()) {
            return;
        }
        if(kind === "multiplier") {
            result *= value;
        } else {
            result = Math.max(result, value);
        }
    });
    return result;
}

/**
 * @param {String} book_id
 * @returns {Boolean} whether the book was read to the end
 */
function is_book_read(book_id) {
    return !!item_templates[book_id]?.isFinished();
}

class Book extends Item {
    constructor(item_data) {
        super(item_data);
        this.item_type = "BOOK";
        this.name = item_data.name;

        this.tags["book"] = true;

        this.saturates_market = false; //uncraftable and limited, no point
        this.additional_description = item_data.additional_description; //for after the book is finished, non-italic
        this.flavor_description = item_data.flavor_description; //for after the book is finished, italic
    }

    /**
     *
     * @returns {Number} total time needed to read the book
     */
    getReadingTime() {
        //maybe make it go faster with literacy skill level?
        let {required_time} = book_stats[this.name];
        return required_time;
    }

    /**
     *
     * @returns {Number} remaining time needed to read the book (total time minus accumulated time)
     */
    getRemainingTime() {
        let remaining_time = Math.max(book_stats[this.name].required_time - book_stats[this.name].accumulated_time, 0);
        return remaining_time;
    }

    addProgress(time = 1) {
        book_stats[this.name].accumulated_time += time;
        if(book_stats[this.name].accumulated_time >= book_stats[this.name].required_time) {
            this.setAsFinished();
        }
    }

    setAsFinished() {
        this.getAvailabilityComponent().setStatus({is_finished: true});
        book_stats[this.name].accumulated_time = book_stats[this.name].required_time;
    }
}

/**
 * @param {Object} item_data
 * @param {Object} item_data.item_type
 * @returns {Item} item of proper type, created with item_data
 */
function getItem(item_data) {
    switch(item_data.item_type) {
        case "EQUIPPABLE":
            switch(item_data.equip_slot) {
                case "weapon":
                    return new Weapon(item_data);
                case "off-hand":
                    return new Shield(item_data);
                case "artifact":
                    return new Artifact(item_data);
                case "axe":
                case "pickaxe":
                case "sickle":
                case "shovel":
                case "fishing_pole":
                    return new Tool(item_data);
                case "cape":
                    return new Cape(item_data);
                case "amulet":
                    return new Amulet(item_data);
                case "ring":
                    return new Ring(item_data);
                default:
                    return new Armor(item_data);
            }
        case "USABLE":
            return new UsableItem(item_data);
        case "BOOK":
            return new Book(item_data);
        case "OTHER":
            return new OtherItem(item_data);
        case "COMPONENT":
            if(item_data.tags["weapon component"])
                return new WeaponComponent(item_data);
            else if(item_data.tags["armor component"])
                return new ArmorComponent(item_data);
            else if(item_data.tags["shield component"])
                return new ShieldComponent(item_data);
            else throw new Error(`Item ${item_data.name} has a wrong component type`);
        case "MATERIAL":
            return new Material(item_data);
        case "GEM":
            return new Gem(item_data);
        default:
            console.log(item_data);
            throw new Error(`Wrong item type: ${item_data.item_type}`);
    }
}

/**
 * @param {String} item_data
 * @returns {Item} item of proper type, created based on item_key
 */
function getItemFromKey(key) {
    let {id, components, quality, gems, affixes} = JSON.parse(key);
    if(id && !quality) {
        if(item_templates[id]) {
            if(gems?.length || affixes?.length) {
                return getItem({...item_templates[id], gems, affixes});
            }
            return getItem(item_templates[id]);
        } else {
            throw new Error(`Inventory item "${key}" couldn't be found!`);
        }
    } else if(components) {
        const {head, handle, shield_base, internal, external} = components;
        if(head) { //weapon
            if(!item_templates[head]){
                throw new Error(`Weapon head component "${head}" couldn't be found!`);
            } else if(!item_templates[handle]) {
                throw new Error(`Weapon handle component "${handle}" couldn't be found!`);
            } else {
                return getItem({components, quality, equip_slot: "weapon", item_type: "EQUIPPABLE", gems, affixes});
            }
        } else if(shield_base){ //shield
            if(!item_templates[shield_base]){
                throw new Error(`Shield base component "${shield_base}" couldn't be found!`);
            } else if(!item_templates[handle]) {
                throw new Error(`Shield handle component "${handle}" couldn't be found!`);
            } else {
                return getItem({components, quality, equip_slot: "off-hand", item_type: "EQUIPPABLE", gems, affixes});
            }
        } else if(internal) { //armor
            if(!item_templates[internal]){
                throw new Error(`Internal armor component "${internal}" couldn't be found!`);
            } else if(!item_templates[external]) {
                throw new Error(`External armor component "${external}" couldn't be found!`);
            } else {
                let equip_slot = getArmorSlot(internal);
                if(!equip_slot) {
                    return;
                }
                return getItem({components, quality, equip_slot, item_type: "EQUIPPABLE", gems, affixes});
            }
        } else {
            throw new Error(`Inventory key "${key}" seems to refer to non-existing item type!`);
        }
    } else if(quality) { //no comps but quality (clothing / artifact?)
        return getItem({...item_templates[id], quality, gems, affixes});
    } else {
        throw new Error(`Inventory key "${key}" is incorrect!`);
    }
}

//book stats
book_stats["ABC for kids"] = new BookData({
    required_time: 120,
    literacy_xp_rate: 1,
    bonuses: {
        xp_multipliers: {
            all: 1.2,
        }
    },
});

book_stats["Old combat manual"] = new BookData({
    required_time: 320,
    literacy_xp_rate: 1,
    bonuses: {
        xp_multipliers: {
            Combat: 1.5,
        }
    },
});

book_stats["Twist liek a snek"] = new BookData({
    required_time: 320,
    literacy_xp_rate: 1,
    bonuses: {
        xp_multipliers: {
            Evasion: 1.5,
        },
        stats: {
            agility: {multiplier: 1.1},
        }
    },
});

book_stats["Medicine for dummies"] = new BookData({
    required_time: 420,
    literacy_xp_rate: 2,
    rewards: {
        recipes: [
            {category: "alchemy", subcategory: "items", recipe_id: "Weak healing powder"},
            {category: "alchemy", subcategory: "items", recipe_id: "Healing balm"},
            {category: "alchemy", subcategory: "items", recipe_id: "Thick healing balm"},
            {category: "alchemy", subcategory: "items", recipe_id: "Oneberry juice"},
            {category: "alchemy", subcategory: "items", recipe_id: "Healing powder"},
            {category: "alchemy", subcategory: "items", recipe_id: "Potent healing powder"},
            {category: "alchemy", subcategory: "items", recipe_id: "Healing potion"},
            {category: "alchemy", subcategory: "items", recipe_id: "Potion of sapping"}, //not a medicine, but has to be somewhere
        ],
        skill_xp: {
            "Medicine": 20,
        },
    },
    bonuses: {
        xp_multipliers: {
            Medicine: 1.5,
        },
    }
});

book_stats["Butchering and you"] = new BookData({
    required_time: 240,
    literacy_xp_rate: 2,
    rewards: {
        skills: ["Butchering"],
        recipes: [
            {category: "cooking", subcategory: "items", recipe_id: "Animal fat"}
        ],
    },
});

book_stats["Ode to Whimsy, and other poems"] = new BookData({
    required_time: 120,
    literacy_xp_rate: 4,
    bonuses: {
        xp_multipliers: {
            all: 1.2,
        }
    },
});

book_stats["A Glint On The Sand"] = new BookData({
    required_time: 420,
    literacy_xp_rate: 4,
    rewards: {
        recipes: [
            {category: "alchemy", subcategory: "items", recipe_id: "Potash"},
            {category: "smelting", subcategory: "items", recipe_id: "Raw Glass"},
            {category: "crafting", subcategory: "items", recipe_id: "Glass phial"},
            {category: "crafting", subcategory: "items", recipe_id: "Glass bottle"},
        ],
        activities: [
            {location: "Village", activity: "sand"},
            {location: "Lake beach", activity: "sand"}
		]
    },
});

book_stats["Shellfish desires"] = new BookData({
    required_time: 420,
    literacy_xp_rate: 6,
    rewards: {
        recipes: [
            {category: "cooking", subcategory: "items", recipe_id: "Crab bisque"},
            {category: "cooking", subcategory: "items", recipe_id: "Clam broth"},
            {category: "cooking", subcategory: "items", recipe_id: "Turtle soup"},
            {category: "cooking", subcategory: "items", recipe_id: "Basin gumbo"},
        ],
    },
    bonuses: {
        xp_multipliers: {
            Cooking: 1.5,
        },
    }
});

book_stats["Wood for Witches"] = new BookData({
    required_time: 420,
    literacy_xp_rate: 4,
    rewards: {
        recipes: [
            {category: "alchemy", subcategory: "items", recipe_id: "Potash"},
            {category: "alchemy", subcategory: "items", recipe_id: "Sulfur"},
            {category: "smelting", subcategory: "items", recipe_id: "Alchemical Wood"},
        ],
    },
});

book_stats["Counting Mice"] = new BookData({
    required_time: 90,
    literacy_xp_rate: 1,
    bonuses: {
        xp_multipliers: {
            Sleeping: 1.25,
            Haggling: 1.05,
        },
    }
});
book_stats["Tragedy of the wise master"] = new BookData({
    required_time: 240,
    literacy_xp_rate: 5,
    bonuses: {
        stats: {
            max_health: {multiplier: 1.1},
        },
        xp_multipliers: {
            Regeneration: 1.2,
            Fortitude: 1.2,
            all: 1.1,
        },
    }
});

//books that open the newer systems (docs/gameplay.md item 18): stance manuals, guild, weather, markets, salvaging, garden, temple, guardians
//stance manuals: the weapon's stance at skill 5 instead of the milestone at 10 (combat_stances.js), sold by the town's weapon trader
[
    {book: "Manual of the riposte", skill: "Swords", stance: "riposte", stance_skill: "Riposte"},
    {book: "Manual of the long reach", skill: "Spears", stance: "long reach", stance_skill: "Long reach"},
    {book: "Manual of the cleave", skill: "Axes", stance: "cleave", stance_skill: "Cleave"},
    {book: "Manual of the shattering blow", skill: "Hammers", stance: "shattering blow", stance_skill: "Shattering blow"},
    {book: "Manual of the flurry", skill: "Daggers", stance: "flurry", stance_skill: "Flurry"},
].forEach(({book, skill, stance, stance_skill}) => {
    book_stats[book] = new BookData({
        required_time: 360,
        literacy_xp_rate: 2,
        stance_unlock: {skill, level: 5, stance},
        bonuses: {
            xp_multipliers: {
                [stance_skill]: 1.25,
            },
        },
    });
});

book_stats["Guild charter"] = new BookData({
    required_time: 120,
    literacy_xp_rate: 2,
    effects: {
        guild_xp_multiplier: 1.1,
    },
});

book_stats["Almanac of rains"] = new BookData({
    required_time: 180,
    literacy_xp_rate: 2,
    effects: {
        rain_forecast_days: 3,
    },
});

book_stats["Atlas of markets"] = new BookData({
    required_time: 300,
    literacy_xp_rate: 3,
    rewards: {
        memories: ["Market rushes"],
    },
    bonuses: {
        xp_multipliers: {
            Haggling: 1.1,
        },
    },
});

book_stats["Wayfarer's atlas"] = new BookData({
    //docs/world.md, W2: charts the secrets of the lands around the village (not the deep ones), so they're found for a share of their
    //effort, in this life and the next ones (regression_state.charted)
    required_time: 360,
    literacy_xp_rate: 3,
    rewards: {
        chart: ["Village", "Forest road", "Slums", "Caves"],
    },
    bonuses: {
        xp_multipliers: {
            Exploration: 1.1,
        },
    },
});

book_stats["Salvager's handbook"] = new BookData({
    required_time: 240,
    literacy_xp_rate: 2,
    bonuses: {
        xp_multipliers: {
            Salvaging: 1.5,
        },
    },
});

book_stats["Gardener's calendar"] = new BookData({
    required_time: 240,
    literacy_xp_rate: 2,
    rewards: {
        flags: ["has_gardeners_calendar"], //the village trader sells moonpetal and everbloom seeds (data/inventory_templates.js)
    },
    effects: {
        garden_growth_multiplier: 1.1,
    },
});

//docs/gameplay.md, 2 (Done, R1): given by the village elder (Village reputation 300) and the old craftsman (600)
book_stats["Village chronicle"] = new BookData({
    required_time: 600,
    literacy_xp_rate: 3,
    bonuses: {
        xp_multipliers: {
            Farming: 1.1,
            Herbalism: 1.1,
        },
    },
});
book_stats["Craftsman's notebook"] = new BookData({
    required_time: 600,
    literacy_xp_rate: 3,
    bonuses: {
        xp_multipliers: {
            Crafting: 1.1,
            Forging: 1.1,
        },
    },
});

book_stats["Lives of the saints"] = new BookData({
    required_time: 300,
    literacy_xp_rate: 3,
    bonuses: {
        xp_multipliers: {
            Piety: 1.5,
        },
    },
    effects: {
        blessing_duration_multiplier: 1.1,
    },
});

book_stats["Novice's grimoire"] = new BookData({
    //sold by the magus once awakened (data/dialogues.js); teaches Clarity (data/spells.js), again on every load, and the spell is kept by a regression
    required_time: 240,
    literacy_xp_rate: 3,
    bonuses: {
        xp_multipliers: {
            Spellcasting: 1.1,
        },
    },
    rewards: {
        spells: ["Clarity"],
    },
});

//grimoires of the Mages' guild library (data/inventory_templates.js, "Mages' library"), sold from a guild rank; each teaches a spell
//(again on every load, and the spell is kept by a regression) and speeds up its school
book_stats["Grimoire of renewal"] = new BookData({
    //Apprentice
    required_time: 480,
    literacy_xp_rate: 4,
    bonuses: {
        xp_multipliers: {
            Mending: 1.1,
        },
    },
    rewards: {
        spells: ["Renewal"],
    },
});
book_stats["Grimoire of storms"] = new BookData({
    //Journeyman
    required_time: 720,
    literacy_xp_rate: 5,
    bonuses: {
        xp_multipliers: {
            Elementalism: 1.1,
        },
    },
    rewards: {
        spells: ["Chain lightning"],
    },
});
book_stats["Grimoire of the hearth"] = new BookData({
    //Journeyman; magic at work (M7, docs/magic.md)
    required_time: 720,
    literacy_xp_rate: 5,
    bonuses: {
        xp_multipliers: {
            Smelting: 1.1,
        },
    },
    rewards: {
        spells: ["Forge heart"],
    },
});
book_stats["Grimoire of the aegis"] = new BookData({
    //Adept
    required_time: 960,
    literacy_xp_rate: 6,
    bonuses: {
        xp_multipliers: {
            Warding: 1.1,
        },
    },
    rewards: {
        spells: ["Aegis"],
    },
});
book_stats["Grimoire of fire"] = new BookData({
    //Magus
    required_time: 1200,
    literacy_xp_rate: 7,
    bonuses: {
        xp_multipliers: {
            Elementalism: 1.1,
        },
    },
    rewards: {
        spells: ["Firestorm"],
    },
});
book_stats["Grimoire of mending flesh"] = new BookData({
    //Magus
    required_time: 1200,
    literacy_xp_rate: 7,
    bonuses: {
        xp_multipliers: {
            Mending: 1.1,
        },
    },
    rewards: {
        spells: ["Close wound"],
    },
});

book_stats["Hunter's notes on guardians"] = new BookData({
    required_time: 360,
    literacy_xp_rate: 4,
    //the guardians' traits in the bestiary: enemies with a book_note for this book (enemies.js)
});

//docs/bestiary.md, B6: where and when the rare creatures come out, in the bestiary (enemies' book_note), even before meeting one
book_stats["Field guide to lesser beasts"] = new BookData({
    required_time: 240,
    literacy_xp_rate: 3,
    bonuses: {
        xp_multipliers: {
            "Pest killer": 1.1,
        },
    },
});
book_stats["Bestiary of the far wilds"] = new BookData({
    required_time: 480,
    literacy_xp_rate: 5,
    bonuses: {
        xp_multipliers: {
            "Giant slayer": 1.1,
        },
    },
});

//books
(()=>{
    item_templates["ABC for kids"] = new Book({
        name: "ABC for kids",
        description: "The simplest book on the market",
        value: 100,
        flavor_description: `A stands for a rat... <br>Note on the side seems to be a part of some lyrics, starting with "P is for Priceless", but you can't make out the rest of it`,
    });
    item_templates["Old combat manual"] = new Book({
        name: "Old combat manual",
        description: "Old book about combat, worn and outdated, but might still contain something useful",
        value: 200,
    });
    item_templates["Twist liek a snek"] = new Book({
        name: "Twist liek a snek",
        description: "This book has a terrible grammar, seemingly written by some uneducated bandit, but despite that it quite well details how to properly evade attacks",
        value: 200,
    });
    item_templates["Medicine for dummies"] = new Book({
        name: "Medicine for dummies",
        description: "A simple book about healing, describing how to create some basic medicines",
        value: 320,
        flavor_description: "Believe it or not, bleeding to death is a bad thing. A healing medicine can help prevent it from happening.",
    });
    item_templates["Butchering and you"] = new Book({
        name: "Butchering and you",
        description: "An introductory book to animal butchering, that goes into further detail on how to make a use of animal parts, especially hides and bones",
        value: 240,
    });
    item_templates["Ode to Whimsy, and other poems"] = new Book({
        name: "Ode to Whimsy, and other poems",
        description: "A short and wonderful book of poetry that fills one with appreciation for life",
        value: 200,
    });
    item_templates["A Glint On The Sand"] = new Book({
        name: "A Glint On The Sand",
        description: "This books recounts a tale of shipwrecked crew accidentally discovering glassmaking while cooking on a beach. More importantly, it details the processees and materials necessary to manufacture glass",
        value: 300
    });
    item_templates["Shellfish desires"] = new Book({
        name: "Shellfish desires",
        description: "A cookbook detailing various methods of cleaning and preparing crab, clam, snail, turtle, and other aquatic animals",
        value: 1620
    });
    item_templates["Wood for Witches"] = new Book({
        name: "Wood for Witches",
        description: "A dusty old tome explaining how to treat wood with alchemy to produce stronger wood",
        value: 2000
    });
    item_templates["Counting Mice"] = new Book({
        name: "Counting Mice",
        description: "A simple book on how to count using mice and other animals for refence on how to do simple addition",
        value: 120,
        flavor_description: "One mouse, two mice, three mice, four mice, five mice, six mice, seven mice, eight mice, nine mice, ten mice, eleven mine, twelve mice...",
    });
    item_templates["Tragedy of the wise master"] = new Book({
        name: "Tragedy of the wise master",
        description: "A tragic story that seems deeply ironic",
        value: 2000,
        flavor_description: "Ironic...",
        additional_description: "The story is deeply tragic yet also highly stimulating intellectually, containing a set of dichotomies "
                               +"complex enough that an entire thesis could be written about them",
    });

    [
        {book: "Manual of the riposte", weapon: "sword", text: "how to turn a parried blow into an opening"},
        {book: "Manual of the long reach", weapon: "spear", text: "how to keep two enemies at the point of a spear"},
        {book: "Manual of the cleave", weapon: "axe", text: "how to carry an axe's swing through more than one enemy"},
        {book: "Manual of the shattering blow", weapon: "hammer", text: "how to put the whole body behind a single hammer blow"},
        {book: "Manual of the flurry", weapon: "dagger", text: "how to strike with a dagger faster than an enemy can follow"},
    ].forEach(({book, weapon, text}) => {
        item_templates[book] = new Book({
            name: book,
            description: `A fighting manual of the adventurers' guild, explaining ${text}`,
            value: 400,
            additional_description: `Teaches its stance once your ${weapon} skill reaches level 5, instead of 10`,
        });
    });
    item_templates["Guild charter"] = new Book({
        name: "Guild charter",
        description: "The rules of the adventurers' guild, handed to every new member. Mostly about what happens to those who don't follow them",
        value: 50,
        additional_description: "Contracts: the board offers new ones every week, more of them and harder ones with each rank. "
                               +"Kills and gathering count from the moment a contract is taken, deliveries are taken from your bag when you hand it in. "
                               +"Guild xp opens the exam to the next rank. Artisans' commissions come one at a time, a new one a few days after the last, "
                               +"and every tenth one handed in earns a gift",
    });
    item_templates["Almanac of rains"] = new Book({
        name: "Almanac of rains",
        description: "A farmer's almanac that claims the rains come back in a cycle that never changes. Oddly, it seems to be right",
        value: 250,
        additional_description: "The weather tooltip shows the rain of the next three days",
    });
    item_templates["Atlas of markets"] = new Book({
        name: "Atlas of markets",
        description: "A merchant's atlas of what sells where, with a calendar of the weeks when one region suddenly wants a material more than anything",
        value: 1200,
        additional_description: "Trade windows show which region wants what this week, and you'll remember the coming weeks' rushes",
    });
    item_templates["Salvager's handbook"] = new Book({
        name: "Salvager's handbook",
        description: "A smith's notes on taking apart old gear without ruining the parts",
        value: 400,
    });
    item_templates["Gardener's calendar"] = new Book({
        name: "Gardener's calendar",
        description: "A calendar of sowing and harvest, with notes on the rarer flowers that only open under the full moon or never wither",
        value: 300,
        additional_description: "Crops grow 10% faster, and the village market sells moonpetal and everbloom seeds",
    });
    item_templates["Village chronicle"] = new Book({
        name: "Village chronicle",
        description: "A thick, worn book of births, harvests, floods and hard winters, kept by the village's elders for generations. The last pages are about you",
        value: 600,
        additional_description: "Farming and Herbalism xp are 10% higher",
    });
    item_templates["Craftsman's notebook"] = new Book({
        name: "Craftsman's notebook",
        description: "Grease-stained pages of measurements, mistakes and tricks, in a cramped hand, with some truly terrible drawings",
        value: 800,
        additional_description: "Crafting and Forging xp are 10% higher",
    });
    item_templates["Lives of the saints"] = new Book({
        name: "Lives of the saints",
        description: "The lives of those the temple honours, and the prayers each of them was known for",
        value: 500,
        additional_description: "Blessings of the altar last 10% longer",
    });
    item_templates["Novice's grimoire"] = new Book({
        name: "Novice's grimoire",
        description: "A thin handwritten book of exercises for those who just started to feel mana, with the margins full of notes from past students",
        value: 1000,
        additional_description: "Teaches the spell Clarity, and Spellcasting xp is 10% higher",
    });
    //grimoires of the Mages' guild library (book_stats above)
    item_templates["Grimoire of renewal"] = new Book({
        name: "Grimoire of renewal",
        description: "A neat copy of an old healer's notes, on how to keep mending a body long after the spell is spoken",
        value: 3000,
        additional_description: "Teaches the spell Renewal, and Mending xp is 10% higher",
    });
    item_templates["Grimoire of storms"] = new Book({
        name: "Grimoire of storms",
        description: "Its pages smell of rain, and the diagrams of lightning seem to flicker when you look away",
        value: 8000,
        additional_description: "Teaches the spell Chain lightning, and Elementalism xp is 10% higher",
    });
    item_templates["Grimoire of the hearth"] = new Book({
        name: "Grimoire of the hearth",
        description: "Soot-stained, and warm to the touch even on a cold night; a smith-mage wrote it for smiths",
        value: 8000,
        additional_description: "Teaches the spell Forge heart, and Smelting xp is 10% higher",
    });
    item_templates["Grimoire of the aegis"] = new Book({
        name: "Grimoire of the aegis",
        description: "A heavy book bound in iron, about shields that need no arm to hold them",
        value: 20000,
        additional_description: "Teaches the spell Aegis, and Warding xp is 10% higher",
    });
    item_templates["Grimoire of fire"] = new Book({
        name: "Grimoire of fire",
        description: "The edges of its pages are scorched, and the guild keeps it in a box of stone",
        value: 50000,
        additional_description: "Teaches the spell Firestorm, and Elementalism xp is 10% higher",
    });
    item_templates["Grimoire of mending flesh"] = new Book({
        name: "Grimoire of mending flesh",
        description: "A surgeon-mage's life's work, on closing what should take weeks to heal, and on what it costs",
        value: 50000,
        additional_description: "Teaches the spell Close wound, and Mending xp is 10% higher",
    });
    item_templates["Wayfarer's atlas"] = new Book({
        //sold in the antique store (docs/world.md, W2)
        name: "Wayfarer's atlas",
        description: "A traveller's atlas of the lands around the village, its margins full of crosses, arrows and notes in a cramped hand: \"under the hedge\", \"behind the rocks\", \"follow the smoke\"",
        value: 800,
        additional_description: "Once read, the secrets of the village, the slums, the caves and the forest road (not the deepest ones) are charted: exploring finds them for a quarter of the effort",
    });
    item_templates["Field guide to lesser beasts"] = new Book({
        //sold in the antique store (docs/bestiary.md, B6)
        name: "Field guide to lesser beasts",
        description: "A naturalist's notebook, full of sketches of the creatures around the village and the times of day and year they were seen",
        value: 600,
        additional_description: "The bestiary shows what it says of the rare creatures of classes F to D, even those you haven't met yet",
    });
    item_templates["Bestiary of the far wilds"] = new Book({
        //in the mages' library, for adepts (docs/bestiary.md, B6)
        name: "Bestiary of the far wilds",
        description: "A heavy tome bound in scaled leather, written by travellers who went further than anyone and came back to tell of it",
        value: 3000,
        additional_description: "The bestiary shows what it says of the rare creatures of classes C to S, even those you haven't met yet",
    });
    item_templates["Hunter's notes on guardians"] = new Book({
        name: "Hunter's notes on guardians",
        description: "A worn notebook passed between the guild's best hunters, about the oldest beasts of each land and how they fight",
        value: 800,
        additional_description: "The bestiary shows what the notes say about the guardians you have fought",
    });
	
})();

//miscellaneous, and useless loot:
(function(){
    item_templates["Cracked hourglass"] = new OtherItem({
        name: "Cracked hourglass",
        description: "A small hourglass that was sewn into the waistband of your pants. Its glass is cracked, yet not a single grain escapes, "
                    +"and every now and then you could swear that the sand is flowing upwards. It seems to grow heavier with each creature you slay",
        value: 1,
        saturates_market: false,
        tags: {unique: true, unsellable: true},
    });
    item_templates["Waystone shard"] = new OtherItem({
        //docs/world.md, W3: a Waystep without mana takes one (main.js, waystep())
        name: "Waystone shard",
        description: "A sliver of the same grey stone as the old waystones, cold and faintly humming. Pressed against an attuned stone, it lets you "
                    +"step to another one, and crumbles",
        value: 2000,
    });
    item_templates["Rat fang"] = new OtherItem({
        name: "Rat fang",
        description: "Fang of a huge rat, not very sharp, but can still pierce a human skin if enough force is applied",
        value: 8,
        material_type: "animal tooth",
    });
    item_templates["Wolf fang"] = new OtherItem({
        name: "Wolf fang",
        description: "Fang of a wild wolf. Somewhat sharp, still not very useful. Maybe if it had a bit better quality...",
        value: 12,
        material_type: "animal tooth",
    });
    item_templates["Boar tusk"] = new Material({
        name: "Boar tusk",
        description: "Tusk of a wild boar. Visibly worn and not very sharp",
        value: 20,
    });
    item_templates["Rat meat chunks"] = new OtherItem({
        name: "Rat meat chunks",
        description: "Eww",
        value: 8,
    });

    item_templates["Fish fillet"] = new OtherItem({
        name: "Fish fillet", 
        description: "Cuts of meat from a fish that was too big to eat whole", 
        value: 30,
    });

    item_templates["Glass phial"] = new OtherItem({
        name: "Glass phial",
        description: "Small glass phial, a perfect container for a potion",
        value: 10,
    });
    item_templates["Glass bottle"] = new OtherItem({
        name: "Glass bottle",
        description: "A glass bottle, perfect for carrying a drink around",
        value: 20,
    });
    item_templates["Camping supplies"] = new OtherItem({
        name: "Camping supplies",
        description: "Bedroll, tent, small chest, and generally just anything that could be needed to establish a camp",
        value: 2000,
    });
    item_templates["Coil of rope"] = new OtherItem({
        name: "Coil of rope",
        description: "A nice, long coil of rope, for whatever use you might find (although you have a feeling it will only be very situational)",
        value: 400,
    });
    item_templates["Mountain goat horn"] = new OtherItem({
        name: "Mountain goat horn",
        description: "A curved and sturdy horn of a mountain goat. While not very useful in itself, it makes for a nice decoration",
        value: 30,
    });
	
})();

//lootable materials
(function(){
    item_templates["Rat tail"] = new Material({
        name: "Rat tail",
        description: "Tail of a huge rat. Doesn't seem very useful, but maybe some meat could be recovered from it",
        value: 4,
    });
    item_templates["Rat pelt"] = new Material({
        name: "Rat pelt",
        description: "Pelt of a huge rat. Fur has terrible quality, but maybe leather could be used for something if you gather more?",
        value: 10,
        material_type: "pelt",
    });
	
    item_templates["High quality wolf fang"] = new Material({
        name: "High quality wolf fang",
        description: "Fang of a wild wolf. Very sharp, undamaged and surprisingly clean",
        value: 15,
        material_type: "miscellaneous",
    });
    item_templates["Wolf pelt"] = new Material({
        name: "Wolf pelt",
        description: "Pelt of a wild wolf. It's a bit damaged so it won't fetch a great price, but the leather itself could be useful",
        value: 20,
        material_type: "pelt",
    });
	
    item_templates["Boar hide"] = new Material({
        name: "Boar hide",
        description: "Thick hide of a wild boar. Too stiff for clothing, but might be useful for an armor",
        value: 30,
        material_type: "pelt",
    });
    item_templates["Boar meat"] = new Material({
        name: "Boar meat",
        description: "Fatty meat of a wild boar, all it needs is to be cooked",
        value: 20,
        material_type: "raw meat",
    });
    item_templates["High quality boar tusk"] = new Material({
        name: "High quality boar tusk",
        description: "Tusk of a wild boar. Sharp and long enough to easily kill an adult human",
        value: 25,
        material_type: "miscellaneous",
    });

    item_templates["Bear meat"] = new Material({
        name: "Bear meat",
        description: "Rich, fatty tenderloins taken from a ferocious bear",
        value: 50,
        material_type: "raw meat",
    });
		
    item_templates["Bear hide"] = new Material({
        description: "A strong hide of a wild bear, so strong that even steel struggles against it",
        value: 50,
        material_type: "pelt",
    });
    item_templates["Bear claw"] = new Material({
        description: "Large and dangerous claw of a wild bear, but it has seen better days",
        value: 50,
    });
    item_templates["Sharp bear claw"] = new Material({
        description: "Large and dangerous claw of a wild bear, sharp enough to easily cut through meat",
        value: 80,
        material_type: "miscellaneous",
    });
    //loot of the creatures of classes F and E (docs/bestiary.md, B3)
    item_templates["Shiny trinket"] = new OtherItem({
        name: "Shiny trinket",
        description: "A bent brooch, a button and a bit of a buckle, all hoarded by a crow. Worthless to it, but a trader will give a few coins",
        value: 12,
    });
    item_templates["Stolen goods"] = new OtherItem({
        name: "Stolen goods",
        description: "A bundle of whatever the bandits took from the travellers of the forest road: a spoon, a scarf, a purse with a few coins in it",
        value: 30,
    });
    item_templates["Viper venom"] = new Material({
        name: "Viper venom",
        description: "A few drops of a viper's venom in a little vial. Mixed right, it makes a remedy for the bite it came from",
        value: 15,
    });
    item_templates["Rat king's knot"] = new Material({
        //a trophy: the temple altar takes it
        name: "Rat king's knot",
        description: "The knot of tails at the heart of a rat king, dried and hard as wood. Few believe it when you show them",
        value: 80,
    });
    item_templates["Barghest fang"] = new Material({
        //a trophy: the temple altar takes it
        name: "Barghest fang",
        description: "A black fang as cold as ice, from a hound that shouldn't have been there. It's never warm, even in the hand",
        value: 120,
    });

    item_templates["Wolpertinger antler"] = new Material({
        //a trophy: the temple altar takes it (docs/bestiary.md, B4)
        name: "Wolpertinger antler",
        description: "A tiny forked antler, from a horned hare with wings. Hunters who show one are laughed at, until they show the wings too",
        value: 200,
    });
    item_templates["Kelpie mane"] = new Material({
        //a trophy: the temple altar takes it (docs/bestiary.md, B4)
        name: "Kelpie mane",
        description: "A hank of green-black hair, always damp, with river weed tangled in it. It smells of deep water, and it won't dry by the fire",
        value: 350,
    });
    item_templates["Manticore spine"] = new Material({
        //a trophy: the temple altar takes it (docs/bestiary.md, B5)
        name: "Manticore spine",
        description: "A spine as long as a forearm from a manticore's tail, still beaded with venom at the tip. Handle it by the base",
        value: 900,
    });
    //reagents of the healing potions of classes B and A (docs/bestiary.md, B5; recipes in crafting_recipes.js)
    item_templates["Troll blood"] = new Material({
        name: "Troll blood",
        description: "Thick, dark green blood from a mountain troll. A cut dabbed with it closes before your eyes",
        value: 200,
    });
    item_templates["Lindworm blood"] = new Material({
        name: "Lindworm blood",
        description: "Black, smoking blood from a lindworm, so hot that it hisses in the cold. It burns going down, and then you feel tireless",
        value: 350,
    });
    //class S (docs/bestiary.md, B6): three trophies (the temple altar takes them) and a reagent
    item_templates["Ageless antler"] = new Material({
        name: "Ageless antler",
        description: "A tine of the hart of ages, green with moss that never grows any further. Holding it, the day seems to pass a little slower",
        value: 2000,
    });
    item_templates["Hydra scale"] = new Material({
        name: "Hydra scale",
        description: "A scale as wide as a hand from the hydra's neck. It's still slick, and the edge where it was torn has started to grow back",
        value: 2600,
    });
    item_templates["Wyrm scale"] = new Material({
        name: "Wyrm scale",
        description: "A grey scale of the elder wyrm, as thick as a shield and almost as heavy. Old runes are scratched into it, by whom no one knows",
        value: 3000,
    });
    item_templates["Phoenix ash"] = new Material({
        name: "Phoenix ash",
        description: "A handful of ash from a phoenix's pyre. It stays warm for days, and the embers in it glow when you breathe on them",
        value: 500,
    });

    item_templates["Weak monster bone"] = new Material({
        name: "Weak monster bone",
        description: "Mutated and dark bone of a monster. While on the weaker side, it's still very strong and should be useful for crafting after some processing",
        value: 30,
        material_type: "bone",
    });
	
    item_templates["Goat meat"] = new Material({
        name: "Mountain goat meat",
        description: "Lean meat of a goat, it's pretty tough and needs to be cooked for a long time",
        value: 25,
        material_type: "raw meat",
    });
    item_templates["Mountain goat hide"] = new Material({
        name: "Mountain goat hide",
        description: "Thick hide of a mountain goat. Not as strong as boar hide, but this one can actually be turned into clothes after some processing",
        value: 30,
        material_type: "pelt",
    });
    item_templates["Pristine mountain goat horn"] = new Material({
        name: "Pristine mountain goat horn",
        description: "Curved and sturdy horn of a mountain goat. It's noticeably bigger than average and seems to be even sturdier",
        value: 70,
        material_type: "miscellaneous",
    });
	
    item_templates["Crab meat"] = new Material({
        name: "Crab meat",
        description: "A sandy shell filled with crab meat. It needs to be cleaned before it can be cooked",
        value: 20,
    });
    item_templates["Crab claw"] = new Material({
        name: "Crab claw",
        description: "A large claw of a crab, covered in abrasions and barnicles, but it makes a nice souvenier",
        value: 40,
    });
    item_templates["Giant crab claw"] = new Material({
        description: "A large claw of a crab in pristine condition, still sharp and strong enough to take a finger off",
        value: 100,
        material_type: "miscellaneous",
    });
	
    item_templates["Alligator meat"] = new Material({
        name: "Alligator meat",
        description: "A lean chunk of alligator meat. It's tough, with a strange but not unappealing smell",
        value: 40,
        material_type: "raw meat",
    });
    item_templates["Alligator skin"] = new Material({
        name: "Alligator skin",
        description: "Rough, scaly hide of an alligator. Deceptively strong and flexible, but uncomfortable to touch and terrible at keeping the cold at bay",
        value: 50,
        material_type: "pelt",
    });
	
    item_templates["Turtle meat"] = new Material({
        name: "Turtle meat",
        description: "A lean cut of turtle meat. It's tender and versatile, but difficult to prepare",
        value: 40,
        material_type: "raw meat",
    });
    item_templates["Turtle shell"] = new Material({
        name: "Turtle shell",
        description: "A dense, thick turtle shell. It's stronger than steel, but too bulky to work with",
        value: 30,
        material_type: "pelt",
    });
	
    item_templates["Giant snake meat"] = new Material({
        name: "Giant snake meat",
        description: "A lean cut of snake meat. It's rubbery, and looks difficult to cook",
        value: 40,
        material_type: "raw meat",
    });
    item_templates["Giant snake skin"] = new Material({
        name: "Giant snake skin",
        description: "Smooth, scaly hide of a giant snake. Very durable, but very thin and a poor insulator",
        value: 50,
        material_type: "pelt",
    });
	

    item_templates["Frog meat"] = new Material({
        name: "Frog meat",
        description: "Surprisingly tender meat from a frog",
        value: 50,
        material_type: "raw meat",
    });
    item_templates["Frog hide"] = new Material({
        name: "Frog hide", 
        description: "Slippery hide of a giant frog. If you could remove the toxins from it, the leather could be put into good use",
        value: 50,
        material_type: "pelt",
    });

    item_templates["Toxin gland"] = new Material({
        description: "Ripe with frog toxin. Handle with care",
        value: 80,
    });
    item_templates["Bufonite"] = new Material({
        description: "A pearl-like gem made from frog toxins that crystallized over the years",
        value: 200,
    });

    item_templates["Bandersnatch claw"] = new Material({
        description: "The huge claw a bandersnatch does the snatching with",
        value: 100,
    });
    item_templates["Frumious claw"] = new Material({
        description: "A vicious claw of a bandersnatch, sharpened by snatching countless prey",
        value: 250,
    });

    item_templates["Gryphon feather"] = new Material({
        description: "A steely feather of a gryphon, very light and strong",
        value: 150,
    });
    item_templates["Gryphon pinion"] = new Material({
        description: "A particularly majestic feather from a gryphon",
        value: 400,
    });
    
    item_templates["Monster beak"] = new Material({
        description: "The huge beak of a bird-like monster. Sharp and strong enough to be fashined into a weapon",
        value: 250
    });

    item_templates["Monster bone"] = new Material({
        description: "Mutated and dark bone of a monster. Strong enough to support weight regular bones would crumble under",
        value: 100,
        material_type: "bone",
    });

    //a trophy of a rare creature (docs/bestiary.md): the altar takes it, and alchemy makes the Unicorn draught of it (B5)
    item_templates["Unicorn hair"] = new Material({
        description: "A lock of silvery hair from a unicorn's mane. It never tangles, and it glows faintly in the moonlight",
        value: 150,
    });

    item_templates["Evil eye"] = new Material({
        description: "The eyeball of a moster posessing a powerful gaze weapon",
        value: 200
    });

    item_templates["Catoblepas liver"] = new Material({
        description: "The organ of a catoblepas, able to filter any poison",
        value: 100,
        effects: [{effect: "Weak antipoison", duration: 30}],
    });

    //higher tier materials (class C to S), see docs/materials.md
    item_templates["Direwolf hide"] = new Material({
        name: "Direwolf hide",
        description: "Thick, scarred hide of a direwolf. Much tougher than the pelt of its smaller kin, it would make for a good armor after some processing",
        value: 40,
        material_type: "pelt",
    });
    item_templates["Almiraj fur"] = new Material({
        name: "Almiraj fur",
        description: "Soft yellow fur of the horned hare. Light and warm, yet the skin beneath it is surprisingly resistant",
        value: 40,
        material_type: "pelt",
    });
    item_templates["Almiraj horn"] = new Material({
        name: "Almiraj horn",
        description: "A single black spiral horn of an almiraj. Said to keep away any beast, it's sought after by alchemists",
        value: 60,
        material_type: "miscellaneous",
    });
    item_templates["Crab chitin"] = new Material({
        name: "Crab chitin",
        description: "A slab of a crab's carapace, hard and surprisingly light. It needs to be cleaned and cut before it's of any use",
        value: 45,
        material_type: "bone",
    });
    item_templates["Bandersnatch hide"] = new Material({
        name: "Bandersnatch hide",
        description: "Long, sinewy hide of a bandersnatch. Stretched over its elongated limbs, it became incredibly resistant to tearing",
        value: 70,
        material_type: "pelt",
    });
    item_templates["Polished gastrolith"] = new Material({
        name: "Polished gastrolith",
        description: "A stone swallowed by a great swamp beast and polished smooth over the years in its stomach. It shimmers with a faint inner light",
        value: 300,
        material_type: "miscellaneous",
    });
    item_templates["Catoblepas hide"] = new Material({
        name: "Catoblepas hide",
        description: "Scaly hide of a catoblepas, steeped in the poisons it feeds on. Few blades can cut it and few beasts would dare to bite it",
        value: 120,
        material_type: "pelt",
    });
    item_templates["Catoblepas meat"] = new Material({
        name: "Catoblepas meat",
        description: "Dark meat of a catoblepas. Its body filters the poisons out of it, mostly. It would take a skilled cook to make it safe",
        value: 120,
        material_type: "raw meat",
    });
    item_templates["Nightmane pelt"] = new Material({
        name: "Nightmane pelt",
        description: "A pelt as black as a moonless night, with a long mane that seems to swallow light. Soft and warm, yet hardly anything can pierce it",
        value: 120,
        material_type: "pelt",
    });
    item_templates["Ancient bone"] = new Material({
        name: "Ancient bone",
        description: "Bone of a creature that died so long ago that time itself has hardened it into something closer to stone",
        value: 350,
        material_type: "bone",
    });
})();

//gatherable materials
(function(){
    item_templates["Low quality iron ore"] = new Material({
        name: "Low quality iron ore",
        description: "Iron content is rather low and there are a lot of problematic components that can't be fully removed, which will affect created materials",
        value: 3,
        material_type: "raw metal",
    });
    item_templates["Iron ore"] = new Material({
        name: "Iron ore",
        description: "It has a decent iron content and can be smelt into market-quality iron",
        value: 5,
        material_type: "raw metal",
    });
    item_templates["Atratan ore"] = new Material({
        name: "Atratan ore",
        description: "A dark-colored ore said to have minuscule magical effects, but used almost exclusively for refining all types of iron",
        value: 6,
        material_type: "raw metal",
    });
    item_templates["White iron ore"] = new Material({
        name: "White iron ore",
        description: "A dense and heavy cousin of iron, with a surprising white gleam. Extremely strong after being smelt, at the cost of very high mass.",
        value: 40,
        material_type: "raw metal",
    });
    item_templates["Black iron ore"] = new Material({
        name: "Black iron ore",
        description: "A light and strong cousing of iron, with a seemingly impossible black gleam. After being smelt, very strong and very light.",
        value: 40,
        material_type: "raw metal",
    });
    item_templates["Silver ore"] = new Material({
        name: "Silver ore", 
        description: "Peculiar for its ability to direct or disrupt magic",
        value: 10,
        material_type: "raw metal",
    });
    item_templates["Coal"] = new Material({
        name: "Coal",
        description: "A flammable material with extremely high carbon content",
        value: 7,
        material_type: "coal",
    });
    item_templates["Charcoal"] = new Material({
        name: "Charcoal",
        description: "A flammable material with extremely high carbon content, created by strongly heating wood",
        value: 5,
        material_type: "coal",
    });
	
    item_templates["Rough wood log"] = new Material({
        description: "A big log of cheap and weak wood. At least it should be very easy to work with",
        value: 10,
        material_type: "raw wood",
        getName: ()=>{
            if(character.isRat()) return "Rat wood log";
            else return "Rough wood log";
        }
    });
    item_templates["Wood log"] = new Material({
        description: "Average quality wood. It might have some reasonable uses",
        value: 20,
        material_type: "raw wood",
    });
    item_templates["Ash wood log"] = new Material({
        description: "A strong wood log, it should work great for most of your purposes",
        value: 35,
        material_type: "raw wood",
    });
    item_templates["Hickory wood log"] = new Material({
        description: "A very strong wood log, it should work great for almost anything",
        value: 50,
        material_type: "raw wood",
    });
    item_templates["Piece of willow wood"] = new Material({
        description: "Not suitable for weapons, but may have other uses",
        value: 5,
        material_type: "raw wood",
    });

    item_templates["Stone brick"] = new Material({
        description: "A very normal stone brick. Useful for any kind of construction, but available easily enough to not be worth much",
        value: 8,
        material_type: "stone brick",
    });
	
    item_templates["Belmart leaf"] = new Material({
        description: "Small, round, dark-green leaves with very good disinfectant properties",
        value: 8,
        material_type: "disinfectant herb",
    });
    item_templates["Golmoon leaf"] = new Material({
        description: "Big green-brown leaves that can be applied to wounds to speed up their healing",
        value: 8,
        material_type: "healing herb",
    });
    item_templates["Oneberry"] = new Material({
        description: "Small blue berries capable of stimulating body's natural healing",
        value: 8,
        material_type: "healing herb",
    });
    item_templates["Silver thistle"] = new Material({
        description: "Rare herb that usually grows high up in mountains, a potent healing ingredient",
        value: 20,
        material_type: "healing herb",
    });

    item_templates["Tree sap"] = new Material({
        description: "A sticky substance from within a tree",
        value: 5,
    });
	
    item_templates["Cooking herbs"] = new Material({
        name: "Parsley, sage, rosemary and thyme",
        description: "A collection of various herbs commonly used to enhance the flavour and nutrition of dishes",
        value: 10,
        material_type: "culinary herb",
    });
    item_templates["Wool"] = new Material({
        description: "A handful of wool, raw and unprocessed",
        value: 8,
        material_type: "raw fabric",
    });
    item_templates["Silica Sand"] = new Material({
        name: "Silica sand",
        description: "Sand made potent by the remains of countless generations of creatures that lived and died in the body of water it was taken from",
        value: 1
    });

    item_templates["Flax"] = new Material({
        name: "Flax",
        description: "A bundle of flax, raw and unprocessed",
        value: 14,
        material_type: "raw fabric",
    });
    item_templates["Clam"] = new Material({
        name: "Clam",
        description: "Common shellfish found in the sand and mud around the lake shore. Can't be eaten raw",
        value: 6,
    });

    item_templates["Edible mushroom"] = new Material({
        description: "Can't be eaten raw",
        value: 10,
    });
    item_templates["Toadstool"] = new Material({
        description: "Can't be eaten raw. Probably shouldn't be eaten cooked either",
        value: 5,
        effects: [
            { effect: "Serious food poisoning", duration: 180 },
            { effect: "Hallucinations", duration: 180 }
        ],
    });

    item_templates["Wild onion"] = new Material({
        name: "Wild onion",
        description: "A wild root vegetable sometimes used to add flavor to dishes. Can't be eaten raw",
        value: 20,
    });
    item_templates["Wild garlic"] = new Material({
        name: "Wild garlic",
        description: "A wild root vegetable known to possess anti-fungal properties, sometimes used to add flavor to dishes. Can't be eaten raw",
        value: 20,
        material_type: "culinary herb",
    });
    item_templates["Wild potato"] = new Material({
        name: "Wild potato",
        description: "A wild nutrient-rich stem tuber that can be used in a variety of dishes. Can't be eaten raw",
        value: 20,
    });

    item_templates["Flour"] = new Material({
        name: "Flour",
        description: "Powdered plant matter, used for making various baked goods",
        value: 8,
    });

    item_templates["Coccoon"] = new Material({
        name: "Coccoon",
        description: "A bundle of coccoons, each of them woven from fibers that could be made into a fine material",
        value: 25,
        material_type: "raw fabric",
    });

    //higher tier materials (class D to S), see docs/materials.md
    item_templates["Nettle fiber"] = new Material({
        name: "Nettle fiber",
        description: "Fibers stripped from stinging nettles. Coarse, but stronger than wool once woven",
        value: 10,
        material_type: "raw fabric",
    });
    item_templates["Bloodroot"] = new Material({
        name: "Bloodroot",
        description: "A root that bleeds red sap when cut. Healers use it to stop bleeding and to strengthen the blood",
        value: 25,
        material_type: "healing herb",
    });
    item_templates["Moonpetal"] = new Material({
        name: "Moonpetal",
        description: "A pale flower that only opens under the full moon. Its petals glow faintly and are a potent healing ingredient",
        value: 50,
        material_type: "healing herb",
    });
    item_templates["Gold ore"] = new Material({
        name: "Gold ore",
        description: "Rock veined with gold. Too soft for weapons, but valued by jewelers and enchanters alike",
        value: 25,
        material_type: "raw metal",
    });
    item_templates["Golden coccoon"] = new Material({
        name: "Golden coccoon",
        description: "A rare coccoon spun from shimmering golden thread, much stronger than that of its common kin",
        value: 120,
        material_type: "raw fabric",
    });
    item_templates["Ironwood log"] = new Material({
        name: "Ironwood log",
        description: "A log of wood so dense it sinks in water and dulls axes. It would make for handles as sturdy as metal",
        value: 120,
        material_type: "raw wood",
    });
    item_templates["Sunpetal"] = new Material({
        name: "Sunpetal",
        description: "A golden flower that only opens in the heat of summer afternoons. Its petals stay warm long after being picked",
        value: 30,
        material_type: "miscellaneous",
    });
    item_templates["Gloomcap"] = new Material({
        name: "Gloomcap",
        description: "A dark mushroom that grows in the deepest parts of the swamp. It's highly toxic, but alchemists can use it to brew potent tonics",
        value: 60,
        material_type: "miscellaneous",
    });
    item_templates["Meteoric iron ore"] = new Material({
        name: "Meteoric iron ore",
        description: "Iron that fell from the sky, scorched black on the outside and gleaming within. Stronger than any iron dug from the earth",
        value: 220,
        material_type: "raw metal",
    });
    item_templates["Ageless heartwood"] = new Material({
        name: "Ageless heartwood",
        description: "The heart of a tree older than any kingdom. Its rings are too many to count and its wood seems untouched by the passing of time",
        value: 300,
        material_type: "raw wood",
    });
    item_templates["Everbloom"] = new Material({
        name: "Everbloom",
        description: "A flower that never withers, even long after being picked. Legends claim it can mend any wound",
        value: 250,
        material_type: "healing herb",
    });

    //seeds, planted in a garden (garden.js, data/garden.js)
    item_templates["Golmoon seeds"] = new OtherItem({
        name: "Golmoon seeds",
        description: "A pouch of flat brown seeds. Planted in a garden in spring, summer or autumn, they grow into Golmoon leaves in a few days",
        value: 4,
        tags: {seed: true},
    });
    item_templates["Oneberry seeds"] = new OtherItem({
        name: "Oneberry seeds",
        description: "A pouch of tiny blue seeds. Planted in a garden in summer or autumn, they grow into Oneberry bushes in a few days",
        value: 4,
        tags: {seed: true},
    });
    item_templates["Herb seeds"] = new OtherItem({
        name: "Herb seeds",
        description: "A mix of parsley, sage, rosemary and thyme seeds. Planted in a garden from spring to autumn, they're ready in two days",
        value: 5,
        tags: {seed: true},
    });
    item_templates["Moonpetal seeds"] = new OtherItem({
        name: "Moonpetal seeds",
        description: "Pale, almost translucent seeds. Planted in a garden, they wait for a full moon to sprout",
        value: 25,
        tags: {seed: true},
    });
    item_templates["Everbloom seed"] = new OtherItem({
        name: "Everbloom seed",
        description: "A single seed, warm to the touch. Planted in a garden, it grows very slowly into a flower that never withers",
        value: 120,
        tags: {seed: true},
    });
    item_templates["Aeonite ore"] = new Material({
        name: "Aeonite ore",
        description: "A pale ore that hums softly when held. It's said to form only where time flows slowest",
        value: 550,
        material_type: "raw metal",
    });
    item_templates["Aeon silk"] = new Material({
        name: "Aeon silk",
        description: "Thread that seems to shift between colors as you watch, light as air and impossibly strong",
        value: 300,
        material_type: "raw fabric",
    });
    item_templates["Aeon crystal"] = new Material({
        name: "Aeon crystal",
        description: "A clear crystal with a grain of sand slowly falling inside, forever, as if in a tiny hourglass",
        value: 800,
        material_type: "miscellaneous",
    });
})();

//fish
(function(){
    item_templates["Ratfish"] = new Material({
        name: "Ratfish",
        description: "A small sweetwater fish, named after its unremarkable coloration and propensity to travel in large groups",
        use_quality: true,
        base_size: 5,
        value: 5,
        material_type: "small fish",
    });
    item_templates["Minnow"] = new Material({
        name: "Minnow",
        description: "One of the variety of small fish that inhabit rivers and streams",
        use_quality: true,
        base_size: 10,
        value: 10,
        material_type: "small fish",
    });
    item_templates["Mackerel shark"] = new Material({
        name: "Mackerel shark",
        description: "A shark small enough to fit in a stream. Makes up for its size with its feistiness and big mouth", //yoho!
        use_quality: true,
        base_size: 35,
        value: 85,
        material_type: "medium fish",
    });
    item_templates["Carp"] = new Material({
        name: "Carp",
        description: "It hasn't grown into any of its more powerful forms yet, so its meat is still fatty and plump",
        use_quality: true,
        base_size: 50,
        value: 150,
        material_type: "medium fish",
    });
    item_templates["Trout"] = new Material({
        name: "Trout",
        description: "A fish large enough for a full meal and common in most rivers, making it a convenient source of food. So far, this has not effected their population",
        use_quality: true,
        base_size: 60,
        value: 110,
        material_type: "medium fish",
    });
    item_templates["Salmon"] = new Material({
        name: "Salmon",
        description: "",
        use_quality: true,
        base_size: 70,
        value: 150,
        material_type: "medium fish",
    });
    item_templates["Pike"] = new Material({
        name: "Pike",
        description: "",
        use_quality: true,
        base_size: 80,
        value: 160,
        material_type: "medium fish",
    });
    item_templates["Catfish"] = new Material({
        name: "Catfish",
        description: "A large fish with whiskers. Usually found near the bottom of lakes, where it feeds on ratfish and pretty much everything else it can hunt",
        use_quality: true,
        base_size: 100,
        value: 200,
        material_type: "large fish",
    });
    item_templates["Eel"] = new Material({
        name: "Eel",
        description: "This long fish is long. And tasty",
        use_quality: true,
        base_size: 150,
        value: 300,
        material_type: "large fish",
    });
    item_templates["Stormfin"] = new Material({
        name: "Stormfin",
        description: "A silver fish with fins like ragged clouds. It only rises to the surface when rain hammers the water",
        use_quality: true,
        base_size: 70,
        value: 200,
        material_type: "medium fish",
    });
    item_templates["Coelacanth"] = new Material({
        name: "Coelacanth",
        description: "",
        use_quality: true,
        base_size: 200,
        value: 500,
        material_type: "large fish",
    });

    //swamp
    item_templates["Lamprey"] = new Material({
        name: "Lamprey",
        description: "A vampiric fish that attaches to passersby with its horrid mouth",
        use_quality: true,
        base_size: 60,
        value: 200,
        material_type: "medium fish",
    });
    item_templates["Lungfish"] = new Material({
        name: "Lungfish",
        description: "A strange fish that can walk on land",
        use_quality: true,
        base_size: 80,
        value: 300,
        material_type: "large fish",
    });
})();


function add_gear_components() {

    //weapon components:
    (function(){
        
    })();

    //shield components:
    (function(){

        item_templates["Wooden training shield base"] = new ShieldComponent({
            name: "Wooden training shield base",
            description: "A primitive but cheap form of a shield",
            value: 16,
            tags: {"ignore_skill": true},
            shield_strength: 0.5,
            shield_name: "Wooden training shield",
            component_tier: 1,
            component_type: "shield base",
            component_stats: {
                attack_speed: {
                    multiplier: 0.95,
                }
            }
        });
        
        item_templates["Cheap wooden shield base"] = new ShieldComponent({
            name: "Cheap wooden shield base",
            description: "Cheap shield component made of wood, basically just a few planks barely holding together",
            value: 16,
            shield_strength: 2,
            shield_name: "Cheap wooden shield",
            component_tier: 1,
            component_type: "shield base",
            component_stats: {
                attack_speed: {
                    multiplier: 0.95,
                }
            }
        });
    })();

    //clothing (functions both as weak armor and as an armor component) and capes:
    (function(){

        item_templates["Batrachian vest"] = new Armor({
            name: "Batrachian vest", 
            description: "Comfortable leather vest, slippery enough to make enemy blows slide off",
            value: 700,
            component_type: "chestplate interior",
            base_defense: 4,
            component_tier: 4,
            component_stats: {
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 1,
                }
            },
            component_bonus_skill_levels: {
                "Swimming": 1,
            }
        });

        item_templates["Batrachian pants"] = new Armor({
            name: "Batrachian pants", 
            description: "Slippery leather pants",
            value: 700,
            component_type: "leg armor interior",
            base_defense: 3,
            component_tier: 4,
            component_stats: {
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 1,
                }
            },
            component_bonus_skill_levels: {
                "Swimming": 1,
            }
        });

        item_templates["Batrachian hat"] = new Armor({
            name: "Batrachian hat", 
            description: "A slippery leather hat to protect your head",
            value: 700,
            component_type: "helmet interior",
            base_defense: 3,
            component_tier: 4,
            component_stats: {
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 1,
                }
            },
            component_bonus_skill_levels: {
                "Swimming": 1,
            }
        });

        item_templates["Sun hat"] = new Armor({
            name: "Sun hat", 
            description: "A wicker hat with a wide brim",
            value: 100,
            component_type: "helmet interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                heat_tolerance: {
                    flat: 2,
                }
            }
        });


        item_templates["Batrachian gloves"] = new Armor({
            name: "Batrachian gloves", 
            description: "Strong leather gloves, with membranes to help you swim",
            value: 700,
            component_type: "glove interior",
            base_defense: 2,
            component_tier: 4,
            component_stats: {
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 1,
                }
            },
            component_bonus_skill_levels: {
                "Swimming": 2,
            }
        });
        
        item_templates["Work shoes"] = new Armor({
            name: "Work shoes",
            description: "Work shoes made of a mix of leather and wool. While they provide no protection, they are very comfortable for moving around",
            value: 300,
            component_type: "shoes interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                attack_speed: {
                    multiplier: 1.02,
                },
                agility: {
                    multiplier: 1.15,
                },
                cold_tolerance: {
                    flat: 2,
                }
            }
        });

        item_templates["Batrachian shoes"] = new Armor({
            name: "Batrachian shoes", 
            description: "Strong shoes made of frog leather, that let you slide along the ground",
            value: 700,
            component_type: "shoes interior",
            base_defense: 2,
            component_tier: 4,
            component_stats: {
                attack_speed: {
                    multiplier: 1.05,
                },
                agility: {
                    multiplier: 1.2,
                },
                cold_tolerance: {
                    flat: 1,
                }
            },
            component_bonus_skill_levels: {
                "Swimming": 2,
            }
        });
        /*
        item_templates["Wool shirt"] = new Armor({
            name: "Wool shirt",
            description: "It's not thick enough to provide any physical protection, but on the plus side it's light, it's warm, and it and doesn't block your moves",
            value: 300,
            component_type: "chestplate interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                attack_speed: {
                    multiplier: 1.01,
                },
                agility: {
                    multiplier: 1.02,
                },
                cold_tolerance: {
                    flat: 3,
                }
            }
        });
        item_templates["Linen vest"] = new Armor({
            name: "Linen vest",
            description: "A thin, breezy vest that won't get in your way, however it won't keep you warm and offers no protection from attacks",
            value: 650,
            component_type: "chestplate interior",
            base_defense: 0,
            component_tier: 4,
            component_stats: {
                attack_speed: {
                    multiplier: 1.04,
                },
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 0.4,
                }
            }
        });

        item_templates["Wool pants"] = new Armor({
            name: "Wool pants",
            description: "Nice woollen pants. Slightly itchy",
            value: 100,
            component_type: "leg armor interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                cold_tolerance: {
                    flat: 3,
                }
            }
        });
        item_templates["Linen leggings"] = new Armor({
            name: "Linen leggings",
            description: "Nice linen leggings",
            value: 450,
            component_type: "leg armor interior",
            base_defense: 0,
            component_tier: 4,
            component_stats: {
                attack_speed: {
                    multiplier: 1.03,
                },
                agility: {
                    multiplier: 1.04,
                },
                cold_tolerance: {
                    flat: 0.4,
                }
            }
        });

        item_templates["Wool hat"] = new Armor({
            name: "Wool hat",
            description: "Simple woollen hat to protect your head from cold",
            value: 300,
            component_type: "helmet interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                attack_speed: {
                    multiplier: 1.01,
                },
                agility: {
                    multiplier: 1.01,
                },
                cold_tolerance: {
                    flat: 2,
                }
            }
        });
        item_templates["Linen bandanna"] = new Armor({
            name: "Linen bandanna",
            description: "Simple linen bandanna to keep hair and sweat away from your eyes",
            value: 650,
            component_type: "helmet interior",
            base_defense: 0,
            component_tier: 4,
            component_stats: {
                attack_speed: {
                    multiplier: 1.02,
                },
                agility: {
                    multiplier: 1.03,
                },
                cold_tolerance: {
                    flat: 0.4,
                }
            }
        });

        item_templates["Wool gloves"] = new Armor({
            name: "Wool gloves",
            description: "Warm and comfy, but they don't provide any protection",
            value: 300,
            component_type: "glove interior",
            base_defense: 0,
            component_tier: 2,
            component_stats: {
                cold_tolerance: {
                    flat: 3,
                }
            }
        });
        item_templates["Linen gloves"] = new Armor({
            name: "Linen gloves",
            description: "Thin and tight, they help to maintain a grip on something, but they don't provide any protection",
            value: 650,
            component_type: "glove interior",
            base_defense: 0,
            component_tier: 4,
            component_stats: {
                attack_speed: {
                    multiplier: 1.02,
                },
                dexterity: {
                    multiplier: 1.02,
                },
                cold_tolerance: {
                    flat: 0.4,
                }
            }
        });*/

        item_templates["Rat pelt cape"] = new Cape({
            affix_themes: {"of the hare": 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Rat pelt cape",
            item_tier: 1,
            description: "It's a cape... made of wolf rat pelts. Only for poor or insane",
            value: 100,
            base_stats: {
                cold_tolerance: {
                    flat: 2,
                }
            }
        });
        item_templates["Wolf pelt cape"] = new Cape({
            affix_themes: {"of the hare": 1.4, elusive: 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Wolf pelt cape",
            description: "An elegant cape made from wolf pelts. Doesn't provide much protection, but is light enough to not hinder your movements",
            value: 400,
            item_tier: 2,
            base_defense: 2,
            base_stats: {
                cold_tolerance: {
                    flat: 4,
                }
            },
        });
        item_templates["Boar hide cape"] = new Cape({
            affix_themes: {"of the oak": 1.4, "of endurance": 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Boar hide cape",
            description: "A rough cape made from boar hides. Offers a nice protection, but is heavy and stiff",
            value: 700,
            item_tier: 3,
            base_defense: 5,
            base_stats: {
                attack_speed: {
                    multiplier: 0.9,
                },
                agility: {
                    multiplier: 0.9,
                },
                cold_tolerance: {
                    flat: 5,
                }
            }
        });
        item_templates["Goat hide cape"] = new Cape({
            affix_themes: {"of the hearth": 1.5, "of endurance": 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Goat hide cape",
            description: "A rough cape made from goat hides",
            value: 700,
            item_tier: 3,
            base_defense: 3,
            base_stats: {
                attack_speed: {
                    multiplier: 0.98,
                },
                agility: {
                    multiplier: 0.95,
                },
                cold_tolerance: {
                    flat: 4,
                }
            }
        });
        item_templates["Bear hide cape"] = new Cape({
            affix_themes: {"of the hearth": 1.5, "of the ox": 1.4, "of the oak": 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Bear hide cape",
            description: "A thick, heavy, and warm furry cape, made from a bear hide",
            value: 1000,
            item_tier: 5,
            base_defense: 7,
            base_stats: {
                attack_speed: {
                    multiplier: 0.95,
                },
                agility: {
                    multiplier: 0.95,
                },
                cold_tolerance: {
                    flat: 7,
                }
            }
        });


        item_templates["Batrachian cape"] = new Cape({
            affix_themes: {elusive: 1.4, "of mending": 1.3}, //what its hide makes likelier (docs/affixes.md)
            name: "Batrachian cape", 
            description: "A slippery cape made from frogskin. Technically waterproof, but doesn't cover your entire body",
            value: 1000,
            item_tier: 4,
            base_defense: 4,
            base_stats: {
                agility: {
                    multiplier: 0.95,
                },
                cold_tolerance: {
                    flat: 4,
                }
            }
        });

        item_templates["Gryphonfeather cape"] = new Cape({
            affix_themes: {elusive: 1.4, "of sure footing": 2}, //what its hide makes likelier (docs/affixes.md)
            name: "Gryphonfeather cape", 
            description: "A dazzling cape of gryphon feathers, light and aerodynamic",
            value: 1500,
            item_tier: 6,
            base_defense: 6,
            base_stats: {
                agility: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 6,
                }
            }
        });

        item_templates["Almiraj fur cape"] = new Cape({
            affix_themes: {"of the hare": 1.5, "of the hearth": 1.5}, //what its hide makes likelier (docs/affixes.md)
            name: "Almiraj fur cape",
            description: "A soft, snow-white cape of almiraj fur. Warm, light, and it doesn't get in the way of your movements",
            value: 1200,
            item_tier: 4,
            base_defense: 5,
            base_stats: {
                agility: {
                    multiplier: 1.03,
                },
                cold_tolerance: {
                    flat: 6,
                }
            }
        });

        item_templates["Nightmane cape"] = new Cape({
            affix_themes: {"of insight": 1.5, "of the ward": 1.4}, //what its hide makes likelier (docs/affixes.md)
            name: "Nightmane cape",
            description: "A cape of dark, smoky pelt that seems to swallow the light. Wrapped in it, you are as warm as you are hard to see",
            value: 6000,
            item_tier: 7,
            base_defense: 14,
            base_stats: {
                agility: {
                    multiplier: 1.05,
                },
                evasion_points: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 10,
                }
            }
        });
    })();
}

function add_gear() {
    
    //weapons:
    (function(){
        item_templates["Cheap iron spear"] = new Weapon({
            components: {
                head: "Cheap iron short blade",
                handle: "Simple wooden long handle"
            }
        });
        item_templates["Iron spear"] = new Weapon({
            components: {
                head: "Iron short blade",
                handle: "Simple wooden long handle"
            }
        });
        item_templates["Steel spear"] = new Weapon({
            components: {
                head: "Steel short blade",
                handle: "Wooden long handle"
            }
        });
        item_templates["Black iron spear"] = new Weapon({
            components: {
                head: "Black iron short blade",
                handle: "Ash wood long handle"
            }
        });
        item_templates["White iron spear"] = new Weapon({
            components: {
                head: "White iron short blade",
                handle: "Ash wood long handle"
            }
        });
        item_templates["Black spear"] = new Weapon({
            components: {
                head: "Black short blade",
                handle: "Hickory long handle"
            }
        });
        item_templates["White spear"] = new Weapon({
            components: {
                head: "White short blade",
                handle: "Hickory long handle"
            }
        });
        
        item_templates["Cheap iron dagger"] = new Weapon({
            components: {
                head: "Cheap iron short blade",
                handle: "Simple wooden short handle",
            }
        });
        item_templates["Iron dagger"] = new Weapon({
            components: {
                head: "Iron short blade",
                handle: "Simple wooden short handle",
            }
        });
        item_templates["Steel dagger"] = new Weapon({
            components: {
                head: "Steel short blade",
                handle: "Wooden short handle",
            }
        });
        item_templates["Black iron dagger"] = new Weapon({
            components: {
                head: "Black iron short blade",
                handle: "Ash wood short handle"
            }
        });
        item_templates["White iron dagger"] = new Weapon({
            components: {
                head: "White iron short blade",
                handle: "Ash wood short handle"
            }
        });
        item_templates["Black dagger"] = new Weapon({
            components: {
                head: "Black short blade",
                handle: "Hickory short handle"
            }
        });
        item_templates["White dagger"] = new Weapon({
            components: {
                head: "White short blade",
                handle: "Hickory short handle"
            }
        });
        
        item_templates["Cheap iron sword"] = new Weapon({
            components: {
                head: "Cheap iron long blade",
                handle: "Simple wooden short handle",
            }
        });
        item_templates["Iron sword"] = new Weapon({
            components: {
                head: "Iron long blade",
                handle: "Simple wooden short handle",
            }
        });
        item_templates["Steel sword"] = new Weapon({
            components: {
                head: "Steel long blade",
                handle: "Wooden short handle",
            }
        });
        item_templates["Black iron sword"] = new Weapon({
            components: {
                head: "Black iron long blade",
                handle: "Ash wood short handle"
            }
        });
        item_templates["White iron sword"] = new Weapon({
            components: {
                head: "White iron long blade",
                handle: "Ash wood short handle"
            }
        });
        item_templates["Black sword"] = new Weapon({
            components: {
                head: "Black long blade",
                handle: "Hickory short handle"
            }
        });
        item_templates["White sword"] = new Weapon({
            components: {
                head: "White long blade",
                handle: "Hickory short handle"
            }
        });
        
        item_templates["Cheap iron axe"] = new Weapon({
            components: {
                head: "Cheap iron axe head",
                handle: "Simple wooden medium handle",
            }
        });
        item_templates["Iron axe"] = new Weapon({
            components: {
                head: "Iron axe head",
                handle: "Simple wooden medium handle",
            }
        });
        item_templates["Steel axe"] = new Weapon({
            components: {
                head: "Steel axe head",
                handle: "Wooden medium handle",
            }
        });
        item_templates["Black iron axe"] = new Weapon({
            components: {
                head: "Black iron axe head",
                handle: "Ash wood medium handle"
            }
        });
        item_templates["White iron axe"] = new Weapon({
            components: {
                head: "White iron axe head",
                handle: "Ash wood medium handle"
            }
        });
        item_templates["Black axe"] = new Weapon({
            components: {
                head: "Black axe head",
                handle: "Hickory medium handle"
            }
        });
        item_templates["White axe"] = new Weapon({
            components: {
                head: "White axe head",
                handle: "Hickory medium handle"
            }
        });
        
        item_templates["Cheap iron battle hammer"] = new Weapon({
            components: {
                head: "Cheap iron hammer head",
                handle: "Simple wooden medium handle",
            }
        });
        item_templates["Iron battle hammer"] = new Weapon({
            components: {
                head: "Iron hammer head",
                handle: "Simple wooden medium handle",
            }
        });
        item_templates["Steel battle hammer"] = new Weapon({
            components: {
                head: "Steel hammer head",
                handle: "Wooden medium handle",
            }
        });
        item_templates["Black iron battle hammer"] = new Weapon({
            components: {
                head: "Black iron hammer head",
                handle: "Ash wood medium handle"
            }
        });
        item_templates["White iron battle hammer"] = new Weapon({
            components: {
                head: "White iron hammer head",
                handle: "Ash wood medium handle"
            }
        });
        item_templates["Black battle hammer"] = new Weapon({
            components: {
                head: "Black hammer head",
                handle: "Hickory medium handle"
            }
        });
        item_templates["White battle hammer"] = new Weapon({
            components: {
                head: "White hammer head",
                handle: "Hickory medium handle"
            }
        });
    })();

    //armors:
    (function(){
        //predefined full (int+ext) armors go here
        item_templates["Wolf leather armor"] = new Armor({
            components: {
                internal: "Leather vest",
                external: "Wolf leather chestplate armor",
            }
        });
        item_templates["Wolf leather helmet"] = new Armor({
            components: {
                internal: "Leather hat",
                external: "Wolf leather helmet armor",
            }
        });
        item_templates["Wolf leather armored pants"] = new Armor({
            components: {
                internal: "Leather pants",
                external: "Wolf leather greaves",
            }
        });

        item_templates["Iron chainmail armor"] = new Armor({
            components: {
                internal: "Leather vest",
                external: "Iron chainmail vest",
            }
        });
        item_templates["Iron chainmail helmet"] = new Armor({
            components: {
                internal: "Leather hat",
                external: "Iron chainmail helmet armor",
            }
        });
        item_templates["Iron chainmail pants"] = new Armor({
            components: {
                internal: "Leather pants",
                external: "Iron chainmail greaves",
            }
        });

        item_templates["Steel chainmail armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "Steel chainmail vest",
            }
        });
        item_templates["Steel chainmail helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "Steel chainmail helmet armor",
            }
        });
        item_templates["Steel chainmail pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "Steel chainmail greaves",
            }
        });

        item_templates["Steel plate armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "Steel plate vest",
            }
        });
        item_templates["Steel plate helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "Steel plate helmet armor",
            }
        });
        item_templates["Steel plate pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "Steel plate greaves",
            }
        });

        item_templates["Black iron chainmail armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "Black iron chainmail vest",
            }
        });
        item_templates["Black iron chainmail helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "Black iron chainmail helmet armor",
            }
        });
        item_templates["Black iron chainmail pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "Black iron chainmail greaves",
            }
        });

        item_templates["White iron plate armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "White iron plate vest",
            }
        });
        item_templates["White iron plate helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "White iron plate helmet armor",
            }
        });
        item_templates["White iron plate pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "White iron plate greaves",
            }
        });

        item_templates["Black chainmail armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "Black chainmail vest",
            }
        });
        item_templates["Black chainmail helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "Black chainmail helmet armor",
            }
        });
        item_templates["Black chainmail pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "Black chainmail greaves",
            }
        });

        item_templates["White plate armor"] = new Armor({
            components: {
                internal: "Goat leather vest",
                external: "White plate vest",
            }
        });
        item_templates["White plate helmet"] = new Armor({
            components: {
                internal: "Goat leather hat",
                external: "White plate helmet armor",
            }
        });
        item_templates["White plate pants"] = new Armor({
            components: {
                internal: "Goat leather pants",
                external: "White plate greaves",
            }
        });
        
        item_templates["Alligator armor"] = new Armor({
            components: {
                internal: "Linen vest",
                external: "Alligator chestplate armor",
            }
        });
        item_templates["Alligator helmet"] = new Armor({
            components: {
                internal: "Linen bandanna",
                external: "Alligator helmet armor",
            }
        });
        item_templates["Alligator armored pants"] = new Armor({
            components: {
                internal: "Linen leggings",
                external: "Alligator greaves",
            }
        });
        
        item_templates["Turtleshell platemail armor"] = new Armor({
            components: {
                internal: "Linen vest",
                external: "Turtleshell chestplate armor",
            }
        });
        item_templates["Turtleshell platemail helmet"] = new Armor({
            components: {
                internal: "Linen bandanna",
                external: "Turtleshell helmet armor",
            }
        });
        item_templates["Turtleshell platemail pants"] = new Armor({
            components: {
                internal: "Linen leggings",
                external: "Turtleshell greaves",
            }
        });
        
    })();

    //shields:
    (function(){
        item_templates["Wooden training shield"] = new Shield({
            components: {
                shield_base: "Wooden training shield base",
                handle: "Simple wooden shield handle",
            }
        });

        item_templates["Cheap wooden shield"] = new Shield({
            components: {
                shield_base: "Cheap wooden shield base",
                handle: "Simple wooden shield handle",
            }
        });

        item_templates["Crude wooden shield"] = new Shield({
            components: {
                shield_base: "Simple wooden shield base",
                handle: "Simple wooden shield handle",
            }
        });

        item_templates["Wooden shield"] = new Shield({
            components: {
                shield_base: "Wooden shield base",
                handle: "Wooden shield handle",
            }
        });
        item_templates["Ash wood shield"] = new Shield({
            components: {
                shield_base: "Ash wood shield base",
                handle: "Ash wood shield handle",
            }
        });
        item_templates["Hickory shield"] = new Shield({
            components: {
                shield_base: "Hickory shield base",
                handle: "Hickory shield handle",
            }
        });
        item_templates["Alchemical wood shield"] = new Shield({
            components: {
                shield_base: "Alchemical wood shield base",
                handle: "Alchemical wood shield handle",
            }
        });

        item_templates["Cheap iron shield"] = new Shield({
            components: {
                shield_base: "Cheap iron shield base",
                handle: "Simple wooden shield handle",
            }
        });

        item_templates["Iron shield"] = new Shield({
            components: {
                shield_base: "Iron shield base",
                handle: "Wooden shield handle",
            }
        });

        item_templates["Steel shield"] = new Shield({
            components: {
                shield_base: "Steel shield base",
                handle: "Ash wood shield handle",
            }
        });

        item_templates["Black iron shield"] = new Shield({
            components: {
                shield_base: "Black iron shield base",
                handle: "Hickory shield handle",
            }
        });

        item_templates["White iron shield"] = new Shield({
            components: {
                shield_base: "White iron shield base",
                handle: "Hickory shield handle",
            }
        });

        item_templates["Black shield"] = new Shield({
            components: {
                shield_base: "Black shield base",
                handle: "Hickory shield handle",
            }
        });

        item_templates["White shield"] = new Shield({
            components: {
                shield_base: "White shield base",
                handle: "Hickory shield handle",
            }
        });
        
        item_templates["Turtleshell shield"] = new Shield({
            components: {
                shield_base: "Turtleshell shield base",
                handle: "Ash wood shield handle",
            }
        });        
    })();

    //trinkets:
    (function(){
        item_templates["Star shard"] = new Artifact({
            //from the "Falling star" world event (data/world_events.js)
            name: "Star shard",
            description: "A shard of the star that fell near the village, still faintly warm. Holding it makes the world feel a little slower",
            value: 300,
            stats: {
                intuition: {
                    flat: 3,
                },
                agility: {
                    flat: 2,
                },
            }
        });

        item_templates["Wolf trophy"] = new Artifact({
            name: "Wolf trophy",
            value: 100,
            stats: {
                armor_penetration: {
                    flat: 50,
                },
                crit_rate: {
                    flat: 0.02,
                },
            }
        });

        item_templates["Boar trophy"] = new Artifact({
            name: "Boar trophy",
            value: 160,
            stats: {
                attack_power: {
                    multiplier: 1.1,
                },
                crit_multiplier: {
                    flat: 0.2,
                },
            }
        });

        item_templates["Mountain goat trophy"] = new Artifact({
            name: "Mountain goat trophy",
            value: 250,
            stats: {
                attack_power: {
                    multiplier: 1.05,
                },
                defense: {
                    flat: 5,
                    multiplier: 1.05,
                },
            }
        });

        item_templates["Bear trophy"] = new Artifact({
            name: "Bear trophy",
            value: 400,
            stats: {
                attack_power: {
                    multiplier: 1.3,
                },
                attack_speed: {
                    multiplier: 0.9,
                },
            }
        });

        item_templates["Crab trophy"] = new Artifact({
            name: "Crab trophy",
            value: 650,
            stats: {
                attack_points: {
                    multiplier: 1.15,
                },
                defense: {
                    multiplier: 1.15,
                },
            }
        });

        item_templates["Frog trophy"] = new Artifact({
            name: "Frog trophy",
            value: 600,
            stats: {
                intuition: {
                    multiplier: 1.1,
                },
            },
            base_bonus_skill_levels: {
                "Poison resistance": 3
            }
        });

        item_templates["Bandersnatch trophy"] = new Artifact({
            name: "Bandersnatch trophy",
            value: 700,
            stats: {
                armor_penetration: {
                    flat: 100,
                },
                crit_rate: {
                    flat: 0.03,
                },
                attack_points: {
                    multiplier: 1.2,
                },
            }
        });

        item_templates["Gryphon trophy"] = new Artifact({
            name: "Gryphon trophy",
            value: 700,
            stats: {
                attack_points: {
                    multiplier: 1.15,
                },
                attack_power: {
                    multiplier: 1.15,
                },
            },
            base_bonus_skill_levels: {
                "Spatial awareness": 4
            }
        });

        item_templates["Little kings trophy"] = new Artifact({
            name: "Trophy of Little Kings",
            value: 700,
            stats: {
                attack_points: {
                    multiplier: 1.25,
                },
            },
            base_bonus_skill_levels: {
                "Presence sensing": 4
            }
        });

        //zone guardians' trophies (see the guardians in enemies.js and their zones in data/locations.js): unique, between the pendants and
        //the best gear of their class; not hunting trophies, so the altar doesn't take them
        //relics of the Undercroft (docs/world.md, W4, dungeon_relics in data/dungeon.js): found the first time in a life the hero clears floor 25, 50, 75 or 100
        item_templates["Undercroft lantern"] = new Artifact({
            name: "Undercroft lantern",
            description: "A delver's lantern of brass, lit by someone who went down long before you. It has never gone out, and its light reaches a little further than it should",
            value: 800,
            tags: {unique: true, unsellable: true},
            stats: {
                attack_points: {
                    multiplier: 1.05,
                },
                evasion_points: {
                    multiplier: 1.05,
                },
            }
        });
        item_templates["Crypt-iron signet"] = new Artifact({
            name: "Crypt-iron signet",
            description: "A heavy ring of black iron, with the seal of a town that stood here before this one. Wearing it, you feel the weight of all who wore it before",
            value: 2500,
            tags: {unique: true, unsellable: true},
            stats: {
                defense: {
                    multiplier: 1.08,
                },
                max_health: {
                    multiplier: 1.05,
                },
            }
        });
        item_templates["Abyssal pearl"] = new Artifact({
            name: "Abyssal pearl",
            description: "A pearl as black as the water of the drowned vault, as large as an eye. Something moves inside it when you look away",
            value: 6000,
            tags: {unique: true, unsellable: true},
            stats: {
                magic_resistance: {
                    multiplier: 1.1,
                },
                intuition: {
                    multiplier: 1.08,
                },
            }
        });
        item_templates["Crown of echoes"] = new Artifact({
            name: "Crown of echoes",
            description: "A circlet of grey light that weighs nothing at all. When you put it on, you hear, very far away, every voice that ever echoed in the Undercroft",
            value: 15000,
            tags: {unique: true, unsellable: true},
            stats: {
                strength: {
                    multiplier: 1.08,
                },
                agility: {
                    multiplier: 1.08,
                },
                dexterity: {
                    multiplier: 1.08,
                },
            }
        });

        //docs/gameplay.md, 2 (Done, R1): the prize of the chief's trial (Swamp reputation 1000)
        item_templates["Champion's torc"] = new Artifact({
            name: "Champion's torc",
            description: "A torc of twisted bronze and alligator teeth, worn by the tribe's champions. The tribe gave it to you, an outsider, in front of everyone",
            value: 3000,
            tags: {unique: true, unsellable: true},
            stats: {
                max_health: {
                    multiplier: 1.1,
                },
                strength: {
                    multiplier: 1.1,
                },
            }
        });

        item_templates["Horned elder's horn"] = new Artifact({
            name: "Horned elder's horn",
            description: "The spiralling horn of the oldest almiraj of the meadow. Holding it, you feel the urge to run",
            value: 1500,
            tags: {unique: true, unsellable: true},
            stats: {
                agility: {
                    multiplier: 1.15,
                },
                attack_speed: {
                    multiplier: 1.1,
                },
            }
        });

        item_templates["Matriarch's tooth"] = new Artifact({
            name: "Matriarch's tooth",
            description: "A hooked tooth from the lake matriarch's jaw, still sharp enough to draw blood at a touch",
            value: 3000,
            tags: {unique: true, unsellable: true},
            stats: {
                attack_power: {
                    multiplier: 1.15,
                },
                crit_rate: {
                    flat: 0.04,
                },
                armor_penetration: {
                    flat: 150,
                },
            }
        });

        item_templates["Colossus shell"] = new Artifact({
            name: "Colossus shell",
            description: "A plate of star metal from the colossus's shell. Nothing you own has ever been this hard",
            value: 6000,
            tags: {unique: true, unsellable: true},
            stats: {
                defense: {
                    multiplier: 1.25,
                },
                block_strength: {
                    multiplier: 1.15,
                },
                max_health: {
                    multiplier: 1.1,
                },
            }
        });

        item_templates["First thread"] = new Artifact({
            name: "First thread",
            description: "A single thread of the first web ever spun. It doesn't age, doesn't break, and the moments around it seem to last a little longer",
            value: 15000,
            tags: {unique: true, unsellable: true},
            stats: {
                attack_power: {
                    multiplier: 1.2,
                },
                attack_speed: {
                    multiplier: 1.15,
                },
                agility: {
                    multiplier: 1.15,
                },
                defense: {
                    multiplier: 1.15,
                },
            }
        });

        item_templates["Simple dream catcher"] = new Artifact({
            name: "Simple dream catcher",
            description: "Sinew netting stretched over a willow hoop. You don't know how it works or what it does, but it makes you feel safer. It's design came to you in a dream",
            value: 10,
            stats: {},
            base_bonus_skill_levels: {
                "Sleeping": 2,
                "Strength of mind": 2
            }
        });

        //hunting trophies: the temple altar takes one as an offering for a greater blessing (condition items_by_tag)
        ["Wolf trophy", "Boar trophy", "Mountain goat trophy", "Bear trophy", "Crab trophy", "Frog trophy", "Bandersnatch trophy",
         "Gryphon trophy", "Little kings trophy", "Unicorn hair", "Rat king's knot", "Barghest fang",
         "Wolpertinger antler", "Kelpie mane", "Manticore spine", "Ageless antler", "Hydra scale", "Wyrm scale"].forEach(item_id => {
            item_templates[item_id].tags["trophy"] = true;
        });
    })();

    //amulets:
    (function () {
        item_templates["Silver pendant"] = new Amulet({
            value: 180,
            item_tier: 2,
            use_quality: true,
            description: "A disc of silver on a chain, engraved with a circle like the one in the Mages' guild. It turns spells aside",
            stats: {
                magic_resistance: {
                    flat: 6,
                },
            },
        });
        item_templates["Wool scarf"] = new Amulet({
            value: 100,
            item_tier: 2,
            use_quality: true,
            stats: {
                cold_tolerance: {
                    flat: 5,
                }
            }
        });
        item_templates["Silk scarf"] = new Amulet({
            value: 1000,
            item_tier: 5,
            use_quality: true,
            description: "A long, heroically billowing scarf",
            stats: {
                crit_rate: {
                    flat: 0.01,
                },
                attack_points: {
                    multiplier: 1.1,
                },
                cold_tolerance: {
                    flat: 2,
                }
            }
        });
        item_templates["Golden silk scarf"] = new Amulet({
            value: 2500,
            item_tier: 6,
            use_quality: true,
            description: "A long scarf of golden silk, shimmering with every gust of wind",
            stats: {
                crit_rate: {
                    flat: 0.02,
                },
                attack_points: {
                    multiplier: 1.12,
                },
                cold_tolerance: {
                    flat: 3,
                }
            }
        });
        item_templates["Aeon silk scarf"] = new Amulet({
            value: 6000,
            item_tier: 7,
            use_quality: true,
            description: "A scarf woven from threads that never fray. It moves a heartbeat before the wind does",
            stats: {
                crit_rate: {
                    flat: 0.03,
                },
                attack_points: {
                    multiplier: 1.15,
                },
                evasion_points: {
                    multiplier: 1.05,
                },
                cold_tolerance: {
                    flat: 4,
                }
            }
        });
        item_templates["Almiraj horn charm"] = new Amulet({
            value: 600,
            item_tier: 4,
            use_quality: true,
            description: "A spiral horn of an almiraj on a cord. Said to warn its wearer of danger, and to bring luck to the quick",
            stats: {
                intuition: {
                    flat: 3,
                },
                evasion_points: {
                    multiplier: 1.05,
                },
            }
        });
        item_templates["Gastrolith pendant"] = new Amulet({
            value: 1200,
            item_tier: 6,
            description: "A stone polished smooth in the stomach of a great reptile, set in gold. It feels heavy and reassuring",
            stats: {
                defense: {
                    multiplier: 1.15,
                },
                max_health: {
                    multiplier: 1.08,
                },
            }
        });
        item_templates["Aeon pendant"] = new Amulet({
            value: 3000,
            item_tier: 7,
            description: "A crystal set in gold, in which time seems to flow a little slower",
            stats: {
                attack_power: {
                    multiplier: 1.1,
                },
                defense: {
                    multiplier: 1.1,
                },
                max_health: {
                    multiplier: 1.1,
                },
            }
        });
        item_templates["Warrior's necklace"] = new Amulet({
            value: 1000,
            tags: {unique: true, unsellable: true},
            stats: {
                attack_power: {
                    multiplier: 1.1,
                },
                attack_speed: {
                    multiplier: 1.1,
                },
            },
        });
        item_templates["Old ram's horn"] = new Amulet({
            value: 1000,
            tags: {unique: true, unsellable: true},
            description: "An unwieldy amulet made of an old ram's horn. You can almost feel its original owner's desire to protect his group.",
            stats: {
                attack_power: {
                    multiplier: 1.1,
                },
                defense: {
                    multiplier: 1.15,
                },
            },
        });
    })();

    //rings:
    (function(){
        //magic (docs/magic.md): silver wards off magic
        item_templates["Silver ring"] = new Ring({
            value: 120,
            item_tier: 2,
            use_quality: true,
            description: "A plain band of silver. Mages say silver turns spells aside, and they wear a lot of it",
            stats: {
                magic_resistance: {
                    flat: 4,
                },
            },
        });
        item_templates["Gold ring"] = new Ring({
            value: 400,
            item_tier: 3,
            use_quality: true,
            description: "A simple band of gold. Its real worth is the setting, ready for a gem",
            stats: {
                attack_points: {
                    multiplier: 1.04,
                },
                evasion_points: {
                    multiplier: 1.04,
                },
            },
        });
        item_templates["Snake fang ring"] = new Ring({
            value: 2000,
            tags: {unique: true, unsellable: true},
            stats: {
                crit_multiplier: {
                    multiplier: 1.3,
                },
                crit_rate: {
                    multiplier: 1.2,
                },
                unarmed_power: {
                    flat: 1,
                },
            },
        });
    })();

    //tools:
    (function(){
        item_templates["Old pickaxe"] = new Tool({
            name: "Old pickaxe",
            description: "An old pickaxe that has seen better times, but is still usable",
            value: 10,
            equip_slot: "pickaxe",
        });

        item_templates["Old axe"] = new Tool({
            name: "Old axe",
            description: "An old axe that has seen better times, but is still usable",
            value: 10,
            equip_slot: "axe",
        });

        item_templates["Old sickle"] = new Tool({
            name: "Old sickle",
            description: "And old herb sickle that has seen better times, but is still usable",
            value: 10,
            equip_slot: "sickle",
        });

        item_templates["Old shovel"] = new Tool({
            name: "Old shovel",
            description: "And old shovel that has seen better times, but can still be used to dig something up",
            value: 10,
            equip_slot: "shovel",
        });

        item_templates["Iron pickaxe"] = new Tool({
            name: "Iron pickaxe",
            description: "A decent pickaxe made of iron, strong enough for most ores",
            value: 1000,
            equip_slot: "pickaxe",
            base_bonus_skill_levels: {
                "Mining": 3,
            }
        });

        item_templates["Steel pickaxe"] = new Tool({
            name: "Steel pickaxe",
            description: "A sharp pickaxe made of steel, strong enough to break through even very tough rock",
            value: 2000,
            equip_slot: "pickaxe",
            base_bonus_skill_levels: {
                "Mining": 5,
            }
        });

        item_templates["Iron chopping axe"] = new Tool({
            name: "Iron chopping axe",
            description: "A decent axe made of iron, hard and sharp enough for most of trees, even if they will still require an effort",
            value: 1000,
            equip_slot: "axe",
            base_bonus_skill_levels: {
                "Woodcutting": 3,
            }
        });

        item_templates["Steel chopping axe"] = new Tool({
            name: "Steel chopping axe",
            description: "A sharp axe made of steel, hard and sharp enough for most trees",
            value: 2000,
            equip_slot: "axe",
            base_bonus_skill_levels: {
                "Woodcutting": 5,
            }
        });

        item_templates["Iron sickle"] = new Tool({
            name: "Iron sickle",
            description: "A decent sickle made of iron, sharp enough for most of plants",
            value: 1000,
            equip_slot: "sickle",
            base_bonus_skill_levels: {
                "Herbalism": 3,
            }
        });

        item_templates["Steel sickle"] = new Tool({
            name: "Steel sickle",
            description: "A sharp sickle made of steel, can esily cut through most of plants",
            value: 2000,
            equip_slot: "sickle",
            base_bonus_skill_levels: {
                "Herbalism": 5,
            }
        });

        item_templates["Iron shovel"] = new Tool({
            name: "Iron shovel",
            description: "A decent shovel made of iron, solid enough for most of your digging needs",
            value: 1000,
            equip_slot: "shovel",
            base_bonus_skill_levels: {
                "Digging": 3,
            }
        });

        item_templates["Steel shovel"] = new Tool({
            name: "Steel shovel",
            description: "A sturdy shovel made of steel, for heavy duty digging needs",
            value: 2000,
            equip_slot: "shovel",
            base_bonus_skill_levels: {
                "Digging": 5,
            }
        });

        item_templates["Black steel pickaxe"] = new Tool({
            name: "Black steel pickaxe",
            description: "A light pickaxe of black steel that bites into the hardest rock without tiring your arms",
            value: 8000,
            equip_slot: "pickaxe",
            base_bonus_skill_levels: {
                "Mining": 7,
            }
        });

        item_templates["Black steel chopping axe"] = new Tool({
            name: "Black steel chopping axe",
            description: "A black steel axe, light and wickedly sharp, for trees that laugh at ordinary steel",
            value: 8000,
            equip_slot: "axe",
            base_bonus_skill_levels: {
                "Woodcutting": 7,
            }
        });

        item_templates["Black steel sickle"] = new Tool({
            name: "Black steel sickle",
            description: "A black steel sickle, light enough to swing all day and sharp enough to cut through anything that grows",
            value: 8000,
            equip_slot: "sickle",
            base_bonus_skill_levels: {
                "Herbalism": 7,
            }
        });

        item_templates["Black steel shovel"] = new Tool({
            name: "Black steel shovel",
            description: "A black steel shovel that slides into the ground as if it were sand",
            value: 8000,
            equip_slot: "shovel",
            base_bonus_skill_levels: {
                "Digging": 7,
            }
        });

        item_templates["Meteoric iron pickaxe"] = new Tool({
            name: "Meteoric iron pickaxe",
            description: "A pickaxe of iron that fell from the sky. Rock seems to part before it",
            value: 20000,
            equip_slot: "pickaxe",
            base_bonus_skill_levels: {
                "Mining": 9,
            }
        });

        item_templates["Meteoric iron chopping axe"] = new Tool({
            name: "Meteoric iron chopping axe",
            description: "An axe of meteoric iron, able to fell even an ironwood tree",
            value: 20000,
            equip_slot: "axe",
            base_bonus_skill_levels: {
                "Woodcutting": 9,
            }
        });

        item_templates["Meteoric iron sickle"] = new Tool({
            name: "Meteoric iron sickle",
            description: "A sickle of meteoric iron. Its edge never seems to dull, whatever it cuts",
            value: 20000,
            equip_slot: "sickle",
            base_bonus_skill_levels: {
                "Herbalism": 9,
            }
        });

        item_templates["Meteoric iron shovel"] = new Tool({
            name: "Meteoric iron shovel",
            description: "A shovel of meteoric iron, unstoppable by roots and stones alike",
            value: 20000,
            equip_slot: "shovel",
            base_bonus_skill_levels: {
                "Digging": 9,
            }
        });

        item_templates["Aeonite pickaxe"] = new Tool({
            name: "Aeonite pickaxe",
            description: "A pale aeonite pickaxe. Each strike finds the weakest point in the stone",
            value: 50000,
            equip_slot: "pickaxe",
            base_bonus_skill_levels: {
                "Mining": 12,
            }
        });

        item_templates["Aeonite chopping axe"] = new Tool({
            name: "Aeonite chopping axe",
            description: "A pale aeonite axe, said to be able to cut through even the oldest of trees",
            value: 50000,
            equip_slot: "axe",
            base_bonus_skill_levels: {
                "Woodcutting": 12,
            }
        });

        item_templates["Aeonite sickle"] = new Tool({
            name: "Aeonite sickle",
            description: "A pale aeonite sickle that cuts so cleanly that plants keep growing as if nothing happened",
            value: 50000,
            equip_slot: "sickle",
            base_bonus_skill_levels: {
                "Herbalism": 12,
            }
        });

        item_templates["Aeonite shovel"] = new Tool({
            name: "Aeonite shovel",
            description: "A pale aeonite shovel. Digging with it feels less like work and more like a stroll",
            value: 50000,
            equip_slot: "shovel",
            base_bonus_skill_levels: {
                "Digging": 12,
            }
        });

        item_templates["Makeshift fishing pole"] = new Tool({
            name: "Makeshift fishing pole",
            description: "Little more than a piece of string tied to a stick, but sufficient to get a catch",
            value: 10,
            equip_slot: "fishing_pole",
        });

        item_templates["Wooden fishing pole"] = new Tool({
            name: "Wooden fishing pole",
            description: "A simple, but proper fishing pole",
            value: 200,
            equip_slot: "fishing_pole",
            base_bonus_skill_levels: {
                "Fishing": 3,
            }
        });

        item_templates["Ash wood fishing pole"] = new Tool({
            name: "Ash wood fishing pole",
            description: "A decent fishing pole",
            value: 500,
            equip_slot: "fishing_pole",
            base_bonus_skill_levels: {
                "Fishing": 5,
            }
        });
        item_templates["Hickory wood fishing pole"] = new Tool({
            name: "Hickory wood fishing pole",
            description: "A good fishing pole made out of quality materials",
            value: 900,
            equip_slot: "fishing_pole",
            base_bonus_skill_levels: {
                "Fishing": 7,
            }
        });
        item_templates["Alchemical wood fishing pole"] = new Tool({
            name: "Alchemical wood fishing pole",
            description: "An excellent fishing pole made out of state-of-the-art materials",
            value: 1400,
            equip_slot: "fishing_pole",
            base_bonus_skill_levels: {
                "Fishing": 10,
            }
        });
    })();
}


//processed materials
(function(){
    item_templates["Bonemeal"] = new Material({
        description: "Powdered bones and teeth, that can be used as an organic fertilizer",
        value: 100,
    }),
	
    item_templates["Low quality iron ingot"] = new Material({
        description: "It has a lot of impurities, resulting in it being noticeably below the market standard",
        value: 10,
        material_type: "metal",
    });
    item_templates["Iron ingot"] = new Material({
        description: "It doesn't suffer from any excessive impurities and can be used without worries",
        value: 20,
        material_type: "metal",
    });

    item_templates["Steel ingot"] = new Material({
        description: "Basic alloy of iron, harder and more resistant",
        value: 40,
        material_type: "metal",
    });

    item_templates["White iron ingot"] = new Material({
        description: "A cousin of iron, much heavier but also very much stronger",
        value: 160,
        material_type: "metal",
    });

    item_templates["Black iron ingot"] = new Material({
        description: "A cousin of iron, lighter and much stronger",
        value: 160,
        material_type: "metal",
    });

    item_templates["White steel ingot"] = new Material({
        description: "A very strong and very heavy alloy",
        value: 400,
        material_type: "metal",
    });

    item_templates["Black steel ingot"] = new Material({
        description: "A strong and light alloy",
        value: 400,
        material_type: "metal",
    });

    item_templates["Turtle shellplate"] = new Material({        //treated as a metal material/chainmail instead of leather
        description: "Small, dense plates capable of reflecting mighty blows. Useless in their current form, but can be turned into something useful with enough effort and focus",
        value: 60,
        material_type: "metal",
    });
	
    item_templates["Silver ingot"] = new Material({
        description: "Too soft to use as weapon material, but has potential for use in magic tools",
        value: 30,
        material_type: "metal",
    });
    item_templates["Piece of wolf rat leather"] = new Material({
        description: "It's slightly damaged and seems useless for anything that requires precise work",
        value: 20,
        material_type: "piece of leather",
    });
    item_templates["Processed rat pelt"] = new Material({
        description: "Processed pelt of a huge rat. It's of a barely acceptable quality, but it's still a miracle with how terrible the basic material was",
        value: 20,
        material_type: "processed pelt",
    });
	
    item_templates["Piece of wolf leather"] = new Material({
        description: "Somewhat strong, should offer some protection when turned into armor",
        value: 30,
        material_type: "piece of leather",
    });
    item_templates["Processed wolf pelt"] = new Material({
        description: "Processed pelt of a wild wolf. It's a nice, stylish material, with fur that's feels good to touch",
        value: 30,
        material_type: "processed pelt",
    });
	
    item_templates["Piece of boar leather"] = new Material({
        description: "Thick and resistant leather, too stiff for clothes but perfect for armor",
        value: 45,
        material_type: "piece of leather",
    });
    item_templates["Processed boar hide"] = new Material({
        description: "Processed hide of a wild boar. It's a thick, heavy material, with short rough fur, but it's quite strong",
        value: 45,
        material_type: "processed pelt",
    });
	
    item_templates["Piece of goat leather"] = new Material({
        description: "Thick and resistant, just barely elastic enough to be used for clothing",
        value: 60,
        material_type: "piece of leather"
    }),
    item_templates["Processed goat hide"] = new Material({
        description: "Processed hide of a wild goat. It's a resistant material, with short and rough fur",
        value: 60,
        material_type: "processed pelt",
    });
	
    item_templates["Piece of bear leather"] = new Material({
        description: "Strong and resistant, but too thick for clothing",
        value: 90,
        material_type: "piece of leather"
    });
    item_templates["Processed bear hide"] = new Material({
        description: "Strong, resistant, and warm, with fluffy fur",
        value: 90,
        material_type: "piece of leather"
    }),

    item_templates["Piece of frog leather"] = new Material({
        description: "The toxins have been removed and the slime coagulated into a waxy coating",
        value: 60,
        material_type: "piece of leather"
    });	
	item_templates["Piece of alligator leather"] = new Material({
        description: "Strong and flexible, but too uncomfortable to use as clothing",
        value: 150,
        material_type: "piece of leather"
    }),
    item_templates["Piece of snakeskin leather"] = new Material({
        description: "Durable and thin, but a poor insulator",
        value: 150,
        material_type: "piece of leather"
    }),

    item_templates["Animal fat"] = new Material({
        description: "White, thick, oily substance, rendered from animal tissue",
        value: 40,
        material_type: "fat",
    });
    item_templates["Sinew"] = new Material({
        description: "Strong, elastic fiber, rendered from animal tissue",
        value: 5,
    });
    item_templates["Sinew string"] = new Material({
        description: "Tough, durable fiber, processed from animal tissue",
        value: 20,
    });
    item_templates["Flax string"] = new Material({
        description: "Strong and durable linen fiber",
        value: 35,
    });
    item_templates["Wool cloth"] = new Material({
        description: "Thick and warm, might possibly absorb some punches",
        value: 8,
        material_type: "fabric",
    });
	item_templates["Linen cloth"] = new Material({
        description: "Bolt of durable and thin cloth that won't restrict mobility",
        value: 50,
        material_type: "fabric",
    });
    item_templates["Silk cloth"] = new Material({
        description: "Durable, yet light and soft, can be made into comfortable clothing",
        value: 50,
        material_type: "fabric",
    });

    item_templates["Stripped bear meat"] = new Material({
        name: "Stripped bear meat",
        description: "Bear tenderloins that has been stripped of the fat",
        value: 60,
        material_type: "raw meat",
    });

    item_templates["Grilled bear steak"] = new UsableItem({
        name: "Grilled bear steak",
        description: "Greasy, flavorful steak",
        value: 120,
        effects: [{effect: "Decent meat meal", duration: 120}],
        tags: {"food": true},
    });
    item_templates["Roasted bear chunks"] = new UsableItem({
        name: "Roasted bear chunks",
        description: "Rich roasted chunks of dark meat that are so tender, they fall apart in your mouth",
        value: 120,
        effects: [{effect: "Decent meat meal", duration: 90}],
        tags: {"food": true},
    });
    item_templates["Bear sausage"] = new UsableItem({
        name: "Bear sausage",
        description: "A delicious sausage made from various cuts bear meat",
        value: 180,
        effects: [{effect: "Decent meat meal", duration: 240}],
        tags: {"food": true},
    });

    item_templates["Iron chainmail"] = new Material({
        description: "Dozens of tiny iron rings linked together. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 30,
        material_type: "chainmail",
    });
    item_templates["Steel chainmail"] = new Material({
        description: "Dozens of tiny steel rings linked together. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 60,
        material_type: "chainmail",
    });

    item_templates["Gryphonfeather mail"] = new Material({
        description: "Mail made of interlocking gryphon feathers. It is surprisingly durable while being light as, well, a feather",
        value: 90,
        material_type: "chainmail",
    });

    item_templates["White iron chainmail"] = new Material({
        description: "Dozens of tiny white iron rings linked together, very heavy. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 240,
        material_type: "chainmail",
    });
    item_templates["Black iron chainmail"] = new Material({
        description: "Dozens of tiny black iron rings linked together. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 240,
        material_type: "chainmail",
    });

    item_templates["White steel chainmail"] = new Material({
        description: "Dozens of tiny white steel rings linked together, very heavy. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 600,
        material_type: "chainmail",
    });
    item_templates["Black steel chainmail"] = new Material({
        description: "Dozens of tiny black steel rings linked together. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 600,
        material_type: "chainmail",
    });
	
    item_templates["Scraps of wolf rat meat"] = new Material({
        description: "Ignoring where they come from and all the attached diseases, they actually look edible. Just remember to cook it first",
        value: 8,
        material_type: "meat",
    });
    item_templates["Processed rough wood"] = new Material({
        description: "Cheapest form of wood, ready to be used. Despite being rather weak, it still has a lot of uses",
        value: 6,
        material_type: "wood",
    });
    item_templates["Processed wood"] = new Material({
        description: "Average quality wood, ready to be used",
        value: 11,
        material_type: "wood",
    });
    item_templates["Processed ash wood"] = new Material({
        description: "High quality wood, just waiting to be turned into a piece of equipment",
        value: 20,
        material_type: "wood",
    });
    item_templates["Processed hickory wood"] = new Material({
        description: "Top quality wood, suitable for all kinds of projects",
        value: 35,
        material_type: "wood",
    });
	item_templates["Alchemical Wood"] = new Material({
        description: "Extremely resilient wood, produced with alchemy",
        value: 50,
        material_type: "wood",
    });
    item_templates["Processed weak monster bone"] = new Material({
        description: "Polished and cleaned bones of a weak monster, just waiting to be turned into a piece of equipment",
        value: 40,
        material_type: "bone",
    });
    item_templates["Processed monster bone"] = new Material({
        description: "Polished and cleaned bones of a dangerous monster, just waiting to be turned into a piece of equipment",
        value: 90,
        material_type: "bone",
    });

    //processed forms of the higher tier materials (class D to S), see docs/materials.md
    item_templates["Gold ingot"] = new Material({
        description: "Soft and heavy, useless for weapons, but perfect for jewelry and for anything meant to hold an enchantment",
        value: 80,
        material_type: "metal",
    });
    item_templates["Meteoric iron ingot"] = new Material({
        description: "Iron from the sky, folded and purified. Lighter than white iron and stronger than black steel",
        value: 1000,
        material_type: "metal",
    });
    item_templates["Aeonite ingot"] = new Material({
        description: "A pale ingot that never tarnishes nor dulls. Blades made of it are said to stay sharp for a thousand years",
        value: 2500,
        material_type: "metal",
    });
    item_templates["Meteoric iron chainmail"] = new Material({
        description: "Dozens of tiny meteoric iron rings linked together. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 1500,
        material_type: "chainmail",
    });
    item_templates["Aeonite chainmail"] = new Material({
        description: "Dozens of tiny aeonite rings linked together, chiming softly with each move. Nowhere near a wearable form, turning it into armor will still take a lot of effort and focus",
        value: 3750,
        material_type: "chainmail",
    });

    item_templates["Processed almiraj fur"] = new Material({
        description: "Processed fur of an almiraj. Light, warm and resistant, perfect for clothing",
        value: 80,
        material_type: "processed pelt",
    });
    item_templates["Piece of direwolf leather"] = new Material({
        description: "Thick and scarred, too stiff for clothes but great for armor",
        value: 80,
        material_type: "piece of leather",
    });
    item_templates["Piece of bandersnatch leather"] = new Material({
        description: "Sinewy and nearly impossible to tear, great for armor",
        value: 120,
        material_type: "piece of leather",
    });
    item_templates["Processed nightmane pelt"] = new Material({
        description: "Processed pelt of a nightmane. Soft, warm and dark as the night, it turns blades like armor would",
        value: 450,
        material_type: "processed pelt",
    });
    item_templates["Piece of catoblepas leather"] = new Material({
        description: "Scaly leather, cleansed of the worst of its poisons. Few things in this world can cut through it",
        value: 450,
        material_type: "piece of leather",
    });

    item_templates["Nettle cloth"] = new Material({
        description: "Coarse cloth woven from nettle fibers. Stronger than wool, if not quite as warm",
        value: 30,
        material_type: "fabric",
    });
    item_templates["Golden silk cloth"] = new Material({
        description: "Shimmering golden cloth, light as silk and strong enough to stop a blade",
        value: 250,
        material_type: "fabric",
    });
    item_templates["Aeon silk cloth"] = new Material({
        description: "Cloth that shifts between colors as it moves. It never wears out, never frays and barely weighs anything",
        value: 600,
        material_type: "fabric",
    });

    item_templates["Processed ironwood"] = new Material({
        description: "Dense ironwood, cut and dried. It's as heavy and as strong as some metals",
        value: 90,
        material_type: "wood",
    });
    item_templates["Processed heartwood"] = new Material({
        description: "Ageless heartwood, carefully shaped. Light, resilient, and seemingly impossible to break",
        value: 220,
        material_type: "wood",
    });

    item_templates["Processed crab chitin"] = new Material({
        description: "Cleaned and cut plates of crab chitin, hard and light, just waiting to be turned into a piece of equipment",
        value: 60,
        material_type: "bone",
    });
    item_templates["Processed ancient bone"] = new Material({
        description: "Polished ancient bone, as hard as stone and lighter than it looks, just waiting to be turned into a piece of equipment",
        value: 300,
        material_type: "bone",
    });

    item_templates["Wicker"] = new Material({
        description: "Light but sturdy plant fibers, ready to be woven into useable items",
        value: 10,
    });
    item_templates["Willow bark"] = new Material({
        description: "Wood bark with medicinal properties, carefully scraped from the wood",
        value: 25,
    });
	
    item_templates["Potash"] = new Material({
        description: "An alchemical substance derived from plant ash, sought after for production of bleach, soap and glass",
        value: 25
    });
	item_templates["Sulfur"] = new Material({
        description: "A yellow substance used in alchemy",
        value: 30
    });
    item_templates["Raw Glass"] = new Material({
        name: "Raw glass",
        description: "Molten piece of glass, yet to be shaped into something useful",
        value: 100
    });
    item_templates["Metal fishing hook"] = new Material({
        name: "Metal fishing hook",
        description: "A small hook made of metal",
        value: 10
    });

    item_templates["Tallow candle"] = new Material({
        description: "A candle made of animal fat. You currently have no use for it, but someone might give you a good price for it",
        value: 100,
    });
    item_templates["Wicker basket"] = new Material({
        description: "A bosket woven from willow strands. You currently have no use for it, but someone might give you a good price for it",
        value: 100,
    });
    item_templates["Soap"] = new Material({
        description: "An alchemical cleaning product. You currently have no use for it, but someone might give you a good price for it",
        value: 150,
    });
})();

//spare parts
(function(){
    //currently not in use and not obtainable
    item_templates["Basic spare parts"] = new OtherItem({
        name: "Basic spare parts",
        description: "Some cheap and simple spare parts, like bindings and screws, necessary for crafting equipment",
        value: 30,
        component_tier: 1,
    });
}());


//usables:
(function(){
    item_templates["Stale bread"] = new UsableItem({
        name: "Stale bread", description: "Big piece of an old bread, still edible",
        value: 20,
        effects: [{effect: "Basic meal", duration: 60}],
        tags: {"food": true},
        material_type: "bread",
    });

    item_templates["Fresh bread"] = new UsableItem({
        name: "Fresh bread",
        description: "Freshly baked bread, delicious",
        value: 40,
        effects: [{effect: "Basic meal", duration: 150}],
        tags: {"food": true},
        material_type: "bread",
    });

    item_templates["Bread kwas"] = new UsableItem({
        name: "Bread kwas",
        description: "Tastes like bread",
        value: 40,
        effects: [{effect: "Well hydrated", duration: 60}],
        recovery_chances: {"Glass bottle": 0.6},
        tags: {"drink": true},
    });

    item_templates["Apple"] = new UsableItem({
        name: "Apple",
        description: "A staple crop of good and evil",
        value: 20,
        effects: [{effect: "Basic meal", duration: 10}],
        tags: {"food": true},
    });

    item_templates["Carrot"] = new UsableItem({
        name: "Carrot", description: "A delicious root that can be eaten raw",
        value: 20,
        effects: [{effect: "Basic meal", duration: 10}],
        tags: {"food": true},
    });

    item_templates["Cooked carrot"] = new UsableItem({
        name: "Cooked carrot", description: "A delicious root, cooked",
        value: 30,
        effects: [{effect: "Basic meal", duration: 150}],
        tags: {"food": true},
    });

    item_templates["Potato"] = new UsableItem({
        name: "Potato", description: "A common tuber with versatile culinary usage. Just remember to cook it first!",
        value: 15,
        effects: [{effect: "Slight food poisoning", duration: 20}],
        tags: {"food": true},
    });

    item_templates["Cooked potato"] = new UsableItem({
        name: "Cooked potato", description: "A common tuber with versatile culinary usage, though this one was simply cooked",
        value: 40,
        effects: [{effect: "Basic meal", duration: 150}],
        tags: {"food": true},
    });

    //supposed to be obtained by making clam broth, but multiple results from a recipe are not yet supported
    item_templates["Cooked clam"] = new UsableItem({
        name: "Boiled clam",
        description: "Common shellfish found around the lake shore that has been boiled, not steamed",
        value: 6,
        effects: [{effect: "Basic meal", duration: 90}],
        tags: {"food": true},
    });

    item_templates["Weak healing powder"] = new UsableItem({
        name: "Weak healing powder",
        description: "Not very potent, but can still make body heal noticeably faster for quite a while",
        value: 40,
        effects: [{effect: "Weak healing powder", duration: 240}],
        tags: {"medicine": true},
    });
    item_templates["Healing powder"] = new UsableItem({
        name: "Healing powder",
        description: "Not exactly powerful in its effects, but still makes the body heal noticeably faster and for a long time",
        value: 100,
        effects: [{effect: "Healing powder", duration: 300}],
        tags: {"medicine": true},
    });
    item_templates["Potent healing powder"] = new UsableItem({
        name: "Potent healing powder",
        description: "Makes the body heal significantly faster and for a long time",
        value: 220,
        effects: [{effect: "Potent healing powder", duration: 300}],
        tags: {"medicine": true},
    });

    item_templates["Oneberry juice"] = new UsableItem({
        name: "Oneberry juice",
        description: "Tastes kinda nice and provides a quick burst of healing",
        value: 80,
        effects: [{effect: "Weak healing potion", duration: 10}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Healing potion"] = new UsableItem({
        name: "Healing potion",
        description: "Tastes nice at first but has a bitter aftertaste. Provides a quick burst of healing",
        value: 200,
        effects: [{effect: "Healing potion", duration: 10}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Potion of sapping"] = new UsableItem({
        name: "Potion of sapping",
        description: "A dark colored, bitter tasting potion, with no positive effects. Why would you even drink it?!",
        value: 50,
        effects: [{effect: "Potion of sapping", duration: 360}],
        recovery_chances: {"Glass phial": 0.75},
    });
    item_templates["Healing balm"] = new UsableItem({
        name: "Healing balm",
        description: "Simply apply it to your wound and watch it heal",
        value: 120,
        effects: [{effect: "Weak healing balm", duration: 90}],
        tags: {"medicine": true},
    });
    item_templates["Thick healing balm"] = new UsableItem({
        name: "Thick healing balm",
        description: "Simply apply it to your wound and watch it quickly heal",
        value: 300,
        effects: [{effect: "Healing balm", duration: 90}],
        tags: {"medicine": true},
    });

    item_templates["Potent healing potion"] = new UsableItem({
        name: "Potent healing potion",
        description: "Bloodroot gives it a deep red color and an iron taste. Closes cuts almost as fast as they open",
        value: 300,
        effects: [{effect: "Potent healing potion", duration: 10}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    //the healing potions of classes B and A (docs/bestiary.md, B5)
    item_templates["Troll-blood draught"] = new UsableItem({
        name: "Troll-blood draught",
        description: "Troll blood thinned with bloodroot, bitter and green. Wounds close while you fight, almost as fast as a troll's own",
        value: 480,
        effects: [{effect: "Troll-blood draught", duration: 10}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Dragonblood tonic"] = new UsableItem({
        name: "Dragonblood tonic",
        description: "Lindworm blood tempered with bloodroot, still warm in its bottle. It burns, and then your wounds stop mattering for a while",
        value: 700,
        effects: [{effect: "Dragonblood tonic", duration: 10}],
        recovery_chances: {"Glass bottle": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Phoenix draught"] = new UsableItem({
        //the healing of class S (docs/bestiary.md, B6)
        name: "Phoenix draught",
        description: "Phoenix ash stirred into bloodroot and an everbloom flower. It glows faintly in the bottle, and whoever drinks it feels like rising from their own ashes",
        value: 1100,
        effects: [{effect: "Phoenix draught", duration: 10}],
        recovery_chances: {"Glass bottle": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Unicorn draught"] = new UsableItem({
        //cleanses: removes the harmful effects (tagged "debuff"), like the Purge spell (see use_item() in main.js)
        name: "Unicorn draught",
        description: "Water in which a lock of unicorn hair has soaked for a night. It washes away venoms, curses and burns alike, and keeps the next venom weaker",
        value: 280,
        effects: [{effect: "Weak antipoison", duration: 60}],
        cleanses: true,
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Moonlight balm"] = new UsableItem({
        name: "Moonlight balm",
        description: "A pale, faintly glowing balm. Wounds covered with it heal through the whole fight",
        value: 400,
        effects: [{effect: "Moonlight balm", duration: 120}],
        tags: {"medicine": true},
    });
    item_templates["Sunpetal draught"] = new UsableItem({
        name: "Sunpetal draught",
        description: "A golden draught that holds the warmth of a summer afternoon. It keeps the cold at bay for hours",
        value: 100,
        effects: [{effect: "Stored sunlight", duration: 240}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Antidote"] = new UsableItem({
        name: "Antidote",
        description: "A bitter draught made from a catoblepas liver. If it can neutralize that beast's breath, it can neutralize anything",
        value: 350,
        effects: [{effect: "Antipoison", duration: 120}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Everbloom elixir"] = new UsableItem({
        name: "Everbloom elixir",
        description: "The essence of a flower that never wilts. It mends the body like a full night of rest would, and closes one of your wounds",
        value: 1200,
        effects: [{effect: "Everbloom vigor", duration: 60}],
        heals_wounds: 1,
        recovery_chances: {"Glass bottle": 0.6},
        tags: {"medicine": true},
    });

    //mana tonics (M3, docs/magic.md): their recipes come with the exams of apprentice and adept of the Mages' guild
    item_templates["Moonpetal tonic"] = new UsableItem({
        name: "Moonpetal tonic",
        description: "A pale blue tonic that tastes of night air. For an hour, mana flows back into you faster",
        value: 160,
        effects: [{effect: "Mana flow", duration: 60}],
        recovery_chances: {"Glass phial": 0.75},
    });
    item_templates["Everbloom tonic"] = new UsableItem({
        name: "Everbloom tonic",
        description: "A shimmering tonic made from a flower that never wilts. For an hour and a half, mana floods back into you",
        value: 450,
        effects: [{effect: "Mana surge", duration: 90}],
        recovery_chances: {"Glass bottle": 0.6},
    });

    item_templates["Snakebite remedy"] = new UsableItem({
        //from viper venom (docs/bestiary.md, B3): the first antidote within reach
        name: "Snakebite remedy",
        description: "A cloudy draught made from a viper's own venom. It won't cure a bite, but for a while the next ones hurt less",
        value: 40,
        effects: [{effect: "Mild antipoison", duration: 60}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });
    item_templates["Serum"] = new UsableItem({
        name: "Serum",
        description: "A conconction made from a monster's poison, used to reverse its effects",
        value: 150,
        effects: [{effect: "Weak antipoison", duration: 60}],
        recovery_chances: {"Glass phial": 0.75},
        tags: {"medicine": true},
    });



    item_templates["Roasted rat meat"] = new UsableItem({
        name: "Roasted rat meat",
        description: "Smell might be fine now, but it still seems like a bad idea to eat it",
        value: 10,
        effects: [{effect: "Cheap meat meal", duration: 45}, {effect: "Slight food poisoning", duration: 45}],
        tags: {"food": true, poison: true},
    });

    item_templates["Roasted purified rat meat"] = new UsableItem({
        name: "Roasted purified rat meat",
        description: "Smells alright and should be safe to eat, yet you still have some doubts",
        value: 20,
        effects: [{effect: "Cheap meat meal", duration: 45}],
        tags: {"food": true},
    });

    item_templates["Fried pork"] = new UsableItem({
        name: "Fried pork",
        description: "It's dripping with fat and smells fantastic, all it lacks is some spices and a good side dish",
        value: 40,
        effects: [{effect: "Simple meat meal", duration: 90}],
        tags: {"food": true},
    });

    item_templates["Fried goat meat"] = new UsableItem({
        name: "Fried goat meat",
        description: "It has a nice aroma, but is a bit too tough. Perhaps a stew would have been a better choice?",
        value: 40,
        effects: [{effect: "Simple meat meal", duration: 90}],
        tags: {"food": true},
    });

    item_templates["Pork roast"] = new UsableItem({
        name: "Pork roast",
        description: "A generous amount of herbs has been rubbed into the meat, resulting in a hearty meal with a mouthwatering aroma",
        value: 100,
        effects: [{effect: "Decent meat meal", duration: 120}],
        tags: {"food": true},
    });

    item_templates["Goat stew"] = new UsableItem({
        name: "Goat stew",
        description: "Goat meat boiled to tenderness in a herbal broth. Perfect to warm yourself up for the road",
        value: 100,
        effects: [{ effect: "Decent meat meal", duration: 120 },
                  { effect: "Hot meal", duration: 60 }],
        tags: {"food": true},
    });

    item_templates["Crab bisque"] = new UsableItem({
        name: "Crab bisque",
        description: "A smooth, creamy crab soup, lightly seasoned with fragrant herbs and vegetables",
        value: 100,
        effects: [{ effect: "Simple seafood soup", duration: 120 },
                  { effect: "Hot meal", duration: 30 }],
        recovery_chances: {"Glass bottle": 0.6},
        tags: {"food": true},
    });
    item_templates["Clam broth"] = new UsableItem({
        name: "Clam broth",
        description: "Briny, flavorful, and tastes of the ocean. In a good way",
        value: 100,
        effects: [{ effect: "Simple seafood soup", duration: 90 },
                  { effect: "Hot meal", duration: 30 }],
        tags: {"food": true},
    });
    item_templates["Alligator jerky"] = new UsableItem({
        name: "Alligator jerky",
        description: "It's tough meat, but it'll keep you from going hungry for a long time",
        value: 100,
        effects: [{ effect: "Tough meat meal", duration: 300 }],
        tags: {"food": true},
    });
    item_templates["Snake jerky"] = new UsableItem({
        name: "Snake jerky",
        description: "It's rubbery meat, but it'll keep you from going hungry for a long time",
        value: 100,
        effects: [{ effect: "Tough meat meal", duration: 300 }],
        tags: {"food": true},
    });
    item_templates["Turtle jerky"] = new UsableItem({
        name: "Turtle jerky",
        description: "It's stringy meat, but it'll still keep you from going hungry for a long time",
        value: 100,
        effects: [{ effect: "Tough meat meal", duration: 300 }],
        tags: {"food": true},
    });
    item_templates["Turtle soup"] = new UsableItem({
        name: "Turtle soup",
        description: "Tonight you dine on turtle soup",     //reference to a line said by Shredder in the old Teenaged Mutant Ninja Turtles cartoon
        value: 100,
        effects: [{ effect: "Simple seafood soup", duration: 120 },
                  { effect: "Hot meal", duration: 45 }],
        tags: {"food": true},
    });
    item_templates["Swampland skewer"] = new UsableItem({
        name: "Swampland skewer",
        description: "There's no better way to feed on the creatures of the swampland",
        value: 100,
        effects: [{ effect: "Varied meat meal", duration: 150 },
                  { effect: "Hot meal", duration: 60 }],
        tags: {"food": true},
    });
    item_templates["Catoblepas steak"] = new UsableItem({
        name: "Catoblepas steak",
        description: "A thick steak of a creature whose gaze can kill. Cooked with its liver and herbs, it fills you with strength for hours",
        value: 550,
        effects: [{effect: "Hearty monster meal", duration: 240}],
        tags: {"food": true},
    });

    item_templates["Basin gumbo"] = new UsableItem({
        name: "Basin gumbo",
        description: "An incredibly complex meal that's difficult to make, but it's got an indescribable taste",
        value: 100,
        effects: [{ effect: "Varied seafood meal", duration: 90 }],
        recovery_chances: {"Glass bottle": 0.6},
        tags: {"food": true},
    });
	
    item_templates["Fried frog meat"] = new UsableItem({
        name: "Fried frog meat",
        description: "Tastes a bit like bird, and a bit like fish",
        value: 100,
        effects: [{effect: "Decent meat meal", duration: 120}],
        tags: {"food": true},
    });
    item_templates["Kingsized frog legs"] = new UsableItem({
        name: "Kingsized frog legs",
        description: "The legs are agreed to be the best part, and when cooked with proper seasoning, considered a delicacy by some",
        value: 200,
        effects: [{effect: "Tasty meat meal", duration: 120}],
        tags: {"food": true},
    });

    item_templates["Fish skewer"] = new UsableItem({
        name: "Fish skewer", 
        description: "Several small fish cooked together on a stick. While none of them have much meat on them individually, together they make for a servicable meal",
        value: 20,
        effects: [{effect: "Cheap meat meal", duration: 45}],
        tags: {"food": true},
    });

    item_templates["Fried fish"] = new UsableItem({
        name: "Fried fish",
        description: "A fish fried whole. A simple but fulfilling meal",
        value: 40,
        effects: [{effect: "Simple meat meal", duration: 60}],
        tags: {"food": true},
    });

    item_templates["Fish steak"] = new UsableItem({
        name: "Fish steak",
        description: "Properly filleted and cooked. A much better experience than eating them whole",
        value: 60,
        effects: [{effect: "Decent meat meal", duration: 60}],
        tags: {"food": true},
    });

    item_templates["Apple pie"] = new UsableItem({
        name: "Apple pie",
        description: "A nice pie with a delightful crust and filled to the brim with delicious apple pieces",
        value: 100,
        effects: [{effect: "Sweet dessert", duration: 180}],
        tags: {"food": true},
    });

    item_templates["Oneberry cookie"] = new UsableItem({
        name: "Oneberry cookie",
        description: "A cookie made with healing berries. Nowhere near as effective as properly prepared medicine, but a lot tastier",
        value: 20,
        effects: [
            { effect: "Sweet dessert", duration: 30 },
            { effect: "Weak healing potion", duration: 3 }
        ],
        tags: {"food": true},
    });
    item_templates["Carrot cake"] = new UsableItem({
        name: "Carrot cake",
        description: "A moist carrot cake, with raisins and nuts, topped with cream cheese frosting",
        value: 100,
        effects: [{effect: "Sweet dessert", duration: 180}],
        tags: {"food": true},
    });
    item_templates["Cider"] = new UsableItem({
        name: "Cider",
        description: "Fermented apple juice with a slightly sweet, tart, and refreshing aroma",
        value: 100,
        effects: [{effect: "Well hydrated", duration: 120}, {effect: "Tipsy", duration: 30}],
        recovery_chances: {"Glass bottle": 0.6},
        tags: {"drink": true},
    });
    item_templates["Black coffee"] = new UsableItem({
        name: "Black coffee",
        description: "Steaming mug of hot, bitter coffee",
        value: 100,
        effects: [{effect: "Coffee", duration: 150}],
        tags: {"food": true},
    });

    item_templates["Cooked mushrooms"] = new UsableItem({
        description: "A basic mushroom dish. Nutricious, but not very filling",
        value: 50,
        effects: [{effect: "Basic meal", duration: 60}],
        tags: {"food": true},
    });
    item_templates["Cooked toadstool"] = new UsableItem({
        description: "A basic dish made from dubious mushrooms",
        value: 5,
        effects: [
            { effect: "Basic meal", duration: 60 },
            { effect: "Serious food poisoning", duration: 180 },
            { effect: "Hallucinations", duration: 180 }
        ],
        tags: {"food": true},
    });
})();

//gems, see data/gems.js
function add_gems() {
    Object.keys(gem_list).forEach(gem_id => {
        const {type_id, tier_index} = gem_list[gem_id];
        item_templates[gem_id] = new Gem({
            name: gem_id,
            description: `${gem_tiers[tier_index].description} It can be set into the socket of a piece of equipment.`,
            value: get_gem_value(tier_index),
            gem_type: type_id,
            gem_tier: tier_index,
        });
    });
}

/**
 * the seven essences (data/affixes.js, docs/affixes.md A4): what salvaging an item with affixes leaves, spent on reforging
 */
function add_essences() {
    affix_essences.forEach(({id, tier, description}) => {
        item_templates[id] = new OtherItem({
            name: id,
            description: `${description}. Salvaging an item of tier ${tier} with affixes leaves it, and reforging one takes it.`,
            value: Math.round(config.essence_base_value * config.essence_value_growth ** (tier - 1)),
            tags: {essence: true},
        });
        item_templates[id].essence_tier = tier;
    });
}

/**
 * one focus per gem (data/gems.js focus_affinities, focus_settings; docs/magic.md): a weapon head that makes a wand or a staff
 * its tier is the gem's; its attack is config.focus_attack_share of a long blade of that tier, its focus power config.focus_power_by_tier
 */
function add_foci() {
    Object.keys(gem_list).forEach(gem_id => {
        const {type_id, tier_index} = gem_list[gem_id];
        const tier = tier_index + 1;
        const blades = Object.values(item_templates).filter(item => item.component_type === "long blade" && item.component_tier === tier);
        const blade_attack = blades.reduce((sum, blade) => sum + blade.attack_value, 0) / (blades.length || 1);
        const affinity = focus_affinities[type_id] || {};
        const setting = focus_settings[tier_index];
        const id = get_focus_id(gem_id);
        item_templates[id] = new WeaponComponent({
            name: id,
            description: `A ${gem_id.toLowerCase()} set in ${setting.material_id.replace(" ingot", "").toLowerCase()}. It gathers mana for the spells of whoever holds it: on a short handle, it makes a wand; on a long one, a staff.`,
            component_type: "focus",
            component_tier: tier,
            attack_value: Math.round(10 * config.focus_attack_share * blade_attack) / 10,
            component_stats: affinity.stats ? affinity.stats(tier_index) : {},
            name_prefix: gem_id,
            focus_power: config.focus_power_by_tier[tier_index],
            focus_school: affinity.school,
            gem_id,
            value: Math.round(1.3 * (get_gem_value(tier_index) + (item_templates[setting.material_id]?.value || 0) * setting.count)),
        });
    });
}

//setup ids
function setup_ids() {
    Object.keys(item_templates).forEach(id => {
        const item = item_templates[id];
        item.id = id;
        if(!item.getName()) {
            item.name = id;
        }
        
        if(!item.quality && !item.use_quality && !item.components && !item.tags.component) {
            availabilities["item"][id] = item._getBasicAvailabilityComponent();
        }
    });
}


//the items of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "items", registry: item_templates, parts: {item_templates, OtherItem, Material, UsableItem, Artifact, Amulet, Cape, Book, BookData, book_stats}});

add_gear_components();
crafting_component_manager.fill_components();
add_gear();
add_gems();
add_essences();
add_foci();
setup_ids();

availability_havers.push(Item);

export {
    item_templates,
    item_log,
    Item, OtherItem, UsableItem,
    Armor, Shield, Weapon, Cape, Artifact, Book,
    Material, WeaponComponent, ArmorComponent, ShieldComponent, Amulet, Ring, Gem,
    getItem, getItemFromKey,
    round_item_price, getArmorSlot, getEquipmentValue,
    book_stats, BookData, book_effect_kinds, get_book_effect, is_book_read,
    rarity_multipliers,
    getItemRarity
};
