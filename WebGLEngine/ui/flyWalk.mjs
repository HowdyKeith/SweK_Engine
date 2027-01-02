// WebGLEngine/ui/flyWalk.mjs -- 2026-12-28 -- THE FLY WALKS ABOUT IN A GAME THAT KNOWS NOTHING OF IT (Skyrim, Fallout 3, New Vegas, Fallout 4; since 2026-12-31 Quadverse): from the picture of its window alone to a key held and the mouse turned.
//
// Keith: "Let's do 2 through 5" (Skyrim and Fallout, a first real try). ui/townScreen.mjs gives it the picture and passes on what it wants; ai-bridge/gameKeys.js holds the keys, in the one window that was chosen.
//   createWalker({ fov, hops, random }) -> { step({ grey, w, h }, dt, jump) -> { hold: ["w"], turn: counts of the mouse, right is positive }, listens, state, say }
// HOW FAR THE MOUSE TURNS IT nobody can know: every player sets that otherwise. So it turns a little, sees how far the picture went round, and tells the one from the other; twice, to the right and to the left, and the two must agree.
// THEN IT GOES as in Quake: a stretch, a halt to look, for only a fly that stands still can tell what comes at it; and another way. Its brain (ui/flyReact.mjs) says when to run, and from what side. NOT THE BRAIN'S: the walking, the turning, and
// that it turns about where the picture says it is getting nowhere. WHERE THE PICTURE DOES NOT ANSWER to three turns (a menu, a talk, a map, a game that is not heard) it lets go of everything, and tries again every few seconds.
// It walks and turns, and does nothing else: no fighting, no doors, no taking, for in these games there are people about, and guards. Pure. Gate: tools/ship/flyWalk-selfcheck.mjs, in a made-up world. NOT TRIED IN ANY OF THESE GAMES.
"use strict";
/** By the name of the program: what it is called, a first guess at how wide its picture is (degrees across, 16:9; you can set it), and whether it may hop over what is in its way. */
export const GAMES = Object.freeze([
    { is: /^(skyrimse|skyrim|tesv|skyrimvr)$/i, name: "Skyrim", fov: 80, hops: true }, { is: /^fallout4(vr)?$/i, name: "Fallout 4", fov: 85, hops: true }, { is: /^falloutnv$/i, name: "Fallout: New Vegas", fov: 90, hops: true }, { is: /^nvforever$/i, name: "New Vegas (NVForever)", fov: 90, hops: true }, { is: /^fallout3$/i, name: "Fallout 3", fov: 90, hops: true },
    { is: /^(quake3e?(\.(x64|x86_64|aarch64|x86))?|quadverse|ioquake3(\.\w+)?)$/i, name: "Quadverse", fov: 100, hops: true, note: "Play it against the computer's own players, not strangers. When it is shot it gets up again by itself after about 20 seconds" },   // 2026-12-31 -- github.com/klotzbrocken/Quadverse; its game runs as quake3e.x64.exe, as Quake III in that engine does. Its cg_fov is 100
    { is: /^(fallout2?|fallout[12]?-?ce|falloutw|fallout2hr|fallout-?tactics|bos)$/i, name: "This Fallout", no: "is played by clicking on the ground, and the fly has no way to walk in it. It can watch it, and jump" },
]);
export const gameOf = (program) => GAMES.find((g) => g.is.test(String(program || "").replace(/\.exe$/i, ""))) || null;
/** Whether a game goes fast enough for it. n: pictures a second; the fly takes about 20 of them, and what grows must be seen to grow. In words, or "" when it is fast enough. */
export const ENOUGH = 18, TOO_FEW = 9;
export const pace = (n) => (!(n > 0) || n >= ENOUGH ? "" : `The game shows about ${Math.round(n)} pictures a second, ${n < TOO_FEW ? "too few for the fly" : "few for the fly, which uses about 20"}: make its window or its graphics settings smaller.`);
export const GO = 1.8, HALT = 1.6, WAIT = 0.45, LONGEST = 2.5, RUN = 2.2, DEEPEST = 6000, REST = 5;   // seconds of a stretch, a halt, from when the picture begins to follow a turn until it has, and how long that is waited for, of running away; counts of the mouse in one turn at most; seconds between two tries
const DEG = 180 / Math.PI;

