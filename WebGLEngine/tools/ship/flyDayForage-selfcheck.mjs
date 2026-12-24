// WebGLEngine/tools/ship/flyDayForage-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 3 (brain/FLY_DAY_DEMO_WIP.md section 10): brain/flyDayForage.mjs, brain/flyDayForagePage.mjs (in node,
// with scripted fetches), brain/flyDayForageShow.mjs (a stand-in 2D context), fly-day.html's text, the runner tools/flyDayForageRun.mjs, the reader tools/flyDayStage3Agg.mjs (scripted files) and
// tools/ship/flyDay.mjs --stage 3 (a scripted page). No browser. The page itself is tools/ship/flyDayRun-selfcheck.mjs's. EVERY DAY RUN HERE IS ONE THAT IS NOT REGISTERED (630000001 + 7919 k, the try-outs'
// lives): nothing here runs or reads a registered life or row. SABOTAGE LOG: tools/flyDayForageSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const rejects = async (fn, re) => { try { await fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const bitEq = (a, b) => !!a && !!b && a.length === b.length && Array.from(a).every((x, i) => Object.is(x, b[i]));

const S = await import("../../brain/flyDayForage.mjs");
const M = await import("./flyMushroom.mjs");
const RV = await import("./flyMushroomRecover.mjs");
const PW = await import("./paintingFly.mjs");
const OE = await import("../../brain/rl/odorEnv.mjs");
const MF = await import("../../brain/rl/mushroomFly.mjs");
const MRF = await import("../../brain/rl/mushroomRecoverFly.mjs");
const RUN = await import("../flyDayForageRun.mjs");
const AG = await import("../flyDayStage3Agg.mjs");
const X = await import("./flyDay.mjs");
const PG = await import("../../brain/flyDayForagePage.mjs");
const SH = await import("../../brain/flyDayForageShow.mjs");
const D = S.DAY_FORAGE, TRY = D.tryout, C = RUN.committedKit(), K = C.kit, NK = K.circuit.nk, NM = K.circuit.nm;
const FIELDS = ["t", "flower", "bad", "tick", "drive", "go", "us", "landTick"];
const visitsEq = (a, b, fields = FIELDS) => a.length === b.length && a.every((v, i) => fields.every((f) => Object.is(v[f], b[i][f])));
const dayEq = (a, b, fields = FIELDS) => a.bad === b.bad && Object.is(a.ret, b.ret) && visitsEq(a.visits, b.visits, fields);
const alternates = (alt, env) => alt[0] === env[0] && [...alt].every((c, t) => t === 0 || c !== alt[t - 1]);
/** A day lived tick by tick, with every tick's position and every smell's firing cells. */
function play(seed, fly, order) {
    const life = new S.ForageLife({ order, nk: NK }).reset(seed), pos = [[life.x, life.y]], xs = [];
    while (!life.done) { const v = life.advance(fly); pos.push([life.x, life.y]); if (v && v.landTick !== life.tick) xs.push(life.lastX); }
    return { life, pos, xs, day: S.dayOf(life) };
}

sec("1. the registered constants (10.2 and 10.3)");
{
    const doc = fs.readFileSync(path.join(ENG, "brain/FLY_DAY_DEMO_WIP.md"), "utf8"), s10 = doc.slice(doc.indexOf("## 10. STAGE 3 REGISTRATION"), doc.indexOf("### 10.5"));
    ok("the world: flowers at (-2.5, 2) and (2.5, 2), radius 0.75, 0.02 cm and 10 ms a tick, 50 ticks fed", eq(D.flowers, [[-2.5, 2], [2.5, 2]]) && D.radius === 0.75 && D.stepCm === 0.02 && D.tickMs === 10 && D.feedTicks === 50
        && s10.includes("Flower 0 is at (−2.5, 2) and flower 1 at (2.5, 2). Each has an odour radius of 0.75.") && s10.includes("it is fed and stays 50 ticks") && s10.includes("The fly walks 0.02 cm a tick"));
    ok("odorEnv's day: 30 visits, the swap from the 16th (t >= 15), the two orders", D.visits === 30 && D.swapAt === 15 && OE.TRIALS === 30 && OE.SWAP_AT === 15 && eq(D.orders, ["alt", "coin"]) && s10.includes("from the 16th visit on (t ≥ 15)"));
    ok("the lives: 200 fresh (530000001 + 7919 k); try-outs 630000001 + 7919 k for k 0..19, none registered", D.lives.length === 200 && D.lives.every((x, k) => x === 530000001 + 7919 * k) && TRY.length === 20 && TRY.every((x, k) => x === 630000001 + 7919 * k)
        && !TRY.some((x) => D.lives.includes(x)) && s10.includes("seeds 530000001 + 7919 k for k 0..199") && s10.includes("630000001 + 7919 k for k 0..19"));
    ok("the windows: visits 1-5, 6-15 (PRE), 16-20, 21-30 (POST), as visit indices from 0", eq(D.windows, { E1: [0, 4], PRE: [5, 14], E2: [15, 19], POST: [20, 29] }) && s10.includes("visits 1–5, **6–15 (PRE)**, 16–20 and **21–30 (POST)**"));
    ok("the bounds: LEARN 0.5, RELEARN 0.25, UNDO 0.2, P0 0.5 and 0.1, W 0.02, N 10 at 0.1, F0 0.05, H 0.5, 0.1 and 0.25", eq(D.bounds, { learn: 0.5, relearn: 0.25, undo: 0.2, p0Pre: 0.5, p0Post: 0.1, w: 0.02, nPost: 0.1, nCount: 10, f0: 0.05, hPre: 0.5, hPost: 0.1, hbPost: 0.25 })
        && s10.includes("HOLDS if ≥ 0.5") && s10.includes("HOLDS if ≥ 0.25") && s10.includes("Predicted ≥ 0.2") && s10.includes("Predicted PRE ≥ 0.5 and POST < 0.1") && s10.includes("Predicted world ≥ coin − 0.02")
        && s10.includes("D in POST ≥ 0.1 | Predicted 10") && s10.includes("Predicted both within ±0.05") && s10.includes("HAND's PRE ≥ 0.5 and POST < 0.1; HAND_B's POST ≥ 0.25"));
    ok("the card: RECOV draw 9 on lives k 0 and 1", eq(D.card, { lives: [0, 1], fly: "RECOV-9" }) && s10.includes("lives k 0 and 1 with RECOV **draw 9**"));
    const disk = Object.fromEntries(Object.keys(D.files).map((k) => [k, createHash("sha256").update(fs.readFileSync(path.join(ENG, D.files[k]))).digest("hex")]));
    ok("the three files and their sha256s are 10.2's, and the files on disk are those", eq(Object.keys(D.files), ["recover", "mushroom", "circuit"]) && Object.keys(D.files).every((k) => disk[k] === D.sha256[k] && s10.includes(`sha256 ${D.sha256[k].slice(0, 16)}…`))
        && D.sha256.mushroom === RV.MUSHROOM_SHA256 && D.files.recover === RV.RESULTS && D.files.mushroom === M.RESULTS);
    ok("the rows: S1, LEARN, RELEARN, C1 and the predictions UNDO, P0, W, N, F0, H", S.REGISTRATION.section === 10 && eq(S.REGISTRATION.rows, ["S1", "LEARN", "RELEARN", "C1", "UNDO", "P0", "W", "N", "F0", "H"]));
}

