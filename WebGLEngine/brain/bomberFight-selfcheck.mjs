// WebGLEngine/brain/bomberFight-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-12-08 (section 8, the parts trigger as the default), each alone on a backup copy of bomberFight.mjs and restored (red rows by name): P1 the default off 4 | P2 never put on the fighters 3 | P3 always on, false ignored 11 (every span pin) | P4 any value taken 1 | P5 build saying on whatever it built 1.
//
// Run: node brain/bomberFight-selfcheck.mjs      (~25 s: 72 fights)
//
// THE BOMBER'S FIGHT, HELD TO ITS OWN ARITHMETIC AND PINNED TO THE NUMBERS IT GIVES. brain/bomberFight.mjs places a bomber and the fighters that attack it for a seed and a kind of attack, seats the gunners at one of five skills, and sums a fight up. Five things hold it:
//
//   1  THE SCENARIO IS THE SEED'S         the same seed is the same scenario to the bit and another seed is another; every fighter of every kind, over 40 seeds, is inside the stated box (stern 400-600 m back and 120 m aside, beam 500-700 m out and 0-200 back
//                                         and nose at the bomber, head-on 900-1,100 m ahead on the reciprocal heading; 60 m of height; 44-48 m/s) AND REACHES the box's edges (a range collapsed to a point is red); both sides of the beam occur; mixed is stern, beam,
//                                         head-on, stern; the first three fighters of a flight of five are the three of a flight of three; the scale moves the altitude; a bad kind and a bad count are refused
//   2  THE BUILD IS WIRED                 ids, teams, names, scripts and triggers; the bomber is the bomber with five seats each with its own gunner; the fighters' pilot (one function, or one per fighter in turn), hold-fire, seconds and scale reach the arena;
//                                         the four gunner settings are the numbers the header states, in the order of skill, `regular` is the default, an options object is taken as it is and a name that is not one is refused
//   3  THE TALLY SUMS WHAT IT SAYS        on arenas whose numbers are set by hand: the winner for every combination of who is flying, destroyed against grounded (crashed, touchdown, collided), hit points floored at 0, hits, friendly hits and seat rounds summed
//   4  THE FIGHTS ARE PINNED              seven fights to the tick, and the totals of 72 fights (three gunner skills against the PD autopilot, the shipped fruit fly and the shipped GPU Brain as the fighters) -- plus the findings they state: the bomber is only lost to
//                                         green gunners; the trained fighters hurt it where the PD fighters never touch it; and, without the hold-fire rule, the fighters kill each other (167 friendly hits against none on the bomber) where with it they do not
//   5  THE FRONT DOOR                     the export list is pinned and the report lines say real numbers
//   7  THE FIGHTER CLASSES                trainer (the fight as it was, to the bit) and jet (jetFight's jet, its layout scaled); each round's life its own gun's
//
// 2026-11-30 -- THE FIGHTER CLASSES (section 7, backlog bomber-faster-fighter-class): 13 mutants, every one red by name on the first pass: J1 the jet's distance unscaled 2 | J2 its speed unscaled 2 | J3 the height offset
//   unscaled 1 | J4 the beam's back offset unscaled 1 | J5 the jet on the trainer's pilot 3 | J6 its gun not given 2 | J7 its guide not given 1 | J8 its model not given 2 | J9 the default the jet 21 | J10 an unknown class
//   taken as the trainer 1 | J11 a given pilot ignored 4 | J12 the scenario not told the class 1 | J13 (brain/dogfightArena.mjs) rounds back to the first craft's life 2. The trainer's fights are the same to the bit
//   (sections 1-6 unchanged, and brain/dogfightArena-selfcheck, jetFight-selfcheck and tools/ship/bomberPage-selfcheck green after the arena's change).
// SABOTAGE LOG -- FIFTY-SEVEN, each applied to brain/bomberFight.mjs in a scratch worktree, the gate run, the worktree restored; every one red by name (the number is how many rows went red):
//   B1 stern comes from 400-500 m 9 | B2 stern is only 60 m aside 9 | B3 stern height is 20 m 9 | B4 stern nose 0.3 rad off 9 | B5 beam comes from 300-500 m 10 | B6 beam only from one side 9
//   B7 beam back 0-400 9 | B8 beam nose away from the bomber 9 | B9 beam nose 0.5 rad off 9 | B10 head-on from 700-900 m 4 | B11 head-on 300 m aside 3 | B12 head-on flies the bomber's heading 3
//   B13 fighters fly 40-44 m/s 14 | B14 fighters' pitch 0.1 12 | B15 the bomber starts level 13 | B16 the bomber starts on another heading 13 | B17 the bomber starts at 40 m/s 14
//   B18 mixed starts with the beam 2 | B19 a kind that is not one is accepted 1 | B20 no fighters is accepted 1 | B21 a fraction of a fighter is accepted 1 | B22 the seed is used another way 12
//   B23 the fighters ignore the bomber's altitude 17 | B24 the fighters are on the bomber's team 16 | B25 the fighters' ids start at 3 12 | B26 the fighters do not fire 10 | B27 hold-fire is always on 2
//   B28 the bomber fires a forward gun 1 | B29 the seconds are not passed on 9 | B30 the scale is not passed on 1 | B31 one pilot for every fighter 1 | B32 the bomber's pilot is ignored 1
//   B33 every seat's gunner has the same seed 12 | B34 the gunner settings are ignored 11 | B35 the default gunners are the aces 7 | B36 regular gunners react in 0.5 s 8 | B37 green gunners aim to 0.05 4
//   B38 ace gunners' window 0.5 s 1 | B39 perfect gunners only see positions 3 | B40 an unknown gunner name is accepted 1 | B41 an options object is looked up 1 | B42 the gunner table is not frozen 1
//   2026-12-22, middle gunners: M1 middle's sigma left at regular's 0.03 -> 2 red here (the settings row, the MIDDLE pin) and 1 in tools/ship/bomberTrainerChance-selfcheck.
//   B43 a fight is 60 s 9 | B44 a flight is four fighters 20 | B45 the bomber wins while it flies 5 | B46 the fighters win while one flies 5 | B47 killed counts every fighter that is out 7
//   B48 a collision is not a grounding 3 | B49 the bomber's hit points left are not floored 1 | B50 a fighter's hit points left are not floored 2 | B51 hits on the bomber are the fighters' friendly hits 7
//   B52 friendly hits are the friendly hits taken 1 | B53 the seat rounds are the first seat's 11 | B54 flying counts every fighter 1 | B55 a fight is one tick 15 | B56 the fighters' killedAt is dropped 1
//   B57 the report forgets it is chosen 1
// TWO WENT 0 RED THE FIRST TIME AND WERE FIXED IN THE GATE, NOT EXCUSED: B41 (an options object is looked up as a name) because the gate called build() with it unguarded and the exception ended the run before a row could fail -- every section now runs inside a guard that turns a throw into a named FAIL, and the row calls build() inside a try; and B52 (friendly hits summed from the wrong field) because the numbers\n// I had set by hand for the two fields happened to add up to the same 6 -- friendly hits taken are now 0, 2 and 5. THE FIRST DRAFT OF THE GATE ALSO FOUND A BUG IN THE SCENARIO: the beam attack's 'back' distance was drawn twice (once for each coordinate), so the position was not 0-200 m behind the bomber at all but a skewed vector (the stated box failed at 419-717 m out) -- it is drawn once, and every pinned fight below is from the corrected scenario.
// SECTION 6 (2026-11-29, the network option), sabotaged the same way: N1 the network ignored 1 | N2 the network behind a differently seeded sight 2 | N3 the network not checked 1 | N4 build not handing
//   the network back 1 (the section threw, counted red). None went 0 red.
// 2026-12-22, THE THREE DECISIONS (Keith: "lets do the 3 decisions"; docs/BOMBER-JET-DEFAULT.md). SABOTAGED, each restored: D1 the 1.15x radius default given to trainers too -> 9 red in brain/bomberFight-selfcheck (the
// trainer pins); D2 the default radius at 1 -> 1 red there; D3 wrapPage keeping the slide -> 1 red in tools/ship/bomberJetLineup-selfcheck; D4 wrapPage wrapping the beam's jets too -> 1 red there; D5 bomber.html
// on wrapJets -> 1 red in tools/ship/bomberPage-selfcheck. A sweep of 94 bomber, jet, dogfight and gunner-seat gates is clean after the change.
"use strict";
import "../physics/mechanics/rigidBody6dofEuler.mjs";   // 2026-11-04 -- the 6-DOF numbers this gate holds were measured under the first-order orientation step, so it flies that step (see that file)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as BF from "./bomberFight.mjs";
import * as SGmod from "./seatGunnerPolicy.mjs";   // 2026-11-29 (section 6): the seat-gunner networks, as the option's network
import * as MGmod from "./seatGunnerMlp.mjs";
import * as A from "./dogfightArena.mjs";
import * as AF from "./autopilotFlight.mjs";
import * as PF from "./pilotFlightPolicy.mjs";
import * as MF from "./pilotFlightMlp.mjs";
import * as BM from "../physics/mechanics/bomber.mjs";
import * as F from "../physics/mechanics/flightModel6dof.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const throws = (fn) => { try { fn(); return null; } catch (e) { return String(e.message); } };
// 2026-12-08 -- THE PARTS TRIGGER BECAME THE DEFAULT (Keith). Every row above section 8 was written for, and pins numbers of, the SPAN trigger's fight, so it now asks for that
// fight by name: spanFight / spanBuild are bomberFight.fight / build with partsTrigger false, the numbers unchanged. Section 8 holds the new default.
const SPAN = Object.freeze({ partsTrigger: false });
const spanFight = (seed, kind, o = {}) => BF.fight(seed, kind, { ...SPAN, ...o }), spanBuild = (seed, kind, o = {}) => BF.build(seed, kind, { ...SPAN, ...o });
const section = (fn) => { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
const weights = (f) => Float32Array.from(JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")).weights);
const FLY = PF.pilotFor(weights("pilotDogfightWeightsDefault.json")), GPU = MF.pilotFor(weights("pilotDogfightMlpWeightsDefault.json"));

console.log("bomberFight-selfcheck -- a bomber and the fighters that attack it\n");

console.log("1. THE SCENARIO IS THE SEED'S");
section(() => {
    const same = JSON.stringify(BF.scenario(5, "stern")) === JSON.stringify(BF.scenario(5, "stern")), other = JSON.stringify(BF.scenario(5, "stern")) !== JSON.stringify(BF.scenario(6, "stern"));
    ok("!! the same seed and kind are the same scenario to the bit, another seed is another scenario, and the same seed with another kind is another", same && other && JSON.stringify(BF.scenario(5, "stern")) !== JSON.stringify(BF.scenario(5, "beam")));
    const bomber = BM.createBomber(), sc0 = BF.scenario(1, "stern");
    ok("!! the bomber starts at its own altitude and cruise speed on a heading inside +-3 rad, nose up 0.16, at the origin; three fighters by default", sc0.fighters.length === 3 && sc0.bomber.pos.join() === `0,0,${bomber.altitude}` && sc0.bomber.speed === bomber.cruiseSpeed && sc0.bomber.heading === sc0.heading && Math.abs(sc0.heading) <= 3 && sc0.bomber.pitch === 0.16);
    // the box, in the bomber's own frame: back along its heading, lateral to its right
    const geo = (sc, f) => { const h = sc.heading, fw = [Math.cos(h), -Math.sin(h)], rt = [-Math.sin(h), -Math.cos(h)]; return { back: -(f.pos[0] * fw[0] + f.pos[1] * fw[1]), lat: f.pos[0] * rt[0] + f.pos[1] * rt[1], dz: f.pos[2] - sc.bomber.pos[2] }; };
    const seen = {}, bad = [];
    for (const kind of ["stern", "beam", "head-on", "mixed"]) for (let seed = 1; seed <= 40; seed++) {
        const sc = BF.scenario(seed, kind, { fighters: 4 });
        sc.fighters.forEach((f, i) => {
            const g = geo(sc, f), k = f.kind, rec = (seen[k] ||= { back: [1e9, -1e9], lat: [1e9, -1e9], dz: [1e9, -1e9], sp: [1e9, -1e9], sides: new Set() });
            const widen = (r, v) => { r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); };
            widen(rec.back, Math.abs(g.back)); widen(rec.lat, Math.abs(g.lat)); widen(rec.dz, g.dz); widen(rec.sp, f.speed); rec.sides.add(Math.sign(g.lat));
            const toward = Math.acos(Math.max(-1, Math.min(1, (Math.cos(f.heading) * -f.pos[0] + -Math.sin(f.heading) * -f.pos[1]) / Math.hypot(f.pos[0], f.pos[1]))));
            const hd = f.heading - sc.heading;
            if (kind === "mixed" && k !== ["stern", "beam", "head-on", "stern"][i]) bad.push(`mixed ${seed}.${i} is ${k}`);
            if (k === "stern" && !(g.back >= 400 && g.back <= 600 && Math.abs(g.lat) <= 120 && Math.abs(hd) <= 0.1)) bad.push(`stern ${seed}.${i} ${g.back.toFixed(0)} ${g.lat.toFixed(0)} ${hd.toFixed(2)}`);
            if (k === "beam" && !(Math.abs(g.lat) >= 500 && Math.abs(g.lat) <= 700 && g.back >= 0 && g.back <= 200 && toward <= 0.15 + 1e-9)) bad.push(`beam ${seed}.${i} ${g.back.toFixed(0)} ${g.lat.toFixed(0)} ${toward.toFixed(2)}`);
            if (k === "head-on" && !(-g.back >= 900 && -g.back <= 1100 && Math.abs(g.lat) <= 150 && Math.abs(hd - Math.PI) <= 0.1)) bad.push(`head-on ${seed}.${i} ${(-g.back).toFixed(0)} ${g.lat.toFixed(0)} ${hd.toFixed(2)}`);
            if (!(Math.abs(g.dz) <= 60 && f.speed >= 44 && f.speed <= 48 && f.pitch === 0.03)) bad.push(`${k} ${seed}.${i} dz ${g.dz.toFixed(0)} speed ${f.speed.toFixed(1)}`);
        });
    }
    ok("!! over 40 seeds x 4 kinds x 4 fighters every fighter is inside its kind's box in the bomber's frame (stern 400-600 m back, 120 m aside, nose within 0.1 rad of the bomber's; beam 500-700 m out, 0-200 back, nose at the bomber within 0.15 rad; head-on 900-1,100 m ahead, 150 m aside, nose on the reciprocal within 0.1 rad), within 60 m of its altitude, at 44-48 m/s, nose up 0.03; and mixed is stern, beam, head-on, stern", bad.length === 0, bad.slice(0, 3).join("; "));
    const edge = (k, key, lo, hi, tol) => seen[k] && seen[k][key][0] < lo + tol && seen[k][key][1] > hi - tol;
    ok("!! ...and the draws REACH the edges of those boxes (a range collapsed to a point would pass the row above): stern back 400-600 reached to within 15 m at both ends, beam out 500-700, head-on 900-1,100, the height +-60 and the speed 44-48 to within 3, the stern and the head-on aside to within 15 m of 120 and 150", edge("stern", "back", 400, 600, 15) && edge("beam", "lat", 500, 700, 15) && edge("head-on", "back", 900, 1100, 15) && edge("stern", "lat", 0, 120, 15) && edge("head-on", "lat", 0, 150, 15) && edge("stern", "dz", -60, 60, 3) && edge("beam", "dz", -60, 60, 3) && edge("beam", "sp", 44, 48, 0.5) && edge("beam", "back", 0, 200, 15), JSON.stringify({ stern: seen.stern && seen.stern.back, beam: seen.beam && seen.beam.lat }));
    ok("both sides of the bomber occur in the beam attacks and in the stern attacks (the sign of the lateral offset)", seen.beam.sides.has(1) && seen.beam.sides.has(-1) && seen.stern.sides.has(1) && seen.stern.sides.has(-1));
    const three = BF.scenario(3, "mixed", { fighters: 3 }), five = BF.scenario(3, "mixed", { fighters: 5 });
    ok("!! a flight of five begins with the three of a flight of three (the draws go fighter by fighter, so adding fighters does not move the others)", JSON.stringify(five.fighters.slice(0, 3)) === JSON.stringify(three.fighters) && five.fighters.length === 5 && JSON.stringify(five.bomber) === JSON.stringify(three.bomber));
    const big = BM.createBomber({ scale: 3 }), s3 = BF.scenario(2, "stern", { bomber: big });
    ok("the scale moves the altitude: for a bomber of scale 3 the bomber starts at 750 m at its own cruise speed and the fighters within 60 m of that", s3.bomber.pos[2] === 750 && s3.bomber.speed === big.cruiseSpeed && s3.fighters.every((f) => Math.abs(f.pos[2] - 750) <= 60));
    ok("!! a kind that is not one, no fighters, and a fraction of a fighter are refused by name", /kind must be/.test(throws(() => BF.scenario(1, "tail")) || "") && /at least one fighter/.test(throws(() => BF.scenario(1, "stern", { fighters: 0 })) || "") && /at least one fighter/.test(throws(() => BF.scenario(1, "stern", { fighters: 1.5 })) || ""));
});

console.log("\n2. THE BUILD IS WIRED");
section(() => {
    const b = spanBuild(2, "beam"), cs = b.arena.crafts, sc = BF.scenario(2, "beam");
    ok("!! ids 1 to 4, the bomber team 1 and the three fighters team 2, named 'bomber' and 'fighter 1' to 'fighter 3'; the bomber scripts its heading, altitude and cruise airspeed and does not fire a forward gun; the fighters hunt, fire and hold fire for team-mates", cs.map((c) => c.id).join() === "1,2,3,4" && cs.map((c) => c.team).join() === "1,2,2,2" && cs.map((c) => c.name).join() === "bomber,fighter 1,fighter 2,fighter 3" && cs[0].behaviour === "script" && cs[0].fires === false && cs.slice(1).every((c) => c.behaviour === "hunt" && c.fires === true && c.holdFire === true) && JSON.stringify(cs[0].script(0)) === JSON.stringify({ heading: sc.heading, altitude: b.bomber.altitude, airspeed: b.bomber.cruiseSpeed }));
    ok("!! the bomber is the bomber (scale 2, five seats, each with a gunner of its own, 60 hit points, four engines), the arena runs 90 s, and the fighters and the bomber begin where the scenario says", cs[0].bomber.scale === 2 && cs[0].seats.length === 5 && new Set(cs[0].seats.map((s) => s.decide)).size === 5 && cs[0].hp === 60 && cs[0].enginesRunning === 4 && b.arena.seconds === 90 && cs.slice(1).every((c, i) => c.state.pos.join() === sc.fighters[i].pos.join() && Math.abs(Math.hypot(...c.state.vel) - sc.fighters[i].speed) < 1e-9 && Math.abs(F.attitude(c.state).heading - sc.fighters[i].heading) < 1e-9 || Math.abs(Math.abs(F.attitude(c.state).heading - sc.fighters[i].heading) - 2 * Math.PI) < 1e-9) && cs[0].state.pos.join() === sc.bomber.pos.join() && b.scenario.seed === 2);
    const opts = spanBuild(2, "beam", { fighters: 5, holdFire: false, seconds: 20, scale: 3 });
    ok("!! the options reach the arena: five fighters make six crafts, hold-fire false is every fighter's, 20 s is the arena's, and scale 3 makes a bomber of scale 3 at its altitude (750 m)", opts.arena.crafts.length === 6 && opts.arena.crafts.slice(1).every((c) => c.holdFire === false) && opts.arena.seconds === 20 && opts.arena.crafts[0].bomber.scale === 3 && opts.arena.crafts[0].state.pos[2] === 750);
    const p1 = () => ({ pitch: 0, roll: 0, yaw: 0, throttle: 0.5 }), p2 = () => ({ pitch: 0, roll: 0, yaw: 0, throttle: 0.6 });
    const many = spanBuild(2, "beam", { pilot: [p1, p2] }).arena.crafts, one = spanBuild(2, "beam", { pilot: p2 }).arena.crafts;
    ok("!! the fighters' pilot is one function for all or one per fighter in turn (two pilots, three fighters: 1, 2, 1)", many[1].pilot === p1 && many[2].pilot === p2 && many[3].pilot === p1 && one.slice(1).every((c) => c.pilot === p2));
    let seen = null; const spy = (s, t, w) => { if (!seen) seen = { alt: s.pos[2], target: t }; return AF.pilot(s, t, w); };
    const bp = spanBuild(2, "beam", { bomberPilot: spy }); A.stepArena(bp.arena);
    ok("the bomber's own pilot can be named: a spy in its place is called with the trainer's world (half the altitude at scale 2)", seen && Math.abs(seen.alt - bp.bomber.altitude / 2) < 1e-9);
    const exp = '{"perfect":{"delay":0.25,"sigma":0.012},"ace":{"delay":0.25,"sigma":0.012,"observe":{"window":0.6,"sigmaRange":0.004}},"regular":{"delay":0.4,"sigma":0.03,"observe":{"window":0.6,"sigmaRange":0.01}},"middle":{"delay":0.5,"sigma":0.045,"observe":{"window":0.55,"sigmaRange":0.015}},"green":{"delay":0.6,"sigma":0.06,"observe":{"window":0.5,"sigmaRange":0.02}}}';
    ok("!! the five gunner settings are the numbers the header states (perfect 0.25 s / 0.012 rad with the target's exact velocity; ace the same but seeing only positions over 0.6 s at 0.4%; regular 0.4 s / 0.03 / 1%; middle halfway from it to green, 0.5 s / 0.045 / 1.5% over 0.55 s; green 0.6 s / 0.06 / 2% over 0.5 s), frozen, and in the order of skill", JSON.stringify(BF.GUNNERS) === exp && Object.isFrozen(BF.GUNNERS) && Object.isFrozen(BF.GUNNERS.green) && Object.isFrozen(BF.GUNNERS.green.observe) && Object.isFrozen(BF.GUNNERS.middle) && Object.isFrozen(BF.GUNNERS.middle.observe) && !("observe" in BF.GUNNERS.perfect) && BF.GUNNERS.ace.delay < BF.GUNNERS.regular.delay && BF.GUNNERS.regular.delay < BF.GUNNERS.green.delay && BF.GUNNERS.ace.sigma < BF.GUNNERS.regular.sigma && BF.GUNNERS.regular.sigma < BF.GUNNERS.green.sigma && BF.GUNNERS.ace.observe.sigmaRange < BF.GUNNERS.regular.observe.sigmaRange && BF.GUNNERS.regular.observe.sigmaRange < BF.GUNNERS.green.observe.sigmaRange);
    const custom = { delay: 0.1, sigma: 0 };
    ok("!! `regular` is the default, a name is looked up, an options object is taken as it is, and anything else is refused by name", BF.DEFAULT_GUNNERS === "regular" && b.gunners === BF.GUNNERS.regular && spanBuild(2, "beam", { gunners: "green" }).gunners === BF.GUNNERS.green && (() => { try { return spanBuild(2, "beam", { gunners: custom }).gunners === custom; } catch (e) { return false; } })() && /gunners must be/.test(throws(() => spanBuild(2, "beam", { gunners: "ace of spades" })) || "") && /gunners must be/.test(throws(() => spanBuild(2, "beam", { gunners: null })) || ""));
    ok("the constants: the bomber is craft 1, a flight is three fighters, a fight is 90 s, the kinds are stern, beam, head-on, mixed", BF.BOMBER_ID === 1 && BF.FIGHTERS === 3 && BF.SECONDS === 90 && BF.KINDS.join() === "stern,beam,head-on,mixed" && Object.isFrozen(BF.KINDS));
});

console.log("\n3. THE TALLY SUMS WHAT IT SAYS");
section(() => {
    const mk = () => spanBuild(1, "stern").arena;
    const set = (ar, bs, fs) => { ar.crafts[0].status = bs; fs.forEach((s, i) => { ar.crafts[i + 1].status = s; }); return BF.tally(ar); };
    const T = [["airborne", ["airborne", "airborne", "airborne"], "none"], ["airborne", ["destroyed", "crashed", "touchdown"], "bomber"], ["airborne", ["collided", "destroyed", "destroyed"], "bomber"], ["destroyed", ["airborne", "destroyed", "destroyed"], "fighters"],
        ["collided", ["airborne", "airborne", "destroyed"], "fighters"], ["destroyed", ["destroyed", "destroyed", "destroyed"], "none"], ["crashed", ["collided", "destroyed", "touchdown"], "none"], ["airborne", ["airborne", "destroyed", "destroyed"], "none"]];
    const got = T.map(([b, f]) => set(mk(), b, f).winner);
    ok("!! the winner: the bomber when it flies and no fighter does; the fighters when one flies and the bomber does not (destroyed, collided and the rest all count as out); 'none' when both fly or neither does", got.join() === T.map((r) => r[2]).join(), got.join());
    const a = mk(); a.crafts[1].status = "destroyed"; a.crafts[2].status = "collided"; a.crafts[3].status = "touchdown"; const t = BF.tally(a);
    ok("!! killed counts the destroyed and grounded counts crashed, touchdown and collided apart (1 and 2 here), and `flying` is the fighters still in the air", t.killed === 1 && t.grounded === 2 && t.flying === 0 && BF.tally(mk()).flying === 3 && BF.tally(mk()).killed === 0 && BF.tally(mk()).grounded === 0);
    const c = mk(); c.crafts[0].taken = 75; c.crafts[0].hits = 9; c.crafts[0].enginesRunning = 2; c.crafts[0].friendlyTaken = 4; c.crafts[1].taken = 5; c.crafts[2].taken = 99; c.crafts[3].taken = 0;
    [3, 4, 5].forEach((h, i) => { c.crafts[i + 1].hits = h; c.crafts[i + 1].friendlyHits = i + 1; c.crafts[i + 1].friendlyTaken = 2 * i + (i === 2 ? 1 : 0); c.crafts[i + 1].held = 10 * (i + 1); }); c.crafts[1].gun = { ...c.crafts[1].gun, fired: 7 }; c.crafts[2].killedAt = 12.5;
    c.crafts[0].seats.forEach((s, i) => { s.state = { ...s.state, gun: { ...s.state.gun, fired: i + 1 } }; });
    const u = BF.tally(c);
    ok("!! hit points are floored at 0 (75 taken of 60 is 0 left; 5 taken of 20 is 15; 99 taken is 0), the bomber's taken, engines, hits dealt and friendly hits taken are its own, the seat rounds are the five seats' summed (1+2+3+4+5 = 15), and the fighters' rows carry id, name, status, hit points left, rounds fired, hits dealt, friendly hits dealt and taken, trigger ticks held and the time killed", u.bomber.hpLeft === 0 && u.bomber.taken === 75 && u.bomber.enginesRunning === 2 && u.bomber.hitsDealt === 9 && u.bomber.friendlyTaken === 4 && u.bomber.seatRounds === 15 && u.fighters[0].hpLeft === 15 && u.fighters[1].hpLeft === 0 && u.fighters[2].hpLeft === 20 && u.fighters[0].fired === 7 && u.fighters[0].id === 2 && u.fighters[2].name === "fighter 3" && u.fighters.map((f) => f.hitsDealt).join() === "3,4,5" && u.fighters.map((f) => f.friendlyHits).join() === "1,2,3" && u.fighters.map((f) => f.friendlyTaken).join() === "0,2,5" && u.fighters.map((f) => f.held).join() === "10,20,30" && u.fighters[1].killedAt === 12.5 && u.fighters[0].killedAt === null && u.fighters[0].status === "airborne");
    ok("...and hitsOnBomber is the fighters' hits dealt summed (3+4+5 = 12) and friendlyHits theirs (1+2+3 = 6); the clock and the ending are the arena's", u.hitsOnBomber === 12 && u.friendlyHits === 6 && u.t === c.t && u.ticks === c.i && u.over === c.over);
});

console.log("\n4. THE FIGHTS ARE PINNED (the numbers are what the MODEL gives with the chosen gunner settings, not what a war gave)");
section(() => {
    const pin = (label, t, want) => { const got = { winner: t.winner, over: t.over, ticks: t.ticks, killed: t.killed, grounded: t.grounded, hitsOnBomber: t.hitsOnBomber, hpLeft: t.bomber.hpLeft, seatRounds: t.bomber.seatRounds, seatHits: t.bomber.hitsDealt, fighters: t.fighters.map((f) => `${f.status}/${f.hpLeft}/${f.fired}/${f.hitsDealt}`).join(" ") }; const miss = Object.keys(want).filter((k) => String(got[k]) !== String(want[k])); ok(`!! ${label}`, miss.length === 0, miss.length ? miss.map((k) => `${k}: ${got[k]} vs ${want[k]}`).join("; ") : `${got.winner}, ${got.ticks} ticks, ${got.killed} shot down, ${got.hitsOnBomber} hits on the bomber`); };
    pin("perfect gunners, a stern attack (seed 1): three fighters shot down before one fires a round (22.4 s), the bomber untouched", spanFight(1, "stern", { gunners: "perfect" }), { winner: "bomber", over: "one team left flying", ticks: 671, killed: 3, grounded: 0, hitsOnBomber: 0, hpLeft: 60, seatRounds: 307, seatHits: 60, fighters: "destroyed/0/0/0 destroyed/0/0/0 destroyed/0/0/0" });
    pin("regular gunners, a stern attack (seed 2): 60 s, the third fighter never fires either", spanFight(2, "stern"), { winner: "bomber", over: "one team left flying", ticks: 1812, killed: 3, grounded: 0, hitsOnBomber: 0, hpLeft: 60, seatRounds: 560, seatHits: 60, fighters: "destroyed/0/59/0 destroyed/0/64/0 destroyed/0/0/0" });
    pin("green gunners, a beam attack (seed 3): the BOMBER is lost at 52.8 s to 60 hits, all from one fighter (the other two collided and never fired it a round)", spanFight(3, "beam", { gunners: "green" }), { winner: "fighters", over: "one team left flying", ticks: 1583, killed: 0, grounded: 2, hitsOnBomber: 60, hpLeft: 0, seatRounds: 140, seatHits: 9, fighters: "airborne/13/268/60 collided/19/71/0 collided/19/0/0" });
    pin("regular gunners, a head-on attack (seed 1): a draw at the 90 s limit, two shot down and the third alive with 5 hit points", spanFight(1, "head-on"), { winner: "none", over: "time", ticks: 2700, killed: 2, grounded: 0, hitsOnBomber: 0, hpLeft: 60, seatRounds: 168, seatHits: 57, fighters: "airborne/5/0/0 destroyed/0/0/0 destroyed/0/0/0" });
    pin("regular gunners, a mixed attack (seed 4): a draw at the 90 s limit, two shot down and the third alive with 11 hit points that never got a round off", spanFight(4, "mixed"), { winner: "none", over: "time", ticks: 2700, killed: 2, grounded: 0, hitsOnBomber: 0, hpLeft: 60, seatRounds: 354, seatHits: 49, fighters: "destroyed/0/143/0 destroyed/0/119/0 airborne/11/0/0" });
    pin("the shipped fruit fly as the three fighters, regular gunners, a beam attack (seed 1): the bomber wins at 26.4 s with 25 hits taken (35 of its 60 left) -- the trained fighters hit it where the PD autopilot never does; one is shot down and two collided", spanFight(1, "beam", { pilot: FLY }), { winner: "bomber", over: "one team left flying", ticks: 793, killed: 1, grounded: 2, hitsOnBomber: 25, hpLeft: 35, seatRounds: 225, seatHits: 22, fighters: "collided/19/10/6 destroyed/0/31/13 collided/19/44/6" });
    pin("the shipped GPU Brain as the three fighters, the same attack: the BOMBER is lost at 30.0 s (60 hits: 21 and 39 from the two fighters left, with 12 and 15 hit points), one fighter shot down", spanFight(1, "beam", { pilot: GPU }), { winner: "fighters", over: "one team left flying", ticks: 899, killed: 1, grounded: 0, hitsOnBomber: 60, hpLeft: 0, seatRounds: 311, seatHits: 33, fighters: "airborne/12/33/21 airborne/15/42/39 destroyed/0/0/0" });

    const sweep = (opts) => { const rows = []; for (const k of ["stern", "beam"]) for (let s = 1; s <= 6; s++) rows.push(spanFight(s, k, opts)); const sum = (f) => rows.reduce((a, t) => a + f(t), 0); return { n: rows.length, killed: sum((t) => t.killed), bomberWins: rows.filter((t) => t.winner === "bomber").length, fightersWin: rows.filter((t) => t.winner === "fighters").length, hitsOnBomber: sum((t) => t.hitsOnBomber), friendly: sum((t) => t.friendlyHits), seatRounds: sum((t) => t.bomber.seatRounds) }; };
    const S = { perfect: sweep({ gunners: "perfect" }), regular: sweep({ gunners: "regular" }), green: sweep({ gunners: "green" }), fly: sweep({ pilot: FLY }), gpu: sweep({ pilot: GPU }) };
    const line = (s) => `${s.killed} shot down of ${s.n * 3}, bomber won ${s.bomberWins}, fighters won ${s.fightersWin}, ${s.hitsOnBomber} hits on the bomber, ${s.seatRounds} seat rounds`;
    const same = (s, want) => Object.keys(want).every((k) => s[k] === want[k]);
    ok("!! 12 PD-fighter attacks (stern and beam, seeds 1-6) by PERFECT gunners: all 36 fighters shot down, the bomber wins 12, 4,010 seat rounds, not one hit on the bomber", same(S.perfect, { killed: 36, bomberWins: 12, fightersWin: 0, hitsOnBomber: 0, seatRounds: 4010 }), line(S.perfect));
    ok("!! ...by REGULAR gunners: 34 shot down, the bomber wins 12 and loses none, 6,096 seat rounds, still not one hit on the bomber", same(S.regular, { killed: 34, bomberWins: 12, fightersWin: 0, hitsOnBomber: 0, seatRounds: 6096 }), line(S.regular));
    ok("!! ...by GREEN gunners: 2 shot down, the bomber wins 2 and the FIGHTERS win 6 (the other four end at the 90 s limit), 467 hits on the bomber", same(S.green, { killed: 2, bomberWins: 2, fightersWin: 6, hitsOnBomber: 467, seatRounds: 2690 }), line(S.green));
    ok("!! the skill order holds: more fighters are shot down by perfect gunners than regular ones and by regular ones than green ones, and the bomber is only ever lost to the green", S.perfect.killed >= S.regular.killed && S.regular.killed > S.green.killed && S.perfect.fightersWin === 0 && S.regular.fightersWin === 0 && S.green.fightersWin > 0);
    ok("!! the TRAINED fighters are the threat the PD autopilot is not: against REGULAR gunners the shipped fruit fly puts 334 hits on the bomber and wins 2 of 12 (30 shot down), the shipped GPU Brain 530 hits and wins 7 of 12 (27 shot down), where the PD fighters put 0", same(S.fly, { killed: 30, bomberWins: 10, fightersWin: 2, hitsOnBomber: 334 }) && same(S.gpu, { killed: 27, bomberWins: 5, fightersWin: 7, hitsOnBomber: 530 }) && S.fly.hitsOnBomber > 100 && S.gpu.hitsOnBomber > S.fly.hitsOnBomber && S.regular.hitsOnBomber === 0, `${line(S.fly)} | ${line(S.gpu)}`);
    const rows = (opts) => { const out = []; for (let s = 1; s <= 6; s++) out.push(spanFight(s, "stern", { gunners: "green", ...opts })); return { friendly: out.reduce((a, t) => a + t.friendlyHits, 0), onBomber: out.reduce((a, t) => a + t.hitsOnBomber, 0), killed: out.reduce((a, t) => a + t.killed, 0) }; };
    const hold = rows({}), open = rows({ holdFire: false });
    ok("!! FRIENDLY FIRE IS THE FINDING THE FIRST COUNT HID: six green stern attacks WITHOUT the hold-fire rule have the fighters hit each other 167 times and the bomber not at all -- 12 of the 18 fighters 'shot down' are shot down by their own side; WITH it (the default) there are none and the fighters put 178 hits on the bomber, 2 shot down", open.friendly === 167 && open.onBomber === 0 && open.killed === 12 && hold.friendly === 0 && hold.onBomber === 178 && hold.killed === 2, `without: ${JSON.stringify(open)}; with: ${JSON.stringify(hold)}`);
    const again = spanFight(3, "beam", { gunners: "green" }), ar = spanBuild(3, "beam", { gunners: "green" }).arena; while (!ar.done) A.stepArena(ar);
    ok("!! a fight is deterministic: flown twice it is the same tally, and fight() is build() stepped by hand and summed with tally()", JSON.stringify(again) === JSON.stringify(spanFight(3, "beam", { gunners: "green" })) && JSON.stringify(again) === JSON.stringify(BF.tally(ar)));
    const mid = spanBuild(1, "stern").arena; for (let i = 0; i < 30; i++) A.stepArena(mid); const m = BF.tally(mid);
    ok("a fight can be summed up while it is still going: after 1 s nobody is out, nobody has won, the clock is 30 ticks", m.ticks === 30 && m.over === null && m.winner === "none" && m.flying === 3 && m.bomber.status === "airborne");
});

console.log("\n5. THE FRONT DOOR");
section(() => {
    ok("!! the export list is pinned: BOMBER_ID, DEFAULT_FIGHTER_CLASS, DEFAULT_GUNNERS, DEFAULT_JET, DEFAULT_PARTS_TRIGGER, DEFAULT_RADIUS_SCALE, FIGHTERS, FIGHTER_CLASSES, GUNNERS, GUIDE_JET_BOMBER, GUIDE_JET_BOMBER_FLOOR, JET_SETTINGS, KINDS, SECONDS, build, fight, fighterClass, reportLines, scenario, tally (the fighter classes added 2026-11-30; DEFAULT_PARTS_TRIGGER 2026-12-08; the jet settings 2026-12-22, Keith's default, docs/BOMBER-JET-DEFAULT.md; the floor guide 2026-12-22, docs/BOMBER-FLOOR-CHECK.md; DEFAULT_RADIUS_SCALE 2026-12-22, docs/BOMBER-JET-DEFAULT.md)", Object.keys(BF).sort().join(",") === "BOMBER_ID,DEFAULT_FIGHTER_CLASS,DEFAULT_GUNNERS,DEFAULT_JET,DEFAULT_PARTS_TRIGGER,DEFAULT_RADIUS_SCALE,FIGHTERS,FIGHTER_CLASSES,GUIDE_JET_BOMBER,GUIDE_JET_BOMBER_FLOOR,GUNNERS,JET_SETTINGS,KINDS,SECONDS,build,fight,fighterClass,reportLines,scenario,tally", Object.keys(BF).sort().join(","));
    {
        const r0 = (o) => BF.build(2, "stern", o).arena.crafts[0].bomber.parts[0].radius, base = 0.9849012775842044;
        ok("!! THE JETS' RADIUS DEFAULT (2026-12-22, Keith's \"lets do the 3 decisions\", jet fights only): DEFAULT_RADIUS_SCALE is { 2: 1.15 }; a jet fight at scale 2 with no bomberRadiusScale gets radii x 1.15, an explicit null the radii as they were, a trainer fight the radii as they were, a jet fight at scale 4 its own",
            JSON.stringify(BF.DEFAULT_RADIUS_SCALE) === '{"2":1.15}' && Object.isFrozen(BF.DEFAULT_RADIUS_SCALE) && Math.abs(r0({ fighterClass: "jet" }) - 1.15 * base) < 1e-12 && r0({ fighterClass: "jet", bomberRadiusScale: null }) === base && r0({}) === base && r0({ fighterClass: "trainer" }) === base &&
            BF.build(2, "stern", { fighterClass: "jet", scale: 4 }).arena.crafts[0].bomber.parts[0].radius === BF.build(2, "stern", { fighterClass: "jet", scale: 4, bomberRadiusScale: null }).arena.crafts[0].bomber.parts[0].radius);
    }
    const lines = BF.reportLines();
    ok("the report lines say real numbers and that the settings are chosen, not measured", lines.length === 2 && lines.every((l) => !/NaN|undefined/.test(l)) && /chosen, not measured/.test(lines[0]) && /perfect 4\/4 bomber, 12\/12/.test(lines[1]), lines[1]);
});

console.log("\n6. A NETWORK IN THE SEATS (2026-11-29, backlog bomber-gunner-network)");
section(() => {
    const SG = SGmod, MG = MGmod, rule = spanFight(3, "beam"), flyHand = spanFight(3, "beam", { network: { module: SG, weights: SG.handWeights() } }), mlpHand = spanFight(3, "beam", { network: { module: MG, weights: MG.handWeights() } });
    ok("!! THE HAND WEIGHTS ARE THE RULE: a fight with the fruit fly's or the GPU Brain's hand weights in every seat is the rule's fight, tally for tally, to the bit (and the rule's seats fire)",
        JSON.stringify(flyHand) === JSON.stringify(rule) && JSON.stringify(mlpHand) === JSON.stringify(rule) && rule.bomber.seatRounds > 0, `rule ${rule.bomber.seatRounds} rounds from the seats`);
    const greenRule = spanFight(2, "stern", { gunners: "green" }), greenHand = spanFight(2, "stern", { gunners: "green", network: { module: SG, weights: SG.handWeights() } });
    ok("...under another skill and attack too (green, stern, seed 2): the network is handed the same sight the rule would have had", JSON.stringify(greenHand) === JSON.stringify(greenRule));
    const zero = spanFight(3, "beam", { network: { module: SG, weights: SG.zeroWeights() } }), b = spanBuild(3, "beam", { network: { module: MG, weights: MG.zeroWeights() } });
    ok("!! THE NETWORK IS IN THE SEATS: the zero weights never fire (0 rounds from the seats where the rule fires); build() hands the network back, and null without one",
        zero.bomber.seatRounds === 0 && b.network.module === MG && spanBuild(3, "beam").network === null, `zero ${zero.bomber.seatRounds} rounds`);
    const bad = (n) => { try { spanBuild(1, "stern", { network: n }); return null; } catch (e) { return e.message; } };
    ok("a network that is not a seat-gunner library with its weights is REFUSED by name (no gunnerFactory; the wrong weight count)", /network must be null or \{ module/.test(bad({ module: {}, weights: [] }) || "") && /860|weights/.test(bad({ module: SG, weights: new Float32Array(5) }) || "") && bad(null) === null);
});

console.log("\n7. THE FIGHTER CLASSES (2026-11-30, backlog bomber-faster-fighter-class)");
section(() => {
    const JF = BF.fighterClass("jet");
    ok("!! the classes are trainer (the default) and jet; the jet is jetFight's light jet (4,500 kg), JET_GUN, its layout x 3.1 in distance and x 140/45 in speed; since 2026-12-22 (Keith's default, docs/BOMBER-JET-DEFAULT.md) it flies jetBomberPilot and GUIDE_JET_BOMBER_FLOOR (GUIDE_JET_BOMBER with its floor at 250 m, docs/BOMBER-FLOOR-CHECK.md), jet: \"pitch-level\" is that with the 500 m floor, and jet: \"fighting\" is the jet as it was (jetFightPilot, GUIDE_JET); an unknown class refused by name",
        BF.FIGHTER_CLASSES.join() === "trainer,jet" && BF.DEFAULT_FIGHTER_CLASS === "trainer" && JF.model.mass === 4500 && JF.spec.muzzleSpeed === 800 && JF.spec.life === 1.5 && JF.guide.minAltitude === 250 && JF.pilot === AF.jetBomberPilot && JF.guide === BF.GUIDE_JET_BOMBER_FLOOR && BF.DEFAULT_JET === "pitch-level-floor" && JSON.stringify(BF.GUIDE_JET_BOMBER_FLOOR) === JSON.stringify({ ...BF.GUIDE_JET_BOMBER, minAltitude: 250 }) && BF.fighterClass("jet", "pitch-level").guide === BF.GUIDE_JET_BOMBER && BF.GUIDE_JET_BOMBER.minAltitude === 500 && BF.fighterClass("jet", "fighting").pilot === AF.jetFightPilot && BF.fighterClass("jet", "fighting").guide.levelBand === undefined && JF.distance === 3.1 && Math.abs(JF.speed - 140 / 45) < 1e-15
        && BF.fighterClass("trainer").pilot === AF.pilot && BF.fighterClass("trainer").model === null && /a fighter class is trainer or jet/.test(throws(() => BF.fighterClass("rocket")) || "") && /a fighter class is/.test(throws(() => spanBuild(1, "stern", { fighterClass: "rocket" })) || ""));
    ok("!! the TRAINER's scenario is the fight as it was: no class and 'trainer' give the same scenario to the bit, every kind", BF.KINDS.every((k) => [1, 2, 3].every((sd) => JSON.stringify(BF.scenario(sd, k)) === JSON.stringify(BF.scenario(sd, k, { fighterClass: "trainer" })))));
    const sc4 = (fc) => BF.scenario(5, "mixed", { fighters: 3, bomber: BM.createBomber({ scale: 4 }), fighterClass: fc }), T = sc4("trainer"), J = sc4("jet"), b = T.bomber.pos;
    ok("!! the JET's scenario is the trainer's from the same draws, scaled: each fighter's offset from the bomber (height too) x 3.1, its speed x 140/45, its heading and pitch the same; the bomber the same",
        JSON.stringify(T.bomber) === JSON.stringify(J.bomber) && T.fighters.every((f, i) => { const g = J.fighters[i]; return g.kind === f.kind && g.heading === f.heading && g.pitch === f.pitch && Math.abs(g.speed - f.speed * 140 / 45) < 1e-9 && [0, 1, 2].every((a) => Math.abs((g.pos[a] - b[a]) - 3.1 * (f.pos[a] - b[a])) < 1e-6); }),
        JSON.stringify(J.fighters.map((f) => [f.kind, f.speed.toFixed(1)])));
    const bj = spanBuild(2, "stern", { fighterClass: "jet", scale: 4 }), bt = spanBuild(2, "stern", { scale: 4 }), fj = bj.arena.crafts.slice(1), ft = bt.arena.crafts.slice(1);
    ok("!! a jet build's fighters fly the jet's model, gun, guide and pilot; a trainer build's the arena's defaults (the trainer); the bomber is the same craft in both",
        fj.every((c) => c.model === JF.model && c.spec === JF.spec && c.guide === JF.guide && c.pilot === AF.jetBomberPilot) && ft.every((c) => c.spec.muzzleSpeed === 300 && c.pilot === AF.pilot && c.model !== JF.model) && bj.fighterClass === "jet" && bt.fighterClass === "trainer"
        && bj.arena.crafts[0].bomber.scale === 4 && bj.arena.crafts[0].spec.life === bt.arena.crafts[0].spec.life);
    let seen = null; for (let i = 0; i < 90 * 60 && !bj.arena.done && !seen; i++) { A.stepArena(bj.arena); const fr = bj.arena.rounds.filter((r) => r.owner !== BF.BOMBER_ID); if (fr.length) seen = fr; }
    ok("!! EACH ROUND LIVES AS ITS GUN SAYS (the arena, 2026-11-30): a jet's rounds carry the jet gun's 1.5 s in a fight whose first craft (the bomber) has a 2 s gun", seen !== null && seen.every((r) => r.life === 1.5), seen ? `${seen.length} rounds, life ${seen[0].life}` : "no fighter round in the fight");
    const tr = spanBuild(2, "stern"); let tseen = null; for (let i = 0; i < 90 * 60 && !tr.arena.done && !tseen; i++) { A.stepArena(tr.arena); const fr = tr.arena.rounds.filter((r) => r.owner !== BF.BOMBER_ID); if (fr.length) tseen = fr; }
    ok("...and a trainer's rounds the trainer gun's 2 s, the life they always had", tseen !== null && tseen.every((r) => r.life === 2));
    const once = spanFight(3, "beam", { fighterClass: "jet", scale: 4 }), twice = spanFight(3, "beam", { fighterClass: "jet", scale: 4 });
    ok("a jet fight is flown to its end and the same seed flies it again to the bit", once.over && JSON.stringify(once) === JSON.stringify(twice), `${once.over}, t ${once.t.toFixed(2)}`);
});
console.log("\n8. THE PARTS TRIGGER IS THE DEFAULT (2026-12-08, Keith; docs/BOMBER-PARTS-TRIGGER.md)");
section(() => {
    const d = BF.build(2, "stern"), sp = BF.build(2, "stern", { partsTrigger: false }), j = BF.build(2, "stern", { fighterClass: "jet", scale: 4 });
    ok("!! build() puts the parts trigger on EVERY fighter (trainer and jet) and not on the bomber; partsTrigger false puts it on none; build says which", BF.DEFAULT_PARTS_TRIGGER === true && d.partsTrigger === true && sp.partsTrigger === false
        && d.arena.crafts.slice(1).every((c) => c.partsTrigger === true) && !d.arena.crafts[0].partsTrigger && sp.arena.crafts.every((c) => !c.partsTrigger) && j.arena.crafts.slice(1).every((c) => c.partsTrigger === true));
    const bad = [1, "yes", null, 0].map((v) => throws(() => BF.build(1, "stern", { partsTrigger: v })));
    ok("a partsTrigger that is not true or false is refused by name", bad.every((m) => /partsTrigger must be true or false/.test(m || "")), JSON.stringify(bad.map((m) => !!m)));
    const sameOn = JSON.stringify(BF.fight(2, "stern")) === JSON.stringify(BF.fight(2, "stern", { partsTrigger: true })), sameOff = JSON.stringify(spanFight(2, "stern")) === JSON.stringify(BF.fight(2, "stern", { partsTrigger: false }));
    ok("!! the default fight IS the parts trigger's and partsTrigger false IS the span trigger's, to the bit", sameOn && sameOff);
    // the new default's pins, taken 2026-12-08 when the default changed (the same fights as the span pins above, flown under the parts trigger)
    const pinD = (name, t, w) => ok("!! " + name, t.winner === w.winner && t.over === w.over && Math.abs(t.t - w.t) < 1e-9 && t.hitsOnBomber === w.hitsOnBomber && t.killed === w.killed && t.grounded === w.grounded && t.flying === w.flying && t.bomber.hpLeft === w.hp && t.bomber.seatRounds === w.seat,
        JSON.stringify({ winner: t.winner, t: t.t, hits: t.hitsOnBomber, killed: t.killed, grounded: t.grounded, flying: t.flying, hp: t.bomber.hpLeft, seat: t.bomber.seatRounds }));
    pinD("DEFAULT: regular gunners, a stern attack (seed 2): the bomber wins at 60.4 s, untouched, all three fighters shot down", BF.fight(2, "stern"), { winner: "bomber", over: "one team left flying", t: 60.4, hitsOnBomber: 0, killed: 3, grounded: 0, flying: 0, hp: 60, seat: 560 });
    pinD("DEFAULT: green gunners, a beam attack (seed 3): the BOMBER is lost at 52.8 s to 60 hits, two fighters to the ground, one flying", BF.fight(3, "beam", { gunners: "green" }), { winner: "fighters", over: "one team left flying", t: 52.8, hitsOnBomber: 60, killed: 0, grounded: 2, flying: 1, hp: 0, seat: 140 });
    pinD("DEFAULT: MIDDLE gunners, a stern attack (seed 15; 2026-12-22, docs/BOMBER-TRAINER-CHANCE.md): the BOMBER is lost at 72.2 s to 60 hits, one trainer shot down and two flying", BF.fight(15, "stern", { gunners: "middle" }), { winner: "fighters", over: "one team left flying", t: 72.2, hitsOnBomber: 60, killed: 1, grounded: 0, flying: 2, hp: 0, seat: 347 });
    pinD("DEFAULT: regular gunners, a head-on attack (seed 1): a draw at 90 s, two shot down, the bomber untouched", BF.fight(1, "head-on"), { winner: "none", over: "time", t: 90, hitsOnBomber: 0, killed: 2, grounded: 0, flying: 1, hp: 60, seat: 168 });   // 168 under this gate's first-order orientation step (line 39); the module alone flies 169
    const sweepD = (g) => { const rows = []; for (const k of ["stern", "beam"]) for (let s = 1; s <= 6; s++) rows.push(BF.fight(s, k, { gunners: g })); const sum = (f) => rows.reduce((a, r) => a + f(r), 0);
        return { down: sum((r) => r.killed), bomberWins: sum((r) => (r.winner === "bomber" ? 1 : 0)), fighterWins: sum((r) => (r.winner === "fighters" ? 1 : 0)), hits: sum((r) => r.hitsOnBomber) }; };
    const reg = sweepD("regular"), grn = sweepD("green");
    ok("!! DEFAULT, 12 fights (stern and beam, seeds 1-6): REGULAR gunners shoot down 34 and win all 12, but the bomber now takes 17 hits (the span trigger: 0); GREEN gunners lose all 12 to 720 hits (the span trigger: 6 lost, 467 hits)",
        reg.down === 34 && reg.bomberWins === 12 && reg.fighterWins === 0 && reg.hits === 17 && grn.down === 0 && grn.bomberWins === 0 && grn.fighterWins === 12 && grn.hits === 720, JSON.stringify({ reg, grn }));
});
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
