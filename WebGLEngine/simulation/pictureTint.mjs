// WebGLEngine/simulation/pictureTint.mjs -- the color the whole picture is tinted: blue at night, warm at sunset, gray-blue in rain, blue-green under water.
//
// *** CSS HAS NO TINT, AND hue-rotate() IS NOT ONE. *** Night, rain, snow and being under water each asked a CSS filter for their blue with hue-rotate(180..215deg). That turns EVERY color by as much: fifty seconds after the
// engine started its evening rain came on and the grass went pink and the dirt purple, and they stayed wrong for more than half of every four-minute day (seen in the real page, 2026-12-24).
//
// A tint is [r, g, b, gray]: how much of the picture's red, green and blue is TAKEN AWAY, and how far its colors move toward gray, each 0 to 1. Taken away, not multiplied by, so that all zeros is "no tint": that is also what a
// shader reads from a uniform nobody has set. render/bloomPass.js applies it in the last draw of the frame, after the tone map, so it costs no pass of its own (a CSS filter on the canvas does), and screenshots have it too.
"use strict";

const T = (r, g, b, gray = 0) => Object.freeze([r, g, b, gray]);
export const NO_TINT = T(0, 0, 0);

/** The sun and the sky already dim the night (render/voxelrenderer.js) and color the sunset, so these only lean the picture. */
export const TINT = Object.freeze({
    night: T(0.40, 0.22, 0.00, 0.15), dawn: T(0.00, 0.05, 0.10), day: NO_TINT, dusk: T(0.00, 0.07, 0.15),
    rain: T(0.15, 0.09, 0.03, 0.18), mist: T(0.09, 0.06, 0.04, 0.20), snow: T(0.07, 0.03, 0.00, 0.20),
    underwater: T(0.55, 0.20, 0.05),
});

export const mixTint = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Several tints one after the other: what each one leaves is what the next one takes from. */
export const stackTints = (list) => list.reduce((sum, t) => sum.map((v, i) => 1 - (1 - v) * (1 - t[i])), [0, 0, 0, 0]);

/** The tint of an hour of the day, 0 to 24: sunrise is at 6 and sunset at 18, as on the sun's own clock. */
export function tintOfHour(hour) {
    const h = ((hour % 24) + 24) % 24, between = (a, b, from, to) => mixTint(TINT[a], TINT[b], (h - from) / (to - from));
    if (h < 5 || h >= 20) return [...TINT.night];
    if (h < 7) return between("night", "dawn", 5, 7);
    if (h < 10) return between("dawn", "day", 7, 10);
    if (h < 16) return [...NO_TINT];
    return h < 18 ? between("day", "dusk", 16, 18) : between("dusk", "night", 18, 20);
}

/** What the shader does to one color. COMPOSITE_FS has the same two steps, in GLSL. */
export function tintColor(rgb, tint) {
    const luma = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    return rgb.map((v, i) => (v + (luma - v) * tint[3]) * (1 - tint[i]));
}

const slots = new Map(); let now = NO_TINT;
/** Who tints the picture right now, each in a slot of its own. current() hands back the SAME array until something changes, so the frame loop can tell by looking whether it must draw again. */
export const PictureTint = {
    set(slot, tint) {
        const old = slots.get(slot); if (tint && tint.some((v) => v > 0)) { if (old && old.every((v, i) => v === tint[i])) return; slots.set(slot, Object.freeze([...tint])); } else if (!slots.delete(slot)) return;
        now = slots.size ? Object.freeze(stackTints([...slots.values()])) : NO_TINT;
    },
    get: (slot) => slots.get(slot) || null,
    list: () => Object.fromEntries(slots),
    current: () => now,
};
