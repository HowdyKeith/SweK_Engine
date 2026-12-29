// WebGLEngine/ui/flyGlide.mjs -- 2026-12-28 -- THE FLY FLIES ABOUT IN A GAME THAT KNOWS NOTHING OF IT, with the game's own free camera (Skyrim, Fallout 3, New Vegas, Fallout 4: "tfc" in the console), from the picture of its window alone.
//
// Keith: "Build flying mode". ui/townScreen.mjs gives it the picture and passes on what it wants, as for the one that walks (ui/flyWalk.mjs); ai-bridge/gameKeys.js holds the key and turns the mouse, now up and down as well.
//   createGlider({ fov, random, near }) -> { step({ grey, w, h }, dt, jump) -> { hold: ["w"], turn, tilt: counts of the mouse, right and down are positive }, missed(turn, tilt), listens, state, say }
// HOW FAR THE MOUSE TURNS IT it finds out as the walker does, and then the same up and down, for many a game has another measure there, or the other way round. Where that does not answer it flies level.
// WHAT IS PAINTED ON THE GLASS, a title bar, a compass, a crosshair, never moves while the view turns: it notices that and looks past it (createGlass()). Before it did, in a real window it could not tell one tilt of 36; now 35.
// THEN IT FLIES as a fruit fly goes about and as the one in Quake does (ui/flyFlight.mjs): straight stretches, quick turns between them. A free camera runs into nothing: it goes through walls and the ground. So, as a fly does, it turns away from the side
// that grows fastest (nearing()); and it keeps count of how high it has come since it began, in seconds of flight straight up, and stays between LOW and HIGH. A hill or a cellar it does not know of. Now and then it hangs still and looks, for only then can
// its brain (ui/flyReact.mjs) tell what comes at it. NOT THE BRAIN'S: the flying, the turning, the height. It begins as you left the camera: that is taken for level, and for the ground being just below.
// Pure. Gate: tools/ship/flyGlide-selfcheck.mjs, in a made-up country. NOT TRIED IN ANY OF THESE GAMES. By hand, 2026-12-28: under Linux with xdotool, in a real window of WebQuake with its walls switched off, it learned both ways of the mouse and flew on three levels;
// but those corridors are narrow, and mostly it was out through a wall within 5 to 25 seconds. At less than half the speed it stayed in longer. Turning back when the picture stands still brought it in again once of five times.
"use strict";
import { createWalker, turned, changed, SURE, REST } from "./flyWalk.mjs";
export const LOW = 0.3, HIGH = 1.8, STEEP = 24, NEAR = 1.3, LOOKS = 0.28;   // seconds straight up; degrees up or down at most; so many seconds before it would be through something it turns; how far apart two pictures are that it compares
const DEG = 180 / Math.PI, MOST = 6000, ZOOMS = [1, 1.015, 1.03, 1.05, 1.075, 1.1, 1.13, 1.17, 1.21, 1.26, 1.32, 1.39, 1.47, 1.56, 1.68, 1.82, 2, 2.25, 2.6, 3];

