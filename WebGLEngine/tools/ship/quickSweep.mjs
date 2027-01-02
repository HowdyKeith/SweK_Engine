#!/usr/bin/env node
// WebGLEngine/tools/ship/quickSweep.mjs -- v4303
//
// *** THE SHIP GATE RUNS A NARROWER SET THAN THE SUITE, AND THAT IS HOW SIX GATES WENT RED UNDER ALL GREEN. ***
// #134, measured at v4257: verify.mjs names one selfcheck explicitly and runs the fast physics suites; the
// 1,300-gate tree is swept by hand, when someone remembers, which at v4297 turned out to be eighteen rounds
// apart. Every regression the v4297 sweep named -- backendParity, copiedOutsideVendor, gateQuality,
// postChain, staleness, windowsImport -- was a gate that WORKED, was broken by a round that shipped ALL
// GREEN, and cost under a second to run. Five of the six cost under a second. They were cheap to run and
// nobody ran them.
//
// This is the cheap running. Given a timings file, every gate that finished under `budgetMs` last time is
// run again, `workers` at a time, with a hard cap; every red is then re-run ALONE, because v4297 measured
// that 36% of parallel reds are starvation and not failure (gateSweep.classify is the rule). The result is
// reconciled against the RED REGISTER: a red that redCensus or the v4297 record already lists is KNOWN and
// reported; a red that neither lists is NEW and is the finding this file exists to raise. verify.mjs fails
// on NEW reds only, so the 37 standing reds do not make every ship red, and a gate that goes red in a
// round is caught in that round rather than eighteen later.
//
// *** WHAT A TIMINGS FILE IS FOR, AND WHAT IT IS NOT. *** It chooses which gates are cheap enough to run
// at ship time; it is NOT a promise about the tree. The file is rewritten after every run with what was
// just observed, so a gate that has grown past the budget drops out and is NAMED in the summary as dropped,
// never silently. A gate with no timing at all -- new this round -- is always run once, so it earns one.
//
// Measured at v4303 with a 20 s cap and 8 workers over all 1,383 gates: see the changelog for the buckets.
//
// Run:  node tools/ship/quickSweep.mjs [--budget 3000] [--workers 8] [--cap 20000] [--timings <file>] [--json]
// Exit: 0 when no NEW red; 1 when a gate outside the register is red; 2 when the runner itself failed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { backfillStamps } from "./sweepCoverage.mjs";
import { boxId, canonicalId, hostFacts } from "./hostScale.mjs";
// The FAIL-line rule is IMPORTED, not re-spelled. tools/ship/failLines.mjs owns "what an assertion line
// looks like" and its own header is about exactly this problem -- "AN EXIT CODE IS NOT A FINDING". Two
// copies of that regex is how one of them quietly stops matching, which is the defect this file has spent
// the session removing from its own record.
import { FAIL_LINE } from "./failLines.mjs";
import { skippable, readRecordCached as readInputRecord } from "./inputSets.mjs";   // v4725: read once per process while unchanged
import { enumerateGates, classify, VERDICT, SWEEP_V4297, ENG, exitKind, exitName, EXIT_KIND, reclaimScratchDirs, TRANSIENT_FIXTURES, reclaimTransientPaths } from "./gateSweep.mjs";
import { FIXTURE_DIRS, FIXTURE_PREFIX, reclaimMutations } from "./fixtureLitter.mjs";
import { sweepStrays } from "./exitBusy.mjs";
import { kindOfCode } from "./poolWatch.mjs";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { RED_AT_V4279, RED_AT_V4408, RED_AT_V4424, RED_AT_V4476, RED_AT_V4484, RED_AT_V4531, RED_AT_V4535, UNCONFIRMED_SLOW, ALL_REGISTERED } from "./redCensus.mjs";

// *** THE TWO LINES BOTH FOUND THAT A MILLISECOND IN sweep-timings.json IS NOT ONE QUANTITY, AND BOTH FIXED
// IT -- IN DIFFERENT VOCABULARIES. THE MERGE KEEPS BOTH, BECAUSE THEY ANSWER DIFFERENT HALVES. ***
//
// v4556/v4562 (this line) measured the contention -- median 2.41x over 1,098 honest pairs -- and answered it
// with a SECOND COLUMN: `serial`, an uncontended reading refreshed on a rotation, so costOf() can return what
// a gate actually costs instead of a label on a number that is wrong.
//
// v4579/v4582 (the temporal line) measured the same gap at 1.93x and answered it with a KIND on the one
// column: loaded / alone / capped / skipped. That is strictly more than this line's `contended` boolean --
// it separates a reading that is the CAP's clock, and one where the gate DECLINED TO RUN, from a genuine
// parallel sample. Three gates were filing their skip time as an ordinary measurement.
//
// Neither subsumes the other: a kind cannot tell you what the gate costs alone, and a second column cannot
// tell you that the number in front of you measures a refusal. `contended` is now DERIVED from the kind
// below rather than decided a second time, so the two cannot disagree.

/**
 * *** v4579 -- THE THREE THINGS A MILLISECOND IN sweep-timings.json CAN BE. *** Exported so a reader asks by
 * name instead of re-deriving the branch rule, and so the one place that decides it is the one place that
 * knows: quickSweep, at the moment it writes the number.
 */
// *** v4582 -- A FOURTH KIND, BECAUSE THREE OF THESE ENTRIES WERE A GATE SAYING "I DID NOT RUN". ***
//
// LOADED, ALONE and CAPPED all answer "under what conditions was this measured". None of them answers "did the
// gate run at all", and for three entries the answer was no: render/holoPicture, render/holoAgree and
// tools/ship/pageFxOverlay skip without their dependency, exit 0 in well under the budget, and were filed as
// ordinary LOADED readings at 234, 164 and 175 ms -- 2.4x to 3.6x the bare skip cost, so they are loaded
// measurements of a refusal. tools/ship/selfchecks.mjs has refused to record a skip since v3941, after
// placementRender was filed at its skip time THREE TIMES; gateBudget.UNRESOLVED names two of these three and
// says "its former 55ms entry was the SKIP time". THE TREE KNEW, FOR THE OTHER FILE.
//
// AND THE KIND MADE IT WORSE BEFORE IT MADE IT BETTER: since v4579 those three carried a confident `loaded`
// label, which answers a question nobody was asking about a number that measures nothing.
export const KIND = Object.freeze({ LOADED: "loaded", ALONE: "alone", CAPPED: "capped", SKIPPED: "skipped" });


export const DEFAULTS = Object.freeze({ budgetMs: 3000, workers: 8, capMs: 20000, timingsFile: "tools/ship/sweep-timings.json",
                                        serialSliceMs: 15000 });

/**
 * *** v4857 -- HOW MANY GATES AT ONCE IS A PROPERTY OF THE BOX, NOT A CONSTANT. *** DEFAULTS.workers (8) was set on this
 * sandbox, a 4-core 16 GB box, and it is still that box's number. The rig's Intel is 8 cores and 8 GB, and at 8 workers
 * its v4856 verify read 100 gates over budget, 13 false reds and six cap kills -- one of which stranded .maze-boot.mjs
 * and took two gates red with it -- and its v4851 verify lost a gate to ERR_NO_BUFFER_SPACE. The binding constraint there
 * is memory: most gates launch a browser, and eight of them in 8 GB is the box refusing, not the gates failing.
 *
 * So the count is read off the box, at the ratio this sandbox already runs green: two workers per core and one per 2 GB,
 * whichever is smaller, never above DEFAULTS.workers (which stays the ceiling, so no box runs MORE than it did) and never
 * below one. This sandbox: min(8, 8, 8) = 8, unchanged. The rig's Intel: min(16, 4, 8) = 4. Memory in whole gigabytes, as
 * boxId reads it, so the count cannot flicker with a megabyte of drift. `--workers` still overrides it.
 */
export function sweepWorkers(facts = hostFacts(), ceiling = DEFAULTS.workers) {
    const cpus = Math.max(1, (facts && facts.cpus) || 1), gb = Math.round(((facts && facts.totalMemMB) || 0) / 1024);
    return Math.max(1, Math.min(ceiling, 2 * cpus, Math.floor(gb / 2)));
}

/**
 * *** WHAT THIS FILE RECORDS IS A CONTENDED SAMPLE, AND THE TREE HAS BEEN READING IT AS A COST. ***
 *
 * The parallel phase runs 8 workers on a 4-core box, so every reading it files is taken while seven other
 * gates fight it for the machine. Measured at v4562 by running the SAME sweep at 8 workers and at 1 and
 * comparing 1,011 gates that ran in both:
 *
 *     parallel / serial     p10 1.25x    MEDIAN 2.41x    p90 3.44x    max 6.88x    min 0.55x
 *     total filed time      685 s at 8 workers against 358 s at 1
 *     wall time             230 s at 8 workers against 374 s at 1
 *
 * So the parallelism buys a 1.63x WALL-CLOCK speedup and costs a 2.41x median inflation of every number the
 * tree then reads as "what this gate costs". v4408 and v4536 both repaired the EVICTION that rests on such a
 * reading -- a crosser is confirmed alone, and a crossing must reproduce -- and neither made the recorded
 * number honest, because nothing had measured how far off it was.
 *
 * `serial` holds uncontended readings: every phase-2 run is one (the box is quiet by then), and each sweep
 * spends a stated slice of wall time re-running the gates whose serial reading is oldest or absent. costOf()
 * is what a consumer should ask; timings[] remains the membership number it always was.
 */
export function costOf(t, gate) {
    const serial = t && t.serial ? t.serial[gate] : undefined;
    if (serial != null) return { ms: serial, source: "serial", at: (t.serialAt || {})[gate] || null };
    const par = t && t.timings ? t.timings[gate] : undefined;
    if (par != null) return { ms: par, source: "parallel", at: (t.at || {})[gate] || null };
    return { ms: null, source: "none", at: null };
}

/**
 * The gates a CONTENTION RATIO may be taken over: those whose filed reading is a genuine contended sample
 * AND whose serial reading is a separate, uncontended one.
 *
 * *** v4556 -- THE LIVE RE-DERIVATION OF v4562'S RATIO WAS DIVIDING 164 MEASUREMENTS BY THEMSELVES. ***
 * The obvious population is "every gate in `serial`", and it is wrong, because `timings[g]` is not always a
 * parallel sample: the line that files a row writes `r.serialMs ?? r.parallelMs`, so every gate re-run alone
 * -- every red, every budget crosser -- has THE SAME NUMBER in both fields. Divided, each one contributes
 * exactly 1.00 and drags the median down. MEASURED on the live file: 1,262 pairs read p10 1.00, median
 * 2.07x; excluding the 164 self-pairs, 1,098 pairs read p10 1.41, median 2.17x. The p10 of 1.00 was not a
 * gate that escaped contention, it was a gate compared with itself, and the gap to v4562's 2.41x was being
 * narrated as sweep-to-sweep variation.
 *
 * `contended` is the provenance this needs and the file did not carry: true when `timings[g]` came from the
 * parallel phase, false when it is a serial reading filed there. It is RECORDED AT THE MEASUREMENT rather
 * than inferred, because the only available inference is `timings[g] !== serial[g]` -- which silently drops
 * a real pair whose two readings happen to land on the same millisecond, and cannot tell a rotation's
 * uncontended reading from a contended one at all. The inference is still the FALLBACK for entries written
 * before this field existed, and the count of those is returned rather than folded in.
 */
export function contentionPairs(t, { minMs = 50 } = {}) {
    const T = (t && t.timings) || {}, S = (t && t.serial) || {}, C = (t && t.contended) || {};
    const pairs = [], inferred = [];
    // The floor is the one this population has always carried: a ratio of two sub-50ms readings is process
    // startup divided by process startup. It is a PARAMETER rather than a literal in the caller because the
    // excluded-count arithmetic below has to be taken over the same floor, and my first draft of this
    // repair took the two halves over different ones and reported 99 exclusions where there are 164.
    const eligible = Object.keys(S).filter((g) => T[g] > minMs && S[g] > minMs);
    for (const g of eligible) {
        if (C[g] === true) { pairs.push(g); continue; }
        if (C[g] === false) continue;                       // a serial reading filed in `timings`
        if (T[g] !== S[g]) { pairs.push(g); inferred.push(g); }   // no provenance on file: infer, and say so
    }
    return { pairs, inferred, eligible, excluded: eligible.length - pairs.length,
             ratios: pairs.map((g) => T[g] / S[g]).sort((a, b) => a - b) };
}

/**
 * Which gates owe a serial reading, oldest first. Pure so a gate can drive it: an absent reading sorts
 * before any present one, and ties keep enumeration order so the slice is deterministic.
 */
export function serialSliceOrder(gates, serialAt = {}) {
    return gates.slice().sort((a, b) => {
        const A = serialAt[a], B = serialAt[b];
        if (!A && !B) return 0;
        if (!A) return -1;
        if (!B) return 1;
        return A < B ? -1 : A > B ? 1 : 0;
    });
}

// *** v4582 -- DECLARED, BECAUSE THIS RUNNER'S TWO NUMBERS ARE NOT gateBudget'S AND NEVER WERE. ***
//
// tools/ship/runnerBudget-selfcheck.mjs requires every runner that budgets a gate either to read
// gateBudget.MEASURED or to say why it does not -- rigRunner was silent from v2559 to v3919 and rig.html reported
// its number as though it were the table's. THIS FILE WAS OUTSIDE THAT CHECK'S POPULATION BY ACCIDENT: the scan
// admits a runner that mentions `-selfcheck` outside its own name, and quickSweep happened never to contain the
// string until v4582's SKIP_LINE regex introduced it. So adding a skip guard revealed an eleven-round silence,
// which is the same shape as the guard itself -- a rule that held everywhere it looked.
//
// AND THE DECLARATION IS EASY TO MAKE HONESTLY, WHICH IS WHY THE SILENCE COST NOTHING TO END. Neither number is a
// per-gate timeout. `budgetMs` is a MEMBERSHIP THRESHOLD: a gate whose last reading is under 3000 ms is in the
// ship-time sweep and one over it is not, so the number is a claim about how long the sweep may take in total.
// `capMs` is a SIGKILL ceiling that exists so one hung gate cannot stop the sweep, and v4574 established that a
// reading it produces is the killer's clock and not a runtime -- which is why those entries are marked `capped`
// rather than compared against anything.
export const budgetIsOwn =
    "neither of this runner's numbers is a per-gate budget, so gateBudget.MEASURED has nothing to say about " +
    "either. budgetMs (3000) is a MEMBERSHIP THRESHOLD -- a gate under it is in the ship-time sweep, a gate over " +
    "it is not -- and is therefore a claim about the sweep's total cost, not about any gate's. capMs (20000) is a " +
    "SIGKILL ceiling so one hung gate cannot stop the sweep, and a reading it produces is the cap's clock rather " +
    "than a runtime, which is why such entries are marked `capped` and never compared against a measurement.";

/** The register: every gate whose red is already on record, with the record that names it. */
export function redRegister() {
    const reg = new Map();
    // *** BOTH MEASURED SETS BEFORE THE BUCKET, BECAUSE A MEASURED RED OUTRANKS "NOBODY LOOKED". ***
    // Two rounds on two branches each filed a set of reds the bucket had been hiding, and they name different
    // gates: v4408 took the ones the first rotation surfaced, v4424 ran all 63 of UNCONFIRMED_SLOW one at a
    // time and found three exiting 1. Neither round repaired its set -- they stay on the register, but under a
    // reason that names the failure instead of the absence of a measurement.
    // v4536: the seven loops this replaced were seven chances to forget one, and two of the three
    // readers of this register had. The population is derived from redCensus.REGISTER_LISTS now.
    for (const e of ALL_REGISTERED) reg.set(e.gate, "redCensus." + e.list);
    for (const g of UNCONFIRMED_SLOW) if (!reg.has(g)) reg.set(g, "redCensus.UNCONFIRMED_SLOW");
    for (const g of SWEEP_V4297.fromSlowBucket) if (!reg.has(g)) reg.set(g, "gateSweep.SWEEP_V4297.fromSlowBucket");
    for (const g of SWEEP_V4297.unmeasured) if (!reg.has(g)) reg.set(g, "gateSweep.SWEEP_V4297.unmeasured");
    // the six regressions are NOT in the register on purpose: they are the reds a round is meant to repair,
    // and listing them here would make their red acceptable again.
    return reg;
}

