// WebGLEngine/ui/townLab.mjs -- 2026-12-24 -- THE PHYSICS LAB'S YARD, FOR THE TOWN'S PAGE: runs the experiment, shares it with whoever is in the town, and gives you its knobs.
//
// world/labYard.mjs is the physics, ui/labWorker.mjs the thread it runs in, world/labYardScene.mjs the picture. This is who runs it and who watches.
//
// ONE COMPUTER RUNS IT AND THE OTHERS ARE SENT WHERE ITS POINTS ARE. If each browser ran its own copy from the same settings they would agree until somebody touched one, and never again. So the
// page that chose the experiment runs it (createShare: `mine`), and says through the town's bridge (ai-bridge/routes/town.js) three times in every fifth of a second where every point is; the
// others draw that a third of a second late, smoothly. They push it by being there, and turn its knobs by asking the one who runs it. If that page goes, or goes quiet, the nearest friend with
// the lowest number starts the same experiment again. Alone in the town, nothing is sent anywhere.
//
// THE LAB'S AI (the red button) tries settings on copies of its own, on the bridge's computer and in a thread of its own (ai-bridge/labRun.js), and the board says what passed and what was
// refused. It sets nothing: a value it stands behind is a suggestion, and moving the knob there is for you to do.
// Gate: tools/ship/townLab-selfcheck.mjs.
"use strict";
import { YARD, FITS, settingsOf, bodiesOf, pack, unpack } from "../world/labYard.mjs";

export const LATE = 320, QUIET = 5000, BIG = 700;   // how far behind its owner a friend draws it, how long an owner may say nothing before a friend starts it again (ms), and from how many points one picture a step is enough
/** What the town starts these with instead of the lab's own default, which is a learned solver that takes a few tenths of a second a step without a graphics card. Its slider is there to turn it on. */
export const GENTLE = Object.freeze({ cloth: { solver: 0 }, soft: { solver: 0 }, rigid: { solver: 0 } });
export const newRun = (rand = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))) => [...rand(8)].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const plain = (o) => ({ ...o });

