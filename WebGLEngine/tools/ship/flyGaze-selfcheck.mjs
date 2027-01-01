// WebGLEngine/tools/ship/flyGaze-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Gate for brain/flyGaze.mjs, brain/flyGazeRuns.mjs and the record brain/fly_gaze.json. Registered: brain/FLY_RAIN_WORLD_WIP.md section 30.
//
// A HEAD THAT HOLDS STILL, HELD: the turn between two poses and the head's answer to it against turns put on by hand; the neck's share, lag and limits; the seat with either head; the runs against the note; each forecast flipped; the record.
//   1 TURNS   2 THE NECK   3 THE SEAT   4 THE RUNS   5 THE RECORD
// SABOTAGE LOG at the foot.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Z from "../../brain/flyGaze.mjs";
import * as R from "../../brain/flyGazeRuns.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as S from "../../world/swayTree.mjs";
import * as Q from "../../brain/flyRoamRuns.mjs";
import { flightRows } from "../../brain/flyRain.mjs";
import { sitBy } from "../../brain/flyBlind.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8"), D = Math.PI / 180;
let failed = 0; const ok = (what, f) => { let r = false, e = ""; try { r = f(); } catch (x) { e = " -- threw: " + String(x.message).slice(0, 200); } if (r === true) console.log("  pass  " + what); else { failed++; console.log("  FAIL  " + what + (e || (r === false ? "" : " -- " + r))); } };
const near = (a, b, e = 1e-9) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e), flat = (P) => [...P.f, ...P.l, ...P.u], rest = V.makePose({ forward: [0.6, 0.2, -0.7], up: [0.1, 1, 0.1] });
/** A pose turned by so many degrees about its own up, left and front, one after the other. */
const by = (P, yaw, pitch, roll, eye = P.eye) => { let f = P.f, u = P.u; for (const [axis, a] of [[P.u, yaw], [P.l, pitch], [P.f, roll]]) { const w = axis.map((x) => x * a * D); f = Z.turned(f, w); u = Z.turned(u, w); } return V.makePose({ eye, forward: f, up: u }); }, left = (A, B) => Math.hypot(...Z.turnBetween(A, B)) / D, all = { ...Z.GAZE, share: 1, yaw: 999, pitch: 999, roll: 999 };

console.log(" 1 turns");
ok("a quarter turn to the left about the world's up takes x to -z, as worked out by hand, and a pose so turned gives that turn back", () => { const w = [0, Math.PI / 2, 0], A = V.makePose(), B = V.makePose({ forward: [0, 0, -1] }); return near(Z.turned([1, 0, 0], w), [0, 0, -1], 1e-12) && near(Z.turned([0, 2, 0], w), [0, 2, 0], 1e-12) && near(Z.turnBetween(A, B), w, 1e-12) && near(Z.turned([1, 2, 3], [0, 0, 0]), [1, 2, 3]); });
ok("any two poses: the turn between them takes the one's three axes to the other's; none between a pose and itself", () => { for (const a of [[20, -10, 35], [-170, 5, 80], [0.001, 0, 0]]) { const B = by(rest, ...a), w = Z.turnBetween(rest, B); if (!near([...Z.turned(rest.f, w), ...Z.turned(rest.l, w), ...Z.turned(rest.u, w)], flat(B), 1e-9)) return a.join(); } return near(Z.turnBetween(rest, rest), [0, 0, 0]); });

console.log(" 2 the neck");
ok("a neck that gives all of the turn back at once holds the eye exactly as it sat, and the eye is where the body has it", () => { const B = by(rest, 9, -12, 4, [5, 6, 7]), P = Z.gazePose(rest, B, B, all); return near(flat(P), flat(rest), 1e-9) && P.eye.join() === "5,6,7"; });
ok("this one gives back nine tenths: of 10 degrees about any axis 1 is left; standing as it sat it does nothing", () => [[10, 0, 0], [0, 10, 0], [0, 0, -10]].every((a) => { const B = by(rest, ...a); return Math.abs(left(rest, Z.gazePose(rest, B, B)) - 1) < 1e-6; }) && near(flat(Z.gazePose(rest, rest, rest)), flat(rest), 1e-12));
ok("it answers to how the body was: a body that has turned on since carries the head on with it, by as much", () => { const was = by(rest, 10, 0, 0), now = by(rest, 14, 0, 0); return Math.abs(left(rest, Z.gazePose(rest, now, was)) - 5) < 1e-6 && Z.GAZE.lag === 0.01; });
ok("it goes no further than a neck goes: 20 degrees to the side and up and down, 90 in roll, each by itself", () => { const turn = (...a) => { const B = by(rest, ...a); return left(rest, Z.gazePose(rest, B, B)); }; return Math.abs(turn(50, 0, 0) - 30) < 1e-6 && Math.abs(turn(0, -50, 0) - 30) < 1e-6 && Math.abs(turn(0, 0, 50) - 5) < 1e-6 && Math.abs(turn(0, 0, 120) - 30) < 1e-6 && Math.abs(turn(-20, 0, 0) - 2) < 1e-6 || [turn(50, 0, 0), turn(0, -50, 0), turn(0, 0, 50), turn(0, 0, 120)].join(); });

