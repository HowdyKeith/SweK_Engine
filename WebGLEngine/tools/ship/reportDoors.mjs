// tools/ship/reportDoors.mjs -- v4459 -- the census of `reportLines`, the tree's front-door convention.
//
// *** SEVENTY-SEVEN MODULES EXPORT reportLines AND NOTHING STATES ITS CONTRACT. *** server.html,
// instrument-bench.html, fleet-report.mjs and the fingerprint bridge all consume it; every knob, meter, bind
// and census in the tree provides it. It is how a module says what it knows. It is also the largest untested
// convention in the tree, and the reason is measurable rather than cultural: EXERCISING IT COSTS ABOUT SEVEN
// AND A HALF MINUTES, so no gate has ever exercised it.
//
// ---- *** WHAT MEASURING IT FOUND, AND THE FIRST FINDING IS ABOUT HOW TO MEASURE IT *** --------------------
//
// (1) READING THE SIGNATURE IS THE WRONG INSTRUMENT. Twenty modules declare a parameter; only SIX require
//     one. The other fourteen have defaults -- `{ live = true } = {}`, `opts = {}`, `root = ROOT` -- so they
//     are callable bare, and a census built on the source text would have called fourteen of them formatters
//     and been wrong about every one. `Function.length` answers the question a consumer actually asks: CAN I
//     CALL THIS WITH NOTHING? The source text answers a different one.
//
// (2) SIX CANNOT BE CALLED THE WAY THE CONVENTION IS CONSUMED, and they are a different kind of thing:
//     peerReport(cmp), curriculum(opts), officeManager(r), refusalExpiry(rows), composePropose(r) and
//     composeValidate(comp, opts) are FORMATTERS -- they render a result somebody else computed. A walker
//     that calls reportLines() across the population throws on all six. They are registered here BY NAME so
//     the distinction is a declaration rather than a surprise.
//
// (3) THE COST IS ENTIRELY IN THE CALL, NOT THE IMPORT. Importing all 77 is free -- 0.0s each, measured.
//     Calling the 64 quick self-reports takes 71 SECONDS TOGETHER; six more take 37 to 74 seconds EACH; and
//     tools/roundhouse/knobLiveness.mjs DOES NOT FINISH IN NINETY. A front door nobody can open in under a
//     minute is a front door nobody opens.
//
// (4) AND TWO OF THE SLOW ONES ALREADY HAVE A CHEAP PATH THAT NOTHING RECORDS -- WHICH RETURNS A DIFFERENT
//     REPORT. `orphanTriage.reportLines({ live: false })` returns in 0.0s with 5 lines against 71.5s and 154
//     lines; `levelClaim` 0.0s/18 against 38.0s/19. `doorKinds` has NO PARAMETER AT ALL -- v4458 recorded a flag for it that has nowhere to go, and
//     timed 71s and 72.3s, which is the same call twice.
//     So "call it cheaply" exists for some members and not others, the cheap call is NOT the same report,
//     and until now nothing said which is which.
//
// THIS MODULE IS A MEMBER OF THE POPULATION IT COUNTS -- it exports its own reportLines() below -- which is
// the cheapest possible check that the convention it describes is one a module can actually satisfy.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SIG = /^export (?:async )?function reportLines\s*\(([^)]*)\)/m;
const SIG_CONST = /^export const reportLines = (?:async )?\(([^)]*)\)/m;
const SKIP_DIR = /^(node_modules|vendor|\.git|\.venv)$/;

/** Every module that exports reportLines, derived from the tree rather than listed. */
// *** "NO GATE OF ITS OWN" WAS MEASURED AS "NO GATE BESIDE IT", AND SIX OF THE SEVEN RECORDED HAD ONE. ***
//
// hasGate has always been an existsSync of the SIBLING path, and this module's own front door says so --
// "no sibling gate". The gate reading it called the same number "the modules providing this convention with
// no gate of their own", which is a different claim and a false one: this tree keeps most gates in
// tools/ship/ rather than beside their subject. Measured at v4565 over the seven then recorded, six have a
// gate somewhere (raceKnob, clothSoak, crashDamage, raceReplayBake, ribbonRoad, and nav/navmesh.mjs as it
// arrived) and TWO genuinely have none: tools/ship/bootTraceReport.mjs and tools/ship/morphCounter.mjs.
//
// So the walk collects every gate BASENAME as it goes and answers both questions. The debt is the second
// number, and it was hidden inside the first.
// *** v4814 -- ONE WALK PER GATE RUN, AND ONLY WHEN THE CALLER ASKS FOR IT. *** reportDoors-selfcheck reached this
// function three times in one process -- classify(), its own population row, and this module's reportLines() run as a
// member of the population it counts -- and each walk read every .js/.mjs in the tree: 7,953 reads and 127 MB of the
// gate's 2.7 s here, and the rig, slow at file reads, took the gate to 5,065 ms, over its sweep line and leaving 8
// records unchecked at ship time. The census cannot change while that gate runs (it writes nothing into the tree), so
// it turns the memo on. EVERYONE ELSE GETS A FRESH WALK: the bridge and server.html call reportLines() on members in
// long-lived processes, and a census frozen at the first call would be wrong by the second. Copies are handed out, so
// a caller that decorates a row cannot change the next caller's answer.
let _memo = null;
export function cachePopulation(on = true) { _memo = on ? new Map() : null; }
export function population(root) {
    if (_memo && _memo.has(root)) return _memo.get(root).map((r) => ({ ...r }));
    const out = [];
    const gateNames = new Set();
    const walk = (dir) => {
        let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
        for (const e of ents) {
            const p = path.join(dir, e.name);
            if (e.isDirectory()) { if (!SKIP_DIR.test(e.name)) walk(p); continue; }
            if (/-selfcheck\.mjs$/.test(e.name)) gateNames.add(e.name);
            if (!/\.(js|mjs)$/.test(e.name) || /selfcheck/.test(e.name)) continue;
            let src; try { src = fs.readFileSync(p, "utf8"); } catch { continue; }
            const m = SIG.exec(src) || SIG_CONST.exec(src);
            if (!m) continue;
            const args = m[1].trim();
            out.push({
                rel: path.relative(root, p).replace(/\\/g, "/"),
                abs: p,
                declared: args,
                // what the SOURCE says -- kept because the disagreement with the runtime arity is the finding
                declaredParams: args === "" ? 0 : args.split(",").filter((a) => a.trim()).length,
                hasGate: fs.existsSync(p.replace(/\.(js|mjs)$/, "-selfcheck.mjs")),
            });
        }
    };
    walk(root);
    // second pass, once the whole tree's gate names are known: a gate that does not sit beside its subject
    // is still a gate, and the two facts are kept apart rather than one standing in for the other
    for (const r of out) r.gateAnywhere = r.hasGate || gateNames.has(path.basename(r.rel).replace(/\.(js|mjs)$/, "-selfcheck.mjs")) ||
        (GATED_ELSEWHERE[r.rel] !== undefined && (() => { try { return fs.readFileSync(path.join(root, GATED_ELSEWHERE[r.rel]), "utf8").includes(path.basename(r.rel)); } catch { return false; } })());
    out.sort((a, b) => a.rel.localeCompare(b.rel));
    if (_memo) _memo.set(root, out.map((r) => ({ ...r })));
    return out;
}

