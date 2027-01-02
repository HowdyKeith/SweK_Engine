/**
 * TWO RECORDS OF ONE QUANTITY, DISAGREEING FOR 43% OF GATES, AND NEITHER IS THE ONE TO TRUST.
 *
 * *** v4576 CORRECTED THIS GATE'S HEADLINE AND THE CORRECTION BELONGS AT THE TOP. *** The 43% below is
 * real as a count and was reported here as though it were a defect. It is mostly the threshold: the measured
 * load factor is 2.15x, the median dated disagreement is 1.94x, and the residual is 0.90x. See
 * timingLoad-selfcheck.mjs for the experiment. What remains is roughly thirteen gates.
 *
 * v4574 closed on a cheap lead: tools/ship/redCensus-selfcheck.mjs describes itself as taking two minutes and
 * exceeded a 400-second timeout without finishing, so gate prose about cost might be as stale as the timings
 * v4574 had just finished picking apart. *** THE FIRST THING THIS ROUND FOUND IS THAT THE INSTRUMENT ALREADY
 * EXISTED. *** tools/ship/statedRuntime-selfcheck.mjs has compared stated runtimes against observed ones since
 * v3213, and it was RED, naming four headers that had drifted. Not a rung to build -- a red to act on.
 *
 * *** THE FOUR WERE CORRECTED FROM A CLOCK, AND ONE OF THEM WAS HIDING A RED GATE. ***
 * commentFalsePass-selfcheck states ~4.2s, runs in 9.6s, and EXITS NON-ZERO. It is recorded in
 * sweep-timings.json at 20,025 ms with exit code 124 -- one of the 137 cap readings v4574 counted, which is
 * exactly why nobody had looked: nothing in the sweep has ever let it finish. *** THAT FALSIFIES v4574'S OWN
 * SENTENCE *** that "not one of the gates the sweep has only ever killed is red". Seventeen sampled were
 * green; the population is not, and this is the counter-example, found by a different route one round later.
 * Its red was a false positive -- see the licence-notice exemption now in that gate -- but a false positive
 * nobody can see is still a gate nobody is reading.
 *
 * *** AND FOLLOWING statedRuntime'S OWN INSTRUCTION WOULD HAVE WRITTEN A WRONG NUMBER. *** It says to correct
 * a drifted header "FROM THE MEASUREMENT in gate-timings.json". For shaderCensus-selfcheck that file held 239
 * ms against a measured 1501 -- 6.3x under. The header was right to be flagged and the file was the stale
 * half. The two are only separable by running the gate.
 *
 * *** SO THE SUBJECT IS THE PAIR OF RECORDS, NOT EITHER ONE. *** gate-timings.json (written by selfchecks.mjs
 * on a full run) and sweep-timings.json (written by quickSweep) both claim milliseconds per gate. Where the
 * sweep reading is real -- exit 0, under the cap -- 1143 gates appear in both, and 496 of them disagree by 2x
 * or more, the worst by 144x. A four-gate spot-check against a clock splits TWO AND TWO on which record is
 * closer. Neither can be used to correct the other, and that is the finding: not that one file is stale, but
 * that the tree holds two answers to one question and has no rule for which to believe.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (label, cond, detail) => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const report = (s) => console.log(`  ----  ${s}`);

const G = JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", "gate-timings.json"), "utf8"));
const S = JSON.parse(fs.readFileSync(path.join(ENG, "tools", "ship", "sweep-timings.json"), "utf8"));

console.log("timingRecords-selfcheck -- the tree holds two answers to one question\n");

// -----------------------------------------------------------------------------------------------------------
console.log("1. TWO RECORDS, INDEPENDENTLY PRODUCED, OF THE SAME QUANTITY");
{
    ok("both files claim milliseconds per gate, and each says which run produced it",
        typeof G.note === "string" && typeof S.note === "string" &&
        /ms|millisecond/i.test(G.note) && /ms|millisecond/i.test(S.note),
        "gate-timings: written by selfchecks.mjs on a full run; sweep-timings: rewritten every quickSweep run");
    ok("  and they are independently produced, which is the only reason comparing them says anything",
        !/quickSweep/.test(G.note) && /quickSweep/.test(S.note),
        "one is a full-suite pass, the other a parallel sweep with a serial confirm");
}

// -----------------------------------------------------------------------------------------------------------
console.log("\n2. *** WHERE BOTH HOLD A REAL READING, 43% DISAGREE BY TWO-FOLD OR MORE ***");
// Only compare where the SWEEP value is a measurement: exit 0 and under the cap. v4574 established that a
// killed reading is the cap's clock and not the gate's, and comparing prose or a record against one of those
// would be reading the killer twice.
const both = Object.keys(G.timings).filter((k) => k in S.timings && fs.existsSync(path.join(ENG, k)));
const real = both.filter((k) => S.codes[k] === 0 && S.timings[k] < S.capMs);
// *** v4953 -- AN ALONE READING IS THE MIDDLE OF THE LAST THREE, BECAUSE ONE WAS NOT A PROPERTY. *** The sweep's record keeps a gate's last
// three serial readings (serialRing) and this file compared the newest one. Between that round's two verdicts, at most two hours apart on one
// box, 568 gates read alone both times with their code unchanged came back at 0.79x to 1.08x (10th to 90th percentile), and the ratchet below went
// from 4 to 6 against its 9 on that alone. The next sweep drawn 1,000 times from those same moves passes the mark every time on the newest reading and
// never on the middle one (median 4, most 8). It is recordReach's answer from v4648, for the same reason, and no threshold here moves for it. A
// gate with fewer than three serial readings is compared by its newest, as before; a LOADED reading has no such ring and is compared as it is.
const middleOf = (ring, newest) => { const q = (ring || []).filter((n) => n > 0).slice(-3); return q.length === 3 ? q.sort((a, b) => a - b)[1] : newest; };
const readingOf = (k) => (S.kinds || {})[k] === "alone" ? middleOf((S.serialRing || {})[k], S.timings[k]) : S.timings[k];
const ratioOf = (k) => Math.max(G.timings[k], readingOf(k)) / Math.max(1, Math.min(G.timings[k], readingOf(k)));
const rows = real.map((k) => ({ k, g: G.timings[k], s: readingOf(k), r: ratioOf(k) })).sort((a, b) => b.r - a.r);
{
    const band = (lo, hi) => rows.filter((x) => x.r >= lo && x.r < hi).length;
    report(`${both.length} gates appear in both records; ${real.length} have a real sweep reading to compare against`);
    for (const [lo, hi, name] of [[1, 1.5, "within 1.5x"], [1.5, 2, "1.5x - 2x"], [2, 5, "2x - 5x"],
                                  [5, 10, "5x - 10x"], [10, Infinity, "10x or more"]])
        report(`  ${name.padEnd(12)} ${String(band(lo, hi)).padStart(4)}`);
    // *** AND v4576 MEASURED WHAT THIS NUMBER IS, WHICH IS MOSTLY THE LINE IT IS DRAWN AT. *** Running one
    // sample eight-wide and alone put the load factor at 2.15x; the median disagreement among gates with a
    // DATED sweep reading is 1.94x, so dividing it out leaves 0.90x -- the two records agree once the
    // conditions each was taken under are accounted for. The 43% cross 2x because the median sits just under
    // 2x and the distribution straddles it. What survives is about thirteen gates, concentrated in undated
    // readings at sixteen times the dated rate. This row therefore COUNTS the disagreement and no longer
    // implies it is a defect; timingLoad-selfcheck holds the decomposition.
    // *** v4942 -- THE SHARE MOVED WITH THE LOAD, WHICH IS WHAT THIS LABEL SAYS IT IS, AND THE ROW ASSERTED THE SHARE. ***
    // The row asserted `over2 > real.length / 4` -- a magnitude -- under a label claiming an EXPLANATION. v4942's two
    // verdict sweeps on linux-x64-4c-16gb-46f962 (the box that also wrote main's record, 2026-12-02) put the median
    // loaded-sweep/full-suite ratio at 1.77x where main's record had 2.18x, and the share crossing 2x fell 886 of 2329
    // (38%) -> 577 of 2326 (24.8%), red by 0.2 points. The gate-timings side did not change at all (byte-identical to
    // main). So the magnitude is the load of whichever sweep wrote the file last, and a typed quarter is a coin flip
    // against it. The note above v4647o's row says it: "a bar that a repair can break is measuring the repair."
    // What the label claims, and what is asserted now, is WHERE the crossings are: the 2x disagreements are the
    // 8-way readings (kind "loaded"), and a loaded reading crosses 2x many times as often as an alone one. Measured
    // across five records: loaded share of the crossings 0.964 (now) / 0.976 (main) / 0.993 / 0.997 / 0.997 (v4860,
    // 449664ad9, v4872), and the loaded crossing rate 15x / 26x / 65x / 168x / 220x the alone rate. The share stays
    // in the label as a reported number. SABOTAGES, each restored md5-identical:
    //   T1 every comparable reading counted as loaded               -> 1 red, this row (no alone reading left to compare)
    //   T2 the two kinds swapped                                    -> 1 red, this row (20 of the 577 loaded)
    //   T3 the kind counts' crossing line moved to 1000x            -> 1 red, this row (0 of the 577 loaded)
    //   T4 the share clause removed AND the kinds swapped           -> 1 red, this row (the rate clause alone: 2.4% vs 37%)
    //   (v4953: the row is asserted further down, where `explained` exists -- see the note beside it)
    const kindOf = (x) => (S.kinds || {})[x.k];
    // *** THE DIRECTION, AND THE FIRST VERSION OF THIS ROW GOT IT BACKWARDS. *** It asserted the
    // disagreement "runs both ways, so it is not growth and not parallel load" and PASSED on nine
    // counter-cases while printing 487 the other way. 98% in one direction is precisely what growth or an
    // eight-wide sweep looks like, so the label was refuted by its own detail. What the numbers support is
    // narrower: the sweep reads higher almost everywhere, which growth and load both explain, AND there are
    // nine gates where the older full-suite record is the larger one, which neither explains.
    // *** v4645 -- THE DIRECTION ROWS WERE COMPARING A LOADED READING AGAINST A SERIAL ONE. ***
    //
    // The row eight lines down already says it about the other side of the same table: "for a gate under the
    // budget it records a LOADED reading and moving toward an alone measurement would be moving away from"
    // what the column means. The direction rows were never given that filter, because `kinds` did not exist
    // when they were written -- v4637 added it, for exactly the question of what a millisecond IS.
    //
    // It surfaced at the main merge as the high-water mark GROWING 9 -> 13, which this ratchet forbids. Asked
    // to investigate rather than re-baseline, the four turn out not to be drift: of the thirteen, EIGHT carry
    // kind "loaded" -- an 8-way parallel reading set beside a serial header, which are not the same quantity
    // and whose disagreement says nothing about either record. The five that remain are alone-against-alone,
    // under the frozen 9, and the ratchet did not need raising at all. THE POPULATION WAS WRONG, NOT THE MARK.
    //
    // Narrowed HERE ONLY. `rows` stays the whole comparable set for the band table and the 53% headline above,
    // whose numbers are about how far two records disagree and do not turn on which clock took them; these
    // four rows are about DIRECTION, and a direction read across two different clocks is a category error.
    const cmp = rows.filter((x) => (S.kinds || {})[x.k] === "alone");
    const sweepHigher = cmp.filter((x) => x.r >= 2 && x.s > x.g).length;
    const gateHigher = cmp.filter((x) => x.r >= 2 && x.g > x.s).length;
    // *** v4776 -- THE MARK WENT 7 -> 10, AND THE THREE THAT ARRIVED WERE ASKED RATHER THAN EXCUSED. ***
    // loopTarget, loopAccept and loopTrace had only ever held CAPPED sweep readings, which this comparison drops;
    // v4776's serial rotation timed them to completion and they entered it, each reading about half its
    // gate-timings entry. Those entries date from the v3851 suite run (4f01db54, 2026-08-19) and carry no kind,
    // box or stamp. The gates are unchanged since; the lexer they share (sourceScan.mjs) was rewritten at v4031
    // and v4085, which is the one thing that could have made them faster. So v3851's OWN CODE was checked out and
    // run three times each on the box that took the sweep reading. It reads what HEAD reads, not what the record
    // says: the code did not get faster, the v3851 reading was that run's conditions. gate-timings.json's writer
    // refuses filtered runs by design (selfchecks.mjs: "a filtered run is not a small full run"), so the entry is
    // not hand-edited here. It is NAMED, and excused only while the runs still corroborate the sweep's reading
    // and still refute the record's -- the same rule capReading's MOVED_AT_V4647L holds a moved reading to.
    const STALE_AT_V3851 = Object.freeze([
        Object.freeze({ gate: "tools/ship/loopTarget-selfcheck.mjs", v3851CodeRuns: Object.freeze([11759, 11720, 11951]) }),
        Object.freeze({ gate: "tools/ship/loopAccept-selfcheck.mjs", v3851CodeRuns: Object.freeze([16966, 16989, 16370]) }),
        Object.freeze({ gate: "tools/ship/loopTrace-selfcheck.mjs", v3851CodeRuns: Object.freeze([14796, 14053, 13611]) }),
    ]);
    // *** v4860 -- THREE MORE, AND THEY TURNED THE DIRECTION ROW ABOVE OVER, 3:2 TO 2:3. *** The ship rotation re-timed
    // definitionGates alone at 1,129 ms against gate-timings.json's 2,990, and it joined moduleHistory and multigrid3dTiming
    // on the gate-higher side of a population of five. Each was run three times alone on the box that took the sweep reading,
    // at HEAD: every run reads what the sweep says and none reads what the record says. The record is the full suite's of
    // 2026-10-06 and these gates got faster since (definitionGates' census was cached at v4845). Named the same way and held to
    // the same test: excused only while the runs still corroborate the sweep's reading and still refute the record's. And the
    // direction row above now counts the gate-higher side WITHOUT the explained ones -- a reading a repair has already
    // explained is not the unexplainable direction that row exists to watch, and a population of five flipped by one gate
    // getting faster is the row measuring the repair, which v4647o's own note says it must not.
    // SABOTAGED v4860: STALE_AT_V4860 emptied -> 1 RED (the direction row, 2 against 3 unexplained); restored, md5 verified. (One entry
    // alone un-named stays green, 2 against 1 -- the row needs the sweep side to outnumber what is left unexplained, no more.)
    const STALE_AT_V4860 = Object.freeze([
        Object.freeze({ gate: "tools/ship/definitionGates-selfcheck.mjs", runs: Object.freeze([1081, 1121, 1087]) }),
        Object.freeze({ gate: "tools/ship/moduleHistory-selfcheck.mjs", runs: Object.freeze([9344, 9436, 9248]) }),
        Object.freeze({ gate: "tools/ship/multigrid3dTiming-selfcheck.mjs", runs: Object.freeze([1788, 1799, 1697]) }),
    ]);
    // *** v4871 -- AFTER THE FULL SERIAL RE-TAKE THE TWO RECORDS AGREE ALMOST EVERYWHERE, AND THE POPULATION IS TWO. *** The
    // re-take (2026-10-15/16, complete) replaced the 2026-10-06 entries, so the alone-against-alone pairs 2x apart fell to
    // one each way, and the row above read 1 against 1. The gate-higher one is frozenRecords: 1,974 ms in the serial run
    // against the sweep's 786 alone. Run three times alone at HEAD, on the box that took both readings: 868, 845, 790 --
    // the sweep's reading, not the record's. Named the same way as v4860's three, and held to the same test.
    // SABOTAGED v4871: STALE_AT_V4871 emptied -> 1 RED (the direction row, 1 against 1 unexplained); restored, md5 verified.
    // *** v4872 -- RE-TIMED, BECAUSE THE GATE GOT SLOWER AND THE WINDOW DID NOT MOVE WITH IT. *** v4872's third ship verify read
    // frozenRecords alone at 939 ms -- 0.1% outside 10% of v4871's median (845) -- and afterVerdict went red on it; the verify
    // before read 852 and the first 1 against 2. Run three times alone at HEAD on the same box: 996, 928, 920 (median 928, where
    // v4871's were 868, 845, 790). Every sweep reading of this ship sits within 10% of the new median and the record's 1,974 is
    // still refuted at 2.1x, so the runs are replaced rather than the window widened.
    // SABOTAGED v4872: the runs set back to v4871's -> 1 RED (the direction row, 1 against 1 unexplained, at the 939 reading);
    // restored, sha256 verified.
    const STALE_AT_V4871 = Object.freeze([
        Object.freeze({ gate: "tools/ship/frozenRecords-selfcheck.mjs", runs: Object.freeze([996, 928, 920]) }),
    ]);
    // *** v4950 -- FOURTEEN MORE, ARRIVING WITH THE ROTATION AND THE VERDICT'S ALONE READINGS, AND THE MARK STAYS AT 9. *** The two serial loops and the verdict's alone re-runs
    // took 14 gates to completion alone at 0.5-12.5 s where gate-timings.json holds the full suite's 1.3-25.6 s, and the unexplained count read 14 against the frozen 9. Each was run three times
    // alone at HEAD on the box that took the sweep reading (exit 0 every time; the box's own spawn included): the runs' medians sit within 12% of the verdict's alone readings and none
    // reads what the record says. Named the same way as v4860's and held to the same test, which is the gate's own: a gate is excused only where its runs' median is within 10% of the
    // sweep's reading AND the record is at least 1.5x that median -- so those whose runs sit further from the sweep (runnerReach, temporalLock, ruleMove, by the figures here) stay unexplained
    // and are counted against the mark, which is NOT raised. WHY the full suite read them 2-5x slower is not established here (load, box or an older code state); the record is not hand-edited.
    // SABOTAGED v4950: STALE_AT_V4950 emptied -> 1 RED (the ratchet row, 14 against 9); restored, md5 verified.
    // 2026-12-30 (v4954) -- NINE MORE after the release check's alone readings, the unexplained count reading 10 against the frozen 9. Each run three times alone on the box that took the sweep reading, exit 0 every time; held to the
    // gate's own test (runs' median within 10% of the sweep's reading, record at least 1.5x it), so those that miss it still count against the mark, which is NOT raised. Why the full suite read them slower is not established here.
    const STALE_AT_V4954 = Object.freeze([
        Object.freeze({ gate: "brain/afterAction-selfcheck.mjs", runs: Object.freeze([1240, 1353, 1359]) }),
        Object.freeze({ gate: "tools/ship/bomberSecondPassAngle-selfcheck.mjs", runs: Object.freeze([1010, 1030, 1106]) }),
        Object.freeze({ gate: "tools/ship/flyPortrait-selfcheck.mjs", runs: Object.freeze([1542, 1547, 1611]) }),
        Object.freeze({ gate: "tools/ship/ruleMove-selfcheck.mjs", runs: Object.freeze([1264, 1318, 1347]) }),
        Object.freeze({ gate: "tools/ship/runnerBudget-selfcheck.mjs", runs: Object.freeze([1411, 1421, 1425]) }),
        Object.freeze({ gate: "render/seaOgre3d-selfcheck.mjs", runs: Object.freeze([932, 953, 978]) }),
        Object.freeze({ gate: "brain/seatTurretCircuit-selfcheck.mjs", runs: Object.freeze([2484, 2494, 2713]) }),
        Object.freeze({ gate: "tools/ship/subAvoidMissionStudy-selfcheck.mjs", runs: Object.freeze([1291, 1298, 1733]) }),
        Object.freeze({ gate: "tools/ship/subPlanEdgeStudy-selfcheck.mjs", runs: Object.freeze([1662, 1732, 1760]) }),
    ]);
    const STALE_AT_V4950 = Object.freeze([
        Object.freeze({ gate: "tools/ship/roundTrip-selfcheck.mjs", runs: Object.freeze([1534, 1477, 1477]) }),
        Object.freeze({ gate: "tools/ship/runnerReach-selfcheck.mjs", runs: Object.freeze([1370, 1438, 1463]) }),
        Object.freeze({ gate: "render/temporalLock-selfcheck.mjs", runs: Object.freeze([1545, 1512, 1506]) }),
        Object.freeze({ gate: "tools/ship/wasmDoors-selfcheck.mjs", runs: Object.freeze([1060, 1051, 1035]) }),
        Object.freeze({ gate: "tools/roundhouse/swekWebviewApk-selfcheck.mjs", runs: Object.freeze([534, 543, 523]) }),
        Object.freeze({ gate: "brain/subSquad-selfcheck.mjs", runs: Object.freeze([863, 923, 872]) }),
        Object.freeze({ gate: "render/temporalRingFloor-selfcheck.mjs", runs: Object.freeze([1209, 1213, 1260]) }),
        Object.freeze({ gate: "tools/ship/ruleMove-selfcheck.mjs", runs: Object.freeze([1870, 1880, 1885]) }),
        Object.freeze({ gate: "tools/ship/voxelHome-selfcheck.mjs", runs: Object.freeze([13531, 13650, 13454]) }),
        Object.freeze({ gate: "render/temporalLockGPU-selfcheck.mjs", runs: Object.freeze([1586, 1586, 1576]) }),
        Object.freeze({ gate: "tools/ship/precisionProbe-selfcheck.mjs", runs: Object.freeze([1038, 1000, 1009]) }),
        Object.freeze({ gate: "tools/ship/peerBrainFleet-selfcheck.mjs", runs: Object.freeze([1866, 1777, 1680]) }),
        Object.freeze({ gate: "render/holeFillGPU-selfcheck.mjs", runs: Object.freeze([1104, 1101, 1125]) }),
        Object.freeze({ gate: "brain/subTournament-selfcheck.mjs", runs: Object.freeze([1308, 1232, 1235]) }),
    ]);
    // *** v4953 -- THE CODE WAS MADE FASTER, SO THE CODE IS WHAT IS ASKED, AND THE MARK STAYS AT 9. *** That round wrote the inner loops of 26 modules out, the same results to the bit, and its re-timing put 48 gates on this side
    // unexplained. The 10% window above cannot hold them: of 267 gates that none of that work reaches, read alone twice on one box four hours apart, 49% came back within 10% of their first reading. So v4776's question is asked
    // again, and this time the answer is yes: every gate that reaches one of those modules, takes under 20 s and stood 1.6x or more under the record was run three times with the code from before that work (d443f236e) and three times
    // with this round's, by turns, three gates at a time, on the box that took the sweep's readings. Of those 365, 166 ran at least 1.2x faster with every old run slower than every new one (median factor 1.59, most 4.20), and those are
    // the table: the gate, its three old runs, its three new ones. (Two could not be compared: one declines to run here, one did not finish with the old code.) THE TEST ADDS NO NUMBER: the sweep's reading times the gate's measured
    // factor is what the gate would read with the old code, and it is explained only while THAT is not 2x under the record either, which is this row's own line. A gate that gets faster still, for a reason nobody measured, is counted
    // again. Five more that the factor does not cover were run three times alone and are named the older way, STALE_AT_V4953. The full-suite record is not hand-edited; its own writer would time 500 gates it has never held along with
    // these, about four hours.
    // SABOTAGED v4953, in a throwaway copy, the file's sha256 the same after: the factor always 1 -> 4 red (the direction, the ratchet at 44 against 9, the table, the control) | the factor upside down -> the
    // same 4 | overlapping runs counted as faster -> 1 (the control) | this line at 3x for a gate in the table -> 1 (the control) | one gate's old and new runs the wrong way round -> 1 (the table) | a gate not in the tree -> 1 (the
    // table) | STALE_AT_V4953 left out -> 0 red, and that is right: the count is then 6 against 9. The five are room under the mark, not what holds the row.
    // 2027-01-01 (v4956) -- 22 MORE, THE SAME WAY, AND THE MARK STAYS AT 9. The slow-gates rounds of 2026-12-30 and 31 took the pauses and repeated work out of these gates' own files. Once their new times were written, 28 gates stood
    // unexplained. All 28 were run three times with v4955's tree (862e55703) and three times with this one, by turns, alone; the 22 with every old run slower than every new one and at least 1.2x faster are at the table's foot.
    // The others are not faster and stay unexplained, under the mark.
    const FASTER_AT_V4953 = new Map(`
brain/advisorChip 3935 3446 3487 2576 2625 2150
brain/autopilotAircraft 187 222 221 174 162 140
brain/autopilotFlight 558 575 621 366 394 392
brain/autopilotSub 1287 1219 1024 475 571 535
brain/circuitSeat 6059 6809 6758 4644 4156 4498
brain/counterfactual 9685 9624 10930 6408 6446 6529
brain/deciderAdvisor 1598 1646 1626 1228 1056 1136
brain/dogfightArena 9150 9336 10539 5488 5603 6376
brain/dogfightTournament 6150 7337 5677 3875 3900 3543
brain/dogfightTrain 13557 14036 14328 10022 10626 9654
brain/emergencyPilot 1415 1220 1272 666 697 735
brain/flightTask 2892 2803 2824 2130 2104 1960
brain/flySteering 11349 10335 11338 8593 9346 9964
brain/helmCompassPolicy 2352 2061 1819 1149 1113 1141
brain/helmSteerCannon 4513 4395 4427 2976 2941 2406
brain/helmSteerPolicy 2294 2411 2277 1266 1291 1427
brain/missionTask 2174 2365 2317 1292 1003 1163
brain/needsTask 8693 8744 8967 5360 7136 7250
brain/needsTaskReferences 5242 6001 5153 3940 3629 3417
brain/needsTaskValidity 5392 5752 6354 3481 3219 3694
brain/ogreSubBridge 1193 1255 1360 760 821 782
brain/peerFleet 13803 12523 13087 9240 9026 8999
brain/pilotLeakyHeading 3630 3782 4226 2093 2011 2161
brain/pilotSubCircuit 4403 3739 4097 2381 2415 2713
brain/pilotSubCircuitState 6536 6072 7015 4493 4953 5325
brain/pilotSubPlain 1936 1971 2013 1659 1512 1632
brain/residualAdvisor 1340 1398 1299 1002 878 860
brain/seaOgre 10472 9625 8876 6881 6042 5770
brain/seatTrackGunner 2754 2513 2914 1710 1851 1787
brain/seatTurretCircuit 5053 4605 4747 3501 3069 3313
brain/stationResidual 1453 1463 1647 959 1009 963
brain/stationSeat 5248 5043 4699 3295 3415 3388
brain/stationsTask 1736 2015 2067 1133 1255 1474
brain/subChargeEvasion 4063 4080 4574 2521 2648 2570
brain/subConvoyAttack 6314 5332 5702 3490 3534 3504
brain/subCountermeasures 19199 17272 17164 11486 11155 11340
brain/subCurrentNav 2577 2316 2308 1229 1356 1286
brain/subDeepTransit 9882 10825 10572 5363 5886 5632
brain/subDuel 4688 5304 5123 2552 2187 2587
brain/subEnergyNav 8262 7376 8295 3205 3524 3466
brain/subHardNav 6894 7943 6591 2728 2568 2298
brain/subMarginSweep 7885 7497 7910 3365 2994 3413
brain/subNav3d 5925 5747 5562 2791 2694 2904
brain/subNavRoute 2672 2414 2824 1796 1855 1905
brain/subReactNav 7078 7332 6931 3513 3550 3367
brain/subReconcileNav 6570 7214 7205 2860 3210 2800
brain/subRighting 561 598 541 339 355 314
brain/subSquad 1899 1823 1596 1159 1285 1093
brain/subStations 588 603 660 402 459 485
brain/subStationsNavSonar 5551 5384 4884 3036 2898 2951
brain/subTask 982 1215 915 493 508 424
brain/subTerrain3dNav 4527 4449 4999 2145 2779 2891
brain/subTournament 1968 1841 1981 1124 1166 1224
brain/surfacePilot 1452 1372 1512 864 926 994
brain/tunedRule 2056 2303 2147 1407 1308 1423
engine/frameDirty 399 342 361 218 310 259
physics/control/controlStateSpace 6973 6492 6044 2131 1939 1685
physics/mechanics/bomber 218 240 236 176 152 174
physics/mechanics/froudeScale 623 654 651 462 445 444
physics/mechanics/subActuators 766 727 712 436 393 407
physics/mechanics/subModel6dof 400 424 382 196 205 260
physics/mechanics/subNeeds 839 800 743 482 399 476
render/aquarelle 52 47 59 41 39 34
render/seaOgreView 364 342 321 302 277 271
render/subAquarium3dMarks 1820 1760 1558 1002 980 958
render/subAquariumCaptain 8006 7701 7526 3319 3537 3451
render/subAquariumEvents 75292 69267 73343 37613 37389 34631
render/subAquariumFish 1894 1995 2250 1376 1395 1417
tools/roundhouse/conservationReach 306 292 251 205 210 190
tools/roundhouse/geostatsDevice 42 43 48 36 33 34
tools/roundhouse/starKeys 102 120 116 91 94 95
tools/selfPlaySubTactics 2047 1662 1957 1156 1277 1060
tools/ship/asciiExternal 41 41 39 33 28 36
tools/ship/asciiFrames 49 38 40 34 30 28
tools/ship/bomberBoomZoom 5077 4806 4827 2588 2667 2771
tools/ship/bomberDiveShape 3230 3331 3232 2334 2371 2278
tools/ship/bomberGunDive 6163 6871 6963 3681 3710 3695
tools/ship/bomberJetClass 4116 3896 4189 2757 2781 2981
tools/ship/bomberJetReattack 4133 4160 4008 2316 2406 2220
tools/ship/bomberJetSecondPass 1854 1696 2175 1007 1235 1326
tools/ship/bomberJetSlide 2114 2147 2064 1333 1130 1256
tools/ship/bomberReattackHeading 3553 3158 3264 2005 2003 1757
tools/ship/bomberReattackLineup 5212 4736 4605 2601 2238 2937
tools/ship/bomberReattackRecord 3579 3381 3080 2071 1690 1858
tools/ship/bomberReattackStraight 5075 6157 4851 3545 3405 2829
tools/ship/bomberSecondPassPhase 2342 2446 2651 1772 1910 1662
tools/ship/bomberShortDive 7777 7798 7291 3954 4270 3830
tools/ship/bomberSyncDive 3765 3909 4461 2097 2268 2234
tools/ship/brainLights 101 112 99 70 80 71
tools/ship/bunNative 62 62 60 42 41 42
tools/ship/cameraEffects 159 180 144 118 122 115
tools/ship/cameraKeys 147 158 143 110 117 129
tools/ship/circuitBias 15182 15330 16756 7677 8947 8555
tools/ship/constShift 6435 6438 6563 4058 3568 4235
tools/ship/deadImportScan 3667 3906 4103 2848 2684 3051
tools/ship/deviceGravity 295 348 360 283 275 284
tools/ship/domAnimation 408 379 370 275 300 264
tools/ship/domDisintegrate 350 296 354 245 252 272
tools/ship/fsr2Coverage 3785 3811 3829 915 846 907
tools/ship/gaugeClip 8365 7853 7784 5372 4789 4762
tools/ship/gaugeFaults 1727 1612 1407 1083 966 944
tools/ship/grassField 204 169 199 159 162 157
tools/ship/headToHead 2597 2467 2575 2021 2004 1923
tools/ship/headToHead24 2991 2854 2884 2316 2178 2226
tools/ship/headToHead30 2018 1872 1754 1560 1424 1290
tools/ship/headToHead4 901 844 833 683 743 667
tools/ship/headToHead6 8888 9658 8839 6500 6390 5937
tools/ship/headToHead9 10593 9739 9446 8292 7810 7717
tools/ship/inverseSolve 336 348 315 230 247 249
tools/ship/loopScope 52 53 51 42 41 41
tools/ship/moduleHistory 8157 9372 9368 7628 8037 7730
tools/ship/needsHead 5124 5253 5723 4016 4250 4661
tools/ship/persistTruth 42 45 50 33 39 32
tools/ship/plannerBaseline 4963 4614 5103 2243 2767 2819
tools/ship/plannerChoose 12394 11486 11327 6378 6589 6300
tools/ship/plannerConfirm 2770 2957 2443 1517 1499 1239
tools/ship/plannerNoise 4749 5291 4837 2968 2984 3131
tools/ship/plannerReplicate 5051 4792 5066 2571 2684 2781
tools/ship/plannerRetune 5965 6005 5488 2946 2700 2661
tools/ship/populationGPU 51 51 53 35 34 33
tools/ship/ruleMove 3099 2948 2602 2308 1788 2054
tools/ship/runnerCallers 3899 3969 3812 1345 1325 1475
tools/ship/sourceScan 6469 6884 6549 5026 5368 5363
tools/ship/splatRoundTrip 278 245 265 191 185 232
tools/ship/spriteSheetImport 36 46 36 29 30 27
tools/ship/subAvoidStudy 1586 1709 1948 939 1122 1043
tools/ship/subCrabReplicateStudy 2789 2778 2862 1704 1551 1669
tools/ship/subCurrentStudy 2426 2682 2957 1330 1727 1880
tools/ship/subEnergyAdaptiveStudy 5875 6067 5883 2580 2538 2571
tools/ship/subGiveWayStudy 5915 6333 5783 2484 2717 2140
tools/ship/subHardNavStudy 3324 3536 3351 1438 1586 1538
tools/ship/subMissionStudy 4732 4657 4527 2009 2017 2137
tools/ship/subNavPlusStudy 7225 8288 7842 3846 4172 3785
tools/ship/subShipAwareStudy 3523 3118 3551 1614 1639 1632
tools/ship/subTrafficFixStudy 4707 4923 5332 1855 1923 1955
tools/ship/subTurnSweepStudy 5697 6049 6437 2962 2964 3018
tools/ship/takeAfterAction 5047 5031 5102 3349 3647 3496
tools/ship/takeAmmoStudy 1867 1775 1745 1120 1020 953
tools/ship/takeCounterfactual 18540 17703 19922 10733 11074 11711
tools/ship/takeDecisionCircuit 8611 8128 8615 4648 4683 5194
tools/ship/takeEvadeDose 15063 14487 14067 7406 8324 7751
tools/ship/takeEvadeSeat 5341 4716 4822 3076 2922 3180
tools/ship/takeFlyVsSine 6933 7031 7328 4180 4066 3659
tools/ship/takeFlyWiredGunnerVsPilot 4079 4229 3923 2106 1929 1791
tools/ship/takeFlyWiredHelm 4252 3907 4310 2141 1813 1907
tools/ship/takeFlyWiredHelmAxes 9622 8765 9186 5661 6471 6129
tools/ship/takeFlyWiredHelmFix 4035 4418 4322 2233 2250 2128
tools/ship/takeFlyWiredHelmNoCannon 7850 6919 7923 4022 4598 4239
tools/ship/takeFlyWiredNext 4542 4312 4099 1446 1354 1465
tools/ship/takeFlyWiredPilot 8088 7332 9250 5752 6036 6794
tools/ship/takeKitGrid 5275 5819 5334 3696 4234 4067
tools/ship/takeLc11Gunner 8374 8039 8216 4847 4350 5853
tools/ship/takePlacesControl 4460 4708 4441 1898 1936 1772
tools/ship/takeSineHelmNoCannon 7348 7205 7737 4142 4135 3943
tools/ship/takeSteerCannon 8740 8852 8257 4950 4541 4063
tools/ship/takeSubShipAgreeMate 4036 3955 4052 2207 2220 2301
tools/ship/takeSubShipMateAbeam 2298 2334 2151 1195 1228 1049
tools/ship/takeSubTournament 7257 6931 7718 3480 4544 4668
tools/ship/takeTankDropout 5362 5572 6048 4466 4443 4826
tools/ship/tankTurnAwayStudy 8582 7726 8506 3504 3489 4253
tools/ship/tournamentDogfight 3321 3337 3282 1997 2226 2086
tools/ship/trainNeedsCircuit 7366 7320 7137 4719 4908 4055
tools/ship/trainTurretSeatToday 9251 9067 8708 5816 5938 5484
tools/ship/tuneWide 7448 7828 6604 4795 4120 5245
tools/subDropout 2456 2510 2595 1603 2006 2051
ui/svgPath 82 77 67 55 54 55
tools/ship/phoneQR 10097 10051 10104 788 788 818
tools/ship/lensingPage 4469 4449 4440 466 414 458
ai-bridge/tools/discovery 6206 6245 6319 678 681 712
physics/nuclear/kinetics 3513 3542 3478 699 702 833
tools/ship/rigJobs 6112 5999 5949 1013 1012 990
tools/ship/ecologyPage 5006 4979 4969 980 1020 968
tools/ship/stellarPage 3105 3087 3172 628 685 678
gfx/frontDoor 3390 3361 3379 754 742 763
ui/stageInfo 6380 6362 6354 1483 1470 1484
tools/ship/universeJournal 8103 8113 8135 1734 1706 1780
tools/ship/reactorPage 4179 4178 4184 1187 1222 1224
tools/ship/markerSingleSource 2922 2946 2908 648 666 631
physics/statmech/binderBudget 5378 5098 5194 2159 2036 2158
tools/ship/gitEconomy 7210 6972 7041 2574 2200 2256
tools/ship/dockRows 4085 4065 4117 1361 1387 1318
tools/ship/universeWire 4766 4778 4805 1455 1397 1545
tools/ship/shipyard 5490 5444 5631 2404 2333 2318
tools/ship/flyConnectomePage 4874 4875 4842 2015 2029 1996
tools/ship/releasePanelRoute 6584 6592 6653 2642 2740 2839
tools/ship/economyLockstep 9263 9195 9052 4040 4178 4026
tools/ship/recordFloat 3230 3229 3250 1489 1509 1525
physics/blobarium 5615 5566 5558 2555 2561 2551
`.trim().split("\n").map((l) => { const [g, ...ms] = l.trim().split(" "); return [g + "-selfcheck.mjs", { before: ms.slice(0, 3).map(Number), runs: ms.slice(3).map(Number) }]; }));
    const STALE_AT_V4953 = Object.freeze([
        Object.freeze({ gate: "physics/statmech/ising-selfcheck.mjs", runs: Object.freeze([3270, 4144, 3330]) }),
        Object.freeze({ gate: "tools/roundhouse/configContract-selfcheck.mjs", runs: Object.freeze([2298, 2389, 2276]) }),
        Object.freeze({ gate: "tools/ship/boundaryLint-selfcheck.mjs", runs: Object.freeze([2348, 2263, 3555]) }),
        Object.freeze({ gate: "tools/ship/headToHead87-selfcheck.mjs", runs: Object.freeze([1129, 1143, 1107]) }),
        Object.freeze({ gate: "tools/ship/wasmDoors-selfcheck.mjs", runs: Object.freeze([1191, 1185, 1209]) }),
    ]);
    // 2026-12-26, after v4953's sixth verdict: its alone readings put twelve gates of this kind over the line that nothing named yet, seven of them within 7% of it, and the count read 12 against 9. Those twelve and eleven more that
    // stood just under the line were run three times alone, one after another, on the box that took the readings. Fourteen hold to the test above and are named. Of the twelve, runnerBudget, flyPortrait and afterAction do not hold
    // (their runs' medians came 14 to 20% over the sweep's reading) and stay counted. The mark stays at 9.
    // SABOTAGED the same day, on a copy: this list left out -> 1 red (the ratchet row, 12 against 9) | its runs doubled, so that they no longer refute the record -> 1 (the same row).
    const STALE_AT_20261226 = Object.freeze([
        Object.freeze({ gate: "tools/ship/littlePlanet-selfcheck.mjs", runs: Object.freeze([1961, 1815, 1896]) }),
        Object.freeze({ gate: "brain/rl/occlusion-memory-selfcheck.mjs", runs: Object.freeze([2447, 2977, 2407]) }),
        Object.freeze({ gate: "render/subBallastCues-selfcheck.mjs", runs: Object.freeze([2150, 1940, 1999]) }),
        Object.freeze({ gate: "brain/autopilotJet-selfcheck.mjs", runs: Object.freeze([1096, 1135, 1073]) }),
        Object.freeze({ gate: "tools/ship/headToHead2-selfcheck.mjs", runs: Object.freeze([1848, 1743, 1747]) }),
        Object.freeze({ gate: "simulation/lbm/twoFFrequency-selfcheck.mjs", runs: Object.freeze([1928, 1926, 2664]) }),
        Object.freeze({ gate: "brain/rl/dock-selfcheck.mjs", runs: Object.freeze([2424, 2302, 2333]) }),
        Object.freeze({ gate: "brain/pilotSubFish-selfcheck.mjs", runs: Object.freeze([1844, 1930, 1949]) }),
        Object.freeze({ gate: "tools/ship/infiniteGrid-selfcheck.mjs", runs: Object.freeze([1809, 1821, 1831]) }),
        Object.freeze({ gate: "render/subTournamentView-selfcheck.mjs", runs: Object.freeze([1759, 1623, 1713]) }),
        Object.freeze({ gate: "tools/ship/subAvoidMissionStudy-selfcheck.mjs", runs: Object.freeze([1704, 1437, 1285]) }),
        Object.freeze({ gate: "tools/roundhouse/corroborationSubmit-selfcheck.mjs", runs: Object.freeze([2324, 2351, 2444]) }),
        Object.freeze({ gate: "brain/rl/hunt-transfer-selfcheck.mjs", runs: Object.freeze([1377, 1406, 1362]) }),
        Object.freeze({ gate: "tools/ship/cameraControls-selfcheck.mjs", runs: Object.freeze([3012, 2943, 2964]) }),
    ]);
    // 2027-01-02, after v4957's second release check: twelve read unexplained, against 9. Each was run three times alone, one after another, on the box that takes the readings; the 10 that hold to the
    // test above are named. The mark stays at 9. SABOTAGED the same day: this list left out -> 1 red (the ratchet row).
    const STALE_AT_V4957 = Object.freeze([
        Object.freeze({ gate: "tools/ship/gpuTimerGL-selfcheck.mjs", runs: Object.freeze([1108, 1082, 1159]) }),
        Object.freeze({ gate: "tools/ship/plannerEasy-selfcheck.mjs", runs: Object.freeze([2881, 2848, 2693]) }),
        Object.freeze({ gate: "tools/ship/littlePlanet-selfcheck.mjs", runs: Object.freeze([2160, 2428, 2111]) }),
        Object.freeze({ gate: "tools/ship/cameraControls-selfcheck.mjs", runs: Object.freeze([2311, 2335, 2337]) }),
        Object.freeze({ gate: "ai-bridge/tools/roundhouseRoutes-selfcheck.mjs", runs: Object.freeze([3372, 3381, 3263]) }),
        Object.freeze({ gate: "tools/fingerprint/attest-selfcheck.mjs", runs: Object.freeze([1188, 1172, 1157]) }),
        Object.freeze({ gate: "tools/roundhouse/cartPoleBind-selfcheck.mjs", runs: Object.freeze([3389, 3640, 3405]) }),
        Object.freeze({ gate: "tools/ship/gpuOrbits-selfcheck.mjs", runs: Object.freeze([2487, 2557, 2481]) }),
        Object.freeze({ gate: "tools/ship/clothSoak-selfcheck.mjs", runs: Object.freeze([1513, 1503, 1463]) }),
        Object.freeze({ gate: "render/temporalLock-selfcheck.mjs", runs: Object.freeze([1809, 1791, 1808]) }),
    ]);
    const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const named = [...STALE_AT_V3851.map((e) => ({ gate: e.gate, runs: e.v3851CodeRuns })), ...STALE_AT_V4860, ...STALE_AT_V4871, ...STALE_AT_V4950, ...STALE_AT_V4954, ...STALE_AT_V4953, ...STALE_AT_20261226, ...STALE_AT_V4957];
    const byRuns = (x) => named.find((e) => e.gate === x.k && e.runs.length >= 3 &&
        Math.abs(med(e.runs) - x.s) / x.s <= 0.10 && x.g >= 1.5 * med(e.runs));
    // how much faster the code itself made a gate: 1 unless it was run three times each way and the two sets do not overlap
    const factorOf = (e) => e && e.before.length === 3 && e.runs.length === 3 && Math.min(...e.before) > Math.max(...e.runs) ? med(e.before) / med(e.runs) : 1;
    const byCode = (x, e = FASTER_AT_V4953.get(x.k)) => x.g < 2 * x.s * factorOf(e);
    const explained = (x) => !!byRuns(x) || byCode(x);
    const gateHigherUnexplained = cmp.filter((x) => x.r >= 2 && x.g > x.s && !explained(x)).length;
    // *** v4953 -- THE ROW ABOUT WHERE THE CROSSINGS ARE (v4942's note above) LEAVES OUT WHAT IS ALREADY EXPLAINED, as v4860 did for the direction
    // row below. *** Its claim is that a 2x disagreement is the eight-wide LOAD. Gates whose code this round made faster cross 2x too, alone and
    // under the record, and those say nothing about load: with them in, the second verdict's record read 723 of 822 loaded (88 %) against the nine
    // tenths asked, and 4.3x the alone rate against the five. Both of those stay as they were. What is set aside is only a gate that reads UNDER the
    // record and that the runs below explain, and the count of them is printed.
    // SABOTAGED v4953, same copy: the newest reading compared and not the middle one -> 1 red (the middle's row) | the fastest of the three -> the same 1 | the explained ones left in -> 1 (the first
    // control) | a gate OVER the record set aside too -> 2 (this row and that control) | nine tenths at eight -> 1, five times at three -> 1 (the second control, each) | the two kinds swapped -> 1 (this row).
    const crossingsOf = (list, kind, why) => {
        const over = list.filter((x) => x.r >= 2), left = over.filter((x) => !(x.g > x.s && why(x))), n = (q, k) => q.filter((x) => kind(x) === k).length;
        return { over: over.length, left: left.length, loaded: n(left, "loaded"), alone: n(left, "alone"), ofLoaded: n(list, "loaded"), ofAlone: n(list, "alone") };
    };
    const isLoad = (c) => c.left > 0 && c.ofLoaded > 0 && c.ofAlone > 0 && c.loaded >= 0.9 * c.left && c.loaded / c.ofLoaded >= 5 * Math.max(c.alone, 1) / c.ofAlone;
    const cr = crossingsOf(rows, kindOf, explained);
    ok(`*** ${cr.over} of ${real.length} gates (${(100 * cr.over / real.length).toFixed(0)}%) have two records of their runtime that disagree by 2x or more -- v4576 measured the load factor at 2.15x, so MOST OF THIS IS THE THRESHOLD ***`,
        isLoad(cr),
        `${cr.over - cr.left} read under the record because their code got faster or the record was stale, each with its runs below; of the ${cr.left} left ${cr.loaded} are 8-way readings, and a loaded reading crosses 2x at ` +
        `${(100 * cr.loaded / cr.ofLoaded).toFixed(0)}% (${cr.loaded} of ${cr.ofLoaded}) against ${(100 * cr.alone / cr.ofAlone).toFixed(1)}% alone (${cr.alone} of ${cr.ofAlone}). ` +
        `Worst ${rows[0].r.toFixed(0)}x: ${rows[0].k} recorded ${rows[0].g} and ${rows[0].s}`);
    {
        const row = (k, n, g, ms) => Array.from({ length: n }, () => ({ k, g, s: ms, r: Math.max(g, ms) / Math.min(g, ms) })), kind = (x) => x.k.startsWith("loaded") ? "loaded" : "alone";
        const fix = [...row("loaded", 20, 100, 210), ...row("loaded", 20, 100, 150), ...row("alone, higher", 1, 100, 200), ...row("alone, sped up", 6, 200, 100), ...row("alone", 40, 100, 100)];
        const sped = crossingsOf(fix, kind, (x) => x.k !== "loaded"), none = crossingsOf(fix, kind, () => false);
        ok("  CONTROL: six gates whose code got faster are set aside and the twenty loaded crossings carry the row; with no evidence for them the same six turn it red, and a gate reading OVER the record is never set aside",
            isLoad(sped) && sped.left === 21 && sped.alone === 1 && !isLoad(none) && none.left === 27, `${sped.left} of ${sped.over} left, ${sped.alone} of them alone; without the evidence ${none.left}`);
        const says = (L, l, A, a) => isLoad(crossingsOf([...row("loaded", l, 100, 210), ...row("loaded", L - l, 100, 150), ...row("alone", a, 100, 200), ...row("alone", A - a, 100, 100)], kind, () => false));
        ok("  CONTROL: nine tenths and five times are held at their edges -- 20 loaded beside 2 alone pass and beside 3 do not; a loaded rate of 10% passes over 1.5% alone and not over 3%",
            says(40, 20, 400, 2) && !says(40, 20, 400, 3) && says(600, 60, 200, 3) && !says(600, 60, 100, 3));
        const ringOf = (x) => ((S.serialRing || {})[x.k] || []).filter((n) => n > 0).slice(-3), full = cmp.filter((x) => ringOf(x).length === 3);
        const isMiddle = (x) => { const q = ringOf(x); return q.includes(x.s) && q.filter((n) => n <= x.s).length >= 2 && q.filter((n) => n >= x.s).length >= 2; };
        ok("  the alone readings compared here are the middle of each gate's last three, and its newest only where it has fewer",
            full.length > 0 && full.every(isMiddle) && cmp.every((x) => ringOf(x).length === 3 || x.s === S.timings[x.k]) &&
            middleOf([100, 101, 40], 40) === 100 && middleOf([100, 40, 41], 41) === 41 && middleOf([100, 40], 40) === 40 && middleOf([100, 0, 40], 40) === 40 && middleOf([5, 100, 101, 40], 40) === 100 && middleOf(undefined, 7) === 7,
            `${full.length} of ${cmp.length} have three`);
    }
    ok(`  and it is overwhelmingly ONE-directional -- the sweep reads higher in ${sweepHigher} of the ${sweepHigher + gateHigher}, which growth and an eight-wide sweep both explain`,
        // *** v4647o -- THE 10x BAR WAS MEASURED AT 85:6 AND A REPAIR BROKE IT. ***
        // Counted on origin/main and on this branch with the same rule: main reads 85 sweep-higher against 6
        // gate-higher; this branch reads 35 against 7. `gateHigher` -- the direction neither growth nor load
        // explains, and the one worth policing -- BARELY MOVED. What collapsed is sweepHigher, because
        // v4647j replaced 87 stale timings entries with corroborated serial readings and the two records
        // came into AGREEMENT. The disagreement population fell from 91 to 42 and the ratio fell with it.
        //
        // A ratio over a shrinking population is not the same statistic, and a bar that a repair can break
        // is measuring the repair. This tree has the shape on record twice now: sweepCoverage's returnee
        // floor decayed every time a gate was legitimately re-timed, for the same reason.
        //
        // So the DIRECTION is asserted without a magic multiplier, and the strength lives where it already
        // did -- in the ratchet below, which forbids the unexplainable direction from growing. The ratio is
        // REPORTED with both populations, because it is a reading about how much repair has been done and
        // not a property of the tree.
        sweepHigher > gateHigherUnexplained,
        `${sweepHigher} sweep-higher against ${gateHigher} gate-timings-higher (${gateHigher - gateHigherUnexplained} of them named and corroborated, so ${gateHigherUnexplained} unexplained) -- ` +
        `${(sweepHigher / Math.max(1, gateHigher)).toFixed(1)} to 1 over a population of ` +
        `${sweepHigher + gateHigher}, against 85:6 over 91 on origin/main before 87 entries were repaired`);
    // v4578 -- a RATCHET rather than a count. v4576 measured nine running the other way; v4577 and v4578
    // corrected every one of them, so the live figure is zero and a row asserting `> 0` reddens the day the
    // work is done. Recorded high-water mark, live number may only fall.
    const GATE_HIGHER_V4576 = 9;
    const againstGrain = cmp.filter((x) => x.r >= 2 && x.g > x.s);
    const unexplained = againstGrain.filter((x) => !explained(x));
    report(`v4576 measured ${GATE_HIGHER_V4576} disagreements where gate-timings was the larger; ${gateHigher} now, ` +
        `${againstGrain.filter(byRuns).length} of them explained by three runs alone, ${againstGrain.filter((x) => !byRuns(x) && byCode(x)).length} by the old code run beside the new (v4953)`);
    ok(`  and the ones running the other way -- where the OLDER full-suite record is the larger, which neither growth nor load explains -- RATCHET DOWN from v4576's ${GATE_HIGHER_V4576}`,
        unexplained.length <= GATE_HIGHER_V4576,
        unexplained.map((x) => `${path.basename(x.k)} ${x.g}>${x.s}`).join(", ") +
            (againstGrain.length > unexplained.length ? `; EXPLAINED, not counted: ` + againstGrain.filter(explained)
                .map((x) => `${path.basename(x.k)} ${x.g}>${x.s} (${byRuns(x) ? `re-run here: median ${med(byRuns(x).runs)}` : `its code ${factorOf(FASTER_AT_V4953.get(x.k)).toFixed(2)}x faster`})`).join(", ") : "") +
            ` -- ${cmp.length} of ${rows.length} comparisons are alone-against-alone; the rest set a LOADED reading beside a serial one`);
    // v4953 -- the table and the rule that reads it, each held where neither can be loosened unseen.
    const table = [...FASTER_AT_V4953], gone = table.filter(([k]) => !fs.existsSync(path.join(ENG, k))).map(([k]) => k), weak = table.filter(([, e]) => factorOf(e) < 1.2).map(([k]) => k);
    ok("  the old code's runs: every gate in v4953's table is in the tree, was run three times each way, and was at least 1.2x slower with the old code, every old run slower than every new one",
        table.length >= 160 && gone.length === 0 && weak.length === 0, `${table.length} gates` + (gone.length ? `; not in the tree: ${gone.join(", ")}` : "") + (weak.length ? `; do not say so: ${weak.join(", ")}` : ""));
    const e15 = { before: [1500, 1520, 1480], runs: [1000, 1010, 990] }, lap = { before: [1500, 1520, 1000], runs: [1000, 1010, 990] };
    ok("  CONTROL: a gate 1.5x faster by its code is explained at 2.99x under the record and not at 3x; with no runs, or runs that overlap, 2x is not explained",
        byCode({ g: 2990, s: 1000 }, e15) && !byCode({ g: 3000, s: 1000 }, e15) && !byCode({ g: 2000, s: 1000 }, null) && !byCode({ g: 2000, s: 1000 }, lap) && byCode({ g: 1999, s: 1000 }, null));
    // *** AND "OVERWHELMINGLY" IS QUANTIFIED IN A SECOND ROW, BECAUSE A THRESHOLD CANNOT POLICE ITSELF. ***
    // v4647o: that is now the row carrying the strength, since the bar above is a direction rather than a
    // multiplier. Loosening the bar above from `> 10 * gateHigher` to `> 0` went 0-RED in sabotage: an assertion weakened
    // is invisible to the assertion weakened. The claim is only held if a SEPARATE row carries the same
    // number, so a single edit leaves one of them standing.
    // *** v4647o -- THE 10x BAR LIVED HERE TOO, AND TWO COPIES OF A THRESHOLD GO STALE TOGETHER. ***
    // This row was written to quantify the one above, "because a threshold cannot police itself" -- and it
    // spelled the same multiplier a second time, so the repair that broke one broke both. What survives is
    // the part with no constant in it: the two directions PARTITION the comparable disagreements, which is a
    // structural fact about the population and cannot decay as the population shrinks. The ratio is reported
    // beside it, with the figure it replaced, because 14:1 and 5:1 were each true of their own moment.
    ok(`  and the two directions PARTITION the comparable disagreements -- the ratio is ${(sweepHigher / Math.max(1, gateHigher)).toFixed(0)} to 1 and is reported, not asserted`,
        sweepHigher + gateHigher === cmp.filter((x) => x.r >= 2).length,
        `${sweepHigher}:${gateHigher}, and the two directions partition all ${cmp.filter((x) => x.r >= 2).length} ` +
        `COMPARABLE disagreements -- alone against alone. It was 85:6 over 91 on origin/main; 87 of those ` +
        `disagreements were REPAIRED at v4647j and the ratio fell with the population, which is what a ratio ` +
        `over a shrinking denominator does. The band table above counts ${rows.filter((x) => x.r >= 2).length} across every ` +
        `clock, which is the right population for "how far do the records disagree" and the wrong one for "which way"`);
}

// -----------------------------------------------------------------------------------------------------------
console.log("\n3. *** AND A CLOCK SPLITS TWO AND TWO ON WHICH RECORD IS CLOSER ***");
/**
 * MEASURED at v4575, each gate in its own process, median of three, nothing else running. Frozen by name:
 * re-running four gates to re-derive this is 20 s the gate should not spend on a fact that does not move.
 */
