"use strict";

/*
    creatures of Brinemouth (docs/world.md, W5; the region is in data/regions/brinemouth.js): classes D to C, inside the stat bands of
    their ranks (monster_classes.js), and around the class medians of defense (D 40, C 40); Old Brinejaw is the region's guardian (C+)
*/

function enemies({enemy_templates, Enemy, enemy_sizes}) {
    enemy_templates["Bilge rat"] = new Enemy({
        name: "Bilge rat",
        description: "A rat as big as a dog, grown fat in the holds of ships, with salt crusted in its fur and no fear of anything",
        xp_value: 15,
        rank: 7,
        family: "beast",
        habits: "Swarms out of the outflows of the sewers into the harbour, and never comes alone",
        traits: ["pack"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 520, attack: 55, agility: 80, dexterity: 60, intuition: 40, magic: 0, attack_speed: 1.5, defense: 40},
        loot_list: [
            {item_name: "Rat fang", chance: 0.1},
        ],
    });
    enemy_templates["Sewer eel"] = new Enemy({
        name: "Sewer eel",
        description: "A grey eel as thick as a man's leg, which has grown huge on what the city flushes into its sewers",
        xp_value: 18,
        rank: 8,
        family: "aquatic",
        habits: "Lurks in the flooded tunnels under the old town, and bites at legs from under the black water",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 800, attack: 100, agility: 90, dexterity: 80, intuition: 50, magic: 0, attack_speed: 1.2, defense: 44},
        loot_list: [
            {item_name: "Eel skin", chance: 0.1},
        ],
    });
    enemy_templates["Smuggler"] = new Enemy({
        name: "Smuggler",
        description: "A hard-faced sailor with a cutlass and a lantern, who'd rather nobody saw what's in the crates behind him",
        xp_value: 25,
        rank: 10,
        family: "human",
        habits: "Works the caves under the lighthouse at low tide, when the boats can come in, and always with the rest of the crew",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 1200, attack: 170, agility: 140, dexterity: 130, intuition: 90, magic: 0, attack_speed: 1.3, defense: 38, magic_resistance: 25},
        loot_list: [
            {item_name: "Smuggled brandy", chance: 0.1},
            {item_name: "Southern spice", chance: 0.03},
        ],
    });
    enemy_templates["Storm gull"] = new Enemy({
        name: "Storm gull",
        description: "A gull with a wingspan wider than your arms, a hooked yellow beak and a shriek that carries over the waves",
        xp_value: 25,
        rank: 10,
        family: "bird",
        habits: "Nests on the rocks below the lighthouse in screaming colonies, and dives at anything that comes near the nests",
        traits: ["flying", "pack"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 900, attack: 130, agility: 200, dexterity: 140, intuition: 100, magic: 0, attack_speed: 1.6, defense: 26},
        loot_list: [
            {item_name: "Gull feather", chance: 0.15},
        ],
    });
    enemy_templates["Drowned sailor"] = new Enemy({
        name: "Drowned sailor",
        description: "A sailor drowned in the great storm, bloated and grey, still dragging the chain of the anchor that pulled him down",
        xp_value: 30,
        rank: 11,
        family: "undead",
        habits: "Walks the flooded streets of the drowned quarter, and climbs back out of the water once struck down",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead"],
        stats: {health: 1850, attack: 230, agility: 80, dexterity: 120, intuition: 80, magic: 0, attack_speed: 1, defense: 44, magic_resistance: 40},
        loot_list: [
            {item_name: "Drowned locket", chance: 0.06},
        ],
    });
    enemy_templates["Tidecaller"] = new Enemy({
        name: "Tidecaller",
        description: "The ghost of a sea priestess, wrapped in seaweed and moonlight. When she sings, the water rises with her voice",
        xp_value: 40,
        rank: 12,
        family: "spirit",
        habits: "Sings in the flooded temple of the drowned quarter, more often at night, and the sea answers her",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 2400, attack: 380, agility: 140, dexterity: 140, intuition: 200, magic: 0, attack_speed: 1, defense: 42, magic_resistance: 200},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Tide pearl", chance: 0.05},
        ],
    });
    enemy_templates["Old Brinejaw"] = new Enemy({
        //the guardian of Brinemouth (docs/world.md, W5): "Fight Old Brinejaw", at low tide, after 5 clears of the Lighthouse rocks
        name: "Old Brinejaw",
        description: "A conger eel as long as a fishing boat, scarred by a hundred hooks and harpoons. Fishermen say it was old when the lighthouse was built",
        xp_value: 300,
        rank: 12,
        family: "aquatic",
        habits: "Lives in a sea cave under the lighthouse rocks, and comes out only when the tide is low and something threatens the rocks",
        traits: ["regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "guardian"],
        stats: {health: 5600, attack: 620, agility: 220, dexterity: 160, intuition: 150, magic: 0, attack_speed: 1.2, defense: 75, magic_resistance: 40},
        loot_list: [
            {item_name: "Eel skin", chance: 1},
            {item_name: "Tide pearl", chance: 1},
        ],
        memory_note: {memory: "Old Brinejaw", text: "bestiary old brinejaw memory note"},
    });
}

export default { enemies };
