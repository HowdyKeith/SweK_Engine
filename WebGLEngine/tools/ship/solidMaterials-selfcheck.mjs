// WebGLEngine/tools/ship/solidMaterials-selfcheck.mjs -- 2026-12-24 -- the gate for rig/solidMaterials.mjs, materials that run through a model, and their place on paint-model.html.
// Run: node tools/ship/solidMaterials-selfcheck.mjs (about 15 s; one headless page). Whether oak looks like oak was judged by eye, not here.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MATERIALS, noiseOf, paintSolid } from "../../rig/solidMaterials.mjs";
import { openModel, layOut, writeModel } from "../../rig/paintGlb.mjs";
import { openGlb, rigGlb, stripRig, faceForward } from "../../rig/glbRig.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const ids = Object.keys(MATERIALS), pts = Array.from({ length: 4000 }, (_, i) => [Math.sin(i * 1.7) * 0.4, (i * 0.618) % 1, Math.cos(i * 2.3) * 0.4]), n = [0, 0.6, 0.8];
{
    const bad = [], flat = [], loose = []; for (const id of ids) { const f = MATERIALS[id].make(noiseOf(1)), g = MATERIALS[id].make(noiseOf(1)), c = pts.map((p) => f(...p, ...n)); if (!c.every((v) => v.length === 3 && v.every((x) => Number.isFinite(x) && x > -40 && x < 300))) bad.push(id); const l = c.map((v) => 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]), m = l.reduce((a, b) => a + b) / l.length; if (Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length) < 6) flat.push(id); if (J(c.slice(0, 50)) !== J(pts.slice(0, 50).map((p) => g(...p, ...n)))) loose.push(id); }
    ok("!! every material gives a colour everywhere, has a pattern, and is the same each time", ids.length === 14 && !bad.length && !flat.length && !loose.length, J([ids.length, bad, flat, loose]));
    const N = noiseOf(3); let jump = 0; for (const [x, y, z] of pts) jump = Math.max(jump, Math.abs(N.n3(x * 9, y * 9, z * 9) - N.n3(x * 9 + 1e-3, y * 9, z * 9))); ok("the noise has no steps in it, and another seed is another piece", jump < 0.01 && noiseOf(1).n3(0.3, 0.4, 0.5) !== noiseOf(2).n3(0.3, 0.4, 0.5), String(jump));
}
const bytes = new Uint8Array(fs.readFileSync(path.join(ENG, "GPU_Assets/StickMan.glb"))), m = openModel(bytes), lay = layOut(m, 1024);
{
    const H = m.hi[1] - m.lo[1], mid = [(m.lo[0] + m.hi[0]) / 2, m.lo[1], (m.lo[2] + m.hi[2]) / 2]; let worst = 0, seen = 0;
    for (const id of ["oak", "ice"]) { const p = paintSolid(m, lay, id), rule = MATERIALS[id].make(noiseOf(1)); 
    // the middle of every triangle: the texture there must be the rule's colour for that place on the body
    for (let t = 0; t < m.tri.length; t += 3) { const u6 = 2 * t, u = (lay.uv[u6] + lay.uv[u6 + 2] + lay.uv[u6 + 4]) / 3, v = (lay.uv[u6 + 1] + lay.uv[u6 + 3] + lay.uv[u6 + 5]) / 3, X = Math.floor(u), Y = Math.floor(v), area = Math.abs((lay.uv[u6 + 2] - lay.uv[u6]) * (lay.uv[u6 + 5] - lay.uv[u6 + 1]) - (lay.uv[u6 + 4] - lay.uv[u6]) * (lay.uv[u6 + 3] - lay.uv[u6 + 1])) / 2; if (area < 12) continue; const c = [0, 1, 2].map((a) => ([0, 1, 2].reduce((s, k) => s + m.at[m.node[m.tri[t + k]]][a], 0) / 3 - mid[a]) / H), want = rule(...c, 0, 0, 1), o = 4 * (Y * 1024 + X); seen++; worst += Math.abs(p.rgba[o] - want[0]) < (id === "oak" ? 45 : 14) ? 0 : 1; } }
    ok("!! each place on the body has the colour the material has there, back and underside included", seen > 300 && worst / seen < 0.04, worst + " of " + seen + " triangles off");
    const at = (id, o) => paintSolid(m, lay, id, o).rgba, diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 401) d += Math.abs(a[i] - b[i]); return d; }, plain = at("tiger"); ok("the pattern's size and the way it faces both matter", diff(plain, at("tiger", { scale: 2 })) > 1000 && diff(plain, at("tiger", { facing: "-z" })) > 1000);
    const red = new Uint8ClampedArray(4 * 1024 * 1024); for (let i = 0; i < red.length; i += 4) { red[i] = 180; red[i + 1] = 30; red[i + 2] = 20; red[i + 3] = 255; } const over = at("oak", { over: red }); let hue = 0, lo = 255, hi = 0, count = 0; for (let i = 0; i < over.length; i += 4) if (over[i] || over[i + 1]) { count++; if (over[i] > 3 * over[i + 1]) hue++; lo = Math.min(lo, over[i]); hi = Math.max(hi, over[i]); } ok("!! worked into its own colours, red stays red and the grain shows in it", hue / count > 0.99 && hi - lo > 50, J([hue / count, lo, hi]));
    const out = writeModel(m, lay, new Uint8Array([1, 2, 3, 4]), "image/png", MATERIALS.gold), j = openGlb(out).json, mat = j.materials.find((x) => x.name === "painted"); ok("gold is written as metal, and the skeleton and moves are kept", mat.pbrMetallicRoughness.metallicFactor === 0.8 && mat.pbrMetallicRoughness.roughnessFactor === 0.28 && j.skins.length === 1 && j.animations.length === 8, J(mat.pbrMetallicRoughness));
    let threw = ""; try { paintSolid(m, lay, "constructor"); } catch (e) { threw = e.message; } ok("an unknown material is refused by name", /constructor/.test(threw));
}
{
    const r = rigGlb(stripRig(new Uint8Array(fs.readFileSync(path.join(ENG, "vendor/emotes/pack/Emotes.glb")))), { facing: "+x" }), a = openModel(bytes), size = (x) => [0, 1, 2].map((k) => x.hi[k] - x.lo[k]); const t = openModel(faceForward(bytes, "+x")), back = openModel(faceForward(bytes, "-z")), nose = (x) => { let sum = 0, c = 0; for (const p of x.at) if (p[1] > x.lo[1] + 0.8 * (x.hi[1] - x.lo[1])) { sum += p[2]; c++; } return sum / c; };
    ok("!! a model that looks along +X or \u2212Z is turned to look along +Z, skeleton and all", Math.abs(size(t)[0] - size(a)[2]) < 1e-3 && Math.abs(size(t)[2] - size(a)[0]) < 1e-3 && Math.abs(nose(back) + nose(a)) < 1e-3 && nose(a) > 0.005 && faceForward(bytes, "+z") === bytes && openGlb(faceForward(bytes, "-z")).json.animations.length === 8 && r !== null, J([size(a), size(t), nose(a), nose(back)]));
}
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 30000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    const f = document.createElement("iframe"); f.style.cssText = "width:1100px;height:700px"; f.src = "/paint-model.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); const w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id), D = d.body.dataset; await until(() => D.painters !== undefined); $("sample").click(); await until(() => D.paint === "ready"); out.first = [$("by").value, $("go").disabled, $("sizeBox").hidden, $("by").querySelectorAll("optgroup option").length];
    $("by").value = "solid:lava"; $("by").onchange(); $("go").click(); await until(() => D.paint === "painted"); out.say = $("say").textContent; out.bytes = w.paintPage.made().length; $("over").checked = true; $("go").click(); await until(() => /own colours/.test($("say").textContent)); out.over = $("say").textContent; return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 90000 });
if (b.skipped) console.log(`  ----  the browser row was not run: ${b.reason}`);
else { const x = b.result || {}; ok("!! paint-model.html offers all of them with no generator running, and paints", J(x.first) === J(["solid:oak", false, false, 14]) && x.say === "Lava, all the way round." && x.bytes > 100000 && x.over === "Lava, worked into its own colours.", J(x) + (b.ok ? "" : b.reason)); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
