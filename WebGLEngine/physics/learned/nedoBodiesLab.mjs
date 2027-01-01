// WebGLEngine/physics/learned/nedoBodiesLab.mjs -- H178; H187's stack, heap and two blocks and H191's thrown boxes and piled chain, whose bodies touch each other
// ---------------------------------------------------------------------------------------------------------------
// H178'S SOFT BLOCK AND RIGID BODIES AS PHYSICS LAB SCENES, each with a switch between NeDO and L-BFGS on the same energy. The bodies, the
// energies and both solvers' steps are the round's own (tools/ship/headToHead178.mjs softAdvance and rigidAdvance), so what the page shows is
// what the round graded. Everything runs in JavaScript on the CPU, one simulation step at a time, slower than real time. Switching the solver
// or the iterations keeps the motion; switching the body, or the soft block's weights, starts again.
// load(stem) -> Promise of the weights by tensor name is the page's; this file reads nothing itself.
// ---------------------------------------------------------------------------------------------------------------
import * as H from "../../tools/ship/headToHead178.mjs";
import * as T from "../../tools/ship/headToHead187.mjs";
import * as K from "../../tools/ship/headToHead191.mjs";
import { rigidState, rotate, openHinge } from "./nedoRigid.mjs";
import { deepestOverlap } from "./nedoBoxContact.mjs";
import { leastVolume } from "./nedoSoftBody.mjs";

export const STEMS = Object.freeze({ released: "nedo-2026-12-08", local: "nedo-local-pr8", rigid: "nedo-rigid-pr8" });
const now = () => (typeof performance !== "undefined" ? performance : Date).now(), pick = (list, v, d) => list[Math.round(v ?? d)] ?? list[d];
const ITERATIONS = { name: "iters", label: "Iterations 5 / 10 / 20", min: 0, max: 2, default: 1, step: 1 }, SOLVER = { name: "solver", label: "L-BFGS 0 / NeDO 1", min: 0, max: 1, default: 1, step: 1 };

// The part both scenes share. make(want) -> { n, edges, draw(pos), advance(want, weights), status() }; key(want) names a run, so a change of
// key starts again; stems(want) are the weight files a step needs.
function sceneDef({ load, read, key, stems, make, name, ...page }) {
    const files = {}, begin = (stem) => { files[stem] ??= {}; const f = files[stem]; if (!f.asked) { f.asked = true; Promise.resolve().then(() => load(stem)).then((w) => { f.weights = w; }, (e) => { f.error = String((e && e.message) || e); }); } return f; };
    const fresh = (want) => { const body = make(want), s = { body, want, n: body.n, edges: body.edges, ground: body.ground, pointR: 1.6, frame: 0, ms: 0, last: 0, waiting: "", state: { pos: new Float64Array(3 * body.n), vel: new Float64Array(3 * body.n), invMass: new Float64Array(body.n).fill(1) } }; body.draw(s.state.pos); return s; };
    return {
        ...page,
        build() { const want = read({}); stems(want).forEach(begin); return fresh(want); },
        step(s, p) {
            if (now() - s.last < 15) return;   // the page asks twice a frame, and a step can take longer than a frame
            const want = read(p); if (key(want) !== key(s.want)) { delete s.finite; Object.assign(s, fresh(want)); }
            s.want = want;
            const need = stems(want).map(begin), failed = need.find((f) => f.error), nedo = want.solver === "NEDO" && !failed;
            s.waiting = failed && want.solver === "NEDO" ? `NeDO's weights did not load (${failed.error}), so this is L-BFGS` : "";
            if (nedo && need.some((f) => !f.weights)) { s.waiting = "loading NeDO's weights..."; return; }
            const t = now(); s.body.advance({ ...want, solver: nedo ? "NEDO" : "LBFGS" }, Object.fromEntries(Object.entries(files).map(([k, f]) => [k, f.weights])));
            s.ran = nedo ? "NeDO" : "L-BFGS"; s.last = now(); s.ms = s.last - t; s.frame++; s.body.draw(s.state.pos); s.finite = s.state.pos.every(Number.isFinite);
        },
        status: (s) => `${name(s.want)}  ${s.ran || "ready"}, ${s.want.iterations} it  t ${(s.frame * s.body.dt).toFixed(3)} s  ${s.ms.toFixed(0)} ms/step  ${s.body.status()}${s.finite === false ? "  NOT FINITE" : ""}${s.waiting ? "  (" + s.waiting + ")" : ""}`,
    };
}

