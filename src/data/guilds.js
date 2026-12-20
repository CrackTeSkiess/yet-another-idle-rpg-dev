"use strict";

import { config } from "../config.js";

/*
    guilds the hero can join (rewards.guilds), with their ranks; the hero's membership is a GuildMemberComponent (saved as "guild")

    rank_names: from the rank of a new member (index 0) to the highest
    xp_scaling: guild xp needed for the exam to rank r is config.guild_rank_base_xp × xp_scaling^(r - 1)
    has_exams: if exams to higher ranks exist (ChallengeZones "Guild exam (rank)"), see get_guild_exam_rank() in main.js
    contract_slot_ranks: ranks (indices) that each give one more contract slot (see contracts.js)
    spell_slot_ranks: ranks (indices) that each give one more spell slot (see get_spell_slots() in magic.js)
*/
const guilds = {
    Adventurer: {
        name: "Adventurers' guild",
        has_exams: true,
        rank_names: ["F", "E", "D", "C", "B", "A", "X"],
        xp_scaling: 4,
        contract_slot_ranks: [3, 5],
    },
    Mages: {
        //joined with the awakening (the magus, docs/magic.md); exams, board and library come with M2
        name: "Mages' guild",
        has_exams: false, //no exams before M2: the journal shows no progress towards one
        rank_names: ["Novice", "Apprentice", "Journeyman", "Adept", "Magus", "Archmagus"],
        xp_scaling: 4,
        contract_slot_ranks: [],
        spell_slot_ranks: [1, 3], //ranks (indices) that each give one more spell slot (magic.js)
    },
};

/**
 * @param {String} guild_id 
 * @param {Number} rank_index the rank the exam is for (1 or more)
 * @returns {Number} guild xp needed to take the exam to that rank
 */
function get_guild_xp_for_rank(guild_id, rank_index) {
    return Math.round(config.guild_rank_base_xp * guilds[guild_id].xp_scaling ** (rank_index - 1));
}

/**
 * @param {String} guild_id 
 * @param {Number} rank_index 
 * @returns {String} the name of the rank, or "-" for a hero who isn't a member
 */
function get_guild_rank_name(guild_id, rank_index) {
    return guilds[guild_id]?.rank_names[rank_index] ?? "-";
}

export { guilds, get_guild_xp_for_rank, get_guild_rank_name };
