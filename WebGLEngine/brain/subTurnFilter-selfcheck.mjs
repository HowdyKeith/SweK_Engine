// WebGLEngine/brain/subTurnFilter-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node brain/subTurnFilter-selfcheck.mjs      (about 20 s)
// SABOTAGED 2026-12-20, 32 mutants (14 in brain/subTurnFilter.mjs, 9 in the new lines of brain/subNoiseNav.mjs, 9 in the study), each alone on a backup copy and restored. FIRST PASS: 8 SURVIVORS -- the mixing step, the probability floor, the likelihood's determinant, the
//   symmetrisation, the imm velocity, the imm prediction, the imm update, one axis of the process-noise multiplier, the filter's interval, the observation ticks, the belief's observation time. Rows added: the covariances EXACTLY symmetric; the floor reached under random jumps and not
//   passed (400 deterministic trajectories: the worst probability 0.99998e-4); a golden of five noisy observations (the mean state and probabilities); a golden of twelve flights (seed 3, six filters, react-turn and react-stop: status, ticks, path, velocity error). SECOND PASS:
//   all 32 red. ONE FINDING ABOUT THE GATE ITSELF: the first pass of the `second write` mutant (the refusal of a second HELD36 write removed) WROTE brain/subFilterVariantsHeld36.jsonl from the gate's stub flights; the row now hands the command a writeFile that throws, and the stray file was deleted.
//   NOT CHECKED, said plainly: the goldens freeze what the filters do today and do not say it is right; the mean state of the IMM was not compared with an independent implementation.
//
// FOLLOW-UP 36 of brain/SUB_FIELD_NAV_WIP.md (the turn-aware filter and the filter variants), held to its word before HELD36 is flown:
//   1  THE CONSTANTS   the rate, the stay probability, the start probabilities, the 13 arms, the six filters, the set, the bars
//   2  THE MODELS      the transitions (constant velocity; a turn at plus and minus the rate), the process noise, the switching matrix, by hand
//   3  THE FILTER      a noiseless constant-velocity track held to a millimetre; a noiseless turning track tracked better than the constant-velocity filter; the probabilities; the prediction
//   4  THE ARMS        parseArm: the new names and the refusals; the old names keep their shape
//   5  THE FLIGHTS     the base values are the control; another interval is another flight; determinism; the record
//   6  THE STUDY       the registered judgements at each boundary, the cells, the command's arguments
"use strict";
// v4951 (the ship's rig verify) -- the --write row compared the command's NATIVE path (path.join) with a forward-slash endsWith, so it went red on the win32 rig;
// it now normalises separators before comparing. SABOTAGE (run, then tools/ship/subFilterVariantsStudy.mjs restored md5-identical): its output file named .json
// instead of .jsonl -> 2 RED, by name: the arms row and this write row, on linux.
import * as TF from "./subTurnFilter.mjs";
import * as NZ from "./subNoiseNav.mjs";
import * as R from "./subReactNav.mjs";
import * as H from "./subHardNav.mjs";
import * as V from "../tools/ship/subFilterVariantsStudy.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log("subTurnFilter-selfcheck -- the turn-aware filter and the filter variants\n");

