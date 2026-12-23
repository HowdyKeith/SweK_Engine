// vendor/visi -- joshkim456/visi src/core/pad.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
// Feelings as points in pleasure, arousal and dominance (the PAD model), and
// the blend of the named feelings shown at any point between them.
// No React, no DOM.
import { FEELINGS, FEELING_NAMES,                                } from "./feelings.mjs";

/**
 * Where each named feeling sits. The space is a cube. A hand-made look stands
 * at seven of its eight corners and one at its centre. The corners are
 * Mehrabian's eight. Calm sits a little inside its corner on pleasure and dominance,
 * so numbers that are pleasant and quiet without being at the very end still
 * land on it. Its arousal stays at the end, which keeps its accents slow. Warm and
 * unsure are two more, at the points they were given by hand before the
 * corners were filled.
 */
export const PAD_POINTS                           = {
  calm: { pleasure: 0.7, arousal: -1, dominance: 0.4 },
  warm: { pleasure: 0.5, arousal: 0, dominance: 0.25 },
  curious: { pleasure: 1, arousal: 1, dominance: -1 },
  unsure: { pleasure: -0.25, arousal: 0.25, dominance: -0.5 },
  delighted: { pleasure: 1, arousal: 1, dominance: 1 },
  startled: { pleasure: -1, arousal: 1, dominance: -1 },
  angry: { pleasure: -1, arousal: 1, dominance: 1 },
  deflated: { pleasure: -1, arousal: -1, dominance: -1 },
  docile: { pleasure: 1, arousal: -1, dominance: -1 },
  disdainful: { pleasure: -1, arousal: -1, dominance: 1 },
  neutral: { pleasure: 0, arousal: 0, dominance: 0 },
};

/** How sharply a feeling's weight falls with distance. Higher keeps each named feeling pure for further round its point. */
const POWER = 4;
/** Closer than this to a named point is that feeling exactly. */
const ON_POINT = 1e-4;

const distance = (a     , b     ) => Math.hypot(a.pleasure - b.pleasure, a.arousal - b.arousal, a.dominance - b.dominance);

const clamp = (v        ) => Math.min(1, Math.max(-1, v));
export const clampPad = (at     )      => ({ pleasure: clamp(at.pleasure), arousal: clamp(at.arousal), dominance: clamp(at.dominance) });

/** The named feeling nearest a point. */
export function nearestFeeling(at     )              {
  let best              = FEELING_NAMES[0];
  for (const name of FEELING_NAMES) if (distance(at, PAD_POINTS[name]) < distance(at, PAD_POINTS[best])) best = name;
  return best;
}

/** How much of each named feeling shows at a point. The shares add up to 1. On a named point that feeling's share is 1. */
export function sharesAt(at     )                              {
  const shares = {}                               ;
  const on = FEELING_NAMES.find((name) => distance(at, PAD_POINTS[name]) < ON_POINT);
  let total = 0;
  for (const name of FEELING_NAMES) {
    shares[name] = on ? (name === on ? 1 : 0) : 1 / Math.pow(distance(at, PAD_POINTS[name]), POWER);
    total += shares[name];
  }
  for (const name of FEELING_NAMES) shares[name] /= total;
  return shares;
}

/**
 * The numbers that say what kind of thing grows out of the head. A row of 13
 * spikes and three drops under the chin have no shape halfway between them, so
 * these are taken whole from whichever feeling's sprouts show most. How far
 * out they have come (`sprout`) is blended like everything else, and the
 * strokes then travel to their new places on their own springs.
 */
const SPROUT_KIND                    = ["sproutAt", "sproutSpread", "sproutTall", "sproutFat", "sproutBud", "sproutBeat", "sproutDroop", "sproutCount", "sproutUp", "sproutJolt"];

/** A head's own numbers for a feeling replace the shared ones. */

/** A set of feelings with a head's own numbers in place of the shared ones. */
export function feelingsFor(feelings                              , overrides            )                               {
  if (!overrides) return feelings;
  const out = { ...feelings };
  for (const name of FEELING_NAMES) if (overrides[name]) out[name] = { ...feelings[name], ...overrides[name] };
  return out;
}

/**
 * The feeling shown at a point: every number and every colour of the named
 * feelings, weighted by nearness. Written into `out`. `feelings` is the set
 * a visi shows, the designed ones when left out.
 */
export function feelingAt(at     , out         , feelings                               = FEELINGS)          {
  const shares = sharesAt(at);
  const first = feelings[FEELING_NAMES[0]];
  for (const key of Object.keys(first)                     ) {
    const sample = first[key];
    if (typeof sample === "number") {
      let sum = 0;
      for (const name of FEELING_NAMES) sum += shares[name] * (feelings[name][key]          );
      (out[key]          ) = sum;
    } else {
      const list = out[key]            ;
      for (let i = 0; i < sample.length; i++) {
        let sum = 0;
        for (const name of FEELING_NAMES) sum += shares[name] * (feelings[name][key]            )[i];
        list[i] = sum;
      }
    }
  }
  let most = 0;
  let from                 = null;
  for (const name of FEELING_NAMES) {
    const showing = shares[name] * feelings[name].sprout;
    if (showing > most) {
      most = showing;
      from = feelings[name];
    }
  }
  if (from) for (const key of SPROUT_KIND) (out[key]          ) = from[key]          ;
  return out;
}

/** A named feeling or a point, as a point. */
export function padFor(feeling                   )      {
  if (typeof feeling !== "string") return clampPad(feeling);
  const point = PAD_POINTS[feeling];
  if (!point) throw new Error(`visi: no feeling named "${feeling}"`);
  return { ...point };
}
