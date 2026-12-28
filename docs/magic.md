# Magic: plan

The help page answers "Is magic implemented?" with "no. It will come in future, after the town becomes accessible". The
town is open now, and the code already holds most of the pieces, unused. This plan adds magic to the game. It stays in
the game's spirit: no clicking in combat, skills that grow by doing, data-driven content, and a world that loops.

The magic must:

- work without input during combat;
- reuse what exists: stats, effects, skills, guilds, contracts, books, gems, crafting and memories;
- know about regression;
- be balanced through `config.js`.

The same rules as `docs/gameplay.md` apply to every phase:

- new saved state gets a default in `load()`;
- it is classified as kept or reset in `build_regressed_save()`;
- new text goes in `locales/english.js`;
- the verifier checks every new id;
- each phase has a headless test, then the whole suite is run;
- each visible change gets a changelog line, spoilers wrapped.

## What exists

**Stats** (`src/models/stat_haver.js`):
- `max_mana`, `mana`, `mana_regeneration_flat`, `mana_regeneration_percent` and `mana_efficiency` are marked "currently useless". All are 0, and `mana_efficiency` is 1.
- `magic` is 0 for the hero, and 0 in every enemy template (the comment says "only magic & defense can be 0").
- `update()` (`main.js`) already adds the mana regeneration each minute.
- Races multiply `magic` and `max_mana` (×0.7 to ×1.2), but a multiplier of 0 is still 0.
- The amethyst gem gives +1 `magic` in jewelry. That is the only source of magic.

**Display:**
- `index.html` has a mana bar (`#character_mana_div`) that always shows "0/0 mana". There is no update function: `update_displayed_mana()` is commented out in `person.js`.
- The stats panel shows `magic` (`#magic_slot`).

**Damage** (`Person.takeDamage()`):
- One rule: `max(damage − defense, 5% of damage)`.
- A TODO plans damage types: "physical", "elemental", "magic".

**Weapons:**
- The skills "Wands" ("Wand casting") and "Staffs" ("Staff casting") exist, and `weapon_type_to_skill` maps `wand` and `staff` to them. No item has those types.
- `Weapon` builds its type from a head and a handle. There are five combinations, and any other one throws.
- `weapon_types` (`combat_stances.js`) doesn't list wand or staff.

**Skills:**
- "Meditation" is trained by the "meditating" activity (Village, Nearby cave in front of the gate, Waterfall basin) and gives intuition.
- "Strength of mind" is described as resisting "unnatural influence".
- "Alchemy" has recipes and stations.

**Places and story:**
- The "Mages guild" location (Town square) is locked, nothing unlocks it, and its description is the nekomimi café's.
- The priestess's lines set up a fate reading:
  - after the memory ritual: "Someone more skilled would need to read it further";
  - "fate 2": "Is there anyone in the temple I could ask for a proper fate reading?" gets "No, not currently.".
- Lore:
  - wolf rats "feed on natural magical energy", which fills the lower levels of the cave;
  - silver is "peculiar for its ability to direct or disrupt magic";
  - the silver ingot "has potential for use in magic tools";
  - the Cracked hourglass that drives the regressions is the most magical thing in the game.

**Engines to reuse:**
- several guilds per hero (`GuildMemberComponent`), with ranks, exams (`ChallengeZone`s) and contract boards;
- books with `rewards`;
- active effects with `stats`, `bonus_skill_levels`, `tags` (`debuff`) and `group_tags`;
- memories, omens and `report_game_event`;
- gems in seven tiers that match the monster classes.

## Decisions (recommended)

1. **A spell takes the place of an attack.** When the hero would attack, the first ready spell of the loadout is cast
   instead. Attack speed is also casting speed. There is no second loop to balance.
   - Rejected: a separate casting loop. It doubles the actions per second and is hard to balance against stances.
2. **One new damage type, "magic".** It ignores defense, evasion and blocks, and is reduced by a new stat,
   `magic_resistance`, with the same rule as defense.
   - Enemies without their own value get `defense × config.enemy_magic_resistance_share` (0.3 to start).
   - So armour matters less against magic, but it still matters, and existing enemies need no hand tuning.
3. **Wands and staffs are focus weapons.** A focus (a new head made from a gem) on a short handle is a wand, on a long
   handle a staff.
   - Their attacks deal magic damage scaled by `magic` instead of `strength`, and cost no mana.
   - Wands cast cheaper (`mana_efficiency`); staffs cast stronger, but slower.
4. **The awakening belongs to the soul.** Once awakened, the hero stays awakened through regressions, like skills.
   Known spells are kept too. The Mages guild membership is reset, like the Adventurers'.
5. **Four schools**, each a skill under a "Spellcasting" parent (category "Magic"):
   - Elementalism (damage; the weather matters);
   - Mending (healing, cleansing);
   - Warding (protection, cold and heat);
   - Chronomancy (time; only for a hero who has regressed, see M4).
6. **Out-of-combat spells can be "kept up".** They are recast when their effect ends, if there is mana, so they stay
   idle-friendly.
7. **No enchanting for now.** Gems already add bonuses to equipment. It is listed under "Later".

## Design

### Mana and the magic stat

- **Before the awakening** the hero has 0 magic and 0 mana, as now, and the mana bar is hidden.
- **The awakening** sets the base stats to `config.awakened_magic` (6) and `config.awakened_max_mana` (30). Race
  multipliers then apply: a kitsunemimi gets more, an inumimi less.
- **Regeneration** is `mana_regeneration_percent` = `config.mana_regen_percent` (0.5% of the bar per minute), already
  applied in `update()`. It is multiplied:
  - while meditating, by `config.meditation_mana_multiplier` (×6);
  - while meditating in the cave's lower levels, by another ×2: the wolf rats' magical energy;
  - while sleeping, by ×3.
  "Meditation" milestones add flat regeneration once awakened.
- **Mana efficiency** divides spell costs, like stamina efficiency.
- **New skill "Mana control":** xp per point of mana spent; its milestones give `max_mana` and `mana_efficiency`.
- **Spell power** mirrors attack power:
  `spell_power = (magic / 10) × focus_power × school multiplier`, against
  `attack_power = (strength / 10) × weapon attack × weapon skill`.
  Without a focus in hand, `focus_power` is `config.unfocused_spell_power`, as `unarmed_power` is for fists.
- **A spell's damage** is `spell_power × spell.power` (× its weather modifier), then reduced by the target's
  `magic_resistance`: `max(damage − resistance, 5% of damage)`. Spells can crit; they can't be evaded or blocked.

### The awakening and the Mages guild

**Opening the guild.** Two ways open the "Mages guild" location:
- through the priestess: a new line after "fate", "Is there anyone outside the temple who could read it?", answered with
  the guild across the square;
- through the Adventurers' guild receptionist at rank E ("the mages' guild asked us to send them anyone who…"), for
  heroes who skipped the memory ritual.