export function softSceneDef(load) {
    const SCALE = 5;
    return sceneDef({
        load, label: "Soft block: NeDO or L-BFGS  (H178)",
        desc: "A 15 cm block of 625 tetrahedra dropped tilted on a floor, 1/300 s per step in slow motion. NeDO is a learned optimiser (Zhou et al., Apache-2.0): its released weights were trained on cloth, and the local-frame set is the Newton developers' (Apache-2.0). L-BFGS takes as many steps on the same energy. The one block does not touch itself; the third choice drops one 9 cm block of 135 onto another, with contact between their surfaces (H187).",
        params: [{ name: "body", label: "Soft 30 kPa / firm 600 kPa / soft on soft", min: 0, max: 2, default: 0, step: 1 }, SOLVER, ITERATIONS, { name: "weights", label: "NeDO weights released 0 / local-frame 1", min: 0, max: 1, default: 0, step: 1 }],
        read: (p) => ({ body: pick(["SOFT", "STIFF", "BLOCKS"], p.body, 0), solver: pick(["LBFGS", "NEDO"], p.solver, 1), iterations: pick(H.ITERS, p.iters, 1), weights: pick(["released", "local"], p.weights, 0) }),
        key: (w) => w.body + w.weights, stems: (w) => [STEMS[w.weights]], name: (w) => `${{ SOFT: "30 kPa", STIFF: "600 kPa", BLOCKS: "30 kPa on 30 kPa" }[w.body]}${w.weights === "local" ? ", local-frame weights" : ""}`,
        make(want) {
            const model = want.body === "BLOCKS" ? T.blocksModel() : H.blockModel(H.SOFT.young[want.body]), state = H.softStart(model), shell = new Set(); let nets = null;
            for (let f = 0; f < model.surface.length; f += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const i = model.surface[f + a], j = model.surface[f + b]; shell.add(Math.min(i, j) * model.n + Math.max(i, j)); }
            return {
                n: model.n, edges: [...shell].map((k) => [Math.floor(k / model.n), k % model.n]), ground: true, dt: H.SOFT_DT, state,
                draw: (pos) => state.positions.forEach((v, i) => { pos[i] = SCALE * v; }),
                advance(w, W) {
                    const kind = w.solver === "NEDO" ? (w.weights === "local" ? "LOCAL" : "RELEASED") : "LBFGS";
                    if (kind !== "LBFGS" && !(nets && nets[kind])) nets = H.softForwards(model, { released: W[STEMS.released], local: W[STEMS.local] });
                    H.softAdvance(model, nets || {}, state, kind, w.iterations);
                },
                status: () => `least volume ${leastVolume(model, state.positions).toFixed(3)} of rest`,
            };
        },
    });
}

export function rigidSceneDef(load) {
    return sceneDef({
        load, label: "Rigid bodies: NeDO or L-BFGS  (H178)",
        desc: "Six links on hinges let go from the horizontal, three loose boxes dropped on a floor, five boxes falling into a stack, six dropped onto a heap, three thrown together in the air, or a chain of eight links let go to pile up, 1/240 s per step in slow motion. NeDO rigid is the Newton developers' experimental learned optimiser (Apache-2.0) with its own weights. L-BFGS takes as many steps on the same energy, and that flatters NeDO: its steps cost far more. Given the same milliseconds instead (H197, a GTX 1080 and an i7-6850K), L-BFGS on the CPU came out far closer on the hinge chain, the heap and a chain of 48. In the last four the bodies touch each other (H187, H191), except two links joined by a hinge; in the first two no body ever reaches another, so that contact is off. On the thrown boxes NeDO loses 2% of their sideways momentum at 10 iterations, L-BFGS 0.4%.",
        params: [{ name: "body", label: "Hinge chain / loose boxes / stack / heap / thrown together / chain in a pile", min: 0, max: 5, default: 0, step: 1 }, SOLVER, ITERATIONS],
        read: (p) => ({ body: pick(["CHAIN", "TUMBLE", "STACK", "HEAP", "KNOCK", "PILE"], p.body, 0), solver: pick(["LBFGS", "NEDO"], p.solver, 1), iterations: pick(H.ITERS, p.iters, 1) }),
        key: (w) => w.body, stems: () => [STEMS.rigid], name: (w) => ({ CHAIN: "Hinge chain", TUMBLE: "Loose boxes", STACK: "Stack", HEAP: "Heap", KNOCK: "Thrown boxes", PILE: "Chain in a pile" }[w.body]),
        make(want) {
            const world = (T.RIGID.includes(want.body) ? T : K.SCENES.includes(want.body) ? K : H).worldOf(want.body), state = rigidState(world), chain = want.body === "CHAIN", scale = chain || want.body === "PILE" ? 1 : 2, drop = chain ? 1.6 : 0;
            const box = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
            return {
                n: 8 * world.n, edges: Array.from({ length: world.n }, (_, b) => box.map(([i, j]) => [8 * b + i, 8 * b + j])).flat(), ground: !chain, dt: world.cfg.dt, state,
                draw: (pos) => world.corners.forEach((list, b) => list.forEach((c, i) => rotate(Array.from(state.quat.subarray(4 * b, 4 * b + 4)), c).forEach((v, q) => { pos[3 * (8 * b + i) + q] = scale * (v + state.pos[3 * b + q] - (q === 1 ? drop : 0)); }))),
                advance: (w, W) => { H.rigidAdvance(world, W[STEMS.rigid], state, w.solver === "NEDO" ? "RIGID" : "LBFGS", w.iterations); },
                status: () => [world.joints.length ? `hinges open ${(1000 * openHinge(world, state)).toFixed(2)} mm at most` : `lowest centre ${Math.min(...world.half.map((_, b) => state.pos[3 * b + 1])).toFixed(3)} m`,
                    world.cfg.collide ? `${world.joints.length ? "links" : "boxes"} ${(1000 * deepestOverlap(world.half, state.pos, state.quat, world.hinged)).toFixed(2)} mm into each other at most` : ""].filter(Boolean).join(", "),
            };
        },
    });
}
