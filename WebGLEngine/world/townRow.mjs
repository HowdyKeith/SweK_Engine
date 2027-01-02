// WebGLEngine/world/townRow.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE HOUSES OF YOUR SWEK COMPUTERS IN AVATAR TOWN: eight plots on the grass north of the street's west end, and what each house says.
//
// ai-bridge/townPeers.js finds the computers and says what may be told to whom; world/townRowScene.mjs draws them. The first plot is the computer the town is on. A window is lit while its computer answers.
// Pure. Gate: tools/ship/townThings-selfcheck.mjs.
"use strict";
/** The lawn, and the middles of its two rows, the first row in front; the houses look south, at the street. Until v4956 they stood in one line on two lawns, the second of which is the alien garden's now (world/townGarden.mjs). */
const LAWN = -16, LINES = [-22.6, -26.1], APART = 2.05;
export const HOUSE = Object.freeze({ wide: 1.35, deep: 1.5, tall: 1.35, near: 2.4 });
export const PLOTS = Object.freeze(LINES.flatMap((z) => [-0.5, 0.5, -1.5, 1.5].map((k) => Object.freeze({ x: LAWN + k * APART, z }))));
export const MOST = PLOTS.length;
/** Whether a walker r wide would stand in one of the first n houses. */
export const rowWall = (n) => (x, z, r = 0) => { for (let i = 0; i < Math.min(n, MOST); i++) if (Math.abs(x - PLOTS[i].x) < HOUSE.wide / 2 + r && Math.abs(z - PLOTS[i].z) < HOUSE.deep / 2 + r) return true; return false; };
export const rowBoxes = (n) => PLOTS.slice(0, n).map((p) => ({ x0: p.x - HOUSE.wide / 2, x1: p.x + HOUSE.wide / 2, z0: p.z - HOUSE.deep / 2, z1: p.z + HOUSE.deep / 2, y0: 0, y1: 2.5, what: "house" }));
/** The lawn is kept for them: nothing else is put there. */
export const onRow = (x, z, r = 0) => Math.abs(x - LAWN) < 2 * APART + r && z > LINES[1] - HOUSE.deep / 2 - r && z < LINES[0] + HOUSE.deep / 2 + 1 + r;
/** What a house says: its three lines. `ago` minutes since it was last heard of. */
export function sayHouse(h) {
    const t = h.ago, far = t < 60 ? `${Math.max(1, Math.round(t))} min` : t < 2880 ? `${Math.round(t / 60)} h` : `${Math.round(t / 1440)} days`;
    return [h.name, h.build || "build not known", !h.here ? `away for ${far}` : h.doing || (h.busy === null ? "here" : h.busy ? "at work" : "idle")];
}
/** The nearest house whose door p stands at, or -1. */
export function houseNear(p, n) { let best = -1, far = HOUSE.near; for (let i = 0; i < Math.min(n, MOST); i++) { const d = Math.hypot(p.x - PLOTS[i].x, p.z - PLOTS[i].z - HOUSE.deep / 2); if (d < far) { far = d; best = i; } } return best; }
const word = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
/** A house as it was told, held to what one is; null when it is none. */
export const houseOf = (h) => (h && typeof h === "object" && word(h.name, 28) ? { name: word(h.name, 28), build: word(h.build, 12), here: h.here === true, busy: h.busy === true ? true : h.busy === false ? false : null, doing: word(h.doing, 40), ago: Number.isFinite(h.ago) ? Math.max(0, Math.min(1e6, h.ago)) : 0, me: h.me === true } : null);
export const heardRow = (j) => (j && typeof j === "object" && j.ok === true ? { ok: true, yours: false, air: j.air === true, houses: (Array.isArray(j.houses) ? j.houses : []).slice(0, MOST).map(houseOf).filter(Boolean) } : { ok: false, error: "that town shows no houses" });
