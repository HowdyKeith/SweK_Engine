// WebGLEngine/tools/ship/avatarBodies-selfcheck.mjs -- 2026-12-23
//
// The gate for the avatars that answer the AI's feeling with a BODY or a colour: the rigged stage (RobotExpressive, StickMan, StickWoman and
// the vendored person), the blobulator, Krbn, ASCII, Heerich, Gauges 3000 and the GPU blobulator. tools/ship/aiFeeling-selfcheck.mjs holds the
// words, the timing and the first five avatars. Run: node tools/ship/avatarBodies-selfcheck.mjs (under a minute; two headless pages at once).
//
// It also holds four faults this round found, all older than it: the parser read a face from the first part of a head only, so RobotExpressive
// never made one; Heerich drew every model grey, upside down and from behind; blobulator-gpu.html's shader never compiled.
//
// SABOTAGED 2026-12-23, on copies, each red by name: H1 only the first part of the head read; H2 the idle takes the clip back at once; H3 no
// stand-in for StickWoman; H4 the person left sideways; H5 no held idle; H6 any clip with "wave" in it; H7 voxels upside down; H8 back to
// front; H9 their colours unread; H10 the shader's c5 back inside the comment; H11 plain ink; H12 the gauges' core fixed; H13 the blob's mood
// not held; H14 the characters deaf to the voice; H15 the shared listener deaf to the feeling; H16 a stick figure edited by hand.
// NOT CHECKED: how any of it looks. Every avatar was looked at in software rendering; a real GPU has not been.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../ui/avatarFeelings.mjs";
import { FEELINGS } from "../../ui/aiFeeling.mjs";
import { stickFigure } from "../stickFigures.mjs";
import { openModel } from "../../rig/paintGlb.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const glb = (b) => JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), file = (f) => fs.readFileSync(path.join(ENG, f));

// 1. which face and which clip
{
    const names = (f) => { const j = glb(file(f)); return [[...new Set(j.meshes.flatMap((m) => (m.extras && m.extras.targetNames) || []))], j.animations.map((a) => a.name)]; };
    const shown = (f) => { const [m, c] = names(f); return Object.fromEntries(FEELINGS.map((x) => { const l = F.rigLook(x, m, c); return [x, [l.morphs && Object.keys(l.morphs).join(), c[l.clip] || null].filter(Boolean).join("+")]; })); };
    const robot = shown("GPU_Assets/RobotExpressive.glb"), man = shown("GPU_Assets/StickMan.glb"), person = shown("vendor/emotes/pack/Emotes.glb");
    ok("!! RobotExpressive makes the faces and moves it ships", robot.angry === "Angry+No" && robot.startled === "Surprised+Jump" && robot.deflated === "Sad" && robot.delighted === "ThumbsUp" && robot.warm === "Wave" && robot.curious === "Yes" && robot.calm === "", J(robot));
    ok("!! the stick man has a face for each, a smile included", man.delighted === "Smile+Cheer" && man.warm === "Smile+Wave" && man.angry === "Angry+No" && man.startled === "Surprised+Jump" && man.calm === "Smile", J(man));
    ok("!! the person waves with RoyalWave, not the Shockwave that also has 'wave' in it, and shows nothing where it has nothing", person.warm === "RoyalWave" && person.angry === "Veto" && person.startled === "JumpScare" && person.disdainful === "SlowClap" && person.delighted === "MatchPoint" && person.curious === "", J(person));
    ok("neutral, and a word that is not a feeling, show nothing", ["neutral", "constructor", null].every((x) => J(F.rigLook(x, ["Angry"], ["Wave"])) === J({ morphs: null, clip: -1 })));
    const src = file("fx/avatar/blobAvatar.js").toString(), moves = Object.values(F.BLOB_LOOKS).map((l) => l.move).filter(Boolean);
    ok("every move asked of the blobulator is one it knows, and every feeling but neutral has a mood", moves.every((m) => new RegExp(`\\b${m}\\b`).test(src)) && J(Object.keys(F.BLOB_LOOKS).sort()) === J(FEELINGS.filter((f) => f !== "neutral").sort()));
}
// 2. the stick figures
for (const [n, woman] of [["StickMan", false], ["StickWoman", true]]) {
    const j = glb(file(`GPU_Assets/${n}.glb`));
    const built = openModel(new Uint8Array(stickFigure({ woman }))); ok(`!! ${n}'s faces look outward, so a viewer that hides back faces shows the outside`, built.ok && built.insideOut === 0, built.insideOut ?? built.why);
    ok(`!! GPU_Assets/${n}.glb is what tools/stickFigures.mjs writes, byte for byte, with a jaw for the voice`, stickFigure({ woman }).equals(file(`GPU_Assets/${n}.glb`)) && j.nodes.some((x) => x.name === "jaw") && j.skins[0].joints.length === 15);
}
// 3. in the real panel
const HEAD = `const { mountAvatarSwitch } = await import("/ui/avatarSwitch.js");
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 15000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(30); } };
    const host = document.createElement("div"); document.body.appendChild(host); const probe = async (u) => !/RobotWoman/.test(u) && (await fetch(u, { method: "HEAD" })).ok;
    const sw = mountAvatarSwitch({ host, makeSvg: () => ({ el: document.createElement("b"), play() {} }), probe, width: 160, height: 160, store: { getItem: () => "svg", setItem() {} } });
    const win = () => host.querySelector("iframe").contentWindow, doc = () => win().document, data = () => doc().body.dataset, out = {};
    const ai = (feeling, activity = "idle") => dispatchEvent(new CustomEvent("swek:ai", { detail: { activity, feeling } })), voice = (on) => dispatchEvent(new CustomEvent("swek:talking", { detail: { on } })), ready = () => until(() => data().ai === "ready");`;