console.log(" 3 the seat");
const home = V.makePose(), G = Q.gardenOf(home, 7, { cover: 0.7, wind: 10 }), [still, steady] = R.HEADS.map((h) => R.seatOf(G, h));
ok("with the neck as it is the eye is where and how sections 26 to 29 had it, frame by frame", () => { const { A } = sitBy(home, { seed: 7, seat: "end", wind: 10, frames: 30 }); for (const k of [0, 7, 29]) if (!near(flat(still.poseAt(20 + 0.01 * k)), flat(A.at(k).P)) || !near(still.poseAt(20 + 0.01 * k).eye, A.at(k).P.eye)) return "frame " + k; return true; });
ok("with the head it is in the same places and stands stiller: a quarter of the turning or less is left over three seconds, and it is what the body's turn a hundredth of a second before says", () => { let a = 0, b = 0; for (let k = 0; k < 300; k++) { const t = 20 + 0.01 * k, p = still.poseAt(t), q = steady.poseAt(t); if (!near(p.eye, q.eye)) return "moved"; a += left(still.rest, p) ** 2; b += left(still.rest, q) ** 2; if (k === 50 && !near(flat(q), flat(Z.gazePose(still.rest, p, still.poseAt(t - 0.01))))) return "another lag"; } return Math.sqrt(a / 300) > 2 && Math.sqrt(b / a) < 0.25 && Math.sqrt(b / a) > 0.1 || `${Math.sqrt(a / 300)} ${Math.sqrt(b / a)}`; });
ok("a head of another name is refused", () => { try { R.seatOf(G, "no neck"); return false; } catch (e) { return /still neck or steady head/.test(e.message); } });

