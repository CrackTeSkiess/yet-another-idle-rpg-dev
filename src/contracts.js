"use strict";

/*
    contract engine: boards, offers, contracts taken, progress and hand-in (data in data/contracts.js)

    main.js gives it what it needs (the day, the hero's guild rank, a conditions check, item values and the inventory), and does the
    rest itself: rewards, removing delivered items and messages

    saved as "contracts" and reset by a regression, like the reputation they give
*/

import { config } from "./config.js";
import { contract_boards, contract_templates } from "./data/contracts.js";
import { guilds } from "./data/guilds.js";

const contract_state = {
    //board_id: {offers: [offer], week (index of the week the offers were drawn in, weekly boards), next_offer_day (commissions),
    //           handed_in (contracts handed in at that board, in this loop), gifts (gifts given)}
    boards: {},
    //contracts taken: {uid, template_id, board, count, min_quality, progress, rewards: {money, guild_xp}, taken_day}
    active: [],
    completed: {}, //template_id: times handed in, in this loop
    total_completed: 0, //in this loop (the achievement "Seasoned contractor" stays)
    reputation: {}, //region: reputation given by contracts in this loop (reputation isn't saved, so load() adds it back)
    next_uid: 1,
};

/**
 * @param {Object} saved what was saved as "contracts"; missing in older saves
 */
function load_contract_state(saved) {
    Object.assign(contract_state, {boards: {}, active: [], completed: {}, total_completed: 0, reputation: {}, next_uid: 1}, saved || {});
    //drop what refers to templates or boards that no longer exist
    contract_state.active = contract_state.active.filter(contract => contract_templates[contract.template_id] && contract_boards[contract.board]);
    Object.keys(contract_state.boards).forEach(board_id => {
        if(!contract_boards[board_id]) {
            delete contract_state.boards[board_id];
            return;
        }
        const board_state = contract_state.boards[board_id];
        board_state.offers = (board_state.offers || []).filter(offer => contract_templates[offer.template_id]);
    });
}

/**
 * @param {Number} day_count current_game_time.day_count; day 1 is a Monday
 * @returns {Number} index of the week (weeks start on Mondays)
 */
function get_week_index(day_count) {
    return Math.floor((day_count - 1) / 7);
}

function get_board_state(board_id) {
    if(!contract_state.boards[board_id]) {
        contract_state.boards[board_id] = {offers: [], week: null, next_offer_day: 0, handed_in: 0, gifts: 0};
    }
    return contract_state.boards[board_id];
}

/**
 * @param {String} guild_id
 * @param {Number} rank the hero's rank in that guild
 * @returns {Number} how many contracts of that guild the hero can hold at once
 */
function get_contract_slots(guild_id, rank) {
    return config.guild_contract_slots + (guilds[guild_id]?.contract_slot_ranks || []).filter(slot_rank => rank >= slot_rank).length;
}

/**
 * @param {String} guild_id
 * @returns {Array} contracts taken from that guild's boards
 */
function get_guild_contracts(guild_id) {
    return contract_state.active.filter(contract => contract_boards[contract.board].guild_id === guild_id);
}

/**
 * @param {String} board_id
 * @returns {Array} contracts taken from that board
 */
function get_board_contracts(board_id) {
    return contract_state.active.filter(contract => contract.board === board_id);
}

