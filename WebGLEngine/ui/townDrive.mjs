// WebGLEngine/ui/townDrive.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// YOUR CAR IN AVATAR TOWN: the green one, parked on the road to the pier. Get in, drive about, race the brain-driven one round the streets; and a friend who drives is seen to drive. world/townRace.mjs has the driving and
// the race, this has the page's part: the cars that are drawn, the words, the lap board, and how good the other driver is, which goes up when you win and down when you do not. The physics is fetched when you first get in.
// Gate: tools/ship/townRace-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { createCarBody } from "../world/townCarBody.mjs";
import { createDrive, canEnter, outOf, PARK, SIZE, LAPS, LEVELS, startLine } from "../world/townRace.mjs";
import { GUESTS, aside } from "../world/townGuests.mjs";

export const STORE = "swek.town.race", DRIVING = "driving", FORGET = 14;
const BOX = GUESTS.car.box, secs = (t) => t.toFixed(1) + " s", worldNow = async () => { const [{ box3d }, { worldFromModule }, w] = await Promise.all([import("../physics/box3d/box3dLoader.js"), import("../render/slugTicker.mjs"), fetch("/brain/townDriverWeights.json").then((r) => { if (!r.ok) throw new Error("the other driver could not be fetched"); return r.json(); })]), up = await box3d.init(); if (!up.ready) throw new Error("the car's physics did not start: " + up.reason); return { fresh: () => worldFromModule(box3d._mod, [0, -9.81, 0]), weights: Float32Array.from(w.weights) }; };

