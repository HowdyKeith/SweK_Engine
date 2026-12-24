// WebGLEngine/tools/flyDayForageRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayForage-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 10.
//
//   node tools/flyDayForageRun.mjs --out <json path> [--workers 4] [--tryout]
//
// STAGE 3 ON THE KEY PATH, IN NODE (section 10.3's rows S1, LEARN, RELEARN, UNDO, P0, W, N, F0, H; C1 is the page's, tools/ship/flyDay.mjs --stage 3, read against this file's card block).
// For every registered fly (brain/flyDayForage.FLIES: 50) and every registered life (DAY_FORAGE.lives, 530000001 + 7919 k), three runs on fresh flies:
//   alt     the world's day, the alternating order (flyDayForage.runDay);
//   coin    the same code in the coin order, the abstract life;
//   env     odorEnv's own life (flyDayForage.runOdorEnv): S1 needs coin to equal it bit for bit.
// Written: per life, the bad flower and each run's flowers (the first fly's; every other fly's are compared with them and the result says so); per fly and life, each run's decisions and return, alt's
// ticks, and a hash of coin's and env's drives (sha256 of the Float64 bytes, 16 hex); RECOV's recovery rates; the card block (DAY_FORAGE.card.fly's two card days in full, for C1). The three committed
// files' sha256s are checked (flyDayForage.kitOf) and every weight is decoded twice (paintingFly.unpackWeights and flyDayForage.decodeWeights must agree). PRINTS NO ROW: tools/flyDayStage3Agg.mjs
// (committed before the run) reads it once.
// --tryout: two lives that are not registered (630000001 + 7919 k, k 0 and 1) and the flies RECOV-9 and PLASTIC-1 only: a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as S from "../brain/flyDayForage.mjs";
import { unpackWeights } from "./ship/paintingFly.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TRYOUT = Object.freeze({ lives: Object.freeze([S.DAY_FORAGE.tryout[0], S.DAY_FORAGE.tryout[1]]), flies: Object.freeze(["RECOV-9", "PLASTIC-1"]) });