/** The runtime arity, which is the only one that answers "can a consumer call this with nothing?". */
export async function classify(root) {
    const rows = [];
    for (const m of population(root)) {
        let mod, err = null;
        try { mod = await import(pathToFileURL(m.abs).href); } catch (e) { err = e.message; }
        const fn = mod && mod.reportLines;
        rows.push({ ...m, arity: fn ? fn.length : null, kind: fn ? (fn.length > 0 ? "formatter" : "self-report") : "unimportable", err });
    }
    return rows;
}

/** Call one self-report and check the contract: a non-empty array of ASCII strings. */
export function contractOf(lines) {
    if (!Array.isArray(lines)) return "not an array (" + typeof lines + ")";
    if (lines.length === 0) return "empty";
    if (!lines.every((x) => typeof x === "string")) return "not all strings";
    if (lines.some((x) => /[^\x00-\x7F]/.test(x))) return "non-ASCII";
    return null;
}

// *** THE FORMATTERS, REGISTERED BY NAME. *** A formatter renders a result somebody else computed, so a bare
// call throws and SHOULD throw. Adding one is a deliberate act a reviewer can see, which is the difference
// between a convention with two kinds in it and a convention that is quietly broken for six members.
export const FORMATTERS = Object.freeze([
    "tools/fingerprint/peerReport.mjs",
    "tools/roundhouse/curriculum.mjs",
    "tools/roundhouse/officeManager.mjs",
    "tools/roundhouse/refusalExpiry.mjs",
    "tools/ship/composePropose.mjs",
    "tools/ship/composeValidate.mjs",
    // *** TWO ARRIVALS, BOTH FROM ROUNDS THAT DID NOT REGISTER THEMSELVES HERE, AND NOTHING SAW IT FOR
    // TWENTY VERSIONS. *** This gate is over the ship-time budget, so re-timing the over-budget pool at
    // v4565 is what ran it and found 8 measured against 6 registered. Both take a SUBJECT rather than
    // options -- a mesh, a ground function -- which is why Function.length reports them as requiring one.
    "nav/navmesh.mjs",                    // v4543: reportLines(mesh, path) -- arity 2, the widest here
    "physics/character/terrainWalk.mjs",  // v4544: reportLines(ground) -- refuses bare with "g is not a function"
    // *** A THIRD ARRIVAL FROM A ROUND THAT DID NOT REGISTER ITSELF HERE, AND IT IS MINE. *** v4647f
    // factored quickSweep's human report out of its command line into `reportLines(r)` so a gate could call
    // it -- and registered it in physics/instruments.mjs, which is a DIFFERENT registry, while leaving this
    // one alone. The note above was written about exactly this and it did not stop me: the round that adds
    // a formatter is the round least likely to remember there are two lists of them.
    "tools/ship/quickSweep.mjs",          // v4647f: reportLines(r) -- renders a sweep result, bare call throws
    // v4898 -- FOUR ARRIVALS FROM THE JET / SUBMARINE BRANCHES, each found by this gate reading 13 formatters against 9 registered, and each confirmed by CALLING it bare (the section 3 loop).
    "brain/dogfightTournament.mjs",
    "tools/ship/subNavigatorReference.mjs",
    "tools/ship/trainSubCircuits.mjs",
    "tools/ship/trainSubState.mjs",
    // v4901 -- THREE ARRIVALS, found by this gate reading 16 formatters against 13 registered and each confirmed by CALLING it bare: brain/subTournament.mjs (this round's: "Cannot read properties of undefined (reading 'ids')"), and tools/ship/subEstimatorStudy.mjs and tools/ship/subEstimatorStudyV3.mjs (the merged rung 4a line's: "reading 'filter'" and "reading 'find'"). Each refuses; none fabricates a report.
    "brain/subTournament.mjs",
    "tools/ship/subEstimatorStudy.mjs",
    "tools/ship/subEstimatorStudyV3.mjs",
    // v4905 -- THREE ARRIVALS, found by this gate reading 19 formatters against 16 registered and each confirmed by CALLING it bare (the section 3 loop): the rung 4a v4 and v5 study libraries and the piece 4 trainer, each reportLines(records ...) with no default.
    "tools/ship/subEstimatorStudyV4.mjs",
    "tools/ship/subEstimatorStudyV5.mjs",
    "tools/ship/subEstimatorStudyV6.mjs",   // v4922: rung 4a v6's study, reportLines(records); refuses bare (records.find of undefined)
    "tools/ship/lesionLeftSide.mjs",        // v4922: the left-side lesion round, reportLines(records, { plan, sha256 }); refuses bare
    // v4927: the submarine duel's seventeen evade reads (claude/fish-vestibular-helper), each reportLines(rows, rules, name, ...); each refuses bare (SETS[undefined].first), measured by calling
    // v4939: two more evade reads merged at v4939 -- round 12 (contrast), reportLines(rows, rules, name), and round 11 (type), reportLines(mode, cellList, rules); each refuses bare (SETS[undefined].first; undefined.toUpperCase), measured by calling
    "tools/ship/takeEvadeContrast.mjs",
    "tools/ship/takeEvadeType.mjs",
    "tools/ship/takeEvadeAbroad.mjs",
    "tools/ship/takeEvadeAway.mjs",
    "tools/ship/takeEvadeDose.mjs",
    "tools/ship/takeEvadeGates.mjs",
    "tools/ship/takeEvadeLadder.mjs",
    "tools/ship/takeEvadeMove.mjs",
    "tools/ship/takeEvadeOpponent.mjs",
    "tools/ship/takeEvadePairs.mjs",
    "tools/ship/takeEvadePing.mjs",
    "tools/ship/takeEvadeReach.mjs",
    "tools/ship/takeEvadeSeat.mjs",
    "tools/ship/takeEvadeSpeed.mjs",
    "tools/ship/takeEvadeSpeedFine.mjs",
    "tools/ship/takeEvadeSplit.mjs",
    "tools/ship/takeEvadeTop.mjs",
    "tools/ship/takeEvadeTrack.mjs",
    "tools/ship/takeEvadeTurn.mjs",
    "tools/ship/trainNeedsCircuit.mjs",
    // v4906 -- THREE ARRIVALS, found by this gate reading 22 formatters against 19 registered and each confirmed by CALLING it bare: the advisor chip study, the Round 5 language-model audit and the rung 4b trainer; each refuses.
    "tools/ship/advisorChipStudy.mjs",
    "tools/ship/advisorLlmAudit.mjs",
    "tools/ship/trainSubVestibular.mjs",
    // 2026-11-05 -- THREE ARRIVALS AT THE MERGE OF THE FOUR LINES, found by this gate reading 25 formatters against 22 registered and each confirmed by CALLING it bare: the Decider audit (round 14), the plain-net control study and the tank dropout over the memory arms; each refuses a bare call.
    "tools/ship/deciderAudit.mjs",
    "tools/ship/plainNetStudy.mjs",
    "tools/ship/takeTankDropout.mjs",
    // 2026-11-08 -- SEVEN ARRIVALS FROM THIS BRANCH (the round-7 to round-11 readers and trainers), found by this gate reading 32 formatters against 25 registered; each is confirmed by CALLING it bare in the section 3 loop, which is what sorts it into the strict or the tolerant list below.
    "tools/ship/plainNetVariants.mjs",
    "tools/ship/takeAfterAction.mjs",
    "tools/ship/takeCounterfactual.mjs",
    "tools/ship/takeRighting.mjs",
    "tools/ship/tankPairedReplicate.mjs",
    "tools/ship/trainDecisionCircuit.mjs",
    "tools/ship/trainStation.mjs",
    // v4933 -- two more that take a SUBJECT, from the round since v4932: brain/peerFleet.mjs's reportLines(A, B, R) (the two folders and the fight's result) and
    // tools/denoiseLayers.mjs's reportLines(r) (a timing run). Found by tools/ship/reportDoors-selfcheck.mjs at the ship, 53 measured against 51 registered.
    "brain/peerFleet.mjs",
    "tools/denoiseLayers.mjs",
    // v4945 -- THE THREE PLAIN-NET TRAINERS OF ROUNDS 13-15, each reportLines(records) over a finished training run. Found by this gate reading 58 measured against
    // 55 registered, and each confirmed by CALLING it bare (the section 3 loop): all three refuse, so each is strict as well as a formatter.
    "tools/ship/trainPlainMix.mjs",
    "tools/ship/trainPlainSize.mjs",
    "tools/ship/trainPlainScale.mjs",
]);

