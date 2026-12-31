// WebGLEngine/ui/myTownPlants.mjs -- 2026-12-31 -- ALIEN PLANTS IN MY TOWN (my-town.html): what you took along from the plant page (ui/townGarden.mjs's pouch) can stand by your house, or where you are walking.
// A planted one is { recipe, lat, lon, tall }, kept in this browser alone, because it says where you live. Gate: tools/ship/plantPage-selfcheck.mjs.
"use strict";
import { readRecipe, sayRecipe } from "../world/townGarden.mjs"; import { readPouch } from "./townGarden.mjs"; import { createGrower } from "./plantGrower.mjs"; import { topOf } from "../world/plantModel.mjs";
export const KEPT = "swek.mytown.plants", MOST = 40;
export function readPlants(store) { try { const v = JSON.parse(store.getItem(KEPT) || "[]"); return (Array.isArray(v) ? v : []).filter((p) => p && readRecipe(p.recipe) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && p.tall >= 0.5 && p.tall <= 40).map(({ recipe, lat, lon, tall }) => ({ recipe, lat, lon, tall })).slice(0, MOST); } catch (e) { return []; } }
/** A free place beside a house: a step off its outline, on the side its corner looks to, and further on for each that stands there already. taken: [x, z] of the others; inside(outline, x, z). */
export function besideHouse(house, taken, inside, gap = 5) { const [cx, cz] = house.centre, far = Math.max(...house.outline.map(([x, z]) => Math.hypot(x - cx, z - cz))); for (let ring = 0; ring < 6; ring++) for (let k = 0; k < 12; k++) { const a = 0.8 + (k * Math.PI) / 6, r = far + 3 + ring * gap, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!inside(x, z) && taken.every(([X, Z]) => Math.hypot(X - x, Z - z) >= gap - 0.5)) return [x, z]; } return null; }
/**
 * scene: three's; host: an element for the controls; to(lat, lon) -> [x, z] and back([x, z]) -> { lat, lon } in the open town; up(x, z): the ground; where() -> { at: [x, z], what } or null: where the next one would go;
 * changed(): draw again.
 */
export function createMyTownPlants({ scene, host, store, to, back, up, where, changed = () => {}, grower = createGrower({ options: { triangles: 6000 } }) }) {
    let plants = readPlants(store), drawn = [], open = false, turn = 0, kit = null; const $ = (tag, more = {}, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e; };
    const pick = $("select", { ariaLabel: "Which plant" }), tall = $("select", { ariaLabel: "How tall" }, ...[2, 4, 8, 15].map((m) => $("option", { value: m, textContent: m + " m tall", selected: m === 4 }))), put = $("button", { type: "button", textContent: "Plant it" }), undo = $("button", { type: "button", textContent: "Take the last one out" }), told = $("p"), box = $("details", {}, $("summary", { textContent: "Alien plants" }), $("div", { className: "row" }, pick, tall, put), $("div", { className: "row" }, undo), told); told.setAttribute("role", "status"); host.replaceChildren(box);
    const keep = () => { try { store.setItem(KEPT, JSON.stringify(plants)); } catch (e) { told.textContent = "This browser would not keep it."; } };
    function paint() { const have = readPouch(store); pick.replaceChildren(...have.map((r) => $("option", { value: r, textContent: sayRecipe(r) }))); put.disabled = pick.hidden = tall.hidden = !have.length; undo.hidden = !plants.length; if (!have.length) told.replaceChildren("Grow one on ", $("a", { href: "/alien-plants.html", textContent: "the plant page" }), " and press To my gardens. It can stand by your house then."); }
    box.ontoggle = () => { if (box.open) paint(); };
    async function draw() {
        const n = ++turn; for (const m of drawn) { scene.remove(m.mesh); m.dispose(); } drawn = []; if (!open) return changed(); if (!kit) kit = await import("../world/townGardenScene.mjs").then((k) => ({ meshOf: k.meshOf, skins: k.gardenSkins() }));
        for (const p of plants) { let grown; try { grown = await grower.grow(p.recipe); } catch (e) { continue; } if (n !== turn) return; const m = kit.meshOf(grown, kit.skins), [x, z] = to(p.lat, p.lon); m.mesh.scale.setScalar(p.tall / topOf(grown)); m.mesh.position.set(x, up(x, z), z); scene.add(m.mesh); drawn.push(m); changed(); } host.dataset.plants = String(drawn.length);
    }
    put.onclick = () => { const w = where(); if (!w) { told.textContent = "Pick a house first, or walk to where it should stand."; return; } if (plants.length >= MOST) { told.textContent = `At most ${MOST} stand here.`; return; } plants.push({ recipe: pick.value, ...back(w.at), tall: +tall.value }); keep(); told.textContent = `It stands ${w.what}.`; undo.hidden = false; draw(); }; undo.onclick = () => { plants.pop(); keep(); told.textContent = "Taken out."; undo.hidden = !plants.length; draw(); };
    paint(); return { /** Another town is open, or none: what stands is drawn anew in its place. */ opened(on = true) { open = on; return draw(); }, get plants() { return plants; }, get drawn() { return drawn; }, taken: () => plants.map((p) => to(p.lat, p.lon)) };
}
