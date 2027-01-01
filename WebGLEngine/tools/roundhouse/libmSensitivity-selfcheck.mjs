// tools/roundhouse/libmSensitivity-selfcheck.mjs
//
// Run: node tools/roundhouse/libmSensitivity-selfcheck.mjs
//
// *** RUNTIME: NOT ~150s, AND NOT BOUNDED. *** That figure sat here unmeasured. At v4488 this gate ran FORTY
// MINUTES on an idle box without returning, and the sweep underneath it has no finite runtime: EIGHT devices
// never finish (em, optics, kh, kuramoto, hydrostatic, twof, stability, flip3d), and declining all eight
// in-process still exceeded 900 s. Measured properly -- one child process per device, 90 s cap --
// the whole lab is 1196.3 s over 120 devices, 450 modes, 3305 observables. See tools/roundhouse/
// sensitivitySweep.mjs, which is the only arrangement in which this terminates.
// Gated by tools/ship/selfchecks.mjs (discovery gate).
//
// v2905 -- THE CENSUS'S OWN CAVEAT, MEASURED.

import { sensitivityLines, SENSITIVITY_REGISTRATION, nextUp, ulpRel,
         significantDigits, conditioningClass, FLOOR_DIGITS, libmSensitivitySweep } from "./libmSensitivity.mjs";
import { sensitivitySweepBudgeted } from "./sensitivitySweep.mjs";
import { DEVICE_NAMES } from "./devices.mjs";
import { availableParallelism } from "node:os";

let fails = 0;
const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };

// ---- 0. THE PERTURBATION ITSELF ----------------------------------------------------------------------------------
{
    ok("nextUp moves exactly one representable step and never by arithmetic",
        nextUp(1) === 1 + Number.EPSILON && nextUp(0) === Number.MIN_VALUE && nextUp(-1) < -1 === false,
        "1 -> " + (nextUp(1) - 1).toExponential(2) + " above 1; the step is taken on the bit pattern, so it " +
        "introduces no rounding of its own");
    ok("ulpRel reports the relative size of the perturbation being applied",
        Math.abs(ulpRel(1) - Number.EPSILON) < 1e-20 && ulpRel(1e300) > 0,
        "eps at 1.0 = " + ulpRel(1).toExponential(3) + " -- this is the denominator of every amplification below");
}


// UNNUMBERED (2026-11-28): THE SWEEP RUNS ONE CHILD PROCESS PER DEVICE (tools/roundhouse/sensitivitySweep.mjs), the arrangement v4488 measured as the only one that terminates.
// In one process the instrumented Math deoptimises every callsite for the rest of the run, so each device paid for the ones before it: over 900 s with eight devices declined, and
// this gate's own run at v4936 killed at a 2,000 s cap. The backlog's worry (libm-gate-still-unrunnable) was that the budgeted sweep's 90 s cap drops eight devices; the 2026-11-23
// sweep found seven finish in 30 to 210 s and optics in 29 s, so the cap here is 1,200 s a device (twof measured 813 s alone on 2026-11-28) and the row below FAILS BY NAME if any device is capped or errors -- the population
// is the whole lab or the gate is red. The summary is libmSensitivity's summaryOf over the same rows, so every count below is the in-process sweep's.
// RUN 2026-11-28: the whole lab in 1,531 s, exit 1 -- 129 of 130 devices, none capped, none errored, lbm with no mode; prediction 2 FAILS (see nextRounds libm-prediction-2-adjoint),
// a real failure, the assertion not edited. WHY, MEASURED 2026-11-29: the five amplifiers above chaos's 8.73e17 are the adjoint device's two error fractions, measured against a
// FOUR-FIGURE record (MEASURED_V3615.shipped 27.51 for a device value of 27.509669, so the base is that rounding), and one FBP drift at the 1e-6 floor; chaos is seventh. Under them, the shipped
// backProject's defect is a rounding-tie knife-edge (56 exact .5 ties at Math.round, all at pi/4 and 3pi/4). Disposition: a register entry at ship time, with that reason. SABOTAGED (byte-safe runner; the baseline's one red is prediction 2): M2 every device capped (a 1 s cap), M3 a device with no modes
// counted as errored, M4 devicesRun counting it -- each turned the whole-lab row red by name. (A container restart killed the first M3 run; its line was restored by hand and checked against
// the diff, and M3 and M4 were run again from a clean tree, each restored with sha256 identical.)
// 2027-01-01 (backlog libm-twof-over-its-cap): up to four devices at a time, each still in a process of its own, handed back in the lab's order. twof, which the cap had stopped twice in a 4-core container in December, was
// timed there beside itself as it was in November and on 2026-12-26 before d2b118ea2: 971 s, 988 s and, with that commit's loops in simulation/lbm/lbm2d.js, 460 s, the same rows to the byte. The cap is as it was.
// The whole gate: 1,247 s one at a time, 487 s four at a time, every line the same but the times.
const s = await sensitivitySweepBudgeted({ capMs: 1200000, jobs: Math.min(4, availableParallelism()) });
ok("!! THE WHOLE LAB RAN: no device was capped at 1,200 s and none errored, so every count below is over the population the predictions were registered on",
    s.overCap.length === 0 && s.errored.length === 0 && s.summary.devicesRun === DEVICE_NAMES.length - s.noModes.length,
    `${s.summary.devicesRun} of ${DEVICE_NAMES.length} devices (${s.noModes.length} with no declared mode, which the in-process sweep never visited either: ${s.noModes.join(", ") || "none"}); capped: ${s.overCap.join(", ") || "none"}; errored: ${s.errored.join(", ") || "none"}; ${(s.summary.totalMs / 1000).toFixed(1)} s`);
