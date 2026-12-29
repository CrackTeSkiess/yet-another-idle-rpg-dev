"use strict";

import { run_region_hooks } from "./regions/index.js";

/*
    memories: knowledge the hero keeps through regressions (see regression.js), unlike flags, which belong to the world of one loop

    given with rewards.memories: [memory_id] (from textlines, locations, actions...), kept in regression_state.memories
    and checked with the regression condition memories: {all, any, none} (see conditions.js); that's how content can let
    the hero use, in a later loop, what they learned in an earlier one (e.g. skip a conversation they already had)

    the limbo lists the remembered ones; name and description are translation keys
    limbo_intro (W14): a translation key; once the memory is remembered, the limbo's introduction says it in place of its usual words
    (the last one remembered that has one; the Unwinder's: the hero knows now why the sand flows back)
*/

class Memory {
    constructor({id, name, description, limbo_intro = null}) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.limbo_intro = limbo_intro;
    }
}

const memories = {};

memories["Elder's request"] = new Memory({
    //from the village elder's "need to" textline; lets the hero skip the elder's introduction in later loops ("deja vu" textline)
    name: "memory elder request name",
    description: "memory elder request desc",
});

//the same pattern for other NPCs: the textline that teaches it gives the memory, and a shortcut textline shown with it gives the same rewards
memories["Craftsman's lessons"] = new Memory({
    //from the old craftsman's "learn" textline; "lessons" skips the introduction and the lesson
    name: "memory craftsman lessons name",
    description: "memory craftsman lessons desc",
});

memories["Guard's drills"] = new Memory({
    //from the village guard's "teach" textline; "drills" goes straight to the sparring
    name: "memory guard drills name",
    description: "memory guard drills desc",
});

memories["The elder's first flock"] = new Memory({
    //from the village elder's "amulet" textline; "amulet remember" lets the hero ask for the horn long before the village trusts them that much
    name: "memory elder flock name",
    description: "memory elder flock desc",
});

//exploration (docs/world.md, W2): every secret of a region charted (data/regions.js, charted_memory)
[["Charted village", "village"], ["Charted caves", "caves"], ["Charted mountains", "mountains"], ["Charted forest road", "forest road"],
 ["Charted slums", "slums"], ["Charted Motherwood", "motherwood"]].forEach(([id, key]) => {
    memories[id] = new Memory({
        name: `memory charted ${key} name`,
        description: `memory charted ${key} desc`,
    });
});

memories["The boar problem"] = new Memory({
    //from the farm supervisor's "fight" textline; "boars" gives the boar hunt without proving one's strength first
    name: "memory boar problem name",
    description: "memory boar problem desc",
});

memories["Tribe customs"] = new Memory({
    //from the swampland chief's "swampchief help" textline; "swampchief remember" skips the hostile welcome
    name: "memory tribe customs name",
    description: "memory tribe customs desc",
});

memories["Altar offering"] = new Memory({
    //from the first offering at the temple altar; in a later life the priestess recognises the hero's soul ("recognise" textline) and
    //the offerings are open right away
    name: "memory altar offering name",
    description: "memory altar offering desc",
});

memories["Guild exams"] = new Memory({
    //from the first guild exam passed; the receptionist registers the hero for free, and the exams up to the highest rank reached
    //in any loop (regression_state.highest_guild_ranks) can be taken without the guild xp
    name: "memory guild exams name",
    description: "memory guild exams desc",
});

//magic (docs/magic.md)
memories["Fate reading"] = new Memory({
    //from the magus's reading of the hero's fate (the "fate" textline); in a later life, the magus remembers the thread ("remember" textline)
    //and an unawakened hero skips the test in the circle; the way to the Mages' guild is remembered too (a Town square action)
    name: "memory fate reading name",
    description: "memory fate reading desc",
});

memories["Mages' trials"] = new Memory({
    //from the first exam of the Mages' guild passed; its exams up to the highest rank reached in any loop can be taken without the guild xp
    //(the guild's exam_memory, data/guilds.js)
    name: "memory mages trials name",
    description: "memory mages trials desc",
});

//world events (data/world_events.js): noticing one gives its memory, and the chronicle then shows when and where it comes
memories["Falling star"] = new Memory({
    name: "memory falling star name",
    description: "memory falling star desc",
});

memories["Merchant caravan"] = new Memory({
    name: "memory merchant caravan name",
    description: "memory merchant caravan desc",
});

memories["Wolf raid"] = new Memory({
    name: "memory wolf raid name",
    description: "memory wolf raid desc",
});

memories["Ravaged village"] = new Memory({
    name: "memory ravaged village name",
    description: "memory ravaged village desc",
});

memories["Village feast"] = new Memory({
    name: "memory village feast name",
    description: "memory village feast desc",
});

memories["Fever in the slums"] = new Memory({
    name: "memory slums fever name",
    description: "memory slums fever desc",
});

memories["Grateful slums"] = new Memory({
    name: "memory grateful slums name",
    description: "memory grateful slums desc",
});

memories["Quarantine"] = new Memory({
    name: "memory quarantine name",
    description: "memory quarantine desc",
});

memories["Summer fair"] = new Memory({
    name: "memory summer fair name",
    description: "memory summer fair desc",
});

memories["River flood"] = new Memory({
    name: "memory river flood name",
    description: "memory river flood desc",
});

memories["Ruined mill"] = new Memory({
    name: "memory ruined mill name",
    description: "memory ruined mill desc",
});

memories["The first weaver"] = new Memory({
    //from beating the first weaver, the class S zone guardian; the bestiary tells about its second phase (memory_note in enemies.js)
    name: "memory first weaver name",
    description: "memory first weaver desc",
});

memories["Undercroft landings"] = new Memory({
    //from the first landing of the Undercroft reached (docs/world.md, W4); a later life knows the way down to the landing ten floors above
    //the deepest floor ever cleared (get_remembered_landing() in dungeon.js)
    name: "memory undercroft landings name",
    description: "memory undercroft landings desc",
});

memories["Familiar faces"] = new Memory({
    //after config.familiar_faces_days of days with workers employed in one life (docs/workers.md, H4): the halls show every candidate's
    //trait and potential, as Stewardship 10 and 20 do (are_traits_revealed() and are_potentials_revealed() in workers.js)
    name: "memory familiar faces name",
    description: "memory familiar faces desc",
});

memories["Market rushes"] = new Memory({
    //the weekly rushes (data/market_demand.js) come from the date, so they're the same in every loop; the limbo's chronicle lists the next ones
    name: "memory market rushes name",
    description: "memory market rushes desc",
});

//the memories of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "memories", registry: memories, parts: {memories, Memory}});

Object.keys(memories).forEach(memory_id => {
    memories[memory_id].id = memory_id;
});

export { memories, Memory };
