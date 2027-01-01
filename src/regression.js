"use strict";

import { config } from "./config.js";
import { get_worn_major } from "./affixes.js";
import { soul_upgrades } from "./data/soul_upgrades.js";
import { monster_classes, get_soul_class, get_soul_value, get_soul_pressure_gap } from "./data/monster_classes.js";
import { loop_challenges } from "./data/loop_challenges.js";
import { omens } from "./data/omens.js";
import { origins, village_origin_id } from "./data/origins.js";

/*
    regression: the cracked hourglass the hero wakes up with can send them back to that awakening

    souls are gathered from kills during a loop and only get stored when the hourglass is turned;
    stored souls are spent on permanent upgrades (data/soul_upgrades.js) in the limbo, between two loops

    regressing keeps skills and knowledge (recipes, books, bestiary, achievements...), everything else is reset;
    material things (money, items, properties) only survive through "Soulbound" upgrades (see get_kept_material);
    it's done by starting a fresh game and merging the kept parts of the previous save into it (see build_regressed_save)

    a regression happens when the hourglass is turned, or when the hero dies: losing consciousness in combat gives a wound,
    and losing it again with config.max_wounds wounds is death; a full night of sleep in a bed heals all wounds

    an anchor is a regression point: a frozen save, made while sleeping in a bed and paid with stored souls;
    with an anchor, a regression goes back to it instead of to the awakening (it's used instead of the fresh game);
    the hero can keep several (get_anchor_slots()): the destination (anchor) and the spare ones; in the limbo,
    they can choose to wake up at another one, or at the awakening (main.js rebuilds the regression from its source save)

    loop challenges (data/loop_challenges.js) are chosen in the limbo and constrain the loop that starts on waking up,
    for more souls; clearing a zone of the soul's class or higher with one active masters it at that class, for good

    omens (data/omens.js) are goals drawn for the next life when a loop ends; each one fulfilled in that life multiplies
    all its souls a little more when it ends

    the nemesis is the kind of monster that killed the hero at their last death: until the hero kills one again (vengeance),
    in any later life, they deal more damage to it, and the vengeance gives souls

    each life has a calling: the skill category it gained the most levels in; in the limbo, the hero can resonate with one
    past life (once per life), for souls: the next life gains more xp in that life's calling
*/

const regression_state = {
    loop_souls: 0,   //gathered in the current loop, not spendable yet
    stored_souls: 0, //spendable in the limbo
    total_souls: 0,  //all souls ever stored
    loop_count: 0,
    upgrades: {},    //upgrade_id: level
    is_in_limbo: false,
    anchor: null,    //{save, location_id, character_level, game_time, loop, created}; save is a full save without its "regression" part
                     //the destination of the next regression; null for the awakening
    spare_anchors: [], //the other anchors kept, in the same format; there are at most get_anchor_slots() anchors in all
    last_end: null,  //how the last loop ended: "hourglass" or "death"
    last_destination: null, //location id of the anchor the last regression went back to, null for the awakening
    has_anchors: true, //missing in saves from before anchors existed, which get a free anchor on load
    highest_character_level: 0, //highest character level reached in any loop (for "Soul echo"), recorded when a loop ends
    cleared_zones: {}, //zone_id: true, for combat zones cleared at least once in any loop (their first clear ever gives souls)
    active_challenges: [], //ids of the loop challenges of the current loop, chosen in the limbo; emptied when the loop ends
    challenge_records: {}, //challenge_id: index of the highest soul class the challenge was mastered at
    //past lives: one entry per loop that ended, oldest first, at most config.loop_history_size
    //{life, end, souls, level, kills, playtime (seconds), wounds, challenges, soul_class, skill_levels ({category: levels gained}),
    // calling (category with the most levels gained, if any), resonance ({life, category} it resonated with), resonated (life that resonated with it)}
    loop_history: [],
    loop_end_counts: {hourglass: 0, death: 0},
    best_loop: null,  //{life, souls} of the loop that stored the most souls
    loop_start: null, //{playtime, kills (game_stats), skill_levels ({category: sum of skill levels})} when the current loop started;
                      //set at startup if missing
    loop_wounds: 0,   //wounds taken in the current loop, healed ones included
    memories: {},     //memory_id: life in which it was first remembered (see data/memories.js); never forgotten
    //souls that slipped from the hourglass at a death: {amount, location_id, life (the one that ended)}; they can be taken back
    //by reaching that place in the next life only, and fade when it ends
    lingering_souls: null,
    faded_souls: null, //{amount, location_id}, lingering souls that faded when the last loop ended (shown in the limbo)
    //goals of the current life (or of the next one, in the limbo), drawn when the last one ended; null before the first regression
    //{life, list: [{id, target, progress, done, failed, ...details}], rerolls (in this limbo), started (on waking up)}
    omens: null,
    //how the world events the hero knew about ended (see data/world_events.js): event_id: {outcome, life (in which they learned it)}
    event_outcomes: {},
    changed_fates: 0, //how many times an event ended otherwise than the last time the hero knew of
    //soul imprints: inventory keys of the items of the life that ended that the hero imprinted in this limbo, so that they wake up with them;
    //they are added to the save right away, and again if the destination is changed; emptied on waking up and when a loop ends
    limbo_imprints: [],
    //the kind of monster that dealt the killing blow at the last death, until avenged: {enemy (enemy_templates key), life (the one it ended),
    //location_id, times (deaths it caused without being avenged in between)}; a death by another monster replaces it
    nemesis: null,
    vengeances: 0, //nemeses avenged
    //the past life the next one resonates with, chosen in the limbo, until the life ends: {life, category, bonus (to that category's skill xp)}
    resonance: null,
    resonated_callings: {}, //category: times a past life with that calling was resonated with
    highest_guild_ranks: {}, //guild_id: highest rank index reached in any loop (with the memory "Guild exams", lower exams are skipped)
    //regions of the atlas (data/regions.js, docs/world.md, W1): region_id: life in which the hero first set foot there; a region's first
    //visit in all lives gives souls, if it has first_visit_souls; heard of: region_id: life in which an NPC first spoke of it (rewards.rumours)
    visited_regions: {},
    region_rumours: {},
    //exploration (docs/world.md, W2, exploration.js): discovery_id: life in which it was first found (or charted by a book); a charted
    //discovery is found for a share of its effort in later lives
    charted: {},
    //the Undercroft (docs/world.md, W4, dungeon.js): the deepest floor cleared in any life; going past it pays souls
    dungeon_record: 0,
    //other cradles (docs/world.md, W6, data/origins.js): where a life that starts on the very first day begins, chosen in the limbo
    //among the origins the hero remembers (null: the village); kept, so the next awakening begins there too
    origin: null,
    //hired workers (docs/workers.md, H4): the seeds of the candidates employed in any life, the last config.worker_past_hands_max; in a later
    //life the same candidate (same hall, week and slot) is hired without a fee and learns faster
    past_hands: [],
};

//where the current life began (data/origins.js; null: the village); it belongs to the world of this life, so it's saved with it
//(as "origin", an anchor keeps its own) and a fresh life starts without one, until leave_limbo() sets the origin it wakes up at
const origin_state = {
    current: null,
};

//wounds belong to the current loop: saved on their own and reset by a regression
const wound_state = {
    wounds: 0,
    sleep_streak: 0, //minutes of uninterrupted sleep, not saved
};

