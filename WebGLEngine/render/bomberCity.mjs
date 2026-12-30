// WebGLEngine/render/bomberCity.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/bomberCity-selfcheck.mjs.
//
// A REAL CITY UNDER THE BOMBER (bomber-city.html, a test page; Keith, 2026-12-29: "Add a real city"). The cities are OpenCities' (vendor/opencities, MIT; their data is
// ODbL and is fetched from opencities.dev when the page is opened, so the page needs the internet and must show the credit).
//
// bomber.html is not changed and not copied: the test page fetches it and splices ONE line into its script, just after the fields are made, that hands this module the
// scene (splice). Everything else is the bomber page as served: the same fight, pilots, windows and buttons.
//
// The bomber's world is Z-UP (x east, y north, z up, metres) and a city group is Y-UP (x east, y up, z south): a quarter turn about x takes one to the other, so
// north stays north and a metre a metre.
//
// 2026-12-30 (the owner: "could we choose the local town by default?", and the round "any city, solid buildings"): the page opens over YOUR OWN TOWN when SweK knows where you live (render/cityPick.mjs, set in my-town.html),
// drawn from the open map (render/townFromMap.mjs); any of OpenCities' places can be searched for; what was loaded once is kept by the bridge (ai-bridge/cityStore.js) and is there without the internet. The buildings are solid
// (render/citySolid.mjs), which takes a second line, in bomber.html's tick; "solid" switched off is the picture it was. Where you live is never put into the link: it says city=home.
"use strict";
import { home as homeOf, places as placesOf, written, chosen, cached, ownTown, HALF } from "./cityPick.mjs";
import { townFromMap, houseAt } from "./townFromMap.mjs";
import * as SOLID from "./citySolid.mjs";

/** The line of bomber.html the seam goes after, and the seam. The line must be there exactly once. */
export const ANCHOR = "  FIELDS_OBJECTS.push(ground, grid, pylons);\n}\n";
export const SEAM = 'window.__cityUnder = import("/render/bomberCity.mjs").then((C) => C.dress({ THREE, scene, camera, renderer, fields: FIELDS_OBJECTS, load: (window.frameElement && window.frameElement.cityLoad) || null })).catch((e) => { window.__cityError = String((e && e.message) || e); });   // bomber-city.html\'s seam\n';
/** And the line in its tick, which the buildings are asked in. */
export const TICK = "  between.keep(arena.crafts); A.stepArena(arena);\n", TICKED = "  between.keep(arena.crafts); A.stepArena(arena); if (window.__cityTick) window.__cityTick(arena);   // bomber-city.html's seam\n";
/** bomber.html's text with both seams in it. */
export function splice(html) {
    const n = html.split(ANCHOR).length - 1;
    if (n !== 1) throw new Error(`splice: bomber.html has the place for the city ${n} times, not once`);
    const t = html.split(TICK).length - 1; if (t !== 1) throw new Error(`splice: bomber.html has the tick the buildings are asked in ${t} times, not once`);
    return html.replace(TICK, () => TICKED).replace(ANCHOR, () => ANCHOR + SEAM).replace(/<title>[^<]*<\/title>/, "<title>Bomber over a real city</title>");
}

