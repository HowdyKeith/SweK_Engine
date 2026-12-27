// WebGLEngine/tools/ship/frameHitch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/frameHitchRun-selfcheck.mjs. Registered in docs/frame-hitch.md.
//
// WHICH FRAMES ARE SLOW, HOW FAR APART, AND WHAT RAN IN THEM. Pure: it reads a list of frames and a browser trace, and opens nothing.
//   slowOf(frames, over = 30)   frames [{ at, ms }] in order -> { half, slow: [index], gaps: [ms between slow ones] }; slow = more than the median plus `over`
//   wavesOf(frames, [{ from, to }], after)   a job that comes now and then -> { half, over: [its slowest frame, up to `after` ms past its end, less the median], took: [ms] }
//   causesOf(events, over)    a Chromium trace (devtools.timeline, blink.user_timing, disabled-by-default-v8.cpu_profiler) taken while the page marked each frame's start with
//                               performance.mark("hitch-frame") -> for each slow frame { at, ms, name, share, via }: the innermost function that holds at least 6 tenths of what the frame took over the
//                               usual one, against what that function usually takes; name "" if there is none; `via` = up to three callers
//   workOf(events, slow)                                     what the browser itself did in those frames (`slow` = causesOf's), on every thread and in the graphics process, by the trace's own events -> for each:
//                               { where, name, share, ms, more } the innermost piece of work that holds at least 6 tenths of the extra time, against what it usually takes; name "" if none does. A task that is
//                               only the wrapping of others (WRAP), or a wait for the card (AWAIT), is no answer; `more` = the event's own arguments; `most` = up to eight that hold a fifth or more, largest first
//   placeOf(frame, usual)                                   for a page that writes down the parts of its own frames: { ms, loop, read, calls: [{ name, ms, by }], scripts: [{ name, ms }], still } against the usual
//                               { ms, loop, read } -> { place, share }: a graphics call, a script beside the frame's own, the engine's frame code, the reading back; the machine first, if another process that only wakes
//                               stood still for as long; "" if none holds 6 tenths of the extra time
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
        return { at: f.at - frames[0].at, ms: f.ms, from: f.from, to: f.to, name: best?.name || "", share: best?.share || 0, via: best?.via || [] };
    }) };
}

/** Names that only say "something ran": the browser's task queues, the envelope of a batch of graphics calls. */
export const WRAP = /RunTask|RunAllTasks|ExecuteDeferredRequest|^WebGL$|^RasterInterface|CommandBuffer|PutChanged|Graphics\.Pipeline|FunctionCall|callFunction|FireAnimationFrame|Receive mojo|OnHandleReady|AnimationFrame|WaitFor|::Finish$|EpollEvent|^V8\.Execute|WaitSyncToken/;

/** Names that only wait for the card to finish what it was given, or fetch from it. */
export const AWAIT = /finish|read_?pixels|read_?back|^GLES2::|GLES2Implementation::Get|wait|fence|sync|GetData|::map\b/i;

export function workOf(events, slow) {
    const marks = events.filter((e) => e.name === MARK && e.ts).map((e) => e.ts).sort((a, b) => a - b), n = marks.length - 1; if (n < 2 || !slow.length) return slow.map(() => ({ where: "", name: "", share: 0, ms: 0, more: "", most: [] }));
    const names = new Map(); for (const e of events) if (e.ph === "M" && (e.name === "thread_name" || e.name === "process_name")) names.set(e.name === "process_name" ? `${e.pid}` : `${e.pid}/${e.tid}`, e.args.name);
    const frameAt = (t) => { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (marks[m] <= t) a = m; else b = m; } return a; };
    const threads = new Map(); for (const e of events) if (e.ph === "X" && e.dur > 0) { const k = `${e.pid}/${e.tid}`; if (!threads.has(k)) threads.set(k, []); threads.get(k).push(e); }
    const took = new Map();   // "thread|name" -> { depth, by: Map(frame -> us), top: Map(frame -> its longest event) }
    for (const [k, list] of threads) {
        list.sort((a, b) => a.ts - b.ts || b.dur - a.dur); const open = [];
        for (const e of list) {
            while (open.length && open[open.length - 1].ts + open[open.length - 1].dur <= e.ts) open.pop();
            const again = open.some((o) => o.name === e.name); open.push(e); if (again) continue;   // inside one of its own name: counted there
            const id = `${k}|${e.name}`; if (!took.has(id)) took.set(id, { k, name: e.name, depth: 0, by: new Map(), top: new Map() }); const o = took.get(id); o.depth = Math.max(o.depth, open.length);
            for (let f = frameAt(e.ts); f < n && marks[f] < e.ts + e.dur; f++) { const us = Math.min(e.ts + e.dur, marks[f + 1]) - Math.max(e.ts, marks[f]); if (us <= 0) continue; o.by.set(f, (o.by.get(f) || 0) + us); const t = o.top.get(f); if (!t || t.dur < e.dur) o.top.set(f, e); }
        }
    }
    const usual = half(marks.slice(1).map((m, i) => m - marks[i]));
    return slow.map((x) => {
        const f = frameAt(x.from), extra = marks[f + 1] - marks[f] - usual; const most = []; let best = null;
        for (const o of took.values()) {
            if (WRAP.test(o.name) || !(o.by.get(f) >= 0.2 * extra)) continue;
            o.usual ??= o.by.size * 2 < n ? 0 : half(Array.from({ length: n }, (_, i) => o.by.get(i) || 0));
            const share = (o.by.get(f) - o.usual) / extra; if (share >= 0.2) most.push([share, `${names.get(o.k.split("/")[0]) || "?"}: ${o.name}`]); if (share >= SHARE && !AWAIT.test(o.name) && (!best || o.depth > best.o.depth)) best = { o, share };
        }
        const seen = most.sort((a, b) => b[0] - a[0]).slice(0, 8).map(([p, x]) => `${x} ${p.toFixed(2)}`); if (!best) return { where: "", name: "", share: 0, ms: 0, more: "", most: seen };
        const [pid] = best.o.k.split("/"); return { where: `${names.get(pid) || pid}, ${names.get(best.o.k) || "?"}`, name: best.o.name, share: best.share, ms: best.o.by.get(f) / 1000, more: JSON.stringify(best.o.top.get(f).args || {}).slice(0, 200), most: seen };
    });
}

export function placeOf(x, usual) {
    const extra = x.ms - usual.ms, of = (place, ms) => ({ place, share: ms / extra }), call = x.calls.slice().sort((a, b) => b.ms - a.ms)[0], script = x.scripts.slice().sort((a, b) => b.ms - a.ms)[0];
    return [of("the machine: the idle clock stood still too", x.still), call && of(`${call.name} in ${call.by}`, call.ms), of("the engine's frame code", x.loop - usual.loop), of("the reading back", x.read - usual.read), script && of(`a script beside the frame: ${script.name}`, script.ms)].find((p) => p && p.share >= SHARE) || { place: "", share: 0 };
}
