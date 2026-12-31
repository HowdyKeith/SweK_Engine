// WebGLEngine/ui/townReact.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townReact-selfcheck.mjs.
//
// ADA AND BO MIND THE WEATHER (2026-12-30, the owner: "people could also react to weathers"). Umbrellas in the rain, a jump at thunder, a stroll in the snow, a call into the fog, and when it rains fire they run about
// the fountain until it is over. Then they go back to where they stand. Whoever is being talked to, is on Town TV or shows a friend round does none of it, and nobody is ever hurt.
// All of it is written here; no AI is asked. With `still` (reduced motion) nobody runs: they go to the fountain and stay by it.
"use strict";
import * as THREE from "three";
import { move } from "../world/avatarTown.mjs";
import { wayTo, MEET } from "../world/townPaths.mjs";
/** What kind of weather it is for somebody out in it. */
export const mood = (now) => (now.fire > 0.3 ? "fire" : now.snow > 0.3 ? "snow" : now.rain > 0.15 ? "rain" : now.kind === "fog" ? "fog" : "");
export const SAYS = Object.freeze({
    fire: ["Fire! Fire!", "To the fountain!", "The roofs are burning!", "Who ordered this weather?", "Not my roof!", "Make it rain! Real rain!"], rain: ["Good thing I brought an umbrella.", "The fountain is wet enough already.", "Mind the puddles."],
    snow: ["It is snowing!", "I caught one.", "Careful, the street is slippery.", "My feet are cold."], fog: ["Hello? Is anybody there?", "I can hardly see the fountain."], thunder: ["Oh!", "That was close!"], over: ["Phew.", "Is it over?"],
});
export const FACTS = Object.freeze({ fire: "It is raining fire, the roofs burn and everybody runs about, but nobody is hurt.", rain: "It is raining.", snow: "It is snowing and the street is icy.", fog: "There is thick fog." });
export const RUN = 3.6, STROLL = 1.1; const ROUND = MEET.filter((m) => m.by === "fountain"), near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** two: Ada and Bo, on their homes; free(b): nobody else wants them now; bubble(b, text) puts a word over a head and gives nothing back; folk(): whoever else is on foot. */
export function createReact({ scene, two, free, bubble, folk = () => [], things = () => [], still = false, rand = Math.random }) {
    const pick = (l) => l[Math.min(l.length - 1, Math.floor(rand() * l.length))], all = two.map((b, i) => ({ b, i, home: { x: b.x, z: b.z, head: b.head }, way: [], speed: 0, spot: -1, said: null, left: 0, next: 1 + 3 * i, rest: 0, stuck: 0, met: false, brolly: null, open: 0 })); let was = "", last = "";
    const quiet = (m) => { if (m.said && m.b.bubble === m.said) bubble(m.b, null); m.said = null; }, tell = (m, kind) => { const l = SAYS[kind].filter((t) => t !== last); bubble(m.b, last = pick(l)); m.said = m.b.bubble; m.left = 3; };
    const umbrella = (m) => { const g = new THREE.Group(), c = m.i ? 0x3f7fd0 : 0xd8433f, top = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.34, 8, 1, true), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, side: THREE.DoubleSide, flatShading: true })), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 6), new THREE.MeshStandardMaterial({ color: 0x40342a })); top.position.y = m.b.tall + 0.36; pole.position.y = m.b.tall - 0.2; top.castShadow = true; g.add(top, pole); g.position.set(0.24, 0, 0.16); m.b.pivot.add(g); return g; };
    /** The way there. Whoever got stuck goes round the other one the next time: until 2026-12-30 both took the same way again, and two who met face to face stood there for good. */
    const go = (m, to) => { const o = two[1 - m.i]; m.way = m.met ? wayTo(m.b, to, [...things(), { x: o.x, z: o.z }]) : wayTo(m.b, to, things()); if (!m.way.length) m.way = wayTo(m.b, to, things()); m.stuck = 0; m.met = false; };
    function walk(m, dt, pace) {
        const b = m.b, before = { x: b.x, z: b.z }; while (m.way.length && Math.hypot(m.way[0][0] - b.x, m.way[0][1] - b.z) < 0.25) m.way.shift(); if (!m.way.length) { m.speed = 0; return true; }
        const [x, z] = m.way[0], a = Math.atan2(x - b.x, z - b.z), d = Math.hypot(x - b.x, z - b.z), v = pace * Math.max(0.15, Math.cos(near(a - b.head))), s = Math.min(d, v * dt), to = move(b, Math.sin(a) * s, Math.cos(a) * s, [...folk(), two[1 - m.i]]); b.want = a; b.x = to.x; b.z = to.z; m.speed = Math.hypot(b.x - before.x, b.z - before.z) / Math.max(1e-4, dt); m.stuck = m.speed < 0.25 * v ? m.stuck + dt : 0; if (m.stuck > 1.2) { m.way = []; m.stuck = 0; m.met = true; } return false;
    }
    return {
        all, get mood() { return was; }, speed: (i) => all[i].speed, facts: () => FACTS[was] || "", /** What is over a head is only a word about the weather: it is not written on films. */ aside: (b) => all.some((m) => m.b === b && !!m.said && b.bubble === m.said),
        /** A clap of thunder: both of them start. */
        thunder() { for (const m of all) if (free(m.b)) { m.b.look("startled", null); tell(m, "thunder"); } },
        step(dt, now) {
            const kind = mood(now), over = was === "fire" && kind !== "fire", fresh = kind !== was; was = kind;
            for (const m of all) {
                const wet = kind === "rain", b = m.b; m.open += (Number(wet) - m.open) * (1 - Math.exp(-5 * dt)); if (wet && !m.brolly) m.brolly = umbrella(m); if (m.brolly) { m.brolly.visible = m.open > 0.02; m.brolly.children[0].scale.set(m.open, 1, m.open); }
                m.speed = 0; if (!free(b)) { quiet(m); m.way = []; m.rest = 0; m.away = true; continue; } if (m.left > 0 && (m.left -= dt) <= 0) quiet(m);
                if (fresh) { m.way = []; m.rest = kind === "fire" ? 0.3 * m.i : 0; if (over) tell(m, "over"); else if (kind) { b.look(kind === "fire" ? "startled" : kind === "snow" ? "delighted" : null, null); m.next = 0.4 + 2.2 * m.i; } else b.look(null, null); }
                if (kind && (m.next -= dt) <= 0) { m.next = (kind === "fire" ? 5 : 12) + 8 * rand(); if (!b.bubble) tell(m, kind); if (kind === "snow" && !m.way.length) b.look("delighted", "pose"); }
                if (kind === "fire" || kind === "snow") { const pace = kind === "fire" && !still ? RUN * (0.94 + 0.12 * m.i) : STROLL; if (m.way.length) { walk(m, dt, pace); continue; } if ((m.rest -= dt) > 0 || (still && m.spot >= 0 && kind === "fire")) continue; const c = ROUND.map((s, k) => k).filter((k) => k !== m.spot && k !== all[1 - m.i].spot); m.spot = pick(c); go(m, ROUND[m.spot]); m.rest = kind === "fire" ? 0.2 : 4 + 6 * rand(); continue; }
                m.spot = -1; if (m.way.length || Math.hypot(b.x - m.home.x, b.z - m.home.z) > 0.4) { if (!m.way.length && (m.rest -= dt) <= 0) { go(m, m.home); m.rest = 1.5; } walk(m, dt, 1.5); if (!m.way.length) b.want = m.home.head; }
            }
        },
    };
}
