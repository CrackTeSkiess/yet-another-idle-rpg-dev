"use strict";

import { region_modules } from "./regions/index.js";

/*
    exploration (docs/world.md, W2): places hide discoveries, found by the activity "Explore the surroundings" (see exploration.js
    for the state and main.js for the rate)

    a site is a safe place with discoveries: exploration_sites[location_id] = {location_id, discoveries: [Discovery]}

    a discovery:
    - id: unique among all discoveries (charted ones are kept by id, in regression_state.charted)
    - name: what the atlas and the log call it, once found
    - kind:
        location: target is a location id, which starts locked; finding it unlocks it
        resource: target is an activity key of the site's location (a gathering), which starts locked; finding it unlocks it
        item: target is [{item, count}]; finding it gives them, once per life
        textline: target is {dialogue, lines}, which start locked; finding it unlocks them
        lore: no target; its text is all there is to it (kept in the atlas)
    - effort: minutes of exploring at the base rate (1 a minute); charted, it costs config.charted_effort_share of that
    - conditions (one condition object, see conditions.js) and conditions_text: a discovery can only be found while they hold;
      until then, exploring goes on to the next one, and the place says that something there is out of reach
    - deep: a deep secret, behind what only a later life has (a high skill, a soul class); regional atlases don't chart them
    - text: what the hero finds, written to the log (and kept for lore)
    - rewards: more rewards when it's found (rewards.js), on top of what its kind gives

    discoveries are found in order: the lowest effort first, among those whose conditions hold (ties in the order they're listed),
    so the same place is found at the same point in every loop
*/

const discovery_kinds = ["location", "resource", "item", "textline", "lore"];

class Discovery {
    constructor({id, name, kind, target = null, effort, conditions = null, conditions_text = "", deep = false, text = "", rewards = {}}) {
        this.id = id;
        this.name = name;
        this.kind = kind;
        this.target = target;
        this.effort = effort;
        this.conditions = conditions;
        this.conditions_text = conditions_text;
        this.deep = deep;
        this.text = text;
        this.rewards = rewards;
        this.location_id = null; //the site, set by add_site()
    }
}

const exploration_sites = {};
const discoveries = {}; //id: Discovery, of all sites

/**
 * @param {String} location_id
 * @param {Array} list data of its discoveries
 */
function add_site(location_id, list) {
    const site = {location_id, discoveries: []};
    list.forEach(data => {
        const discovery = new Discovery(data);
        discovery.location_id = location_id;
        if(discoveries[discovery.id]) {
            console.error(`Discovery "${discovery.id}" is defined twice`);
        }
        discoveries[discovery.id] = discovery;
        site.discoveries.push(discovery);
    });
    exploration_sites[location_id] = site;
}

export { discovery_kinds, Discovery, exploration_sites, discoveries, add_site };

/*
    the secrets of the world before W2 (docs/world.md): fifteen, five of them deep (a skill or a soul class that a first life
    rarely has); the places they open are in data/locations.js ("secrets found by exploring"), the hermit in npcs.js
*/
add_site("Village", [
    {id: "village well marks", name: "Marks on the old well", kind: "textline", effort: 60,
     target: {dialogue: "village elder", lines: ["well"]},
     text: "Someone scratched lines and numbers into the stones of the old well, a long time ago. The elder might know what they mean"},
    {id: "village lost satchel", name: "A lost satchel", kind: "item", effort: 120,
     target: [{item: "Weak healing powder", count: 3}],
     text: "Under the hedge behind the last house, a traveller's satchel, soaked by many rains. Some of what's inside is still good",
     rewards: {money: 150}},
    {id: "village flooded vault", name: "The flooded vault", kind: "location", target: "Flooded vault", effort: 240, deep: true,
     conditions: {skills: {Swimming: 40}}, conditions_text: "the well goes down under water, further than anyone could swim (Swimming 40)",
     text: "You hold your breath and dive into the well. Far below the water, a passage opens into a vault the village forgot, and something lives in it"},
]);

add_site("Forest road", [
    {id: "forest hermit hut", name: "The hermit's hut", kind: "location", target: "Hermit's hut", effort: 180,
     text: "A thin trail of smoke above the trees, off the road. At its end, a hut of logs and moss, and an old man who doesn't look surprised to see you"},
    {id: "forest night grove", name: "The night grove", kind: "resource", target: "night grove", effort: 300, deep: true,
     conditions: {skills: {Herbalism: 40}}, conditions_text: "only a seasoned herbalist would tell these flowers from weeds (Herbalism 40)",
     text: "A clearing where pale flowers close by day. You know them: moonpetals, and more of them than you've ever seen in one place"},
]);

