# World: plan

The goal is a world too big for one life.

Lives are not identical. What a life keeps lets the next one skip the zones, quests and schools it has outgrown. But past
the early classes, every life ends at the same frontier. From the ninth life on, the hero reaches it in 15 to 18 hours of a
60-hour life, and spends the rest in the same thirteen A and S zones, until the S soul, some 45 lives later.

This plan has three aims:

- make the world several times larger, so that the 45 hours of each life at the frontier are spread over many regions;
- make each life a different journey, chosen from what it inherits: its stats, gear, skills, schools and memories;
- give the world a depth that outlasts regressions.

It puts most of the new content where the hours go, at classes B to S.

Rules for every phase:

- **The world replays the same way in every loop.** The regression is built on it: world events are foreseen, memories
  shorten what was learned, and anchors return to a moment. Variety comes from the size of the world and from the hero's
  choices, never from random seeds.
- **No class above S.** The new regions sit in the classes F to S and their sub-tiers. A creature keeps to its stat band
  (`docs/bestiary.md`), and drops the materials of its class (`docs/materials.md`).
- **Original content.** Places, peoples and creatures are original, or come from old folklore, written in the game's own words.
- **A region's content lives in its own file.** `src/data/regions/<id>.js` holds its places, NPCs, traders and dialogues. Its
  creatures go in `src/data/bestiary/<id>.js`. The core files register what each one exports, so no module imports the core
  file that imports it.
- **The usual checks.** New text keys go in `locales/english.js`. The verifier checks every new id and reference. Each phase
  gets one headless test, then a run of the whole suite. Each visible change gets one changelog line, spoilers wrapped.

## What exists

| | Now |
|---|---|
| Locations | 110: 42 safe places, 44 combat zones, 24 challenges (story fights, exams, guardians) |
| Settlements with traders | 3: the Village, the Town (square, districts, slums, farms), the Swampland tribe |
| Market and reputation regions | 4: Village, Slums, Town, Swamp |
| Traders, NPCs, quests, world events | 14, 36, 20, 11 |
| Bestiary | 84 creatures, 12 per class |
| Crafting stations | Village (1), Swampland tribe (2), Mages' workshop (2), Artisans' quarter (3), Townhouse workshop (4), Overgrown workshop (5–6), Timeless forge (7) |

**The geography.** Five branches leave the Village:

- the caves, and through them the mountains (Mountain camp: classes D to S);
- the forest road, to the Town, the canyon, the lake, then the Motherwood and its two hubs (Starfall crater, Hollow of ages);
- the river, down to the lake beach, the waterfall and the swamp.

At one game minute per second, the farthest place (the Swampland tribe) is about 42 game hours away. That is 42 real minutes.
The Hollow of ages is under 10 game hours away.

**What a later life keeps:**

- skills, known spells, books, stances, achievements and the bestiary;
- the soul upgrades: attributes (flat stats), "Sharpened soul" and the others, "Soulbound" purse, chest, gear, deeds and pocket,
  imprinted items, the level share;
- memories, which cut the NPC chains short: the elder, the craftsman, the guard, the farm, the swamp chief, the fate reading,
  the guild exams and the mages' trials;
- "Remembered paths" (soul class C), which keeps every place found, so the clears that open zones aren't needed again.

What it loses is the world: reputation, guild rank, quest flags, money and the carried items (unless Soulbound), and the
places found (without "Remembered paths").

**The time.** The soul model (`balance_report()`, default assumptions) shortens each life's climb with what it keeps: ×0.92 per
loop and the upgrades, down to about ×0.15.

| Life | To farm C | To farm A | To farm S | Soul class at the end |
|---|---|---|---|---|
| 1 | 18 h | 60 h | 100 h | C |
| 3 | 8 h | 28 h | 47 h | B |
| 9 | 3 h | 11 h | 18 h | A |
| 21 to 53 | under 3 h | about 9 h | about 15 h | A (S at life 53, 3180 h) |

- **The early road is skipped.** The F to C climb takes about 190 hours over all 53 lives.
- **The frontier is where the hours go.** From the ninth life, about 45 of each life's 60 hours pass at the A–S frontier. That
  comes to about 2000 hours in the same thirteen A and S zones of five hubs: the Eyrie, Starfall crater, Hollow of ages, Miasma
  meadow and Wyrm's roost.
- **A 60-hour loop lasts about 150 game days**, from 1 April (summer) to the end of August (autumn). Winter starts on day 183, so
  it's only reached in long loops or from an anchor. All eleven world events fall between 3 and 22 April.

**Unused.** The Town's "Dungeon entrance" is an empty place from upstream. Heat resistance is a skill that nothing uses.

## Goals

1. **A world bigger than a life.** At the A–S stage, one loop should reach about a third of the world. Neighbouring regions
   are one to three game days apart (24 to 72 real minutes); far ones are a week or more.
2. **Different lives.** Each life chooses where to spend its hours:
   - several regions of each class are open at once;
   - a life skips what it has outgrown and goes straight where its inherited power lets it;
   - fresh loops can start from other places ("Other cradles");
   - events are spread over the whole 150 days of a loop.

   So each life is planned: where to go, when, and what to leave aside.
3. **Depth that persists.** A deep dungeon whose record survives regressions. Exploration whose knowledge is kept as memories.
   A first visit to a region pays souls once in all lives.
4. **Breadth where the hours are.** Most new zones and creatures are at classes B to S.

| | Now | After the plan |
|---|---|---|
| Regions (atlas) | none (4 market regions) | 25: the 11 existing groups named, 14 new |
| Settlements with traders | 3 | 16 |
| Locations | 110 | about 310, plus the Undercroft's 100 floors in one place |
| Combat zones | 44 | about 150 |
| Bestiary | 84 (12 per class) | about 210 (F 18, E 24, D 24, C 30, B 36, A 39, S 39) |
| Traders / NPCs | 14 / 36 | about 45 / 110 |
| World events | 11, all in April | about 30, from April to winter |
| Crafting stations of tier 7 | 1 | 2 |

## Decisions (recommended)

1. **Regions are data.** `src/data/regions.js` defines `regions[id] = new Region({...})`. Every location gets an explicit
   `region`, and `get_location_region()` keeps its role for markets and reputation. A region and a market region are two
   things:
   - every place belongs to a region of the atlas;
   - only settlements have a reputation and market rules.
2. **Travel times grow with the map.**
   - Within a region, places are minutes to hours apart, as now. Between regions, it's days.
   - Ships, caravans and flights run on fixed timetables (the world is deterministic) and charge a fare.
   - Waystones, late in the game, make the far regions reachable in minutes, for mana or a shard.
   - Travel stays idle time, shortened by Wanderlust.
3. **Places are found, not listed.** Hidden places, resources and secrets come from exploring: an activity that takes time
   and skill. Where things are is a memory ("charted"), kept by regressions, so a later life finds a known place at a
   fraction of the cost. "Remembered paths" keeps what exploring unlocked, like any other unlocked place.
4. **Every new region has:**
   - a settlement (an inn, traders, a guild branch's board, a crafting station of its tier, a property);
   - 4 to 7 combat zones over its class range, and a guardian if it reaches class C;
   - 4 to 6 hidden places found by exploring (W2): a secret zone, a hermit, a shrine, a cache;
   - 2 to 4 gathering resources and 1 to 3 world events;
   - a reputation with tiers and its market rules;
   - 8 to 12 creatures of its own, one memory, and two achievements ("Charted …", "… guardian") with titles;
   - one mechanical twist, so it isn't the same zones with new names (see "Regions").
5. **Gates are varied.** Each region asks for one to three things among:
   - a soul class, a guild rank or a reputation;
   - an item (a passage, climbing gear, a warm coat, a water-breathing draught);
   - a skill level (Climbing, Swimming, Cold resistance, Heat resistance);
   - a quest or a memory.

   Two or three regions of each class are open at once, so the order is the player's choice.
6. **A later life skips what it has outgrown.**
   - **Every gate has a way that a later life meets from what it keeps:** a skill, the soul class, a memory, a book, Soulbound
     or imprinted gear, a soul upgrade. A gate on the world alone (a reputation, a guild rank, zone clears, a quest flag) always
     has such an alternative, so no life must replay a chain to get somewhere.
   - **A region is entered when the hero is ready, not after its story.** Its quests and its NPCs' chains give rewards and
     reputation, but none of them is the only door, and each long chain has a memory that cuts it short, like the elder's.
   - **Skipping loses nothing.** The first-visit souls, the first clears, the guardian and the charted secrets wait for
     whichever life comes.
   - **Inherited power opens what a first life can't.** About a third of the hidden places (W2) are in lower regions, behind a
     high skill or a soul class: an old well that leads to a flooded vault at Swimming 40, a ledge at Climbing 45, a sealed
     shrine at Strength of mind 30. A strong hero going back through an old region finds something new there.
7. **Regions feed callings and schools.** Each region trains some skill categories more than others (the categories a
   resonance reads), and teaches the later spells of one or two schools:

   | Region | Categories it trains most | School |
   |---|---|---|
   | Brinemouth, the Saltmarsh coast | Gathering (fishing), Activity (swimming), Character (haggling) | — |
   | Duneveil | Environmental (Heat resistance), Character (Breathing, Persistence) | Elementalism (fire) |
   | The Scattered isles | Activity (swimming, climbing), Gathering (fishing) | Warding (Tidebreath) |
   | Frostmarch | Environmental (Cold resistance), Weapon | Elementalism (frost) |
   | The Gloamwood, Mirefen | Environmental (Strength of mind), Character (Poison resistance, Medicine), Crafting (alchemy) | Mending |
   | The Underdeep | Environmental (Strength of mind, Scrambling), Gathering (mining) | Warding (Mind ward) |
   | The Cinder reaches | Crafting (smelting, forging), Environmental (Heat resistance) | Elementalism (fire) |
   | Skyreach | Activity (climbing, Equilibrium), Character (Breathing) | Elementalism (lightning) |
   | The Unwound lands | Magic | Chronomancy |

   A life planned around a calling (with a resonance) or a school picks its regions. A life that leaves a school aside can
   still go there, but has nothing to learn from its teachers.
8. **The calendar fills the loop.** New world events are spread from April to winter, mostly in the regions far from the
   Village. Seasonal places (a lake that freezes in winter, a desert bloom after the autumn rains) reward long loops and late anchors.
9. **The interface stays readable.** No place lists more than about eight exits: a region's hub leads to its sub-areas. Fast
   travel and the atlas group places by region.
10. **Balance after each region.**
   - Souls decay per kind of creature, so more kinds per class make souls come faster. Re-tune the thresholds after each
     region phase, to keep the S soul at about 3200 hours.
   - The soul model gains a `travel_hours` assumption: the hours a loop spends reaching its frontier.
   - The combat model takes the new creatures into each class's median.
11. **What this plan leaves out:** mounts, procedural or random regions, classes above S, settlements the player builds,
   and naval combat.

## Regions

The existing places are grouped into eleven named regions in W1, with no change to them: the Village, the caves, the
mountains, the forest road, the Town, the slums, the river, the swamp, the Motherwood, Starfall crater and the Hollow of
ages. The fourteen new regions:

| Region | Classes | Reached from | Travel | Gate | Settlement | Twist |
|---|---|---|---|---|---|---|
| The Kingsway | E–D | Town outskirts | 1 day | a toll (waived at Town reputation 300) | Crossroads inn | road toll, an inn's rented bed, highwaymen |
| Brinemouth | D–C | the Kingsway | 1 day | none | the port city | ships, tides, imports and exports |
| The Saltmarsh coast | C | Brinemouth, Gullhaven | 1 day | none | Gullhaven (origin) | zones open at low tide only |
| Gullhaven (origin) | F–E | the coast | — | memory | fishing hamlet | another start for a fresh loop |
| Stillpeak cloister (origin) | F–E | Mountain path | 1 day | memory, or Climbing 10 | the cloister | another start; meditation, early magic |
| Duneveil | C–B | Town farms | 2 days | a desert guide (a quest), Heat resistance 15, or the memory "The desert road" | Mirage well (oasis town) | heat, sandstorms, cold nights, a buried city |
| The Scattered isles | B–A | Brinemouth, by ship | 2–3 days | a passage (the fare) | Shellharbour | underwater zones, storms, island hopping |
| Frostmarch | B–A | Mountain camp, over the High pass | 2 days | a warm coat or Cold resistance 15; the north road opens after 3 clears of the High pass, or with the memory "The north road" | Rimehold (fort town) | cold, frozen places, a winter-only crossing, migrating herds |
| The Gloamwood | B–A | the Motherwood | 1 day | follow the wisps at night, Strength of mind 10 | the Thorn court (fey) | endless dusk, illusions, bargains, the wild hunt |
| Mirefen | A | the Sunken grove | 1 day | the bog witch's punt (Swamp reputation 1000), or Poison resistance 25 | the bog witch's stilt-house | leeches, rot, a drowned keep |
| The Underdeep | B–S | the Mysterious depths' second gate | 1 day down | the gate's test (was M8) | Glimmerhold (the lantern-keepers) | no daylight, crystal mining, eldritch depths |
| The Cinder reaches | A–S | Starfall crater | 2 days | Heat resistance 20, or soul class A | the Ember forge (smiths' enclave) | ash and heat, eruptions, a second tier 7 forge |
| Skyreach | A–S | the Eyrie, by griffon flight | half a day | a flight (guild rank A and the fare), or the Wind stair (Climbing 40) | the Windward abbey | flights at dawn, gales, falls |
| The Unwound lands | S | the Hollow of ages | 2 days | the memory "The first weaver", soul class A | the Still hour (a village stuck in one hour) | broken time; where the cracked hourglass was cast |

Plus **the Undercroft**: a deep dungeon of 100 floors under the Town (F to S), at the old "Dungeon entrance".

### The Kingsway (E–D)

The high road from the Town to the coast. It's the first long walk: a day out to the Crossroads inn, a day on to Brinemouth.

- **Safe:** Crossroads inn (a rented bed, a pedlar, the innkeeper's rumours), Toll bridge (a fee, or a Town reputation that
  waives it), Warden's fort (the road warden's bounties, a guild board).
- **Zones:**
  - Highwaymen's copse (E, human), Old quarry (E–D: stone, iron, quarry beasts);
  - Barrowfield, an old battlefield of the restless dead (D, undead), Reedmere ford (D, aquatic);
  - Burned farmstead (D: only after the "Raiders on the road" event ends badly).
- **Fight:** the highwayman captain (a story fight, D).
- **Event:** "Raiders on the road" (a date in May). Clearing the copse first means it ends "the road held"; otherwise it ends
  "the road burned".

### Brinemouth (D–C)

The second city, a harbour at the river's mouth.

- **Safe:** Harbour, Fish market, Shipwrights' yard (passages), Lighthouse point, Old town (the guild branch, a temple of the
  tides with an altar), Sailors' rest (inn), Harbour loft (a property, with a tier 4 dockside forge to buy as an upgrade).
- **Zones:** Brinemouth sewers (D), Drowned quarter (C: flooded streets, drowned dead), Smugglers' caves (C, human),
  Lighthouse rocks (C, birds).
- **Twists:**
  - **Tides:** some coastal zones open at low tide only, on a fixed table, so the same in every loop (done with a `tide` condition, see "Done (W5)").
  - **Imports and exports:** goods bought cheap here sell high inland, and back. These are new trade goods with
    `market_demand` rules.
  - **Passages** to the Scattered isles, to Gullhaven, and along the coast.
