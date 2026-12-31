// WebGLEngine/tools/ship/takeLplc2Flash.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 191 (registered first): each motion detector on a bar that flashes, beside T5's own answers.
// No exports: the library is brain/lplc2Flash.mjs, its gate brain/lplc2Flash-selfcheck.mjs.
//
//   node tools/ship/takeLplc2Flash.mjs            what it would do
//   node tools/ship/takeLplc2Flash.mjs --write    the walks and the checks, to brain/lplc2FlashRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2Flash.mjs --read     the readings, recomputed from that file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { parseOrExit } from "./cliArgs.mjs";
import * as A from "../../brain/lplc2Appearance.mjs";
import * as L from "../../brain/lplc2Flash.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2Flash]", OUT = path.join(ENG, "brain", "lplc2FlashRun.json"), R = L.FLASH191;
const table = read("arenz2017T5.json").filters;
/** One detector at one time on a step: the numbers, and how far the mirrored flash is from the mirrored map (over the map's largest value). */
function job({ name, cut, ms }) {
    const go = (moving, sign) => L.rows191(L.unit191(name, table, R.W, cut), L.bars191(moving, ms), { sign }), flash = go(false, 1), other = go(true, -1), moving = go(true, 1); let off = 0, big = 0;
    // the stepping bar mirrored in space moves left: its map is the mirrored negative of the rightward one (a detector of two arms sits half a pixel to the right, so its mirror is one pixel over)
    const last = R.W - 1 - (A.detector189(name).detector === "THREE" ? 0 : 1); moving.forEach((row, k) => { for (let i = 0; i <= last; i++) { off = Math.max(off, Math.abs(row[i] + other[k][last - i])); big = Math.max(big, Math.abs(row[i])); } });
    return { ...L.ratios191(flash, moving), mirror: off / big };
}
async function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} ${path.relative(ENG, OUT)} is there: the round runs once`); process.exit(1); }
    const t0 = Date.now(), t5 = read("gruntman2019T5Flash.json"), old = read("gruntman2019T5.json"), threes = L.NAMES191.filter((n) => A.detector189(n).detector === "THREE"), stop = (m) => { console.error(`${SAY} STOPPED: ${m}`); process.exit(1); };
    for (const ms of R.times) { const was = old.conditions.find((c) => c.widthDeg === R.barW && c.stepMs === ms).perCell, now = t5.times[ms]; if (now.length !== was.length || was.some((x) => Math.abs(now.find((y) => y.cell === x.cell).peak - x.ratio) > 1e-4)) stop(`the peaks at ${ms} ms are not December's`); }
    const todo = R.times.flatMap((ms) => [...L.NAMES191.map((name) => ({ name, cut: null, ms })), ...threes.flatMap((name) => R.cuts.map((cut) => ({ name, cut, ms })))]), done = new Map(), queue = todo.map((x, i) => [x, i]);
    await Promise.all(Array.from({ length: 4 }, () => new Promise((yes, no) => { const w = new Worker(fileURLToPath(import.meta.url)), next = () => { const j = queue.shift(); if (!j) { w.terminate(); yes(); } else w.postMessage(j); }; w.on("message", ([i, r]) => { done.set(i, r); next(); }); w.on("error", no); next(); })));
    const units = {}, cut = {}; todo.forEach((x, i) => { const into = x.cut ? cut : units, k = x.cut ? `${x.name} ${x.cut}` : x.name; (into[k] ??= {})[x.ms] = done.get(i); });
    const worst = Math.max(...[...done.values()].map((x) => x.mirror)); if (!(worst < 1e-6)) stop(`a mirrored bar gives another map (${worst})`); if (R.times.some((ms) => units.SHARP[ms].peak > 1e-6)) stop("SHARP answers a flash");
    fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 191", seconds: Math.round((Date.now() - t0) / 1000), mirror: worst, units, cut }, null, 1) + "\n"); console.log(`${SAY} wrote ${path.relative(ENG, OUT)}: ${todo.length} walks; the checks held; commit it unread`);
}
if (!isMainThread) parentPort.on("message", ([x, i]) => parentPort.postMessage([i, job(x)]));
else {
    const { flags } = parseOrExit("takeLplc2Flash", { flags: ["--write", "--read"] });
    if (flags.has("--write")) await write(); else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} not run yet`); process.exit(1); } console.log(L.report191(read("lplc2FlashRun.json"), read("gruntman2019T5Flash.json")).join("\n")); }
    else console.log(`${SAY} ${L.NAMES191.length} detectors on a flashed and a stepping bar at ${R.times.join(" and ")} ms, and the three-armed ones with an arm off; --write runs it once, --read reads it`);
}
