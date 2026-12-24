// WebGLEngine/brain/flyDayCpuPage.mjs -- UNNUMBERED. The page's half of A Day in the Life, stage 6 (brain/FLY_DAY_DEMO_WIP.md section 14, committed before this file existed): the threat act on THE CPU
// EYE, with no WebGPU device. What fly-day.html runs when its eye switch says CPU (or the page has no device), and what tools/ship/flyDay.mjs --stage 6 runs: the same code. No node import.
//   * THE ACT (cpuActOnPage): stage 5's act (brain/flyDayStealthPage.stealthActOnCard: 13.2's arms, stage 1b's sky lead, the takeoff on, the MOSAIC bridge, flyModelFast on the given units, the online
//     Giant Fiber, the three views drawn as stage 1's) with its values from brain/flyDayCpuEye.makeCpuEye instead of the card. There is no device and no warm-up; the CPU eye is built before the first
//     flight's clock is read, and its build time is returned (setupMs). cpuOf (flyDayCpuEye.makeCpuEye unless a gate scripts it) builds it; the key is never the CPU eye's.
//   * THE WHOLE FRAME (D3-CPU, 14.2): runThreat's world step, eye, bridge, model step and Giant Fiber (rec.ms.frame) plus the drawing (rec.ms.draw), on `now`. After the clock is read, each frame yields
//     once to the page's event loop (a message, not a timer) so a page can paint, or runs `pace` (a page's slow motion) instead.
//   * THE STORED FRAMES (14.2): on every flight, every 10th frame from the end of the lead and the takeoff frame (flyDayStealth.storedAt): the frame, the eye and the CPU eye's 757 values (float64).
//   * THE PAGE'S OWN KEY (EXACT-PAGE): after every flight is run and timed, the answer key (flyDayCpuEye.keyValuesFor, 512 x 256 at ss 2) at each stored frame's view, in this page, compared bit for bit
//     with the CPU eye's values there. The stored values are then base64 (flyDayCpuEye.f64ToB64), with the comparison beside them.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as F from "./flyEyeView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as D from "./flyDay.mjs";
import * as S from "./flyDayShow.mjs";
import * as St from "./flyDayStealth.mjs";
import * as Cpu from "./flyDayCpuEye.mjs";
import { createFastModel } from "./flyModelFast.mjs";

/** The registered flights (14.2), in stage 5's order. */
export const registeredFlights6 = () => Cpu.flights6Of(false);

/** One turn of the page's event loop, by a message (a timer would be clamped to 4 ms): the act's yield after a frame's clock is read. */
export const yieldTurn = () => new Promise((resolve) => { const ch = new MessageChannel(); ch.port1.onmessage = () => { ch.port1.close(); resolve(); }; ch.port2.postMessage(0); });

const LABEL = Object.freeze({ plain: "PLAIN (stage 1), CPU eye", static: "STATIC STRIPES, CPU eye", moving: "MOVING STRIPES, CPU eye" });

