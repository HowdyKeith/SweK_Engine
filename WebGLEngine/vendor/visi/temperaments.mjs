// vendor/visi -- joshkim456/visi src/core/temperaments.ts at a33c738 (MIT, see LICENSE). MODIFIED: TypeScript types erased
// (node's stripTypeScriptTypes, "strip" mode, then the blank space it leaves trimmed) and ".ts" imports named ".mjs". No other change.
// How the figure attends to the pointer. Numbers only. Every figure uses this one.

/** Locks on at the first twitch and runs a little ahead of the pointer. */
export const CAT              = {
  notice: 9,
  bore: 0.9,
  rest: 0.45,
  lead: 0.07,
  focusRate: 22,
  eyes: { hz: 5, damping: 0.95 },
  head: { hz: 2.4, damping: 0.9, gain: 1 },
  body: { hz: 1.3, damping: 0.95, gain: 0.45 },
  tilt: 0.1,
  blinkGap: [1.4, 3.6],
  leanIn: 0.35,
};
