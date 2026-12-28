"use strict";

/*
    creatures of Skyreach (docs/world.md, W13; the region is in data/regions/skyreach.js): classes A to S, inside the stat bands of their ranks
    (monster_classes.js), about as many below the class medians as above; the Thunder roc is the region's guardian (S+)

    the Drifting isles (A: kites that ride the gales, rams that leap between the rocks, rays that swim in the clouds, and the old sentinels of
    the isles' builders), the Storm crown (S−: shades of the storm, eels that swim in the lightning, drakes that come down with the gale), the
    Sunspire (S: golden wardens, seraphs of light that blows strike through, and the gilded eagles at its top); what lives in the lightning
    isn't hurt by it as its kin are (their own weaknesses), and the gales bring the kites, the shades and the drakes out (spawn entries with
    weather: {gale})
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //the Drifting isles (A)
    enemy_templates["Gale kite"] = new Enemy({
        name: "Gale kite",
        description: "A grey hawk with wings as long as a man is tall and a forked tail, that hangs still in the strongest wind and drops on whatever the wind shakes loose",
        xp_value: 150,
        rank: 16,
        family: "bird",
        habits: "Hunts in pairs and threes between the drifting isles, and rides the gales: more of them come out when one blows",
        traits: ["flying", "pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 9800, attack: 720, agility: 440, dexterity: 340, intuition: 240, magic: 0, attack_speed: 1.6, defense: 640, magic_resistance: 220},
        loot_list: [
            {item_name: "Stormfeather", chance: 0.25},
            {item_name: "Kite talon", chance: 0.15},
        ],
    });
    enemy_templates["Driftstone ram"] = new Enemy({
        name: "Driftstone ram",
        description: "A white ram with horns ringed like a tree, that leaps from one floating rock to the next across empty sky, and lands on whatever is standing there",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Grazes the moss of the drifting isles, and leaps across from a rock you didn't see onto the one you're standing on",
        traits: ["ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 11500, attack: 760, agility: 300, dexterity: 260, intuition: 150, magic: 0, attack_speed: 1.1, defense: 860, magic_resistance: 240},
        loot_list: [
            {item_name: "Driftstone horn", chance: 0.15},
        ],
    });
    enemy_templates["Cloud ray"] = new Enemy({
        name: "Cloud ray",
        description: "A ray as wide as a sail, grey as a cloud and nearly as thin, that swims through the air between the isles, with a long tail that stings",
        xp_value: 165,
        rank: 17,
        family: "aquatic",
        habits: "Swims through the clouds around the isles as its kin swim through the sea, and stings with a tail that numbs what it touches",
        traits: ["flying", "venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 14200, attack: 740, agility: 400, dexterity: 360, intuition: 260, magic: 0, attack_speed: 1.4, defense: 480, magic_resistance: 320},
        loot_list: [
            {item_name: "Cloud ray hide", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.18) {
                add_active_effect("Numbing sting", 10);
                return "The cloud ray's tail stings, and your arm goes numb";
            }
        },
    });
    enemy_templates["Windworn sentinel"] = new Enemy({
        name: "Windworn sentinel",
        description: "A statue of white stone that the builders of the isles set on their rocks to keep them, worn smooth by a thousand years of wind, which still turns to face whoever lands",
        xp_value: 190,
        rank: 18,
        family: "construct",
        habits: "Stands on the drifting isles where its makers set it, and walks when someone lands; the wind has worn its stone as hard as glass",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 19800, attack: 820, agility: 150, dexterity: 300, intuition: 160, magic: 0, attack_speed: 1.0, defense: 620, magic_resistance: 500},
        loot_list: [
            {item_name: "Windworn core", chance: 0.12},
        ],
    });

    //the Storm crown (S−)
    enemy_templates["Tempest shade"] = new Enemy({
        name: "Tempest shade",
        description: "A shape of grey storm with two cold lights for eyes, that comes out of the cloud over the crown and drifts against the wind, and the air goes cold and wrong around it",
        xp_value: 210,
        rank: 19,
        family: "spirit",
        habits: "Drifts out of the thundercloud over the Storm crown, more of them in a gale; the air around it goes wrong, and the lightning it's made of doesn't hurt it as it hurts other spirits",
        traits: ["unnatural"],
        //a spirit of the storm: lightning doesn't bite it as it bites other spirits
        weaknesses: {lightning: "neutral"},
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 22600, attack: 860, agility: 420, dexterity: 380, intuition: 300, magic: 0, attack_speed: 1.4, defense: 600, magic_resistance: 950},
        loot_list: [
            {item_name: "Shade essence", chance: 0.12},
        ],
    });
    enemy_templates["Thunder eel"] = new Enemy({
        name: "Thunder eel",
        description: "An eel as long as a rope bridge, blue and glowing, that swims through the storm over the crown as though it were water, and strikes with the lightning it swims in",
        xp_value: 215,
        rank: 19,
        family: "aquatic",
        habits: "Swims in the thundercloud of the Storm crown, and drinks its lightning; it doesn't fear lightning as the fish of the sea do",
        traits: ["flying"],
        //it swims in the lightning
        weaknesses: {lightning: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 23200, attack: 900, agility: 380, dexterity: 360, intuition: 240, magic: 0, attack_speed: 1.5, defense: 580, magic_resistance: 600},
        loot_list: [
            {item_name: "Thunder eel skin", chance: 0.12},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Thunderstruck", 10);
                return "The thunder eel's touch runs through you like lightning";
            }
        },
    });
    enemy_templates["Storm drake"] = new Enemy({
        name: "Storm drake",
        description: "A slate-grey drake with wings like torn cloud and white veins of light under its scales, that comes down out of the storm with the gale behind it",
        xp_value: 240,
        rank: 20,
        family: "dragon",
        habits: "Nests in the thundercloud over the crown, and comes down out of it with the gales, more of them the harder the wind blows",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 25600, attack: 990, agility: 420, dexterity: 380, intuition: 260, magic: 0, attack_speed: 1.3, defense: 740, magic_resistance: 650},
        loot_list: [
            {item_name: "Storm drake scale", chance: 0.12},
        ],
        on_hit: () => {
            if(Math.random() < 0.12) {
                add_active_effect("Thunderstruck", 10);
                return "The storm drake's claws crackle with lightning";
            }
        },
    });

    //the Sunspire (S)
    enemy_templates["Sunspire warden"] = new Enemy({
        name: "Sunspire warden",
        description: "A figure of golden metal, tall and thin, with a face like a closed sunflower, that the builders of the isles made to keep their tower. Broken, its pieces find each other again",
        xp_value: 240,
        rank: 20,
        family: "construct",
        habits: "Walks the halls of the Sunspire as it was made to, a thousand years after its makers left; broken, it puts itself back together, once",
        traits: ["rises_again"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 25000, attack: 940, agility: 200, dexterity: 360, intuition: 220, magic: 0, attack_speed: 1.0, defense: 780, magic_resistance: 750},
        loot_list: [
            {item_name: "Spire cog", chance: 0.12},
        ],
    });
    enemy_templates["Dawn seraph"] = new Enemy({
        name: "Dawn seraph",
        description: "A shape of light with six wings, made of the sun that comes through the Sunspire's glass, that sings as it fights. You strike at it, and strike at its light on the wall",
        xp_value: 240,
        rank: 20,
        family: "spirit",
        habits: "Shines in the galleries of the Sunspire, and more of its light than itself is where you see it: blows strike its reflections",
        traits: ["illusory"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 23500, attack: 900, agility: 460, dexterity: 400, intuition: 340, magic: 0, attack_speed: 1.4, defense: 680, magic_resistance: 1000},
        loot_list: [
            {item_name: "Dawn mote", chance: 0.12},
        ],
    });
    enemy_templates["Gilded eagle"] = new Enemy({
        name: "Gilded eagle",
        description: "An eagle as big as a horse, with feathers of real gold that ring when it shakes them, that keeps watch on the top of the Sunspire for what nests there",
        xp_value: 280,
        rank: 21,
        family: "bird",
        habits: "Keeps watch on the open top of the Sunspire, and dives on anything that climbs to the nest",
        traits: ["flying"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 29000, attack: 1150, agility: 480, dexterity: 420, intuition: 300, magic: 0, attack_speed: 1.5, defense: 820, magic_resistance: 650},
        loot_list: [
            {item_name: "Gilded plume", chance: 0.1},
        ],
    });

    enemy_templates["The Thunder roc"] = new Enemy({
        //the guardian of Skyreach (docs/world.md, W13): "Fight the Thunder roc", after 3 clears of the upper Sunspire, for adventurers of rank A
        name: "The Thunder roc",
        description: "A bird as big as a ship, grey as a thundercloud, with lightning running through its feathers and eyes like two suns. When it beats its wings, the gales blow "
                   + "over all the isles",
        xp_value: 3600,
        rank: 21,
        family: "bird",
        habits: "Nests on the top of the Sunspire, and its wings are the gales of the isles; it fights harder the more it's hurt, and lightning is its own",
        traits: ["flying", "enrages"],
        //the storm's own bird: lightning doesn't hurt it
        weaknesses: {lightning: "resists"},
        size: enemy_sizes.LARGE,
        tags: ["living", "beast", "guardian"],
        stats: {health: 46000, attack: 1600, agility: 520, dexterity: 760, intuition: 520, magic: 0, attack_speed: 1.2, defense: 920, magic_resistance: 1000},
        loot_list: [
            {item_name: "Stormfeather", chance: 1},
            {item_name: "Gilded plume", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Roc's thunder", 20);
                return "The Thunder roc's wing strikes you with the lightning in it";
            }
        },
        memory_note: {memory: "The Thunder roc", text: "bestiary thunder roc memory note"},
    });
}

export default { enemies };
