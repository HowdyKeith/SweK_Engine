// WebGLEngine/world/townScreenScene.mjs -- 2026-12-25 -- THE BIG SCREEN IN AVATAR TOWN, DRAWN: a picture on two posts, a board that says what it is, a red lamp, and a stand with three things to press.
//
// It is given a <video> or a <canvas> and knows nothing of where that comes from, so what you show and what a friend shows are drawn by the same code. The stand is for a hand in a headset and for the
// mouse: everything on it is in the page's panel too (ui/townScreen.mjs). Gate: tools/ship/townScreen-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { SCREEN, fitIn } from "./townScreen.mjs";
import { plate, wrap, button, slider, INK, DIM, GOLD } from "./townControls.mjs";
import { weld } from "./townThrift.mjs";

const lamb = (color, more = {}) => new THREE.MeshLambertMaterial({ color, ...more }), SILENT = 70, EACH = 26;   // ms without a word from a <video> before it is asked for its pictures, and how often then
const box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lamb(color)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const free = (o) => o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } });

/** ground: how high the grass is. onStop, onPause, onLoud(0 to 100): what the stand's two buttons and its slider do. */
export function createTownScreenScene(scene, { ground = 0.4, onStop = () => {}, onPause = () => {}, onLoud = () => {} } = {}) {
    const root = new THREE.Group(); root.position.set(SCREEN.x, ground, SCREEN.z); root.rotation.y = SCREEN.face; scene.add(root); const { wide: W, high: H, foot } = SCREEN, top = foot + H;
    // the frame, and what it stands on: none of it ever moves
    for (const s of [-1, 1]) root.add(box(0.2, top + 0.2, 0.2, 0x39465a, s * (W / 2 + 0.12), (top + 0.2) / 2, -0.02)); root.add(box(W + 0.06, 0.12, 0.18, 0x39465a, 0, top + 0.09, 0), box(W + 0.06, 0.12, 0.18, 0x39465a, 0, foot - 0.09, 0), box(W, H + 0.06, 0.06, 0x151c28, 0, foot + H / 2, -0.05), box(W + 0.44, foot - 0.32, 0.3, 0x2b3a52, 0, (foot - 0.32) / 2, -0.02));
    const board = plate(4.4, 0.92, { dots: 200 }); board.mesh.position.set(0, 0.78, 0.136); root.add(board.mesh);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), lamb(0x4a1a1d, { emissive: 0xff2a36, emissiveIntensity: 0 })); lamp.position.set(0, top + 0.25, 0); root.add(lamp);

    // the picture: black where it does not reach, and a card when there is none
    const black = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x04060a })); black.position.set(0, foot + H / 2, -0.012); root.add(black);
    const rest = document.createElement("canvas"); rest.width = 1024; rest.height = 576; { const g = rest.getContext("2d"), sky = g.createLinearGradient(0, 0, 0, 576); sky.addColorStop(0, "#1c2f4e"); sky.addColorStop(1, "#0b1220"); g.fillStyle = sky; g.fillRect(0, 0, 1024, 576); g.textAlign = "center"; g.fillStyle = GOLD; g.font = "700 84px system-ui,sans-serif"; g.fillText("The big screen", 512, 262); g.fillStyle = DIM; g.font = "500 36px system-ui,sans-serif"; g.fillText("Your webcam, a window, a film, or a game of pinball", 512, 338); }
    const card = new THREE.CanvasTexture(rest); card.colorSpace = THREE.SRGBColorSpace; const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: card })); pic.position.set(0, foot + H / 2, 0.002); root.add(pic); const cover = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: card })); cover.position.set(0, foot + H / 2, 0.012); cover.visible = false;
    let source = null, map = null, size = "", version = -1, spoke = 0, since = 0; const fit = (w, h) => { const f = fitIn(w, h); pic.scale.set(f.w, f.h, 1); }; fit(1024, 576);
    const dims = () => (!source ? [1024, 576] : source.videoWidth !== undefined ? [source.videoWidth, source.videoHeight] : [source.width, source.height]);

    // the stand
    const stand = new THREE.Group(), desk = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.62), lamb(0x3a4a63)); slab.castShadow = true; stand.position.set(-(SCREEN.stand.x - SCREEN.x), 0, -(SCREEN.stand.z - SCREEN.z)); desk.position.y = 0.96; desk.rotation.x = 0.42; desk.add(slab); stand.add(box(0.14, 0.95, 0.14, 0x5a6c85, 0, 0.47, 0), box(0.5, 0.05, 0.4, 0x5a6c85, 0, 0.025, 0), desk); root.add(stand);
    const put = (c, x, z) => { c.group.position.set(x, 0.045, z); desk.add(c.group); return c; }, loud = put(slider({ name: "loud", label: "Sound", min: 0, max: 100, step: 1, value: 80, long: 0.86, show: (x) => x + "%", onChange: onLoud }), 0, -0.13), stop = put(button({ name: "stop", label: "Stop", color: 0xd8433b, onPress: onStop }), -0.3, 0.16), pause = put(button({ name: "pause", label: "Pause", color: 0x4c7fc4, onPress: onPause }), 0.3, 0.16), all = [loud, stop, pause];
    weld(root, { keep: [desk, lamp] }); root.add(cover); let red = 0;
    return {
        root, pic, lamp, stand, board, controls: () => all.filter((c) => c.group.visible), get source() { return source; }, get red() { return red; }, loud,
        /** Puts a <video> or a <canvas> on it, or with null the card. */
        show(what) { if (what === source) return; if (map) { map.dispose(); map = null; } source = what; size = ""; version = -1; if (what) { map = what.videoWidth !== undefined ? new THREE.VideoTexture(what) : new THREE.CanvasTexture(what); map.colorSpace = THREE.SRGBColorSpace; map.minFilter = THREE.LinearFilter; map.generateMipmaps = false; } pic.material.map = map || card; pic.material.needsUpdate = true; pic.visible = true; if (!what) fit(1024, 576); },
        /** What the board says, and whether the red lamp burns. can: which of the stand's things there is any use for. */
        say({ title, small, live }, can = {}) {
            red = live ? 1 : 0; for (const [c, on] of [[loud, can.loud], [stop, can.stop], [pause, can.pause]]) if (c.group.visible !== !!on) c.group.visible = !!on; if (can.pause) pause.words(can.paused ? "Play" : "Pause");
            board.write([title, small, live].join("|"), (g, w, h) => { g.textBaseline = "alphabetic"; g.textAlign = "center"; g.fillStyle = GOLD; g.font = "700 66px system-ui,sans-serif"; const t = wrap(g, title, w - 130, 1)[0] || "", y = small ? 78 : 112; g.fillText(t, w / 2 + (live ? 26 : 0), y); if (live) { g.fillStyle = "#ff4a55"; g.beginPath(); g.arc(w / 2 - g.measureText(t).width / 2 - 14, y - 22, 17, 0, 7); g.fill(); } g.fillStyle = INK; g.font = "500 38px system-ui,sans-serif"; let q = 132; for (const l of wrap(g, small, w - 40, 1)) { g.fillText(l, w / 2, q); q += 42; } });
        },
        /** fine: whether anybody is near enough to press what is on the stand. */
        step(dt, { fine = true, now = performance.now() } = {}) {
            const m = lamp.material; m.emissiveIntensity += ((red ? 1.15 + 0.35 * Math.sin(now / 420) : 0) - m.emissiveIntensity) * Math.min(1, 6 * dt); stand.visible = fine; if (fine) for (const c of all) c.step(dt); if (!source) return;
            const [w, h] = dims(), key = w + "x" + h; if (key !== size) { size = key; fit(w, h); pic.visible = w > 1 && h > 1; if (map && !map.isVideoTexture) map.dispose(); map.needsUpdate = true; }   // a window may be made larger while it is shown
            // a <video> says itself when it has a new picture, but not to a page that is showing in a headset: then it is asked
            if (map.version !== version) { version = map.version; spoke = since = now; } else if (map.isVideoTexture && !source.paused && source.readyState >= 2 && now - spoke > SILENT && now - since > EACH) { map.needsUpdate = true; version = map.version; since = now; }
        },
        /** 2026-12-25 -- while a picture is drawn that goes to everybody. hide: the card over whatever is on it; bare: nothing on the board, which may name a friend or a film. */
        veil(hide, bare = hide) { cover.visible = hide; board.mesh.visible = !bare; }, covered: () => [cover.visible, !board.mesh.visible],
        /** For a <canvas>: there is a new picture on it. */
        fresh() { if (map && !map.isVideoTexture) map.needsUpdate = true; },
        leave() { this.show(null); scene.remove(root); free(root); card.dispose(); },
    };
}