/**
 * @param {Number} rank enemy rank
 * @param {Number} lifetime_kills how many of that enemy were killed before, in all loops
 * @returns {Number} souls for killing it, before the soul gain multiplier
 */
function get_souls_for_kill({rank, lifetime_kills}) {
    const base = get_soul_value(rank);
    const decay = Math.max(config.soul_kill_decay_floor, 1 / (1 + lifetime_kills / config.soul_kill_decay_scale));
    const first_kill_bonus = lifetime_kills === 0 ? base * config.soul_first_kill_multiplier : 0;
    return base * decay + first_kill_bonus;
}

function get_upgrade_level(upgrade_id) {
    return regression_state.upgrades[upgrade_id] || 0;
}

/**
 * @returns {Number} multiplier of all souls gathered: upgrades, active loop challenges and challenge mastery
 */
function get_soul_gain_multiplier() {
    let multiplier = 1;
    Object.keys(regression_state.upgrades).forEach(upgrade_id => {
        multiplier *= soul_upgrades[upgrade_id]?.getBonus(get_upgrade_level(upgrade_id)).soul_gain || 1;
    });
    //soul hunger (a major affix, docs/affixes.md)
    return multiplier * get_challenge_soul_multiplier() * get_mastery_soul_multiplier() * (1 + get_worn_major("soul_hunger"));
}

/**
 * @returns {Array} active loop challenges (objects from data/loop_challenges.js)
 */
function get_active_challenges() {
    return (regression_state.active_challenges || []).filter(challenge_id => loop_challenges[challenge_id]).map(challenge_id => loop_challenges[challenge_id]);
}

/**
 * @param {String} rule one of challenge_rules (data/loop_challenges.js)
 * @returns {Boolean} whether an active loop challenge has that rule
 */
function has_challenge_rule(rule) {
    return get_active_challenges().some(challenge => challenge.rules[rule]);
}

/**
 * @returns {Array} equipment slots that the active loop challenges keep empty
 */
function get_forbidden_slots() {
    return [...new Set(get_active_challenges().flatMap(challenge => challenge.forbidden_slots))];
}

/**
 * @returns {Number} souls multiplier from the active loop challenges (1 + the sum of their bonuses)
 */
function get_challenge_soul_multiplier(challenge_ids = regression_state.active_challenges) {
    return 1 + (challenge_ids || []).reduce((sum, challenge_id) => sum + (loop_challenges[challenge_id]?.soul_bonus || 0), 0);
}

/**
 * @returns {Number} how many soul classes the challenges were mastered at, all challenges together
 *                   (a challenge mastered at class D counts F, E and D)
 */
function get_challenge_mastery_count() {
    return Object.keys(regression_state.challenge_records || {})
        .filter(challenge_id => loop_challenges[challenge_id])
        .reduce((sum, challenge_id) => sum + (regression_state.challenge_records[challenge_id] + 1 || 0), 0);
}

function get_mastery_soul_multiplier() {
    return 1 + config.challenge_mastery_soul_bonus * get_challenge_mastery_count();
}

/**
 * turns a loop challenge on or off; only in the limbo, before the loop starts
 * @returns {Boolean} whether it changed
 */
function toggle_challenge(challenge_id) {
    if(!regression_state.is_in_limbo || !loop_challenges[challenge_id]) {
        return false;
    }
    const active = regression_state.active_challenges || [];
    regression_state.active_challenges = active.includes(challenge_id) 
                                        ? active.filter(id => id !== challenge_id) 
                                        : [...active, challenge_id];
    return true;
}

/**
 * a combat zone was cleared: the active loop challenges are mastered at the soul class if the zone is of that class or higher
 * @param {Number} zone_class_index index of the zone's class (its strongest enemy's)
 * @returns {Array} ids of the challenges that were mastered at a new class
 */
function register_challenge_clear(zone_class_index) {
    const soul_index = get_hero_soul_class().index;
    if(zone_class_index < soul_index) {
        return [];
    }
    return get_active_challenges()
        .filter(challenge => (regression_state.challenge_records[challenge.id] ?? -1) < soul_index)
        .map(challenge => {
            regression_state.challenge_records[challenge.id] = soul_index;
            return challenge.id;
        });
}

/**
 * @param {Number} rank enemy rank
 * @returns {Number} classes of soul pressure on such an enemy, with the hero's soul and the active challenges
 */
function get_enemy_soul_pressure(rank) {
    return get_soul_pressure_gap(rank, regression_state.total_souls, {crushing: has_challenge_rule("crushing_pressure")});
}

function add_loop_souls(souls) {
    regression_state.loop_souls += souls * get_soul_gain_multiplier();
}

/**
 * @returns {Object} class of the hero's soul (data/monster_classes.js), from all souls ever stored
 */
function get_hero_soul_class() {
    return get_soul_class(regression_state.total_souls);
}

/**
 * @returns {Number} highest level of the upgrade that the hero's soul class allows
 */
function get_upgrade_max_level(upgrade_id) {
    return soul_upgrades[upgrade_id]?.getMaxLevel(get_hero_soul_class().index) || 0;
}

/**
 * @returns {Object|null} lowest soul class that allows a level above the current one, or null if the upgrade is fully maxed
 */
function get_upgrade_unlock_class(upgrade_id) {
    const upgrade = soul_upgrades[upgrade_id];
    const level = get_upgrade_level(upgrade_id);
    if(!upgrade || level >= upgrade.max_level) {
        return null;
    }
    return monster_classes.find(soul_class => upgrade.getMaxLevel(soul_class.index) > level) || null;
}

/**
 * @returns {Number|null} cost of the next level, or null if the upgrade is maxed for the hero's soul class or doesn't exist
 */
function get_upgrade_cost(upgrade_id) {
    const upgrade = soul_upgrades[upgrade_id];
    if(!upgrade || get_upgrade_level(upgrade_id) >= get_upgrade_max_level(upgrade_id)) {
        return null;
    }
    return upgrade.getCost(get_upgrade_level(upgrade_id));
}

/**
 * @returns {Boolean} whether it was bought
 */
function buy_upgrade(upgrade_id) {
    const cost = get_upgrade_cost(upgrade_id);
    if(cost === null || cost > regression_state.stored_souls) {
        return false;
    }
    regression_state.stored_souls -= cost;
    regression_state.upgrades[upgrade_id] = get_upgrade_level(upgrade_id) + 1;
    return true;
}

/**
 * @returns {Array} bonuses of all bought upgrades, each {stats, xp_multipliers}, ready to be added to the hero
 */
function get_upgrade_bonuses() {
    const bonuses = Object.keys(regression_state.upgrades)
        .filter(upgrade_id => soul_upgrades[upgrade_id])
        .map(upgrade_id => {
            const {stats, xp_multipliers} = soul_upgrades[upgrade_id].getBonus(get_upgrade_level(upgrade_id));
            return {stats, xp_multipliers};
        });
    //the past life this one resonates with (it's chosen in the limbo, where no xp is gained)
    const resonance = regression_state.resonance;
    if(resonance?.category && resonance.bonus > 0) {
        bonuses.push({stats: {}, xp_multipliers: {["category_" + resonance.category]: 1 + resonance.bonus}});
    }
    return bonuses;
}