/** Read a timings file: { captured, timings: {gate:ms}, codes: {gate:exitCode}, observed: {gate:iso|null} }. Missing -> empty. */
// *** v4647 -- sweep-timings.json HAS FIFTEEN TOP-LEVEL KEYS AND NOT ONE SAYS WHOSE STOPWATCH IT WAS. ***
//
// hostScale.mjs's own v4580 header names this defect about gate-timings.json -- "NOTHING IN IT SAYS WHICH
// MACHINE PRODUCED ANY OF THEM" -- and it sits unrepaired here, in a file that is REWRITTEN EVERY RUN and
// COMMITTED. It began biting the moment a second box started running the sweep for real:
//
//   * Keith's Windows rig cannot `git pull`. Its verify run rewrites this file, git refuses to overwrite a
//     dirty working copy, and the pull aborts. That has now blocked four pulls in one session, each time
//     costing a round of confusion about why a fix had not arrived.
//   * Worse than the conflict: if that box ever committed, its readings would land in the SAME fields as this
//     one's with nothing to tell them apart. His sweep puts 231 gates over the 3,000 ms budget; this box puts
//     a handful. Those are two machines disagreeing, and the record cannot express that -- so whichever ran
//     last would simply be the truth.
//
// So the record names its box, and a DIFFERENT box writes its own file instead of overwriting this one. That
// is the tree's existing convention rather than a new idea: `.local.json` is per-machine state (see
// host-timings.local.json, vba-archive.local.json, services.local.json) and is gitignored.
//
// *** THE READERS ARE DELIBERATELY NOT REDIRECTED, AND THAT IS A LIMIT RATHER THAN AN OVERSIGHT. *** Fifteen
// modules read this file. On a foreign box they go on reading THIS box's timings, which is wrong in a way
// hostScale already exists to absorb (it scales a budget by what the local machine has actually done). What
// changes here is only that a foreign box can no longer silently overwrite the shared record, and that the
// record says who wrote it. Making fifteen readers host-aware is a different round with a different risk.
// v4800 (#87): ONE OF THEM IS REDIRECTED NOW -- the sweep's own choice of gates, through ownTimings below, the one
// whose cost was measured: ~100 gates read "now over budget" at every verify of a session whose box no record named.
// The other readers (sweepCoverage, recordInputs, mechanical among them) still read the shared file, unchanged here.
export const LOCAL_TIMINGS = "tools/ship/sweep-timings.local.json";

/**
 * Where THIS box's timings belong, and why. Returns { file, host, foreign, why }.
 *
 * An UNCLAIMED record (no host, which is every record written before v4647) is adopted by the next box to
 * write it. That is right rather than convenient: the numbers in it were produced by whichever box has been
 * running the sweep, and that is the box about to write.
 */
export function timingsTarget(prior, { file = DEFAULTS.timingsFile, local = LOCAL_TIMINGS, id = boxId(),
                                        handovers = RECORD_HANDOVERS } = {}) {
    const was = prior && prior.host;
    if (!was) return { file, host: id, foreign: false, why: `no box was named in the record; ${id} adopts it` };
    const owner = ownerOf(was, handovers);
    // the handover is asked FIRST: a box that handed the record on names itself in `host` until the new owner
    // writes, and reading that as ownership would make two owners -- the hostScale-selfcheck row caught it
    // v4819: `was` and the rows read through canonicalId, so a record that names a box in v4796's megabyte form names it
    if (canonicalId(was) === id && owner === id) return { file, host: id, foreign: false, why: `this box (${id}) owns the record` };
    if (owner === id) {
        // the LAST row naming this box, since v4818 a box can be handed the record more than once
        const h = [...handovers].reverse().find((x) => canonicalId(x.to) === id);
        return { file, host: id, foreign: false,
                 why: `the record names ${was}, which handed it to this box (${id}) at ${h ? h.at : "?"}` };
    }
    return { file: local, host: id, foreign: true,
             // v4819: the record's host as WRITTEN where no handover moved it -- hostScale-selfcheck's "names BOTH boxes" row
             why: `the record belongs to ${owner !== canonicalId(was) ? `${owner} (handed over from ${was})` : was} and this box ` +
                  `is ${id} -- writing ${local} instead, because two machines' runtimes in one set of fields is ` +
                  `not a record, it is whichever ran last` };
}

// *** v4778 -- THE OWNER BOX RETIRED, SO OWNERSHIP MOVES BY A DATED RECORD, NEVER BY EDITING `host`. ***
//
// boxTimings.mjs's v4679 header saw this coming: the record's host is "a LINUX 4-core container ... ephemeral
// and gone, and a new one hashes differently because boxId() includes an md5 of the CPU model". At v4778 it
// happened. The container restarted mid-round as linux-x64-4c-16096mb-420793, the shared record still named
// linux-x64-4c-16096mb-142c0d, and every writer here refused it -- correctly -- so the rotation that
// capReading, sweepCoverage and recordReach read could no longer be recorded by anyone, on any box.
//
// The one-line fix, rewriting `host` to the new box, is the thing v4647 exists to forbid: it would file one
// machine's runtimes under another's name. A handover is different in kind -- it says WHO may write next and
// leaves every existing entry attributed to the box that measured it (each carries its own `at`). Keith chose
// the rig as the new owner at v4778, because it is the only box that persists: a sandbox changes silicon on
// every restart, so handing the record to one would strand it again at the next. Every other box, the retired
// one included, keeps writing its own file.
//
// The chain is followed, so a later handover appends a row rather than editing this one, and a box that has
// handed the record on is refused like any stranger -- two owners is the defect, not a convenience.
export const RECORD_HANDOVERS = Object.freeze([
    Object.freeze({ at: "v4778", from: "linux-x64-4c-16096mb-142c0d", to: "win32-x64-12c-32678mb-b70b27",
        decidedBy: "Keith",
        evidence: "142c0d is the host of every sandbox reading from v4647 to the post-merge full sweep of " +
                  "2026-09-29T03:33Z; the container restarted at about 15:20Z and came back as 420793. The rig's " +
                  "id is read off its own v4777 clone verify, where it reports itself 13 times." }),
    // *** v4813 -- AND BACK, BECAUSE A RECORD THE VERIFYING BOX REWRITES ON EVERY VERIFY CANNOT HOLD STILL. ***
    // The rig owned the record for two rounds of clone verifies. Its first full re-timing evicted 152 gates (a
    // median 1.57x slower than the sandbox, every one confirmed alone) and three ratchets frozen on the sandbox's
    // population went red; moving the 3000 ms line by that median (Keith's first call) cleared them, and the
    // NEXT rig verify moved 25 more gates across it -- 16 sandbox readings re-timed for the first time, 9 rig
    // readings within a few percent of the line -- and recordReach (54 of 50) and four sweepCoverage rows were
    // red again. About 60 gates sit within 10% of any line chosen on the rig's record, so the history gates
    // would flip every round. Keith chose to hand the record back to the sandbox: one stopwatch, written by the
    // round's own sweep, with the rig reading its membership as a foreign box and writing only its .local.json --
    // the arrangement v4777 shipped under. When a sandbox restart changes the id, the answer is another dated
    // row here, not a hand-off to a box that rewrites the record in every verify.
    Object.freeze({ at: "v4813", from: "win32-x64-12c-32678mb-b70b27", to: "linux-x64-4c-16095mb-142c0d",
        decidedBy: "Keith",
        evidence: "the rig's record at 81d33d5a, after its owner-line verify of 228ff99e: 484 of 1,926 gates outside " +
                  "a 4,710 ms line and recordReach 54 unchecked against 50, both moved by that one verify. 16095mb-" +
                  "142c0d is this sandbox's boxId() at v4813 -- the same CPU hash as the v4778 sender, 1 MB less " +
                  "memory reported -- and the shared record is restored to 4c904f50's, the last the sandbox wrote." }),
    // v4815 -- THE SANDBOX RESTARTED ON A DIFFERENT CLOUD HOST, AND THE ANSWER IS THE ROW THE v4813 NOTE PREDICTED. The
    // container came back at 2026-10-06 11:49 on a Xeon @ 2.80GHz (md5 420793) where 142c0d was @ 2.10GHz, so every
    // sweep and rotation here became a foreign box's and wrote only the .local.json. Which host sits under a session is
    // not the session's to choose; the record follows the sandbox by a dated row, as before.
    Object.freeze({ at: "v4815", from: "linux-x64-4c-16095mb-142c0d", to: "linux-x64-4c-16095mb-420793",
        decidedBy: "Keith",
        evidence: "boxId() read linux-x64-4c-16095mb-420793 after the 11:49 restart; three re-timings (capReading, " +
                  "referenceKind, timingRecords, all exit 0) went to sweep-timings.local.json and their exit-1 codes " +
                  "from v4815's first verdict stayed in the record, keeping redAction red. 420793 is a box the " +
                  "record's boxLegend already knew (16075mb, 2.80GHz) at an earlier round." }),
    // v4818 -- AND BACK. The container restarted onto the 2.10GHz host again (md5 142c0d), so the v4818 rotation's
    // forty readings went to .local.json and it was reverted. Keith chose the handover over shipping read-only. This
    // is the first row that RETURNS the record to a box that held it, which is what ownerOf's ordered walk is for.
    Object.freeze({ at: "v4818", from: "linux-x64-4c-16095mb-420793", to: "linux-x64-4c-16095mb-142c0d",
        decidedBy: "Keith",
        evidence: "boxId() read linux-x64-4c-16095mb-142c0d (Xeon @ 2.10GHz) at the v4818 rotation, which wrote 40 " +
                  "readings to sweep-timings.local.json and refused the shared record; that local file was deleted and " +
                  "the ledger it moved was restored. 142c0d held the record from v4813 to v4815." }),
    // v4838 -- TO 420793 AGAIN, DECIDED TWICE ON THE SAME DAY BY TWO SESSIONS, AND ONE ROW BECAUSE IT IS ONE HANDOVER. The
    // container has run on the 2.80GHz host since before v4832, so for five rounds every reading taken here went to
    // .local.json or a per-box file: v4834's reportFresh reading reached the rig only through sweep-timings.<box>.json,
    // and declaredCost's v4820 ratchet (statedRuntime and gateSelection, "paid when the record's owner re-times those
    // two") had no owner present to pay it. Keith answered the ownership question with this box. Main's denoiser arc
    // reached the same answer on its own merge: budgetEvidence went red on twelve gates absent from the record, which
    // only the owner's sweep can clear, and Keith chose the handover over registering the red. Both lines wrote this
    // row as v4838 (the label itself collided; see the v4842 changelog), and the v4842 merge keeps ONE: a second row
    // from 142c0d would never apply, since ownerOf's ordered walk has already moved the record to 420793.
    Object.freeze({ at: "v4838", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-420793",
        decidedBy: "Keith",
        evidence: "Keith's answer \"This box (420793)\" to the record-owner question on 2026-10-11. boxId() reads " +
                  "linux-x64-4c-16gb-420793 (Intel Xeon @ 2.80GHz) at v4838; the shared record still named 142c0d " +
                  "(@ 2.10GHz), last written 2026-10-11T00:24Z, and every write here since v4832 went to " +
                  "sweep-timings.local.json or sweep-timings.linux-x64-4c-16gb-420793.json. The denoiser arc's merge " +
                  "read the same boxId() throughout; its rotation (47 readings) and first verify's sweep went to " +
                  "sweep-timings.local.json and refused the shared record, and those local files were deleted at the " +
                  "handover, as at v4818. 420793 held the record from v4815 to v4818." }),
    // v4850 -- AND BACK TO 142c0d, BECAUSE A GATE THE RIG CANNOT TIME HAD NOWHERE TO BE RECORDED. The container restarted onto
    // the 2.10GHz host on 2026-10-13. tools/ship/tacticsTrain-selfcheck.mjs arrived at v4849 with no reading anywhere, so the
    // rig's sweep ran it as unmeasured and killed it at the 20 s cap ("nothing timed out alone under the cap"); its 382 s
    // reading here went to sweep-timings.local.json, which the rig never reads. Keith chose the handover again.
    Object.freeze({ at: "v4850", from: "linux-x64-4c-16gb-420793", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Hand over to 142c0d\" to the record-owner question on 2026-10-13. boxId() reads " +
                  "linux-x64-4c-16gb-142c0d after the restart; the shared record named 420793. The rotation that timed " +
                  "tacticsTrain-selfcheck (382,243 ms, exit 0) wrote sweep-timings.local.json and refused the shared " +
                  "record; that local file and its ledger were deleted at the handover, as at v4818 and v4838. " +
                  "420793 held the record from v4838 to v4850." }),
    // v4877 -- AND TO 420793 AGAIN, BECAUSE THE SANDBOX RESTARTED ONTO THE OTHER HOST AND THE ROUND'S GATES HAD NOWHERE TO BE RECORDED. Twenty-nine new gates (the submarine line's seventeen and the rotorcraft branch's twelve) were in no
    // shared record: budgetEvidence read 29 new since the capture, and four of them (pilotRotorMlp, pilotRotorPolicy, rotorTask, trainRotorPilot, 62 to 129 s each) were run by the quick sweep under its cap and timed out alone. Their
    // readings went to sweep-timings.local.json, which nothing else reads. Keith chose the handover.
    Object.freeze({ at: "v4877", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-420793",
        decidedBy: "Keith",
        evidence: "Keith's answer \"yes, hand over the record\" to the record-owner question on 2026-10-19. boxId() reads linux-x64-4c-16gb-420793 at v4877; the shared record still named 142c0d, captured 2026-10-18T04:53Z. " +
                  "The round's rotation (22 readings, twice) and its four single-gate readings went to sweep-timings.local.json and refused the shared record; those local files and their ledger are deleted at the handover, as at v4818, v4838 and v4850. " +
                  "142c0d held the record from v4850 to v4877." }),
    // v4880 -- AND TO 142c0d, BECAUSE THE SANDBOX CAME BACK ON THE OTHER HOST AGAIN AND THE ROUND'S GATES HAD NOWHERE TO BE RECORDED. The
    // orrery-seeded merge brought twelve gates and the ocean spike one; three verdicts on 142c0d each ended on the same three reds
    // (declaredCost naming oceanSpikePage as untimed, observedGates reading a shared record that has never seen the merge's gates,
    // sweepCoverage's share at 28.8% against 28.7%), all of them readings of a record only its owner can write. Keith's answer was
    // "i do give permission for the timing handover" on 2026-10-20, to the record-owner question put to him in the same session.
    Object.freeze({ at: "v4880", from: "linux-x64-4c-16gb-420793", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "boxId() reads linux-x64-4c-16gb-142c0d at v4880; the shared record still names 420793, captured by the v4877 round. " +
                  "The round's sweeps wrote tools/ship/sweep-timings.linux-x64-4c-16gb-142c0d.json and refused the shared record; " +
                  "that local file and its ledger are deleted at the handover, as at v4818, v4838 and v4850. 420793 held the record from v4877 to v4880." }),
    // v4897 -- AND TO 420793, BECAUSE THE SANDBOX CAME BACK ON THE 2.80GHz HOST AND THE ROUND'S GATES HAD NOWHERE TO BE RECORDED. Nine new gates (the beauty-pass round's eight and the flight page's camera gate) were in no shared record:
    // the first verdict read budgetEvidence at nine new against its handful of eight, declaredCost at one header against a shared reading, and the sweep's rotation and verdict wrote only sweep-timings.local.json. Keith chose the handover.
    Object.freeze({ at: "v4897", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-420793",
        decidedBy: "Keith",
        evidence: "Keith's answer \"This box, 420793\" to the record-owner question on 2026-10-25. boxId() reads linux-x64-4c-16gb-420793 at v4897; the shared record still named 142c0d, captured 2026-10-23T13:04Z. " +
                  "The round's rotation (34 readings) and first verdict's sweep went to sweep-timings.local.json and refused the shared record; that local file and its ledger are deleted at the handover, as at v4818, v4838, v4850 and v4877. " +
                  "142c0d held the record from v4880 to v4897." }),
    // v4912 -- AND TO 46f962, BECAUSE THE SANDBOX CAME BACK ON A THIRD HOST AND THE MERGED ROUND'S GATES HAD NOWHERE TO BE RECORDED. The merge of four lines brought 56 gates no record had a reading of, and this ship's first verdict read
    // budgetEvidence at 57 new against its handful, declaredCost at 28 headers with no shared reading, and its rotation and sweep wrote only sweep-timings.local.json. THE ROW FOLLOWS THE STANDING ARRANGEMENT (v4813, v4815, v4838,
    // v4850, v4880, v4897: the record follows the sandbox by a dated row), and Keith confirmed it on 2026-11-05 ("yes, keep the handover and continue") when asked.
    Object.freeze({ at: "v4912", from: "linux-x64-4c-16gb-420793", to: "linux-x64-4c-16gb-46f962",
        decidedBy: "Keith",
        evidence: "boxId() reads linux-x64-4c-16gb-46f962 at v4912 (this session's container, after the 2026-11-05 resume); the shared record still names 420793. The round's rotation (31 readings) and first verdict's sweep went to " +
                  "sweep-timings.local.json and refused the shared record; that local file and its ledger are deleted at the handover, as at v4818, v4838, v4850, v4880 and v4897. 420793 held the record from v4897 to v4912." }),
    // v4912 (later, same round) -- AND BACK: the worker restarted on 2026-11-05 and the container came up as 420793 again, so the record that had just followed the sandbox to 46f962 named a box that no longer existed. Verdict 4 went DO NOT SHIP on
    // sweepCoverage and timingRecords for that reason alone (the box could not rewrite the record). Keith decided it in the session ("Yes, hand it over") when asked.
    Object.freeze({ at: "v4912", from: "linux-x64-4c-16gb-46f962", to: "linux-x64-4c-16gb-420793",
        decidedBy: "Keith",
        evidence: "boxId() reads linux-x64-4c-16gb-420793 after the worker restart of 2026-11-05 (uptime 34 min at the first reading); the shared record names 46f962, the container this round's rotation and verdicts 1-3 ran on. " +
                  "Verdict 4's sweep wrote sweep-timings.local.json and refused the shared record ('the record belongs to 46f962')." }),
    // v4913 -- TO 142c0d, BECAUSE THE SANDBOX CAME BACK ON ANOTHER HOST AND THE ROUND'S 62 GATES HAD NOWHERE TO BE RECORDED. The merge of two chats' branches brought 62 gates no shared record had a reading of; the sandbox's verdict read budgetEvidence at 62 new against
    // its handful and "nothing timed out alone under the cap" at five of them, and THE RIG'S OWN CLONE-VERIFY WENT RED ON THE SAME CAUSE (17 slow new gates timed out under the cap: the rig is foreign to the record, so a gate no committed record has timed is run once under 20 s).
    // I had offered the rig's verdict as the gate instead and said the rig owns the record; it does not, the sandbox does by these rows, and the rig's red proved it. Keith decided it in the session on 2026-11-09 ("i say yes") when asked.
    Object.freeze({ at: "v4913", from: "linux-x64-4c-16gb-420793", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "boxId() reads linux-x64-4c-16gb-142c0d after the container restart of 2026-11-09; the shared record names 420793 (captured 2026-11-05T23:31Z). Keith's answer \"i say yes\" of 2026-11-09 to the handover question put to him after the rig's clone-verify of main v4913 failed on the 17 untimed slow gates. " +
                  "The sandbox's rotation and verdicts went to sweep-timings.local.json and refused the shared record; that local file and its ledger are deleted at the handover, as at v4818, v4838, v4850, v4880, v4897 and v4912. 420793 held the record from v4912 to v4913." }),
    // v4932 -- TO 46f962, BECAUSE THE SANDBOX RESTARTED ONTO THAT HOST MID-ROUND (2026-11-20) AND THE MERGED ROUND'S GATES HAD NOWHERE TO BE RECORDED. The merge of claude/inspiring-mayer-9mdcut and stations rounds 13-15 brought nine
    // gates no shared record had read; the verdict's sweep ran four of them (crabMlg1, flyEmdLplc2Gf, gfGain, stealthLoomStimuli, 28 to 56 s alone) as unmeasured and killed them at the 20 s cap ("nothing timed out alone under the cap"), and
    // the rotation and boxTimings readings went to sweep-timings.local.json and sweep-timings.linux-x64-4c-16gb-46f962.json, which the sweep's budget does not read. Keith chose the handover in the session.
    Object.freeze({ at: "v4932", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-46f962",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Yes, hand it over\" to the record-owner question on 2026-11-20. boxId() reads linux-x64-4c-16gb-46f962 after the container restart of 2026-11-20 (the round's first verdict printed 'the record belongs to " +
                  "linux-x64-4c-16gb-142c0d and this box is linux-x64-4c-16gb-46f962'); the shared record named 142c0d, captured 2026-11-20T06:18:42Z. The untracked sweep-timings.local.json and its ledger are deleted at the handover, " +
                  "as at v4818, v4838, v4850, v4877, v4880, v4897, v4912 and v4913; the tracked per-box record stays. 142c0d held the record from v4913 to v4932." }),    // v4933 -- BACK TO 142c0d, BECAUSE THE SANDBOX RESTARTED ONTO THAT HOST AND THE ROUND'S 106 NEW GATES HAD NOWHERE TO BE RECORDED. The round since v4932 (the PlayCanvas line, the duel
    // studies, the fly pathways) brought 106 gates no shared record had read; the first two verdicts' sweeps ran the slow ones (battleshipDuel, clusteredLights, smaaPassGPU, softShadows and others,
    // 20 to 100 s alone) as unmeasured and killed them at the 20 s cap, and the boxTimings and rotation readings went to sweep-timings.linux-x64-4c-16gb-142c0d.json and sweep-timings.local.json,
    // which a fresh clone on the rig does not read -- so the rig's verify would have run them unmeasured too. Keith chose the handover in the session.
    Object.freeze({ at: "v4933", from: "linux-x64-4c-16gb-46f962", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Hand over to 142c0d\" to the record-owner question on 2026-11-22. boxId() reads linux-x64-4c-16gb-142c0d at v4933 (the round's first verdict printed 'the record belongs to " +
                  "linux-x64-4c-16gb-46f962 and this box is linux-x64-4c-16gb-142c0d'); the shared record named 46f962, captured 2026-11-20T18:27:08Z. The untracked sweep-timings.local.json and its ledger are deleted at the handover, " +
                  "as at v4818, v4838, v4850, v4877, v4880, v4897, v4912, v4913 and v4932; the tracked per-box record stays. 46f962 held the record from v4932 to v4933." }),    // v4937 -- TO 46f962 AGAIN: the container restarted on 2026-12-02 onto the 2.30GHz host, and the publish merge of five branches brought 78 gates no shared record
    // had read (recordDrift's sweep timings and closings); their alone readings would have gone to sweep-timings.local.json, which the rig's clone does not read.
    Object.freeze({ at: "v4937", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-46f962",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Hand it over\" to the record-owner question on 2026-12-02. boxId() reads linux-x64-4c-16gb-46f962 (Xeon @ 2.30GHz) after the container restart of " +
                  "2026-12-02 (the merge's quick sweep printed 'the record belongs to linux-x64-4c-16gb-142c0d and this box is linux-x64-4c-16gb-46f962'); the shared record named 142c0d, captured " +
                  "2026-11-30T14:32:53Z. The untracked sweep-timings.local.json is deleted at the handover, as at v4818 and every row since; the tracked per-box record stays. 142c0d held the " +
                  "record from v4933 to v4937." }),
    // 2026-12-21 (Round P of sprite stacking, on claude/sweet-lovelace-8leivh) -- BACK TO 142c0d: this session runs on that host, and Round P's two new gates
    // (spriteStackP-selfcheck and spriteStackPRun-selfcheck) had nowhere to be recorded: sweepRotation --gate wrote them to sweep-timings.local.json, which
    // recordDrift reads as "sweep timings" STALE and the rig's clone does not read. Keith chose the handover in the session. No version number is given here:
    // the publishing chat assigns those.
    Object.freeze({ at: "2026-12-21 (Round P)", from: "linux-x64-4c-16gb-46f962", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Hand it over\" to the record-owner question on 2026-12-21. boxId() reads linux-x64-4c-16gb-142c0d (sweepRotation --gate printed 'the record belongs to " +
                  "linux-x64-4c-16gb-46f962 and this box is linux-x64-4c-16gb-142c0d'); the shared record named 46f962, captured 2026-12-18T21:19:17.418Z. The untracked " +
                  "sweep-timings.local.json and sweep-rotation.local.json are deleted at the handover, as at v4818 and every row since; the tracked per-box record stays. " +
                  "46f962 held the record from v4937 to this row." }),
    // 2026-12-25 (main merged into the rain garden's branch, on claude/wizardly-einstein-wr30pd) -- TO 46f962 AGAIN: the container came back on that host, and the garden's 37 gates had nowhere to be
    // recorded, so recordDrift read "sweep timings" STALE and budgetEvidence, timingKind and recordDrift's own gate stood red. Keith chose the handover in the session. A chat whose
    // container is still 142c0d hands the record back with a row of its own before it writes. No version number is given here: the publishing chat assigns those.
    Object.freeze({ at: "2026-12-25 (the rain garden)", from: "linux-x64-4c-16gb-142c0d", to: "linux-x64-4c-16gb-46f962",
        decidedBy: "Keith",
        evidence: "Keith's answer \"Move the time record\" to \"May I move the record of check times to the machine I'm on now, on the garden's branch?\" on 2026-12-25. boxId() reads " +
                  "linux-x64-4c-16gb-46f962 (timingsTarget answered 'the record belongs to linux-x64-4c-16gb-142c0d and this box is linux-x64-4c-16gb-46f962'); the shared record named 142c0d, " +
                  "captured 2026-12-18T21:19:17.418Z. The untracked sweep-timings.local.json and sweep-rotation.local.json are deleted at the handover, as at v4818 and every row since; the " +
                  "tracked per-box record stays. 142c0d held the record from 2026-12-21 (Round P) to this row." }),
    // 2026-12-31 (faster tests, on claude/busy-wozniak-3g5zgb, for v4956) -- BACK TO 142c0d: the container came back on that host, and the readings of the gates made quicker went to
    // sweep-timings.local.json, which no clone reads. Keith chose the handover in the session. A chat whose container is still 46f962 hands the record back with a row of its own before it
    // writes. No version number is given here: the publishing chat assigns those.
    Object.freeze({ at: "2026-12-31 (faster tests)", from: "linux-x64-4c-16gb-46f962", to: "linux-x64-4c-16gb-142c0d",
        decidedBy: "Keith",
        evidence: "Keith's answer \"yes, move the timing record to this machine\" to \"May I move the shared timing record to the machine I'm on now?\" on 2026-12-31. boxId() reads " +
                  "linux-x64-4c-16gb-142c0d (sweepRotation printed 'the record belongs to linux-x64-4c-16gb-46f962 and this box is linux-x64-4c-16gb-142c0d'); the shared record named 46f962, " +
                  "captured 2026-12-31T02:26:14.274Z. The untracked sweep-timings.local.json and sweep-rotation.local.json are deleted at the handover, as at v4818 and every row since; the " +
                  "tracked per-box record stays. 46f962 held the record from 2026-12-25 (the rain garden) to this row." }),
]);

