// WebGLEngine/tools/ship/trainBomberSeat.mjs -- UNNUMBERED (the version is chosen at ship time; the command is tools/ship/trainBomberSeatCmd.mjs, the gate tools/ship/trainBomberSeat-selfcheck.mjs, the method docs/BOMBER-GUNNER-TRAINING.md)
//
// TRAIN A NETWORK TO BE THE HAND OF THE BOMBER'S GUNNERS: tools/ship/trainSeatGunner.mjs's procedure (its train, prune and qualifies are CALLED, not copied, with its RECIPE), on brain/bomberFight.mjs's fight -- the trainer
// fighters, the bomber at scale 2, 90 s -- behind the green sight. Only what is the bomber's is here: the fights, their score, and run(), which is trainSeatGunner.run with the bomber's evaluate.
"use strict";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as TS from "./trainSeatGunner.mjs";
import * as PB from "../../brain/peerBrain.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SECONDS = BF.SECONDS, SIGHT = "green", RECIPE = TS.RECIPE;
export const DEFAULT_OUT = Object.freeze({ fruitfly: path.resolve(HERE, "..", "..", "brain", "bomberSeatGunnerWeights.json"), mlp: path.resolve(HERE, "..", "..", "brain", "bomberSeatGunnerMlpWeights.json") });
const fights = (kinds, seeds) => Object.freeze(kinds.flatMap((kind) => seeds.map((seed) => Object.freeze({ kind, seed }))));
export const TRAIN_FIGHTS = fights(["stern", "beam", "head-on"], [1, 2]);          // 6 fights
export const HELD_OUT_FIGHTS = fights(BF.KINDS, [11, 12]);                         // 8 fights
export const AUDIT_FIGHTS = fights(BF.KINDS, [21, 22, 23]);                        // 12 fights

/** A fight's number: the share of the fighters' hit points the bomber took off them, plus half the share shot down, minus half the share of its own hit points lost (trainSeatGunner's score, on the bomber's arena). */
export function scoreOf(arena) {
    const t = BF.tally(arena), b = arena.crafts[0], fs = arena.crafts.slice(1), hpOf = (c) => c.hp, taken = (c) => Math.min(c.hp, c.taken);
    const dealt = fs.reduce((a, c) => a + taken(c), 0) / fs.reduce((a, c) => a + hpOf(c), 0);
    return dealt + 0.5 * (t.killed / fs.length) - 0.5 * (taken(b) / b.hp);
}
/** The network `net` with weights `w` (null: the hand gunner's rule) over `list`, behind `sight`: { score (the mean), killed, damage (mean bomber hit points lost), wins, rounds, hits, runs }. */
export function evaluate(net, w, list = TRAIN_FIGHTS, { sight = SIGHT, seconds = SECONDS } = {}) {
    const runs = list.map(({ kind, seed }) => {
        const b = BF.build(seed, kind, { gunners: sight, seconds, partsTrigger: false, ...(w ? { network: { module: net, weights: w } } : {}) });
        A.runArena(b.arena);
        const t = BF.tally(b.arena);
        return { kind, seed, score: scoreOf(b.arena), killed: t.killed, damage: t.bomber.taken, win: t.winner === "bomber", rounds: t.bomber.seatRounds, hits: t.bomber.hitsDealt };
    });
    const mean = (f) => runs.reduce((a, r) => a + f(r), 0) / runs.length;
    return { score: mean((r) => r.score), killed: runs.reduce((a, r) => a + r.killed, 0), damage: mean((r) => r.damage), wins: runs.filter((r) => r.win).length, rounds: runs.reduce((a, r) => a + r.rounds, 0), hits: runs.reduce((a, r) => a + r.hits, 0), runs };
}
export const describeEval = (r) => `${r.score.toFixed(3)} (${r.killed} of ${r.runs.length * BF.FIGHTERS} fighters down, W${r.wins}/${r.runs.length}, ${r.damage.toFixed(1)} hit points lost a fight, ${r.rounds} rounds, ${r.hits} hit points dealt)`;

