// WebGLEngine/tools/ship/avatarVoice-selfcheck.mjs -- 2026-12-23
//
// The gate for what the avatars are told beside a feeling: the moves the AI may name (ui/aiFeeling.mjs, ui/avatarFeelings.mjs), how far open
// the mouth is (ui/mouthLevel.mjs) and the engine's own moods (ui/engineMoods.mjs), each taken the whole way through server.html to an avatar.
// Run: node tools/ship/avatarVoice-selfcheck.mjs (about half a minute; two headless pages at once). No voice is heard: section 3 stands in for the
// browser's speech, and hands the measured voice a tone in place of what /tts/speak renders.
// Broken on copies 2026-12-23, each caught: the AI's move ignored, the level not relayed, a game won twice, a mouth open all the time, muting that leaves the
// sound playing, old live lines kept.
// 2026-12-25: "shut in the silence" went red whenever the computer was busy, and it was the page and not the test: a head told only that somebody talks moves its mouth by a rhythm of its own until the first
// loudness comes. server.html sends the shut mouth first now.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as A from "../../ui/aiFeeling.mjs";
import * as F from "../../ui/avatarFeelings.mjs";
import * as M from "../../ui/mouthLevel.mjs";
import * as E from "../../ui/engineMoods.mjs";
import { REACTIONS } from "../../fx/avatar/blobAvatar.js";
import { ACCENT_NAMES } from "../../vendor/visi/accents.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const file = (f) => fs.readFileSync(path.join(ENG, f)), glb = (f) => { const b = file(f); return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()); };
const clips = (f) => glb(f).animations.map((a) => a.name), PERSON = "vendor/emotes/pack/Emotes.glb";