console.log("1. THE CONSTANTS");
ok("!! the turn rate is the reacting ship's own (0.07 rad/s), the stay probability 0.96, the start 0.8/0.1/0.1, the start velocity sd 1 m/s", TF.TURN_W === 0.07 && TF.TURN_W === R.TURN_RATE && TF.STAY === 0.96 && same(TF.START, [0.8, 0.1, 0.1]) && TF.V0 === 1 && TF.MU_FLOOR === 1e-4);
ok("!! 13 arms (three references, kf at 1.5, 3, 6, the four variants at 3 m, imm at 1.5, 3, 6), six filters, imm@3 designated, kf@3 the control", V.ARMS.length === 13 && same(V.ARMS.slice(0, 3), ["any+replan", "any+predict+edge+yield", "est+predict+edge+yield"]) && same(V.ARMS.slice(3), ["kf@1.5", "kf@3", "kf@6", "kf@3/o0.25", "kf@3/o4", "kf@3/q0.3", "kf@3/q3", "imm@1.5", "imm@3", "imm@6"]) && same(V.FILTERS, ["kf@3", "kf@3/o0.25", "kf@3/o4", "kf@3/q0.3", "kf@3/q3", "imm@3"]) && V.DESIGNATED === "imm@3" && V.CONTROL === "kf@3");
ok("!! HELD36 is seeds 36001 to 36060; DEV is 1 to 30; the output file; the control seeds are FOLLOW-UP 14's", V.HELD36.length === 60 && V.HELD36[0] === 36001 && V.HELD36[59] === 36060 && V.SETS.held36 === V.HELD36 && same(V.SETS.dev, NZ.SETS.dev) && V.OUT === "brain/subFilterVariantsHeld36.jsonl" && same(V.CONTROL_SEEDS, [1, 2, 3, 4, 5]));
ok("!! the bars: price slack 1, stop gain 8, turn gain 3, rate 3, W3 2", same(V.THRESH, { priceSlack: 1, stopGain: 8, turnGain: 3, rate: 3, w3: 2 }));

console.log("\n2. THE MODELS");
{
    const cv = TF.transition(0, 2), p = TF.transition(1, 3), m = TF.transition(2, 3), w = 0.07, th = w * 3;
    ok("!! the constant-velocity transition is position += velocity x dt", same(cv, [[1, 0, 2, 0], [0, 1, 0, 2], [0, 0, 1, 0], [0, 0, 0, 1]]));
    ok("!! the turn at +w rotates the velocity by w dt (counter-clockwise) and curves the position: [vx, vy] = [1, 0] -> [cos, sin]; the position after dt is [sin/w, (1 - cos)/w]", near(p[2][2], Math.cos(th)) && near(p[3][2], Math.sin(th)) && near(p[0][2], Math.sin(th) / w) && near(p[1][2], (1 - Math.cos(th)) / w) && near(p[2][3], -Math.sin(th)) && near(p[0][3], -(1 - Math.cos(th)) / w));
    ok("!! the turn at -w is the mirror of the turn at +w (the sines change sign)", near(m[3][2], -Math.sin(th)) && near(m[1][2], -(1 - Math.cos(th)) / w) && near(m[2][2], p[2][2]) && near(m[0][2], p[0][2]));
    const Q = TF.processNoise(2, 0.5), q = 0.25;
    ok("!! the process noise of a white acceleration: dt^3/3, dt^2/2 and dt times the variance, on both axes, none across them", near(Q[0][0], q * 8 / 3) && near(Q[0][2], q * 2) && near(Q[2][2], q * 2) && Q[0][1] === 0 && Q[0][3] === 0 && Q[2][3] === 0 && near(Q[1][1], Q[0][0]) && near(Q[3][3], Q[2][2]));
    const P = TF.markov();
    ok("!! the switching matrix: 0.96 stays, 0.02 to each of the others, every row sums to 1", P.every((r, i) => near(r.reduce((a, b) => a + b, 0), 1) && near(r[i], 0.96) && r.every((v, j) => i === j || near(v, 0.02))));
}

