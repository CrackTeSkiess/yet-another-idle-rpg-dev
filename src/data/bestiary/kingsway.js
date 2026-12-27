"use strict";

/*
    creatures of the Kingsway (docs/world.md, W5; the region is in data/regions/kingsway.js): classes E to D, inside the stat bands of
    their ranks (monster_classes.js), and around the class medians of defense (E 23, D 40), so the combat model's goals hold
*/

function enemies({enemy_templates, Enemy, enemy_sizes}) {
    enemy_templates["Footpad"] = new Enemy({
        name: "Footpad",
        description: "A robber on foot with a cudgel and a knife, who steps out of the hazel right behind you",
        xp_value: 10,
        rank: 5,
        family: "human",
        habits: "Waits in the copse by the Kingsway, and jumps on travellers from behind once they have walked past",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 420, attack: 52, agility: 60, dexterity: 55, intuition: 45, magic: 0, attack_speed: 1.3, defense: 22, magic_resistance: 10},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.06},
        ],
    });
    enemy_templates["Masked highwayman"] = new Enemy({
        name: "Masked highwayman",
        description: "A robber in a black mask and a good coat, with a sabre and the manners of someone who once had better ones",
        xp_value: 14,
        rank: 6,
        family: "human",
        habits: "Rides out of the copse with a few footpads to stop coaches on the Kingsway, and never robs alone",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 600, attack: 68, agility: 70, dexterity: 65, intuition: 50, magic: 0, attack_speed: 1.2, defense: 27, magic_resistance: 14},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.1},
            {item_name: "Highwayman's mask", chance: 0.02},
        ],
    });
    enemy_templates["Gravelback lizard"] = new Enemy({
        name: "Gravelback lizard",
        description: "A lizard as long as a cart, whose back is covered in scales as hard and as grey as the quarry's stone",
        xp_value: 15,
        rank: 7,
        family: "reptile",
        habits: "Basks on the warm ledges of the old quarry, and is very hard to tell apart from them until it moves",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 650, attack: 55, agility: 40, dexterity: 50, intuition: 40, magic: 0, attack_speed: 0.9, defense: 26, magic_resistance: 26},
        loot_list: [
            {item_name: "Gravelback scale", chance: 0.15},
        ],
    });
    enemy_templates["Mound walker"] = new Enemy({
        name: "Mound walker",
        description: "A corpse in rusted bronze, crawled out of its barrow. Grass roots still hang from its bones",
        xp_value: 18,
        rank: 8,
        family: "undead",
        habits: "Climbs out of the barrows behind the warden's fort, and pulls itself back together once struck down",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead"],
        stats: {health: 700, attack: 105, agility: 40, dexterity: 60, intuition: 50, magic: 0, attack_speed: 1, defense: 36, magic_resistance: 30},
        loot_list: [
            {item_name: "Barrow trinket", chance: 0.06},
        ],
    });
    enemy_templates["Cairn shade"] = new Enemy({
        name: "Cairn shade",
        description: "A cold grey shape over a cairn, the shadow of a chieftain buried there. Its touch chills to the bone, and armour does nothing against it",
        xp_value: 25,
        rank: 9,
        family: "spirit",
        habits: "Rises over the cairns of the Barrowfield, more often at night, and drinks the warmth of the living",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 1000, attack: 170, agility: 120, dexterity: 100, intuition: 120, magic: 0, attack_speed: 1.1, defense: 50, magic_resistance: 90},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Barrow trinket", chance: 0.1},
        ],
    });
    enemy_templates["Reedmere pike"] = new Enemy({
        name: "Reedmere pike",
        description: "A pike as long as a man, green and gold, with a mouth full of backward-pointing teeth",
        xp_value: 15,
        rank: 7,
        family: "aquatic",
        habits: "Lies still in the reed channels of the ford, and strikes at whatever wades past",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 560, attack: 66, agility: 75, dexterity: 70, intuition: 40, magic: 0, attack_speed: 1.3, defense: 30},
        loot_list: [
            {item_name: "Pike", chance: 0.08},
        ],
    });
    enemy_templates["Road raider"] = new Enemy({
        name: "Road raider",
        description: "A raider from the hills in a patched mail shirt, with a wood axe and a torch, smelling of smoke",
        xp_value: 25,
        rank: 9,
        family: "human",
        habits: "Camps with the rest of the band in the ashes of the farm they burned, in the loops where they burned the road",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 1700, attack: 220, agility: 110, dexterity: 100, intuition: 70, magic: 0, attack_speed: 1.1, defense: 52, magic_resistance: 20},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.15},
        ],
    });
    enemy_templates["Highwayman captain"] = new Enemy({
        //the story fight "Fight the highwayman captain" (data/regions/kingsway.js)
        name: "Highwayman captain",
        description: "The captain of the Kingsway's highwaymen: a tall man in a long red coat, with two pistols he never fires and a sabre he always uses",
        xp_value: 60,
        rank: 8,
        family: "human",
        habits: "Comes out of the copse himself once his men have been beaten too often",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 1150, attack: 140, agility: 110, dexterity: 110, intuition: 90, magic: 0, attack_speed: 1.3, defense: 48, magic_resistance: 25},
        loot_list: [],
    });
}

export default { enemies };
