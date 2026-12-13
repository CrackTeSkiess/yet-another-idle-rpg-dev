"use strict";

/*
    loop challenges: constraints the hero can take on in the limbo, for the loop that starts when they wake up (see regression.js)

    while a challenge is active, souls gathered in the loop (kills and first clears) are multiplied by 1 + the sum of soul_bonus
    of all active challenges; the challenges end with the loop and the next limbo starts with none

    a challenge is mastered at the hero's soul class by clearing a combat zone (not a story fight) of that class or higher
    while it's active; each soul class it was mastered at, counting the lower ones, adds config.challenge_mastery_soul_bonus
    to all souls gathered from then on (challenge_records in regression.js keeps the highest class it was mastered at)

    forbidden_slots: equipment slots that must stay empty (whatever is there is unequipped when the hero wakes up)
    rules: no_sleep (can't sleep, so wounds don't heal and no anchor can be set), no_trade (can't trade with merchants),
           glass_soul (every defeat in combat is death), crushing_pressure (soul pressure ignores the free class
           and counts one more class: monsters of the hero's soul class and above are all pressed)
    name and description are translation keys
*/

const challenge_rules = ["no_sleep", "no_trade", "glass_soul", "crushing_pressure"];

class LoopChallenge {
    constructor({id, name, description, soul_bonus, forbidden_slots = [], rules = {}}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.soul_bonus = soul_bonus;
        this.forbidden_slots = forbidden_slots;
        this.rules = rules;
    }
}

const loop_challenges = {};

loop_challenges["Unarmoured"] = new LoopChallenge({
    name: "loop challenge unarmoured name",
    description: "loop challenge unarmoured desc",
    soul_bonus: 0.2,
    forbidden_slots: ["head", "torso", "arms", "legs", "feet", "cape", "off-hand"],
});

loop_challenges["Bare-handed"] = new LoopChallenge({
    name: "loop challenge bare-handed name",
    description: "loop challenge bare-handed desc",
    soul_bonus: 0.2,
    forbidden_slots: ["weapon"],
});

loop_challenges["Sleepless"] = new LoopChallenge({
    name: "loop challenge sleepless name",
    description: "loop challenge sleepless desc",
    soul_bonus: 0.1,
    rules: {no_sleep: true},
});

loop_challenges["Ascetic"] = new LoopChallenge({
    name: "loop challenge ascetic name",
    description: "loop challenge ascetic desc",
    soul_bonus: 0.1,
    rules: {no_trade: true},
});

loop_challenges["Crushing pressure"] = new LoopChallenge({
    name: "loop challenge crushing pressure name",
    description: "loop challenge crushing pressure desc",
    soul_bonus: 0.25,
    rules: {crushing_pressure: true},
});

loop_challenges["Glass soul"] = new LoopChallenge({
    name: "loop challenge glass soul name",
    description: "loop challenge glass soul desc",
    soul_bonus: 0.4,
    rules: {glass_soul: true},
});

Object.keys(loop_challenges).forEach(challenge_id => {
    loop_challenges[challenge_id].id = challenge_id;
});

export { loop_challenges, challenge_rules };
