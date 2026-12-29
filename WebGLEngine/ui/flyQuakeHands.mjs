// WebGLEngine/ui/flyQuakeHands.mjs -- 2026-12-28 -- A FRIEND PLAYS THE SECOND FLY: what goes over the direct link between the two pages (ui/screenLink.mjs), and the keys and the mouse at the friend's.
//
// Keith: "lets do all 5" (the fourth: two flies in one game, a friend and you). The friend sees your town's big screen, as before; while they play, that shows what the second fly's place sees. What they send is five numbers thirty times a second and
// nothing else, and here they are held to what a player's hands can do. ONLY WHO SHOWS THE GAME DECIDES whether anybody may: nobody can until the box is ticked, and it is empty again for whatever is shown next. One at a time; who does not say
// anything for SILENT seconds gives the place back to the fly. Without a direct link nobody can: single pictures come too late to play by. Pure but for takeHands. Gate: tools/ship/flyQuakeTwo-selfcheck.mjs.
"use strict";
export const EVERY = 1 / 30, SILENT = 2, MOST_TURN = 180;   // seconds; degrees in one message
const held = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);
/** What the hands say: [ahead, to the right, -1..1; turned to the left, up, degrees since the last; 1 fire + 2 jump + 4 * the number of a gun]. Anything else: null. */
export const toldHands = (d) => { let a = d; if (typeof d === "string") { if (d.length > 200) return null; try { a = JSON.parse(d); } catch (e) { return null; } } return Array.isArray(a) && a.length === 5 && a.every((x) => typeof x === "number" && Number.isFinite(x)) ? { ahead: held(a[0], -1, 1), side: held(a[1], -1, 1), left: held(a[2], -MOST_TURN, MOST_TURN), up: held(a[3], -MOST_TURN, MOST_TURN), fire: !!(a[4] & 1), jump: !!(a[4] & 2), gun: held((a[4] >> 2) & 15, 0, 8) } : null; };

/** Who plays, at the page that shows the game. take(hands or null): what the second place does now, null: it is the fly's again. tell(n, word): to friend n: "no", "free", "yours" or "taken". clock() in ms. also: who else hears friends over the same line first (ui/flyCupGuests.mjs). */
export function createPlace({ take, tell, clock = () => performance.now(), onChange = () => {}, also = null }) {
    let open = false, by = 0, at = 0; const here = new Set();
    const word = (n) => (!open ? "no" : by === n ? "yours" : by ? "taken" : "free"), say = () => { for (const n of here) tell(n, word(n)); onChange(); }, free = () => { if (!by) return; by = 0; take(null); };
    return {
        get open() { return open; }, get by() { return by; },
        /** Whether friends may. */ allow(on) { if (open === !!on) return; open = !!on; if (!open) free(); say(); },
        /** A friend's link stands, or is gone. */ come(n) { here.add(n); tell(n, word(n)); if (also) also.come(n); }, go(n) { here.delete(n); if (also) also.go(n); if (by === n) { free(); say(); } },
        hear(n, d) {
            if (!here.has(n) || typeof d !== "string") return; if (also && also.hear(n, d)) return; if (d === "leave") { if (by === n) { free(); say(); } return; } if (d === "play") { if (open && !by) { by = n; at = clock(); take({ ahead: 0, side: 0, left: 0, up: 0, fire: false, jump: false, gun: 0 }); say(); } else tell(n, word(n)); return; }
            if (by !== n) return; const h = toldHands(d); if (h) { at = clock(); take(h); }
        },
        /** Now and then: whoever has gone quiet has gone. */ step() { if (by && clock() - at > 1000 * SILENT) { free(); say(); } },
        end() { free(); open = false; here.clear(); if (also) also.end(); },
    };
}

