// WebGLEngine/ui/townTrees.mjs -- 2027-01-02 -- REAL, ALIEN OR SIMPLE TREES IN A TOWN: the choice, kept in this browser, and the changing over (render/townWood.mjs draws them). Keith: "we have 2 tree repos we can pull
// real trees and alien trees from." Used by my-town.html and avatar-town.html. The simple trees stand until the others are ready, and stay when they fail. Gate: tools/ship/townWood-selfcheck.mjs.
"use strict";
import { createWood, realKinds, alienKind, ALIENS, NEAR } from "../render/townWood.mjs";
export const KINDS = Object.freeze([["real", "Real trees"], ["alien", "Alien trees"], ["simple", "Simple trees"]]);
/** Avatar Town's trees: three on each of its tiles with trees, the tall ones higher. tiles: world/avatarTown.mjs's pieces. */
export function treesOf(tiles, tile) { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; return tiles.flatMap((p, n) => [0, 1, 2].map((i) => { const a = 2.094 * (i + 0.6 * h(n, i)) + 6.283 * h(n, 9), d = tile * (0.2 + 0.1 * h(n, i + 3)); return { x: p.x + d * Math.cos(a), z: p.z + d * Math.sin(a), high: (/tall/.test(p.name) ? 7.5 : 5) + 2 * h(n, i + 6), pine: /tall/.test(p.name) && i === 0 }; })); }
/** Whether the page draws on a processor and not on a graphics card: then the simple trees are what one gets without asking. */
export function bySoftware(renderer) { try { const gl = renderer.getContext(), e = gl.getExtension("WEBGL_debug_renderer_info"); return /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); } catch (e) { return false; } }
/**
 * o: { THREE, renderer, scene, camera, wind, store, key, first: what stands without a choice, simple(on): shows or hides the page's own trees, tell(words), changed(): draw again, loader(): a promise of a GLTFLoader,
 * grower(): a promise of ui/plantGrower.mjs's, near }.
 */
export function createTownTrees({ THREE, renderer, scene, camera, wind, store = null, key = "swek.town.trees", first = "real", simple, tell = () => {}, changed = () => {}, near = NEAR, loader = () => import("../vendor/three/jsm/loaders/GLTFLoader.js").then((m) => new m.GLTFLoader()), grower = () => import("./plantGrower.mjs").then((m) => m.createGrower({ options: { triangles: 5000 } })) }) {
    const kept = () => { try { const v = store && store.getItem(key); return KINDS.some(([k]) => k === v) ? v : null; } catch (e) { return null; } }, shine = { value: 0 }, had = new Map(); let pick = kept() || (bySoftware(renderer) ? "simple" : first), wood = null, turn = 0, where = null, state = "simple", pauses = [];
    const pause = () => new Promise((r) => (document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0))));
    /** The trees of a choice, fetched or grown once. */
    const kinds = (k) => { if (!had.has(k)) { const p = k === "real" ? loader().then((l) => realKinds(THREE, (u) => l.loadAsync(u))) : grower().then(async (g) => { const out = []; for (const a of ALIENS) { const plant = await g.grow(a.recipe); await pause(); out.push(alienKind(THREE, plant, a)); } g.stop(); return out; }); had.set(k, p); p.catch(() => had.delete(k)); } return had.get(k); };
    async function plant() {
        const n = ++turn; if (wood) { wood.dispose(); wood = null; } simple(true); state = "simple"; changed(); if (!where || pick === "simple") return; state = "coming"; const words = pick === "real" ? "The real trees" : "The alien trees"; let next = null;
        try { const all = await kinds(pick); if (n !== turn) return; next = createWood({ THREE, renderer, kinds: all, list: where.list, up: where.up, wind, near, shine }); scene.add(next.group); let t = performance.now(); pauses = []; const went = await next.ready(async () => { pauses.push(performance.now() - t); await pause(); t = performance.now(); if (n !== turn) next.dispose(); }, { camera, scene }); if (!went || n !== turn) { next.dispose(); return; } wood = next; state = pick; simple(false); changed(); }
        catch (e) { if (next) next.dispose(); if (n !== turn) return; state = "failed"; simple(true); tell(`${words} did not come: ${String((e && e.message) || e).slice(0, 120)}. The simple ones stay.`); changed(); }
    }
    const box = Object.assign(document.createElement("select"), { title: "Which trees stand in the town", ariaLabel: "Which trees stand in the town" }); box.dataset.trees = "1"; for (const [k, t] of KINDS) box.add(new Option(t, k)); box.value = pick; box.onchange = () => { api.pick(box.value); box.blur(); };
    const api = { box, get picked() { return pick; }, get state() { return state; }, get wood() { return wood; }, get pauses() { return pauses; },
        pick(k) { if (!KINDS.some(([q]) => q === k)) return; pick = box.value = k; try { if (store) store.setItem(key, k); } catch (e) { tell("This browser would not keep the choice."); } return plant(); },
        /** A town has come: its trees [{ x, z, high, pine }] and its ground up(x, z); or it is gone: open(). */ open(list, up) { where = list ? { list, up } : null; return plant(); },
        /** Before a picture. dark: 0 by day, 1 at night: the alien trees glow. */ step(eye, dark = 0) { shine.value = 0.15 + 0.85 * dark; return wood ? wood.step(eye) : false; } }; return api;
}
