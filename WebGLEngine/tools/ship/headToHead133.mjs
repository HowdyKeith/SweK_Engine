// WebGLEngine/tools/ship/headToHead133.mjs -- Round H133 of brain/HEAD_TO_HEAD.md (registered 2026-12-16)
// ---------------------------------------------------------------------------------------------------------------
// THE LAB'S CLOTH ON THE RESIDENT STEP, TIMED: the lab's own makeCloth (physics/learned/nedoLabScene.mjs) in three
// arms per cell -- R the resident step (the lab now), P the per-iteration network with self-contact on (the lab
// before), Q the per-iteration network with self-contact off -- on HANG and TWIST at 5 iterations and at the
// proposer's count. Opens no device: the command (headToHead133Cmd.mjs) hands one in.
// ---------------------------------------------------------------------------------------------------------------
import fs from "node:fs";
import path from "node:path";
import * as LS from "../../physics/learned/nedoLabScene.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuWide } from "../../physics/learned/nedoWgslWide.mjs";
import { adapterIsHardware, SOFTWARE } from "./headToHead103.mjs";

export { adapterIsHardware, SOFTWARE };
export const CELLS = Object.freeze([["HANG", 5], ["HANG", 10], ["TWIST", 5], ["TWIST", 20]]);
export const WARMUP = 5, TIMED = 60, AGREE_STEPS = 3, AGREE_TOL = 1e-6, FASTER = 0.8;
export const ARMS = Object.freeze({ R: "resident", P: "webgpu", Q: "webgpu" });

export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
export const maxDiff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };

/** The lab's makeCloth for arm R, P or Q. */
export function clothFor(arm, scene, iterations, { weights, network, resident }) {
    if (!(arm in ARMS)) throw new Error("headToHead133: no arm " + arm);
    return LS.makeCloth({ scene, iterations, weights, network, resident: arm === "R" ? resident : null, selfContact: arm !== "Q" });
}

/** Steps a cloth `warm` then `timed` times; returns per-step ms of the timed steps and whether every timed step was on `want`. */
export async function timeArm(c, want, warm = WARMUP, timed = TIMED, now = () => performance.now()) {
    const once = async () => { const r = c.step(); if (r && r.then) await r; };
    for (let i = 0; i < warm; i++) await once();
    const ms = []; let onPath = true;
    for (let i = 0; i < timed; i++) { const t = now(); await once(); ms.push(now() - t); onPath = onPath && c.path === want; }
    return { ms, onPath, finite: !!c.finite, pins: !!c.pinsOk };
}

/** The whole reading on a device. G: the WebGPU globals. */
export async function readOn(dev, G, eng, { warm = WARMUP, timed = TIMED } = {}) {
    const dir = path.join(eng, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), weights = loadWeights(manifest, bytes);
    const o = { manifest, bytes, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const wide = makeNedoGpuWide(dev, o), resident = makeNedoResident(dev, o), network = (i, p, g) => wide.forward(i, p, g), env = { weights, network, resident };
    const cells = [];
    for (const [scene, k] of CELLS) {
        const cell = { scene, iterations: k, arms: {} };
        for (const arm of Object.keys(ARMS)) {
            const t = await timeArm(clothFor(arm, scene, k, env), ARMS[arm], warm, timed);
            cell.arms[arm] = { median: median(t.ms), min: Math.min(...t.ms), max: Math.max(...t.ms), onPath: t.onPath, finite: t.finite, pins: t.pins };
        }
        const r = clothFor("R", scene, k, env), q = clothFor("Q", scene, k, env);
        for (let i = 0; i < AGREE_STEPS; i++) { await r.step(); const s = q.step(); if (s && s.then) await s; }
        cell.agree = maxDiff(r.x, q.x);
        cells.push(cell);
    }
    return { cells, warm, timed };
}

export function checks(reading, adapter) {
    const all = (f) => reading.cells.every(f), arms = (f) => all((c) => Object.values(c.arms).every(f));
    const c1 = adapterIsHardware(adapter), c2 = arms((a) => a.onPath), c3 = arms((a) => a.finite && a.pins), c4 = all((c) => c.agree <= AGREE_TOL);
    return { c1, c2, c3, c4, weighed: c1 && c2 && c3 && c4 };
}

export const verdictOf = (reading) => reading.cells.every((c) => c.arms.R.median <= FASTER * c.arms.P.median) ? "FASTER" : "NOT FASTER";

export function report(r) {
    if (!r.cells) return [`ADAPTER ${r.adapter || "none"}`, r.notRun ? `NOT RUN: ${r.notRun}` : "NOT RUN: not a hardware adapter (H103's rule); --allow-software for a smoke"];
    const c = r.checks, f = (x) => x.toFixed(2);
    return [`ADAPTER ${r.adapter}`,
        ...r.cells.map((x) => `${x.scene} ${x.iterations} it: R ${f(x.arms.R.median)} ms, P ${f(x.arms.P.median)} ms, Q ${f(x.arms.Q.median)} ms per step; R/P ${f(x.arms.R.median / x.arms.P.median)}, R/Q ${f(x.arms.R.median / x.arms.Q.median)}, P-Q ${f(x.arms.P.median - x.arms.Q.median)} ms; R vs Q after ${AGREE_STEPS} steps ${x.agree.toExponential(2)} m`),
        `CHECKS 1 ${c.c1} 2 ${c.c2} 3 ${c.c3} 4 ${c.c4}`,
        `VERDICT ${c.weighed ? r.verdict : "NOT WEIGHED (" + r.verdict + " unweighed)"}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
