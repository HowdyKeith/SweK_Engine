// WebGLEngine/world/placeNames.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** THE LAND HAS NAMES. *** The world is endless and nothing in it was called anything: mountains, deserts, lakes, cities and planets came out of formulas and stayed numbers. world/places.mjs finds the
// places of the land; this file names them, and says when you arrive at one (PlaceGuide).
//
// Two namers. The one in here needs nothing, and the same place always gets the same name from it (nameFor). When a language model answers, such as Dory, it writes the name and a line about the place
// (PlaceNames.want). It is asked on the way there, so that the name is ready on arrival; what it wrote is kept in this browser and is the place's name from then on. A name never changes while it is on the
// screen, but a model that comes late renames a place that was shown with its built-in name: the next arrival shows the new one.
//
// Nothing here draws or touches the page: ui/placeTitle.mjs shows a name, and main.js joins the pieces. Checked by world/placeNames-selfcheck.mjs.
"use strict";
import { generateCivilizationName } from "./civilizationNames.js";
import { rng } from "./procPlanet.js";

// ---- the built-in namer --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A number from a text: FNV-1a. */
export function hashOf(text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193); return h >>> 0; }

const LAND = Object.freeze({      // the last word of such a place's name, what goes before it, what it looks like, and what it is
    mountain:  [["Ridge", "Horn", "Peaks", "Crown", "Spires", "Tor", "Heights", "Teeth"], ["Silent", "Broken", "Iron", "Raven", "Thunder", "Old", "Gray", "Cloud", "Hollow", "Wolf", "Winter", "Long"], "a range of steep gray mountains", "mountain range"],
    desert:    [["Dunes", "Sands", "Waste", "Flats", "Drifts"], ["Pale", "Amber", "Endless", "Bone", "Sun", "Whispering", "Golden", "Lost", "Burning", "Salt", "Quiet", "Red"], "a desert of pale sand dunes", "desert"],
    lake:      [["Lake", "Mere", "Tarn", "Water", "Pool"], ["Mirror", "Heron", "Still", "Silver", "Deep", "Reed", "Moon", "Glass", "Cold", "Swan", "Blue", "Lonely"], "a small blue lake", "lake"],
    plains:    [["Meadows", "Downs", "Fields", "Vale", "Green"], ["Lark", "Windy", "Summer", "Long", "Clover", "Quiet", "Open", "Hare", "Morning", "Far", "Rolling", "Bright"], "wide green grassland with low hills", "grassland"],
    forest:    [["Wood", "Forest", "Thicket", "Holt"], ["Green", "Elder", "Owl", "Deep", "Moss", "Hidden", "Oak", "Fox"], "a thick green forest", "forest"],
    taiga:     [["Pines", "Wood", "Timber", "Holt"], ["Frost", "Black", "Bear", "North", "Silent", "Elk", "Cold", "Raven"], "a dark pine forest in a cold country", "pine forest"],
    tundra:    [["Barrens", "Plain", "Reach", "Flats"], ["White", "Frozen", "Bitter", "Wind", "Bleak", "North", "Ice", "Empty"], "a cold open plain of snow and rock", "tundra"],
    shrubland: [["Scrub", "Heath", "Brush", "Moor"], ["Thorn", "Dry", "Stony", "Hare", "Brown", "Rusty", "Quail", "Lone"], "dry open land with low bushes and scattered rocks", "scrubland"],
    savanna:   [["Savanna", "Range", "Grass", "Plain"], ["Lion", "Yellow", "Tall", "Dusty", "Acacia", "Warm", "Wide", "Sunlit"], "a wide yellow grassland", "savanna"],
    jungle:    [["Jungle", "Tangle", "Canopy", "Wilds"], ["Emerald", "Steaming", "Tiger", "Vine", "Lost", "Orchid", "Drumming", "Green"], "a hot and tangled jungle", "jungle"],
});
const TELL = Object.freeze({ city: "a city", planet: "a planet" });

/** The name the engine itself gives: always the same for the same kind and number. */
export function nameFor(kind, seed) {
    const r = rng(hashOf(kind + seed)), of = (list) => list[Math.floor(r() * list.length)], own = () => generateCivilizationName(r);
    if (kind === "city") return of([(n) => n, (n) => n + " City", (n) => "New " + n, (n) => n + " Gate"])(own());
    if (kind === "planet") return of([(n) => n, (n) => n + " Prime", (n) => n + " " + of(["II", "III", "IV", "V", "VI", "VII"])])(own());
    const [what, how] = LAND[kind] ?? LAND.plains;
    return (r() < 0.7 ? of(how) : own()) + " " + of(what);
}

