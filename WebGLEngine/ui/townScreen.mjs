// WebGLEngine/ui/townScreen.mjs -- 2026-12-25 -- WHAT IS ON THE BIG SCREEN IN AVATAR TOWN: your webcam, a window of this computer, a film or a brain at pinball, and who else may see it.
//
// Keith: "we could capture Webcam and play them On a screen in avatar town, or share a window view in there?" world/townScreen.mjs is where it stands, world/townScreenScene.mjs draws it, ui/screenLink.mjs
// carries it to friends. NOTHING IS ON UNTIL YOU PRESS, and the browser asks as well. Only you see it until you tick the box, and the box is empty again for whatever you show next. A red lamp burns while a
// webcam or a window is on, and one button at the top of the page stops it from anywhere in the town.
// A FLY'S EYES (ui/flyTv.mjs): whatever of yours is on it, a game's window above all, can be shown as a fly would see it. Friends are then sent that picture, and switching it off stops the sharing.
// Its jump (ui/flyReact.mjs) is shown on the picture, and only if you ask, pressed as a movement key in your game (ai-bridge/gameKeys.js), which only the owner of the computer may.
// 2026-12-28 -- or it walks about in that game by itself, Skyrim or a Fallout for one (ui/flyWalk.mjs), or flies about in it with the game's own free camera (ui/flyGlide.mjs).
// PINBALL: ui/townPinballShow.mjs, fetched when somebody wants it. It is played here, in this page, and rests while nobody looks at the page.
// THE SOUND: a film, and what a friend shows, sound from the screen, quieter the further off you are. A window you share yourself is heard where it is anyway, so here it goes to your friends and onto a
// film of the town only. Your microphone goes to your friends, if you tick it, and to nobody else.
// WHAT IT CANNOT DO: be clicked in; show a film service that forbids it, which arrives black; and a phone or a headset may have no window to share. Gate: tools/ship/townScreen-selfcheck.mjs.
"use strict";
import { SCREEN, SHOWS, beforeScreen, forAll, fromScreen, loudAt, sayBoard } from "../world/townScreen.mjs";
import { createTownScreenScene } from "../world/townScreenScene.mjs";
import { createScreenLink, SLOW } from "./screenLink.mjs"; import { createPlace, takeHands } from "./flyQuakeHands.mjs"; import { arenas, drawScore } from "./flyQuakeMatch.mjs";
import { createFlyView, FOV, EYES, placeOf, WIDE as ACROSS, HIGH as DOWN } from "./flyTv.mjs"; import { readBack, tellOf, toldOf } from "../world/townFlyStand.mjs"; import { createReactor, KEYS, PICTURE, WIDE as LOOKS } from "./flyReact.mjs"; import { createWalker, gameOf } from "./flyWalk.mjs"; import { createGlider } from "./flyGlide.mjs";   // 2026-12-27 -- as a fly would see it, and its jump
import { controlAt } from "../world/townControls.mjs"; import { createSteadyClock } from "./steadyClock.mjs";