/**
 * @param {Object} upgrades upgrade_id: level, as in regression_state.upgrades
 * @returns {Object} what a regression keeps besides skills and knowledge:
 *      money: share from 0 to 1; equipment, storage, properties, paths: Boolean;
 *      pocket: how many favourite stacks of the carried inventory; level_share: share of the highest character level to start at
 */
function get_kept_material(upgrades = regression_state.upgrades) {
    const kept = {money: 0, equipment: false, storage: false, properties: false, paths: false, pocket: 0, level_share: 0, waystones: false};
    Object.keys(upgrades || {}).forEach(upgrade_id => {
        const keeps = soul_upgrades[upgrade_id]?.getBonus(upgrades[upgrade_id] || 0).keeps;
        if(!keeps) {
            return;
        }
        kept.money = Math.min(1, kept.money + (keeps.money || 0));
        kept.equipment ||= !!keeps.equipment;
        kept.storage ||= !!keeps.storage;
        kept.properties ||= !!keeps.properties;
        kept.paths ||= !!keeps.paths;
        kept.waystones ||= !!keeps.waystones;
        kept.pocket += keeps.pocket || 0;
        kept.level_share = Math.min(1, kept.level_share + (keeps.level_share || 0));
    });
    return kept;
}

/**
 * moves souls of the current loop to the stored ones, writes the loop into the history and marks the start of a new loop;
 * called right before regressing
 * @param {Object} param0
 * @param {String} param0.cause "hourglass" (turned by choice) or "death"
 * @param {Number} [param0.character_level] level the hero reached in the loop
 * @param {Number} [param0.playtime] game_stats.total_playtime now (seconds)
 * @param {Number} [param0.kills] game_stats.total_kills now
 * @param {String} [param0.location_id] where the hero died; with a death, config.death_soul_loss of the loop's souls linger there
 * @param {String} [param0.killer] with a death in combat, the enemy that dealt the killing blow: it becomes the nemesis
 * @param {Object} [param0.skill_levels] {category: sum of the hero's skill levels} now, for the levels gained in this life and its calling
 */
function close_loop({cause = "hourglass", character_level = 0, playtime = 0, kills = 0, location_id = null, killer = null, skill_levels = null} = {}) {
    regression_state.last_end = cause;
    regression_state.limbo_imprints = [];
    //souls left at the previous death that weren't taken back in this life are gone
    regression_state.faded_souls = regression_state.lingering_souls 
                                    ? {amount: regression_state.lingering_souls.amount, location_id: regression_state.lingering_souls.location_id} 
                                    : null;
    regression_state.lingering_souls = null;

    const start = regression_state.loop_start || {playtime: 0, kills: 0};
    const loop_kills = Math.max(0, kills - (start.kills || 0));
    advance_omens("end", {cause, kills: loop_kills});
    const life_omens = get_current_omens();
    const omen_multiplier = get_omen_soul_multiplier();

    let souls = Math.floor(regression_state.loop_souls * omen_multiplier);
    let lingering = 0;
    if(cause === "death" && location_id && config.death_soul_loss > 0) {
        lingering = Math.floor(souls * Math.min(1, config.death_soul_loss));
        souls -= lingering;
    }
    regression_state.stored_souls += souls;
    regression_state.total_souls += souls;
    regression_state.loop_souls = 0;

    const entry = {
        life: regression_state.loop_count + 1,
        end: cause,
        souls,
        level: character_level,
        kills: loop_kills,
        playtime: Math.max(0, Math.round(playtime - (start.playtime || 0))),
        wounds: regression_state.loop_wounds || 0,
        challenges: [...(regression_state.active_challenges || [])],
        soul_class: get_hero_soul_class().id,
    };
    if(origin_state.current) {
        entry.origin = origin_state.current; //other cradles (docs/world.md, W6): a life that didn't begin in the village
    }
    if(life_omens.length) {
        entry.omens = life_omens.filter(omen => omen.done).length;
        entry.omen_total = life_omens.length;
    }
    if(lingering > 0) {
        entry.lingering = lingering;
        entry.lingering_location = location_id;
        regression_state.lingering_souls = {amount: lingering, location_id, life: entry.life};
    }
    if(skill_levels) {
        const gained = get_skill_levels_gained(start.skill_levels, skill_levels);
        if(Object.keys(gained).length) {
            entry.skill_levels = gained;
            entry.calling = get_calling(gained);
        }
    }
    if(regression_state.resonance) {
        entry.resonance = {life: regression_state.resonance.life, category: regression_state.resonance.category};
    }
    if(cause === "death" && killer) {
        entry.killer = killer;
        const previous = regression_state.nemesis;
        regression_state.nemesis = {enemy: killer, life: entry.life, location_id, times: previous?.enemy === killer ? (previous.times || 1) + 1 : 1};
    }
    regression_state.loop_history.push(entry);
    if(regression_state.loop_history.length > config.loop_history_size) {
        regression_state.loop_history.splice(0, regression_state.loop_history.length - config.loop_history_size);
    }
    regression_state.loop_end_counts[cause] = (regression_state.loop_end_counts[cause] || 0) + 1;
    if(!regression_state.best_loop || souls > regression_state.best_loop.souls) {
        regression_state.best_loop = {life: entry.life, souls};
    }
    regression_state.loop_start = {playtime, kills, skill_levels: skill_levels ? {...skill_levels} : null};
    regression_state.loop_wounds = 0;
    regression_state.resonance = null;

    regression_state.loop_count += 1;
    regression_state.is_in_limbo = true;
    regression_state.active_challenges = [];
    regression_state.omens = null; //the next life's are drawn with draw_omens()
    return souls;
}

/**
 * @returns {Array} omens of the current life (or of the next one, in the limbo), as saved
 */
function get_current_omens() {
    const state = regression_state.omens;
    if(!state || state.life !== regression_state.loop_count + 1) {
        return [];
    }
    return state.list.filter(omen => omens[omen.id]);
}

/**
 * @returns {Number} multiplier of the current life's souls when it ends: 1 + the soul_bonus of its fulfilled omens
 */
function get_omen_soul_multiplier() {
    return 1 + get_current_omens().filter(omen => omen.done).reduce((sum, omen) => sum + omens[omen.id].soul_bonus, 0);
}

/**
 * @param {Object} context see data/omens.js
 * @param {Array} excluded ids of omens that can't be drawn
 * @returns {Object|null} a drawn omen, or null if none is available
 */
function draw_omen(context, excluded = []) {
    const candidates = Object.values(omens).filter(omen => !excluded.includes(omen.id) && omen.isAvailable(context));
    let roll = Math.random() * candidates.reduce((sum, omen) => sum + omen.weight, 0);
    const picked = candidates.find(omen => (roll -= omen.weight) < 0) || candidates[candidates.length - 1];
    return picked ? picked.draw(context) : null;
}

/**
 * draws the omens of the next life; called right after close_loop()
 * @param {Object} context see data/omens.js; soul_index, highest_level and lingering are filled in when missing
 */
function draw_omens(context = {}) {
    const full_context = get_omen_context(context);
    const list = [];
    for(let i = 0; i < config.omen_count; i++) {
        const omen = draw_omen(full_context, list.map(drawn => drawn.id));
        if(omen) {
            list.push(omen);
        }
    }
    regression_state.omens = {life: regression_state.loop_count + 1, list, rerolls: 0, started: false};
    return list;
}

