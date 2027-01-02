// WebGLEngine/ui/vrTrial.mjs -- 2027-01-02 -- TRYING THE ENGINE'S GLOW AND OUTLINES IN A REAL HEADSET, WITHOUT A KEYBOARD. Opened by index.html?vrtrial=1.
//
// swekVR.post = true gives a headset the post chain (glow, outlines, corner shading, vignette), and nobody has worn it. Whoever does cannot type in the console. So:
//   - a button on the page goes into VR;
//   - squeezing either grip turns the effects on and off, as often as you like (main.js buzzes a squeeze already);
//   - afterwards the page shows how steadily each way was drawn, and whether the page went on drawing by itself, in a box with a Copy button.
//
// WHAT THE FIGURES ARE. The time between one frame of the headset and the next, by way of drawing. A frame is LATE when it came after more than one and a half of the headset's own.
// A headset's clock waits, so two ways that both keep up look the same here: that is the answer, not a fault. The half second after a change is left out, for the first
// frames of a way pay for its buffers. Comfort is not in here: that is for whoever wore it to say.
"use strict";

export const SETTLE_MS = 500, LATE = 1.5, AFTER_MS = 2000;
const at = (sorted, q) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : null), round = (v) => (v === null ? null : Math.round(v * 100) / 100);

/** One way's intervals in ms: { frames, medianMs, p95Ms, worstMs, latePercent }. Without the headset's own rate, late is against the median. */
export function summary(list, hz = 0) {
    const s = list.slice().sort((a, b) => a - b), mid = at(s, 0.5), one = hz > 0 ? 1000 / hz : mid;
    return { frames: s.length, medianMs: round(mid), p95Ms: round(at(s, 0.95)), worstMs: round(at(s, 1)), latePercent: s.length ? round(100 * s.filter((v) => v > LATE * one).length / s.length) : null };
}

/** The bookkeeping, without a page: frame(t) each headset frame, flip(t) each change, end(t) and then drawn(t) for each frame the page draws by itself. */
export function createTrial({ post = () => false } = {}) {
    let last = null, changed = -Infinity, over = null, after = 0, flips = 0; const ways = { off: [], on: [] };
    return {
        frame(t) { if (last !== null && last >= changed + SETTLE_MS) ways[post() ? "on" : "off"].push(t - last); if (changed === -Infinity) changed = t; last = t; },
        flip(t) { flips++; changed = t; }, end(t) { over = t; }, drawn(t) { if (over !== null && t - over <= AFTER_MS) after++; }, get over() { return over; },
        report(hz = 0) { return { hz: round(hz) || null, off: summary(ways.off, hz), on: summary(ways.on, hz), flips, framesAfterLeaving: after }; },
    };
}

/** On the page. vr: window.swekVR; gl, for the card's name; layer() and rate(), the headset's own. Returns what main.js calls: frame, squeeze, ended, drawn. */
export function mountVrTrial({ vr, gl = null, layer = () => null, rate = () => 0, doc = document, now = () => performance.now() }) {
    const box = doc.createElement("div"), go = doc.createElement("button"), said = doc.createElement("p"), text = doc.createElement("textarea"), copy = doc.createElement("button");
    box.id = "vr-trial"; box.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100001;width:min(460px,90vw);padding:18px 20px;border-radius:12px;background:#101622f2;color:#e8eefa;border:1px solid #4a5d80;font:15px/1.5 system-ui,sans-serif";
    go.id = "vr-trial-go"; go.textContent = "Enter VR"; go.type = copy.type = "button"; go.style.cssText = copy.style.cssText = "font:600 16px system-ui,sans-serif;padding:10px 18px;border-radius:8px;border:1px solid #6f8fc4;background:#24457e;color:#fff;cursor:pointer";
    said.textContent = "Look around with the effects off, then squeeze a grip to switch the glow and outlines on. Squeeze again to switch back. Give each at least 20 seconds, then leave VR: the results show here."; said.setAttribute("role", "status");
    text.readOnly = true; text.hidden = copy.hidden = true; text.rows = 9; text.style.cssText = "box-sizing:border-box;width:100%;margin:8px 0;background:#070b13;color:#cfe0ff;border:1px solid #33435f;border-radius:6px;font:12px ui-monospace,monospace"; copy.textContent = "Copy the results";
    box.append(said, text, go, " ", copy); doc.body.append(box);
    let trial = null, hz = 0, size = null, card = ""; vr.post = false; try { const e = gl.getExtension("WEBGL_debug_renderer_info"); card = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { /* the results say nothing of it */ }
    const show = (of) => { if (!trial || trial !== of) return;   // a try that was refused, or an earlier one, says nothing over this one
        const r = { what: "swek vr trial 1", card, size, ...trial.report(hz) }; text.value = JSON.stringify(r, null, 1); text.hidden = copy.hidden = false; box.hidden = false; go.textContent = "Enter VR again"; said.textContent = r.framesAfterLeaving > 1 ? "Done. The page went on drawing by itself. Copy the results:" : "Done. The page did NOT go on drawing after you left VR. Copy the results:"; };
    go.onclick = async () => { trial = createTrial({ post: () => vr.post }); vr.post = false; text.hidden = copy.hidden = true; const r = await vr.enter(); if (!r || !r.ok) { said.textContent = "VR did not start: " + ((r && r.reason) || "no headset answered") + "."; trial = null; } else box.hidden = true; };
    copy.onclick = async () => { text.select(); try { await navigator.clipboard.writeText(text.value); copy.textContent = "Copied"; } catch (e) { doc.execCommand("copy"); } };
    return {
        frame() { if (!trial) return; const l = layer(); if (l) size = [l.framebufferWidth, l.framebufferHeight]; hz = rate() || hz; trial.frame(now()); },
        squeeze() { if (!trial || trial.over !== null) return; vr.post = !vr.post; trial.flip(now()); },
        /** VR is over: the page's own frames are counted for two seconds, and then the results are shown. */
        ended() { if (!trial || trial.over !== null) return; vr.post = false; trial.end(now()); setTimeout(show, AFTER_MS, trial); },
        drawn() { if (trial) trial.drawn(now()); },
        el: box,
    };
}