/** How far the view turned between two pictures: { deg, right is positive; sure: how much better that fits than any other turn, 0..1 }. Each turn is tried as it would look: the edges of a picture slide further than its middle, and what comes to the edge
 * grows. The roots of the greys, less what is about them, so that neither a lamp nor the dark says much; the bar below, the sky and the hands are left out. MEASURED 2026-12-28 on 624 pairs from 12 levels of LibreQuake, turned by 0 to 55 degrees: right (within a fifth)
 * 558 times, and of the 544 it was sure of (over SURE) 523. Shoving the picture sideways as a whole, which came first, was right not half the time, and a fly by that never got started on two levels of three. */
export const SURE = 0.1;
export function turned(a, b, w, h, fov, skip = null) {
    const f = w / 2 / Math.tan(fov / 2 / DEG), box = Math.round(0.094 * w), rows = [], ang = Float32Array.from({ length: w }, (_, x) => Math.atan((x + 0.5 - w / 2) / f)), T = [], C = []; for (let y = Math.floor(0.15 * h); y < 0.62 * h; y += 2) rows.push(y);
    const plain = (p) => { const o = new Float32Array(w * h), q = new Float32Array(w); for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) q[x] = 16 * Math.sqrt(Math.max(0, p[y * w + x])); let s = 0, n = 0; for (let x = -box; x < w; x++) { if (x + box < w) { s += q[x + box]; n++; } if (x - box - 1 >= 0) { s -= q[x - box - 1]; n--; } if (x >= 0) o[y * w + x] = q[x] - s / n; } } return o; }, A = plain(a), B = plain(b);
    for (let t = -56; t <= 56; t += Math.abs(t) < 12 ? 0.5 : 1) {
        let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0, cols = 0; for (let x = 0; x < w; x += 2) { const q = ang[x] + t / DEG; if (Math.abs(q) >= 1.5) continue; const u = f * Math.tan(q) + w / 2 - 0.5; if (u < 0 || u > w - 1.01) continue; cols++; const k = Math.cos(ang[x]) / Math.cos(q), i = Math.floor(u), r = u - i; for (const y of rows) { const yy = Math.round((y - h / 2) * k + h / 2); if (yy < 0 || yy >= h || skip && (skip[yy * w + i] || skip[y * w + x])) continue; const va = A[yy * w + i] * (1 - r) + A[yy * w + i + 1] * r, vb = B[y * w + x]; n++; sa += va; sb += vb; aa += va * va; bb += vb * vb; ab += va * vb; } }
        T.push(t); C.push(n && cols >= 0.15 * w ? (ab - sa * sb / n) / Math.sqrt(Math.max(1e-6, (aa - sa * sa / n) * (bb - sb * sb / n))) : -1);
    }
    let m = 0, next = -1; C.forEach((c, i) => { if (c > C[m]) m = i; }); C.forEach((c, i) => { if (Math.abs(T[i] - T[m]) > 3 + 0.25 * Math.abs(T[m]) && c > next && (i === 0 || C[i - 1] <= c) && (i === C.length - 1 || C[i + 1] <= c)) next = c; }); return { deg: T[m], sure: Math.max(0, C[m] - next) };
}
/** How much of it is another picture, 0..255 on average; the lower third, where hands swing, left out. */
export function changed(a, b, w, h) { let s = 0, n = 0; for (let i = 0; i < w * Math.floor(0.62 * h); i += 2) { s += Math.abs(a[i] - b[i]); n++; } return s / n; }

