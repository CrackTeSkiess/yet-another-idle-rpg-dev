"use strict";

/*
    creatures of the Underdeep (docs/world.md, W11; the region is in data/regions/underdeep.js): classes B to S, inside the stat bands of their
    ranks (monster_classes.js), about as many below the class medians as above; the Thing below is the region's guardian (S+)

    the Fungal forest (B: crawlers, shamblers that grow back, stalkers), the Underground sea (A: eels, glass-shelled crabs, anglers whose lure
    is a spell), the Crystal galleries (A: stalkers that hide among their own reflections, golems of living crystal), the Eldritch fault (S−:
    what lives in the crack in the world) and the Abyssal stair (S: its sentinels, the choir, and the maw at the bottom); the Stir brings more
    of some of them out (spawn entries with stir: "stirring")
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //the Fungal forest (B)
    enemy_templates["Glowcap crawler"] = new Enemy({
        name: "Glowcap crawler",
        description: "A pale beetle as big as a dog, with a garden of little glowing mushrooms growing on its back, that grazes on the fungal forest and doesn't like to share",
        xp_value: 90,
        rank: 13,
        family: "insect",
        habits: "Grazes on the glowing caps of the fungal forest in herds, and charges what comes near the herd",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 3900, attack: 500, agility: 300, dexterity: 240, intuition: 120, magic: 0, attack_speed: 1.3, defense: 140, magic_resistance: 60},
        loot_list: [
            {item_name: "Glowcap", chance: 0.25},
        ],
    });
    enemy_templates["Spore shambler"] = new Enemy({
        name: "Spore shambler",
        description: "A mushroom as tall as a man, on legs of white roots, that shuffles through the fungal forest breathing out clouds of spores. Cut it, and it grows back",
        xp_value: 110,
        rank: 14,
        family: "fabled",
        habits: "Shuffles between the giant caps, and grows back what's cut off it, unless it's burnt",
        traits: ["regenerates"],
        size: enemy_sizes.MEDIUM,
        tags: ["living"],
        stats: {health: 7000, attack: 480, agility: 120, dexterity: 220, intuition: 100, magic: 0, attack_speed: 1.0, defense: 520, magic_resistance: 110},
        loot_list: [
            {item_name: "Shambler spores", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Spore cough", 10);
                return "You breathe in a cloud of the shambler's spores";
            }
        },
    });
    enemy_templates["Cave stalker"] = new Enemy({
        name: "Cave stalker",
        description: "A long, eyeless cat with grey velvet skin and ears like a bat's, that hunts the fungal forest by the sound of a heartbeat",
        xp_value: 130,
        rank: 15,
        family: "beast",
        habits: "Waits above the paths of the fungal forest, on the caps, and drops on what passes; when the deep stirs, they come out to hunt in numbers",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 9800, attack: 640, agility: 380, dexterity: 300, intuition: 260, magic: 0, attack_speed: 1.4, defense: 440, magic_resistance: 100},
        loot_list: [
            {item_name: "Stalker pelt", chance: 0.15},
        ],
    });

    //the Underground sea (A)
    enemy_templates["Cave eel"] = new Enemy({
        name: "Cave eel",
        description: "A white eel as thick as a man's leg and three times as long, with no eyes at all, that finds you in the black water by the ripples you make",
        xp_value: 150,
        rank: 16,
        family: "aquatic",
        habits: "Swims along the shore of the underground sea, and bites at anything that wades",
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 10200, attack: 700, agility: 320, dexterity: 280, intuition: 160, magic: 0, attack_speed: 1.3, defense: 660, magic_resistance: 220},
        loot_list: [
            {item_name: "Cave eel skin", chance: 0.15},
        ],
    });
    enemy_templates["Glasshell crab"] = new Enemy({
        //a shell: two thirds of the defense its band wants against blows, and its own magic resistance
        name: "Glasshell crab",
        description: "A crab as wide as a cart, with a shell of clear crystal through which you can see it breathe. The deep's water deposits crystal on everything, given time",
        xp_value: 150,
        rank: 16,
        family: "aquatic",
        habits: "Scuttles over the shingle of the underground sea, and pulls its legs under its crystal shell when struck",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11400, attack: 720, agility: 120, dexterity: 300, intuition: 100, magic: 0, attack_speed: 1.0, defense: 620, magic_resistance: 450},
        loot_list: [
            {item_name: "Glass shell", chance: 0.15},
        ],
    });
    enemy_templates["Lantern angler"] = new Enemy({
        //its lure is a spell: magic blows, and it drinks the spells cast at it (magic-resistant, combat_balance.js)
        name: "Lantern angler",
        description: "A fish as big as a boat, black and soft, all mouth, with a lantern of cold light on a stalk over its head. Look at the light too long, and you swim to it",
        xp_value: 220,
        rank: 17,
        family: "aquatic",
        habits: "Hangs in the black water off the shore with its lantern lit, and draws its prey in with it; when the deep stirs, they rise to the shallows",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        attack_damage_type: "magic",
        stats: {health: 15200, attack: 760, agility: 300, dexterity: 320, intuition: 300, magic: 0, attack_speed: 1.1, defense: 460, magic_resistance: 2400},
        loot_list: [
            {item_name: "Angler's lantern", chance: 0.12},
        ],
    });

    //the Crystal galleries (A)
    enemy_templates["Prism stalker"] = new Enemy({
        name: "Prism stalker",
        description: "A lean, glassy beast like a wolf cut out of crystal, that walks among its own reflections in the walls of the galleries. Which one is it? All of them, it seems",
        xp_value: 230,
        rank: 17,
        family: "fabled",
        habits: "Hunts in the crystal galleries, where every wall shows a dozen of it, and only one bites",
        traits: ["illusory"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "monster"],
        stats: {health: 14800, attack: 780, agility: 400, dexterity: 340, intuition: 300, magic: 0, attack_speed: 1.3, defense: 420, magic_resistance: 500},
        loot_list: [
            {item_name: "Prism shard", chance: 0.15},
        ],
    });
    enemy_templates["Crystal golem"] = new Enemy({
        //a shell: two thirds of the defense its band wants against blows
        name: "Crystal golem",
        description: "A giant of living deepcrystal that grew in the galleries over a thousand years, slow and patient, with a heart of light you can see beating through its chest",
        xp_value: 300,
        rank: 18,
        family: "construct",
        habits: "Stands in the crystal galleries as if it were part of them, until something chips at the walls",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 21000, attack: 880, agility: 100, dexterity: 260, intuition: 80, magic: 0, attack_speed: 0.8, defense: 560, magic_resistance: 700},
        loot_list: [
            {item_name: "Deepcrystal", chance: 0.3},
        ],
    });

    //the Eldritch fault (S−)
    enemy_templates["Many-eyed crawler"] = new Enemy({
        name: "Many-eyed crawler",
        description: "Something that crawls out of the fault on too many legs, with eyes opening and closing all over it, none of them where eyes should be. Looking back at it hurts",
        xp_value: 420,
        rank: 19,
        family: "eldritch",
        habits: "Crawls up out of the crack in the world, and waits in the dark of the fault with all its eyes open",
        traits: ["unnatural", "ambush"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 23000, attack: 820, agility: 380, dexterity: 400, intuition: 420, magic: 0, attack_speed: 1.2, defense: 600, magic_resistance: 700},
        loot_list: [
            {item_name: "Weeping eye", chance: 0.12},
        ],
    });
    enemy_templates["Whisperer in the rock"] = new Enemy({
        //a caster: its whispers are spells, and they muddle the mind
        name: "Whisperer in the rock",
        description: "A face in the wall of the fault, grey as the stone it's part of, that whispers to you in a voice you know. What it says, you won't remember, but you'll never forget it",
        xp_value: 420,
        rank: 19,
        family: "eldritch",
        habits: "Lives in the walls of the fault, and whispers; those who listen too long walk into the crack",
        traits: ["unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        attack_damage_type: "magic",
        stats: {health: 22400, attack: 760, agility: 260, dexterity: 380, intuition: 480, magic: 0, attack_speed: 1.0, defense: 560, magic_resistance: 1100},
        loot_list: [
            {item_name: "Whispering stone", chance: 0.12},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Whispers", 10);
                return "The whispers follow you into your own head";
            }
        },
    });

    //the Abyssal stair (S)
    enemy_templates["Abyssal sentinel"] = new Enemy({
        name: "Abyssal sentinel",
        description: "A statue of black stone as tall as two men, with no face, set on the landings of the stair by someone who built it before there were people. It still keeps the way",
        xp_value: 480,
        rank: 20,
        family: "construct",
        habits: "Stands on the landings of the Abyssal stair, and grows angrier the more it cracks",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 25000, attack: 900, agility: 200, dexterity: 420, intuition: 220, magic: 0, attack_speed: 0.9, defense: 780, magic_resistance: 500},
        loot_list: [
            {item_name: "Sentinel core", chance: 0.1},
        ],
    });
    enemy_templates["Hollow choir"] = new Enemy({
        //a caster: its song is a spell, and it drinks the strength of those who hear it
        name: "Hollow choir",
        description: "A cloud of pale, hollow-eyed faces that drifts up the stair singing a single note, the voices of everyone the deep ever took. The note never ends",
        xp_value: 480,
        rank: 20,
        family: "spirit",
        habits: "Drifts up and down the Abyssal stair, singing, and drinks the life of those who hear it",
        traits: ["unnatural", "drains"],
        size: enemy_sizes.LARGE,
        tags: ["spirit"],
        attack_damage_type: "magic",
        stats: {health: 23000, attack: 820, agility: 380, dexterity: 420, intuition: 480, magic: 0, attack_speed: 1.2, defense: 680, magic_resistance: 1200},
        loot_list: [
            {item_name: "Choir's echo", chance: 0.1},
        ],
    });
    enemy_templates["Abyssal maw"] = new Enemy({
        name: "Abyssal maw",
        description: "A mouth. That's all it is: a mouth as wide as the stair, ringed with grey teeth, at the end of a body that goes down further than the light. It heals as fast as you cut",
        xp_value: 560,
        rank: 21,
        family: "eldritch",
        habits: "Lies across the last flight of the stair, and closes its wounds as fast as they're made, unless they're burnt",
        traits: ["unnatural", "regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 29500, attack: 1180, agility: 260, dexterity: 460, intuition: 320, magic: 0, attack_speed: 0.9, defense: 840, magic_resistance: 700},
        loot_list: [
            {item_name: "Abyssal tooth", chance: 0.1},
        ],
    });

    enemy_templates["The Thing below"] = new Enemy({
        //the guardian of the Underdeep (docs/world.md, W11): "Fight the Thing below", after 3 clears of the lower stair, only while the deep stirs;
        //its mind presses on the hero's (unnatural), and it rages as it's hurt
        name: "The Thing below",
        description: "At the bottom of the Abyssal stair, where the stair stops and the dark goes on, something the size of a hill turns in its sleep. When the deep stirs, it's because "
                   + "the Thing below has dreamt. This time, it's awake",
        xp_value: 3500,
        rank: 21,
        family: "eldritch",
        habits: "Sleeps at the bottom of the world, and stirs; the deep moves when it does, and only then does it come up to the last landing",
        traits: ["unnatural", "enrages"],
        size: enemy_sizes.LARGE,
        tags: ["monster", "guardian"],
        attack_damage_type: "magic",
        stats: {health: 42000, attack: 1500, agility: 420, dexterity: 700, intuition: 600, magic: 0, attack_speed: 1.2, defense: 1000, magic_resistance: 1200},
        loot_list: [
            {item_name: "Abyssal tooth", chance: 1},
            {item_name: "Weeping eye", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Whispers", 20);
                return "The Thing below dreams at you, and for a moment you forget who you are";
            }
        },
        memory_note: {memory: "The Thing below", text: "bestiary thing below memory note"},
    });
}

export default { enemies };
