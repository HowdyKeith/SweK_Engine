"use strict";
// WebGLEngine/ai-bridge/tvs.js -- 2026-12-25 -- ALL THE TVS OF THE HOUSE UNDER ONE NAME: WHAT TVPIPE REACHES, AND A ROKU WITHOUT AIRPLAY.
//
// The routes /tv/* (ai-bridge/server.js) were tvpipe's alone (tvpipeBridge.js). A Roku goes another way (rokuTv.js), and whoever picks a TV should not have to know which way that is. So this stands before
// both, with the same words as tvpipe's bridge: a TV called "roku:192.168.1.20" goes to the one, every other name to the other, and the lists and the sessions of both are read as one.
//   A Roku WITH AirPlay is found by tvpipe, and that way is the better one (no channel to add, a fraction of a second behind), so it is not listed twice.
//   What only tvpipe can do, mirroring a whole page and its test pattern, a Roku is not asked for, and that is said.
//   What a page shows live (the socket /tv/live) goes to all it names at once: to tvpipe's as it always did, to the Rokus as short pieces they come for (hlsLive.js). One that ends does not stop the others.
//   And EVERYBODY, 2026-12-25: "web:youtube" and "web:twitch" are not TVs, but they take the same live picture at the same moment (webLive.js), so they are named in the same list. Only the owner may name one: whoever
//   opened the socket says so (server.js), and nothing a page sends can.
//   And THE TVS OF ANOTHER SWEK in the house, 2026-12-29: "peer:<that computer>:<TV>" goes through its bridge (tvPeers.js). Only the owner names one, only for the live picture, and they are looked for only when that is asked.
// SWEK_ROKU=off in the bridge's environment leaves the Rokus of the house alone (the gates that start a real bridge set it).
// Gates: tools/ship/rokuTv-selfcheck.mjs, hlsLive-selfcheck.mjs for what is live, and webLive-selfcheck.mjs for what everybody sees.
const isRoku = (t) => /^\s*roku:/i.test(String(t || "")), isWeb = (t) => /^\s*web:/i.test(String(t || "")), isPeer = (t) => /^\s*peer:/i.test(String(t || ""));
/** tvpipe's TVs and the Rokus as one list, a Roku that tvpipe also sees only once. Pure. */
function together(tvs, rokus) { const there = new Set(tvs.filter((d) => d.video).flatMap((d) => (d.addresses || []).map((a) => String(a).replace(/^\[|\]?(:\d+)?$/g, "")))); return [...tvs, ...rokus.filter((r) => !r.addresses.some((a) => there.has(a)))]; }

