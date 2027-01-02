# Quality of life, the screen and time away

A plan for the tools that make the game easier to handle, three gameplay additions, a layout that fits every screen (phones
included), and how time passes while the game isn't open. Nothing here is built yet; each phase gets a "Done" section when it is.

Chosen from a longer list: equipment sets (1), search and filters (2), item comparison (3), "go there" (6), the item encyclopedia
(7), a pinned objective and keyboard shortcuts (11), skill masteries (14), NPC schedules (16) and the chronicle (17), plus the
screen and time away.

## 1. What the game does today

### The screen

- **No viewport tag.** A phone renders the page at desktop width and shrinks it: on an iPhone 13 the whole game takes a quarter of
  the screen, in text too small to read (measured with Playwright: layout width 1656 px).
- **Fixed columns.** The boxes of `index.html` are placed with absolute positions in `style.css`: four columns of 400 px at left 0,
  410, 820 and 1230 px (character and inventory; place and actions; journal and skills; message log), with fixed heights
  (inventory 381 px, message log 760 px). The page needs 1640 px; on a 1366 px laptop the message log is cut off on the right.
  `style.css` has 66 absolute or fixed positions, about 200 fixed widths or heights, and one media query (the options panel on
  short screens).
- **Tooltips need a mouse.** 74 `:hover` rules show them, and `mousemove` listeners (set up in `prepareGame()`) move them next to
  the pointer. A touch screen only gets a sticky hover on tap, placed where the last "mouse" was.
- **Small targets.** Inventory rows are about 19 px high, and their `[use]`, `[equip]` and `[salvage]` links are plain text.
- **Keys.** Ctrl+S saves, Escape closes the options. Nothing else.

### Time away

- **The world only moves while the page runs.** `update()` is a `setTimeout` chain at `config.tickrate` (1 tick a second; a tick
  is a game minute, more while sleeping). Nothing reads the time the game was closed: `load()` doesn't use `saved_at`, so a closed
  game simply waits.
- **Hidden tabs.** HackTimer (`resources/js/HackTimer`) moves `setTimeout` and `setInterval` into a Web Worker, whose timers
  browsers don't throttle, so a hidden desktop tab keeps its pace. A phone freezes the whole page when the browser goes to the
  background or the screen locks (the worker too), and may discard it later.
- **Drift.** `time_adjustment` corrects a late tick by at most 100 ms. A page frozen for an hour loses that hour: nothing catches up.
- **Saves.** The game saves every 60 ticks (about a minute) and keeps a backup every hour. Nothing saves when the page is hidden
  or closed (`visibilitychange`, `pagehide`), so closing it loses up to a minute, and a phone that discards a frozen page loses
  what happened since the last autosave.
- **Why there's no offline progress.** World events have fixed dates and every loop replays the same days; passages, tides, the
  Stir and gales follow fixed tables; combat, workers and gardens all tick with the clock. Skipping hours without running them
  would break those rules, and simulating them headless (every fight included) is costly.

### Two things found on the way

- **The journal's "Story" tab does nothing.** Its button calls `showStory()`, which is defined nowhere (it throws), and
  `src/models/story.js` holds two empty classes. The chronicle (section 9) fills it.
- **The Catalogue** (journal, `update_displayed_item_log()`) lists the items the hero has had, with the best quality and the total.
  The encyclopedia (section 7) grows out of it.

## 2. The screen (phases U1 to U3)

**Goal:** the same game on a 1920 px screen (unchanged, pixel for pixel), a laptop, a tablet and a phone, held upright.

- **U1, the frame** (done, see "Done (U1)" below).
  - Add `<meta name="viewport" content="width=device-width, initial-scale=1">`.
  - Below the width of the four columns, use three columns, with the message log in a drawer opened from the bottom bar.
  - Below that, two columns (a tablet), then one.
  - A pixel comparison of screenshots at 1920×1000, before and after, must show no difference.
  - Save when the page is hidden or closed (`visibilitychange` to hidden, and `pagehide`), so closing or backgrounding loses
    nothing.
