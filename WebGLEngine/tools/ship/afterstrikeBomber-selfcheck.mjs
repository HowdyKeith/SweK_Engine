// WebGLEngine/tools/ship/afterstrikeBomber-selfcheck.mjs -- 2026-12-21
//
// The gate for Afterstrike in bomber.html: vendor/nightglass-afterstrike (kevintngo/nightglass-afterstrike, MIT, two
// effect libraries), render/afterstrikeCues.mjs (which attack plays on which fight event) and the page's wiring.
// Run: node tools/ship/afterstrikeBomber-selfcheck.mjs (a few seconds; one fight, one headless page).
// SABOTAGED 2026-12-21, each restored after:
//   S1 a collision cued for both crafts of the pair             -> 2 red (planted cues, the real fight)
//   S2 the bomber's kill cued as a fighter's                     -> 2 red (planted cues, the real fight)
//   S3 the Z-up to Y-up turn reversed                            -> 1 red (the frame)
//   S4 one .glsl edited without re-packing shaders.mjs           -> 1 red (shaders.mjs re-derived)
//   S5 the page's effects stop advancing once the fight is over  -> 1 red (the page)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as AC from "../../render/afterstrikeCues.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as A from "../../brain/dogfightArena.mjs";
import * as BM from "../../physics/mechanics/bomber.mjs";
import * as THREE from "../../vendor/three/three.module.js";
import { catalog as CAT_II } from "../../vendor/nightglass-afterstrike/fx/catalog.mjs";
import { catalog as CAT_III } from "../../vendor/nightglass-afterstrike/iii/fx/catalog.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), V = path.join(ENG, "vendor", "nightglass-afterstrike"), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

// 1. the vendored body: its licence, its provenance, and shaders.mjs re-derived from the .glsl beside it
const lic = fs.readFileSync(path.join(V, "LICENSE"), "utf8"), prov = fs.readFileSync(path.join(V, "PROVENANCE.txt"), "utf8");
ok("!! vendor/nightglass-afterstrike carries its MIT LICENSE and a PROVENANCE naming the upstream, the commit, what was taken and what was not",
    /^MIT License\s+Copyright \(c\) 2026 Kevin Ngo/.test(lic) && /github\.com\/kevintngo\/nightglass-afterstrike/.test(prov) && /at commit [0-9a-f]{40}\./.test(prov) &&
    /TAKEN, UNCHANGED/.test(prov) && /NOT TAKEN:/.test(prov) && /ONE FILE IN EACH IS GENERATED/.test(prov));
const packed = (dir) => { const g = path.join(V, dir, "glsl"), files = fs.readdirSync(g).filter((f) => f.endsWith(".glsl")).sort();
    return "export default " + JSON.stringify(Object.fromEntries(files.map((f) => [f.slice(0, -5), fs.readFileSync(path.join(g, f), "utf8")])), null, 2) + "\n"; };
ok("!! each shaders.mjs is exactly what upstream's own pack step makes of the .glsl beside it (an edited shader cannot ship unpacked)",
    ["fx", "iii/fx"].every((d) => fs.readFileSync(path.join(V, d, "shaders.mjs"), "utf8") === packed(d)));

// 2. the cue table names real attacks
ok("the attack ids are the vendored catalogs' own, and every cue names one of them in its own collection",
    J(CAT_II.map((a) => a.id)) === J(AC.ATTACK_IDS.ii) && J(CAT_III.map((a) => a.id)) === J(AC.ATTACK_IDS.iii) &&
    Object.values(AC.CUES).every((c) => AC.ATTACK_IDS[c.set].includes(c.id)), J({ ii: CAT_II.map((a) => a.id), iii: CAT_III.map((a) => a.id) }));

// 3. the cues, on planted events
const bomberParts = [{ radius: 1.5, name: "eng" }], crafts = [
    { id: 0, bomber: { parts: bomberParts, k: 0.5 }, state: { pos: [100, 200, 500], vel: [0, 40, 0] } },
    { id: 1, state: { pos: [10, 20, 30], vel: [40, 0, 0] } }, { id: 2, state: { pos: [1, 2, 3], vel: [-40, 0, 0] } }];
const env = { partCentre: (c, k) => [c.state.pos[0] + 7, c.state.pos[1], c.state.pos[2]], bomberSpan: (c) => 21.5 };
const q = AC.cuesFor([{ type: "hit" }, { type: "engine", craft: 0, part: 0 }, { type: "kill", craft: 1 }, { type: "kill", craft: 0 },
    { type: "collision", craft: 1, with: 2 }, { type: "collision", craft: 2, with: 1 }, { type: "kill", craft: 99 }], crafts, env);
ok("!! a hit plays nothing; an engine out plays fault-engine at that engine; a fighter's kill silk-reaver; the bomber's crownfall; a ram split-second, once per pair; an unknown craft nothing",
    J(q.map((x) => x.id)) === J(["fault-engine", "silk-reaver", "crownfall", "split-second"]) && J(q[0].at) === J([107, 200, 500]) && Math.abs(q[0].scale - 0.3) < 1e-12 &&
    Math.abs(q[1].scale - 0.9) < 1e-12 && Math.abs(q[2].scale - 2.15) < 1e-12 && Math.abs(q[2].yaw - Math.PI / 2) < 1e-12 && J(q[3].at) === J([10, 20, 30]), J(q));

