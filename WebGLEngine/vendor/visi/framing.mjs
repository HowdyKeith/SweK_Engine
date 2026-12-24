// vendor/visi -- joshkim456/visi src/core/framing.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
import { SPROUT_HEAD, SPROUTS_FULL } from "./data.mjs";

function smooth(from        , to        , value        ) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** CSS pixels per figure unit and the head's height above the centre in figure units. */
export function faceFrame(size      , figure        , { amount, radius, feel, spikiness }          ) {
  // Keep a fixed scale through turns. Only change it as the head rounds into the ball.
  const half = Math.max(figure.wide, figure.half);
  const shape = smooth(0.48, 0.9, amount);
  const reach = half / 0.73;
  const frame = reach + (radius / 0.66 - reach) * shape;
  // Frame the tallest flicker throughout a feeling. A wide row needs more room on a turn.
  const length = feel.sproutTall * Math.sqrt(figure.wide * figure.half) / SPROUT_HEAD;
  const crown = figure.half * feel.headTall + 2 * length + (0.2 + 0.12 * feel.sproutUp) * half;
  const out = smooth(0.2, 0.8, feel.sprout) * Math.min(1, spikiness / SPROUTS_FULL) * (1 - smooth(0, 0.3, amount));
  const extra = Math.max(0, crown - reach) * out;
  return { unit: Math.min(size.width, size.height) / (2 * (frame + 0.6 * extra)), lift: -0.4 * extra };
}