export const VOLUME = "swek.town.screen.loud", CAMERA = Object.freeze({ width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }), WINDOW = Object.freeze({ width: { max: 1920 }, height: { max: 1080 }, frameRate: { ideal: 30, max: 30 } });
const el = (tag, more = {}, ...kids) => { const { cls, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (cls) e.className = cls; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
export const clock = (s) => { const n = Math.max(0, Math.floor(s || 0)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
const DARK = EYES.map((e) => new Float32Array(e.n).fill(-1));   // while somebody plays there is no picture of its eyes
const GAMES = Object.freeze({ quake: "Quake", doom: "Doom" });   // where a fly lives
/** Why a browser gave no picture, in words. "" when somebody only changed their mind. */
export function whyNot(e, what) {
    const n = (e && e.name) || ""; if (n === "AbortError") return ""; if (n === "NotAllowedError") return what === "window" ? "" : "The browser was not allowed to use your webcam. You can allow it beside the page's address."; if (n === "NotFoundError") return what === "window" ? "There was nothing to share." : "No webcam was found."; if (n === "NotReadableError") return what === "window" ? "This computer did not let the browser see that window." : "Your webcam is in use by another program.";
    return `It did not work: ${(e && e.message) || e || "no reason was given"}`.replace(/[.\s]*$/, ".");
}

/**
 * panel, button: where it is on the page. me() -> your avatar; live(): the town is before you; busy(): you are talking, or at sea; go(): takes you before the screen; back(): gives the keys back to the town. noise: world/townScene.mjs's
 * sounds. clip(): the film the town's camera has just made, { blob, name }, or null. room(): the town you share with friends (ui/townFriends.mjs), or null.
 * 2026-12-25 -- watched(): Town TV shows the town, and may show this; ear(): where it is heard from, which is your avatar unless Town TV is what you watch or send.
 */
export function createTownScreen({ scene, panel, button, data = {}, me, noise, live = () => true, busy = () => false, go = () => {}, back = () => {}, clip = () => null, room = () => null, watched = () => false, ear: earAt = me, level = null, store = null, ground = 0.4, media = globalThis.navigator && navigator.mediaDevices, post = (...a) => fetch(...a), link: more = {} }) {
    const keep = (v) => { try { return v === undefined ? store && store.getItem(VOLUME) : store && store.setItem(VOLUME, v); } catch (e) { return null; } }, room3 = createTownScreenScene(scene, { ground, onStop: () => stop(), onPause: () => pause(), onLoud: (v) => loudly(v) });
    let hands = null, mine = null, theirs = null, near = false, volume = Math.max(0, Math.min(100, Number(keep() ?? 80))), bus = null, gain = null, voice = null, mic = null, held = null, turn = 0, trouble = "", said = "", seeking = false, heard = null, canvas = null, sized = "";
    const steady = createSteadyClock(), link = createScreenLink({ pause: steady.pause, onTheirs: (s) => friend(s), onMine: () => paint(), grab, fly: () => (mine && mine.lives ? tellOf(mine.lives) : null), ...more,
        send: async ({ id, blob }) => { const r = room(); if (!r) return {}; const a = await post("/town/screen", { method: "POST", headers: { "Content-Type": "image/jpeg", "X-Town-Room": r.room, "X-Town-Key": r.key, "X-Town-Show": id }, body: blob }); return a.json(); },
        next: async ({ id, after }) => { const r = room(); if (!r) throw new Error("no town"); const a = await post("/town/screen/next", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ room: r.room, key: r.key, id, after }) }); if (a.status === 410) return { over: true }; if (!a.ok) throw new Error("it answered " + a.status); return /^image\//.test(a.headers.get("Content-Type") || "") ? { picture: await a.blob(), n: +a.headers.get("X-Town-N") } : { none: true }; } });

    // ---- the panel
    const title = el("summary"), note = el("p", { cls: "note" }), file = el("input", { type: "file", accept: "video/*,.mkv", hidden: true, on: { change: () => { const f = file.files[0]; file.value = ""; if (f) film(f, f.name.replace(/\.[a-z0-9]{2,4}$/i, "")); back(); } } }), ways = el("div", { cls: "row" }, ...[["webcam", "My webcam", () => webcam()], ["window", "A window", () => win()], ["flyeyes", "Fly eyes", () => flyEyes()], ["film", "A film", () => choose()], ["pinball", "Pinball", () => pinball()], ["quake", "Fly in Quake", () => quake()], ["quake2", "Two flies in Quake", () => quake2()], ["duel", "Fly against fly", () => duel()], ["doom", "Fly in Doom", () => doom()]].map(([k, t, f]) => el("button", { type: "button", textContent: t, value: k, on: { click: f } })));
    const which = el("div", { cls: "row", hidden: true }, el("button", { type: "button", textContent: "The one I just filmed", on: { click: () => { const c = clip(); which.hidden = true; if (c) film(c.blob, "Your film"); back(); } } }), el("button", { type: "button", textContent: "Another one\u2026", on: { click: () => { which.hidden = true; file.click(); } } }));
    const play = el("button", { type: "button", on: { click: () => { pause(); back(); } } }), seek = el("input", { type: "range", min: 0, max: 1000, step: 1, value: 0, ariaLabel: "Where the film is", on: { input: () => { seeking = true; if (mine && mine.film && mine.video.duration > 0 && Number.isFinite(mine.video.duration)) mine.video.currentTime = (seek.value / 1000) * mine.video.duration; }, change: () => { seeking = false; back(); } } }), at = el("output"), player = el("div", { cls: "play", hidden: true }, play, seek, at);
    const loud = el("input", { type: "range", min: 0, max: 100, step: 1, value: volume, on: { input: () => loudly(+loud.value), change: back } }), sound = el("label", { cls: "wide" }, "Sound", loud), share = el("input", { type: "checkbox", on: { change: () => { sharing(share.checked); back(); } } }), hear = el("input", { type: "checkbox", on: { change: () => { useMic(hear.checked); back(); } } }), who = el("label", {}, share, el("span", { textContent: "Friends in my town can see it" })), ear = el("label", {}, hear, el("span", { textContent: "and hear me, by my microphone" })), small = el("p", { cls: "note" });
    const asFly = el("input", { type: "checkbox", on: { change: () => { fly(asFly.checked); back(); } } }), fov = el("input", { type: "range", min: 60, max: 130, step: 1, value: FOV, ariaLabel: "How wide a view the picture is, in degrees", on: { input: () => { fovNow = +fov.value; if (mine && mine.fly) { mine.fly.view.fov = fovNow; if (mine.fly.brain) mine.fly.brain.fov = fovNow; mine.fly.view.draw(mine.video); room3.fresh(); } }, change: back } }), flyRow = el("label", {}, asFly, el("span", { textContent: "See it as a fly does" })), fovRow = el("label", { cls: "wide" }, "Game's view, degrees", fov);
    const jumps = el("input", { type: "checkbox", on: { change: () => { react(jumps.checked); back(); } } }), jumpRow = el("label", {}, jumps, el("span", { textContent: "The fly jumps at what grows" })), how = el("select", { ariaLabel: "What a jump presses", on: { change: () => { if (keysOn) disarm(); paint(); } } }, el("option", { value: "move", textContent: "Get away (S, A, D)" }), el("option", { value: "jump", textContent: "Jump (Space)" }), el("option", { value: "walk", textContent: "Walk about by itself" }), el("option", { value: "fly", textContent: "Fly about (free camera)" })), arm = el("button", { type: "button", on: { click: () => { if (keysOn) disarm(); else armKeys(); back(); } } }), keyRow = el("div", { cls: "row" }, how, arm), keyNote = el("p", { cls: "note" }); keyNote.setAttribute("role", "status");
    const off = el("button", { type: "button", cls: "go", textContent: "Stop the screen", on: { click: () => { stop(); back(); } } }), full = el("button", { type: "button", textContent: "See it full size", on: { click: () => large(true) } }), deaf = el("button", { type: "button", on: { click: () => { if (link.refused) link.watch(); else link.refuse(); paint(); back(); } } }), all = el("details", { open: innerWidth >= 700 }, title, note, player, flyRow, fovRow, jumpRow, keyRow, keyNote, sound, who, ear, small, el("div", { cls: "row" }, full, off, deaf), ways, which, file); note.setAttribute("role", "status"); panel.replaceChildren(all);
    // 2026-12-28 -- a game you can take a hand in yourself, and with two flies in it a friend too
    const yours = el("button", { type: "button", textContent: "Play it yourself", on: { click: () => playIn(true) } }), other = el("button", { type: "button", textContent: "Watch the other fly", on: { click: () => { if (mine && mine.swap) mine.swap(); back(); } } }), may = el("input", { type: "checkbox", on: { change: () => { if (mine && mine.place) mine.place.allow(may.checked); paint(); back(); } } }), mayRow = el("label", {}, may, el("span", { textContent: "Friends may play the second fly" })), gameRow = el("div", { cls: "row" }, yours, other), join = el("button", { type: "button", cls: "go", textContent: "Play the second fly", on: { click: () => { if (theirs && theirs.may === "free") link.play("play"); } } }), joinNote = el("p", { cls: "note" }); small.before(gameRow, mayRow, join, joinNote); const inRoom = el("input", { type: "checkbox", on: { change: () => back() } }), roomRow = el("label", { hidden: true }, inRoom, el("span", { textContent: "Quake in my scanned room" })); ways.after(roomRow);
    const big = el("div", { id: "big", hidden: true }), shut = el("button", { type: "button", textContent: "Back to the town", on: { click: () => large(false) } }); panel.after(big); addEventListener("keydown", (e) => { if (!big.hidden && e.code === "Escape") { e.stopImmediatePropagation(); large(false); } }, true); document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && !big.hidden) large(false); });
    /** The picture alone, over the whole page: to read a window by. A <video> taken off a page is stopped by the browser a moment later, so it is started again after that. */
    function large(on) { const v = room3.source; if (on && !v) return; if (!on && hands) { hands.stop(); hands = null; link.play("leave"); } if (on) { big.replaceChildren(v, shut); big.hidden = false; if (big.requestFullscreen) big.requestFullscreen().catch(() => {}); shut.focus(); return; } const was = big.firstChild, played = was && was.play && !was.paused; big.hidden = true; big.replaceChildren(); if (played) setTimeout(() => { if (room3.source === was) was.play().catch(() => {}); }, 0); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); back(); }
    button.addEventListener("click", () => { if (mine) stop(); else { go(); all.open = true; } back(); });

    /** Writes on the page and on the board what is so. */
    function paint() {
        const S = mine ? { what: mine.what, fly: !!mine.fly, two: !!mine.swap, duel: mine.duel ? mine.duel() : null, name: mine.name, paused: !!mine.film && mine.video.paused, shared: link.shared, taken: link.taken } : null, b = sayBoard({ mine: S, theirs: S ? null : theirs, seen: link.watching }), film9 = !!(mine && mine.film), sounds = film9 || !!(mine && mine.game) || !!(theirs && !mine && theirs.way !== "slow");
        room3.say(b, { stop: !!mine, pause: film9, paused: !!(S && S.paused), loud: sounds }); title.textContent = b.title; const words = trouble || (mine || theirs ? b.small : link.refused ? "A friend is showing something. You are not watching." : "Your webcam, a window of this computer, a film, or a brain that plays pinball. Only you see it until you let your friends."); if (words !== said) note.textContent = said = words;
        flyRow.hidden = !mine || !!mine.lives; asFly.checked = !!(mine && mine.fly); fovRow.hidden = !(mine && mine.fly); data.screenFly = String(!!(mine && mine.fly)); const brain = !!(mine && mine.fly && mine.fly.brain); jumpRow.hidden = !(mine && mine.fly); jumps.checked = brain; keyRow.hidden = !(brain && mine.what === "window"); arm.textContent = arming ? "Click in your game\u2026" : keysOn ? "Take the keys away" : "Let it press keys"; arm.disabled = arming; keyNote.textContent = brain ? ["It watches for danger while you stand still.", jumped ? `It has jumped ${jumped} ${jumped === 1 ? "time" : "times"}.` : "", keyWords || (how.value === "fly" && mine.what === "window" ? FREE : "")].join(" ").trim() : ""; keyNote.hidden = !keyNote.textContent; data.flyJumps = String(jumped); data.flyKeys = keysOn ? "on" : ""; player.hidden = !film9; sound.hidden = !sounds; who.hidden = !mine; ear.hidden = !(mine && link.shared); off.hidden = !mine; full.hidden = !(mine || theirs && theirs.way && theirs.way !== "lost"); deaf.hidden = !!mine || !(theirs || link.refused); if (!big.hidden && big.firstChild !== room3.source) large(false); deaf.textContent = link.refused ? "Watch it" : "Stop watching"; share.checked = link.shared; hear.checked = !!mic; play.textContent = S && S.paused ? "Play" : "Pause"; for (const w of ways.children) w.setAttribute("aria-pressed", String(!!mine && (w.value === "flyeyes" ? !!mine.fly : (mine.duel ? "duel" : mine.swap ? "quake2" : mine.what) === w.value)));
        const P = mine && mine.place, may9 = !mine && theirs && theirs.what === "quake" ? theirs.may : ""; gameRow.hidden = !(mine && mine.frame); other.hidden = !(mine && mine.swap) || !!(P && P.by); yours.textContent = mine && mine.duel ? "Fight the fly yourself" : P ? "Play the first fly yourself" : "Play it yourself"; mayRow.hidden = !(P && link.shared); may.checked = !!(P && P.open); join.hidden = may9 !== "free"; joinNote.hidden = !(may9 === "taken" || P && P.by); joinNote.textContent = P && P.by ? "A friend is playing the second fly." : "Another friend is playing the second fly."; data.screenMay = may9 || (P ? (P.by ? "played" : P.open ? "open" : "closed") : "");
        if (may9 === "yours" && !hands) handsOn(); else if (hands && may9 !== "yours") large(false);
        small.textContent = !mine || !link.shared ? "" : !room() ? "Press Invite friends to get a link for them." : "They get it straight from this computer, so theirs can see its internet address."; small.hidden = !small.textContent; button.textContent = mine ? "Stop the screen" : "Big screen"; button.setAttribute("aria-pressed", String(!!mine)); button.classList.toggle("live", !!(mine && SHOWS[mine.what].live));
        data.screen = mine ? mine.what : theirs ? "theirs:" + theirs.what : ""; data.screenWay = theirs && !mine ? theirs.way : ""; data.screenSeen = String(link.watching); data.screenShared = String(link.shared);
    }

    // ---- what is on it
    const videoOf = (more9) => { const v = el("video", { playsInline: true, ...more9 }); for (const e of ["play", "pause", "ended"]) v.addEventListener(e, paint); return v; }, track = (s, kind) => (s ? s.getTracks().filter((t) => t.kind === kind) : []);
    /** Sounds of yours for your friends: one track that is always there, silent or not. */
    function busOf() { noise.start(); if (!bus && noise.context) bus = noise.context.createMediaStreamDestination(); return bus; }
    async function begin(what, get, wait = "") {
        const n = ++turn; trouble = wait; which.hidden = true; if (wait) paint(); let got = null; try { got = await get(); } catch (e) { if (n === turn) { trouble = whyNot(e, what); paint(); } return false; } if (n !== turn) { got.end(); return false; } trouble = ""; if (mine) end(); mine = { what, name: "", film: false, fly: null, ...got }; if (innerWidth < 700) all.open = false; /* on a small screen the panel lies over the picture */ room3.show(mine.video); link.show({ what, stream: null, place: mine.place }); paint(); return true;
    }
    /** A brain at the town's own pinball table: nothing of it is fetched before somebody asks. */
    const pinball = () => begin("pinball", async () => {
        noise.start(); const P = await import("./townPinballShow.mjs"), design = await P.designTable(), b = busOf(), bells = noise.context ? P.createBells(noise.context, [gainOf(), ...(b ? [b] : [])]) : null; let copy = null;
        const show = P.createPinballShow({ design, onSound: (name) => { if (bells && mine && mine.game === show) bells.ring(name); } }); show.draw(); if (noise.context && noise.context.state === "suspended") noise.context.resume();
        return { game: show, video: show.canvas, tracks: () => track(copy = copy || show.canvas.captureStream(30), "video"), end() { if (copy) for (const t of copy.getTracks()) t.stop(); if (bells) bells.leave(); show.leave(); } };
    }, "Setting up the table. This takes a few seconds.");
    // ---- as a fly would see it
    let fovNow = FOV, flyOwed = 0, away = false;
    /** The picture on the screen: yours, or the fly's view of it. */
    const onIt = () => (mine.fly ? mine.fly.view.canvas : mine.video), tracksNow = () => (mine.fly ? track(mine.fly.stream || (mine.fly.stream = mine.fly.view.canvas.captureStream(30)), "video") : mine.tracks());
    function fly(on) {
        if (!mine || mine.lives || !!mine.fly === !!on) return paint(); if (link.shared) sharing(false);   // what friends may see is asked again for another picture
        if (on) { const view = createFlyView({ fov: fovNow }); mine.fly = { view, stream: null }; view.draw(mine.video); room3.show(view.canvas); room3.fresh(); goOn(); } else { unfly(); room3.show(mine.video); }
        paint();
    }
    // ---- its jump, and the keys
    const FREE = "First, in the game: leave your character somewhere safe, open the console, type tfc and close it, and look straight ahead.", about = () => how.value === "walk" || how.value === "fly"; let walker = null, game = null, armWords = "", turned = 0, tipped = 0, sending = false, jumped = 0, keysOn = false, arming = false, keyWords = "", armTurn = 0;
    const tell = async (what, body) => (await post("/town/flykeys" + what, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })).json();
    function react(on) { if (!mine || !mine.fly) return paint(); if (on && !mine.fly.brain) { mine.fly.brain = createReactor({ ...PICTURE, fov: fovNow }); mine.fly.at = 0; jumped = 0; goOn(); } else if (!on) { mine.fly.brain = null; disarm(); } paint(); }
    async function armKeys() {
        if (!mine || !mine.fly || !mine.fly.brain || arming) return; const n = ++armTurn; arming = true; keyWords = "Click in your game now. In five seconds the fly takes whatever window is in front."; paint();
        let a = null; try { a = await tell("/arm"); } catch (e) { a = { ok: false, error: "SweK did not answer" }; }
        if (n !== armTurn) { if (a && a.ok) tell("/off").catch(() => {}); return; } arming = false; keysOn = !!(a && a.ok); game = keysOn ? gameOf(a.window) : null; if (keysOn && game && game.fov && fovNow === FOV) { fov.value = game.fov; fov.dispatchEvent(new Event("input")); }
        if (game && game.no && about()) how.value = "move"; armWords = keysOn ? `It may press keys in ${game ? game.name.replace("This Fallout", a.window) : a.window}, and only while that is in front.${game && game.no ? ` ${game.name} ${game.no}.` : ""}` : ""; walker = null; turned = tipped = 0; keyWords = keysOn ? armWords : `No keys: ${(a && a.error) || "it did not work"}.`; paint();
    }
    function disarm() { if (!keysOn && !arming) return; armTurn++; keysOn = arming = false; keyWords = ""; walker = null; tell("/off").catch(() => {}); paint(); }
    /** One look of the fly that walks or flies about in your game (ui/flyWalk.mjs, ui/flyGlide.mjs): what it wants goes to the keys, again and again, for they let go of everything when they hear nothing. Its jump is told only where it stands. */
    function stroll(p, dt, j) {
        if (!walker) walker = how.value === "fly" ? createGlider({ fov: fovNow }) : createWalker({ fov: fovNow, hops: game ? game.hops !== false : true }); walker.fov = fovNow; const grey = new Float32Array(p.w * p.h); for (let i = 0; i < grey.length; i++) grey[i] = 0.2126 * p.data[4 * i] + 0.7152 * p.data[4 * i + 1] + 0.0722 * p.data[4 * i + 2];
        if (!walker.listens) j = null; const was = walker.say, c = walker.step({ grey, w: p.w, h: p.h }, dt, j && j.side); turned += c.turn; tipped += c.tilt || 0; if (walker.say !== was || keyWords === armWords) { keyWords = `${armWords} ${walker.say}.`; paint(); }
        if (!sending) { sending = true; const turn = Math.max(-6000, Math.min(6000, Math.round(turned))); const tilt = Math.max(-6000, Math.min(6000, Math.round(tipped))), who = walker; turned = tipped = 0; tell("/go", { hold: c.hold, turn, ...(tilt ? { tilt } : {}) }).then((a) => { if (a && a.went === false && who.missed) who.missed(turn, tilt); if (a && a.armed === false) { keysOn = false; walker = null; keyWords = "The keys were taken back after ten minutes."; paint(); } }).catch(() => {}).finally(() => { sending = false; }); }
        return j;
    }
    function sense(from = mine.video) {
        const f = mine.fly; if (!f.brain) return; const t = performance.now(), dt = f.at ? (t - f.at) / 1000 : 0; if (f.at && dt < 0.045) return; const p = f.view.look(from, LOOKS); if (!p) return; f.at = t;
        let j = f.brain.push(p.data, p.w, p.h, dt); if (keysOn && about()) j = stroll(p, dt, j); else walker = null; if (!j) return; jumped++; const keys = KEYS[about() ? "move" : how.value][j.side];
        f.view.say(j.side, j.side === "ahead" ? "JUMP!  ahead" : `JUMP!  from the ${j.side}`); paint();
        if (keysOn && !about()) tell("/press", { keys }).then((a) => { if (a && a.armed === false) { keysOn = false; keyWords = "The keys were taken back after ten minutes."; paint(); } }).catch(() => {});
    }
    function unfly() { disarm(); const f = mine && mine.fly; if (!f) return; if (f.stream) for (const t of f.stream.getTracks()) t.stop(); mine.fly = null; }
    function flyStep(dt, seen) { sense(); flyOwed += dt; if (!seen || flyOwed < 0.033) return; flyOwed = 0; if (mine.fly.view.draw(mine.video)) room3.fresh(); }
    /** Behind the game, where a page draws no frames and a <video> stands still, the fly goes on looking for whoever else is watching. */
    async function goOn() {
        if (away) return; away = true; let eye9 = null; try { while (mine && mine.fly) { await steady.pause(66); if (!mine || !mine.fly || !document.hidden || !(link.shared || watched() || mine.fly.brain)) continue; const t = mine.stream && mine.tracks()[0];
            try { if (t && globalThis.ImageCapture) { if (!eye9 || eye9.track !== t) eye9 = new ImageCapture(t); const b = await eye9.grabFrame(); if (mine && mine.fly) { sense(b); if (mine && mine.fly) mine.fly.view.draw(b); } b.close(); } else { sense(); mine.fly.view.draw(mine.video); } } catch (e) {} } } finally { away = false; }
    }
    /** A fly living in a game (ui/flyQuake.js, ui/flyDoom.mjs), in a frame nobody sees: what it sees comes to the screen. The game is what you put in ~/.swek/quake or ~/.swek/doom. */
    const lives = (what, name, src, lacks, wrap = null) => () => begin(what, async () => {
        const at = await (await post(`/${what}/status`)).json().catch(() => null); if (!at || !at.ok) throw new Error("only the computer that runs SweK can run the game");
        const put = lacks(at); if (put) throw new Error(`put ${put} in ${at.dir} first`);
        let to = typeof src === "function" ? src(at) : src; globalThis.swekLevel = null; if (what === "quake" && level && level.there() && inRoom.checked) { globalThis.swekLevel = await level.make(); to = to.replace(/\+map \S+/, "+map myroom"); }   // 2026-12-28 -- in your own scanned room
        const frame = el("iframe", { src: to, tabIndex: -1, title: `A fly in ${name}` }); frame.style.cssText = "position:fixed;left:-10000px;top:0;width:640px;height:400px;border:0"; frame.setAttribute("aria-hidden", "true"); document.body.append(frame);
        const t = performance.now(), key = `fly${name}`; let q = null; while (!(q = frame.contentWindow && frame.contentWindow[key]) || !q.looks) { const bad = frame.contentWindow && frame.contentWindow[key + "Error"]; if (bad || performance.now() - t > 60000 || !frame.isConnected) { frame.remove(); throw new Error(bad || "the game did not start"); } await new Promise((r) => setTimeout(r, 200)); }
        if (wrap) return wrap(q, frame); let copy = null, seen = 0; return { lives: q, ...(what === "quake" ? { frame } : {}), video: q.view.canvas, fresh: () => q.looks !== seen && ((seen = q.looks), true), tracks: () => track(copy = copy || q.view.canvas.captureStream(30), "video"), end() { if (copy) for (const x of copy.getTracks()) x.stop(); frame.remove(); } };
    }, "Starting the game. This takes a moment.");
    const noQuake = (at) => (at.port && at.data ? "" : at.port ? "a game's id1 folder" : "WebQuake and a game's id1 folder"), quake = lives("quake", "Quake", "/quake/index.htm?-nosound +map start", noQuake), quake2 = lives("quake", "Quake", "/quake/index.htm?-nosound -two +map start", noQuake, pair), duel = lives("quake", "Quake", (at) => `/quake/index.htm?-nosound -duel +map ${arenas(at.arenas)[0] || "e1m1"}`, noQuake, pair), doom = lives("doom", "Doom", "/doom/", (at) => (at.port ? "" : "doom.wasm"));
    /** Two flies in one game (ui/flyQuakeSeat.js): the screen shows what one of them sees, and while a friend plays the second, the game from there. The picture is one and the same canvas for whoever watches. */
    function pair(q, frame) {
        const stage = el("canvas", { width: ACROSS, height: DOWN }), g = stage.getContext("2d"), win = el("canvas", { width: 640, height: 360 }), second = q.other; let copy = null, seen = "", was = q, told = ""; const M = q.match; stage.getContext("2d").drawImage(q.view.canvas, 0, 0);
        const place = createPlace({ tell: (n, w) => link.tell(n, w), onChange: () => paint(), take: (h) => { if (h && !second.window) { was = mine && mine.place === place ? mine.lives : q; second.window = win; second.plain = true; if (mine && mine.place === place) mine.lives = second; } second.hands(h); if (!h && second.window) { second.window = null; second.plain = false; if (mine && mine.place === place) mine.lives = was; } } });
        return { lives: q, frame, place, video: stage, ...(M ? { duel: () => ({ score: M.score, says: M.says(M.who) }) } : {}), swap() { if (!place.by) mine.lives = mine.lives === q ? second : q; }, tracks: () => track(copy = copy || stage.captureStream(30), "video"), end() { place.end(); if (copy) for (const x of copy.getTracks()) x.stop(); frame.remove(); },
            fresh() { place.step(); const f = mine.lives, k = (f === q ? "first " : "second ") + (f.plain ? "window " + f.frames : f.looks); if (M) { const t = M.score + M.says(M.who); if (t !== told) { told = t; paint(); } } if (k === seen) return false; seen = k; g.drawImage(f.plain ? win : f.view.canvas, 0, 0, ACROSS, DOWN); if (M) drawScore(g, ACROSS, DOWN, { score: M.score, wins: M.wins, who: M.who, seen: f === q ? 0 : 1, says: M.says(M.who) }); return true; } };
    }
    /** The game itself over the whole page, and the first fly's place is yours; the fly has it back when you come back to the town. */
    const OFF = "position:fixed;left:-10000px;top:0;width:640px;height:400px;border:0", home = el("button", { type: "button", textContent: "Back to the town", on: { click: () => playIn(false) } }); home.style.cssText = "position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:61";
    function playIn(on) {
        const m = mine, w = m && m.frame && m.frame.contentWindow, q = w && w.flyQuake; home.remove(); if (!q) return; q.driving = !on; q.left = 0; data.screenPlay = String(!!on); if (!on) { m.frame.style.cssText = OFF; m.frame.tabIndex = -1; m.frame.setAttribute("aria-hidden", "true"); if (document.pointerLockElement || w.document.pointerLockElement) w.document.exitPointerLock(); back(); return; }
        m.frame.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:60;background:#000"; m.frame.removeAttribute("aria-hidden"); m.frame.removeAttribute("tabindex"); document.body.append(home); w.focus();
    }
    let owed = 0, took = 0;
    /** The game goes on, and is drawn thirty times a second, or less often where a picture takes long, so that the town keeps most of the time for itself. Nobody near and no friend watching: played, but not drawn. */
    function playOn(dt, seen) { mine.game.step(dt); owed += dt; if (!seen || owed < Math.max(0.031, Math.min(0.12, 4 * took))) return; owed = 0; const t = performance.now(); mine.game.draw(); room3.fresh(); took += 0.2 * ((performance.now() - t) / 1000 - took); }
    const needs = (f) => { if (!media) throw new Error("a page may use a webcam or a window only on the computer that runs SweK, or over a secure link (https)"); if (!media[f]) throw new Error("this browser has no window to share. A browser on a computer does"); };
    const webcam = () => begin("webcam", async () => { needs("getUserMedia"); return lively(await media.getUserMedia({ video: CAMERA, audio: false }), "motion"); });
    const win = () => begin("window", async () => { needs("getDisplayMedia"); let controller; try { controller = new CaptureController(); controller.setFocusBehavior("no-focus-change"); } catch (e) {}   // the town stays in front of you
        return lively(await media.getDisplayMedia({ video: WINDOW, audio: true, selfBrowserSurface: "exclude", surfaceSwitching: "include", systemAudio: "include", ...(controller ? { controller } : {}) }), "detail"); });
    /** A window, a game's above all, seen as a fly would. Already showing something: that, as a fly would. */
    const flyEyes = async () => { if (mine) return fly(!mine.fly); if (await win()) fly(true); };
    /** A webcam or a window: it lasts until you, or the browser, or the camera's plug, ends it. */
    async function lively(stream, hint) {
        const v = videoOf({ muted: true, autoplay: true, srcObject: stream }), sounds = []; for (const t of stream.getVideoTracks()) { t.contentHint = hint; t.addEventListener("ended", () => { if (mine && mine.stream === stream) { stop(); trouble = "It was ended outside the town."; paint(); } }); }
        if (track(stream, "audio").length) { const b = busOf(); if (b) { const s = noise.context.createMediaStreamSource(new MediaStream(track(stream, "audio"))); s.connect(b); if (noise.side) s.connect(noise.side); sounds.push(s); } } v.play().catch(() => {});
        return { stream, video: v, tracks: () => track(stream, "video"), end() { for (const s of sounds) s.disconnect(); for (const t of stream.getTracks()) t.stop(); v.srcObject = null; } };
    }
    function choose() { if (clip()) { which.hidden = !which.hidden; return; } file.click(); }
    const film = (blob, name) => begin("film", async () => {
        const url = URL.createObjectURL(blob), v = videoOf({ src: url, preload: "auto" }); try { await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("this browser cannot play that film")); }); } catch (e) { URL.revokeObjectURL(url); throw e; }
        noise.start(); const ac = noise.context, b = busOf(); let from = null; if (ac) { if (ac.state === "suspended") ac.resume(); from = ac.createMediaElementSource(v); from.connect(gainOf()); if (b) from.connect(b); } const copy = copyOf(v); v.play().catch(() => paint());
        return { name, film: true, video: v, tracks: copy.tracks, copy, end() { v.pause(); if (from) from.disconnect(); copy.end(); v.onerror = null; v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); } };
    });
    /** A film's pictures as a track for friends: the browser's own where there is one, for that goes on behind another tab, and else drawn. The browser's own is over when the film is, and there is a new one when it is played
     *  once more; in between whoever comes is sent the last picture, drawn. */
    function copyOf(v) {
        const drawn = (ms) => { const c = el("canvas"), k = Math.min(1, 1280 / v.videoWidth), g = c.getContext("2d"); c.width = Math.max(2, Math.round(v.videoWidth * k) & ~1); c.height = Math.max(2, Math.round(v.videoHeight * k) & ~1); const f = () => { if (v.readyState >= 2) g.drawImage(v, 0, 0, c.width, c.height); }; f(); const s = c.captureStream(), timer = setInterval(f, ms); return { tracks: () => track(s, "video"), end() { clearInterval(timer); for (const t of s.getTracks()) t.stop(); } }; };
        let s = null, still = null; if (!v.captureStream) return { tracks: () => (still = still || drawn(33)).tracks(), end() { if (still) still.end(); } };
        return { tracks() { if (!s) { s = v.captureStream(); s.addEventListener("addtrack", (e) => { if (e.track.kind !== "video") return; swap(e.track); if (still) still.end(); still = null; }); } const own = track(s, "video").filter((t) => t.readyState === "live"); return own.length ? own : (still = still || drawn(400)).tracks(); }, end() { if (still) still.end(); if (s) for (const t of s.getTracks()) t.stop(); } };
    }
    /** What friends are sent: the picture there is now, and your one sound track. */
    const sent = () => new MediaStream([...tracksNow(), ...(busOf() ? track(bus.stream, "audio") : [])]);
    function swap(t) { if (!mine || !link.shared) return; for (const { pc } of link.peers.values()) for (const s of pc.getSenders()) if (s.track && s.track.kind === "video") s.replaceTrack(t).catch(() => {}); }
    function sharing(on) { if (!mine) return; if (on) link.stream(sent); link.share(on); if (!on) useMic(false); paint(); }
    async function useMic(on) {
        if (!on) { if (voice) voice.disconnect(); if (mic) for (const t of mic.getTracks()) t.stop(); voice = mic = null; return paint(); } const mineNow = mine; try { needs("getUserMedia"); const s = await media.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); if (mine !== mineNow || !link.shared || !busOf()) { for (const t of s.getTracks()) t.stop(); return paint(); } if (mic) for (const t of mic.getTracks()) t.stop(); mic = s; voice = noise.context.createMediaStreamSource(s); voice.connect(bus); trouble = ""; } catch (e) { trouble = ((e && e.name) === "NotAllowedError" ? "The browser was not allowed to use your microphone." : "Your microphone could not be used: " + ((e && e.message) || e) + "."); } paint();
    }
    function end() { unfly(); home.remove(); const m = mine; mine = null; link.show(null); if (voice || mic) useMic(false); if (m) m.end(); room3.show(null); seen(theirs); }
    function stop() { turn++; trouble = ""; end(); paint(); }
    function pause() { if (!mine || !mine.film) return; const v = mine.video; if (v.paused) v.play().catch(() => {}); else v.pause(); paint(); }
    function loudly(v) { volume = Math.max(0, Math.min(100, v)); loud.value = volume; room3.loud.set(volume); keep(String(volume)); }
    function gainOf() { if (!gain && noise.context) { gain = noise.context.createGain(); gain.gain.value = 0; gain.connect(noise.shown || noise.out); } return gain; }

    // ---- what a friend shows
    let watch = null, drawing = false; const hush = () => { if (heard) { heard.disconnect(); heard = null; } };
    function friend(s) { if (!s || !theirs || s.stream !== theirs.stream || s.id !== theirs.id) hush(); theirs = s ? { ...s } : null; seen(theirs); paint(); }
    /** Puts it on the screen, unless something of yours is there. */
    function seen(s) {
        if (mine) return; if (!s || !(s.stream || s.picture)) { if (watch) { watch.srcObject = null; watch = null; } room3.show(null); return; }
        if (s.stream) { if (!watch || watch.srcObject !== s.stream) { watch = videoOf({ muted: true, autoplay: true, srcObject: s.stream }); watch.play().catch(() => {}); } room3.show(watch); return; }
        if (watch) { watch.srcObject = null; watch = null; } if (drawing) return; drawing = true; createImageBitmap(s.picture).then((b) => { if (!canvas) canvas = el("canvas"); if (canvas.width !== b.width || canvas.height !== b.height) { canvas.width = b.width; canvas.height = b.height; } canvas.getContext("2d").drawImage(b, 0, 0); b.close(); if (theirs && !mine && !theirs.stream) { room3.show(canvas); room3.fresh(); } }).catch(() => {}).finally(() => { drawing = false; });
    }
    // ---- a friend's game, and you have the second fly's place in it
    /** Their screen over the whole page, and your keys and mouse on it. */
    function handsOn() {
        large(true); if (big.hidden) { link.play("leave"); return; } const pad = el("div", { id: "pad" }), how = el("p", { textContent: "W A S D and the mouse, Space jumps, click shoots, 1 to 8 take a gun. Click the picture to hold the mouse; Esc lets it go." });
        pad.style.cssText = "position:absolute;inset:0;touch-action:none;cursor:crosshair"; how.style.cssText = "position:absolute;left:0;right:0;bottom:6px;margin:0;text-align:center;color:#fff;text-shadow:0 0 4px #000;pointer-events:none"; big.insertBefore(pad, shut); pad.append(how); shut.blur(); hands = takeHands(pad, (t) => link.play(t)); setTimeout(() => how.remove(), 9000);
    }
    /** 2026-12-27 -- what a fly sees that is on the screen, for the big one on its pedestal: { values, seeing } or null. Of a friend's only the picture of its eyes arrives, so it is read out of that, ten times a second, and how it hangs, shoots and is startled out of what their page says of it. */
    let copied = null, copiedAt = 0, pad = null; function eyes() {
        const own = mine && (mine.lives || mine.fly); if (own) return { values: own.plain ? DARK : own.view.values, seeing: mine.lives ? GAMES[mine.what] : "", firing: !!(mine.lives && mine.lives.firing), aloft: !!(mine.lives && mine.lives.aloft), jumps: mine.lives ? mine.lives.jumps : null, up: (mine.lives && mine.lives.tilt) || null }; const src = !mine && theirs && GAMES[theirs.what] ? room3.source : null, w = src ? src.videoWidth || src.width : 0; if (!(w > 1)) { copied = null; return null; }
        const t = performance.now(); if (!copied || t - copiedAt > 100) { copiedAt = t; if (!pad) { pad = el("canvas"); pad.width = ACROSS / 2; pad.height = DOWN / 2; } const g = pad.getContext("2d", { willReadFrequently: true }); g.drawImage(src, 0, 0, pad.width, pad.height); copied = { values: readBack(g.getImageData(0, 0, pad.width, pad.height).data, pad.width, pad.height, EYES, placeOf, ACROSS, DOWN), seeing: GAMES[theirs.what] }; } const of = toldOf(link.fly); return { ...copied, ...(of && of.plain ? { values: DARK } : {}), ...of };
    }
    /** One picture of what you show, as small as the slow way needs it. */
    let shot = null, eye = null; async function grab() {
        if (!mine) return null; let from = onIt(), w = from.videoWidth || from.width, h = from.videoHeight || from.height; const t = mine.film || mine.game || mine.fly || mine.lives ? null : mine.tracks()[0]; if (document.hidden && t && globalThis.ImageCapture) { if (!eye || eye.track !== t) eye = new ImageCapture(t); from = await eye.grabFrame(); w = from.width; h = from.height; }   // behind another tab a <video> stands still
        if (!(w > 0 && h > 0)) return null; const k = Math.min(1, SLOW.wide / w); shot = shot || el("canvas"); shot.width = Math.round(w * k); shot.height = Math.round(h * k); shot.getContext("2d").drawImage(from, 0, 0, shot.width, shot.height); return new Promise((done) => shot.toBlob(done, "image/jpeg", SLOW.quality));
    }

    loudly(volume); paint();
    return {
        room: room3, link, large, eyes, webcam, win, film, pinball, stop, pause, share: sharing, useMic, loudly, get mine() { return mine; }, get theirs() { return theirs; }, get near() { return near; }, doom, get video() { return mine ? onIt() : watch; }, quake, quake2, duel, playIn, fly, flyEyes, react, armKeys, disarm, get level() { return gain ? gain.gain.value : 0; }, /** Whether there is anything to hear, for which a browser wants a key or a click first. */ get sounds() { return !!(theirs && theirs.stream && !heard); },
        /** 2026-12-25 -- whether what is on it may go to everybody; `allowed`: you have said that yours may. */ forAll: (allowed) => forAll({ mine, theirs }, allowed),
        /** How many pixels of the right side the open panel covers. */ get covers() { return near && all.open && innerWidth >= 700 ? 322 : 0; },
        step(dt) {
            const p = me(), here = live(); near = here && !busy() && beforeScreen(p); panel.hidden = !near; roomRow.hidden = !(level && level.there()); const ac = noise.context;
            if (theirs && theirs.stream && !heard && !mine && ac && track(theirs.stream, "audio").length) { heard = ac.createMediaStreamSource(new MediaStream(track(theirs.stream, "audio"))); heard.connect(gainOf()); } else if (heard && mine) hush();
            if (gain) gain.gain.setTargetAtTime(here ? (volume / 100) ** 2 * loudAt(fromScreen(earAt())) : 0, ac.currentTime, 0.12);
            if (mine && mine.film && near) { const v = mine.video, long = Number.isFinite(v.duration) ? v.duration : 0, t = `${clock(v.currentTime)} / ${long ? clock(long) : "?"}`; if (at.textContent !== t) at.textContent = t; if (!seeking && long) { const x = Math.round((1000 * v.currentTime) / long); if (+seek.value !== x) seek.value = x; } }
            const seen9 = watched(); if (mine && mine.game) playOn(dt, seen9 || fromScreen(p) < 2 * SCREEN.wake || link.shared || !big.hidden); if (mine && mine.lives && mine.fresh()) room3.fresh(); if (mine && mine.fly) flyStep(dt, seen9 || fromScreen(p) < SCREEN.wake || link.shared || !big.hidden);
            room3.root.visible = seen9 || fromScreen(p) < 90; room3.step(dt, { fine: seen9 || fromScreen(p) < SCREEN.wake });
        },
        controls: () => (near ? room3.controls() : []), press(caster) { if (!near) return false; held = controlAt(room3.controls(), caster); if (held) held.take(caster.ray); return !!held; }, over: (caster) => near && !!controlAt(room3.controls(), caster), drag(caster) { if (held) held.drag(caster.ray); return !!held; }, drop() { const was = held; held = null; if (was) was.drop(); return !!was; },
        focus() { if (!near) return false; all.open = true; const f = panel.querySelector("button:not([hidden])"); if (f) f.focus(); return true; },
        hint: () => (!near ? "" : mine ? "The big screen. The panel stops it, or shares it with your friends." : theirs ? `${sayBoard({ theirs }).title} is on the big screen.` : "The big screen. Put your webcam, a window, a film or a game of pinball on it with the panel."),
        leave() { stop(); link.leave(); steady.stop(); room3.leave(); panel.replaceChildren(); panel.hidden = true; },
    };
}
