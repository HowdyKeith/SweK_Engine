#!/usr/bin/env node
// WebGLEngine/tools/ship/trainTownPinball.mjs -- 2026-12-25 -- THE COMMAND THAT TEACHES THE BRAIN OF THE TOWN'S PINBALL TABLE (brain/townPinball.mjs is the brain, vpx/townTableSim.mjs the table it learns on).
//
//     node tools/ship/trainTownPinball.mjs                       # report only: 4 rounds of lessons, then 60 rounds of trial and error; about a quarter of an hour on four cores
//     node tools/ship/trainTownPinball.mjs --write               # and write brain/townPinballWeights.mjs, if it plays better than what is there
//     node tools/ship/trainTownPinball.mjs --seed 2 --out FILE    # write it to another file, whatever it is worth: so that several seeds can be compared by their CHOOSE balls
//     node tools/ship/trainTownPinball.mjs --rivals              # the best numbers for the two players written by hand (brain/townPinballRivals.mjs), by the same kind of search
//
// FIRST, LESSONS. A teacher that may look ahead: while the ball nears the flippers it tries every press of the next 0.4 s on a copy of the table and sees what each brings before the ball is back. Nothing on
// the real table could do that. It plays some balls; then the brain plays, and the teacher writes beside every hundredth of a second how much better or worse a press would be there and then; and the brain's
// numbers are moved, a little at a time, so that it presses where a press is better and not where it is worse. After four rounds it scores about 5,900 points a ball; the teacher, when it makes no slips on purpose, about 15,000.
// THEN, TRIAL AND ERROR, on nothing but points: sixty brains a little different from the one there is play twenty balls each, the same for all, and it moves toward the better half (a CMA-ES that keeps one
// width for every number). Kept is the best on the way, or the best average of where it had been of late, which wanders less. After some fifty rounds it hardly gets better. Every knock on the table turns the ball by up to a hundredth, by lot, so that nobody learns a bounce by heart.
// LEARN balls teach; CHOOSE balls, which teach nobody, say which of the brains on the way is kept, and which of several --seed; JUDGE balls, which choose nothing, say how good it is.
// Seeds 1, 2 and 3 scored 7,889, 8,576 and 9,024 on the CHOOSE balls, so 3 was kept; on the JUDGE balls 8,135, 8,438 and 8,709.
// *** NO EXPORTS ON PURPOSE: a command. The gate (tools/ship/townPlaysPinball-selfcheck.mjs) plays the written brain again. ***
"use strict";
import fs from "node:fs"; import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads"; import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs"; import { TableSim } from "../../vpx/townTableSim.mjs"; import * as B from "../../brain/townPinball.mjs"; import { Reflex, Aimer } from "../../brain/townPinballRivals.mjs"; import { NUMBERS } from "../../brain/townPinballWeights.mjs"; import { NEURON_SIDES } from "../../brain/gfVisualTopology.mjs";

const { AMONG, ACROSS, SIZES, EACH, COUNT, FAR, Hands, PinballBrain } = B, IN = SIZES.out, AT_AMONG = SIZES.cells, AT_OUT = AT_AMONG + SIZES.among, AT_ACROSS = AT_OUT + IN, AT_BASE = AT_ACROSS + SIZES.across, right = NEURON_SIDES.map((s) => s === "R"), fast = (i) => i < IN / 2;
const lots = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, bell = (r) => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
const PLAYERS = { brain: (p) => new PinballBrain(p.map((v) => v * 1000)), reflex: (p) => new Reflex(p), aimer: (p) => new Aimer(p) }, LEARN = 1e6, CHOOSE = Array.from({ length: 160 }, (_, i) => i + 1), JUDGE = Array.from({ length: 480 }, (_, i) => 20001 + i);

// ---- one ball: points without the fly, at most `most` ms of it
const begin = (seed, shaky) => { const r = lots(seed * 7919 + 13), t = new TableSim({ rand: r, fly: false, shaky }); return [r, t.launch(38 + 9.5 * r())]; };
function play(player, seed, { most = 60000, shaky = 0.01 } = {}) { const [, t] = begin(seed, shaky), h = new Hands(player); while (t.ball.in && t.ms < most) t.step(...h.at(t)); return { points: t.score, s: t.ms / 1000, kept: t.ball.in ? 1 : 0 }; }
const mean = (list) => Object.fromEntries(Object.keys(list[0]).map((k) => [k, list.reduce((a, e) => a + e[k], 0) / list.length]));

