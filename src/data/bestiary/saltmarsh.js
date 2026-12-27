"use strict";

/*
    creatures of the Saltmarsh coast (docs/world.md, W6; the region is in data/regions/saltmarsh.js): class C, inside the stat bands of
    their ranks (monster_classes.js) and around the class medians (40 defense, 2000 health), as many below them as above; the Old
    Shellback is the region's guardian (C+)
*/

function enemies({enemy_templates, Enemy, enemy_sizes}) {
    enemy_templates["Great skua"] = new Enemy({
        name: "Great skua",
        description: "A dark brown sea bird as big as an eagle, that robs other birds of their catch and kills what it can't rob",
        xp_value: 25,
        rank: 10,
        family: "bird",
        habits: "Patrols the gull cliffs from above, and stoops on anything that climbs too close to the nests it raids",
        traits: ["flying"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 1000, attack: 160, agility: 220, dexterity: 140, intuition: 120, magic: 0, attack_speed: 1.4, defense: 30, magic_resistance: 25},
        loot_list: [
            {item_name: "Gull feather", chance: 0.15},
        ],
    });
    enemy_templates["Tidepool octopus"] = new Enemy({
        name: "Tidepool octopus",
        description: "A mottled octopus that fills a whole pool, with arms longer than you are tall and eyes that follow you",
        xp_value: 25,
        rank: 10,
        family: "aquatic",
        habits: "Waits in the deepest of the tide pools when the sea is out, the colour of the rock, and grabs at ankles",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 1300, attack: 75, attack_count: 2, agility: 140, dexterity: 160, intuition: 120, magic: 0, attack_speed: 1.2, defense: 35, magic_resistance: 40},
        loot_list: [
            {item_name: "Ink sac", chance: 0.1},
        ],
    });
    enemy_templates["Cove moray"] = new Enemy({
        name: "Cove moray",
        description: "A spotted moray as thick as your thigh, with a mouth full of hooked teeth and a second set of jaws behind them",
        xp_value: 30,
        rank: 11,
        family: "aquatic",
        habits: "Lives in the ribs of the wrecks in the cove, and strikes from the dark between the timbers",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 240, agility: 150, dexterity: 130, intuition: 80, magic: 0, attack_speed: 1.2, defense: 40, magic_resistance: 30},
        loot_list: [
            {item_name: "Eel skin", chance: 0.15},
        ],
    });
    enemy_templates["Wrecker"] = new Enemy({
        name: "Wrecker",
        description: "A coast dweller with a hook and a lamp, who lights false fires on stormy nights and strips the ships that come to grief",
        xp_value: 30,
        rank: 11,
        family: "human",
        habits: "Camps in the wreck cove with the rest of the gang, and fights for the loot as if it were their own",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 2000, attack: 230, agility: 140, dexterity: 150, intuition: 110, magic: 0, attack_speed: 1.2, defense: 40, magic_resistance: 35},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.1},
            {item_name: "Smuggled brandy", chance: 0.05},
        ],
    });
    enemy_templates["Spinecrab"] = new Enemy({
        name: "Spinecrab",
        description: "A crab with a shell as wide as a cartwheel, covered in long red spines, and two claws that can cut through an oar",
        xp_value: 30,
        rank: 11,
        family: "aquatic",
        habits: "Crawls out of the kelp onto the rocks at low tide, and is slow to die under its spines",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 2200, attack: 100, attack_count: 2, agility: 110, dexterity: 90, intuition: 50, magic: 0, attack_speed: 1.3, defense: 40, magic_resistance: 30},
        loot_list: [
            {item_name: "Crab chitin", chance: 0.15},
            {item_name: "Giant crab claw", chance: 0.03},
        ],
    });
    enemy_templates["Kelp strangler"] = new Enemy({
        name: "Kelp strangler",
        description: "What looks like a raft of kelp is a great sea worm wrapped in weed, which coils around swimmers and drags them down",
        xp_value: 40,
        rank: 12,
        family: "aquatic",
        habits: "Drifts in the kelp shallows beyond the cove, and feeds on what it holds under",
        traits: ["drains"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 3000, attack: 380, agility: 90, dexterity: 140, intuition: 90, magic: 0, attack_speed: 0.9, defense: 55, magic_resistance: 60},
        loot_list: [
            {item_name: "Seaweed", chance: 0.3},
        ],
    });
    enemy_templates["Old Shellback"] = new Enemy({
        //the guardian of the Saltmarsh coast (docs/world.md, W6): "Fight the Old Shellback", after 5 clears of the Kelp shallows
        name: "Old Shellback",
        description: "A crab older than the hamlet, as big as a fishing boat, its shell grown over with barnacles, weed and the bones of seals",
        xp_value: 300,
        rank: 12,
        family: "aquatic",
        habits: "Sleeps under the kelp at the edge of the shallows, and only comes up when the shallows are emptied of what it eats",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "guardian"],
        stats: {health: 4500, attack: 220, attack_count: 2, agility: 120, dexterity: 200, intuition: 120, magic: 0, attack_speed: 1.1, defense: 70, magic_resistance: 60},
        loot_list: [
            {item_name: "Giant crab claw", chance: 1},
            {item_name: "Crab chitin", chance: 1},
        ],
        memory_note: {memory: "The Old Shellback", text: "bestiary old shellback memory note"},
    });
}

export default { enemies };
