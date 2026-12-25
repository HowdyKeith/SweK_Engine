// WebGLEngine/tools/ship/headToHead182-selfcheck.mjs -- gate for Round H182 (brain/HEAD_TO_HEAD.md): tools/ship/headToHead182.mjs.
// The edge forms themselves are gated by physics/learned/clothPairsWgsl-selfcheck.mjs, H179's loops by their own. Rows 1-6 touch no GPU (4 and 5 run the
// round's loops on stand-in arms); row 7 takes one step of a landing that is not one of the 12 on this box's GPU, through the round's loop.
// SABOTAGED 2026-12-22 in a scratch worktree beside an unbroken control: the library 45 ways (rows 1-6) and the shared GPU code 8 ways (row 7), all red by name, every one
// run again after the second amendment. Halves 4 mm apart (1, 2, 5); the turn dropped (2); the upper half rises (2, 5); the whole sheet folded (2, 5, 5c); the noise from one
// try, only the last try kept, held vertices nudged, a pair's numbers on the wrong corners (5c); the sheet's noise zero (5, 5c). What counts: the sheet's noise used for every
// vertex, 8 x or only 12 x a vertex's noise, an error that is no number left out (5c), a vertex's noise from one axis (5, 5c); the new form's counted errors or the sheet-wide
// bar not asked, the old form's uncounted errors taken or its failure not asked, a share of the position's own force, or one that is no number taken as none (3), the forms
// swapped (3, 4, 6). The loops: the lagged gradient in the force, both device steps on the old form, a device step started from the step's end, its gap taken from the start,
// only the last position kept, simulators not freed (5); forms not alternated or swapped in the times (5b). The verdict: either landing limit or the 5e-6 ignored, any gap
// explained, touchy steps uncounted, the old form's crossings or the whole run's time graded, a move without the force or though slower (3); the noise or the nudge not allowed
// (3, 4, 6); a move though not weighed, a software adapter, a landing's pins, the contact steps or the landed minimum unchecked (4). GPU: the step ignores the option (7, 7b),
// only the host-paired or only the device-paired step takes it, the new form is the default, the check kernel ignores it, the numerator's sign turned, the old denominator kept
// (7), an unknown form taken (7b). Missed at first and mended: held vertices nudged (DRAPE holds none, so 5c now holds two), a pair's corners swapped (5c now sums a float64
// kernel), the gap taken from the start (the stand-in moved a point the lab's step does not move) and the new form as the default (row 7 now steps one built without the option).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead182.mjs";
import * as H35 from "./headToHead135.mjs";
import * as H179 from "./headToHead179.mjs";
import { clothTerms } from "../../physics/xpbd/clothSelfContact.mjs";
import { makePairCheck, packPairs } from "../../physics/learned/clothPairsWgsl.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { makeDatGpu } from "../../physics/learned/datWgsl.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const J = JSON.stringify, tried = async (f) => { try { return await f(); } catch (e) { return "threw " + e.message; } };
console.log("headToHead182-selfcheck -- the GPU contact force on nearly parallel edges, rewritten");

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H182, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5), sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers, and its two amendments', are the library's", ["12 landings", "**5 mm**", "**0.5, 1, 2 and 4 m/s**", "**0, 1e-4 and 3e-3 rad**", "**3 steps**", "at most **1e-3**", "over **1e-2**", "at most **3** of the 36", "at least **24** of the 36", "at least **50** of the 300", "**1.05 x**", "**AMENDED 2026-12-22", "from **8** starts nudged by at most 1e-9 m", "**AMENDED AGAIN 2026-12-22", "over **10 x** that vertex's noise", "is over **1e-3** of the step's largest force", "is over **1e-2** of it"].every((t) => sec.includes(t))
   && J([H.GAP, H.SPEEDS, H.TURNS, H.LAND_STEPS, H.FORCE_BAR, H.WEAK, H.OWN_NOISE, H.MAX_BEYOND, H.MIN_LANDED, H.SLOWER, H.FORMS, H.TIMED]) === '[0.005,[0.5,1,2,4],[0,0.0001,0.003],3,0.001,0.01,10,3,24,1.05,["gram","cross"],["DRAPE","FOLD"]]' && J([H179.NUDGE, H179.NUDGES, H179.MIN_CONTACT, H179.STEPS, H179.PAIRED_TOL]) === "[1e-9,8,50,300,0.000005]" && H.LANDINGS.length === 12 && new Set(H.LANDINGS.map((l) => l.key)).size === 12);

