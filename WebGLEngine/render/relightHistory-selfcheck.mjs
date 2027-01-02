// WebGLEngine/render/relightHistory-selfcheck.mjs -- round 102 (pre-registration section 226): the history relit for the light's change
//
//   node render/relightHistory-selfcheck.mjs
//
// The rule on hand-built scenes; the accumulation against a second one written here; the round's test on eight non-dataset scenes against each arm graded
// by hand; the command, the round and the section. Dataset seeds are never rendered.
//
// SABOTAGE (2026-12-24), each in its own worktree, 24 of 24 red and the unchanged tree 0: O1 the ground blocks -> 1; O2 a light blocks -> 6; O3 a sphere beyond the
//   light blocks -> 1; O4 no shadows -> 3; O5 no ratio limit -> 2; O6 conductors relit -> 2; O7 D_then at P with the vectors on -> 1; O8 D_then from this frame -> 3;
//   O9 the ratio upside down -> 2; O10 the cap on every pixel -> 4; O11 the unclamped twin not relit -> 1; O12 a cap of 4 -> 2; O13 Bt_S given the vectors -> 1;
//   O14 the twin clamped -> 1; O15 H102b against Bt -> 2; O16 C2 against Bt -> 1; O17 the cells from Bt_S -> 1; O18 the 1 % dropped -> 1; O19 the shared frame
//   unchecked -> 1; O20 the lights' arm moving the objects -> 2; O21 the rest graded on the movers -> 1; O22 the command overwrites -> 1. O23 a seed range taken twice
//   -> 2 in denoiseScenes-selfcheck; O24 the job running round 101 -> 1 in studyJobs-selfcheck.
// SECTION 227 (the verdict), section 4's rows: V1 the run's commit in the results file, V3 H102b's figure in the section, V4 the section saying it ships -> 1 red each;
//   V2 the harm line turned to need a gain of 2 % -> 1 red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), imp = (p) => import(pathToFileURL(path.join(ENG, p)).href), t0 = Date.now();
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const RL = await imp("render/relightHistory.mjs"), M = await imp("render/movingScenes.mjs"), D = await imp("render/denoiseScenes.mjs"), T = await imp("render/learnedUpscaleTemporal.mjs"), LT = await imp("render/learnedUpscaleTemporalStudy.mjs");
const DT = await imp("render/denoiseTemporal.mjs"), TU = await imp("render/denoiseTemporalUpscale.mjs"), { decodeNet } = await imp("render/denoiseDevice.mjs"), { gradeDisplay } = await imp("render/learnedUpscaleStudy.mjs"), { effects, signFlipUpper } = await imp("render/denoiseStats.mjs");
const { compositeEmitters } = await imp("render/denoiseUpscale.mjs"), { SHIPPED_NET } = await imp("render/denoiseStudy.mjs");
const rd = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), mean = (a) => a.reduce((q, v) => q + v, 0) / a.length, near = (a, b, e = 1e-12) => Math.abs(a - b) <= e, same = (a, b) => a.length === b.length && Array.from(a).every((v, i) => Object.is(v, b[i]));

