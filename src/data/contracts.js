"use strict";

import { region_modules } from "./regions/index.js";

/*
    contracts (see src/contracts.js for the state and the logic, docs/gameplay.md items 1 and 12)

    a board offers contracts drawn from the templates that name it:
    - the adventurers' guild board (refresh "weekly"): new offers every Monday, for members only; the hero holds up to
      get_contract_slots() of its contracts at once
    - an artisan's commissions (refresh "commission"): one offer at a time, a new one config.commission_refresh_days after one is
      handed in, or config.commission_refused_days after one is refused or given up; every config.commission_gift_every commissions
      handed in to that artisan, a gift

    a template's kind says how it's done:
    - kill: kill target.enemies (enemy_templates keys), outside of story fights; with target.by_spell, only kills by a spell's last blow count
    - gather: gather target.item by a gathering activity (not loot)
    - craft: craft target.item
    - deliver: hand in target.item at the board, at min_quality or better (only items with a quality have one); handing in takes
      the lowest stacks that are good enough, so the best ones are kept
    - survey: explore in target.region (data/regions.js) for count hours (docs/world.md, W2)

    count: [min, max], drawn when the offer is made
    rank: lowest guild rank (index in the guild's rank_names) that gets the template; the board draws from the hero's rank and the
          two below (commissions have no rank)
    conditions: one condition object (see conditions.js), checked when offers are drawn, e.g. skills for commissions
    per_unit: {money, guild_xp} per unit of count
    value_multiplier: [min, max] (commissions): money is this × the item's value at min_quality × count
    reputation: {region: Number} given when handed in (saved in contract_state.reputation, as reputation isn't saved)
    rewards: other rewards when handed in (see rewards.js)
    client: a text key, shown before the description of the contract (e.g. the town council's work on the guild's board); optional
*/

const contract_kinds = ["kill", "gather", "craft", "deliver", "survey"];

class ContractBoard {
    constructor({id, name, location_id, guild_id = null, npc_id = null, region = null, refresh = "weekly", offer_count = 1, offers_per_rank = 0,
                 conditions = {}, gifts = []}) {
        this.id = id;
        this.name = name; //translation key
        this.location_id = location_id; //where the board is (its offers are shown in the location's choices)
        this.guild_id = guild_id; //guild boards: only members see it, contracts give guild xp and take guild contract slots
        this.npc_id = npc_id; //commissions: the artisan
        this.region = region; //reputation region of commissions
        this.refresh = refresh; //"weekly" or "commission"
        this.offer_count = offer_count;
        this.offers_per_rank = offers_per_rank;
        this.conditions = conditions;
        this.gifts = gifts; //commissions: rewards of the 1st, 2nd... gift; the last one repeats
    }

    /**
     * @param {Number} rank the hero's rank in the board's guild
     * @returns {Number} how many offers the board draws
     */
    getOfferCount(rank = 0) {
        return this.offer_count + Math.max(0, rank) * this.offers_per_rank;
    }
}

class ContractTemplate {
    constructor({id, board, kind, target, count = [1, 1], min_quality = 0, rank = 0, conditions = {}, per_unit = {}, value_multiplier = null,
                 reputation = null, rewards = null, weight = 1, client = null}) {
        this.id = id;
        this.board = board;
        this.kind = kind;
        this.target = target;
        this.count = count;
        this.min_quality = min_quality;
        this.rank = rank;
        this.conditions = conditions;
        this.per_unit = per_unit;
        this.value_multiplier = value_multiplier;
        this.reputation = reputation;
        this.rewards = rewards;
        this.weight = weight;
        this.client = client;
    }

    /**
     * @returns {Boolean} whether the event (details of report_game_event) is about this contract's target
     */
    matchesEvent(event, details = {}) {
        if(event !== this.kind) {
            return false;
        }
        if(this.kind === "kill") {
            return this.target.enemies.includes(details.enemy) && (!this.target.by_spell || !!details.by_spell);
        }
        if(this.kind === "survey") {
            //docs/world.md, W2: hours of exploring in a region (target.region), counted by the minute
            return details.region === this.target.region;
        }
        return details.item_id === this.target.item;
    }
}

