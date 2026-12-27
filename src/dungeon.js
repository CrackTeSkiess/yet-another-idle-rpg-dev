"use strict";

import { strata, dungeon_floor_count, floors_per_stratum, dungeon_relics } from "./data/dungeon.js";
import { enemy_templates } from "./enemies.js";
import { max_monster_rank } from "./data/monster_classes.js";
import { regression_state } from "./regression.js";
import { config } from "./config.js";

/*
    The Undercroft (docs/world.md, W4): the state of the descent in this life, and the floors' pools. Data in data/dungeon.js, the
    zone (DungeonZone) in models/location.js, the fights and rewards in main.js.
*/

//saved as "dungeon", reset by a regression with the rest of the world
const dungeon_state = {
    floor: 1, //the floor the hero is on, or will start from
    fights: 0, //fights won on that floor
    cleared: false, //whether that floor's fights are done (its stairs down are open)
    landing: 0, //deepest landing reached in this life (0: none, the entrance)
    deepest: 0, //deepest floor cleared in this life
    chests: {}, //landing floor: true, for the landings whose chest was found in this life
    relics: {}, //floor: true, for the relics found in this life
    auto_descend: false, //go down on one's own once a floor is cleared
};

let echo_candidates = []; //enemy ids of the creatures of the world above that the Undercroft echoes (set_dungeon_echoes)
let pool_cache = {};

/**
 * @param {Array} enemy_ids the bestiary creatures that can be farmed above (called by data/locations.js once the zones exist)
 */
function set_dungeon_echoes(enemy_ids) {
    const dungeon_only = new Set(strata.flatMap(stratum => [stratum.denizen, stratum.guardian]));
    echo_candidates = [...new Set(enemy_ids)].filter(enemy_id => enemy_templates[enemy_id] && !dungeon_only.has(enemy_id));
    pool_cache = {};
}

/**
 * @param {Number} floor 1 to dungeon_floor_count
 * @returns {Number} the floor's rank, not rounded: from 1 (F−) on the first floor to max_monster_rank (S+) on the last
 */
function get_floor_rank(floor) {
    return 1 + (max_monster_rank - 1) * (floor - 1) / (dungeon_floor_count - 1);
}

/**
 * @param {Number} floor
 * @returns {Number} index of its stratum in strata
 */
function get_stratum_index(floor) {
    return Math.min(strata.length - 1, Math.max(0, Math.ceil(floor / floors_per_stratum) - 1));
}

/**
 * @param {Number} floor
 * @returns {Stratum}
 */
function get_stratum(floor) {
    return strata[get_stratum_index(floor)];
}

/**
 * @param {Number} floor
 * @returns {Boolean} whether it's the last floor of a stratum, where the stratum's guardian waits
 */
function is_landing_floor(floor) {
    return floor % floors_per_stratum === 0;
}

/**
 * @param {Object} [param0]
 * @param {Number} [param0.record] the deepest floor ever cleared (regression_state.dungeon_record)
 * @param {Boolean} [param0.remembers] whether the hero has the memory "Undercroft landings"
 * @returns {Number} the landing a later life knows the way to: the one at least ten floors above the record (0: none)
 */
function get_remembered_landing({record = regression_state.dungeon_record || 0, remembers = !!regression_state.memories?.["Undercroft landings"]} = {}) {
    if(!remembers) {
        return 0;
    }
    return Math.max(0, Math.floor((record - floors_per_stratum) / floors_per_stratum) * floors_per_stratum);
}

/**
 * @returns {Number} the landing the hero starts below when entering the Undercroft: the deepest reached in this life, or the one remembered
 */
function get_dungeon_landing() {
    return Math.max(dungeon_state.landing || 0, get_remembered_landing());
}

/**
 * @param {Number} floor
 * @returns {Boolean} whether that floor's next fight is its guardian (a landing not reached in this life)
 */
function is_guardian_floor(floor) {
    return is_landing_floor(floor) && get_dungeon_landing() < floor;
}

/**
 * @param {Number} floor
 * @returns {Number} fights that clear that floor: one on a guardian's floor, else config.dungeon_floor_fights
 */
function get_floor_fights(floor) {
    return is_guardian_floor(floor) ? 1 : config.dungeon_floor_fights;
}

