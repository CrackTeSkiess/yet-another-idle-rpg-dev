"use strict";

/*
    creatures of Frostmarch (docs/world.md, W9; the region is in data/regions/frostmarch.js): classes B and A, inside the stat bands of
    their ranks (monster_classes.js) and around the class medians, about as many below them as above; the Frostback is the region's
    guardian (A+)

    the Glacier tongue and the Ice caves under it (B), the Tundra and its herds (A: elk in spring and summer, mammoths in autumn and winter,
    so neither can be farmed all year), the Aurora fields (A, at night: creatures of the lights), the Barrow of the old kings (A, undead) and
    the Frozen grotto (A); the beasts of the cold shrug off frost, and most of them fear fire (enemy_weaknesses.js)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //class B: the Glacier tongue and the Ice caves
    enemy_templates["Snow lynx"] = new Enemy({
        name: "Snow lynx",
        description: "A big grey cat with tufted ears and paws as wide as snowshoes, white in winter and grey in summer, that you only see when it jumps",
        xp_value: 60,
        rank: 13,
        family: "beast",
        habits: "Lies flat in the snow along the crevasses of the glacier, and waits for whatever comes close enough",
        traits: ["ambush"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 4000, attack: 640, agility: 320, dexterity: 240, intuition: 140, magic: 0, attack_speed: 1.5, defense: 150, magic_resistance: 40},
        loot_list: [
            {item_name: "Frostfur", chance: 0.12},
        ],
    });
    enemy_templates["Rime beetle"] = new Enemy({
        //a shell: blows see its defense ×1.5 (195)
        name: "Rime beetle",
        description: "A beetle as big as a dog, its shell crusted with frost, that chews the rime-iron out of the rock with jaws like a miner's pick",
        xp_value: 60,
        rank: 13,
        family: "insect",
        habits: "Burrows into the veins of rime-iron beside the glacier, and its belly is often full of ore",
        traits: ["shell"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 4400, attack: 460, agility: 90, dexterity: 180, intuition: 60, magic: 0, attack_speed: 1.0, defense: 130, magic_resistance: 100},
        loot_list: [
            {item_name: "Rime-iron ore", chance: 0.2},
        ],
    });
    enemy_templates["Tundra wolf"] = new Enemy({
        name: "Tundra wolf",
        description: "A long-legged white wolf of the north, bigger than any wolf of the forests, that runs for days behind the herds",
        xp_value: 80,
        rank: 14,
        family: "beast",
        habits: "Follows the herds across the tundra in packs of a dozen, and takes whatever falls behind them, hunter or elk",
        traits: ["pack"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 6600, attack: 520, agility: 280, dexterity: 240, intuition: 140, magic: 0, attack_speed: 1.3, defense: 470, magic_resistance: 100},
        loot_list: [
            {item_name: "Frostfur", chance: 0.12},
        ],
    });
    enemy_templates["Icicle bat"] = new Enemy({
        name: "Icicle bat",
        description: "A bat with wings of frosted skin and fangs as clear as icicles, that hangs in clusters under the ice bridges",
        xp_value: 80,
        rank: 14,
        family: "beast",
        habits: "Roosts under the ice of the glacier and in the dark of caves and barrows, and drops on whatever passes beneath",
        traits: ["flying"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 7000, attack: 480, agility: 360, dexterity: 280, intuition: 120, magic: 0, attack_speed: 1.6, defense: 460, magic_resistance: 90},
        loot_list: [
            {item_name: "Rime fang", chance: 0.15},
        ],
    });
    enemy_templates["Ice troll"] = new Enemy({
        name: "Ice troll",
        description: "A troll with blue-white skin as cold as the ice it sleeps in, and wounds that close with frost as fast as you make them",
        xp_value: 100,
        rank: 15,
        family: "fabled",
        habits: "Dens in the Ice caves under the glacier, and comes out to hunt in the worst weather; fire stops its wounds closing",
        traits: ["regenerates"],
        weaknesses: {fire: "weak"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 11500, attack: 620, agility: 140, dexterity: 200, intuition: 100, magic: 0, attack_speed: 0.9, defense: 420, magic_resistance: 140},
        loot_list: [
            {item_name: "Troll blood", chance: 0.2},
        ],
    });

    //class A: the Tundra (the herds by season)
    enemy_templates["Rime elk"] = new Enemy({
        //only in spring and summer (the Tundra's spawn table)
        name: "Rime elk",
        description: "An elk as tall as a horse at the shoulder, with antlers frosted white, that the herds of the tundra follow north in the warm months",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Grazes the lichen of the tundra in great herds in spring and summer, and goes south before the snows; the bulls defend the herd together",
        traits: ["pack"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 10500, attack: 700, agility: 300, dexterity: 260, intuition: 160, magic: 0, attack_speed: 1.1, defense: 750, magic_resistance: 200},
        loot_list: [
            {item_name: "Elk antler", chance: 0.12},
            {item_name: "Frostfur", chance: 0.1},
        ],
    });
    enemy_templates["Tusked mammoth"] = new Enemy({
        //only in autumn and winter (the Tundra's spawn table)
        name: "Tusked mammoth",
        description: "A mammoth of the north, shaggy and huge, with tusks that curl back on themselves, that comes down onto the tundra when the snows do",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Crosses the tundra in autumn and winter, the herd's old ones in front, and grows wild with every wound",
        traits: ["enrages"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11800, attack: 780, agility: 120, dexterity: 220, intuition: 120, magic: 0, attack_speed: 0.8, defense: 950, magic_resistance: 250},
        loot_list: [
            {item_name: "Mammoth ivory", chance: 0.12},
            {item_name: "Frostfur", chance: 0.15},
        ],
    });
    enemy_templates["Snow bear"] = new Enemy({
        name: "Snow bear",
        description: "A white bear twice the height of a man when it stands, with a black nose and black claws, that you see only when it rises out of the snow",
        xp_value: 200,
        rank: 17,
        family: "beast",
        habits: "Digs itself into the snow beside the herds' tracks, and comes up under whatever follows them",
        traits: ["ambush"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 16900, attack: 820, agility: 200, dexterity: 240, intuition: 140, magic: 0, attack_speed: 1.0, defense: 560, magic_resistance: 200},
        loot_list: [
            {item_name: "Frostfur", chance: 0.25},
        ],
    });
    enemy_templates["Frost giant"] = new Enemy({
        name: "Frost giant",
        description: "A giant with a beard of icicles and skin as blue as the glacier, who walks the tundra with a club of black ice and a rime-iron collar",
        xp_value: 250,
        rank: 18,
        family: "fabled",
        habits: "Wanders the tundra alone, far from the herds, and the hunters say each one was a king of the march before the barrows",
        traits: ["enrages"],
        weaknesses: {fire: "weak", frost: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 21000, attack: 900, agility: 140, dexterity: 260, intuition: 160, magic: 0, attack_speed: 0.8, defense: 880, magic_resistance: 300},
        loot_list: [
            {item_name: "Rime-iron ingot", chance: 0.15},
        ],
    });

    //class A: the Aurora fields (at night)
    enemy_templates["Aurora wisp"] = new Enemy({
        name: "Aurora wisp",
        description: "A ribbon of green and violet light that has come down from the sky and walks on the snow, singing in a voice like frost on glass",
        xp_value: 150,
        rank: 16,
        family: "spirit",
        habits: "Dances on the Aurora fields under the northern lights, only at night, and in the long night of midwinter it roams the whole march",
        traits: ["flying", "unnatural"],
        weaknesses: {frost: "resists", fire: "weak"},
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        attack_damage_type: "magic",
        stats: {health: 9600, attack: 680, agility: 400, dexterity: 320, intuition: 320, magic: 0, attack_speed: 1.3, defense: 620, magic_resistance: 900},
        loot_list: [
            {item_name: "Aurora mote", chance: 0.1},
        ],
    });
    enemy_templates["Aurora drake"] = new Enemy({
        name: "Aurora drake",
        description: "A long, thin dragon whose scales are as clear as ice, so that the northern lights shine through it, and whose breath is cold light",
        xp_value: 200,
        rank: 17,
        family: "dragon",
        habits: "Flies low over the Aurora fields at night, hunting the wisps, and comes down more often in the long night",
        traits: ["flying"],
        weaknesses: {frost: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        attack_damage_type: "magic",
        stats: {health: 16200, attack: 720, agility: 360, dexterity: 300, intuition: 300, magic: 0, attack_speed: 1.1, defense: 600, magic_resistance: 700},
        loot_list: [
            {item_name: "Aurora mote", chance: 0.15},
        ],
    });

    //class A: the Barrow of the old kings
    enemy_templates["Barrow guard"] = new Enemy({
        name: "Barrow guard",
        description: "A warrior of the old kings in rusted scale, his face a blue skull under a helmet with wings, who still stands his watch at the king's door",
        xp_value: 150,
        rank: 16,
        family: "undead",
        habits: "Keeps the halls of the Barrow of the old kings, and gets up again once if it's cut down, to finish its watch",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 10800, attack: 740, agility: 150, dexterity: 240, intuition: 140, magic: 0, attack_speed: 1.0, defense: 800, magic_resistance: 400},
        loot_list: [
            {item_name: "Barrow silver", chance: 0.1},
        ],
    });
    enemy_templates["Barrow wight"] = new Enemy({
        name: "Barrow wight",
        description: "One of the old kings of the march, a crowned shadow with eyes like two cold stars, whose touch takes the warmth out of you",
        xp_value: 200,
        rank: 17,
        family: "undead",
        habits: "Sits on its throne deep in the Barrow of the old kings, and drinks the warmth of the living to stay a little less dead",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        attack_damage_type: "magic",
        stats: {health: 16600, attack: 660, agility: 220, dexterity: 280, intuition: 340, magic: 0, attack_speed: 1.0, defense: 480, magic_resistance: 600},
        loot_list: [
            {item_name: "Barrow silver", chance: 0.12},
        ],
    });

    //class A: the Frozen grotto (under the hermit's isle)
    enemy_templates["Ice wyrm"] = new Enemy({
        name: "Ice wyrm",
        description: "A wingless dragon as long as a street, white and blue, that slept a thousand years in the ice under the lake. Its breath freezes the blood",
        xp_value: 250,
        rank: 18,
        family: "dragon",
        habits: "Coils in the Frozen grotto at the bottom of the lake, and breathes a cold that bites into the flesh and stays there",
        traits: ["venomous"],
        weaknesses: {frost: "resists", fire: "weak"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 20500, attack: 860, agility: 240, dexterity: 300, intuition: 220, magic: 0, attack_speed: 1.0, defense: 850, magic_resistance: 500},
        loot_list: [
            {item_name: "Ice wyrm scale", chance: 0.12},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Frostbite", 15);
                return "The ice wyrm's breath freezes your skin, and the cold stays in it";
            }
        },
    });

    enemy_templates["The Frostback"] = new Enemy({
        //the guardian of Frostmarch (docs/world.md, W9): "Fight the Frostback", after 3 clears of the Barrow of the old kings; a shell (two
        //thirds of its defense, ×1.5 against blows) that enrages as it's broken
        name: "The Frostback",
        description: "A beast as big as a hill, with a back of ice like the flank of a glacier, that the old kings of the march kept asleep under the ice. "
                   + "Its breath is a blizzard",
        xp_value: 1200,
        rank: 18,
        family: "beast",
        habits: "Sleeps under the glacier, deep in the black ice; awake, it grows wilder with every crack in its back",
        traits: ["shell", "enrages"],
        weaknesses: {frost: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "guardian"],
        stats: {health: 34000, attack: 1000, agility: 160, dexterity: 380, intuition: 260, magic: 0, attack_speed: 0.8, defense: 700, magic_resistance: 700},
        loot_list: [
            {item_name: "Frostfur", chance: 1},
            {item_name: "Rime-iron ingot", chance: 1},
        ],
        memory_note: {memory: "The Frostback", text: "bestiary frostback memory note"},
    });
}

export default { enemies };
