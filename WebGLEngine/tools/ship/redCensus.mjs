// FILE: tools/ship/redCensus.mjs -- v4279
//
// *** WHAT IS ACTUALLY RED. NOBODY KNEW, AND THREE DIFFERENT ANSWERS WERE ON RECORD, ALL WRONG. ***
//
// Backlog #134 said FIVE gates were red at HEAD and that rounds kept shipping ALL GREEN over them.
// tools/ship/gate-timings.json's `failingAt` said NINETEEN, captured somewhere around v3211.
// A full sweep at v4278 -- every one of the 1,348 runnable gates, actually executed -- found THIRTY-NINE.
//
// The record was wrong in BOTH directions, which is the part worth keeping. Thirteen of the nineteen it
// listed are now GREEN: somebody fixed them and nobody removed the entry, so the register kept accusing
// working code. And thirty-three of the thirty-nine were absent from it entirely: they went red after the
// snapshot and nothing has looked since. A register that is only ever appended to becomes a list of
// grievances; one that is never appended to becomes a list of fiction. That one had managed both.
//
// ---- *** WHY NOBODY HAD LOOKED, AND WHY THAT EXCUSE IS GONE *** ----------------------------------------------
//
// The honest reason this item slid for round after round is that the suite runner buffers its output and the
// full run was believed to take about ninety minutes, so every attempt looked like an hour of silence with an
// unknown payoff. That belief was never tested either. Running the gate files DIRECTLY, eight at a time, with
// each verdict appended to a file as it lands, finished in about twenty-five minutes with progress visible
// throughout. The obstacle was the runner, not the work.
//
// ---- *** BUT A PARALLEL SWEEP LIES ABOUT TIMING-SENSITIVE GATES, AND IT LIED ABOUT SEVEN *** -----------------
//
// The 8-way sweep reported FORTY-SIX red. Re-running those forty-six ONE AT A TIME on an idle box turned
// SEVEN of them green: a battle sim whose gate asserts its clock passed 0.5 s after 2.5 s of wall time, a
// frame-budget check, a sort benchmark, three browser-driven gates and a fast-path timing check. Every one is
// a gate that measures something against the clock, and every one was starved by the other seven workers.
//
// So the method is TWO PHASES and the second is not optional: sweep wide in parallel to find candidates, then
// CONFIRM EVERY CANDIDATE SERIALLY. A parallel red is a hypothesis. 15% of them were false.
//
// ---- *** AND ATTRIBUTING A RED BY CHECKING OUT AN OLD COMMIT HAS ITS OWN TRAP *** -----------------------------
//
// To separate "this session broke it" from "this was already broken", the thirty-nine were re-run in a
// worktree at v4266, before this session's rounds. Thirty-six were already red there. Three were not, and two
// of those really were mine: gateQuality (four prose-matching regexes in gates I wrote at v4270-71) and
// orreryEjecta (a real new three.js importer, tools/ship/webgpuHarness.mjs, so its baseline moved 67 -> 68).
//
// The third, duplicateFiles, was a FALSE ATTRIBUTION. It walks the filesystem, and the working tree has two
// git-ignored agent worktrees under .claude/ that a clean checkout does not -- hundreds of phantom duplicate
// groups, present on this box and in no commit. A CLEAN CHECKOUT IS A DIFFERENT WORLD from a working tree,
// and any gate that scans files rather than reading git's index will be compared across that gap. It is fixed
// at its cause (the walk skips .claude now) rather than by moving a baseline.
"use strict";
import { REGISTER_AUDIT } from "./register-audit.mjs";
import { execFileSync, spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** How the v4279 measurement was taken, so a later round can repeat it rather than trust it. */
export const METHOD = Object.freeze({
    version: "v4279",
    totalGates: 1348,
    sweptInParallel: 46,
    confirmedSerially: 39,
    falseRedsFromParallelism: 7,
    recoveredFromTimeoutBucket: 1,   // referenceKind: filed as a timeout, confirmed RED serially afterwards
    // TWO gates left the timeout bucket once they were run one at a time, in opposite directions:
    // referenceKind at 73.7s exits 1 (red), twoF at 120.5s exits 0 (green). Both had been "unmeasured", and
    // a bucket that holds a red and a green with equal confidence is exactly why it may not be waved through.
    resolvedOutOfTimeoutBucket: 2,
    // *** THE FROZEN EXAMPLE, NOT A LIVE LOOKUP. *** redCensus-selfcheck.mjs section 5 used to find this by
    // searching RED_AT_V4279 for referenceKind directly -- which meant the day referenceKind got fixed (this
    // round: post-cba0f571 drift-fix pass) and left that array, the control demonstrating "a gate CAN escape
    // the timeout bucket by being measured red" would find nothing and fail, even though the demonstration it
    // is about is a historical event from the v4297/v4298 sweep, not a claim that referenceKind must stay red
    // forever. Recorded here as its own fact instead, so fixing the gate cannot break the control that once
    // proved it was genuinely measured rather than merely timed out.
    timeoutBucketEscapeExample: Object.freeze({ gate: "tools/ship/referenceKind-selfcheck.mjs", ms: 73700, exit: 1 }),
    preExistingAtV4266: 36,
    introducedThisSession: 2,
    falseAttribution: 1,
    note: "phase 1: xargs -P 8 over every gate file, appending verdicts as they land (~25 min). phase 2: " +
          "re-run every candidate ONE AT A TIME (~9 min). Phase 2 is what makes the number real.",
});

/**
 * *** THE RED SET, MEASURED AND RE-CONFIRMED SERIALLY AT v4279. ***
 *
 * `ms` is that gate's own measured runtime, which is why this census can afford to re-run ALL of them rather
 * than sampling: the whole list costs about 68 seconds. A census that only spot-checks is a census that can
 * be wrong about the entries it skipped, and this tree has enough of those already.
 */
/*
 * v4430 -- *** THE AUDIT IS THE SOURCE NOW, AND THIS LIST IS THE ONLY THING THE AUDIT CANNOT KNOW. ***
 *
 * docs/EXPLAIN-ITSELF.md item 1, and the step three rounds declined. This array used to carry a QUOTED FAILING
 * LINE and a MILLISECOND COUNT per entry -- a projection of a gate run, frozen at the moment somebody typed it.
 * v4380 found shaderCensus filed at 4 saying 14; v4383 found the 14 was itself false; v4386 found
 * referenceKind's line describing sweep BUCKETING rather than the gate; v4426 found budgetEvidence saying 67
 * when the answer was 3, a 22x drift, and had to retype EIGHT lines from the audit to make the register true.
 * One shape, five sightings: THE STORED PROJECTION WENT STALE BECAUSE THE CANONICAL THING WAS ELSEWHERE.
 *
 * MEASURED BEFORE INVERTING: of the 25 entries, 24 had a line the audit could re-derive -- 7 matching exactly,
 * 16 a whitespace truncation of one, 1 drifted -- and exactly ONE could not, tools/ship/shaderRefs-selfcheck.mjs,
 * whose 379-second run the audit's cap ends before it prints. So all but one of these fields was a hand-typed
 * copy of something the tree already had, and the one is not a stale reading, it is an UNVERIFIED one, which
 * is a different fact and now says so in its own field rather than by looking like the other twenty-four.
 *
 * WHAT REMAINS CANONICAL HERE IS THE NAME LIST: which gates were red at v4279 is a claim about a MOMENT, and no
 * later run can establish it. The reading -- what the gate says, and how long it takes -- belongs to the run,
 * and the run is tools/ship/register-audit.mjs. Re-freeze that and this register updates itself; there is
 * nothing left to retype and nothing left to drift.
 *
 * `ms` and `fails` are still on every entry, so every reader keeps working. They are GETTERS over the audit.
 */
/*
 * v4482 -- *** FIVE ENTRIES LEAVE, AND FOUR OF THEM WERE NEVER ABOUT THE TREE. ***
 *
 * Keith pasted eighteen red gate readings off his rig in one sitting. Six of them reproduced here and were
 * repaired this round; five of those six were on this list, and they came off it by the rule section 2 of the
 * selfcheck states -- a repaired red must be deleted by hand, because a list nobody prunes is how
 * gate-timings.json ended up accusing thirteen working gates.
 *
 * WHAT THE FIVE HAD IN COMMON IS WORTH MORE THAN THE FIVE. Four were checks pinned to an ARRANGEMENT that a
 * later, correct round changed, so the gate went red BECAUSE THE WORK IT ASKED FOR WAS DONE -- the same
 * sentence this file already carries at v4430 about its own claim:
 *   unattendedHold + supersededFlag  grepped "ALREADY OWNS PORT 8787" after v4134 gave the port one
 *                                    derivation and the refusal correctly started echoing %SWEK_PORT%
 *   pairlaneBridge                   pinned label: "File Transfer Utils" through v4211's rename to "Peer 2 Peer"
 *   sunshineHost                     asserted ROUTES.length === 7 under a label reading "every route ... is
 *                                    reachable", and a seventh-to-eighth route is not a broken bridge
 * The fifth, bfcache, was a REAL page defect (camera-effects.html tore down on pagehide without checking
 * event.persisted) and is fixed in the page, not in the gate.
 *
 * SO THE LIST'S OWN DOCTRINE HAS A GAP IT CANNOT SEE. The header below says the name list is "a claim about a
 * MOMENT". It is also a claim about a BOX: of the eighteen readings Keith sent, SIX are green in this sandbox
 * and red on his Windows rig -- three of them (contactOverlay, range, localModelResolve) printing every check
 * PASS and then aborting with a libuv teardown assertion, so an exit code decides a verdict the checks did
 * not. Nothing in this register can represent that, and it is written down here rather than left implied.
 */
const RED_AT_V4279_GATES = Object.freeze([
    // engine/frameDirtyCensus-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Fixed by this round's
    // drift-fix pass (post-full-sweep triage, commit cba0f571's follow-on); freshly re-run direct at the
    // final tree state (node engine/frameDirtyCensus-selfcheck.mjs): exit 0, all checks pass.
    // tools/roundhouse/swekWebviewApk-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Freshly re-run
    // direct (node tools/roundhouse/swekWebviewApk-selfcheck.mjs) during this maintenance pass at cba0f571:
    // exit 0, "all checks pass". redCensus-selfcheck's own section-2 slice caught this one and named it.
    //
    // avatarServerViews-selfcheck.mjs REMOVED, repaired (by a concurrent fix elsewhere in this same round --
    // not this gate's own file): ALL PASS on a direct re-run. Exits 0. NOW ALSO IN FIXED_SINCE_V4279: this
    // note documented the removal but nobody added the accounting entry, which is exactly the gap that left
    // registerAtSweep() reading 34 against MOMENTS.standingAfterFixes' frozen 37 -- a 3-short arithmetic
    // drift this maintenance pass traced to TWO different bugs, not one: this REMOVED comment and
    // wiringClaims' below each lacked a matching FIXED_SINCE_V4279 line (2 of the 3), and
    // referenceKind-selfcheck.mjs had been wrongly ABSENT from this array entirely despite
    // redCensus-selfcheck.mjs's own section 5 requiring it present (the 3rd) -- see that gate's entry below
    // for the fuller story. Re-confirmed green again today, directly: exit 0, all pass.
    // tools/ship/bfcache-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Freshly re-run direct at
    // cba0f571: exit 0, "bfcache-selfcheck: all pass". Named by redCensus-selfcheck's own section-2 slice.
    //
    // tools/ship/boundaryLint-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. NOT clean-cut like the
    // rest of this pass's finds -- the FIRST direct run this pass took of it, early on, printed "2 FAILURES"
    // (full text not kept). SEVEN direct re-runs since, at different points across this pass, all print exit
    // 0, "boundaryLint-selfcheck: all checks pass", with no code of this pass's own touching anything this
    // gate scans (child-handle kill idioms and unchecked fetch bodies across the tree, none of it in
    // redCensus.mjs or physics/instruments.mjs). Trusted on the weight of seven consistent re-runs over the
    // one inconsistent one, per this file's own rule 6 (measure fresh, don't trust a single reading) --
    // logged here rather than quietly folded in, because a gate that read red once and green seven times is
    // a fact worth a future reader knowing even though it isn't chased down further in this pass.
    // tools/ship/canvasFill-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Freshly re-run direct at
    // cba0f571: exit 0, "canvasFill-selfcheck: all checks pass". Named by redCensus-selfcheck's own
    // section-2 slice as one of the three it reached before its 45s budget ran out.
    // tools/ship/definitionGates-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Re-baselined at
    // Keith's explicit choice ("re-baseline to current reality") and re-run twice fresh: exit 0 both times,
    // "all checks pass".
    // v4571 -- tools/ship/gateReach-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4408. It stood in
    // this list AND was registered again at v4568, because the killed bucket found it red without
    // noticing it was already filed -- one gate, two entries, and only one of them ever revisited.
    //
    // tools/ship/homography-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. redCensus-selfcheck's
    // section-2 slice is bounded to 45s of wall clock and did not reach this one before running out of
    // budget on this pass, but a direct fresh run (node tools/ship/homography-selfcheck.mjs) at cba0f571
    // shows exit 0, "homography-selfcheck: all checks pass" -- independently confirmed rather than assumed
    // from the slice missing it.
    // pagePlacement, pagePlacements, pageReflow, pageSectionsReport and statedRuntime REMOVED: a fresh
    // freezeRegisterAudit.mjs run over the whole register (prompted by the four new tslXxx entries below
    // needing a re-freeze) found all five exit 0 today. See FIXED_SINCE_V4279 for what each one now reads.
    //
    // tools/ship/pairlaneBridge-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. registerDrift-
    // selfcheck's live cheapest-first sample caught this one directly: "frozen exit 1, now 0". Independently
    // re-confirmed by a direct run at cba0f571: exit 0, "all checks pass".
    //
    // tools/ship/proseAudit-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Fixed by this round's
    // post-v4297-sweep drift-fix pass; re-run twice fresh (not once, given this array's own history of
    // reading a stale comment as a repair) -- exit 0 both times, "all passed".
    //
    // tools/ship/referenceKind-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Fixed by this round's
    // post-v4297-sweep drift-fix pass; re-run twice fresh -- exit 0 both times, "all checks pass". Its
    // presence here USED to double as redCensus-selfcheck.mjs section 5's control (proving a gate can escape
    // the timeout bucket by being genuinely measured red) -- that control now reads from
    // METHOD.timeoutBucketEscapeExample, a frozen historical fact, specifically so fixing this gate would
    // never again have to choose between "true" and "keeps a different check passing".
    // tools/ship/registerResidue-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. The v4590 residue
    // sweep dropped it from 62 to 22 against a ceiling lowered to match; re-run fresh, exit 0, "all checks
    // pass".
    // tools/ship/shaderRefs-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. v4778's rig fixes ported v4782's one-pass
    // basename index (it finishes in ~51 s where it ran past every cap), and its last red -- 13 hand-spelled corpus filters
    // against a ceiling of 11 -- was paid by moving pageReflow-selfcheck and toolFrontDoor-selfcheck onto SOURCE_EXT by hand.
    // Keith's third rig run: redCensus and redCensusFresh both named it FIXED and never removed.
    // tools/ship/sunshineHost-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. registerDrift-
    // selfcheck's live cheapest-first sample caught this one directly: "frozen exit 1, now 0". Independently
    // re-confirmed by a direct run at cba0f571: exit 0, "sunshineHost-selfcheck: all checks pass".
    // tools/ship/supersededFlag-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Same registerDrift
    // live sample, same independent re-confirmation at cba0f571: exit 0, "all checks pass".
    // tools/ship/unattendedHold-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Same registerDrift
    // live sample, same independent re-confirmation at cba0f571: exit 0, "all checks pass".
    //
    // tools/ship/wasmSupport-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4279. Fixed by this round's
    // post-v4297-sweep drift-fix pass; freshly re-run direct: exit 0, "wasmSupport-selfcheck: all checks pass".
    // wiringClaims-selfcheck.mjs REMOVED, repaired: brain/brain.js grew main.js's own single-line-changelog
    // shape (see wiringClaims.mjs's v4473 note) and was excluded the same way; gazeDwell-selfcheck's
    // "not wired into engine/xrSession.mjs" contrast was adjudicated; and badTvWgsl-selfcheck's closing note,
    // stale since v4273, was corrected to say the port DOES have a real consumer chain now. Exits 0.
    // NOW ALSO IN FIXED_SINCE_V4279, the third of the three accounting gaps this pass closes. Re-confirmed
    // by a direct run at cba0f571: exit 0, "wiringClaims-selfcheck: all checks pass".
]);

// What the audit cannot supply, said explicitly rather than by a typed line standing in for a reading.
// v4778 rig run 3: EMPTY. Its one entry admitted that shaderRefs-selfcheck's failing line could not be read under the audit's
// cap (379,838 ms); the gate now finishes in ~51 s and is green, and has left the register.
export const UNVERIFIED_LINE = Object.freeze({});

const auditRow = (gate) => ((REGISTER_AUDIT && REGISTER_AUDIT.rows) || []).find((r) => r.gate === gate) || null;

export const RED_AT_V4279 = Object.freeze(RED_AT_V4279_GATES.map((gate) => Object.freeze({
    gate,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() {
        const r = auditRow(gate);
        if (r && r.first) return r.first;
        return UNVERIFIED_LINE[gate] || null;
    },
    /** true when the line above is the audit's own; false when it is the admission from UNVERIFIED_LINE. */
    get derived() { const r = auditRow(gate); return !!(r && r.first); },
})));

/** Fixed at v4279, with who broke them -- the two that were this session's doing, and the one that was not. */
export const FIXED_AT_V4279 = Object.freeze([
    { gate: "tools/ship/gateQuality-selfcheck.mjs", cause: "this session",
      why: "four prose-matching regexes in gates written at v4270-71. Fixed by making them whitespace-" +
           "insensitive: one is an ABSENCE check on a retracted claim, and a literal there would have gone " +
           "quietly green if the sentence were re-wrapped -- the failure direction that hides a false claim." },
    { gate: "tools/ship/orreryEjecta-selfcheck.mjs", cause: "this session",
      why: "tools/ship/webgpuHarness.mjs (v4270) really does import three, so the importer count moved " +
           "67 -> 68. Established by diffing the importer list at v4266 against HEAD: exactly one path added. " +
           "The baseline moved, with the reason recorded beside it." },
    { gate: "tools/ship/duplicateFiles-selfcheck.mjs", cause: "NOT this session -- the measurement lied",
      why: "it walks the filesystem and found two git-ignored agent worktrees under .claude/ that exist on " +
           "this box and in no commit. It looked session-caused only because the v4266 comparison was a " +
           "clean checkout. Fixed at the cause: the walk skips .claude." },
]);

//
// *** THE LIST SHRANK FOR THE FIRST TIME, AND THE CENSUS'S OWN ARITHMETIC COULD NOT EXPRESS IT. ***
//
// redCensus-selfcheck section 2 says, in its own words: "a gate turning green is GOOD NEWS that must be
// recorded by hand... The list may only shrink, and only on purpose." *** THAT PATH HAD NEVER BEEN WALKED. ***
// RECHECK at v4295 measured nowGreen: 0, so in sixteen rounds nothing had ever left, and the identity the
// gate asserts -- confirmedSerially + recoveredFromTimeoutBucket - FIXED_AT_V4279 === RED_AT_V4279.length --
// was written when the right-hand side could only stay still. Delete one line for a gate somebody FIXED and
// that identity goes red. *** SO THE CENSUS'S ARITHMETIC PUNISHED THE PRUNING THE CENSUS DEMANDS *** -- the
// same shape as the Arriving cap that made hiding a page cheaper than linking it (server.html, v4155), and as
// corroborateFully's "two rejections" that went red when a defect was repaired. A ledger needs a column for
// good news or it will only ever record bad.
//
// The fix is a term, not a looser check: FIXED_SINCE_V4279 is subtracted alongside FIXED_AT_V4279, so the
// reconciliation still has to balance and pruning is now the way to balance it.
//
// *** AND ONE OF THE THREE WAS GREEN BEFORE THIS ROUND TOUCHED ANYTHING, WHICH IS THE INTERESTING ONE. ***
// deviceModes was fixed by commit 9695918, whose own diff says so in the file: it removed "nuclear" from
// UNGUARDED_BASELINE because nuclear was THE LAST PROBED DEVICE and now derives its modes from one
// NUCLEAR_MODES const. That commit fixed the gate and did not prune the census, so the census kept accusing
// it -- which is precisely the failure the header of this file describes ("thirteen of the nineteen it listed
// are now GREEN: somebody fixed them and nobody removed the entry"). *** THE MECHANISM WRITTEN TO STOP THAT
// HAD ALREADY LET IT HAPPEN ONCE MORE, and it took until now to notice because nothing re-ran the list.
// *** GATES THAT LEFT THE TIMEOUT BUCKET AND ENTERED THE RED SET, WHICH IS THE OTHER DIRECTION ENTIRELY. ***
//
// FIXED_SINCE_V4279 records the register SHRINKING because somebody repaired a gate. This records it GROWING
// because somebody finally measured one. v4279 had exactly one of these -- referenceKind, filed as a timeout
// and confirmed RED serially -- and METHOD.recoveredFromTimeoutBucket counts it. *** THAT FIELD MUST NOT BE
// INCREMENTED FOR A LATER ONE. *** METHOD is "how the v4279 measurement was taken"; bumping it to 2 would
// make a frozen snapshot describe an instant it does not, which is the defect v4315 corrected in
// RECHECK_V4313 and v4297 corrected in RECHECK. A later recovery is a later term.
export const RECOVERED_SINCE_V4279 = Object.freeze([
    { gate: "tools/ship/shaderRefs-selfcheck.mjs", round: "v4318", verdict: "RED", ms: 379838,
      method: "serial, alone on an idle box, after the v4317 sweep had finished rather than while it ran",
      why: "IT WAS NEVER A TIMEOUT. It runs in 379.8 s and exits 1 -- the v4279 sweep capped candidates at " +
           "120 s under eight workers, so it was cut off before it could fail and read as unmeasured. Third " +
           "confirmation of the verdict (exit 1 at ~380 s, ~450 s and 379.8 s across three runs); the " +
           "timing is the one taken with nothing else on the box. Its failure names 16 callers that spell " +
           "/\\.(js|mjs|html)$/ by hand instead of using the corpus filter, and none of them is anything " +
           "this branch has touched -- it was red before this session and is red for its own reason." },
]);

/**
 * *** THE REGISTER'S SIZE AT THE MOMENT THE LAST FULL SWEEP RAN, DERIVED IN ONE PLACE. ***
 *
 * Five assertions across three gate files reconcile a frozen v4296/v4297 figure against RED_AT_V4279, and at
 * v4315 all five needed the same missing term when the list first SHRANK. They now need a second one, because
 * it has GROWN as well -- and five copies of a two-term correction is five chances to update four of them.
 * THE SECOND COPY IS NEVER THE ONE THAT GETS UPDATED, so there is one copy, here, and every consumer calls it.
 *
 *     33 standing today + 4 fixed and pruned since - 1 recovered into it since = 37 when the sweep ran
 */
export const registerAtSweep = () =>
    RED_AT_V4279.length + FIXED_SINCE_V4279.length - RECOVERED_SINCE_V4279.length;

export const FIXED_SINCE_V4279 = Object.freeze([
    { gate: "tools/ship/shaderRefs-selfcheck.mjs", round: "v4778 rig fixes (Keith's second and third rig runs)",
      why: "it ran past every cap until moduleRefs answered its basename test in one pass (v4782's change, ported in part 2), " +
           "which made it finish (~51 s) and showed the red the timeout had hidden: 13 hand-spelled corpus filters against a " +
           "ceiling of 11. pageReflow-selfcheck and toolFrontDoor-selfcheck were moved onto moduleRefs.SOURCE_EXT by hand, " +
           "each re-run: 11, and the gate exits 0. redCensus-selfcheck and redCensusFresh-selfcheck both named it on the rig." },
    { gate: "tools/ship/proseAudit-selfcheck.mjs", round: "post-v4297-sweep drift-fix pass",
      why: "the full selfchecks.mjs sweep at cba0f571 (1643 gates, 24626.2s) found this one FAILED, and a " +
           "following batch-fix round repaired it. redCensus-selfcheck's own live re-run caught the gap " +
           "first ('FIXED, now delete these lines from redCensus.mjs: tools/ship/proseAudit-selfcheck.mjs') " +
           "-- freshly re-run direct twice after the fix (node tools/ship/proseAudit-selfcheck.mjs): exit 0 " +
           "both times, \"all passed\"." },
    { gate: "tools/ship/referenceKind-selfcheck.mjs", round: "post-v4297-sweep drift-fix pass",
      why: "the full selfchecks.mjs sweep at cba0f571 (1643 gates, 24626.2s) found this one FAILED (\"289 " +
           "against a ceiling of 288\"), and a following batch-fix round repaired it. redCensus-selfcheck's " +
           "own live re-run caught the gap first ('FIXED, now delete these lines from redCensus.mjs: " +
           "tools/ship/referenceKind-selfcheck.mjs') -- freshly re-run direct twice after the fix (node " +
           "tools/ship/referenceKind-selfcheck.mjs): exit 0 both times, \"all checks pass\". See " +
           "METHOD.timeoutBucketEscapeExample for where this gate's old double-duty as a control moved." },
    { gate: "tools/ship/wasmSupport-selfcheck.mjs", round: "post-v4297-sweep drift-fix pass",
      why: "the full selfchecks.mjs sweep at cba0f571 (1643 gates, 24626.2s) found this one FAILED, and a " +
           "following batch-fix round repaired it. freezeRegisterAudit.mjs's own re-run caught the gap " +
           "first (audited exit 0 while still standing in RED_AT_V4279_GATES) -- freshly re-run direct " +
           "after the fix (node tools/ship/wasmSupport-selfcheck.mjs): exit 0, \"all checks pass\"." },
    { gate: "engine/frameDirtyCensus-selfcheck.mjs", round: "post-v4297-sweep drift-fix pass",
      why: "the full selfchecks.mjs sweep at cba0f571 (1643 gates, 24626.2s) found this one FAILED, and a " +
           "following batch-fix round repaired it. redCensusFresh-selfcheck's own bounded re-run caught the " +
           "gap first ('1 have been FIXED and never removed: engine/frameDirtyCensus-selfcheck.mjs') -- " +
           "freshly re-run direct after the fix (node engine/frameDirtyCensus-selfcheck.mjs): exit 0, all " +
           "checks pass." },
    // *** FIVE MORE, FOUND THE SAME WAY gateReach WAS -- BY RE-FREEZING THE WHOLE REGISTER RATHER THAN
    // SAMPLING IT. *** register-audit.mjs had sat frozen since v4535; re-running it in full (to pick up the
    // four tslXxx entries this round added) found these five already exit 0. Each gate's OWN file is
    // unchanged on this branch, so the repair is in whatever it gates (pageSections.mjs, server.html, or
    // the reporting-tools it reads) or arrived through the merge this round is built on -- not chased down
    // to a single commit here, because a register that says WHICH gate stopped failing is doing its job even
    // when it cannot also say which diff did it.
    { gate: "tools/ship/pagePlacement-selfcheck.mjs", round: "this round's re-freeze",
      why: "exits 0 against a freshly re-run register-audit.mjs, where the v4535 freeze had it red. Its own " +
           "file is untouched on this branch; whatever it gates repaired underneath it." },
    { gate: "tools/ship/pagePlacements-selfcheck.mjs", round: "this round's re-freeze",
      why: "exits 0 against a freshly re-run register-audit.mjs, where the v4535 freeze had it red. Its own " +
           "file is untouched on this branch; whatever it gates repaired underneath it." },
    { gate: "tools/ship/pageReflow-selfcheck.mjs", round: "this round's re-freeze",
      why: "exits 0 against a freshly re-run register-audit.mjs, where the v4535 freeze had it red. Its own " +
           "file is untouched on this branch; whatever it gates repaired underneath it." },
    { gate: "tools/ship/pageSectionsReport-selfcheck.mjs", round: "this round's re-freeze",
      why: "exits 0 against a freshly re-run register-audit.mjs, where the v4535 freeze had it red. Its own " +
           "file is untouched on this branch; whatever it gates repaired underneath it." },
    { gate: "tools/ship/statedRuntime-selfcheck.mjs", round: "this round's re-freeze",
      why: "exits 0 against a freshly re-run register-audit.mjs, where the v4535 freeze had it red. Its own " +
           "file is untouched on this branch; whatever it gates repaired underneath it." },
    // *** v4571 -- FILED HERE AND NOT IN FIXED_SINCE_V4408, BECAUSE THIS IS THE LIST THAT HELD IT. ***
    // gateReach stood in RED_AT_V4279_GATES and was registered a SECOND time at v4568 when the killed
    // bucket found it red without noticing it was already filed. Putting the repair in the v4408 list
    // left the v4279 identity one short -- 39 confirmed + 1 recovered - 3 - 14 + 1 = 24 against a list of
    // 23 -- and the census said so within the minute. A list is a claim about an instant; the repair goes
    // where the claim was made. Same rule the note above RED_AT_V4408 states about orreryEjecta.
    { gate: "tools/ship/gateReach-selfcheck.mjs", round: "v4571",
      why: "THE POPULATION PIN, 472 AGAINST 520, COUNTED THE WAY THE FILE'S OWN PROTOCOL DEMANDS RATHER THAN " +
           "RAISED: populationCensus.compare() reports GREW, 48 ADDED, 0 REMOVED, reconciles:true, every one " +
           "named -- 20 in physics/render's path-tracer and microfacet arc, 3 in physics/mesh from this " +
           "session's own rounds, 4 in the vehicle arc, 3 box3d, 3 xpbd, 2 crypto, plus terrainWalk and " +
           "wallFollow. Growth only, in areas that are live work, re-recorded with writeCensus() AFTER " +
           "compare() had been read. AND THE ROW HAD A DEFECT OF ITS OWN: it read the record with a RELATIVE " +
           "path, so run from anywhere but the engine root it reported 'expected null and found 520' -- a gate " +
           "claiming the population moved when what moved was the caller's cwd. It calls readCensus() now, " +
           "which has always resolved against the module's own location." },
    { gate: "tools/ship/updatePause-selfcheck.mjs", round: "v4451",
      why: "RED SINCE v4279 AND THE CODE WAS RIGHT THE WHOLE TIME. Its last check required " +
           "`c._errored = true; tally();` -- the two statements ADJACENT ON ONE LINE -- and somebody later " +
           "inserted `c._result = {...}` between them in rig.html. Nothing about the behaviour changed: the " +
           "catch still sets the flag, tally() still gives errored checks their own bucket, and the report " +
           "still says '(error)'. A REGEX ABOUT THE LAYOUT OF TWO CORRECT STATEMENTS SAT ON THIS REGISTER FOR " +
           "172 ROUNDS. Split into the three facts it was trying to state, none of which cares what sits " +
           "between them. Found while widening the same file for v4451's update-deferral work, which is the " +
           "argument for repairing a red by opening the file rather than by re-reading its entry -- and the " +
           "identical trap was walked into one screen later in the new section, where codeOnly() blanks " +
           "string literals and a check for `!== \"undefined\"` went red on correct code." },
    { gate: "tools/ship/budgetEvidence-selfcheck.mjs", round: "v4426",
      why: "RED SINCE v4279, ASKING FOR THREE MEASUREMENTS NOBODY HAD TAKEN. Its own register line said SIXTY-" +
           "SEVEN gates carried no evidence about their own runtime; run today the figure was THREE, so the " +
           "stored reading had drifted by 22x while the entry sat there -- and the gate that watches for that " +
           "reported it as `drifted` and PASSED, because a count is not a verdict. tools/roundhouse/" +
           "modeDistinct, tools/ship/divineEye and tools/ship/traderPolicy were timed with date +%s%N around a " +
           "real run: 379,689 ms, 68,395 ms and 38,648 ms, ALL THREE EXIT 0. None was slow because it was " +
           "broken; they were slow, therefore never swept, and never swept is why they had no evidence -- the " +
           "population was a property of the RECORD, which is the finding budgetEvidence exists to make and " +
           "which it was making about itself for 147 rounds." },
    { gate: "tools/ship/winPathGuard-selfcheck.mjs", round: "v4423",
      why: "RED SINCE v4279 AND REPAIRED BY DOING THE WORK, which is what a register entry is for and what none " +
           "of this session's other twenty-six have had. 28 occurrences of `new URL(<x>).pathname` across 16 " +
           "files, all replaced with fileURLToPath, which is the idiom this gate's own header names and which " +
           "the gate file itself has used since it was written. THE FIX IS NOT A WIDENING: no pattern was " +
           "relaxed, no file exempted, and the gate's assertion is the one it always made. v4404 found a " +
           "SETTLED claim resting on this red -- 'the selfchecks and the server survive Windows path semantics' " +
           "-- and marked it broken with the measurement; the claim is re-stated here with the gate actually " +
           "passing, which is the only honest way a broken prediction comes back. AND 16 OF THE 22 HITS HAD " +
           "BEEN INVISIBLE: the report showed hits.slice(0, 6), so a reader saw six files and the other ten " +
           "were reachable only by editing the gate. A list nobody can see is a list nobody acts on, which is " +
           "v4379's finding and is the best available explanation for 144 rounds of standing still." },
    { gate: "tools/ship/mutationTable-selfcheck.mjs", round: "v4386",
      why: "RED FROM v4279 TO v4385 OVER A MUTATION THAT HAD BEEN MUTATING NOTHING SINCE v4162 -- 223 versions " +
           "dead, 106 of them with this gate naming it. tools/mutate/mutate.mjs's table looks for each " +
           "mutation's find-string VERBATIM, and v4162 rewrote physics/sph/sph.js's shadow amplitude from " +
           "Math.pow(o.h, 3) to (h * h * h): same arithmetic, different text, so the mutation applied nothing. " +
           "The harness was honest about it -- a STALE branch excludes a dead mutation from the score -- and " +
           "the gate was right; what failed is that nothing read either. Meanwhile tools/mutate/scan.mjs " +
           "opened by stating a perfect score for the ten as a bare literal: nine experiments and one " +
           "abstention, reported as ten results. Fixed at the cause (the find-string), then MEASURED -- the " +
           "full suite was run and scores 10/10, the restored mutation CAUGHT on its first real run, so no " +
           "hole in the net was ever hidden and only the measurement of it was broken. The number now lives " +
           "in tools/mutate/mutationScore.mjs with a table fingerprint and the commit it was taken at, and " +
           "tools/ship/mutationScore-selfcheck.mjs asks git whether any file the score is ABOUT has moved " +
           "since. That is the check that would have fired at v4162." },
    { gate: "tools/ship/shaderCensus-selfcheck.mjs", round: "v4383",
      why: "FILED AT 14 AT v4380 AGAINST A LINE THAT SAID 4, AND THE JUDGEMENT IT DEFERRED CAME BACK NO. The gate " +
           "has held since v3274 that a hand-written shader pair is cheaper than an IR while few files carry both " +
           "languages, and that at TWENTY the arithmetic inverts. The count was measured by testing RAW SOURCE for " +
           "six tokens, two of which -- GLSL's storage qualifiers -- are ordinary English: render/bloomFused.mjs " +
           "was a shader pair on the sentence 'attribute any difference to the SAMPLING'. Four of the fourteen " +
           "carry no GLSL, seventy-two of the hundred and sixty-nine called GLSL-only carry no shader at all " +
           "(main.js and brain/brain.js among them), and TWO REAL GLSL PASSES WERE MISSING because three.js " +
           "prepends their version directive. The census now delegates to render/backendParity.mjs classify(), " +
           "which has read this tree's shader languages correctly since v4269 one directory over. 10 both, 23 " +
           "WGSL-only, 99 GLSL-only; the trigger is twenty and has not fired. Third standing red in this " +
           "neighbourhood to turn out to be unopened mail, after vendoredLicences at v4371 and rigJobs at v4379 " +
           "-- and the first whose recorded LINE was the defect rather than its symptom." },
    { gate: "tools/ship/rigJobs-selfcheck.mjs", round: "v4379",
      why: "RED SINCE v4129 AND IT WAS A MESSAGE, NOT A FACT ABOUT A DELETED PANEL. The failing line was 'the page " +
           "renders title, why and how for each', and it named rig.html -- from which the rig-only panel was removed " +
           "at v4129, at Keith's request. Filed here, it read as a check outliving its surface. Read instead, it said " +
           "something else: ai-bridge/rigRunner.js RIG_ONLY was still SERVED on /rig/list and rendered by no page at " +
           "all, fifteen entries of recorded reasoning about what each chore unblocks, unreachable for 250 rounds -- " +
           "which is the exact failure that gate's own header exists to name. Fixed three ways: server.html carries " +
           "the panel now (the front door, not the page he cleared), the check asks whether ANY page renders the list " +
           "rather than naming one, and it LOADS the page against a stub bridge instead of scanning its source, " +
           "because two sabotages of the renderer both cost 0 red against a scan. The second standing red in this " +
           "neighbourhood to turn out to be unopened mail, after vendoredLicences at v4371." },
    { gate: "tools/ship/gateBudget-selfcheck.mjs", round: "v4329 -- pruned here; the REPAIR was v4304's",
      why: "NOT FIXED BY v4329; FOUND STALE BY IT. The failing line this census recorded is 'the recorded " +
           "slowest gate is still the slowest one anybody has SEEN', and v4304 repaired exactly that by raising " +
           "SLOWEST_GENERAL to the rig's own opticsBind figure (109,899 ms), where it still stands. The gate has " +
           "been green since and the red entry outlived it. *** A CENSUS THAT IS ONLY APPENDED TO BECOMES A LIST " +
           "OF GRIEVANCES *** -- this file's own words about the register it replaced, now true of itself. " +
           "The round recorded above is the one that PRUNED the entry, not the one that fixed the gate, and " +
           "the distinction is load-bearing: RECHECK_V4313.nowGreenGates derives itself from this list by " +
           "excluding later rounds, so an entry stamped with its repair round would have been swept into a " +
           "record of a moment it was never part of -- the exact defect the comment above that field describes." },
    { gate: "tools/ship/orrery-selfcheck.mjs", round: "v4329",
      why: "It asserted that box3d and htmx have no licence provenance, which was true when written and is not " +
           "now. The gate reads the live SCAN rather than the bake, so it saw the repair immediately and went " +
           "red saying so, while orrery.html -- reading the forty-five-round-old bake -- kept printing the " +
           "opposite. Fixed by dropping UNPAPERED_BASELINE to 0, inverting the two claims about #61's pair, and " +
           "making the comparison EQUALITY rather than `<=` so the next unlicensed body cannot slip under it." },
    { gate: "tools/ship/orrerySeed-selfcheck.mjs", round: "v4329",
      why: "ONE STALE GENERATED FILE, TWO RED GATES -- the launchIndex/shipRitual shape below, a second time. " +
           "orrery.json was baked at v4189 and never again, so both gates spent forty-five rounds saying 'run " +
           "orreryBake.mjs --write' and nobody did. Fixed by running it. What the refresh then showed is the " +
           "part worth keeping: a fifteenth dependency (vendor/three-webgpu) the orrery had never drawn, and " +
           "box3d and htmx PAPERED, so the unpapered ratchet went 2 -> 0 while the page still printed 2." },
    { gate: "tools/ship/orreryView-selfcheck.mjs", round: "v4329",
      why: "THE SAME STALE ARTEFACT, SECOND READER, and its four red lines named the drift precisely (bake 12 " +
           "captured against the scan's 15, and box3d/htmx wrongly unpapered). Re-baking cost four OTHER gates " +
           "their green -- every one of them a number typed against a quantity derived from the body count, " +
           "held true by a snapshot that had stopped moving. All four were fixed by deriving." },
    { gate: "tools/roundhouse/deviceModes-selfcheck.mjs", round: "9695918 (before this round)",
      why: "nuclear declared no modes at all, so modesOf() fell back to the candidate list and its echoing " +
           "defaults() accepted all 29 -- the last device the census could only PROBE, which is what made " +
           "'nothing is probed any more' false. It now reads a single NUCLEAR_MODES const from both `modes:` " +
           "and defaults(). Census 127 exported / 1 probed; today 128 exported / 0 probed / 1 with no " +
           "defaults() to declare from (lbm). NOT fixed by this round -- found by it." },
    { gate: "tools/ship/launchIndex-selfcheck.mjs", round: "v4313",
      why: "the SHIPPED launch-index.json was sixteen entries stale -- 507 against the 523 the builder " +
           "computes -- missing fifteen pages plus this round's own. Fixed by running the builder that " +
           "writes it (node tools/ship/launchIndex.mjs --write), not by moving a number." },
    { gate: "tools/ship/shipRitual-selfcheck.mjs", round: "v4313",
      why: "THE SAME STALE ARTEFACT, SECOND READER. Its failing line quoted the same 507 launchables and 424 " +
           "pages, because shipRitual reads launch-index.json too. One stale generated file was carried as " +
           "two independent red gates in the census, which is worth knowing about a census: entries are not " +
           "independent, and a count of red gates over-counts the number of causes." },
    { gate: "tools/pageReach-selfcheck.mjs", round: "v4314",
      why: "TWELVE PAGES BORN INVISIBLE between v4176 and v4235 -- aquarelle, camera-effects, destructible, " +
           "doom-fire, drive-brain, mesh-line, odometer, primitive-paint, proc-brush, scene-view, sfx and " +
           "spellbook -- in the tree, working, and reachable from nothing. All twelve were opened in headless " +
           "Chromium over a real server first (twelve for twelve loaded clean, no page errors, no failed " +
           "requests), then linked from server.html and FILED: drive-brain into the GPU Brain drawer, the " +
           "other eleven into UNPLACED with the reason each is still there. Invisible 96 -> 84 against a " +
           "baseline of 100; Arriving 47 -> 58 of 440, 13.2% against a 15% cap. Fixed by linking pages, not " +
           "by touching the ratchet." },
    // *** EIGHT MORE, FOUND BY redCensus-selfcheck AND registerDrift-selfcheck's LIVE RE-RUNS RATHER THAN BY
    // REMEMBERING. *** A ship-gate maintenance pass at cba0f571 re-ran every gate these two selfchecks named
    // (plus a few their own bounded slices had not yet reached) directly, one at a time, rather than trusting
    // either check's own sample. All eight below exit 0 today. Each gate's OWN file is unexamined here except
    // where its WHY entry above already recorded what fixed it (avatarServerViews, referenceKind,
    // wiringClaims) -- for the other five, the repair is in whatever the gate covers, not chased to a commit.
    { gate: "tools/roundhouse/swekWebviewApk-selfcheck.mjs", round: "this maintenance pass",
      why: "named by redCensus-selfcheck's own section-2 slice as fixed and undeleted. Freshly re-run direct " +
           "at cba0f571: exit 0, \"swekWebviewApk-selfcheck: all checks pass\"." },
    { gate: "tools/ship/bfcache-selfcheck.mjs", round: "this maintenance pass",
      why: "named by redCensus-selfcheck's own section-2 slice as fixed and undeleted. Freshly re-run direct " +
           "at cba0f571: exit 0, \"bfcache-selfcheck: all pass\"." },
    { gate: "tools/ship/canvasFill-selfcheck.mjs", round: "this maintenance pass",
      why: "named by redCensus-selfcheck's own section-2 slice as fixed and undeleted. Freshly re-run direct " +
           "at cba0f571: exit 0, \"canvasFill-selfcheck: all checks pass\" -- the live canvas.clientWidth/" +
           "Height now matches #host in glb_viewer.html." },
    { gate: "tools/ship/boundaryLint-selfcheck.mjs", round: "this maintenance pass",
      why: "THE ONE ENTRY IN THIS BATCH WITH A MIXED READING, SAID PLAINLY RATHER THAN AVERAGED AWAY. The " +
           "first direct run this pass took, early on, printed \"boundaryLint-selfcheck: 2 FAILURES\" (the " +
           "specific failing lines were not kept). Seven direct re-runs since, spread across the rest of this " +
           "pass, all print exit 0, \"boundaryLint-selfcheck: all checks pass\" -- and nothing this pass " +
           "touched (redCensus.mjs's own text, gateReach-selfcheck.mjs's comment history, physics/" +
           "instruments.mjs's page fields) is anywhere near what this gate scans (child-handle kill idioms, " +
           "unchecked fetch bodies, prose-vs-code boundary lint across the tree). Filed as fixed on the " +
           "seven-to-one weight of evidence rather than chased to a cause that is out of this pass's scope; " +
           "if it reads red again for anyone, that first run was the true one and this entry should be undone." },
    { gate: "tools/ship/homography-selfcheck.mjs", round: "this maintenance pass",
      why: "NOT caught by either selfcheck's own bounded sample this round (redCensus-selfcheck's 45s slice " +
           "ran out before reaching it; registerDrift-selfcheck's cheapest-first sample did not include it " +
           "either) -- found by independently re-running every RED_AT_V4279 entry directly rather than " +
           "trusting either check's coverage. Exit 0, \"homography-selfcheck: all checks pass\" at cba0f571." },
    { gate: "tools/ship/pairlaneBridge-selfcheck.mjs", round: "this maintenance pass",
      why: "caught live by registerDrift-selfcheck's cheapest-first re-run: \"frozen exit 1, now 0\". " +
           "Independently re-confirmed direct at cba0f571: exit 0, \"all checks pass\" -- server.html's tab " +
           "label reads the renamed text and pairlane.html links from the Mac-System tools row." },
    { gate: "tools/ship/sunshineHost-selfcheck.mjs", round: "this maintenance pass",
      why: "caught live by registerDrift-selfcheck's cheapest-first re-run: \"frozen exit 1, now 0\". " +
           "Independently re-confirmed direct at cba0f571: exit 0, \"sunshineHost-selfcheck: all checks pass\"." },
    { gate: "tools/ship/supersededFlag-selfcheck.mjs", round: "this maintenance pass",
      why: "caught live by registerDrift-selfcheck's cheapest-first re-run: \"frozen exit 1, now 0\". " +
           "Independently re-confirmed direct at cba0f571: exit 0, \"supersededFlag-selfcheck: all checks " +
           "pass\"." },
    { gate: "tools/ship/unattendedHold-selfcheck.mjs", round: "this maintenance pass",
      why: "caught live by registerDrift-selfcheck's cheapest-first re-run: \"frozen exit 1, now 0\". " +
           "Independently re-confirmed direct at cba0f571: exit 0, \"unattendedHold-selfcheck: all checks " +
           "pass\"." },
    { gate: "tools/ship/wiringClaims-selfcheck.mjs", round: "this maintenance pass",
      why: "named by this file's own REMOVED comment above (multigridGPU's stale unwired-port sentence " +
           "corrected) but never ledgered here -- one of two missing-ledger-entry accounting gaps this pass " +
           "closes (with avatarServerViews; referenceKind's part of the same 3-gate shortfall was a " +
           "DIFFERENT bug, a wrongly-absent standing entry rather than a missing ledger line -- see " +
           "referenceKind-selfcheck.mjs's own entry above in RED_AT_V4279_GATES for that one). Freshly " +
           "re-confirmed direct at cba0f571: exit 0, \"wiringClaims-selfcheck: all checks pass\"." },
    { gate: "tools/ship/avatarServerViews-selfcheck.mjs", round: "this maintenance pass (repair predates it)",
      why: "named by this file's own REMOVED comment above (\"repaired... in this same round\") but never " +
           "ledgered here -- the other of the two missing-ledger-entry accounting gaps this pass closes. " +
           "Freshly re-confirmed direct at cba0f571: exit 0, \"ALL PASS\"." },
    { gate: "tools/ship/definitionGates-selfcheck.mjs", round: "v4590 -- three-ratchet re-baseline",
      why: "Keith's explicit choice (\"re-baseline to current reality\") for a gate whose three ratchet " +
           "constants (BASELINE, BASELINE_WIDE, BASELINE_SHAPES) had fallen behind the tree's honest current " +
           "count, precedented by the file's own v4062/v4060 re-baselining history. Measured fresh and reset " +
           "to 68/332/639; re-run twice, exit 0 both times, \"all checks pass\"." },
    { gate: "tools/ship/registerResidue-selfcheck.mjs", round: "v4590 -- residue sweep",
      why: "a background research pass proposed a home or an exemption for all 62 residue pages; the confident " +
           "half landed this round (21 into nine existing drawers, 8 into a new Slug Text drawer, 11 into " +
           "UNPLACED with a reason), dropping residue from 62 to 22 against a ceiling lowered to match. Re-run " +
           "fresh, exit 0, \"all checks pass\"." },
]);

/**
 * *** THE HOLE THIS CENSUS DOES NOT CLOSE, NAMED RATHER THAN OMITTED. ***
 *
 * The parallel sweep hit a flat 120s cap on 66 gates -- an arbitrary number I chose, not a budget the tree
 * records -- and a gate that does not finish leaves no verdict. They are NOT red and they are NOT green;
 * they are UNMEASURED, and the distinction is the whole reason this list exists instead of a rounded-up
 * count.
 *
 * *** THAT BUCKET IS NOT SAFE TO WAVE THROUGH, AND ONE OF ITS MEMBERS PROVES IT. ***
 * tools/ship/referenceKind-selfcheck.mjs sat here. It runs in 73.7s on an idle box and EXITS 1 -- red the
 * whole time, starved past the cap by the seven other workers, and then read as exonerated because it was
 * not in the confirmed-red list. It is in RED_AT_V4279 now. Any of the remaining entries could be the same.
 *
 * Confirming them serially is roughly three hours (measured: 20 of the 64 done, all green so far), which is a round of its own and is recorded here as the next step rather than guessed at now.
 */
/*
 * v4408 -- *** WHAT THE FIRST ROTATION FOUND WHEN THE DOOR WAS OPENED. ***
 *
 * A NEW LIST AND NOT AN APPEND TO RED_AT_V4279, for the reason MOMENTS states below in its own words: a record
 * whose fields are snapshots of different instants has to say which instant. These gates were not red at v4279;
 * nobody knows when they went red, because until v4408 nothing at ship time ran them. They spent that time in
 * the over-budget population -- 502 of 1,439 gates -- which the quick sweep skips and which the file's single
 * `captured` date presented as freshly measured.
 *
 * THEY ARE NOT REGISTERED TO EXCUSE THEM. Two are open items in docs/EXPLAIN-ITSELF.md with the work named, and
 * every entry says what is actually failing so the next round can pick one up. Registering a red the round did
 * not cause is what the register is for; widening it to hide one the round DID cause is the thing forbidden.
 */
// v4430 -- the same inversion as RED_AT_V4279 above: the NAMES are the claim, the reading comes from the run.
// This list held the file's last typed `fails:` literal, with no recorded run behind it at all.
// box3dFilter-selfcheck.mjs REMOVED, repaired: build-box3d-wasm.sh's hardcoded export list and the shim now
// agree (74 declared, none missing) -- a fix to the WASM build script, not to this file. Exits 0.
export const RED_AT_V4408_GATES = Object.freeze([]);

const WHY_V4408 = Object.freeze({
    "tools/ship/box3dFilter-selfcheck.mjs":
        "TWO BUILD SCRIPTS DISAGREE ABOUT THE EXPORT SET, and nothing at ship time has ever said so. Not " +
               "this round's and not this round's to fix -- it is a WASM build question that needs the rig. Named " +
               "here with its reading so the next round can start from a number rather than a rumour.",
});

export const RED_AT_V4408 = Object.freeze(RED_AT_V4408_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4408[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { const r = auditRow(gate); return !!(r && r.first); },
})));