/** Who runs the experiment and what is said about it. No picture, no worker, no clock of its own: on = { run(id, set), stop(), ask(name, value) }. */
export function createShare({ word = newRun, on = {} } = {}) {
    let run = "", id = "", set = {}, mine = false, held = false, pending = false, sent = "", heard = false, by = 0, you = 0, status = "", things = [], look = null, told = 0, last = "", out = [], asks = [], q = 0, off = null; const looks = new Map(), frames = [], wish = new Map();
    const start = (i, s) => { run = word(); id = i; set = plain(s); mine = true; held = false; pending = heard; by = you; status = ""; things = []; look = null; told = 0; last = ""; out = []; asks = []; looks.clear(); frames.length = 0; wish.clear(); if (on.run) on.run(id, set, run); };
    const watch = (l) => { const was = mine; mine = held = pending = false; run = l.run; q = 0; looks.clear(); frames.length = 0; asks = []; wish.clear(); off = null; look = null; if (was && on.stop) on.stop(); };
    return {
        get run() { return run; }, get id() { return id; }, get mine() { return mine; }, get by() { return by; }, get you() { return you; }, get status() { return status; }, get things() { return things; }, get heard() { return heard; },
        /** The settings as they should be shown: what the owner says, but what you have just asked for until it answers. */
        settings(now) { const s = plain(set); for (const [k, w] of wish) if (now < w.until) s[k] = w.value; else wish.delete(k); return s; },
        start, set(name, value, now) { if (mine) { set[name] = value; if (on.ask) on.ask(name, value); } else { asks = asks.filter((a) => a[0] !== name).concat([[name, value]]).slice(-8); wish.set(name, { value, until: now + 1500 }); } },
        /** From the worker that runs it: where its points are now. */
        frame(m, now) { if (!mine || m.run !== run) return; if (m.look) look = m.look; if (m.things) things = m.things; if (m.status !== undefined) status = m.status; if (m.params) set = plain(m.params); if (heard && look) { out.push({ t: now, key: look.key, points: m.points }); if (out.length > 24) out.shift(); } },
        /** What to say in the next step to the bridge. */
        out() {
            const l = { see: { run: mine ? "" : run, q, look: Math.max(0, ...looks.keys()) } }; sent = ""; if (asks.length) { l.ask = asks; asks = []; } if (!mine || !heard) return l; if (pending) { l.take = { run, id, set }; sent = run; }
            const own = l.own = { run, set, status, things }; if (look && told !== look.key) own.look = look; const fit = look ? out.filter((f) => f.key === look.key && f.points.length === 3 * look.n) : []; out = []; if (!fit.length) return l;
            const n = look.n > BIG ? 1 : 3, some = []; for (let i = n; i > 0; i--) { const f = fit[Math.ceil(fit.length * (n - i + 1) / n) - 1]; if (some.at(-1) !== f) some.push(f); } const words = some.map((f) => [Math.round(f.t), f.key, pack(f.points)]); if (words.every((w) => w[2] === last)) return l; last = words.at(-1)[2]; own.frames = words; return l;
        },
        /** What the bridge said. near: whether there is a person here to run it for, and whether it should be you. */
        in(l, me, now, near = false) {
            you = me; const first = !heard; heard = true; if (!l) { if (mine) { pending = true; told = 0; last = ""; } else if (run) { run = ""; } return; }
            if (mine) { if (first && l.by) { watch(l); } else if (first || (pending && sent !== run)) { pending = true; return; } else if (l.run === run && l.by === you) { held = true; pending = false; by = you; told = l.has || 0; for (const [k, v] of l.asks || []) { set[k] = v; if (on.ask) on.ask(k, v); } return; } else if (held || sent === run) watch(l); else { pending = true; return; } }
            if (l.run !== run) watch(l); by = l.by; id = l.id; set = plain(l.set); status = l.status; things = l.things || []; q = l.q; if (l.look) { looks.set(l.look.key, l.look); if (looks.size > 40) looks.delete(looks.keys().next().value); }
            for (const [t, key, b] of l.frames || []) { const p = looks.has(key) ? unpack(b) : null; if (p && p.length === 3 * looks.get(key).n) frames.push({ t, key, points: p }); } while (frames.length > 40) frames.shift(); if ((l.frames || []).length) { const d = now - l.frames.at(-1)[0]; off = off === null || d < off || d > off + 1500 ? d : off + 0.02 * (d - off); }
            if (near && Object.hasOwn(FITS, id) && (!by || l.quiet > QUIET)) start(id, set);
        },
        /** A friend's picture of it now: { look, points } or null. The two words nearest the moment, mixed when they are of the same shape. */
        play(now, into) {
            if (mine || !frames.length) return null; const t = now - off - LATE; while (frames.length > 2 && frames[1].t <= t) frames.shift(); const [a, b] = frames, f = b && b.t <= t ? b : a, l = looks.get(f.key); if (!l) return null; if (!b || f === b || a.key !== b.key || b.t <= a.t) return { look: l, points: f.points };
            const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), n = a.points.length, p = into && into.length === n ? into : new Float32Array(n); for (let i = 0; i < n; i++) p[i] = a.points[i] + (b.points[i] - a.points[i]) * k; return { look: l, points: p };
        },
    };
}

