// WebGLEngine/brain/flyDayEscapePage.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayEscape-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 18 (committed at 84fdf0ec3, before this file existed).
//
// The page's half of A Day in the Life, stage 10: THE DAY'S THREAT ACT WITH BOTH EYES, on the CPU eye, with the circuit's direction. What fly-day.html's day act runs when its eyes switch says BOTH, and
// what tools/ship/flyDay.mjs --stage 10 runs: the same code. No node import.
//   * bothOf({ unitsR, unitsL, retino, circuit }): the act brain/flyDayCpuDay.dayOnCpu takes for eyes "both" ({ act }). The two read-outs (each side's LC4 units and their weights onto that side's DNp02 and
//     DNp11) are built once, here; each act builds the two CPU eyes (flyDayBinocular.chainOf, R and L) before its first frame's clock is read, and reports the build's time (setupMs).
//   * THE ACT (act({ k, seed, takeoff, canvases, now, pace, yieldEach })): the day's LOOM at `seed` on day k's side (flyDayEscape.daySide) by flyDayEscape.dayThreat2, the circuit's jump. Each frame it draws
//     the world from outside (the ball, the fly's path, its jump), the right eye and its frame (canvases.eye), the left eye and its frame (canvases.eyeL), each fiber (canvases.gf, canvases.gfL), and, from
//     the takeoff on, the call and its drives. A canvas that is absent is not drawn.
//   * THE WHOLE FRAME (D3-BOTH, 18.3): runThreat3's frame (both CPU eyes' values, both bridges, both models, both LC4 layers and both fibers, on `now`) plus the drawing. After the clock is read, each frame
//     yields once to the page's event loop (flyDayCpuPage.yieldTurn), or runs `pace` (a page's slow motion) instead.
//   * Returns { flight, record, setupMs }: record is dayThreat2's (flyDayWhole.twoEyedRecordOf keeps the day's part); flight is what the day's out keeps (the side, the frames, the takeoff, the call, D4,
//     each side's N_act, spikes and first spike, and each frame's times { frame, draw, whole }).
"use strict";
import * as D from "./flyDay.mjs";
import * as S from "./flyDayShow.mjs";
import * as BI from "./flyDayBinocular.mjs";
import * as E from "./flyDayEscape.mjs";
import { yieldTurn } from "./flyDayCpuPage.mjs";

const SIDE_WORDS = Object.freeze({ R: "on the right", L: "on the left (mirrored)" });
const f1 = (x) => (x === null || x === undefined ? "-" : Number(x).toFixed(1));

/** The call's words: "BACKWARD: DNp02 4.1 > DNp11 2.9 (the right eye)". */
export function callWords(call) {
    if (!call) return "";
    const sides = Object.keys(call.by).filter((l) => call.by[l].DNp02 !== null && call.by[l].DNp11 !== null && (call.by[l].DNp02 > 0 || call.by[l].DNp11 > 0));
    const d02 = sides.reduce((a, l) => a + call.by[l].DNp02, 0), d11 = sides.reduce((a, l) => a + call.by[l].DNp11, 0);
    const rel = call.call === "BACKWARD" ? ">" : call.call === "FORWARD" ? "<" : "=";
    return `${call.call}: DNp02 ${f1(d02)} ${rel} DNp11 ${f1(d11)} (${sides.length ? sides.map((l) => (l === "R" ? "the right eye" : "the left eye")).join(" and ") : "no eye"})`;
}

/** The BOTH act for dayOnCpu: { act, readouts }. */
export function bothOf({ unitsR, unitsL, retino, circuit, chainOf = BI.chainOf } = {}) {
    if (!Array.isArray(unitsR) || !unitsR.length || !Array.isArray(unitsL) || !unitsL.length) throw new Error("flyDayEscapePage.bothOf: unitsR and unitsL -- each side's LPLC2 units' { x, y }");
    if (!retino || !Array.isArray(retino.cells)) throw new Error("flyDayEscapePage.bothOf: retino -- the retinotopy file's JSON");
    if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw new Error("flyDayEscapePage.bothOf: circuit -- the LC4 direction circuit file's JSON");
    const readouts = Object.freeze({ R: E.readoutOf("R", retino, circuit), L: E.readoutOf("L", retino, circuit) });
    async function act({ k, seed, takeoff = E.ESCAPE.takeoff, canvases = null, now = () => performance.now(), pace = null, yieldEach = true } = {}) {
        const side = E.daySide(k), t0 = now(), eyes = E.eyesOf({ unitsR, unitsL, readouts, chainOf }), setupMs = now() - t0;
        const g = canvases ? Object.fromEntries(["world", "eye", "eyeL", "gf", "gfL"].map((n) => [n, canvases[n] ? canvases[n].getContext("2d") : null])) : null;
        const path = E.pathFor(side, seed), centres = path.centres.map((c, i) => (path.rows[i].lead === "sky" ? null : c)), trail = [], ms = [];
        const live = eyes.sides.map(() => ({ V: [], nAct: [], spikes: [], frames: path.rows.length }));
        const run = await E.dayThreat2(seed, side, { eyes, takeoff, now, onFrame: async (fk, st) => {
            trail.push(st.P.eye);
            st.V.forEach((v, i) => { live[i].V.push(v); live[i].nAct.push(st.nAct[i]); if (st.spiked.includes(eyes.sides[i].label)) live[i].spikes.push(fk * D.DAY_THREAT.step); });
            const t1 = now();
            if (g) {
                if (g.world) {
                    S.draw3d(g.world, { origin: path.P0.eye, centres, k: fk, trail, takeoffFrame: st.takeoffFrame, kind: E.ESCAPE.kind, r: D.DAY_THREAT.r });
                    g.world.fillStyle = "#dbe6f5"; g.world.font = "12px ui-monospace,monospace"; g.world.fillText(`BOTH EYES, CPU eye: the LOOM ${SIDE_WORDS[side]}`, 8, 32);
                    if (st.call) { g.world.fillStyle = "#ffd166"; g.world.fillText(callWords(st.call), 8, 48); g.world.fillText(`the jump ${E.ESCAPE.jump.speed} cm/s ${st.call.call === "NONE" ? "straight up" : (st.call.call === "BACKWARD" ? "backward" : "forward") + `, climbing ${E.ESCAPE.jump.climbDeg} degrees`}, no sideways part`, 8, 64); }
                }
                if (g.eye) S.drawEye(g.eye, eyes.chains.R.eye, st.values[0], st.imgs[0]);
                if (g.eyeL) S.drawEye(g.eyeL, eyes.chains.L.eye, st.values[1], st.imgs[1]);
                if (g.gf) S.drawGf(g.gf, live[0]);
                if (g.gfL) S.drawGf(g.gfL, live[1]);
            }
            const draw = now() - t1;
            ms.push({ frame: st.ms.frame, draw, whole: st.ms.frame + draw });
            if (pace) await pace(fk);          // a page's slow motion, after the clock is read
            else if (yieldEach) await yieldTurn();   // one turn of the event loop, after the clock is read
        } });
        const flight = { eyes: "both", side, seed, takeoff, frames: run.frames, leadFrames: run.leadFrames, takeoffFrame: run.takeoffFrame, takeoffBy: run.takeoffBy, call: run.call, vel: run.vel, d4: run.d4,
            sides: run.sides.map((x) => ({ label: x.label, nAct: x.nAct, spikes: x.spikes, spikeFrames: x.spikeFrames, firstSpikeFrame: x.firstSpikeFrame })), ms, setupMs };
        return { flight, record: run, setupMs };
    }
    return Object.freeze({ act, readouts });
}