// *** ONE OF THE TWO IS ALREADY GONE, AND THE REPAIR BELONGS TO ITS OWN MOMENT. ***
// FIXED_SINCE_V4279 is the record of what the v4279 REGISTER held; orreryEjecta-selfcheck was never in it, so
// filing the repair there inflated registerAtSweep() by one and took three arithmetic rows in
// gateSweep-selfcheck red within the minute. A list is a claim about an instant, and a repair to a different
// instant needs a different list -- which is the same rule RED_AT_V4408 was created under one round ago.
// ================================================================================================
// v4424 -- THREE MORE, OUT OF THE SAME BUCKET, FOUND BY MEASURING ALL SIXTY-THREE
// ================================================================================================
//
// *** UNCONFIRMED_SLOW WAS NOT ONLY HIDING SUCCESSES. *** All 63 were run one at a time at a 180 s cap
// (tools/ship/slowCensus.mjs holds the protocol and every verdict): 39 GREEN, 21 still unfinished, THREE RED.
// They had been red and exempt from the ship gate for a hundred and forty-five rounds, because
// quickSweep.redRegister() waves the whole bucket through on the grounds that nobody measured it.
//
// *** AND THE FIRST FORTY-THREE MEASURED WERE ALL GREEN, WHICH IS WHY THIS IS A RED SET AND NOT A REASSURANCE.
// *** Partway through, the honest summary was "zero red -- the bucket has been hiding successes". Finishing the
// measurement refuted it: an unmeasured gate is not a green one, however many of its neighbours turn out green.
// Same shape as referenceKind at v4279, one bucket later.
//
// Written in v4430's idiom: THE NAMES ARE THE CLAIM and the reading comes from the audit run. The lines below
// are what each gate printed on the v4424 serial run, kept in UNVERIFIED_LINE until the audit reaches them --
// these three are over the audit's own budget, which is the reason they were unmeasured in the first place.
export const RED_AT_V4424_GATES = Object.freeze([
    // tools/ship/doorKinds-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4408. A ship-gate maintenance
    // pass at cba0f571 re-ran it direct, TWICE (it takes ~150s, over this file's WHY_V4424 note's own 151s):
    // exit 0 both times, "doorKinds-selfcheck: all checks pass" -- contradicting the WHY text below, which is
    // kept as history rather than deleted, per this file's own rule for a debt that has since been paid.
    //
    // tools/ship/graveyard-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4408. WHY_V4424 below describes
    // a baseline of 93 against a measured 145; the SAME ship-gate maintenance pass re-ran it direct (95.3s,
    // under the audit's 120s cap) and got exit 0, "graveyard-selfcheck: all pass" -- 157 orphaned utilities
    // against a since-raised ORPHAN_UTIL_BASELINE of 159, each raise carrying its own reason in the source.
    // The WHY text is kept as history rather than deleted, same rule as doorKinds above.
    // v4571 -- tools/ship/orphanDisposition-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4408. Same
    // double-filing as gateReach above -- registered here at v4424 and again at v4568.
]);