- **U2, the phone (below 820 px)** (done, see "Done (U2)" below).
  - **One panel at a time**, chosen from a bottom tab bar: Place (the location, its actions and combat), Hero (stats,
    equipment, effects), Inventory, Journal, Skills (with stances and magic), Messages. The bar replaces the current bottom panel;
    Save, Export, Import and the options move into a menu.
  - **A status strip on top**, always shown: health, stamina and mana as thin bars, the time, the place, and the pinned objective
    (section 6).
  - **Full-screen windows**: crafting, trade, storage, the limbo, the options, the dialogue window.
  - **Readable sizes**: text at least 14 px, and rows and buttons at least 40 px high. `[use]`, `[equip]` and `[salvage]` become
    buttons.
  - A panel that changes while hidden (new message, loot, a level) lights its tab, like the journal's notification marks.
- **U3, touch.**
  - **Tooltips by touch.** A tap on an element that has a tooltip opens it as a bottom sheet (the same content, cloned from the
    tooltip element), and a tap outside closes it. A long press does the same on elements whose tap already does something
    (inventory rows, skills, locations). It's one generic handler: tooltips don't change. The desktop keeps hover.
  - **An option to keep the screen on** (Screen Wake Lock API) while the game is open, since a locked phone freezes the game. It
    is off by default, and it is released when the page is hidden.
  - **Optional installation as an app**: a web manifest and a small service worker that caches the game's files (Material Icons
    included), so it starts without a network and can be added to the home screen. The `?version=` query strings already bust the
    cache at each release.
- **Tests:**
  - screenshots at 1920×1000 (pixel comparison), 1366×768, an iPad and an iPhone 13;
  - a headless run that opens every panel and window on the phone layout and taps one tooltip of each kind;
  - the two suites on the desktop layout.

## 3. Time away (phase T1)

Two options, not exclusive. U1's save on hide came first. **Chosen: (b), the reserve of time.**

- **(a) Save on hide only.** The game stays what it is, a world that moves while it's watched, and nothing is lost on closing.
- **(b) A reserve of time, in the hourglass (chosen).**
  - The real time the game was closed, or frozen in the background, fills a reserve shown on the Cracked hourglass: "Stored
    time: 3 h 20". The cap is `config.time_reserve_cap`, 24 h.
  - The reserve is computed from `saved_at` on load, and from the visibility change on return.
  - While playing, the hero can spend it to run the world faster, ×2 or ×4 (`config.time_reserve_speeds`), by shortening the
    tick. Everything still happens in order: events, tides, fights and workers. No separate simulation is needed; it is what
    `set_speed` does in dev mode, paid with stored time.
  - A speed stops when the reserve is empty, in the limbo (no time passes there), and during a dialogue.
  - Saved as `time_reserve` (older saves: none). It is kept through a regression, since it is real time, not the world's.
  - The hourglass theme fits, and it's what many idle games do without breaking a fixed calendar.
  - ×4 means four ticks a second. Combat runs on its own timers, so those are scaled too: the same path as `set_speed`, checked
    with fights.

## 4. Equipment sets (phase Q2)

- **What:** up to `config.equipment_set_count` (5) named sets of what the hero wears, tools included. Each slot keeps the item's
  inventory key, the same key `get_saved_item_key()` writes (quality, gems, affixes).
- **Save a set** records the worn items. **Wear a set** equips, for each slot, the item with that exact key if it's carried,
  otherwise the best one of the same id. It lists what's missing, and empties no slot for want of an item.
- **The same rules as equipping by hand:** the forbidden slots of loop challenges, weapon-bound stances (`check_stance_weapon()`),
  and `character_equip_item()` for each slot, then a single recalculation of the stats at the end.
- **Sets tied to a place (optional, per set):** a set can be tied to a location type (frozen, submerged, gale, ashfall,
  bewildering, scorching, dark) or a region. Arriving at a matching place asks "Wear the Frost set?", or wears it at once if the
  set allows it. Leaving asks to put the previous set back.
- **UI:** a row of set buttons in the character panel's Equipment tab, to rename, save and wear. Alt+1 to Alt+5 wear a set
  (section 6).
- **Save:** `equipment_sets`; older saves get none. Kept through a regression: they are choices, and a set whose items are gone
  just reports them missing.

## 5. Search, filters and comparison (phase Q1)

