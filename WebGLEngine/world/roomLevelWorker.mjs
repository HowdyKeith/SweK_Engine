// WebGLEngine/world/roomLevelWorker.mjs -- 2026-12-28 -- makes the level of your room (world/roomLevel.mjs) beside the page, for with small cells it takes some seconds and the town would stand still. Asked by ui/townRoom.mjs. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
import { roomLevel } from "./roomLevel.mjs";
self.onmessage = ({ data: { rooms, how } }) => { try { const { file, atlas, stats, level } = roomLevel(rooms, how); self.postMessage({ ok: true, file, atlas, stats: { ...stats, unit: level.unit, shut: level.halls.filter((h) => !h.open).length }, walk: level.walk, halls: level.halls }); } catch (e) { self.postMessage({ ok: false, why: String((e && e.message) || e) }); } };