function get_omen_context(context = {}) {
    return {
        soul_index: get_hero_soul_class().index,
        highest_level: regression_state.highest_character_level || 0,
        lingering: regression_state.lingering_souls ? {location_id: regression_state.lingering_souls.location_id} : null,
        nemesis: regression_state.nemesis ? {enemy: regression_state.nemesis.enemy} : null,
        known_enemies: [],
        unknown_enemies: [], //given by main.js: farmable bestiary creatures never killed
        awakened: false, //given by main.js (magic.js)
        ...context,
    };
}

/**
 * @returns {Number} stored souls that rerolling an omen costs now
 */
function get_omen_reroll_cost() {
    const last_life = regression_state.loop_history[regression_state.loop_history.length - 1];
    const last_souls = last_life ? last_life.souls + (last_life.lingering || 0) : 0;
    const base = Math.max(config.omen_reroll_min_cost, Math.round(last_souls * config.omen_reroll_cost_share));
    return base * 2 ** (regression_state.omens?.rerolls || 0);
}

/**
 * replaces an omen of the next life by another one; only in the limbo, paid with stored souls
 * @param {Number} index position of the omen in the list
 * @param {Object} context see data/omens.js
 * @returns {Boolean} whether it was rerolled
 */
function reroll_omen(index, context = {}) {
    const list = regression_state.is_in_limbo ? get_current_omens() : [];
    if(!list[index]) {
        return false;
    }
    const cost = get_omen_reroll_cost();
    if(cost > regression_state.stored_souls) {
        return false;
    }
    const omen = draw_omen(get_omen_context(context), regression_state.omens.list.map(drawn => drawn.id));
    if(!omen) {
        return false;
    }
    regression_state.stored_souls -= cost;
    regression_state.omens.list.splice(regression_state.omens.list.indexOf(list[index]), 1, omen);
    regression_state.omens.rerolls = (regression_state.omens.rerolls || 0) + 1;
    return true;
}

/**
 * the life starts (on waking up): omens that depend on how the hero wakes up get ready
 * @param {Object} param0
 * @param {Number} param0.character_level level the hero wakes up with
 */
function start_omens({character_level = 0} = {}) {
    const state = regression_state.omens;
    if(!state || state.started || state.life !== regression_state.loop_count + 1) {
        return;
    }
    state.started = true;
    get_current_omens().forEach(omen => omens[omen.id].start(omen, {character_level}));
}

/**
 * moves the omens of the current life forward; nothing happens in the limbo
 * @param {String} event one of omen_events (data/omens.js)
 * @param {Object} [details] see data/omens.js
 * @returns {Object} {fulfilled, failed}: omens (as saved) that were just fulfilled or failed
 */
function advance_omens(event, details = {}) {
    const result = {fulfilled: [], failed: []};
    if(regression_state.is_in_limbo) {
        return result;
    }
    get_current_omens().filter(omen => !omen.done && !omen.failed).forEach(omen => {
        const template = omens[omen.id];
        if(template.fail_event === event) {
            omen.failed = true;
            result.failed.push(omen);
            return;
        }
        if(template.event !== event) {
            return;
        }
        omen.progress = template.advance(omen, details);
        if(omen.progress >= omen.target) {
            omen.progress = omen.target;
            omen.done = true;
            result.fulfilled.push(omen);
        }
    });
    return result;
}

//achievements (data/achievements.js) earned through regression, with what earns them; granted by main.js
const regression_achievement_checks = {
    "Revenant": () => regression_state.loop_count >= 1,
    "Twice-born": () => (regression_state.loop_end_counts.death || 0) >= 1,
    "Wheel of lives": () => regression_state.loop_count >= 10,
    //a real loop (some fighting), ended by choice, without a single wound
    "Unscathed": () => regression_state.loop_history.some(entry => entry.end === "hourglass" && entry.wounds === 0 
                                                                   && entry.kills >= config.loop_achievement_min_kills),
    "Unbroken glass": () => regression_state.loop_history.some(entry => entry.end === "hourglass" && entry.challenges.includes("Glass soul") 
                                                                        && entry.kills >= config.loop_achievement_min_kills),
    "Challenger": () => Object.values(regression_state.challenge_records || {}).some(class_index => class_index >= 3), //C or higher
    "Ascended soul": () => get_hero_soul_class().index === monster_classes.length - 1,
    "Foretold": () => regression_state.loop_history.some(entry => entry.omen_total >= config.omen_count && entry.omens >= entry.omen_total),
    "Fate-changer": () => (regression_state.changed_fates || 0) >= 1,
    "Avenger": () => (regression_state.vengeances || 0) >= 1,
    "Resonant soul": () => Object.keys(regression_state.resonated_callings || {}).length >= config.resonance_achievement_callings,
    //the deepest floor of the Undercroft ever cleared (docs/world.md, W4, dungeon_record_achievements in data/dungeon.js)
    "Delver": () => (regression_state.dungeon_record || 0) >= 25,
    "Deep delver": () => (regression_state.dungeon_record || 0) >= 50,
    "Abyss walker": () => (regression_state.dungeon_record || 0) >= 75,
    "Heart of the Undercroft": () => (regression_state.dungeon_record || 0) >= 100,
};

/**
 * a share of this life's souls, given away (a bargain with the fey, docs/world.md W10): they're no longer stored when the loop ends
 * @param {Number} share of the loop's souls
 * @returns {Number} the souls taken (at least 1 while the loop has some)
 */
function take_loop_souls(share) {
    if(!(regression_state.loop_souls >= 1) || !(share > 0)) {
        return 0;
    }
    const taken = Math.min(regression_state.loop_souls, Math.max(1, Math.floor(share * regression_state.loop_souls)));
    regression_state.loop_souls -= taken;
    return taken;
}

/**
 * takes back the souls left at the last death, if the hero is where they linger; they go to the current loop's souls
 * @param {String} location_id where the hero is
 * @returns {Number} souls taken back (0 if none)
 */
function recover_lingering_souls(location_id) {
    const lingering = regression_state.lingering_souls;
    if(!lingering || regression_state.is_in_limbo || lingering.location_id !== location_id) {
        return 0;
    }
    regression_state.loop_souls += lingering.amount;
    regression_state.lingering_souls = null;
    const entry = regression_state.loop_history.find(past_life => past_life.life === lingering.life);
    if(entry) {
        entry.lingering_recovered = true;
    }
    return lingering.amount;
}

/**
 * @param {String} enemy_id 
 * @returns {Number} multiplier of the damage the hero deals to that enemy: more against their nemesis (outside of the limbo)
 */
function get_nemesis_damage_multiplier(enemy_id) {
    const nemesis = regression_state.nemesis;
    if(!nemesis || regression_state.is_in_limbo || nemesis.enemy !== enemy_id) {
        return 1;
    }
    return 1 + Math.max(0, config.nemesis_damage_bonus || 0);
}

/**
 * the hero killed an enemy: if it's their nemesis, they're avenged, and get souls (to the current loop's souls)
 * @param {String} enemy_id 
 * @param {Number} soul_value soul value of the enemy (data/monster_classes.js)
 * @returns {Object|null} {souls, nemesis (as it was)} if it was a vengeance
 */
