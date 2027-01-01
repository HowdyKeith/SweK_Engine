#!/usr/bin/env node
// WebGLEngine/tools/ship/flyReal-selfcheck.mjs -- the real fly, all that needs no browser: rows FA1 to FA4, FB1 to FB7 and FC6 of docs/fly-real.md (the register, commit e70cfaeba)
//
//   1  the packed model: the pins, the size, the licence (FA1, FA4). With a clone of the upstream repository beside this one the bake tool is run again and every corner is compared with its source (FA1, FA2)
//   2  the skeleton and the skin against MuJoCo's own numbers, kept in tools/ship/flyRealMujoco.json (FA3; the skin's rows need no clone)
//   3  the nine states: finite, the same twice in another order, inside the published ranges, feet on their places, nothing under the ground, no leg through the body (FB1, FB2, FB3, FB5, FB6)
//   4  the walk against the ground (FB4)
//   5  the 72 changes of state through the page's own mover (FB7, FB2)
//   6  the recorded episodes through the drive both flies share (FB1, FB2)
//   7  what is handed to the graphics card, the grown bristles and the noise
//   8  when the page draws, how finely and from where; its words; its shape
//   9  the entry in the switch and today's fly as it was (FC6)
// The sums that judge the modules (turning a point, the depth inside a shape, the foot places) are written here again and not borrowed from them.
//
// SABOTAGES, BY HAND, 2026-12-24. A harness in the scratchpad planted one fault at a time in a throw-away copy of the tree, ran this gate there whole and listed its reds by name; the tree itself was never written. An unharmed copy is green.
//   FIRST PASS, 41 faults, on the gate as committed at 440f8d835: 37 red by the row they were meant for, 2 red by another row (N32, N39), 2 red by none (N7, N40). There is no N22.
//   the model       N3 one byte of fly.bin is another: 3 red, FA1. N27 the bake cuts places instead of rounding them: FA1. N28 one of MuJoCo's places a ten-thousandth of a millimetre off: 2, FA3. N12 a damaged file is read all the same: the
//                   reader's row. N13 one claw is left out: every triangle once. N36 no roughness on the body: the surfaces' row. N14 the bristles' seed is not listened to: the bristles' row
//   the skeleton    N1 every joint turns the other way: 8, FA3, FB3 to FB7. N2 every part hangs a hundredth of a micrometre forward: 2, FA3
//   the poses       N4 a foot asked 0.03 mm beside its place: FB3. N5 the ground 3 percent faster than the feet: FB4. N6 feet 0.04 mm under the ground: 3, FB5. N9 a pose remembers the asking: 5, FB1. N11 the head past its range: 3, FB2.
//                   N37 the swinging legs slide: the swing's row. N31 a resting fly is called still for a fifth of a second too long: still means still. N41 an unknown state is a rest: refused by name
//   the changes     N8 a change takes 0.02 s: 4, FB7. N30 a change's first picture stands still: gone on since the last picture. N34 a claw in the air is not kept above the ground: the claws' row. N35 the ground at full speed at once: the
//                   beginning of a walk. N38 an error's takeoff takes its time: within 0.18 s
//   the pacing      N10 it looks at the clock itself: FB1. N15 a still fly is drawn for ever, N16 every picture a quick screen can show, N17 late pictures not noticed, N18 the average whole from its first sample, N33 every picture a new stretch,
//                   N42 three pixels for one, N19 the camera stays down when the fly goes up: 1 each, by the rows of section 8
//   the words       N20 the movements were measured, N21 a font from somewhere else, N23 server.html's door leads to the painted fly: 1 each. N29 a bound of the register moved: the register's row
//   the switch      N24 another name: 2, FC6. N25 the painted fly's larger page stands in: the entry's row. N26 one blank more in today's painter: FC6
//   red by another row: N32 the licence without its last lines and N39 fly.json without the words on what was changed were seen by the pins only, not by the rows about the licence and those words. Both rows now ask for them.
//   red by none:        N7 the head bows a third of a radian while the front legs clean it. FB6 measures bones inside the head, and the bow takes the head AWAY from the legs, so nothing went in; but nothing said that the legs still touch it.
//                       The row "brushes it" is new. N40 the poses import node:fs as the second statement of a line: the scan read whole lines. It now reads every import wherever it stands, and has a row of its own.
//   SECOND PASS, on the mended gate: N7, N32, N39 and N40 red by the row they were meant for, and four new ones: N43 the front legs go half-way to the head, N44 they reach 0.12 rad further, into its skin: "brushes it", 1 each. N45 the skeleton
//                       imports another vendored body, N46 the scan for imports sees none (2): the imports' row. (N45's first try named a file that does not exist and crashed the gate; it was planted again.)
//
// Run: node tools/ship/flyReal-selfcheck.mjs      (about 22 s with the clone, 15 s without)
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { gateReport } from "./gateReport.mjs";
import * as BAKE from "./flyRealBake.mjs";
import * as R from "../../render/flyRealRig.mjs";
import * as X from "../../render/flyRealPose.mjs";
import * as M from "../../render/flyRealMesh.mjs";
import * as FA from "../../render/flyActivity.mjs";
import { STATES as TODAY, stepPhase } from "../../render/flyBody.mjs";
import { createDrive, REPLAY_TICK_MS } from "../../ui/flyAvatarDrive.mjs";
import * as PACE from "../../ui/flyRealPace.mjs";
import * as WORDS from "../../ui/flyRealText.mjs";
import { MODES } from "../../ui/avatarSwitch.js";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyReal-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = performance.now(), sec = (s) => console.log(`\n${s}   [${((performance.now() - t0) / 1000).toFixed(1)} s]`);
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const read = (f) => fs.readFileSync(path.join(ENG, f)), text = (f) => read(f).toString("utf8"), sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const f1 = (x) => x.toFixed(1), f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4), ex = (x) => x.toExponential(2), wrong = (list) => (list.length ? list.slice(0, 4).join("; ") + (list.length > 4 ? ` and ${list.length - 4} more` : "") : "");
const thrown = (f) => { try { f(); return ""; } catch (e) { return String((e && e.message) || e); } };

// ---- the pins ----
const PIN = { "vendor/flybody/fly.json": "bbd129b4f825ed8d7b84ee9a2cbf947927d3a362032a793354634d0691bec9ac", "vendor/flybody/fly.bin": "52f5f28fdeffed9f4f287e6e8696637316d542a9c1504c5ffd82a6af56d559bd", "vendor/flybody/LICENSE": "c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4" };
// 2026-12-27: fly-avatar.html's own line moved once, on Keith's word ("do The painted fly at rest item"): it paints in a worker now, the same pictures (docs/fly-avatar-worker.md); the six modules did not move
const TODAYS_FLY = {
    "fly-avatar.html": "b25728e54672e77bd5ed1b84fd97c868f19c85d0375282be8a4c6fdcc79718c4", "render/flyBody.mjs": "47431d276bc33754b67bd9647d7f033c3942d596b37de8a24dd9e66289ff0880", "render/flyPaint.mjs": "8bcca92c6d8be58ff3b7b401e414a88ed8602920c5f7822cc12d0fec912fa3b2",
    "render/flyActivity.mjs": "a2124c763e80ea266fb04e00bba0c5c0a58a64879889557ff6bcc3df7bca7d2f", "render/flyGlow.mjs": "e3b6da0a6a526c4331f85a3dc9effb9cf5771bb381451800c3a750ce326ccb82", "ui/flyAvatarDrive.mjs": "accdebf5fa3066cee44dc4872669a6aca835691aaf0dcd8ae3f41057aa29e373", "ui/flyAvatarText.mjs": "430d6b554967b440615f3a7c2e7fd1fd86921fea7e4be5084341d72395dcdf01",
};
const REGISTER = "f20f80d86bf33456ecf307d001e7b31bbc13ef18266fc5b7b4744bca2b4b4a0b";
const MINE = ["render/flyRealRig.mjs", "render/flyRealPose.mjs", "render/flyRealMesh.mjs", "ui/flyRealPace.mjs", "ui/flyRealText.mjs"], WITH_DOM = ["render/flyRealLook.mjs", "render/flyRealWorker.mjs", "render/flyRealRoom.mjs", "ui/flyRealStage.mjs"];

