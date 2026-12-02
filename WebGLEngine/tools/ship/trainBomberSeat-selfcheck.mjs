// WebGLEngine/tools/ship/trainBomberSeat-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/trainBomberSeat-selfcheck.mjs
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): B1 reportLines miscounting the runs 1.
//
// THE TRAINER OF THE BOMBER'S GUNNER NETWORKS (tools/ship/trainBomberSeat.mjs; the method docs/BOMBER-GUNNER-TRAINING.md):
//   1  THE SETS       train (stern, beam, head-on) x (1, 2), held-out (all four kinds) x (11, 12), audit (all four) x (21, 22, 23); no fight shared; the green sight, 90 s, trainSeatGunner's RECIPE
//   2  THE SCORE      on a real bomber arena with its hit points set by hand: the share taken off the fighters, half the share shot down, minus half the bomber's share lost; overkill capped
//   3  EVALUATE       a bomberFight fight of the same seed, kind, sight, seconds and network; the HAND weights fly the hand gunner's fight to the bit; the line it is described in
//   4  THE PROCEDURE  run() on short fights: trainSeatGunner's train and prune CALLED (the searches' seeds, the champion the best held-out), qualifies called, the three other sights flown; deterministic
//   5  THE FILE       blobOf() writes a swek-brain-v1 blob that peerBrain imports, saying it is the bomber's; the command is export-free, refuses an unknown option, and writes the bomber's file by default
//   6  THE SHIPPED    each bomber weights file there is loads and beats the hand gunner on its held-out and audit fights NOW (none yet: the row says so)
// SABOTAGED 2026-11-30, 16 mutants of tools/ship/trainBomberSeat.mjs, each alone on a backup copy and restored, every one red by name (final pass): B1 the regular sight 2 | B2 the train seeds 1 and 3 1 | B3 the audit on
//   held-out seeds 1 | B4 overkill counted 1 | B5 a kill worth a quarter 1 | B6 the bomber's loss not counted 1 | B7 the network never given 3 | B8 the sight ignored 1 | B9 the seconds ignored 2 | B10 the champion the worst 2 |
//   B11 the audit flown on the train fights 1 | B12 the searches on one seed 1 | B13 no prune 1 | B14 the battleship's file by default 1 | B15 the regular sight not flown 1 | B16 the file not saying it is the bomber's 1.
//   B7, B10, B11 AND B13 WENT 0 RED FIRST (the battleship's gate's own lesson, again): the procedure row's searches all ended at the hand weights, so nothing told a champion from a loser, a pruned search from an
//   unpruned one, or the hand weights from no network. The row now searches 12 iterations at sigma 1.0 (the two searches diverge), the audit is recomputed, and the zero network is flown.
// FIRST RUN (the gate's own error): importBrain was called without its policy descriptor.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as TB from "./trainBomberSeat.mjs";
import * as TS from "./trainSeatGunner.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as SG from "../../brain/seatGunnerPolicy.mjs";
import * as PB from "../../brain/peerBrain.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, key = (f) => f.kind + f.seed;

console.log("trainBomberSeat-selfcheck -- the bomber's gunner trainer\n");
console.log("1. THE SETS");
ok("!! train (stern, beam, head-on) x (1, 2), held-out (stern, beam, head-on, mixed) x (11, 12), audit (the four) x (21, 22, 23); no fight in two sets", holds(() => J(TB.TRAIN_FIGHTS.map(key)) === J(["stern1", "stern2", "beam1", "beam2", "head-on1", "head-on2"])
    && J(TB.HELD_OUT_FIGHTS.map(key)) === J(BF.KINDS.flatMap((k) => [k + 11, k + 12])) && J(TB.AUDIT_FIGHTS.map(key)) === J(BF.KINDS.flatMap((k) => [k + 21, k + 22, k + 23]))
    && new Set([...TB.TRAIN_FIGHTS, ...TB.HELD_OUT_FIGHTS, ...TB.AUDIT_FIGHTS].map(key)).size === 26));
ok("!! the green sight, the bomber fight's 90 s, and trainSeatGunner's own RECIPE (2 runs of 300 iterations from seed 3000, sigma 0.3)", holds(() => TB.SIGHT === "green" && TB.SECONDS === 90 && TB.RECIPE === TS.RECIPE && TS.RECIPE.runs === 2 && TS.RECIPE.iters === 300 && TS.RECIPE.seed === 3000));

