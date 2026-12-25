// WebGLEngine/tools/ship/bomberBankTrim-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberBankTrim.mjs (docs/BOMBER-BANK-TRIM.md) and for the guide option it tests, alphaTrimBank in brain/dogfightTask.mjs pursuit. Run: node tools/ship/bomberBankTrim-selfcheck.mjs (~4 s;
// seed 15 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   B1 alphaTrimBank ignored by pursuit                        -> 3 red (the option, seed 15, the source row)
//   B2 the trim x cos bank applied whether or not it is asked  -> 3 red (the option, seed 15, the source row)
//   B3 the BANK arms' guides left as they are                  -> 1 red (seed 15)
//   B4 banked ticks from |bank| >= 0.3                          -> 3 red (the constants, seed 15, the readings)
//   B5 reading 3's 4 more bombers lowered to 2                 -> 1 red (the readings)
// The first draft's |bank| 0.4 plant expected a banked median of -0.009; with no banked ticks it is null, and the plant now says so. With the option off, 12 gates that pin fights through pursuit stay green.
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberBankTrim.mjs";
import * as FC from "./bomberFloorCheck.mjs";
import * as D from "../../brain/dogfightTask.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as JF from "../../brain/jetFight.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], ...Array.from({ length: 54 }, (_, i) => [401 + 100 * i, 432 + 100 * i]).filter(([a]) => a !== 2501), [5501, 5532], [5601, 5632], [5701, 5764], [5801, 5832], [5901, 5932], [6001, 6032], [6101, 6132], [6201, 6232], [6301, 6332], [6401, 6432]];
ok("!! seeds 6501-6532, fresh in the bomber line; four arms (beam and head-on, BASE and BANK); the jet default pitch-level-floor at scale 2; banked |bank| >= 0.5, level <= 0.2; the check 99%",
    J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 6501 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) && J(T.ARMS) === J(["beam-base", "beam-bank", "head-base", "head-bank"]) &&
    J(T.ARM_SPECS) === J({ "beam-base": { kind: "beam", bank: false }, "beam-bank": { kind: "beam", bank: true }, "head-base": { kind: "head-on", bank: false }, "head-bank": { kind: "head-on", bank: true } }) &&
    T.JET === "pitch-level-floor" && T.JET === BF.DEFAULT_JET && T.SCALE === 2 && T.BANKED === 0.5 && T.LEVEL === 0.2 && T.AGREE === 0.99 && path.basename(T.OUT) === "bomber-bank-trim.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-BANK-TRIM.md"), "utf8");
ok("the registration says the same", /Fresh seeds 6501-6532/.test(note) && /at least 0\.5 rad/.test(note) && /at most 0\.2 rad/.test(note) && /-0\.006 rad or lower/.test(note) && /at least 4 more of their 64/.test(note) && /at least 5 more of their 192/.test(note));
{
    const foe = { pos: [400, 0, 1000], vel: [60, 0, 0] }, K0 = { ...BF.GUIDE_JET_BOMBER_FLOOR }, K1 = { ...K0, alphaTrimBank: true };
    const st = (bank) => F.createState({ pos: [0, 0, 1000], speed: 170, bank, pitch: 0.06 }), ask = (s, K) => D.pursuit(s, foe, JF.JET_GUN, K).target.altitude, at = (s) => F.attitude(s);
    const s0 = st(0), s1 = st(1.0), lead = (s, K) => { const p = D.pursuit(s, foe, JF.JET_GUN, { ...K, alphaTrim: false }); return p.target.altitude; };
    const trim1 = lead(s1, K0) - ask(s1, K0), trimB = lead(s1, K0) - ask(s1, K1), want = trim1 * Math.cos(at(s1).bank);
    ok("!! THE GUIDE OPTION: with wings level alphaTrimBank changes nothing; banked 1.0 rad, the trim it takes off the ask is cos(bank) of the old trim (to 1e-9 m); without the option the arithmetic is the old one to the bit; no guide in the tree sets it",
        ask(s0, K0) === ask(s0, K1) && Math.abs(trimB - want) < 1e-9 && trim1 > 0 && Math.abs(trimB) < Math.abs(trim1) && ask(s1, K0) === lead(s1, K0) - range(s1) * (at(s1).alpha + JF.JET_GUN.boresight) &&
        [D.GUIDE, JF.GUIDE_JET, BF.GUIDE_JET_BOMBER, BF.GUIDE_JET_BOMBER_FLOOR].every((g) => g.alphaTrimBank === undefined), J([trim1, trimB, want]));
    function range(s) { return Math.hypot(foe.pos[0] - s.pos[0], foe.pos[1] - s.pos[1], foe.pos[2] - s.pos[2]); }
}
const four = T.ARMS.map((a) => T.flyArm(15, a)), R15 = T.reading(four), fcB = FC.flyArm(15, "plain-s2-beam", "floor"), fcH = FC.flyArm(15, "plain-s2-head-on", "floor");
ok("!! seed 15 as flown when this tool was written (seen before the round, said in the RESULT): BASE is the floor check's FLOOR arm tick for tick (beam and head-on); banked BASE ticks sit at -0.0182 pooled, level at -0.0042; BANK's banked at -0.0068; one seed is VOID by the fights-per-arm rule; BANK guides carry the option and BASE's do not",
    J(four[0].ticks.map((t) => [t.p, t.fire])) === J(fcB.ticks.map((t) => [t.p, t.fire])) && J(four[2].ticks.map((t) => [t.p, t.fire])) === J(fcH.ticks.map((t) => [t.p, t.fire])) &&
    J(four.map((f) => [f.arm, f.bomberStatus, f.agree, f.checked, f.jets.join("/")])) === J([["beam-base", "airborne", 1255, 1255, "destroyed/destroyed/destroyed"], ["beam-bank", "airborne", 1165, 1165, "destroyed/destroyed/destroyed"], ["head-base", "destroyed", 1038, 1038, "airborne/destroyed/airborne"], ["head-bank", "destroyed", 1112, 1112, "airborne/destroyed/airborne"]]) &&
    J(R15.base) === J({ banked: -0.0182, level: -0.0042 }) && J(R15.bank) === J({ banked: -0.0068, level: -0.0036 }) && !R15.valid && R15.r1 === "VOID" && R15.per["beam-base"].bankedShare === 0.5402 &&
    T.armArena(15, "beam-bank").arena.crafts.slice(1).every((c) => c.guide.alphaTrimBank === true && c.guide.minAltitude === 250) && T.armArena(15, "head-base").arena.crafts.slice(1).every((c) => c.guide.alphaTrimBank === undefined), J([R15.base, R15.bank]));
