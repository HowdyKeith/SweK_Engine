// WebGLEngine/ui/plantWorker.mjs -- 2026-12-31 -- grows plants off the page's own thread, one after another, so that the town does not stand still for a tree (world/plantForge.mjs). Asked by ui/plantGrower.mjs.
import { forge, partsOf } from "../world/plantForge.mjs";
let last = Promise.resolve();
addEventListener("message", ({ data: { id, recipe, options } }) => { last = last.then(async () => { try { const plant = await forge(recipe, options); postMessage({ id, plant }, partsOf(plant)); } catch (e) { postMessage({ id, error: String((e && e.message) || e) }); } }); });