// *** AND Function.length CANNOT TELL THE LAST TWO FROM THE FIRST FOUR EITHER, WHICH IS THE THIRD INSTRUMENT
// AND THE THIRD ANSWER. *** Four of the six REFUSE a bare call -- "Cannot read properties of undefined" --
// which is an honest refusal a consumer can catch. Two RETURN A REPORT ANYWAY.
//
// *** v4459 -- AND WHAT v4458 SAID ABOUT THOSE TWO WAS WRONG, FROM READING ONE LINE OF THE OUTPUT AND
// STOPPING. *** It recorded composeValidate.reportLines() as returning "A MANUFACTURED FINDING ... a defect
// that does not exist", on the strength of its first line:
//
//     [composeValidate] 1 problem(s):
//       (root): not an object -- a composition is { avatar, scene, pet, room, gauges, props }
//
// THE SECOND LINE NAMES ITS OWN CAUSE, and the report is exactly right: it was handed a non-composition and
// said so. Nor is the count canned -- an actual (empty) composition reports SIX problems against this one, so
// the module is distinguishing "you gave me nothing" from "you gave me something with six holes". The claim
// was a headline promoted to a property, which is the same error this file's own round made twice about
// knobLiveness, committed once more one file over.
//
// NEITHER OF THE TWO FABRICATES, AND THEY RETURN FOR TWO DIFFERENT REASONS -- measured, not read:
//
//   curriculum(opts)          THE PARAMETER IS OPTIONAL IN FACT AND REQUIRED IN THE DECLARATION. propose()
//                             defaults every field ({ perKind = 3, slow = false, onPhase = null } = {}), so
//                             reportLines() and reportLines({}) return the IDENTICAL 16 lines. Function.length
//                             reads the signature; the default lives one call deeper.
//   composeValidate(comp)     THE PARAMETER IS GENUINELY REQUIRED, and the absence is handled honestly rather
//                             than crashed on or papered over.
//
// WHAT SURVIVES IS NARROWER AND STILL WORTH KNOWING: a walker that prints these reports under a heading of
// its own publishes "1 problem(s)" in a context where the problem is THE WALKER'S OWN EMPTY CALL. That is a
// hazard of the reporting context, not a defect in the module, and the gate now asserts the thing that would
// make it one -- that the bare report NAMES ITS OWN CAUSE.
export const STRICT_FORMATTERS = Object.freeze([
    "tools/fingerprint/peerReport.mjs",
    "tools/roundhouse/officeManager.mjs",
    "tools/roundhouse/refusalExpiry.mjs",
    "tools/ship/composePropose.mjs",
    // v4565 -- both measured by CALLING them bare, not read off a signature, which is this file's whole
    // argument: nav/navmesh.mjs refuses with "Cannot read properties of undefined (reading 'rects')" and
    // physics/character/terrainWalk.mjs with "g is not a function". Neither fabricates a report.
    "nav/navmesh.mjs",
    "physics/character/terrainWalk.mjs",
    // v4647o -- measured the same way, by CALLING it bare: "Cannot read properties of undefined (reading
    // 'ran')". It refuses, so it is strict; it does not fabricate a report out of nothing.
    "tools/ship/quickSweep.mjs",
    // v4898 -- FOUR ARRIVALS FROM THE JET / SUBMARINE BRANCHES, each found by this gate reading 13 formatters against 9 registered, and each confirmed by CALLING it bare (the section 3 loop).
    "brain/dogfightTournament.mjs",
    "tools/ship/subNavigatorReference.mjs",
    "tools/ship/trainSubCircuits.mjs",
    "tools/ship/trainSubState.mjs",
    // v4901 -- the three arrivals of FORMATTERS' v4901 entry, each confirmed by CALLING it bare: they refuse.
    "brain/subTournament.mjs",
    "tools/ship/subEstimatorStudy.mjs",
    "tools/ship/subEstimatorStudyV3.mjs",
    // v4905 -- the three arrivals of FORMATTERS' v4905 entry, each confirmed by CALLING it bare: they refuse.
    "tools/ship/subEstimatorStudyV4.mjs",
    "tools/ship/subEstimatorStudyV5.mjs",
    "tools/ship/subEstimatorStudyV6.mjs",   // v4922: rung 4a v6's study, reportLines(records); refuses bare (records.find of undefined)
    "tools/ship/lesionLeftSide.mjs",        // v4922: the left-side lesion round, reportLines(records, { plan, sha256 }); refuses bare
    // v4927: the submarine duel's seventeen evade reads (claude/fish-vestibular-helper), each reportLines(rows, rules, name, ...); each refuses bare (SETS[undefined].first), measured by calling
    // v4939: two more evade reads merged at v4939 -- round 12 (contrast), reportLines(rows, rules, name), and round 11 (type), reportLines(mode, cellList, rules); each refuses bare (SETS[undefined].first; undefined.toUpperCase), measured by calling
    "tools/ship/takeEvadeContrast.mjs",
    "tools/ship/takeEvadeType.mjs",
    "tools/ship/takeEvadeAbroad.mjs",
    "tools/ship/takeEvadeAway.mjs",
    "tools/ship/takeEvadeDose.mjs",
    "tools/ship/takeEvadeGates.mjs",
    "tools/ship/takeEvadeLadder.mjs",
    "tools/ship/takeEvadeMove.mjs",
    "tools/ship/takeEvadeOpponent.mjs",
    "tools/ship/takeEvadePairs.mjs",
    "tools/ship/takeEvadePing.mjs",
    "tools/ship/takeEvadeReach.mjs",
    "tools/ship/takeEvadeSeat.mjs",
    "tools/ship/takeEvadeSpeed.mjs",
    "tools/ship/takeEvadeSpeedFine.mjs",
    "tools/ship/takeEvadeSplit.mjs",
    "tools/ship/takeEvadeTop.mjs",
    "tools/ship/takeEvadeTrack.mjs",
    "tools/ship/takeEvadeTurn.mjs",
    "tools/ship/trainNeedsCircuit.mjs",
    // v4906 -- THREE ARRIVALS, found by this gate reading 22 formatters against 19 registered and each confirmed by CALLING it bare: the advisor chip study, the Round 5 language-model audit and the rung 4b trainer; each refuses.
    "tools/ship/advisorChipStudy.mjs",
    "tools/ship/advisorLlmAudit.mjs",
    "tools/ship/trainSubVestibular.mjs",
    // 2026-11-05 -- THREE ARRIVALS AT THE MERGE OF THE FOUR LINES, found by this gate reading 25 formatters against 22 registered and each confirmed by CALLING it bare: the Decider audit (round 14), the plain-net control study and the tank dropout over the memory arms; each refuses a bare call.
    "tools/ship/deciderAudit.mjs",
    "tools/ship/plainNetStudy.mjs",
    "tools/ship/takeTankDropout.mjs",
    // 2026-11-08 -- the same seven, each confirmed by CALLING it bare (see the FORMATTERS entry above): they refuse.
    "tools/ship/plainNetVariants.mjs",
    "tools/ship/takeAfterAction.mjs",
    "tools/ship/takeCounterfactual.mjs",
    "tools/ship/takeRighting.mjs",
    "tools/ship/tankPairedReplicate.mjs",
    "tools/ship/trainDecisionCircuit.mjs",
    "tools/ship/trainStation.mjs",
    // v4933 -- both measured by CALLING them bare: brain/peerFleet.mjs refuses with "Cannot read properties of undefined (reading 'id')", tools/denoiseLayers.mjs with
    // "Cannot read properties of undefined (reading 'software')". Neither fabricates a report out of nothing.
    "brain/peerFleet.mjs",
    "tools/denoiseLayers.mjs",
    // v4945 -- THE THREE PLAIN-NET TRAINERS OF ROUNDS 13-15, each reportLines(records) over a finished training run. Found by this gate reading 58 measured against
    // 55 registered, and each confirmed by CALLING it bare (the section 3 loop): all three refuse, so each is strict as well as a formatter.
    "tools/ship/trainPlainMix.mjs",
    "tools/ship/trainPlainSize.mjs",
    "tools/ship/trainPlainScale.mjs",
]);
export const TOLERANT_FORMATTERS = Object.freeze([
    "tools/roundhouse/curriculum.mjs",
    "tools/ship/composeValidate.mjs",
]);

