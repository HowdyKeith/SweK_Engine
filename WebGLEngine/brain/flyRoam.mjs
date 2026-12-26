// WebGLEngine/brain/flyRoam.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRoam-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md sections 17 and 18.
//
// A TRAINED FLY THAT ROAMS THE RAIN GARDEN. Two circuits that this repo trained on the male fly's own wiring do what they were trained for, their files not edited: the compass (brain/rl/compassFly.mjs, brain/FLY_COMPASS_LEARNS_WIP.md) reads the garden's sky
// through the fly's own lenses, keeps a heading and steers; the mushroom body (brain/rl/mushroomRecoverFly.mjs, brain/FLY_MUSHROOM_RECOVER_WIP.md) decides at each flower whether to go in, and learns from what it gets. Everything else is plain rules, a stand-in and
// no fly circuit: where to go next, the home vector's use, the search when it arrives and smells nothing, the leap when it is startled, and that the sky does not move its compass while it looks round (`steady`, section 18; the page's fly). Real flight is not here.
// Units: cm, ticks of 10 ms, radians counterclockwise from above; x ahead of the fly as it first stands, y to its left. Pure: no node import, no DOM, no Math.random.
"use strict";
import { NR, GOAL, CLOCK, PREF, KR, wrap, stream as pushes } from "./rl/compassEnv.mjs";
import { CompassFly } from "./rl/compassFly.mjs";
import { MushroomRecoverFly } from "./rl/mushroomRecoverFly.mjs";
import { stream, TRIALS, SWAP_AT, P_ODOR, P_ON, P_BG } from "./rl/odorEnv.mjs";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";

const DEG = Math.PI / 180, TAU = 2 * Math.PI;
/** Section 17.1's fixed choices. */
export const ROAM = Object.freeze({
    draw: 7,                                                                 // the trained flies: of each round's twelve, the one with the best score on the round's own audit
    step: 0.02, look: 500, lookEvery: 50, lookTurn: 108 * DEG,               // cm a tick (2 cm/s, the walk of section 1); the look-round's ticks, how long it faces one way, and how far on the next one is
    flowers: Object.freeze([Object.freeze([4.5, 4.5]), Object.freeze([-4.5, 4.5])]), scent: 1.5, near: 0.1, there: 0.3,   // cm: the flowers; from how far one smells; when it stands on one; when it thinks it has arrived
    feed: 50, rest: 100, trip: 4,                                            // ticks at a good flower, at home; flowers before it goes home
    gap: 2.4, lead: 0.6, giveUp: 1500, lostAfter: 2,                         // the search: cm between the turns of its spiral, how far ahead on it the fly aims, ticks before it gives up; after so many in a row it is lost
    push: 0.4 / 15, pushEvery: 40, pushFor: 10,                              // what turns it without its knowing, rad a m/s of wind (at 15 m/s as in the life the compass was trained in), every 40 to 79 ticks, over 10
    dry: 1, back: 60,                                                        // cm it keeps from the pond; ticks it walks away from it
    leap: 30, far: 5, high: 2, still: 50,                                    // ticks, cm and cm of the leap; ticks it then stands
    from: 5, to: 80, row: 10, darkWins: 16, around: 10, detailWins: 8, strength: 4,                         // the sky the compass reads: degrees up, the rows it is compared in, how strongly what stands out most wins, and how strong that is in all
    turn: 3 * DEG,                                                           // the looming cells start afresh in a tick in which the fly turns itself by more than this: a quick turn, not a curve
});

