// WebGLEngine/brain/flyDayOrientPage.mjs -- UNNUMBERED (the version is chosen at ship time). The page's half of A Day in the Life, stage 2 (brain/FLY_DAY_DEMO_WIP.md section 9): what fly-day.html's orient act
// runs and what tools/ship/flyDay.mjs --stage 2 runs, the same code.
// orientActOnCard({ device, weights, fly, lives, arm, size, canvases, ... }) plays each life through brain/flyDayCompass.runLifeAsync. Every tick the card captures a cube at the fly's eye through the engine's own
// capture (render/liveCubeCapture.mjs, the field and the two markers built once a life) and reads the ring view from it (flyDayCompass.cardRing). Outside the clock, it also computes the answer key's ring view at
// the same pose (C1's difference, every tick) and, every 100th tick, the card's whole band against its skipping band. T's clock (performance.now) covers the capture, the read, the band, the ring and the fly's
// step, not the key path and not the drawing. No node import.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as W from "./flyDayCompass.mjs";
import * as S from "./flyDayOrientShow.mjs";
import { captureLiveCubemap } from "../render/liveCubeCapture.mjs";

/** The registered card lives (9.2): PLASTIC draw 1, FAR, lives k 0 and 1. */
export const registeredCardLives = () => W.DAY_ORIENT.card.lives.map((k) => W.DAY_ORIENT.lives[k]);
/** A committed compass record's weights from the text of brain/flyCompassRound.jsonl (a page fetches it). */
export function weightsFromJsonl(text, s) {
    const r = text.split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((x) => x.kind === "draw" && x.arm === "PLASTIC" && x.s === s);
    if (!r) throw new Error(`flyDayOrientPage.weightsFromJsonl: no PLASTIC draw ${s}`);
    return Array.from(W.decodeWeights(r.weights));
}

export async function orientActOnCard({ device, weights = null, fly = "PLASTIC-1", lives = registeredCardLives(), arm = W.DAY_ORIENT.card.arm, size = W.DAY_ORIENT.card.size, canvases = null, every = W.DAY_ORIENT.bounds.every,
    now = () => performance.now(), pace = null, ticks = null, stop = null, onLife = null, check = true, kit = {}, onStep = null }) {
    const K = { buildField: V.buildField, capture: captureLiveCubemap, keyView: W.keyView, ...kit };   // kit: the pure gate's stand-ins (no device)
    const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1], out = [];
    const g = canvases ? { top: canvases.world.getContext("2d"), ring: canvases.eye.getContext("2d"), trace: canvases.gf.getContext("2d") } : null;
    for (const seed of lives) {
        const marks = new W.OrientLife().reset(seed).marks, lands = W.landmarksOf(marks, arm), key = check ? K.keyView(lands) : null, sc = K.buildField(device, W.orientScene(lands));
        const err = [], full = [], ms = [], trail = [], live = { err: [], dist: [] };
        let lastRing = null, tick = 0;
        try {
            const view = async (P, life) => {
                const t0 = now(), cube = await K.capture(device, sc, P.eye, { size, near: V.FIELD.near, far: V.FIELD.far, background: bg }), ring = W.cardRing(cube, P, lands), viewMs = now() - t0;
                if (check) {
                    err.push(W.maxAbsDiff(ring, key(P)));
                    if (life.t % every === 0) full.push({ t: life.t, diff: W.maxAbsDiff(W.cardRing(cube, P, lands, { full: true }), ring) });
                }
                lastRing = ring;
                return { ring, ms: viewMs };
            };
            const res = await W.runLifeAsync({
                seed, fly: W.flyOf(fly, weights), told: W.toldOf(fly), view, now, stop: () => (ticks !== null && tick >= ticks) || !!(stop && stop()),
                onTick: async (life, h, t) => {
                    tick++; ms.push(t.viewMs + t.stepMs); trail.push([life.x, life.y]);
                    live.err.push(Math.atan2(Math.sin(h.phi - life.th), Math.cos(h.phi - life.th))); live.dist.push(Math.hypot(life.x, life.y));
                    if (g) {
                        S.drawTop(g.top, { lands, trail, x: life.x, y: life.y, th: life.th, phi: h.phi, hx: h.hx, hy: h.hy, arm });
                        S.drawRing(g.ring, { ring: lastRing, th: life.th, phi: h.phi, t: life.t }); S.drawTrace(g.trace, live);
                    }
                    if (pace) await pace(life);   // a page's slow motion, after the clock is read
                    if (onStep) await onStep(life, h);   // stage 4b's day (section 12): after each tick, the fly as it now stands; absent, nothing changes
                },
            });
            const rec = { seed, arm, fly, ...res, err, full, ms };
            out.push(rec);
            if (onLife) await onLife(rec);
        } finally { try { sc.destroy(); } catch (e) { /* the device is going away */ } }
    }
    return { size, arm, fly, lives: out };
}