/** The box that may write a record whose `host` reads `host`, after following every handover. */
// *** v4818 -- ROWS ARE APPLIED IN THE ORDER THEY WERE DECIDED, BECAUSE A BOX CAN GET THE RECORD BACK. *** The walk
// took the FIRST row naming the current box and stopped at a box it had already seen. That is a fine reading of a
// chain that never revisits anybody, and the sandbox's two cloud hosts are exactly a chain that does: 142c0d handed
// to 420793 at v4815 and 420793 hands back at v4818. Traced before the row was written, the old walk returned
// 420793 for a record whose host is 420793 -- the handover would have been ignored, silently, and every write would
// have kept going to .local.json. The table is append-only and dated, so its order IS the history: apply each row
// whose `from` is the current owner, in order. On a chain that never revisits a box this is the same answer.
// v4819 -- AND EVERY ID IS READ IN ONE FORM. The rows were written while boxId() carried megabytes; the line merged in at
// v4819 has carried whole gigabytes since v4796, so the same box is `16095mb` in a row and `16gb` in boxId(). The walk
// compares canonicalId()s and returns one, so `ownerOf(x) === boxId()` asks the question it always asked.
export function ownerOf(host, handovers = RECORD_HANDOVERS) {
    let h = canonicalId(host);
    for (const x of handovers) if (canonicalId(x.from) === h) h = canonicalId(x.to);
    return h;
}

// v4778 rig run: path.resolve, not path.join -- `--timings C:\\x.json` (or /tmp/x.json) is an ABSOLUTE path, and join
// glued it under the tree, so the file the caller named was never the file read.
export function readTimings(file = DEFAULTS.timingsFile, root = ENG) {
    try { return JSON.parse(fs.readFileSync(path.resolve(root, file), "utf8")); } catch { return { captured: null, timings: {}, codes: {}, observed: {} }; }
}

/**
 * v4800 (#87) -- THE RECORD THIS BOX'S SWEEP CHOOSES ITS GATES BY. Returns { rec, file, own, why }.
 *
 * timingsTarget answers WHERE this box's readings go; this answers which readings choose the gates, and the two
 * were never the same question. Until now the sweep always chose by the shared record, so a box that did not own
 * it chose by another machine's stopwatch: ~100 gates read over budget at every verify on this session's box,
 * because the record belonged to an id no live box has. That box's own readings were written, every sweep, to
 * LOCAL_TIMINGS -- and never read back. They are read back now:
 *
 *   - the shared record, if this box owns it or nobody does (timingsTarget's own rule for who may write it);
 *   - else LOCAL_TIMINGS, if THIS box wrote it -- a full sweep's readings, the file a foreign box writes;
 *   - else the shared record still, said as such (`own: false`): a box's first sweep has nothing of its own.
 *
 * The per-box files (boxTimings.FILES.perBox) are not candidates: recordLocal writes a handful of entries there,
 * and a record that does not cover the tree would make every gate it lacks "unmeasured", run regardless of cost.
 */
export function ownTimings(shared, { file = DEFAULTS.timingsFile, local = LOCAL_TIMINGS, root = ENG, id = boxId() } = {}) {
    // v4819: whose record it is is ownerOf()'s answer -- the handovers the other line keeps -- not the `host` field alone
    const was = shared && shared.host, owner = was ? ownerOf(was) : null;
    if (!was || owner === id) return { rec: shared, file, own: true, why: was ? `this box (${id}) owns ${file}` : `${file} names no box; ${id} adopts it` };
    const mine = readTimings(local, root);
    if (canonicalId(mine.host) === id && Object.keys(mine.timings || {}).length > 0)
        return { rec: mine, file: local, own: true, why: `${file} belongs to ${owner}; choosing by this box's own ${local}` };
    return { rec: shared, file, own: false, why: `${file} belongs to ${owner} and this box (${id}) has no record of its own yet; choosing by ${owner}'s` };
}

/**
 * *** v4899 -- A GATE THIS BOX HAS NEVER TIMED, BUT ANOTHER BOX HAS TIMED OVER THE BUDGET, IS NOT "UNMEASURED". *** ownTimings chooses by THIS box's own record, and a gate that record has no row for is run as a new gate
 * (selectGates: `ms == null` -> unmeasured, run). That is right for a gate nobody has timed and WRONG for one the record's owner timed at 18 to 800 seconds: at v4898 the merged fish, submarine and jet branches brought ten
 * such gates, the rig's own record (made before the merge) had no row for them, and the rig's sweep ran all ten under the 20 s cap and killed them alone -- "nothing timed out alone under the cap" -- on a tree whose every
 * gate finishes green on the box that timed them (brain/jetFight 23 s, pilotDroneMlp 18 s, fishCaveExport 75 s, trainDogfightLeague 802 s). v4850 and v4877 met the same shape and answered it by handing the shared
 * record to whichever box needed it. This answers it at the selection: a gate missing from `own` that `shared` has a reading ABOVE the budget for is moved from run/unmeasured to skipped and NAMED. The foreign reading is
 * evidence a gate is EXPENSIVE, never that it is cheap -- a foreign reading under the budget carries nothing, and the gate runs as new as before -- and it is never written into this box's record (two machines'
 * runtimes in one set of fields is not a record). Pure; returns the gates carried over with the reading that carried them, and edits `sel` in place.
 */
export function carryOverForeign(sel, own, shared, budgetMs) {
    const carried = [];
    if (!own || !shared || own.rec === shared) return carried;             // this box owns the shared record, or has none of its own: nothing is foreign
    const mine = (own.rec && own.rec.timings) || {}, theirs = shared.timings || {};
    for (const g of [...sel.unmeasured]) {
        const f = theirs[g];
        if (mine[g] != null || typeof f !== "number" || !(f > budgetMs)) continue;
        carried.push({ gate: g, ms: f });
    }
    if (carried.length) {
        const drop = new Set(carried.map((c) => c.gate));
        sel.run = sel.run.filter((g) => !drop.has(g)); sel.unmeasured = sel.unmeasured.filter((g) => !drop.has(g)); sel.skipped = sel.skipped.concat([...drop]);
    }
    return carried;
}

/**
 * Which gates to run: every enumerated gate whose last observed time is under the budget, plus every gate
 * with no observation at all (new gates always earn one). Returns { run, skipped, dropped, unmeasured }.
 */
// *** v4536 -- ONE SLOW HOUR EVICTED A GATE, AND THE MEASUREMENT SAYS ONE CROSSING IS WEAK EVIDENCE. ***
//
// v4408 stopped a STARVED PARALLEL reading from evicting a gate: a green gate that crosses the budget 8-way is
// re-run alone before its time is filed. That was right and it is not enough, because the serial confirm is
// itself taken at the end of a 1,200-gate sweep and this box is not the same box from hour to hour. MEASURED
// at v4536, serial against serial, on gates whose code has not changed since the earlier reading:
//
//     microfacetVndf  3184 -> 3613   1.13x        probeLab   3193 -> 4337   1.36x
//     water2d         3143 -> 3546   1.13x        meshLine   2792 -> 3804   1.36x
//     slugReupload    3129 -> 3507   1.12x
//
// Within one hour those gates repeat to about 2% (probeLab: 4398 / 4425 / 4337). Across hours they move up to
// 36%. *** SO A SINGLE CROSSING IS A READING FROM ONE HOUR AND NOT A PROPERTY OF THE GATE, *** and roughly
// thirty gates sit close enough to 3,000 ms for that to decide their fate -- which is the treadmill that has
// fed a named straddler list in three consecutive rounds.
//
// THE REPAIR IS v4297'S OWN DISCIPLINE, APPLIED TO TIME. A red is not a red until it is confirmed alone; a
// crossing is not an eviction until it is confirmed on a LATER SWEEP. Nothing is forgiven: a gate that is
// genuinely over goes out one sweep later than it used to, and the count is visible in the timings file. This
// is not a tolerance band -- v4531 refused one, rightly, because a band forgives every future boundary case
// silently and this forgives nothing; it asks for the reading to be reproduced.
//
// AND IT IS NOT THE REPAIR THE BACKLOG PROPOSED, because that one was measured and does not work. See
// BUDGET_DRIFT_V4536 in sweepCoverage.mjs for the reference-workload experiment and why a scalar normaliser
// cannot carry this.
export const MIN_CROSSINGS_TO_EVICT = 2;