add_site("Carya Canyon", [
    {id: "canyon shrine", name: "The canyon shrine", kind: "location", target: "Canyon shrine", effort: 150,
     text: "Behind a curtain of vines on the canyon wall, steps cut into the rock lead to a small shrine. The air there hums faintly"},
    {id: "canyon high ledge", name: "The high ledge", kind: "location", target: "High ledge", effort: 360, deep: true,
     conditions: {skills: {Climbing: 45}}, conditions_text: "nests on a ledge far up the canyon wall, a sheer climb (Climbing 45)",
     text: "You climb the wall where nobody climbs, up to a ledge wide enough for a house. Feathers and bones cover it, and its owners are coming back"},
]);

add_site("Forest lake", [
    {id: "lake shore carvings", name: "Carvings on the shore", kind: "lore", effort: 90,
     text: "Stones half sunk in the mud of the shore, carved with fish, boats, and a great serpent coiled around the lake. Whoever carved them knew the lake well, and feared it"},
    {id: "lake sunken boat", name: "A sunken boat", kind: "item", effort: 120,
     conditions: {skills: {Swimming: 10}}, conditions_text: "something lies at the bottom, a little too deep (Swimming 10)",
     target: [{item: "Cloudy sapphire", count: 2}, {item: "Cloudy emerald", count: 1}],
     text: "The wreck of a fishing boat, a few strokes from the shore. In a box under its seat, a few stones that someone meant to sell",
     rewards: {money: 300}},
]);

add_site("Nearby cave", [
    {id: "cave collapsed tunnel", name: "A collapsed tunnel", kind: "location", target: "Collapsed tunnel", effort: 240,
     text: "Behind a pile of fallen rocks, a draft of warm air. You squeeze through into a tunnel that ants have made their own"},
    {id: "cave echoing chamber", name: "The echoing chamber", kind: "item", effort: 300, deep: true,
     conditions: {regression: {soul_class: {at_least: "B"}}}, conditions_text: "a faint echo that only a strong soul would hear (soul class B)",
     target: [{item: "Polished amethyst", count: 2}, {item: "Polished diamond", count: 1}],
     text: "In a corner of the cave, an echo answers you a moment too late. Following it, you find a chamber where the walls glitter, and a few loose stones that ring when touched"},
]);

add_site("Mountain camp", [
    {id: "mountain abandoned camp", name: "An abandoned camp", kind: "item", effort: 180,
     target: [{item: "Healing powder", count: 2}, {item: "Iron ore", count: 10}],
     text: "Above the camp, in the lee of a boulder, a tent nobody came back for. The climbers left their supplies behind",
     rewards: {money: 400}},
]);

add_site("Motherwood", [
    {id: "motherwood roots", name: "Roots of the Motherwood", kind: "lore", effort: 120,
     text: "A root as thick as a house, split open by age. Inside, the rings of the tree go back further than you can count, and some of them are black, as if the forest had burned and grown again more than once"},
    {id: "motherwood sealed shrine", name: "The sealed shrine", kind: "item", effort: 360, deep: true,
     conditions: {skills: {"Strength of mind": 30}}, conditions_text: "a door that pushes back at the mind of whoever comes near (Strength of mind 30)",
     target: [{item: "Brilliant ruby", count: 1}, {item: "Brilliant emerald", count: 1}],
     text: "A stone door grown over by roots, which fills your head with dread as you come near. You push on through, and the shrine behind it holds an offering left by the people who carved the ruins, and a tale written on its walls: they sealed something below the Motherwood, and it is still there",
     rewards: {money: 3000}},
]);

add_site("Slums", [
    {id: "slums forgotten cellar", name: "A forgotten cellar", kind: "item", effort: 120,
     target: [{item: "Weak healing powder", count: 2}],
     text: "A trapdoor under the rubble of a burned house. The cellar below was a smuggler's: most of it is rotten, but not all",
     rewards: {money: 250}},
]);

//the secrets of the regions added from W5 on (data/regions/index.js)
region_modules.forEach(module => module.exploration?.({add_site}));
