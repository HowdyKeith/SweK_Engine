// WebGLEngine/tools/ship/flyKeys-selfcheck.mjs -- 2026-12-27 -- the gate for the fly's jump (ui/flyReact.mjs), its keys (ai-bridge/gameKeys.js, /town/flykeys) and their part of the big screen.
// Run: node tools/ship/flyKeys-selfcheck.mjs (about 25 s; one headless page). The computer's keyboard and windows are stood in for.
// NOT MEASURED: a key reaching a real game, on Windows or Linux; how often it jumps in real play, where walking forward makes things grow too.
"use strict";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createReactor, KEYS, WIDE, STEP } from "../../ui/flyReact.mjs";
import { loomingSquare, translating } from "../../brain/flyEmdLplc2Gf.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const H = 86, rgba = (f) => { const d = new Uint8ClampedArray(4 * WIDE * H); f.data.forEach((v, i) => d.set([v * 255, v * 255, v * 255, 255], 4 * i)); return d; };
const jumps = (frames) => { const r = createReactor(); return frames.map((f) => r.push(rgba(f), WIDE, H, STEP)).filter(Boolean); };
const loom = (more) => loomingSquare({ w: WIDE, h: H, fovDeg: 90, step: STEP, startPx: 4, endPx: 80, rv: 0.12, ...more }).frames;
{
    const mid = jumps(loom()), left = jumps(loom({ cx: 35 })), right = jumps(loom({ cx: WIDE - 36 }));
    ok("!! something coming straight on makes it jump", mid.length >= 1 && mid[0].side === "ahead", J(mid.map((j) => j.side)));
    ok("!! and it knows the side", left.length && left[0].side === "left" && right.length && right[0].side === "right", J([left[0]?.side, right[0]?.side]));
    const none = [loom({ receding: true }), ...["right", "down"].flatMap((direction) => ["bar", "grating"].map((kind) => translating({ kind, direction, speed: 80, w: WIDE, h: H, step: STEP, frames: 30 }).frames))].map((f) => jumps(f).length);
    ok("!! nothing going away, sideways or down does", none.every((n) => n === 0), J(none));
    ok("!! away is the other side", J([KEYS.move.left, KEYS.move.right, KEYS.move.ahead]) === J([["d"], ["a"], ["s"]]));
}
{
    const { createGameKeys } = require("../../ai-bridge/gameKeys.js"); let front = { id: "7", name: "quake" }, t = 1000; const sent = [];
    const os = { front: async () => front, press: async (id, keys) => { if (front.id !== id) return false; sent.push(keys.join("+")); return true; }, leave() {} }, k = createGameKeys({ os, wait: 1, now: () => t });
    ok("!! no key before it is armed", (await k.press(["a"])).ok === false && !sent.length);
    const no = []; for (const name of ["chrome", "explorer", "WindowsTerminal", "gnome-terminal-server", "Code", ""]) { front = { id: "3", name }; no.push((await k.arm()).ok); }
    ok("!! a browser, the file manager, a terminal or an editor is never the game", no.every((x) => x === false), J(no));
    front = { id: "7", name: "quake" }; const a = await k.arm(); await k.press(["a"]); ok("armed on the game, it presses there", a.ok && J(sent) === J(["a"]), J([a, sent]));
    const soon = await k.press(["d"]); t += 2000; front = { id: "8", name: "quake" }; const away = await k.press(["d"]); front = { id: "7", name: "quake" }; t += 2000;
    ok("!! not twice at once, and not when another window is in front", soon.pressed === false && away.pressed === false && sent.length === 1, J([soon.why, away.why]));
    const bad = [await k.press(["enter"]), await k.press(["w", "a", "s"]), await k.press("w"), await k.press(["__proto__"])].map((r) => r.ok); ok("!! only its own five keys", bad.every((x) => x === false) && sent.length === 1, J(bad));
    t += 700000; ok("!! it is over after ten minutes", (await k.press(["a"])).armed === false && sent.length === 1);
    const slow = createGameKeys({ os, wait: 60 }), p = slow.arm(); await new Promise((r) => setTimeout(r, 10)); slow.disarm(); ok("called off while it waits, it is not armed", (await p).ok === false && slow.status().armed === false);
}
{
    const routes = require("../../ai-bridge/routes/town.js"); const asked = [], keys = { status: () => ({ ok: true }), arm: async () => (asked.push("arm"), { ok: true }), press: async () => (asked.push("press"), { ok: true }), disarm: () => ({ ok: true }) };
    const ask = (headers, owner) => new Promise((done) => { if (!routes({ url: "/town/flykeys/arm", method: "POST", headers, resume() {} }, {}, { sendJson: (o, c = 200) => done(c), readJson: () => {}, _isTrustedReq: () => true, links: () => ({}), keys, scanOwner: () => owner })) done(0); });
    const codes = [await ask({ host: "localhost:8787", origin: "https://elsewhere.example" }, true), await ask({ host: "localhost:8787", origin: "http://localhost:8787" }, false), await ask({ host: "localhost:8787", origin: "http://localhost:8787" }, true)];
    ok("!! another website and a guest are refused; the owner's page is not", J(codes) === J([403, 403, 200]) && asked.length === 1, J([codes, asked]));
}
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); const w = f.contentWindow, d = w.document, D = () => d.body.dataset; await until(() => D().town);
    const game = d.createElement("canvas"); game.width = 640; game.height = 360; const g = game.getContext("2d"); let t0 = 0; setInterval(() => { if (!t0) t0 = performance.now(); const s = ((performance.now() - t0) / 1000) % 2.2, side = Math.min(340, 0.12 / Math.max(0.02, 1.2 - s) * 640); g.fillStyle = "#888"; g.fillRect(0, 0, 640, 360); if (s < 1.2) { g.fillStyle = "#000"; g.fillRect(150 - side / 2, 180 - side / 2, side, side); } }, 16);
    w.navigator.mediaDevices.getDisplayMedia = async () => game.captureStream(30);
    const sent = [], real = w.fetch.bind(w); w.fetch = async (u, o) => { if (String(u).startsWith("/town/flykeys")) { sent.push([String(u), o && o.body]); return new w.Response(JSON.stringify({ ok: true, window: "quake", pressed: true }), { headers: { "Content-Type": "application/json" } }); } return real(u, o); };
    const T = w.town, S = T.screen(); Object.assign(T.me(), { x: 8, z: 22.6 }); T.tick(0.05); await S.flyEyes(); await until(() => D().screenFly === "true", 10000);
    const box = [...d.querySelectorAll("#show label")].find((l) => l.textContent === "The fly jumps at what grows").querySelector("input"); out.off = [box.checked, D().flyKeys]; box.click();
    const looks = async (n) => { for (let i = 0; i < n; i++) { T.tick(0.05); await wait(50); } };
    await looks(90); out.unarmed = [Number(D().flyJumps), sent.length];
    [...d.querySelectorAll("#show button")].find((b) => b.textContent === "Let it press keys").click(); await until(() => D().flyKeys === "on", 5000); await looks(90); const press = sent.filter((s) => s[0].endsWith("/press")); out.armed = [D().flyKeys, press.length, press[0] && press[0][1]];
    S.stop(); await wait(100); out.stopped = [D().flyKeys || "", sent.at(-1)[0]]; return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 120000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}; ok("jumping is off until ticked, and so are the keys", J(x.off) === J([false, ""]), J([x.off, b.ok ? "" : b.reason]));
    ok("!! ticked, it jumps at the thing growing in the game, and presses nothing", x.unarmed && x.unarmed[0] > 0 && x.unarmed[1] === 0, J(x.unarmed));
    ok("!! given the keys, a jump presses away from the side it came from", x.armed && x.armed[0] === "on" && x.armed[1] > 0 && x.armed[2] === J({ keys: ["d"] }), J(x.armed));
    ok("!! stopping the screen takes the keys back", J(x.stopped) === J(["", "/town/flykeys/off"]), J(x.stopped));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
