"use strict";

/*
    creatures of Gullhaven (docs/world.md, W6; the region is in data/regions/gullhaven.js): a fishing hamlet where a life can begin,
    classes F to E, inside the stat bands of their ranks (monster_classes.js) and around the class medians (F 4 defense and 70 health,
    E 23 and 430), as many below them as above
*/

function enemies({enemy_templates, Enemy, enemy_sizes}) {
    enemy_templates["Sand flea swarm"] = new Enemy({
        name: "Sand flea swarm",
        description: "A cloud of hopping grey fleas that boils up from the wet sand, every one of them hungry",
        xp_value: 1,
        rank: 1,
        family: "insect",
        habits: "Lives under the wrack line of the crab beach, and swarms anything that sits down on the sand",
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 25, attack: 2, attack_count: 3, agility: 14, dexterity: 8, intuition: 4, magic: 0, attack_speed: 1.3, defense: 0, magic_resistance: 1},
        loot_list: [
            {item_name: "Sea glass", chance: 0.03},
        ],
    });
    enemy_templates["Sand crab"] = new Enemy({
        name: "Sand crab",
        description: "A crab as wide as a plate, the colour of wet sand, that walks sideways with one big claw raised",
        xp_value: 3,
        rank: 2,
        family: "aquatic",
        habits: "Comes out of its burrow on the crab beach when the tide goes out, and pinches whatever steps near it",
        traits: ["shell"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 80, attack: 16, agility: 14, dexterity: 18, intuition: 10, magic: 0, attack_speed: 0.9, defense: 4, magic_resistance: 6},
        loot_list: [
            {item_name: "Crab meat", chance: 0.2},
            {item_name: "Crab chitin", chance: 0.05},
        ],
    });
    enemy_templates["Rock gull"] = new Enemy({
        name: "Rock gull",
        description: "A big grey-backed gull with a red spot on its beak and no fear of people, least of all of those near its eggs",
        xp_value: 5,
        rank: 3,
        family: "bird",
        habits: "Nests on the rocks north of the hamlet, and dives at the heads of anyone who climbs them",
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 160, attack: 24, agility: 50, dexterity: 36, intuition: 30, magic: 0, attack_speed: 1.4, defense: 7, magic_resistance: 6},
        loot_list: [
            {item_name: "Gull feather", chance: 0.05},
        ],
    });
    enemy_templates["Cliff fox"] = new Enemy({
        name: "Cliff fox",
        description: "A lean red fox with a white chest, that lives on gull eggs and on whatever the fishermen leave unguarded",
        xp_value: 8,
        rank: 4,
        family: "beast",
        habits: "Hides in the grass on top of the gull rocks, and jumps out at whoever comes up the path",
        traits: ["ambush"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 280, attack: 42, agility: 60, dexterity: 50, intuition: 45, magic: 0, attack_speed: 1.3, defense: 18, magic_resistance: 10},
        loot_list: [
            {item_name: "Fox pelt", chance: 0.1},
        ],
    });
    enemy_templates["Wrecker lookout"] = new Enemy({
        name: "Wrecker lookout",
        description: "A young wrecker with a lantern, a cudgel and a whistle, posted to watch the sea for ships, and the path for nosy fishermen",
        xp_value: 10,
        rank: 5,
        family: "human",
        habits: "Keeps watch over the old cellar under the cliff, where the wreckers hide what the sea brings them, and whistles for the others",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 430, attack: 52, agility: 50, dexterity: 60, intuition: 50, magic: 0, attack_speed: 1.1, defense: 23, magic_resistance: 12},
        loot_list: [
            {item_name: "Stolen goods", chance: 0.1},
            {item_name: "Sea glass", chance: 0.1},
        ],
    });
    enemy_templates["Bull seal"] = new Enemy({
        name: "Bull seal",
        description: "A grey seal as heavy as three men, with a scarred neck and a roar that carries across the skerry",
        xp_value: 15,
        rank: 6,
        family: "aquatic",
        habits: "Rules the seal skerry off the hamlet, and charges anything that comes near its cows, angrier with every wound",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 650, attack: 62, agility: 30, dexterity: 50, intuition: 35, magic: 0, attack_speed: 0.9, defense: 30, magic_resistance: 12},
        loot_list: [
            {item_name: "Animal fat", chance: 0.3},
            {item_name: "Seal pelt", chance: 0.1},
        ],
    });
}

export default { enemies };