sec("2. the circuit, read without node (circuitOf), against tools/ship/flyMushroom.mjs's");
{
    const json = JSON.parse(fs.readFileSync(path.join(ENG, D.files.circuit), "utf8")), CI = S.circuitOf(json);
    for (const f of ["nk", "nm", "nd", "types", "edges", "dm", "fam"]) ok(`circuitOf's ${f} is flyMushroom's CIRCUIT.${f}`, eq(CI[f], M.CIRCUIT[f]), f === "nk" || f === "nm" || f === "nd" ? String(CI[f]) : `${CI[f].length} entries`);
    ok("the teachers are flyMushroom's real ones", eq(S.teachOf(CI), M.teachFor("PLASTIC", 1)));
    ok("the hand rules are flyMushroom's HAND and flyMushroomRecover's HAND_B", eq(S.handOf(CI), M.HAND) && eq(S.handBOf(S.handOf(CI)), RV.HAND_B));
    const fam = S.familiesOf(K.teach);
    ok("the teacher families: 52 PPL1, 36 PAM, 3 neither (the hand rule's 88)", fam.filter((x) => x === 1).length === 52 && fam.filter((x) => x === 2).length === 36 && fam.filter((x) => x === 0).length === 3);
    const toM = (e) => json.cells[e[0]].group === "KC" && json.cells[e[1]].group === "MBON", kc = json.edges.find(toM)[0], cut = { ...json, edges: json.edges.filter((e) => !(e[0] === kc && toM(e))) };
    ok("a file with one Kenyon cell's connections to the output neurons removed gives other edges (the reader reads the file)", kc > 0 && !eq(S.circuitOf(cut).edges, CI.edges), `cell ${kc}`);
}

sec("3. the committed weights");
{
    const recText = fs.readFileSync(path.join(ENG, D.files.recover), "utf8"), musText = fs.readFileSync(path.join(ENG, D.files.mushroom), "utf8"), L = (t) => t.split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const rec = L(recText), mus = L(musText), rows = [...rec.filter((r) => r.kind === "draw" && r.task === "REV"), ...mus.filter((r) => r.kind === "draw" && r.task === "REV" && (r.arm === "PLASTIC" || r.arm === "FROZEN"))];
    ok("all 36 REV records decode the same both ways (paintingFly.unpackWeights and flyDayForage.decodeWeights)", rows.length === 36 && rows.every((r) => bitEq(S.decodeWeights(r.weights), PW.unpackWeights(r.weights))));
    const W = S.weightsOf(recText, musText, NM), pick = (lines, arm, s) => lines.find((r) => r.kind === "draw" && r.task === "REV" && r.arm === arm && r.s === s);
    ok("weightsOf: 12 draws of each arm, 94 / 93 / 92 weights, each its draw record's", D.draws.every((s) => W[`RECOV-${s}`].length === NM + 3 && W[`PLASTIC-${s}`].length === NM + 2 && W[`FROZEN-${s}`].length === NM + 1
        && bitEq(W[`RECOV-${s}`], PW.unpackWeights(pick(rec, "RECOV", s).weights)) && bitEq(W[`PLASTIC-${s}`], PW.unpackWeights(pick(mus, "PLASTIC", s).weights)) && bitEq(W[`FROZEN-${s}`], PW.unpackWeights(pick(mus, "FROZEN", s).weights))));
    const one = pick(rec, "RECOV", 2), other = pick(rec, "RECOV", 3), noise = [JSON.stringify({ ...other, kind: "recheck", s: 2 }), JSON.stringify({ ...other, task: "ONE", s: 2 })].join("\n");
    ok("weightsOf reads only kind 'draw' on REV: a scripted recheck or ONE record of draw 2 is not picked", bitEq(S.weightsOf(recText + "\n" + noise + "\n", musText, NM)["RECOV-2"], PW.unpackWeights(one.weights)));
    ok("weightsOf refuses a missing draw, a second record of a draw, and a wrong count", throws(() => S.weightsOf(rec.filter((r) => !(r.kind === "draw" && r.task === "REV" && r.s === 4)).map((r) => JSON.stringify(r)).join("\n"), musText, NM), /0 REV records of RECOV draw 4/)
        && throws(() => S.weightsOf(recText + "\n" + JSON.stringify(one), musText, NM), /2 REV records of RECOV draw 2/) && throws(() => S.weightsOf(recText, musText, NM + 1), /weights, not/));
    const sha = Object.fromEntries(Object.keys(D.files).map((k) => [k, D.sha256[k]])), json = JSON.parse(fs.readFileSync(path.join(ENG, D.files.circuit), "utf8"));
    ok("kitOf refuses a file whose sha256 is not 10.2's, and takes the committed three", throws(() => S.kitOf({ circuitJson: json, recoverText: recText, mushroomText: musText, sha: { ...sha, mushroom: "0".repeat(64) } }), /flyMushroomRound\.jsonl is not the committed file/)
        && throws(() => S.kitOf({ circuitJson: json, recoverText: recText, mushroomText: musText, sha: null }), /not the committed file/) && eq(S.kitOf({ circuitJson: json, recoverText: recText, mushroomText: musText, sha }).hand, K.hand));
    ok("the runner's committedKit refuses a changed byte (a scripted read)", throws(() => RUN.committedKit({ read: (rel) => { const b = Buffer.from(fs.readFileSync(path.join(ENG, rel))); if (rel === D.files.recover) b[40] ^= 1; return b; } }), /not the committed file/)
        && eq(C.files.recover, { file: D.files.recover, sha256: D.sha256.recover }));
}

