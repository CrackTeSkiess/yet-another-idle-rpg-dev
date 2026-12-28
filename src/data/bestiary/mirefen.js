"use strict";

/*
    creatures of Mirefen (docs/world.md, W10; the region is in data/regions/mirefen.js): class A, inside the stat bands of their ranks
    (monster_classes.js), about as many below the class medians as above; the Mire-mother is the region's guardian (A+)

    the Leech fields (leeches, lurkers, the first of the drowned), the Wisp marsh (corpse lights, at night) and the drowned keep (its soldiers,
    who rise again, its knights in armour, its ladies who drink the warmth of the living); the drowned fear fire and the hammer like the
    other undead (enemy_weaknesses.js)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    enemy_templates["Bog leech"] = new Enemy({
        name: "Bog leech",
        description: "A black leech as long as your arm, with a mouth like a ring of needles, that swims through the warm water of the fen towards anything with a heartbeat",
        xp_value: 150,
        rank: 16,
        family: "aquatic",
        habits: "Swarms in the flooded fields, and drinks what it bites; in the rot bloom, the fields are thick with them",
        traits: ["drains"],
        size: enemy_sizes.SMALL,
        tags: ["living", "beast"],
        stats: {health: 10400, attack: 680, agility: 240, dexterity: 240, intuition: 120, magic: 0, attack_speed: 1.3, defense: 640, magic_resistance: 250},
        loot_list: [
            {item_name: "Leech oil", chance: 0.15},
        ],
    });
    enemy_templates["Peat lurker"] = new Enemy({
        name: "Peat lurker",
        description: "A long, flat lizard the colour of peat, that lies under the mud of the banks with only its eyes showing, and bites with a mouth full of rot",
        xp_value: 150,
        rank: 16,
        family: "reptile",
        habits: "Waits under the mud for whatever wades past; its bite festers",
        traits: ["ambush", "venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 11200, attack: 760, agility: 240, dexterity: 280, intuition: 160, magic: 0, attack_speed: 1.0, defense: 820, magic_resistance: 200},
        loot_list: [
            {item_name: "Lurker hide", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Bog rot", 15);
                return "The lurker's bite festers with the rot of the fen";
            }
        },
    });
    enemy_templates["Drowned soldier"] = new Enemy({
        name: "Drowned soldier",
        description: "A soldier of the keep that sank, in black armour and the rags of a surcoat, with peat water running out of his helm. He still holds his post",
        xp_value: 150,
        rank: 16,
        family: "undead",
        habits: "Stands guard in the fen as if the keep were still above the water, and gets up again once he's fallen",
        traits: ["rises_again"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead"],
        stats: {health: 9600, attack: 700, agility: 160, dexterity: 260, intuition: 120, magic: 0, attack_speed: 1.0, defense: 900, magic_resistance: 300},
        loot_list: [
            {item_name: "Drowned iron", chance: 0.15},
        ],
    });
    enemy_templates["Corpse light"] = new Enemy({
        name: "Corpse light",
        description: "A pale green flame that rises out of the marsh at night, with a drowned face in it, and leads the living out onto the water to join it",
        xp_value: 200,
        rank: 17,
        family: "spirit",
        habits: "Only rises at night, over the open marsh and in the dark of the drowned halls; its fire burns the soul, not the skin, and magic slides off it like water",
        traits: ["flying", "unnatural"],
        size: enemy_sizes.SMALL,
        tags: ["spirit", "monster"],
        attack_damage_type: "magic",
        stats: {health: 15800, attack: 820, agility: 360, dexterity: 300, intuition: 340, magic: 0, attack_speed: 1.2, defense: 420, magic_resistance: 1800},
        loot_list: [
            {item_name: "Corpse candle", chance: 0.15},
        ],
    });
    enemy_templates["Heron knight"] = new Enemy({
        //a shell: blows see its defense ×1.5 (600)
        name: "Heron knight",
        description: "A knight of the drowned keep in plate gone black, a silver heron on his shield, who walks the halls under the water as he walked them alive",
        xp_value: 200,
        rank: 17,
        family: "undead",
        habits: "Keeps the halls of the drowned keep, and his armour turns aside all but the heaviest blows",
        traits: ["shell"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead"],
        stats: {health: 16900, attack: 720, agility: 140, dexterity: 300, intuition: 160, magic: 0, attack_speed: 0.9, defense: 400, magic_resistance: 450},
        loot_list: [
            {item_name: "Drowned crest", chance: 0.12},
        ],
    });
    enemy_templates["Drowned lady"] = new Enemy({
        name: "Drowned lady",
        description: "A lady of the keep's house in a black veil and a gown that floats around her as if she were still under water, praying in a voice like a drain",
        xp_value: 300,
        rank: 18,
        family: "undead",
        habits: "Prays in the drowned chapel, and drinks the warmth of those who interrupt her with a touch of her cold hands",
        traits: ["drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["undead"],
        attack_damage_type: "magic",
        stats: {health: 19000, attack: 880, agility: 260, dexterity: 320, intuition: 360, magic: 0, attack_speed: 1.0, defense: 760, magic_resistance: 700},
        loot_list: [
            {item_name: "Mourning veil", chance: 0.12},
        ],
    });

    enemy_templates["The Mire-mother"] = new Enemy({
        //the guardian of Mirefen (docs/world.md, W10): "Fight the Mire-mother", after 3 clears of the drowned chapel; she heals as the fen does,
        //and her bite rots
        name: "The Mire-mother",
        description: "A thing like a leech the size of a ship, grey and soft and old, with a ring of a thousand teeth and a hundred pale eyes, lying in the pool under the "
                   + "drowned keep. The fen grew around her",
        xp_value: 1200,
        rank: 18,
        family: "aquatic",
        habits: "Lies in the pool under the drowned keep, and drowned it when its lord tried to drain her home; she heals as the fen does, slowly and always",
        traits: ["regenerates", "venomous"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster", "guardian"],
        stats: {health: 40000, attack: 920, agility: 140, dexterity: 320, intuition: 260, magic: 0, attack_speed: 0.9, defense: 820, magic_resistance: 500},
        loot_list: [
            {item_name: "Rotbloom spores", chance: 1},
            {item_name: "Leech oil", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.2) {
                add_active_effect("Bog rot", 20);
                return "The Mire-mother's teeth leave the rot of the fen in you";
            }
        },
        memory_note: {memory: "The Mire-mother", text: "bestiary mire-mother memory note"},
    });
}

export default { enemies };
