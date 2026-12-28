"use strict";

/*

        DO NOT IMPORT ANYTHING, PASS ALL DATA THROUGH CONTEXT

*/

/*
    either single set of values or two sets, one for minimum chance provided and one for maximum
    two-set approach does not apply to items, so it only checks them for conditions[0]
    if applicable, items get removed both on failure and on success; if action requires them, it would be a better approach to have a guaranteed success
    removing anything on visibility check is a generally a bad idea
    chance is only properly used on action success, other systems use a binary approach (since they generally ignore success chance as they don't even have a corresponding logic)

    {
        money: {
            number: Number, //how much money to require
            remove: Boolean //if should be removed from inventory (false -> its kept)
        }
        (or money: Number, the same as {number}; display conditions are written so, and were never checked before get_money_condition())
        stats: [
            "stat_id": Number //required stat
        ],

        skills: [
            "skill_id": Number //required level
        ],

        hero_level: Number //required hero level

        items_by_id: 
        [
            {
                "item_id": {
                    count: Number,
                    remove: Boolean
            }
        ],

        items_by_tag: { //items that have that tag (e.g. "gem"), all stacks counted together
            "tag": {
                count: Number,
                remove_on_success: Boolean, //game actions: the cheapest ones go first (see remove_matching_items in main.js)
            }
        },

        items_by_material_type: { //materials of that material_type (e.g. "healing herb"), all stacks counted together
            "material_type": {
                count: Number,
                remove_on_success: Boolean,
            }
        },

        tools_by_slot: [
            
        ]

        location_clears: {
            location_key: {
                at_least: Number,
                at_most: Number
            }
        }

        quests_completed: [String] //quest keys
        quests_not_completed: [String] //quest keys

        season: { //either season that needs to be active or season that CAN'T be active
            not: String,
            yes: String,
        }

        moon_phase: { //"Full", "Waning", "New", "Waxing" (see Game_Time.getMoonPhaseName); each can be a String or an array of Strings
            yes: String|[String],
            not: String|[String],
        }

        day_of_week: { //"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun" (see Game_Time.getDayOfTheWeek); each can be a String or an array of Strings
            yes: String|[String],
            not: String|[String],
        }

        hours: { //in-game hour has to be in [from, to); wraps past midnight if from > to (e.g. {from: 21, to: 4} for night)
            from: Number,
            to: Number,
        }

        weather: { //see weather.js; get_context() gives context.weather
            raining: Boolean, //it rains (true) or doesn't (false) now; the rain cycle is the same everywhere, but a dry climate has none (W7)
            rained_recently: Boolean, //it rains now or rained the day before (true), or neither (false)
            sandstorm: Boolean, //a sandstorm blows where the hero is (true) or not (false), from the climate of its region (W7)
            ashfall: Boolean, //ash falls where the hero is (true) or not (false): the climate's ash days and its eruptions (W12)
            gale: Boolean, //a gale blows where the hero is (true) or not (false): the climate's gale table and its tempests (W13)
            temperature: { //the temperature where the hero is, in °C, as shown (min and max included)
                min: Number,
                max: Number,
            }
        }

        flags: [String] //global flags required

        relative_height: { //short / average / tall, relative to race
            at_least: String
            exactly: String
            at_most: String
        }

        universal_height: { //very short / short / average / tall / very tall
            at_least: String
            exactly: String
            at_most: String
        }

        race: String

        not_race: String

        race_type: {
            any: [String],
            all: [String]
        }

        effect_groups: { //group tags of the active effects (see active_effects.js); each a String or an array of Strings, all have to match
            active: String|[String], //an active effect is in that group
            inactive: String|[String], //no active effect is in that group
        }

        guild_ranks: { //at least that rank (index in the guild's rank_names, see data/guilds.js)
            "guild_key": Number
        }

        guild_exam: { //the hero can take the exam to that rank now: a member of the rank below, with enough guild xp (see contracts.js)
            "guild_key": Number
        }

        guild_reinstatement: { //the guild can reinstate the hero at that rank, the highest of a past life, without the exams (docs/world.md, W1):
                               //a member below it, who remembers the guild's exam_memory (see get_guild_reinstatement_rank() in main.js)
            "guild_key": Number
        }

        regression: { //the hero's past lives (see regression.js); every given part has to match
            loops: { //loops lived through, i.e. regressions so far
                at_least: Number,
                at_most: Number,
            },
            last_end: { //how the last loop ended: "hourglass", "death", or "none" before the first regression; each a String or an array of Strings
                yes: String|[String],
                not: String|[String],
            },
            soul_class: { //class of the hero's soul, "F" to "S" (see data/monster_classes.js)
                at_least: String,
                at_most: String,
            },
            has_anchor: Boolean,
            memories: { //what the hero remembers from past loops (see data/memories.js); each an array of memory keys
                all: [String], //remembers all of them
                any: [String], //remembers at least one of them
                none: [String], //remembers none of them
            },
            origin: { //where the current life began (data/origins.js, docs/world.md, W6): "Village" or another origin's id; each a String or an array of Strings
                yes: String|[String],
                not: String|[String],
            },
        }

        world_events: { //events of the world at fixed dates (see data/world_events.js); each a String or an array of event ids, all have to match
            active: String|[String], //happening now
            inactive: String|[String], //not happening now
            witnessed: String|[String], //witnessed in this loop
            not_witnessed: String|[String], //not witnessed in this loop
            outcomes: { //how events ended in this loop: event_id: an outcome id or an array of them (one has to match); 
                        //an event that hasn't ended yet matches none
                event_id: String|[String],
            },
        }

        magic: { //the hero's magic (magic.js); context.magic: {awakened, known_spells}
            awakened: Boolean, //awakened (true) or not (false)
            knows_spells: [String], //knows all these spells
            lacks_spells: [String], //knows none of these spells (e.g. a line that teaches one, hidden once it's known)
        }
    }
*/

