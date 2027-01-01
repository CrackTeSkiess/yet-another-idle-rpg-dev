"use strict";

import { config } from "../config.js";
import { character } from "../data/character.js";
import { skills, weapon_type_to_skill } from "../data/skills.js";
import { log_message, update_displayed_health, update_stance_tooltip } from "../display.js";
import { enemy_tag_to_skill_mapping } from "../enemies.js";
import { item_templates } from "../items.js";
import { active_effects, add_xp_to_character, add_xp_to_skill, change_stance, current_stance, get_active_stance, finish_combat_round, game_options, game_stats, kill_target, kill_player, process_current_loot, resolve_spell_cast, roll_gem_drop, selected_stance, tickrate, translate, use_stamina, use_brand_on_blow, heal_hero_in_combat } from "../main.js";
import { get_hit_chance } from "../misc.js";
import { do_onhit_animation, do_onstart_animation, do_effect_animation, fill_fighter_divs, remove_onhit_animation, update_attack_bar, update_displayed_health_of_fighter } from "../ui/combat_display.js";
import { get_nemesis_damage_multiplier } from "../regression.js";
import { pick_combat_spell, get_spell_damage, tick_spell_cooldowns, get_spell_combat_effect_actions } from "../magic.js";
import { enemy_traits, has_trait, get_pack_multiplier, is_enraged, get_extra_heads, get_shell_defense_bonus, get_flying_evasion_multiplier, heal_enemy,
         get_unnatural_intuition_multiplier, get_illusion_miss_chance } from "../enemy_traits.js";
import { get_knowledge_damage_multiplier, get_knowledge_damage_taken_multiplier } from "../bestiary_knowledge.js";
import { get_weakness_multiplier } from "../enemy_weaknesses.js";
import { get_worn_major, get_worn_edges } from "../affixes.js";

let maximum_time_correction = 10;

class Combat {