/**
 * The crossing count after a sweep: incremented for a gate that came in over budget, and DELETED for one that
 * came back under. Consecutive crossings, not a lifetime tally -- and that distinction is the whole rule. A
 * gate that straddles crosses about half the time, so a tally that never resets evicts every straddler within
 * a few sweeps while still calling itself corroboration. Pure and exported so the reset is driven on a
 * fixture: the first draft kept it inside the writer, where the only sabotage that mattered went 0 red.
 */
// *** UNNUMBERED (2026-11-28) -- A GATE KILLED AT THE CAP ALONE IS EVICTED ON THAT READING, BECAUSE IT IS NOT THE
// READING THIS RULE WAS WRITTEN FOR. *** The two-crossings rule protects a gate near the line from one hour's
// drift, measured above at up to 1.36x. A gate the cap killed ALONE (its serial run timed out) read at least
// capMs / budgetMs -- 6.7x at today's 20 s cap -- with nothing else running, which no drift explains. Left on
// probation it was run again at the next verify and killed again: the rig's second clone-verify of v4936 (an
// 8 GB 8-core Windows box choosing gates by the sandbox's record) failed on deviceReach-selfcheck exactly so, at
// 20,746 ms and then 21,267 ms, each time "nothing timed out alone under the cap". So such a reading takes the
// count straight to MIN_CROSSINGS_TO_EVICT. A LOADED kill, and an alone reading that finished over the line,
// count one as before.
export function countCrossings(prior, rows, budgetMs) {
    const out = { ...(prior || {}) };
    for (const r of rows) {
        const ms = r.serialMs ?? r.parallelMs;
        const killedAlone = r.serialMs != null && r.serialTimedOut === true;
        if (ms > budgetMs) out[r.gate] = killedAlone ? Math.max(MIN_CROSSINGS_TO_EVICT, (out[r.gate] || 0) + 1) : (out[r.gate] || 0) + 1;
        else delete out[r.gate];
    }
    return out;
}

/**
 * *** v4566 -- INCREMENTAL SELECTION, AND IT IS OFF BY DEFAULT ON PURPOSE. ***
 *
 * tools/ship/inputSets.mjs can say what each gate reads and whether any of it has moved, so a sweep could run
 * only the gates whose inputs changed. That is a real saving and it is also the only change in this file that
 * can produce a SILENT FALSE GREEN -- every other failure here announces itself, and a gate that should have
 * run and did not announces nothing at all.
 *
 * So `inputRecord` is an opt-in parameter, and the sweep's own runs report what it WOULD have skipped without
 * acting on it. That number accumulates across rounds in plain sight, which is the evidence anybody should
 * want before trusting the mechanism, and it costs one hash of each recorded input rather than a gate run.
 * When the number has been watched long enough to be boring, turning it on is a one-line change with a
 * measured history behind it instead of an argument.
 */
/**
 * *** THE FALSE REDS, AS ROWS. A NAMED FUNCTION BECAUSE AN INLINE `.length` IS WHAT THIS REPLACED. ***
 *
 * A gate that is RED under -P and GREEN alone was starved by the other workers -- redCensus's two-phase rule,
 * and the reason phase 2 exists. It was counted and the rows discarded, so Keith's gen-9 run could report
 * "143 false red", 11% of its swept population against 7 of 46 measured here, AND NAME NOT ONE OF THEM.
 *
 * Exported so a fixture can drive it: an empty list proves nothing about a mapping, and the live tree
 * produces false reds only under contention nobody can summon on demand.
 *
 * `ratio` is parallel time over serial time -- how much the other workers cost that gate.
 *
 * *** AND IT IS null FOR A CAPPED RUN, WHICH v4647c GOT WRONG ONE ROUND AFTER BUILDING THIS. *** This file's
 * own budgetIsOwn declaration, forty lines up, says it plainly: capMs is a SIGKILL ceiling and "a reading it
 * produces is the cap's clock rather than a runtime, which is why such entries are marked `capped` and NEVER
 * COMPARED AGAINST A MEASUREMENT". The first version divided that clock by a real serial time and printed the
 * quotient as starvation.
 *
 * Keith's gen-9 run is what showed it. Of the twenty worst by that bogus ratio, NINETEEN had a parallel time
 * of 20,123-23,704 ms against a cap of 20,000 -- they were KILLED, not slowed -- and the "ratio" was really
 * 20000/serialMs, so it ranked the FASTEST gates as the most starved. One was a genuine slowdown
 * (splatSort, 11,566 -> 1,715 ms) and it sorted sixteenth.
 *
 * So `capped` is its own field, read from the phase-1 timeout the row already carried, and a capped row gets
 * no ratio at all. The two populations answer different questions: a gate SLOWED 6x is fighting for CPU, a
 * gate KILLED at 20 s while taking 2 s alone is on a box that cannot run this many at once.
 */
export function falseRedsOf(rows, phase1 = new Map()) {
    return (rows || [])
        .filter((r) => r.verdict === VERDICT.GREEN && r.from === "serial")
        .map((r) => {
            const capped = !!r.parallelTimedOut;
            return { gate: r.gate, parallelMs: r.parallelMs, serialMs: r.serialMs, capped,
                     parallelCode: (phase1.get(r.gate) || {}).code ?? null,
                     ratio: !capped && r.parallelMs && r.serialMs ? +(r.parallelMs / r.serialMs).toFixed(2) : null };
        })
        // capped first -- they are the louder finding -- then real slowdowns worst-first. Never one ordering
        // over two quantities, which is what mixing a cap into a ratio produced.
        .sort((a, b) => (b.capped - a.capped) || ((b.ratio || 0) - (a.ratio || 0)));
}

/** The two populations, counted apart, because they have different causes and different answers. */
export function falseRedSplit(list) {
    const capped = (list || []).filter((f) => f.capped);
    return { capped: capped.length, slowed: (list || []).length - capped.length, of: (list || []).length };
}

// ---- THE BOX, AS A MULTIPLIER ---------------------------------------------------------------------------
//
// *** v4672 -- THE WALL IS ABSOLUTE AND THE READINGS ARE NOT, SO A SLOW HOUR EVICTS GATES FOR A PROPERTY OF
// THE BOX. ***
//
// selectGates compares timings[g] against a FIXED 3,000 ms. The number on the left was taken on whatever
// machine, at whatever load, ran the sweep that filed it -- and this file's own note has said since v4536
// that "this box moves 12-36% between hours on unchanged code". A gate whose honest cost is 2,800 ms,
// measured during a 26% hour, is filed at 3,528 and then never runs again: the rotation is what eventually
// re-times it, but until it does, the gate is out of every ship. THE GATE WAS NOT SLOW. THE HOUR WAS.
//
// MEASURED ON THIS FILE, against the budget as it stands: a box running 10% slow would wrongly evict 26
// gates, 26% slow 86, 50% slow 170, 100% slow 299. Those are gates that pass, cost under budget, and
// disappear from the ship for a reason that is not about them.
//
// *** WHAT CAN BE MEASURED FROM THE FILE, AND WHAT CANNOT. *** serialRing holds the last three UNCONTENDED
// readings per gate (v4648). A pass that re-ran 185 gates which already had prior readings therefore carries
// 185 paired observations of the same work on the same code, and the median of new/prior is a reading of
// THE BOX rather than of any gate. The most recent pass in this file measures 0.9853 over n=185 (p10 0.941,
// p90 1.031) -- that box ran 1.5% FASTER than its own history. The other 21 passes in the file have zero
// usable pairs between them, because the ring is three long and they are old; they get no entry, and a gate
// whose reading came from one of them is normalised by 1 and says so. AN ABSENT SCALE IS NOT A SCALE OF 1
// DRESSED UP -- scaleOfGate returns `measured: false` for it, and the gate asserts on that field.
//
// *** THE ASSUMPTION THIS MAKES, STATED RATHER THAN HIDDEN. *** The scale is measured on SERIAL readings and
// applied to timings[g], which is usually a CONTENDED one (v4556's `contended`). That assumes a slow box
// slows both alike. Nothing in this file can test it -- there is no parallel ring -- so the normalisation is
// bounded on both sides instead of trusted:
//
//   ASYMMETRIC. Only a scale ABOVE 1 moves anything: ms / max(1, scale). A pass that ran FAST leaves its
//   readings alone. This is not symmetry-for-its-own-sake being refused -- it was measured. Dividing by
//   0.9853 makes the wall stricter and would evict five gates TODAY (fresnelJoin 2970, pathStrat 2969,
//   magmapDevice 2966, carveJudged 2962, domToTexture 2962 -- all four to ten milliseconds under the wall,
//   all of them thrown out by a correction for a box that was never slow). Asymmetric admits 0 and evicts 0
//   on today's file, and still saves every one of the 26 / 86 / 170 / 299 above.
//
//   CAPPED at SCALE_MAX. A gate admitted by this rule has a raw reading of at most budgetMs * SCALE_MAX, so
//   the worst case of the assumption being wrong is a 6-second gate in a 3-second ship, not a 60-second one.
//   The cap is what makes the failure bounded rather than open: at a 2.5x box it declines to rescue 84 of
//   370, which is the cap working and not a bug.
//
//   FLOORED at SCALE_MIN_N pairs. Fewer than thirty and there is no scale, because the statistic is a median
//   over gates and a median over four gates is a reading of four gates. Of this file's 22 passes exactly one
//   clears it.
export const SCALE_MIN_N = 30;
export const SCALE_MAX = 2;

const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length;
                        return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };

/**
 * How fast the box was during one capture pass, relative to the history of the very gates it re-ran.
 *
 * Pure, and takes the two maps rather than the record, so a gate can drive it on a fixture. Every ratio is
 * one gate's newest uncontended reading over the median of ITS OWN earlier ones -- same gate, same code,
 * different hour -- so the gate cancels and what is left is the machine.
 */
export function boxScaleOf(serialRing, serialAt, stamp) {
    const ratios = [];
    for (const g of Object.keys(serialRing || {})) {
        if ((serialAt || {})[g] !== stamp) continue;
        const r = serialRing[g];
        if (!Array.isArray(r) || r.length < 2) continue;      // no prior: this gate has nothing to compare to
        const now = r[r.length - 1], was = median(r.slice(0, -1));
        if (!(now > 0) || !(was > 0)) continue;
        ratios.push(now / was);
    }
    const n = ratios.length;
    if (n < SCALE_MIN_N) return { scale: 1, n, measured: false,
        why: `${n} of the gates re-run in this pass had a prior reading to compare against; ${SCALE_MIN_N} are needed, so no scale was taken` };
    return { scale: +median(ratios).toFixed(4), n, measured: true,
        why: `median of new/prior uncontended ms over the ${n} gates this pass re-ran that already had history` };
}

/**
 * The scale that applies to timings[gate] -- which is to say, the scale of the pass that PRODUCED that
 * number. Keyed on at[gate] and nothing else: a gate's serial reading may well come from a different pass
 * than its filed ms, and a pass's scale is only evidence about the readings that pass took.
 */
export function scaleOfGate(prior, gate) {
    const stamp = ((prior || {}).at || {})[gate];
    const e = stamp ? ((prior || {}).boxScale || {})[stamp] : null;
    if (!e || e.measured !== true || !(e.scale > 0)) return { scale: 1, measured: false, n: (e || {}).n ?? 0 };
    return { scale: Math.min(SCALE_MAX, e.scale), measured: true, n: e.n };
}

/** The budget-comparable time: what this reading would have been on a box running at its own history's pace. */
export function normalisedMs(ms, scale) { return ms / Math.max(1, Math.min(SCALE_MAX, scale || 1)); }

/**
 * *** v4674 -- AUDIT A STORED SCALE AGAINST THE RING IT WAS TAKEN FROM, SPLIT BY WHETHER THE EVIDENCE SURVIVES.
 *
 * v4672 asserted that every stored boxScale entry recomputes from serialRing NOW. That could not hold: the
 * ring is a THREE-DEEP window and serialAt moves whenever a gate is re-timed, so one ordinary rotation --
 * or one recordTier run, which from v4674 files a reading per member -- ages a pass out of reproducibility.
 * MEASURED: four of the 36 gates behind one stored scale are tier members, so a single tier run takes that
 * pass to 32 contributors and the stored median stops matching. The entry is not wrong; its evidence has
 * aged, which is a different fact.
 *
 * INTACT (same contributor count) must reproduce to the digit -- that is what catches a hand edit. AGED is
 * reported and required only to stay well-formed. Exported so a gate can drive both branches on a fixture
 * rather than waiting for the tree to produce one.
 */
export function boxScaleAudit(serialRing, serialAt, boxScale, { minN = SCALE_MIN_N } = {}) {
    const stamps = new Set(Object.values(serialAt || {}));
    const eq = (a, b) => a && b && a.scale === b.scale && a.n === b.n && a.measured === b.measured;
    const intact = [], aged = [], bad = [], malformed = [];
    for (const k of Object.keys(boxScale || {})) {
        if (!stamps.has(k)) continue;                       // an `at`-stamp alias: audited by its serial twin
        const was = boxScale[k], now = boxScaleOf(serialRing, serialAt, k);
        if (now.n === was.n) { intact.push(k); if (!eq(was, now)) bad.push(k); }
        else {
            aged.push({ key: k, was: was.n, now: now.n });
            if (!(was.scale > 0) || was.measured !== true || !(was.n >= minN)) malformed.push(k);
        }
    }
    return Object.freeze({ intact, aged, bad, malformed });
}

/** The lookup selectGates wants, from a whole record. Returns 1 for every gate when the record knows nothing. */
export const scaleLookup = (prior) => (g) => scaleOfGate(prior, g).scale;

export function selectGates(all, timings, budgetMs, { crossings = null, minCrossings = MIN_CROSSINGS_TO_EVICT,
                                                      inputRecord = null, skipUnchanged = false,
                                                      scaleOf = null } = {}) {
    const run = [], skipped = [], unmeasured = [], onProbation = [], rescaled = [];
    for (const g of all) {
        const raw = timings[g];
        // *** v4672 -- THE COMPARISON IS AGAINST WHAT THIS GATE WOULD HAVE COST ON AN UNREMARKABLE BOX. ***
        // scaleOf is absent for every caller that hands this function a hand-made map, and then every
        // `scale` is 1 and `ms === raw` -- which is the rule as it stood before this parameter existed.
        const scale = scaleOf ? scaleOf(g) : 1;
        const ms = raw == null ? null : normalisedMs(raw, scale);
        if (raw != null && ms !== raw) rescaled.push({ gate: g, raw, ms: +ms.toFixed(1), scale });
        if (ms == null) { unmeasured.push(g); run.push(g); }
        else if (ms <= budgetMs) run.push(g);
        // *** PROBATION IS FOR A GATE THAT CROSSED, NOT FOR EVERY GATE ALREADY OUT. *** The first draft ran
        // anything over budget whose count was missing, which is the ENTIRE over-budget pool -- about three
        // hundred gates, the expensive ones, twice over before the counts settled. That is the cost the
        // rotation exists to spread out, paid at ship time instead. A missing count means "evicted before
        // v4536 and not by this rule", and those stay out: sweepRotation re-times them on its own schedule.
        // budgetExile-selfcheck caught this within the round by seeding a lie and watching it get run.
        else if (crossings && crossings[g] >= 1 && crossings[g] < minCrossings) { onProbation.push(g); run.push(g); }
        else skipped.push(g);
    }
    // The incremental pass runs LAST and only narrows `run`, so every rule above still decides membership --
    // a gate this would skip is one the budget already agreed to run. Reported either way; acted on only when
    // skipUnchanged is set.
    let unchanged = [];
    if (inputRecord) {
        const keep = [];
        for (const g of run) (skippable(g, inputRecord) ? unchanged : keep).push(g);
        if (skipUnchanged) { run.length = 0; for (const g of keep) run.push(g); }
    }
    // `rescaled` is every gate whose filed ms and budget-comparable ms differ, with both numbers and the
    // divisor -- so the question "did the normalisation move anything, and by how much" has an answer from
    // the return value rather than from re-deriving it. `admitted` is the subset it actually SAVED.
    const admitted = rescaled.filter((r) => r.raw > budgetMs && r.ms <= budgetMs).map((r) => r.gate);
    return { run, skipped, unmeasured, onProbation, unchanged, rescaled, admitted };
}

