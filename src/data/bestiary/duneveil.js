"use strict";

/*
    creatures of Duneveil (docs/world.md, W7; the region is in data/regions/duneveil.js): classes C and B, inside the stat bands of their
    ranks (monster_classes.js) and around the class medians (C: 40 defense, 2000 health; B: 400 defense, 6750 health), about as many below
    them as above; the Sun-eaten king is the region's guardian (B+)

    the desert's creatures live in the heat (the Red dunes, Scorpion rocks, the Sandsea); the Buried city's are its dead and its
    constructs, in the cool dark under the sand; the dust devils only come with the sandstorms
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //class C: the Red dunes and Scorpion rocks
    enemy_templates["Dune jackal"] = new Enemy({
        name: "Dune jackal",
        description: "A lean, sand-coloured jackal with ears too big for its head, that hunts the dunes in yelping packs",
        xp_value: 25,
        rank: 10,
        family: "beast",
        habits: "Runs in packs over the Red dunes, and follows travellers for hours, waiting for one to fall behind",
        traits: ["pack"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 1000, attack: 150, agility: 210, dexterity: 140, intuition: 110, magic: 0, attack_speed: 1.4, defense: 30, magic_resistance: 20},
        loot_list: [
            {item_name: "Dune hide", chance: 0.1},
        ],
    });
    enemy_templates["Sand viper"] = new Enemy({
        name: "Sand viper",
        description: "A pale viper with horns over its eyes, that swims under the sand and leaves only its eyes above it",
        xp_value: 25,
        rank: 10,
        family: "reptile",
        habits: "Lies buried in the sand of the dunes and the rocks, and strikes at whatever steps on it",
        traits: ["venomous", "ambush"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 1100, attack: 140, agility: 170, dexterity: 170, intuition: 90, magic: 0, attack_speed: 1.5, defense: 35, magic_resistance: 25},
        loot_list: [
            {item_name: "Viper venom", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Sand viper venom", 10);
                return "The sand viper's fangs sink into you";
            }
        },
    });
    enemy_templates["Glassback beetle"] = new Enemy({
        name: "Glassback beetle",
        description: "A beetle as big as a dog, whose back is a shell of glass that the sun fused from the sand it buries itself in",
        xp_value: 30,
        rank: 11,
        family: "insect",
        habits: "Burrows into the hot sand of the dunes by day, its glass back catching the sun like a mirror",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 2200, attack: 95, attack_count: 2, agility: 100, dexterity: 120, intuition: 50, magic: 0, attack_speed: 1.2, defense: 40, magic_resistance: 30},
        loot_list: [
            {item_name: "Sunglass", chance: 0.08},
        ],
    });
    enemy_templates["Giant scorpion"] = new Enemy({
        name: "Giant scorpion",
        description: "A black scorpion as long as a man, with two claws that pin its prey while the sting does its work",
        xp_value: 30,
        rank: 11,
        family: "insect",
        habits: "Hides in the cracks of Scorpion rocks through the heat of the day, and comes out to hunt when the sun is low",
        traits: ["venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 2000, attack: 120, attack_count: 2, agility: 140, dexterity: 150, intuition: 70, magic: 0, attack_speed: 1.2, defense: 45, magic_resistance: 30},
        loot_list: [
            {item_name: "Scorpion stinger", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Scorpion venom", 15);
                return "The scorpion's sting burns like fire";
            }
        },
    });
    enemy_templates["Sand raider"] = new Enemy({
        name: "Sand raider",
        description: "A desert raider veiled to the eyes, with a curved sword and a camel somewhere behind the next dune",
        xp_value: 40,
        rank: 12,
        family: "human",
        habits: "Camps in the shade of Scorpion rocks with the rest of the band, and waits for the caravans to Mirage well",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 2400, attack: 380, agility: 160, dexterity: 170, intuition: 120, magic: 0, attack_speed: 1.2, defense: 40, magic_resistance: 35},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.1},
            {item_name: "Desert spice", chance: 0.05},
        ],
    });

    //class B: the Sandsea
    enemy_templates["Dust devil"] = new Enemy({
        name: "Dust devil",
        description: "A whirl of sand as tall as a tower, with something in its heart that looks back at you. Where it passes, the sand sings",
        xp_value: 60,
        rank: 13,
        family: "spirit",
        habits: "Only comes with the sandstorms, and dances through the Sandsea until the wind drops",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["spirit"],
        attack_damage_type: "magic",
        stats: {health: 3600, attack: 450, agility: 260, dexterity: 200, intuition: 160, magic: 0, attack_speed: 1.5, defense: 60, magic_resistance: 280},
        loot_list: [
            {item_name: "Sunglass", chance: 0.1},
        ],
    });
    enemy_templates["Sand lion"] = new Enemy({
        name: "Sand lion",
        description: "A maneless lion of the deep desert, the colour of the dunes, with a roar that carries for miles in the cold night",
        xp_value: 60,
        rank: 13,
        family: "beast",
        habits: "Sleeps through the heat in the shade of a dune, and hunts the Sandsea in the cool of the night",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 4200, attack: 650, agility: 220, dexterity: 200, intuition: 140, magic: 0, attack_speed: 1.4, defense: 150},
        loot_list: [
            {item_name: "Dune hide", chance: 0.2},
        ],
    });
    enemy_templates["Sandworm"] = new Enemy({
        name: "Sandworm",
        description: "A worm as thick as a well, with a round mouth full of teeth turned inward, that swims through the sand as a fish swims in water",
        xp_value: 80,
        rank: 14,
        family: "beast",
        habits: "Follows the footsteps it feels in the Sandsea, and rises in the storms, when nothing can see it coming",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 7500, attack: 580, agility: 120, dexterity: 160, intuition: 80, magic: 0, attack_speed: 0.8, defense: 480},
        loot_list: [
            {item_name: "Sandworm tooth", chance: 0.1},
        ],
    });

    //class B: the Buried city
    enemy_templates["Sand mummy"] = new Enemy({
        name: "Sand mummy",
        description: "A body dried by the sand for a thousand years and wrapped in yellow linen, that stands up when it hears footsteps in its city",
        xp_value: 60,
        rank: 13,
        family: "undead",
        habits: "Walks the streets of the Buried city as it did when it was alive, and gets up again once if it's knocked down",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 4000, attack: 500, agility: 100, dexterity: 140, intuition: 80, magic: 0, attack_speed: 0.9, defense: 180, magic_resistance: 120},
        loot_list: [
            {item_name: "Mummy wrappings", chance: 0.2},
            {item_name: "Grave goods", chance: 0.03},
        ],
    });
    enemy_templates["Tomb guardian"] = new Enemy({
        name: "Tomb guardian",
        description: "A statue of sandstone with a jackal's head and a spear, that was carved to guard the city's gates and has never been told to stop",
        xp_value: 80,
        rank: 14,
        family: "construct",
        habits: "Stands in the gates and halls of the Buried city, and only moves when someone passes it",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct"],
        stats: {health: 6600, attack: 540, agility: 90, dexterity: 150, intuition: 100, magic: 0, attack_speed: 0.9, defense: 320, magic_resistance: 200},
        loot_list: [
            {item_name: "Grave goods", chance: 0.05},
        ],
    });
    enemy_templates["Hollow priest"] = new Enemy({
        name: "Hollow priest",
        description: "A priest of the sun whose body is only a shell of gold leaf and old skin, full of a light that burns what it touches",
        xp_value: 100,
        rank: 15,
        family: "undead",
        habits: "Still keeps the rites in the halls and the palace of the Buried city, and drinks the warmth of the living",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        attack_damage_type: "magic",
        stats: {health: 9500, attack: 560, agility: 160, dexterity: 220, intuition: 260, magic: 0, attack_speed: 1.0, defense: 400, magic_resistance: 320},
        loot_list: [
            {item_name: "Grave goods", chance: 0.08},
        ],
    });
    enemy_templates["Gilded sentinel"] = new Enemy({
        name: "Gilded sentinel",
        description: "A warrior of bronze covered in gold leaf, with a sun on its shield, that guards the sunken palace of the last king",
        xp_value: 100,
        rank: 15,
        family: "construct",
        habits: "Guards the halls of the Sunken palace in pairs, and doesn't let anyone through to its king",
        traits: [],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct"],
        stats: {health: 10500, attack: 620, agility: 110, dexterity: 200, intuition: 120, magic: 0, attack_speed: 0.9, defense: 560, magic_resistance: 280},
        loot_list: [
            {item_name: "Grave goods", chance: 0.1},
        ],
    });
    enemy_templates["Sun-eaten king"] = new Enemy({
        //the guardian of Duneveil (docs/world.md, W7): "Fight the Sun-eaten king", after 3 clears of the Sunken palace
        name: "Sun-eaten king",
        description: "The last king of the Buried city, who swallowed the sun to make his reign last for ever. It burns in his chest still, through the gold of his ribs",
        xp_value: 600,
        rank: 15,
        family: "undead",
        habits: "Sits on his throne at the bottom of the Sunken palace, and only stands when his sentinels have fallen",
        traits: ["drains"],
        size: enemy_sizes.LARGE,
        tags: ["undead", "monster", "guardian"],
        attack_damage_type: "magic",
        stats: {health: 18000, attack: 760, agility: 200, dexterity: 260, intuition: 260, magic: 0, attack_speed: 1.0, defense: 600, magic_resistance: 400},
        loot_list: [
            {item_name: "Grave goods", chance: 1},
            {item_name: "Sunglass lens", chance: 1},
        ],
        memory_note: {memory: "The Sun-eaten king", text: "bestiary sun-eaten king memory note"},
    });
}

export default { enemies };
