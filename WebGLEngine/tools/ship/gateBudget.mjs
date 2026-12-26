// WebGLEngine/tools/ship/gateBudget.mjs -- v3212
//
// HOW LONG IS A GATE ALLOWED TO TAKE, AND WHO SAYS SO.
//
// *** THE 60s BUDGET WAS DERIVED ONCE AND NEVER RE-DERIVED. *** selfchecks.mjs states the rule in its own
// header -- "3x the slowest measured run is the headroom" -- from a slowest measured run of 19.4s. That was
// true when it was written. The lab has since grown roughly four hundred versions of instruments, and when the
// full suite was finally run end to end at v3211 it reported 41 of 597 FAILED, of which THIRTEEN WERE TIMEOUTS
// AND EIGHT OF THOSE PASS GIVEN ROOM.
//
// *** THE SHARPEST ONE IS windTunnel AT 63.3s. IT MISSES THE BUDGET BY THREE SECONDS AND HAS BEEN COUNTED AS A
// FAILING CHECK. *** A TIMEOUT IS NOT A FAILURE (v3076) -- and a budget that has drifted out of date manufactures
// failures wholesale, which is precisely how a suite teaches people to ignore it.
//
// THE SHAPE OF THE SUITE IS WHY A BLANKET RAISE IS THE WRONG ANSWER. Measured across the 556 gates that
// recorded a time in the v3211 run:
//
//     under 1s   473        1-5s   48        5-15s   24        15-30s   3        over 30s   8
//
// FOUR HUNDRED AND SEVENTY-THREE SUB-SECOND GATES AND A TAIL OF ABOUT TWENTY. Raising everything to 300s does
// nothing for 99% of the suite and turns a genuinely hung gate into a five-minute stall. TWO POPULATIONS, TWO
// BUDGETS -- which is this project's most repeated shape (two things wearing one label) pointed at its own
// runner.

/**
 * THE SLOWEST GATE THAT PASSED INSIDE THE OLD BUDGET, measured in the v3211 full-suite run.
 *
 * This is the number the default is DERIVED from, and it is stored rather than folded into the answer so the
 * derivation can be re-checked instead of trusted. gateBudget-selfcheck asserts the default really is 3x this,
 * and that no gate in the general population has crept past a third of it -- WHICH IS THE CHECK THAT WOULD HAVE
 * CAUGHT THE DRIFT THIS FILE EXISTS TO REPAIR, four hundred versions ago.
 */
// *** THE VALUE IS THE MEASUREMENT, NOT A TIDY VERSION OF IT. *** I first typed 47700 because that is what
// "47.7s" reads as, and gateBudget-selfcheck went red comparing it against the 47729 actually recorded. A
// ROUNDED MEASUREMENT IS A DIFFERENT NUMBER FROM THE MEASUREMENT, and the gate caught it on its first honest
// run -- which is the entire argument for checking a derivation against an independent record.
// *** v3913 -- RE-PINNED, BECAUSE THE GATE THIS NAMED HAD OUTGROWN THE BUDGET IT DEFINES. ***
// assumptionMap-selfcheck was measured at 47729ms in the v3211 run and stopwatch-measured at 284000ms now --
// SIX TIMES ITS RECORDED VALUE, and TWICE the 143s default derived from it. The constant that sets everyone
// else's budget named a gate that could no longer pass that budget, which is why four gates read as TIMEOUT on
// the rig while three of them were simply being killed.
//
// The re-pin is DERIVED, not chosen: every gate that had crept past the old line moved into the tail below
// (their measurements were already sitting in gate-timings.json), and this now names the slowest gate that is
// genuinely still in the general population. 1019 gates remain under it. THE DEFAULT BARELY MOVES -- 143.2s to
// 139.9s -- which is the point: the general population was never slow, it had eighteen tail gates hiding in it.
//
// The alternative was pinning to the observed worst, observableUnits at 131.9s, which would have made the
// default 396s for all 1019. This file's own header refuses that in advance: raising everything "turns a
// genuinely hung gate into a five-minute stall". TWO POPULATIONS, TWO BUDGETS -- so the fix is to put the tail
// gates in the tail, not to widen the budget for gates that never needed it.
//
// *** v4000 -- RE-PINNED AGAIN, AND THIS TIME THE RECORD WAS STALE IN BOTH DIRECTIONS AT ONCE. ***
// The independent check below went red: the observed worst in the general population is
// physics/nuclear/reactorControl-selfcheck.mjs at 60.6s, against a recorded 46.6s. And the gate this line
// NAMED had moved too -- flip3dBind now records 38.8s, not the 46639 written here. So the constant was
// carrying a number that no longer described the gate it named, AND naming a gate that was no longer the
// slowest. Both halves wrong, and only the second was visible.
//
// THE RE-PIN IS DERIVED, NOT CHOSEN, exactly as v3913's was: the value is read straight out of
// gate-timings.json, which selfchecks.mjs writes on a full run. That check's own instruction is followed to
// the letter -- "WHEN IT GOES RED THE ANSWER IS TO RAISE SLOWEST_GENERAL FROM THE NEW MEASUREMENT, NOT TO
// LOWER THIS LINE."
//
// The default moves 139.9s -> 181.9s. That is a real cost and it is the smaller one: reactorControl is
// genuinely in the general population, so the alternative is a gate that gets killed for being what it is.
// The tail table below is still where a gate belongs once it outgrows this, and v3913's rule stands --
// TWO POPULATIONS, TWO BUDGETS, rather than widening the budget for the 1100 gates that never needed it.
// *** v4075 -- RE-PINNED A THIRD TIME, AND THE GATE IT NAMES HAS NOW BEEN THE SLOWEST THREE ROUNDS RUNNING.
// *** 46.6s (v3913) -> 60.6s (v4000) -> 103.1s here, all the same gate: physics/nuclear/reactorControl.
// The value is READ OUT OF gate-timings.json rather than typed, exactly as v4000 and v3913 were, and the
// check's own instruction is followed to the letter -- "WHEN IT GOES RED THE ANSWER IS TO RAISE
// SLOWEST_GENERAL FROM THE NEW MEASUREMENT, NOT TO LOWER THIS LINE."
//
// The default moves 181.9s -> 309.4s. THAT IS A REAL COST AND IT IS STILL THE SMALLER ONE: reactorControl
// is genuinely in the general population -- point-reactor kinetics with six delayed-neutron precursor
// groups, bisected inhour roots checked against RK4 integration of the same seven ODEs -- so the
// alternative is a gate killed for being what it is.
//
// WHAT IS NOT DONE HERE: moving it to the tail table. v3913's rule is TWO POPULATIONS, TWO BUDGETS, and
// the tail is for gates whose cost is a FIXTURE (the Kelvin-Helmholtz cluster, 527-690s). A 103s gate in
// a table whose smallest entry is 49.9s would be the tail absorbing the general population instead of
// standing apart from it -- and then nothing would be left measuring what an ordinary gate costs.
// *** v4304 -- RAISED FROM THE RIG'S OWN RECORD, WHICH IS WHAT THE INSTRUCTION SAYS TO DO. *** The v4279
// gate-timings.json recorded opticsBind at 109,899 ms and menuScope at 109,708 ms in the general population,
// both above the 103,141 ms recorded here, and gateBudget-selfcheck has been red on exactly that line since
// (redCensus.RED_AT_V4279). The same pass raised nineteen MEASURED bases to their observed runtimes, per that
// table's own rule; the default budget moves from 309 s to 330 s with this line, and nothing else changes.
//
// *** THIS ROUND -- RE-PINNED AGAIN, TO domScope, AND CONFIRMED BY AN INDEPENDENT SECOND MEASUREMENT. *** A full
// suite run (1643 gates) recorded tools/ship/domScope-selfcheck.mjs at 133,359 ms in gate-timings.json, above
// this line's 109,899 ms, and gateBudget-selfcheck went red on exactly the line that check exists for: "the
// recorded slowest gate is still the slowest one anybody has SEEN". Per that check's own instruction ("RAISE
// SLOWEST_GENERAL FROM THE NEW MEASUREMENT, NOT LOWER THIS LINE"), and per rule 6 above (verify a claimed number
// independently rather than trust it), domScope was stopwatch-timed here a second time, alone: 166,680 ms, exit
// 0, ALL GREEN. The two readings disagree (133.4s vs 166.7s) -- the same shape this table has recorded before
// (claimTrace, stability: "for a BUDGET the observed worst is the conservative choice") -- so the LARGER of the
// two is kept as the basis, not averaged away. domScope stays in the general population rather than moving to
// the MEASURED tail: it is one ordinary gate slower than the rest, not a fixture cost, and the default (3x this)
// still grants everything under it comfortable room. The default moves 329.7s -> 500.0s with this line.
//
// *** v4815 -- RE-PINNED TO genGateMeasure, THE SAME WAY. *** The v4815 full suite run (1903 gates, complete) recorded
// tools/ship/genGateMeasure-selfcheck.mjs at 174,853 ms, above domScope's 166,680, and gateBudget-selfcheck went red on
// the same line. Timed a second time, alone: 217,392 ms, exit 0. The two disagree as domScope's did, and the LARGER is
// the basis. The default moves 500.0 s -> 652.2 s with this line. (domScope's own reading in that run was below this.)
//
// *** v4871 -- RE-PINNED TO tacticsTrain, THE SAME WAY. *** The full serial re-take (2026-10-15/16, complete, 1976 gates)
// recorded tools/ship/tacticsTrain-selfcheck.mjs at 336,419 ms, above genGateMeasure's 217,392, and gateBudget-selfcheck went
// red on the same line. Timed a second time, alone: 317,028 ms, exit 0. The LARGER is the basis. (The sweep's older alone
// reading is 383,240 ms; it is not a gate-timings entry, which is what the row compares, and is said here rather than
// used.) It stays in the general population: one search over arena battles, not a fixture cluster. The re-take also put
// kernelReach first, at 563 s -- that was a defect, not a cost: each file is now stripped of comments once (v4871,
// tools/ship/kernelReach.mjs) and the gate is 55 s. The default moves 652.2 s -> 1009.3 s with this line. SABOTAGED v4871:
// the pin back at 217,392 -> 1 RED (gateBudget-selfcheck's slowest row); sheddingSpectrum's basis back at 120,946 -> 1 RED
// (budgetProvenance-selfcheck's 3x row). Each restored, md5 verified.
//
// *** UNNUMBERED (the v4874 ship) -- RE-PINNED TO battleshipFight, THE SAME WAY. *** brain/battleshipFight-selfcheck.mjs arrived with the space
// battleship line (sixteen pinned fights, eight pilot sweeps, the gunner settings and 116 sabotages' worth of rows) and was timed ALONE on
// linux-x64-4c-16gb-420793 by tools/ship/boxTimings.mjs: 365,068 ms and 369,178 ms. The first attempt, under the recorder's 200 s cap, was
// killed at 200,068 ms and recorded as a floor; the same gate in a three-way parallel run took 408,100 ms, which is not an alone reading and is
// not used. The LARGER of the two alone readings is the basis, 369,178 ms, above tacticsTrain's 336,419, and gateBudget-selfcheck went red on
// the same line. It stays in the general population: sixteen fights and their sweeps, not a fixture cost. The default moves 1009.3 s -> 1107.5 s
// with this line. SABOTAGED (below the pin, restored): the pin back at 336,419 -> 1 RED (gateBudget-selfcheck's slowest row).
//
// *** v4936 -- RE-PINNED TO trainDogfightLeague, THE SAME WAY, AND KEITH CHOSE IT. *** The durable timing run of this round (selfchecks.mjs --resume-since,
// serial, the 85 gates with no gate-timings entry) recorded tools/ship/trainDogfightLeague-selfcheck.mjs at 662,471 ms, above battleshipFight's 369,178, and
// gateBudget-selfcheck went red on the same line. Timed a second time, alone: 592,495 ms, exit 0. The LARGER is the basis. It stays in the general population:
// one league training search, the shape tacticsTrain's was. The default moves 1107.5 s -> 1987.4 s with this line, which is a raised limit, so it was put to
// Keith in the session rather than taken ("Re-pin, as practice says"). SABOTAGED (below the pin, restored): the pin back at 369,178 -> gateBudget-selfcheck's slowest row red.
//
// *** v4944 -- RE-PINNED TO brain/subShipCoTrain-selfcheck.mjs, THE SAME WAY, AND KEITH CHOSE IT. *** This box's durable timing run (selfchecks.mjs
// --resume-since, serial) recorded the sub co-training gate at 899,511 ms, above trainDogfightLeague's 662,471, and gateBudget-selfcheck went red on
// the same line in v4944's first verdict. Timed a second time, alone: 741,851 ms, exit 0 (ALL PASS). The LARGER is the basis. It stays in the general
// population: the co-training rounds' training search, the shape the league's was. The default moves 1987.4 s -> 2698.5 s with this line, a raised
// limit, so it was put to Keith in the session rather than taken ("Re-pin"). SABOTAGED (below the pin, restored, isolated copy): the pin back at 662,471 -> gateBudget-selfcheck's slowest row red by name.
export const SLOWEST_GENERAL = { gate: "brain/subShipCoTrain-selfcheck.mjs", ms: 899511 };