/** The picture on its side, so that up and down can be read as left and right are. */
export function onSide({ grey, w, h }) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = grey[y * w + x]; return { grey: o, w: h, h: w }; }
/** How far the view turned up or down between two pictures, down positive, as turned() says it. fov: across. */
export function tilted(a, b, w, h, fov, skip = null) { const up = 2 * Math.atan(Math.tan(fov / 2 / DEG) * h / w) * DEG; return turned(onSide({ grey: a, w, h }).grey, onSide({ grey: b, w, h }).grey, h, w, up, skip && onSide({ grey: skip, w, h }).grey); }
/** What is painted on the glass: a title bar, a compass, a crosshair, a sign. From the pictures of a view that turned: at() takes one in, wipe() gives one back with whatever never moved painted over, from above and below. As a fly must with a speck on its eye. */
export function createGlass() {
    let lo = null, hi = null, on = null, old = true; return {
        at(p) { if (!lo || lo.length !== p.length) { lo = Float32Array.from(p); hi = Float32Array.from(p); } else for (let i = 0; i < p.length; i++) { if (p[i] < lo[i]) lo[i] = p[i]; else if (p[i] > hi[i]) hi[i] = p[i]; } old = true; },
        get on() { return on; }, get share() { return on ? on.reduce((a, v) => a + v, 0) / on.length : 0; },
        wipe(p, w, h) {
            if (!lo || lo.length !== p.length) return p; if (old) { old = false; const d = hi.map((v, i) => Math.sqrt(v) - Math.sqrt(lo[i])), mid = Float32Array.from(d).sort()[d.length >> 1], still = d.map((v) => (v < 0.3 * mid ? 1 : 0)); const by = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1], sure = still.map((v, i) => { let n = 0; for (const o of by) n += still[i + o] || 0; return v && n > 2 ? 1 : 0; }); on = sure.map((v, i) => (v || by.some((o) => sure[i + o]) ? 1 : 0)); if (on.reduce((a, v) => a + v, 0) > 0.6 * on.length) on.fill(0); }
            const o = Float32Array.from(p); for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (on[y * w + x]) { let a = y - 1, b = y; while (b < h && on[b * w + x]) b++; const va = a >= 0 ? o[a * w + x] : b < h ? p[b * w + x] : 0, vb = b < h ? p[b * w + x] : va; for (; y < b; y++) o[y * w + x] = va + (vb - va) * (y - a) / (b - a); } return o;
        },
    };
}
/** How fast what is ahead comes nearer, from two pictures `dt` seconds apart between which it flew straight: for the left, the middle and the right of the picture, the seconds until it would be there, or Infinity. What is near grows faster than what is far. skip: 1 where the glass is painted. Both are softened first: of 26 near walls in real pictures of Quake it saw 18, and 6 without. */
export function nearing(a, b, w, h, dt, skip = null) {
    const root = (p) => { const o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = Math.sqrt(Math.max(0, p[i])); let q = o; for (let k = 0; k < 2; k++) { const c = Float32Array.from(q); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; c[i] = (q[i] * 4 + 2 * (q[i - 1] + q[i + 1] + q[i - w] + q[i + w]) + q[i - w - 1] + q[i - w + 1] + q[i + w - 1] + q[i + w + 1]) / 16; } q = c; } return q; }, A = root(a), B = root(b), cx = (w - 1) / 2, cy = (h - 1) / 2;
    return [[0.04, 0.4], [0.3, 0.7], [0.6, 0.96]].map(([from, to]) => {
        let best = -1, at = 0, still = 0; ZOOMS.forEach((z, k) => {
            let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0; for (let y = Math.floor(0.1 * h); y < 0.6 * h; y += 2) for (let x = Math.floor(from * w); x < to * w; x += 2) { const u = cx + (x - cx) / z, v = cy + (y - cy) / z, i = Math.floor(u), j = Math.floor(v), r = u - i, s = v - j, o = j * w + i; if (skip && (skip[o] || skip[y * w + x])) continue; const va = (A[o] * (1 - r) + A[o + 1] * r) * (1 - s) + (A[o + w] * (1 - r) + A[o + w + 1] * r) * s, vb = B[y * w + x]; n++; sa += va; sb += vb; aa += va * va; bb += vb * vb; ab += va * vb; }
            const va = aa - sa * sa / n, vb = bb - sb * sb / n, c = va / n < 0.02 || vb / n < 0.02 ? -1 : (ab - sa * sb / n) / Math.sqrt(va * vb); if (!k) still = c; if (c > best) { best = c; at = k; }
        }); return best > 0.3 && best > still + 0.03 ? dt / (ZOOMS[at] - 1) : Infinity;
    });
}

