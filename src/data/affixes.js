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
    - stat + type: "flat" adds to the stat, "percent" multiplies it by 1 + the value (0.03: +3%); or skill: levels of a skill;
      or work: a gathering activity (activities.js) whose time it shortens by the value (0.04: 4% faster)
    - flag: a stat that works once it's above 0 (water breathing, fey sight...): the tooltip shows no number
    - weapon_types: only on weapons of these types (Weapon.weapon_type)
    - major + text: a major affix's effect (major_effects below) and what the tooltip says, "{value}" replaced by its value as a percent;
      element (edges) or family (banes): what it's about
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
    constructor({id, group, kind, name, slots, min_tier = 1, weight = 1, stat, type, skill, work, range, growth, rarity_scaling = "full",
                 requires_awakening = false, flag = false, weapon_types, major, text, element, family, description, tier_growth}) {
        this.id = id;
        this.group = group || id;
        this.kind = kind;
        this.name = name;
        this.slots = slots;
        this.min_tier = min_tier;
        this.weight = weight;
        this.stat = stat;
        this.type = skill ? "skill" : work ? "work" : type;
        this.skill = skill;
        this.work = work;
        this.flag = flag;
        this.weapon_types = weapon_types;
        this.major = major;
        this.text = text;
        this.element = element;
        this.family = family;
        this.range = range;
        this.growth = growth || (skill ? "skill" : work ? "percent" : type === "flat" ? "flat" : "percent");
        this.tier_growth = tier_growth; //a flat one's own growth per tier (armour penetration follows the enemies' defense), else config.affix_flat_tier_growth
        this.rarity_scaling = rarity_scaling;
        this.requires_awakening = requires_awakening; //only rolled for an awakened hero (magic, mana)
        this.description = description; //majors (A3): what it does
    }

    /**
     * @param {Object} context {awakened}
     * @returns {Boolean} whether it can be rolled now
     */
    isAvailable(context = {}, item) {
        if(this.requires_awakening && !context.awakened) {
            return false;
        }
        if(this.weapon_types && !this.weapon_types.includes(item?.weapon_type)) {
            return false;
        }
        return true;
    }
}

const affix_families = {};

function add_family(data) {
    affix_families[data.id] = new AffixFamily(data);
}

/*
    the ranges of the combat families are set by the affix model (src/affix_balance.js, affix_balance_report() in the dev console, A5): each
    adds about the same power to a sword user at the frontier (about 1% on an epic item at a mean roll), so that a full epic set at mean rolls
    adds 15–25%, a full mythical set at perfect rolls at most 60%, and the best families at perfect rolls stay under a class's step.
    A set holds up to 28 ordinary affixes, so each is small; attributes are percents, as a point of strength already weighs about 4% at class E.
    Re-run the model after changing a range, a slot or a growth
*/
//weapons
add_family({id: "keen", kind: "prefix", name: "Keen", slots: ["weapon"], stat: "attack_power", type: "percent", range: [0.004, 0.006]});
add_family({id: "unerring", kind: "prefix", name: "Unerring", slots: ["weapon"], stat: "attack_points", type: "percent", range: [0.013, 0.02]});
add_family({id: "cruel", kind: "prefix", name: "Cruel", slots: ["weapon"], stat: "crit_multiplier", type: "flat", range: [0.075, 0.11], growth: "percent"});
//armour penetration grows like the enemies' defense (about ×1.9 a class)
add_family({id: "rending", kind: "prefix", name: "Rending", slots: ["weapon"], stat: "armor_penetration", type: "flat", range: [0.5, 0.75], tier_growth: 1.9});
add_family({id: "of the needle", kind: "suffix", name: "of the needle", slots: ["weapon"], stat: "crit_rate", type: "flat", range: [0.016, 0.024],
            growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "of the gust", kind: "suffix", name: "of the gust", slots: ["weapon"], stat: "attack_speed", type: "percent", range: [0.0045, 0.0065]});