/** A trained fly's weights as the rounds keep them: base64 of float32s. */
export function weightsOf(b64) { const s = atob(b64), u = new Uint8Array(s.length); if (s.length % 4) throw new Error("weightsOf: not a whole number of float32s"); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Float32Array(u.buffer); }
const drawOf = (text, want) => { const r = text.trim().split("\n").map((l) => JSON.parse(l)).find((x) => x.kind === "draw" && Object.entries(want).every(([k, v]) => x[k] === v)); if (!r) throw new Error(`flyRoam: no trained fly ${JSON.stringify(want)} in the record`); return weightsOf(r.weights); };
/** The trained compass from brain/flyCompassRound.jsonl's text. */
export const compassOf = (text, s = ROAM.draw) => new CompassFly({ plastic: true }).setParams(drawOf(text, { arm: "PLASTIC", s }));
/** The mushroom body's wiring from vendor/male-cns/mushroom-body-circuit.json, as tools/ship/flyMushroom.mjs reads it: { nk, nm, edges, teach }. */
export function wiringOf(d) {
    const C = d.cells, of = (g) => C.map((c, i) => i).filter((i) => C[i].group === g), kc = new Map(of("KC").map((i, p) => [i, p])), dan = new Set(of("DAN")), fed = new Set(d.edges.filter(([i, j]) => kc.has(i) && C[j].group === "MBON").map((e) => e[1])), mb = new Map(of("MBON").filter((j) => fed.has(j)).map((i, p) => [i, p]));
    const nm = mb.size, sum = new Map(), T = Array.from({ length: nm }, () => [0, 0, 0]);
    for (const [i, j, n] of d.edges) { if (!mb.has(j)) continue; const m = mb.get(j); if (kc.has(i)) { const k = kc.get(i) * 1000 + m; sum.set(k, (sum.get(k) || 0) + n); } else if (dan.has(i)) T[m][C[i].type.startsWith("PPL1") ? 1 : C[i].type.startsWith("PAM") ? 2 : 0] += n; }
    return { nk: kc.size, nm, edges: [...sum].sort((a, b) => a[0] - b[0]).map(([k, n]) => [Math.floor(k / 1000), k % 1000, n]), teach: T.map((t) => { const s = t[0] + t[1] + t[2]; return s ? [t[1] / s, t[2] / s] : [0, 0]; }) };
}
/** The trained mushroom body from its wiring (wiringOf) and brain/flyMushroomRecoverRound.jsonl's text: the fly that was taught two odours whose meanings swap halfway. */
export const noseOf = (wiring, text, s = ROAM.draw) => new MushroomRecoverFly(wiring).setParams(drawOf(text, { task: "REV", arm: "RECOV", s }));

/**
 * What the compass's ring neurons get from the eye: read(values, { left }) -> the activity of each of the NR ring neurons (REUSED). Only lenses that look between ROAM.from and ROAM.to degrees up count. Every other ring neuron answers to DARK things (a lens darker than
 * the mean of its own 10-degree row, all round), the rest to DETAIL (a lens unlike what lies around it, a field ROAM.around degrees wide). In each kind the strongest lens wins by far (powers ROAM.darkWins and ROAM.detailWins), and what wins lies in the ring as a landmark of
 * brain/rl/compassEnv.mjs does, ROAM.strength strong in all. `left` false: the left eye is shut, and its lenses are not read. eye: both eyes' lenses as one (brain/flyBothEyes.mjs's bothEyes).
 */