// ---- words for the boards
export const nameOf = (def) => (def ? String(def.label).split(/\s{2,}| -- |:| \(/)[0].trim() : "");
const value = (c) => { const v = c && typeof c === "object" ? (Number.isFinite(c.iterations) ? c.iterations : Object.values(c).find(Number.isFinite)) : c; return typeof v === "number" ? String(+v.toPrecision(3)) : v === undefined || v === null ? "?" : String(v).slice(0, 20); };
const long = (ms) => (ms < 950 ? "under a second" : ms < 90000 ? Math.round(ms / 1000) + " s" : Math.round(ms / 60000) + " minutes"), ago = (ms) => (ms < 60000 ? "just now" : ms < 5400000 ? Math.round(ms / 60000) + " min ago" : Math.round(ms / 3600000) + " h ago");
/** The AI's board from /roundhouse/lab-last (ai-bridge/labRun.js). null: nobody answered. */
export function verdictOf(state, SCENES = {}) {
    const title = "The lab's AI"; if (!state) return { title, small: "It works from the SweK server, and none answered here.", lines: [] }; const knob = (r, id) => { const p = SCENES[id] && SCENES[id].params.find((q) => (r.knobs || []).includes(q.name)); return p ? p.label.split(/ [0-9(]/)[0] : (r.knobs || []).join(", "); };
    if (state.running) return { title, small: "Testing the " + nameOf(SCENES[state.running.scene]).toLowerCase() + " on copies of its own: " + long(state.running.ms) + " so far" + (state.waiting ? ", and " + state.waiting + " more waiting" : "") + ".", lines: [] };
    const l = state.last; if (!l) return { title, small: "Press the red button. It tries settings of its own on copies, and checks them against something it cannot argue with.", lines: [] }; const small = nameOf(SCENES[l.scene]) + (l.sheet ? ", " + l.sheet.toLowerCase() : "") + ": " + ago(l.ago) + ", in " + long(l.ms); if (l.error) return { title, small, lines: [{ text: "It stopped: " + l.error, mark: "" }] };
    const lines = []; for (const r of l.runs.slice(0, 2)) { const k = knob(r, l.scene); for (const s of r.scored.slice(0, 6)) lines.push({ text: k + " " + value(s.candidate) + (s.pass === true ? " passed" : s.pass === false ? " refused" + (r.why && value(s.candidate) === value(r.greedy) && !r.greedyPass ? ": " + r.why : "") : " not needed"), mark: s.pass === true ? "yes" : s.pass === false ? "no" : "-" }); lines.push({ text: r.accepted === null ? "It stands behind none of them." : "It suggests " + value(r.accepted) + ". Nothing was changed.", mark: "" }); } return { title, small, lines };
}
/** The sign for what another computer the SweK server knows is running, or the server's own: from its /fabric/whoami, read by tools/roundhouse/activity.mjs. The server's own lab tests are on the board already. null when nothing is running. */
export function signOf(A, me, now = Date.now()) {
    const rows = [...((me && me.peers) || []), me && me.doing && me.doing.unit !== "test" ? me : null].filter(Boolean).map((c) => [String(c.name || c.url || "another computer").slice(0, 24), c.doing]), on = rows.map(([who, r]) => [who, A.readActivity(r, now)]).filter(([, a]) => a.state === "running"); if (!on.length) return null;
    const [who, a] = on[0], m = a.maxRounds; return { title: "On " + who, text: A.describe(a).text + (on.length > 1 ? ", and " + (on.length - 1) + " more elsewhere" : ""), part: a.round !== null && m ? a.round / m : null };
}

/**
 * The yard in the page. scene: three.js's. panel: the element its knobs go in. me() and folk() -> { x, y, z, kind } of you and of the others in the room; who(n) -> a friend's name.
 * live(): whether the town is on the screen at all; watched(): whether Town TV is on the air, which counts as somebody standing there (2026-12-25); busy(): whether you are talking to somebody, when the knobs are put away but the experiment goes on. open(): whether everybody can see the town, on YouTube or Twitch: then the boards name no friend and no computer. go(id, set): opens the experiment in the lab's own page. say(text): a line for the reader of the screen. first: { id, set } to begin with.
 */
export async function createTownLab({ scene, panel, me, folk, who = () => "", go = () => {}, first = null, back = () => {}, data = {}, live = () => true, watched = () => false, busy = () => false, open = () => false }) {
    const { createLabYard } = await import("../world/labYardScene.mjs"), { controlAt } = await import("../world/townControls.mjs"), yard = createLabYard(scene), $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; };
    let SCENES = null, FORMULAS = {}, worker = null, latest = null, shown = 0, resting = false, near = false, held = null, spare = null, bad = "", verdict = null, rows = null, sign = null, asked = -1e9, signed = -1e9, words = "", closing = false; const clock = () => performance.now();
    const share = createShare({ on: { run(id, set, run) { bad = ""; latest = null; if (!worker) try { worker = new Worker(new URL("./labWorker.mjs", import.meta.url), { type: "module" }); worker.onmessage = ({ data: m }) => { if (m.run !== share.run) return; if (m.error) { bad = m.error; return; } share.frame(m, clock()); if (m.look) latest = { look: m.look }; if (latest) { latest.points = m.points; latest.fresh = true; } data.labSteps = String(m.steps); data.labHits = String(m.hits); }; worker.onerror = (e) => { bad = "it could not be started here" + (e.message ? ": " + e.message : ""); }; } catch (e) { bad = String(e.message || e); return; } worker.postMessage({ do: "start", run, id, set }); }, stop() { if (worker) worker.terminate(); worker = null; latest = null; }, ask(name, v) { if (worker) worker.postMessage({ do: "set", name, value: v }); } } });
    const load = async () => { const m = await import("../physics/labBench.mjs"); SCENES = m.SCENES; FORMULAS = m.FORMULAS || {}; fill(); }, choose = (id, set) => { if (!Object.hasOwn(FITS, id) || !SCENES || !SCENES[id]) return false; share.start(id, settingsOf(SCENES[id], { ...GENTLE[id], ...set })); panelFor = ""; return true; };
    const again = () => choose(share.id, share.settings(clock())), along = (by) => { const all = Object.keys(SCENES).filter((id) => Object.hasOwn(FITS, id)), i = all.indexOf(share.id); choose(all[(i + by + all.length) % all.length]); }, getJson = async (u) => { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) { const j = await r.json().catch(() => null); throw new Error((j && j.message) || u + " answered " + r.status); } return r.json(); };

    // the lab's AI: the red button, and the board that says what it found
    const rowOf = (id) => (rows ? rows.find((r) => r.scene === id) || null : null);
    async function test() {
        const id = share.id, sheet = id === "cloth" ? ["HANG", "DRAPE", "TWIST"][Math.round(share.settings(clock()).scene || 0)] : null, r = rowOf(id); note.textContent = r && !r.registered ? "The AI has no test for this one. " + (r.reason || "") : "The AI is testing it, on copies of its own\u2026"; if (r && !r.registered) return; asked = -1e9; verdict = { ...(verdict || {}), running: { scene: id, sheet: sheet || "", ms: 0 }, waiting: 0 };
        try { const j = await getJson("/roundhouse/lab-scene-run?scene=" + encodeURIComponent(id) + (sheet ? "&sheet=" + sheet : "")), t = j.runs.map((q) => (q.accepted === null || q.accepted === undefined ? "none of its settings passed" : "it suggests " + value(q.accepted))).join("; "); note.textContent = "The AI has finished: " + t + ". Nothing was changed."; } catch (e) { note.textContent = "The AI could not test it: " + e.message; } asked = -1e9;
    }
    async function look() { const now = clock(); if (now - asked > (verdict && verdict.running ? 1500 : 6000)) { asked = now; if (!rows) try { rows = (await getJson("/roundhouse/lab-scenes")).scenes; } catch (e) {} try { verdict = await getJson("/roundhouse/lab-last"); } catch (e) { verdict = null; } } if (now - signed > 20000) { signed = now; try { const A = await import("../tools/roundhouse/activity.mjs"); sign = signOf(A, await getJson("/fabric/whoami")); } catch (e) { sign = null; } } }

    // the same knobs on the page, for a keyboard, a small screen and a screen reader
    let panelFor = ""; const pick = $("select", { ariaLabel: "The experiment in the yard" }), knobs = $("div"), reading = $("p", { className: "reading" }), note = $("p", { className: "note" }); note.setAttribute("role", "status"); const title = $("summary"), all = $("details", {}, title, pick, knobs, reading, $("div", { className: "row" }, $("button", { type: "button", textContent: "Start again", onclick: () => { again(); back(); } }), $("button", { type: "button", textContent: "AI, test it", onclick: () => { test(); back(); } }), $("button", { type: "button", textContent: "Open the full lab", onclick: () => go(share.id, share.settings(clock())) })), note); panel.replaceChildren(all); pick.onchange = () => { choose(pick.value); back(); };
    function fill() { pick.replaceChildren(...Object.entries(SCENES).filter(([id]) => Object.hasOwn(FITS, id)).map(([id, d]) => new Option(nameOf(d), id))); }
    function show(now) {
        const id = share.id, def = SCENES && SCENES[id]; if (!def) return; const s = settingsOf(def, share.settings(now)); if (panelFor !== id) { panelFor = id; pick.value = id; title.textContent = "Physics lab: " + nameOf(def).toLowerCase(); note.textContent = ""; knobs.replaceChildren(...def.params.map((p) => { const o = $("output"), i = $("input", { type: "range", min: p.min, max: p.max, step: p.step, name: p.name, value: s[p.name] }); i.oninput = () => { o.textContent = i.value; share.set(p.name, +i.value, clock()); }; i.onpointerup = () => back(); o.textContent = i.value; return $("label", {}, $("span", { textContent: p.label }), i, o); })); }
        for (const i of knobs.querySelectorAll("input")) if (document.activeElement !== i && +i.value !== s[i.name]) { i.value = s[i.name]; i.nextSibling.textContent = i.value; }
        const text = bad ? "It could not be run here: " + bad : share.status; if (reading.textContent !== text) reading.textContent = text; const whose = share.mine ? "Running on this computer" : share.by ? "Running on " + ((!open() && who(share.by)) || "a friend") + "'s computer" : "Waiting for somebody to run it";
        yard.about({ title: nameOf(def), who: whose, status: text, formula: (FORMULAS[id] || {}).formula || "" }); yard.desk(id, def.params, s, { onSet: (k, v) => share.set(k, v, clock()), again, test, last: () => along(-1), next: () => along(1) }); const r = rowOf(id); yard.words(r && !r.registered ? "No AI test" : "AI, test it"); yard.verdicts(verdictOf(verdict, SCENES)); yard.running(open() ? null : sign);
    }
    const away = (p) => Math.hypot(p.x - YARD.x, p.z - YARD.z), people = () => [me(), ...folk().filter((p) => !p.kind)];
    /** Whether it need run at all: not when nobody is near it, nor when this page is hidden and no friend is there to see. The page calls this too, when it stops drawing. */
    const settle = () => { const rest = share.mine && !watched() && (Math.min(...people().map(away)) > YARD.rest || (!live() && !folk().some((p) => !p.kind && away(p) < YARD.rest))); if (rest !== resting) { resting = rest; if (worker) worker.postMessage({ do: "rest", on: rest }); } return resting; };
    return {
        share, yard, choose, again, test, settle, get near() { return near; }, get resting() { return resting; }, data, points: () => spare,
        async step(dt) {
            const now = clock(), all = people(), close = watched() ? 0 : Math.min(...all.map(away)), here = live(); if (!SCENES) { if (close < YARD.wake || first) { if (!closing) { closing = true; load().catch((e) => { bad = String(e.message || e); }); } } return; }
            if (!share.run && share.heard !== null && close < YARD.wake && (!folk().some((p) => !p.here) || share.heard)) { const f = first && Object.hasOwn(FITS, first.id) ? first : { id: "balloon", set: {} }; choose(f.id, f.set); first = null; }
            settle(); near = here && !busy() && away(me()) < YARD.reach; panel.hidden = !near;
            if (share.mine && worker && !resting) worker.postMessage({ do: "folk", bodies: bodiesOf([me(), ...folk()]) }); const pic = share.mine ? (latest && latest.fresh ? latest : null) : share.play(now, spare); if (pic) { if (pic.look !== yard.look()) yard.shape(pic.look); yard.place(pic.points); spare = pic.points; if (latest) latest.fresh = false; }
            if (now - shown > 180) { shown = now; show(now); if (here && close < YARD.wake) look(); data.lab = share.id; data.labMine = String(share.mine); data.labBy = String(share.by); } yard.step(dt, !!share.run && !resting);
        },
        /** For the bridge: ui/townFriends.mjs calls these in every step. */
        out: () => share.out(), in(l, you, room) { const gone = l && l.quiet > QUIET ? l.by : 0, others = [...room.values()].filter((p) => p.n !== gone && !p.kind && !/^[a-z]+\//.test(p.doing || "")), close = [{ n: you, ...me() }, ...others].filter((p) => away(p) < YARD.wake).map((p) => p.n); share.in(l, you, clock(), !!SCENES && live() && close.length > 0 && Math.min(...close) === you); },
        /** What a real fingertip can press (world/townTouch.mjs). */ controls: () => (away(me()) < YARD.reach ? yard.controls() : []),
        /** A press in the picture: takes hold of whichever control is under it. */
        press(caster) { if (away(me()) > YARD.reach + 3) return false; held = controlAt(yard.controls(), caster); if (held) held.take(caster.ray); return !!held; }, over: (caster) => near && !!controlAt(yard.controls(), caster), drag(caster) { if (held) held.drag(caster.ray); return !!held; }, drop() { const was = held; held = null; if (was) was.drop(); return !!was; },
        focus() { if (!near) return false; all.open = true; pick.focus(); return true; },
        hint() { if (!near || !SCENES || !SCENES[share.id]) return ""; const n = nameOf(SCENES[share.id]).toLowerCase(); return "The physics lab's yard: " + n + ". " + (FITS[share.id].touch ? "Walk into it to push it, or turn its knobs on the desk." : "It cannot be pushed, but the desk turns its knobs."); },
        /** Another tab has the lab open and turned a knob there. */
        follow(id, set) { if (!share.mine || !SCENES || !SCENES[id]) return; if (id !== share.id) choose(id, set); else { const was = share.settings(clock()), to = settingsOf(SCENES[id], { ...was, ...set }); for (const k of Object.keys(to)) if (to[k] !== was[k]) share.set(k, to[k], clock()); } },
        leave() { if (worker) worker.terminate(); worker = null; yard.leave(); panel.replaceChildren(); panel.hidden = true; },
    };
}
/** What the guest's brain on another computer asks of the bridge, and the things it is told of, moving smoothly between two words about them (world/labYard.mjs's seenFrom). */
export function createLabEyes({ late = 260 } = {}) {
    let run = "", a = null, b = null; return { out: () => ({ see: { things: true } }), in(l, now) { const t = l && Array.isArray(l.things) && l.things.length ? l.things : null; if (!t) { a = b = null; run = ""; return; } if (l.run !== run || !b || b.things.length !== t.length) { run = l.run; a = null; b = { t: now, things: t }; return; } a = { t: now - late, things: this.at(now) || b.things }; b = { t: now, things: t }; },
        at(now) { if (!b) return null; if (!a) return b.things; const k = Math.max(0, Math.min(1, (now - late - a.t) / Math.max(1, b.t - a.t))); return b.things.map((q, i) => q.map((v, c) => a.things[i][c] + (v - a.things[i][c]) * k)); }, get run() { return run; } };
}