/** Reconcile serial reds against the register: known (with the record that names them) versus new. */
export function reconcile(rows, register = redRegister()) {
    const known = [], fresh = [], unmeasured = [], capped = [];
    for (const r of rows) {
        // timed out alone: not a verdict. v4692: but what it printed before the cap travels with it -- the rig's
        // v4691 verify capped deletionHarness and multigrid3dTiming, which run in 3 s alone there, and all the
        // log could say was their names.
        if (r.verdict === VERDICT.UNCONFIRMED) { unmeasured.push(r.gate); capped.push({ gate: r.gate, ms: r.serialMs, last: deathTail(r.serialTail) }); continue; }
        if (r.verdict !== VERDICT.RED) continue;
        if (register.has(r.gate)) known.push({ gate: r.gate, record: register.get(r.gate), ms: r.serialMs });
        // *** v4647i -- NO `kind` FIELD HERE, AND THAT IS A MEASURED CORRECTION. *** The first draft stored
        // `kind` and `name` on the row. Sabotage VG deleted both and NOTHING went red in either gate: the
        // report derives the classification from `code`, so the stored copy was never read. A second
        // spelling of one rule is the defect this session has spent rounds on -- and removing it buys a
        // property worth more than the field, which is that a result saved by ANY version of this tool
        // classifies identically, because the code is the only input.
        // *** v4648 -- `fail` IS CARRIED, AND THE v4647i NOTE ABOVE IS WHY THIS ONE IS DIFFERENT. ***
        // `kind` and `name` were removed because the report DERIVED them from `code`, so the stored copy
        // was a second spelling of one rule and sabotage VG proved nothing read it. These lines cannot be
        // derived from anything: they are the gate's own output, captured by the run that produced the
        // verdict and available nowhere else once the process is gone. reportLines prints them, so the
        // sabotage that deletes this field turns the report blank rather than leaving it identical.
        //
        // THE COST OF NOT HAVING THEM, MEASURED: v4648's ship stopped on "NEW RED
        // tools/ship/sweepCoverage-selfcheck.mjs exit 1" and nothing else. That gate is green when run
        // alone, so the evidence existed for the length of one process and was discarded. A whole round
        // went into inferring the cause from concurrent copies and got it wrong twice.
        else {
            // v4695: the streamed lines when the run carried them, the tail's otherwise (a saved run from before).
            const fail = r.serialFails && r.serialFails.length ? failLinesOf(r.serialFails.join("\n")) : failLinesOf(r.serialTail);
            // A gate with no failing row did not FIND anything -- it DIED. What it printed last is the only
            // thing anybody on another box has to go on, so it travels with the verdict.
            fresh.push({ gate: r.gate, code: r.serialCode, ms: r.serialMs, fail,
                         died: fail.length ? null : deathTail(r.serialTail) });
        }
    }
    return { known, newRed: fresh, unmeasured, capped };
}

// The convention every skipping gate in the tree already prints, and which selfchecks.mjs has read since v3941.
// v4674 -- EXPORTED, because tools/ship/recordTier.mjs now reads a gate's output too and a second
// spelling of "what a skip looks like" is the drift this tree has repaired most often.
export const SKIP_LINE = /-selfcheck:\s*(SKIPPED|skipped)\b/;

// The convention every skipping gate in the tree already prints, and which selfchecks.mjs has read since v3941.
/**
 * *** v4582 -- THIS RAN WITH stdio "ignore", WHICH IS WHY THE SKIP GUARD COULD NOT BE HERE. ***
 *
 * A skip produces exactly one piece of evidence -- the gate's own printed declaration -- and this runner threw
 * it away, deliberately, to stay cheap over 1,642 gates. From an exit code alone a skip is indistinguishable
 * from a fast pass, so the guard was not forgotten so much as unaffordable-looking.
 *
 * MEASURED BEFORE PAYING FOR IT: piping and keeping a 4 KB tail costs 1.4 ms a gate over eight gates timed three
 * times each -- inside the run-to-run noise, with two of the eight coming out FASTER captured -- and at most a
 * couple of seconds over a full sweep. The tail is bounded rather than accumulated because the whole point of
 * this runner is that it can afford to run everything.
 */
// *** v4568 -- THE CAP KILLED THE GATE AND LEFT ITS CHILDREN RUNNING, AND ONE OF THEM HOLDS A GPU. ***
//
// `p.kill("SIGKILL")` signals the direct child only. A gate that spawned anything of its own is SIGKILLed
// before it can clean up, its children are reparented to init, and they keep running -- for as long as they
// like. Measured on a fixture: zero orphans before, one after, from a single capped run.
//
// AND IT IS NOT A TIDINESS PROBLEM. tools/ship/headlessGpu-selfcheck.mjs deliberately spawns a child that
// PINS A WEBGPU DEVICE at module scope -- that is the trap it exists to gate -- and relies on spawnSync's
// own timeout to end it. If the PARENT is killed first that timeout never fires. One such orphan was found
// holding a device for FORTY-FOUR MINUTES on this box, and every GPU gate that ran in that window was
// competing with it. A gate slowed past the cap is then killed, orphaning more, which is a loop that grows
// the killed bucket this round is about: 140 gates, of which the GPU ones are heavily represented.
//
// `detached: true` makes the child a process-GROUP leader, and a negative pid signals the whole group -- so
// a gate's children die with it. The fallback is the old single-process kill, because a group kill can fail
// if the child never got as far as forming a group, and a cap that throws instead of killing is worse.
//
// *** v4695 -- AND ON WINDOWS `detached` WAS WHAT MADE GATES SLOW, AND IT BOUGHT NOTHING THERE. *** On win32 libuv
// runs a detached child as DETACHED_PROCESS: it has NO console. Every console program such a gate starts then
// gets a console of its own, created per child, because node's spawn defaults windowsHide to false. Keith's rig:
// deletionHarness-selfcheck -- which runs `node --check` once per character of a 36-character string -- took
// 3.5 s under failLines (spawnSync, attached) and was CAPPED at 20 s in the v4691 AND v4694 verifies, both times
// right after the row before that survey; rigRunner, which also spawns, was capped with it. The group kill
// `detached` exists for is POSIX-only -- process.kill(-pid) throws on Windows and the fallback killed the gate
// alone -- so on win32 the gate is now started ATTACHED with windowsHide (a hidden console its children share),
// and the cap kills the whole tree with `taskkill /T /F`, which is what ai-bridge/processBridge.js already does.
// SWEK_SWEEP_DETACHED=1 restores the old launch, for the A/B that confirms it: `failLines --as-sweep`.
/** How long a cap kill has to produce an exit before the sweep stops waiting for one (v4695). */
export const KILL_CONFIRM_MS = 10000;

export function sweepLaunch(env = process.env, platform = process.platform) {
    const win = platform === "win32" && env.SWEK_SWEEP_DETACHED !== "1";
    return { detached: !win, windowsHide: win, treeKill: win ? "taskkill" : "group" };
}

function killTree(p, how) {
    if (how === "taskkill") {
        try {
            // taskkill's own output is not a gate's and carries nothing the exit listener does not; spelled as an array so
            // skipReading-selfcheck's `stdio: "ignore"` scan -- which is about discarding a GATE's output -- stays exact.
            const k = spawn("taskkill", ["/PID", String(p.pid), "/T", "/F"], { windowsHide: true, stdio: ["ignore", "ignore", "ignore"] });
            k.on("error", () => { try { p.kill("SIGKILL"); } catch {} });
        } catch { try { p.kill("SIGKILL"); } catch {} }
        return;
    }
    try { process.kill(-p.pid, "SIGKILL"); } catch { try { p.kill("SIGKILL"); } catch {} }
}

/** One gate, alone, the way the sweep runs it. Exported as `runAlone` so failLines --as-sweep can reproduce it. */
function runOneAsync(rel, capMs, root) {
    return new Promise((resolve) => {
        const t0 = Date.now();
        const L = sweepLaunch();
        const p = spawn(process.execPath, [rel], { cwd: root, stdio: ["ignore", "pipe", "pipe"], detached: L.detached, windowsHide: L.windowsHide });
        let tail = "";
        // *** v4695 -- FAIL LINES ARE COLLECTED AS THEY STREAM PAST, NOT DUG OUT OF THE LAST 4 KB. *** A gate whose
        // failing row comes early and whose closing report is long -- exitBusy's "unchecked here" paragraph -- left
        // the row outside the tail, and the verify called it "NO FAILING ROW: it died" when it had found something.
        // It happened to exitBusy in the v4694 verify and to others before it. Lines are split per stream so the
        // two cannot splice, and the list is bounded; the tail is kept for what a gate printed before it died.
        const fails = [];
        const liner = () => { let carry = ""; return (d, end = false) => {
            carry += String(d); const parts = carry.split(/\r?\n/); carry = end ? "" : parts.pop();
            if (carry.length > 65536) carry = carry.slice(-65536);
            for (const l of parts) if (FAIL_LINE.test(l) && fails.length < 40) fails.push(l.trimEnd().slice(0, 300));
        }; };
        const outL = liner(), errL = liner();
        p.stdout.on("data", (d) => { tail = (tail + d).slice(-4096); outL(d); });
        p.stderr.on("data", (d) => { tail = (tail + d).slice(-4096); errL(d); });
        // taskkill ends the tree with exit code 1 and NO signal, so the cap is recorded here rather than read off `sig`.
        // *** AND THE KILL IS RE-CHECKED (boundaryLint's KILL_NOT_VERIFIED, v4695). *** Both kill paths are fire-and-
        // forget; if neither lands, `exit` never fires and the whole sweep waits on one gate forever. So a cap kill
        // not followed by an exit within KILL_CONFIRM_MS resolves as capped with killUnconfirmed, and lets go of the
        // child's pipes so the sweep's own loop is not held open by it.
        let capped = false, settled = false, backstop = null;
        const done = (v) => { if (settled) return; settled = true; clearTimeout(timer); clearTimeout(backstop); resolve(v); };
        const timer = setTimeout(() => {
            capped = true; killTree(p, L.treeKill);
            backstop = setTimeout(() => {
                try { p.stdout.destroy(); p.stderr.destroy(); p.unref(); } catch {}
                done({ code: 124, ms: Date.now() - t0, timedOut: true, skipped: false, tail, fails, killUnconfirmed: true });
            }, KILL_CONFIRM_MS);
        }, capMs);
        p.on("exit", (code, sig) => { outL("", true); errL("", true); const ms = Date.now() - t0; done({ code: sig || capped ? 124 : (code ?? 1), ms, timedOut: !!sig || capped || ms >= capMs, skipped: SKIP_LINE.test(tail), tail, fails }); });
        p.on("error", () => done({ code: 1, ms: Date.now() - t0, timedOut: false, skipped: false, tail: "", fails: [] }));
    });
}
export const runAlone = runOneAsync;

/**
 * The whole thing. Phase 1 in parallel, phase 2 serial for every phase-1 red, classify(), reconcile(), and
 * the timings file rewritten with what was seen. `onProgress(done, total)` is optional.
 */
/**
 * *** v4692 -- WHAT A KILLED GATE LEAVES IS RECLAIMED BEFORE THE NEXT GATE RUNS, NOT BEFORE THE NEXT SWEEP. ***
 * Keith's v4691 rig verify capped four gates at 20 s in phase 2 -- artefactWriters, deletionHarness, exitBusy,
 * multigrid3dTiming -- and a cap kill runs no cleanup: fixtures planted in the tree stay there. Every gate after
 * them that walks the tree then met the leftovers, and gatesBridge went red on exactly that shape: its bridge
 * walk (which skips `__` fixtures) read 1777 and its plain walk 1778, where this box reads 1776 for both. The
 * same pair of numbers came back from the v4684 run. Everything that reclaims already existed, each run only at
 * the START of the next sweep or gate: TRANSIENT_DIRS and TRANSIENT_FIXTURES (gateSweep), the `__` fixtures
 * (fixtureLitter) and exitBusy's probe copies. This runs all four at the two points where NO gate is running:
 * after phase 1's workers have all returned, and after each serial run that did not exit 0 -- a cap kill or a
 * native crash (0xC0000005 runs no handler either). Deleting while a gate runs would pull a live fixture out
 * from under it, which is why it is never called from phase 1. `root` is a parameter so the gate drives it on a
 * scratch tree; the names it will delete are spelled by the four owners, not globbed here.
 */
export function reclaimStrandedFixtures(root = ENG) {
    const gone = [...reclaimScratchDirs(root)];
    for (const rel of TRANSIENT_FIXTURES) {
        const p = path.join(root, rel);
        try { if (fs.existsSync(p)) { fs.unlinkSync(p); gone.push(rel); } } catch {}
    }
    for (const dir of FIXTURE_DIRS) {
        let names = [];
        try { names = fs.readdirSync(path.join(root, dir)); } catch { continue; }
        // v4857: rmSync, not unlinkSync -- doorKinds-selfcheck's __doorfixture__ is a DIRECTORY, and unlink refuses one, so the
        // reclaim reported it gone-or-absent and left it (strandCensus found its four files). A `__` name is never tracked.
        for (const nm of names.filter((x) => x.startsWith(FIXTURE_PREFIX))) {
            try { fs.rmSync(path.join(root, dir, nm), { recursive: true, force: true }); gone.push(dir + "/" + nm); } catch {}
        }
    }
    for (const rel of reclaimTransientPaths(root)) gone.push(rel);   // v4857: what strandCensus found no list named
    for (const q of sweepStrays(root)) gone.push(path.relative(root, q).split(path.sep).join("/"));
    // v4815 -- AND A TRACKED FILE A KILLED GATE WAS HALF-WAY THROUGH BENDING. fixtureLitter's mutation ledger has held the
    // original of every ledgered edit since v4692, but only rigRunner's own next run ever read it back. The ledger lives
    // beside the real tree, so this is the real tree only, and only for owners that have exited (deadOnly).
    if (path.resolve(root) === path.resolve(ENG)) for (const rel of reclaimMutations({ deadOnly: true })) gone.push(rel + " (put back from the mutation ledger)");
    return gone;
}

/**
 * UNNUMBERED (2026-12-26) -- A RED IN THE RECORD IS ASKED AGAIN, ON THIS TREE, BEFORE IT STOPS A SHIP. The sweep runs no gate over the budget, and verify fails the ship on one whose record says red (poolWatch,
 * v4832). But the record is of whichever tree was here last: a red that had been repaired since stopped the next verify as well, until somebody typed poolWatch's command for each such gate on that box. The
 * rig's verify of v4953 ended with four of them. With `reask` the sweep does what the command does: alone, after everything else, under the command's own cap, the reading filed like any other. Red again is a NEW
 * RED with its failing rows; killed at the cap is unmeasured; a gate the register names is left to the register.
 *   The same question goes to a gate that was green beside the others and red alone a moment ago. It was filed green WITH a red code, so verify failed on it as "not run by this sweep" and could not say which row
 * had failed (render/ringFloorCost-selfcheck.mjs, that same verify). Now both answers are kept: what it said the first time is printed whatever it says the second.
 *   `totalMs` bounds the asking: what is not reached keeps its recorded red and fails the ship as before. Off unless a caller asks (verify does): budgetExile's demonstration is about the sweep without it.
 */
export const REASK = Object.freeze({ capMs: 300000, totalMs: 600000 });
/** Who is asked again, in the order they are asked: the skipped gates whose record is a red no register names, then this run's gates that were green beside the others and red alone. Pure. */
export function reaskOwed(skipped, rows, prior, register) {
    const codes = (prior && prior.codes) || {}, at = (prior && prior.at) || {}, red = (g, code) => kindOfCode(code) === "red" && !register.has(g);
    return [...(skipped || []).filter((g) => red(g, codes[g])).map((g) => ({ gate: g, why: "record", was: codes[g], readAt: at[g] || null, fails: [], row: null })),
            ...(rows || []).filter((r) => r.from === "budget-confirm" && red(r.gate, r.serialCode)).map((r) => ({ gate: r.gate, why: "alone", was: r.serialCode, readAt: null,
                fails: failLinesOf((r.serialFails && r.serialFails.length ? r.serialFails.join("\n") : r.serialTail) || ""), row: r }))];
}

/**
 * *** THE SKIP IS OPT-IN FOR CALLERS AND ON BY DEFAULT ONLY AT THE COMMAND LINE, AND v4574 GOT THAT BACKWARDS
 * FIRST. *** Arming meant flipping this default to true, which armed it for EVERY programmatic caller at once
 * -- and there are nine, all of them fixtures driving the sweep to watch what it does, plus budgetExile
 * re-timing one named gate. tools/ship/sweepCoverage-selfcheck.mjs went red within the minute, and it was
 * right: its 1 ms-budget fixture reported "0 gates run at a 1 ms budget, 0 confirmed alone" because the sweep
 * it was testing had skipped everything. A FIXTURE THAT SKIPS ITS OWN SUBJECT IS VACUOUS.
 *
 * The default belongs off here and true in the CLI block at the bottom of this file. A human sweeping while
 * working gets the saving by typing nothing; a caller gets a full sweep unless it says otherwise; and the
 * caller nobody has written yet inherits the safe one. That is the difference between arming a tool and
 * arming everything that holds it.
 */
