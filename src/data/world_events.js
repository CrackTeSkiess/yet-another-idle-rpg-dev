"use strict";

import { run_region_hooks } from "./regions/index.js";

/*
    world events: things that happen at a fixed date, in every loop, because each loop replays the same days (see regression.js);
    that's what the hero can know in advance: the first time, they come upon an event by chance, and in later loops they can wait for it

    start: in-game date ({year, month, day, hour, minute}); duration: in minutes; location_id: where it happens
    noticed_from: where the hero has to be, awake, to notice it while it lasts: "anywhere", "outside" (not under a roof) or "location";
                  noticing it gives its memory (see data/memories.js), so the chronicle shows it in later loops
    witnessing it, i.e. being awake at its location while it lasts, gives witness_rewards (once per loop, like noticing)
    conditions: whether it happens in this loop at all (e.g. so that the hero can prevent it), checked while it lasts

    content can depend on an event with the world_events condition (active, inactive, witnessed, not_witnessed, outcomes; see conditions.js),
    e.g. a trader that is only there while it lasts; main.js keeps which events were noticed and witnessed in this loop
    name, description, notice_text and witness_text are translation keys

    changing fate: an event can end in different ways, depending on what the hero did in this loop
    outcomes: [{id, name, text, conditions, rewards}], the first one whose conditions are met is the outcome, decided when the event ends
              (wherever the hero is, asleep or not; once per loop); its rewards are processed then (they are the world's consequences,
              e.g. flags), and the hero, if they noticed the event, reads its text and learns it (the chronicle shows it in later loops)
              the last one usually has no conditions: it's what happens if the hero does nothing
    follows: {event, outcome}, for a consequence of another event: it only happens in loops where that event ended with that outcome
             (outcome can be an array of outcome ids)
    name and text of an outcome are translation keys
*/

/**
 * @param {Object} date {year, month, day, hour, minute}, like Game_Time (30 days a month, 12 months a year)
 * @returns {Number} minutes since the start of the calendar, to compare dates
 */
function get_world_minutes({year, month, day, hour = 0, minute = 0}) {
    return ((((year * 12 + (month - 1)) * 30 + (day - 1)) * 24 + hour) * 60) + minute;
}

/**
 * @param {Number} minutes minutes since the start of the calendar
 * @returns {Object} the date {year, month, day, hour, minute}
 */
function get_world_date(minutes) {
    const minute = minutes % 60;
    let rest = Math.floor(minutes / 60);
    const hour = rest % 24;
    rest = Math.floor(rest / 24);
    const day = rest % 30 + 1;
    rest = Math.floor(rest / 30);
    const month = rest % 12 + 1;
    const year = Math.floor(rest / 12);
    return {year, month, day, hour, minute};
}

/**
 * @param {Object} date {year, month, day, hour, minute}
 * @returns {String} e.g. "03/04/999 22:00", like the game's clock without the season and the day of the week
 */
function format_world_date({year, month, day, hour = 0, minute = 0}) {
    const pad = (number) => String(number).padStart(2, "0");
    return `${pad(day)}/${pad(month)}/${year} ${pad(hour)}:${pad(minute)}`;
}

const world_event_notice_places = ["anywhere", "outside", "location"];

class WorldEventOutcome {
    constructor({id, name, text, conditions = {}, rewards = {}}) {
        this.id = id;
        this.name = name;
        this.text = text;
        this.conditions = conditions;
        this.rewards = rewards;
    }
}

class WorldEvent {
    constructor({id, name, description, notice_text, witness_text, start, duration, location_id, memory,
                 noticed_from = "anywhere", witness_rewards = {}, conditions = {}, outcomes = [], follows = null}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.notice_text = notice_text;
        this.witness_text = witness_text;
        this.start = start;
        this.duration = duration;
        this.location_id = location_id;
        this.memory = memory;
        this.noticed_from = noticed_from;
        this.witness_rewards = witness_rewards;
        this.conditions = conditions;
        this.outcomes = outcomes.map(outcome => new WorldEventOutcome(outcome));
        this.follows = follows;
    }

    /**
     * @param {String} outcome_id 
     * @returns {WorldEventOutcome|undefined}
     */
    getOutcome(outcome_id) {
        return this.outcomes.find(outcome => outcome.id === outcome_id);
    }

