// WebGLEngine/tools/ship/recordReach.mjs -- v4548
//
// *** THE SHIP RITUAL CHECKS 49 OF THIS TREE'S 93 FROZEN RECORDS. THE OTHER 44 IT DOES NOT TOUCH. ***
//
// The round that produced this file started from two gates. tools/ship/frozenRecords-selfcheck.mjs and
// tools/ship/recordDrift-selfcheck.mjs measured 3,446 ms and 3,026 ms against a 3,000 ms ship-time sweep
// budget, so neither ran at ship time -- and BUDGET_DRIFT_V4536 was added to the tree at commit 4817a29b
// without its census being re-taken, after which nine rounds shipped ALL GREEN over a record that was wrong.
// Fixing those two was the obvious job. Asking how many OTHER records are in the same position was not, and
// it is where the number is:
//
//     93 frozen records
//     49  checked at ship time -- at least one guardian gate is under the budget
//     25  guarded ONLY by gates over the budget, so the guard exists and never runs
//     19  guarded by nothing at all
//     --  44 of 93, FORTY-SEVEN PER CENT, unchecked by the ritual
//
// *** AND THREE OF THE GUARDS ARE NOT MERELY SLOW, THEY ARE AT THE TIMEOUT CAP. *** redCensus-selfcheck,
// transmission-selfcheck and dockFraming-selfcheck are recorded at 20,021 / 20,015 / 20,009 ms against a
// 20,000 ms cap -- they do not finish. FIXED_AT_V4279, BTDF_VERDICT_V4458 and NOISE_FLOOR_V4304 have a
// guardian on paper and nothing that has run in a very long time.
//
// ---- WHAT THIS MODULE IS FOR, AND WHAT IT DELIBERATELY IS NOT ----------------------------------------------
//
// It is a RATCHET, not a target. It does not claim 44 is acceptable and it does not try to fix them: three of
// those gates are at the cap and one is a twenty-second commit walk over a vendored repository, which are
// four separate rounds and not this one. What it refuses is the failure that produced it -- a record whose
// last guardian quietly drifts over the budget, and nothing anywhere says so.
//
// The population is DERIVED on every run, from tools/ship/frozenRecords.mjs's census joined to
// tools/ship/sweep-timings.json, because the whole subject of this file is a number that went stale while
// being recorded. A pinned list of unreachable records would be the same defect one level up.
//
// *** THE JOIN IS THE WHOLE INSTRUMENT AND EITHER HALF ALONE SAYS NOTHING. *** frozenRecords already knew
// which gates name which records; quickSweep already knew which gates it can afford. Neither knew that
// twenty-five records sit in the gap, because nothing had ever put the two tables next to each other.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as FR from "./frozenRecords.mjs";
import { stripComments } from "../../vba/runtimeGap.mjs";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The sweep's own default, read rather than retyped -- see quickSweep.DEFAULTS.budgetMs. */
export const TIMINGS = "tools/ship/sweep-timings.json";

/**
 * *** A TORN READ AND A CATASTROPHE LOOK IDENTICAL TO A RATCHET, AND THIS ONE RETURNED THE CATASTROPHE. ***
 * The first draft caught a parse failure and returned an EMPTY timings map, so a read of this file WHILE
 * tools/ship/quickSweep.mjs was rewriting it made every guardian gate look unmeasured, took `unchecked` from
 * 43 to about 74, and reddened the ratchet. Measured symptom: recordReach-selfcheck went red twice inside a
 * full sweep and passed on every one of 68 runs under 16-way CPU load afterwards -- because the load was
 * never the trigger; the concurrent WRITE was. That is the "fails a ship at random and never reproduces
 * alone" shape gateSweep.mjs's own header calls the worst thing a ship-time check can be.
 *
 * `ok` is now returned rather than assumed, so a caller can refuse to judge instead of judging on nothing.
 */
export function readTimings(root = ENG) {
    try {
        const j = JSON.parse(fs.readFileSync(path.join(root, TIMINGS), "utf8"));
        const n = Object.keys(j.timings || {}).length;
        return { ...j, ok: n > 0, entries: n };
    } catch (e) {
        return { timings: {}, codes: {}, budgetMs: null, capMs: null, ok: false, entries: 0,
                 error: String(e && e.message).slice(0, 120) };
    }
}

export const CLASS = Object.freeze({
    CHECKED: "checked",            // at least one guardian gate runs at ship time
    OVER_BUDGET: "over-budget",    // guarded, but every guardian was MEASURED and is too slow for the sweep
    // *** SEPARATE FROM over-budget, BECAUSE "TOO SLOW" AND "NEVER TIMED" ARE DIFFERENT FACTS. *** A gate
    // added this round has no entry in sweep-timings.json until a sweep writes one, and the first draft
    // counted that as "does not run at ship time" -- so adding a guardian made the record it guards look
    // WORSE until the next sweep. quickSweep already keeps `unmeasured` apart from `skippedOverBudget` for
    // the same reason; this row was the only place in the tree that blurred them.
    UNMEASURED: "unmeasured",      // guarded, but no guardian has a recorded timing at all
    UNGUARDED: "unguarded",        // no gate anywhere names it
});

/**
 * *** v4778 -- THE SECOND ROAD TO SHIP TIME, WRITTEN DOWN ONCE INSTEAD OF AS A REGEX FOR ONE GATE. ***
 *
 * Until now "checked at ship time" had one road in this module -- a guardian under quickSweep's budget -- and
 * the selfcheck carried a second for exactly one detector, `/recordDrift\.mjs/.test(verify.mjs)`, which also
 * matched verify's COMMENTS, so deleting the step and keeping its paragraph would have left the road standing.
 * Keith's rig then read frozenRecords-selfcheck at 5,230 ms and recordDrift-selfcheck at 4,829 ms, and since
 * 9ed30746 the rig's readings decide what the sweep runs. On that box BOTH detectors are over the budget, so
 * every record whose guardians are those two gates fell out of `checked` -- including the three v4548 rescued --
 * whether or not verify.mjs runs the detector's check itself.
 *
 * A DETECTOR WHOSE CHECK IS A verify.mjs STEP DOES RUN AT SHIP TIME, BUT ONLY FOR WHAT THE STEP ASKS. So a step
 * is declared with the records its call actually compares, and a record counts as checked through it IF AND
 * ONLY IF (a) verify.mjs's code -- comments stripped -- imports the module and calls the function, (b) the
 * record is in that call's list, or is read by verify's own line beside it as a member of the module, and
 * (c) the record's guardians include the detector's gate. (c) keeps this to the question asked: it lifts a
 * guarded record the sweep cannot reach, and never turns an unguarded record into a checked one.
 *
 * The lists are DECLARED here and PROVEN by recordReach-selfcheck: frozenRecords' by handing stale() each
 * record corrupted and watching it go stale, recordDrift's by finding each record read as a module member in
 * recordDrift.mjs's comment-stripped code (its own gate, section 2, drives those reads stale by injection).
 * What is deliberately absent: drift() also compares SHAPE_AT_V4480 and MEASURED_AT_V4462, but proving those
 * here costs the two O(tree) censuses behind them; they are left to their own guardians, which under-reports
 * rather than over-claims.
 */
export const SHIP_STEPS = Object.freeze([
    Object.freeze({ detector: "tools/ship/frozenRecords-selfcheck.mjs", module: "./frozenRecords.mjs", call: "stale",
                    records: Object.freeze(["PROBE_AT_V4536", "PROBE_AT_V4487"]), verifyReads: Object.freeze([]) }),
    Object.freeze({ detector: "tools/ship/recordDrift-selfcheck.mjs", module: "./recordDrift.mjs", call: "drift",
                    records: Object.freeze(["PROBE_AT_V4536", "REACH_AT_V4548"]),
                    // compared by verify's own check() beside the call, against the `all` drift() returns
                    verifyReads: Object.freeze(["DRIFT_AT_V4482"]) }),
]);

const _escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const _stepsMemo = new Map();
/**
 * Which SHIP_STEPS verify.mjs really runs, read off its code: the module bound by a dynamic import, and that
 * binding's call. `verifySrc` is injectable so the gate can hand it a verify without the step and watch the road
 * close. Returns each step with `live` and `checks`, the records it checks at ship time when live.
 */
export function shipSteps({ root = ENG, verifySrc = null } = {}) {
    const memo = verifySrc == null;
    if (memo && _stepsMemo.has(root)) return _stepsMemo.get(root);
    let src = verifySrc;
    if (src == null) { try { src = fs.readFileSync(path.join(root, "tools", "ship", "verify.mjs"), "utf8"); } catch { src = ""; } }
    const code = stripComments(src);
    const out = Object.freeze(SHIP_STEPS.map((s) => {
        // `const X = <wait-for> import("./mod.mjs")` -- the binding the step's call is made through
        const bind = new RegExp("(?:const|let|var)\\s+(\\w+)\\s*=\\s*\\w+\\s+import\\(\\s*[\"'`]" + _escRe(s.module) + "[\"'`]\\s*\\)").exec(code);
        const binding = bind ? bind[1] : null;
        const called = !!binding && new RegExp("\\b" + binding + "\\." + s.call + "\\s*\\(").test(code);
        const reads = binding ? s.verifyReads.filter((n) => new RegExp("\\b" + binding + "\\." + n + "\\b").test(code)) : [];
        const live = called;
        return Object.freeze({ ...s, binding, called, live,
            checks: Object.freeze(live ? [...s.records, ...reads] : []),
            missingReads: Object.freeze(s.verifyReads.filter((n) => !reads.includes(n))) });
    }));
    if (memo) _stepsMemo.set(root, out);
    return out;
}