//armor, shields and capes
const worn_slots = [...armor_slots, "shield", "cape"];
add_family({id: "sturdy", group: "defense", kind: "prefix", name: "Sturdy", slots: worn_slots, stat: "defense", type: "flat", range: [0.18, 0.27]});
add_family({id: "tempered", group: "defense", kind: "prefix", name: "Tempered", slots: worn_slots, stat: "defense", type: "percent", range: [0.0045, 0.0065]});
add_family({id: "elusive", kind: "prefix", name: "Elusive", slots: worn_slots, stat: "evasion_points", type: "percent", range: [0.0085, 0.013]});
add_family({id: "bulwark", kind: "prefix", name: "Bulwark", slots: ["shield"], stat: "block_strength", type: "percent", range: [0.03, 0.06]});
add_family({id: "of the oak", kind: "suffix", name: "of the oak", slots: ["head", "torso", "legs", "shield"], stat: "max_health", type: "flat", range: [0.47, 0.7]});
add_family({id: "of mending", kind: "suffix", name: "of mending", slots: worn_slots, stat: "health_regeneration_flat", type: "flat", range: [0.05, 0.075]});
add_family({id: "of the ward", kind: "suffix", name: "of the ward", slots: worn_slots, stat: "magic_resistance", type: "flat", range: [1, 2]});

//attributes, each on a few slots (A5: on all seven, a set stacked one attribute seven times), as percents
add_family({id: "of the ox", kind: "suffix", name: "of the ox", slots: ["weapon", "torso", "arms", "shield"], stat: "strength", type: "percent", range: [0.004, 0.006]});
add_family({id: "of the hare", kind: "suffix", name: "of the hare", slots: ["legs", "feet", "cape"], stat: "agility", type: "percent", range: [0.0085, 0.013]});
add_family({id: "of steady hands", kind: "suffix", name: "of steady hands", slots: ["weapon", "arms", "head"], stat: "dexterity", type: "percent", range: [0.012, 0.018]});
add_family({id: "of insight", kind: "suffix", name: "of insight", slots: ["weapon", "head", "cape"], stat: "intuition", type: "percent", range: [0.01, 0.015]});
add_family({id: "of the arcane", kind: "suffix", name: "of the arcane", slots: ["weapon", "head", "cape"], stat: "magic", type: "percent", range: [0.01, 0.015], requires_awakening: true});

//stamina and mana
add_family({id: "of endurance", kind: "suffix", name: "of endurance", slots: worn_slots, stat: "max_stamina", type: "flat", range: [3, 6]});
add_family({id: "of the second breath", kind: "suffix", name: "of the second breath", slots: worn_slots, stat: "stamina_regeneration_flat", type: "flat", range: [0.05, 0.1]});
add_family({id: "of the well", kind: "suffix", name: "of the well", slots: all_slots, stat: "max_mana", type: "flat", range: [3, 6], requires_awakening: true});
add_family({id: "of the spring", kind: "suffix", name: "of the spring", slots: all_slots, stat: "mana_regeneration_flat", type: "flat", range: [0.025, 0.05], requires_awakening: true});

//skills: a weapon's own weapon skill, Evasion on what's worn, Shield blocking on shields, a crafting skill on the arms
const weapon_skill_affixes = {sword: ["of the duelist", "Swords"], spear: ["of the pikeman", "Spears"], axe: ["of the cleaver", "Axes"],
                              hammer: ["of the anvil", "Hammers"], dagger: ["of the cutpurse", "Daggers"], wand: ["of the adept", "Wands"],
                              staff: ["of the sage", "Staffs"]};
Object.keys(weapon_skill_affixes).forEach(weapon_type => {
    const [id, skill] = weapon_skill_affixes[weapon_type];
    add_family({id, group: "weapon skill", kind: "suffix", name: id, slots: ["weapon"], weapon_types: [weapon_type], skill, range: [1, 1],
                rarity_scaling: "sqrt", weight: 0.8});
});
add_family({id: "of the dancer", group: "defense skill", kind: "suffix", name: "of the dancer", slots: ["feet", "cape"], skill: "Evasion",
            range: [1, 1], rarity_scaling: "sqrt", weight: 0.6});
add_family({id: "of the wall", group: "defense skill", kind: "suffix", name: "of the wall", slots: ["shield"], skill: "Shield blocking",
            range: [1, 1], rarity_scaling: "sqrt", weight: 0.8});
[["of the smith", "Forging"], ["of the crafter", "Crafting"], ["of the smelter", "Smelting"], ["of the cook", "Cooking"],
 ["of the alchemist", "Alchemy"], ["of the joiner", "Woodworking"]].forEach(([id, skill]) => {
    add_family({id, group: "craft skill", kind: "suffix", name: id, slots: ["arms"], skill, range: [1, 1], rarity_scaling: "sqrt", weight: 0.25});
});