// ---- the teacher
const HOLD = 160, AHEAD = 400, WAITS = [0, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 180, 220, 270, 330, 400], ROW = 11;   // a row: x, y, vx, vy, in play, Ada's lamp, Bo's, the flippers, then the advice for the left button and the right
const copyOf = (s) => Object.assign(Object.create(TableSim.prototype), s, { lit: { ...s.lit }, last: s.last.slice(), hits: { ...s.hits }, ball: { ...s.ball }, flips: s.flips.map((f) => ({ ...f })), shaky: 0, flies: false, rand: () => 0.5 });
/** What comes of pressing button k from now on for a while (-1: of nothing), until the ball is back over the flippers, lost, or 4 s are over: a dark lamp lit counts, a ball lost costs. */
function follow(c, k, s0, lit) { const from = c.ms; let away = false; while (c.ball.in && c.ms - from < 4000) { const p = c.ms - from < HOLD; c.step(k === 0 && p, k === 1 && p); if (c.ball.y < 1500) away = true; if (away && c.ball.y > 1650 && c.ball.vy > 0) break; } return { got: c.score - s0 + (c.lit.ada && !lit.ada ? 250 : 0) + (c.lit.bo && !lit.bo ? 250 : 0) - (c.ball.in ? 0 : 1500), end: c.ms }; }
class Teacher {
    /** For each button how much more a second it brings to have it down now than to do the best of everything else, and what the best is. As long as the ball goes the way it thought, it remembers what it has tried. Between
     *  presses it takes the mean over a hundredth of a second to either side: what hangs on less is luck. */
    look(s) {
        const now = s.ms, b = s.ball, g = this.ghost, near = (a, c, e) => Math.abs(a - c) < e, rests = s.flips.every((f) => f.a < 0.001 && f.w === 0), same = g && g.ms === now && near(g.ball.x, b.x, 0.01) && near(g.ball.y, b.y, 0.01) && near(g.ball.vx, b.vx, 0.01) && near(g.ball.vy, b.vy, 0.01) && g.flips.every((f, i) => near(f.ang, s.flips[i].ang, 1e-6) && near(f.w, s.flips[i].w, 1e-6)) && this.score === s.score;
        if (!same || (rests && !this.fine)) { this.fine = rests; this.score = s.score; this.plans = new Map(); this.lit = { ...s.lit }; this.far = copyOf(s); this.ghost = copyOf(s); this.none = follow(copyOf(s), -1, s.score, s.lit); this.fill(now, now + AHEAD, rests); } else if (rests) this.fill(this.far.ms, now + AHEAD, true);
        const rate = (r) => r.got / (0.6 + (r.end - now) / 1000), none = rate(this.none), out = [0, 0], best = { v: none, k: -1, w: 0 }, at = [none, none], other = [none, none], V = (T, k) => { const m = this.plans.get(T), a = this.plans.get(T - 10), c = this.plans.get(T + 10); return this.fine ? (rate((a || m)[k]) + 2 * rate(m[k]) + rate((c || m)[k])) / 4 : rate(m[k]); };
        for (const T of [...this.plans.keys()]) { if (T < now - 10) { this.plans.delete(T); continue; } if (T < now) continue; for (const k of [0, 1]) { const v = V(T, k); if (v > best.v + 1e-9) Object.assign(best, { v, k, w: T - now }); if (T === now) at[k] = v; else other[k] = Math.max(other[k], v); } }
        for (const k of [0, 1]) out[k] = at[k] - Math.max(other[k], other[1 - k], at[1 - k]); for (let i = 0; i < 10; i++) this.ghost.step(false, false); return { out, best };
    }
    fill(from, to, fine) { const c = this.far; while (c.ms <= to && c.ball.in) { if (fine || WAITS.includes(c.ms - from)) this.plans.set(c.ms, [0, 1].map((k) => follow(copyOf(c), k, this.score, this.lit))); for (let i = 0; i < 10; i++) c.step(false, false); if (this.plans.size > 90) break; } }
}
/** One ball with the teacher's advice beside it. p: the brain's numbers, or null: the teacher plays. help: how often, each time the ball comes, the teacher plays for the brain; slip: how often it errs, to show what then is right. */
function lesson(p, seed, { most = 40000, help = 0, slip = 0 }) {
    const [r, t] = begin(seed, 0.012), hands = p ? new Hands(PLAYERS.brain(p)) : null, rows = [], cuts = [], until = [0, 0], teacher = new Teacher(), row = (a) => rows.push(t.ball.x, t.ball.y, t.ball.vx, t.ball.vy, 1, +t.lit.ada, +t.lit.bo, t.flips[0].a, t.flips[1].a, ...a); let on = false, helps = !p, start = 0, far = 0;
    while (t.ball.in && t.ms < most) {
        if (t.ms % 10 === 0) { const b = t.ball, near = b.y > 1480 && b.y < 1900 && (b.vy > -4 || b.y > 1690); if (near && !on) { on = true; start = rows.length / ROW; helps = !p || r() < help; } else if (!near && on) { on = false; cuts.push([start, rows.length / ROW]); }
            if (near) { const { out, best } = teacher.look(t); row(out); if (helps && t.ms >= until[0] && t.ms >= until[1]) { if (best.k >= 0 && best.w === 0 && r() >= slip) until[best.k] = t.ms + HOLD; else if (r() < slip / 6) until[r() < 0.5 ? 0 : 1] = t.ms + HOLD; } }
            else if (++far % 25 === 0) { cuts.push([rows.length / ROW, rows.length / ROW + 1]); row([-60, -60]); } }   // and that there is nothing to press while the ball is up in the town
        const [L, R] = hands ? hands.at(t) : [false, false]; if (helps) t.step(t.ms < until[0], t.ms < until[1]); else t.step(L, R);
    }
    if (on) cuts.push([start, rows.length / ROW]); return { rows: Float32Array.from(rows), cuts, points: t.score };
}

