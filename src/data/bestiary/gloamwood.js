"use strict";

/*
    creatures of the Gloamwood (docs/world.md, W10; the region is in data/regions/gloamwood.js): classes B and A, inside the stat bands of
    their ranks (monster_classes.js) and around the class medians, about as many below them as above; the Lantern widow is the region's
    guardian (A+)

    the Wisp-lit path and the Hollow oaks (B), the Mirror pools (B+: the illusory creatures, whose reflections take a quarter of the hero's
    blows, enemy_traits.js; magic finds the true one), the Moonlit glade (A, closed at the new moon: the moon harts come out at the full moon,
    so they can't be farmed) and the wild hunt (A, one night in September); fey things fear cold iron's cousins, the axe and the dagger, and
    the creatures of the briars and the oaks fear fire (enemy_weaknesses.js)
*/

function enemies({enemy_templates, Enemy, enemy_sizes, add_active_effect}) {
    //class B: the Wisp-lit path and the Hollow oaks
    enemy_templates["Gloam wisp"] = new Enemy({
        name: "Gloam wisp",
        description: "A bobbing light the colour of the last of the sunset, with something like a face in it when it comes close. It leads travellers in circles until they drop",
        xp_value: 60,
        rank: 13,
        family: "spirit",
        habits: "Drifts along the paths of the wood at dusk, and burns those it has led astray with a cold that feels like fire",
        traits: ["flying", "unnatural"],
        size: enemy_sizes.SMALL,
        tags: ["spirit", "monster"],
        attack_damage_type: "magic",
        stats: {health: 3800, attack: 560, agility: 380, dexterity: 260, intuition: 300, magic: 0, attack_speed: 1.4, defense: 120, magic_resistance: 180},
        loot_list: [
            {item_name: "Glimmer dust", chance: 0.15},
        ],
    });
    enemy_templates["Briar sprite"] = new Enemy({
        name: "Briar sprite",
        description: "A creature of thorn and leaf no bigger than a cat, with a face like a walnut and fingers like brambles, that giggles as it scratches",
        xp_value: 60,
        rank: 13,
        family: "fabled",
        habits: "Lives in the briars by the dozen, and they swarm whatever stumbles into their thicket; their brambles burn like dry straw",
        traits: ["pack"],
        weaknesses: {fire: "weak"},
        size: enemy_sizes.SMALL,
        tags: ["living", "monster"],
        stats: {health: 3600, attack: 520, agility: 360, dexterity: 260, intuition: 160, magic: 0, attack_speed: 1.5, defense: 160, magic_resistance: 120},
        loot_list: [
            {item_name: "Glimmer dust", chance: 0.1},
            {item_name: "Moonbark", chance: 0.1},
        ],
    });
    enemy_templates["Dusk moth"] = new Enemy({
        name: "Dusk moth",
        description: "A moth as wide as a cloak, with wings the colour of the sky an hour after sunset, that sheds a dust that makes you dream on your feet",
        xp_value: 80,
        rank: 14,
        family: "insect",
        habits: "Flutters around the wisps and the lanterns of the wood, and its wings' dust slows whatever breathes it",
        traits: ["flying", "venomous"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 6600, attack: 500, agility: 380, dexterity: 280, intuition: 160, magic: 0, attack_speed: 1.5, defense: 460, magic_resistance: 150},
        loot_list: [
            {item_name: "Duskwing scale", chance: 0.15},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Dream dust", 15);
                return "The dusk moth's wings shed a dust that makes your eyes heavy";
            }
        },
    });
    enemy_templates["Hollow owl"] = new Enemy({
        name: "Hollow owl",
        description: "A grey owl as big as a child, with eyes like lamps, that flies without a sound and laughs like a man when it misses",
        xp_value: 80,
        rank: 14,
        family: "bird",
        habits: "Nests in the dark of the hollow oaks, and drops out of the trunks on whatever walks beneath",
        traits: ["flying", "ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 7000, attack: 560, agility: 360, dexterity: 300, intuition: 200, magic: 0, attack_speed: 1.3, defense: 480, magic_resistance: 120},
        loot_list: [
            {item_name: "Hollow owl feather", chance: 0.15},
        ],
    });
    enemy_templates["Oakheart"] = new Enemy({
        name: "Oakheart",
        description: "An oak that decided to walk: a trunk as thick as a door, roots for legs, branches that grab, and a slow, beating heart of wood deep inside",
        xp_value: 100,
        rank: 15,
        family: "fabled",
        habits: "Stands among the hollow oaks so still that you only know it from the others when it moves; its bark grows back as fast as you cut it, unless it burns",
        traits: ["regenerates"],
        weaknesses: {fire: "weak"},
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 11800, attack: 640, agility: 80, dexterity: 180, intuition: 80, magic: 0, attack_speed: 0.8, defense: 560, magic_resistance: 160},
        loot_list: [
            {item_name: "Heartwood knot", chance: 0.12},
            {item_name: "Moonbark", chance: 0.2},
        ],
    });
    //class B+: the Mirror pools, where blows strike reflections
    enemy_templates["Glimmer fox"] = new Enemy({
        name: "Glimmer fox",
        description: "A fox with a coat that shows a different colour from every side, and sometimes a different fox: there are three of it, then one, then five",
        xp_value: 100,
        rank: 15,
        family: "beast",
        habits: "Hunts by the Mirror pools among its own reflections, and bites from the one you didn't strike",
        traits: ["illusory", "ambush"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 9400, attack: 600, agility: 400, dexterity: 300, intuition: 260, magic: 0, attack_speed: 1.4, defense: 400, magic_resistance: 200},
        loot_list: [
            {item_name: "Glimmer fox pelt", chance: 0.12},
        ],
    });
    enemy_templates["Mirror nymph"] = new Enemy({
        name: "Mirror nymph",
        description: "A woman of water who rises out of a black pool with your own face, and smiles as you do, and reaches for you as you reach for her",
        xp_value: 100,
        rank: 15,
        family: "spirit",
        habits: "Lives in the Mirror pools, and drinks the warmth of whoever looks into them too long; her reflections fight beside her",
        traits: ["illusory", "drains"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit", "monster"],
        attack_damage_type: "magic",
        stats: {health: 9800, attack: 560, agility: 340, dexterity: 260, intuition: 340, magic: 0, attack_speed: 1.1, defense: 420, magic_resistance: 280},
        loot_list: [
            {item_name: "Nymph's tear", chance: 0.12},
        ],
    });

    //class A: the Moonlit glade and the wild hunt
    enemy_templates["Hunt hound"] = new Enemy({
        name: "Hunt hound",
        description: "A hound of the wild hunt, white as bone with red ears, as big as a pony, that never tires and never loses a scent",
        xp_value: 150,
        rank: 16,
        family: "beast",
        habits: "Sleeps in the Moonlit glade between the hunt's rides, in packs; on the night of the hunt, it runs in front of the riders",
        traits: ["pack"],
        size: enemy_sizes.MEDIUM,
        tags: ["living", "beast"],
        stats: {health: 11600, attack: 720, agility: 320, dexterity: 260, intuition: 150, magic: 0, attack_speed: 1.3, defense: 700, magic_resistance: 200},
        loot_list: [
            {item_name: "Hunt silver", chance: 0.1},
        ],
    });
    enemy_templates["Moon hart"] = new Enemy({
        name: "Moon hart",
        description: "A white stag with antlers that glow like candles, that walks in the glade under the full moon. To hunt one is the wild hunt's oldest sport",
        xp_value: 200,
        rank: 17,
        family: "beast",
        habits: "Only comes into the glade under the full moon, and turns on its hunters when it's cornered",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "beast"],
        stats: {health: 16800, attack: 760, agility: 300, dexterity: 260, intuition: 200, magic: 0, attack_speed: 1.1, defense: 540, magic_resistance: 300},
        loot_list: [
            {item_name: "Moonhart antler", chance: 0.15},
        ],
    });
    enemy_templates["Thorn knight"] = new Enemy({
        //a shell: blows see its defense ×1.5 (570)
        name: "Thorn knight",
        description: "A knight of the Briar queen in armour that isn't metal but thorns grown hard as steel, with a lance of the same, and no face under the helm",
        xp_value: 200,
        rank: 17,
        family: "fabled",
        habits: "Keeps watch in the Moonlit glade for its queen, and never leaves it; its armour of thorn burns, like any briar",
        traits: ["shell"],
        weaknesses: {fire: "weak"},
        size: enemy_sizes.MEDIUM,
        tags: ["living", "monster"],
        stats: {health: 16900, attack: 780, agility: 180, dexterity: 280, intuition: 200, magic: 0, attack_speed: 0.9, defense: 380, magic_resistance: 420},
        loot_list: [
            {item_name: "Thorn steel", chance: 0.12},
        ],
    });
    enemy_templates["Hunt rider"] = new Enemy({
        name: "Hunt rider",
        description: "A rider of the wild hunt, antlered and masked, on a horse that doesn't touch the ground, with a lantern and a horn. It was a mortal once, and doesn't remember",
        xp_value: 200,
        rank: 17,
        family: "fabled",
        habits: "Rides with the wild hunt on one night of the autumn, and the closer it is to its quarry, the wilder it rides",
        traits: ["enrages"],
        size: enemy_sizes.LARGE,
        tags: ["living", "monster"],
        stats: {health: 16700, attack: 800, agility: 280, dexterity: 300, intuition: 240, magic: 0, attack_speed: 1.0, defense: 520, magic_resistance: 400},
        loot_list: [
            {item_name: "Hunt silver", chance: 0.2},
        ],
    });

    enemy_templates["The Lantern widow"] = new Enemy({
        //the guardian of the Gloamwood (docs/world.md, W10): "Fight the Lantern widow", after 3 clears of the Moonlit glade; she drinks the
        //warmth of the living, and her presence is wrong
        name: "The Lantern widow",
        description: "A woman in grey with a lantern of cold blue fire, who has walked the wood for three hundred years looking for the husband the hunt took. "
                   + "Her touch is the cold of the grave",
        xp_value: 1200,
        rank: 18,
        family: "spirit",
        habits: "Walks among the moonbark trees where no moonlight falls; she takes the living for him, then sees they aren't, and grieves, and strikes",
        traits: ["drains", "unnatural"],
        size: enemy_sizes.MEDIUM,
        tags: ["spirit", "monster", "guardian"],
        attack_damage_type: "magic",
        stats: {health: 34000, attack: 900, agility: 300, dexterity: 360, intuition: 380, magic: 0, attack_speed: 0.9, defense: 760, magic_resistance: 800},
        loot_list: [
            {item_name: "Moonbark", chance: 1},
            {item_name: "Nymph's tear", chance: 1},
        ],
        on_hit: () => {
            if(Math.random() < 0.15) {
                add_active_effect("Widow's chill", 15);
                return "The widow's touch is the cold of the grave";
            }
        },
        memory_note: {memory: "The Lantern widow", text: "bestiary lantern widow memory note"},
    });
}

export default { enemies };
