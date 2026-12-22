// WebGLEngine/tools/ship/fingerLayer-selfcheck.mjs -- 2026-12-22
//
// The gate for hand motions laid over a moving character: vendor/handcraft and vendor/emotes (kevintngo, MIT), render/fingerLayer.mjs and
// finger-layer.html. Run: node tools/ship/fingerLayer-selfcheck.mjs (about 20 seconds; one headless page).
// SABOTAGED 2026-12-22, each in a copy of the tree, so nothing here was edited and nothing needed restoring; the unbroken copy passes:
//   S1  the body part keeps the finger tracks                        -> 3 red (the split, the fingers follow the motion, the fades)
//   S2  the layer carries handcraft's wrist too                      -> 1 red (every other joint bit for bit)
//   S3  the layer plays handcraft's clip by joint name               -> 3 red (the hand shape, the fitted clips, the picture)
//   S4  fingers no longer moved apart                                -> 1 red (the fitted clips)
//   S5  the body's own fingers keep full weight under a layer        -> 2 red (the fingers follow the motion, the fades)
//   S6  a layer comes in at full weight at once                      -> 1 red (the fades)
//   S7  a covered layer is never dropped                             -> 1 red (the fades)
//   S8  lift leaves the layer on                                     -> 1 red (the fades)
//   S9  the two hands' own fingers swapped in the split              -> 4 red (every other joint, the fingers, the fades, the picture)
//   S10 the page's by-name box does nothing                          -> 1 red (the picture)
//   S11 the page lays the motion on both hands whatever is chosen    -> 1 red (the picture: its words still say 15 joints)
//   S12 choosing a body clip only changes the words                  -> 1 red (the controls)
//   S13 a choice made while paused is not posed                      -> 1 red (the controls)
//   S14 one label edited in handcraft's catalog                      -> 1 red (vendor/handcraft)
//   S15 the emotes provenance names another commit                   -> 1 red (vendor/emotes)
//   S16 pause does not pause                                         -> 2 red (the picture, the controls)
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, rd = (f) => fs.readFileSync(path.join(ENG, f));
const THREE_URL = pathToFileURL(path.join(ENG, "vendor/three/three.module.js")).href;
registerHooks({ resolve: (s, c, next) => (s === "three" ? { url: THREE_URL, shortCircuit: true } : next(s, c)) });   // the page's import map, for Node
globalThis.self ??= globalThis;   // GLTFLoader reads self.URL
const THREE = await import(THREE_URL), FL = await import("../../render/fingerLayer.mjs"), { GLTFLoader } = await import("../../vendor/three/jsm/loaders/GLTFLoader.js");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const deg = (r) => r * 180 / Math.PI, r2 = (x) => +x.toFixed(2);

// 1. the vendored bodies are the upstream's own bytes
const PINS = {
    handcraft: { at: "af2c578e6489afe88bf5dcc092a5da5cac11be68", files: {
        "library/hands.glb": "def547a76b6e7d81ea7b1f3398cc8ddcebcc2723f71b480d3b2833252cd6893a", "library/catalog.json": "fde4720fff9b3dd937f0702ebabb0c2e6115a7c4b0e2b136fafac6ff898cf24a",
        "retarget/adapter.js": "8f62ea135bd07b7593a731631b3f8e52a0eed2ffb9ce42d57e6410932d5e29fd", "retarget/fit.js": "b18489266505feba45a0d6a532950dae6b482d57c2262ce7ed9e0ca03b1ad169",
        "retarget/glb.js": "b13db359b553595fde5877c015f213bee211041fc808c630c747de94cdc45741" } },
    emotes: { at: "f5ee4b27edd63a7b7bd450a7afa5f62786d7ede6", files: {
        "pack/Emotes.glb": "fa8ce727a9359f5ee28fc3fbce99feb2a7080e466f5854e894e4e3ded6cdc4f2", "pack/catalog.json": "cdeeea443723163331773854a8ffc321c0a2a6f3ad3c98c03143fc978bdc4759" } } };
