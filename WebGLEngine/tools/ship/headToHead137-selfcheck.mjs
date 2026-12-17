// WebGLEngine/tools/ship/headToHead137-selfcheck.mjs -- gate for H137 (brain/HEAD_TO_HEAD.md): why DRAPE passes through itself.
// SABOTAGES (scratch copy, 2026-12-17), each RED by name:
//   G1 firstContact keeps the farthest witness ................ rows 2, 5
//   G2 the edge-edge filter ignored in statusOf ................ row 3 (first run CRASHED the gate instead: the case had
//                                                                no snapshot; rows 3's filtered cases now carry one)
//   G3 "beyond" judged at 10x the query radius ................ row 3
//   G4 slides counted as onsets ............................... row 5
//   G5 onsets out of DAT's reach kept ......................... row 5
//   G6 DAT reports an uncertified pair as cut ................. row 4
//   G7 half the onsets counted as a majority .................. row 6
//   G8 the solver calls onProject only when DAT ran ........... row 7
//   G9 check 1 passes whenever it was measured ................ row 6
//   G10 crossingList's scope inverted ......................... rows 1, 5
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead137.mjs";
import * as H35 from "./headToHead135.mjs";
import { datFractions, intersections, filterKeys } from "../../physics/xpbd/clothSelfContact.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { makeBestForward } from "../../physics/learned/nedoNetSimd.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const row = (id, ok, what) => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${id}: ${what}`); if (!ok) fails++; };

// A 2 cm square of two triangles in z = 0 (face 0 = 0,1,2 lower-left; face 1 = 1,3,2), and a free edge 4-5 (edge 5).
const faces = Int32Array.from([0, 1, 2, 1, 3, 2]), edges = Int32Array.from([0, 1, 1, 2, 2, 0, 1, 3, 3, 2, 4, 5]);
const topo = H.topology(faces, edges), none = { vt: new Set(), ee: new Set() };
const mesh = (p4, p5) => Float64Array.from([0, 0, 0, 0.02, 0, 0, 0, 0.02, 0, 0.02, 0.02, 0, ...p4, ...p5]);
const ctxOf = (o = {}) => ({ faces, edges, topo, filter: none, pairs: { vt: [], ee: [] }, fate: new Map(), datR: 0.0085, ...o });
const CASES = {
    // A: a vertical edge whose lower end goes down through face 0's interior -- a vertex-triangle route, vertex 4.
    A: [mesh([0.005, 0.005, 0.003], [0.005, 0.005, 0.01]), mesh([0.005, 0.005, -0.003], [0.005, 0.005, 0.004])],
    // B: a tilted edge piercing z = 0 left of face 0, slid +x across face 0's edge 2-0 -- an edge-edge route with edge 2.
    B: [mesh([-0.005, 0.005, -0.002], [0.005, 0.005, 0.004]), mesh([-0.001, 0.005, -0.002], [0.009, 0.005, 0.004])],
    // C: a vertical edge through face 1, moved across the shared edge 1-2 into face 0 -- a slide, not an onset.
    C: [mesh([0.012, 0.012, -0.005], [0.012, 0.012, 0.005]), mesh([0.008, 0.008, -0.005], [0.008, 0.008, 0.005])],
    // D: through face 0 before and after -- nothing starts.
    D: [mesh([0.005, 0.005, -0.005], [0.005, 0.005, 0.005]), mesh([0.006, 0.005, -0.005], [0.006, 0.005, 0.005])],
};

// ---- 1. crossingList against clothSelfContact.intersections, counts and scope ----
{
    const S = H35.sceneFor("DRAPE"), f = S.contact.filter;
    let ok = true, msg = [];
    for (const [k, [, to]] of Object.entries(CASES)) {
        const l = H.crossingList(to, faces, edges, filterKeys(faces, edges, 6)), c = intersections(to, faces, edges, filterKeys(faces, edges, 6));
        ok = ok && l.length === c.all && l.filter((q) => q.inScope).length === c.inScope; msg.push(`${k} ${l.length}/${c.all}`);
    }
    const fold = H35.sceneFor("FOLD"), x = Float64Array.from(fold.sc.rest);
    const l = H.crossingList(x, fold.model.faces, fold.model.edges, fold.contact.filter), c = intersections(x, fold.model.faces, fold.model.edges, fold.contact.filter);
    ok = ok && l.length === c.all && l.filter((q) => q.inScope).length === c.inScope && f.vt.size > 0;
    row(1, ok, `crossingList agrees with intersections: ${msg.join(", ")}; FOLD rest ${l.length}/${c.all}`);
}

// ---- 2. routes: first contact and its witness ----
{
    const a = H.firstContact(...CASES.A, 5, 0, faces, edges, topo), b = H.firstContact(...CASES.B, 5, 0, faces, edges, topo);
    const okA = a.route.kind === "vt" && a.route.key.join() === "4,0" && Math.abs(a.t - 0.5) < 1e-9 && a.route.d < H.ROUTE_TOL;
    const okB = b.route.kind === "ee" && b.route.key.join() === "2,5" && b.route.d < H.ROUTE_TOL && Math.abs(b.t - 0.41666666666666) < 1e-9;
    row(2, okA && okB, `A: ${a.route.kind} [${a.route.key}] at t=${a.t.toFixed(6)} (${a.route.d.toExponential(1)} m); B: ${b.route.kind} [${b.route.key}] at t=${b.t.toFixed(6)} (${b.route.d.toExponential(1)} m)`);
}

// ---- 3. statuses ----
{
    const route = { kind: "vt", key: [4, 0], d: 0 }, [from] = CASES.A, far = mesh([0.05, 0.05, 0.05], [0.05, 0.05, 0.06]);
    const s = {
        filtered: H.statusOf(route, ctxOf({ filter: { vt: new Set([4 * 2 + 0]), ee: new Set() }, reference: from })),
        within: H.statusOf(route, ctxOf({ reference: from })),
        beyond: H.statusOf(route, ctxOf({ reference: far })),
        unc: H.statusOf(route, ctxOf({ pairs: { vt: [[4, 0]], ee: [] }, fate: new Map([["vt:0", "uncertified"]]) })),
        notAsked: H.statusOf(route, ctxOf({ pairs: { vt: [[5, 1], [4, 0]], ee: [] }, fate: new Map([["vt:0", "cut"]]) })),
        cut: H.statusOf(route, ctxOf({ pairs: { vt: [[5, 1], [4, 0]], ee: [] }, fate: new Map([["vt:1", "cut"]]) })),
        ee: H.statusOf({ kind: "ee", key: [2, 5], d: 0 }, ctxOf({ pairs: { vt: [[4, 0]], ee: [[2, 5]] }, fate: new Map([["vt:0", "cut"], ["ee:0", "box"]]) })),
        eeFiltered: H.statusOf({ kind: "ee", key: [2, 5], d: 0 }, ctxOf({ filter: { vt: new Set(), ee: new Set([2 * 6 + 5]) }, reference: from })),
    };
    const ok = s.filtered.status === "FILTERED" && s.within.status === "MISSED" && !s.within.beyond && s.beyond.status === "MISSED" && s.beyond.beyond
        && s.unc.status === "NO SEPARATOR" && s.unc.why === "uncertified" && s.notAsked.status === "NO SEPARATOR" && s.notAsked.why === "not asked"
        && s.cut.status === "CUT" && s.ee.status === "NO SEPARATOR" && s.ee.why === "box" && s.eeFiltered.status === "FILTERED";
    row(3, ok, Object.entries(s).map(([k, v]) => `${k} ${v.status}${v.why ? "/" + v.why : ""}${v.status === "MISSED" ? (v.beyond ? "/beyond" : "/within") : ""}`).join(", "));
}

// ---- 4. DAT's onPair hook: the fates, and the fractions untouched ----
{
    const [from, to] = CASES.A, disp = to.map((q, i) => q - from[i]);
    const zeroAt = mesh([0.015, 0.015, 0], [0.015, 0.015, 0.01]), still = new Float64Array(18);
    const pairs = { vt: [[4, 0], [5, 0]], ee: [] }, seen = new Map();
    const f1 = datFractions(from, disp, pairs, faces, edges, 0.85), f2 = datFractions(from, disp, pairs, faces, edges, 0.85, (k, i, s) => seen.set(k + ":" + i, s));
    const z = new Map(); datFractions(zeroAt, still, { vt: [[4, 0]], ee: [] }, faces, edges, 0.85, (k, i, s) => z.set(k + ":" + i, s));
    const on = mesh([0.005, 0.005, 0], [0.005, 0.005, 0.01]), u = new Map();
    datFractions(on, disp, { vt: [[4, 0]], ee: [] }, faces, edges, 0.85, (k, i, s) => u.set(k + ":" + i, s));
    const ee = new Map(), [bf, bt] = CASES.B;
    datFractions(bf, bt.map((q, i) => q - bf[i]), { vt: [], ee: [[2, 5]] }, faces, edges, 0.85, (k, i, s) => ee.set(k + ":" + i, s));
    const same = f1.every((v, i) => Object.is(v, f2[i]));
    const ok = same && seen.get("vt:0") === "cut" && seen.get("vt:1") === "box" && f1[4] < 1 && z.get("vt:0") === "zero" && u.get("vt:0") === "uncertified" && ee.get("ee:0") === "cut";
    row(4, ok, `fractions ${same ? "identical" : "DIFFER"} with the hook (vertex 4 cut to ${f1[4].toFixed(3)}); fates: approaching ${seen.get("vt:0")}, far ${seen.get("vt:1")}, still ${z.get("vt:0")}, touching ${u.get("vt:0")}, edge-edge ${ee.get("ee:0")}`);
}

// ---- 5. one projection classified ----
{
    const cut = new Map([["vt:0", "cut"]]), A = H.classifyProjection(...CASES.A, ctxOf({ pairs: { vt: [[4, 0]], ee: [] }, fate: cut, reference: CASES.A[0] }));
    const B = H.classifyProjection(...CASES.B, ctxOf({ reference: CASES.B[0] })), C = H.classifyProjection(...CASES.C, ctxOf({ reference: CASES.C[0] }));
    const D = H.classifyProjection(...CASES.D, ctxOf({ reference: CASES.D[0] }));
    const fl = H.classifyProjection(...CASES.A, ctxOf({ filter: { vt: new Set([4 * 2 + 0, 5 * 2 + 0]), ee: new Set() }, reference: CASES.A[0] }));
    const ok = A.onsets.length === 1 && A.onsets[0].status === "CUT" && A.onsets[0].kind === "vt" && A.slides === 0
        && B.onsets.length === 1 && B.onsets[0].kind === "ee" && B.onsets[0].status === "MISSED" && !B.onsets[0].beyond
        && C.onsets.length === 0 && C.slides === 1 && D.onsets.length === 0 && D.slides === 0 && fl.onsets.length === 0;
    row(5, ok, `A ${A.onsets.map((o) => o.kind + "/" + o.status).join()} ; B ${B.onsets.map((o) => o.kind + "/" + o.status).join()} ; C ${C.onsets.length} onsets, ${C.slides} slide ; D ${D.onsets.length} ; both ends filtered (out of reach) ${fl.onsets.length}`);
}

// ---- 6. tally, checks and verdict ----
{
    const run = (seed, statuses, o = {}) => ({ seed, steps: 10, finite: true, pins: true, unrouted: 0, onsets: statuses.map((s) => ({ status: s })), ...o });
    const ok5 = (statuses) => H.SEEDS.map((k, i) => run(k, i ? [] : statuses));
    const rd = (runs, o = {}) => ({ steps: 10, identical: true, runs, ...o });
    const cases = [
        ["CUT majority", rd(ok5(["CUT", "CUT", "MISSED"])), "CUT NOT ENOUGH"],
        ["FILTERED majority", rd(ok5(["FILTERED", "FILTERED", "CUT"])), "FILTERED ROUTE"],
        ["NO SEPARATOR majority", rd(ok5(["NO SEPARATOR", "NO SEPARATOR", "NO SEPARATOR", "CUT"])), "NO SEPARATOR"],
        ["MISSED majority", rd(ok5(["MISSED", "MISSED", "CUT"])), "MISSED PAIR"],
        ["half is not a majority", rd(ok5(["CUT", "CUT", "MISSED", "FILTERED"])), "MIXED"],
        ["no onsets", rd(ok5([])), "NO ONSETS"],
        ["not identical", rd(ok5(["CUT"]), { identical: false }), "NOT WEIGHED"],
        ["unrouted onset", rd(H.SEEDS.map((k) => run(k, ["CUT"], { unrouted: k === 2 ? 1 : 0 }))), "NOT WEIGHED"],
        ["a seed missing", rd(ok5(["CUT"]).slice(0, 4)), "NOT WEIGHED"],
        ["a short run", rd(H.SEEDS.map((k) => run(k, ["CUT"], { steps: k === 3 ? 9 : 10 }))), "NOT WEIGHED"],
        ["non-finite", rd(H.SEEDS.map((k) => run(k, ["CUT"], { finite: k !== 1 }))), "NOT WEIGHED"],
        ["pin miss", rd(H.SEEDS.map((k) => run(k, ["CUT"], { pins: k !== 4 }))), "NOT WEIGHED"],
    ];
    const bad = cases.filter(([, r, want]) => H.verdictOf(r) !== want);
    row(6, !bad.length, `${cases.length - bad.length} of ${cases.length} verdict cases${bad.length ? "; wrong: " + bad.map(([n, r]) => `${n} -> ${H.verdictOf(r)}`).join("; ") : ""}`);
}

// ---- 7. the instrumented run is the plain run, and sameRun sees one ulp ----
{
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const W = loadWeights(manifest, new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))));
    const S = H35.sceneFor(H.SCENE), forward = makeBestForward(W, S.model.n, S.graph);
    const r = await H.runSeed(1, forward, { steps: 3 }), plain = H.runPlain(1, forward, { steps: 3 }), same = H.sameRun(r.finals, plain);
    const nudged = plain.map((x) => Float64Array.from(x)); nudged[2][7] = nudged[2][7] + Math.abs(nudged[2][7]) * Number.EPSILON;
    const asked = r.projections;
    row(7, same && !H.sameRun(r.finals, nudged) && asked >= 3 * (S.iterations + 1), `seed 1, 3 steps: instrumented ${same ? "bit-identical to" : "DIFFERS from"} plain; one ulp ${H.sameRun(r.finals, nudged) ? "MISSED" : "seen"}; ${asked} projections watched`);
}

console.log(fails ? `headToHead137-selfcheck: ${fails} FAILED` : "headToHead137-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
