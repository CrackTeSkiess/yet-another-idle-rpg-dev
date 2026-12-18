"use strict";

const guild_members = {person: {}};

class GuildMemberComponent {
    constructor({guilds = {}, guild_xp = {}, guild_ranks = {}} = {}) {
        this.guilds = guilds; //a bit reduntant since keys from latter two be used instead, but feels a bit more readable
        this.guild_xp = guild_xp;
        this.guild_ranks = guild_ranks;
    }

    joinGuild({guild_id}) {
        if(this.guilds[guild_id]) {
            return;
        }

        this.guilds[guild_id] = true;
        this.guild_xp[guild_id] = 0
        this.guild_ranks[guild_id] = 0;
    }

    getGuilds() {
        return this.guilds;
    }

    belongsToGuild({guild_id}) {
        return this.getGuilds()[guild_id];
    }

    addGuildXP({xp_to_add = 0, guild_id}) {
        if(!this.belongsToGuild({guild_id})) {
            return;
        }

        this.guild_xp[guild_id] += xp_to_add;
    }

    getGuildXP({guild_id}) {
        return this.guild_xp[guild_id];
    }

    /**
     * raises the rank to target_rank; never lowers it (it used to return when the rank was lower, so it never went up)
     * @returns {Boolean} whether the rank went up
     */
    increaseGuildRank({target_rank = 0, guild_id}) {
        if(!this.belongsToGuild({guild_id})) {
            return false;
        }

        if(this.guild_ranks[guild_id] >= target_rank) {
            return false;
        }

        this.guild_ranks[guild_id] = target_rank;
        return true;
    }

    /**
     * @returns {Number} the rank index, or -1 for a guild the hero isn't a member of
     */
    getGuildRank({guild_id}) {
        return this.belongsToGuild({guild_id}) ? this.guild_ranks[guild_id] : -1;
    }

    /**
     * @returns {Object} what's saved (as "guild" in the save): {guilds, xp, ranks}
     */
    getSaveData() {
        return {guilds: {...this.guilds}, xp: {...this.guild_xp}, ranks: {...this.guild_ranks}};
    }

    /**
     * @param {Object} data what getSaveData() returned; missing in saves from before guilds were saved (not a member)
     */
    loadSaveData(data = {}) {
        this.guilds = {};
        this.guild_xp = {};
        this.guild_ranks = {};
        Object.keys(data.guilds || {}).forEach(guild_id => {
            this.guilds[guild_id] = true;
            this.guild_xp[guild_id] = data.xp?.[guild_id] || 0;
            this.guild_ranks[guild_id] = data.ranks?.[guild_id] || 0;
        });
    }
}


export {guild_members, GuildMemberComponent};