    #data = {
        defenders: {
            attack_loops: [],
            attack_cooldowns: [],
            time_variance_acumulators: [],
            timer_adjustments: [],
            timers: [],
        },
        attackers: {
            attack_loops: [],
            attack_cooldowns: [],
            time_variance_acumulators: [],
            timer_adjustments: [],
            timers: [],
        }
    }

    constructor({
        attackers = [], //in standard case, player
        defenders = [], //in standard case, enemies
        attackers_ui_slot, //this is expected to have no pre-existing children, otherwise they might get deleted
        defenders_ui_slot, //this is expected to have no pre-existing children, otherwise they might get deleted
        is_special_combat, //true -> skips loot, rewards, location progress, etc (esp since it might not even involve player)
        show_stance_controls, //generally just ignore it let it be auto set
    }) {
        this.attackers = attackers;
        this.defenders = defenders;
        this.attackers_ui_slot = attackers_ui_slot || document.getElementById(config.ui_element_for_hero_combat_display);
        this.defenders_ui_slot = defenders_ui_slot || document.getElementById(config.ui_element_for_enemy_display);
        this.is_special_combat = is_special_combat ?? false;
        this.show_stance_controls = show_stance_controls ?? !this.is_special_combat;
        this.is_ended = false;
        //temporary modifiers on fighters, counted in their actions (docs/magic.md, M4): fighter => [{id, stats, remaining, text}]
        this.fighter_modifiers = new Map();
        //fighters whose ambush (a trait, enemy_traits.js) was used in this fight
        this.ambushes_used = new Set();
        //whether the hero's second wind (a major affix, docs/affixes.md) was used in this fight
        this.second_wind_used = false;
        //fighters whose regeneration a hit of fire stopped (enemy_weaknesses.js): fighter => actions left without healing
        this.seared_actions = new Map();
    }

    /**
     * the "unnatural" trait (enemy_traits.js): while such a creature stands, the hero's intuition is lower, less with Strength of mind;
     * called when the fight starts, when a fighter falls and when it ends
     * @param {Boolean} [is_ending] the fight ends: the penalty goes
     */
    updateUnnaturalPresence(is_ending = false) {
        if(this.is_special_combat || !character.setEnemyTraitPenalties) {
            return;
        }
        const side = this.attackers.includes(character) ? this.defenders : (this.defenders.includes(character) ? this.attackers : null);
        if(!side) {
            return;
        }
        const related_skill = enemy_traits.unnatural.related_skill;
        const multiplier = is_ending ? 1 : get_unnatural_intuition_multiplier(side, character.getTotalSkillLevel(related_skill) / skills[related_skill].max_level);
        if(character.setEnemyTraitPenalties(multiplier < 1 ? {intuition: multiplier} : {})) {
            character.updateStatsAndDisplay();
        }
    }

    /**
     * adds a temporary modifier to a fighter, for its next actions in this fight: a spell's enemy_effect on its targets (Stillness) or its
     * caster_effect on the hero (Echo); one with the same id replaces the older one instead of stacking
     * @param {Object} fighter
     * @param {Object} modifier
     * @param {String} modifier.id the spell's id
     * @param {Object} modifier.stats {attack_speed: {multiplier}, attack_power: {multiplier}, attack_count: {flat}}
     * @param {Number} modifier.actions how many of the fighter's actions it lasts
     * @param {String} [modifier.text] a translation key, shown above the fighter
     */
    addFighterModifier(fighter, {id, stats, actions, text}) {
        const list = (this.fighter_modifiers.get(fighter) || []).filter(modifier => modifier.id !== id);
        list.push({id, stats, remaining: actions, text});
        this.fighter_modifiers.set(fighter, list);
    }

    /**
     * @param {Object} fighter
     * @returns {Array} its current modifiers ({id, stats, remaining, text})
     */
    getFighterModifiers(fighter) {
        return this.fighter_modifiers.get(fighter) || [];
    }

    /**
     * the modifiers of a fighter for its next action, which uses up one action of each; called when its next action is prepared (setAttackLoop)
     * @param {Object} fighter
     * @returns {{attack_speed: Number, attack_power: Number, attack_count: Number}} the multipliers, and the hits added to a weapon attack
     */
    useFighterModifiers(fighter) {
        const result = {attack_speed: 1, attack_power: 1, attack_count: 0};
        const list = this.fighter_modifiers.get(fighter);
        if(!list?.length) {
            return result;
        }
        list.forEach(modifier => {
            Object.keys(modifier.stats).forEach(stat => {
                if(stat === "attack_count") {
                    result.attack_count += modifier.stats[stat].flat || 0;
                } else {
                    result[stat] *= modifier.stats[stat].multiplier || 1;
                }
            });
            modifier.remaining--;
        });
        this.fighter_modifiers.set(fighter, list.filter(modifier => modifier.remaining > 0));
        return result;
    }

    #setupDisplay() {
        fill_fighter_divs();
    }

    reset() {
        this.clearAllAttackLoops();
        this.clearUI();

        for(let i = 0; i < this.attackers.length; i++) {
            this.attackers[i].is_alive = true;
        }
        for(let i = 0; i < this.defenders.length; i++) {
            this.defenders[i].is_alive = true;
        }
    }

    end() {
        this.is_ended = true;
        this.updateUnnaturalPresence(true);
        this.reset();
    }

    clearUI() {
        for(let i = 0; i < this.defenders.length; i++) {
            remove_onhit_animation({fighter_index: i, is_attacker: false});
        }
        for(let i = 0; i < this.attackers.length; i++) {
            remove_onhit_animation({fighter_index: i, is_attacker: true});
        }

        if(this.attackers_ui_slot) {
            
            if(!this.is_special_combat) {
                while(this.attackers_ui_slot.children.length > 1) {
                    this.attackers_ui_slot.removeChild(this.attackers_ui_slot.lastChild);
                }
            } else {
                this.attackers_ui_slot.replaceChildren();
            }
        }
        if(this.defenders_ui_slot) this.defenders_ui_slot.replaceChildren();
    }

    start() {
        this.#setupDisplay();

        this.#data.attackers.attack_cooldowns = this.attackers.map(x => 1/x.getFullStats().attack_speed);
        this.#data.defenders.attack_cooldowns = this.defenders.map(x => 1/x.getFullStats().attack_speed);

        let fastest_cooldown = [... this.#data.attackers.attack_cooldowns, ... this.#data.defenders.attack_cooldowns].sort((a,b) => a - b)[0];

        //scale all attacks to be not faster than 1 per second
        const cooldown_multiplier = fastest_cooldown < 1 ? 1/fastest_cooldown : 1;
        Object.keys(this.#data).forEach(fighter_type => {
            for(let i = 0; i < this.#data[fighter_type].attack_cooldowns.length; i++) {
                this.#data[fighter_type].attack_cooldowns[i] *= cooldown_multiplier;
                this.#data[fighter_type].time_variance_acumulators[i] = 0;
                this.#data[fighter_type].timer_adjustments[i] = 0;
                this.#data[fighter_type].timers[i] = [Date.now(), Date.now()];
            }
        });

        for(let i = 0; i < this.defenders.length; i++) {
            if(game_options.do_enemy_onhit_animations) {
                do_onstart_animation({fighter_index: i, is_attacker: false});
            }
            this.setAttackLoop({fighter_index: i, is_attacker: false, base_cooldown: this.#data.defenders.attack_cooldowns[i]});
            update_displayed_health_of_fighter({fighter_index: i, is_attacker: false});
        }
        for(let i = 0; i < this.attackers.length; i++) {
            this.setAttackLoop({fighter_index: i, is_attacker: true, base_cooldown: this.#data.attackers.attack_cooldowns[i]});
            update_displayed_health_of_fighter({fighter_index: i, is_attacker: true});
        }
        this.updateUnnaturalPresence();
    }

    /**
     * 
     * @param {*} data
     * @param {Boolean} data.is_attacker - false equals it being a defender
     * @returns 
     */
    setAttackLoop({fighter_index, base_cooldown, is_attacker, skip_persistence_xp_for_stance_change}) {
        this.clearAttackLoop({fighter_index, is_attacker});

        const fighter = is_attacker ? this.attackers[fighter_index] : this.defenders[fighter_index];

        //tries to switch stance back to the one that was actually selected if there's enough stamina, otherwise tries to switch stance to "normal" if not enough stamina
        if(fighter.tags?.main_character && !this.is_special_combat) {
            if(fighter.getFullStats().stamina >= (selected_stance.stamina_cost / fighter.getFullStats().stamina_efficiency)){ 
                if(selected_stance.id !== current_stance.id) {
                    change_stance({stance_id: selected_stance.id});
                    return;
                }
            } else if(current_stance.id !== "normal") {
                change_stance({stance_id: "normal", is_temporary: true});
                return;
            }
        }

        const stance = get_active_stance(); //the normal stance if the weapon doesn't allow the current one
        let target_count = stance.target_count;
        if(fighter.tags?.main_character && !this.is_special_combat) {
            if(target_count > 1 && stance.related_skill) {
                target_count = target_count + Math.round(target_count * fighter.getTotalSkillLevel(stance.related_skill)/skills[stance.related_skill].max_level);
            }

            if(stance.randomize_target_count) {
                target_count = Math.floor(Math.random()*target_count) || 1;
            }
        }

        let targets = [];
        let alive_targets = (is_attacker ? this.defenders : this.attackers).filter(x => x.is_alive).slice(-target_count);

        while(alive_targets.length>0) {
            targets.push(alive_targets.pop());
        }

        let actual_cooldown = base_cooldown;

        if(fighter.tags?.main_character && !this.is_special_combat) {
            use_stamina({stamina_to_use: stance.stamina_cost, skip_persistence_xp_for_stance_change});
            actual_cooldown = base_cooldown / fighter.getStaminaMultiplier();
        }

        let attack_power = fighter.getAttackPower();

        //temporary modifiers of this fight (Stillness slows an enemy, Echo adds a hit to the hero's attacks), see addFighterModifier()
        const modifiers = this.useFighterModifiers(fighter);
        actual_cooldown /= modifiers.attack_speed;
        attack_power *= modifiers.attack_power;

        //traits of a creature (docs/bestiary.md, B2): its pack still standing, its rage below 30% health, and the heads it grew (B6)
        let extra_hits = modifiers.attack_count;
        if(!fighter.tags?.main_character) {
            const heads = get_extra_heads(fighter);
            if(heads > (fighter.extra_heads || 0)) {
                fighter.extra_heads = heads;
                do_effect_animation({fighter_index, is_attacker, message: "Another head!"});
                log_message(`${fighter.name} grows another head`, "hero_attacked");
            }
            extra_hits += heads;
            attack_power *= get_pack_multiplier(fighter, is_attacker ? this.attackers : this.defenders);
            if(is_enraged(fighter)) {
                attack_power *= enemy_traits.enrages.attack_multiplier;
                actual_cooldown /= enemy_traits.enrages.speed_multiplier;
                if(!fighter.has_enraged) {
                    fighter.has_enraged = true;
                    do_effect_animation({fighter_index, is_attacker, message: "Enraged!"});
                    log_message(`${fighter.name} is enraged`, "hero_attacked");
                }
            }
        }

        //do_character_attack_loop({base_cooldown, actual_cooldown, attack_power, targets, target_count});
        this.doAttackLoop({fighter_index, is_attacker, base_cooldown, actual_cooldown, attack_power, targets, target_count, is_new: true, extra_hits});
    }

    doAttackLoop({fighter_index, is_attacker, base_cooldown, actual_cooldown, attack_power, targets, target_count, is_new = false, count = 0, extra_hits = 0}) {
        if(this.is_ended) { return; }

        const fighter = is_attacker ? this.attackers[fighter_index] : this.defenders[fighter_index];

        update_attack_bar({fighter_index, is_attacker, progress: count/60});

        const fighter_data = is_attacker ? this.#data.attackers : this.#data.defenders;

        if(is_new) {
            fighter_data.time_variance_acumulators[fighter_index] = 0;
            fighter_data.timer_adjustments[fighter_index] = 0;
        }

        this.clearAttackLoop({fighter_index, is_attacker});
        fighter_data.attack_loops[fighter_index] = setTimeout(() => {
            if(this.is_ended) { return; }
            fighter_data.timers[fighter_index] = [];
            fighter_data.timers[fighter_index][0] = Date.now();
            fighter_data.time_variance_acumulators[fighter_index] = Date.now();

            fighter_data.time_variance_acumulators[fighter_index] += 
                ((fighter_data.timers[fighter_index][0] - fighter_data.timers[fighter_index][1]) - actual_cooldown*1000/(60*tickrate))

            fighter_data.timers[fighter_index][1] = Date.now();

            update_attack_bar({fighter_index, is_attacker, progress: count/60});
            count++;
            if(count >= 60) {
                count = 0;
                let leveled = false;

                //magic (docs/magic.md): the first ready spell of the hero's loadout is cast instead of the attack
                const spell = (fighter.tags?.main_character && !this.is_special_combat) ? pick_combat_spell(active_effects) : null;

                //a creature that regenerates heals each time it acts (enemy_traits.js)
                //unless fire seared it: then it skips that healing, for a few of its actions
                if(!fighter.tags?.main_character && has_trait(fighter, "regenerates")) {
                    const seared = this.seared_actions.get(fighter) || 0;
                    if(seared > 0) {
                        this.seared_actions.set(fighter, seared - 1);
                    } else if(heal_enemy(fighter, enemy_traits.regenerates.heal_share * fighter.getFullStats().max_health) > 0) {
                        update_displayed_health_of_fighter({fighter_index, is_attacker});
                    }
                }

                if(spell) {
                    this.doSpellAction({fighter_index, is_attacker, spell});
                } else {
                    for(let i = 0; i < targets.length; i++) {
                        this.doCombatAction({fighter_index, is_attacker, target: targets[i], attack_power, target_count: targets.length, extra_hits});
                    }

                    const stance = get_active_stance();
                    if(fighter.tags?.main_character && stance.related_skill) {
                        leveled = add_xp_to_skill({skill: skills[stance.related_skill], xp_to_add: targets.reduce((sum,enemy)=>sum+enemy.xp_value,0)/targets.length});
                        
                        if(leveled) {
                            update_stance_tooltip(stance);
                            fighter.updateStatsAndDisplay();
                        }
                    }
                }
                if(fighter.tags?.main_character && !this.is_special_combat) {
                    tick_spell_cooldowns(); //after every action of the hero, spell or attack
                }
                if(!fighter.tags?.main_character && fighter.is_alive === false) {
                    return; //it fell during its own action (the thorns of the hero's gear): kill_target() ended its part
                }

                if((is_attacker ? this.defenders : this.attackers).filter(enemy => enemy.is_alive).length != 0) { //set next loop if there's still an enemy left;
                    this.setAttackLoop({fighter_index, base_cooldown, is_attacker});
                } else { //all enemies defeated, do relevant things and set new combat if applicable
                    if(this.is_special_combat) {
                        this.clearAllAttackLoops();
                    } else {
                        finish_combat_round(this.is_special_combat);             
                    }
                }
            } else {
                this.doAttackLoop({fighter_index, is_attacker, base_cooldown, actual_cooldown, attack_power, targets, target_count, count, is_new: false, extra_hits});
            }

            if(Math.abs(fighter_data.time_variance_acumulators[fighter_index] <= maximum_time_correction/tickrate)) {
                fighter_data.timer_adjustments[fighter_index] = fighter_data.time_variance_acumulators[fighter_index];
            } else {
                //limits the maximum correction, just to be safe
                if(fighter_data.time_variance_acumulators[fighter_index] > maximum_time_correction/tickrate) {
                    fighter_data.timer_adjustments[fighter_index] = maximum_time_correction/tickrate;
                } else {
                    if(fighter_data.time_variance_acumulators[fighter_index] < -maximum_time_correction/tickrate) {
                        fighter_data.timer_adjustments[fighter_index] = -maximum_time_correction/tickrate;
                    }
                }
            }
        }, actual_cooldown*1000/(60*tickrate) - fighter_data.timer_adjustments[fighter_index]);
    }

    /**
     * @description the hero casts a spell instead of attacking: damage spells hit their targets through doCombatAction (magic damage),
     *              then resolve_spell_cast() (main.js) takes the mana and gives the healing, the effect and the xp
     * @param {Object} data
     * @param {Number} data.fighter_index
     * @param {Boolean} data.is_attacker
     * @param {Spell} data.spell
     */
    doSpellAction({fighter_index, is_attacker, spell}) {
        let xp_bonus = 0;
        if(spell.damage) {
            const opponents = (is_attacker ? this.defenders : this.attackers).filter(x => x.is_alive);
            //the last ones still standing, as weapon attacks do, or all of them (Firestorm)
            const targets = (spell.damage.all_targets ? opponents : opponents.slice(-(spell.damage.target_count || 1))).reverse();
            //spell power × power × the modifiers met now (the weather, see data/spells.js)
            const spell_power = get_spell_damage(spell);
            //school xp like weapon skills: the xp value of what it hits
            xp_bonus = targets.reduce((sum, enemy) => sum + enemy.xp_value, 0) / Math.max(targets.length, 1);
            for(let i = 0; i < targets.length; i++) {
                this.doCombatAction({fighter_index, is_attacker, target: targets[i], attack_power: spell_power, target_count: targets.length, spell});
                if(this.is_ended) {
                    break;
                }
            }
        }
        if(spell.enemy_effect && !this.is_ended) {
            //a modifier on the opponents for their next attacks (Stillness), the last ones still standing or all of them
            const opponents = is_attacker ? this.defenders : this.attackers;
            const alive = opponents.filter(x => x.is_alive);
            const targets = spell.enemy_effect.all_targets ? alive : alive.slice(-(spell.enemy_effect.target_count || 1));
            const actions = get_spell_combat_effect_actions(spell, spell.enemy_effect);
            targets.forEach(target => {
                this.addFighterModifier(target, {id: spell.id, stats: spell.enemy_effect.stats, actions, text: spell.enemy_effect.text});
                do_effect_animation({fighter_index: opponents.indexOf(target), is_attacker: !is_attacker, message: translate(spell.enemy_effect.text)});
            });
            if(targets.length) {
                log_message(`${translate(spell.name)}: ${targets.map(target => target.name).join(", ")} (${translate(spell.enemy_effect.text).toLowerCase()}, ${actions} attacks)`, "hero_attacked");
            }
        }
        if(spell.caster_effect && !this.is_ended) {
            //a modifier on the hero for their next actions (Echo)
            const fighter = is_attacker ? this.attackers[fighter_index] : this.defenders[fighter_index];
            const actions = get_spell_combat_effect_actions(spell, spell.caster_effect);
            this.addFighterModifier(fighter, {id: spell.id, stats: spell.caster_effect.stats, actions, text: spell.caster_effect.text});
            do_effect_animation({fighter_index, is_attacker, message: translate(spell.caster_effect.text)});
            log_message(`%HeroName% cast ${translate(spell.name)} (${translate(spell.caster_effect.text).toLowerCase()}, ${actions} actions)`, "hero_blocked");
        }
        resolve_spell_cast({spell, in_combat: true, xp_bonus});
        if(spell.heal) {
            update_displayed_health_of_fighter({fighter_index, is_attacker});
        }
    }

    /**
     * @description performs a combat action, launched for a singular opponent (in fight against multiple with multi-target stance, gets launched separately for each target)
     * @param {Object} data
     * @param {Number} data.fighter_index
     * @param {Boolean} data.is_attacker
     * @param {Object} data.target
     * @param {Number} data.attack_power
     * @param {Number} data.target_count only used for xp calculations (if applicable)
     * @param {Spell} [data.spell] a damage spell of the hero: one hit of magic damage, never evaded or blocked, no weapon xp
     * @param {Number} [data.extra_hits] hits added to a weapon attack by a modifier of this fight (Echo)
     */
    doCombatAction({fighter_index, is_attacker, target, attack_power, target_count, spell = null, extra_hits = 0}) {

        const fighters = is_attacker ? this.attackers : this.defenders;
        const fighter = fighters[fighter_index];
        const opponents = is_attacker ? this.defenders : this.attackers;
        const base_damage = attack_power;
        const opponent_count_xp_multiplier = this.is_special_combat? 1 : opponents.length**(1/3);
        const fighter_count_xp_multiplier = this.is_special_combat? 1 : fighters.length**(1/3);
        //xp mult for fighting multiple targets, up to x2 at 8 (assuming standard combat size, since it's technically uncapped)
        //based on raw opponent count instead of only on living ones, because Mik sometimes is a benevolent cat

        const target_count_xp_modifier = opponent_count_xp_multiplier/target_count;
        //penalty for xp from attacking, since multi-target attacks would be too powerful at farming xp otherwise
        
        const fighter_count_xp_modifier = fighter_count_xp_multiplier/fighters.length;

        let evasion_chance_modifier = fighters.filter(x => x.is_alive).length**(-1/3); //down to .5 if there's full 8 enemies (multiple attackers make it harder to evade attacks)
        let defense_modifier = 0;

        let hit_chance_modifier = opponents.filter(x => x.is_alive).length**(-1/4); // down to ~ 60% if there's full 8 enemies
        let damage_modifier = 1;

        if(!this.is_special_combat) {
            if(fighter.tags.main_character){
                add_xp_to_skill({skill: skills["Combat"], xp_to_add: target.xp_value*target_count_xp_modifier});
                Object.keys(target.tags).forEach(tag => {
                    if(enemy_tag_to_skill_mapping[tag]) {
                        for(let i = 0; i < enemy_tag_to_skill_mapping[tag].length; i++) {
                            const skill = skills[enemy_tag_to_skill_mapping[tag][i]];

                            add_xp_to_skill({skill, xp_to_add: target.xp_value*target_count_xp_modifier});

                            const {modifier_to_damage, modifier_to_hit_chance} = skill.get_stat_modifiers();

                            hit_chance_modifier *= modifier_to_hit_chance || 1;
                            damage_modifier *= modifier_to_damage || 1;
                        }
                    }
                });
                //the kind of monster that killed the hero in a past life, until avenged
                damage_modifier *= get_nemesis_damage_multiplier(target.name);
                //what the hero knows of that kind from the kills (bestiary_knowledge.js: studied and mastered)
                damage_modifier *= get_knowledge_damage_multiplier(target.name);
            } else if(target.tags.main_character){
                //a mastered kind deals the hero less damage
                damage_modifier *= get_knowledge_damage_taken_multiplier(fighter.name);
                Object.keys(fighter.tags).forEach(tag => {
                    if(enemy_tag_to_skill_mapping[tag]) {
                        for(let i = 0; i < enemy_tag_to_skill_mapping[tag].length; i++) {
                            const skill = skills[enemy_tag_to_skill_mapping[tag][i]];

                            add_xp_to_skill({skill, xp_to_add: fighter.xp_value*fighter_count_xp_modifier});

                            const {modifier_to_evasion, modifier_to_defense} = skill.get_stat_modifiers();
                            
                            evasion_chance_modifier *= modifier_to_evasion || 1;
                            defense_modifier += modifier_to_defense || 0;
                        }
                    }
                });
            }
        }

        //traits (docs/bestiary.md, B2): the weapon of the blow decides against flying and shelled creatures; magic goes through a shell
        const blow_weapon_type = fighter.tags.main_character ? (fighter.getEquipment?.()?.weapon?.weapon_type || null) : null;
        //spells, the blows of a wand or a staff (M3, docs/magic.md) and those of enemy casters (attack_damage_type, M4) deal magic damage:
        //reduced by magic resistance instead of defense (the hero's includes a share of the defense, see Person); Unravel ignores it
        const is_magic_blow = fighter.tags.main_character ? !!fighter.getEquipment?.()?.weapon?.tags["focus weapon"] : fighter.attack_damage_type === "magic";
        if(!target.tags.main_character) {
            evasion_chance_modifier *= get_flying_evasion_multiplier({target, weapon_type: blow_weapon_type});
            defense_modifier += get_shell_defense_bonus({target, weapon_type: blow_weapon_type, is_magic: !!spell || is_magic_blow});
        }
        //weaknesses (docs/bestiary.md, B7): the kind of the hero's hit, a spell's element or the weapon type of a blow (a wand's or a staff's
        //blows are magic, of no kind), against the target's family and its own differences; story fights too, it's the creature's nature
        let kind_multiplier = 1;
        if(fighter.tags.main_character && !target.tags.main_character) {
            const damage_kind = spell ? spell.element : (is_magic_blow ? null : blow_weapon_type);
            kind_multiplier = get_weakness_multiplier(target, damage_kind);
            damage_modifier *= kind_multiplier;
            //a bane (a major affix of the weapon, docs/affixes.md): more damage to one family
            damage_modifier *= 1 + get_worn_major(`bane:${target.family}`);
            if(damage_kind === "fire") {
                this.searTarget({target, opponents, is_attacker});
            }
        }
        //an ambusher's first blow of the fight hits twice as hard
        if(!fighter.tags.main_character && has_trait(fighter, "ambush") && !this.ambushes_used.has(fighter)) {
            this.ambushes_used.add(fighter);
            damage_modifier *= enemy_traits.ambush.first_blow_multiplier;
            do_effect_animation({fighter_index, is_attacker, message: "Ambush!"});
        }

        let damages_dealt = [];

        let critted = false;

        let partially_blocked = false; //only used for combat info in message log

        const hit_count = spell ? 1 : fighter.getFullStats().attack_count + extra_hits;
        for(let i = 0; i < hit_count; i++) {
            damages_dealt.push(Math.round(10 * damage_modifier * base_damage * (1.2 - Math.random() * 0.4))/10); //basic 20% deviation for damage
        }

        damages_dealt = damages_dealt.sort((a,b)=>b-a);


        //an illusory creature (W10): a blow of the hero may strike one of its reflections; spells and magic blows find the true one
        if(fighter.tags.main_character && !target.tags.main_character) {
            const related_skill = enemy_traits.illusory.related_skill;
            const miss_chance = get_illusion_miss_chance({target, is_magic: !!spell || is_magic_blow,
                                                          skill_share: character.getTotalSkillLevel(related_skill) / skills[related_skill].max_level});
            if(miss_chance > 0 && Math.random() < miss_chance) {
                log_message(`You struck one of ${target.name}'s reflections`, "hero_missed");
                const reflection_index = (is_attacker ? this.defenders : this.attackers).findIndex(x => x === target);
                do_effect_animation({fighter_index: reflection_index, is_attacker: !is_attacker, message: "Reflection!"});
                return;
            }
        }

        if(spell) {
            //spells can't be evaded or blocked
        } else if(target.hasShield()) {
            if(target.getFullStats().block_chance > Math.random()) {//BLOCKED THE ATTACK

                if(!target.getEquipment()["off-hand"].tags["ignore_skill"]){
                    damages_dealt = damages_dealt.map(x => x*(1-target.getTotalSkillLevel("Shield blocking")/100));
                }
                
                if(!this.is_special_combat && target.tags.main_character) {
                    add_xp_to_skill({skill: skills["Shield blocking"], xp_to_add: fighter.xp_value*fighter_count_xp_modifier});
                }

                const blocked = target.getEquipment()["off-hand"].getShieldStrength() * (target.getEquipment()["off-hand"].tags.ignore_skill?1:target.getStats().total_multiplier.block_strength);

                if(blocked > damages_dealt[0]) {
                    log_message(target.name + " blocked an attack", (!this.is_special_combat && target.tags.main_character ? "hero_blocked" : "hero_missed"));
                    return; //damage fully blocked, nothing more can happen 
                } else {
                    damages_dealt = damages_dealt.map(val => Math.max(0,val-blocked));
                    partially_blocked = true;
                }
            } else if(!this.is_special_combat && target.tags.main_character){
                add_xp_to_skill({skill: skills["Shield blocking"], xp_to_add: fighter.xp_value*fighter_count_xp_modifier/2});
            }
        } else { // HAS NO SHIELD
            //the hero's evasion points carry the Evasion skill, the stances, the light and the affixes (Person); the combat rewrite had
            //replaced them by agility × √intuition, as for enemies, so none of those counted (the displayed dodge chance did)
            const evasion_points = target.tags.main_character ? target.getFullStats().evasion_points
                                                                : target.getFullStats().agility * Math.sqrt(target.getFullStats().intuition ?? 1);
            const hit_chance = get_hit_chance(fighter.getFullStats().attack_points * hit_chance_modifier, evasion_points * evasion_chance_modifier);

            const xp_to_add = target.isWearingArmor() ? fighter.xp_value : fighter.xp_value * 1.5;

            if(hit_chance < Math.random()) { //EVADED ATTACK
                log_message(target.name + " evaded an attack", (!this.is_special_combat && fighter.tags.main_character ? "hero_missed" : "enemy_missed"));

                if(!this.is_special_combat && target.tags.main_character) {
                    const xp_to_add = target.isWearingArmor() ? fighter.xp_value : fighter.xp_value * 1.5;
                    //50% more evasion xp if going without armor
                    add_xp_to_skill({skill: skills["Evasion"], xp_to_add: xp_to_add*fighter_count_xp_modifier});
                }
                
                return; //damage fully evaded, nothing more can happen
            } else {
                if(!this.is_special_combat && target.tags.main_character){
                    add_xp_to_skill({skill: skills["Evasion"], xp_to_add: xp_to_add*fighter_count_xp_modifier/2});
                }
            }
        }

        //if this point is reached, attack has successfully struck its target, possibly partially blocked on the way

        if(!this.is_special_combat && fighter.tags.main_character && !spell) {
            const weapon = fighter.getEquipment().weapon;
            const skill_id = weapon ? weapon_type_to_skill[weapon.weapon_type] : "Unarmed";
            add_xp_to_skill({skill: skills[skill_id], xp_to_add: target.xp_value*target_count_xp_modifier});
        }

        if(!this.is_special_combat) {
            //enemies have no main_character tag: adding it as is (undefined) made the counters NaN
            game_stats.total_hits_taken += target.tags.main_character ? 1 : 0;
            game_stats.total_hits_done += fighter.tags.main_character ? 1 : 0;
        }

        if(fighter.getFullStats().crit_rate > Math.random()){
            damages_dealt = damages_dealt.map(val => val*fighter.getFullStats().crit_multiplier);
            critted = true;
            game_stats.total_crits_taken += (!this.is_special_combat && target.tags.main_character);

            if(!this.is_special_combat && fighter.tags.main_character) {
                game_stats.total_crits_done++;
                add_xp_to_skill({skill: skills['Perception'], xp_to_add: 1/target_count});
            }
        }

        if(damages_dealt[0] > game_stats.strongest_hit) {
            game_stats.strongest_hit = damages_dealt[0];
        }

        //armor penetration (weapon parts, trophies, a gem, the Rending affix) lowers the target's defense against a physical blow, up to
        //config.armor_penetration_max_share of it; the stat was shown on items but never applied
        if(!spell && !is_magic_blow) {
            const penetration = fighter.getFullStats().armor_penetration || 0;
            if(penetration > 0) {
                const defense = Math.max(0, (target.getFullStats().defense || 0) + defense_modifier);
                defense_modifier -= Math.min(penetration, defense * config.armor_penetration_max_share);
            }
        }

        let {damage_taken, fainted} = target.takeDamage({damage_values: damages_dealt, defense_modifier, give_skill_xp: (!this.is_special_combat && target.tags.main_character),
                                                         damage_type: (spell || is_magic_blow) ? "magic" : "physical", ignore_resistance: !!spell?.damage?.ignores_resistance});

        //a weapon brand (M6, docs/magic.md): a landed blow of the hero, not a spell nor a wand's or a staff's, adds one hit of the brand's
        //element for mana: magic damage with the blow's modifiers (skills against the kind of enemy, nemesis, knowledge), the element's
        //weakness instead of the weapon's, and the blow's crit
        let brand_hit = null;
        if(fighter.tags.main_character && !target.tags.main_character && !spell && !is_magic_blow && !fainted) {
            const brand = use_brand_on_blow({give_xp: !this.is_special_combat});
            if(brand) {
                const element_multiplier = get_weakness_multiplier(target, brand.spell.element);
                let brand_damage = Math.round(10 * brand.damage * damage_modifier / kind_multiplier * element_multiplier * (1.2 - Math.random() * 0.4)) / 10;
                if(critted) {
                    brand_damage *= fighter.getFullStats().crit_multiplier;
                }
                const result = target.takeDamage({damage_values: [brand_damage], damage_type: "magic", give_skill_xp: false});
                fainted = result.fainted;
                brand_hit = {spell: brand.spell, damage_taken: result.damage_taken};
                if(brand.spell.element === "fire") {
                    this.searTarget({target, opponents, is_attacker});
                }
            }
        }

        //edges (majors of the weapon, docs/affixes.md): like a brand, without mana, a share of the blow's damage as a hit of the element
        const edge_hits = [];
        if(fighter.tags.main_character && !target.tags.main_character && !spell && !is_magic_blow && !fainted && damage_taken > 0) {
            const blow_damage = damages_dealt.reduce((sum, value) => sum + value, 0);
            get_worn_edges().forEach(({element, share}) => {
                if(fainted || !(share > 0)) {
                    return;
                }
                const edge_damage = Math.round(10 * blow_damage * share / kind_multiplier * get_weakness_multiplier(target, element)) / 10;
                const result = target.takeDamage({damage_values: [edge_damage], damage_type: "magic", give_skill_xp: false});
                fainted = result.fainted;
                edge_hits.push({element, damage_taken: result.damage_taken});
                if(element === "fire") {
                    this.searTarget({target, opponents, is_attacker});
                }
            });
        }
        //leech (a major of the weapon): each blow of the hero that deals damage heals a share of their max health (A5: a share of the damage
        //grew with the enemies' health, far above the hero's at the higher classes)
        if(fighter.tags.main_character && !target.tags.main_character) {
            const leech = get_worn_major("leech");
            const dealt = damage_taken + (brand_hit?.damage_taken || 0) + edge_hits.reduce((sum, hit) => sum + hit.damage_taken, 0);
            if(leech > 0 && dealt > 0) {
                heal_hero_in_combat(leech * fighter.getFullStats().max_health);
                update_displayed_health_of_fighter({fighter_index, is_attacker});
            }
        }

        //a draining creature heals by a share of the damage it dealt
        if(!fighter.tags.main_character && has_trait(fighter, "drains") && damage_taken > 0) {
            if(heal_enemy(fighter, enemy_traits.drains.heal_share * damage_taken) > 0) {
                update_displayed_health_of_fighter({fighter_index, is_attacker});
            }
        }
        //the first time a creature that rises again falls, it gets back up
        if(fainted && !target.tags.main_character && has_trait(target, "rises_again") && !target.has_risen) {
            target.has_risen = true;
            fainted = false;
            heal_enemy(target, enemy_traits.rises_again.health_share * target.getFullStats().max_health);
            do_effect_animation({fighter_index: opponents.indexOf(target), is_attacker: !is_attacker, message: "Rises again!"});
            log_message(`${target.name} rises again`, "hero_attacked");
        }

        let msg = target.on_damaged(fighter);
        if (msg) {
            do_effect_animation({ fighter_index: (is_attacker ? this.defenders : this.attackers).findIndex(x => x === target), is_attacker: !is_attacker, message: msg });
            log_message(msg, "hero_attacked");
        }

        msg = fighter.on_hit(target);
        if (msg) {
            do_effect_animation({ fighter_index: (is_attacker ? this.defenders : this.attackers).findIndex(x => x === target), is_attacker: !is_attacker, message: msg });
            log_message(msg, "hero_attacked");
        }


        if(!this.is_special_combat && target.tags.main_character) {
            
            if(!target.isWearingArmor()) {
                //no armor so either completely naked or in things with 0 def
                add_xp_to_skill({skill: skills["Iron skin"], xp_to_add: fighter.xp_value * target_count_xp_modifier});
            }

            add_xp_to_skill({skill: skills["Fortitude"], xp_to_add: (damage_taken**0.6)*target_count_xp_modifier});
        }

        const hit_count_msg = damages_dealt.length > 1?` x${damages_dealt.length}`:"";
        const by_spell_msg = spell ? ` by ${translate(spell.name)}` : "";
        const condt = (!this.is_special_combat && target.tags.main_character);
        if(critted) {
            if(partially_blocked) {
                log_message(target.name + " partially blocked, was critically hit" + hit_count_msg + by_spell_msg + " for " + Math.ceil(10*damage_taken)/10 + " dmg", condt?"hero_attacked_critically":"enemy_attacked_critically");
            } 
            else {
                log_message(target.name + " was critically hit" + hit_count_msg + by_spell_msg + " for " + Math.ceil(10*damage_taken)/10 + " dmg", condt?"hero_attacked_critically":"enemy_attacked_critically");
            }
        } else {
            if(partially_blocked) {
                log_message(target.name + " partially blocked, was hit" + hit_count_msg + by_spell_msg + " for " + Math.ceil(10*damage_taken)/10 + " dmg", condt?"hero_attacked":"enemy_attacked");
            }
            else {
                log_message(target.name + " was hit" + hit_count_msg + by_spell_msg + " for " + Math.ceil(10*damage_taken)/10 + " dmg", condt?"hero_attacked":"enemy_attacked");
            }
        }

        if(brand_hit) {
            log_message(`${target.name} was hit by ${translate(brand_hit.spell.name)} for ${Math.ceil(10 * brand_hit.damage_taken) / 10} dmg`, "enemy_attacked");
        }
        edge_hits.forEach(hit => {
            log_message(`${target.name} was hit by your weapon's ${hit.element} for ${Math.ceil(10 * hit.damage_taken) / 10} dmg`, "enemy_attacked");
        });

        if(game_options.do_enemy_onhit_animations) {
            do_onhit_animation({fighter_index: (is_attacker ? this.defenders : this.attackers).findIndex(x => x === target), is_attacker: !is_attacker});
        }

        const target_index = (is_attacker ? this.defenders : this.attackers).findIndex(x => x === target);

        if(target.tags.main_character && !fainted && damage_taken > 0) {
            //second wind (a major of the torso or the cape, docs/affixes.md): once per fight, below a quarter of the health
            const second_wind = get_worn_major("second_wind");
            if(second_wind > 0 && !this.second_wind_used && target.getFullStats().health < target.getFullStats().max_health / 4) {
                this.second_wind_used = true;
                heal_hero_in_combat(second_wind * target.getFullStats().max_health);
                do_effect_animation({fighter_index: target_index, is_attacker: !is_attacker, message: "Second wind!"});
                log_message(`${target.name} caught a second wind`, "hero_blocked");
            }
            //thorns (a major of the torso or the shield): a blow that isn't magic comes back, as damage no defense stops
            const thorns = get_worn_major("thorns");
            if(thorns > 0 && !is_magic_blow && fighter.is_alive !== false) {
                const result = fighter.takeDamage({damage_values: [Math.round(10 * thorns * damage_taken) / 10], damage_type: "magic", ignore_resistance: true, give_skill_xp: false});
                log_message(`${fighter.name} was hurt by thorns for ${Math.ceil(10 * result.damage_taken) / 10} dmg`, "enemy_attacked");
                if(result.fainted) {
                    this.defeatEnemy({killer: target, killer_index: target_index, killer_is_attacker: !is_attacker, victim: fighter, victim_index: fighter_index,
                                      xp_modifier: 1, drop_chance_modifier: 1});
                    if(fighters.filter(x => x.is_alive).length === 0) {
                        if(this.is_special_combat) {
                            this.clearAllAttackLoops();
                        } else {
                            finish_combat_round(this.is_special_combat);
                        }
                        return;
                    }
                } else {
                    update_displayed_health_of_fighter({fighter_index, is_attacker});
                }
            }
        }

        if(fainted) {
            if(target.tags.main_character) {
                kill_player({is_combat: true, killer: this.is_special_combat ? null : fighter.name});
                return;
            } else {
                this.defeatEnemy({killer: fighter, killer_index: fighter_index, killer_is_attacker: is_attacker, victim: target, victim_index: target_index,
                                  xp_modifier: target_count_xp_modifier, drop_chance_modifier: 1/target_count**0.6667, spell});
            }
        } else {
            if(!this.is_special_combat && target.tags.main_character) {
                update_displayed_health();
                update_displayed_health_of_fighter({fighter_index: target_index, is_attacker: !is_attacker});
            } else {
                update_displayed_health_of_fighter({fighter_index: target_index, is_attacker: !is_attacker});
            }
        }
    }

    /**
     * @description an enemy falls to the hero (their hit, or the thorns of their gear): its death message, the xp and loot, kill_target()
     * @param {Object} data
     * @param {Object} data.killer the one whose hit made it fall
     * @param {Number} data.killer_index
     * @param {Boolean} data.killer_is_attacker
     * @param {Object} data.victim
     * @param {Number} data.victim_index
     * @param {Number} data.xp_modifier
     * @param {Number} data.drop_chance_modifier
     * @param {Object} [data.spell] the spell that made it fall
     */
    defeatEnemy({killer, killer_index, killer_is_attacker, victim, victim_index, xp_modifier, drop_chance_modifier, spell = null}) {
        if(killer.tags.main_character) {
            const msg = victim.on_death(killer);
            if (msg) {
                do_effect_animation({fighter_index: victim_index, is_attacker: !killer_is_attacker, message: msg});
                log_message(msg, "hero_attacked");
            }
        }

        log_message(victim.name + " was defeated", "enemy_defeated");

        if(!this.is_special_combat && killer.tags.main_character && victim.get_loot) {
            add_xp_to_character(victim.xp_value * xp_modifier, true);

            let loot = victim.get_loot({drop_chance_modifier});
            //a gem of the enemy's class, now and then (see data/gems.js)
            const gem_id = roll_gem_drop({rank: victim.rank, drop_chance_modifier});
            if(gem_id) {
                loot.push({item_id: gem_id, count: 1});
            }
            if(loot.length > 0) {
                process_current_loot({loot_list: loot, is_combat: true});
                loot = loot.map(x => {return {item_key: item_templates[x.item_id].getInventoryKey(), count: x.count}});
                character.addToInventory(loot);
            }
        }

        kill_target({fighter_index: killer_index, target_index: victim_index, is_target_an_attacker: !killer_is_attacker, by_spell: spell?.id});
        this.clearAttackLoop({fighter_index: victim_index, is_attacker: !killer_is_attacker});
        if(has_trait(victim, "unnatural")) {
            this.updateUnnaturalPresence();
        }
    }

    /**
     * @description fire stops a regenerating creature's healing for its next few actions (B7, docs/bestiary.md): a fire spell's hit or a
     * Flame brand's (M6, docs/magic.md)
     * @param {Object} data
     * @param {Object} data.target
     * @param {Array} data.opponents the side of the target
     * @param {Boolean} data.is_attacker if the one hitting it is an attacker
     */
    searTarget({target, opponents, is_attacker}) {
        if(!has_trait(target, "regenerates")) {
            return;
        }
        if(!this.seared_actions.get(target)) {
            do_effect_animation({fighter_index: opponents.indexOf(target), is_attacker: !is_attacker, message: "Seared!"});
        }
        this.seared_actions.set(target, enemy_traits.regenerates.fire_stop_actions);
    }

    clearAllAttackLoops() {
        for(let i = 0; i < this.attackers; i++) {
            this.clearAttackLoop({fighter_index: i, is_attacker: true});
        }
        for(let i = 0; i < this.defenders; i++) {
            this.clearAttackLoop({fighter_index: i});
        }
    }

    clearAttackLoop({fighter_index, is_attacker}) {
        clearTimeout(
            (is_attacker ? this.#data.attackers : this.#data.defenders).attack_loops[fighter_index]
        );
    }

    /**
     * @description Recalculates attack speeds; resets attack loop for hero (if present), rescales for other fighters
     * @param {*} skip_persistence_xp_for_stance_change 
     * @returns 
     */
    resetCombatLoops(skip_persistence_xp_for_stance_change) {
        if(this.is_special_combat) {
            return;
        }


        let fastest_cooldown = [... this.#data.attackers.attack_cooldowns, ... this.#data.defenders.attack_cooldowns].sort((a,b) => a - b)[0];

        //scale all attacks to be not faster than 1 per second
        const cooldown_multiplier = fastest_cooldown < 1 ? 1/fastest_cooldown : 1;
            
        Object.keys(this.#data).forEach(fighter_type => {
            for(let i = 0; i < this.#data[fighter_type].attack_cooldowns.length; i++) {
                
                if(fighter_type === "attackers" && this.attackers[i].tags.main_character) {
                    this.setAttackLoop({fighter_index: i, is_attacker: true, base_cooldown: this.#data.attackers.attack_cooldowns[i], skip_persistence_xp_for_stance_change})
                }
                this.#data[fighter_type].attack_cooldowns[i] *= cooldown_multiplier;
            }
        });
    }

}

export default Combat;