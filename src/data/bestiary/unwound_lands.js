"use strict";

/*
    creatures of the Unwound lands (docs/world.md, W14; the region is in data/regions/unwound_lands.js): class S only, inside the stat bands of
    their ranks (monster_classes.js); the Unwinder is the region's guardian (S+), the last of the world

    the Fields of the last dawn (S−: moths that eat time, the echoes of hounds, a knight who still fights the battle of the last dawn, and
    tortoises older than the hills), the Broken orrery (S: the moons and the wardens of an orrery of the heavens, which still turns), the
    Hourglass foundry (S, S+: golems of sand and glass, the echoes of the founders who cast the hourglasses, and wraiths of the time that
    leaked out when the foundry broke)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //the Fields of the last dawn (S−)
    enemy_templates["Hourmoth"] = new Enemy({
        name: "Hourmoth",
        description: "A grey moth as big as a shield, with wings the colour of old sand, that feeds on the moments around a living thing. Where it settles, you feel older",
        xp_value: 210,
        rank: 19,
        family: "insect",
        habits: "Flutters over the Fields of the last dawn in clouds, and drinks the time out of whatever it touches; what it takes, it keeps",
        traits: ["flying", "drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 22800, attack: 820, agility: 480, dexterity: 380, intuition: 260, magic: 0, attack_speed: 1.6, defense: 600, magic_resistance: 700},
        loot_list: [
            {item_name: "Hourmoth wing", chance: 0.12},
            {item_name: "Aeon sand", chance: 0.2},
        ],
    });
    enemy_templates["Echo hound"] = new Enemy({
        name: "Echo hound",
        description: "A lean grey hound that runs a moment ahead of itself: you see it leap before it leaves the ground, and its echoes come after it, one by one",
        xp_value: 210,
        rank: 19,
        family: "beast",
        habits: "Hunts the Fields of the last dawn in packs that are mostly one hound and its echoes; it strikes from where it will be, not where it is",
        traits: ["pack", "ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 23500, attack: 880, agility: 460, dexterity: 380, intuition: 220, magic: 0, attack_speed: 1.4, defense: 640, magic_resistance: 380},
        loot_list: [
            {item_name: "Echo hound fang", chance: 0.12},
        ],
    });
    enemy_templates["Lingering knight"] = new Enemy({
        name: "Lingering knight",
        description: "A knight in armour the colour of dawn, dented and blackened, who fell on these fields in the battle of the last dawn and has gone on fighting it ever since",
        xp_value: 215,
        rank: 19,
        family: "undead",
        habits: "Fights the battle of the last dawn over and over on the fields where it was lost; struck down, it gets up again, because the battle isn't over",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead", "monster"],
        stats: {health: 22000, attack: 900, agility: 280, dexterity: 420, intuition: 260, magic: 0, attack_speed: 1.1, defense: 690, magic_resistance: 520},
        loot_list: [
            {item_name: "Dawn sigil", chance: 0.12},
        ],
    });
    enemy_templates["Aeon tortoise"] = new Enemy({
        name: "Aeon tortoise",
        description: "A tortoise as big as a cottage, with a shell of grey stone grown in rings like a tree's, one for every century. Moss and small trees grow on its back",
        xp_value: 230,
        rank: 20,
        family: "reptile",
        habits: "Grazes the edge of the fields so slowly that the dawn over them never finishes breaking; its shell has had ages to harden, and its wounds close in time",
        traits: ["shell", "regenerates"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 26500, attack: 760, agility: 140, dexterity: 300, intuition: 200, magic: 0, attack_speed: 0.9, defense: 500, magic_resistance: 900},
        loot_list: [
            {item_name: "Aeon shell", chance: 0.12},
            {item_name: "Aeon sand", chance: 0.25},
        ],
    });

    //the Broken orrery (S)
    enemy_templates["Brass moon"] = new Enemy({
        name: "Brass moon",
        description: "One of the moons of the broken orrery, a sphere of brass as big as a cart, engraved with the seas of a moon that doesn't exist, which still flies the path it was set on",
        xp_value: 235,
        rank: 20,
        family: "construct",
        habits: "Flies the orbit the orrery's makers gave it, around a sun that fell; whatever stands in its path is struck, and its brass is soft enough for a blade to bite",
        traits: ["flying"],
        //brass, not stone: a sword bites it as well as anything
        weaknesses: {sword: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 24000, attack: 980, agility: 460, dexterity: 400, intuition: 300, magic: 0, attack_speed: 1.4, defense: 720, magic_resistance: 820},
        loot_list: [
            {item_name: "Brass moon shard", chance: 0.12},
        ],
    });
    enemy_templates["Orrery warden"] = new Enemy({
        name: "Orrery warden",
        description: "A figure of brass and blue enamel with a clock for a face, made to wind the orrery and keep it turning, which still does, with a key as long as a spear",
        xp_value: 240,
        rank: 20,
        family: "construct",
        habits: "Winds the Broken orrery and keeps it turning, and strikes whatever might stop it; its plates have been mended so often that they turn a blow",
        traits: ["shell"],
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 26500, attack: 1000, agility: 180, dexterity: 360, intuition: 240, magic: 0, attack_speed: 1.0, defense: 500, magic_resistance: 900},
        loot_list: [
            {item_name: "Orrery gear", chance: 0.12},
        ],
    });

    //the Hourglass foundry (S, S+)
    enemy_templates["Sandglass golem"] = new Enemy({
        name: "Sandglass golem",
        description: "A golem of glass with sand running inside it, like an hourglass in the shape of a man. When its sand runs out, it turns itself over, and starts again",
        xp_value: 240,
        rank: 20,
        family: "construct",
        habits: "Works the halls of the Hourglass foundry as it was made to, long after the founders left; broken, it turns itself over once, and its sand runs again",
        traits: ["rises_again"],
        //glass, not stone: an edge cuts as well as a hammer breaks
        weaknesses: {sword: "neutral"},
        size: enemy_sizes.LARGE,
        tags: ["monster"],
        stats: {health: 25000, attack: 1050, agility: 160, dexterity: 340, intuition: 200, magic: 0, attack_speed: 0.9, defense: 780, magic_resistance: 700},
        loot_list: [
            {item_name: "Sandglass heart", chance: 0.12},
            {item_name: "Aeon sand", chance: 0.25},
        ],
    });
    enemy_templates["Founder's echo"] = new Enemy({
        name: "Founder's echo",
        description: "A man or a woman in a leather apron, or the memory of one: one of the founders who cast the hourglasses, still at their work, who turns from it to strike with the time they kept",
        xp_value: 280,
        rank: 21,
        family: "human",
        habits: "Works at the furnaces and the moulds of the foundry as on the day it broke; more of it is in the moment before and the moment after than in this one, so blows strike its echoes",
        traits: ["illusory"],
        attack_damage_type: "magic",
        size: enemy_sizes.MEDIUM,
        tags: ["living", "human"],
        stats: {health: 28500, attack: 1200, agility: 500, dexterity: 460, intuition: 380, magic: 0, attack_speed: 1.3, defense: 820, magic_resistance: 1200},
        loot_list: [
            {item_name: "Founder's seal", chance: 0.1},
        ],
    });
    enemy_templates["Aeon wraith"] = new Enemy({
        name: "Aeon wraith",
        description: "A shape of sand that won't fall, with the lights of a thousand moments in it, made of the time that leaked out of the foundry when it broke",
        xp_value: 285,
        rank: 21,
        family: "spirit",
        habits: "Drifts over the casting floor of the foundry and feeds on the moments of the living; the air goes wrong around it, and what it drinks, it keeps",
        traits: ["drains", "unnatural"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit"],
        stats: {health: 29500, attack: 1250, agility: 480, dexterity: 440, intuition: 340, magic: 0, attack_speed: 1.3, defense: 860, magic_resistance: 1100},
        loot_list: [
            {item_name: "Wraith sand", chance: 0.1},
            {item_name: "Aeon sand", chance: 0.3},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Lost moments", 10);
                return "The aeon wraith passes through you, and takes a few moments with it";
            }
        },
    });

    enemy_templates["The Unwinder"] = new Enemy({
        //the guardian of the Unwound lands (docs/world.md, W14): "Fight the Unwinder", after the founder's "why", for adventurers of rank A
        name: "The Unwinder",
        description: "A shape of black glass and running sand as tall as the foundry's furnace, with no face, only a crack from top to bottom through which the hours pour out. "
                   + "Wherever it goes, time comes undone",
        xp_value: 4000,
        rank: 21,
        family: "eldritch",
        habits: "Was born in the foundry the day the great hourglass cracked, and has been unwinding the hours of the world ever since; struck down, it winds itself back to "
              + "before the blow, and it fights harder the more it's hurt",
        traits: ["rises_again", "enrages", "unnatural"],
        size: enemy_sizes.LARGE,
        tags: ["monster", "guardian"],
        stats: {health: 50000, attack: 1650, agility: 540, dexterity: 780, intuition: 560, magic: 0, attack_speed: 1.2, defense: 950, magic_resistance: 1300},
        loot_list: [
            {item_name: "Aeon sand", chance: 1},
            {item_name: "Wraith sand", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Unwound hours", 20);
                return "The Unwinder's touch unwinds the moment you're in, and you're a heartbeat behind everything";
            }
        },
        memory_note: {memory: "The Unwinder", text: "bestiary unwinder memory note"},
    });
}

export default { enemies };
