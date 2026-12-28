"use strict";

/*
    creatures of the Cinder reaches (docs/world.md, W12; the region is in data/regions/cinder_reaches.js): classes A to S, inside the stat bands
    of their ranks (monster_classes.js), about as many below the class medians as above; the Slag king is the region's guardian (S+)

    the Ashfall plain (A: hounds that run in the ash, beetles with shells of cinder, ashwings that come down when it falls), the Obsidian fields
    (A+: adders with glass fangs, golems of obsidian that put themselves back together), the Lava tubes (S−: worms and salamanders that live in
    the heat), the Caldera rim (S: drakes, wraiths of the burnt, and colossi of molten rock); fire doesn't hurt what lives in the lava (their
    own weaknesses), and the eruptions bring the salamanders up onto the rim (spawn entries with world_events)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //the Ashfall plain (A)
    enemy_templates["Ash hound"] = new Enemy({
        name: "Ash hound",
        description: "A lean grey dog with a coat the colour of ash and eyes like coals, that runs in packs across the plain and doesn't care how much falls on it",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Runs the Ashfall plain in packs, and hunts by smell through ash that blinds everything else; it's used to fire, and doesn't fear it",
        traits: ["pack"],
        weaknesses: {fire: "neutral"},
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 9600, attack: 700, agility: 360, dexterity: 300, intuition: 200, magic: 0, attack_speed: 1.5, defense: 620, magic_resistance: 160},
        loot_list: [
            {item_name: "Ash hound pelt", chance: 0.15},
        ],
    });
    enemy_templates["Cinder beetle"] = new Enemy({
        name: "Cinder beetle",
        description: "A beetle as big as a cart, with a shell of black cinder that's still warm, that digs through the ash for whatever the fire left behind",
        xp_value: 150,
        rank: 16,
        family: "insect",
        habits: "Ploughs through the ash of the plain and the fields for the roots the fire didn't reach; its shell has been through the fire, and fire doesn't bother it",
        traits: ["shell"],
        weaknesses: {fire: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11200, attack: 680, agility: 160, dexterity: 240, intuition: 120, magic: 0, attack_speed: 1.1, defense: 660, magic_resistance: 300},
        loot_list: [
            {item_name: "Cinder carapace", chance: 0.15},
        ],
    });
    enemy_templates["Ashwing"] = new Enemy({
        name: "Ashwing",
        description: "A huge black vulture with wings like torn smoke, that circles above the plain and comes down with the ash to eat what it has choked",
        xp_value: 165,
        rank: 17,
        family: "bird",
        habits: "Circles high over the plain on the hot air; when ash falls, they come down in numbers, and beat it into your face",
        traits: ["flying"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 13000, attack: 800, agility: 420, dexterity: 340, intuition: 260, magic: 0, attack_speed: 1.5, defense: 430, magic_resistance: 200},
        loot_list: [
            {item_name: "Ashwing feather", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Choking ash", 10);
                return "The ashwing beats a cloud of ash into your face";
            }
        },
    });

    //the Obsidian fields (A+)
    enemy_templates["Obsidian adder"] = new Enemy({
        name: "Obsidian adder",
        description: "A black snake as long as a cart, so glossy it looks wet, with fangs of volcanic glass that break off in the wound and keep cutting",
        xp_value: 170,
        rank: 17,
        family: "reptile",
        habits: "Lies among the black glass of the fields, where it can't be seen, and strikes at feet; its fangs break off in what it bites",
        traits: ["venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 14500, attack: 760, agility: 380, dexterity: 360, intuition: 220, magic: 0, attack_speed: 1.4, defense: 520, magic_resistance: 260},
        loot_list: [
            {item_name: "Obsidian fang", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Glass venom", 10);
                return "The adder's glass fang breaks off in the wound";
            }
        },
    });
    enemy_templates["Obsidian golem"] = new Enemy({
        name: "Obsidian golem",
        description: "A giant of black volcanic glass that the old smiths of the caldera made to guard their fields, and that still guards them. Break it, and it puts itself back together",
        xp_value: 190,
        rank: 18,
        family: "construct",
        habits: "Walks the fields its makers set it to walk; broken, its pieces crawl back together, once",
        traits: ["rises_again"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 19000, attack: 860, agility: 140, dexterity: 300, intuition: 160, magic: 0, attack_speed: 1.0, defense: 900, magic_resistance: 500},
        loot_list: [
            {item_name: "Golem heartstone", chance: 0.12},
            {item_name: "Obsidian", chance: 0.3},
        ],
    });

    //the Lava tubes (S−)
    enemy_templates["Magma worm"] = new Enemy({
        name: "Magma worm",
        description: "A worm as thick as a tree trunk, glowing red through the cracks of its skin, that swims through the lava of the tubes as a fish swims through water",
        xp_value: 210,
        rank: 19,
        family: "fabled",
        habits: "Swims through the lava of the tubes, and closes its own wounds with molten rock; the fire it lives in does nothing to it",
        traits: ["regenerates"],
        weaknesses: {fire: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 24500, attack: 820, agility: 220, dexterity: 320, intuition: 200, magic: 0, attack_speed: 1.2, defense: 600, magic_resistance: 600},
        loot_list: [
            {item_name: "Magma worm scale", chance: 0.12},
        ],
    });
    enemy_templates["Lava salamander"] = new Enemy({
        name: "Lava salamander",
        description: "A red lizard as long as a boat, too hot to touch, that crawls out of the lava with it still running off its back. When it's hurt, it burns hotter",
        xp_value: 215,
        rank: 19,
        family: "reptile",
        habits: "Basks in the lava of the tubes, and burns hotter as it's hurt; when the mountain erupts, they come up onto the caldera rim with the lava",
        traits: ["enrages"],
        weaknesses: {fire: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 22800, attack: 900, agility: 300, dexterity: 340, intuition: 220, magic: 0, attack_speed: 1.3, defense: 640, magic_resistance: 600},
        loot_list: [
            {item_name: "Salamander skin", chance: 0.12},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Cinder burns", 10);
                return "The salamander's touch leaves a burn";
            }
        },
    });

    //the Caldera rim (S)
    enemy_templates["Caldera drake"] = new Enemy({
        name: "Caldera drake",
        description: "A drake with scales like cooling lava, black with red between them, that nests on the rim of the caldera and dives through the smoke on what climbs it",
        xp_value: 240,
        rank: 20,
        family: "dragon",
        habits: "Nests on the rim, in the heat of the caldera, and dives out of the smoke on anything that comes up the slope",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 26000, attack: 1000, agility: 400, dexterity: 380, intuition: 260, magic: 0, attack_speed: 1.3, defense: 760, magic_resistance: 600},
        loot_list: [
            {item_name: "Caldera drake scale", chance: 0.12},
        ],
    });
    enemy_templates["Cinder wraith"] = new Enemy({
        name: "Cinder wraith",
        description: "The shape of someone who burned, made of hot ash and a red glow where a heart was, that drifts along the rim and reaches for the living with fire",
        xp_value: 240,
        rank: 20,
        family: "spirit",
        habits: "Drifts along the rim, where the old smiths' town burned; it burns what it touches with a fire that isn't there, and drinks what it burns. More of them walk when ash falls",
        traits: ["drains"],
        //a spirit of fire: the cold doesn't bite it as it bites other spirits
        weaknesses: {frost: "neutral"},
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        attack_damage_type: "magic",
        stats: {health: 23000, attack: 880, agility: 380, dexterity: 360, intuition: 320, magic: 0, attack_speed: 1.2, defense: 680, magic_resistance: 1000},
        loot_list: [
            {item_name: "Wraith ember", chance: 0.12},
        ],
    });
    enemy_templates["Molten colossus"] = new Enemy({
        name: "Molten colossus",
        description: "A giant of rock so hot it runs, that climbs out of the caldera with the heat and walks the rim, leaving puddles of fire where it treads",
        xp_value: 280,
        rank: 21,
        family: "construct",
        habits: "Climbs out of the caldera on the hottest days and walks the rim, and runs hotter, and harder, the more it's broken",
        traits: ["enrages"],
        //rock that runs: a blade cuts it as well as a hammer breaks it
        weaknesses: {sword: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 31000, attack: 1250, agility: 160, dexterity: 380, intuition: 200, magic: 0, attack_speed: 1.0, defense: 900, magic_resistance: 800},
        loot_list: [
            {item_name: "Molten core", chance: 0.1},
        ],
        on_hit: () => {
            if(Math.random() < 0.12) {
                add_active_effect("Cinder burns", 10);
                return "A splash of the colossus's molten rock catches you";
            }
        },
    });

    enemy_templates["The Slag king"] = new Enemy({
        //the guardian of the Cinder reaches (docs/world.md, W12): "Fight the Slag king", after 3 clears of the Caldera rim, for adventurers of
        //rank A; a crust of cooling slag over the fire (a shell), and he rages as it's broken
        name: "The Slag king",
        description: "The last king of the old smiths of the caldera, who walked into the lava rather than let it take his forge, and came back out of it as slag: a giant of black "
                   + "crust over a fire that never went out, with a hammer still in his hand",
        xp_value: 3600,
        rank: 21,
        family: "construct",
        habits: "Sits on the rim of the caldera, above the forge he gave his life for, and lets no one past; when his crust breaks, the fire under it comes out",
        traits: ["shell", "enrages"],
        //slag over fire: fire doesn't hurt him, and a blade bites the crust as well as anything
        weaknesses: {fire: "resists", sword: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["monster", "guardian"],
        stats: {health: 44000, attack: 1550, agility: 300, dexterity: 720, intuition: 500, magic: 0, attack_speed: 1.1, defense: 1000, magic_resistance: 900},
        loot_list: [
            {item_name: "Molten core", chance: 1},
            {item_name: "Golem heartstone", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Molten slag", 20);
                return "The Slag king's hammer splashes you with molten slag";
            }
        },
        memory_note: {memory: "The Slag king", text: "bestiary slag king memory note"},
    });
}

export default { enemies };