for (const [name, pin] of Object.entries(PINS)) {
    const at = `vendor/${name}`, prov = rd(`${at}/PROVENANCE.txt`).toString(), wrong = Object.entries(pin.files).filter(([f, h]) => crypto.createHash("sha256").update(rd(`${at}/${f}`)).digest("hex") !== h || !prov.includes(h)).map(([f]) => f);
    const have = fs.readdirSync(path.join(ENG, at), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(path.join(ENG, at), path.join(e.parentPath, e.name)).split(path.sep).join("/")).sort();
    ok(`!! ${at} carries its MIT LICENSE, a PROVENANCE naming the upstream and commit, and exactly the pinned files, each with its pinned sha256`,
        /^MIT License\s+Copyright \(c\) 2026 Kevin Ngo/.test(rd(`${at}/LICENSE`).toString()) && prov.includes(`https://github.com/kevintngo/${name}`) && prov.includes(`at commit ${pin.at}.`) &&
        wrong.length === 0 && J(have) === J(["LICENSE", "PROVENANCE.txt", ...Object.keys(pin.files)].sort()), J({ wrong, have: have.length }));
}

const load = (f) => { const b = rd(f); return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ""); };
const HANDS = "vendor/handcraft/library/hands.glb", WHO = "vendor/emotes/pack/Emotes.glb";
const [H, E] = await Promise.all([load(HANDS), load(WHO)]), hands = FL.unpack(rd(HANDS)), who = FL.unpack(rd(WHO));
const cat = JSON.parse(rd("vendor/handcraft/library/catalog.json")), emo = JSON.parse(rd("vendor/emotes/pack/catalog.json"));
const source = { l: FL.layerSource(hands, who, "l"), r: FL.layerSource(hands, who, "r") };

// 2. the joints and the clips are what the module says they are
const skin = []; E.scene.traverse((o) => { if (o.isSkinnedMesh) for (const b of o.skeleton.bones) if (!skin.includes(b)) skin.push(b); });
const all = [...FL.fingerJoints("l"), ...FL.fingerJoints("r")], FINGER = new Set(all);
ok("!! the character has 53 joints, and the 15 finger joints of each hand are among them and among handcraft's, by name",
    skin.length === 53 && FINGER.size === 30 && all.every((j) => skin.some((b) => b.name === j) && H.scene.getObjectByName(j)) && FL.SIDES.every((s) => J(source[s].joints) === J(FL.fingerJoints(s))), J({ joints: skin.length }));
const parts = E.animations.map((c) => ({ c, p: FL.splitBody(c) }));
ok("!! every one of the 36 body clips splits into its body and 15 finger rotations a hand, losing no track and keeping its length",
    parts.length === 36 && parts.every(({ c, p }) => p.l.tracks.length === 15 && p.r.tracks.length === 15 && p.body.tracks.length + 30 === c.tracks.length && !p.body.tracks.some((t) => FINGER.has(t.name.split(".")[0]) && t.name.endsWith(".quaternion")) &&
        [p.body, p.l, p.r].every((x) => x.duration === c.duration)), J({ tracks: [...new Set(E.animations.map((c) => c.tracks.length))] }));
ok("the page's menus name real clips: every emote's clip is in the character file, and every hand motion has a clip for each hand",
    emo.emotes.flatMap((e) => e.clips).every((n) => E.animations.some((a) => a.name === n)) && emo.emotes.flatMap((e) => e.clips).length === 36 && cat.takes.length === 64 && cat.takes.every((t) => FL.SIDES.every((s) => H.animations.some((a) => a.name === `${t.id}_${s}`))));

