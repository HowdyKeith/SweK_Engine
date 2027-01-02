// WebGLEngine/tools/ship/outlineLate-selfcheck.mjs
//
// THE OUTLINES, DRAWN AFTER THE UPSCALE: render/outlineLate.mjs, as render/fsr1Pass.js and render/fsr2Pass.js use it, held to the lines render/bloomPass.js draws when the scene is as large as the display.
// Run: node tools/ship/outlineLate-selfcheck.mjs   (~15 s, with a browser)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { inked } from "../../render/outlineLate.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), J = JSON.stringify;
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("outlineLate-selfcheck -- the outlines after the upscale");

const r = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 110000, script: `async () => {
    const [{ BloomPass }, { Fsr1Pass }, { Fsr2Pass }] = await Promise.all(["/render/bloomPass.js", "/render/fsr1Pass.js", "/render/fsr2Pass.js"].map((u) => import(u)));
    const W = 300, H = 210, w = 200, h = 140, gl = document.createElement("canvas").getContext("webgl2"); gl.canvas.width = W; gl.canvas.height = H; gl.getExtension("EXT_color_buffer_float");
    // Flat things, each { in: where it is, v: 1 / its distance there }: that is a straight line across the picture for a flat surface. x and y run over the picture from 0 to 1.
    const all = () => true, B = { in: all, v: () => 1 / 30 }, sky = { in: all, v: () => 0 };
    const SCENES = {
        flat: [B], low: [B, { in: (x) => x > 0.4 && x < 0.7, v: () => 1 / 29.92 }], half: [B, { in: (x) => x > 0.4 && x < 0.7, v: () => 1 / 29.815 }], slope: [{ in: all, v: (x, y) => 0.02 + 0.08 * y + 0.01 * x }],
        upright: [B, { in: (x) => x > 0.4 && x < 0.7, v: () => 1 / 12 }], level: [B, { in: (x, y) => y > 0.3 && y < 0.6, v: () => 1 / 12 }],
        box: [B, { in: (x, y) => x > 0.4 && x < 0.7 && y > 0.3 && y < 0.6, v: () => 1 / 12 }], pole: [B, { in: (x, y) => x > 0.3 + 0.2 * y && x < 0.31 + 0.2 * y, v: () => 1 / 12 }],
        slanting: [B, { in: (x, y) => y < 0.2 + 0.43 * x, v: () => 1 / 14 }], skyline: [sky, { in: (x, y) => y < 0.3 + 0.37 * x, v: () => 1 / 14 }],
        wire: [B, { in: (x) => x > 0.5 && x < 0.5025, v: () => 1 / 12 }],
        ridge: [{ in: all, v: (x, y) => 0.06 + 0.16 * Math.min(0.7 * x - 0.3, 0.6 - 1.3 * x - 0.3 * y) + 0.05 * y }], valley: [{ in: all, v: (x, y) => 0.04 + 0.16 * Math.max(0.4 - 0.5 * x - 0.35 * y, 1.1 * x - 0.5 + 0.35 * y) }],
        land: [sky, { in: (x, y) => y < 0.75, v: (x, y) => 0.022 + 0.05 * (0.75 - y) }, { in: (x, y) => y < 0.62 - 0.5 * Math.abs(x - 0.35), v: (x, y) => 0.05 + 0.11 * Math.min(x - 0.1, 0.62 - x) }, { in: (x, y) => x > 0.66 + 0.2 * y && x < 0.9 && y < 0.5, v: (x, y) => 0.1 + 0.05 * x }] };
    const look = (S, X, Y) => { let v = -1, k = 0; S.forEach((s, i) => { if (s.in(X, Y) && s.v(X, Y) > v) { v = s.v(X, Y); k = i; } }); const ndc = (500.1 - 100 * v) / 499.9; return [v <= 1 / 499 ? 1 : (ndc + 1) / 2, k]; };
    const COLORS = [[0.5, 0.7, 1.1], [0.2, 0.5, 0.2], [1.6, 1.4, 1.2], [0.5, 0.2, 0.1]];
    const fill = (p, S, { jit = [0, 0], grass = false, plain = null } = {}) => { const { width: a, height: b } = p, c = new Float32Array(a * b * 4), d = new Uint32Array(a * b);
        for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const [z, k] = look(S, (x + 0.5 - jit[0]) / a, (y + 0.5 - jit[1]) / b); c.set([...(plain || COLORS[k]), grass ? 0 : 1], (y * a + x) * 4); d[y * a + x] = Math.round(z * 4294967295); }
        gl.bindTexture(gl.TEXTURE_2D, p.sceneTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, a, b, gl.RGBA, gl.FLOAT, c); gl.bindTexture(gl.TEXTURE_2D, p.sceneDepth); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, a, b, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, d); gl.bindTexture(gl.TEXTURE_2D, null); };
    const mk = (a, b) => { const p = new BloomPass(gl, a, b); p.godRayStrength = 0; p.ssaoStrength = 0; p.intensity = 0; p._enabled = false; p.vignetteStrength = 0; return p; }, big = mk(W, H), small = mk(w, h), one = new Fsr1Pass(gl), two = new Fsr2Pass(gl), to = one._target(W, H);
    const read = () => { const b = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
    const clean = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    const native = (S, o, lines = true) => { clean(); fill(big, S, o); big.outlineLater = !lines; big.outputFBO = to.fbo; big.apply(); return read(); };
    const fsr1 = (S, o, how, p = small) => { clean(); one.resize(p.width, p.height, W, H); fill(p, S, o); p.outlineLater = how !== "before"; p.outputFBO = one.inputFBO; p.apply(); one.outputFBO = to.fbo; one.render(p.sceneDepth, null, p.sceneTex, how === "after" ? p.outlineLook() : null); return read(); };
    // FSR 2, with a camera whose picture these scenes are: it looks along -z at the same near and far, and stands still, or the picture goes by
    const see = () => { const f = -500.1 / 499.9, m = new Float32Array(16); m[0] = m[5] = 1; m[10] = f; m[11] = -1; m[14] = -100 / 499.9; return m; };
    let nth = 0; const fsr2 = (S, how, { frames = 48, keep = 8, from = null } = {}) => { two.release(); two.resize(w, h, W, H); const out = []; for (let i = 0; i < frames; i++) { const cam = { viewProj: see(), position: { x: 0, y: 0, z: 0 } }; two.begin(cam); const jit = two.now.jit; two.end(cam);
            fill(small, typeof S === "function" ? S(nth = i) : from && i < from[1] ? from[0] : S, { jit }); small.outlineLater = how !== "before"; small.outputFBO = two.inputFBO; small.apply(); two.outputFBO = to.fbo; clean(); two.render(small.sceneDepth, small.sceneTex, small.sceneTex, how === "after" ? small.outlineLook() : null); if (i >= frames - keep) out.push(read()); } return out; };
    // how dark the lines are against the same picture without them, a pixel: 1 where the whole difference of a line is there
    const ink = (a, bare, full) => { const m = new Float32Array(W * H); let s = 0; for (let i = 0; i < W * H; i++) { const d = bare[i * 4 + 1] - a[i * 4 + 1]; m[i] = Math.max(0, d / full); s += m[i]; } return { m, s }; };
    const db = (a, b) => { let s = 0, n = 0; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) for (let c = 0; c < 3; c++) { s += (a[(y * W + x) * 4 + c] - b[(y * W + x) * 4 + c]) ** 2; n++; } return 10 * Math.log10(65025 * n / Math.max(s, 1)); };
    const P = { plain: [0.5, 0.5, 0.5] }, R = { ok: one.ok && two.ok, rows: {}, two: {} };
    for (const [k, S] of Object.entries(SCENES)) { const n = native(S, P), bare = native(S, P, false), full = Math.max(1, ...Array.from({ length: W * H }, (_, i) => bare[i * 4 + 1] - n[i * 4 + 1])), N = ink(n, bare, full), ours = fsr1(S, P, "after"), then = fsr1(S, P, "before"), A = ink(ours, fsr1(S, P, "none"), full), O = ink(then, fsr1(S, P, "none"), full);
        // in the middle row and the middle column: where the lines are, and how wide
        const runs = (m, along) => { const L = []; const n = along ? H : W; for (let i = 0; i < n; i++) { const v = m[along ? i * W + 150 : 105 * W + i]; if (v > 0.5) { if (L.length && L[L.length - 1][1] === i - 1) L[L.length - 1][1] = i; else L.push([i, i]); } } return L; };
        R.rows[k] = { ink: [N.s, A.s, O.s].map(Math.round), db: [db(ours, n), db(then, n)], x: [runs(N.m), runs(A.m), runs(O.m)], y: [runs(N.m, 1), runs(A.m, 1), runs(O.m, 1)] }; }
    R.grass = (() => { const o = { ...P, grass: true }, a = fsr1(SCENES.upright, o, "after"), b = fsr1(SCENES.upright, o, "none"); return a.every((v, i) => v === b[i]); })();
    // at the display's own size there is nothing to place: the lines are the composite's, over every color, with its tone mapping, its shading of the corners and its tint
    // (one color everywhere, or RCAS sharpens where two meet. Compared is every pixel in which both have a line: a box's, since a slanting one is softer here than the composite's staircase. Faint ones, since under a strong line next to nothing is left of the color beneath)
    // a post that goes by while the eye stands, and the pass is told of it as of a creature: how much ink where native has it, and how much elsewhere
    R.by = {}; const post = (v) => (i) => [{ in: all, v: () => 0.05 }, { in: (x) => Math.abs(x - 0.25 - v * i / W) < 0.06, v: () => 0.12 }];
    for (const v of [0.5, 1, 2, 4]) { const S = post(v), o = { frames: 40, keep: 1 }, n = native(S(39), {}), nb = native(S(39), {}, false), N = ink(n, nb, 1); let full = 1; for (const m of N.m) full = Math.max(full, m);
        two.also = [({ jit }) => { const d = new Float32Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S(nth)[1].in((x + 0.5 - jit[0]) / w)) d.set([-v / W, 0, 1 / 0.12, 1], (y * w + x) * 4); gl.bindTexture(gl.TEXTURE_2D, two.move.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, d); gl.bindTexture(gl.TEXTURE_2D, null); }];
        const bare = fsr2(S, "none", o)[0], [a, b] = ["after", "before"].map((how) => { const p = fsr2(S, how, o)[0], m = ink(p, bare, full).m; let on = 0, off = 0; for (let i = 0; i < W * H; i++) if (N.m[i] > full / 2) on += m[i]; else off += m[i]; return [db(p, n), Math.round(on), Math.round(off)]; });
        R.by[v] = { native: Math.round(N.s / full), after: a, before: b }; two.also = []; }
    // how straight a straight edge's line is: in each row (or column, where it lies flatter) the middle of its ink against the edge itself, and how its ink varies from one to the next
    R.straight = {}; for (const t of [0.12, 0.3, 0.43, 0.7, 0.95, 1.6, 2.5, 6]) { const flat = t <= 1, S = [B, { in: (x, y) => (flat ? y * H - 105 < t * (x * W - 150) : x * W - 150 < (y * H - 105) / t), v: () => 1 / 12 }], P1 = { plain: [1, 1, 1] };
        const bare = native(S, P1, false), pics = { native: native(S, P1), after: fsr1(S, P1, "after"), before: fsr1(S, P1, "before") }, full = Math.max(...Array.from({ length: W * H }, (_, i) => bare[i * 4 + 1] - pics.native[i * 4 + 1])); R.straight[t] = {};
        for (const [k, p] of Object.entries(pics)) { const m = ink(p, bare, full).m, off = [], sum = []; for (let u = flat ? 60 : 30; u < (flat ? 240 : 180); u++) { const c = flat ? 105 + t * (u + 0.5 - 150) : 150 + (u + 0.5 - 105) / t; if (c < 8 || c > (flat ? H : W) - 8) continue; let s = 0, a = 0; for (let v = Math.floor(c) - 7; v < c + 7; v++) { const w1 = m[flat ? v * W + u : u * W + v]; s += w1; a += w1 * (v + 0.5 - c); } off.push(s ? a / s : 3); sum.push(s); }
            const rms = (L) => { const q = L.reduce((a, b) => a + b, 0) / L.length; return Math.sqrt(L.reduce((a, b) => a + (b - q) ** 2, 0) / L.length); }; R.straight[t][k] = [rms(off), rms(off.slice(1).map((v, i) => v - off[i])), rms(sum), sum.reduce((a, b) => a + b, 0) / sum.length].map((v) => +v.toFixed(2)); } }
    R.same = {}; for (const [k, t, v, x] of [["plainly", [0, 0, 0, 0], 0, 1], ["in the corners", [0, 0, 0, 0], 0.45, 1], ["at night", [0.35, 0.2, 0, 0.45], 0.45, 1], ["over snow", [0, 0, 0, 0], 0.45, 2.2]]) { big.tintAway = t; big.vignetteStrength = v; big.exposure = x; big.outlineStrength = k === "plainly" ? 0.85 : 0.35; const o1 = { plain: [0.3, 0.5, 0.2] }, [a, b, c, d] = [[native, true], [fsr1, "after", big], [native, false], [fsr1, "none", big]].map(([f, ...how]) => f(SCENES.box, o1, ...how)); let n = 0, off = 0, less = 0, more = 0;
        for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const o = (y * W + x) * 4, A = c[o + 1] - a[o + 1] > 8, B = d[o + 1] - b[o + 1] > 8; if (A && !B) less++; if (B && !A) more++; if (!A || !B) continue; n++; if (Math.max(...[0, 1, 2].map((k) => Math.abs(a[o + k] - b[o + k]))) > 3) off++; } R.same[k] = { n, off, less, more }; }
    big.tintAway = [0, 0, 0, 0]; big.vignetteStrength = 0; big.exposure = 1; big.outlineStrength = 0.85;
    for (const k of ["land", "ridge", "slanting", "wire"]) { const n = native(SCENES[k], {}), a = fsr2(SCENES[k], "after"), b = fsr2(SCENES[k], "before"), bare = fsr2(SCENES[k], "none", { frames: 24, keep: 1 })[0], nb = native(SCENES[k], {}, false), mean = (L) => L.reduce((s, p) => s + db(p, n), 0) / L.length, full = Math.max(...Array.from({ length: W * H }, (_, i) => nb[i * 4 + 1] - n[i * 4 + 1]));
        const jump = (L) => { let c = 0; for (let j = 1; j < L.length; j++) for (let i = 0; i < W * H * 4; i += 4) if (Math.abs(L[j][i + 1] - L[j - 1][i + 1]) > 16) c++; return 100 * c / (L.length - 1) / W / H; }; R.two[k] = { db: [mean(a), mean(b)], jump: [jump(a), jump(b)], ink: [ink(n, nb, full).s, ink(a[0], bare, full).s].map(Math.round) }; }
    // the line of a thing that came this very frame is drawn this very frame
    { const a = fsr2(SCENES.upright, "after", { from: [SCENES.flat, 20], frames: 21, keep: 1 })[0], b = fsr2(SCENES.upright, "none", { from: [SCENES.flat, 20], frames: 21, keep: 1 })[0]; R.came = Math.round(ink(a, b, 150).s); }
    // a thing that is gone from one frame to the next
    { const a = fsr2(SCENES.flat, "after", { from: [SCENES.upright, 30], frames: 42, keep: 1 })[0], b = fsr2(SCENES.flat, "none", { from: [SCENES.upright, 30], frames: 42, keep: 1 })[0]; let worst = 0; for (let i = 0; i < a.length; i++) worst = Math.max(worst, b[i] - a[i]); R.gone = worst; }
    { two.reset(); const a = fsr2(SCENES.land, "none", { frames: 5, keep: 1 })[0]; small.outlineStrength = 0; R.off = [small.outlineLook(), fsr2(SCENES.land, "after", { frames: 5, keep: 1 })[0].every((v, i) => v === a[i])]; small.outlineStrength = 0.85; R.look = small.outlineLook(); }
    R.err = gl.getError(); one.release(); two.release(); return R;
}` }).catch((e) => ({ reason: e.message }));
const R = r.result;
ok("the passes compile and draw, and leave no GL error (no browser here: NOT A PASS)", !!R && R.ok && R.err === 0, r.reason || J(R?.err));
if (R) {
    const { rows, two } = R, near = (a, b, by) => a.length === b.length && a.every((s, i) => Math.abs(s[0] - b[i][0]) <= by && Math.abs(s[1] - b[i][1]) <= by), wide = (L) => L.map((s) => s[1] - s[0] + 1);
    console.log("\n1. FSR 1: one picture, 200 x 140 to 300 x 210, against the lines of a scene of 300 x 210");
    ok("!! *** A LINE IS ONE DISPLAY PIXEL ON EACH SIDE OF A STEP ***, upright and level, exactly where the large scene has it; drawn before the upscale it had half as much ink again", near(rows.upright.x[1], rows.upright.x[0], 0) && near(rows.level.y[1], rows.level.y[0], 0) && [...wide(rows.upright.x[1]), ...wide(rows.level.y[1])].join() === "2,2,2,2" && [rows.upright, rows.level].every((v) => v.ink[1] === v.ink[0] && v.ink[2] > 1.4 * v.ink[0]), J([rows.upright.x.slice(0, 2), rows.level.y.slice(0, 2), rows.upright.ink, rows.level.ink]));
    ok("!! a slanting edge, one against the sky, the ridge and the valley between two slopes, and a land of them: about the ink of the large scene's lines, a third less at most where one is nearly level; it was half as much again and more", ["slanting", "skyline", "ridge", "valley", "land"].every((k) => rows[k].ink[0] > 100 && rows[k].ink[1] < 1.1 * rows[k].ink[0] && rows[k].ink[1] > 0.64 * rows[k].ink[0] && rows[k].ink[2] > 1.5 * rows[k].ink[0]), J(Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.ink]))));
    ok("!! ...and in the same places: nearer to the large scene's picture than with the lines drawn before", ["upright", "level", "slanting", "skyline", "ridge", "valley", "land"].every((k) => rows[k].db[0] > rows[k].db[1] + 1), J(Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.db.map((x) => +x.toFixed(1))]))));
    ok("!! a wall and a slope have no line (the large scene gives the slope one along the border, where there is no next pixel), and grass has none", rows.flat.ink[1] === 0 && rows.slope.ink[1] === rows.slope.ink[0] && !rows.slope.x[1].length && R.grass, J([rows.flat.ink, rows.slope.ink, R.grass]));
    ok("!! *** A STRAIGHT EDGE HAS A STRAIGHT LINE ***, at eight slants from one in eight to six in one: from one row to the next it jumps no further than native's does, and has four fifths of its ink; the flattest and the steepest lie within a seventh of a pixel of the edge (off the edge, jump, unevenness of the ink, ink)", Object.values(R.straight).every((t) => t.after[1] < t.native[1] + 0.03 && t.after[3] > 0.78 * t.native[3] && t.after[3] < t.native[3]) && R.straight[0.12].after[0] < 0.15 && R.straight[6].after[0] < 0.15, J(R.straight));
    ok("   ...and a step too low for a line has none, and one only just high enough a faint one, as in the large scene", rows.low.ink[0] === 0 && rows.low.ink[1] === 0 && rows.half.db[0] > 40 && rows.half.x[0].length === rows.half.x[1].length, J([rows.low.ink, rows.half.ink, rows.half.db]));
    ok("!! ...a box keeps its corners, and a thin pole that slants its two sides", rows.box.db[0] > 44 && rows.pole.db[0] > 32.5 && rows.pole.ink[1] > 0.9 * rows.pole.ink[0], J([rows.box.db, rows.pole.db, rows.pole.ink]));
    ok("!! *** AT THE DISPLAY'S OWN SIZE THEY ARE AS DARK AS THE COMPOSITE'S LINES ***, to three of 255: in the corners, under the night's tint, and over what is nearly white; and where the composite has them, but for the corners' own pixels", Object.values(R.same).every((t) => t.n > 500 && t.off === 0 && t.more <= 8 && t.less <= 8), J(R.same));
    console.log("\n2. FSR 2: gathered over frames that each see the step from another place");
    ok("!! nearer to the large scene's picture than before, and no more restless", Object.values(two).every((t) => t.db[0] > t.db[1] + 1 && t.jump[0] < Math.max(0.35, t.jump[1])), J(two, (k, v) => (typeof v === "number" ? +v.toFixed(2) : v)));
    ok("   ...with the ink of it, two fifths less at most", Object.values(two).every((t) => t.ink[1] < 1.1 * t.ink[0] && t.ink[1] > 0.6 * t.ink[0]), J(Object.values(two).map((t) => t.ink)));
    ok("!! a line whose thing is gone is gone too, twelve frames on", R.gone < 24, `${R.gone} of 255`);
    ok("!! *** A POST THAT GOES BY AN EYE THAT STANDS KEEPS ITS LINES ***, at half a display pixel a frame to four: nearer to native than with the lines drawn before, no more ink beside them, and whole from one pixel a frame", Object.values(R.by).every((t) => t.after[0] > t.before[0] + 2 && t.after[2] < t.before[2]) && ["1", "2", "4"].every((v) => R.by[v].after[1] > 0.95 * R.by[v].native), J(R.by, (k, v) => (typeof v === "number" ? +v.toFixed(1) : v)));
    ok("!! ...and the line of one that came this frame is there in this frame", R.came > 200, `${R.came} of ink, where the large scene has ${rows.upright.ink[0]}`);
    ok("   with the outlines off there is no look to hand over, and the picture is the one without them to the bit", R.off[0] === null && R.off[1] && R.look.strength === 0.85 && R.look.color.length === 3, J([R.off, R.look]));
}
console.log("\n3. THE SOURCE");
{
    const bloom = fs.readFileSync(path.join(ENG, "render/bloomPass.js"), "utf8"), late = fs.readFileSync(path.join(ENG, "render/outlineLate.mjs"), "utf8"), main = fs.readFileSync(path.join(ENG, "main.js"), "utf8"), num = (s, re) => s.match(re)?.slice(1).join();
    ok("!! the numbers that say whether there is a line are the composite's own", num(bloom, /float threshold = lC \* ([\d.]+) \+ ([\d.]+);/) === num(late, /threshold = l\[4\] \* ([\d.]+) \+ ([\d.]+),/) && /if \(dC < 0\.999\)/.test(bloom) && /z\[4\] >= 0\.999/.test(late) && /4\.0 \* bend \* lC \* lC \* 10\.0/.test(bloom) && /40\.0 \* l\[4\] \* l\[4\] \* min\(length\(run\)/.test(late) && /float n = 0\.1, f = 500\.0;/.test(bloom));
    ok("!! main.js has the composite leave them out while an upscaler is on, for that one picture and not a headset's after it, and hands the upscaler the look", /bloomPass\.outlineLater = !!_upPass;[^\n]*\n[^\n]*outputFBO = [^\n]*\n\s*bloomPass\.apply\(\); bloomPass\.outlineLater = false;/.test(main) && /_upPass\.render\([^;]*bloomPass\.outlineLook\(\)\);/.test(main));
    let threw = false; try { inked("void main() { gl_Position = vec4(0.0); }", "", "0.0"); } catch { threw = true; } ok("   a shader with no last line to draw on is refused", threw);
}
console.log(`\n${fails ? `FAIL -- ${fails} check(s)` : "PASS"} (${Date.now() - t0} ms)`); process.exit(fails ? 1 : 0);

// SABOTAGE LOG, 2027-01-02: 28 faults in copies, an unchanged control green, ALL RED. In render/outlineLate.mjs: a line three wide, a slanting one without its reach, a crease not placed, one as wide as the scene's pixels, grass outlined, the sky's side lined,
// pixels of the sky skipped, drawn over the finished color, the corner shading, the tint and the gray not undone, half as dark. In render/fsr1Pass.js: none drawn, half a pixel off. In render/fsr2Pass.js: the jitter left out, nothing gathered, lines that
// stay, a missed wire's line lost, the last frame's lines drawn, a line that goes back with the color and not with its thing, one not told of movers, a gone one that lingers, a new one that fades in. In render/bloomPass.js and main.js: drawn twice, a look with
// the outlines off, not said, said for a headset too, not handed over.
// FOUR WERE GREEN FIRST, and two of them hid a fault. The check of the color left out every pixel where colors meet, which is where the lines are, and counted them before it did: it compared none. And no thing moved past an eye that stands: a told post lost a
// third of its outline, for the line beside it was sought where the background had been. Both are asked now.
//
// THE SAME DAY, FSR 1's straight lines: 12 more, an unchanged control green, ALL RED: an edge never followed, one way only, two pixels far; a shift the wrong way or half a pixel off; a corner taken for a shift; along the wrong way; only the next edges looked
// at; a slanting line as thin as an upright one; the sky lined; every small step a line; FSR 1 on FSR 2's function. Two were green first (two pixels far, every small step) and have their checks. And the check of the color took the land, whose slanting lines are
// soft now: it takes a box. The teeth were seen on Keith's cards and by no check: nearness and ink do not see them, the jump from one row to the next does.
