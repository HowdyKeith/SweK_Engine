// WebGLEngine/brain/lplc2Eye-selfcheck.mjs -- the gate of brain/lplc2Eye.mjs (Part 163: the eye's blur and column spacing in front of the model's LPLC2 cells).
//
// It holds: the registered constants; the blur's kernel and what it does to an image; that with no blur and arms a pixel apart the detectors are layer 1 bit for bit, with either form of a response; that any
// other eye gives what a slow reading of the registration gives; the walk, the scan, the best rows and the edges; the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in a scratch worktree: the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as E from "./lplc2Eye.mjs";
import * as V from "./lplc2Weight.mjs";
import * as C from "./lplc2Calcium.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, total = (w) => w.reduce((s, x) => s + x, 0);
const r = E.EYE163, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fly = D.fly155(read("klapoetke2017FigED4g.json")), figure = read("klapoetke2017FigED4.json");

ok("1 the constants are Part 163's", r.fwhm === 5.7 && r.apart === 5 && r.cut === 4 && r.sharp.fwhm === 0 && r.sharp.apart === 1 && JSON.stringify(r.beside) === '{"the blur alone":{"fwhm":5.7,"apart":1},"the arms alone":{"fwhm":0,"apart":5},"8.23 degrees":{"fwhm":8.23,"apart":5},"arms 3 apart":{"fwhm":5.7,"apart":3},"arms 7 apart":{"fwhm":5.7,"apart":7}}' && same(r.expos, [0.5, 0.75, 1, 1.5, 2]) && r.taus === D.DECAY155.taus && r.gs.length === 13 && r.between === 3 && r.passes === 2 && r.bandPasses === 1);

// 2. the blur
const k6 = E.kernel163(6), mid = (k6.length - 1) / 2;
ok("2 the kernel is a Gaussian at half its height 3 degrees out for a width of 6, even, cut at 4 standard deviations, adding up to 1", near(k6[mid + 3] / k6[mid], 0.5) && near(k6[mid - 2], k6[mid + 2]) && mid === Math.ceil((4 * 6) / 2.354820045) && near(total(k6), 1) && same(E.kernel163(0), [1]) && refuses(() => E.kernel163(-1), /0 degrees or more/) && refuses(() => E.kernel163(NaN), /0 degrees or more/), `${k6.length} long`);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, W0 = 24, img = Float32Array.from({ length: W0 * W0 }, () => rnd()), lop = [0.5, 0.3, 0.2], at = (i) => Math.max(0, Math.min(W0 - 1, i));
const slowBlur = Float32Array.from(img, (_, i) => { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += lop[a + 1] * lop[b + 1] * img[at(Math.floor(i / W0) + b) * W0 + at((i % W0) + a)]; return s; }), flatImg = new Float32Array(W0 * W0).fill(0.25), got = E.blur163(img, W0, lop);
ok("2b an image is weighted along both axes, its edge pixel going on beyond the frame; an even image stays even, and no blur is the image itself", got.every((x, i) => near(x, slowBlur[i], 1e-6)) && E.blur163(flatImg, W0, k6).every((x) => near(x, 0.25, 1e-6)) && E.blur163(img, W0, [1]) === img);

