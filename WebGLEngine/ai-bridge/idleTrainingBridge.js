// WebGLEngine/ai-bridge/idleTrainingBridge.js -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/idleTraining-selfcheck.mjs. The rules are brain/idleTraining.mjs's; this file has the clock, the process and the file.
//
//   GET  /idle-training/status   the panel's whole picture
//   POST /idle-training/beat     { page, idleS }: an open server.html says how long nobody has touched it (every 30 s)
//   POST /idle-training/mode     { mode }      POST /idle-training/set    { share, on: [trainings], model }
//   POST /idle-training/ask      the AI is asked for a proposal now      POST /idle-training/try     { id }: a proposal, flown now
//   POST /idle-training/drop     { id }: a proposal, not wanted
//   POST /idle-training/decide   { id, keep }: a winner that waits      POST /idle-training/reset   { training }: back to the engine's own settings
//   POST /idle-training/stop     ends the try that runs and switches the mode off
//
// Every route is for trusted callers only (they start a process). ONE child process at a time, forked with no shell and no arguments: what it may run is brain/idleTraining.mjs's fixed menu. The only AI asked is Ollama on this computer
// (ai-bridge/aiProviders.js ollamaChat), so nothing is sent outside and nothing is paid. Everything is remembered in ~/.voxelbridge/idle-training.json; no file of the engine is written.
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process");
const { createRegistry, checks } = require("./routeRegistry.js");
const RE_MODEL = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,79}$/;