const contract_boards = {};
const contract_templates = {};

function add_board(board) {
    contract_boards[board.id] = board;
}

function add_template(data) {
    contract_templates[data.id] = new ContractTemplate(data);
}

(function(){
    add_board(new ContractBoard({
        id: "Adventurers' guild",
        name: "board guild",
        location_id: "Adventurers' guild",
        guild_id: "Adventurer",
        region: "Town",
        refresh: "weekly",
        offer_count: 4,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Adventurer: 0}},
    }));

    add_board(new ContractBoard({
        //magic (docs/magic.md): for members of the Mages' guild, who join with the awakening
        id: "Mages' guild",
        name: "board mages",
        location_id: "Mages guild",
        guild_id: "Mages",
        region: "Town",
        refresh: "weekly",
        offer_count: 3,
        offers_per_rank: 1,
        conditions: {guild_ranks: {Mages: 0}},
    }));

    add_board(new ContractBoard({
        id: "old craftsman",
        name: "board old craftsman",
        location_id: "Village",
        npc_id: "oldCraftsman",
        region: "Village",
        refresh: "commission",
        conditions: {flags: ["is_crafting_unlocked"]},
        gifts: [{items: ["Iron chopping axe"]}, {items: ["Iron pickaxe"]}, {items: ["Iron sickle"]}, {items: ["Iron shovel"]},
                {items: [{item: "Healing powder", count: 5}]}],
    }));

    add_board(new ContractBoard({
        id: "swampland tanner",
        name: "board swampland tanner",
        location_id: "Swampland tribe",
        npc_id: "swamplandTanner",
        region: "Swamp",
        refresh: "commission",
        conditions: {quests_completed: ["In Times of Need"]},
        gifts: [{items: [{item: "Piece of alligator leather", count: 20}]}, {items: [{item: "Piece of snakeskin leather", count: 20}]},
                {items: [{item: "Potent healing potion", count: 5}]}],
    }));

    add_board(new ContractBoard({
        id: "town smith",
        name: "board town smith",
        location_id: "Artisans' quarter",
        npc_id: "townSmith",
        region: "Town",
        refresh: "commission",
        gifts: [{items: ["Steel chopping axe", "Salvager's handbook"]}, {items: ["Steel pickaxe"]}, {items: ["Steel sickle"]}, {items: ["Steel shovel"]},
                {items: [{item: "White iron ingot", count: 20}]}],
    }));

    add_board(new ContractBoard({
        id: "town alchemist",
        name: "board town alchemist",
        location_id: "Artisans' quarter",
        npc_id: "townAlchemist",
        region: "Town",
        refresh: "commission",
        gifts: [{items: [{item: "Potent healing potion", count: 5}]}, {items: ["Everbloom elixir"]}],
    }));
})();

