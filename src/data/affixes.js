"use strict";

/*
    affixes (docs/affixes.md): extra effects rolled on crafted equipment, more of them and stronger with rarity

    an item holds a list of [family_id, roll] (roll 0 to 1, in steps of config.affix_roll_step); its value comes from the roll,
    the item's tier (F = 1 to S = 7) and its rarity, so a later change of the numbers applies to items already made (src/affixes.js)

    a family:
    - id: its key; group: at most one affix of a group per item (by default the id)
    - kind: "prefix" or "suffix" (ordinary affixes, for the item's name), "major" (legendary and mythical items, A3)
    - name: the word it adds to the item's name ("Keen", "of the ox"); majors have a title instead
    - slots: where it can be rolled, among affix_slots
    - min_tier: the lowest tier of item it can be rolled on; weight: its chance among the others
    - stat + type: "flat" adds to the stat, "percent" multiplies it by 1 + the value (0.03: +3%); or skill: levels of a skill
    - range: [min, max] at tier 1 (F) and common rarity
    - growth: how the range grows with the tier: "flat" (config.affix_flat_tier_growth per tier), "percent"
      (config.affix_percent_tier_growth), "skill" (+config.affix_skill_levels_per_tier levels per tier) or "none"
    - rarity_scaling: "full" (× the rarity multiplier, like the base stats) or "sqrt" (× its square root, like crit rate)
*/

const affix_slots = ["weapon", "shield", "head", "torso", "arms", "legs", "feet", "cape"];
const armor_slots = ["head", "torso", "arms", "legs", "feet"];
const all_slots = [...affix_slots];
const affix_kinds = ["prefix", "suffix", "major"];
const affix_growths = ["flat", "percent", "skill", "none"];
const affix_rarity_scalings = ["full", "sqrt"];

class AffixFamily {
    constructor({id, group, kind, name, slots, min_tier = 1, weight = 1, stat, type, skill, range, growth, rarity_scaling = "full",
                 requires_awakening = false, description}) {
        this.id = id;
        this.group = group || id;
        this.kind = kind;
        this.name = name;
        this.slots = slots;
        this.min_tier = min_tier;
        this.weight = weight;
        this.stat = stat;
        this.type = skill ? "skill" : type;
        this.skill = skill;
        this.range = range;
        this.growth = growth || (skill ? "skill" : type === "flat" ? "flat" : "percent");
        this.rarity_scaling = rarity_scaling;
        this.requires_awakening = requires_awakening; //only rolled for an awakened hero (magic, mana)
        this.description = description; //majors (A3): what it does
    }

    /**
     * @param {Object} context {awakened}
     * @returns {Boolean} whether it can be rolled now
     */
    isAvailable(context = {}) {
        if(this.requires_awakening && !context.awakened) {
            return false;
        }
        return true;
    }
}

const affix_families = {};

function add_family(data) {
    affix_families[data.id] = new AffixFamily(data);
}

//weapons
add_family({id: "keen", kind: "prefix", name: "Keen", slots: ["weapon"], stat: "attack_power", type: "percent", range: [0.02, 0.04]});
add_family({id: "unerring", kind: "prefix", name: "Unerring", slots: ["weapon"], stat: "attack_points", type: "percent", range: [0.02, 0.04]});
add_family({id: "cruel", kind: "prefix", name: "Cruel", slots: ["weapon"], stat: "crit_multiplier", type: "flat", range: [0.03, 0.06], growth: "percent"});
add_family({id: "rending", kind: "prefix", name: "Rending", slots: ["weapon"], stat: "armor_penetration", type: "flat", range: [3, 6]});
add_family({id: "of the needle", kind: "suffix", name: "of the needle", slots: ["weapon"], stat: "crit_rate", type: "flat", range: [0.005, 0.01],
            growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "of the gust", kind: "suffix", name: "of the gust", slots: ["weapon"], stat: "attack_speed", type: "percent", range: [0.01, 0.02]});

//armor, shields and capes
add_family({id: "sturdy", kind: "prefix", name: "Sturdy", slots: [...armor_slots, "shield", "cape"], stat: "defense", type: "flat", range: [1, 2]});
add_family({id: "elusive", kind: "prefix", name: "Elusive", slots: [...armor_slots, "shield", "cape"], stat: "evasion_points", type: "percent", range: [0.01, 0.02]});
add_family({id: "of the oak", kind: "suffix", name: "of the oak", slots: [...armor_slots, "shield", "cape"], stat: "max_health", type: "flat", range: [4, 8]});
add_family({id: "of the ward", kind: "suffix", name: "of the ward", slots: [...armor_slots, "shield", "cape"], stat: "magic_resistance", type: "flat", range: [1, 2]});

//attributes, everywhere
add_family({id: "of the ox", kind: "suffix", name: "of the ox", slots: all_slots, stat: "strength", type: "flat", range: [1, 2]});
add_family({id: "of the hare", kind: "suffix", name: "of the hare", slots: all_slots, stat: "agility", type: "flat", range: [1, 2]});
add_family({id: "of steady hands", kind: "suffix", name: "of steady hands", slots: all_slots, stat: "dexterity", type: "flat", range: [1, 2]});
add_family({id: "of insight", kind: "suffix", name: "of insight", slots: all_slots, stat: "intuition", type: "flat", range: [1, 2]});

export { affix_families, affix_slots, armor_slots, affix_kinds, affix_growths, affix_rarity_scalings, AffixFamily };
