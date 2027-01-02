// WebGLEngine/ui/townWallTv.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2027-01-02 -- TOWN TV ON A WALL OF YOUR OWN ROOM (my-town.html). The owner: "1, 2, 3, 4, and 5", of which 3 was: Town TV on a wall of your scanned room, on a wall you choose.
//
// Town TV is a camera in Avatar Town that finds its own shots (ui/townFilm.mjs, ui/townShow.mjs). Its picture, titles and all, is a canvas on that page. So while this TV is on, Avatar Town runs behind this page, where nobody sees it (avatar-town.html?tv),
// and its canvas is what hangs on the wall. Nothing leaves this computer, and nobody else joins that town.
//   it costs a second town, so it is off until you switch it on, and it stands still while you are not indoors
//   it makes no sound: what Ada and Bo say is written at the foot of the picture, as on any Town TV
//   it cannot take the keys from you: the page behind is inert, and its own calls for them go nowhere
// Where it hangs is kept in this browser, in the metres of that room. Which wall: wallAt of world/townIndoors.mjs. Gate: tools/ship/townWallTv-selfcheck.mjs.
"use strict";
import * as THREE from "three"; import { SCREEN, wallAt } from "../world/townIndoors.mjs";
export const SPOT = "voxelengine.myTv", SOURCE = "/avatar-town.html?tv", PAGE = Object.freeze({ w: 640, h: 360 }), EVERY = 1 / 30, LATE = 90, NAME = "Town TV";
export const WHY = Object.freeze({ small: "This wall is too narrow for a TV.", full: "Something tall stands at this wall. Look at another one.", door: "There is a door in this wall. Look at another one.", room: "Stand in one of your rooms, look at a wall, and press again." });
/** wood(color): a material behind the front door; mark: the renderOrder there; notes: where it is kept; tell(text); changed(). open(src): the page behind, { picture() -> canvas or null, error, run(on), close() }. */
export function createWallTv({ wood, mark, notes = null, tell = () => {}, changed = () => {}, open = openPage }) {
    const root = new THREE.Group(), frame = new THREE.Mesh(new THREE.BoxGeometry(SCREEN.wide + 0.05, SCREEN.high + 0.05, 0.035).translate(0, 0, -0.02), wood(0x16181c)), screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.wide, SCREEN.high), wood(0xffffff)); root.name = "tv"; root.add(frame, screen); frame.renderOrder = screen.renderOrder = mark;
    const note = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }), tiny = Object.assign(document.createElement("canvas"), { width: 8, height: 8 }); let spot = null, page = null, state = "off", since = 0, wait = 0, lit = false, map = null, from = null; try { const q = JSON.parse(notes.getItem(SPOT)); if (q && typeof q.key === "string" && [q.x, q.z, ...q.out].every(Number.isFinite)) spot = { key: q.key, x: q.x, z: q.z, out: q.out.slice(0, 2) }; } catch (e) { /* none yet */ }
    const keep = () => { try { if (spot) notes.setItem(SPOT, JSON.stringify(spot)); else notes.removeItem(SPOT); } catch (e) { /* then only for now */ } };
    /** What is on the screen. A texture keeps the size it was made with, so another canvas, or one that has grown, gets another. */
    function show(c) { const size = c.width + "x" + c.height; if (from !== c || !map || map.userData.size !== size) { if (map) map.dispose(); map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = THREE.LinearFilter; map.userData.size = size; from = c; screen.material.map = map; screen.material.needsUpdate = true; } map.needsUpdate = true; }
    function words(text) { const g = note.getContext("2d"); g.fillStyle = "#07090d"; g.fillRect(0, 0, 640, 360); if (text) { g.fillStyle = "#9fb4cc"; g.font = "26px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(text, 320, 190); } show(note); }
    function off(why = "") { const was = state; state = why ? "failed" : "off"; if (page) page.close(); page = null; words(why ? "No picture" : ""); if (why) tell(why); if (was !== state) changed(); }
    words("");
    return {
        root, get spot() { return spot; }, get state() { return state; }, /** Whether its picture moves. */ get live() { return state === "on" || state === "starting"; }, get page() { return page; }, get canvas() { return from; },
        /** In the rooms as they stand now. rooms: with at and base; inner: the group they are in, in the house's metres. */
        seat(rooms, inner) { root.removeFromParent(); const r = spot && rooms.find((q) => q.key === spot.key); if (!r) return false; const g = new THREE.Group(); g.name = "tvroom"; g.position.set(r.at.x, r.base, r.at.z); g.rotation.y = r.at.turn * Math.PI / 180; root.position.set(spot.x, Math.min(SCREEN.mid, r.size[1] - SCREEN.high / 2 - 0.1), spot.z); root.rotation.y = Math.atan2(spot.out[0], spot.out[1]); g.add(root); inner.add(g); return true; },
        /** On the wall you look at: r the room you are in, x z way of the house, doors of it. Gives whether it hangs there. */
        hang(r, x, z, way, doors) { const q = r ? wallAt(r, x, z, way, doors) : "room"; if (typeof q === "string") { tell(WHY[q]); return false; } spot = { key: r.key, ...q }; keep(); return true; },
        /** Whether you stand before it and look at it. */ before(r, x, z, way) { if (!r || !spot || spot.key !== r.key) return false; const q = wallAt(r, x, z, way); return typeof q !== "string" && q.out[0] === spot.out[0] && q.out[1] === spot.out[1] && Math.hypot(q.x - spot.x, q.z - spot.z) < SCREEN.wide * 0.75; },
        down() { spot = null; keep(); root.removeFromParent(); off(); },
        turn(on = !page) { if (!on) { off(); return; } if (page || !spot) return; lit = false; try { page = open(SOURCE); } catch (e) { off("Town TV could not be started: " + e.message); return; } state = "starting"; since = 0; words("Town TV is starting\u2026"); changed(); },
        /** Before each picture. within: whether you are indoors. Gives whether the screen has changed. */
        step(dt, within) {
            if (!page) return false; page.run(within); if (!within) return false; since += dt; const c = page.picture();
            if ((!c || !lit) && (page.error || since > LATE)) { off("Town TV did not come" + (page.error ? ": " + page.error : "") + "."); return false; } if (!c) return false;
            if (!lit) { const g = tiny.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0, 8, 8); if (!g.getImageData(0, 0, 8, 8).data.some((v, i) => i % 4 < 3 && v > 12)) return false; lit = true; }   // black until the town has been drawn once
            if (state !== "on") { state = "on"; changed(); } wait -= dt; if (wait > 0) return false; wait = EVERY; show(c); return true;
        },
        leave() { root.removeFromParent(); off(); },
    };
}
/** Avatar Town with Town TV on, behind this page. It is as large as a window, or it would not be drawn; the page's own picture lies over it. */
export function openPage(src) {
    const f = Object.assign(document.createElement("iframe"), { src, title: NAME, tabIndex: -1 }); f.inert = true; f.setAttribute("aria-hidden", "true"); f.style.cssText = `position:fixed;left:0;top:0;width:${PAGE.w}px;height:${PAGE.h}px;border:0;z-index:-1;pointer-events:none`; let error = "", on = true; const held = []; document.body.append(f);
    const doc = () => { try { return f.contentDocument; } catch (e) { return null; } }; f.addEventListener("load", () => { const d = doc(), v = d && d.getElementById("voice"), W = f.contentWindow; if (!v) { error = "the page behind it is not Avatar Town"; return; } v.checked = false; W.HTMLElement.prototype.focus = () => {}; const next = W.requestAnimationFrame.bind(W); W.requestAnimationFrame = (g) => (on ? next(g) : held.push(g)); });
    return { frame: f, get error() { const d = doc(); return error || (d && d.body && d.body.dataset.town === "failed" ? "Avatar Town could not be built" : ""); }, picture() { const d = doc(), b = d && d.body; if (!b || b.dataset.town !== "ready" || b.dataset.watch !== "tv") return null; return d.querySelector(`canvas[aria-label="${NAME}"]`); }, /** A browser goes on drawing a page that is hidden, so its next picture is held back instead. */ run(v) { if (document.activeElement === f) f.blur(); if (v === on) return; on = v; if (v) for (const g of held.splice(0)) f.contentWindow.requestAnimationFrame(g); }, close() { f.remove(); } };
}
