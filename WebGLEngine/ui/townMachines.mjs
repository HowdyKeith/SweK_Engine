// WebGLEngine/ui/townMachines.mjs -- 2026-12-31 -- THE HOUSES OF THE OWNER'S COMPUTERS FOR THE TOWN'S PAGE: asks the bridge how they are while somebody is about, and says so on a panel too.
//
// A friend's page is told nothing and draws nothing. And while the town is filmed or sent anywhere, the boards say "SweK" and the panel is away: what a computer is called at home is nobody else's business.
// aside(): whether the houses friends may see too stand there (ui/townRow.mjs, the same computers on the same lawn); then this one draws none, and keeps its panel: who is on, which version, who is behind.
// Gate: tools/ship/townMachines-selfcheck.mjs.
"use strict";
import { VILLAGE, PLOTS, settle, sayMachine, newestOf, behind, working, houseNear } from "../world/townMachines.mjs";

const NEAR = 10000, ABOUT = 30000;
export async function createTownMachines({ scene, panel, me, data = {}, ground = 0.4, live = () => true, busy = () => false, filmed = () => false, still = false, back = () => {}, eye = me, ask = null, aside = () => false }) {
    const { createMachinesScene } = await import("../world/townMachinesScene.mjs"), view = createMachinesScene(scene, { ground, still }), clock = () => performance.now(), $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; };
    const list = $("ul"), note = $("p", { className: "note" }), all = $("details", { open: innerWidth >= 700 }, $("summary", { textContent: "Your SweK computers" }), list, note); note.setAttribute("role", "status"); panel.replaceChildren(all);
    let homes = [], had = new Map(), left = 0, newest = null, near = false, asked = -1e9, flying = false, covered = null, known = false, bad = "";
    const talk = ask || (async () => { const r = await fetch("/town/machines", { cache: "no-store" }); if (!r.ok) throw new Error("the bridge answered " + r.status); return r.json(); });
    function draw() {
        const hide = filmed(); covered = hide; const now = Date.now(); view.show(homes.map(({ plot, row }) => ({ plot, title: hide ? "SweK" : row.name, small: hide ? "" : row.online ? row.version || "on" : "off", on: row.online, works: working(row, now), old: behind(row, newest) === true })));
        list.replaceChildren(...homes.map(({ row }) => $("li", { className: row.online ? "on" : "off" }, $("b", { textContent: row.name }), $("span", { textContent: ": " + sayMachine(row, { newest, now }) }))));
        note.textContent = bad || (left ? `${left} more ${left > 1 ? "have" : "has"} no house: there is room for ${PLOTS.length}.` : homes.length === 1 ? "Another computer on your network that runs SweK gets a house here by itself." : homes.some(({ row }) => behind(row, newest)) ? `A parcel at the door: ${newest} is out, and that computer does not have it yet.` : ""); data.machines = homes.map(({ plot, row }) => `${plot}:${row.online ? "on" : "off"}`).join(" ");
    }
    async function look() {
        if (flying) return; flying = true; asked = clock(); try { const a = await talk(); if (!a || !a.ok) throw new Error((a && a.error) || "no answer"); bad = ""; known = !!a.yours; const rows = known ? a.rows : []; newest = newestOf(rows); const s = settle(rows, had); had = s.at; homes = s.homes; left = s.left; } catch (e) { bad = homes.length ? "The SweK server did not answer. This is how they were." : ""; } flying = false; draw();
    }
    return {
        view, look, get near() { return near; }, get homes() { return homes; }, get covers() { return near && all.open && innerWidth >= 700 ? 310 : 0; }, solid: () => (view.root.visible ? homes.map((h) => PLOTS[h.plot]) : []),
        step(dt) {
            const p = me(), e = eye(), off = Math.hypot(p.x - VILLAGE.x, p.z - VILLAGE.z); view.step(dt, Math.min(off, Math.hypot(e.x - VILLAGE.x, e.z - VILLAGE.z))); if (aside()) view.root.visible = false; else if (!view.root.visible && homes.length && off < VILLAGE.wake) view.root.visible = true;
            if (live() && off < VILLAGE.wake && clock() - asked > (off < VILLAGE.near + 4 ? NEAR : ABOUT)) look(); if (covered !== null && filmed() !== covered) draw();
            const is = off < VILLAGE.near && known && homes.length > 0 && !busy() && !filmed(); if (is !== near) { near = is; if (!is && panel.contains(document.activeElement)) back(); panel.hidden = !is; }
        },
        hint() { if (!near) return ""; const h = aside() ? null : homes.find((q) => q.plot === houseNear(me(), homes)); return h ? `${h.row.name}: ${sayMachine(h.row, { newest })}.` : "Your SweK computers, a house for each. Lit windows: it is on. Smoke: it is at work."; },
    };
}