function createIdleTraining(deps = {}) {
    const d = Object.assign({ home: process.env.SWEK_IDLETRAINING_HOME || path.join(os.homedir(), ".voxelbridge"), now: Date.now, hour: () => new Date().getHours(), every: 5000, cpus: () => os.cpus(),
        fork: () => cp.fork(path.join(__dirname, "idleTrainingWorker.mjs"), [], { stdio: ["ignore", "ignore", "ignore", "ipc"], execArgv: [] }), ask: (q, o) => require("./aiProviders.js").ollamaChat(q, o) }, deps);
    const file = path.join(d.home, "idle-training.json"), pages = new Map(); let I = null, S = null, run = null, leaving = null, asking = false, askAfter = 0, note = "", busy = 0, last = null, chosen = null, timer = null, loading = null, closed = false;
    const blank = () => ({ mode: "off", share: 0.5, on: Object.keys(I.TRAININGS), model: "", n: 0, turn: 0, kept: {}, proposals: [], waiting: [], tried: [] });
    const nowOf = (id) => S.kept[id] || { picks: I.standard(id), params: null };
    const save = () => { fs.mkdirSync(d.home, { recursive: true }); const t = file + ".tmp"; fs.writeFileSync(t, JSON.stringify(S)); fs.renameSync(t, file); };
    // a file that was cut off or that names what is no longer on a menu is not trusted: what is wrong with it is left out
    function read() {
        const b = blank(); let j = null; try { j = JSON.parse(fs.readFileSync(file, "utf8")); } catch { /* none yet, or not whole */ } if (!j || typeof j !== "object") return b; const list = (x) => (Array.isArray(x) ? x.filter((t) => t && !I.offMenu(t.training, t.picks) && (!t.against || !I.offMenu(t.training, t.against))) : []);
        return { mode: Object.hasOwn(I.MODES, j.mode) ? j.mode : b.mode, share: I.RULES.shares.includes(j.share) ? j.share : b.share, on: Array.isArray(j.on) ? b.on.filter((id) => j.on.includes(id)) : b.on, model: RE_MODEL.test(j.model) ? j.model : "", n: Number.isInteger(j.n) && j.n > 0 ? j.n : 0, turn: Number.isInteger(j.turn) ? j.turn : 0,
            kept: Object.fromEntries(Object.entries(j.kept || {}).filter(([id, k]) => k && !I.offMenu(id, k.picks))), proposals: list(j.proposals), waiting: list(j.waiting), tried: list(j.tried) };
    }
    const ready = () => loading || (loading = import("../brain/idleTraining.mjs").then((m) => { I = m; S = read(); }));
    const triedSet = (id) => new Set([...S.tried, ...S.proposals, ...S.waiting].filter((t) => t.training === id).map((t) => I.keyOf(id, t.picks, t.against)));

    /** The share of the processor that others use, since the last call: all of it less what the try may use. */
    function measure() { const c = d.cpus().map((x) => x.times), sum = c.reduce((a, t) => a + t.user + t.nice + t.sys + t.irq + t.idle, 0), idle = c.reduce((a, t) => a + t.idle, 0); if (last && sum > last.sum) { const all = 1 - (idle - last.idle) / (sum - last.sum); busy = Math.max(0, all - (run && !run.paused ? S.share / c.length : 0)); } last = { sum, idle }; }
    function situation(asked) { const t = d.now(), live = [...pages.values()].filter((p) => t - p.at <= I.RULES.beatS * 1000); return I.mayRun({ mode: S.mode, asked, busy, hour: d.hour(), beatS: live.length ? 0 : Infinity, idleS: live.length ? Math.min(...live.map((p) => p.idleS + (t - p.at) / 1000)) : 0 }); }

    /** Ends a process and watches it go: until its own exit is seen nothing else starts and the panel says "stopping"; after 5 s it is ended the hard way. */
    function quit(child, hard = false) { if (!hard) child.once("exit", () => { if (leaving && leaving.child === child) leaving = null; }); leaving = { child, at: d.now(), hard }; try { child.kill(hard ? "SIGKILL" : "SIGTERM"); } catch { /* its exit is what counts */ } }

    function start(p, asked) {
        const against = nowOf(p.training), child = d.fork(); S.n++; S.proposals = S.proposals.filter((x) => x !== p); const me = (run = { child, p: { ...p, against: against.picks }, n: S.n, at: 0, asked, paused: false, since: d.now(), over: false }); save();
        const end = (what, gone) => { if (me.over) return; me.over = true; if (run === me) run = null; if (!gone) quit(child); what(); if (!closed) save(); };
        child.on("message", (m) => { if (!m) return; if (typeof m.at === "number") me.at = m.at; else if (m.failed) end(() => { note = "the try failed: " + String(m.failed).slice(0, 200); }); else if (m.done) end(() => finish(me, m.done)); });
        child.on("exit", (code) => end(() => { if (!me.stopped) note = `the try ended before it was done (${code})`; }, true)); child.on("error", (e) => end(() => { note = "the try could not start: " + e.message; }, true));
        child.send({ id: p.training, picks: p.picks, against: { picks: against.picks, params: against.params || null }, n: S.n, share: S.share });
    }
    function finish(me, r) {
        const p = me.p, T = I.TRAININGS[p.training], row = { training: p.training, picks: p.picks, against: p.against, by: p.by, why: p.why || "", n: me.n, gain: r.first.gain, error: r.first.error, second: r.second ? r.second.gain : null, better: !!r.better, when: d.now() };
        S.tried.unshift(row); if (T.kind === "gpu" && !nowOf(p.training).params && r.keptParams) S.kept[p.training] = { picks: p.against, params: r.keptParams, when: d.now(), own: true };   // the engine's own settings, trained once, so that every later try meets the same network
        if (r.better) S.waiting.push({ ...row, id: "w" + me.n, params: r.params || null }); S.tried = S.tried.slice(0, 2000); note = "";
    }
    async function propose(id, ai) {
        const now = nowOf(id).picks, tried = triedSet(id), mine = (why) => { const picks = I.fromMenu(id, now, tried); return picks && { training: id, picks, against: now, by: "menu", why }; };
        if (!ai) return mine(""); if (d.now() < askAfter) return mine("the AI did not answer"); asking = true;
        try {
            const a = await d.ask(I.question(id, now, S.tried.filter((t) => t.training === id)), { model: S.model || undefined, timeout: 180000 }); if (!a || !a.ok) { askAfter = d.now() + 600000; note = "Ollama did not answer (" + String((a && a.error) || "no answer").slice(0, 120) + "): the menu chooses for now"; return mine("the AI did not answer"); }
            const r = I.readAnswer(id, a.text, now, tried); note = ""; return r.refused ? mine(`the AI's answer was not used: ${r.refused}`) : { training: id, picks: r.picks, against: now, by: "ai", why: r.why };
        } finally { asking = false; }
    }
    /** The next training in turn that is switched on, has something left on its menu, and has no winner waiting (a winner would change what the next one is held against). */
    const nextOne = () => { for (let i = 0; i < S.on.length; i++) { const id = S.on[(S.turn + i) % S.on.length]; if (S.waiting.some((w) => w.training === id) || !I.fromMenu(id, nowOf(id).picks, triedSet(id))) continue; S.turn = (S.on.indexOf(id) + 1) % S.on.length; return id; } return null; };
    async function tick() {
        if (closed) return; await ready(); measure();
        if (leaving) { if (!leaving.hard && d.now() - leaving.at > 5000) quit(leaving.child, true); return; }
        if (run) { const s = situation(run.asked); if (!s.run !== run.paused) { run.paused = !s.run; run.child.send(run.paused ? "pause" : "go"); } return; }
        if (asking || S.mode === "off") return; const m = I.MODES[S.mode];
        if (!m.runs) { if (S.proposals.length < 1 && d.now() >= askAfter && situation(false).run === false && idleNow()) await suggest(); return; }
        if (!situation(false).run) return; const id = chosen ? null : nextOne(); if (!chosen && !id) return;
        // what was chosen is kept until it can start: an AI that thinks on the processor makes the computer busy itself, and its answer was thrown away each time (seen 2026-12-30 with a real Ollama)
        if (!chosen) { const mode = S.mode, p = await propose(id, !!m.ai); if (S.mode === mode) chosen = p; if (!chosen || run || leaving || closed || !situation(false).run) return; }
        const p = chosen; chosen = null; if (fits(p)) start(p, false);
    }
    /** Is what was chosen a while ago still wanted? The training is on, no winner waits, the settings it was held against are still the ones in use, and it was not tried since. */
    const fits = (p) => I.MODES[S.mode].runs && S.on.includes(p.training) && !I.offMenu(p.training, p.picks) && !S.waiting.some((w) => w.training === p.training) && I.keyOf(p.training, p.against, p.against) === I.keyOf(p.training, nowOf(p.training).picks, nowOf(p.training).picks) && !triedSet(p.training).has(I.keyOf(p.training, p.picks, p.against));
    const idleNow = () => I.mayRun({ mode: "idle", busy, hour: d.hour(), beatS: 0, idleS: Math.min(...[...pages.values()].filter((p) => d.now() - p.at <= I.RULES.beatS * 1000).map((p) => p.idleS + (d.now() - p.at) / 1000), Infinity) }).run && pages.size > 0;
    async function suggest() { if (asking) return { ok: false, error: "already asking" }; if (S.proposals.length >= I.RULES.suggestions) return { ok: false, error: "three proposals are waiting: try or drop one first" }; const id = nextOne(); if (!id) return { ok: false, error: "nothing left to propose, or a winner waits for you" }; const p = await propose(id, true); if (!p) return { ok: false, error: "nothing left to propose" }; S.proposals.push({ ...p, id: "p" + d.now().toString(36) + S.proposals.length }); save(); return { ok: true }; }
    function halt() { if (run) { run.stopped = true; run.over = true; quit(run.child); run = null; } }

    const pub = (t) => { const { params, ...rest } = t; return rest; };
    function status() {
        const s = situation(run ? run.asked : false); return { ok: true, mode: S.mode, modes: Object.entries(I.MODES).map(([id, m]) => ({ id, label: m.label, says: m.says })), share: S.share, shares: I.RULES.shares, model: S.model, note, asking,
            state: run ? (run.paused ? "paused: " + s.why : "running") : leaving ? "stopping the last try" : S.mode === "off" ? "off" : asking ? "asking the AI" : I.MODES[S.mode].runs && s.run && !nextLeft() ? "nothing left to try: decide on what waits, or everything on the menu was tried" : s.why, running: run ? { ...pub(run.p), n: run.n, at: run.at, paused: run.paused } : null,
            trainings: Object.entries(I.TRAININGS).map(([id, T]) => ({ id, name: T.name, what: T.what, score: T.score, better: T.better, unit: T.unit, on: S.on.includes(id), now: nowOf(id).picks, standard: I.standard(id), changed: !!(S.kept[id] && !S.kept[id].own), menu: T.menu, tries: S.tried.filter((t) => t.training === id).length })),
            proposals: S.proposals.map(pub), waiting: S.waiting.map(pub), history: S.tried.slice(0, I.RULES.history) };
    }
    const nextLeft = () => S.on.some((id) => !S.waiting.some((w) => w.training === id) && I.fromMenu(id, nowOf(id).picks, triedSet(id)));
    const does = {
        beat(q) { if (typeof q.page !== "string" || !/^[a-z0-9]{4,24}$/.test(q.page) || !(q.idleS >= 0 && q.idleS < 1e8)) return { ok: false, error: "page and idleS" }; for (const [k, p] of pages) if (d.now() - p.at > I.RULES.beatS * 1000) pages.delete(k); if (pages.size < 50 || pages.has(q.page)) pages.set(q.page, { at: d.now(), idleS: q.idleS }); if (!timer && d.every) { timer = setInterval(() => { tick().catch((e) => { note = String((e && e.message) || e).slice(0, 200); }); }, d.every); if (timer.unref) timer.unref(); } return { ok: true, mode: S.mode }; },
        mode(q) { if (typeof q.mode !== "string" || !Object.hasOwn(I.MODES, q.mode)) return { ok: false, error: "no such mode" }; S.mode = q.mode; chosen = null; if (q.mode === "off") halt(); askAfter = 0; note = ""; save(); return { ok: true }; },
        set(q) { if (q.share !== undefined && !I.RULES.shares.includes(q.share)) return { ok: false, error: "share" }; if (q.on !== undefined && !(Array.isArray(q.on) && q.on.every((id) => typeof id === "string" && Object.hasOwn(I.TRAININGS, id)))) return { ok: false, error: "no such training" }; if (q.model !== undefined && q.model !== "" && !(typeof q.model === "string" && RE_MODEL.test(q.model))) return { ok: false, error: "that is not a model's name" };
            if (q.share !== undefined) S.share = q.share; if (q.on !== undefined) S.on = Object.keys(I.TRAININGS).filter((id) => q.on.includes(id)); if (q.model !== undefined) { S.model = q.model; askAfter = 0; } save(); return { ok: true }; },
        async ask() { if (S.mode === "off") return { ok: false, error: "background training is off" }; askAfter = 0; return suggest(); },
        try(q) { const p = S.proposals.find((x) => x.id === q.id); if (!p) return { ok: false, error: "no such proposal" }; if (S.mode === "off") return { ok: false, error: "background training is off" }; if (run) return { ok: false, error: "a try is running" }; if (leaving) return { ok: false, error: "the last try is still stopping" }; start(p, true); return { ok: true }; },
        drop(q) { const n = S.proposals.length; S.proposals = S.proposals.filter((x) => x.id !== q.id); if (S.proposals.length === n) return { ok: false, error: "no such proposal" }; save(); return { ok: true }; },
        decide(q) { const w = S.waiting.find((x) => x.id === q.id); if (!w || typeof q.keep !== "boolean") return { ok: false, error: "no such result" }; S.waiting = S.waiting.filter((x) => x !== w); const row = S.tried.find((t) => t.n === w.n); if (row) row.kept = q.keep; if (q.keep) { S.kept[w.training] = { picks: w.picks, params: w.params, when: d.now() }; S.proposals = S.proposals.filter((p) => p.training !== w.training); } save(); return { ok: true }; },
        reset(q) { if (typeof q.training !== "string" || !Object.hasOwn(I.TRAININGS, q.training)) return { ok: false, error: "no such training" }; if (run && run.p.training === q.training) halt(); delete S.kept[q.training]; S.waiting = S.waiting.filter((w) => w.training !== q.training); S.proposals = S.proposals.filter((p) => p.training !== q.training); save(); return { ok: true }; },
        stop() { halt(); chosen = null; S.mode = "off"; save(); return { ok: true }; },
    };
    return { ready, tick, status: async () => { await ready(); return status(); }, act: async (name, q) => { await ready(); return does[name](q && typeof q === "object" ? q : {}); }, names: Object.keys(does), close() { closed = true; if (timer) clearInterval(timer); halt(); } };
}

const one = createIdleTraining(), registry = createRegistry("/idle-training"), DENY = "/idle-training/* starts processes and is host, session or LAN only", guarded = (handler) => ({ check: checks.trusted, denyDetail: DENY, handler });
registry.get("/idle-training/status", guarded((_q, _rq, _rs, c) => one.status().then((r) => c.sendJson(r))));
for (const name of one.names) registry.post("/idle-training/" + name, guarded((q, _rq, _rs, c) => one.act(name, q).then((r) => c.sendJson(r))));
const ROUTES = new Set(["/idle-training/status", ...one.names.map((n) => "/idle-training/" + n)]), owns = (url) => ROUTES.has(String(url || "").split("?")[0]);
function handle(req, res, ctx = {}) { registry.handle(req, res, Object.assign({}, ctx, { sendJson: ctx.sendJson || ((o, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); }) })); }
process.on("exit", () => one.close());
module.exports = { owns, handle, createIdleTraining, _routes: ROUTES };
