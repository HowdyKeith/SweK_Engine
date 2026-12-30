// WebGLEngine/world/flyLife.mjs -- 2026-12-29 -- THE FLIES OF THE VOXEL WORLD HAVE A LIFE STORY: they lay eggs, grow up, grow old, die, and pass on small differences. Keith: "2 through 6" (6: voxel flies with a life story, and a small family tree).
//   createFamily({ swarm, random, saved, at }) -> { people, alive, brood, day, step(dt), of(fly), news, save(), change() }
//     swarm: world/flySwarm.mjs. saved: what save() gave last time, or null. at(): where one who comes from elsewhere flies in
//   treeOf(people) -> { nodes: [{ id, x, y, ... }], lines: [[x, y, x, y]], wide, high }: who comes from whom, a row for each generation, for a drawing
// ITS TIME: DAY seconds to a day of theirs, only while they are there: nobody grows old while the page is closed. A real fruit fly is an egg for a day, a grub for four or five and a pupa for as long, and then lives a month or two; here the
// childhood is five days, so that you see one grow up in five minutes and grandchildren within an hour. Eggs, grubs and pupae are only told of, not drawn: they are smaller than anything in this world.
// WHAT IS PASSED ON: how large, how fast, how hungry, how wary (whether it goes along when another is startled) and how long it lives. A child has the middle of its parents and a little chance (STRAY), as breeders reckon with. WHAT IS A RULE: that a
// mother must have eaten and have a grown male near; that there are never more than swarm's MOST, children counted; that a stranger comes when there could be no more children. No goal is set: who lives longer and eats better has more children, and that is
// all that chooses. With so few flies most of what changes is chance, as on a small island. Nothing here is measured from real flies. Pure: no page, no clock, no Math.random. Gate: tools/ship/flyLife-selfcheck.mjs.
"use strict";
import { MOST } from "./flySwarm.mjs"; import { U } from "./voxelFly.mjs";
export const DAY = 60, STAGES = Object.freeze([["egg", 1], ["grub", 3], ["pupa", 5]]), GROWN = 5, SPAN = 32, RIPE = 2, STRAY = 0.07, KEEP = 80;   // seconds to a day; until which day it is what; grown up; days a grown one lives; days until it lays; how far a child may stray; how many are remembered
export const GENES = Object.freeze({ size: ["Large", 0.75, 1.3], pace: ["Fast", 0.7, 1.4], appetite: ["Hungry", 0.6, 1.6], wary: ["Wary", 0.2, 1], span: ["Long-lived", 0.6, 1.6] });
const NAMES = [["Bo", "Cid", "Gus", "Hal", "Ike", "Jet", "Lou", "Max", "Ned", "Otis", "Pip", "Quin", "Rex", "Sol", "Tom", "Vic", "Wim", "Yuri"], ["Ada", "Cleo", "Dot", "Edi", "Flo", "Ivy", "Kit", "Mia", "Nell", "Ona", "Pia", "Roo", "Sue", "Tess", "Uma", "Viv", "Wren", "Zoe"]], near = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
export const stageOf = (p, day) => (p.died !== null ? "dead" : (STAGES.find(([, till]) => day - p.born < till) || ["fly"])[0]);
export function createFamily({ swarm, random, saved = null, at = () => [0, 0, 0] }) {
    let day = 0, n = 0, people = [], news = "", changes = 0, lacks = 0; const body = new Map(), laid = new Map(), bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()), hold = (k, v) => Math.round(1000 * Math.max(GENES[k][1], Math.min(GENES[k][2], v))) / 1000, tell = (t) => { news = t; changes++; };
    const fresh = () => Object.fromEntries(Object.keys(GENES).map((k) => [k, hold(k, (k === "wary" ? 0.7 : 1) * (1 + 1.5 * STRAY * bell()))])), life = (p) => SPAN * p.genes.span, name = (yes) => { const l = NAMES[+yes], had = new Set(people.map((p) => p.name)); for (let i = Math.floor(random() * l.length), k = 0; ; k++) { const r = Math.floor(k / l.length), c = l[(i + k) % l.length] + (r ? " " + (r + 1) : ""); if (!had.has(c)) return c; } };
    const person = (o) => { const p = { id: ++n, name: "", female: random() < 0.5, mother: null, father: null, born: day, died: null, by: "", row: 0, genes: null, ...o }; p.name = name(p.female); people.push(p); return p; }, abreast = () => Math.max(0, ...alive().filter((p) => day - p.born >= GROWN).map((p) => p.row)); /* who comes from elsewhere stands in the row of those it meets */
    const alive = () => people.filter((p) => p.died === null), grown = () => alive().filter((p) => day - p.born >= GROWN), brood = () => alive().filter((p) => day - p.born < GROWN), of = (f) => people.find((p) => body.get(p.id) === f) || null;
    function dress(p, f) { body.set(p.id, f); f.traits = { ...p.genes, old: 0 }; f.mortal = true; }
    const come = (p, o) => { const f = swarm.add(o); dress(p, f); return f; };
    const stranger = (more = {}) => { const p = person({ born: day - GROWN - 1 - 8 * random(), genes: fresh(), row: abreast(), ...more }); come(p, at()); return p; };
    /** The old and long dead are forgotten, but for the parents of those who are there. */
    function forget() { if (people.length <= KEEP) return; const need = new Set(alive().flatMap((p) => [p.id, p.mother, p.father])); for (let i = 0; i < people.length && people.length > KEEP; ) if (people[i].died !== null && !need.has(people[i].id)) people.splice(i, 1); else i++; }
    const good = (p) => p && Number.isInteger(p.id) && typeof p.name === "string" && Number.isFinite(p.born) && (p.died === null || Number.isFinite(p.died)) && p.genes && Object.keys(GENES).every((k) => Number.isFinite(p.genes[k]));
    if (saved && saved.v === 1 && Number.isFinite(saved.day) && Array.isArray(saved.people) && saved.people.every(good) && saved.people.filter((p) => p.died === null).length <= MOST) {
        day = saved.day; people = saved.people.map((p) => ({ id: p.id, name: String(p.name).slice(0, 20), female: !!p.female, mother: p.mother ?? null, father: p.father ?? null, born: p.born, died: p.died, by: String(p.by || "").slice(0, 20), row: Math.max(0, p.row | 0), genes: Object.fromEntries(Object.keys(GENES).map((k) => [k, hold(k, p.genes[k])])) })); n = Math.max(0, ...people.map((p) => p.id));
    }
    /* only children are left: the eldest is grown up at once */ if (!grown().length && brood().length) brood().sort((a, b) => a.born - b.born)[0].born = day - GROWN;
    /* those who are there already are the first of the family; where a family comes back, they are its grown ones */ { const back = grown(), here = [...swarm.all]; back.forEach((p, i) => (here[i] ? dress(p, here[i]) : come(p, at()))); here.slice(back.length).forEach((f, i) => { if (back.length) swarm.remove(f); else dress(person({ born: day - GROWN - 1 - 10 * random(), genes: fresh(), female: i % 2 === 0 }), f); }); }
    const family = {
        get people() { return people; }, get alive() { return alive(); }, get brood() { return brood(); }, get grown() { return grown(); }, get day() { return day; }, get news() { return news; }, get changes() { return changes; }, of, fly: (p) => body.get(p.id) || null, age: (p) => day - p.born, spanOf: life,
        step(dt) {
            day += dt / DAY;
            /* somebody was let in or sent away by hand */ for (const f of swarm.all) if (!of(f)) { const p = person({ born: day - GROWN - 1 - 5 * random(), genes: fresh(), row: abreast() }); dress(p, f); tell(`${p.name} came to stay.`); } for (const p of grown()) if (body.has(p.id) && !swarm.all.includes(body.get(p.id))) { p.died = day; p.by = "left"; body.delete(p.id); tell(`${p.name} was sent away.`); }
            for (const p of grown()) {
                const f = body.get(p.id); if (!f) { /* out of its pupa, near its mother or where the food is */ const m = body.get(p.mother), o = m ? m.o : swarm.foods[0] ? swarm.foods[0].at : at(); come(p, [o[0] + 2 * U * (random() - 0.5), o[1] + 2 * U * (random() - 0.5), o[2] + 2 * U]); tell(`${p.name} came out of ${p.female ? "her" : "his"} pupa.`); continue; }
                const old = (day - p.born - GROWN) / life(p); f.traits.old = Math.max(0, Math.min(1, (old - 0.6) / 0.4)); if (old >= 1 && f.state !== "dead") f.hurt(1000, "age");
                if (f.state === "dead" && p.died === null) { p.died = day; p.by = f.by; tell(`${p.name} died ${{ age: "of old age", water: "in the water", fall: "of a fall", touched: "of being touched" }[f.by] || ""}, ${Math.floor(day - p.born)} days old.`.replace(" ,", ",")); laid.delete(p.id); }
                /* a mother who has eaten, a grown male near her, and room for a child */ if (p.died === null && p.female && day - p.born > GROWN + RIPE && old < 0.85 && f.meals > 0 && f.hunger < 0.45 && f.state === "sits" && !f.sleeps && !f.runs && day - (laid.get(p.id) ?? -99) > 2.5 && alive().length < MOST) {
                    const he = grown().filter((q) => !q.female && q.died === null && day - q.born > GROWN + 1 && body.get(q.id) && near(body.get(q.id).o, f.o) < 12 * U).sort((a, b) => near(body.get(a.id).o, f.o) - near(body.get(b.id).o, f.o))[0]; if (!he) continue; laid.set(p.id, day);
                    const genes = Object.fromEntries(Object.keys(GENES).map((k) => [k, hold(k, (p.genes[k] + he.genes[k]) / 2 * (1 + STRAY * bell()))])), c = person({ mother: p.id, father: he.id, row: Math.max(p.row, he.row) + 1, genes }); tell(`${p.name} laid an egg: ${c.name}, by ${he.name}.`);
                }
            }
            /* the dead lie there for a while; the last one until somebody else is there, for you follow one of them */ for (const f of [...swarm.all]) if (f.gone && swarm.all.length > 1) { swarm.remove(f); for (const [id, x] of body) if (x === f) body.delete(id); }
            /* no children could ever come: somebody flies in, after half a day, so that one who was sent away is not back at once */ const G = grown(), young = brood(), can = (yes) => [...G, ...young].some((p) => p.female === yes && (day - p.born - GROWN) / life(p) < 0.8); lacks = can(true) && can(false) ? 0 : lacks + dt / DAY; if (lacks > 0.5) for (const yes of [true, false]) if (!can(yes) && alive().length < MOST) { const p = stranger({ female: yes }); tell(`${p.name} flew in from elsewhere.`); } forget();
        },
        save: () => ({ v: 1, day, people: people.map((p) => ({ ...p })) }),
        /** How those who were born here differ from an ordinary fly, in percent; null while there are no children yet. */ change() { const now = alive().filter((p) => p.mother !== null); if (!now.length) return null; return Object.fromEntries(Object.keys(GENES).map((k) => [k, Math.round(100 * (now.reduce((a, p) => a + p.genes[k], 0) / now.length / (k === "wary" ? 0.7 : 1) - 1))])); },
    }; return family;
}
/** A row for each generation, the youngest lowest; a child stands as near under its parents as there is room. Only the last `rows`. */
export function treeOf(people, rows = 5) {
    const low = Math.max(0, ...people.map((p) => p.row)), from = Math.max(0, low - rows + 1), shown = people.filter((p) => p.row >= from), where = new Map(), nodes = [], lines = []; let wide = 0;
    for (let r = from; r <= low; r++) { const row = shown.filter((p) => p.row === r).map((p) => { const up = [p.mother, p.father].map((id) => where.get(id)).filter(Boolean); return { p, want: up.length ? up.reduce((a, q) => a + q.x, 0) / up.length : p.id * 1e-3 + 1e6 }; }).sort((a, b) => a.want - b.want || a.p.id - b.p.id); let x = -1; for (const { p, want } of row) { x = Math.max(x + 1, want < 1e5 ? Math.round(want) : 0); const node = { id: p.id, p, x, y: r - from }; where.set(p.id, node); nodes.push(node); wide = Math.max(wide, x + 1); } }
    for (const c of nodes) for (const id of [c.p.mother, c.p.father]) { const q = where.get(id); if (q) lines.push([q.x, q.y, c.x, c.y]); } return { nodes, lines, wide, high: nodes.length ? low - from + 1 : 0 };
}
