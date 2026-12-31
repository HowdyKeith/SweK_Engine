// WebGLEngine/ui/townGarden.mjs -- 2026-12-31 -- THE ALIEN GARDEN FOR THE TOWN'S PAGE: the panel to plant, breed and clear with, and the wires between the garden's rules (world/townGarden.mjs), its picture
// (world/townGardenScene.mjs), the worker that grows the plants (ui/plantGrower.mjs) and friends (link, carried by ui/townFriends.mjs). A plant can come from the plant page too: it leaves its recipe in the pouch.
// Gate: tools/ship/townGarden-selfcheck.mjs.
"use strict";
import { GARDEN, BEDS, GROW, KINDS, createGarden, bedNear, breed, newSeed, readRecipe, sayRecipe } from "../world/townGarden.mjs";
import { createGrower } from "./plantGrower.mjs";

export const POUCH = "swek.garden.pouch", MOST = 12;
/** Recipes somebody took along from the plant page, newest first. */
export function readPouch(store) { try { const v = JSON.parse(store.getItem(POUCH) || "[]"); return (Array.isArray(v) ? v : []).filter((r) => readRecipe(r)).slice(0, MOST); } catch (e) { return []; } }
export function intoPouch(store, recipe) { if (!readRecipe(recipe)) return false; try { store.setItem(POUCH, JSON.stringify([recipe, ...readPouch(store).filter((r) => r !== recipe)].slice(0, MOST))); return true; } catch (e) { return false; } }
/** What stands in a garden nobody has touched yet. */
export const FIRST = Object.freeze([[0, "netwood.25", 1e6], [2, "skybell.3", 1e6], [4, "heartbulb.1", 1e6], [7, "stormstone.101", 1e6]]);