// *** v4580 -- WHAT AN ENTRY IN gate-timings.json IS, WHICH UNTIL NOW NOTHING SAID. ***
//
// hostScale-selfcheck has asserted since v3936 that "an entry cannot say whether it is a TIME or a TRUNCATION",
// and concluded that the fix "is not to detect truncation -- IT CANNOT BE DETECTED FROM HERE". The second half
// was true of a READER and false of the PRODUCER, and the producer is tools/ship/selfchecks.mjs in this repo. It
// knows exactly which of the three a run was -- it branches on all three -- and then wrote a bare number that
// threw the distinction away. v4579 made the same repair on sweep-timings.json a round earlier.
//
// TWO MEMBERS, BOTH DECIDABLE. There is no TRUNCATED or SKIPPED member here, and their absence is the point: the
// runner records neither, so a member no writer can write would be a label nobody could ever check. COMPLETE is
// what the runner establishes -- exit 0, not a timeout, not a gate that declined to run. UNKNOWN is the reading
// for the 1289 entries that predate this, and it is a statement about the RECORD rather than about the gate: it
// means nobody wrote down what this number is, which is not the same as the number being wrong.
export const TIMING_KIND = Object.freeze({
    // ONE RUN TO COMPLETION BY THE SUITE RUNNER, AND THAT IS ALL IT CLAIMS: a single sample, taken with a cold
    // module cache, in whatever state the box was in when the runner reached that gate. It is NOT a median and
    // not a warm reading. *** v4580 MEASURED WHAT THAT COSTS: one entry in four written by the provenance pass
    // disagreed with a median of three alone runs by more than 20%, and tools/ship/spacesimStart-selfcheck.mjs
    // was 1486 ms against a 124 ms median -- 12x over, and its header had already recorded that this exact
    // number was 10x over when the record last held it. *** A kind that says "completed" and nothing about how
    // many samples is a better record than a bare integer and still not enough, so the two are named apart.
    COMPLETE: "complete",
    // A HAND-TAKEN MEDIAN OF THREE ALONE RUNS -- the procedure this tree's headers have used since v3285 and
    // which `captured` describes for every cohort it names. Not written by any automatic pass: a human runs the
    // gate three times with nothing else on the box and records the middle number. It earns a member because it
    // is what the headers are compared against, and an entry holding it must not be read as a runner sample.
    MEDIAN3: "median of 3 alone",
    UNKNOWN: "unknown -- before v4580",
});

/** The factor selfchecks.mjs's own header already committed to. Kept as a named constant, not a multiplication. */
export const HEADROOM = 3;

/** 3 x 103.1s. NOT typed: computed, so the two halves cannot drift apart. */
export const DEFAULT_BUDGET_MS = SLOWEST_GENERAL.ms * HEADROOM;

/**
 * THE TAIL, EACH ENTRY CARRYING THE MEASUREMENT IT WAS DERIVED FROM.
 *
 * Every `measuredMs` below is a real completion on an idle box with a 300s ceiling, recorded in the v3211
 * session. A NUMBER WITH ITS MEASUREMENT ATTACHED CAN BE CONTRADICTED BY A RE-MEASURE; a bare number cannot,
 * and that is the whole difference between this table and the constant it replaces.
 *
 * THE HEADROOM HERE IS 2x, NOT 3x, AND THE REASON IS THAT THESE ARE NOT GUESSES. The global 3x absorbs the fact
 * that the general population's slowest member is only approximately known and the machine may be busy. For
 * these twelve the completion time is measured directly, so 2x is ample and it keeps a genuine hang bounded --
 * 3x on a 280s gate would stall a suite for fourteen minutes before admitting anything was wrong.
 */
/**
 * *** THE RUNS THEMSELVES, AS DATA, BECAUSE THE HEADER ABOVE PROMISES SOMETHING THE TABLE DOES NOT DELIVER. ***
 *
 * That header says "A NUMBER WITH ITS MEASUREMENT ATTACHED CAN BE CONTRADICTED BY A RE-MEASURE; a bare number
 * cannot." Every entry below MEASURED is a bare number with its measurement attached IN A COMMENT -- attached
 * to the reader, not to anything that can check it. v4471 sabotaged its own four new entries to find out what
 * that costs, and TWO SABOTAGES SURVIVED WITH ZERO REDS:
 *
 *   - paintTransfer's basis set to 1 ms. Nothing noticed. gateBudget-selfcheck's cross-check ("no gate is
 *     budgeted from a basis its own recorded runtime already exceeds") reads gate-timings.json -- and a gate
 *     is IN this table precisely because gate-timings.json has never timed it. THE CROSS-CHECK CAN ONLY
 *     VALIDATE THE ENTRIES THAT DID NOT NEED IT.
 *   - the FASTEST of three runs recorded instead of the slowest. Nothing noticed. The rule ("the SLOWEST is
 *     recorded rather than the mean, because a budget set to the average of a contended measurement re-creates
 *     the timeout it is meant to prevent") is stated in prose four lines above the number it governs, and
 *     prose does not run.
 *
 * So the runs move out of the comment and into the file, and the basis for these gates is DERIVED from them by
 * `slowestRun` below rather than typed beside them. That does not detect the second sabotage -- it makes it
 * unrepresentable, which is the better outcome. The first is now checkable: gateBudget-selfcheck re-derives the
 * maximum ITSELF, from these rows, and compares it against the exported MEASURED. It deliberately does not call
 * slowestRun, because a check that borrows the arithmetic it is checking asserts only that a function equals
 * itself.
 *
 * *** WHAT IS STILL NOT CHECKABLE, AND SAYING SO IS THE POINT: A FABRICATED RUN. *** If somebody types
 * `{ ms: 1, code: 0 }` here, every check below passes. Nothing in a repository can tell a measurement from a
 * number that looks like one; the most this structure buys is that fabricating now requires inventing three
 * consistent readings instead of editing one digit, and that the fabrication sits where it can be re-measured
 * and contradicted. That is exactly the property the header claimed and the table did not have.
 *
 * `observedHere` is false for rows transcribed from an earlier round's note rather than run by the round that
 * wrote them down. It is not a soft "probably true": it marks the rows for which this file is repeating a
 * claim, and the check below names them rather than averaging them in with the rest.
 *
 * *** TWO SABOTAGES OF THIS STRUCTURE STILL DO NOT GO RED, AND BOTH ARE RECORDED RATHER THAN PAPERED OVER. ***
 *
 * 1. MAKING `slowestRun` SKIP NON-COMPLETING RUNS IS A NO-OP HERE. Every row above is exit 0, so a filter on
 *    `code === 0` removes nothing and no check can see the difference. That is not a hole so much as the shape
 *    of the pair: the filtered version can only differ on a row the completion check FORBIDS, and the sabotage
 *    that plants such a row AND filters it out was run -- it goes red on the completion check, which is the
 *    line that matters. What survives is a change with no consequence while the data conforms.
 *
 * 2. DELETING A ROW WHOSE GATE IS STILL IN MEASURED IS A CRASH, NOT A RED. `slowestRun` throws "no recorded
 *    runs for <gate>" at module load and the tree will not import. That is left as a throw on purpose, and the
 *    difference from case 1 is the difference between a broken reference and a false fact: a MISSING row means
 *    the two tables no longer wire together and nothing downstream can be trusted to mean anything, while a
 *    WRONG row is a claim about the world that a check should read out loud and fail on. The first version of
 *    this function threw for both, and that is the bug the split below fixed -- the throw on bad DATA made the
 *    check that reports bad data unreachable.
 */