const RIGS = `async () => { ${HEAD}
    const { GLBParser } = await import("/gpu/GLBParser.js"), m = await GLBParser.parse(await (await fetch("/GPU_Assets/RobotExpressive.glb")).arrayBuffer());
    out.face = [m.morphVertexCount, m.morphTargets.map((t) => { let n = 0; for (let i = 0; i < t.positions.length; i += 3) if (t.positions[i] || t.positions[i + 1] || t.positions[i + 2]) n++; return n > 100; }).join()];
    const stage = async (id, feeling) => { await sw.set(id); await ready(); const s = await until(() => win().avatarStage && win().avatarStage.clipNames().length && win().avatarStage); const o = [win().location.search.match(/glb=([^&]*)/)[1].split("/").pop(), s.clipNames().includes("Idle")];
        await wait(400); ai(feeling); await until(() => data().shown); await wait(500); o.push(data().shown, s.clipNow()); return [o, s]; };
    { const [o, s] = await stage("rigged", "angry"); o.push(!!(await until(() => s.clipNow() === "Idle", 6000))); out.robot = o; }
    out.man = (await stage("stickman", "delighted"))[0]; out.woman = (await stage("stickwoman", "deflated"))[0]; out.person = (await stage("person", "warm"))[0];
    out.yaw = (await import("/ui/avatarOrientation.js")).default.get("/vendor/emotes/pack/Emotes.glb").yaw;
    return out; }`;