sec("4. the flies");
{
    ok("50 registered flies: four arms of 12 and the two hand rules", S.FLIES.length === 50 && S.ARMS.every((a) => S.FLIES.filter((f) => S.armOf(f) === a).length === (a.startsWith("HAND") ? 1 : 12)) && S.armOf("RECOVOFF-3") === "RECOVOFF" && S.armOf("HAND_B") === "HAND_B");
    const isR = (f) => f instanceof MRF.MushroomRecoverFly, P = (f) => f.getParams();
    ok("RECOV-s: the recovery fly on its committed weights", D.draws.every((s) => { const f = S.flyOf(`RECOV-${s}`, K); return isR(f) && f.plastic && bitEq(P(f), K.weights[`RECOV-${s}`]); }));
    ok("RECOVOFF-s: the same weights with p_b 0 (flyMushroomRecover.recoveryOff's), and no recovery", D.draws.every((s) => { const f = S.flyOf(`RECOVOFF-${s}`, K), w = Float32Array.from(K.weights[`RECOV-${s}`]); w[NM + 2] = 0;
        return isR(f) && bitEq(P(f), w) && bitEq(P(f), RV.recoveryOff(s, K.weights[`RECOV-${s}`]).getParams()) && f.recovery() === 0 && (s === 1 || s === 6 || !bitEq(P(f), K.weights[`RECOV-${s}`])); }));
    ok("PLASTIC-s and FROZEN-s: the mushroom fly, plastic and not, on their committed weights", D.draws.every((s) => { const p = S.flyOf(`PLASTIC-${s}`, K), z = S.flyOf(`FROZEN-${s}`, K); return p instanceof MF.MushroomFly && !isR(p) && p.plastic && bitEq(P(p), K.weights[`PLASTIC-${s}`]) && !z.plastic && bitEq(P(z), K.weights[`FROZEN-${s}`]) && z.rate() === 0; }));
    const h = S.flyOf("HAND", K), hb = S.flyOf("HAND_B", K);
    ok("HAND is the plastic mushroom fly on the hand rule; HAND_B the recovery fly with a recovery of 0.1", !isR(h) && h.plastic && bitEq(P(h), Float32Array.from(M.HAND)) && isR(hb) && bitEq(P(hb), Float32Array.from(RV.HAND_B)) && hb.recovery() === 0.1);
    const b = D.draws.map((s) => S.flyOf(`RECOV-${s}`, K).recovery()), pos = b.filter((x) => x > 0);
    ok("RECOV's recovery rates (10.1): draws 1 and 6 at 0, the other ten 0.062 to 0.108, draw 9 0.079", b[0] === 0 && b[5] === 0 && pos.length === 10 && Math.min(...pos) > 0.062 && Math.min(...pos) < 0.063 && Math.max(...pos) > 0.107 && Math.max(...pos) < 0.108 && b[8].toFixed(3) === "0.079", b.map((x) => x.toFixed(3)).join(" "));
    ok("an unknown fly and missing weights are refused", throws(() => S.flyOf("RECOV-13", K), /no committed weights for RECOV-13/) && throws(() => S.flyOf("RECOVOFF-13", K), /no committed weights for RECOV-13/) && throws(() => S.flyOf("BOGUS", K), /no fly BOGUS/));
    const a = S.flyOf("RECOV-9", K); S.runDay({ seed: TRY[0], fly: a, order: "alt", nk: NK });
    ok("a fly is fresh each time: a used fly's next day equals a fresh fly's (the day's start resets it)", dayEq(S.runDay({ seed: TRY[1], fly: a, order: "alt", nk: NK }), S.runDay({ seed: TRY[1], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK })));
}

sec("5. the coin order is odorEnv's life, bit for bit (S1's machinery), on try-out lives");
{
    let same = 0, total = 0;
    for (const fly of S.FLIES) for (const seed of TRY.slice(0, 6)) { total++; if (dayEq(S.runDay({ seed, fly: S.flyOf(fly, K), order: "coin", nk: NK }), S.runOdorEnv({ seed, fly: S.flyOf(fly, K), nk: NK }), ["t", "flower", "bad", "drive", "go", "us"])) same++; }
    ok(`all 50 flies on 6 try-out lives: flowers, bad, drives, decisions, outcomes and the return equal`, same === total, `${same}/${total}`);
    const m = (fly) => { let s = 0; for (const seed of TRY) s += S.runOdorEnv({ seed, fly: S.flyOf(fly, K), nk: NK }).ret; return s / TRY.length; };
    ok("odorEnv's own audit (flyMushroom.auditScore, task REV) gives runOdorEnv's mean return: RECOV-9, PLASTIC-1, HAND_B on the 20 try-out lives", ["RECOV-9", "PLASTIC-1", "HAND_B"].every((f) => Object.is(M.auditScore(S.flyOf(f, K), "REV", TRY), m(f))));
    const all = { act: () => [1] }, none = { act: () => [-1] };
    ok("a fly that lands on everything and one that lands on nothing: the coin order equals odorEnv too", [all, none].every((f) => TRY.slice(0, 4).every((seed) => dayEq(S.runDay({ seed, fly: f, order: "coin", nk: NK }), S.runOdorEnv({ seed, fly: f, nk: NK }), ["t", "flower", "bad", "drive", "go", "us"]))));
    const e = S.runOdorEnv({ seed: TRY[2], fly: all, nk: NK });
    ok("odorEnv's REV: landing on everything scores the good visits less the bad, over 15", Object.is(e.ret, e.visits.reduce((s, v) => s + (v.bad ? -1 : 1) / 15, 0)) && e.visits.every((v) => v.us === (v.bad ? -1 : 1)));
}

sec("6. the alternating order: from odorEnv's first flower, always the other; every draw shared with the coin order");
{
    let alt = true, shared = true, differ = true, ends = true, firsts = true;
    for (const fly of ["RECOV-9", "PLASTIC-1"]) for (const seed of TRY.slice(0, 8)) {
        const a = play(seed, S.flyOf(fly, K), "alt"), c = play(seed, S.flyOf(fly, K), "coin"), fa = S.flowersOf(a.day), fc = S.flowersOf(c.day);
        if (!alternates(fa, fc)) alt = false;
        if (a.day.bad !== c.day.bad || a.day.visits[0].flower !== c.day.visits[0].flower) firsts = false;
        a.xs.forEach((x, t) => { if (fa[t] === fc[t] && !eq(x, c.xs[t])) shared = false; if (fa[t] !== fc[t] && eq(x, c.xs[t])) differ = false; });
        if (a.life.r() !== c.life.r()) ends = false;
    }
    ok("the world's flowers alternate from odorEnv's first", alt && firsts);
    ok("on a visit where both orders are at the same flower, the same cells fire; at the other flower, others do", shared && differ);
    ok("both orders use the stream to the same place (the next draw after the day is the same)", ends);
    ok("a day's flowers do not depend on the fly (alternating and coin)", ["alt", "coin"].every((order) => eq(S.flowersOf(S.runDay({ seed: TRY[3], fly: { act: () => [1] }, order, nk: NK })), S.flowersOf(S.runDay({ seed: TRY[3], fly: { act: () => [-1] }, order, nk: NK })))));
}