export const MEASURED_RUNS = Object.freeze({
    // v4953 -- 11,303 ms at v4815, four times that now: the gate looks for a door for every tool that nothing calls, and there are 48 of them. Three runs alone, `date +%s%N` around the process, exit status captured.
    "tools/ship/doorKinds-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4953",
        runs: Object.freeze([{ ms: 45946, code: 0 }, { ms: 47746, code: 0 }, { ms: 48134, code: 0 }]),
    }),
    // v4945 -- the five gates of the MEASURED block's v4945 entry, run here alone, three passes of the five in turn, `date +%s%N` around the process, exit status captured.
    "tools/ship/flyGainOracleSignal-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4945",
        runs: Object.freeze([{ ms: 39527, code: 0 }, { ms: 39670, code: 0 }, { ms: 39749, code: 0 }]),
    }),
    "tools/ship/takePlainScale-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4945",
        runs: Object.freeze([{ ms: 42422, code: 0 }, { ms: 42523, code: 0 }, { ms: 41353, code: 0 }]),
    }),
    "tools/ship/trainPlainMix-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4945",
        runs: Object.freeze([{ ms: 45823, code: 0 }, { ms: 45797, code: 0 }, { ms: 45592, code: 0 }]),
    }),
    "tools/ship/trainPlainScale-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4945",
        runs: Object.freeze([{ ms: 65961, code: 0 }, { ms: 63181, code: 0 }, { ms: 67527, code: 0 }]),
    }),
    "tools/ship/trainPlainSize-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4945",
        runs: Object.freeze([{ ms: 45673, code: 0 }, { ms: 45841, code: 0 }, { ms: 47049, code: 0 }]),
    }),
    // Transcribed from the v4456 note below, NOT run here. Its only corroboration is internal: the basis that
    // note recorded, 20480, is already the maximum of the five readings it lists -- so the transcription and
    // the number it was supposed to produce agree. That is worth something and it is not a measurement.
    // A sixth run arrived for free: this session's full `selfchecks.mjs` sweep recorded 25309ms in
    // gate-timings.json, exit 0 (an entry there is only ever written on a completion). Appended rather than
    // replacing the v4456 five, per this table's own rule that a recorded run is added, not edited away.
    "physics/render/transmission-selfcheck.mjs": Object.freeze({
        observedHere: false, at: "v4456; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 20387, code: 0 }, { ms: 20480, code: 0 }, { ms: 15175, code: 0 },
                             { ms: 15405, code: 0 }, { ms: 13477, code: 0 }, { ms: 25309, code: 0 }]),
    }),
    // v4938 -- claude/tier-2-keys-patch-4lwhzk's way-home gate, measured on this box alone. Three completions, all exit 0: 342 s from the merge's
    // one-at-a-time pass over the new gates (timed in whole seconds), 304400 ms from the over-budget rotation, 295691 ms with `date +%s%3N` around
    // the process. boxTimings' three readings are NOT here: its 200 s cap killed each one, and a kill is not a completion.
    "tools/ship/flyGainWayHome-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4938",
        runs: Object.freeze([{ ms: 342000, code: 0 }, { ms: 304400, code: 0 }, { ms: 295691, code: 0 }]),
    }),
    // Run here at v4471, three each, `date +%s%N` around the process, exit status captured per run.
    "tools/ship/paintFields-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4471",
        runs: Object.freeze([{ ms: 20359, code: 0 }, { ms: 19890, code: 0 }, { ms: 19786, code: 0 }]),
    }),
    "tools/ship/paintTransfer-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4471",
        runs: Object.freeze([{ ms: 29375, code: 0 }, { ms: 28883, code: 0 }, { ms: 29040, code: 0 }]),
    }),
    "tools/ship/carveGpu-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4471",
        runs: Object.freeze([{ ms: 22204, code: 0 }, { ms: 21302, code: 0 }, { ms: 21602, code: 0 }]),
    }),
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 6991ms, exit 0 (only completions
    // are ever written there). Appended, not substituted, per this table's own rule.
    "tools/ship/slugWgsl-selfcheck.mjs": Object.freeze({
        observedHere: false, at: "v4457 (main); +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 5412, code: 0 }, { ms: 5341, code: 0 }, { ms: 5235, code: 0 },
                             { ms: 5252, code: 0 }, { ms: 5284, code: 0 }, { ms: 6991, code: 0 }]),
    }),
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 23368ms, exit 0.
    "tools/ship/eulerGpu-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4471; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 22726, code: 0 }, { ms: 22192, code: 0 }, { ms: 22189, code: 0 },
                             { ms: 23368, code: 0 }]),
    }),
    // Transcribed from the v4460 note at the v4526 merge, NOT run here; the maximum of the five IS the 6507 that
    // note recorded. +1 run from this session's full-suite sweep: gate-timings.json recorded 7831ms, exit 0.
    "tools/ship/slugDevice-selfcheck.mjs": Object.freeze({
        observedHere: false, at: "v4460; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 6507, code: 0 }, { ms: 6249, code: 0 }, { ms: 6063, code: 0 },
                             { ms: 6194, code: 0 }, { ms: 6172, code: 0 }, { ms: 7831, code: 0 }]),
    }),
    // Run here at v4526, three alone, `date +%s%3N` around the process, exit status captured per run.
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 86167ms, exit 0.
    "tools/ship/drivePolicy-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4526; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 68119, code: 0 }, { ms: 66765, code: 0 }, { ms: 66201, code: 0 },
                             { ms: 86167, code: 0 }]),
    }),
    // Run here at v4527, three alone, `date +%s%3N` around the process, exit status captured per run.
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 40282ms, exit 0.
    "tools/ship/raceKnob-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4527; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 35135, code: 0 }, { ms: 34781, code: 0 }, { ms: 34472, code: 0 },
                             { ms: 40282, code: 0 }]),
    }),
    // Run here at v4528, three alone (of six, all exit 0), `date +%s%3N` around the process.
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 7936ms, exit 0.
    "tools/ship/raceReplayBake-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4528; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 6744, code: 0 }, { ms: 6761, code: 0 }, { ms: 6753, code: 0 },
                             { ms: 7936, code: 0 }]),
    }),
    // Run here at v4529, three alone, `date +%s%3N` around the process.
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 34784ms, exit 0.
    "tools/ship/ribbonRoad-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4529; +1 run from the full-suite sweep this session",
        runs: Object.freeze([{ ms: 33750, code: 0 }, { ms: 33771, code: 0 }, { ms: 33774, code: 0 },
                             { ms: 34784, code: 0 }]),
    }),
    // Run here at v4530, three alone, `date +%s%3N` around the process.
    // +1 run from this session's full-suite sweep: gate-timings.json recorded 11565ms, exit 0.
    // v4871 -- +1 run from the full serial re-take (2026-10-16): gate-timings.json recorded 14130ms, exit 0. Appended, not
    // replacing: the gate is the same, and the basis is the slowest completion recorded for it.
    "tools/ship/crashDamage-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4530; +1 run from the full-suite sweep this session; +1 from the v4871 serial re-take",
        runs: Object.freeze([{ ms: 9114, code: 0 }, { ms: 9404, code: 0 }, { ms: 9009, code: 0 },
                             { ms: 11565, code: 0 }, { ms: 14130, code: 0 }]),
    }),
    // Run here at v4778, seven times one after another, `date +%s%3N` around the process (the first with %N),
    // on a box other sessions were also using (load average 2.1 to 3.1). FOUR EXITED 0 AND ARE THE ROWS. The
    // other three exited 1 at 65133, 65069 and 65007 ms on the gate's own real-time rows (the tick counter
    // reached 28-31 in its window; fleet hp did not drop) and are NOT rows, because a failing run is not a
    // completion -- though all seven landed within 126 ms of each other, the cost being the page's fixed waits.
    // *** v4778, SAME ROUND -- THOSE FOUR ROWS (65078, 65051, 65022, 65041) ARE REPLACED, NOT APPENDED TO, BECAUSE
    // THE GATE THEY TIMED IS GONE. *** Its 65 s was its fight window riding a 60 s ceiling every time (the window's
    // target was unreachable inside one battle; the gate's own header has the cause). The window now follows one
    // battle to its end, so the cost fell by twenty times; appending would have kept a 65 s basis for a 3.7 s gate,
    // a budget no run of it can approach. Seven runs alone after the fix, `date +%s%3N` around the process, load
    // average 1.9 to 2.3, ALL SEVEN EXIT 0 and all seven are the rows.
    // v4900 -- RE-TAKEN, 3700 -> 7756, BECAUSE THE SAME GATE ON THE SAME TREE NOW COSTS TWICE WHAT THE v4778 RUNS SAID. The v4900 verdict's budgetProvenance row found this entry LOWER than its observation (the 80-slot rotation filed 7,669 ms, 0.48x
    // of it) -- the half of that row that matters for safety, a budget under the gate's real cost. Checked rather than assumed to be this round's: the gate on the v4899 tree (git worktree at adb90d91d) reads 7,132 and 7,071 ms alone and on the
    // v4900 tree 7,189 and 7,555, so no change of this round moved it; it boots a browser and watches a fight in real time under software rendering, which is the kind of gate that follows the host's CPU, and this box reads it at 2.1x
    // the v4778 figure (3,225-3,700) -- the v4778 runs are kept in earlierRuns. SEVEN RUNS ALONE ON THE v4900 TREE, load average 0.6 to 1.1, ALL EXIT 0, `date +%s%3N` around the process: the rows. The slowest (7,756) is the budget, as the rule says.
    "tools/ship/rigidBody6dofPage-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "v4900 (the same fight-window gate, a slower host)",
        runs: Object.freeze([{ ms: 7085, code: 0 }, { ms: 7111, code: 0 }, { ms: 7213, code: 0 },
                             { ms: 7416, code: 0 }, { ms: 7194, code: 0 }, { ms: 7321, code: 0 },
                             { ms: 7756, code: 0 }]),
        earlierRuns: Object.freeze([{ ms: 3235, code: 0 }, { ms: 3540, code: 0 }, { ms: 3700, code: 0 },
                                    { ms: 3225, code: 0 }, { ms: 3457, code: 0 }, { ms: 3288, code: 0 },
                                    { ms: 3375, code: 0 }]),   // v4778's seven
    }),
    // *** MEASURED TO COMPLETION FOR THE FIRST TIME SINCE v3924, AND IT IS A RAISED LIMIT, APPROVED AS ONE. *** It sat in UNRESOLVED as "exceeded a 150s cap
    // at v3924" and so ran on the default (1,987 s), which it cannot finish inside on this box: the full sweep killed it every time and that kill said nothing.
    // ONE RUN ALONE (2026-11-28, `sweepRotation --gate`, which times the process and writes the reading to sweep-timings.json at 18:06:46Z): 3,548,698 ms,
    // EXIT 0, all checks passing. One run is the least this table accepts and it is said so: a second reading can only raise the basis (slowestRun takes the
    // largest), and it should be appended, not typed over. The budget is twice it (TAIL_HEADROOM), 7,097 s; the user approved giving this gate a measured
    // limit above the default in so many words. Its cost is the registry-wide census its UNRESOLVED line described -- it grows with the device count.
    // SABOTAGED through the byte-safe runner against gateBudget-selfcheck and budgetEvidence-selfcheck: the run recorded as a kill (code 124) 1 red; the basis typed
    // as 1000 instead of derived 2 red; the gate left in UNRESOLVED as well 2 red. Restored, sha256 identical.
    "tools/roundhouse/responseCensus-selfcheck.mjs": Object.freeze({
        observedHere: true, at: "2026-11-28, one run alone",
        runs: Object.freeze([{ ms: 3548698, code: 0 }]),
    }),
});

/**
 * The basis a gate gets from its recorded runs: the SLOWEST of them, per this table's rule.
 *
 * *** IT DOES NOT REFUSE A NON-COMPLETING RUN, AND THE FIRST VERSION OF IT DID. *** That version threw, and
 * the sabotage that planted a `code: 124` row came back as a CRASH: the throw fires at module load, every gate
 * in the tree imports this file, and so NOTHING RAN -- including gateBudget-selfcheck's own check that every
 * recorded run is a completion. THE CHECK WAS UNREACHABLE IN EXACTLY THE CONDITION IT TESTS. A validator that
 * lives inside the thing it validates gets to decide whether its own verdict is ever heard.
 *
 * So the two jobs are separated. DERIVING is conservative and total: the maximum over ALL recorded runs,
 * whatever their exit code, because a run that was killed at 20 s still proves the gate wanted at least 20 s,
 * and taking it can only RAISE a budget. REFUSING is gateBudget-selfcheck's job, where a bad row is one red
 * line naming the gate instead of a tree that will not load.
 *
 * *** WHAT THIS COSTS, STATED SO IT IS NOT DISCOVERED LATER: *** while such a row sits here the budget is
 * derived partly from a duration that is a kill rather than a completion. That is the safe direction and it is
 * still wrong, which is why the check that names it is a FAIL and not a note.
 */
export function slowestRun(gate) {
    const row = MEASURED_RUNS[gate];
    if (!row) throw new Error("gateBudget.slowestRun: no recorded runs for " + gate);
    return row.runs.reduce((m, r) => (r.ms > m ? r.ms : m), 0);
}

