// WebGLEngine/tools/ship/flyDay.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDay-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page). Registered first:
// brain/FLY_DAY_DEMO_WIP.md sections 6 and 6.1 (committed before this file existed).
//
//   node tools/ship/flyDay.mjs --out <json path> [--stage 1|1b|2|3|4a|4b|5|6|8|10|12b|13b|18b] [--lead sky|runup] [--size 256] [--hardware] [--tryout]
// --stage 1b (section 7) runs ONE arm a file (--lead sky or runup): the 30 fresh runs (seeds 11 to 20) and the two not-blind extras (PASS 1 and 9), and D2 with that lead.
// --stage 2 (section 9) runs the orient act's registered card lives (brain/flyDayOrientPage.orientActOnCard: PLASTIC draw 1 with its committed weights, FAR, lives k 0 and 1, the cube at 256): every tick's
//   card-against-key difference (C1), the whole band every 100th tick, and the tick's clock (T, read on a hardware adapter only). Read by tools/flyDayStage2Agg.mjs with the key-path file.
//   With --tryout: one life that is not registered (610000001), cut to 30 ticks.
// --stage 3 (section 10) runs the forage act's registered card days on the page (brain/flyDayForagePage.forageActOnPage: RECOV draw 9 with its committed weights, lives k 0 and 1, the alternating order;
//   the page fetches the three committed files and checks their sha256s): every visit in full, for C1 against the key-path file's card block (tools/flyDayStage3Agg.mjs). Nothing is rendered, so any
//   adapter will do; --size and --lead are refused. With --tryout: one day that is not registered (630000001).
// --stage 4a (section 11) runs the chase act's registered card lives on the page (brain/flyDayChasePage.chaseActOnPage: fly:medial at 30 ms, lives k 0 and 1, on the page's own circuit reader):
//   every tick in full, for C1 against the key-path file's card block (tools/flyDayStage4aAgg.mjs). Nothing is rendered, so any adapter will do; --size and --lead are refused. With --tryout: one
//   life that is not registered (640000001).
// --stage 4b (section 12) runs the day's registered card days on the page (brain/flyDayWholePage.dayOnCard: days 0 and 1, every act as its own page module plays it, the cube and the chain at 256;
//   the page fetches the forage files and checks their sha256s): each act's record in full, the day's clock, the portrait's record and the page's portrait (every segment as float64 base64), for
//   CARD, REPLAY and PORTRAIT (tools/flyDayStage4bAgg.mjs, with the key-path file and the committed card files). --size and --lead are refused: the sizes and the lead-in are the acts' own. With
//   --tryout: one day on lives that are not registered (each stage's try-out lives, the LOOM seed 21), its middle acts at tick 20 of the orient life, which is cut at 40 ticks.
// --stage 5 (section 13) runs the stealth toggle's 90 registered flights on the card (brain/flyDayStealthPage.stealthActOnCard: PLAIN, STATIC and MOVING x LOOM, RECEDE and PASS x seeds 51 to 60,
//   stage 1b's sky lead, the takeoff on, the cube at 256): every flight's N_act series, spikes, first-spike and takeoff frames and eyes, the STATIC and MOVING LOOMs' stored frames (13.2), and node's
//   re-run of the Giant Fiber on each flight's own N_act (row GF). Read by tools/flyDayStage5Agg.mjs with the key-path file. --size and --lead are refused: 13.2 fixes them. With --tryout: the four
//   try-out flights of brain/flyDayStealth.flightsOf(true) (seeds 61 and 62).
// --stage 6 (section 14) runs the threat act's 90 registered flights on THE CPU EYE in the page, with no WebGPU device asked for (brain/flyDayCpuPage.cpuActOnPage: PLAIN, STATIC and MOVING x LOOM,
//   RECEDE and PASS x seeds 71 to 80, stage 1b's sky lead, the takeoff on, the three views drawn on stage 1's canvases): every flight's N_act series, spikes, first-spike and takeoff frames, eyes and frame
//   times, the CPU eye's values at the stored frames (14.2) and the page's own key's comparison at each, and the machine's cores and load average before and after. Read by tools/flyDayStage6Agg.mjs
//   with tools/flyDayCpuRun.mjs's node file. --size, --lead and --hardware are refused: 14.2 fixes the flights, and no device is asked for. With --tryout: the four try-out flights of
//   brain/flyDayCpuEye.flights6Of(true) (seeds 81 to 84).
//
// A DAY IN THE LIFE, STAGE 1, MEASURED. Writes the raw run and PRINTS NO ROW: the rows are read once, afterwards, by tools/flyDayStage1Agg.mjs (committed before the run).
//   * THE PAGE (tools/ship/webgpuHarness.runInEngineOrigin): brain/flyDayPage.threatActOnCard over the 30 registered runs (LOOM, RECEDE, PASS x seeds 1 to 10) with the takeoff on and the three pictures drawn on
//     480 x 270 canvases (the gf trace 480 x 120): every run's N_act series, spikes, takeoff frame, angles and the whole frame's clock. D1, D3, D4 are read from it.
//   * THIS SIDE: (a) the Giant Fiber re-run in node on each page run's own N_act series (flyChain.readNAct's scale and gfSimulate), which must give the page's spikes (the page is not trusted to grade itself);
//     (b) D2, on the answer key's path: section 47's LOOM, the takeoff off, once through the world (brain/flyDay.runThreat, values from the world's own scene and pose, the fast model) and once through
//     brain/flyChain.readingsOfValues on tools/ship/flyEyeLattice.keyValues (the reference model), MOSAIC both.
// --tryout: section 47's LOOM only (seed null, not one of the 30), and no D2: a check that the command works, not the registered experiment, and the file says so.
// --hardware passes the harness's hardware arguments and turns hearing on; without it the launch is software and hearing is off (as tools/ship/flyChain.mjs, 41.1).
// --stage 8 (section 16) runs THE WHOLE DAY ON THE CPU in the page, with no WebGPU device asked for (brain/flyDayCpuDay.dayOnCpu: days 0 to 9; the morning and evening on the answer key's own ring view,
//   forage and the chase as the day runs them, the threat on stage 6's CPU eye with the page's own key at its stored frames, the night's portrait; the three views drawn): each day's clock, its acts'
//   records and every tick's and frame's time, and the machine's cores and load average before and after. Read by tools/flyDayStage8Agg.mjs with tools/flyDayCpuDayRun.mjs's node file. --size, --lead
//   and --hardware are refused: 16.2 fixes the days, and no device is asked for. With --tryout: stage 4b's two try-out days, whole.
// --stage 10 (section 18) runs THE DAY WITH BOTH EYES ON THE CPU in the page, with no WebGPU device asked for (brain/flyDayCpuDay.dayOnCpu with eyes "both" and brain/flyDayEscapePage.bothOf's act:
//   days 0 to 19, the day's LOOM on the right on days 0 to 9 and mirrored to the left on days 10 to 19, both eyes, the read-out's call and its jump; the other acts as stage 8's; the five views drawn).
//   The page fetches the retinotopy and the LC4 direction circuit itself and builds both read-outs. Each day's clock, its acts' records and every tick's and frame's time, and the machine's cores and
//   load average before and after. Read by tools/flyDayStage10Agg.mjs with tools/flyDayEscapeRun.mjs's node file. --size, --lead and --hardware are refused. With --tryout: 18.2's try-outs (LOOM seeds
//   21 and 22 in stage 4b's two try-out days' lives, on the right as days 100 and 101 and on the left as days 110 and 111), whole.
// --stage 12b (section 22) runs stage 10's day WITH THE SONG in its chase act, in the page with no WebGPU device asked for (brain/flyDayCpuDay.dayOnCpu with eyes "both" and the song of
//   brain/flyDaySongShow.songOf: days 0 to 19; the passer sings, the ear's circuit (vendor/male-cns/ear-circuit.json, fetched and hashed by the page) runs spike by spike under Shiu et al.'s rule, its
//   panel drawn, every chase tick timed whole; the song moves nothing). Each day as stage 10's, its chase also carrying the song's record, its LIF seed and the samples' sha256. Read by
//   tools/flyDayStage12bAgg.mjs with tools/flyDaySongRun.mjs's node file. --size, --lead and --hardware are refused. With --tryout: stage 10's try-out days 100 and 101 (the chase's try-out lives 0
//   and 1, LIF seeds 1300000001 and 1300007920), whole.
// --stage 13b (section 26) runs THE COURTSHIP on the page with no WebGPU device asked for (brain/flyDayCourtPage.courtActOnPage: courtships 0 to 9, each three ways, no song, her circuit (a)
//   and (b); the three circuit files fetched and hashed by the page; his circuit, her step and her ear's panel drawn every 10 ticks; every tick timed whole; 0 and 1 with every tick). Read by
//   tools/flyDayStage13bAgg.mjs with 13a's node file (brain/flyDay-stage13a.node.json). --size, --lead and --hardware are refused. With --tryout: 13a's try-out courtships 0 and 1 (the chase's
//   try-out lives 0 and 1, LIF seeds 1700000001 and 1700007920), every tick.
// --stage 18b (section 45) runs THE COURTSHIP WITH HIS OWN SONG on the page with no WebGPU device asked for (brain/flySingPage.singAct: courtships 0 to 3 on her circuit (b), his wiring whole and with
//   dPR1 silenced; 0 and 1 with every tick). Read by tools/flySingPageRun.mjs with its node file. --size, --lead and --hardware are refused. With --tryout: courtship 60, once each way.
// --stage 11b (section 20) runs THE WALK UP THE PLUME on the page with no WebGPU device asked for: the plume's small copy (vendor/plume/, fetched, checked and unpacked by the page, each part timed);
//   walks 0 to 19, each of the five ways (brain/flyDayPlumePage.walkActOnPage: the whole walker's shown, every sample drawn and timed, the other four computed only; 0 and 1 with every sample); and
//   stage 8's days 0 to 9 with their walks in them (brain/flyDayCpuDay.dayOnCpu's `walk`). Read by tools/flyDayStage11bAgg.mjs with tools/flyDayPlumeRun.mjs's node file. --size, --lead and --hardware are
//   refused. With --tryout: the walks of 11a's try-out seeds 870000001 and 870000002, and stage 4b's two try-out days with those walks.
//
// Exit status: 0 the file was written, 1 it could not be written, 2 a bad option, 3 no WebGPU page here (stages 6 and 8: no browser page here) or the page failed.
"use strict";
import fs from "node:fs";
import os from "node:os";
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
import * as W from "../../brain/flyDayCompass.mjs";
import { committedWeights } from "../flyDayOrientRun.mjs";
import * as S3 from "../../brain/flyDayForage.mjs";
import * as S4 from "../../brain/flyDayChase.mjs";
import * as S5 from "../../brain/flyDayWhole.mjs";
import { TRYOUT as TRY4B } from "../flyDayWholeRun.mjs";
import * as ST from "../../brain/flyDayStealth.mjs";
import * as CPU from "../../brain/flyDayCpuEye.mjs";
import * as CD from "../../brain/flyDayCpuDay.mjs";
import * as ES from "../../brain/flyDayEscape.mjs";
import { TRYOUT as TRY10 } from "../flyDayEscapeRun.mjs";
import * as SG from "../../brain/flyDaySong.mjs";
import * as CP from "../../brain/flyDayCourtPage.mjs";
import * as SP from "../../brain/flySingPage.mjs";
import * as WD from "../../brain/flyDayPlume.mjs";
import * as FD from "../../brain/flyDayFollow.mjs";
import { modulesOf } from "../flyDayPlumeRun.mjs";
import { createHash } from "node:crypto";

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
    if (stage !== "15b")   // stage 15b (section 28) is accepted here too
    if (stage !== "11b")   // stage 11b (section 20) is accepted here too
    if (stage !== "18b")   // stage 18b (section 45) is accepted here too
    if (stage !== "13b")   // stage 13b (section 26) is accepted here too
    if (stage !== "12b")   // stage 12b (section 22) is accepted here too
    if (stage !== "10")   // stage 10 (section 18) is accepted here; the list below is the older stages'
    if (stage !== "1" && stage !== "1b" && stage !== "2" && stage !== "3" && stage !== "4a" && stage !== "4b" && stage !== "5" && stage !== "6" && stage !== "8") return bad(`--stage ${stage} -- 1 (section 6), 1b (section 7), 2 (section 9), 3 (section 10), 4a (section 11), 4b (section 12), 5 (section 13), 6 (section 14) or 8 (section 16)`);
    const lead = v["--lead"] === undefined ? null : String(v["--lead"]);
    if (stage === "1" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 1 has no lead-in");
    if (stage === "2" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 2 is the orient act");
    if (stage === "3" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 3 is the forage act");
    if (stage === "3" && v["--size"] !== undefined) return bad("--size is the cube's: stage 3 renders nothing");
    if (stage === "4a" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 4a is the chase act");
    if (stage === "4a" && v["--size"] !== undefined) return bad("--size is the cube's: stage 4a renders nothing");
    if (stage === "4b" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 4b's threat has its own lead-in, sky (12.2)");
    if (stage === "4b" && v["--size"] !== undefined) return bad("--size: stage 4b's sizes are the acts' own, 256 (12.2)");
    if (stage === "4b") size = W.DAY_ORIENT.card.size;
    if (stage === "5" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 5's flights have the sky lead (13.2)");
    if (stage === "5" && v["--size"] !== undefined) return bad("--size: stage 5's cube is 256, stage 1's (13.2)");
    if (stage === "6" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 6's flights have the sky lead (14.2)");
    if (stage === "6" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 6 renders no cube (14.2)");
    if (stage === "6" && flags.has("--hardware")) return bad("--hardware is the card's: stage 6 asks for no device (14.2)");
    if (stage === "8" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 8's threat has the day's lead-in, sky (16.2)");
    if (stage === "8" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 8 renders no cube (16.2)");
    if (stage === "8" && flags.has("--hardware")) return bad("--hardware is the card's: stage 8 asks for no device (16.2)");
    if (stage === "10" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 10's threat has the day's lead-in, sky (18.2)");
    if (stage === "10" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 10 renders no cube (18.2)");
    if (stage === "10" && flags.has("--hardware")) return bad("--hardware is the card's: stage 10 asks for no device (18.2)");
    if (stage === "12b" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 12b's day is stage 10's, its threat with the day's lead-in, sky (22.2)");
    if (stage === "12b" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 12b renders no cube (22.2)");
    if (stage === "12b" && flags.has("--hardware")) return bad("--hardware is the card's: stage 12b asks for no device (22.2)");
    if (stage === "13b" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 13b is the courtship, which has no threat (26.2)");
    if (stage === "13b" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 13b renders no cube (26.2)");
    if (stage === "13b" && flags.has("--hardware")) return bad("--hardware is the card's: stage 13b asks for no device (26.2)");
    if (stage === "18b" && (lead !== null || v["--size"] !== undefined || flags.has("--hardware"))) return bad("--lead, --size and --hardware are other stages': stage 18b is the courtship with his own song, and asks for no device (45.3)");
    if (stage === "11b" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 11b's days have the day's lead-in, sky (20.2)");
    if (stage === "11b" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 11b renders no cube (20.2)");
    if (stage === "11b" && flags.has("--hardware")) return bad("--hardware is the card's: stage 11b asks for no device (20.2)");
    if (stage === "15b" && lead !== null) return bad("--lead is stage 1b's (section 7): stage 15b's days have the day's lead-in, sky (28.2)");
    if (stage === "15b" && v["--size"] !== undefined) return bad("--size is the card's cube: stage 15b renders no cube (28.2)");
    if (stage === "15b" && flags.has("--hardware")) return bad("--hardware is the card's: stage 15b asks for no device (28.2)");
    if (stage === "2" && v["--size"] === undefined) size = W.DAY_ORIENT.card.size;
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

/** Stage 2's page script: the orient act's lives on the card (section 9). */
export const PAGE_SCRIPT_2 = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const P = await import("/brain/flyDayOrientPage.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    try {
        let done = 0;
        const r = await P.orientActOnCard({ device: dev, weights: a.weights, fly: "PLASTIC-" + a.draw, lives: a.lives, arm: a.arm, size: a.size, ticks: a.ticks, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, onLife: () => { console.log("[swek-step] life " + (++done)); } });
        return { r, errs };
    } finally { try { dev.destroy(); } catch (e) {} }
}`;
/** Stage 2's lives and cut: the registered card lives whole, or the try-out's one unregistered life cut to 30 ticks. Pure. */
export const lives2Of = (tryout) => (tryout ? { lives: [610000001], ticks: 30 } : { lives: W.DAY_ORIENT.card.lives.map((k) => W.DAY_ORIENT.lives[k]), ticks: null });
/** Stage 2 on the card (section 9's C1 and T). */
export async function runDay2({ size = W.DAY_ORIENT.card.size, hardware = false, tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, weights: () => committedWeights().weights, ...kit }, L = W.DAY_ORIENT.card, weights = K.weights()[`PLASTIC-${L.draw}`], { lives, ticks } = lives2Of(tryout);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { size, weights, draw: L.draw, arm: L.arm, lives, ticks }, script: PAGE_SCRIPT_2, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage2-card", section: W.DAY_ORIENT.section, registration: W.REGISTRATION, tryout, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware,
        size: page.size, arm: page.arm, draw: L.draw, weights, ticksCut: ticks, lives: page.lives, pageErrors: rr.pageErrors || [] };
}

/** Stage 3's page script: the forage act's days on the page (section 10). Nothing is rendered. */
export const PAGE_SCRIPT_3 = `async (a) => {
    const P = await import("/brain/flyDayForagePage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await P.loadKit();
    let done = 0;
    const r = await P.forageActOnPage({ kit, fly: a.fly, lives: a.lives, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, onLife: () => { console.log("[swek-step] day " + (++done)); } });
    return { r, errs: [] };
}`;
/** Stage 3's days: the registered card lives, or the try-out's one unregistered life. Pure. */
export const lives3Of = (tryout) => (tryout ? [S3.DAY_FORAGE.tryout[0]] : S3.DAY_FORAGE.card.lives.map((k) => S3.DAY_FORAGE.lives[k]));
/** Stage 3 on the page (section 10's C1). */
export async function runDay3({ hardware = false, tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, ...kit }, fly = S3.DAY_FORAGE.card.fly, lives = lives3Of(tryout);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { fly, lives }, script: PAGE_SCRIPT_3, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage3-card", section: S3.DAY_FORAGE.section, registration: S3.REGISTRATION, tryout, adapter: describeAdapter(rr.adapter), software: rr.software !== false,
        hardwareAsked: !!hardware, fly: page.fly, lives: page.lives, pageErrors: rr.pageErrors || [] };
}

/** Stage 4a's page script: the chase act's lives on the page (section 11). Nothing is rendered. */
export const PAGE_SCRIPT_4A = `async (a) => {
    const P = await import("/brain/flyDayChasePage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    let done = 0;
    const r = await P.chaseActOnPage({ wiring: a.wiring, delay: a.delay, lives: a.lives, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, onLife: () => { console.log("[swek-step] life " + (++done)); } });
    return { r, errs: [] };
}`;
/** Stage 4a's lives: the registered card lives, or the try-out's one unregistered life. Pure. */
export const lives4aOf = (tryout) => (tryout ? [S4.DAY_CHASE.tryout[0]] : S4.cardLives());
/** Stage 4a on the page (section 11's C1). */
export async function runDay4a({ hardware = false, tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, ...kit }, { wiring, delay } = S4.DAY_CHASE.card, lives = lives4aOf(tryout);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { wiring, delay, lives }, script: PAGE_SCRIPT_4A, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage4a-card", section: S4.DAY_CHASE.section, registration: S4.REGISTRATION, tryout, adapter: describeAdapter(rr.adapter), software: rr.software !== false,
        hardwareAsked: !!hardware, wiring: page.wiring, delay: page.delay, lives: page.lives, pageErrors: rr.pageErrors || [] };
}

/** Stage 4b's page script: the day on the card (section 12). */
export const PAGE_SCRIPT_4B = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const P = await import("/brain/flyDayWholePage.mjs"), P3 = await import("/brain/flyDayForagePage.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    try {
        const kit = await P3.loadKit(), days = [];
        for (let i = 0; i < a.days.length; i++) {
            const r = await P.dayOnCard({ device: dev, units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, lesion: a.lesions ? a.lesions[i] : {}, size: a.size, hear: a.hear, middleAt: a.middleAt, ticks: a.ticks,
                canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, keepSegments: true, onAct: (act) => { console.log("[swek-step] day " + a.days[i] + ": " + act); } });
            days.push(r);
        }
        return { r: { days }, errs };
    } finally { try { dev.destroy(); } catch (e) {} }
}`;
/** Stage 4b's days: the registered card days whole, or the try-out's one day on unregistered lives, its middle acts at tick 20 and the orient life cut at 40 ticks. Pure. */
export const days4bOf = (tryout) => (tryout ? { days: [0], seeds: [{ ...TRY4B.days[0] }], middleAt: 20, ticks: 40 } : { days: S5.DAY_WHOLE.card.days.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });
/** Stage 4b on the card (section 12's CARD, REPLAY and PORTRAIT; T on a hardware adapter only). `lesions` (one per day, flyDayWhole.lesionOf's names) is the page gate's, on a try-out only: the
 *  registered card days are intact, and the command never names a lesion. */
export async function runDay4b({ hardware = false, tryout = false, kit = {}, engineRoot = ENG, lesions = null } = {}) {
    if (lesions !== null && !tryout) throw new Error("flyDay --stage 4b: a lesion is a try-out's only (the registered card days are intact)");
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, units: () => loadUnits("R"), weights: () => committedWeights().weights, ...kit }, units = K.units(), weights = K.weights()[S5.DAY_WHOLE.orient.fly], d = days4bOf(tryout);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { ...d, ...(lesions ? { lesions } : {}), size: W.DAY_ORIENT.card.size, hear: !!hardware, units: units.map((u) => ({ x: u.x, y: u.y })), weights }, script: PAGE_SCRIPT_4B, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage4b-card", section: S5.DAY_WHOLE.section, registration: S5.REGISTRATION, tryout, adapter: describeAdapter(rr.adapter), software: rr.software !== false,
        hardwareAsked: !!hardware, hear: !!hardware, size: W.DAY_ORIENT.card.size, nUnits: units.length, weights, middleAt: d.middleAt, ticksCut: d.ticks, days: page.days, pageErrors: rr.pageErrors || [] };
}

/** Stage 5's page script: the stealth toggle's flights on the card (section 13). */
export const PAGE_SCRIPT_5 = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const P = await import("/brain/flyDayStealthPage.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    try {
        let done = 0;
        const r = await P.stealthActOnCard({ device: dev, units: a.units, size: a.size, hear: a.hear, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, flights: a.flights, onRun: (x) => { console.log("[swek-step] flight " + (++done) + " " + x.arm + " " + x.kind + " " + x.seed); } });
        return { r, errs };
    } finally { try { dev.destroy(); } catch (e) {} }
}`;
/** Stage 5's flights: the 90 registered (13.2), or the four try-outs. Pure. */
export const flights5Of = (tryout) => ST.flightsOf(!!tryout);
/** Stage 5 on the card (section 13's GF, PLAIN, PICTURE's card side, STRIPE, SHIFT, STATIC, STILL; T on a hardware adapter only, not read here). */
export async function runDay5({ hardware = false, tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, units: () => loadUnits("R"), ...kit }, units = K.units(), flights = flights5Of(tryout);
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { flights, size: C.CHAIN_REGISTERED.size, hear: !!hardware, units: units.map((u) => ({ x: u.x, y: u.y })) }, script: PAGE_SCRIPT_5, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const page = rr.result.r, rerun = page.flights.map((x) => ({ arm: x.arm, kind: x.kind, seed: x.seed, equal: rerunGf(x, units.length).equal }));
    return { skipped: false, failed: false, round: "fly-day-stage5-card", section: ST.STEALTH.section, registration: ST.REGISTRATION, tryout, adapter: describeAdapter(rr.adapter), software: rr.software !== false,
        hardwareAsked: !!hardware, hear: !!page.hearing, size: page.size, n: page.n, nUnits: units.length, flights: page.flights, rerun, frameMs: page.frameMs, pageErrors: rr.pageErrors || [] };
}

export const PAGE_SCRIPT_6 = `async (a) => {
    const P = await import("/brain/flyDayCpuPage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    let done = 0;
    const r = await P.cpuActOnPage({ units: a.units, canvases: { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, flights: a.flights, onRun: (x) => console.log("[swek-step] flight " + (++done) + " " + x.arm + " " + x.kind + " " + x.seed) });
    return { r, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 6's flights: the 90 registered (14.2), or the four try-outs. Pure. */
export const flights6Of = (tryout) => CPU.flights6Of(!!tryout);
/** Stage 6 in the page on the CPU eye (section 14's EXACT-PAGE and D3-CPU, and the page's side of GF, SAME and D1-SAME). No device is asked for, so no adapter is described. */
export async function runDay6({ tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, units: () => loadUnits("R"), loadavg: () => os.loadavg(), cores: () => os.cpus().length, ...kit }, units = K.units(), flights = flights6Of(tryout), before = K.loadavg();
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { flights, units: units.map((u) => ({ x: u.x, y: u.y })) }, script: PAGE_SCRIPT_6 });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage6", section: CPU.CPU_EYE.registration.section, registration: CPU.CPU_EYE.registration, path: "page", tryout, cpuEye: CPU.CPU_EYE, device: null,
        browser: rr.result.browser || null, machine: { cores: K.cores(), load: { before, after: K.loadavg() } }, nUnits: units.length, n: page.n, maxOff: page.maxOff, margin: page.margin, setupMs: page.setupMs,
        keySeconds: page.keySeconds, flights: page.flights, frameMs: page.frameMs, pageErrors: rr.pageErrors || [] };
}

export const PAGE_SCRIPT_8 = `async (a) => {
    const P = await import("/brain/flyDayCpuDay.mjs"), P3 = await import("/brain/flyDayForagePage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await P3.loadKit(), canvases = { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, days = [];
    for (let i = 0; i < a.days.length; i++) {
        const r = await P.dayOnCpu({ units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, lesion: a.lesions ? a.lesions[i] : {}, middleAt: a.middleAt, ticks: a.ticks,
            canvases, keyCheck: true, onAct: (act) => { console.log("[swek-step] day " + a.days[i] + ": " + act); } });
        days.push(r);
    }
    return { r: { days }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 8's days: the registered page days 0 to 9 whole (16.2), or stage 4b's two try-out days whole. Pure. */
export const days8Of = (tryout) => (tryout ? { days: [0, 1], seeds: TRY4B.days.map((x) => ({ ...x })), middleAt: S5.DAY_WHOLE.homeAt, ticks: null }
    : { days: CD.CPU_DAY.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });
/** Stage 8 in the page on the CPU (section 16's D3-DAY, the page's side of GF, SAME-DAY and ORIENT). No device is asked for, so no adapter is described. `lesions` and `days` (other days, other
 *  middles and cuts) are the page gate's, on a try-out only: the registered page days are 16.2's, intact. */
export async function runDay8({ tryout = false, kit = {}, engineRoot = ENG, lesions = null, days = null } = {}) {
    if ((lesions !== null || days !== null) && !tryout) throw new Error("flyDay --stage 8: lesions and other days are a try-out's only (the registered page days are 16.2's, intact)");
    const K = { runPage: runInEngineOrigin, units: () => loadUnits("R"), weights: () => committedWeights().weights, loadavg: () => os.loadavg(), cores: () => os.cpus().length, ...kit };
    const units = K.units(), weights = K.weights()[S5.DAY_WHOLE.orient.fly], d = days || days8Of(tryout), before = K.loadavg();
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, args: { ...d, ...(lesions ? { lesions } : {}), units: units.map((u) => ({ x: u.x, y: u.y })), weights }, script: PAGE_SCRIPT_8 });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage8", section: CD.CPU_DAY.section, registration: CD.REGISTRATION, path: "page", tryout, device: null, browser: rr.result.browser || null,
        machine: { cores: K.cores(), load: { before, after: K.loadavg() } }, nUnits: units.length, weights: Array.from(weights), middleAt: d.middleAt, ticksCut: d.ticks, days: page.days, pageErrors: rr.pageErrors || [] };
}

export const PAGE_SCRIPT_10 = `async (a) => {
    const P = await import("/brain/flyDayCpuDay.mjs"), P3 = await import("/brain/flyDayForagePage.mjs"), EP = await import("/brain/flyDayEscapePage.mjs");
    const json = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + " answered " + r.status); return r.json(); };
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await P3.loadKit(), retino = await json("/" + a.files.retinotopy), circuit = await json("/" + a.files.circuit);
    const both = EP.bothOf({ unitsR: a.units, unitsL: a.unitsL, retino, circuit }), sum = (w) => Array.from(w).reduce((x, y) => x + y, 0);
    const canvases = { world: mk(480, 270), eye: mk(480, 270), eyeL: mk(480, 270), gf: mk(480, 120), gfL: mk(480, 120) }, days = [];
    for (let i = 0; i < a.days.length; i++) {
        const r = await P.dayOnCpu({ eyes: "both", both, units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, middleAt: a.middleAt, ticks: a.ticks,
            lesion: a.lesions ? a.lesions[i] : {}, canvases, keyCheck: false, onAct: (act) => { console.log("[swek-step] day " + a.days[i] + ": " + act); } });
        days.push(r);
    }
    const readouts = Object.fromEntries(["R", "L"].map((s) => [s, { units: both.readouts[s].units.length, DNp02: sum(both.readouts[s].weights.DNp02), DNp11: sum(both.readouts[s].weights.DNp11) }]));
    return { r: { days, readouts }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 10's days: the registered page days 0 to 19 whole (18.2), or 18.2's try-outs (stage 4b's two try-out lives on each side, as days 100, 101, 110 and 111) whole. Pure. */
export const days10Of = (tryout) => (tryout ? { days: TRY10.days.map((d) => d.k), seeds: TRY10.days.map((d) => ({ ...d.seeds })), middleAt: S5.DAY_WHOLE.homeAt, ticks: null }
    : { days: ES.ESCAPE.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });
/** Stage 10 in the page on the CPU with both eyes (section 18's PAGE and D3-BOTH). No device is asked for. `lesions` and `days` are the page gate's, on a try-out only: the registered page days are
 *  18.2's, intact. */
export async function runDay10({ tryout = false, kit = {}, engineRoot = ENG, lesions = null, days = null } = {}) {
    if (!tryout && (lesions !== null || days !== null)) throw new Error("flyDay --stage 10: lesions and other days are a try-out's only (the registered page days are 18.2's, intact)");
    const K = { runPage: runInEngineOrigin, units: (side) => loadUnits(side), weights: () => committedWeights().weights, loadavg: () => os.loadavg(), cores: () => os.cpus().length, ...kit };
    const units = K.units("R"), unitsL = K.units("L"), weights = K.weights()[S5.DAY_WHOLE.orient.fly], d = days || days10Of(tryout), before = K.loadavg();
    const files = { retinotopy: ES.ESCAPE.files.retinotopy, circuit: ES.ESCAPE.files.circuit };
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_10,
        args: { ...d, ...(lesions ? { lesions } : {}), files, units: units.map((u) => ({ x: u.x, y: u.y })), unitsL: unitsL.map((u) => ({ x: u.x, y: u.y })), weights } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const page = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage10", section: ES.ESCAPE.section, registration: ES.REGISTRATION, path: "page", tryout, device: null, browser: rr.result.browser || null,
        machine: { cores: K.cores(), load: { before, after: K.loadavg() } }, nUnits: { R: units.length, L: unitsL.length }, middleAt: d.middleAt, ticksCut: d.ticks, weights: Array.from(weights),
        readouts: page.readouts || null, days: page.days, pageErrors: rr.pageErrors || [] };
}

/** Stage 12b's page script (section 22): stage 10's BOTH day on the CPU with the song in its chase act; the circuit fetched and hashed by the page; the ear's panel on its own canvas. */
export const PAGE_SCRIPT_12B = `async (a) => {
    const CPU = await import("/brain/flyDayCpuDay.mjs"), FP = await import("/brain/flyDayForagePage.mjs"), BP = await import("/brain/flyDayEscapePage.mjs"), SS = await import("/brain/flyDaySongShow.mjs");
    const getJson = async (u) => { const res = await fetch(u); if (!res.ok) throw new Error(u + " answered " + res.status); return res.json(); };
    const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await FP.loadKit(), sk = await SS.songKitOf({ url: "/" + a.files.ear });
    const both = BP.bothOf({ unitsR: a.units, unitsL: a.unitsL, retino: await getJson("/" + a.files.retinotopy), circuit: await getJson("/" + a.files.circuit) });
    const views = { world: canvas(480, 270), eye: canvas(480, 270), eyeL: canvas(480, 270), gf: canvas(480, 120), gfL: canvas(480, 120) }, song = SS.songOf({ model: sk.model, canvas: canvas(480, 280) }), out = [];
    for (let i = 0; i < a.days.length; i++) {
        const k = a.days[i], seeds = a.seeds ? a.seeds[i] : null, lesion = a.lesions ? a.lesions[i] : {};
        out.push(await CPU.dayOnCpu({ eyes: "both", both, song, units: a.units, weights: a.weights, kit, k, seeds, lesion, middleAt: a.middleAt, ticks: a.ticks, canvases: views, keyCheck: false,
            onAct: (act) => { console.log("[swek-step] day " + k + ": " + act); } }));
    }
    const total = (w) => Array.from(w).reduce((x, y) => x + y, 0), readouts = {};
    for (const s of ["R", "L"]) readouts[s] = { units: both.readouts[s].units.length, DNp02: total(both.readouts[s].weights.DNp02), DNp11: total(both.readouts[s].weights.DNp11) };
    return { r: { days: out, readouts, circuit: { path: a.files.ear, sha256: sk.sha256, cells: sk.model.n, edges: sk.model.E } }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 12b's days: the registered page days 0 to 19 whole (22.2), or stage 10's try-out days 100 and 101 (the chase's try-out lives 0 and 1) whole. Pure. */
export const days12bOf = (tryout) => {
    const T = TRY10.days.slice(0, 2);
    return tryout ? { days: T.map((x) => x.k), seeds: T.map((x) => ({ ...x.seeds })), middleAt: S5.DAY_WHOLE.homeAt, ticks: null } : { days: SG.SONG.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null };
};
/** Stage 12b in the page on the CPU (section 22's PAGE and D3-SONG): stage 10's day with the song. No device is asked for. `lesions` and `days` are the page gate's, on a try-out only. */
export async function runDay12b({ tryout = false, kit = {}, engineRoot = ENG, lesions = null, days = null } = {}) {
    if (!tryout && (lesions !== null || days !== null)) throw new Error("flyDay --stage 12b: lesions and other days are a try-out's only (the registered page days are 22.2's, intact)");
    const K = { runPage: runInEngineOrigin, units: (side) => loadUnits(side), weights: () => committedWeights().weights, loadavg: () => os.loadavg(), cores: () => os.cpus().length, ...kit };
    const uR = K.units("R"), uL = K.units("L"), w = K.weights()[S5.DAY_WHOLE.orient.fly], d = days || days12bOf(tryout), load0 = K.loadavg();
    const files = { retinotopy: ES.ESCAPE.files.retinotopy, circuit: ES.ESCAPE.files.circuit, ear: SG.SONG.circuit.file }, xy = (u) => ({ x: u.x, y: u.y });
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_12B, args: { ...d, ...(lesions ? { lesions } : {}), files, units: uR.map(xy), unitsL: uL.map(xy), weights: w } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const got = rr.result.r;
    return { skipped: false, failed: false, round: "fly-day-stage12b", section: SG.SONG.registration.section, registration: SG.SONG.registration, path: "page", tryout, device: null, browser: rr.result.browser || null,
        nUnits: { R: uR.length, L: uL.length }, machine: { cores: K.cores(), load: { before: load0, after: K.loadavg() } }, middleAt: d.middleAt, ticksCut: d.ticks, weights: Array.from(w),
        readouts: got.readouts || null, circuit: got.circuit || null, days: got.days, pageErrors: rr.pageErrors || [] };
}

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

/** Stage 13b's page script (section 26): the courtships on the page, the three files fetched and hashed by the page (brain/flyDayCourtPage.courtKitOf), his circuit, her step and her ear's panel drawn. */
export const PAGE_SCRIPT_13B = `async (a) => {
    const CP = await import("/brain/flyDayCourtPage.mjs");
    const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await CP.courtKitOf(), canvases = { world: canvas(480, 270), eye: canvas(480, 270), gf: canvas(480, 120), ear: canvas(480, 280) };
    const r = await CP.courtActOnPage({ kit, courtships: a.courtships, canvases, onWay: (rec, w) => { console.log("[swek-step] courtship " + rec.k + " " + w); } });
    return { r: { courtships: r.courtships, files: kit.files, circuits: { a: { cells: kit.a.n, edges: kit.a.E }, b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length } } },
        browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 13b on the page (section 26's PAGE, SOUND and D3-COURT): courtships 0 to 9 three ways, or the try-outs. No device is asked for. `courtships` is the page gate's, on a try-out only. */
export async function runDay13b({ tryout = false, kit = {}, engineRoot = ENG, courtships = null } = {}) {
    if (!tryout && courtships !== null) throw new Error("flyDay --stage 13b: other courtships are a try-out's only (the registered page courtships are 26.2's)");
    const K = { runPage: runInEngineOrigin, loadavg: () => os.loadavg(), cores: () => os.cpus().length, read: (rel) => fs.readFileSync(path.join(engineRoot, rel)), now: () => Date.now(), ...kit };
    const cs = courtships || CP.courtshipsOf(tryout), load0 = K.loadavg(), t0 = K.now();
    const modules = Object.fromEntries(CP.MODULES.map((m) => [m, createHash("sha256").update(K.read(m)).digest("hex")]));
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_13B, args: { courtships: cs } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const got = rr.result.r;
    return { skipped: false, failed: false, round: CP.COURT_PAGE.round, section: CP.COURT_PAGE.registration.section, registration: CP.COURT_PAGE.registration, path: "page", tryout, device: null,
        browser: rr.result.browser || null, machine: { cores: K.cores(), load: { before: load0, after: K.loadavg() } }, seconds: (K.now() - t0) / 1000, modules, files: got.files || null,
        circuits: got.circuits || null, courtships: got.courtships, pageErrors: rr.pageErrors || [] };
}

/** Stage 18b's page script (section 45): the courtships with his own song, both ways, everything drawn. */
const PAGE_SCRIPT_18B = `async (a) => {
    const CP = await import("/brain/flyDayCourtPage.mjs"), SP = await import("/brain/flySingPage.mjs");
    const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const kit = await CP.courtKitOf(), circuit = await SP.songKitOf(), r = {};
    for (const way of SP.SING_PAGE.ways) { r[way] = await SP.singAct({ kit, circuit, way, courtships: a.ks.map(SP.courtshipOf), keep: true, canvases: { world: canvas(480, 270), eye: canvas(480, 270), gf: canvas(480, 120), ear: canvas(480, 280), song: canvas(480, 150) } }); console.log("[swek-step] " + way); }
    return { r: { ...r, files: kit.files, cut: circuit.sha }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency } };
}`;
/** Stage 18b on the page (section 45's PAGE, SOUND and D3-SING): courtships 0 to 3, or with `tryout` courtship 60, which no row reads. */
export async function runDay18b({ tryout = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, loadavg: () => os.loadavg(), read: (rel) => fs.readFileSync(path.join(engineRoot, rel)), ...kit }, load0 = K.loadavg(), modules = Object.fromEntries(SP.MODULES.map((m) => [m, createHash("sha256").update(K.read(m)).digest("hex")]));
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_18B, args: { ks: tryout ? [60] : SP.SING_PAGE.page } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    return { round: SP.SING_PAGE.round, section: SP.SING_PAGE.section, registeredAt: SP.SING_PAGE.registeredAt, tryout, browser: rr.result.browser, load: { before: load0, after: K.loadavg() }, modules, ...rr.result.r, pageErrors: rr.pageErrors || [] };
}

/** Stage 11b's page script (section 20): the plume's copy loaded and timed, the walks, and the days with their walks in them (stage 8's days: one-eyed, on the CPU, no song, with the page's key). */
export const PAGE_SCRIPT_11B = `async (a) => {
    const WP = await import("/brain/flyDayPlumePage.mjs"), P = await import("/brain/flyDayCpuDay.mjs"), P3 = await import("/brain/flyDayForagePage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const canvases = { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, copy = await WP.loadCopy(), days = [];
    const w = await WP.walkActOnPage({ plume: copy.plume, walks: a.walks, canvases, onWalk: (r) => { console.log("[swek-step] walk " + r.k + " " + r.cond); } });
    const kit = await P3.loadKit(), walk = WP.dayWalkOf({ plume: copy.plume, tryout: a.tryout });
    for (let i = 0; i < a.days.length; i++) days.push(await P.dayOnCpu({ units: a.units, weights: a.weights, kit, seeds: a.seeds ? a.seeds[i] : null, k: a.days[i], ticks: a.ticks, middleAt: a.middleAt,
        canvases, keyCheck: true, walk, onAct: (act) => { console.log("[swek-step] day " + a.days[i] + ": " + act); } }));
    return { r: { copy: { gzip: copy.gzip, unpacked: copy.unpacked, ms: copy.ms }, walks: w.walks, days }, browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 11b on the page (section 20's WALKS, DAY and D3-PLUME): the copy, walks 0 to 19 five ways and stage 8's days with the walk, or the try-outs. No device is asked for. `walks` and `days` (days8Of's
 *  shape) are the page gate's, on a try-out only. */
export async function runDay11b({ tryout = false, kit = {}, engineRoot = ENG, walks = null, days = null } = {}) {
    if (!tryout && (walks !== null || days !== null)) throw new Error("flyDay --stage 11b: other walks and days are a try-out's only (the registered ones are 20.2's)");
    const K = { runPage: runInEngineOrigin, units: () => loadUnits("R"), weights: () => committedWeights().weights, loadavg: () => os.loadavg(), cores: () => os.cpus().length, read: (rel) => fs.readFileSync(path.join(engineRoot, rel)),
        now: () => Date.now(), ...kit };
    const units = K.units(), weights = K.weights()[S5.DAY_WHOLE.orient.fly], d = days || days8Of(tryout), load0 = K.loadavg(), t0 = K.now();
    const modules = modulesOf(["tools/ship/flyDay.mjs", "tools/ship/webgpuHarness.mjs", "brain/flyDayPlumePage.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayForagePage.mjs"], { read: K.read });
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_11B, args: { ...d, tryout, walks: walks || WD.pageWalks(tryout), units: units.map((u) => ({ x: u.x, y: u.y })), weights } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const got = rr.result.r;
    return { skipped: false, failed: false, round: WD.DAY_PLUME.round, stage: "11b", section: WD.DAY_PLUME.registration.section, registration: WD.DAY_PLUME.registration, path: "page", tryout, device: null,
        browser: rr.result.browser || null, machine: { cores: K.cores(), load: { before: load0, after: K.loadavg() } }, seconds: (K.now() - t0) / 1000, modules, copy: got.copy, walks: got.walks,
        nUnits: units.length, middleAt: d.middleAt, ticksCut: d.ticks, days: got.days, pageErrors: rr.pageErrors || [] };
}

/** Stage 15b's page script (section 28): the plume's copy and the forage kit loaded, the follow walks, and the days with both walks in them (stage 8's days: one-eyed, on the CPU, no song, with the page's key). */
export const PAGE_SCRIPT_15B = `async (a) => {
    const WP = await import("/brain/flyDayPlumePage.mjs"), FP = await import("/brain/flyDayFollowPage.mjs"), P = await import("/brain/flyDayCpuDay.mjs"), P3 = await import("/brain/flyDayForagePage.mjs");
    const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; document.body.appendChild(c); return c; };
    const canvases = { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, copy = await WP.loadCopy(), days = [], fetched = [];
    const kit = await P3.loadKit({ fetchBytes: async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + " answered " + r.status); const b = await r.arrayBuffer(); fetched.push([u, b]); return b; } });
    const hex = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
    const forage = {};   // the three committed forage files as the page itself fetched them (loadKit refuses any other, and FILES holds these to 10.2's)
    for (const [u, b] of fetched) { const rel = u.replace(/^\\//, ""), k = Object.keys(a.forageFiles).find((x) => a.forageFiles[x] === rel); if (k) forage[k] = { file: rel, sha256: await hex(b) }; }
    const w = await FP.followActOnPage({ plume: copy.plume, kit, walks: a.walks, canvases, tryout: a.tryout, onWalk: (r) => { console.log("[swek-step] walk day " + r.k + " " + r.arm); } });
    const walk = WP.dayWalkOf({ plume: copy.plume, tryout: a.tryout }), follow = FP.dayFollowOf({ plume: copy.plume, kit, tryout: a.tryout });
    for (let i = 0; i < a.days.length; i++) days.push(await P.dayOnCpu({ units: a.units, weights: a.weights, kit, seeds: a.seeds ? a.seeds[i] : null, k: a.days[i], ticks: a.ticks, middleAt: a.middleAt,
        canvases, keyCheck: true, walk, follow, onAct: (act) => { console.log("[swek-step] day " + a.days[i] + ": " + act); } }));
    return { r: { copy: { gzip: copy.gzip, unpacked: copy.unpacked, ms: copy.ms }, forage, walks: w.walks, days },
        browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };
}`;
/** Stage 15b on the page (section 28's SAME-15a, WALKS, DAY, MEMORY and D3-FOLLOW): the copy, the ten days' walks five ways each, and stage 8's days 0 to 9 with both walks. No device is asked for.
 *  `walks` and `days` (days8Of's shape) are the page gate's, on a try-out only. */
export async function runDay15b({ tryout = false, kit = {}, engineRoot = ENG, walks = null, days = null } = {}) {
    if (!tryout && (walks !== null || days !== null)) throw new Error("flyDay --stage 15b: other walks and days are a try-out's only (the registered ones are 28.2's)");
    const K = { runPage: runInEngineOrigin, units: () => loadUnits("R"), weights: () => committedWeights().weights, loadavg: () => os.loadavg(), cores: () => os.cpus().length, read: (rel) => fs.readFileSync(path.join(engineRoot, rel)),
        now: () => Date.now(), ...kit };
    const units = K.units(), weights = K.weights()[S5.DAY_WHOLE.orient.fly], d = days || days8Of(tryout), load0 = K.loadavg(), t0 = K.now();
    const modules = modulesOf(["tools/ship/flyDay.mjs", "tools/ship/webgpuHarness.mjs", "brain/flyDayFollowPage.mjs", "brain/flyDayPlumePage.mjs", "brain/flyDayCpuDay.mjs", "brain/flyDayForagePage.mjs"], { read: K.read });
    const rr = await K.runPage({ engineRoot, timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_15B, args: { ...d, tryout, walks: walks || FD.pageWalks(tryout), forageFiles: S3.DAY_FORAGE.files, units: units.map((u) => ({ x: u.x, y: u.y })), weights } });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    const got = rr.result.r;
    return { skipped: false, failed: false, round: FD.DAY_FOLLOW.round, stage: "15b", section: FD.DAY_FOLLOW.registration.section, registration: FD.DAY_FOLLOW.registration, path: "page", tryout, device: null,
        browser: rr.result.browser || null, machine: { cores: K.cores(), load: { before: load0, after: K.loadavg() } }, seconds: (K.now() - t0) / 1000, modules, copy: got.copy, forage: got.forage,
        walks: got.walks, nUnits: units.length, middleAt: d.middleAt, ticksCut: d.ticks, days: got.days, pageErrors: rr.pageErrors || [] };
}

export async function main(argv, io) {
    const cli = parseArgs(argv, DAY_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyDay", cli.errors, DAY_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyDay", [o.message], DAY_SPEC)) io.err(l); return 2; }
    const r = o.opts.stage === "2" ? await runDay2({ size: o.opts.size, hardware: o.opts.hardware, tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "3" ? await runDay3({ hardware: o.opts.hardware, tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "4a" ? await runDay4a({ hardware: o.opts.hardware, tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "4b" ? await runDay4b({ hardware: o.opts.hardware, tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "5" ? await runDay5({ hardware: o.opts.hardware, tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "6" ? await runDay6({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "8" ? await runDay8({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "10" ? await runDay10({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "11b" ? await runDay11b({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "15b" ? await runDay15b({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "18b" ? await runDay18b({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "13b" ? await runDay13b({ tryout: o.opts.tryout, kit: io.kit || {} })
        : o.opts.stage === "12b" ? await runDay12b({ tryout: o.opts.tryout, kit: io.kit || {} }) : await runDay({ ...o.opts, kit: io.kit || {} });
    if (r.skipped && o.opts.stage === "11b") { io.err(`${TAG} no browser page here (stage 11b asks for no device): ${r.reason}`); return 3; }
    if (r.skipped && o.opts.stage === "15b") { io.err(`${TAG} no browser page here (stage 15b asks for no device): ${r.reason}`); return 3; }
    if (r.skipped && o.opts.stage === "18b") { io.err(`${TAG} no browser page here (stage 18b asks for no device): ${r.reason}`); return 3; }
    if (r.skipped && o.opts.stage === "13b") { io.err(`${TAG} no browser page here (stage 13b asks for no device): ${r.reason}`); return 3; }
    if (r.skipped && o.opts.stage === "12b") { io.err(`${TAG} no browser page here (stage 12b asks for no device): ${r.reason}`); return 3; }
    if (r.skipped && o.opts.stage === "10") { io.err(`${TAG} no browser page here (stage 10 asks for no device): ${r.reason}`); return 3; }
    if (r.skipped) { io.err(`${TAG} ${o.opts.stage === "6" || o.opts.stage === "8" ? "no browser page here" : "no WebGPU page here"}: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the page did not run: ${r.reason}`); return 3; }
    if (o.opts.stage === "15b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.walks.length} walks and ${r.days.length} page days with both walks in them${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 15b, no device asked for; no row is printed here (tools/flyDayStage15bAgg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "11b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.walks.length} walks and ${r.days.length} page days with a walk in them${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 11b, no device asked for; no row is printed here (tools/flyDayStage11bAgg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "18b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.own.length + r.quiet.length} page courtships with his own song${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 18b, no device asked for; no row is printed here (tools/flySingPageRun.mjs --read reads it)`);
        return 0;
    }
    if (o.opts.stage === "13b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.courtships.length} page courtships, each three ways${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 13b, no device asked for; no row is printed here (tools/flyDayStage13bAgg.mjs reads it with 13a's node file)`);
        return 0;
    }
    if (o.opts.stage === "12b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.days.length} page days with both eyes on the CPU and the song in the chase${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 12b, no device asked for; no row is printed here (tools/flyDayStage12bAgg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "10") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.days.length} page days with both eyes on the CPU${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 10, no device asked for; no row is printed here (tools/flyDayStage10Agg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "8") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.days.length} page days on the CPU${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 8, no device asked for; no row is printed here (tools/flyDayStage8Agg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "6") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.flights.length} page flights on the CPU eye${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 6, no device asked for; no row is printed here (tools/flyDayStage6Agg.mjs reads it with the node file)`);
        return 0;
    }
    if (o.opts.stage === "5") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.flights.length} card flights${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 5, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage5Agg.mjs reads it with the key-path file)`);
        return 0;
    }
    if (o.opts.stage === "4b") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.days.length} card days${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 4b, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage4bAgg.mjs reads it with the key-path file)`);
        return 0;
    }
    if (o.opts.stage === "4a") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.lives.length} card lives${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 4a, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage4aAgg.mjs reads it with the key-path file)`);
        return 0;
    }
    if (o.opts.stage === "3") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.lives.length} card days${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 3, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage3Agg.mjs reads it with the key-path file)`);
        return 0;
    }
    if (o.opts.stage === "2") {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
        io.out(`${TAG} wrote ${o.opts.out}: ${r.lives.length} card lives${r.tryout ? " (TRYOUT: not the registered run)" : ""}, stage 2, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage2Agg.mjs reads it with the key-path file)`);
        return 0;
    }
    try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r) + "\n"); }
    catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    io.out(`${TAG} wrote ${o.opts.out}: ${r.page.runs.length} runs${r.tryout ? " (TRYOUT: not the registered experiment)" : ""}, stage ${r.stage}${r.stage === "1b" ? ", lead " + r.lead : ""}, adapter ${r.software ? "SOFTWARE" : "hardware"}; no row is printed here (tools/flyDayStage1Agg.mjs reads stage 1, tools/flyDayStage1bAgg.mjs stage 1b)`);
    return 0;
}

export const REGISTRATION = D.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