//adventurers' guild: kills, gathering and deliveries, by rank (F 0, E 1, D 2, C 3, B 4, A 5, X 6)
//guild xp per contract grows about 3× per rank, so each rank takes a few more contracts than the last one (exams: 100 × 4^(r-1))
(function(){
    const guild = "Adventurers' guild";
    const guild_contracts = [
        //F
        {id: "guild rats", rank: 0, kind: "kill", target: {enemies: ["Starving wolf rat", "Wolf rat", "Mana-gorged wolf rat", "Elite wolf rat"]}, count: [20, 40], per_unit: {money: 8, guild_xp: 1}},
        {id: "guild wolves", rank: 0, kind: "kill", target: {enemies: ["Starving wolf", "Young wolf", "Wolf"]}, count: [10, 20], per_unit: {money: 25, guild_xp: 2}},
        {id: "guild rough wood", rank: 0, kind: "gather", target: {item: "Rough wood log"}, count: [20, 40], per_unit: {money: 6, guild_xp: 1}},
        {id: "guild poor ore", rank: 0, kind: "gather", target: {item: "Low quality iron ore"}, count: [20, 40], per_unit: {money: 6, guild_xp: 1}},
        {id: "guild rat pelts", rank: 0, kind: "deliver", target: {item: "Rat pelt"}, count: [10, 20], per_unit: {money: 15, guild_xp: 2}},
        {id: "guild wolf pelts", rank: 0, kind: "deliver", target: {item: "Wolf pelt"}, count: [8, 16], per_unit: {money: 30, guild_xp: 3}},
        //the creatures of docs/bestiary.md (B3 to B6), and bounties on the rare ones: they only come out at some times, so a bounty
        //only counts kills made then; it's offered less often (weight) and pays several times a common kill
        //surveys (docs/world.md, W2): hours of exploring in a region, counted while there's something left to find there or a survey to finish
        {id: "guild survey village", rank: 0, kind: "survey", target: {region: "Village"}, count: [2, 4], per_unit: {money: 60, guild_xp: 6}},
        {id: "guild survey slums", rank: 1, kind: "survey", target: {region: "Slums"}, count: [2, 4], per_unit: {money: 120, guild_xp: 15}},
        {id: "guild survey forest road", rank: 1, kind: "survey", target: {region: "Forest road"}, count: [3, 5], per_unit: {money: 120, guild_xp: 15}},
        {id: "guild survey caves", rank: 2, kind: "survey", target: {region: "Caves"}, count: [3, 5], per_unit: {money: 250, guild_xp: 50}},
        {id: "guild survey mountains", rank: 3, kind: "survey", target: {region: "Mountains"}, count: [3, 5], per_unit: {money: 500, guild_xp: 150}},
        {id: "guild survey motherwood", rank: 4, kind: "survey", target: {region: "Motherwood"}, count: [3, 5], per_unit: {money: 1500, guild_xp: 500}},
        {id: "guild vermin", rank: 0, kind: "kill", target: {enemies: ["Cave bat", "Giant centipede", "Carrion crow", "Stray dog"]}, count: [15, 30], per_unit: {money: 10, guild_xp: 1}},
        //E
        {id: "guild boars", rank: 1, kind: "kill", target: {enemies: ["Boar", "Boar matriarch"]}, count: [8, 16], per_unit: {money: 80, guild_xp: 8}},
        {id: "guild thugs", rank: 1, kind: "kill", target: {enemies: ["Slums thug"]}, count: [8, 16], per_unit: {money: 60, guild_xp: 8}},
        {id: "guild iron ore", rank: 1, kind: "gather", target: {item: "Iron ore"}, count: [30, 50], per_unit: {money: 10, guild_xp: 2}},
        {id: "guild golmoon", rank: 1, kind: "gather", target: {item: "Golmoon leaf"}, count: [15, 30], per_unit: {money: 15, guild_xp: 4}},
        {id: "guild boar hides", rank: 1, kind: "deliver", target: {item: "Boar hide"}, count: [8, 16], per_unit: {money: 45, guild_xp: 8}},
        {id: "guild weak powder", rank: 1, kind: "craft", target: {item: "Weak healing powder"}, count: [5, 10], per_unit: {money: 50, guild_xp: 12}},
        {id: "guild bandits", rank: 1, kind: "kill", target: {enemies: ["Highway bandit", "Bandit archer", "Bandit chief"]}, count: [10, 20], per_unit: {money: 60, guild_xp: 6}},
        {id: "guild sewers", rank: 1, kind: "kill", target: {enemies: ["Giant leech", "Rat king"]}, count: [10, 20], per_unit: {money: 50, guild_xp: 6}},
        {id: "guild ledge", rank: 1, kind: "kill", target: {enemies: ["Mountain lynx", "Cliff eagle"]}, count: [10, 20], per_unit: {money: 60, guild_xp: 6}},
        {id: "guild bounty barghest", rank: 1, kind: "kill", target: {enemies: ["Barghest"]}, count: [1, 2], per_unit: {money: 500, guild_xp: 50}, weight: 0.3},
        //D
        {id: "guild goats", rank: 2, kind: "kill", target: {enemies: ["Angry mountain goat"]}, count: [8, 15], per_unit: {money: 150, guild_xp: 25}},
        {id: "guild dragonflies", rank: 2, kind: "kill", target: {enemies: ["Huge dragonfly", "Dragonfly queen"]}, count: [8, 15], per_unit: {money: 150, guild_xp: 25}},
        {id: "guild squirrels", rank: 2, kind: "kill", target: {enemies: ["Grizzly squirrel"]}, count: [8, 15], per_unit: {money: 170, guild_xp: 25}},
        {id: "guild ash wood", rank: 2, kind: "gather", target: {item: "Ash wood log"}, count: [20, 40], per_unit: {money: 20, guild_xp: 10}},
        {id: "guild hickory", rank: 2, kind: "gather", target: {item: "Hickory wood log"}, count: [15, 30], per_unit: {money: 30, guild_xp: 13}},
        {id: "guild goat hides", rank: 2, kind: "deliver", target: {item: "Mountain goat hide"}, count: [8, 15], per_unit: {money: 70, guild_xp: 25}},
        {id: "guild stags", rank: 2, kind: "kill", target: {enemies: ["Stag", "Gang enforcer"]}, count: [8, 15], per_unit: {money: 160, guild_xp: 25}},
        {id: "guild bounty wolpertinger", rank: 2, kind: "kill", target: {enemies: ["Wolpertinger"]}, count: [1, 1], per_unit: {money: 1200, guild_xp: 150}, weight: 0.3},
        {id: "guild bounty unicorn", rank: 2, kind: "kill", target: {enemies: ["Unicorn"]}, count: [1, 1], per_unit: {money: 1500, guild_xp: 150}, weight: 0.3},
        //C
        {id: "guild direwolves", rank: 3, kind: "kill", target: {enemies: ["Direwolf", "Direwolf hunter"]}, count: [8, 15], per_unit: {money: 300, guild_xp: 80}},
        {id: "guild river crabs", rank: 3, kind: "kill", target: {enemies: ["River crab"]}, count: [10, 20], per_unit: {money: 200, guild_xp: 60}},
        {id: "guild almiraj", rank: 3, kind: "kill", target: {enemies: ["Almiraj"]}, count: [8, 15], per_unit: {money: 250, guild_xp: 80}},
        {id: "guild silver ore", rank: 3, kind: "gather", target: {item: "Silver ore"}, count: [15, 30], per_unit: {money: 60, guild_xp: 40}},
        {id: "guild direwolf hides", rank: 3, kind: "deliver", target: {item: "Direwolf hide"}, count: [8, 15], per_unit: {money: 120, guild_xp: 80}},
        {id: "guild crab chitin", rank: 3, kind: "deliver", target: {item: "Crab chitin"}, count: [10, 20], per_unit: {money: 100, guild_xp: 60}},
        {id: "guild pikes", rank: 3, kind: "kill", target: {enemies: ["Giant pike"]}, count: [10, 20], per_unit: {money: 220, guild_xp: 60}},
        {id: "guild meadow", rank: 3, kind: "kill", target: {enemies: ["Yale", "Snow leopard"]}, count: [8, 15], per_unit: {money: 280, guild_xp: 80}},
        {id: "guild bonnacons", rank: 3, kind: "kill", target: {enemies: ["Bonnacon", "Leucrota"]}, count: [8, 15], per_unit: {money: 300, guild_xp: 80}},
        {id: "guild bounty kelpie", rank: 3, kind: "kill", target: {enemies: ["Kelpie"]}, count: [1, 2], per_unit: {money: 2500, guild_xp: 500}, weight: 0.3},
        //B
        {id: "guild forest bears", rank: 4, kind: "kill", target: {enemies: ["Forest bear"]}, count: [6, 12], per_unit: {money: 900, guild_xp: 300}},
        {id: "guild stone crabs", rank: 4, kind: "kill", target: {enemies: ["Stone crab"]}, count: [6, 12], per_unit: {money: 700, guild_xp: 300}},
        {id: "guild bandersnatches", rank: 4, kind: "kill", target: {enemies: ["Bandersnatch"]}, count: [6, 12], per_unit: {money: 1000, guild_xp: 300}},
        {id: "guild frogs", rank: 4, kind: "kill", target: {enemies: ["Frog"]}, count: [6, 12], per_unit: {money: 1100, guild_xp: 300}},
        {id: "guild ironwood", rank: 4, kind: "gather", target: {item: "Ironwood log"}, count: [15, 30], per_unit: {money: 150, guild_xp: 120}},
        {id: "guild bear hides", rank: 4, kind: "deliver", target: {item: "Bear hide"}, count: [8, 15], per_unit: {money: 200, guild_xp: 240}},
        {id: "guild bandersnatch hides", rank: 4, kind: "deliver", target: {item: "Bandersnatch hide"}, count: [8, 15], per_unit: {money: 250, guild_xp: 240}},
        {id: "guild trolls", rank: 4, kind: "kill", target: {enemies: ["Mountain troll", "Wyvern"]}, count: [6, 12], per_unit: {money: 1000, guild_xp: 300}},
        {id: "guild depths", rank: 4, kind: "kill", target: {enemies: ["Eyeless crawler", "Whispering mass"]}, count: [6, 12], per_unit: {money: 900, guild_xp: 300}},
        {id: "guild wolverines", rank: 4, kind: "kill", target: {enemies: ["Wolverine", "Amphisbaena"]}, count: [6, 12], per_unit: {money: 900, guild_xp: 300}},
        {id: "guild bounty lake serpent", rank: 4, kind: "kill", target: {enemies: ["Lake serpent"]}, count: [1, 2], per_unit: {money: 6000, guild_xp: 1500}, weight: 0.3},
        //A
        {id: "guild alligators", rank: 5, kind: "kill", target: {enemies: ["Alligator"]}, count: [6, 12], per_unit: {money: 2500, guild_xp: 1000}},
        {id: "guild grizzlies", rank: 5, kind: "kill", target: {enemies: ["Grizzly bear"]}, count: [6, 12], per_unit: {money: 2000, guild_xp: 1000}},
        {id: "guild owlbears", rank: 5, kind: "kill", target: {enemies: ["Owlbear", "Basilisk"]}, count: [5, 10], per_unit: {money: 3000, guild_xp: 1200}},
        {id: "guild scarabs", rank: 5, kind: "kill", target: {enemies: ["Starmetal scarab"]}, count: [6, 12], per_unit: {money: 2500, guild_xp: 1000}},
        {id: "guild meteoric ore", rank: 5, kind: "gather", target: {item: "Meteoric iron ore"}, count: [15, 30], per_unit: {money: 500, guild_xp: 400}},
        {id: "guild alligator skins", rank: 5, kind: "deliver", target: {item: "Alligator skin"}, count: [10, 20], per_unit: {money: 300, guild_xp: 600}},
        {id: "guild gryphon feathers", rank: 5, kind: "deliver", target: {item: "Gryphon feather"}, count: [6, 12], per_unit: {money: 500, guild_xp: 1000}},
        {id: "guild eyrie", rank: 5, kind: "kill", target: {enemies: ["Manticore", "Gryphon"]}, count: [5, 10], per_unit: {money: 3000, guild_xp: 1200}},
        {id: "guild sunken grove", rank: 5, kind: "kill", target: {enemies: ["Cockatrice", "Lindworm"]}, count: [5, 10], per_unit: {money: 3000, guild_xp: 1200}},
        {id: "guild bounty star wisp", rank: 5, kind: "kill", target: {enemies: ["Star wisp"]}, count: [2, 3], per_unit: {money: 9000, guild_xp: 3000}, weight: 0.3},
        //X
        {id: "guild catoblepas", rank: 6, kind: "kill", target: {enemies: ["Catoblepas"]}, count: [5, 10], per_unit: {money: 6000, guild_xp: 3000}},
        {id: "guild bone gnawers", rank: 6, kind: "kill", target: {enemies: ["Bone gnawer"]}, count: [5, 10], per_unit: {money: 6000, guild_xp: 3000}},
        {id: "guild nightmares", rank: 6, kind: "kill", target: {enemies: ["Nightmane", "Aeon weaver"]}, count: [4, 8], per_unit: {money: 8000, guild_xp: 4000}},
        {id: "guild aeonite", rank: 6, kind: "gather", target: {item: "Aeonite ore"}, count: [10, 20], per_unit: {money: 1500, guild_xp: 1500}},
        {id: "guild ancient bones", rank: 6, kind: "gather", target: {item: "Ancient bone"}, count: [10, 20], per_unit: {money: 1500, guild_xp: 1500}},
        {id: "guild nightmane pelts", rank: 6, kind: "deliver", target: {item: "Nightmane pelt"}, count: [6, 12], per_unit: {money: 1500, guild_xp: 2500}},
        {id: "guild harts", rank: 6, kind: "kill", target: {enemies: ["Hart of ages", "Timeworn sentinel"]}, count: [4, 8], per_unit: {money: 7000, guild_xp: 3500}},
        {id: "guild crater heart", rank: 6, kind: "kill", target: {enemies: ["Star-eater worm", "Ember phoenix"]}, count: [4, 8], per_unit: {money: 9000, guild_xp: 4500}},
        {id: "guild hydra", rank: 6, kind: "kill", target: {enemies: ["Hydra"]}, count: [3, 6], per_unit: {money: 10000, guild_xp: 5000}},
        {id: "guild elder wyrm", rank: 6, kind: "kill", target: {enemies: ["Elder wyrm"]}, count: [2, 4], per_unit: {money: 12000, guild_xp: 6000}},
        {id: "guild bounty restless dead", rank: 6, kind: "kill", target: {enemies: ["Miasma wraith", "Boneyard revenant"]}, count: [2, 3], per_unit: {money: 25000, guild_xp: 8000}, weight: 0.3},
    ];
    const reputation_by_rank = [2, 2, 3, 5, 5, 8, 8];
    guild_contracts.forEach(data => add_template({...data, board: guild, reputation: {Town: reputation_by_rank[data.rank]}}));

    //docs/gameplay.md, 2 (Done, R1): the town council's work, posted on the guild's board for a hero the town respects (Town 300, ranks E
    //and D) or honours (Town 600, the best-paid, ranks C to A): about 1.5 × the money of the guild's own, and twice its reputation
    const council_contracts = [
        {id: "council sewers", rank: 1, kind: "kill", target: {enemies: ["Giant leech", "Rat king"]}, count: [10, 20], per_unit: {money: 75, guild_xp: 7}},
        {id: "council thugs", rank: 1, kind: "kill", target: {enemies: ["Slums thug"]}, count: [8, 16], per_unit: {money: 90, guild_xp: 9}},
        {id: "council bandits", rank: 1, kind: "kill", target: {enemies: ["Highway bandit", "Bandit archer", "Bandit chief"]}, count: [10, 20], per_unit: {money: 90, guild_xp: 7}},
        {id: "council iron ingots", rank: 1, kind: "deliver", target: {item: "Iron ingot"}, count: [15, 30], per_unit: {money: 35, guild_xp: 4}},
        {id: "council stags", rank: 2, kind: "kill", target: {enemies: ["Stag", "Gang enforcer"]}, count: [8, 15], per_unit: {money: 240, guild_xp: 30}},
        {id: "council steel ingots", rank: 2, kind: "deliver", target: {item: "Steel ingot"}, count: [10, 20], per_unit: {money: 70, guild_xp: 12}},
        {id: "council direwolves", rank: 3, kind: "kill", target: {enemies: ["Direwolf", "Direwolf hunter"]}, count: [8, 15], per_unit: {money: 450, guild_xp: 90}},
        {id: "council trolls", rank: 4, kind: "kill", target: {enemies: ["Mountain troll", "Wyvern"]}, count: [6, 12], per_unit: {money: 1500, guild_xp: 330}},
        {id: "council potent potions", rank: 4, kind: "deliver", target: {item: "Potent healing potion"}, count: [5, 10], per_unit: {money: 500, guild_xp: 250}},
        {id: "council eyrie", rank: 5, kind: "kill", target: {enemies: ["Manticore", "Gryphon"]}, count: [5, 10], per_unit: {money: 4500, guild_xp: 1300}},
    ];
    council_contracts.forEach(data => add_template({...data, board: guild, client: "contract client town council",
                                                    conditions: {reputation: {Town: data.rank <= 2 ? 300 : 600}},
                                                    reputation: {Town: 2 * reputation_by_rank[data.rank]}}));
})();