/** Light on the road before a car: a picture of it, one for all of them, so that no lamp has to be worked out. */
function headlights() {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"), d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const on = 1 - y / 127, wide = 0.28 + 0.72 * on, u = Math.abs(x / 31.5 - 1) / wide, a = Math.max(0, 1 - u * u) * (1 - on) ** 1.4 * Math.min(1, on * 9); d.data.set([255, 240, 205, 235 * a], (y * 64 + x) * 4); } g.putImageData(d, 0, 0);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 }), flat = new THREE.PlaneGeometry(5.6, 11).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.05, 5.5 + SIZE.long), all = new Map();
    return { on(b) { const p = new THREE.Mesh(flat, m); p.visible = false; p.renderOrder = 1; b.pivot.add(p); all.set(b, p); const leave = b.leave; b.leave = function () { all.delete(b); leave.call(b); }; return b; }, /** much: 0 to 1; but: a car nobody is in. */ show(much, but) { m.opacity = much; for (const [b, p] of all) p.visible = much > 0.01 && b !== but; } };
}
/** sky(): what the weather does to the street, { ice, fires }, as world/townRace.mjs has it. board: the element for the lap board. button: starts a race. people(): everybody who may be in the road, { x, z, y, wide }, in metres. blocked(x, z): where nobody can stand. */
export async function createTownDrive({ scene, loader, board, button, data, dark = () => 0, people = () => [], blocked = () => false, sky = () => ({}), store = null, back = () => {}, say = () => {} }) {
    const beams = headlights(), car = beams.on(await createCarBody(scene, { n: 1, loader })), friends = new Map(); let ready = null, drive = null, world = null, rival = null, on = false, starting = false, trouble = "", told = "", spoken = ""; const save = (() => { try { const v = JSON.parse(store.getItem(STORE)); return { level: Math.max(0, Math.min(LEVELS.length - 1, v.level | 0)), best: v.best > 0 ? +v.best : 0 }; } catch (e) { return { level: 1, best: 0 }; } })();
    const stand = (p) => Object.assign(car, { x: p.x, z: p.z, head: p.head, want: null }), show = (t) => { if (t === told) return; told = t; board.textContent = t; board.hidden = !t; }, end = () => { if (world) world.destroy(); world = drive = null; if (rival) rival.leave(); rival = null; };
    stand(PARK); car.step(0, 0); button.onclick = () => { api.race(); back(); };
    const api = {
        car, get on() { return on; }, get rival() { return rival; }, get drive() { return drive; }, save, near: (p) => canEnter(p, car),
        /** The cars that make a sound. */ bodies: () => [...(on ? [car] : []), ...(rival ? [rival] : []), ...[...friends.values()].map((f) => f.car).filter(Boolean)],
        async enter() {
            if (on) return true; on = true; starting = true; trouble = ""; data.at = "car"; try { ready = ready || worldNow(); const r = await ready; if (!on || drive) return on; world = r.fresh(); drive = createDrive({ world, weights: r.weights, at: car, level: save.level }); } catch (e) { ready = null; trouble = "The car will not start: " + e.message; starting = false; api.leave(true); return false; } starting = false; button.hidden = false; return true;
        },
        /** Out of it. Where you stand then, or null while it rolls or there is no room. */
        leave(force = false) { if (!on || (!force && drive && Math.abs(drive.me.speed) > 1)) return null; const to = outOf(car, blocked); if (!to && !force) return null; on = false; end(); button.hidden = true; show(""); data.at = "town"; data.race = ""; return to || { x: 0, z: 14 }; },
        race() { if (!on || !drive || drive.state === "count") return false; if (people().some((p) => startLine().some((s) => Math.hypot(p.x - s.x, p.z - s.z) < 2.6))) { say("Somebody is on the start line. Try again in a moment."); return false; } drive.level = save.level; drive.start(); button.textContent = "Start again"; if (!rival) { const mine = drive; createCarBody(scene, { n: 2, loader }).then((b) => { if (drive !== mine || rival) return b.leave(); rival = beams.on(b); }).catch(() => {}); } return true; },
        /** input: { go, turn }. What you are in goes on; standing, the car only waits. */
        step(dt, input, me) {
            beams.show(on || friends.size ? dark() : 0, on ? null : car);
            if (drive && on) { const was = drive.state, all = people(); drive.step(dt, input, all, sky()); const p = drive.me; Object.assign(car, { x: p.x, z: p.z, want: p.head, doing: input.go < 0 || drive.held ? "car/slow" : "" }); car.step(dt, p.speed); if (rival && drive.other) { const o = drive.other; Object.assign(rival, { x: o.x, z: o.z, want: o.head, doing: "" }); rival.step(dt, o.speed); } const r = drive.race(); data.race = r ? r.state : "";
                if (r && was !== "done" && r.state === "done") { const better = !save.best || r.mine < save.best, won = r.won === "me"; spoken = `${won ? "You won" : "The brain won"}. Your time: ${secs(r.mine)}${better ? ", your best yet" : ""}. `; if (better) save.best = r.mine; save.level = Math.max(0, Math.min(LEVELS.length - 1, save.level + (won ? 1 : -1))); spoken += "Next time it drives " + (won ? "faster." : "slower."); try { store.setItem(STORE, JSON.stringify(save)); } catch (e) {} }
                show(!r ? "" : r.count ? String(r.count) : r.state === "done" ? spoken : r.wrong ? "Wrong way" : r.time < 1 && r.lap === 1 ? "Go!" : `Lap ${r.lap} of ${LAPS} \u00b7 ${r.ahead >= 0 ? "1st" : "2nd"}, ${Math.abs(Math.round(r.ahead))} m ${r.ahead >= 0 ? "ahead" : "behind"} \u00b7 ${secs(Math.floor(r.time * 10) / 10)}`);
            } else { car.step(dt, 0); if (!on && me && (car.x !== PARK.x || car.z !== PARK.z) && Math.hypot(me.x - car.x, me.z - car.z) > FORGET) stand(PARK); }
        },
        /** Friends who drive: their body is hidden and a car is where they are. */
        friends(dt, all) {
            for (const [n, f] of friends) { const p = all.find((q) => q.n === n && q.doing === DRIVING && q.body === f.body); if (p) continue; f.body.pivot.visible = true; if (f.car) f.car.leave(); f.gone = true; friends.delete(n); }
            for (const p of all) { if (p.doing !== DRIVING || !p.body) continue; let f = friends.get(p.n); if (!f) { friends.set(p.n, f = { body: p.body, car: null }); const mine = f; createCarBody(scene, { n: p.n, loader }).then((b) => { if (mine.gone) return b.leave(); mine.car = Object.assign(beams.on(b), { x: p.body.x, z: p.body.z, head: p.body.head }); mine.body.pivot.visible = false; }).catch(() => {}); } if (f.car) { const q = f.car, v = dt > 0 ? Math.min(12, Math.hypot(p.body.x - q.x, p.body.z - q.z) / dt) : 0; q.x = p.body.x; q.z = p.body.z; q.want = p.body.head; q.step(dt, v); } }
        },
        /** In a headset nobody can drive it, and everything is drawn twice: the car nobody is in is not there. */
        hide(yes) { if (!on) car.pivot.visible = !yes; },
        /** Somebody on foot who stands in a car of this page's or a friend's: which way out, or null. */
        out(b) { for (const c of [...(car.pivot.visible ? [car] : []), ...(rival ? [rival] : []), ...[...friends.values()].map((f) => f.car).filter(Boolean)]) { const by = aside(b, c, BOX); if (by) return by; } return null; },
        /** The cars that stand still, for whoever looks for a way round them: circles { x, z, r }. */
        stands: () => [...(car.pivot.visible && !on ? [car] : []), ...[...friends.values()].map((f) => f.car).filter((c) => c && !(Math.abs(c.speed || 0) > 0.3))].flatMap((c) => [-0.9, 0, 0.9].map((k) => ({ x: c.x + k * Math.sin(c.head), z: c.z + k * Math.cos(c.head), r: 1.5 }))),
        cars: () => [...friends.values()].map((f) => f.car).filter(Boolean).map((c) => ({ x: c.x, z: c.z, y: 0, wide: SIZE.wide })),
        hint: (me) => trouble && canEnter(me, car) ? trouble : on ? (starting ? "The engine is starting\u2026" : drive && drive.held ? "The car stops by itself for whoever is in the way. Back up, or steer round them." : drive && drive.state === "race" ? "R starts again. Press Enter to get out." : "Up drives, down brakes and backs, left and right steer. R races the fly\u2019s brain. Press Enter to get out.") : canEnter(me, car) ? "The green car. Press Enter, or tap, to drive it." : "",
    }; return api;
}