// ---- how the brain's numbers have to move to do as it was told: the same sums as PinballBrain's, and back through them
const LF = Int16Array.from(AMONG, (e) => e[0]), LT = Int16Array.from(AMONG, (e) => e[1]), SLOPE = 0.06, STEEP = 8;
function pass(p, o, s0, s1, X) {
    for (let i = 0; i < IN; i++) { const k = i * EACH, r = right[i]; let x = p[k + 4] + p[k + 5] * (r ? o[6] : o[5]) + p[k + 6] * (r ? o[5] : o[6]) + p[k + 7] * (r ? o[8] : o[7]); const dx = o[0] + p[k + 9] * o[2] - p[k], dy = o[1] + p[k + 9] * o[3] - p[k + 1], q = (dx * dx + dy * dy) * 0.5 * Math.exp(-2 * p[k + 2]); if (q < FAR) x += p[k + 3] * Math.exp(-q) * (fast(i) ? (o[2] * Math.cos(p[k + 8]) + o[3] * Math.sin(p[k + 8])) / 20 : 1); X[i] = x; }
    for (let e = 0; e < LT.length; e++) X[LT[e]] += p[AT_AMONG + e] * s0[LF[e]]; X[IN] = p[AT_BASE]; X[IN + 1] = p[AT_BASE + 1]; for (let i = 0; i < IN; i++) { const v = Math.max(0, Math.min(1, X[i])); s1[i] = v; X[right[i] ? IN : IN + 1] += p[AT_OUT + i] * v; } ACROSS.forEach(([f, t], c) => { X[t] += p[AT_ACROSS + c] * s0[f]; }); for (let i = IN; i < IN + 2; i++) s1[i] = Math.max(0, Math.min(1, X[i]));
}
/** Adds to grad what these stretches of ticks ask for; gives how wrong it was, weighed by how much hung on it. */
function backward(p, rows, [from, to], grad) {
    const U = IN + 2, T = to - from, S = new Float64Array(U * (T + 1)), XX = new Float64Array(U * T), o = new Float64Array(9), D = new Float64Array(U), N = new Float64Array(U); let loss = 0, seen = 0; const slope = (x) => (x < 0 || x > 1 ? SLOPE : 1);
    for (let t = 0; t < T; t++) { o.set(rows.subarray((from + t) * ROW, (from + t) * ROW + 9)); pass(p, o, S.subarray(U * t, U * t + U), S.subarray(U * (t + 1), U * (t + 1) + U), XX.subarray(U * t, U * t + U)); }
    for (let t = T - 1; t >= 0; t--) {
        const q = (from + t) * ROW, X = XX.subarray(U * t, U * t + U), s1 = S.subarray(U * (t + 1), U * (t + 1) + U), s0 = S.subarray(U * t, U * t + U); D.set(N); N.fill(0);
        for (const [i, a] of [[IN + 1, rows[q + 9]], [IN, rows[q + 10]]]) { D[i] *= slope(X[i]); if (a === 0) continue; const y = Math.sign(a), w = Math.abs(a), e = Math.exp(-Math.max(-40, Math.min(40, y * (X[i] - 0.5) * STEEP))); loss += w * Math.log1p(e); seen += w; D[i] -= y * STEEP * w * e / (1 + e); }
        ACROSS.forEach(([f, g], c) => { grad[AT_ACROSS + c] += D[g] * s0[f]; N[f] += D[g] * p[AT_ACROSS + c]; }); grad[AT_BASE] += D[IN]; grad[AT_BASE + 1] += D[IN + 1]; o.set(rows.subarray(q, q + 9));
        for (let i = 0; i < IN; i++) {
            const g = D[right[i] ? IN : IN + 1], k = i * EACH, r = right[i]; grad[AT_OUT + i] += g * s1[i]; const d = D[i] = (D[i] + g * p[AT_OUT + i]) * slope(X[i]); if (d === 0) continue; grad[k + 4] += d; grad[k + 5] += d * (r ? o[6] : o[5]); grad[k + 6] += d * (r ? o[5] : o[6]); grad[k + 7] += d * (r ? o[8] : o[7]);
            const dx = o[0] + p[k + 9] * o[2] - p[k], dy = o[1] + p[k + 9] * o[3] - p[k + 1], n = 0.5 * Math.exp(-2 * p[k + 2]), z = (dx * dx + dy * dy) * n; if (z >= FAR) continue; const near = Math.exp(-z), c = Math.cos(p[k + 8]), s = Math.sin(p[k + 8]), al = fast(i) ? (o[2] * c + o[3] * s) / 20 : 1, h = d * p[k + 3] * near;
            grad[k + 3] += d * near * al; grad[k] += h * al * 2 * n * dx; grad[k + 1] += h * al * 2 * n * dy; grad[k + 2] += h * al * 2 * z; grad[k + 9] -= h * al * 2 * n * (dx * o[2] + dy * o[3]); if (fast(i)) grad[k + 8] += h * (o[3] * c - o[2] * s) / 20;
        }
        for (let e = 0; e < LT.length; e++) { const d = D[LT[e]]; if (d !== 0) { grad[AT_AMONG + e] += d * s0[LF[e]]; N[LF[e]] += d * p[AT_AMONG + e]; } }
    }
    return [loss, seen];
}