console.log("\n1. THE RULE, ON SCENES BUILT BY HAND");
const ground = { centre: [0, -100, 0], radius: 100, albedo: [0.5, 0.5, 0.5] }, light = { centre: [0, 4, 0], radius: 0.5, albedo: 0, emit: [8, 4, 2] }, up = [0, 1, 0], sky = () => 0.1;
{
    const d = RL.directLight([ground, light], sky, [0, 0, 0], up), g = [[0, 4, 0], [0.35, 4, 0], [-0.35, 4, 0], [0, 4, 0.35], [0, 4, -0.35]].map(([x, y, z]) => { const r = Math.hypot(x, y, z); return (y / r) * (0.5 / r) ** 2; });
    ok("!! directLight: 0.7 of the sky plus, a channel, emit x the mean over the light's five points of cos (r / d)^2", [8, 4, 2].every((e, c) => near(d[c], 0.07 + e * mean(g))), d.map((v) => v.toFixed(5)).join(", "));
    const half = RL.directLight([ground, light], sky, [0, 0, 0], [0, -1, 0]), two = RL.directLight([ground, light, { ...light, emit: 3 }], (n) => [n[1], 0.2, 0.3], [0, 0, 0], up);
    ok("  a surface facing away takes the sky alone; two lights add; a coloured sky is read at the normal and a plain emit is white", half.every((v) => near(v, 0.07)) && [11 * mean(g) + 0.7, 7 * mean(g) + 0.14, 5 * mean(g) + 0.21].every((v, c) => near(two[c], v)));
    const ball = (y, radius = 1.2, x = 0) => ({ centre: [x, y, 0], radius, albedo: [0.5, 0.5, 0.5] }), at = (s) => RL.directLight([ground, light, ...s], sky, [0, 0, 0], up)[0];
    ok("!! a sphere between the point and the light darkens it: a large one to the sky alone, a small one to four of the five points, one off to the side not at all",
        near(at([ball(2)]), 0.07) && near(at([ball(3.9, 0.1)]), 0.07 + 8 * (mean(g) - g[0] / 5)) && near(at([ball(2, 1.2, 3)]), d[0]));
    ok("!! a sphere BEYOND the light, one BEHIND the point, the ground and another light block nothing",
        near(at([ball(6)]), d[0]) && near(at([ball(-3)]), d[0]) && near(at([{ ...light, centre: [0, 2, 0], emit: 1e-300 }]), d[0], 1e-9) && RL.occluded([ball(2), light], [0, 0, 0], up, 4) === false && RL.occluded([ground, ball(2)], [0, 0, 0], up, 4) === true);
    ok("  a point on a sphere is not hidden from the light by its own sphere, and is on the far side", (() => { const s = ball(1, 1); return near(RL.directLight([ground, light, s], sky, [0, 2, 0], up)[0], RL.directLight([ground, light], sky, [0, 2, 0], up)[0]) && near(RL.directLight([ground, light, s], sky, [0, 0, 0], [0, -1, 0])[0], 0.07); })());
    ok("!! relightRatio: (now + 0.01) / (then + 0.01) held in 1/4 .. 4, exactly 1 where nothing changed", near(RL.relightRatio(0.2, 0.1), 0.21 / 0.11) && RL.relightRatio(9, 0.01) === 4 && RL.relightRatio(0, 5) === 0.25 && RL.relightRatio(0.3, 0.3) === 1 && RL.relightRatio(0, 0) === 1);
    ok("  only a diffuse surface is relit: not a light, a conductor or a dielectric", RL.relit(ground) && RL.relit({ albedo: [1, 1, 1], sigma: 0.3 }) && !RL.relit(light) && !RL.relit({ roughness: 0.2, F0: [1, 1, 1] }) && !RL.relit({ roughness: 0.05, ior: 1.5 }));
    ok("  section 226's constants, frozen: 0.7 of the sky, five points at 0 and +-0.7 r along x and z, 0.01, 4, 3 frames", RL.SKY_WEIGHT === 0.7 && RL.RATIO_EPS === 0.01 && RL.RATIO_MAX === 4 && RL.MOVER_CAP === 3 && Object.isFrozen(RL.LIGHT_POINTS) && JSON.stringify(RL.LIGHT_POINTS) === "[[0,0,0],[0.7,0,0],[-0.7,0,0],[0,0,0.7],[0,0,-0.7]]");
}