console.log("\n3. THE FILTER");
{
    // a ship at constant velocity, observed exactly every second
    let f = TF.immInit([0, 0], [2, -1], 0.001); let tr = (t) => [2 * t, -1 * t];
    for (let t = 1; t <= 20; t++) f = TF.immStep(f, tr(t), 1, 0.5, 0.001);
    const m = TF.immMean(f);
    ok("!! a noiseless constant-velocity track is held to a millimetre in position and 0.01 m/s in velocity", near(m.p[0], 40, 1e-3) && near(m.p[1], -20, 1e-3) && near(m.v[0], 2, 1e-2) && near(m.v[1], -1, 1e-2), `p ${m.p.map((v) => v.toFixed(4))}, v ${m.v.map((v) => v.toFixed(4))}`);
    ok("the model probabilities sum to 1 and none is below the floor; the covariances stay symmetric", near(f.mu.reduce((a, b) => a + b, 0), 1, 1e-12) && f.mu.every((v) => v >= TF.MU_FLOOR - 1e-12) && f.P.every((P) => P.every((r, i) => r.every((v, j) => near(v, P[j][i], 1e-9)))));
    ok("!! on a constant-velocity track the constant-velocity model leads (probability over 0.5 and 0.2 over each turn model; the turn models stay alive at 1 s: the filter discriminates weakly)", f.mu[0] > 0.5 && f.mu[0] > f.mu[1] + 0.2 && f.mu[0] > f.mu[2] + 0.2, `mu ${f.mu.map((v) => v.toFixed(3))}`);
    ok("!! the prediction over tau on that track is position + velocity x tau to 0.2 m over 5 s (the turn models bend it a little); at tau 0 it is the mean", near(TF.immPredict(f, 5)[0], 50, 0.2) && near(TF.immPredict(f, 5)[1], -25, 0.2) && near(TF.immPredict(f, 0)[0], m.p[0], 1e-9) && near(TF.immPredict(f, 0)[1], m.p[1], 1e-9));
    // a ship turning at +w: its true position from the coordinated-turn model
    const w = TF.TURN_W, truth = (t) => [(2 * Math.sin(w * t)) / w, (2 * (1 - Math.cos(w * t))) / w], trueV = (t) => [2 * Math.cos(w * t), 2 * Math.sin(w * t)];
    let g = TF.immInit(truth(0), [2, 0], 0.001), kx = NZ.kfInit(truth(0)[0], 2, 0.001), ky = NZ.kfInit(truth(0)[1], 0, 0.001);
    for (let t = 1; t <= 40; t++) { g = TF.immStep(g, truth(t), 1, 0.5, 0.001); kx = NZ.kfStep(kx, truth(t)[0], 1, 0.5, 0.001); ky = NZ.kfStep(ky, truth(t)[1], 1, 0.5, 0.001); }
    const gv = TF.immMean(g).v, tv = trueV(40), eImm = Math.hypot(gv[0] - tv[0], gv[1] - tv[1]), eKf = Math.hypot(kx.v - tv[0], ky.v - tv[1]);
    ok("!! on a noiseless turn at the model's own rate the IMM's velocity error is below the constant-velocity filter's", eImm < eKf, `${eImm.toFixed(4)} against ${eKf.toFixed(4)}`);
    ok("!! the positive-turn model wins on that track (probability over 0.5) and the negative one does not", g.mu[1] > 0.5 && g.mu[1] > 4 * g.mu[2], `mu ${g.mu.map((v) => v.toFixed(3))}`);
    const mir = (t) => [(2 * Math.sin(w * t)) / w, -(2 * (1 - Math.cos(w * t))) / w];
    let h = TF.immInit(mir(0), [2, 0], 0.001); for (let t = 1; t <= 40; t++) h = TF.immStep(h, mir(t), 1, 0.5, 0.001);
    ok("!! the mirror track picks the negative-turn model", h.mu[2] > 0.5 && h.mu[2] > 4 * h.mu[1], `mu ${h.mu.map((v) => v.toFixed(3))}`);
    ok("!! the covariances are EXACTLY symmetric after a step (they are symmetrised)", f.P.every((P) => P.every((r, i) => r.every((v, j) => v === P[j][i]))) && g.P.every((P) => P.every((r, i) => r.every((v, j) => v === P[j][i]))));
    {   // the floor: random jumps of up to 30 m at a tight sigma push a model's probability to the floor and no further (a deterministic generator)
        let sd = 12345, worst = 1; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
        for (let k = 0; k < 400; k++) { const sg = [0.001, 0.01, 0.1, 1][k % 4]; let q = TF.immInit([0, 0], [rnd() * 4 - 2, rnd() * 4 - 2], sg); for (let t = 1; t <= 30; t++) { q = TF.immStep(q, [(rnd() - 0.5) * 60, (rnd() - 0.5) * 60], [0.25, 1, 4][k % 3], 0.5, sg); worst = Math.min(worst, ...q.mu); } }
        ok("!! the model probabilities never fall below the floor 1e-4 (to the renormalisation: 0.9998e-4), and under random jumps the floor is reached (it binds)", worst > 0.99 * TF.MU_FLOOR && worst < 1.0001 * TF.MU_FLOOR, `worst ${worst}`);
    }
    {   // a golden: five noisy observations of a ship, the mean state and the probabilities (what the filter does today, to 6 decimals; not a statement that it is right)
        let q = TF.immInit([0, 0], [2, -1], 0.5); for (const z of [[2.1, -0.8], [4.3, -2.2], [5.8, -2.9], [8.4, -4.1], [9.7, -5.3]]) q = TF.immStep(q, z, 1, 0.5, 0.5);
        const mm = TF.immMean(q), r6 = (v) => Number(v.toFixed(6));
        ok("!! golden: the mean state and the model probabilities after five observations", same([mm.p.map(r6), mm.v.map(r6), q.mu.map(r6)], [[9.866568, -5.255185], [1.795888, -1.143217], [0.696253, 0.133232, 0.170515]]), JSON.stringify([mm.p.map(r6), mm.v.map(r6), q.mu.map(r6)]));
    }
    const noisy = TF.immStep(TF.immInit([0, 0], [1, 0], 3), [50, 50], 1, 0.5, 3);
    ok("a gross outlier does not break the filter: finite state, probabilities summing to 1", noisy.x.every((x) => x.every(Number.isFinite)) && near(noisy.mu.reduce((a, b) => a + b, 0), 1, 1e-12));
    const z0 = TF.immInit([5, 6], [1, 2], 3);
    ok("immInit: the observation and the velocity guess in every model, the variances sigma^2 and 1, the start probabilities", z0.x.every((x) => same(x, [5, 6, 1, 2])) && z0.P.every((P) => P[0][0] === 9 && P[1][1] === 9 && P[2][2] === 1 && P[3][3] === 1 && P[0][1] === 0) && same(z0.mu, [0.8, 0.1, 0.1]));
}