    /**
     * @param {Object} outcomes event_id: outcome_id, of the events that ended in this loop
     * @returns {Boolean} false if it follows an event that ended with another outcome in this loop
     */
    canFollow(outcomes) {
        if(!this.follows || !outcomes[this.follows.event]) {
            return true;
        }
        return [this.follows.outcome].flat().includes(outcomes[this.follows.event]);
    }

    /**
     * @param {Object} outcomes event_id: outcome_id, of the events that ended in this loop
     * @returns {Boolean} true only if it follows an event that ended with the right outcome in this loop (or follows none)
     */
    doesFollow(outcomes) {
        return !this.follows || [this.follows.outcome].flat().includes(outcomes[this.follows.event]);
    }

    getStartMinutes() {
        return get_world_minutes(this.start);
    }

    getEndMinutes() {
        return this.getStartMinutes() + this.duration;
    }

    getEndDate() {
        return get_world_date(this.getEndMinutes());
    }

    /**
     * @param {Number} now world minutes (get_world_minutes(current_game_time))
     * @returns {Boolean} whether now is within its time, regardless of its conditions
     */
    isInTime(now) {
        return now >= this.getStartMinutes() && now < this.getEndMinutes();
    }
}

const world_events = {};

world_events["Falling star"] = new WorldEvent({
    name: "world event falling star name",
    description: "world event falling star desc",
    notice_text: "world event falling star notice",
    witness_text: "world event falling star witness",
    start: {year: 999, month: 4, day: 3, hour: 22, minute: 0},
    duration: 120,
    location_id: "Village",
    memory: "Falling star",
    noticed_from: "outside",
    witness_rewards: {items: ["Star shard"]},
});

world_events["Merchant caravan"] = new WorldEvent({
    //the caravan trader in the Village (data/traders.js) is only there while it lasts
    name: "world event merchant caravan name",
    description: "world event merchant caravan desc",
    notice_text: "world event merchant caravan notice",
    witness_text: "world event merchant caravan witness",
    start: {year: 999, month: 4, day: 6, hour: 10, minute: 0},
    duration: 600,
    location_id: "Village",
    memory: "Merchant caravan",
    noticed_from: "location",
});

world_events["Wolf raid"] = new WorldEvent({
    //wolves come down from the forest at night; clearing the "Village outskirts" while it lasts (data/locations.js) repels them
    name: "world event wolf raid name",
    description: "world event wolf raid desc",
    notice_text: "world event wolf raid notice",
    witness_text: "world event wolf raid witness",
    start: {year: 999, month: 4, day: 8, hour: 20, minute: 0},
    duration: 360,
    location_id: "Village",
    memory: "Wolf raid",
    noticed_from: "location",
    outcomes: [
        {
            id: "repelled",
            name: "world event wolf raid outcome repelled",
            text: "world event wolf raid outcome repelled text",
            conditions: {flags: ["is_wolf_raid_repelled"]},
            rewards: {reputation: {Village: 50}},
        },
        {
            id: "ravaged",
            name: "world event wolf raid outcome ravaged",
            text: "world event wolf raid outcome ravaged text",
        },
    ],
});

world_events["Ravaged village"] = new WorldEvent({
    //the village market (data/traders.js) is closed while it lasts
    name: "world event ravaged village name",
    description: "world event ravaged village desc",
    notice_text: "world event ravaged village notice",
    witness_text: "world event ravaged village witness",
    start: {year: 999, month: 4, day: 9, hour: 6, minute: 0},
    duration: 4320,
    location_id: "Village",
    memory: "Ravaged village",
    noticed_from: "location",
    follows: {event: "Wolf raid", outcome: "ravaged"},
    witness_rewards: {memories: ["Wolf raid"]}, //the villagers tell the hero when the wolves came
});

world_events["Village feast"] = new WorldEvent({
    name: "world event village feast name",
    description: "world event village feast desc",
    notice_text: "world event village feast notice",
    witness_text: "world event village feast witness",
    start: {year: 999, month: 4, day: 9, hour: 18, minute: 0},
    duration: 300,
    location_id: "Village",
    memory: "Village feast",
    noticed_from: "location",
    follows: {event: "Wolf raid", outcome: "repelled"},
    witness_rewards: {items: [{item: "Roasted rat meat", count: 3}], xp: 50},
});

