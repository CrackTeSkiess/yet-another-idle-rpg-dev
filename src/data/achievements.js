"use strict";

import Achievement from "../models/achievement.js";
import { availabilities } from "./component_references.js";

availabilities["achievement"] = {};
availabilities["achievement_notification"] = {};

const achievements = {};

(()=>{
    achievements["Rat"] = new Achievement({
        //for eating rat meat with full possible rat equipment
        name: "achievement rat name",
        description: "achievement rat desc",
        title: "achievement rat title",
        bonuses: {
            xp_multipliers: {
                Perception: 1.1,
            },
        },
    });
    achievements["Twisted fate"] = new Achievement({
        //for doing the memory restoration ritual
        name: "achievement fate name",
        description: "achievement fate desc",
        bonuses: {
            xp_multipliers: {
                all: 2, //big big buff
            }
        }
    });
    achievements["Rats in trenchcoats"] = new Achievement({
        //for finding all 4 rats
        name: "achievement trenchcoats name",
        description: "achievement trenchcoats desc",
        title: "achievement trenchcoats title",
        bonuses: {
            xp_multipliers: {
                Perception: 1.2,
            }
        }
    });
    achievements["Not dead yet"] = new Achievement({
        //for losing consciousness in combat 10 times
        name: "achievement not dead yet name",
        description: "achievement not dead yet desc",
        title: "achievement not dead yet title",
        bonuses: {
            xp_multipliers: {
                Stubbornness: 1.1,
            }
        }
    });
})();




Object.keys(achievements).forEach(id => {
    achievements[id].achievement_id = id;

    availabilities["achievement"][id] = achievements[id].getAvailabilityComponent();
    availabilities["achievement_notification"][id] = achievements[id].getNotificationComponent().getAvailabilityComponent();
});

export { achievements };