if (!isMainThread && workerData === "townPinball") parentPort.on("message", ({ id, job, who, p, seeds, seed, o }) => { if (job === "lesson") { const g = lesson(p, seed, o); parentPort.postMessage({ id, out: g }, [g.rows.buffer]); } else parentPort.postMessage({ id, out: seeds.map((q) => play(PLAYERS[who](p), q, o)) }); });
else {
    const cli = parseOrExit("trainTownPinball", { values: { "--workers": "string", "--lessons": "string", "--rounds": "string", "--children": "string", "--balls": "string", "--width": "string", "--seed": "string", "--out": "string" }, flags: ["--write", "--rivals", "--go-on"] }), val = (n, d) => Number(cli.values["--" + n] ?? d), val9 = (n) => cli.values["--" + n] || "", seed = val("seed", 1), t0 = performance.now(), sec = () => ((performance.now() - t0) / 1000).toFixed(0) + " s", free = [], queue = [], wait = new Map(); let ids = 0;
    const pump = () => { while (free.length && queue.length) { const w = free.pop(), [m, done] = queue.shift(); wait.set(m.id, done); w.postMessage(m); } }, ask = (m) => new Promise((done) => { queue.push([{ id: ++ids, ...m }, done]); pump(); }), all = Array.from({ length: val("workers", 4) }, () => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: "townPinball" }); w.on("message", ({ id, out }) => { const f = wait.get(id); wait.delete(id); free.push(w); pump(); f(out); }); w.on("error", (e) => { console.error(e); process.exit(1); }); free.push(w); return w; });
    const plays = async (who, p, seeds, o) => { const parts = []; for (let i = 0; i < seeds.length; i += 20) parts.push(ask({ job: "play", who, p: Array.from(p), seeds: seeds.slice(i, i + 20), o })); return (await Promise.all(parts)).flat(); }, words = (m) => `${m.points.toFixed(0)} points a ball, ${m.s.toFixed(1)} s of the minute in play, ${(100 * m.kept).toFixed(0)}% still there after it`;

    /** Trial and error: moves a player's numbers toward those of the better half of its children, and keeps the best of the middle ones by the CHOOSE balls. */
    async function better(who, start, widths, { rounds, children = val("children", 60), balls = val("balls", 20), most = 45000 }) {
        const n = start.length, r = lots(seed * 101 + n), mu = children >> 1, raw = Array.from({ length: mu }, (_, i) => Math.log(mu + 0.5) - Math.log(i + 1)), W = raw.reduce((a, b) => a + b), ws = raw.map((x) => x / W), eff = 1 / ws.reduce((a, x) => a + x * x, 0), cs = (eff + 2) / (n + eff + 5), ds = 1 + cs + 2 * Math.max(0, Math.sqrt((eff - 1) / (n + 1)) - 1), cc = (4 + eff / n) / (n + 4 + 2 * eff / n), boost = (n + 2) / 3, c1 = Math.min(0.5, boost * 2 / ((n + 1.3) ** 2 + eff)), cm = Math.min(0.5, 1 - c1, boost * 2 * (eff - 2 + 1 / eff) / ((n + 2) ** 2 + eff)), chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
        const m = Array.from(start), C = widths.map((x) => x * x), low = widths.map((x) => (0.2 * x) ** 2), ps = new Array(n).fill(0), pc = new Array(n).fill(0), calm = m.slice(); let sig = 1, best = { p: m.slice(), points: mean(await plays(who, m, CHOOSE)).points }; console.log(`${who}, to begin with: ${best.points.toFixed(0)} points a ball   ${sec()}`);
        for (let g = 1; g <= rounds; g++) {
            const seeds = Array.from({ length: balls }, (_, i) => LEARN + seed * 1000003 + g * balls + i), D = C.map(Math.sqrt), Z = Array.from({ length: children }, () => Array.from({ length: n }, () => bell(r))), got = await Promise.all(Z.map((z) => ask({ job: "play", who, p: z.map((v, i) => m[i] + sig * D[i] * v), seeds, o: { most } }))), points = got.map((l) => mean(l).points), order = points.map((_, i) => i).sort((a, b) => points[b] - points[a]);
            const zw = new Array(n).fill(0); for (let k = 0; k < mu; k++) for (let i = 0; i < n; i++) zw[i] += ws[k] * Z[order[k]][i]; for (let i = 0; i < n; i++) { m[i] += sig * D[i] * zw[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * eff) * zw[i]; } const len = Math.sqrt(ps.reduce((a, x) => a + x * x, 0)), hs = len / Math.sqrt(1 - (1 - cs) ** (2 * g)) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
            for (let i = 0; i < n; i++) { pc[i] = (1 - cc) * pc[i] + hs * Math.sqrt(cc * (2 - cc) * eff) * D[i] * zw[i]; let s2 = 0; for (let k = 0; k < mu; k++) s2 += ws[k] * (D[i] * Z[order[k]][i]) ** 2; C[i] = Math.max(low[i], (1 - c1 - cm) * C[i] + c1 * (pc[i] ** 2 + (1 - hs) * cc * (2 - cc) * C[i]) + cm * s2); } sig = Math.min(2, sig * Math.exp((cs / ds) * (len / chi - 1)));
            for (let i = 0; i < n; i++) calm[i] += (m[i] - calm[i]) * Math.max(0.05, 1 / g);   // where it has been of late, on the average: it wanders less than where it is
            if (g % 10 === 0) { const q = mean(await plays(who, m, CHOOSE)), c = mean(await plays(who, calm, CHOOSE)); for (const [p, e] of [[m, q], [calm, c]]) if (e.points > best.points) best = { p: p.slice(), points: e.points }; console.log(`round ${g}: ${words(q)}; the average of late: ${c.points.toFixed(0)}, ${(100 * c.kept).toFixed(0)}%; the best so far ${best.points.toFixed(0)}   ${sec()}`); }
        }
        return best.p;
    }

    if (cli.flags.has("--rivals")) { const { REFLEX, AIMER } = await import("../../brain/townPinballRivals.mjs"); for (const [who, start, widths] of [["reflex", REFLEX, [10, 15, 20, 20, 2]], ["aimer", AIMER, [10, 15, 20, 20, 1.5, 12, 12, 12, 0.8, 0.8, 0.8, 0.8, 2, 2, 12]]]) { const p = await better(who, start, widths, { rounds: val("rounds", 60) }); console.log(who, JSON.stringify(p.map((v) => +v.toFixed(3))), words(mean(await plays(who, p, JUDGE)))); } }
    else {
        const r = lots(77 + seed), widths = new Array(COUNT).fill(0); for (let i = 0; i < IN; i++) [30, 30, 0.35, 0.5, 0.25, 0.25, 0.25, 0.25, 0.5, 0.8].forEach((w, k) => { widths[i * EACH + k] = w; }); widths.fill(0.12, AT_AMONG, AT_OUT); widths.fill(0.35, AT_OUT, AT_ACROSS); widths.fill(0.1, AT_ACROSS, AT_BASE); widths.fill(0.2, AT_BASE);
        let best = { p: Array.from(NUMBERS, (x) => x / 1000), points: -1 };
        if (!cli.flags.has("--go-on")) {
        // the lessons: every one is taken twice, as it was and in the mirror
        const data = [], BALLS = 24, PLUS = 4, put = (rows, cuts) => { for (const [f, t] of cuts) for (let a = f; a < t; a += 120) data.push([rows, [a, Math.min(t, a + 120)]]); }, mirror = (q) => { const o = q.slice(); for (let i = 0; i < q.length; i += ROW) { o[i] = 874 - q[i]; o[i + 2] = -q[i + 2]; for (const [a, b] of [[5, 6], [7, 8], [9, 10]]) { o[i + a] = q[i + b]; o[i + b] = q[i + a]; } } return o; };
        const add = (g) => { for (let i = 0; i < g.rows.length; i += ROW) for (const k of [9, 10]) { const a = g.rows[i + k]; g.rows[i + k] = a > 0 ? Math.min(400, a) / 100 * PLUS : -Math.min(400, -a) / 100; } put(g.rows, g.cuts); put(mirror(g.rows), g.cuts); };
        const shown = await Promise.all(Array.from({ length: BALLS }, (_, i) => ask({ job: "lesson", p: null, seed: 500000 * seed + i, o: { slip: 0.03 } }))); shown.forEach(add); console.log(`the teacher: ${mean(shown.map((g) => ({ points: g.points }))).points.toFixed(0)} points a ball in 40 s, with a slip now and then   ${sec()}`);
        const good = [[], []]; for (const [rows, [f, t]] of data) for (let i = f; i < t; i++) for (const k of [0, 1]) if (rows[i * ROW + 9 + k] > 0) good[k].push(rows.subarray(i * ROW, i * ROW + ROW)); // where a press is worth it: a cell of its own begins at each of some of those places
        const p = new Float64Array(COUNT); for (let i = 0; i < IN; i++) { const g = good[right[i] ? 1 : 0], q = g[Math.floor(r() * g.length)], ahead = 2 + 3 * r(); p.set([q[0] + ahead * q[2] + 6 * bell(r), q[1] + ahead * q[3] + 6 * bell(r), Math.log(24 + 14 * r()), 1, -0.15, 0, 0, 0, Math.atan2(q[3], q[2]) + 0.3 * bell(r), ahead], i * EACH); p[AT_OUT + i] = 0.35; } for (let e = AT_AMONG; e < AT_OUT; e++) p[e] = 0.01 * bell(r);
        const m = new Float64Array(COUNT), v = new Float64Array(COUNT), calm = p.slice(); let step = 0;
        for (let q = 1; q <= val("lessons", 4); q++) {
            const epochs = q === 1 ? 60 : 25, lr0 = q === 1 ? 0.05 : 0.02; let L = 0, w = 0; for (let e = 0; e < epochs; e++) { L = w = 0; for (let i = data.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [data[i], data[j]] = [data[j], data[i]]; } const lr = lr0 * (0.006 / lr0) ** (e / (epochs - 1));
                for (let at = 0; at < data.length; at += 48) { const g = new Float64Array(COUNT); let sum = 0; for (const [rows, cut] of data.slice(at, at + 48)) { const [a, b] = backward(p, rows, cut, g); L += a; sum += b; } w += sum; step++; const k1 = 1 - 0.9 ** step, k2 = 1 - 0.999 ** step; for (let i = 0; i < COUNT; i++) { const z = g[i] * widths[i] / (sum || 1); m[i] = 0.9 * m[i] + 0.1 * z; v[i] = 0.999 * v[i] + 0.001 * z * z; p[i] -= widths[i] * lr * (m[i] / k1) / (Math.sqrt(v[i] / k2) + 1e-6); } for (let i = 0; i < IN; i++) { p[i * EACH + 2] = Math.max(Math.log(7), Math.min(Math.log(160), p[i * EACH + 2])); p[i * EACH + 9] = Math.max(0, Math.min(12, p[i * EACH + 9])); } for (let i = 0; i < COUNT; i++) calm[i] += 0.02 * (p[i] - calm[i]); } }
            const c = mean(await plays("brain", calm, CHOOSE)); if (c.points > best.points) best = { p: calm.slice(), points: c.points }; console.log(`lessons, round ${q}: ${words(c)}; what it still gets wrong ${(L / w).toFixed(3)}   ${sec()}`);
            if (q < val("lessons", 4)) (await Promise.all(Array.from({ length: BALLS }, (_, i) => ask({ job: "lesson", p: Array.from(calm), seed: 600000 * seed + q * 1000 + i, o: { help: 0.1 } })))).forEach(add);
        } }
        const last = (await better("brain", best.p, widths.map((x) => val("width", 0.2) * x), { rounds: val("rounds", 60) })).map((x) => Math.round(x * 1000)), old = Array.from(NUMBERS), [mine, was] = await Promise.all([last, old].map((l) => plays("brain", l.map((x) => x / 1000), JUDGE).then(mean)));
        console.log(`\nJUDGE: ${words(mine)}\nwhat was there: ${words(was)}`); const to = val9("out") || (cli.flags.has("--write") ? fileURLToPath(new URL("../../brain/townPinballWeights.mjs", import.meta.url)) : ""); if (!to) console.log("report only: --write keeps it"); else if (!val9("out") && was.points >= mine.points) console.log("kept what was there");
        else { const day = new Date().toISOString().slice(0, 10); fs.writeFileSync(to, `// WebGLEngine/brain/townPinballWeights.mjs -- ${day} -- WHAT THE PINBALL BRAIN LEARNED (brain/townPinball.mjs says which number is what). BAKED by tools/ship/trainTownPinball.mjs --seed ${seed}: do not change by hand.\n// On ${JUDGE.length} balls that neither taught nor chose it: ${words(mine)}.\n"use strict";\nexport const NUMBERS = Object.freeze([${last.join(",")}]);\n`); console.log("written"); }
    }
    for (const w of all) w.terminate();
}