// 3. the layer moves the fingers and nothing else: two characters in step, one with the body clip alone (three's own mixer, no code of ours)
const plain = await load(WHO), pose = (root) => new Map(skin.map(({ name }) => { const o = root.getObjectByName(name); return [name, [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()]]; }));
const same = (a, b) => a.every((v, i) => v === b[i]), turn = (a, b) => deg(new THREE.Quaternion(...a.slice(3, 7)).normalize().angleTo(new THREE.Quaternion(...b.slice(3, 7)).normalize()));
const quatAt = (clip, joint, t) => { const tr = clip.tracks.find((x) => x.name === `${joint}.quaternion`); return [0, 0, 0, ...tr.createInterpolant().evaluate(t), 1, 1, 1]; };
const TAKES = ["Point", "Handle", "Ripple", "Two", "Flinch", "Crimp"];
const tally = { frames: 0, moved: 0, offLayer: 0, least: Infinity };
for (const [i, body] of E.animations.entries()) {
    const id = TAKES[i % TAKES.length], sides = [["l"], ["r"], ["l", "r"]][i % 3], mixer = new THREE.AnimationMixer(plain.scene); mixer.clipAction(body).play();
    const L = new FL.FingerLayer(E.scene).playBody(body); for (const s of sides) L.lay(s, source[s].clip(id), { fade: 0 });
    const layered = new Set(sides.flatMap((s) => FL.fingerJoints(s))), clip = Object.fromEntries(sides.map((s) => [s, source[s].clip(id)])); let t = 0, most = 0;
    for (let k = 0; k < 6; k++) { const dt = 0.31; t += dt; mixer.update(dt); L.update(dt); const a = pose(plain.scene), b = pose(E.scene); tally.frames++;
        for (const [name, v] of b) if (!layered.has(name)) { if (!same(v, a.get(name))) tally.moved++; }
            else { const side = name.slice(-1), want = quatAt(clip[side], name, t % clip[side].duration); tally.offLayer = Math.max(tally.offLayer, turn(v, want)); most = Math.max(most, turn(v, a.get(name))); } }
    tally.least = Math.min(tally.least, most); L.dispose(); mixer.stopAllAction(); mixer.uncacheRoot(plain.scene);
}
ok("!! over all 36 body clips, every joint outside the layered hand or hands is bit for bit where the body clip alone puts it", tally.frames === 216 && tally.moved === 0, J({ frames: tally.frames, movedJoints: tally.moved }));
ok("!! and the layered fingers follow the hand motion alone, away from the body clip's own fingers", tally.offLayer < 0.01 && tally.least > 10, J({ offTheMotionDeg: +tally.offLayer.toFixed(4), leastBodyClipMovedDeg: r2(tally.least) }));

// 4. fades: weights always add to 1, half way is half way, and a lifted hand is the body clip's again
const still = (name, values) => new THREE.AnimationClip(name, 2, FL.fingerJoints("l").map((j) => new THREE.QuaternionKeyframeTrack(`${j}.quaternion`, [0, 2], [...values, ...values])));
const q = (d) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), d * Math.PI / 180).toArray();
const bodyStill = new THREE.AnimationClip("still", 2, FL.SIDES.flatMap((s) => FL.fingerJoints(s)).map((j) => new THREE.QuaternionKeyframeTrack(`${j}.quaternion`, [0, 2], [...q(0), ...q(0)])));
const F = new FL.FingerLayer(E.scene).playBody(bodyStill), A = still("a", q(80)), B = still("b", q(40)), at = (j = "index_02_l") => r2(deg(2 * Math.acos(Math.min(1, Math.abs(E.scene.getObjectByName(j).quaternion.w))))), seen = {};
const sum = () => F.stack.l.reduce((a, h) => a + h.action.getEffectiveWeight(), F.base.l.getEffectiveWeight()); const sums = [];
F.lay("l", A, { fade: 0.4 }); F.update(0.1); seen.quarter = at(); sums.push(sum()); F.update(0.1); seen.half = at(); seen.cover = r2(F.cover("l")); sums.push(sum()); F.update(0.3); seen.full = at(); seen.other = at("index_02_r");
F.lay("l", B, { fade: 0.4 }); F.update(0.2); seen.change = at(); seen.layers = F.stack.l.length; sums.push(sum()); F.update(0.3); seen.changed = at(); seen.left = F.stack.l.length;
F.lay("l", B, { fade: 0 }); F.update(0.1); seen.again = at(); F.lift("l", { fade: 0.4 }); F.update(0.2); seen.lifting = at(); sums.push(sum()); F.update(0.3); seen.lifted = at(); seen.none = F.stack.l.length; F.dispose();
ok("!! a layer fades in and out, one motion fades into the next, and a lifted hand is the body clip's again; the weights on a hand add to 1 throughout",
    J(seen) === J({ quarter: 20, half: 40, cover: 0.5, full: 80, other: 0, change: 60, layers: 2, changed: 40, left: 1, again: 40, lifting: 20, lifted: 0, none: 0 }) && sums.every((s) => Math.abs(s - 1) < 1e-12), J({ seen, sums }));