const DRAWN = `async () => { ${HEAD}
    await sw.set("blob"); await ready(); ai("deflated"); out.blob = !!(await until(() => { const [k, mood] = data().felt.split(" ").map(Number); return k > 0.8 && mood < 0.1; }, 6000));
    await sw.set("ascii"); await ready(); const ink = () => doc().getElementById("out").style; await until(() => doc().getElementById("out").textContent.trim().length > 50); ai("calm"); await until(() => ink().color, 5000); voice(true); out.ascii = [ink().color !== "", !!(await until(() => ink().opacity !== "" && ink().opacity < 0.98, 4000))]; voice(false);
    await sw.set("gauges3000"); await ready(); await until(() => data().core); const amber = data().core; ai("calm"); out.gauges = [amber, !!(await until(() => { const [r, , b] = data().core.split(",").map(Number); return b > 0.9 && r < 0.4; }, 6000))];
    await sw.set("heerich"); await ready(); await until(() => doc().querySelector("svg [data-voxel]")); const faces = () => [...doc().querySelectorAll("svg [data-voxel]")].map((e) => [e.getAttribute("fill"), +e.dataset.y, +e.dataset.z]);
    { const f = faces(), dark = f.filter(([c]) => parseInt(c.slice(1, 3), 16) < 40), H = Math.max(...f.map((v) => v[1])), D = Math.max(...f.map((v) => v[2])), mean = (a, k) => a.reduce((s, v) => s + v[k], 0) / a.length; out.heerich = [new Set(f.map((v) => v[0])).size > 1, dark.length > 5 && mean(dark, 1) < H / 2, dark.length > 5 && mean(dark, 2) < D / 2];
      const before = f.map((v) => v[0]).sort().join(); ai("angry"); out.heerich.push(!!(await until(() => faces().map((v) => v[0]).sort().join() !== before, 6000))); }
    await sw.set("krbn"); await ready(); await until(() => doc().querySelector("svg path")); const drawn = () => doc().querySelector("svg").outerHTML; out.krbn = [/hsl\\(/.test(drawn())]; ai("warm"); out.krbn.push(!!(await until(() => /hsl\\(30 /.test(drawn()), 9000)));
    await sw.set("blobgpu"); await wait(1500); out.gpu = [await until(() => data().felt !== undefined, 9000) && win().location.pathname]; ai("docile"); out.gpu.push(!!(await until(() => +data().felt > 0.8, 9000)));
    return out; }`;
const [rigs, drawn] = await Promise.all([RIGS, DRAWN].map((script) => runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 100000 })));
if (rigs.skipped) console.log(`  ----  the avatars were not mounted: ${rigs.reason}`);
else {
    const x = rigs.result || {}, y = drawn.result || {}, why = (r) => (r.ok ? "" : r.reason);
    ok("!! the whole of RobotExpressive's head is in the morph block, and all three faces move vertices", J(x.face) === J([1742, "true,true,true"]), J(x.face) + why(rigs));
    ok("!! RobotExpressive makes the angry face, shakes its head, and goes back to its idle", J(x.robot) === J(["RobotExpressive", true, '[{"Angry":1},"No"]', "No", true]), J(x.robot));
    ok("!! the stick man smiles and cheers", J(x.man) === J(["StickMan", true, '[{"Smile":1},"Cheer"]', "Cheer"]), J(x.man));
    ok("!! with no RobotWoman.glb on the box, the StickWoman choice shows StickWoman.glb", J(x.woman) === J(["StickWoman", true, '[{"Sad":1},null]', "Idle"]), J(x.woman));
    ok("!! the person faces front, has an idle to stand in, and waves", J(x.person) === J(["Emotes.glb", true, '[null,"RoyalWave"]', "RoyalWave"]) && x.yaw === 270, J([x.person, x.yaw]));
    ok("!! the blobulator takes the feeling's colour and mood", y.blob === true, J(y.blob) + why(drawn));
    ok("!! the characters take the colour, and brighten and dim with a voice", J(y.ascii) === J([true, true]), J(y.ascii));
    ok("!! Gauges 3000's core is its own amber until a feeling, then blue for calm", J(y.gauges) === J(["0.98,0.66,0.14", true]), J(y.gauges));
    ok("!! Heerich's voxels carry the model's colours, the robot's dark eyes are in the upper half and the near half, and a feeling recolours them", J(y.heerich) === J([true, true, true, true]), J(y.heerich));
    ok("!! the pencil draws in plain ink until a feeling, then in its colour", J(y.krbn) === J([false, true]), J(y.krbn));
    ok("!! the GPU blobulator's shader compiles, so it stays on its own page, and takes the colour", J(y.gpu) === J(["/blobulator-gpu.html", true]), J(y.gpu));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