{ // 2: the landing's shape: the lower half where it was, the upper folded over it GAP above, falling, turned about the vertical, its edge lengths kept
    const S = H35.sceneFor("DRAPE"), n = S.model.n, rest = S.sc.rest, a = H.landing(S, { speed: 2, turn: 0 }), b = H.landing(S, { speed: 2, turn: 3e-3 }), up = [...Array(n).keys()].filter((i) => a.velocity[3 * i + 1] !== 0), low = [...Array(n).keys()].filter((i) => !up.includes(i));
    const len = (x, i, j) => Math.hypot(x[3 * i] - x[3 * j], x[3 * i + 1] - x[3 * j + 1], x[3 * i + 2] - x[3 * j + 2]), E = S.model.edges, inUp = new Set(up), kept = (x) => Array.from({ length: E.length / 2 }, (_, k) => [E[2 * k], E[2 * k + 1]]).filter(([i, j]) => inUp.has(i) === inUp.has(j)).every(([i, j]) => Math.abs(len(x, i, j) - len(rest, i, j)) < 1e-12);
    const ang = (() => { const i = up[0], far = up.reduce((m, j) => (len(a.positions, i, j) > len(a.positions, i, m) ? j : m), i), d = (x) => Math.atan2(x[3 * far + 2] - x[3 * i + 2], x[3 * far] - x[3 * i]); return Math.abs(d(b.positions) - d(a.positions)); })();
    const over = up.every((i) => low.some((j) => Math.abs(a.positions[3 * i] - a.positions[3 * j]) < 0.026 && Math.abs(a.positions[3 * i + 2] - a.positions[3 * j + 2]) < 0.026));
    ok("2 a landing is the flat sheet folded over itself: the lower half left at rest, the upper 5 mm above it and over it, falling, turned by the angle given, no edge within a half stretched", up.length > n / 3 && up.length < n / 2 && low.every((i) => [0, 1, 2].every((q) => a.positions[3 * i + q] === rest[3 * i + q] && a.velocity[3 * i + q] === 0))
       && up.every((i) => Math.abs(a.positions[3 * i + 1] - rest[3 * i + 1] - 0.005) < 1e-15 && a.velocity[3 * i + 1] === -2 && a.velocity[3 * i] === 0) && over && kept(a.positions) && kept(b.positions) && Math.abs(ang - 3e-3) < 1e-9 && S.sc.pins.every((v) => !inUp.has(v)), J([up.length, low.length, ang]));
}
// 3: a hand reading exactly on every bar, and each way off it; 4: each check
const step = () => ({ top: 10, at: [{ top: 10, noise: 0.001, gram: 0.11, cross: 0.01, over: { gram: 0.11, cross: 0.01 } }, { top: 2, noise: 5, gram: 4, cross: 4.9, over: { gram: 0, cross: 0 } }], gap: { gram: 9e-6, cross: 9e-6 }, nudge: 9e-6 }), arm = () => ({ steps: 300, contactSteps: 60, crossingSteps: 0, finite: true, pins: true });
const good = () => ({ adapter: "nvidia / pascal", landings: Object.fromEntries(H.LANDINGS.map((l) => [l.key, { steps: [step(), step(), step()], finite: true, pins: true }])), paired: Object.fromEntries(H179.SHEETS.map((s) => [s, { steps: 300, worst: 5e-6, worstStep: 3, overs: [], finite: true }])),
    forms: Object.fromEntries(H.TIMED.map((s) => [s, { arms: { gram: arm(), cross: arm() }, contact: { steps: 50, gram: 10, cross: 10.5 }, all: { steps: 300, gram: 9, cross: 9 } }])) });