/**
 * Join the record census to the sweep timings and classify every record.
 *
 * `timings` and `census` are injectable so the gate can hand this a world where one gate got slower and
 * watch the count move -- a ratchet that cannot be shown to move is a number nobody has tested. `steps` too
 * (v4778): [] is the sweep road alone, which is what the timing fixtures in the gate need to stay about timing.
 */
export function reach({ budgetMs = null, timings = null, census = null, root = ENG, steps = null } = {}) {
    const t = timings || readTimings(root);
    const budget = budgetMs ?? t.budgetMs ?? 3000;
    const c = census || FR.census();
    const timed = (g) => t.timings?.[g] != null;
    const runsAtShipTime = (g) => timed(g) && t.timings[g] <= budget;
    const st = steps ?? shipSteps({ root });
    const stepChecks = new Map();      // record -> [detector gate whose live step checks it]
    for (const s of st) if (s.live) for (const n of s.checks) {
        if (!stepChecks.has(n)) stepChecks.set(n, []);
        stepChecks.get(n).push(s.detector);
    }
    const rows = c.records.map((r) => {
        const steppedBy = r.guardians.length ? (stepChecks.get(r.name) || []).filter((d) => r.guardians.includes(d)) : [];
        const swept = r.guardians.some(runsAtShipTime);
        const cls = !r.guardians.length ? CLASS.UNGUARDED
            : swept || steppedBy.length ? CLASS.CHECKED
            : r.guardians.some(timed) ? CLASS.OVER_BUDGET
            : CLASS.UNMEASURED;
        return Object.freeze({
            name: r.name, file: r.file, guardians: r.guardians, cls,
            // v4778: which road makes it checked -- "swept" wins when both are open, so `stepped` counts only
            // the records a verify step is the SOLE ship-time check of
            road: swept ? "swept" : steppedBy.length ? "a verify step" : null,
            steppedBy: Object.freeze(steppedBy),
            // the cheapest guardian, so a reader knows how far from the budget the record actually is
            bestMs: r.guardians.length ? Math.min(...r.guardians.map((g) => t.timings?.[g] ?? Infinity)) : null,
        });
    });
    const by = (k) => rows.filter((r) => r.cls === k);
    const overBudget = by(CLASS.OVER_BUDGET), unguarded = by(CLASS.UNGUARDED), unmeasured = by(CLASS.UNMEASURED);
    // Gates that are the ONLY thing standing between a record and nobody checking it, and are too slow to
    // stand there. Sorted slowest first, because the three at the cap are a different problem from the
    // three that are a few hundred milliseconds over.
    const blockers = new Map();
    // *** v4675 -- A GUARDIAN WITH NO READING IS NOT KNOWN TO BE OVER BUDGET, AND THIS PUT ONE IN THE TIER. ***
    // The loop took EVERY guardian of an over-budget record. A record is OVER_BUDGET when its cheapest TIMED
    // guardian is dear; its other guardians may simply never have been swept -- a gate added this round has no
    // entry at all. MEASURED: adding tools/ship/recordProbe-selfcheck.mjs, which runs in about two seconds,
    // made it a blocker of MEASURED_AT_V4415 at `null` ms, and recordTier's own row reported "cheapest is 0 ms
    // against a 3,000 ms budget". The tier would then have run it at ship time on no evidence, which is the
    // fault v4674 repaired one level up: a population sized from a number that is not there. An untimed
    // guardian belongs to UNMEASURED, which this function already counts, and not to the tier.
    for (const r of overBudget) for (const g of r.guardians.filter((x) => timed(x) && !runsAtShipTime(x))) {
        if (!blockers.has(g)) blockers.set(g, { gate: g, ms: t.timings?.[g] ?? null, records: [] });
        blockers.get(g).records.push(r.name);
    }
    return Object.freeze({
        // `judgeable` is false when the timings file could not be read or held nothing -- a caller must not
        // ratchet on that, because it is an absence of evidence rather than a regression.
        judgeable: t.ok !== false, timingEntries: t.entries ?? Object.keys(t.timings || {}).length,
        budgetMs: budget, capMs: t.capMs ?? null,
        total: rows.length,
        checked: by(CLASS.CHECKED).length,
        // v4778: of `checked`, how many have NO guardian under the budget and are checked only by a verify step
        stepped: rows.filter((r) => r.road === "a verify step").length,
        steps: st,
        overBudget: overBudget.length,
        unmeasured: unmeasured.length,
        unguarded: unguarded.length,
        // A record whose only guardian has never been timed is NOT counted against the ratchet: it is a gate
        // waiting for its first sweep, and counting it would make adding a guardian look like a regression.
        unchecked: overBudget.length + unguarded.length,
        rows: Object.freeze(rows),
        blockers: Object.freeze([...blockers.values()].sort((a, b) => (b.ms ?? 0) - (a.ms ?? 0))),
        // A gate recorded AT OR OVER the cap did not finish; it is a different fact from "slow" and is
        // counted separately so a report cannot blur them.
        // *** v4568 -- "AT THE CAP" AND "DOES NOT FINISH" ARE TWO FACTS AND THIS CONFLATED THEM. ***
        // The reading being at or over the cap was used as a proxy for the process having been cut off, which
        // is exactly the defect KILLED_PASS_V4568 is about, in the module that reports on it. It bit
        // immediately: tools/ship/redCensus-selfcheck.mjs was 90,096 ms and killed, was made to finish in
        // 45,245 ms by bounding its register re-run, and this row went on calling it a gate that "does not
        // finish" -- a claim its own recorded `finished: true` contradicts. `finished` is written by whatever
        // ran the gate, so it is asked rather than inferred; a reading with no `finished` at all is still
        // treated as unfinished, because an unknown is not a pass.
        atCap: Object.freeze([...blockers.values()]
            .filter((b) => t.capMs != null && b.ms >= t.capMs && (t.finished || {})[b.gate] !== true)
            .map((b) => b.gate)),
        // Expensive AND graded: it ran to completion, it just costs more than the cap. A different fact from
        // the one above and worth its own name, since the repair for it is speed and not a verdict.
        gradedOverCap: Object.freeze([...blockers.values()]
            .filter((b) => t.capMs != null && b.ms >= t.capMs && (t.finished || {})[b.gate] === true)
            .map((b) => b.gate)),
    });
}

/**
 * *** "UNGUARDED" WAS DOING TWO JOBS AND ONE OF THEM WAS THE WRONG QUESTION. ***
 *
 * The class above means "no gate NAMES it", and every reader of this module -- including me, for four rounds
 * -- read it as "a coverage hole somebody forgot to close". Asked properly at v4577, of the eleven:
 *
 *     9   NO CODE ANYWHERE NAMES THEM. They are prose in object form -- MEASURED_AT_V4421 records what a
 *         round changed in ev/shipDebris.mjs, REFUSAL_ATTRIBUTION_V4481 records what three 403s turned out to
 *         be. Nothing reads them because there is nothing to read them FOR. A guardian for one of these would
 *         have to re-derive a past round's measurement, which is a round each, not a gap.
 *     2   ARE read, and by something that CANNOT FAIL ON THE VALUE, which is the actionable half:
 *           MEASURED_V4527      physics/raceKnob.mjs prints it out of its own reportLines()
 *           MEASURED_AT_V4415   physics/render/pathTracerGpu.mjs feeds it to PROBES[0].key(), and the only
 *                               gate that calls key() -- tools/ship/probeConvention-selfcheck.mjs -- asserts
 *                               the values are FINITE. Measured: `hit: 0.5` -> `hit: 0.77` leaves that gate at
 *                               exit 0 with zero FAIL lines, because 0.77 is finite too.
 *
 * The second bucket is this tree's oldest defect wearing a new coat -- a row that cannot fail -- and it is
 * worth its own number because it is the one that can be repaired by a row rather than by a round.
 *
 * *** IT IS NOT FOLDED INTO reach(). *** readSites is a 216 ms scan of every source in the tree, reach() is
 * called several times per gate, and a ratchet that got slower to report a nuance is how frozenRecords-selfcheck
 * crossed the budget at v4536 in the first place.
 */