/** The first cities offered, each with the middle of the fight as [lat, lon]; every other place of OpenCities is flown over at its own middle. */
export const CITIES = Object.freeze([
    Object.freeze({ id: "us/chicago", name: "Chicago", at: Object.freeze([41.8816, -87.6300]) }),
    Object.freeze({ id: "us/new-york", name: "New York", at: Object.freeze([40.7540, -73.9840]) }),
    Object.freeze({ id: "us/san-francisco", name: "San Francisco", at: Object.freeze([37.7920, -122.4010]) }),
    Object.freeze({ id: "fr/paris", name: "Paris", at: Object.freeze([48.8606, 2.3376]) }),
]);
/** Metres from the middle to each side of the square that is loaded. */
export const REACHES = Object.freeze([1500, 3000, 6000]), REACH = 3000;
/** How often a city is asked for, and the pause between, ms. OpenCities' host now and then takes a visitor for a robot (seen 2026-12-29, when two pages opened at once): it answers 403 with "retry-after: 30", so 30 s is what is waited. */
export const TRIES = 3, PAUSE = 30000;
/** What a link asks for: ?city=fr/paris&reach=1500, or city=home. Nothing asked for is home when it is known, and the first city when not; an id of the wrong form likewise. id, reach. */
export function asked(search, at = null) {
    const q = new URLSearchParams(search), reach = Number(q.get("reach")), c = q.get("city") || "", id = c === "home" || !/^[a-z]{2}\/[a-z0-9-]+$/.test(c) ? (at ? "home" : CITIES[0].id) : c;
    return { id, reach: REACHES.includes(reach) ? reach : REACH };
}
/** A place in a city group (x east, y up, z south) in the bomber's world (x east, y north, z up). */
export const zUpFromCity = ([x, y, z]) => [x, -z, y];

