// WebGLEngine/ui/engineMoods.mjs -- 2026-12-23
//
// THE AVATAR REACTS TO THE ENGINE, WITH NO AI IN IT. A test run, a finished game or a line of the log becomes one of the same feelings and moves
// the AI names (ui/aiFeeling.mjs), marked from:"engine". It matters most for the framed avatars: ui/swekRobot.js has reacted to the log since
// v1690, but server.html has no SVG robot while another avatar is showing, so those showed nothing but errors.
//
// THE AI COMES FIRST. While it thinks, while its feeling lasts and while any voice speaks, nothing here is shown and nothing is kept for later: a
// cheer that comes half a minute after the tests passed would be about something else. Log lines are held to one in LINE_GAP_MS.
// A game or the test page is in another tab, so it says how it ended with tellAvatars(), over a BroadcastChannel on this computer's browser only.
// Gate: tools/ship/avatarVoice-selfcheck.mjs.
"use strict";
import { AI_LOOK_S } from "./visiDrive.mjs";
import { moveForLine } from "./logMoves.mjs";

export const MOODS = Object.freeze({
    testsPassed: { feeling: "delighted", move: "cheer" }, testsFailed: { feeling: "unsure", move: "hide" },
    gameWon: { feeling: "delighted", move: "dance" }, gameLost: { feeling: "deflated", move: "shake" }, gameDrawn: { feeling: "calm", move: "shrug" },
    success: { feeling: "delighted", move: "cheer" }, done: { feeling: "warm", move: "nod" }, hello: { feeling: "warm", move: "wave" }, arrived: { feeling: "warm", move: "wave" }, left: { feeling: "docile", move: null }, smiled: { feeling: "delighted", move: "nod" },   // the last three: ui/avatarSees.mjs
    warning: { feeling: "unsure", move: null },
});
export const LINE_GAP_MS = 20000, THINK_MS = 90000;

/** Which mood a log line is, or null. An error is null: ui/swekRobot.js's own error move already reaches every avatar. */
export function moodOfLine(line) {
    const level = String((line && line.level) || "");
    if (level === "error") return null;
    if (level === "warn") return "warning";
    if (level === "success") return "success";
    return { cheer: "done", wave: "hello", spin: "hello" }[moveForLine(line)] || null;
}

/** ai(detail) and talking(on) are the page's own swek:ai and swek:talking. line() and tell() return true when something was shown. */
export function createEngineMoods({ emit, now = () => performance.now(), hasRobot = () => false }) {
    let quietUntil = 0, voice = false, lastLine = -Infinity;
    const show = (kind) => { if (!Object.prototype.hasOwnProperty.call(MOODS, kind) || voice || now() < quietUntil) return false; emit("swek:ai", { activity: null, ...MOODS[kind], from: "engine" }); return true; };
    return {
        ai(d) { if (!d || d.from === "engine") return; quietUntil = now() + (d.activity === "thinking" ? THINK_MS : d.feeling || d.move ? AI_LOOK_S * 1000 : 0); },
        talking(on) { voice = !!on; if (!on) quietUntil = Math.max(now() + 2500, Math.min(quietUntil, now() + AI_LOOK_S * 1000)); },
        /** The SVG robot reads the log for itself, so with one on the page a line is left to it. */
        line(l) { if (hasRobot() || now() - lastLine < LINE_GAP_MS) return false; const k = moodOfLine(l); if (!k || !show(k)) return false; lastLine = now(); return true; },
        tell: show,
    };
}

export const CHANNEL = "swek:engine";
/** From any page of the engine: "testsPassed", "gameWon" ... `once` is an object, a game say, that is spoken for only one time. */
const told = new WeakSet();
export function tellAvatars(kind, once = null) {
    if (!Object.prototype.hasOwnProperty.call(MOODS, kind) || typeof BroadcastChannel === "undefined") return false;
    if (once) { if (told.has(once)) return false; told.add(once); }
    const c = new BroadcastChannel(CHANNEL); c.postMessage({ kind }); setTimeout(() => c.close(), 1000); return true;
}

/** server.html's end: listens to the page and to the other tabs. Returns the moods. */
export function attachEngineMoods(win = window) {
    const moods = createEngineMoods({ emit: (type, detail) => win.dispatchEvent(new CustomEvent(type, { detail })), hasRobot: () => !!win._swekRobot });
    win.addEventListener("swek:ai", (e) => moods.ai(e.detail)); win.addEventListener("swek:talking", (e) => moods.talking(e.detail && e.detail.on));
    if (typeof BroadcastChannel !== "undefined") new BroadcastChannel(CHANNEL).onmessage = (e) => { if (e.data && typeof e.data.kind === "string") moods.tell(e.data.kind); };
    return moods;
}
