// WebGLEngine/ui/avatarFeelings.mjs -- 2026-12-23
//
// WHAT THE OTHER AVATARS DO WITH THE AI'S SIGNAL. ui/aiFeeling.mjs announces what the AI is doing and the feeling it named
// for its reply; Visi has all eleven feelings as faces, and these four have less to say them with:
//   the talking head    a face for each, on the five channels its rig has (thead.html's api.channels)
//   the Ultron orb      a colour for each (the orb is drawn red and hue-turned), and its own thinking state
//   the AI presence orb no feelings; murmur's thinking, responding, success and error states
//   the SVG robot       a move where one honestly fits, and nothing where none does
//   a rigged model      whatever face morphs and clips THAT model ships (RIG_LOOKS, rigLook): RobotExpressive, StickWoman, and
//                       the pencil, character and voxel drawings of them, which add a tint because a face is lost at their size
//   the blobulator      a colour, a mood and a move; Gauges 3000's core and the GPU blobulator, a colour
// Pure: no DOM and no clock of its own; every `now` is the page's performance.now(). Gate: tools/ship/aiFeeling-selfcheck.mjs.
"use strict";
import { AI_LOOK_S, LOOK_S } from "./visiDrive.mjs";
import { resolveMorphMap } from "./avatarExpression.js";

/** brow -0.4..0.4, mouthCurve -1..1, eye 0.6..1.4, o: a round open mouth. neutral is absent: the head's own resting face. */
export const HEAD_FACES = Object.freeze({
    calm:       { brow: 0.04,  mouthCurve: 0.3,   eye: 0.88, o: false },
    warm:       { brow: 0.08,  mouthCurve: 0.7,   eye: 0.95, o: false },
    curious:    { brow: 0.24,  mouthCurve: 0.2,   eye: 1.18, o: false },
    unsure:     { brow: -0.1,  mouthCurve: -0.3,  eye: 1.1,  o: false },
    delighted:  { brow: 0.18,  mouthCurve: 1.0,   eye: 1.12, o: false },
    startled:   { brow: 0.36,  mouthCurve: 0.0,   eye: 1.36, o: true },
    angry:      { brow: -0.36, mouthCurve: -0.5,  eye: 0.8,  o: false },
    deflated:   { brow: -0.2,  mouthCurve: -0.9,  eye: 0.78, o: false },
    docile:     { brow: 0.12,  mouthCurve: 0.4,   eye: 0.75, o: false },
    disdainful: { brow: -0.22, mouthCurve: -0.6,  eye: 0.65, o: false },
});

/** Hues in degrees. neutral is absent: the accent the viewer chose. Angry is a pink-red, because the orb is already red. */
export const ORB_HUES = Object.freeze({ warm: 30, delighted: 52, disdainful: 85, docile: 130, curious: 175, calm: 200, deflated: 230, unsure: 265, startled: 300, angry: 335 });

/** The SVG robot's own moves. The rest are absent on purpose: a wave would misreport "unsure", and red means an error on this robot, not anger. */
export const ROBOT_MOVES = Object.freeze({ delighted: "cheer", warm: "wave", calm: "nod", docile: "nod", curious: "nod", startled: "spin" });

/** For a rigged model: a face by ui/avatarExpression.js's expression names, and clips to try in order. A model without either shows nothing for that feeling.
 *  The whole-word names (MatchPoint, RoyalWave, Veto ...) are vendor/emotes's, and come first because "wave" also finds its Shockwave. */
export const RIG_LOOKS = Object.freeze({
    delighted:  { face: "smile", strength: 1,    clips: [/^matchpoint$/i, /thumbs?.?up|cheer|clap/i, /dance/i] },
    warm:       { face: "smile", strength: 0.6,  clips: [/^royalwave$/i, /wave/i] },
    calm:       { face: "smile", strength: 0.3,  clips: [] },
    curious:    { face: null,    strength: 0,    clips: [/^(yes|nod)/i] },
    docile:     { face: null,    strength: 0,    clips: [/^(yes|nod)/i] },
    startled:   { face: "shock", strength: 1,    clips: [/^(jump|startle)/i] },
    angry:      { face: "angry", strength: 1,    clips: [/^veto$/i, /^(no|shake.*)$/i] },
    disdainful: { face: "glare", strength: 0.55, clips: [/^slowclap$/i, /^(no|shake.*)$/i] },
    deflated:   { face: "sad",   strength: 1,    clips: [/^cantlook$/i] },
    unsure:     { face: "sad",   strength: 0.45, clips: [/^notme$/i] },
});
/** ui/aiFeeling.mjs's MOVES, body by body. rig: clips to try in order (the whole-word names are vendor/emotes's, looked at from the front one by one). robot: the SVG
 *  robot's move; head: thead.html's gesture; blob: the blobulator's reaction; visi: an accent. A body without an entry does nothing extra: no other move stands in. */
