"use strict";

import { TraderComponent } from "../components/trader_component.js";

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
    traders["town alchemist"] = new TraderComponent({
        inventory_template: "Alchemist",
        is_unlocked: true,
        profit_margin: 20,
    });
})();


export { traders };