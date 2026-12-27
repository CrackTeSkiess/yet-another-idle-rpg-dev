"use strict";

/*
    creatures of the regions added from W5 on (docs/world.md), one file per region: each exports enemies({enemy_templates, Enemy,
    enemy_sizes}), which enemies.js calls before it sets up the ids; like the region modules (data/regions/index.js), they import nothing
*/

import kingsway from "./kingsway.js";
import brinemouth from "./brinemouth.js";
import gullhaven from "./gullhaven.js";
import saltmarsh from "./saltmarsh.js";
import stillpeak from "./stillpeak.js";

const bestiary_modules = [kingsway, brinemouth, gullhaven, saltmarsh, stillpeak];

export { bestiary_modules };