export function createGlider({ fov = 85, random = Math.random, near = NEAR } = {}) {
    const mouse = createWalker({ fov, hops: false, random }), glass = createGlass(); let looks = 0; let t = 0, state = "learn", until = 0, gain = 1, up = null, tries = 0, n = 0, way = 1, found = [], before = null, since = 0, began = 0, quiet = 1, last = null, pitch = 0, high = 0, seen = null, deaf = 0, calm = 0, next = 0, blind = 0, trip = 0, run = false;
    const side = () => (random() < 0.5 ? -1 : 1), to = (s, d) => { state = s; until = t + d; }, cap = (c) => Math.max(-MOST, Math.min(MOST, Math.round(c)));
    /** Quickly round by so many degrees (right is positive), and to that pitch (up is positive); then straight on. */
    const dart = (deg, level) => { const turn = cap(deg / mouse.scale); let tilt = 0; if (up) { tilt = cap(-(Math.max(-STEEP, Math.min(STEEP, level)) - pitch) / up); pitch -= tilt * up; } seen = null; calm = t + 0.3; next = t + (run ? 0.9 : 0.8 + 1.4 * random()); return { hold: ["w"], turn, tilt }; };
    /** The pitch for the next stretch: up when low, down when high. */
    const level = () => (high < LOW ? 14 + 8 * random() : high > HIGH ? -12 - 8 * random() : 20 * (random() - 0.5));
    const hang = () => { seen = null; run = false; to("hang", 1.6); }, off = () => { trip = t + 6 + 6 * random(); to("air", 0); deaf = 0; blind = 0; };
    return {
        get state() { return state; }, get scale() { return mouse.scale; }, get up() { return up; }, get pitch() { return pitch; }, get high() { return high; }, set fov(v) { fov = v; mouse.fov = v; }, get fov() { return fov; },
        get listens() { return state === "hang"; },
        get say() { return state === "learn" ? mouse.say : state === "tilt" || state === "tip" ? "It is finding out how far the mouse looks up and down" : state === "rest" ? "The picture does not answer: a menu, or the game does not hear it" : state === "hang" ? "It hangs in the air and looks" : run ? "It flees" : up ? "It flies" : "It flies, and stays level"; },
        /** What it asked for and the game was not told, for another window was in front. */
        missed(turn, tilt) { if (up) pitch += tilt * up; },
        step({ grey: dark, w, h }, dt, jump = null) {
            const none = { hold: [], turn: 0, tilt: 0 };
            if (state === "learn" || looks++ % 4 === 0) glass.at(dark);
            if (state === "learn") { const c = mouse.step({ grey: dark, w, h }, dt); if (!mouse.scale) return { ...c, tilt: 0 }; n = Math.max(4, Math.round(8 / mouse.scale)); to("tilt", 0.4); t = 0; until = 0.4; return none; }
            const clear = glass.wipe(dark, w, h); let mean = 0; for (let i = 0; i < clear.length; i += 5) mean += clear[i]; mean /= clear.length / 5; gain += 0.1 * (Math.max(1, Math.min(8, 60 / Math.max(1, mean))) - gain); const grey = clear.map((v) => gain * v);
            t += dt; if (dt > 1) { hang(); return none; }   // the page slept
            if (state === "tilt") {   // down first, and back: so it ends as it began
                if (last) quiet += 0.4 * (Math.min(6, changed(last, grey, w, h)) - quiet); last = grey; if (t < until) return none; before = grey; since = t; began = 0; state = "tip"; pitch = 0; return { hold: [], turn: 0, tilt: way * n };
            }
            if (state === "tip") {
                if (!began && changed(before, grey, w, h) > Math.max(0.8, 1.5 * quiet)) began = t; if (began ? t < began + 0.45 : t < since + 1.6) return none;
                const s = tilted(before, grey, w, h, fov, glass.on); tries += began ? 1 : 2.5; if (began && s.sure > SURE && Math.abs(s.deg) >= 2) found.push(s.deg / (way * n)); way = -way; last = null;
                if (way === 1) { const [a, b] = found.slice(-2); if (b && a * b > 0 && Math.abs(a - b) < 0.35 * Math.max(Math.abs(a), Math.abs(b))) { up = (a + b) / 2; off(); return dart(0, 18); } if (tries >= 10) { off(); return dart(0, 0); } n = Math.max(3, Math.min(900, Math.round(n * (began ? 0.7 + 0.8 * random() : 3)))); }
                to("tilt", 0.25); return none;
            }
            if (state === "rest") { if (t < until) return none; before = grey; since = t; began = 0; state = "ask"; return { hold: [], turn: cap(15 / mouse.scale), tilt: 0 }; }
            if (state === "ask") { if (changed(before, grey, w, h) > Math.max(0.8, 1.5 * quiet)) hang(); else if (t > since + 1.5) to("rest", REST); return none; }
            if (state === "hang") {
                if (jump) { off(); run = true; until = t + 2.2; return dart(jump === "left" ? 100 : jump === "right" ? -100 : 150 * side(), level()); }
                if (!seen) { seen = grey; since = t; } else if (t - since > 0.5) { quiet += 0.3 * (Math.min(4, changed(seen, grey, w, h)) - quiet); seen = grey; since = t; } if (t < until) return none; off(); return dart(100 * (random() - 0.5), level());
            }
            // ---- in the air
            high += dt * Math.sin(pitch / DEG); if (run && t > until) run = false; const on = { hold: ["w"], turn: 0, tilt: 0 };
            if (t < calm) return on; if (!seen) { seen = grey; since = t; return on; }   // it does not look while it turns
            if (t - since >= LOOKS) {
                let gone = 0; for (let i = 0; i < w * h; i += 2) gone += 2 * Math.abs(grey[i] - seen[i]) / w / h; if (gone < Math.max(0.5, 1.2 * Math.min(quiet, 2))) { if (++deaf >= 7) { deaf = 0; seen = null; to("rest", REST); return none; } if (deaf === 3) { run = false; return dart(180, 0); } }   // it flies and nothing moves: it went through something, so back; and if that does not help either, a menu else deaf = 0;
                let s = 0, q = 0, m = 0; for (let i = 0; i < 0.6 * w * h; i += 3) { s += grey[i]; q += grey[i] * grey[i]; m++; } blind = Math.sqrt(Math.max(0, q / m - (s / m) ** 2)) < 5 ? blind + 1 : 0;
                const [left, ahead, right] = nearing(seen, grey, w, h, t - since, glass.on); seen = grey; since = t;
                if (Math.min(ahead, left, right) < near) return dart((left < right ? 1 : left > right ? -1 : side()) * (ahead < near ? 75 + 45 * random() : 40 + 30 * random()), high > HIGH ? level() : Math.max(6, level()));
                if (blind >= 5) { blind = 0; return dart(150 * side(), high > LOW ? -14 : 15); }   // nothing but sky, or it is in something: back
            }
            if (up && pitch < 0 && high < LOW / 2) return dart(20 * side(), 15);
            if (t > trip && !run) { hang(); return none; } if (t > next) return dart(side() * (35 + 75 * random()), level()); return on;
        },
    };
}