// ---- this gate's own sums ----
const rowsOf = (P, i) => { const [w, x, y, z] = [0, 1, 2, 3].map((k) => P.q[i * 4 + k]), n = w * w + x * x + y * y + z * z, s = 2 / n; return [1 - s * (y * y + z * z), s * (x * y - z * w), s * (x * z + y * w), P.p[i * 3], s * (x * y + z * w), 1 - s * (x * x + z * z), s * (y * z - x * w), P.p[i * 3 + 1], s * (x * z - y * w), s * (y * z + x * w), 1 - s * (x * x + y * y), P.p[i * 3 + 2]]; };
const put = (r, v) => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + r[3], r[4] * v[0] + r[5] * v[1] + r[6] * v[2] + r[7], r[8] * v[0] + r[9] * v[1] + r[10] * v[2] + r[11]];
const into = (r, p) => { const d = [p[0] - r[3], p[1] - r[7], p[2] - r[11]]; return [r[0] * d[0] + r[4] * d[1] + r[8] * d[2], r[1] * d[0] + r[5] * d[1] + r[9] * d[2], r[2] * d[0] + r[6] * d[1] + r[10] * d[2]]; };
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** A short name for a list of numbers: two that differ in one bit have different names. */
const scratch = new Float64Array(1), bits = new Uint32Array(scratch.buffer);
function namer() { let a = 0x811c9dc5, b = 0x1b873593, bad = 0; return { add(list) { for (let i = 0; i < list.length; i++) { const x = list[i]; if (!(Math.abs(x) < 1e6)) bad++; scratch[0] = x; a = Math.imul(a ^ bits[0], 0x01000193); a = Math.imul(a ^ bits[1], 0x01000193); b = (Math.imul(b ^ bits[1] ^ (a >>> 13), 0x5bd1e995) + bits[0]) | 0; } }, get name() { return (a >>> 0) * 2097152 + (b >>> 11); }, get bad() { return bad; } }; }
const poseName = (p) => { const n = namer(); n.add(p.q); n.add(p.root.p); n.add(p.root.q); n.add([p.slide]); for (const b of p.beats) n.add(b); for (const f of p.feet) n.add(f || [-7]); return n; };

const json = JSON.parse(text("vendor/flybody/fly.json")), binBuf = read("vendor/flybody/fly.bin"), bin = binBuf.buffer.slice(binBuf.byteOffset, binBuf.byteOffset + binBuf.length), ref = JSON.parse(text("tools/ship/flyRealMujoco.json"));
const clone = BAKE.findClone(path.resolve(ENG, "..", "..", "turagalab", "flybody")) || BAKE.findClone(path.resolve(ENG, "..", "..", "flybody"));
const baking = clone ? new Promise((done) => { const c = spawn(process.execPath, [path.join(ENG, "tools/ship/flyRealBake.mjs"), "--from", clone, "--check"], { stdio: ["ignore", "pipe", "pipe"] }); let out = ""; c.stdout.on("data", (d) => { out += d; }); c.stderr.on("data", (d) => { out += d; }); c.on("close", (code) => done({ code, out })); }) : null;   // the bake runs beside the rest: it takes most of this gate's time
const rig = R.makeRig(json), poser = X.makePoser(rig), legs = R.LEGS.map((l) => R.legOf(rig, l)), P = { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) }, lo = rig.joints.map((j) => j.lo), hi = rig.joints.map((j) => j.hi);
const WINGS = [["wing_yaw_left", "wing_roll_left", "wing_pitch_left"], ["wing_yaw_right", "wing_roll_right", "wing_pitch_right"]].map((s) => s.map((n) => rig.jointIndex[n])), isWing = new Set(WINGS.flat());
/** How far outside the published ranges the worst angle of a pose is (0: none). */
const outside = (p) => { let w = 0; for (let i = 0; i < lo.length; i++) w = Math.max(w, lo[i] - p.q[i], p.q[i] - hi[i]); for (const b of p.beats) for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) { const j = WINGS[s][k], x = b[s * 3 + k]; w = Math.max(w, lo[j] - x, x - hi[j]); } return w; };
const footAt = (i) => put(rowsOf(P, legs[i].foot.body), legs[i].foot.point), table = [];

