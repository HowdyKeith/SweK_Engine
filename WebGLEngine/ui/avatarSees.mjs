// WebGLEngine/ui/avatarSees.mjs -- 2026-12-24
//
// THE AVATAR SEES YOU. face/MediaPipeFaceTracker.js finds a face in the webcam's picture; this turns it into where to look and three things worth reacting to:
// you came, you left, you smiled. The picture stays in this page: nothing is stored, sent or recognised. It knows that a face is there, not whose.
//
// *** THE WAY ROUND. *** A webcam's picture is not a mirror: when you move to your own right you move LEFT in it. The avatar faces you from the screen, so your
// right is the screen's right, and x here is that: -1 the screen's left edge, 1 its right, y up. Smoothed, because a landmark jitters by a pixel or two.
// Coming and going are slow on purpose: a face lost for a second behind a cup is not a goodbye, and a smile is answered once, not thirty times a second.
// Gate: tools/ship/avatarSees-selfcheck.mjs.
"use strict";

export const SEES = Object.freeze({ here: 700, gone: 6000, back: 20000, smile: 0.45, unsmile: 0.25, smiled: 500, again: 15000, ease: 7 });   // ms, but for the two smile levels (MediaPipe's 0..1) and the easing rate per second
const hold = (v) => Math.max(-1, Math.min(1, v));

/** What a face result says, or null: { x, y, smile }. The nose is landmark 1; a smile is the weaker corner of the mouth, so half a smirk is not one. */
export function readFace(result) {
    const nose = result && result.faceLandmarks && result.faceLandmarks[0] && result.faceLandmarks[0][1]; if (!nose || !Number.isFinite(nose.x) || !Number.isFinite(nose.y)) return null;
    const shapes = (result.faceBlendshapes && result.faceBlendshapes[0] && result.faceBlendshapes[0].categories) || [], of = (n) => { const c = shapes.find((s) => s.categoryName === n); return c ? c.score : 0; };
    return { x: hold((0.5 - nose.x) * 2), y: hold((0.5 - nose.y) * 2), smile: Math.min(of("mouthSmileLeft"), of("mouthSmileRight")) };
}

/** push(face or null, ms) -> { x, y, here, news }: news is "arrived", "left", "smiled" or null. "arrived" is told the first time, and again only after a real absence. */
export function createWatcher(o = SEES) {
    let x = 0, y = 0, here = false, since = null, seen = -Infinity, leftAt = -Infinity, last = null, grin = null, smiledAt = -Infinity, ready = true;
    return {
        push(face, t) {
            const dt = last === null ? 0 : Math.max(0, Math.min(0.2, (t - last) / 1000)); last = t; let news = null;
            const k = 1 - Math.exp(-o.ease * dt); if (face) { x += (face.x - x) * k; y += (face.y - y) * k; seen = t; since ??= t; } else { grin = null; if (t - seen > 500) since = null; if (!here) { x -= x * k; y -= y * k; } }
            if (!here && face && t - since >= o.here) { here = true; if (t - leftAt >= o.back) news = "arrived"; }
            if (here && !face && t - seen >= o.gone) { here = false; leftAt = t; news = "left"; }
            if (here && face && !news) {
                if (face.smile < o.unsmile) { grin = null; ready = true; } else if (face.smile >= o.smile) { grin ??= t; if (ready && t - grin >= o.smiled && t - smiledAt >= o.again) { smiledAt = t; ready = false; news = "smiled"; } }
            }
            return { x, y, here, news };
        },
    };
}

/**
 * Turns the camera on. see({ x, y, here }) about ten times a second, news(kind) when there is some. Resolves { stop() }; throws an Error with words a person can use.
 * A tracker is made only here, after the press: no camera and no download before it.
 */
export async function watch({ see, news, make = null, now = () => performance.now(), win = window }) {
    if (!make && !(win.navigator.mediaDevices && win.navigator.mediaDevices.getUserMedia)) throw new Error(win.isSecureContext ? "this browser gives pages no camera" : "browsers allow the camera only on a secure page; open this one as http://localhost on the computer itself, or over https");
    const t = make ? make() : new (await import("/face/MediaPipeFaceTracker.js")).MediaPipeFaceTracker({ targetHz: 12, videoWidth: 320, videoHeight: 240 }), w = createWatcher(); let told = -Infinity;
    const off = t.onUpdate((_, result) => { const at = now(), s = w.push(readFace(result), at); if (at - told >= 90) { told = at; see({ x: s.x, y: s.y, here: s.here }); } if (s.news) news(s.news); });
    try { await t.start(); } catch (e) {
        off(); t.stop(); throw new Error(e && e.name === "NotAllowedError" ? "the camera was not allowed; you can allow it for this page in your browser" : e && e.name === "NotFoundError" ? "no camera was found" : e && e.name === "NotReadableError" ? "another program is using the camera" : "the face finder could not be loaded (" + ((e && e.message) || e) + ")");
    }
    return { stop() { off(); t.stop(); see({ x: 0, y: 0, here: false }); } };
}

/** What a frame is sent and what it takes: two numbers held to -1..1 and a yes or no, or null. */
export function cleanSee(d) { return d && Number.isFinite(d.x) && Number.isFinite(d.y) ? { x: hold(d.x), y: hold(d.y), here: !!d.here } : null; }

/** The frame's end, for the pages that listen to the panel for themselves. turn(x, y, here) */
export function attachSee(turn, win = window) {
    win.addEventListener("message", (e) => { if (e.origin !== win.location.origin || !e.data || e.data.type !== "swek:see") return; const s = cleanSee(e.data); if (!s) return; win.document.body.dataset.sees = s.here ? s.x.toFixed(2) + "," + s.y.toFixed(2) : ""; turn(s.here ? s.x : 0, s.here ? s.y : 0, s.here); });
}
