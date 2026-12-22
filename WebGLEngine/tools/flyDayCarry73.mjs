// WebGLEngine/tools/flyDayCarry73.mjs -- the check of brain/FLY_DAY_DEMO_WIP.md section 7.3 (registered before this file ran): where stage 1's PASS 1 and 9 flicker came from.
//   node tools/flyDayCarry73.mjs --out <json>      runs K1 (key path, node) and K2 to K5 (the card, each sequence in a FRESH page), writes the raw file, prints no row
//   node tools/flyDayCarry73.mjs --read <json>     the one reading of it
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin } from "./ship/webgpuHarness.mjs";
import { loadUnits } from "./ship/flyEyeLattice.mjs";
import { scaleFlight } from "./flyGfScaleRun.mjs";
import * as F from "../brain/flyEyeView.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SEQS = Object.freeze({ K2: [["pass", 1]], K3: [["recede", 10], ["pass", 1]], K4: [["pass", 8], ["pass", 9]], K5: [["pass", 9]] });
const SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js"); const P = await import("/brain/flyDayPage.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    try { const r = await P.threatActOnCard({ device: dev, units: a.units, size: 256, hear: false, runs: a.runs }); return r.runs.map((x) => ({ kind: x.kind, seed: x.seed, spikes: x.spikes, nAct: x.nAct })); }
    finally { dev.destroy(); }
}`;

export function read(r) {
    const L = [], on = (n) => n.map((v, i) => (v > 0 ? i : null)).filter((v) => v !== null);
    for (const f of r.K1) L.push(`K1 key path pass ${f.seed}: N_act57 > 0 on flight frames ${on(f.n57).slice(0, 8).join(", ") || "none"} -> flicker by frame 10: ${on(f.n57).some((i) => i <= 10) ? "YES" : "no"}`);
    for (const k of ["K2", "K3", "K4", "K5"]) { const last = r[k][r[k].length - 1]; L.push(`${k} card ${r[k].map((x) => `${x.kind} ${x.seed}`).join(" then ")}: ${last.kind} ${last.seed} spikes ${last.spikes.length}${last.spikes.length ? ` (first at frame ${Math.floor(last.spikes[0] / 0.01 + 1e-9)})` : ""}; N_act > 0 on frames ${on(last.nAct).slice(0, 6).join(", ") || "none"}`); }
    const f = (k) => { const last = r[k][r[k].length - 1]; return last.spikes.length > 0; };
    L.push(`READING: K3 ${f("K3") ? "spikes" : "silent"}, K4 ${f("K4") ? "spikes" : "silent"}, K2 ${f("K2") ? "spikes" : "silent"}, K5 ${f("K5") ? "spikes" : "silent"} -> ` + (f("K3") && f("K4") && !f("K2") && !f("K5") ? "a carry-over from the previous run on the card"
        : f("K3") && f("K4") && f("K2") && f("K5") ? "a start-of-flight effect on the card (K1 says whether the key path's model shares it)" : !f("K3") && !f("K4") ? "stage 1's flicker did not reproduce: the card is not deterministic here" : "mixed: none of the registered readings"));
    return L;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--read") { for (const l of read(JSON.parse(fs.readFileSync(a[1], "utf8")))) console.log(l); }
    else if (a[0] === "--out") {
        const units = loadUnits("R"), eye = F.makeEye(), out = { section: "7.3", K1: [] };
        for (const seed of [1, 9]) { const f = scaleFlight({ kind: "pass", seed }, { eye, units, kit: { paper: () => null } }); out.K1.push({ seed, n57: f.n57 }); }
        for (const [k, seq] of Object.entries(SEQS)) {
            const rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { units: units.map((u) => ({ x: u.x, y: u.y })), runs: seq.map(([kind, seed]) => ({ kind, seed })) }, timeoutMs: 900000 });
            if (!rr.ok) { console.error(`[carry73] ${k} failed: ${rr.reason}`); process.exit(3); }
            out[k] = rr.result; out.software = rr.software;
        }
        fs.writeFileSync(a[1], JSON.stringify(out) + "\n");
        console.log(`[carry73] wrote ${a[1]}; no row is printed here (--read reads it)`);
    } else { console.error("usage: --out <json> | --read <json>"); process.exit(2); }
}