// 1. moves
{
    const R = (s) => { const r = A.readReply(s); return [r.feeling, r.move, r.text]; };
    ok("!! a second tag names a move, in either order; a move not on the list is none; both tags come off", J(R("[feeling: warm] [move: bow] Hi.")) === J(["warm", "bow", "Hi."]) && J(R("[move: Dance]\n[feeling: calm]\nHi.")) === J(["calm", "dance", "Hi."]) && J(R("[feeling: warm][move: explode] Hi.")) === J(["warm", null, "Hi."]) && J(R("[move: __proto__] x")) === J([null, null, "x"]) && J(R("Do [move: bow]")) === J([null, null, "Do [move: bow]"]));
    ok("!! every move is offered in the prompt, passes the signal, and is one some body can do", A.MOVES.every((m) => A.SYSTEM.includes(m) && A.cleanSignal({ move: m }).move === m) && A.cleanSignal({ move: "explode" }) === null && J(Object.keys(F.BODY_MOVES).sort()) === J([...A.MOVES].sort()));
    const did = (f) => { const c = clips(f); return Object.fromEntries(A.MOVES.map((m) => [m, c[F.moveClip(m, c)] || null]).filter(([, c]) => c)); };
    const person = did(PERSON), robot = did("GPU_Assets/RobotExpressive.glb"), man = did("GPU_Assets/StickMan.glb");
    ok("!! the person does all of them but the nod and the jump, each with a clip of its own", J(A.MOVES.filter((m) => !person[m])) === J(["nod", "jump"]) && new Set(Object.values(person)).size === A.MOVES.length - 2 && person.wave === "RoyalWave" && person.bow === "CurtainCall", J(person));
    ok("the robot and the stick man do the ones they ship", robot.cheer === "ThumbsUp" && robot.jump === "Jump" && !robot.bow && man.cheer === "Cheer" && man.shake === "No" && man.dance === "Dance" && !man.guitar, J([robot, man]));
    ok("!! a move the model has takes the place of the feeling's own gesture, the face stays, and one it lacks changes nothing", J(F.rigLook("warm", ["Smile"], ["Wave", "Bow"], "bow")) === J({ morphs: { Smile: 0.6 }, clip: 1 }) && J(F.rigLook("warm", ["Smile"], ["Wave"], "bow")) === J(F.rigLook("warm", ["Smile"], ["Wave"])) && F.rigLook(null, [], ["Bow"], "bow").clip === 0);
    const head = file("thead.html").toString(), bot = file("ui/swekRobot.js").toString(), all = Object.values(F.BODY_MOVES);
    ok("!! every other body's word is one it knows: the blobulator's, Visi's, the talking head's and the SVG robot's", all.every((b) => (!b.blob || REACTIONS[b.blob]) && (!b.visi || ACCENT_NAMES.includes(b.visi)) && (!b.head || head.includes(`case "${b.head}":`)) && (!b.robot || new RegExp(`FX = .*"${b.robot}"`).test(bot))));
}
// 2. the mouth, the moods, the file
{
    const m = M.createTextMouth("mama papa", 1), at = (i) => (1000 * (i + 1e-6)) / M.LETTERS_PER_S; m.start(0);
    const free = [0, 1, 2, 3, 4].map((i) => +m.level(at(i)).toFixed(2)); m.boundary(5, 5000);
    ok("!! the mouth is shut on m and p, open on a and shut between words", J(free) === J([0, 1, 0, 1, 0]) && +m.level(5000).toFixed(2) === 0 && +m.level(5000 + at(1)).toFixed(2) === 1, J(free));
    m.start(0); m.boundary(0, 0); const waits = m.level(at(6)); m.boundary(5, 9000);
    ok("!! a voice that reports its words is waited for at the end of each and joined again at the next; the end of the text is shut", waits === 0 && +m.level(9000 + at(1)).toFixed(2) === 1 && m.level(99999) === 0 && M.createTextMouth("aaa").level(5) === 0);
    const tone = (a) => Float32Array.from({ length: 1024 }, (_, i) => a * Math.sin(i / 5));
    ok("loudness is 0 for silence and room noise, 1 at most, and rises with the sound", M.loudness(tone(0)) === 0 && M.loudness(tone(0.01)) === 0 && M.loudness(tone(1)) === 1 && M.loudness(tone(0.1)) < M.loudness(tone(0.2)));
    let t = 0, robot = false; const sent = [], e = E.createEngineMoods({ emit: (k, d) => sent.push(d), now: () => t, hasRobot: () => robot }), lines = () => sent.length;
    ok("log lines: a warning worries, a finished job is a nod, a peer is waved at, an error and small talk are left alone", J(["warn:x", "log:sync complete", "log:peer joined", "error:bad", "log:checking", "success:x"].map((s) => { const [level, msg] = s.split(":"); return E.moodOfLine({ level, msg }); })) === J(["warning", "done", "hello", null, null, "success"]));
    ok("every mood is a feeling and a move from the AI's lists", Object.values(E.MOODS).every((x) => { const s = A.cleanSignal(x); return s.feeling === x.feeling && s.move === x.move; }));
    e.line({ level: "warn" }); t = 5000; e.line({ level: "warn" }); const throttled = lines(); e.tell("testsPassed"); const told = lines(); t = 60000; robot = true; e.line({ level: "warn" }); const left = lines(); robot = false;
    ok("!! log lines are held to one in a while, a test result is not, and an SVG robot reads the log for itself", J([throttled, told, left]) === J([1, 2, 2]));
    e.ai({ activity: "thinking" }); t += 5000; e.tell("gameWon"); e.ai({ activity: "idle", feeling: "calm" }); t += 1000; e.tell("gameWon"); e.talking(true); t += 60000; e.tell("gameWon"); e.talking(false); t += 100; e.tell("gameWon"); const quiet = lines(); t += 9000; e.tell("gameWon"); e.ai({ activity: null, feeling: "warm", from: "engine" }); e.tell("gameLost");
    ok("!! while the AI thinks, looks or speaks the engine shows nothing; afterwards it does, and its own mood is not taken for the AI's", J([quiet, lines()]) === J([2, 4]) && sent.at(-1).feeling === "deflated" && sent.at(-1).from === "engine" && !e.tell("constructor"), J([quiet, lines()]));
}
{   // ai-bridge/ttsBridge.js: a line played once does not stay on the disk
    const dir = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "tts-")), bin = path.join(dir, "piper"), out = path.join(dir, "out"); fs.mkdirSync(out);
    fs.writeFileSync(bin, "#!/bin/sh\ncat > \"$4\"\n", { mode: 0o755 }); fs.writeFileSync(path.join(dir, "c.json"), J({ engine: "piper", piperBin: bin, piperModel: "m" }));
    const keep = process.env; Object.assign(process.env, { TTS_OUT: out, TTS_CONFIG: path.join(dir, "c.json") }); const old = path.join(out, "live_old.wav"), kept = path.join(out, "tts_1.wav"); for (const f of [old, kept]) { fs.writeFileSync(f, "x"); fs.utimesSync(f, 1, 1); }
    if (process.platform !== "win32") {
        const tts = createRequire(import.meta.url)("../../ai-bridge/ttsBridge.js"), a = await tts.speak({ text: "hi", live: true }), b = await tts.speak({ text: "hi" });
        ok("!! a live line is written as live_*, one older than five minutes goes, and an ordinary render is kept", a.ok && /\/live_tts_\d+\.wav$/.test(a.wav) && fs.existsSync(path.join(out, path.basename(a.wav))) && !fs.existsSync(old) && fs.existsSync(kept) && /\/tts_\d+\.wav$/.test(b.wav), J([a, b]));
    }
    delete keep.TTS_OUT; delete keep.TTS_CONFIG; fs.rmSync(dir, { recursive: true });
}
// 3. on server.html
const HEAD = (mode) => `localStorage.setItem("swek.serverAvatarMode", "${mode}"); const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 20000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(30); } };
    const f = document.createElement("iframe"); f.style.cssText = "width:1200px;height:800px"; f.src = "/server.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r);
    const w = f.contentWindow, d = w.document, $ = (id) => d.getElementById(id), face = () => d.querySelector('iframe[src*="${mode === "visi" ? "visi" : "avatarstage"}"]').contentWindow, data = () => face().document.body.dataset, out = {};
    await until(() => ${mode === "visi" ? `data().visi === "running"` : `data().ai === "ready" && face().avatarStage && face().avatarStage.clipNames().length`}); await until(() => w._swekMoods);
    let u = null; Object.defineProperty(w, "speechSynthesis", { configurable: true, value: { cancel() {}, speak(x) { u = x; }, speaking: false, pending: false } });`;