export const MEASURED = {
    // v4945 -- FIVE GATES THE MERGE VERDICT KILLED ALONE AT THE QUICK SWEEP'S 20 s CAP, EACH THEN RUN ALONE TO THE END, THREE TIMES (exit 0 every time, one at a
    // time, nothing else running; the basis is slowestRun of the three, which are in MEASURED_RUNS): flyGainOracleSignal 39749 ms, takePlainScale 42523,
    // trainPlainMix 45823, trainPlainScale 67527, trainPlainSize 47049. The sweep's own record held
    // them over budget (a kill says nothing about the runtime, by the rule in budgetEvidence-selfcheck), so budgetEvidence found five seen-and-unevidenced; the
    // readings below are completions, which is evidence, and not an admission. Four are this branch's plain-net gates; flyGainOracleSignal is a merged branch's.
    "tools/ship/flyGainOracleSignal-selfcheck.mjs":   slowestRun("tools/ship/flyGainOracleSignal-selfcheck.mjs"),   // exit 0 x3, v4945
    "tools/ship/takePlainScale-selfcheck.mjs":        slowestRun("tools/ship/takePlainScale-selfcheck.mjs"),   // exit 0 x3, v4945
    "tools/ship/trainPlainMix-selfcheck.mjs":         slowestRun("tools/ship/trainPlainMix-selfcheck.mjs"),   // exit 0 x3, v4945
    "tools/ship/trainPlainScale-selfcheck.mjs":       slowestRun("tools/ship/trainPlainScale-selfcheck.mjs"),   // exit 0 x3, v4945
    "tools/ship/trainPlainSize-selfcheck.mjs":        slowestRun("tools/ship/trainPlainSize-selfcheck.mjs"),   // exit 0 x3, v4945
    // *** THIS ROUND -- THE CROSS-CHECK AGAINST gate-timings.json WENT RED ON THIRTY ENTRIES AT ONCE, BECAUSE A
    // FULL SUITE RUN (1643 gates) HAD JUST OBSERVED EVERY ONE OF THEM RUNNING LONGER THAN ITS RECORDED BASIS. ***
    // gateBudget-selfcheck's own rule: "THE FIX IS TO RAISE THE BASIS, never to widen TAIL_HEADROOM". Each of the
    // thirty below is raised to the exact ms gate-timings.json now records for it -- read out of that file, not
    // guessed or rounded -- and marked with a trailing "-> raised to observed Nms" comment naming the old basis it
    // replaces. None of the thirty gates changed behavior: this is the registry- and fixture-driven growth this
    // table has documented at every previous re-pin (knobLiveness, ddaPrecisionReport, hydrostatic above), simply
    // arriving on thirty gates in one full run instead of one gate at a time. Nine of the thirty (transmission,
    // slugWgsl, slugDevice, drivePolicy, raceKnob, raceReplayBake, ribbonRoad, crashDamage, eulerGpu) derive their
    // basis from MEASURED_RUNS via slowestRun(); for those the new observation was appended as a run row instead
    // (see MEASURED_RUNS below), which raises slowestRun()'s result the same way.
    // *** v4456 -- MEASURED BECAUSE IT HAD NO EVIDENCE AT ALL, WHICH IS THE STATE THIS TABLE EXISTS TO END. ***
    // physics/render/transmission-selfcheck.mjs was widened on the other branch (the chi+ and beta-G2 round)
    // from a gate that finished inside the quick sweep's 3000 ms cap to one that does not. The sweep kills it
    // at the cap with a 124, a 124 says nothing, and so it fell into "never run" -- the fourth state this
    // gate's own header calls the one that hides things. It is not slow by accident: it now integrates the
    // transmitted lobe over four G forms at several roughnesses, which is the measurement that round is FOR.
    //
    // FIVE RUNS, ALL EXIT 0: 20387, 20480, 15175, 15405, 13477 ms. The spread is load, not variance in the
    // gate -- the two twenty-second readings were taken while a ship verify was running on the same box. The
    // SLOWEST is recorded rather than the mean, because this is a budget and a budget set to the average of a
    // contended measurement re-creates the timeout it is meant to prevent.
    "physics/render/transmission-selfcheck.mjs": slowestRun("physics/render/transmission-selfcheck.mjs"),
    // *** v4471 -- FOUR GATES THAT WERE KILLED FOR MISSING THE SWEEP CAP, THREE OF THEM BY UNDER THREE
    // SECONDS. *** budgetEvidence-selfcheck named them as the four gates in the tree with no evidence of any
    // kind, and the reason is mechanical: sweep-timings.json records each of them at ~20,0xx ms with code 124,
    // which is the quick sweep killing them AT its 20 s cap. A 124 says nothing -- that is this file's own rule
    // -- so a gate that misses the cap by a fraction of a second and a gate that hangs forever leave the
    // IDENTICAL record, and both read as "never run".
    //
    // *** THE GATE PERMITS AN ADMISSION HERE AND AN ADMISSION WOULD HAVE BEEN FALSE. *** The wall's own wording
    // is "carries evidence about its own runtime, OR ADMITS THAT IT DOES NOT FINISH", and UNRESOLVED would have
    // satisfied it for all four without anybody running them. They were run first. TWELVE RUNS, THREE PER GATE,
    // EVERY ONE EXIT 0 -- none of the four has ever failed to finish, so the sentence UNRESOLVED wanted would
    // have been a false statement about four working gates, recorded permanently, to turn a check green.
    //
    //     paintFields     20359  19890  19786
    //     paintTransfer   29375  28883  29040
    //     carveGpu        22204  21302  21602
    //     eulerGpu        22726  22192  22189
    //
    // The SLOWEST of each is recorded, not the mean, for the reason the transmission entry above states: a
    // budget set to the average of a contended measurement re-creates the timeout it is meant to prevent. The
    // spread is tight (under 4% on three of the four), so these are not contention artefacts -- this is what
    // the gates cost.
    //
    // WHAT THIS DOES NOT DO: raise the sweep's 20 s cap. Three of these four would come inside a 25 s cap and
    // the fourth would not, so moving the cap trades one arbitrary line for another and buys evidence for
    // three gates by luck rather than by measurement. The cap's job is to keep a ship-time sweep bounded; the
    // job of knowing what a slow gate costs is THIS TABLE'S, and it is done here by running them.
    "tools/ship/paintFields-selfcheck.mjs":          slowestRun("tools/ship/paintFields-selfcheck.mjs"),   // exit 0 x3, MEASURED v4471
    "tools/ship/paintTransfer-selfcheck.mjs":        slowestRun("tools/ship/paintTransfer-selfcheck.mjs"),   // exit 0 x3, MEASURED v4471
    "tools/ship/carveGpu-selfcheck.mjs":             slowestRun("tools/ship/carveGpu-selfcheck.mjs"),   // exit 0 x3, MEASURED v4471
    "tools/ship/eulerGpu-selfcheck.mjs":             slowestRun("tools/ship/eulerGpu-selfcheck.mjs"),   // exit 0 x3, MEASURED v4471
    // *** v4457 (main) -- MEASURED AT BIRTH, so it never enters the "never run" state the entry above was
    // rescued from. *** tools/ship/slugWgsl-selfcheck.mjs runs the WGSL Slug core on the headless Dawn device
    // over ~130,000 samples across eight dispatches, plus five compiles and two dilation probes; that is over
    // the quick sweep's 3000 ms cap by construction, not by accident.
    //
    // *** v4476 MERGE -- CONVERTED TO THE DERIVED FORM, BECAUSE MAIN'S NOTE HAPPENS TO CARRY ALL FIVE RUNS. ***
    // It arrived as a bare 5412 with "FIVE RUNS, ALL EXIT 0: 5412, 5341, 5235, 5252, 5284 ms" beside it -- the
    // measurement attached to the reader rather than to anything that checks, which is the exact gap
    // MEASURED_RUNS was built for. The rows are in MEASURED_RUNS now and the basis is derived from them.
    // observedHere is FALSE: these five readings are main's, transcribed, not re-run here. Their only
    // corroboration is internal, and it holds -- the maximum of the five IS the 5412 that note recorded.
    "tools/ship/slugWgsl-selfcheck.mjs": slowestRun("tools/ship/slugWgsl-selfcheck.mjs"),
    // *** v4460 -- MEASURED AT BIRTH. *** tools/ship/slugDevice-selfcheck.mjs launches one browser and draws through both
    // backends: the coverage frame, four texcoord-capture frames, and the shipped raw-WebGL2 batch, then runs the
    // rasteriser-model key over 23,040 pixels twice. FIVE RUNS, ALL EXIT 0 (the rows are in MEASURED_RUNS; converted to the
    // derived form at the v4526 merge, observedHere false because they are the v4460 round's readings transcribed).
    "tools/ship/slugDevice-selfcheck.mjs": slowestRun("tools/ship/slugDevice-selfcheck.mjs"),
    // *** v4526 -- MEASURED AT BIRTH. *** tools/ship/drivePolicy-selfcheck.mjs trains the driving policy: a (1+1)-ES of forty
    // candidates from the hand rule and sixty from zero, every candidate a 30 s box3d episode on two seeds, then the auto-trainer's
    // two attempts, the races and one browser on both backends. Over the quick sweep's 20 s kill by construction (the sweep recorded
    // it at 20,021 ms with a 124, which says nothing). THREE RUNS ALONE, ALL EXIT 0, the rows in MEASURED_RUNS.
    "tools/ship/drivePolicy-selfcheck.mjs": slowestRun("tools/ship/drivePolicy-selfcheck.mjs"),
    // *** v4527 -- MEASURED AT BIRTH. *** tools/ship/raceKnob-selfcheck.mjs adjudicates eight drivers at 2 x 90 s of box3d each, walks
    // the registry, records and replays a 5400-tick race, drives the bridge's route, and opens one browser for the lab scene and the
    // replay. Over the quick sweep's 20 s kill by construction. THREE RUNS ALONE, ALL EXIT 0, the rows in MEASURED_RUNS.
    "tools/ship/raceKnob-selfcheck.mjs": slowestRun("tools/ship/raceKnob-selfcheck.mjs"),
    // *** v4528 -- MEASURED AT BIRTH. *** tools/ship/raceReplayBake-selfcheck.mjs bakes and keyframes a 30 s record, opens one browser
    // for both backends' keyframes and the WebM, and a second for the page. Over the quick sweep's 3 s budget (~6.8 s), inside its 20 s
    // kill -- the first draft took ~26 s because the page's iframe crawled in the recorder's page, which the gate's header records.
    // THREE RUNS ALONE, ALL EXIT 0, the rows in MEASURED_RUNS.
    "tools/ship/raceReplayBake-selfcheck.mjs": slowestRun("tools/ship/raceReplayBake-selfcheck.mjs"),
    // *** v4529 -- MEASURED AT BIRTH. *** tools/ship/ribbonRoad-selfcheck.mjs drives the car for 3 x 120 s of box3d on the draped
    // track and once on the flat one, then opens two browsers (both backends, then the page). Over the quick sweep's 20 s kill by
    // construction. THREE RUNS ALONE, ALL EXIT 0, the rows in MEASURED_RUNS.
    "tools/ship/ribbonRoad-selfcheck.mjs": slowestRun("tools/ship/ribbonRoad-selfcheck.mjs"),
    // *** v4530 -- MEASURED AT BIRTH. *** tools/ship/crashDamage-selfcheck.mjs builds seed 1's city five times over, rams it at three
    // speeds on box3d, and opens two browsers (both backends with five read-backs each, then the page). Over the quick sweep's 3 s
    // budget by three times. THREE RUNS ALONE, ALL EXIT 0, the rows in MEASURED_RUNS.
    "tools/ship/crashDamage-selfcheck.mjs": slowestRun("tools/ship/crashDamage-selfcheck.mjs"),
    // *** v4778 -- MEASURED AFTER ARRIVAL, NOT AT BIRTH. *** tools/ship/rigidBody6dofPage-selfcheck.mjs came in with the rtx merge
    // with no evidence of its cost: it boots es-box3d-6dof.html in one browser and watches a fight in real time, so the quick
    // sweep's 20 s kill takes it every time (a 124, which says nothing). FOUR RUNS ALONE THAT EXITED 0, the rows in MEASURED_RUNS.
    // v4778 -- 65078 -> 3700 in the same round: the gate's fight window was fixed to follow one battle instead of riding a 60 s
    // ceiling, and SEVEN RUNS ALONE, ALL EXIT 0, replaced the four (MEASURED_RUNS' comment says why replaced, not appended). Still
    // over the quick sweep's 3 s budget, so the entry stays.
    "tools/ship/rigidBody6dofPage-selfcheck.mjs": slowestRun("tools/ship/rigidBody6dofPage-selfcheck.mjs"),
    // responseCensus MOVES OUT OF UNRESOLVED, as that table's header instructs: measured to completion (one run alone, 3,548,698 ms, exit 0; the row is in
    // MEASURED_RUNS, which says why one run and why this is an approved raised limit). Its UNRESOLVED line is deleted, not edited.
    "tools/roundhouse/responseCensus-selfcheck.mjs": slowestRun("tools/roundhouse/responseCensus-selfcheck.mjs"),
    // *** v4173 -- MEASURED TO COMPLETION FOR THE FIRST TIME, WHICH UNRESOLVED'S OWN HEADER INSTRUCTS. ***
    // 1140363 ms, EXIT 0, all checks passing -- 87 devices, 306 modes, every one built. It had been listed
    // as "exceeded a 150s cap at v3924" ever since, on the 309 s DEFAULT.
    //
    // *** AND IT HAD TO BE MEASURED BECAUSE v4166 WAS ABOUT TO MAKE IT WORSE -- MY OWN DOING. *** Correcting
    // the runaway host scale from 8 to the honest 2.05 cut this gate's granted budget from 309*4.31 = 1334 s
    // to 309*2.05 = 634 s. Keith's last run did 1270 s of device work inside that 1334 s and still timed out
    // by a whisker; at 634 s it would have managed HALF. The inflated scale had been quietly rescuing a gate
    // whose real cost is four times the default, and correcting the scale did not break that -- IT REVEALED
    // IT. Both are true and the effect on the next run is the same, so it is fixed here rather than argued.
    "tools/roundhouse/corroborationCensus-selfcheck.mjs": 1140363,
    // *** v4171 -- MOVED OUT OF UNRESOLVED, WHICH IS WHAT THAT TABLE'S OWN HEADER INSTRUCTS. *** Both were
    // listed as "exceeded a 150s cap at v3924" and both have since been MEASURED TO COMPLETION in
    // gate-timings.json -- 255.9s and 288.0s, far above a skip's ~0.05s, and selfchecks excludes skipped runs
    // from the record. Left on the 309s default they had 1.21x and 1.07x of headroom, THE TWO THINNEST
    // MARGINS IN THE TREE, and shaderRefs duly timed out on Keith's rig this session. A DEFAULT IS NOT A
    // MEASUREMENT: it is what a gate gets while nobody knows, and these are no longer unknown.
    // *** v4304 -- #34, MEASURED TO COMPLETION TWICE. *** knobLiveness sat in the general population on the
    // 309 s default and was the slowest gate anybody had SEEN there: gate-timings.json records 291,628 ms from
    // Keith's rig (129 devices at 20 s), and gateBudget-selfcheck went red on exactly that line. Stopwatch-timed
    // to completion here at v4304: 179,345 ms, EXIT 0, all checks passing, in this sandbox's idle box. The
    // basis is the RIG'S figure, the larger of the two, because the rig is where the budget is spent; the
    // sandbox number is recorded so the ratio between the boxes (1.63x) is known rather than guessed.
    // *** AND THEN #38 MADE THE REAL-PLANT ASSERTION UNCONDITIONAL, WHICH CHANGES WHAT THE GATE IS. *** The
    // figures above are for the gate WITHOUT its section-3i live probeKnob pair (it was behind KNOB_REAL_PLANT=1).
    // Stopwatch-timed here with the pair on: 423,693 ms, EXIT 0 -- 244 s of stability builds on top. That is
    // the only measurement of the gate as it now ships, so it is the basis. The rig has no figure for this
    // shape yet; at the 1.63x ratio it would run ~690 s, inside the 847 s this basis buys, and the
    // gate-timings.json cross-check below will raise the basis again the day the rig records more.
    // IT DID: gate-timings.json now records 449,704ms, above the 423,693ms basis above. Raised to that
    // observation, per this table's own rule that the basis only ever grows from a re-measure.
    "tools/roundhouse/knobLiveness-selfcheck.mjs":   750318,  // -> raised to observed 750318ms (basis was 449704)

    // v4426 -- *** THE LAST THREE GATES IN THE TREE WITH NO EVIDENCE ABOUT THEIR OWN RUNTIME. ***
    // tools/ship/budgetEvidence-selfcheck.mjs has been red since v4279 asking for exactly this, and its
    // register line said SIXTY-SEVEN gates had none. The true figure, run today, is THREE -- the line had
    // drifted 22x and nothing forced it to move, which is this round's other half. All three were timed with
    // `date +%s%N` around a real run, to completion, and ALL THREE EXIT 0: none of them was slow because it
    // was broken, they were slow and therefore never swept, and never swept is why they had no evidence.
    "tools/roundhouse/modeDistinct-selfcheck.mjs":   514328,   // exit 0, MEASURED v4426; -> raised to observed 514328ms (basis was 379689)
    "tools/ship/divineEye-selfcheck.mjs":             75345,   // exit 0, MEASURED v4426; -> raised to observed 75345ms (basis was 68395)
    "tools/ship/traderPolicy-selfcheck.mjs":         41539,   // exit 0, MEASURED v4426; -> raised to observed 41539ms (basis was 38648)
    // *** v4304 -- #15's REMAINDER. *** budgetEvidence-selfcheck named thirteen gates with no runtime evidence:
    // eleven the ship-time quick sweep kills at its 20 s cap every run (a 124 is not evidence) and the two new
    // this round. All thirteen were stopwatch-timed serially to EXIT 0 in this sandbox. Twelve are under
    // SLOWEST_GENERAL and went into gate-timings.json as the general population; redCensus is not -- it is the
    // census, it RUNS gates -- so it is measured here. Basis 140,941 ms, the run overlapping the last two minutes
    // of the knobLiveness stopwatch; the rig at 1.63x would be ~230 s, inside the 282 s this basis buys.
    "tools/ship/redCensus-selfcheck.mjs":            140941,
    "tools/ship/orphanTriage-selfcheck.mjs":         10832,  // -> lowered to observed 10719ms at v4815 (basis was 431386); the full selfchecks.mjs run and the alone sweep readings agree; v4871 raised to the serial re-take's 10832ms
    "tools/ship/shaderRefs-selfcheck.mjs":           55601,  // -> lowered to observed 55601ms at v4815 (basis was 288017); the full selfchecks.mjs run and the alone sweep readings agree
    "tools/ship/windTunnel-selfcheck.mjs":            63300,
    "simulation/lbm/inflow-selfcheck.mjs":           111804,
    "tools/ship/sheddingSpectrum-selfcheck.mjs":     43074,   // v4871 -- lowered from 120946, above every completion on record, to the slowest one (the 2026-10-06 full run's); the serial re-take read 36280 and the sweep 36066, so the old basis stood 3.3x over (budgetProvenance's bound is 3.2x) -- the way v4815 lowered orphanTriage
    "tools/roundhouse/thermalScaling-selfcheck.mjs": 65216,  // -> lowered to observed 65216ms at v4815 (basis was 232051); the full selfchecks.mjs run and the alone sweep readings agree
    "tools/roundhouse/labExport-selfcheck.mjs":      241111,
    "tools/roundhouse/pipeFlowKey-selfcheck.mjs":    57322,  // -> lowered to observed 57322ms at v4815 (basis was 250473); the full selfchecks.mjs run and the alone sweep readings agree
    // *** v3941 -- MEASURED TO COMPLETION AT LAST, AND THE MEASUREMENT IS WHY IT COULD NEVER PASS. ***
    // valueMatch sat in UNRESOLVED on the 139.9s general default since v3924 ("exceeded a 150s cap; never
    // timed before that"). Stopwatch-timed on this box across three runs: 471s, 468s and 477s -- THREE AND A
    // HALF TIMES THE BUDGET IT WAS BEING KILLED AT. So on the rig it was never a slow gate, it was a gate
    // nobody had seen the end of, and A TIMEOUT IS NOT A FAILURE: the real failure it was carrying (34 open
    // matches on a shared small integer, the equal-one cluster outgrowing its own pairwise bookkeeping) was
    // invisible for as long as it was over budget. Same shape as labResults at v3853, and the fourth time
    // this table has found a hidden failure behind a missing entry rather than behind a bug.
    //
    // IT WILL OUTRUN THIS NUMBER, and that is recorded rather than papered over. valueMatch scans every
    // numeric observable of every scannable device and compares them PAIRWISE, so its cost grows with the
    // SQUARE of the lab -- the same growth corroborationCensus and labResults' entries already warn about,
    // and steeper. This is a real completion on a real box, not a ceiling.
    "tools/roundhouse/valueMatch-selfcheck.mjs":     833705,
    // *** v3973 -- THE FIFTH TIME THIS TABLE HAS HIDDEN A FAILURE BEHIND A MISSING ENTRY, AND THE SAME SHAPE
    // AS valueMatch DIRECTLY ABOVE. *** sensitivity sat in UNRESOLVED on the 139.9s general default since v3924
    // ("exceeded a 150s cap; never timed before that"). Stopwatch-timed on this box across three runs at v3973:
    // 176873ms, 170384ms and 156443ms -- median 170384ms, every run GREEN. So it was never a gate that could not
    // finish; it was a gate nobody had seen the end of, and for as long as it was over budget the REAL failure
    // it was carrying was invisible: its last check was failing 11 dead knobs against a cap of 8, and TEN OF
    // THOSE ELEVEN TURNED OUT TO BE ALIVE (tolerances and caps that a 1.1x nudge cannot move by construction).
    // A TIMEOUT IS NOT A FAILURE, which is exactly why an untimed slow gate can sit red for fifty rounds.
    //
    // THE SPREAD IS WIDE AND IS RECORDED AS SUCH: 156s to 177s, 13% across three runs on a quiet box, because
    // the cost is 30 devices x every mode x every knob and a few of those devices are themselves iterative. The
    // MEDIAN is what is written down; the 2x tail headroom this table applies covers the rest.
    "tools/roundhouse/sensitivity-selfcheck.mjs":    272883,  // -> raised to observed 272883ms (basis was 225004)
    "tools/ship/labDevices-selfcheck.mjs":           253635,
    "tools/roundhouse/rayleighOnset-selfcheck.mjs":  85898,  // -> lowered to observed 85898ms at v4815 (basis was 279845); the full selfchecks.mjs run and the alone sweep readings agree
    // *** v3913 -- THE EIGHTEEN THAT HAD CREPT PAST THE GENERAL LINE, PLUS TWO MEASURED THIS ROUND. ***
    // Not one number here is invented: the seventeen below came straight out of gate-timings.json, which is the
    // record of what they ACTUALLY took in a full suite, and the three after them were stopwatch-timed on an
    // otherwise idle box this round. gateBudget-selfcheck had been red for exactly this -- "no gate in the
    // general population has crept past a third of the default" -- and the red was right for four hundred
    // versions while nobody moved the gates it was pointing at.
    "tools/roundhouse/observableUnits-selfcheck.mjs":     215814,
    "physics/thermal/stefan-selfcheck.mjs":               172981,  // -> raised to observed 172981ms (basis was 141746)
    "physics/sph/poolFixture-selfcheck.mjs":              140175,  // -> raised to observed 140175ms (basis was 119027)
    "tools/roundhouse/detectionMap-selfcheck.mjs":        127385,  // -> raised to observed 127385ms (basis was 99710)
    "tools/roundhouse/compose-selfcheck.mjs":             131293,   // v4623-merge: raised to main's OBSERVED 131293 ms (was 131293 here; main raised the DUPLICATE key v4581 deleted)  // -> raised to observed 131293ms (basis was 109896)
    "simulation/lbm/settleCurve-selfcheck.mjs":           128116,  // -> raised to observed 128116ms (basis was 89237)
    // v4075 -- RE-MEASURED after a timeout on Keith's rig: 91924ms here against the 76003ms recorded in the
    // v3211 session. The table's own rule is that "a number with its measurement attached CAN BE
    // CONTRADICTED BY A RE-MEASURE", and this is that contradiction -- the entry understated the gate by
    // 21%, so every budget derived from it was 21% short before any host factor was applied.
    // NOT raised beyond the measurement: assumptionMap was re-measured in the same round and came in
    // BELOW its entry (230.5s against 284s), and was left alone for exactly that reason. A table that is
    // only ever revised upward is a table that drifts toward never failing.
    "tools/roundhouse/hydrostatic-selfcheck.mjs":         156109,  // -> raised to observed 156109ms (basis was 132215)
    // RE-MEASURED after doorKinds read as UNRESOLVED on this box's default ceiling: stopwatch-timed to
    // completion at 212608ms (contended four-wide alongside labResults/plantedCoverage/libmSensitivity/
    // responseCensus on a 4-core box), exit 0, all checks pass. The 100047ms entry it replaces already exceeded
    // its own x2 budget on this run, so it was stale rather than wrong in kind -- the contended reading is kept
    // per this table's own convention (claimTrace, stability above: "for a BUDGET the observed worst is the
    // conservative choice").
    "tools/ship/doorKinds-selfcheck.mjs":           slowestRun("tools/ship/doorKinds-selfcheck.mjs"),   // exit 0 x3, v4953; lowered to 11303 at v4815 (basis was 212608), and the gate has outgrown that
    "physics/astroparticle/jeans-selfcheck.mjs":           98899,
    "tools/render-qa/terminatorOracle-selfcheck.mjs":      91559,
    "tools/roundhouse/zeroRangeSweep-selfcheck.mjs":       70538,
    "tools/roundhouse/stabilityBind-selfcheck.mjs":        86618,
    // gate-timings.json now records 144,408ms, above the 108,706ms basis this carried. Raised to that
    // observation, per this table's own rule that the basis only ever grows from a re-measure.
    "tools/ship/ddaPrecisionReport-selfcheck.mjs":         29307,  // -> lowered to observed 29307ms at v4815 (basis was 144408); the full selfchecks.mjs run and the alone sweep readings agree
    "physics/sph/tiltPower-selfcheck.mjs":                 83248,  // -> raised to observed 83248ms (basis was 65440)
    "physics/sph/wideTilt-selfcheck.mjs":                  79442,  // -> raised to observed 79442ms (basis was 64162)
    "physics/mesh/weightScaling-selfcheck.mjs":            85072,
    "tools/ship/loopSearch-selfcheck.mjs":                 98059,
    // MEASURED AT v3913, stopwatch-timed, each run alone:
    // assumptionMap PASSES at 284s. It was the SLOWEST_GENERAL pin at 47729ms and had grown 6x underneath it.
    "tools/roundhouse/assumptionMap-selfcheck.mjs":  423753,   // v4623-merge: raised to main's OBSERVED 423753 ms (was 423753 here; main raised the DUPLICATE key v4581 deleted)  // -> raised to observed 423753ms (basis was 333639)
    // *** census FAILS at 717s, AND THAT IS THE FINDING. *** It was reported as TIMEOUT, and a timeout is not a
    // failure -- but it is not a pass either, and here it was hiding a REAL RED for as long as the budget killed
    // it. A gate that cannot finish cannot tell you it is broken. The failure is not fixed here; it is now
    // VISIBLE, which is the prerequisite.
    "tools/roundhouse/census-selfcheck.mjs":         1066533,   // v4623-merge: raised to main's OBSERVED 1066533 ms (was 1066533 here; main raised the DUPLICATE key v4581 deleted)  // -> raised to observed 1066533ms (basis was 761728)
    // v3917 -- measured at 534s on the run that first made it pass: 66 declared mode plants, two builds each.
    "tools/roundhouse/plantDirection-selfcheck.mjs": 839022,
    // v3924 -- twoFBind was NEVER TIMED AND NEVER BUDGETED, so it silently took the 139.9s general default while
    // taking 249s. It passes when nothing is watching a clock and is killed by the ritual and the rig alike. It
    // is absent from gate-timings.json for the reason that matters: A GATE THAT COULD NOT FINISH LEAVES NO ENTRY,
    // so the record cannot contain the gates it most needs to describe.
    "tools/roundhouse/twoFBind-selfcheck.mjs":       506311,
    // v3924 -- measured to completion at 195s, and it PASSES. Another gate that was never timed, never budgeted,
    // and silently killed at 139.9s by every runner.
    "physics/sph/packingTransfer-selfcheck.mjs":     311774,  // -> raised to observed 311774ms (basis was 252000)
    // *** v3924 -- AND THIS ONE IS WHY SLOWEST_GENERAL IS STILL 46.6s. *** Timing the never-timed 55 put
    // materialKnobs at 131.9s into the GENERAL population, and gateBudget-selfcheck immediately said so: the
    // recorded slowest general gate was no longer the slowest anybody had seen. The lever that check invites is
    // to re-pin SLOWEST_GENERAL, which would take the default from 139.9s to 396s FOR EVERY GATE IN THE TREE --
    // six minutes granted to gates that finish in forty milliseconds, and every future regression hidden under
    // it. OF THE 24 NEWLY-TIMED GATES ONLY THIS ONE IS OVER 46.6s; THE NEXT IS 23s. It is the slow tail, not the
    // population, and the tail is what MEASURED is for. Measured to completion, and it PASSES.
    "physics/sph/materialKnobs-selfcheck.mjs":       207319,   // main: raised to an OBSERVED 207319 ms (basis was 179037)
    // *** v4581 -- configContract IS GONE FROM THIS TABLE, AND ITS OWN ENTRY SAID SO FROM THE DAY IT ARRIVED. ***
    //
    // What stood here, verbatim: "configContract PASSES at 78s here, against 74400 in the timings -- two
    // independent runs agreeing within a few seconds. IT NEVER NEEDED A BIGGER BUDGET AT ALL: 78s fits inside the
    // 143s default with room, so its TIMEOUT on the rig was not this gate being slow. Recorded anyway because it
    // was over the general line, and the larger of the two readings is used -- a budget derived from the faster of
    // two measurements is a budget that fails on the slower one."
    //
    // Three things were true of that entry and only the last one is new.
    //   (1) IT SAID IT WAS UNNECESSARY IN ITS OWN FIRST SENTENCE and was written anyway.
    //   (2) It was the only one of the four DUPLICATED keys whose two values differed, 78000 here and 72509 in the
    //       later cohort. The later one won silently, so THE SMALLER READING WAS IN FORCE -- the exact inversion
    //       of the rule this note states. Nothing could see it: nothing parses this table.
    //   (3) *** MEASURED AT v4581: 2997 / 2856 / 3473 ms, three runs alone on this box, every one exit 0 with all
    //       checks passing and no skip. *** Both recorded readings are roughly TWENTY-FOUR TIMES the gate's cost.
    //       gate-timings.json has said 4946 ms and sweep-timings.json 5769 ms for some time; hostScale-selfcheck
    //       has REPORTED it as the worst under-record in the table ("0.068 of its measured runtime") and reporting
    //       is where it stopped.
    //
    // AND THE TABLE'S CONSERVATIVE RULE POINTED THE WRONG WAY HERE. "Take the larger of two readings" is right
    // when both are current and protects against a fast sample; against two stale readings it entrenches the
    // staler one, so the accident of the duplicate was LESS wrong than the stated rule. That is not an argument
    // for the accident -- it is why a rule needs a re-measure and not only a direction.
    //
    // Removed rather than corrected to 3473, and the direction is why: this table is the SLOW TAIL ("It is the
    // slow tail, not the population, and the tail is what MEASURED is for"), and a 3 s gate is the population. On
    // the default it gets 329,697 ms instead of 145,018 -- REMOVAL RAISES THE BUDGET, which is the safe direction.
    // Correcting it in place to 3473 x 2 would have handed a gate observed at 5,769 ms under load a 6,946 ms
    // budget, which is how a timeout gets manufactured out of a gate that is fine.
    //
    // The measurement is not thrown away with the entry: it is in gate-timings.json at 2997 ms carrying the
    // `median of 3 alone` kind v4580 added, which is the record that exists to hold exactly this.
    // *** MEASURED AT v3904 BECAUSE A NEW CHECK TIMED OUT AND THE GATE TURNED OUT TO HAVE BEEN DYING ALL ALONG.
    // 1058s stopwatch-timed on an otherwise idle box, and IT PASSES -- all checks. A contended run earlier the
    // same hour gave 1085s; the SMALLER, cleaner number is recorded here and the larger one is written down
    // rather than averaged in. This gate was never in this table, so it ran against the 143s default, so it was
    // being KILLED IN EVERY FULL SUITE at a seventh of the time it needs. *** A TIMEOUT IS NOT A FAILURE AND IT
    // IS NOT A PASS EITHER -- IT IS THE GATE NEVER HAVING RUN, and gate-timings.json proves this one never has:
    // 1049 timed entries in the shipped record and levelClaim-selfcheck is in NONE of them. Not slow in the
    // record -- ABSENT FROM IT, which is what being killed looks like from the outside and is why no amount of
    // reading the timings would ever have surfaced it. I found it by adding a check and blaming the check, then
    // did the honest thing and ran the PRISTINE file: 1085s, before any edit of mine. The reportLines check
    // added at v3904 costs nothing measurable against an 18-minute fixture -- which is exactly why its live arm
    // is not driven, and why the two numbers here differ by 27s of contention rather than by anything I wrote.
    "physics/sph/levelClaim-selfcheck.mjs":         1293478,  // -> raised to observed 1293478ms (basis was 1058000)
    // *** MEASURED AT v3213 AND MOVED HERE FROM UNRESOLVED, WHICH IS WHAT THAT TABLE SAID SHOULD HAPPEN. ***
    // 573s on an idle box, and it PASSES. Its own header said ~90s. The antidote fired on its own round: the
    // line below in UNRESOLVED was DELETED, not edited in place.
    "tools/roundhouse/khMichalke-selfcheck.mjs":     670254,
    // *** MEASURED LESS PRECISELY THAN THE REST, AND SAYING SO IS THE POINT. *** It PASSES, but the run that
    // proved it was not stopwatch-timed: the start is known to the second (17:08:26) and the finish only to the
    // minute from the log's mtime, so this is ~690s +/- 30s rather than a figure like khMichalke's 572948.
    // A MEASUREMENT WITH A COARSER METHOD IS STILL A MEASUREMENT, but it is not the same KIND of number and
    // rounding it into the column beside the others would hide that. The 2x headroom swallows the uncertainty.
    "tools/roundhouse/khGrowthKey-selfcheck.mjs":    690000,
    // MEASURED AT v3214, stopwatch-timed: 527s, and it PASSES. Header said ~90s.
    // *** THREE OF THE FOUR "UNRESOLVED" GATES HAVE NOW BEEN MEASURED AND ALL THREE PASS. They were never
    // broken; they were being killed at 60s. The Kelvin-Helmholtz cluster is one fixture cost, not three bugs.
    "tools/roundhouse/khConvergence-selfcheck.mjs":  593499,  // -> raised to observed 593499ms (basis was 527111)
    // *** MEASURED 94.3s ON THIS TREE, AND IT TIMED OUT PAST 300s ON PRISTINE v3210 -- A THREE-FOLD
    // DISCREPANCY I AM RECORDING RATHER THAN AVERAGING AWAY. *** Two plausible causes and I have not separated
    // them: the lab-results baseline was re-frozen at v3211/v3212 (a re-freeze does less work than a full
    // comparison against a stale one), and the earlier run shared a box with other measurements. IT RE-RUNS
    // EVERY DEVICE AT EVERY MODE, so it grows with the lab and will outrun any number written down; the 2x
    // headroom on the SMALLER measurement is deliberately the conservative choice, because being killed is a
    // visible failure and a budget nobody notices is not.
    // *** v3941 -- WATCHED TO THE END ON ANOTHER BOX: 1033s, AND IT EXITS 1 WITH FIVE FAILURES NOBODY HAS SEEN. ***
    //
    // The entry above predicted this in as many words -- "it grows with the lab and will outrun any number
    // written down" -- and it has. 94282ms against 1033s is ELEVEN TIMES, so the 2x headroom is nowhere near,
    // and Keith's rig kills it at 189s every run. THE NUMBER IS NOT UPDATED HERE: that box is not this table's
    // box (measured against MEASURED it runs 0.34x to 0.94x depending on the gate, so it is not a proxy), and a
    // stopwatch from somewhere else is the exact defect hostScale.mjs exists to name. It wants re-timing where
    // the table lives.
    //
    // WHAT THE OVERRUN ACTUALLY COST IS NOT TIME, IT IS THE VERDICT -- the same sentence the entry below this
    // one records for reportingTools: "THE COST OF THE MISSING ENTRY WAS NOT SLOWNESS, IT WAS SILENCE." Run to
    // completion, this gate reports FIVE failures, every one of them the frozen lab-results baseline being
    // stale rather than anything broken:
    //   - figureeight/period energyDriftFrac and angMomDrift moved off their -1 sentinels to 8.6e-16 and 1.3e-15
    //   - five observables APPEARED: ct.absoluteGain, ct.absoluteOffset, windtunnel.solidFx, windtunnel.appliedFx,
    //     eccentric.inspiralTime
    //   - THE DEVICE ROSTER GREW BY 33 AND LOST NONE: adjoint, fft, thermostat, cfl, entropy, voxelize,
    //     stability, the eighteen mpm* devices, nbench, hands, flip2d, freesurface, flip3d, kerrladder,
    //     induction, multigrid3d, multigridgpu, melt, freeze, vaporize, crystallize
    //
    // So a budget five times too small did not merely hide a runtime -- IT HID THE GATE'S WHOLE ANSWER, and the
    // lab has grown by a third of its device count with the record that tracks it unable to say so. The gate's
    // own message names the fix (re-freeze with SWEK_FREEZE_LAB_RESULTS=1) and it is NOT run here: a re-freeze
    // writes this box's numbers into that baseline, which is the same borrowed-stopwatch mistake one level up,
    // and it is a one-way edit to a record. It belongs on the box that owns the table.
    //
    // *** MEASURED ON THE BOX THAT OWNS THE TABLE, AS ASKED FOR ABOVE. *** Stopwatch-timed to completion:
    // 1186239ms (19m46s), exit 0, ALL CHECKS PASS -- the frozen baseline already matches this tree's lab, so no
    // re-freeze was needed this round. 94282ms was the v3211 reading; 1186239ms is 12.6x it, consistent with
    // the registry growth this table already tracks elsewhere (129 devices, up from whatever count v3211 ran
    // against). Raised to the observation per this table's own rule that the basis only ever grows.
    "tools/roundhouse/labResults-selfcheck.mjs":      1186239,
    // *** MEASURED AT v3853, STOPWATCH-TIMED ON AN IDLE BOX: 555s, AND IT PASSES. Its own header said
    // "~25s -- MEASURED". *** It spawns every row of reportingTools' REPORTING registry, so it grows
    // with the registry and the 25s was true of a much smaller one. THE COST OF THE MISSING ENTRY WAS
    // NOT SLOWNESS, IT WAS SILENCE: at 143s (the general default) the suite killed it, A TIMEOUT IS NOT
    // A FAILURE and NEVER RUN IS DISTINCT FROM PASS -- so the two real failures it was carrying went
    // unreported for as long as it has been over budget. This is the fourth gate the v3212 table has
    // caught being killed rather than broken.
    //
    // AND THE MEASUREMENT IS OF THE FIXED GATE, WHICH IS THE SMALLER NUMBER: v3853 also stopped section
    // 1 running every tool twice (562s with one run still red, 555s green), so this is not a budget
    // raised to fit a gate that was never trimmed.
    //
    // *** v4098 -- RE-PINNED: 555s -> 1302s, AND THE CAUSE IS THE SAME SHAPE AGAIN, ONE TOOL DEEP. ***
    // tools/roundhouse/knobLiveness.mjs sweeps the whole device registry with a 20s-per-device budget by
    // default, and the registry has grown to 129 devices. MEASURED TO COMPLETION, stopwatch, alone: 744s
    // (12m24s), exit 0, real output the whole way -- so it is not broken, it is registry-scaled, the same
    // finding gateBudget.mjs already carries for corroborationCensus/plantedCoverage/responseCensus/
    // libmSensitivity, just discovered on a TOOL this gate SPAWNS rather than on a `-selfcheck.mjs` gate
    // in this table. Given a matching per-tool cap override (toolFrontDoor-selfcheck.mjs's own
    // TOOL_CAP_OVERRIDE, 1500000ms -- roughly 2x the 744s measurement, this table's own MEASURED
    // convention), the WHOLE GATE now measures 1302s (21m42s) stopwatch, exit 0, all pass -- up from 555s
    // because it previously never waited long enough for knobLiveness to answer at all.
    "tools/ship/toolFrontDoor-selfcheck.mjs":        409740,  // -> lowered to observed 409740ms at v4815 (basis was 1450142); the full selfchecks.mjs run and the alone sweep readings agree

    // ================================================================================================================
    // *** v3939 -- THE ROUNDHOUSE CENSUS CLUSTER, AND IT IS ONE DEVICE RATHER THAN FIVE GATES. ***
    // ================================================================================================================
    //
    // Keith ran the gate list from the rig and five of these reported TIMEOUT at the 180s budget. They are not
    // five problems, and the cause is not "108 devices, linearly slower". MEASURED, one default build per
    // device across the whole registry:
    //
    //     108 devices, 275.3s total     twof alone 195.7s     -- 71% OF EVERY CENSUS'S COST, ONE DEVICE
    //
    // twof's default mode runs a 12,000-step lattice (runTwoF steps: 12000). Every census builds every device
    // at its default, so all of them pay it. *** 195.7s ALONE EXCEEDS BOTH THE 143s LOCAL DEFAULT AND THE 180s
    // RIG BUDGET, so no gate that builds the whole registry can pass at any plausible budget. *** Cutting that
    // default would move a PHYSICS VERDICT -- inletDriftFrac at 500 steps is a transient where at 12,000 it is
    // converged -- and a round must not move a verdict it is not about, so the cost is accepted and measured
    // here instead. Keith has the number and the choice.
    //
    // MEASURED ON THIS BOX, wall-clock, each run to completion:
    //
    // *** v4581 -- THIS COHORT RE-STATED FOUR KEYS THAT WERE ALREADY IN THIS TABLE, AND NOTHING NOTICED FOR
    // HUNDREDS OF VERSIONS BECAUSE NOTHING PARSES IT. *** configContract, compose, assumptionMap and census each
    // appeared twice in one object literal. A repeated key in an object literal is not an error: the later one
    // silently wins. Three of the four re-stated the SAME number and were therefore harmless; configContract
    // re-stated a DIFFERENT one -- 78000 above, 72509 here -- so one typed budget was being discarded with no
    // trace, and the survivor was the SMALLER of the two. *** THE ENTRY 300 LINES UP STATES THE OPPOSITE RULE IN
    // WORDS: *** "the larger of the two readings is used -- a budget derived from the faster of two measurements
    // is a budget that fails on the slower one." The duplicate silently inverted the table's own rule.
    //
    // The four keys are removed from HERE rather than from above, because the earlier sites are the ones carrying
    // the measurement notes. The notes below stay: they are about the numbers, not about the keys.
    // *** v4136 -- WHERE THIS 278s ACTUALLY GOES, because "either a longer budget or a smaller fixture" is a
    // choice nobody could make without it. Keith's rig TIMED OUT at 557s (this entry x2) with the progress log
    // ending on "80/129 (last: twof)". Timed per device on this box: 250.9s total, and TWOF ALONE IS 178.1s --
    // 71% of the whole gate. kh is 20.6s, stability 16.4s; the top five are 90.4% and the remaining 124
    // devices share under 10% between them. So this is not a gate that grew evenly and it is not a slow host:
    // it is ONE DEVICE, and any budget conversation that does not start there is arithmetic about noise.
    //
    // NOT ACTED ON HERE, and that is deliberate. Shrinking twof's fixture inside assumptionMap would change
    // what gets classified, and the classification IS the verdict this gate exists to produce -- a round must
    // not move a verdict it is not about (this table's own rule, stated at the configContract entry above).
    // The measurement is recorded so the choice is informed; the choice is Keith's.
    //
    // (v4581: the assumptionMap and census keys that stood here were two of the four duplicates described above.
    // Their numbers were IDENTICAL to the earlier entries, so removing them changes nothing this table produces
    // -- which is exactly why they survived. This prose is about assumptionMap's cost and stays where written.)
    // *** NOT GIVEN A BUDGET, AND SAYING SO IS THE POINT: corroborationCensus ran past 1500s and was KILLED
    // rather than finishing, so there is no completion time to double. An entry here would be a guess wearing a
    // measurement's clothes -- the one thing this table exists to refuse. It keeps the default budget and stays
    // on the timeout list until somebody lets it finish and records what it actually costs. ***
    //
    // curriculum-selfcheck is deliberately absent too, for the opposite reason: it completes in 349ms. It timed
    // out on the rig against a tree where it did not, which is a rig question and not a budget one.

    // *** v3939 -- twoF-selfcheck JOINS THE TAIL, AND THE CHOICE BETWEEN THE TWO REMEDIES IS THE POINT. ***
    // gateBudget-selfcheck went red because the general population's observed worst is twoF-selfcheck at 92.8s
    // against a SLOWEST_GENERAL of 46.6s, and its message says to RAISE SLOWEST_GENERAL from the new reading.
    // *** THIS FILE'S OWN HEADER REFUSES THAT, in the paragraph beside the constant: "TWO POPULATIONS, TWO
    // BUDGETS -- the fix is to put the tail gates in the tail, not to widen the budget for gates that never
    // needed it." *** Two instructions in one file pointing opposite ways, and the header is the one with the
    // argument: raising the constant to 92.8s would triple the DEFAULT for all ~1100 gates to 278s and turn a
    // genuinely hung gate into a five-minute stall, which is the cost that paragraph exists to refuse.
    //
    // twoF is the same 12,000-step lattice that makes the census cluster expensive -- so it belongs beside
    // twoFBind-selfcheck (already here at 256s) rather than setting the pace for a thousand gates that finish
    // in milliseconds. MEASURED 92.8s, and it PASSES; it was never broken, only mis-populated.
    "tools/roundhouse/twoF-selfcheck.mjs":            177771,
    // *** v4060 -- claimTrace MOVES OUT OF UNRESOLVED, WHICH TOLD ME EXACTLY WHAT TO DO NEXT AND NAMED IT
    // BEFORE I DID IT: "THE NEXT STEP IS A SMALLER FIXTURE OR A PROFILE, NOT A BIGGER NUMBER." *** The v3913
    // note only knew a lower bound (>=1800000ms, no output, on an idle box) and refused to guess whether that
    // was a slow gate or a hung one. Profiled instead of re-guessed: instrumented claimTrace's own per-device
    // build loop and found ONE outlier accounts for 378,605ms of the total -- twof (twoFDevice, the LBM
    // two-frequency shedding device), building 3 modes at roughly 126s each. kh (55.2s) and stability (49.4s)
    // are the next two, and the other 36 traced devices total under 75s COMBINED. This is not a claimTrace
    // inefficiency to fix: twoFBind-selfcheck and twoF-selfcheck (both above, 249s and 92.8s) already carry the
    // identical build cost independently -- twof is a genuinely slow physics device by its own three separate
    // gates' agreement, not a defect claimTrace introduced.
    //
    // *** SO IT IS MEASURED, NOT SHRUNK, EXACTLY AS THE THREE KELVIN-HELMHOLTZ GATES WERE AT v3214: *** "THREE
    // OF THE FOUR GATES THAT READ AS TIMEOUT ... TURNED OUT TO BE FINE ONCE ALLOWED TO RUN." Given room,
    // claimTrace-selfcheck completes reliably: two full runs, stopwatch-timed end to end (the whole selfcheck
    // file, not just the imported function), at 551021ms and 555728ms. The higher of the two is recorded here,
    // matching the tree's own convention (valueMatch above records the worst of three runs, not an average).
    // IT WILL STAY SLOW: the cost is 39 devices' worth of real physics builds and shrinks only if a future round
    // narrows claimTrace's own scope (fewer devices per run) or twof's own build cost drops -- this number is a
    // measurement of today's lab, not a promise about tomorrow's.
    "tools/roundhouse/claimTrace-selfcheck.mjs":     794117,  // -> raised to observed 794117ms (basis was 604654)
    // *** v4090 -- stability MOVES OUT OF UNRESOLVED, WHERE IT HAD SAT SINCE v3924 AS "exceeded a 150s cap;
    // never timed before that". *** It was never a hung gate and never a broken one: measured to completion
    // TWICE, all checks passing both times, and the only reason it read as a timeout is that the ~139.9s general
    // default kills it about 40% of the way in. That is precisely the population this table exists for, and the
    // v3924 note beside it named the correct traffic in advance ("packingTransfer was, and moved out of this
    // list to MEASURED at 195s on the same round, which is what that traffic should look like").
    //
    // TWO RUNS, AND THE DIFFERENCE BETWEEN THEM IS RECORDED RATHER THAN AVERAGED AWAY: 235489ms run ALONE on an
    // otherwise idle box, and 260224ms on a run that OVERLAPPED another gate. The higher figure is the one
    // written here, matching this file's own convention two entries up (claimTrace: "The higher of the two is
    // recorded here", and valueMatch records the worst of three) -- for a BUDGET the observed worst is the
    // conservative choice, and a budget set from the fastest clean run is one that kills the gate the first time
    // the box is busy. *** THE CONTENTION IS NAMED BECAUSE THIS TREE HAS PAID FOR NOT NAMING IT: v4039 recorded
    // a kuramoto build reading 1064s inside a contended sweep against 19.4s in isolation, a 55x error that came
    // from nothing but a second measurement racing the first. *** 260224 is therefore a real upper reading and
    // not a clean-room runtime; the clean-room figure is 235489 and both are here so the next reader can tell
    // which question they are answering.
    //
    // *** v4099 -- RE-PINNED: 260224 -> 405628, GROWTH FROM A SECTION THAT DID NOT EXIST WHEN 260224 WAS
    // MEASURED. *** Keith's rig reported this gate TIMING OUT at a 182s budget; reproduced here, but not as a
    // hang -- REPRODUCED AS GENUINE GROWTH. A first attempt killed it at a hard 400s wall mid-section-7b with
    // every check up to that point PASSING, so re-run to completion at a 1200s budget: 405628ms, exit 0, all
    // checks pass. Section 7b (its own header: "ADDED BY A SECOND SURFACE THAT BUILT THIS SAME ROUND IN THE
    // SAME SANDBOX") adds a THIRD refinement axis on top of the ones this entry's 260224ms already accounted
    // for -- viscosityThreshold bisected at T=4 as well as T=1, a 4x-longer-horizon simulation the earlier
    // measurement never ran. Not broken, not hung: the gate grew a real section and the number describing it
    // had not been asked since.
    "physics/sph/stability-selfcheck.mjs":           405628,
    // *** plantedCoverage MOVES OUT OF UNRESOLVED, WHICH IS WHAT THAT TABLE'S OWN HEADER SAYS SHOULD HAPPEN
    // WHEN ONE OF THESE IS MEASURED TO COMPLETION: "IT MOVES INTO MEASURED ABOVE AND ITS LINE HERE IS DELETED,
    // NOT EDITED IN PLACE." *** It sat there since v3924 as "exceeded a 150s cap ... cost tracks the plant
    // census rather than any fixture of its own" -- never a hang, just never given room. Stopwatch-timed to
    // completion, alone on an otherwise-idle core: 941634ms (15m41s), exit 0, all checks pass.
    "tools/roundhouse/plantedCoverage-selfcheck.mjs": 941634,
    // v4938 -- the sweep saw flyGainWayHome only killed at its cap, so budgetEvidence read it as seen-and-unevidenced. Its slowest of three completed runs alone.
    "tools/ship/flyGainWayHome-selfcheck.mjs":       slowestRun("tools/ship/flyGainWayHome-selfcheck.mjs"),
};