sec("7. the walk (10.2): smell on entering the radius, land at the centre, 50 ticks fed, punished and turned-away flies leave at once, the swap, the end");
{
    const F = D.flowers, R2 = D.radius * D.radius, d2 = (p, c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    let smell = true, land = true, fed = true, punished = true, away = true, steps = true, swap = true, end = true, kinds = new Set();
    for (const fly of ["RECOV-9", "PLASTIC-2", "HAND_B"]) for (const seed of TRY.slice(0, 5)) {
        const { pos, day } = play(seed, S.flyOf(fly, K), "alt"), Pt = (k) => pos[k];
        for (const v of day.visits) {
            const c = F[v.flower];
            if (!(d2(Pt(v.tick), c) <= R2 && d2(Pt(v.tick - 1), c) > R2)) smell = false;
            if (v.go) {
                if (!(Pt(v.landTick)[0] === c[0] && Pt(v.landTick)[1] === c[1]) || v.landTick <= v.tick) land = false;
                if (v.us === 1) { kinds.add("fed"); for (let k = v.landTick; k <= v.landTick + D.feedTicks; k++) if (Pt(k)[0] !== c[0] || Pt(k)[1] !== c[1]) fed = false; if (v.t < 29 && len(Pt(v.landTick + D.feedTicks), Pt(v.landTick + D.feedTicks + 1)) === 0) fed = false; }
                else { kinds.add("punished"); if (v.t < 29 && len(Pt(v.landTick), Pt(v.landTick + 1)) === 0) punished = false; }
            } else { kinds.add("away"); if (v.t < 29 && len(Pt(v.tick), Pt(v.tick + 1)) === 0) away = false; }
            if (v.bad !== S.badAt(v.flower, day.bad, v.t)) swap = false;
        }
        for (let k = 1; k < pos.length; k++) { const s = len(pos[k - 1], pos[k]); if (s > D.stepCm + 1e-12) steps = false; }
        const last = day.visits[29];
        if (day.visits.length !== 30 || day.ticks !== (last.go ? (last.us === 1 ? last.landTick + D.feedTicks : last.landTick) : last.tick) || pos.length !== day.ticks + 1) end = false;
    }
    ok("every visit's smell comes on the first tick within the flower's radius", smell);
    ok("a fly that lands reaches the flower's centre exactly, after it smelled", land);
    ok("fed, it stays 50 ticks at the centre and then leaves", fed);
    ok("punished, it leaves on the next tick; turned away, it leaves on the next tick", punished && away && kinds.has("fed") && kinds.has("punished") && kinds.has("away"), [...kinds].join(", "));
    ok("no tick moves it more than 0.02 cm", steps);
    ok("the meanings swap from the 16th visit (odorEnv's REV)", swap && S.badAt(0, 0, 14) === true && S.badAt(0, 0, 15) === false && S.badAt(1, 0, 15) === true && S.badAt(1, 1, 14) === true && S.badAt(1, 1, 15) === false);
    ok("the day ends after the 30th visit (its feeding, its flight or its turn)", end);
    const never = S.runDay({ seed: TRY[0], fly: { act: () => [-1] }, order: "alt", nk: NK }), gaps = never.visits.slice(1).map((v, i) => v.tick - never.visits[i].tick);
    ok("from the door the first smell is on tick 123 (3.2016 cm less 0.75, at 0.02); a fly that never lands smells every 150 to 200 ticks", never.visits[0].tick === 123 && gaps.every((g) => g >= 150 && g <= 200) && never.ticks === never.visits[29].tick, `gaps ${Math.min(...gaps)}..${Math.max(...gaps)}`);
    ok("a day replays bit for bit", eq(S.runDay({ seed: TRY[4], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK }), S.runDay({ seed: TRY[4], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK })));
    ok("a finished day refuses another tick; an unknown order and a bad nk are refused", (() => { const l = new S.ForageLife({ order: "alt", nk: NK }).reset(TRY[0]); const f = { act: () => [-1] }; while (!l.done) l.advance(f); return throws(() => l.advance(f), /the day is over/); })()
        && throws(() => new S.ForageLife({ order: "random", nk: NK }), /alt or coin/) && throws(() => new S.ForageLife({ order: "alt", nk: 0 }), /nk/));
}

sec("8. the scores");
{
    const alt = "01".repeat(15), all = "1".repeat(30), odd = Array.from({ length: 30 }, (_, t) => (t % 2 ? "1" : "0")).join("");
    ok("countsOf on a scripted day: before the swap flower 0 bad; landing everywhere gives 5 of 5 of each kind in visits 6-15", eq(S.countsOf(alt, all, 0, D.windows.PRE), [5, 5, 5, 5]) && S.dOfCounts([5, 5, 5, 5]) === 0);
    ok("landing on the good flower only: D 1 before the swap, -1 after it if it keeps to the same flower", S.dOfCounts(S.countsOf(alt, odd, 0, D.windows.PRE)) === 1 && S.dOfCounts(S.countsOf(alt, odd, 0, D.windows.POST)) === -1);
    ok("D pools counts: the approach rate on good visits less that on bad ones", S.dOfCounts(S.addCounts([3, 5, 1, 5], [5, 5, 2, 5])) === 0.8 - 0.3 && eq(S.addCounts([1, 2, 3, 4], [1, 1, 1, 1]), [2, 3, 4, 5]));
    ok("bits, flowersOf, goOf", S.bits([true, false, 1, 0]) === "1010" && S.flowersOf({ visits: [{ flower: 1 }, { flower: 0 }] }) === "10" && S.goOf({ visits: [{ go: false }, { go: true }] }) === "01");
    const day = S.runDay({ seed: TRY[5], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK }), f = S.flowersOf(day);
    ok("in the world's order every window of 10 holds 5 visits to each flower (a try-out day)", [D.windows.PRE, D.windows.POST].every(([a, b]) => [...f.slice(a, b + 1)].filter((c) => c === "0").length === 5));
}

sec("9. the runner (tools/flyDayForageRun.mjs)");
{
    ok("jobsOf is fly-major", eq(RUN.jobsOf(["a", "b"], [1, 2]), [{ fly: "a", seed: 1 }, { fly: "a", seed: 2 }, { fly: "b", seed: 1 }, { fly: "b", seed: 2 }]));
    const j = RUN.runJob({ fly: "RECOV-9", seed: TRY[3] }, K);
    ok("runJob: the coin's and odorEnv's decisions, hashes and returns equal; the world's flowers alternate", j.coin.g === j.env.g && j.coin.h === j.env.h && Object.is(j.coin.ret, j.env.ret) && j.flowers.coin === j.flowers.env && alternates(j.flowers.alt, j.flowers.env)
        && /^[01]{30}$/.test(j.alt.g) && Number.isInteger(j.alt.ticks) && j.alt.ticks > 0 && /^[0-9a-f]{16}$/.test(j.coin.h));
    const day = S.runDay({ seed: TRY[3], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK }), moved = { visits: day.visits.map((v, i) => (i === 7 ? { ...v, drive: v.drive + Number.EPSILON * Math.abs(v.drive) * 4 } : v)) };
    ok("runJob's world day is runDay's (its bad flower too); driveHash is 16 hex of the drives, and one changed drive changes it", j.bad === day.bad && j.alt.g === S.goOf(day) && Object.is(j.alt.ret, day.ret) && j.alt.ticks === day.ticks && RUN.driveHash(day) !== RUN.driveHash(moved)
        && RUN.driveHash(day) === createHash("sha256").update(Buffer.from(Float64Array.from(day.visits.map((v) => v.drive)).buffer)).digest("hex").slice(0, 16));
    const r2 = RUN.runJob({ fly: "PLASTIC-1", seed: TRY[3] }, K), asm = RUN.assemble([TRY[3]], ["RECOV-9", "PLASTIC-1"], [j, { ...r2, flowers: { ...r2.flowers, alt: "1" + r2.flowers.alt.slice(1) === r2.flowers.alt ? "0" + r2.flowers.alt.slice(1) : "1" + r2.flowers.alt.slice(1) } }]);
    ok("assemble: per life the first fly's flowers; a fly whose flowers differ is marked", asm.days.length === 1 && asm.days[0].alt === j.flowers.alt && asm.days[0].bad === j.bad && asm.results[0].same === true && asm.results[1].same === false && !("flowers" in asm.results[0]));
    const card = RUN.cardOf(K, true);
    ok("the card block: the try-out's one day in full, or (not run here) the registered card lives", eq(RUN.cardLivesOf(true), [TRY[0]]) && eq(RUN.cardLivesOf(false), [D.lives[0], D.lives[1]]) && card.fly === "RECOV-9" && card.days.length === 1
        && dayEq(card.days[0], S.runDay({ seed: TRY[0], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK })) && eq(RUN.TRYOUT, { lives: [TRY[0], TRY[1]], flies: ["RECOV-9", "PLASTIC-1"] }));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyforage-")), out = path.join(dir, "t.json");
    const r = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayForageRun.mjs"), "--tryout", "--workers", "2", "--out", out], { cwd: ENG, encoding: "utf8", timeout: 300000 });
    const f = r.status === 0 ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
    ok("the try-out writes its file and prints only where it wrote", r.status === 0 && /wrote .*4 jobs \(TRYOUT/.test(r.stdout) && !/HELD|HOLDS|MISSES|VERDICT|CAME/.test(r.stdout), (r.stderr || "").slice(0, 200));
    ok("the try-out file: its two lives and flies, the committed files, recovery rates, flowers per life, the card's one day", !!f && f.round === "fly-day-stage3" && f.tryout === true && eq(f.lives, RUN.TRYOUT.lives) && eq(f.flies, RUN.TRYOUT.flies) && f.results.length === 4 && f.days.length === 2
        && f.results.every((x) => x.same) && eq(f.files, C.files) && f.recovery["RECOV-1"] === 0 && f.card.days.length === 1 && f.card.days[0].visits.length === 30);
    ok("the reader refuses the try-out file", !!f && /checks failed/i.test(AG.rows(f, null).verdict) && AG.integrity(f).includes("a TRYOUT file: not the registered experiment"));
    const u = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayForageRun.mjs")], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("without --out the runner refuses (exit 2)", u.status === 2 && /usage/.test(u.stderr));
    fs.rmSync(dir, { recursive: true, force: true });
}

sec("10. the reader (tools/flyDayStage3Agg.mjs) on scripted files");
{
    // A scripted key file: the registered lives and flies, every day's world flowers alternating; each fly's decisions from a rule of (fly, life index, visit, bad, the visit's index among its window's visits of its kind)
    const WINS = Object.values(D.windows), winOf = (t) => WINS.findIndex(([a, b]) => t >= a && t <= b);
    function synth(rule, { cardEdit = null, keyEdit = null } = {}) {
        const days = D.lives.map((seed, i) => {
            const first = i % 2, alt = Array.from({ length: 30 }, (_, t) => String((first + t) % 2)).join(""), coin = Array.from({ length: 30 }, (_, t) => String(t === 0 ? first : (i * 7 + t * 3) % 5 < 2 ? 1 : 0)).join("");
            return { seed, bad: i % 3 === 0 ? 1 : 0, alt, coin, env: coin };
        });
        const goOf = (fly, i, d, fl) => { const seen = {}; return Array.from({ length: 30 }, (_, t) => { const bad = S.badAt(Number(fl[t]), d.bad, t), k = `${winOf(t)}/${bad}`; seen[k] = (seen[k] || 0) + 1; return rule(fly, i, t, bad, seen[k] - 1) ? "1" : "0"; }).join(""); };
        const results = S.FLIES.flatMap((fly) => days.map((d, i) => ({ fly, seed: d.seed, same: true, alt: { g: goOf(fly, i, d, d.alt), ret: 0.3, ticks: 6000 }, coin: { g: goOf(fly, i, d, d.coin), ret: 0.31, h: "0123456789abcdef" }, env: { g: goOf(fly, i, d, d.coin), ret: 0.31, h: "0123456789abcdef" } })));
        const cardDays = [0, 1].map((k) => ({ seed: D.lives[k], bad: 0, visits: Array.from({ length: 30 }, (_, t) => { const flower = t % 2, bad = S.badAt(flower, 0, t), drive = (t % 3) - 0.5, go = drive > 0; return { t, flower, bad, tick: 100 + 200 * t, drive, go, us: go ? (bad ? -1 : 1) : 0 }; }), ret: 0.2, ticks: 6100 }));
        const key = { round: "fly-day-stage3", section: 10, path: "key", tryout: false, lives: [...D.lives], flies: [...S.FLIES], files: Object.fromEntries(Object.keys(D.files).map((k) => [k, { file: D.files[k], sha256: D.sha256[k] }])),
            recovery: Object.fromEntries(D.draws.map((s) => [`RECOV-${s}`, s === 1 || s === 6 ? 0 : 0.08])), days, results, card: { fly: "RECOV-9", lives: [D.lives[0], D.lives[1]], days: cardDays } };
        const card = { round: "fly-day-stage3-card", section: 10, tryout: false, fly: "RECOV-9", adapter: "scripted", software: true, lives: JSON.parse(JSON.stringify(cardDays)).map((x) => ({ ...x, early: false })), pageErrors: [] };
        if (keyEdit) keyEdit(key); if (cardEdit) cardEdit(card);
        return { key, card };
    }
    const drawOf = (fly) => Number(fly.split("-")[1]);
    const base = (fly, i, t, bad) => { const arm = S.armOf(fly); if (arm === "RECOV") return (drawOf(fly) === 1 || drawOf(fly) === 6) && t >= 15 ? false : !bad; if (arm === "RECOVOFF" || arm === "PLASTIC" || arm === "HAND") return t < 15 ? !bad : false; if (arm === "FROZEN") return true; return !bad; };
    const B = synth(base), R0 = AG.rows(B.key, B.card), say = (r) => r.lines.filter((l) => /^(S1|LEARN|RELEARN|C1|UNDO|P0|W|N|F0|H|VERDICT)/.test(l)).map((l) => l.split(" -- ")[0]).join(" | ");
    ok("a scripted run where everything holds: SUPPORTED, and every prediction came", R0.verdict === "SUPPORTED" && ["UNDO", "P0", "W", "N", "F0", "H"].every((k) => R0.lines.some((l) => l.startsWith(k + " (") && l.includes("): CAME"))), say(R0));
    ok("its numbers: RECOV 1 and 10/12, UNDO 10/12, N 10; in the coin order (its own flowers) the same", R0.A.RECOV.alt.PRE === 1 && Math.abs(R0.A.RECOV.alt.POST - 10 / 12) < 1e-15 && Math.abs(R0.undo - 10 / 12) < 1e-15 && R0.nDraws === 10 && R0.A.FROZEN.alt.PRE === 0 && R0.A.PLASTIC.alt.POST === 0
        && R0.A.RECOV.coin.PRE === 1 && Math.abs(R0.A.RECOV.coin.POST - 10 / 12) < 1e-15 && R0.A.FROZEN.coin.POST === 0 && R0.A.PLASTIC.coin.POST === 0);
    ok("without a card file: INCOMPLETE (C1 not read)", AG.rows(B.key, null).verdict === "INCOMPLETE (no card run: C1 not read)");
    const learnAt = (k) => synth((fly, i, t, bad, j) => (S.armOf(fly) === "RECOV" && t >= 5 && t <= 14 ? (!bad || j < k(i)) : base(fly, i, t, bad)));
    const L5 = learnAt((i) => (i % 2 ? 3 : 2)), L4 = learnAt(() => 3);
    ok("LEARN at exactly 0.5 HOLDS; at 0.4 it MISSES and the verdict is NOT SUPPORTED", AG.rows(L5.key, L5.card).A.RECOV.alt.PRE === 0.5 && AG.rows(L5.key, L5.card).learn === true && AG.rows(L4.key, L4.card).learn === false && AG.rows(L4.key, L4.card).verdict === "NOT SUPPORTED");
    const relAt = (lives4) => synth((fly, i, t, bad, j) => (S.armOf(fly) === "RECOV" && t >= 20 ? (!bad || j < (i < lives4 ? 4 : 3)) : base(fly, i, t, bad)));
    const E25 = AG.rows(relAt(150).key, relAt(150).card), E24 = AG.rows(relAt(151).key, relAt(151).card);
    ok("RELEARN at exactly 0.25 HOLDS; at 0.249 it MISSES and the verdict is NOT SUPPORTED", E25.A.RECOV.alt.POST === 0.25 && E25.relearn === true && E25.verdict === "SUPPORTED" && E24.relearn === false && E24.verdict === "NOT SUPPORTED", `${E25.A.RECOV.alt.POST} ${E24.A.RECOV.alt.POST}`);
    const C1x = synth(base, { cardEdit: (c) => { const v = c.lives[1].visits[12]; v.drive = v.drive + 2 ** -50; } }), C1r = AG.rows(C1x.key, C1x.card);
    ok("C1: one card drive off by 2^-50 MISSES, naming it, and the verdict is NOT SUPPORTED", C1r.c1.held === false && C1r.c1.miss.some((m) => /visit 13: drive/.test(m)) && C1r.verdict === "NOT SUPPORTED");
    const C1y = synth(base, { cardEdit: (c) => { c.lives[0].ret = c.lives[0].ret + 2 ** -50; } }), C1yr = AG.rows(C1y.key, C1y.card);
    ok("C1: a card day's return off by 2^-50 MISSES, naming it", C1yr.c1.held === false && C1yr.c1.miss.some((m) => /: the return$/.test(m)) && C1yr.verdict === "NOT SUPPORTED");
    const C1t = synth(base, { cardEdit: (c) => { c.lives[0].ticks += 1; } }), C1tr = AG.rows(C1t.key, C1t.card);
    ok("C1 is the registered fields and the return: a day's ticks differing is reported, not a miss", C1tr.c1.held === true && C1tr.c1.extra.length === 1);
    const S1x = synth(base, { keyEdit: (k) => { const r = k.results[777]; r.env = { ...r.env, g: (r.env.g[0] === "1" ? "0" : "1") + r.env.g.slice(1) }; } });
    ok("S1: one fly-day's odorEnv decisions differing means NOT WEIGHED (S1 missed)", AG.rows(S1x.key, S1x.card).verdict === "NOT WEIGHED (S1 missed)");
    const S1h = synth(base, { keyEdit: (k) => { k.results[5].env = { ...k.results[5].env, h: "fedcba9876543210" }; } }), S1f = synth(base, { keyEdit: (k) => { k.days[9].env = k.days[9].env.slice(0, 29) + (k.days[9].env[29] === "1" ? "0" : "1"); } });
    ok("S1 also misses on a drive hash or a life's flowers", AG.rows(S1h.key, S1h.card).verdict === "NOT WEIGHED (S1 missed)" && AG.rows(S1f.key, S1f.card).verdict === "NOT WEIGHED (S1 missed)");
    const bad = (edit) => AG.rows(synth(base, { keyEdit: edit }).key, B.card).verdict === "NOT WEIGHED (the checks failed)";
    ok("the key file's checks: a try-out, a wrong sha256, a missing result, a fly-day off its life's flowers, a non-alternating world, a missing recovery rate, a short card block",
        bad((k) => { k.tryout = true; }) && bad((k) => { k.files.circuit.sha256 = "0".repeat(64); }) && bad((k) => { k.results.pop(); }) && bad((k) => { k.results[3].same = false; })
        && bad((k) => { k.days[2].alt = k.days[2].alt.slice(0, 10) + k.days[2].alt[9] + k.days[2].alt.slice(11); }) && bad((k) => { delete k.recovery["RECOV-4"]; }) && bad((k) => { k.card.days.pop(); }));
    ok("the key file's checks: a world that alternates but does not start at odorEnv's first flower", bad((k) => { k.days[4].alt = k.days[4].alt.replace(/./g, (c) => (c === "0" ? "1" : "0")); }));
    ok("the key file's checks: a world whose alternation breaks early (visit 4) or late (visit 26)", bad((k) => { const a = k.days[6].alt; k.days[6].alt = a.slice(0, 3) + a[2] + a.slice(4); })
        && bad((k) => { const a = k.days[7].alt; k.days[7].alt = a.slice(0, 25) + a[24] + a.slice(26); }));
    const cb = (edit) => { const x = synth(base, { cardEdit: edit }); return AG.rows(x.key, x.card).verdict; };
    ok("the card file's checks: a try-out, another fly, a stopped day or a page error make it INCOMPLETE (C1 not read)", [(c) => { c.tryout = true; }, (c) => { c.fly = "RECOV-1"; }, (c) => { c.lives[0].early = true; }, (c) => { c.pageErrors = ["x"]; }, (c) => { c.lives[1].visits.pop(); }]
        .every((e) => cb(e) === "INCOMPLETE (the card file failed its checks: C1 not read)"));
    const L4c = synth((fly, i, t, bad, j) => (S.armOf(fly) === "RECOV" && t >= 5 && t <= 14 ? (!bad || j < 3) : base(fly, i, t, bad)), { cardEdit: (c) => { c.pageErrors = ["x"]; } });
    ok("a card file that fails its checks with LEARN missed is NOT SUPPORTED, not INCOMPLETE", AG.rows(L4c.key, L4c.card).verdict === "NOT SUPPORTED");
    const pr = (rule, k) => { const x = synth(rule); return AG.rows(x.key, x.card).lines.find((l) => l.startsWith(k + " (")); };
    ok("UNDO DID NOT COME when RECOV and RECOV-off relearn alike", /DID NOT COME/.test(pr((fly, i, t, bad) => (S.armOf(fly) === "RECOVOFF" ? !bad : base(fly, i, t, bad)), "UNDO")));
    ok("P0 DID NOT COME when PLASTIC relearns", /DID NOT COME/.test(pr((fly, i, t, bad) => (S.armOf(fly) === "PLASTIC" ? !bad : base(fly, i, t, bad)), "P0")));
    const Wx = synth(base, { keyEdit: (k) => { for (const r of k.results) if (S.armOf(r.fly) === "RECOV") r.alt.ret = 0.28; } });
    ok("W DID NOT COME when the world's return is 0.03 below the coin order's", /^W \(.*\): DID NOT COME/.test(AG.rows(Wx.key, Wx.card).lines.find((l) => l.startsWith("W ("))));
    ok("N DID NOT COME at 12 of 12", /DID NOT COME -- 12 of 12/.test(pr((fly, i, t, bad) => (S.armOf(fly) === "RECOV" ? !bad : base(fly, i, t, bad)), "N")));
    ok("F0 DID NOT COME when FROZEN prefers the good flower in visits 6-15 only, and in 21-30 only", /DID NOT COME/.test(pr((fly, i, t, bad) => (S.armOf(fly) === "FROZEN" ? (t >= 5 && t <= 14 ? !bad : true) : base(fly, i, t, bad)), "F0"))
        && /DID NOT COME/.test(pr((fly, i, t, bad) => (S.armOf(fly) === "FROZEN" ? (t >= 20 ? !bad : true) : base(fly, i, t, bad)), "F0")));
    ok("H DID NOT COME when HAND_B does not relearn", /DID NOT COME/.test(pr((fly, i, t, bad) => (fly === "HAND_B" ? t < 15 && !bad : base(fly, i, t, bad)), "H")));
    ok("the reported table names every arm, both orders, and RECOV's draws beside b", S.ARMS.every((a) => R0.lines.some((l) => l.trim().startsWith(a + " "))) && R0.lines.some((l) => /RECOV's draws, D in visits 21-30 \(world\) beside its recovery rate b: 1: 0\.000 \(b 0\.000\)/.test(l)));
    ok("verdictOf: the four outcomes", AG.verdictOf({ s1: false }) === "NOT WEIGHED (S1 missed)" && AG.verdictOf({ s1: true, learn: true, relearn: true, c1: null }) === "INCOMPLETE (no card run: C1 not read)"
        && AG.verdictOf({ s1: true, learn: true, relearn: false, c1: null }) === "NOT SUPPORTED" && AG.verdictOf({ s1: true, learn: true, relearn: true, c1: { held: false } }) === "NOT SUPPORTED" && AG.verdictOf({ s1: true, learn: true, relearn: true, c1: { held: true } }) === "SUPPORTED");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "flyforage-")), kf = path.join(dir, "k.json"), cf = path.join(dir, "c.json");
    fs.writeFileSync(kf, JSON.stringify(B.key)); fs.writeFileSync(cf, JSON.stringify(B.card));
    const cli = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayStage3Agg.mjs"), kf, cf], { cwd: ENG, encoding: "utf8", timeout: 120000 }), none = spawnSync(process.execPath, [path.join(ENG, "tools", "flyDayStage3Agg.mjs")], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the reader's command prints the rows and the verdict; without a file it refuses (exit 2)", cli.status === 0 && /VERDICT: SUPPORTED/.test(cli.stdout) && none.status === 2);
    fs.rmSync(dir, { recursive: true, force: true });
}

sec("11. the page's half in node (brain/flyDayForagePage.mjs): scripted fetches, a stand-in 2D context");
{
    const fetchBytes = async (u) => { const b = fs.readFileSync(path.join(ENG, u.replace(/^\//, ""))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
    const digest = async (b) => createHash("sha256").update(Buffer.from(b)).digest("hex"), asked = [];
    const K2 = await PG.loadKit({ fetchBytes: async (u) => { asked.push(u); return fetchBytes(u); }, digest });
    ok("loadKit fetches the three committed files from the origin and builds the same kit", eq(asked, Object.values(D.files).map((f) => "/" + f)) && eq(K2.circuit.edges, K.circuit.edges) && eq(K2.teach, K.teach) && eq(K2.hand, K.hand) && Object.keys(K.weights).every((k) => bitEq(K2.weights[k], K.weights[k])));
    ok("loadKit refuses a file whose digest is not 10.2's", await rejects(() => PG.loadKit({ fetchBytes, digest: async () => "0".repeat(64) }), /not the committed file/));
    ok("sha256Hex through crypto.subtle is node's sha256", (await PG.sha256Hex(new TextEncoder().encode("forage"), globalThis.crypto.subtle)) === createHash("sha256").update("forage").digest("hex"));
    const quick = async () => {};
    const r = await PG.forageActOnPage({ kit: K, lives: [TRY[4], TRY[5]], yieldNow: quick });
    ok("forageActOnPage plays RECOV-9 by default and gives runDay's days (every visit, the return, the ticks)", r.fly === "RECOV-9" && r.lives.length === 2 && r.lives.every((x, i) => { const y = S.runDay({ seed: [TRY[4], TRY[5]][i], fly: S.flyOf("RECOV-9", K), order: "alt", nk: NK }); return x.early === false && dayEq(x, y) && x.ticks === y.ticks && x.seed === y.seed; }));
    const counter = { n: 0 }, ctx = (w, h) => new Proxy({ canvas: { width: w, height: h } }, { get: (t, k) => (k in t ? t[k] : () => { counter.n++; }), set: (t, k, v) => { t[k] = v; return true; } });
    const cv = (w, h) => ({ width: w, height: h, getContext: () => ctx(w, h) }), canvases = { world: cv(480, 270), eye: cv(480, 270), gf: cv(480, 120) };
    let yields = 0;
    const r2 = await PG.forageActOnPage({ kit: K, fly: "PLASTIC-3", lives: [TRY[6]], canvases, every: 50, yieldNow: async () => { yields++; } });
    ok("with canvases the three pictures are drawn, the day is the same, and without a pace it yields every `every` ticks", counter.n > 1000 && dayEq(r2.lives[0], S.runDay({ seed: TRY[6], fly: S.flyOf("PLASTIC-3", K), order: "alt", nk: NK })) && yields === Math.floor(r2.lives[0].ticks / 50), `${counter.n} calls, ${yields} yields`);
    let paced = 0, y2 = 0;
    const r3 = await PG.forageActOnPage({ kit: K, lives: [TRY[7]], pace: async () => { paced++; }, yieldNow: async () => { y2++; } });
    ok("with a pace it is awaited once a tick and nothing else yields", paced === r3.lives[0].ticks && y2 === 0);
    let ticks = 0;
    const r4 = await PG.forageActOnPage({ kit: K, lives: [TRY[8]], stop: () => ++ticks > 500, yieldNow: quick });
    ok("Stop ends the day early: no return, its ticks so far", r4.lives[0].early === true && r4.lives[0].ret === null && r4.lives[0].ticks === 500 && r4.lives[0].visits.length >= 2);
    ok("registeredCardLives: lives k 0 and 1", eq(PG.registeredCardLives(), [D.lives[0], D.lives[1]]));
}

sec("12. the command: tools/ship/flyDay.mjs --stage 3 (a scripted page)");
{
    const ro = X.readOptions;
    ok("--stage 3 is read; a lead and a size are refused; no stage 9", ro({ "--out": "o", "--stage": "3" }).ok && ro({ "--out": "o", "--stage": "3" }).opts.stage === "3" && !ro({ "--out": "o", "--stage": "3", "--lead": "sky" }).ok && !ro({ "--out": "o", "--stage": "3", "--size": "64" }).ok && !ro({ "--out": "o", "--stage": "9" }).ok);
    ok("lives3Of: the try-out's one day, or the registered card lives", eq(X.lives3Of(true), [TRY[0]]) && eq(X.lives3Of(false), [D.lives[0], D.lives[1]]));
    ok("the page script loads the kit and plays the act with the fly and the lives it is given", X.PAGE_SCRIPT_3.includes('await import("/brain/flyDayForagePage.mjs")') && X.PAGE_SCRIPT_3.includes("const kit = await P.loadKit();") && X.PAGE_SCRIPT_3.includes("P.forageActOnPage({ kit, fly: a.fly, lives: a.lives, canvases:"));
    let got = null;
    const page = { fly: "RECOV-9", lives: [{ seed: D.lives[0], early: false }, { seed: D.lives[1], early: false }] };
    const kit = (rr) => ({ runPage: async (o) => { got = o; return rr; } });
    const q = await X.runDay3({ kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: page, errs: [] }, pageErrors: [] }) });
    ok("runDay3: the registered card fly and lives go to the page; the record is stage 3's card round", !!got && eq(got.args, { fly: "RECOV-9", lives: [D.lives[0], D.lives[1]] }) && got.script === X.PAGE_SCRIPT_3 && q.round === "fly-day-stage3-card" && q.section === 10 && q.tryout === false && q.fly === "RECOV-9" && q.lives.length === 2 && q.software === true && eq(q.registration, S.REGISTRATION));
    const qt = await X.runDay3({ tryout: true, kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: { fly: "RECOV-9", lives: [{ seed: TRY[0], early: false }] }, errs: [] }, pageErrors: [] }) });
    ok("runDay3 --tryout: the try-out's one day goes to the page, and the record says it is a try-out", eq(got.args, { fly: "RECOV-9", lives: [TRY[0]] }) && qt.tryout === true && qt.lives.length === 1);
    const sk = await X.runDay3({ kit: kit({ skipped: true, reason: "none here" }) }), fl = await X.runDay3({ kit: kit({ ok: false, reason: "broke" }) });
    ok("a page that cannot run is skipped or failed, not written", sk.skipped === true && fl.failed === true && /broke/.test(fl.reason));
    let wrote = null; const outs = [];
    const code = await X.main(["--stage", "3", "--out", "o.json"], { out: (l) => outs.push(l), err: () => {}, writeFile: (p, s) => { wrote = [p, s]; }, kit: kit({ ok: true, adapter: { vendor: "scripted" }, software: true, result: { r: page, errs: [] }, pageErrors: [] }) });
    ok("main writes the file and prints only where it wrote", code === 0 && !!wrote && wrote[0] === "o.json" && JSON.parse(wrote[1]).round === "fly-day-stage3-card" && outs.length === 1 && /wrote o\.json: 2 card days, stage 3, adapter SOFTWARE/.test(outs[0]));
    const c2 = await X.main(["--stage", "3", "--size", "64", "--out", "o.json"], { out: () => {}, err: () => {}, writeFile: () => {}, kit: {} });
    ok("main refuses --size with stage 3 (exit 2)", c2 === 2);
}