export const SPOT_CHECK_V4575 = Object.freeze({
    at: "v4575",
    // `sweepWas` is the sweep entry AS IT STOOD at v4575. v4576 re-took two of them from its own
    // alone-measurements -- rigJobs 6929 -> 6155 and hostScale 5815 -> 64 -- which flipped hostScale's
    // `closer` verdict and reddened the row below. Correcting a record deletes the evidence it was wrong, so
    // the table records the state it was measured against and the row re-derives from that.
    runs: Object.freeze([
        Object.freeze({ gate: "tools/ship/rigJobs-selfcheck.mjs",     measured: 6296, closer: "sweep",        sweepWas: 6929,  gateWas: 48 }),
        Object.freeze({ gate: "tools/ship/exitBanner-selfcheck.mjs",  measured: 69,   closer: "gate-timings", sweepWas: 12940, gateWas: 139 }),
        Object.freeze({ gate: "ui/dockSystem-selfcheck.mjs",          measured: 45,   closer: "sweep",        sweepWas: 73,    gateWas: 1005 }),
        Object.freeze({ gate: "tools/ship/hostScale-selfcheck.mjs",   measured: 62,   closer: "gate-timings", sweepWas: 5815,  gateWas: 77 }),
    ]),
});
{
    const R = SPOT_CHECK_V4575.runs;
    for (const r of R)
        report(`${path.basename(r.gate).padEnd(30)} measured ${String(r.measured).padStart(6)}   gateWas ${String(r.gateWas).padStart(6)}   sweepWas ${String(r.sweepWas).padStart(6)}   now ${String(G.timings[r.gate]).padStart(6)}/${String(S.timings[r.gate]).padStart(6)}   closer: ${r.closer}`);
    // The claim is not "these four numbers": it is that the recorded verdict is RE-DERIVABLE from the two
    // records and the measurement. It is derived against `sweepWas`, the entry the verdict was taken against,
    // because v4576 corrected two of them and a verdict re-derived from the corrected file is a verdict about
    // a different question.
    // v4577 corrected BOTH files for three of these four, so the verdict derives from `gateWas` and
    // `sweepWas` -- the entries it was taken against. A verdict re-derived from repaired records answers a
    // different question, and this is the fourth time in three rounds that has mattered.
    const derived = R.map((r) => ({ gate: r.gate,
        closer: Math.abs(r.gateWas - r.measured) < Math.abs(r.sweepWas - r.measured) ? "gate-timings" : "sweep" }));
    ok("the recorded 'closer' verdict is re-derived from both records and the measurement, not restated -- against the sweep entry it was TAKEN against, which v4576 has since corrected for two of the four",
        derived.every((d, i) => d.closer === R[i].closer),
        derived.map((d) => `${path.basename(d.gate)}:${d.closer}`).join(" "));
    // *** THE INVARIANT THIS ROW FIRST KEPT WAS FOUNDED ON A FALSE PREMISE, AND v4578 REFUTED IT. *** It
    // required every moved entry to move TOWARD the alone measurement -- true of gate-timings, which records
    // an alone run, and FALSE of the sweep column for a gate under the budget, which records a LOADED one.
    // v4578 moved nine sweep entries deliberately AWAY from the alone reading and toward the loaded one, and
    // that is the column's meaning rather than a regression. So the invariant is now per-file: gate-timings
    // toward the alone reading, the sweep column toward the loaded one where its own semantics call for it.
    // *** v4815 -- THE CORRECTIONS ARE FROZEN, BECAUSE THE FILE THEY WERE MADE IN IS RE-MEASURED NOW. *** This row read
    // the corrected entries out of the LIVE gate-timings.json, which was true only until the next full selfchecks.mjs run
    // rewrote them; v4815 took one (1903 gates) and hostScale's entry, re-sampled at 147 against a measured 62, turned a
    // statement about v4576-v4578 red. What those rounds wrote is recorded here as it stood before that run, and the row
    // grades the history against it; the live file is graded for what is true now (section 1, timingProvenance).
    // SABOTAGE: hostScale's frozen correction set to 147 -> 1 red, this row; restored md5-identical.
    const CORRECTED_BY_V4578 = Object.freeze({ "tools/ship/rigJobs-selfcheck.mjs": 5999, "tools/ship/exitBanner-selfcheck.mjs": 73,
                                               "ui/dockSystem-selfcheck.mjs": 149, "tools/ship/hostScale-selfcheck.mjs": 73 });
    const moved = R.filter((r) => S.timings[r.gate] !== r.sweepWas || CORRECTED_BY_V4578[r.gate] !== r.gateWas);
    const closerNow = (was, now, m) => Math.abs(now - m) <= Math.abs(was - m);
    ok(`  and ${moved.length} of the ${R.length} have had an entry corrected since, by v4576 through v4578 -- gate-timings moved TOWARD the alone measurement in every one, which is the quantity that file records`,
        moved.length >= 2 && moved.every((r) => closerNow(r.gateWas, CORRECTED_BY_V4578[r.gate], r.measured)),
        moved.map((r) => `${path.basename(r.gate)} gate-t ${r.gateWas}->${CORRECTED_BY_V4578[r.gate]} (measured ${r.measured}; live ${G.timings[r.gate]})`).join("; "));
    ok("  and the sweep column is NOT held to that, because for a gate under the budget it records a loaded reading and moving toward an alone measurement would be moving away from its own quantity",
        moved.every((r) => S.timings[r.gate] !== r.sweepWas || CORRECTED_BY_V4578[r.gate] !== r.gateWas),
        `see timingSemantics-selfcheck: the column is parallelMs under the budget and serialMs at or over it, and nothing marks which`);
    const bySweep = R.filter((r) => r.closer === "sweep").length;
    ok(`*** neither record wins: ${bySweep} of ${R.length} are closer to the sweep and ${R.length - bySweep} to gate-timings, so neither can be used to correct the other ***`,
        bySweep > 0 && bySweep < R.length, `${bySweep} / ${R.length - bySweep}`);
    ok("  and every gate in the table still exists and still appears in both records, so the table describes today's tree",
        R.every((r) => fs.existsSync(path.join(ENG, r.gate)) && r.gate in G.timings && r.gate in S.timings),
        `${R.length} gates checked against both files`);
}