export const TAIL_HEADROOM = 2;

/**
 * *** THE ONES THAT DID NOT FINISH, AND THEY GET NO BUDGET AT ALL. ***
 *
 * These four ran past a 300s ceiling on an idle box and never returned a verdict. I DO NOT KNOW HOW LONG THEY
 * NEED, so writing a number for them would be inventing a measurement -- the same fabrication this project
 * refuses when a claim's config is unknown. They stay on the default and TIME OUT LOUDLY, which is the correct
 * outcome for work nobody has characterised.
 *
 * *** WHEN ONE OF THESE IS MEASURED TO COMPLETION, IT MOVES INTO MEASURED ABOVE AND ITS LINE HERE IS DELETED,
 * NOT EDITED IN PLACE. *** Naming the correct response in advance is the only thing that has reliably stopped a
 * threshold being loosened in this tree.
 */
export const UNRESOLVED = {
    // *** v3924 -- TEN GATES THAT EXCEEDED A 150s CAP AND HAVE NOT YET BEEN MEASURED TO COMPLETION. ***
    //
    // They were found by timing the 55 gates that had NEITHER a recorded time NOR a MEASURED budget -- a
    // population that existed because gate-timings.json CANNOT CONTAIN A GATE THAT DID NOT FINISH. Asked which
    // gates run over the default with no budget, the record answered ZERO, and that zero was a property of the
    // file. twoFBind is 249s and appears nowhere in it.
    //
    // The cap was 150s, just above the 139.9s general default, because that is all it takes to answer "does it
    // fit". IT IS NOT A RUNTIME. A LOWER BOUND IS NOT A MEASUREMENT -- the rule this table was created for --
    // so none of these gets a number in MEASURED until it has been watched to the end. packingTransfer was, and
    // moved out of this list to MEASURED at 195s on the same round, which is what that traffic should look like.
    // v4090 -- stability's line WAS HERE and is DELETED rather than edited, exactly as the paragraph above this
    // table instructs. It is measured to completion in MEASURED now (260224ms, all checks passing, two runs).
    "tools/roundhouse/libmSensitivity-selfcheck.mjs":
        "exceeded a 150s cap at v3924; never timed before that. RE-ATTEMPTED with a 2400s (40 minute) budget " +
        "on a device registry that has since grown to 129 devices (up from whatever count v3924 measured " +
        "against) and STILL DID NOT COMPLETE -- 2400s is now a measured LOWER BOUND, not a runtime. Its own " +
        "cost model explains why: three builds per device/mode (base, a determinism control, and the " +
        "perturbed rebuild), which is the same registry-scaling shape as corroborationCensus and responseCensus " +
        "below -- plantedCoverage was the same shape and has since been measured to completion, in MEASURED " +
        "above. Still not measured to completion",

    // *** v3941 -- A DIFFERENT REASON FOR THE SAME ANSWER: THESE TWO CANNOT BE MEASURED HERE AT ALL. ***
    // Everything above overran a cap. These two SKIP, for want of a rasteriser this box cannot supply, and
    // until v3941 they were carrying their SKIP TIMES in gate-timings.json as though those were runtimes --
    // 55ms and 56ms, which is how long it takes each of them to say "I did not run". selfchecks now excludes a
    // skipped run from the record, and the two false entries were removed rather than replaced with a guess.
    // A LOWER BOUND IS NOT A MEASUREMENT and neither is a skip; an absent entry and a skip time are different
    // claims, and only one of them is true. They move to MEASURED when a box with a rasteriser runs them.
    "render/holoPicture-selfcheck.mjs":
        "skips without a rasteriser, so this box has never run it to completion. Its former 55ms entry was the SKIP time, removed at v3941",
    "render/holoAgree-selfcheck.mjs":
        "skips without a rasteriser, so this box has never run it to completion. Its former 56ms entry was the SKIP time, removed at v3941",
};

