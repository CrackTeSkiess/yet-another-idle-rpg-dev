"use strict";

import { config } from "../config.js";
import { region_modules, run_region_hooks } from "./regions/index.js";

/*
    halls where the hero hires workers who gather for them (docs/workers.md, src/workers.js)

    a hall is a person (npc, an id of NPCRegistry) at a place (location); the place shows a "Hire workers" menu while the hall's
    conditions hold
    id: key of worker_halls
    npc: the person who keeps the hall (the menu names them)
    location: where the hall is
    region: the region whose natives its workers become (data/regions.js; H4: natives work faster there and ignore its hazards)
    grades: {from, to}, grades of config.worker_grades (like the monster classes) its candidates can have
    guild: a guild id (data/guilds.js): the hall's highest grade is the hero's rank in it (rank C: hands of grade C and below; X: S)
    skills: the gathering skills (data/skills.js) its candidates have
    count: candidates a week (config.worker_hall_candidates)
    conditions: when the hall can be used (conditions.js)
    grade_conditions: {grade: conditions}, what a grade above `from` needs (H4: a region's reputation tier)
    names: [first names], family_names: the names its candidates are drawn from (default: worker_names of its region)

    region modules add theirs with the hook worker_halls({worker_halls, WorkerHall, config}) (H4)
*/
class WorkerHall {
    constructor({id, npc, location, region, grades = {from: "F", to: "F"}, guild = null, skills = [], count = config.worker_hall_candidates,
                 conditions = {}, grade_conditions = {}, names = null, family_names = null, natives = false, reputation_region = null}) {
        this.id = id;
        this.npc = npc;
        this.location = location;
        this.region = region;
        this.grades = grades;
        this.guild = guild;
        this.skills = skills;
        this.count = count;
        this.conditions = conditions;
        this.grade_conditions = grade_conditions;
        this.names = names;
        this.family_names = family_names;
        //H4: the hall's people are natives of its region: they work faster there and pay no heed to its hazards
        this.natives = natives;
        //H4: the reputation region (character.reputation) whose tiers the hall heeds: its highest grade waits for
        //config.worker_reputation_grade_tier unless grade_conditions says otherwise, and at config.worker_reputation_share_tier
        //its people ask a smaller share
        this.reputation_region = reputation_region;
        if(reputation_region && grades.from !== grades.to && !this.grade_conditions[grades.to]) {
            this.grade_conditions = {...this.grade_conditions, [grades.to]: {reputation: {[reputation_region]: config.worker_reputation_grade_tier}}};
        }
    }
}

const worker_halls = {};

//the names candidates are drawn from: a first name and a family name, by the region of their hall
const worker_names = {
    default: {
        names: ["Ansel", "Bettany", "Corrin", "Dalla", "Edmer", "Fenna", "Garrow", "Hesper", "Ivo", "Jolene", "Kester", "Lark", "Morrow",
                "Nessa", "Orrin", "Pim"],
        family_names: ["Ashby", "Burrow", "Coldwell", "Dunn", "Elder", "Furrow", "Greaves", "Holt"],
    },
    Village: {
        names: ["Hedda", "Tomas", "Brannick", "Wenna", "Olle", "Merrit", "Jory", "Ysolde", "Pell", "Rusa", "Dorrin", "Kett", "Elsbet",
                "Garran", "Fenn", "Maddock"],
        family_names: ["Millward", "Thatch", "Brook", "Ashdown", "Fernley", "Cobb", "Hale", "Rook"],
    },
    Town: {
        names: ["Corwin", "Lisbet", "Marten", "Odile", "Pieran", "Saskia", "Tobin", "Verena", "Aldric", "Harriet", "Iwan", "Jessamy",
                "Lorcan", "Nell", "Quenby", "Roswitha"],
        family_names: ["Quill", "Barrow", "Candler", "Dunmore", "Sallow", "Tanner", "Weld", "Hartwell"],
    },
};

//the gathering skills workers can have (the base skill of the activities they can be sent to)
const worker_skills = ["Mining", "Woodcutting", "Herbalism", "Fishing", "Digging", "Farming", "Animal handling"];

//the village reeve: hands for the fields, the woods and the cave, once the hero can gather
worker_halls["Village reeve"] = new WorkerHall({
    id: "Village reeve",
    npc: "villageReeve",
    location: "Village",
    region: "Village",
    grades: {from: "F", to: "E"},
    skills: ["Woodcutting", "Mining", "Herbalism", "Fishing", "Digging", "Farming", "Animal handling"],
    conditions: {flags: ["is_gathering_unlocked"]},
});

//the Adventurers' guild's hands: members who take gathering work, up to the hero's own rank
worker_halls["Guild hands"] = new WorkerHall({
    id: "Guild hands",
    npc: "guildReceptionist",
    location: "Adventurers' guild",
    region: "Town",
    grades: {from: "F", to: "S"},
    guild: "Adventurer",
    skills: ["Mining", "Woodcutting", "Herbalism", "Fishing", "Digging"],
    conditions: {flags: ["is_gathering_unlocked"], guild_ranks: {Adventurer: 0}},
});

/*
    traits (H2, docs/workers.md): one per worker, or none (config.worker_trait_chance), drawn with the candidate; shown from Stewardship
    config.stewardship_trait_level; texts "workers trait <id>" and "workers trait <id> desc"
    - time_multiplier: × their time per attempt
    - rare_chance_multiplier: × the chance of the resources whose chance at the top of the range is at most rare_chance_limit
    - ignores_weather: not slowed by rain or sandstorms
    - shift: {from, to}, their hours instead of config.worker_shift
    - xp_multiplier: × the xp they gain
    - share_reduction: taken off the share they're paid (coin terms) or keep (share terms)
    - home_region_only: they won't be sent out of their home region
    - unpaid_days: they leave after that many days unpaid instead of config.worker_unpaid_days
*/
const worker_trait_effects = ["time_multiplier", "rare_chance_multiplier", "rare_chance_limit", "ignores_weather", "shift", "xp_multiplier",
                              "share_reduction", "home_region_only", "unpaid_days"];
const worker_traits = {
    strong_back: {time_multiplier: 0.85},
    keen_eyed: {rare_chance_multiplier: 1.5, rare_chance_limit: 0.1},
    steady: {ignores_weather: true},
    night_owl: {shift: {from: 18, to: 6}},
    quick_learner: {xp_multiplier: 1.5},
    thrifty: {share_reduction: 0.1},
    homesick: {share_reduction: 0.15, home_region_only: true},
    restless: {unpaid_days: 1, xp_multiplier: 1.25},
};

//the halls of the regions (H4)
run_region_hooks({hook: "worker_halls", registry: worker_halls, parts: {worker_halls, WorkerHall, worker_names, config}, modules: region_modules});

Object.keys(worker_halls).forEach(id => {
    worker_halls[id].id = id;
});

export { WorkerHall, worker_halls, worker_names, worker_skills, worker_traits, worker_trait_effects };