console.log("\n2. THE SCORE");
{
    const ar = BF.build(5, "stern").arena, b = ar.crafts[0], fs3 = ar.crafts.slice(1);
    // fighters 20 hp each: one shot down (taken 25: capped at 20), one hit for 10, one untouched; the bomber 60 hp, 15 taken
    fs3[0].taken = 25; fs3[0].status = "destroyed"; fs3[1].taken = 10; fs3[2].taken = 0; b.taken = 15;
    const want = (20 + 10 + 0) / 60 + 0.5 * (1 / 3) - 0.5 * (15 / 60);
    ok("!! the score on hand-set hit points: (20 + 10 + 0) / 60 taken (an overkill of 25 counts 20) + half of 1 shot down of 3 - half of 15 / 60 lost", holds(() => Math.abs(TB.scoreOf(ar) - want) < 1e-12 && b.hp === 60 && fs3.every((c) => c.hp === 20)), String(TB.scoreOf(ar)));
}

console.log("\n3. EVALUATE");
{
    const ev = TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 20 }), ref = (() => { const b = BF.build(3, "beam", { gunners: "green", seconds: 20 }); A.runArena(b.arena); return { s: TB.scoreOf(b.arena), t: BF.tally(b.arena) }; })();
    ok("!! with no weights, evaluate() is the bomberFight fight of that seed and kind behind the green sight for the seconds given", holds(() => Math.abs(ev.score - ref.s) < 1e-12 && ev.killed === ref.t.killed && ev.rounds === ref.t.bomber.seatRounds && ev.runs.length === 1), J({ ev: ev.score, ref: ref.s }));
    const hand = TB.evaluate(SG, SG.handWeights(), [{ kind: "beam", seed: 3 }, { kind: "stern", seed: 4 }], { seconds: 20 }), rule = TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }, { kind: "stern", seed: 4 }], { seconds: 20 });
    ok("!! the HAND weights fly the hand gunner's fight to the bit (every fight's score, kills, rounds and hits the same)", holds(() => J(hand.runs) === J(rule.runs)));
    const reg = TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 20, sight: "perfect" }), longer = TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 40 });
    const zero = TB.evaluate(SG, new Float32Array(SG.WEIGHT_COUNT), [{ kind: "beam", seed: 3 }], { seconds: 20 });
    ok("!! the WEIGHTS reach the fight: the zero network never fires (0 rounds), where the rule fires", holds(() => zero.rounds === 0 && ev.rounds > 0), J({ zero: zero.rounds, rule: ev.rounds }));
    ok("the sight and the seconds reach the fight (another sight, another fight; a longer fight fires at least as many rounds)", holds(() => J(reg.runs) !== J(ev.runs) && longer.rounds >= ev.rounds));
    ok("the line a result is described in", holds(() => /^\d\.\d{3} \(\d+ of 3 fighters down, W\d\/1, /.test(TB.describeEval(ev))), TB.describeEval(ev));
}

console.log("\n4. THE PROCEDURE");
{
    const sets = { train: [{ kind: "beam", seed: 3 }], heldOut: [{ kind: "head-on", seed: 4 }], audit: [{ kind: "stern", seed: 6 }], seconds: 15 }, opts = { runs: 2, iters: 12, sigma: 1.0, maxK: 4, passes: 1, liveShare: 0.5, seed: 77 }, lines = [];   // 12 iterations at sigma 1.0: the two searches DIVERGE (held-out 0.617 and 0.117) and prune reverts weights; at 3 and 0.3 both ended at the hand weights and B10, B11, B13 went 0 red
    const r1 = TB.run(SG, opts, (m) => lines.push(m), sets), r2 = TB.run(SG, opts, () => {}, sets);
    ok("!! run() flies two searches from seeds 77 and 78, the champion the better held-out of them, qualifies() CALLED on it against the hand gunner, and the three other sights", holds(() => r1.runs.length === 2 && J(r1.runs.map((r) => r.seed).sort()) === J([77, 78]) && r1.champion.seed === r1.runs[0].seed
        && r1.runs[0].heldOut.score > r1.runs[1].heldOut.score && r1.champion.seed === 77 && J(r1.verdict) === J(TS.qualifies(r1.champion, r1.hand)) && J(Object.keys(r1.others)) === J(["perfect", "ace", "regular"]) && lines.some((l) => /^hand gunner/.test(l)) && lines.some((l) => /QUALIFIES|DOES NOT QUALIFY/.test(l))));
    ok("!! the same options give the same champion to the bit", holds(() => J(Array.from(r1.champion.weights)) === J(Array.from(r2.champion.weights)) && r1.champion.audit.score === r2.champion.audit.score));
    const viaTS = TS.train(SG, { seed: 77, iters: 12, sigma: 1.0, maxK: 4, liveShare: 0.5, scoreFn: (w) => TB.evaluate(SG, w, sets.train, { seconds: 15 }).score }), pr = TS.prune(SG, viaTS.weights, { maxPasses: 1, scoreFn: (w) => TB.evaluate(SG, w, sets.train, { seconds: 15 }).score });
    ok("!! the search IS trainSeatGunner's train then prune on the bomber's score (the same weights as run()'s seed 77), and the prune did put weights back", holds(() => J(Array.from(pr.weights)) === J(Array.from(r1.runs.find((r) => r.seed === 77).weights)) && pr.moved > pr.kept && J(Array.from(pr.weights)) !== J(Array.from(viaTS.weights))), J({ moved: pr.moved, kept: pr.kept }));
    const audit = TB.evaluate(SG, r1.champion.weights, sets.audit, { seconds: 15 }), onTrain = TB.evaluate(SG, r1.champion.weights, sets.train, { seconds: 15 });
    ok("!! the champion's audit is flown on the AUDIT fights (it is what they give it, and not what the train fights give)", holds(() => r1.champion.audit.score === audit.score && audit.score !== onTrain.score), J({ audit: audit.score, train: onTrain.score }));
}