const WHY_V4424 = Object.freeze({
    "tools/ship/doorKinds-selfcheck.mjs":
        "a partition over gate-only modules with three members in no part. NOT a timing failure: it exits 1 in " +
        "151 s alone on an idle box, and would exit 1 at any cap that let it finish.",
    "tools/ship/graveyard-selfcheck.mjs":
        "*** A RATCHET THIS SESSION HAS BEEN BREAKING WHILE SHIPPING ALL GREEN OVER IT. *** Baseline 93 set at " +
        "v4153; the count is 145. Twenty-seven of those were first committed in September, SIXTEEN on the day " +
        "of v4408-v4426 -- fresnelWgsl, polyBrush, paintGenerators, paintTransforms, paintFields and the five " +
        "microfacet WGSL modules among them, every one imported only by its own gate. The instrument that " +
        "would have said so was in this bucket.",
    "tools/ship/orphanDisposition-selfcheck.mjs":
        "its own section 4 is titled 'A QUESTION WHOSE ANSWER IS STRUCTURALLY GUARANTEED, DRIVEN' and it is now " +
        "24 of 26 rather than 26 of 26 -- the guarantee has two exceptions and the gate says so. Filed, not " +
        "repaired: which way that check should read is the owning round's call.",
});

export const RED_AT_V4424 = Object.freeze(RED_AT_V4424_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4424[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { const r = auditRow(gate); return !!(r && r.first); },
})));

/**
 * *** v4476 -- TWO DEBTS THAT WERE NEVER REGISTERED BECAUSE THEY WERE HIDDEN, NOT BECAUSE THEY WERE ACCEPTED. ***
 *
 * Both gates carried an over-budget time with a stale exit code of 0, so the quick sweep skipped them and read
 * them as green. sweepCoverage named that shape at v4460 -- "a stale green over an evicting time" -- and v4476
 * put the true numbers back: physicsReach runs in 528 ms and wgslSpec in 2,592 ms, both well inside the cap,
 * and both RED.
 *
 * *** REGISTERING THESE IS NOT THE WRITE-OFF THIS TREE REFUSES ELSEWHERE, AND THE DIFFERENCE IS WORTH STATING.
 * *** gateSweep.SWEEP_V4297's rule is that a REGRESSION is a thing to repair and registering it would make its
 * red acceptable again. Neither of these is a regression: both were measured, diagnosed and written down as
 * OWED at v4472, in budgetExile, with the reason each is a round rather than a line. What changed at v4476 is
 * only that they are now VISIBLE. A debt on the register is worse-looking and better than a debt behind a
 * stale green, and the alternative -- leaving the evicting time in place -- is the concealment this round
 * exists to end.
 *
 * WHAT WOULD CLEAR THEM is recorded with each, and neither is a number anybody may raise.
 */
