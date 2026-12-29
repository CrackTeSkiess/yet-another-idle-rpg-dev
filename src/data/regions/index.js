"use strict";

/*
    region modules (docs/world.md, from W5 on): each region added to the world keeps its content in its own file, so that the core
    files don't grow with every region; its creatures are in data/bestiary/<id>.js

    a region module imports nothing: it exports plain data and functions that the core files call with what they need (their
    registries and classes), so no module imports the core file that imports it. Every part is optional:

    region: the Region's options (data/regions.js), with its id
    origin: another cradle (data/origins.js, W6): {id, name, description, location, memory, rewards, wake_text}, where a life that starts
        on the very first day can begin once the hero remembers its memory
    reputation_tiers: {reputation_region: [tiers]} (data/reputation_tiers.js); each one is also a reputation region of the hero
        (models/hero.js), rebuilt on load like the others
    market_neighbours: {market_region: [market regions]} (market_saturation.js): a settlement's market, whose saturation trickles into
        the markets it lists
    market_demand: {market_region: [rules]} (data/market_demand.js), added to the rules a region already has (a module can make
        the town pay more for what its region exports); weekly rushes stay in the regions of the first world
    interactables: [{id, name, dialogue}] (data/interactables.js; dialogue is an id)
    memories({memories, Memory}) (data/memories.js)
    achievements({achievements, Achievement}) (data/achievements.js)
    items({item_templates, OtherItem, Material, UsableItem, Artifact, Amulet, Cape, Book, BookData, book_stats}) (items.js), before the gear is
        built; a book (W11) is a Book item and its BookData in book_stats, under the same name
    effects({effect_templates, ActiveEffect}) (active_effects.js)
    dialogues({dialogues, DialogueComponent, Textline, DialogueAction, config}) (data/dialogues.js)
    inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) (data/inventory_templates.js)
    traders({traders, TraderComponent}) (data/traders.js)
    npcs: [{id, name, dialogue, trader}] (data/npcs.js; dialogue and trader are ids)
    locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting,
        LocationActivity, LocationGatheringActivity, GameAction, config, get_tide_text, get_stir_text}) (data/locations.js), after the places
        of the first world, which it can connect to, and after the modules listed before it; get_tide_text() describes the tide now (tides.js),
        get_stir_text() the Stir (stir.js, W11);
        a connection can take alternative_conditions (W6): other conditions, any of which opens it too
    world_events({world_events, WorldEvent}) (data/world_events.js)
    exploration({add_site}) (data/exploration.js)
    passages({add_passage, Passage}) (data/passages.js)
    contracts({add_board, add_template, ContractBoard}) (data/contracts.js)
    property_upgrades({property_upgrades, PropertyUpgrade}) (data/property_upgrades.js)
    recipes({recipes, ItemRecipe}) (crafting_recipes.js, W7): recipes[category][subcategory][id], registered (and their unlocks saved) with
        the others
    spells({spells, Spell, cast_conditions}) (data/spells.js, W8): spells taught in the region, before their ids are set
    worker_halls({worker_halls, WorkerHall, worker_names, config}) (data/workers.js, docs/workers.md H4): the region's hall of hired workers
        (natives: true; reputation_region: the reputation its highest grade and smaller share wait for) and worker_names[region] for its people
    region.climate (W7): the region's own weather (data/regions.js, weather.js): its temperature, how much the seasons and the hours move
        it, no rain, sandstorms; a place can have a climate of its own (W8: always_rains, Thunderhead isle's storm), which its zones share;
        W12: ashfalls ({cycle, days, hours}, like sandstorms) and ash_events (world events, the eruptions: ash falls all day while they last)
    W9: a place's or a way's conditions can read the time (hours, season: a season or a list of them), and are looked at again every
        in-game hour (check_time_gates() in main.js); a way's stats conditions (cold tolerance) are looked at every tick
    W10: a textline can take a price ({health_share, mana, souls_share}: a bargain, paid when it's picked, refused if the hero can't pay);
        a place's or a way's conditions can read the moon (moon_phase), looked at every in-game hour like the time
    W11: region.timeless: no day or night in its places, whose conditions can't read the time (the verifier checks it), but can read the
        Stir (stir: "stirring" | "still", looked at as it turns); a GameAction can take a price too, with mana_share (a share of the max mana,
        1: the whole bar), taken on each attempt whose conditions are met; the condition magic: {full_mana: true}
    W13: region.climate.gales ({cycle, share}: a gale for the first share of every cycle of minutes) and gale_events (world events: the
        tempest, a gale without a pause); a gale place (location type "gale") can take a gale_throw ({to: [safe places], chance, text}, set
        on the place after it's built), the places a gale may throw the hero onto (check_gale_throw() in main.js)
*/

import kingsway from "./kingsway.js";
import brinemouth from "./brinemouth.js";
import gullhaven from "./gullhaven.js";
import saltmarsh from "./saltmarsh.js";
import stillpeak from "./stillpeak.js";
import duneveil from "./duneveil.js";
import scattered_isles from "./scattered_isles.js";
import frostmarch from "./frostmarch.js";
import gloamwood from "./gloamwood.js";
import mirefen from "./mirefen.js";
import underdeep from "./underdeep.js";
import cinder_reaches from "./cinder_reaches.js";
import skyreach from "./skyreach.js";
import unwound_lands from "./unwound_lands.js";

//in this order: a module's locations can connect to those of the modules before it
const region_modules = [kingsway, brinemouth, gullhaven, saltmarsh, stillpeak, duneveil, scattered_isles, frostmarch, gloamwood, mirefen, underdeep, cinder_reaches, skyreach, unwound_lands];

//what a hook put in place of something already in its registry (W9: Frostmarch's longhouse replaced the Swampland tribe's, and its
//wyrm scale the elder wyrm's): the verifier reports them, as a new id should never take an old one
const region_overwrites = [];

/**
 * calls a hook of every module, noting each key of the registry that it gave another object (region_overwrites); a hook can still change
 * what's there (push a connection onto a place, a material onto a recipe)
 * @param {Object} options
 * @param {String} options.hook the hook's name
 * @param {Object} options.registry what the hook adds to
 * @param {Object} options.parts what the hook is given
 * @param {Array} [options.modules] region_modules, or bestiary_modules (data/bestiary/index.js)
 * @param {Function} [options.entries] the registry's [key, object] pairs (the recipes are nested)
 */
function run_region_hooks({hook, registry, parts, modules = region_modules, entries = Object.entries}) {
    modules.forEach((module, index) => {
        if(!module[hook]) {
            return;
        }
        const before = entries(registry);
        module[hook](parts);
        const after = new Map(entries(registry));
        before.forEach(([key, value]) => {
            if(after.get(key) !== value) {
                region_overwrites.push(`The ${hook} hook of ${module.id ? `the region "${module.id}"` : `module ${index + 1}`} replaces "${key}"`);
            }
        });
    });
}

export { region_modules, region_overwrites, run_region_hooks };