export function createSkyRing(eye, q = ROAM) {
    const cols = 180, at = [], el = [], col = [], rows = new Map(); for (let c = 0; c < eye.n; c++) { const a = F.azelOf(eye.dirs.subarray(3 * c, 3 * c + 3)); if (a.el > q.from && a.el < q.to) { const r = Math.floor(a.el / q.row); if (!rows.has(r)) rows.set(r, []); rows.get(r).push(at.length); at.push(c); el.push(Math.cos(a.el * DEG)); col.push(Math.floor((a.az + 180) / 2) % cols); } }
    const n = at.length, D = at.map((c) => eye.dirs.subarray(3 * c, 3 * c + 3)), k4 = (4 * Math.LN2) / (q.around * DEG) ** 2, field = D.map((a) => { const js = [], ws = []; D.forEach((b, j) => { const th = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])); if (th < q.around * DEG) { js.push(j); ws.push(Math.exp(-k4 * th * th)); } }); return { js: Int32Array.from(js), ws: Float64Array.from(ws) }; });
    const tuned = new Float64Array(cols * NR), out = new Float64Array(NR), x = new Float64Array(n), sum = new Float64Array(cols); for (let c = 0; c < cols; c++) for (let j = 0; j < NR; j++) tuned[c * NR + j] = Math.exp(KR * (Math.cos((179 - 2 * c) * DEG - PREF[j]) - 1));
    const lay = (wins, kind) => { let most = 0, all = 0; for (let i = 0; i < n; i++) if (x[i] > most) most = x[i]; if (!(most > 1e-9)) return; sum.fill(0); for (let i = 0; i < n; i++) if (x[i] > 0) { const y = (x[i] / most) ** wins * el[i]; sum[col[i]] += y; all += y; } for (let c = 0; c < cols; c++) { const y = (sum[c] * q.strength) / all; if (y < 1e-6) continue; const o = c * NR; for (let j = kind; j < NR; j += 2) out[j] += y * tuned[o + j]; } };
    return Object.assign((values, { left = true } = {}) => {
        const own = (i) => left || at[i] < eye.n / 2; out.fill(0);
        x.fill(0); for (const cs of rows.values()) { let m = 0, k = 0; for (const i of cs) if (own(i)) { m += values[at[i]]; k++; } if (k) for (const i of cs) if (own(i)) x[i] = Math.max(0, m / k - values[at[i]]); } lay(q.darkWins, 0);
        x.fill(0); for (let i = 0; i < n; i++) { if (!own(i)) continue; const { js, ws } = field[i]; let s = 0, w = 0; for (let k = 0; k < js.length; k++) if (own(js[k])) { s += ws[k] * values[at[js[k]]]; w += ws[k]; } x[i] = Math.abs(values[at[i]] - s / w); } lay(q.detailWins, 1); return out;
    }, { lenses: Int32Array.from(at) });
}

/** A day's two odours, drawn as brain/rl/odorEnv.mjs draws a life's (task REV): smell(flower) -> the firing Kenyon cells; bad(flower) at the visit now; next(). The world says which flower it is, so the coin that would have is drawn and not used. */
export function createOdours(seed, nk) {
    const r = stream(seed), odours = [0, 1].map(() => { const s = new Uint8Array(nk); for (let k = 0; k < nk; k++) if (r() < P_ODOR) s[k] = 1; return s; }), bad = r() < 0.5 ? 0 : 1; let t = 0;
    return { get t() { return t; }, bad: (i) => (t >= SWAP_AT ? i !== bad : i === bad), smell(i) { r(); const o = odours[i], x = []; for (let k = 0; k < nk; k++) if (o[k] ? r() < P_ON : r() < P_BG) x.push(k); return x; }, next() { return ++t < TRIALS; } };
}

/** Where the fly has its eye and how it is turned, from its first pose `home` and the roamer's state. */
export const roamPose = (home, S) => V.makePose({ eye: [home.eye[0] + S.x, home.eye[1] + S.up, home.eye[2] - S.y], forward: [Math.cos(S.th), 0, -Math.sin(S.th)] });

/**
 * The roaming fly: createRoamer({ compass, nose, nk, seed, water, told, learns, q }) -> { S, step(ring, wind), startle(side) }. compass: compassOf's; nose: noseOf's, or null (then it goes in at every flower and each is good); nk: how many Kenyon cells the wiring has.
 * step: one tick, from what its ring neurons get now. S: x, y, th (where it is and how it is turned, truly), up (cm, in a leap), h (where it thinks it is), phi (its heading as it believes it), mode (look, go, seek, land, feed, rest, leap, still), target (a flower's number, or -1
 * for home), turned (the turn it just made itself), places (where it thinks the flowers and, last, home are), visits [{ k, flower, bad, go, us, off (how far out its reckoning was, cm), sought (it had to search), drive }], homes (how far from home it was each time it thought it was there),
 * given (searches given up), put (times it was put back at home), day.
 * water(x, y): how far inside the pond a place is, cm, below 0 on land; null for no pond. told: it knows its true heading (a yardstick). learns: its compass goes on learning after the look-round, as it was trained to; else it keeps what it learned then.
 * looks: how often it looks round before it sets off; each look-round wipes what the one before taught, and keeps the heading. steady: while it looks round it learns the sky, but the sky does not move its compass, only its own turns do (section 18).
 */