export const BODY_MOVES = Object.freeze({
    wave:     { rig: [/^royalwave$/i, /^wave/i], robot: "wave", head: "wave", blob: "wave" },
    bow:      { rig: [/^curtaincall$/i, /^bow/i], head: "bow" },
    cheer:    { rig: [/^matchpoint$/i, /^cheer/i, /thumbs?.?up/i], robot: "cheer" },
    clap:     { rig: [/^slowclap$/i, /^clap/i] },
    nod:      { rig: [/^(yes|nod)/i], robot: "nod", head: "nod", blob: "nod", visi: "soft-nod" },
    shake:    { rig: [/^veto$/i, /^(no|shake.*)$/i], head: "shake", visi: "shake" },
    shrug:    { rig: [/^notme$/i, /^shrug/i] },
    dance:    { rig: [/^switchstep$/i, /^dance/i], robot: "dance", head: "dance", blob: "dance" },
    jump:     { rig: [/^jump$/i], head: "jump", blob: "bounce" },
    backflip: { rig: [/^fullsend$/i, /flip/i] },
    flex:     { rig: [/^peakform$/i, /flex/i] },
    beckon:   { rig: [/^yourmove$/i, /beckon/i] },
    hide:     { rig: [/^cantlook$/i] },
    swoon:    { rig: [/^swoon$/i, /faint/i] },
    guitar:   { rig: [/^powerchord$/i] },
    drums:    { rig: [/^rimshot$/i] },
    lift:     { rig: [/^heavylifting$/i] },
    glitch:   { rig: [/^shortcircuit$/i] },
    pose:     { rig: [/^photoop$/i] },
    listen:   { rig: [/^louder$/i] },
});
export const MOVE_MS = 4000;   // how long a drawing that cannot move keeps the pose
export const moveOf = (move, body) => (Object.prototype.hasOwnProperty.call(BODY_MOVES, move) ? BODY_MOVES[move][body] || null : null);
/** The clip of a named move among a model's own, or -1. */
export function moveClip(move, clipNames = []) {
    for (const re of moveOf(move, "rig") || []) { const i = clipNames.findIndex((n) => re.test(n || "")); if (i >= 0) return i; }
    return -1;
}
/** What a model with these morph and clip names can show: { morphs: { name: weight } or null, clip: index or -1 }. A move it has takes the clip's place. */
export function rigLook(feeling, morphNames = [], clipNames = [], move = null) {
    const asked = moveClip(move, clipNames);
    const look = Object.prototype.hasOwnProperty.call(RIG_LOOKS, feeling) ? RIG_LOOKS[feeling] : null;
    if (!look) return { morphs: null, clip: asked };
    const m = look.face ? resolveMorphMap(look.face, morphNames, look.strength) : null;
    let clip = asked; if (clip < 0) for (const re of look.clips) if ((clip = clipNames.findIndex((n) => re.test(n || ""))) >= 0) break;
    return { morphs: m && m.ok ? m.map : null, clip };
}
/** Set morph weights on a loaded three.js scene; every other morph goes to 0. null clears them all. */
export function applyMorphs(root, morphs) {
    root.traverse((o) => { if (o.morphTargetDictionary && o.morphTargetInfluences) for (const [n, i] of Object.entries(o.morphTargetDictionary)) o.morphTargetInfluences[i] = (morphs && morphs[n]) || 0; });
}
export const morphNamesOf = (root) => { const s = new Set(); root.traverse((o) => { for (const n of Object.keys(o.morphTargetDictionary || {})) s.add(n); }); return [...s]; };

