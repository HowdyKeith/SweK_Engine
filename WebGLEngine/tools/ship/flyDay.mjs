// WebGLEngine/tools/ship/flyDay.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDay-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page). Registered first:
// brain/FLY_DAY_DEMO_WIP.md sections 6 and 6.1 (committed before this file existed).
//
//   node tools/ship/flyDay.mjs --out <json path> [--stage 1|1b] [--lead sky|runup] [--size 256] [--hardware] [--tryout]
// --stage 1b (section 7) runs ONE arm a file (--lead sky or runup): the 30 fresh runs (seeds 11 to 20) and the two not-blind extras (PASS 1 and 9), and D2 with that lead.
//
// A DAY IN THE LIFE, STAGE 1, MEASURED. Writes the raw run and PRINTS NO ROW: the rows are read once, afterwards, by tools/flyDayStage1Agg.mjs (committed before the run).
//   * THE PAGE (tools/ship/webgpuHarness.runInEngineOrigin): brain/flyDayPage.threatActOnCard over the 30 registered runs (LOOM, RECEDE, PASS x seeds 1 to 10) with the takeoff on and the three pictures drawn on
//     480 x 270 canvases (the gf trace 480 x 120): every run's N_act series, spikes, takeoff frame, angles and the whole frame's clock. D1, D3, D4 are read from it.
//   * THIS SIDE: (a) the Giant Fiber re-run in node on each page run's own N_act series (flyChain.readNAct's scale and gfSimulate), which must give the page's spikes (the page is not trusted to grade itself);
//     (b) D2, on the answer key's path: section 47's LOOM, the takeoff off, once through the world (brain/flyDay.runThreat, values from the world's own scene and pose, the fast model) and once through
//     brain/flyChain.readingsOfValues on tools/ship/flyEyeLattice.keyValues (the reference model), MOSAIC both.
// --tryout: section 47's LOOM only (seed null, not one of the 30), and no D2: a check that the command works, not the registered experiment, and the file says so.
// --hardware passes the harness's hardware arguments and turns hearing on; without it the launch is software and hearing is off (as tools/ship/flyChain.mjs, 41.1).
// Exit status: 0 the file was written, 1 it could not be written, 2 a bad option, 3 no WebGPU page here or the page failed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { describeAdapter } from "./flyCaptureCost.mjs";
import { keyValues as latticeKeyValues, loadUnits } from "./flyEyeLattice.mjs";
import * as C from "../../brain/flyChain.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import * as D from "../../brain/flyDay.mjs";
import { createFastModel } from "../../brain/flyModelFast.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyDay]";
export const DAY_PAGE_TIMEOUT_MS = 3600000;
export const DAY_SPEC = Object.freeze({ values: { "--size": "number", "--out": "path", "--stage": "string", "--lead": "string" }, flags: ["--hardware", "--tryout"] });
export const KEY_PANO = 512;

/** The options as a run, or the refusal. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, bad = (message) => ({ ok: false, message });
    if (!v["--out"]) return bad("--out <json path> -- the raw run is written to a file and no row is printed");
    let size = C.CHAIN_REGISTERED.size;
    if (v["--size"] !== undefined) { size = Number(v["--size"]); if (!Number.isInteger(size) || size < 8 || size > 1024) return bad(`--size ${v["--size"]} -- a whole number from 8 to 1024`); }
    const stage = v["--stage"] === undefined ? "1" : String(v["--stage"]);
    if (stage !== "1" && stage !== "1b") return bad(`--stage ${stage} -- 1 (section 6) or 1b (section 7)`);
    const lead = v["--lead"] === undefined ? null : String(v["--lead"]);
    if (stage === "1" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 1 has no lead-in");
    if (stage === "1b" && lead !== "sky" && lead !== "runup") return bad(`--lead ${lead === null ? "(none)" : lead} -- stage 1b runs one arm a file: sky or runup`);
    return { ok: true, opts: { size, out: v["--out"], hardware: flags.has("--hardware"), tryout: flags.has("--tryout"), stage, lead: lead || "none" } };
}

/** The runs a pass plays. Pure. */
export const runsOf = (tryout, stage = "1") => (tryout ? [{ kind: "loom", seed: null }] : stage === "1b"
    ? [...D.DAY_THREAT.kinds.flatMap((kind) => D.DAY_THREAT.seeds1b.map((seed) => ({ kind, seed }))), ...D.DAY_THREAT.extras1b.map((x) => ({ kind: x.kind, seed: x.seed, extra: true }))]
    : D.DAY_THREAT.kinds.flatMap((kind) => D.DAY_THREAT.seeds.map((seed) => ({ kind, seed }))));

