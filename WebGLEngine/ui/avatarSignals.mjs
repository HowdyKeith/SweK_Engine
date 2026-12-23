// WebGLEngine/ui/avatarSignals.mjs -- 2026-12-23
//
// THE FRAME'S END OF THE RELAY, ONCE, for the avatar pages that only need to be told what to show: the rigged stage, the
// blobulator, Krbn, ASCII, Heerich, Gauges 3000 and the GPU blobulator. ui/avatarSwitch.js posts swek:ai, swek:talking and
// swek:move into the mounted frame; this checks the origin and the words, keeps the shared timing (createFeelingHold), and
// calls back only when something CHANGED. (The Ultron orb and the talking head, wired first, listen for themselves.)
// It writes what it is showing on <body data-feeling data-activity data-talking>, which is what a gate reads.
"use strict";
import { cleanSignal } from "./aiFeeling.mjs";
import { createFeelingHold, MOVE_MS } from "./avatarFeelings.mjs";

/** on.feeling(name or null), on.talking(bool), on.thinking(bool), on.error(), on.move(name), called every time one is asked for,
 *  and on.move(null) when MOVE_MS have passed. All optional. Returns { feeling, talking, thinking, move }, live, with mouth(otherwise): how far
 *  open the voice says the mouth is, 0..1, or `otherwise` when no level has come lately. */
export function attachAiSignals(on = {}, { win = window, now = () => performance.now() } = {}) {
    const hold = createFeelingHold(), is = { feeling: null, talking: false, thinking: false, move: null, mouth: (otherwise) => (now() - heardAt < 250 ? level : otherwise) }, data = win.document.body.dataset;
    let level = 0, heardAt = -Infinity, moveUntil = 0;
    const put = (k, v) => { if (is[k] === v) return; is[k] = v; write(); if (on[k]) on[k](v); };
    const write = () => { data.feeling = is.feeling || "neutral"; data.activity = is.thinking ? "thinking" : "idle"; data.talking = String(is.talking); data.move = is.move || ""; };
    const show = () => { put("feeling", hold.at(now())); if (is.move && now() >= moveUntil) put("move", null); };
    win.addEventListener("message", (e) => {
        const d = e.data; if (e.origin !== win.location.origin || !d || typeof d !== "object") return;
        const t = now();
        if (d.type === "swek:mouth") { if (Number.isFinite(d.level)) { level = Math.max(0, Math.min(1, d.level)); heardAt = t; data.mouth = level.toFixed(2); if (on.mouth) on.mouth(level); } return; }
        if (d.type === "swek:talking") { hold.talking(!!d.on, t); put("talking", !!d.on); }
        else if (d.type === "swek:move" && d.move === "error") { hold.error(t); put("thinking", false); if (on.error) on.error(); }
        else if (d.type === "swek:ai") {
            const sig = cleanSignal(d); if (!sig) return;
            hold.ai(sig, t);
            if (sig.activity) put("thinking", sig.activity === "thinking");
            show();   // the look first: a move is done on top of it, and the feeling's own gesture gives way
            if (sig.move) { is.move = null; moveUntil = t + MOVE_MS; put("move", sig.move); }
        } else return;
        show();
    });
    win.setInterval(show, 100);
    write(); data.ai = "ready";
    return is;
}
