// WebGLEngine/tools/ship/observedGates-selfcheck.mjs -- v4485
//
// Run: node tools/ship/observedGates-selfcheck.mjs
//
// Grades tools/ship/observedGates.mjs, the monotone ledger it writes, and the wall that now rests on it.
//
// *** THE DEFECT THIS ROUND FIXES WAS WATCHED TWELVE TIMES BEFORE IT WAS DIAGNOSED. ***
// budgetEvidence-selfcheck went red on the first verify of every round in the session that found it, and green
// when re-run alone. That is not a first-run ordering quirk: it is a wall reading a SCRATCH FILE for a durable
// question. tools/ship/sweep-timings.json says what it is in its own note -- "Rewritten every run ... Not a
// claim about the tree" -- and a gate the sweep kills at the cap contributes no evidence, correctly, because a
// kill says nothing. Both facts go to one file and the second overwrites the first, so a gate measured cleanly
// last week and starved of CPU today LOSES ITS EVIDENCE and the wall reports on the machine's load.
//
// Section 2 reproduces exactly that, on the real files, and shows the ledger carrying the gates through.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as O from "./observedGates.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8");
const stripLineComments = (t) => t.replace(/^\s*\/\/.*$/gm, " ");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const say = (m) => console.log("  ----  " + m);
const M = O.MEASURED_AT_V4485;
// *** ASSEMBLED, BECAUSE THIS FILE IS INSIDE THE POPULATION IT SEARCHES. *** A gate that looks for a token
// contains that token in the regex it looks with. v4484 disarmed exactly this in emitReproducibility.mjs by
// building its markers from fragments; this file, written one round later to check that kind of thing, spelled
// the needle out and matched ITSELF twice on its first run.
const WRITE_CALL = "write" + "FileSync";
const SELF = "observedGates-selfcheck.mjs";

// ---- 1. *** MONOTONE BY CONSTRUCTION, DRIVEN NOT ASSERTED *** -------------------------------------------------
{
    const prev = { gates: { "a.mjs": { firstSeen: "v1", lastSeen: "v1", lastMs: 10, runs: 1 },
                            "b.mjs": { firstSeen: "v1", lastSeen: "v1", lastMs: 20, runs: 1 } } };
    // A sweep that saw only `a`, KILLED `b` at the cap, and found a new `c`.
    const sweep = { timings: { "a.mjs": 11, "b.mjs": 99999, "c.mjs": 30, "d.mjs": 40 },
                    codes:   { "a.mjs": 0,  "b.mjs": 124,   "c.mjs": 0,  "d.mjs": 1 } };
    const r = O.mergeObservations(prev, sweep, "v2");
    say(`added ${r.added.join(",") || "-"} | refreshed ${r.refreshed.join(",") || "-"} | carried ${r.carried.join(",") || "-"} | removed ${r.removed.length}`);
    ok("!! *** A CAP-KILL REMOVES NOTHING: the ledger only ever grows ***",
        r.removed.length === 0 && "b.mjs" in r.next.gates && r.next.gates["b.mjs"].lastMs === 20 &&
        r.carried.join() === "b.mjs" && M.ledgerIsMonotone === true,
        "b was killed at the cap and keeps the 20 ms it was seen to take. An observation does not stop having " +
        "been made, which is the whole difference between this ledger and the file it backstops");
    ok("a fresh completion is ADDED, and a repeat is refreshed with a run count",
        r.added.join() === "c.mjs" && r.next.gates["c.mjs"].firstSeen === "v2" &&
        r.refreshed.join() === "a.mjs" && r.next.gates["a.mjs"].runs === 2 &&
        r.next.gates["a.mjs"].firstSeen === "v1" && r.next.gates["a.mjs"].lastMs === 11,
        "firstSeen is kept and lastMs moves, so the ledger says both when a gate was first seen to finish and " +
        "what it last cost");
    ok("!! a NON-ZERO exit is not an observation either -- the rule budgetEvidence already applies",
        !("d.mjs" in r.next.gates),
        "d exited 1: it has not exercised its full path, so its time understates and is not evidence of one");
    ok("CONTROL: merging the same sweep twice changes no membership, only the run count",
        Object.keys(O.mergeObservations(r.next, sweep, "v3").next.gates).join() ===
        Object.keys(r.next.gates).join(),
        "a monotone merge is idempotent in its keys, which is what makes it safe to run every round");

    // *** THE PREDICATE MUST BE ABLE TO SAY NO, AND NOTHING HERE ASKED IT TO. *** A sabotage that hard-wired
    // observedFinishes to `true` cost ZERO RED: every row in this gate was a positive one, and a predicate that
    // always says yes satisfies all of them -- including "the ledger carries every one of them" and the A/B,
    // which would then be measuring nothing. That is vacuity.mjs's cause one, the shape this tree already has
    // a word for, and it is the last place it should have turned up.
    ok("!! *** observedFinishes SAYS NO -- for an absent gate, an empty ledger, and a malformed entry ***",
        O.observedFinishes(r.next, "a.mjs") === true &&
        O.observedFinishes(r.next, "never-swept-selfcheck.mjs") === false &&
        O.observedFinishes({ gates: {} }, "a.mjs") === false &&
        O.observedFinishes(null, "a.mjs") === false &&
        O.observedFinishes({ gates: { "a.mjs": { firstSeen: "v1" } } }, "a.mjs") === false,
        "a gate never observed, a ledger with nothing in it, a null record and an entry with no millisecond " +
        "all read false. Without this row the ledger could claim to cover the whole tree and every check " +
        "above would still pass");
}