export function createRoamer({ compass, nose = null, nk = 0, seed = 1, water = null, told = false, learns = false, looks = 1, steady = false, q = ROAM }) {
    if (!compass || typeof compass.act !== "function") throw new Error("createRoamer: compass -- a trained compass (compassOf)"); if (nose && !(nk > 0)) throw new Error("createRoamer: nk -- how many Kenyon cells the nose has"); if (!Number.isInteger(seed)) throw new Error(`createRoamer: seed ${seed} -- a whole number`); if (!(Number.isInteger(looks) && looks > 0)) throw new Error(`createRoamer: looks ${looks} -- how often it looks round, once or more`);
    const r = pushes(7919 * seed + 13), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r()), taught = compass.getParams(), kept = Float32Array.from(taught, (x, i) => (i === 0 ? 0 : x)), held = Float32Array.from(taught, (x, i) => (i === 2 ? 0 : x)), o = new Float64Array(NR + 2);   // its three trained rates: how fast it learns, how fast it forgets, how hard what it sees pulls
    const S = { k: 0, x: 0, y: 0, up: 0, th: 0, h: [0, 0], phi: 0, mode: "look", target: null, turned: 0, places: null, visits: [], homes: [], given: 0, put: 0, day: 0 };
    let clock = 0, left = 0, since = 0, run = 0, wet = -Infinity, us = 0, missed = 0, last = null, leap = null, onWay = false, push = 0, pushed = 0, pushAt = q.pushEvery + Math.floor(r() * 40), odours = nose ? createOdours(seed, nk) : null; const armed = q.flowers.map(() => true);
    const spot = (i) => (i < 0 ? [0, 0] : q.flowers[i]), dist = (i) => Math.hypot(spot(i)[0] - S.x, spot(i)[1] - S.y), aim = (i) => wrap(Math.atan2(spot(i)[1] - S.y, spot(i)[0] - S.x) - S.th), near = (x, y) => (water ? water(x, y) > -q.dry : false), ashore = () => Math.atan2(water(S.x, S.y - 0.1) - water(S.x, S.y + 0.1), water(S.x - 0.1, S.y) - water(S.x + 0.1, S.y));
    const go = (i) => { S.mode = "go"; S.target = i; }, wait = (mode, ticks) => { S.mode = mode; left = ticks; }, look = () => { S.mode = "look"; S.target = null; S.places = null; S.h = [0, 0]; clock = 0; compass.setParams(steady ? held : taught); };
    // the other flower next, or home after every few
    const next = () => { if (last === null) go(r() < 0.5 ? 0 : 1); else go(S.target !== -1 && S.visits.length && S.visits.length % q.trip === 0 ? -1 : 1 - last); };
    // the day's trials are over: two new odours
    const tried = () => { if (odours && !odours.next()) { S.day++; odours = createOdours(seed + 100003 * S.day, nk); us = 0; } };
    // it has looked round: where the flowers and home are, by its own compass, and (unless `learns`) no more learning
    const settled = () => { const a = wrap(S.phi - S.th), c = Math.cos(a), s = Math.sin(a); S.places = [...q.flowers, [0, 0]].map(([x, y]) => [S.h[0] + (x - S.x) * c - (y - S.y) * s, S.h[1] + (x - S.x) * s + (y - S.y) * c]); compass.setParams(learns ? taught : kept); next(); };
    // it smells a flower: from here on it knows by it where it is, and the mushroom body says whether to go in
    const smell = (i) => {
        const d = dist(i), b = S.phi + aim(i), at = [S.places[i][0] - d * Math.cos(b), S.places[i][1] - d * Math.sin(b)], v = { k: S.k, flower: i, bad: false, go: true, us: 0, off: Math.hypot(at[0] - S.h[0], at[1] - S.h[1]), sought: S.mode === "seek", drive: null }; S.h = at; armed[i] = false; missed = 0; last = i; S.visits.push(v); S.target = i;
        if (nose) { v.bad = odours.bad(i); v.drive = nose.act({ t: odours.t, x: odours.smell(i), us })[0]; v.go = v.drive > 0; us = 0; } if (v.go) S.mode = "land"; else { tried(); next(); }
    };
    look();
    return {
        S,
        /** The looming cells of that side ("right", "left" or "both") made it jump: to the other side, else back, else wherever it stays dry. A fly on its way goes on to where it was going; one at a flower or at home goes on to the next, and loses the flower it was going in at. False when it is still in, or just out of, the last leap. */
        startle(side) {
            if (S.mode === "leap" || S.mode === "still") return false; if (S.mode === "land") { us = 0; tried(); } onWay = S.mode === "go" || S.mode === "seek"; const ways = (side === "right" ? [90, 180, 0, -90] : side === "left" ? [-90, 180, 0, 90] : [180, 90, -90, 0]).map((a) => a * DEG);
            leap = { way: ways.find((a) => !near(S.x + q.far * Math.cos(S.th + a), S.y + q.far * Math.sin(S.th + a))) ?? ways[0], i: 0 }; S.mode = "leap"; return true;
        },
        step(ring, wind = 0) {
            let goal = S.phi, walks = false; if (S.mode === "look") { if (clock === looks * q.look) settled(); else { if (clock && clock % q.look === 0) compass.w.set(compass.w0); goal = wrap(Math.floor(clock / q.lookEvery) * q.lookTurn); } }
            if (S.mode === "go") { const p = S.places[S.target < 0 ? S.places.length - 1 : S.target], x = p[0] - S.h[0], y = p[1] - S.h[1]; if (Math.hypot(x, y) >= q.there) { goal = Math.atan2(y, x); walks = true; } else if (S.target < 0) { S.homes.push(Math.hypot(S.x, S.y)); wait("rest", q.rest); } else { S.mode = "seek"; run = 0; since = S.k; } }
            if (S.mode === "seek") {
                run += q.step; const a = Math.sqrt((2 * TAU * (run + q.lead)) / q.gap), R = (q.gap * a) / TAU, p = S.places[S.target]; goal = Math.atan2(p[1] + R * Math.sin(a) - S.h[1], p[0] + R * Math.cos(a) - S.h[0]); walks = true;
                if (S.k - since > q.giveUp) { S.given++; last = S.target; if (++missed < q.lostAfter) next(); else { missed = 0; S.put++; S.x = S.y = 0; look(); goal = 0; walks = false; } }
            } else if (S.mode === "land") {
                if (dist(S.target) >= q.near) { goal = wrap(S.phi + aim(S.target)); walks = true; } else { const v = S.visits[S.visits.length - 1]; v.us = us = v.bad ? -1 : 1; tried(); if (v.bad) next(); else wait("feed", q.feed); }
            } else if (S.mode === "feed" || S.mode === "rest") { if (--left <= 0) next(); } else if (S.mode === "still") { if (--left <= 0) { if (!S.places) look(); else if (onWay) go(S.target); else next(); } }
            if (walks && S.k - wet < q.back) goal = wrap(S.phi + wrap(ashore() - S.th));
            if (told) compass.phi = S.th; o.set(ring); o[GOAL] = goal; o[CLOCK] = clock++; S.turned = compass.act(o)[0]; S.th = wrap(S.th + S.turned); if (told) compass.phi = S.th; S.phi = compass.phi;
            const move = (d, way) => { S.x += d * Math.cos(S.th + way); S.y += d * Math.sin(S.th + way); S.h = [S.h[0] + d * Math.cos(S.phi + way), S.h[1] + d * Math.sin(S.phi + way)]; };
            if (S.mode === "leap") { move(q.far / q.leap, leap.way); S.up = q.high * Math.sin((Math.PI * ++leap.i) / q.leap); if (leap.i >= q.leap) { S.up = 0; wait("still", q.still); } }
            else if (walks) {
                if (--pushAt <= 0) { push = (gauss() * q.push * wind) / q.pushFor; pushed = q.pushFor; pushAt = q.pushEvery + Math.floor(r() * 40); } if (pushed > 0) { pushed--; S.th = wrap(S.th + push); }
                const x = S.x + q.step * Math.cos(S.th), y = S.y + q.step * Math.sin(S.th); if (near(x, y) && water(x, y) > water(S.x, S.y)) wet = S.k; else move(q.step, 0);
            }
            for (let i = 0; i < armed.length; i++) if (dist(i) > 1.5 * q.scent) armed[i] = true; if (S.mode === "go" || S.mode === "seek") { const i = armed.findIndex((a, i) => a && dist(i) < q.scent); if (i >= 0) smell(i); }
            S.k++; return S;
        },
    };
}

