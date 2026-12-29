"use strict";

import Achievement from "../models/achievement.js";
import { availabilities } from "./component_references.js";
import { run_region_hooks } from "./regions/index.js";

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

    //regression achievements: what earns them is in regression_achievement_checks (regression.js)
    achievements["Revenant"] = new Achievement({
        //for the first regression, by the hourglass or by death
        name: "achievement revenant name",
        description: "achievement revenant desc",
        title: "achievement revenant title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.02,
            }
        }
    });
    achievements["Twice-born"] = new Achievement({
        //for the first death (a loop that ended by death)
        name: "achievement twice-born name",
        description: "achievement twice-born desc",
        title: "achievement twice-born title",
        bonuses: {
            xp_multipliers: {
                Stubbornness: 1.2,
            }
        }
    });
    achievements["Wheel of lives"] = new Achievement({
        //for living through 10 loops
        name: "achievement wheel of lives name",
        description: "achievement wheel of lives desc",
        title: "achievement wheel of lives title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.05,
            }
        }
    });
    achievements["Unscathed"] = new Achievement({
        //for ending a loop by the hourglass without a single wound, after some fighting
        name: "achievement unscathed name",
        description: "achievement unscathed desc",
        title: "achievement unscathed title",
        bonuses: {
            xp_multipliers: {
                Evasion: 1.1,
            }
        }
    });
    achievements["Unbroken glass"] = new Achievement({
        //for ending a loop by the hourglass with the "Glass soul" challenge, after some fighting
        name: "achievement unbroken glass name",
        description: "achievement unbroken glass desc",
        title: "achievement unbroken glass title",
        bonuses: {
            xp_multipliers: {
                Combat: 1.1,
            }
        }
    });
    achievements["Challenger"] = new Achievement({
        //for mastering a loop challenge at soul class C or higher
        name: "achievement challenger name",
        description: "achievement challenger desc",
        title: "achievement challenger title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });
    achievements["Ascended soul"] = new Achievement({
        //for reaching soul class S
        name: "achievement ascended soul name",
        description: "achievement ascended soul desc",
        title: "achievement ascended soul title",
        bonuses: {
            xp_multipliers: {
                all: 1.1,
            }
        }
    });
    achievements["Foretold"] = new Achievement({
        //for fulfilling every omen of a life (data/omens.js)
        name: "achievement foretold name",
        description: "achievement foretold desc",
        title: "achievement foretold title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });
    achievements["Fate-changer"] = new Achievement({
        //for making a world event end otherwise than in an earlier life (data/world_events.js)
        name: "achievement fate-changer name",
        description: "achievement fate-changer desc",
        title: "achievement fate-changer title",
        bonuses: {
            xp_multipliers: {
                Perception: 1.1,
            }
        }
    });
    achievements["Avenger"] = new Achievement({
        //for killing the monster that killed you in a past life (the nemesis, see regression.js)
        name: "achievement avenger name",
        description: "achievement avenger desc",
        title: "achievement avenger title",
        bonuses: {
            xp_multipliers: {
                Stubbornness: 1.1,
            }
        }
    });
    achievements["Resonant soul"] = new Achievement({
        //for resonating with past lives of config.resonance_achievement_callings different callings (see regression.js)
        name: "achievement resonant soul name",
        description: "achievement resonant soul desc",
        title: "achievement resonant soul title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });

    //the Undercroft (docs/world.md, W4): the deepest floor ever cleared, in all lives (regression_state.dungeon_record, checked in regression.js)
    achievements["Delver"] = new Achievement({
        name: "achievement delver name",
        description: "achievement delver desc",
        title: "achievement delver title",
        bonuses: {
            stats: {
                attack_points: {multiplier: 1.02},
            }
        }
    });
    achievements["Deep delver"] = new Achievement({
        name: "achievement deep delver name",
        description: "achievement deep delver desc",
        title: "achievement deep delver title",
        bonuses: {
            stats: {
                evasion_points: {multiplier: 1.02},
            }
        }
    });
    achievements["Abyss walker"] = new Achievement({
        name: "achievement abyss walker name",
        description: "achievement abyss walker desc",
        title: "achievement abyss walker title",
        bonuses: {
            stats: {
                max_health: {multiplier: 1.03},
            }
        }
    });
    achievements["Heart of the Undercroft"] = new Achievement({
        name: "achievement heart of the undercroft name",
        description: "achievement heart of the undercroft desc",
        title: "achievement heart of the undercroft title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.05,
            }
        }
    });

    //the bestiary (docs/bestiary.md, B6; checked by get_earned_bestiary_achievements() in bestiary_knowledge.js)
    achievements["Naturalist"] = new Achievement({
        //for killing every creature of classes F to D at least once, in any life
        name: "achievement naturalist name",
        description: "achievement naturalist desc",
        title: "achievement naturalist title",
        bonuses: {
            xp_multipliers: {
                Butchering: 1.1,
            }
        }
    });
    achievements["Monster hunter"] = new Achievement({
        //for killing every creature of classes C to A at least once, in any life
        name: "achievement monster hunter name",
        description: "achievement monster hunter desc",
        title: "achievement monster hunter title",
        bonuses: {
            xp_multipliers: {
                "Giant slayer": 1.1,
            }
        }
    });
    achievements["Slayer of ages"] = new Achievement({
        //for killing every creature of class S at least once, in any life (guardians left out)
        name: "achievement slayer of ages name",
        description: "achievement slayer of ages desc",
        title: "achievement slayer of ages title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });
    achievements["Bestiarist"] = new Achievement({
        //for config.bestiarist_studied_kinds kinds of creatures studied (50 kills each)
        name: "achievement bestiarist name",
        description: "achievement bestiarist desc",
        title: "achievement bestiarist title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.02,
            }
        }
    });

    achievements["Cartographer"] = new Achievement({
        //for config.cartographer_discoveries discoveries charted, in all lives (docs/world.md, W2; exploration.js)
        name: "achievement cartographer name",
        description: "achievement cartographer desc",
        title: "achievement cartographer title",
        bonuses: {
            xp_multipliers: {
                Exploration: 1.1,
                Wanderlust: 1.1,
            }
        }
    });

    achievements["Seasoned traveller"] = new Achievement({
        //for config.seasoned_traveller_passages passages taken, in all lives (docs/world.md, W3; data/passages.js)
        name: "achievement seasoned traveller name",
        description: "achievement seasoned traveller desc",
        title: "achievement seasoned traveller title",
        bonuses: {
            xp_multipliers: {
                Wanderlust: 1.1,
            }
        }
    });

    achievements["Stonewalker"] = new Achievement({
        //for being attuned to every waystone at once (docs/world.md, W3; data/waystones.js)
        name: "achievement stonewalker name",
        description: "achievement stonewalker desc",
        title: "achievement stonewalker title",
        bonuses: {
            xp_multipliers: {
                "Mana control": 1.05,
                Wanderlust: 1.05,
            }
        }
    });

    //reputation tiers (data/reputation_tiers.js)
    achievements["Pride of the village"] = new Achievement({
        //for reaching the "Honoured" tier in the village
        name: "achievement pride of the village name",
        description: "achievement pride of the village desc",
        title: "achievement pride of the village title",
        bonuses: {
            xp_multipliers: {
                Haggling: 1.1,
            }
        }
    });
    achievements["Hero of the village"] = new Achievement({
        //for reaching the "Hero" tier in the village
        name: "achievement hero of the village name",
        description: "achievement hero of the village desc",
        title: "achievement hero of the village title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.02,
            }
        }
    });
    achievements["Friend of the tribe"] = new Achievement({
        //for reaching the "Respected" tier with the Swampland tribe
        name: "achievement friend of the tribe name",
        description: "achievement friend of the tribe desc",
        title: "achievement friend of the tribe title",
        bonuses: {
            xp_multipliers: {
                Swimming: 1.1,
            }
        }
    });

    //adventurers' guild (contracts.js, data/guilds.js)
    achievements["Registered"] = new Achievement({
        //for joining the adventurers' guild
        name: "achievement registered name",
        description: "achievement registered desc",
        bonuses: {
            xp_multipliers: {
                Haggling: 1.05,
            }
        }
    });
    achievements["Seasoned contractor"] = new Achievement({
        //for handing in config.contract_achievement_count contracts and commissions in one life
        name: "achievement seasoned contractor name",
        description: "achievement seasoned contractor desc",
        title: "achievement seasoned contractor title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.02,
            }
        }
    });
    achievements["Devout"] = new Achievement({
        //for config.devout_offerings offerings at the temple altar, in all lives (game_stats.altar_offerings)
        name: "achievement devout name",
        description: "achievement devout desc",
        title: "achievement devout title",
        bonuses: {
            xp_multipliers: {
                Piety: 1.1,
            }
        }
    });
    //hired workers (docs/workers.md, H4), granted by grant_worker_achievements() in main.js
    achievements["Employer"] = new Achievement({
        //for hiring a first worker
        name: "achievement employer name",
        description: "achievement employer desc",
        title: "achievement employer title",
        bonuses: {
            xp_multipliers: {
                Stewardship: 1.05,
            }
        }
    });
    achievements["Crew boss"] = new Achievement({
        //for employing config.crew_boss_workers workers at once
        name: "achievement crew boss name",
        description: "achievement crew boss desc",
        title: "achievement crew boss title",
        bonuses: {
            xp_multipliers: {
                Stewardship: 1.1,
            }
        }
    });
    achievements["Many hands"] = new Achievement({
        //for config.many_hands_hires hires, over all lives (game_stats.workers_hired)
        name: "achievement many hands name",
        description: "achievement many hands desc",
        title: "achievement many hands title",
        bonuses: {
            xp_multipliers: {
                Stewardship: 1.1,
            }
        }
    });
    achievements["Steward"] = new Achievement({
        //for Stewardship at its highest level
        name: "achievement steward name",
        description: "achievement steward desc",
        title: "achievement steward title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.02,
            }
        }
    });
    achievements["Rank A"] = new Achievement({
        //for passing the exam to rank A
        name: "achievement rank a name",
        description: "achievement rank a desc",
        title: "achievement rank a title",
        bonuses: {
            xp_multipliers: {
                Combat: 1.05,
            }
        }
    });
    achievements["Rank X"] = new Achievement({
        //for passing the exam to rank X, the highest
        name: "achievement rank x name",
        description: "achievement rank x desc",
        title: "achievement rank x title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });

    //ranks of the Mages' guild (its exams, data/locations.js)
    achievements["Rank Magus"] = new Achievement({
        name: "achievement rank magus name",
        description: "achievement rank magus desc",
        title: "achievement rank magus title",
        bonuses: {
            xp_multipliers: {
                Spellcasting: 1.05,
            }
        }
    });
    achievements["Rank Archmagus"] = new Achievement({
        name: "achievement rank archmagus name",
        description: "achievement rank archmagus desc",
        title: "achievement rank archmagus title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.03,
            }
        }
    });

    //zone guardians (class C to S, see their ChallengeZones in data/locations.js)
    //docs/gameplay.md, 2 (Done, R1): the chief's trial
    achievements["Champion of the tribe"] = new Achievement({
        name: "achievement champion of the tribe name",
        description: "achievement champion of the tribe desc",
        title: "achievement champion of the tribe title",
        bonuses: {
            xp_multipliers: {
                "Poison resistance": 1.1,
            }
        }
    });
    achievements["Horned elder"] = new Achievement({
        name: "achievement horned elder name",
        description: "achievement horned elder desc",
        title: "achievement horned elder title",
        bonuses: {
            xp_multipliers: {
                Evasion: 1.1,
            }
        }
    });
    achievements["Lake matriarch"] = new Achievement({
        name: "achievement lake matriarch name",
        description: "achievement lake matriarch desc",
        title: "achievement lake matriarch title",
        bonuses: {
            xp_multipliers: {
                "Giant slayer": 1.1,
            }
        }
    });
    achievements["Starfall colossus"] = new Achievement({
        name: "achievement starfall colossus name",
        description: "achievement starfall colossus desc",
        title: "achievement starfall colossus title",
        bonuses: {
            xp_multipliers: {
                "Iron skin": 1.1,
                "Shield blocking": 1.1,
            }
        }
    });
    achievements["The first weaver"] = new Achievement({
        name: "achievement first weaver name",
        description: "achievement first weaver desc",
        title: "achievement first weaver title",
        bonuses: {
            xp_multipliers: {
                all_skill: 1.05,
            }
        }
    });
})();




//the achievements of the regions added from W5 on (data/regions/index.js)
run_region_hooks({hook: "achievements", registry: achievements, parts: {achievements, Achievement}});

Object.keys(achievements).forEach(id => {
    achievements[id].achievement_id = id;

    availabilities["achievement"][id] = achievements[id].getAvailabilityComponent();
    availabilities["achievement_notification"][id] = achievements[id].getNotificationComponent().getAvailabilityComponent();
});

export { achievements };
