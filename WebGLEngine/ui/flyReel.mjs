// WebGLEngine/ui/flyReel.mjs -- 2026-12-28 -- THE FLIES' HIGHLIGHTS: it always keeps the last seconds of the game as a fly's gun sees it, saves them when something happened (ui/flyMoments.mjs), plays them again on the big screen, and makes a short film of them.
//
// Keith: "Do all six" (6). The pictures are small JPEGs in this page's memory, a few MB, and are gone when the page is: only the film you save is kept. A game that goes slower than life is asked for fewer pictures, so that it does not go slower still.
// THE FILM IS MADE BY PLAYING IT ONCE, so it takes as long as it is; a browser cannot do it faster from a canvas. It is what this browser makes (.webm or .mp4), without sound: the game has none here.
//   createReel()          .tap(who, canvas, t) a picture; .note(sample) how it stands; .clips; .best(since); .list()
//   createPlayer(clips)   .draw(g, w, h) at every frame, false when it is over
//   filmOf(clips, { onProgress })   -> { blob, ext }
// ui/townScreen.mjs uses it. Gate: tools/ship/flyReel-selfcheck.mjs.
"use strict";
import { createMoments, pick, longOf, timeIn, BEFORE, STAYS, KEEP } from "./flyMoments.mjs"; import { KINDS, withLength } from "./townFilm.mjs"; import { createSteadyClock } from "./steadyClock.mjs";
export const WIDE = 640, HIGH = 360, EACH = 1 / 12, RING = BEFORE + STAYS + 1.5, TITLE = 1.4;
const jpeg = (c) => new Promise((done) => c.toBlob(done, "image/jpeg", 0.8));

export function createReel({ encode = jpeg, onChange = () => {} } = {}) {
    const moments = createMoments(), rings = [[], []]; let clips = [], due = [], n = 0, game = 0, map = "";
    /** Whose time is over goes from the ring into a clip. */
    function settle(t, all = false) {
        const ready = due.filter((m) => all || t >= m.to || t < m.at - 1); if (!ready.length) return; due = due.filter((m) => !ready.includes(m)); for (const m of ready) { const frames = rings[m.who].filter((f) => f.game === m.game && f.t >= m.from && f.t <= m.to); if (frames.length < 3) continue; clips.push({ ...m, from: Math.max(m.from, frames[0].t), to: Math.min(m.to, frames.at(-1).t), frames }); } clips = pick(clips); onChange();
    }
    const R = {
        get clips() { return clips; }, get waiting() { return due.length; }, get size() { return clips.reduce((s, c) => s + c.frames.reduce((a, f) => a + (f.blob ? f.blob.size : 0), 0), 0); },
        /** canvas is drawn again right after: what is on it now is taken at once. */
        tap(who, canvas, t) { const ring = rings[who]; if (ring.length && t < ring.at(-1).t - 0.001 && ring.at(-1).game === game) game++; const f = { t, game, blob: null }; ring.push(f); Promise.resolve(encode(canvas)).then((b) => { f.blob = b; }, () => {}); while (ring.length && (ring[0].game !== game ? ring.length > 200 : ring[0].t < t - RING)) ring.shift(); settle(t); },
        note(s) { if (s.map !== map) { settle(0, true); map = s.map; } for (const m of moments.note(s)) due.push({ ...m, game, n: ++n }); },
        /** The best since clip number `since`, or null. */ best(since = 0) { const l = clips.filter((c) => c.n > since); return l.length ? l.reduce((a, b) => (b.worth > a.worth ? b : a)) : null; }, get last() { return n; },
        clear() { clips = []; due = []; for (const r of rings) r.length = 0; onChange(); },
    }; return R;
}

