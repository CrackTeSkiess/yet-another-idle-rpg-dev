"use strict";

import { region_modules } from "./regions/index.js";

/*
    passages (docs/world.md, W3): ways between two places that run on a timetable and charge a fare, like ships, barges, caravans
    and flights; the world is the same in every loop, so they leave at the same hours of the week in every loop

    new Passage({id, name, kind, from, to, fare, duration, departures: {days_of_week, hours}, conditions, conditions_text, description})
        name: shown in the travel list ("the river barge")
        kind: one of passage_kinds (its icon and how the trip is told)
        from, to: ids of safe locations; the passage is offered at `from` once `to` is known (available) and its conditions hold
        fare: money taken when boarding
        duration: minutes on board, not shortened by travel skills (a boat keeps its own pace)
        departures: days_of_week (a list of "Mon" … "Sun", all days if left out) and hours (a list of hours of the day, 6.5 is 06:30)
        conditions, conditions_text: conditions.js, and what is shown when they fail

    the wait for the next departure is counted in the minutes of the week (get_week_minute()); fast travel's paths count passages with
    their wait and their duration (pathfinding.js), and "Take the …" in the travel list boards one (take_passage() in main.js)
    this file is pure data: it imports nothing from the game
*/

const passage_kinds = {
    barge: {icon: "directions_boat", verb: "board"},
    ship: {icon: "sailing", verb: "board"},
    caravan: {icon: "local_shipping", verb: "join"},
    wagon: {icon: "agriculture", verb: "climb onto"},
    flight: {icon: "flight", verb: "board"},
};

const week_days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; //the index is game_time.day_count % 7
const minutes_per_day = 24 * 60;
const minutes_per_week = 7 * minutes_per_day;

class Passage {
    constructor({id, name, kind = "barge", from, to, fare = 0, duration, departures = {}, conditions = null, conditions_text = "",
                 description = ""}) {
        this.id = id;
        this.name = name;
        this.kind = kind;
        this.from = from;
        this.to = to;
        this.fare = fare;
        this.duration = duration;
        this.departures = {
            days_of_week: departures.days_of_week || [...week_days],
            hours: departures.hours || [],
        };
        this.conditions = conditions;
        this.conditions_text = conditions_text;
        this.description = description;
    }

    /**
     * @returns {Array} the minutes of the week at which it leaves, sorted (0 is Sunday 00:00)
     */
    getDepartureTimes() {
        if(!this._departure_times) {
            const times = [];
            this.departures.days_of_week.forEach(day => {
                const day_index = week_days.indexOf(day);
                if(day_index === -1) {
                    return;
                }
                this.departures.hours.forEach(hour => {
                    times.push(day_index * minutes_per_day + Math.round(hour * 60));
                });
            });
            this._departure_times = [...new Set(times)].sort((a, b) => a - b);
        }
        return this._departure_times;
    }

    /**
     * @param {Number} week_minute minute of the week now (get_week_minute()), may be fractional or above a week
     * @returns {Number} minutes until the next departure (0 if it leaves right now), Infinity if it never leaves
     */
    getWait(week_minute) {
        const times = this.getDepartureTimes();
        if(times.length === 0) {
            return Infinity;
        }
        const now = ((Math.ceil(week_minute) % minutes_per_week) + minutes_per_week) % minutes_per_week;
        let best = Infinity;
        for(const time of times) {
            const wait = (time - now + minutes_per_week) % minutes_per_week;
            if(wait < best) {
                best = wait;
            }
        }
        return best + (Math.ceil(week_minute) - week_minute);
    }
}

const passages = {};

/**
 * @param {Passage} passage registered under its id
 */
function add_passage(passage) {
    passages[passage.id] = passage;
}

/**
 * @param {Object} game_time {day_count, hour, minute} (current_game_time)
 * @returns {Number} minute of the week, 0 being Sunday 00:00
 */
function get_week_minute(game_time) {
    return ((game_time.day_count % 7) * minutes_per_day) + game_time.hour * 60 + game_time.minute;
}

/**
 * @param {Number} week_minute
 * @returns {String} e.g. "Thu 06:00"
 */
function format_week_minute(week_minute) {
    const minute = ((Math.round(week_minute) % minutes_per_week) + minutes_per_week) % minutes_per_week;
    const day = week_days[Math.floor(minute / minutes_per_day)];
    const hour = Math.floor((minute % minutes_per_day) / 60);
    return `${day} ${String(hour).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}

/**
 * @param {String} location_id
 * @returns {Array} the passages that leave from there
 */
function get_passages_from(location_id) {
    return Object.values(passages).filter(passage => passage.from === location_id);
}

//the river barge: the millers' barge goes down the river twice a week, and is poled back up, slower
add_passage(new Passage({
    id: "river barge down",
    name: "the river barge",
    kind: "barge",
    from: "Village",
    to: "Riverbank",
    fare: 300,
    duration: 480,
    departures: {days_of_week: ["Mon", "Thu"], hours: [6]},
    description: "The millers' barge, loaded with flour, drifts down the river to the Riverbank.",
}));
add_passage(new Passage({
    id: "river barge up",
    name: "the river barge",
    kind: "barge",
    from: "Riverbank",
    to: "Village",
    fare: 300,
    duration: 840,
    departures: {days_of_week: ["Tue", "Fri"], hours: [7]},
    description: "The millers' barge is poled back up the river, slowly, with whatever was traded at the Riverbank.",
}));

//the carter's wagon: from the Village to the Town on every day but Sunday, back in the afternoon
add_passage(new Passage({
    id: "carter village",
    name: "the carter's wagon",
    kind: "wagon",
    from: "Village",
    to: "Town square",
    fare: 120,
    duration: 300,
    departures: {days_of_week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hours: [7]},
    description: "A carter takes the village's goods to the town market, and has room for a passenger or two.",
}));
add_passage(new Passage({
    id: "carter town",
    name: "the carter's wagon",
    kind: "wagon",
    from: "Town square",
    to: "Village",
    fare: 120,
    duration: 300,
    departures: {days_of_week: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hours: [15]},
    description: "The carter goes home in the afternoon, the wagon lighter than in the morning.",
}));

//the passages of the regions added from W5 on (data/regions/index.js)
region_modules.forEach(module => module.passages?.({add_passage, Passage}));

export { Passage, passages, passage_kinds, week_days, minutes_per_week, add_passage, get_week_minute, format_week_minute, get_passages_from };
