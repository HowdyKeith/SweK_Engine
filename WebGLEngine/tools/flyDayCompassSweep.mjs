// WebGLEngine/tools/flyDayCompassSweep.mjs -- the sabotage sweep of tools/ship/flyDayCompass-selfcheck.mjs (A Day in the Life, stage 2, brain/FLY_DAY_DEMO_WIP.md section 9). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn the gate red.   node tools/flyDayCompassSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)]
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayCompass-selfcheck.mjs");
const W = "brain/flyDayCompass.mjs", RUN = "tools/flyDayOrientRun.mjs", AG = "tools/flyDayStage2Agg.mjs", CMD = "tools/ship/flyDay.mjs", PG = "brain/flyDayOrientPage.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // the world, the ring view and the life
    [W, "stepCm: 0.02, tickMs: 10", "stepCm: 0.025, tickMs: 10"],
    [W, "elevDeg: Object.freeze([10, 25])", "elevDeg: Object.freeze([10, 20])"],
    [W, "dist: Object.freeze({ far: 300, near: 20 })", "dist: Object.freeze({ far: 300, near: 30 })"],
    [W, "band: Object.freeze({ elLo: 1, elHi: 89, pix: 1, ss: 4, margin: 0.5 })", "band: Object.freeze({ elLo: 1, elHi: 89, pix: 1, ss: 3, margin: 0.5 })"],
    [W, "(_, k) => 520000001 + 7919 * k)", "(_, k) => 520000001 + 7919 * (k + 1))"],
    [W, "c1: 0.05, c1Full: 1e-9", "c1: 0.06, c1Full: 1e-9"],
    [W, "card: Object.freeze({ size: 256, lives: Object.freeze([0, 1])", "card: Object.freeze({ size: 256, lives: Object.freeze([0, 2])"],
    [W, "export const L_SKY_CARD = f32(V.lumaOf(f32(V.FIELD.sky[0] / 255), f32(V.FIELD.sky[1] / 255), f32(V.FIELD.sky[2] / 255)));", "export const L_SKY_CARD = L_SKY;"],
    [W, "alpha = Math.acos(1 - m.s * k0)", "alpha = Math.acos(1 - m.s * m.s * k0)"],
    [W, "-Math.cos(e) * Math.sin(m.az)]", "Math.cos(e) * Math.sin(m.az)]"],
    [W, "r: D * Math.sin(alpha)", "r: D * Math.tan(alpha)"],
    [W, "d[2] - k * life.y]", "d[2] + k * life.y]"],
    [W, "forward: [Math.cos(life.th), 0, -Math.sin(life.th)]", "forward: [Math.cos(life.th), 0, Math.sin(life.th)]"],
    [W, "export const colEgo = (c) => -colAzDeg(c) * DEG;", "export const colEgo = (c) => colAzDeg(c) * DEG;"],
    [W, "x = ce * AZS[qa], y = -ce * AZS[qa + 1], z = se;", "x = ce * AZS[qa], y = ce * AZS[qa + 1], z = se;"],
    [W, "ELS[q + 2] = Math.cos(el) * (BAND.pix * DEG) ** 2 / (SS * SS);", "ELS[q + 2] = (BAND.pix * DEG) ** 2 / (SS * SS);"],
    [W, "const mask = new Uint8Array(NCOL * NROW), m = BAND.margin;", "const mask = new Uint8Array(NCOL * NROW), m = 0;"],
    [W, "if (!(d > L.r)) { mask.fill(1); continue; }", "if (!(d > L.r)) continue;"],
    [W, "const c = ((k % NCOL) + NCOL) % NCOL;", "const c = Math.min(NCOL - 1, Math.max(0, k));"],
    [W, "for (let j = 0; j < NR; j++) out[j] /= NORM;", "for (let j = 0; j < NR; j++) out[j] /= OMEGA_REF;"],
    [W, "b = Fc[face], k = 3 * (j * N + i);", "b = Fc[face], k = 3 * (i * N + j);"],
    [W, "cubeLumaSampler(cube), L_SKY_CARD,", "cubeLumaSampler(cube), L_SKY,"],
    [W, "Math.exp(KR * (Math.cos(wrap(m.az - th) - PREF[j]) - 1))", "Math.exp(KR * (Math.cos(wrap(th - m.az) - PREF[j]) - 1))"],
    [W, "if (this.t === ORIENT_TO) this.orient = this.ret * ORIENT_SCALE;", "if (this.t === ORIENT_TO + 1) this.orient = this.ret * ORIENT_SCALE;"],
    [W, "const ORIENT_SCALE = (LIFE_STEPS - SCORE_FROM) / (ORIENT_TO - ORIENT_FROM);", "const ORIENT_SCALE = 1;"],
    [W, "if (k >= ORIENT_FROM && k < ORIENT_TO) { const e = wrap(h.phi - env.th);", "if (k >= ORIENT_FROM && k <= ORIENT_TO) { const e = wrap(h.phi - env.th);"],
    [W, "        if (told) h.phi = life.th;\n        const k = life.t, r = life.advance(h.act(o));", "        const k = life.t, r = life.advance(h.act(o));"],
    [W, "if (stop && stop()) { early = true; break; }", "if (stop && stop()) { break; }"],
    [W, "return new Float32Array(u.buffer);", "return new Float32Array(u.buffer).map((x) => x * 1.0001);"],
    [W, "setParams(Float32Array.from(DAY_ORIENT.hand))", "setParams(Float32Array.from([1, 0, 0.5]))"],
    [W, "new CompassFly({ edges: REAL, plastic: false }).setParams(Float32Array.from([0]))", "new CompassFly({ edges: REAL, plastic: false }).setParams(Float32Array.from([1]))"],
    [W, "export const toldOf = (name) => name === \"TOLD\";", "export const toldOf = (name) => name === \"OFF\";"],
    // the runner
    [RUN, "if (compass.sha256 !== PF.COMPASS_SHA256)", "if (false)"],
    [RUN, "out.abstract = W.abstractLife(W.flyOf(fly, w), seed, { told });", "out.abstract = W.abstractLife(W.flyOf(fly, w), seed);"],
    [RUN, "for (const arm of W.DAY_ORIENT.arms) { const key", "for (const arm of [\"far\", \"far\"]) { const key"],
    [RUN, "f = W.formulaRing(life.marks, life.th);", "f = W.formulaRing(life.marks, life.th + 0.01);"],
    [RUN, "results = jobs.map((j) => byKey.get(j.fly + \"/\" + j.seed) || null);", "results = parts.flat();"],
    [RUN, "path: \"key\", tryout, lives, flies,", "path: \"key\", tryout: false, lives, flies,"],
    [RUN, "lives: Object.freeze([610000001, 610007920])", "lives: Object.freeze([520000001, 610007920])"],
    // the reader
    [AG, "if (key.tryout !== false) bad.push(", "if (false) bad.push("],
    [AG, "if (JSON.stringify(key.lives) !== JSON.stringify(W.DAY_ORIENT.lives))", "if (key.lives.length !== 100)"],
    [AG, "if (W.toldOf(r.fly) || r.fly === \"OFF\") for (const arm of W.DAY_ORIENT.arms) pair(r, arm);", "if (W.toldOf(r.fly)) for (const arm of W.DAY_ORIENT.arms) pair(r, arm);"],
    [AG, "o.held = o.world >= o.abstract - b.delta;", "o.held = o.world >= o.abstract - 2 * b.delta;"],
    [AG, "h.held = h.world >= h.abstract - b.delta;", "h.held = h.world >= h.abstract - b.delta - 0.001;"],
    [AG, "r3.held = r3.world >= b.r3;", "r3.held = r3.abstract >= b.r3;"],
    [AG, "const r3 = { world: medianOf(P.map((r) => r[arm].home))", "const r3 = { world: mean(P.map((r) => r[arm].home))"],
    [AG, "c1.held = c1.median <= b.c1 && c1.fullMax <= b.c1Full;", "c1.held = c1.median <= b.c1;"],
    [AG, "const c1 = { median: medianOf(err),", "const c1 = { median: Math.max(...err),"],
    [AG, "t.state = t.software ? \"NOT READ\" :", "t.state ="],
    [AG, "t.median <= b.tMedian && t.p95 <= b.tP95 ? \"HELD\"", "t.median <= b.tMedian ? \"HELD\""],
    [AG, "if (!far.O.held || !far.R.held || !far.R3.held || (c1 && !c1.held)) return \"NOT SUPPORTED\";", "if (!far.O.held || !far.R.held || (c1 && !c1.held)) return \"NOT SUPPORTED\";"],
    [AG, "if (t.state === \"HELD\") return \"SUPPORTED\";", "if (t.state !== \"MISSED\") return \"SUPPORTED\";"],
    [AG, "const came = !near.O.held || !near.R.held;", "const came = !near.O.held;"],
    [AG, "if (JSON.stringify(lives.map((x) => x && x.seed)) !== JSON.stringify(want))", "if (lives.length !== want.length)"],
    [AG, "x.full.some((f, i) => !f || f.t !== i * STAGE2.every || !fin(f.diff))", "x.full.some((f) => !f || !fin(f.diff))"],
    // the command
    [CMD, "{ lives: [610000001], ticks: 30 }", "{ lives: [610000001], ticks: 300 }"],
    [CMD, "weights = K.weights()[`PLASTIC-${L.draw}`]", "weights = K.weights()[`PLASTIC-2`]"],
    [CMD, "if (stage === \"2\" && lead !== null) return bad(", "if (false) return bad("],
    [CMD, "a.size, ticks: a.ticks,", "a.size, ticks: null,"],
    [CMD, "    if (o.opts.stage === \"2\") {\n", "    if (o.opts.stage === \"9\") {\n"],
    // the page's loop and the page
    [PG, "ring = W.cardRing(cube, P, lands), viewMs = now() - t0;", "ring = W.cardRing(cube, P, lands), kk = check ? key(P) : null, viewMs = now() - t0;"],
    [PG, "if (life.t % every === 0)", "if (life.t % every === 1)"],
    [PG, "finally { try { sc.destroy(); } catch", "finally { try { } catch"],
    [PG, "W.DAY_ORIENT.card.lives.map((k) => W.DAY_ORIENT.lives[k])", "W.DAY_ORIENT.card.lives.map((k) => W.DAY_ORIENT.lives[k + 1])"],
    [PG, "x.arm === \"PLASTIC\" && x.s === s);", "x.arm === \"PLASTIC\" && x.s === s + 1);"],
    [PG, "const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1]", "const bg = [0, 0, 0, 1]"],
    [HTML, "seed = W.DAY_ORIENT.lives[k]", "seed = 610000001 + k"],
    [HTML, "device, weights: weights[\"PLASTIC-1\"], canvases, onLife", "device, weights: weights[\"PLASTIC-2\"], canvases, onLife"],   // the text follows stage 8's edit (section 16.7: the CPU's measure has the same words, without the device)
];
const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",").map(Number)) : null;
let green = 0, missing = 0, ran = 0;
MUTANTS.forEach(([rel, from, to], i) => {
    if (only && !only.has(i + 1)) return;
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, to));
    try {
        const r = spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 300000 }), red = r.status !== 0;
        if (!red) green++;
        console.log(`  M${i + 1}  ${red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${(r.stdout.split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)` : `\n${ran - green - missing}/${ran} mutants red; ${green} green, ${missing} do not apply${only ? ` (only ${[...only].join(", ")} of ${MUTANTS.length})` : ""}`);
process.exit(green || missing ? 1 : 0);