const compass = (from, to) => ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"][(Math.round(Math.atan2(to.z - from.z, to.x - from.x) / (Math.PI / 4)) + 8) % 8];      // north is -z

/** What there is to say about a place, in plain words. */
export function describe(p) {
    const size = p.kind === "mountain" ? `, the highest ${p.y} blocks up` : p.kind === "city" ? ` of ${p.buildings} buildings, the tallest ${p.tallest} blocks high` : p.kind === "planet" ? "" : `, about ${2 * p.radius} blocks wide`;
    return (LAND[p.kind]?.[2] ?? TELL[p.kind] ?? "open land") + size;
}
const lineFor = (p) => { const s = describe(p); return s[0].toUpperCase() + s.slice(1) + "."; };

// ---- the names a model gives -------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const SYSTEM = 'You name places in a game world. Answer with one JSON object and nothing else: {"name": a place name of one to three words, "line": one sentence of at most 14 words that a traveler would remember}.';

/** What a model is asked about a place: what it is, what lies next to it, by name where that has one that will stay, and which names are gone. */
export function question(p, near = [], taken = [], nameOf = () => null) {
    const what = LAND[p.kind]?.[3] ?? p.kind, far = (q) => Math.hypot(q.x - p.x, q.z - p.z), next = near.filter((q) => q.id !== p.id && q.kind !== p.kind && far(q) < 260).sort((a, b) => far(a) - far(b)).slice(0, 2);
    return `Name this ${what}: ${describe(p)}.` + next.map((q) => ` To the ${compass(p, q)} of it lies ${nameOf(q) ? nameOf(q) + ", " : ""}${LAND[q.kind]?.[2] ?? TELL[q.kind]}.`).join("") + (taken.length ? ` Other places are called ${taken.slice(-10).join(", ")}: do not use those names.` : "");
}

const SAYS = Object.freeze({ lake: /^(lake|mere|tarn|pond|pool|lagoon)$/i, mountain: /^(peaks?|mountains?|mount|ridge|summit)$/i, desert: /^(desert|dunes?|sands)$/i, forest: /^(forest|woods?|woodland)$/i, city: /^(city|town|village)$/i, planet: /^planet$/i });
const KIN = Object.freeze({ taiga: "forest", jungle: "forest" });
/** Does a name call a place something it is not? "Silver Dune Lake" is no name for a desert. Goes by the last word, and by the first for "Lake Mara" and "Mount Orin". */
export function misnames(name, kind) {
    const w = name.split(" "), k = KIN[kind] ?? kind; if (kind === "city" || kind === "planet") return false;      // a city may well be called Silver Lake
    return Object.entries(SAYS).some(([other, says]) => other !== k && (says.test(w[w.length - 1]) || (w.length > 1 && /^(lake|mount)$/i.test(w[0]) && says.test(w[0]))));
}