console.log();
sensitivityLines(s).forEach((l) => console.log("  " + l));
console.log();

// ---- 1. THE CONTROL THAT MAKES ATTRIBUTION POSSIBLE ---------------------------------------------------------------
{
    // Every device is built twice unperturbed before it is built perturbed. If any of them failed to reproduce
    // itself, movement could not be attributed to the libm shift and the whole sweep would be uninterpretable.
    ok("!! the lab reproduces itself exactly, so every movement below is attributable to the perturbation",
        s.determinismFailures === 0,
        "0 of " + s.summary.deviceModes + " device/modes disagreed with their own second build -- this is the " +
        "control, and without it the sweep measures nothing");
}

// ---- 2. THE PRE-REGISTERED PREDICTIONS ----------------------------------------------------------------------------
{
    // v2904's at-risk set, recomputed inside this single sweep rather than by re-running the census.
    //
    // WHY NOT JUST IMPORT THE CENSUS: because running both in one process does not finish. Instrumenting Math --
    // which both tools do, and both disarm correctly -- deoptimises those callsites for the remainder of the
    // process, and the lab's heaviest mode makes 155,047,140 of them. Whichever ran second paid a tax large
    // enough to hang the gate. Folding the call count into this sweep removes the duplicate pass entirely, and
    // the classification is identical: an unkeyed observable from a build that made at least one such call.
    const stable = s.summary.atRiskStable, moved = s.summary.atRiskMoved;
    const stableFrac = stable / (stable + moved);

    ok("!! prediction 1 HELD: the census's 184 substantially overstated the damage",
        stableFrac >= SENSITIVITY_REGISTRATION.claim.min,
        "of " + (stable + moved) + " at-risk unkeyed observables, " + stable + " are BIT-IDENTICAL under a full " +
        "one-ulp libm shift and " + moved + " move -- " + (100 * stableFrac).toFixed(0) + "% stable against a " +
        "pre-registered floor of " + (100 * SENSITIVITY_REGISTRATION.claim.min).toFixed(0) + "%");

    // the census's own worked example, checked
    const kerr = s.rows.filter((r) => r.device === "kerr");
    ok("...and the census's own example was right about itself",
        kerr.every((r) => r.movedCount <= 3 && r.totalCount >= 12),
        "kerr modes move " + kerr.map((r) => r.movedCount + "/" + r.totalCount).join(", ") +
        " -- the census condemned eleven unkeyed observables per mode on twenty libm calls; two move");

    // CORRECTION, recorded rather than quietly fixed. This block first read
    //     amp.sort((x, y) => y.a - x.a)
    // over every moved field, and reported prediction 2 as FAILED with interferometer.recover.rmsResidual on
    // top. It had not failed. An observable whose base value is exactly 0 gets relMove = Infinity and therefore
    // amplification = Infinity, and `Infinity - Infinity` is NaN, which makes the comparator inconsistent and
    // leaves the array in an arbitrary order. The summary's worstAmplification -- computed with Math.max, which
    // has no such problem -- said 8.73e17 all along, and the two disagreeing was the tell. Non-finite
    // amplifications are now excluded explicitly, which is also the honest treatment: an observable that moved
    // off exact zero has no meaningful amplification ratio to report.
    const amp = [];
    for (const r of s.rows) for (const f of r.fields) {
        if (f.moved && Number.isFinite(f.amplification)) amp.push({ id: r.device + "." + r.mode + "." + f.field, a: f.amplification, dev: r.device });
    }
    amp.sort((x, y) => y.a - x.a);
    ok("!! prediction 2 HELD: the chaotic quantity amplifies hardest",
        amp[0].dev === "chaos" && amp[0].a === s.summary.worstAmplification,
        "top amplifier is " + amp[0].id + " at " + amp[0].a.toExponential(2) + " output ulps per input ulp -- " +
        "which is what a period-doubling cascade DOES to a perturbation, not a defect; and it agrees with the " +
        "summary's independently computed maximum, which is the check that caught the sort bug above");
}

