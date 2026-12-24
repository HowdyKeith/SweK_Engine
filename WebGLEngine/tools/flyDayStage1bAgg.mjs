// WebGLEngine/tools/flyDayStage1bAgg.mjs -- the ONE reader of stage 1b's raw runs (brain/FLY_DAY_DEMO_WIP.md section 7). Committed before the registered runs were made; each is committed unread, then read once with this.
//
//   node tools/flyDayStage1bAgg.mjs <arm json> [<arm json>]      (one file an arm: --stage 1b --lead sky, --stage 1b --lead runup)
//
// Rows, each arm (section 7): D1b 30/30 on the fresh seeds 11 to 20 (LOOM takes off before its last frame, RECEDE and PASS do not spike, the 50 lead frames included); D2b the world's spike train equals the chain's
// on the key path with this lead, and the eye stays put; D3b on a hardware adapter only (median <= 16.7 ms, p95 <= 33 ms, nearest rank, over every frame of the arm's 32 runs); D4b reported, 10/10 fresh LOOM runs;
// E reported (not blind), PASS seeds 1 and 9 silent. Verdict: SUPPORTED if D1b, D2b, D3b hold; OPEN if D1b and D2b hold and D3b is not read; NOT SUPPORTED else. Every row is recomputed from the series with stage 1's
// reader's own helpers (tools/flyDayStage1Agg.mjs), never taken from the page's d1/d4 fields. Each spike of a RECEDE or PASS run is placed: in the lead, or at flight frame k.
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { STAGE1, d1Run, d4Run, medianOf, nearestRank } from "./flyDayStage1Agg.mjs";

export const STAGE1B = Object.freeze({ leads: Object.freeze(["sky", "runup"]), leadFrames: 50, seeds: Object.freeze([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]), extras: Object.freeze(["pass-1", "pass-9"]) });

export function integrity(r) {
    const why = [];
    if (!r || !r.page || !Array.isArray(r.page.runs)) return { ok: false, why: ["no page runs"] };
    if (r.tryout) why.push("the file is a TRYOUT, not the registered experiment");
    if (r.stage !== "1b" || !STAGE1B.leads.includes(r.lead)) why.push(`the file is stage ${r.stage} lead ${r.lead}, not one arm of stage 1b`);
    const want = [...STAGE1.kinds.flatMap((k) => STAGE1B.seeds.map((s) => `${k}-${s}`)), ...STAGE1B.extras], got = r.page.runs.map((x) => `${x.kind}-${x.seed}`);
    if (JSON.stringify([...got].sort()) !== JSON.stringify([...want].sort())) why.push(`the runs are not the arm's 32 (${got.length} runs)`);
    if (!r.page.runs.every((x) => x.lead === r.lead && x.leadFrames === STAGE1B.leadFrames)) why.push("a run's lead is not the file's, or not 50 frames");
    if (!Array.isArray(r.rerun) || r.rerun.length !== r.page.runs.length || !r.rerun.every((x) => x.equal === true)) why.push("node's re-run of the Giant Fiber differs from the page's, or is missing");
    for (const x of r.page.runs) if (!Array.isArray(x.theta) || x.theta.length !== x.frames || !Array.isArray(x.ms) || x.ms.length !== x.frames) { why.push(`run ${x.kind}-${x.seed} is not whole`); break; }
    if (!r.d2 || r.d2.lead !== r.lead) why.push("no D2 with this arm's lead");
    return { ok: why.length === 0, why };
}

/** Where a run's spikes fall: "lead" or "flight k" (k from the flight's first frame), by the frame floor(t / 10 ms). */
export const placeSpikes = (x) => x.spikes.map((t) => { const f = Math.floor(t / 0.01 + 1e-9); return f < x.leadFrames ? `lead ${f}` : `flight ${f - x.leadFrames}`; });

