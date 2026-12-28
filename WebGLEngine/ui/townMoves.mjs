// WebGLEngine/ui/townMoves.mjs -- 2026-12-27 -- "MY MOVES" IN AVATAR TOWN: your avatar does what you do. Keith: "Avatar copies my moves".
//
// Two ways in. A film of you (a file, or straight from your phone: move-film.html) is looked at picture by picture and becomes a move that is kept. Or the webcam: your avatar copies you as you go,
// roughly, and what you do can be recorded and is then worked out properly, looking forward and back (world/moveSolve.mjs says how, world/moveBody.mjs puts it on any avatar).
// Moves are kept in this browser (IndexedDB), can be saved as files and opened again, played once or over and over, and Ada and Bo can join in. They are played wherever you stand: in the town, or in
// your own scanned room, whose walls stop you. Friends in your town see them.
// WHERE THE PICTURES GO: nowhere. The film and the webcam's pictures are looked at in this page and not kept; a phone's film rests on this computer until the page has taken it. The camera is on only
// while its button says so. The tracker itself is fetched from the internet the first time. Gate: tools/ship/townMoves-selfcheck.mjs.
"use strict";
import { LINES, openCamera, openReader, readVideo } from "../face/MediaPipePoseTracker.js";
import { SIZE, createLive, hearPose, lasts, mixPose, readMove, solve, tellPose, writeMove } from "../world/moveSolve.mjs";