export const RED_AT_V4476_GATES = Object.freeze([
    // *** physicsReach-selfcheck.mjs LEFT THIS REGISTER AT v4484, MEASURED GREEN AND NOT ARGUED GREEN. ***
    // It was registered for 49 of 151 graded physics modules reaching no door against a baseline of 35.
    // Item B built the doors; the register was never updated, and registerDrift-selfcheck names exactly this
    // -- "a red that has been repaired and left on the list is a check nobody is getting the benefit of".
    // The audit row that proves it is a real run: exit 0 at 643 ms. Its `why` is kept below, struck through
    // by this note rather than deleted, because the reason a debt existed outlives the debt.
    //
    // *** AND wgslSpec-selfcheck.mjs LEFT IT TOO, REPAIRED BY SOMEBODY AND ACCUSED EVER SINCE. *** Its
    // registered reason was "across 4,407 files requiredLimits appears 5 times, so every device in this tree
    // runs at the defaults". The repair is on main under its own round -- "the claim was true and the count
    // was somebody else's code": all five occurrences are under vendor/, so the number was never about this
    // tree, and the gate counts them apart and reports them now. IT HAS BEEN GREEN AND LISTED SINCE.
    //
    // NOBODY NOTICED BECAUSE THE ROW THAT EXISTS TO NOTICE RE-RAN ONE OF SEVEN LISTS. redCensus-selfcheck
    // section 2 covered RED_AT_V4279 only; v4536 derived the population and it went red on this gate within
    // the minute. Its `why` stays below, struck through by this note, under the same rule as physicsReach's.
]);

const WHY_V4476 = Object.freeze({
    "tools/ship/physicsReach-selfcheck.mjs":
        "49 of 151 graded physics modules are named by no roundhouse device, no instruments row and no page, " +
        "against a baseline of 35. NOT a timing failure -- it finishes in 528 ms. Seven of the unreachable are " +
        "this arc's own WGSL modules under physics/render/, and being in the WGSL corpus is not a door. " +
        "CLEARED BY building a door for them, which is a round; NOT by moving the baseline to 49, which " +
        "budgetExile already refused at v4425 as 'the record of having given up'. *** AND IT GREW WHILE OWED: " +
        "36 of 136 at v4425, 49 of 151 now, which no two-state OWED field could have shown.",
    "tools/ship/wgslSpec-selfcheck.mjs":
        "across 4,407 files requiredLimits appears 5 times, so every device in this tree runs at the defaults " +
        "and a 1024-wide workgroup cannot be created here. Finishes in 2,592 ms. CLEARED BY asking for the " +
        "limits at device creation, which changes what every device in the tree requests and is an engine " +
        "decision rather than a line. *** IT ALSO BROKE AN INSTRUMENT ONCE: it prints its verdict on STDERR " +
        "and nothing on stdout, so v4424's runner counted zero checks and called a RED a CRASH.",
});

export const RED_AT_V4476 = Object.freeze(RED_AT_V4476_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4476[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { const r = auditRow(gate); return !!(r && r.first); },
})));

export const RED_AT_V4484_GATES = Object.freeze([
    // ui/stageInfo-selfcheck.mjs REMOVED, repaired: see FIXED_SINCE_V4408. The WHY_V4484 note below already
    // named the fix ("CLEARED BY making the panel responsive in server.html") -- a ship-gate maintenance pass
    // at cba0f571 confirmed it landed: direct re-run exits 0, "stageInfo-selfcheck: all checks pass",
    // including the section this gate exists for -- #stageInfo now measures offsetWidth 360 at BOTH 1280 and
    // 1920 (was 460 at both, unchanging, which is what this note originally flagged).
]);

const WHY_V4484 = Object.freeze({
    "ui/stageInfo-selfcheck.mjs":
        "*** REVEALED BY v4484, NOT CAUSED BY IT. *** This gate hand-copied a playwright path -- " +
        "/home/claude/.npm-global/lib/node_modules/playwright/index.js -- which does not exist on this box, " +
        "while tools/ship/playwrightResolve.mjs's list has held the path that DOES resolve here all along. " +
        "So its live browser section has been skipping silently, and the gate read green on 29 checks it " +
        "could run and one it could not. v4484 makes it import the resolver; the live section runs; and the " +
        "check it was skipping FAILS: server.html's panel box measures offsetWidth 460 at a 1280 viewport " +
        "AND at 1920, so it does not grow with the window. That is KEITH'S THIRD ASK, recorded in the gate " +
        "as satisfied and never once measured. CLEARED BY making the panel responsive in server.html, which " +
        "is a layout change to a shipped page and a round of its own -- NOT by re-skipping the section, " +
        "which is how it came to be green in the first place.",
});

