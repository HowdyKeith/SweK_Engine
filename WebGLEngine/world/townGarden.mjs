// WebGLEngine/world/townGarden.mjs -- 2026-12-31 -- THE ALIEN GARDEN IN AVATAR TOWN, without a picture: where its beds are, what may stand in them, and how old it is.
//
// Keith asked whether AstrobotanyJS (vendor/astrobotany, MIT) could be used, and picked a garden in the town and a page to breed in. A plant there is grown from a seed by arithmetic alone, so all that
// has to be kept, or told to a friend, is its RECIPE: "netwood.25" is a kind and a seed, "(netwood.25*skybell.3).7" the seventh child of two plants, and its parents may be children themselves. The same
// recipe is the same plant on every computer. ai-bridge/routes/town.js holds a room's garden in memory by the same rules (RECIPE and LONGEST there); each browser keeps its own garden.
// Gate: tools/ship/townGarden-selfcheck.mjs.
"use strict";

export const GARDEN = Object.freeze({ x: 8, z: -24, step: 2.45, bed: 0.62, near: 5.6, wake: 34, tall: 3, wide: 1.05 });   // metres: the middle of the tile east of the street's north end; from bed to bed; a bed's radius; how far off its panel shows, and its plants are drawn; the most a plant may take
export const BEDS = Object.freeze([...Array(9)].map((_, i) => Object.freeze({ x: GARDEN.x + ((i % 3) - 1) * GARDEN.step, z: GARDEN.z + (Math.floor(i / 3) - 1) * GARDEN.step })));
export const GROW = 75;   // seconds from a seed to a grown plant
export const LONGEST = 160, DEEP = 3, MOST_SEED = 999999;

/** What can be planted here: the library's own ids, and what this garden calls them. `file` is the family's module. */
export const KINDS = Object.freeze([
    ["netwood", "Net tree", "netwood"], ["lungtree", "Lung tree", "swell"], ["heartbulb", "Heart bulb", "swell"], ["orbstack", "Orb stack", "swell"], ["skybell", "Sky bell", "adrift"], ["whirligig", "Whirligig", "adrift"],
    ["parasol", "Parasol tree", "canopy"], ["weeper", "Weeping tree", "canopy"], ["bottlewood", "Bottle tree", "canopy"], ["starbloom", "Star bloom", "bloom"], ["spiretower", "Spire flower", "bloom"], ["crownfire", "Crown of fire", "bloom"], ["bellvine", "Chandelier flower", "bloom"],
    ["glassgrass", "Glass grass", "meadow"], ["coilfern", "Coil fern", "meadow"], ["emberbush", "Ember bush", "meadow"], ["pitcher", "Pitcher plant", "mire"], ["snapjaw", "Snapjaw", "mire"], ["gillcap", "Gill cap", "rot"], ["sporelamp", "Spore lamp", "rot"], ["glassdome", "Glass dome", "fungi"], ["inkveil", "Ink veil", "fungi"],
    ["staghorn", "Staghorn coral", "reef"], ["seafan", "Sea fan", "reef"], ["anemone", "Anemone", "tide"], ["softree", "Soft coral tree", "tide"], ["chrysalis", "Cradle hanger", "between"], ["stormstone", "Storm stone", "geology"],
].map(([id, name, file]) => Object.freeze({ id, name, file })));
const KIND = new Map(KINDS.map((k) => [k.id, k]));

/** A recipe read into { family, seed } or { a, b, seed }, or null when it is none, too long, too deep, or of a kind that does not grow here. */
export function readRecipe(text) {
    if (typeof text !== "string" || !text || text.length > LONGEST) return null; let i = 0;
    const seed = () => { if (text[i] !== ".") return 0; const m = /^[1-9]\d{0,5}(?!\d)/.exec(text.slice(++i)); if (!m) return 0; i += m[0].length; return +m[0]; };
    const plant = (deep) => {
        if (text[i] === "(") { if (deep >= DEEP) return null; i++; const a = plant(deep + 1); if (!a || text[i++] !== "*") return null; const b = plant(deep + 1); if (!b || text[i++] !== ")") return null; const s = seed(); return s ? { a, b, seed: s } : null; }
        const m = /^[a-z]{3,20}/.exec(text.slice(i)); if (!m || !KIND.has(m[0])) return null; i += m[0].length; const s = seed(); return s ? { family: m[0], seed: s } : null;
    };
    const p = plant(0); return p && i === text.length ? p : null;
}
export const writeRecipe = (p) => (p.family ? `${p.family}.${p.seed}` : `(${writeRecipe(p.a)}*${writeRecipe(p.b)}).${p.seed}`);
/** The kinds in a recipe, each once: what has to be fetched before it can grow. */
export const kindsIn = (p) => [...new Set(p.family ? [p.family] : [...kindsIn(p.a), ...kindsIn(p.b)])];
export const kindOf = (id) => KIND.get(id) || null;
const depth = (p) => (p.family ? 0 : 1 + Math.max(depth(p.a), depth(p.b)));
/** Two recipes bred into a third, or null when their family tree has grown too long to pass on. */
export function breed(a, b, seed) { const A = readRecipe(a), B = readRecipe(b); if (!A || !B) return null; const t = writeRecipe({ a: A, b: B, seed }); return readRecipe(t) ? t : null; }
export const newSeed = (rand = Math.random) => 1 + Math.floor(rand() * MOST_SEED);
/** What a recipe is called in a list. */
export const sayRecipe = (text) => { const p = readRecipe(text); if (!p) return "?"; if (p.family) return KIND.get(p.family).name; const k = kindsIn(p).map((id) => KIND.get(id).name.toLowerCase()); return depth(p) > 1 ? `a grandchild of ${k.slice(0, 2).join(" and ")}` : k.length > 1 ? `a child of ${k.join(" and ")}` : `a child of two of the ${k[0]} kind`; };

