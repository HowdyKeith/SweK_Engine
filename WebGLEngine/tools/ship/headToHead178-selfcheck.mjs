// WebGLEngine/tools/ship/headToHead178-selfcheck.mjs -- the gate for Round H178 (brain/HEAD_TO_HEAD.md): NeDO on soft and rigid bodies,
// tools/ship/headToHead178.mjs, physics/learned/nedoSoftBody.mjs, nedoRigid.mjs, nedoBodiesLab.mjs and the two scenes on physics-lab.html.
// Newton's recorded tensors (physics/learned/nedo/nedo-bodies-parity.json) are the outside witness for both networks.
import fs from "node:fs";
import crypto from "node:crypto";
import * as H from "./headToHead178.mjs";
import * as B from "../../physics/learned/nedoSoftBody.mjs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import { loadWeights, forward } from "../../physics/learned/nedoNet.mjs";
import { softSceneDef, rigidSceneDef, STEMS } from "../../physics/learned/nedoBodiesLab.mjs";

const at = (p) => new URL("../../" + p, import.meta.url), text = (p) => fs.readFileSync(at(p), "utf8"), DIR = "physics/learned/nedo/";
let fails = 0; const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"} ${name}${detail ? "  -- " + detail : ""}`); };
const load = (stem) => loadWeights(JSON.parse(text(`${DIR}${stem}.manifest.json`)), new Uint8Array(fs.readFileSync(at(`${DIR}${stem}.f32.bin`))));
const weights = { released: load(STEMS.released), local: load(STEMS.local), rigid: load(STEMS.rigid) }, parity = JSON.parse(text(DIR + "nedo-bodies-parity.json")), far = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);
console.log("H178: NeDO on soft bodies and rigid bodies");

// 1. the registration
{ const doc = text("brain/HEAD_TO_HEAD.md"), i = doc.indexOf("## Round H178, REGISTERED"), sec = doc.slice(i, doc.indexOf("\n## Round", i + 10) < 0 ? undefined : doc.indexOf("\n## Round", i + 10));
  ok("1. the code runs the registered round", i > 0 && [/90 steps of 1\/300 s/, /30 kPa, Poisson 0\.3, 600 kg\/m3/, /at 600 kPa/, /240\s+steps of 1\/240 s/, /150 steps of 1\/240 s/, /above 1e-9 J/, /at least 99\.5%/, /below -1e-6/, /opens 5 mm/, /amended before the round/].every((r) => r.test(sec))
     && JSON.stringify(H.STEPS) === '{"SOFT":90,"STIFF":90,"CHAIN":240,"TUMBLE":150}' && H.SOFT.young.SOFT === 3e4 && H.SOFT.young.STIFF === 6e5 && H.SOFT.poisson === 0.3 && H.SOFT.density === 600 && H.SOFT.lift === 0.03 && H.SOFT.cells * H.SOFT.cell === 0.15 && H.FLOOR_J === 1e-9 && H.NEGATIVE === -1e-6 && H.CONVERGED === 0.995 && H.HINGE_BAR === 5e-3 && H.SOFT_DT === 1 / 300 && R.RIGID.dt === 1 / 240 && H.ITERS.join() === "5,10,20"); }