//keys that process_conditions() reads; any other key is ignored, so the verifier reports it
const condition_keys = [
    "money", "stats", "skills", "hero_level", "items_by_id", "items_by_tag", "items_by_material_type", "tools_by_slot",
    "location_clears", "quests_completed", "quests_not_completed", "season", "moon_phase", "day_of_week", "hours", "weather",
    "flags", "relative_height", "universal_height", "race", "not_race", "race_type", "effect_groups", "reputation",
    "guild_ranks", "guild_exam", "guild_reinstatement", "regression", "world_events", "magic", "tide", "stir",
];

/**
     * Analyzes passed conditions, returns their status (0 or 1 if single element array, fuzzy value if two element array)
     * @param {Object} context for any data for conditions to be checked against (do not import anything in conditions.js)
     * @param {Object} condition 
    **/
/**
 * @param {Number|Object|undefined} money a money condition: {number, remove}, or just the number
 * @returns {Number|undefined} the money it asks for
 * (display conditions written as money: Number used to be read as money.number, undefined, so they never hid anything)
 */
function get_money_condition(money) {
    if(typeof money === "number") {
        return money;
    }
    if(typeof money?.number === "number") {
        return money.number;
    }
    return undefined;
}

const process_conditions = (conditions, context) => {
    const character = context.character;

    const full_stats = character.getFullStats();

    let met = 1;


    if(conditions.length == 0) {
        //no conditions mean nothing to fail
        return 1;
    }

    //check money
    const min_money = get_money_condition(conditions[0].money);
    const max_money = get_money_condition(conditions[1]?.money);
    if(min_money !== undefined && character.money < min_money) {
        met = 0;
        return met;
    } else if(max_money !== undefined && max_money > (min_money || 0) && character.money < max_money) {
        met *= (1 + character.money - (min_money || 0))/(max_money - (min_money || 0));
    }

    if(!met) {
        return met;
    }
    //check skills
    if(conditions[0].skills) {
        Object.keys(conditions[0].skills).forEach(skill_id => {
            if(character.getTotalSkillLevel(skill_id) < conditions[0].skills[skill_id]) {
                met = 0;
            } else if(conditions[1]?.skills && conditions[1].skills[skill_id] > conditions[0].skills[skill_id] && character.getTotalSkillLevel(skill_id) < conditions[1].skills[skill_id]) {
                met *= (1+character.getTotalSkillLevel(skill_id) - conditions[0].skills[skill_id])/(conditions[1].skills[skill_id] - conditions[0].skills[skill_id]);
            }
        });
    }

    if(conditions[0].hero_level) {
        if(character.getCurrentLvl() < conditions[0].hero_level) {
            met = 0;
            return met;
        } else if(conditions[1]?.hero_level && conditions[1].hero_level > character.getCurrentLvl()) {
            met *= (1 + character.getCurrentLvl() - conditions[0].hero_level)/(conditions[1].hero_level - conditions[0].hero_level);
        }
    }

    if(!met) {
        return met;
    }
    //check items
    if(conditions[0].items_by_id) {
        Object.keys(conditions[0].items_by_id).forEach(item_id => {
            let found = false;
            //iterate through inventory, set found to true if id is present and count is enough
            Object.keys(character.getItems()).forEach(item_key => {
                if(found) {
                    return;
                }
                
                const {id} = JSON.parse(item_key);
                if(id === item_id && character.getItems()[item_key].count >= conditions[0].items_by_id[item_id].count) {
                    found = true;
                }
            });

            if(!found) {
                met = 0;
            }
        });
    }
    //items by tag or material type: all the matching stacks count together
    const count_matching = (matches) => Object.values(character.getItems()).reduce((sum, stack) => sum + (matches(stack.item) ? stack.count : 0), 0);
    Object.keys(conditions[0].items_by_tag || {}).forEach(tag => {
        if(count_matching(item => item.tags?.[tag]) < conditions[0].items_by_tag[tag].count) {
            met = 0;
        }
    });
    Object.keys(conditions[0].items_by_material_type || {}).forEach(material_type => {
        if(count_matching(item => item.material_type === material_type) < conditions[0].items_by_material_type[material_type].count) {
            met = 0;
        }
    });
    if(!met) {
        return met;
    }
    //checks stats
    if(conditions[0].stats) {
        Object.keys(conditions[0].stats).forEach(stat_key => {
            if(full_stats[stat_key] < conditions[0].stats[stat_key]) {
                met = 0;
            } else if(conditions[1]?.stats && conditions[1].stats[stat_key] > conditions[0].stats[stat_key] && full_stats[stat_key] < conditions[1].stats[stat_key]) {
                met *= (full_stats[stat_key] - conditions[0].stats[stat_key])/(conditions[1].stats[stat_key] - conditions[0].stats[stat_key]);
            }
        });
    }

    if(conditions[0].location_clears) {
        Object.keys(conditions[0].location_clears).forEach(location_key => {
            const location = context.locations[location_key];
            if(!location) {
                console.error(`A condition asks for clears of "${location_key}", which is not a location.`);
                met = 0;
                return;
            }

            if(!location.tags.combat_zone) {
                console.error(`A condition asks for clears of "${location_key}", which is not a combat zone.`);
                met = 0;
                return;
            }
            //both safeguards could be moved to verifier instead?

            
            const clears = Math.floor(location.enemy_groups_killed / location.enemy_count)
            const wanted = conditions[0].location_clears[location_key];

            if("at_least" in wanted && clears < wanted.at_least) {
                met = 0;
            }
            if("at_most" in wanted && clears > wanted.at_most) {
                met = 0;
            }
        });
    }

    if(conditions[0].quests_completed) {
        for(let i = 0; i < conditions[0].quests_completed.length; i++) {
            const quest = context.quests[conditions[0].quests_completed[i]];
            if(!quest) {
                console.error(`A condition requires quest "${conditions[0].quests_completed[i]}" to be finished, but no such quest exists.`);
                met = 0;
            } else if(!quest.isFinished()) {
                met = 0;
            }
        }
    }

    if(conditions[0].quests_not_completed) {
        for(let i = 0; i < conditions[0].quests_not_completed.length; i++) {
            const quest = context.quests[conditions[0].quests_not_completed[i]];
            if(!quest) {
                console.error(`A condition requires quest "${conditions[0].quests_not_completed[i]}" to be unfinished, but no such quest exists.`);
                met = 0;
            } else if(quest.isFinished()) {
                met = 0;
            }
        }
    }

    //checks season: {yes, not}, each a season or a list of them (W9: the herds of the Tundra come in two seasons)
    if(conditions[0].season) {
        if(!is_value_allowed(context.current_game_time.getSeason(), conditions[0].season)) {
            met = 0;
        }
    }

    //checks moon phase
    if(conditions[0].moon_phase) {
        const moon_phase = context.current_game_time.getMoonPhaseName(context.current_game_time.getMoonPhase());
        if(!is_value_allowed(moon_phase, conditions[0].moon_phase)) {
            met = 0;
        }
    }

    //checks day of the week
    if(conditions[0].day_of_week) {
        if(!is_value_allowed(context.current_game_time.getDayOfTheWeek(), conditions[0].day_of_week)) {
            met = 0;
        }
    }

    //checks hour of the day
    if(conditions[0].hours) {
        if(!is_hour_in_range(context.current_game_time.hour, conditions[0].hours)) {
            met = 0;
        }
    }

    //checks the tide at Brinemouth (docs/world.md, W5; tides.js): "low" or "high"; a context without it meets no tide condition
    if(conditions[0].tide) {
        if(context.tide !== conditions[0].tide) {
            met = 0;
        }
    }

    //checks the Stir in the Underdeep (docs/world.md, W11; stir.js): "stirring" or "still"; a context without it meets no stir condition
    if(conditions[0].stir) {
        if(context.stir !== conditions[0].stir) {
            met = 0;
        }
    }

    //checks the weather (a context without it meets no weather condition)
    if(conditions[0].weather) {
        const weather = context.weather;
        const {raining, rained_recently, sandstorm, ashfall, gale, temperature} = conditions[0].weather;
        if(!weather) {
            met = 0;
        } else {
            if(typeof raining === "boolean" && weather.raining !== raining) {
                met = 0;
            }
            if(typeof sandstorm === "boolean" && !!weather.sandstorm !== sandstorm) {
                met = 0;
            }
            if(typeof ashfall === "boolean" && !!weather.ashfall !== ashfall) {
                met = 0;
            }
            if(typeof gale === "boolean" && !!weather.gale !== gale) {
                met = 0;
            }
            if(typeof rained_recently === "boolean" && weather.rained_recently !== rained_recently) {
                met = 0;
            }
            if(temperature && (weather.temperature < (temperature.min ?? -Infinity) || weather.temperature > (temperature.max ?? Infinity))) {
                met = 0;
            }
        }
    }

    //checks tools
    if(conditions[0].tools_by_slot) {
        for(let i = 0; i < conditions[0].tools_by_slot.length; i++) {
            if(!character.getEquipment()[conditions[0].tools_by_slot[i]]) {
                met = 0;
                break;
            }
        }
    }

    //checks reputation
    if(conditions[0].reputation) {
        Object.keys(conditions[0].reputation).forEach(rep_region => {
            if(character.reputation[rep_region] < conditions[0].reputation[rep_region]) {
                met = 0;
                return met;
            } else if(conditions[1]?.reputation && conditions[1].reputation[rep_region] > conditions[0].reputation[rep_region] && character.reputation[rep_region] < conditions[1].reputation[rep_region]) {
                met *= (1 + character.reputation[rep_region] - conditions[0].reputation[rep_region])/(conditions[1].reputation[rep_region] - conditions[0].reputation[rep_region]);
            }
        });
    }
    
    //check flags
    if(conditions[0].flags) {
        for(let i = 0; i < conditions[0].flags.length; i++) {
            if(!context.global_flags[conditions[0].flags[i]]) {
                met = 0;
                break;
            }
        }
    }

    if(conditions[0].relative_height) {
        if(conditions[0].relative_height.at_least) {
            if(context.height_values[conditions[0].relative_height.at_least] < context.height_values[character.getBioComponent().height]) {
                met = 0;
            }
        }
        if(conditions[0].relative_height.exactly) {
            if(conditions[0].relative_height.at_least !== character.getBioComponent().height) {
                met = 0;
            }
        }
        if(conditions[0].relative_height.at_most) {
            if(context.height_values[conditions[0].relative_height.at_most] > context.height_values[character.getBioComponent().height]) {
                met = 0;
            }
        }
    }

    if(conditions[0].universal_height) {
        if(conditions[0].universal_height.at_least) {
            if(context.height_values[conditions[0].universal_height.at_least] < character.getNumericalHeight()) {
                met = 0;
            }
        }
        if(conditions[0].relative_height.exactly) {
            if(context.height_values[conditions[0].universal_height.exactly] !== character.getNumericalHeight()) {
                met = 0;
            }
        }
        if(conditions[0].universal_height.at_most) {
            if(context.height_values[conditions[0].universal_height.at_most] > character.getNumericalHeight()) {
                met = 0;
            }
        }
    }

    if(conditions[0].race) {
        if(character.getBioComponent().race !== conditions[0].race) {
            met = 0;
        }
    }

    if(conditions[0].not_race) {
        if(character.getBioComponent().race === conditions[0].not_race) {
            met = 0;
        }
    }

    if(conditions[0].race_type) {
        const race = context.playable_races[character.getBioComponent().race];
        let is_any_met = false;
        Object.keys(conditions[0].race_type.any || {}).forEach(race_type => {
            if(race.tags[race_type]) {
                is_any_met = true;
            }
        });

        if(!is_any_met) {
            met = 0;
        }

        Object.keys(conditions[0].race_type.all || {}).forEach(race_type => {
            if(!race.tags[race_type]) {
                met = 0;
            }
        });
    }

    if(conditions[0].regression && !is_regression_condition_met(conditions[0].regression, context.regression)) {
        met = 0;
    }

    if(conditions[0].world_events && !is_world_event_condition_met(conditions[0].world_events, context.world_events)) {
        met = 0;
    }

    if(conditions[0].guild_ranks) {
        //getGuildRank() is -1 for a hero who isn't a member (it was undefined, which passed every rank)
        Object.keys(conditions[0].guild_ranks).forEach(guild => {
            if(character.getGuildMemberComponent().getGuildRank({guild_id: guild}) < conditions[0].guild_ranks[guild]) {
                met = 0;
            }
        });
    }

    if(conditions[0].guild_exam) {
        //the hero can take the exam to that rank (context.guild_exams: guild id -> rank of the exam the hero can take, see contracts.js)
        Object.keys(conditions[0].guild_exam).forEach(guild => {
            if(context.guild_exams?.[guild] !== conditions[0].guild_exam[guild]) {
                met = 0;
            }
        });
    }

    if(conditions[0].guild_reinstatement) {
        //context.guild_reinstatements: guild id -> rank the guild can reinstate the hero at (main.js)
        Object.keys(conditions[0].guild_reinstatement).forEach(guild => {
            if(context.guild_reinstatements?.[guild] !== conditions[0].guild_reinstatement[guild]) {
                met = 0;
            }
        });
    }

    if(conditions[0].magic) {
        //context.magic: {awakened, known_spells, full_mana} (magic.js); a context without it is not awakened
        const magic = context.magic || {awakened: false, known_spells: []};
        if(typeof conditions[0].magic.awakened === "boolean" && magic.awakened !== conditions[0].magic.awakened) {
            met = 0;
        }
        if((conditions[0].magic.knows_spells || []).some(spell_id => !magic.known_spells.includes(spell_id))) {
            met = 0;
        }
        if((conditions[0].magic.lacks_spells || []).some(spell_id => magic.known_spells.includes(spell_id))) {
            met = 0;
        }
        //a full bar of mana (W11: the second gate of the Mysterious depths); only an awakened hero has one
        if(typeof conditions[0].magic.full_mana === "boolean" && (magic.awakened && !!magic.full_mana) !== conditions[0].magic.full_mana) {
            met = 0;
        }
    }

    if(conditions[0].effect_groups) {
        //context.active_effect_groups: group tags of the active effects
        const groups = context.active_effect_groups || [];
        const list = (value) => value === undefined ? [] : [].concat(value);
        if(list(conditions[0].effect_groups.active).some(group => !groups.includes(group))
           || list(conditions[0].effect_groups.inactive).some(group => groups.includes(group))) {
            met = 0;
        }
    }

    return met;
}