// 4. the frame: a real Three.js group turned +90 degrees about X
const g = new THREE.Group(); g.rotation.x = Math.PI / 2; g.updateMatrixWorld(true);
const w = new THREE.Vector3(...AC.toYUp([3, 5, 7])).applyMatrix4(g.matrixWorld), o = new THREE.Object3D(); g.add(o); o.rotation.y = 0.7; g.updateMatrixWorld(true);
const fwd = new THREE.Vector3(1, 0, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));
ok("!! toYUp inverts the page's group: a world point comes back out where it went in; a yaw of h points the attack's +X along world heading h",
    Math.abs(w.x - 3) < 1e-9 && Math.abs(w.y - 5) < 1e-9 && Math.abs(w.z - 7) < 1e-9 && Math.abs(Math.atan2(fwd.y, fwd.x) - 0.7) < 1e-9 && Math.abs(fwd.z) < 1e-9, J([w, fwd]));

// 5. a real fight (seed 11, mixed, five trainers, green gunners -- no round's seed): every kill and ram cued, nothing else
const { arena } = BF.build(11, "mixed", { fighters: 5, gunners: "green" }), got = [], seen = { kill: 0, collision: 0, engine: 0 };
while (!arena.done) { A.stepArena(arena); for (const e of arena.events) if (seen[e.type] !== undefined) seen[e.type]++;
    got.push(...AC.cuesFor(arena.events, arena.crafts, { partCentre: (c, k) => BM.partCentres(c.bomber, c.state)[k].center, bomberSpan: (c) => BM.B29.span * c.bomber.k })); }
ok("!! a real fight: one cue per kill, one per ram pair, none for hits; the bomber's crownfall the size of its span (B29 span x k over 10: 2.12 at scale 2)",
    got.length === seen.kill + seen.collision / 2 + seen.engine && got.some((x) => x.id === "crownfall" && Math.abs(x.scale - (BM.B29.span * arena.crafts[0].bomber.k) / 10) < 1e-9) &&
    got.filter((x) => x.id === "split-second").length === seen.collision / 2 && seen.collision === 4 && arena.crafts[0].status === "destroyed",
    J({ seen, cues: got.map((x) => x.id), scale: got.map((x) => +x.scale.toFixed(3)) }));
console.log("  ----  said plainly: no engine was shot out in this fight or in any of the 24 searched for one; the engine cue is checked on a planted event (row 3) only");

// 6. the page
const page = fs.readFileSync(path.join(ENG, "bomber.html"), "utf8");
ok("bomber.html maps three, turns the attacks' group +90 degrees about X, loads both kits lazily (a failed load leaves the fight as it was), cues every tick, advances in fight time and finishes after the fight",
    /"imports": \{ "three": "\/vendor\/three\/three\.module\.js" \}/.test(page) && /fxRoot\.rotation\.x = Math\.PI \/ 2/.test(page) &&
    /import\("\/vendor\/nightglass-afterstrike\/fx\/kit\.mjs"\), import\("\/vendor\/nightglass-afterstrike\/iii\/fx\/kit\.mjs"\)/.test(page) && /\.catch\(\(err\) => \{ el\("fxState"\)/.test(page) &&
    /fxPending \+= A\.DT; fxCue\(arena\.events\);/.test(page) && /if \(arena\.done\) fxPending \+= dt \* Number\(el\("timeScale"\)\.value\);/.test(page) && /<select id="fxSel">/.test(page));

// 7. they draw: each cued attack cast through the page's own group on our three r186, read back lit
const SRC = `<!doctype html><script type="importmap">{"imports":{"three":"/vendor/three/three.module.js"}}<\/script><script type="module">
import * as THREE from "three"; import * as AC from "/render/afterstrikeCues.mjs";
const kits = { ii: await import("/vendor/nightglass-afterstrike/fx/kit.mjs"), iii: await import("/vendor/nightglass-afterstrike/iii/fx/kit.mjs") };
const r = new THREE.WebGLRenderer(); r.setSize(160, 120); const out = {};
for (const [cue, c] of Object.entries(AC.CUES)) {
  const scene = new THREE.Scene(), root = new THREE.Group(); root.rotation.x = Math.PI / 2; scene.add(root);
  const cam = new THREE.PerspectiveCamera(50, 4 / 3, 0.1, 500); cam.up.set(0, 0, 1); cam.position.set(0, -22, 12); cam.lookAt(0, 0, 0);
  const pl = kits[c.set].createPlayer(root); pl.cast(c.id, new THREE.Vector3(...AC.toYUp([0, 0, 0])), { scale: 1, yaw: 0 });
  for (let i = 0; i < 90; i++) pl.update(1 / 60);
  r.render(scene, cam); const gl = r.getContext(), px = new Uint8Array(160 * 120 * 4); gl.readPixels(0, 0, 160, 120, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 60) lit++; out[cue] = lit; pl.dispose();
}
parent.postMessage({ afterstrike: out, revision: THREE.REVISION }, "*");
<\/script>`;
const SCRIPT = `async () => { const f = document.createElement("iframe"); f.srcdoc = ${J(SRC)}; document.body.appendChild(f);
    return await new Promise((res) => { addEventListener("message", (e) => { if (e.data && e.data.afterstrike) res(e.data); }); setTimeout(() => res({ timeout: true }), 60000); }); }`;
const rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, timeoutMs: 90000 });
if (rr.skipped) console.log(`  ----  the render row was not run: ${rr.reason}`);
else { const x = rr.result || {};
    ok("!! in a real browser, on vendor/three r186, each of the four cued attacks draws through the page's turned group (lit pixels after 1.5 s)",
        rr.ok && x.revision === "186" && x.afterstrike && Object.keys(AC.CUES).every((k) => x.afterstrike[k] > 50) && (rr.pageErrors || []).length === 0, J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors })); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