world_events["Fever in the slums"] = new WorldEvent({
    //bringing remedies to the old woman of the slums while it lasts (data/dialogues.js) contains it
    name: "world event slums fever name",
    description: "world event slums fever desc",
    notice_text: "world event slums fever notice",
    witness_text: "world event slums fever witness",
    start: {year: 999, month: 4, day: 12, hour: 8, minute: 0},
    duration: 4320,
    location_id: "Slums",
    memory: "Fever in the slums",
    noticed_from: "location",
    outcomes: [
        {
            id: "contained",
            name: "world event slums fever outcome contained",
            text: "world event slums fever outcome contained text",
            conditions: {flags: ["is_slums_fever_contained"]},
            rewards: {reputation: {Slums: 50}},
        },
        {
            id: "spread",
            name: "world event slums fever outcome spread",
            text: "world event slums fever outcome spread text",
        },
    ],
});

world_events["Grateful slums"] = new WorldEvent({
    //the old woman of the slums sells remedies at cost while it lasts (data/traders.js)
    name: "world event grateful slums name",
    description: "world event grateful slums desc",
    notice_text: "world event grateful slums notice",
    witness_text: "world event grateful slums witness",
    start: {year: 999, month: 4, day: 15, hour: 8, minute: 0},
    duration: 10080,
    location_id: "Slums",
    memory: "Grateful slums",
    noticed_from: "location",
    follows: {event: "Fever in the slums", outcome: "contained"},
});

world_events["Quarantine"] = new WorldEvent({
    //the guards close the slums (start_conditions of the Slums, data/locations.js): nobody goes in while it lasts
    name: "world event quarantine name",
    description: "world event quarantine desc",
    notice_text: "world event quarantine notice",
    witness_text: "world event quarantine witness",
    start: {year: 999, month: 4, day: 15, hour: 8, minute: 0},
    duration: 2880,
    location_id: "Town outskirts",
    memory: "Quarantine",
    noticed_from: "location",
    follows: {event: "Fever in the slums", outcome: "spread"},
    witness_rewards: {memories: ["Fever in the slums"]}, //the guards tell the hero when the fever broke out
});

world_events["Summer fair"] = new WorldEvent({
    //a fair merchant (data/traders.js) and three contests (actions of the Town square, data/locations.js), only while it lasts
    name: "world event summer fair name",
    description: "world event summer fair desc",
    notice_text: "world event summer fair notice",
    witness_text: "world event summer fair witness",
    start: {year: 999, month: 4, day: 15, hour: 10, minute: 0},
    duration: 720,
    location_id: "Town square",
    memory: "Summer fair",
    noticed_from: "location",
});

world_events["River flood"] = new WorldEvent({
    //the riverbank reinforced with the millers beforehand (data/dialogues.js) holds the river back
    name: "world event river flood name",
    description: "world event river flood desc",
    notice_text: "world event river flood notice",
    witness_text: "world event river flood witness",
    start: {year: 999, month: 4, day: 20, hour: 6, minute: 0},
    duration: 2880,
    location_id: "Village",
    memory: "River flood",
    noticed_from: "location",
    outcomes: [
        {
            id: "held",
            name: "world event river flood outcome held",
            text: "world event river flood outcome held text",
            conditions: {flags: ["is_riverbank_reinforced"]},
            rewards: {reputation: {Village: 50}},
        },
        {
            id: "flooded",
            name: "world event river flood outcome flooded",
            text: "world event river flood outcome flooded text",
        },
    ],
});

world_events["Ruined mill"] = new WorldEvent({
    //the millers can't grind (Eastern mill) and the fields are under water (Village fieldwork) while it lasts (data/locations.js)
    name: "world event ruined mill name",
    description: "world event ruined mill desc",
    notice_text: "world event ruined mill notice",
    witness_text: "world event ruined mill witness",
    start: {year: 999, month: 4, day: 22, hour: 6, minute: 0},
    duration: 7200,
    location_id: "Village",
    memory: "Ruined mill",
    noticed_from: "location",
    follows: {event: "River flood", outcome: "flooded"},
    witness_rewards: {memories: ["River flood"]}, //the villagers tell the hero when the river rose
});

//the events of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "world_events", registry: world_events, parts: {world_events, WorldEvent}});

Object.keys(world_events).forEach(event_id => {
    world_events[event_id].id = event_id;
});

export { world_events, WorldEvent, WorldEventOutcome, get_world_minutes, get_world_date, format_world_date, world_event_notice_places };
