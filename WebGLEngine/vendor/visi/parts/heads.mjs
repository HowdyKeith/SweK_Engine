// vendor/visi -- joshkim456/visi src/core/parts/heads.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
// The heads. A head is data: 512 half-widths from chin to crown, its half
// height, its depth, the point it turns about, and its eyes. No React, no DOM.

/** How many half-widths describe a head or a body. */
export const SAMPLES = 512;

/** A head's eyes. They belong to the head and are designed with it. */

/**
 * A head drawn as a stretched circle. `mid` is the height of the widest point,
 * -1 chin to 1 crown. `low` and `high` set the curve below and above it: 2 is
 * round, more is squarer, nearer 1 is pointed.
 */

function widthsFor(shape       )           {
  const out           = [];
  for (let i = 0; i < SAMPLES; i++) {
    const y = -1 + (2 * i) / (SAMPLES - 1);
    const below = y < shape.mid;
    const u = Math.min(1, below ? (shape.mid - y) / (shape.mid + 1) : (y - shape.mid) / (1 - shape.mid));
    const n = below ? shape.low : shape.high;
    out.push(shape.wide * Math.pow(Math.max(0, 1 - Math.pow(u, n)), 1 / n));
  }
  return out;
}

/** How much squarer the jaw's curve is at its fullest. */
const FULL_JAW = 1.1;

function head(spec      )       {
  return {
    name: spec.name,
    half: spec.half,
    widths: widthsFor(spec),
    full: widthsFor({ ...spec, low: spec.low + FULL_JAW }),
    wide: spec.wide,
    depth: spec.depth,
    drift: 0,
    pivot: spec.pivot * spec.half,
    eyes: {
      x: spec.eyes.fx * spec.wide,
      y: spec.eyes.fy * spec.half,
      halfWide: spec.eyes.w / 2,
      halfTall: spec.eyes.h / 2,
      tilt: spec.eyes.tilt,
      pill: spec.eyes.pill,
      swing: spec.eyes.swing,
    },
  };
}

// The eye sets. `w` and `h` are the whole eye's width and height.
const TALL_PILLS = { fy: 0.05, w: 0.03, h: 0.052, tilt: 0, pill: 1, swing: 0 };
const SMALL_WIDE_SET = { fx: 0.58, fy: -0.15, w: 0.022, h: 0.022, tilt: 0, pill: 1, swing: 0 };
const LEVEL_BARS = { fx: 0.49, fy: 0.15, w: 0.052, h: 0.036, tilt: 0, pill: 1, swing: 0.5 };
const ROUND_AND_BIG = { fx: 0.42, fy: -0.05, w: 0.058, h: 0.062, tilt: 0, pill: 1, swing: 0 };
const LONG_PILLS = { fx: 0.5, fy: 0.15, w: 0.052, h: 0.1, tilt: 0, pill: 1, swing: 0 };
const ROUND = { fx: 0.45, fy: -0.15, w: 0.08, h: 0.08, tilt: 0, pill: 1, swing: 0 };
const SMALL_NEAR_ROUND = { fx: 0.6, fy: 0, w: 0.052, h: 0.06, tilt: 0, pill: 1, swing: 0 };

/** Depth of every head as a share of its width. */
const DEPTH = 1.1;

export const HEADS = {
  small: head({ name: "Small", half: 0.105, wide: 0.115, mid: -0.1, low: 2.1, high: 2.0, depth: DEPTH, pivot: -0.24, eyes: SMALL_WIDE_SET }),
  // Its turning point is 0.110 units above its chin, on a line fitted to the other heads' turning points: 0.042 plus 0.36 of the half height.
  capsule: head({ name: "Capsule", half: 0.19, wide: 0.105, mid: 0, low: 3.2, high: 3.2, depth: DEPTH, pivot: -0.42, eyes: LONG_PILLS }),
  big: head({ name: "Big", half: 0.17, wide: 0.16, mid: -0.15, low: 2.3, high: 2.1, depth: DEPTH, pivot: -0.41, eyes: ROUND_AND_BIG }),
  block: head({ name: "Block", half: 0.12, wide: 0.125, mid: 0.6, low: 2.6, high: 2.95, depth: DEPTH, pivot: -0.3, eyes: LEVEL_BARS }),
  pebble: head({ name: "Pebble", half: 0.115, wide: 0.16, mid: -0.1, low: 1.9, high: 1.8, depth: DEPTH, pivot: -0.26, eyes: { ...TALL_PILLS, fx: 0.41 } }),
  drop: head({ name: "Drop", half: 0.17, wide: 0.12, mid: -0.35, low: 2.2, high: 1.55, depth: DEPTH, pivot: -0.42, eyes: { ...TALL_PILLS, fx: 0.4 } }),
  dome: head({ name: "Dome", half: 0.13, wide: 0.135, mid: -0.7, low: 5, high: 2.0, depth: DEPTH, pivot: -0.35, eyes: ROUND }),
  // Its turning point leaves 0.0598 of room for a neck, as Small has.
  loaf: head({ name: "Loaf", half: 0.095, wide: 0.19, mid: 0, low: 3.2, high: 3.2, depth: DEPTH, pivot: -0.16, eyes: SMALL_NEAR_ROUND }),
}                                        ;

export const HEAD_NAMES = Object.keys(HEADS)              ;
