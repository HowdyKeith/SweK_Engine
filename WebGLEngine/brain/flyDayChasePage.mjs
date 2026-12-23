// WebGLEngine/brain/flyDayChasePage.mjs -- UNNUMBERED (the version is chosen at ship time). The page's half of A Day in the Life, stage 4a (brain/FLY_DAY_DEMO_WIP.md section 11): what fly-day.html's chase
// act runs and what tools/ship/flyDay.mjs --stage 4a runs, the same code. chaseActOnPage({ wiring, delay, lives, ... }) plays each life's chase (brain/flyDayChase.ChaseLife, one tick at a time, on the
// page's circuit reader flyDayChase.wiringOf) and draws it (brain/flyDayChaseShow.mjs) every `every` ticks. Nothing is rendered by the GPU: no row of this stage depends on the adapter. Without a pace it
// yields to the page every `every` ticks, so the pictures paint and Stop is heard. The clock (performance.now) covers each tick's advance only; it is reported, not a row. No node import.
// STAGE 12b (section 22): with a `song` (brain/flyDaySongShow.songOf), each life's ear hears every tick after its step (the model's 100 steps and the samples), draws its panel at the chase's drawing
// ticks, and times every tick whole (22.3's D3-SONG); the life's record gains lifSeed, song and the samples' sha256. The song writes nothing the chase reads. Without one, nothing here changes.
"use strict";
import * as C from "./flyDayChase.mjs";
import * as D from "./flyDayChaseShow.mjs";

const nearest = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))] : null; };

export async function chaseActOnPage({ wiring = C.DAY_CHASE.card.wiring, delay = C.DAY_CHASE.card.delay, lives = C.cardLives(), canvases = null, every = 10, pace = null, stop = null, onLife = null,
    now = () => performance.now(), yieldNow = () => new Promise((r) => setTimeout(r, 0)), lib: given = null, song = null } = {}) {
    // lib: stage 4b's day (section 12) hands its own read-out (brain/flyDayLesion.chaseLibOf, lesions included); absent, the wiring's
    const g = canvases ? { top: canvases.world.getContext("2d"), circuit: canvases.eye.getContext("2d"), trace: canvases.gf.getContext("2d") } : null, lib = given || C.wiringOf(wiring), out = [];
    for (const seed of lives) {
        const life = new C.ChaseLife({ delay }).reset(seed), ms = [], trace = [], trail = [[life.x, life.y]], ptrail = [[life.px, life.py]], es = [];
        let early = false;
        const ear = song ? song.life(seed) : null;   // stage 12b: this life's ear
        const draw = () => {
            const k = life.last, seen = k ? k.seen : null;
            D.drawChaseTop(g.top, { trail, ptrail, x: life.x, y: life.y, th: life.th, px: life.px, py: life.py, ph: life.ph, t: life.tick, k, inFront: life.inFront, scored: life.scored });
            D.drawCircuit(g.circuit, { h: seen !== null && lib.cells ? lib.cells(seen) : null, seen, c: k ? k.c : 0, wiring });
            D.drawBearing(g.trace, { es, t: life.tick });
        };
        while (!life.done) {
            if (stop && stop()) { early = true; break; }
            const t0 = now(), k = life.advance(lib.S); ms.push(now() - t0);
            if (ear) ear.hear(k);
            trace.push(k); es.push(k.e);
            if (life.tick % 2 === 0) { trail.push([life.x, life.y]); ptrail.push([life.px, life.py]); }
            if (g && (life.tick % every === 0 || life.done)) draw();
            if (ear) ear.drawn(!!g && (life.tick % every === 0 || life.done), t0);
            if (pace) await pace(life); else if (life.tick % every === 0) await yieldNow();
        }
        const rec = { seed, early, ticks: life.tick, scores: early ? null : C.scoresOf(life), trace: C.columnsOf(trace), msMedian: nearest(ms, 0.5), msP95: nearest(ms, 0.95) };
        if (ear) { const s = await ear.done(); Object.assign(rec, { lifSeed: s.lifSeed, song: s.song, samples: s.samples }); Object.defineProperty(rec, "audio", { value: s.audio, enumerable: false }); }
        out.push(rec);
        if (onLife) await onLife(rec);
    }
    return { wiring, delay, lives: out };
}
