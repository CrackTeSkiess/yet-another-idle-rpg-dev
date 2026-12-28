"use strict";

/*
    creatures of the regions added from W5 on (docs/world.md), one file per region: each exports enemies({enemy_templates, Enemy,
    enemy_sizes, add_active_effect}), which enemies.js calls before it sets up the ids; like the region modules (data/regions/index.js),
    they import nothing (a venomous creature's on_hit calls the add_active_effect it's given, W7)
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

const bestiary_modules = [kingsway, brinemouth, gullhaven, saltmarsh, stillpeak, duneveil, scattered_isles, frostmarch, gloamwood, mirefen, underdeep, cinder_reaches, skyreach, unwound_lands];

export { bestiary_modules };
