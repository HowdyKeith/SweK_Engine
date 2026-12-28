// WebGLEngine/ui/flyWalk.mjs -- 2026-12-28 -- THE FLY WALKS ABOUT IN A GAME THAT KNOWS NOTHING OF IT (Skyrim, Fallout 3, New Vegas, Fallout 4): from the picture of its window alone to a key held and the mouse turned.
//
// Keith: "Let's do 2 through 5" (Skyrim and Fallout, a first real try). ui/townScreen.mjs gives it the picture and passes on what it wants; ai-bridge/gameKeys.js holds the keys, in the one window that was chosen.
//   createWalker({ fov, hops, random }) -> { step({ grey, w, h }, dt, jump) -> { hold: ["w"], turn: counts of the mouse, right is positive }, listens, state, say }
// HOW FAR THE MOUSE TURNS IT nobody can know: every player sets that otherwise. So it turns a little, sees how far the picture slid, and tells the one from the other; twice, to the right and to the left, and the two must agree.
// THEN IT GOES as in Quake: a stretch, a halt to look, for only a fly that stands still can tell what comes at it; and another way. Its brain (ui/flyReact.mjs) says when to run, and from what side. NOT THE BRAIN'S: the walking, the turning, and
// that it turns about where the picture says it is getting nowhere. WHERE THE PICTURE DOES NOT ANSWER to three turns (a menu, a talk, a map, a game that is not heard) it lets go of everything, and tries again every few seconds.
// It walks and turns, and does nothing else: no fighting, no doors, no taking, for in these games there are people about, and guards. Pure. Gate: tools/ship/flyWalk-selfcheck.mjs, in a made-up world. NOT TRIED IN ANY OF THESE GAMES.
"use strict";
/** By the name of the program: what it is called, a first guess at how wide its picture is (degrees across, 16:9; you can set it), and whether it may hop over what is in its way. */
export const GAMES = Object.freeze([
    { is: /^(skyrimse|skyrim|tesv|skyrimvr)$/i, name: "Skyrim", fov: 80, hops: true }, { is: /^fallout4(vr)?$/i, name: "Fallout 4", fov: 85, hops: true }, { is: /^falloutnv$/i, name: "Fallout: New Vegas", fov: 90, hops: true }, { is: /^fallout3$/i, name: "Fallout 3", fov: 90, hops: true },
    { is: /^(fallout2?|fallout[12]?-?ce|falloutw|fallout2hr|fallout-?tactics|bos)$/i, name: "This Fallout", no: "is played by clicking on the ground, and the fly has no way to walk in it. It can watch it, and jump" },
]);
export const gameOf = (program) => GAMES.find((g) => g.is.test(String(program || "").replace(/\.exe$/i, ""))) || null;
export const GO = 1.8, HALT = 1.6, WAIT = 0.45, LONGEST = 2.5, RUN = 2.2, DEEPEST = 6000, REST = 5;   // seconds of a stretch, a halt, from when the picture begins to follow a turn until it has, and how long that is waited for, of running away; counts of the mouse in one turn at most; seconds between two tries
const DEG = 180 / Math.PI;

/** How far a picture slid to the right since another, in its pixels, and how sure that is (0..1). The bar below and what it holds in its hands are left out: they do not slide. */
export function slid(a, b, w, h) {
    const most = Math.floor(0.42 * w), rows = []; for (let y = Math.floor(0.15 * h); y < 0.62 * h; y += 3) rows.push(y); const cost = new Float32Array(2 * most + 1); let best = 0;
    // each row less its own brightness, so that a lamp or a cloud makes no difference
    const flat = (p) => rows.map((y) => { let s = 0; for (let x = 0; x < w; x++) s += p[y * w + x]; s /= w; return Float32Array.from({ length: w }, (_, x) => p[y * w + x] - s); }), A = flat(a), B = flat(b);
    for (let d = -most; d <= most; d++) { let s = 0, n = 0; for (let r = 0; r < rows.length; r++) for (let x = Math.max(0, d); x < w + Math.min(0, d); x++) { s += Math.abs(B[r][x] - A[r][x - d]); n++; } cost[d + most] = s / n; if (cost[d + most] < cost[best]) best = d + most; }
    const mid = Float32Array.from(cost).sort()[most]; return { by: best - most, sure: mid > 0.5 ? 1 - cost[best] / mid : 0 };
}
/** How much of it is another picture, 0..255 on average; the lower third, where hands swing, left out. */
export function changed(a, b, w, h) { let s = 0, n = 0; for (let i = 0; i < w * Math.floor(0.62 * h); i += 2) { s += Math.abs(a[i] - b[i]); n++; } return s / n; }

export function createWalker({ fov = 85, hops = true, random = Math.random } = {}) {
    let t = 0, state = "learn", until = 0.4, before = null, asked = 0, n = 60, right = 1, tries = 0, scale = 0, found = [], deaf = 0, quiet = 1, seen = null, seenAt = 0, stuck = 0, next = 0, run = false, hop = 0, gain = 1, began = 0, since = 0, last = null;
    const angle = (px, w) => Math.atan(px / (w / 2) * Math.tan(fov / 2 / DEG)) * DEG, side = () => (random() < 0.5 ? -1 : 1), to = (s, d) => { state = s; until = t + d; };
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
                const s = slid(before, grey, w, h), much = changed(before, grey, w, h), went = -Math.sign(asked) * s.by; tries++;   // it turns to the right and the picture slides to the left
                const more = (k) => { n = Math.max(6, Math.min(960, Math.round(n * k * (0.8 + 0.5 * random())))); };   // never the same steps over again: it went to and fro between two of them for ever
                if (much < Math.max(0.8, 1.5 * quiet)) { more(2); deaf++; } else if (s.sure > 0.35 && went >= 4) { found.push(angle(went, w) / Math.abs(asked)); deaf = 0; if (went < 0.12 * w) more(1.6); }
                else if (s.sure > 0.35 && Math.abs(s.by) < 4) more(2); else more(0.6);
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
