"use strict";

/*
    rough model of hired workers for their balance (docs/workers.md, "Balance"): how fast they gather against the hero, what they cost,
    how long a crew takes for the raw materials of a tier, against the goals of the plan

    - a gathering activity has a time_period [slowest, fastest], a skill_required [bottom, top] and resources with a chance and an
      amount range; at a level, the place in the range m = clamp((level − bottom + 1)/(top − bottom + 1), 0, 1) interpolates the
      three geometrically, as get_gathering_efficiency() does, and a worker's time is × config.worker_time_multiplier
    - the hero is at the top of the range (m = 1), without Patience, tools or effects; the worker at the middle level of their grade's
      band at hire, and at the middle of their grade's potential band once grown (H2), without traits
    - the "right grade" of an activity is the one whose ratio at hire comes closest to the middle of the goal's range, among those that
      can work it (the band's top at least the bottom of the range)
    - units count every resource the workers may find (not the ones marked workers: false), at their expected chance and amount;
      the main resource is the one with the most units at the top
    - a day of work is the shift (config.worker_shift)

    goals (docs/workers.md):
    1. speed: for each activity, some candidates of its right grade gather 20–35% as fast as the hero at hire (the band's lowest
       level at most 35%, its highest at least 20%), for all but assumptions.speed_miss_share of the activities, and likewise 70–90% at
       their potential (the potential band's highest at least 70%, its lowest at most 90%), with medians in the ranges; the levels are
       drawn in the bands, so their middle is what a hire gives on average
    2. relief: a crew of three of the right grade gathers 75 ores (a plate vest) in at most 8 days at hire and 2 at potential (mining of
       raw metal only; the aeon crystals are counted apart, as 5 crystals in 3 days at potential)
    4. no money machine: the daily flow of one item that holds a region's saturation at the share is below a crew's output
    5. affordable: a crew of three of a class's grade costs at most two days of the hero's income at that class's frontier

    3. growth: a worker of each grade reaches their potential in 10 to 20 days of work on average (over the levels and potentials
       drawn in the bands), config.worker_level_minutes × config.worker_level_growth^(levels above the hire level) a level
    6. halls (H4): every hall of natives has, in its region, some activity of its skills whose right grade it offers; where natives of
       a hall can work an activity of their region, goals 1 and 2 count them, at × config.worker_native_time_multiplier

    runs in the browser (worker_balance_report() in the dev console, with get_worker_balance_data() in main.js) and in node, given the
    same data
*/

const default_worker_assumptions = {
    hire_ratio: [0.20, 0.35],
    speed_miss_share: 0.15,
    potential_ratio: [0.70, 0.90],
    crew: 3,
    vest_ores: 75,
    relief_days_at_hire: 8,
    relief_days_at_potential: 2,
    crystals_per_vest: 5,
    crystal_days_at_potential: 3,
    crystal_items: ["Aeon crystal"],
    kills_per_hour: 40,
    income_hours_per_day: 16,
    fee_days: 2,
    growth_days: [10, 20],
};

function slerp_values([from, to], t) {
    if(from <= 0 || to <= 0) {
        return from + (to - from) * t;
    }
    return from * (to / from) ** t;
}

function get_range_modifier(level, [bottom, top]) {
    return Math.min(1, Math.max(0, (level - bottom + 1) / (top - bottom + 1)));
}

/**
 * @param {Object} activity {time_period, skill_required, resources: [{name, chance, ammount, workers}]}
 * @param {Number} modifier the place in the skill range, 0 to 1
 * @param {Number} time_multiplier
 * @returns {Object} {time, units: {name: per attempt}, total: units per attempt, per_minute}
 */
function get_gathering_rate(activity, modifier, time_multiplier = 1) {
    const time = Math.max(1, Math.floor(slerp_values(activity.time_period, modifier) * time_multiplier));
    const units = {};
    activity.resources.filter(resource => resource.workers !== false).forEach(resource => {
        const chance = slerp_values(resource.chance, modifier);
        const min = Math.round(slerp_values([resource.ammount[0][0], resource.ammount[1][0]], modifier));
        const max = Math.round(slerp_values([resource.ammount[0][1], resource.ammount[1][1]], modifier));
        units[resource.name] = (units[resource.name] || 0) + chance * (min + max) / 2;
    });
    const total = Object.values(units).reduce((sum, value) => sum + value, 0);
    return {time, units, total, per_minute: total / time};
}