/**
 * *** THE CEILING IS DERIVED, BECAUSE THE ONE I TYPED LAST ROUND WENT FALSE IN A SINGLE ROUND. ***
 *
 * v3212 clamped the bridge at 900s and justified it as "above the largest budget the table can currently
 * produce (560s)". Then khMichalke was measured at 573s, whose x2 budget is 1146s -- ABOVE THE CEILING MEANT TO
 * SIT ABOVE IT. A number that was true when written and is checked by nothing is exactly the defect the last two
 * rounds have been about, committed in the sentence that described the defect.
 *
 * So the ceiling is now COMPUTED from the table with room to grow, and gateBudget-selfcheck asserts the
 * relationship rather than the number.
 */
export function maxBudgetMs() {
    const biggest = Math.max(DEFAULT_BUDGET_MS, ...Object.values(MEASURED).map((m) => m * TAIL_HEADROOM));
    return Math.ceil(biggest * 1.5 / 60000) * 60000;   // 1.5x the largest, rounded up to a whole minute
}

/** The budget for one gate: its measured allowance if it has one, otherwise the derived default. */
export function budgetFor(rel) {
    const key = String(rel).replace(/\\/g, "/");
    const m = MEASURED[key];
    return m ? m * TAIL_HEADROOM : DEFAULT_BUDGET_MS;
}

/** Why a gate has the budget it has -- so a report can say "measured" rather than leaving a number unexplained. */
export function budgetReason(rel) {
    const key = String(rel).replace(/\\/g, "/");
    if (MEASURED[key]) return "measured " + (MEASURED[key] / 1000).toFixed(1) + "s, x" + TAIL_HEADROOM;
    if (UNRESOLVED[key]) return "UNRESOLVED (no measurement) -- on the default deliberately";
    return "default " + (DEFAULT_BUDGET_MS / 1000).toFixed(0) + "s (" + HEADROOM + "x the slowest general gate)";
}