The location gets its own description and noises (it currently has the café's).

**The magus** (an NPC) reads fate.
- The reading reveals that the hero's thread was cut and tied again by something that turns time back, and the magus
  recognises the cracked hourglass. This gives the memory "Fate reading": in a later life the magus recognises the hero
  and skips the test (with `locks_lines` on the normal line, like the other memories).
- **The test** is a location action with a duration: "Sit in the circle", a few hours, with Meditation 5.
- **The awakening** costs a fee and sets `magic_state.awakened`. It also:
  - unlocks the skills "Spellcasting", "Mana control" and the first schools;
  - teaches the first spells;
  - registers the hero in the guild (`guilds: ["Mages"]`).

**The guild** (`src/data/guilds.js`, `Mages`):
- **Ranks:** Novice, Apprentice, Journeyman, Adept, Magus, Archmagus.
- **Exams:** `ChallengeZone`s, as for the Adventurers. The opponents favour magic: an animated armour with a very high
  defense and little magic resistance, a warded duelist, and so on.
- **A contract board:**
  - kill magical creatures (wolf rats, the cave's depths);
  - gather (moonpetal);
  - craft (mana tonics, foci);
  - deliver (silver, gems).
- **A library:** a trader of grimoires (books whose `rewards` teach spells), with item groups gated by guild rank
  (`guild_ranks` conditions).
- **What ranks give:**
  - a spell slot at Apprentice and at Adept;
  - grimoires;
  - the guild's workshop (focus crafting, M3).
- **Regression:** the highest rank is kept in `regression_state.highest_guild_ranks`. A memory, "Mages' trials", gives a
  free registration and exams without guild xp up to that rank, as the Adventurers' "Guild exams" does.

### Spells

`src/data/spells.js`: `spells[id] = new Spell({...})`.

| Field | Meaning |
|---|---|
| `school` | The school skill that scales it and gains its xp |
| `kind` | `"combat"` (in the loadout) or `"utility"` (cast outside combat, can be kept up) |
| `mana_cost` | Divided by `mana_efficiency` |
| `cooldown` | Combat: in hero actions; utility: none (the effect's duration rules) |
| `cast_condition` | When the loadout may cast it: `always`, `health_below` (heals; `config.heal_cast_threshold`), `effect_inactive` (wards), `has_debuff` (cleansing) |
| `damage` | `{power, target_count}`; magic damage, weather modifiers |
| `heal` | `{power}`: health restored = spell_power × power |
| `effect` | An `effect_templates` id given to the hero (wards, warmth, light…), duration × the school's coefficient |
| `cleanse` | Removes the hero's active effects tagged `debuff` (poison, bleeding) |
| `enemy_effect` | (M4) A temporary modifier on the target in this fight (slow, weaken) |
| `required` | `{skill level, guild rank, memory, regression}` conditions to use it, besides knowing it |
| `xp` | School xp per cast (damage spells: the target's xp value, like weapon skills) |

**In combat.**
- The hero has `get_spell_slots()` slots: `config.spell_slots_base` (1), plus Spellcasting 10, guild Apprentice and
  guild Adept, up to 4.
- At each hero action, `Combat.doAttackLoop` takes the first spell of the loadout, in order, that is:
  - off cooldown;
  - affordable;
  - allowed by its `cast_condition`.
- That spell is cast instead of the weapon attack. Otherwise the hero attacks as now.
- The stance still applies (its stamina cost, its target count for weapon attacks); spells have their own target count.
- Each cast reports `report_game_event("cast", {spell, school})` (omens, contracts) and gives xp to the school, to
  Spellcasting through the parent skill, and to Mana control.

**Outside combat.**
- The "Spells" tab lists the known spells. Utility spells have [cast] and a "keep up" toggle.
- Spells kept up are recast in `update()` when their effect has ended and the mana allows it, never during combat.

**Learning.** `rewards.spells: [id]` (`process_rewards`) teaches a spell. Sources:
- the awakening;
- grimoires (books: finish reading to learn; rewards replayed on load);
- school milestones (`unlocks: {spells: [...]}`);
- guild ranks;
- memories and world events (see the table).

`known_spells` is kept by a regression.

### Schools and spells

The first numbers are a starting point; M5 tunes them.

| Spell | School | Kind | Mana | Cooldown | Effect | Source |
|---|---|---|---|---|---|---|
| Spark | Elementalism | combat | 6 | 2 | 1.6 power, 1 target | Awakening |
| Frost lance | Elementalism | combat | 10 | 3 | 2.2 power; ×1.25 at 0 °C or below | Elementalism 10 |
| Chain lightning | Elementalism | combat | 18 | 4 | 0.9 power, up to 3 targets; ×1.25 in rain | Grimoire (Journeyman) |
| Firestorm | Elementalism | combat | 35 | 6 | 0.8 power, all targets; ×0.75 in rain | Grimoire (Magus) |
| Starfall | Elementalism | combat | 60 | 10 | 6 power, 1 target | Memory "Falling star" + Elementalism 40 |
| Mend | Mending | combat / utility | 8 | 3 | Heal 3 power; in combat below 60% health | Awakening |
| Purge | Mending | combat | 12 | 5 | Cleanse (`debuff` effects) | Mending 10 |
| Renewal | Mending | utility | 20 | – | Health regeneration for 30 min | Grimoire (Apprentice) |
| Close wound | Mending | utility | all (100+) | 1/day | Closes one wound (`heal_wounds`) | Grimoire (Magus) + Mending 40 |
| Ward | Warding | combat | 10 | – | Effect: defense and magic resistance for 10 min; when inactive | Awakening |
| Warmth | Warding | utility | 5 | – | Effect: cold tolerance for 60 min | Awakening |
| Bulwark | Warding | combat | 16 | – | Effect: block chance +15% for 10 min | Warding 15 |
| Aegis | Warding | combat | 30 | – | Effect: defense ×1.3, magic resistance ×1.3 for 10 min | Grimoire (Adept) |
| Light | Elementalism | utility | 4 | – | Effect: +3 levels of Night vision for 60 min | Awakening |
| Clarity | Mending | utility | 10 | – | Effect: xp ×1.1 for Literacy and Meditation for 60 min | Grimoire (Novice) |
| Stillness | Chronomancy | combat | 14 | 5 | Enemy: attack speed ×0.8 for 5 of its attacks (× the duration multiplier) | Fate reading, after one regression |
| Echo | Chronomancy | combat | 20 | 6 | The hero: one more hit per weapon attack for 3 actions (× the duration multiplier) | Chronomancy 15 |
| Borrowed moment | Chronomancy | utility | 40 | – | Effect: attack speed ×1.15 for 15 min | Chronomancy 30 |
| Unravel | Chronomancy | combat | 45 | 8 | 4 power, ignores magic resistance | Memory "The first weaver" |

The weather modifiers read `is_raining()` and the temperature shown where the hero is (`weather.js`), like the
`weather` condition. Chronomancy needs `regression: {loops: {at_least: 1}}`: only a hero who has turned back time can
bend it. It is the late school, and ties into the Hollow of ages.

### Equipment and crafting (M3)

**Foci.** A focus is a new component (`component_type: "focus"`), made from a gem: "Cracked ruby focus" … "Aeonic
amethyst focus".
- **Making them:** they are generated in code like the gems (6 types × 7 tiers), so their tier is the gem's tier, which
  is the monster class.
- **Recipe:** a gem plus a setting at the guild's workshop: silver up to class C, gold for B, meteoric iron for A,
  aeonite for S. This also gives the many dropped gems a use.
- **Affinity:** the gem type gives the focus a school: ruby Elementalism, emerald Mending, diamond Warding, amethyst
  Chronomancy; sapphire and topaz give mana efficiency and regeneration.

**Wands and staffs.**
- **Assembly:** a focus on a short handle is a wand; on a long handle, a staff. The new combinations go in `Weapon`, and
  `weapon_types` gets `wand` and `staff`.
- **Attack value:** `config.focus_attack_share` (0.6 to start) of a blade of the same tier, since magic damage mostly
  ignores armour.
- **Differences:** a wand gives `mana_efficiency`, a staff a spell power multiplier and a slower attack speed.
- **Naming:** "Cracked ruby wand", "Aeonic amethyst staff".

**Consumables and jewelry:**
- Alchemy makes mana tonics: moonpetal (full moon), and later everbloom for the strongest. They give an effect with
  `mana_regeneration_flat` for a few minutes, which the existing regeneration code already applies.
- Silver rings and pendants give `magic_resistance`.

**A magic stance,** "Channeling" (`required_weapons: ["wand", "staff"]`): spells cost less, weapon attacks are slower.
It is unlocked by Spellcasting 10.

**Soul attributes** (`soul_attributes`), shown once awakened: "Soul magic" (+1 magic per level) and "Soul reservoir"
(+5 max mana per level).

### Enemies (M4)

- **Explicit `magic_resistance`** (instead of the default share) for magical creatures:
  - wolf rats: a little, they live on magic;
  - starmetal scarab: high, as meteoric metal disrupts magic, so mages need a plan B there;
  - aeon weaver and the first weaver;
  - nightmane.
- **Casters:** a few enemies whose attacks deal magic damage (`attack_damage_type: "magic"`), against the hero's magic
  resistance instead of defense. That gives Warding a reason to exist: new cave-depths creatures, some guild exam
  opponents, the aeon weaver.
- **Soul pressure** also multiplies `magic_resistance`; the verifier's list of pressured stats gets it.
- **Combat modifiers on enemies**, for `enemy_effect`: `Combat` keeps per fighter `{stat multipliers, remaining
  actions}`, applied when that fighter attacks. This is the first enemy debuff in the game.
- **Bestiary:** shows the magic resistance, and the default share when the template has none.

### Regression

| State | On a regression |
|---|---|
| `magic_state.awakened` | Kept (the soul) |
| `magic_state.known_spells` | Kept, like recipes and stances |
| Loadout, keep-up toggles | Kept, like options |
| Current mana | Full on waking up |
| Mages guild membership, rank, guild xp | Reset; highest rank in `highest_guild_ranks`, memory "Mages' trials" |
| Fate reading | Memory "Fate reading" |

Other links to regression:
- **Resonance:** the "Magic" skill category can be a life's calling, with no change needed.
- **Omens:** a new one, "Cast N spells" (event `cast`).
- **Contracts:** a `kill` contract can ask for kills by spells (`report_game_event("kill", {by_spell})`).

### UI

- **Character panel:**
  - the mana bar is shown once awakened (`update_displayed_mana()`, called where stamina's is);
  - `magic_resistance` joins the stats panel.
- **Combat:** a row of spell slots next to the stance selector. A click on a slot opens a list of the known combat
  spells; the order is the priority.
- **Journal:** a "Spells" tab, by school, with each spell's cost, cooldown, effect, the conditions still missing,
  [cast], and "keep up".
- **Bestiary:** magic resistance; enemies that cast are marked.
- **Help page:** a "Magic" section replaces "Is magic implemented?".

### Saves

- `magic` (new key): `{awakened, known_spells, loadout, keep_up}`; older saves have none, which means not awakened.
- `character.mana_to_full`, beside `stamina_to_full`; older saves have none, which means a full bar.
- The base magic and mana of an awakened hero are applied on load from `magic_state.awakened`, not saved as stats.

### Verifier

The verifier checks:
- **Spells:** id, school (a skill of category "Magic"), kind, costs and cooldowns (> 0), powers, effect ids, `required`
  conditions;
- every `rewards.spells` and `unlocks.spells`;
- the spell slot config;
- focus components (gem, tier), wand and staff combinations;
- `magic_resistance` values (≥ 0) and `attack_damage_type`;
- grimoires (books whose rewards teach a spell that exists);
- the Mages guild ranks and exams, with the same checks as the Adventurers'.

### Balance (M5)

The goals, for a hero who puts the same time into magic as another puts into a weapon:
- **Sustained damage:** 0.9 to 1.1 × that of a weapon user against enemies of average defense at the frontier class;
  1.5 to 3 × against heavily armoured ones (colossus, crabs); 0.3 to 0.6 × against magic-resistant ones (scarab).
- **Mana:** a full bar is 8 to 12 spells. In combat, regeneration pays for about one spell per 4 to 6 actions in the
  middle game. Mixing weapon attacks or focus attacks with spells is the normal play; a pure caster leans on wand or
  staff attacks between spells.
- **Healing and wards** keep a hero alive about as well as consumables of the same tier. They don't replace them, since
  they cost the action and the mana.

**Method:** a script in the test harness, like the guardian check of phase F, computes kill times per class for reference
builds (weapon, wand, staff, hybrid) with the real enemy stats. The tunables in `config.js` are adjusted until the goals
hold. The soul model (`balance_model.js`) doesn't simulate combat; magic changes no soul value, so it only needs a re-run.

## Phases

Each phase is one pull request with its tests, docs and changelog.

| Phase | Content | Why this order |
|---|---|---|
| M1 (done) | The engine: awakening state, mana (regeneration, bar, save), the magic damage type and `magic_resistance` (default share), `Spell` and `spells.js`, casting in combat (a spell instead of an attack) and outside (keep up), loadout and "Spells" tab, `rewards.spells`, skills (Spellcasting, four schools, Mana control), verifier, regression. Content: the Mages guild opened by the priestess, the magus, the test and the awakening, the six first spells (Spark, Mend, Ward, Warmth, Light, and Clarity from the guild). Help page. | Everything else builds on it; playable from the first PR |
| M2 (done) | The Mages guild: ranks, exams, contract board, library of grimoires, the Adventurers' route, "Fate reading" and "Mages' trials" memories, the other Elementalism, Mending and Warding spells, the `cast` omen. | Content on the M1 engine, like phase B of the gameplay plan |
| M3 (done) | Equipment: focus components from gems, wands and staffs (Weapon combinations, names, stats), the guild's workshop, mana tonics (Alchemy), silver jewelry with magic resistance, the "Channeling" stance, the "Soul magic" and "Soul reservoir" attributes. | Gear multiplies the numbers: after the spells exist |
| M4 (done) | The world: magic resistance on magical creatures, enemy casters, combat modifiers on enemies, weather modifiers, Chronomancy (Stillness, Echo, Borrowed moment, Unravel) gated by regression and the Hollow of ages, the bestiary. | Needs the engine and the gear to be tested against |
| M5 (done) | Balance: the combat script with reference builds, tuning of `config.js`, the soul model re-run, docs. | Last, with everything in place |
| M6 (done) | Enchanting: weapon brands (Flame, Frost and Storm brand), a hit of the element's magic damage on each blow for mana; the "spellblade" build of the combat model. | The sword user's side of magic, now that B7's weaknesses give the elements a use |
| M7 (done) | Magic at work: effects that speed up gathering, heat a forge (a crafting station one tier higher) and grow a garden; Light in the dark, and four new utility spells. | Utility spells beyond Warmth and Light, once combat is settled |
| M8 (done in W11, the Underdeep, `docs/world.md`) | The magic dungeon: the second gate of the Mysterious depths, opened by magic, and three zones below it where Strength of mind holds off the eldritch; a mind ward, a guardian and its rewards. | Content, last: it uses the brands, the work spells and every school |

## Done (M1)

- **State** (`src/magic.js`): `magic_state = {awakened, known_spells, loadout, keep_up}`, saved as `magic`, with the mana as
  `character.mana_to_full` beside `stamina_to_full`. Older saves have neither: not awakened, a full (empty) bar. A regression keeps
  `magic` (`kept_save_keys`) and writes `mana_to_full = 0`, so the hero wakes up with a full bar. Cooldowns (`spell_cooldowns`) aren't
  saved: they are emptied when a fight starts (`set_new_combat`).
- **Stats.** An awakened hero gets the stat source `magic` (`Hero.addMagicBonus()`, on every stat update): `config.awakened_magic`
  magic, `config.awakened_max_mana` mana, `config.mana_regen_percent` of the bar per minute, and `config.meditation_mana_regen_per_level`
  flat per Meditation level. Races multiply them as before. `update()` regenerates mana × `get_mana_regen_multiplier()`: ×6 while
  meditating, ×2 more in `config.mana_rich_locations` (the Nearby cave, as a whole), ×3 while sleeping. The mana bar is hidden
  (`visibility`, it keeps its place) until the awakening; its tooltip has the breakdown and the regeneration.
- **Magic damage.** `takeDamage({damage_type: "magic", ignore_resistance})` (Person and Enemy) uses `magic_resistance` instead of
  defense, same rule. Enemies without their own value get `round(defense × config.enemy_magic_resistance_share)` (0.3) in their
  constructor; `get_next_enemies()` recomputes it after the stat variation and the soul pressure, unless the template has its own
  (`has_own_magic_resistance`). The hero's is a new stat (base 0), in its own row of the stats panel (the rows are 3 px lower so
  that eight fit where seven were).
- **Spells** (`src/data/spells.js`): `Spell {id, name, description, school, combat, utility, mana_cost, cooldown, cast_condition,
  damage, heal, effect, xp}`. `kind` became two booleans, because Mend and Ward are both. The six first spells are in the table above;
  Ward is also a utility spell, and Light is an Elementalism spell. Their effects are in `active_effects.js` ("Ward", "Warmth", "Magic
  light", "Clarity", tagged `buff` and `spell`). Not yet: `required`, `cleanse`, `enemy_effect`, weather modifiers, `unlocks.spells`.
- **Casting.** In `Combat.doAttackLoop`, the hero (not in special combats) casts `pick_combat_spell()` instead of attacking:
  `doSpellAction()` hits the last opponents still standing (`target_count`) through `doCombatAction({spell})`: one hit, never evaded or
  blocked, can crit, no weapon xp, the log says "by <spell>". Then `resolve_spell_cast()` (main.js) takes the mana, heals, gives the
  effect (duration × the school coefficient^(1/3), ×2 at max), the school xp (`spell.xp` + the targets' xp value), Mana control xp
  (`config.mana_control_xp_per_mana` per mana) and reports `cast`. Cooldowns go down after each hero action, attack or spell.
  `cast_spell(id)` casts a utility spell (not in the limbo, not while sleeping); `keep_up_spells()` recasts the ones kept up from
  `update()`, outside combat zones and sleep.
- **Spell power** = `magic / 10 × get_focus_power() × the school coefficient` (×8 at max, like weapon skills).
  **Deviation:** `awakened_magic` is 10, not 6, and `config.unfocused_spell_power` is 15, not 1: with 1, Spark did 1.6 damage. With 15,
  Spark (power 1.6) deals 24 before resistance, every other action, which with an attack in between is about what a starting hero
  does with an iron weapon. M3's foci replace the unfocused value; M5 tunes both.
- **Slots.** `get_spell_slots()`: `config.spell_slots_base` (1), +1 at Spellcasting `config.spell_slots_spellcasting_level` (10), +1 at
  each of the Mages' guild's `spell_slot_ranks` (Apprentice and Adept, reachable with M2's exams), up to `config.spell_slots_max` (4).
  A new combat spell goes into a free slot; putting a spell in another slot swaps the two.
- **Skills** (`data/skills.js`): "Spellcasting" (category "Magic", parent; Spellweaving from 15), its children Elementalism, Mending,
  Warding and Chronomancy (no spell yet), and "Mana control" (milestones: max mana flat and ×, mana efficiency). They are unlocked from
  the start and hidden until they have xp, rather than unlocked by the awakening.
- **UI deviation:** the spells are in the existing "Magic" tab next to the stances (it was empty), not in a journal tab, and the slots
  are selects at the top of that tab rather than a row next to the stance selector. Before the awakening, the tab says the hero
  feels no mana.
- **Content.** The priestess's "fate" now also unlocks "fate 3" (saves past "fate" get it from `catch_up_finished_textlines()`), which
  opens the "Mages guild" (new description and noises) with the magus. "hello" leads to "fate" (the reading: the cut thread, the
  hourglass) and "magic"; both open the location action "sit in the circle" (3 h, Meditation `config.awakening_meditation_level` (5),
  otherwise a conditional loss). Passing it unlocks "awaken" (`config.awakening_fee`, 5 silver): `rewards.awaken`, the five spells and
  `guilds: ["Mages"]`. Then "spells" (how to train) and "grimoire" (`config.novice_grimoire_price`, the "Novice's grimoire", a book
  whose `rewards.spells` teach Clarity). **Deviation:** no "Fate reading" memory: a hero awakened in an earlier life gets the magus's
  "recognise" line instead (condition `magic: {awakened: true}`), which joins the guild for free and locks the circle. The
  Adventurers' route and the memories come with M2.
- **The Mages guild** has no exams yet: `has_exams: false` (`get_guild_exam_rank()` returns nothing for it, and the journal's guild tab
  shows no progress toward an exam). The Adventurers' guild has `has_exams: true`.
- **New rewards:** `awaken: true`, `spells: [id]`. **New condition:** `magic: {awakened: Boolean, knows_spells: [id]}`
  (`context.magic`). The verifier checks both, every spell (school of category Magic and not a parent, kind, costs, cooldown, cast
  condition and what it needs, powers, effects, translations), the grimoires, the magic config, the guilds' `spell_slot_ranks`, and
  every enemy's magic resistance.
- **Fixed on the way:** a money condition written `money: 5000` (the gate guard's fee, the priestess's ritual and her book of saints)
  was read as `money.number`, undefined, so it never hid the line. `get_money_condition()` (conditions.js) reads both forms.
- Test: `t_magicA` in the harness (59 checks: the whole path from the priestess, the circle with and without Meditation, the fee,
  the grimoire, casting outside and in combat, Mend and Ward conditions, keep up, enemies' resistance, save and load, regression,
  the recognise line, the catch-up of "fate 3", a save without magic).

## Done (M2)

- **Spell engine.** `Spell` got `drains_mana`, `recast_minutes`, `required` + `required_text`, `heals_wounds` and `cleanse`, and
  `damage` got `all_targets` and `modifiers`. `magic.js` checks conditions through `set_magic_context_provider()` (main.js gives it
  `get_context()`; conditions.js imports nothing, so magic.js can't call `get_context()` itself).
  - `required`: one condition object (conditions.js) besides knowing the spell. `get_cast_obstacle()` returns `"requirements"` first; the
    loadout skips such a spell, and the "Magic" tab greys it out with its `required_text`. Starfall needs the memory "Falling star",
    Close wound Mending 40.
  - **Deviation:** the weather modifiers came with M2, not M4: `damage.modifiers: [{conditions, multiplier, text}]` reuse the `weather`
    condition, so they read the same rain and temperature as everything else. `get_spell_damage()` = spell power × power × the
    modifiers met (`get_active_spell_modifiers()`); the tab lists them and marks the ones met "(now)".
  - Several targets: `target_count` takes the last opponents still standing, as before; `all_targets` takes all of them (Firestorm).
    The school xp is the targets' average xp value, as for weapon attacks.
  - `cleanse` removes the hero's active effects tagged `debuff`, with the cast condition `has_debuff`. Purge is also a utility spell
    (out of combat, a poison lasts); outside combat, a cleanse-only spell isn't cast when there's nothing to remove.
  - `heals_wounds` closes wounds (`heal_wounds()`, regression.js); such a spell isn't cast without a wound. `drains_mana` takes all the
    mana, `mana_cost` being the least it needs (`get_spell_mana_spent()`). `recast_minutes` (utility spells only) is a wait in game
    minutes: `magic_state.recasts`, saved in `magic` (so kept by a regression, as the rest of `magic`), ticked by `update()`. The tab is
    redrawn when the wait starts or ends, and its countdown is updated every minute (`update_displayed_spell_recasts()`).
  - School milestones teach spells: `unlocks: {spells: [...]}` (models/skill.js), replayed on load like the other milestone unlocks.
  - `kill_target({by_spell})`: the combat passes the spell that killed, and the `kill` event carries it. A kill contract with
    `target.by_spell` only counts those ("with spells" in its description).
- **The nine spells** of the table, with these deviations: Bulwark is block chance +0.15 and block strength ×1.25, so it only helps
  with a shield (`Person` now adds flat bonuses to `block_chance`, which it computed apart from the other stats, and `stat_names` got
  its name: the effect's tooltip threw without it); Aegis is in a group of its own (`aegis`), so it adds to Ward; Renewal is +1% health
  per minute. Effects "Renewal", "Bulwark" and "Aegis" are tagged `buff` and `spell`. Sources: milestones (Frost lance at Elementalism
  10, Starfall at 40, Purge at Mending 10, Bulwark at Warding 15) and five grimoires in the library (books whose `rewards.spells` teach
  them, ×1.1 xp to their school while read): renewal (Apprentice), storms (Journeyman), the aegis (Adept), fire and mending flesh
  (Magus).
- **The Mages' guild** (`has_exams: true`, `xp_scaling` 4 as the Adventurers', `contract_slot_ranks: [3]`, `spell_slot_ranks: [1, 3]`):
  - **Exams:** "Mages' exam (Apprentice)" … "(Archmagus)", `ChallengeZone`s off the Mages guild, opened by the magus's "exam <rank>"
    lines while the hero can take them (condition `guild_exam`). **Deviation:** the opponents are constructs made for spells rather than
    examiners: an animated armour (defense 150, magic resistance 2), a warded duelist (evasive), three conjured wisps (evasive), a tower
    golem and a bound construct (plated, with real magic resistance). They aren't in the bestiary. Magus and Archmagus give
    achievements with titles ("Rank Magus": Spellcasting xp ×1.05; "Rank Archmagus": all skills ×1.03).
  - **`exam_memory`** per guild (`data/guilds.js`): the memory its exams give and that `get_guild_exam_rank()` reads; "Guild exams" for
    the Adventurers, "Mages' trials" for the mages. **Deviation:** no free registration with it: the awakening is the registration, and
    a hero awakened in an earlier life is already recognised for free (M1).
  - **Contract board** "Mages' guild" (weekly, three offers, one more per rank, Town reputation): three templates per rank, a kill by
    spell, a gathering and a delivery (wolf rats, moonpetal, amethysts, silver ingots, dragonflies, almiraj, basilisks, aeon weavers…).
    No craft contract until M3 has something to craft.
  - **Library:** the NPC "mages' librarian" (a trader, members only), whose stock grows with the rank (`guild_ranks` item conditions).
    **Deviation:** an NPC rather than a part of the magus. The location got `market_region: "Town"` for its prices.
- **The Adventurers' route:** the receptionist's "mages" line (rank E) opens the Mages guild, once.
- **Memories.** "Fate reading", given by the magus's "fate" (which locks the shortcut in the same life): in a later life, an unawakened
  hero gets the magus's "remember" line, which skips the circle and goes straight to "awaken" (the fee is still asked). **Deviation:**
  it also gives the Town square action "find the grey tower" (10 min), so that the hero doesn't need the priestess or the guild to find
  the tower again.
- The magus's **"guild"** line (ranks, exams, board, library), unlocked by the awakening and by "recognise"; saves past either get it
  from `catch_up_finished_textlines()`.
- **The "Arcana" omen:** 250 casts (event `cast`, utility spells and those kept up included), only drawn for an awakened hero
  (`context.awakened` in the omen context).
- **Verifier:** milestone spells, `by_spell`, the new spell fields (modifiers with a translated text, `required` with its text,
  booleans and integers, recasts and wound healing only on utility spells, cleanse and `has_debuff` together), `exam_memory`, and now
  the stats of every active effect (a real stat, with a name in `stat_names`).
- Test: `t_magicB` in the harness (63 checks: the receptionist's route, Fate reading, milestones, Starfall's requirement, weather
  modifiers, one, three and all targets, kills by spell for contracts, Purge, Close wound and its saved wait, the three effects, the
  Apprentice exam fought with Spark, the library and the board by rank, the Arcana omen, the catch-up of the "guild" line, and a later
  life that finds the tower and the magus again from the memories).
- **Found on the way, not fixed:** the cap on single skill xp gains (`config.skill_xp_gains_cap`) is never applied:
  `levelable_component.js` compares `typeof skillXP.xp_to_next_lvl === Number` (the constructor, not the string `"number"`). Fixing it
  changes how fast every skill grows, so it's left for a decision of its own.

## Done (M3)

- **Foci** (`add_foci()` in items.js, after `add_gems()`): 42 `WeaponComponent`s of `component_type: "focus"`, "Cracked ruby focus" …
  "Aeonic amethyst focus" (`get_focus_id(gem_id)`, gems.js), tag `focus`. The component tier is the gem's tier + 1, so the monster
  class. `focus_power` comes from `config.focus_power_by_tier` (18, 22, 27, 34, 42, 56, 72); `attack_value` is
  `config.focus_attack_share` (0.6) × the average long blade of that tier; the value is 1.3 × (the gem + its setting).
  - **Affinities** (`focus_affinities`, gems.js): ruby Elementalism, emerald Mending, diamond Warding, amethyst Chronomancy
    (`focus_school`: spells of that school get ×(1 + `config.focus_affinity_bonus`), 0.2); sapphire gives `mana_efficiency` (×1.06 at
    the first tier, +0.02 per tier), topaz `mana_regeneration_flat` (0.05 × `gem_tier_multiplier`^tier), as `component_stats`.
  - **Recipe:** `crafting_recipes.components["Focus"]` (Crafting), one row per gem, built from `gem_list`. **New mechanism:** a component
    row takes `extra_materials: [{material_id, count}]`, here the setting (`focus_settings`: a silver ingot for classes F and E, two for D
    and C, two gold ingots for B, one meteoric iron ingot for A, one aeonite ingot for S). `use_recipe()` checks
    them, caps the amount by them and takes them; the material choice greys a row out without them and its tooltip lists them.
  - **The guild's workshop.** **New mechanism:** a recipe takes `station_locations` (`Recipe.isAvailableAt(location_id)`): elsewhere,
    `use_recipe()` refuses it and the crafting window hides it (`update_recipe_station_visibility()`). The focus recipe and the
    wand and staff recipes are only made at the "Mages' workshop", a location off the Mages guild (1 min), opened by the Apprentice exam.
    Its crafting and alchemy tiers follow the hero's Mages rank (`get_mages_workshop_tier()`: `config.mages_workshop_base_tier` (2) +
    the rank, up to 7), through getters on the station's tiers. **Deviation:** the plan only said "at the guild's workshop"; the wand
    and staff recipes are bound to it too, so a focus is never assembled at a station that can't make it.
- **Wands and staffs.** `Weapon` recognises a focus head: on a short handle, `weapon_type: "wand"`; on a long one, `"staff"` (tag
  `focus weapon`, names "Polished ruby wand", "Aeonic amethyst staff"). `crafting_recipes.equipment["Wand"]` and `["Staff"]`.
  - `getFocusPower(quality)`: the focus power × quality / 100 × the rarity multiplier, ×`config.staff_spell_power_multiplier` (1.25)
    for a staff. `get_focus_power()` (magic.js) reads the weapon in hand (`get_held_focus_weapon()`), otherwise
    `config.unfocused_spell_power` (15); `get_focus_affinity_multiplier(school)` reads its school. Spell power = `magic / 10 ×
    get_focus_power() × the school coefficient × the affinity`.
  - `Weapon.calculateStats()` adds `config.weapon_type_stats[weapon_type]`: a wand ×1.15 `mana_efficiency`, a staff ×0.85 attack speed.
  - **Magic blows:** the hero's attacks with a wand or staff deal `damage_type: "magic"` (combat.js), against magic resistance. The
    Wands and Staffs skills already existed (`weapon_type_to_skill`); their descriptions say so now.
  - Tooltips show the focus power (its range in the crafting window) and the affinity, for foci and for the weapons.
- **Mana tonics** (Alchemy, locked): "Moonpetal tonic" (2 moonpetals and a glass phial, level 16–26, the Apprentice exam) gives "Mana
  flow" (+0.6 mana per minute, 60 min); "Everbloom tonic" (an everbloom, a moonpetal and a glass bottle, 40–50, the Adept exam) gives
  "Mana surge" (+2, 90 min). Both have `group_tags.mana_tonic` (1 and 2), so the surge replaces the flow. They're brewed at the
  workshop's alchemy station or any other of the right tier.
- **Silver.** **Fixed on the way:** the "Silver ingot" smelting recipe was commented out upstream, so M2's "mages silver" contract
  (deliver silver ingots) could never be fulfilled. It is back (locked, level 7–17), unlocked by holding 10 silver ore (item count reward
  "silver ore hoard", which also unlocks the ring recipes), and the library sells silver ingots from the Apprentice rank. The Ring and
  Amulet recipes got silver rows: "Silver ring" (2 ingots, +4 `magic_resistance`) and "Silver pendant" (3 ingots, +6).
- **The "Channeling" stance** (`combat_stances.js`, skill "Channeling" under Stance mastery): `required_weapons: ["wand", "staff"]`,
  ×1.25 mana efficiency, ×0.8 attack speed. Spellcasting's milestone 10 unlocks it (`unlocks: {stances}`).
- **Soul attributes:** "Soul magic" (+1 magic per level, 300 souls) and "Soul reservoir" (+5 max mana per level). **New field:**
  `SoulUpgrade.requires_awakening`: the limbo only lists them for an awakened hero, `buy_soul_upgrade()` refuses them otherwise, and the
  balance model leaves them out (it doesn't simulate magic).
- **Older saves:** `catch_up_mages_exam_unlocks()` (startup) replays the location and recipe unlocks of the Mages exams up to the hero's
  rank, so a hero who passed them before M3 gets the workshop and the tonics.
- **Verifier:** the focus config (`focus_power_by_tier` as long as the tiers, the shares and multipliers), `weapon_type_stats` (real
  weapon types, real stats), a weapon skill for every weapon type, each gem's focus (id, tier, power, attack, school, stats), a wand
  and a staff built from every focus, `station_locations` (a location with a station of that category), `extra_materials` (real items,
  no quality, a whole count) and no item that lowers magic resistance.
- Test: `t_magicC` in the harness (40 checks: the foci and their numbers, wands and staffs, the workshop and its tier by rank, the focus
  recipe refused and hidden elsewhere, the setting taken and required, focus power and affinity in spell power, mana efficiency, magic
  blows, Channeling and its fallback without a wand, a staff, both tonics, silver ingots, ring and pendant, save and load, the catch-up,
  the soul attributes hidden and refused before the awakening). `t_magic_verifier` has eleven more injected errors.

## Done (M4)

- **The hero's magic resistance takes a share of the defense.** **Deviation:** the plan didn't say how the hero would stand up to enemy
  casters. Before M4 no enemy dealt magic damage, so the hero's magic resistance came only from Ward, Aegis and silver jewelry, and a
  caster would have gone straight through any armour. `Person` now adds `config.armor_magic_resistance_share` (0.3) of the defense to the
  flat magic resistance, before the multipliers (`levelable.stats.armor_magic_resistance` keeps that part): the mirror of the enemies'
  default share (`config.enemy_magic_resistance_share`, also 0.3). The stat tooltip lists it ("Armour (30% of the defense)"). Nothing
  that existed changes, since only the new casters deal magic damage to the hero.
- **Enemy casters.** `Enemy` takes `attack_damage_type` (`"physical"` by default, or `"magic"`; `attack_damage_types` in enemies.js).
  The blows of a caster deal magic damage (combat.js, `is_magic_blow`), against the hero's magic resistance. They can still be evaded and
  blocked, like the hero's wand and staff blows: only the damage type changes. Casters and their numbers (starting points for M5):
  - "Mana-gorged wolf rat" (new, rank 1, F): health 24, attack 4, magic resistance 6; one rat in four of the Cave depths
    (`enemies_list` with duplicates as weights), and in the "guild rats" and "mages rats" contracts;
  - the aeon weaver (attack 1000 → 600);
  - the Mages' exam opponents "Conjured wisp" (110 → 66) and "Bound construct" (950 → 570).
  A converted enemy keeps about 0.6 of its attack, as the hero's magic resistance (0.3 of the defense, plus wards) is much lower than
  the defense.
- **Explicit magic resistance** for magical creatures (otherwise the share of the defense): starving wolf rat 1, wolf rat 3, elite wolf
  rat 8, elite wolf rat guardian 20, wall rat 40; starmetal scarab 1300 (more than its defense: meteoric metal disrupts magic, so mages
  need a weapon there); nightmane 450; aeon weaver 500; the first weaver 800 and 700 unbound (its blows stay physical: the last fight,
  balanced in phase F of `docs/gameplay.md`). The bestiary shows the magic resistance, and "(its magic resistance is 30% of its defense)"
  for an enemy without its own.
- **Soul pressure** multiplies `magic_resistance` too (`config.soul_pressure_multipliers.magic_resistance`, 1.2, like defense); an
  enemy without its own gets its share of the pressured defense, as before. The verifier accepts the stat.
- **Combat modifiers** (models/combat.js): `Combat.fighter_modifiers` maps a fighter to `[{id, stats, remaining, text}]`.
  `addFighterModifier(fighter, {id, stats, actions, text})` adds one (the same id replaces the older one), `useFighterModifiers(fighter)`
  combines them for the fighter's next action and uses up one action of each. `setAttackLoop()` calls it when it prepares the next
  action: `attack_speed` divides the cooldown, `attack_power` multiplies the attack power, `attack_count` adds hits to a weapon attack
  (`extra_hits`, passed to `doCombatAction()`). A spell takes:
  - `enemy_effect: {stats, actions, target_count | all_targets, text}`: a modifier on the last opponents still standing, or all of them;
  - `caster_effect: {stats, actions, text}`: a modifier on the hero.
  The actions are multiplied by the school's duration multiplier (`get_spell_combat_effect_actions()`, magic.js), like effects. The target
  shows the text in a popup, and the cast is logged. A spell cast while Echo is up uses up one of its actions without the extra hit.
- **Chronomancy:** four spells, all with `required: {regression: {loops: {at_least: 1}}}` ("Only a soul that has turned back time can
  bend it").
  - Stillness (14 mana, cooldown 5, `enemy_effect`: attack speed ×0.8 for 5 attacks): the magus's "time" line, shown to an awakened hero
    in a later life whose fate the magus read (memory "Fate reading"). **New condition:** `magic: {lacks_spells: [ids]}` hides the line
    once the spell is known (known spells are kept by a regression).
  - Echo (20 mana, cooldown 6, `caster_effect`: +1 hit per weapon attack for 3 actions): Chronomancy 15.
  - Borrowed moment (utility, 40 mana, effect "Borrowed moment": attack speed ×1.15 for 15 minutes): Chronomancy 30.
  - Unravel (45 mana, cooldown 8, 4 power, one target, `damage.ignores_resistance`: `takeDamage({ignore_resistance})` counts no magic
    resistance): also needs the memory "The first weaver" (the S guardian), and the magus's "weaver" line teaches it.
  The Chronomancy skill's description adds the duration multiplier. The Magic tab describes the new parts ("attack speed ×0.8 on the
  last enemy standing, for 7 of its attacks", "+1 hit per attack for your next 4 actions", "(ignores magic resistance)").
- **Weather modifiers** were done in M2 (`damage.modifiers`).
- **Verifier:** `attack_damage_type` of every enemy; a spell's `enemy_effect` and `caster_effect` (only on combat spells, a whole number
  of actions above 0, a translated text, `attack_speed` and `attack_power` multipliers or an `attack_count` flat, targets only on an
  `enemy_effect`); `damage.ignores_resistance` true or false; a spell that only has a combat modifier does something;
  `config.armor_magic_resistance_share` from 0 to 1; `magic_resistance` among the pressured stats; `magic.lacks_spells` like
  `knows_spells`.
- The soul model doesn't change: `balance_report()` still gives about 3240 h for an S-class soul with the new F monster.
- Test: `t_magicD` in the harness (40 checks: the data, the armour share with Ward and Aegis and its tooltip line, magic and physical blows
  in combat, the damage against magic resistance and defense, soul pressure on magic resistance, the magus's two lines and their
  conditions, the milestones, the modifier engine, `setAttackLoop()` with Stillness and Echo, the extra hits, Stillness, Echo and Unravel
  cast in a fight, Borrowed moment, the Magic tab, the bestiary, save and load). `t_magic_verifier` has ten more injected errors.

## Done (M5)

- **The combat balance model** (`src/combat_balance.js`, pure: it runs in the page and in node). **Deviation:** the plan put the script
  in the test harness; it is in the game instead, like `balance_model.js`, so that it reads the live content.
  `get_combat_balance_data()` (main.js) gathers the farmable enemies of the combat zones (guardians marked), the average sword (long
  blade + short handle), wand (focus + short handle) and staff (focus + long handle) of each tier at 100% quality, the skills' stat
  milestones and coefficients, the base stats, the awakening, the spells and the healing consumables. `magic_balance_report(assumptions)`
  in the dev console prints the report and returns the result. The model:
  - finds the **frontier** of each class: the share of their max level at which every skill a hero trains stands when a sword of the
    class's tier kills the median enemy of the class in 10 hits (the guardian check of phase F); the hero's level at each class is an
    assumption (3, 8, 12, 16, 20, 24, 28);
  - builds four heroes at that share: "weapon" (a sword, Swords and the common skills), "wand" and "staff" (the class's loadout cast when
    off cooldown and affordable, blows of the focus weapon otherwise; the school, Wands or Staffs, Spellcasting and Mana control too),
    and "hybrid" (a sword and the same spells without a focus);
  - computes the stats as `Person` does (base + flats of the milestones and levels, × the coefficients of `skill_stat_multipliers`,
    a new table in `data/skills.js` that `Person.addAllSkillLevelBonus()` now reads too), the damage of a hit as max(power × u −
    protection, 5%) for u in [0.8, 1.2] with the base crit, the mana per action, and 600 actions from a full bar;
  - sorts the enemies: heavily armoured (defense at least 2 × the class's median, magic resistance under half of it), magic-resistant
    (magic resistance at least 2 × the median defense), average otherwise; ratios are geometric means per kind;
  - checks the goals from E (F is level 3, before the awakening): damage for the wand and the staff, the hybrid's average (0.95–1.3:
    it adds spells to a weapon user), the bar and the spell rate of the wand in the middle game (D to B), and Mend against the potion
    of the class from E to C.
  The model leaves out equipment bonuses, stances, gems, effects and soul upgrades on both sides, and fights one enemy at a time; with
  `group_size` above 1, Chain lightning and Firestorm count their targets.
- **Before M5**, 5 of the 62 checks held: magic stayed at 10 while strength grew with the body's skills (12 → 241 at half the max
  levels), so from class C on a mage dealt 0.01 to 0.4 × the damage of a weapon user, and a bar was 4 to 10 spells.
- **Magic grows like strength.** **Deviation:** the plan only had flat sources (the awakening, Soul magic, amethysts).
  - `skill_stat_multipliers.magic`: Spellcasting (coefficient 1 → 4), Mana control (1 → 2) and Meditation (2, already intuition's) multiply
    magic; their descriptions say so.
  - Milestones add flat magic: Spellcasting +1/2/2/3/4/4/5 at 3, 8, 15, 25, 35, 45, 55; each school +1/1/2/2/3 at 3, 10, 20, 35, 50 (all four,
    so no school is a worse pick); Mana control +1/1/2/2/3 at 2, 6, 12, 22, 32; Meditation +1/1/2/3 at 3, 10, 20, 30.
  - Once awakened, the hero's levels give as much magic as they gave intuition (`get_level_magic()` in magic.js, read from the levelable's
    `stats.flat.level`).
  - Before the awakening, magic stays 0 whatever the milestones (`Person`, when the "magic" source is empty).
- **Wand and staff blows use magic** (decision 3, which M3 had left on strength): `Person` takes magic instead of strength for a weapon
  with the "focus weapon" tag, and strength before the awakening.
- **Without a focus**, the focus power is `config.unfocused_spell_power_share` (0.5) of a focus of the tier of the weapon in hand, tier
  1 unarmed (`get_unfocused_spell_power()`; it replaces the flat `unfocused_spell_power`, 15), so a hybrid's spells keep up with the tiers.
- **Numbers** (all in `config.js` unless noted):
  - `focus_power_by_tier` [18, 22, 27, 34, 42, 56, 72] → [7, 12, 18, 44, 58, 94, 150]: solved so that the wand matches the sword against
    average enemies at each class; the steep rise follows the weapons' attack from D on;
  - `staff_spell_power_multiplier` 1.25 → 1.15 and the staff's attack speed ×0.85 → ×0.75: a staff hits harder per spell and per blow, less
    often; with the wand's ×1.15 mana efficiency, both stay within 0.98–1.1 of the sword;
  - mana: `awakened_max_mana` 30 → 60, a new flat `awakened_mana_regen` (1.3 per minute, so in combat too), `meditation_mana_regen_per_level`
    0.02 → 0.03; Mana control's +15 at 12 becomes +10, and its ×1.1 moves from 15 to 18, so the bar stays under 12 spells at B;
  - combat spell costs (data/spells.js): Spark 6 → 11, Frost lance 10 → 15, Chain lightning 18 → 27, Firestorm 35 → 50, Purge 12 → 18,
    Stillness 14 → 20, Echo 20 → 30, Unravel 45 → 65 (Starfall stays 60); Mend 8 → 9 with a cooldown of 2 instead of 3; the utility spells
    keep their costs, as the regeneration pays for them outside combat;
  - `enemy_magic_resistance_share` 0.3 → 0.15, so heavily armoured enemies reach 1.5 ×; the starmetal scarab's magic resistance 1300 →
    3400 (three times its defense), so a mage kills it at about half a weapon user's speed. The hero's `armor_magic_resistance_share`
    stays 0.3: the casters' attacks were set against it in M4;
  - "Soul magic" costs 200 like the other attributes (300 before), since skills now multiply magic as they multiply strength.
- **Result** (`magic_balance_report()`, 38 of 38 checks), caster / weapon user:

  | Class | Wand avg / armoured / resistant | Staff avg / armoured / resistant | Hybrid avg | Actions per spell | Bar (spells) | Mend / potion |
  |---|---|---|---|---|---|---|
  | E | 0.98 / - / - | 1.09 / - / - | 1.00 | 4.7 | 8.6 | 0.81 |
  | D | 1.01 / 1.89 / - | 1.02 / 1.99 / - | 1.03 | 4.8 | 8.7 | 1.07 |
  | C | 1.01 / 1.52 / - | 0.99 / 1.53 / - | 1.08 | 5.0 | 8.7 | 0.89 |
  | B | 1.00 / - / - | 0.99 / - / - | 1.09 | 4.3 | 11.4 | (1.54) |
  | A | 1.00 / 1.65 / 0.55 | 0.99 / 1.66 / 0.58 | 1.11 | 4.5 | 11.1 | (1.95) |
  | S | 1.00 / - / - | 1.03 / - / - | 1.15 | 4.7 | 11.2 | (2.20) |

  A dash: no enemy of that kind at that class. Guardians are listed per enemy but don't set the frontier (the colossus: 1.7 ×).
- **Checked against the game:** a harness probe gives a hero the model's skill levels and level at D, C and A, equips the matching
  weapons and reads the real stats: magic, max mana, regeneration, mana efficiency, blow power and spell power are within 2–5% of the
  model (the staff's speed and blows differ by the handle picked, the model averaging all of them).
- **Left as is:** Mend outheals the potent healing potion 1.5 to 2.2 × from B on, because no healing potion is made above Alchemy 30
  (the Everbloom tonic heals less per minute): a healing potion for classes B to S is content for later. The soul model doesn't change
  (`balance_report()`: about 3240 h for an S-class soul, 539 h for the first S kill).
- **Saves:** nothing new is saved; an awakened hero gets the new numbers on load.
- **Verifier:** `unfocused_spell_power_share` above 0 and at most 1, `awakened_mana_regen`, `mana_regen_percent` and
  `meditation_mana_regen_per_level` at least 0, `staff_spell_power_multiplier` above 0, and every stat and skill of
  `skill_stat_multipliers`.
- Test: `t_magicE` in the harness (35 checks: the config and data, magic before and after the awakening with levels and milestones,
  mana and regeneration, focus power unarmed, with a sword, a wand and a staff, blows from magic, the descriptions, every goal of the
  model and the dev console command, a group with Chain lightning, the real stats of a class A wand user against the model, save and
  load). `t_magic_verifier` has five more injected errors; `t_magicA` and `t_magicD` follow the new numbers.

## Done (M6)

- **Brands** (`data/spells.js`): "Flame brand" (fire), "Frost brand" (frost) and "Storm brand" (lightning), Elementalism, combat and
  utility, 8 mana, cast when their effect is down (`effect_inactive`), an effect of 30 minutes × the school's duration multiplier, and
  `brand: {power: 0.45, mana_per_hit: 3, xp: 1}`. A `Spell` takes `brand`; their effects (`active_effects.js`) have no stats, the tag
  `brand` and the group tag `brand` at 1, so a new brand replaces the old one.
- **Learned** at Elementalism 14, 20 and 25 (milestones, replayed on load). **Deviation:** the plan had 15, 25 and 30. At the combat
  model's frontier the school stands at 14 in class C, 23 in B and 26 in A, so the three brands come in at C, B and A.
- **In combat** (`models/combat.js`, `doCombatAction()`): after a blow of the hero lands (not a spell, not a wand's or a staff's blow,
  not on a target the blow felled), `use_brand_on_blow()` (main.js) finds the active brand (`get_active_brand()` in magic.js), takes
  `get_brand_mana_cost()` (3 ÷ mana efficiency) and gives 1 Elementalism xp and Mana control's xp for the mana (none in story fights).
  The hit is `get_brand_damage()` (spell power × 0.45, the focus power being the unfocused share of the weapon's tier) × the blow's
  modifiers (the skills against the kind of enemy, nemesis, knowledge) with the element's weakness instead of the weapon's, ±20%, the
  blow's crit, and it's reduced by magic resistance (`takeDamage({damage_type: "magic"})`). It can fell the target (rising again
  still applies). A Flame brand sears a regenerating creature (`Combat.searTarget()`, shared with fire spells). The log adds "X was hit
  by Flame brand for N dmg". Without the mana, the blow stays plain.
- **The Magic tab** gives the hit: "each blow that lands: +N magic damage of fire (stops regeneration) for 3 mana (not with a wand or
  a staff)". The help page and the changelog explain brands.
- **The combat model** (`combat_balance.js`): a fifth build, "spellblade" (a sword with the caster's skills, `assumptions.brand`,
  Flame brand by default). Its brand counts once the school's level at the frontier reaches the milestone that teaches it
  (`learned_at`, which `get_combat_balance_data()` now gives each spell). Over a session of 600 actions, the share of landed blows the
  brand pays for is (full bar + the regeneration) ÷ (cost × landed blows): 0.64 to 0.76. Two goals: `spellblade` 1.1–1.35 (damage ÷
  the sword alone, against enemies of average defense) and `brand_bar_blows` 25–60.
  **Deviation:** the plan said nothing of the cost. At 1.5 mana per blow, the regeneration of the model's hero paid for every blow
  without the bar, so the cost meant nothing; at 3 it takes the bar down over a long stay.
- **Result** (`magic_balance_report()`, 100 of 100 goals with Flame brand, 98 with Frost brand, 96 with Storm brand), the spellblade
  ÷ the sword alone (share of branded blows, blows a full bar pays for):

  | Class | Flame brand | Frost brand | Storm brand |
  |---|---|---|---|
  | C | 1.27 (0.71, 28) | - | - |
  | B | 1.24 (0.76, 36) | 1.23 | - |
  | A | 1.26 (0.69, 36) | 1.30 | 1.24 |
  | S | 1.28 (0.64, 40) | 1.27 | 1.25 |

  The elements differ only through the weaknesses of each class's enemies (B7's `weakness_spread` keeps them close).
- **Saves:** nothing new: known spells and active effects are already saved.
- **Verifier:** a brand is an object with a `power` and a `mana_per_hit` above 0 and an `xp` of at least 0, has an element of
  `enemy_weaknesses.js`, an effect with the group tag `brand`, and no damage or heal of its own; a spell's element may be on a brand.
- Test: `t_magicF` in the harness (26 checks: the data and milestones, the cast and the replacement, a branded blow in a real fight
  (mana, xp, the hit's damage and crit, the weakness to fire, the log), no brand on a spell, a wand's blow or without mana, searing,
  story fights, the loadout, the Magic tab, the model with each brand, the verifier with broken brands, the effect in a save).
  `t_bestiaryE`, `F` and `G` count 100 goals now, and `G` lists the brands' elements.

## Done (M7)

- **The work part of effects** (`src/work.js`): an `ActiveEffect` takes `work` (the constructor keeps it, so the copies made when an
  effect is given or loaded keep it too; nothing new is saved, the templates hold it):
  - `gathering: {activity_id | "all": time multiplier}`: `getActivityEfficiency()` (models/location.js) multiplies the gathering time by
    `get_gathering_work_multiplier(activity)`, the product of the active effects' entries for that activity and for `all`;
  - `in_the_dark`: those multipliers only count while the hero's place is dark: a place whose light level is `dark` (the `dark` type), or a
    `normal` one at night (`is_hero_in_the_dark()` in main.js, with `is_night_at()`, so never in a timeless region);
  - `station_tiers: {category: bonus}`: `get_effective_station_tier(location, category)` adds them to the station's tier, up to
    `config.max_station_tier` (7), for a category the station has (a 0 stays 0). `use_recipe()` and the recipe tooltips use it, so the
    success chance and the quality follow;
  - `garden_growth`: a multiplier of `get_growth_multiplier()` (garden.js), so of the growth in `tick_garden()` and the time left shown.
  main.js hands the active effects and the darkness to work.js (`set_work_context_provider()`), which imports nothing of it.
- **Light** ("Magic light") also has `work: {gathering: {all: 0.85}, in_the_dark: true}`, next to its Night vision.
- **Four utility spells** (`data/spells.js`, effects of an hour × the school's duration multiplier, each its own group tag):
  - "Deep sight" (Elementalism 6, 8 mana): mining and digging ×0.8 in the dark;
  - "Forge heart" (Elementalism 30, or the "Grimoire of the hearth", 12 mana): forging and smelting stations one tier higher;
  - "Verdant touch" (Mending 6, 10 mana): the garden ×1.3, herbalism ×0.85;
  - "Quickened hands" (Chronomancy 10, after a regression, 15 mana): all gathering ×0.85.
  They stack with each other and with Light (Deep sight and Light: mining ×0.68 in the dark).
  **Deviation:** the plan gave Forge heart the fire element; an element is for damage (B7's weaknesses), and the verifier refuses one on a
  spell without damage, so it has none.
- **Mana:** each costs at most 15 for an hour, a fifth of the flat regeneration of that hour (`config.awakened_mana_regen` × 60 = 78), so the
  four together, with Light and Warmth, are kept up out of combat without meditating.
- **Sources:** the milestones (replayed on load), and the "Grimoire of the hearth" (8000, the Mages' library from Journeyman, Smelting xp
  ×1.1), for a smith who doesn't take Elementalism to 30.
- **Display:** the gathering tooltips say "(quickened by …)" with the effects that speed it up now; the station's tooltip says "(+1 from your
  magic, up to 7)"; effect tooltips and the Magic tab's line list what they do ("Mining time: x0.8 (in the dark)", "Forging stations: tier +1",
  "Garden growth: x1.3").
- **Verifier:** `work` keys, gathering activities (or `all`) with multipliers between 0 and 1, `in_the_dark` a boolean next to a gathering
  part, crafting categories with whole bonuses from 1, a garden multiplier above 1, `config.max_station_tier`; a spell whose effect helps work
  is a utility spell that costs no more than the flat regeneration of its effect's duration.
- Test: `t_magicG` in the harness (29 checks: the data, the milestones and the grimoire, the regression Quickened hands needs, gathering in
  the dark and in the light, at night under the open sky, by activity, the stations and their cap, a recipe's chance, the garden, the cost of
  keeping three up, the gathering and station tooltips, the Magic tab, the effect tooltips, the verifier with broken work parts, a reload).

## Later: plan (M6 to M8)

The "Later" list of M1, planned. The same rules as above apply to each phase.

### M6, enchanting: weapon brands

Decisions (recommended):

1. **A brand is a spell, not a property of the item.** Elementalism teaches "Flame brand" (14), "Frost brand" (20) and "Storm
   brand" (25), milestones replayed on load (see "Done (M6)" for the levels).
   - Rejected: imbuing an item for good (one more part of the item key, like gems). Gems already make the bonuses of items, and a
     brand that costs mana on each blow is a choice made per fight, not per item.
2. **It lasts and can be kept up.** Its effect lasts 30 minutes, × the school's duration multiplier, like Warmth. One brand at a
   time: the effects share the group tag `brand`, so a new one replaces the old one. It can also go in the loadout, cast when its
   effect isn't active (like Ward), so it comes back in a long fight.
3. **Each blow that lands takes mana and adds a hit of the element.** While the brand lasts, each blow of the hero that lands, with
   a weapon that isn't a wand or a staff (their blows are magic already) or bare-handed:
   - takes `brand.mana_per_hit` ÷ mana efficiency; without enough mana, the blow is plain;
   - adds one hit of magic damage: the spell's power (as for any spell: magic, the focus power without a focus, the school) ×
     `brand.power`, reduced by magic resistance;
   - with the target's weakness to the element (B7), the blow's crit, and the nemesis and knowledge multipliers; fire sears a
     regenerating creature, as a fire spell does.
   One hit per blow, whatever its number of hits (Flurry, Echo), so that the cost stays readable.
4. **Xp:** each branded blow gives the spell's xp to Elementalism and Mana control's xp for the mana spent, as a cast does.
5. **Balance:** the combat model gets a "spellblade" build: a sword, Swords, Elementalism, Spellcasting, Mana control and the
   common skills, with the brand of its class. Goals: 1.1 to 1.35 × the weapon user's damage against enemies of average defense over
   a session, and a full bar paying for 25 to 60 branded blows. The brand's power and cost are tuned to them.
6. **UI:** the Magic tab and the loadout, as for the other spells; the spell's text gives the hit's damage and the cost per blow;
   the combat log adds the hit ("X was burned by Flame brand for N dmg"); the effect shows with the other active effects.
7. **Saves:** nothing new (known spells and active effects are already saved).
8. **Verifier:** a brand has a power and a cost above 0, an element, an effect whose group tag is `brand`, and no damage or heal of
   its own.

### M7, magic at work

1. **Effects get `work`** (`ActiveEffect.work`), so potions and food can use it too:
   - `gathering: {activity_id | "all": time multiplier}`, read by `getActivityEfficiency()`;
   - `in_the_dark`: the gathering multiplier only applies in a dark place (a location of the `dark` type, or outside at night);
   - `station_tiers: {category: bonus}`, added to the station's tier in `use_recipe()` (success chance and quality), up to the
     highest tier;
   - `garden_growth`: a multiplier of the growth in `tick_garden()`.
2. **Light** (exists): ×0.85 gathering time in the dark while it lasts.
3. **Four utility spells**, kept up like the others:
   - "Forge heart" (Elementalism, fire): smithing and smelting stations one tier higher;
   - "Deep sight" (Elementalism): mining and digging ×0.8 time in the dark;
   - "Verdant touch" (Mending): garden growth ×1.3, herbalism ×0.85 time;
   - "Quickened hands" (Chronomancy, after a regression): all gathering ×0.85 time.
4. **Mana:** costs that the regeneration outside combat pays for, so that keeping one up never needs meditating.
5. **Sources:** school milestones and the Mages' library.

### M8, the magic dungeon

The world plan (`docs/world.md`) takes this phase into W11: the second gate leads to the Underdeep, a whole region below
the Mysterious depths. The gate's test, the Mind ward and the rewards below stay as planned.

1. **The second gate** of the Mysterious depths ("you won't be able to open it with brute strength") opens to a location action
   that needs Spellcasting, Strength of mind and a full bar of mana.
2. **Three zones** below it, of growing eldritch stages, where Strength of mind is the related skill: B, A, and an S guardian at
   the bottom. Unnatural creatures, some of them casters; new creatures only if the classes need them.
3. **A Warding spell, "Mind ward"**: levels of Strength of mind while it lasts, and a smaller penalty from unnatural creatures.
4. **Rewards:** the guardian's trophy and achievement, a grimoire, and a memory that lets a later life open the gate without the
   test.

**Done (M8, in W11 of `docs/world.md`).** The gate is the location action "open the second gate": an awakened hero with a full bar (the
condition `magic: {full_mana: true}`), Spellcasting 15 and Strength of mind 10 for a quarter of a chance, sure fifteen levels above both, and
every pour takes the whole bar (an action's `price`, `{mana_share: 1}`). Below it, the Underdeep: the Fungal forest (B), the Underground sea and
the Crystal galleries (A), the Eldritch fault (S−, eldritch 3) and the Abyssal stair (S), and the Thing below (S+). The "Mind ward" (Warding,
taught by Glimmerhold's mind-keeper at Warding 15, 25 mana, half an hour) lends 10 levels of Strength of mind, which lightens the eldritch places
and the unnatural creatures' weight on intuition alike (both read the total level); the Lucid draught lends 5. The third eldritch stage is scaled
to 50 levels, so the skill alone never lifts it. The rewards: the Eye of the Thing below, the Grimoire of the deep, "Bane of the deep" and the
memory "The Thing below" (the gate opens to a hand, "lay your hand on the second gate").

## Later

- ~~**Enchanting**~~, ~~**magic in gathering and crafting**~~ and ~~**the Mysterious gate as a magic dungeon**~~: planned above, M6
  to M8.
- ~~**Elemental weaknesses** per enemy kind, beyond the generic magic resistance.~~ Done in the bestiary's B7 (`docs/bestiary.md`): families are
  weak to or resist weapon types and the elements of Frost lance, Chain lightning and Firestorm.