export const RED_AT_V4484 = Object.freeze(RED_AT_V4484_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4484[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4531 -- ONE GATE, AND IT IS REGISTERED WITH THE HALF THAT PASSES NAMED BESIDE THE HALF THAT FAILS. ***
// tslSource-selfcheck surfaced as a NEW red in v4531's sweep at 2,070 ms. It is NOT this round's: it exits 1
// identically at 524c536c, the commit before this round's first edit, and this round touched no TSL, no
// renderer and no shader.
//
// The reason it is registered rather than repaired is that the failure is one row of five, and the four
// around it are what make it a narrow finding instead of a broken transplant:
//
//   webgpu  transplant vs hand-written linear pass     PASS  4096/4096, worst 0
//   webgpu  three's own render vs the device           PASS  4096/4096, worst 0
//   webgl2  transplant vs hand-written linear pass     PASS  4096/4096, worst 0, 4095 blended
//   webgl2  three's own render vs the device           FAIL  3971/4096 identical, worst 127
//
// *** SO THE GENERATED CODE AGREES WITH THE HAND-WRITTEN PASS ON BOTH BACKENDS, EXACTLY. *** What disagrees is
// three.js's OWN WebGL2 linear render against this tree's device, on 125 pixels of 4096, worst delta 127 --
// which is a question about two renderers' sampling on one backend, not about the transplant the gate is for.
// Diagnosing it needs the line that built that transplant; naming it wrongly here would be worse than owing it.
const WHY_V4531 = Object.freeze({
    "tools/ship/tslSource-selfcheck.mjs":
        "webgl2 only: three's own linear render disagrees with the device on 125 of 4096 pixels, worst delta " +
        "127, while the SAME comparison on webgpu is 4096/4096 at worst 0 and the transplant-vs-hand-written " +
        "rows pass 4096/4096 on BOTH backends. Red at 524c536c, before v4531's first edit. CLEARED BY finding " +
        "which of the two WebGL2 sampling paths is wrong, which belongs to the line that built the transplant.",
});

// *** tslSource-selfcheck LEFT THIS REGISTER AT v4543, AND BY EXACTLY THE REPAIR THE ENTRY NAMED. *** v4531
// registered it for one row of five: three's own WebGL2 linear render disagreed with this tree's device on
// 125 of 4096 pixels at worst delta 127, while the same comparison on WebGPU was 4096/4096 at worst 0. The
// entry said what would clear it -- "finding which of the two WebGL2 sampling paths is wrong" -- and refused
// to name one, because naming it wrongly would have been worse than owing it. It was the DEVICE's: gfx/
// device.js sampled `repeat` on WebGPU and CLAMP_TO_EDGE on WebGL2, under a comment claiming the two matched,
// and no caller could say which it wanted. v4543 made the address mode the caller's and the same on both
// backends; this gate's row asks for `repeat`, because three's texture is RepeatWrapping, and now reads
// 4096/4096 on both. *** AND IT SAT GREEN AND REGISTERED FOR EIGHT ROUNDS. *** The repair landed at v4543 and
// this list was not emptied until v4551, because the round that fixed it ran the gate and not the census that
// remembers the gate -- the same shape as the three other records this round found stale. THE LIST IS EMPTY
// RATHER THAN DELETED, because the derived union above reads the register's shape and an entry that leaves is
// a fact worth keeping visible.

// tools/ship/tslSource-selfcheck.mjs REMOVED, at v4590. The v4531 finding (three's OWN WebGL2 linear render
// disagreeing with the device on 125 of 4096 pixels) was a DIFFERENT red from the v4557 one this same gate was
// also registered under -- both are now gone. The v4590 re-freeze of register-audit.mjs found the gate exit 0;
// re-confirmed fresh (node tools/ship/tslSource-selfcheck.mjs): exit 0, "all checks pass". Whichever round
// fixed the WebGL2 sampling disagreement this entry described did not touch this file, so the bookkeeping is
// the only thing that moved here.
export const RED_AT_V4531_GATES = Object.freeze([]);

export const RED_AT_V4531 = Object.freeze(RED_AT_V4531_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4531[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4535 -- ONE GATE, AND IT IS THIS ROUND'S OWN RED, WHICH IS THE WHOLE REASON IT IS WRITTEN OUT AT
// LENGTH RATHER THAN LISTED. *** frozenRecords-selfcheck reads 134 fields where the frozen sweep took 135,
// and the missing one is KEY_DRIFT_V4460's `staleFor`, pushed out of reach by THIS round's three new entries
// in that record.
//
// It is out of reach because the census reads a record's body as A FIXED 6,000-CHARACTER WINDOW --
// frozenRecords.mjs's `src.slice(i, i + 6000)`, with a 12-field cap -- and `staleFor` now sits 253
// characters past it. That is not a fact about this record. Replayed over the same sources with a BALANCED
// extraction, the window and the truth disagree about which fields belong to which record on TWELVE records
// today and SEVEN in the v4487 tree, in both directions: ROTATION_BOUNDARY_V4533 is credited with eleven
// fields that are its neighbour's, MEASURED_AT_V4462 with one of its ten, REFUSAL_ATTRIBUTION_V4481 with two
// that are not its own. *** THE NUMBER THIS ROW DEFENDS WAS TAKEN WITH THE WRONG INSTRUMENT, and it has been
// right by luck for as long as no record grew past the line. ***
//
// FOUR ARRANGEMENTS WERE TRIED AND ALL FOUR LOSE THE SAME FIELD, which is what says it is the instrument.
// Splitting the growing ledger of key moves into its own record puts `staleFor` back inside the window and
// takes `cargoAdded` out of the v4487 population with it, because the new record did not exist then --
// stamp it for the subject and it lands in the past instead, which is the fault one comment up. The record
// legitimately holds two v4460-era numeric fields and the window can reach exactly one of them.
//
// CLEARED BY extracting the body by balanced parens AND re-running the +7 probe, together. Not separately:
// noticed 83 / unnoticed 52 were measured field by field UNDER THE WINDOW, over a field set that includes
// its neighbours' numbers, so a new extraction with the old split would be a headline resting on a
// population it was not taken from -- v4296's mistake with more steps. That is a round, and it is a round
// worth having: it is the second consecutive one in which this record's counts had to be argued about.
//
// What this round did pay: v4534's hand-correction of the RECORD count is gone, replaced by asking git which
// declarations exist in the sweep's own commit, so 76 is 74 again and no list grows when a record lands in
// the past. The field count is the half that could not be paid without re-running a measurement.
const WHY_V4535 = Object.freeze({
    "tools/ship/frozenRecords-selfcheck.mjs":
        "134 fields against the frozen 135: KEY_DRIFT_V4460's `staleFor` now sits 253 characters past the " +
        "6,000-character window the census reads as a record's body, pushed there by this round's three new " +
        "entries in that record. The window is wrong in both directions and always was -- replayed against a " +
        "balanced extraction it misattributes fields on 12 records today and 7 in the v4487 tree. THIS RED IS " +
        "THIS ROUND'S, NOT A PRE-EXISTING ONE, and it is registered rather than dodged because all four ways " +
        "of rearranging the record lose the same field. CLEARED BY a balanced extraction AND a re-run of the " +
        "+7 probe together, since noticed/unnoticed were measured field by field under the window.",
});

// *** frozenRecords-selfcheck.mjs LEFT THIS REGISTER AT v4536, ONE ROUND AFTER IT ARRIVED, AND BY THE REPAIR
// THE ENTRY NAMED. *** v4535 registered it for reading 134 fields where the frozen sweep took 135, diagnosed
// the cause as a 6,000-character window standing in for a record's body, and wrote what would clear it: "a
// balanced extraction AND a re-run of the +7 probe together, since noticed/unnoticed were measured field by
// field under the window". Both were done. The extractor is a lexer, the probe was re-run with a baseline,
// and PROBE_AT_V4536 carries the result. THE LIST IS EMPTY RATHER THAN DELETED, because the shape of the
// register is what the derived union above reads, and an entry that leaves is a fact worth keeping visible.
export const RED_AT_V4535_GATES = Object.freeze([]);

export const RED_AT_V4535 = Object.freeze(RED_AT_V4535_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4535[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4557 -- SIX GATES, ONE BRANCH, TWO CAUSES -- AND THE BRANCH HAS NOT MERGED, WHICH THIS LIST SAYS
// PLAINLY RATHER THAN LEAVING IMPLIED. *** claude/shader-porting-swek-ozgvb0 re-vendored vendor/three-webgpu
// from 0.178.0 to 0.185.1 (tools/ship/three-probe.json settled the pin question rig-side: Chrome 152 on
// Windows runs both cleanly), and the re-vendor broke render/tslSource.mjs's transplant pipeline outright --
// six gates failing, one crashing, at the start of this arc. Four rounds of fixes on that branch (the v4550
// series: objectStruct's leaked bookkeeping field, r185's GLSL naming/hoisting staleness, vertex-displacement
// misdetection, the GLSL texture flip flag, the compute dispatch guard) brought tslWide-selfcheck and
// tslLoopBound-selfcheck to fully green and the rest down to what is registered here. NONE OF THIS IS TRUE OF
// MAIN, which still runs three@0.178.0 and has never seen these six gates fail for either reason below --
// this list travels with the branch, and if the branch never merges, neither should the accusation.
//
// TWO CAUSES, NOT ONE. Five of the six left below fail on exactly one thing: a GPUTextureComponentSwizzle
// TypeError this sandbox's Chromium 141 throws building a WebGPU texture view -- the same box-not-fleet gap
// render/threeProbe.mjs has documented since v4319 ("0.185 was tried and refused on THIS shell's Chromium"),
// now reproduced for the full render path (getShaderAsync AND renderAsync's own render-target view) rather
// than just import. Keith's rig, three versions newer, is unaffected -- the probe says so and the byte-exact
// comparisons that DO run on this box (tslRace-selfcheck section 6, 36864/36864 worst 0 on both backends;
// tslWide-selfcheck fully green) say the code the swizzle wall is blocking is otherwise correct. THE SIXTH,
// tslIsing, WAS NEVER THE SWIZZLE WALL AND IS NOW FIXED AND REMOVED, RATHER THAN LEFT HERE STALE -- see the
// note just above RED_AT_V4557_GATES for what it was and how it cleared.
//
// RE-CHECKED after the tslIsing fix, not re-asserted: all five re-run with the SAME error text and the SAME
// PASS/FAIL counts as recorded below (8/2, 66/2, 12/2, 67/1, 13/1) -- no drift, no second failure hiding behind
// the first. And the mechanism is now cited rather than named: vendor/three-webgpu/three.webgpu.js's texture
// view descriptor (~line 75405) sets `this.swizzle = 'rgba'` UNCONDITIONALLY -- the identity value, a no-op --
// on every view it builds, with its own doc comment saying the field "Requires the 'texture-component-swizzle'
// feature; ignored otherwise". Three's own authors expect a browser without that feature to ignore the field;
// this sandbox's Chromium 141 instead throws a WebIDL TypeError on it. Nothing in SweK's code asks for a
// swizzle, three sends the harmless default unasked, and the browser's strictness is the whole gap -- which is
// exactly why "not a code fix" is not a shrug: there is no call site here to change, only a Chromium version to
// wait for or a rig to run on instead.
// *** THE SWIZZLE WALL THIS REGISTER NAMED IS GONE -- A WORKAROUND, NOT THE "NOT A CODE FIX... WAIT FOR A
// NEWER CHROMIUM" OUTCOME EVERY ENTRY BELOW ORIGINALLY PREDICTED. *** tools/ship/webgpuHarness.mjs's
// installSwizzleWorkaround() (see its own header for the full measurement) strips the bare-string `swizzle`
// field three.js's GPUTextureViewDescriptor always sets before it reaches the real createView() call, inside
// gate/harness pages only -- never vendor/, never main.js or any ui/*.js production path, and provably inert
// on a browser that never had the bug (the field was always "ignored otherwise" per three's own docstring).
// runInEngineOrigin installs it automatically, and all four gates below already build their real-WebGPU
// renderers through it -- so all four cleared with ZERO changes to their own files.
//
// FRESHLY RE-RUN, NOT ASSUMED -- BUT THE "X of Y" COUNTS BELOW ARE THIS RUN'S OWN, NOT A DELTA AGAINST THE
// FIGURES THIS ENTRY ORIGINALLY RECORDED. tslPhysics-selfcheck's own file has plainly grown since this register
// first measured it (67 of 68 then; 12 sections and a different total now) -- some rounds on this branch since
// v4557 added sections unrelated to swizzle, and attributing that growth to this fix would be a lie the same
// shape as the ones this file exists to refuse. What IS directly, freshly measured and attributable: real
// byte-exact WebGPU pixel renders now pass across every shell tslRace-selfcheck builds (chaos race, vertex
// displacement, sprite atlas, filtered sampler, line-list ink -- 36864/36864, worst 0, each); tsl-selfcheck's
// badTv cross-backend byte-exact compare and its Wien's-root TSL Loop physics both now run and pass on real
// WebGPU; tslPhysics-selfcheck's atomics, indirect dispatch, workgroup-shared-memory reduction and bit-exact
// HMC leapfrog all now exercise real WebGPU and pass; slugTsl-selfcheck went FULLY GREEN (14 of 14) and is
// REMOVED from this list below, the same "the list may only shrink, and only on purpose" rule RED_AT_V4535's
// own closure already used.
//
// *** AND THE WALL COMING DOWN EXPOSED A SECOND, GENUINELY DIFFERENT PROBLEM IT HAD BEEN HIDING, NOT
// INVENTED TO EXPLAIN AWAY A STILL-RED GATE. *** tslSource-selfcheck (still 2 red of its own), tslRace-
// selfcheck's ONE remaining red, and tslPhysics-selfcheck's ONE remaining red all now fail on the SAME shape
// of thing, and it is not swizzle: an internal, auto-numbered uniform node (nodeUniform1, nodeUniform6,
// nodeUniform8...) that three's WGSL and GLSL builders either number differently for the identical graph
// (tslSource: "time,speed,...,nodeUniform8" vs "...,nodeUniform9"; tslPhysics's transplant list carries the
// same pattern) or leave genuinely unlabelled on one backend (tslRace section 6: "the emitted GLSL carries an
// UNLABELLED uniform (nodeUniform1)"). NOT ROOT-CAUSED HERE -- this register exists to say what is red and
// why, not to fix everything a cleared wall reveals, and three separate call sites (badTvTsl.mjs's texture-
// sampling graph, twice, and a physics graph) sharing one failure SHAPE is a real lead for whoever picks it
// up next, not a diagnosis.
// *** A SIXTH GATE HIT THE SAME WALL AND WAS NEVER ON THIS LIST. *** tslRig-selfcheck.mjs throws the identical
// swizzle TypeError, but through a code path none of the four above share: it navigates a real page
// (tsl-rig.html) with page.goto, so runInEngineOrigin's automatic install (see its own comment) never runs
// inside it -- the page's own script, not a caller-supplied one, builds the WebGPURenderer. Fixed separately,
// in the gate itself: page.addInitScript(installSwizzleWorkaround) before the goto, which Playwright runs
// ahead of any script the navigated page loads, including this one. Found via the SAME sweep this round used
// to confirm nothing else broke (120 gates reachable from the changed webgpuHarness.mjs, re-run with and
// without the fix as a control) -- not asserted; the swizzle error text matched exactly, and it is gone after
// the addInitScript fix. What is red now, freshly counted: 3 PASS, 1 FAIL -- section 1's page run hits the
// SAME uniform-list mismatch as tslSource-selfcheck below ('time,speed,distortion,distortion2,rollSpeed,
// nodeUniform8 vs ...,nodeUniform9'), because tsl-rig.html's own page renders the identical badTv graph
// tslSource does. ADDED here rather than left as a gap this census still had -- the whole point of section 5's
// 'unmeasured' bucket is that a hole should be named, not inherited silently.
const WHY_V4557 = Object.freeze({
    "tools/ship/tslSource-selfcheck.mjs":
        "THE SWIZZLE WALL IS GONE (see the note above this object) -- what is red now is different and NOT " +
        "reachable before: sections 2 and 3 both throw 'tslSource: the WGSL and GLSL builders emitted " +
        "different uniform lists (time,speed,distortion,distortion2,rollSpeed,nodeUniform8 vs " +
        "...,nodeUniform9)' out of devicePipelineFromTsl's own agreement check on badTv's graph. Freshly " +
        "counted, not assumed: 8 PASS, 2 FAIL. Section 1 (pure JS/logic, no browser) is still fully green, " +
        "unaffected either way.",
    "tools/ship/tsl-selfcheck.mjs":
        "THE SWIZZLE WALL IS GONE. Freshly counted, not assumed: 27 PASS, 1 FAIL -- including the badTv " +
        "cross-backend byte-exact compare (4096/4096, worst 0, both backends) and a 24-step TSL Loop finding " +
        "Wien's root on real WebGPU. The one remaining red is an explicitly-named CONTROL, not a regression: " +
        "'three 0.178's WebGPU readback at 32 px (a 128-byte row, not 256-aligned) raises a validation error " +
        "and reads nothing' -- this section's own point is that an intentionally-misaligned readback SHOULD " +
        "fail, and on this box it currently does not (0 errors where the control expects one) -- unrelated to " +
        "the swizzle field entirely.",
    "tools/ship/tslPhysics-selfcheck.mjs":
        "THE SWIZZLE WALL IS GONE. Freshly counted, not assumed: 81 PASS, 1 FAIL across all twelve sections, " +
        "including atomic operations, an indirect dispatch sized entirely on the GPU, workgroup-shared-memory " +
        "reduction, and a bit-exact HMC leapfrog against the shipped kernel (256/256 exact). The one " +
        "remaining red, section " +
        "3's uniform transplant, carries the SAME auto-numbered-uniform shape tslSource and tslRace now show " +
        "(nodeUniform6, nodeUniform8 in the emitted list) -- not swizzle, not the cullLodWgsl({occlusion:true}) " +
        "gap this file's own closing note already names separately and correctly as pre-existing.",
});

// *** tslIsing-selfcheck.mjs LEFT THIS LIST AT v4559, BY THE REPAIR THE v4557 ENTRY ASKED FOR. *** v4557 named
// the question rather than guessing at it: "a more careful look at how r185's compiler infers a uvec4
// uniform's declared type from an all-zero-literal construction". That look found it. `uniform(value, type)`'s
// bare-value path computes its node type by reading a `.nodeType` property directly off the wrapped node --
// `getConstNodeType = (value) => value.nodeType || value.convertTo || ...` -- and the proxy `uvec4(0,0,0,0)`
// returns does not expose that property to a plain read, so the lookup silently misses and falls through to
// deriving the type from the (also-collapsed) raw value instead, landing on `float`. EVERY OTHER
// `uniform(vec4(...))` call in this codebase (physicsTsl.mjs, fleetTsl.mjs, carveTsl.mjs, tslWide.mjs) has the
// identical bare-value gap and gets away with it purely because float IS what they want -- uvec4 is the one
// case in this tree where the silent fallback and the intent diverge, which is exactly why nothing else here
// ever surfaced it. FIX, MEASURED RATHER THAN GUESSED THIS TIME: pass the type explicitly as `uniform()`'s
// second argument -- `uniform(uvec4(0, 0, 0, 0), "uvec4")` -- in both render/isingTsl.mjs and the gate's own
// inline philox harness (tools/ship/tslIsing-selfcheck.mjs line ~103 built an identical bare `pcfg` and was
// masking the fix by failing first). Verified two ways, not just read off the WGSL: the emitted struct field
// changed from `cfg : vec4<f32>` to `cfg : vec4<u32>`, AND the resulting UniformNode's JS-side `.value` stayed
// a real, mutable `THREE.Vector4` that a GPU readback confirmed round-trips correctly after mutation -- the
// earlier worry that fixing the declared type would leave `.value` collapsed to a bare scalar (which would
// have broken driving sweep/parity/seed across dispatches) did not hold up under an actual test. The gate now
// runs ALL GREEN: Philox4x32-10 bit-exact against the CPU mirror on all 1024 words, and 40 sweeps at T=2
// agreeing with the shipped kernel on all 1024 spins at the kernel's own zero-tolerance contract.
export const RED_AT_V4557_GATES = Object.freeze([
    // tools/ship/tslSource-selfcheck.mjs, tools/ship/tsl-selfcheck.mjs and tools/ship/tslPhysics-selfcheck.mjs
    // REMOVED, at v4590. The v4590 re-freeze of register-audit.mjs (prompted by the residue sweep's own
    // redCensus.mjs edits) found all three exit 0 for the first time this list has ever caught it --
    // registerDrift-selfcheck.mjs's section 2 named them directly ("a red that has been repaired and left on
    // the list"). Each was fixed earlier this session, by name: tslSource's uniform-transplant filter
    // (dropBookkeeping, matching the pattern tslSource-selfcheck.mjs already used), tsl-selfcheck.mjs's 32px
    // WebGPU readback control (the real three@0.185.1 row-padding behaviour, not the three@0.178 validation
    // error WHY_V4557 describes below), and tslPhysics's uniform-order labelling. None of those fixes touched
    // this file; the bookkeeping just never caught up until the re-freeze forced it to. Re-confirmed fresh,
    // not just taken on the freeze's word: node on all three, exit 0 each, "all checks pass"/"ALL GREEN".
    // slugTsl-selfcheck.mjs REMOVED: re-run after the swizzle workaround above, it is fully green (14/14) --
    // the list may only shrink, and only on purpose. See the note above WHY_V4557 for what changed and why
    // the other four are still here, for a different reason than the one this list originally named.
    // tslRace-selfcheck.mjs and tslRig-selfcheck.mjs REMOVED: this round's re-freeze of register-audit.mjs
    // (needed anyway to pick up this list's own four entries, which had never been run) found both fully
    // green -- tslRace's one remaining red (the unlabelled GLSL uniform, nodeUniform1) and tslRig's (the
    // shared badTv uniform-list mismatch) are both gone. Neither gate's own file is touched on this branch;
    // whichever round fixed the uniform-numbering lead this list's own header names as a follow-up did it.
    // ADDED, not previously here: same swizzle wall, a code path this list's original sweep missed. See the
    // note above WHY_V4557 ("A SIXTH GATE HIT THE SAME WALL...") for how it was found and fixed.
]);

export const RED_AT_V4557 = Object.freeze(RED_AT_V4557_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4557[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4536 -- THE REGISTER HAS SEVEN LISTS AND ITS RE-RUN COVERED ONE. ***
//
// redCensus-selfcheck section 2 exists to catch the one failure a register cannot survive: a gate that has
// been REPAIRED and is still listed, so the register goes on accusing working code. Its own note says it --
// "appended-to-only, a register becomes a list of grievances; never appended to, a list of fiction. That one
// managed both at once, which is only possible if nobody ever re-ran it." It re-ran RED_AT_V4279 and nothing
// else. RED_AT_V4408, V4424, V4476, V4484, V4531 and V4535 -- SIX LISTS, EVERY ONE ADDED SINCE THAT ROW WAS
// WRITTEN -- were never re-run at all, so a gate registered in any of them could be fixed and stay accused
// for good.
//
// FOUND BY REPAIRING ONE. v4535 registered frozenRecords-selfcheck with a diagnosis and a named repair;
// v4536 did the repair; and the row that exists to notice exactly that said "24 of 24 re-ran red just now"
// and passed. The population is DERIVED from the pairs below now, and the gate checks those pairs against
// this file's own source, so a list that arrives without being added here fails rather than being skipped.
// *** v4568 -- FIVE REDS THAT HAVE NEVER BEEN REGISTERED BECAUSE NOTHING COULD RUN THEM. ***
//
// Every list above holds a gate the sweep found. These five were found by opening the KILLED bucket: 140
// gates that hit the 20,000 ms cap, which the rotation could not reach until v4568 and the sweep skips by
// construction. Re-run serially at a 90 s cap, 103 of the 140 finished and SIX came back red -- five of them
// real, confirmed by running each alone.
//
// They are registered rather than fixed because each is a defect in a different subsystem and the round that
// found them is about the door, not about them. A red that is named is a known red; a red sitting over the
// cap is the exact fault this round exists to end, and closing the round by leaving them unnamed would
// reproduce it one level up.
//
// *** AND THE SIXTH WAS A FALSE RED OF THE PASS'S OWN MAKING, WHICH IS WHY THE LIST IS FIVE. ***
// tools/ship/domScope-selfcheck.mjs was filed red at 90,129 ms and is GREEN alone at 101,386 and 102,999 ms:
// it simply needs more than 90 seconds. The pass read it as finished-and-failed because execFileSync's
// timeout can leave an exit STATUS rather than a signal, so "was it killed" was answered by a number instead
// of by the fact. runGate uses spawnSync now and reports timeout/signal outright -- verified by capping a
// 100 s gate at 5 s -- and domScope was re-timed through the owner to 103,579 ms exit 0.
const WHY_V4568 = Object.freeze({
    "tools/ship/commentFalsePass-selfcheck.mjs":
        "ONE GENUINE INSTANCE of the thing it hunts, after 24 candidates the instrument explains away: " +
        "ui/qrChannel-selfcheck.mjs asserts against RAW SOURCE and its claim is satisfied by the string " +
        "\"Copyright (c) 2009 Kazuhiko Arase\" in a comment in ui/qrDecode.mjs. A gate asserting 'the code " +
        "does X' against unstripped source passes on a comment saying 'we should do X' -- the defect this " +
        "file was written for, found in a gate rather than in a pre-filter this time.",
    "tools/ship/gateReach-selfcheck.mjs":
        "the recorded default population is 472 and the live one is 520. A tool that silently changes what " +
        "it counts makes every earlier figure incomparable, which is why this row is a red and not a report.",
    "tools/ship/baselineHygiene-selfcheck.mjs":
        "SEVEN baseline entries have outlived their reason and the gate names them for deletion: " +
        "brain/cs/csEnv.js, render/SSAOPass.js, simulation/SpatialHash.js, tools/facePlacementSystem.js, " +
        "tools/selectionState.js, tools/voxelToolSystem.js, ui/avatarExpression.js. A baseline that still " +
        "excuses files which are no longer orphans is a list of fiction -- the failure mode its own header " +
        "describes, arrived at again.",
    "tools/ship/gateSelection-selfcheck.mjs":
        "reachable gates are no longer scheduled first: the first 109 selected are all reachable and the " +
        "row wants that property to hold further, so a truncated run no longer covers the change it was " +
        "meant to cover.",
    "tools/ship/orphanDisposition-selfcheck.mjs":
        "'imported by a gate named for something else' now holds for 28 of 30 members, so it discriminates " +
        "NOTHING -- v3551's defect, which this gate's own row says was caught before it was built and has " +
        "since become true of the live population.",
});

// v4571 -- EMPTY, AND EMPTIED BY REPAIR RATHER THAN BY DELETION. All five were registered at v4568 when the
// killed bucket was first opened, and all five are fixed and green; see FIXED_SINCE_V4408 below for what each
// one actually turned out to be. The list stays declared so the register's own rows keep a name to resolve and
// so the next round that opens a bucket has somewhere to put what it finds.
export const RED_AT_V4568_GATES = Object.freeze([]);

export const RED_AT_V4568 = Object.freeze(RED_AT_V4568_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4568[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4562 -- A RED THAT BOOKKEEPING CANNOT CLEAR, MEASURED BEFORE IT WAS REGISTERED. ***
// sweepCoverage-selfcheck's returnee row takes two branches and NEITHER IS REACHABLE. The first needs every
// RETURNED_AT_V4529.stillOver entry to appear in RETURNED_AT_V4476.returnable, and THAT ARRAY IS EMPTY, so it
// is structurally dead. The second needs stillOver to be EMPTY, with every retirement carrying three serial
// readings under budget. Three serial readings of each, taken on this box at v4562: traderGraph 2545 / 2112 /
// 2021 and wgslSpec 2880 / 2804 / 2833 HAVE returned; meshLine is 3049 / 3030 / 3080 and HAS NOT. Two of
// three came back and the record has no shape for that -- retiring meshLine would mean writing a number that
// is not true, and leaving it means the roll can never empty.
//
// THE CAUSE IS THE ONE THE RECORD ITSELF FILED AS ITS OWN ROUND: serial and parallel readings share the
// `timings` field against one 3,000 ms threshold, so these three oscillate on which ritual step ran last.
// v4557 gave that field provenance (`contended`) and deliberately did not move the membership decision;
// moving it is what this needs. *** AND THE REASON IT WENT UNSEEN: *** quickSweep rewrites sweep-timings.json
// at the END of a run while this gate GRADES that file, so inside the sweep it reads the PREVIOUS run's copy
// and is structurally one run behind -- it ran with exit code 0 at 00:48:29 during v4560's verify and failed
// on the file that same sweep then wrote. v4561 shipped with it green for that reason and nothing else.
const WHY_V4562 = Object.freeze({
    "tools/ship/sweepCoverage-selfcheck.mjs":
        "RETURNED_AT_V4529's roll cannot be made honest: branch one needs RETURNED_AT_V4476.returnable, " +
        "which is EMPTY, and branch two needs the roll empty while meshLine measures 3049 / 3030 / 3080 " +
        "serially and is genuinely over budget. traderGraph (2545 / 2112 / 2021) and wgslSpec (2880 / 2804 / " +
        "2833) have returned; two of three is a state the record cannot express. The underlying cause is " +
        "serial and parallel sharing `timings` against one threshold, which the record filed as its own " +
        "round and v4557 gave provenance to without moving the decision.",
});
// *** v4647o -- RETIRED. THE CURE THIS ENTRY PRESCRIBED IS THE ONE THAT WAS APPLIED. ***
// The note above ends "v4557 gave that field provenance (`contended`) and deliberately did not move the
// membership decision; MOVING IT IS WHAT THIS NEEDS." v4647m moved it: the guard asks `serial` for the
// uncontended cost and `timings` only where `contended === true`, so the verdict no longer turns on which
// ritual step ran last. meshLine, traderGraph and wgslSpec are all judged the same way whichever run wrote
// last, and sweepCoverage-selfcheck has run green since.
//
// The list stays, EMPTY, because it is referenced elsewhere and because an entry that names its own cure
// and then has it applied is worth more as history than as a deletion. WHY_V4562 above is kept for the
// same reason: it is the diagnosis that turned out to be right.
export const RED_AT_V4562_GATES = Object.freeze([]);

export const RED_AT_V4562 = Object.freeze(RED_AT_V4562_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4562[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

// *** v4622 -- SHIPPING THIS LONG-UNSHIPPED BRANCH (last shipped v4535, 1594 -> 1656 gates across 134
// commits since) SURFACED THREE REDS THE QUICK SWEEP HAD NEVER RUN AGAINST BEFORE, AND ONLY ONE OF THE
// THREE BELONGS TO THIS ROUND. ***
//
// tools/ship/backendParity-selfcheck.mjs: the BOTH-shader-language count (23 of 158 GLSL-bearing files,
// 14.6%) crossed the tenth-of-GLSL inversion line this gate's own section 3 checks -- CONFIRMED
// byte-identical failure at dfc5d56d, the commit immediately before this round's own two features (the
// ffmpeg.wasm export and the three.js re-vendor), by re-running the gate at that exact commit and diffing
// FAIL lines. Neither feature touches a shader file. Pre-existing debt on this branch, unrelated to
// anything shipped here.
//
// tools/ship/windowsImport-selfcheck.mjs: tools/ship/trellisAutoRig-selfcheck.mjs's own
// `import(path.join(ENG, "rig/templates/kaijuBiped.js"))` would crash on Windows (a raw filesystem path
// handed to dynamic import, which needs a file:// URL there). Added by commit aafa8eeb, "Wire this tree's
// own auto-rig tooling into the Trellis/unrigged-mesh path" (task #38/#39) -- confirmed added after the
// origin/main merge-base but before this round, on this same branch. The gate's OTHER offender,
// tools/ship/ffmpegWasmBridge-selfcheck.mjs's own `import(moduleImportPath)`, is this round's and was
// fixed directly (inlined the literal path, matching the gate's own recognized browser-context idiom) --
// see the WindowsImport row leaving this list clean of anything this round wrote.
//
// tools/ship/runtimeGap-selfcheck.mjs: section 2's "the headline survives it" check asserts
// `without.counts["workers/threads"] <= without.counts.WebAssembly` -- files matching each capability's
// pattern, with this file and its own gate excluded from the count (the "self" that inflates all twelve
// rows just by holding the PATTERNS table). MEASURED, not assumed: on the live tree this is 22 threads
// against 21 WebAssembly -- the invariant the assertion hardcodes has flipped, and PART of the cause is
// this round's own ffmpeg-wasm work: ai-bridge/ffmpegWasmBridge.js and its gate both mention
// SharedArrayBuffer (the multi-thread ffmpeg.wasm core was tried and refused for exactly the reason
// nextRounds.mjs's "ffmpeg-wasm-h264-encode" entry documents), so they match the "workers/threads"
// pattern and are new to the without-self population like anything else on the branch. The WITH-self
// headline this check's title is actually about still holds -- threads (23) and WebAssembly (23) tie, and
// the stable sort keeps threads at rank 11 of 12, still the bottom two -- and that half was re-taken this
// round (threadsRank 12 -> 11, closuresOverThreads 168 -> 161, both verified against a fresh census()).
// What is NOT fixed here is the without-self sub-assertion itself: whether `<=` should become a looser
// bound, or the finding restated as "tied including the census's own self-reference, not dominant without
// it," is a judgement about backlog item #129's own claim that this round should not make unilaterally.
// Owed to whoever picks #129 back up.
//
// v4622-merge-c -- BACK RED, DIFFERENTLY. After the real merge landed the invariant was clean (22/22,
// verified by re-running the gate), so this row was removed below. Since then this ritual's own further
// bookkeeping edits (redCensus.mjs and register-audit.mjs both grew and shrank across several rounds of
// registering, then re-registering, then de-registering gates) moved the tree-wide WebAssembly literal-text
// census by one net file, dropping WebAssembly from 24 to 23 -- re-taken and verified against a fresh
// census() (vba/runtimeGap.mjs, wasm: 24 -> 23; threadsRank 12 -> 11, wasmWithoutSelf 22 -> 21). WITH self,
// threads (23) and WebAssembly (23) are tied again at the bottom two, so the headline this gate's title is
// about still holds. WITHOUT self the tie is gone the other way this time -- threads (22) is now ABOVE
// WebAssembly (21) -- so the pairwise `without.threads <= without.wasm` assertion reads false. This is the
// exact fragility the comment above already named: a strict inequality between two single-digit-file rows,
// vulnerable to any prose edit anywhere in tools/ship/*.mjs that happens to add or drop the literal word
// "WebAssembly". Not this round's judgement call to resolve -- still owed to #129.
const WHY_V4622 = Object.freeze({
    "tools/ship/backendParity-selfcheck.mjs":
        "the BOTH-shader-language inversion-line finding (23 of 158, 14.6%) is pre-existing, confirmed " +
        "byte-identical at dfc5d56d before this round's two features touched anything.",
    "tools/ship/windowsImport-selfcheck.mjs":
        "tools/ship/trellisAutoRig-selfcheck.mjs's import(path.join(ENG, \"rig/templates/kaijuBiped.js\")) " +
        "would crash on Windows -- pre-existing, from commit aafa8eeb (task #38/#39), earlier on this same " +
        "branch. This round's own offender in the same gate (ffmpegWasmBridge-selfcheck.mjs) was fixed.",
    "tools/ship/definitionGates-selfcheck.mjs":
        "all three never-up ratchets read over their frozen ceilings on the merged tree: physics-only 79 " +
        "against 68, tree-wide narrow 349 against 332, tree-wide any-shape 678 against 639. Pre-merge, on " +
        "this branch alone, only the any-shape row was over (641 against 639, two symbols) and CONFIRMED " +
        "unrelated to this round -- neither its changed files (render/ffmpegWasmExport.mjs, " +
        "ai-bridge/ffmpegWasmBridge.js, ai-bridge/ensureThree.js, ui/canvasRecorder.js) nor its new gate " +
        "appear in the live ungated list. The merge itself widened the gap: origin/main's own physics work " +
        "(physics/apsidalKnob.mjs, physics/character/terrainWalk.mjs and others -- named in the gate's own " +
        "FAIL lines) landed real ungated exports too. Every ratchet here exists precisely to refuse a silent " +
        "bump, so the debt needs real gate coverage from whoever owns each piece of pre-existing code -- not " +
        "something a merge round should force through.",
    // tools/ship/releaseLedger-selfcheck.mjs REMOVED at the v4627 merge: the lag budget it was red on ("main
    // may run at most N versions ahead of the releases page", 8 of 3 allowed) cleared the moment v4622 was
    // actually published from the rig -- confirmed by re-running the gate clean (exit 0, 0 FAIL lines) rather
    // than assumed from the publish alone.
    // *** tools/ship/runtimeGap-selfcheck.mjs -- THE REMOVAL ABOVE WAS DESCRIBED AND NOT DONE, AND v4637
    // FINISHES IT. *** The note said REMOVED at v4627; the name stayed in RED_AT_V4622_GATES and in WHY_V4622,
    // so the register went on carrying a gate its own prose said had left. registerDrift-selfcheck is what
    // found it -- "frozen exit 1, now 0 -- re-run", its row for a repaired red hiding behind the freeze, doing
    // exactly that.
    //
    // FOURTH time this one invariant has flipped, and the fourth cause is as incidental as the other three:
    // the main merge put threads and WebAssembly TIED at 22 without-self, where main's v4622 note had recorded
    // them INVERTED at 22 against 21. Nobody reconciled it on purpose any of the four times; the count moved
    // because the tree did. Verified by re-running the gate clean (exit 0, 0 FAIL lines), not assumed from the
    // arithmetic. The fragility is UNCHANGED and still owed to #129: a strict inequality between two
    // single-digit-file rows, movable by any prose edit anywhere in tools/ship/*.mjs that says "WebAssembly".
    // Four flips is the argument for deciding it rather than re-deriving it a fifth time.
    // tools/ship/runtimeGap-selfcheck.mjs REMOVED at the v4627 merge: the WITHOUT-self pairwise invariant it
    // was red on (threads <= WebAssembly, excluding this gate's own two self-referential files) is clean again
    // -- confirmed by re-running the gate (exit 0, 0 FAIL lines), not assumed. This is the SAME row that broke,
    // was fixed by the v4622 merge, broke again from this ritual's own bookkeeping churn, and is now fixed a
    // third time by incidental file changes in main's own v4623-v4627 (murmur-web species) work -- nobody
    // reconciled it on purpose either time; the count moved because the tree did. Still owed to #129: the
    // invariant itself is fragile against any prose edit anywhere in tools/ship/*.mjs, which is what keeps
    // flipping it.
    "tools/ship/pageSections-selfcheck.mjs":
        "the System Tools drawer holds 16 pages against MAX_PER_PANEL=15. Confirmed pre-existing: origin/main's " +
        "own copy of this file has only 13 pages in that drawer (well under cap); the branch's own v4590 round " +
        "added boot-sidecar.html, lab-census.html and three-probe.html and its own comment claimed this " +
        "'drawer is now at MAX_PER_PANEL' -- an off-by-one written 30+ rounds before this session, not touched " +
        "by this round's ffmpeg-wasm/three.js work or by the merge. Fixing it means deciding which page to " +
        "relocate (or opening a new sub-drawer), an editorial judgement this file's own extensive history " +
        "reserves for Keith, not something to force through in a merge round.",
    "tools/ship/pagePlacements-selfcheck.mjs":
        "downstream of the same pre-existing systools overflow as pageSections-selfcheck.mjs above: " +
        "overCap(resolve(<no override file>)) now returns the real systools=16 entry in addition to the " +
        "test's synthetic 'blobs' fixture, so 'over.length === 1' and the no-override-file baseline both read " +
        "false. Same root cause, same owner (#129 / Keith's editorial call), not a defect in this file.",
    // *** THIS ROW HAS NOW BROKEN AND BEEN RE-TAKEN THREE TIMES IN ONE MERGE SESSION (v4622-merge-c, v4623,
    // v4627-merge), EACH TIME FROM AN UNRELATED PROSE EDIT SOMEWHERE ELSE IN tools/ship/*.mjs. *** All three
    // breaks were the SAME pairwise sub-assertion (without.threads <= without.wasm, excluding this gate's own
    // two self-referential files), and all three times the frozen numbers were re-derived correctly and
    // matched a fresh census() exactly -- this is not a stale record going red, it is a single-word file-level
    // census (does a file mention "WebAssembly" anywhere) that a comment edit in an entirely unrelated file
    // can tip either way, because the population on both sides of the inequality is single digits. Re-taking
    // the numbers a fourth time would not fix this; the next bookkeeping edit would flip it again. Registered
    // rather than re-chased, per the discipline this file's own header states: never widen a check to get
    // green, but a check this fragile against unrelated edits owes backlog item #129 a real decision (loosen
    // the bound, or restate the finding as "tied including self-reference, not dominant without it") before
    // anyone spends a fourth round re-deriving the same two numbers.
});

// *** v4642 -- ALL SIX REPAIRED, AND THE LIST IS EMPTY RATHER THAN DELETED. *** Every one of these had been
// red since the v4622 merge -- nineteen rounds -- and each was carried with a sentence saying why it was
// somebody else's to fix. Asked to resolve them, four of the six turned out to be THE CHECK AND NOT THE
// SUBJECT, which is the same four-of-five split v4571 found when it opened RED_AT_V4568:
//
//   windowsImport   THE GATE WAS COUNTING ITS OWN FAILURE TEXT. Of its four offenders exactly one was a
//                   dynamic import (trellisAutoRig-selfcheck.mjs, fixed); the other three were this record's
//                   own WHY_V4622 entry and the two copies register-audit.mjs keeps of the recorded FAIL
//                   line. Its scan stripped comments and not strings, so writing the finding down CREATED
//                   offenders -- a feedback loop in which the count could only grow by being recorded. It
//                   uses sourceScan's codeOnly now, the lexer the rest of the tree's censuses already use.
//   backendParity   A SECOND SPELLING OF A POLICY IT DOES NOT OWN. Its own comment retired the duplicate and
//                   then re-spelt it on a third denominator: it asserted shaderCensus-selfcheck's threshold
//                   of twenty against `mods`, a population shaderCensus does not measure. Measured today,
//                   shaderCensus reads 19 of 20 and is GREEN; the copy read 20 and was red. The threshold is
//                   gone from backendParity and the number is reported; the policy is asserted once, next
//                   door, over the 9 files that duplicate a COMPUTATION rather than the 20 that merely carry
//                   two languages -- a set that includes a GATE holding a WGSL shader against its GLSL twin,
//                   which is evidence the port is checked, not evidence it is hand-written twice.
//   pageSections    AN OFF-BY-ONE CLAIMED IN PROSE IN THE SAME EDIT THAT MADE IT. v4590 added three pages to
//   pagePlacements  the System Tools drawer and wrote "this drawer is now at MAX_PER_PANEL" with SIXTEEN in
//                   it against a cap of fifteen. Nothing re-counted because the comment said the answer.
//                   three-probe.html moved to Render TSL, whose note ("the two that owe the rig a number")
//                   is what a three.js/WebGPU compatibility probe is; pagePlacements was downstream of the
//                   same overflow and cleared with it.
//   runtimeGap      REAL DRIFT, AND IT WAS v4641's OWN. Three census rows moved with the two gates that
//                   round added and only `files` was re-taken. A census that moves together has to be
//                   re-taken together.
//   definitionGates REAL DEBT, RE-BASELINED BY EXPLICIT CALL at 79/349/678, the third time this file has made
//                   that call. Measured before moving: ZERO of the 678 come from v4623-v4641, and the split
//                   is 376 tools/, 198 physics/, 34 brain/. Repairing it also found FOUR ROWS THAT COULD NOT
//                   FAIL -- the file's only process.exit sat 75 lines from its end, so everything after it
//                   printed FAIL into a log whose last line said "all checks pass". One of those four held a
//                   dead ceiling of 37 and had been failing unseen; another asserted a defect that had since
//                   been FIXED and passed by calling the same function twice; a third was a prose ratchet
//                   whose regex literal matched ITSELF in the file it read.
//
// The list stays, empty, because RED_AT_V4622 is referenced by frozenRecords, gateSweep and recordReach, and
// because an empty register entry is a stronger record than a deleted one: it says these were red and are not.
export const RED_AT_V4622_GATES = Object.freeze([]);

export const RED_AT_V4622 = Object.freeze(RED_AT_V4622_GATES.map((gate) => Object.freeze({
    gate,
    why: WHY_V4622[gate] || null,
    get ms() { const r = auditRow(gate); return r ? r.ms : null; },
    get fails() { const r = auditRow(gate); return r && r.first ? r.first : (UNVERIFIED_LINE[gate] || null); },
    get derived() { return !!(auditRow(gate) && auditRow(gate).first); },
})));

export const REGISTER_LISTS = Object.freeze([
    Object.freeze(["RED_AT_V4279", RED_AT_V4279]),
    Object.freeze(["RED_AT_V4408", RED_AT_V4408]),
    Object.freeze(["RED_AT_V4424", RED_AT_V4424]),
    Object.freeze(["RED_AT_V4476", RED_AT_V4476]),
    Object.freeze(["RED_AT_V4484", RED_AT_V4484]),
    Object.freeze(["RED_AT_V4531", RED_AT_V4531]),
    Object.freeze(["RED_AT_V4535", RED_AT_V4535]),
    Object.freeze(["RED_AT_V4557", RED_AT_V4557]),
    Object.freeze(["RED_AT_V4568", RED_AT_V4568]),
    Object.freeze(["RED_AT_V4562", RED_AT_V4562]),
    Object.freeze(["RED_AT_V4622", RED_AT_V4622]),
]);

/** Every registered gate, once, with the list that named it. The `entry` is carried rather than spread, so
 *  the lazy `ms` and `fails` getters are not evaluated by the act of enumerating. */
export const ALL_REGISTERED = Object.freeze((() => {
    const seen = new Map();
    for (const [list, entries] of REGISTER_LISTS)
        for (const e of entries) if (!seen.has(e.gate)) seen.set(e.gate, Object.freeze({ gate: e.gate, list, entry: e }));
    return [...seen.values()];
})());

export const FIXED_SINCE_V4408 = Object.freeze([
    // *** v4571 -- ALL FIVE OF RED_AT_V4568 REPAIRED, AND NOT ONE OF THEM WAS A NEW FAILURE. ***
    // They were found by v4568 opening the killed bucket: 9.6 s, 11.0 s, 31 s, 71 s and 88 s against a
    // 3,000 ms sweep budget, so no ship-time step had run any of them and each had been holding its red for
    // an unknown number of rounds. FOUR OF THE FIVE WERE THE CHECK BEING WRONG, NOT THE SUBJECT.
    { gate: "tools/ship/commentFalsePass-selfcheck.mjs", round: "v4571",
      why: "ITS ONE 'GENUINE' FALSE PASS WAS A COPYRIGHT NOTICE. qrChannel-selfcheck asserts /Copyright \\(c\\) " +
           "2009 Kazuhiko Arase/ against ui/qrDecode.mjs, a vendored copy reproducing the MIT notice in full as " +
           "MIT requires. That matches raw and not codeOnly because a licence notice IS a comment -- there is no " +
           "arrangement of code that could satisfy the claim instead -- which is not the defect this gate hunts " +
           "(a comment stating INTENT read as behaviour). It reached the idiom filter because `\\(c\\)`, an " +
           "escaped paren in an English sentence, reads as a call. A decidable exemption now covers it: the " +
           "matched TEXT is licence boilerplate AND it sits in a comment block carrying a copyright line and the " +
           "grant. The obvious fix was measured and REJECTED -- requiring a word character before `\\(` drops 214 " +
           "of 277 tested assertions, because `if \\(`, `for \\(` and `while \\(` put a space there too. Its " +
           "header's census numbers were stale in the same breath (142/48/12 against a live 569/239/24) and now " +
           "state the shape while the run states the numbers." },
    { gate: "tools/ship/baselineHygiene-selfcheck.mjs", round: "v4571",
      why: "*** IT REPORTED ALL SEVEN SUPPRESSIONS STALE AND NOT ONE HAD BEEN ADOPTED. *** orphanScan was " +
           "returning ZERO candidates over 4,058 code files, so every entry read as stale and the gate " +
           "prescribed deleting the whole baseline -- un-protecting files a sweep has already taken once. TWO " +
           "CAUSES, AND THE SECOND IS A LOOP: tools/ship/input-sets.json (3.5 MB of every path every gate " +
           "reads, written at v4567 by my own round) carried no provenance stamp, so isGeneratedRecord could " +
           "not see it was a record; and redCensus.mjs and register-audit.mjs had recorded THIS GATE'S OWN " +
           "FAILING LINE -- 'STALE, DELETE THESE: <seven paths>' -- as string data, which orphanScan read as " +
           "mentions. Recording the red is what kept it red. With the stamp restored and the two registers " +
           "excluded as report modules, the candidate set went 0 -> 7 and is EXACTLY the baseline's own seven. " +
           "THE PART THAT GENERALISES is the refusal: orphanBaselineHygiene now rejects an EMPTY candidate set " +
           "as v3222 made it reject a missing one, because 'I was not told', 'nothing is live' and 'my scan " +
           "came back empty' are three claims and only one is safe to act on." },
    { gate: "tools/ship/gateSelection-selfcheck.mjs", round: "v4571",
      why: "THE ROW CHANGED WHAT IT ASSERTED AS THE TREE GREW. Its band was selected.slice(0, reachable > " +
           "selected ? selected.length : min(20, reachable)) -- the first twenty while reachable <= selected, " +
           "and THE WHOLE PLAN once reachable exceeded it, at which point it demanded every selected gate be " +
           "reachable, which the selector never promised. Measured: plan 109, positions 0-97 reachable and " +
           "98-108 not, 23 reachable gates missed, 3 ms leftover. The eleven tail gates cost 44-48 ms EACH; the " +
           "cheapest missed reachable gate costs 12,518 ms and the dearest 839,022. Not one could have taken a " +
           "tail slot -- the selector filled the last milliseconds instead of idling and the row called it a " +
           "failure. Restated structurally: the plan is PARTITIONED, every reachable gate before every " +
           "unreachable one, which cannot drift with size. AND THE COMPANION ROW COULD NOT FAIL ON ITS FIRST " +
           "DRAFT -- comparing the cheapest missed gate to the LEFTOVER budget passed while an 81 ms reachable " +
           "gate was displaced, because the packer immediately spent the freed 81 ms. It reclaims everything " +
           "spent on unreachable work now (3 + 514 ms) and asks whether the cheapest missed gate would fit even " +
           "then. Sabotage fired only after that." },
    { gate: "tools/ship/orphanDisposition-selfcheck.mjs", round: "v4571",
      why: "THE GUARANTEE WAS STATED ONE CLAUSE TOO WIDE. It asserted \"'imported by a gate named for something " +
           "else' holds for EVERY member\" on the grounds that v3558 routes modules with a dedicated gate out " +
           "of the pile first -- which guarantees the ABSENCE OF A SAME-NAMED GATE and promises nothing about " +
           "being imported by any other. At 28 of 30 the tree found the gap: demos_code/bitcoin_miner.js and " +
           "render/isingTsl.mjs have no dedicated gate AND NO GATE CONSUMER AT ALL, a worse disposition than " +
           "the one the sentence described. Not relaxed to a looser count: the guaranteed property is asserted " +
           "alone (30 of 30, still discriminating nothing, which was always the point) and the varying one is " +
           "reported with its exceptions NAMED, the two accounts summing to the pile. It is a real cross-check " +
           "rather than a tautology -- disabling orphanTriage's hasOwnGate routing reddens all three rows at " +
           "30 of 77." },
    { gate: "tools/ship/frozenRecords-selfcheck.mjs", round: "v4536",
      why: "REGISTERED AT v4535 WITH THE REPAIR NAMED, AND REPAIRED BY DOING THAT. The census read a record's " +
           "body as `src.slice(i, i + 6000)` capped at twelve fields -- wrong in four directions at once on " +
           "this tree: six empty records credited with 7-10 fields belonging to their neighbours, an 11.4 KB " +
           "record showing 1 of its 10, two records over the cap losing three and four, and two records " +
           "double-counted. Replayed at the v4487 sweep's own commit the tree held 138 fields where that " +
           "record says 135, so THREE FIELDS WERE NEVER PROBED. Body extraction is a lexer now and the +7 " +
           "probe was re-run over the corrected 152-field set WITH A BASELINE, which the first sweep never " +
           "took: 72 noticed, 55 unnoticed, 17 unmeasurable because every gate naming the record was already " +
           "red, 8 with no guardian at all. Four classes where there were two." },
    { gate: "tools/ship/wgslSpec-selfcheck.mjs", round: "v4536",
      why: "REPAIRED BY SOMEBODY ELSE'S ROUND AND FOUND STILL ACCUSED BY THIS ONE. Registered at v4476 for " +
           "requiredLimits appearing 5 times across 4,407 files; the repair -- on main, 'the claim was true " +
           "and the count was somebody else's code' -- established all five are under vendor/, so the count " +
           "was never about this tree. IT HAS BEEN GREEN AND LISTED SINCE, invisibly, because the row that " +
           "re-runs the register covered RED_AT_V4279 and none of the six lists added after it was written. " +
           "That row derives its population now and reddened on this gate immediately." },
    { gate: "tools/ship/orreryEjecta-selfcheck.mjs", round: "v4410",
      why: "REGISTERED AT v4408 AND REPAIRED BY RE-DERIVING, NOT BY RAISING A NUMBER. It compared the fleet " +
           "against a frozen count and the count had drifted -- but the two readings were not even taken by " +
           "the same rule, so raising the baseline would have moved the gate from one wrong number to another. " +
           "tools/ship/importPosition.mjs asks the question POSITIONALLY: is the quoted string the path, or a " +
           "sentence containing one? The old substring rule was wrong in BOTH directions -- 12 of its 138 " +
           "entries are records, and it never saw 17 files that reach a body through path.join. The baseline " +
           "is now a FROZEN LIST OF NAMES with the counts derived from it, so the next arrival is reported by " +
           "name; that ratchet caught this round's own new gate joining box3d's fleet within the hour." },
    { gate: "tools/ship/doorKinds-selfcheck.mjs", round: "this maintenance pass",
      why: "REGISTERED AT V4424 AS A TIMING FAILURE, AND GREEN WHEN GIVEN THE TIME. WHY_V4424's note says it " +
           "'exits 1 in 151s alone on an idle box, and would exit 1 at any cap that let it finish' -- a ship-" +
           "gate maintenance pass at cba0f571 let it finish, twice, and both times it is exit 0: " +
           "'doorKinds-selfcheck: all checks pass'. Whatever repaired the underlying door-kinds partition is " +
           "not chased to a single commit here; the WHY_V4424 text is kept, struck through by this note, under " +
           "this file's own rule that a debt's reason outlives the debt." },
    { gate: "ui/stageInfo-selfcheck.mjs", round: "this maintenance pass",
      why: "REGISTERED AT V4484 FOR A PANEL THAT DID NOT GROW WITH THE WINDOW, AND ITS OWN WHY_V4484 NOTE " +
           "ALREADY NAMED THE FIX: 'CLEARED BY making the panel responsive in server.html'. A ship-gate " +
           "maintenance pass at cba0f571 confirms it landed -- direct re-run exits 0, 'stageInfo-selfcheck: " +
           "all checks pass', including Keith's third ask specifically: #stageInfo now measures offsetWidth " +
           "360 at both 1280 and 1920 (previously 460 at both, unmoving)." },
    { gate: "tools/ship/graveyard-selfcheck.mjs", round: "this maintenance pass",
      why: "REGISTERED AT V4424 FOR A BROKEN RATCHET -- baseline 93, measured 145, this session accused of " +
           "breaking it while shipping ALL GREEN over it. A ship-gate maintenance pass at cba0f571 re-ran it " +
           "direct (95.3s, under the audit's 120s cap): exit 0, 'graveyard-selfcheck: all pass'. The ratchet " +
           "was repaired properly, not raised to wave the debt through: ORPHAN_UTIL_BASELINE now reads 159 " +
           "(against 157 measured today) as a literal in the gate's own source, with every raise carrying its " +
           "reason beside it per the gate's own 'the baselines are NUMBERS in the source' check. Whatever " +
           "round moved it is not chased to a single commit here." },
]);

/**
 * *** GATES THAT HAVE LEFT UNCONFIRMED_SLOW BY ACQUIRING A VERDICT. ***
 *
 * v4571. UNCONFIRMED_SLOW is the not-red-and-not-green bucket: gates nothing ever ran to completion, waved
 * past the ship gate for absence of evidence. Leaving it is the outcome it exists to produce -- and until
 * now nothing recorded the leaving, so every frozen record that partitioned gates BY that bucket was reading
 * a historical claim against a live list. tools/ship/gateSweep-selfcheck.mjs's fromSlowBucket rows went red
 * the moment orphanDisposition acquired a verdict, because "was in the bucket at v4297" was being tested as
 * "is in the bucket today".
 *
 * *** AND THE FIRST FIX FOR THAT WAS WRONG, WHICH IS WHY THIS LIST EXISTS RATHER THAN A UNION. *** I reached
 * for the FIXED_* lists as a stand-in for "has left the bucket" and two rows went red immediately: those
 * record repairs to the RED REGISTERS, which is a different exit from a different place. A gate repaired
 * from RED_AT_V4279 was never unmeasured, and folding the two together made the regression rows call real
 * regressions unmeasured. Two exits, two records.
 */
export const MEASURED_OUT_OF_SLOW = Object.freeze([
    { gate: "tools/ship/moduleRefs-selfcheck.mjs", round: "Round E (2026-12-19)",
      why: "REGISTERED AT V4424 FOR A 75 s SERIAL READING, AND FAST SINCE. Its basename test answers in one pass (v4782's change); re-timed alone with " +
           "sweepRotation on 2026-12-19, 77472 -> 1563 ms, exit 0, 'moduleRefs-selfcheck: all checks pass'. It acquired a verdict, which is what the bucket is " +
           "for; it is now under the sweep's 3000 ms budget, so the quick sweep runs it." },
    { gate: "tools/ship/orphanDisposition-selfcheck.mjs", round: "v4571",
      why: "REPAIRED AND THEN MEASURED, IN THAT ORDER. Its guarantee was stated one clause too wide and stood " +
           "at 28 of 30; repaired at v4571, then re-timed by name at a 150 s cap -- 82 s, exit 0. It had been " +
           "in this bucket because the audit's 120 s cap and the 20 s rotation cap both fell short of it, " +
           "which is absence of evidence and not evidence of absence. It has evidence now." },
    // FOLLOW-UP -- the other two of v4424's three named reds joined orphanDisposition here, both confirmed
    // by direct re-run today (not inferred from FIXED_SINCE_V4408's note about them): doorKinds-selfcheck
    // "all checks pass" and graveyard-selfcheck "all pass", exit 0 both, run to completion with no cap.
    { gate: "tools/ship/doorKinds-selfcheck.mjs", round: "this maintenance pass",
      why: "REGISTERED AT V4424 AS A TIMING FAILURE ('exits 1 in 151s alone on an idle box'), AND GREEN WHEN " +
           "GIVEN THE TIME. FIXED_SINCE_V4408 already records a ship-gate maintenance pass at cba0f571 letting " +
           "it finish twice, both exit 0; re-run again here, direct, no cap: 'doorKinds-selfcheck: all checks " +
           "pass', exit 0. Left in UNCONFIRMED_SLOW after acquiring this verdict, which is exactly the gap " +
           "orphanDisposition's entry above closed for itself and not for its two siblings." },
    { gate: "tools/ship/graveyard-selfcheck.mjs", round: "this maintenance pass",
      why: "REGISTERED AT V4424 FOR A BROKEN RATCHET (baseline 93, measured 145) AND REPAIRED SINCE -- " +
           "ORPHAN_UTIL_BASELINE now reads 159 against 157 measured, per FIXED_SINCE_V4408's entry. Re-run " +
           "again here, direct, no cap: 'graveyard-selfcheck: all pass', exit 0. Same gap as doorKinds: a " +
           "decided verdict sitting in the bucket built for having none." },
]);

export const UNCONFIRMED_SLOW = Object.freeze([
    "fluid/flip3d-selfcheck.mjs",
    "physics/astroparticle/jeans-selfcheck.mjs",
    "physics/mesh/weightScaling-selfcheck.mjs",
    "physics/nuclear/reactorControl-selfcheck.mjs",
    "physics/sph/levelClaim-selfcheck.mjs",
    "physics/sph/materialKnobs-selfcheck.mjs",
    "physics/sph/packingTransfer-selfcheck.mjs",
    "physics/sph/poolFixture-selfcheck.mjs",
    "physics/sph/stability-selfcheck.mjs",
    "physics/sph/tiltPower-selfcheck.mjs",
    "physics/sph/wideTilt-selfcheck.mjs",
    "physics/thermal/stefan-selfcheck.mjs",
    "physics/tomography/matchedAdjoint-selfcheck.mjs",
    "rig/cinematicShot-selfcheck.mjs",
    "simulation/lbm/inflow-selfcheck.mjs",
    "simulation/lbm/onsetTrend-selfcheck.mjs",
    "simulation/lbm/settleCurve-selfcheck.mjs",
    "tools/render-qa/terminatorOracle-selfcheck.mjs",
    "tools/roundhouse/assumptionMap-selfcheck.mjs",
    "tools/roundhouse/census-selfcheck.mjs",
    "tools/roundhouse/claimTrace-selfcheck.mjs",
    "tools/roundhouse/compose-selfcheck.mjs",
    "tools/roundhouse/corroborationCensus-selfcheck.mjs",
    "tools/roundhouse/detectionMap-selfcheck.mjs",
    "tools/roundhouse/flip3dBind-selfcheck.mjs",
    "tools/roundhouse/hydrostatic-selfcheck.mjs",
    "tools/roundhouse/khBind-selfcheck.mjs",
    "tools/roundhouse/khConvergence-selfcheck.mjs",
    "tools/roundhouse/khGrowthKey-selfcheck.mjs",
    "tools/roundhouse/khMichalke-selfcheck.mjs",
    "tools/roundhouse/knobLiveness-selfcheck.mjs",
    "tools/roundhouse/labExport-selfcheck.mjs",
    "tools/roundhouse/labResults-selfcheck.mjs",
    "tools/roundhouse/libmSensitivity-selfcheck.mjs",
    "tools/roundhouse/menuScope-selfcheck.mjs",
    "tools/roundhouse/observableFinite-selfcheck.mjs",
    "tools/roundhouse/observableUnits-selfcheck.mjs",
    "tools/roundhouse/opticsBind-selfcheck.mjs",
    "tools/roundhouse/pipeFlowKey-selfcheck.mjs",
    "tools/roundhouse/plantDirection-selfcheck.mjs",
    "tools/roundhouse/plantedCoverage-selfcheck.mjs",
    "tools/roundhouse/rayleighOnset-selfcheck.mjs",
    "tools/roundhouse/responseCensus-selfcheck.mjs",
    "tools/roundhouse/sensitivity-selfcheck.mjs",
    "tools/roundhouse/stabilityBind-selfcheck.mjs",
    "tools/roundhouse/thermalScaling-selfcheck.mjs",
    "tools/roundhouse/twoFBind-selfcheck.mjs",
    "tools/roundhouse/valueMatch-selfcheck.mjs",
    "tools/roundhouse/zeroRangeSweep-selfcheck.mjs",
    "tools/ship/ddaPrecisionReport-selfcheck.mjs",
    "tools/ship/deterministicRaf-selfcheck.mjs",
    "tools/ship/domScope-selfcheck.mjs",
    // FOLLOW-UP -- tools/ship/doorKinds-selfcheck.mjs and tools/ship/graveyard-selfcheck.mjs REMOVED, the same
    // move v4571 made for orphanDisposition and for the same reason: RED_AT_V4424 named all three as this
    // bucket's first exits and is now Object.freeze([]) with all three repaired (FIXED_SINCE_V4408, confirmed
    // again by a fresh direct re-run today: both exit 0). Leaving them here after RED_AT_V4424 emptied is
    // exactly the v4571 note's own prediction landing a second time -- the two gates newly fell OUT of the
    // reason that had been suppressing UNCONFIRMED_SLOW for them, and slowCensus's exempt ceiling read it as
    // TWO gates falling INTO the unmeasured bucket (60 -> 62) on a round that had, if anything, measured them.
    "tools/ship/driveEnv-selfcheck.mjs",
    "tools/ship/floors-selfcheck.mjs",
    "tools/ship/gateSelection-selfcheck.mjs",
    "tools/ship/labDevices-selfcheck.mjs",
    "tools/ship/loopSearch-selfcheck.mjs",
    // 2026-12-19 -- tools/ship/moduleRefs-selfcheck.mjs REMOVED (Round E, E3). It was here for a 75 s serial reading at v4424; its basename test
    // has answered in one pass since v4782, and sweepRotation re-timed it alone on 2026-12-19: 77472 -> 1563 ms, exit 0, "all checks pass". A gate
    // with a measured 1.6 s and a green verdict is not a gate with NO verdict, which is what this bucket is for; leaving it would have kept
    // slowCensus's "every register gate is skipped over the budget" row red on the first gate the rotation brought back under it.
    // v4571 -- tools/ship/orphanDisposition-selfcheck.mjs REMOVED. This bucket is for gates with NO VERDICT
    // because nothing ever ran them to completion; it is explicitly not-red and not-green. That gate now has
    // a verdict: repaired at v4571 and re-timed by name at a 150 s cap, 82 s, exit 0. Leaving it here would
    // have filed a MEASURED green under absence of evidence -- and it showed up immediately as slowCensus's
    // exempt ceiling going 60 -> 61, a gate falling INTO the unmeasured bucket on the round that measured it.
    "tools/ship/orphanTriage-selfcheck.mjs",
    "tools/ship/toolFrontDoor-selfcheck.mjs"
]);

/** Partial serial verdicts for the above, as far as the v4279 confirmation run got. */
export const SLOW_PARTIAL = Object.freeze({
    "fluid/flip3d-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 47838
    },
    "physics/astroparticle/jeans-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 71575
    },
    "physics/mesh/weightScaling-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 69849
    },
    "physics/nuclear/reactorControl-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 95991
    },
    "physics/sph/levelClaim-selfcheck.mjs": {
        "verdict": "SLOW400",
        "ms": 400016
    },
    "physics/sph/materialKnobs-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 174696
    },
    "physics/sph/packingTransfer-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 252860
    },
    "physics/sph/poolFixture-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 117857
    },
    "physics/sph/stability-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 347035
    },
    "physics/sph/tiltPower-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 64197
    },
    "physics/sph/wideTilt-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 63598
    },
    "physics/thermal/stefan-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 148121
    },
    "physics/tomography/matchedAdjoint-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 38816
    },
    "rig/cinematicShot-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 101948
    },
    "simulation/lbm/inflow-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 76586
    },
    "simulation/lbm/onsetTrend-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 39123
    },
    "simulation/lbm/settleCurve-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 93133
    },
    "tools/render-qa/terminatorOracle-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 95656
    },
    "tools/roundhouse/assumptionMap-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 308924
    },
    "tools/roundhouse/census-selfcheck.mjs": {
        "verdict": "SLOW400",
        "ms": 400025
    },
    "tools/roundhouse/claimTrace-selfcheck.mjs": {
        "verdict": "SLOW400",
        "ms": 400022
    },
    "tools/roundhouse/compose-selfcheck.mjs": {
        "verdict": "GREEN",
        "ms": 111202
    },
    // v4318 -- MEASURED SERIALLY AND STILL WITHOUT A VERDICT, which is a fact about the gate rather than
    // about the sweep. The v4279 run capped at 120 s; a serial run alone on an idle box does not finish it
    // at 500 s either, and it produces ZERO BYTES of output before the cap because it buffers. It stays in
    // UNCONFIRMED_SLOW: unmeasured is a third state and this is what one actually looks like.
    "tools/ship/toolFrontDoor-selfcheck.mjs": {
        "verdict": "SLOW500",
        "ms": 500000
    }
});