console.log("\n5. THE FILE AND THE COMMAND");
{
    const fake = { champion: { seed: 3000, kept: 2, weights: SG.handWeights(), heldOut: TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 15 }), audit: TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 15 }) }, hand: { audit: TB.evaluate(SG, null, [{ kind: "beam", seed: 3 }], { seconds: 15 }) } };
    const blob = TB.blobOf(SG, fake, { net: "fruitfly", runs: 2, seed: 3000, sigma: 0.3, maxK: 4, iters: 300 });
    ok("!! blobOf writes a swek-brain-v1 blob that peerBrain imports with the champion's weights, its `by` saying it is the BOMBER's", holds(() => { const imp = PB.importBrain(PB.describePolicy(TS.POLICY_ID.fruitfly, SG), blob); return imp.ok && imp.weights.length === SG.WEIGHT_COUNT && /the bomber's gunners/.test(blob.by) && /bomberFight/.test(blob.by); }));
    const cmd = path.join(HERE, "trainBomberSeatCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), bad = spawnSync(process.execPath, [cmd, "--bogus"], { encoding: "utf8" });
    ok("!! the command is export-free, refuses an unknown option, and writes the BOMBER's files by default (not the battleship's)", holds(() => !/^export\s/m.test(src) && bad.status === 2 && /unknown option/.test(bad.stderr) && /bomberSeatGunnerWeights\.json$/.test(TB.DEFAULT_OUT.fruitfly) && /bomberSeatGunnerMlpWeights\.json$/.test(TB.DEFAULT_OUT.mlp)
        && TB.DEFAULT_OUT.fruitfly !== TS.DEFAULT_OUT.fruitfly && /DEFAULT_OUT\[opts\.net\]/.test(src)));
}

console.log("\n6. THE SHIPPED");
{
    const present = Object.entries(TB.DEFAULT_OUT).filter(([, f]) => fs.existsSync(f));
    if (!present.length) ok("no bomber weights file is shipped yet (none has qualified); nothing to grade", true);
    for (const [net, f] of present) {
        const mod = net === "mlp" ? import("../../brain/seatGunnerMlp.mjs") : Promise.resolve(SG), m = await mod, imp = PB.importBrain(PB.describePolicy(TS.POLICY_ID[net], m), JSON.parse(fs.readFileSync(f, "utf8")));
        const h = TB.evaluate(m, null, TB.HELD_OUT_FIGHTS), c = TB.evaluate(m, imp.weights, TB.HELD_OUT_FIGHTS), ha = TB.evaluate(m, null, TB.AUDIT_FIGHTS), ca = TB.evaluate(m, imp.weights, TB.AUDIT_FIGHTS);
        ok(`!! the shipped ${net} weights (${path.basename(f)}) beat the hand gunner on the held-out and the audit fights NOW`, holds(() => TS.qualifies({ heldOut: c, audit: ca }, { heldOut: h, audit: ha }).ok), `${c.score.toFixed(3)} vs ${h.score.toFixed(3)}; audit ${ca.score.toFixed(3)} vs ${ha.score.toFixed(3)}`);
    }
}
{   // 2026-11-30 (definitionGates): reportLines by name
    ok("reportLines names the procedure's recipe (its runs, iterations and seed)", holds(() => { const l = TB.reportLines().join(" "); return l.startsWith("[trainBomberSeat]") && l.includes(`${TB.RECIPE.runs} runs of ${TB.RECIPE.iters} iterations from seed ${TB.RECIPE.seed}`); }));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
