// brain/rl/dockPolicy.js -- the GPU Brain's thruster-control head for docking, and an evolution-strategy trainer.
// The policy is the same flattened-MLP + tanh architecture as RocketPolicy (one contiguous parameter vector so ES
// can perturb the whole thing in one shot), sized for the DockEnv (5 obs -> 2 actions). Because it's a plain MLP
// with getParams/setParams, it drops straight onto the GPU Brain's BatchedMLP (brain/mlp.js) for batched rollouts
// -- evaluate a whole population of policies, or a whole fleet of ships, in one GPU dispatch.
//
// Trainer: OpenAI-style natural evolution strategy (antithetic sampling). No gradients through the physics needed:
// perturb the params, roll out episodes, and move along the reward-weighted average of the perturbations. This is
// the same "reward tells you which way to move the whole policy" idea as the linear contrastive learner, lifted to
// a nonlinear head + a continuous-control task.
"use strict";

import { DockEnv, OBS_DIM, ACT_DIM } from "./dockEnv.js";

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function tanh(x) { if (x > 20) return 1; if (x < -20) return -1; const e = Math.exp(2 * x); return (e - 1) / (e + 1); }
// SPEED, NOT A CHANGE OF RESULT (2026-12-26): out[o] = b[o] + the sum over i of W[o * nIn + i] * x[i]. Every sum is added up in the order of i, as a plain loop would, so it is the same to the bit; four are carried side by
// side, so none waits for the one before it (the last four overlap the four before them where the count is not a multiple of four). `out` is a Float64Array: the sums are not rounded before the caller squashes them.
function denseSums(W, b, x, nIn, nOut, out) {
    if (nOut >= 4) for (let k = 0; k < nOut; k += 4) {
        const o = Math.min(k, nOut - 4), p = o * nIn, q = p + nIn, r = q + nIn, s = r + nIn; let a0 = b[o], a1 = b[o + 1], a2 = b[o + 2], a3 = b[o + 3];
        for (let i = 0; i < nIn; i++) { const v = x[i]; a0 += W[p + i] * v; a1 += W[q + i] * v; a2 += W[r + i] * v; a3 += W[s + i] * v; }
        out[o] = a0; out[o + 1] = a1; out[o + 2] = a2; out[o + 3] = a3;
    }
    else for (let o = 0; o < nOut; o++) { const p = o * nIn; let a = b[o]; for (let i = 0; i < nIn; i++) a += W[p + i] * x[i]; out[o] = a; }
}

class FlightPolicy {
    constructor(opts = {}) {
        this.inDim = opts.obsDim || OBS_DIM; this.outDim = opts.actDim || ACT_DIM; this.hidden = opts.hidden || [16, 16];
        this.sizes = [this.inDim, ...this.hidden, this.outDim];
        this.layers = []; this._paramCount = 0;
        for (let i = 0; i < this.sizes.length - 1; i++) { const nIn = this.sizes[i], nOut = this.sizes[i + 1]; this.layers.push({ nIn, nOut, W: new Float32Array(nOut * nIn), b: new Float32Array(nOut) }); this._paramCount += nOut * nIn + nOut; }
        this._buf = this.sizes.map(n => new Float32Array(n)); this._sum = new Float64Array(Math.max(...this.sizes));
        this.init(opts.seed ?? 1234);
    }
    paramCount() { return this._paramCount; }
    init(seed = 1234) { const r = mulberry32(seed); for (const L of this.layers) { const s = Math.sqrt(1 / L.nIn); for (let i = 0; i < L.W.length; i++) L.W[i] = (r() * 2 - 1) * s; L.b.fill(0); } return this; }
    getParams() { const out = new Float32Array(this._paramCount); let o = 0; for (const L of this.layers) { out.set(L.W, o); o += L.W.length; out.set(L.b, o); o += L.b.length; } return out; }
    setParams(flat) { let o = 0; for (const L of this.layers) { L.W.set(flat.subarray(o, o + L.W.length)); o += L.W.length; L.b.set(flat.subarray(o, o + L.b.length)); o += L.b.length; } return this; }
    act(obs) { const buf = this._buf, layers = this.layers, sum = this._sum; buf[0].set(obs); for (let li = 0; li < layers.length; li++) { const L = layers[li], n = L.nOut, dst = buf[li + 1]; denseSums(L.W, L.b, buf[li], L.nIn, n, sum); for (let o = 0; o < n; o++) dst[o] = tanh(sum[o]); } return buf[buf.length - 1]; }
    toJSON() { return { kind: "flightPolicy", sizes: this.sizes, params: Array.from(this.getParams()) }; }
    static fromJSON(j) { const p = new FlightPolicy({ hidden: j.sizes.slice(1, -1) }); p.setParams(Float32Array.from(j.params)); return p; }
}