/**
 * The roaming fly as a guest of the rain garden (brain/flyRainLife.mjs's setGuest): createGuest({ roamer, ring, home }) -> { S, step }. Every 10 ms the garden calls step({ values, alarm, wind }) with what the eyes last saw (null while there is nothing it can read), which side's Giant Fiber
 * fired on it ("right", "left", "both" or null) and the wind, m/s; it answers { P, turned }: the pose of its eye now (brain/flyEngineView.mjs's makePose) and the turn it has just made itself, radians. Any other fly model can be a guest the same way.
 */
export function createGuest({ roamer, ring, home }) { const none = new Float64Array(NR); return { S: roamer.S, step({ values = null, alarm = null, wind = 0 }) { if (alarm) roamer.startle(alarm); roamer.step(values ? ring(values) : none, wind); return { P: roamPose(home, roamer.S), turned: roamer.S.turned }; } }; }

/** Where it thinks it is, in the garden's own terms: { x, y, th }, or null while it has not yet looked round. (Its own reckoning has its own north: what its compass read when it had looked round.) */
export function beliefOf(S, q = ROAM) {
    if (!S.places) return null; const [a, b] = S.places, [p, r] = q.flowers, home = S.places[S.places.length - 1], turn = wrap(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(r[1] - p[1], r[0] - p[0])), c = Math.cos(turn), s = Math.sin(turn), x = S.h[0] - home[0], y = S.h[1] - home[1];
    return { x: x * c + y * s, y: y * c - x * s, th: wrap(S.phi - turn) };
}
/** The flowers' names, in ROAM.flowers' order: world/gardenFlowers.mjs's colours in turn. */
export const NAMES = Object.freeze(["cream", "violet"]);
/** What it is doing, in plain words. */
export function doing(S) {
    const to = S.target === null ? "" : S.target < 0 ? "home" : `the ${NAMES[S.target]} flower`; return { look: "looking round to learn the sky", go: `on its way ${S.target < 0 ? to : "to " + to}`, seek: `searching: ${to} should be here`, land: `going in at ${to}`, feed: `feeding at ${to}`, rest: "resting at home", leap: "leaping away", still: "standing still after its fright" }[S.mode];
}
/** What it has done so far, in plain words. */
export function tally(S) {
    const v = S.visits, n = (f) => v.filter(f).length, good = n((x) => x.go && !x.bad && x.us), bad = n((x) => x.go && x.bad && x.us), left = n((x) => !x.go && x.bad), lost = n((x) => !x.go && !x.bad);
    return `${v.length ? `${v.length} ${v.length === 1 ? "flower" : "flowers"} found: fed at ${good} good, went in at ${bad} bad, passed by ${left} bad${lost ? ` and ${lost} good` : ""}.` : "No flower found yet."}${S.given ? ` ${S.given} not found.` : ""}${S.put ? ` Lost and put back at home ${S.put === 1 ? "once" : S.put + " times"}.` : ""}`;
}