/**
 * @param {Number} floor
 * @returns {Array} [{enemy, weight}]: the echoes whose rank is within one of the floor's (the closer, the more often), and the
 *                  denizen of its stratum (config.dungeon_denizen_weight)
 */
function get_floor_pool(floor) {
    if(pool_cache[floor]) {
        return pool_cache[floor];
    }
    const rank = get_floor_rank(floor);
    const pool = echo_candidates.map(enemy_id => ({enemy: enemy_id, weight: Math.round((1 - Math.abs(enemy_templates[enemy_id].rank - rank)) * 1000) / 1000}))
                                .filter(entry => entry.weight > 0);
    const denizen = get_stratum(floor).denizen;
    if(enemy_templates[denizen]) {
        pool.push({enemy: denizen, weight: config.dungeon_denizen_weight});
    }
    pool_cache[floor] = pool;
    return pool;
}

/**
 * @param {Number} floor
 * @returns {Array} enemy ids of the next fight there: its guardian, or a group drawn from its pool
 */
function draw_floor_group(floor) {
    if(is_guardian_floor(floor)) {
        return [get_stratum(floor).guardian];
    }
    const pool = get_floor_pool(floor);
    const [min, max] = config.dungeon_group_size;
    const size = min + Math.round(Math.random() * (max - min));
    const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
    const group = [];
    for(let i = 0; i < size; i++) {
        let roll = Math.random() * total;
        const entry = pool.find(candidate => (roll -= candidate.weight) < 0) || pool[pool.length - 1];
        group.push(entry.enemy);
    }
    return group;
}

/**
 * the hero goes down into the Undercroft: they start on the floor below their landing
 */
function enter_dungeon() {
    dungeon_state.floor = Math.min(dungeon_floor_count, get_dungeon_landing() + 1);
    dungeon_state.fights = 0;
    dungeon_state.cleared = false;
}

/**
 * @returns {Boolean} whether the stairs down from the current floor are open (cleared, and not the last floor)
 */
function can_descend() {
    return dungeon_state.cleared && dungeon_state.floor < dungeon_floor_count;
}

/**
 * goes down one floor (the caller checks can_descend())
 */
function go_down_one_floor() {
    dungeon_state.floor += 1;
    dungeon_state.fights = 0;
    dungeon_state.cleared = false;
}

/**
 * @param {Number} floor
 * @returns {String|null} the relic first found on that floor in a life, if it has one and it wasn't found in this one
 */
function get_floor_relic(floor) {
    return (dungeon_relics[floor] && !dungeon_state.relics[floor]) ? dungeon_relics[floor] : null;
}

/**
 * @param {Object} saved the save's "dungeon" (older saves: none, the descent never started)
 */
function load_dungeon_state(saved) {
    Object.assign(dungeon_state, {floor: 1, fights: 0, cleared: false, landing: 0, deepest: 0, chests: {}, relics: {}, auto_descend: false});
    if(!saved) {
        return;
    }
    const whole = (value, max) => Number.isInteger(value) ? Math.max(0, Math.min(max, value)) : 0;
    dungeon_state.floor = Math.max(1, whole(saved.floor, dungeon_floor_count));
    dungeon_state.fights = whole(saved.fights, Number.MAX_SAFE_INTEGER);
    dungeon_state.cleared = !!saved.cleared;
    dungeon_state.landing = whole(saved.landing, dungeon_floor_count);
    dungeon_state.landing -= dungeon_state.landing % floors_per_stratum;
    dungeon_state.deepest = whole(saved.deepest, dungeon_floor_count);
    dungeon_state.auto_descend = !!saved.auto_descend;
    Object.keys(saved.chests || {}).forEach(floor => {
        if(is_landing_floor(Number(floor))) {
            dungeon_state.chests[floor] = true;
        }
    });
    Object.keys(saved.relics || {}).forEach(floor => {
        if(dungeon_relics[floor]) {
            dungeon_state.relics[floor] = true;
        }
    });
}

export { dungeon_state, set_dungeon_echoes, get_floor_rank, get_stratum_index, get_stratum, is_landing_floor, get_remembered_landing, get_dungeon_landing,
         is_guardian_floor, get_floor_fights, get_floor_pool, draw_floor_group, enter_dungeon, can_descend, go_down_one_floor, get_floor_relic,
         load_dungeon_state };
