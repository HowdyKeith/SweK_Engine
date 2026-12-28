// WebGLEngine/ui/flyDoomPage.js -- 2026-12-27 -- the page of the fly in Doom, /doom/ (ai-bridge/doomHost.js): the game, the fly's eyes, and who drives. In a frame of Avatar Town only the eyes are used.
"use strict";
import { createFlyView } from "./flyTv.mjs";
import { createDoom, createDoomFly, FACE, TIC } from "./flyDoom.mjs"; import { wear, arm } from "./flyDoomFace.mjs";

const top = window.top === window, view = createFlyView({ faces: FACE }), atlas = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), a = atlas.getContext("2d", { willReadFrequently: true });
const screen = Object.assign(document.createElement("canvas"), { width: 640, height: 400 }), note = document.createElement("div"); note.textContent = "Starting the game\u2026";
async function main() {
    const get = async (name) => { const r = await fetch("/doom/" + name); if (!r.ok) throw new Error(r.status === 403 ? "Only the computer that runs SweK can run the game." : `The bridge did not give ${name} (${r.status}).`); return r; };
    const s = await (await get("status")).json(); if (!s.port) throw new Error(`Put doom.wasm in ${s.dir} first.`);
    const wads = s.wad ? [new Uint8Array(await (await get(encodeURIComponent(s.wad))).arrayBuffer())] : [], wasm = await WebAssembly.compileStreaming(get("doom.wasm"));
    const g = screen.getContext("2d"), picture = g.createImageData(640, 400), out = new Uint32Array(picture.data.buffer);
    const onFrame = top ? (bgra) => { const d = new Uint32Array(bgra.buffer, bgra.byteOffset, out.length); for (let i = 0; i < out.length; i++) { const c = d[i]; out[i] = 0xff000000 | (c & 0xff) << 16 | (c & 0xff00) | (c >> 16 & 0xff); } g.putImageData(picture, 0, 0); } : null;
    // 2026-12-27 -- its own face in the bar. Without the picture of it the marine's stays; so with its legs round the pistol
    const sheet = async (n) => { if (top) try { const r = await fetch(new URL(`../vendor/flybody/${n}`, import.meta.url)); if (r.ok) { const i = await createImageBitmap(await r.blob(), { premultiplyAlpha: "none" }), c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); } } catch (e) { /* so be it */ } return null; }, [heads, hands] = await Promise.all(["heads-doom.png", "gun-doom.png"].map(sheet));
    let faces = 0, guns = 0; const doom = await createDoom({ wasm, wads, onFrame, bar: top, dress: top ? (b) => { if (heads) faces += wear(b, heads); if (hands) guns += arm(b, hands); } : null }); doom.start();
    const fly = createDoomFly(doom, { onJump: (side) => view.say(side, side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${side}`), onLook: (px) => { a.putImageData(new ImageData(px, 5 * FACE, FACE), 0, 0); view.draw(atlas, atlas); } });
    let last = performance.now(), owed = 0; const go = setInterval(() => {
        const now = performance.now(); owed = Math.min(owed + (now - last) / 1000, 4 * TIC); last = now;   // where this computer is too slow for it, the game goes slower
        try { while (owed >= TIC) { owed -= TIC; fly.step(); } } catch (e) { clearInterval(go); fly.error = String((e && e.message) || e); note.textContent = `The game stopped: ${fly.error}`; }
    }, 1000 / 70);
    window.flyDoom = Object.assign(fly, { view, doom, faces, guns }); if (!top) return;
    const KEYS = { ArrowLeft: "LEFTARROW", ArrowRight: "RIGHTARROW", ArrowUp: "UPARROW", ArrowDown: "DOWNARROW", ",": "STRAFE_L", ".": "STRAFE_R", Control: "FIRE", " ": "USE", Shift: "SHIFT", Tab: "TAB", Escape: "ESCAPE", Enter: "ENTER", Backspace: "BACKSPACE", Alt: "ALT" };
    const hand = (on) => (e) => { const k = KEYS[e.key] ? doom.X["KEY_" + KEYS[e.key]] : e.key.length === 1 && e.key.charCodeAt(0) < 128 ? e.key.toLowerCase() : null; if (fly.driving || k === null || e.metaKey) return; doom.key(k, on); e.preventDefault(); };
    addEventListener("keydown", hand(true)); addEventListener("keyup", hand(false)); addEventListener("blur", () => { for (const k of Object.values(KEYS)) doom.key(doom.X["KEY_" + k], false); });
    const who = document.createElement("button"); who.type = "button"; const say = () => { who.textContent = fly.driving ? "The fly drives. Take over" : "You drive. Give it back"; };
    who.addEventListener("click", () => { fly.driving = !fly.driving; if (!fly.driving) fly.release(); say(); who.blur(); }); say(); box.append(view.canvas, who, note);
    setInterval(() => { if (!fly.error) note.textContent = `jumped ${fly.jumps}, bumped ${fly.bumps}, climbed ${fly.climbed}, flew ${fly.flights}, died ${fly.deaths}` + (fly.driving ? "" : " \u00b7 arrows walk, Ctrl shoots, Space opens"); }, 500);
}
const box = document.createElement("div");
if (top) {
    document.body.style.cssText = "margin:0;background:#000;color:#fff;font:14px system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:center;padding:12px;box-sizing:border-box";
    screen.style.cssText = "width:min(100%,960px);aspect-ratio:4/3;image-rendering:pixelated;flex:3 1 480px;min-width:0"; view.canvas.style.cssText = "display:block;width:100%"; box.style.cssText = "flex:1 1 300px;min-width:0;display:grid;gap:8px"; box.append(note); document.body.append(screen, box);
}
main().catch((e) => { note.textContent = String((e && e.message) || e); window.flyDoomError = note.textContent; });
