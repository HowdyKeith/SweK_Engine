// WebGLEngine/ui/logMoves.mjs -- 2026-12-23. Out of ui/swekRobot.js's react(), rules unchanged (v1690), so that ui/engineMoods.mjs reads a log line the same way.
"use strict";
/** The move a log line asks for, or null. */
export function moveForLine(line) {
    const msg = String((line && (line.msg != null ? line.msg : line)) || ""), lvl = String((line && line.level) || ""); let move = null;
    if (lvl === "success") move = "cheer";
    else if (/\u{1F44B}|remote login|hiring agent|new peer|peer online|peer joined|peer discovered|peer connected|introduc|welcome|came online|new subscriber|new follower|rustdesk|remote desktop|rdp\b|connecting to/iu.test(msg)) move = "wave";
    else if (/request view|RustDesk view request|incoming.*connect|peer.*connect.*you/iu.test(msg)) move = "spin";
    else if (/\u2713|\u2705|synced|sync complete|up to date|all good|completed|complete|success|cleared|achiev/i.test(msg)) move = "cheer";
    else if (/version|\bupdate\b|probe|checking|armed|scanning|\bsync\b|loading|building/i.test(msg)) move = "nod";
    return move;
}