/** Words over a picture, below. */
function caption(g, w, h, words, tag) { g.save(); const H = 0.11 * h; g.fillStyle = "#0a0f16cc"; g.fillRect(0, h - H, w, H); g.textBaseline = "middle"; g.fillStyle = "#a3181f"; g.font = `700 ${Math.round(0.045 * h)}px system-ui, sans-serif`; const W = tag ? g.measureText(tag).width + 0.04 * w : 0; if (tag) { g.fillRect(0, h - H, W, H); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(tag, W / 2, h - H / 2); } g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(words, W + 0.02 * w, h - H / 2, w - W - 0.04 * w); g.restore(); }
/** title: words of a picture before the first, or "". */
export function createPlayer(clips, { clock = () => performance.now(), title = "", bitmap = (b) => createImageBitmap(b) } = {}) {
    const all = clips.slice(), T = title ? TITLE : 0, starts = []; let sum = T; for (const c of all) { starts.push(sum); sum += longOf(c); } const total = sum; let began = null, shown = null, held = null, over = false; const near = new Map();
    /** The pictures just ahead are made ready, and those behind let go. */
    function ready(clip, i) { for (const f of clip.frames.slice(i, i + 6)) if (f.blob && !near.has(f)) { near.set(f, null); bitmap(f.blob).then((b) => { if (over || !near.has(f)) b.close?.(); else near.set(f, b); }, () => {}); } const keep = new Set(clip.frames.slice(Math.max(0, i - 1), i + 7)); for (const [f, b] of near) if (!keep.has(f) && f !== shown && b) { b.close?.(); near.delete(f); } }
    return { total, get over() { return over; }, /** 0 to 1. */ get at() { return began === null ? 0 : Math.min(1, (clock() - began) / 1000 / Math.max(0.001, total)); },
        draw(g, w, h) {
            if (over) return false; const now = clock(); if (began === null) { began = now; if (all.length) ready(all[0], 0); } const s = (now - began) / 1000; if (s >= total || !all.length) { this.end(); return false; }
            if (s < T) { g.fillStyle = "#101a28"; g.fillRect(0, 0, w, h); g.save(); g.fillStyle = "#ffd479"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${Math.round(0.09 * h)}px system-ui, sans-serif`; g.fillText(title, w / 2, h / 2, 0.9 * w); g.restore(); return true; }
            let k = all.length - 1; while (starts[k] > s) k--; const c = all[k], t = timeIn(c, s - starts[k]); let i = c.frames.length - 1; while (i > 0 && c.frames[i].t > t) i--; ready(c, i); if (held !== c) { held = c; shown = null; } for (let j = i; j >= 0 && j > i - 2; j--) if (near.get(c.frames[j])) { shown = c.frames[j]; break; }
            const b = shown && near.get(shown); if (b) g.drawImage(b, 0, 0, w, h); else { g.fillStyle = "#05070a"; g.fillRect(0, 0, w, h); } caption(g, w, h, c.words, title ? "" : "REPLAY"); return true;
        },
        end() { over = true; for (const b of near.values()) if (b) b.close?.(); near.clear(); } };
}

/** It is played once, on a canvas nobody sees, and recorded. stop: () => true to give up. */
export async function filmOf(clips, { title = "The flies' best moments", onProgress = () => {}, stop = () => false, doc = document } = {}) {
    if (!clips.length) throw new Error("there is no moment to film yet"); const c = Object.assign(doc.createElement("canvas"), { width: 1280, height: 720 }), g = c.getContext("2d"), kind = globalThis.MediaRecorder && c.captureStream && KINDS.find((k) => MediaRecorder.isTypeSupported(k.mime)); if (!kind) throw new Error("this browser cannot make a film");
    const stream = c.captureStream(30), rec = new MediaRecorder(stream, { mimeType: kind.mime, videoBitsPerSecond: 6e6 }), got = [], steady = createSteadyClock(), done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = (e) => no((e && e.error) || new Error("the recording stopped")); }); rec.ondataavailable = (e) => { if (e.data && e.data.size) got.push(e.data); };
    const P = createPlayer(clips, { title }); P.draw(g, c.width, c.height); rec.start(1000); try { while (P.draw(g, c.width, c.height) && !stop()) { onProgress(P.at); await steady.pause(33); } } finally { P.end(); if (rec.state !== "inactive") rec.stop(); await done.finally(() => { steady.stop(); for (const t of stream.getTracks()) t.stop(); }); } if (stop()) return null; const type = kind.mime.split(";")[0], head = kind.ext === "webm" && got.length ? [withLength(new Uint8Array(await got.shift().arrayBuffer()), P.total * 1000)] : []; return { blob: new Blob([...head, ...got], { type }), ext: kind.ext, long: P.total };
}