// 3. with nothing in front, layer 1 bit for bit
const W = 100, whole = O.stimulus151("grow", { W, holdS: 0.02, afterS: 0.01 }), stim = { ...whole, n: 300, last: 290 }, cells = [O.compile151(P.cellOptionsWith({}), 0, 0, W), O.compile151(P.cellOptionsWith({}), 4, -3, W)], ones = cells.map((c) => V.weighted161(c, V.flat161(c))), eq = (a, b) => a.n === b.n && a.last === b.last && same(a.hold, b.hold) && same(a.has, b.has) && a.s.every((s, i) => same(s, b.s[i]));
ok("3 with no blur and arms a pixel apart the walk is course153's bit for bit, and with each form of a response", eq(E.course163(stim, ones, { eye: r.sharp, W }), G.course153(stim, cells, { W })) && O.ONSET151.forms.every((form) => eq(E.course163({ ...stim, n: 150 }, ones, { eye: r.sharp, W, form, g: 0.3 }), G.course153({ ...stim, n: 150 }, cells, { W, form, g: 0.3 }))) && refuses(() => E.course163(stim, ones, { eye: r.sharp, W, form: "ring" }), /the form is/));
const frames = Array.from({ length: 12 }, (_, t) => { const f = FE.blank(W0, W0, 0.5); for (let i = 0; i < f.data.length; i++) f.data[i] = t < 3 ? 0.5 : rnd(); return f; }), plain = FE.createModel({ w: W0, h: W0, units: [{ x: 5, y: 5 }], params: { step: P.POP.step }, keepMaps: true, keepFlicker: true }), bare = E.eye163({ W: W0, ...r.sharp });
ok("3b and on noise, brightening and darkening, all three maps are layer 1's; the first frame gives none", frames.every((f, t) => { const a = plain.step(f).maps, b = bare.step(f).maps; return t === 0 ? b === null : ["dh", "dv", "q"].every((m) => same(a[m], b[m])); }) && Math.max(...plain.step(frames[4]).maps.dh) > 0);

// 4. any eye, against a slow reading of the registration (64-bit, from the filters' definitions)
const slow = (list, { fwhm, apart, edge = 0 }) => {
    const n = W0 * W0, dt = P.POP.step, p = FE.PARAMS, k = E.kernel163(fwhm), rr = (k.length - 1) / 2, see = (f) => Float64Array.from({ length: n }, (_, i) => { let s = 0; for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) s += k[a + rr] * k[b + rr] * f.data[at(Math.floor(i / W0) + b) * W0 + at((i % W0) + a)]; return 255 * s; });
    let x = see(list[0]), hp = new Float64Array(n), lOn = new Float64Array(n), lOff = new Float64Array(n), out = null;
    for (const f of list.slice(1)) {
        const now = see(f); hp = hp.map((h, i) => (p.tauHP / (p.tauHP + dt)) * (h + now[i] - x[i])); x = now; const on = hp.map((h) => Math.max(0, h)), off = hp.map((h) => Math.max(0, -h - 0.05)), q = hp.map((_, i) => lOn[i] * on[i] + lOff[i] * off[i]);
        const pair = (cx, cy, ex, ey) => { const m = (apart - 1) / 2, ax = cx - m * ex, ay = cy - m * ey, bx = ax + apart * ex, by = ay + apart * ey; if (ax < 0 || ay < 0 || bx >= W0 || by >= W0) return 0; const i = ay * W0 + ax, j = by * W0 + bx; return lOn[i] * on[j] - on[i] * lOn[j] + lOff[i] * off[j] - off[i] * lOff[j] + edge * (q[i] - q[j]); };
        out = { dh: hp.map((_, i) => pair(i % W0, Math.floor(i / W0), 1, 0)), dv: hp.map((_, i) => pair(i % W0, Math.floor(i / W0), 0, 1)), q };
        lOn = lOn.map((l, i) => l + (dt / (p.tauLP + dt)) * (on[i] - l)); lOff = lOff.map((l, i) => l + (dt / (p.tauLP + dt)) * (off[i] - l));
    }
    return out;
};
const few = frames.slice(0, 7), fast = (how) => { const e = E.eye163({ W: W0, ...how }); let m; for (const f of few) m = e.step(f).maps; return m; }, agree = (how) => { const a = fast(how), b = slow(few, how), top = Math.max(...b.dh.map(Math.abs)); return top > 0 && ["dh", "dv", "q"].every((m) => a[m].every((x, i) => Math.abs(x - b[m][i]) < 1e-4 * top)); };
ok("4 any blur and any arms are the registration's: blurred first, the two inputs `apart` pixels from each other about the point they had, none across the frame's end, the edge form between those two inputs", agree({ fwhm: 0, apart: 5 }) && agree({ fwhm: 2, apart: 1 }) && agree({ fwhm: 2, apart: 5 }) && agree({ fwhm: 2, apart: 3, edge: 0.7 }));
ok("4b the registered eye is what is used when none is named, and arms or strengths that make no sense are refused", (() => { const a = E.eye163({ W: W0 }), b = E.eye163({ W: W0, fwhm: 5.7, apart: 5 }); let x, y; for (const f of few) { x = a.step(f).maps; y = b.step(f).maps; } return same(x.dh, y.dh); })() && [0, 2, -1, 2.5, 25].every((apart) => refuses(() => E.eye163({ W: W0, apart }), /odd number of pixels/)) && refuses(() => E.eye163({ W: W0, edge: -1 }), /strength of 0 or more/) && refuses(() => E.eye163({ W: W0 }).step(FE.blank(9, 9, 0.5)), /the frame is 9 x 9/));
const still = E.eye163({ W: W0, fwhm: 2, apart: 3 }); let last; for (const f of [frames[3], frames[4], frames[4], frames[4]]) last = still.step(f).maps; const again = E.eye163({ W: W0, fwhm: 2, apart: 3 }); let twin; for (const f of [frames[3], frames[4], { ...frames[4] }, { ...frames[4] }]) twin = again.step(f).maps;
let reads = 0; const counted = { w: W0, h: W0, get data() { reads++; return frames[4].data; } }, lazy = E.eye163({ W: W0, fwhm: 2, apart: 3 }); lazy.step(frames[3]); for (let j = 0; j < 3; j++) lazy.step(counted);
ok("4c an image that stays is not blurred again, and gives the same", reads === 1 && same(last.dh, twin.dh) && Math.max(...last.dh) > 0);
const eyed = E.course163({ ...stim, n: 150 }, ones, { eye: { fwhm: 5.7, apart: 5 }, W }), byHand = V.course161({ ...stim, n: 150 }, ones, { W, model: E.eye163({ W, fwhm: 5.7, apart: 5 }) }), edged = E.course163({ ...stim, n: 60 }, ones, { eye: { fwhm: 5.7, apart: 5 }, W, form: "edge", g: 0.4 }), edgedBy = V.course161({ ...stim, n: 60 }, ones, { W, model: E.eye163({ W, fwhm: 5.7, apart: 5, edge: 0.4 }) });
ok("4d the walk is Part 161's behind the eye it is given, the edge form handed to the detectors", eq(eyed, byHand) && !eq(eyed, E.course163({ ...stim, n: 150 }, ones, { eye: r.sharp, W })) && eq(edged, edgedBy) && E.course163(stim, ones, { eye: r.sharp, W, upTo: "hold" }).n === stim.hold[1]);