//mages' guild: magical creatures killed by spells, magic reagents and amethysts (the gem of the late school, Chronomancy), by rank
//(Novice 0, Apprentice 1, Journeyman 2, Adept 3, Magus 4, Archmagus 5); same guild xp scale as the adventurers' (exams: 100 × 4^(r-1))
(function(){
    const guild = "Mages' guild";
    const mages_contracts = [
        //Novice: the cave's wolf rats, which feed on natural magical energy
        {id: "mages rats", rank: 0, kind: "kill", target: {enemies: ["Starving wolf rat", "Wolf rat", "Mana-gorged wolf rat", "Elite wolf rat"], by_spell: true}, count: [15, 30], per_unit: {money: 10, guild_xp: 1}},
        {id: "mages golmoon", rank: 0, kind: "gather", target: {item: "Golmoon leaf"}, count: [15, 30], per_unit: {money: 12, guild_xp: 1}},
        {id: "mages cracked amethysts", rank: 0, kind: "deliver", target: {item: "Cracked amethyst"}, count: [2, 4], per_unit: {money: 60, guild_xp: 6}},
        //Apprentice
        {id: "mages elite rats", rank: 1, kind: "kill", target: {enemies: ["Elite wolf rat"], by_spell: true}, count: [20, 40], per_unit: {money: 20, guild_xp: 3}},
        {id: "mages moonpetal", rank: 1, kind: "gather", target: {item: "Moonpetal"}, count: [3, 6], per_unit: {money: 100, guild_xp: 15}},
        {id: "mages cloudy amethysts", rank: 1, kind: "deliver", target: {item: "Cloudy amethyst"}, count: [2, 4], per_unit: {money: 200, guild_xp: 20}},
        //Journeyman
        {id: "mages dragonflies", rank: 2, kind: "kill", target: {enemies: ["Huge dragonfly", "Dragonfly queen"], by_spell: true}, count: [10, 20], per_unit: {money: 150, guild_xp: 25}},
        {id: "mages silver", rank: 2, kind: "deliver", target: {item: "Silver ingot"}, count: [5, 10], per_unit: {money: 150, guild_xp: 20}},
        {id: "mages clear amethysts", rank: 2, kind: "deliver", target: {item: "Clear amethyst"}, count: [2, 4], per_unit: {money: 600, guild_xp: 60}},
        //Adept
        {id: "mages almiraj", rank: 3, kind: "kill", target: {enemies: ["Almiraj"], by_spell: true}, count: [8, 15], per_unit: {money: 250, guild_xp: 80}},
        {id: "mages adept moonpetal", rank: 3, kind: "gather", target: {item: "Moonpetal"}, count: [10, 20], per_unit: {money: 150, guild_xp: 50}},
        {id: "mages polished amethysts", rank: 3, kind: "deliver", target: {item: "Polished amethyst"}, count: [1, 3], per_unit: {money: 2000, guild_xp: 200}},
        //Magus: the writhing tunnel's wall rats, and the swamp's frogs
        {id: "mages wall rats", rank: 4, kind: "kill", target: {enemies: ["Wall rat"], by_spell: true}, count: [12, 24], per_unit: {money: 700, guild_xp: 250}},
        {id: "mages frogs", rank: 4, kind: "kill", target: {enemies: ["Frog"], by_spell: true}, count: [6, 12], per_unit: {money: 1100, guild_xp: 300}},
        {id: "mages brilliant amethysts", rank: 4, kind: "deliver", target: {item: "Brilliant amethyst"}, count: [1, 2], per_unit: {money: 6000, guild_xp: 800}},
        //Archmagus
        {id: "mages basilisks", rank: 5, kind: "kill", target: {enemies: ["Basilisk", "Catoblepas"], by_spell: true}, count: [4, 8], per_unit: {money: 6000, guild_xp: 3000}},
        {id: "mages weavers", rank: 5, kind: "kill", target: {enemies: ["Aeon weaver", "Nightmane"], by_spell: true}, count: [3, 6], per_unit: {money: 8000, guild_xp: 4000}},
        {id: "mages radiant amethysts", rank: 5, kind: "deliver", target: {item: "Radiant amethyst"}, count: [1, 2], per_unit: {money: 20000, guild_xp: 2500}},
    ];
    const reputation_by_rank = [2, 2, 3, 5, 5, 8];
    mages_contracts.forEach(data => add_template({...data, board: guild, reputation: {Town: reputation_by_rank[data.rank]}}));
})();