/** The blobulator avatar: the driver's mood while the feeling lasts (over 0.5 it picks lively moves) and one move at the start. */
export const BLOB_LOOKS = Object.freeze({
    delighted: { mood: 0.95, move: "dance" }, warm: { mood: 0.7, move: "wave" }, calm: { mood: 0.3, move: "nod" }, curious: { mood: 0.6, move: "rotateHead" }, docile: { mood: 0.25, move: "nod" },
    startled: { mood: 0.9, move: "bounce" }, angry: { mood: 0.8, move: null }, disdainful: { mood: 0.2, move: null }, deflated: { mood: 0.05, move: null }, unsure: { mood: 0.3, move: null },
});

/** The feeling to show now: held AI_LOOK_S if nothing is spoken, through the voice if one starts in that time, and LOOK_S after it. Visi's timing. */
export function createFeelingHold() {
    let feeling = null, until = 0;
    const at = (now) => { if (feeling && now >= until) feeling = null; return feeling; };
    return {
        at,
        ai(sig, now) {
            if (sig.activity === "thinking") feeling = null;
            if (sig.feeling) { feeling = sig.feeling; until = now + AI_LOOK_S * 1000; }
        },
        talking(on, now) { if (at(now)) { if (on) until = Infinity; else if (until === Infinity) until = now + LOOK_S * 1000; } },
        error(now) { feeling = "startled"; until = now + LOOK_S * 1000; },
    };
}

const hueOf = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b);
    if (!d) return 0;
    return ((M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360;
};
const hexOf = (h) => "#" + [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (0.6 - 0.4 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }).join("");

/** A feeling's colour as [r, g, b] in 0..1, or null for neutral. */
export const feelingRgb = (feeling) => (Object.prototype.hasOwnProperty.call(ORB_HUES, feeling) ? rgbOf(hexOf(ORB_HUES[feeling])) : null);
export const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** Eases a tint in and out: (feeling, dt) -> { rgb, k }, k from 0 (none) to 1. The colour stays put while it fades. */
export function createTintFade() {
    let rgb = [1, 1, 1], k = 0;
    return (feeling, dt) => {
        const to = feelingRgb(feeling), a = 1 - Math.exp(-6 * dt);
        if (to) { rgb = k < 0.01 ? to : rgb.map((c, i) => c + (to[i] - c) * a); k += (1 - k) * a; }
        else { k -= k * a; if (k < 0.01) k = 0; }
        return { rgb, k };
    };
}

/** The orb's accent: the viewer's own, turning to a feeling's hue the short way round and back again, about half a second each way. */
export function createOrbTint() {
    let hue = null;   // null: exactly the viewer's accent
    return (accent, feeling, dt) => {
        const home = hueOf(accent), to = Object.prototype.hasOwnProperty.call(ORB_HUES, feeling) ? ORB_HUES[feeling] : null;
        if (hue === null && to === null) return accent;
        const goal = to === null ? home : to, from = hue === null ? home : hue, gap = ((goal - from + 540) % 360) - 180;
        hue = (from + gap * (1 - Math.exp(-6 * dt)) + 360) % 360;
        if (to === null && Math.abs(gap) < 1) { hue = null; return accent; }
        return hexOf(hue);
    };
}

export const REPLY_MS = 2500, SUCCESS_MS = 3000, ERROR_MS = 4000;   // the last two are ui/aiPresenceOrbWidget.js's holds
/** Moves murmur's state machine (`state`: .state and setState()). A state somebody else set meanwhile, a button or the voice layer, is left alone. */
export function createPresenceDrive(state) {
    let mine = null, next = [], talking = false;
    const go = (now, [name, ms], ...then) => { mine = name; state.setState(name); next = ms ? [now + ms, ...then] : []; };
    return {
        ai(sig, now) {
            if (sig.activity === "thinking" || sig.activity === "listening") go(now, [sig.activity]);
            else if (sig.activity === "idle" && mine === "thinking" && !talking) go(now, ["responding", REPLY_MS], ["success", SUCCESS_MS], ["idle"]);
        },
        talking(on, now) {
            if (on) { talking = true; go(now, ["responding"]); }
            else if (talking) { talking = false; go(now, ["success", SUCCESS_MS], ["idle"]); }
        },
        error(now) { go(now, ["error", ERROR_MS], [talking ? "responding" : "idle"]); },
        tick(now) {
            if (!next.length) return;
            if (state.state !== mine) { next = []; return; }
            if (now >= next[0]) go(now, ...next.slice(1));
        },
    };
}