// roll out one episode, return total reward + whether it docked. Fixed episode seeds => comparable evaluations.
function rollout(policy, env, epSeed) {
    let obs = env.reset(epSeed), total = 0, docked = false, info = null, crashes = 0;
    for (let t = 0; t < env.maxSteps; t++) { const a = policy.act(obs); const r = env.step(a); total += r.reward; obs = r.obs; info = r.info; if (r.info && r.info.crashed) crashes++; if (r.done) { docked = r.info.docked; break; } }
    return { total, docked, dist: info ? info.dist : Infinity, speed: info ? info.speed : Infinity, crashes };
}

// evaluate a param vector over a fixed battery of episodes (same seeds every time => fair comparison)
function evaluate(flat, opts = {}) {
    // 2027-01-01 (unnumbered) -- ANOTHER WAY TO WALK THE SAME LIVES, AND WITHOUT IT NOTHING CHANGES. `evaluateWith(flat, { episodes, seedBase, maxSteps })` answers this function's own numbers
    // (brain/rl/circuitBatch.mjs walks eight lives at once); tools/ship/circuitBatch-selfcheck.mjs pins that a training with it is the same to the bit.
    if (opts.evaluateWith) return opts.evaluateWith(flat, { episodes: opts.episodes || 24, seedBase: opts.seedBase === undefined ? 5000 : opts.seedBase, maxSteps: opts.maxSteps || 200 });
    const mk = opts.envFactory || ((o) => new DockEnv(o));
    const env = mk({ maxSteps: opts.maxSteps || 200 });
    // *** THE ACTION WIDTH COMES FROM THE ENV TOO, AND ITS ABSENCE WAS INVISIBLE. *** obsDim was read from the
    // env here and actDim was not, so a policy always emitted ACT_DIM (2) numbers whatever the env asked for.
    // Every env in this tree happened to want 2, so nothing was wrong until v4220's painter asked for 5 --
    // and then the last three action components were simply `undefined`, clamped to 0 by the env, so the
    // policy could not express a width, a height or an angle AT ALL. It trained, it improved, and it was
    // steering three controls it did not have. Same shape as the maxSteps omission fixed at v4218.
    // 2026-11-13 (unnumbered) -- AN OPTIONAL POLICY FACTORY, AND WITHOUT ONE NOTHING CHANGES. The trainer took any ENVIRONMENT
    // and built its own policy, so a network that is not this file's MLP (brain/rl/paintCircuitPolicy.mjs: a circuit's wiring as
    // the only recurrent weights) could not be trained by it at all. policyFactory({ obsDim, actDim, seed }) returns anything with
    // paramCount / getParams / setParams / act; tools/ship/paintingFly-selfcheck.mjs pins this trainer's answers without it.
    const dims = { obsDim: opts.obsDim || env.obsDim, actDim: opts.actDim || env.actDim };
    const p = opts.policyFactory ? opts.policyFactory(dims) : new FlightPolicy({ hidden: opts.hidden || [16, 16], ...dims });
    p.setParams(flat);
    const K = opts.episodes || 24; let ret = 0, docks = 0, dsum = 0, crashes = 0;
    for (let k = 0; k < K; k++) { const r = rollout(p, env, (opts.seedBase === undefined ? 5000 : opts.seedBase) + k * 17); ret += r.total; if (r.docked) docks++; dsum += r.dist; crashes += r.crashes || 0; }
    return { avgReturn: ret / K, dockRate: docks / K, avgDist: dsum / K, avgCrashes: crashes / K };
}

