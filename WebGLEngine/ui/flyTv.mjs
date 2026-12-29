// WebGLEngine/ui/flyTv.mjs -- 2026-12-27 -- A PICTURE AS A FLY WOULD SEE IT, for the big screen in Avatar Town: a game's window, your webcam or a film, redrawn as two compound eyes.
//
// The two eyes are brain/flyEyeView.mjs's: a generic hexagonal lattice of about 750 ommatidia each, 5 degrees apart, gathering with a Gaussian 5 degrees wide. It is a stand-in, not a measured
// fly's eye. Each ommatidium here takes 19 samples of the picture (the module's own gather reads a whole panorama, which a window is not).
// WHAT THE FLY CANNOT HAVE FROM A SCREEN: what is beside and behind. The picture is taken for what a camera `fov` degrees wide saw straight ahead; ommatidia that look outside it are dark.
// Brightness only: what the eye's motion cells read is not colour. Gate: tools/ship/flyTv-selfcheck.mjs.
"use strict";
import { makeEye, mirrorEye } from "../brain/flyEyeView.mjs";

export const WIDE = 1024, HIGH = 576, FOV = 90, SAMPLE_WIDE = 320;
const DEG = Math.PI / 180, FWHM = 5;
export const EYES = (() => { const right = makeEye(); return Object.freeze([mirrorEye(right), right]); })();   // left, then right: as you would sit behind the fly

/** The 19 places round an ommatidium's axis, in degrees across and up, with their weights. */
const RING = (() => { const out = [[0, 0]]; for (const [r, n, turn] of [[2.5, 6, 0], [5, 12, 15]]) for (let k = 0; k < n; k++) { const a = (turn + k * 360 / n) * DEG; out.push([r * Math.cos(a), r * Math.sin(a)]); } return out.map(([x, y]) => [x, y, Math.exp(-4 * Math.LN2 * (x * x + y * y) / (FWHM * FWHM))]); })();
const unit = (v) => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };

/** For a picture w x h seen `fov` degrees wide: for each eye, which pixels each ommatidium reads and how much of its view is on the picture. */
export function lookup(w, h, fov = FOV) {
    const f = w / 2 / Math.tan(fov * DEG / 2), total = RING.reduce((a, s) => a + s[2], 0);
    return EYES.map((eye) => {
        const at = new Int32Array(eye.n * RING.length).fill(-1), weight = new Float32Array(eye.n * RING.length), seen = new Float32Array(eye.n);
        for (let k = 0; k < eye.n; k++) {
            const d = [eye.dirs[3 * k], eye.dirs[3 * k + 1], eye.dirs[3 * k + 2]], right = unit(Math.hypot(d[0], d[1]) > 1e-6 ? [d[1], -d[0], 0] : [0, -1, 0]), up = [right[1] * d[2] - right[2] * d[1], right[2] * d[0] - right[0] * d[2], right[0] * d[1] - right[1] * d[0]];
            RING.forEach(([x, y, g], s) => {
                const v = [0, 1, 2].map((i) => d[i] + (x * right[i] + y * up[i]) * DEG); if (v[0] <= 0) return;   // behind
                const px = Math.floor(w / 2 - (v[1] / v[0]) * f), py = Math.floor(h / 2 - (v[2] / v[0]) * f); if (px < 0 || py < 0 || px >= w || py >= h) return;
                at[k * RING.length + s] = py * w + px; weight[k * RING.length + s] = g; seen[k] += g / total;
            });
        }
        return { at, weight, seen };
    });
}

/** The same for five square views of 90 degrees side by side in one picture: ahead, left, right, up, down (ui/flyQuake.js). The fly's frame is x front, y left, z up. */
const FACES = [[[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [-1, 0, 0], [0, 0, 1]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[0, 0, -1], [0, -1, 0], [1, 0, 0]]];
export function lookupFaces(size) {
    const total = RING.reduce((a, s) => a + s[2], 0), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return EYES.map((eye) => {
        const at = new Int32Array(eye.n * RING.length).fill(-1), weight = new Float32Array(eye.n * RING.length), seen = new Float32Array(eye.n);
        for (let k = 0; k < eye.n; k++) {
            const d = [eye.dirs[3 * k], eye.dirs[3 * k + 1], eye.dirs[3 * k + 2]], right = unit(Math.hypot(d[0], d[1]) > 1e-6 ? [d[1], -d[0], 0] : [0, -1, 0]), up = [right[1] * d[2] - right[2] * d[1], right[2] * d[0] - right[0] * d[2], right[0] * d[1] - right[1] * d[0]];
            RING.forEach(([x, y, g], s) => {
                const v = [0, 1, 2].map((i) => d[i] + (x * right[i] + y * up[i]) * DEG);
                let best = -1, depth = 0; FACES.forEach((f, i) => { const z = dot(v, f[0]); if (z > depth) { depth = z; best = i; } });   // behind all five: not seen
                if (best < 0) return; const [, r, u] = FACES[best], px = Math.floor(size / 2 * (1 + dot(v, r) / depth)), py = Math.floor(size / 2 * (1 - dot(v, u) / depth));
                if (px < 0 || py < 0 || px >= size || py >= size) return;
                at[k * RING.length + s] = py * size * 5 + best * size + px; weight[k * RING.length + s] = g; seen[k] += g / total;
            });
        }
        return { at, weight, seen };
    });
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2));
/** rgba: the picture's pixels. Gives the brightness each ommatidium gathers, 0..1 (linear), or -1 where less than half of its view is on the picture. */
export function gatherRgba(rgba, table) {
    return table.map(({ at, weight, seen }) => Float32Array.from(seen, (s, k) => {
        if (s < 0.5) return -1; let sum = 0, all = 0; for (let j = k * RING.length, end = j + RING.length; j < end; j++) { const p = at[j]; if (p < 0) continue; const q = 4 * p; sum += weight[j] * (0.2126 * LINEAR[rgba[q]] + 0.7152 * LINEAR[rgba[q + 1]] + 0.0722 * LINEAR[rgba[q + 2]]); all += weight[j]; }
        return sum / all;
    }));
}