export async function cpuActOnPage({ units, canvases = null, flights = registeredFlights6(), onRun = null, now = () => performance.now(), pace = null, keepFrames = true, keyCheck = true, keepValues = false, yieldEach = true, keyOf = null, cpuOf = Cpu.makeCpuEye,
    takeoff = Cpu.CPU_EYE.takeoff, onState = null }) {
    // takeoff and onState: stage 8's day (section 16): the Giant Fiber's output switch, and each frame's state after its clock is read (the units' 0/1); absent, the act is stage 6's
    if (!Array.isArray(units) || !units.length) throw new Error("cpuActOnPage: units -- the LPLC2 units' { x, y }, at least one");
    if (!Array.isArray(flights) || !flights.length) throw new Error("cpuActOnPage: flights -- [{ arm, kind, seed }], at least one");
    for (const f of flights) if (!Cpu.CPU_EYE.arms.includes(f.arm)) throw new Error(`cpuActOnPage: arm ${f.arm} -- plain, static or moving`);
    if (keyCheck && !keepFrames) throw new Error("cpuActOnPage: keyCheck needs keepFrames (the key is compared at the stored frames)");
    if (typeof takeoff !== "boolean") throw new Error("cpuActOnPage: takeoff -- true or false (the Giant Fiber's output cut is false)");
    if (onState !== null && typeof onState !== "function") throw new Error("cpuActOnPage: onState -- a function (rec, state), or absent");
    const eye = F.makeEye(), map = B.makeFrameMap(eye, "mosaic"), lead = Cpu.CPU_EYE.lead;
    const t0 = now(), cpu = cpuOf(eye), setupMs = now() - t0;
    const g = canvases ? { w: canvases.world.getContext("2d"), e: canvases.eye.getContext("2d"), gf: canvases.gf.getContext("2d") } : null;
    const out = [], frameMs = [], keep = [];
    for (const { arm, kind, seed } of flights) {
        const spec = D.threatSpec(kind, seed), path = D.threatPath(spec, V.makePose(), lead), trail = [], stored = [], vals = [];
        const live = { V: [], nAct: [], spikes: [], frames: path.rows.length }, sceneOf = St.sceneOfArm(arm);
        const run = await D.runThreat({
            spec, takeoff, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, now, ...(sceneOf ? { sceneOf } : {}),
            values: (view) => cpu.view(view.scene, view.P).values,
            onFrame: async (rec, st) => {
                trail.push(rec.eye); live.V.push(rec.V); live.nAct.push(rec.nAct); if (keepValues) vals.push(Array.from(st.values));
                if (rec.spikes > live.spikes.length) live.spikes.push(rec.k * D.DAY_THREAT.step);
                if (keepFrames && St.storedAt(rec.k, path.leadFrames, st.takeoffFrame)) stored.push({ k: rec.k, eye: rec.eye.slice(), values: Float64Array.from(st.values), scene: st.scene, P: st.P });
                const t1 = now();
                if (g) {
                    S.draw3d(g.w, { origin: path.P0.eye, centres: path.centres.map((c, i) => (path.rows[i].lead === "sky" ? null : c)), k: rec.k, trail, takeoffFrame: st.takeoffFrame, kind, r: D.DAY_THREAT.r });
                    g.w.fillStyle = arm === "plain" ? "#dbe6f5" : "#ffd166"; g.w.font = "12px ui-monospace,monospace"; g.w.fillText(LABEL[arm], 8, 32);
                    S.drawEye(g.e, eye, st.values, st.img); S.drawGf(g.gf, live);
                }
                rec.ms.draw = now() - t1; rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);
                if (onState) await onState(rec, st);   // stage 8's day: after the clock is read
                if (pace) await pace(rec);          // a page's slow motion, after the clock is read
                else if (yieldEach) await yieldTurn();   // one turn of the event loop, after the clock is read
            },
        });
        const res = { arm, kind, seed, lead, leadFrames: run.leadFrames, spec: { ...spec }, frames: run.frames, spikes: run.spikes, nAct: run.nAct, takeoffFrame: run.takeoffFrame, firstSpikeFrame: run.firstSpikeFrame,
            d1: D.d1Of(run), theta: run.records.map((x) => x.theta), eyes: run.records.map((x) => x.eye), ms: run.records.map((x) => x.ms), ...(keepFrames ? { stored } : {}), ...(keepValues ? { values: vals } : {}) };
        out.push(res); keep.push(stored);
        if (onRun) await onRun(res);
    }
    // the page's own key, after every clock: each stored frame's view, the key's values bit for bit against the CPU eye's; then the values as base64
    const t2 = now(), key = keyOf || ((scene, P) => Cpu.keyValuesFor(scene, P, eye));
    for (const stored of keep) for (const s of stored) {
        if (keyCheck) s.key = Cpu.compareBits(s.values, key(s.scene, s.P));
        s.values = Cpu.f64ToB64(s.values); delete s.scene; delete s.P;
    }
    return { n: cpu.n, maxOff: cpu.maxOff, margin: cpu.margin, setupMs, flights: out, frameMs, keySeconds: keyCheck ? (now() - t2) / 1000 : null };
}