function avenge_nemesis(enemy_id, soul_value) {
    const nemesis = regression_state.nemesis;
    if(!nemesis || regression_state.is_in_limbo || nemesis.enemy !== enemy_id) {
        return null;
    }
    const souls = config.nemesis_soul_multiplier * (soul_value || 0) * get_soul_gain_multiplier();
    regression_state.loop_souls += souls;
    regression_state.vengeances = (regression_state.vengeances || 0) + 1;
    regression_state.nemesis = null;
    const entry = regression_state.loop_history.find(past_life => past_life.life === nemesis.life);
    if(entry) {
        entry.avenged = regression_state.loop_count + 1;
    }
    return {souls, nemesis};
}

/**
 * @param {Object} start {category: sum of skill levels} when the life started (missing for saves from before resonance)
 * @param {Object} now {category: sum of skill levels} now
 * @returns {Object} {category: levels gained}, only the categories that gained some
 */
function get_skill_levels_gained(start, now) {
    if(!start) {
        return {};
    }
    const gained = {};
    Object.keys(now || {}).forEach(category => {
        const levels = (now[category] || 0) - (start[category] || 0);
        if(levels > 0) {
            gained[category] = levels;
        }
    });
    return gained;
}

/**
 * @param {Object} skill_levels {category: levels gained}
 * @returns {String|null} the category with the most levels gained (the first one listed, on a tie)
 */
function get_calling(skill_levels) {
    let calling = null;
    Object.keys(skill_levels || {}).forEach(category => {
        if(!calling || skill_levels[category] > skill_levels[calling]) {
            calling = category;
        }
    });
    return calling;
}

/**
 * @param {Number} levels levels gained in the calling
 * @returns {Number} bonus to the calling's skill xp that resonating with that life gives (0.3: +30%)
 */
function get_resonance_bonus(levels) {
    return Math.min(config.resonance_max_bonus, Math.max(0, levels || 0) * config.resonance_bonus_per_level);
}

/**
 * @param {Object} entry a past life (loop_history entry)
 * @returns {Number} stored souls that resonating with it costs: a share of the souls that life stored
 */
function get_resonance_cost(entry) {
    return Math.max(config.resonance_min_cost, Math.round((entry?.souls || 0) * config.resonance_cost_share));
}

/**
 * @param {Object} entry a past life (loop_history entry)
 * @returns {String|null} why the hero can't resonate with it now, null if they can
 */
function get_resonance_obstacle(entry) {
    if(!regression_state.is_in_limbo) {
        return "not_in_limbo";
    }
    if(!entry?.calling || !entry.skill_levels?.[entry.calling]) {
        return "no_calling";
    }
    if(entry.resonated) {
        return "resonated";
    }
    if(regression_state.resonance) {
        return "already_chosen";
    }
    if(get_resonance_cost(entry) > regression_state.stored_souls) {
        return "souls";
    }
    return null;
}

/**
 * in the limbo, the next life resonates with a past one: more xp in its calling, for a share of the souls it stored;
 * one per limbo, and each past life only once
 * @param {Number} life 
 * @returns {Boolean} whether it worked
 */
function resonate_with_life(life) {
    const entry = regression_state.loop_history.find(past_life => past_life.life === life);
    if(get_resonance_obstacle(entry) !== null) {
        return false;
    }
    regression_state.stored_souls -= get_resonance_cost(entry);
    regression_state.resonance = {life, category: entry.calling, bonus: get_resonance_bonus(entry.skill_levels[entry.calling])};
    entry.resonated = regression_state.loop_count + 1;
    regression_state.resonated_callings[entry.calling] = (regression_state.resonated_callings[entry.calling] || 0) + 1;
    return true;
}

/**
 * makes the hero remember something for good (see data/memories.js)
 * @param {String} memory_id 
 * @returns {Boolean} true if it wasn't remembered before
 */
function remember(memory_id) {
    if(regression_state.memories[memory_id]) {
        return false;
    }
    regression_state.memories[memory_id] = regression_state.loop_count + 1;
    return true;
}

/**
 * the hero learns how a world event ended in this life (once per life and event)
 * @param {String} event_id 
 * @param {String} outcome_id 
 * @returns {Boolean} whether that changed fate: it ended otherwise the last time the hero knew of
 */
function learn_world_event_outcome(event_id, outcome_id) {
    const life = regression_state.loop_count + 1;
    const known = regression_state.event_outcomes[event_id];
    if(known?.life === life) {
        return false;
    }
    regression_state.event_outcomes[event_id] = {outcome: outcome_id, life};
    if(known && known.outcome !== outcome_id) {
        regression_state.changed_fates = (regression_state.changed_fates || 0) + 1;
        return true;
    }
    return false;
}

/**
 * @returns {Array} ids of the regression achievements whose condition is met (finished or not)
 */
function get_earned_regression_achievements() {
    return Object.keys(regression_achievement_checks).filter(achievement_id => regression_achievement_checks[achievement_id]());
}

function load_regression_state(saved) {
    Object.assign(regression_state, 
        {loop_souls: 0, stored_souls: 0, total_souls: 0, loop_count: 0, upgrades: {}, is_in_limbo: false, anchor: null, spare_anchors: [], 
         last_end: null, last_destination: null, has_anchors: true,
         highest_character_level: 0, cleared_zones: {}, active_challenges: [], challenge_records: {},
         loop_history: [], loop_end_counts: {hourglass: 0, death: 0}, best_loop: null, loop_start: null, loop_wounds: 0, memories: {},
         lingering_souls: null, faded_souls: null, omens: null, event_outcomes: {}, changed_fates: 0, limbo_imprints: [],
         nemesis: null, vengeances: 0, resonance: null, resonated_callings: {}, highest_guild_ranks: {},
         visited_regions: {}, region_rumours: {}, charted: {}, dungeon_record: 0, origin: null, past_hands: []}, 
        saved || {});
    if(!Array.isArray(regression_state.past_hands)) {
        regression_state.past_hands = [];
    }
}

/**
 * remembers a candidate the hero employs (H4), for the lives that follow
 * @param {Number} seed the candidate's
 */
function remember_past_hand(seed) {
    if(!Array.isArray(regression_state.past_hands)) {
        regression_state.past_hands = [];
    }
    if(typeof seed !== "number" || regression_state.past_hands.includes(seed)) {
        return;
    }
    regression_state.past_hands.push(seed);
    if(regression_state.past_hands.length > config.worker_past_hands_max) {
        regression_state.past_hands.splice(0, regression_state.past_hands.length - config.worker_past_hands_max);
    }
}

/**
 * @param {Origin} origin data/origins.js
 * @returns {Boolean} true if the hero can choose to begin a life there: the village, or an origin whose memory they have
 */
function is_origin_available(origin) {
    return !!origin && (!origin.memory || !!regression_state.memories?.[origin.memory]);
}

/**
 * @returns {Array<Origin>} the origins the hero can choose in the limbo, the village first
 */
function get_available_origins() {
    return Object.values(origins).filter(origin => is_origin_available(origin));
}

/**
 * @returns {Origin} where a life that starts on the very first day begins: the chosen origin, if the hero can still choose it,
 *                   else the village
 */
function get_wake_origin() {
    const chosen = origins[regression_state.origin];
    return is_origin_available(chosen) ? chosen : origins[village_origin_id];
}