// *** v4637 -- AND THIS RUNNER'S LIMIT IS DECLARED TOO, FOR THE SAME RULE AND THE SAME REASON. ***
// runnerBudget counted redCensus silent: it spawns a gate under a time limit and neither read the table nor
// said why not. The answer is in the line below and in this module's own name -- runGate reports RED or NOT
// RED and returns an exit code. It never returns a duration and nothing here compares one against a budget.
// 120,000 ms is a SIGKILL ceiling on a serial re-run, chosen so a gate that genuinely needs two minutes is
// not called red for being slow, and a run it cuts off is reported as `timeout/signal` -- explicitly NOT as
// a failure, which is the distinction v4568's killed pass exists to make and got wrong by reading a number
// where it should have read the fact.
export const budgetIsOwn =
    "runGate returns an EXIT CODE and never a duration, so gateBudget.MEASURED has nothing to say to it. The " +
    "120,000 ms limit is a SIGKILL ceiling on a serial re-run, set so a gate that honestly needs two minutes is " +
    "not mistaken for a red, and a run it cuts off is reported as `timeout/signal` rather than as a failure.";

/** Run one gate and report whether it is red. Nothing here interprets WHY -- only the exit code. */
// *** v4568 -- THE SAME CHILD LEAK quickSweep HAD, in the runner the rotation uses. ***
// execFileSync's `timeout` kills the direct child and nothing below it, so a gate that spawned anything of
// its own leaves it running when the cap fires. tools/ship/headlessGpu-selfcheck.mjs pins a WebGPU device in
// a child on purpose; one such orphan was found holding a device for forty-four minutes on this box, which
// slows every GPU gate that runs afterwards -- and a gate slowed past the cap is killed, orphaning more.
// spawnSync exposes the pid execFileSync does not, so the group can be signalled after a timeout.
// *** v4647k -- THE THIRD RUNNER WAS STILL BLIND TO A SKIP, AND IT IS THE ONE THE ROTATION USES. ***
//
// tools/ship/skipReading-selfcheck.mjs's first section is headed "BOTH RUNNERS READ THE SAME DECLARATION,
// WHICH ONLY ONE OF THEM USED TO", and it checks selfchecks.mjs against quickSweep.mjs. THERE ARE THREE.
// This one is `runGate`, and tools/ship/sweepRotation.mjs runs every rotation through it -- into the SAME
// sweep-timings.json quickSweep writes. So one writer of that file could see a gate decline and the other
// could not, which is two modules reading one convention in opposite senses for the fourth time this
// session (posixAssumption's separators, the two ground-limit contracts, --gate against --gates).
//
// AND IT HAD ALREADY COST SOMETHING. The 2026-09-09 rotation filed
// tools/ship/placementRender-selfcheck.mjs at 56 ms, code 0 -- a green runtime. The gate prints
// "placementRender-selfcheck: skipped (jsdom absent)" and 56 ms is how long it takes to DECLINE. That entry
// is why v4647j could not close the gate's last three red rows: the number was a skip cost wearing a
// runtime's clothes, and no writer in the tree could say so.
//
// `stdio: "ignore"` was the whole reason, exactly as it was for the sweep before v4582: from an exit code a
// skip is indistinguishable from a fast pass, so the guard was not forgotten, it was INVISIBLE from where
// the writer stood. The tail is bounded at 4 KB like the sweep's, and the skip line is printed last, so a
// bounded tail is the same evidence with a ceiling on memory. skipReading measured the cost of looking at
// 1.4 ms a gate -- within noise, and stated as a ceiling rather than a value.
//
// THE PATTERN IS DECLARED HERE, NOT IMPORTED, because each runner is standalone by design -- and
// skipReading-selfcheck asserts all THREE are equal character for character, where it used to assert two.
const SKIP_LINE = /-selfcheck:\s*(SKIPPED|skipped)\b/;