// 5. the scan, the best rows, the edges
const made = (s, f) => { const has = new Uint8Array(s.n).fill(1); has[0] = 0; const m = s.last - s.hold[1] + 1; return { n: s.n, has, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, t) => f(t - s.hold[1] + 1, i, m))) }; };
const grow = made(O.stimulus151("grow"), (j, i, m) => (j > 0 && j <= m ? 2 + i + Math.sin(j / 300) : -1)), parts = O.STEPS151.map((s, g) => made(D.stimulus155(s), (j, i, m) => (j > 0 && j <= m ? 1 + g + i : -0.5))), three = { ...r, taus: [0.8, 1.87, 3] }, rows = E.scan163(grow, parts, fly.traces, "x", three), was = V.scan161(grow, parts, fly.traces, null, three), mute = E.scan163({ ...grow, s: [grow.s[0], new Float64Array(grow.n).fill(-1)] }, parts, fly.traces, "x", three);
ok("5 scan163 is Part 161's scan under the arm's name", rows.length === 15 && rows.every((x, i) => x.arm === "x" && !("d" in x) && x.expo === was[i].expo && x.tau === was[i].tau && x.miss === was[i].miss) && mute.length === 15 && mute.every((x) => x.miss === null && x.arm === "x"));
const Rw = (arm, expo, tau, miss) => ({ arm, expo, tau, miss }), list = [Rw("sharp", 2, 1, 14), Rw("eye", 2, 1, 9), Rw("eye", 2, 2, 8), Rw("eye", 0.5, 1, 7), Rw("measured", 2, 1, 6), Rw("measured", 1, 1, null), Rw("arms 3 apart", 2, 1, null)];
ok("5b the best row is the arm's own, at the square unless any exponent is asked for, never one without a miss", E.best163(list, "eye").miss === 8 && E.best163(list, "eye", true).miss === 7 && E.best163(list, "measured", true).miss === 6 && E.best163(list, "arms 3 apart") === null);
ok("5c the ends of the grids are named", same(E.edges163(Rw("eye", 0.5, 0.5, 1)), ["exponent", "decay"]) && same(E.edges163(Rw("eye", 2, 3, 1)), ["decay"]) && same(E.edges163(Rw("eye", 2, 1, 1)), []));