console.log("\n4. THE ARMS");
ok("!! the old names keep exactly their old shape ({ kind, sigma })", same(NZ.parseArm("kf@3"), { kind: "kf", sigma: 3 }) && same(NZ.parseArm("diff@1.5"), { kind: "diff", sigma: 1.5 }) && same(NZ.parseArm("replan@3"), { kind: "replan-noisy", sigma: 3 }) && same(NZ.parseArm("any+replan"), { kind: "replan", sigma: 0 }));
ok("!! `imm@3` is { kind imm, sigma 3 }; `kf@3/o0.25/q3` carries obsS 0.25 and qMul 3; the order of the two does not matter", same(NZ.parseArm("imm@3"), { kind: "imm", sigma: 3 }) && same(NZ.parseArm("kf@3/o0.25/q3"), { kind: "kf", sigma: 3, obsS: 0.25, qMul: 3 }) && same({ ...NZ.parseArm("kf@3/q0.3/o4") }, { kind: "kf", sigma: 3, qMul: 0.3, obsS: 4 }));
ok("!! the interval and the process noise belong to kf only, each once and above zero: imm@3/o1, diff@3/q2, kf@3/o0, kf@3/o1/o2, kf@3/x1, kf@3/ are refused", [NZ.parseArm("imm@3/o1"), NZ.parseArm("diff@3/q2"), NZ.parseArm("kf@3/o0"), NZ.parseArm("kf@3/o1/o2"), NZ.parseArm("kf@3/x1"), NZ.parseArm("kf@3/")].every((x) => x === null));