//protections: tolerances are ordinary; the others lift their hazard whole, so they are rare and come from the tier of their region
add_family({id: "of the hearth", kind: "suffix", name: "of the hearth", slots: worn_slots, stat: "cold_tolerance", type: "flat", range: [1, 3], growth: "percent"}); //degrees
add_family({id: "of the oasis", kind: "suffix", name: "of the oasis", slots: worn_slots, stat: "heat_tolerance", type: "flat", range: [1, 3], growth: "percent"}); //degrees
add_family({id: "of the tide", group: "protection", kind: "suffix", name: "of the tide", slots: ["head"], stat: "water_breathing", type: "flat",
            range: [1, 1], growth: "none", flag: true, min_tier: 5, weight: 0.2});
add_family({id: "of clear sight", group: "protection", kind: "suffix", name: "of clear sight", slots: ["head"], stat: "fey_sight", type: "flat",
            range: [1, 1], growth: "none", flag: true, min_tier: 5, weight: 0.2});
add_family({id: "of the ashen veil", group: "protection", kind: "suffix", name: "of the ashen veil", slots: ["head", "torso", "cape"], stat: "ash_ward",
            type: "flat", range: [1, 1], growth: "none", flag: true, min_tier: 6, weight: 0.2});
add_family({id: "of sure footing", group: "protection", kind: "suffix", name: "of sure footing", slots: ["feet", "cape"], stat: "gale_footing",
            type: "flat", range: [1, 1], growth: "none", flag: true, min_tier: 6, weight: 0.2});

//work, on the head and arms: one gathering is faster
[["delving", "Delving", "mining"], ["felling", "Felling", "woodcutting"], ["gleaning", "Gleaning", "herbalism"],
 ["angling", "Angling", "fishing"], ["digging", "Digging", "digging"]].forEach(([id, name, activity]) => {
    add_family({id, group: "work", kind: "prefix", name, slots: ["head", "arms"], work: activity, range: [0.03, 0.06], weight: 0.3});
});

/*
    majors (docs/affixes.md, A3): one on a legendary or mythical item (config.major_affixes_by_rarity). Their value is a share, grown a little
    with the tier and by the square root of the rarity; the worn ones are summed per effect (and per element or family), up to
    config.major_affix_caps. Where each works:
    - edge (element): a landed blow of the hero (not a spell, not a wand's or a staff's) adds a magic hit of the element, the value × the
      blow's damage, with the element's weakness instead of the weapon's; fire sears (models/combat.js)
    - bane (family): the hero's hits deal 1 + value × damage to creatures of that family (models/combat.js)
    - leech: each blow of the hero that deals damage heals the value × their max health (models/combat.js)
    - thorns: a blow that isn't magic, landed on the hero, deals the value × its damage back to the one who struck (models/combat.js)
    - second_wind: once per fight, when the hero's health falls below a quarter, they heal the value × their max health (models/combat.js)
    - soul_hunger: souls × 1 + value (get_soul_gain_multiplier(), regression.js)
    - gem_finder: the chance of a gem drop × 1 + value (roll_gem_drop(), main.js)
    - tireless: the stamina spent × 1 − value (use_stamina(), main.js)
    - wayfarer: every travel time × 1 − value (get_global_travel_modifier(), pathfinding.js)
*/
const major_effects = ["edge", "bane", "leech", "thorns", "second_wind", "soul_hunger", "gem_finder", "tireless", "wayfarer"];
const edge_weapon_types = ["sword", "spear", "axe", "hammer", "dagger"];
[["flame edge", "Flame edge", "fire"], ["frost edge", "Frost edge", "frost"], ["storm edge", "Storm edge", "lightning"]].forEach(([id, name, element]) => {
    add_family({id, group: "edge", kind: "major", name, slots: ["weapon"], weapon_types: edge_weapon_types, major: "edge", element,
                text: `each landed blow adds a ${element} hit of {value} of its damage`, range: [0.03, 0.06], growth: "percent", rarity_scaling: "sqrt"});
});
[["beast", "beasts"], ["bird", "birds"], ["reptile", "reptiles"], ["insect", "insects"], ["aquatic", "the deep"], ["fabled", "the fabled"],
 ["dragon", "dragons"], ["human", "men"], ["eldritch", "the eldritch"], ["construct", "constructs"], ["spirit", "spirits"], ["undead", "the dead"]].forEach(([family, plural]) => {
    add_family({id: `bane of ${plural}`, group: "bane", kind: "major", name: `Bane of ${plural}`, slots: ["weapon"], major: "bane", family,
                text: `+{value} damage to ${plural}`, range: [0.15, 0.3], growth: "percent", rarity_scaling: "sqrt", weight: 1 / 8});
});
add_family({id: "leech", kind: "major", name: "Leech", slots: ["weapon"], major: "leech", text: "each blow that deals damage heals {value} of your health",
            range: [0.0025, 0.005], growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "thorns", kind: "major", name: "Thorns", slots: ["torso", "shield"], major: "thorns", text: "a blow that lands deals {value} of its damage back",
            range: [0.1, 0.2], growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "second wind", kind: "major", name: "Second wind", slots: ["torso", "cape"], major: "second_wind",
            text: "once per fight, heals {value} of your health when it falls below a quarter", range: [0.04, 0.08], growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "soul hunger", kind: "major", name: "Soul hunger", slots: affix_slots, major: "soul_hunger", text: "+{value} souls",
            range: [0.02, 0.04], growth: "percent", rarity_scaling: "sqrt", weight: 0.6});
