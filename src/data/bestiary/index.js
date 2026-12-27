"use strict";

/*
    creatures of the regions added from W5 on (docs/world.md), one file per region: each exports enemies({enemy_templates, Enemy,
    enemy_sizes}), which enemies.js calls before it sets up the ids; like the region modules (data/regions/index.js), they import nothing
*/

import kingsway from "./kingsway.js";
import brinemouth from "./brinemouth.js";

const bestiary_modules = [kingsway, brinemouth];

export { bestiary_modules };
