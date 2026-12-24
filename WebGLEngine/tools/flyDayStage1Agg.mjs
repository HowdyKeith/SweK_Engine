// WebGLEngine/tools/flyDayStage1Agg.mjs -- the ONE reader of stage 1's raw run (brain/FLY_DAY_DEMO_WIP.md sections 6 and 6.1). Committed before the registered run was made; the run is committed unread, then read once with this.
//
//   node tools/flyDayStage1Agg.mjs <run json>
//
// Rows (section 6, as 6.1 made them precise): D1 30/30 (LOOM takes off before the flight's last frame, RECEDE and PASS do not spike); D2 the world's spikes equal the chain's, bit for bit, on the key path, and the eye
// did not move; D3 on a hardware adapter only, the whole frame's median <= 16.7 ms and p95 <= 33 ms (nearest rank) over every frame of the 30 runs; D4 reported, 10/10 LOOM runs. Every row is recomputed here from
// the run's series, not taken from the page's own d1/d4 fields (which are printed beside them as a check). The stage is SUPPORTED if D1, D2 and D3 hold; OPEN if D1 and D2 hold and D3 was not read; NOT SUPPORTED else.
// Integrity first: the 30 registered runs, each once; node's re-run of the Giant Fiber equal to the page's in every run. A run that fails integrity is NOT READ.
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const STAGE1 = Object.freeze({ d3: Object.freeze({ median: 16.7, p95: 33 }), d4: Object.freeze({ frames: 20, ratio: 0.5 }), kinds: Object.freeze(["loom", "recede", "pass"]), seeds: 10 });

/** Nearest-rank quantile. */
export const nearestRank = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))] : NaN; };
export const medianOf = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

export function d1Run(x) { return x.kind === "loom" ? x.takeoffFrame !== null && x.takeoffFrame < x.frames - 1 && x.spikes.length >= 1 : x.spikes.length === 0; }
export function d4Run(x, { frames = STAGE1.d4.frames, ratio = STAGE1.d4.ratio } = {}) {
    if (x.takeoffFrame === null) return { held: false, frame: null };
    const th = x.theta, tl = x.thetaLoom;
    for (let k = x.takeoffFrame + 1; k <= Math.min(th.length - 1, x.takeoffFrame + frames); k++) if (th[k] - th[k - 1] <= ratio * (tl[k] - tl[k - 1])) return { held: true, frame: k };
    return { held: false, frame: null };
}

/** The integrity checks: { ok, why: [] }. */
export function integrity(r) {
    const why = [];
    if (!r || !r.page || !Array.isArray(r.page.runs)) return { ok: false, why: ["no page runs"] };
    if (r.tryout) why.push("the file is a TRYOUT, not the registered experiment");
    const want = STAGE1.kinds.flatMap((k) => Array.from({ length: STAGE1.seeds }, (_, i) => `${k}-${i + 1}`)), got = r.page.runs.map((x) => `${x.kind}-${x.seed}`);
    if (JSON.stringify([...got].sort()) !== JSON.stringify([...want].sort())) why.push(`the runs are not the 30 registered ones (${got.length} runs)`);
    if (!Array.isArray(r.rerun) || r.rerun.length !== r.page.runs.length || !r.rerun.every((x) => x.equal === true)) why.push("node's re-run of the Giant Fiber differs from the page's in " + (Array.isArray(r.rerun) ? r.rerun.filter((x) => !x.equal).map((x) => `${x.kind}-${x.seed}`).join(", ") || "the count" : "every run (none made)"));
    for (const x of r.page.runs) if (!Array.isArray(x.theta) || x.theta.length !== x.frames || !Array.isArray(x.ms) || x.ms.length !== x.frames) { why.push(`run ${x.kind}-${x.seed} is not whole`); break; }
    if (!r.d2) why.push("no D2");
    return { ok: why.length === 0, why };
}