// 6. the verdict and the report
const heard = (w) => ({ times: [-0.001, -0.02, -0.07, -0.17], timingMiss: 0.002, timingWithout: 0.003, timing: w }), silent = { b: 1, d: 2, e: 3, g: 4, i: 5 };
const arm = (expo, tau, misses, w, form, g, ring) => ({ expo, tau, misses, each: [1, 2, 3, 4], ends: [40, 80, 41, 2], silent, silence: w[0], ...heard(w[1]), form, forms: Object.fromEntries(O.ONSET151.forms.map((f) => [f, { g: f === form ? g : 7, edge: f === form && g > 5, silenced: f === form ? 0 : 3, circles: [1, 2, 3, 4], misses: f === form ? ring : [9, 9, 9, 9] }])), with: { silent, silence: w[2], growthsMiss: 5.1, growths: w[3], ...heard(w[4]), shares: [0, 0, 0.5, 1, 0, 0], share: w[5] } });
const run = { counted: 83, checked: "x", rows: list, eye: arm(2, 1.5, [8, 8, 8], ["KEPT", "LOST", "KEPT", "KEPT", "LOST", "TOO SMALL"], "edge", 0.5, [2, 2, 2, 2]), measured: arm(2, 3, [4, 4, 4.5], ["KEPT", "KEPT", "LOST", "KEPT", "LOST", "MATCHES"], "edge", 0.0123, [0.8, 0.9, 0.7, 0.6]), exponent: arm(0.5, 1, [4.9, 5.5, 4.9], ["LOST", "LOST", "KEPT", "LOST", "KEPT", "TOO LARGE"], "area", 10, [2, 2, 2, 2]) }, v = E.verdict163(run);
ok("6 the verdict is in the registration's words, THE EYE first", v === "EYE: THE EYE decay 1.5 s DOES NOT FIT (miss 8.00); WITH MEASURED FIELDS decay 3 s FITS (miss 4.00), AT THE EDGE: decay; WITH AN EXPONENT p 0.5, decay 1 s NOT SETTLED (miss 4.90), AT THE EDGE: exponent; SILENCE KEPT | KEPT | LOST; TIMING LOST | KEPT | LOST; CIRCLES EDGE g 0.5 DOES NOT FIT (miss 2.00) | EDGE g 0.0123 FITS (miss 0.80) | AREA g 10 (AT THE EDGE) DOES NOT FIT (miss 2.00); WITH THE RESPONSE: SILENCE KEPT | LOST | KEPT; GROWTHS KEPT | KEPT | LOST; TIMING LOST | LOST | KEPT; SHARE TOO SMALL | MATCHES | TOO LARGE", v.slice(0, 60));
const lines = E.report163(run, figure);
ok("6b the report gives every arm's best, what was read beside them, the three arms with what was held out, and the verdict", lines.length === 19 && /image 14.00 \(decay 1\) \| 14.00.*THE EYE 8.00 \(decay 2\) \| 7.00 \(p 0.5, decay 1\); WITH MEASURED FIELDS 6.00/.test(lines[1]) && /the blur alone a cell with no answer; the arms alone.*8.23 degrees.*arms 3 apart.*arms 7 apart/.test(lines[2]) && /^THE EYE: p 2, decay 1.5 s, miss 8.00/.test(lines[3]) && /^WITH MEASURED FIELDS: p 2/.test(lines[8]) && /3 strengths left a cell/.test(lines[6]) && lines[18] === `VERDICT: ${v}`);