// 5. the hand shape survives the move: each finger bone's direction in its own palm, on handcraft's hand and on the character's
const shape = (root, side) => { root.updateMatrixWorld(true); const o = (n) => root.getObjectByName(n); return FL.palmShape(side, (n) => new THREE.Vector3().setFromMatrixPosition(o(n).matrixWorld), (n) => o(n).getWorldQuaternion(new THREE.Quaternion())); };
const put = (root, clip, f) => { for (const t of clip.tracks) root.getObjectByName(t.name.split(".")[0]).quaternion.fromArray(t.values, f * 4); };
const raw = { l: FL.layerSource(hands, who, "l", { fit: false }), r: FL.layerSource(hands, who, "r", { fit: false }) }, off = { turned: [], fitted: [], byName: [] };
for (const t of cat.takes) for (const s of FL.SIDES) { const from = H.animations.find((a) => a.name === `${t.id}_${s}`), to = { turned: raw[s].clip(t.id), fitted: source[s].clip(t.id), byName: FL.byNameClip(hands, t.id, s) };
    for (let f = 0; f < from.tracks[0].times.length; f += 24) { put(H.scene, from, f); const a = shape(H.scene, s); for (const k in to) { put(E.scene, to[k], f); shape(E.scene, s).forEach((v, i) => off[k].push(deg(v.angleTo(a[i])))); } } }
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, stat = Object.fromEntries(Object.entries(off).map(([k, v]) => [k, { mean: r2(mean(v)), max: r2(Math.max(...v)) }]));
ok("!! turned into the character's palm, all 128 finger clips keep their shape: every finger bone within 4 degrees; played by joint name only they are off by 40 or more on average",
    off.turned.length === off.byName.length && off.turned.length > 15000 && stat.turned.max < 4 && stat.byName.mean > 40, J({ bones: off.turned.length, ...stat }));
const apart = off.fitted.filter((v, i) => Math.abs(v - off.turned[i]) > 1).length / off.fitted.length;
ok("and the layer's own clips are the fitted ones: fingers that would meet on the character's thicker hand are moved apart, a few bones in a hundred, by 2 degrees on average at most and 25 at the worst bone",
    apart > 0.01 && apart < 0.3 && stat.fitted.mean < 2 && stat.fitted.max < 25, J({ ...stat.fitted, movedShare: +apart.toFixed(3) }));

// 6. the page, in a real browser
const page = rd("finger-layer.html").toString();
ok("finger-layer.html maps three for the vendored code, loads both vendored files and credits their author and licence",
    /"imports": \{ "three": "\/vendor\/three\/three\.module\.js" \}/.test(page) && page.includes(`/${HANDS}`) && page.includes(`/${WHO}`) && /github\.com\/kevintngo\/emotes/.test(page) && /github\.com\/kevintngo\/handcraft/.test(page) && /both MIT/.test(page));