/** { files: { recover|mushroom|circuit: { file, sha256 } }, kit } from the committed files, or a throw. kit.read(rel) may be scripted. */
export function committedKit(kit = {}) {
    const read = kit.read || ((rel) => fs.readFileSync(path.join(ENG, rel))), F = S.DAY_FORAGE.files;
    const raw = { recover: read(F.recover), mushroom: read(F.mushroom), circuit: read(F.circuit) };
    const sha = Object.fromEntries(Object.entries(raw).map(([k, b]) => [k, createHash("sha256").update(b).digest("hex")]));
    const text = { recover: raw.recover.toString("utf8"), mushroom: raw.mushroom.toString("utf8") };
    const K = S.kitOf({ circuitJson: JSON.parse(raw.circuit.toString("utf8")), recoverText: text.recover, mushroomText: text.mushroom, sha });
    for (const [name, w] of Object.entries(K.weights)) {
        const [arm, s] = name.split("-"), r = text[arm === "RECOV" ? "recover" : "mushroom"].split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((x) => x.kind === "draw" && x.task === "REV" && x.arm === arm && x.s === Number(s));
        const u = unpackWeights(r.weights);
        if (u.length !== w.length || u.some((x, i) => !Object.is(x, w[i]))) throw new Error(`flyDayForageRun: ${name}'s weights decode differently`);
    }
    return { files: Object.fromEntries(Object.keys(F).map((k) => [k, { file: F[k], sha256: sha[k] }])), kit: K };
}
/** The jobs of a run: every fly at every life, in fly-major order. */
export const jobsOf = (flies, lives) => flies.flatMap((fly) => lives.map((seed) => ({ fly, seed })));
/** The 16-hex hash of a day's drives (their Float64 bytes). */
export const driveHash = (day) => createHash("sha256").update(Buffer.from(Float64Array.from(day.visits.map((v) => v.drive)).buffer)).digest("hex").slice(0, 16);
/** One job: { fly, seed, bad, flowers: { alt, coin, env }, alt: { g, ret, ticks }, coin: { g, ret, h }, env: { g, ret, h } }. */
export function runJob({ fly, seed }, K) {
    const nk = K.circuit.nk, alt = S.runDay({ seed, fly: S.flyOf(fly, K), order: "alt", nk }), coin = S.runDay({ seed, fly: S.flyOf(fly, K), order: "coin", nk }), env = S.runOdorEnv({ seed, fly: S.flyOf(fly, K), nk });
    return { fly, seed, bad: env.bad, flowers: { alt: S.flowersOf(alt), coin: S.flowersOf(coin), env: S.flowersOf(env) },
        alt: { g: S.goOf(alt), ret: alt.ret, ticks: alt.ticks }, coin: { g: S.goOf(coin), ret: coin.ret, h: driveHash(coin) }, env: { g: S.goOf(env), ret: env.ret, h: driveHash(env) } };
}
/** The card block's lives: the registered card lives, or the try-out's first life. Pure. */
export const cardLivesOf = (tryout = false) => (tryout ? [TRYOUT.lives[0]] : S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k]));
/** The card block: the card fly's card days in full (alt order). */
export function cardOf(K, tryout = false) {
    const lives = cardLivesOf(tryout), fly = S.DAY_FORAGE.card.fly;
    return { fly, lives, days: lives.map((seed) => S.runDay({ seed, fly: S.flyOf(fly, K), order: "alt", nk: K.circuit.nk })) };
}
/** The file's body from the jobs' results (in job order): per life the first fly's flowers, per result whether its flowers are the life's. */
export function assemble(lives, flies, results) {
    const days = lives.map((seed) => { const r = results.find((x) => x.seed === seed); return { seed, bad: r.bad, ...r.flowers }; }), bySeed = new Map(days.map((d) => [d.seed, d]));
    return { days, results: results.map((r) => { const d = bySeed.get(r.seed); return { fly: r.fly, seed: r.seed, same: r.bad === d.bad && r.flowers.alt === d.alt && r.flowers.coin === d.coin && r.flowers.env === d.env, alt: r.alt, coin: r.coin, env: r.env }; }) };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], K = committedKit().kit;
        const jobs = tryout ? jobsOf(TRYOUT.flies, TRYOUT.lives) : jobsOf(S.FLIES, S.DAY_FORAGE.lives);
        jobs.forEach((j, i) => { if (i % k === w) process.send(runJob(j, K)); });
        process.disconnect();
    } else {
        const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
        const out = opt("--out"), workers = Number(opt("--workers") || Math.min(4, os.cpus().length)), tryout = a.includes("--tryout");
        if (!out || !(Number.isInteger(workers) && workers >= 1)) { console.error("usage: node tools/flyDayForageRun.mjs --out <json path> [--workers N] [--tryout]"); process.exit(2); }
        const t0 = Date.now(), C = committedKit(), self = fileURLToPath(import.meta.url);
        const lives = tryout ? TRYOUT.lives : S.DAY_FORAGE.lives, flies = tryout ? TRYOUT.flies : S.FLIES, jobs = jobsOf(flies, lives);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
        })));
        const byKey = new Map(parts.flat().map((r) => [r.fly + "/" + r.seed, r])), results = jobs.map((j) => byKey.get(j.fly + "/" + j.seed) || null);
        if (results.some((r) => !r)) { console.error("[flyDayForageRun] a job came back missing"); process.exit(3); }
        const recovery = Object.fromEntries(S.DAY_FORAGE.draws.map((s) => [`RECOV-${s}`, S.flyOf(`RECOV-${s}`, C.kit).recovery()]));
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage3", section: S.DAY_FORAGE.section, path: "key", tryout, lives, flies, files: C.files, recovery, ...assemble(lives, flies, results), card: cardOf(C.kit, tryout), workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayForageRun] wrote ${out}: ${results.length} jobs${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage3Agg.mjs reads it)`);
    }
}