export function createWalker({ fov = 85, hops = true, random = Math.random } = {}) {
    let t = 0, state = "learn", until = 0.4, before = null, asked = 0, n = 60, right = 1, tries = 0, scale = 0, found = [], deaf = 0, quiet = 1, seen = null, seenAt = 0, stuck = 0, next = 0, run = false, hop = 0, gain = 1, began = 0, since = 0, last = null;
    const side = () => (random() < 0.5 ? -1 : 1), to = (s, d) => { state = s; until = t + d; };
    const turn = (deg, then, grey) => { asked = deg; before = grey; const c = Math.max(-DEEPEST, Math.min(DEEPEST, Math.round(deg / scale))); next = then; state = "turn"; since = t; began = 0; return c; },
        followed = (grey, w, h, long, most) => { if (!began && changed(before, grey, w, h) > Math.max(0.8, 1.5 * quiet)) began = t; return began ? t >= began + long : t >= since + most; };   // a slow computer shows a turn late: it waits for the picture, not for the clock
    const halt = () => { stuck = 0; to("halt", HALT); };
    return {
        get state() { return state; }, get scale() { return scale; }, set fov(v) { if (Math.abs(v - fov) > 0.5) { fov = v; } }, get fov() { return fov; },
        /** Whether what the brain says counts now: only when it stands. */
        get listens() { return state === "halt"; },
        get say() { return state === "rest" ? "The picture does not answer: a menu, a talk, or the game does not hear it" : state === "learn" || state === "slide" ? "It is finding out how far the mouse turns" : run ? "It runs" : state === "halt" ? "It stands and looks" : "It walks"; },
        step({ grey: dark, w, h }, dt, jump = null) {
            let mean = 0; for (let i = 0; i < dark.length; i += 5) mean += dark[i]; mean /= dark.length / 5; gain += 0.1 * (Math.max(1, Math.min(8, 60 / Math.max(1, mean))) - gain); const grey = dark.map((v) => gain * v);   // it gets used to the dark, as in Quake: a cave changes by less than a grey when one turns in it
            t += dt; let hold = [], turns = 0; if (dt > 1) { seen = null; if (scale) halt(); else to("learn", 0.4); return { hold, turn: 0 }; }   // the page slept
            if (state === "learn") { if (last) quiet += 0.4 * (Math.min(6, changed(last, grey, w, h)) - quiet); last = grey; } else last = null;   // what of the picture moves by itself: leaves, fire, noise
            if (state === "learn" && t >= until) { before = grey; turns = asked = right * n; right = -right; state = "slide"; since = t; began = 0; }
            else if (state === "slide" && followed(grey, w, h, WAIT, LONGEST)) {
                const s = turned(before, grey, w, h, fov), much = changed(before, grey, w, h), went = Math.sign(asked) * s.deg; tries++;
                const more = (k) => { n = Math.max(6, Math.min(960, Math.round(n * k * (0.8 + 0.5 * random())))); };   // never the same steps over again: it went to and fro between two of them for ever
                if (much < Math.max(0.8, 1.5 * quiet)) { more(2); deaf++; } else if (s.sure > SURE && went >= 2) { found.push(went / Math.abs(asked)); deaf = 0; if (went < 8) more(1.6); else if (went > 30) more(0.6); }
                else if (s.sure > SURE && Math.abs(s.deg) < 2) more(2); else n = Math.round(20 * Math.pow(30, random()));   // it cannot tell: any other size, small or large
                const [a, b] = found.slice(-2); if (b && Math.abs(a - b) < 0.3 * Math.max(a, b)) { scale = (a + b) / 2; deaf = 0; halt(); } else if (tries >= 14 || deaf >= 5) { tries = deaf = 0; n = 60; found = []; to("rest", REST); } else to("learn", 0.3);
            } else if (state === "rest") { if (t >= until) { if (scale) { deaf = 2; turns = turn(right * 15, "halt", grey); right = -right; } else to("learn", 0); } }
            else if (state === "turn") { if (followed(grey, w, h, 0.25 + Math.abs(asked) / 400, 1.5)) {
                if (!began) deaf++; else deaf = 0; if (deaf >= 3) { run = false; to("rest", REST); }
                else if (next === "go") { to("go", run ? RUN : GO * (0.7 + 0.6 * random())); seen = grey; seenAt = t; stuck = 0; } else halt(); } }
            else if (state === "halt") {
                if (jump) { run = true; turns = turn(jump === "left" ? 100 : jump === "right" ? -100 : 150 * side(), "go", grey); }
                else { if (!seen) { seen = grey; seenAt = t; } else if (t - seenAt > 0.5) { quiet += 0.3 * (Math.min(4, changed(seen, grey, w, h)) - quiet); seen = grey; seenAt = t; } if (t >= until) turns = turn(random() < 0.3 ? 12 * side() : 70 * (random() * 2 - 1), "go", grey); } }
            else if (state === "go") {
                hold = ["w"]; if (hop > 0) { hold.push("space"); hop -= dt; }
                if (t - seenAt > 0.6) { const c = changed(seen, grey, w, h); seen = grey; seenAt = t; if (c < Math.max(1.2, 1.6 * quiet)) { if (++stuck === 1 && hops) hop = 0.15; else { stuck = 0; hold = []; turns = turn(side() * (90 + 90 * random()), "go", grey); } } else stuck = 0; }
                if (state === "go" && t >= until) { run = false; hold = []; seen = null; halt(); }
            }
            return { hold, turn: turns };
        },
    };
}
