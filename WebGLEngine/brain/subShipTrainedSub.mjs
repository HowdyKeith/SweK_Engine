// WebGLEngine/brain/subShipTrainedSub.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TRAINED SUB'S SEAT (2026-11-29): the sub brain/subShipTrainer.mjs trains -- brain/subChargeEvasion.mjs's knuckle over brain/subConvoyAttack.mjs's screen over
// brain/subTactics.mjs's tactician, its fourteen numbers free -- and the second run's numbers (TRAINED_THETA, brain/subShipTrained.json). Here, apart from the trainer,
// because it must not import brain/subShipDuel.mjs: the duel's own command line (--sub trained) loads it. Pure.
"use strict";
import * as TA from "./subTactics.mjs";
import * as EV from "./subChargeEvasion.mjs";
import * as CA from "./subConvoyAttack.mjs";
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const KNUCKLE_BOUNDS = Object.freeze({ overhead: [0.04, 0.4], knuckleTime: [5, 40] });
export const BOUNDS = Object.freeze({ ...TA.THETA_BOUNDS, ...KNUCKLE_BOUNDS });
export const NAMES = Object.freeze(Object.keys(BOUNDS));
/** The raider's numbers: the hand tactician's, firing from RAIDER_FIRE_RANGE, the knuckle as it is. */
export const RAIDER_THETA = Object.freeze({ ...TA.THETA_DEFAULT, fireRange: CA.RAIDER_FIRE_RANGE, overhead: EV.EVASION_DEFAULTS.overhead, knuckleTime: EV.EVASION_DEFAULTS.evadeTime });
export const clampTheta = (th = {}) => Object.freeze(Object.fromEntries(NAMES.map((k) => { const v = Number.isFinite(th[k]) ? th[k] : RAIDER_THETA[k]; return [k, clamp(k === "pingAfter" ? Math.round(v) : v, ...BOUNDS[k])]; })));
/** The sub a theta makes (one per duel). */
export function makeSub(theta) {
    const th = clampTheta(theta), tactics = Object.fromEntries(Object.keys(TA.THETA_BOUNDS).map((k) => [k, th[k]]));
    return EV.withChargeEvasion(CA.withConvoyAttack(TA.makeTactician(tactics)), { overhead: th.overhead, evadeTime: th.knuckleTime });
}
/** The second run's theta (brain/subShipTrained.json; brain/subShipTrainer-selfcheck.mjs holds them equal). */
export const TRAINED_THETA = Object.freeze({"searchSpeed": 2.9542004730901024, "trackSpeed": 2.317581243692029, "evadeSpeed": 3.944033784402299, "fireRange": 370.632656351341, "aimTol": 0.04051363393633496, "pingAfter": 2, "echoWindow": 6.929060181514138, "evadeTime": 23.34174736015101, "evadeTurn": 2.0156777161971355, "blindSnr": 92.93690196432807, "pingEvery": 18.246711692189898, "searchPing": 4.689326754529771, "overhead": 0.24188667280012122, "knuckleTime": 20.57309306449729});
/** THE TRAINED SUB: the seat at TRAINED_THETA. */
export const makeTrainedSub = () => makeSub(TRAINED_THETA);
// THE THIRD CO-TRAINING'S SUB (2026-11-30, brain/subShipCoTrained3.json's last; brain/subShipCoTrain-selfcheck.mjs holds them equal): CREDITED over the trained sub
// (tools/ship/takeSubShipArmsRace5.mjs A: z 8.97, its score higher under the default and the credited ship) -- so sub-vs-ship3d.html's "trained" sub flies it. Said
// plainly: it scores by NOT BEING SUNK; it hurt the ship it met 0 times in 128, the trained sub 12.
export const CO3_THETA = Object.freeze({"searchSpeed":4.5,"trackSpeed":3.9589055781542086,"evadeSpeed":4.5,"fireRange":500,"aimTol":0.21142390313678383,"pingAfter":6,"echoWindow":2.174270428016167,"evadeTime":29.61691917834231,"evadeTurn":0.7832755965837241,"blindSnr":91.52389521559296,"pingEvery":18.818534103007572,"searchPing":0,"overhead":0.08649225060141227,"knuckleTime":35.18233860055611});
export const makeCo3Sub = () => makeSub(CO3_THETA);
// THE HIDER (2026-12-01): the first co-training's round-2 sub (brain/subShipCoTrained.json; brain/subShipCoTrain-selfcheck.mjs holds them equal) -- it keeps 200-500 m
// off a hunting ship and is not sunk by one; two hedgehog corvettes together sink it (tools/ship/takeSubShipHider.mjs). The game's "hunt the hider, as a pair".
export const HIDER_THETA = Object.freeze({"searchSpeed":3.927297901806163,"trackSpeed":4.5,"evadeSpeed":2.5071394324271155,"fireRange":409.5335054647572,"aimTol":0.4160845796364,"pingAfter":3,"echoWindow":3.906764152095395,"evadeTime":40,"evadeTurn":1.199556928504609,"blindSnr":99,"pingEvery":10.89531362303999,"searchPing":4.963671220136449,"overhead":0.07669499433496384,"knuckleTime":21.163669891103385});
export const makeHider = () => makeSub(HIDER_THETA);
