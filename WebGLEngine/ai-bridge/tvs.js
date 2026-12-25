"use strict";
// WebGLEngine/ai-bridge/tvs.js -- 2026-12-25 -- ALL THE TVS OF THE HOUSE UNDER ONE NAME: WHAT TVPIPE REACHES, AND A ROKU WITHOUT AIRPLAY.
//
// The routes /tv/* (ai-bridge/server.js) were tvpipe's alone (tvpipeBridge.js). A Roku goes another way (rokuTv.js), and whoever picks a TV should not have to know which way that is. So this stands before
// both, with the same words as tvpipe's bridge: a TV called "roku:192.168.1.20" goes to the one, every other name to the other, and the lists and the sessions of both are read as one.
//   A Roku WITH AirPlay is found by tvpipe, and that way is the better one (no channel to add, a fraction of a second behind), so it is not listed twice.
//   What only tvpipe can do, mirroring a whole page and its test pattern, a Roku is not asked for, and that is said.
// SWEK_ROKU=off in the bridge's environment leaves the Rokus of the house alone (the gates that start a real bridge set it).
// Gate: tools/ship/rokuTv-selfcheck.mjs.
const isRoku = (t) => /^\s*roku:/i.test(String(t || ""));
/** tvpipe's TVs and the Rokus as one list, a Roku that tvpipe also sees only once. Pure. */
function together(tvs, rokus) { const there = new Set(tvs.filter((d) => d.video).flatMap((d) => (d.addresses || []).map((a) => String(a).replace(/^\[|\]?(:\d+)?$/g, "")))); return [...tvs, ...rokus.filter((r) => !r.addresses.some((a) => there.has(a)))]; }

function createTvs({ tvpipe, roku }) {
    const split = (to) => { const l = Array.isArray(to) ? to : [to]; return [l.filter((t) => !isRoku(t)), l.filter(isRoku)]; };
    function status() { const s = tvpipe.status(); return { ...s, sessions: [...s.sessions, ...roku.sessions()].sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)) }; }
    /** Where tvpipe is missing or fails, a Roku that was found is still offered, and `note` says what is wrong with the rest. */
    async function devices(o) { const [a, b] = await Promise.all([tvpipe.devices(o), roku.devices().catch(() => [])]); if (!a.ok) return b.length ? { ok: true, devices: b, note: a.error } : a; return { ...a, devices: together(a.devices, b) }; }
    /** Starts one thing on one TV or on several. One TV answers as it always did; of several, those that took it play on, and `failed` says which did not and why. */
    async function start(kind, body = {}) {
        const [others, rokus] = split(body.to); if (!rokus.length) return tvpipe.start(kind, body); if (kind !== "play") return { ok: false, error: "a Roku without AirPlay shows films and the live picture, not a whole page: switch AirPlay on in its settings if it has it" };
        if (others.length + rokus.length > tvpipe.MAX_TARGETS) return { ok: false, error: `name 1 to ${tvpipe.MAX_TARGETS} receivers` };
        const jobs = [...(others.length ? [[others, tvpipe.start(kind, { ...body, to: others.length === 1 ? others[0] : others })]] : []), ...rokus.map((t) => [[t], roku.play(t, body.url)])], all = await Promise.all(jobs.map(([, p]) => p.catch((e) => ({ ok: false, error: String((e && e.message) || e) })))), good = all.filter((r) => r.ok);
        if (!good.length) return all[0]; return { ok: true, session: good[0].session, sessions: good.map((r) => r.session), ...(good.length < all.length ? { failed: all.flatMap((r, i) => (r.ok ? [] : [{ to: jobs[i][0], error: r.error, code: r.code }])) } : {}) };
    }
    async function stop(id) { const [a, b] = await Promise.all([id && /^roku-/.test(String(id)) ? [] : tvpipe.stop(id), id && !/^roku-/.test(String(id)) ? [] : roku.stop(id && String(id))]); return [...a, ...b]; }
    return { status, devices, start, stop, answerPin: tvpipe.answerPin };
}
module.exports = { createTvs, together, isRoku };
