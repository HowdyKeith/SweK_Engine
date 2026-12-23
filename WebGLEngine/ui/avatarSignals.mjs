// WebGLEngine/ui/avatarSignals.mjs -- 2026-12-23
//
// THE FRAME'S END OF THE RELAY, ONCE, for the avatar pages that only need to be told what to show: the rigged stage, the
// blobulator, Krbn, ASCII, Heerich, Gauges 3000 and the GPU blobulator. ui/avatarSwitch.js posts swek:ai, swek:talking and
// swek:move into the mounted frame; this checks the origin and the words, keeps the shared timing (createFeelingHold), and
// calls back only when something CHANGED. (The Ultron orb and the talking head, wired first, listen for themselves.)
// It writes what it is showing on <body data-feeling data-activity data-talking>, which is what a gate reads.
"use strict";
import { cleanSignal } from "./aiFeeling.mjs";
import { createFeelingHold } from "./avatarFeelings.mjs";

/** on.feeling(name or null), on.talking(bool), on.thinking(bool), on.error(). All optional. Returns { feeling, talking, thinking }, live. */
export function attachAiSignals(on = {}, { win = window, now = () => performance.now() } = {}) {
    const hold = createFeelingHold(), is = { feeling: null, talking: false, thinking: false }, data = win.document.body.dataset;
    const put = (k, v) => { if (is[k] === v) return; is[k] = v; write(); if (on[k]) on[k](v); };
    const write = () => { data.feeling = is.feeling || "neutral"; data.activity = is.thinking ? "thinking" : "idle"; data.talking = String(is.talking); };
    const show = () => put("feeling", hold.at(now()));
    win.addEventListener("message", (e) => {
        const d = e.data; if (e.origin !== win.location.origin || !d || typeof d !== "object") return;
        const t = now();
        if (d.type === "swek:talking") { hold.talking(!!d.on, t); put("talking", !!d.on); }
        else if (d.type === "swek:move" && d.move === "error") { hold.error(t); put("thinking", false); if (on.error) on.error(); }
        else if (d.type === "swek:ai") {
            const sig = cleanSignal(d); if (!sig) return;
            hold.ai(sig, t);
            if (sig.activity) put("thinking", sig.activity === "thinking");
        } else return;
        show();
    });
    win.setInterval(show, 100);
    write(); data.ai = "ready";
    return is;
}