export function rows(r) {
    const I = integrity(r), out = { integrity: I, rows: [], verdict: null, lines: [] };
    if (!I.ok) { out.verdict = "NOT READ"; out.lines.push("NOT READ: " + I.why.join("; ")); return out; }
    const runs = r.page.runs, d1n = runs.filter(d1Run).length, d1page = runs.filter((x) => x.d1).length;
    out.rows.push({ id: "D1", held: d1n === runs.length, detail: `${d1n}/${runs.length} (the page's own field says ${d1page}/${runs.length}); failing: ${runs.filter((x) => !d1Run(x)).map((x) => `${x.kind}-${x.seed}`).join(", ") || "none"}` });
    const w = r.d2.world, c = r.d2.chain, same = JSON.stringify(w.spikes) === JSON.stringify(c.spikes);
    out.rows.push({ id: "D2", held: same && w.eyeFixed === true, detail: `world ${w.spikes.length} spikes (first ${w.spikes.length ? w.spikes[0] : "none"} s), chain ${c.spikes.length} (first ${c.spikes.length ? c.spikes[0] : "none"} s); bit-equal ${same}; N_act series equal ${JSON.stringify(w.nAct) === JSON.stringify(c.nAct)}; the eye stayed put ${w.eyeFixed}` });
    const fm = r.page.frameMs, med = medianOf(fm), p95 = nearestRank(fm, 0.95), soft = r.software !== false;
    out.rows.push({ id: "D3", held: soft ? null : med <= STAGE1.d3.median && p95 <= STAGE1.d3.p95, detail: `${soft ? "NOT READ (software adapter); for information only: " : ""}median ${med.toFixed(2)} ms, p95 ${p95.toFixed(2)} ms over ${fm.length} frames` });
    const loom = runs.filter((x) => x.kind === "loom"), d4 = loom.map((x) => ({ x, d: d4Run(x) })), d4n = d4.filter((y) => y.d.held).length;
    out.rows.push({ id: "D4", held: d4n === loom.length, reported: true, detail: `${d4n}/${loom.length}; the frames after the takeoff: ${d4.map((y) => (y.d.held ? y.d.frame - y.x.takeoffFrame : "-")).join(", ")}` });
    const by = (id) => out.rows.find((x) => x.id === id).held;
    out.verdict = by("D1") && by("D2") ? (by("D3") === null ? "OPEN (D1 and D2 held; D3 is read on the rig)" : by("D3") ? "SUPPORTED" : "NOT SUPPORTED (D3 missed)") : "NOT SUPPORTED";
    for (const x of out.rows) out.lines.push(`${x.id}${x.reported ? " (reported)" : ""}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.detail}`);
    out.lines.push(`adapter ${r.adapter} (${soft ? "SOFTWARE" : "hardware"}), cube ${r.size}, hearing ${r.hear ? "on" : "off"}, ${r.n} cells, ${r.nUnits} units`);
    for (const x of loom) out.lines.push(`  loom seed ${x.seed}: az ${x.spec.az.toFixed(1)}, el ${x.spec.el.toFixed(1)}, ${x.spec.speed.toFixed(1)} cm/s; ${x.frames} frames; first spike frame ${x.firstSpikeFrame}, takeoff ${x.takeoffFrame} (${x.takeoffFrame === null ? "-" : x.thetaLoom[x.takeoffFrame].toFixed(1) + " deg"}), ${x.spikes.length} spikes`);
    for (const x of runs.filter((y) => y.kind !== "loom")) out.lines.push(`  ${x.kind} seed ${x.seed}: ${x.spikes.length} spikes, N_act peak ${Math.max(...x.nAct)}`);
    const part = (k) => medianOf(runs.flatMap((x) => x.ms.map((m) => m[k])));
    out.lines.push(`  the frame's parts, medians in ms: values ${part("values").toFixed(2)}, bridge ${part("bridge").toFixed(3)}, step ${part("step").toFixed(3)}, gf ${part("gf").toFixed(3)}, draw ${part("draw").toFixed(2)}`);
    out.lines.push(`VERDICT: ${out.verdict}`);
    return out;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    if (!process.argv[2]) { console.error("usage: node tools/flyDayStage1Agg.mjs <run json>"); process.exit(2); }
    for (const l of rows(JSON.parse(fs.readFileSync(process.argv[2], "utf8"))).lines) console.log(l);
}