export async function runQuickSweep({ budgetMs = DEFAULTS.budgetMs, workers = sweepWorkers(), capMs = DEFAULTS.capMs,
                                      timingsFile = DEFAULTS.timingsFile, root = ENG, gates = null, write = true, onProgress = null,
                                      serialSliceMs = DEFAULTS.serialSliceMs, skipUnchanged = false, reask = null,
                                      onStage = null, log = (m) => console.log(m) } = {}) {
    const t00 = Date.now();
    // v4681: a whole-tree sweep starts by reclaiming the in-tree scratch a previous killed run stranded (see
    // gateSweep.TRANSIENT_DIRS). Not for a caller's own gate list -- those are fixtures in their own root.
    if (!gates) { const gone = reclaimScratchDirs(root); if (gone.length) log(`[sweep] reclaimed ${gone.length} stranded gate scratch dir(s): ${gone.join(", ")}`); }
    const all = gates || enumerateGates(root);
    // v4800 (#87): the gates are chosen by -- and this run's readings merged into -- the record of THIS box's stopwatch
    // (ownTimings); whose record the shared file is still decides where they are written (timingsTarget, below).
    const shared = readTimings(timingsFile, root);
    const own = ownTimings(shared, { file: timingsFile, root });
    const prior = own.rec;
    // v4566 -- the input record is read once and used to COUNT, not to skip, unless skipUnchanged is set.
    // A missing or unreadable record yields an empty one, and skippable() answers "no recorded input set" for
    // every gate, so the sweep behaves exactly as it did before this parameter existed.
    const inputRecord = readInputRecord(root);
    const sel = selectGates(all, prior.timings || {}, budgetMs,
        { crossings: prior.crossings || {}, inputRecord, skipUnchanged, scaleOf: scaleLookup(prior) });
    const carriedOver = carryOverForeign(sel, own, shared, budgetMs);
    if (carriedOver.length) log(`[sweep] ${carriedOver.length} gate(s) this box has never timed were timed OVER the ${budgetMs} ms budget by ${shared.host || "the record's owner"} and are not run here: ${carriedOver.map((c) => c.gate + " (" + c.ms + " ms)").join(", ")}`);
    const phase1 = new Map();
    let next = 0, done = 0;
    async function worker() {
        while (next < sel.run.length) {
            const rel = sel.run[next++];
            phase1.set(rel, await runOneAsync(rel, capMs, root));
            done++; if (onProgress) onProgress(done, sel.run.length);
        }
    }
    await Promise.all(Array.from({ length: Math.max(1, workers) }, worker));
    // v4692: nothing is running now, so what phase 1's cap kills stranded goes before phase 2 re-runs anything.
    const reclaim = (after) => {
        if (gates) return;   // a caller's own list lives in its own root, as for the scratch-dir reclaim above
        const gone = reclaimStrandedFixtures(root);
        if (gone.length) log(`[sweep] reclaimed ${gone.length} file(s) left by ${after}: ${gone.join(", ")}`);
    };
    reclaim("phase 1's killed runs");
    // phase 2: every candidate alone, at the same cap (a gate under budget has no business needing more)
    //
    // *** v4680 -- PHASE 2 WAS SILENT, AND A RUN THAT DIED IN IT LEFT A LOG THAT COULD NOT SAY SO. *** Keith's
    // v4679 rig verify ended at "[verify] quick sweep 1413/1413" and then nothing: no summary, no trailer. Every
    // line after that one is printed only once phase 2 AND the slice are over, and phase 2 is serial -- every
    // red and every budget crosser, one at a time at up to capMs each, which on a box that runs another box's
    // membership list is hundreds of gates. So "stopped in phase 2 at gate X after N s", "stopped in the slice"
    // and "never got past phase 1" were one indistinguishable log. `onStage` is called BEFORE each serial run,
    // so the last line a killed run leaves names the gate that was running. Optional and null by default: the
    // nine programmatic callers are fixtures and a re-timer, and none of them asked for output.
    const stage = (e) => { if (onStage) { try { onStage({ ...e, elapsedMs: Date.now() - t00 }); } catch {} } };
    const alone = sel.run.filter((rel) => { const p1 = phase1.get(rel); return p1.code !== 0 || p1.ms > budgetMs; });
    stage({ stage: "alone", done: 0, total: alone.length,
            red: alone.filter((rel) => phase1.get(rel).code !== 0).length });
    let aloneDone = 0;
    const rows = [];
    for (const rel of sel.run) {
        const p1 = phase1.get(rel);
        if (p1.code !== 0 || p1.ms > budgetMs) stage({ stage: "alone", done: ++aloneDone, total: alone.length, gate: rel });
        const parallel = { code: p1.code, ms: p1.ms, timedOut: p1.timedOut };
        if (p1.code === 0) {
            // v4408 -- *** A GREEN GATE'S PARALLEL TIME IS NOT ITS COST, AND THIS IS WHERE THE DOOR USED TO SHUT. ***
            // The recorded timing decides membership next run, and until now a green gate never earned a serial
            // reading -- so one that passed 8-way at 3,002 ms was filed at 3,002 ms and evicted forever. v4297
            // already refused to call a starved parallel run a FAILURE; it is no better as a COST. The first
            // rotation measured the size of the error: 138 of 140 evicted gates came back at a median 2.85x
            // faster serially. So a green gate that CROSSES the budget in parallel is confirmed alone before it
            // is filed, which is the same two-phase discipline reds have had since v4297, applied to timings.
            if (p1.ms > budgetMs) {
                const conf = await runOneAsync(rel, capMs, root);
                if (conf.code !== 0) reclaim(rel);
                rows.push({ gate: rel, verdict: VERDICT.GREEN, parallelMs: p1.ms, serialMs: conf.ms, serialCode: conf.code, parallelSkipped: p1.skipped, serialSkipped: conf.skipped, from: "budget-confirm", serialTimedOut: conf.timedOut, parallelTimedOut: p1.timedOut, serialTail: conf.tail, serialFails: conf.fails });
            } else rows.push({ gate: rel, verdict: VERDICT.GREEN, parallelMs: p1.ms, parallelTimedOut: p1.timedOut, parallelSkipped: p1.skipped });
            continue;
        }
        const p2 = await runOneAsync(rel, capMs, root);
        if (p2.code !== 0) reclaim(rel);
        const serial = { code: p2.code, ms: p2.ms, timedOut: p2.timedOut };
        const c = classify(parallel, serial);   // { verdict, from, note } -- gateSweep's rule, not a copy of it
        rows.push({ gate: rel, verdict: c.verdict, from: c.from, parallelMs: p1.ms, serialMs: p2.ms, serialCode: p2.code, parallelSkipped: p1.skipped, serialSkipped: p2.skipped, serialTimedOut: p2.timedOut, parallelTimedOut: p1.timedOut, serialTail: p2.tail, serialFails: p2.fails });
    }
    // 2026-12-26: and the reds the record holds are asked again (REASK, above), before any of these readings is filed.
    const reasked = [], notReasked = [];
    if (reask) {
        const owed = reaskOwed(sel.skipped, rows, prior, redRegister()), tAsk = Date.now();
        if (owed.length) stage({ stage: "again", done: 0, total: owed.length });
        for (const o of owed) {
            if (Date.now() - tAsk >= reask.totalMs) { notReasked.push(o.gate); continue; }
            stage({ stage: "again", done: reasked.length + 1, total: owed.length, gate: o.gate });
            const p = await runOneAsync(o.gate, reask.capMs, root);
            if (p.code !== 0) reclaim(o.gate);
            // gateSweep's rule for a red run alone: green, red, or killed and so no verdict. `capMs` travels with the row: its cap is not this sweep's, and the writer below must not take a long green run for a killed one.
            const now = { verdict: classify({ code: 1 }, p).verdict, serialMs: p.ms, serialCode: p.code, serialSkipped: p.skipped, serialTimedOut: p.timedOut, serialTail: p.tail, serialFails: p.fails, capMs: reask.capMs };
            if (o.row) Object.assign(o.row, now); else rows.push({ gate: o.gate, from: "recorded-red", ...now });
            reasked.push({ gate: o.gate, why: o.why, was: o.was, readAt: o.readAt, fails: o.fails, code: p.code, ms: p.ms });
        }
    }
    // *** AND A SLICE OF THE TREE IS RE-RUN ALONE, SO THE FILE ACCUMULATES COSTS AND NOT ONLY SAMPLES. ***
    // Phase 2 above already leaves an uncontended reading for every red and every budget crosser; this
    // extends that to the rest, oldest-first, bounded by WALL TIME rather than by a gate count -- a count
    // would need a per-gate estimate, which is the thing being measured. At the default 15 s against a
    // 230 s sweep that is 6.5% of the run and about 40 gates, so a 1,150-gate tree turns over in roughly
    // thirty sweeps. Set serialSliceMs to 0 to skip it entirely.
    const serial = { ...(prior.serial || {}) }, serialAt = { ...(prior.serialAt || {}) };
    // *** v4648 -- THE LAST FEW READINGS, BECAUSE ONE SAMPLE WAS STANDING IN FOR A PROPERTY. ***
    // `serial[g]` is the MOST RECENT uncontended reading and every consumer treats it as the gate's cost.
    // It is not: measured on recordDrift-selfcheck across consecutive sweeps on one box, 2092 / 2150 / 2233
    // -- a 7% spread, and recordReach's margin row compares it against a hard 2,200 ms cutoff, so the row
    // flipped red and green on which sweep wrote last. THAT IS THE SAME DEFECT v4536 RECORDED FOR THE BUDGET
    // ITSELF ("a single crossing is a reading from one hour and not a property of the gate") and answered
    // there with MIN_CROSSINGS_TO_EVICT; the budget refuses to act on one reading and this row did not.
    //
    // The ring is deliberately SHORT. Three readings is enough to take a median that ignores one hot sweep,
    // and short enough that a gate which genuinely gets slower is reported within three sweeps rather than
    // averaged into the past forever -- the ratchet still ratchets.
    const serialRing = { ...(prior.serialRing || {}) };
    const SERIAL_RING = 3;
    const ring = (g, ms) => { serialRing[g] = (serialRing[g] || []).concat(ms).slice(-SERIAL_RING); };
    const sliceStamp = new Date().toISOString();
    for (const r of rows) if (r.serialMs != null) { serial[r.gate] = r.serialMs; serialAt[r.gate] = sliceStamp; ring(r.gate, r.serialMs); }
    let sliced = 0;
    if (serialSliceMs > 0) {
        const owed = serialSliceOrder(sel.run.filter((g) => serialAt[g] !== sliceStamp), serialAt);
        const until = Date.now() + serialSliceMs;
        stage({ stage: "slice", done: 0, total: owed.length, sliceMs: serialSliceMs });
        for (const rel of owed) {
            if (Date.now() >= until) break;
            stage({ stage: "slice", done: sliced + 1, total: owed.length, gate: rel });
            const one = await runOneAsync(rel, capMs, root);
            if (one.code !== 0) reclaim(rel);
            serial[rel] = one.ms; serialAt[rel] = sliceStamp; ring(rel, one.ms); sliced++;
        }
    }
    const out0 = { at: new Date().toISOString() };
    // *** v4672 -- HOW FAST THIS BOX WAS, MEASURED BEFORE THE READINGS IT TOOK ARE USED AS COSTS. ***
    // Taken AFTER the slice loop, so every uncontended reading this sweep produced is already in the ring.
    // The entry is filed under BOTH stamps this sweep writes -- `serialAt` rows carry sliceStamp and `at`
    // rows carry out0.at -- because they are one sweep on one box, and a lookup by either must find it.
    const boxScale = { ...(prior.boxScale || {}) };
    {
        const bs = boxScaleOf(serialRing, serialAt, sliceStamp);
        // An unmeasured pass gets NO entry rather than a scale of 1: scaleOfGate then answers
        // `measured: false`, which is a different statement from "measured, and the box was ordinary".
        if (bs.measured) { boxScale[sliceStamp] = bs; boxScale[out0.at] = bs; }
    }
    const rec = reconcile(rows);
    const green = rows.filter((r) => r.verdict === VERDICT.GREEN && r.from !== "recorded-red").length;   // of the gates this sweep ran: those asked again are `reasked`
    // *** v4647c -- THIS WAS `.length` AND THE ROWS WENT IN THE BIN, WHICH IS THE DEFECT THIS TREE NAMES
    // MOST OFTEN: A COUNT STANDING IN FOR A PROPERTY, IN THE SWEEP ITSELF. *** Keith's gen-9 run reported
    // "143 false red" -- 11% of the swept population, twenty times the number redCensus measured here -- and
    // NOTHING COULD SAY WHICH GATES. A population of 143 nobody can list is not a finding anybody can act on.
    //
    // gateSweep.finalize has kept the full list since it was written (out.falseReds.push(rec), with both
    // timings) and gateSweep-selfcheck asserts "each false red carries both timings, so the starvation claim
    // can be re-read later". One concept, two modules, and the one verify actually runs was the one that
    // threw the evidence away.
    //
    // `falseReds` STAYS A NUMBER because verify.mjs and the report line below both read it as one; the list
    // arrives beside it under gateSweep's own field name, so the two cannot drift into different spellings.
    const falseRedList = falseRedsOf(rows, phase1);
    const falseReds = falseRedList.length;
    // the timings file, rewritten with what was just seen (serial time where there was one)
    // v4408 -- *** PER-ENTRY PROVENANCE. *** This file used to stamp ONE `captured` date on all 1,440 entries
    // while rewriting only the ones it ran, so 502 readings carried a date they did not earn -- and the budget
    // decision is made FROM those readings, which made the exclusion a one-way door. `at` records, per entry,
    // the capture that actually observed it. Entries this run did not touch KEEP their old stamp, and an entry
    // that has never had one gets UNKNOWN_AT rather than a fabricated date: an unknown age is a finding, not a
    // default. See tools/ship/sweepCoverage.mjs.
    const timings = { ...(prior.timings || {}) }, codes = { ...(prior.codes || {}) };
    // *** v4470 MERGE -- TWO BRANCHES INVENTED THE SAME FIELD IN THE SAME WEEK, AND ONLY ONE SPELLING SURVIVES.
    // *** v4408 called it `at` and v4425 called it `observed`, for the identical reason: a row is rewritten only
    // when its gate RAN, so a whole-file `captured` date was being read as if it dated the rows. Two names for
    // one fact is how a field quietly stops being found in one of the two places -- this file's own argument
    // about ENGINE_VERSION, one level down -- so `at` is kept (it is what main ships and what backfillStamps
    // already fills) and tools/ship/budgetExile.mjs was changed to read it.
    const at = { ...(prior.at || {}) };
    // *** v4637 -- AND THE CAP IN FORCE WHEN IT WAS TAKEN, PER ENTRY, FOR THE SAME REASON `at` IS PER ENTRY.
    // *** `capMs` is a whole-file field over a file whose rows come from different runs -- exactly the shape
    // v4408 fixed for dates, left standing for the cap. It did not matter while every killed row came from
    // the same 20 s sweep; v4637's restore put the killed pass's 90 s readings back beside them, and a reader
    // asking "is this row a hair above the cap" against ONE number now gets 20,006..90,110 and no answer.
    // Written only where this run observed it. An entry from a run nothing can name has NO entry here rather
    // than the file's current cap back-filled onto it, which would be a fabricated number in the field built
    // to stop one.
    const capAt = { ...(prior.capAt || {}) };
    // *** v4579 -- WHAT THE MILLISECOND IS, NOT JUST WHAT IT IS. *** The line below files
    const sweptNow = new Set();
    // `serialMs ?? parallelMs`, so an entry is an ALONE reading when a serial run happened and a LOADED one
    // when it did not -- two different physical quantities in one column, which v4578 measured at 1.93x apart
    // and which this arc itself got wrong for nine entries by assuming the column meant one thing. Nothing
    // marked which until now. `kinds` records it AT THE MOMENT OF WRITING, where it is known for certain
    // rather than inferred later from which side of the budget the number landed on.
    const kinds = { ...(prior.kinds || {}) };
    const stamp = out0.at;
    // v4536: a crossing is COUNTED rather than acted on -- see countCrossings, which is exported and pure so
    // a gate can drive the reset on a fixture. It was NOT, in the first draft of this round, and the sabotage
    // that deleted the reset went 0 red beside a comment warning that deleting the reset is the whole risk.
    const crossings = countCrossings(prior.crossings, rows, budgetMs);
    // *** v4568 -- WHETHER THE PROCESS FINISHED IS WRITTEN HERE TOO, or the field only ever describes gates
    // the rotation happened to touch. *** sweepCoverage.census splits the killed bucket on `finished`, and a
    // split fed by one writer of two is a split that goes stale the moment the other writer runs. A sweep
    // that caps a gate must be able to say so, and a sweep that runs one to completion must be able to
    // clear a stale true -- so it is recorded in BOTH directions on every row, never only when it is false.
    const finished = { ...(prior.finished || {}) };
    const contended = { ...(prior.contended || {}) };
    // *** v4637 -- A CAP IS A LOWER BOUND, AND WRITING ONE OVER A MEASUREMENT REPLACES A FACT WITH A WEAKER
    // STATEMENT ABOUT THE SAME FACT. *** Every field above is careful that a gate's millisecond and its label
    // come from ONE run. Nothing was careful about the millisecond ITSELF: the line below assigned
    // unconditionally, so a 20 s cap landed on top of a real reading and the two are indistinguishable
    // afterwards, both being a number in `timings`.
    //
    // *** WHAT IT COST, MEASURED: v4568 SPENT A NINETY-SECOND SERIAL PASS CLEARING THE KILLED BUCKET AND ONE
    // ROUTINE SWEEP PUT IT BACK. *** The pass ran all 140 and wrote what 103 actually took; at this line's
    // parent commit the file held ZERO capped readings. A parallel line of development ran an ordinary 20 s
    // sweep, and 137 gates went real-to-cap -- 134 of them the pass's own -- against 0 going the other way.
    // 108 of the 137 discarded readings were CONSISTENT with the cap that replaced them (already above it),
    // so the sweep paid a measurement for a lower bound it already had.
    //
    // A cap says "at least capMs" and nothing more. Where the prior entry ALREADY says a larger number the
    // cap adds no information and the prior entry stands; where the prior says a SMALLER one the cap
    // contradicts it -- the gate newly exceeds this cap -- and that is news, so it is written.
    //
    // *** THE COMPARISON IS AGAINST THE PRIOR NUMBER AND NOT AGAINST "IS THE PRIOR A MEASUREMENT", because
    // A BIGGER CAP IS A BETTER LOWER BOUND THAN A SMALLER ONE. *** Eleven of the gates above sat at 90,097 ms
    // from the killed pass's own cap and were overwritten with 20,032 -- seventy seconds of established floor
    // traded for nothing, on entries a narrower rule would have called "capped either way, let it write".
    //
    // On the keep path NOTHING is written for that gate: code, kind, stamp, finished and contended stay the
    // prior run's alongside the prior millisecond, because a tuple assembled from two runs is exactly the
    // defect v4579 built `kinds` to prevent. The declined caps are reported instead, so a run never drops an
    // observation in silence.
    const supersededByCap = [];
    for (const r of rows) {
        const priorMs = (prior.timings || {})[r.gate];
        const newMs = r.serialMs ?? r.parallelMs;
        const newCode = r.serialCode ?? 0;
        const newSkipped = r.serialSkipped ?? r.parallelSkipped, cap = r.capMs ?? capMs;
        const newIsCap = !newSkipped && (newCode === 124 || newMs >= cap);
        if (newIsCap && priorMs != null && priorMs >= newMs &&
            (prior.kinds || {})[r.gate] !== KIND.SKIPPED) {
            // NOT added to sweptNow: the entry still carries the kind it had, inferred or not.
            supersededByCap.push({ gate: r.gate, kept: priorMs, cap: newMs });
            continue;
        }
        timings[r.gate] = r.serialMs ?? r.parallelMs; codes[r.gate] = r.serialCode ?? 0; at[r.gate] = stamp;
        capAt[r.gate] = cap;
        // *** v4556 -- WHICH OF THE TWO MEASUREMENTS THIS ENTRY IS, WRITTEN BESIDE IT. *** The line above
        // files a SERIAL number whenever there was a serial re-run and a PARALLEL one otherwise, and until
        // now nothing recorded which. See contentionPairs(): the ratio that justifies the whole `serial`
        // map was being computed over 164 gates whose two readings are one measurement.
        finished[r.gate] = !(r.serialTimedOut ?? r.parallelTimedOut ?? false);

        // A killed reading is neither quantity -- v4574 established it is the cap's clock and not the gate's.
        // *** SKIPPED FIRST, BECAUSE IT IS A DIFFERENT QUESTION FROM THE OTHER THREE. *** Those three say under
        // what conditions the number was taken; this one says the gate declined to run, so the number measures a
        // refusal. Read from the SAME run that produced the millisecond -- `serialSkipped ?? parallelSkipped`
        // mirrors `serialMs ?? parallelMs` exactly -- because a label taken from the other run would be the drift
        // v4579 built this map to prevent.
        sweptNow.add(r.gate);
        const skipped = r.serialSkipped ?? r.parallelSkipped;
        // *** v4637 -- "WAS THIS KILLED" IS ANSWERED BY THE FACT, NOT BY COMPARING A NUMBER TO THE CAP. ***
        // `timings[g] >= capMs` is a proxy, and the same proxy KILLED_PASS_V4568's own note says it got
        // wrong: "the pass called it finished-and-failed because execFileSync's timeout can leave an exit
        // STATUS rather than a signal, so 'was this killed' was answered by comparing a number to the cap
        // instead of by the fact." `finished` IS that fact and has been in this loop since v4568. The proxy
        // reads a gate that ran 22,156 ms to completion as CAPPED whenever the file's cap is 20,000 -- and
        // after v4637's restore that describes SIXTY-SEVEN entries, every one of them code 0 and finished.
        // The cap comparison survives only where nothing observed whether the process finished.
        kinds[r.gate] = skipped ? KIND.SKIPPED
                      : (r.serialCode ?? 0) === 124 || !finished[r.gate] ? KIND.CAPPED
                      : r.serialMs != null ? KIND.ALONE : KIND.LOADED;
        // *** AND `contended` IS NOW A READING OF THE KIND RATHER THAN A SECOND DECISION ABOUT THE SAME
        // FACT. *** It was `r.serialMs == null`, which is true of a CAPPED and of a SKIPPED entry as well --
        // so it called the cap's own clock a parallel sample. The kind already separates those three, and two
        // predicates over one fact are two things that can disagree. Every existing reader of `contended` is
        // unaffected where the entry is a real sample; what changes is that a capped or skipped reading stops
        // claiming to be one.
        contended[r.gate] = kinds[r.gate] === KIND.LOADED;
    }
    backfillStamps(timings, at);
    const dropped = sel.run.filter((g) => (prior.timings || {})[g] != null && timings[g] > budgetMs);
    // *** v4647e -- WHOSE MEMBERSHIP LIST DID THIS SWEEP JUST RUN? *** budgetMs is a MEMBERSHIP THRESHOLD and
    // is deliberately NOT scaled per box (see budgetIsOwn: it is a claim about the sweep's TOTAL COST, so a
    // slower machine should include FEWER gates, not be granted a longer budget). That is right, and it has a
    // consequence nobody was stating: the membership comes from sweep-timings.json, which since v4647 belongs
    // to ONE box -- so a second machine runs the first machine's list and then discovers how much of it is
    // over budget there. Keith's gen-9 run: 219 of 1,306, seventeen per cent, against a handful here.
    //
    // Reported rather than corrected. A foreign box cannot write that record (by design -- two machines'
    // runtimes in one set of fields is whichever ran last) so it has nowhere to put a corrected membership,
    // and inventing one per box would make two boxes' "the sweep is green" mean different things silently.
    // What changes is that it no longer means them differently in SILENCE.
    const timingsHost = prior.host || null;
    const foreignTimings = !!timingsHost && canonicalId(timingsHost) !== boxId();
    const out = {
        at: out0.at, budgetMs, workers, capMs, ms: Date.now() - t00,
        timingsHost, foreignTimings, box: boxId(), timingsFrom: own.file, timingsWhy: own.why,
        enumerated: all.length, ran: sel.run.length, skippedOverBudget: sel.skipped.length, newGates: sel.unmeasured, carriedOver,
        // v4566: what an incremental sweep WOULD have skipped. Reported on every run, acted on only under
        // skipUnchanged, so the number earns trust in public before it is allowed to change anything.
        unchangedInputs: (sel.unchanged || []).length, skippedUnchanged: skipUnchanged,
        // *** v4637 -- THE CAPS THIS RUN DECLINED TO WRITE, NAMED RATHER THAN COUNTED. *** A cap that lands
        // on a gate whose existing reading is already above it is no observation, and dropping it silently
        // is the same silence the write itself used to have. The list is what the run saw and did not keep.
        supersededByCap: supersededByCap.length, supersededGates: supersededByCap.map((x) => x.gate).sort(),
        // *** v4574 -- A SKIPPED RED IS STILL A RED, AND THE COUNT ALONE SAID OTHERWISE. ***
        // The first armed run reported "12 known red" against the full sweep's 19, because seven registered
        // reds had unchanged inputs and were skipped. Nothing was wrong and the output read like seven gates
        // had been fixed -- a SMALLER NUMBER THAT LOOKS LIKE PROGRESS, which is the shape this session has
        // found in a corpus that shrank, a skip count that rose and a sweep that filed fewer rows. So the
        // register is intersected with what was skipped and the difference is printed rather than left for a
        // reader to notice.
        knownRedSkipped: skipUnchanged
            ? (() => { const reg = redRegister(); return (sel.unchanged || []).filter((g) => reg.has(g)).length; })() : 0,
        green, falseReds, falseRedList, falseRedSplit: falseRedSplit(falseRedList), knownRed: rec.known, newRed: rec.newRed, unmeasured: rec.unmeasured, capped: rec.capped, dropped,
        reasked, notReasked,
        // v4408: green gates whose PARALLEL time crossed the budget and were re-run alone before being filed,
        // and how many of those the serial reading brought back under. The second number is the starvation.
        budgetConfirmed: rows.filter((r) => r.from === "budget-confirm").length,
        budgetRescued: rows.filter((r) => r.from === "budget-confirm" && r.serialMs <= budgetMs).length,
        // v4536: gates over budget that were RUN ANYWAY because this is their first crossing, and how many
        // crossed on this sweep. A first crossing is a reading from one hour; a second is a property.
        serialSliced: sliced, serialKnown: Object.keys(serial).length,
        onProbation: sel.onProbation, crossedOnce: Object.keys(crossings).filter((g) => crossings[g] === 1).length,
        evictable: Object.keys(crossings).filter((g) => crossings[g] >= MIN_CROSSINGS_TO_EVICT).length,
    };
    stage({ stage: "write", write });
    if (write) {
        // v4647 -- whose stopwatch. A foreign box writes its own file rather than overwriting this one.
        const target = timingsTarget(shared, { file: timingsFile });
        // v4647h: through the caller's sink. This line fires on a FOREIGN box -- the only kind whose
        // result gets carried to another machine -- so under --json it was the line most likely to
        // land inside the capture and the least likely to be noticed by the box that wrote it.
        if (target.foreign) log(`[sweep] NOT writing ${timingsFile}: ${target.why}`);
        fs.writeFileSync(path.resolve(root, target.file), JSON.stringify({
            host: target.host,
            note: "OBSERVED at the last quickSweep run: ms per gate (serial where a serial re-run happened) and exit code. " +
                  "*** `kinds` (v4579) SAYS WHICH QUANTITY EACH MS IS: `loaded` is a parallel reading taken with " +
                  "`workers` gates running at once, `alone` is a serial re-run, `capped` is the SIGKILL cap and not a " +
                  "runtime at all. The two real kinds sit about 1.93x apart (v4578), so comparing a ms against anything " +
                  "without knowing its kind is comparing two different quantities -- which is how nine entries came to " +
                  "hold the wrong one. *** Rewritten every run; " +
                  "used only to choose which gates are under the ship-time budget. Not a claim about the tree -- the register is. " +
                  "`at` is PER ENTRY (v4408): the capture that actually observed that gate. `captured` is this run's stamp and " +
                  "applies ONLY to entries whose `at` equals it -- the rest were not run and say so. " +
                  "`crossings` (v4536) counts CONSECUTIVE sweeps on which a gate came in over budget, and it takes " +
                  "two to evict: one crossing is a reading from one hour, and this box moves 12-36% between hours " +
                  "on unchanged code. A gate that comes back under loses its count entirely. " +
                  "`serial` (v4562) is the UNCONTENDED cost -- from a phase-2 run or from this sweep's rotating " +
                  "slice -- while `timings` is a sample taken while seven other gates fought for the box and " +
                  "runs a MEDIAN 2.41x above it. Ask costOf(), not timings[], for what a gate costs. " +
                  "`contended` (v4556) says WHICH of the two `timings[g]` is: true for a parallel sample, " +
                  "false for a serial reading filed there -- by a red re-run, a budget confirm, or " +
                  "sweepRotation. A ratio taken without it divides 164 measurements by themselves. Ask " +
                  "contentionPairs() for the population a contention ratio may be taken over. " +
                  "*** `boxScale` (v4672) IS HOW FAST THE BOX WAS DURING ONE CAPTURE PASS, and it is what a ms " +
                  "must be divided by before it is compared to a budget. Keyed by capture stamp -- both the `at` " +
                  "stamp and the `serialAt` stamp a sweep writes, which are one sweep -- and measured as the " +
                  "median of new/prior over the gates that pass re-ran which already had serialRing history, so " +
                  "the GATE cancels and the MACHINE is what is left. A pass with fewer than SCALE_MIN_N such " +
                  "gates gets NO ENTRY, which says `no scale was measured` rather than `the box was ordinary`. " +
                  "selectGates divides by max(1, min(SCALE_MAX, scale)): only a slow pass moves anything, and a " +
                  "gate readmitted this way had a raw reading of at most budgetMs * SCALE_MAX. ***",
            // *** `finished` IS IN THIS LIST BECAUSE IT WAS NOT, AND THE SWEEP ERASED IT. *** v4568 added the
            // field, wrote it into a local object in the loop above, and left it out of the object actually
            // written -- so the first full sweep after the killed pass silently deleted 140 rows of
            // it and sweepCoverage's graded/no-verdict split went back to knowing nothing. THIRD TIME IN
            // THIS SESSION for the same shape: tslRace's first section deleting the keys its later sections
            // owned, inputSets.encode dropping a renamed flag, and now this. A writer that spells its fields
            // by hand is a list that has to be maintained in step with every reader of the file, and
            // ROTATION_LOST_V4461 is the same mechanism across two processes rather than inside one.
            // *** v4582 -- CARRIED FORWARD, MINUS WHAT THIS RUN ACTUALLY OBSERVED. ***
            //
            // v4579 wrote `kindsInferred` -- the 1,620 entries whose kind was BACK-DERIVED from the branch rule
            // rather than watched -- because "an inference dressed as an observation is the fault five rounds of
            // this arc have been about". It then never taught this writer about the field, so the first real
            // sweep dropped it: a five-gate run took the list from 1,620 to ZERO and left 1,637 inferred kinds
            // presenting as observed. MEASURED, not reasoned -- driving this writer on five gates is what
            // produced the empty array.
            //
            // A gate this run swept has an OBSERVED kind and leaves the list. Every other entry keeps whatever
            // it had, because this run learned nothing about it.
            kindsInferred: (prior.kindsInferred || []).filter((g) => !sweptNow.has(g)),
            captured: out.at, budgetMs, capMs, timings, codes, at, capAt, finished, crossings, serial, serialAt, serialRing, contended, kinds,
            // v4886 -- A SCALE NO READING REFERENCES IS NOT EVIDENCE, IT IS A FOSSIL. Rotation re-times gates and moves their
            // `at`/`serialAt` stamps; once nothing carries a stamp, its scale describes no stored number, and relativeBudget's
            // alias row reads three such entries as "orphaned". Kept only while a reading still points at the pass.
            boxScale: Object.fromEntries(Object.entries(boxScale).filter(([k]) => Object.values(at).includes(k) || Object.values(serialAt).includes(k))),
        }, null, 1) + "\n");
    }
    return out;
}