// 2. the weights
ok("2. the weight files are the ones their manifests name, from Newton's two checkpoints", [["nedo-local-pr8", 113380, "11fa281b"], ["nedo-rigid-pr8", 455048, "1fd90fe1"]].every(([s, n, c]) => { const m = JSON.parse(text(`${DIR}${s}.manifest.json`)); return m.parameters === n && m.checkpointSha256.startsWith(c) && m.licence === "Apache-2.0" && crypto.createHash("sha256").update(fs.readFileSync(at(`${DIR}${s}.f32.bin`))).digest("hex") === m.binSha256; }) && /newton-neural/.test(text(DIR + "NOTICE")));
// 3. the networks
const a = H.networkAgreement(parity, weights);
ok("3. both networks reproduce Newton's recorded tensors", a.soft < 1e-5 && a.rigid < 1e-5 && a.features < 1e-12, `soft ${a.soft.toExponential(1)}, rigid ${a.rigid.toExponential(1)}, rigid inputs ${a.features.toExponential(1)}`);
{ const slow = H.networkAgreement(parity, weights, (W, n, g) => (i, p) => forward(W, i, p, g)); ok("3b. ...and so does the plain float64 port of the shared network", Math.abs(slow.soft - a.soft) < 1e-12); }
ok("4. where our vertex frames leave Newton's by more than 1e-4, ours fit the neighbourhood at least as well", a.framesOff <= 0.06 * a.frames && a.fit <= 0, `${a.framesOff} of ${a.frames} frames`);
{ const D = parity.deformable, F = B.restFrames(Float64Array.from(D.rest), Int32Array.from(D.faces), D.up_axis); ok("5. the rest frames are Newton's", far(F, D.rest_frame) < 1e-5); }
// 6. free motion, against the recorded start of the one body with no outside force; its inertia is diagonalised first
{ const T = parity.rigid.start, I = T.inertia.slice(0, 9), M = [0, 1, 2].map((r) => I.slice(3 * r, 3 * r + 3)), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let k = 0; k < 40; k++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(M[p][q]) < 1e-18) continue; const h = (M[q][q] - M[p][p]) / (2 * M[p][q]), t = Math.sign(h || 1) / (Math.abs(h) + Math.hypot(h, 1)), c = 1 / Math.hypot(t, 1), s = t * c; for (const A of [M, V]) for (let r = 0; r < 3; r++) [A[r][p], A[r][q]] = [c * A[r][p] - s * A[r][q], s * A[r][p] + c * A[r][q]]; for (let r = 0; r < 3; r++) [M[p][r], M[q][r]] = [c * M[p][r] - s * M[q][r], s * M[p][r] + c * M[q][r]]; }
  // the principal axes as a rotation, through the same Horn fit the soft body uses: rest axes onto the columns of V
  const Rm = B.bestRotation([0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => V[r][c]))), tr = Rm[0] + Rm[4] + Rm[8], w = Math.sqrt(1 + tr) / 2, P = [(Rm[7] - Rm[5]) / (4 * w), (Rm[2] - Rm[6]) / (4 * w), (Rm[3] - Rm[1]) / (4 * w), w];
  const q0 = T.q.slice(0, 4), spin = R.rotate(q0, T.omega_body.slice(0, 3)), g = T.gravity.map((v) => v * T.gravity_weight[0]), m = R.freeMotion(T.com.slice(0, 3), R.qmul(q0, P), T.velocity.slice(0, 3), spin, [M[0][0], M[1][1], M[2][2]], g, T.dt), q1 = R.qmul(m.quat, [-P[0], -P[1], -P[2], P[3]]), e = T.start_q.slice(0, 4), s = Math.sign(q1.reduce((x, v, i) => x + v * e[i], 0));
  ok("6. a free body starts its step where Newton's does, gyroscopic torque and partial gravity included", T.wrench.slice(0, 6).every((v) => v === 0) && tr > -0.9 && far(m.pos, T.start_com.slice(0, 3)) < 1e-9 && far(q1.map((v) => s * v), e) < 1e-9, `${far(m.pos, T.start_com.slice(0, 3)).toExponential(1)} m, ${far(q1.map((v) => s * v), e).toExponential(1)}`); }
// 7. the energies
{ const g = H.gradientAgreement(); ok("7. every energy's gradient is its slope, with contact, friction, strain and open hinges present", g.SOFT < 1e-5 && g.CHAIN < 1e-7 && g.TUMBLE < 1e-7 && g.softContact && g.rigidContact, JSON.stringify(g));
  const m = H.blockModel(3e4, { ...H.SOFT, cells: 2 }), c = { ...H.softContext(m.rest), inertial: m.rest, current: m.rest, gravity: 0 }, E = (x) => B.softEnergy(m, x, c).terms.elastic, big = m.rest.map((v) => 1.01 * v), q = R.expq([0.4, -0.9, 0.2]), turned = Float64Array.from(Array.from({ length: m.n }, (_, i) => R.rotate(q, Array.from(m.rest.subarray(3 * i, 3 * i + 3)))).flat());
  // a uniform 1% swell stores 9/2 K e^2 V to leading order, K = E / (3 (1 - 2 nu))
  const V = m.volume.reduce((x, v) => x + v, 0), K = 3e4 / (3 * (1 - 2 * H.SOFT.poisson)), want = 4.5 * K * 1e-4 * V;
  ok("8. the tetrahedra store nothing at rest or turned, and a 1% swell's energy is the bulk modulus's", Math.abs(E(m.rest)) < 1e-12 && Math.abs(E(turned)) < 1e-12 && Math.abs(E(big) / want - 1) < 0.03 && Math.abs(V - (2 * H.SOFT.cell) ** 3) < 1e-15 && Math.abs(m.vertexMass.reduce((x, v) => x + v, 0) - 600 * V) < 1e-12, `${(E(big) / want).toFixed(4)} of it`); }
