// WebGLEngine/world/townBoardScene.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE PICTURE OF THE NOTICE BOARD (world/townBoard.mjs): cork between two posts under a small roof, and paper pinned to it.
//
// veil(true) while Town TV or a broadcast is drawn: what friends write is for whoever is in the town, so everybody else sees paper with lines on it and no words. Gate: tools/ship/townDoor-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { BOARD, hung, ago } from "./townBoard.mjs"; import { plate, wrap } from "./townControls.mjs"; import { weld } from "./townThrift.mjs";

const PAPER = ["#fff6c9", "#ffe0dc", "#dcf1ff", "#e4f7d8", "#f3e4ff"], DOTS = 320;
export function createBoardScene(scene, { ground = 0.4 } = {}) {
    const root = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0x7a5434 }), roof = new THREE.MeshLambertMaterial({ color: 0x9c4a35 }), put = (g, m, x, y, z, turn = 0) => { const b = new THREE.Mesh(g, m); b.position.set(x, y, z); b.rotation.x = turn; b.castShadow = b.receiveShadow = true; root.add(b); return b; };
    root.name = "notice board"; root.position.set(BOARD.x, ground, BOARD.z); const W = BOARD.wide, H = BOARD.high, mid = BOARD.foot + H / 2, top = BOARD.foot + H;
    for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.14, top + 0.42, 0.14), wood, s * (W / 2 + 0.07), (top + 0.42) / 2, 0); put(new THREE.BoxGeometry(W, H, BOARD.thick * 0.6), wood, 0, mid, -0.02);
    for (const y of [BOARD.foot - 0.05, top + 0.05]) put(new THREE.BoxGeometry(W + 0.02, 0.1, BOARD.thick), wood, 0, y, 0.01); for (const s of [-1, 1]) put(new THREE.BoxGeometry(W + 0.7, 0.05, 0.46), roof, 0, top + 0.44, s * 0.19, s * 0.5); weld(root);
    const words = plate(W, H, { dots: DOTS, back: "#b98b56" }), blank = plate(W, H, { dots: DOTS, back: "#b98b56" }); for (const p of [words, blank]) { p.mesh.position.set(0, mid, 0.024); root.add(p.mesh); } blank.mesh.visible = false; scene.add(root);
    function paint(g, w, h, notes, now, open) {
        g.fillStyle = "#a87a48"; for (let i = 0; i < 700; i++) g.fillRect((i * 7919) % w, (i * 104729) % h, 3, 3); g.textBaseline = "top";
        if (!notes.length) { g.fillStyle = "#3b2612"; g.textAlign = "center"; g.font = `600 ${h * 0.12}px system-ui,sans-serif`; g.fillText("Notice board", w / 2, h * 0.3); g.font = `${h * 0.075}px system-ui,sans-serif`; g.fillText("Leave a note for whoever comes later", w / 2, h * 0.5); return; }
        const cw = w / BOARD.across, ch = h / BOARD.down; g.textAlign = "left"; notes.forEach((q, i) => {
            const pw = cw * 0.88, ph = ch * 0.86; g.save(); g.translate((i % BOARD.across + 0.5) * cw, (Math.floor(i / BOARD.across) + 0.5) * ch); g.rotate((((q.id * 37) % 9) - 4) * 0.009); g.shadowColor = "#0006"; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = PAPER[q.id % PAPER.length]; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.shadowColor = "transparent"; g.fillStyle = "#c8372d"; g.beginPath(); g.arc(0, -ph / 2 + 11, 7, 0, 7); g.fill();
            const x = -pw / 2 + 15, y = -ph / 2 + 26, wide = pw - 30; if (!open) { g.fillStyle = "#5b636e66"; for (let k = 0; k < 5; k++) g.fillRect(x, y + 6 + k * 28, wide * (k === 4 ? 0.5 : 1 - 0.1 * ((q.id + k) % 3)), 6); g.restore(); return; }
            let size = 35, l; g.fillStyle = "#1c2430"; do { size--; g.font = `500 ${size}px system-ui,sans-serif`; l = wrap(g, q.text, wide, 12); } while (size > 15 && (l.length * size * 1.17 > ph - 58 || l.some((t) => g.measureText(t).width > wide))); g.beginPath(); g.rect(x, y, wide, ph - 54); g.save(); g.clip(); l.forEach((t, k) => g.fillText(t, x, y + k * size * 1.17)); g.restore();
            g.fillStyle = "#4a5563"; g.font = "600 15px system-ui,sans-serif"; g.fillText(wrap(g, `${q.name}, ${ago(q.at, now)}`, wide, 1)[0], x, ph / 2 - 23); g.restore(); });
    }
    return { root, words, blank, /** What hangs there now. Drawn again only when it has changed, or when "5 minutes ago" has. */ show(notes, now) { const l = hung(notes), key = JSON.stringify(l.map((q) => [q.id, q.name, q.text, ago(q.at, now)])); blank.write(l.map((q) => q.id).join(), (g, w, h) => paint(g, w, h, l, now, false)); return words.write(key, (g, w, h) => paint(g, w, h, l, now, true)); }, veil(on) { words.mesh.visible = !on; blank.mesh.visible = on; }, /** Whether no word can be seen. */ bare: () => !words.mesh.visible && blank.mesh.visible };
}