/** How grown a plant is, 0.03 to 1, so many seconds after it was put in: quick at first, and slower as it fills out. */
export const ageAt = (s) => (s >= GROW ? 1 : 0.03 + 0.97 * Math.sin((Math.PI / 2) * Math.max(0, s) / GROW));
/** The bed nearest to somebody, or -1 when none is within reach. */
export function bedNear(p, reach = 1.9) { let at = -1, best = reach; BEDS.forEach((b, i) => { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < best) { best = d; at = i; } }); return at; }
/** Rows as they are kept and sent, [bed, recipe, seconds since it was planted], with whatever is not one left out, and one plant a bed. */
export function cleanBeds(rows) { const out = new Map(); for (const q of Array.isArray(rows) ? rows.slice(0, 40) : []) if (Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < BEDS.length && !out.has(q[0]) && readRecipe(q[1])) out.set(q[0], [q[0], q[1], Number.isFinite(q[2]) ? Math.max(0, Math.min(1e7, q[2])) : 0]); return [...out.values()].sort((a, b) => a[0] - b[0]); }

/** How a garden lives on its own: a crossing so often; so many beds always left for whoever gardens; how long what came up by itself stands before it makes room for the next; the least time between two that a fly brings about. Seconds. */
export const WILD = Object.freeze({ every: 4 * 3600, free: 2, stay: 2 * 86400, fly: 600, most: 60 });
const mix = (text) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
/** The seedling of two plants: their child, or, when their family tree is too long to go on, a new one of a kind that is in it. `at` is any word for the moment: the same word gives the same seedling. */
export function seedling(a, b, at) { const h = mix(`${a}|${b}|${at}`), seed = 1 + (h % MOST_SEED), child = breed(a, b, seed); if (child) return child; const k = kindsIn({ a: readRecipe(a), b: readRecipe(b) }); return `${k[h % k.length]}.${seed}`; }

/**
 * A garden: beds that change in age, and, when it is yours and `lives` is on, by a crossing of two of its plants now and then (WILD). What a crossing brings is worked out from the plants and the hour, so it can be
 * caught up on after days away. Nothing that you planted is ever taken out for it. now() is in seconds and may be any clock that runs on.
 * Alone, it is yours. In a town with friends the bridge has it (link.out goes into a step, link.in is given its answer): what you do shows at once, and the bridge's word is final.
 */