// ========================================================================================================================================================================
sec("0. THE REGISTER AS COMMITTED, AND THE SHAPE OF THESE FILES");
{
    const doc = text("docs/fly-real.md"), k = doc.indexOf("\n## 6."), reg = k < 0 ? doc : doc.slice(0, k + 1), rows = [...reg.matchAll(/^\| (F[A-F]\d) \|.*\| (\d+) \|$/gm)];
    ok("the register (docs/fly-real.md, everything before a score section) is as it was committed before the code (sha-256), with its 28 rows", sha(Buffer.from(reg.replace(/\n+$/, "\n"))) === REGISTER && rows.length === 28, `${rows.length} rows, ${(rows.reduce((s, m) => s + Number(m[2]), 0) / 100).toFixed(2)} expected`);
    const files = [...MINE, ...WITH_DOM, "fly-real.html", "tools/ship/flyRealBake.mjs", "tools/ship/flyRealMujoco.json", "tools/ship/flyReal-selfcheck.mjs", "tools/ship/flyRealRun-selfcheck.mjs", "tools/ship/flyRealCost-selfcheck.mjs"], odd = files.filter((f) => !fs.existsSync(path.join(ENG, f)) || !/^[\x00-\x7f]*$/.test(text(f)));
    ok(`the ${files.length} files of the round are there and plain ASCII`, odd.length === 0, wrong(odd));
    const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1"), NAMES = /\b(Date|performance|Math\s*\.\s*random|crypto|document|window|globalThis|navigator|fetch|XMLHttpRequest|setTimeout|setInterval|requestAnimationFrame|localStorage|process|require|Worker|postMessage)\b|\bimport\s*\(/;
    const named = MINE.map((f) => [f, (bare(text(f)).match(NAMES) || [""])[0]]).filter((x) => x[1]);
    ok("!! FB1 (a hard row), first half: the modules that move the fly, paint it, pace it and speak for it name no clock, no random source and no page", named.length === 0 && MINE.every((f) => bare(text(f)).length > 500), wrong(named.map((x) => x.join(" names "))));
    ok("the scan sees such a name when it is there, and does not see one in a comment", NAMES.test(bare("const t = performance.now();")) && NAMES.test(bare("x = Math.random()")) && !NAMES.test(bare("// a clock: performance.now()\nconst a = 1; /* document */")));
    const asks = (s) => [...bare(s).matchAll(/\bimport\s*(?:[\w$*{}\s,]+?\bfrom\s*)?["']([^"']+)["']|\bexport\s*[\w$*{}\s,]+?\bfrom\s*["']([^"']+)["']|\bimport\s*\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1] || m[2] || m[3]);
    const from = [...MINE, ...WITH_DOM].flatMap((f) => asks(text(f)).map((m) => [f, m])), other = from.filter(([, m]) => !/^\.\.?\//.test(m) || (/vendor\//.test(m) && !/vendor\/three\//.test(m)));
    ok("they import only each other, today's fly and the vendored three.js", other.length === 0 && from.length >= 10, wrong(other.map((x) => x.join(" imports "))) || `${from.length} imports`);
    ok("and that scan sees an import wherever it stands in a line, and none in a comment", asks('import { a, b as c } from "@x"; import "node:fs"; export * from "@y"; const z = await import("@z"); // import "no"').join() === "@x,node:fs,@y,@z" && asks('export const NAME = "a"; /* import "no" */').length === 0);
}

// ========================================================================================================================================================================
sec("1. THE PACKED MODEL (FA1, FA4)");
const fly = M.decodeFly(json, bin);
{
    const moved = Object.entries(PIN).filter(([f, h]) => sha(read(f)) !== h).map(([f]) => f), note = text("vendor/flybody/PROVENANCE.txt");
    ok("!! FA1 (a hard row), the pins: fly.json, fly.bin and upstream's LICENSE are the bytes this round committed (sha-256)", moved.length === 0, wrong(moved));
    ok("the licence is the Apache License 2.0 whole, and PROVENANCE.txt says whose the model is, which commit, what was changed and what was left out", /Apache License\s+Version 2\.0/.test(text("vendor/flybody/LICENSE")) && /END OF TERMS AND CONDITIONS/.test(text("vendor/flybody/LICENSE")) && /limitations under the License\.\s*$/.test(text("vendor/flybody/LICENSE")) && note.includes(BAKE.UPSTREAM.commit) && /flybody/i.test(note) && /DeepMind/.test(note) && /Janelia/.test(note) && /chang/i.test(note) && /not taken/i.test(note));
    ok("fly.json says where it came from and what was changed, and its own numbers for fly.bin are right", json.upstream.commit === BAKE.UPSTREAM.commit && /Apache-2\.0/.test(json.licence) && ["rounded to 16 bits", "equal corners welded", "`sky` and `feet` added", "Every triangle is kept"].every((w) => json.changed.includes(w)) && json.bin.sha256 === sha(binBuf) && json.bin.bytes === binBuf.length);
    const bytes = read("vendor/flybody/fly.json").length + binBuf.length; ok("FA4: what the page downloads for the model is at most 3.0 MB", bytes <= 3.0e6, `${(bytes / 1e6).toFixed(2)} MB`);
    ok("the whole fly is there: 67 bodies, 102 joints that turn, 85 meshes, 272,550 triangles, six feet", rig.n === 67 && rig.joints.length === 102 && json.meshes.length === 85 && fly.tris === 272550 && json.meshes.reduce((s, m) => s + m.tris, 0) === 272550 && R.LEGS.every((l) => rig.feet[l] && rig.feet[l].body >= 0), `${rig.n}, ${rig.joints.length}, ${json.meshes.length}, ${fly.tris}, ${Object.keys(rig.feet).length}`);
    const short = bin.slice(0, bin.byteLength - 1), hurt = bin.slice(0); new Uint8Array(hurt)[json.bin.sections.idx[0] + 5000] ^= 0x7f;
    ok("the reader refuses a file that is one byte short, and one whose triangles were damaged", /bytes/.test(thrown(() => M.decodeFly(json, short))) && thrown(() => M.decodeFly(json, hurt)) !== "", thrown(() => M.decodeFly(json, hurt)).slice(0, 90));
}

// ========================================================================================================================================================================
sec("2. THE SKELETON AND THE SKIN AGAINST MUJOCO'S OWN NUMBERS (FA3)");
{
    ok("the reference holds MuJoCo's numbers for the same bodies, joints and meshes in the same order, in eight poses", ref.poses.length === 8 && JSON.stringify(ref.bodies) === JSON.stringify(rig.bodies.map((b) => b.name)) && JSON.stringify(ref.joints) === JSON.stringify(rig.joints.map((j) => j.name)) && JSON.stringify(ref.meshes) === JSON.stringify(json.meshes.map((m) => m.name)) && ref.script.length > 20, `MuJoCo ${ref.mujoco}`);
    let s = ref.seed, place = 0, turn = 0, skin = 0, corners = 0, least = 9; const nxt = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
    for (const pose of ref.poses) {
        const q = R.restAngles(rig); for (let i = 0; i < q.length; i++) { q[i] = lo[i] + (hi[i] - lo[i]) * nxt(); } R.placeBodies(rig, q, undefined, P); let spread = 0; for (const x of q) spread = Math.max(spread, Math.abs(x)); least = Math.min(least, spread);
        for (let b = 0; b < rig.n; b++) { place = Math.max(place, far([0, 1, 2].map((k) => P.p[b * 3 + k]), [0, 1, 2].map((k) => pose.p[b * 3 + k]))); const a = [0, 1, 2, 3].map((k) => P.q[b * 4 + k]), c = [0, 1, 2, 3].map((k) => pose.q[b * 4 + k]), g = a[0] * c[0] + a[1] * c[1] + a[2] * c[2] + a[3] * c[3] < 0 ? -1 : 1; turn = Math.max(turn, ...a.map((x, k) => Math.abs(x - g * c[k]))); }
        if (pose.tri) { const theirs = { p: pose.p, q: pose.q }; pose.tri.forEach((t, k) => { const m = fly.meshes[k], u = Math.floor(nxt() * m.tris); if (u !== t) skin = Infinity; const r = rowsOf(theirs, m.bone); for (let c = 0; c < 3; c++) { const v = fly.index[m.i0 + t * 3 + c]; skin = Math.max(skin, far(put(r, [0, 1, 2].map((j) => fly.pos[v * 3 + j])), [0, 1, 2].map((j) => pose.at[(k * 3 + c) * 3 + j]))); corners++; } }); }
    }
    ok("!! FA3 (a hard row): in eight poses drawn at random inside the published ranges all 67 bodies are where MuJoCo puts them, to 1e-5 mm, and turned as it turns them, to 1e-5", place <= 1e-5 && turn <= 1e-5 && least > 0.5, `worst place ${ex(place)} mm, worst turn ${ex(turn)}`);
    ok("the skin hangs on them as MuJoCo hangs it: one triangle of each of the 85 meshes in four of those poses, every corner within 0.1 micrometre", corners === 4 * 85 * 3 && skin <= 1e-4, `${corners} corners, worst ${ex(skin)} mm`);
    R.placeBodies(rig, R.restAngles(rig), undefined, P); let off = 0; R.LEGS.forEach((l, i) => { const L = legs[i], r = rowsOf(P, L.foot.body), at = footAt(i); for (const m of fly.meshes) if (m.bone === L.foot.body) for (let v = m.v0; v < m.v0 + m.verts; v++) off = Math.max(off, at[2] - put(r, [0, 1, 2].map((k) => fly.pos[v * 3 + k]))[2]); });
    ok("each leg's foot point is the lowest point of its claw when the fly stands", off <= 1e-4, `${ex(off)} mm`);
}

// ========================================================================================================================================================================
sec("3. THE NINE STATES (FB1, FB2, FB3, FB5, FB6)");
R.placeBodies(rig, R.restAngles(rig), undefined, P);
const PLACE = legs.map((_, i) => { const p = footAt(i); return [p[0], p[1], 0]; }), SWING = 0.35, STANDS = ["rest", "groom", "walk", "feed", "freeze", "sing"], LEAST = { rest: 5, groom: 4, walk: 3, feed: 6, freeze: 6, sing: 6 }, GAITS = [0.5, 1, 1.7, 2.3, 3];
const NOSE = json.shapes.filter((s) => /^(head|thorax|abdomen)/.test(s.body)).map((s) => ({ ...s, b: rig.index[s.body], own: rowsOf({ p: s.pos, q: s.quat }, 0) }));
/** How deep a point is inside one of the authors' shapes, in mm (negative outside); for an egg shape, to first order. */
function depth(r, s, p) {
    const v = into(s.own, into(r, p)), z = s.size; if (s.type === "sphere") return z[0] - Math.hypot(...v); if (s.type === "cylinder") return Math.min(z[0] - Math.hypot(v[0], v[1]), z[1] - Math.abs(v[2]));
    const e = Math.hypot(v[0] / z[0], v[1] / z[1], v[2] / z[2]), g = Math.hypot(v[0] / z[0] ** 2, v[1] / z[1] ** 2, v[2] / z[2] ** 2) || 1e-9; return e < 1e-6 ? Math.min(...z) : e * (1 - e) / g;
}
/** Points along a leg's bones, eight to a bone, from the hip to the tip of the claw. */
function along(i) { const L = legs[i], c = [...L.bodies.map((b) => [P.p[b * 3], P.p[b * 3 + 1], P.p[b * 3 + 2]]), footAt(i)], out = []; for (let k = 0; k + 1 < c.length; k++) for (let n = 0; n < 8; n++) out.push([0, 1, 2].map((j) => c[k][j] + (c[k + 1][j] - c[k][j]) * n / 8)); out.push(c[c.length - 1]); return out; }
const deepIn = (i) => { const rows = NOSE.map((s) => rowsOf(P, s.b)); return along(i).map((p) => NOSE.map((s, k) => depth(rows[k], s, p))); }, OWN = legs.map((_, i) => deepIn(i).map((a) => a.map((d) => Math.max(0, d))));
{
    ok("the nine states are today's fly's nine, and the depth is known for every shape the authors gave the head, thorax and abdomen", JSON.stringify(X.STATES) === JSON.stringify(TODAY) && X.STATES.length === 9 && NOSE.length >= 9 && NOSE.every((s) => ["sphere", "cylinder", "ellipsoid"].includes(s.type)), `${NOSE.length} shapes`);
    const all = { finite: [], range: [], feet: [], few: [], twice: [], low: [], deep: [] };
    for (const st of X.STATES) {
        const N = 2000, names = new Float64Array(N), at = (k) => [(k + 0.5) * 20 / N, { seed: k % 10, gait: st === "walk" ? GAITS[k % 5] : 1 }]; let bad = 0, out = 0, miss = 0, missAt = "", few = 6;
        for (let k = 0; k < N; k++) {
            const [t, o] = at(k), p = poser.poseOf(st, t, o), n = poseName(p); names[k] = n.name; bad += n.bad; out = Math.max(out, outside(p));
            if (STANDS.includes(st)) {
                R.placeBodies(rig, p.q, p.root, P); let down = 0;
                for (let i = 0; i < 6; i++) { const g = p.feet[i], stance = st === "walk" ? stepPhase(R.LEGS[i], t, o.gait) >= SWING : g && Math.hypot(g[0] - PLACE[i][0], g[1] - PLACE[i][1], g[2]) < 1e-9; if (!stance) continue; down++; const want = st === "walk" ? [g[0], g[1], 0] : PLACE[i], d = far(footAt(i), want); if (d > miss) { miss = d; missAt = `${R.LEGS[i]} at ${t.toFixed(2)} s`; } }
                few = Math.min(few, down);
            }
        }
        let differ = 0; for (let k = N - 1; k >= 0; k--) { const [t, o] = at(k); if (poseName(poser.poseOf(st, t, o)).name !== names[k]) differ++; }
        const apart = new Set(names).size;
        // forty other times for the two slow looks: spread unevenly over twenty seconds, or over the first second and a fifth of a takeoff
        let low = 9, lowAt = "", deep = -9, deepAt = "";
        for (let k = 0; k < 40; k++) {
            const u = (k * 0.6180339887 + 0.13) % 1, t = st === "takeoff" ? 1.2 * u : 20 * u, p = poser.poseOf(st, t, { seed: k % 10, gait: st === "walk" ? GAITS[k % 5] : 1 }); R.placeBodies(rig, p.q, p.root, P);
            for (let i = 0; i < 6; i++) deepIn(i).forEach((a, n) => a.forEach((d, s) => { const by = d - OWN[i][n][s]; if (by > deep) { deep = by; deepAt = `${R.LEGS[i]} point ${n} in ${NOSE[s].name} at ${t.toFixed(2)} s`; } }));
            if (STANDS.includes(st)) for (const m of fly.meshes) { const r = rowsOf(P, m.bone); for (let v = m.v0 * 3, e = v + m.verts * 3; v < e; v += 3) { const z = r[8] * fly.pos[v] + r[9] * fly.pos[v + 1] + r[10] * fly.pos[v + 2] + r[11]; if (z < low) { low = z; lowAt = `${m.name} at ${t.toFixed(2)} s`; } } }
        }
        if (bad) all.finite.push(`${st} ${bad}`); if (differ) all.twice.push(`${st} ${differ}`); if (out > 1e-12) all.range.push(`${st} by ${f4(out)}`); if (STANDS.includes(st)) { if (miss > 0.02) all.feet.push(`${st} ${f4(miss)}`); if (few < LEAST[st]) all.few.push(`${st} ${few}`); if (low < -0.03) all.low.push(`${st} ${f4(low)} (${lowAt})`); } if (deep > 0.03) all.deep.push(`${st} ${f4(deep)} (${deepAt})`);
        table.push([st, apart, STANDS.includes(st) ? f4(miss) : "-", missAt || "-", STANDS.includes(st) ? few : "-", STANDS.includes(st) ? f4(low) : "-", f4(Math.max(0, deep)), deep > 0 ? deepAt : "-"]);
        console.log(`    ${st.padEnd(8)} ${String(apart).padStart(4)} different poses   feet miss ${STANDS.includes(st) ? f4(miss) : "  -   "} mm   on the ground at least ${STANDS.includes(st) ? few : "-"}   lowest ${STANDS.includes(st) ? f4(low).padStart(7) : "   -   "} mm   deepest leg ${f4(Math.max(0, deep))} mm ${deep > 0 ? deepAt : ""}`);
    }
    ok("!! FB1 (a hard row): every number of the nine states at 2,000 times each is finite", all.finite.length === 0, wrong(all.finite));
    ok("!! FB1 (a hard row): asked again in the opposite order, all 18,000 poses are the same to the last bit", all.twice.length === 0, wrong(all.twice));
    ok("!! FB2 (a hard row): in all of them no joint and no beat of a wing is outside the range the model's authors published", all.range.length === 0, wrong(all.range));
    ok("FB3: every standing foot is within 0.02 mm of its place on the ground, in rest, freeze, feed, sing, the standing legs of a groom and the stance of a walk", all.feet.length === 0, wrong(all.feet) || `worst ${f4(Math.max(...table.filter((r) => r[2] !== "-").map((r) => Number(r[2]))))} mm`);
    ok("and enough of them stand: all six when feeding, freezing and singing, five or more at rest, four when cleaning, three or more in a walk", all.few.length === 0, wrong(all.few));
    ok("FB5: in the states that stand on the ground no vertex of the model is more than 0.03 mm below it", all.low.length === 0, wrong(all.low) || `lowest ${f4(Math.min(...table.filter((r) => r[5] !== "-").map((r) => Number(r[5]))))} mm`);
    ok("FB6: no leg goes through the body: no point along a leg's bones is more than 0.03 mm deeper in the authors' shapes of head, thorax and abdomen than in their own standing pose, in all nine states", all.deep.length === 0, wrong(all.deep) || `deepest ${f4(Math.max(...table.map((r) => Number(r[6]))))} mm`);
    ok("the states move, but freeze: each of the other eight shows more than 100 different poses, freeze one", table.every((r) => (r[0] === "freeze" ? r[1] === 1 : r[1] > 100)), table.map((r) => `${r[0]} ${r[1]}`).join(", "));
    REPORT.table("3: the nine states, 2,000 times each", ["state", "different poses", "feet miss mm", "where", "legs on the ground, at least", "lowest vertex mm", "deepest leg point mm", "where"], table.map((r) => r.map((x, i) => ([2, 5, 6].includes(i) ? (x === "-" ? null : +x + 0) : x))));   // numbers as numbers: the report is read by a page
    // still means still: what the page waits for before it draws nothing
    let stirred = 0, stills = 0, long = 0; for (let seed = 0; seed < 6; seed++) for (let k = 0; k < 60; k++) { const t = k * 0.51, u = poser.stillUntil("rest", t, { seed }); if (u <= t) continue; stills++; long = Math.max(long, u - t); const a = poseName(poser.poseOf("rest", t, { seed })).name; for (let n = 1; n <= 8; n++) if (poseName(poser.poseOf("rest", t + (u - t) * n / 8.0001, { seed })).name !== a) stirred++; }
    ok("while the poser says a resting fly will be still, it is: the same pose to the last bit until the time it gave; a frozen one is still for good, a walking one never", stirred === 0 && stills > 100 && long > 1.5 && poser.stillUntil("freeze", 3) === Infinity && poser.stillUntil("walk", 3) === 3, `${stills} stretches, the longest ${long.toFixed(2)} s`);
    ok("a state nobody knows is refused by name", /not one of rest, groom/.test(thrown(() => poser.poseOf("swim", 0))));
    // the front legs that clean the head: the middle line of each, from the knee to the claw, against the head's real skin (every vertex of its shell and of its eyes)
    {
        const CELL = 0.08, grid = new Map(), H = rig.index.head, code = (a, b, c) => ((a + 64) * 128 + b + 64) * 128 + c + 64, by = [[], []]; let cleaned = 0;
        for (const m of fly.meshes) if (m.name === "head" || m.name === "head_red") for (let v = m.v0 * 3, e = v + m.verts * 3; v < e; v += 3) { const k = code(...[0, 1, 2].map((c) => Math.floor(fly.pos[v + c] / CELL))); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(v); }
        const skinAt = (p) => { let best = 2 * CELL, side = 1; const c = p.map((x) => Math.floor(x / CELL)); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let d = -2; d < 3; d++) for (const v of grid.get(code(c[0] + a, c[1] + b, c[2] + d)) || []) { const x = p[0] - fly.pos[v], y = p[1] - fly.pos[v + 1], z = p[2] - fly.pos[v + 2], l = Math.hypot(x, y, z); if (l < best) { best = l; side = x * fly.nrm[v] + y * fly.nrm[v + 1] + z * fly.nrm[v + 2] < 0 ? -1 : 1; } } return best * side; };
        for (let seed = 0; seed < 8; seed++) {
            if (!poser.poseOf("groom", 1.7, { seed }).feet[0] || poser.poseOf("groom", 1.7, { seed }).feet[0][2] !== 1) continue; cleaned++;   // this one cleans its hind end first
            for (let k = 0; k < 30; k++) { const p = poser.poseOf("groom", 1.17 + 1.08 * (k + 0.5) / 30, { seed }); R.placeBodies(rig, p.q, p.root, P); const h = rowsOf(P, H); [0, 3].forEach((i, s) => { const c = [...legs[i].bodies.slice(2).map((b) => [P.p[b * 3], P.p[b * 3 + 1], P.p[b * 3 + 2]]), footAt(i)]; let m = 9; for (let j = 0; j + 1 < c.length; j++) for (let n = 0; n <= 6; n++) m = Math.min(m, skinAt(into(h, [0, 1, 2].map((x) => c[j][x] + (c[j + 1][x] - c[j][x]) * n / 6)))); by[s].push(m); }); }
        }
        const brushed = by.map((a) => a.filter((d) => d < 0.06).length / a.length), nearest = by.map((a) => Math.min(...a));
        ok("a front leg that cleans the head brushes it: the middle line of the leg comes within 0.06 mm of the head's real skin in three of ten moments of its passes, and never into it", cleaned >= 3 && brushed.every((x) => x >= 0.3) && nearest.every((x) => x > 0.01), `left ${f3(nearest[0])} mm at the nearest and ${(100 * brushed[0]).toFixed(0)} percent of the time, right ${f3(nearest[1])} mm and ${(100 * brushed[1]).toFixed(0)} percent, over ${cleaned} seeds`);
    }
}