export async function createTownGarden({ scene, panel, me, data = {}, ground = 0.4, busy = () => false, still = false, store = null, back = () => {}, dark = () => 0, wind = () => 1, eye = me, flies = () => [], grower = createGrower(), rand = Math.random }) {
    const { createGardenScene } = await import("../world/townGardenScene.mjs"), view = createGardenScene(scene, { ground, still }), clock = () => performance.now() / 1000, garden = createGarden({ now: clock, store, first: FIRST });
    const want = new Map(), failed = new Map(); let near = false, bed = 4, picked = false, drawn = -1, held = false, mate = -1, told = "";
    const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; }, where = (i) => ["back left", "back", "back right", "left", "middle", "right", "front left", "front", "front right"][i];
    const grid = $("div", { className: "beds" }), what = $("p", { className: "what" }), kind = $("select", { ariaLabel: "What to plant" }), sow = $("button", { type: "button", textContent: "Plant it" }), dig = $("button", { type: "button", textContent: "Dig it up" }), wed = $("select", { ariaLabel: "The other parent" }), cross = $("button", { type: "button", textContent: "Breed" }), note = $("p", { className: "note" }), alone = $("input", { type: "checkbox" }), lives = $("label", { className: "lives" }, alone, " Let it seed itself"), look = $("a", { target: "_blank", rel: "noopener", textContent: "See it with its full glass and glow" });
    const sowing = $("div", { className: "row" }, kind, sow), wedding = $("div", { className: "row" }, wed, cross), all = $("details", { open: innerWidth >= 700 }, $("summary", { textContent: "Alien garden" }), grid, what, sowing, wedding, $("div", { className: "row" }, dig, look), lives, note); note.setAttribute("role", "status"); grid.setAttribute("role", "group"); grid.setAttribute("aria-label", "The nine beds, seen from the road"); panel.replaceChildren(all);
    const cells = BEDS.map((b, i) => { const e = $("button", { type: "button" }); e.onclick = () => { bed = i; picked = true; told = ""; paint(); }; grid.append(e); return e; });
    let pouch = ""; const packets = () => { const now = readPouch(store || { getItem: () => null }), key = now.join("|"); if (key === pouch && kind.options.length) return; pouch = key; const was = kind.value; kind.replaceChildren($("option", { value: "", textContent: "A surprise" }), ...(now.length ? [$("optgroup", { label: "From the plant page" }, ...now.map((r) => $("option", { value: r, textContent: sayRecipe(r) })))] : []), $("optgroup", { label: "A new seed of" }, ...KINDS.map((k) => $("option", { value: k.id, textContent: k.name })))); if ([...kind.options].some((o) => o.value === was)) kind.value = was; };
    const nameOf = (i) => { const p = view.plants.get(i), b = garden.beds().get(i); return !b ? "" : p && p.recipe === b.recipe && p.name ? p.name : sayRecipe(b.recipe); };
    sow.onclick = () => { const v = kind.value || KINDS[Math.floor(rand() * KINDS.length)].id; if (garden.plant(bed, readRecipe(v) ? v : `${v}.${newSeed(rand)}`)) told = "Planted. Watch it come up."; paint(); };
    dig.onclick = () => { const n = nameOf(bed); if (garden.clear(bed)) told = `${n} is gone. The bed is free.`; paint(); };
    cross.onclick = () => { const a = garden.beds().get(bed), b = garden.beds().get(mate), free = BEDS.findIndex((_, i) => !garden.beds().has(i)); if (!a || !b) return; if (free < 0) told = "Every bed is taken. Dig one up first."; else { const child = breed(a.recipe, b.recipe, newSeed(rand)); if (!child) told = "Their family tree is too long already. Pick a plant that was not bred."; else if (garden.plant(free, child)) { told = `Their child comes up in the ${where(free)} bed.`; picked = true; bed = free; } } paint(); };
    alone.onchange = () => { garden.lives = alone.checked; told = alone.checked ? "Now and then two of its plants will cross. Two beds always stay free for you." : "Nothing comes up here unless you plant it."; paint(); };
    /** Says what came up by itself. */ const greet = () => { const f = garden.fresh(); if (!f.length) return; data.gardenNew = f.join(","); told = f.length > 1 ? `${f.length} new plants have come up by themselves: ${f.map(where).join(", ")}.` : `Something has come up by itself in the ${where(f[0])} bed.`; drawn = -1; };
    wed.onchange = () => { mate = +wed.value; };
    function paint() {
        packets(); const beds = garden.beds(), b = beds.get(bed); cells.forEach((e, i) => { const n = nameOf(i); e.textContent = beds.has(i) ? "\u2740" : "\u00b7"; e.setAttribute("aria-label", `${where(i)} bed: ${n || "empty"}`); e.title = n || "empty"; e.setAttribute("aria-pressed", String(i === bed)); });
        const s = b ? clock() - b.at : 0; lives.hidden = !garden.yours; alone.checked = garden.lives; what.textContent = !b ? `The ${where(bed)} bed is empty.` : failed.has(b.recipe) ? `${sayRecipe(b.recipe)}: it would not grow here (${failed.get(b.recipe)}).` : `${nameOf(bed)}, ${/^a /.test(sayRecipe(b.recipe)) ? "" : "a "}${sayRecipe(b.recipe).replace(/^[A-Z]/, (c) => c.toLowerCase())}.${garden.wild(bed) ? " It came up by itself." : ""}${s < GROW && !still ? ` Grown in ${Math.max(1, Math.ceil(GROW - s))} s.` : ""}`;
        sowing.hidden = !!b; wedding.hidden = !b || beds.size < 2; dig.hidden = !b; look.hidden = !b; dig.disabled = !!b && !garden.mayClear(bed); dig.title = dig.disabled ? "Whoever planted it, or whose garden it is, can dig it up" : ""; if (b) look.href = "/alien-plants.html#" + encodeURIComponent(b.recipe);
        if (!wedding.hidden) { const others = [...beds.keys()].filter((i) => i !== bed), key = others.map((i) => i + nameOf(i)).join("|"); if (wed.dataset.key !== key) { wed.dataset.key = key; wed.replaceChildren(...others.map((i) => $("option", { value: i, textContent: "with " + nameOf(i) }))); } if (!others.includes(mate)) mate = others[0]; wed.value = String(mate); }
        if (note.textContent !== told) note.textContent = told; data.garden = garden.rows().map(([i, r]) => i + ":" + r).join(" "); data.gardenBed = String(bed);
    }
    /** The picture follows the garden: what is new is grown by the worker, what has gone is taken out. */
    function follow() {
        const beds = garden.beds(); for (const [i, p] of [...view.plants]) if (!beds.has(i) || beds.get(i).recipe !== p.recipe) view.take(i);
        for (const [i, b] of beds) { if (view.plants.has(i) || want.get(i) === b.recipe || failed.has(b.recipe)) continue; want.set(i, b.recipe); grower.grow(b.recipe).then((plant) => { if (want.get(i) === b.recipe) want.delete(i); const now = garden.beds().get(i); if (now && now.recipe === b.recipe && !view.plants.has(i)) { view.put(i, b.recipe, plant); data.gardenGrown = [...view.plants.keys()].sort().join(","); } drawn = -1; }, (e) => { want.delete(i); failed.set(b.recipe, e.message); drawn = -1; }); }
        data.gardenGrown = [...view.plants.keys()].sort().join(",");
    }
    let tick = 0, slow = 0, spoke = false; const buzz = new Map();
    return {
        garden, view, get near() { return near; }, get covers() { return near && all.open && innerWidth >= 700 ? 310 : 0; },
        /** Beds with something in them, for whoever may not walk through them. */
        solid: () => [...garden.beds().keys()].map((i) => BEDS[i]),
        step(dt) {
            const p = me(), e = eye(), off = Math.hypot(p.x - GARDEN.x, p.z - GARDEN.z), is = off < GARDEN.near && !busy(); if (is !== near) { near = is; if (near) spoke = false; panel.hidden = !near; drawn = -1; picked = false; told = ""; if (!near && panel.contains(document.activeElement)) back(); }
            if (near && !picked) { const n = bedNear(p); if (n >= 0 && n !== bed) { bed = n; told = ""; drawn = -1; } } else if (near && picked && bedNear(p) >= 0 && bedNear(p, 1.1) !== bed && bedNear(p, 1.1) >= 0 && !panel.contains(document.activeElement)) picked = false;
            if ((slow -= dt) <= 0) { slow = 0.5; garden.live(); for (const f of flies()) { const i = (f.y || 0) < 0.6 ? bedNear(f, 1.75) : -1; if (i !== (buzz.get(f.n) ?? -1)) { buzz.set(f.n, i); if (i >= 0 && garden.pollen(i) >= 0) spoke = false; } } }
            if (near && !spoke) { spoke = true; greet(); }
            if (garden.changed !== drawn) { drawn = garden.changed; follow(); paint(); } tick -= dt; if (near && tick <= 0) { tick = 1; if (!panel.contains(document.activeElement) || document.activeElement.tagName !== "SELECT") paint(); }
            view.step(dt, { seconds: (i) => { const b = garden.beds().get(i); return b ? clock() - b.at : 1e6; }, dark: dark(), wind: wind(), off: Math.min(off, Math.hypot(e.x - GARDEN.x, e.z - GARDEN.z)), chosen: near ? bed : -1 });
        },
        press(caster) { if (!near) return false; const i = view.bedUnder(caster); if (i < 0) return false; bed = i; picked = true; told = ""; held = true; paint(); return true; }, over: (caster) => near && view.bedUnder(caster) >= 0, drag: () => held, drop() { const was = held; held = false; return was; },
        /** Knobs a finger in the headset could turn: none. Without this line the headset fell over a hand in sight (townHeadset-selfcheck). */ controls: () => [],
        focus() { if (!near) return false; all.open = true; const f = (sowing.hidden ? dig : kind); f.focus(); return true; },
        hint: () => (!near ? "" : garden.beds().has(bed) ? `${nameOf(bed)}. The panel can breed it with another, or dig it up.` : "The alien garden. An empty bed: plant something with the panel, and watch it grow."),
        join(room) { garden.join(room); drawn = -1; }, leave() { garden.leave(); drawn = -1; }, link: garden.link, stop() { grower.stop(); },
    };
}