const SCRIPT = `async () => {
  const $ = (f, id) => f.contentDocument.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = (query) => new Promise((res, rej) => { const f = document.createElement("iframe"); f.style.cssText = "width:900px;height:600px;border:0"; f.src = "/finger-layer.html?shot&" + query; document.body.appendChild(f);
    const end = Date.now() + 60000, look = () => { const d = f.contentDocument; if (d && d.body && d.body.dataset.ready) return setTimeout(() => res(f), 500); if (Date.now() > end) return rej(new Error("not ready: " + query + " " + (d && d.getElementById("msg") || {}).textContent)); setTimeout(look, 100); }; look(); });
  const shot = (f) => { const c = f.contentDocument.querySelector("canvas"), o = document.createElement("canvas"); o.width = 150; o.height = 150; const g = o.getContext("2d"); g.drawImage(c, 0, 0, 150, 150); return g.getImageData(0, 0, 150, 150).data; };
  const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  const lit = (a) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] > 300) n++; return n; };
  const snap = async (query) => { const f = await open(query), v = { px: shot(f), state: $(f, "state").textContent }; f.remove(); return v; };
  const W = "t=1.6&body=RoyalWave&side=r&", [on, none, naive, point, leftOn, leftNone, clap] = await Promise.all([W + "view=r&hand=Handle", W + "view=r&hand=", W + "view=r&hand=Handle&naive", W + "view=r&hand=Point", W + "view=l&hand=Handle", W + "view=l&hand=", "t=0&body=SlowClap&side=b&view=b&hand="].map(snap));
  const out = { lit: lit(on.px), layer: differ(on.px, none.px), naive: differ(on.px, naive.px), another: differ(on.px, point.px), leftAlone: differ(leftOn.px, leftNone.px), state: on.state, none: none.state, wrong: naive.state };
  const f = await open(W + "view=l&hand=Handle"); out.menus = [$(f, "body").options.length, $(f, "hand").options.length];
  const set = async (id, v) => { const e = $(f, id); e.value = v; e.dispatchEvent(new Event("change")); await wait(400); return $(f, "state").textContent; }, press = async (id) => { $(f, id).click(); await wait(400); return $(f, "state").textContent; };
  let a = shot(f); out.left = await press("sideL"); let b = shot(f); out.leftMoves = differ(a, b); out.both = await press("sideB"); out.other = await set("hand", "Point");
  await press("viewB"); out.body = await set("body", "SlowClap"); out.off = await set("hand", ""); a = shot(f); out.clap = differ(a, clap.px); out.clapLit = lit(a);
  await press("play"); await wait(500); b = shot(f); out.plays = differ(a, b); await press("play"); a = shot(f); await wait(400); out.paused = differ(a, shot(f));
  return out; }`;
const rr = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, timeoutMs: 150000 });
if (rr.skipped) console.log(`  ----  the page rows were not run: ${rr.reason}`);
else { const x = rr.result || {}, note = J({ ok: rr.ok, reason: rr.reason, x, errors: rr.pageErrors });
    ok("!! the page draws the hand: the layer changes the picture of the hand it is on, and not the other hand; another motion draws another hand; leaving out the turn into the character's palm changes it too",
        rr.ok && (rr.pageErrors || []).length === 0 && x.lit > 1000 && x.layer > 200 && x.naive > 200 && x.another > 200 && x.leftAlone === 0, note);
    ok("!! and its controls do what they say, paused or playing: either hand, both, another motion, another body clip (the same picture as opening the page on it), none, play and pause",
        J(x.menus) === J([36, 65]) && x.state === "15 finger joints follow Power grip; the other 38 follow Royal Wave." && x.none === "All 53 joints follow Royal Wave." && /bend sideways\.$/.test(x.wrong || "") &&
        x.left === x.state && x.leftMoves > 200 && x.both === "30 finger joints follow Power grip; the other 23 follow Royal Wave." && x.other === "30 finger joints follow Point to a landmark; the other 23 follow Royal Wave." &&
        x.body === "30 finger joints follow Point to a landmark; the other 23 follow Slow Clap." && x.off === "All 53 joints follow Slow Clap." && x.clap === 0 && x.clapLit > 200 && x.plays > 20 && x.paused === 0); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