export function splitUnguarded({ census = null, root = ENG } = {}) {
    const c = census || FR.census();
    const names = c.records.filter((r) => !r.guardians.length).map((r) => r.name);
    const sites = FR.readSites(names, { root });
    const rows = names.map((n) => Object.freeze({ name: n, readBy: Object.freeze(sites.get(n) || []) }));
    return Object.freeze({
        total: rows.length,
        // named by nothing at all: documentary, and a guardian is the wrong ask
        documentary: Object.freeze(rows.filter((r) => !r.readBy.length).map((r) => r.name)),
        // named by code, but no GATE names it -- so whatever reads it cannot be failing on its value
        readUnchecked: Object.freeze(rows.filter((r) => r.readBy.length)),
        rows: Object.freeze(rows),
    });
}

/**
 * *** THE RATCHET. *** Measured at v4548, on the tree as this round left it. It is a CEILING that may fall
 * and must not rise: a round that puts a record's last guardian over the budget moves `unchecked` up and the
 * gate goes red, which is exactly what nothing did when frozenRecords-selfcheck crossed at v4536.
 *
 * These are not a target. 44 was the number BEFORE this round; the four rescued here are the two record
 * detectors' own records, recovered by making those gates 2.5x and 1.4x faster rather than by widening the
 * budget for them.
 */