/**
 * @param {Object} rule the "regression" part of conditions
 * @param {Object} state {loop_count, last_end, soul_class, soul_classes (ids from weakest to strongest), has_anchor, memories (ids)}, from the context
 * @returns {Boolean}
 */
const is_regression_condition_met = (rule, state) => {
    if(!state) {
        return false;
    }
    if(rule.loops) {
        if("at_least" in rule.loops && state.loop_count < rule.loops.at_least) {
            return false;
        }
        if("at_most" in rule.loops && state.loop_count > rule.loops.at_most) {
            return false;
        }
    }
    if(rule.last_end && !is_value_allowed(state.last_end || "none", rule.last_end)) {
        return false;
    }
    if(rule.soul_class) {
        const index = state.soul_classes.indexOf(state.soul_class);
        if("at_least" in rule.soul_class && index < state.soul_classes.indexOf(rule.soul_class.at_least)) {
            return false;
        }
        if("at_most" in rule.soul_class && index > state.soul_classes.indexOf(rule.soul_class.at_most)) {
            return false;
        }
    }
    if("has_anchor" in rule && !!rule.has_anchor !== !!state.has_anchor) {
        return false;
    }
    if(rule.origin && !is_value_allowed(state.origin || "Village", rule.origin)) {
        return false;
    }
    if(rule.memories) {
        const known = state.memories || [];
        if(rule.memories.all && !rule.memories.all.every(memory_id => known.includes(memory_id))) {
            return false;
        }
        if(rule.memories.any && !rule.memories.any.some(memory_id => known.includes(memory_id))) {
            return false;
        }
        if(rule.memories.none && rule.memories.none.some(memory_id => known.includes(memory_id))) {
            return false;
        }
    }
    return true;
}