function createTvs({ tvpipe, roku, web = null, peers = null }) {
    const split = (to) => { const l = Array.isArray(to) ? to : [to]; return [l.filter((t) => !isRoku(t) && !isWeb(t) && !isPeer(t)), l.filter(isRoku), l.filter(isWeb), l.filter(isPeer)]; };
    function status() { const s = tvpipe.status(); return { ...s, sessions: [...s.sessions, ...roku.sessions(), ...(web ? web.sessions() : []), ...(peers ? peers.sessions() : [])].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)) }; }
    /** Where tvpipe is missing or fails, a Roku that was found is still offered, and `note` says what is wrong with the rest. */
    async function devices({ others = false, ...o } = {}) {
        if (!others || !peers) return here(o); const h = here(o), p = await peers.devices(h.then((d) => (d.devices || []).filter((x) => x.video).flatMap((x) => x.addresses || []), () => [])), d = await h; if (!p.peers.length) return d; return { ...d, ok: true, devices: [...(d.devices || []), ...p.devices], peers: p.peers, ...(d.ok ? {} : { note: d.error }) };
    }
    async function here(o) { const [a, b] = await Promise.all([tvpipe.devices(o), roku.devices().catch(() => [])]); if (!a.ok) return b.length ? { ok: true, devices: b, note: a.error } : a; return { ...a, devices: together(a.devices, b) }; }
    /** Starts one thing on one TV or on several. One TV answers as it always did; of several, those that took it play on, and `failed` says which did not and why. */
    async function start(kind, body = {}) {
        const [others, rokus, webs, far] = split(body.to); if (far.length) return { ok: false, error: "a TV of another SweK takes the live picture and nothing else" }; if (webs.length) return { ok: false, error: "that takes a live picture and nothing else: Avatar Town's camera can show one to everybody" }; if (!rokus.length) return tvpipe.start(kind, body); if (kind !== "play") return { ok: false, error: "a Roku without AirPlay shows films and the live picture, not a whole page: switch AirPlay on in its settings if it has it" };
        if (others.length + rokus.length > tvpipe.MAX_TARGETS) return { ok: false, error: `name 1 to ${tvpipe.MAX_TARGETS} receivers` };
        const jobs = [...(others.length ? [[others, tvpipe.start(kind, { ...body, to: others.length === 1 ? others[0] : others })]] : []), ...rokus.map((t) => [[t], roku.play(t, body.url)])], all = await Promise.all(jobs.map(([, p]) => p.catch((e) => ({ ok: false, error: String((e && e.message) || e) })))), good = all.filter((r) => r.ok);
        if (!good.length) return all[0]; return { ok: true, session: good[0].session, sessions: good.map((r) => r.session), ...(good.length < all.length ? { failed: all.flatMap((r, i) => (r.ok ? [] : [{ to: jobs[i][0], error: r.error, code: r.code }])) } : {}) };
    }
    async function stop(id) { const whose = !id ? "" : (/^(roku|web|peer)-/.exec(String(id)) || ["", "tv"])[1], mine = (k) => !whose || whose === k; return (await Promise.all([mine("tv") ? tvpipe.stop(id) : [], mine("roku") ? roku.stop(id && String(id)) : [], web && mine("web") ? web.stop(id && String(id)) : [], peers && mine("peer") ? peers.stop(id && String(id)) : []])).flat(); }
    /** tvpipe's TVs for a live picture, through the door they have (tvpipeBridge.js attachLive), which takes this for the page itself. `first` tells how it began, `gone(why, code)` that it is over. */
    function piped(m, key, gone) {
        const on = {}; let tell, begun = false; const first = new Promise((ok) => { tell = ok; });
        tvpipe.attachLive({ on: (what, f) => { on[what] = f; }, close: () => {}, send: (text) => { const r = JSON.parse(text); if (r.type === "keyframe") key(); else if (r.type === "started") { begun = true; tell({ ok: true, session: r.session }); } else if (!begun) tell({ ok: false, error: r.error || r.why, code: r.code }); else gone(r.why || r.error, r.type === "error" ? r.code || "tv" : ""); } });
        on.message(JSON.stringify(m), false); return { first, frame: (data) => on.message(data, true), close: () => { on.close(); tell({ ok: false, error: "the page has gone" }); } };
    }
    /** What a page shows live, for every TV it names (the socket /tv/live). First it says { type: "start", to, width, height, fps, audio, title }, then it sends its pictures and its sound. It hears `started` with the
     *  sessions and with those that would not take it, `keyframe` when a whole picture is wanted, `left` when one of several is over, and `ended` when the last is. With { type: "end" } before it goes, a Roku, which is
     *  some seconds behind, still shows the rest; when it only goes, that is Stop. */
    function attachLive(ws, { owner = false } = {}) {
        let begun = false, shut = false, out = false, pipe = null, live = [], left = 0; const send = (o) => { try { ws.send(JSON.stringify(o)); } catch (e) { /* the page has gone */ } }, key = () => send({ type: "keyframe" }), close = () => { shut = true; try { ws.close(); } catch (e) { /* gone */ } }, no = (error, code) => { send({ type: "error", error, code }); close(); };
        const gone = (to, why, code) => { if (shut) return; if (--left > 0) return send({ type: "left", to, why }); send(code ? { type: "error", error: why, code } : { type: "ended", why }); close(); };
        ws.on("close", () => { shut = true; if (pipe) pipe.close(); if (!out) for (const l of live) l.stop(); });
        ws.on("message", (data, isBinary) => {
            if (!isBinary) return void said(data).catch((e) => no(String((e && e.message) || e), "tv")); if (pipe) pipe.frame(data); const f = live.length && tvpipe.parseLiveFrame(data); if (f) for (const l of live) if (l.raw) l.raw(data, f); else (f.audio ? l.pcm : l.video)(f.ptsUs, f.au);
        });
        async function said(data) {
            let m; try { m = JSON.parse(String(data)); } catch (e) { return send({ type: "error", error: "not JSON" }); } if (m.type === "end" && live.length) { out = true; for (const l of live) l.end(); return; }
            if (m.type !== "start" || begun) return m.type === "end" ? undefined : send({ type: "error", error: begun ? "already started" : "the first message is { type: 'start', to, width, height, fps }" }); begun = true;
            const T = tvpipe.checkTarget(m.to), L = tvpipe.checkLive(m), A = m.audio ? tvpipe.checkAudio(m.audio) : { ok: true, audio: null }; for (const c of [T, L, A]) if (!c.ok) return no(c.why); const [others, rokus, webs, far] = split(T.to), source = `canvas ${L.width}x${L.height}@${L.fps}`; if (webs.length && !(web && owner)) return no("only the owner of this engine may show something to everybody, with the page opened on its own computer or in its own network", "web-owner");
            if (far.length && !(peers && owner)) return no("only the owner of this engine may show something on another computer's TV, with the page opened on its own computer or in its own network", "peer-owner");
            if (others.length) pipe = piped({ ...m, to: others }, key, (why, code) => gone(others, why, code));
            const [a, b, c9, d9] = await Promise.all([pipe && pipe.first, rokus.length ? roku.live(rokus, { source, audio: A.audio, title: String(m.title || "SweK, live").slice(0, 80), ask: key, gone: (s, why) => gone(s.to, why || `${s.to[0]} ended it (from the TV)`, s.state === "failed" ? "roku" : "") }) : null,
                webs.length ? web.live(webs, { source, audio: A.audio, facts: { width: L.width, height: L.height, fps: L.fps, bitrate: Math.max(0, Math.min(5e7, Number(m.bitrate) || 0)) }, ask: key, gone: (s, why) => gone(s.to, why || "it was stopped", s.state === "failed" ? "web" : "") }) : null,
                far.length ? peers.live(far, { type: "start", width: L.width, height: L.height, fps: L.fps, bitrate: Math.max(0, Math.min(5e7, Number(m.bitrate) || 0)), ...(A.audio ? { audio: m.audio } : {}), title: String(m.title || "SweK, live").slice(0, 80) }, { ask: key, gone: (s, why) => gone(s.to, why || "it was stopped", s.state === "failed" ? "peer" : "") }) : null]);
            if (a && !a.ok) pipe = null; const all = [b, c9, d9].filter(Boolean), sessions = [...(a && a.ok ? [a.session] : []), ...all.flatMap((l) => l.good)], failed = [...(a && !a.ok ? [{ to: others, error: a.error, code: a.code }] : []), ...all.flatMap((l) => l.failed)];
            if (shut) { for (const l of all) l.stop(); return; } if (!sessions.length) return no(failed[0].error, failed[0].code); left = sessions.length; live = all.filter((l) => l.good.length); for (const l of live) l.go(); send({ type: "started", session: sessions[0], sessions, failed });
        }
    }
    return { status, devices, start, stop, answerPin: tvpipe.answerPin, attachLive };
}
module.exports = { createTvs, together, isRoku, isWeb, isPeer };