- **Event:** "The regatta" (June: contests like the summer fair's).

### The Saltmarsh coast (C) and Gullhaven (F–E, an origin)

- **Coast zones:** Tide pools (C, low tide), Gull cliffs (C, birds), Wreck cove (C, aquatic and human), Kelp shallows (C+,
  wet). Gathering: salt flats (salt), driftwood, a seaweed harvest.
- **Gullhaven:** a fishing hamlet. As an origin (see "Other cradles") it gets the early content a start needs: the
  net-mender who takes the hero in, a first weapon, four F–E zones (Crab beach, Gull rocks, the Smugglers' cellar, Seal
  skerry) and a few small quests.
- **Guardian:** "the Old Shellback" (C+, a vast crab), five clears of the Kelp shallows.

### Stillpeak cloister (F–E, an origin)

- **Safe:** a monastery on the heights above the Mountain path, reached by a climb.
- **Zones:** four F–E zones (Goat trails, Hare fields, the Wolf pass, the Ice cellar).
- **Teachings:** meditation, Strength of mind and Mana control.
- **The abbot:** opens an early way to the awakening, for a fee and a long sitting, as an alternative to the magus.
- **The road down:** leads to the Mountain camp once the hero is strong enough.

### Duneveil (C–B)

A desert south of the Town farms.

- **Safe:** Mirage well (the oasis town: a spice merchant, a glassblower, water-sellers, the guild board), the caravanserai
  (inn).
- **Zones:**
  - Red dunes (C, scorching 1), Scorpion rocks (C+);
  - the Sandsea (B, scorching 2, sandstorms);
  - the Buried city in three parts: Gate, Halls, Sunken palace (B to B+, undead and constructs; the palace with
    `resets_progress_on_leave`).
- **Gathering:** the Salt pan, the Glass flats (sand for glassmaking).
- **Twists:**
  - **Heat:** a new location type, "scorching", gives Heat resistance a use.
  - **Sandstorms:** a regional weather, so the region's weather reads its own climate. During a storm, the Sandsea's
    spawns change and gathering slows.
  - **Cold nights:** a wide day–night temperature range.
- **Guardian:** "the Sun-eaten king" (B+), in the Sunken palace.
- **Events:** "The great caravan" (July, rare goods); "The autumn rains" (October, the desert blooms: herbs found nowhere else).

### The Scattered isles (B–A)

Reached by ship from Brinemouth (two sailings a week, 2–3 days).

- **Safe:** Shellharbour on Turtleback isle (hub: fishers, a pearl trader).
- **Zones:**
  - Turtleback shallows (B), the Coral shelf (B+, underwater);
  - Thunderhead isle (A, always stormy: lightning creatures), Wrecker's atoll (A, pirates);
  - the Sunken temple (A+, underwater, three parts).
- **Twists:**
  - **Underwater zones:** a new location type, "submerged", drains health quickly unless the hero has a water-breathing effect.
    That comes from a new draught brewed from kelp and pearl, or from a Warding spell, "Tidebreath".
  - **Island hopping:** small boats between the isles, on timetables.
- **Guardian:** "the Maw" (A+), a whirlpool beast.
- **Event:** "The pearl moon" (a full moon in August: pearls in the shallows).

### Frostmarch (B–A)

North over the High pass.

- **Safe:** Rimehold (a fort town of the marches: a furrier, an ice-fisher, a smith, the march-warden's bounties).
- **Zones:**
  - the Glacier tongue (B, frozen 1), the Ice caves (B+, frozen 2, dark);
  - the Tundra (A: the herds move with the seasons, as spawn entries with `season` conditions);
  - the Aurora fields (A, at night only), the Barrow of the old kings (A, undead).
- **Twists:**
  - **Cold:** a new location type, "frozen", read against Cold resistance and the cold status. A warm coat counts.
  - **The Frozen lake:** crossable in winter only. It leads to an island with a hermit and a hidden zone, so it rewards long
    loops and winter anchors.
- **Guardian:** "the Frostback" (A+), a giant ice-shelled beast.
- **Events:** "The long night" (winter: the aurora creatures come out); "The thaw" (spring: floods close the lower zones).

### The Gloamwood (B–A)

A forest of endless dusk beyond the Motherwood. It's reached by following the wisps at night: an `hours` condition and a
Strength of mind level.

- **Safe:** the Thorn court, where the fey trade in favours and riddles (bargains in dialogue: a price in health, mana,
  souls or a day's time for a boon).
- **Zones:** the Wisp-lit path (B), the Hollow oaks (B), the Mirror pools (B+, illusions), the Moonlit glade (A, full moon).
- **Twists:**
  - **Illusions:** a new location type, "bewildering", read against Strength of mind, with "unnatural" creatures.
  - **The wild hunt:** an event (September) that sends the hero running or fighting. Its outcome changes the court's mood
    for the rest of the loop.
- **Guardian:** "the Lantern widow" (A+, a spirit).

### Mirefen (A)

The deep bog beyond the Sunken grove.

- **Safe:** the bog witch's stilt-house: an alchemist with rare reagents and a tier 6 alchemy station.
- **Zones:** the Leech fields (A, drains), the Wisp marsh (A, night), the Drowned keep (A to A+, undead, three parts).
- **Gathering:** peat cuttings, bog iron.
- **Guardian:** "the Mire-mother" (A+).
- **Event:** "The rot bloom" (August: the miasma spreads, and the Sunken grove is closed for three days).

### The Underdeep (B–S)

This takes the place of M8 (`docs/magic.md`). The Mysterious depths' second gate, opened by the test M8 planned, leads to a
whole underground world.

- **Safe:** Glimmerhold (the lantern-keepers' town: deep traders, a crystal cutter, their reputation, an inn).
- **Zones:**
  - the Fungal forest (B), the Underground sea (A, aquatic, dark), the Crystal galleries (A: crystals, gems);
  - the Eldritch fault (S−, eldritch 3), the Abyssal stair (S, three parts).
- **Twist:** no day or night; the time conditions don't apply there.
- **Guardian:** "the Thing below" (S+); the reward is the memory and the grimoire M8 planned. M8's "Mind ward" spell
  (Warding) is taught here.

### The Cinder reaches (A–S)

A volcanic land beyond Starfall crater.

- **Safe:** the Ember forge (a smiths' enclave at the caldera: a second tier 7 forge and smelting station, an obsidian
  trader).
- **Zones:** the Ashfall plain (A, a new type "ashfall"), the Obsidian fields (A+), the Lava tubes (S−, scorching 3, dark),
  the Caldera rim (S).
- **Twist:** eruptions, as world events on fixed dates, close the lava tubes and burn the plain's herbs for a few days.
- **Guardian:** "the Slag king" (S+).

### Skyreach (A–S)

Isles of rock that float above the Wyrm's roost. Griffon flights leave the Eyrie at dawn (guild rank A and a fare); the
alternative is the Wind stair (Climbing 40).

- **Safe:** the Windward abbey (sky-monks: a library of storm magic, and lessons in Breathing and Balancing).
- **Zones:** the Drifting isles (A, a new type "gale"), the Storm crown (S, lightning), the Sunspire (S, three parts).
- **Twist:** gales throw the hero between isles (perilous), and storms change the spawns.
- **Guardian:** "the Thunder roc" (S+).

### The Unwound lands (S)

Past the Hollow of ages, where time has come apart.

- **Safe:** the Still hour, a village whose people live the same hour again and again. They are a mirror of the hero's
  loops, and its people remember the hero across them.
- **Zones:** the Fields of the last dawn (S), the Broken orrery (S, constructs), the Hourglass foundry (S+, three parts).
- **Twists:**
  - Chronomancy works differently there: cheaper, and with stronger effects.
  - Some zones replay their last fight when left.
- **The story:** the foundry is where the cracked hourglass was cast; its keeper tells why the hero loops.
- **Guardian:** "the Unwinder" (S+). Beating it gives the achievement "Unwound", a title, and a memory that changes the
  limbo's introduction. The loop goes on: the game has no end.

## Engine

### Regions and the atlas (W1)

- **Regions:** `src/data/regions.js` defines `new Region({id, name, description, classes: {from, to}, hub, climate:
  {temperature_modifier, temperature_range_modifier, weather}, reputation_region, memory, achievements})`. Every location gets
  `region`.
- **The verifier checks:**
  - every location has a region that exists;
  - the hub is a safe place of that region;
  - the region's class range covers its zones' creatures.
- **The atlas:** a new journal tab. For each region the hero has visited, it shows:
  - places found out of the total (unfound places count as "?");
  - the travel time from where the hero stands, and the class range;
  - the gates the hero has learned of, and the region's achievements.

  Regions never visited show as rumours once an NPC has spoken of them.
- **Connections:** they get `travel_cost` (money taken on departure) and `start_conditions` (gear, item, skill, rank). A
  connection that fails its conditions shows greyed, with its `conditions_text`.
- **Inns:** a `LocationHousing` can have `rent: {price, nights}`. Renting gives a bed until a date. While rented, the bed is
  a fast travel target and heals wounds like any bed.
- **Reputation:** a new settlement adds its region to `reputation_tiers` and to `character.reputation`. Rebuilding on load
  stays the same; each new source of reputation is replayed there.
- **Fast travel:** its list is grouped by region.
- **Content:** W1 moves no existing place into a new file. It only names the eleven groups of the existing places.
- **Skips in the existing world.** "Remembered paths" already keeps the places found, and memories cut the main NPC chains
  short. What's left is a few gates on the world alone, which W1 gives a way around:
  - guild ranks: the guild rank A that the Wyrm's roost and the A and S guardians ask for, and the ranks that gate the boards.
    With the memory "Guild exams", the receptionist reinstates the hero at the highest rank of a past life for a fee, without
    the exams. The mages' guild does the same with "Mages' trials".
  - reputation gates that "Remembered paths" doesn't cover (the Village garden, the dialogue lines at Village 200 and 400):
    each gets a memory or a kept skill as a second way.

### Exploration (W2)

- **Discoveries:** a safe place or a wilderness hub gets `exploration: {discoveries: [{id, kind, target, effort,
  conditions, conditions_text, rewards}]}`.
  - `kind` is one of `location`, `resource`, `item`, `textline` or `lore`.
  - `effort` is in minutes of exploring at the base rate.
- **"Explore the surroundings":** an activity. Each minute adds effort, multiplied by:
  - a new skill, "Exploration" (habit-like: it grows by exploring);
  - the light (the dark halves it, a light source cancels that), the rain (×0.8), and Wanderlust's coefficient.
- **Order:** discoveries come in order, the lowest effort first among those whose conditions hold. It's deterministic: the
  same place is found at the same point in every loop.
- **State:** `exploration_state` (`{location_id: {effort, found: [ids]}}`) is saved and reset by a regression, like the rest
  of the world.
- **What's kept:** `regression_state.charted` (the discoveries ever found) is kept.
  - A charted discovery costs `config.charted_effort_share` (0.25) of its effort, and shows as "known" in the atlas.
  - A region's memory, "Charted <region>", is given once every place there is found.
- **Books:** regional atlases (the antiquarian, the cartographers of Brinemouth and Rimehold) chart discoveries without
  exploring.
- **Omens and contracts:**
  - an omen "Wayfarer": find N places in this life;
  - "survey" contracts: explore N hours in a region;
  - a `discover` event in `report_game_event()`.
- **Content:** W2 hides about fifteen secrets in the existing world: a hermit in the forest, a shrine in the canyon, a third
  cave tunnel, a sunken boat on the lake and others. So the existing world gets something to find too.
  - About a third of them are deep secrets, behind a skill or a soul class that only a later life has: a flooded vault under the
    village well (Swimming 40, a B zone), a ledge above the canyon (Climbing 45, an A zone), a sealed shrine in the Motherwood
    (Strength of mind 30, a chest and a lore).

### Ways of travel (W3)

- **Passages:** a passage is `{id, from, to, fare, duration, departures: {days_of_week, hours}, conditions}`. Ships, caravans
  and flights are passages.
  - "Take a passage" at the dock or the caravanserai waits until the next departure, then travels the duration.
  - The pathfinding counts a passage with its duration plus the wait.
- **Waystones:** an interactable in about ten hubs (one per far region and the Town). Touching one attunes it, which goes
  into `waystone_state`.
  - "Waystep" goes between attuned stones at once. It costs mana once awakened, or a "waystone shard" (crafted, or sold in
    the far towns).
  - A regression clears the attunements. A soul upgrade, "Attuned soul", keeps them: a new `keeps` key, `waystones`.
- **Milestones:** long roads get intermediate places (a ford, a shrine), so a trip can be broken up and auto-travel has places
  to stop at night.

### The Undercroft (W4)

- **One place, many floors:** a `DungeonZone` (a `CombatZone` subclass) at the "Dungeon entrance", with a floor table. It has
  100 floors in ten strata.
  - Floor f has rank ≈ 1 + 20·(f − 1)/99, so the dungeon covers F− to S+.
  - Each stratum has its location types (dark, narrow, wet, eldritch, miasma, scorching) and a pool: bestiary creatures of
    that rank, and ten creatures found only in the dungeon.
- **The descent:**
  - Clearing a floor's fights opens "Descend".
  - Every tenth floor is a landing: a camp with a bed, and a stratum guardian.
  - Leaving and coming back starts at the last landing reached.
- **State:**
  - `dungeon_state` (`{floor, landing}`) is saved and reset by a regression.
  - `regression_state.dungeon_record` (the deepest floor ever) is kept.
  - A new record pays souls: `config.soul_first_clear_multiplier` × the floor's soul value.
  - The memory "Undercroft landings" lets a later life start at the landing ten floors above its record.
- **Rewards:** chests on landings (gems and materials of the stratum's class, a unique item every 25 floors), achievements
  at 25, 50, 75 and 100, with titles.
- **Balance:** the floors are farmable. The combat model reads their pools, and the verifier's farmable minimum per class
  doesn't count them.

### Other cradles (W6)

- **How it opens:** once a past life has reached Gullhaven or Stillpeak cloister (the memories "Gullhaven", "Stillpeak"), the
  limbo offers where a fresh loop starts, whenever the destination is the awakening: the Village or one of them.
- **In the save:** `regression_state.origin`. `build_regressed_save()` starts the hero at the origin's first place, with its
  `origin_unlocks` (its places, its first textlines) instead of the Village's.
- **The story:** the hourglass's introduction is told by the origin's first NPC. Each origin has its "deja vu" lines, like
  the elder's.
- **Getting back:** the Village stays reachable from every origin, by road.

## Creatures, materials and items

- **Creatures:** about 125 new ones, spread by region (8 to 12 each) and into the Undercroft (10).
  - Most are new kinds of the twelve families. Some regions bring a new subtype: sand, frost, ash, deep, sky.
  - Each gets its family's weaknesses (B7), traits, habits, a `book_note` where it's rare, and kill contracts and bounties.
- **Materials:** the existing tiers stay (one per class). Each far region adds one or two regional materials of its tier:
  - Duneveil: sunglass;
  - the Scattered isles: pearl and coral;
  - Frostmarch: rime-iron and frostfur;
  - the Gloamwood: moonbark;
  - the Underdeep: deepcrystal;
  - the Cinder reaches: obsidian and emberglass;
  - Skyreach: stormfeather;
  - the Unwound lands: aeon sand.

  Each has its recipes, and the regional prices make them worth carrying away.
- **Gear for the gates:** a warm coat (frostfur or bear fur), climbing gear, a water-breathing draught, sun veils, lanterns,
  a light that lasts.
- **Healing:** the existing potions cover E to S, so the new regions add no new healing tier.

## Balance

- **The soul model, after each region phase:**
  - more kinds per class speed up souls, so raise the thresholds from the region's classes up, to keep the S soul at about
    3200 hours;
  - `travel_hours`: the hours a loop spends reaching its frontier region (1 to 3 at A–S).
- **The combat model:** each class's median takes the new creatures. Keep them inside their bands and the goals hold.
- **Most of the gain is at the frontier.** From the ninth life, the 45 hours a life spends at the A–S frontier are spread over
  six regions instead of five hubs. The early regions mostly serve first lives, origins and the strong hero's deep secrets.
- **Regions of one class are alternatives, not a ladder.** The B regions are about as hard as one another, and so are the A
  ones. A region's "twist" asks for preparation (gear, a skill), not for a higher class.
- **Exploration:** a region's discoveries take 10 to 30 hours of exploring at the base rate in the first life, and a quarter
  of that once charted.
- **The Undercroft:** about one floor an hour at the frontier. A record from floor 50 to 100 is a goal over many lives.

## Saves, regression, verifier

- **New saved state:** `exploration_state`, `waystone_state`, `dungeon_state` and region reputations. A save without them gets
  none; regions are data and need nothing saved.
- **The regression:**
  - resets the world: exploration, waystones (unless "Attuned soul"), the dungeon's floor, rented beds, reputation;
  - keeps `charted`, `dungeon_record`, `origin`, the regions visited (first-visit souls) and the memories.
- **The verifier checks:**
  - regions, connections' costs and conditions, passages (places, departures), discoveries (targets exist, efforts above 0,
    known kinds);
  - waystones, dungeon floors (strata cover the floors, pools in rank), origins (a start place, unlocks);
  - the new location types and their skills.

## Phases

| Phase | Content |
|---|---|
| W1 | Regions and the atlas: `Region`, a region on every place, the atlas tab, connection costs and conditions, inns, fast travel by region, the existing world in eleven regions, skips for its last world-only gates (guild reinstatement) |
| W2 | Exploration: discoveries, "Explore the surroundings", the skill Exploration, charted memories, regional atlases, the omen and survey contracts, fifteen secrets in the existing world (a third of them deep secrets for later lives) |
| W3 | Ways of travel: passages (ships, caravans, flights), waystones, "Waystep", "Attuned soul", milestones |
| W4 | The Undercroft: `DungeonZone`, 100 floors in ten strata, landings, records kept by regressions, ten dungeon creatures, rewards |
| W5 | The Kingsway and Brinemouth (E–C): the second city, tides, imports and exports, the first passages, about 14 creatures |
| W6 | Other cradles: origins in the limbo, Gullhaven and the Saltmarsh coast, Stillpeak cloister, about 16 creatures |
| W7 | Duneveil (C–B): scorching, sandstorms, the Buried city, about 12 creatures |
| W8 | The Scattered isles (B–A): submerged zones, water breathing, island hopping, about 12 creatures |
| W9 | Frostmarch (B–A): frozen places, the winter crossing, migrating herds, about 12 creatures |
| W10 | The Gloamwood and Mirefen (B–A): illusions, fey bargains, the wild hunt, the bog, about 18 creatures |
| W11 | The Underdeep (B–S), which takes the place of M8: Glimmerhold, the second gate, Mind ward, about 12 creatures |
| W12 | The Cinder reaches (A–S): ashfall, eruptions, the second tier 7 forge, about 10 creatures |
| W13 | Skyreach (A–S): griffon flights, gales, the Windward abbey, about 10 creatures |
| W14 | The Unwound lands (S): the Still hour, the foundry, the Unwinder, the end of the story, about 9 creatures; a last balance pass |

W1 to W4 are the engine, and give the existing world its regions, secrets, travel and the dungeon. Each later phase is one
or two regions, with their creatures, items, events, a guardian and a balance pass. M7 (`docs/magic.md`) can go in any time.

## Done (W1)

- **Regions** (`src/data/regions.js`): `new Region({id, name, description, classes: {from, to}, hub, first_visit_souls,
  achievements})` in the registry `regions` (ids from the keys, names and descriptions as `region <id> name/desc` texts). The eleven
  regions of the existing world are the Village (F–D), the caves (F–B), the mountains (E–S), the forest road (F–B), the Town (D–C),
  the slums (F–D), the river (C–B), the swamp (A), the Motherwood (D–S), Starfall crater (A–S) and the Hollow of ages (S).
  - A `BaseLocation` takes `region`. The existing places get theirs from a table at the end of `data/locations.js`
    (`existing_region_places`), so no definition moved. `get_location_region_id(location)` follows the parent of a combat zone or a
    challenge, and `get_region_locations(region_id)` lists a region's places.
  - **Deviation:** `climate`, `reputation_region` and `memory` wait for the regions that need them (W5 on). `first_visit_souls` is
    new. With it, the first visit of the region in all lives gives `config.region_first_visit_soul_multiplier` (50) × the soul value
    of the region's highest zone creature × the soul gain multiplier (`register_region_visit()` in regression.js). No existing region
    has it, so the existing world gives nothing more.
  - `regression_state.visited_regions` (region → life of the first visit) and `region_rumours` (region → life) are kept by
    regressions. Older saves start with the regions they stand in.
- **Region changes:** `change_location()` logs `[ The caves ]` before `[ Entering … ]` when the region changes, and
  `visit_current_region()` records the visit (not in the limbo).
- **Rumours:** the reward `rumours: [region_id]` puts a region in the atlas as "heard of, never visited". No NPC gives one yet (W5
  on); the verifier checks the ids.
- **The atlas** (journal, "Atlas" tab, `update_displayed_atlas()`): the regions known, which are the current one, the visited ones,
  the rumoured ones and those with a place the hero can reach (`get_reachable_location_ids()`, so places unlocked from the start but
  out of reach don't count). Each shows:
  - its classes;
  - the places found out of all of its places (challenges left out);
  - the travel time to its hub ("you are here", "no known way from here");
  - the feats among its `achievements`;
  - the description in a tooltip.

  The header counts the regions known. It is redrawn on a new visit, and on each region change while it's open.
- **Ways between places:**
  - A connection takes `travel_cost` (money, paid on departure for every toll on the fastest path, `Pathfinder.get_travel_cost()`;
    `travel_cost_waived` conditions skip it) and `start_conditions` with `conditions_text`.
  - A closed way is left out of the pathfinding (`is_connection_open()` in pathfinding.js), and shows greyed with "block" and its
    text. Taking it anyway (a stale button) is refused unless another way is open.
  - When some way has conditions, the paths are found again before each departure. Equipping, taking off and a skill level-up redraw
    the location when one of its ways has conditions (`refresh_conditional_ways()`).
  - Without the money for the toll, the hero stays ("You can't pay the toll of …"). The travel list shows ", toll 3C". No existing
    way has a toll or conditions yet: the new regions bring them.
- **Inns:**
  - `new LocationHousing({rent: {price, nights}})`. Its `isUnlocked()` reads `is_bed_rented()` (`src/inns.js`, `inn_state.rented`:
    location → end in world minutes, saved as `rented_beds`, reset by a regression with the world).
  - "Rent a bed for N nights" / "Stay N more nights for … (time left)" calls `rent_bed()`. It adds the nights to what's left and
    makes the bed a fast travel target (`unlocked_beds`). An inn has no personal chest.
  - `tick_rented_beds()` ends the rents that ran out. It takes the bed off the fast travel targets, wakes a hero asleep there and
    redraws the place.
  - The verifier checks the price and nights, and that a property isn't an inn. No existing place is an inn yet.
- **Fast travel** lists each target once, the current region's first, then in the order of `regions`, with a header per region when
  there are several.
- **Skips:**
  - **Guild reinstatement.** With a guild's `exam_memory` remembered and the hero a member below the highest rank of a past life,
    the condition `guild_reinstatement: {guild: rank}` holds (`context.guild_reinstatements`, `get_guild_reinstatement_rank()`).
    - The receptionist ("reinstate E" … "reinstate X") and the magus ("reinstate Apprentice" … "reinstate Archmagus") offer it for
      `config.guild_reinstatement_fee_per_rank` (4S) × the rank: 4S for E, 16S for B, 24S for X.
    - The reward `guild_reinstatement: {guild: rank}` (`reinstate_guild_rank()`) gives the other `repeatable_reward`s of the exams
      skipped, in order (the guild's bed, the hunter's notes, the Mages' workshop, recipes, achievements), then raises the rank.
    - The exams' `first_reward` (xp) isn't given: it comes from fighting.
  - **The Village reputation gates:**
    - The Village garden takes `alternative_conditions` (any is enough, `is_garden_available()`): Herbalism
      `config.village_garden_herbalism_level` (20).
    - The guard's "hi" (Village 200) has a second line, "hi strong", at Village 50 with Combat `config.guard_respect_combat_level`
      (20).
    - The elder's "amulet" (Village 400) gives the memory "The elder's first flock". In a later life, "amulet remember" gets the
      horn at Village 100. Each line locks the other.
- **Test:** `t_worldA` (scratchpad) checks:
  - the regions, the atlas, first visits and rumours;
  - a toll and a closed way, which opens with the skill;
  - an inn: renting, fast travel by region, the save, the end of the rent;
  - both guilds' reinstatement, and the three second ways;
  - a reload, the verifier, and no page error.

## Done (W2)

- **Discoveries** (`src/data/exploration.js`, pure data): `add_site(location_id, [{id, name, kind, target, effort, conditions,
  conditions_text, deep, text, rewards}])` fills `exploration_sites` (location → `{location_id, discoveries}`) and `discoveries` (id →
  `Discovery`, ids unique over all sites).
  - **Deviation:** the plan put `exploration` on the location. The sites are their own registry instead, so that data/exploration.js
    imports nothing and the existing definitions don't move.
  - `kind` is one of `discovery_kinds`:
    - `location`: `target` is a location id, connected to the site, which a find unlocks;
    - `resource`: `target` is an activity key of the site (a gathering), which a find unlocks;
    - `item`: `target` is `[{item, count}]`, given at each find (once per life);
    - `textline`: `target` is `{dialogue, lines}`, unlocked by a find;
    - `lore`: only its `text`, which the atlas keeps.
  - `effort` is in minutes of exploring at the base rate. `deep` marks a secret for a later life; books don't chart those.
- **"Explore the surroundings"** (`activities["exploring"]`, class `Exploring`, a `Training` with `tags.exploring` and the skill
  "Exploration"): an IIFE at the end of data/locations.js gives each site a `LocationActivity` "exploring" (2 xp a tick).
  - It's listed in its own "Explore" menu (icon `explore`), with "(x of y found)" and a tooltip (`get_exploration_summary_html()` in
    display.js): the finds, the time to the next one at the hero's pace, what's beyond reach (each `conditions_text`), the pace and
    its factors, and what was found. The ongoing activity shows the same (`#exploration_progress_div`). It isn't in "Train".
  - `can_work()` refuses it when nothing is left to find there (`get_next_discovery_at()`), unless a survey of the region is taken and
    not done (`has_unfinished_survey()`), so it stops by itself.
  - **Each minute** (`explore_tick()`, from the activity tick): `report_game_event("survey", {amount: 1/60, region, location_id})`, then
    `add_exploration_effort()` with `get_exploration_rate().rate`.
- **The pace** (`get_exploration_rate()` in main.js): the Exploration coefficient (max level 30, ×2.5) × 1 / Wanderlust's travel
  coefficient (×1.11 at its max) × the dark × the rain.
  - The dark: a `dark` place, or a `normal` place at night, gives `config.exploration_dark_multiplier` (0.5), lightened up to 1 by
    Night vision's share of its max level.
  - **Deviation:** the plan had a light source cancel the dark. There is no light source item, so Night vision does it.
  - The rain: `config.exploration_rain_multiplier` (0.8) when `is_hero_in_rain()` and the place has no roof.
- **Order:** the next discovery is the lowest `effort` among those not found whose conditions hold, ties in the order listed
  (`get_next_discovery()` in exploration.js). Leftover effort carries over to the next find. With nothing left in reach, the effort
  left over is dropped.
  - A discovery whose target is already had (a place kept by "Remembered paths", a line or a gathering unlocked another way) is
    marked found without effort (`is_discovery_already_had()`), and charted.
  - When the last one in reach is found, the log says whether something lies beyond reach (with its texts) or nothing is left.
- **On a find** (`give_discovery()`): "Discovered: … (you knew where to look)" when it was charted, then its kind's reward and its
  `rewards` (`get_discovery_rewards()`), `report_game_event("discover", {discovery_id, kind, deep, location_id, region})`,
  `check_charted_progress()`, and the atlas is redrawn if it's open.
- **State** (`src/exploration.js`):
  - `exploration_state` (`sites: {location → {effort, found}}`, `found_count`, `minutes`) is saved as `exploration`. A regression
    resets it with the world (it isn't a kept key). `load_exploration_state()` drops sites and discoveries that are gone (older saves:
    nothing explored).
  - `regression_state.charted` (discovery id → the life it was first found or charted in) is kept by regressions. A charted
    discovery costs `config.charted_effort_share` (0.25) of its effort (`get_discovery_cost()`).
- **Region memories:** a `Region` takes `charted_memory`. Six regions have one ("Charted village", "Charted caves", "Charted
  mountains", "Charted forest road", "Charted slums", "Charted Motherwood"). `check_charted_progress()` (on a find, on a chart, at
  startup) gives it once every discovery of the region is charted, deep ones included.
  - With the memory, arriving at one of the region's sites (`change_location()`, and waking up in `leave_limbo()`) finds its charted
    discoveries at once, when their conditions hold (`find_charted_discoveries()`). Items come again, since the world is new.
- **Charting:** the reward `chart: [region_id]` charts the non-deep discoveries of those regions (knowledge, so given again on load
  without effect). The "Wayfarer's atlas" (a book, 6 h, sold by the antiquarian) charts the Village, the forest road, the slums and
  the caves.
- **The atlas** shows "Secrets found: x of y" per visited region, "· n known from other lives" when more are charted than found, and
  the charted lore in the region's tooltip.
- **Omen and contracts:**
  - The omen "Wayfarer" (event `discover`, added to `omen_events`): three discoveries in a life.
  - The contract kind `survey` (`contract_kinds`): `target.region`, `count` in hours, counted by the minute of exploring in that
    region (progress rounded to 1e-6, shown in hours with one decimal). Six guild templates, from the Village (F) to the Motherwood
    (B).
  - "Cartographer" (an achievement with a title, +10% Exploration and Wanderlust xp): `config.cartographer_discoveries` (15)
    discoveries charted, in all lives.
- **The fifteen secrets** (five deep):

  | Site | Discovery | Kind | Effort | Needs |
  |---|---|---|---|---|
  | Village | Marks on the old well (the elder's "well" line, a rumour of the caves) | textline | 60 | |
  | Village | A lost satchel (3 weak healing powders, 15C) | item | 120 | |
  | Village | **The flooded vault** (a B zone: stone crab, frog, amphisbaena) | location | 240 | Swimming 40 |
  | Forest road | The hermit's hut (the forest hermit: rumours of the Motherwood and the swamp, moonpetal seeds) | location | 180 | |
  | Forest road | **The night grove** (moonpetals, more at night) | resource | 300 | Herbalism 40 |
  | Carya Canyon | The canyon shrine (meditation, mana-rich) | location | 150 | |
  | Carya Canyon | **The high ledge** (an A zone: gryphon, manticore) | location | 360 | Climbing 45 |
  | Forest lake | Carvings on the shore | lore | 90 | |
  | Forest lake | A sunken boat (cloudy gems, 30C) | item | 120 | Swimming 10 |
  | Nearby cave | A collapsed tunnel (a D–C zone: red ants) | location | 240 | |
  | Nearby cave | **The echoing chamber** (polished gems) | item | 300 | soul class B |
  | Mountain camp | An abandoned camp (healing powders, iron ore, 40C) | item | 180 | |
  | Motherwood | Roots of the Motherwood | lore | 120 | |
  | Motherwood | **The sealed shrine** (brilliant gems, 3S, a tale) | item | 360 | Strength of mind 30 |
  | Slums | A forgotten cellar (weak healing powders, 25C) | item | 120 | |

  The deep zones have `is_deep_secret`: the verifier's check of a region's classes skips them, as they're above them on purpose.
- **Verifier:** the sites are safe places with the "exploring" activity; each discovery has a name, a known kind, an existing target
  (a location connected to the site, a gathering of the site, items, lines), an effort above 0, valid conditions with a text, and
  valid rewards; the config values; survey templates name a region with a place to explore; `chart` rewards and `charted_memory`
  name real regions and memories.
- **Fixed on the way:** `update_gathering_tooltip()` took the Explore menu's tooltip for a gathering's (same `data-activity` and
  `job_tooltip`) and threw on every tick, which stopped the game loop. It returns early for an activity without resources now.
- **Test:** `t_worldB` (scratchpad) checks the data and the verifier, the menu and its tooltip, two finds in order and their rewards,
  the stop with what's out of reach, the skill, the pace and its factors, the charted cost, the deep vault with Swimming 40, the
  region memory and its finds on arrival in a new life, the regressed save, the atlas (secrets, lore), the book's chart, the
  hermit, a survey in a fully found place, the omen and the Cartographer, a reload and the loading of bad data.

## Done (W3)

- **Passages** (`src/data/passages.js`, pure data): `add_passage(new Passage({id, name, kind, from, to, fare, duration, departures:
  {days_of_week, hours}, conditions, conditions_text, description}))`.
  - `kind` is one of `passage_kinds`: barge, ship, caravan, wagon and flight, each with an icon and the verb of the log ("board",
    "join", "climb onto").
  - `departures.days_of_week` takes the names of `week_days` ("Sun" … "Sat"; all days when left out), and `hours` the hours of the day
    (fractions allowed). Day 0 of `current_game_time.day_count` is a Sunday, so the game starts on a Monday.
  - `getWait(week_minute)` is the wait for the next departure, from a minute of the week (`get_week_minute()`); Infinity when the
    passage never leaves. `format_week_minute()` writes "Thu 06:00".
  - A passage is open (`is_passage_open()` in pathfinding.js) when both ends are unlocked (or the hero stands at its start) and its
    `conditions` hold.
- **The pathfinding with passages** (`Pathfinder.find_shortest_paths(start, {with_passages, start_week_minute})`): a passage is one
  more edge, whose weight is the wait for its next departure, from the moment the hero would reach its start, plus its duration. The
  search is a Dijkstra that depends on the time, so a passage is only faster when it leaves soon enough. Fares count as tolls.
  `get_route()` gives the steps (`{from, to, passage, wait}`), and `get_travel_cost()` takes `with_passages` too.
  - **Deviation:** the road buttons keep the road times (`travel_times`), as before. Passages are used by the "Take …" choices, by
    fast travel and by the atlas, which ask `get_best_travel(location_id)` (main.js): the road, unless the passages are faster
    (`get_passage_travel_times()`, cached by place and minute).
- **Taking a passage:** the travel list of its start ("Move somewhere else", shown even when no road is open) lists each passage whose
  destination is known: "Take the river barge to [Riverbank] [leaves Thu 06:00, in 20h; 8h, 30C]", with a tooltip (description,
  timetable, fare). A closed one is greyed, with its `conditions_text`. The departure text is refreshed every tick while the hero
  stands there (`update_displayed_passage_departures()`).
  - `take_passage(id)`: it refuses a closed passage and a fare the hero can't pay, ends the activity, takes the fare, logs "You wait 20h,
    then board the river barge to Riverbank (30C)", passes the wait and the duration, gives Wanderlust 1 xp per minute of the trip (not
    of the wait) and arrives.
  - **Fast travel** (`change_location({fast_travel: true})`): along the fastest way, passages included. Each passage step is logged;
    without the money for the fares, the hero walks with a message, or stays when there's no road. Its list and the atlas say "1d4h,
    by river barge, 30C".
  - `game_stats.passages_taken` (kept by regressions) and the event `passage`; at `config.seasoned_traveller_passages` (10),
    "Seasoned traveller" (a title, +10% Wanderlust xp).
- **The first passages:** the millers' "river barge" (Village → Riverbank, Mon and Thu at 06:00, 8 h, 30C; back up on Tue and Fri at
  07:00, 14 h) beats the 36 h hike when it leaves within a day; the carter's wagon (Village ⇄ Town square, Mon to Sat, 07:00 from the
  Village and 15:00 from the Town, 5 h, 12C). Far regions bring ships, caravans and flights (W5 on).
- **Waystones** (`src/data/waystones.js`, state in `src/waystones.js`): seven stones (Town square, Riverbank, Mountain camp, Swampland
  tribe, Motherwood, Starfall crater, Hollow of ages); each far region will add its own.
  - **Deviation:** the stones are a registry with their own "Waystone" menu (icon `auto_awesome`), not interactables, which have only
    dialogues.
  - "Lay your hand on the … waystone" attunes it (`attune_to_waystone()`), when its `attune_conditions` hold: by default a soul of
    class `config.waystone_soul_class` (C). `waystone_state.attuned` is saved as `waystones`; `load_waystone_state()` drops unknown
    stones (older saves: none).
  - "Waystep to [X] [5m, 40 mana]" goes to another attuned stone (`waystep(id)`) in `config.waystep_minutes` (5): for
    `config.waystep_mana_cost` (40) mana once awakened, or a "Waystone shard". The choice is greyed when neither is at hand, or when the
    way to that place is closed. `game_stats.waysteps` (kept) and the events `attune` and `waystep`.
  - Every stone attuned: "Stonewalker" (a title, +5% Mana control and Wanderlust xp).
  - **Deviation:** the shard (2S) is sold by the antiquarian, 2 to 4 at a time, to a soul of class C; crafting it waits for the far
    towns.
  - A regression forgets the stones. "Attuned soul" (class B, 60k souls, one level) keeps them: the `keeps` key `waystones`, merged into
    the new save by `build_regressed_save()`.
- **Milestones:** a location with `milestone_of: [ids]` opens with the first of those places to be unlocked (`open_milestones()`, from
  `unlock_location()`, and at startup for older saves): "You know a place to stop on the long road now: the …".
  - The "Riverside waycamp" (River) is halfway on the 36 h hikes from the Village to the Riverbank and to Downstream from the village
    (18 h from each), with a lean-to to sleep in. Its bed becomes a fast travel target once the hero has been there, like any bed.
  - **Deviation:** there's no auto-travel, so a milestone is only a place to break a trip and sleep; the plan's "places to stop at
    night" will come with it if it's ever added.
- **The verifier** checks passages (id, kind, both ends safe and different, duration, fare, days, hours, conditions and their text),
  waystones (a safe place, the conditions), milestones (connected both ways with each place they serve), the config values and the
  `waystones` key of upgrades.

## Done (W4)

- **The strata** (`src/data/dungeon.js`, pure data): ten `Stratum`s of `floors_per_stratum` (10) floors, `dungeon_floor_count` (100) in
  all. Each has an id (its name), a description, its location types, its `denizen` (a creature found only there), the `guardian` of its
  landing and the `chest` of that landing (`[{item, count}]`).
  - Root cellars (dark), Old crypts (dark, narrow), Sunken halls (dark, wet), Fungal deeps (dark II, miasma), Forgotten forge (dark II,
    rough), Bone galleries (dark II, narrow II), Drowned vault (dark II, aquatic), Whispering dark (dark III, eldritch), Starless roots
    (dark III, eldritch II), Heart of echoes (dark III, eldritch II, miasma II).
  - **Deviation:** there's no "scorching" type yet (it comes with the Cinder reaches, W7), so no stratum has it.
- **The floors** (`src/dungeon.js`): floor f has the rank `get_floor_rank(f)` = 1 + 20·(f − 1)/99. Its pool (`get_floor_pool()`) holds
  the echoes, the bestiary creatures that can be farmed above (`set_dungeon_echoes()`, called at the end of data/locations.js with the
  farmable creatures of the other combat zones, guardians left out) whose rank is within one of the floor's, weighted by how close
  (1 − the gap), and the stratum's denizen (`config.dungeon_denizen_weight`, 1.5). A fight has 1 to 3 of them
  (`config.dungeon_group_size`), and `config.dungeon_floor_fights` (15) fights clear a floor.
  - **Echoes come whatever the conditions:** creatures that only come out at times (the unicorn on full moon nights) aren't farmable, so
    they aren't echoed.
- **The zone** (`DungeonZone` in models/location.js, "Undercroft", region "Undercroft"): a `CombatZone` whose `types`, `gained_skills`,
  `light_level` and description follow the floor the hero is on, and whose title is "Undercroft, floor 12". Its `enemies_list` holds
  the denizens and guardians, for the bestiary and the zone's tooltip; `get_farmable_enemy_ids()` gives the denizens; `CombatZone` now
  draws a group with `draw_enemy_group()` and builds it with `create_enemies()` (stat variation, soul pressure, traits), so the zone
  only replaces the draw. Soul pressure applies, as in any combat zone.
  - `parent_location` is a getter: the "Undercroft landing" once it's open, else the "Dungeon entrance". Both list the zone in their
    connections (stairs from the entrance, 10 min; from the camp, 5 min), and the camp is 20 min from the entrance by the delvers' ropes.
- **The descent** (main.js): `finish_combat_round()` hands a fight of the Undercroft to `finish_dungeon_fight()`. The last fight of a
  floor calls `clear_dungeon_floor()`: the floor is cleared, the stairs open ("Take the stairs down to floor [13] [5m]",
  `descend_dungeon()`, `config.dungeon_descend_minutes`), and the hero keeps fighting the floor until they go down. "Go down on your
  own once a floor is cleared" (`toggle_dungeon_auto_descend()`, saved) goes down at the end of the fight that clears it.
  - Going down into the Undercroft (`enter_dungeon()`, in `change_location()`) starts on the floor below the landing
    (`get_dungeon_landing()`); a save loaded there stays on its floor. A knock-out sends the hero up to the parent, like any zone.
  - The counts read "Enemy groups left: 7 / 15" (the guardian's name on its floor, "cleared" once done) and "Floor [12], deepest ever
    [27]".
- **The landings:** on the last floor of a stratum, the first fight in a life is its guardian alone (`is_guardian_floor()`, one fight
  clears the floor); beating it is reaching the landing (`reach_dungeon_landing()`): `dungeon_state.landing`, the camp (a bed, a static
  12°), the memory "Undercroft landings", and the chest found once per life: its materials and `config.dungeon_chest_gems` (3) gems of
  the floor's class.
  - The guardians are tagged `guardian` (out of the frontier and the farmable counts) and fought only there; the verifier checks them
    with the strata, not with the challenge zones.
- **Records** (`regression_state.dungeon_record`, kept by regressions): a floor cleared deeper than ever in all lives pays
  `config.soul_first_clear_multiplier` × the soul value of its rank (`register_dungeon_record()`): about 500k souls for the hundred
  floors, 1.4% of an S soul. The records give the achievements "Delver", "Deep delver", "Abyss walker" and "Heart of the Undercroft"
  (floors 25, 50, 75 and 100, with titles, in `regression_achievement_checks`), counted in the atlas.
  - A floor cleared counts as a clear for the omens and contracts (`report_game_event("clear", {class_index, zone_id, floor})`) and
    masters the loop challenges at its class (`master_challenges_at()`, shared with the zones).
- **Relics** (`dungeon_relics`): the first clear of floors 25, 50, 75 and 100 in a life gives a unique artifact (Undercroft lantern,
  Crypt-iron signet, Abyssal pearl, Crown of echoes).
- **Later lives:** with the memory, `get_remembered_landing()` is the landing at least ten floors above the record (record 27: the
  landing of floor 10; record 100: floor 90). The camp opens at startup (`open_dungeon_landing_camp()`) and going down starts below that
  landing, so a stronger life skips the strata it has outgrown. The chests of skipped landings aren't found.
- **State:** `dungeon_state` (`{floor, fights, cleared, landing, deepest, chests, relics, auto_descend}`) is saved as `dungeon` and reset
  by a regression with the world (an anchor keeps its own); `load_dungeon_state()` checks the values (older saves: none, the top).
- **Creatures** (enemies.js): ten denizens inside their stat bands (Lantern moth F, Rattling bones E−, Blind eel E+, Sporeling D,
  Forge golem C−, Ossuary hound C+, Vault lurker B, Name-caller A−, Root horror A+, Echo knight S) and ten guardians at the ranks of
  their landings (Gnaw-mother 3, Crypt warden 5, Drowned knight 7, Mother of spores 9, Anvil warden 11, Bone mason 13, Vault leviathan
  15, The many-mouthed 17, Rootbound titan 19, The king of echoes 21), with traits and materials of their class.
- **Balance:** the denizens are farmable, so the combat model reads them; three of them first raised the class medians of defense (D
  and C, from 40 to 45 and 50), which moved the frontier and broke three goals, so their defense went down inside the bands (Sporeling
  40, Forge golem 30, Ossuary hound 40): 100/100 goals again. The Blind eel's defense went to 26 (the E staff was at 1.1006 without
  the weaknesses) and the Name-caller's to 600, which keeps the class medians of defense where they were (D 40, C 40, B 400, A 600). More kinds sped the souls up (A at 420 h, S at 3000 h): the thresholds of
  A and S went from 3.5M and 34.5M to 3.9M and 36M, which gives 480 h and 3180 h again, as before W4. The verifier's farmable minimum
  per class leaves the Undercroft out.
- **The verifier** checks the strata (types, denizens and guardians that exist, are in the bestiary, live only there and have the right
  ranks, the chests), that every floor has something to fight, the relics (unique artifacts), the achievements and their checks, the
  memory, the zone (one, with its camp, a bed, connected both ways) and the config.

## Done (W5)

- **Region modules** (`src/data/regions/`, `src/data/bestiary/`): a region of the new world is one file, which imports nothing (so no
  import cycle) and exports a default object; `src/data/regions/index.js` lists them in `region_modules` and documents the parts, all
  optional.
  - Data: `region` (given to `new Region()`), `reputation_tiers`, `market_neighbours` (markets whose saturation trickles into each
    other), `market_demand` (rules added to the regions' existing ones), `npcs` and `interactables` (`{id, name, dialogue, trader}`).
  - Hooks, called by the core file of each registry with what they need: `memories`, `achievements`, `items`, `effects`, `dialogues`,
    `inventory_templates`, `traders`, `locations` (after the places of the first world, which it can connect to), `world_events`,
    `exploration`, `passages`, `contracts`, `property_upgrades`.
  - The creatures are in `src/data/bestiary/<region>.js` (`bestiary_modules`), whose `enemies({enemy_templates, Enemy, enemy_sizes})` runs
    in enemies.js before the ids are set.
  - The hero gets a reputation of 0 in every region of `reputation_tiers` (models/hero.js). A `Region` takes a `charted_achievement`,
    given with its charted memory (`check_charted_progress()`).
- **Tides** (`src/tides.js`): `get_tide(time)` gives `{state: "low" | "high", next_change}` on a fixed table. A cycle lasts
  `config.tide_cycle_minutes` (745, so low water comes almost an hour later each day), counted from the first minute of the calendar, and
  low water is its first `config.tide_low_share` (0.35). So it's the same in every loop.
  - `get_context()` sets `context.tide`, and the condition `tide: "low" | "high"` (conditions.js; the verifier checks the value) reads it.
  - A way with `start_conditions: {tide: "low"}` and `conditions_text: "only at low tide"` is greyed and out of the paths at high tide.
    `check_tide_turn()` (every tick, after the world events) refreshes the ways when the tide turns, so they open and close without moving.
  - A challenge takes its own `start_conditions` (the sea cave of Old Brinejaw), and is hidden at high tide.
  - `get_tide_description()` ("Low tide, until 04:46") is in the description of Lighthouse point.
  - **Deviation:** the plan said `hours` conditions, but a tide drifts an hour a day, which `hours` can't express.
- **The Kingsway** (E–D, `src/data/regions/kingsway.js`): the Town outskirts lead to the Toll bridge (8 h).
  - **The toll:** the road on to the Crossroads inn (10 h) costs a toll of 50 copper each way, waived with Town reputation 300.
  - **The Crossroads inn** is the hub, with a bed rented for 3 nights for 40 copper and the pedlar. The innkeeper opens the Highwaymen's
    copse and the Reedmere ford, and gives the rumour of Brinemouth.
  - **The Warden's fort** has the road warden (the Barrowfield, the bounties board, the captain), the warden's bounties and a guild board.
  - **The highwayman captain:** three clears of the copse open his fight, one fixed group (the captain, a highwayman and a footpad). It
    gives the spyglass, "Captain's end" and the memory "The highwayman captain"; with that memory, the warden's "captain remember" opens
    the fight at once in a later life.
  - **"Raiders on the road"** (10/05/999, 18:00, 12 h, at the Crossroads inn): a clear of the copse before it ends means "held"
    (reputation, the innkeeper's thanks); otherwise "burned", and the Burned farmstead (D: road raiders) opens.
  - **Zones:** the Old quarry (its clear opens quarrying at the Toll bridge), the Barrowfield (the cairn shade comes out at night) and the
    Reedmere ford (its clear opens fishing at the inn).
  - **Exploration:** five secrets (a milestone, a strongbox after a copse clear, the bridge's arch, the quarry face, the warden's map).
  - **Reputation tiers** "Kingsway" (powders, a waystone shard, potent powders, "Warden of the Kingsway"). Charting the region gives
    "Roadwise".
- **Brinemouth** (D–C, `src/data/regions/brinemouth.js`): the Kingsway goes on from the Crossroads inn to the Old town (18 h).
  - **The Old town** has the priestess of the tides, the guild clerk (the guild's board, ranks 2 to 4) and the tide altar.
  - **The Harbour** is the hub: the harbourmaster, the importer, fishing from the pier, and the regatta's contests.
  - **The other places:** the Fish market (the fishmonger: a trader, and commissions of fish from Fishing 5), the Shipwrights' yard (the
    passages), the Sailors' rest (an inn, 60 copper for 3 nights), the Harbour loft and Lighthouse point (swimming, the tide pools).
  - **The Harbour loft** is a property: 60 silver, sold at the Harbour, with a bed and a station of crafting 2, cooking 2, forging 1 and
    smelting 1. Its upgrade "Dockside forge" (40 silver, 30 stone bricks, 20 iron ingots) adds 3 to forging and smelting, so a tier 4
    smithy by the sea; "Feather bed" is the town's.
  - **Zones:**
    - the Brinemouth sewers (D: bilge rats, sewer eels; the harbourmaster's "sewers");
    - the Drowned quarter (C: drowned sailors, the Tidecaller, more at night; the priestess's "drowned");
    - the Smugglers' caves (C, at low tide; the harbourmaster's "smugglers");
    - the Lighthouse rocks (C, at low tide: storm gulls, crabs).
  - **Old Brinejaw** (C+, guardian): five clears of the rocks open its sea cave, at low tide only. It gives the fang (an artifact),
    "Brinejaw's bane", the memory "Old Brinejaw" (the harbourmaster's "brinejaw remember" opens the cave in a later life) and the
    guardian's souls.
  - **The tide altar:** once the priestess explained the offerings, three medium fish give a lesser blessing of the moon, and a tide pearl
    a greater one (`rewards.blessing`, like the town's altar).
  - **Imports and exports** (`market_demand`):
    - Sea goods (the tag `sea goods`: sea salt, southern spice, smuggled brandy, coral combs, sold by the importer at a small margin)
      sell ×0.8 at the harbour and ×1.3 in the Town, ×1.25 in the Village, ×1.15 on the Kingsway.
    - The harbour pays ×1.3 for timber and ×1.2 for cloth, and ×0.75 for fish.
  - **Passages** (data/passages.js through the hook):
    - The river packet (a ship) goes from the Shipwrights' yard to the Riverbank (Tuesday and Saturday at 8, 15 h) and back down (Wednesday
      and Sunday at 9, 10 h).
    - The Kingsway coach (a wagon) goes from the Town square to the yard (Monday and Thursday at 6, 25 h) and back (Tuesday and Friday).
  - **"The regatta"** (14/06/999, 10:00–20:00, the Harbour): rowing (strength), the harbour swim (Swimming) and knots (dexterity), each won
    once per loop for 3 silver and a polished gem.
  - **Exploration:** six secrets (the old harbour wall, a bottle, the fresco of the great storm, a merchant's chest at Swimming 15, the tide
    pools, and a deep wreck at Swimming 40).
  - **Reputation tiers** "Brinemouth" (skewers, then 10%, 15% and 20% off the loft, a sapphire, "Freedom of Brinemouth"). Charting the
    region gives "Tidewise".
  - **Deviation:** the passages to the Scattered isles and Gullhaven come with those regions (W6, W8); the sailors' rest keeper
    already tells of the isles.
- **Creatures** (fifteen, inside their stat bands):
  - Kingsway: Footpad (E), Masked highwayman (E+), Gravelback lizard (D−, shell), Reedmere pike (D−, ambush), Mound walker (D, rises
    again), Cairn shade (D+, a caster), Road raider (D+), and the Highwayman captain (D, story fight).
  - Brinemouth: Bilge rat (D−), Sewer eel (D), Smuggler (C−), Storm gull (C−, flying), Drowned sailor (C, rises again), Tidecaller (C+, a
    caster), and Old Brinejaw (C+, guardian, regenerates).
- **Reputation** isn't saved, and the rewards of a zone's later clears and of location actions aren't replayed on load, so the new zones
  give reputation on their first clear only (replayed), the contracts 5 each (`contract_state.reputation`), and the regatta's contests none.
- **Balance:** the combat model holds 104/104 goals, with and without the weaknesses. The Tidecaller's magic resistance went from 140 to 200:
  at 140 it counted as resistant (at least twice the C median of defense, 40) but brought the wand's and the staff's ratio against the
  resistant above 0.6. The class medians of defense don't move (D 40, C 40), and the soul model still gives A at 480 h and S at 3180 h,
  so the thresholds stay.

## Done (W6)

- **Origins** (`src/data/origins.js`): an `Origin` is `{id, name, description, location, memory, rewards, wake_text}`. The Village is the
  first, with no memory; a region module adds one with an `origin` export (data/regions/index.js).
  - An origin is open once the hero remembers its memory (`is_origin_available()`, regression.js): "Gullhaven" from the net-mender's first
    words, "Stillpeak" from the abbot's, in any life.
  - **In the limbo**, the "Where you wake up" section lists a row per open origin ("Your first awakening, on the beach of Gullhaven"), next to
    the anchors. It shows once there are anchors or more than one origin. `choose_wake_origin(id)` keeps the choice in
    `regression_state.origin` (kept by regressions; null is the Village), so it stays from one limbo to the next.
    - With the awakening as the destination, the choice needs no reload.
    - With an anchor as the destination, choosing an origin makes the awakening the destination again, through
      `change_wake_destination(null)` (a reload), and the choice is undone if that can't be done.
  - **Waking up:** on the very first day (no anchor), `leave_limbo()` calls `wake_at_origin()`. It sets `origin_state.current`, gives the
    origin's `rewards` (the way back to the Village) and moves the hero to its place, with its wake text.
  - **The save:** where the life began is saved with the world as `origin` (only when it isn't the Village; an unknown id loads as the
    Village), and written in the history entry (`origin`). The past lives say "Began on the beach of Gullhaven".
  - **The condition** `regression: {origin: {yes, not}}` (`get_context().regression.origin`, the Village by default) lets people react to
    where the hero was born.
  - **Deviation:** the plan rebuilt the save at the origin (`build_regressed_save()`, `origin_unlocks`). Applying the origin on waking up
    gives the same result without a reload, and it only applies to a regression to the very first day.
- **The story:** the hourglass's introduction is told by the first person the hero meets.
  - The net-mender's "washed up" and the abbot's "snow" are for the one born there (a first weapon, a bed, the achievements "Child of the
    tide" and "Snowborn"). Their "hello" lines are for a visitor.
  - The village elder's "stranger" is for a hero born elsewhere, whom the villagers never found in the forest. It skips his introduction,
    opens the infested field and his other lines, moves the quest on and gives "Elder's request". "hello" and "deja vu" are for those born
    in the village.
- **Ways:** a connection takes `alternative_conditions`, a list of conditions any one of which also opens it (`is_connection_open()`,
  pathfinding.js; the verifier checks them). The climb from the Mountain path to Stillpeak needs Climbing 10, or the memory "Stillpeak";
  the way down is free.
  - **The way back:** the Gullhaven origin opens the Forest road, and the Stillpeak origin the Mountain path and the Nearby cave, which a hero
    born in the village gets from the elder and the cave. From the coast, the road to the village crosses the toll bridge, which a new life
    pays once it has 50 copper (the watch, fishing, pelts).
- **Gullhaven** (F–E, `src/data/regions/gullhaven.js`): a fishing hamlet, a day past the Saltpans.
  - **People:** the net-mender (the loft, 20 copper for a visitor; the crabs), the old lookout (the watch on the cliff, 4 copper every 2 hours;
    the wreckers) and the fishwife (a trader; the seals).
  - **Places:** the Net loft (a bed, cooking 1). Fishing and swimming at the hub.
  - **Zones:** the Crab beach (F), the Gull rocks (F+ and E−, two clears of the beach), the Wreckers' cellar (E, the lookout's "lights") and
    the Seal skerry (E+, over the sandbar at low tide only). The first clears of the beach, the cellar and the skerry open the thanks of
    the net-mender, the lookout and the fishwife.
  - **Ways:** the Gullhaven smack from the Harbour (Monday and Thursday at 5, 10 h, 40 copper) and back (Tuesday and Friday); the coast to
    the Saltpans (20 h).
  - **Exploration:** two secrets (the figurehead in the dunes, a chest in the wrack). Fish sell for less there.
- **The Saltmarsh coast** (C, `src/data/regions/saltmarsh.js`): the Saltpans, a day south of Lighthouse point.
  - **The salt warden** opens salt raking (Digging 15: sea salt, a sea good) and the Wreck cove. Driftwood and seaweed (at low tide, a
    resource condition) are gathered at the hub.
  - **Zones:** the Rock pools (at low tide: tidepool octopus, spinecrab), the Gull cliffs (great skua, storm gull), the Wreck cove (wreckers,
    cove morays) and the Kelp shallows (C+, three clears of the cove: kelp strangler, spinecrab).
  - **The Old Shellback** (C+, guardian, a shell): five clears of the kelp open its fight. It gives its carapace (an artifact: +10% health
    and defense), "Shellbreaker", the memory "The Old Shellback" (the warden's "shellback remember" opens the fight at once in a later life)
    and the guardian's souls.
  - **Exploration:** four secrets (the wreckers' lamps, a smugglers' cache, a wreck at Swimming 20, and a deep pearl bed at Swimming 35).
    Charting them gives "Charted saltmarsh" and "Salt in the blood".
  - **Contracts** on the board of the guild's Brinemouth branch: wreckers, skuas, ink sacs, a survey of the coast, and a bounty on kelp
    stranglers.
  - **Deviation:** the plan's "Tide pools" are the Rock pools, and Gullhaven's "Smugglers' cellar" is the Wreckers' cellar: Brinemouth
    already has both names (a secret, the Smugglers' caves).
- **Stillpeak cloister** (F–E, `src/data/regions/stillpeak.js`), above the Mountain path (16 h, Climbing shortens it).
  - **The abbot:**
    - "teachings" opens meditating and enduring and unlocks Meditation;
    - "wolves" opens the Wolf pass;
    - "mind" (after the ice cellar) gives Strength of mind;
    - "mana" gives Mana control to an awakened hero, however they were awakened.
  - **The early awakening:** the abbot's "vigil" opens the location action "keep the vigil" (Meditation
    `config.cloister_vigil_meditation_level`, 10, a 600-minute night in the snow). It unlocks "awaken", which costs
    `config.cloister_awakening_fee` (3 silver) and gives the awakening with Mend, Ward, Warmth and Light, but not Spark: the cloister teaches
    no fire. It's harder than the magus's test (Meditation 5) and cheaper (5 silver), and it doesn't join the Mages' guild.
  - **The cellarer:** a trader, the terraces (fieldwork, 3 copper every 2 hours, by day, spring to autumn) and the key to the Ice cellar (after the pass).
  - **Places:** the Guest cell (a bed). **Zones:** the Hare fields (F), the Goat trails (F+, two clears of the fields), the Wolf pass (E) and
    the Ice cellar (frost beetles, E−, and the rime spirit, E+, a caster).
  - **Exploration:** two secrets (the bell without a clapper, the hermit's cave at Climbing 15). The cellarer's market trickles into the
    village's.
  - **Deviation:** the plan's road down to the Mountain camp is the pilgrims' road to the Mountain path, which leads there.
- **Rewards:** a textline's rewards keep `skills` now (skills to unlock, `Rewards`, rewards.js), and the verifier checks their ids.
  `process_rewards()` gives a reward's `skill_xp` before it unlocks its `skills`, so a skill that starts locked (Meditation) gets no xp from
  the reward that unlocks it.
- **Creatures** (nineteen, inside their stat bands, `src/data/bestiary/gullhaven.js`, `saltmarsh.js`, `stillpeak.js`):
  - Gullhaven: Sand flea swarm (F−), Sand crab (F, shell), Rock gull (F+, flying), Cliff fox (E−, ambush), Wrecker lookout (E, pack), Bull
    seal (E+, enrages).
  - The coast: Great skua (C−, flying), Tidepool octopus (C−, ambush), Cove moray (C, ambush), Wrecker (C, pack), Spinecrab (C, shell), Kelp
    strangler (C+, drains), and the Old Shellback (C+, guardian).
  - Stillpeak: Snow hare (F−), Rock marmot (F, pack), Wild goat (F+, enrages), Frost beetle (E−, shell), Pass wolf (E, pack), Rime spirit
    (E+, unnatural, a caster).
- **Balance:** the combat model holds 106/106 goals, with and without the weaknesses. The two new goals are the wand's and the staff's ratio
  against the resistant in class E, which the rime spirit makes count: at a magic resistance of 50 the staff's ratio was 0.599, against a
  ceiling of 0.6, so the spirit has 60 (0.43 and 0.49). The class medians of defense and health don't move (F 4/70, E 23/430, C 40/2000).
  More kinds sped the S soul up to 3120 h: its threshold went from 36M to 36.5M, which gives 3180 h again (A stays at 480 h).

## Done (W7)

- **Climates** (`Region`'s `climate`, data/regions.js; weather.js): a region can have its own weather, read for every place in it
  (`get_climate()`). The first world has none, and nothing changes there.
  - `temperature` is added to its places' temperature; `season_scale` and `day_scale` scale how far the seasons and the hours move it
    (`combine_temperature_components()`).
  - `dry`: no rain (`is_raining()`, `has_rained_recently()`, and the almanac's forecast), except while one of its `rain_events` (world event
    ids) runs, by its dates; `has_rained_recently()` also holds the day after.
  - `sandstorms: {cycle, days, hours: {from, to}}`: a storm on the days whose day_count modulo `cycle` is in `days`, between those hours
    (`is_sandstorm()`). `is_hero_in_sandstorm()` is false under a roof. The weather shows a sandstorm, and its tooltip says when the next one
    blows (`get_next_sandstorm()`).
  - The condition `weather: {sandstorm: true | false}` reads `context.weather.sandstorm`, so spawn entries can follow it. In a sandstorm,
    gathering takes `config.sandstorm_gathering_multiplier` (1.5) × the time and exploring goes at `config.exploration_sandstorm_multiplier`
    (0.5) × the pace.
  - The verifier checks a climate's keys and values.
- **Scorching** (location type `scorching`, two stages, skill Heat resistance): weaker blows and slower attacks, and stamina goes faster; stage
  2 also takes health. It only weighs on the hero while it's hot: a `LocationType` takes `is_active`, and `is_scorching_now()` holds when the
  smoothed temperature is at least `get_scorching_threshold()` (`config.scorching_temperature`, 35°C, plus the hero's heat tolerance).
  - `get_total_effect()` and the zones' skill xp skip an inactive type, so Heat resistance only grows while it scorches. The penalties are
    applied again when the place starts or stops scorching (`was_scorching`, in `update()`).
  - The display greys out an inactive type and says why, colours the temperature while it scorches, and the temperature's tooltip gives the
    threshold and the heat tolerance's breakdown.
  - Heat resistance had no source before, so its curve was free to change: `base_xp_cost` 60, `xp_scaling` 1.3.
  - Heat tolerance comes from a sun hat (+2), a Waterskin ("Quenched", +4 for 3 hours) and a Cooling draught ("Cooled", +8 for 5 hours,
    which water doesn't replace).
- **Recipes hook:** a region module's `recipes({recipes, ItemRecipe})` runs in crafting_recipes.js before `register_recipes()`, so its
  recipes are registered and their unlocks saved with the others. The bestiary hook also gets `add_active_effect`.
- **Duneveil** (C–B, `src/data/regions/duneveil.js`): a desert two days south of the Town farms. Days scorch from about 10:00 to 19:00 in
  summer (up to 48°C) and spring; autumn days barely do; winter days don't; nights fall to about 10°C (the cold statuses). No rain, except
  during the autumn rains. Sandstorms blow on two days in nine, from 10:00 to 20:00.
  - **The desert road** (Town farms ↔ Mirage well, 2 days) is closed to a stranger. The desert guide at the Town farms ("desert", then the
    dialogue action "hire", `config.desert_guide_fee`, 4 silver) sets `has_desert_guide`. Heat resistance
    `config.desert_road_heat_resistance` (15), or the memory "The desert road" (the well-keeper's map, her line "wells"), open it too
    (`alternative_conditions`). The way back is free.
  - **Mirage well** (the hub):
    - the well-keeper ("wells", "city" for reputation, "king" after the palace, "king remember" in a later life);
    - the water-seller (a trader; "draughts" teaches the Cooling draught, Alchemy 18–28);
    - the spice merchant (a trader; desert spice and rock salt, `desert goods`, cheap here, dear in the Town, Brinemouth and the Kingsway);
    - the glassblower (a trader; "sunglass" teaches the Sunglass lens, Crafting 25–35; commissions of sand, raw glass and sunglass from
      Digging 10);
    - the guild's branch (kill, delivery, survey and bounty contracts, ranks C and B);
    - the salt pan (Rock salt) and the oasis gardens (Desert sage; Rainbloom during the autumn rains).
  - **Other places:** the Caravanserai (an inn, 80 copper for three nights); the Shaded courtyard (a property, 55 silver: a bed, crafting,
    cooking and alchemy 2, smelting 1; its "Sun kiln" upgrade, 50 silver, 30 stone bricks, 10 raw glass and 2 sunglass, makes it a tier 5
    kiln and workbench); the Glass flats (half a day out, scorching: sand for glass and sunglass, and a star glass seam found by exploring).
  - **Zones:** the Red dunes (C, scorching 1: dune jackals, sand vipers, glassback beetles), Scorpion rocks (C+: giant scorpions, sand
    raiders), the Sandsea (B, scorching 2: sandworms, sand lions, more at night, and dust devils only in a sandstorm), and three clears each
    open the Buried city's gate, halls and Sunken palace (not scorching; mummies, tomb guardians, hollow priests, gilded sentinels). The
    palace starts over when the hero leaves it (`resets_progress_on_leave`).
  - **The Sun-eaten king** (B+, guardian, undead, drains, a caster): three clears of the palace open his fight. He gives the Sun-eaten crown
    (an artifact: +10% intuition and health), "Sunbreaker", the memory "The Sun-eaten king" (the well-keeper's "king remember" opens the
    whole Buried city and the fight in a later life) and the guardian's souls.
  - **Events:** "The great caravan" (25/06/999, three days at Mirage well: a trader of rare goods) and "The autumn rains" (05/09/999, a week:
    it rains in the desert, and rainbloom grows).
  - **Exploration:** six secrets (the old cistern, a caravan's cache, the salt-eaters' shrine at Heat resistance 15, the star glass seam,
    the broken obelisk, and the deep vault of the sun at Heat resistance 30). Charting them gives "Charted duneveil" and "Sand-walker".
  - **Passages:** the spice caravan from Mirage well to the Town square (Sunday at 5, 40 h, 2 silver 50 copper), and back from the Town square on
    Wednesday for those Mirage well knows (Duneveil reputation 100).
  - **Reputation** (first clears, the well-keeper's "city", contracts): waterskins at 100, the courtyard 10%, 15% and 20% cheaper at 300,
    600 and 1000, a Brilliant topaz at 600, and "Friend of the wells" at 1000. Wood and food are dear in Mirage well.
- **Creatures** (thirteen, inside their stat bands, `src/data/bestiary/duneveil.js`): Dune jackal (C−, pack), Sand viper (C−, venomous,
  ambush), Glassback beetle (C, shell), Giant scorpion (C, venomous), Sand raider (C+, pack), Dust devil (B−, flying, a caster), Sand lion
  (B−, ambush), Sand mummy (B−, rises again), Sandworm (B, ambush), Tomb guardian (B, shell), Hollow priest (B+, drains, a caster), Gilded
  sentinel (B+), and the Sun-eaten king (B+, guardian).
- **Balance:** the combat model holds 106/106 goals; the class medians of defense and health stay (C 40/2000, B 400/6800). Thirteen more
  kinds sped the soul classes up (B 120 h, A 420 h, S 3060 h): their thresholds went to 520k, 4.4M and 38M, which gives B 180 h, A 480 h and
  S 3240 h again.
- **Deviations:** the events of the plan were in July and October, but the calendar's seasons run 1–3 spring, 4–6 summer, 7–9 autumn and
  10–12 winter, so the great caravan is in June (summer) and the autumn rains in September (autumn). The desert guide is a paid dialogue
  action, not a quest. The plan's "Salt pan" is gathered at Mirage well, not a place of its own.

## Done (W8)

- **Under water** (location type `submerged`, two stages, skill Breathing; data/locations.js): the hero drowns, 4% of their health a minute
  (8% at stage 2), lightened by Breathing (which only grows from it while it weighs), and stamina goes faster and attacks slower. It only
  weighs on a hero who can't breathe under water: the new stat `water_breathing` (`Person.getWaterBreathing()`), from the "Deepbreath"
  effect (the Deepbreath draught, 3 hours) or the "Tidebreath" spell (an hour), makes the type inactive (`is_active`, as scorching), and
  the display greys it out and says why.
  - The health tick now reads `health_loss_percent` as a loss when it's below 0, like `health_loss_flat` (nothing used it before).
  - `update()` reapplies a place's penalties whenever one of its conditional types flips (`get_active_types_key()`, models/location.js),
    which takes the place of W7's `was_scorching`.
- **A place's own climate:** a `SafeLocation` takes `climate`, which its zones share (`get_climate()` reads the place, then its parent, then
  the region). `always_rains: true` makes it rain there whatever the season (`is_raining()`, `has_rained_recently()`). The verifier checks a
  place's climate like a region's.
- **Spells hook:** a region module's `spells({spells, Spell, cast_conditions})` runs in data/spells.js before the ids are set. The items
  hook also gets `Amulet`.
- **A fix:** `Rewards` didn't copy `global_activities`, so swimming and climbing never came from the elder's "more training", the quest that
  stands in for it, or the Nearby cave's zone. It does now, and `catch_up_global_activities()` (startup) gives them to saves that went past
  those.
- **The Scattered isles** (B–A, `src/data/regions/scattered_isles.js`): warm and mild all year, two and a half days at sea from Brinemouth.
  - **The way:** the old sailor of the Sailors' rest tells of the isles (a rumour). The isles ship leaves the Harbour on Tuesdays and
    Saturdays at 6 (6 silver, 60 hours), and comes back on Mondays and Thursdays. The fishing fleet takes anyone back to the Harbour for
    nothing on Sundays at 4 (four days), so a hero who spent their last coin isn't stranded. There's no road.
  - **Shellharbour** (the hub, on Turtleback isle):
    - the harbourmaster ("isles", "boats");
    - the tide-speaker ("breath" teaches the Deepbreath draught, Alchemy 28–38; "drowned"; "tidebreath" teaches Tidebreath to an awakened
      hero with Warding 10; "temple" after the Coral shelf, "maw" after the sanctum, "maw remember" in a later life);
    - the pearl trader (a trader; "jewels" teaches the Coral charm, Crafting 28–38, and "pendant", once the isles know the hero, the Pearl
      pendant, Crafting 36–46; commissions of seed pearls from Fishing 15, coral from Mining 20 and sea pearls from Fishing 30);
    - the fishwife (a trader), the Driftwood inn (1 silver 50 copper for three nights) and its innkeeper, the guild's branch (kill, delivery,
      survey and bounty contracts, ranks B and A);
    - reef fishing (Reef snapper, mackerel sharks, eels) and the kelp wrack (seaweed).
  - **The Stilt house** (a property, 75 silver: a bed, crafting and cooking 2, alchemy 3). Its "Pearl-shell workshop" (70 silver, 20 wood,
    15 red coral and 2 sea pearls) makes it a tier 6 workbench and still.
  - **The Pearl lagoon** (an hour out): the pearl beds (seed and sea pearls, more sea pearls under a full moon, black pearls during the pearl
    moon), the coral garden (red coral, found by exploring) and swimming.
  - **Island hopping:** the Thunderhead boat (30 copper, 4 hours, at 7 and 15; back at 11 and 19 for nothing) and the atoll boat (30 copper,
    2 and a half hours, at 8; back at 17). The reef path to Castaway spit (4 hours) is open at low tide, or to a hero with Swimming 35.
  - **Thunderhead isle:** Stormwatch cove lies under a storm that never ends (its own climate, `always_rains`), with climbing.
  - **Zones:** Turtleback shallows (B, aquatic 1: reef sharks, more at dusk, glass jellies, bloodtongue monitors; it teaches swimming), the
    Coral shelf (B+, submerged 1, after 2 clears of the shallows: coral serpents, clamjaws, reef sirens, more at night), Thunderhead
    heights (A, rough and open 2: thunderwings, stormhorn rams, squall wraiths, more at night; it teaches climbing), Wrecker's atoll (A,
    Castaway spit: corsairs and sea-witches), and the Sunken temple's steps, nave and sanctum (A to A+, submerged 2 and dark; three clears
    each open the next; the sanctum starts over when the hero leaves it).
  - **The Maw** (A+, guardian, aquatic, regenerates): three clears of the sanctum open its fight, for adventurers of rank A. It gives the
    Tooth of the Maw (an artifact: +10% strength, +12% health), "Mawbreaker", the memory "The Maw" (the tide-speaker's "maw remember" opens
    the whole temple and the fight in a later life) and the guardian's souls.
  - **Events:** "The turtle hatching" (10/07/999 20:00, two nights in Shellharbour: more monitors in the shallows; witnessing it gives
    seed pearls) and "The pearl moon" (28/08/999 18:00, three nights of full moon in the Pearl lagoon: black pearls, and pearl divers sell
    their finds).
  - **Exploration:** eight secrets (the turtle stone, a smuggler's jar, the coral garden, the drowned bell at Swimming 30, the glass tree, a
    thunderwing's nest at Climbing 30, the ship's log, and the deep wreckers' hoard at Swimming 45). Charting them gives "Charted isles" and
    "Islander".
  - **Reputation** (the lore, first clears, contracts): three Deepbreath draughts at 100, the Stilt house 10%, 15% and 20% cheaper at 300,
    600 and 1000, a Brilliant sapphire at 600, and "Pearl of the isles" at 1000. Pearls and coral (`isle goods`) are cheap on the isles and
    dear in Brinemouth, the Town and Duneveil; wood and metal are dear on the isles.
- **Creatures** (fifteen, inside their stat bands, `src/data/bestiary/scattered_isles.js`): Reef shark (B−, ambush), Glass jelly (B−,
  venomous), Bloodtongue monitor (B, venomous), Coral serpent (B, ambush), Clamjaw (B+, shell), Reef siren (B+, drains, a caster),
  Thunderwing (A−, flying, a caster), Stormhorn ram (A−, enrages), Atoll corsair (A−, pack), Drowned acolyte (A−, rises again), Squall
  wraith (A, flying, unnatural, a caster), Corsair sea-witch (A, drains, a caster), Coral golem (A, shell), Deep priestess (A+, drains, a
  caster), and the Maw (A+, guardian).
- **Balance:** the combat model holds 106/106 goals. The class medians of health stay (B 6800, A 16750) and those of defense barely move (B
  400 to 410, A 600 to 620): four of the eight A creatures are A−, below the median, so the three of rank 17 sit near the top of their band
  (16800 to 17000 health), above it; with them lower, the A frontier fell (a share of 0.39 rather than 0.43) and Storm brand was no longer
  learned there. The reef siren's magic resistance stays at 400, and the glass jelly's and the reef shark's low (their defense is low too,
  which favours blows): higher, a wand fell below 0.9 of a sword against class B without the weaknesses. The new kinds sped the soul
  classes up (A 420 h, S 2940 h): their thresholds went to 5M and 40.5M, which gives B 180 h, A 480 h and S 3240 h again.
- **Deviations:** the plan's "Thunderhead isle" is a place (Stormwatch cove) with one zone, Thunderhead heights. The kelp-and-pearl draught
  takes seaweed, a seed pearl and a glass phial. The turtle hatching is an event of its own, in July.

## Done (W9)

- **Frozen ground** (location type `frozen`, two stages, skill Cold resistance; data/locations.js): ice underfoot and numb hands, a weight on
  stamina, dexterity, agility and attack speed (stage 2 also takes 10 health a minute). Like scorching, it only weighs while the cold reaches
  the hero: `is_frozen_now()` (weather.js) holds when the smoothed temperature is at most `get_freezing_threshold()`
  (`config.frozen_temperature`, 0, minus the hero's cold tolerance). Warm clothes, the spiced mead, the torc or Cold resistance put it off, and
  the display greys it out and says why. The temperature tooltip says where a frozen place starts to weigh.
- **Seasons and hours on ways and places:**
  - the `season` condition takes a list (`{yes: ["Spring", "Summer"]}`), like the moon phase and the day of the week;
  - `check_time_gates()` (main.js) looks, on each new in-game hour, at the places whose start conditions read the time and the ways whose
    conditions do (found once, `get_time_gates()`). When one opens or closes, it finds the paths again, sends a hero out of a zone that has just
    closed (to its parent location), and redraws the place next to it when nothing is shown on top of it;
  - `check_stat_gates()` (main.js) looks, each tick, at the ways out of the hero's place that need stats (the north road's cold tolerance),
    so putting a coat on or taking it off, or a hot meal wearing off, opens or closes them at once.
- **Items hook:** a region module's `items` hook also gets `Cape`.
- **No id taken twice:** the registry files call the hooks through `run_region_hooks()` (`data/regions/index.js`), which notes every key that
  a hook gives another object (`region_overwrites`); the verifier reports them. The first draft of Frostmarch named its property "Longhouse"
  and its trophy "Wyrm scale", both already taken (the Swampland tribe's longhouse, whose quest would have unlocked the northern property, and
  the elder wyrm's scale): they are the "Rimehold longhouse" and the "Ice wyrm scale".
- **Frostmarch** (B–A, `src/data/regions/frostmarch.js`): cold all year (−10°C), bitter in winter.
  - **The way:** three clears of the High pass show the cairns of the north road (Rimehold becomes known, and a rumour of the region). The
    road from the Mountain camp takes two days, and only a hero dressed for the snow (cold tolerance `config.north_road_cold_tolerance`, 10:
    a fur cape with wool, or the Frostfur coat) or used to it (Cold resistance `config.north_road_cold_resistance`, 15) takes it. The way back
    down is always open. In a later life, the memory "The north road" (the march-warden's "cairns") lets the hero look for the cairns from the
    Mountain camp, without the High pass.
  - **Rimehold** (the hub):
    - the march-warden ("march", "cairns", "barrow" after the Tundra, "frostback" after the barrow, "frostback remember" in a later life);
    - the furrier (a trader; "coat" teaches the processed frostfur, Butchering 28–38; commissions of frostfur from Butchering 15, elk antlers
      from 20 and worked fur from 28);
    - the smith (a trader; "rime" teaches the rime-iron ingot, Smelting 36–46, and "torc", once the march knows the hero, the Rime-iron torc,
      Crafting 36–46);
    - the guild's bounties (kill, delivery, survey and bounty contracts, ranks B and A);
    - the Hearth hall (an inn, 1 silver 20 copper for three nights, 20°C whatever the weather) and its keeper (a trader: spiced mead, stew,
      ice char);
    - the Rimehold longhouse (a property, 85 silver: a bed, crafting, forging and smelting 2, cooking 1, the Hearth and Feather bed upgrades). Its
      "Rime forge" (70 silver, 30 stone bricks and 10 rime-iron ingots) makes it a tier 6 forge and furnace.
  - **The Glacier foot** (two hours north): the rime-iron vein (Mining 30–45, more during the thaw) and the blue seam (Mining 40–55, found by
    exploring).
  - **The Icewater shore** (an hour and a half west): the ice-fisher, ice fishing (ice char, pike). In winter, the lake freezes hard enough to
    walk to the Hermit's isle (four hours); the way back is always open. The hermit teaches the cold ("cold": Cold resistance), and tells of
    the grotto under his isle.
  - **The Cairn camp** (three hours out on the tundra): the tundra hunter (a trader: frostfur, antlers, ivory), a bedroll and a fire. The dog
    sledge runs there from Rimehold at 8 and 16 (2 silver, an hour and a half) and back at 11 and 19.
  - **Zones:** the Glacier tongue (B, frozen 1 and rough: snow lynxes, rime beetles, icicle bats), the Ice caves (B+, frozen 2 and dark, after
    2 clears of the tongue: ice trolls; closed while the thaw floods them), the Tundra (A, frozen 1 and open 2: tundra wolves, snow bears, frost
    giants, rime elk in spring and summer, tusked mammoths in autumn and winter), the Aurora fields (A, from 19:00 to 6:00 only: aurora wisps
    and drakes), the Barrow of the old kings (A, frozen, dark and narrow, after 3 clears of the Tundra: barrow guards and wights) and the
    Frozen grotto (A, frozen 2 and dark 2, under the Hermit's isle, found by exploring: the ice wyrm).
  - **The Frostback** (A+, guardian, shell, enrages): three clears of the barrow wake it, under the glacier, for adventurers of rank A. It
    gives the Heart of the Frostback (an artifact: +10% defense, +8% health, cold tolerance 8), "Frostbreaker", the memory "The Frostback"
    (the warden's "frostback remember" opens the barrow and the fight in a later life) and the guardian's souls.
  - **Events:** "The thaw" (15/05/999 06:00, five days at the Glacier foot: the Ice caves flood, more ore; witnessing it gives rime-iron ore)
    and "The long night" (15/11/999 12:00, three days in Rimehold: aurora wisps on the Tundra and the Glacier tongue, more drakes in the
    fields; witnessing it gives aurora motes).
  - **Exploration:** nine secrets (the warden's roll, a frozen cellar, the hunter in the ice, the blue seam at Mining 30, the singing ice, the
    grotto under the isle, the first cairn, the mammoth graveyard in autumn and winter, and the deep hermit's hoard at Climbing 35). Charting
    them gives "Charted frostmarch" and "Marcher".
  - **Reputation** (the lore, first clears, contracts): three spiced meads at 100, the Rimehold longhouse 10%, 15% and 20% cheaper at 300, 600 and
    1000, a Brilliant ruby at 600, and "Shield of the march" at 1000. Furs and ivory (`march goods`) are cheap in the march and dear in the
    Town, Brinemouth and Duneveil; wood and food are dear in the march.
  - **Things:** frostfur and its processed form (eight make the Frostfur coat on the cape recipe: defense 9, cold tolerance 14), rime-iron ore
    and ingots, ice char, the spiced mead (cold tolerance 8 for three hours), the Rime-iron torc (an amulet: cold tolerance 6, +6% health),
    and trophies (rime fangs, elk antlers, mammoth ivory, aurora motes, barrow silver, ice wyrm scales). The ice wyrm's bite can give
    "Frostbite" (25 health a minute, −10% agility).
- **Creatures** (fifteen, inside their stat bands, `src/data/bestiary/frostmarch.js`): Snow lynx (B−, ambush), Rime beetle (B−, shell), Tundra
  wolf (B, pack), Icicle bat (B, flying), Ice troll (B+, regenerates), Rime elk (A−, pack), Tusked mammoth (A−, enrages), Aurora wisp (A−,
  flying, unnatural, a caster), Barrow guard (A−, rises again), Snow bear (A, ambush), Aurora drake (A, flying, a caster), Barrow wight (A,
  drains, a caster), Frost giant (A+, enrages), Ice wyrm (A+, venomous), and the Frostback (A+, guardian). Most of them resist frost; the
  trolls, giants, wyrms and wisps fear fire.
- **Balance:** the combat model holds 106/106 goals, with and without weaknesses. The class medians of health move a little (B 6800 to
  6600, A 16750 to 16675), and those of defense barely (B 410 to 420, A 620); Storm brand is still learned at the A frontier. The rime beetle's
  defense is 130 (195 against blows, through its shell) and the magic resistance of the lynx, the beetle, the bat and the troll are low
  (40 to 140): higher, a wand fell below 0.9 of a sword against class B without the weaknesses. The new kinds sped the soul classes up: B, A
  and S went to 540k, 5.8M and 43.5M, which gives B 180 h, A 480 h and S 3240 h again.
- **Deviations:** the thaw is at midsummer, not in spring: the calendar's spring is its months 1 to 3, after winter, further than most loops
  go. The long night is in the middle of the calendar's winter (15/11), about 90 hours into a loop, so the frozen lake and the long night
  reward long loops and winter anchors, as planned.

## Done (W10)

- **Glamours** (location type `bewildering`, two stages, skill Strength of mind; data/locations.js): paths that turn back on themselves, a
  weight on the hero's aim (`attack_points`), guard (`evasion_points`) and wits (intuition), and at stage 2 on stamina too. Like the other
  conditional types, it only weighs while it's active: `is_active` holds unless the hero sees through glamours, the new stat `fey_sight`
  (`Person.getFeySight()`: the "Fey sight" effect of the Moonbark tincture, the Clear sight spell and the queen's "sight", or the Widow's lantern).
  The display greys it out then and says why ("you see through the glamours").
- **Illusory creatures** (the trait `illusory`, `enemy_traits.js`): a quarter of the hero's blows strike one of the creature's reflections
  ("Reflection!") and do nothing, a share that Strength of mind lowers (`get_illusion_miss_chance({target, is_magic, skill_share})`: × 1 − the
  skill's share of its max level). Spells and the blows of a wand or a staff find the true one. The combat model counts it for the sword's
  blows (`get_build()` gives the skill's share), so the glimmer fox and the mirror nymph weigh on swords, not on casters.
- **Bargains** (`Textline.price`: `{health_share, mana, souls_share}`): a textline that costs health (a share of the max health, never the last
  of it), mana (awakened heroes only) or a share of this life's souls (`take_loop_souls()` in regression.js, never the stored ones). The price
  shows next to the line (`get_textline_price_html()`, display.js). `start_textline()` refuses a price the hero can't pay
  (`get_price_obstacle()`: health above the share, the mana, at least one soul of this life) with a message and gives nothing. The verifier
  checks the keys and the values (shares above 0 and below 1).
- **The Gloamwood** (B–A, `src/data/regions/gloamwood.js`): an endless dusk (9°C, hardly moved by the seasons or the hours).
  - **The way:** three clears of the Primeval forest show the wisps (the Thorn court becomes known, and a rumour of the region). Following them
    from the Motherwood takes a day, only at night (21:00 to 4:00, looked at every in-game hour), and only for a mind that holds against them
    (Strength of mind `config.gloamwood_strength_of_mind`, 10) or eyes that see through glamours (fey sight, an alternative). The way back is
    always open. In a later life, the memory "The wisps' way" (the herald's "wisps") lets the hero look for them from the Motherwood ("follow
    the wisps"), without the Primeval forest.
  - **The Thorn court** (the hub):
    - the herald ("court", "wisps", "hunt", "glade" after the Mirror pools, "widow" after the Moonlit glade, "widow remember" in a later life,
      "revel" or "scorn" after the hunt; the revel's trader, only during "The court's revel");
    - the Briar queen's bargains, one boon at a time (the group `fey_boon`): the Thorn blessing (+10% strength and defense for six hours) for 40%
      of the health, the Glamour (+15% evasion, +10% aim) for 50 mana, fey sight for four hours for 25% of the health, and in a later life her
      favour (+10% xp for three days) for a fifth of this life's souls; during the court's scorn, only sight;
    - the seer ("glamours": Strength of mind; "tincture": the Moonbark tincture, Alchemy 28–38; "sight": the Clear sight spell, Mending, 15 mana
      for half an hour of fey sight, for an awakened hero with Mending 15);
    - the moonbark carver (a trader; "bark", and "charm" once the court knows the hero: the Moonbark charm, an amulet, Crafting 36–46;
      commissions of moonbark from Woodcutting 30, heartwood from 35 and nymph's tears from 40);
    - the guild's bounties (kill, delivery, survey and bounty contracts, ranks B and A);
    - two dances, a bargain paid in time: "dance with the court" (a day: Strength of mind and Equilibrium), twice as much in the revel.
  - **The Moonbark grove** (an hour away): moonbark (Woodcutting 30–45, more under the full moon) and the old stand (Woodcutting 40–55, found by
    exploring).
  - **Zones:** the Wisp-lit path (B, bewildering 1 and dark: gloam wisps, briar sprites, dusk moths), the Hollow oaks (B, after 2 clears of the
    path: hollow owls, oakhearts), the Mirror pools (B+, bewildering 2, after 2 clears of the oaks: glimmer foxes and mirror nymphs, both
    illusory), the Moonlit glade (A, off the grove, after 3 clears of the pools, closed at the new moon: hunt hounds and thorn knights, moon harts
    at the full moon) and the wild hunt (A, only while the hunt rides: hounds and riders).
  - **The Lantern widow** (A+, guardian, drains, unnatural, a caster; her touch gives "Widow's chill"): three clears of the glade wake her, in the
    grove, for adventurers of rank A. She gives the Widow's lantern (an artifact: fey sight, +8% intuition, +6% health), "Lantern-breaker", the
    memory "The Lantern widow" (the herald's "widow remember" opens the pools, the glade and the fight in a later life) and the guardian's souls.
  - **Events:** "The wild hunt" (21/09/999 20:00, ten hours, at the court; witnessing it gives hunt silver). Standing against it (clearing "The
    wild hunt", the flag `is_wild_hunt_stood`) ends it "stood" (+100 reputation) and brings "The court's revel" (from 22/09 08:00, for the rest
    of a long loop: the revel's trader and dance); otherwise it ends "rode", and "The court's scorn" follows (the queen's dearer boons are gone).
  - **Exploration:** six secrets (the court's oldest guest, a changeling's cradle, the deep first queen's crown at Strength of mind 30, the ring
    of mushrooms, the old stand at Woodcutting 30, the widow's grave). Charting them gives "Charted gloamwood" and "Wisp-walker".
  - **Reputation** (the lore, first clears, contracts, the hunt): three tinctures at 100, the carver's charm at 300, a Brilliant emerald at 600,
    and "Friend of the court" at 1000. Fey goods are cheap in the wood and dear in the Town and Brinemouth; gems are dear in the wood.
- **Mirefen** (A, `src/data/regions/mirefen.js`): warm and wet fens past the swamp.
  - **The way:** three clears of the Sunken grove show the witch's punt (her house becomes known, and a rumour). The punt from the Swampland
    tribe takes a day, and only comes for friends of the tribe (Swamp reputation `config.mirefen_swamp_reputation`, 1000) or a body hardened to
    poisons (Poison resistance `config.mirefen_poison_resistance`, 25). In a later life, the memory "The witch's punt" (the witch's "punt") lets
    the hero call it from the tribe ("call for the witch's punt"), and opens the way whatever the tribe thinks.
  - **The Bog witch's house** (the hub, a hammock): the bog witch (a trader: witch-moss, peat, phials, her draught; "fen", "punt", "brews": the
    Witch's draught, Alchemy 36–46; "keep", "mother" after the chapel, "mother remember" in a later life; "cauldron" at Mirefen reputation 300,
    which lends her cauldron, a tier 6 alchemy station, through the reward `crafting: [location_id]`; commissions from Alchemy 20) and the
    peat-cutter ("peat", "bloom").
  - **The Peat banks** (an hour away): peat (Digging 20–35; a coal, for the forge), witch-moss (Herbalism 30–45) and the deep cut (Digging 35–50:
    drowned iron, rotbloom spores; found by exploring at Digging 30).
  - **Zones:** the Leech fields (A, miasma: bog leeches, peat lurkers, drowned soldiers; more leeches during the rot bloom), the Wisp marsh (A,
    from 20:00 to 5:00 only, after 2 clears of the fields: corpse lights), and the drowned keep: its gate (after 2 clears of the marsh), halls
    and chapel (A+, starts over when the hero leaves it: the drowned ladies).
  - **The Mire-mother** (A+, guardian, regenerates, venomous: "Bog rot"): three clears of the chapel wake her, under the keep, for adventurers of
    rank A. She gives the Mire-mother's heart (an artifact: +8% health, 20 health a minute, +5% stamina efficiency), "Mire-breaker", the memory
    "The Mire-mother" (the witch's "mother remember") and the guardian's souls.
  - **Event:** "The rot bloom" (12/08/999 06:00, three days, at the witch's house; witnessing it gives rotbloom spores): the leeches swarm and the
    rot drifts into the Sunken grove, which closes (its start conditions; a hero inside is sent back to the tribe).
  - **Exploration:** five secrets (the witch's jars, a sunken punt, the bog man, the deep cut, and the deep war chest at Poison resistance 30).
    Charting them gives "Charted mirefen" and "Fen-strider".
  - **Reputation:** two draughts at 100, the cauldron at 300, a Radiant amethyst at 600, "Witch's apprentice" at 1000. Fen goods are cheap in
    the fen and dear in the Town; metal is dear in the fen.
- **Creatures** (nineteen, inside their stat bands, `src/data/bestiary/gloamwood.js` and `mirefen.js`): Gloam wisp (B−, flying, unnatural, a
  caster), Briar sprite (B−, pack), Dusk moth (B, flying, venomous), Hollow owl (B, flying, ambush), Oakheart (B+, regenerates), Glimmer fox
  (B+, illusory, ambush), Mirror nymph (B+, illusory, drains, a caster), Hunt hound (A−, pack), Moon hart (A, enrages), Thorn knight (A, shell),
  Hunt rider (A, enrages), the Lantern widow (A+, guardian); Bog leech (A−, drains), Peat lurker (A−, ambush, venomous), Drowned soldier (A−,
  rises again), Corpse light (A, flying, unnatural, a caster, a resistant one), Heron knight (A, shell), Drowned lady (A+, drains, a caster),
  the Mire-mother (A+, guardian). The creatures of the briars and the oaks (sprites, oakhearts, thorn knights) fear fire; the fen's undead fear fire and the hammer, like the others. The fen's shelled knight was first named "Drowned
  knight", a name the Undercroft already had: `region_overwrites` caught it.
- **Balance:** the combat model holds 106/106 goals, with and without weaknesses. The Corpse light's magic resistance (1800) makes it the
  class A's second resistant creature (a staff against them: 0.55 to 0.58 of a sword), and the gloam wisp's and the nymph's are low (180, 280):
  higher, a wand fell below 0.9 of a sword against class B without the weaknesses. The class medians barely move (B: defense 420, health 6800;
  A: defense 620, health 16600). The new kinds sped the soul classes up: B, A and S went to 580k, 6.6M and 46.5M, which gives B 180 h, A 480 h
  and S 3240 h again.
- **Deviations:** the rot bloom is in August, before most loops reach the fen: it matters in long loops and to anchors set in summer. The
  court's revel and scorn last sixty days, the rest of almost any loop.

## Done (W11)

- **The second gate** (`GameAction.price`, models/game_action.js; main.js): a location or dialogue action takes a `price` like a textline's
  (`health_share`, `mana`, `souls_share`), and `mana_share` (0 to 1: 1 is the whole bar). `start_game_action()` refuses one the hero can't pay
  with the obstacle as its result; `finish_game_action()` takes it on every attempt whose conditions are met, won or lost (not on a
  conditional loss, before anything is poured), and refuses it again if it can't be paid at the end. The buttons show it
  (`get_textline_price_html()`). The condition `magic: {full_mana: true}` holds for an awakened hero whose bar is full (`context.magic.full_mana`).
  The Mysterious depths' gate ("open the second gate", an hour): an awakened hero with a full bar, Spellcasting
  `config.underdeep_gate_spellcasting` (15) and Strength of mind `config.underdeep_gate_strength_of_mind` (10), a quarter of a chance there and a
  sure thing fifteen levels above both; every pour takes all the mana. Behind it, a day down a stair, Glimmerhold. With the memory "The Thing
  below", "lay your hand on the second gate" opens it without a test or a price. The verifier checks the prices of textlines and actions.
- **Timeless places** (`Region.timeless`, data/regions.js): `is_timeless_place(location)` and `is_night_at(location, time)` (no night there), used for
  the hero's light, the exploration rate and Night vision's xp; the clock shows the Stir instead of the time of day (`update_displayed_time()`). The
  verifier refuses conditions on the hour, the season, the day of the week and the moon in a timeless place (availabilities, ways, spawns,
  actions, activities, resources, discoveries).
- **The Stir** (`src/stir.js`): a table of its own, `config.stir_cycle_minutes` (1200) a cycle, its first `config.stir_share` (0.2) "stirring",
  counted from the first minute of the calendar, so the same in every loop and four hours earlier each day. `get_context().stir`, the condition
  `stir: "stirring" | "still"` (also on spawns, described "when the deep stirs"), `get_stir_description()`. `check_time_gates()` watches it as well
  as the hour, so ways and zones that read it open and close at once (the ferry, the Thing below).
- **The third stage of the eldritch type**: Strength of mind, scaling level 50, so the skill alone (40 levels) never lifts it: agility and
  dexterity ×0.2, intuition ×0.1, stamina ×0.4, attack speed ×0.7, 150 health a minute at the base. The Mind ward (+10 levels) and the Lucid
  draught (+5, of the same group, so not both) lend the rest (`bonus_skill_levels`).
- **The Underdeep** (B–S, `src/data/regions/underdeep.js`, creatures in `src/data/bestiary/underdeep.js`), timeless, under roof everywhere:
  - **Glimmerhold**, the lantern-keepers' town: the lantern-warden (the town, the Stir, the fault, the Thing below; "deep remember" in a later
    life opens the whole way down, locked in the life the hero found it alone), the deep trader (his stall shuts in the long dark), the crystal
    cutter (Cut deepcrystal, the Deepcrystal pendant at Crafting 36, his wheel, a tier 6 station, lent at reputation 300 with the reward
    `crafting`), the mind-keeper (Strength of mind, the Lucid draught, and the Mind ward for an awakened hero with Warding 15). The Lamplit rest
    is an inn. Two clears of the Fungal forest open the glowcap beds (herbalism).
  - **Zones**: the Fungal forest (B: glowcap crawlers, spore shamblers, cave stalkers, more of them while the deep stirs), the Underground sea
    (A−/A: cave eels, glasshell crabs, lantern anglers, more of them while it stirs), the Crystal galleries (A: prism stalkers, crystal golems;
    narrow, eldritch 1), the Eldritch fault (S−: many-eyed crawlers, whisperers in the rock; eldritch 3, dark 2) and the Abyssal stair in three
    flights (S: abyssal sentinels, the hollow choir, the abyssal maw; the lowest starts over when left). Each opens the next after three clears
    (two for the upper and middle flights).
  - **The ferry** to the Glass shore (a safe place on the far side of the sea, the ferryman, deepcrystal mining and the singing vein, which only
    gives singing crystal while the deep stirs): a fare (`config.underdeep_ferry_fare`), and the way is closed while the deep stirs. The shore is
    the parent of the zones from the fault on.
  - **The Thing below** (S+, the guardian, after three clears of the lowest flight): for adventurers of rank A, and only while the deep stirs;
    when the Stir ends, it sinks back and the hero climbs back to the shore. Its eye (an artifact), the "Grimoire of the deep" (a book: Strength
    of mind and Warding xp, magic resistance), "Bane of the deep" and the memory "The Thing below".
  - **The dimming** (03/10, two days, Glimmerhold): five cut deepcrystals relight the great lantern ("relit": reputation and draughts), or "dark"
    and **the long dark** (05/10, three days): the deep trader shuts his stall, and the stalkers come out of the fungal forest in numbers.
  - Reputation "Underdeep" (the wheel at 300, "Lantern-friend" at 1000), market rules ("deep goods" cheap below, dear in the Town), eight secrets
    (two deep), the cutter's commissions and the guild's board (ranks B to S, bounties on the anglers and the maw), the achievements
    "Deepwalker" (charted), "Bane of the deep" and "Lantern-friend".
- **Creatures** (14): Glowcap crawler (B−, pack), Spore shambler (B, regenerates, spore cough), Cave stalker (B+, ambush), Cave eel (A−), Glasshell
  crab (A−, shell), Lantern angler (A, ambush, a caster, a resistant one), Prism stalker (A, illusory), Crystal golem (A+, shell), Many-eyed crawler
  (S−, unnatural, ambush), Whisperer in the rock (S−, unnatural, a caster, whispers), Abyssal sentinel (S, enrages), Hollow choir (S, unnatural,
  drains, a caster), Abyssal maw (S+, unnatural, regenerates) and the Thing below (S+, the guardian, unnatural, enrages, a caster). The names
  "Sporeling" and "Blind eel" were the Undercroft's: the shambler and the cave eel took others.
- **Balance:** the combat model holds 106/106 goals, with and without weaknesses. The angler's magic resistance (2400) makes it the class A's
  third resistant creature (a staff against them: 0.57 of a sword; without it, 0.6, the top of the goal, because the new creatures raised the A
  median of defense to 640). A crystal golem made resistant raised that ratio instead: its shell weakens the sword's blows. The B creatures' magic
  resistance is low (60 to 110): higher, a wand fell below 0.9 of a sword against class B without the weaknesses. Six more S creatures to farm
  sped the S soul up (2580 h): A and S went to 7.2M and 52.5M, which gives B 180 h, A 480 h and S 3240 h again.
- **Deviations:** M8's test ("a full bar of mana held for a while") is a full bar poured in an hour, with the skills as its success conditions;
  the dimming is in October, which only long loops or anchors reach.

## Done (W12)

- **Ashfall** (weather.js): a `Region`'s climate takes `ashfalls` (`{cycle, days, hours: {from, to}}`, like sandstorms: ash falls on the days whose
  day_count modulo the cycle is listed, between the hours) and `ash_events` (world events during which ash falls all day). `is_ashfall(location)`,
  `is_climate_ash_event(climate)`, `get_next_ashfall()`; the condition `weather: {ashfall}` (also on spawns, described "in ashfall" or "when no ash
  falls"); the weather icon and its tooltip show it. The verifier checks both climate keys.
- **The location type "ashfall"** (skill Breathing, two stages scaled to 25 and 35 levels): stamina efficiency, intuition and attack points, and from
  the second stage health a minute. It only weighs while ash falls (`is_ashfall_now()`), and not on a hero whose stat `ash_ward` is above 0
  (`Person.getAshWard()`: the Ashcloth mantle, the Clearlung salve's "Clear lungs", the Slag crown). The type says which of the two keeps it off.
- **The third stage of the scorching type** (Heat resistance, scaling level 50, so the skill's 40 levels never lift it): stamina efficiency ×0.2,
  strength and agility ×0.45, attack speed ×0.6, 60 health a minute at the base. Only heat tolerance puts it off: the Lava tubes are 44°C
  (`static_temperature`), 9 degrees above `config.scorching_temperature`, so Emberskin (+10) or the emberglass charm with the mantle (+10) does.
- **The Cinder reaches** (A–S, `src/data/regions/cinder_reaches.js`, creatures in `src/data/bestiary/cinder_reaches.js`), hot and dry, ash two
  days out of five from 9:00 to 17:00:
  - **The way**: two days from Starfall crater, shown by the Crater floor's second clear (and the rumour of the reaches), for a hero with Heat
    resistance `config.cinder_road_heat_resistance` (20) or a soul of class `config.cinder_road_soul_class` (A). In a later life, with the memory
    "The Slag king", the crater's "follow the ash road" finds it without the Crater floor.
  - **The Ember forge**, the smiths' enclave: the forgemaster (the enclave, the eruptions, emberglass at Smelting 35, the emberglass charm at
    Crafting 38; the forge itself, the second tier 7 forge and smelting station, lent at reputation 300 or to a smith of Forging 45, with the
    reward `crafting`; the Slag king after three clears of the rim; "slag remember" in a later life opens the way up at once, locked in the life
    the hero found it alone), the obsidian trader, the ash-warden (Breathing, the Clearlung salve), the fire-speaker (Heat resistance, and
    Emberskin for an awakened hero with Elementalism 25). The Smiths' bunkhouse is an inn.
  - **The Cinder flats**, below the forge: fireroot (burnt during the eruptions), obsidian (two clears of the Obsidian fields) and the glass vent
    (a discovery: obsidian and fire opals).
  - **Zones**: the Ashfall plain (A−/A: ash hounds, cinder beetles, ashwings, twice as many while ash falls; ashfall 1, open), the Obsidian fields
    (A/A+: obsidian adders and golems; ashfall 1), the Lava tubes (S−: magma worms, lava salamanders; scorching 3, dark, closed during the
    eruptions) and the Caldera rim (S/S+: caldera drakes, cinder wraiths, more in the ash, molten colossi, and salamanders during the eruptions;
    scorching 2, ashfall 2). Each opens the next after three clears.
  - **The Slag king** (S+, the guardian, after three clears of the rim): for adventurers of rank A. The Slag crown (an artifact: heat tolerance,
    ash ward, strength, health), the "Ledger of the Ember forge" (a book: Forging and Smelting xp, heat tolerance), "Slag-breaker" and the
    memory "The Slag king".
  - **The summer eruption** (18/07, three days, the Ember forge): ten obsidians and Mining 30 line the lava channel ("turned": reputation and
    emberglass), or "burnt" and **the burnt flats** (21/07, five days: the Cinder flats are closed). **The autumn eruption** (02/09, two days)
    only brings the ash and closes the tubes.
  - Reputation "Cinder reaches" (salves at 100, the forge at 300, a radiant ruby at 600, "Forge-friend" at 1000), market rules ("cinder goods"
    cheap at the forge, dear in the Town), eight secrets (two deep), the forgemaster's commissions and the guild's board (ranks A and S, a survey,
    bounties on the golems and the colossi), the achievements "Ashwalker" (charted), "Slag-breaker" and "Forge-friend". Three recipes:
    emberglass (smelting), the emberglass charm (crafting) and the Clearlung salve (alchemy).
- **Creatures** (11): Ash hound (A−, pack), Cinder beetle (A−, shell), Ashwing (A, flying, choking ash), Obsidian adder (A, venomous), Obsidian
  golem (A+, rises again), Magma worm (S−, regenerates), Lava salamander (S−, enrages, burns), Caldera drake (S, flying), Cinder wraith (S,
  drains, a caster), Molten colossus (S+, enrages, burns) and the Slag king (S+, the guardian, shell, enrages, molten slag). What lives in the
  fire resists it (the beetle, the worm, the salamander, the king), so the frost and the hammer are the reaches' weapons.
- **Balance:** the combat model holds 106/106 goals, with and without weaknesses. A staff against class S came out at 1.11 of a sword (the
  goal is 0.9 to 1.1): the constructs resist the sword, so the Slag king (1.89) and the colossus (1.36) pushed the mean up. They are neutral to
  the sword now (their own weakness), the worm and the salamander have a magic resistance of 600, and the wraith is neutral to frost: 1.07. The
  eleven new creatures sped the A and S souls up (A 420 h, S 2640 h): A and S went to 8M and 57.5M, which gives B 180 h, A 480 h and S 3240 h,
  the first S kill at about 420 h.
- **Deviations:** the herbs the eruptions burn are on the Cinder flats, a safe place below the plain (a combat zone has no gathering); the July
  eruption has an outcome, the September one doesn't.

## Done (W13)

- **Gales** (weather.js): a `Region`'s climate takes `gales` (`{cycle, share}`: a gale for the first `share` of every `cycle` minutes, counted from
  the calendar's start, the same in every loop; Skyreach's is 480 and 0.3, so from 0:00, 8:00 and 16:00, for 2 h 24 min) and `gale_events` (world
  events during which the gale doesn't stop). `is_gale_minute(climate, minute)`, `is_climate_gale_event(climate)`, `is_gale(location)`,
  `get_next_gale()`; the condition `weather: {gale}` (also on spawns, described "in gales" or "when the wind drops"); the weather icon and its
  tooltip show the next gale. The verifier checks both climate keys.
- **The location type "gale"** (skill Equilibrium, two stages scaled to 25 and 40 levels): stamina efficiency, agility, attack and evasion points,
  and from the second stage attack speed. It only weighs while a gale blows (`is_gale_now()`), and not on a hero whose stat `gale_footing` is
  above 0 (`Person.getGaleFooting()`: the Stormfeather cloak, the Gale-grip balm's "Gale grip", the Windstep spell, the Thunder plume). The type
  says which of the two keeps it off.
- **Thrown between isles** (main.js, `check_gale_throw()`, every tick): a place with `gale_throw` (`{to: [ids of safe places], chance, text}`, on a
  gale place; the verifier checks it) may throw a hero the gale weighs on: a first roll `config.gale_throw_grace_minutes` (20) after they arrive or
  the gale rises, then one every `config.gale_throw_interval` (60) minutes, at the place's chance × (1 − Equilibrium's level / its highest)
  (`get_gale_throw_chance()`, none at level 50). A thrown hero loses `config.gale_throw_health_share` (a fifth) of their health, never the last of
  it, gains `config.gale_throw_equilibrium_xp` Equilibrium xp and lands on one of the open places of `to`, out of the fight. The type's tooltip
  gives the chance. No state is saved: the next roll starts over after a reload.
- **Skyreach** (A–S, `src/data/regions/skyreach.js`, creatures in `src/data/bestiary/skyreach.js`), cold and thin (−6°C):
  - **The way**: the Gryphon ledge, four hours above the Mountain camp, shown with the Windward abbey by the Eyrie's fifth clear (and the rumour
    of Skyreach). From there, the gryphon flight (dawn, four hours, 8 gold, for adventurers of rank A, not in the tempest; back at 18:00, three
    hours, 8 gold) or the Wind stair (half a day, for Climbing `config.wind_stair_climbing` or Equilibrium `config.wind_stair_equilibrium`, 40;
    the way down is open to anyone, in eighteen hours). In a later life, with the memory "The Thunder roc", the camp's "find the gryphon riders"
    finds the ledge without the Eyrie.
  - **The Windward abbey**: the wind-prior (the abbey, the gales with Equilibrium xp, the isles; the tempest's eye while it blows; the Thunder roc
    after three clears of the upper Sunspire; "roc remember" in a later life opens the way up at once, locked in the life the hero found it alone),
    the storm-scribe (Elementalism, and Windstep for an awakened hero with Elementalism 30), the balance-keeper (the ropes, the "balancing"
    activity; Breathing; the Gale-grip balm at Alchemy 32) and the featherwright (a trader and commissions; the stormfeather weave at Crafting 38).
    Guest cells to rent, a workroom (crafting 6, alchemy 5, cooking 3), skymoss on its terraces.
  - **The Stray isle**, a rope bridge from the abbey, where the gales throw a hero and leave stormfeathers.
  - **Zones**: the Drifting isles (A−/A+: gale kites, more in gales, driftstone rams, cloud rays, windworn sentinels; gale 1, a throw at 0.3), the
    Storm crown (S−/S: tempest shades, thunder eels, storm drakes, more shades and drakes in gales; gale 2, a throw at 0.4, always raining: its
    own climate with `always_rains`), then the Sunspire: lower (wardens, eels), middle (dawn seraphs, wardens) and upper (gilded eagles, seraphs;
    gale 2, starts over when left). Three clears open the crown, three the lower Sunspire, two each floor, three the guardian.
  - **The Thunder roc** (S+, the guardian): for adventurers of rank A. The Thunder plume (an artifact: gale footing, agility, attack speed), the
    "Codex of the winds" (a book: Equilibrium, Breathing and Elementalism xp), "Roc-slayer" and the memory "The Thunder roc".
  - **The great tempest** (05/08, two days, the abbey): a gale without a pause, no flights, and the "Eye of the tempest", a zone over the abbey
    while it lasts. Clearing it holds the sky-bridge ("held": reputation and stormfeather weave); otherwise "torn" and **the torn sky-bridge**
    (07/08, four days: the three floors of the Sunspire and the roc are closed).
  - Reputation "Skyreach" (balms at 100, stormfeathers at 300, a radiant topaz at 600, "Windward friend" at 1000), market rules ("sky goods"
    cheap at the abbey, dear in the Town; food dear at the abbey), eight secrets (two deep), the featherwright's commissions and the guild's board
    (ranks A and S, a survey, bounties on the sentinels and the eagles), the achievements "Cloudstrider" (charted), "Roc-slayer" and "Windward
    friend". Three recipes: the stormfeather weave (crafting), the Stormfeather cloak (a Cape row of eight weaves) and the Gale-grip balm (alchemy).
- **Creatures** (11): Gale kite (A−, flying, pack), Driftstone ram (A−, ambush), Cloud ray (A, flying, venomous: a numbing sting), Windworn sentinel
  (A+, shell), Tempest shade (S−, unnatural), Thunder eel (S−, flying, thunderstruck), Storm drake (S, flying, thunderstruck), Sunspire warden (S,
  rises again), Dawn seraph (S, illusory), Gilded eagle (S+, flying) and the Thunder roc (S+, the guardian, flying, enrages, the roc's thunder).
  What lives in the storm doesn't fear the lightning: the shade and the eel are neutral to it, the roc resists it.
- **Balance:** the combat model holds 106/106 goals, with and without weaknesses. The eleven new creatures sped the S souls up (S 2640 h at 57.5M):
  S went to 63.5M, which gives B 180 h, A 480 h and S 3240 h, the first S kill at about 420 h.
- **Deviations:** the flights leave from a ledge above the Eyrie rather than the Eyrie itself (a combat zone has no passages), and the stair also
  takes Equilibrium; the creatures of the storm come out in gales rather than in storms (Skyreach's weather is the gale); the Sunspire's three parts
  are three zones, closed by a consequence of the tempest. The dev console's `add_skill_xp` now returns the skill's level (it read a field skills
  don't have).

## Done (W14)

- **Broken time** (data/regions.js, magic.js, display.js): a `Region` takes `clock_text` (a text key: the clock shows it instead of the time of day,
  or the Stir of a timeless region; `get_place_clock_text(location)`) and `school_bonuses` (`{school: {mana_cost, power, duration}}`, multipliers;
  `get_place_school_bonus(location, school)`, 1 by default). magic.js reads the hero's place through `set_school_place_bonus_provider()` (main.js)
  and applies them in `get_spell_power()`, `get_spell_mana_cost()`, `get_brand_mana_cost()` and `get_spell_duration_multiplier()`. The Magic tab
  says so above the school's spells, and is redrawn when the hero enters or leaves such a region. The verifier checks both keys.
- **Zones that replay their last fight** (models/location.js, main.js): a `CombatZone` with `replays_last_fight` keeps the group it drew
  (`last_drawn_group`) and, once won, the last one won (`last_won_group`, through `note_fight_won()`, called by `finish_combat_round()`). A hero who
  leaves before the clear, on foot, by fast travel or knocked out, takes it back (`replay_last_fight()` in `change_location()`: one fight less, a
  message in the log), and coming back draws that group first (`replay_group`). A clear isn't taken back. The two lists are saved as
  `locations[id].broken_time` (`{last_won, replay}`, enemy ids; older saves have none, an unknown id empties them). The zone's tooltip says so.
- **The limbo's ending** (data/memories.js, display.js): a `Memory` takes `limbo_intro` (a text key): once remembered, it replaces the limbo's
  introduction (`get_limbo_intro_text()`). The verifier checks it.
- **The Unwound lands** (S, `src/data/regions/unwound_lands.js`, creatures in `src/data/bestiary/unwound_lands.js`), timeless, with no seasons nor
  rain, a grey morning at 2°C; the clock shows "The hour before noon"; Chronomancy costs half its mana there, with ×1.5 power and duration:
  - **The way**: the Hour's edge, a day from the Hollow of ages, shown with the Still hour by the Silken galleries' third clear (and the rumour of
    the Unwound lands). The frayed road needs the memory "The first weaver" or a soul of class `config.unwound_road_soul_class` (A). In a later
    life, with the memory "The first weaver" or "The Unwinder", the hollow's "follow the frayed threads" finds both without the galleries. Aeon sand
    is dug at the Hour's edge (Digging 35–48, a shovel).
  - **The Still hour**, a day further, a village that lives the same hour: the bell-keeper (the hour and the village; the memory "The Still hour",
    whose "again" line takes the place of the introduction in a later life; the loops she sees in a hero of three lives or more, Meditation xp; what
    the great clock needs while the hour strikes), the clock-mender (the great clock, which opens "mend the great clock"; aeon glass at Smelting 40),
    the old founder (the foundry; the cracked hourglass, Chronomancy xp; "why" after three clears of the casting floor, which shows the way into the
    mould; "after" the Unwinder; "unwinder remember" in a later life opens the whole foundry and the mould at once, locked in the life the hero found
    them alone), the hourglass-blower (a trader and commissions; the Pocket hourglass at Crafting 42; her glasshouse lent at reputation 300 or to a
    smelter of Smelting 45) and the time-scholar (broken time, Chronomancy xp; the Rewind spell for an awakened hero with Chronomancy 35; the
    Hourglass tonic at Alchemy 38). The unchanging inn (1000 a bed, three nights) and the glasshouse (smelting and crafting 7, alchemy 6, cooking 3).
  - **Zones**: the Fields of the last dawn (S−/S: hourmoths, echo hounds, lingering knights, aeon tortoises; replays), the Broken orrery (S:
    brass moons, orrery wardens, hourmoths), then the Hourglass foundry under a roof: the outer foundry (sandglass golems, wardens), the furnace
    of hours (founder's echoes, golems; replays) and the casting floor (aeon wraiths, echoes; replays). Three clears open the orrery, three the
    outer foundry, two each hall, three the founder's "why".
  - **The Unwinder** (S+, the guardian), in the mould, for adventurers of rank A: alone, then with two aeon wraiths, and the fight starts over when
    left. The Unwinder's mainspring (an artifact), the "Founder's daybook" (a book: Chronomancy, Spellcasting and Smelting xp), "Unwound" (a title)
    and the memory "The Unwinder", whose `limbo_intro` makes the limbo say why the sand flows back. The game doesn't end: the loop goes on.
  - **The hour strikes** (12/11, a day, the Still hour): mended with five aeon glasses (Crafting 40, three hours), the great clock strikes ("struck":
    reputation, aeon glass, tonics); otherwise it stays silent, and **the lost hour** (13/11, three days) closes the Fields of the last dawn and
    hides the hourglass-blower's trade.
  - Reputation "Unwound lands" (tonics at 100, a message at 300, an aeonic amethyst at 600, "Hour-friend" at 1000), market rules ("aeon goods"
    cheap in the Still hour, dear in the Town; food dear there), eight secrets (two deep, for Chronomancy 40 and 45), the hourglass-blower's
    commissions and the guild's board (rank S: three hunts, a survey, a bounty on the aeon wraiths), the achievements "Timekeeper" (charted),
    "Unwound" and "Hour-friend". Three recipes: aeon glass (smelting), the Pocket hourglass (an amulet: attack speed and magic) and the Hourglass
    tonic (alchemy: "Unhurried", attack speed and agility).
- **Creatures** (10): Hourmoth (S−, flying, drains), Echo hound (S−, pack, ambush), Lingering knight (S−, rises again), Aeon tortoise (S, shell,
  regenerates), Brass moon (S, flying), Orrery warden (S, shell), Sandglass golem (S, rises again), Founder's echo (S+, illusory, magic blows), Aeon
  wraith (S+, drains, unnatural, "Lost moments") and the Unwinder (S+, the guardian, rises again, enrages, unnatural, "Unwound hours"). The Rewind
  spell (Chronomancy, a heal below 60% health, needs a regression) is cheap there and strong.
- **Balance, the last pass:** the combat model holds 106/106 goals, with and without weaknesses; every new creature is inside its band (S: 38
  creatures, 36 farmable). The ten new creatures sped the S souls up (S 2580 h at 63.5M): S went to 71M, which gives B 180 h, A 480 h and S 3240 h,
  the first S kill at about 420 h, like every phase since W5.
- **Deviations:** the foundry's three parts are three zones and the mould is a challenge, like the other guardians; the people of the Still hour
  don't loop with the hero's own loops (they remember a hero through memories, as the first world does); Rewind heals and doesn't cleanse (a combat
  cleanse needs a debuff to cast on).