export function createGarden({ now, store = null, name = "swek.town.garden", first = null }) {
    let beds = new Map(), room = "", seen = -1, own = true, may = true, wild = new Map(), next = null, lives = true, flown = -1e9, load = "", news = [], due = [], sent = [], changed = 0, offered = false, met = false; const own9 = new Set();
    const put = (rows) => { beds = new Map(cleanBeds(rows).map(([i, r, s]) => [i, { recipe: r, at: now() - s }])); changed++; }, rows = () => [...beds].sort((a, b) => a[0] - b[0]).map(([i, b]) => [i, b.recipe, Math.round(now() - b.at)]);
    const read = () => { try { const j = JSON.parse(store.getItem(name)); return j && typeof j === "object" ? j : null; } catch (e) { return null; } };
    const keep = () => { if (store && own) try { store.setItem(name, JSON.stringify({ room, beds: rows(), at: Date.now(), wild: [...wild], next: next === null ? null : Date.now() + 1000 * (next - now()), lives })); } catch (e) {} };
    /** What this browser kept, as old as it is by now. */
    const kept = () => { const j = store && read(); if (!j) return first; const away = Math.max(0, (Date.now() - (Number.isFinite(j.at) ? j.at : Date.now())) / 1000); return cleanBeds(j.beds).map(([i, r, s]) => [i, r, Math.min(1e7, s + away)]); };
    const byItself = (i) => beds.has(i) && wild.get(i) === beds.get(i).recipe, grown = (t) => [...beds].filter(([, b]) => t - b.at >= GROW);
    /** What this browser remembers of the garden's own life, and what has come of it since. */
    const wake = () => { const j = store && read(); wild = new Map((j && Array.isArray(j.wild) ? j.wild : []).filter((q) => Array.isArray(q) && typeof q[1] === "string")); lives = !(j && j.lives === false); next = j && Number.isFinite(j.next) ? now() + (j.next - Date.now()) / 1000 : now() + WILD.every; };
    /** Puts a seedling of beds a and b somewhere, at time t: in a free bed while enough stay free, else where the oldest that came up by itself has had its time. Returns the bed, or -1. */
    function sow(a, b, t) {
        const free = BEDS.map((_, i) => i).filter((i) => !beds.has(i)); let bed = -1; const A = beds.get(a), B = beds.get(b); if (!A || !B) return -1; const recipe = seedling(A.recipe, B.recipe, Math.round((Date.now() / 1000 + t - now()) / 60));
        if (free.length > WILD.free) bed = free[mix(recipe) % free.length]; else { const old = [...beds].filter(([i, p]) => byItself(i) && i !== a && i !== b && t - p.at >= WILD.stay).sort((x, y) => x[1].at - y[1].at)[0]; if (!old) return -1; bed = old[0]; beds.delete(bed); if (room) due.push([bed, ""]); }
        beds.set(bed, { recipe, at: t }); wild.set(bed, recipe); if (room) due.push([bed, recipe]); news.push(bed); changed++; return bed;
    }
    { const k = kept(); if (k) put(k); wake(); }
    const api = {
        beds: () => beds, get changed() { return changed; }, get yours() { return own; }, rows,
        /** May this bed be cleared by whoever has this page? */
        mayClear: (i) => beds.has(i) && (own || may || own9.has(i)),
        plant(i, recipe) { if (!Number.isInteger(i) || i < 0 || i >= BEDS.length || beds.has(i) || !readRecipe(recipe)) return false; beds.set(i, { recipe, at: now() }); own9.add(i); if (room) due.push([i, recipe]); changed++; keep(); return true; },
        clear(i) { if (!api.mayClear(i)) return false; beds.delete(i); own9.delete(i); if (room) due.push([i, ""]); changed++; keep(); return true; },
        /** Did it come up by itself? */ wild: byItself, get lives() { return lives; }, set lives(on) { lives = !!on; if (lives) next = now() + WILD.every; keep(); },
        /** Beds where something came up by itself since this was last asked. */ fresh() { const f = [...new Set(news)].filter(byItself); news = []; return f; },
        /** Catches up with every crossing whose hour has come. */
        live() { if (!own || !lives || (room && !met)) return 0; const t = now(); if (next > t) return 0; if (t - next > WILD.most * WILD.every) next = t - WILD.most * WILD.every; let n = 0; for (; next <= t; next += WILD.every) { const g = grown(next); if (g.length < 2) continue; const h = mix(g.map(([, b]) => b.recipe).join() + Math.round((Date.now() / 1000 + next - t) / 60)), a = h % g.length, b = (a + 1 + ((h >>> 8) % (g.length - 1))) % g.length; if (sow(g[a][0], g[b][0], next) >= 0) n++; } keep(); return n; },
        /** A fly is at bed i with whatever pollen it has on it. Returns the bed where a seedling of the two comes up, or -1. */
        pollen(i) { const p = beds.get(i), t = now(); if (!p || t - p.at < GROW) return -1; const from = [...beds].find(([k, b]) => k !== i && b.recipe === load); if (from && own && lives && !(room && !met) && t - flown >= WILD.fly) { const bed = sow(from[0], i, t); if (bed >= 0) { flown = t; load = p.recipe; keep(); return bed; } } if (p.recipe !== load) load = p.recipe; return -1; },
        /** Into a friend's town, or your own with friends in it. */
        join(id) { const j = store && read(); room = id; seen = -1; offered = met = false; due = []; sent = []; own = !!(j && j.room === id); may = own; },
        leave() { room = ""; own = true; may = true; due = []; sent = []; own9.clear(); put(kept() || []); wake(); },
        link: {
            out() { sent.push(...due.splice(0, 4 - sent.length)); const d = sent; return { seen, ...(d.length ? { do: d } : {}), ...(seen < 0 ? { offer: (offered = true, rows()) } : {}) }; },
            in(g) { if (!room) return; if (!g) { seen = -1; return; }   // the bridge has begun anew and knows no garden: what stands here is brought to it again
                if (!Number.isInteger(g.v)) return; sent = []; /* told until it is answered: a step can be lost */ if (g.made && offered && !met) own = true; met = true; may = g.may === true; if (Array.isArray(g.beds) && g.v !== seen) { seen = g.v; const was = beds; own9.clear(); for (const q of g.beds) if (q && q[3] === true) own9.add(q[0]); put(g.beds); for (const [i, r] of due) if (!r) beds.delete(i); else if (!beds.has(i)) { beds.set(i, { recipe: r, at: was.get(i)?.at ?? now() }); own9.add(i); }   /* done since that step went out */ for (const [i, b] of beds) { const w = was.get(i); if (w && w.recipe === b.recipe && Math.abs(w.at - b.at) < 3) b.at = w.at; }   // the same plant: no jump in its growth over a slow answer
                keep(); } },
        },
    };
    return api;
}