const STAGE = `async () => { ${HEAD("stickman")}
    const s = face().avatarStage, jaw = () => s.jawLevel(), peak = async (ms) => { let m = 0; for (const t = performance.now(); performance.now() - t < ms; await wait(15)) m = Math.max(m, jaw()); return m; };
    w.dispatchEvent(new w.CustomEvent("swek:ai", { detail: { activity: "idle", feeling: "warm", move: "dance" } })); out.move = [!!(await until(() => s.clipNow() === "Dance", 4000)), data().shown];
    $("tickMute").click(); await wait(400); w.speakAloud("mmmmmmmmmmmmmmmm aaaaaaaaaaaaaaaa"); u.onstart(); u.onboundary({ name: "word", charIndex: 0 }); await wait(500); const shut = await peak(400); u.onboundary({ name: "word", charIndex: 17 }); const open = await peak(900); u.onend(); await wait(700);
    out.words = [shut < 0.05, open > 0.8, jaw() < 0.05, data().talking]; out.levels = [shut, open, jaw()];
    // the measured voice: half a second of silence, then a tone
    const rate = 8000, n = rate * 2, b = new DataView(new ArrayBuffer(44 + 2 * n)), str = (o, x) => [...x].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); str(0, "RIFF"); b.setUint32(4, 36 + 2 * n, true); str(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, rate, true); b.setUint32(28, 2 * rate, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); str(36, "data"); b.setUint32(40, 2 * n, true);
    for (let i = 0; i < n; i++) b.setInt16(44 + 2 * i, i < n / 2 ? 0 : 16000 * Math.sin(i / 3), true); const url = URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
    const asked = []; let answer = { ok: true, wav: url }; const real = w.fetch.bind(w); w.fetch = (x, o) => { if (String(x) === "/tts/speak") { asked.push(JSON.parse(o.body)); return Promise.resolve(new Response(JSON.stringify(answer))); } return real(x, o); };
    $("tickLips").click(); u = null; w.speakAloud("hello there"); out.started = !!(await until(() => data().talking === "true", 6000)); const silent = await peak(600), loud = await (async () => { let m = 0; for (const t = performance.now(); performance.now() - t < 6000 && data().talking === "true"; await wait(15)) m = Math.max(m, jaw()); return m; })();
    out.sound = [silent < 0.2, loud > 0.8, data().talking, u === null]; out.heard = [silent, loud]; out.asked = asked;
    answer = { ok: false, error: "no voice here" }; w.speakAloud("again"); out.fallback = !!(await until(() => u && u.text === "again", 3000));
    answer = { ok: true, wav: url }; w.speakAloud("stop me"); await until(() => data().talking === "true", 6000); $("tickMute").click(); out.muted = !!(await until(() => data().talking === "false", 1500));
    return out; }`;
