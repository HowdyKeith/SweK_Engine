// WebGLEngine/tools/flyGfScaleAgg.mjs -- the ONE reader of the Giant Fiber scale round's raw series (brain/FLY_DAY_DEMO_WIP.md section 8). Committed before the run; the run is committed unread, then read once with this.
//
//   node tools/flyGfScaleAgg.mjs <run json>
//
// Readouts on the same series: G0 gfSimulate(N_act57 x 30000 / nUnits) (the chain's), G1 gfSimulate(N_act57), G2 gfSimulate(N_act_dense). Integrity: the 33 registered flights, whole, not a try-out, and G0 on section 47's LOOM
// gives the chain's key-path reading (90 spikes, the first at 1.5205 s). Rows on seeds 21 to 30: H1 (G0 a one-unit trigger: (a) every spiking flight's first-spike frame is its first frame with N_act57 >= 1, (b) N_act57 is
// exactly 1 there in >= 80 percent of them), H2 per readout (LOOM spikes 10/10, RECEDE and PASS 0 spikes 20/20), H3 (G1: LOOM spikes 0/10), H4 (G2: each LOOM's first-spike angle within 10 degrees of the paper's square
// at its r/v, in >= 8/10), H5 reported (G0's spiking PASS and RECEDE flights and where: onset, flight frames 0 to 10, or later).
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import * as M from "../brain/flyEmdLplc2Gf.mjs";

export const SCALE = Object.freeze({ seeds: Object.freeze([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]), w: 200, h: 150, h1Share: 0.8, h4Deg: 10, h4Need: 8, onset: 10, ref: Object.freeze({ spikes: 90, first: 1.5205 }) });
export const READOUTS = Object.freeze(["G0", "G1", "G2"]);

/** The three readouts of one flight: { G0, G1, G2 } spike times (seconds). */
export function readouts(f) {
    const s = (SCALE.w * SCALE.h) / f.nUnits;
    return { G0: M.gfSimulate(f.n57.map((v) => v * s)).spikes, G1: M.gfSimulate(f.n57).spikes, G2: M.gfSimulate(f.nDense).spikes };
}
/** The frame of a spike time, as flyEyeToFrame.readRun indexes it. */
export const frameOf = (t, frames) => Math.min(frames - 1, Math.floor(t / 0.01 + 1e-9));

export function integrity(r, ref = SCALE.ref) {
    const why = [];
    if (!r || !Array.isArray(r.flights)) return { ok: false, why: ["no flights"] };
    if (r.tryout) why.push("the file is a TRYOUT, not the registered run");
    if (r.path !== "key" || r.pano !== 512) why.push("not the key path at panorama 512");
    const kinds = ["loom", "recede", "pass"], want = [...kinds.map((k) => `${k}-null`), ...kinds.flatMap((k) => SCALE.seeds.map((s) => `${k}-${s}`))], got = r.flights.map((f) => f && `${f.kind}-${f.seed}`);
    if (JSON.stringify(got) !== JSON.stringify(want)) why.push(`the flights are not the registered 33 in order (${got.length})`);
    for (const f of r.flights) if (!f || f.n57.length !== f.frames || f.nDense.length !== f.frames || f.theta.length !== f.frames || f.frames < 100) { why.push(`flight ${f && f.kind}-${f && f.seed} is not whole`); break; }
    const refFlight = r.flights.find((f) => f && f.kind === "loom" && f.seed === null);
    if (refFlight) { const g = readouts(refFlight).G0; if (!(g.length === ref.spikes && Math.abs(g[0] - ref.first) < 1e-9)) why.push(`G0 on section 47's LOOM gives ${g.length} spikes (first ${g[0]}), not the chain's ${ref.spikes} at ${ref.first} s`); }
    return { ok: why.length === 0, why };
}