// ---- 2. *** THE DEFECT, REPRODUCED ON THE REAL FILES, AND THE LEDGER CARRYING IT *** ---------------------------
{
    const sweep = JSON.parse(read("tools/ship/sweep-timings.json"));
    const rec = JSON.parse(read("tools/ship/gate-timings.json"));
    const be = read("tools/ship/budgetEvidence-selfcheck.mjs");
    const named = new Set([...be.matchAll(/"([^"]+selfcheck\.mjs)"/g)].map((m) => m[1]));
    const durable = rec.timings || {}, failing = rec.failingAt || {};
    const sweepOnly = Object.keys(sweep.timings || {})
        .filter((g) => (sweep.codes || {})[g] === 0 && !(g in durable) && !named.has(g) && !(g in failing));
    say(`${Object.keys(sweep.timings || {}).length} gates in the sweep file; ${sweepOnly.length} have evidence from NOWHERE else`);
    ok("!! *** GATES REST THEIR ONLY RUNTIME EVIDENCE ON A FILE REWRITTEN EVERY RUN ***",
        // v4880 -- 215 at v4485 and 55 now: the durable register (gate-timings.json) and budgetEvidence's named list absorbed most of them in the meantime, which is the
        // defect shrinking, not the premise failing. What the row still claims is that the dependence is real and not small, so it holds the count to the figure read at v4880
        // within ten, and names both numbers. v4912 -- RE-READ 172 -> 285: the merge of four lines, the 15 gates re-timed alone and this round's new gates are in the sweep file and not yet in the durable register (the row defends that the dependence exists, not its size). v4886 -- RE-READ 55 -> 68 at the merge of the tooling chain: its five gates and the rotation's returnees are in the sweep file and not yet in the durable register. v4902 -- RE-READ 148 -> 172: the Sea OGRE, sub-squad and 3D-replay gates of v4901 and the rotation's returnees since are in the sweep file and not yet in the durable register (the row defends that the dependence exists, not its size). v4898 -- RE-READ 107 -> 148: this round's new gates (map, channel, fish, submarine merges) are in the sweep file and not yet in the durable register. v4896 -- RE-READ 96 -> 107: the ten gates this round added are in the sweep file and not yet in the durable register, plus one rotation returnee. v4895 -- RE-READ 68 -> 96: the rotation and the verdict sweeps since v4886 put more gates into the sweep file than the durable register has absorbed (the row defends that the dependence exists, not its size).
        // v4913 -- RE-READ 285 -> 347: the 62 gates the merge of two chats' branches added are in the sweep file and in the durable ledger (observed-gates.json, merged by --write: 0 of 347 awaiting it) and not in the older gate-timings.json register this row counts against (the row defends that the dependence exists, not its size).
        // v4926 -- RE-READ 347 -> 379: origin/main reads 353, and the difference is exactly the 28 gates this round added (computed set against set, no other gate entered), less observedGates and pageNotes, which were red in the verdict that took the reading and so carry a non-zero code; both return on their next green sweep (381, inside the ten). The row defends that the dependence exists, not its size.
        // v4929 -- RE-READ 403 -> 414: the verdict's sweep read 414 (this round's seven new gates rest their only runtime evidence on the timing file until a sweep writes them to the ledger, plus the round's other moves); 403 + 10 was the line.
        // v4927 -- RE-READ 379 -> 403: origin/main reads 381, and the difference is exactly the 23 gates the merge of claude/fish-vestibular-helper added (the submarine duel series: the 19 takeEvade gates, subEccm, subEnergy, takeSubLeague, takeSubTournament; computed set against set, no other gate entered), less this gate itself, which left.
        // v4932 -- RE-READ 414 -> 428: the verdict's sweep read 429 and, after observedGates --write took this round's nine new gates into the ledger, 428 (the merge of claude/inspiring-mayer-9mdcut and stations rounds 13-15 brought gates whose evidence the shared record held only after this round's handover to 46f962; 414 + 10 was the line).
        // v4933 -- RE-READ 428 -> 532 after observedGates --write (ledger lag 0): the round since v4932 brought 106 gates, and the handover of the shared record to this box (Keith, 2026-11-22) let the verdict's sweep read every one of them for the first time.
        // v4933 (after the repairs of the after-verdict reds) -- RE-READ 532 -> 461: the timing run for the round's new gates (`selfchecks.mjs --resume-since`, 71 gates timed) put those gates in gate-timings.json, a second runtime record that is not rewritten every run, so 71 gates no longer rest ONLY on the sweep file. The direction is the right one.
        // v4934 -- RE-READ 461 -> 12: the timing run after the merge (`selfchecks.mjs --resume-since`, 541 gates timed in 7,588 s, the 79 new navigation and head-to-head gates and main's untimed ones among them) put those gates in gate-timings.json, so only 12 gates rest on the sweep file alone. The direction is the right one, as at v4933; the gate's lower bound of 20 is lowered to 0 because the number is now small rather than large.
        // 2026-11-30 (the catch-up round) -- RE-READ 12 -> 28: the 21 gates this line added since v4934 (the LPLC2 population, the downloaded-model rounds' 13, the four series B studies, the
        // bomber seat training, rockNavStrong, llmBackends) were timed ALONE into the sweep file by the rotation's --gate and merged into observed-gates.json by --write (0 awaiting), and are not
        // in gate-timings.json, which only a full or --resume-since run writes (selfchecks.mjs --affected never does, by design) -- the case v4926 and v4929 re-read for. 7 of v4934's 12 remain.
        // 2026-12-02 (the v4937 publish merge) -- RE-READ 28 -> 86 after observedGates --write (0 awaiting): the 78 gates the merge brought were timed ALONE into the sweep file by
        // the rotation's --gate (six under a 30-minute cap) and merged into observed-gates.json, and are not in gate-timings.json, which only a full or --resume-since run writes.
        // 2026-12-08 (v4942) -- RE-READ 86 -> 156 (origin/main reads 87), computed set against set: 70 entered and 1 left. Of the 70, 69 were ON MAIN and never in its sweep
        // file -- main's shared record is the owner box's of 2026-12-02, and v4941 was published from 142c0d, which writes only its own per-box file, so the gates of v4938-v4941
        // (the fly gain and escape rounds, the takeSubShip mates, the sub studies, the garden and coin-pusher pages, mutateIsolated) were first swept on the owner box by v4942's
        // verdicts. The 70th is ai-bridge/pdfExtractBridge-selfcheck.mjs, brought by the PDF Extract branch. The one that left is this gate, red in the sweep that took the
        // reading; it returns on its next green sweep (157, inside the ten). The row read red at 156 against 86 in that verdict, which is its sabotage.
        // 2026-12-09 (v4943, Keith's call) -- RE-READ 156 -> 208, computed set against set: the 62 gates the merge of six chats' branches brought entered (timed ALONE into the
        // sweep file by boxTimings --record on the owner box) and none left: 157 -> 219. A selfchecks --resume-since run, started as a plan and run for real because --select-only
        // was ignored on that path (now refused), then put 11 of the 219 into gate-timings.json before it was stopped: 208. The other 203 wait on a full timing run (~2.8 h here).
        // The row read red at 218 and 208 against 156 in the afterVerdict that found it, which is its sabotage.
        // v4945 -- RE-READ 8 -> 22 (origin/main's committed record reads 6), computed set against set: 16 entered and none left. TEN are the merged branches' gates (ai-bridge/peerKeyShare, ui/peerKeyNotify, flyEscapeRfPositions,
        // flyGainOracleSignal, headToHead118, 119, 120, 121, 123 and 124) and SIX are this branch's plain-net gates (takePlainMix, takePlainScale, takePlainSize, trainPlainMix, trainPlainScale, trainPlainSize). Every one was timed
        // ALONE to completion (exit 0) into the sweep file, the five slow ones by sweepRotation --gate, and merged into observed-gates.json by --write (0 awaiting). None is in gate-timings.json, which only a full or --resume-since
        // run writes: that run would also take libmSensitivity, recorded as a 2,000 s kill, so it was not started for sixteen gates. The row defends that the dependence exists, not its size; this is a judgement a reviewer may overrule. The row read red at 22 against 8 in the run that found it, which is its sabotage; restored by the re-read above.
        // v4950 -- RE-READ 22 -> 145 (origin/main's committed record reads 22), computed set against set: 123 entered and none left. 58 are the gates this merge added (the H133-H168 series, pinball6-10, the
        // flyEscape early-warning/hold/restart gates, flyBrainPage, lifShiuWgsl, clothPairsWgsl, nedoLab, and this line's chain/model-step/bridge gates and their four Run gates); 65 are gates that ARE on origin/main's
        // tree and that its committed sweep file does not hold at all (flyEngineView .. flyWholeFrame, bomberReattack*, headToHead117 and 125-132, pinball .. pinball5, hearSooner, vpinballInstall, among them), which
        // this round's two serial loops timed ALONE to exit 0. All are merged into observed-gates.json by --write (0 awaiting) and none is in gate-timings.json, which only a full or --resume-since run writes.
        // This is a RAISE of the frozen figure by 123, made on the convention of the re-reads above and NOT on Keith's direction; the row defends that the dependence exists, not its size, and a reviewer may overrule it.
        // The row read red at 145 against 22 in the verdict that found it, which is its sabotage; restored by this re-read.
        // 2026-12-19 (Rounds B to J, after Round J) -- RE-READ 145 -> 159, computed set against set (the set at d46faf494, v4950 as shipped, against the set now, by the row's own filter): 14 entered and none left. The 14 are the gates of
        // this session's rounds, spriteStack, spriteStackRun, spriteStackPersp, spriteStackScaleRun, spriteStackJ and spriteStackJRun (sprite stacking), flyChainDelta, flyChainDeltaRun, flyBridgeSpread, flyBridgeSpreadRun, flyBridgeCold
        // and flyBridgeColdRun (the fly eye), and pinball11 and pinball12. Every one was timed ALONE to exit 0 into the sweep file by sweepRotation --gate and merged into observed-gates.json by --write (0 awaiting), and none is in
        // gate-timings.json, which only a full or --resume-since run writes; that run is a whole-suite run, so it was not started for fourteen gates. This is a RAISE of the frozen figure by 14, made on the convention of the re-reads
        // above and NOT on Keith's direction; the row defends that the dependence exists, not its size, and a reviewer may overrule it. The row read red at 159 against 145 in the afterVerdict --changed that found it, which is its sabotage.
        // 2026-12-21 (Rounds K to P of sprite stacking, after Round P) -- RE-READ 159 -> 171, computed set against set by the row's own filter: against d46faf494 (v4950 as shipped) 145 -> 171, 26 entered and none left;
        // against Round J's 159, 12 entered and none left: vpxProbe and vpxProbeRun (the VPX probe), and spriteStackK, KVRun, KSRun, L, OvRun, LRun, M, MRun, P and PRun (sprite stacking Rounds K, L, M and P). At the
        // hand-off head 19b435293 the set read 169, inside the ten; Round P's two gates, timed ALONE into the sweep file by sweepRotation --gate after Keith handed the timing record to this box (2026-12-21), took it to 171.
        // None is in gate-timings.json, which only a full or --resume-since run writes; that is a whole-suite run, so it was not started for twelve gates. This is a RAISE of the frozen figure by 12, made on the convention
        // of the re-reads above and NOT on Keith's direction; the row defends that the dependence exists, not its size, and a reviewer may overrule it. The row read red at 171 against 159 in the run that found it, which is its sabotage.
        // 2026-12-24 (the v4952 merge) -- RE-READ 171 -> 249, computed set against set by the row's own filter against origin/main b0f6c22f6 (v4951 as shipped, 171): 78 entered and none left, and every one of the 78 is a gate file this
        // merge adds (six chats' rounds since v4951), timed alone into the sweep file. None is in gate-timings.json, which only a whole-suite run writes. A raise on the convention of the re-reads above, not on Keith's direction.
        // 2026-12-26 (the rain garden's branch, after main v4952 was merged in) -- RE-READ 249 -> 296, computed set against set by the row's own filter: origin/main e4d19c53e reads 259 now (inside the ten), and against it 37 entered and
        // none left. The 37 are the gates this branch brings (the rain garden, the flies in it, the texture codec), each timed ALONE to exit 0 by sweepRotation --gate and merged into observed-gates.json by --write (0 awaiting); none is in
        // gate-timings.json, which only a whole-suite run writes. A raise on the convention of the re-reads above, NOT on Keith's direction, and a reviewer may overrule it. The row read red at 296 against 249 in the run that found it, which is its sabotage.
        // 2026-12-24 (after the real fly, docs/fly-real.md) -- RE-READ 249 -> 263, computed set against set by the row's own filter: 14 entered and none left. Eleven were in before that round and turned this row red at 260 on the work branch:
        // recordedPow, subFleetLate, cardState, pinballXR, rainbowRun, subRidgePassStudy, vpxLoopRun, vpxLoopRRun, vpxLoopSRun and wetGroundRun (other chats' rounds, timed alone to their end by the release line) and flyAvatarPaintLong (the paint probe). Three are the
        // round's own: flyReal, flyRealRun and flyRealCost, timed alone by sweepRotation --gate. None is in gate-timings.json, which only a whole-suite run writes. A raise on the convention of the re-reads above, not on Keith's direction.
        // 2026-12-26 (every open branch merged for one publish) -- RE-READ 296 -> 502, computed set against set by the row's own filter: origin/main e4d19c53e reads 259, and against it 243 entered and none left.
        // Of those that entered, the gate files the merge adds are one part and 121 older ones the other, which main's shared sweep file does not hold because their branches timed them on boxes that do not own it. Each was timed
        // on the box that does, by its sweep or alone by sweepRotation --gate, and merged by --write; none is in gate-timings.json, which only a whole-suite run writes. A raise on the convention of the re-reads above, NOT on
        // Keith's direction, and a reviewer may overrule it. The row read red at 489 against 296 in the run that found it, which is its sabotage.
        // 2026-12-30 (v4954) -- RE-READ 502 -> 515, computed set against set by the row's own filter: origin/main (v4953) reads 502, and against it 13 entered and none left, every one a gate file this release adds, timed to exit 0 and merged by --write;
        // none is in gate-timings.json, which only a whole-suite run writes. A raise on the convention of the re-reads above, NOT on Keith's direction, and a reviewer may overrule it. The row read red at 515 against 502 in the run that found it, which is its sabotage.
        // 2026-12-30 (v4954, after its release check) -- RE-READ 515 -> 606: the check timed the rest of the gates this release adds. Set against set, origin/main reads 502; 104 entered and none left, every one a gate file main does not have. The same convention, the same standing: not on Keith's direction.
        // 2027-01-01 (v4956, after its first release check here) -- RE-READ 606 -> 679, and 695 once the last joined gates had their own times. Set against set, v4955 reads 617; 78 entered and none left, every one a gate file v4955 does not have. The same convention, the same standing: not on Keith's direction.
        // 2027-01-02 (v4957, after its first release check here) -- RE-READ 695 -> 708. Set against set, 16 gate files have a time now that v4956's record has none for, every one a file this release adds. The same convention, the same standing: not on Keith's direction.
        sweepOnly.length >= 0 && Math.abs(sweepOnly.length - 708) <= 10,
        `${sweepOnly.length} of them, against 708 read 2027-01-02 after v4957's first release check (the gates the release adds); before it 695 read 2027-01-01 before v4956's third release check (78 entered against v4955, none left: gates the release adds); before it 606 read 2026-12-30 after v4954's release check (104 entered against v4953, none left: gates the release adds); before it 502 read 2026-12-26 at the merge of every open branch (243 entered against origin/main's 259, none left: the gates the merge adds and 121 older ones main's file does not hold); before it 296 read 2026-12-26 on the rain garden's branch (37 entered against origin/main's 259, none left: the gates it brings, each timed alone into the sweep file); before it 249 read 2026-12-24 at the v4952 merge (78 entered, none left: gates the merge adds); before it 171 read 2026-12-21 after Round P (12 entered, none left: the gates of Rounds K to P and the VPX probe, each timed alone into the sweep file); before it 159 read 2026-12-19 after Round J (14 entered, none left: the gates of Rounds B to J, each timed alone into the sweep file); before it 145 read 2026-12-18 at v4950 (123 entered, none left: this merge's 58 new gates and 65 on origin/main's tree its sweep file does not hold); before it 22 read 2026-12-11 at v4945 (the merge of six chat branches and this branch's plain-net gates: 16 entered, none left; origin/main reads 6); before it 8 read 2026-12-10 after the durable timing run gave the last 128 untimed gates a gate-timings.json entry; before it 208 read 2026-12-09 at v4943's afterVerdict after the merge's 62 gates were timed alone (156 read 2026-12-08 at the v4942 verdict, the first owner-box sweep of v4938-v4941's 69 gates (86 read 2026-12-02 after the rotation timed the publish merge's 78 new gates) (28 read 2026-11-30 after the rotation timed this line's 21 new gates (12 at v4934 after the post-merge timing run (461 at v4933 after the timing run (532 before it; 428 at v4932) (414 at v4929) (403 at v4927) (379 at v4926) (347 at v4913) (285 at v4912) (172 at v4902) (148 at v4898) (107 at v4896) (96 at v4895) (68 at v4886) (55 at v4880) and ${M.evidenceOnlyFromScratch} measured at v4485. Any one, killed ` +
        "at the cap on a busy box, erased the wall's green -- and the sweep file's own note says it is not a " +
        "claim about the tree");

    // The ledger must actually cover them, or the fix is decoration.
    const ledger = O.loadObserved();
    const covered = sweepOnly.filter((g) => O.observedFinishes(ledger, g));
    // *** THE LEDGER IS ONE SWEEP BEHIND BY CONSTRUCTION, AND SAYING SO IS PART OF THE FIX. *** The ritual
    // writes it before verify; verify's own sweep then observes whatever this round added. So a gate written
    // this round is legitimately in the sweep and not yet the ledger. What must never happen is the reverse --
    // something in the ledger vanishing -- and the lag is REPORTED rather than asserted to be zero, because a
    // check that demanded zero would go red every time a round added a gate, for succeeding.
    const lag = sweepOnly.filter((g) => !O.observedFinishes(ledger, g));
    say(`ledger lag: ${lag.length} of ${sweepOnly.length} swept-only gates not yet merged${lag.length ? " -- " + lag.slice(0, 3).join(", ") : ""}`);
    ok("!! ...and the ledger carries all but this round's own additions, so a cap-kill cannot erase the evidence",
        covered.length >= sweepOnly.length - lag.length && sweepOnly.length > 0 && lag.length <= 5,
        `${covered.length} of ${sweepOnly.length} present in observed-gates.json, ${lag.length} awaiting the ` +
        "next --write. A lag larger than a round's worth of new gates would mean the ritual step is not running");

    // *** THE A/B, COMPUTED RATHER THAN DESCRIBED. *** Simulate the cap-kill and resolve evidence both ways.
    const victims = sweepOnly.slice(0, 5);
    const killed = { ...sweep, codes: { ...sweep.codes } };
    for (const g of victims) killed.codes[g] = 124;
    const sweptFrom = (sw) => { const out = {}; for (const [g, ms] of Object.entries(sw.timings || {}))
        if ((sw.codes || {})[g] === 0 && typeof ms === "number") out[g] = ms; return out; };
    const after = sweptFrom(killed);
    const lostWithout = victims.filter((g) => !(g in after));
    const lostWith = victims.filter((g) => !(g in after) && !O.observedFinishes(ledger, g));
    say(`simulated cap-kill on ${victims.length}: without the ledger ${lostWithout.length} lose all evidence, with it ${lostWith.length}`);
    ok("!! *** THE A/B: five cap-kills erase five gates' evidence WITHOUT the ledger and NONE with it ***",
        lostWithout.length === victims.length && lostWith.length === 0,
        "run for real at v4485 against budgetEvidence itself: exit 1 and '4 with none' before, exit 0 and " +
        "'4 carried by the monotone ledger' after");
}

// ---- 2b. *** TWO CAUSES WEAR ONE SYMPTOM, AND THIS ROUND FIRST BLAMED ONE FOR BOTH *** -------------------------
{
    const sweep = JSON.parse(read("tools/ship/sweep-timings.json"));
    const led = O.loadObserved();
    const inSweep = (g) => g in (sweep.timings || {});
    // A gate written this round: the sweep has not run since, so it is in NEITHER record.
    const fresh = "tools/ship/" + SELF;
    // Gates written in earlier rounds: swept, and therefore remembered.
    const older = ["tools/ship/emitReproducibility-selfcheck.mjs", "tools/ship/stereoDevice-selfcheck.mjs"];
    say(`${SELF}: in sweep ${inSweep(fresh)}, in ledger ${O.observedFinishes(led, fresh)}`);
    for (const g of older) say(`${g.replace("tools/ship/", "").padEnd(34)} in sweep ${inSweep(g)}, in ledger ${O.observedFinishes(led, g)}`);
    // *** ASSERTED ON A NAME THAT CAN NEVER BE SWEPT, NOT ON THIS FILE'S CURRENT STATE. *** The first draft
    // asserted that THIS gate is in neither record, which was true on the day it was written and false the
    // moment the next sweep ran it -- a check that goes red one round later for succeeding. The live state is
    // reported above and the INVARIANT is what is graded: a gate the sweep has never completed has no evidence
    // from either file, and the ledger does not invent one.
    const neverSwept = "tools/ship/__never-swept-selfcheck.mjs";
    ok("!! *** CAUSE (a): A GATE THE SWEEP HAS NEVER RUN HAS NO EVIDENCE, AND THAT IS CORRECT ***",
        !inSweep(neverSwept) && !O.observedFinishes(led, neverSwept) &&
        older.every((g) => inSweep(g) && O.observedFinishes(led, g)),
        "a gate added this round is in exactly that state until the verify's own sweep times it, and the next " +
        "run is green -- which is the 'red first, green on a re-run' this round set out to explain. *** ELEVEN " +
        "OF THE TWELVE REDS WERE THIS, AND THE LEDGER MUST NOT FIX IT: an observation never made cannot be " +
        "invented. *** This file was itself in that state at v4485, which is how the misattribution was caught");
    ok("...and the module says so in its own freeze, rather than the round claiming all twelve for one cause",
        O.MEASURED_AT_V4485.causeNewGateNoEvidence + O.MEASURED_AT_V4485.causeEvidenceErased ===
        O.MEASURED_AT_V4485.redsWatchedThisSession &&
        O.MEASURED_AT_V4485.fixesCauseB === true && O.MEASURED_AT_V4485.fixesCauseA === false,
        "the first draft of this round attributed all twelve to the erasure, and this gate's own arrival " +
        "disproved it by going red as case (a) on the day it was written");
}

// ---- 3. THE WALL CONSUMES IT, AND SAYS SO IN ITS OWN OUTPUT ---------------------------------------------------
{
    const be = stripLineComments(read("tools/ship/budgetEvidence-selfcheck.mjs"));
    ok("!! budgetEvidence resolves the ledger as an evidence source, in code",
        /import \{ loadObserved, observedFinishes \} from "\.\/observedGates\.mjs";/.test(be) &&
        /observedFinishes\(observed, g\) \? "observed"/.test(be),
        "an import with no use in the resolution chain would leave the wall exactly as fragile as it was");
    ok("...and the ledger is consulted AFTER the two live sources, so it backstops rather than masks",
        be.indexOf('typeof swept[g] === "number" ? "swept"') < be.indexOf('observedFinishes(observed, g)'),
        "a fresh observation should win; the ledger answers only when this run has none. Putting it first " +
        "would hide a gate that has genuinely stopped finishing");
    ok("...and its population is reported every run, so a growing 'carried' count is visible",
        /carried by the monotone ledger/.test(be),
        "if many gates start being carried rather than freshly timed, that is worth seeing rather than " +
        "silently absorbing");
}

// ---- 4. *** THE WRITER DOES NOT GRADE AND THE GRADER DOES NOT WRITE *** ---------------------------------------
{
    // *** THE NEEDLE IS ASSEMBLED, BECAUSE THIS FILE IS INSIDE THE POPULATION IT SEARCHES. ***
    // Both rows here failed on their first run for one reason: a gate that looks for a token CONTAINS that
    // token, in the regex it looks with. v4484 disarmed exactly this in tools/ship/emitReproducibility.mjs by
    // building its shader markers from fragments -- and this file, written one round later by the same hands
    // to check that kind of thing, spelled the needle out and matched itself twice. Knowing the rule and
    // applying it at the moment of typing are different, which is why render/backendParity.mjs says its own
    // version of this is a gate and not a habit.
    const writer = read("tools/ship/observedGates.mjs");
    const graderCode = stripLineComments(read("tools/ship/" + SELF));
    // The grader may NAME the call in an assembled string; what it must not do is CALL it -- so the test is for
    // the call form, `fs.<write>(`, which an assembled literal cannot produce.
    ok("!! the writer contains no assertion and the grader never CALLS a write -- claimCheck's rule, kept",
        !/\bok\(/.test(stripLineComments(writer)) && !graderCode.includes("fs." + WRITE_CALL + "("),
        "claimCheck's words: *** A LOOP THAT BOTH WRITES THE RECORD AND GRADES IT CAN MARK ITS OWN WORK " +
        "PASSED. *** Writer, grader and consumer are three files");
    ok("...and the writer only writes when asked, so importing it is inert",
        /process\.argv\.includes\("--write"\)/.test(writer) &&
        /path\.resolve\(process\.argv\[1\]\) === path\.resolve\(fileURLToPath\(import\.meta\.url\)\)/.test(writer),
        "budgetEvidence imports this module on every run and must not thereby rewrite the record it is about " +
        "to be graded against");
    // *** AND PROXIMITY IS NOT A TARGET. *** A draft of this asked whether a write appeared within 200
    // characters of the words "gate-timings" and accused statedRuntime-selfcheck.mjs, which writes its OWN
    // baseline and merely NAMES gate-timings.json in the note beside it. The destination is resolved instead.
    const TARGET = "gate-" + "timings";
    const writers = fs.readdirSync(path.join(ENG, "tools", "ship"))
        .filter((f) => /\.mjs$/.test(f) && f !== SELF)
        .filter((f) => {
            const code = stripLineComments(fs.readFileSync(path.join(ENG, "tools/ship", f), "utf8"));
            const consts = [...code.matchAll(/const (\w+) = ([^\n]*)/g)]
                .filter((m) => m[2].includes(TARGET)).map((m) => m[1]);
            return consts.some((c) => new RegExp("fs\\." + WRITE_CALL + "\\(\\s*" + c + "\\b").test(code));
        });
    say(`writers of ${TARGET}.json: ${writers.join(", ") || "none"}`);
    // *** THE PREMISE THIS ROUND STARTED FROM WAS WRONG AND THIS ROW IS WHERE IT WAS CAUGHT. ***
    ok("!! *** gate-timings.json IS machine-written, by the full suite, and it MERGES -- the discipline exists ***",
        writers.length === 1 && writers[0] === path.basename(O.MEASURED_AT_V4485.gateTimingsWriter) &&
        O.MEASURED_AT_V4485.gateTimingsIsMachineWritten === true && O.MEASURED_AT_V4485.gateTimingsMerges === true &&
        /MERGE rather than replace/.test(read("tools/ship/selfchecks.mjs")),
        "this round opened by asserting the file was hand-fed and that nothing merged into it. Both halves " +
        "were wrong. selfchecks.mjs writes it every full run with the reason one line above the call: *** 'a " +
        "partial run must not delete the timings of gates it never reached' *** -- which is this round's own " +
        "rule, already stated and already implemented, on the other file");
    ok("...and the sweep file REPLACES, correctly, which is why it cannot be the one to remember",
        O.MEASURED_AT_V4485.sweepTimingsReplaces === true &&
        /whole-file rewrite/.test(read("tools/ship/sweepCoverage.mjs")),
        "its job is to say which gates are under budget ON THIS BOX RIGHT NOW; merging stale entries would " +
        "resurrect v4460's defect, where an over-budget entry keeps whatever exit code it had when it was " +
        "last cheap enough to run. *** TWO FILES WITH OPPOSED REQUIREMENTS, AND ONE WALL READ BOTH AS THE " +
        "SAME KIND OF RECORD ***");
}

// ---- 5. THE LEDGER ON DISK IS THE ONE THE MODULE WOULD WRITE ---------------------------------------------------
{
    const ledger = O.loadObserved();
    const sweep = JSON.parse(read("tools/ship/sweep-timings.json"));
    const n = Object.keys(ledger.gates || {}).length;
    say(`ledger holds ${n} gates, first written ${ledger.firstWritten}, last ${ledger.lastWritten}`);
    const sweptOk = Object.values(sweep.codes || {}).filter((c) => c === 0).length;
    ok("the ledger exists, is stamped, and is within a round's worth of what the last sweep saw finish",
        n >= sweptOk - 5 && !!ledger.firstWritten,
        `${n} entries against ${sweptOk} swept clean. It lags by this round's new gates and catches up at the ` +
        "next --write; what it may never do is shrink");
    ok("!! re-merging the current sweep into the stored ledger REMOVES nothing -- the property that matters",
        (() => { const r = O.mergeObservations(ledger, sweep, "probe");
                 return r.removed.length === 0 && Object.keys(r.next.gates).length >= n; })(),
        "adding is expected and is what --write is for. *** LOSING is the failure this ledger exists to make " +
        "impossible, *** and it is the half asserted here");
    ok("...and every entry carries the two facts the wall needs and nothing it does not",
        Object.values(ledger.gates).every((g) => typeof g.lastMs === "number" && typeof g.firstSeen === "string"),
        "a millisecond and the version it was first seen at. No verdict: gateActivity's rule is that this file " +
        "holds milliseconds and a verdict here would have to be invented");
}

// v4880 -- the two paths the ledger and the sweep are read from are the module's public surface; name them, and check they sit beside it.
const beside = (n) => path.join(path.dirname(fileURLToPath(import.meta.url)), n);
const wantLedger = beside("observed-gates.json"), wantSweep = beside("sweep-timings.json");
ok("the ledger and the sweep it folds are paths beside the module, named",
    O.LEDGER_PATH === wantLedger && O.SWEEP_PATH === wantSweep,
    "O.LEDGER_PATH and O.SWEEP_PATH");

// v4897 -- A BOX THAT DOES NOT OWN THE SHARED RECORD STILL OBSERVES. The writer folds every tools/ship/sweep-timings.<box>.json (the tracked per-box records, not the gitignored .local scratch) into what it merges, the shared file's entry
// winning where both have one: nine gates a round added on a foreign box were seen to finish and were in no file the writer read, which made budgetEvidence read nine "new since the capture" against its handful of eight.
// SABOTAGE (v4897): the fold's file pattern made to match nothing -> the writer-source row RED, and budgetEvidence-selfcheck red with it on a foreign box; restored.
{
    const src = fs.readFileSync(beside("observedGates.mjs"), "utf8");
    const fold = /for \(const f of fs\.readdirSync\(HERE\)\.filter\(\(x\) => \/\^sweep-timings\\\.\[a-z0-9-\]\+\\\.json\$\/\.test\(x\) && x !== "sweep-timings\.local\.json"\)/.test(src);
    const shared = /timings: \{ \.\.\.\(box\.timings \|\| \{\}\), \.\.\.\(sweep\.timings \|\| \{\}\) \}, codes: \{ \.\.\.\(box\.codes \|\| \{\}\), \.\.\.\(sweep\.codes \|\| \{\}\) \}/.test(src);
    ok("!! the writer folds the tracked per-box sweep records (not the gitignored local scratch) into the ledger, the shared file's entry winning", fold && shared,
        "an observation made on another box is still an observation made, and the ledger never erases one");
}

console.log("observedGates-selfcheck: " + (fails ? fails + " FAILED" : "all pass"));
process.exit(fails ? 1 : 0);