console.log("\n2. THE ACCUMULATION, AGAINST A SECOND ONE WRITTEN HERE");
const net = decodeNet(rd(SHIPPED_NET).net), W = 32, seqOf = (fam, sd, motion) => { const S = D.makeScene(fam, sd), frames = T.exampleFrames(S, net, { W, sppIn: 2, motion }), eyes = DT.cameraPath(S).eyes; return { S, frames, scenes: eyes.map((_, f) => M.sceneAt(S, motion, f)), geo: eyes.map((e, f) => DT.firstHits({ ...S, scene: M.sceneAt(S, motion, f) }, e, W, W)) }; };
/** Bt with a relit history from section 226's words: `mv` turns the vectors and the cap on. */
function second({ S, frames, geo, scenes }, vel, mv, clamp) {
    const N = W * W; let A = TU.shiftResample(frames[0].y, W, W, ...frames[0].shift), n = new Float64Array(N).fill(1), off = 0;
    for (let f = 1; f < 8; f++) {
        const cur = TU.shiftResample(frames[f].y, W, W, ...frames[f].shift), R = DT.reproject(geo[f - 1], geo[f], W, W, mv ? vel : null), A2 = Float64Array.from(cur), n2 = new Float64Array(N).fill(1);
        for (let p = 0; p < N; p++) {
            if (!R.valid[p]) continue;
            const o = geo[f].obj[p], v = (mv && vel[o]) || [0, 0, 0], s = S.scene[o], P = [0, 1, 2].map((c) => geo[f].pos[3 * p + c]), Nn = [0, 1, 2].map((c) => geo[f].nrm[3 * p + c]);
            let len = 0; const h = [0, 0, 0]; for (let k = 0; k < 4; k++) { const q = R.taps[4 * p + k]; if (q >= 0) { len += R.wts[4 * p + k] * n[q]; for (let c = 0; c < 3; c++) h[c] += R.wts[4 * p + k] * A[3 * q + c]; } }
            if (s.albedo && !s.emit && !s.ior && !s.F0) { const a = RL.directLight(scenes[f], S.sky, P, Nn), b = RL.directLight(scenes[f - 1], S.sky, P.map((x, c) => x - v[c]), Nn), k = a.map((x, c) => Math.min(4, Math.max(0.25, (x + 0.01) / (b[c] + 0.01)))); for (let c = 0; c < 3; c++) h[c] *= k[c]; if (f === 7 && k.some((x) => x > 1.01 || x < 0.99)) off++; }
            if (clamp) for (let c = 0; c < 3; c++) { const x = p % W, y = (p - x) / W, w = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (x + i >= 0 && x + i < W && y + j >= 0 && y + j < W) w.push(cur[((y + j) * W + x + i) * 3 + c]); h[c] = Math.min(Math.max(h[c], Math.min(...w)), Math.max(...w)); }
            n2[p] = Math.min(len + 1, mv && vel[o] ? 3 : 8); for (let c = 0; c < 3; c++) A2[3 * p + c] = h[c] + (cur[3 * p + c] - h[c]) / n2[p];
        }
        A = A2; n = n2;
    }
    return { A, n, share: off / N };
}
const close = (a, b) => a.length === b.length && Array.from(a).every((v, i) => Math.abs(v - b[i]) <= 1e-12 * Math.max(1, Math.abs(b[i])));
{
    const rows = [["R", 990950], ["C", 990951], ["C", 990953]].map(([fam, sd]) => { const S = D.makeScene(fam, sd), motion = M.sceneMotion(S), q = seqOf(fam, sd, motion), vel = M.velocities(S, motion), acc = (o) => TU.accumulateUpscaled(q.frames, q.geo, W, W, o), r = RL.relighter({ scenes: q.scenes, sky: S.sky }), rv = RL.relighter({ scenes: q.scenes, sky: S.sky, vel });
        return { q, S, vel, motion, bt: acc({}), s: acc({ relight: r }), su: acc({ relight: r, clamp: false }), sv: acc({ relight: rv, vel, moverCap: 3 }), svu: acc({ relight: rv, vel, moverCap: 3, clamp: false }), mv: acc({ vel }) }; });
    ok("!! *** Bt_S and Bt_SV, clamped and not, are the second accumulation's, light and history length ***", rows.every((x) => [[x.s, 0, 1], [x.su, 0, 0], [x.sv, 1, 1], [x.svu, 1, 0]].every(([a, mv, c]) => { const b = second(x.q, x.vel, mv, c); return close(a.A, b.A) && close(a.n, b.n) && a.relitShare === b.share; })), "shares " + rows.map((x) => x.s.relitShare.toFixed(3)).join(", "));
    ok("!! ...and they are not Bt: the relit history moves pixels that are not movers, where section 180's vectors move none", rows.every((x) => { const g = x.q.geo[7].obj, rest = (a) => [...g].some((o, p) => !x.vel[o] && [0, 1, 2].some((c) => a.A[3 * p + c] !== x.bt.A[3 * p + c])); return rest(x.s) && !rest(x.mv); }) && rows.some((x) => !same(x.s.A, x.sv.A)));
    ok("  Bt_S keeps Bt's history lengths; Bt_SV holds the movers' at 3 and every other pixel's as they were", rows.every((x) => same(x.s.n, x.bt.n) && [...x.q.geo[7].obj].every((o, p) => (x.vel[o] ? x.sv.n[p] <= 3 : x.sv.n[p] === x.bt.n[p]))) && rows.some((x) => Math.max(...x.bt.n) > 3));
    const st = [["R", 990950], ["C", 990951]].map(([fam, sd]) => { const q = seqOf(fam, sd, null), acc = (o) => TU.accumulateUpscaled(q.frames, q.geo, W, W, o); return [acc({}), acc({ relight: RL.relighter({ scenes: q.scenes, sky: q.S.sky }) }), acc({ relight: RL.relighter({ scenes: q.scenes, sky: q.S.sky, vel: [] }), vel: [], moverCap: 3 })]; });
    ok("!! *** a still scene is Bt bit for bit under both rules, and no pixel's ratio is off 1 ***", st.every(([b, s, sv]) => same(b.A, s.A) && same(b.n, s.n) && same(b.A, sv.A) && same(b.n, sv.n) && s.relitShare === 0));
    const x = rows[1], e = T.temporalExample("C", 990951, net, { W, sppIn: 2, sppRef: 2, motion: x.motion, relight: true }), plain = T.temporalExample("C", 990951, net, { W, sppIn: 2, sppRef: 2, motion: x.motion }), g17 = (a) => Array.from({ length: W * W * 3 }, (_, i) => a[((i / 3) | 0) * 17 + (i % 3)]), chan = (a, k) => Array.from({ length: W * W * 3 }, (_, i) => a[((i / 3) | 0) * 17 + k + (i % 3)]);
    ok("!! temporalExample's `rl`: a net's input on each history is that history, its unclamped twin and its n, the other channels Bt's; its light is the history composited; without the option nothing is added and Bt is unchanged",
        [["s", x.s, x.su], ["sv", x.sv, x.svu]].every(([k, a, u]) => { const r = e.rl[k]; return same(g17(r.x), a.A) && same(chan(r.x, 3), u.A) && a.n.every((v, p) => r.x[p * 17 + 9] === v / 8) && [6, 7, 8, 10, 11, 12, 13, 14, 15, 16].every((c) => e.x.every((v, i) => i % 17 !== c || r.x[i] === v)) && same(r.bt, compositeEmitters(a.A, { cov: e.cov, E: e.E })) && near(r.n, mean(a.n)) && r.share === a.relitShare; }) &&
        !("rl" in plain) && same(plain.bt, e.bt) && same(plain.x, e.x));
    let e1 = null, e2 = null, e3 = null; const tr = (f) => { try { f(); } catch (z) { return z.message; } return null; };
    e1 = tr(() => TU.accumulateUpscaled(x.q.frames, x.q.geo, W, W, { moverCap: 3 })); e2 = tr(() => TU.accumulateUpscaled(x.q.frames, x.q.geo, W, W, { moverCap: 9, vel: x.vel })); e3 = tr(() => T.temporalExample("C", 990951, net, { W, sppIn: 2, sppRef: 2, relight: true }));
    ok("  a cap without velocities, a cap past the frames and a relit history without a motion are refused by name", /got 3 with no velocities/.test(e1 || "") && /got 9$/.test(e2 || "") && /relit history needs a motion/.test(e3 || ""));
}

