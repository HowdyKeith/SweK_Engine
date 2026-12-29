// WebGLEngine/render/bomberCity.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/bomberCity-selfcheck.mjs.
//
// A REAL CITY UNDER THE BOMBER (bomber-city.html, a test page; Keith, 2026-12-29: "Add a real city"). The cities are OpenCities' (vendor/opencities, MIT; their data is
// ODbL and is fetched from opencities.dev when the page is opened, so the page needs the internet and must show the credit).
//
// bomber.html is not changed and not copied: the test page fetches it and splices ONE line into its script, just after the fields are made, that hands this module the
// scene (splice). Everything else is the bomber page as served: the same fight, pilots, windows and buttons.
//
// The bomber's world is Z-UP (x east, y north, z up, metres) and a city group is Y-UP (x east, y up, z south): a quarter turn about x takes one to the other, so
// north stays north and a metre a metre. The city is a picture: nothing in the fight knows of the buildings, and an aircraft flies through them.
"use strict";

/** The line of bomber.html the seam goes after, and the seam. The line must be there exactly once. */
export const ANCHOR = "  FIELDS_OBJECTS.push(ground, grid, pylons);\n}\n";
export const SEAM = 'window.__cityUnder = import("/render/bomberCity.mjs").then((C) => C.dress({ THREE, scene, camera, renderer, fields: FIELDS_OBJECTS, load: (window.frameElement && window.frameElement.cityLoad) || null })).catch((e) => { window.__cityError = String((e && e.message) || e); });   // bomber-city.html\'s seam\n';
/** bomber.html's text with the seam in it. */
export function splice(html) {
    const n = html.split(ANCHOR).length - 1;
    if (n !== 1) throw new Error(`splice: bomber.html has the place for the city ${n} times, not once`);
    return html.replace(ANCHOR, () => ANCHOR + SEAM).replace(/<title>[^<]*<\/title>/, "<title>Bomber over a real city</title>");
}

/** The cities offered: the id OpenCities knows, a name, and the middle of the fight as [lat, lon]. */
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
/** What a link asks for: ?city=fr/paris&reach=1500. Anything not on the lists is the first city, and 3000. */
export function asked(search) {
    const q = new URLSearchParams(search), reach = Number(q.get("reach"));
    return { city: CITIES.find((c) => c.id === q.get("city")) || CITIES[0], reach: REACHES.includes(reach) ? reach : REACH };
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
 * Puts the city in the bomber page's scene: hides the grid and the pylons, sets the plain ground just under the city, and shows the menu, what is going on and the credit.
 * load: OpenCities' loadCity, or a stand-in (a page that holds this one in a frame can give the frame element a cityLoad, as the gate does; its own .wait, if it has one, is used for the pauses). Resolves with { city, group, credit }.
 */
export async function dress({ THREE, scene, fields, load = null, search = location.search, wait = (ms) => new Promise((f) => setTimeout(f, ms)), doc = document, go = (href) => { location.href = href; } }) {
    const { city, reach } = asked(search), bar = doc.createElement("div"), pick = doc.createElement("select"), size = doc.createElement("select"), said = doc.createElement("span"), credit = doc.createElement("div");
    bar.id = "cityBar"; bar.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap";
    for (const c of CITIES) { const o = doc.createElement("option"); o.value = c.id; o.textContent = c.name; pick.appendChild(o); } pick.value = city.id; pick.title = "the city under the fight";
    for (const r of REACHES) { const o = doc.createElement("option"); o.value = String(r); o.textContent = `${(2 * r) / 1000} km across`; size.appendChild(o); } size.value = String(reach); size.title = "how much of it to load: less is faster";
    const again = () => { const q = new URLSearchParams(search); q.set("city", pick.value); q.set("reach", size.value); go("?" + q); }; pick.addEventListener("change", again); size.addEventListener("change", again);
    credit.id = "cityCredit"; credit.style.cssText = "position:fixed;left:0;bottom:0;z-index:4;background:#0a1220e6;color:#cfe0f5;font-size:11px;line-height:16px;padding:0 8px;border-radius:0 6px 0 0;max-width:calc(100vw - 290px)"; said.id = "cityState"; said.textContent = `loading ${city.name}...`; bar.append("city", pick, size, said); (doc.getElementById("hud") || doc.body).appendChild(bar); doc.body.appendChild(credit);
    const cards = doc.getElementById("board"), clear = () => { if (cards) cards.style.marginBottom = Math.max(16, credit.offsetHeight) + 2 + "px"; }; clear(); doc.defaultView.addEventListener("resize", clear);   // the credit stays clear of the cards, on as many lines as it takes
    for (const o of [...(doc.getElementById("scenery")?.options || [])]) if (o.value === "atlantis") o.remove();   // that one is drawn behind the canvas, where this city would hide it
    try {
        const from = performance.now(), get = load || (await import("/vendor/opencities/three.js")).loadCity; let made = null;
        for (let turn = 1; !made; turn++) try { made = await get(city.id, { at: [...city.at], radius: reach }); } catch (e) { if (turn >= TRIES) throw e; said.textContent = `${city.name} was refused (opencities.dev is busy, or took this page for a robot): asking again in ${PAUSE / 1000} s, try ${turn + 1} of ${TRIES}`; await (get.wait || wait)(PAUSE); }
        const group = new THREE.Group(); group.name = "city"; group.rotation.x = Math.PI / 2; group.add(made.group); scene.add(group);
        const [ground, ...rest] = fields; for (const o of rest) o.visible = false; ground.position.z = -2;
        credit.append(...creditNodes(made.credit.html, doc)); clear();
        said.textContent = `${made.buildings.length} buildings, loaded in ${((performance.now() - from) / 1000).toFixed(1)} s. A picture only: the aircraft fly through them.`;
        return { city: made, group, credit: made.credit };
    } catch (e) { said.textContent = `${city.name} did not load (${String((e && e.message) || e).slice(0, 120)}). It comes from opencities.dev, so the page needs the internet; if that is there, open the page again in a minute. The fight goes on over the fields.`; throw e; }
}
