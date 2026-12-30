// WebGLEngine/ui/townTag.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// TAG WITH FRIENDS IN AVATAR TOWN: the button, the board, and the arrow over whoever has the tag. world/townTag.mjs is the game. Only who has pressed the button plays; leaving the page, or going through a door, is leaving the game.
// Gate: tools/ship/townTag-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { createTag, unpack, between } from "../world/townTag.mjs";
import { DRIVING } from "./townDrive.mjs";

const AWAY = 8000, tall = 1.75;   // ms without a picture: you are elsewhere, and not only on a slow computer
/** friends(): the friends who are drawn, { n, name, game, doing, aboard, body }; you(): your number in this town; mine(): you, { x, z, y, head, car, aboard }; ground(x, z). */
export function createTownTag({ scene, button, board, friends, you, mine, ground, data = {}, say = () => {}, back = () => {}, still = false, clock = () => performance.now() }) {
    const tag = createTag(), cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 4).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: 0xff5a1f, emissive: 0xff3c00, emissiveIntensity: 0.7, roughness: 0.5 })); cone.visible = false; cone.name = "tag"; scene.add(cone);
    let told = "", label = "", seen = clock(), t = 0, called = new Set(); const nameOf = (n) => { const p = friends().find((q) => q.n === n); return p ? p.name : "Somebody"; }, playing = () => friends().filter((p) => unpack(p.game)), show = (s) => { if (s === told) return; told = s; board.textContent = s; board.hidden = !s; }, mark = (s) => { if (s === label) return; label = s; button.textContent = s; button.setAttribute("aria-pressed", String(tag.on)); };
    const quit = (why) => { if (!tag.on) return; const h = Math.round(tag.had), n = tag.passed; tag.leave(); cone.visible = false; data.tag = ""; show(""); say(`${why} You had the tag for ${h} second${h === 1 ? "" : "s"} and passed it on ${n === 1 ? "once" : n + " times"}.`); };
    button.onclick = () => { if (tag.on) quit("You have stopped playing tag."); else if (you()) { tag.join(you(), playing().map((p) => p.game)); seen = clock(); say(tag.mine ? "You have the tag. Touch somebody to pass it on, on foot or with the car." : "You are playing tag. Whoever has the arrow over them is after you."); } back(); };
    return {
        tag, arrow: cone, get pace() { return tag.pace; }, /** What the other pages are told. */ told: () => (tag.on && clock() - seen < AWAY ? tag.told() : ""),
        step(dt) {
            const now = clock(), all = friends(), some = all.length > 0; if (tag.on && now - seen > AWAY) quit("You went away, so you are out of the game of tag."); seen = now; button.hidden = !some && !tag.on;
            const play = playing(); for (const n of called) if (!play.some((p) => p.n === n)) called.delete(n); if (!tag.on) { const p = play.find((q) => !called.has(q.n)); if (p) { for (const q of play) called.add(q.n); say(`${p.name} is playing tag. Press "Join tag" to play too.`); } mark(play.length ? "Join tag" : "Play tag"); return; }
            if (tag.you !== you()) tag.join(you(), play.map((p) => p.game));   // the bridge had lost sight of you, and gave you another number
            for (const q of play) called.add(q.n); mark("Stop tag"); const me = mine(); if (me.aboard) return quit("You sailed away, so you are out of the game of tag.");
            const folk = play.map((p) => ({ n: p.n, word: p.game, x: p.body.x, z: p.body.z, y: p.body.y || 0, head: p.body.want ?? p.body.head, car: p.doing === DRIVING, aboard: p.aboard })), got = tag.step(dt, me, folk), g = tag.game, it = folk.find((p) => p.n === g.it), dist = (p) => Math.round(between(me, p));
            if (got) say(got.got === you() ? (got.by ? `${nameOf(got.by)} tagged you!` : "The tag is yours now.") : got.by === you() ? `You tagged ${nameOf(got.got)}!` : got.by ? `${nameOf(got.by)} tagged ${nameOf(got.got)}.` : `${nameOf(got.got)} has the tag now.`);
            const near = folk.filter((p) => !p.aboard).sort((a, b) => between(me, a) - between(me, b))[0]; data.tag = tag.mine ? "it" : "free";
            show(!folk.length ? "Tag: waiting for a friend to join" : tag.mine ? (tag.wait > 0 ? `You have the tag! Let them run: ${Math.ceil(tag.wait)}` : near ? `You have the tag! ${nameOf(near.n)} is ${dist(near)} m away` : "You have the tag!") : it ? (tag.wait > 0 ? `Run! ${nameOf(it.n)} has the tag` : `${nameOf(it.n)} has the tag, ${dist(it)} m away`) : "Whoever had the tag has left");
            t += dt; const w = tag.mine ? me : it; cone.visible = !!w && folk.length > 0; if (w) { cone.position.set(w.x, (w.y || ground(w.x, w.z)) + (w.car ? 1.55 : tall) + 0.75 + (still ? 0 : 0.08 * Math.sin(4 * t)), w.z); if (!still) cone.rotation.y = 1.5 * t; }
        },
        leave: () => { quit("Your friends' town is closed, and the game of tag with it."); button.hidden = true; },
    };
}