// ========================================================================================================================================================================
sec("4. THE WALK AGAINST THE GROUND (FB4)");
{
    const rows = [];
    for (const gait of [0.5, 0.75, 1, 1.5, 2, 2.5, 3]) {
        const N = 480, foot = [], phase = [], gone = []; for (let k = 0; k < N; k++) { const t = k / 60 + 0.003, p = poser.poseOf("walk", t, { gait }); R.placeBodies(rig, p.q, p.root, P); foot.push(legs.map((_, i) => footAt(i))); phase.push(R.LEGS.map((l) => stepPhase(l, t, gait))); gone.push(p.slide); }
        let worst = 0, n = 0, least = 9; for (let k = 1; k < N; k++) for (let i = 0; i < 6; i++) { if (phase[k][i] < SWING || phase[k - 1][i] < SWING || phase[k][i] < phase[k - 1][i]) continue; const g = gone[k] - gone[k - 1], by = Math.hypot(foot[k][i][0] - foot[k - 1][i][0] + g, foot[k][i][1] - foot[k - 1][i][1]) / g; worst = Math.max(worst, by); n++; }
        for (let i = 0; i < 6; i++) { let up = 0; for (let k = 0; k < N; k++) up = Math.max(up, foot[k][i][2]); least = Math.min(least, up); } rows.push([gait, (gone[N - 1] - gone[0]) / ((N - 1) / 60), 100 * worst, n, least]);
    }
    rows.forEach((r) => console.log(`    gait ${String(r[0]).padEnd(4)}  ground ${r[1].toFixed(2).padStart(5)} mm/s   worst slip ${r[2].toFixed(2)} percent over ${r[3]} pairs of moments   the lowest swing rises ${r[4].toFixed(2)} mm`));
    ok("FB4: a standing foot moves against the moving ground at no more than 2 percent of the ground's speed, at gaits 0.5 to 3", rows.every((r) => r[2] <= 2 && r[3] > 500), `worst ${Math.max(...rows.map((r) => r[2])).toFixed(2)} percent`);
    ok("the ground goes by faster the faster it steps, in step with the gait, and every swinging leg leaves the ground", rows.every((r) => Math.abs(r[1] / r[0] / rows[2][1] - 1) < 1e-6 && r[1] > 0) && rows.every((r) => r[4] > 0.15));
    REPORT.table("4: the walk against the ground", ["gait", "ground mm/s", "worst slip percent", "pairs", "lowest swing mm"], rows.map((r) => r.map((x) => Math.round(1000 * x) / 1000)));
}

