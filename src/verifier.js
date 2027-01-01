import { effect_templates, blessing_effects } from "./active_effects.js";
import { activities } from "./activities.js";
import { character } from "./data/character.js";
import { dialogues } from "./data/dialogues.js";
import { enemy_templates, attack_damage_types, enemy_families } from "./enemies.js";
import { enemy_traits } from "./enemy_traits.js";
import { damage_kinds, weakness_levels, family_weaknesses, has_own_weaknesses } from "./enemy_weaknesses.js";
import { item_templates, book_stats, book_effect_kinds, Weapon } from "./items.js";
import { locations, get_region_locations, location_types } from "./data/locations.js";
import { regions, get_location_region_id, is_timeless_place } from "./data/regions.js";
import { skills, skill_categories, weapon_type_to_skill, skill_stat_multipliers } from "./data/skills.js";
import { quests } from "./quests.js";
import { market_region_mapping } from "./market_saturation.js";
import { translations } from "./translation.js";
import { recipes } from "./crafting_recipes.js";
import { get_context, language, global_flags } from "./main.js";
import { translations_for_verifier } from "../locales/english.js";
import NPCRegistry from "./data/npcs.js";
import { traders } from "./data/traders.js";
import inventory_templates from "./data/inventory_templates.js";
import interactableRegistry from "./data/interactables.js";
import { item_count_rewards } from "./data/item_count_rewards.js";
import { reputation_tiers, reputation_tier_thresholds, reputation_tier_names } from "./data/reputation_tiers.js";
import { achievements } from "./data/achievements.js";
import { playable_races } from "./races.js";
import { soul_upgrades } from "./data/soul_upgrades.js";
import { monster_classes, get_class_by_id, ranks_per_class, max_monster_rank, get_soul_value, get_monster_class } from "./data/monster_classes.js";
import { loop_challenges, challenge_rules } from "./data/loop_challenges.js";
import { availabilities } from "./data/component_references.js";
import { condition_keys } from "./conditions.js";
import { config } from "./config.js";
import { work_keys } from "./work.js";
import { regression_achievement_checks } from "./regression.js";
import { memories } from "./data/memories.js";
import { omens, omen_events } from "./data/omens.js";
import { world_events, world_event_notice_places } from "./data/world_events.js";
import { gem_list, gem_tiers, gem_types, socket_categories, get_focus_id } from "./data/gems.js";
import { affix_essences, affix_families, affix_slots, affix_kinds, affix_growths, affix_rarity_scalings, affix_themes_by_group, major_effects } from "./data/affixes.js";
import { get_affix_pool } from "./affixes.js";
import { material_properties } from "./crafting_component_filling.js";
import { guilds } from "./data/guilds.js";
import { contract_boards, contract_templates, contract_kinds } from "./data/contracts.js";
import { stances, weapon_types } from "./combat_stances.js";
import { market_demand, seasonal_demand, market_rush_materials, get_market_rush } from "./data/market_demand.js";
import { seasons } from "./game_time.js";
import { get_salvage_obstacle, get_salvage_result } from "./salvage.js";
import { property_upgrades } from "./data/property_upgrades.js";
import { crops, gardens } from "./data/garden.js";
import { spells, cast_conditions } from "./data/spells.js";
import { stat_names } from "./misc.js";
import { exploration_sites, discoveries, discovery_kinds } from "./data/exploration.js";
import { passages, passage_kinds, week_days } from "./data/passages.js";
import { waystones } from "./data/waystones.js";
import { strata, dungeon_floor_count, floors_per_stratum, dungeon_relics, dungeon_record_achievements } from "./data/dungeon.js";
import { get_floor_rank, get_floor_pool } from "./dungeon.js";
import { tide_states } from "./tides.js";
import { stir_states } from "./stir.js";
import { origins } from "./data/origins.js";
import { region_overwrites } from "./data/regions/index.js";
import { worker_halls, worker_names, worker_skills, worker_traits, worker_trait_effects } from "./data/workers.js";
import { regions as worker_check_regions } from "./data/regions.js";

const trc = 1000000; //time rounding precision

const valid_moon_phases = ["Full", "Waning", "New", "Waxing"];
//conditions a spawn of a combat zone can have (docs/bestiary.md, B2): the time, the weather and the state of the world
const spawn_condition_keys = ["hours", "season", "moon_phase", "day_of_week", "weather", "world_events", "regression", "flags", "stir"];
const valid_days_of_week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * checks that every condition key is one that process_conditions() reads (it ignores the others), and the values of time-based
 * condition keys (moon_phase, day_of_week, hours), of regression conditions and of world event conditions
 * @param {Array} conditions in the usual format (see conditions.js)
 * @returns {Array} list of issue descriptions, empty if everything is fine
 */
function verify_time_conditions(conditions) {
    const issues = [];
    conditions.forEach(condition => {
        Object.keys(condition).filter(key => !condition_keys.includes(key)).forEach(key => {
            issues.push(`an unknown condition "${key}" (ignored, see condition_keys in conditions.js)`);
        });
    });
    conditions.forEach(condition => {
        [["moon_phase", valid_moon_phases], ["day_of_week", valid_days_of_week]].forEach(([condition_key, valid_values]) => {
            if(!condition[condition_key]) {
                return;
            }
            ["yes", "not"].forEach(rule => {
                if(condition[condition_key][rule] === undefined) {
                    return;
                }
                [condition[condition_key][rule]].flat().forEach(value => {
                    if(!valid_values.includes(value)) {
                        issues.push(`invalid ${condition_key} "${value}" (should be one of: ${valid_values.join(", ")})`);
                    }
                });
            });
        });
        if(condition.season) {
            //a season or a list of them (W9)
            ["yes", "not"].forEach(rule => {
                if(condition.season[rule] !== undefined) {
                    [condition.season[rule]].flat().filter(value => !seasons.includes(value)).forEach(value => {
                        issues.push(`invalid season ${rule} "${value}" (should be one of: ${seasons.join(", ")})`);
                    });
                }
            });
        }
        if(condition.tide !== undefined && !tide_states.includes(condition.tide)) {
            //docs/world.md, W5 (tides.js)
            issues.push(`invalid tide "${condition.tide}" (should be one of: ${tide_states.join(", ")})`);
        }
        if(condition.stir !== undefined && !stir_states.includes(condition.stir)) {
            //docs/world.md, W11 (stir.js)
            issues.push(`invalid stir "${condition.stir}" (should be one of: ${stir_states.join(", ")})`);
        }

        if(condition.hours) {
            const {from, to} = condition.hours;
            if(!(from >= 0 && from < 24 && to >= 0 && to <= 24)) {
                issues.push(`invalid hours range {from: ${from}, to: ${to}} (should be within 0-24)`);
            }
        }
        if(condition.regression) {
            const rule = condition.regression;
            Object.keys(rule).forEach(key => {
                if(!["loops", "last_end", "soul_class", "has_anchor", "memories", "origin"].includes(key)) {
                    issues.push(`unknown regression condition "${key}" (should be one of: loops, last_end, soul_class, has_anchor, memories, origin)`);
                }
            });
            Object.keys(rule.memories || {}).forEach(key => {
                if(!["all", "any", "none"].includes(key) || !Array.isArray(rule.memories[key])) {
                    issues.push(`invalid regression memories "${key}" (should be all, any or none, each an array of memory keys)`);
                    return;
                }
                rule.memories[key].filter(memory_id => !memories[memory_id]).forEach(memory_id => {
                    issues.push(`non-existent memory "${memory_id}" in regression memories ${key}`);
                });
            });
            ["at_least", "at_most"].forEach(bound => {
                if(rule.loops && bound in rule.loops && !(Number.isInteger(rule.loops[bound]) && rule.loops[bound] >= 0)) {
                    issues.push(`invalid regression loops ${bound} "${rule.loops[bound]}" (should be a whole number of at least 0)`);
                }
                if(rule.soul_class && bound in rule.soul_class && !get_class_by_id(rule.soul_class[bound])) {
                    issues.push(`invalid regression soul_class ${bound} "${rule.soul_class[bound]}" (should be one of: ${monster_classes.map(c => c.id).join(", ")})`);
                }
            });
            ["yes", "not"].forEach(key => {
                if(rule.last_end?.[key] === undefined) {
                    return;
                }
                [rule.last_end[key]].flat().forEach(value => {
                    if(!["hourglass", "death", "none"].includes(value)) {
                        issues.push(`invalid regression last_end "${value}" (should be one of: hourglass, death, none)`);
                    }
                });
            });
            if(rule.origin !== undefined) {
                Object.keys(rule.origin).filter(key => !["yes", "not"].includes(key)).forEach(key => {
                    issues.push(`invalid regression origin "${key}" (should be yes or not)`);
                });
                ["yes", "not"].filter(key => rule.origin[key] !== undefined).forEach(key => {
                    [rule.origin[key]].flat().filter(value => !origins[value]).forEach(value => {
                        issues.push(`non-existent origin "${value}" in regression origin ${key} (should be one of: ${Object.keys(origins).join(", ")})`);
                    });
                });
            }
        }
        if(condition.weather) {
            const weather = condition.weather;
            Object.keys(weather).forEach(key => {
                if(!["raining", "rained_recently", "sandstorm", "ashfall", "gale", "temperature"].includes(key)) {
                    issues.push(`unknown weather condition "${key}" (should be one of: raining, rained_recently, sandstorm, ashfall, gale, temperature)`);
                }
            });
            ["raining", "rained_recently", "sandstorm", "ashfall", "gale"].forEach(key => {
                if(key in weather && typeof weather[key] !== "boolean") {
                    issues.push(`weather ${key} should be true or false, not "${weather[key]}"`);
                }
            });
            if("temperature" in weather) {
                const {min, max, ...rest} = weather.temperature || {};
                if(Object.keys(rest).length || (min === undefined && max === undefined)) {
                    issues.push(`weather temperature takes min and/or max, got ${JSON.stringify(weather.temperature)}`);
                }
                [min, max].filter(value => value !== undefined && typeof value !== "number").forEach(value => {
                    issues.push(`weather temperature bound "${value}" should be a number`);
                });
                if(typeof min === "number" && typeof max === "number" && min > max) {
                    issues.push(`weather temperature min ${min} is above max ${max}`);
                }
            }
        }
        if(condition.effect_groups) {
            const known_groups = new Set(Object.values(effect_templates).flatMap(effect => Object.keys(effect.group_tags || {})));
            Object.keys(condition.effect_groups).forEach(key => {
                if(!["active", "inactive"].includes(key)) {
                    issues.push(`unknown effect_groups condition "${key}" (should be active or inactive)`);
                    return;
                }
                [condition.effect_groups[key]].flat().filter(group => !known_groups.has(group)).forEach(group => {
                    issues.push(`effect_groups ${key} "${group}" is the group of no active effect`);
                });
            });
        }
        [["items_by_tag", item => tag => item.tags?.[tag]], ["items_by_material_type", item => type => item.material_type === type]].forEach(([key, matcher]) => {
            Object.keys(condition[key] || {}).forEach(value => {
                if(!Object.values(item_templates).some(item => matcher(item)(value))) {
                    issues.push(`${key} "${value}" matches no item`);
                }
                if(!(condition[key][value]?.count > 0)) {
                    issues.push(`${key} "${value}" needs a count above 0`);
                }
            });
        });
        if(condition.magic) {
            Object.keys(condition.magic).forEach(key => {
                if(!["awakened", "knows_spells", "lacks_spells", "full_mana"].includes(key)) {
                    issues.push(`unknown magic condition "${key}" (should be awakened, knows_spells, lacks_spells or full_mana)`);
                }
            });
            ["awakened", "full_mana"].filter(key => key in condition.magic && typeof condition.magic[key] !== "boolean").forEach(key => {
                issues.push(`magic ${key} should be true or false, not "${condition.magic[key]}"`);
            });
            ["knows_spells", "lacks_spells"].filter(key => key in condition.magic).forEach(key => {
                if(!Array.isArray(condition.magic[key])) {
                    issues.push(`magic ${key} should be an array of spell ids`);
                } else {
                    condition.magic[key].filter(spell_id => !spells[spell_id]).forEach(spell_id => {
                        issues.push(`non-existent spell "${spell_id}" in magic ${key}`);
                    });
                }
            });
        }
        if("money" in condition && !(typeof condition.money === "number" || typeof condition.money?.number === "number")) {
            issues.push(`money should be a number or {number, remove}, got ${JSON.stringify(condition.money)}`);
        }
        if(condition.world_events) {
            Object.keys(condition.world_events).forEach(key => {
                if(!["active", "inactive", "witnessed", "not_witnessed", "outcomes"].includes(key)) {
                    issues.push(`unknown world_events condition "${key}" (should be one of: active, inactive, witnessed, not_witnessed, outcomes)`);
                    return;
                }
                if(key === "outcomes") {
                    Object.keys(condition.world_events.outcomes || {}).forEach(event_id => {
                        if(!world_events[event_id]) {
                            issues.push(`non-existent world event "${event_id}" in world_events outcomes`);
                            return;
                        }
                        [condition.world_events.outcomes[event_id]].flat().filter(outcome_id => !world_events[event_id].getOutcome(outcome_id)).forEach(outcome_id => {
                            issues.push(`non-existent outcome "${outcome_id}" of world event "${event_id}" in world_events outcomes`);
                        });
                    });
                    return;
                }
                [condition.world_events[key]].flat().filter(event_id => !world_events[event_id]).forEach(event_id => {
                    issues.push(`non-existent world event "${event_id}" in world_events ${key}`);
                });
            });
        }
    });
    return issues;
}

/**
 * @param {Object} climate a region's or a place's climate (weather.js, W7 and W8)
 * @returns {Array} what is wrong with it, each a phrase that follows "has"
 */
function get_climate_issues(climate) {
    const issues = [];
    const {temperature, season_scale, day_scale, dry, always_rains, sandstorms, rain_events, ashfalls, ash_events, gales, gale_events, ...rest} = climate;
    Object.keys(rest).forEach(climate_key => {
        issues.push(`an unknown climate key "${climate_key}" (temperature, season_scale, day_scale, dry, always_rains, sandstorms, rain_events, ashfalls, ash_events, gales, gale_events)`);
    });
    //ash_events (W12) and gale_events (W13): world events during which ash falls, or a gale blows, without a pause
    [["ash_events", ash_events], ["gale_events", gale_events]].filter(([, list]) => list !== undefined).forEach(([name, list]) => {
        if(!Array.isArray(list) || list.some(id => !world_events[id])) {
            issues.push(`climate ${name} that aren't a list of world event ids: ${JSON.stringify(list)}`);
        }
    });
    //gales (W13): {cycle, share}, a gale for the first share of each cycle (minutes)
    if(gales !== undefined && !(Number.isInteger(gales?.cycle) && gales.cycle >= 60 && gales.share > 0 && gales.share < 1 && Object.keys(gales).length === 2)) {
        issues.push(`climate gales that need {cycle (whole minutes, at least 60), share (above 0, below 1)}, got ${JSON.stringify(gales)}`);
    }
    if(rain_events !== undefined && (!Array.isArray(rain_events) || rain_events.some(id => !world_events[id]) || !dry)) {
        issues.push(`climate rain_events that aren't a list of world event ids of a dry climate: ${JSON.stringify(rain_events)}`);
    }
    [["temperature", temperature], ["season_scale", season_scale], ["day_scale", day_scale]].filter(([, value]) => value !== undefined)
        .filter(([name, value]) => typeof value !== "number" || isNaN(value) || (name !== "temperature" && value < 0)).forEach(([name, value]) => {
            issues.push(`a climate ${name} that isn't a number${name === "temperature" ? "" : " of 0 or more"}: "${value}"`);
        });
    [["dry", dry], ["always_rains", always_rains]].filter(([, value]) => value !== undefined && typeof value !== "boolean").forEach(([name, value]) => {
        issues.push(`a climate ${name} that isn't true or false: "${value}"`);
    });
    if(dry && always_rains) {
        issues.push(`a climate that is both dry and always rainy`);
    }
    //sandstorms (W7) and ashfalls (W12) are tables of the same shape
    [["sandstorms", sandstorms], ["ashfalls", ashfalls]].filter(([, table]) => table).forEach(([name, table]) => {
        const {cycle, days, hours} = table;
        if(!Number.isInteger(cycle) || cycle < 1 || !Array.isArray(days) || !days.length
           || days.some(day => !Number.isInteger(day) || day < 0 || day >= cycle)
           || !hours || !(hours.from >= 0 && hours.from < hours.to && hours.to <= 24)) {
            issues.push(`climate ${name} that need {cycle, days (0 to cycle - 1), hours: {from, to} with from below to, within 0 to 24}, got ${JSON.stringify(table)}`);
        }
    });
    return issues;
}