/**
 * @param {Object} rule the "world_events" part of conditions
 * @param {Object} state {active, witnessed, outcomes}: arrays of event ids, and event_id: outcome_id, from the context
 *                       (missing while the active events are being computed)
 * @returns {Boolean}
 */
const is_world_event_condition_met = (rule, state) => {
    const active = state?.active || [];
    const witnessed = state?.witnessed || [];
    const outcomes = state?.outcomes || {};
    if(rule.active !== undefined && ![rule.active].flat().every(event_id => active.includes(event_id))) {
        return false;
    }
    if(rule.inactive !== undefined && [rule.inactive].flat().some(event_id => active.includes(event_id))) {
        return false;
    }
    if(rule.witnessed !== undefined && ![rule.witnessed].flat().every(event_id => witnessed.includes(event_id))) {
        return false;
    }
    if(rule.not_witnessed !== undefined && [rule.not_witnessed].flat().some(event_id => witnessed.includes(event_id))) {
        return false;
    }
    if(rule.outcomes && !Object.keys(rule.outcomes).every(event_id => [rule.outcomes[event_id]].flat().includes(outcomes[event_id]))) {
        return false;
    }
    return true;
}

/**
 * @param {String} value current value (e.g. moon phase name)
 * @param {Object} rule {yes, not}, each either a String or an array of Strings
 * @returns {Boolean} true if value is in "yes" (when provided) and not in "not" (when provided)
 */
const is_value_allowed = (value, {yes, not}) => {
    if(yes !== undefined && ![yes].flat().includes(value)) {
        return false;
    }
    if(not !== undefined && [not].flat().includes(value)) {
        return false;
    }
    return true;
}

/**
 * @param {Number} hour current in-game hour
 * @param {Object} range {from, to}; checks [from, to), wrapping past midnight if from > to
 * @returns {Boolean}
 */
const is_hour_in_range = (hour, {from, to}) => {
    if(from <= to) {
        return hour >= from && hour < to;
    } else {
        return hour >= from || hour < to;
    }
}

export {process_conditions, get_money_condition, condition_keys, is_value_allowed, is_hour_in_range, is_regression_condition_met, is_world_event_condition_met};