// ========================================================================================================================================================================
sec("5. THE 72 CHANGES OF STATE, AS THE PAGE MAKES THEM (FB7, FB2)");
{
    const over = [], out = [], sunk = [], late = []; let most = 0, mostAt = "", low = 9, lowAt = "", n = 0;
    const claws = fly.meshes.filter((m) => legs.some((L) => L.foot.body === m.bone)), under = () => { let z = 9; for (const m of claws) { const r = rowsOf(P, m.bone); for (let v = m.v0 * 3, e = v + m.verts * 3; v < e; v += 9) z = Math.min(z, r[8] * fly.pos[v] + r[9] * fly.pos[v + 1] + r[10] * fly.pos[v + 2] + r[11]); } return z; };
    for (const a of X.STATES) for (const b of X.STATES) {
        if (a === b) continue; n++; let big = 0, bigAt = "", deep = 9, past = 0;
        for (const [lead, seed] of [[0.31, 5], [1.27, 2]]) {
            const mover = X.createMover(poser), from = a === "takeoff" ? 1 : lead; let prev = null;
            for (let f = -12; f < 48; f++) {
                const clock = 10 + f / 60, p = f < 0 ? mover.update(a, from + (f + 12) / 60, clock, { seed, id: "a", step: 1 / 60 }) : mover.update(b, (f + 0.5) / 60, clock, { seed, id: "b", step: 1 / 60 }); past = Math.max(past, outside(p));
                if (prev && f >= 0) for (let j = 0; j < p.q.length; j++) { if (isWing.has(j) && (p.beats.length > 1 || prev.beats.length > 1)) continue; const d = Math.abs(p.q[j] - prev.q[j]); if (d > big) { big = d; bigAt = `${rig.joints[j].name} ${(f / 60).toFixed(2)} s in`; } }
                if (f >= 0 && a !== "caught" && b !== "caught") { R.placeBodies(rig, p.q, p.root, P); deep = Math.min(deep, under()); } prev = p;
            }
            if (mover.blending || poseName({ ...prev, slide: 0 }).name !== poseName({ ...poser.poseOf(b, 47.5 / 60, { seed }), slide: 0 }).name) late.push(`${a} to ${b}`);
        }
        if (big > 0.5) over.push(`${a} to ${b} ${f3(big)} (${bigAt})`); if (past > 1e-12) out.push(`${a} to ${b} by ${f4(past)}`); if (deep < -0.03) sunk.push(`${a} to ${b} ${f3(deep)}`); if (big > most) { most = big; mostAt = `${a} to ${b}, ${bigAt}`; } if (deep < low) { low = deep; lowAt = `${a} to ${b}`; }
    }
    ok("FB7: over the 72 changes between states, 60 times a second, no joint but a beating wing's turns more than 0.5 rad between two pictures", n === 72 && over.length === 0, wrong(over) || `the most is ${f3(most)}: ${mostAt}`);
    ok("!! FB2 (a hard row), in the changes: no joint is outside its published range on the way from one state to another", out.length === 0, wrong(out));
    ok("no claw goes more than 0.03 mm under the ground on the way", sunk.length === 0, wrong(sunk) || `lowest ${f4(low)} mm, ${lowAt}`);
    ok("0.8 s after a change the fly is in the new state's own pose, to the last bit", late.length === 0, wrong(late));
    const blends = X.STATES.flatMap((a) => X.STATES.filter((b) => b !== a).map((b) => X.blendTime(a, b))); ok("a change takes from a tenth of a second to half of one, and an error's takeoff starts within 0.18 s", Math.min(...blends) >= 0.1 && Math.max(...blends) <= 0.5 && ["rest", "walk", "freeze", "feed", "sing", "groom"].every((a) => X.blendTime(a, "takeoff") <= 0.18));
    // a page that needs 0.4 s a picture, and one that slept: how far the first picture of a change is on its way
    const lag = (t, step) => { const m2 = X.createMover(poser), a = m2.update("rest", 1, 0, { id: "r" }), p = m2.update("freeze", t, 1, { id: "f", step }), z = poser.poseOf("freeze", t).root.p[2]; return (p.root.p[2] - a.root.p[2]) / (z - a.root.p[2]); }, lags = [lag(0.3, 0.4), lag(100, 1 / 60), lag(0.004, 0.4), lag(0, 1 / 60)];
    ok("a change has gone on since the last picture: a slow page is there at once, one that slept starts with a small step, and a change that has just begun has not moved yet", lags[0] === 1 && lags[1] > 0 && lags[1] < 0.03 && lags[2] >= 0 && lags[2] < 0.01 && lags[3] === 0, lags.map(f3).join(", "));
    // the ground under a walk that begins: it gathers speed with the feet and never runs backward
    const mv = X.createMover(poser); let gone = 0, back = 0, first = 0, at = null; mv.update("rest", 1, 0, { id: "r" }); for (let f = 0; f <= 60; f++) { const p = mv.update("walk", f / 60, 1 + f / 60, { id: "w", gait: 1 }); if (at !== null) { back = Math.min(back, p.slide - at); if (f <= 4) first += p.slide - at; } at = p.slide; gone = p.slide; }
    const full = poser.poseOf("walk", 1, { gait: 1 }).slide; ok("when a walk begins the ground gathers speed with the feet, and never runs backward", back >= 0 && first > 0 && first < 0.2 * full * 4 / 60 && gone < full && gone > 0.8 * full, `${f3(gone)} of ${f3(full)} mm in the first second`);
}

