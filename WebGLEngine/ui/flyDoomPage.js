// WebGLEngine/ui/flyDoomPage.js -- 2026-12-27 -- the page of the fly in Doom, /doom/ (ai-bridge/doomHost.js): the game, the fly's eyes, and who drives. In a frame of Avatar Town only the eyes are used.
// 2026-12-28, Keith: "Do all six" (2: Doom catches up with Quake): with ?duel or ?cup in the address two flies live in it (ui/flyDoomTwo.mjs), and in Avatar Town it can be your own scanned room (world/roomDoom.mjs).
// Gates: tools/ship/flyDoom-selfcheck.mjs, flyDoomTwo-selfcheck.mjs, roomDoom-selfcheck.mjs.
"use strict";
import { createFlyView } from "./flyTv.mjs";
import { createDoom, createDoomFly, wadInside, FACE, TIC } from "./flyDoom.mjs"; import { wear, arm } from "./flyDoomFace.mjs"; import { arenasOf, mapsOf } from "./flyDoomMap.mjs"; import { createDoomPair, createDoomRing, rivalOf } from "./flyDoomTwo.mjs";
import { createMatch } from "./flyQuakeMatch.mjs"; import { createCup, CUP_LONG, CUP_REST, CUP_TO } from "./flyCup.mjs"; import { intoWad } from "../world/roomDoom.mjs"; import { createSteadyClock } from "./steadyClock.mjs";