const MOODS = `async () => { ${HEAD("visi")}
    const { tellAvatars } = await import("/ui/engineMoods.mjs"), game = {}; out.tell = [tellAvatars("gameWon", game), tellAvatars("gameWon", game), tellAvatars("nonsense")]; out.won = !!(await until(() => data().feeling === "delighted", 5000));
    w._swekPush({ t: Date.now(), level: "warn", msg: "the disk is nearly full" }); out.warned = !!(await until(() => data().feeling === "unsure", 5000));
    await wait(200); let level = null; const v = face(); v.addEventListener("message", (e) => { if (e.data && e.data.type === "swek:mouth") level = e.data.level; }); w.dispatchEvent(new w.CustomEvent("swek:mouth", { detail: { level: 7 } })); await wait(150); out.clamped = level; level = null; w.dispatchEvent(new w.CustomEvent("swek:mouth", { detail: { level: "x" } })); await wait(150); out.dropped = level;
    const real = w.fetch.bind(w); w.fetch = (x, o) => (String(x) === "/verify/gates" ? Promise.resolve(new Response(JSON.stringify({ ok: false, fail: 2, code: 1, tail: "" }))) : real(x, o)); const seen = []; w.addEventListener("swek:ai", (e) => seen.push(e.detail)); $("rvGates").click(); await until(() => seen.length, 3000); out.failed = seen[0];
    return out; }`;
const [stage, moods] = await Promise.all([STAGE, MOODS].map((script) => runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 100000 })));
if (stage.skipped) console.log(`  ----  the browser rows were not run: ${stage.reason}`);
else {
    const x = stage.result || {}, y = moods.result || {};
    ok("!! the stick man does the move the AI named, with the feeling's face", J(x.move) === J([true, '[{"Smile":0.6},"Dance"]']), J(x.move) + (stage.ok ? "" : stage.reason));
    ok("!! with the browser's voice its jaw is shut through the m's, opens for the a's, and shuts at the end", J(x.words) === J([true, true, true, "false"]), J(x.levels));
    ok("!! with this computer's voice the jaw follows the sound itself: shut in the silence, open in the tone; the browser's voice stays quiet", x.started === true && J(x.sound) === J([true, true, "false", true]) && J(x.asked && x.asked[0]) === J({ text: "hello there", wav: true, live: true }), J([x.started, x.sound, x.heard, x.asked]));
    ok("!! when this computer has no voice the browser's speaks the line, and muting stops a sound that is playing", x.fallback === true && x.muted === true, J([x.fallback, x.muted]));
    ok("!! a game won in another tab delights the face, once a game; a warning in the log worries it", J(y.tell) === J([true, false, false]) && y.won === true && y.warned === true, J(y) + (moods.ok ? "" : moods.reason));
    ok("the relay holds the mouth to 0..1 and drops what is not a number", y.clamped === 1 && y.dropped === null, J([y.clamped, y.dropped]));
    ok("a failed gate run on server.html worries the avatar", y.failed && y.failed.feeling === "unsure" && y.failed.from === "engine", J(y.failed));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
