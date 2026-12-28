"use strict";

/*
    creatures of the Scattered isles (docs/world.md, W8; the region is in data/regions/scattered_isles.js): classes B and A, inside the stat
    bands of their ranks (monster_classes.js) and around the class medians, about as many below them as above; the Maw is the region's
    guardian (A+)

    the shallows of Turtleback isle and the Coral shelf under them (B, the shelf is under water), Thunderhead isle in its endless storm (A:
    creatures of the lightning), the wreckers of the atoll (A), and the Sunken temple, deep under the sea (A+)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //class B: Turtleback shallows
    enemy_templates["Reef shark"] = new Enemy({
        name: "Reef shark",
        description: "A grey shark as long as a boat, with a white tip on every fin, that circles the reefs of Turtleback isle",
        xp_value: 60,
        rank: 13,
        family: "aquatic",
        habits: "Patrols the edge of the shallows where the reef drops away, and comes in to the beach at dusk, when the fish do",
        traits: ["ambush"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 4200, attack: 620, agility: 240, dexterity: 200, intuition: 120, magic: 0, attack_speed: 1.3, defense: 120, magic_resistance: 40},
        loot_list: [
            {item_name: "Shark fin", chance: 0.15},
        ],
    });
    enemy_templates["Glass jelly"] = new Enemy({
        name: "Glass jelly",
        description: "A jellyfish so clear that you only see it by the shadow it casts on the sand, trailing threads as long as a street",
        xp_value: 60,
        rank: 13,
        family: "aquatic",
        habits: "Drifts into the shallows with the warm currents, in swarms, and stings whatever brushes its threads",
        traits: ["venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 3600, attack: 440, agility: 120, dexterity: 220, intuition: 80, magic: 0, attack_speed: 1.4, defense: 60, magic_resistance: 60},
        loot_list: [
            {item_name: "Jelly silk", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Jelly sting", 10);
                return "The glass jelly's threads wrap around your arm and burn";
            }
        },
    });
    enemy_templates["Bloodtongue monitor"] = new Enemy({
        name: "Bloodtongue monitor",
        description: "A lizard as long as a canoe, with a forked red tongue and a bite that festers, that suns itself on the beaches of the isles",
        xp_value: 80,
        rank: 14,
        family: "reptile",
        habits: "Lies on the warm sand above the shallows, and follows a wounded prey for days, until its bite has done the work",
        traits: ["venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 7000, attack: 560, agility: 180, dexterity: 220, intuition: 100, magic: 0, attack_speed: 1.1, defense: 520, magic_resistance: 120},
        loot_list: [
            {item_name: "Monitor hide", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Festering bite", 15);
                return "The monitor's bite festers at once";
            }
        },
    });

    //class B: the Coral shelf (under water)
    enemy_templates["Coral serpent"] = new Enemy({
        name: "Coral serpent",
        description: "A sea snake banded in red and white like the coral it hides in, as thick as an arm and twice as long as a man",
        xp_value: 80,
        rank: 14,
        family: "reptile",
        habits: "Waits in the branches of the Coral shelf, as still as the coral itself, and strikes at whatever swims past",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 6200, attack: 470, agility: 260, dexterity: 260, intuition: 120, magic: 0, attack_speed: 1.5, defense: 460, magic_resistance: 150},
        loot_list: [
            {item_name: "Red coral", chance: 0.1},
        ],
    });
    enemy_templates["Clamjaw"] = new Enemy({
        //a shell: blows see its defense ×1.5 (540)
        name: "Clamjaw",
        description: "A clam as big as a cart, with a shell ridged like a wave and a lip lined with teeth. Divers say the old ones hold a pearl as big as a fist",
        xp_value: 100,
        rank: 15,
        family: "aquatic",
        habits: "Sits on the floor of the Coral shelf with its shell open, and snaps shut on anything that comes close to look",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11000, attack: 560, agility: 60, dexterity: 160, intuition: 50, magic: 0, attack_speed: 0.8, defense: 360, magic_resistance: 300},
        loot_list: [
            {item_name: "Seed pearl", chance: 0.3},
            {item_name: "Sea pearl", chance: 0.05},
        ],
    });
    enemy_templates["Reef siren"] = new Enemy({
        name: "Reef siren",
        description: "A woman to the waist and a fish below it, with eyes like a cat's and a song that you hear in your bones rather than your ears",
        xp_value: 100,
        rank: 15,
        family: "fabled",
        habits: "Sings from the edge of the Coral shelf, more at night than by day, and the drowned she leaves lie in the coral with a smile",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "monster"],
        attack_damage_type: "magic",
        stats: {health: 9500, attack: 600, agility: 280, dexterity: 260, intuition: 300, magic: 0, attack_speed: 1.1, defense: 420, magic_resistance: 400},
        loot_list: [
            {item_name: "Siren scale", chance: 0.1},
        ],
    });

    //class A: Thunderhead isle (always under a storm)
    enemy_templates["Thunderwing"] = new Enemy({
        name: "Thunderwing",
        description: "A bird as big as a horse, with black feathers that crackle and eyes like two sparks. Where it beats its wings, the thunder rolls",
        xp_value: 150,
        rank: 16,
        family: "bird",
        habits: "Nests on the crags of Thunderhead isle, and rides the storm that never leaves it, striking at anything that climbs",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        attack_damage_type: "magic",
        stats: {health: 10000, attack: 720, agility: 420, dexterity: 320, intuition: 260, magic: 0, attack_speed: 1.3, defense: 650, magic_resistance: 500},
        loot_list: [
            {item_name: "Storm feather", chance: 0.12},
        ],
    });
    enemy_templates["Stormhorn ram"] = new Enemy({
        name: "Stormhorn ram",
        description: "A black ram with horns that curl three times and draw the lightning down, so that it charges in a shower of sparks",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Grazes the wet grass of Thunderhead's heights with its flock, and grows wilder with every blow it takes",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11500, attack: 760, agility: 220, dexterity: 260, intuition: 150, magic: 0, attack_speed: 1.0, defense: 800, magic_resistance: 200},
        loot_list: [
            {item_name: "Stormhorn", chance: 0.12},
        ],
    });
    enemy_templates["Squall wraith"] = new Enemy({
        name: "Squall wraith",
        description: "A grey shape in the rain, with arms of wind and a face like a sailor's, that howls as the squalls do",
        xp_value: 200,
        rank: 17,
        family: "spirit",
        habits: "Comes out of the storm over Thunderhead isle, more often at night, and they say each one was a sailor the isle drowned",
        traits: ["flying", "unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["spirit"],
        attack_damage_type: "magic",
        stats: {health: 16900, attack: 700, agility: 380, dexterity: 300, intuition: 320, magic: 0, attack_speed: 1.2, defense: 450, magic_resistance: 1000},
        loot_list: [
            {item_name: "Storm feather", chance: 0.08},
        ],
    });

    //class A: Wrecker's atoll
    enemy_templates["Atoll corsair"] = new Enemy({
        name: "Atoll corsair",
        description: "A pirate of the atoll, tanned black, with a cutlass, a boarding axe and a grin with more gold than teeth in it",
        xp_value: 150,
        rank: 16,
        family: "human",
        habits: "Lights false beacons on the atoll on stormy nights, and comes down to the wrecks with the rest of the crew to finish what the reef started",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 10500, attack: 700, agility: 260, dexterity: 300, intuition: 200, magic: 0, attack_speed: 1.2, defense: 700, magic_resistance: 250},
        loot_list: [
            {item_name: "Corsair's plunder", chance: 0.1},
        ],
    });
    enemy_templates["Corsair sea-witch"] = new Enemy({
        name: "Corsair sea-witch",
        description: "A woman in a coat of fish scales with knotted cords in her hair, who sells the corsairs their winds and curses their prey",
        xp_value: 200,
        rank: 17,
        family: "human",
        habits: "Sits by the wreckers' fires and calls the storms down on the ships they want, and drinks the strength of whoever comes for her",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        attack_damage_type: "magic",
        stats: {health: 16800, attack: 640, agility: 240, dexterity: 280, intuition: 360, magic: 0, attack_speed: 1.0, defense: 420, magic_resistance: 700},
        loot_list: [
            {item_name: "Corsair's plunder", chance: 0.12},
            {item_name: "Siren scale", chance: 0.05},
        ],
    });

    //class A: the Sunken temple (deep under water)
    enemy_templates["Drowned acolyte"] = new Enemy({
        name: "Drowned acolyte",
        description: "A priest of the sea in green robes that float about him, his face white and swollen, who still sings the drowned god's hymns",
        xp_value: 150,
        rank: 16,
        family: "undead",
        habits: "Keeps the steps and the nave of the Sunken temple, and gets up again once if it's knocked down, the way the tide comes back",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 9500, attack: 680, agility: 160, dexterity: 240, intuition: 160, magic: 0, attack_speed: 1.0, defense: 620, magic_resistance: 400},
        loot_list: [
            {item_name: "Drowned gold", chance: 0.08},
        ],
    });
    enemy_templates["Coral golem"] = new Enemy({
        //a shell: blows see its defense ×1.5 (540)
        name: "Coral golem",
        description: "A temple guardian of stone that the sea has grown over with coral for a thousand years, until there is more coral than stone",
        xp_value: 200,
        rank: 17,
        family: "construct",
        habits: "Stands in the niches of the Sunken temple, and only moves to crush whoever comes in without the drowned god's blessing",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["inanimate", "construct"],
        stats: {health: 17000, attack: 780, agility: 90, dexterity: 220, intuition: 100, magic: 0, attack_speed: 0.8, defense: 360, magic_resistance: 350},
        loot_list: [
            {item_name: "Red coral", chance: 0.5},
        ],
    });
    enemy_templates["Deep priestess"] = new Enemy({
        name: "Deep priestess",
        description: "The high priestess of the drowned god, crowned with pearls, her hair floating like weed. Her voice carries under water as no voice should",
        xp_value: 250,
        rank: 18,
        family: "undead",
        habits: "Keeps the sanctum of the Sunken temple and the whirlpool above it, and feeds the god's beast with the warmth of the living",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        attack_damage_type: "magic",
        stats: {health: 19500, attack: 860, agility: 240, dexterity: 320, intuition: 380, magic: 0, attack_speed: 1.0, defense: 780, magic_resistance: 900},
        loot_list: [
            {item_name: "Drowned gold", chance: 0.15},
            {item_name: "Sea pearl", chance: 0.08},
        ],
    });
    enemy_templates["The Maw"] = new Enemy({
        //the guardian of the Scattered isles (docs/world.md, W8): "Fight the Maw", after 3 clears of the Drowned sanctum
        name: "The Maw",
        description: "At the bottom of the whirlpool, a mouth as wide as a harbour, ringed with teeth, that the drowned god's priests fed for a thousand years. "
                   + "The sea itself turns around it",
        xp_value: 1200,
        rank: 18,
        family: "aquatic",
        habits: "Lies under the whirlpool above the Sunken temple, and swallows the sea and all it holds, and its wounds close as fast as the water",
        traits: ["regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "guardian"],
        stats: {health: 32000, attack: 1000, agility: 260, dexterity: 400, intuition: 300, magic: 0, attack_speed: 0.9, defense: 1100, magic_resistance: 600},
        loot_list: [
            {item_name: "Black pearl", chance: 1},
            {item_name: "Drowned gold", chance: 1},
        ],
        memory_note: {memory: "The Maw", text: "bestiary maw memory note"},
    });
}

export default { enemies };