add_family({id: "gem finder", kind: "major", name: "Gem finder", slots: affix_slots, major: "gem_finder", text: "+{value} chance of a gem drop",
            range: [0.1, 0.2], growth: "percent", rarity_scaling: "sqrt", weight: 0.6});
add_family({id: "tireless", kind: "major", name: "Tireless", slots: ["legs", "feet"], major: "tireless", text: "{value} less stamina spent",
            range: [0.05, 0.1], growth: "percent", rarity_scaling: "sqrt"});
add_family({id: "wayfarer", kind: "major", name: "Wayfarer", slots: ["feet", "cape"], major: "wayfarer", text: "travels take {value} less time",
            range: [0.03, 0.06], growth: "percent", rarity_scaling: "sqrt"});

/*
    themes: what a material makes likelier (docs/affixes.md, "Materials steer the roll"), {family_id: weight multiplier}
    - affix_themes_by_group: the defaults of each group of material_properties (crafting_component_filling.js), given to its components
    - a material_properties entry, a cape or a piece of clothing can take its own affix_themes, on top of its group's
*/
const affix_themes_by_group = {
    "metal": {keen: 1.5, rending: 1.5, sturdy: 1.5, tempered: 1.5, "of the ox": 1.3},
    "mail": {sturdy: 1.5, tempered: 1.3, "of the oak": 1.3, "of endurance": 1.3},
    "plate": {sturdy: 1.6, tempered: 1.6, "of the oak": 1.4, bulwark: 1.3},
    "leather": {elusive: 1.6, "of the hare": 1.5, "of the dancer": 1.3, "of the second breath": 1.2},
    "hard leather": {elusive: 1.3, sturdy: 1.3, "of the hare": 1.2, "of the oak": 1.2},
    "cloth": {"of the ward": 1.6, "of insight": 1.4, "of the arcane": 1.6, "of the well": 1.5, "of the spring": 1.5, "of the hearth": 1.3},
    "bone": {cruel: 1.6, "of the needle": 1.6, rending: 1.2},
    "wood": {"of the gust": 1.5, unerring: 1.4, "of steady hands": 1.3},
};

/*
    essences (docs/affixes.md, A4): one per tier (F = 1 to S = 7). Salvaging an item with affixes gives one of its tier per affix, two per
    major (salvage.js); reforging takes config.reforge_essences of them (config.reforge_major_essences for a major)
*/
const affix_essences = [
    {id: "Faint essence", tier: 1, description: "A pinch of pale dust that glitters when the light catches it, all that was left of what made a trinket more than it was"},
    {id: "Dim essence", tier: 2, description: "A grey dust that is never quite still in its pouch"},
    {id: "Clear essence", tier: 3, description: "A fine clear grit, cold to the touch, that rings faintly when poured"},
    {id: "Bright essence", tier: 4, description: "Golden motes that drift upwards when the pouch is opened, and have to be coaxed back"},
    {id: "Vivid essence", tier: 5, description: "A heavy dust of changing colours, warm in the hand, that smiths pay for without haggling"},
    {id: "Radiant essence", tier: 6, description: "A glowing sand that lights the inside of its pouch and the face of whoever looks in"},
    {id: "Timeless essence", tier: 7, description: "Grains that fall a little too slowly, as if the moment they are in were longer than the others"},
];

export { affix_essences, affix_families, affix_slots, armor_slots, affix_kinds, affix_growths, affix_rarity_scalings, AffixFamily, affix_themes_by_group, major_effects };