export function rows(r) {
    const I = integrity(r), out = { lead: r && r.lead, integrity: I, rows: [], verdict: null, lines: [] };
    if (!I.ok) { out.verdict = "NOT READ"; out.lines.push(`[${out.lead}] NOT READ: ` + I.why.join("; ")); return out; }
    const fresh = r.page.runs.filter((x) => STAGE1B.seeds.includes(x.seed)), extras = r.page.runs.filter((x) => !STAGE1B.seeds.includes(x.seed));
    const d1n = fresh.filter(d1Run).length;
    out.rows.push({ id: "D1b", held: d1n === fresh.length && fresh.length === 30, detail: `${d1n}/${fresh.length}; failing: ${fresh.filter((x) => !d1Run(x)).map((x) => `${x.kind}-${x.seed}`).join(", ") || "none"}` });
    const w = r.d2.world, c = r.d2.chain, same = JSON.stringify(w.spikes) === JSON.stringify(c.spikes);
    out.rows.push({ id: "D2b", held: same && w.eyeFixed === true, detail: `world ${w.spikes.length} spikes (first ${w.spikes.length ? w.spikes[0] : "none"} s), chain ${c.spikes.length} (first ${c.spikes.length ? c.spikes[0] : "none"} s); bit-equal ${same}; N_act equal ${JSON.stringify(w.nAct) === JSON.stringify(c.nAct)}; the eye stayed put ${w.eyeFixed}; ${r.d2.frames} frames (lead ${r.d2.leadFrames})` });
    const fm = r.page.frameMs, med = medianOf(fm), p95 = nearestRank(fm, 0.95), soft = r.software !== false;
    out.rows.push({ id: "D3b", held: soft ? null : med <= STAGE1.d3.median && p95 <= STAGE1.d3.p95, detail: `${soft ? "NOT READ (software adapter); for information only: " : ""}median ${med.toFixed(2)} ms, p95 ${p95.toFixed(2)} ms over ${fm.length} frames` });
    const loom = fresh.filter((x) => x.kind === "loom"), d4 = loom.map((x) => ({ x, d: d4Run(x) })), d4n = d4.filter((y) => y.d.held).length;
    out.rows.push({ id: "D4b", held: d4n === loom.length && loom.length === 10, reported: true, detail: `${d4n}/${loom.length}; the frames after the takeoff: ${d4.map((y) => (y.d.held ? y.d.frame - y.x.takeoffFrame : "-")).join(", ")}` });
    const eSilent = extras.filter((x) => x.spikes.length === 0).length;
    out.rows.push({ id: "E", held: eSilent === extras.length && extras.length === 2, reported: true, detail: `${eSilent}/${extras.length} silent (not blind: both fired in stage 1); ${extras.map((x) => `${x.kind}-${x.seed}: ${x.spikes.length} spikes${x.spikes.length ? " at " + placeSpikes(x).slice(0, 2).join(", ") : ""}`).join("; ")}` });
    const by = (id) => out.rows.find((x) => x.id === id).held;
    out.verdict = by("D1b") && by("D2b") ? (by("D3b") === null ? "OPEN (D1b and D2b held; D3b is read on the rig)" : by("D3b") ? "SUPPORTED" : "NOT SUPPORTED (D3b missed)") : "NOT SUPPORTED";
    out.lines.push(`==== arm ${r.lead.toUpperCase()} -- adapter ${r.adapter} (${soft ? "SOFTWARE" : "hardware"}), cube ${r.size}, hearing ${r.hear ? "on" : "off"}, ${r.n} cells, ${r.nUnits} units`);
    for (const x of out.rows) out.lines.push(`[${r.lead}] ${x.id}${x.reported ? " (reported)" : ""}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.detail}`);
    for (const x of loom) out.lines.push(`  loom seed ${x.seed}: az ${x.spec.az.toFixed(1)}, el ${x.spec.el.toFixed(1)}, ${x.spec.speed.toFixed(1)} cm/s; ${x.frames} frames (lead ${x.leadFrames}); first spike frame ${x.firstSpikeFrame === null ? "none" : x.firstSpikeFrame - x.leadFrames + " of the flight"}, takeoff at ${x.takeoffFrame === null ? "-" : x.thetaLoom[x.takeoffFrame].toFixed(1) + " deg"}, ${x.spikes.length} spikes, N_act peak ${Math.max(...x.nAct)}`);
    for (const x of [...fresh.filter((y) => y.kind !== "loom"), ...extras]) out.lines.push(`  ${x.kind} seed ${x.seed}${STAGE1B.seeds.includes(x.seed) ? "" : " (extra)"}: az ${x.spec.az.toFixed(1)}; ${x.spikes.length} spikes${x.spikes.length ? " (" + placeSpikes(x).slice(0, 3).join(", ") + ")" : ""}, N_act peak ${Math.max(...x.nAct)}, frames with N_act > 0: ${x.nAct.map((v, i) => (v > 0 ? i - x.leadFrames : null)).filter((v) => v !== null).slice(0, 6).join(", ") || "none"} (flight frames; negative = lead)`);
    out.lines.push(`[${r.lead}] VERDICT: ${out.verdict}`);
    return out;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    if (process.argv.length < 3) { console.error("usage: node tools/flyDayStage1bAgg.mjs <arm json> [<arm json>]"); process.exit(2); }
    for (const f of process.argv.slice(2)) { for (const l of rows(JSON.parse(fs.readFileSync(f, "utf8"))).lines) console.log(l); console.log(""); }
}