- **Search:**
  - A field on top of the inventory, the chest, and both sides of the trade window.
  - It matches the displayed name (with the affixes' prefix and suffix), the tags and the material type.
  - Quick chips: a class (F to S, from the item's tier), "affixes", "gems", "essences", "materials", "equippable".
  - The existing tabs (All, Equipment, Usable, Other, Favs) stay, and the search narrows them.
  - Filtering hides rows with a class, without redrawing; `update_displayed_character_inventory()` reapplies it after each change.
  - On a keyboard, "/" focuses the search.
- **Comparison:**
  - The tooltip of an unworn equippable gets a "Compared to what you wear" block: the difference of each stat (flat and
    percent), in green or red, the affixes gained and lost, and the gems.
  - Empty slot: everything shows as a gain.
  - A pure function, `compare_equipment(item, worn)`, reads `getStats(quality)`, `getGemStats()` and `getAffixEffects()` for
    both.
  - Rings and other paired slots compare with the weaker worn one.
  - It works in the inventory, the chest and the trader's stock.
- **Nothing saved**, except optionally the last search per panel in the options.

## 6. Go there, a pinned objective and keys (phase Q3)

- **"Go there":**
  - `travel_to_zone(zone_id)` walks to the zone's parent location with `get_best_travel()` (roads or passages, tolls and fares as
    usual), then enters the zone.
  - `travel_to_activity(location_id, activity_id)` does the same and starts the activity.
  - Allowed only for places the hero can reach: unlocked, start conditions met, and a parent that is a fast travel target.
  - Time passes as on the road: it's routing, not teleporting.
  - Buttons:
    - the bestiary: the habitats of a known creature;
    - the contracts: the zones of a kill target, the places that gather a gather target;
    - the atlas's places;
    - the encyclopedia's sources (section 7).
- **Pinned objectives:**
  - Up to three: a contract, an omen, a quest task, a foreseen world event, or an item to gather (a count to reach).
  - They are shown in a small strip under the time box, and in the phone's status strip.
  - Saved as `pinned` (type and id). Pins whose target is gone are removed on load and after a regression.
- **Keyboard shortcuts:**
  - Keys: I inventory, C character, J journal, K skills, A atlas, F fast travel, Alt+1–5 equipment sets, / search, Escape to
    close the open window, ? for the list.
  - Ignored while typing in a field, and an option turns them off. The list is in `help.html`.

## 7. The item encyclopedia (phase Q4)

- **Where:** the Catalogue. Clicking an item opens its page; the item tooltip gets a "[?]" that does the same.
- **Sources:**
  - the creatures that drop it (with the chance);
  - the places and activities that gather it;
  - the recipes that make it;
  - the traders who sell it;
  - the discoveries that give it;
  - the salvage it comes from.
- **Uses:**
  - the recipes that take it, by id or by material type;
  - property upgrades, altar offerings, contracts and commissions;
  - for a gem or an essence, what it does where.
- **Built once:** `src/item_index.js` (pure, like `salvage.js`) indexes at startup:
  - the enemies' `loot_list`s;
  - the gathering activities of every location;
  - the recipes (results and ingredients);
  - `inventory_templates`;
  - the item discoveries of `exploration`;
  - the salvage sources.
- **No spoilers:**
  - A source shows only once the hero knows it: a creature encountered, a place unlocked, a recipe known, a trader met, a
    discovery found or charted.
  - The rest shows as a count: "2 unknown sources, class C creatures".
  - Items never had stay "???", as the Catalogue already does.
- **Links:** each source has a "Go there" (section 6).
- **Nothing saved.**

## 8. Skill masteries (phases G1a and G1b)

- **What:** a skill at its highest level lets the hero choose one of two masteries, a specialisation about as strong as one
  milestone at that level.
  - Skills are kept through regressions, so the choice is too.
  - It can be changed only in the limbo, once per limbo, for `config.mastery_change_cost` stored souls (the first choice is free).
    One life can be a smith of quality and the next a smith of thrift.
- **Which skills:**
  - **G1a:** the crafting skills (Smelting, Forging, Crafting, Woodworking, Cooking, Alchemy, Butchering, Enchanting, Salvaging)
    and gathering (Mining, Woodcutting, Herbalism, Fishing, and the rest of the category).
  - **G1b:** the weapon skills (sword, spear, axe, hammer, dagger, wand and staff), the schools of magic (Elementalism, Mending,
    Warding, Chronomancy) and a few habit skills (Patience, Wanderlust, Stewardship). About 30 skills, 60 masteries.
- **Examples:**
  - Forging: "Master's hand" (+6% quality) or "Thrift" (15% chance to keep a material).
  - Mining: "Rich vein" (+20% yield) or "Prospector" (the rare finds of a place twice as often, gems included).
  - Sword: "Duellist" (+crit against a lone enemy) or "Guard" (+block while the sword is drawn).
  - Elementalism: "Overcharge" (+power, +cost) or "Economy" (−cost).
  - Stewardship: one more worker slot or +10% worker speed.
- **Data:** `src/data/masteries.js`, `{skill_id: [{id, name, description, effects}]}`. The effects use keys that the code reads
  where it already applies similar bonuses:
  - crafting quality and material use in `use_recipe()`;
  - yields and times in `get_gathering_efficiency()`;
  - stats through a new `masteries` stat source on the hero;
  - spell power and cost through magic.js's multipliers;
  - worker slots and speed through workers.js.
- **UI:** the skill's tooltip shows the choice once it's at its highest level; a "Masteries" section of the limbo changes it.
  Notification: "You can choose a mastery of Forging".
- **Save:** `masteries` (skill id → mastery id). Older saves get none. Kept through a regression.
- **Checks:**
  - The verifier checks the skills, the ids, the effect keys, and that each skill's highest level can be reached.
  - The combat model (weapons, G1b) and the worker model (Stewardship) get the masteries as assumptions.
  - The affix model stays below its ceilings.

## 9. NPC schedules (phase G2)

- **What:** an NPC can keep hours (`schedule: [{hours: {from, to}, days_of_week, location, text}]`).
  - Outside them, the NPC isn't at that place: their row in "Talk to someone" is greyed with "Away, back at 18:00", and trading is
    closed.
  - A second entry can put them elsewhere: the fisherman on the pier at dawn, in the tavern at night.
- **Engine:**
  - The NPC's availability takes the schedule, as `canBeDisplayed()` already takes `display_conditions`.
  - `check_time_gates()`, which already watches hours for places and ways, redraws the place when someone arrives or leaves.
  - Nothing is saved: it's the clock.
- **A way to wait:** when someone is away, "Wait until 18:00" lets the hours pass where the hero is (sleeping-speed time, with
  no sleep bonus). It's also useful for tides and departures.
- **Limits:**
  - Timeless regions (the Underdeep, the Unwound lands) keep no hours; the verifier refuses them there.
  - Every schedule opens at least 6 hours a day, so no line or quest is ever out of reach.
  - Quest givers at the start of a life (the elder, the guard) keep no hours.
  - Worker halls stay open.
- **Content:**
  - Opening hours for most traders: markets 6:00–20:00, taverns 10:00–2:00.
  - Hours for the guild receptionists and the library.
  - Night and dawn habits for a dozen NPCs.
  - Three new NPCs who only come out at certain hours, each with a few lines and small wares:
    - a lamplighter in the Town at dusk, who knows the streets' rumours;
    - a night fisher on the river, selling night catch;
    - a stargazer on the Mountain path on clear nights, who shares lore for the chronicle.
  - The help page explains the hours.

## 10. The chronicle (phase G3)

- **What:** the "Story" tab becomes the chronicle, a book of the world written as the hero learns it across lives. Its chapters:
  the Village and its valley, the Town, the wilds, the coast and the isles, the north, the fey and the mire, below, fire and sky,
  the loop, the hourglass.
- **Entries:** `src/data/chronicle.js`, each with a chapter, a title, a text key and `unlocked_by`: any of a memory, a lore
  discovery, a book read, a world event's outcome learned, a region visited, a creature mastered or a guardian beaten. Sources:
  - the lore already written: 38 lore discoveries, 17 book notes, 12 memory notes, the memories and the 32 world events'
    outcomes;
  - about 40 new linking entries, original texts that tell the story of the valley, of the first weaver, of the old founder, and
    of the loop up to the Unwinder.
- **Display:**
  - Chapters with "4 of 11" counts; new entries are marked until read, and unknown ones show as "???".
  - A notification: "A new page in the chronicle".
  - The achievements "Chronicler" (a chapter complete) and "The whole story" (all of it), with titles.
- **Save:** entries are derived from kept state (`regression_state.memories`, `charted`, `event_outcomes`, books, the bestiary).
  Only `chronicle_seen` (ids read) is saved. It is kept through a regression; older saves get none, so their known entries start
  as new.
- **Checks:** the verifier checks the unlock references and the texts.

## 11. Phases

| Phase | What | Notes |
|---|---|---|
| U1 | Viewport, 3, 2 and 1 columns, message drawer, save on hide | done; desktop pixel-identical |
| U2 | Phone layout: one panel, bottom tabs, status strip, full-screen windows | done; desktop unchanged |
| U3 | Touch tooltips, keep the screen on, installable app | |
| T1 | Reserve of time in the hourglass | chosen (section 3) |
| Q1 | Search and filters, item comparison | |
| Q2 | Equipment sets, sets tied to places | |
| Q3 | Go there, pinned objectives, keyboard shortcuts | |
| Q4 | Item encyclopedia in the Catalogue | |
| G1a | Masteries: engine, crafting and gathering | |
| G1b | Masteries: weapons, magic, habit skills; models | |
| G2 | NPC schedules, waiting, three NPCs of the hours | |
| G3 | The chronicle in the Story tab | fixes `showStory()` |

**The screen comes first:** each later phase adds UI (a search field, set buttons, the encyclopedia page, the chronicle), built
once for every layout.

**Each phase:**
- a headless test in the scratchpad;
- both suites;
- the verifier;
- `help.html` and the changelog;
- CLAUDE.md;
- a "Done" section here;
- one commit per phase.

## 12. Open questions

Decided: the reserve of time (question 1: (b)) and, on a phone, one panel at a time with bottom tabs (question 4).

1. **Masteries:**
   - Changed in the limbo for souls, or for free?
   - Chosen only at the highest level, or also a first one at half?
2. **Schedules:** traders and a few habits only (recommended), or most NPCs?

## Done (U1)

- **Kept the absolute positions.** Every box of the main screen has a fixed size, so a grid would only have redrawn the same
  rectangles. The wide layout's rules are untouched, which makes it pixel-identical by construction, and new rules at the end of
  `style.css` move the boxes at each width (the inner layouts stay as they are):
  - **From 1680 px** (the four columns and a scrollbar): as before.
  - **Below 1680 px:** three columns. The message log is a drawer (`position: fixed` on the right, above the boxes and below
    the tooltips), opened and closed with the "Messages" button of the bottom panel, which shows only then, or with Escape. A
    `MutationObserver` in `prepareGame()` counts the messages added while it's closed (`#message_drawer_unread`).
  - **Below 1260 px:** two columns; the journal and the skills go under the character and the location (top 770 px).
  - **Below 820 px:** one column of 410 px: the location and its actions (at the same place, so `--actions_div_top` is
    unchanged), then the hero and the inventory, the journal and the skills. The bottom panel keeps its buttons in a row that can
    be swiped (the hit counter, the repository and the donation links are in the row instead of fixed over it), and "Messages"
    shows only its icon. A phone 390 px wide shows the 410 px column slightly zoomed out, until U2 gives it its own layout.
- **The viewport tag** made the hero creation panel (a fixed 1110×660 px panel) unreachable on a phone: it can be scrolled now
  (`overflow: auto`, which changes nothing where it fits), and so can the options on a phone.
- **Saving on hide:** `save_on_hide()` (main.js) saves on `visibilitychange` to hidden and on `pagehide`, once the game has started,
  and not while a regression is under way. The game reloads the page on purpose after writing to localStorage (a regression, a
  change of the destination in the limbo, an import, loading the backup or the other release's save, a hard reset); a save on
  that reload would undo what was just written (the backup overwritten, the reset save back). Every such reload now goes through
  `reload_page()`, which sets `is_page_reloading` first, and the save on hide does nothing then. `autosave()` is the autosave's
  own save, used by both.
- **Checks:**
  - Before and after at 1920×1000 (village, trade, bestiary, options, a tooltip, combat), both pixels and the box of every
    element: the same, except the clock and the trader's random stock.
  - Screenshots at 1600, 1366 (with the drawer), 1024, 412, an iPad Pro 11 and an iPhone 13.
  - A headless test (`t_u1`): hiding the page saves, showing it doesn't, closing it saves, loading the backup and a hard reset
    survive their reload. The same test without `is_page_reloading` fails on both.
  - The headless tests that write a save straight into localStorage and reload (an older save, a stripped key) now stop later
    writes of that key before reloading, since the save on closing the page would otherwise overwrite it.
  - Both suites, and the affix and worker tests.

## Done (U2)

- **One panel at a time.** Below 820 px, the body's class names the panel (`phone_panel_place`, `_hero`, `_inventory`, `_journal`,
  `_skills`, `_messages`), set by `showPhonePanel()` (index.html) from the tab bar at the bottom (`#phone_tab_bar`). The boxes keep
  their inner layouts: `#global_content` becomes a flex column of 410 px (centered), the boxes of the shown panel follow each other
  at their own heights, and the others are hidden. The lists (the inventory, the journal, the skills) grow with the screen's height
  (`--phone_panel_height`). Each panel keeps its scroll; the tab of the shown panel takes it back to the top.
  - **Place:** the time and weather, the location, the combat (when there is one: the hero's side of the fight comes next, so the
    enemies, the hero's attack and "go back" fit one screen; the location's header shrinks to its name) and the actions.
  - **Hero:** the bars, the stats, the effects, equipment and tools (and the hero's side of a fight).
  - **Messages:** the message log, full height, with its filters.
- **The status strip** (`#phone_status_strip`): the place and the time, and health, stamina and mana as thin bars, copied from the
  game's own by `MutationObserver`s (`watchPhoneLayout()`, index.html), so nothing in main.js or display.js knows about it. The mana
  bar shows with the game's (after the awakening). A tap on the bars opens the Hero panel. The pinned objective (Q3) will go there.
- **The menu** (the button at the right of the strip) shows the bottom panel as a list: Save, Export, Import, the options, the
  changelog, the help and the links. A choice or a tap outside closes it, and so does Escape.
- **Lit tabs:** a panel that changes while hidden lights its tab with a dot. The messages say what they're about: `log_message()`
  (display.js) puts the message type in `data-message_type`, and the loot and crafting messages light the inventory, a level the
  hero, a skill the skills, an unlock or a finished activity the place. A new quest or a journal notification lights the journal,
  and a fight begun the place. The messages tab counts the new messages instead (the count of the drawer's button, U1).
- **Full-screen windows:** a trade or the storage fills the place's panel, the trader's stock above and the inventory below
  (`phone_trade_open`, `phone_storage_open`); so do crafting and a dialogue (`phone_crafting_open`, `phone_dialogue_open`). The classes
  follow the windows' own inline `display` and the dialogue's header, so the game's code is unchanged. The options fill the screen
  between the strip and the tabs (a tab closes them), and the limbo the whole screen.
- **Readable sizes:** the messages, the items, their values and menus are at 14 px. Item rows are at least 40 px high, with their
  name and buttons as table cells, so the inventory's filters, which set each row's `display`, still work. The item buttons
  (`[use]`, `[equip]`, `[salvage]`, `[read]`, `[socket]`, `[fuse]`, `[reforge]`, `[take off]`) carry a `data-label` and show as buttons
  without their brackets (`::before { content: attr(data-label) }`); the trade's amounts too. The place's choices are 40 px high.
- **The loading screen and the hero's creation** are one column on a phone: the title, then "Play" and the status; the name, the
  gender, height and age choices in rows, and the three race columns side by side.
- **The viewport:** the layout is 412 px wide. A phone narrower than that, held upright, gets `width=412` (slightly zoomed out, the
  iPhone 13 shows 413 px); a tablet held upright whose short side is 600 to 819 px gets `width=540`, so the column shows larger
  instead of thin in the middle. Both follow the orientation (a tablet on its side has two columns).
- **Checks:**
  - Desktop at 1920×1000, 1366×768 and 1024×768 (village, trade, bestiary, options, a tooltip, combat, the drawer), pixels and the
    box of every element: the same as after U1, except the clock, the trader's random stock and the fight's state.
  - Phone screenshots on an iPhone 13, at 412×860 and on an iPad Mini (portrait) of every panel, the menu, the options, a trade, a
    dialogue, a fight, the loading screen, the creation and the limbo.
  - A headless test (`t_u2`): the strip and the tabs, each panel showing only its boxes, no horizontal scroll, a fight lighting
    the place, the message count, the bars and the place copied, the menu, the options full screen and closed by a tab, a trade
    (its amounts on one line, no salvage button), the item buttons and rows, the filters, a dialogue, then the desktop layout with
    every box at its place after a resize, and back.
  - Both suites, the verifier.