// *** v4824 -- THE CEILING THE COMMENTS ABOVE CALL "SIGKILL" WAS A SIGTERM, AND A PLAYWRIGHT GATE CATCHES SIGTERM. ***
// spawnSync's default killSignal is SIGTERM, and playwright-core's processLauncher installs a SIGTERM handler that
// closes its browsers and does NOT exit -- so a browser gate "killed" at the cap kept running until its own timeouts
// fired, and the rotation recorded that wall clock as the cap's: fsrFrameGenBackdrop at 311,726 ms beside a 20,000 ms
// cap at v4821, which put capReading and sweepCoverage red. Reproduced with a stand-in gate that traps SIGTERM: 9,086 ms
// against a 3,000 ms cap before this line, the cap after it. quickSweep already kills with SIGKILL; this runner now
// does too, and the group kill below still reaps whatever the gate spawned.
export function runGate(rel, { timeoutMs = 120000 } = {}) {
    const r = spawnSync(process.execPath, [rel], { cwd: ENG, timeout: timeoutMs, stdio: ["ignore", "pipe", "pipe"], detached: true,
                                                  killSignal: "SIGKILL", maxBuffer: 4 * 1024 * 1024 });
    // The group is signalled whether or not this timed out: a gate that EXITS having left a child behind
    // leaks exactly as much as one that was killed, and the exit code says nothing about its children.
    if (r.pid) { try { process.kill(-r.pid, "SIGKILL"); } catch {} }
    // A killed process may still have printed; a declaration from a gate that was then cut off is not a
    // skip, because the run did not finish. `skipped` is therefore only read on a clean exit.
    if (r.error) return { red: true, code: "timeout/signal", skipped: false };
    if (r.signal) return { red: true, code: "timeout/signal", skipped: false };
    const tail = String((r.stdout || "") + (r.stderr || "")).slice(-4096);
    // v4831 -- AND A RED SAYS WHICH ROW, because the caller cannot ask afterwards. The 2026-10-10 rotation returned
    // headlessGpu red once, exit 1 in a normal 5 s, and nineteen re-runs -- direct, under flakeProbe and through this very
    // function -- were all green: the one run that knew why had its output discarded here. The FAIL rows are kept, first
    // five, each cut to 300 characters; a gate that died without printing one says so with an empty list.
    const failRows = r.status === 0 ? [] : String(r.stdout || "").split("\n").filter((l) => l.startsWith("  FAIL")).slice(0, 5).map((l) => l.slice(0, 300));
    return { red: r.status !== 0, code: r.status, skipped: r.status === 0 && SKIP_LINE.test(tail), failRows };
}