/**
 * @param {Object} data from get_worker_balance_data(): {activities, config, values, income_per_kill, saturation}
 * @param {Object} [assumptions]
 * @returns {Object} {rows, grades, goals, lines}
 */
function build_worker_balance_report(data, assumptions = {}) {
    const a = {...default_worker_assumptions, ...assumptions};
    const config = data.config;
    const grades = config.worker_grades;
    const shift_minutes = ((config.worker_shift.to - config.worker_shift.from + 24) % 24 || 24) * 60;
    const share = config.worker_piece_share;
    const target = (a.hire_ratio[0] + a.hire_ratio[1]) / 2;

    const halls = data.halls || [];
    const rows = data.activities.map(activity => {
        const hero = get_gathering_rate(activity, 1);
        //natives of the activity's region with its skill (H4) work it faster
        const native = halls.some(hall => hall.natives && hall.region === activity.region && hall.skills.includes(activity.skill));
        const time_multiplier = config.worker_time_multiplier * (native ? (config.worker_native_time_multiplier || 1) : 1);
        const main = Object.keys(hero.units).sort((x, y) => hero.units[y] - hero.units[x])[0];
        const options = grades.map(grade => {
            const [low, high] = config.worker_grade_levels[grade];
            if(high < activity.skill_required[0]) {
                return null;
            }
            const middle = (low + high) / 2;
            const rate_at = level => get_gathering_rate(activity, get_range_modifier(level, activity.skill_required), time_multiplier);
            const at_hire = rate_at(middle);
            //the potential: the middle of the grade's potential band, or the top of the hire band without one
            const potential_band = config.worker_grade_potentials?.[grade] || [high, high];
            const potential = (Math.max(low, potential_band[0]) + potential_band[1]) / 2;
            const at_potential = rate_at(potential);
            return {
                grade, middle, high, potential,
                hire_ratio: at_hire.per_minute / hero.per_minute,
                lowest_ratio: rate_at(low).per_minute / hero.per_minute,
                highest_ratio: rate_at(high).per_minute / hero.per_minute,
                potential_ratio: at_potential.per_minute / hero.per_minute,
                lowest_potential_ratio: rate_at(Math.max(low, potential_band[0])).per_minute / hero.per_minute,
                highest_potential_ratio: rate_at(potential_band[1]).per_minute / hero.per_minute,
                hire_main_per_day: (at_hire.units[main] || 0) / at_hire.time * shift_minutes,
                potential_main_per_day: (at_potential.units[main] || 0) / at_potential.time * shift_minutes,
                hire_units_per_day: at_hire.per_minute * shift_minutes,
                piecework_per_day: Object.keys(at_hire.units).reduce((sum, name) => sum + at_hire.units[name] / at_hire.time * shift_minutes * share * (data.values[name] || 0), 0),
            };
        }).filter(Boolean);
        const best = options.reduce((chosen, option) => !chosen || Math.abs(option.hire_ratio - target) < Math.abs(chosen.hire_ratio - target) ? option : chosen, null);
        const is_ore = activity.main_material_type?.[main] === "raw metal" || activity.resources.find(resource => resource.name === main)?.material_type === "raw metal";
        const is_crystal = a.crystal_items.includes(main);
        const relief = best && (is_ore || is_crystal) ? {
            units: is_crystal ? a.crystals_per_vest : a.vest_ores,
            at_hire: (is_crystal ? a.crystals_per_vest : a.vest_ores) / (a.crew * best.hire_main_per_day),
            at_potential: (is_crystal ? a.crystals_per_vest : a.vest_ores) / (a.crew * best.potential_main_per_day),
            limit_hire: is_crystal ? Infinity : a.relief_days_at_hire,
            limit_potential: is_crystal ? a.crystal_days_at_potential : a.relief_days_at_potential,
        } : null;
        return {location: activity.location, region: activity.region, id: activity.id, skill: activity.skill, range: activity.skill_required, main, best,
                options, relief, native, hero_per_day: hero.per_minute * shift_minutes};
    });

    //goal 1: speed
    const workable = rows.filter(row => row.best);
    const speed_misses = workable.filter(row => row.best.highest_ratio < a.hire_ratio[0] || row.best.lowest_ratio > a.hire_ratio[1]);
    const median_hire_ratio = workable.map(row => row.best.hire_ratio).sort((x, y) => x - y)[Math.floor(workable.length / 2)] || 0;
    const potential_misses = workable.filter(row => row.best.highest_potential_ratio < a.potential_ratio[0] || row.best.lowest_potential_ratio > a.potential_ratio[1]);
    const median_potential_ratio = workable.map(row => row.best.potential_ratio).sort((x, y) => x - y)[Math.floor(workable.length / 2)] || 0;
    //goal 3: growth, the mean days of work to the potential over the levels and potentials drawn
    const growth = grades.map(grade => {
        const [low, high] = config.worker_grade_levels[grade];
        const [potential_low, potential_high] = config.worker_grade_potentials?.[grade] || [high, high];
        let total = 0;
        let count = 0;
        for(let level = low; level <= high; level++) {
            for(let drawn = potential_low; drawn <= potential_high; drawn++) {
                const potential = Math.min(config.worker_max_level || Infinity, Math.max(level, drawn));
                let minutes = 0;
                for(let above = 0; above < potential - level; above++) {
                    minutes += Math.round((config.worker_level_minutes || 0) * (config.worker_level_growth || 1) ** above);
                }
                total += minutes / shift_minutes;
                count++;
            }
        }
        const days = count ? total / count : 0;
        return {grade, days, ok: days >= a.growth_days[0] && days <= a.growth_days[1]};
    });
    //goal 2: relief
    const relief_rows = rows.filter(row => row.relief);
    //at potential only once there are potentials (H2)
    const relief_misses = relief_rows.filter(row => row.relief.at_hire > row.relief.limit_hire
                                                 || (config.worker_grade_potentials && row.relief.at_potential > row.relief.limit_potential));
    //goal 4: the flow that holds the saturation where the price falls to the share
    const saturation = data.saturation;
    const break_even_flow = saturation.trickle * saturation.param * (1 / share - 1) + saturation.flat;
    const crew_outputs = workable.map(row => a.crew * row.best.hire_units_per_day).sort((x, y) => x - y);
    const median_crew_output = crew_outputs[Math.floor(crew_outputs.length / 2)] || 0;
    //goal 5: fees against the income at each class's frontier
    const fees = grades.map((grade, index) => {
        const income = (data.income_per_kill[grade] || 0) * a.kills_per_hour * a.income_hours_per_day;
        const crew_fee = a.crew * config.worker_hiring_fees[grade];
        return {grade, crew_fee, daily_income: income, days: income ? crew_fee / income : Infinity, ok: income > 0 && crew_fee <= a.fee_days * income};
    });

    //goal 6: the halls of natives serve their region
    const hall_rows = halls.filter(hall => hall.natives).map(hall => {
        const from = grades.indexOf(hall.grades.from);
        const to = grades.indexOf(hall.grades.to);
        const top = config.worker_grade_levels[hall.grades.to][1];
        const own = rows.filter(row => row.region === hall.region && hall.skills.includes(row.skill) && row.range[0] <= top);
        const fitting = own.filter(row => row.best && grades.indexOf(row.best.grade) >= from && grades.indexOf(row.best.grade) <= to);
        return {id: hall.id, grades: `${hall.grades.from}–${hall.grades.to}`, skills: hall.skills, workable: own.length, fitting: fitting.length, ok: fitting.length > 0,
                activities: own.map(row => `${row.location}/${row.id} ${row.best?.grade || "-"}`)};
    });

    const goals = {
        speed: {ok: speed_misses.length <= a.speed_miss_share * workable.length && median_hire_ratio >= a.hire_ratio[0] && median_hire_ratio <= a.hire_ratio[1],
                misses: speed_misses.map(row => `${row.location}/${row.id} ${row.best.grade} ${Math.round(100 * row.best.lowest_ratio)}–${Math.round(100 * row.best.highest_ratio)}%`),
                checked: workable.length, median_hire_ratio},
        potential: {ok: !config.worker_grade_potentials || (potential_misses.length <= a.speed_miss_share * workable.length
                                                           && median_potential_ratio >= a.potential_ratio[0] && median_potential_ratio <= a.potential_ratio[1]),
                    misses: potential_misses.map(row => `${row.location}/${row.id} ${row.best.grade} ${Math.round(100 * row.best.lowest_potential_ratio)}–${Math.round(100 * row.best.highest_potential_ratio)}%`),
                    checked: workable.length, median_potential_ratio},
        growth: {ok: !config.worker_grade_potentials || growth.every(entry => entry.ok), grades: growth},
        relief: {ok: relief_misses.length === 0, misses: relief_misses.map(row => `${row.location}/${row.id} ${row.best.grade} ${row.relief.at_hire.toFixed(1)}/${row.relief.at_potential.toFixed(1)} days`),
                 checked: relief_rows.length},
        money_machine: {ok: break_even_flow < median_crew_output, break_even_flow, median_crew_output},
        fees: {ok: fees.every(fee => fee.ok), fees},
        halls: {ok: hall_rows.every(row => row.ok), halls: hall_rows, misses: hall_rows.filter(row => !row.ok).map(row => row.id)},
    };

    const pct = value => `${Math.round(100 * value)}%`;
    const lines = [];
    lines.push(`Hired workers: ${rows.length} gathering activities, ${workable.length} workable, shift ${shift_minutes / 60} h, piece share ${pct(share)}`);
    lines.push(`Goal 1, speed at hire (${pct(a.hire_ratio[0])}–${pct(a.hire_ratio[1])} of the hero at the top, median ${pct(median_hire_ratio)}): `
             + `${speed_misses.length} of ${workable.length} activities without such candidates of their grade${speed_misses.length ? ` (${goals.speed.misses.join(", ")})` : ""}: ${goals.speed.ok ? "holds" : "fails"}`);
    lines.push(`Goal 1, speed at potential (${pct(a.potential_ratio[0])}–${pct(a.potential_ratio[1])}, median ${pct(median_potential_ratio)}): `
             + (config.worker_grade_potentials ? `${potential_misses.length} of ${workable.length} activities without such candidates of their grade`
                                                 + `${potential_misses.length ? ` (${goals.potential.misses.join(", ")})` : ""}: ${goals.potential.ok ? "holds" : "fails"}` : "no potentials"));
    lines.push(`Goal 2, relief (${a.crew} workers, ${a.vest_ores} ores in ${a.relief_days_at_hire} days at hire, ${a.relief_days_at_potential} at potential): ${goals.relief.ok ? "holds" : `${relief_misses.length} misses (${goals.relief.misses.join(", ")})`} of ${relief_rows.length}`);
    lines.push(`Goal 3, growth to the potential (${a.growth_days[0]}–${a.growth_days[1]} days of work): ${growth.map(entry => `${entry.grade} ${entry.days.toFixed(1)} d`).join(", ")}: ${goals.growth.ok ? "holds" : "fails"}`);
    lines.push(`Goal 4, no money machine: ${break_even_flow.toFixed(1)} units a day hold the price at the share; a crew's median output ${median_crew_output.toFixed(1)}: ${goals.money_machine.ok ? "holds" : "fails"}`);
    lines.push(`Goal 5, fees: ${fees.map(fee => `${fee.grade} ${fee.days.toFixed(2)} d`).join(", ")}: ${goals.fees.ok ? "holds" : "fails"}`);
    lines.push(`Goal 6, halls of natives with work of their grades in their region: ${hall_rows.filter(row => row.ok).length} of ${hall_rows.length}`
             + `${goals.halls.misses.length ? ` (misses: ${goals.halls.misses.join(", ")})` : ""}: ${goals.halls.ok ? "holds" : "fails"}`);
    hall_rows.forEach(row => {
        lines.push(`  ${row.id} (${row.grades}, ${row.skills.join(", ")}): ${row.workable} activities, ${row.fitting} of its grades: ${row.activities.join(", ")}`);
    });
    lines.push("");
    lines.push("activity | range | grade | at hire (band) | at potential | crew days (hire/potential)");
    rows.forEach(row => {
        if(!row.best) {
            lines.push(`${row.location}/${row.id} | ${row.range.join("–")} | none`);
            return;
        }
        lines.push(`${row.location}/${row.id}${row.native ? " (natives)" : ""} | ${row.range.join("–")} | ${row.best.grade} | ${pct(row.best.hire_ratio)} (${pct(row.best.lowest_ratio)}–${pct(row.best.highest_ratio)}) | ${pct(row.best.potential_ratio)}`
                 + (row.relief ? ` | ${row.relief.at_hire.toFixed(1)}/${row.relief.at_potential.toFixed(1)}` : ""));
    });
    return {rows, goals, fees, halls: hall_rows, lines, assumptions: a};
}

export { default_worker_assumptions, build_worker_balance_report, get_gathering_rate, get_range_modifier };