sec("13. fly-day.html's forage act (its text)");
{
    const html = fs.readFileSync(path.join(ENG, "fly-day.html"), "utf8");
    ok("the act switch offers forage (stage 3) with its controls: the fly and a registered day 0 to 199", html.includes('<option value="forage">forage (stage 3)</option>') && html.includes('<span id="forageControls" style="display:none">') && html.includes('<select id="forageFly"></select>') && html.includes('<input id="forageLife" type="number" min="0" max="199" value="0">'));
    ok("it imports the forage page and module and plays and measures through them", html.includes('import * as P3 from "/brain/flyDayForagePage.mjs";') && html.includes('import * as S3 from "/brain/flyDayForage.mjs";') && html.includes("P3.forageActOnPage({ kit, fly, lives: [seed], canvases, pace, stop: () => stopped })")
        && html.includes("P3.forageActOnPage({ kit, canvases, onLife:") && html.includes("forageKit = await P3.loadKit();") && html.includes("seed = S3.DAY_FORAGE.lives[k]"));
    ok("Stop is live for the orient and forage acts; the fly list starts with the card fly; the act's text and measure name are there", html.includes('el("stop").disabled = !on || el("act").value === "threat";') && html.includes("for (const name of [S3.DAY_FORAGE.card.fly, ...S3.FLIES.filter((n) => n !== S3.DAY_FORAGE.card.fly)])")
        && html.includes('forage: ["The two flowers, from above", "The mushroom body", "The day\'s visits", "Measure the 2 card days"]') && html.includes('el("forageControls").style.display = a === "forage" ? "" : "none"; el("forageText").style.display = a === "forage" ? "" : "none";'));
    ok("the page says which parts are stand-ins", html.includes("the smell has no plume: these are stand-ins, not fly circuits"));
}

