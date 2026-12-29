// WebGLEngine/world/townScreen.mjs -- 2026-12-25 -- THE BIG SCREEN IN AVATAR TOWN: where it stands, how a picture sits in it, how loud it is from where you are, and what its board says.
//
// Keith, 2026-12-24: "we could capture Webcam and play them On a screen in avatar town, or share a window view in there?" No picture and no network in here: world/townScreenScene.mjs draws the screen,
// ui/townScreen.mjs puts your webcam, a window, a film or a brain's game of pinball on it, ui/screenLink.mjs carries that to your friends, and ai-bridge/routes/town.js is where they meet.
// Gates: tools/ship/screenLink-selfcheck.mjs, tools/ship/townScreen-selfcheck.mjs.
"use strict";

/** On the grass across the street from the pond, its back to the houses. x, z: under the middle of the picture, which looks north, to the fountain. wide, high: the picture, in metres; foot: how far over the grass it begins. */
export const SCREEN = Object.freeze({ x: 8, z: 27.5, face: Math.PI, wide: 7.04, high: 3.96, foot: 1.75, near: 12, wake: 24, seat: Object.freeze({ x: 8, z: 22.6, head: 0 }), stand: Object.freeze({ x: 5.2, z: 23.6 }) });
/** What nobody walks through: the screen, and the stand with its buttons. Boxes on the ground. */
export const SCREEN_WALLS = Object.freeze([{ x: SCREEN.x, z: SCREEN.z, w: 3.75, d: 0.22 }, { x: SCREEN.stand.x, z: SCREEN.stand.z, w: 0.62, d: 0.16 }].map(Object.freeze));
export const screenWall = (x, z, r = 0) => SCREEN_WALLS.some((b) => Math.abs(x - b.x) < b.w + r && Math.abs(z - b.z) < b.d + r);
export const fromScreen = (p) => Math.hypot(p.x - SCREEN.x, p.z - SCREEN.z);
/** Whether you stand where you can see what is on it. */
export const beforeScreen = (p) => p.z < SCREEN.z && fromScreen(p) < SCREEN.near;
/** From where the page looks at it: seen whole, and from this side of the lamp post in the middle of the kerb (z 19.2 to 20). An upright window is too narrow for that and looks from across the street, past the post. */
export const viewOf = (p, upright) => (upright ? { x: SCREEN.x, z: SCREEN.z, far: 18.6, turn: 0.36, up: -0.1, over: 2.9 } : { x: (p.x + 2 * SCREEN.x) / 3, z: p.z, far: Math.max(2.2, 7.15 - (SCREEN.z - p.z)), turn: 0, up: -0.35, over: 3.1 });
/** The size of a picture of w by h dots that is to be seen whole, in metres. */
export function fitIn(w, h, W = SCREEN.wide, H = SCREEN.high) { if (!(w > 0 && h > 0)) return { w: W, h: H }; const k = Math.min(W / w, H / h); return { w: w * k, h: h * k }; }
/** How loud it is from d metres off: all of it in front of it, a fifth by the fountain, and nothing from the far side of the town. */
export const loudAt = (d) => (d >= 60 ? 0 : (1 / (1 + (Math.max(0, d - 6) / 11) ** 2)) * Math.min(1, (60 - d) / 15));

/** What can be on it. live: it shows what is happening now, so a red light burns. */
export const SHOWS = Object.freeze({ webcam: { yours: "Your webcam", theirs: "webcam", live: true }, window: { yours: "Your window", theirs: "window", live: true }, film: { yours: "Your film", theirs: "film", live: false }, pinball: { yours: "A brain plays pinball", theirs: "pinball", live: false }, quake: { yours: "A fly in Quake", theirs: "fly in Quake", live: false }, doom: { yours: "A fly in Doom", theirs: "fly in Doom", live: false } });
export const isShow = (w) => Object.hasOwn(SHOWS, w);
/** 2026-12-25 -- whether what is on it may be in a picture that goes to everybody, on YouTube or Twitch: a game always; what else is yours, once you have said so; what a friend shows, never. */
export const forAll = ({ mine = null, theirs = null } = {}, allowed = false) => (mine ? mine.what === "pinball" || allowed === true : !theirs);
const count = (n) => (n === 1 ? "1 friend is" : `${n} friends are`);
/**
 * What the board under the picture says, and the page's panel: { title, small, live }. mine: { what, two, duel, name, paused, shared, taken } or null, taken being the name of whoever is showing something to
 * everybody already. theirs: { name, what, way } or null, way being "" while it is on its way, "direct", "slow" or "lost". seen: how many friends are being sent yours.
 */
export function sayBoard({ mine = null, theirs = null, seen = 0 } = {}) {
    if (mine) return { title: (mine.what === "film" && mine.name ? mine.name : mine.duel ? mine.duel.says || `Fly against fly in Quake, ${mine.duel.score.join(" to ")}` : mine.two ? "Two flies in Quake" : SHOWS[mine.what].yours) + (mine.fly ? ", through a fly's eyes" : ""), live: SHOWS[mine.what].live, small: (mine.paused ? "Paused. " : "") + (!mine.shared ? "Only you can see it." : mine.taken ? `${mine.taken} is showing something to everybody, so only you can see yours.` : seen ? `${count(seen)} watching.` : "Friends can see it.") };
    if (theirs) return { title: `${theirs.name}'s ${SHOWS[theirs.what].theirs}`, live: SHOWS[theirs.what].live, small: theirs.way === "direct" ? "" : theirs.way === "slow" ? "It comes through SweK, a few pictures a second and without sound." : theirs.way === "lost" ? "It does not arrive." : "It is on its way\u2026" };
    return { title: "The big screen", small: "Nothing is on.", live: false };
}