const K = H.LANDINGS.map((l) => l.key), of = (f) => { const r = good(); f(r); return `${H.verdictOf(r)} | ${H.moves(r)}`; }, every = (r, f) => { for (const k of K) r.landings[k].steps.forEach(f); };
const said = (force, holds, d, x, s, m) => `FORCE: ${force}; LANDINGS: ${holds ? "HOLD" : "DO NOT HOLD"}; SAME STEP: ${d ? `DIFFERS (${d})` : "AGREES"}; ${x ? `NOT CLEAN (${x})` : "CLEAN"}; TIME: ${s ? `SLOWER (${s})` : "NOT SLOWER"} | ${m}`;
const out = (r, k, f, g = 9.1e-6) => { for (let i = 0; i < k; i++) r.landings[K[i]].steps[1].gap[f] = g; }, overs = (r, s, k, gap, lab) => { r.paired[s].worst = gap; r.paired[s].overs = Array.from({ length: k }, (_, n) => ({ step: n, gap, lab })); };
const table = [
    ["on every bar", () => {}, said("FIXED", 1, "", "", "", true)],
    ["one position over 1e-3 of the step's largest force and over the sheet's noise", (r) => { r.landings[K[7]].steps[2].at[0].cross = 0.0101; }, said("NOT FIXED", 1, "", "", "", false)],
    ["over 1e-3 but inside the sheet's noise, and no vertex counts", (r) => { Object.assign(r.landings[K[7]].steps[2].at[0], { cross: 0.0101, noise: 0.0101 }); }, said("FIXED", 1, "", "", "", true)],
    ["inside the sheet's noise, but it counts on a vertex", (r) => { r.landings[K[7]].steps[2].at[1].over.cross = 0.0101; }, said("NOT FIXED", 1, "", "", "", false)],
    ["the shares are of the step's largest force, not the position's", (r) => { Object.assign(r.landings[K[0]].steps[0].at[1], { cross: 0.009, noise: 0, top: 0.02, over: { gram: 0, cross: 0.009 } }); }, said("FIXED", 1, "", "", "", true)],
    ["a force that is no number", (r) => { r.landings[K[0]].steps[0].at[0].cross = NaN; }, said("NOT FIXED", 1, "", "", "", false)],
    ["a counted error that is no number, as JSON keeps it", (r) => { r.landings[K[0]].steps[0].at[0].over.cross = null; }, said("NOT FIXED", 1, "", "", "", false)],
    ["the old form's counted error over its bar nowhere", (r) => every(r, (q) => { q.at[0].over.gram = 0.1; }), said("NOT SHOWN", 1, "", "", "", false)],
    ["the old form far off and over the sheet's noise, but on no vertex over its own", (r) => every(r, (q) => { Object.assign(q.at[0], { gram: 9, over: { gram: 0, cross: 0 } }); }), said("NOT SHOWN", 1, "", "", "", false)],
    ["the old form's error counted once is enough, the sheet's noise over it or not", (r) => { every(r, (q) => { q.at[0].over.gram = 0; }); r.landings[K[11]].steps[0].at[1].over.gram = 0.11; }, said("FIXED", 1, "", "", "", true)],
    ["three steps beyond, the old form too", (r) => { out(r, 3, "cross"); out(r, 3, "gram"); }, said("FIXED", 1, "", "", "", true)],
    ["a fourth", (r) => { out(r, 4, "cross"); out(r, 9, "gram"); }, said("FIXED", 0, "", "", "", false)],
    ["one beyond where the old form has none", (r) => { out(r, 1, "cross"); }, said("FIXED", 0, "", "", "", false)],
    ["beyond the nudge but under 5e-6 m", (r) => every(r, (q) => { q.nudge = 1e-9; q.gap.cross = 5e-6; q.gap.gram = 5e-6; }), said("FIXED", 1, "", "", "", true)],
    ["six touchy steps", (r) => overs(r, "HANG", 6, 2.5e-4, 5.1e-6), said("FIXED", 1, "", "", "", true)],
    ["a seventh", (r) => overs(r, "HANG", 7, 2.5e-4, 5.1e-6), said("FIXED", 1, "HANG", "", "", false)],
    ["a step the lab's own path holds", (r) => overs(r, "FOLD", 1, 1e-5, 4e-6), said("FIXED", 1, "FOLD", "", "", false)],
    ["over with no step listed", (r) => { r.paired.TWIST.worst = 6e-6; }, said("FIXED", 1, "TWIST", "", "", false)],
    ["a crossing on the new form", (r) => { r.forms.FOLD.arms.cross.crossingSteps = 1; }, said("FIXED", 1, "", "FOLD", "", false)],
    ["a crossing on the old form is not graded", (r) => { r.forms.FOLD.arms.gram.crossingSteps = 9; }, said("FIXED", 1, "", "", "", true)],
    ["slower in contact", (r) => { r.forms.DRAPE.contact.cross = 10.51; }, said("FIXED", 1, "", "", "DRAPE", false)],
    ["the whole run's median is not graded", (r) => { r.forms.DRAPE.all.cross = 99; }, said("FIXED", 1, "", "", "", true)],
];
const wrong = table.filter(([, f, want]) => of(f) !== want), p0 = H.partsOf(good());
ok("3 the verdict's five parts and the move, on every bar and just off each", wrong.length === 0 && p0.newForce === 0.001 && p0.newCounts === 0.001 && p0.oldCounts === 0.011, wrong.map(([n, f]) => `${n}: ${of(f)}`).join(" / "));
const bad = [[1, (r) => { r.adapter = "google / swiftshader"; }], [2, (r) => { r.landings[K[3]].finite = false; }], [2, (r) => { r.landings[K[3]].pins = false; }], [2, (r) => { r.landings[K[0]].steps.pop(); }], [2, (r) => { r.paired.HANG.steps = 299; }], [2, (r) => { r.paired.HANG.finite = false; }], [2, (r) => { r.forms.FOLD.arms.gram.steps = 299; }], [2, (r) => { r.forms.DRAPE.arms.cross.pins = false; }],
    [3, (r) => { let k = 0; every(r, (q) => { if (k++ >= 23) q.top = 0; }); }], [4, (r) => { r.forms.FOLD.contact.steps = 49; }]];