// ---- THE REPORT, AS A VALUE ---------------------------------------------------------------------------
//
// *** v4647f -- THE LINE THAT NAMES THE FALSE REDS THREW THE MOMENT THERE WERE ANY. *** v4647d added the
// block that finally names them (the round before, the sweep counted 143 starved gates and named none), and
// wrote `${capMs} ms CAP` and `${workers} of these at once` into it. Neither name exists at module scope:
// the command line holds them as `opts.capMs` and `opts.workers`, so the template literal was a
// ReferenceError -- and the block runs ONLY when `r.falseRedList.length`, which is to say ONLY when there is
// something to report. A green sweep printed fine. A sweep with a finding died before naming it.
//
// MEASURED, by running the CLI tail byte-identical with a synthetic result carrying one false red:
//
//     [quickSweep] 3 of 3 gates ... 1 false red        <- the summary line printed
//     ReferenceError: capMs is not defined  at 784:20  <- and then it died, exit 1
//
// EIGHTH crash-instead-of-a-finding this session and the purest of them: the error path and the finding path
// were the same path. `grep -c '^  FAIL'` cannot see this and neither can a green run, which is why the
// repair is not "declare capMs" -- it is to make the report A VALUE A GATE CAN CALL. reportLines() takes
// every number from the result object, so there is no scope it can reach past, and
// tools/ship/quickSweep-selfcheck.mjs calls it on a result WITH false reds.
//
// *** AND THE SAME BLOCK WAS UNREACHABLE A SECOND WAY. *** `--json` printed JSON INSTEAD of the report, so
// the run that saves the data is the run that discards the reading. Keith ran `--workers 4 --json > w4.json`
// on my instruction and was left with a pretty-printed file and a `findstr` that matched the key and none of
// the values -- my instruction, and the wrong one. Under --json the report now goes to STDERR (so the
// redirect still captures clean JSON) and `--read <file>` prints it from a saved run.
// NOT THE ONLY COPY, AND SAYING SO RATHER THAN PRETENDING OTHERWISE: tools/ship/verify.mjs prints this same
// reading again, by hand, with a `[verify]` prefix and twenty rows instead of twelve. It is left alone this
// round because it is EXERCISED ON EVERY SHIP -- which is precisely what the --json branch was not, and why
// that one rotted while this one stayed correct. A second copy that runs every time is a maintenance cost; a
// second copy that runs only when somebody redirects to a file is a trap.
// ---- READING A FILE SOMETHING ELSE WROTE ----------------------------------------------------------------
//
// *** v4647h -- `--read` CRASHED ON THE FIRST REAL FILE IT WAS POINTED AT. *** Keith pulled v4647g, ran
// `--read w4.json`, and got a bare `SyntaxError: Unexpected token 'q'` and a stack trace. The file starts
//
//     [quickSweep] 1/427
//     [quickSweep] 43/427
//     {
//      "at": ...
//
// TENTH crash-instead-of-a-finding this session, in the function I wrote TWO ROUNDS AGO whose entire job is
// to make a saved run readable. `JSON.parse` of a file a shell redirect produced, with no guard at all.
//
// *** AND THE CONTAMINATION IS THE TOOL'S OWN FAULT, NOT THE SHELL'S. *** `--json > file` was my
// instruction, and a redirect captures whatever lands on stdout -- including `[sweep] NOT writing
// <timings>: ...`, a console.log INSIDE runQuickSweep that fires on exactly one kind of box: a FOREIGN one,
// which is the only kind that would be sending a result to another machine to be read. The one line most
// likely to be in the capture is the one only the capturing box prints. So:
//
//   - `--out <file>` writes the JSON itself. No redirect, nothing to contaminate, identical on cmd,
//     PowerShell and bash. A tool that needs a shell feature to produce its output owns the bug when the
//     shell feature does something else.
//   - the sweep's own console.log is now a `log` sink the caller supplies.
//   - and this reader RECOVERS rather than throwing -- saying out loud what it skipped, because a silent
//     recovery is how a corrupt file becomes a confident wrong answer.
const TAG_LINE = /^\[[A-Za-z][\w-]*\] /;
/**
 * The assertion lines a red gate printed, from the tail the run already captured. Bounded on purpose: a
 * report is read by a person, and a gate that fails forty rows should say so rather than paste them.
 */