sec("14. the pictures (brain/flyDayForageShow.mjs) on a stand-in context, at the edges of a day");
{
    let calls = 0, threw = null;
    const ctx = (w, h) => new Proxy({ canvas: { width: w, height: h } }, { get: (t, k) => (k in t ? t[k] : () => { calls++; }), set: (t, k, v) => { t[k] = v; return true; } });
    try {
        SH.drawForageTop(ctx(480, 270), { trail: [], x: 0, y: 0, hx: 0, hy: 1, bad: 1, t: 0, flower: 0, phase: "walk", ev: null });
        SH.drawForageTop(ctx(480, 270), { trail: [[0, 0], [1, 1]], x: 2.5, y: 2, hx: 1, hy: 0, bad: 0, t: 30, flower: 1, phase: "done", ev: { kind: "land", us: -1, go: true } });
        SH.drawMushroom(ctx(480, 270), { resp: null, fam: S.familiesOf(K.teach), drive: NaN, go: false, ev: null });
        SH.drawMushroom(ctx(480, 270), { resp: new Float64Array(NM).fill(1.2), fam: S.familiesOf(K.teach), drive: 0.5, go: true, ev: { kind: "land", us: 1 } });
        SH.drawVisits(ctx(480, 120), { visits: [], t: 0 });
        SH.drawVisits(ctx(480, 120), { visits: S.runDay({ seed: TRY[9], fly: S.flyOf("HAND", K), order: "alt", nk: NK }).visits, t: 30 });
    } catch (e) { threw = e; }
    ok("the three pictures draw at a day's start and end, with no smell yet and with every visit, without throwing", !threw && calls > 200, threw ? String(threw.message) : `${calls} calls`);
    ok("the pictures' colours: two flowers, the bad ring, PPL1 and PAM", SH.SHOW.flower.length === 2 && /^#/.test(SH.SHOW.bad) && /^#/.test(SH.SHOW.ppl1) && /^#/.test(SH.SHOW.pam));
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
