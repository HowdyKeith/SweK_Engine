// WebGLEngine/tools/flyDayForageSweep.mjs -- the sabotage sweep of tools/ship/flyDayForage-selfcheck.mjs (A Day in the Life, stage 3, brain/FLY_DAY_DEMO_WIP.md section 10). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn the gate red.   node tools/flyDayForageSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)]
// No mutant here makes the gate run a registered life: the try-out seeds' mutant shifts them along their own sequence, and the runner's and the command's mutants leave the try-out's lives alone.
// (Said in FLY_DAY_DEMO_WIP 10.7: the first full sweep's M6 set the try-out seeds to the registered lives, so under it the gate ran registered days in memory; nothing of them was printed or kept.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayForage-selfcheck.mjs");
const S = "brain/flyDayForage.mjs", RUN = "tools/flyDayForageRun.mjs", AG = "tools/flyDayStage3Agg.mjs", CMD = "tools/ship/flyDay.mjs", PG = "brain/flyDayForagePage.mjs", SH = "brain/flyDayForageShow.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // the registered constants
    [S, "stepCm: 0.02, tickMs: 10", "stepCm: 0.025, tickMs: 10"],
    [S, "Object.freeze([2.5, 2])]), radius", "Object.freeze([2.5, 2.5])]), radius"],
    [S, "radius: 0.75, feedTicks", "radius: 0.8, feedTicks"],
    [S, "feedTicks: 50,", "feedTicks: 49,"],
    [S, "(_, k) => 530000001 + 7919 * k)", "(_, k) => 530000001 + 7919 * (k + 1))"],
    [S, "(_, k) => 630000001 + 7919 * k)", "(_, k) => 630000001 + 7919 * (k + 1))"],
    [S, "PRE: Object.freeze([5, 14])", "PRE: Object.freeze([5, 15])"],
    [S, "learn: 0.5, relearn: 0.25", "learn: 0.5, relearn: 0.2"],
    [S, "nPost: 0.1, nCount: 10", "nPost: 0.1, nCount: 12"],
    [S, "fly: \"RECOV-9\" })", "fly: \"RECOV-8\" })"],
    [S, "faea08eba\"", "faea08ebb\""],
    // the circuit, the teachers, the hand rules, the weights
    [S, "C[i].type.startsWith(\"PPL1\") ? 1 : C[i].type.startsWith(\"PAM\") ? 2 : 0", "C[i].type.startsWith(\"PPL1\") ? 2 : C[i].type.startsWith(\"PAM\") ? 1 : 0"],
    [S, "Object.freeze([Math.floor(k / 1000), k % 1000, n])", "Object.freeze([Math.floor(k / 1000), k % 1000, n + 1])"],
    [S, "Object.freeze(s ? [t[1] / s, t[2] / s] : [0, 0])", "Object.freeze(s ? [t[2] / s, t[1] / s] : [0, 0])"],
    [S, "w[circuit.nm + 1] = 2;", "w[circuit.nm + 1] = 1;"],
    [S, "[...hand, 0.1 / B_SCALE]", "[...hand, 0.1]"],
    [S, "(p > f ? 1 : f > p ? 2 : 0)", "(p > f ? 2 : f > p ? 1 : 0)"],
    [S, "u[i] = bin.charCodeAt(i);", "u[i] = bin.charCodeAt(i) & 0xfe;"],
    [S, "x.kind === \"draw\" && x.task === \"REV\" && x.arm === arm && x.s === s", "x.kind === \"draw\" && x.arm === arm && x.s === s"],
    [S, "if (!sha || sha[k] !== DAY_FORAGE.sha256[k])", "if (!sha)"],
    // the flies
    [S, "x[c.nm + 2] = 0;", "x[c.nm + 1] = 0;"],
    [S, "new MushroomFly({ ...base, plastic: false })", "new MushroomFly({ ...base, plastic: true })"],
    [S, "setParams(Float32Array.from(kit.handB))", "setParams(Float32Array.from([...kit.hand, 0]))"],
    // the life
    [S, "(t >= SWAP_AT ? f !== bad : f === bad)", "(t > SWAP_AT ? f !== bad : f === bad)"],
    [S, "this.bad = r() < 0.5 ? 0 : 1;", "this.bad = r() < 0.5 ? 1 : 0;"],
    [S, "this.flower = r() < 0.5 ? 0 : 1;", "this.flower = r() < 0.5 ? 1 : 0;"],
    [S, "if (r() < P_ODOR) s[k] = 1;", "if (r() < P_ODOR) s[nk - 1 - k] = 1;"],
    [S, "this.x = 0; this.y = 0;", "this.x = 0; this.y = 0.02;"],
    [S, "if (--this.feedLeft <= 0) this._next();", "if (--this.feedLeft < 0) this._next();"],
    [S, "this.y += this.hy * STEP; }", "this.y += this.hy * STEP * 1.5; }"],
    [S, "this.x = c[0]; this.y = c[1]; }", "this.x = c[0]; this.y = c[1] + 1e-9; }"],
    [S, "r() < P_ON : r() < P_BG", "r() < P_ON : r() < 2 * P_BG"],
    [S, "fly.act({ t, x, us: this.us })", "fly.act({ t, x, us: 0 })"],
    [S, "else { this.us = 0; this.ret += 0; this._next(); }", "else { this.ret += 0; this._next(); }"],
    [S, "this.ret += (v.bad ? -1 : 1) / (TRIALS / 2);", "this.ret += (v.bad ? -1 : 1) / TRIALS;"],
    [S, "if (v.bad) this._next(); else { this.phase = PHASE.FEED;", "if (!v.bad) this._next(); else { this.phase = PHASE.FEED;"],
    [S, "v.landTick = this.tick;", "v.landTick = this.tick - 1;"],
    [S, "this.flower = this.order === \"coin\" ? coin : 1 - this.flower;", "this.flower = this.order === \"coin\" ? coin : this.flower;"],
    [S, "const coin = this.r() < 0.5 ? 0 : 1;", "const coin = this.order === \"coin\" ? (this.r() < 0.5 ? 0 : 1) : 0;"],
    [S, "if (this.t >= TRIALS) {", "if (this.t >= TRIALS - 1) {"],
    [S, "ret: life.ret, ticks: life.tick });", "ret: life.ret, ticks: life.tick + 1 });"],
    [S, "visits.push({ t, flower, bad, drive, go, us: env.us });", "visits.push({ t, flower, bad, drive, go, us: 0 });"],
    // the scores
    [S, "for (let t = a; t <= b; t++) { const g = go[t]", "for (let t = a; t < b; t++) { const g = go[t]"],
    [S, "c[0] / c[1] - c[2] / c[3]", "c[0] / c[1] - c[2] / c[1]"],
    [S, "a.map((x, i) => x + b[i])", "a.map((x, i) => x + b[0])"],
    [S, "bits(day.visits.map((v) => v.go))", "bits(day.visits.map((v) => v.us === 1))"],
    [S, "day.visits.map((v) => v.flower).join(\"\")", "day.visits.map((v) => v.flower).reverse().join(\"\")"],
    // the runner
    [RUN, "S.DAY_FORAGE.tryout[0], S.DAY_FORAGE.tryout[1]", "S.DAY_FORAGE.tryout[0], S.DAY_FORAGE.tryout[2]"],
    [RUN, "flies.flatMap((fly) => lives.map((seed) => ({ fly, seed })))", "lives.flatMap((seed) => flies.map((fly) => ({ fly, seed })))"],
    [RUN, ".digest(\"hex\").slice(0, 16);", ".digest(\"hex\").slice(0, 15);"],
    [RUN, "order: \"coin\", nk }), env", "order: \"alt\", nk }), env"],
    [RUN, "ticks: alt.ticks }", "ticks: alt.visits.length }"],
    [RUN, "bad: env.bad,", "bad: 0,"],
    [RUN, "S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k]))", "S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k + 1]))"],
    [RUN, "order: \"alt\", nk: K.circuit.nk })) };", "order: \"coin\", nk: K.circuit.nk })) };"],
    [RUN, "same: r.bad === d.bad && r.flowers.alt === d.alt && ", "same: r.bad === d.bad && "],
    [RUN, "path: \"key\", tryout, lives", "path: \"key\", tryout: false, lives"],
    [RUN, "S.flyOf(`RECOV-${s}`, C.kit).recovery()]", "S.flyOf(`RECOV-${s}`, C.kit).rate()]"],
    // the reader
    [AG, "if (key.tryout !== false) bad.push(", "if (key.tryout === \"yes\") bad.push("],
    [AG, "[...alt].every((c, t) => t === 0 || c !== alt[t - 1])", "[...alt].every((c, t) => t <= 10 || c !== alt[t - 1])"],
    [AG, "const alternates = (alt, env) => alt[0] === env[0] && ", "const alternates = (alt, env) => "],
    [AG, "if (r.same !== true) push(", "if (r.same === null) push("],
    [AG, "D.draws.some((s) => !fin(key.recovery", "D.draws.slice(0, 3).some((s) => !fin(key.recovery"],
    [AG, "c.days.length !== c.lives.length || ", ""],
    [AG, "if (card.fly !== D.card.fly) bad.push(", "if (!card.fly) bad.push("],
    [AG, "card.pageErrors.length) bad.push(", "card.pageErrors.length > 1) bad.push("],
    [AG, "const dayOk = (d) => !!d && !d.early && ", "const dayOk = (d) => !!d && "],
    [AG, "r.coin.h !== r.env.h || ", ""],
    [AG, "if (d.coin !== d.env) miss.push(", "if (d.coin === null) miss.push("],
    [AG, "S.countsOf(d[order], r[order].g", "S.countsOf(d.alt, r[order].g"],
    [AG, "mean(per.map((p) => p[w]))", "per[0][w]"],
    [AG, "if (!Object.is(x.ret, k.ret)) miss.push(", "if (false) miss.push("],
    [AG, "[\"t\", \"flower\", \"bad\", \"tick\", \"drive\", \"go\", \"us\"]", "[\"t\", \"flower\", \"bad\", \"tick\", \"go\", \"us\"]"],
    [AG, "if (!learn || !relearn || (c1 && !c1.held)) return \"NOT SUPPORTED\";", "if (!learn || (c1 && !c1.held)) return \"NOT SUPPORTED\";"],
    [AG, "if (!c1) return \"INCOMPLETE (no card run: C1 not read)\";", "if (!c1) return \"SUPPORTED\";"],
    [AG, "learn = R.PRE >= b.learn", "learn = R.PRE > b.learn"],
    [AG, "relearn = R.POST >= b.relearn", "relearn = R.POST > b.relearn"],
    [AG, "const undo = R.POST - A.RECOVOFF.alt.POST", "const undo = R.POST - A.RECOVOFF.alt.PRE"],
    [AG, "came(P.PRE >= b.p0Pre && P.POST < b.p0Post)", "came(P.PRE >= b.p0Pre)"],
    [AG, "A.RECOV.alt.ret >= A.RECOV.coin.ret - b.w)", "A.RECOV.alt.ret >= A.RECOV.coin.ret - 2 * b.w)"],
    [AG, "came(nDraws.length === b.nCount)", "came(nDraws.length >= b.nCount)"],
    [AG, "came(Math.abs(F.PRE) <= b.f0 && ", "came("],
    [AG, " && Math.abs(F.POST) <= b.f0)", ")"],
    [AG, " && HB.POST >= b.hbPost)", ")"],
    [AG, "card && cbad.length && learn && relearn ?", "card && cbad.length ?"],
    // the command
    [CMD, "if (stage === \"3\" && v[\"--size\"] !== undefined) return bad(", "if (false) return bad("],
    [CMD, "if (stage === \"3\" && lead !== null) return bad(", "if (false) return bad("],
    [CMD, "(tryout ? [S3.DAY_FORAGE.tryout[0]] :", "(tryout ? [S3.DAY_FORAGE.tryout[1]] :"],
    [CMD, "args: { fly, lives }, script: PAGE_SCRIPT_3", "args: { fly: \"RECOV-1\", lives }, script: PAGE_SCRIPT_3"],
    [CMD, "registration: S3.REGISTRATION, tryout, adapter", "registration: S3.REGISTRATION, tryout: false, adapter"],
    [CMD, "fly: a.fly, lives: a.lives, canvases", "fly: a.fly, lives: [a.lives[0]], canvases"],
    [CMD, "    if (o.opts.stage === \"3\") {\n", "    if (o.opts.stage === \"9\") {\n"],
    [CMD, "o.opts.stage === \"3\" ? await runDay3(", "o.opts.stage === \"9\" ? await runDay3("],
    // the page's half, the pictures and the page
    [PG, "S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k])", "S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k + 1])"],
    [PG, "raw[k] = await fetchBytes(\"/\" + F[k]);", "raw[k] = await fetchBytes(F[k]);"],
    [PG, "if (stop && stop()) { early = true; break; }", "if (stop && stop()) { break; }"],
    [PG, "ret: early ? null : day.ret", "ret: day.ret"],
    [PG, "if (pace) await pace(life); else if (life.tick % every === 0) await yieldNow();", "if (pace) await pace(life); if (life.tick % every === 0) await yieldNow();"],
    [PG, "new S.ForageLife({ order: \"alt\", nk: kit.circuit.nk })", "new S.ForageLife({ order: \"coin\", nk: kit.circuit.nk })"],
    [PG, "fly = S.DAY_FORAGE.card.fly,", "fly = \"RECOV-1\","],
    [SH, "flower: Object.freeze([\"#c9a2ff\", \"#ffd27a\"])", "flower: Object.freeze([\"#c9a2ff\"])"],
    [SH, "if (s.resp) order.forEach(", "order.forEach("],
    [HTML, "seed = S3.DAY_FORAGE.lives[k]", "seed = 630000001 + k"],
    [HTML, "el(\"stop\").disabled = !on || el(\"act\").value === \"threat\";", "el(\"stop\").disabled = !on || el(\"act\").value !== \"orient\";"],
    [HTML, "canvases, pace, stop: () => stopped }), x = r.lives[0];", "canvases, pace, stop: null }), x = r.lives[0];"],   // the text follows stage 8's edit (section 16.7: the CPU orient act has the same words)
    [HTML, "<option value=\"forage\">forage (stage 3)</option>", ""],
    [HTML, "for (const name of [S3.DAY_FORAGE.card.fly, ...S3.FLIES.filter((n) => n !== S3.DAY_FORAGE.card.fly)])", "for (const name of S3.FLIES)"],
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