const KEYS = { KeyW: "ahead", ArrowUp: "ahead", KeyS: "back", ArrowDown: "back", KeyA: "left", KeyD: "right", ArrowLeft: "turnLeft", ArrowRight: "turnRight", Space: "jump", ControlLeft: "fire", ControlRight: "fire" };
/** 2026-12-28 -- What a gamepad says (the browser's standard layout), or null when nobody touches it: the left stick goes, the right one turns, a trigger or A fires, B or X jumps (and opens doors in Doom), the shoulders change the gun. was: its last answer. */
export function padHands(p, was = null) {
    if (!p || !p.connected || !p.axes || p.axes.length < 2) return null; const ax = (i) => { const v = p.axes[i] || 0, m = Math.abs(v); return m < 0.15 ? 0 : Math.sign(v) * Math.min(1, (m - 0.15) / 0.8); }, on = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4)), curve = (v) => v * Math.abs(v);
    const step = (on(5) ? 1 : 0) - (on(4) ? 1 : 0) || 0, h = { ahead: -ax(1) || 0, side: ax(0), left: -curve(ax(2)) || 0, up: -curve(ax(3)) || 0, fire: on(7) || on(0), jump: on(1) || on(2), step, change: step && !(was && was.step === step) ? step : 0 }; return h.ahead || h.side || h.left || h.up || h.fire || h.jump || step ? h : null;
}
const PAD_TURN = 220;   // degrees a second with the stick all the way over
/** The keys, the mouse and a gamepad on `pad`, which lies over the picture: send(text) thirty times a second until stop(). What is held when the page loses the keyboard is let go. Escape is the browser's, to give the mouse back; the button by the picture leaves the game. */
export function takeHands(pad, send, { every = EVERY, sure = 0.12, pads = () => (globalThis.navigator && navigator.getGamepads ? [...navigator.getGamepads()] : []) } = {}) {
    const down = new Set(); let left = 0, up = 0, gun = 0, fire = false, was = null, held9 = 1, last = performance.now(); const doc = pad.ownerDocument, on = [], hear = (o, k, f, how) => { o.addEventListener(k, f, how); on.push([o, k, f, how]); };
    hear(doc, "keydown", (e) => { const k = KEYS[e.code], g = /^Digit([1-8])$/.exec(e.code); if (!k && !g) return; e.preventDefault(); e.stopImmediatePropagation(); if (g) gun = +g[1]; else down.add(k); }, true); hear(doc, "keyup", (e) => { const k = KEYS[e.code]; if (k) { down.delete(k); e.stopImmediatePropagation(); } }, true);
    hear(doc.defaultView, "blur", () => { down.clear(); fire = false; }); hear(pad, "pointerdown", (e) => { e.preventDefault(); if (e.pointerType === "mouse" && doc.pointerLockElement !== pad && pad.requestPointerLock) { const p = pad.requestPointerLock(); if (p && p.catch) p.catch(() => {}); return; } if (e.pointerType === "mouse") fire = true; }); hear(doc, "pointerup", () => { fire = false; });
    hear(doc, "pointermove", (e) => { if (doc.pointerLockElement !== pad && !(e.pointerType !== "mouse" && e.buttons)) return; left -= sure * e.movementX; up -= sure * e.movementY; });
    const t = setInterval(() => { const now = performance.now(), went = Math.min(0.25, (now - last) / 1000); last = now; /* by the clock: a busy page is late with its timers */ const k = (a, b) => (down.has(a) ? 1 : 0) - (down.has(b) ? 1 : 0); left += 140 * went * k("turnLeft", "turnRight"); let p = null; try { for (const g of pads()) p = p || padHands(g, was); } catch (e) { /* a page that may not ask for one */ } was = p; if (gun) held9 = gun; if (p) { left += PAD_TURN * went * p.left; up += PAD_TURN * went * p.up; if (p.change) gun = held9 = Math.max(1, Math.min(8, held9 + p.change)); } const both = (a, b) => Math.round(100 * Math.max(-1, Math.min(1, a + b))) / 100;
        send(JSON.stringify([both(k("ahead", "back"), p ? p.ahead : 0), both(k("right", "left"), p ? p.side : 0), Math.round(100 * left) / 100, Math.round(100 * up) / 100, (fire || down.has("fire") || (p && p.fire) ? 1 : 0) + (down.has("jump") || (p && p.jump) ? 2 : 0) + 4 * gun])); left = up = gun = 0; }, 1000 * every);
    return { stop() { clearInterval(t); for (const [o, k, f, how] of on) o.removeEventListener(k, f, how); if (doc.pointerLockElement === pad) doc.exitPointerLock(); } };
}