function Verify_Game_Objects() {
    if(!playable_races[character.getBio()?.race]) {
        //dialogue texts can depend on the hero (race...), and some checks read the current location
        console.error("Verify_Game_Objects() needs a hero: create one (or load a save) and click Play first");
        return;
    }
    let results = [0,0];
    let overall_start_time = performance.now();
    let start_time = performance.now();
    let item_results = [0,0];
    console.log("Began verifying game objects.");
    console.log("Began verifying items.");
    for(const [key,item] of Object.entries(item_templates)){
        let has_issue = false;
        if(key !== item.id) {
            console.error(`Id mismatch: "${key}" - "${item.id}"`);
            has_issue = true;
        }
        if(item.tags.usable) {
            for(let i = 0; i < item.effects.length; i++) {
                if(!effect_templates[item.effects[i].effect]) {
                    console.error(`Effect "${item.effects[i].effect}" of item "${key}" is not defined in effect templates`);
                    has_issue = true;
                }
            }
        }

        if(item.stats) {
            Object.keys(item.stats).forEach(stat_key => {
                if(character.getBaseStats()[stat_key] === undefined) {
                    console.error(`Item "${key}" has a non-existent stat "${stat_key}"`);
                    has_issue = true;
                } else {
                    Object.keys(item.stats[stat_key]).forEach(stat_type_key => {
                        if(stat_type_key !== "multiplier" && stat_type_key !== "flat") {
                            console.error(`Item "${key}" has a non-existent stat type "${stat_type_key}" (should be 'multiplier' or 'flat')`);
                            has_issue = true;
                        }
                    });
                }
            })
        }
        /*
        if(item.effects) {
            for(let i = 0; i < item.effects.length; i++) {
                if(!effect_templates[item.effects[i].effect]) {
                    console.error(`Item "${key}" refers to a non-existent effect "${item.effects[i].effect}"`);
                    has_issue = true;
                }
            }
        }
        */
        if(item.value <= 0 && !item.tags.unsellable) {
            console.error(`Item "${key}" has a value of ${item.value}. This is not supported - items not marked as unsellable need to have value that is a positive integer.`);
            has_issue = true;
        }

        item_results[0]++;
        item_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    let end_time = performance.now();
    if(item_results[1] > 0) {
        console.log(`Finished verifying items in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${item_results[1]} out of ${item_results[0]}`);
    } else {
        console.log(`Finished verifying ${item_results[0]} items in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let skill_results = [0,0];
    console.log("Began verifying skills.");
    for(const [key,skill] of Object.entries(skills)){
        let has_issue = false;
        if(key !== skill.skill_id) {
            console.error(`Id mismatch: "${key}" - "${skill.skill_id}"`);
            has_issue = true;
        }

        if(skill.milestones) {
            Object.values(skill.milestones).forEach(milestone => {
                Object.keys(milestone).forEach(milestone_reward_type_key => {
                    if(milestone_reward_type_key !== "unlocks" && milestone_reward_type_key !== "stats" && milestone_reward_type_key !== "xp_multipliers") {
                        console.error(`Skill "${key}" has a milestone reward to a non-existent category of "${milestone_reward_type_key}"`);
                        has_issue = true;
                    } else {
                        if(milestone_reward_type_key === "unlocks"){
                            Object.keys(milestone[milestone_reward_type_key]).forEach(unlock_key => {
                                if(unlock_key !== "skills" && unlock_key !== "recipes" && unlock_key !== "quests" && unlock_key !== "stances" && unlock_key !== "spells") {
                                    console.error(`Skill "${key}" has a milestone reward in form of unlocking "${unlock_key}" which is not supported`);
                                    has_issue = true;
                                }
                            });
                            (milestone.unlocks.stances || []).forEach(stance_id => {
                                if(!stances[stance_id]) {
                                    console.error(`Skill "${key}" has a milestone unlocking a non-existent stance "${stance_id}"`);
                                    has_issue = true;
                                }
                            });
                            (milestone.unlocks.spells || []).forEach(spell_id => {
                                if(!spells[spell_id]) {
                                    console.error(`Skill "${key}" has a milestone unlocking a non-existent spell "${spell_id}"`);
                                    has_issue = true;
                                }
                            });
                            (milestone.unlocks.recipes || []).forEach(({category, subcategory, recipe_id}) => {
                                if(!recipes[category]?.[subcategory]?.[recipe_id]) {
                                    console.error(`Skill "${key}" has a milestone unlocking a non-existent recipe "${category}/${subcategory}/${recipe_id}"`);
                                    has_issue = true;
                                }
                            });
                        } else if(milestone_reward_type_key === "stats"){
                            Object.keys(milestone[milestone_reward_type_key]).forEach(stat_key => {
                                if(character.getBaseStats()[stat_key] === undefined) {
                                    console.error(`Skill "${key}" has a milestone reward for a non-existent stat "${stat_key}"`);
                                    has_issue = true;
                                }
                                Object.keys(milestone[milestone_reward_type_key][stat_key]).forEach(stat_type=>{
                                    if(stat_type !== "flat" && stat_type !== "multiplier") {
                                        console.error(`Skill "${key}" has a milestone reward to stats of wrong type "${stat_type}". Should be "flat" or "multiplier"`);
                                        has_issue = true;
                                    }
                                });
                            });
                        } else { //xp_multipliers
                            Object.keys(milestone[milestone_reward_type_key]).forEach(skill_key => {
                                if(skill_key !== "all" && skill_key !== "all_skill" && skill_key !== "hero" && !skills[skill_key]) {
                                    if(skill_key.includes("category_")) {
                                        if(!skill_categories[skill_key.replace("category_","")]) {
                                            has_issue = true;
                                            console.error(`Skill "${key}" has a milestone reward for a non-existent skill "${skill_key}"`);
                                        }
                                    } else {
                                        has_issue = true;
                                        console.error(`Skill "${key}" has a milestone reward for a non-existent skill "${skill_key}"`);
                                    }
                                }
                            });
                        }
                    }
                });
                /*
                if(character.base_stats[stat_key] === undefined) {
                    console.error(`Item "${key}" has a non-existent stat "${stat_key}"`);
                    has_issue = true;
                } else {
                    Object.keys(skill.stats[stat_key]).forEach(stat_type_key => {
                        if(stat_type_key !== "multiplier" && stat_type_key !== "flat") {
                            console.error(`Item "${key}" has a non-existent stat type "${stat_type_key}" (should be 'multiplier' or 'flat')`);
                            has_issue = true;
                        }
                    });
                }*/
            });
        }

        skill_results[0]++;
        skill_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(skill_results[1] > 0) {
        console.log(`Finished verifying skills in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${skill_results[1]} out of ${skill_results[0]}`);
    } else {
        console.log(`Finished verifying ${skill_results[0]} skills in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }


    start_time = performance.now();
    let location_results = [0,0];
    console.log("Began verifying locations.");
    for(const [key,location] of Object.entries(locations)){
        let has_issue = false;
        if(key !== location.id) {
            console.error(`Id mismatch: "${key}" - "${location.id}"`);
            has_issue = true;
        }
        if(location.tags["safe_zone"]) {
            for(let i = 0; i < location.npcs.length; i++) {
                try {
                    const npc = NPCRegistry.get(location.npcs[i]); //this can throw an error if npc doesn't exist, therefore try-catch

                    if(npc.tags.trader) {
                        if(!location.market_region) {
                            console.error(`Location "${key}" has at least one trader but no trade region assigned!`);
                            has_issue = true;
                        } else {
                            if(!market_region_mapping[location.market_region]) {
                                console.error(`Location "${key}" has market region "${location.market_region}" assigned, but no such region is present in region mapping!`);
                                has_issue = true;
                            }
                        }
                    }
                } catch(e) {
                    console.error(`Location "${key}" refers to a non-existent npc "${location.npcs[i]}"`);
                    has_issue = true;
                }
            }

            for(let i = 0; i < location.connected_locations.length; i++) {
                const connection = location.connected_locations[i];
                if(!connection.location) {
                    console.error(`Location "${key}" is connected to a non-existent location.`);
                    has_issue = true;
                    continue;
                }
                //ways with conditions or a toll (docs/world.md, W1)
                const way = `Location "${key}": the way to "${connection.location.id}"`;
                if(connection.alternative_conditions && (!connection.start_conditions || !Array.isArray(connection.alternative_conditions))) {
                    console.error(`${way} has alternative_conditions, which need to be an array and to go with start_conditions`);
                    has_issue = true;
                }
                if(connection.start_conditions) {
                    const issues = [connection.start_conditions, ...(Array.isArray(connection.alternative_conditions) ? connection.alternative_conditions : [])]
                                    .flatMap(conditions => verify_time_conditions([conditions]));
                    issues.forEach(issue => console.error(`${way} has ${issue}`));
                    if(issues.length) {
                        has_issue = true;
                    }
                    if(!connection.conditions_text) {
                        console.error(`${way} has start_conditions but no conditions_text to say what it needs`);
                        has_issue = true;
                    }
                    if(connection.location.is_challenge) {
                        console.error(`${way} has start_conditions, but it's a challenge, which takes its own start_conditions`);
                        has_issue = true;
                    }
                }
                if(connection.travel_cost !== undefined && (!Number.isInteger(connection.travel_cost) || connection.travel_cost <= 0)) {
                    console.error(`${way} needs a travel_cost that is a positive integer, but has "${connection.travel_cost}"`);
                    has_issue = true;
                }
                if(connection.travel_cost_waived) {
                    if(connection.travel_cost === undefined) {
                        console.error(`${way} has travel_cost_waived but no travel_cost`);
                        has_issue = true;
                    }
                    const issues = verify_time_conditions([connection.travel_cost_waived]);
                    issues.forEach(issue => console.error(`${way} has, in travel_cost_waived, ${issue}`));
                    if(issues.length) {
                        has_issue = true;
                    }
                }
            }
            if(location.housing?.rent) {
                const {price, nights} = location.housing.rent;
                if(!Number.isInteger(price) || price <= 0 || !Number.isInteger(nights) || nights <= 0) {
                    console.error(`Location "${key}" rents its bed with a price and a number of nights that should be positive integers, but has ${price} and ${nights}`);
                    has_issue = true;
                }
                if(location.property) {
                    console.error(`Location "${key}" is a property and an inn: a rented bed belongs to an inn`);
                    has_issue = true;
                }
            }
            //every place of the world is in a region of the atlas (data/regions.js)
            const region_id = get_location_region_id(location);
            if(!region_id) {
                console.error(`Location "${key}" has no region (SafeLocation's region, or its parent location's)`);
                has_issue = true;
            } else if(!regions[region_id]) {
                console.error(`Location "${key}" is in a non-existent region "${region_id}"`);
                has_issue = true;
            }
            //a climate of its own (W8, weather.js: Thunderhead isle's storm), shared by its zones
            if(location.climate) {
                get_climate_issues(location.climate).forEach(issue => {
                    console.error(`Location "${key}" has ${issue}`);
                    has_issue = true;
                });
            }
            //a gale that throws (W13, check_gale_throw() in main.js): {to: [ids of safe places], chance (above 0, at most 1), text}, on a gale place
            if(location.gale_throw !== undefined) {
                const {to, chance, text, ...rest} = location.gale_throw || {};
                if(Object.keys(rest).length) {
                    console.error(`Location "${key}" has unknown gale_throw keys: ${Object.keys(rest).join(", ")} (to, chance, text)`);
                    has_issue = true;
                }
                if(!Array.isArray(to) || to.length === 0 || to.some(id => !locations[id] || !locations[id].tags?.safe_zone)) {
                    console.error(`Location "${key}" has a gale_throw whose "to" isn't a list of ids of safe places: ${JSON.stringify(to)}`);
                    has_issue = true;
                }
                if(!(typeof chance === "number" && chance > 0 && chance <= 1)) {
                    console.error(`Location "${key}" has a gale_throw chance that isn't above 0 and at most 1: ${chance}`);
                    has_issue = true;
                }
                if(text !== undefined && typeof text !== "string") {
                    console.error(`Location "${key}" has a gale_throw text that isn't a string`);
                    has_issue = true;
                }
                if(!location.types?.some(type => type.type === "gale")) {
                    console.error(`Location "${key}" has a gale_throw but isn't a gale place (location type "gale"): nothing would throw the hero`);
                    has_issue = true;
                }
            }
            if(location.housing && !translations[language]?.[location.housing.text_to_sleep]) {
                console.error(`Location "${key}" has no translation provided for its sleeping text ("${location.housing.text_to_sleep}") for your chosen language "${language}"`);
                has_issue = true;
            }

            if(location.property) {
                const property = location.property;
                if(!locations[property.sold_at]) {
                    console.error(`Property "${key}" is sold at a non-existent location "${property.sold_at}"`);
                    has_issue = true;
                } else if(!locations[property.sold_at].tags["safe_zone"]) {
                    console.error(`Property "${key}" is sold at "${property.sold_at}", which is not a safe location`);
                    has_issue = true;
                }
                if(!Number.isInteger(property.price) || property.price <= 0) {
                    console.error(`Property "${key}" needs a price that is a positive integer, but has "${property.price}"`);
                    has_issue = true;
                }
                if(!location.housing && !location.crafting) {
                    console.error(`Property "${key}" has neither a bed nor a crafting station, so owning it gives nothing`);
                    has_issue = true;
                }
                const has_way_in = Object.values(locations).some(other => other.tags["safe_zone"] && other.connected_locations.some(connection => connection.location === location));
                const has_way_out = location.connected_locations.some(connection => connection.location?.connected_locations?.some(back => back.location === location));
                if(!has_way_in || !has_way_out) {
                    console.error(`Property "${key}" needs to be connected both ways to another location`);
                    has_issue = true;
                }
            }

            Object.keys(location.activities).forEach(activity_key => {
                if(!activities[location.activities[activity_key].activity_name]) {
                    console.error(`Location "${key}" refers to a non-existent activity "${location.activities[activity_key].activity_name}"`);
                    has_issue = true;
                }
                for(let i = 0; i < location.activities[activity_key].gained_resources?.resources?.length; i++) {
                    const resource = location.activities[activity_key].gained_resources.resources[i];
                    if(!item_templates[resource.name]) {
                        console.error(`Activity "${activity_key}" in location "${key}" refers to a non-existent item "${resource.name}"`);
                        has_issue = true;
                    }
                    if(resource.conditions) {
                        const issues = verify_time_conditions(resource.conditions);
                        issues.forEach(issue => console.error(`Resource "${resource.name}" of activity "${activity_key}" in location "${key}": ${issue}`));
                        if(issues.length > 0) {
                            has_issue = true;
                        }
                    }
                }   
            });
        } else if(location.tags["combat_zone"]) {

            if(location.parent_location == undefined) {
                console.error(`Combat location "${key}" refers to a non-existent parent"`);
                has_issue = true;
            }

            for(let i = 0; i < location.enemies_list?.length; i++) {
                if(!enemy_templates[location.enemies_list[i]]) {
                    console.error(`Location "${key}" refers to a non-existent enemy "${location.enemies_list[i]}"`);
                    has_issue = true;
                }
            }

            for(let i = 0; i < location.enemy_groups_list?.length; i++) {
                for(let j = 0; j < location.enemy_groups_list[i].enemies.length; j++) {
                    if(!enemy_templates[location.enemy_groups_list[i].enemies[j]]) {
                        console.error(`Location "${key}" refers to a non-existent enemy "${location.enemy_groups_list[i].enemies[j]}"`);
                        has_issue = true;
                    }
                }
            }

            //spawn tables (docs/bestiary.md, B2): weights, condition keys, and an entry that comes out whatever the conditions
            const spawn_entries = [...(location.enemy_spawns || []).map(spawn => ({spawn, text: `enemy "${spawn.enemy}"`})),
                ...(location.enemy_groups_list || []).map((group, index) => ({spawn: group, text: `enemy group ${index}`}))];
            spawn_entries.forEach(({spawn, text}) => {
                if(typeof spawn.weight !== "number" || !(spawn.weight > 0) || !Number.isFinite(spawn.weight)) {
                    console.error(`Location "${key}": the spawn weight of ${text} should be a number above 0, not "${spawn.weight}"`);
                    has_issue = true;
                }
                if(spawn.conditions) {
                    Object.keys(spawn.conditions).filter(condition_key => !spawn_condition_keys.includes(condition_key)).forEach(condition_key => {
                        console.error(`Location "${key}": the spawn of ${text} has the condition "${condition_key}", which spawns don't take (only ${spawn_condition_keys.join(", ")})`);
                        has_issue = true;
                    });
                    verify_time_conditions([spawn.conditions]).forEach(issue => {
                        console.error(`Location "${key}": the spawn of ${text} has ${issue}`);
                        has_issue = true;
                    });
                }
                if(spawn.conditions_text && !translations[language]?.[spawn.conditions_text]) {
                    console.error(`Location "${key}": the spawn of ${text} has no translation for its conditions_text "${spawn.conditions_text}"`);
                    has_issue = true;
                }
            });
            const unconditional = (spawn) => !spawn.conditions || !Object.keys(spawn.conditions).length;
            if(location.enemy_spawns?.length && !location.enemy_spawns.some(unconditional)) {
                console.error(`Location "${key}": every entry of its enemies_list has conditions, so nothing comes out when none holds`);
                has_issue = true;
            }
            if(location.enemy_groups_list?.length && location.is_enemy_groups_list_random && !location.enemy_groups_list.some(unconditional)) {
                console.error(`Location "${key}": every group of its enemy_groups_list has conditions, so nothing comes out when none holds`);
                has_issue = true;
            }
            if(location.enemy_groups_list?.length && !location.is_enemy_groups_list_random && location.enemy_groups_list.some(group => !unconditional(group))) {
                console.error(`Location "${key}": its enemy groups come in order, so they can't have conditions`);
                has_issue = true;
            }

            if(location.first_reward) {
                if(!verify_rewards(location.first_reward, "location", key)){
                    //has_issue = true;
                }
            }
            if(location.repeatable_reward) {
                if(!verify_rewards(location.repeatable_reward, "location", key)){
                    has_issue = true;
                }
            }
            if(location.rewards_with_clear_requirement) {
                for(let i = 0; i < location.rewards_with_clear_requirement.length; i++) {
                    if(!verify_rewards(location.rewards_with_clear_requirement[i], "location", key)){
                        has_issue = true;
                    }
                }
            }

            //zone guardians: souls of the first clear, and fights in several phases
            if(location.first_clear_soul_multiplier !== undefined
                && !(typeof location.first_clear_soul_multiplier === "number" && location.first_clear_soul_multiplier > 0)) {
                console.error(`Location "${key}" has an invalid first_clear_soul_multiplier "${location.first_clear_soul_multiplier}" (a number above 0)`);
                has_issue = true;
            }
            if(location.resets_progress_on_leave && !(location.enemy_count > 1)) {
                console.error(`Location "${key}" starts its groups over when left, but its clear takes a single group, so it makes no difference`);
                has_issue = true;
            }
            //broken time (W14): the last fight won is taken back when the hero leaves
            if(location.replays_last_fight && (!(location.enemy_count > 1) || location.is_challenge || location.resets_progress_on_leave || location.is_dungeon)) {
                console.error(`Location "${key}" replays its last fight when left, which needs a zone of several fights that isn't a challenge, the Undercroft or one that starts over`);
                has_issue = true;
            }
        }

        //actions with a price (W11: the second gate)
        Object.entries(location.actions || {}).forEach(([action_key, action]) => {
            if(action.price) {
                get_price_issues(action.price).forEach(issue => {
                    console.error(`Action "${action_key}" in location "${key}" has ${issue}`);
                    has_issue = true;
                });
            }
        });
        //no day or night in a timeless region (W11, the Underdeep): nothing of its places may read the hour, the season, the day or the moon
        if(is_timeless_place(location)) {
            get_timeless_issues(location).forEach(issue => {
                console.error(`Location "${key}" is in a timeless region, but ${issue}`);
                has_issue = true;
            });
        }

        location_results[0]++;
        location_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(location_results[1] > 0) {
        console.log(`Finished verifying locations in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${location_results[1]} out of ${location_results[0]}`);
    } else {
        console.log(`Finished verifying ${location_results[0]} locations in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let enemy_results = [0,0];
    console.log("Began verifying enemies.");
    for(const [key,enemy] of Object.entries(enemy_templates)){
        let has_issue = false;
        if(key !== enemy.id) {
            console.error(`Id mismatch: "${key}" - "${enemy.id}"`);
            has_issue = true;
        }

        for(let i = 0; i < enemy.loot_list.length; i++) {
            if(!item_templates[enemy.loot_list[i].item_name]) {
                console.error(`Enemy "${key}" refers to a non-existent item "${enemy.loot_list[i].item_name}"`);
                has_issue = true;
            }
        }

        if(!Number.isInteger(enemy.rank) || enemy.rank < 1 || enemy.rank > max_monster_rank) {
            console.error(`Enemy "${key}" has an invalid rank "${enemy.rank}"; it needs a whole number from 1 (F−) to ${max_monster_rank} (S+), `
                        + `which gives its monster class, its sub-tier and its souls (data/monster_classes.js)`);
            has_issue = true;
        }

        //families (docs/bestiary.md, B1): every bestiary enemy has a known one
        if(enemy.family !== undefined && !enemy_families[enemy.family]) {
            console.error(`Enemy "${key}" has a non-existent family "${enemy.family}" (should be one of: ${Object.keys(enemy_families).join(", ")})`);
            has_issue = true;
        } else if(enemy.add_to_bestiary && !enemy.family) {
            console.error(`Enemy "${key}" is in the bestiary but has no family (one of: ${Object.keys(enemy_families).join(", ")})`);
            has_issue = true;
        }

        //traits (docs/bestiary.md, B2): known ids, once each; a venomous one poisons through its on_hit
        if(!Array.isArray(enemy.traits)) {
            console.error(`Enemy "${key}" has traits that aren't an array of trait ids`);
            has_issue = true;
        } else {
            enemy.traits.forEach((trait_id, index) => {
                if(!enemy_traits[trait_id]) {
                    console.error(`Enemy "${key}" has a non-existent trait "${trait_id}" (should be one of: ${Object.keys(enemy_traits).join(", ")})`);
                    has_issue = true;
                } else if(enemy.traits.indexOf(trait_id) !== index) {
                    console.error(`Enemy "${key}" has the trait "${trait_id}" twice`);
                    has_issue = true;
                }
            });
            if(enemy.traits.includes("venomous") && !enemy.has_on_hit) {
                console.error(`Enemy "${key}" is venomous but has no on_hit to poison with`);
                has_issue = true;
            }
            //traits with conditions (B4): one of its traits, with the condition keys of a spawn
            Object.keys(enemy.trait_conditions || {}).forEach(trait_id => {
                const conditions = enemy.trait_conditions[trait_id];
                if(!enemy.traits.includes(trait_id)) {
                    console.error(`Enemy "${key}" has conditions for the trait "${trait_id}", which it doesn't have`);
                    has_issue = true;
                }
                if(!conditions || typeof conditions !== "object" || !Object.keys(conditions).length) {
                    console.error(`Enemy "${key}" has empty conditions for its trait "${trait_id}"`);
                    has_issue = true;
                    return;
                }
                Object.keys(conditions).filter(condition_key => !spawn_condition_keys.includes(condition_key)).forEach(condition_key => {
                    console.error(`Enemy "${key}" has the condition "${condition_key}" on its trait "${trait_id}", which traits don't take (only ${spawn_condition_keys.join(", ")})`);
                    has_issue = true;
                });
                verify_time_conditions([conditions]).forEach(issue => {
                    console.error(`Enemy "${key}": the conditions of its trait "${trait_id}" have ${issue}`);
                    has_issue = true;
                });
            });
        }
        if(enemy.habits !== undefined && (typeof enemy.habits !== "string" || !enemy.habits.length)) {
            console.error(`Enemy "${key}" has habits that aren't a text`);
            has_issue = true;
        }

        //what the hero remembers of the fight, shown in the bestiary with the memory
        if(enemy.memory_note) {
            if(!memories[enemy.memory_note.memory]) {
                console.error(`Enemy "${key}" has a bestiary note for a non-existent memory "${enemy.memory_note.memory}"`);
                has_issue = true;
            }
            if(!translations[language]?.[enemy.memory_note.text]) {
                console.error(`Enemy "${key}" has no translation provided for its bestiary note ("${enemy.memory_note.text}") for your chosen language "${language}"`);
                has_issue = true;
            }
        }

        //every bestiary enemy comes out in at least one combat zone (the unicorn had a template and no zone before B2)
        if(enemy.add_to_bestiary) {
            const is_spawned = Object.values(locations).some(location => location.tags?.["combat_zone"]
                && [...(location.enemies_list || []), ...(location.enemy_groups_list || []).flatMap(group => group.enemies)].includes(key));
            if(!is_spawned) {
                console.error(`Enemy "${key}" is in the bestiary, but no combat zone spawns it`);
                has_issue = true;
            }
        }

        //a zone guardian is fought in a ChallengeZone that gives the guardian's souls on its first clear; the guardians of the Undercroft's
        //landings (docs/world.md, W4) are fought there, and checked below with the dungeon
        if(enemy.tags.guardian && !strata.some(stratum => stratum.guardian === key)) {
            const zones = Object.values(locations).filter(location => location.is_challenge
                && [...(location.enemies_list || []), ...(location.enemy_groups_list || []).flatMap(group => group.enemies)].includes(key));
            if(!zones.length) {
                console.error(`Guardian "${key}" isn't fought in any challenge zone`);
                has_issue = true;
            } else if(zones.some(zone => zone.first_clear_soul_multiplier !== config.guardian_soul_multiplier)) {
                console.error(`Guardian "${key}" is fought in a zone whose first_clear_soul_multiplier isn't config.guardian_soul_multiplier`);
                has_issue = true;
            }
        }

        enemy_results[0]++;
        enemy_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    //at least config.bestiary_min_per_class farmable creatures in each class (docs/bestiary.md, B6): bestiary creatures, guardians left
    //out, that a combat zone (not a challenge) spawns whatever the conditions
    {
        const farmable = new Set(Object.values(locations).filter(location => location.tags?.["combat_zone"] && !location.is_challenge && !location.is_dungeon)
                                                       .flatMap(location => location.get_farmable_enemy_ids?.() || []));
        monster_classes.forEach(monster_class => {
            const count = Object.keys(enemy_templates).filter(key => enemy_templates[key].add_to_bestiary && !enemy_templates[key].tags.guardian
                                                                   && farmable.has(key) && get_monster_class(enemy_templates[key].rank) === monster_class).length;
            if(count < config.bestiary_min_per_class) {
                console.error(`Class ${monster_class.id} has ${count} farmable creatures in the bestiary, fewer than config.bestiary_min_per_class (${config.bestiary_min_per_class})`);
                enemy_results[1]++;
                results[1]++;
            }
        });
    }
    //weaknesses (enemy_weaknesses.js, docs/bestiary.md B7): every family has an entry with a weakness and a resistance, of real kinds;
    //the kinds of blows are the weapon types (but wands and staffs, whose blows are magic); a creature's own entries differ from its family
    {
        const weakness_issue = (message) => {
            console.error(message);
            enemy_results[1]++;
            results[1]++;
        };
        const check_entries = (owner, entries) => {
            Object.keys(entries || {}).forEach(kind => {
                if(!damage_kinds[kind]) {
                    weakness_issue(`${owner} has a weakness of an unknown kind of damage "${kind}"`);
                }
                if(!weakness_levels.includes(entries[kind])) {
                    weakness_issue(`${owner} has an unknown weakness level "${entries[kind]}" for "${kind}" (one of ${weakness_levels.join(", ")})`);
                }
            });
        };
        Object.keys(enemy_families).forEach(family_id => {
            const entries = family_weaknesses[family_id];
            if(!entries) {
                weakness_issue(`Family "${family_id}" has no entry in family_weaknesses`);
                return;
            }
            check_entries(`Family "${family_id}"`, entries);
            if(!Object.values(entries).includes("weak") || !Object.values(entries).includes("resists")) {
                weakness_issue(`Family "${family_id}" should be weak to a kind of damage and resist another`);
            }
        });
        Object.keys(family_weaknesses).filter(family_id => !enemy_families[family_id]).forEach(family_id => weakness_issue(`family_weaknesses has an unknown family "${family_id}"`));
        Object.keys(damage_kinds).filter(kind => !damage_kinds[kind].element && !weapon_types.includes(kind)).forEach(kind => weakness_issue(`Damage kind "${kind}" is neither an element nor a weapon type`));
        weapon_types.filter(type => !damage_kinds[type] && type !== "wand" && type !== "staff").forEach(type => weakness_issue(`Weapon type "${type}" is not a kind of damage of enemy_weaknesses.js`));
        Object.keys(enemy_templates).forEach(key => {
            const enemy = enemy_templates[key];
            if(typeof enemy.weaknesses !== "object" || enemy.weaknesses === null || Array.isArray(enemy.weaknesses)) {
                weakness_issue(`Enemy "${key}" has weaknesses that aren't an object`);
                return;
            }
            check_entries(`Enemy "${key}"`, enemy.weaknesses);
            const family = family_weaknesses[enemy.family] || {};
            Object.keys(enemy.weaknesses).filter(kind => (enemy.weaknesses[kind] === "neutral" ? undefined : enemy.weaknesses[kind]) === family[kind]).forEach(kind => {
                weakness_issue(`Enemy "${key}" repeats its family's weakness for "${kind}": list only where it differs`);
            });
            if(Object.keys(enemy.weaknesses).length && !has_own_weaknesses(enemy)) {
                weakness_issue(`Enemy "${key}" has weaknesses that don't differ from its family's`);
            }
        });
        if(!(config.weakness_damage_multiplier > 1)) {
            weakness_issue(`config.weakness_damage_multiplier should be above 1, not "${config.weakness_damage_multiplier}"`);
        }
        if(!(config.resistance_damage_multiplier > 0 && config.resistance_damage_multiplier < 1)) {
            weakness_issue(`config.resistance_damage_multiplier should be between 0 and 1, not "${config.resistance_damage_multiplier}"`);
        }
        if(!(Number.isInteger(enemy_traits.regenerates.fire_stop_actions) && enemy_traits.regenerates.fire_stop_actions > 0)) {
            weakness_issue(`enemy_traits.regenerates.fire_stop_actions should be a whole number above 0`);
        }
    }
    end_time = performance.now();
    if(enemy_results[1] > 0) {
        console.log(`Finished verifying enemies in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${enemy_results[1]} out of ${enemy_results[0]}`);
    } else {
        console.log(`Finished verifying ${enemy_results[0]} in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let trader_results = [0,0];
    console.log("Began verifying traders and inventory templates.");
    for(const [key, ] of Object.entries(traders)) {
        let has_issue = false;
        const template = inventory_templates[traders[key].inventory_template];

        if(!template) {
            has_issue = true;
            console.error(`Trader "${key}" uses non-existent inventory template "${traders[key].inventory_template}"`);
        } else {
            for(let i = 0; i < template.length; i++) {
                //trade item groups and items aren't in availabilities, so their conditions are checked here
                [template[i], ...template[i].items].forEach((trade_entry, entry_index) => {
                    const availability = trade_entry.getAvailabilityComponent();
                    ["display_conditions", "start_conditions"].forEach(conditions_key => {
                        const conditions = [availability[conditions_key] || []].flat(Infinity).filter(condition => condition && typeof condition === "object");
                        verify_time_conditions(conditions).forEach(issue => {
                            has_issue = true;
                            const entry_name = entry_index === 0 ? `group ${i}` : `item "${trade_entry.item_name}" of group ${i}`;
                            console.error(`Inventory template "${traders[key].inventory_template}": ${entry_name} has ${issue} in its ${conditions_key}`);
                        });
                    });
                });
                for(let j = 0; j < template[i].items.length; j++) {
                    if(!item_templates[template[i].items[j].item_name]) {
                        has_issue = true;
                        console.error(`Inventory template "${traders[key].inventory_template}" uses non-existent item "${template[i].items[j].item_name}"`);
                    }
                }
            }
        }

        trader_results[0]++;
        trader_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(trader_results[1] > 0) {
        console.log(`Finished verifying traders in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${trader_results[1]} out of ${trader_results[0]}`);
    } else {
        console.log(`Finished verifying ${trader_results[0]} traders in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let region_results = [0,0];
    console.log("Began verifying regions.");
    for(const [key, region] of Object.entries(regions)) {
        let has_issue = false;
        if(region.id !== key) {
            console.error(`Region "${key}" has the id "${region.id}"`);
            has_issue = true;
        }
        ["name", "description"].forEach(text_key => {
            if(!translations[language]?.[region[text_key]]) {
                console.error(`Region "${key}" has no translation for its ${text_key} "${region[text_key]}"`);
                has_issue = true;
            }
        });
        const places = get_region_locations(key);
        if(!places.length) {
            console.error(`Region "${key}" has no locations`);
            has_issue = true;
        }
        const hub = locations[region.hub];
        if(!hub || !hub.tags["safe_zone"] || get_location_region_id(hub) !== key) {
            console.error(`Region "${key}" needs a hub that is a safe location of the region, but has "${region.hub}"`);
            has_issue = true;
        }
        const from = get_class_by_id(region.classes?.from);
        const to = get_class_by_id(region.classes?.to);
        if(!from || !to || from.index > to.index) {
            console.error(`Region "${key}" needs classes {from, to} that are monster classes, from the lower one, but has ${JSON.stringify(region.classes)}`);
            has_issue = true;
        } else {
            //the creatures of its combat zones (challenges and story fights left out) are inside its classes
            //(a deep secret found by exploring, docs/world.md W2, is above them on purpose: it's for a later life)
            places.filter(location => location.tags["combat_zone"] && !location.is_challenge && !location.is_deep_secret).forEach(zone => {
                const enemy_ids = [...(zone.enemies_list || []), ...(zone.enemy_groups_list || []).flatMap(group => group.enemies)];
                [...new Set(enemy_ids)].filter(enemy_id => enemy_templates[enemy_id]).forEach(enemy_id => {
                    const monster_class = get_monster_class(enemy_templates[enemy_id].rank);
                    if(monster_class.index < from.index || monster_class.index > to.index) {
                        console.error(`Region "${key}" is of classes ${region.classes.from} to ${region.classes.to}, but "${enemy_id}" of "${zone.id}" is of class ${monster_class.id}`);
                        has_issue = true;
                    }
                });
            });
        }
        if(region.first_visit_souls && !places.some(location => location.tags["combat_zone"] && !location.is_challenge)) {
            console.error(`Region "${key}" gives souls on its first visit, but has no combat zone whose creatures would set them`);
            has_issue = true;
        }
        (region.achievements || []).filter(achievement_id => !achievements[achievement_id]).forEach(achievement_id => {
            console.error(`Region "${key}" lists a non-existent achievement "${achievement_id}"`);
            has_issue = true;
        });
        if(region.charted_memory && !memories[region.charted_memory]) {
            console.error(`Region "${key}" has a non-existent charted_memory "${region.charted_memory}"`);
            has_issue = true;
        }
        //its climate (W7, weather.js)
        if(region.climate) {
            get_climate_issues(region.climate).forEach(issue => {
                console.error(`Region "${key}" has ${issue}`);
                has_issue = true;
            });
        }
        //broken time (W14): the clock of a timeless region, and the bonuses of schools of magic in its places
        if(region.clock_text && (!region.timeless || !translations[language]?.[region.clock_text])) {
            console.error(`Region "${key}" has a clock_text "${region.clock_text}" that ${region.timeless ? "has no translation" : "only a timeless region shows"}`);
            has_issue = true;
        }
        Object.entries(region.school_bonuses || {}).forEach(([school, bonus]) => {
            if(!Object.values(spells).some(spell => spell.school === school)) {
                console.error(`Region "${key}" has school_bonuses for "${school}", which is no school of spells`);
                has_issue = true;
            }
            const {mana_cost, power, duration, ...rest} = bonus || {};
            Object.keys(rest).forEach(bonus_key => {
                console.error(`Region "${key}" has an unknown school bonus "${bonus_key}" for ${school} (mana_cost, power, duration)`);
                has_issue = true;
            });
            Object.entries({mana_cost, power, duration}).filter(([, value]) => value !== undefined && !(typeof value === "number" && value > 0)).forEach(([name, value]) => {
                console.error(`Region "${key}" has a ${school} ${name} multiplier "${value}" that isn't a number above 0`);
                has_issue = true;
            });
        });
        region_results[0]++;
        region_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    //a region's hook that gave an id already taken another object (data/regions/index.js, run_region_hooks()): what was there is lost
    region_overwrites.forEach(overwrite => {
        console.error(`${overwrite}, which was already there: give it another id`);
        region_results[1]++;
        results[1]++;
    });
    if(!Number.isFinite(config.region_first_visit_soul_multiplier) || config.region_first_visit_soul_multiplier < 0) {
        console.error(`config.region_first_visit_soul_multiplier should be a number of at least 0`);
        region_results[1]++;
        results[1]++;
    }
    end_time = performance.now();
    if(region_results[1] > 0) {
        console.log(`Finished verifying regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${region_results[1]} out of ${region_results[0]}`);
    } else {
        console.log(`Finished verifying ${region_results[0]} regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let exploration_results = [0,0];
    console.log("Began verifying exploration.");
    {
        //docs/world.md, W2: the sites are safe places that can be explored, and each discovery gives something real
        Object.keys(exploration_sites).forEach(location_id => {
            const location = locations[location_id];
            if(!location || !location.tags?.["safe_zone"]) {
                console.error(`Exploration site "${location_id}" isn't an existing safe location`);
                exploration_results[1]++;
            } else if(!location.activities?.["exploring"]) {
                console.error(`Exploration site "${location_id}" has no "exploring" activity`);
                exploration_results[1]++;
            }
        });
        Object.values(discoveries).forEach(discovery => {
            let has_issue = false;
            const where = `Discovery "${discovery.id}" (${discovery.location_id})`;
            const location = locations[discovery.location_id];
            if(!discovery.name) {
                console.error(`${where} has no name`);
                has_issue = true;
            }
            if(!discovery_kinds.includes(discovery.kind)) {
                console.error(`${where} has an unknown kind "${discovery.kind}" (should be one of ${discovery_kinds.join(", ")})`);
                has_issue = true;
            } else if(discovery.kind === "location") {
                //(whether what a discovery opens starts locked can't be told from a game under way: "Remembered paths" keeps it open)
                const target = locations[discovery.target];
                if(!target) {
                    console.error(`${where} targets a non-existent location "${discovery.target}"`);
                    has_issue = true;
                } else if(!location?.connected_locations?.some(connection => connection.location?.id === target.id)) {
                    console.error(`${where} opens "${discovery.target}", which isn't connected to the site`);
                    has_issue = true;
                }
            } else if(discovery.kind === "resource") {
                const activity = location?.activities?.[discovery.target];
                if(!activity) {
                    console.error(`${where} targets a non-existent activity "${discovery.target}" of its site`);
                    has_issue = true;
                } else if(activities[activity.activity_name]?.type !== "GATHERING") {
                    console.error(`${where} targets "${discovery.target}", which isn't a gathering`);
                    has_issue = true;
                }
            } else if(discovery.kind === "item") {
                if(!Array.isArray(discovery.target) || !discovery.target.length) {
                    console.error(`${where} is an item discovery without a list of items`);
                    has_issue = true;
                } else {
                    discovery.target.filter(entry => !item_templates[entry?.item] || !(entry.count >= 1)).forEach(entry => {
                        console.error(`${where} gives a non-existent item or a bad count: ${JSON.stringify(entry)}`);
                        has_issue = true;
                    });
                }
            } else if(discovery.kind === "textline") {
                const dialogue = dialogues[discovery.target?.dialogue];
                if(!dialogue || !Array.isArray(discovery.target.lines) || !discovery.target.lines.length) {
                    console.error(`${where} targets a non-existent dialogue "${discovery.target?.dialogue}", or no lines`);
                    has_issue = true;
                } else {
                    discovery.target.lines.forEach(line => {
                        if(!dialogue.textlines[line]) {
                            console.error(`${where} targets a non-existent textline "${line}" of "${discovery.target.dialogue}"`);
                            has_issue = true;
                        }
                    });
                }
            } else if(discovery.kind === "lore" && !discovery.text) {
                console.error(`${where} is lore without a text`);
                has_issue = true;
            }
            if(!(Number.isFinite(discovery.effort) && discovery.effort > 0)) {
                console.error(`${where} has an invalid effort "${discovery.effort}" (minutes, more than 0)`);
                has_issue = true;
            }
            if(discovery.conditions) {
                if(!discovery.conditions_text) {
                    console.error(`${where} has conditions but no conditions_text`);
                    has_issue = true;
                }
                verify_time_conditions([discovery.conditions]).forEach(issue => {
                    console.error(`${where} has ${issue}`);
                    has_issue = true;
                });
            }
            if(discovery.rewards && Object.keys(discovery.rewards).length && !verify_rewards(discovery.rewards, "discovery", discovery.id)) {
                has_issue = true;
            }
            exploration_results[0]++;
            exploration_results[1] += has_issue;
        });
        [["charted_effort_share", 0, 1], ["exploration_dark_multiplier", 0, 1], ["exploration_rain_multiplier", 0, 1]].forEach(([key, min, max]) => {
            if(!(config[key] > min && config[key] <= max)) {
                console.error(`config.${key} should be a number above ${min} and at most ${max}`);
                exploration_results[1]++;
            }
        });
        if(!(Number.isInteger(config.cartographer_discoveries) && config.cartographer_discoveries >= 1 && config.cartographer_discoveries <= Object.keys(discoveries).length)) {
            console.error(`config.cartographer_discoveries should be a whole number from 1 to the number of discoveries (${Object.keys(discoveries).length})`);
            exploration_results[1]++;
        }
    }
    results[0] += exploration_results[0];
    results[1] += exploration_results[1];
    end_time = performance.now();
    if(exploration_results[1] > 0) {
        console.log(`Finished verifying exploration in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${exploration_results[1]} issue(s) in ${exploration_results[0]} discoveries`);
    } else {
        console.log(`Finished verifying ${exploration_results[0]} discoveries in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let travel_results = [0,0];
    console.log("Began verifying passages, waystones and milestones.");
    {
        //docs/world.md, W3: passages run between two safe places on a timetable
        Object.keys(passages).forEach(passage_id => {
            const passage = passages[passage_id];
            const where = `Passage "${passage_id}"`;
            let has_issue = false;
            if(passage.id !== passage_id) {
                console.error(`${where} has a mismatched id "${passage.id}"`);
                has_issue = true;
            }
            if(!passage.name) {
                console.error(`${where} has no name`);
                has_issue = true;
            }
            if(!passage_kinds[passage.kind]) {
                console.error(`${where} has an unknown kind "${passage.kind}" (should be one of ${Object.keys(passage_kinds).join(", ")})`);
                has_issue = true;
            }
            ["from", "to"].forEach(end => {
                if(!locations[passage[end]] || !locations[passage[end]].tags?.["safe_zone"]) {
                    console.error(`${where} has "${passage[end]}" as its ${end}, which isn't an existing safe location`);
                    has_issue = true;
                }
            });
            if(passage.from === passage.to) {
                console.error(`${where} goes from a place to itself`);
                has_issue = true;
            }
            if(!(Number.isFinite(passage.duration) && passage.duration > 0)) {
                console.error(`${where} has an invalid duration "${passage.duration}" (minutes, more than 0)`);
                has_issue = true;
            }
            if(!(Number.isFinite(passage.fare) && passage.fare >= 0)) {
                console.error(`${where} has an invalid fare "${passage.fare}" (money, at least 0)`);
                has_issue = true;
            }
            passage.departures.days_of_week.forEach(day => {
                if(!week_days.includes(day)) {
                    console.error(`${where} leaves on an unknown day "${day}" (should be one of ${week_days.join(", ")})`);
                    has_issue = true;
                }
            });
            if(!passage.departures.hours.length) {
                console.error(`${where} has no departure hours`);
                has_issue = true;
            }
            passage.departures.hours.forEach(hour => {
                if(!(Number.isFinite(hour) && hour >= 0 && hour < 24)) {
                    console.error(`${where} leaves at an invalid hour "${hour}" (from 0 to under 24)`);
                    has_issue = true;
                }
            });
            if(passage.conditions) {
                if(!passage.conditions_text) {
                    console.error(`${where} has conditions but no conditions_text`);
                    has_issue = true;
                }
                verify_time_conditions([passage.conditions]).forEach(issue => {
                    console.error(`${where} has ${issue}`);
                    has_issue = true;
                });
            }
            travel_results[0]++;
            travel_results[1] += has_issue;
        });
        //waystones stand in safe places, and what attuning asks for is valid
        Object.keys(waystones).forEach(location_id => {
            const waystone = waystones[location_id];
            const where = `Waystone of "${location_id}"`;
            let has_issue = false;
            if(!locations[location_id] || !locations[location_id].tags?.["safe_zone"]) {
                console.error(`${where} isn't in an existing safe location`);
                has_issue = true;
            }
            if(waystone.location_id !== location_id || !waystone.name) {
                console.error(`${where} has a mismatched location id "${waystone.location_id}" or no name`);
                has_issue = true;
            }
            if(waystone.attune_conditions) {
                verify_time_conditions([waystone.attune_conditions]).forEach(issue => {
                    console.error(`${where} has ${issue}`);
                    has_issue = true;
                });
            }
            travel_results[0]++;
            travel_results[1] += has_issue;
        });
        if(!get_class_by_id(config.waystone_soul_class)) {
            console.error(`config.waystone_soul_class "${config.waystone_soul_class}" isn't a monster class`);
            travel_results[1]++;
        }
        [["waystep_mana_cost", 0], ["waystep_minutes", 0], ["seasoned_traveller_passages", 1]].forEach(([key, min]) => {
            if(!(Number.isFinite(config[key]) && config[key] >= min)) {
                console.error(`config.${key} should be a number of at least ${min}`);
                travel_results[1]++;
            }
        });
        //a milestone is a safe place connected both ways with the places it's on the road to
        Object.values(locations).filter(location => location.milestone_of).forEach(location => {
            const where = `Milestone "${location.id}"`;
            let has_issue = false;
            if(!location.tags?.["safe_zone"]) {
                console.error(`${where} isn't a safe location`);
                has_issue = true;
            }
            location.milestone_of.forEach(location_id => {
                const target = locations[location_id];
                if(!target) {
                    console.error(`${where} is on the road to a non-existent location "${location_id}"`);
                    has_issue = true;
                } else if(!location.connected_locations.some(connection => connection.location === target)
                       || !target.connected_locations?.some(connection => connection.location === location)) {
                    console.error(`${where} isn't connected both ways with "${location_id}"`);
                    has_issue = true;
                }
            });
            travel_results[0]++;
            travel_results[1] += has_issue;
        });
    }
    results[0] += travel_results[0];
    results[1] += travel_results[1];
    end_time = performance.now();
    if(travel_results[1] > 0) {
        console.log(`Finished verifying passages, waystones and milestones in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${travel_results[1]} issue(s) in ${travel_results[0]} of them`);
    } else {
        console.log(`Finished verifying ${travel_results[0]} passages, waystones and milestones in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let dungeon_results = [0,0];
    console.log("Began verifying the Undercroft.");
    {
        //docs/world.md, W4: ten strata of ten floors, each with its location types, its denizen and the guardian of its landing
        const dungeon_issue = (message) => {
            console.error(message);
            dungeon_results[1]++;
        };
        if(strata.length * floors_per_stratum !== dungeon_floor_count) {
            dungeon_issue(`The Undercroft has ${strata.length} strata of ${floors_per_stratum} floors, but ${dungeon_floor_count} floors`);
        }
        const dungeon_only = new Set(strata.flatMap(stratum => [stratum.denizen, stratum.guardian]));
        strata.forEach((stratum, index) => {
            dungeon_results[0]++;
            const where = `Stratum "${stratum.id}" of the Undercroft`;
            const first_rank = Math.round(get_floor_rank(index * floors_per_stratum + 1));
            const landing_rank = Math.round(get_floor_rank((index + 1) * floors_per_stratum));
            if(!stratum.description) {
                dungeon_issue(`${where} has no description`);
            }
            if(!stratum.types.length) {
                dungeon_issue(`${where} has no location types`);
            }
            stratum.types.forEach(type => {
                if(!location_types[type.type]?.stages?.[type.stage || 1]) {
                    dungeon_issue(`${where} has an unknown location type "${type.type}" (stage ${type.stage})`);
                }
                if(!(type.xp_gain > 0)) {
                    dungeon_issue(`${where} has no xp gain for its type "${type.type}"`);
                }
            });
            const denizen = enemy_templates[stratum.denizen];
            if(!denizen) {
                dungeon_issue(`${where} has a non-existent denizen "${stratum.denizen}"`);
            } else {
                if(denizen.tags.guardian || !denizen.add_to_bestiary) {
                    dungeon_issue(`${where} has a denizen "${stratum.denizen}" that is a guardian or not in the bestiary`);
                }
                if(denizen.rank < first_rank || denizen.rank > landing_rank) {
                    dungeon_issue(`${where}: its denizen "${stratum.denizen}" has the rank ${denizen.rank}, outside the ranks of its floors (${first_rank} to ${landing_rank})`);
                }
            }
            const guardian = enemy_templates[stratum.guardian];
            if(!guardian) {
                dungeon_issue(`${where} has a non-existent guardian "${stratum.guardian}"`);
            } else {
                if(!guardian.tags.guardian || !guardian.add_to_bestiary) {
                    dungeon_issue(`${where} has a guardian "${stratum.guardian}" without the tag "guardian", or not in the bestiary`);
                }
                if(guardian.rank !== landing_rank) {
                    dungeon_issue(`${where}: its guardian "${stratum.guardian}" has the rank ${guardian.rank}, not the rank of its landing (${landing_rank})`);
                }
            }
            stratum.chest.forEach(entry => {
                if(!item_templates[entry.item] || !(entry.count >= 1)) {
                    dungeon_issue(`${where} has a chest with a non-existent item "${entry.item}" or no count`);
                }
            });
        });
        //what the strata hold is found only there, and every floor has something to fight
        Object.values(locations).filter(location => location.tags?.combat_zone && !location.is_dungeon).forEach(location => {
            [...(location.enemies_list || []), ...(location.enemy_groups_list || []).flatMap(group => group.enemies)].filter(enemy_id => dungeon_only.has(enemy_id)).forEach(enemy_id => {
                dungeon_issue(`"${enemy_id}" lives only in the Undercroft, but the zone "${location.id}" spawns it`);
            });
        });
        for(let floor = 1; floor <= dungeon_floor_count; floor++) {
            if(!get_floor_pool(floor).some(entry => entry.weight > 0 && enemy_templates[entry.enemy])) {
                dungeon_issue(`Floor ${floor} of the Undercroft has no creature to fight`);
            }
        }
        Object.keys(dungeon_relics).forEach(floor => {
            const relic = item_templates[dungeon_relics[floor]];
            if(!relic || relic.equip_slot !== "artifact" || !relic.tags.unique) {
                dungeon_issue(`The relic of floor ${floor} of the Undercroft, "${dungeon_relics[floor]}", isn't a unique artifact`);
            }
            if(!(Number(floor) >= 1 && Number(floor) <= dungeon_floor_count)) {
                dungeon_issue(`The Undercroft has a relic on a floor that doesn't exist (${floor})`);
            }
        });
        Object.keys(dungeon_record_achievements).forEach(floor => {
            const achievement_id = dungeon_record_achievements[floor];
            if(!achievements[achievement_id] || !regression_achievement_checks[achievement_id]) {
                dungeon_issue(`The achievement of floor ${floor} of the Undercroft, "${achievement_id}", doesn't exist or has no check`);
            }
        });
        if(!memories["Undercroft landings"]) {
            dungeon_issue(`The memory "Undercroft landings" doesn't exist`);
        }
        const zones = Object.values(locations).filter(location => location.is_dungeon);
        if(zones.length !== 1) {
            dungeon_issue(`There should be one Undercroft (DungeonZone), there are ${zones.length}`);
        }
        zones.forEach(zone => {
            const camp = zone.landing_camp;
            if(!camp?.housing || !camp.tags?.safe_zone) {
                dungeon_issue(`The landing camp of "${zone.id}" isn't a safe place with a bed`);
            }
            [zone.entrance, camp].filter(Boolean).forEach(parent => {
                if(!parent.connected_locations?.some(connection => connection.location === zone)) {
                    dungeon_issue(`"${parent.id}" leads out of "${zone.id}", but isn't connected to it`);
                }
            });
        });
        if(!(config.dungeon_floor_fights >= 1) || !Array.isArray(config.dungeon_group_size) || !(config.dungeon_group_size[0] >= 1)
            || config.dungeon_group_size[1] < config.dungeon_group_size[0] || config.dungeon_group_size[1] > 8 || !(config.dungeon_denizen_weight > 0)
            || !(config.dungeon_descend_minutes >= 0) || !(config.dungeon_chest_gems >= 0)) {
            dungeon_issue("The Undercroft's config (dungeon_floor_fights, dungeon_group_size, dungeon_denizen_weight, dungeon_descend_minutes, dungeon_chest_gems) is invalid");
        }
    }
    results[0] += dungeon_results[0];
    results[1] += dungeon_results[1];
    end_time = performance.now();
    if(dungeon_results[1] > 0) {
        console.log(`Finished verifying the Undercroft in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${dungeon_results[1]} issue(s) in ${dungeon_results[0]} strata`);
    } else {
        console.log(`Finished verifying the ${dungeon_results[0]} strata of the Undercroft in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let market_region_results = [0,0];
    console.log("Began verifying market regions.");
    for(const [key, ] of Object.entries(market_region_mapping)) {
        let has_issue = false;

        let is_present = false;
        Object.values(locations).forEach(location => {
            if(location.market_region === key) {
                is_present = true;
            }
        });

        if(!is_present) {
            has_issue = true;
            console.error(`Market region "${key}" is not used for any location despite being defined in region connections!`);
        }
        market_region_results[0]++;
        market_region_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }
    end_time = performance.now();
    if(market_region_results[1] > 0) {
        console.log(`Finished verifying market regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${market_region_results[1]} out of ${market_region_results[0]}`);
    } else {
        console.log(`Finished verifying ${market_region_results[0]} market regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let dialogue_results = [0,0];
    console.log("Began verifying dialogues.");
    for(const [key, value] of Object.entries(dialogues)) {
        let has_issue = false;

        for(const [textline_key, textline] of Object.entries(value.textlines)) {
            if(!translations[language][textline.name]) {
                has_issue = true;
                console.error(`Textline "${textline_key}" in "${key}" has no translation provided for starting text for your chosen language "${language}"`);
            }
            if(!translations[language][textline.getText(get_context())]) {
                //might miss something if there are multiple options provided
                has_issue = true;
                console.error(`Textline "${textline_key}" in "${key}" has no translation provided for answer text for your chosen language "${language}"`);
            }
            if(textline.rewards) {
                if(!verify_rewards(textline.rewards, "textline", key, textline_key)) {
                    has_issue = true;
                }
            }
            if(textline.price) {
                get_price_issues(textline.price).forEach(issue => {
                    has_issue = true;
                    console.error(`Textline "${textline_key}" in "${key}" has ${issue}`);
                });
            }
        }

        for(const [action_key, action] of Object.entries(value.actions)) {
            if(action.price) {
                get_price_issues(action.price).forEach(issue => {
                    has_issue = true;
                    console.error(`Action "${action_key}" in "${key}" has ${issue}`);
                });
            }
            if(!translations[language][action.starting_text]) {
                has_issue = true;
                console.error(`Action "${action_key}" in "${key}" has no translation provided for starting text for your chosen language "${language}"`);
            }
            if(!translations[language][action.success_text]) {
                has_issue = true;
                console.error(`Textline "${action_key}" in "${key}" has no translation provided for success text for your chosen language "${language}"`);
            }
            for(let i = 0; i < action.success_texts.length; i++) {
                if(!translations[language][action.success_texts[i]]) {
                    has_issue = true;
                    console.error(`Textline "${action_key}" in "${key}" has no translation provided for success text #${i} (translation key: '${action.success_texts[i]}' for your chosen language "${language}"`);
                }
            }
        }

        dialogue_results[0]++;
        dialogue_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    }

    end_time = performance.now();
    if(dialogue_results[1] > 0) {
        console.log(`Finished verifying dialogues in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${dialogue_results[1]} out of ${dialogue_results[0]}`);
    } else {
        console.log(`Finished verifying ${dialogue_results[0]} dialogues in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let recipes_results = [0,0];
    console.log("Began verifying recipes.");
    Object.keys(recipes).forEach(recipe_category => {
        Object.keys(recipes[recipe_category]).forEach(recipe_subcategory => {
            for(const [key, value] of Object.entries(recipes[recipe_category][recipe_subcategory])) {
            let has_issue = false;
            if(!skills[value.recipe_skill]) {
                has_issue = true;
                console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" refers to nonexistent skill "${value.recipe_skill}"`);
            }
            //a recipe only some stations have: they must exist and have a station of the recipe's category
            (value.station_locations || []).forEach(location_id => {
                if(!locations[location_id]?.crafting?.tiers?.[recipe_category]) {
                    has_issue = true;
                    console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" is only at "${location_id}", which has no ${recipe_category} station`);
                }
            });
            if(value.station_locations && !Array.isArray(value.station_locations)) {
                has_issue = true;
                console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" has station_locations that aren't a list`);
            }

            if(recipe_subcategory === "items"){
                if(!item_templates[value.result.result_id]) {
                    has_issue = true;
                    console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates nonexistent item "${value.result.result_id}"`);
                }

                for(let i = 0; i < value.materials.length; i++) {
                    if(value.materials[i].material_id && !item_templates[value.materials[i].material_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" uses nonexistent material "${value.materials[i].material_id}"`);
                    }
                }
                
            } else if(value.recipe_type === "componentless" || value.recipe_type === "component") {
                const used_materials = {};
                const result_types = {};
                for(let i = 0; i < value.materials.length; i++) {
                    if(value.materials[i].material_id && !item_templates[value.materials[i].material_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" uses nonexistent material "${value.materials[i].material_id}"`);
                    }
                    //a row is picked by its material, so each material can only be used once
                    if(used_materials[value.materials[i].material_id]) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" uses material "${value.materials[i].material_id}" in more than one row`);
                    }
                    used_materials[value.materials[i].material_id] = true;
                    //what the row takes besides its material (e.g. a focus's setting): items without quality, more than 0 of them
                    (value.materials[i].extra_materials || []).forEach(extra => {
                        if(!item_templates[extra.material_id] || item_templates[extra.material_id].use_quality) {
                            has_issue = true;
                            console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" takes an extra material "${extra.material_id}" that doesn't exist or has a quality`);
                        }
                        if(!(Number.isInteger(extra.count) && extra.count > 0)) {
                            has_issue = true;
                            console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" takes a wrong count "${extra.count}" of "${extra.material_id}"`);
                        }
                    });

                    const result = item_templates[value.materials[i].result_id];
                    if(!result) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates nonexistent item "${value.materials[i].result_id}"`);
                        continue;
                    }
                    //what getResult() of the recipe can build
                    const buildable = value.recipe_type === "componentless" ? result.tags.cape
                        : (result.tags.clothing || result.tags["armor component"] || result.tags["weapon component"] || result.tags["shield component"] || result.tags.amulet || result.tags.ring);
                    if(!buildable) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates "${result.id}", which it can't build`);
                    }
                    if(value.component_type && result.component_type && value.component_type.toLowerCase() !== result.component_type.toLowerCase()) {
                        has_issue = true;
                        console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" makes "${value.component_type}" but "${result.id}" is a "${result.component_type}"`);
                    }
                    if(result.component_type) {
                        result_types[result.component_type] = true;
                    }
                }
                if(Object.keys(result_types).length > 1) {
                    has_issue = true;
                    console.error(`Recipe "${recipe_category}" -> "${recipe_subcategory}" -> "${key}" creates several kinds of components: ${Object.keys(result_types).join(", ")}`);
                }
            }

            recipes_results[0]++;
            recipes_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        }
        });
    });

    end_time = performance.now();
    if(recipes_results[1] > 0) {
        console.log(`Finished verifying recipes in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${recipes_results[1]} out of ${recipes_results[0]}`);
    } else {
        console.log(`Finished verifying ${recipes_results[0]} recipes in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let interactable_results = [0,0];
    console.log("Began verifying interactables and npcs.");
    const interactables = interactableRegistry.getAll();
    const npcs = NPCRegistry.getAll();
    Object.keys(interactables).forEach(interactable_id => {
        let has_issue = false;
        if(npcs[interactable_id]) {
            has_issue = true;
            console.error(`ID "${interactable_id}" is used both in Interactables and in NPCs. This will lead to serious issues with data handling.`);
        }

        recipes_results[0]++;
        recipes_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });

    end_time = performance.now();
    if(interactable_results[1] > 0) {
        console.log(`Finished verifying interactables in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${interactable_results[1]} out of ${interactable_results[0]}`);
    } else {
        console.log(`Finished verifying ${interactable_results[0]} interactables in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    //stats of active effects: real stats (or block_chance, kept apart from the other stats in person.js) with a name for the tooltip
    //(create_effect_tooltip() in display.js reads stat_names)
    start_time = performance.now();
    let effect_results = [0,0];
    console.log("Began verifying active effects.");
    Object.keys(effect_templates).forEach(effect_id => {
        const effect = effect_templates[effect_id];
        let has_issue = false;
        if(effect.id !== effect_id) {
            has_issue = true;
            console.error(`Id mismatch: effect "${effect_id}" - "${effect.id}"`);
        }
        Object.keys(effect.effects?.stats || {}).forEach(stat => {
            if(character.getBaseStats()[stat] === undefined && stat !== "block_chance") {
                has_issue = true;
                console.error(`Effect "${effect_id}" has a non-existent stat "${stat}"`);
            } else if(!stat_names[stat]) {
                has_issue = true;
                console.error(`Effect "${effect_id}" has the stat "${stat}", which has no name in stat_names (misc.js)`);
            }
            Object.keys(effect.effects.stats[stat] || {}).forEach(stat_type => {
                if(stat_type !== "multiplier" && stat_type !== "flat") {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" has a non-existent stat type "${stat_type}" for "${stat}" (should be 'multiplier' or 'flat')`);
                }
            });
        });
        //magic at work (M7, src/work.js): gathering by activity (or "all") as time multipliers, station tiers by crafting category, garden growth
        if(effect.work) {
            const crafting_categories = ["crafting", "forging", "smelting", "cooking", "alchemy", "butchering", "woodworking"];
            Object.keys(effect.work).forEach(key => {
                if(!work_keys.includes(key)) {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" has an unknown work key "${key}" (${work_keys.join(", ")})`);
                }
            });
            Object.keys(effect.work.gathering || {}).forEach(activity_id => {
                const value = effect.work.gathering[activity_id];
                if(activity_id !== "all" && activities[activity_id]?.type !== "GATHERING") {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" speeds up "${activity_id}", which isn't a gathering activity`);
                }
                if(!(typeof value === "number" && value > 0 && value < 1)) {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" has a gathering time multiplier "${value}" for "${activity_id}" (should be between 0 and 1)`);
                }
            });
            if("in_the_dark" in effect.work && (typeof effect.work.in_the_dark !== "boolean" || !effect.work.gathering)) {
                has_issue = true;
                console.error(`Effect "${effect_id}" has work.in_the_dark, which should be a boolean next to a gathering part`);
            }
            Object.keys(effect.work.station_tiers || {}).forEach(category => {
                const bonus = effect.work.station_tiers[category];
                if(!crafting_categories.includes(category)) {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" raises the tier of "${category}" stations, which isn't a crafting category`);
                }
                if(!Number.isInteger(bonus) || bonus < 1) {
                    has_issue = true;
                    console.error(`Effect "${effect_id}" has a station tier bonus "${bonus}" for "${category}" (should be a whole number from 1)`);
                }
            });
            if("garden_growth" in effect.work && !(typeof effect.work.garden_growth === "number" && effect.work.garden_growth > 1)) {
                has_issue = true;
                console.error(`Effect "${effect_id}" has a garden growth multiplier "${effect.work.garden_growth}" (should be above 1)`);
            }
        }
        effect_results[0]++;
        effect_results[1] += has_issue;
        results[0]++;
        results[1] += has_issue;
    });
    if(!(Number.isInteger(config.max_station_tier) && config.max_station_tier >= 1)) {
        effect_results[1]++;
        results[1]++;
        console.error(`config.max_station_tier should be a whole number from 1 (it is ${config.max_station_tier})`);
    }
    end_time = performance.now();
    if(effect_results[1] > 0) {
        console.log(`Finished verifying active effects in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${effect_results[1]} out of ${effect_results[0]}`);
    } else {
        console.log(`Finished verifying ${effect_results[0]} active effects in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let blessing_results = [0,0];
    console.log("Began verifying altar blessings.");
    valid_moon_phases.forEach(phase => {
        let has_issue = false;
        const list = blessing_effects[phase];
        if(!Array.isArray(list) || list.length !== 2) {
            has_issue = true;
            console.error(`Moon phase "${phase}" needs two blessings (lesser and greater) in blessing_effects.`);
        } else {
            list.forEach((effect_id, index) => {
                const effect = effect_templates[effect_id];
                if(!effect) {
                    has_issue = true;
                    console.error(`Blessing "${effect_id}" of moon phase "${phase}" is not an existing effect.`);
                } else if(effect.group_tags?.blessing !== index + 1) {
                    has_issue = true;
                    console.error(`Blessing "${effect_id}" of moon phase "${phase}" should have group_tags.blessing ${index + 1}.`);
                }
            });
        }
        blessing_results[0]++;
        blessing_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    Object.keys(blessing_effects).forEach(phase => {
        if(!valid_moon_phases.includes(phase)) {
            blessing_results[0]++;
            blessing_results[1]++;
            results[0]++;
            results[1]++;
            console.error(`blessing_effects has an entry for "${phase}", which is not a moon phase.`);
        }
    });
    end_time = performance.now();
    if(blessing_results[1] > 0) {
        console.log(`Finished verifying blessings in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${blessing_results[1]} out of ${blessing_results[0]} moon phases`);
    } else {
        console.log(`Finished verifying blessings of ${blessing_results[0]} moon phases in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }


    start_time = performance.now();
    let stance_results = [0,0];
    console.log("Began verifying combat stances.");
    Object.keys(stances).forEach(stance_id => {
        let has_issue = false;
        const stance = stances[stance_id];
        if(stance.id !== stance_id) {
            has_issue = true;
            console.error(`Id mismatch: stance "${stance_id}" - "${stance.id}"`);
        }
        if(stance.related_skill && !skills[stance.related_skill]) {
            has_issue = true;
            console.error(`Stance "${stance_id}" has a non-existent related skill "${stance.related_skill}"`);
        }
        if(!Array.isArray(stance.required_weapons)) {
            has_issue = true;
            console.error(`Stance "${stance_id}" needs an array of weapon types in required_weapons`);
        } else {
            stance.required_weapons.forEach(type => {
                if(!weapon_types.includes(type)) {
                    has_issue = true;
                    console.error(`Stance "${stance_id}" requires a non-existent weapon type "${type}" (weapon_types: ${weapon_types.join(", ")})`);
                }
            });
        }
        Object.keys(stance.stat_multipliers).forEach(stat => {
            if(character.getBaseStats()[stat] === undefined) {
                has_issue = true;
                console.error(`Stance "${stance_id}" has a multiplier for a non-existent stat "${stat}"`);
            }
        });
        stance_results[0]++;
        stance_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    //the types weapons get (items.js, Weapon) must all be known, or a stance could never ask for them
    Object.values(item_templates).filter(item => item.weapon_type && !weapon_types.includes(item.weapon_type)).forEach(item => {
        stance_results[0]++;
        stance_results[1]++;
        results[0]++;
        results[1]++;
        console.error(`Weapon "${item.id}" has a weapon type "${item.weapon_type}" missing from weapon_types (combat_stances.js)`);
    });
    end_time = performance.now();
    if(stance_results[1] > 0) {
        console.log(`Finished verifying stances in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${stance_results[1]} out of ${stance_results[0]} stances`);
    } else {
        console.log(`Finished verifying ${stance_results[0]} stances in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let market_results = [0,0];
    console.log("Began verifying market demand.");
    {
        //regions are the ones locations use; tags and material types must be on some item, or the rule never applies
        const market_regions = new Set(Object.values(locations).map(location => location.market_region).filter(region => region));
        Object.keys(market_region_mapping).forEach(region => market_regions.add(region));
        const item_tags = new Set();
        const material_types = new Set();
        Object.values(item_templates).forEach(item => {
            Object.keys(item.tags || {}).forEach(tag => item_tags.add(tag));
            if(item.material_type) {
                material_types.add(item.material_type);
            }
        });
        const check_rule = (rule, where) => {
            let has_issue = false;
            if(!rule.tags && !rule.material_types) {
                has_issue = true;
                console.error(`Market demand rule ${where} has neither tags nor material_types`);
            }
            (rule.tags || []).forEach(tag => {
                if(!item_tags.has(tag)) {
                    has_issue = true;
                    console.error(`Market demand rule ${where} has a tag "${tag}" that no item has`);
                }
            });
            (rule.material_types || []).forEach(type => {
                if(!material_types.has(type)) {
                    has_issue = true;
                    console.error(`Market demand rule ${where} has a material type "${type}" that no item has`);
                }
            });
            if(typeof rule.multiplier !== "number" || rule.multiplier < 0.7 || rule.multiplier > 1.3 || rule.multiplier === 1) {
                has_issue = true;
                console.error(`Market demand rule ${where} has a multiplier "${rule.multiplier}" outside of 0.7 to 1.3 (or of 1)`);
            }
            return has_issue;
        };
        Object.keys(market_demand).forEach(region => {
            let has_issue = false;
            if(!market_regions.has(region)) {
                has_issue = true;
                console.error(`Market demand is set for "${region}", which no location has as market_region`);
            }
            market_demand[region].forEach((rule, index) => {
                has_issue = check_rule(rule, `${index} of "${region}"`) || has_issue;
            });
            market_results[0]++;
            market_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        });
        seasonal_demand.forEach((rule, index) => {
            let has_issue = check_rule(rule, `${index} of seasonal_demand`);
            if(!Array.isArray(rule.seasons) || rule.seasons.some(season => !seasons.includes(season))) {
                has_issue = true;
                console.error(`Seasonal market demand rule ${index} needs an array of seasons from: ${seasons.join(", ")}`);
            }
            market_results[0]++;
            market_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        });
        market_rush_materials.forEach(type => {
            let has_issue = false;
            if(!material_types.has(type)) {
                has_issue = true;
                console.error(`Market rush material "${type}" is not the material type of any item`);
            }
            market_results[0]++;
            market_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        });
        if(!market_demand[get_market_rush(0).region] || !(config.market_rush_multiplier > 1)) {
            market_results[0]++;
            market_results[1]++;
            results[0]++;
            results[1]++;
            console.error(`Weekly market rushes need a region of market_demand and config.market_rush_multiplier above 1`);
        }
        if(!(config.market_demand_min > 0 && config.market_demand_min < 1 && config.market_demand_max > 1)) {
            market_results[0]++;
            market_results[1]++;
            results[0]++;
            results[1]++;
            console.error(`config.market_demand_min must be between 0 and 1, and config.market_demand_max above 1`);
        }
    }
    end_time = performance.now();
    if(market_results[1] > 0) {
        console.log(`Finished verifying market demand in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${market_results[1]} out of ${market_results[0]} entries`);
    } else {
        console.log(`Finished verifying ${market_results[0]} market demand entries in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let upgrade_results = [0,0];
    console.log("Began verifying property upgrades.");
    {
        const known_effects = ["sleep_multiplier", "wound_healing_minutes", "warm_sleep", "crafting_tiers", "worker_slots"];
        const crafting_categories = Object.keys(recipes);
        const material_types = new Set(Object.values(item_templates).map(item => item.material_type).filter(type => type));
        Object.keys(property_upgrades).forEach(upgrade_id => {
            let has_issue = false;
            const upgrade = property_upgrades[upgrade_id];
            if(upgrade.id !== upgrade_id) {
                has_issue = true;
                console.error(`Id mismatch: property upgrade "${upgrade_id}" - "${upgrade.id}"`);
            }
            if(!(upgrade.price >= 0)) {
                has_issue = true;
                console.error(`Property upgrade "${upgrade_id}" has an invalid price "${upgrade.price}"`);
            }
            upgrade.materials.forEach(material => {
                if(material.item_id ? !item_templates[material.item_id] : !material_types.has(material.material_type)) {
                    has_issue = true;
                    console.error(`Property upgrade "${upgrade_id}" needs a non-existent item or material type "${material.item_id || material.material_type}"`);
                }
                if(!(material.count >= 1)) {
                    has_issue = true;
                    console.error(`Property upgrade "${upgrade_id}" needs ${material.count} of "${material.item_id || material.material_type}"`);
                }
            });
            Object.keys(upgrade.effects).forEach(effect => {
                if(!known_effects.includes(effect)) {
                    has_issue = true;
                    console.error(`Property upgrade "${upgrade_id}" has an unknown effect "${effect}" (known: ${known_effects.join(", ")})`);
                }
            });
            Object.keys(upgrade.effects.crafting_tiers || {}).forEach(category => {
                if(!crafting_categories.includes(category)) {
                    has_issue = true;
                    console.error(`Property upgrade "${upgrade_id}" raises the tier of a non-existent crafting category "${category}"`);
                }
            });
            upgrade_results[0]++;
            upgrade_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        });
        //each upgrade a home lists must exist and do something there
        Object.values(locations).filter(location => location.property?.upgrades?.length).forEach(location => {
            let has_issue = false;
            location.property.upgrades.forEach(upgrade_id => {
                const upgrade = property_upgrades[upgrade_id];
                if(!upgrade) {
                    has_issue = true;
                    console.error(`Property "${location.id}" lists a non-existent upgrade "${upgrade_id}"`);
                    return;
                }
                const effects = upgrade.effects;
                const does_something = (location.housing && (effects.sleep_multiplier || effects.wound_healing_minutes || effects.warm_sleep || effects.worker_slots))
                                        || Object.keys(effects.crafting_tiers || {}).some(category => location.crafting?.tiers[category] > 0);
                if(!does_something) {
                    has_issue = true;
                    console.error(`Upgrade "${upgrade_id}" of property "${location.id}" does nothing there (no bed, or no station of its crafting tiers)`);
                }
            });
            upgrade_results[0]++;
            upgrade_results[1]+=has_issue;
            results[0]++;
            results[1]+=has_issue;
        });
    }
    end_time = performance.now();
    if(upgrade_results[1] > 0) {
        console.log(`Finished verifying property upgrades in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${upgrade_results[1]} out of ${upgrade_results[0]} upgrades and homes`);
    } else {
        console.log(`Finished verifying ${upgrade_results[0]} property upgrades and homes in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let garden_results = [0,0];
    console.log("Began verifying the garden.");
    Object.keys(crops).forEach(crop_id => {
        let has_issue = false;
        const crop = crops[crop_id];
        if(crop.id !== crop_id) {
            has_issue = true;
            console.error(`Id mismatch: crop "${crop_id}" - "${crop.id}"`);
        }
        if(!item_templates[crop.seed]?.tags?.seed) {
            has_issue = true;
            console.error(`Crop "${crop_id}" is planted from "${crop.seed}", which is not an item with the "seed" tag`);
        }
        if(!item_templates[crop.product]) {
            has_issue = true;
            console.error(`Crop "${crop_id}" gives a non-existent item "${crop.product}"`);
        }
        if(Object.values(crops).filter(other => other.seed === crop.seed).length > 1) {
            has_issue = true;
            console.error(`Crop "${crop_id}" shares its seed "${crop.seed}" with another crop`);
        }
        if(!(crop.grow_days > 0)) {
            has_issue = true;
            console.error(`Crop "${crop_id}" has an invalid grow_days "${crop.grow_days}"`);
        }
        if(!Array.isArray(crop.seasons) || crop.seasons.length === 0 || crop.seasons.some(season => !seasons.includes(season))) {
            has_issue = true;
            console.error(`Crop "${crop_id}" needs an array of seasons from: ${seasons.join(", ")}`);
        }
        if(!Array.isArray(crop.yield) || !(crop.yield[0] >= 1) || !(crop.yield[1] >= crop.yield[0])) {
            has_issue = true;
            console.error(`Crop "${crop_id}" has an invalid yield (needs [min, max], min at least 1)`);
        }
        if(!(crop.tier >= 1 && crop.tier <= monster_classes.length)) {
            has_issue = true;
            console.error(`Crop "${crop_id}" has a tier "${crop.tier}" outside of 1 to ${monster_classes.length}`);
        }
        garden_results[0]++;
        garden_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    Object.values(item_templates).filter(item => item.tags?.seed && !Object.values(crops).some(crop => crop.seed === item.id)).forEach(item => {
        garden_results[0]++;
        garden_results[1]++;
        results[0]++;
        results[1]++;
        console.error(`Seed "${item.id}" plants no crop (data/garden.js)`);
    });
    Object.keys(gardens).forEach(location_id => {
        let has_issue = false;
        if(!locations[location_id]) {
            has_issue = true;
            console.error(`There's a garden in a non-existent location "${location_id}"`);
        } else if(locations[location_id].tags?.combat_zone || "parent_location" in locations[location_id]) {
            has_issue = true;
            console.error(`There's a garden in "${location_id}", which is not a safe location`);
        }
        if(!(gardens[location_id].plots >= 1)) {
            has_issue = true;
            console.error(`The garden in "${location_id}" has no plots`);
        }
        [gardens[location_id].conditions || {}, ...(gardens[location_id].alternative_conditions || [])].forEach(conditions => {
            const issues = verify_time_conditions([conditions]);
            issues.forEach(issue => console.error(`The garden in "${location_id}" has ${issue}`));
            if(issues.length) {
                has_issue = true;
            }
        });
        garden_results[0]++;
        garden_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    end_time = performance.now();
    if(garden_results[1] > 0) {
        console.log(`Finished verifying the garden in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${garden_results[1]} out of ${garden_results[0]} crops, seeds and gardens`);
    } else {
        console.log(`Finished verifying ${garden_results[0]} crops and gardens in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let salvage_results = [0,0];
    console.log("Began verifying salvaging.");
    Object.values(item_templates).forEach(item => {
        if(item.item_type !== "EQUIPPABLE" || get_salvage_obstacle(item)) {
            return;
        }
        let has_issue = false;
        try {
            const result = get_salvage_result(item);
            if(!result.items.length) {
                has_issue = true;
                console.error(`Salvaging "${item.id}" gives nothing`);
            }
            result.items.forEach(part => {
                if(!item_templates[part.item_id]) {
                    has_issue = true;
                    console.error(`Salvaging "${item.id}" gives a non-existent item "${part.item_id}"`);
                } else if(!(part.count >= 1)) {
                    has_issue = true;
                    console.error(`Salvaging "${item.id}" gives "${part.item_id}" ×${part.count}`);
                }
            });
        } catch(error) {
            has_issue = true;
            console.error(`Salvaging "${item.id}" throws: ${error}`);
        }
        salvage_results[0]++;
        salvage_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    if(!(config.salvage_quality_min > 0 && config.salvage_quality_min <= config.salvage_quality_max && config.salvage_quality_max <= 1)) {
        salvage_results[0]++;
        salvage_results[1]++;
        results[0]++;
        results[1]++;
        console.error(`config.salvage_quality_min and salvage_quality_max must be shares, the first not above the second`);
    }
    end_time = performance.now();
    if(salvage_results[1] > 0) {
        console.log(`Finished verifying salvaging in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${salvage_results[1]} out of ${salvage_results[0]} salvageable items`);
    } else {
        console.log(`Finished verifying ${salvage_results[0]} salvageable items in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let book_results = [0,0];
    console.log("Began verifying books.");
    Object.keys(book_stats).forEach(book_id => {
        const book = book_stats[book_id];
        let has_issue = false;
        if(item_templates[book_id]?.item_type !== "BOOK") {
            has_issue = true;
            console.error(`Book stats "${book_id}" have no book item`);
        }
        Object.keys(book.bonuses?.xp_multipliers || {}).forEach(skill_id => {
            if(skill_id !== "all" && !skills[skill_id] && !(skill_id.startsWith("category_") && skill_categories[skill_id.slice(9)])) {
                has_issue = true;
                console.error(`Book "${book_id}" has an xp bonus for a non-existent skill "${skill_id}"`);
            }
        });
        Object.keys(book.effects || {}).forEach(effect => {
            const value = book.effects[effect];
            if(!book_effect_kinds[effect]) {
                has_issue = true;
                console.error(`Book "${book_id}" has an unknown effect "${effect}" (known: ${Object.keys(book_effect_kinds).join(", ")})`);
            } else if(!(typeof value === "number" && value > 0) || (book_effect_kinds[effect] === "multiplier" && value === 1)) {
                has_issue = true;
                console.error(`Book "${book_id}" has a wrong value for its effect "${effect}": ${value}`);
            }
        });
        if(book.stance_unlock) {
            const {skill, level, stance} = book.stance_unlock;
            if(!skills[skill]) {
                has_issue = true;
                console.error(`Stance manual "${book_id}" is for a non-existent skill "${skill}"`);
            }
            if(!stances[stance]) {
                has_issue = true;
                console.error(`Stance manual "${book_id}" teaches a non-existent stance "${stance}"`);
            }
            //the manual is worth reading only if it comes before the skill's own milestone
            const milestone = Object.keys(skills[skill]?.milestones || {}).find(milestone_level => skills[skill].milestones[milestone_level].unlocks?.stances?.includes(stance));
            if(!(Number.isInteger(level) && level >= 1) || (milestone && level >= Number(milestone))) {
                has_issue = true;
                console.error(`Stance manual "${book_id}" teaches "${stance}" at level ${level}, which isn't a level below the skill's milestone (${milestone})`);
            }
        }
        (book.rewards?.flags || []).forEach(flag => {
            if(!(flag in global_flags)) {
                has_issue = true;
                console.error(`Book "${book_id}" sets an unknown flag "${flag}"`);
            }
        });
        book_results[0]++;
        book_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    Object.values(item_templates).filter(item => item.item_type === "BOOK" && !book_stats[item.id]).forEach(item => {
        book_results[0]++;
        book_results[1]++;
        results[0]++;
        results[1]++;
        console.error(`Book "${item.id}" has no book stats`);
    });
    Object.keys(enemy_templates).forEach(key => {
        const note = enemy_templates[key].book_note;
        if(!note) {
            return;
        }
        let has_issue = false;
        if(!book_stats[note.book]) {
            has_issue = true;
            console.error(`Enemy "${key}" has a bestiary note for a non-existent book "${note.book}"`);
        }
        if(!translations[language]?.[note.text]) {
            has_issue = true;
            console.error(`Enemy "${key}" has no translation provided for its book note ("${note.text}") for your chosen language "${language}"`);
        }
        book_results[0]++;
        book_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    end_time = performance.now();
    if(book_results[1] > 0) {
        console.log(`Finished verifying books in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${book_results[1]} out of ${book_results[0]} books and notes`);
    } else {
        console.log(`Finished verifying ${book_results[0]} books and notes in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let achievement_results = [0,0];
    console.log("Began verifying achievements.");
    Object.keys(achievements).forEach(achievement_id => {
        let has_issue = false;
        ["name", "description", "title"].forEach(text_key => {
            const translation_key = achievements[achievement_id][text_key];
            if(text_key === "title" && !translation_key) {
                return; //title is optional
            }
            if(!translations[language]?.[translation_key]) {
                console.error(`Achievement "${achievement_id}" has no translation provided for its ${text_key} ("${translation_key}") for your chosen language "${language}"`);
                has_issue = true;
            }
        });

        achievement_results[0]++;
        achievement_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });

    end_time = performance.now();
    if(achievement_results[1] > 0) {
        console.log(`Finished verifying achievements in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${achievement_results[1]} out of ${achievement_results[0]}`);
    } else {
        console.log(`Finished verifying ${achievement_results[0]} achievements in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let item_count_results = [0,0];
    console.log("Began verifying item count rewards.");
    Object.keys(item_count_rewards).forEach(reward_id => {
        let has_issue = false;
        const {item_id, count, rewards} = item_count_rewards[reward_id];
        if(!item_templates[item_id]) {
            console.error(`Item count reward "${reward_id}" refers to a non-existent item "${item_id}"`);
            has_issue = true;
        }
        if(!(count > 0)) {
            console.error(`Item count reward "${reward_id}" has an invalid count "${count}" (should be a positive number)`);
            has_issue = true;
        }
        for(let i = 0; i < rewards?.recipes?.length; i++) {
            const {category, subcategory, recipe_id} = rewards.recipes[i];
            if(!recipes[category]?.[subcategory]?.[recipe_id]) {
                console.error(`Item count reward "${reward_id}" unlocks a non-existent recipe "${category}/${subcategory}/${recipe_id}"`);
                has_issue = true;
            }
        }

        item_count_results[0]++;
        item_count_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });

    end_time = performance.now();
    if(item_count_results[1] > 0) {
        console.log(`Finished verifying item count rewards in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${item_count_results[1]} out of ${item_count_results[0]}`);
    } else {
        console.log(`Finished verifying ${item_count_results[0]} item count rewards in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let reputation_tier_results = [0,0];
    console.log("Began verifying reputation tiers.");
    if(reputation_tier_names.length !== reputation_tier_thresholds.length + 1) {
        console.error(`There should be one reputation tier name more than thresholds (${reputation_tier_names.length} names, ${reputation_tier_thresholds.length} thresholds)`);
        results[1]++;
    }
    Object.keys(reputation_tiers).forEach(region => {
        let has_issue = false;
        if(!(region in character.reputation)) {
            console.error(`Reputation tiers are defined for "${region}", which is not a reputation region of the hero`);
            has_issue = true;
        }
        if(reputation_tiers[region].length > reputation_tier_thresholds.length) {
            console.error(`Region "${region}" has ${reputation_tiers[region].length} reputation tiers, but there are only ${reputation_tier_thresholds.length} thresholds`);
            has_issue = true;
        }
        let previous_discount = 0;
        reputation_tiers[region].forEach((tier, index) => {
            const where = `Reputation tier ${index} of "${region}"`;
            if(tier.property_discount !== undefined) {
                if(!(tier.property_discount >= 0 && tier.property_discount < 1)) {
                    console.error(`${where} has an invalid property discount "${tier.property_discount}" (should be from 0 to less than 1)`);
                    has_issue = true;
                } else if(tier.property_discount < previous_discount) {
                    console.error(`${where} has a lower property discount than the tier before it`);
                    has_issue = true;
                }
                previous_discount = tier.property_discount;
            }
            (tier.rewards?.items || []).forEach(entry => {
                const item_id = typeof entry === "string" ? entry : entry.item;
                if(!item_templates[item_id]) {
                    console.error(`${where} gives a non-existent item "${item_id}"`);
                    has_issue = true;
                }
            });
            (tier.rewards?.achievements || []).forEach(achievement_id => {
                if(!achievements[achievement_id]) {
                    console.error(`${where} gives a non-existent achievement "${achievement_id}"`);
                    has_issue = true;
                }
            });
            if(tier.rewards?.reputation) {
                console.error(`${where} gives reputation, which could reach the next tier in a loop`);
                has_issue = true;
            }
        });

        reputation_tier_results[0]++;
        reputation_tier_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    end_time = performance.now();
    if(reputation_tier_results[1] > 0) {
        console.log(`Finished verifying reputation tiers in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${reputation_tier_results[1]} out of ${reputation_tier_results[0]} regions`);
    } else {
        console.log(`Finished verifying the reputation tiers of ${reputation_tier_results[0]} regions in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let contract_results = [0,0];
    console.log("Began verifying contract boards and templates.");
    Object.keys(contract_boards).forEach(board_id => {
        const board = contract_boards[board_id];
        const where = `Contract board "${board_id}"`;
        let has_issue = false;
        if(board.id !== board_id) {
            console.error(`${where} has a different id ("${board.id}")`);
            has_issue = true;
        }
        if(!locations[board.location_id]) {
            console.error(`${where} is at a non-existent location "${board.location_id}"`);
            has_issue = true;
        } else if(locations[board.location_id].tags?.combat_zone) {
            console.error(`${where} is in a combat zone ("${board.location_id}")`);
            has_issue = true;
        }
        if(board.guild_id && !guilds[board.guild_id]) {
            console.error(`${where} belongs to a non-existent guild "${board.guild_id}"`);
            has_issue = true;
        }
        if(board.npc_id) {
            try {
                NPCRegistry.get(board.npc_id);
                if(locations[board.location_id] && !locations[board.location_id].npcs.includes(board.npc_id)) {
                    console.error(`${where} names the artisan "${board.npc_id}", who isn't at "${board.location_id}"`);
                    has_issue = true;
                }
            } catch {
                console.error(`${where} names a non-existent NPC "${board.npc_id}"`);
                has_issue = true;
            }
        }
        if(!["weekly", "commission"].includes(board.refresh)) {
            console.error(`${where} has an unknown refresh "${board.refresh}" (should be "weekly" or "commission")`);
            has_issue = true;
        }
        if(board.region && !(board.region in character.reputation)) {
            console.error(`${where} has a region "${board.region}" that isn't a reputation region`);
            has_issue = true;
        }
        if(!translations[language][board.name]) {
            console.error(`${where} has a name "${board.name}" without a translation`);
            has_issue = true;
        }
        board.gifts.forEach((gift, index) => {
            if(!verify_rewards(gift, "contract board", board_id, `gift ${index}`)) {
                has_issue = true;
            }
            (gift.items || []).forEach(entry => {
                const item_id = typeof entry === "string" ? entry : entry.item;
                if(!item_templates[item_id]) {
                    console.error(`${where} gives a non-existent item "${item_id}" as a gift`);
                    has_issue = true;
                }
            });
        });
        if(!Object.values(contract_templates).some(template => template.board === board_id)) {
            console.error(`${where} has no contract templates`);
            has_issue = true;
        }
        contract_results[0]++;
        contract_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    Object.keys(contract_templates).forEach(template_id => {
        const template = contract_templates[template_id];
        const where = `Contract template "${template_id}"`;
        const board = contract_boards[template.board];
        let has_issue = false;
        if(template.id !== template_id) {
            console.error(`${where} has a different id ("${template.id}")`);
            has_issue = true;
        }
        if(!board) {
            console.error(`${where} is on a non-existent board "${template.board}"`);
            has_issue = true;
        }
        if(template.client && !translations[language][template.client]) {
            console.error(`${where} has a client "${template.client}" without a translation`);
            has_issue = true;
        }
        if(!contract_kinds.includes(template.kind)) {
            console.error(`${where} has an unknown kind "${template.kind}" (should be one of ${contract_kinds.join(", ")})`);
            has_issue = true;
        } else if(template.kind === "kill") {
            if(template.target?.by_spell !== undefined && typeof template.target.by_spell !== "boolean") {
                console.error(`${where} has a target.by_spell that isn't true or false`);
                has_issue = true;
            }
            if(!Array.isArray(template.target?.enemies) || !template.target.enemies.length) {
                console.error(`${where} is a kill contract without target.enemies`);
                has_issue = true;
            } else {
                template.target.enemies.forEach(enemy_id => {
                    if(!enemy_templates[enemy_id]) {
                        console.error(`${where} targets a non-existent enemy "${enemy_id}"`);
                        has_issue = true;
                    } else if(!enemy_templates[enemy_id].add_to_bestiary) {
                        console.error(`${where} targets "${enemy_id}", whose kills don't count (not in the bestiary)`);
                        has_issue = true;
                    }
                });
            }
        } else if(template.kind === "survey") {
            if(!regions[template.target?.region]) {
                console.error(`${where} is a survey of a non-existent region "${template.target?.region}"`);
                has_issue = true;
            } else if(!Object.keys(exploration_sites).some(location_id => locations[location_id] && get_location_region_id(locations[location_id]) === template.target.region)) {
                console.error(`${where} is a survey of region "${template.target.region}", which has no place to explore`);
                has_issue = true;
            }
        } else if(!item_templates[template.target?.item]) {
            console.error(`${where} targets a non-existent item "${template.target?.item}"`);
            has_issue = true;
        }
        if(!(template.count?.length === 2 && Number.isInteger(template.count[0]) && template.count[0] >= 1 && template.count[1] >= template.count[0])) {
            console.error(`${where} has an invalid count (should be [min, max], whole numbers, min at least 1)`);
            has_issue = true;
        }
        if(!(template.min_quality >= 0 && template.min_quality <= 300)) {
            console.error(`${where} has an invalid min_quality "${template.min_quality}" (should be from 0 to 300)`);
            has_issue = true;
        } else if(template.min_quality > 0 && item_templates[template.target?.item] && item_templates[template.target.item].item_type !== "COMPONENT" 
                  && item_templates[template.target.item].item_type !== "EQUIPPABLE") {
            console.error(`${where} asks for a quality of "${template.target.item}", which has none`);
            has_issue = true;
        }
        if(board?.guild_id) {
            if(!(Number.isInteger(template.rank) && template.rank >= 0 && template.rank < guilds[board.guild_id].rank_names.length)) {
                console.error(`${where} has a rank "${template.rank}" outside of the ranks of guild "${board.guild_id}"`);
                has_issue = true;
            }
            if(!template.per_unit?.guild_xp) {
                console.error(`${where} is on a guild board but gives no guild xp`);
                has_issue = true;
            }
        } else if(board && !template.value_multiplier && !template.per_unit?.money) {
            console.error(`${where} is a commission that gives no money (no value_multiplier nor per_unit.money)`);
            has_issue = true;
        }
        if(template.value_multiplier && !(template.value_multiplier.length === 2 && template.value_multiplier[0] > 0 && template.value_multiplier[1] >= template.value_multiplier[0])) {
            console.error(`${where} has an invalid value_multiplier (should be [min, max], above 0)`);
            has_issue = true;
        }
        Object.keys(template.reputation || {}).forEach(region => {
            if(!(region in character.reputation)) {
                console.error(`${where} gives reputation in "${region}", which isn't a reputation region`);
                has_issue = true;
            }
        });
        if(template.rewards && !verify_rewards(template.rewards, "contract", template_id)) {
            has_issue = true;
        }
        contract_results[0]++;
        contract_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    end_time = performance.now();
    if(contract_results[1] > 0) {
        console.log(`Finished verifying contracts in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${contract_results[1]} out of ${contract_results[0]} boards and templates`);
    } else {
        console.log(`Finished verifying ${contract_results[0]} contract boards and templates in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let condition_results = [0,0];
    console.log("Began verifying availability conditions.");
    Object.keys(availabilities).forEach(category => {
        Object.keys(availabilities[category]).forEach(availability_id => {
            const availability = availabilities[category][availability_id];
            ["display_conditions", "start_conditions", "success_conditions"].forEach(conditions_key => {
                const conditions = [availability[conditions_key] || []].flat(Infinity).filter(condition => condition && typeof condition === "object");
                const issues = verify_time_conditions(conditions);
                issues.forEach(issue => console.error(`${category} "${availability_id}" has ${issue} in its ${conditions_key}`));
                condition_results[0]++;
                condition_results[1] += issues.length > 0;
                results[0]++;
                results[1] += issues.length > 0;
            });
        });
    });
    end_time = performance.now();
    if(condition_results[1] > 0) {
        console.log(`Finished verifying availability conditions in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${condition_results[1]} out of ${condition_results[0]}`);
    } else {
        console.log(`Finished verifying ${condition_results[0]} availability conditions in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let soul_upgrade_results = [0,0];
    console.log("Began verifying soul upgrades.");
    if(!item_templates["Cracked hourglass"]) {
        console.error(`Item "Cracked hourglass" is missing, regression can't work without it`);
        results[1]++;
    }
    Object.keys(soul_upgrades).forEach(upgrade_id => {
        let has_issue = false;
        const upgrade = soul_upgrades[upgrade_id];
        if(upgrade.id !== upgrade_id) {
            console.error(`Soul upgrade "${upgrade_id}" has a mismatched id "${upgrade.id}"`);
            has_issue = true;
        }
        ["name", "description"].forEach(text_key => {
            if(!translations[language]?.[upgrade[text_key]]) {
                console.error(`Soul upgrade "${upgrade_id}" has no translation provided for its ${text_key} ("${upgrade[text_key]}") for your chosen language "${language}"`);
                has_issue = true;
            }
        });
        if(!(upgrade.max_level > 0) || !(upgrade.base_cost > 0) || !(upgrade.cost_scaling >= 1)) {
            console.error(`Soul upgrade "${upgrade_id}" needs max_level and base_cost above 0 and cost_scaling of at least 1`);
            has_issue = true;
        }
        if(!(upgrade.base_max_level >= 0) || upgrade.base_max_level > upgrade.max_level || !(upgrade.levels_per_class >= 0)) {
            console.error(`Soul upgrade "${upgrade_id}" needs base_max_level between 0 and max_level, and levels_per_class of at least 0`);
            has_issue = true;
        }
        if(upgrade.required_class && !get_class_by_id(upgrade.required_class)) {
            console.error(`Soul upgrade "${upgrade_id}" requires a non-existent soul class "${upgrade.required_class}"`);
            has_issue = true;
        }
        if(upgrade.getMaxLevel(monster_classes.length - 1) < upgrade.max_level) {
            console.error(`Soul upgrade "${upgrade_id}" can't reach its max_level ${upgrade.max_level} even with the highest soul class`);
            has_issue = true;
        }
        const keeps = upgrade.getBonus(upgrade.max_level)?.keeps;
        Object.keys(keeps || {}).forEach(material => {
            const value = keeps[material];
            let is_valid;
            if(["money", "level_share"].includes(material)) {
                is_valid = typeof value === "number" && value >= 0 && value <= 1;
            } else if(material === "pocket") {
                is_valid = Number.isInteger(value) && value >= 0;
            } else {
                is_valid = ["equipment", "storage", "properties", "paths", "waystones"].includes(material) && typeof value === "boolean";
            }
            if(!is_valid) {
                console.error(`Soul upgrade "${upgrade_id}" keeps "${material}" with an invalid value "${value}" `
                            + `(money and level_share take a share from 0 to 1; pocket a whole number; equipment, storage, properties, paths and waystones take true or false)`);
                has_issue = true;
            }
        });
        const max_wounds = upgrade.getBonus(upgrade.max_level)?.max_wounds;
        if(max_wounds !== undefined && !(Number.isInteger(max_wounds) && max_wounds >= 0)) {
            console.error(`Soul upgrade "${upgrade_id}" gives an invalid max_wounds "${max_wounds}" (should be a whole number of at least 0)`);
            has_issue = true;
        }
        if(!["general", "attribute"].includes(upgrade.category)) {
            console.error(`Soul upgrade "${upgrade_id}" has an invalid category "${upgrade.category}" (should be "general" or "attribute")`);
            has_issue = true;
        } else if(upgrade.category === "attribute") {
            const stats = upgrade.getBonus(1)?.stats || {};
            if(upgrade.max_level !== Infinity || Object.keys(stats).length !== 1 || !(Object.values(stats)[0]?.flat > 0) || !(upgrade.cost_scaling > 1)) {
                console.error(`Soul upgrade "${upgrade_id}" is an attribute: it needs max_level Infinity, cost_scaling above 1, and a flat bonus to a single stat`);
                has_issue = true;
            }
        }
        Object.keys(upgrade.getBonus(1)?.stats || {}).forEach(stat => {
            if(character.getBaseStats()[stat] === undefined) {
                console.error(`Soul upgrade "${upgrade_id}" gives a bonus to a non-existent stat "${stat}"`);
                has_issue = true;
            }
        });

        soul_upgrade_results[0]++;
        soul_upgrade_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });

    monster_classes.forEach((monster_class, index) => {
        const previous = monster_classes[index - 1];
        if(index === 0 ? (monster_class.min_rank !== 1 || monster_class.soul_threshold !== 0) 
                       : (monster_class.min_rank <= previous.min_rank || monster_class.soul_threshold <= previous.soul_threshold || monster_class.soul_value <= previous.soul_value)) {
            console.error(`Monster class "${monster_class.id}" is out of order: the first class starts at rank 1 and 0 souls, `
                            + `then each class needs a higher min_rank, soul_threshold and soul_value than the one before`);
            results[1]++;
        }
        if(monster_classes.findIndex(other => other.id === monster_class.id) !== index) {
            console.error(`Monster class id "${monster_class.id}" is used more than once`);
            results[1]++;
        }
        //three sub-tiers per class (docs/bestiary.md, B1): ranks 1-3 are F, 4-6 E ...
        if(monster_class.min_rank !== index * ranks_per_class + 1) {
            console.error(`Monster class "${monster_class.id}" should start at rank ${index * ranks_per_class + 1} (${ranks_per_class} sub-tiers per class)`);
            results[1]++;
        }
    });
    //each rank is worth more souls than the one below
    for(let rank = 2; rank <= max_monster_rank; rank++) {
        if(!(get_soul_value(rank) > get_soul_value(rank - 1))) {
            console.error(`Rank ${rank} is worth ${get_soul_value(rank)} souls, no more than rank ${rank - 1} (${get_soul_value(rank - 1)})`);
            results[1]++;
        }
    }
    if(!get_class_by_id(config.soul_pressure_free_class)) {
        console.error(`config.soul_pressure_free_class "${config.soul_pressure_free_class}" is not a monster class`);
        results[1]++;
    }
    Object.keys(config.soul_pressure_multipliers).forEach(stat => {
        if(!["health", "attack", "defense", "agility", "dexterity", "magic", "intuition", "attack_speed", "magic_resistance"].includes(stat) || !(config.soul_pressure_multipliers[stat] >= 1)) {
            console.error(`config.soul_pressure_multipliers has an invalid entry "${stat}": ${config.soul_pressure_multipliers[stat]} (it takes enemy stats with a multiplier of at least 1)`);
            results[1]++;
        }
    });

    //loop challenges are counted with the soul upgrades
    //same slots as equipment_slots_divs in display.js
    const equipment_slots = ["head", "torso", "arms", "ring", "weapon", "off-hand", "legs", "feet", "amulet", "artifact", "cape",
                             "pickaxe", "axe", "sickle", "shovel", "fishing_pole"];
    Object.keys(loop_challenges).forEach(challenge_id => {
        let has_issue = false;
        const challenge = loop_challenges[challenge_id];
        if(challenge.id !== challenge_id) {
            console.error(`Loop challenge "${challenge_id}" has a mismatched id "${challenge.id}"`);
            has_issue = true;
        }
        ["name", "description"].forEach(text_key => {
            if(!translations[language]?.[challenge[text_key]]) {
                console.error(`Loop challenge "${challenge_id}" has no translation provided for its ${text_key} ("${challenge[text_key]}") for your chosen language "${language}"`);
                has_issue = true;
            }
        });
        if(!(challenge.soul_bonus > 0)) {
            console.error(`Loop challenge "${challenge_id}" needs a soul_bonus above 0`);
            has_issue = true;
        }
        challenge.forbidden_slots.forEach(slot => {
            if(!equipment_slots.includes(slot)) {
                console.error(`Loop challenge "${challenge_id}" forbids a non-existent equipment slot "${slot}"`);
                has_issue = true;
            }
        });
        Object.keys(challenge.rules).forEach(rule => {
            if(!challenge_rules.includes(rule) || challenge.rules[rule] !== true) {
                console.error(`Loop challenge "${challenge_id}" has an invalid rule "${rule}": ${challenge.rules[rule]} (rules are ${challenge_rules.join(", ")}, set to true)`);
                has_issue = true;
            }
        });
        if(!challenge.forbidden_slots.length && !Object.keys(challenge.rules).length) {
            console.error(`Loop challenge "${challenge_id}" doesn't forbid anything (it needs forbidden_slots or rules)`);
            has_issue = true;
        }
        soul_upgrade_results[0]++;
        soul_upgrade_results[1]+=has_issue;
        results[0]++;
        results[1]+=has_issue;
    });
    if(!(config.challenge_mastery_soul_bonus >= 0)) {
        console.error(`config.challenge_mastery_soul_bonus should be at least 0`);
        results[1]++;
    }
    Object.keys(regression_achievement_checks).forEach(achievement_id => {
        //the achievements themselves are verified with the other achievements
        if(!achievements[achievement_id]) {
            console.error(`Regression achievement check "${achievement_id}" is for a non-existent achievement`);
            results[1]++;
        }
    });
    Object.keys(memories).forEach(memory_id => {
        const memory = memories[memory_id];
        if(memory.id !== memory_id) {
            console.error(`Memory "${memory_id}" has a mismatched id "${memory.id}"`);
            results[1]++;
        }
        ["name", "description"].forEach(text_key => {
            if(!translations[language]?.[memory[text_key]]) {
                console.error(`Memory "${memory_id}" has no translation provided for its ${text_key} ("${memory[text_key]}") for your chosen language "${language}"`);
                results[1]++;
            }
        });
        //the limbo's introduction it changes (W14)
        if(memory.limbo_intro && !translations[language]?.[memory.limbo_intro]) {
            console.error(`Memory "${memory_id}" has no translation provided for its limbo_intro ("${memory.limbo_intro}") for your chosen language "${language}"`);
            results[1]++;
        }
        results[0]++;
    });
    if(!(config.death_soul_loss >= 0 && config.death_soul_loss <= 1)) {
        console.error(`config.death_soul_loss should be between 0 and 1`);
        results[1]++;
    }
    Object.keys(omens).forEach(omen_id => {
        const omen = omens[omen_id];
        if(omen.id !== omen_id) {
            console.error(`Omen "${omen_id}" has a mismatched id "${omen.id}"`);
            results[1]++;
        }
        ["name", "description"].forEach(text_key => {
            if(!translations[language]?.[omen[text_key]]) {
                console.error(`Omen "${omen_id}" has no translation provided for its ${text_key} ("${omen[text_key]}") for your chosen language "${language}"`);
                results[1]++;
            }
        });
        [omen.event, omen.fail_event].filter(event => event !== null).forEach(event => {
            if(!omen_events.includes(event)) {
                console.error(`Omen "${omen_id}" has an invalid event "${event}" (events are ${omen_events.join(", ")})`);
                results[1]++;
            }
        });
        if(!(omen.target >= 1) || !(omen.soul_bonus > 0) || !(omen.weight > 0)) {
            console.error(`Omen "${omen_id}" needs a target of at least 1, and a soul_bonus and a weight above 0`);
            results[1]++;
        }
        results[0]++;
    });
    Object.keys(world_events).forEach(event_id => {
        const event = world_events[event_id];
        const issues = [];
        if(event.id !== event_id) {
            issues.push(`a mismatched id "${event.id}"`);
        }
        ["name", "description", "notice_text", "witness_text"].forEach(text_key => {
            if(!translations[language]?.[event[text_key]]) {
                issues.push(`no translation provided for its ${text_key} ("${event[text_key]}") for your chosen language "${language}"`);
            }
        });
        const {year, month, day, hour = 0, minute = 0} = event.start || {};
        if(!(Number.isInteger(year) && month >= 1 && month <= 12 && day >= 1 && day <= 30 && hour >= 0 && hour < 24 && minute >= 0 && minute < 60)) {
            issues.push(`an invalid start ${JSON.stringify(event.start)} (year, month 1-12, day 1-30, hour 0-23, minute 0-59)`);
        }
        if(!(event.duration > 0)) {
            issues.push(`a duration that isn't above 0`);
        }
        if(!locations[event.location_id]) {
            issues.push(`a non-existent location "${event.location_id}"`);
        }
        if(!memories[event.memory]) {
            issues.push(`a non-existent memory "${event.memory}"`);
        }
        if(!world_event_notice_places.includes(event.noticed_from)) {
            issues.push(`an invalid noticed_from "${event.noticed_from}" (should be one of: ${world_event_notice_places.join(", ")})`);
        }
        verify_time_conditions([event.conditions]).forEach(issue => issues.push(`${issue} in its conditions`));
        //verify_rewards doesn't cover items
        (event.witness_rewards.items || []).map(entry => typeof entry === "string" ? entry : entry.item).filter(item_id => !item_templates[item_id]).forEach(item_id => {
            issues.push(`a non-existent item "${item_id}" in its witness rewards`);
        });
        const outcome_ids = event.outcomes.map(outcome => outcome.id);
        event.outcomes.forEach(outcome => {
            if(!outcome.id || outcome_ids.indexOf(outcome.id) !== outcome_ids.lastIndexOf(outcome.id)) {
                issues.push(`an outcome without an id of its own ("${outcome.id}")`);
            }
            ["name", "text"].forEach(text_key => {
                if(!translations[language]?.[outcome[text_key]]) {
                    issues.push(`no translation provided for the ${text_key} of its outcome "${outcome.id}" ("${outcome[text_key]}") for your chosen language "${language}"`);
                }
            });
            verify_time_conditions([outcome.conditions]).forEach(issue => issues.push(`${issue} in the conditions of its outcome "${outcome.id}"`));
            (outcome.rewards.items || []).map(entry => typeof entry === "string" ? entry : entry.item).filter(item_id => !item_templates[item_id]).forEach(item_id => {
                issues.push(`a non-existent item "${item_id}" in the rewards of its outcome "${outcome.id}"`);
            });
        });
        if(event.outcomes.length > 0 && Object.keys(event.outcomes[event.outcomes.length - 1].conditions).length > 0) {
            //not an error as such, but then the event can end without an outcome
            console.warn(`World event "${event_id}" has conditions on its last outcome, so it can end without any`);
        }
        if(event.follows) {
            const followed = world_events[event.follows.event];
            if(!followed || followed === event) {
                issues.push(`a non-existent or invalid followed event "${event.follows.event}"`);
            } else {
                [event.follows.outcome].flat().filter(outcome_id => !followed.getOutcome(outcome_id)).forEach(outcome_id => {
                    issues.push(`a non-existent outcome "${outcome_id}" of the event it follows ("${event.follows.event}")`);
                });
                if(event.getStartMinutes() < followed.getEndMinutes()) {
                    issues.push(`a start before the end of the event it follows ("${event.follows.event}"), whose outcome isn't known yet then`);
                }
            }
        }
        issues.forEach(issue => console.error(`World event "${event_id}" has ${issue}`));
        if(!verify_rewards(event.witness_rewards, "world event", event_id)) {
            issues.push("invalid witness rewards");
        }
        event.outcomes.forEach(outcome => {
            if(!verify_rewards(outcome.rewards, "world event outcome", event_id, outcome.id)) {
                issues.push(`invalid rewards of its outcome "${outcome.id}"`);
            }
        });
        soul_upgrade_results[0]++;
        soul_upgrade_results[1] += issues.length > 0;
        results[0]++;
        results[1] += issues.length > 0;
    });
    if(!(Number.isInteger(config.anchor_slots) && config.anchor_slots >= 1)) {
        console.error(`config.anchor_slots should be a whole number of at least 1`);
        results[1]++;
    }
    if(!(config.imprint_cost_per_value >= 0 && config.imprint_min_cost >= 1)) {
        console.error(`config.imprint_cost_per_value should be at least 0 and config.imprint_min_cost at least 1`);
        results[1]++;
    }
    //other cradles (docs/world.md, W6, data/origins.js): where a life that starts on the first day can begin
    Object.keys(origins).forEach(origin_id => {
        const origin = origins[origin_id];
        const issues = [];
        if(origin.id !== origin_id) {
            issues.push(`an id "${origin.id}" that isn't its key`);
        }
        if(!locations[origin.location] || locations[origin.location].tags?.combat_zone) {
            issues.push(`a location "${origin.location}" that doesn't exist or isn't a safe place`);
        }
        if(origin.memory && !memories[origin.memory]) {
            issues.push(`a non-existent memory "${origin.memory}"`);
        }
        if(origin_id !== "Village" && !origin.memory) {
            issues.push("no memory: an origin other than the village has to be remembered from a past life");
        }
        ["name", "description", "wake_text"].filter(key => !translations[language]?.[origin[key]]).forEach(key => {
            issues.push(`no translation for its ${key} "${origin[key]}"`);
        });
        issues.forEach(issue => console.error(`Origin "${origin_id}" has ${issue}`));
        if(!verify_rewards(origin.rewards, "origin", origin_id)) {
            issues.push("invalid rewards");
        }
        results[0]++;
        results[1] += issues.length > 0;
    });
    if(!origins["Village"]) {
        console.error(`The origin "Village" is missing: a fresh game begins there`);
        results[1]++;
    }
    if(!(config.nemesis_damage_bonus >= 0 && config.nemesis_soul_multiplier >= 0)) {
        console.error(`config.nemesis_damage_bonus and config.nemesis_soul_multiplier should be at least 0`);
        results[1]++;
    }
    if(!(config.resonance_bonus_per_level >= 0 && config.resonance_max_bonus >= 0 && config.resonance_cost_share >= 0 && config.resonance_min_cost >= 0
         && Number.isInteger(config.resonance_achievement_callings) && config.resonance_achievement_callings >= 1)) {
        console.error(`config.resonance_* values should be at least 0, and config.resonance_achievement_callings a whole number of at least 1`);
        results[1]++;
    }
    if(!(Number.isInteger(config.omen_count) && config.omen_count >= 0 && config.omen_count <= Object.keys(omens).length)) {
        console.error(`config.omen_count should be a whole number from 0 to the number of omens (${Object.keys(omens).length})`);
        results[1]++;
    }
    if(!(config.omen_reroll_cost_share >= 0) || !(config.omen_reroll_min_cost >= 1) || !(config.omen_min_level >= 1) || !(config.omen_level_margin >= 0)) {
        console.error(`config.omen_reroll_cost_share and omen_level_margin should be at least 0, omen_reroll_min_cost and omen_min_level at least 1`);
        results[1]++;
    }
    ["loop_history_size", "loop_history_shown"].forEach(key => {
        if(!(Number.isInteger(config[key]) && config[key] >= 1)) {
            console.error(`config.${key} should be a whole number of at least 1`);
            results[1]++;
        }
    });

    end_time = performance.now();
    if(soul_upgrade_results[1] > 0) {
        console.log(`Finished verifying soul upgrades, loop challenges and world events in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound issue in ${soul_upgrade_results[1]} out of ${soul_upgrade_results[0]}`);
    } else {
        console.log(`Finished verifying ${soul_upgrade_results[0]} soul upgrades, loop challenges and world events in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let gem_results = [0,0];
    console.log("Began verifying gems.");
    const base_stats = character.getBaseStats();
    Object.keys(gem_types).forEach(type_id => {
        const issues = [];
        const effects = gem_types[type_id].effects || {};
        if(!Object.keys(effects).length) {
            issues.push("no effect in any kind of socket");
        }
        Object.keys(effects).forEach(category => {
            if(!socket_categories.includes(category)) {
                issues.push(`effect for a non-existent kind of socket "${category}" (should be one of ${socket_categories.join(", ")})`);
                return;
            }
            Object.keys(effects[category]).forEach(stat => {
                if(base_stats[stat] === undefined) {
                    issues.push(`non-existent stat "${stat}" in a ${category}`);
                }
                Object.keys(effects[category][stat]).forEach(stat_type => {
                    if(stat_type !== "flat" && stat_type !== "bonus") {
                        issues.push(`non-existent stat type "${stat_type}" for "${stat}" in a ${category} (should be 'flat' or 'bonus')`);
                    } else if(!(effects[category][stat][stat_type] > 0)) {
                        issues.push(`"${stat}" in a ${category} should be a positive number`);
                    }
                });
            });
        });
        issues.forEach(issue => console.error(`Gem type "${type_id}" has ${issue}`));
        gem_results[0]++;
        gem_results[1] += issues.length > 0;
    });
    gem_tiers.forEach((tier, tier_index) => {
        if(tier.class_id !== monster_classes[tier_index]?.id) {
            console.error(`Gem tier "${tier.id}" should match monster class "${monster_classes[tier_index]?.id}" (gem drops use the class index), not "${tier.class_id}"`);
            gem_results[1]++;
        }
    });
    if(gem_tiers.length !== monster_classes.length) {
        console.error(`There should be as many gem tiers (${gem_tiers.length}) as monster classes (${monster_classes.length})`);
        gem_results[1]++;
    }
    Object.keys(gem_list).forEach(gem_id => {
        if(!item_templates[gem_id]?.tags.gem || item_templates[gem_id].gem_type !== gem_list[gem_id].type_id || item_templates[gem_id].gem_tier !== gem_list[gem_id].tier_index) {
            console.error(`Gem "${gem_id}" has no matching item template`);
            gem_results[1]++;
        }
    });
    ["trash", "common", "uncommon", "rare", "epic", "legendary", "mythical"].forEach(rarity => {
        if(!(Number.isInteger(config.gem_sockets_by_rarity?.[rarity]) && config.gem_sockets_by_rarity[rarity] >= 0)) {
            console.error(`config.gem_sockets_by_rarity.${rarity} should be a whole number of at least 0`);
            gem_results[1]++;
        }
    });
    if(!(Number.isInteger(config.gem_jewelry_sockets) && config.gem_jewelry_sockets >= 0)) {
        console.error(`config.gem_jewelry_sockets should be a whole number of at least 0`);
        gem_results[1]++;
    }
    if(!(config.gem_tier_multiplier >= 1) || !(Number.isInteger(config.gem_fuse_count) && config.gem_fuse_count >= 2) || !(config.gem_drop_chance >= 0 && config.gem_drop_chance <= 1)) {
        console.error(`config.gem_tier_multiplier should be at least 1, config.gem_fuse_count a whole number of at least 2 and config.gem_drop_chance from 0 to 1`);
        gem_results[1]++;
    }
    results[0] += gem_results[0];
    results[1] += gem_results[1];
    end_time = performance.now();
    if(gem_results[1] > 0) {
        console.log(`Finished verifying gems in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${gem_results[1]} issues`);
    } else {
        console.log(`Finished verifying ${gem_results[0]} gem types in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    //affixes (docs/affixes.md): the families, their stats and skills, the config, and enough families for every slot and tier
    start_time = performance.now();
    let affix_results = [0,0];
    console.log("Began verifying affixes.");
    const item_rarities = ["trash", "common", "uncommon", "rare", "epic", "legendary", "mythical"];
    Object.keys(affix_families).forEach(family_id => {
        const family = affix_families[family_id];
        const issues = [];
        if(family.id !== family_id) {
            issues.push(`its id is "${family.id}"`);
        }
        if(!affix_kinds.includes(family.kind)) {
            issues.push(`an invalid kind "${family.kind}" (should be one of: ${affix_kinds.join(", ")})`);
        }
        if(typeof family.name !== "string" || !family.name) {
            issues.push(`no name`);
        }
        if(!Array.isArray(family.slots) || !family.slots.length || family.slots.some(slot => !affix_slots.includes(slot))) {
            issues.push(`invalid slots (should be some of: ${affix_slots.join(", ")})`);
        }
        if(!(Number.isInteger(family.min_tier) && family.min_tier >= 1 && family.min_tier <= monster_classes.length)) {
            issues.push(`an invalid min_tier "${family.min_tier}" (a whole number from 1 to ${monster_classes.length})`);
        }
        if(!(family.weight > 0)) {
            issues.push(`a weight that isn't above 0`);
        }
        if(family.kind !== "major" || family.stat || family.skill) {
            if(family.skill) {
                if(!skills[family.skill]) {
                    issues.push(`a non-existent skill "${family.skill}"`);
                }
            } else if(family.work) {
                if(activities[family.work]?.type !== "GATHERING") {
                    issues.push(`the work "${family.work}", which isn't a gathering activity`);
                }
            } else if(character.getBaseStats()[family.stat] === undefined) {
                issues.push(`a non-existent stat "${family.stat}"`);
            } else if(!stat_names[family.stat]) {
                issues.push(`the stat "${family.stat}", which has no name in stat_names (misc.js)`);
            } else if(!["flat", "percent"].includes(family.type)) {
                issues.push(`an invalid type "${family.type}" (flat or percent)`);
            }
            if(!Array.isArray(family.range) || family.range.length !== 2 || !(family.range[0] >= 0) || !(family.range[1] >= family.range[0])) {
                issues.push(`an invalid range (should be [min, max], 0 <= min <= max)`);
            }
            if(!affix_growths.includes(family.growth)) {
                issues.push(`an invalid growth "${family.growth}" (should be one of: ${affix_growths.join(", ")})`);
            }
            if(!affix_rarity_scalings.includes(family.rarity_scaling)) {
                issues.push(`an invalid rarity_scaling "${family.rarity_scaling}" (should be one of: ${affix_rarity_scalings.join(", ")})`);
            }
            if(family.flag && (family.type !== "flat" || family.growth !== "none")) {
                issues.push(`a flag that isn't flat with the growth "none"`);
            }
            //a family's own growth per tier (A5, Rending) replaces config.affix_flat_tier_growth, so only a flat one with the flat growth takes it
            if(family.tier_growth !== undefined && (!(family.tier_growth >= 1) || family.type !== "flat" || family.growth !== "flat")) {
                issues.push(`an invalid tier_growth ${family.tier_growth} (a number of at least 1, on a flat family with the growth "flat")`);
            }
        }
        if(family.kind === "major") {
            //majors (A3): an effect, a text with its value, an element or a family where it needs one, a range and a growth
            if(!major_effects.includes(family.major)) {
                issues.push(`an invalid major "${family.major}" (should be one of: ${major_effects.join(", ")})`);
            }
            if(typeof family.text !== "string" || !family.text.includes("{value}")) {
                issues.push(`no text with "{value}"`);
            }
            if(family.major === "edge" && !["fire", "frost", "lightning"].includes(family.element)) {
                issues.push(`an edge without an element (fire, frost or lightning)`);
            }
            if(family.major === "bane" && !enemy_families[family.family]) {
                issues.push(`a bane of "${family.family}", which isn't a family of enemies`);
            }
            if(!Array.isArray(family.range) || family.range.length !== 2 || !(family.range[0] >= 0) || !(family.range[1] >= family.range[0])) {
                issues.push(`an invalid range (should be [min, max], 0 <= min <= max)`);
            }
            if(!affix_growths.includes(family.growth) || !affix_rarity_scalings.includes(family.rarity_scaling)) {
                issues.push(`an invalid growth or rarity_scaling`);
            }
            if(config.major_affix_caps?.[family.major] === undefined) {
                issues.push(`no cap in config.major_affix_caps.${family.major}`);
            }
        }
        if(family.weapon_types !== undefined && (!Array.isArray(family.weapon_types) || !family.weapon_types.length
           || family.weapon_types.some(type => !weapon_type_to_skill[type]) || family.slots.some(slot => slot !== "weapon"))) {
            issues.push(`invalid weapon_types (some of: ${Object.keys(weapon_type_to_skill).join(", ")}, on a family of weapons only)`);
        }
        if(issues.length) {
            console.error(`Affix "${family_id}" has ${issues.join("; ")}`);
        }
        affix_results[0]++;
        affix_results[1] += issues.length > 0;
    });
    item_rarities.forEach(rarity => {
        ["affix_counts_by_rarity", "major_affixes_by_rarity"].forEach(config_key => {
            if(!(Number.isInteger(config[config_key]?.[rarity]) && config[config_key][rarity] >= 0)) {
                console.error(`config.${config_key}.${rarity} should be a whole number of at least 0`);
                affix_results[1]++;
            }
        });
    });
    if(!(config.affix_roll_step > 0 && config.affix_roll_step <= 1) || !(config.affix_flat_tier_growth >= 1) || !(config.affix_percent_tier_growth >= 1)
        || !(config.affix_skill_levels_per_tier >= 0) || !(config.affix_value_share >= 0) || !(config.major_affix_value_share >= 0)
        || !(config.armor_penetration_max_share >= 0 && config.armor_penetration_max_share <= 1)) {
        console.error(`The affix config (affix_roll_step from 0 to 1, affix_flat_tier_growth and affix_percent_tier_growth at least 1, affix_skill_levels_per_tier, affix_value_share and major_affix_value_share at least 0, armor_penetration_max_share from 0 to 1) is invalid`);
        affix_results[1]++;
    }
    //essences and reforging (A4): one essence per tier, an item of each, and the reforge config
    const essence_tiers = affix_essences.map(essence => essence.tier).sort((a, b) => a - b);
    if(essence_tiers.length !== monster_classes.length || essence_tiers.some((tier, index) => tier !== index + 1)) {
        console.error(`The essences should be one per tier, from 1 to ${monster_classes.length}; they are of the tiers ${essence_tiers.join(", ")}`);
        affix_results[1]++;
    }
    affix_essences.forEach(essence => {
        const item = item_templates[essence.id];
        if(!item?.tags?.essence || item.essence_tier !== essence.tier || !(item.getBaseValue() > 0)) {
            console.error(`The essence "${essence.id}" has no item with the tag essence, its tier and a value`);
            affix_results[1]++;
        }
    });
    if(!(config.reforge_essences >= 1) || !(config.reforge_major_essences >= config.reforge_essences) || !(config.reforge_money_share >= 0)
        || !(Number.isInteger(config.reforge_offers) && config.reforge_offers >= 1) || !(config.enchanting_min_roll >= 0 && config.enchanting_min_roll < 1)
        || !(config.enchanting_third_offer_level >= 1) || !(config.enchanting_xp_per_tier > 0)
        || !(config.essence_base_value > 0) || !(config.essence_value_growth >= 1)) {
        console.error(`The reforge config (reforge_essences at least 1, reforge_major_essences at least that, reforge_money_share at least 0, reforge_offers a whole number from 1, enchanting_min_roll from 0 to under 1, enchanting_third_offer_level and enchanting_xp_per_tier above 0, essence_base_value above 0, essence_value_growth at least 1) is invalid`);
        affix_results[1]++;
    }
    if(!skills["Enchanting"]) {
        console.error(`The skill "Enchanting" (reforging) is missing`);
        affix_results[1]++;
    }
    //every slot of every tier has enough families of distinct groups for the most affixes an item can get
    const most_ordinary = Math.max(...item_rarities.map(rarity => config.affix_counts_by_rarity?.[rarity] || 0));
    affix_slots.forEach(slot => {
        for(let tier = 1; tier <= monster_classes.length; tier++) {
            const groups = new Set(get_affix_pool({slot, tier, context: {awakened: false}}).map(entry => entry.family.group));
            if(groups.size < most_ordinary) {
                console.error(`Affixes: a ${slot} of tier ${tier} can draw from ${groups.size} groups of affixes, fewer than the ${most_ordinary} a mythical item gets`);
                affix_results[1]++;
            }
        }
    });
    //every slot of every tier has a major, for the legendary and mythical items
    const most_majors = Math.max(...item_rarities.map(rarity => config.major_affixes_by_rarity?.[rarity] || 0));
    affix_slots.forEach(slot => {
        for(let tier = 1; tier <= monster_classes.length && most_majors > 0; tier++) {
            if(!get_affix_pool({slot, tier, major: true, context: {awakened: false}}).length) {
                console.error(`Affixes: a ${slot} of tier ${tier} has no major to draw`);
                affix_results[1]++;
            }
        }
    });
    //affix themes of materials, components and capes (A2): family ids
    const material_groups = new Set(Object.values(material_properties).map(material => material.group));
    Object.keys(affix_themes_by_group).forEach(group => {
        if(!material_groups.has(group)) {
            console.error(`affix_themes_by_group has the group "${group}", which no material of material_properties has`);
            affix_results[1]++;
        }
        Object.keys(affix_themes_by_group[group]).forEach(family_id => {
            if(!affix_families[family_id] || !(affix_themes_by_group[group][family_id] >= 0)) {
                console.error(`The affix themes of the group "${group}" have "${family_id}", which isn't an affix family or has a weight multiplier below 0`);
                affix_results[1]++;
            }
        });
    });
    Object.keys(material_properties).forEach(material_key => {
        Object.keys(material_properties[material_key].affix_themes || {}).forEach(family_id => {
            if(!affix_families[family_id] || !(material_properties[material_key].affix_themes[family_id] >= 0)) {
                console.error(`The material "${material_key}" has an affix theme for "${family_id}", which isn't an affix family or has a weight multiplier below 0`);
                affix_results[1]++;
            }
        });
    });
    Object.keys(item_templates).forEach(item_id => {
        Object.keys(item_templates[item_id].affix_themes || {}).forEach(family_id => {
            if(!affix_families[family_id] || !(item_templates[item_id].affix_themes[family_id] >= 0)) {
                console.error(`Item "${item_id}" has an affix theme for "${family_id}", which isn't an affix family or has a weight multiplier below 0`);
                affix_results[1]++;
            }
        });
    });
    results[0] += affix_results[0];
    results[1] += affix_results[1];
    end_time = performance.now();
    if(affix_results[1] > 0) {
        console.log(`Finished verifying affixes in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${affix_results[1]} issues`);
    } else {
        console.log(`Finished verifying ${affix_results[0]} affix families in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let spell_results = [0,0];
    console.log("Began verifying spells.");
    const magic_issue = (message) => {
        console.error(message);
        spell_results[1]++;
    };
    Object.keys(spells).forEach(spell_id => {
        const spell = spells[spell_id];
        spell_results[0]++;
        if(spell.id !== spell_id) {
            magic_issue(`Spell "${spell_id}" has a wrong id "${spell.id}"`);
        }
        if(skills[spell.school]?.category !== "Magic" || skills[spell.school]?.is_parent) {
            magic_issue(`Spell "${spell_id}" has a school "${spell.school}" that isn't a skill of the category "Magic"`);
        }
        if(!spell.combat && !spell.utility) {
            magic_issue(`Spell "${spell_id}" is neither a combat nor a utility spell`);
        }
        //an element is a kind of damage of enemy_weaknesses.js, on a spell that deals damage (B7) or a brand (M6)
        if(spell.element !== null && spell.element !== undefined && (!damage_kinds[spell.element]?.element || (!spell.damage && !spell.brand))) {
            magic_issue(`Spell "${spell_id}" has an element "${spell.element}" that isn't one of the elements of enemy_weaknesses.js, or deals no damage`);
        }
        //a weapon brand (M6, docs/magic.md): a hit of its element on each blow, for mana, while its effect (group tag "brand") is active
        if(spell.brand !== null && spell.brand !== undefined) {
            const brand = spell.brand;
            if(typeof brand !== "object" || Array.isArray(brand)) {
                magic_issue(`Spell "${spell_id}" has a brand that isn't an object`);
            } else {
                if(!(typeof brand.power === "number" && brand.power > 0)) {
                    magic_issue(`Spell "${spell_id}" has a brand without a power above 0`);
                }
                if(!(typeof brand.mana_per_hit === "number" && brand.mana_per_hit > 0)) {
                    magic_issue(`Spell "${spell_id}" has a brand without a mana_per_hit above 0`);
                }
                if(brand.xp !== undefined && !(typeof brand.xp === "number" && brand.xp >= 0)) {
                    magic_issue(`Spell "${spell_id}" has a brand whose xp isn't a number of at least 0`);
                }
                if(!damage_kinds[spell.element]?.element) {
                    magic_issue(`Spell "${spell_id}" is a brand without an element of enemy_weaknesses.js`);
                }
                if(!spell.effect || !effect_templates[spell.effect.id]?.group_tags?.brand) {
                    magic_issue(`Spell "${spell_id}" is a brand without an effect that has the group tag "brand"`);
                }
                if(spell.damage || spell.heal) {
                    magic_issue(`Spell "${spell_id}" is a brand with damage or a heal of its own`);
                }
            }
        }
        if(!(typeof spell.mana_cost === "number" && spell.mana_cost > 0)) {
            magic_issue(`Spell "${spell_id}" should cost more than 0 mana, not "${spell.mana_cost}"`);
        }
        if(!(Number.isInteger(spell.cooldown) && spell.cooldown >= 0)) {
            magic_issue(`Spell "${spell_id}" has a wrong cooldown "${spell.cooldown}" (a whole number of hero actions)`);
        }
        if(!Object.values(cast_conditions).includes(spell.cast_condition)) {
            magic_issue(`Spell "${spell_id}" has an unknown cast condition "${spell.cast_condition}"`);
        }
        if(!spell.damage && !spell.heal && !spell.effect && !spell.cleanse && !spell.heals_wounds && !spell.enemy_effect && !spell.caster_effect) {
            magic_issue(`Spell "${spell_id}" does nothing (no damage, heal, effect, combat modifier, cleanse or wounds closed)`);
        }
        if(spell.damage && spell.damage.ignores_resistance !== undefined && typeof spell.damage.ignores_resistance !== "boolean") {
            magic_issue(`Spell "${spell_id}" should have damage.ignores_resistance as true or false`);
        }
        //combat modifiers (M4): on the enemies (enemy_effect) or on the hero (caster_effect), for a number of their actions
        [["enemy_effect", spell.enemy_effect], ["caster_effect", spell.caster_effect]].filter(([, effect]) => effect).forEach(([key, effect]) => {
            if(!spell.combat) {
                magic_issue(`Spell "${spell_id}" has a ${key}, but isn't a combat spell`);
            }
            if(!(Number.isInteger(effect.actions) && effect.actions > 0)) {
                magic_issue(`Spell "${spell_id}" has a ${key} that lasts a wrong number of actions "${effect.actions}" (a whole number above 0)`);
            }
            if(!translations[language]?.[effect.text]) {
                magic_issue(`Spell "${spell_id}" has a ${key} without a translated text ("${effect.text}")`);
            }
            if(typeof effect.stats !== "object" || !effect.stats || Object.keys(effect.stats).length === 0) {
                magic_issue(`Spell "${spell_id}" has a ${key} that changes no stat`);
            } else {
                Object.keys(effect.stats).forEach(stat => {
                    const change = effect.stats[stat];
                    const is_valid = stat === "attack_count" ? (Number.isInteger(change?.flat) && change.flat > 0 && Object.keys(change).length === 1)
                                   : ["attack_speed", "attack_power"].includes(stat) ? (change?.multiplier > 0 && Object.keys(change).length === 1)
                                   : false;
                    if(!is_valid) {
                        magic_issue(`Spell "${spell_id}" has a wrong ${key} stat "${stat}": ${JSON.stringify(change)} `
                                    + `(attack_speed or attack_power with a multiplier above 0, attack_count with a whole flat above 0)`);
                    }
                });
            }
            if(key === "caster_effect" && (effect.target_count !== undefined || effect.all_targets !== undefined)) {
                magic_issue(`Spell "${spell_id}" has a caster_effect with targets (it's only on the hero)`);
            }
            if(key === "enemy_effect" && (!(Number.isInteger(effect.target_count ?? 1) && (effect.target_count ?? 1) >= 1)
                                           || (effect.all_targets !== undefined && typeof effect.all_targets !== "boolean"))) {
                magic_issue(`Spell "${spell_id}" has an enemy_effect with a wrong target_count or all_targets`);
            }
        });
        if(spell.damage && (!(spell.damage.power > 0) || !(Number.isInteger(spell.damage.target_count ?? 1) && (spell.damage.target_count ?? 1) >= 1) || !spell.combat
                            || (spell.damage.all_targets !== undefined && typeof spell.damage.all_targets !== "boolean"))) {
            magic_issue(`Spell "${spell_id}" has wrong damage ${JSON.stringify(spell.damage)} (power above 0, a whole target count or all_targets, and only in combat)`);
        }
        (spell.damage?.modifiers || []).forEach((modifier, index) => {
            if(!modifier || typeof modifier.conditions !== "object" || !(modifier.multiplier > 0) || !translations[language]?.[modifier.text]) {
                magic_issue(`Spell "${spell_id}" has a wrong damage modifier ${index} (conditions, a multiplier above 0 and a translated text)`);
                return;
            }
            verify_time_conditions([modifier.conditions]).forEach(issue => magic_issue(`Spell "${spell_id}" has ${issue} in its damage modifier ${index}`));
        });
        if(spell.required) {
            if(typeof spell.required !== "object" || Array.isArray(spell.required)) {
                magic_issue(`Spell "${spell_id}" has required conditions that aren't one condition object`);
            } else {
                verify_time_conditions([spell.required]).forEach(issue => magic_issue(`Spell "${spell_id}" has ${issue} in its required conditions`));
            }
            if(!translations[language]?.[spell.required_text]) {
                magic_issue(`Spell "${spell_id}" has required conditions, but no translated required_text ("${spell.required_text}")`);
            }
        }
        if(typeof spell.drains_mana !== "boolean" || typeof spell.cleanse !== "boolean") {
            magic_issue(`Spell "${spell_id}" should have drains_mana and cleanse as true or false`);
        }
        if(!(Number.isInteger(spell.recast_minutes) && spell.recast_minutes >= 0) || (spell.recast_minutes > 0 && spell.combat)) {
            magic_issue(`Spell "${spell_id}" has a wrong recast_minutes "${spell.recast_minutes}" (a whole number, only for spells that aren't combat spells)`);
        }
        if(!(Number.isInteger(spell.heals_wounds) && spell.heals_wounds >= 0) || (spell.heals_wounds > 0 && spell.combat)) {
            magic_issue(`Spell "${spell_id}" has a wrong heals_wounds "${spell.heals_wounds}" (a whole number, only for spells that aren't combat spells)`);
        }
        if(spell.cast_condition === cast_conditions.has_debuff && !spell.cleanse) {
            magic_issue(`Spell "${spell_id}" is cast when a harmful effect is on the hero, but doesn't cleanse it`);
        }
        if(spell.cleanse && spell.combat && spell.cast_condition !== cast_conditions.has_debuff) {
            magic_issue(`Spell "${spell_id}" cleanses in combat, but isn't waiting for a harmful effect (cast condition "has_debuff")`);
        }
        if(spell.heal && !(spell.heal.power > 0)) {
            magic_issue(`Spell "${spell_id}" has a wrong heal power "${spell.heal.power}"`);
        }
        if(spell.effect && (!effect_templates[spell.effect.id] || !(spell.effect.duration > 0))) {
            magic_issue(`Spell "${spell_id}" gives a non-existent effect "${spell.effect.id}" or for no time (${spell.effect.duration})`);
        }
        //magic at work (M7): a work spell is kept up while the hero works, so the flat regeneration outside combat must pay for it
        if(spell.effect && effect_templates[spell.effect.id]?.work) {
            if(!spell.utility) {
                magic_issue(`Spell "${spell_id}" helps work (its effect has a work part) but isn't a utility spell`);
            } else if(spell.mana_cost > config.awakened_mana_regen * spell.effect.duration) {
                magic_issue(`Spell "${spell_id}" costs ${spell.mana_cost} mana, more than the flat regeneration of its ${spell.effect.duration} minutes`
                            +` (${config.awakened_mana_regen * spell.effect.duration}): keeping it up would need meditating`);
            }
        }
        if(spell.cast_condition === cast_conditions.effect_inactive && !spell.effect) {
            magic_issue(`Spell "${spell_id}" waits for its effect to end, but has none`);
        }
        if(spell.cast_condition === cast_conditions.health_below && !spell.heal) {
            magic_issue(`Spell "${spell_id}" is cast when the hero is hurt, but doesn't heal`);
        }
        [spell.name, spell.description].filter(key => !translations[language]?.[key]).forEach(key => {
            magic_issue(`Spell "${spell_id}" has a missing translation "${key}"`);
        });
        if(!(typeof spell.xp === "number" && spell.xp >= 0)) {
            magic_issue(`Spell "${spell_id}" has a wrong xp "${spell.xp}"`);
        }
    });
    Object.keys(book_stats).forEach(book_id => {
        (book_stats[book_id].rewards?.spells || []).filter(spell_id => !spells[spell_id]).forEach(spell_id => {
            magic_issue(`Book "${book_id}" teaches a non-existent spell "${spell_id}"`);
        });
    });
    if(!(Number.isInteger(config.spell_slots_base) && config.spell_slots_base >= 1 && Number.isInteger(config.spell_slots_max) && config.spell_slots_max >= config.spell_slots_base)) {
        magic_issue(`config.spell_slots_base should be a whole number of at least 1, and config.spell_slots_max at least as much`);
    }
    if(!(config.awakened_magic > 0 && config.awakened_max_mana > 0 && config.heal_cast_threshold > 0 && config.heal_cast_threshold <= 1)) {
        magic_issue(`config.awakened_magic and awakened_max_mana should be above 0, and heal_cast_threshold from 0 to 1`);
    }
    //M5: the numbers the combat balance model (combat_balance.js) reads
    if(!(config.unfocused_spell_power_share > 0 && config.unfocused_spell_power_share <= 1)) {
        magic_issue(`config.unfocused_spell_power_share should be above 0 and at most 1 (a share of a focus of the weapon's tier)`);
    }
    if(!(config.awakened_mana_regen >= 0 && config.mana_regen_percent >= 0 && config.meditation_mana_regen_per_level >= 0)) {
        magic_issue(`config.awakened_mana_regen, mana_regen_percent and meditation_mana_regen_per_level should be at least 0`);
    }
    if(!(config.staff_spell_power_multiplier > 0)) {
        magic_issue(`config.staff_spell_power_multiplier should be above 0`);
    }
    const hero_base_stats = character.getBaseStats();
    Object.keys(skill_stat_multipliers).forEach(stat => {
        if(hero_base_stats[stat] === undefined) {
            magic_issue(`skill_stat_multipliers has "${stat}", which isn't a stat of the hero`);
        }
        skill_stat_multipliers[stat].filter(skill_id => !skills[skill_id]).forEach(skill_id => {
            magic_issue(`skill_stat_multipliers["${stat}"] has a non-existent skill "${skill_id}"`);
        });
    });
    if(!(config.enemy_magic_resistance_share >= 0)) {
        magic_issue(`config.enemy_magic_resistance_share should be at least 0`);
    }
    if(!(config.armor_magic_resistance_share >= 0 && config.armor_magic_resistance_share <= 1)) {
        magic_issue(`config.armor_magic_resistance_share should be from 0 to 1`);
    }
    Object.keys(enemy_templates).forEach(enemy_id => {
        if(!attack_damage_types.includes(enemy_templates[enemy_id].attack_damage_type)) {
            magic_issue(`Enemy "${enemy_id}" has an unknown attack_damage_type "${enemy_templates[enemy_id].attack_damage_type}" (${attack_damage_types.join(" or ")})`);
        }
    });
    (config.mana_rich_locations || []).filter(location_id => !locations[location_id]).forEach(location_id => {
        magic_issue(`config.mana_rich_locations has a non-existent location "${location_id}"`);
    });
    Object.keys(guilds).forEach(guild_id => {
        if(guilds[guild_id].has_exams && !memories[guilds[guild_id].exam_memory]) {
            magic_issue(`Guild "${guild_id}" has exams, but its exam_memory "${guilds[guild_id].exam_memory}" isn't a memory`);
        }
        const ranks = guilds[guild_id].spell_slot_ranks || [];
        ranks.filter(rank => !(Number.isInteger(rank) && rank >= 0 && rank < guilds[guild_id].rank_names.length)).forEach(rank => {
            magic_issue(`Guild "${guild_id}" gives a spell slot at a rank "${rank}" outside of its ranks`);
        });
    });
    Object.keys(enemy_templates).forEach(enemy_id => {
        const value = enemy_templates[enemy_id].stats.magic_resistance;
        if(!(typeof value === "number" && value >= 0)) {
            magic_issue(`Enemy "${enemy_id}" has a wrong magic resistance "${value}"`);
        }
    });
    //foci, wands and staffs (M3): one focus per gem, a valid power, tier and school, and the wand and the staff they make
    if(!Array.isArray(config.focus_power_by_tier) || config.focus_power_by_tier.length !== gem_tiers.length
        || config.focus_power_by_tier.some(power => !(typeof power === "number" && power > 0))) {
        magic_issue(`config.focus_power_by_tier should have a power above 0 for each of the ${gem_tiers.length} gem tiers`);
    }
    ["focus_attack_share", "focus_affinity_bonus", "staff_spell_power_multiplier", "mages_workshop_base_tier"].forEach(key => {
        if(!(typeof config[key] === "number" && config[key] > 0)) {
            magic_issue(`config.${key} should be a number above 0, not "${config[key]}"`);
        }
    });
    Object.keys(config.weapon_type_stats || {}).forEach(weapon_type => {
        if(!weapon_types.includes(weapon_type)) {
            magic_issue(`config.weapon_type_stats has stats for a non-existent weapon type "${weapon_type}"`);
        }
        Object.keys(config.weapon_type_stats[weapon_type]).forEach(stat => {
            if(character.getBaseStats()[stat] === undefined) {
                magic_issue(`config.weapon_type_stats.${weapon_type} has a non-existent stat "${stat}"`);
            }
        });
    });
    weapon_types.forEach(weapon_type => {
        if(!skills[weapon_type_to_skill[weapon_type]]) {
            magic_issue(`Weapon type "${weapon_type}" has no weapon skill (weapon_type_to_skill in data/skills.js)`);
        }
    });
    const any_short_handle = Object.values(item_templates).find(item => item.component_type === "short handle");
    const any_long_handle = Object.values(item_templates).find(item => item.component_type === "long handle");
    Object.keys(gem_list).forEach(gem_id => {
        const focus = item_templates[get_focus_id(gem_id)];
        spell_results[0]++;
        if(!focus?.tags.focus) {
            magic_issue(`Gem "${gem_id}" has no focus "${get_focus_id(gem_id)}"`);
            return;
        }
        if(focus.gem_id !== gem_id || focus.component_tier !== gem_list[gem_id].tier_index + 1) {
            magic_issue(`Focus "${focus.id}" should be made of "${gem_id}" and be of tier ${gem_list[gem_id].tier_index + 1}`);
        }
        if(!(focus.focus_power > 0) || !(focus.attack_value > 0)) {
            magic_issue(`Focus "${focus.id}" has a wrong focus power "${focus.focus_power}" or attack "${focus.attack_value}"`);
        }
        if(focus.focus_school && (skills[focus.focus_school]?.category !== "Magic" || skills[focus.focus_school].is_parent)) {
            magic_issue(`Focus "${focus.id}" favours "${focus.focus_school}", which isn't a school of magic`);
        }
        Object.keys(focus.component_stats).forEach(stat => {
            if(character.getBaseStats()[stat] === undefined) {
                magic_issue(`Focus "${focus.id}" has a non-existent stat "${stat}"`);
            }
        });
        [[any_short_handle, "wand"], [any_long_handle, "staff"]].forEach(([handle, weapon_type]) => {
            try {
                const weapon = new Weapon({components: {head: focus.id, handle: handle.id}});
                if(weapon.weapon_type !== weapon_type || !weapon.tags["focus weapon"] || !(weapon.getFocusPower() > 0)) {
                    magic_issue(`Focus "${focus.id}" on "${handle.id}" doesn't make a ${weapon_type} with a focus power`);
                }
            } catch(error) {
                magic_issue(`Focus "${focus.id}" on "${handle?.id}" can't make a ${weapon_type}: ${error}`);
            }
        });
    });
    //magic resistance on equipment and effects is never negative
    Object.values(item_templates).forEach(item => {
        const stats = item.tags.equippable && !item.components ? item.getStats?.() : item.component_stats;
        if(stats?.magic_resistance && !(stats.magic_resistance.flat >= 0 || stats.magic_resistance.multiplier >= 1)) {
            magic_issue(`Item "${item.id}" lowers magic resistance`);
        }
    });

    results[0] += spell_results[0];
    results[1] += spell_results[1];
    end_time = performance.now();
    if(spell_results[1] > 0) {
        console.log(`Finished verifying magic in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${spell_results[1]} issues`);
    } else {
        console.log(`Finished verifying ${spell_results[0]} spells in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    start_time = performance.now();
    let translation_results = [0,0];
    Object.values(translations_for_verifier).forEach(translation_category => {
        const unique_keys = {};
        Object.keys(translation_category).forEach(key => {

            translation_results[0]++;
            results[0]++;

            if(unique_keys[key]) {

                console.error(`Translation key "${key}" is used multiple times!`);
                translation_results[1]++;
                results[1]++;
            } else {
                unique_keys[key] = true;
            }
        });
    });

    start_time = performance.now();
    let worker_results = [0,0];
    console.log("Began verifying hired workers.");
    const worker_issue = (message) => {
        console.error(message);
        worker_results[1]++;
        results[1]++;
    };
    {
        //the config (docs/workers.md)
        const grades = config.worker_grades;
        if(!Array.isArray(grades) || grades.length !== monster_classes.length || grades.some((grade, index) => grade !== monster_classes[index].id)) {
            worker_issue(`config.worker_grades should be the monster classes, in order (${monster_classes.map(monster_class => monster_class.id).join(", ")})`);
        }
        (grades || []).forEach(grade => {
            const range = config.worker_grade_levels?.[grade];
            if(!Array.isArray(range) || !(range[0] >= 1) || !(range[1] >= range[0])) {
                worker_issue(`config.worker_grade_levels has no valid [lowest, highest] level for grade ${grade}`);
            }
            if(!(config.worker_hiring_fees?.[grade] >= 0)) {
                worker_issue(`config.worker_hiring_fees has no fee for grade ${grade}`);
            }
        });
        [["worker_hall_candidates", 1], ["worker_time_multiplier", 1], ["worker_unpaid_days", 1], ["worker_base_slots", 1],
         ["workers_per_activity", 1], ["stockpile_capacity_per_worker", 1]].forEach(([key, minimum]) => {
            if(!(config[key] >= minimum)) {
                worker_issue(`config.${key} should be a number of at least ${minimum}`);
            }
        });
        if(!(config.worker_piece_share >= 0 && config.worker_piece_share <= 1)) {
            worker_issue(`config.worker_piece_share should be between 0 and 1`);
        }
        if(!(config.worker_shift?.from >= 0 && config.worker_shift?.to <= 24 && config.worker_shift.from < config.worker_shift.to)) {
            worker_issue(`config.worker_shift should be {from, to}, hours with from < to`);
        }
        (config.worker_hazard_types || []).filter(type => !location_types[type]).forEach(type => {
            worker_issue(`config.worker_hazard_types lists a non-existent location type "${type}"`);
        });

        //growth (H2): potentials, levels, traits, share terms, Stewardship
        (grades || []).forEach(grade => {
            const potentials = config.worker_grade_potentials?.[grade];
            const levels = config.worker_grade_levels?.[grade];
            if(!Array.isArray(potentials) || !(potentials[1] >= potentials[0]) || !(potentials[1] <= config.worker_max_level)) {
                worker_issue(`config.worker_grade_potentials has no valid [lowest, highest] potential for grade ${grade}, at most config.worker_max_level`);
            } else if(Array.isArray(levels) && potentials[1] < levels[1]) {
                worker_issue(`config.worker_grade_potentials of grade ${grade} should reach at least the highest level at hire (${levels[1]})`);
            }
        });
        if(!(config.worker_level_minutes > 0) || !(config.worker_level_growth >= 1)) {
            worker_issue(`config.worker_level_minutes should be above 0 and config.worker_level_growth at least 1`);
        }
        [["worker_trait_chance", 0, 1], ["worker_kind_share", 0, 1], ["worker_min_share", 0, 1]].forEach(([key, from, to]) => {
            if(!(config[key] >= from && config[key] <= to)) {
                worker_issue(`config.${key} should be between ${from} and ${to}`);
            }
        });
        if(!skills["Stewardship"]) {
            worker_issue(`the skill "Stewardship" is missing`);
        } else {
            if(!Array.isArray(config.stewardship_slot_levels) || config.stewardship_slot_levels.some(level => !(level >= 1 && level <= skills["Stewardship"].max_level))) {
                worker_issue(`config.stewardship_slot_levels should be levels of Stewardship`);
            }
            ["stewardship_trait_level", "stewardship_potential_level"].forEach(key => {
                if(!(config[key] >= 0 && config[key] <= skills["Stewardship"].max_level)) {
                    worker_issue(`config.${key} should be a level of Stewardship`);
                }
            });
        }
        //logistics (H3)
        if(!Array.isArray(config.haul_hours) || !config.haul_hours.length || config.haul_hours.some(hour => !(Number.isInteger(hour) && hour >= 0 && hour < 24))) {
            worker_issue(`config.haul_hours should be a list of hours (0 to 23)`);
        }
        if(!(config.haul_fee_per_unit_hour >= 0)) {
            worker_issue(`config.haul_fee_per_unit_hour should be at least 0`);
        }
        if(!config.worker_grades.includes(config.worker_garden_grade) || !(config.workers_per_garden >= 1)) {
            worker_issue(`config.worker_garden_grade should be a grade and config.workers_per_garden at least 1`);
        }
        if(!Object.values(property_upgrades).some(upgrade => upgrade.effects?.worker_slots > 0)) {
            worker_issue(`no property upgrade gives worker slots (the Bunkhouse)`);
        }
        //the world (H4)
        [["worker_native_time_multiplier", 0, 1], ["worker_reputation_share_cut", 0, 0.5], ["worker_past_hand_xp_multiplier", 1, 5]].forEach(([key, from, to]) => {
            if(!(config[key] > from && config[key] <= to)) {
                worker_issue(`config.${key} should be above ${from} and at most ${to}`);
            }
        });
        if(!(config.worker_reputation_grade_tier > 0) || !(config.worker_reputation_share_tier >= config.worker_reputation_grade_tier)) {
            worker_issue(`config.worker_reputation_grade_tier should be above 0 and config.worker_reputation_share_tier at least as high`);
        }
        ["familiar_faces_days", "worker_past_hands_max", "crew_boss_workers", "many_hands_hires"].filter(key => !(Number.isInteger(config[key]) && config[key] >= 1)).forEach(key => {
            worker_issue(`config.${key} should be a whole number, at least 1`);
        });
        if(!memories["Familiar faces"]) {
            worker_issue(`the memory "Familiar faces" is missing`);
        }
        ["Employer", "Crew boss", "Many hands", "Steward"].filter(id => !achievements[id]).forEach(id => {
            worker_issue(`the achievement "${id}" is missing`);
        });
        //raids on the stockpiles (rewards stockpile_raid, in world events' outcomes)
        Object.values(world_events).forEach(event => {
            [event.witness_rewards, ...(event.outcomes || []).map(outcome => outcome.rewards)].filter(rewards => rewards?.stockpile_raid).forEach(rewards => {
                const {region, share} = rewards.stockpile_raid;
                if(!worker_check_regions[region] || !(share > 0 && share <= 1)) {
                    worker_issue(`World event "${event.id}" raids the stockpiles with an invalid stockpile_raid (needs {region, share}, a region and a share above 0, at most 1)`);
                }
            });
        });
        Object.values(property_upgrades).filter(upgrade => upgrade.effects?.worker_slots !== undefined).forEach(upgrade => {
            if(!(Number.isInteger(upgrade.effects.worker_slots) && upgrade.effects.worker_slots > 0)) {
                worker_issue(`Property upgrade "${upgrade.id}" should give a whole number of worker slots`);
            }
        });
        Object.keys(worker_traits).forEach(trait_id => {
            worker_results[0]++;
            results[0]++;
            const trait = worker_traits[trait_id];
            Object.keys(trait).filter(key => !worker_trait_effects.includes(key)).forEach(key => {
                worker_issue(`Worker trait "${trait_id}" has an unknown effect "${key}"`);
            });
            [`workers trait ${trait_id}`, `workers trait ${trait_id} desc`].filter(key => !translations[language]?.[key]).forEach(key => {
                worker_issue(`Worker trait "${trait_id}" has no text "${key}"`);
            });
            if(trait.shift && !(trait.shift.from >= 0 && trait.shift.from < 24 && trait.shift.to >= 0 && trait.shift.to <= 24 && trait.shift.from !== trait.shift.to)) {
                worker_issue(`Worker trait "${trait_id}" has an invalid shift`);
            }
            ["time_multiplier", "rare_chance_multiplier", "xp_multiplier"].filter(key => trait[key] !== undefined && !(trait[key] > 0)).forEach(key => {
                worker_issue(`Worker trait "${trait_id}" has an invalid ${key}`);
            });
            if(trait.share_reduction !== undefined && !(trait.share_reduction >= 0 && trait.share_reduction < 1)) {
                worker_issue(`Worker trait "${trait_id}" has an invalid share_reduction`);
            }
            if(trait.unpaid_days !== undefined && !(trait.unpaid_days >= 1)) {
                worker_issue(`Worker trait "${trait_id}" has an invalid unpaid_days`);
            }
        });

        //the halls
        Object.keys(worker_halls).forEach(hall_id => {
            worker_results[0]++;
            results[0]++;
            const hall = worker_halls[hall_id];
            const where = `Worker hall "${hall_id}"`;
            if(hall.id !== hall_id) {
                worker_issue(`Id mismatch: worker hall "${hall_id}" - "${hall.id}"`);
            }
            if(!NPCRegistry.get(hall.npc)) {
                worker_issue(`${where} is kept by a non-existent npc "${hall.npc}"`);
            }
            const location = locations[hall.location];
            if(!location) {
                worker_issue(`${where} is in a non-existent location "${hall.location}"`);
            } else {
                if(location.tags?.combat_zone || "parent_location" in location) {
                    worker_issue(`${where} is in "${hall.location}", which is not a safe location`);
                }
                if(!location.npcs?.includes(hall.npc)) {
                    worker_issue(`${where}: its npc "${hall.npc}" isn't in "${hall.location}"`);
                }
            }
            if(!worker_check_regions[hall.region]) {
                worker_issue(`${where} has a non-existent region "${hall.region}"`);
            } else if(location && get_location_region_id(location) !== hall.region) {
                worker_issue(`${where} has the region "${hall.region}", but its place "${hall.location}" is in "${get_location_region_id(location)}"`);
            }
            if(typeof hall.natives !== "boolean") {
                worker_issue(`${where}: natives should be true or false`);
            }
            if(hall.reputation_region && character.reputation?.[hall.reputation_region] === undefined) {
                worker_issue(`${where} heeds a non-existent reputation region "${hall.reputation_region}"`);
            }
            if(hall.natives && Array.isArray(hall.skills)) {
                //natives work their own region: each skill of the hall should have an activity there that workers can take
                hall.skills.filter(skill_id => !Object.values(locations).some(place => !place.tags?.combat_zone && get_location_region_id(place) === hall.region
                        && Object.values(place.activities || {}).some(location_activity => location_activity.gained_resources && location_activity.workers !== false
                            && activities[location_activity.activity_name]?.type === "GATHERING"
                            && activities[location_activity.activity_name]?.base_skills_names?.[0] === skill_id))).forEach(skill_id => {
                    worker_issue(`${where} offers natives of ${hall.region} with the skill "${skill_id}", but no gathering of the region needs it`);
                });
            }
            const from = grades.indexOf(hall.grades?.from);
            const to = grades.indexOf(hall.grades?.to);
            if(from === -1 || to === -1 || from > to) {
                worker_issue(`${where} has invalid grades (needs {from, to} of ${grades.join(", ")}, from not above to)`);
            }
            if(hall.guild && !guilds[hall.guild]) {
                worker_issue(`${where} follows the ranks of a non-existent guild "${hall.guild}"`);
            }
            if(!Array.isArray(hall.skills) || !hall.skills.length) {
                worker_issue(`${where} needs a list of skills`);
            } else {
                hall.skills.filter(skill_id => !worker_skills.includes(skill_id) || !skills[skill_id]).forEach(skill_id => {
                    worker_issue(`${where} offers the skill "${skill_id}", which isn't a gathering skill of worker_skills`);
                });
            }
            if(!(hall.count >= 1)) {
                worker_issue(`${where} needs at least 1 candidate a week`);
            }
            const names = hall.names || worker_names[hall.region]?.names || worker_names.default.names;
            const family_names = hall.family_names || worker_names[hall.region]?.family_names || worker_names.default.family_names;
            if(!Array.isArray(names) || names.length < 4 || !Array.isArray(family_names) || family_names.length < 2) {
                worker_issue(`${where} needs at least 4 first names and 2 family names`);
            }
            verify_time_conditions([hall.conditions]).forEach(issue => worker_issue(`${where} has ${issue}`));
            Object.keys(hall.grade_conditions || {}).forEach(grade => {
                if(!grades.includes(grade)) {
                    worker_issue(`${where} has grade conditions for a non-existent grade "${grade}"`);
                }
                verify_time_conditions([hall.grade_conditions[grade]]).forEach(issue => worker_issue(`${where} has, for grade ${grade}, ${issue}`));
            });
        });

        //the names
        Object.keys(worker_names).filter(key => key !== "default" && !worker_check_regions[key]).forEach(key => {
            worker_issue(`worker_names has names for a non-existent region "${key}"`);
        });

        //the gathering activities: open to workers, or closed with a reason; resources read only the world
        const world_condition_keys = ["hours", "season", "moon_phase", "day_of_week", "weather", "world_events", "flags", "stir", "tide"];
        Object.keys(locations).forEach(location_id => {
            const location = locations[location_id];
            Object.keys(location.activities || {}).forEach(activity_id => {
                const location_activity = location.activities[activity_id];
                if(activities[location_activity.activity_name]?.type !== "GATHERING" || !location_activity.gained_resources) {
                    return;
                }
                worker_results[0]++;
                results[0]++;
                const where = `Gathering "${activity_id}" in "${location_id}"`;
                if(typeof location_activity.workers !== "boolean") {
                    worker_issue(`${where}: workers should be true or false`);
                }
                if(location_activity.workers === false && (!location_activity.workers_text || !translations[language]?.[location_activity.workers_text])) {
                    worker_issue(`${where} is closed to workers without a workers_text (a text key) saying why`);
                }
                if(location_activity.workers === false) {
                    return;
                }
                (location_activity.gained_resources.resources || []).forEach(resource => {
                    if(!resource.conditions || resource.workers === false) {
                        return;
                    }
                    [resource.conditions].flat().flatMap(condition => Object.keys(condition || {})).filter(key => !world_condition_keys.includes(key)).forEach(key => {
                        worker_issue(`${where}: the resource "${resource.name}" has the condition "${key}", which reads the hero: mark it workers: false (workers only read ${world_condition_keys.join(", ")})`);
                    });
                });
            });
        });

        Object.keys(worker_check_regions).forEach(region_id => {
            const key = worker_check_regions[region_id].closed_to_workers;
            if(key && !translations[language]?.[key]) {
                worker_issue(`Region "${region_id}" is closed to workers with a missing text "${key}"`);
            }
        });
    }
    end_time = performance.now();
    if(worker_results[1] > 0) {
        console.log(`Finished verifying hired workers in: ${Math.round(trc*(end_time-start_time))/trc}s\nFound ${worker_results[1]} issues`);
    } else {
        console.log(`Finished verifying ${worker_results[0]} worker halls and gatherings in: ${Math.round(trc*(end_time-start_time))/trc}s\nNo issues were found.`);
    }

    let overall_end_time = performance.now();
    let result_message;
    if(results[1] > 0) {
        result_message = `Finished verifying game objects in: ${Math.round(trc*(overall_end_time-overall_start_time))/trc}s\nFound issue in ${results[1]} out of ${results[0]}`;
    } else {
        result_message = `Finished verifying ${results[0]} game objects in: ${Math.round(trc*(overall_end_time-overall_start_time))/trc}s\nNo issues were found.`;
    }

    console.log(result_message);
    return results[1] == 0;
}

const timeless_forbidden_keys = ["hours", "season", "day_of_week", "moon_phase"];

/**
 * @param {Object} location a place of a timeless region (W11)
 * @returns {Array} what of it reads the time above: its availability, its ways, its spawns, its actions, its activities and their resources,
 *          and its discoveries (as texts)
 */
function get_timeless_issues(location) {
    const issues = [];
    const check = (conditions, what) => {
        [conditions].flat(2).filter(Boolean).forEach(condition => {
            timeless_forbidden_keys.filter(key => condition[key] !== undefined).forEach(key => issues.push(`${what} reads "${key}"`));
        });
    };
    const availability = location.getAvailabilityComponent?.();
    check(availability?.start_conditions, "its start conditions");
    check(availability?.display_conditions, "its display conditions");
    (location.connected_locations || []).forEach(connection => {
        const what = `its way to "${connection.location?.id}"`;
        check(connection.start_conditions, what);
        check(connection.alternative_conditions, what);
        check(connection.travel_cost_waived, what);
    });
    (location.enemy_spawns || []).forEach(spawn => check(spawn.conditions, `its spawn of "${spawn.enemy}"`));
    (location.enemy_groups_list || []).forEach((group, index) => check(group.conditions, `its group ${index}`));
    Object.entries(location.actions || {}).forEach(([action_key, action]) => {
        const action_availability = action.getAvailabilityComponent?.();
        check([action_availability?.start_conditions, action_availability?.display_conditions, action_availability?.success_conditions], `its action "${action_key}"`);
    });
    Object.entries(location.activities || {}).forEach(([activity_key, activity]) => {
        if(activity.infinite === false) {
            issues.push(`its activity "${activity_key}" keeps hours or seasons`);
        }
        check(activity.getAvailabilityComponent?.()?.display_conditions, `its activity "${activity_key}"`);
        (activity.gained_resources?.resources || []).forEach(resource => check(resource.conditions, `the "${resource.name}" of its activity "${activity_key}"`));
    });
    (exploration_sites[location.id]?.discoveries || []).forEach(discovery => check(discovery.conditions, `its discovery "${discovery.id}"`));
    return issues;
}

/**
 * @param {Object} price a bargain's (Textline.price, W10) or an action's (GameAction.price, W11)
 * @returns {Array} what's wrong with it, as "a price ..." texts: a share of the health or of this life's souls between 0 and 1 (excluded:
 *          the hero keeps at least 1 health), mana above 0, a share of the mana above 0 and at most 1 (the whole bar)
 */
function get_price_issues(price) {
    const price_keys = ["health_share", "mana", "mana_share", "souls_share"];
    if(typeof price !== "object" || Object.keys(price).length === 0) {
        return [`a price that isn't an object with one of ${price_keys.join(", ")}`];
    }
    const issues = [];
    for(const [price_key, amount] of Object.entries(price)) {
        if(!price_keys.includes(price_key)) {
            issues.push(`an unknown price key "${price_key}"`);
        } else if(typeof amount !== "number" || !(amount > 0) || (["health_share", "souls_share"].includes(price_key) && amount >= 1) || (price_key === "mana_share" && amount > 1)) {
            issues.push(`a price "${price_key}" of ${amount}: mana must be above 0, the shares of health and souls between 0 and 1 (excluded), the share of mana above 0 and at most 1`);
        }
    }
    return issues;
}

function verify_rewards(rewards, source_type, source_key, subsource_key) {
    //todo
    //doesn't yet cover: actions, activities, global activities, locking, quest unlocks, traders, money, reputation, items, flags
    let is_correct = true;
    let rewards_to_process;

    if(!Array.isArray(rewards)) {
        rewards_to_process = [rewards];
    } else {
        rewards_to_process = rewards;
    }

    for(let i = 0; i < rewards_to_process.length; i++) {
        Object.keys(rewards_to_process[i]).forEach(reward_type => {
            if(!rewards_to_process[i][reward_type]) {
                return; //nullish value is not an issue
            }

            if(reward_type === "xp" && typeof rewards_to_process[i][reward_type] !== 'number') {
                console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong kind of reward of 'xp' type, should be Number but found '"+typeof rewards_to_process[i][reward_type]+"'");
                is_correct = false;
            } else if(reward_type === "skill_xp") {
                Object.keys(rewards_to_process[i][reward_type]).forEach(skill_id =>{
                    if(!skills[skill_id]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong skill id for 'skill_xp', no such skill as '"+skill_id+"'");
                        is_correct = false;
                    }
                    if(typeof rewards_to_process[i][reward_type][skill_id] !== 'number') {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + "wrong kind of reward of 'skill xp' type for '" +skill_id+"', should be Number but found '"+typeof rewards_to_process[i][reward_type][skill_id]+"'");
                        is_correct = false;
                    }
                });
            } else if(reward_type === "skills") {
                //skills to unlock (W6: the abbot's teachings unlock Meditation)
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + "'skills' should be an array of skill ids");
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].forEach(skill_id => {
                        if(!skills[skill_id]) {
                            console.error(create_reward_error_message(source_type, source_key, subsource_key) + `wrong skill id for 'skills', no such skill as '${skill_id}'`);
                            is_correct = false;
                        }
                    });
                }
            } else if(reward_type === "locations") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!locations[rewards_to_process[i][reward_type][j].location]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent location '${rewards_to_process[i][reward_type][j].location}' listed for unlocks`);
                        is_correct = false;
                    }
                }
            } else if(reward_type === "textlines") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!dialogues[rewards_to_process[i][reward_type][j].dialogue]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent dialogue '${rewards_to_process[i][reward_type][j].dialogue}' listed for textline unlocks`);
                        is_correct = false;
                    }
                    for(let k = 0; k < rewards_to_process[i][reward_type][j].lines.length; k++) {
                        if(!dialogues[rewards_to_process[i][reward_type][j].dialogue].textlines[rewards_to_process[i][reward_type][j].lines[k]]) {
                            console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent textline '${rewards_to_process[i][reward_type][j].lines[k]}' listed for unlocks in dialogue '${rewards_to_process[i][reward_type][j].dialogue}'`);
                            is_correct = false;
                        }
                    }
                }
            } else if(reward_type === "memories") {
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `memories should be an array of memory keys`);
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].filter(memory_id => !memories[memory_id]).forEach(memory_id => {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent memory '${memory_id}'`);
                        is_correct = false;
                    });
                }
            } else if(reward_type === "chart") {
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `chart should be an array of region keys`);
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].filter(region_id => !regions[region_id]).forEach(region_id => {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent region '${region_id}' to chart`);
                        is_correct = false;
                    });
                }
            } else if(reward_type === "rumours") {
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `rumours should be an array of region keys`);
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].filter(region_id => !regions[region_id]).forEach(region_id => {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent region '${region_id}'`);
                        is_correct = false;
                    });
                }
            } else if(reward_type === "guilds") {
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `guilds should be an array of guild keys`);
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].filter(guild_id => !guilds[guild_id]).forEach(guild_id => {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent guild '${guild_id}'`);
                        is_correct = false;
                    });
                }
            } else if(reward_type === "guild_rank" || reward_type === "guild_xp" || reward_type === "guild_reinstatement") {
                Object.keys(rewards_to_process[i][reward_type]).forEach(guild_id => {
                    const value = rewards_to_process[i][reward_type][guild_id];
                    if(!guilds[guild_id]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent guild '${guild_id}' in '${reward_type}'`);
                        is_correct = false;
                    } else if(reward_type === "guild_reinstatement" && !guilds[guild_id].exam_memory) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `guild '${guild_id}' has no exam_memory, so it can't reinstate anyone`);
                        is_correct = false;
                    } else if((reward_type === "guild_rank" || reward_type === "guild_reinstatement") && !(Number.isInteger(value) && value >= 0 && value < guilds[guild_id].rank_names.length)) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `rank '${value}' is outside of the ranks of guild '${guild_id}'`);
                        is_correct = false;
                    } else if(reward_type === "guild_xp" && typeof value !== "number") {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `guild xp for '${guild_id}' should be a Number`);
                        is_correct = false;
                    }
                });
            } else if(reward_type === "spells") {
                if(!Array.isArray(rewards_to_process[i][reward_type])) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `spells should be an array of spell ids`);
                    is_correct = false;
                } else {
                    rewards_to_process[i][reward_type].filter(spell_id => !spells[spell_id]).forEach(spell_id => {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent spell '${spell_id}'`);
                        is_correct = false;
                    });
                }
            } else if(reward_type === "awaken") {
                if(rewards_to_process[i][reward_type] !== true) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `awaken should be true`);
                    is_correct = false;
                }
            } else if(reward_type === "blessing") {
                if(![1, 2].includes(rewards_to_process[i][reward_type]?.tier)) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `blessing tier should be 1 (lesser) or 2 (greater)`);
                    is_correct = false;
                }
            } else if(reward_type === "move_to") {
                if(!locations[rewards_to_process[i][reward_type].location]) {
                    console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent location '${rewards_to_process[i][reward_type].location}' listed for moving to`);
                    is_correct = false;
                }
            } else if(reward_type === "quest_progress") {
                for(let j = 0; j < rewards_to_process[i][reward_type].length; j++) {
                    if(!quests[rewards_to_process[i][reward_type][j].quest_id]) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `non-existent quest '${rewards_to_process[i][reward_type][j].quest_id}' listed for progressing`);
                        is_correct = false;
                    }
                    if(quests[rewards_to_process[i][reward_type][j].quest_id].quest_tasks.length < rewards_to_process[i][reward_type][j].task_index) {
                        console.error(create_reward_error_message(source_type, source_key, subsource_key) + `too high task index for progressing quest '${rewards_to_process[i][reward_type][j].quest_id}'`);
                        is_correct = false;
                    }
                }
            }
        });
    }

    return is_correct;
}

function create_reward_error_message(source_type, source_key, subsource_key) {
    if(source_type === "location") {
        return `Location "${source_key}" has a `;
    } else if(source_type === "textline") {
        return `Textline "${subsource_key}" in dialogue "${source_key}" has a `;
    } else if(source_type === "world event") {
        return `World event "${source_key}" has a `;
    } else if(source_type === "world event outcome") {
        return `Outcome "${subsource_key}" of world event "${source_key}" has a `;
    }
}

export {
    Verify_Game_Objects
}