// *** THE REASON EACH ONE RETURNS, AS DATA RATHER THAN AS AN ADJECTIVE IN A print STATEMENT. *** v4458's
// front door summarised these two as "one of them a manufactured finding" and the correction that retired
// that phrase, one round later, changed this file's header, the changelog, main.js and brain.js -- FOUR
// COPIES OF THE PROSE -- and did not change the print statement, which is the only copy a consumer sees.
// The summary line is built from this map now, so a reason cannot be corrected in one place and shipped
// from another. The gate asserts every tolerant formatter has an entry and that nothing else does.
export const RETURNS_BARE_BECAUSE = Object.freeze({
    "tools/roundhouse/curriculum.mjs":
        "optional in fact, required in the declaration -- bare and {} give the identical 16 lines",
    "tools/ship/composeValidate.mjs":
        "genuinely required, and the absence is reported accurately: \"(root): not an object\"",
});

// *** THE MEASURED COST, FROZEN BY NAME (v4399's rule), BECAUSE A GATE CANNOT AFFORD TO RE-MEASURE IT. ***
// Every number here was taken by calling the module in its own process with a wall clock around it.
//
// *** v4459 -- AND THE CHEAP-PATH COLUMN HAD TWO DIFFERENT STATES WEARING ONE LABEL, INSIDE A RECORD
// PRESENTED AS FACT. *** v4458 wrote `cheapFlag: null` for stefan, orphanDisposition and shaderRefs, and
// `cheapFlag: "{ live: false } -- HAS NO EFFECT"` with `cheap: 72.3` for doorKinds. The second is a
// MEASUREMENT -- 71.0 s bare against 72.3 s with the flag, both taken. THE FIRST THREE WERE NEVER MEASURED
// AT ALL, and `null` was typed because nothing was known. Reading the three signatures settles the question
// and does not excuse the record: all three are `export function reportLines()` with NO PARAMETER, so there
// is nothing to pass and a cheap path is IMPOSSIBLE rather than merely absent. *** null WAS RIGHT FOR A
// REASON NOBODY HAD CHECKED, WHICH IS NOT THE SAME AS BEING RIGHT. ***
//
// *** AND THE GATE BELOW FAILED ON ITS FIRST RUN AND MADE IT WORSE THAN THAT. *** doorKinds is
// `export async function reportLines()` TOO. So four of the seven entries are the same state, and the one
// that carried a flag, a verdict and a number was the most wrong of the four -- the seconds made it look
// like the best-supported row in the table when they were the bare call timed a second time.
//
// The column is an explicit state now, with four values and no null:
//
//   IMPOSSIBLE   reportLines takes no parameter. *** DERIVED FROM THE LIVE SIGNATURE BY THE GATE, IN BOTH
//                DIRECTIONS, so it cannot be typed onto a member that does take one and cannot be omitted
//                from one that does not. ***
//   MEASURED     a flag exists and was measured to help. Carries the flag, the ARGUMENT ITSELF, the seconds
//                and both line counts. *** THE GATE RE-TAKES THIS MEASUREMENT EVERY RUN *** -- see below;
//                MEASURED is not a thing that can be typed.
//   NONE         a flag exists and was measured NOT to help. Carries the flag and the seconds. *** THIS
//                STATE IS CURRENTLY EMPTY, and the one entry that appeared to be in it was not: see
//                doorKinds below, which has no parameter and never had a flag. ***
//   UNMEASURED   a parameter exists and nobody has tried it. *** THE STATE v4458's SHAPE COULD NOT SAY ***,
//                which is why three entries said something else. It carries no seconds, and the gate
//                asserts it carries none, so an unmeasured entry cannot be read as a measured one.
export const CALL_COST_V4459 = Object.freeze({
    at: "v4458",                 // when the SECONDS were taken -- they have not been re-measured
    stateAt: "v4459",            // when the cheap-path column stopped conflating two states
    quick: "64 self-reports called together in 71.1s -- individually fast, collectively most of a gate budget",
    slow: Object.freeze([
        Object.freeze({ rel: "physics/sph/levelClaim.mjs", bare: 38.0,
            cheap: "MEASURED", cheapFlag: "{ live: false }", cheapArg: Object.freeze({ live: false }),
            cheapSeconds: 0.0, linesBare: 19, linesCheap: 18 }),
        Object.freeze({ rel: "physics/thermal/stefan.mjs", bare: 70.0,
            cheap: "IMPOSSIBLE" }),
        // v4933 -- brain/battleshipDuel.mjs (the round since v4932) sorts into the bounded sample's first fourteen and its report FLIES FIGHTS: 3.99 s bare on
        // this box, which took reportDoors-selfcheck from 1.7 s to 7.1 s and out of the quick sweep with every row green. reportLines() takes no parameter, so
        // there is no cheap path to measure -- IMPOSSIBLE, as for stefan.
        Object.freeze({ rel: "brain/battleshipDuel.mjs", bare: 4.0,
            cheap: "IMPOSSIBLE" }),
        // *** THE ENTRY THAT LOOKED BEST-SUPPORTED IN v4458's TABLE WAS THE MOST WRONG ONE. *** It read
        // `cheapFlag: "{ live: false } -- HAS NO EFFECT", cheap: 72.3` -- a flag, a verdict and a number,
        // where the other three unmeasured entries had only a null. Its signature is `export async function
        // reportLines()`, WITH NO PARAMETER, so the 72.3 s was taken by passing an argument to a function
        // that has nowhere to put one: the bare call, timed twice, 71.0 and 72.3, and the 1.3 s between them
        // is run-to-run noise. A number beside a claim made the claim look measured. This module's own
        // header said "doorKinds has no such flag" in prose the whole time.
        Object.freeze({ rel: "tools/ship/doorKinds.mjs", bare: 71.0,
            cheap: "IMPOSSIBLE",
            was: "recorded as a flag that HAS NO EFFECT, with 72.3s beside it -- that was the bare call timed twice" }),
        Object.freeze({ rel: "tools/ship/orphanDisposition.mjs", bare: 74.0,
            cheap: "IMPOSSIBLE" }),
        Object.freeze({ rel: "tools/ship/orphanTriage.mjs", bare: 71.5,
            cheap: "MEASURED", cheapFlag: "{ live: false }", cheapArg: Object.freeze({ live: false }),
            cheapSeconds: 0.0, linesBare: 154, linesCheap: 5 }),
        Object.freeze({ rel: "tools/ship/shaderRefs.mjs", bare: 52.0,
            cheap: "IMPOSSIBLE" }),
        // UNNUMBERED (the v4874 ship) -- THREE REPORTS THAT FLY FIGHTS, ADDED BY THE GUNS-AND-BATTLESHIP LINE, AND THE COST WAS FOUND BY THE GATE'S OWN
        // TIMING, NOT BY A READING: reportDoors-selfcheck went from 2.2 s to 21.7 s when brain/battleshipFight.mjs, brain/bomberFight.mjs and
        // brain/dogfightTask.mjs arrived, because the bounded sample is the first fourteen self-reports in path order and `brain/` sorts early. Each
        // report flies its pinned fights (twelve, six, a handful) and prints what they came to, which is what a bench click should show and not what a
        // sample of fourteen should pay for. Measured alone on a 4-core 16 GB box, one call each: 13.9 s, 4.0 s and 1.7 s. No parameter, so no cheap
        // path (IMPOSSIBLE, derived from the live signature by the gate). They are out of the bounded sample, as the seven above are, and --all still
        // calls them.
        Object.freeze({ rel: "brain/battleshipFight.mjs", bare: 13.9,
            cheap: "IMPOSSIBLE" }),
        Object.freeze({ rel: "brain/bomberFight.mjs", bare: 4.0,
            cheap: "IMPOSSIBLE" }),
        Object.freeze({ rel: "brain/dogfightTask.mjs", bare: 1.7,
            cheap: "IMPOSSIBLE" }),
        // was "never returns". A census budget made it 38.0s, which is still far too slow for the
        // bounded sample below -- so it stays on NEVER_CALL for COST, which is a different reason.
        // UNMEASURED rather than MEASURED: the 38.0 s ALREADY carries an internal budget the front door sets
        // for itself (FRONT_DOOR_CENSUS_MS = 25000), and `totalBudgetMs` is a caller-side flag that buys a
        // LONGER look, not a cheaper one. Nobody has measured a cheap call here, and the record says so.
        Object.freeze({ rel: "tools/roundhouse/knobLiveness.mjs", bare: 38.0,
            cheap: "UNMEASURED", cheapFlag: "totalBudgetMs -- buys a longer census, not a cheaper one",
            was: "never returned before the census budget" }),
    ]),
    // *** THIS ENTRY IS RETIRED, LATER IN THE SAME ROUND, AND WHAT IT CAUSED IS WHY. *** It read "still running at 90s,
    // killed -- the only member of the population with no measured cost at all, because it has never been
    // observed to return." Measuring THAT found the mechanism: knobLiveness's budget is spent PER DEVICE and
    // the registry holds 129 of them, so the front door was attempting a census with nothing bounding their
    // sum. *** AND RUNNING IT TO COMPLETION CORRECTED THIS RECORD TWICE OVER: it is not a hang, it RETURNS
    // AFTER 989.8 SECONDS -- 16.5 minutes, 767 lines -- against the 43-minute worst case the arithmetic
    // suggested. "Never returns" was an observation at 90 seconds promoted to a property; the truth is a cost
    // nobody had paid. *** The census has a budget of its own now and reportLines() returns in 38.0s covering
    // 19 of 129 devices and saying which. A record that names a defect is doing its job when the defect stops
    // being true and the record has to change.
    //
    // *** AND v4459 FOUND THAT THE RETIREMENT NEVER REACHED THE ONE COPY ANYBODY RUNS. *** reportLines()
    // below printed a hand-typed eighth row, `tools/roundhouse/knobLiveness.mjs   never`, underneath the
    // seventh row that this table derives at 38.0 -- so the module's front door published the retired claim
    // AND a duplicate of the member it was about, in the file whose subject is front doors, sixty lines under
    // the paragraph retiring it. The printer is derived from this table now and prints no literal of its own.
    doesNotFinish: null,
    total: "about seven and a half minutes to exercise the whole convention once, which is why no gate does " +
           "-- and that was measured BEFORE knobLiveness was known to return at all; the full picture is that " +
           "plus its 989.8 s, so a complete sweep of this convention is closer to twenty-four minutes",
});

