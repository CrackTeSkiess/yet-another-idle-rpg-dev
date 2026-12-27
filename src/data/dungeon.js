"use strict";

/*
    The Undercroft (docs/world.md, W4): a dungeon of 100 floors under the town, in ten strata of ten floors. Pure data: the engine is in
    src/dungeon.js, the zone and its landing camp in data/locations.js, the creatures in enemies.js.

    Floor f has the rank 1 + 20·(f − 1)/99 (get_floor_rank() in dungeon.js), so the floors go from F− to S+. A floor's fights draw from
    its pool: "echoes" (the bestiary creatures of the world above whose rank is within one of the floor's), and the denizen of its
    stratum, which lives only down there. The last floor of each stratum is a landing: its first fight in a life is the stratum's
    guardian, and beating it opens a camp with a bed (the "Undercroft landing") and the landing's chest.
*/

const dungeon_floor_count = 100;
const floors_per_stratum = 10;

class Stratum {
    /**
     * @param {Object} param0
     * @param {String} param0.id its key in strata
     * @param {String} param0.description shown in the zone's tooltip
     * @param {Array} param0.types location types of its floors ({type, stage, xp_gain}, like a combat zone's)
     * @param {String} param0.denizen enemy id of the creature that lives only in this stratum
     * @param {String} param0.guardian enemy id of the guardian of its landing
     * @param {Array} param0.chest [{item, count}] found at its landing, once per life, besides gems of its class
     */
    constructor({id, description, types = [], denizen, guardian, chest = []}) {
        this.id = id;
        this.description = description;
        this.types = types;
        this.denizen = denizen;
        this.guardian = guardian;
        this.chest = chest;
    }
}

const strata = [
    new Stratum({
        id: "Root cellars",
        description: "Cellars dug long ago under the oldest houses of the town, where roots hang from the vaults and something has gnawed at every door",
        types: [{type: "dark", stage: 1, xp_gain: 2}],
        denizen: "Lantern moth",
        guardian: "Gnaw-mother",
        chest: [{item: "Rat pelt", count: 4}, {item: "Low quality iron ore", count: 4}],
    }),
    new Stratum({
        id: "Old crypts",
        description: "Rows of niches cut into the rock, most of them empty. The dead of a town older than this one were laid here, and not all of them stayed",
        types: [{type: "dark", stage: 1, xp_gain: 3}, {type: "narrow", stage: 1, xp_gain: 2}],
        denizen: "Rattling bones",
        guardian: "Crypt warden",
        chest: [{item: "Wolf pelt", count: 3}, {item: "Iron ore", count: 4}, {item: "Wool", count: 3}],
    }),
    new Stratum({
        id: "Sunken halls",
        description: "Great halls with pillars carved like trees, half under black water. The floor is slick, and the water is never quite still",
        types: [{type: "dark", stage: 1, xp_gain: 3}, {type: "wet", stage: 1, xp_gain: 2}],
        denizen: "Blind eel",
        guardian: "Drowned knight",
        chest: [{item: "Weak monster bone", count: 3}, {item: "Atratan ore", count: 3}],
    }),
    new Stratum({
        id: "Fungal deeps",
        description: "Caverns overgrown with pale mushrooms as tall as trees. Their spores hang in the air like dust in a sunbeam, and the air tastes of rot",
        types: [{type: "dark", stage: 2, xp_gain: 5}, {type: "miasma", stage: 1, xp_gain: 3}],
        denizen: "Sporeling",
        guardian: "Mother of spores",
        chest: [{item: "Weak monster bone", count: 4}, {item: "Atratan ore", count: 4}, {item: "Bloodroot", count: 3}],
    }),
    new Stratum({
        id: "Forgotten forge",
        description: "A forge carved into the heart of the rock, its furnaces cold for centuries. Its anvils still ring sometimes, with no one there to strike them",
        types: [{type: "dark", stage: 2, xp_gain: 5}, {type: "rough", stage: 1, xp_gain: 3}],
        denizen: "Forge golem",
        guardian: "Anvil warden",
        chest: [{item: "White iron ore", count: 4}, {item: "Black iron ore", count: 4}, {item: "Crab chitin", count: 2}],
    }),
    new Stratum({
        id: "Bone galleries",
        description: "Galleries whose walls are built of bones, stacked with care by hands long gone. The passages narrow until you must turn sideways",
        types: [{type: "dark", stage: 2, xp_gain: 5}, {type: "narrow", stage: 2, xp_gain: 5}],
        denizen: "Ossuary hound",
        guardian: "Bone mason",
        chest: [{item: "Monster bone", count: 3}, {item: "Gold ore", count: 3}],
    }),
    new Stratum({
        id: "Drowned vault",
        description: "A vault the sea of some forgotten age broke into. You wade, then swim, between chests of rotten wood and the bones of those who guarded them",
        types: [{type: "dark", stage: 2, xp_gain: 5}, {type: "aquatic", stage: 1, xp_gain: 3}],
        denizen: "Vault lurker",
        guardian: "Vault leviathan",
        chest: [{item: "Monster bone", count: 4}, {item: "Gold ore", count: 4}, {item: "Moonpetal", count: 2}],
    }),
    new Stratum({
        id: "Whispering dark",
        description: "A dark so deep that your light seems to sink into it. Voices whisper just beyond its edge, and some of them know your name",
        types: [{type: "dark", stage: 3, xp_gain: 5}, {type: "eldritch", stage: 1, xp_gain: 4}],
        denizen: "Name-caller",
        guardian: "The many-mouthed",
        chest: [{item: "Meteoric iron ore", count: 3}, {item: "Gloomcap", count: 3}, {item: "Polished gastrolith", count: 1}],
    }),
    new Stratum({
        id: "Starless roots",
        description: "The roots of the mountains, wider than towers, twisted around one another in the dark. Something has been feeding on them",
        types: [{type: "dark", stage: 3, xp_gain: 5}, {type: "eldritch", stage: 2, xp_gain: 5}],
        denizen: "Root horror",
        guardian: "Rootbound titan",
        chest: [{item: "Meteoric iron ore", count: 4}, {item: "Ancient bone", count: 2}, {item: "Aeonite ore", count: 2}],
    }),
    new Stratum({
        id: "Heart of echoes",
        description: "The bottom of the Undercroft: a hollow so vast that its walls are lost in the dark. Every creature you ever met above seems to echo here, and something rules over the echoes",
        types: [{type: "dark", stage: 3, xp_gain: 5}, {type: "eldritch", stage: 2, xp_gain: 5}, {type: "miasma", stage: 2, xp_gain: 3}],
        denizen: "Echo knight",
        guardian: "The king of echoes",
        chest: [{item: "Ancient bone", count: 3}, {item: "Aeonite ore", count: 3}, {item: "Aeon crystal", count: 1}],
    }),
];

/*
    relics of the Undercroft: found the first time in a life that the hero clears that floor (an Artifact each, unique, items.js)
*/
const dungeon_relics = {
    25: "Undercroft lantern",
    50: "Crypt-iron signet",
    75: "Abyssal pearl",
    100: "Crown of echoes",
};

/*
    achievements for the deepest floor ever cleared (regression_state.dungeon_record), in all lives
*/
const dungeon_record_achievements = {
    25: "Delver",
    50: "Deep delver",
    75: "Abyss walker",
    100: "Heart of the Undercroft",
};

export { Stratum, strata, dungeon_floor_count, floors_per_stratum, dungeon_relics, dungeon_record_achievements };
