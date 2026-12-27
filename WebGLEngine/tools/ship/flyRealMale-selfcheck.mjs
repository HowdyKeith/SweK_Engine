#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealMale-selfcheck.mjs -- the real fly as a male, all that needs no browser: rows MA1 to MA6 and MB1 to MB3 of docs/fly-real-male.md (the register, commit e5ee476eb), and the switch's half of MC4
//
//   1  she is as she was: what the page hands to the graphics card for her, the packed files, today's fly (MA1)
//   2  he is made from her by a rule and by nothing else (MA2), and only his abdomen has another shape (MA3); how much of her length and width is left, and that his end is blunt
//   3  the plates stay together when the abdomen bends (MA4), and the light falls right on them (MA5)
//   4  the combs (MA6)
//   5  he moves as she does (MB1)
//   6  his feet, the ground and his legs (MB2, MB3)
//   7  what is handed to the graphics card for him; where the camera stands; his words; his entry in the switch
// The sums that judge the modules (turning a point, the distance to a skin, what lies under it) are written here again and not borrowed from them. LENGTHS: the register gives its bounds in mm and does not always say of which fly. MB2 is
// measured on what is drawn, as it says. MA4, MA6 and MB3 are measured before the size, where every length is 1 / 0.87 of the drawn one, so the bound is the harder of the two.
//
// SABOTAGES, BY HAND, 2026-12-24. A harness in the scratchpad planted one fault at a time in a throw-away copy of the tree, ran this gate there (about 10 s) and listed its reds by name; the tree itself was never written. 47 faults, the row meant
// written down before the first pass: 41 red by that row, 4 by another one or by a crash, 1 by none, 1 was no valid program. The six, and what became of them:
//   N16 the end pushed together but neither widened nor curled: 0 RED. "Round" was only a width near the end; the row now asks as well that her point has gone under. N18 one plate's joint left where hers is: only the shadow's balls (the plates part by
//   0.016 mm, inside MA4's bound); a new row holds all six joints to the map. N23 a tooth's length that is not a number: the gate crashed before it could say so; it says so first now. The other three were faults of mine and not of the gate: N6 did not
//   parse, N24 moved the roots one way only and they stayed in the skin, N31 (his turns at his size, his places at hers) still stands on the ground and went red by the size and the slip. In their mended form, with N31b (he floats 0.03 mm above the
//   ground) for the feet, all six went red by name.
//   her and the files   N1 the register's MB3 bound 0.04: 1. N2 a letter outside ASCII: 1. N3 her dark band a shade lighter: 2, N4 her bristles spaced like his teeth: 2, MA1. N5 one byte of the packed model: 3. N6 she differs when asked for as the worker does: 1
//   made by a rule      N7 his corners written into her array: 9, N8 every making moves a corner: 3, N9 a random source: 1, N10 it reads files: 1, MA2. N11 the thorax goes through the map: 1, N12 the triangles reversed: 5, MA3. N13 one range wider: 1, N14 a
//                       shin moved a hundredth: 3, the joints. N15 nearly her length: 4. N16: 1. N17 no room at the end: 2, turned inside out. N18: 2
//   the plates          N19 her normals: 1, MA5. N20 his a hundredth too long: 1. N18 was meant for MA4 and is too small for it; N48, added after the first pass, sends the fifth plate through the first slide only: 2, MA4
//   the combs           N21 nine teeth: 1. N22 one on a middle leg: 2. N23: 5. N24: 1. N25 on the near half: 2. N26 on the front UPPER side, where the first read found them: 1. N27 leaning into the leg: 1. N28 pointed: 1. N29 one out of step: 1
//   on the ground       N30 0.01 mm higher: 3, MB1. N31b: 2, N32 the abdomen hangs three times as deep: 7, N33 the ground goes by at her speed: 2, MB2. N34 drawn at 0.90: 2. N35 her shadow balls: 1. N36 twice as wide: 5, MB3
//   handed over         N37 one number is none: 3. N38 the combs 300 times over: 3, MC5. N39 the parts listed backward: 4. N40 her fifth plate: 1, N41 he shines a tenth more: 1, the colours. N42, N43 the camera's height, and how it follows: 1 each
//   words and switch    N44 "a male was measured": 1. N45 two sizes: 1. N46 a choice between hers and his: 1, MC4. N47 his entry opens her: 1
// AFTER THE REGISTERED READ (d0fffc2ce: 34 green, 4 red) these rows were mended, no bound of the register moved: where the comb stands (it asked for less than the register, and the comb really was on the upper side), the ground under it, the shadow's
// balls, how a depth is measured; and after the sweep the three above. docs/fly-real-male.md, section 6, says which red was his and which the gate's.
//
// Run: node tools/ship/flyRealMale-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { gateReport } from "./gateReport.mjs";
import * as R from "../../render/flyRealRig.mjs";
import * as X from "../../render/flyRealPose.mjs";
import * as M from "../../render/flyRealMesh.mjs";
import * as H from "../../render/flyRealMale.mjs";
import { stepPhase } from "../../render/flyBody.mjs";
import { VIEWS, cameraOf } from "../../ui/flyRealPace.mjs";
import * as WORDS from "../../ui/flyRealText.mjs";
import { MODES } from "../../ui/avatarSwitch.js";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0, passes = 0;
const REPORT = gateReport("tools/ship/flyRealMale-selfcheck.mjs");
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (s) => console.log(`  ----  ${s}`);
const t0 = performance.now(), sec = (s) => console.log(`\n${s}   [${((performance.now() - t0) / 1000).toFixed(1)} s]`);
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw before its summary line   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`); console.log(`\n${fails + 1} FAIL`); process.exit(1); });
const read = (f) => fs.readFileSync(path.join(ENG, f)), text = (f) => read(f).toString("utf8"), sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4), wrong = (list) => (list.length ? list.slice(0, 4).join("; ") + (list.length > 4 ? ` and ${list.length - 4} more` : "") : "");

// ---- the pins: what she was at 81f67318c, the last commit before this round ----
const HER = { skin: "1cabe447ffaa7ddbbbfef9702b238c237f2e6a6344975a970d76e94cb8e3e1a5", wings: "0baf261af5082bb854f3f58b3d7998099dfd7a642a17df441bf30bd327bc0907", "small bristles": "587f5091c9ab410118527b666274ce200982808449e5304b5c051e0579262958", roughness: "56426112dd5edc041d65c2c6619ef22ddcd28527e830953c4bc3c0f4ad0f8c2c" };
const PIN = {
    "vendor/flybody/fly.json": "bbd129b4f825ed8d7b84ee9a2cbf947927d3a362032a793354634d0691bec9ac", "vendor/flybody/fly.bin": "52f5f28fdeffed9f4f287e6e8696637316d542a9c1504c5ffd82a6af56d559bd",
    // 2026-12-27: fly-avatar.html's own line moved once, on Keith's word: it paints in a worker now, the same pictures (docs/fly-avatar-worker.md); the six modules did not move
    "fly-avatar.html": "b25728e54672e77bd5ed1b84fd97c868f19c85d0375282be8a4c6fdcc79718c4", "render/flyBody.mjs": "47431d276bc33754b67bd9647d7f033c3942d596b37de8a24dd9e66289ff0880", "render/flyPaint.mjs": "8bcca92c6d8be58ff3b7b401e414a88ed8602920c5f7822cc12d0fec912fa3b2",
    "render/flyActivity.mjs": "a2124c763e80ea266fb04e00bba0c5c0a58a64879889557ff6bcc3df7bca7d2f", "render/flyGlow.mjs": "e3b6da0a6a526c4331f85a3dc9effb9cf5771bb381451800c3a750ce326ccb82", "ui/flyAvatarDrive.mjs": "accdebf5fa3066cee44dc4872669a6aca835691aaf0dcd8ae3f41057aa29e373", "ui/flyAvatarText.mjs": "430d6b554967b440615f3a7c2e7fd1fd86921fea7e4be5084341d72395dcdf01",
};
const REGISTER = "f2a0ef965315f5fa258d0ba1cbc7822969b164c50b631b26cb8e008d264b9be5", HIS = "render/flyRealMale.mjs";

// ---- this gate's own sums ----
const rowsOf = (P, i) => { const [w, x, y, z] = [0, 1, 2, 3].map((k) => P.q[i * 4 + k]), n = w * w + x * x + y * y + z * z, s = 2 / n; return [1 - s * (y * y + z * z), s * (x * y - z * w), s * (x * z + y * w), P.p[i * 3], s * (x * y + z * w), 1 - s * (x * x + z * z), s * (y * z - x * w), P.p[i * 3 + 1], s * (x * z - y * w), s * (y * z + x * w), 1 - s * (x * x + y * y), P.p[i * 3 + 2]]; };
const put = (r, v) => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + r[3], r[4] * v[0] + r[5] * v[1] + r[6] * v[2] + r[7], r[8] * v[0] + r[9] * v[1] + r[10] * v[2] + r[11]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], long = (a) => Math.hypot(a[0], a[1], a[2]), far = (a, b) => long(sub(a, b)), one = (a) => { const l = long(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const same = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false; return true; };
/** A name for a set of arrays: the field names in order, each with its bytes. */
const nameOf = (o) => { const h = crypto.createHash("sha256"); for (const k of Object.keys(o).sort()) if (ArrayBuffer.isView(o[k])) { h.update(k); h.update(new Uint8Array(o[k].buffer, o[k].byteOffset, o[k].byteLength)); } return h.digest("hex"); };
const thirds = (A, v) => [A[v * 3], A[v * 3 + 1], A[v * 3 + 2]];
/** The triangles of some meshes as they lie in a pose, and for each mesh a ball that holds it. */
function lying(fly, P, meshes) {
    const at = new Float64Array(fly.pos.length), tri = [], balls = []; for (const m of meshes) {
        const r = rowsOf(P, m.bone), from = tri.length, lo = [9, 9, 9], hi = [-9, -9, -9]; for (let v = m.v0; v < m.v0 + m.verts; v++) { const p = put(r, thirds(fly.pos, v)); at.set(p, v * 3); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } } for (let i = m.i0; i < m.i0 + m.tris * 3; i++) tri.push(fly.index[i] * 3);
        balls.push({ from, to: tri.length, c: lo.map((x, k) => (x + hi[k]) / 2), r: far(lo, hi) / 2 + 1e-6 });
    } return { at, tri: Int32Array.from(tri), balls };
}
/** How far along a line from `p` the skin is hit, for each hit: Moeller and Trumbore's test, both sides of a triangle. */
function hits({ at, tri, balls }, p, d) {
    const out = []; for (const b of balls) { const m = sub(b.c, p), t = Math.max(0, dot(m, d)); if (dot(m, m) - 2 * t * dot(m, d) + t * t > b.r * b.r) continue; for (let i = b.from; i < b.to; i += 3) {
        const a = tri[i], b = tri[i + 1], c = tri[i + 2], e0 = at[b] - at[a], e1 = at[b + 1] - at[a + 1], e2 = at[b + 2] - at[a + 2], g0 = at[c] - at[a], g1 = at[c + 1] - at[a + 1], g2 = at[c + 2] - at[a + 2], h0 = d[1] * g2 - d[2] * g1, h1 = d[2] * g0 - d[0] * g2, h2 = d[0] * g1 - d[1] * g0, k = e0 * h0 + e1 * h1 + e2 * h2;
        if (Math.abs(k) < 1e-14) continue; const s0 = p[0] - at[a], s1 = p[1] - at[a + 1], s2 = p[2] - at[a + 2], u = (s0 * h0 + s1 * h1 + s2 * h2) / k; if (u < 0 || u > 1) continue; const q0 = s1 * e2 - s2 * e1, q1 = s2 * e0 - s0 * e2, q2 = s0 * e1 - s1 * e0, v = (d[0] * q0 + d[1] * q1 + d[2] * q2) / k; if (v < 0 || u + v > 1) continue;
        const t = (g0 * q0 + g1 * q1 + g2 * q2) / k; if (t > 1e-9) out.push(t);
    } } return out;
}
/** The distance from a point to the nearest place on a skin (on its triangles, not only their corners). */
function toSkin({ at, tri }, p) {
    let best = Infinity; for (let i = 0; i < tri.length; i += 3) {
        const A = [0, 1, 2].map((k) => at[tri[i] + k]), B = [0, 1, 2].map((k) => at[tri[i + 1] + k]), C = [0, 1, 2].map((k) => at[tri[i + 2] + k]); if (far(A, p) > best + 0.2) continue;
        const n = cross(sub(B, A), sub(C, A)), l = long(n); if (l > 1e-14) { const h = dot(sub(p, A), n) / l, foot = p.map((x, k) => x - h * n[k] / l); if ([[A, B], [B, C], [C, A]].every(([a, b]) => dot(cross(sub(b, a), sub(foot, a)), n) >= 0)) { best = Math.min(best, Math.abs(h)); continue; } }
        for (const [a, b] of [[A, B], [B, C], [C, A]]) { const e = sub(b, a), u = Math.max(0, Math.min(1, dot(sub(p, a), e) / (dot(e, e) || 1))); best = Math.min(best, far(p, a.map((x, k) => x + u * e[k]))); }
    } return best;
}
/** The point of a chain of points that is nearest to `p`. */
const nearest = (chain, p) => { let best = null, d = Infinity; for (let i = 0; i + 1 < chain.length; i++) { const e = sub(chain[i + 1], chain[i]), u = Math.max(0, Math.min(1, dot(sub(p, chain[i]), e) / (dot(e, e) || 1))), c = chain[i].map((x, k) => x + u * e[k]), l = far(c, p); if (l < d) { d = l; best = c; } } return best; };
/** How deep a point lies under a skin that runs round a middle line: 0 where the straight way out, from the nearest point of the line through `p`, meets no skin any more; else how far it is that way to the last skin (a plate has an inner wall,
 *  and a point far inside may lie close to one). */
const under = (skin, chain, p) => { const c = nearest(chain, p), l = far(c, p); if (l > 0.8) return 0; return Math.max(0, ...hits(skin, p, one(sub(p, c)))); };

const json = JSON.parse(text("vendor/flybody/fly.json")), binBuf = read("vendor/flybody/fly.bin"), fly = M.decodeFly(json, binBuf.buffer.slice(binBuf.byteOffset, binBuf.byteOffset + binBuf.length)), before = [JSON.stringify(json), nameOf(fly), JSON.stringify(fly.meshes)];
const him = H.maleOf(json, fly), rig = R.makeRig(json), his = R.makeRig(him.json), BELLY = fly.meshes.filter((m) => /^abdomen/.test(m.name)), OTHER = fly.meshes.filter((m) => !/^abdomen/.test(m.name)), plate = (m) => Number(m.name[8]);
const standing = R.placeBodies(rig, R.restAngles(rig)), hisStanding = R.placeBodies(his, R.restAngles(his)), midline = (r, P) => { const c = Array.from({ length: 7 }, (_, k) => thirds(P.p, r.index[k ? `abdomen_${k + 1}` : "abdomen"])); return c; };

// ========================================================================================================================================================================
sec("0. THE REGISTER AS COMMITTED, AND THE SHAPE OF THESE FILES");
{
    const doc = text("docs/fly-real-male.md"), k = doc.indexOf("\n## 6."), reg = k < 0 ? doc : doc.slice(0, k + 1), rows = [...reg.matchAll(/^\| (M[A-F]\d) \|.*\| (\d+) \|$/gm)];
    ok("the register (docs/fly-real-male.md, everything before a score section) is as it was committed before the code (sha-256), with its 20 rows", sha(Buffer.from(reg.replace(/\n+$/, "\n"))) === REGISTER && rows.length === 20, `${rows.length} rows, ${(rows.reduce((s, m) => s + Number(m[2]), 0) / 100).toFixed(2)} expected`);
    ok("his module and this gate are plain ASCII", [HIS, "tools/ship/flyRealMale-selfcheck.mjs"].every((f) => /^[\x00-\x7f]*$/.test(text(f))));
}

// ========================================================================================================================================================================
sec("1. SHE IS AS SHE WAS (MA1)");
const herSkin = M.buildSkin(json, fly), herWings = M.buildWings(json, fly), herHair = M.growBristles(json, fly);
{
    const now = { skin: nameOf(herSkin), wings: nameOf(herWings), "small bristles": nameOf(herHair), roughness: nameOf({ noise: M.noiseBlock() }) }, other = Object.keys(HER).filter((k) => now[k] !== HER[k]);
    ok("!! MA1 (a hard row): what the page hands to the graphics card for her, skin, wings, small bristles and roughness, is byte for byte what it was before this round (sha-256)", other.length === 0, wrong(other));
    const asked = { skin: nameOf(M.buildSkin(json, fly, { surface: undefined })), hair: nameOf(M.growBristles(json, fly, { extra: undefined })) }; ok("and it is so when they are asked for the way the page's worker asks", asked.skin === HER.skin && asked.hair === HER["small bristles"]);
    const moved = Object.entries(PIN).filter(([f, h]) => sha(read(f)) !== h).map(([f]) => f); ok("!! MA1 (a hard row): the two packed files and the seven files of today's fly are the bytes they were (sha-256)", moved.length === 0, wrong(moved));
}

// ========================================================================================================================================================================
sec("2. HE IS MADE FROM HER BY ONE RULE (MA2), AND ONLY HIS ABDOMEN HAS ANOTHER SHAPE (MA3)");
{
    const again = H.maleOf(json, fly), all = (x) => [JSON.stringify(x.json), nameOf(x.fly), JSON.stringify(x.extra)].join();
    ok("!! MA2 (a hard row): made twice he is the same to the last bit, and making him has changed nothing of hers", all(him) === all(again) && [JSON.stringify(json), nameOf(fly), JSON.stringify(fly.meshes)].join() === before.join() && him.fly.pos !== fly.pos && him.fly.nrm !== fly.nrm);
    const bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1"), NAMES = /\b(Date|performance|Math\s*\.\s*random|crypto|document|window|globalThis|navigator|fetch|XMLHttpRequest|setTimeout|setInterval|requestAnimationFrame|localStorage|process|require|Worker|postMessage|self)\b|\bimport\s*\(/;
    const asks = (s) => [...bare(s).matchAll(/\bimport\s*(?:[\w$*{}\s,]+?\bfrom\s*)?["']([^"']+)["']|\bexport\s*[\w$*{}\s,]+?\bfrom\s*["']([^"']+)["']|\bimport\s*\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1] || m[2] || m[3]), src = text(HIS);
    ok("!! MA2 (a hard row): his module names no clock, no random source, no page and no file, and imports only the skeleton and the skin", !NAMES.test(bare(src)) && bare(src).length > 2000 && asks(src).sort().join() === "./flyRealMesh.mjs,./flyRealRig.mjs", `${(bare(src).match(NAMES) || [""])[0]} ${asks(src).join(" ")}`.trim());
    ok("the scan sees such a name or import when it is there, and none in a comment", NAMES.test(bare("const t = performance.now();")) && NAMES.test(bare("x = Math.random()")) && !NAMES.test(bare("// a clock: performance.now()\nconst a = 1; /* document */")) && asks('import a from "@x"; import "node:fs"; // import "no"').join() === "@x,node:fs");

    const part = (A, m, w) => A.subarray(m.v0 * w, (m.v0 + m.verts) * w), kept = OTHER.filter((m) => same(part(him.fly.pos, m, 3), part(fly.pos, m, 3)) && same(part(him.fly.nrm, m, 3), part(fly.nrm, m, 3))), stayed = BELLY.map((m) => { let n = 0; for (let v = m.v0; v < m.v0 + m.verts; v++) if (same(thirds(him.fly.pos, v), thirds(fly.pos, v))) n++; return n / m.verts; });
    ok("MA3: every corner and every normal of all that is not his abdomen is hers to the last bit, and on his abdomen no plate is left as it was", kept.length === OTHER.length && OTHER.length === 70 && BELLY.length === 15 && stayed.every((x) => x < 0.01), `${kept.length} of ${OTHER.length} meshes kept, ${BELLY.length} made new`);
    ok("MA3: he has her 272,550 triangles in her order, on her corners, with her baked sky", him.fly.tris === 272550 && same(him.fly.index, fly.index) && same(him.fly.bone, fly.bone) && same(him.fly.sky, fly.sky) && same(him.fly.raw, fly.raw) && JSON.stringify(him.fly.meshes) === JSON.stringify(fly.meshes));
    const plain = (b) => ({ ...b, pos: 0 }), stirred = json.bodies.map((b, i) => [b, him.json.bodies[i]]).filter(([a, b]) => JSON.stringify(a.pos) !== JSON.stringify(b.pos)).map(([a]) => a.name);
    ok("only the six joints between his plates stand elsewhere, and every joint keeps its axis and its range", json.bodies.every((b, i) => JSON.stringify(plain(b)) === JSON.stringify(plain(him.json.bodies[i]))) && stirred.join() === "abdomen_2,abdomen_3,abdomen_4,abdomen_5,abdomen_6,abdomen_7", stirred.join(" "));
    const missed = stirred.map((n) => [n, far(thirds(hisStanding.p, his.index[n]), H.place(thirds(standing.p, rig.index[n])))]).filter(([, d]) => !(d < 1e-9)); ok("and each of the six stands where the map puts hers, as the corners of the plates do", missed.length === 0, wrong(missed.map(([n, d]) => `${n} is ${f4(d)} mm away`)));

    // the whole shape: how long, how wide, how blunt; and that the map nowhere turns the skin inside out
    const A = lying(fly, standing, BELLY), B = lying(him.fly, hisStanding, BELLY), back = one([-0.962, 0, -0.272]), look = ({ at, tri }) => { let near = 9, end = -9, wide = 0; for (const i of tri) { const p = [at[i], at[i + 1], at[i + 2]], t = dot(p, back); near = Math.min(near, t); end = Math.max(end, t); wide = Math.max(wide, Math.abs(p[1] + 0.004)); } let blunt = 0; for (const i of tri) if (dot([at[i], at[i + 1], at[i + 2]], back) > end - 0.1) blunt = Math.max(blunt, Math.abs(at[i + 1] + 0.004)); return { long: end - near, wide, blunt }; }, a = look(A), b = look(B);
    ok("his abdomen is about three quarters as long as hers and seven eighths as wide, before the size", b.long / a.long > 0.70 && b.long / a.long < 0.82 && b.wide / a.wide > 0.85 && b.wide / a.wide < 0.91, `${f3(b.long / a.long)} of ${f3(a.long)} mm long, ${f3(b.wide / a.wide)} of ${f3(2 * a.wide)} mm wide`);
    let last = A.tri[0], end = A.tri[0]; const reach = (S, i) => dot([S.at[i], S.at[i + 1], S.at[i + 2]], back), high = (S, i) => dot([S.at[i], S.at[i + 1], S.at[i + 2]], [-back[2], 0, back[0]].map((x) => -x)); for (const i of A.tri) { if (reach(A, i) > reach(A, last)) last = i; if (reach(B, i) > reach(B, end)) end = i; } const inside = reach(B, end) - reach(B, last), lower = high(B, end) - high(B, last);
    ok("and it ends round where hers ends in a point: a tenth of a millimetre before the end it is at least twice as wide, and her point has gone under, at least 0.05 mm before his end and 0.10 mm lower", b.blunt >= 2 * a.blunt && inside > 0.05 && lower > 0.10, `${f3(2 * b.blunt)} mm wide there against ${f3(2 * a.blunt)}; her point lies ${f3(inside)} mm before his end and ${f3(lower)} mm lower`);
    let turned = 0, least = Infinity; for (let i = 0; i < A.tri.length; i += 3) { const T = (S) => { const c = [0, 1, 2].map((k) => [S.at[S.tri[i + k]], S.at[S.tri[i + k] + 1], S.at[S.tri[i + k] + 2]]); return cross(sub(c[1], c[0]), sub(c[2], c[0])); }; const n0 = T(A), n1 = T(B); if (long(n0) < 1e-12) continue; least = Math.min(least, long(n1) / long(n0)); if (long(n1) === 0) turned++; }
    let folded = 0; for (const m of BELLY) { const r = rowsOf(standing, m.bone); for (let v = m.v0; v < m.v0 + m.verts; v += 3) { const p = put(r, thirds(fly.pos, v)), J = [0, 1, 2].map((k) => { const x = p.slice(), y = p.slice(); x[k] += 1e-4; y[k] -= 1e-4; return sub(H.place(x), H.place(y)).map((d) => d / 2e-4); }); if (!(dot(J[0], cross(J[1], J[2])) > 0.05)) folded++; } }
    ok("the map that makes it turns nothing inside out and squeezes nothing flat: at every third corner a small cube keeps its hand and more than a twentieth of its room", folded === 0 && turned === 0, `the most squeezed triangle keeps ${f3(least)} of its area`);
    REPORT.table("2: his abdomen beside hers, mm, before the size", ["what", "hers", "his"], [["length along its front axis", +f3(a.long), +f3(b.long)], ["width", +f3(2 * a.wide), +f3(2 * b.wide)], ["width 0.1 mm before the end", +f3(2 * a.blunt), +f3(2 * b.blunt)], ["her point before the end", 0, +f3(inside)], ["her point below the end", 0, +f3(lower)]]);
}

// ========================================================================================================================================================================
sec("3. THE PLATES STAY TOGETHER (MA4), AND THE LIGHT FALLS RIGHT ON THEM (MA5)");
{
    // two corners are neighbours when they lie on neighbouring plates and, on HER standing, the second is the nearest one of its plate and within 0.04 mm. The same pairs are looked at on him
    const A = lying(fly, standing, BELLY), pairs = [], CELL = 0.04;
    for (let k = 1; k <= 6; k++) {
        const near = BELLY.filter((m) => plate(m) === k + 1), grid = new Map(), code = (a, b, c) => `${a},${b},${c}`; for (const m of near) for (let v = m.v0; v < m.v0 + m.verts; v++) { const c = code(...thirds(A.at, v).map((x) => Math.floor(x / CELL))); if (!grid.has(c)) grid.set(c, []); grid.get(c).push([v, m.bone]); }
        for (const m of BELLY.filter((x) => plate(x) === k)) for (let v = m.v0; v < m.v0 + m.verts; v++) { const p = thirds(A.at, v), c = p.map((x) => Math.floor(x / CELL)); let best = CELL, who = null; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const [w, bone] of grid.get(code(c[0] + a, c[1] + b, c[2] + d)) || []) { const l = far(p, thirds(A.at, w)); if (l < best) { best = l; who = [v, m.bone, w, bone, k]; } } if (who) pairs.push(who); }
    }
    const own = rig.joints.map((j, i) => [j, i]).filter(([j]) => /^abdomen/.test(j.name)).map(([, i]) => i), poses = [["straight", []], ["every joint at its lower end", own.map((i) => [i, "lo"])], ["every joint at its upper end", own.map((i) => [i, "hi"])], ...own.flatMap((i) => ["lo", "hi"].map((e) => [`${rig.joints[i].name} at its ${e === "lo" ? "lower" : "upper"} end`, [[i, e]]]))], per = new Map();
    let most = -9, where = "", hersMost = 0, hisMost = 0;
    for (const [name, set] of poses) {
        const q = R.restAngles(rig); for (const [i, e] of set) q[i] = rig.joints[i][e]; const P = R.placeBodies(rig, q), Q = R.placeBodies(his, q), ra = new Map(), rb = new Map(); for (const m of BELLY) { ra.set(m.bone, rowsOf(P, m.bone)); rb.set(m.bone, rowsOf(Q, m.bone)); } let top = -9;
        for (const [v, i, w, j, k] of pairs) { const a = far(put(ra.get(i), thirds(fly.pos, v)), put(ra.get(j), thirds(fly.pos, w))), b = far(put(rb.get(i), thirds(him.fly.pos, v)), put(rb.get(j), thirds(him.fly.pos, w))); hersMost = Math.max(hersMost, a); hisMost = Math.max(hisMost, b); if (b - a > top) top = b - a; if (b - a > most) { most = b - a; where = `plates ${k} and ${k + 1}, ${name}`; } } per.set(name, top);
    }
    ok("MA4: no plate comes apart: with the abdomen straight, with all fourteen joints at either end of their range and with each alone at either end, no two neighbouring points on neighbouring plates are more than 0.02 mm further apart than on her", poses.length === 31 && own.length === 14 && pairs.length > 1500 && [1, 2, 3, 4, 5, 6].every((k) => pairs.filter((p) => p[4] === k).length > 100) && most <= 0.02, `${pairs.length} pairs in ${poses.length} postures, at most ${f4(most)} mm: ${where}; the widest gap between two of them is ${f4(hersMost)} mm on her and ${f4(hisMost)} on him`);
    REPORT.table("MA4: how much further apart than on her, mm", ["posture", "at most"], [...per].map(([n, x]) => [n, +f4(x)]));

    // the normal of a corner against the triangles that meet there, weighted by their size
    const angles = (F) => {
        const sum = new Float64Array(F.pos.length); for (const m of BELLY) for (let i = m.i0; i < m.i0 + m.tris * 3; i += 3) { const v = [0, 1, 2].map((k) => F.index[i + k]), c = v.map((x) => thirds(F.pos, x)), n = cross(sub(c[1], c[0]), sub(c[2], c[0])); for (const x of v) for (let k = 0; k < 3; k++) sum[x * 3 + k] += n[k]; }
        const out = []; for (const m of BELLY) for (let v = m.v0; v < m.v0 + m.verts; v++) { const n = thirds(sum, v); if (long(n) > 1e-13) out.push(Math.acos(Math.max(-1, Math.min(1, dot(one(n), one(thirds(F.nrm, v)))))) * 57.29577951308232); } out.sort((x, y) => x - y); return { mean: out.reduce((s, x) => s + x, 0) / out.length, late: out[Math.floor(out.length * 0.99)], n: out.length };
    }, a = angles(fly), b = angles(him.fly);
    ok("MA5: the normals of his abdomen are as close to his own triangles as hers are to hers: the mean angle at most 1 degree more, the 99th percentile at most 5 degrees more", a.n > 5000 && b.n > 5000 && b.mean - a.mean <= 1 && b.late - a.late <= 5, `mean ${f2(b.mean)} degrees against ${f2(a.mean)}, 99th percentile ${f2(b.late)} against ${f2(a.late)}`);
    let odd = 0; for (const m of BELLY) for (let v = m.v0; v < m.v0 + m.verts; v++) if (Math.abs(long(thirds(him.fly.nrm, v)) - 1) > 1e-5) odd++; ok("and every one of them is one long", odd === 0, odd ? `${odd} are not` : "");
    REPORT.table("MA5: from a corner's normal to its own triangles, degrees", ["fly", "mean", "99th percentile"], [["hers", +f2(a.mean), +f2(a.late)], ["his", +f2(b.mean), +f2(b.late)]]);
}

// ========================================================================================================================================================================
sec("4. THE COMBS (MA6)");
const hisSkin = M.buildSkin(him.json, him.fly, { surface: him.surface }), hisWings = M.buildWings(him.json, him.fly), hisHair = M.growBristles(him.json, him.fly, { extra: him.extra });
{
    const per = hisHair.n / hisHair.hairs, bald = M.growBristles(him.json, him.fly), first = bald.hairs * per, teeth = []; for (let h = bald.hairs; h < hisHair.hairs; h++) teeth.push({ bone: hisHair.meta[h * per * 4], v: h * per });
    const feet = ["tarsus_T1_left", "tarsus_T1_right"], count = feet.map((n) => teeth.filter((t) => t.bone === rig.index[n]).length);
    ok("MA6: ten teeth on each front leg and nowhere else; every other small bristle is one that grows on him without them", teeth.length === 20 && count.join() === "10,10" && bald.hairs === herHair.hairs && same(hisHair.position.subarray(0, first * 3), bald.position), `${hisHair.hairs} bristles, ${teeth.length} of them teeth: ${count.join(" and ")}`);
    const SIDES = 4, RINGS = per / SIDES, ring = (t, r) => { const c = [0, 0, 0]; for (let s = 0; s < SIDES; s++) for (let k = 0; k < 3; k++) c[k] += hisHair.position[(t.v + r * SIDES + s) * 3 + k] / SIDES; return c; }, thick = (t, r) => far(ring(t, r), thirds(hisHair.position, t.v + r * SIDES));
    let odd = 0; for (const t of teeth) for (let i = t.v * 3; i < (t.v + per) * 3; i++) if (!Number.isFinite(hisHair.position[i])) odd++;
    ok("every number of the teeth is a number", odd === 0 && teeth.length > 0, odd ? `${odd} are not` : "");
    const seen = odd ? [] : teeth.map((t) => {
        const m = fly.meshes.find((x) => x.bone === t.bone && /^tarsus_T1_1_/.test(x.name)), skin = lying(him.fly, hisStanding, [m]), r = rowsOf(hisStanding, t.bone), ends = [m.lo[1], m.lo[1] + m.size[1]], end = Math.abs(ends[1]) > Math.abs(ends[0]) ? ends[1] : ends[0], root = ring(t, 0), p = put(r, root), chain = [put(r, [m.lo[0] + m.size[0] / 2, 0, m.lo[2] + m.size[2] / 2]), put(r, [m.lo[0] + m.size[0] / 2, end, m.lo[2] + m.size[2] / 2])], out = one(sub(p, nearest(chain, p))), tip = put(r, ring(t, RINGS - 1));
        let deep = 0, low = 9; for (let k = 1; k < RINGS; k++) { const q = put(r, ring(t, k)); deep = Math.max(deep, under(skin, chain, q)); low = Math.min(low, q[2] - thick(t, k)); } const leg = one(sub(chain[1], chain[0])), way = one(sub(tip, p));
        return { rooted: toSkin(skin, p), far: root[1] / end, front: out[0], lower: -out[2], down: p[2] - tip[2], deep, low: low + X.makePoser(his).stand.height, long: far(p, tip), blunt: thick(t, RINGS - 2) / thick(t, 0), along: dot(way, leg) };
    }), worst = (f) => Math.max(...seen.map(f)), least = (f) => Math.min(...seen.map(f));
    ok("MA6: they are rooted within 0.01 mm of the skin of the first foot piece, on its far half", seen.length === teeth.length && worst((s) => s.rooted) <= 0.01 && least((s) => s.far) >= 0.5 && worst((s) => s.far) <= 1, `at most ${f4(worst((s) => s.rooted))} mm from the skin, ${f2(least((s) => s.far))} to ${f2(worst((s) => s.far))} of the way`);
    ok("MA6: they stand on its front lower side when he stands: the skin they grow out of faces forward and down, and their ends are lower than their roots", least((s) => s.front) > 0.2 && least((s) => s.lower) > 0.05 && least((s) => s.down) > 0.01, `${f2(least((s) => s.front))} to ${f2(worst((s) => s.front))} forward, ${f2(least((s) => s.lower))} to ${f2(worst((s) => s.lower))} down, the ends ${f3(least((s) => s.down))} to ${f3(worst((s) => s.down))} mm lower`);
    ok("MA6: none reaches into the leg or the ground", worst((s) => s.deep) === 0 && least((s) => s.low) > 0, `${f3(worst((s) => s.deep))} mm into the leg; the lowest is ${f3(least((s) => s.low))} mm above the ground`);
    const gaps = feet.flatMap((n) => { const l = teeth.map((t, i) => [t, seen[i]]).filter(([t]) => t.bone === rig.index[n]).map(([t]) => ring(t, 0)); return l.slice(1).map((p, i) => far(p, l[i])); }); ok("they stand in an even row and are blunt, as long as a small bristle and thicker", Math.max(...gaps) / Math.min(...gaps) < 1.1 && least((s) => s.blunt) > 0.5 && thick({ v: 0 }, RINGS - 2) / thick({ v: 0 }, 0) < 0.5 && seen.every((s) => s.long > 0.035 && s.long < 0.06), `${f4(Math.min(...gaps))} to ${f4(Math.max(...gaps))} mm apart, ${f3(least((s) => s.long))} mm long`);
    REPORT.table("MA6: the combs", ["what", "least", "most"], [["from the skin mm", +f4(least((s) => s.rooted)), +f4(worst((s) => s.rooted))], ["along the piece, 1 at its far end", +f3(least((s) => s.far)), +f3(worst((s) => s.far))], ["above the ground mm", +f3(least((s) => s.low)), +f3(worst((s) => s.low))]]);
}

// ========================================================================================================================================================================
sec("5. HE MOVES AS SHE DOES (MB1)");
const poser = X.makePoser(rig), his_ = X.makePoser(his), GAITS = [0.5, 1, 1.7, 2.3, 3], P = { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) }, Q = { p: new Float64Array(rig.n * 3), q: new Float64Array(rig.n * 4) };
{
    const shared = rig.bodies.map((b, i) => [b.name, i]).filter(([n]) => !/^abdomen_/.test(n)).map(([, i]) => i), differ = [], beats = []; let n = 0;
    for (const st of X.STATES) for (let k = 0; k < 2000; k++) {
        const t = (k + 0.37) * 20 / 2000, o = { seed: k % 10, gait: st === "walk" ? GAITS[k % 5] : 1 }, a = poser.poseOf(st, t, o), b = his_.poseOf(st, t, o); n++; let good = same(a.q, b.q) && same(a.root.p, b.root.p) && same(a.root.q, b.root.q) && Object.is(a.slide, b.slide) && JSON.stringify(a.feet) === JSON.stringify(b.feet) && a.beats.length === b.beats.length && a.beats.every((x, i) => same(x, b.beats[i]));
        if (k % 4 === 0) { R.placeBodies(rig, a.q, a.root, P); R.placeBodies(his, b.q, b.root, Q); for (const i of shared) for (let j = 0; j < 3; j++) if (!Object.is(P.p[i * 3 + j], Q.p[i * 3 + j])) good = false; for (const i of shared) for (let j = 0; j < 4; j++) if (!Object.is(P.q[i * 4 + j], Q.q[i * 4 + j])) good = false; } if (!good) differ.push(`${st} at ${f2(t)} s`); beats.push(a.beats.length);
    }
    ok("!! MB1 (a hard row): in the nine states at 2,000 times each he has her angles, her places and her wing beats to the last bit (and at every fourth of them every body but the plates of the abdomen stands where hers does)", X.STATES.length === 9 && n === 18000 && differ.length === 0 && Math.max(...beats) > 1, wrong(differ) || `${n} poses, ${shared.length} bodies`);
}

// ========================================================================================================================================================================
sec("6. HIS FEET, THE GROUND AND HIS LEGS (MB2, MB3)");
{
    const legs = R.LEGS.map((l) => R.legOf(his, l)), SWING = 0.35, STANDS = ["rest", "groom", "walk", "feed", "freeze", "sing"], row = (rows, i) => rows.subarray(i * 12, i * 12 + 12), foot = (parts, i) => put(row(parts.rows, legs[i].foot.body), legs[i].foot.point), table = [];
    const PLACE = (() => { const parts = his_.partsOf(his_.poseOf("freeze", 0)); return legs.map((_, i) => foot(parts, i)); })(), first = his_.poseOf("freeze", 0).feet, wings = his.bodies.map((b, i) => (/^wing/.test(b.name) ? i : -1)).filter((i) => i >= 0);
    for (const st of STANDS) {
        let off = 0, n = 0, low = 9, lowAt = ""; for (let k = 0; k < 2000; k++) { const t = (k + 0.5) * 20 / 2000, o = { seed: k % 10, gait: st === "walk" ? GAITS[k % 5] : 1 }, p = his_.poseOf(st, t, o), parts = his_.partsOf(p); for (let i = 0; i < 6; i++) { const g = p.feet[i], stance = st === "walk" ? stepPhase(R.LEGS[i], t, o.gait) >= SWING : g && first[i] && Math.hypot(g[0] - first[i][0], g[1] - first[i][1], g[2] - first[i][2]) < 1e-9; if (!stance) continue; n++; off = Math.max(off, Math.abs(foot(parts, i)[2])); } }
        for (let k = 0; k < 40; k++) { const u = (k * 0.6180339887 + 0.13) % 1, t = 20 * u, p = his_.poseOf(st, t, { seed: k % 10, gait: st === "walk" ? GAITS[k % 5] : 1 }), parts = his_.partsOf(p); for (const m of him.fly.meshes) { if (wings.includes(m.bone)) continue; const r = row(parts.rows, m.bone), A = him.fly.pos; for (let v = m.v0 * 3, e = v + m.verts * 3; v < e; v += 3) { const z = r[8] * A[v] + r[9] * A[v + 1] + r[10] * A[v + 2] + r[11]; if (z < low) { low = z; lowAt = `${m.name} at ${f2(t)} s`; } } } }
        table.push([st, n, off, low, lowAt]); console.log(`    ${st.padEnd(8)} standing feet ${String(n).padStart(6)}, at most ${f4(off)} mm off the ground   lowest corner ${f4(low)} mm (${lowAt})`);
    }
    ok("MB2: in the states that stand on the ground every standing foot is within 0.02 mm of it, measured on what is handed to the card", table.every((r) => r[1] > 6000 && r[2] <= 0.02), `at most ${f4(Math.max(...table.map((r) => r[2])))} mm`);
    ok("MB2: and no corner of him is more than 0.03 mm under it", table.every((r) => r[3] >= -0.03), `the lowest is at ${f4(Math.min(...table.map((r) => r[3])))} mm`);
    const slips = []; for (const gait of [0.5, 0.75, 1, 1.5, 2, 2.5, 3]) { const N = 480, at = [], phase = [], gone = []; for (let k = 0; k < N; k++) { const t = k / 60 + 0.003, parts = his_.partsOf(his_.poseOf("walk", t, { gait })); at.push(legs.map((_, i) => foot(parts, i))); phase.push(R.LEGS.map((l) => stepPhase(l, t, gait))); gone.push(parts.slide); } let worst = 0, n = 0; for (let k = 1; k < N; k++) for (let i = 0; i < 6; i++) { if (phase[k][i] < SWING || phase[k - 1][i] < SWING || phase[k][i] < phase[k - 1][i]) continue; const g = gone[k] - gone[k - 1]; worst = Math.max(worst, Math.hypot(at[k][i][0] - at[k - 1][i][0] + g, at[k][i][1] - at[k - 1][i][1]) / g); n++; } slips.push([gait, 100 * worst, n, (gone[N - 1] - gone[0]) / ((N - 1) / 60)]); }
    ok("MB2: in a walk no standing foot slips by more than 2 percent of the ground's speed, at gaits 0.5 to 3", slips.every((r) => r[1] <= 2 && r[2] > 500 && r[3] > 0), `worst ${f2(Math.max(...slips.map((r) => r[1])))} percent`);
    const k = H.SIZE, a = poser.partsOf(poser.poseOf("walk", 1.3)), hers = { slide: a.slide, middle: a.middle.slice(), balls: a.balls.map((b) => b.slice()), feet: R.LEGS.map((l) => R.legOf(rig, l)).map((L) => put(a.rows.subarray(L.foot.body * 12, L.foot.body * 12 + 12), L.foot.point)) }, b = his_.partsOf(his_.poseOf("walk", 1.3)), close = (x, y) => Math.abs(x - y) < 2e-6;
    ok("he is drawn at 0.87 of her size: his feet, the ground under him and the places the light is taken from", k === 0.87 && his.size === k && rig.size === 1 && close(b.slide, k * hers.slide) && b.middle.every((x, i) => close(x, k * hers.middle[i])) && legs.every((_, i) => foot(b, i).every((x, j) => close(x, k * hers.feet[i][j]))) && PLACE.every((p) => Math.abs(p[2]) < 0.02));
    // the soft shadow is thrown by six balls: the head's and the thorax's two are hers at his size, the abdomen's three stand on his own plates
    const own = ["abdomen_2", "abdomen_4", "abdomen_6"].map((n) => thirds(his_.partsOf(his_.poseOf("walk", 1.3)).places.p, his.index[n]).map((x) => k * x)); ok("and so are the balls that throw his shadow: three as hers, and three on the plates of his own abdomen", b.balls.length === 6 && b.balls.every((s, i) => close(s[3], k * hers.balls[i][3])) && [0, 1, 2].every((i) => [0, 1, 2].every((j) => close(b.balls[i][j], k * hers.balls[i][j]))) && own.every((p, i) => p.every((x, j) => close(b.balls[3 + i][j], x))) && far(b.balls[5], hers.balls[5].map((x) => k * x)) > 0.05);

    // the legs against the skin of his abdomen
    const along = (S) => legs.flatMap((L, i) => { const c = [...L.bodies.map((b) => thirds(S.p, b)), put(rowsOf(S, L.foot.body), L.foot.point)], out = []; for (let j = 0; j + 1 < c.length; j++) for (let n = 0; n < 8; n++) out.push([i, j * 8 + n, c[j].map((x, q) => x + (c[j + 1][q] - x) * n / 8)]); out.push([i, (c.length - 1) * 8, c[c.length - 1]]); return out; });
    const deepest = (who, F, r, poses) => { const out = new Map(); for (const st of X.STATES) { let deep = 0, at = "", tried = 0; for (let j = 0; j < 40; j++) { const u = (j * 0.6180339887 + 0.13) % 1, t = st === "takeoff" ? 1.2 * u : 20 * u, p = poses.poseOf(st, t, { seed: j % 10, gait: st === "walk" ? GAITS[j % 5] : 1 }), S = R.placeBodies(r, p.q, p.root), skin = lying(F, S, BELLY), chain = midline(r, S); for (const [i, n, x] of along(S)) { if (far(nearest(chain, x), x) > 0.8) continue; tried++; const d = under(skin, chain, x); if (d > deep) { deep = d; at = `${R.LEGS[i]} point ${n} at ${f2(t)} s`; } } } out.set(st, { deep, at, tried }); } return out; };
    const d = deepest("his", him.fly, his, his_); for (const [st, x] of d) console.log(`    ${st.padEnd(8)} ${String(x.tried).padStart(5)} points of a leg near his abdomen, the deepest ${f4(x.deep)} mm under its skin${x.at ? `: ${x.at}` : ""}`);
    ok("MB3: nothing goes through him: in all nine states, 40 times each, no point along a leg's bones is more than 0.03 mm inside the real skin of his abdomen", d.size === 9 && [...d.values()].every((x) => x.deep <= 0.03) && [...d.values()].reduce((s, x) => s + x.tried, 0) > 2000, `the deepest is ${f4(Math.max(...[...d.values()].map((x) => x.deep)))} mm`);
    { const S = hisStanding, skin = lying(him.fly, S, BELLY), chain = midline(his, S), m = chain[3], out = [m[0], m[1] + 1.0, m[2]], inside = [m[0], m[1] + 0.2, m[2]]; let wide = 0; for (const i of skin.tri) if (Math.abs(skin.at[i] - m[0]) < 0.03 && Math.abs(skin.at[i + 2] - m[2]) < 0.05) wide = Math.max(wide, skin.at[i + 1] - m[1]);
      ok("the test for it sees a point that is inside and says how deep, and nothing in one that is beside him", wide > 0.3 && Math.abs(under(skin, chain, inside) - (wide - 0.2)) < 0.02 && under(skin, chain, [m[0], m[1] + 0.6, m[2]]) === 0 && under(skin, chain, out) === 0, `${f3(under(skin, chain, inside))} mm under a skin that is ${f3(wide)} mm from the middle, 0.2 mm out`); }
    REPORT.table("MB2 and MB3, mm", ["state", "standing feet off the ground, at most", "lowest corner", "deepest leg point under the abdomen's skin"], X.STATES.map((st) => { const r = table.find((x) => x[0] === st); return [st, r ? +f4(r[2]) : null, r ? +f4(r[3]) : null, +f4(d.get(st).deep)]; }));
}

// ========================================================================================================================================================================
sec("7. WHAT IS HANDED TO THE GRAPHICS CARD, THE CAMERA, HIS WORDS AND HIS ENTRY IN THE SWITCH");
{
    const finite = (o) => { for (const A of Object.values(o)) if (ArrayBuffer.isView(A)) for (let i = 0; i < A.length; i++) if (!Number.isFinite(A[i])) return false; return true; }, parts = [["skin", hisSkin, herSkin], ["wings", hisWings, herWings], ["small bristles", hisHair, herHair]];
    ok("every number handed over for him is a number, and every triangle is drawn once: her 272,550 and the bristles", parts.every(([, a]) => finite(a)) && hisSkin.tris + hisWings.tris === 272550 && same(hisSkin.index, herSkin.index) && same(hisWings.index, herWings.index), wrong(parts.filter(([, a]) => !finite(a)).map(([n]) => n)));
    const all = (k) => parts.reduce((s, p) => s + p[k].tris, 0), more = all(1) / all(2) - 1; ok("MC5, the half that needs no page: at most 0.5 percent more triangles than she has", more >= 0 && more <= 0.005, `${all(1)} against ${all(2)}, ${(100 * more).toFixed(3)} percent more`);
    // colours: what is dark on him and not on her, and that nothing else has another colour
    const solid = fly.meshes.filter((m) => !/^wing/.test(m.body)), of = solid.flatMap((m) => Array(m.verts).fill(m.name)); let at0 = 0, listed = of.length === herSkin.n && of.length === hisSkin.n; for (const m of solid) { if (!same(thirds(herSkin.position, at0), thirds(fly.pos, m.v0)) || herSkin.meta[at0 * 4] !== m.bone) listed = false; at0 += m.verts; }
    ok("the solid skin lists her meshes one after another, corner by corner, which is how this gate tells the plates apart", listed && of.includes("abdomen_5"));
    const light = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, dim = (light(...M.COLOURS.band) + 0.06 * (light(...M.COLOURS.abdomen) - light(...M.COLOURS.band))) * 65535, share = (o, name) => { let n = 0, dark = 0; for (let v = 0; v < o.n; v++) if (of[v] === name) { n++; if (light(o.paint[v * 4], o.paint[v * 4 + 1], o.paint[v * 4 + 2]) <= dim) dark++; } return dark / n; }, five = ["abdomen_5", "abdomen_6"].map((n) => [n, share(herSkin, n), share(hisSkin, n)]);
    let other = 0; for (let v = 0; v < of.length; v++) if (!/^abdomen_([56]$|[78])/.test(of[v])) for (let j = 0; j < 4; j++) if (herSkin.paint[v * 4 + j] !== hisSkin.paint[v * 4 + j] || herSkin.shine[v * 4 + j] !== hisSkin.shine[v * 4 + j]) other++;
    ok("his fifth and sixth back plates are dark all over, where hers have a dark band and are light in front of it; but for these and what lies behind them he has her colours", five.every(([, a, b]) => b === 1 && a > 0.2 && a < 0.8) && other === 0, five.map(([n, a, b]) => `${n}: ${(100 * a).toFixed(0)} percent dark on her, ${(100 * b).toFixed(0)} on him`).join("; "));
    const h = cameraOf(VIEWS.whole, 1.6, 0), m = cameraOf(VIEWS.whole, 1.6, 0, H.SIZE), u = cameraOf(VIEWS.panel, 1.6, 1, H.SIZE), w = cameraOf(VIEWS.panel, 1.6, 0, H.SIZE); ok("the camera looks at the same spot of his body, from as far away and with the same opening, so he looks smaller; and it goes up with him when he flies", m.fov === h.fov && m.at.every((x, i) => Math.abs(x - H.SIZE * h.at[i]) < 1e-12) && Math.abs(far(m.eye, m.at) - far(h.eye, h.at)) < 1e-9 && Math.abs(u.at[2] - w.at[2] - VIEWS.panel.follow) < 1e-9 && same(cameraOf(VIEWS.whole, 1.6, 0, 1).eye, h.eye));
    const words = WORDS.ABOUT_HIM.join(" "); ok("the page says of him that he is made from her by a rule because no body of a male was found, what of him is published, what is by eye, and whose song it is", /made from her by rule/.test(words) && /no published body of a male was found/.test(words) && new RegExp(`${H.SIZE} of her size`).test(words) && /1\.15 times/.test(words) && /David et al/.test(words) && /is published\./.test(words) && /chosen by eye/.test(words) && /has her shape/.test(words) && /male's courtship song/.test(words) && WORDS.FLY_WORDS.female === "female" && WORDS.FLY_WORDS.male === "male" && /^[\x00-\x7f]*$/.test(words));
    const ids = MODES.map((x) => x.id), i = ids.indexOf("flyrealmale"), e = MODES[i] || {}; ok("MC4, the half that needs no page: the switch has `flyrealmale` once, right after `flyreal`, and its last three choices are the ones that were asked for", i > 0 && ids[i - 1] === "flyreal" && ids.filter((x) => x === "flyrealmale").length === 1 && ids.slice(-3).join() === "stage3d,gauges3000,blobgpu", ids.join(","));
    const s = MODES.find((x) => x.id === "flyreal"); ok("his entry is hers with him asked for: the same page, the same packed model, and today's painted fly where that is missing; it says that he is a male", e.kind === "frame" && e.src === `${s.src}&fly=male` && e.needs === s.needs && e.otherwise && e.otherwise.src === s.otherwise.src && e.otherwise.needs === s.otherwise.needs && /painted/.test(e.otherwise.title) && /\bmale\b/.test(e.title) && e.label !== s.label && MODES.filter((x) => x.label === e.label).length === 1);
}

const secs = (performance.now() - t0) / 1000;
REPORT.write();
console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${secs.toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