export function rows(r, { ref = SCALE.ref } = {}) {
    const I = integrity(r, ref), out = { integrity: I, rows: [], claims: [], lines: [] };
    if (!I.ok) { out.lines.push("NOT READ: " + I.why.join("; ")); return out; }
    const fresh = r.flights.filter((f) => SCALE.seeds.includes(f.seed)).map((f) => ({ f, g: readouts(f) }));
    // H1
    const spk = fresh.filter((x) => x.g.G0.length > 0), at = spk.map((x) => ({ x, ff: frameOf(x.g.G0[0], x.f.frames), fa: x.f.n57.findIndex((v) => v >= 1) }));
    const a = at.every((y) => y.ff === y.fa), ones = at.filter((y) => y.x.f.n57[y.ff] === 1).length, b = spk.length > 0 && ones / spk.length >= SCALE.h1Share;
    out.rows.push({ id: "H1", held: a && b, detail: `${spk.length} flights spike under G0; (a) first spike on the first active frame in ${at.filter((y) => y.ff === y.fa).length}/${spk.length}; (b) N_act57 = 1 there in ${ones}/${spk.length}` });
    // H2 per readout
    for (const g of READOUTS) {
        const loom = fresh.filter((x) => x.f.kind === "loom"), quiet = fresh.filter((x) => x.f.kind !== "loom");
        const lf = loom.filter((x) => x.g[g].length > 0).length, qs = quiet.filter((x) => x.g[g].length === 0).length;
        out.rows.push({ id: `H2 ${g}`, held: lf === 10 && qs === 20, detail: `LOOM spikes ${lf}/10; RECEDE and PASS silent ${qs}/20 (firing: ${quiet.filter((x) => x.g[g].length > 0).map((x) => `${x.f.kind}-${x.f.seed}`).join(", ") || "none"})` });
    }
    const loom = fresh.filter((x) => x.f.kind === "loom");
    const g1 = loom.filter((x) => x.g.G1.length > 0).length;
    out.rows.push({ id: "H3", held: g1 === 0, detail: `G1: LOOM spikes in ${g1}/10; N_act57 peaks ${loom.map((x) => Math.max(...x.f.n57)).join(", ")}` });
    const h4 = loom.map((x) => { const t = x.g.G2.length ? x.f.theta[frameOf(x.g.G2[0], x.f.frames)] : null; return { s: x.f.seed, t, p: x.f.paperTheta, ok: t !== null && x.f.paperTheta !== null && Math.abs(t - x.f.paperTheta) <= SCALE.h4Deg }; });
    out.rows.push({ id: "H4", held: h4.filter((y) => y.ok).length >= SCALE.h4Need, detail: `${h4.filter((y) => y.ok).length}/10 within ${SCALE.h4Deg} degrees: ${h4.map((y) => `${y.s} ${y.t === null ? "none" : y.t.toFixed(1)}/${y.p === null ? "-" : y.p.toFixed(1)}`).join(", ")} (G2 / the paper's square)` });
    const h5 = fresh.filter((x) => x.f.kind !== "loom" && x.g.G0.length > 0).map((x) => { const k = frameOf(x.g.G0[0], x.f.frames); return `${x.f.kind}-${x.f.seed} first at frame ${k} (${k <= SCALE.onset ? "onset" : "later"})`; });
    out.rows.push({ id: "H5", held: null, reported: true, detail: `${h5.length} PASS or RECEDE flights spike under G0: ${h5.join("; ") || "none"}` });
    const by = (id) => out.rows.find((x) => x.id === id).held;
    out.claims.push(`"The chain's Giant Fiber, as built, is a one-unit detector": ${by("H1") ? "SUPPORTED" : "NOT SUPPORTED"}`);
    out.claims.push(`"The paper's dense readout passes the threat rows on the key path": ${by("H2 G2") ? "SUPPORTED" : "NOT SUPPORTED"}`);
    for (const x of out.rows) out.lines.push(`${x.id}${x.reported ? " (reported)" : ""}: ${x.held === null ? "--" : x.held ? "HELD" : "MISSED"} -- ${x.detail}`);
    for (const x of fresh) out.lines.push(`  ${x.f.kind} ${x.f.seed}: az ${x.f.spec.az.toFixed(1)}, ${x.f.spec.speed.toFixed(1)} cm/s, ${x.f.frames} frames; N_act57 peak ${Math.max(...x.f.n57)}, dense peak ${Math.max(...x.f.nDense)}; spikes G0 ${x.g.G0.length}, G1 ${x.g.G1.length}, G2 ${x.g.G2.length}${x.g.G2.length ? ` (G2 first at frame ${frameOf(x.g.G2[0], x.f.frames)}, ${x.f.theta[frameOf(x.g.G2[0], x.f.frames)].toFixed(1)} deg)` : ""}`);
    for (const c of out.claims) out.lines.push(`CLAIM ${c}`);
    return out;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    if (!process.argv[2]) { console.error("usage: node tools/flyGfScaleAgg.mjs <run json>"); process.exit(2); }
    for (const l of rows(JSON.parse(fs.readFileSync(process.argv[2], "utf8"))).lines) console.log(l);
}