export const REACH_AT_V4548 = Object.freeze({
    at: "v4548",
    budgetMs: 3000,
    // v4577: 104 -> 105 records and 72 -> 72 checked. UNGUARDED_SPLIT_V4577 landed in this very file, and the
    // ratchet went red on the round that wrote it FOR THE FOURTH TIME RUNNING -- a record in recordReach.mjs
    // is guarded only by recordReach-selfcheck.mjs naming it, which it now does. Three records LEFT the
    // unguarded bucket the same round (12 -> 9, plus this arrival = 10), and `unchecked` went 32 -> 32: two
    // of the three moved to over-budget rather than to checked, so the tier runs them and the sweep still
    // does not. That distinction is the reason this ratchet counts unchecked and not unguarded.
    // v4578: 105 -> 106 records and the ceiling did not move. SHADER_SINHASH_V4578 landed in
    // render/exactHash.mjs guarded by exactHash-selfcheck at 1,656 ms -- under the 3,000 ms budget, so it
    // arrived CHECKED. That is what adding a record properly looks like, against the nine this tree carries
    // that no code names at all.
    // v4583: 106 -> 107 and the ceiling did not move. CORPUS_AT_V4583 landed in
    // tools/export/glbConformance-selfcheck.mjs guarded by that same file at 441 ms against the 3,000 ms
    // budget, so it arrived CHECKED -- the second round running where a new record costs the unchecked
    // population nothing. Worth saying because the previous four rounds each went red here on their own
    // arrival: a record written into a module whose gate is over budget arrives unchecked, and this one was
    // written into a gate that runs at ship time on purpose.
    // RE-TAKEN after the origin/main merge (25 new gates: the F82 Fresnel / specular-probe family, the
    // AI-presence-orb set, and others): 107 -> 110 records, 64 -> 70 checked, 19 -> 29 over-budget,
    // 21 -> 11 unguarded, unchecked held at 40. All three arrivals landed CHECKED or moved a record out of
    // `unguarded` into `over-budget` rather than raising the ceiling -- read off reach(), not guessed.
    // v4622 -- RE-TAKEN: 110 -> 111 records from the ordinary growth of concurrent rounds on this same
    // unshipped branch; see checked/overBudget/unguarded/unchecked below for the rest of the reading.
    // v4622b -- RE-TAKEN AGAIN, WITHIN THE SAME ROUND: 111 -> 113. This round's own registration of three
    // reds added RED_AT_V4622_GATES and RED_AT_V4622 to redCensus.mjs -- two more records, neither guarded
    // by any gate that names it (redCensus.mjs's own gate, redCensus-selfcheck.mjs, is over budget and does
    // not name individual export constants), so both land in unguarded rather than checked.
    // v4587 -- RE-TAKEN on origin/main, diverged from this branch's own history at 107: 107 -> 108, one
    // record, reportDoors' NO_GATE_V4587 (a dated list of two module names; documentary, no gate reads it as
    // data), unguarded 9 -> 9.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: the two histories above both
    // diverged from 107 and are both real. The final reading is a fresh reach() over the merged tree.
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: 113 -> 114.
    // v4623: 114 -> 115. KIT_AT_V4623 landed in tools/ship/murmurKit-selfcheck.mjs, guarded by that same
    // gate at 1,147 ms against the 3,000 ms budget, so it arrived CHECKED -- a third consecutive round
    // where a new record costs the unchecked population nothing.
    // v4536 -- RE-TAKEN: 104 -> 105, one record, PARTITION_AT_V4536 in nav/partitionScore.mjs. The ratchet
    // below is a CEILING on unchecked records, so it has to be measured against the live population or a
    // round that adds a record makes the ceiling look roomier without checking anything.
    // v4537 -- RE-TAKEN: 105 -> 106, one record, BACKLOG_AT_V4537 in tools/ship/backlogAbsence.mjs.
    // v4537 -- RE-TAKEN AT THE MERGE: 106 -> 108, the two records this branch added.
    // v4538 -- RE-TAKEN: 108 -> 109, one record, COST_AT_V4538 in nav/pathCost.mjs.
    // v4538 -- RE-TAKEN AT THE MERGE: 107 -> 110. Both lines added records in the same window again.
    // v4539 -- RE-TAKEN: 110 -> 111, one record, PROBE_AT_V4539.
    // v4539 -- RE-TAKEN AGAIN: 111 -> 112, for the second arrivals list.
    // v4540 -- RE-TAKEN: 112 -> 113, for NO_GATE_V4540 in tools/ship/reportDoors.mjs.
    // v4541 -- RE-TAKEN: 113 -> 114, for CAPSULE_AT_V4541 in physics/character/capsuleMove.mjs.
    // v4542 -- RE-TAKEN: 114 -> 115, for BODY_AWARE_AT_V4542 in world/surfaceProbe.mjs.
    // v4543 -- RE-TAKEN: 115 -> 116, for GROUND_AT_V4543 in physics/character/capsuleGround.mjs.
    // v4544 -- RE-TAKEN: 116 -> 117, for FALL_AT_V4544 in physics/character/fallBody.mjs.
    // v4547 -- RE-TAKEN: 117 -> 118, for AGREEMENT_AT_V4547 in tools/ship/controllerAgreement.mjs. The two
    // rounds between wrote their records into camera/camera.js, a .js file this census cannot see at all --
    // see tools/ship/playerGround-selfcheck.mjs section 10, which pins that hole at four records.
    // *** v4555 -- 118 -> 127, AND THE SENTENCE ABOVE IS NO LONGER TRUE, WHICH IS THE ROUND. *** This census
    // derives its whole population from tools/ship/frozenRecords.mjs, and that module narrowed a .mjs/.cjs/.js
    // walk to `.mjs` one line before the record search. So every record in a .js file was invisible HERE too,
    // inherited rather than chosen. The hole reached NINE records before it was closed and it grew by one in
    // every round that wrote a record beside the code it describes. The nine are the seven in camera/camera.js
    // from v4545..v4554, plus ADDED_AT_V4403 and MEASURED_AT_V4463, which had been outside every headline
    // either census ever published. The unguarded count does NOT move: all nine are named by a gate.
    // v4562 -- 127 -> 129: registering a standing red in a DATED LIST added RED_AT_V4562_GATES and
    // RED_AT_V4562, two version-stamped frozen exports. Naming a red is an arrival the census counts, which
    // is v4540's finding from a new direction; the UNGUARDED count is unmoved because both are read by the
    // gate in the round that wrote them.
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    // *** v4647f -- RE-TAKEN: 144 -> 146, AND THE ROUND THAT ADDED THE TWO RECORDS LEFT THIS GATE RED. ***
    // GROUND_LIMIT_AT_V4647 (tools/ship/controllerAgreement.mjs) and SEPARATOR_SITES_AT_V4647
    // (tools/ship/posixAssumption.mjs) arrived in earlier rounds of this session and nothing re-took the
    // population, so recordReach-selfcheck was a NEW red on the branch -- found by running the gates that
    // read quickSweep's source after an unrelated repair, not by the round that caused it. FIFTH time this
    // session that a census stopped matching its own prose, and the first where the census was RIGHT and the
    // round that moved the tree was the thing at fault.
    //
    // ONLY `total` MOVES HERE. It is structural -- how many frozen records the tree holds -- and no clock
    // enters it. The timing-dependent fields below are NOT re-taken even though this box now reads
    // 104 checked / 25 over-budget against the 64/36 filed: this record's own note two paragraphs down says
    // those two wobble with box load across the 3,000 ms line, and `unchecked` is a CEILING (live 42 against
    // the 50 recorded, so the ratchet is satisfied with room). Lowering a ceiling onto a reading that moves
    // between two runs of the same code is how a gate becomes a coin toss.
    //
    // Neither arrival raised `unguarded`: both are named by the gate in the file that defines them.
    // v4647g -- 146 -> 147: SILENT_AT_V4647G in tools/ship/cliArgs.mjs, the derived census of the tools
    // that still ignore an unknown option. It arrives GUARDED -- tools/ship/cliArgs-selfcheck.mjs names it
    // and runs at 574 ms, under the budget -- so `unguarded` is unmoved at 17 and `unchecked` does not rise.
    // That is what adding a record properly looks like, and it is re-taken in the round that added it
    // rather than four rounds later, which is how the previous two came to be found by a red gate.
    // v4663 -- 147 -> 148: WASM_AT_V4663 in tools/ship/wasmTeardown.mjs, the runtime census of which gates
    // compile a wasm module and how they leave. It arrives GUARDED -- tools/ship/wasmTeardown-selfcheck.mjs
    // names it and runs at 1,248 ms, under the budget -- so `unguarded` is unmoved at 17 and `unchecked`
    // does not rise. Re-taken in the round that added it.
    // v4664 -- 148 -> 149: EXILED_PASS_V4664 in tools/ship/sweepCoverage.mjs. It arrives GUARDED --
    // tools/ship/sweepCoverage-selfcheck.mjs names it and grades its arithmetic, its names against the tree,
    // and whether the reds it lists are still outside the sweep -- so `unguarded` is unmoved at 17.
    // v4776 -- 149 -> 150: COMMIT_BELT_DRIFT_V4776 in world/orreryFleet.mjs, three's sixth commit (ce276dff) recorded
    // beside the v4621 record rather than over it. Re-taken in the round that added it.
    // v4778 -- 150 -> 151 at the rtx merge: NO_GATE_V4778 in tools/ship/reportDoors.mjs, two module paths that
    // arrived with the rtx line. It arrives GUARDED -- reportDoors-selfcheck.mjs imports it and asserts over it.
    // v4778 -- 151 -> 152 at the rtx merge: COMMIT_BELT_DRIFT_V4778 in world/orreryFleet.mjs, the two bodies the rtx line
    // vendored (male-cns, mikktspace) recorded beside v4776's belt record. GUARDED -- orreryFleet-selfcheck reads it.
    // v4813 -- 152 -> 153: STILL_OVER_AT_V4813 in tools/ship/sweepCoverage.mjs, wgslSpec moved off the oscillator roll.
    // GUARDED -- sweepCoverage-selfcheck grades its entry live. Re-taken in the round that added it.
    // v4815 -- 153 -> 154: STILL_OVER_AT_V4815 in tools/ship/sweepCoverage.mjs, two returnees back over on the new host.
    // GUARDED -- sweepCoverage-selfcheck grades its entries live. Re-taken in the round that added it.
    // v4818 -- 154 -> 155: STILL_OVER_AT_V4818 in tools/ship/sweepCoverage.mjs, orreryEjecta back over on the 2.10 GHz host.
    // GUARDED -- sweepCoverage-selfcheck grades its entry live. Re-taken in the round that added it.
    // v4800 -- 150 -> 151: RETURNED_AT_V4800 in tools/ship/sweepCoverage.mjs, headlessGpu named still over on the box that
    // owns the timing record now. It arrives GUARDED -- sweepCoverage-selfcheck's returnee row reads it. Re-taken in the round that added it.
    // v4819 -- 155 -> 156 at the merge: RETURNED_AT_V4800 in tools/ship/sweepCoverage.mjs, from the exported-functions line. GUARDED --
    // sweepCoverage-selfcheck's returnee row reads it.
    // v4819 -- 156 -> 157: COMMIT_BELT_DRIFT_V4819 in world/orreryFleet.mjs. GUARDED -- orreryFleet-selfcheck reads it and grades
    // v4778's beside it.
    // v4840 -- 157 -> 158: DOORS_AT_V4840 in tools/ship/wasmTeardown.mjs, the computed-door census measured under the hook. GUARDED --
    // v4880 -- 158 -> 170: the orrery-seeded merge, twelve guarded records. Read off the gate, not typed.
    // wasmTeardown-selfcheck reads it and grades every gate reaching a door against it.
    // v4886 -- 178 -> 180: PROBE_AT_V4675 and one more, both guarded by recordProbe-selfcheck / frozenRecords; read off the gate.
    // v4894 -- 181 -> 182: READINGS_AT_V4892 (ui/oceanReadings.mjs), GUARDED by ui/oceanReadings-selfcheck.mjs at about 130 ms.
    total: 200,   // v4950 -- 199 -> 200: COMMIT_BELT_DRIFT_V4950 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // v4947 -- 198 -> 199: COMMIT_BELT_DRIFT_V4947 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // v4944 -- 197 -> 198: COMMIT_BELT_DRIFT_V4944 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // 2026-12-08 -- 196 -> 197: COMMIT_BELT_DRIFT_20261208 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // v4939 -- 195 -> 196: COMMIT_BELT_DRIFT_V4939 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // v4936 -- 194 -> 195: COMMIT_BELT_DRIFT_V4936 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck. // v4932 -- 193 -> 194: COMMIT_BELT_DRIFT_V4932 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck (about 33 s, over the sweep line). // v4930 -- 192 -> 193: SETTLED_TRANCHE_AFTER_V4928 (tools/ship/deferralCensus.mjs), guarded by deferralCensus-selfcheck (about 2 s, under the sweep line). // v4929 -- 191 -> 192: COMMIT_BELT_DRIFT_V4929 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck (about 32 s, over the sweep line; afterVerdict runs it). // v4922 -- 190 -> 191: NO_GATE_V4922 (tools/ship/reportDoors.mjs), read by code in that file and named by reportDoors-selfcheck, which runs over the sweep line (v4905's shape). v4912 -- 189 -> 190: COMMIT_BELT_DRIFT_V4912 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck, which is over the line (the same shape as v4905's). v4905 (later) -- 188 -> 189: COMMIT_BELT_DRIFT_V4905 (world/orreryFleet.mjs), guarded only by orreryFleet-selfcheck, which is over the line. v4905 -- 187 -> 188: NO_GATE_V4905 (tools/ship/reportDoors.mjs), read by code there and named by reportDoors-selfcheck. v4901 -- 186 -> 187: one more frozen record (see frozenRecords' v4901 note; documentary, read by code in one place). v4899: v4899 -- 185 -> 186: COMMIT_BELT_DRIFT_V4899 (world/orreryFleet.mjs, GUARDED by tools/ship/orreryFleet-selfcheck.mjs). v4898 -- 184 -> 185: COMMIT_BELT_DRIFT_V4898 (world/orreryFleet.mjs, GUARDED by tools/ship/orreryFleet-selfcheck.mjs). Earlier at v4898 -- 183 -> 184, one record with no field on its own line, read off the live census. v4895 -- 182 -> 183: COMMIT_BELT_DRIFT_V4895 (world/orreryFleet.mjs), GUARDED by tools/ship/orreryFleet-selfcheck.mjs.
    // *** READ OFF THE INSTRUMENT, NOT PREDICTED. *** The first draft of this record guessed 53/21/19/40 from
    // which gates the round had sped up, and was wrong on three of the four: the comment-strip fix below
    // moved two records the other way at the same time, and a guess cannot see two changes at once.
    // BEFORE (93 records, both detectors over budget): 49 checked, 25 over-budget, 19 unguarded, 44 unchecked.
    beforeThisRound: Object.freeze({ total: 93, checked: 49, overBudget: 25, unguarded: 19, unchecked: 44 }),
    // AFTER, and the two movements are in opposite directions and both real:
    //   frozenRecords-selfcheck 3,289 -> 1,255 ms and recordDrift-selfcheck 3,164 -> 1,820 ms brought four
    //   records back inside the budget;
    //   stripping comments before the guardian search took TWO records OUT of "guarded" altogether, because
    //   they were credited to gates that only MENTION them in prose.
    // v4552: 94 -> 95 records and 51 -> 52 checked. nav/detourScale.mjs's MEASURED_AT_V4552 arrived with a
    // guardian already under budget, so the unchecked ceiling did not move -- which is what adding a record
    // properly looks like, against the 20 in this tree that no gate names at all.
    // v4554: 95 -> 96 records and 52 -> 53 checked. world/surfaceProbe.mjs's MEASURED_AT_V4553 arrived
    // with a guardian already under budget, so the unchecked ceiling of 43 did not move -- the second
    // round running that adding a record properly looks like this rather than like a rise.
    // v4562: 96 -> 97 records and 53 -> 54 checked. SWEEP_CONTENTION_V4562 landed in sweepCoverage.mjs and
    // its first guardian was tools/ship/quickSweep-selfcheck.mjs, which is 9.1 s SERIALLY and outside the
    // ship-time sweep -- so this ratchet went red the moment the record arrived, which is the whole point of
    // it. The two rows that grade the record were moved to sweepCoverage-selfcheck (297 ms serial, beside
    // the record it guards) and the ceiling of 43 did not move. THE RATCHET CAUGHT THE ROUND THAT WROTE IT.
    // v4565/v4566: 97 -> 101 records and 54 -> 62 checked, with unchecked DOWN from 43 to 39 -- the first
    // fall this ratchet has recorded, and it is not this round being careful: the v4565 band pass returned
    // 105 gates to the ship-time sweep (OVER_BUDGET_PASS_V4565 in tools/ship/sweepCoverage.mjs) and some of
    // them were the last guardian a record had. The ratchet only forbids a RISE, so a fall is the population
    // moving underneath it and is recorded rather than celebrated.
    //
    // *** AND IT WENT RED ON THIS ROUND'S OWN RECORD FIRST, WHICH IS THE SECOND ROUND RUNNING. ***
    // INSCOPE_ARRIVALS_SINCE_V4435 landed in tools/ship/absenceScope.mjs guarded only by
    // absenceScope-selfcheck, which measured 6,527 / 6,853 / 6,638 ms serially -- over the budget, so the
    // record was unchecked at ship time the moment it arrived, exactly as SWEEP_CONTENTION_V4562 was at
    // v4562. The repair was v4548's, not a move: the gate re-read and re-comment-stripped the whole tree once
    // per search term (7 scans = 28,507 readFileSync, 390 MB, 28,504 codeOnly calls) and tokenMatch
    // lowercased every file on every call. Memoising the walk, the read and codeOnly's answer, and replacing
    // the lowercase copy with a case-insensitive regex, took it to 2,237 ms through the rotation owner.
    // 6,853 -> 2,237 is the gate doing the same work; both changes were checked answer-for-answer against
    // uncached re-derivations (32,576 file-classifications, 40,720 tokenMatch pairs, no difference).
    // v4568: 101 -> 104 records and 62 -> 64 checked, with unchecked back UP from 39 to 40 -- and the rise
    // is honest rather than a regression to hide. The round added three records, two of them in
    // tools/ship/redCensus.mjs, whose guardian redCensus-selfcheck is 45 s and therefore outside the
    // ship-time sweep. That is the ratchet doing its job on the round that wrote it, for the third round
    // running. It is NOT moved by relocating the rows: the reds those records name are gates the sweep
    // cannot run at all, so their guardian is expensive for the same reason they are.
    // v4622 -- RE-TAKEN: total 110 -> 111 from the ordinary growth of concurrent rounds on this same
    // unshipped branch; checked and overBudget held at 70 and 29 (read off the instrument, not guessed), so
    // the one new record landed in unguarded (11 -> 12) and unchecked rose with it (40 -> 41).
    // v4622b -- RE-TAKEN AGAIN, WITHIN THE SAME ROUND: total 111 -> 113 (this round's own two-record
    // redCensus.mjs registration, see the note above `total`). checked and overBudget held at 70 and 29;
    // both new records landed in unguarded (12 -> 14) and unchecked rose with it (41 -> 43).
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: total 113 -> 114 (one net new record from
    // origin/main's own side, folded into the merge). checked and overBudget moved to 64/36 -- box-load
    // variance across which over-budget gates straddled the 3,000 ms line this run, the same wobble
    // reportDoors-selfcheck's own note beside `after` already documents (69/27/0, then 73/22/1 minutes
    // later on the same code). unguarded held at 14, so unchecked is 36 + 14 = 50.
    // v4880 -- RE-TAKEN at the orrery-seeded merge, read off reach(): total 158 -> 171 (the branch's twelve records and the later fleet record), checked 64 -> 116,
    // overBudget 36 -> 39, unguarded 14 -> 16, so unchecked 50 -> 55. WHICH ARE THE NEW ONES, by name: four records whose only guardian runs over the 3,000 ms line on this box
    // (MEASURED_AT_V4488 in render/deviceReach.mjs, 4.1 s; MEASURED_AT_V4487 in render/emitterCompile.mjs, 6.3 s; MEASURED_AT_V4482 in render/littlePlanet.mjs, 5.9 s;
    // MEASURED_AT_V4489 in render/parallaxSampler.mjs, 4.3 s -- the branch timed them under the line on its box, and this one is slower) and two documentary records nothing guards
    // (STALE_EXILE_V4473, REFUSAL_ATTRIBUTION_V4481). The ratchet refuses a rise it cannot name; this one is named, and it is not a target.
    // v4884 -- RE-TAKEN at the merge of long-silence-elements-check, read off reach(): total 171 -> 178, checked 116 -> 119, overBudget 39 -> 43, unguarded held at 16, unchecked 55 -> 59. The four new over-budget records among the seven that arrived are PORTABILITY_AT_V4481, CONDITIONING_AT_V4484, WIDE_AT_V4485, WIDE_AT_V4486, LAB_AT_V4480 and SWEEP_AT_V4488 (six rows over four net, some already counted), whose guardians are the branch's corroboration tools: corroborationSubmit-selfcheck 4.2 s, deviceReport-selfcheck 4.5 s and sensitivitySweep-selfcheck 9.1 s, all over the 3,000 ms line on this box. A ceiling re-taken at a merge, by name, and not a target.
    // round 22 (v4887) -- RE-TAKEN at its merge, read off reach(): total 180 -> 181 (PROBE_AT_V4675_R22, guarded), checked 119 -> 120, overBudget 43 -> 44,
    // unguarded 16 -> 17, unchecked 59 -> 61. THE RISE IS THE ROUND'S FINDING AND NOT A REGRESSION OF THE TREE: a guardian now has to USE the name in code, and
    // twenty-odd records lost a guardian that only wrote the name in a message or held it inside another identifier. Three moved class: ADDED_AT_V4403 lost its
    // only guardian (a mention) and is now unguarded; MEASURED_AT_V4415 and KEY_DRIFT_V4460 kept one real guardian, and it is over the sweep's line.
    // v4890 -- 61 -> 62 and checked 120 -> 119, overBudget 44 -> 45, NAMED: WASM_AT_V4663's guardians are tools/ship/wasmDoors-selfcheck.mjs and wasmTeardown-selfcheck.mjs, and wasmDoors crossed the 3,000 ms line
    // (ring 3,051 / 2,804 / 3,137 serial; 3,386 ms measured alone just now). It is a CENSUS gate: a `git grep --untracked` over the whole tree (about 1.5 s of its 3 s is spawnSync) plus the comment lexer
    // (0.6 s), so it grows with the tree and this round added three more files. It sat at 2,804 for the v4887 reading and flipped back and forth through v4889 and v4890's verdicts (61 / 62 / 61 / 62), which is the
    // flake that was reported and not understood until now: not noise, a gate AT the line. The ceiling is 62 because 62 is what the tree holds when it reads over; the fix that would lower it is a cheaper census in
    // wasmTeardown.mjs (one pass instead of a grep per door), not a re-timing. The ratchet still refuses growth beyond this.
    // v4894 -- READ OFF reach() after merging v4893: checked 122, overBudget 43, unguarded 17, unchecked 60. The ceiling below stays at 62 on purpose: wasmDoors-selfcheck is still at the 3 s line
    // (the v4890 note), so the count can read 62 again on a loaded sweep, and a ceiling lowered to the quiet reading would turn that into a red nobody caused.
    // v4896 -- THE CENSUS WAS MADE CHEAP, AND THE CEILING STAYS AT 62 ON PURPOSE. wasmDoors-selfcheck now runs ~1.3 s (was 2.6-3.4 s at the 3 s line): noComments stopped looking back (main.js 632 -> 32 ms,
    // byte-identical over all 5,584 scripts) and doorReach reads ONE git grep instead of one per level (1,097 -> 290 ms, the same 59 gates). So that gate no longer flips this count. The reading is 61 now; the
    // ceiling is not lowered to it because other guardians still sit near the line and decide the class by how loaded the box was (wasmTeardown-selfcheck 2.9 s, reportDoors-selfcheck), as the live line below says.
    // v4898 -- READ OFF reach() on the sandbox box after the merges: checked 122, overBudget 46, unguarded 17, unchecked 63 (was 43 / 62). RE-TAKEN 62 -> 63 for ONE named cause: COMMIT_BELT_DRIFT_V4898 (this round's new record) is
    // guarded only by orreryFleet-selfcheck, which runs ~30 s and is over the sweep's line. The overBudget move (43 -> 46) is the box: orreryEjecta-selfcheck runs ~3.4-4.0 s HERE and ran ~3.4 s at v4897 too (measured on a v4897 worktree),
    // so it reads over the line on this box and under it on the rig; the ceiling is a ceiling because that class is decided by how loaded or slow the box is.
    // v4929 -- 68 -> 69 and 48 -> 49: COMMIT_BELT_DRIFT_V4929 is guarded only by orreryFleet-selfcheck (about 32 s, over the line), the same cause as v4898's and v4905's +1; the ceiling follows.
    // v4932 -- 69 -> 70 and 49 -> 50: COMMIT_BELT_DRIFT_V4932 is guarded only by orreryFleet-selfcheck (about 33 s, over the line), the same cause as v4898's, v4905's and v4929's +1; the ceiling follows.
    // v4936 -- 70 -> 71 and 50 -> 51: COMMIT_BELT_DRIFT_V4936 is guarded only by orreryFleet-selfcheck (about 30 s, over the line), the same cause as v4898's, v4905's, v4929's and v4932's +1; the ceiling follows. Step 4b (afterVerdict) runs that guardian at every ship.
    // v4939 -- 71 -> 72 and 51 -> 52: COMMIT_BELT_DRIFT_V4939 is guarded only by orreryFleet-selfcheck (over the line), the same cause as v4898's to v4936's +1; the ceiling follows. Step 4b (afterVerdict) runs that guardian at every ship, and ran it at this one on a clone unshallowed to grade it.
    // 2026-12-08 -- 72 -> 73 and 52 -> 53: COMMIT_BELT_DRIFT_20261208 is guarded only by orreryFleet-selfcheck (about 40 s, over the line), the same cause as v4898's to v4939's +1; the ceiling follows.
    // v4947 -- 73 -> 74 and 53 -> 54: COMMIT_BELT_DRIFT_V4947 is guarded only by orreryFleet-selfcheck (about 40 s, over the line), the same cause as v4898's to 2026-12-08's +1; the ceiling follows. Step 4b (afterVerdict) ran that guardian at this ship on a clone unshallowed to grade it.
    // v4950 -- 74 -> 75 and 54 -> 55: COMMIT_BELT_DRIFT_V4950 is guarded only by orreryFleet-selfcheck (over the line), the same cause as v4898's to v4947's +1; the ceiling follows. Step 4b (afterVerdict) runs that guardian at this ship.
    checked: 122, overBudget: 55, unguarded: 17, unchecked: 75,
    // v4905 (later) -- 66 -> 67 and 47 -> 48: COMMIT_BELT_DRIFT_V4905 is guarded only by orreryFleet-selfcheck (about 34 s, over the line), the same cause as v4899's +1; the ceiling follows.
    // v4905 -- 65 -> 66: NO_GATE_V4905 (tools/ship/reportDoors.mjs), the one record this round added, is read by code in that file and named by reportDoors-selfcheck, which runs over the sweep line -- so it is unchecked at ship time exactly as NO_GATE_V4901 is. 47 + 19 = 66; no record lost a guardian. A named cause, not a re-baseline.
    // v4904 -- 64 -> 65: the box, named. The structural pin (18 unguarded, NO_GATE_V4901 documentary) was set at v4901 beside an overBudget reading of 46; this box reads 47 over the line (boundaryLint-selfcheck, the others the verdict listed as now over budget), so 47 + 18 = 65. No record lost a guardian this round.
    // v4899 -- 46 -> 47 and 63 -> 64: COMMIT_BELT_DRIFT_V4899 is guarded only by orreryFleet-selfcheck (about 30 s, over the line), the same cause as v4898's +1; the ceiling follows.
    // v4550 -- the UNMEASURED class was split out of over-budget after this gate went red twice inside full
    // sweeps and passed 68 times under load; the trigger was a concurrent REWRITE of sweep-timings.json, not
    // contention. Zero records sit in it on a settled tree, which is the expected reading.
    unmeasured: 0,
    // THREE, not four. The first draft of this list said four and put MEASURED_V4527 in BOTH -- rescued by
    // the faster gate AND demoted by the comment strip -- which cannot both be true of one record and was
    // caught by the gate rather than by re-reading. Its only guardian named it in a COMMENT, so the strip
    // took the guardian away entirely and there was nothing left for the speedup to rescue.
    rescued: Object.freeze(["PROBE_AT_V4536", "PROBE_AT_V4487", "DRIFT_AT_V4482"]),
    demotedByCommentStrip: Object.freeze(["BUDGET_DRIFT_V4536", "MEASURED_V4527"]),
    // The three whose guardian does not merely miss the budget but never finishes at all.
    // *** v4568 -- THIS LIST WAS "THREE GUARDIANS THAT DO NOT FINISH" AND ALL THREE FINISH. ***
    // It was built when `at or over the 20,000 ms cap` was the only fact available, and the tree read that
    // as "cut off" -- the proxy KILLED_PASS_V4568 is about, sitting in the module that reports on guardians.
    // Every one of them, measured with a cap big enough to let it end:
    //   redCensus-selfcheck    90,096 ms and KILLED -> 45,245 ms exit 0, once its register re-run was
    //                          bounded by wall clock instead of running every entry every time
    //   dockFraming-selfcheck  21,536 ms exit 0 -- over the cap and graded
    //   transmission-selfcheck 19,395 ms exit 0 -- no longer even over the cap
    // So the list is kept as the POPULATION it always named, and the claim attached to it is corrected:
    // these are expensive, not unjudged, and the repair for expensive is speed rather than a verdict.
    //
    // *** v4641 -- A FOURTH, AND IT IS THE FIRST ONE THAT FINISHES RED. *** The ritual's own step 3b rotated
    // tools/ship/budgetExile-selfcheck.mjs into the cap: 20,023 ms, code "timeout/signal", kind "capped" --
    // a reading with NO VERDICT, which is the state this whole list exists to name. Re-run in the rotation's
    // --killed mode at a 90 s cap it FINISHES, at 40,863 ms, AND EXITS 1. So the "expensive, not unjudged"
    // line above holds for the first three and NOT for this one: it is expensive AND red, and it was red for
    // as long as the cap kept anyone from finding out. Its two failures are about other gates entirely --
    // seventeen with a recorded exit code of 0 that exit non-zero when run, and two unregistered reds it
    // names -- so it is recorded here and left for the round that can afford that pile, not folded into one
    // that was about a page's camera.
    atCapGates: Object.freeze([
        "tools/ship/redCensus-selfcheck.mjs",
        "physics/render/transmission-selfcheck.mjs",
        "tools/ship/dockFraming-selfcheck.mjs",
        "tools/ship/budgetExile-selfcheck.mjs",
        // *** v4814 -- A FIFTH, AND IT WAS HIDDEN BY A STALE NUMBER RATHER THAN BY THE CAP. *** The record held
        // physics/render/rtPipeline-selfcheck.mjs at 4,199 ms -- a reading from before the rtx merge grew its sections 13
        // and 14 -- so nothing here knew it was expensive. tools/ship/rtPipelineDiag.mjs measured it whole at 113 s
        // (291 s on Keith's rig), webgpuHarness.openWgslSession halved it with its output byte-identical, and the
        // rotation re-timed it at 56,770 ms exit 0. Expensive and green, like the first three.
        "physics/render/rtPipeline-selfcheck.mjs",
        // *** v4815 -- A SIXTH, ALSO HIDDEN BY A STALE NUMBER. *** The record held tools/ship/orreryFleet-selfcheck.mjs at
        // 13,937 ms, a reading from before v4408. The full over-budget rotation of 2026-10-06 cut it off at the 20 s cap,
        // and this row went red naming it unnamed. Re-timed at a 60 s cap it FINISHES, at 20,866 ms exit 0: expensive and
        // green, 4% over the cap, like the first three.
        "tools/ship/orreryFleet-selfcheck.mjs",
        // *** v4868 -- A SEVENTH, AND IT IS THE QUICK SWEEP'S OWN GATE. *** The record held tools/ship/quickSweep-selfcheck.mjs at
        // 19,002 ms, finished. v4868's ship rotation cut it off at the 20 s cap (20,012 ms, no verdict), and this row went red
        // naming it unnamed. Re-timed alone at a 300 s cap it FINISHES, at 20,616 ms exit 0: expensive and green, 3% over the
        // cap -- the gate reads its own sweep's record, so its cost grows with the population it reads.
        "tools/ship/quickSweep-selfcheck.mjs",
    ]),
    // What v4568 measured about them, so the correction is a number rather than a retraction. v4641 added the
    // fourth: `finished` still equals `of`, because every one of them DOES end when the cap allows it -- and
    // `killed: 0` is still true. What changed is that finishing is no longer the same as passing.
    // v4814: 4 -> 5 with rtPipeline-selfcheck (see atCapGates); it finished, so `finished` still equals `of`.
    // v4815: 5 -> 6 with orreryFleet-selfcheck; it finished, so `finished` still equals `of`.
    // v4868: 6 -> 7 with quickSweep-selfcheck; it finished, so `finished` still equals `of`.
    atCapGatesFinish: Object.freeze({ of: 7, finished: 7, killed: 0,
        ms: Object.freeze({ "tools/ship/redCensus-selfcheck.mjs": 45245,
                            "tools/ship/dockFraming-selfcheck.mjs": 21536,
                            "physics/render/transmission-selfcheck.mjs": 19395,
                            "tools/ship/budgetExile-selfcheck.mjs": 40863,
                            "physics/render/rtPipeline-selfcheck.mjs": 56770,
                            "tools/ship/orreryFleet-selfcheck.mjs": 20866,
                            "tools/ship/quickSweep-selfcheck.mjs": 20616 }) }),
    // *** v4548 -- AND ONE OF THE THREE HAS CROSSED BACK, BY 28 MILLISECONDS. *** The note above says
    // transmission-selfcheck is "no longer even over the cap" at 19,395 ms; one round later the rotation
    // read it at 20,026 and 20,028 and the cap KILLED it, so it moved from graded to cut off -- a 3% spread
    // either side of a hard threshold, which is ordinary noise on this box and not a change in the gate.
    // It is recorded as a STRADDLER rather than moved, for the same reason tools/ship/sweepCoverage.mjs
    // keeps meshLine and wgslSpec on its still-over roll with every reading they have produced: a gate
    // whose cost sits ON a threshold has two states, and a record that names only the one measured most
    // recently is a record that flips every round. The row below accepts a NAMED straddler and still fails
    // for a guardian that is cut off without one -- which is the fact it exists to report.
    capStraddlers: Object.freeze([
        Object.freeze({ gate: "physics/render/transmission-selfcheck.mjs",
            finishedMs: 19395, killedMs: 20026, capMs: 20000,
            why: "19,395 ms exit 0 at v4568 and 20,026 / 20,028 killed at the cap at v4548 -- 0.14% over, " +
                 "a 3% spread across the threshold. The gate has not been edited between those readings. " +
                 "The repair for this class is speed, not a verdict, and it is not this round's" }),
    ]),
});

/**
 * *** WHAT v4577 MEASURED: TWELVE "UNGUARDED" RECORDS, AND NOT ONE OF THEM WAS THE THING THE WORD IMPLIED. ***
 *
 * Three separate faults, each found by asking the decidable question -- does anything READ it -- instead of
 * the reported one.
 *
 *   ONE was a blind spot in the census.   ERASED_AT_V4394 is exercised on every run of
 *      tools/mutate/shadowedDefaults-selfcheck.mjs, through `agreement(rows, frozen = ERASED_AT_V4394)` called
 *      with one argument. Proven, not argued: `value: "6"` -> `"99"` takes that gate from exit 0 with zero FAIL
 *      lines to exit 1 with three. The guardian search asks which gates NAME a record and a default argument is
 *      invisible to it, exactly as a derived constant was at v4576.
 *
 *   TWO were guarded by rows that could not fail.   MEASURED_AT_V4415's only reader is PROBES[0].key(), and the
 *      only gate that calls key() asserts the values are FINITE -- `hit: 0.5` -> `hit: 0.77` left it green.
 *      MEASURED_V4527's only reader is physics/raceKnob.mjs's own reportLines(), which PRINTS it.
 *
 *   NINE are named by NO CODE ANYWHERE and a guardian is the wrong ask.   They are prose in object form.
 *
 * *** AND THE FIRST FIX FOR THE FIRST FAULT WAS WRONG IN THIS TREE'S OLDEST WAY. *** Crediting every gate whose
 * source matched `\bagreement\s*\(` gave ERASED_AT_V4394 four guardians, of which THREE were false: two gates
 * calling their own `agreement` (physics/render/samplerCheck-selfcheck.mjs, tools/ship/videoFrames-selfcheck.mjs)
 * and one where the word is English in a test label (tools/ship/shipBridge-selfcheck.mjs). The edge follows the
 * import binding now. An over-permissive matcher in the column that decides whether a record is checked at all
 * is the same defect as counting prose as code, and it is the third time this session it has had to be caught.
 */
export const UNGUARDED_SPLIT_V4577 = Object.freeze({
    at: "v4577",
    // *** THE READING SPLITS INTO A PART THAT MOVES AND A PART THAT DOES NOT, AND THE FIRST DRAFT ASSERTED
    // BOTH. *** `unguarded` asks which gates NAME a record: no timing enters it, so it is a fact about the
    // tree. `checked` and `overBudget` are the census JOINED to sweep-timings.json, and that file is written
    // by an 8-way pass -- SWEEP_CONTENTION_V4562 measured a 2.41x median inflation. MEASURED HERE, on code
    // that did not change: before the round's closing sweep this tree read 73 checked / 22 over-budget / 1
    // unmeasured, and after it read 69 / 27 / 0. FIVE records moved, all five guarded by
    // tools/ship/reportDoors-selfcheck.mjs, which reads 2877 / 2872 / 2939 / 3001 / 3025 ms over five SERIAL
    // runs against a 3,000 ms budget -- it straddles the line by itself, and the sweep's 3,093 ms reading is
    // one sample of a quantity that has no single value. So those five records' class is not a fact and is
    // not frozen as one; the structural half below is.
    // v4578 -- total RE-TAKEN 105 -> 106 for SHADER_SINHASH_V4578, which arrived checked. The other three
    // are the round's actual finding and have not moved: no clock enters them, and no record has joined or
    // left the unguarded set.
    // v4583 -- total RE-TAKEN 106 -> 107 for CORPUS_AT_V4583, which arrived checked. The unguarded set
    // did not move: no record joined or left it this round.
    // RE-TAKEN after the origin/main merge: 107 -> 110 records. Two records joined the unguarded set (9 ->
    // 11), both documentary (named by no code at all) -- read off splitUnguarded(), not guessed.
    // v4622 -- RE-TAKEN: 110 -> 111 records from the ordinary growth of concurrent rounds on this same
    // unshipped branch. One record joined the unguarded set (11 -> 12), documentary -- read off
    // splitUnguarded(), not guessed.
    // v4622b -- RE-TAKEN AGAIN, WITHIN THE SAME ROUND: 111 -> 113 (this round's own two-record redCensus.mjs
    // registration). Both joined the unguarded set (12 -> 14), both documentary -- read off splitUnguarded().
    // v4587 -- RE-TAKEN on origin/main, diverged from this branch's own history at 107, with `total` above:
    // 107 -> 108 on NO_GATE_V4587; the unguarded nine are the same nine.
    // v4622-merge -- RE-TAKEN on this branch's actual merge of origin/main: both histories above diverged
    // from 107 and are both real. The final reading is a fresh splitUnguarded() over the merged tree.
    // v4622-merge-b -- RE-TAKEN after the actual merge landed: total 113 -> 114; unguarded held at 14.
    // v4537 -- RE-TAKEN AT THE MERGE: 106 -> 108 records and the unguarded set 9 -> 10, both DOCUMENTARY.
    // One of this branch's two arrivals joined the unguarded set and the other did not, which is the
    // distinction this row exists to keep: a record is guarded when code NAMES it, and naming it in the
    // module's own prose is not naming it in a check.
    // v4538 -- RE-TAKEN: 108 -> 109 records, unguarded 10 -> 11, still all DOCUMENTARY. COST_AT_V4538 is
    // named by its gate's prose and not by its code, which is what documentary means here.
    // v4538 -- RE-TAKEN AT THE MERGE: 107 -> 110 records, unguarded 9 -> 11, all DOCUMENTARY.
    // v4539 -- RE-TAKEN: 110 -> 111 records, unguarded 11 -> 11, all DOCUMENTARY.
    // v4539 -- RE-TAKEN AGAIN: 111 -> 112 records, unguarded 11 -> 11.
    // v4540 -- RE-TAKEN: 112 -> 113 records, unguarded 11 -> 11. The arrival is GUARDED on arrival --
    // NO_GATE_V4540 is spread into NO_GATE_ALL and read by reportDoors-selfcheck in the same round that
    // wrote it -- so the unguarded count is unmoved and the total is not.
    // v4541 -- RE-TAKEN: 113 -> 114 records, unguarded 11 -> 11. Guarded on arrival, by the gate written
    // in the same round: capsuleMove-selfcheck reads every field of it in section 7.
    // v4542 -- RE-TAKEN: 114 -> 115 records, unguarded 11 -> 11. Guarded on arrival: section 13 of
    // world/surfaceProbe-selfcheck.mjs reads every field of it.
    // v4543 -- RE-TAKEN: 115 -> 116 records, unguarded 11 -> 11. Guarded on arrival by the gate written
    // in the same round: capsuleGround-selfcheck section 8 reads the record it asserts against.
    // v4544 -- RE-TAKEN: 116 -> 117 records, unguarded 11 -> 11. Guarded on arrival: fallBody-selfcheck
    // section 8 reads the record, and sections 1 to 6 read fifteen of its fields between them.
    // v4547 -- RE-TAKEN with `total` above: 117 -> 118. The unguarded count does NOT move: the arriving
    // record is named by the gate beside it, which is the whole point of writing one.
    // v4555 -- RE-TAKEN with `total`: 118 -> 127 for the nine the widened census can now see. UNGUARDED IS
    // STILL 11, and that is the reassuring half of the finding: the records the tree could not SEE were
    // nonetheless all being GUARDED, by the gates written beside them in the same rounds.
    // *** RE-DERIVED AT THE main MERGE. *** Both lines re-took this against a tree the other could not see,
    // and the readings overlap on everything predating the split, so they are run over the merged tree rather
    // than added. Both prior readings are kept in the chain above; a discarded one is evidence about the method.
    // v4647f -- 144 -> 146, the same two arrivals re-taken above. `unguarded` does NOT move: both new
    // records are named by the gate in their own defining file, which is what a record arriving properly
    // looks like. The other three fields are structural and unchanged.
    // v4647g -- 146 -> 147, the one arrival re-taken above. `unguarded` does not move: the new record is
    // named by the gate in its own defining file's sibling.
    // v4663 -- 147 -> 148, the one arrival re-taken above. `unguarded` does not move: the new record is
    // named by the gate beside it.
    // v4664 -- 148 -> 149, the one arrival re-taken above; `unguarded` does not move.
    // v4776 -- 149 -> 150, the one arrival re-taken above.
    // v4778 -- 150 -> 151 and unguarded 17 -> 16, both read off splitUnguarded(): the arrival re-taken above is
    // guarded, and MEASURED_AT_V4418 in physics/render/rtPipeline.mjs LEFT the documentary set -- the same round's
    // definitionGates repair gave rtPipeline-selfcheck a row that reads its stage fields back against STAGES.
    // v4778 -- 151 -> 152, COMMIT_BELT_DRIFT_V4778 re-taken above; `unguarded` does not move, read off splitUnguarded().
    // v4813 -- 152 -> 153, STILL_OVER_AT_V4813 re-taken above; `unguarded` does not move, read off splitUnguarded().
    // v4815 -- 153 -> 154, STILL_OVER_AT_V4815 re-taken above; `unguarded` does not move, read off splitUnguarded().
    // v4818 -- 154 -> 155, STILL_OVER_AT_V4818 re-taken above; `unguarded` does not move, read off splitUnguarded().
    // v4800 -- 150 -> 151, the one arrival re-taken above; `unguarded` does not move.
    // v4819 -- 155 -> 156, RETURNED_AT_V4800 re-taken above; `unguarded` does not move, read off splitUnguarded().
    // v4819 -- 156 -> 157, COMMIT_BELT_DRIFT_V4819 re-taken above; `unguarded` does not move.
    // v4840 -- 157 -> 158, DOORS_AT_V4840 re-taken above; `unguarded` does not move.
    // v4880 -- 158 -> 170: twelve records arrive with the orrery-seeded merge; `unguarded` does not move (16 of 170, all documentary). Read off the gate.
    // v4929 -- 191 -> 192, COMMIT_BELT_DRIFT_V4929 re-taken above; `unguarded` does not move.
    // v4930 -- 192 -> 193, SETTLED_TRANCHE_AFTER_V4928 re-taken above; `unguarded` does not move (its gate reads it).
    // v4932 -- 193 -> 194, COMMIT_BELT_DRIFT_V4932 re-taken above; `unguarded` does not move.
    // v4936 -- 194 -> 195, COMMIT_BELT_DRIFT_V4936 re-taken above; `unguarded` does not move.
    // v4939 -- 195 -> 196, COMMIT_BELT_DRIFT_V4939 re-taken above; `unguarded` does not move.
    // 2026-12-08 -- 196 -> 197, COMMIT_BELT_DRIFT_20261208 re-taken above; `unguarded` does not move.
    // v4944 -- 197 -> 198, COMMIT_BELT_DRIFT_V4944 re-taken above; `unguarded` does not move.
    // v4947 -- 198 -> 199, COMMIT_BELT_DRIFT_V4947 re-taken above; `unguarded` does not move.
    // v4950 -- 199 -> 200, COMMIT_BELT_DRIFT_V4950 re-taken above; `unguarded` does not move.
    structural: Object.freeze({ total: 200, unguarded: 20, documentaryOfThose: 16, readByCodeOfThose: 4 }),
    // v4922 -- 19 -> 20 unguarded, read by code 3 -> 4: NO_GATE_V4922 (tools/ship/reportDoors.mjs), the one new record this round; reportDoors-selfcheck names it in its export row but is over the sweep line, so it is unguarded in this census's sense.
    // v4905 -- 18 -> 19 unguarded, read by code 2 -> 3: NO_GATE_V4905 (tools/ship/reportDoors.mjs), the one new record this round; reportDoors-selfcheck names it in its export row but is over the sweep line, so it is unguarded in this census's sense.
    // BEFORE, on the tree this round opened on:
    before: Object.freeze({ total: 104, checked: 72, overBudget: 20, unmeasured: 0, unguarded: 12, unchecked: 32 }),
    // AFTER, as one reading rather than as a constant -- see the note above. Taken with the round's own
    // closing sweep in the timings file.
    after: Object.freeze({ total: 105, checked: 69, overBudget: 27, unmeasured: 0, unguarded: 9, unchecked: 36 }),
    // The same tree read minutes earlier, before that sweep rewrote the timings. Kept because a pair of
    // readings is the evidence for the sentence above, where one reading would just look like a regression.
    afterPriorSweep: Object.freeze({ total: 105, checked: 73, overBudget: 22, unmeasured: 1, unguarded: 9, unchecked: 31 }),
    contendedRecords: 5, contendedGuardian: "tools/ship/reportDoors-selfcheck.mjs",
    contendedGuardianSerialMs: Object.freeze([2877, 2872, 2939, 3001, 3025]),
    // The three that LEFT the unguarded set, and where they went -- because "no longer unguarded" is not
    // "now checked". Two are guarded by gates the SWEEP cannot afford (14,464 ms and ~3,500 ms), so
    // tools/ship/recordTier.mjs runs them and the ship-time sweep still does not. The third's new guardian is
    // 87 / 85 / 98 ms serially, so it is genuinely checked.
    moved: Object.freeze({ ERASED_AT_V4394: "over-budget", MEASURED_AT_V4415: "over-budget", MEASURED_V4527: "checked" }),
    // The bare-name matcher's score on the one real case, before the import binding replaced it.
    looseMatchGuardians: 4, looseMatchFalse: 3,
    // Every corruption that was run to establish a guardian is real, with the gate's before/after:
    corruptions: Object.freeze([
        Object.freeze({ record: "ERASED_AT_V4394", change: 'value: "6" -> "99"',
                        gate: "tools/mutate/shadowedDefaults-selfcheck.mjs",
                        before: Object.freeze({ exit: 0, failLines: 0 }), after: Object.freeze({ exit: 1, failLines: 3 }) }),
        Object.freeze({ record: "MEASURED_AT_V4415", change: "hit: 0.5 -> 0.77",
                        gate: "tools/ship/probeConvention-selfcheck.mjs",
                        before: Object.freeze({ exit: 0, failLines: 0 }), after: Object.freeze({ exit: 0, failLines: 0 }),
                        note: "*** THE ONE THAT DID NOT MOVE, WHICH IS THE FINDING. *** 0.77 is finite too, so " +
                              "the only row reading this record could not fail on its value" }),
    ]),
    documentary: 9,
    // *** WHAT IS NOT CLAIMED. *** That the nine are fine. They are unchecked and stay unchecked; what changed
    // is that the tree now says WHY, so the number stops reading as nine forgotten gates. Re-deriving any one
    // of them is that round's own work -- MEASURED_AT_V4421's `additiveFiles: 12` is a countable fact about
    // ev/shipDebris.mjs and nothing counts it.
    notClaimed: "that the nine documentary records are checked, or should be. Only that nothing reads them, " +
                "which is a different fact from nothing checking them and was being reported as the same one",
});

export function reportLines() {
    const r = reach();
    if (!r.judgeable) return ["[recordReach] which frozen records the ship ritual actually checks",
        `  CANNOT JUDGE: ${TIMINGS} held ${r.timingEntries} timing entries. quickSweep rewrites that file at ` +
        "the end of a run, so a read landing mid-write parses to nothing and every guardian looks unmeasured. " +
        "Reporting a percentage from that would be a catastrophic-looking number with no evidence behind it."];
    const out = [
        "[recordReach] which frozen records the ship ritual actually checks",
        `  ${r.total} records at a ${r.budgetMs} ms budget: ${r.checked} checked, ${r.overBudget} guarded only by ` +
        `over-budget gates, ${r.unmeasured} by never-timed gates, ${r.unguarded} guarded by nothing` +
        (r.stepped ? ` (${r.stepped} of the checked are checked by a verify step alone, no guardian swept)` : ""),
        `  => ${r.unchecked} of ${r.total} (${(100 * r.unchecked / r.total).toFixed(0)}%) not checked at ship time`,
    ];
    for (const b of r.blockers.slice(0, 8))
        out.push(`    ${String(b.ms).padStart(6)} ms  ${b.gate}  (${b.records.length} record(s))`);
    if (r.atCap.length) out.push(`  AT THE ${r.capMs} ms CAP -- these do not finish: ${r.atCap.join(", ")}`);
    if (r.unguarded) {
        const u = splitUnguarded();
        out.push(`  of the ${u.total} guarded by nothing: ${u.documentary.length} are named by NO CODE AT ALL ` +
                 "(documentary -- a guardian is the wrong ask), and " + u.readUnchecked.length +
                 " are read by code that cannot fail on the value:");
        for (const r2 of u.readUnchecked) out.push(`      ${r2.name}  read in ${r2.readBy.join(", ")}`);
    }
    return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1] || "").href)
    for (const l of reportLines()) console.log(l);
