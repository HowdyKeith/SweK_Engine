// WebGLEngine/ui/townRow.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE SWEK HOUSES FOR THE TOWN'S PAGE: asks which computers there are, now and then, and has them drawn; and the owner's choice of what others see of them.
//
// ai-bridge/townPeers.js says what may be told; world/townRow.mjs and townRowScene.mjs have the houses. Gate: tools/ship/townThings-selfcheck.mjs.
"use strict";
import { rowWall, rowBoxes, houseNear, sayHouse, heardRow } from "../world/townRow.mjs"; import { alsoSolid } from "../world/avatarTown.mjs"; import { alsoBoxes } from "../world/townSight.mjs"; import { relay } from "../world/townPaths.mjs";
const EVERY = 30000;
export async function createTownRow({ scene, me, data = {}, member = () => null, live = () => true, still = false, ground = 0.4, fetcher = (...a) => fetch(...a) }) {
    const { createRowScene } = await import("../world/townRowScene.mjs"), room = createRowScene(scene, { ground, still }), clock = () => performance.now(); let got = null, asked = -1e9, at = null, count = -1, busy = false; const heads = (m) => (m ? { "X-Town-Room": m.room, "X-Town-Key": m.key } : {});
    function take(j) { const l = heardRow(j); if (!l.ok) return; got = { ...l, yours: j.yours === true, friends: j.friends, more: j.more || 0 }; room.show(got.houses, got.air); const n = got.houses.length; data.houses = String(n); if (n !== count) { count = n; alsoSolid("row", n ? rowWall(n) : null); alsoBoxes("row", rowBoxes(n)); relay(); } }
    async function look() { const m = member(); if (busy || (m && !m.in)) return; busy = true; asked = clock(); try { const j = await (await fetcher((m ? m.door : "") + "/town/row", { cache: "no-store", headers: heads(m) })).json(), now = member(); if ((m && m.door) === (now && now.door)) take(j); } catch (e) {} busy = false; }
    /** The owner's choice, as a piece of a panel. */
    function choice() {
        const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, who = $("select", { ariaLabel: "What friends see of your SweK houses" }, new Option("houses without names", "bare"), new Option("everything, names too", "names"), new Option("no houses", "none")), air = $("input", { type: "checkbox" }), says = $("p", { className: "note" }); says.setAttribute("role", "status");
        const save = async () => { says.textContent = ""; try { const j = await (await fetcher("/town/row", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ friends: who.value, air: air.checked }) })).json(); if (!j.ok) throw new Error(j.error); take(j); } catch (e) { says.textContent = "It was not kept: " + e.message + "."; } }; who.onchange = air.onchange = save; if (got && got.yours) { who.value = got.friends; air.checked = got.air; }
        return $("details", {}, $("summary", { textContent: "SweK houses" }), $("p", { textContent: "Every SweK computer of yours has a small house north of the street. Its window is lit while the computer is on." }), $("label", {}, $("span", { textContent: "Friends see" }), who), $("label", {}, air, $("span", { textContent: "Names also on Town TV and broadcasts" })), says);
    }
    return { room, look, choice, get houses() { return got ? got.houses : []; }, veil: (on) => room.veil(on),
        step(dt) { const m = member(), door = m ? m.door + m.room : ""; if (door !== at) { at = door; asked = -1e9; got = null; room.show([], false); count = -1; alsoSolid("row", null); alsoBoxes("row", null); relay(); } if (live() && clock() - asked > EVERY) look(); room.step(dt); },
        hint() { if (!got) return ""; const p = me(), i = houseNear(p, got.houses.length); if (i < 0) return ""; const h = got.houses[i], l = sayHouse(h); return `${h.me ? (got.yours ? "This computer" : "The computer this town is on") + ", " : ""}${l[0]}: ${l[1]}, ${l[2]}.`; } };
}