/** OpenCities' credit line as nodes: its words, and its links if they go to https. It comes from outside, so nothing else of it is let in. */
export function creditNodes(html, doc = document) {
    const inert = new doc.defaultView.DOMParser().parseFromString(html, "text/html"), walk = (n) => {
        if (n.nodeType === 3) return [doc.createTextNode(n.data)]; if (n.nodeType !== 1 || /^(script|style|template)$/i.test(n.tagName)) return [];
        const inside = [...n.childNodes].flatMap(walk); if (n.tagName !== "A" || !/^https:\/\//.test(n.getAttribute("href") || "")) return inside;
        const a = doc.createElement("a"); a.href = n.getAttribute("href"); a.target = "_blank"; a.rel = "noopener"; a.style.color = "#8fc7ff"; a.append(...inside); return [a]; };
    return [...inert.body.childNodes].flatMap(walk);
}

/**
 * Puts the city in the bomber page's scene: hides the grid and the pylons, sets the plain ground just under the city, and shows the search, what is going on and the credit; makes the buildings solid.
 * load: OpenCities' loadCity, or a stand-in (a page that holds this one in a frame can give the frame element a cityLoad, as the gate does; its own .wait, if it has one, is used for the pauses, its .places for the list and its .town for the owner's town). Resolves with { city, group, credit, solid, drop }.
 */
export async function dress({ THREE, scene, fields, load = null, search = location.search, wait = (ms) => new Promise((f) => setTimeout(f, ms)), doc = document, go = (href) => { location.href = href; }, live = homeOf() }) {
    const { id, reach } = asked(search, live), own = id === "home", view = doc.defaultView, make = (n, o = {}) => Object.assign(doc.createElement(n), o), bar = make("div", { id: "cityBar" }), said = make("span", { id: "cityState" }), credit = make("div", { id: "cityCredit" });
    const pick = make("input", { id: "cityPick", type: "search", placeholder: "any city", autocomplete: "off", title: "the city under the fight: type a name, then Enter" }), list = make("datalist", { id: "cityList" }), size = make("select", { title: "how much of it to load: less is faster" });
    const mine = make("button", { type: "button", id: "cityHome", textContent: live ? "my town" : "set my town", title: live ? "the fight over the town you live in" : "say where you live; then this page opens over your own town" }), firm = make("input", { type: "checkbox", id: "citySolid", checked: new URLSearchParams(search).get("solid") !== "0" }), firmly = make("label", { title: "aircraft crash into the buildings and shots stop at them" }), bomb = make("button", { type: "button", id: "cityBomb", textContent: "drop a bomb", disabled: true, title: "the bomber lets one go (key B)" });
    let all = CITIES.map((c) => ({ id: c.id, name: c.name, region: "", country: "", at: [...c.at] })), name = own ? "your town" : CITIES.find((c) => c.id === id)?.name || id;
    bar.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap"; pick.style.width = "15em"; pick.setAttribute("list", "cityList"); pick.value = own ? "" : name; firmly.append(firm, " solid buildings"); for (const r of REACHES) size.appendChild(make("option", { value: String(r), textContent: `${(2 * r) / 1000} km across` })); size.value = String(reach); size.hidden = own;
    const off = (l) => list.replaceChildren(...l.map((p) => make("option", { value: written(p) }))), to = (city) => { const q = new URLSearchParams(search); q.set("city", city); q.set("reach", size.value); if (firm.checked) q.delete("solid"); else q.set("solid", "0"); go("?" + q); }; off(all);
    const want = () => { const p = chosen(all, pick.value); if (p) { if (p.id !== id) to(p.id); } else if (pick.value.trim()) said.textContent = `There is no city "${pick.value.trim().slice(0, 40)}" on the list, or several: choose one of those that are offered.`; };
    pick.addEventListener("change", want); size.addEventListener("change", () => to(id)); mine.addEventListener("click", () => (live ? to("home") : go("/my-town.html")));
    credit.style.cssText = "position:fixed;left:0;bottom:0;z-index:4;background:#0a1220e6;color:#cfe0f5;font-size:11px;line-height:16px;padding:0 8px;border-radius:0 6px 0 0;max-width:calc(100vw - 290px)"; said.textContent = `loading ${name}...`; bar.append("city", pick, list, mine, size, firmly, bomb, said); (doc.getElementById("hud") || doc.body).appendChild(bar); doc.body.appendChild(credit);
    const cards = doc.getElementById("board"), clear = () => { if (cards) cards.style.marginBottom = Math.max(16, credit.offsetHeight) + 2 + "px"; }; clear(); view.addEventListener("resize", clear);   // the credit stays clear of the cards, on as many lines as it takes
    for (const o of [...(doc.getElementById("scenery")?.options || [])]) if (o.value === "atlantis") o.remove();   // that one is drawn behind the canvas, where this city would hide it
    const listed = (load && load.places ? load.places() : load ? Promise.resolve([]) : placesOf()).then((l) => { const first = new Map(CITIES.map((c) => [c.id, c.at])); if (l.length) { all = l.map((p) => (first.has(p.id) ? { ...p, at: [...first.get(p.id)] } : p)); off(all); const p = all.find((x) => x.id === id); if (p) { name = p.name; pick.value = written(p); } } }).catch(() => { /* the first four are still there */ });
    try {
        const from = performance.now(); let made = null, kept = view.fetch;
        if (own) made = townFromMap(THREE, await (load && load.town ? load.town([live.lat, live.lon], HALF) : ownTown([live.lat, live.lon], HALF)), [live.lat, live.lon]);
        else {
            if (!all.some((p) => p.id === id)) await listed; const place = all.find((p) => p.id === id); if (!place) throw new Error("no such city on OpenCities' list");
            const get = load || (await import("/vendor/opencities/three.js")).loadCity; if (!load) view.fetch = cached(kept.bind(view));
            try { for (let turn = 1; !made; turn++) try { made = await get(id, { at: [...place.at], radius: reach }); } catch (e) { if (turn >= TRIES) throw e; said.textContent = `${name} was refused (opencities.dev is busy, or took this page for a robot): asking again in ${PAUSE / 1000} s, try ${turn + 1} of ${TRIES}`; await (get.wait || wait)(PAUSE); } } finally { view.fetch = kept; }
        }
        const group = new THREE.Group(); group.name = "city"; group.rotation.x = Math.PI / 2; group.add(made.group); scene.add(group);
        const [ground, ...rest] = fields; for (const o of rest) o.visible = false; ground.position.z = own ? -0.5 : -2;
        credit.append(...creditNodes(made.credit.html, doc)); clear();
        const solid = solidify({ THREE, group, made, own, reach: own ? HALF * 1.1 : reach, firm, bomb, view });
        if (own && live.chosen) { const h = houseAt(made.buildings, 0, 0), pole = new THREE.Mesh(new THREE.ConeGeometry(9, 26, 16).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xff3d57 })); pole.name = "my house"; pole.position.set(h ? h.centre[0] : 0, (h ? h.height : 0) + 22, h ? h.centre[1] : 0); group.add(pole); }
        const tell = () => { said.textContent = `${made.buildings.length} buildings, loaded in ${loaded} s. ${firm.checked ? "They are solid: no pilot sees them, so mind the tall ones." : "A picture only: the aircraft fly through them."}${own && live.chosen ? " The red cone is over your house." : ""}`; }, loaded = ((performance.now() - from) / 1000).toFixed(1); tell(); firm.addEventListener("change", tell);
        return { city: made, group, credit: made.credit, ...solid };
    } catch (e) { said.textContent = `${name} did not load (${String((e && e.message) || e).slice(0, 160)}). ${own ? "Your town comes from OpenStreetMap" : "It comes from opencities.dev"}, so the first time the page needs the internet; if that is there, open the page again in a minute. The fight goes on over the fields.`; throw e; }
}
/** The buildings asked in every tick of the fight, and the bombs. */
function solidify({ THREE, group, made, own, reach, firm, bomb, view }) {
    const soup = [], tops = made.layers && made.layers.buildings; if (tops) tops.traverse((m) => { if (m.isMesh && m.geometry.attributes.position.array instanceof Float32Array) soup.push({ mesh: m, pos: m.geometry.attributes.position.array, index: m.geometry.index ? m.geometry.index.array : null }); });
    const R = SOLID.roofs(soup, reach), falling = [], marks = []; let arena = null;
    const nameAt = (x, z) => { if (own) { const h = houseAt(made.buildings, x, z, 6); return h ? h.name || h.address : ""; } let best = "", d = 60; for (const b of made.buildings) { if (!b.name || !b.center) continue; const e = Math.hypot(b.center[0] - x, -b.center[1] - z); if (e < d) { d = e; best = b.name; } } return best; };   // OpenCities counts its middles east and north
    const ball = new THREE.IcosahedronGeometry(1, 2), shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.6, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.6 }));
    const puff = ([x, y, z], size, life, color) => { const m = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.set(x, z, -y); m.scale.setScalar(size * 0.2); group.add(m); marks.push({ m, size, life, age: 0 }); };
    const drop = () => { const c = arena && arena.crafts[0]; if (!c || c.status !== "airborne" || falling.length >= 12) return false; const m = shell.clone(); m.scale.setScalar(2); group.add(m); falling.push({ ...SOLID.letGo(c), m }); return true; };
    view.__cityTick = (a) => {
        if (a !== arena) { arena = a; for (const b of falling.splice(0)) b.m.removeFromParent(); }
        if (firm.checked) for (const s of SOLID.strike(R, a, { name: nameAt })) puff(s.point, s.craft === undefined ? 1.2 : 14, s.craft === undefined ? 0.3 : 1.6, s.craft === undefined ? 0xe8dcc0 : 0xff8a30);
        for (let i = falling.length - 1; i >= 0; i--) { const b = falling[i], h = SOLID.fall(R, b, a.dt); b.m.position.set(b.pos[0], b.pos[2], -b.pos[1]); if (!h) continue; b.m.removeFromParent(); falling.splice(i, 1); puff(h.point, 22, 0.7, 0xffb13d); puff(h.point, 34, 3, 0x6d675f); if (SOLID.dent(R, soup, h.point)) for (const s of soup) { s.mesh.geometry.attributes.position.needsUpdate = true; } a.events.push({ type: "bomb", t: a.t, on: nameAt(h.point[0], -h.point[1]) }); }
        for (let i = marks.length - 1; i >= 0; i--) { const k = marks[i], u = (k.age += a.dt) / k.life; if (u >= 1) { k.m.removeFromParent(); k.m.material.dispose(); marks.splice(i, 1); continue; } k.m.scale.setScalar(k.size * (0.2 + 0.8 * Math.sqrt(u))); k.m.material.opacity = 1 - u; }
    };
    bomb.disabled = false; bomb.addEventListener("click", () => { drop(); bomb.blur(); }); view.addEventListener("keydown", (e) => { if ((e.key === "b" || e.key === "B") && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || "")) drop(); });
    return { solid: R, drop, falling, marks };
}