const MOST = 60, TAKE = 90, WALK = 1.3;   // seconds of a film that are read, seconds of a take before the webcam, and how fast Ada and Bo go back to where they stood
function keepIn(store) {
    const open = () => new Promise((ok, no) => { const q = store.open("swek.town.moves", 1); q.onupgradeneeded = () => q.result.createObjectStore("moves", { keyPath: "id" }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    const deal = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("moves", mode), q = f(t.objectStore("moves")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
    return { all: () => deal("readonly", (s) => s.getAll()), put: (v) => deal("readwrite", (s) => s.put(v)), drop: (id) => deal("readwrite", (s) => s.delete(id)) };
}
function save(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }

/**
 * me(): your body, with a `dance` (world/moveBody.mjs) or null in it. folk(): Ada and Bo, or none while they are busy. walk(body, dx, dz): where a step takes it. busy(): why you cannot now, or "".
 * talking(): whom you talk with. toViewer(): the heading that faces whoever looks at the picture.
 */
export function createTownMoves({ panel, button, data = {}, me = () => null, folk = () => [], walk = (b, x, z) => ({ x: b.x + x, z: b.z + z }), busy = () => "", talking = () => null, toViewer = () => 0, back = () => {}, opened = () => {}, store = null, read = openReader, camera = openCamera, wait = 2500 }) {
    const by = { read, camera };
    const db = keepIn(store || indexedDB); let moves = [], reader = null, cam = null, live = null, take = null, job = null, playing = null, due = 0, cost = 0, seen = false, shown = null, wants = null, timer = 0, film = "", pairing = 0, serial = 0; const homes = new Map(), heard = new WeakMap();
    const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, note = (t) => $("p", { className: "note", textContent: t }), btn = (t, onclick) => $("button", { type: "button", textContent: t, onclick }), row = (...k) => $("div", { className: "row" }, ...k), tick = (t, on, f) => { const i = $("input", { type: "checkbox", checked: on }); if (f) i.onchange = () => f(i.checked); return [i, $("label", {}, i, $("span", { textContent: t }))]; };
    const told = $("p", { className: "note" }); told.setAttribute("role", "status"); const say = (t) => { told.textContent = t || ""; told.hidden = !t; data.moveSays = t || ""; }; say("");
    const picture = $("canvas", { width: 288, height: 162, hidden: true }); picture.setAttribute("aria-label", "What the camera sees, and the body found in it");
    const list = $("div"), how = { loop: false, all: false, mirror: true }, [, over] = tick("Again and again", false, (v) => { how.loop = v; }), [, both] = tick("Ada and Bo join in", false, (v) => { how.all = v; }), [mirrorBox, mirror] = tick("Like a mirror", true, (v) => { how.mirror = v; if (live) live = createLive({ swap: v }); if (take) take.swap = v; });
    const why = (e) => String((e && e.message) || e).replace(/\.$/, "");

    // ---- the tracker, once, and what it saw drawn small
    async function ready() { if (reader) return reader; say("Fetching the body tracker, about 19 MB the first time\u2026"); reader = await by.read(); say(""); return reader; }
    function sketch(v, p, swap) {
        if (reader && reader.board) v = reader.board;   // the picture it looked at, not the one that has come since
        const w = v.videoWidth || v.width || 16, h = v.videoHeight || v.height || 9, W = picture.width, H = Math.round(Math.min(220, W * h / w)); if (picture.height !== H) picture.height = H; const g = picture.getContext("2d"), k = Math.min(W / w, H / h), x0 = (W - w * k) / 2; g.fillStyle = "#0a0f18"; g.fillRect(0, 0, W, H); g.save(); if (swap) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(v, x0, 0, w * k, h * k);
        if (p) { g.strokeStyle = "#ffd479"; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); for (const [a, b] of LINES) if (Math.min(p.w[a][3], p.w[b][3]) > 0.4) { g.moveTo(x0 + p.i[a][0] * w * k, p.i[a][1] * h * k); g.lineTo(x0 + p.i[b][0] * w * k, p.i[b][1] * h * k); } g.stroke(); } g.restore(); picture.hidden = false;
    }

    // ---- moves that are kept
    const free = (name) => { const t = String(name || "").trim().slice(0, 40) || "Move", has = new Set(moves.map((m) => m.name)); let n = t, i = 2; while (has.has(n)) n = `${t} ${i++}`; return n; };
    async function add(move, name) { const m = { id: Date.now().toString(36) + (serial++).toString(36), name: free(name), made: Date.now(), seconds: lasts(move), legs: move.legs, move }; m.text = writeMove(move, m.name); moves.push(m); data.moves = moves.map((q) => q.name).join("|"); draw(); await keep(m); return m; }
    const keep = (m) => db.put({ id: m.id, name: m.name, made: m.made, text: m.text }).catch(() => say("This browser would not keep the move. Save it as a file, or it is gone when you leave."));
    function draw() {
        data.moves = moves.map((q) => q.name).join("|"); list.replaceChildren(...moves.map((m) => {
            const on = playing === m, name = $("input", { value: m.name, maxLength: 40, ariaLabel: "The name of this move" }); name.onchange = () => { const v = name.value.trim(); if (v && v !== m.name) { m.name = ""; m.name = free(v); m.text = writeMove(m.move, m.name); keep(m); } draw(); };
            const go = btn(on ? "Stop" : "Play", () => { if (playing === m) stop(); else play(m); back(); }); go.setAttribute("aria-pressed", String(on)); go.setAttribute("aria-label", (on ? "Stop " : "Play ") + m.name);
            const drop = btn("Delete", () => { if (drop.dataset.sure) { if (playing === m) stop(); moves = moves.filter((q) => q !== m); db.drop(m.id).catch(() => {}); draw(); } else { drop.dataset.sure = "1"; drop.textContent = "Really?"; setTimeout(() => { delete drop.dataset.sure; drop.textContent = "Delete"; }, 3000); } });
            return $("div", { className: "move" }, name, $("div", { className: "row" }, go, $("span", { className: "note", textContent: `${m.seconds.toFixed(1)} s${m.legs ? "" : ", arms only"}` }), btn("Save", () => save(new Blob([m.text], { type: "application/json" }), m.name.replace(/[^\w .-]/g, "").trim().replace(/ /g, "-").toLowerCase() + ".move.json")), drop)); }));
        if (!moves.length) list.append(note("No moves yet."));
    }

    // ---- from a film
    async function fromFilm(blob, name) {
        if (job) return say("One film at a time."); const mine = job = { gone: false, enough: false }; if (live) shutCamera(); say("Opening the film\u2026"); draws(); try {
            await ready(); if (mine.gone) return; const got = await readVideo(reader, blob, { most: MOST, going: () => !mine.gone && !mine.enough, on(k, n, v, p) { if (mine.gone) return; if (k % 3 === 1 || k === n) sketch(v, p, false); if (k === 1) draws(); if (k % 5 === 0 || k === n) say(`Watching you: ${Math.round(100 * k / n)}%`); } }); if (mine.gone) return;
            const move = solve(got.frames, { wide: got.wide, high: got.high }), m = await add(move, name); say((got.cut ? `Only the first ${MOST} seconds were read. ` : "") + (move.legs ? "" : "Your legs could not be seen, so your avatar stands and moves its arms. ") + `"${m.name}" is ready.`); job = null; draws(); play(m); return m;
        } catch (e) { if (!mine.gone) say("No move came of it: " + why(e) + "."); } finally { if (job === mine) job = null; if (!cam && !job) picture.hidden = true; draws(); }
    }
    async function fromFile(f) { if (/json$/i.test(f.name) || f.type === "application/json") { try { if (f.size > 40e6) throw new Error("that file is too large"); const m = readMove(await f.text()); const a = await add(m, m.name); say(`"${a.name}" is ready.`); return a; } catch (e) { say("It was not opened: " + why(e) + "."); return null; } } return fromFilm(f, f.name.replace(/\.\w+$/, "")); }

    // ---- from a phone
    const ask = async (url, more) => { const r = await fetch(url, { cache: "no-store", ...more }), j = await r.json().catch(() => null); return r.ok && j && j.ok ? j : null; }, phone = $("div");
    async function pair() {
        const j = await ask("/town/film/pair", { method: "POST" }).catch(() => null); if (!j || !j.url) return say(j ? "No address for your phone could be found: is this computer on a network?" : "Only the owner, on the computer that runs SweK or its own network, can do this.");
        const { qrcode } = await import("./vendor/qrcode.mjs"), q = qrcode(0, "M"); q.addData(j.url); q.make(); pairing = j.until; data.movePair = j.url; phone.replaceChildren(note("Point your phone's camera at this. The phone must be on the same network. It sends one film."), $("img", { src: q.createDataURL(4, 8), alt: "A code for your phone to open the filming page", className: "qr" }), $("p", { className: "note" }, $("a", { href: j.url, target: "_blank", rel: "noopener", textContent: j.url.replace(/#.*/, "") }))); clearTimeout(timer); timer = setTimeout(look, wait);
    }
    async function look() {
        if (Date.now() > pairing) { phone.replaceChildren(); return; } const j = await ask("/town/film").catch(() => null); if (!(j && j.film) || job) { timer = setTimeout(look, wait); return; } if (j.film.id === film) return; film = j.film.id; pairing = 0; phone.replaceChildren(note("Your phone's film is here."));
        try { const r = await fetch("/town/film/" + film, { cache: "no-store" }); if (!r.ok) throw new Error("the bridge answered " + r.status); const b = await r.blob(); fetch("/town/film/" + film, { method: "DELETE" }).catch(() => {}); phone.replaceChildren(); await fromFilm(b, "From my phone"); } catch (e) { say("The film arrived but could not be fetched: " + why(e) + "."); }
    }

    // ---- before the webcam
    async function openIt() {
        const no = busy(); if (no) return say(no); if (job) return say("One film at a time."); if (!me() || !me().dance) return say("This avatar has no arms and legs that I can move. Choose another one."); const mine = job = { gone: false }; draws(); try { await ready(); if (mine.gone) return; const c = await by.camera(); if (mine.gone) return c.stop(); cam = c; } catch (e) { if (!mine.gone) say("Your camera cannot be used: " + why(e) + "."); return; } finally { if (job === mine) job = null; draws(); }
        stop(); reader.fresh(); live = createLive({ swap: how.mirror }); seen = false; due = 0; shown = null; wants = null; data.moveLive = "on"; if (cam.ended) cam.ended(() => shutCamera()); say("Stand where the camera sees all of you. Your avatar does what you do."); face(me()); draws();
    }
    function shutCamera() { if (take) finish(); if (cam) cam.stop(); cam = null; live = null; wants = shown = null; delete data.moveLive; picture.hidden = true; const b = me(); if (b && b.dance && b.dance.live) b.dance.stop(); draws(); }
    const record = () => { take = { from: null, frames: [], swap: how.mirror, wide: 640, high: 480 }; };
    async function finish() { const t = take; take = null; draws(); if (!t) return; try { const m = await add(solve(t.frames, { wide: t.wide, high: t.high, swap: t.swap }), "My move"); say(`"${m.name}" is kept.`); return m; } catch (e) { say("No move came of it: " + why(e) + "."); } }
    /** One look at the webcam, no oftener than this computer can keep up with while it draws the town. */
    function peek(now) {
        const v = cam.video; if (now < due || v.readyState < 2) return; const t0 = performance.now(); let p = null; try { p = reader.read(v, Math.max(1, now - (peek.last || now - 33))); } catch (e) { shutCamera(); return say("The body tracker stopped: " + why(e) + "."); } peek.last = now; const ms = performance.now() - t0; cost += 0.2 * (ms - cost); due = now + Math.max(30, 2.2 * cost);
        const at = now / 1000; if (p) { const q = live.feed({ t: at, ...p }, v.videoWidth, v.videoHeight); if (q) wants = Float64Array.from(q); } if (take) { take.from ??= at; take.frames.push({ t: at - take.from, w: p && p.w, i: p && p.i }); take.wide = v.videoWidth; take.high = v.videoHeight; const s = Math.floor(at - take.from); if (s !== take.said) { take.said = s; say(`Recording: ${s} s`); } if (at - take.from > TAKE) finish(); }
        if (!!p !== seen) { seen = !!p; if (!take) say(seen ? (live.legs ? "" : "I cannot see your legs, so your avatar stands and moves its arms.") : "I cannot see you."); } sketch(v, p, how.mirror);
    }

    // ---- doing them
    const face = (b) => { b.want = toViewer(); };
    function play(m) {
        const no = busy(); if (no) { say(no); return false; } const b = me(); if (!b || !b.dance) { say("This avatar has no arms and legs that I can move. Choose another one."); return false; } if (cam) shutCamera(); face(b); b.dance.play(m.move, { loop: how.loop }); playing = m; data.movePlaying = m.name;
        if (how.all) for (const f of folk()) if (f.dance && f !== talking()) { if (!homes.has(f)) homes.set(f, { x: f.x, z: f.z, head: f.head, on: true }); homes.get(f).on = true; f.want = null; f.dance.play(m.move, { loop: how.loop }); } draw(); return true;
    }
    function stop() { const b = me(); if (b && b.dance) b.dance.stop(); for (const f of homes.keys()) f.dance.stop(); playing = null; delete data.movePlaying; draw(); }
    /** What a body's move has it go and turn, in the town. */
    function go(b, dt) { const d = b.dance.step(dt); if (d.x || d.z) { const c = Math.cos(b.head), s = Math.sin(b.head), to = walk(b, d.x * c + d.z * s, d.z * c - d.x * s); b.x = to.x; b.z = to.z; } if (d.turn) { b.head += d.turn; if (b.want !== null) b.want += d.turn; } }
    function step(dt, now = performance.now()) {
        const b = me(); if (cam) { if (busy() || talking()) shutCamera(); else { peek(now); if (wants && b.dance) { shown = shown ? mixPose(shown, wants, 1 - Math.exp(-20 * dt)) : wants; b.dance.show(shown); } } }
        if (b && b.dance && b.dance.on) { if (b.dance.busy && !cam && (busy() || talking())) stop(); go(b, dt); if (!b.dance.busy && playing) { playing = null; delete data.movePlaying; draw(); } } else if (playing) { playing = null; delete data.movePlaying; draw(); }
        for (const [f, h] of homes) {   // Ada and Bo, and their way back
            h.speed = 0; if (f.dance.on) { if (f === talking()) f.dance.stop(); go(f, dt); if (f.dance.busy) continue; } if (f.dance.on || f === talking()) continue; const dx = h.x - f.x, dz = h.z - f.z, l = Math.hypot(dx, dz); h.time = (h.time || 0) + dt; if (l > 0.004 && h.time < 25) { const v = Math.min(WALK, l / Math.max(dt, 1e-3)), to = walk(f, dx / l * v * dt, dz / l * v * dt); f.x = to.x; f.z = to.z; f.want = Math.atan2(dx, dz); h.speed = l > 0.2 ? v : 0.5; } else { f.want = h.head; homes.delete(f); }
        }
    }
    /** Friends' moves, as they are told five times a second: drawn between one word and the next. */
    function friends(dt, people) { for (const p of people) { const b = p.body, text = p.pose || ""; let h = heard.get(b); if (!b.dance || (!text && !h)) continue; if (!text) { b.dance.stop(); heard.delete(b); continue; } if (!h) heard.set(b, h = { text: "", now: new Float64Array(SIZE), k: 1 }); if (h.text !== text) { const q = hearPose(text); if (!q) continue; h.from = h.to ? h.now.slice() : q; h.to = q; h.k = 0; h.text = text; } h.k = Math.min(1, h.k + dt / 0.23); mixPose(h.from, h.to, h.k, h.now); b.dance.show(h.now); } for (const p of people) if (p.body.dance && p.body.dance.on) { const d = p.body.dance.step(dt); if (d.turn) p.body.head += d.turn; } }

    // ---- the panel
    const file = $("input", { type: "file", accept: "video/*,.json", ariaLabel: "A film of you, or a move that was saved" }); file.onchange = () => { const f = file.files[0]; file.value = ""; if (f) fromFile(f); };
    const buttons = $("div"); function draws() {
        buttons.replaceChildren(); if (cam) buttons.append(row(btn("Stop the camera", () => shutCamera()), take ? btn("Stop recording", () => finish()) : btn("Record this", () => { record(); say("Recording: 0 s"); draws(); })), mirror); else if (job) buttons.append(row(...(picture.hidden ? [] : [btn("That is enough: use it", () => { if (job) job.enough = true; })]), btn("Never mind", () => { if (job) job.gone = true; job = null; picture.hidden = true; say(""); draws(); })));
        else buttons.append(row(btn("Copy me now, with my webcam", openIt), btn("Film with my phone", pair)), $("label", {}, $("span", { textContent: "a film or a move" }), file)); const rec = buttons.querySelector(".row :nth-child(2)"); if (cam && rec) rec.classList.toggle("go", !take);
    }
    const shut = () => { panel.hidden = true; button.setAttribute("aria-expanded", "false"); if (cam) shutCamera(); };
    panel.replaceChildren(row($("strong", { textContent: "My moves" }), btn("Close", () => { shut(); back(); })), note("Your avatar does what you do. Have all of you in the picture, feet too, one person, the camera still. The pictures stay on this computer and are not kept."), buttons, phone, picture, told, list, over, both);
    button.onclick = () => { if (!panel.hidden) return shut(); opened(); panel.hidden = false; button.setAttribute("aria-expanded", "true"); draws(); draw(); };
    const loaded = db.all().then((l) => { for (const r of (l || []).sort((a, b) => a.made - b.made)) try { const move = readMove(r.text); moves.push({ id: r.id, name: r.name, made: r.made, text: r.text, seconds: lasts(move), legs: move.legs, move }); } catch (e) {} draw(); }).catch(() => {}); draws(); draw();
    return {
        /** For the gate: what stands in for the tracker and the webcam. */ use(o) { Object.assign(by, o); if (reader) reader.close(); reader = null; },
        step, friends, play, stop, shut, fromFile, fromFilm, add, ready: loaded, how, get moves() { return moves; }, get playing() { return playing; }, get live() { return !!cam; }, record: () => { record(); draws(); }, finish, camera: openIt, shutCamera, set(o) { Object.assign(how, o); for (const [e, k] of [[over, "loop"], [both, "all"]]) e.querySelector("input").checked = how[k]; mirrorBox.checked = how.mirror; },
        /** Whoever walks has done with dancing. */ walked() { const b = me(); if (b && b.dance && b.dance.busy) { if (cam) shutCamera(); stop(); } },
        /** How fast Ada or Bo walks back. */ speed: (b) => (homes.get(b) || {}).speed || 0, busyWith: (b) => !!(b.dance && b.dance.on) || homes.has(b),
        /** What friends are told: how you stand this moment, or "". */ told() { const b = me(); return b && b.dance && b.dance.busy && b.dance.pose ? tellPose(b.dance.pose) : ""; },
        leave() { if (cam) shutCamera(); clearTimeout(timer); if (job) job.gone = true; job = null; if (reader) reader.close(); },
    };
}