/** The four states the cheap-path column can hold, and the two of them that require seconds beside them. */
// *** AND SABOTAGE S WENT 0 RED, WHICH IS WHY MEASURED CARRIES cheapArg. *** The first version of the gate
// checked that a MEASURED entry has the SHAPE of a measurement -- a flag and a finite number. Moving
// knobLiveness from UNMEASURED to `MEASURED, cheapFlag: "totalBudgetMs", cheapSeconds: 38.0` satisfied every
// one of those checks and nothing went red. *** A CONTROL AGAINST "AN UNMEASURED ENTRY CANNOT LOOK MEASURED"
// DOES NOT CATCH A FABRICATED MEASUREMENT, AND A FABRICATED MEASUREMENT IS EXACTLY WHAT v4458's 72.3 WAS. ***
// The repair is that MEASURED is no longer a claim: the gate APPLIES cheapArg, times the call and compares
// the line counts, every run. Both cheap calls cost 0.0s, so verifying them is free -- and an entry claiming
// a cheap path the gate cannot afford to take is by definition not one anybody has verified, so a member of
// NEVER_CALL may not be MEASURED at all.
export const CHEAP_STATES = Object.freeze(["IMPOSSIBLE", "MEASURED", "NONE", "UNMEASURED"]);
export const CHEAP_STATES_WITH_SECONDS = Object.freeze(["MEASURED", "NONE"]);

