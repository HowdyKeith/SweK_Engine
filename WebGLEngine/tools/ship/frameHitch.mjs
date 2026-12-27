// WebGLEngine/tools/ship/frameHitch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/frameHitchRun-selfcheck.mjs. Registered in docs/frame-hitch.md.
//
// WHICH FRAMES ARE SLOW, HOW FAR APART, AND WHAT RAN IN THEM. Pure: it reads a list of frames and a browser trace, and opens nothing.
//   slowOf(frames, over = 30)   frames [{ at, ms }] in order -> { half, slow: [index], gaps: [ms between slow ones] }; slow = more than the median plus `over`
//   wavesOf(frames, [{ from, to }], after)   a job that comes now and then -> { half, over: [its slowest frame, up to `after` ms past its end, less the median], took: [ms] }
//   causesOf(events, over)    a Chromium trace (devtools.timeline, blink.user_timing, disabled-by-default-v8.cpu_profiler) taken while the page marked each frame's start with
//                               performance.mark("hitch-frame") -> for each slow frame { at, ms, name, share, via }: the innermost function that holds at least 6 tenths of what the frame took over the
//                               usual one, against what that function usually takes; name "" if there is none; `via` = up to three callers
"use strict";
const half = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
export const MARK = "hitch-frame", SHARE = 0.6;

export function slowOf(frames, over = 30) {
    const h = half(frames.map((f) => f.ms)), slow = []; frames.forEach((f, i) => { if (f.ms > h + over) slow.push(i); });
    return { half: h, slow, gaps: slow.slice(1).map((s, i) => frames[s].at - frames[slow[i]].at) };
}

export function wavesOf(frames, waves, after = 500) {
    const h = half(frames.map((f) => f.ms));
    return { half: h, over: waves.map((w) => Math.max(0, ...frames.filter((f) => f.at + f.ms > w.from && f.at < w.to + after).map((f) => f.ms)) - h), took: waves.map((w) => w.to - w.from) };
}

const nameOf = (n) => { const c = n.callFrame, f = (c.url || "").split("?")[0].split("/").slice(3).join("/"); return `${c.functionName || "(no name)"}${f ? ` ${f}:${(c.lineNumber ?? 0) + 1}` : ""}`; };

export function causesOf(events, over = 30) {
    const marks = events.filter((e) => e.name === MARK && e.ts).sort((a, b) => a.ts - b.ts); if (marks.length < 3) return { half: 0, frames: 0, slow: [], samples: 0 };
    const { pid, tid } = marks[0], prof = new Map();
    for (const e of events) if ((e.name === "Profile" || e.name === "ProfileChunk") && e.pid === pid) {
        const d = e.args.data; if (!prof.has(e.id)) prof.set(e.id, { nodes: new Map(), s: [], d: [], t0: 0, tid: 0 }); const p = prof.get(e.id);
        if (e.name === "Profile") { p.t0 = d.startTime; p.tid = e.tid; }
        for (const n of d.cpuProfile?.nodes || []) p.nodes.set(n.id, n); if (d.cpuProfile?.samples) { p.s.push(...d.cpuProfile.samples); p.d.push(...d.timeDeltas); }
    }
    const P = [...prof.values()].find((p) => p.tid === tid) || { nodes: new Map(), s: [], d: [], t0: 0 }, frames = marks.slice(1).map((m, i) => ({ from: marks[i].ts, to: m.ts, at: marks[i].ts / 1000, ms: (m.ts - marks[i].ts) / 1000, took: new Map() }));
    let t = P.t0, k = 0;
    for (let i = 0; i < P.s.length; i++) {   // a sample stands for the time to the next one, shared out if a frame ends in between
        t += P.d[i]; const end = t + (P.d[i + 1] || 0); while (k < frames.length && frames[k].to <= t) k++;
        const names = []; for (let n = P.nodes.get(P.s[i]); n; n = P.nodes.get(n.parent)) names.push(nameOf(n));   // innermost first
        for (let j = k; j < frames.length && frames[j].from < end; j++) { const dt = (Math.min(end, frames[j].to) - Math.max(t, frames[j].from)) / 1000; if (dt > 0) names.forEach((x, depth) => { if (names.indexOf(x) !== depth) return; const o = frames[j].took.get(x); if (o) { o.ms += dt; o.depth = Math.max(o.depth, names.length - depth); } else frames[j].took.set(x, { ms: dt, depth: names.length - depth, via: names.slice(depth + 1, depth + 4).filter((v) => v !== "(root)") }); }); }
    }
    const s = slowOf(frames, over), usual = new Map(), usually = (x) => { if (!usual.has(x)) usual.set(x, half(frames.map((f) => f.took.get(x)?.ms || 0))); return usual.get(x); };
    return { half: s.half, frames: frames.length, samples: P.s.length, gaps: s.gaps, slow: s.slow.map((i) => {
        const f = frames[i], more = f.ms - s.half; let best = null;
        for (const [x, o] of f.took) { if (x === "(root)" || x === "(program)" || x === "(idle)") continue; const share = (o.ms - usually(x)) / more; if (share >= SHARE && (!best || o.depth > best.depth)) best = { name: x, share, depth: o.depth, via: o.via }; }
        return { at: f.at - frames[0].at, ms: f.ms, name: best?.name || "", share: best?.share || 0, via: best?.via || [] };
    }) };
}