const slipped = bad.filter(([id, f]) => !new RegExp(`^NOT WEIGHED \\(${id}; unweighed: FORCE.*\\| false$`).test(of(f)));
ok("4 each check fails alone, by number, and then nothing moves; 24 steps with force are enough; a missing part is NOT WEIGHED too", slipped.length === 0 && of((r) => { let k = 0; every(r, (q) => { if (k++ >= 24) q.top = 0; }); }) === said("FIXED", 1, "", "", "", true) && H.checks(good()).every((c) => c.pass)
   && of((r) => { delete r.paired.TWIST; }) === "NOT WEIGHED (2) | false" && of((r) => { delete r.forms.FOLD; }) === "NOT WEIGHED (2, 4) | false" && of((r) => { delete r.landings[K[0]]; }) === "NOT WEIGHED (2) | false", slipped.map(([id, f]) => id + ": " + of(f)).join(" / "));

{ // 5: the loops on stand-ins (nothing stops the sheet, so it falls slowly enough to stop within reach): a still network, device steps that move one free vertex by a set amount, a pair kernel that returns nothing
    let clock = 0; const log = { bound: [], loads: [], gone: 0, asked: [], first: [] }, S = H35.sceneFor("DRAPE"), free = S.model.pinned.findIndex((q) => !q), hit = H.landing(S, { speed: 1, turn: 0 }).velocity.findIndex((c) => c !== 0);   // the height of a falling vertex
    const still = async (i) => { clock += 1; return { update: new Float64Array(i.gradient.length), logScale: [-9, -9, -9] }; };
    const resident = (id, d) => ({ bind: (m, g, o) => { log.bound.push([id, o.devicePairs === true && !!o.selfContact && o.gradient === "exact"]); const stats = { pairs: 7, submissions: 0, halts: 0, retakes: 0 }; return { stats, load: (s) => { log.loads.push([id, Float64Array.from(s.positions)]); }, destroy: () => { log.gone++; }, step: async (s, ctx) => { clock += d.cost; log.first.push(id); s.positions[hit] += d.move; const t = ctx.pinTargets; m.pinned.reduce((r, q, v) => (q ? (s.positions.set(t.slice(3 * r, 3 * r + 3), 3 * v), r + 1) : r), 0); } }; } });
    const arm_ = (id, d) => ({ networks: { tiled: still }, dat: { fractions: async (o) => new Float64Array(o.length / 3).fill(1) }, residents: { tiled: resident(id, d) } });
    const none = (id) => async (packed, count, c, exact) => { log.asked.push([id, count, exact]); const f = new Float32Array(12 * count); if (id === "cross") f[1] = 3; return f; };
    const parts = { gram: arm_("gram", { move: 2, cost: 4 }), cross: arm_("cross", { move: 1, cost: 3 }), force: { gram: none("gram"), cross: none("cross") } };
    const a = await tried(() => H.runLanding({ speed: 1, turn: 0 }, parts, { steps: 2 })), q = a.steps && a.steps[0], near = q && q.at.find((p) => p.top > 0), off = (move) => { const g = Float64Array.from(log.loads[0][1]); g[hit] += move; return H35.maxDiff(g, log.loads[2][1]); };   // the second start is the lab step's first end
    ok("5 runLanding starts both device steps from the lab step's own start every step, books each one's distance from its end, and takes the force of both forms at every position it visits: with a pair kernel that returns nothing the error is the force itself", !!q && a.steps.length === 2 && a.finite && a.pins && J(log.bound) === '[["gram",true],["cross",true]]' && log.gone === 2
       && log.loads.map((l) => l[0]).join() === "gram,cross,gram,cross" && J([...log.loads[0][1]]) === J([...H.landing(S, { speed: 1, turn: 0 }).positions]) && J([...log.loads[2][1]]) === J([...log.loads[3][1]]) && J([...log.loads[2][1]]) !== J([...log.loads[0][1]]) && q.gap.gram === off(2) && q.gap.cross === off(1) && q.gap.gram !== 2 && q.nudge > 0 && q.at.length >= 10 && !!near && near.gram === near.top && near.over.gram === near.top && near.cross !== near.gram && near.noise > 0 && q.top === Math.max(...q.at.map((p) => p.top))
       && log.asked.every((x) => x[1] > 0 && x[2] === true) && log.asked.filter((x) => x[0] === "cross").length === log.asked.length / 2, typeof a === "string" ? a : J([q.top, q.at.length, q.gap, q.nudge, near]));
    log.bound.length = 0; log.first.length = 0; log.gone = 0; clock = 0;
    const t = await tried(() => H.runForms("DRAPE", parts, { steps: 3, now: () => clock }));
    ok("5b runForms steps both forms from rest, the first alternating, and books each one's own time, pairs and crossings", !!t.arms && log.first.join() === "gram,cross,cross,gram,gram,cross" && J(t.contact) === '{"steps":3,"gram":4,"cross":3}' && t.all.gram === 4 && t.all.cross === 3 && t.arms.gram.steps === 3 && t.arms.cross.contactSteps === 3 && t.arms.gram.finite && log.gone === 2, typeof t === "string" ? t : J(t));
    // DRAPE holds no vertex, so two are held here; `single` is the kernel's job done in float64 a pair at a time, so its sum must be the whole force
    const SP = { ...S, sc: { ...S.sc, pins: [5, S.model.n - 1] } }, { faces, edges } = S.model;
    const single = (x, cur, p) => async (packed, count) => { const f = new Float32Array(12 * count); [...p.vt.map((q) => ({ vt: [q], ee: [] })), ...p.ee.map((q) => ({ vt: [], ee: [q] }))].forEach((one, k) => { const g = new Float64Array(3 * S.model.n); clothTerms(x, one, faces, edges, { dt: 1 / 300, current: cur }, S.model.material, { cloth_contact: 0, cloth_friction: 0 }, g, "exact");
        const ids = one.vt.length ? [one.vt[0][0], ...[0, 1, 2].map((c) => faces[3 * one.vt[0][1] + c])] : [0, 1].flatMap((h) => [edges[2 * one.ee[0][h]], edges[2 * one.ee[0][h] + 1]]); ids.forEach((v, c) => f.set(g.subarray(3 * v, 3 * v + 3), 12 * k + 3 * c)); }); return f; };
    const near_ = (a, b) => Math.abs(a - b) < 1e-4 * b, tries = [], y = await tried(async () => { const x = H.landing(S, { speed: 4, turn: 0 }); for (let i = 0; i < S.model.n; i++) if (x.velocity[3 * i + 1]) x.positions[3 * i + 1] -= 0.0045; const p = S.contact.detect(x.positions), was = Float64Array.from(x.positions); x.positions.map = (g) => { const q = was.map(g); tries.push(q); return q; }; const f = await H.forceAt(SP, { gram: none("gram"), cross: single(was, S.sc.rest, p) }, x.positions, S.sc.rest, p, 1 / 300), g = await H.forceAt(S, parts.force, x.positions, S.sc.rest, { vt: [], ee: [] }, 1 / 300); 
        // each vertex's own noise, taken here from the same eight nudges; then an exact kernel with two errors added: 9 x the noisiest vertex's noise on it, and 11 x its own on a steadier one
        const f64 = (at) => { const g = new Float64Array(3 * S.model.n); clothTerms(at, p, faces, edges, { dt: 1 / 300, current: S.sc.rest }, S.model.material, { cloth_contact: 0, cloth_friction: 0 }, g, "exact"); return g; }, ref = f64(was), own = new Float64Array(S.model.n); for (const t of tries.slice(0, 8)) f64(t).forEach((c, i) => { const v = Math.floor(i / 3); own[v] = Math.max(own[v], Math.abs(c - ref[i])); });
        const loud = own.indexOf(Math.max(...own)), calm = own.findIndex((c) => c > 0.05 * own[loud] && c < 0.5 * own[loud]), slot = (list, v) => { for (let k = 0; k < list.length; k++) { const c = list[k].slice(1).indexOf(v); if (c >= 0) return 12 * k + 3 * c + 2; } }, { list } = packPairs(was, S.sc.rest, p, faces, edges), exact = await single(was, S.sc.rest, p)(null, list.length);
        const odd = async () => { const k = exact.slice(); k[slot(list, loud)] += 9 * own[loud]; k[slot(list, calm)] -= 11 * own[calm]; return k; }, h = await H.forceAt(SP, { gram: odd, cross: async () => exact }, x.positions, S.sc.rest, p, 1 / 300), broken = await H.forceAt(SP, { gram: async () => { const k = exact.slice(); k[7] = NaN; return k; }, cross: async () => exact }, x.positions, S.sc.rest, p, 1 / 300);
        return [f, g, was, h, 9 * own[loud], 11 * own[calm], broken]; });
    const pinned = new Set(SP.sc.pins), nudges = tries.map((q) => Array.from(q, (c, i) => c - y[2][i])), fine = nudges.every((q) => q.every((d, i) => (pinned.has(Math.floor(i / 3)) ? d === 0 : Math.abs(d) <= 1.0001e-9)) && Math.max(...q) > 9e-10);
    ok("5c forceAt's noise is how far the float64 force moves under a nanometre, the most of 8 different nudges, pins left alone; each pair's twelve numbers land on its own four vertices; an error counts on a vertex over 10 x its own noise (11 x does, 9 x on a noisier one does not, though it is the largest), and one that is no number always does; with no pairs there is no force, no noise and nothing is asked of the kernel", Array.isArray(y) && tries.length === 24 && new Set(tries.slice(0, 8).map((q) => q[3 * free])).size === 8 && fine && y[0].top > 0 && y[0].gram === y[0].top && y[0].cross < 1e-6 * y[0].top && y[0].noise > 0 && near_(y[3].gram, y[4]) && near_(y[3].over.gram, y[5]) && y[4] > y[5] && y[3].over.cross === 0 && Number.isNaN(y[6].gram) && y[6].over.gram === Infinity && J(y[1]) === '{"top":0,"over":{"gram":0,"cross":0},"noise":0,"gram":0,"cross":0}', typeof y === "string" ? y : J([tries.length, fine, y[0], y[1], y[3], y[4], y[5]]));
}
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead182Cmd.mjs"), "utf8"), lines = H.report(good());
ok("6 the command has no exports, refuses a software adapter without --allow-software, writes no file for a smoke, pairs the new form with the lab's path; the report ends on the move and the verdict", !/^export /m.test(cmd) && /!adapterIsHardware\(name\) && !SMOKE/.test(cmd) && /if \(SMOKE\) return;/.test(cmd) && /i >= 0 && SMOKE \? args\[i \+ 1\] : d/.test(cmd) && /H179\.runPaired\(s, parts\.cross, o2\)/.test(cmd) && /network: "tiled", edgeForm \}/.test(cmd) && /makePairCheck\(dev, \{ \.\.\.buf, edgeForm \}\)/.test(cmd)
   && lines.length === 2 + 12 + 4 + 2 + 4 + 1 + 2 && lines.at(-2) === "MOVES the lab to the new form: yes" && lines.at(-1) === "VERDICT " + H.verdictOf(good()) && /old 1\.1e-2, new 1\.0e-3 \(new over the sheet's noise: 1\.0e-3\); landing steps beyond LT's noise old 0, new 0/.test(lines.at(-3)) && /^NOT RUN: x$/.test(H.report({ notRun: "x" })[1]));