// *** THE NEVER-CALL LIST, AND IT IS ABSOLUTE RATHER THAN DERIVED. *** Found by sabotaging this round's own
// gate: classify members by their SOURCE SIGNATURE instead of Function.length and knobLiveness lands in a set
// the gate calls bare -- and the gate HANGS instead of going red. It hung for real, twice, before this list
// existed. A guard that sits downstream of a classification cannot protect against a defect in that
// classification, so this list is consulted at EVERY call site regardless of how a module was sorted.
// THE REASON CHANGED AND THE ENTRY DID NOT. Before v4458 knobLiveness never returned; after the census budget it
// returns in 38.0s, which is still an order of magnitude past what a bounded sample can spend. A do-not-call
// list that empties the moment a hang becomes a mere expense would have to be rebuilt the next time either
// appears, so it holds both reasons and each entry carries its own.
export const NEVER_CALL = Object.freeze(["tools/roundhouse/knobLiveness.mjs"]);

/** The three that provide the convention and have no gate of their own to check it. */
export const NO_GATE_V4458 = Object.freeze([
    "physics/xpbd/clothSoak.mjs",
    "tools/ship/bootTraceReport.mjs",
    "tools/ship/morphCounter.mjs",
]);

// *** v4531 -- FOUR ARRIVED AT ONCE AND THE ROW DID ITS JOB: IT WENT RED RATHER THAN LETTING A COUNT MOVE. ***
// They are the Racing-city line's, landed between 2026-09-06 and 2026-09-07 -- a driver knob, a road builder,
// a replay bake and a damage model, each of which grew a reportLines() and no sibling gate.
//
// *** THE ARRIVALS GET THEIR OWN DATED LIST INSTEAD OF BEING APPENDED TO v4458's. *** Appending would silently
// restate what "the three at v4458" meant, and this tree freezes by name AT A VERSION for exactly that reason
// (redCensus carries RED_AT_V4279, _V4408 and _V4476 side by side rather than one growing array). The assertion
// takes the union, so the ratchet is unchanged in strength: a fifth arrival still fails until somebody writes
// it down on purpose.
//
// *** AND THIS ROUND DECLARES THE DEBT RATHER THAN PAYING IT, WHICH IS A DIFFERENT THING AND IS SAID SO. ***
// Paying it means four gates that assert what each module's report is FOR, and that is the Racing-city round's
// to write -- inventing assertions for four modules this round has not read would be the fabrication the
// citedSources register refuses by name. What is fixed here is the record; what is owed is four gates.
//
// *** v4577 -- THE FIRST OF THE FOUR IS PAID, AND THE LIST SHRINKS RATHER THAN BEING ANNOTATED. ***
// physics/raceKnob.mjs has a sibling now: physics/raceKnob-selfcheck.mjs, 92 ms, written because
// MEASURED_V4527 read as guarded by NOTHING -- the 33,306 ms gate in tools/ship/ carries the round's numbers
// in its HEADER, as prose, which the guardian census stopped counting at v4548. THE DEBT THIS LIST DECLARED
// IS WHAT MADE THAT RECORD UNREACHABLE, so the two are one fault seen from two sides.
// The list is EDITED rather than kept with a note beside it: a name here means "no gate beside this module",
// and leaving a name that is now false would be the second declaration this file exists to refuse. Three of
// the Racing-city four remain, and they are still that round's to write.
export const NO_GATE_V4531 = Object.freeze([
    "world/crashDamage.mjs",
    "world/raceReplayBake.mjs",
    "world/ribbonRoad.mjs",
]);
// v4565 -- one arrival, nav/navmesh.mjs, and the round that found it also found that this list has been
// MISNAMED since it was written: see UNGATED_ANYWHERE_V4565 below.
export const NO_GATE_V4565 = Object.freeze([
    "nav/navmesh.mjs",
]);
// *** v4540 -- ONE ARRIVAL, AND IT ARRIVED THROUGH A MERGE RATHER THAN THROUGH THIS ROUND'S OWN WORK. ***
// brain/fleetRouting.mjs, added by commit 30fba56e on the other line with a reportLines() and a gate at
// tools/ship/fleetRouting-selfcheck.mjs -- gated ANYWHERE, so UNGATED_ANYWHERE_V4565 is untouched and stays
// at two; ungated BESIDE, so this list owes it a name. That round did not re-take the list, so the red
// travelled here with the merge and is registered here rather than argued about: the row went red on a
// tree neither line had run this census over, which is what a union ratchet is for.
//
// *** THE VERSION ON THIS LIST IS LOWER THAN THE ONE ABOVE IT, ON PURPOSE. *** Two lines number this tree
// from two counters and the other one is ahead; freezing by name AT A VERSION means the name records WHICH
// ROUND WROTE IT DOWN, not what order the rounds happened in. Renumbering this to sort after V4565 would
// make the list read as a chronology it is not.
export const NO_GATE_V4540 = Object.freeze([
    "brain/fleetRouting.mjs",
]);