/** trainSeatGunner.run with the bomber's fights: the hand gunner, `opts.runs` searches (train + prune, called), the champion on held-out, the audit once, qualifies (called), the other sights on the audit. `sets` for the gate. */
export function run(net, opts, log = () => {}, sets = { train: TRAIN_FIGHTS, heldOut: HELD_OUT_FIGHTS, audit: AUDIT_FIGHTS, seconds: SECONDS }) {
    const ev = { seconds: sets.seconds }, hand = net.handWeights(), scoreFn = (w) => evaluate(net, w, sets.train, ev).score;
    const handRes = { train: evaluate(net, hand, sets.train, ev), heldOut: evaluate(net, hand, sets.heldOut, ev), audit: evaluate(net, hand, sets.audit, ev) };
    log(`hand gunner (the sight's own trigger, through the network), behind the ${SIGHT} sight: train ${describeEval(handRes.train)} | held-out ${describeEval(handRes.heldOut)} | audit ${describeEval(handRes.audit)}`);
    const runs = [];
    for (let r = 0; r < opts.runs; r++) {
        const seed = opts.seed + r, t0 = Date.now();
        const found = TS.train(net, { seed, iters: opts.iters, sigma: opts.sigma, maxK: opts.maxK, liveShare: opts.liveShare, scoreFn, onIter: (i, st) => { if (i % 50 === 0) log(`    run ${r + 1} iteration ${i}: train ${st.score.toFixed(3)}, ${st.improved} improvements`); } });
        const out = TS.prune(net, found.weights, { maxPasses: opts.passes, scoreFn }), heldOut = evaluate(net, out.weights, sets.heldOut, ev);
        runs.push({ seed, weights: out.weights, train: out.trainScore, heldOut, improved: found.improved, moved: out.moved, kept: out.kept });
        log(`  run ${r + 1}/${opts.runs} seed ${seed}: train ${found.trainScore.toFixed(3)}, ${found.improved} improvements; pruned ${out.moved} moved weights to ${out.kept}; held-out ${describeEval(heldOut)}  [${((Date.now() - t0) / 1000).toFixed(0)} s]`);
    }
    runs.sort((a, b) => b.heldOut.score - a.heldOut.score);
    const champ = runs[0], audit = evaluate(net, champ.weights, sets.audit, ev), trainRes = evaluate(net, champ.weights, sets.train, ev);
    const champion = { seed: champ.seed, weights: champ.weights, kept: champ.kept, moved: champ.moved, train: trainRes, heldOut: champ.heldOut, audit }, verdict = TS.qualifies(champion, handRes);
    log(`champion (seed ${champ.seed}, picked on held-out): train ${describeEval(trainRes)} | held-out ${describeEval(champ.heldOut)} | audit ${describeEval(audit)}`);
    const others = {}; for (const s of ["perfect", "ace", "regular"]) { const h = evaluate(net, hand, sets.audit, { ...ev, sight: s }), c = evaluate(net, champ.weights, sets.audit, { ...ev, sight: s }); others[s] = { hand: h, champion: c }; log(`  behind the ${s} sight (never trained for), audit: hand ${describeEval(h)} | champion ${describeEval(c)}`); }
    log(verdict.ok ? "QUALIFIES: beats the hand gunner on the held-out fights and on the audit fights." : "DOES NOT QUALIFY: " + verdict.reasons.join("; "));
    return { hand: handRes, runs, champion, verdict, others };
}
/** The file written when the champion qualifies: the portable swek-brain-v1 blob, the recipe and the scores in `by`. */
export function blobOf(net, result, opts) {
    const c = result.champion, desc = PB.describePolicy(TS.POLICY_ID[opts.net], net);
    const by = `the bomber's gunners: trainSeatGunner's sparse-mutation (1+1)-ES from the hand weights, seed ${c.seed} of ${opts.runs} runs (${opts.seed}..${opts.seed + opts.runs - 1}), sigma ${opts.sigma}, 1-${opts.maxK} weights a child, ${opts.iters} iterations, pruned to ${c.kept} moved weights; `
        + `on brain/bomberFight.mjs fights (trainer fighters, scale 2, ${SECONDS} s) behind the ${SIGHT} sight; held-out ${describeEval(c.heldOut)}; audit ${describeEval(c.audit)}; the hand gunner's audit ${describeEval(result.hand.audit)}`;
    return PB.exportBrain(desc, c.weights, { score: Number(c.heldOut.score.toFixed(3)), by, citation: opts.net === "fruitfly" ? "male-cns Giant Fiber Circuit (Janelia FlyEM, vendor/male-cns/PROVENANCE.md)" : "plain 12-32-32-3 relu network (the GPU Brain's shape)" });
}
export function reportLines() {
    return [`[trainBomberSeat] trains the hand of the bomber's gun seats with trainSeatGunner's procedure (${RECIPE.runs} runs of ${RECIPE.iters} iterations from seed ${RECIPE.seed}), on bomberFight fights behind the ${SIGHT} sight: ${TRAIN_FIGHTS.length} train, ${HELD_OUT_FIGHTS.length} held-out, ${AUDIT_FIGHTS.length} audit; written only if it beats the hand gunner on held-out AND audit`];
}