export function failLinesOf(tail, { max = 4 } = {}) {
    const all = String(tail || "").split("\n").filter((l) => FAIL_LINE.test(l)).map((l) => l.trimEnd());
    return all.length <= max ? all
        : all.slice(0, max).concat(`  ... and ${all.length - max} more FAIL line(s)`);
}

/**
 * *** WHAT A GATE THAT PRINTED NO FAILING ROW SAID BEFORE IT DIED. ***
 *
 * v4649. Seven gates on Keith's box exit non-zero having printed ZERO "  FAIL" lines -- five with a Windows
 * fail-fast (0xC0000409), one with an access violation, the rest with a bare exit 1. failLines reports them
 * as CRASHED and says what they were checking is UNKNOWN, which is true and is as far as anyone has got in
 * three rounds.
 *
 * But the run already keeps a 4 KB tail, and for a gate that dies mid-way THE LAST LINE IT PRINTED NAMES THE
 * LAST THING THAT RAN. A fail-fast writes nothing to stderr at all, so that line is the entire diagnosis
 * available -- it turns "contactOverlay crashed" into "contactOverlay crashed after the row about X", which
 * is a section to read instead of a file.
 *
 * Bounded and last-N because the tail is a tail: the interesting end is the end.
 */
export function deathTail(tail, { max = 3 } = {}) {
    return String(tail || "")
        .split(/\r?\n/)
        .map((l) => l.trimEnd())
        .filter((l) => l.trim() && !FAIL_LINE.test(l))
        .slice(-max)
        .map((l) => l.slice(0, 200));
}

const REQUIRED = ["ran", "enumerated", "budgetMs", "green", "knownRed", "newRed", "unmeasured", "dropped"];

/**
 * Parse a saved --json result out of `text`. NEVER THROWS.
 *
 * Returns { result, skipped, error }. `skipped` is the tool-tag lines dropped to get there -- reported by
 * the caller, never swallowed. `error` is a sentence naming what the file actually looks like.
 */
export function readSaved(text) {
    const direct = tryParse(text);
    if (direct) return { result: direct, skipped: [], error: null };
    // A pretty-printed result never puts a raw newline inside a string, so dropping whole lines cannot cut
    // through one. That is a property of JSON.stringify(x, null, 1) and is why this is safe HERE and would
    // not be for arbitrary JSON.
    const lines = String(text).split(/\r?\n/);
    const skipped = [];
    let i = 0;
    while (i < lines.length && (TAG_LINE.test(lines[i]) || lines[i].trim() === "")) {
        if (lines[i].trim()) skipped.push(lines[i]);
        i++;
    }
    const rest = lines.slice(i).filter((l) => !TAG_LINE.test(l));
    for (const l of lines.slice(i)) if (TAG_LINE.test(l)) skipped.push(l);
    const salvaged = tryParse(rest.join("\n"));
    if (salvaged) return { result: salvaged, skipped, error: null };
    const first = (lines.find((l) => l.trim()) || "").slice(0, 80);
    return { result: null, skipped,
             error: first ? `not a quickSweep --json result; it starts "${first}"` : "the file is empty" };
}

function tryParse(text) {
    let v;
    try { v = JSON.parse(text); } catch { return null; }
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    // *** A SHAPE CHECK, BECAUSE "IT PARSED" IS NOT "IT IS ONE OF MINE". *** package.json parses. So does a
    // half-written file from a run that was killed. reportLines would then read undefined.length and throw,
    // which is the same crash one layer further in.
    return REQUIRED.every((k) => k in v) ? v : null;
}

// *** DERIVED FROM THE CODE WHEN THE ROW DOES NOT CARRY A KIND. *** Keith's w4b.json was written by v4647h,
// before `kind` existed, and it is the very file this round is about -- a reader that only understood rows
// written after the fix would be unable to say anything about the run that produced the finding. The code
// is in every saved result this tool has ever written, so the classification is available for all of them.
const killed = (n) => !!n && exitKind(n.code) === EXIT_KIND.OS_KILL;

/** How many of a result's NEW reds are OS kills rather than findings. Works on results saved before v4647i. */
export function crashCount(r) { return ((r && r.newRed) || []).filter(killed).length; }

export function reportLines(r) {
    const out = [];
    out.push(`[quickSweep] ${r.ran} of ${r.enumerated} gates under ${r.budgetMs} ms ran in ${(r.ms / 1000).toFixed(0)} s: ` +
        `${r.green} green, ${r.knownRed.length} known red${r.knownRedSkipped ? " (+" + r.knownRedSkipped + " skipped, still red)" : ""}, ` +
        `${r.newRed.length} NEW red${crashCount(r) ? " (" + crashCount(r) + " KILLED BY THE OS, not findings)" : ""}, ` +
        `${r.falseReds} false red, ${r.unmeasured.length} unmeasured; ` +
        `${r.skippedOverBudget} over budget skipped, ${r.newGates.length} new gates measured, ${r.dropped.length} dropped from budget`);
    // v4647 -- whose membership list this was. A foreign box runs the owning box's selection and then finds
    // out how much of it is over budget there; that is by design (budgetIsOwn) and is no longer silent.
    if (r.foreignTimings) out.push(`[quickSweep] NOTE: the membership came from ${r.timingsHost} and this is ${r.box}. ` +
        `${r.skippedOverBudget} gates were skipped as over budget by THAT box's stopwatch, not this one's.`);
    // *** NAMED, NOT ONLY COUNTED. *** A box that reports 143 of these and cannot list one has measured
    // nothing anybody can act on. Ordered by how much the parallelism cost each gate, because that is the
    // evidence that they ARE starvation and not a flake -- a ratio near 1 is a gate that was never slowed.
    if (r.falseRedList && r.falseRedList.length) {
        const sp = falseRedSplit(r.falseRedList);
        out.push(`[quickSweep] ${r.falseReds} FALSE RED (red under -P, green alone): ${sp.capped} KILLED AT THE ` +
            `${r.capMs} ms CAP, ${sp.slowed} genuinely slower. Different causes -- a gate killed at the cap while ` +
            `finishing in seconds alone is a box that cannot run ${r.workers} of these at once, not one fighting for CPU.`);
        const top = r.falseRedList.slice(0, 12);
        for (const f of top) out.push(`[quickSweep]   ` +
            (f.capped ? "CAPPED".padStart(7) : (String(f.ratio ?? "?") + "x").padStart(7)) +
            `  ${f.gate}  ${f.parallelMs} ms loaded -> ${f.serialMs} ms alone` +
            (f.parallelCode != null ? `, exit ${f.parallelCode}` : ""));
        if (r.falseRedList.length > top.length) out.push(`[quickSweep]   ... ${r.falseRedList.length - top.length} more; --json carries all of them`);
    }
    if (r.unchangedInputs) out.push(`[quickSweep] ${r.unchangedInputs} of those had NO CHANGED INPUT and ` +
        (r.skippedUnchanged ? "were SKIPPED. Pass --full to run them: a wrongly skipped gate is the one failure "
                            + "here that is silent, and tools/ship/importClosure.mjs is what bounds it"
                            : "were RUN (--full)"));
    for (const k of r.knownRed) out.push(`  known  ${k.gate}  (${k.record})`);
    // A CRASH IS NOT A FINDING, AND THE LIST USED TO SPELL THEM THE SAME. `exit 3221226505` sends a reader
    // looking for a FAIL line that was never printed; naming the kill says where to look instead.
    for (const n of r.newRed) out.push(killed(n)
        ? `  CRASH  ${n.gate}  KILLED BY THE OS: ${exitName(n.code) || n.code} after ${n.ms} ms -- no FAIL line was printed`
        : `  NEW    ${n.gate}  exit ${n.code} in ${n.ms} ms`);
    // *** AND WHAT THE GATE ACTUALLY SAID, WHICH IS THE WHOLE POINT. *** A path and an exit code cannot be
    // acted on, compared between boxes, or told apart from the same gate failing for a different reason.
    // Absent where the run captured nothing -- a crash prints no FAIL line, and saying so is the finding.
    for (const n of r.newRed) {
        const lines = (n && n.fail) || [];
        if (lines.length) { for (const l of lines) out.push("       " + l.replace(/^\s+/, "")); continue; }
        // *** v4649 -- AND WHERE IT GOT TO, FOR THE ONES THAT PRINTED NO ROW AT ALL. *** "no FAIL line was
        // printed" is true and stops one step short: the last line the gate DID print names the last row
        // that ran. On a Windows fail-fast, which writes nothing to stderr, that is the only diagnosis
        // anybody on that box can send back.
        const died = (n && n.died) || [];
        if (!died.length) continue;
        out.push("       no failing row -- the last thing it printed before it went:");
        for (const l of died) out.push("         " + String(l).replace(/^\s+/, ""));
    }
    for (const d of r.dropped) out.push(`  slower ${d}  now over budget`);
    return out;
}

// ---- THE COMMAND LINE, WHICH USED TO ACCEPT ANYTHING ----------------------------------------------------
//
// *** v4647g -- AN UNKNOWN OPTION WAS IGNORED IN SILENCE, AND THE SILENCE COST 1,914 SECONDS. ***
// Keith ran `--read w4.json` on a tree that did not yet have --read. The old `arg()` is
// `process.argv.indexOf(name)`, so an option this build does not know about matches nothing, returns its
// default, AND THE RUN PROCEEDS -- for 427 gates and 1,914 s, ending in the ReferenceError v4647f had just
// repaired, having answered a question he did not ask. The same line refuses in 81 ms now.
//
// The parser lives in tools/ship/cliArgs.mjs, with the census of the five tools that still take arguments
// the silent way and the note on --gate/--gates, two spellings of one idea live in this directory.
export const CLI = Object.freeze({
    values: Object.freeze({ "--budget": "number", "--workers": "number", "--cap": "number",
                            "--timings": "path", "--read": "path",
                            // v4647h -- THE TOOL WRITES ITS OWN FILE. `--json > file` was my instruction and
                            // it produced a file that was not JSON, because a redirect captures whatever
                            // lands on stdout and the sweep had a console.log of its own. A tool that needs
                            // a shell feature to produce its output owns the bug when the shell does
                            // something else -- and cmd, PowerShell and bash do not agree about redirects.
                            "--out": "path" }),
    // v4574: `--incremental` parses and means nothing, deliberately -- a flag in somebody's muscle memory or
    // a script should not become an error the day the default changes. That is the OPPOSITE of an unknown
    // option: this one is KNOWN to be a no-op, and being known is the whole difference.
    // v4647h -- `--no-write` exists so a run can be driven WITHOUT mutating sweep-timings.json. The gate for
    // --out needs a real command line (a source row passes on a build whose CLI never calls it -- that is how
    // the --json branch rotted), and a gate that rewrites the tree's timings file every time it runs is worse
    // than the row is worth.
    flags: Object.freeze(["--json", "--full", "--incremental", "--no-write"]),
});

// ---- CLI ------------------------------------------------------------------------------------------------
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    // *** REFUSE BEFORE SPENDING ANYTHING. *** This block runs before a single gate is enumerated, because
    // the whole finding is that the old command line spent 1,914 s answering a question nobody asked.
    const cli = parseArgs(process.argv.slice(2), CLI);
    if (cli.errors.length) { for (const l of refusalLines("quickSweep", cli.errors, CLI)) console.error(l); process.exit(2); }
    const arg = (n, d) => (n in cli.values ? cli.values[n] : d);
    const readFrom = arg("--read", null);
    if (readFrom) {
        // A SAVED RUN IS STILL A RUN. The measurement that decides #53 -- do the cap kills collapse at four
        // workers -- was taken on Keith's box and then sat in a file nothing could print.
        let text;
        try { text = fs.readFileSync(path.resolve(readFrom), "utf8"); }
        catch (e) { console.error(`[quickSweep] cannot read ${readFrom}: ${e.message}`); process.exit(2); }
        const { result, skipped, error } = readSaved(text);
        if (!result) {
            console.error(`[quickSweep] ${readFrom} is ${error}`);
            console.error(`[quickSweep] a result comes from --out <file>, or from --json redirected to one. ` +
                          `Nothing was read.`);
            process.exit(2);
        }
        // SAID OUT LOUD. A recovery nobody is told about is how a contaminated file becomes a confident
        // wrong answer, and these lines are the evidence that the capture was contaminated at all.
        if (skipped.length) {
            console.error(`[quickSweep] ${readFrom} had ${skipped.length} non-JSON line(s) in it, skipped:`);
            for (const l of skipped.slice(0, 3)) console.error(`[quickSweep]   ${l.slice(0, 90)}`);
            if (skipped.length > 3) console.error(`[quickSweep]   ... ${skipped.length - 3} more`);
            console.error(`[quickSweep] that is a redirect capturing this tool's own stdout. Use --out <file>.`);
        }
        for (const line of reportLines(result)) console.log(line);
        process.exit(0);
    }
    // No Number() here: parseArgs already refused anything that is not a positive finite number, so a value
    // that reaches this line is one. Converting at the point of use is how `--budget --json` became NaN.
    const opts = { budgetMs: arg("--budget", DEFAULTS.budgetMs), workers: arg("--workers", sweepWorkers()),
                   capMs: arg("--cap", DEFAULTS.capMs), timingsFile: arg("--timings", DEFAULTS.timingsFile) };
    let lastPct = -1;
    // *** v4574 -- ARMED. THE DEFAULT IS NOW TO SKIP, AND --full IS HOW YOU TURN IT OFF. ***
    // v4566 shipped this disarmed on a sentence -- "an input set is what a gate read on ONE RUN, a sample and
    // not a specification" -- and v4573 turned that sentence into two measured properties: every gate's whole
    // STATIC import closure is in its recorded set (0 misses over 1,258 gates), and every gate with a DYNAMIC
    // reach outside its set is refused. Beside the structure: two independent probe passes agreed on 99.0% of
    // read sets, and the differential test twice -- break render/exactHash.mjs, run all 1,055 gates this would
    // have skipped, ZERO verdicts moved; break sourceScan.mjs's codeOnly, 882 skipped, ZERO moved.
    //
    // `--incremental` still parses and now means nothing, because a flag in somebody's muscle memory or a
    // script should not become an error the day the default changes.
    opts.skipUnchanged = !cli.flags.has("--full");
    if (cli.flags.has("--no-write")) opts.write = false;
    // The sweep's own chatter goes wherever the report goes, never into a capture.
    const outFile = arg("--out", null);
    const quiet = cli.flags.has("--json") || !!outFile;
    opts.log = quiet ? ((m) => process.stderr.write(m + "\n")) : ((m) => console.log(m));
    const r = await runQuickSweep({ ...opts, onProgress: (d, t) => { const pct = Math.floor(100 * d / t); if (pct !== lastPct && pct % 10 === 0) { lastPct = pct; process.stderr.write(`[quickSweep] ${d}/${t}\n`); } } })
        .catch((e) => { console.error("[quickSweep] runner failed: " + (e && e.message)); process.exit(2); });
    // THE REPORT IS PRINTED EITHER WAY. Under --json it goes to stderr so that `--json > file` still captures
    // clean JSON on stdout -- a redirect that swallows the reading is how w4.json came to be unreadable.
    const sink = quiet ? ((s) => process.stderr.write(s + "\n")) : ((s) => console.log(s));
    if (outFile) { fs.writeFileSync(path.resolve(outFile), JSON.stringify(r, null, 1) + "\n"); process.stderr.write(`[quickSweep] wrote ${outFile}\n`); }
    if (cli.flags.has("--json")) console.log(JSON.stringify(r, null, 1));
    for (const line of reportLines(r)) sink(line);
    process.exit(r.newRed.length ? 1 : 0);
}
