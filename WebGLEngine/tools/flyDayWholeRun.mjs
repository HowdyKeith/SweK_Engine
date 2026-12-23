// WebGLEngine/tools/flyDayWholeRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayWhole-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 12.
//
//   node tools/flyDayWholeRun.mjs --out <json path> --registered | --tryout [--workers N]
//
// STAGE 4b ON THE KEY PATH, IN NODE (section 12.3's rows DAY, EYE, PPL1, FRONT, BACK, AOTU, DNA and PAM; CARD, REPLAY and PORTRAIT are the page's, tools/ship/flyDay.mjs --stage 4b).
//   * THE DAYS (DAY): days k = 0..99 by brain/flyDayWhole.dayInNode (the orient life on the answer key's ring view, held at HOME_AT while forage and the chase run; node has no threat act). Written a
//     day: its seeds, its clock, the orient life's six fields, the forage day's decisions (as a string), flowers, bad flower, return and ticks, the chase's scores, and the portrait's hash and segment
//     count. The reader holds each act to the committed key file of its stage; this file records those files' sha256s as they were read now.
//   * THE CHASE LESIONS: for "intact", each class of flyDayLesion.CHASE_CLASSES and each of the 19 matched draws of the left eye, the right eye, FRONT and BACK, the chase (fly:medial at 30 ms, the
//     intact fly's read-out stage) on the 200 lesion lives (550000001 + 7919 k): each life's in-front and scored ticks.
//   * THE FORAGE LESIONS: for "intact", PPL1, PAM and the 19 matched draws of each, RECOV draws 1..12 in the alternating order on the 200 lesion lives: per draw the pooled counts [approaches on good
//     visits, good visits, approaches on bad visits, bad visits] in PRE and in POST.
// PRINTS NO ROW: tools/flyDayStage4bAgg.mjs (committed before the run) reads it once. One of --registered or --tryout must be named.
// --tryout: two days on lives that are not registered (each stage's try-out lives, the LOOM seed 21 and 22), four lesion try-out lives (650000001 + 7919 k) and a few conditions: a check that the
// command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Wh from "../brain/flyDayWhole.mjs";
import * as L from "../brain/flyDayLesion.mjs";
import * as F from "../brain/flyDayForage.mjs";
import * as C from "../brain/flyDayChase.mjs";
import { committedWeights, TRYOUT as TRY2 } from "./flyDayOrientRun.mjs";
import { committedKit } from "./flyDayForageRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** The modules the runs are made of, and the committed key files the reader holds the days to: their sha256s go in the file. */
export const MODULES = Object.freeze(["brain/flyDayWhole.mjs", "brain/flyDayLesion.mjs", "brain/flyDayChase.mjs", "brain/flyDayForage.mjs", "brain/flyDayCompass.mjs", "fx/procBrush.mjs"]);
export const KEY_FILES = Object.freeze(["brain/flyDay-stage2.key.json", "brain/flyDay-stage3.key.json", "brain/flyDay-stage4a.key.json"]);
export const shaOf = (list, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => Object.fromEntries(list.map((m) => [m, createHash("sha256").update(read(m)).digest("hex")]));
/** The try-out: lives that no row reads. */
export const TRYOUT = Object.freeze({
    days: Object.freeze([0, 1].map((i) => Object.freeze({ orient: TRY2.lives[i], forage: F.DAY_FORAGE.tryout[i], threat: 21 + i, chase: C.DAY_CHASE.tryout[i] }))),
    lesionLives: Object.freeze(L.DAY_LESION.tryout.slice(0, 4)),
    chase: Object.freeze(["intact", "class:left eye", "draw:left eye:1", "class:DNa02 left"]), forage: Object.freeze(["intact", "class:PPL1", "draw:PPL1:1"]),
});
const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN = Object.freeze(["inFront", "scored", "sumAbsE", "first", "never", "stood", "least"]);
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

/** The chase conditions (12.2): { name, off } for intact, each class, each matched draw. */
export function chaseConditions(tryout = false) {
    const out = [{ name: "intact", off: [] }];
    for (const [n, cells] of Object.entries(L.CHASE_CLASSES)) out.push({ name: `class:${n}`, off: cells.slice() });
    for (const n of L.CHASE_MATCHED) L.drawsOf(n, L.CHASE_CLASSES[n], L.LC10A_POOL).forEach((d, j) => out.push({ name: `draw:${n}:${j + 1}`, off: d }));
    return tryout ? out.filter((c) => TRYOUT.chase.includes(c.name)) : out;
}
/** The forage conditions (12.2): { name, off } for intact, PPL1, PAM and each one's matched draws. */
export function forageConditions(circuit, tryout = false) {
    const cls = L.forageClassesOf(circuit), pool = L.dopaminePool(circuit), out = [{ name: "intact", off: [] }];
    for (const n of ["PPL1", "PAM"]) out.push({ name: `class:${n}`, off: cls[n].slice() });
    for (const n of ["PPL1", "PAM"]) L.drawsOf(n, cls[n], pool).forEach((d, j) => out.push({ name: `draw:${n}:${j + 1}`, off: d }));
    return tryout ? out.filter((c) => TRYOUT.forage.includes(c.name)) : out;
}
/** Every job, the longest kinds first: [{ kind: "forage" | "chase" | "day", ... }]. */
export function jobsOf(circuit, tryout = false) {
    const days = tryout ? TRYOUT.days.map((seeds, k) => ({ kind: "day", k, seeds, card: true })) : Array.from({ length: Wh.DAY_WHOLE.days }, (_, k) => ({ kind: "day", k, card: Wh.DAY_WHOLE.card.days.includes(k) }));
    return [...forageConditions(circuit, tryout).map((c) => ({ kind: "forage", ...c })), ...chaseConditions(tryout).map((c) => ({ kind: "chase", ...c })), ...days];
}
/** One day (row DAY): the record the reader holds to the committed key files. A card day (`card`) also carries node's whole forage day (every visit) and the chase's every tick, which CARD holds the
 *  page's to (10.3's C1 and 11.7's C1'). */
export function runDayJob({ k, seeds = null, card = false }, weights, kit) {
    const d = Wh.dayInNode(k, { weights, kit, record: true, seeds, full: card }), P = Wh.portraitOf(d.record);
    return { kind: "day", k, seeds: d.seeds, clock: d.clock, orient: pick(d.orient, SIX),
        forage: { g: F.goOf(d.forage), flowers: F.flowersOf(d.forage), bad: d.forage.bad, ret: d.forage.ret, ticks: d.forage.ticks }, chase: pick(d.chase, SEVEN), portrait: { hash: P.hash, segments: P.segments },
        ...(card ? { card: { forage: d.forage, chase: { seed: d.seeds.chase, scores: d.chase, trace: d.chaseTrace } } } : {}) };
}
/** One chase condition on the lives: each life's in-front and scored ticks. */
export function runChaseJob({ name, off }, lives) {
    const lib = L.chaseLibOf(off), inFront = [], scored = [];
    for (const seed of lives) { const r = C.runChase(seed, lib.S, { delay: L.DAY_LESION.chase.delay }); inFront.push(r.inFront); scored.push(r.scored); }
    return { kind: "chase", name, off: lib.off.slice(), inFront, scored };
}
/** One forage condition on the lives: per RECOV draw, the pooled counts in PRE and in POST. */
export function runForageJob({ name, off }, lives, kit) {
    const teach = off.length ? L.teachLesioned(kit.circuit, off) : kit.teach, k2 = off.length ? { ...kit, teach } : kit, W = F.DAY_FORAGE.windows, draws = [];
    for (const s of F.DAY_FORAGE.draws) {
        const pre = [0, 0, 0, 0], post = [0, 0, 0, 0];
        for (const seed of lives) {
            const day = F.runDay({ seed, fly: F.flyOf(`${L.DAY_LESION.forage.arm}-${s}`, k2), order: L.DAY_LESION.forage.order, nk: kit.circuit.nk }), fl = F.flowersOf(day), go = F.goOf(day);
            const a = F.countsOf(fl, go, day.bad, W.PRE), b = F.countsOf(fl, go, day.bad, W.POST); for (let i = 0; i < 4; i++) { pre[i] += a[i]; post[i] += b[i]; }
        }
        draws.push({ s, pre, post });
    }
    return { kind: "forage", name, off: off.slice(), draws };
}
export function runJob(job, { weights, kit, tryout = false }) {
    const lives = tryout ? TRYOUT.lesionLives : L.DAY_LESION.lives;
    if (job.kind === "day") return runDayJob(job, weights, kit);
    if (job.kind === "chase") return runChaseJob(job, lives);
    if (job.kind === "forage") return runForageJob(job, lives, kit);
    throw new Error(`flyDayWholeRun.runJob: no job kind ${job.kind}`);
}
/** The jobs' results in the file's order: { days, chase, forage }, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const keyOf = (x) => (x.kind === "day" ? `day/${x.k}` : `${x.kind}/${x.name}`), got = new Map();
    for (const r of results) { const kk = keyOf(r); if (got.has(kk)) throw new Error(`flyDayWholeRun.assemble: ${kk} came back twice`); got.set(kk, r); }
    const all = jobs.map((j) => { const r = got.get(keyOf(j)); if (!r) throw new Error(`flyDayWholeRun.assemble: ${keyOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayWholeRun.assemble: a result no job asked for came back");
    return { days: all.filter((r) => r.kind === "day"), chase: all.filter((r) => r.kind === "chase"), forage: all.filter((r) => r.kind === "forage") };
}
/** The command's arguments: { ok, out, tryout, workers } or { ok: false } (exactly one of --registered and --tryout, and --out). Pure: the gate checks the refusals here, so that no broken refusal can make
 *  a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers"), workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    const known = new Set(["--out", "--tryout", "--registered", "--workers"]);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, out, tryout, workers };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], kit = committedKit().kit, weights = committedWeights().weights[Wh.DAY_WHOLE.orient.fly];
        jobsOf(kit.circuit, tryout).forEach((j, i) => { if (i % k === w) process.send(runJob(j, { weights, kit, tryout })); });
        process.disconnect();
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayWholeRun.mjs --out <json path> --registered | --tryout [--workers N]"); process.exit(2); }
        const { out, tryout, workers } = A, t0 = Date.now(), K = committedKit(), weights = committedWeights().weights[Wh.DAY_WHOLE.orient.fly], self = fileURLToPath(import.meta.url);
        const keyFiles = shaOf(KEY_FILES), modules = shaOf(MODULES), jobs = jobsOf(K.kit.circuit, tryout);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
        })));
        const run = assemble(jobs, parts.flat());
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage4b", section: Wh.DAY_WHOLE.section, registration: Wh.REGISTRATION, path: "key", tryout,
            modules, keyFiles, files: K.files, weights: Array.from(weights),
            lesion: { lives: tryout ? TRYOUT.lesionLives : L.DAY_LESION.lives, draws: L.DAY_LESION.draws, drawSeeds: L.DAY_LESION.drawSeeds, chase: L.DAY_LESION.chase, forage: L.DAY_LESION.forage },
            ...run, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayWholeRun] wrote ${out}: ${run.days.length} days, ${run.chase.length} chase and ${run.forage.length} forage conditions${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage4bAgg.mjs reads it)`);
    }
}
