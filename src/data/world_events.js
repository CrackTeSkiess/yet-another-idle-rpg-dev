"use strict";

/*
    world events: things that happen at a fixed date, in every loop, because each loop replays the same days (see regression.js);
    that's what the hero can know in advance: the first time, they come upon an event by chance, and in later loops they can wait for it

    start: in-game date ({year, month, day, hour, minute}); duration: in minutes; location_id: where it happens
    noticed_from: where the hero has to be, awake, to notice it while it lasts: "anywhere", "outside" (not under a roof) or "location";
                  noticing it gives its memory (see data/memories.js), so the chronicle shows it in later loops
    witnessing it, i.e. being awake at its location while it lasts, gives witness_rewards (once per loop, like noticing)
    conditions: whether it happens in this loop at all (e.g. so that the hero can prevent it), checked while it lasts

    content can depend on an event with the world_events condition (active, inactive, witnessed, not_witnessed; see conditions.js),
    e.g. a trader that is only there while it lasts; main.js keeps which events were noticed and witnessed in this loop
    name, description, notice_text and witness_text are translation keys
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

class WorldEvent {
    constructor({id, name, description, notice_text, witness_text, start, duration, location_id, memory,
                 noticed_from = "anywhere", witness_rewards = {}, conditions = {}}) {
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

Object.keys(world_events).forEach(event_id => {
    world_events[event_id].id = event_id;
});

export { world_events, WorldEvent, get_world_minutes, get_world_date, format_world_date, world_event_notice_places };