ok("round 104's withoutMetal stops the conductors alone (render/metalMovers-selfcheck.mjs asks the rest)", RL.withoutMetal([[1, 0, 0], [2, 0, 0], null], [{ F0: [1, 1, 1] }, { ior: 1.5 }, { F0: [1, 1, 1] }]).map((v) => (v ? v[0] : 0)).join() === "0,2,0");

console.log("\n3. ROUND 102's TEST");
{
    const R = LT.ROUND_UPSCALE_RELIGHT_102, R72 = LT.ROUND_UPSCALE_TEMPORAL_72, G = await imp("render/learnedUpscaleTemporalGPU.mjs"), J = JSON.stringify;
    ok("!! the round: a test only at round 72's settings, its own 48 scenes, C1 at 44, the 1 % rule, its own file; the nets are the GPU classes' defaults with their shuffled-target nets",
        R === LT.temporalRound(102) && R.testOnly && R.net === null && R.c1Min === 44 && R.minGain === 0.01 && ["image", "sppIn", "sppRefTest", "test"].every((k) => R[k] === R72[k]) && R.splits === D.SPLITS_UPSCALE_RELIGHT_102 && R.results === "render/denoise-results-upscale-relight-r102.json" &&
        J(R.nets) === J([{ name: "U_TN", net: G.UTN_NET, c2: G.UTH_NET }, { name: "U_TQN", net: G.UTQN_NET, c2: G.UTQN_NET }]) && G.utNetFor("win32/nvidia/pascal") === G.UTN_NET && G.utNetFor("win32/intel/gen-9") === G.UTQN_NET);
    ok("  the four hypotheses are section 226's table", Object.isFrozen(LT.RELIGHT_HYPOTHESES) && LT.RELIGHT_HYPOTHESES.map((h) => `${h.id} ${h.arm} > ${h.ref}`).join("; ") === "H102a s > bt; H102b sv > s; H102c U_TN@sv > U_TN@bt; H102d U_TQN@sv > U_TQN@bt");
    const nets = Object.fromEntries(R.nets.map((n) => { const t = rd(n.net); return [n.name, decodeNet(t.runs.find((x) => x.seed === t.candidate).net)]; })), c2 = Object.fromEntries(R.nets.map((n) => [n.name, decodeNet(rd(n.c2).c2.net)]));
    const seeds = [990950, 990952, 990954, 990956, 990951, 990953, 990955, 990957], F = ["R", "R", "R", "R", "C", "C", "C", "C"], sp = { T1: { family: "R+C", families: F, seeds } }, o = { W, sppIn: 2, sppRef: 16 }, names = ["U_TN", "U_TQN"], HI = ["bt", "s", "sv"];
    const { openCache, saveRecord, loadRecord } = await imp("render/denoiseCache.mjs"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "r102-")), cache = openCache(dir, { results: "x", commit: "y", diff: "z" });
    const run = (more = {}) => LT.runRelightTest({ splits: sp, net, nets, c2, c1Min: 0, cache, ...o, ...more }), out = run(), T1 = out.tables, S2 = out.secondary, H = out.verdict.hypotheses, again = run();
    const hand = seeds.map((sd, i) => { const S = D.makeScene(F[i], sd), so = { ...o, ref2: true, relight: true }; return { objects: T.temporalExample(F[i], sd, net, { ...so, motion: M.sceneMotion(S) }), lights: T.temporalExample(F[i], sd, net, { ...so, motion: M.lightMotion(S) }) }; });
    const on = (e, h) => (h === "bt" ? e : { ...e, x: e.rl[h].x, bt: e.rl[h].bt }), y = (e, a) => { const [k, h] = a.split("@"); return h ? T.temporalChain(nets[k], on(e, h)) : on(e, k).bt; }, arms = [...HI, ...names.flatMap((k) => HI.map((h) => `${k}@${h}`))];
    ok("!! *** each scene with its objects and with its lights moving, the three histories and both nets on each graded as by hand; one frame and the noisy input from the shared frame ***",
        ["objects", "lights"].every((m) => arms.every((a) => same(T1[m][a], hand.map((e) => gradeDisplay(y(e[m], a), e[m]))))) && same(T1.b1, hand.map((e) => gradeDisplay(e.lights.b1, e.objects))) && same(T1.noisy, hand.map((e) => gradeDisplay(e.lights.noisy, e.objects))) && new Set(arms.map((a) => T1.objects[a].join())).size === 9);
    const O = T1.objects;
    ok("!! *** the four hypotheses, objects moving, each against its own reference, together under Holm ***", same(H.H102a.d, effects(O.bt, O.s)) && same(H.H102b.d, effects(O.s, O.sv)) && same(H.H102c.d, effects(O["U_TN@bt"], O["U_TN@sv"])) && same(H.H102d.d, effects(O["U_TQN@bt"], O["U_TQN@sv"])) &&
        Object.keys(H).length === 4 && Object.values(H).map((h) => h.threshold).sort((a, b) => a - b).join() === [0.05 / 4, 0.05 / 3, 0.05 / 2, 0.05].join(), Object.values(H).map((h) => (100 * h.meanD).toFixed(1) + " %").join(", "));
    const c2h = names.map((k) => mean(effects(O.sv, hand.map((e) => gradeDisplay(T.temporalChain(c2[k], on(e.objects, "sv")), e.objects)))));
    ok("  C2 is each net's shuffled-target net on Bt_SV against Bt_SV, the better one the verdict's", S2.c2MeanD.U_TN === c2h[0] && S2.c2MeanD.U_TQN === c2h[1] && out.verdict.controls.C2.meanD === Math.max(...c2h) && out.verdict.controls.C2.citedFrom === 102 && c2h[0] !== c2h[1]);
    const four = (x, f) => (f === "R" ? x.slice(0, 4) : x.slice(4)), cmp = (r, x) => { const d = effects(r, x); return [mean(d), d.filter((v) => v > 0).length, r.length, signFlipUpper(d), signFlipUpper(d.map((v) => -v)), 1 - mean(x) / mean(r)]; }, eq = (c, r, x) => same([c.meanD, c.lower, c.n, c.pLower, c.pRefLower, c.ratio], cmp(r, x));
    ok("!! each net's four cells are its chain on Bt_SV over its chain on Bt, by motion and family", names.every((k) => S2.byNet[k].cells.length === 4 && ["objects", "lights"].every((m) => ["R", "C"].every((f) => eq(S2.byNet[k].cells.find((c) => c.motion === m && c.family === f), four(T1[m][`${k}@bt`], f), four(T1[m][`${k}@sv`], f))))));
    ok("  the descriptive tables: each history over Bt and over one frame, each net on each history over it on Bt, by family; the movers and the rest; the lengths, the shares and the speeds",
        ["objects", "lights"].every((m) => { const q = T1[m], v = S2.over[m]; return eq(v.s.all, q.bt, q.s) && eq(v.sv.C, four(q.bt, "C"), four(q.sv, "C")) && eq(v.svOverS.R, four(q.s, "R"), four(q.sv, "R")) && HI.every((h) => eq(v.b1[h], T1.b1, q[h]) && same(S2.history[m][h], hand.map((e) => LT.meanHistory(on(e[m], h))))) && names.every((k) => eq(v[k].s.all, q[`${k}@bt`], q[`${k}@s`]) && eq(v[k].sv.R, four(q[`${k}@bt`], "R"), four(q[`${k}@sv`], "R"))) && ["s", "sv"].every((h) => same(S2.relitShare[m][h], hand.map((e) => e[m].rl[h].share))); }) &&
        ["b1", ...arms].every((a) => { const g = (inv) => hand.map((e) => LT.maskedDisplay(a === "b1" ? e.objects.b1 : y(e.objects, a), e.objects.ref, Uint8Array.from(e.objects.mover, (v) => (inv ? 1 - v : v)))); return same(S2.mover[a], g(false)) && same(S2.rest[a], g(true)); }) && same(S2.mover.share, hand.map((e) => mean([...e.objects.mover]))) &&
        eq(S2.parts.sv.mover, S2.mover.bt, S2.mover.sv) && eq(S2.parts["U_TN@s"].rest, S2.rest["U_TN@bt"], S2.rest["U_TN@s"]) && same(S2.speeds.lights[4], M.lightMotion(D.makeScene("C", 990951)).map((q) => Math.hypot(q.v[0], q.v[2]))));
    ok("  with the lights moving, Bt_SV is Bt_S off the visible lights (nothing else moves)", hand.every((e) => e.lights.mover.every((v, p) => v || [0, 1, 2].every((c) => near(e.lights.rl.s.bt[3 * p + c], e.lights.rl.sv.bt[3 * p + c], 1e-9)) || e.lights.cov[p] > 0 || nearLight(e.lights, p))));
    const lose = run({ nets: { U_TN: nets.U_TN, U_TQN: nets.U_TQN }, minGain: 100 }), gone = run({ c1Min: 9 }), sup = (r) => Object.entries(r.verdict.hypotheses).map(([k, h]) => h.status === "supported" && h.meanD >= 0.01 === r.secondary.holds[k] || (h.status !== "supported" && r.secondary.holds[k] === false));
    ok("!! a hypothesis holds only if supported AND at least the round's 1 %; a net's outcome follows its own hypothesis and its cells; a run the controls stop has none", sup(out).every(Boolean) && Object.values(lose.secondary.holds).every((v) => v === false) && names.every((k, i) => { const b = S2.byNet[k], id = ["H102c", "H102d"][i]; return Object.keys(b.holds).join() === id && b.holds[id] === S2.holds[id] && b.outcome === LT.motionOutcome(b.cells, [S2.holds[id]]) && gone.secondary.byNet[k].outcome === null; }) &&
        gone.verdict.run === "not reported" && Object.values(gone.secondary.holds).every((v) => v === false), JSON.stringify(S2.holds));
    ok("  determinism is asked of both nets; the cache holds two sequences a scene and a second run renders none, the same tables bit for bit", out.determinism === true && cache.misses === 16 && ["objects", "lights"].every((m) => arms.every((a) => same(again.tables[m][a], T1[m][a]))));
    const key = LT.movingKey("C", 990951, { ...o, harvest: false, ref2: true }) + "-lights-relight", rec = loadRecord(dir, key), bent = Float64Array.from(rec.noisy); bent[5] += 1e-9; saveRecord(dir, key, { ...rec, noisy: bent });
    const tr = (f) => { try { f(); } catch (z) { return z.message; } return ""; };
    ok("!! two motions that do not share the measured frame stop the run by name; a missing net or C2 is refused by name", /scene C 990951's two motions do not share the measured frame's noisy/.test(tr(() => run())) && /missing U_TQN$/.test(tr(() => run({ nets: { U_TN: nets.U_TN } }))) && /missing C2's U_TN$/.test(tr(() => run({ c2: { U_TQN: c2.U_TQN } }))));
    fs.rmSync(dir, { recursive: true, force: true });
    const cli = fs.readFileSync(path.join(ENG, "tools", "denoiseStudy.mjs"), "utf8"), at = cli.indexOf('"--harvest-upscale-temporal-test") && roundArg(args) === 102)'), br = cli.slice(at).split("} else if (")[0];
    ok("!! the command: before the general test's branch, the nets their files' candidates, the round's settings handed on; it refuses to overwrite and records each net", at > 0 && at < cli.lastIndexOf('args.includes("--harvest-upscale-temporal-test")') && /temporalRound\(102\)/.test(br) && /existsSync\(file\)/.test(br) && /x\.seed === tr\.candidate/.test(br) &&
        /LT\.runRelightTest\(\{ splits: RD\.splits, W: RD\.image, sppIn: RD\.sppIn, sppRef: RD\.sppRefTest, net: decodeNet\(shipped\.net\)/.test(br) && /decodeNet\(read\(x\.c2\)\.c2\.net\)/.test(br) && /harvest: true, test: RD\.test, c1Min: RD\.c1Min, minGain: RD\.minGain, cache,/.test(br) && /out\.commit = startCommit/.test(br));
    const reg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i = reg.indexOf("\n## 226. "), n = reg.indexOf("\n## 227. "), s = reg.slice(i, n > 0 ? n : undefined);
    ok("  section 226 states the seeds, the rule, the four hypotheses and the file", i > 0 && /24 R \(117000-117023\) and 24 C \(118000-118023\)/.test(s) && /clamp\( \(D_now \+ 0\.01\) \/ \(D_then \+ 0\.01\), 1\/4, 4 \)/.test(s) && ["H102a", "H102b", "H102c", "H102d"].every((h) => s.includes(`| **${h}** |`)) && s.includes(R.results));
}
console.log("\n4. SECTION 227: ROUND 102's VERDICT, RE-DERIVED FROM ITS COMMITTED FILE");
{
    const { createHash } = await import("node:crypto"), { holm } = await imp("render/denoiseStats.mjs"), R = LT.ROUND_UPSCALE_RELIGHT_102, bytes = fs.readFileSync(path.join(ENG, R.results)), r = JSON.parse(bytes.toString("utf8")), H = r.verdict.hypotheses, O = r.tables.objects, Li = r.tables.lights, S = r.secondary, F = R.splits.T1.families;
    const up = (d) => d.filter((v) => v > 0).length, fam = (x, f) => x.filter((_, i) => F[i] === f), at = (v, w, e = 6e-5) => Math.abs(v - w) <= e, nn = (x) => x.filter((v) => v !== null);
    ok("!! the run is round 102's: the file as it came back, at 4bd166c2, both committed candidates, 48 scenes and 96 sequences, none from a cache", createHash("sha256").update(bytes).digest("hex") === "aa08c014f9c57d21af8e164626050c8ef8c12493905c7a9522f4a0b7a05a6deb" && r.round === 102 && r.commit === "4bd166c2" &&
        r.cache.misses === 96 && r.cache.hits === 0 && r.determinism === true && r.tables.b1.length === 48 && r.trained.map((t) => `${t.net}:${t.candidate}:${t.commit}`).join() === "U_TN:1:a50a0c96,U_TQN:1:3670a72d" && same(S.families, F));
    const want = [[0.08870, 47, 7.1e-15], [0.07042, 40, 2.17e-5], [0.17977, 43, 1.70e-9], [0.17141, 43, 2.30e-9]], ds = LT.RELIGHT_HYPOTHESES.map((h) => effects(O[h.ref], O[h.arm])), ps = ds.map(signFlipUpper), hl = holm(ps);
    ok("!! *** the four hypotheses re-derive and hold: Bt_S +8.87 % (47 of 48), Bt_SV over it +7.04 % (40), U_TN +17.98 % (43), U_TQN +17.14 % (43) ***", r.verdict.run === "reported" && LT.RELIGHT_HYPOTHESES.every((h, i) => same(H[h.id].d, ds[i]) && at(mean(ds[i]), want[i][0], 6e-6) && up(ds[i]) === want[i][1] &&
        Math.abs(ps[i] / want[i][2] - 1) < 0.01 && hl[i].reject && H[h.id].threshold === hl[i].threshold && H[h.id].status === "supported" && mean(ds[i]) >= R.minGain && S.holds[h.id] === true));
    ok("  the controls: C1 45, 46, 48 and 48 of 48, C2's better net 144 % worse than Bt_SV, no scene near its floor", Object.values(H).map((h) => h.c1.netWins).join() === "45,46,48,48" && Object.values(H).every((h) => h.c3.nearFloor === 0) && r.verdict.controls.C1 && r.verdict.controls.C4 && r.verdict.controls.C5 && r.verdict.controls.C2.ok && at(Math.max(...["U_TN", "U_TQN"].map((k) => mean(effects(O.sv, S.c2[k])))), -1.4424));
    const cw = { U_TN: [[0.06697, 19], [0.29256, 24], [0.00967, 17], [0.03836, 21]], U_TQN: [[0.06248, 19], [0.28033, 24], [0.00947, 19], [0.03831, 21]] };
    ok("!! *** all eight cells re-derive ahead and CLEAR, so both nets read SHOWN ***", Object.entries(cw).every(([k, w]) => { const c = LT.harmCells([O, Li].flatMap((q, m) => ["R", "C"].map((f) => { const d = effects(fam(q[`${k}@bt`], f), fam(q[`${k}@sv`], f)); return { motion: m, meanD: mean(d), lower: up(d), pRefLower: signFlipUpper(d.map((v) => -v)) }; })));
        return c.every((x, i) => at(x.meanD, w[i][0], 6e-6) && x.lower === w[i][1] && x.status === "CLEAR" && S.byNet[k].cells[i].status === "CLEAR") && S.byNet[k].outcome === "SHOWN"; }));
    const reg = (o, k, w) => at(mean(nn(o[k])) * 1e3, w, 6e-4);
    ok("!! where: relighting takes 29.5 % off the rest and nothing off the movers, the vectors and the cap 13.4 % off the movers (24 % of the frame)", [["b1", 6.142, 0.814], ["bt", 6.256, 1.012], ["s", 6.255, 0.713], ["sv", 5.417, 0.713], ["U_TN@bt", 6.143, 0.873], ["U_TN@sv", 5.214, 0.590]].every(([k, a, b]) => reg(S.mover, k, a) && reg(S.rest, k, b)) &&
        at(1 - mean(S.rest.s) / mean(S.rest.bt), 0.295, 6e-4) && at(1 - mean(nn(S.mover.sv)) / mean(nn(S.mover.s)), 0.134, 6e-4) && at(mean(S.mover.share), 0.241, 6e-4));
    const b1 = (k) => mean(effects(r.tables.b1, O[k])), g = (q, a, b, f) => mean(f ? effects(fam(q[a], f), fam(q[b], f)) : effects(q[a], q[b]));
    ok("  against one frame Bt -7.29 %, Bt_S +1.58 %, Bt_SV +8.62 %; Bt_S alone gives the nets 9.40 and 9.05 % (47 of 48 each); by family C 15.65 and R 2.09 %, Bt_SV over it C 10.60 and R 3.49 %; lights +2.10, 2.40 and 2.39 %",
        at(b1("bt"), -0.0729) && at(b1("s"), 0.0158) && at(b1("sv"), 0.0862) && at(g(O, "U_TN@bt", "U_TN@s"), 0.0940) && at(g(O, "U_TQN@bt", "U_TQN@s"), 0.0905) && ["U_TN", "U_TQN"].every((k) => up(effects(O[`${k}@bt`], O[`${k}@s`])) === 47) && at(g(O, "bt", "s", "C"), 0.1565) && at(g(O, "bt", "s", "R"), 0.0209) &&
        at(g(O, "s", "sv", "C"), 0.1060) && at(g(O, "s", "sv", "R"), 0.0349) && at(g(Li, "bt", "s"), 0.0210) && at(g(Li, "U_TN@bt", "U_TN@sv"), 0.0240) && at(g(Li, "U_TQN@bt", "U_TQN@sv"), 0.0239));
    const lose = ds[2].map((v, i) => i).filter((i) => ds[2][i] < 0).sort((a, b) => ds[2][a] - ds[2][b]), seeds = R.splits.T1.seeds;
    ok("!! the five losing scenes are R's, R 117016 the worst at -36.4 %; on each the relighting is level or ahead and the movers are worse; each has a metal sphere", lose.length === 5 && lose.every((i) => F[i] === "R") && seeds[lose[0]] === 117016 && [-0.364, -0.097, -0.080, -0.036, -0.006].every((w, k) => at(ds[2][lose[k]], w, 6e-4)) &&
        lose.every((i) => ds[0][i] > -0.001 && S.mover.sv[i] > S.mover.bt[i] && D.makeScene("R", seeds[i]).scene.some((s) => s.F0)));
    const doc = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), i = doc.indexOf("\n## 227. "), n = doc.indexOf("\n## ", i + 1), s = doc.slice(i, n > 0 ? n : undefined);
    ok("  section 227 says each hypothesis holds, the cells are clear, nothing ships, the five losers, and that the file was committed unread", i > doc.indexOf("\n## 226. ") && ["| H102a | Bt_S over Bt | **+8.87 %** | 47 of 48 |", "| **+7.04 %** | 40 of 48 |", "| **+17.98 %** | 43 of 48 |", "| **+17.14 %** | 43 of 48 |", "all eight cells are CLEAR", "Nothing ships on this round.", "**Five scenes lose, all R.**", "committed byte for byte and unread at f7da4ee1"].every((x) => s.includes(x)));
}
/** Is pixel p within two pixels of one of the scene's lights as the frame shows it? (The clamp and the taps reach that far.) */
function nearLight(e, p) { const x = p % W, y = (p - x) / W; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < W && b < W && (e.mover[b * W + a] || e.cov[b * W + a] > 0)) return true; } return false; }

console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)` + "\nnot closed here: the rule's cost on a GPU, and shadow rays against meshes (section 226).");
process.exit(fails ? 1 : 0);