// 7. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2EyeRun.json", import.meta.url))) {
    const x = read("lplc2EyeRun.json"), best = { eye: E.best163(x.rows, "eye"), measured: E.best163(x.rows, "measured"), exponent: E.best163(x.rows, "eye", true) }, base = read("lplc2OnsetRun.json").without.silent, target = O.circles151(figure, { floor: false }), points = read("ache2019FigS3B.json").points.map((z) => z.lplc2ShareMv), quiet = (s, w) => O.readSilence151(s, base, figure).word === `SILENCE ${w}`, kept = (h) => (h.timingMiss <= h.timingWithout + 0.001 ? "KEPT" : "LOST") === h.timing, before = read("lplc2DecayRun.json").rows.filter((q) => q.rise === 0);
    ok("7 the committed run holds every arm at every setting, its sharp rows are Part 155's, its three arms are its rows' best, every word follows from its numbers, and it carries no angle of the eye map", x.counted === 83 && ["sharp", "eye", "measured", ...Object.keys(r.beside)].every((a) => x.rows.filter((q) => q.arm === a).length === 135) && x.rows.length === 8 * 135 && x.rows.filter((q) => q.arm === "sharp").every((q) => before.some((z) => z.expo === q.expo && z.tau === q.tau && z.miss === q.miss)) && !/"(dir|az|el|azimuth|elevation|sites|columns)"/.test(JSON.stringify(x)) && ["eye", "measured", "exponent"].every((k) => { const a = x[k]; return ["expo", "tau"].every((q) => a[q] === best[k][q]) && a.misses[0] === best[k].miss
        && quiet(a.silent, a.silence) && kept(a) && quiet(a.with.silent, a.with.silence) && kept(a.with) && C.readGrowths157(a.with.growthsMiss, a.misses[0]) === a.with.growths && O.readShare151(a.with.shares, points).word === a.with.share && a.form === O.better151({ edge: a.forms.edge.misses[0], area: a.forms.area.misses[0] }) && O.ONSET151.forms.every((f) => O.readFit151(a.forms[f].circles, target).miss === a.forms[f].misses[0]); }), E.verdict163(x));
} else console.log("  note  brain/lplc2EyeRun.json is not written yet, so its row is not run");

const named = ["EYE163", "kernel163", "blur163", "eye163", "course163", "scan163", "best163", "edges163", "verdict163", "report163"];
ok("8 every export of brain/lplc2Eye.mjs is named here", same(Object.keys(E).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Eye-selfcheck: ${fails} FAILED` : "lplc2Eye-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-31 in scratch worktrees beside UNBROKEN controls (green), before the round was run: 49 ways, 49 red BY NAME. The first list's "detectors off the top" was no break (it asked for the same thing in other
// words) and stayed green; asked properly, with no lower bound at all, it goes red (3, 4).
//   the registration: the width, the arms, those read beside them (1)
//   the blur: a standard deviation for the width, cut short, a width below 0 (2); not adding up to 1, grey or the wrong edge beyond the frame, one axis only (2b)
//   the detectors: no grey levels, the high-pass late, the OFF cutoff, either path or the OFF delay lost, left for right, half a detector, OFF signals crossed, the delay updated first (3, 3b); not centred, either arm a pixel apart,
//   wrapping round or running off the frame, the edge form between neighbours, one way only, its sign (4)
//   what is refused: even arms, a negative strength, the frame's size (4b), an unknown form (3); blurred every step or never again (4c)
//   the walk: the eye, the edge form or the area form not handed on (3, 4d)
//   the fit: the arm's name lost (5); every arm's rows, rows without a miss, any exponent always, the square always (5b); the exponent's end, one end of the decay (5c)
//   the words: the arms in another order, the looms read without the response (6); the settings beside left out, no verdict line (6b)
