"use strict";

import { item_templates } from "./items.js";
import { recipes } from "./crafting_recipes.js";
import { character } from "./data/character.js";
import { skills } from "./data/skills.js";
import { config } from "./config.js";
import { affix_essences, affix_families } from "./data/affixes.js";
import { get_affix_tier } from "./affixes.js";

/*
    salvaging (docs/gameplay.md item 11): equipment in the inventory that isn't a favourite, unique or an artifact can be taken apart
    - with components (weapons, shields, armor): the components come back at a share of the item's quality (get_salvage_quality_share())
    - without (clothing, capes, scarves, jewelry, tools): half of the materials of the recipe that makes it, rounded down,
      and at least one of the main material (the one worth the most); a material that uses quality comes back at that share too
    - the gems set into it come back as they are
    the inventory side (favourites, logs, skill xp) is salvage_item() in main.js
*/

let salvage_sources = null; //item id -> [{material_id, count}], from the recipes that make it

/**
 * @returns {Object} item id -> materials of the recipe that makes it (one row of a component recipe, or all the materials of an item recipe)
 */
function get_salvage_sources() {
    if(salvage_sources) {
        return salvage_sources;
    }
    salvage_sources = {};
    Object.values(recipes).forEach(category => Object.values(category).forEach(subcategory => Object.values(subcategory).forEach(recipe => {
        if(!recipe.materials?.length) {
            return;
        }
        if(recipe.materials.some(row => row.result_id)) {
            //component and componentless recipes: each row makes its own result from one material
            recipe.materials.forEach(row => {
                if(row.result_id && row.material_id && !salvage_sources[row.result_id]) {
                    salvage_sources[row.result_id] = [{material_id: row.material_id, count: row.count}];
                }
            });
        } else if(recipe.result?.result_id && item_templates[recipe.result.result_id]?.tags.equippable && !salvage_sources[recipe.result.result_id]) {
            //item recipes that make equipment (tools); materials given by type can't be given back
            const per_result = recipe.result.count || 1;
            const materials = recipe.materials.filter(row => row.material_id && item_templates[row.material_id])
                .map(row => ({material_id: row.material_id, count: row.count / per_result}));
            if(materials.length) {
                salvage_sources[recipe.result.result_id] = materials;
            }
        }
    })));
    return salvage_sources;
}

/**
 * @returns {Number} share of the item's quality its parts come back at, from the Salvaging skill
 */
function get_salvage_quality_share() {
    const skill = skills["Salvaging"];
    const level = Math.min(skill.max_level, character.getTotalSkillLevel("Salvaging"));
    return config.salvage_quality_min + (config.salvage_quality_max - config.salvage_quality_min) * level / skill.max_level;
}

/**
 * @param {Item} item
 * @returns {String|null} why it can't be salvaged (null if it can); favourites and worn items are checked by the caller
 */
function get_salvage_obstacle(item) {
    if(!item?.tags?.equippable) {
        return "Only equipment can be salvaged";
    }
    if(item.tags.unique) {
        return "It's one of a kind: you won't take it apart";
    }
    if(item.tags.artifact) {
        return "There's nothing to take apart in it";
    }
    if(!item.components && !get_salvage_sources()[item.id]) {
        return "You can't tell what it was made of";
    }
    return null;
}

/**
 * @param {Number} quality
 * @returns {Number} quality of a part that comes back from an item of that quality
 */
function get_salvaged_quality(quality) {
    const precision = config.item_crafting_quality_precision;
    return Math.max(config.salvage_min_quality, Math.floor(quality * get_salvage_quality_share() / precision) * precision);
}

/**
 * what one item gives back
 * @param {Item} item
 * @returns {Object|null} {items: [{item_id, quality?, count}], tier} (null if it can't be salvaged)
 */
function get_salvage_result(item) {
    if(get_salvage_obstacle(item)) {
        return null;
    }
    const quality = get_salvaged_quality(item.quality || 100);
    const items = [];
    const add = (item_id, count) => {
        const template = item_templates[item_id];
        if(!template || count < 1) {
            return;
        }
        items.push(template.use_quality ? {item_id, quality, count} : {item_id, count});
    };

    if(item.components) {
        Object.values(item.components).filter(id => id).forEach(component_id => add(component_id, 1));
    } else {
        const materials = get_salvage_sources()[item.id];
        //the main material is the one worth the most, and at least one of it comes back
        let main = materials[0];
        materials.forEach(row => {
            if(item_templates[row.material_id].getBaseValue() * row.count > item_templates[main.material_id].getBaseValue() * main.count) {
                main = row;
            }
        });
        materials.forEach(row => add(row.material_id, Math.max(row === main ? 1 : 0, Math.floor(row.count / 2))));
    }

    (item.gems || []).forEach(gem_id => items.push({item_id: gem_id, count: 1}));

    //essences of the item's tier (docs/affixes.md, A4): one per affix, two per major
    if(item.affixes?.length) {
        const essence = affix_essences.find(entry => entry.tier === get_affix_tier(item));
        const count = item.affixes.reduce((sum, [id]) => sum + (affix_families[id]?.kind === "major" ? 2 : 1), 0);
        if(essence && count > 0) {
            items.push({item_id: essence.id, count});
        }
    }

    //tools have no tier of their own: theirs is that of their parts
    const tier = Math.max(item.getItemTier?.() || 1, item.item_tier || 1,
        ...items.map(part => item_templates[part.item_id].component_tier || item_templates[part.item_id].item_tier || 1));
    return {items, tier};
}

/**
 * @param {Number} tier
 * @returns {Number} Salvaging xp for one item of that tier
 */
function get_salvage_xp(tier) {
    return config.salvage_xp_per_tier * tier ** 1.2;
}

export { get_salvage_sources, get_salvage_quality_share, get_salvage_obstacle, get_salvage_result, get_salvage_xp };