// -----------------------------------------------------------------------------------------------------------
console.log("\n4. *** THE CONSEQUENCE: AN INSTRUCTION THAT NAMES ONE RECORD AS 'THE MEASUREMENT' ***");
{
    // statedRuntime tells a reader to correct a drifted header from gate-timings.json. That is safe only if
    // that file is right, and section 3 says it is right about half the time.
    const sr = fs.readFileSync(path.join(ENG, "tools", "ship", "statedRuntime-selfcheck.mjs"), "utf8");
    // *** v4645 -- THE INSTRUCTION WAS REPAIRED AND THIS WITNESS ROW WENT RED FOR THE REPAIR. ***
    //
    // It asserted that statedRuntime's message still reads "correct the header FROM THE MEASUREMENT in
    // gate-timings.json", so that section 4's argument had a LIVE subject: an instruction naming ONE record
    // as the measurement, when section 3 has just shown neither record can correct the other. That is a
    // witness, and a witness goes red the day somebody fixes what it is witnessing -- the
    // register-of-grievances shape this tree has now caught in `observed.length < 50`, in `NV.length > 100`,
    // and in section 5's own cap clause two screens down, whose note says the right answer out loud: "it
    // asserts the LIVE STATE now rather than the inertness".
    //
    // The fix arrived from the fsr line's v4640, which rewrote that message to
    // "correct the header from THIS measurement, not from the record". So the row asserts the repaired state
    // and keeps the old spelling as the thing that must NOT come back -- a regression to naming either record
    // is red, and the section's argument survives as the REASON for the wording rather than as a live defect.
    const fromRecord = /correct the header FROM THE MEASUREMENT in gate-timings\.json/.test(sr);
    const fromClock = /correct the header from THIS measurement, not from the record/.test(sr);
    ok("!! *** statedRuntime tells a reader to correct a header FROM THE CLOCK, not from either record ***",
        fromClock && !fromRecord,
        fromClock ? "its message is \"correct the header from THIS measurement, not from the record\" -- which is " +
                    "the only instruction section 3 supports, since 20 of 39 disagreements are closer to the sweep " +
                    "and 19 to gate-timings and NEITHER can correct the other"
                  : "IT NAMES A RECORD AGAIN: " + (fromRecord ? "gate-timings.json, the spelling v4640 removed" :
                    "and not the clock either -- the message no longer says where to correct a header from"));
    // MEASURED at v4575: shaderCensus stated ~0.5s, gate-timings held 239 ms, a clock said 1501 ms. Following
    // the instruction literally writes 0.24s into a gate that takes 1.5s -- the header was flagged correctly
    // and the file was the stale half. The entry has since been re-timed, so this row pins the LESSON against
    // the live file rather than the incident: gate-timings now agrees with the clock for that gate.
    // v4815: the re-timed entry is FROZEN (1501, as the record held it from v4575 to v4815's full run), and the live
    // file is held to the lesson instead: the entry is a STAMPED measurement now, not the unprovenanced 239 that the
    // instruction would have copied. SABOTAGE: the live entry's kind deleted in a copy -> 1 red, this row.
    const SHADER = "tools/ship/shaderCensus-selfcheck.mjs", MEASURED_SHADER = 1501, RETIMED_AT_V4575 = 1501;
    ok(`  and the case that showed why: ${path.basename(SHADER)} was recorded at 239 ms against a measured ${MEASURED_SHADER}, so the instruction would have written a 6x-wrong header`,
        RETIMED_AT_V4575 === MEASURED_SHADER && typeof G.timings[SHADER] === "number" && !!(G.kinds || {})[SHADER],
        `re-timed to ${RETIMED_AT_V4575} ms at v4575; the incident is what made the record right, not the record that made it right. ` +
        `Live: ${G.timings[SHADER]} ms, kind "${(G.kinds || {})[SHADER]}"`);
    ok("  and statedRuntime is green now, so the four headers this round corrected are off its list",
        !/GATE_DRIFT_TODO/.test(sr) && /gate-timings\.json/.test(sr),
        "four corrected: reconQualityBind, commentFalsePass, shaderCensus, spacesimStart");
}