// 9. the reference finds the bottom from two different starts, and NeDO's gap is measured from it
{ const w = H.worldOf("CHAIN"), s = R.rigidState(w); for (let k = 0; k < 3; k++) H.rigidAdvance(w, weights.rigid, s, "RIGID", 10);
  const p = R.rigidProblem(w, s), one = H.rigidLbfgs(w, p, p.target), two = H.rigidLbfgs(w, p, p.start); ok("9. two starts reach one minimum", one.converged && two.converged && far(one.pose.pos, two.pose.pos) < 1e-9 && far(one.pose.quat, two.pose.quat) < 1e-9, far(one.pose.pos, two.pose.pos).toExponential(1) + " m"); }
// 10. grading, by hand
{ const arm = (m, S, extra = {}) => ({ gaps: Array.from({ length: S }, () => m), solves: S, converged: S, finite: true, sound: { least: 0.5, open: 0.001 }, end: [], ...extra }), mk = (f) => Object.fromEntries(H.SCENES.map((s) => [s, { scene: s, steps: H.STEPS[s], arms: Object.fromEntries(H.armsOf(s).map((id) => [id, f(s, id)])) }])), good = { networks: 1e-6, gradients: 1e-7 };
  const base = (s, id) => arm(id.startsWith("LBFGS") ? 0.3 : id.startsWith("LOCAL") ? 0.1 : 0.2, H.STEPS[s]), V = (f, h = good) => { const r = mk(f); return H.verdictOf(r, H.checksOf(r, h)); }, but = (S, ID, x) => (s, id) => (s === S && id === ID ? { ...base(s, id), ...x } : base(s, id));
  const gaps = (v) => ({ gaps: Array.from({ length: 90 }, () => v) }), long = (S, v) => ({ gaps: Array.from({ length: H.STEPS[S] }, () => v) });
  ok("10. each part of the verdict turns on its own arms", V(base) === "SOFT AHEAD; LOCAL BETTER; RIGID AHEAD; SOUND" && V(but("STIFF", "RELEASED-10", gaps(0.4))).startsWith("SOFT NOT AHEAD; LOCAL BETTER") && V(but("SOFT", "LOCAL-10", gaps(0.25))).startsWith("SOFT AHEAD; LOCAL NOT BETTER") && V(but("TUMBLE", "RIGID-10", long("TUMBLE", 0.3))).includes("RIGID NOT AHEAD") && V(but("CHAIN", "RIGID-5", long("CHAIN", 9))) === V(base));
  ok("11. an inside-out tetrahedron or a 5 mm hinge at 10 iterations is NOT SOUND", [but("SOFT", "RELEASED-10", { sound: { least: 0 } }), but("STIFF", "LOCAL-10", { sound: { least: -0.1 } }), but("CHAIN", "RIGID-10", { sound: { open: 5e-3 } })].every((f) => V(f).endsWith("NOT SOUND")) && V(but("SOFT", "LBFGS-10", { sound: { least: -1 } })).endsWith("; SOUND"));
  ok("12. any failed check is NOT WEIGHED", [[base, { ...good, networks: 2e-4 }], [base, { ...good, gradients: 2e-5 }], [but("SOFT", "LOCAL-5", { converged: 80 }), good], [but("CHAIN", "RIGID-20", { finite: false }), good], [but("TUMBLE", "LBFGS-5", long("TUMBLE", -2e-6)), good], [but("STIFF", "LBFGS-20", { gaps: [0.1] }), good]].every(([f, h]) => V(f, h) === "NOT WEIGHED") && V(but("SOFT", "LOCAL-5", { converged: 87 })) !== "NOT WEIGHED");
  ok("13. a step with nothing to solve is left out of the median", H.gapOf({ above: 1e-12, room: 1e-9 }) === null && H.gapOf({ above: 1e-9, room: 2e-9 }) === 0.5 && H.medianGap({ gaps: [null, 3, 1, null, 2] }) === 2); }