//artisans' commissions: one item (or a few) at a quality, paid 1.5 to 2 × its value at that quality; skills make sure it can be made
(function(){
    const commission = (board, region, list) => list.forEach(data => add_template({value_multiplier: [1.5, 2], reputation: {[region]: 3}, ...data, board, kind: "deliver"}));

    commission("old craftsman", "Village", [
        {id: "craftsman cheap vest", target: {item: "Cheap leather vest"}, min_quality: 100, conditions: {skills: {Crafting: 3}}},
        {id: "craftsman iron blade", target: {item: "Iron short blade"}, min_quality: 80, conditions: {skills: {Forging: 5}}},
        {id: "craftsman leather vest", target: {item: "Leather vest"}, min_quality: 100, conditions: {skills: {Crafting: 8}}},
        {id: "craftsman chainmail", target: {item: "Iron chainmail vest"}, min_quality: 100, conditions: {skills: {Forging: 10}}},
        {id: "craftsman wool shirt", target: {item: "Wool shirt"}, min_quality: 120, conditions: {skills: {Crafting: 12}}},
    ]);
    commission("swampland tanner", "Swamp", [
        {id: "tanner goat vest", target: {item: "Goat leather vest"}, min_quality: 100, conditions: {skills: {Crafting: 12}}},
        {id: "tanner boar armor", target: {item: "Boar leather chestplate armor"}, min_quality: 100, conditions: {skills: {Crafting: 15}}},
        {id: "tanner alligator leather", target: {item: "Piece of alligator leather"}, count: [5, 10], conditions: {skills: {Butchering: 15}}},
        {id: "tanner batrachian vest", target: {item: "Batrachian vest"}, min_quality: 100, conditions: {skills: {Crafting: 20}}},
    ]);
    commission("town smith", "Town", [
        {id: "smith steel blade", target: {item: "Steel short blade"}, min_quality: 100, conditions: {skills: {Forging: 15}}},
        {id: "smith steel plate", target: {item: "Steel plate vest"}, min_quality: 100, conditions: {skills: {Forging: 20}}},
        {id: "smith white iron plate", target: {item: "White iron plate vest"}, min_quality: 120, conditions: {skills: {Forging: 30}}},
    ]);
    commission("town alchemist", "Town", [
        {id: "alchemist powders", target: {item: "Healing powder"}, count: [5, 10], conditions: {skills: {Alchemy: 5}}},
        {id: "alchemist potions", target: {item: "Healing potion"}, count: [5, 10], conditions: {skills: {Alchemy: 10}}},
        {id: "alchemist potent potions", target: {item: "Potent healing potion"}, count: [3, 6], conditions: {skills: {Alchemy: 20}}},
    ]);
})();

//the boards and contracts of the regions added from W5 on (data/regions/index.js)
region_modules.forEach(module => module.contracts?.({add_board, add_template, ContractBoard}));

export { contract_boards, contract_templates, contract_kinds, ContractBoard, ContractTemplate };