/** Where an ommatidium is drawn: the left eye in the left half. */
export const SCALE = 3.45;
export const placeOf = (e, k) => [(e ? 0.75 : 0.25) * WIDE + EYES[e].plane[2 * k] * SCALE, HIGH / 2 - EYES[e].plane[2 * k + 1] * SCALE];

/** canvas: the picture as two eyes. draw(source) takes a video, a canvas or a bitmap. */
export function createFlyView({ fov = FOV, faces = 0, doc = document } = {}) {
    const canvas = doc.createElement("canvas"), small = doc.createElement("canvas"); canvas.width = WIDE; canvas.height = HIGH;
    const g = canvas.getContext("2d"), s = small.getContext("2d", { willReadFrequently: true }), r = 5 * SCALE / Math.sqrt(3) * 0.96, hex = Array.from({ length: 6 }, (_, i) => [r * Math.cos((30 + 60 * i) * DEG), r * Math.sin((30 + 60 * i) * DEG)]); let table = null, key = "", wide = fov, last = null;
    function paint(values) {
        g.fillStyle = "#05070a"; g.fillRect(0, 0, WIDE, HIGH);
        for (let e = 0; e < 2; e++) for (let k = 0; k < EYES[e].n; k++) {
            const v = values ? values[e][k] : -1, [x, y] = placeOf(e, k), c = v < 0 ? "" : Math.round(255 * Math.pow(v, 1 / 2.2)); g.fillStyle = v < 0 ? "#141b24" : `rgb(${c},${c},${c})`;
            g.beginPath(); g.moveTo(x + hex[0][0], y + hex[0][1]); for (let i = 1; i < 6; i++) g.lineTo(x + hex[i][0], y + hex[i][1]); g.fill();
        }
    }
    paint(null);
    /** A jump, over the picture of the eyes for a moment: a red ring round the eye on that side, and the word. */
    let jump = null;
    function mark() {
        if (!jump || jump.until < performance.now()) { jump = null; return; }
        g.strokeStyle = "#ff4b3a"; g.lineWidth = 7; for (const e of jump.side === "left" ? [0] : jump.side === "right" ? [1] : [0, 1]) { g.beginPath(); g.arc((e ? 0.75 : 0.25) * WIDE, HIGH / 2, 242, 0, 7); g.stroke(); }
        g.fillStyle = "#ff4b3a"; g.font = "700 38px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(jump.words, WIDE / 2, 46);
    }
    const grab = (source, w, h) => { const sw = w, sh = h; if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; } s.drawImage(source, 0, 0, sw, sh); return s.getImageData(0, 0, sw, sh).data; };
    return {
        say(side, words) { jump = { side, words, until: performance.now() + 900 }; },
        /** The picture `w` pixels wide, for whatever else looks at it. */
        look(source, w) { const vw = source.videoWidth || source.width, vh = source.videoHeight || source.height; if (!(vw > 0 && vh > 0)) return null; const h = Math.max(4, Math.round(w * vh / vw)); return { data: grab(source, w, h), w, h }; },
        canvas, get fov() { return wide; }, set fov(v) { wide = Math.max(40, Math.min(150, +v || FOV)); }, get values() { return last; },
        /** inset: a picture to put small at the foot, such as what is ahead. */
        draw(source, inset = null) {
            const w = source.videoWidth || source.width, h = source.videoHeight || source.height; if (!(w > 0 && h > 0)) return false;
            const sw = faces ? 5 * faces : SAMPLE_WIDE, sh = faces || Math.max(2, Math.round(sw * h / w)), now = sw + "x" + sh + ":" + wide; if (now !== key) { key = now; table = faces ? lookupFaces(faces) : lookup(sw, sh, wide); }
            last = gatherRgba(grab(source, sw, sh), table); paint(last); if (inset) g.drawImage(inset, 0, 0, faces, faces, WIDE / 2 - 64, HIGH - 132, 128, 128); mark(); return true;
        },
    };
}
