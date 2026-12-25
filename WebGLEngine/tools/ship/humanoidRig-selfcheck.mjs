// WebGLEngine/tools/ship/humanoidRig-selfcheck.mjs -- 2026-12-23
//
// The gate for giving a skeleton to a model that has none: rig/humanoidFit.mjs (where the joints are), rig/glbRig.mjs (the file) and rig-avatar.html.
// THE ANSWER IS KNOWN: vendor/emotes's figure is posed, its skeleton is thrown away, and what is found is measured against what was thrown away.
// Run: node tools/ship/humanoidRig-selfcheck.mjs (about 20 s; one headless page).
// Broken on copies 2026-12-23, each caught: back to front, left for right, arms not corrected, a skirt taken for an arm, a gap that costs nothing, a mirrored part
// inside out, compressed files read anyway, saved but not starred.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../../vendor/three/three.module.js";
import { fitHumanoid, BONES } from "../../rig/humanoidFit.mjs";
import { rigGlb, stripRig, openGlb, closeGlb } from "../../rig/glbRig.mjs";
import { CLIPS } from "../../rig/stickRig.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, file = (f) => new Uint8Array(fs.readFileSync(path.join(ENG, f))); let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
/** A GLB posed by a clip at u (0..1), read with nothing of the code under test but openGlb: { pos, idx, at: joint name -> place }. */
function posed(bytes, clip = null, u = 0, yaw = 0) {
    const { json: j, bin } = openGlb(bytes), K = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, C = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
    const acc = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = K[a.componentType], n = C[a.type], w = T.BYTES_PER_ELEMENT, st = v.byteStride || n * w, o = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Float64Array(a.count * n), f = a.normalized ? (w === 1 ? 255 : 65535) : 1; for (let k = 0; k < a.count; k++) out.set(Array.from(new T(bin.slice(o + k * st, o + k * st + n * w).buffer), (x) => x / f), k * n); return out; };
    const N = j.nodes.map((x) => ({ t: x.translation || [0, 0, 0], r: x.rotation || [0, 0, 0, 1], s: x.scale || [1, 1, 1] })), W = [], kids = new Set(j.nodes.flatMap((x) => x.children || []));
    if (clip) for (const a = j.animations.find((x) => x.name === clip), c = null; ;) { for (const ch of a.channels) { const s = a.samplers[ch.sampler], t = acc(s.input), v = acc(s.output), w = v.length / t.length, time = t.at(-1) * u; let k = 0; while (k < t.length - 1 && t[k + 1] <= time + 1e-6) k++; N[ch.target.node][{ rotation: "r", translation: "t", scale: "s" }[ch.target.path]] = [...v.slice(k * w, k * w + w)]; } break; }
    const go = (i, up) => { const n = N[i]; W[i] = up.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...n.t), new THREE.Quaternion(...n.r), new THREE.Vector3(...n.s))); (j.nodes[i].children || []).forEach((k) => go(k, W[i])); }; j.nodes.forEach((_, i) => { if (!kids.has(i)) go(i, new THREE.Matrix4().makeRotationY(yaw)); });
    const pos = [], idx = []; j.nodes.forEach((x, i) => { if (x.mesh === undefined) return; const sk = j.skins[x.skin], ib = acc(sk.inverseBindMatrices), M = sk.joints.map((k, q) => W[k].clone().multiply(new THREE.Matrix4().fromArray([...ib.slice(16 * q, 16 * q + 16)])));
        for (const p of j.meshes[x.mesh].primitives) { const P = acc(p.attributes.POSITION), Jt = acc(p.attributes.JOINTS_0), w = acc(p.attributes.WEIGHTS_0), base = pos.length / 3, v = new THREE.Vector3(), o = new THREE.Vector3(); for (let k = 0; k < P.length / 3; k++) { o.set(0, 0, 0); for (let q = 0; q < 4; q++) if (w[4 * k + q]) o.addScaledVector(v.set(P[3 * k], P[3 * k + 1], P[3 * k + 2]).applyMatrix4(M[Jt[4 * k + q]]), w[4 * k + q]); pos.push(o.x, o.y, o.z); } for (const q of acc(p.indices)) idx.push(base + q); } });
    return { pos, idx, at: Object.fromEntries(j.nodes.map((x, i) => [x.name, new THREE.Vector3().setFromMatrixPosition(W[i]).toArray()])) };
}
const TRUE = { head: "neck_01", hips: "pelvis", "upperArm.L": "upperarm_l", "foreArm.L": "lowerarm_l", "hand.L": "hand_l", "upperArm.R": "upperarm_r", "foreArm.R": "lowerarm_r", "hand.R": "hand_r", "thigh.L": "thigh_l", "shin.L": "calf_l", "thigh.R": "thigh_r", "shin.R": "calf_r" };
const PERSON = file("vendor/emotes/pack/Emotes.glb"), turnBack = (f, p) => { const [x, z] = [p[0] - f.shift[0], p[2] - f.shift[2]], [X, Z] = [[x, z], [-z, x], [-x, -z], [z, -x]][f.turn]; return [X, p[1] - f.shift[1], Z]; };
const worst = (m, f) => Object.entries(TRUE).map(([k, n]) => [k, (100 * Math.hypot(...turnBack(f, m.at[n]).map((v, i) => v - f.joints[k][i]))) / f.height]).sort((a, b) => b[1] - a[1])[0];
{
    // measured 2026-12-23: worst joint 2.8 % of the height with the arms out, 4.0 % with them hanging
    const tee = posed(PERSON), a = fitHumanoid(tee.pos, tee.idx), wa = a.ok && worst(tee, a); ok("!! arms out: every joint within 4 % of the height of the one thrown away", a.ok && wa[1] < 4, J(wa || a.why));
    const down = posed(PERSON, "MatchPoint", 0, Math.PI / 2), b = fitHumanoid(down.pos, down.idx), wb = b.ok && worst(down, b); ok("!! arms hanging, and the model turned a quarter round: within 5 %", b.ok && wb[1] < 5, J(wb || b.why));
    ok("!! which way it looks is worked out from its feet, so its left is its left", a.facing === "+x" && b.facing === "-z" && a.sure && b.sure && a.joints["hand.L"][0] > 0.3 * a.height, J([a.facing, b.facing]));
    const n = a.joint.length / 4, sums = Array.from({ length: n }, (_, v) => a.weight[4 * v] + a.weight[4 * v + 1] + a.weight[4 * v + 2] + a.weight[4 * v + 3]); ok("every point's four weights add to one", sums.every((s) => Math.abs(s - 1) < 1e-5));
    const no = (p, i) => fitHumanoid(p, i).why || "", lying = tee.pos.map((v, k, p) => (k % 3 === 1 ? p[k - 1] : k % 3 === 0 ? p[k + 1] : v)), box = new THREE.BoxGeometry(1, 2, 0.5, 6, 6, 6), ball = new THREE.CapsuleGeometry(0.3, 1.4, 8, 16);
    ok("!! what is not a standing figure is refused with a reason: lying down, a box, a post, nothing", /wider/.test(no(lying, tee.idx)) && !!no(box.attributes.position.array, box.index.array) && !!no(ball.attributes.position.array, ball.index.array) && !!no([], []), J([no(lying, tee.idx), no(box.attributes.position.array, box.index.array), no(ball.attributes.position.array, ball.index.array)]));
}
{
    const bare = stripRig(PERSON), r = rigGlb(bare), again = rigGlb(bare); ok("!! the person without a skeleton goes in and comes out with one, the same bytes each time", r.ok && !openGlb(bare).json.skins && Buffer.compare(Buffer.from(r.bytes), Buffer.from(again.bytes)) === 0, r.ok ? r.bytes.length + " bytes" : r.why);
    const { json: j } = openGlb(r.bytes), old = openGlb(PERSON).json; ok("it has fourteen joints, the stick figures' eight clips, and its materials as they were", j.skins[0].joints.length === BONES.length && J(j.animations.map((a) => a.name)) === J(Object.keys(CLIPS)) && J(j.materials) === J(old.materials));
    const rest = posed(r.bytes), H = r.fit.height, src = r.fit.positions; let off = 0; rest.pos.forEach((v, i) => { off = Math.max(off, Math.abs(v - src[i])); }); ok("!! with no clip playing it is the shape it was", off < 1e-4 * H, off.toExponential(1));
    const y = (p, k) => p.at[k][1] / H, idle = posed(r.bytes, "Idle", 0), wave = posed(r.bytes, "Wave", 0.4), cheer = posed(r.bytes, "Cheer", 0.375);
    ok("!! it was modelled with its arms out, and in Idle they hang", y(rest, "hand.L") > 0.75 && y(idle, "hand.L") < 0.58 && y(idle, "hand.R") < 0.58, J([y(rest, "hand.L"), y(idle, "hand.L")]));
    ok("!! waving is the right hand up and the left still down; cheering is both", y(wave, "hand.R") > 0.88 && wave.at["hand.R"][0] < 0 && y(wave, "hand.L") < 0.58 && y(cheer, "hand.L") > 0.95 && y(cheer, "hand.R") > 0.95, J([y(wave, "hand.R"), y(wave, "hand.L"), y(cheer, "hand.L")]));
    // the skin goes with the bones: the highest point of a cheer is a hand, the feet do not leave the floor in a wave, and the body is not pulled
    const move = (p, test) => { let m = 0; for (let i = 0; i < src.length; i += 3) if (test(src[i] / H, src[i + 1] / H)) m = Math.max(m, Math.hypot(p.pos[i] - src[i], p.pos[i + 1] - src[i + 1], p.pos[i + 2] - src[i + 2]) / H); return m; };
    ok("!! the skin goes with its own bones: a wave leaves the feet and the hips where they were", move(wave, (x, v) => v < 0.12) < 0.01 && move(wave, (x, v) => v > 0.5 && v < 0.6 && Math.abs(x) < 0.12) < 0.02, J([move(wave, (x, v) => v < 0.12), move(wave, (x, v) => v > 0.5 && v < 0.6 && Math.abs(x) < 0.12)]));
    const lady = rigGlb(stripRig(file("GPU_Assets/StickWoman.glb"))), lw = posed(lady.bytes, "Cheer", 0.375), L = lady.fit.height; let skirt = 0; for (let i = 0; i < lw.pos.length; i += 3) { const [x, v] = [lady.fit.positions[i] / L, lady.fit.positions[i + 1] / L]; if (v > 0.32 && v < 0.4) skirt = Math.max(skirt, lw.pos[i + 1] / L - v); }
    ok("!! a skirt that the hands hang against stays down in a cheer, and the figure is reported as touching", skirt < 0.15 && lady.fit.touch === true && r.fit.touch === false, J([skirt, lady.fit.touch, r.fit.touch]));
    // a mirrored part keeps its outside out
    const o = openGlb(bare), nodes = o.json.nodes, at = nodes.findIndex((x) => x.mesh !== undefined); nodes[at].scale = [1, 1, -1]; const mir = rigGlb(closeGlb(o.json, o.bin)), vol = (p, i) => { let s = 0; for (let t = 0; t < i.length; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => p.slice(3 * i[t + k], 3 * i[t + k] + 3)); s += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); } return s; }, mp = mir.ok && posed(mir.bytes);
    ok("a mirrored model comes out with its outside still outside", mir.ok && vol(rest.pos, rest.idx) > 0 && vol(mp.pos, mp.idx) > 0, mir.why || "");
    const packed = openGlb(bare); packed.json.extensionsRequired = ["KHR_draco_mesh_compression"];
    ok("!! a compressed file, one that has a skeleton and one that is not a model are each refused in words", /compressed/.test(rigGlb(closeGlb(packed.json, packed.bin)).why) && /already/.test(rigGlb(PERSON).why) && /not a \.glb/.test(rigGlb(new Uint8Array(40)).why));
}
const script = `async () => { const out = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 25000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(30); } };
    const open = async (u) => { const f = document.createElement("iframe"); f.style.cssText = "width:640px;height:520px"; f.src = u; document.body.appendChild(f); await new Promise((r) => f.onload = r); return f; };
    const f = await open("/rig-avatar.html"), w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id); await until(() => w.rigPage); out.before = $("save").disabled; $("sample").click(); await until(() => d.body.dataset.rig === "ready"); out.clips = [...$("clips").children].map((b) => b.textContent); out.after = $("save").disabled;
    let sent = null; const real = w.fetch.bind(w); w.fetch = (u, o) => { if (!String(u).startsWith("/avatar/import-glb")) return real(u, o); sent = [String(u), o.body.slice()]; return Promise.resolve(new Response(JSON.stringify({ ok: true, url: "/GPU_Assets/sample_rigged.glb" }))); };
    $("save").click(); await until(() => d.body.dataset.saved); out.url = sent[0]; out.fav = JSON.parse(localStorage.getItem("voxelEngine.kpopFavorites") || "[]").map((x) => x.url); out.slot = JSON.parse(localStorage.getItem("swek.serverAvatarSlots") || "[]");
    await w.rigPage.take(new Uint8Array(50).buffer, "junk.glb"); out.junk = [d.body.dataset.rig, $("say").textContent, $("save").disabled]; f.remove();
    const s = await open("/avatarstage.html?voice=M1&embed=1&pet=0&saver=0&glb=" + encodeURIComponent(URL.createObjectURL(new Blob([sent[1]])))), v = s.contentWindow; out.stage = (await until(() => v.avatarStage && v.avatarStage.clipNames().length && v.avatarStage.clipNames())) || null; await until(() => v.document.body.dataset.ai === "ready");
    v.postMessage({ type: "swek:ai", activity: "idle", feeling: "warm", move: "dance" }, location.origin); out.dance = !!(await until(() => v.avatarStage.clipNow() === "Dance", 6000)); return out; }`;
const r = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 100000 });
if (r.skipped) console.log(`  ----  the browser rows were not run: ${r.reason}`);
else {
    const x = r.result || {}, names = J(Object.keys(CLIPS));
    ok("!! the page rigs its sample and offers the eight moves; saving waits until there is something to save", J(x.clips) === names && x.before === true && x.after === false, J([x.clips, x.before, x.after]) + (r.ok ? "" : r.reason));
    ok("!! saving sends it to this machine's own bridge and stars it for server.html's panel", x.url === "/avatar/import-glb?name=sample_rigged.glb" && J(x.fav) === J(["/GPU_Assets/sample_rigged.glb"]) && J(x.slot) === J(x.fav), J([x.url, x.fav, x.slot]));
    ok("a file that is no model is refused in words, and nothing is left to save", x.junk && x.junk[0] === "refused" && /could not be used/.test(x.junk[1]) && x.junk[2] === true, J(x.junk));
    ok("!! the engine's own stage plays what was saved, and it does the move the AI names", J(x.stage) === names && x.dance === true, J([x.stage, x.dance]));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