export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const P = await import("/brain/flyDayPage.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    try {
        let done = 0;
        const r = await P.threatActOnCard({ device: dev, units: a.units, size: a.size, hear: a.hear, lead: a.lead, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, runs: a.runs, onRun: () => { console.log("[swek-step] run " + (++done)); } });
        return { r, errs };
    } finally { try { dev.destroy(); } catch (e) {} }
}`;

/** The node re-run of a page run's Giant Fiber: readNAct's scale and gfSimulate on the page's own N_act series. Pure. */
export function rerunGf(run, nUnits, { w = B.FRAME.w, h = B.FRAME.h } = {}) {
    const scale = (w * h) / nUnits, g = M.gfSimulate(run.nAct.map((v) => v * scale));
    return { spikes: g.spikes, equal: JSON.stringify(g.spikes) === JSON.stringify(run.spikes) };
}

/** D2 on the answer key's path. kit.keyEye(view) and kit.keyValues(eye, rows) may be scripted. Returns { world: { spikes, nAct }, chain: { spikes, nAct, read }, frames }. */
export async function d2OnKey({ eye, units, lead = "none", kit = {} }) {
    const K = { keyEye: (view) => V.keyEyeView(view.scene, view.P, eye, { width: KEY_PANO, height: KEY_PANO / 2, ss: 2 }).values, keyValues: latticeKeyValues, ...kit };
    const map = B.makeFrameMap(eye, "mosaic"), spec = D.threatSpec("loom", null);
    const world = await D.runThreat({ spec, takeoff: false, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, values: (view) => K.keyEye(view) });
    const rows = D.threatPath(spec, V.makePose(), lead).rows, chain = C.readingsOfValues({ values: K.keyValues(eye, rows), map, units, theta: rows.map((r) => r.theta) });
    return { lead, leadFrames: world.leadFrames, frames: rows.length, world: { spikes: world.spikes, nAct: world.nAct, eyeFixed: world.records.every((x) => JSON.stringify(x.eye) === JSON.stringify(world.records[0].eye)) }, chain: { spikes: chain.spikes, nAct: chain.nAct, read: chain.read } };
}

export async function runDay({ size, hardware = false, tryout = false, stage = "1", lead = "none", kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, units: () => loadUnits("R"), eye: () => F.makeEye(), d2: d2OnKey, ...kit }, units = K.units(), eye = K.eye();
    const runs = runsOf(tryout, stage);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { size, hear: !!hardware, lead, units: units.map((u) => ({ x: u.x, y: u.y })), runs }, script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const page = rr.result.r;
    const rerun = page.runs.map((x) => ({ kind: x.kind, seed: x.seed, equal: rerunGf(x, units.length).equal }));
    const d2 = tryout ? null : await K.d2({ eye, units, lead });
    return { skipped: false, failed: false, tryout, stage, lead, registration: stage === "1b" ? { note: D.REGISTRATION.note, section: 7 } : D.REGISTRATION, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, hear: !!page.hearing, size: page.size, n: page.n, nUnits: units.length,
        page, rerun, d2, pageErrors: rr.pageErrors || [] };
}

export async function main(argv, io) {
    const cli = parseArgs(argv, DAY_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyDay", cli.errors, DAY_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyDay", [o.message], DAY_SPEC)) io.err(l); return 2; }
    const r = await runDay({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the page did not run: ${r.reason}`); return 3; }
    try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
    catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    io.out(`${TAG} wrote ${o.opts.out}: ${r.page.runs.length} runs${r.tryout ? " (TRYOUT: not the registered experiment)" : ""}, stage ${r.stage}${r.stage === "1b" ? ", lead " + r.lead : ""}, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage1Agg.mjs reads stage 1, tools/flyDayStage1bAgg.mjs stage 1b)`);
    return 0;
}

export const REGISTRATION = D.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
