// WebGLEngine/ui/gardenThunder.mjs -- UNNUMBERED (the version is chosen at ship time) -- THE THUNDER OF rain-garden.html, HEARD: world/thunder.mjs works it out, and this lets it sound when the garden's own clock has come to it.
// A slow machine's garden lives slower than you do, so its thunder begins later by your watch; how it sounds is always at its own pace. Nothing sounds before a button is pressed. Gate: tools/ship/thunder-selfcheck.mjs.
"use strict";
import { makeThunder } from "../world/thunder.mjs";

/** What the sound is multiplied by. The loudest of 150 strikes at 100 m came to 0.26, half of them to under 0.12; a kilometre off half stay under 0.05, and are as much quieter here as they are. */
export const LOUD = 3.8;
export function createThunder({ Ctx = globalThis.AudioContext, loud = LOUD } = {}) {
    let ac = null, out = null, on = true, due = [];
    return {
        /** Lightning has struck, by the press of a button (a browser lets a page sound only after one). flash, segs: stormLight's; ear: where it is heard, cm. Returns when that will be, by the garden's clock, or null. */
        struck(flash, segs, ear) {
            if (!on || !Ctx) return null; if (!ac) { ac = new Ctx(); out = ac.createGain(); out.connect(ac.destination); } if (ac.state === "suspended") ac.resume();
            const T = makeThunder(flash, ear, { segs }), b = ac.createBuffer(1, T.samples.length, T.rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.max(-1, Math.min(1, loud * T.samples[i]));
            const at = flash.strokes[0].t + T.after; due.push({ at, b }); return at;
        },
        /** The garden's clock stands at t (s): what is due by then begins. Returns how many still are to come. */
        tick(t) { for (const { b } of due.filter((x) => x.at <= t)) { const s = ac.createBufferSource(); s.buffer = b; s.connect(out); s.start(); } due = due.filter((x) => x.at > t); return due.length; },
        /** The switch. Off: what sounds is silent at once, and what was still to come does not. */
        set(want) { on = want; if (!want) due = []; if (out) out.gain.value = want ? 1 : 0; },
        /** The garden stands still, or goes on. */
        hold(still) { if (ac) { if (still) ac.suspend(); else ac.resume(); } },
    };
}
