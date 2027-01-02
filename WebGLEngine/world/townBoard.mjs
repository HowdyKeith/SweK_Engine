// WebGLEngine/world/townBoard.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE NOTICE BOARD OF AVATAR TOWN: where it stands, which notes hang on it, and how long ago is said.
//
// It stands north-east of the fountain and looks at it. The notes are kept by the bridge (ai-bridge/townDoor.js), world/townBoardScene.mjs draws them and ui/townBoard.mjs is the panel beside it. Pure. Gate: tools/ship/townDoor-selfcheck.mjs.
"use strict";
/** x, z: its middle; it looks south. wide, high: the cork; foot: its lower edge over the ground; near: from here the panel opens; wake: farther off its small writing is not worth fetching often. */
export const BOARD = Object.freeze({ x: 7.6, z: -10.7, wide: 3.2, high: 1.6, foot: 0.85, thick: 0.1, near: 4.6, wake: 26, stand: Object.freeze({ x: 7.6, z: -8.1 }), across: 4, down: 2 });
export const HANGS = BOARD.across * BOARD.down, NOTE = 160;
export const fromBoard = (p) => Math.hypot(p.x - BOARD.x, p.z - BOARD.z);
/** Whether a walker r wide would stand in it. */
export const boardWall = (x, z, r = 0) => Math.abs(x - BOARD.x) < BOARD.wide / 2 + 0.14 + r && Math.abs(z - BOARD.z) < 0.12 + r;
/** The newest that find room, the newest first. */
export const hung = (notes) => [...notes].sort((a, b) => b.id - a.id).slice(0, HANGS);
/** "just now", "5 minutes ago", "yesterday". */
export function ago(at, now) {
    const m = Math.floor(Math.max(0, now - at) / 60000), some = (n, w) => `${n} ${w}${n === 1 ? "" : "s"} ago`; if (m < 1) return "just now"; if (m < 60) return some(m, "minute"); if (m < 1440) return some(Math.floor(m / 60), "hour"); const d = Math.floor(m / 1440); return d === 1 ? "yesterday" : d < 60 ? some(d, "day") : some(Math.floor(d / 30), "month");
}
/** What somebody who has just come has not seen: `seen` is the number of the newest note they saw. Their own do not count. */
export const unread = (notes, seen) => notes.filter((q) => q.id > seen && !q.wrote).length;
export const tellNew = (n) => (n < 1 ? "" : `${n === 1 ? "There is a new note" : `There are ${n} new notes`} on the board, north-east of the fountain.`);