/**
 * @param {String} origin_id 
 * @returns {Boolean} true if it was chosen (it's an origin the hero remembers)
 */
function choose_origin(origin_id) {
    if(!is_origin_available(origins[origin_id])) {
        return false;
    }
    regression_state.origin = origin_id === village_origin_id ? null : origin_id;
    return true;
}

/**
 * @returns {String} the id of the origin of the current life
 */
function get_life_origin_id() {
    return origin_state.current || village_origin_id;
}

/**
 * remembers the character level reached in the loop that is ending (levels don't go down within a loop)
 * @param {Number} level 
 */
function record_character_level(level) {
    regression_state.highest_character_level = Math.max(regression_state.highest_character_level || 0, level || 0);
}

/**
 * remembers the highest rank reached in a guild, in any loop
 * @param {String} guild_id 
 * @param {Number} rank_index 
 */
function record_guild_rank(guild_id, rank_index) {
    if(!regression_state.highest_guild_ranks) {
        regression_state.highest_guild_ranks = {};
    }
    regression_state.highest_guild_ranks[guild_id] = Math.max(regression_state.highest_guild_ranks[guild_id] ?? 0, rank_index);
}

/**
 * marks a combat zone as cleared; the first clear in all loops gives bonus souls (to the current loop's souls)
 * @param {String} zone_id 
 * @param {Number} soul_value highest soul value among the enemies of the zone
 * @param {Number} [multiplier] the zone's own multiplier (zone guardians: config.guardian_soul_multiplier), else config.soul_first_clear_multiplier
 * @returns {Number} souls given (0 if the zone was cleared before, in this loop or an earlier one)
 */
function register_zone_clear(zone_id, soul_value, multiplier) {
    if(regression_state.cleared_zones[zone_id]) {
        return 0;
    }
    regression_state.cleared_zones[zone_id] = true;
    const souls = (multiplier ?? config.soul_first_clear_multiplier) * (soul_value || 0) * get_soul_gain_multiplier();
    regression_state.loop_souls += souls;
    return souls;
}

/**
 * records the hero's first visit of a region of the atlas, in all lives
 * @param {String} region_id 
 * @param {Number} soul_value highest soul value among the creatures of the region, for a region whose first visit gives souls (else 0)
 * @returns {Number|null} souls given (0 if none), or null if the region was visited before
 */
function register_region_visit(region_id, soul_value) {
    regression_state.visited_regions ||= {};
    if(regression_state.visited_regions[region_id] !== undefined) {
        return null;
    }
    regression_state.visited_regions[region_id] = regression_state.loop_count + 1;
    const souls = config.region_first_visit_soul_multiplier * (soul_value || 0) * get_soul_gain_multiplier();
    regression_state.loop_souls += souls;
    return souls;
}

/**
 * records a floor of the Undercroft cleared (docs/world.md, W4); going deeper than ever, in all lives, gives souls
 * @param {Number} floor 
 * @param {Number} soul_value soul value of the floor's rank
 * @returns {Number|null} souls given, or null if the hero has been that deep before
 */
function register_dungeon_record(floor, soul_value) {
    if(floor <= (regression_state.dungeon_record || 0)) {
        return null;
    }
    regression_state.dungeon_record = floor;
    const souls = config.soul_first_clear_multiplier * (soul_value || 0) * get_soul_gain_multiplier();
    regression_state.loop_souls += souls;
    return souls;
}

/**
 * an NPC spoke of a region (rewards.rumours): the atlas shows it before the hero has been there
 * @param {String} region_id 
 * @returns {Boolean} true if it wasn't known before
 */
function add_region_rumour(region_id) {
    regression_state.region_rumours ||= {};
    if(regression_state.region_rumours[region_id] !== undefined) {
        return false;
    }
    regression_state.region_rumours[region_id] = regression_state.loop_count + 1;
    return true;
}

/**
 * @returns {Number} wounds the hero can bear: losing consciousness with that many is death
 */
function get_max_wounds() {
    let extra = 0;
    Object.keys(regression_state.upgrades).forEach(upgrade_id => {
        extra += soul_upgrades[upgrade_id]?.getBonus(get_upgrade_level(upgrade_id)).max_wounds || 0;
    });
    return config.max_wounds + extra;
}

/**
 * @returns {Number} wounds after adding one
 */
function add_wound() {
    regression_state.loop_wounds = (regression_state.loop_wounds || 0) + 1;
    wound_state.wounds = Math.min(wound_state.wounds + 1, get_max_wounds());
    return wound_state.wounds;
}

/**
 * closes some wounds (e.g. an Everbloom elixir, see heals_wounds of usable items)
 * @param {Number} count wounds to close
 * @returns {Number} wounds actually closed
 */
function heal_wounds(count = 1) {
    const healed = Math.max(0, Math.min(count, wound_state.wounds));
    wound_state.wounds -= healed;
    if(wound_state.wounds === 0) {
        wound_state.sleep_streak = 0;
    }
    return healed;
}

function is_next_defeat_deadly() {
    return wound_state.wounds >= get_max_wounds();
}

/**
 * counts uninterrupted sleep; a full night of it heals all wounds
 * @param {Number} minutes slept in this tick
 * @returns {Boolean} whether wounds were healed just now
 */
/**
 * @param {Number} minutes of sleep to add to the streak
 * @param {Number} [required] minutes of uninterrupted sleep that heal all wounds (less in a feather bed, properties.js)
 * @returns {Boolean} if the wounds were healed now
 */
function add_sleep_time(minutes, required = config.wound_healing_sleep_minutes) {
    if(wound_state.wounds === 0) {
        return false;
    }
    wound_state.sleep_streak += minutes;
    if(wound_state.sleep_streak >= required) {
        wound_state.wounds = 0;
        return true;
    }
    return false;
}

function reset_sleep_streak() {
    wound_state.sleep_streak = 0;
}

function get_anchor_cost(character_level) {
    return Math.round(config.anchor_cost_base * Math.max(1, character_level || 0) ** config.anchor_cost_exponent);
}

/**
 * @returns {Number} how many anchors the hero can keep at once
 */
/**
 * @returns {Number} how many items of the life that ended the hero can imprint in a limbo ("Soul imprint"; applies right away)
 */
function get_imprint_slots() {
    let slots = 0;
    Object.keys(regression_state.upgrades).forEach(upgrade_id => {
        slots += soul_upgrades[upgrade_id]?.getBonus(get_upgrade_level(upgrade_id)).imprint_slots || 0;
    });
    return slots;
}

/**
 * @param {Number} value the item's base value (in money)
 * @returns {Number} stored souls it takes to imprint it
 */
function get_imprint_cost(value) {
    return Math.max(config.imprint_min_cost, Math.round((value || 0) * config.imprint_cost_per_value));
}

/**
 * @param {Object} saved_item an item as a save keeps it (e.g. in character.equipment)
 * @returns {String} its inventory key (see Item.createInventoryKey in items.js)
 */
function get_saved_item_key(saved_item) {
    if(!saved_item) {
        return null;
    }
    if(saved_item.inventory_key) {
        return saved_item.inventory_key;
    }
    const key = {};
    if(!saved_item.components) {
        key.id = saved_item.id;
    } else {
        key.components = {...saved_item.components};
    }
    if(saved_item.quality) {
        key.quality = saved_item.quality;
    }
    if(saved_item.gems?.length) {
        key.gems = [...saved_item.gems];
    }
    if(saved_item.affixes?.length) {
        key.affixes = saved_item.affixes.map(affix => [...affix]);
    }
    return JSON.stringify(key);
}