function random_int(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

/**
 * makes an offer from a template, with its count and rewards
 * @param {ContractTemplate} template
 * @param {Function} get_item_value (item_id, quality) => base value of one item at that quality
 */
function create_offer(template, get_item_value) {
    const count = random_int(template.count[0], template.count[1]);
    const rewards = {};
    if(template.value_multiplier) {
        const multiplier = template.value_multiplier[0] + Math.random() * (template.value_multiplier[1] - template.value_multiplier[0]);
        rewards.money = Math.round(get_item_value(template.target.item, template.min_quality || undefined) * count * multiplier);
    } else if(template.per_unit.money) {
        rewards.money = Math.round(template.per_unit.money * count);
    }
    const board = contract_boards[template.board];
    if(board.guild_id && template.per_unit.guild_xp) {
        rewards.guild_xp = Math.round(template.per_unit.guild_xp * count);
    }
    return {uid: contract_state.next_uid++, template_id: template.id, board: template.board, count, min_quality: template.min_quality, rewards};
}

/**
 * draws new offers for the boards that are due: a weekly board when a new week started, a commission when its day came and the
 * artisan has nothing on offer or in progress
 * @param {Object} param0
 * @param {Number} param0.day_count
 * @param {Function} param0.get_rank (guild_id) => the hero's rank in it, -1 when not a member
 * @param {Function} param0.are_conditions_met (conditions) => Boolean
 * @param {Function} param0.get_item_value (item_id, quality) => base value
 * @param {Array} param0.board_ids boards to refresh; all by default
 * @returns {Array} ids of the boards that got new offers
 */
function refresh_boards({day_count, get_rank, are_conditions_met, get_item_value, board_ids = Object.keys(contract_boards)}) {
    const refreshed = [];
    board_ids.forEach(board_id => {
        const board = contract_boards[board_id];
        if(!are_conditions_met(board.conditions)) {
            return;
        }
        const board_state = get_board_state(board_id);
        const rank = board.guild_id ? get_rank(board.guild_id) : 0;

        if(board.refresh === "weekly") {
            const week = get_week_index(day_count);
            if(board_state.week === week) {
                return;
            }
            board_state.week = week;
            board_state.offers = draw_offers({board, rank, count: board.getOfferCount(rank), are_conditions_met, get_item_value});
            refreshed.push(board_id);
        } else {
            if(board_state.offers.length || get_board_contracts(board_id).length || day_count < board_state.next_offer_day) {
                return;
            }
            board_state.offers = draw_offers({board, rank, count: board.getOfferCount(rank), are_conditions_met, get_item_value});
            if(board_state.offers.length) {
                refreshed.push(board_id);
            }
        }
    });
    return refreshed;
}

/**
 * @returns {Array} offers drawn from the board's templates that fit (rank within the two below the hero's, conditions met,
 *                  not already taken), without repeats, by weight
 */
function draw_offers({board, rank, count, are_conditions_met, get_item_value}) {
    const taken = new Set(get_board_contracts(board.id).map(contract => contract.template_id));
    let candidates = Object.values(contract_templates).filter(template => template.board === board.id
                                                                        && (!board.guild_id || (template.rank <= rank && template.rank >= rank - 2))
                                                                        && !taken.has(template.id)
                                                                        && are_conditions_met(template.conditions));
    const offers = [];
    while(offers.length < count && candidates.length) {
        const total = candidates.reduce((sum, template) => sum + template.weight, 0);
        let roll = Math.random() * total;
        const index = candidates.findIndex(template => (roll -= template.weight) < 0);
        const template = candidates[index === -1 ? candidates.length - 1 : index];
        offers.push(create_offer(template, get_item_value));
        candidates = candidates.filter(candidate => candidate !== template);
    }
    return offers;
}

/**
 * @param {String} board_id
 * @returns {Array} offers on the board
 */
function get_board_offers(board_id) {
    return contract_state.boards[board_id]?.offers || [];
}

/**
 * @param {String} board_id
 * @param {Number} uid of the offer
 * @param {Number} rank the hero's rank in the board's guild, for the slots
 * @returns {String|null} why it can't be taken, or null if it was taken
 */
function take_offer(board_id, uid, {rank = 0, day_count = 0} = {}) {
    const board = contract_boards[board_id];
    const board_state = contract_state.boards[board_id];
    const offer = board_state?.offers.find(offer => offer.uid === uid);
    if(!board || !offer) {
        return "no such offer";
    }
    if(board.guild_id && get_guild_contracts(board.guild_id).length >= get_contract_slots(board.guild_id, rank)) {
        return "no free slot";
    }
    board_state.offers = board_state.offers.filter(other => other !== offer);
    contract_state.active.push({...offer, progress: 0, taken_day: day_count});
    return null;
}

/**
 * refuses a commission: the artisan offers another one later
 * @param {String} board_id
 * @param {Number} uid
 * @param {Number} day_count
 * @returns {Boolean} whether there was such an offer
 */
function refuse_offer(board_id, uid, day_count) {
    const board_state = contract_state.boards[board_id];
    if(!board_state?.offers.some(offer => offer.uid === uid)) {
        return false;
    }
    board_state.offers = board_state.offers.filter(offer => offer.uid !== uid);
    board_state.next_offer_day = day_count + config.commission_refused_days;
    return true;
}

/**
 * gives up a contract taken; a commission comes back later, like a refused one
 * @param {Number} uid
 * @param {Number} day_count
 * @returns {Object|null} the contract given up
 */
function give_up_contract(uid, day_count) {
    const contract = contract_state.active.find(contract => contract.uid === uid);
    if(!contract) {
        return null;
    }
    contract_state.active = contract_state.active.filter(other => other !== contract);
    if(contract_boards[contract.board].refresh === "commission") {
        get_board_state(contract.board).next_offer_day = day_count + config.commission_refused_days;
    }
    return contract;
}

/**
 * @param {Object} contract a contract taken
 * @param {Object} item an item (from the inventory)
 * @returns {Boolean} whether that item can be delivered for the contract
 */
function does_item_fit_contract(contract, item) {
    const template = contract_templates[contract.template_id];
    if(item.id !== template.target.item) {
        return false;
    }
    return !contract.min_quality || (item.quality || 0) >= contract.min_quality;
}

/**
 * @param {Object} contract a "deliver" contract
 * @param {Object} items the inventory (key: {item, count})
 * @returns {Array} [{item_key, count}] to remove to hand it in, lowest quality first (empty if there aren't enough)
 */
function get_delivery(contract, items) {
    const stacks = Object.keys(items).filter(item_key => does_item_fit_contract(contract, items[item_key].item))
                                     .sort((a, b) => (items[a].item.quality || 0) - (items[b].item.quality || 0));
    const delivery = [];
    let missing = contract.count;
    for(const item_key of stacks) {
        if(missing <= 0) {
            break;
        }
        const count = Math.min(missing, items[item_key].count);
        delivery.push({item_key, count});
        missing -= count;
    }
    return missing > 0 ? [] : delivery;
}

/**
 * @param {Object} contract
 * @param {Object} items the inventory, for deliveries
 * @returns {Number} progress, up to contract.count (for a delivery: how many fitting items the hero holds)
 */
function get_contract_progress(contract, items = {}) {
    if(contract_templates[contract.template_id].kind === "deliver") {
        const held = Object.keys(items).filter(item_key => does_item_fit_contract(contract, items[item_key].item))
                                       .reduce((sum, item_key) => sum + items[item_key].count, 0);
        return Math.min(held, contract.count);
    }
    return Math.min(contract.progress, contract.count);
}

/**
 * @returns {Boolean} whether the contract can be handed in now
 */
function is_contract_ready(contract, items = {}) {
    return get_contract_progress(contract, items) >= contract.count;
}

/**
 * advances the contracts that follow this event (report_game_event in main.js)
 * @param {String} event
 * @param {Object} details {enemy} for kills, {item_id, amount, items} for gathering and crafting
 * @returns {Array} contracts that just became ready
 */
function advance_contracts(event, details = {}) {
    const ready = [];
    contract_state.active.forEach(contract => {
        const template = contract_templates[contract.template_id];
        if(template.kind === "deliver" || contract.progress >= contract.count || !template.matchesEvent(event, details)) {
            return;
        }
        const amount = event === "kill" ? 1 : (details.items ?? details.amount ?? 1);
        //rounded, as surveys add 1/60 of an hour each minute
        contract.progress = Math.min(contract.count, Math.round((contract.progress + amount) * 1e6) / 1e6);
        if(contract.progress >= contract.count) {
            ready.push(contract);
        }
    });
    return ready;
}

/**
 * finishes a contract (its items, for a delivery, were removed by the caller) and counts it
 * @param {Number} uid
 * @param {Number} day_count
 * @returns {Object|null} {contract, template, gift (rewards of a commission gift, if one is due)}
 */
function complete_contract(uid, day_count) {
    const contract = contract_state.active.find(contract => contract.uid === uid);
    if(!contract) {
        return null;
    }
    const template = contract_templates[contract.template_id];
    const board = contract_boards[contract.board];
    const board_state = get_board_state(contract.board);

    contract_state.active = contract_state.active.filter(other => other !== contract);
    contract_state.completed[template.id] = (contract_state.completed[template.id] || 0) + 1;
    contract_state.total_completed++;
    board_state.handed_in++;
    Object.keys(template.reputation || {}).forEach(region => {
        contract_state.reputation[region] = (contract_state.reputation[region] || 0) + template.reputation[region];
    });

    let gift = null;
    if(board.refresh === "commission") {
        board_state.next_offer_day = day_count + config.commission_refresh_days;
        if(board.gifts.length && board_state.handed_in % config.commission_gift_every === 0) {
            gift = board.gifts[Math.min(board_state.gifts, board.gifts.length - 1)];
            board_state.gifts++;
        }
    }
    return {contract, template, gift};
}

export {
    contract_state, load_contract_state, get_week_index, get_contract_slots, get_guild_contracts, get_board_contracts,
    refresh_boards, get_board_offers, take_offer, refuse_offer, give_up_contract,
    get_delivery, get_contract_progress, is_contract_ready, advance_contracts, complete_contract,
};
