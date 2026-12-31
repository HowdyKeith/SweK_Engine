// WebGLEngine/world/townMachines.mjs -- 2026-12-31 -- A SMALL HOUSE IN AVATAR TOWN FOR EACH OF THE OWNER'S SWEK COMPUTERS: where they stand, which computer has which, and what is said of it.
//
// Keith chose it from the rounds for v4956: which are on, which version each has, and what it is doing. The first house is the computer that runs this town. A computer keeps its house while the page is open.
// What is known of them comes from ai-bridge/townMachines.js, for the owner only; ui/townMachines.mjs asks and world/townMachinesScene.mjs draws. Pure: no picture and no clock. Gate: tools/ship/townMachines-selfcheck.mjs.
"use strict";
export const VILLAGE = Object.freeze({ x: -16, z: -24, step: 2.05, rows: Object.freeze([-26.1, -22.6]), wide: 1.3, deep: 1.1, tall: 1.05, block: 0.95, near: 6, wake: 34 });   // metres: the empty tile west of the street's north end, across the road from the garden
/** Eight houses, the first in the middle of the row in front. All look south, where one comes from. */
export const PLOTS = Object.freeze([[1, 1], [2, 1], [0, 1], [3, 1], [1, 0], [2, 0], [0, 0], [3, 0]].map(([i, j]) => Object.freeze({ x: VILLAGE.x + (i - 1.5) * VILLAGE.step, z: VILLAGE.rows[j] })));
const num = (v) => (/^v\d+$/.test(v || "") ? +v.slice(1) : null);

/** Gives each computer its house: the one it had, else the first that is free. had: key -> plot. Returns the new one, [{ plot, row }], and how many found no house. This town's own computer always has the first. */
export function settle(rows, had = new Map()) {
    const at = new Map(), taken = new Set(), order = [...rows].sort((a, b) => (b.here - a.here) || (b.online - a.online) || (a.ago ?? 1e12) - (b.ago ?? 1e12) || a.name.localeCompare(b.name)); for (const r of order) { const p = r.here ? 0 : had.get(r.key); if (p !== undefined && !taken.has(p) && (p > 0 || r.here)) { at.set(r.key, p); taken.add(p); } }
    let left = 0; for (const r of order) { if (at.has(r.key)) continue; let p = PLOTS.findIndex((_, i) => i > 0 && !taken.has(i));
        if (p < 0 && r.online) { const out = order.filter((q) => !q.online && at.has(q.key)).pop(); if (out) { p = at.get(out.key); at.delete(out.key); } }   // one that is on goes before one that is off
        if (p < 0) { left++; continue; } at.set(r.key, p); taken.add(p); }
    return { at, homes: order.filter((r) => at.has(r.key)).map((row) => ({ plot: at.get(row.key), row })), left };
}
/** Is it behind the newest that is known of here? null when it does not say. */
export const behind = (row, newest) => { const v = num(row.version), n = num(newest); return v === null || n === null ? null : v < n; };
export const newestOf = (rows) => rows.map((r) => r.version).filter(num).sort((a, b) => num(b) - num(a))[0] || null;
const ago = (s) => (s < 90 ? "a minute" : s < 5400 ? `${Math.round(s / 60)} minutes` : s < 129600 ? `${Math.round(s / 3600)} hours` : `${Math.round(s / 86400)} days`);
/** Is it at work, as far as anybody can tell? What says it is running and has not been heard of for a quarter of an hour is not taken at its word. */
export const working = (row, now) => { const d = row.doing; if (!row.online || !d || d.state !== "running") return false; const t = Date.parse(d.at || ""); return Number.isFinite(t) && now - t < 15 * 60000; };
/** One line about a computer. */
export function sayMachine(row, { newest = null, now = Date.now() } = {}) {
    const on = row.here ? "this town runs on it" : row.online ? "on" : row.ago === null || row.ago === undefined ? "no answer" : `not heard for ${ago(row.ago)}`, old = behind(row, newest), v = row.version ? `${row.version}${old ? `, behind ${newest}` : ""}` : row.online ? "does not say its version" : "", d = row.doing;
    const does = !row.online ? "" : working(row, now) ? `running ${d.device || "something"}${d.round !== null && d.round !== undefined && d.rounds ? `, ${d.unit || "round"} ${d.round} of ${d.rounds}` : ""}` : d && d.state === "running" ? "says it is running something, but has said nothing new for a while" : d ? "nothing running" : "does not say what it does"; return [on, v, does].filter(Boolean).join("; ");
}
/** The house whose front one stands at, or -1. */
export function houseNear(p, homes, reach = 1.9) { let best = -1, far = reach; for (const h of homes) { const q = PLOTS[h.plot], d = Math.hypot(p.x - q.x, p.z - q.z - 0.6); if (d < far) { far = d; best = h.plot; } } return best; }