/**
 * @param {Object} save a whole save
 * @param {String} hero_id 
 * @param {String} item_key 
 * @returns {Boolean} whether the hero of that save carries or wears the item
 */
function does_save_hold_item(save, hero_id, item_key) {
    if(save.inventories?.person?.[hero_id]?.[item_key]?.count > 0) {
        return true;
    }
    return Object.values(save.character?.equipment || {}).some(saved_item => get_saved_item_key(saved_item) === item_key);
}

function get_anchor_slots() {
    let extra = 0;
    Object.keys(regression_state.upgrades).forEach(upgrade_id => {
        extra += soul_upgrades[upgrade_id]?.getBonus(get_upgrade_level(upgrade_id)).anchor_slots || 0;
    });
    return config.anchor_slots + extra;
}

/**
 * @returns {Array} all anchors kept: the destination first (if any), then the spare ones
 */
function get_all_anchors() {
    return [...(regression_state.anchor ? [regression_state.anchor] : []), ...regression_state.spare_anchors];
}

/**
 * @returns {Object|null} the anchor that a new one would replace, or null if there's room for one more:
 *                        the destination, or the oldest spare anchor when the destination is the awakening
 */
function get_anchor_to_replace() {
    if(get_all_anchors().length < get_anchor_slots()) {
        return null;
    }
    if(regression_state.anchor) {
        return regression_state.anchor;
    }
    return regression_state.spare_anchors.reduce((oldest, anchor) => (anchor.created || 0) < (oldest.created || 0) ? anchor : oldest, 
                                                 regression_state.spare_anchors[0]) || null;
}

/**
 * sets a new anchor, which becomes the destination; the previous destination becomes a spare anchor if there's room,
 * otherwise get_anchor_to_replace() is replaced; it's paid with stored souls unless it's free
 * @param {Object} param0
 * @param {Object} param0.save full save data of the moment to anchor, without its "regression" part
 * @returns {Boolean} whether the anchor was set
 */
function set_anchor({save, location_id, character_level, game_time, is_free = false}) {
    const cost = is_free ? 0 : get_anchor_cost(character_level);
    if(cost > regression_state.stored_souls || !save) {
        return false;
    }
    regression_state.stored_souls -= cost;
    const replaced = get_anchor_to_replace();
    if(replaced && replaced !== regression_state.anchor) {
        regression_state.spare_anchors = regression_state.spare_anchors.filter(anchor => anchor !== replaced);
    } else if(!replaced && regression_state.anchor) {
        regression_state.spare_anchors.push(regression_state.anchor);
    }
    //with too many anchors (fewer slots than before, e.g. an old save), the oldest spare ones go
    while(regression_state.spare_anchors.length > 0 && regression_state.spare_anchors.length + 1 > get_anchor_slots()) {
        regression_state.spare_anchors.shift();
    }
    regression_state.anchor = {save, location_id, character_level, game_time, loop: regression_state.loop_count, created: Date.now()};
    return true;
}

/**
 * releases the destination anchor: the next regression goes back to the awakening, unless another anchor is chosen in the limbo
 */
function release_anchor() {
    regression_state.anchor = null;
}

/**
 * @param {Number} index position in spare_anchors
 * @returns {Boolean} whether it was released
 */
function release_spare_anchor(index) {
    if(!regression_state.spare_anchors[index]) {
        return false;
    }
    regression_state.spare_anchors.splice(index, 1);
    return true;
}

/**
 * makes a spare anchor the destination (the current destination becomes a spare one), or the awakening with null
 * @param {Number|null} index position in spare_anchors, or null for the awakening
 * @returns {Boolean} whether the destination changed
 */
function choose_destination(index) {
    if(index === null) {
        if(!regression_state.anchor) {
            return false;
        }
        regression_state.spare_anchors.push(regression_state.anchor);
        regression_state.anchor = null;
        return true;
    }
    const chosen = regression_state.spare_anchors[index];
    if(!chosen) {
        return false;
    }
    regression_state.spare_anchors.splice(index, 1);
    if(regression_state.anchor) {
        regression_state.spare_anchors.push(regression_state.anchor);
    }
    regression_state.anchor = chosen;
    return true;
}

//save keys that survive a regression; everything else comes from the fresh game
const kept_save_keys = [
    //statistics
    "total_playtime", "total_deaths", "total_crafting_attempts", "total_crafting_successes", "total_kills", "total_crits_done",
    "total_crits_taken", "total_hits_done", "total_hits_taken", "strongest_hit", "gathered_materials", "altar_offerings",
    "passages_taken", "waysteps", "worker_gathered", "workers_hired",
    //knowledge
    "books", "enemy_killcount", "item_log", "picked_textlines", "claimed_item_count_rewards",
    //the awakening, known spells, the loadout and spells kept up (magic.js): magic belongs to the soul; mana is full on waking up
    "magic",
    //preferences
    "language", "options", "message_filters", "skill_list_state", "skill_category_order", "are_finished_quests_hidden",
    "favourite_consumables", "favourite_items", "favourite_locations", "faved_stances",
    //real time based
    "last_rewarded_export",
    "regression",
];
//reset with the world: "workers" (hired workers, their stockpiles and purse, docs/workers.md; the purse counts as money for "Soulbound purse")
//reset with the world, like the reputation they go with: "claimed_reputation_tiers" (tiers are reached again, achievements stay),
//"textline_reputation" (reputation given by textlines in this loop), "guild" (membership, guild xp and ranks; the highest ranks are
//in regression_state.highest_guild_ranks) and "contracts" (boards, offers and contracts, see contracts.js)
//availability categories that survive a regression: known recipes, finished achievements and learned stances
//locations are not kept, so bought properties (which are just unlocked locations) are lost along with the rest of the world,
//unless "Soulbound deeds" is bound
const kept_availability_categories = ["recipe", "achievement", "stance"];
//who the hero is
const kept_character_keys = ["name", "titles", "selected_title", "bio"];

/**
 * @param {Object} fresh save data of a new game
 * @param {Object} previous save data from right before regressing
 * @param {String} hero_id key of the hero in save_data.levels.person
 * @param {Array} property_ids ids of locations that are properties, kept if "Soulbound deeds" is bound
 * @param {Array} path_location_ids ids of locations that count as discovered places, kept unlocked if "Remembered paths" is bound
 *                                  (so not properties and not story fights)
 * @param {Function} can_pocket_item (inventory_key) => Boolean, false for items that can't be kept by "Soulbound pocket" (unique ones)
 * @param {Function} get_total_xp_for_level (level) => total character xp needed to reach that level, for "Soul echo"
 * @returns {Object} save data of the new loop: the fresh game, with skills and knowledge of the previous one,
 *                   and the material things that soul upgrades bound in earlier limbos keep
 */