// ========================================================================================================================================================================
sec("6. THE RECORDED EPISODES, THROUGH THE DRIVE BOTH FLIES SHARE (FB1, FB2)");
{
    const baked = JSON.parse(text("render/flyTrainedEpisodes.json")), list = [...FA.EPISODES, ...FA.TRAINED_PICKER], bad = [], differ = [], out = [], seen = new Set(); let frames = 0, changes = 0;
    const run = (line) => { const drive = createDrive(), which = PACE.createStretch(), mover = X.createMover(poser), names = []; let worst = 0, wild = 0, last = ""; drive.startReplay(line, 1000); for (let f = 0; f < Math.floor(line.ticks * REPLAY_TICK_MS * 30 / 1000); f++) { const now = 1000 + f * 1000 / 30, s = drive.stateAt(now), k = which(s), p = mover.update(k.state, (now - k.t0) / 1000, now / 1000, { gait: k.gait, seed: k.seed, id: k.id, step: 1 / 30 }), nm = poseName(p); names.push(nm.name); wild += nm.bad; worst = Math.max(worst, outside(p)); seen.add(s.state); if (k.id !== last) { last = k.id; changes++; } if (s.source !== "replay" || s.state !== line.entries[s.tick].state) wild++; } frames += names.length; return { names, worst, wild }; };
    for (const e of list) { const line = FA.timelineOf(FA.isTrained(e.kind) ? FA.trainedEpisode(baked, `${e.kind}/${e.seed}`) : await FA.recordEpisode(e.kind, e.seed)), a = run(line), b = run(line), name = `${e.kind}/${e.seed}`; if (a.wild || !a.names.length) bad.push(name); if (a.names.some((x, i) => x !== b.names[i])) differ.push(name); if (a.worst > 1e-12) out.push(`${name} by ${f4(a.worst)}`); }
    ok("!! FB1 (a hard row): all the episodes the page can play (12 of the hand-written flies, 6 of the trained ones and the 2 picked after looking) give finite poses, in the state the recording says at every moment", list.length === 20 && bad.length === 0, wrong(bad) || `${frames / 2} poses, ${changes / 2} changes, states ${[...seen].join(", ")}`);
    ok("!! FB1 (a hard row): played a second time they are the same to the last bit", differ.length === 0, wrong(differ));
    ok("!! FB2 (a hard row): no joint is outside its published range in any of them", out.length === 0, wrong(out));
}