// 14. the recorded round
{ const p = at("brain/rig-results/head-to-head178.json"); if (!fs.existsSync(p)) ok("14. the round's result is on disk", false);
  else { const d = JSON.parse(fs.readFileSync(p, "utf8")), c = H.checksOf(d.res, { networks: Math.max(d.agreement.soft, d.agreement.rigid), gradients: Math.max(d.gradients.SOFT, d.gradients.CHAIN, d.gradients.TUMBLE) });
    ok("14. the recorded round grades again to its own verdict, and the document states it", H.verdictOf(d.res, c) === d.verdict && text("brain/HEAD_TO_HEAD.md").includes("## Round H178, RESULT") && text("brain/HEAD_TO_HEAD.md").includes("**Verdict: " + d.verdict), d.verdict);
    const N = { SOFT: 3, STIFF: 3, CHAIN: 6, TUMBLE: 62 }, same = (x, y) => (x === null || y === null ? x === y : Math.abs(x - y) <= 1e-9 * Math.max(1e-3, Math.abs(y))), off = [];
    for (const s of H.SCENES) { const ids = s === "TUMBLE" ? ["RIGID-5", "LBFGS-5"] : H.armsOf(s).filter((v) => v.endsWith("-5")), r = H.runScene(s, weights, { steps: N[s], arms: ids }); for (const id of ids) if (!r.arms[id].gaps.every((g, i) => same(g, d.res[s].arms[id].gaps[i])) || (s === "TUMBLE" && !r.arms[id].gaps.some((g) => g !== null))) off.push(s + " " + id); }
    ok("15. the first steps of every scene run again to the recorded gaps", off.length === 0, off.join(", ")); } }
// 16-18. the lab
{ const held = new Map(), ld = (stem) => { held.set(stem, (held.get(stem) || 0) + 1); return Promise.resolve(weights[Object.keys(STEMS).find((k) => STEMS[k] === stem)]); }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const drive = async (def, p, steps, s = def.build()) => { const goal = s.frame + steps, t = Date.now(); do { def.step(s, p); await wait(2); } while (s.frame !== goal && Date.now() - t < 8000); return s; };
  const soft = softSceneDef(ld), s = await drive(soft, {}, 3), twin = H.blockModel(H.SOFT.young.SOFT), st = H.softStart(twin), nets = H.softForwards(twin, weights); for (let k = 0; k < 3; k++) H.softAdvance(twin, nets, st, "RELEASED", 10);
  ok("16. the soft scene shows the round's own steps", s.frame === 3 && s.n === 216 && far(s.state.pos, st.positions.map((v) => 5 * v)) === 0 && /30 kPa {2}NeDO, 10 it {2}t 0\.010 s/.test(soft.status(s)) && held.get(STEMS.released) === 1 && !held.has(STEMS.local), soft.status(s));
  await drive(soft, { solver: 0 }, 1, s); const kept = s.frame === 4 && /L-BFGS/.test(soft.status(s)); await wait(20); soft.step(s, { weights: 1 }); await wait(20); await drive(soft, { weights: 1 }, 1, s);
  ok("17. the solver switch keeps the motion; the other weights start again", kept && s.frame <= 2 && /local-frame weights {2}NeDO/.test(soft.status(s)) && held.get(STEMS.local) === 1, soft.status(s));
  const rigid = rigidSceneDef(ld), r = await drive(rigid, {}, 3), w = H.worldOf("CHAIN"), q = R.rigidState(w); for (let k = 0; k < 3; k++) H.rigidAdvance(w, weights.rigid, q, "RIGID", 10);
  const c0 = R.rotate(Array.from(q.quat.subarray(0, 4)), w.corners[0][7]); ok("18. the rigid scene shows the round's own steps, a box as 8 corners and 12 edges", r.n === 48 && r.edges.length === 72 && [0, 1, 2].every((c) => Math.abs(r.state.pos[21 + c] - (c0[c] + q.pos[c] - (c === 1 ? 1.6 : 0))) < 1e-15) && r.edges.every(([i, j]) => { const e = Math.hypot(...[0, 1, 2].map((c) => r.state.pos[3 * i + c] - r.state.pos[3 * j + c])); return Math.abs(e - 0.2) < 1e-12 || Math.abs(e - 0.05) < 1e-12; }), rigid.status(r));
  const broken = rigidSceneDef(() => Promise.reject(new Error("no such file"))), b = await drive(broken, {}, 2); ok("19. weights that do not load leave L-BFGS running, and the page says so", b.frame === 2 && /L-BFGS.*weights did not load \(no such file\)/.test(broken.status(b)), broken.status(b));
  const page = text("physics-lab.html"); ok("20. the page offers both scenes and hands them the weight loader", /\n {2}soft: softSceneDef\(nedoWeights\),/.test(page) && /\n {2}rigid: rigidSceneDef\(nedoWeights\),/.test(page) && /const nedoWeights = async \(stem\) => \(await nedoFiles\(stem\)\)\.weights;/.test(page)); }
console.log(fails ? `${fails} FAILED` : "all checks pass");
process.exit(fails ? 1 : 0);