function build_regressed_save({fresh, previous, hero_id, property_ids = [], path_location_ids = [], can_pocket_item = () => true, get_total_xp_for_level}) {
    //with an anchor, the world comes back to how it was at the anchor instead of to the awakening
    //(the anchor keeps its own game version, so load() migrates its parts if it ever gets old)
    const anchor = previous.regression?.anchor;
    const save = structuredClone(anchor?.save || fresh);

    kept_save_keys.forEach(key => {
        if(key in previous) {
            save[key] = structuredClone(previous[key]);
        }
    });

    save.availabilities ||= {};
    kept_availability_categories.forEach(category => {
        if(previous.availabilities?.[category]) {
            save.availabilities[category] = structuredClone(previous.availabilities[category]);
        }
    });

    save.character ||= {};
    kept_character_keys.forEach(key => {
        if(key in (previous.character || {})) {
            save.character[key] = structuredClone(previous.character[key]);
        }
    });
    save.character.mana_to_full = 0; //the hero wakes up with full mana, even at an anchor

    save.global_flags ||= {};
    save.global_flags.is_hero_created = previous.global_flags?.is_hero_created ?? save.global_flags.is_hero_created;

    save.regression ||= {};
    save.regression.last_destination = anchor ? anchor.location_id : null;
    save.wounds = 0;
    save.is_sleeping = false;

    //skills are kept, hero level is not
    const previous_skills = previous.levels?.person?.[hero_id]?.skill_xp;
    if(previous_skills && save.levels?.person?.[hero_id]) {
        save.levels.person[hero_id].skill_xp = structuredClone(previous_skills);
    }

    //material things are lost, unless kept by soul upgrades; previous.regression has the upgrades bound before this regression,
    //except when the destination is changed in the limbo: then the upgrades from before are in regression_material_upgrades
    const kept = get_kept_material(previous.regression_material_upgrades || previous.regression?.upgrades);
    if(kept.money > 0) {
        //the coin left in the workers' purse counts as money (docs/workers.md); the workers themselves are reset with the world
        const previous_money = (previous.character?.money || 0) + (previous.workers?.purse || 0);
        save.character.money = (save.character.money || 0) + Math.floor(previous_money * kept.money);
    }
    if(kept.equipment && previous.character?.equipment) {
        save.character.equipment ||= {};
        Object.keys(previous.character.equipment).forEach(slot => {
            if(previous.character.equipment[slot]) {
                save.character.equipment[slot] = structuredClone(previous.character.equipment[slot]);
            }
        });
    }
    if(kept.storage && previous.inventories?.storage) {
        save.inventories ||= {};
        save.inventories.storage = structuredClone(previous.inventories.storage);
    }
    if(kept.properties) {
        save.availabilities.location ||= {};
        property_ids.forEach(property_id => {
            //the location itself is the ownership, its bed and crafting station have their own availabilities
            [property_id, property_id + ":housing", property_id + ":crafting"].forEach(availability_id => {
                if(previous.availabilities?.location?.[availability_id] !== undefined) {
                    save.availabilities.location[availability_id] = previous.availabilities.location[availability_id];
                }
            });
            //and so are its upgrades (properties.js); the garden is not, it's part of the world
            if(previous.property_upgrades?.[property_id]?.length) {
                save.property_upgrades ||= {};
                save.property_upgrades[property_id] = structuredClone(previous.property_upgrades[property_id]);
            }
        });
    }
    if(kept.paths) {
        //only the "unlocked" bit is carried over, the place is as the world left it otherwise (not finished, not locked)
        save.availabilities.location ||= {};
        path_location_ids.forEach(location_id => {
            if((previous.availabilities?.location?.[location_id] ?? 0) & 1) {
                save.availabilities.location[location_id] = (save.availabilities.location[location_id] ?? 0) | 1;
            }
        });
    }
    if(kept.waystones && previous.waystones) {
        //the stones the hero was attuned to (docs/world.md, W3, waystones.js), on top of those of an anchor
        save.waystones = {attuned: {...(save.waystones?.attuned || {}), ...(previous.waystones.attuned || {})}};
    }
    if(kept.pocket > 0) {
        //favourite stacks of the carried inventory, in inventory order, added to what the new start has
        const previous_items = previous.inventories?.person?.[hero_id] || {};
        const pocketed = Object.keys(previous_items)
                            .filter(key => previous.favourite_items?.[key] && previous_items[key]?.count > 0 && can_pocket_item(key))
                            .slice(0, kept.pocket);
        if(pocketed.length) {
            save.inventories ||= {};
            save.inventories.person ||= {};
            save.inventories.person[hero_id] ||= {};
            pocketed.forEach(key => {
                const current = save.inventories.person[hero_id][key]?.count || 0;
                save.inventories.person[hero_id][key] = {count: current + previous_items[key].count};
            });
        }
    }
    //items imprinted in the limbo (when the place to wake up is changed, the regression is built again and they come along),
    //unless the destination already has them
    (previous.regression?.limbo_imprints || []).forEach(key => {
        if(does_save_hold_item(save, hero_id, key)) {
            return;
        }
        save.inventories ||= {};
        save.inventories.person ||= {};
        save.inventories.person[hero_id] ||= {};
        save.inventories.person[hero_id][key] = {count: 1};
    });
    if(kept.level_share > 0 && get_total_xp_for_level) {
        //the hero's level is loaded from levels.person (character.xp is only read by saves from before v0.6), both are kept in step
        const level = Math.floor((previous.regression?.highest_character_level || 0) * kept.level_share);
        const xp = Math.ceil(get_total_xp_for_level(level));
        if(save.levels?.person?.[hero_id]) {
            save.levels.person[hero_id].total_xp = Math.max(save.levels.person[hero_id].total_xp || 0, xp);
        }
        save.character.xp ||= {};
        save.character.xp.total_xp = Math.max(save.character.xp.total_xp || 0, xp);
    }

    return save;
}

export {
    regression_state, remember_past_hand,
    get_souls_for_kill, add_loop_souls, get_soul_gain_multiplier,
    get_upgrade_level, get_upgrade_cost, buy_upgrade, get_upgrade_bonuses, get_kept_material,
    get_hero_soul_class, get_upgrade_max_level, get_upgrade_unlock_class,
    close_loop, load_regression_state, build_regressed_save, record_character_level, record_guild_rank, register_zone_clear, register_region_visit, add_region_rumour, register_dungeon_record, get_max_wounds,
    wound_state, add_wound, heal_wounds, is_next_defeat_deadly, add_sleep_time, reset_sleep_streak,
    get_anchor_cost, set_anchor, release_anchor, get_anchor_slots, get_all_anchors, get_anchor_to_replace, release_spare_anchor, choose_destination,
    get_active_challenges, has_challenge_rule, get_forbidden_slots, get_challenge_soul_multiplier, get_challenge_mastery_count,
    get_mastery_soul_multiplier, toggle_challenge, register_challenge_clear, get_enemy_soul_pressure,
    regression_achievement_checks, get_earned_regression_achievements, remember, recover_lingering_souls, take_loop_souls,
    get_current_omens, get_omen_soul_multiplier, draw_omens, get_omen_reroll_cost, reroll_omen, start_omens, advance_omens,
    learn_world_event_outcome, get_nemesis_damage_multiplier, avenge_nemesis,
    get_calling, get_resonance_bonus, get_resonance_cost, get_resonance_obstacle, resonate_with_life,
    get_imprint_slots, get_imprint_cost, get_saved_item_key, does_save_hold_item,
    origin_state, is_origin_available, get_available_origins, get_wake_origin, choose_origin, get_life_origin_id,
};