const top = window.top === window, view = createFlyView({ faces: FACE }), atlas = Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }), a = atlas.getContext("2d", { willReadFrequently: true });
const screen = Object.assign(document.createElement("canvas"), { width: 640, height: 400 }), note = document.createElement("div"); note.textContent = "Starting the game\u2026";
async function main() {
    const get = async (name) => { const r = await fetch("/doom/" + name); if (!r.ok) throw new Error(r.status === 403 ? "Only the computer that runs SweK can run the game." : `The bridge did not give ${name} (${r.status}).`); return r; };
    const s = await (await get("status")).json(); if (!s.port) throw new Error(`Put doom.wasm in ${s.dir} first.`);
    let wads = s.wad ? [new Uint8Array(await (await get(encodeURIComponent(s.wad))).arrayBuffer())] : [], wasm = await WebAssembly.compileStreaming(get("doom.wasm"));
    const how = new URLSearchParams(location.search), CUP = how.has("cup"), DUEL = CUP || how.has("duel"), room = (() => { try { return window.parent !== window && window.parent.swekLevel || null; } catch (e) { return null; } })(); if (room && room.doom) wads = [intoWad(wads[0] || await wadInside(wasm), room.doom), ...wads.slice(1)];
    const g = screen.getContext("2d"), picture = g.createImageData(640, 400), out = new Uint32Array(picture.data.buffer);
    const onFrame = top ? (bgra) => { const d = new Uint32Array(bgra.buffer, bgra.byteOffset, out.length); for (let i = 0; i < out.length; i++) { const c = d[i]; out[i] = 0xff000000 | (c & 0xff) << 16 | (c & 0xff00) | (c >> 16 & 0xff); } g.putImageData(picture, 0, 0); } : null;
    // 2026-12-27 -- its own face in the bar. Without the picture of it the marine's stays; so with its legs round the pistol
    const sheet = async (n) => { if (top || DUEL) try { const r = await fetch(new URL(`../vendor/flybody/${n}`, import.meta.url)); if (r.ok) { const i = await createImageBitmap(await r.blob(), { premultiplyAlpha: "none" }), c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); } } catch (e) { /* so be it */ } return null; }, [heads, hands] = await Promise.all(["heads-doom.png", "gun-doom.png"].map(sheet));
    if (DUEL) return two({ wasm, wads, cup: CUP, room: !!(room && room.doom), dress: (b) => { if (heads) wear(b, heads); if (hands) arm(b, hands); } });
    let faces = 0, guns = 0; const doom = await createDoom({ wasm, wads, onFrame, bar: top, dress: top ? (b) => { if (heads) faces += wear(b, heads); if (hands) guns += arm(b, hands); } : null }); doom.start();
    let kills = 0; const again = (f, d, eye) => { const L = f.lens, t = d.tics / 35; if (!L || L.off || (t >= L.t && t - L.t < L.each)) return; pace(L, t); paint(L.canvas, d.sight(eye(d.me), f.roll)); L.took(t); };
    const fly = createDoomFly(doom, { onJump: (side) => view.say(side, side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${side}`), onLook: (px) => { a.putImageData(new ImageData(px, 5 * FACE, FACE), 0, 0); view.draw(atlas, atlas); } });
    let last = performance.now(), owed = 0; const go = setInterval(() => {
        const now = performance.now(); owed = Math.min(owed + (now - last) / 1000, 4 * TIC); last = now;   // where this computer is too slow for it, the game goes slower
        try { while (owed >= TIC) { owed -= TIC; fly.step(); again(fly, doom, eyeOf(fly)); } } catch (e) { clearInterval(go); fly.error = String((e && e.message) || e); note.textContent = `The game stopped: ${fly.error}`; }
    }, 1000 / 70);
    window.flyDoom = Object.assign(fly, { view, doom, faces, guns, tally: () => { const m = doom.me; if (m.kills < kills) kills = 0; kills = m.kills; return { t: doom.tics / 35, map: "", duel: false, final: false, over: false, winner: -1, flies: [{ name: "The fly", health: m.health, kills }] }; } }); if (!top) return;
    const KEYS = { ArrowLeft: "LEFTARROW", ArrowRight: "RIGHTARROW", ArrowUp: "UPARROW", ArrowDown: "DOWNARROW", ",": "STRAFE_L", ".": "STRAFE_R", Control: "FIRE", " ": "USE", Shift: "SHIFT", Tab: "TAB", Escape: "ESCAPE", Enter: "ENTER", Backspace: "BACKSPACE", Alt: "ALT" };
    const hand = (on) => (e) => { const k = KEYS[e.key] ? doom.X["KEY_" + KEYS[e.key]] : e.key.length === 1 && e.key.charCodeAt(0) < 128 ? e.key.toLowerCase() : null; if (fly.driving || k === null || e.metaKey) return; doom.key(k, on); e.preventDefault(); };
    addEventListener("keydown", hand(true)); addEventListener("keyup", hand(false)); addEventListener("blur", () => { for (const k of Object.values(KEYS)) doom.key(doom.X["KEY_" + k], false); });
    const who = document.createElement("button"); who.type = "button"; const say = () => { who.textContent = fly.driving ? "The fly drives. Take over" : "You drive. Give it back"; };
    who.addEventListener("click", () => { fly.driving = !fly.driving; if (!fly.driving) fly.release(); say(); who.blur(); }); say(); box.append(view.canvas, who, note);
    setInterval(() => { if (!fly.error) note.textContent = `jumped ${fly.jumps}, bumped ${fly.bumps}, climbed ${fly.climbed}, flew ${fly.flights}, died ${fly.deaths}` + (fly.driving ? "" : " \u00b7 arrows walk, Ctrl shoots, Space opens"); }, 500);
}
/** How high its eye is: on its feet, in the air, or upside down. */
const eyeOf = (f) => (me) => (f.climb || f.roll || f.flight ? me.z + 28 + 13 * Math.cos(f.roll * Math.PI / 180) : me.eye);
/** So many pictures a second of the game for the best moments (ui/flyReel.mjs), and fewer where the game goes slower than life. */
function pace(L, t) { const now = performance.now(), real = (now - L.at) / 1000, went = t - L.t; if (went > 0 && went < 2 && real > 0) L.each = Math.max(1 / 12, Math.min(0.4, L.each * 0.8 + 0.2 / 12 / Math.min(1, Math.max(0.2, went / real)))); L.t = t; L.at = now; }
/** Doom's picture (blue first) onto a canvas: the middle of it, as wide as the canvas is. Doom's dots are taller than they are wide: 640 x 400 of them are 4 to 3. */
const sheet9 = document.createElement("canvas"); sheet9.width = 640; sheet9.height = 400; const s9 = sheet9.getContext("2d"), i9 = s9.createImageData(640, 400), o9 = new Uint32Array(i9.data.buffer);
function paint(to, dots) { for (let i = 0; i < o9.length; i++) { const c = dots[i]; o9[i] = 0xff000000 | (c & 0xff) << 16 | (c & 0xff00) | (c >> 16 & 0xff); } s9.putImageData(i9, 0, 0); const g = to.getContext("2d"), h = 640 * to.height / to.width * 400 / 480; g.drawImage(sheet9, 0, (400 - h) / 2, 640, h, 0, 0, to.width, to.height); }

/** Two flies against each other. window.flyDoom is the first, and .other the second, with what the town's big screen asks of two in Quake. */
async function two({ wasm, wads, cup: isCup, room, dress }) {
    const own = wads[0] || await wadInside(wasm), arenas = room ? [] : arenasOf(own); if (!room && !arenas.length) throw new Error("This WAD has no level with four places to begin a match at."); const pair = await createDoomPair({ wasm, wads, dress, map: arenas[0] || mapsOf(own)[0] }), KEPT = "swek.fly.cups.doom";
    const flies = [0, 1].map((i) => {
        const view9 = i ? createFlyView({ faces: FACE }) : view, c = i ? Object.assign(document.createElement("canvas"), { width: 5 * FACE, height: FACE }) : atlas, x = i ? c.getContext("2d", { willReadFrequently: true }) : a, f = createDoomFly(pair.seats[i], { duel: rivalOf(pair, i), onJump: (side) => view9.say(side, side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${side}`), onLook: (px) => { x.putImageData(new ImageData(px, 5 * FACE, FACE), 0, 0); view9.draw(c, c); } }); f.view = view9; f.frames = 0; return f;
    }), [one, other] = flies; one.other = other; other.other = one; let cups = null; try { cups = JSON.parse(localStorage.getItem(KEPT)); } catch (e) {} const cup = isCup ? createCup({ cups }) : null, match = createMatch(cup ? { to: CUP_TO, long: CUP_LONG, rest: CUP_REST } : {}), ring = createDoomRing(pair, flies, { match, cup, arenas, keep: (l) => { try { localStorage.setItem(KEPT, JSON.stringify(l)); } catch (e) {} } });
    one.match = match; one.tally = ring.tally; if (cup) one.newCup = ring.newCup;
    /** A friend's hands on the second one's place (ui/flyQuakeHands.mjs), or null: the fly's again. */ other.hands = (h) => { if (other.driving && h) other.release(); other.driving = !h; if (!h) { pair.seats[1].hands(null); return; } if (h.left) pair.seats[1].turn(h.left); pair.seats[1].hands(h); };
    const shown = () => { for (const f of flies) { const d = pair.seats[flies.indexOf(f)], L = f.lens, t = pair.time, now = performance.now(), eye = () => eyeOf(f)(d.me); if (f.window && now - (f.drawn || 0) > 32) { f.drawn = now; paint(f.window, d.sight(eye(), f.roll)); f.frames++; label(f.window, d.me); } if (L && !L.off && !(t >= L.t && t - L.t < L.each)) { pace(L, t); paint(L.canvas, d.sight(eye(), f.roll)); L.took(t); } } if (top) { const f = flies[seen], d = pair.seats[seen]; paint(screen, d.sight(eyeOf(f)(d.me), f.roll)); } };
    const label = (c, me) => { const g = c.getContext("2d"); g.font = "600 22px system-ui, sans-serif"; g.textBaseline = "bottom"; g.fillStyle = "#000a"; g.fillText(`Health ${Math.max(0, me.health)}`, 17, c.height - 9); g.fillStyle = "#fff"; g.fillText(me.dead ? "Dead. Jump to start again." : `Health ${Math.max(0, me.health)}`, 16, c.height - 10); };
    window.flyDoom = Object.assign(one, { pair, cup }); let seen = 0, last = performance.now(), owed = 0; const steady = createSteadyClock();
    if (top) { screen.width = 960; screen.height = 540; screen.style.aspectRatio = "16/9"; const swap = document.createElement("button"); swap.type = "button"; swap.textContent = "Look out of the other one"; swap.addEventListener("click", () => { seen = 1 - seen; swap.blur(); }); box.append(one.view.canvas, other.view.canvas, swap, note); other.view.canvas.style.cssText = "display:block;width:100%"; setInterval(() => { const w = match.who; if (!one.error) note.textContent = (cup && cup.last && `${cup.says()}. ${cup.then()}`) || match.says(w) || `${cup ? cup.says() + ". " : ""}${w[0]} ${match.score[0]}, ${w[1]} ${match.score[1]}`; }, 300); }
    for (;;) { await steady.pause(12); const now = performance.now(); owed = Math.min(owed + (now - last) / 1000, 4 * TIC); last = now; try { let went = false; while (owed >= TIC) { owed -= TIC; for (const f of flies) f.step(); pair.tick(); ring.step(); went = true; } if (went) shown(); } catch (e) { one.error = String((e && e.message) || e); note.textContent = `The game stopped: ${one.error}`; steady.stop?.(); return; } }
}
const box = document.createElement("div");
if (top) {
    document.body.style.cssText = "margin:0;background:#000;color:#fff;font:14px system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:center;padding:12px;box-sizing:border-box";
    screen.style.cssText = "width:min(100%,960px);aspect-ratio:4/3;image-rendering:pixelated;flex:3 1 480px;min-width:0"; view.canvas.style.cssText = "display:block;width:100%"; box.style.cssText = "flex:1 1 300px;min-width:0;display:grid;gap:8px"; box.append(note); document.body.append(screen, box);
}
main().catch((e) => { note.textContent = String((e && e.message) || e); window.flyDoomError = note.textContent; });
