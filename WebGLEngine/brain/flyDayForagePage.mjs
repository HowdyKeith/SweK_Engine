// WebGLEngine/brain/flyDayForagePage.mjs -- UNNUMBERED (the version is chosen at ship time). The page's half of A Day in the Life, stage 3 (brain/FLY_DAY_DEMO_WIP.md section 10): what fly-day.html's forage
// act runs and what tools/ship/flyDay.mjs --stage 3 runs, the same code.
// loadKit() fetches the three committed files from the engine's origin, checks their sha256s (crypto.subtle) and builds the flies' kit (brain/flyDayForage.kitOf). forageActOnPage({ kit, fly, lives, ... })
// plays each life's day in the world (the alternating order, brain/flyDayForage.ForageLife, one tick at a time) and draws it (brain/flyDayForageShow.mjs) on every event and every `every` ticks. Nothing is
// rendered by the GPU: no row of this stage depends on the adapter. Without a pace it yields to the page every `every` ticks, so the pictures paint and Stop is heard. The clock (performance.now) covers each
// tick's advance only; it is reported, not a row. No node import.
// STAGE 15b (section 28) added one field to what forageActOnPage returns: `ends`, each life's { fly, odors, bad } as the act leaves them, for the follow act, which is handed the fly this act taught. Nothing
// (STAGE 19d, section 43: with the sugar circuit at kit.meal the fly also tastes and eats on the good flower, brain/flyMeal.mjs. It watches the act; `meals` is what it ate, a life each; without the circuit, none.)
// of it reaches the life's record, nothing else about the act is changed, and an act with no one to hand it to simply builds the array and drops it.
"use strict";
import * as S from "./flyDayForage.mjs";
import * as D from "./flyDayForageShow.mjs";
import * as Meal from "./flyMeal.mjs";

/** The registered card lives (10.2): lives k 0 and 1. */
export const registeredCardLives = () => S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k]);
/** The hex sha256 of bytes through crypto.subtle. */
export async function sha256Hex(bytes, subtle = globalThis.crypto && globalThis.crypto.subtle) {
    const h = new Uint8Array(await subtle.digest("SHA-256", bytes)); return Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("");
}
/** The kit from the three committed files, checked. fetchBytes(url) -> ArrayBuffer and digest(bytes) -> hex may be scripted. */
export async function loadKit({ fetchBytes = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} answered ${r.status}`); return r.arrayBuffer(); }, digest = sha256Hex } = {}) {
    const F = S.DAY_FORAGE.files, raw = {}, sha = {}, text = (b) => new TextDecoder().decode(b);
    for (const k of Object.keys(F)) { raw[k] = await fetchBytes("/" + F[k]); sha[k] = await digest(raw[k]); }
    return S.kitOf({ circuitJson: JSON.parse(text(raw.circuit)), recoverText: text(raw.recover), mushroomText: text(raw.mushroom), sha });
}
const nearest = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))] : null; };

export async function forageActOnPage({ kit, fly = S.DAY_FORAGE.card.fly, lives = registeredCardLives(), canvases = null, every = 10, pace = null, stop = null, onLife = null, now = () => performance.now(),
    yieldNow = () => new Promise((r) => setTimeout(r, 0)), onEvent = null }) {
    const g = canvases ? { top: canvases.world.getContext("2d"), mb: canvases.eye.getContext("2d"), trace: canvases.gf.getContext("2d") } : null, fam = S.familiesOf(kit.teach), out = [], ends = [], meals = [];
    for (const seed of lives) {
        const f = S.flyOf(fly, kit), life = new S.ForageLife({ order: "alt", nk: kit.circuit.nk }).reset(seed), ms = [], trail = [[0, 0]], meal = kit.meal ? Meal.createMeal(kit.meal, { seed: Meal.seedOf(S.DAY_FORAGE.lives.indexOf(seed)) }) : null;
        let early = false, ev = null, resp = null, drive = NaN, go = false;
        const draw = () => {
            D.drawForageTop(g.top, { trail, x: life.x, y: life.y, hx: life.hx, hy: life.hy, bad: life.bad, t: life.t, flower: life.flower, phase: life.phase, ev, meal });
            D.drawMushroom(g.mb, { resp, fam, drive, go, ev }); D.drawVisits(g.trace, { visits: life.visits, t: life.t });
        };
        while (!life.done) {
            if (stop && stop()) { early = true; break; }
            const t0 = now(), v = life.advance(f); ms.push(now() - t0);
            if (meal) meal.step(life.phase === S.PHASE.FEED);
            if (v) { ev = { kind: v.landTick === life.tick ? "land" : "smell", go: v.go, us: v.us }; if (ev.kind === "smell") { resp = S.responsesOf(f, life.lastX); drive = v.drive; go = v.go; } }
            if (v && onEvent) await onEvent(life, v, ev, resp);   // stage 4b's day (section 12): each smell and landing, with the responses drawn; absent, nothing changes
            if (life.tick % 5 === 0) trail.push([life.x, life.y]);
            if (g && (v || life.tick % every === 0 || life.done)) draw();
            if (pace) await pace(life); else if (life.tick % every === 0) await yieldNow();
        }
        const day = S.dayOf(life), rec = { seed, early, bad: day.bad, visits: day.visits, ret: early ? null : day.ret, ticks: day.ticks, msMedian: nearest(ms, 0.5), msP95: nearest(ms, 0.95) };
        out.push(rec);
        if (meal) meals.push({ seed, ate: meal.ate, full: meal.full, meals: meal.meals });
        ends.push({ fly: f, odors: life.odors, bad: life.bad });   // stage 15b (section 28): what the act leaves, for an act that is handed it. Nothing of it is in the life's record
        if (onLife) await onLife(rec);
    }
    return { fly, lives: out, ends, meals };
}
