// WebGLEngine/tools/ship/flyGainSetOffMixed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SET-OFF VERDICT ON MIXED LIVES (registered in brain/FLY_GAIN_SET_OFF_MIXED_WIP.md before this file existed). The set-off round (tools/ship/flyGainSetOff.mjs) word for word -- its tally,
// ways, flies, tie, recheck, reading, stream and words, all called from that file unchanged -- with ONE change: the lives, K1 = mixedLives(720000000, 1200) and K2 = mixedLives(730000000, 1200)
// (brain/rl/mixedLives.mjs) in place of the arithmetic J1 and J2. Beside each verdict: HELD FROM THE ARITHMETIC SETS if it is the set-off round's word (S1 CANNOT BE TOLD, S2 BETTER), else
// DID NOT HOLD. The command is tools/ship/takeFlyGainSetOffMixed.mjs.
//
//   BASES, K1, K2, SETS, RESULTS, ARITHMETIC, HELD_WORDS, ARMS, SEEDS, RECHECK, TIE
//   flyOne(arm, s, k, F, fly?)        the set-off round's flyOne on K_k (on K1 with the audit's tie lives); `fly` (the gate's spy only) stands in for that flyOne
//   recheckOf(F, fly?)                HOMEP draw 1 on K1's first 50 lives a second time, as the set-off round's command makes its recheck
//   heldOf(R), reading(lines, ALL, auditFile)   the set-off round's reading, plus { held1, held2 }; readingLines(R) its lines with the sets named K1 and K2 and the HELD lines; parseArgs the set-off round's
"use strict";
import * as FP from "./flyGainSetOff.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export const BASES = Object.freeze({ 1: 720000000, 2: 730000000 });
export const K1 = mixedLives(BASES[1], 1200), K2 = mixedLives(BASES[2], 1200), SETS = Object.freeze({ 1: K1, 2: K2 });
export const RESULTS = "brain/flyGainSetOffMixedRound.jsonl", ARMS = FP.ARMS, SEEDS = FP.SEEDS, RECHECK = FP.RECHECK, TIE = FP.TIE;
/** The set-off round's words (brain/FLY_GAIN_SET_OFF_WIP.md section 7), in its word codes (0 BETTER, 1 WORSE, 2 CANNOT BE TOLD). */
export const ARITHMETIC = Object.freeze({ s1: 2, s2: 0 });
export const HELD_WORDS = Object.freeze(["HELD FROM THE ARITHMETIC SETS", "DID NOT HOLD"]);

export function flyOne(arm, s, k, F, fly = FP.flyOne) {
    if (![1, 2].includes(k)) throw new Error(`flyGainSetOffMixed.flyOne: the set is 1 or 2, got ${k}`);
    return fly(arm, s, k, F, SETS[k], k === 1 ? A.HELD_C.slice(0, TIE) : null);
}
export function recheckOf(F, fly = FP.flyOne) { return { ...fly("HOMEP", SEEDS[0], 1, F, K1.slice(0, RECHECK), null), kind: "recheck" }; }
/** R (a reading of the set-off round's shape) with { held1, held2 }: 0 HELD FROM THE ARITHMETIC SETS when the word is the set-off round's, 1 DID NOT HOLD; a failed check adds nothing. */
export function heldOf(R) { return R.checks.length ? R : { ...R, held1: R.s1 === ARITHMETIC.s1 ? 0 : 1, held2: R.s2 === ARITHMETIC.s2 ? 0 : 1 }; }
export function reading(lines, ALL, auditFile) { return heldOf(FP.reading(lines, ALL, auditFile)); }
export function readingLines(R) {
    const out = FP.readingLines(R).map((l) => l.replace(/\bJ([12])\b/g, "K$1"));
    if (!R.checks.length) out.push(`-> S1 beside the set-off round's CANNOT BE TOLD: ${HELD_WORDS[R.held1]}`, `-> S2 beside the set-off round's BETTER THAN THE FLY'S OWN: ${HELD_WORDS[R.held2]}`);
    return out;
}
export const parseArgs = FP.parseArgs;