console.log(" 4 the runs");
const jobs = R.gazeJobs();
ok("24 gardens of their own from 1617 on, as section 30.2 has them: 72 attacks from below, 6 level, 6 sits", () => { const of = (s) => jobs.filter((j) => j.set === s); return jobs.map((j) => j.seed).join() === Array.from({ length: 24 }, (_, i) => 1617 + i).join() && of("BELOW").length === 12 && of("BELOW").every((j) => JSON.stringify(j.ways) === "[[30,-60],[-30,-60],[90,-45],[-90,-45],[120,-30],[-120,-30]]") && of("LEVEL").map((j) => j.ways[0].join("/")).join() === "60/0,-60/0,30/0,-30/0,90/0,-90/0" && of("SIT").length === 6 && of("SIT").every((j) => j.frames === 1000) && jobs.every((j) => j.wind === 10); });
ok("a garden's flights: what is drawn once before the attacker is there is what each film would have had, each way gets its own attacker, both heads are flown, and the reading counts from frame 40", () => {
    const asked = [], n = 1772, kit = { home, screens: {} }, see = (A, only) => { const ks = only || [...A.rows.keys()]; asked.push([ks[0], ks.length, A.rows[200] ? A.rows[200].az + "/" + A.rows[200].el : "nobody", A.at(ks[0]).P.f[1]]); return ks.map(() => new Float64Array(n)); }, r = R.runGaze(kit, { set: "BELOW", seed: 7, wind: 10, ways: [[30, -60], [-90, -45]] }, R.GAZE_RUNS, { see }); const s = asked.map((a) => a.slice(0, 3).join(":")), one = ["0:50:nobody", "50:157:30/-60", "50:157:-90/-45"], rows = flightRows("loom");
    const sit = []; R.runGaze(kit, { set: "SIT", seed: 7, wind: 10, frames: 60 }, R.GAZE_RUNS, { see: (A, only) => { sit.push([only, A.rows.length, A.rows.every((x) => x === null)].join()); return A.rows.map(() => new Float64Array(n)); } });
    return s.join() === [...one, ...one].join() && asked[0][3] !== asked[3][3] && r.n === 207 && r.from === 40 && r.seen["still neck"].length === 2 && Object.keys(r.seen).join() === "still neck,steady head" && rows.length === 207 && Math.max(...rows.slice(0, 50).map((x) => x.theta)) < 5 && sit.join("|") === ",60,true|,60,true" || JSON.stringify([s, sit, Math.max(...rows.slice(0, 50).map((x) => x.theta))]);
});
const good = { RIGHT: [[195, 31]], LEFT: [] }, none = { RIGHT: [], LEFT: [] }, late = { RIGHT: [[205, 75]], LEFT: [] }, wide = { RIGHT: [[197, 35.1]], LEFT: [] }, made = (change = () => {}) => { const r = jobs.map((j) => ({ ...j, n: 207, from: 40, seen: Object.fromEntries(R.HEADS.map((h) => [h, j.ways ? j.ways.map(() => good) : [none]])) })); change(r); return r; }, A = "still neck", B = "steady head", held = (c) => { const s = R.scoreGaze(made(c)); return ["G1", "G2", "G3", "G4"].map((k) => +s[k].held).join("") + +R.headTaken(made(c)); }, miss = (r, h, k, as = none) => { for (let i = 0; i < k; i++) r[Math.floor(i / 6)].seen[h] = r[Math.floor(i / 6)].seen[h].map((x, w) => (w === i % 6 ? as : x)); };
ok("each forecast flips by itself, and the page takes the head only when the first three hold: four more from below are enough and three are not; too late is not in time; two fewer level; two startles more with nobody there; fled from five degrees wider", () => { const four = (r) => miss(r, A, 4), got = [held(), held(four), held((r) => miss(r, A, 3)), held((r) => miss(r, A, 4, late)), held((r) => { four(r); r[12].seen[B] = [none]; }), held((r) => { four(r); r[12].seen[B] = r[13].seen[B] = [none]; }), held((r) => { four(r); r[18].seen[B] = [good]; }), held((r) => { four(r); r[18].seen[B] = r[19].seen[B] = [good]; }), held((r) => { four(r); for (const x of r.slice(0, 18)) x.seen[B] = x.seen[B].map(() => wide); })]; return got.join() === "01110,11111,01110,11111,11111,10110,11111,11010,11101" || got.join(); });
ok("with a garden missing nothing that needs it is scored", () => { const s = R.scoreGaze(made().slice(1)), t = R.scoreGaze(made().slice(0, 23)); return s.G1.held === null && s.G2.held === true && s.G4.held === null && t.G3.held === null && t.G1.held === false; });

console.log(" 5 the record");
const file = path.join(ENG, "brain", "fly_gaze.json");
ok("it has every registered garden in the note's order, 207 or 1,000 frames each, and the note says what it says", () => { if (!fs.existsSync(file)) return "no record yet"; const { runs } = JSON.parse(fs.readFileSync(file, "utf8")), s = R.scoreGaze(runs), note = read("brain", "FLY_RAIN_WORLD_WIP.md"), at = note.indexOf("### 30.5 RESULT"), text = note.slice(at); return runs.length === 24 && runs.every((r, i) => r.seed === jobs[i].seed && r.set === jobs[i].set && r.n === (r.set === "SIT" ? 1000 : 207) && R.HEADS.every((h) => r.seen[h].length === (r.ways || [0]).length)) && Object.values(s).every((x) => x.held !== null) && at > 0 && Object.entries(s).every(([id, x]) => { const [a, b] = x.said.match(/still neck (\S+), steady head (\S+)/).slice(1); return new RegExp(`\\| ${id} [^\\n]*\\| ${a} \\| ${b} \\| \\*{0,2}${x.held ? "held" : "MISSED"}`).test(text); }) || JSON.stringify(s); });
console.log(failed ? `flyGaze-selfcheck: ${failed} FAILED` : "flyGaze-selfcheck: all checks pass"); process.exit(failed ? 1 : 0);