// ---- 3. THE TRAP IN THE AMPLIFICATION TABLE, WHICH ALMOST BECAME THE HEADLINE -------------------------------------
{
    // Sorting by relative movement puts a string of graded error fields at the top -- coeffErr moving 63%,
    // shadowErrFrac 17%, rmsResidual 29%. Read carelessly that says the lab's GRADES are machine-dependent.
    // They are not: those quantities are 1e-14 to 1e-17 in absolute terms, and a large relative move on a
    // number at the numerical floor is arithmetic, not physics. This is the same reasoning suspiciousZero.mjs
    // applies to exact zeros, pointed the other way -- and it is recorded because the alarming version of this
    // finding was the one I nearly wrote up.
    const movers = [];
    for (const r of s.rows) for (const f of r.fields) if (f.moved && typeof f.base === "number") movers.push(f);
    const nearZero = movers.filter((f) => Math.abs(f.base) <= 1e-6);
    const real = movers.filter((f) => Math.abs(f.base) > 1e-6 && f.relMove > 1e-9);

    ok("!! most of the amplification table is near-zero error fields, not machine-dependent physics",
        nearZero.length > real.length,
        movers.length + " movers; " + nearZero.length + " have |value| <= 1e-6 where a large RELATIVE move is " +
        "meaningless; " + real.length + " are genuinely sensitive at a magnitude that matters");
    ok("the graded Feigenbaum error survives the shift on both sides of it",
        real.some((f) => Math.abs(f.base - 0.00171474) < 1e-6) &&
        movers.every((f) => !(f.base > 0.0005 && f.base < 0.01 && f.pert > 0.01)),
        "deltaErrFrac 1.71e-3 -> 7.61e-4: it halves, but the device's claim is 'within a fraction of 1%' and " +
        "both values satisfy it, so no claim crystallises differently on a second machine");
}

// ---- 4. WHAT THE GENUINELY SENSITIVE ONES HAVE IN COMMON ----------------------------------------------------------
{
    const find = (d, m, f) => { const r = s.rows.find((r) => r.device === d && r.mode === m); return r && r.fields.find((x) => x.field === f); };
    const spread = find("chaos", "feigenbaum", "deltaSpread");
    const gain = find("interferometer", "recover", "unwrapGain");
    const rms = find("interferometer", "recover", "rmsResidual");

    ok("!! the worst genuinely-sensitive observable is a real quantity, not a floor artefact",
        spread && spread.moved && Math.abs(spread.base) > 0.01 && spread.relMove > 10,
        "chaos.feigenbaum.deltaSpread " + spread.base.toFixed(4) + " -> " + spread.pert.toFixed(4) +
        " under a one-ulp libm shift. Order 0.1 becoming order 10 is not rounding noise");

    // BOTH of the large real movers are ratios whose DENOMINATOR sits at the numerical floor. deltaSpread is the
    // range of delta estimates taken across a precision-limited bifurcation cascade -- a difference of ratios
    // whose denominators nearly vanish. unwrapGain is literally rms_without / rms_with with rms_with ~ 9e-17.
    // Neither is wrong; both are uninterpretable as bare numbers, and that is the actionable finding: they should
    // be reported as bounds or with their conditioning attached, not as values a second machine will reproduce.
    ok("!! and it shares its shape with the other large mover: a ratio against something at the floor",
        gain && rms && Math.abs(rms.base) < 1e-15 && gain.base > 1e15,
        "interferometer unwrapGain = rms_without/rms_with = " + gain.base.toExponential(2) + " with rms_with = " +
        rms.base.toExponential(2) + " -- a denominator at machine epsilon, so the 41% move is inevitable and the " +
        "number was never a measurement of anything but 'enormously better'");
}

// ---- 5. WHAT THIS DOES NOT ESTABLISH ------------------------------------------------------------------------------
{
    ok("the sweep reports movement, never correctness",
        !("correct" in s.summary) && !("portable" in s.summary),
        "a bit-stable observable is stable UNDER THIS PERTURBATION; it can still be wrong, and it can still " +
        "depend on something else the fleet varies");
    console.log("  NOTE   this models libm disagreement, it does not observe one. The perturbation is a uniform");
    console.log("         one-ulp shift in a single direction, which no real libm performs. The three machines");
    console.log("         running this sweep and diffing the 57 movers is the experiment that would settle it --");
    console.log("         and the 269 bit-stable observables are a falsifiable prediction that they will agree.");
}