// planted fights: 32 per arm; `down` bombers down, `lost` jets lost, and ticks given as [p, bank]
const mk = (arm, down, lost, ticks, ag = 10) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm, bomberStatus: i < down ? "destroyed" : "airborne", agree: i ? 0 : ag, checked: i ? 0 : 10,
    jets: [0, 1, 2].map((k) => (3 * i + k < lost ? "destroyed" : "airborne")), ticks: i ? [] : ticks.map(([p, bank]) => ({ p, fire: false, bank })) }));
const W = (o) => [...mk("beam-base", 2, 90, o.b0), ...mk("beam-bank", o.d ?? 4, o.l ?? 94, o.b1), ...mk("head-base", 20, 30, o.b0), ...mk("head-bank", 22, 30, o.b1)];
const low = [[-0.02, 0.8], [-0.02, -0.6], [-0.002, 0.1]], lifted = [[-0.009, 0.8], [-0.009, 0.6], [-0.002, 0.1]];
const Ry = T.reading(W({ b0: low, b1: lifted, l: 94 })), Rn = T.reading(W({ b0: [[-0.005, 0.8], [-0.005, 0.6], [-0.002, 0.1]], b1: [[-0.0045, 0.8], [-0.0045, 0.6], [-0.002, 0.1]], d: 3, l: 93 }));
const Rlev = T.reading(W({ b0: [[-0.02, 0.8], [-0.02, 0.6], [-0.012, 0.1]], b1: lifted })), Rmid = T.reading(W({ b0: low, b1: low, d: 2 })), Rv = T.reading([...mk("beam-base", 2, 90, low, 9), ...mk("beam-bank", 4, 94, lifted), ...mk("head-base", 20, 30, low), ...mk("head-bank", 22, 30, lifted)]);
const Rsh = T.reading(W({ b0: [[-0.02, 0.4], [-0.02, 0.4], [-0.002, 0.1]], b1: lifted }));
ok("the readings: banked -0.02 against level -0.002, lifted to -0.009, +4 bombers and +4 jets name 1, 2 and 3 and not 4; -0.005 banked is not low and +3 is not more; a level tick at -0.012 is not 'only when banked'; an unlifted nose is not lifted; |bank| 0.4 is not banked (no banked ticks at all); 98% VOIDs; report's banked median is the arm's own",
    Ry.r1 === "THE NOSE SITS LOW WHEN BANKED" && Ry.r2 === "THE BANK TRIM LIFTS THE NOSE" && Ry.r3 === "MORE BOMBERS GO DOWN" && Ry.r4 === "NOT SHOWN" && T.reading(W({ b0: low, b1: lifted, l: 95 })).r4 === "THE BANK TRIM COSTS JETS" &&
    Rn.r1 === "NOT SHOWN" && Rn.r3 === "NOT SHOWN" && Rlev.r1 === "NOT SHOWN" && Rmid.r2 === "NOT SHOWN" && Rsh.r1 === "NOT SHOWN" && Rsh.base.banked === null &&
    !Rv.valid && [Rv.r1, Rv.r2, Rv.r3, Rv.r4].every((x) => x === "VOID") && T.report(W({ b0: low, b1: lifted }))["beam-base"].bankedSigned === -0.02 && T.pooled(W({ b0: low, b1: lifted }), true).banked === -0.009, J([Ry.r1, Ry.r2, Ry.r3, Ry.r4, Rsh.base]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberBankTrim.mjs"), "utf8")), dt = fs.readFileSync(path.join(HERE, "..", "..", "brain", "dogfightTask.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the stern rounds' recorder, imported; the bank from F.attitude; the check against the arena's own decision; refuses to fly twice; pursuit's trim line is the one this round registered; this gate flies no seed of the round", /N1\.noseOf\(/.test(src) && /bank: r4\(F\.attitude\(c\.state\)\.bank\)/.test(src) &&
    /c\.last && \(c\.last\.fire \|\| c\.last\.held\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && /\(K\.alphaTrimBank \? Math\.cos\(at\.bank\) : 1\)/.test(dt) &&
    ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
