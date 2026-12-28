"use strict";

import { TraderComponent } from "../components/trader_component.js";
import { run_region_hooks } from "./regions/index.js";

const traders = {};

//create traders
(function(){
    traders["village trader"] = new TraderComponent({
        inventory_template: "Basic",
        is_unlocked: false,
        trade_text: "Trade on the village market",
        unlock_message: "You can now visit the village market",
        profit_margin: 4,
        display_conditions: {world_events: {inactive: "Ravaged village"}}, //closed while the village recovers from the wolves (data/world_events.js)
    });
    traders["caravan trader"] = new TraderComponent({
        //only in the village during the "Merchant caravan" world event (data/world_events.js)
        inventory_template: "Caravan",
        is_unlocked: true,
        trade_text: "Trade with the merchant caravan",
        profit_margin: 6,
        display_conditions: {world_events: {active: "Merchant caravan"}},
    });
    traders["fair trader"] = new TraderComponent({
        //only in the town square during the "Summer fair" world event (data/world_events.js): rare herbs, gems and fine glass
        inventory_template: "Summer fair",
        is_unlocked: true,
        trade_text: "Browse the stalls of the summer fair",
        profit_margin: 5,
        display_conditions: {world_events: {active: "Summer fair"}},
    });
    traders["old woman's remedies"] = new TraderComponent({
        //the old woman of the slums sells remedies at cost for a week after the fever was contained ("Grateful slums" world event)
        inventory_template: "Slums remedies",
        is_unlocked: true,
        trade_text: "Buy remedies from the old woman",
        profit_margin: 1.5,
        display_conditions: {world_events: {active: "Grateful slums"}},
    });
    traders["suspicious trader"] = new TraderComponent({
        inventory_template: "Slums",
        is_unlocked: true,
        profit_margin: 8,
    });
    traders["swampland trader"] = new TraderComponent({
        inventory_template: "Swamp",
        is_unlocked: true,
        profit_margin: 7,
    });

    traders["nekomimi trader"] = new TraderComponent({
        inventory_template: "Cafe trader",
        is_unlocked: false,
        profit_margin: 24,
    });
    traders["cat cafe trader"] = new TraderComponent({
        inventory_template: "Cafe trader",
        is_unlocked: false,
        profit_margin: 24,
    });

    traders["resource trader"] = new TraderComponent({
        inventory_template: "Resource trader",
        is_unlocked: true,
        profit_margin: 20,
    });
    traders["weapon trader"] = new TraderComponent({
        inventory_template: "Weapon trader",
        is_unlocked: true,
        profit_margin: 20,
    });
    traders["armor trader"] = new TraderComponent({
        inventory_template: "Armor trader",
        is_unlocked: true,
        profit_margin: 20,
    });
    traders["mages library"] = new TraderComponent({
        //the Mages' guild library (docs/magic.md): members only, grimoires by rank
        inventory_template: "Mages' library",
        is_unlocked: true,
        trade_text: "Browse the guild's library",
        profit_margin: 2,
        display_conditions: {guild_ranks: {Mages: 0}},
    });
    traders["antiquarian"] = new TraderComponent({
        //the antique store (docs/bestiary.md, B6): old books
        inventory_template: "Antiquarian",
        is_unlocked: true,
        trade_text: "Browse the antiquarian's shelves",
        profit_margin: 3,
    });
    traders["town alchemist"] = new TraderComponent({
        inventory_template: "Alchemist",
        is_unlocked: true,
        profit_margin: 20,
    });
})();

//the traders of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "traders", registry: traders, parts: {traders, TraderComponent}});

export { traders };