// ========================================================================================================================================================================
sec("7. WHAT IS HANDED TO THE GRAPHICS CARD");
{
    const skin = M.buildSkin(json, fly), wings = M.buildWings(json, fly), hair = M.growBristles(json, fly), name = (o) => { const n = namer(); n.add(o.position); n.add(o.index); n.add(o.meta); return n; }, inside = (o) => { let m = 0; for (const i of o.index) if (i > m) m = i; return m === o.n - 1; };
    ok("every triangle is drawn once: the solid skin and the wings together are the 272,550, with every index inside its list", skin.tris + wings.tris === 272550 && inside(skin) && inside(wings) && inside(hair) && skin.index.length === skin.tris * 3, `${skin.tris} and ${wings.tris}, and ${hair.tris} of the bristles`);
    let clear = true; for (let i = 0; i < wings.index.length; i++) if ((wings.meta[wings.index[i] * 4 + 3] === 255) !== (i < wings.split * 3)) clear = false;
    ok("the wings' clear membranes come first and the veins after them, split where the list says", clear && wings.split > 0 && wings.split < wings.tris, `${wings.split} of ${wings.tris}`);
    ok("the small bristles are the same ones every time: 10,714 of them, none of a wing, each on the body it grew on", hair.hairs === 10714 && name(hair).name === name(M.growBristles(json, fly)).name && !name(hair).bad && (() => { for (let v = 0; v < hair.n; v++) { const b = json.bodies[hair.meta[v * 4]]; if (!b || /^wing/.test(b.name)) return false; } return true; })());
    let longest = 0; const per = hair.n / hair.hairs; for (let h = 0; h < hair.hairs; h++) longest = Math.max(longest, far([0, 1, 2].map((k) => hair.position[h * per * 3 + k]), [0, 1, 2].map((k) => hair.position[(h * per + per - 1) * 3 + k]))); ok("no grown bristle is longer than 0.13 mm, and another seed grows others", longest <= 0.13 && longest > 0.08 && name(M.growBristles(json, fly, { seed: 8 })).name !== name(hair).name, `the longest ${f3(longest)} mm`);
    let dark = 255, light = 0; for (const s of fly.sky) { if (s < dark) dark = s; if (s > light) light = s; } ok("the baked sky goes from hidden creases to open skin", dark < 20 && light > 245, `${dark} to ${light} of 255`);
    const odd = json.meshes.filter((m) => { const s = M.surfaceOf(m.name, m.mat, [0.5, 0.5, 0.5]); return !s.rgb.every((x) => x >= 0 && x <= 1) || !(s.rough > 0 && s.rough <= 1) || !(s.thin >= 0 && s.thin <= 1); }).map((m) => m.name); ok("every mesh has a colour and a surface", odd.length === 0, wrong(odd));
    const block = M.noiseBlock(); let sum = 0; for (let i = 3; i < block.length; i += 4) sum += block[i]; const n = M.NOISE.size, edge = (a, b) => Math.abs(block[a * 4 + 3] - block[b * 4 + 3]); let seam = 0, within = 0; for (let j = 0; j < n * n; j++) { seam = Math.max(seam, edge(j * n, j * n + n - 1)); within = Math.max(within, edge(j * n + 20, j * n + 21)); }
    ok("the roughness block is centred on nothing and has no seam where it repeats", Math.abs(sum / (n ** 3) - 128) < 3 && seam <= within * 1.5 + 2, `mean ${f1(sum / n ** 3)}, the biggest step at the seam ${seam}, inside ${within}`);
}