console.log("\n5. THE FLIGHTS");
{
    const sc = H.hardScenario(3, "hard-traffic"), fly = (arm, b = "react-turn") => NZ.flyNoise(V.pilot, sc, arm, b), key = (r) => `${r.status}/${r.ticks}/${r.path.toFixed(6)}`;
    const base = fly("kf@3"), ctl = fly("kf@3/o1/q1");
    ok("!! kf@3/o1/q1 is kf@3, flight for flight (the options at their base values change nothing)", key(base) === key(ctl) && base.velErrMedian === ctl.velErrMedian);
    ok("another interval is another belief (kf@3/o0.25 differs from kf@3 in its velocity error)", fly("kf@3/o0.25").velErrMedian !== base.velErrMedian);
    ok("another process noise is another belief (kf@3/q3 differs)", fly("kf@3/q3").velErrMedian !== base.velErrMedian);
    const a = fly("imm@3"), b = fly("imm@3");
    ok("an imm flight is deterministic, carries filter imm, sigma 3 and a velocity error", key(a) === key(b) && a.filter === "imm" && a.sigma === 3 && Number.isFinite(a.velErrMedian));
    ok("the imm belief is not the kf belief (a different velocity error)", a.velErrMedian !== base.velErrMedian);
    const GOLD = { "react-turn|kf@3": "reached/4728/407.4510/0.50237", "react-turn|kf@3/o0.25": "reached/4294/389.9488/0.46899", "react-turn|kf@3/o4": "reached/4182/368.6854/0.66259", "react-turn|kf@3/q0.3": "reached/4793/410.7874/0.22895", "react-turn|kf@3/q3": "reached/4494/401.8353/1.13519", "react-turn|imm@3": "collided/3356/286.7684/0.51974",
        "react-stop|kf@3": "reached/4004/372.2005/0.55526", "react-stop|kf@3/o0.25": "reached/4208/389.4591/0.54726", "react-stop|kf@3/o4": "reached/4245/376.4610/0.72373", "react-stop|kf@3/q0.3": "reached/4212/385.8645/0.23665", "react-stop|kf@3/q3": "reached/4203/379.4232/1.16511", "react-stop|imm@3": "reached/4183/376.0805/0.58905" };
    const got = {}; for (const bh of ["react-turn", "react-stop"]) for (const arm of ["kf@3", "kf@3/o0.25", "kf@3/o4", "kf@3/q0.3", "kf@3/q3", "imm@3"]) { const r = fly(arm, bh); got[`${bh}|${arm}`] = `${r.status}/${r.ticks}/${r.path.toFixed(4)}/${r.velErrMedian.toFixed(5)}`; }
    ok("!! golden: seed 3 of hard-traffic, six filters in react-turn and react-stop: the status, ticks, path and velocity error (what they do today; not a statement that it is right)", same(got, GOLD), Object.keys(GOLD).filter((k2) => got[k2] !== GOLD[k2]).join(", "));
    ok("an unknown arm is refused and names the arms", (() => { try { fly("imm@3/o1"); return false; } catch (e) { return String(e.message).includes("unknown arm"); } })());
}

