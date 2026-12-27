"use strict";

/*
    creatures of Stillpeak cloister (docs/world.md, W6; the region is in data/regions/stillpeak.js): a monastery above the Mountain path
    where a life can begin, classes F to E, inside the stat bands of their ranks (monster_classes.js) and around the class medians
    (F 4 defense and 70 health, E 23 and 430), as many below them as above
*/

function enemies({enemy_templates, Enemy, enemy_sizes}) {
    enemy_templates["Snow hare"] = new Enemy({
        name: "Snow hare",
        description: "A white hare with black-tipped ears, all legs and nerves, that kicks hard when it can't run",
        xp_value: 1,
        rank: 1,
        family: "beast",
        habits: "Grazes on the hare fields below the cloister, and bolts at the first sound, unless it's cornered",
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 30, attack: 5, agility: 14, dexterity: 6, intuition: 8, magic: 0, attack_speed: 1.2, defense: 1, magic_resistance: 2},
        loot_list: [
            {item_name: "Snow hare pelt", chance: 0.1},
        ],
    });
    enemy_templates["Rock marmot"] = new Enemy({
        name: "Rock marmot",
        description: "A fat brown marmot with long yellow teeth, which whistles to its whole colony when it sees you",
        xp_value: 3,
        rank: 2,
        family: "beast",
        habits: "Lives in burrows under the boulders of the hare fields, and comes out with the rest of the colony",
        traits: ["pack"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 65, attack: 18, agility: 26, dexterity: 20, intuition: 18, magic: 0, attack_speed: 1.1, defense: 3, magic_resistance: 4},
        loot_list: [
            {item_name: "Animal fat", chance: 0.1},
        ],
    });
    enemy_templates["Wild goat"] = new Enemy({
        name: "Wild goat",
        description: "A shaggy brown billy goat with backswept horns, sure-footed on ledges you wouldn't dare to cross",
        xp_value: 5,
        rank: 3,
        family: "beast",
        habits: "Follows the goat trails above the cloister, and butts anyone off them, harder once it's hurt",
        traits: ["enrages"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 200, attack: 26, agility: 36, dexterity: 34, intuition: 26, magic: 0, attack_speed: 1.1, defense: 10, magic_resistance: 5},
        loot_list: [
            {item_name: "Goat meat", chance: 0.2},
            {item_name: "Mountain goat hide", chance: 0.05},
        ],
    });
    enemy_templates["Frost beetle"] = new Enemy({
        name: "Frost beetle",
        description: "A beetle as big as a cat, with a shell the colour of old ice that is cold to the touch even in summer",
        xp_value: 8,
        rank: 4,
        family: "insect",
        habits: "Feeds on the frozen stores of the ice cellar under the cloister, and huddles under its shell when struck",
        traits: ["shell"],
        size: enemy_sizes.SMALL,
        tags: ["living", "insect"],
        stats: {health: 300, attack: 40, agility: 30, dexterity: 45, intuition: 25, magic: 0, attack_speed: 0.9, defense: 13, magic_resistance: 15},
        loot_list: [
            {item_name: "Frost beetle shell", chance: 0.1},
        ],
    });
    enemy_templates["Pass wolf"] = new Enemy({
        name: "Pass wolf",
        description: "A grey wolf with a thick winter coat, one of the pack that follows the pilgrims up the pass to the cloister",
        xp_value: 10,
        rank: 5,
        family: "beast",
        habits: "Hunts in a pack along the wolf pass, between the cloister and the mountain path",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 430, attack: 50, agility: 70, dexterity: 60, intuition: 50, magic: 0, attack_speed: 1.3, defense: 23, magic_resistance: 10},
        loot_list: [
            {item_name: "Wolf pelt", chance: 0.1},
            {item_name: "Wolf fang", chance: 0.1},
        ],
    });
    enemy_templates["Rime spirit"] = new Enemy({
        name: "Rime spirit",
        description: "A shape of frost and breath in the dark of the ice cellar, which whispers in the voice of a monk who died there of cold",
        xp_value: 15,
        rank: 6,
        family: "spirit",
        habits: "Haunts the deepest room of the ice cellar; its cold works on the mind before the body, unless the mind is strong",
        traits: ["unnatural"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 560, attack: 60, agility: 60, dexterity: 60, intuition: 70, magic: 0, attack_speed: 1.1, defense: 26, magic_resistance: 60},
        attack_damage_type: "magic",
        loot_list: [
            {item_name: "Rime shard", chance: 0.1},
        ],
    });
}

export default { enemies };