// *** v4587 -- TWO ARRIVED OVER THREE ROUNDS AND WERE NOT WRITTEN DOWN WHEN THEY ARRIVED, WHICH IS THE FINDING. ***
// brain/fleetRouting.mjs (v4584, the routing ledger) and physics/labHome.mjs (v4585, the lab's front door) each grew
// a reportLines() with its gate in tools/ship/ (fleetRouting-selfcheck.mjs, labHome-selfcheck.mjs) and nothing
// beside the module, so the row below has been red since v4584 -- and the v4584, v4585 and v4586 notes do not say
// so, because the round that shipped them read the reds it expected (the "no gate anywhere" row, for the three
// v4586 knob modules) and not this one. Both are gated from tools/ship/, so neither joins UNGATED_ANYWHERE_V4565;
// they are dated here so the record says WHEN they arrived, and the union keeps its strength: the next arrival
// still fails until somebody writes it down. The three v4586 knob modules (apsidalKnob, impactKnob,
// hologramKnob) are NOT here: they got siblings at v4587 (physics/<name>-selfcheck.mjs), which is the other
// way a name leaves this file.
export const NO_GATE_V4587 = Object.freeze([
    "brain/fleetRouting.mjs",
    "physics/labHome.mjs",
]);

// *** v4778 -- TWO ARRIVALS, THROUGH THE rtx MERGE, THE SAME SHAPE AS v4540's. *** Both grew a reportLines() on
// the rtx line with their gate in tools/ship/ and nothing beside the module: brain/pilotPolicy.mjs (14c5b597,
// the fly-brain pilot for the space dogfight, whose gate calls itself "THE SIBLING GATE OF brain/pilotPolicy.mjs"
// from tools/ship/pilotPolicy-selfcheck.mjs) and world/cityChunkScene.mjs (4f0c5d7a, RTX round 5's CityGen-to-
// ray-tracer glue, gated by tools/ship/cityChunkScene-selfcheck.mjs). Gated ANYWHERE, so UNGATED_ANYWHERE_V4565
// stays at two; ungated BESIDE, so this list owes them names. The row was ALREADY on that line -- it branched at
// 82ebd940 with NO_GATE_V4587 in place and never edited this file -- so it went red there as each arrived and no
// round on that line wrote the names down; the red travelled here with the merge, v4587's finding a second time.
export const NO_GATE_V4778 = Object.freeze([
    "brain/pilotPolicy.mjs",
    "world/cityChunkScene.mjs",
]);

/**
 * *** SIX OF THE SEVEN "WITHOUT A GATE" HAVE ONE, AND THE DEBT IS THE OTHER TWO. ***
 *
 * The lists above are modules with no gate BESIDE them, which is what hasGate measures and what this
 * module's own front door has always called it. The gate reading them called it "no gate of their own" and
 * ratcheted on that -- a claim about coverage, made from a fact about file layout, in a tree that keeps
 * most of its gates in tools/ship/. Measured by looking for each basename's gate ANYWHERE:
 *
 *     physics/raceKnob.mjs          -> tools/ship/raceKnob-selfcheck.mjs   (and, since v4577, a sibling too)
 *     physics/xpbd/clothSoak.mjs    -> tools/ship/clothSoak-selfcheck.mjs
 *     world/crashDamage.mjs         -> tools/ship/crashDamage-selfcheck.mjs
 *     world/raceReplayBake.mjs      -> tools/ship/raceReplayBake-selfcheck.mjs
 *     world/ribbonRoad.mjs          -> tools/ship/ribbonRoad-selfcheck.mjs
 *     nav/navmesh.mjs               -> tools/ship/navmesh-selfcheck.mjs
 *
 * These two have none anywhere, and they are the number worth ratcheting.
 */
export const UNGATED_ANYWHERE_V4565 = Object.freeze([
    "tools/ship/bootTraceReport.mjs",
    "tools/ship/morphCounter.mjs",
]);

/** Every provider with no gate BESIDE it, across all six dated lists. Derived, so no list can drift alone.
 *  DEDUPED BY NAME: brain/fleetRouting.mjs is in BOTH NO_GATE_V4540 and NO_GATE_V4587 -- the two lines each
 *  wrote it down, v4540 when it arrived here through a merge and v4587 on main. Concatenating would count it
 *  twice and hand every future arrival a permanent credit of one, which is the fault closingCoverage was
 *  rebuilt for at v4399: freeze by NAME, not by COUNT. */