// ========================================================================================================================================================================
sec("8. WHEN THE PAGE DRAWS, HOW FINELY AND FROM WHERE; ITS WORDS; ITS SHAPE");
{
    const run = (pace, plan, gap = 1000 / 60) => { let now = 0; return plan.map((m) => { now += gap; return pace.next(now, m); }); }, count = (l, d) => l.filter((x) => x.draw === d).length;
    { const p = PACE.createPace(), l = run(p, [...Array(10).fill(true), ...Array(100).fill(false)]), shares = l.filter((x) => x.draw === "settle").map((x) => x.share); ok("a moving fly is drawn every frame; a still one gets its 32 light samples and then nothing more", count(l, "live") === 10 && count(l, "settle") === PACE.SAMPLES && PACE.SAMPLES === 32 && count(l, "none") === 100 - PACE.SAMPLES && p.finished, `${count(l, "live")} live, ${count(l, "settle")} samples, ${count(l, "none")} times nothing`); ok("the average comes in slowly: not at all for the first samples, all of it by the sixteenth, never less than before", shares[0] === 0 && shares[3] === 0 && shares[15] === 1 && shares.every((s, i) => i === 0 || s >= shares[i - 1])); }
    { const p = PACE.createPace(); run(p, Array(40).fill(false)); const again = p.next(1e4, true), after = p.next(1e4 + 17, false); ok("anything that moves starts the average again", again.draw === "live" && after.draw === "settle" && after.n === 1); p.restart(); ok("and so does the page when its size or view changes", p.samples === 0); }
    { const p = PACE.createPace(), quick = run(p, Array(200).fill(true), 1000 / 144); ok("a screen of 144 pictures a second gets no more than about 85", count(quick, "live") <= 105 && count(quick, "live") >= 60 && count(quick, "wait") > 60, `${count(quick, "live")} of 200 frames in ${(200 / 144).toFixed(2)} s`); }
    { const slow = PACE.createPace(), l = run(slow, Array(300).fill(true), 40), good = PACE.createPace(); run(good, Array(300).fill(true)); const held = PACE.createPace({ fixed: 2 }); run(held, Array(300).fill(true), 40); const steps = l.map((x) => x.level); ok("late pictures make it draw more simply, one step at a time and never back; pictures in time change nothing; a fixed level stays", slow.level === PACE.LEVELS - 1 && steps.every((s, i) => i === 0 || (s - steps[i - 1] >= 0 && s - steps[i - 1] <= 1)) && good.level === 0 && held.level === 2); }
    { const one = PACE.createPace(); let now = 0, level = 0; for (let k = 0; k < 400; k++) { now += k % 20 === 0 ? 90 : 1000 / 60; level = one.next(now, true).level; } ok("one late picture in twenty does not make it simpler", level === 0); }
    { const sizes = [[420, 230], [960, 540], [1920, 1080]], fine = sizes.map(([w, h]) => PACE.finenessOf(w, h, 0).scale); ok("the panel is drawn at one and a half times its size (twice until docs/fly-real-light.md), the largest view at its own; every step down is coarser or drops the bristles, and nothing goes under half", fine[0] === 1.5 && fine[1] === 1.5 && fine[2] === 1 && sizes.every(([w, h]) => { const l = Array.from({ length: PACE.LEVELS }, (_, k) => PACE.finenessOf(w, h, k)); return l.every((x, i) => x.scale >= 0.5 && (i === 0 || x.scale < l[i - 1].scale || (l[i - 1].hair && !x.hair) || x.scale === 0.5)) && l[0].hair && !l[PACE.LEVELS - 1].hair; }), fine.join(", ")); }
    { const c = PACE.canvasOf(420, 230, 1), d = PACE.canvasOf(420, 230, 3), e = PACE.canvasOf(3840, 2160, 2); ok("the canvas has the frame's own pixels, twice as many a side at most, and never more than two and a half million", c.w === 420 && c.h === 230 && d.w === 840 && d.h === 460 && e.w * e.h <= PACE.MOST * 1.001 && Math.abs(e.w / e.h - 16 / 9) < 0.01, `${e.w} x ${e.h} for a 4K screen`); }
    { const f = PACE.createStretch(), a = f({ state: "walk", gait: 1, t0: 1000 }), b = f({ state: "walk", gait: 1, t0: 1004 }), c = f({ state: "walk", gait: 2, t0: 1004 }), d = f({ state: "rest", gait: 1, t0: 1004 }), e = f({ state: "rest", gait: 1, t0: 1504 }); ok("a stretch of a state goes on over a few milliseconds of rounding, and a new gait, state or start begins a new one", a === b && a.t0 === 1000 && c.id !== b.id && d.id !== c.id && e.id !== d.id && Number.isInteger(e.seed)); }
    const wide = PACE.cameraOf(PACE.VIEWS.panel, 420 / 230), tall = PACE.cameraOf(PACE.VIEWS.panel, 364 / 500), up = PACE.cameraOf(PACE.VIEWS.panel, 420 / 230, 1); ok("the camera stands 20 mm off, above the ground in every view, takes a tall picture from further off and goes up with a flying fly", Object.values(PACE.VIEWS).every((v) => { const c = PACE.cameraOf(v, 1.6); return Math.abs(far(c.eye, c.at) - PACE.DISTANCE) < 1e-9 && c.eye[2] > 0; }) && tall.fov > wide.fov * 1.5 && Math.abs(up.at[2] - wide.at[2] - PACE.VIEWS.panel.follow) < 1e-9 && Math.abs(up.eye[2] - wide.eye[2] - PACE.VIEWS.panel.follow) < 1e-9);
    ok("the words: a button and a present for each of the nine states, a name for each view but the panel's, the credit with its licence and two links", JSON.stringify(Object.keys(WORDS.STATE_WORDS).sort()) === JSON.stringify([...TODAY].sort()) && Object.values(WORDS.STATE_WORDS).every((w) => w.length === 2 && w[0] && w[1]) && JSON.stringify(["panel", ...Object.keys(WORDS.VIEW_WORDS)].sort()) === JSON.stringify(Object.keys(PACE.VIEWS).sort()) && /DeepMind/.test(WORDS.CREDIT.line) && /Janelia/.test(WORDS.CREDIT.line) && /Apache-2\.0/.test(WORDS.CREDIT.line) && WORDS.CREDIT.links.length === 2 && WORDS.CREDIT.links.every(([t, u]) => t && /^https:\/\/(github\.com\/TuragaLab\/flybody|www\.nature\.com\/articles\/)/.test(u)));
    const about = WORDS.ABOUT.join(" "); ok("the page says plainly that every movement is a rule and not measured, that no brain drives it, that colours and small bristles are by eye, and that the replays are not a fly's", /rule written for this page/.test(about) && /None of it is measured/.test(about) && /no brain/.test(about) && /chosen by eye/.test(about) && /not recordings of a fly/.test(about));
    const page = text("fly-real.html"), script = page.slice(page.indexOf('<script type="module">')), imports = [...script.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
    ok("the page asks nothing of the outside: its imports are this tree's, and the only other addresses are the two links the reader may follow", imports.length === 8 && imports.every((m) => /^\/(ui|render)\/[A-Za-z]+\.mjs$/.test(m) && fs.existsSync(path.join(ENG, m))) && !/https?:/.test(page), imports.join(" "));
    ok("in the avatar's frame it hides its controls and its note, and hands the frame to today's painted fly when it cannot draw", /body\.embed #side, body\.embed #note \{ display:none; \}/.test(page) && /location\.replace\("\/fly-avatar\.html\?embed=1"\)/.test(page));
    ok("server.html has one door to the page, right after today's fly's", (text("server.html").match(/href="\/fly-real\.html"/g) || []).length === 1 && text("server.html").indexOf('href="/fly-real.html"') > text("server.html").indexOf('href="/fly-avatar.html"') && text("server.html").slice(text("server.html").indexOf('href="/fly-avatar.html"'), text("server.html").indexOf('href="/fly-real.html"')).split("<a ").length === 2);
}

// ========================================================================================================================================================================
sec("9. THE SWITCH, AND TODAY'S FLY AS IT WAS (FC6)");
{
    const ids = MODES.map((m) => m.id), i = ids.indexOf("flyreal"), m = MODES[i] || {}, moved = Object.entries(TODAYS_FLY).filter(([f, h]) => sha(read(f)) !== h).map(([f]) => f);
    ok("!! FC6 (a hard row): the switch has `flyreal` once, right after `fly`, and its last three choices are the ones that were asked for", i > 0 && ids[i - 1] === "fly" && ids.filter((x) => x === "flyreal").length === 1 && ids.slice(-3).join() === "stage3d,gauges3000,blobgpu", ids.join(","));
    ok("!! FC6 (a hard row): the seven files of today's fly are the bytes they were before this round (sha-256)", moved.length === 0, wrong(moved));
    ok("the entry is a frame that needs the packed model, and names today's painted fly as what stands in without it", m.kind === "frame" && m.src === "/fly-real.html?embed=1" && m.needs === "/vendor/flybody/fly.bin" && m.otherwise && m.otherwise.src === "/fly-avatar.html?embed=1" && m.otherwise.needs === "/fly-avatar.html" && /painted/.test(m.otherwise.title) && !m.needsWebGPU && fs.existsSync(path.join(ENG, m.needs)));
}

// ========================================================================================================================================================================
sec("10. THE UPSTREAM CLONE (FA1, FA2)");
if (!clone) say("NOT READ HERE: there is no clone of TuragaLab/flybody beside this tree, so FA1 stands on its pins and FA2 on the 1,020 corners of section 2");
else {
    const { packed, tris } = await BAKE.bake(clone, { sky: false }); let place = 0, over = 0, n = 0, worst = 0, count = tris === 272550 ? 0 : 1;
    packed.forEach((m, k) => { const d = fly.meshes[k]; if (d.name !== m.name || d.tris !== m.tris) { count++; return; } for (let c = 0; c < m.idx.length; c++) { const v = fly.index[d.i0 + c] * 3, w = c * 3; place = Math.max(place, Math.hypot(fly.pos[v] - m.P[w], fly.pos[v + 1] - m.P[w + 1], fly.pos[v + 2] - m.P[w + 2])); const l = Math.hypot(m.N[w], m.N[w + 1], m.N[w + 2]) || 1, a = Math.acos(Math.min(1, (fly.nrm[v] * m.N[w] + fly.nrm[v + 1] * m.N[w + 1] + fly.nrm[v + 2] * m.N[w + 2]) / l)) * 57.29577951308232; if (a > 1) over++; worst = Math.max(worst, a); n++; } });
    ok("FA2: the packed fly is the published fly: all 272,550 triangles in their order, every corner within 0.1 micrometre of its source, 99.9 percent of the normals within 1 degree", count === 0 && n === 272550 * 3 && place <= 1e-4 && over / n <= 0.001, `${n} corners, worst place ${ex(place)} mm, worst normal ${worst.toFixed(3)} degrees, ${over} over 1 degree`);
    const b = await baking; ok("!! FA1 (a hard row): the bake tool, run again on the pinned clone, writes both files byte for byte as committed", b.code === 0 && (b.out.match(/same as committed/g) || []).length === 2, b.code === 0 ? "" : b.out.trim().split("\n").slice(-2).join(" | ").slice(0, 260));
}

const secs = (performance.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