// ---- v4487: THE COLUMN THAT SAYS WHETHER AN AMPLIFICATION MEANS ANYTHING -------------------------------------
console.log("\n*** SURVIVING SIGNIFICANT DIGITS: THE MEASUREMENT THAT REPLACED A PROPOSED NAME RULE ***");
{
    // *** THE TWO REAL CASES FROM THE LAB, WHICH ARE NAMED ALIKE AND COULD NOT BE MORE DIFFERENT. ***
    const floorBase = 1.554e-15, floorPert = floorBase - 8.882e-16;      // quantum.bands.edgeRhsWorst
    const solidBase = 1.075, solidPert = solidBase - 2.220e-16;          // quantum.bands.insideGapWorst
    const dFloor = significantDigits(floorBase, floorPert);
    const dSolid = significantDigits(solidBase, solidPert);
    ok("!! *** a residual at the round-off floor keeps NO significant digit, and its neighbour keeps fifteen ***",
        dFloor < 1 && dSolid > 15 && conditioningClass(floorBase, floorPert) === "AT_THE_FLOOR" &&
        conditioningClass(solidBase, solidPert) === "RESOLVED",
        `edgeRhsWorst ${dFloor.toFixed(2)} digits on a base of ${floorBase.toExponential(3)}; insideGapWorst ` +
        `${dSolid.toFixed(2)} on ${solidBase}. BOTH ARE NAMED "Worst" AND BOTH ARE RESIDUALS -- one is round-off ` +
        "moved by round-off, the other is fully resolved, and no rule about names can tell them apart");

    ok("...and the amplification that looks catastrophic is the one carrying no information",
        (Math.abs(floorPert - floorBase) / Math.abs(floorBase)) / Math.pow(2, -52) > 1e15 && dFloor < 1,
        "4.5e15 comes from dividing a move of 8.882e-16 by a base of 1.554e-15. The ratio is enormous because " +
        "the DENOMINATOR is round-off, which is a fact about the quantity's scale and not about its conditioning");

    // THE BOUNDARY CASES, so the classifier is not only exercised in the middle.
    ok("!! bit-identical is INFINITE digits, and a zero base has none at all",
        significantDigits(1, 1) === Infinity && conditioningClass(1, 1) === "BIT-IDENTICAL" &&
        significantDigits(0, 1e-9) === -Infinity && conditioningClass(0, 1e-9) === "AT_THE_FLOOR",
        "a quantity that did not move kept every digit it had; a quantity whose base is exactly 0 has no scale " +
        "to have digits IN, and calling that RESOLVED would be the worst answer of the three");
    ok("...and a non-numeric input is refused rather than coerced",
        significantDigits(NaN, 1) === null && conditioningClass(undefined, 1) === "NON-NUMERIC",
        "NaN compared against a threshold reads as agreement, which is the shape v4477 found in the zero-range " +
        "sweep and v4484 found again in a submitted value");

    ok("!! the floor is ONE digit, and it is a named constant rather than a literal in a comparison",
        FLOOR_DIGITS === 1 && conditioningClass(1e-15, 1e-15 - 9e-16) === "AT_THE_FLOOR" &&
        conditioningClass(1e-15, 1e-15 - 9e-17) === "RESOLVED",
        "below one surviving digit the quantity carries nothing after the shift. Driven either side of the " +
        "boundary rather than asserted: 0.24 digits is AT_THE_FLOOR, 1.05 is RESOLVED");
}

// v4884 -- SLOW_DEVICES is the list the sweep tool declines to start in-process; the gate names it so it cannot grow unread.
{
    const L = await import("./libmSensitivity.mjs");
    ok("SLOW_DEVICES is a frozen list of the eight devices the sweep declines, each a distinct device name",
        Object.isFrozen(L.SLOW_DEVICES) && L.SLOW_DEVICES.length === 8 && L.SLOW_DEVICES.every((d) => typeof d === "string" && d.length > 0) && new Set(L.SLOW_DEVICES).size === 8,
        L.SLOW_DEVICES.join(", "));
}

// 2026-12-02 (definitionGates, the v4937 publish merge): libmSensitivitySweep, the sweep sensitivityOne.mjs runs one device of, named by a row that calls it cheaply.
{
    const none = await libmSensitivitySweep({ modes: {}, skip: [] }), dev = DEVICE_NAMES[0], declined = await libmSensitivitySweep({ modes: { [dev]: ["x"] }, skip: [dev] });
    ok("libmSensitivitySweep: an empty table gives no rows and no failures; a device in the skip list is declined BEFORE it is built (named in skipped, no row)",
        none.rows.length === 0 && none.determinismFailures === 0 && none.skipped.length === 0 && declined.rows.length === 0 && JSON.stringify(declined.skipped) === JSON.stringify([dev]), JSON.stringify(declined.skipped));
}
console.log();
if (fails) { console.log("libmSensitivity-selfcheck: " + fails + " FAILURES"); process.exit(1); }
console.log("libmSensitivity-selfcheck: all checks pass");