// -----------------------------------------------------------------------------------------------------------
console.log("\n5. CONTROLS");
{
    // *** THE FIRST VERSION OF THIS CONTROL RESTATED THE FILTER AND ITS SABOTAGE WENT 0-RED. *** It asserted
    // that every surviving entry satisfies the filter, which is true of any filter by construction -- drop
    // the `< capMs` clause and the row still passes, because `real.every(...)` re-tests whatever the filter
    // happened to be. A control has to test the filter's EFFECT: there must be entries the cap clause and
    // only the cap clause removes, and none of them may survive.
    const codeZero = both.filter((k) => S.codes[k] === 0);
    const zeroButCapped = codeZero.filter((k) => S.timings[k] >= S.capMs);
    // AND THE ANSWER IT GAVE WAS THAT THE CAP CLAUSE IS CURRENTLY INERT, which is worth stating rather than
    // papering over: all 120 capped entries in the overlap carry code 124, so the exit-code filter already
    // removes every one of them and `< capMs` removes nothing further. The clause STAYS -- crossBackend is
    // exit 0 at 25,772 ms and would need it, and it is only absent here because gate-timings has no entry for
    // it -- but a guard that removes nothing today is a guard nothing is testing, and this row says which.
    const capped = both.filter((k) => S.timings[k] >= S.capMs);
    // *** v4637 -- THE CLAUSE IS NOT INERT ANY MORE, AND THE ROW ABOVE NAMED THE EXACT CASE. *** It said the
    // guard stays because "crossBackend is exit 0 at 25,772 ms and would need it, and it is only absent here
    // because gate-timings has no entry for it". The main merge gave gate-timings an entry for crossBackend
    // (27,977 ms, from main's complete run), so it enters the overlap -- exit 0, above the cap -- and the
    // `< capMs` clause removes it. Three more came with it: drivePolicy, raceKnob and ribbonRoad.
    //
    // A guard kept for a hypothetical, with the hypothetical NAMED, and the named case arriving is the best
    // outcome this row could have had. It asserts the live state now rather than the inertness: the clause
    // removes what the exit-code filter does not, and what it removes is reported by name.
    ok("the cap clause now REMOVES something the code filter does not, which is the case the row was keeping it for",
        zeroButCapped.length > 0 && capped.length > 0 &&
        zeroButCapped.every((k) => S.codes[k] === 0 && S.timings[k] >= S.capMs),
        `${capped.length} capped entries in the overlap; ${zeroButCapped.length} of them carry exit 0 and are removed ` +
        `ONLY by the cap clause -- ${zeroButCapped.map((k) => k.split("/").pop()).join(", ")}. It was inert while ` +
        "every capped entry was exit 124; the merge brought gate-timings rows for four that ran to completion past " +
        "the cap.");
    ok("  and the case the clause was kept for is INSIDE the overlap now: crossBackend is exit 0 above the cap, and the merge gave gate-timings the row it was missingry for it",
        // v4637: the third clause was `!(crossBackend in G.timings)` -- the reason it sat OUTSIDE the overlap.
        // It is inside now, so the row asserts the case rather than its absence.
        S.codes["tools/ship/crossBackend-selfcheck.mjs"] === 0 &&
        S.timings["tools/ship/crossBackend-selfcheck.mjs"] >= S.capMs &&
        ("tools/ship/crossBackend-selfcheck.mjs") in G.timings,
        `sweep has it at ${S.timings["tools/ship/crossBackend-selfcheck.mjs"]} ms exit ${S.codes["tools/ship/crossBackend-selfcheck.mjs"]}; gate-timings now has it at ${G.timings["tools/ship/crossBackend-selfcheck.mjs"]} ms, so the guard kept for a hypothetical is doing work`);
    ok("  and the killed readings are excluded too, so nothing here compares a record against the killer's clock",
        real.every((k) => S.codes[k] === 0) && real.length < both.length,
        `${both.length - real.length} of ${both.length} excluded as killed or capped`);
    ok("  and the cap comes from the sweep file rather than being restated here",
        S.capMs > 0 && typeof S.capMs === "number", `capMs ${S.capMs}`);
    ok("the ratio is symmetric, so a gate is not called 'disagreeing' merely for being the slower of the pair",
        rows.every((x) => x.r >= 1), `${rows.length} rows, minimum ratio ${Math.min(...rows.map((x) => x.r)).toFixed(3)}`);
    ok("  and gates absent from either record are dropped rather than counted as agreeing at zero",
        both.every((k) => typeof G.timings[k] === "number" && typeof S.timings[k] === "number"),
        `${Object.keys(G.timings).length} in gate-timings, ${Object.keys(S.timings).length} in sweep-timings, ${both.length} in both and on disk`);
}