/** v4898 -- tools/ship/subNavigatorReference.mjs arrived at the submarine merge with its gate in tools/subNavigator-selfcheck.mjs (which imports it), not beside it. */
export const NO_GATE_V4898 = Object.freeze([
    "tools/ship/subNavigatorReference.mjs",
]);
/** A module whose gate carries ANOTHER module's name and imports this one. The name-based second pass cannot see it, so it is declared here and VERIFIED where it is read (the gate file exists and names the module). */
export const GATED_ELSEWHERE = Object.freeze({
    "tools/ship/subNavigatorReference.mjs": "tools/subNavigator-selfcheck.mjs",
    // v4901 -- the merged rung 4a line's study libraries: each is imported by a gate that carries another module's name (tools/subHeadingEstimator-selfcheck.mjs and tools/subReservoirV3-selfcheck.mjs).
    "tools/ship/subEstimatorStudy.mjs": "tools/subHeadingEstimator-selfcheck.mjs",
    "tools/ship/subEstimatorStudyV3.mjs": "tools/subReservoirV3-selfcheck.mjs",
    // v4905 -- the v4 and v5 study libraries, each imported by the gate of its reservoir library (tools/subReservoirV4-selfcheck.mjs and V5).
    "tools/ship/subEstimatorStudyV4.mjs": "tools/subReservoirV4-selfcheck.mjs",
    "tools/ship/subEstimatorStudyV5.mjs": "tools/subReservoirV5-selfcheck.mjs",
    // v4922 -- the v6 study library, imported (by its default path, behind the sabotage hook) by tools/subReservoirV6-selfcheck.mjs.
    "tools/ship/subEstimatorStudyV6.mjs": "tools/subReservoirV6-selfcheck.mjs",
    // 2026-11-30 -- the downloaded-model pickers of this line's dogfight and space-battleship rounds: DOM panels, each driven THROUGH ITS FORM in headless Chromium by the page gate that names it
    // (an assignment made in the form, persisted, and drawn), which carries the page's name rather than the panel's. bomberModels-selfcheck drives planeModelsPanel too.
    "render/planeModelsPanel.mjs": "tools/ship/dogfightModels-selfcheck.mjs",
    "render/shipModelsPanel.mjs": "tools/ship/battleship3dModels-selfcheck.mjs",
});
/** v4901 -- the two study libraries of the merged rung 4a line (tools/ship/subEstimatorStudy.mjs and subEstimatorStudyV3.mjs): gated from tools/subHeadingEstimator-selfcheck.mjs and tools/subReservoirV3-selfcheck.mjs, which carry other names (see GATED_ELSEWHERE). */
export const NO_GATE_V4901 = Object.freeze([
    "tools/ship/subEstimatorStudy.mjs",
    "tools/ship/subEstimatorStudyV3.mjs",
]);
/** v4905 -- the rung 4a v4 and v5 study libraries, gated from the gates of their reservoir libraries (see GATED_ELSEWHERE). */
export const NO_GATE_V4905 = Object.freeze([
    "tools/ship/subEstimatorStudyV4.mjs",
    "tools/ship/subEstimatorStudyV5.mjs",
]);
/** v4922 -- the rung 4a v6 study library, gated from the gate of its reservoir library (see GATED_ELSEWHERE). */
export const NO_GATE_V4922 = Object.freeze([
    "tools/ship/subEstimatorStudyV6.mjs",
]);
/** 2026-11-30 -- the two model pickers, gated from the page gates that drive their forms (see GATED_ELSEWHERE). */
export const NO_GATE_20261130 = Object.freeze([
    "render/planeModelsPanel.mjs",
    "render/shipModelsPanel.mjs",
]);
export const NO_GATE_ALL = Object.freeze([...new Set(
    [...NO_GATE_V4458, ...NO_GATE_V4531, ...NO_GATE_V4565, ...NO_GATE_V4540, ...NO_GATE_V4587,
     ...NO_GATE_V4778, ...NO_GATE_V4898, ...NO_GATE_V4901, ...NO_GATE_V4905, ...NO_GATE_V4922, ...NO_GATE_20261130])].sort());

/** This module's own front door -- it is a member of the population it counts. */
export function reportLines() {
    // v4535 -- *** THE ONE WINDOWS-FRAGILE PATH LEFT IN THE TREE, AND IT WAS IN A GATE'S OWN FRONT DOOR. ***
    // `new URL(import.meta.url).pathname` yields "/C:/dir/file" on Windows, so path.resolve prepends the
    // current drive and root becomes "C:\\C:\\...": population(root) then walks a directory that does not
    // exist and this census reports zero members with no error. winPathGuard-selfcheck records the idiom
    // FIXED at v4423 across 16 files; this one arrived after, in a gate budgeted above the quick sweep's
    // 3,000 ms cap, and was invisible until the rotation brought this gate under budget at 2,148 ms.
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
    const pop = population(root);
    const L = [];
    L.push("[reportDoors] the reportLines convention, counted rather than assumed");
    L.push("");
    L.push("  members                 " + pop.length);
    L.push("  declare a parameter     " + pop.filter((p) => p.declaredParams > 0).length + "  (source text)");
    L.push("  REQUIRE one             " + FORMATTERS.length + "  (Function.length -- the one a caller feels)");
    L.push("  no sibling gate         " + pop.filter((p) => !p.hasGate).length);
    L.push("");
    L.push("  the six formatters render a result somebody else computed. FOUR refuse a bare call:");
    for (const f of STRICT_FORMATTERS) L.push("    " + f);
    L.push("  and TWO return a report anyway -- NEITHER of them fabricates, for two different reasons:");
    for (const f of TOLERANT_FORMATTERS) L.push("    " + f.padEnd(38) + RETURNS_BARE_BECAUSE[f]);
    L.push("");
    // *** EVERY ROW BELOW IS DERIVED FROM CALL_COST_V4459.slow AND THIS LOOP TYPES NO MEMBER NAME OF ITS
    // OWN. *** v4458's version appended a hand-written eighth row reading "knobLiveness   never" after this
    // loop had already printed knobLiveness at 38.0 -- a retired claim and a duplicate, in the front door of
    // the module that counts front doors. A literal here is how a table and its printer disagree.
    L.push("  slowest bare calls (seconds, measured " + CALL_COST_V4459.at +
           "; cheap-path state " + CALL_COST_V4459.stateAt + "):");
    for (const s of CALL_COST_V4459.slow) {
        const cheap = s.cheap === "IMPOSSIBLE" ? "no parameter -- nothing to pass"
            : s.cheap === "UNMEASURED" ? "nobody has tried: " + s.cheapFlag
            : s.cheapFlag + " -> " + s.cheapSeconds.toFixed(1) + "s" +
              (s.cheap === "NONE" ? "  (NO HELP)" : "");
        L.push("    " + s.rel.padEnd(38) + String(s.bare).padStart(6) + "   " + s.cheap.padEnd(11) + cheap);
    }
    return L;
}
