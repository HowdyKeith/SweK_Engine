// WebGLEngine/brain/flyDayPage.mjs -- UNNUMBERED. The page's half of A Day in the Life, stage 1 (brain/FLY_DAY_DEMO_WIP.md section 6 and 6.1): what fly-day.html runs and what the gate's page part runs, the same code.
// threatActOnCard({ device, units, size, hear, canvases, takeoff, runs, warmup, onRun }) builds the card's fly-eye frame (brain/flyEyeFrame.mjs, the generic 757-cell eye), the MOSAIC bridge map and, per run, the fast
// connectome model (flyModelFast, bit-equal to the reference by section 48), and plays each run through brain/flyDay.runThreat with the three pictures drawn every frame. The whole frame of D3 (6.1) is timed on
// performance.now: the world step, the card's frame, the bridge, the model's step, the online Giant Fiber and the drawing. It returns every run's reading and series, so the node side can re-run the Giant Fiber on
// the page's own N_act series. No node import.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as F from "./flyEyeView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as C from "./flyChain.mjs";
import * as D from "./flyDay.mjs";
import * as S from "./flyDayShow.mjs";
import { createFastModel } from "./flyModelFast.mjs";
import { createFlyEyeFrame } from "./flyEyeFrame.mjs";

/** The registered runs: every kind, seeds 1 to 10 (30 runs). */
export const registeredRuns = () => D.DAY_THREAT.kinds.flatMap((kind) => D.DAY_THREAT.seeds.map((seed) => ({ kind, seed })));
/** Stage 1b's runs of one arm (section 7): every kind at the fresh seeds 11 to 20, then the two not-blind extras (PASS 1 and 9). */
export const registeredRuns1b = () => [...D.DAY_THREAT.kinds.flatMap((kind) => D.DAY_THREAT.seeds1b.map((seed) => ({ kind, seed }))), ...D.DAY_THREAT.extras1b.map((x) => ({ ...x, extra: true }))];

export async function threatActOnCard({ device, units, size = C.CHAIN_REGISTERED.size, hear = true, canvases = null, takeoff = true, runs = registeredRuns(), warmup = C.CHAIN_REGISTERED.warmup, onRun = null, now = () => performance.now(), keepValues = false, pace = null, lead = "none", onState = null }) {
    const eye = F.makeEye(), P0 = V.makePose(), map = B.makeFrameMap(eye, "mosaic");
    const first = D.threatPath(D.threatSpec("loom", null)).centres[0];
    const frame = await createFlyEyeFrame({ device, scene: D.worldScene(first), axes: Float64Array.from(eye.dirs), P: P0, size, hear, ring: C.CHAIN_REGISTERED.ring });
    const g = canvases ? { w: canvases.world.getContext("2d"), e: canvases.eye.getContext("2d"), gf: canvases.gf.getContext("2d") } : null;
    try {
        // the warm-up: as the chain's, frames of the first flight through the card before any clock is read
        const warmPath = D.threatPath(D.threatSpec("loom", null));
        for (let i = 0; i < warmup; i++) await frame.frame({ eye: P0.eye, P: P0, scene: D.worldScene(warmPath.centres[i % warmPath.centres.length]) });
        const out = [], frameMs = [];
        for (const { kind, seed } of runs) {
            const spec = D.threatSpec(kind, seed), path = D.threatPath(spec, P0, lead), trail = [], vals = [];
            const live = { V: [], nAct: [], spikes: [], frames: path.rows.length };
            const run = await D.runThreat({
                spec, takeoff, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, now,
                values: async (view) => C.cellValues(await frame.frame(view), frame.n),
                onFrame: async (rec, st) => {
                    trail.push(rec.eye); live.V.push(rec.V); live.nAct.push(rec.nAct); if (keepValues) vals.push(Array.from(st.values));
                    if (rec.spikes > live.spikes.length) live.spikes.push(rec.k * D.DAY_THREAT.step);
                    const t0 = now();
                    if (g) {
                        S.draw3d(g.w, { origin: path.P0.eye, centres: path.centres.map((c, i) => (path.rows[i].lead === "sky" ? null : c)), k: rec.k, trail, takeoffFrame: st.takeoffFrame, kind, r: D.DAY_THREAT.r });
                        S.drawEye(g.e, eye, st.values, st.img); S.drawGf(g.gf, live);
                    }
                    rec.ms.draw = now() - t0; rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);
                    if (onState) await onState(rec, st);   // stage 4b's day (section 12): each frame's state (the LPLC2 units' 0/1); absent, nothing changes
                    if (pace) await pace(rec);   // a page's slow motion, after the clock is read
                },
            });
            const res = { kind, seed, lead, leadFrames: run.leadFrames, spec: { ...spec }, frames: run.frames, spikes: run.spikes, nAct: run.nAct, takeoffFrame: run.takeoffFrame, firstSpikeFrame: run.firstSpikeFrame,
                d1: D.d1Of(run), d4: kind === "loom" && takeoff ? D.d4Of(run) : null, theta: run.records.map((x) => x.theta), thetaLoom: run.thetaLoom,
                ms: run.records.map((x) => x.ms), ...(keepValues ? { values: vals } : {}) };
            out.push(res);
            if (onRun) await onRun(res);
        }
        return { n: frame.n, size, hearing: frame.hearing, runs: out, frameMs };
    } finally { try { frame.destroy(); } catch (e) { /* the device is going away */ } }
}