const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  7 not run: " + skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h182gate = inst;
    const dev = await (await inst.requestAdapter()).requestDevice(), d = path.join(ENG, "physics/learned/nedo"), buf = { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode }; let errors = 0; dev.addEventListener("uncapturederror", (e) => { if (!errors++) console.log("  GPU: " + e.error.message.slice(0, 300)); });
    const o = { ...buf, ShaderStage: G.GPUShaderStage, manifest: JSON.parse(fs.readFileSync(path.join(d, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(d, "nedo-2026-12-08.f32.bin"))) }, T = makeNedoGpuTiled(dev, o), networks = { tiled: (i, p, g) => T.forward(i, p, g) }, dat = makeDatGpu(dev, buf);
    const parts = { ...Object.fromEntries(H.FORMS.map((edgeForm) => [edgeForm, { networks, dat, residents: { tiled: makeNedoResident(dev, { ...o, network: "tiled", edgeForm }) } }])), force: Object.fromEntries(H.FORMS.map((edgeForm) => [edgeForm, makePairCheck(dev, { ...buf, edgeForm })])) };
    const r = await tried(() => H.runLanding({ speed: 3, turn: 3e-5 }, parts, { steps: 1 })), q = r.steps && r.steps[0], over = (f) => Math.max(0, ...q.at.map((p) => p.over[f] / q.top)), first = () => Math.max(0, ...q.at.filter((p) => p.cross > p.noise).map((p) => p.cross / q.top));
    // the host-paired step takes the option too: its end is the device-paired one's, form by form
    const S = H35.sceneFor("DRAPE"), ends = {}, plain = makeNedoResident(dev, { ...o, network: "tiled" }); for (const f of [...H.FORMS, "plain"]) for (const devicePairs of [true, false]) { const sim = (f === "plain" ? plain : parts[f].residents.tiled).bind(S.model, S.graph, { gradient: "exact", selfContact: S.contact, ...(devicePairs ? { devicePairs } : {}) }), s = H.landing(S, { speed: 3, turn: 3e-5 }); sim.load(s); await sim.step(s, H35.ctxAt(S, s.positions, 0), { iterations: 1 }); ends[f + devicePairs] = Float64Array.from(s.positions); sim.destroy(); }
    const g = (a, b) => H35.maxDiff(ends[a], ends[b]);
    ok("7 on a real device: on a landing outside the 12 the old form's force is off by over 1e-2 of the largest on a vertex steadier than that, the new form's nowhere by over 1e-3; the option reaches the step with its pairs from the device and from the host, which agree form by form; without it the step is the old form's, bit for bit; no device error", !!q && r.finite && r.pins && q.top > 1 && over("gram") > H.WEAK && over("cross") <= H.FORCE_BAR && first() <= H.FORCE_BAR && g("gramtrue", "gramfalse") < 1e-7 && g("crosstrue", "crossfalse") < 1e-7 && g("gramtrue", "crosstrue") > 1e-7 && g("gramfalse", "crossfalse") > 1e-7 && g("plaintrue", "gramtrue") === 0 && g("plainfalse", "gramfalse") === 0 && errors === 0,
       typeof r === "string" ? r : J([q.top, over("gram"), over("cross"), first(), q.gap, q.nudge, g("gramtrue", "gramfalse"), g("crosstrue", "crossfalse"), g("gramtrue", "crosstrue")]));
    const threw = await tried(() => makeNedoResident(dev, { ...o, edgeForm: "x" })); ok("7b an edge form that does not exist is refused", /no edge form x/.test(threw), String(threw).slice(0, 80));
}
const resF = path.join(ENG, "brain/rig-results/head-to-head182.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else { const r = JSON.parse(fs.readFileSync(resF, "utf8")); ok("8 the recorded result re-grades to its own checks, move and verdict", !!r.landings && J(H.checks(r)) === J(r.checks) && H.moves(r) === r.moves && H.verdictOf(r) === r.verdict, r.verdict); }
console.log(fails ? `[h182] ${fails} FAILED` : "[h182] all checks pass");
exitCleanly(fails ? 1 : 0);