/** Total cost of re-verifying the whole census, in ms, from the recorded per-gate times. */
export const censusCostMs = (list = RED_AT_V4279) => list.reduce((a, e) => a + e.ms, 0);

// ================================================================================================
// *** v4587 -- WHICH GATES ARE RED, DERIVED FROM THE SWEEP RECORD RATHER THAN WRITTEN DOWN. ***
//
// Everything above this line is a HAND-MAINTAINED register: RED_AT_V4279, _V4408, _V4424, _V4476,
// _V4484, _V4531, _V4535. Those are frozen historical snapshots and they should stay frozen -- the
// only check on history is that it has not been edited. But a frozen snapshot cannot answer "what is
// red NOW", and redAction-selfcheck was answering that question from a list of TWO gates it had typed
// out, under rows beginning "every red still standing...". The population was declared, and the word
// was every.
//
// DERIVED: 29 gates carry exit 1 in sweep-timings.json's `codes` table -- fifteen times the list.
// Driven at v4587: 23 still red, 6 green, 25.1 s wall at eight-wide.
//
// AND NOT ONE OF THE 29 WRITES TO THE TREE -- which took three attempts to establish honestly. The first two
// compared `git status --porcelain` before and after and reported no new modification, and that was WORTHLESS
// EVIDENCE: cloud/swek-rendezvous/rendezvous-state.json was ALREADY dirty from something earlier in the
// session, so a diff of the two status listings could not show it either way. The claim went into this comment
// before it had been tested against a clean file. Re-run with that file restored first, the 29 leave it
// untouched -- the write came from elsewhere in the round (redCensus-selfcheck alone runs for 581 s and
// rebakes knowledge-index.json as a side effect). A BEFORE/AFTER COMPARISON THAT STARTS DIRTY IS NOT A CONTROL.
//
// THE RECORD IS A RECORD AND IS TREATED AS ONE. recordDrift's closing note says exactly why: at v4551
// tslSource-selfcheck sat in `codes` as exit 1 while the gate had exited 0 since v4543, so a check that
// READ the table would have confirmed a stale registration instead of finding it. That cuts one way
// only -- membership. Every member is RUN, so a gate recorded red that is now green is reported as the
// record being behind, with a number, rather than counted as a red. The direction it cannot see is a
// gate that went red AFTER the capture: knowledge-index staleness did exactly that at v4585 and is
// missing from these 29. So the population is a floor, it is called one, and the sweep that refreshes
// it is the same sweep that would have to run every gate anyway.
const CODES_PATH = path.join(ENG, "tools", "ship", "sweep-timings.json");

/**
 * The gates the last sweep recorded as exit 1. `__` fixtures are excluded -- the tree's convention
 * since v4584, and tools/ship/__rigprogress-fixture-selfcheck.mjs is one, deliberately red.
 *
 * EXIT 124 IS NOT IN HERE AND THAT IS THE POINT: 136 gates carry it, and it is the sweep's SIGKILL cap,
 * not a verdict. A crash is not a verdict, and neither is a kill -- counting them as reds would put 136
 * unread gates into a population whose whole purpose is that every member's failure text gets read.
 */
export function standingReds({ codesPath = CODES_PATH } = {}) {
    let j = {};
    try { j = JSON.parse(fs.readFileSync(codesPath, "utf8")); } catch { return { reds: [], capped: 0, captured: null }; }
    const codes = j.codes || {};
    const reds = Object.keys(codes)
        .filter((k) => codes[k] === 1 && !path.basename(k).startsWith("__"))
        .sort();
    return { reds, capped: Object.keys(codes).filter((k) => codes[k] === 124).length, captured: j.captured || null };
}

/**
 * Run gates in parallel and KEEP THEIR OUTPUT, which runGate() above deliberately throws away
 * (stdio:"ignore" -- it answers "red?" and nothing else, and its callers ask nothing else).
 * Classifying a red from its own printed failure needs the text, so this is a second entry point to
 * one subject rather than a second copy of one rule.
 */
export function driveReds(list, { timeoutMs = 180000, workers = 8 } = {}) {
    const one = (rel) => new Promise((res) => {
        const t = Date.now();
        const c = spawn(process.execPath, [path.join(ENG, rel)], { cwd: ENG });
        let out = "";
        const killer = setTimeout(() => { try { c.kill("SIGKILL"); } catch {} }, timeoutMs);
        c.stdout.on("data", (d) => { out += d; });
        c.stderr.on("data", (d) => { out += d; });
        c.on("close", (code) => { clearTimeout(killer);
            res({ rel, code, ms: Date.now() - t, failLines: out.match(/^ {2}FAIL.*/gm) || [] }); });
    });
    const queue = [...list], done = [];
    return Promise.all(Array.from({ length: Math.min(workers, queue.length) }, async () => {
        while (queue.length) done.push(await one(queue.shift()));
    })).then(() => done.sort((a, b) => a.rel.localeCompare(b.rel)));
}

// ================================================================================================
// v4295 -- THE RE-CHECK, SIXTEEN ROUNDS LATER
// ================================================================================================
//
// *** ALL 37 ARE STILL RED. NOT ONE HAS BEEN FIXED. ***
//
// The census was taken at v4279 and then nobody looked again. Sixteen rounds shipped ALL GREEN over it --
// which was true, because verify.mjs runs a different and much smaller set, and the selfcheck sweep is not
// what a ship gate executes. So the tree's "ALL GREEN" was never lying; it was answering a narrower question
// than anybody reading it assumed.
//
// Re-run serially at v4295, one gate at a time, with the same runGate the census itself provides:
//
//     recorded red at v4279 : 37
//     STILL red now         : 37
//     now green             :  0
//
// A 37-of-37 result is the shape of a broken measurement, so the runner was controlled first: it reports GREEN
// for frameGraph-selfcheck (83 ms), crossBackend-selfcheck (7480 ms) and claimCheck-selfcheck (516 ms), and
// the 37 reds take between 89 ms and 7.5 s with the spread you would expect from real work. They are running
// and they are failing.
//
// WHAT DID NOT HAPPEN IS AS IMPORTANT: nothing among the 37 was fixed. The register is not rotting in the
// direction it rotted last time -- at v4279 THIRTEEN of the nineteen previously recorded were found already
// fixed with nobody removing the entry. This time the list is exactly true and exactly stalled, which is a
// different failure and needs a different fix: not a correction, a RATCHET.
//
// *** CORRECTED AT v4297: THIS RECORD ORIGINALLY CARRIED `regressed: 0`, AND IT HAD NO RIGHT TO. ***
//
// A regression is a gate that was GREEN and is now red. All 37 gates this re-check ran were already red, so
// not one of them was eligible; the zero was a claim about the 1,329 gates the method never executed. The
// prose shipped in the same round said the honest state of that question was UNKNOWN -- so the caveat and the
// field contradicted each other inside one commit, and the field is the half a reader greps.
//
// The rule that catches it is gateSweep.coversRegressions(): a method may report on regressions only if the
// gates it ran include gates that were not already red. The two figures are split below so that the measured
// one and the unmeasured one cannot be read as the same kind of thing. The full sweep that IS entitled to the
// answer ran at v4297; see gateSweep.SWEEP_V4297.
export const RECHECK = Object.freeze({
    at: "v4296", roundsSince: 16, method: "serial, one gate at a time, via runGate", // ran in the round that shipped as v4296; the header said v4295 then
    checked: 37, stillRed: 37, nowGreen: 0,
    // MEASURED: of the 37 re-run, none had gone from red to red-for-a-new-reason or otherwise moved.
    regressedAmongChecked: 0,
    // NOT MEASURED, and originally shipped as a bare `regressed: 0`. See the correction above.
    regressedOverall: "unmeasurable by this method -- all 37 gates it ran were already red, so no gate " +
                      "eligible to regress was executed; answered by the full sweep at v4297",
    controlled: Object.freeze(["tools/ship/frameGraph-selfcheck.mjs", "tools/ship/crossBackend-selfcheck.mjs",
                               "tools/ship/claimCheck-selfcheck.mjs"]),
    controlVerdict: "all three report GREEN, so 37-of-37 is not a runner that reports red for everything",
    whyShipsWereHonest: "verify.mjs runs a smaller, different set; the selfcheck sweep is not what a ship gate executes",
});

/**
 * *** THE TWO NUMBERS DESCRIBE TWO MOMENTS, AND NOTHING SAID SO. ***
 *
 * METHOD.confirmedSerially is 39. RED_AT_V4279 held 37. A reader comparing them finds a contradiction, and
 * there is none: 39 is what the sweep FOUND, 37 is what remained after v4279 fixed the two it had itself
 * introduced (gateQuality and orreryEjecta, both absent from the standing list, correctly).
 *
 *     37 standing + 2 introduced-and-fixed = 39 confirmed
 *
 * *** AND THERE IS NOW A THIRD INSTANT, WHICH IS WHY standingToday IS DERIVED AND NOT TYPED. *** v4313 pruned
 * three gates that had been fixed, so the list holds 34. Writing "34" beside "37" here would have made this
 * block the very thing it was written to warn about -- two snapshots in one object with nothing saying which
 * is when -- so the live count comes from RED_AT_V4279 itself and can never go stale, while the two frozen
 * numbers keep saying what they always said about v4279.
 *
 * Same shape as v4293's ROUND_TRIPS, which described two different draw spans in one frozen object. A record
 * whose fields are snapshots of different instants has to say which instant, or its own reader will treat the
 * difference as an error.
 */
export const MOMENTS = Object.freeze({
    confirmedBySweep: 39, standingAfterFixes: 37, introducedAndFixedInRound: 2,
    reconciles: "37 + 2 = 39",
    fixedInRound: Object.freeze(["tools/ship/gateQuality-selfcheck.mjs", "tools/ship/orreryEjecta-selfcheck.mjs"]),
    // DERIVED. The moment this file's own doc-comment says a typed copy would misrepresent.
    get standingToday() { return RED_AT_V4279.length; },
    fixedSince: "see FIXED_SINCE_V4279 -- 37 standing at v4279 minus what has been fixed since",
});

// v4314, one round later, and the list moved AGAIN -- which is the answer to whether v4313's three were a
// one-off backlog or the register genuinely lagging the tree. It is the second: pageReach had been naming the
// same twelve pages every round, so the work it was asking for was legible the whole time and nothing had
// done it. A census whose entries are actionable and unactioned is a to-do list nobody reads, and the only
// way to find that out was to act on one.
// *** MERGED FROM main AT v4315 AND IMMEDIATELY CORRECTED BY IT. *** This record shipped `regressed: 0`, and
// main's v4297 had just deleted that exact field from RECHECK for the exact reason: a section-2 re-run executes
// ONLY the gates already known red, so no gate eligible to regress is ever run and the zero is a claim about
// the ~1,330 the method never touched. gateSweep.coversRegressions() is the rule, and it refuses this method.
//
// v4314 DID have a method entitled to the answer, and it was a different one -- so it is recorded as a
// different one rather than folded into the same object. Two methods, two coverages, two verdicts.
export const RECHECK_V4314 = Object.freeze({
    at: "v4314", method: "the gate's own section-2 re-run, serial, via runGate",
    checked: 34, stillRed: 33, nowGreen: 1,
    // MEASURED: none of the 34 had moved except the one that went green.
    regressedAmongChecked: 0,
    // NOT MEASURED BY THIS METHOD, and it shipped as a bare `regressed: 0` for one round.
    regressedOverall: "unmeasurable by the section-2 re-run -- every gate it runs is already red, so no gate " +
                      "eligible to regress was executed. ANSWERED SEPARATELY BY sweptOutsideTheCensus below, " +
                      "which is a different method with real coverage and which found one",
    nowGreenGates: Object.freeze(["tools/pageReach-selfcheck.mjs"]),
    causes: "twelve pages linked and filed; the gate was asking for exactly that and had been for rounds",
    stillRedNearby: "registerResidue-selfcheck went 46 -> 45 in the same edit and stays RED against its " +
                    "ceiling of 41. THE CEILING WAS NOT MOVED. Lowering it to 45 would have turned the gate " +
                    "green by rewriting the ratchet, which is the one thing this file exists to refuse",
    // *** THE METHOD THAT IS ENTITLED TO THE REGRESSION ANSWER. *** All 89 gates that read server.html, swept
    // six-way then confirmed serially -- 87 returned, and the great majority were NOT in the census, so a
    // green-gone-red was visible to it. It found one, which is why the split above is not pedantry: the
    // entitled method's answer is 1 and the unentitled method's would have been 0.
    sweptOutsideTheCensus: Object.freeze({
        population: "the 89 gates whose source reads server.html", returned: 87, red: 8, inCensusAlready: 7,
        regressedFound: 1,
        found: Object.freeze([
            { gate: "tools/ship/instruments-selfcheck.mjs", wentRed: "v4313", fixed: "v4314",
              why: "a page carrying an EXACT KEY (ln 2 off the GPU) was linked and indexed nowhere. Fixed by " +
                   "registering it in physics/instruments.mjs with a verifier that calls the CPU port -- NOT " +
                   "by adding it to that gate's EXEMPT list beside krbn.html, which the identical import made " +
                   "available and which would have filed an answer as a decoration." },
        ]),
        didNotReturn: Object.freeze([
            { gate: "tools/ship/shaderRefs-selfcheck.mjs", verdict: "RED serially, first verdict it has ever had",
              note: "in UNCONFIRMED_SLOW, so the census had no verdict either way. Fails on \"16 callers still " +
                    "spell /\\.(js|mjs|html)$/ by hand\" and names none of v4314's pages. Promoting it into " +
                    "RED_AT_V4279 is the documented next step and needs a RECOVERED_SINCE_V4279 term rather " +
                    "than a bump to METHOD.recoveredFromTimeoutBucket, which is a v4279 snapshot" },
            { gate: "tools/ship/toolFrontDoor-selfcheck.mjs", verdict: "UNMEASURED -- exit 124 at 500s, zero output",
              note: "also UNCONFIRMED_SLOW. The v4279 sweep capped at 120s; a serial run on an idle box does " +
                    "not finish it at 500s either, which is a fact about the gate and not about the sweep" },
        ]),
    }),
});

// The first re-check after the list actually MOVED. v4295 found 37 of 37 still red and called it "exactly true
// and exactly stalled"; that was accurate then and it stopped being accurate three commits later, without
// anything noticing, because a stalled list gives nobody a reason to re-run it.
//
// *** AND nowGreenGates WAS WRONG WITHIN ONE ROUND OF BEING WRITTEN, IN THE EXACT SHAPE THIS FILE WARNS
// ABOUT. *** It read `FIXED_SINCE_V4279.map(e => e.gate)` -- the WHOLE list -- which was three gates when
// v4313 wrote it and four the moment v4314 pruned pageReach, so a record of what happened at v4313 silently
// started reporting v4314's work as its own. Deriving a value is only safe when the source cannot span more
// instants than the record does; MOMENTS.standingToday is derived correctly because it deliberately means
// "now", and this one meant "then". Filtered by round, so it can only ever describe v4313.
export const RECHECK_V4313 = Object.freeze({
    at: "v4313", method: "the gate's own section-2 re-run, serial, via runGate",
    checked: 37, stillRed: 34, nowGreen: 3,
    // Corrected at v4315 by main's v4297 rule, same as RECHECK and RECHECK_V4314 above. This round has NO
    // entitled method to offer in its place: it ran the red set and nothing else, so the honest answer is that
    // it does not know -- and the regression it did not see was its own, found one round later.
    regressedAmongChecked: 0,
    regressedOverall: "unmeasurable by this method -- every gate it ran was already red. AND THERE WAS ONE: " +
                      "instruments-selfcheck went green-to-red in this very round, found at v4314 by a sweep " +
                      "with actual coverage. The zero this record used to carry would have been read as its " +
                      "denial",
    // *** v4451 -- LITERAL, BECAUSE THE DERIVATION WENT STALE EXACTLY AS THE COMMENT BESIDE IT PREDICTED. ***
    // redCensus-selfcheck's note here reads: "A RECORD OF ONE MOMENT MAY NOT DERIVE FROM A LIST THAT SPANS
    // SEVERAL. RECHECK_V4313 read FIXED_SINCE_V4279.map(...) and was correct for exactly one round." The
    // repair applied then was a REGEX OVER THE ROUND STRING -- still a derivation, and a more fragile one:
    // /^v43(1[4-9]|[2-9])/ excludes v4314-v4319 and v432x-v439x AND NOTHING ELSE, so the moment round
    // numbers crossed v4400 it stopped excluding anything. MEASURED: winPathGuard (v4423), budgetEvidence
    // (v4426) and updatePause (v4451) were all being counted as gates v4313 found green, making a
    // three-gate record name six. The names are typed now. A record of one moment is a LIST, not a filter.
    nowGreenGates: Object.freeze([
        "tools/roundhouse/deviceModes-selfcheck.mjs",
        "tools/ship/launchIndex-selfcheck.mjs",
        "tools/ship/shipRitual-selfcheck.mjs",
    ]),
    causes: "one stale generated file (launch-index.json, 507 against 523) accounted for TWO of the three; the " +
            "third had been green since commit 9695918 and nobody pruned the entry",
    lesson: "a census entry is not a cause. Two of these three were one artefact read by two gates, so the red " +
            "COUNT overstated the number of things wrong -- in the file whose whole subject is that every " +
            "number in circulation about redness was somebody's memory",
});

/**
 * The cheapest gates whose recorded times fit a budget -- so a gate can re-check a real subset every sweep
 * without paying the 142 s the full list costs.
 *
 * Sorted by cost and taken greedily, which makes the selection DETERMINISTIC. A random sample would make the
 * gate flap: a run that happened to pick a slow gate would time out, and one that happened to pick a fixed
 * gate would go red on a different day than its neighbour.
 */
export function cheapSubset(budgetMs = 4000, list = RED_AT_V4279) {
    const out = [];
    let acc = 0;
    for (const e of list.slice().sort((a, b) => a.ms - b.ms || a.gate.localeCompare(b.gate))) {
        if (acc + e.ms > budgetMs) break;
        acc += e.ms; out.push(e);
    }
    return { gates: out, costMs: acc };
}