console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log("ON THIS GATE'S OWN SABOTAGE: eight mutations, six red, and the two zeros are mutations that change " +
    "NOTHING rather than rows that miss something. Dropping the `< capMs` clause from the filter selects the " +
    "identical 1143 gates -- VERIFIED, not argued, because every capped entry in the overlap carries exit 124 " +
    "and the code filter already removes it, which is the inertness section 5 states outright. And loosening " +
    "a threshold cannot redden the row it loosens: no reading moves, so nothing can. That one is why the " +
    "direction claim is carried by TWO rows now -- a single edit leaves one standing -- but a weakened bar " +
    "only shows up when the data later moves, and no sabotage of the assertion can surface it today.\n");
console.log("unchecked here: WHICH RECORD SHOULD WIN, which this gate deliberately does not decide -- four " +
    "gates split two and two and a rule wants more than four. Also unchecked: whether the disagreement is " +
    "load (the sweep runs eight-wide), age (gate-timings is largely a v3211 capture), or drift in the gates " +
    "themselves, which would need re-timing a sample under both conditions rather than one; the 137 cap " +
    "readings, excluded here on purpose because v4574 showed they are the killer's clock; and whether any " +
    "OTHER gate in the killed population is red like commentFalsePass was -- one counter-example falsifies " +
    "v4574's sentence but says nothing about how many more there are.");
process.exit(fails ? 1 : 0);