console.log("\n6. THE STUDY");
{
    const sumOf = (cnt) => { const cells = {}; for (const b of R.BEHAVIOURS) { cells[b] = {}; for (const arm of V.ARMS) cells[b][arm] = { n: 60, reached: (cnt[b] && cnt[b][arm] !== undefined) ? cnt[b][arm] : 30, rate: 0.5, collided: 0, left: 0, timeout: 0, medianTime: 100, velErrMedian: 0.5 }; } return { cells }; };
    const N = "any+predict+edge+yield", D = "imm@3";
    let w = V.worth(sumOf({ "react-none": { [N]: 40, [D]: 39 }, "react-stop": { [N]: 30, [D]: 38 }, "react-turn": { [N]: 30, [D]: 33 } }), D);
    ok("!! WORTH ITS COST at exactly the bars: price -1 (39 of 40), stop +8, turn +3", w.price && w.stop && w.turn && w.worth && w.held === 3);
    w = V.worth(sumOf({ "react-none": { [N]: 40, [D]: 38 }, "react-stop": { [N]: 30, [D]: 38 }, "react-turn": { [N]: 30, [D]: 33 } }), D);
    ok("!! the price fails at -2 (38 of 40)", !w.price && w.stop && w.turn && !w.worth && w.held === 2);
    w = V.worth(sumOf({ "react-none": { [N]: 40, [D]: 40 }, "react-stop": { [N]: 30, [D]: 37 }, "react-turn": { [N]: 30, [D]: 33 } }), D);
    ok("!! the stop gain fails at +7", w.price && !w.stop && w.turn && w.held === 2);
    w = V.worth(sumOf({ "react-none": { [N]: 40, [D]: 40 }, "react-stop": { [N]: 30, [D]: 38 }, "react-turn": { [N]: 30, [D]: 32 } }), D);
    ok("!! the turn gain fails at +2", w.price && w.stop && !w.turn && w.held === 2);
    ok("a missing cell is a miss, never a throw", (() => { const q = V.worth({ cells: {} }, D); return q.worth === false && q.held === 0; })());
    const base = { "react-none": { [N]: 40, [D]: 40, "kf@3": 40, "kf@3/o0.25": 43, "kf@3/o4": 40 }, "react-stop": { [N]: 30, [D]: 38, "kf@3": 38, "kf@3/o4": 37 }, "react-turn": { [N]: 30, [D]: 33, "kf@3": 33, "kf@3/q3": 35 } };
    let j = V.judge(sumOf(base), true);
    ok("!! SUPPORTED when imm@3 is worth its cost; RATE at +3 holds; W1 and W2 and W3 at their bars; W4 to W8", j.verdict === "SUPPORTED" && j.rate && j.w1 && j.w2 && j.w3 && j.w4 && j.w5 && j.w6 && j.w7 && j.w8 && j.controls);
    j = V.judge(sumOf({ ...base, "react-none": { ...base["react-none"], "kf@3/o0.25": 42 }, "react-turn": { ...base["react-turn"], "kf@3/q3": 34 } }), false);
    ok("!! RATE and W1 fail at +2; W3 fails at +1; the controls flag carries", !j.rate && !j.w1 && !j.w3 && j.controls === false);
    j = V.judge(sumOf({ ...base, "react-stop": { ...base["react-stop"], "kf@3/o4": 38 } }), true);
    ok("!! W2 needs FEWER (equal fails)", j.w2 === false);
    j = V.judge(sumOf({ ...base, "react-turn": { ...base["react-turn"], [D]: 32 } }), true);
    ok("!! W8 is imm@3 at least kf@3 in react-turn (32 against 33 misses); the verdict is PARTLY (two of three)", j.w8 === false && j.verdict === "PARTLY SUPPORTED");
    j = V.judge(sumOf({ ...base, "react-turn": { ...base["react-turn"], [D]: 31 }, "react-stop": { ...base["react-stop"], [D]: 37 } }), true);
    ok("one of three: NOT SUPPORTED", j.verdict === "NOT SUPPORTED");
    ok("per-filter results are in judge().per for each of the six filters", same(Object.keys(V.judge(sumOf(base), true).per), V.FILTERS));
    const runs = [{ behaviour: "react-none", arm: "kf@3", status: "reached", reached: true, t: 10, velErrMedian: 0.4 }, { behaviour: "react-none", arm: "kf@3", status: "collided", t: null, velErrMedian: 0.6 }, { behaviour: "react-none", arm: "kf@3", status: "timeout", t: null, velErrMedian: null }, { behaviour: "react-stop", arm: "imm@3", status: "left", t: null, velErrMedian: 1 }];
    const cs = V.summarize(runs).cells;
    ok("!! summarize counts reached, collided, left, timeout per behaviour and arm, the median time of arrivals and the median velocity error of the flights that have one", cs["react-none"]["kf@3"].n === 3 && cs["react-none"]["kf@3"].reached === 1 && cs["react-none"]["kf@3"].collided === 1 && cs["react-none"]["kf@3"].timeout === 1 && cs["react-none"]["kf@3"].medianTime === 10 && near(cs["react-none"]["kf@3"].velErrMedian, 0.5) && cs["react-stop"]["imm@3"].left === 1 && !cs["react-turn"]);
    ok("the table and the text name every filter and every prediction", V.table({ cells: sumOf({}).cells }, "t").split("\n").length === 2 + 3 * 13 && V.FILTERS.every((f) => V.verdictText(V.judge(sumOf({}), true)).includes(f)) && ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "RATE"].every((p) => V.verdictText(V.judge(sumOf({}), true)).includes(p)));
    const kc = V.controlCheck(() => ({ status: "reached", ticks: 5, path: 1 }));
    ok("the control passes when the base-value flight equals kf@3 and fails, naming the flights, when it does not", kc.ok && kc.checked === 15 && (() => { let n = 0; const bad = V.controlCheck((p, sc, arm) => ({ status: "reached", ticks: arm === "kf@3" ? 5 : 6, path: 1 })); return !bad.ok && bad.bad.length === 15 && n === 0; })());
    const errs = []; const cmd = (a, io = {}) => V.command(a, { out: () => {}, err: (m) => errs.push(m), exists: () => false, controls: () => ({ ok: true, checked: 0, bad: [] }), fly: (p, sc, arm, b) => ({ arm, behaviour: b, seed: sc.seed, status: "reached", reached: true, t: 1, path: 1, ticks: 1, velErrMedian: 0.1 }), ...io });
    ok("!! the command refuses an unknown set or argument, --write with dev, --write with --seeds, bad numbers, and a second write of HELD36", cmd(["--set", "x"]) === 2 && cmd(["--bogus"]) === 2 && cmd(["--write"], { writeFile: () => {} }) === 2 && cmd(["--set", "held36", "--seeds", "2", "--write"]) === 2 && cmd(["--seeds", "0"]) === 2 && cmd(["--seeds", "1.5"]) === 2 && cmd(["--set", "held36", "--write"], { exists: () => true, writeFile: () => { throw new Error("wrote a second HELD36"); } }) === 2);
    let wrote = null;
    ok("--set held36 --write writes one line per flight (60 x 3 x 13 = 2340) to brain/subFilterVariantsHeld36.jsonl", cmd(["--set", "held36", "--write"], { writeFile: (f, d) => { wrote = [f, d]; } }) === 0 && wrote[0].replace(/\\/g, "/").endsWith("brain/subFilterVariantsHeld36.jsonl") && wrote[1].trim().split("\n").length === 2340 && JSON.parse(wrote[1].split("\n")[0]).set === "held36");
    const order = []; cmd(["--set", "dev", "--seeds", "1"], { fly: (p, sc, arm, b) => { order.push(`${b}|${arm}`); return { arm, behaviour: b, seed: sc.seed, status: "reached", reached: true, t: 1, path: 1, ticks: 1, velErrMedian: 0.1 }; } });
    ok("the flights go scenario-major, then behaviour, then arm (the arm list's order)", order.length === 39 && order[0] === "react-none|any+replan" && order[12] === "react-none|imm@6" && order[13] === "react-turn|any+replan");
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exitCode = fails === 0 ? 0 : 1;