// natural ES with antithetic sampling. Deterministic given seed. Returns the trained flat params + a history.
function trainDockES(opts = {}) {
    const mk = opts.envFactory || ((o) => new DockEnv(o));
    const probe = mk({});
    const obsDim = opts.obsDim || probe.obsDim;
    const actDim = opts.actDim || probe.actDim;                      // see the note in evaluate()
    const base = opts.policyFactory ? opts.policyFactory({ obsDim, actDim, seed: opts.seed || 3 }) : new FlightPolicy({ hidden: opts.hidden || [16, 16], seed: opts.seed || 3, obsDim, actDim });   // the factory: see evaluate()
    let theta = base.getParams(); const n = theta.length;
    const iters = opts.iters || 60, pop = opts.pop || 24, sigma = opts.sigma || 0.12, lr = opts.lr || 0.06;
    const rng = mulberry32(opts.seed || 3); const history = [];
    const scratch = new Float32Array(n);
    let best = { params: theta.slice(), score: -Infinity, ev: null };   // elitism: keep the best-evaluated policy
    // *** THE EPISODE BUDGET HAS TO REACH evaluate(), OR THE TRAINER OPTIMISES A DIFFERENT TASK. *** evOpts
    // omitted maxSteps, so every evaluation inside this loop fell back to evaluate()'s default of 200 while
    // the caller believed it had asked for more. MEASURED on the v4218 driving env, whose episodes need
    // 157-267 steps to reach a goal and stop: training ran at 200 (no episode could finish) and the reported
    // result at 400, and the trainer's own best.ev disagreed with a re-evaluation of the very same params --
    // dockRate 0.21 against 1.0. No caller in this tree passes maxSteps, so this leaves them all at 200.
    const evOpts = { hidden: opts.hidden || [16, 16], envFactory: mk, obsDim, actDim, maxSteps: opts.maxSteps, policyFactory: opts.policyFactory, evaluateWith: opts.evaluateWith };
    for (let it = 0; it < iters; it++) {
        // antithetic pairs: for each of pop/2 noise vectors, evaluate +noise and -noise
        const half = pop >> 1; const noises = [], rets = [];
        // 2026-11-15 (unnumbered) -- TWO OPTIONS, AND WITHOUT THEM NOTHING CHANGES. Every policy tried, at every iteration, was flown on the SAME trainEps episodes (the first of the battery's
        // seeds, 5000 + 17 k), and the best was chosen on a battery of 24 that includes them: a training fitted 8 episodes (brain/FLY_ESCAPE_FRESH_WIP.md section 1). `freshEpisodes: true` gives each
        // iteration its own episodes (seeds 5000 + 17 k + 104729 (it + 1): the same for every policy of the iteration, so they are compared fairly; never the battery's). `batteryEps` is the
        // battery's size (24 unless given). tools/ship/paintingFly-selfcheck.mjs pins this trainer's answers without either.
        const trainBase = opts.freshEpisodes === true ? 5000 + 104729 * (it + 1) : undefined;
        for (let i = 0; i < half; i++) { const eps = new Float32Array(n); for (let j = 0; j < n; j++) eps[j] = gauss(rng); noises.push(eps);
            for (const sgn of [1, -1]) { for (let j = 0; j < n; j++) scratch[j] = theta[j] + sgn * sigma * eps[j]; rets.push({ i, sgn, r: evaluate(scratch, { ...evOpts, episodes: opts.trainEps || 10, seedBase: trainBase }).avgReturn }); }
        }
        // normalize returns to advantages
        const mean = rets.reduce((s, x) => s + x.r, 0) / rets.length; let sd = Math.sqrt(rets.reduce((s, x) => s + (x.r - mean) ** 2, 0) / rets.length) || 1;
        const grad = new Float32Array(n);
        for (const x of rets) { const adv = (x.r - mean) / sd; const eps = noises[x.i]; const c = adv * x.sgn; for (let j = 0; j < n; j++) grad[j] += c * eps[j]; }
        const scale = lr / (rets.length * sigma); for (let j = 0; j < n; j++) theta[j] += scale * grad[j];
        // full eval each iter, on a fixed battery, and keep the best (ES walks can drift off a good spot)
        // 2026-11-18 (unnumbered) -- TWO MORE OPTIONS, AND WITHOUT THEM NOTHING CHANGES. The battery above never steers the walk (it draws no random number and moves no weight): it only
        // chooses which point of the walk is handed back, and every training of every round chose on the same 16 or 24 lives. `batteryBase` is the battery's first seed (5000 unless given:
        // `seedBase: undefined` is evaluate()'s own default); `keep: "last"` hands back the walk's last point instead of the best (brain/FLY_COMPASS_TRAINER_WIP.md). The gate
        // tools/ship/flyCompassTrainer-selfcheck.mjs pins that without them the answers are the same to the bit, and tools/ship/paintingFly-selfcheck.mjs pins them as before.
        // 2026-11-18 (unnumbered) -- ONE MORE OPTION, AND WITHOUT IT NOTHING CHANGES. `onPoint` is handed a copy of the walk's point after each update, with the iteration, before the battery
        // scores it, so a round can choose the point another way (brain/FLY_HOME_CHOOSER_WIP.md). It draws no random number and its return value is ignored; tools/ship/flyHomeChooser-selfcheck.mjs
        // pins that with it the walk and the point handed back are the same to the bit.
        if (opts.onPoint) opts.onPoint(theta.slice(), it);
        const ev = evaluate(theta, { ...evOpts, episodes: opts.batteryEps || 24, seedBase: opts.batteryBase });
        const score = ev.dockRate * 1000 - ev.avgDist - (ev.avgCrashes || 0) * 200;   // docks, then closeness, penalize crashes
        if (score > best.score) best = { params: theta.slice(), score, ev };
        // v3969 -- AN OPTIONAL PER-ITERATION OBSERVER, AND IT IS OPTIONAL SO THAT NOTHING CHANGES WITHOUT ONE.
        //
        // The gates that actually train every ship round (dock, dock-hazard) call THIS trainer, not the
        // createTrainer/watchdog pair -- so wrapping the watchdog alone left them contributing nothing to the
        // lesson corpus. `history` is sampled only ~6 times per run, which is too coarse to see a plateau, and
        // the loop had no other way out. onIter is the smallest opening that fixes it: called AFTER best is
        // updated, given read-only numbers, and its return value is ignored. With no hook this line is a
        // branch that is never taken, and the gate verdicts are byte-identical -- asserted, not assumed.
        if (opts.onIter) { try { opts.onIter({ it, score, ev, bestScore: best.score }); } catch { /* an observer must never take the run down */ } }
        if (it % Math.max(1, (iters / 6) | 0) === 0 || it === iters - 1) history.push({ it, ...ev });
    }
    if (opts.keep === "last") return { params: theta.slice(), history, best: best.ev };
    return { params: best.params, history, best: best.ev };
}

export { FlightPolicy, DockEnv, rollout, evaluate, trainDockES, denseSums };
if (typeof module !== "undefined" && module.exports) module.exports = { FlightPolicy, DockEnv, rollout, evaluate, trainDockES, denseSums };
