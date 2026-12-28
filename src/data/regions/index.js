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
    items({item_templates, OtherItem, Material, UsableItem, Artifact, Amulet, Cape}) (items.js), before the gear is built
    effects({effect_templates, ActiveEffect}) (active_effects.js)
    dialogues({dialogues, DialogueComponent, Textline, DialogueAction, config}) (data/dialogues.js)
    inventory_templates({inventory_templates, TradeItem, TradeItemGroup}) (data/inventory_templates.js)
    traders({traders, TraderComponent}) (data/traders.js)
    npcs: [{id, name, dialogue, trader}] (data/npcs.js; dialogue and trader are ids)
    locations({locations, SafeLocation, CombatZone, ChallengeZone, LocationHousing, LocationProperty, LocationCrafting,
        LocationActivity, LocationGatheringActivity, GameAction, config, get_tide_text}) (data/locations.js), after the places of the
        first world, which it can connect to, and after the modules listed before it; get_tide_text() describes the tide now (tides.js);
        a connection can take alternative_conditions (W6): other conditions, any of which opens it too
    world_events({world_events, WorldEvent}) (data/world_events.js)
    exploration({add_site}) (data/exploration.js)
    passages({add_passage, Passage}) (data/passages.js)
    contracts({add_board, add_template, ContractBoard}) (data/contracts.js)
    property_upgrades({property_upgrades, PropertyUpgrade}) (data/property_upgrades.js)
    recipes({recipes, ItemRecipe}) (crafting_recipes.js, W7): recipes[category][subcategory][id], registered (and their unlocks saved) with
        the others
    spells({spells, Spell, cast_conditions}) (data/spells.js, W8): spells taught in the region, before their ids are set
    region.climate (W7): the region's own weather (data/regions.js, weather.js): its temperature, how much the seasons and the hours move
        it, no rain, sandstorms; a place can have a climate of its own (W8: always_rains, Thunderhead isle's storm), which its zones share
    W9: a place's or a way's conditions can read the time (hours, season: a season or a list of them), and are looked at again every
        in-game hour (check_time_gates() in main.js); a way's stats conditions (cold tolerance) are looked at every tick
*/

import kingsway from "./kingsway.js";
import brinemouth from "./brinemouth.js";
import gullhaven from "./gullhaven.js";
import saltmarsh from "./saltmarsh.js";
import stillpeak from "./stillpeak.js";
import duneveil from "./duneveil.js";
import scattered_isles from "./scattered_isles.js";
import frostmarch from "./frostmarch.js";

//in this order: a module's locations can connect to those of the modules before it
const region_modules = [kingsway, brinemouth, gullhaven, saltmarsh, stillpeak, duneveil, scattered_isles, frostmarch];

export { region_modules };