/** What a model answered, as { name, line }, or null when it is no use: no JSON, no name, or a name that is not one. */
export function readAnswer(text) {
    let j; try { j = JSON.parse(/\{[\s\S]*\}/.exec(String(text ?? ""))[0]); } catch { return null; }
    const tidy = (v) => (typeof v === "string" ? v : "").replace(/[*_`#<>"“”]+/g, "").replace(/\s+/g, " ").trim(), name = tidy(j?.name).replace(/[.!,;:]+$/, ""), line = tidy(j?.line);
    if (!/^\p{L}[\p{L}'’\- ]{2,31}$/u.test(name) || name.split(" ").length > 4) return null;
    return { name: name[0].toUpperCase() + name.slice(1), line: line.length > 4 && line.length <= 120 ? line + (/[.!?…]$/.test(line) ? "" : ".") : "" };
}

const KEPT = 400;                                                          // names a browser keeps; the oldest go first
export class PlaceNames {
    /** ask(system, prompt) resolves to the model's text, or to null while there is none. storage is a localStorage. */
    constructor({ ask = null, storage = null, key = "voxelengine.placeNamesKept", now = () => Date.now() } = {}) {
        Object.assign(this, { ask, storage, key, now }); this.kept = new Map(); this.busy = null; this._tries = new Map(); this._rest = 0;
        try { for (const [id, a] of JSON.parse(storage?.getItem(key) || "[]")) if (typeof id === "string" && typeof a?.name === "string") this.kept.set(id, { name: a.name, line: String(a.line ?? "") }); } catch {}
    }
    _save() { while (this.kept.size > KEPT) this.kept.delete(this.kept.keys().next().value); try { this.storage?.setItem(this.key, JSON.stringify([...this.kept])); } catch {} }
    forget() { this.kept.clear(); this._tries.clear(); this._save(); }
    /** The player's own name for a place: kept like a model's. False when it is not a name. */
    rename(p, name, line = "") { const a = readAnswer(JSON.stringify({ name, line })); if (!a) return false; this.kept.set(p.id, a); this._save(); return true; }

    /** A place's name: { name, line, by }. */
    of(p) { const k = this.kept.get(p.id); return k ? { ...k, by: "model" } : { name: nameFor(p.kind, hashOf(p.id)), line: lineFor(p), by: "engine" }; }

    /** Have the model name it, unless it has, is busy, is not there, or has failed at it twice. */
    want(p, near = []) {
        if (!this.ask || this.busy || this.kept.has(p.id) || (this._tries.get(p.id) ?? 0) >= 2 || this.now() < this._rest) return Promise.resolve(false);
        this.busy = p.id; return (this.done = this._ask(p, near));
    }
    async _ask(p, near) {
        try {
            const taken = [...this.kept.values()].map((k) => k.name), text = await this.ask(SYSTEM, question(p, near, taken, (q) => this.kept.get(q.id)?.name));
            if (text === null || text === undefined) { this._rest = this.now() + 15000; return false; }                  // nobody there: ask again later, and not of this place in particular
            const a = readAnswer(text); if (!a || misnames(a.name, p.kind) || taken.some((n) => n.toLowerCase() === a.name.toLowerCase())) { this._tries.set(p.id, (this._tries.get(p.id) ?? 0) + 1); return false; }
            this.kept.set(p.id, a); this._save(); return true;
        } catch { this._rest = this.now() + 15000; return false; } finally { this.busy = null; }
    }
}

// ---- arriving -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const AGAIN = 10 * 60000, GAP = 9000, WAIT = 7000, REST = 4000;           // ms before a place is announced again, between two names, for a model that is still writing, and between two questions that can wait
const FAST = 60, AHEAD = 12;                                              // units a second that are too fast to be arriving; how many seconds it looks ahead
export class PlaceGuide {
    /** show({ name, line, by }, place) is called once on every arrival. */
    constructor({ names, show, now = () => Date.now() }) { Object.assign(this, { names, show, now }); this.here = null; this.due = null; this._told = new Map(); this._last = -Infinity; this._asked = -Infinity; this._was = null; }

    /** Call a few times a second with where you are, { x, z }, and the places around. */
    step(at, places) {
        const t = this.now(), was = this._was, s = was && t > was.t ? (t - was.t) / 1000 : 0, go = s ? { x: (at.x - was.x) / s, z: (at.z - was.z) / s } : { x: 0, z: 0 }, speed = Math.hypot(go.x, go.z), names = this.names;
        const far = (p, x = at.x, z = at.z) => Math.hypot(x - p.x, z - p.z) - p.radius, off = (p) => 1 + far(p) / p.radius; this._was = { x: at.x, z: at.z, t };
        if (this.here && (off(this.here) > 1.2 || !places.some((p) => p.id === this.here.id))) { this.here = null; this.due = null; }
        const at_ = places.filter((p) => off(p) < 1).sort((a, b) => a.radius - b.radius)[0];                             // the smallest place you are in: the lake, not the desert around it
        if (at_ && speed < FAST && at_.id !== this.here?.id && !(this.here && at_.radius >= this.here.radius)) { this.here = at_; this.due = t - (this._told.get(at_.id) ?? -Infinity) > AGAIN ? { place: at_, since: t } : null; }

        // The model is asked ahead, so that its names are there on arrival: first about the place you are in, then about the one you will be in soonest the way you are going, then about the nearest.
        // About those you are not heading for only now and then, to leave it and the graphics card time for other things.
        if (s && !names.busy) {
            const soon = (p) => { if (p.id === this.due?.place.id) return -1; for (let i = 0; i <= AHEAD; i++) if (far(p, at.x + go.x * i, at.z + go.z * i) < 0) return i; return AHEAD + 1 + far(p); };
            const next = places.filter((p) => !names.kept.has(p.id)).map((p) => [soon(p), p]).sort((a, b) => a[0] - b[0]);
            for (const [when, p] of next) { if (when > AHEAD && t - this._asked < REST) break; names.want(p, places); if (names.busy) { names.done.then(() => (this._asked = this.now())); break; } }
        }
        const due = this.due; if (!due || t - this._last < GAP || (!names.kept.has(due.place.id) && names.busy && t - due.since <= WAIT)) return null;      // it is writing, perhaps about this place next: give it a moment
        this.due = null; this._last = t; this._told.set(due.place.id, t); this.show(names.of(due.place), due.place); return due.place;
    }
}
