// WebGLEngine/rig/paintDom.mjs -- 2026-12-24. What a page needs a browser for when it paints a model (rig/paintGlb.mjs is arrays only): the file's own pictures as
// pixels, and pixels as a picture file. Out of paint-model.html, unchanged, so that make-avatar.html uses the same.
"use strict";
/** The file's own pictures, as pixels: they are what gets painted over. */
export async function pictures(m) {
    const out = new Map(), { json, bin } = m.src; for (const [i, im] of (json.images || []).entries()) { try { if (im.bufferView === undefined) continue; const v = json.bufferViews[im.bufferView], b = await createImageBitmap(new Blob([bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)], { type: im.mimeType })), c = new OffscreenCanvas(b.width, b.height), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(b, 0, 0); out.set(i, g.getImageData(0, 0, b.width, b.height)); } catch (e) {} } return out;
}
export const blobOf = (c, type = "image/png", q) => new Promise((yes, no) => c.toBlob((b) => (b ? yes(b) : no(new Error("the picture could not be encoded"))), type, q));
export const canvasOf = (px, w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(new ImageData(px, w, h), 0, 0); return c; };
export const pngOf = async (px, w, h) => new Uint8Array(await (await blobOf(canvasOf(px, w, h))).arrayBuffer());
/** A ball of a material, for a button. rule is one of rig/solidMaterials.mjs's, already made. */
export function ballOf(rule, size = 56) {
    const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"), d = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const a = (x + 0.5) / size * 2 - 1, b = 1 - (y + 0.5) / size * 2, r = a * a + b * b; if (r > 1) continue; const z = Math.sqrt(1 - r), col = rule(a * 0.32, b * 0.32 + 0.5, z * 0.32, a, b, z), l = 0.4 + 0.6 * Math.max(0, 0.4 * a + 0.6 * b + 0.7 * z), o = 4 * (y * size + x); for (let k = 0; k < 3; k++) d.data[o + k] = col[k] * l; d.data[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(r)) * size / 2); }
    g.putImageData(d, 0, 0); return c;
}
/** Puts a finished .glb on this computer's bridge and makes it the starred avatar on server.html. Resolves its address; throws with words for a person. */
export async function saveAvatar(bytes, file, label, { favourites, store = localStorage, fetch: f = fetch } = {}) {
    const res = await f("/avatar/import-glb?name=" + encodeURIComponent(file), { method: "POST", body: bytes }); if (!res.ok) throw new Error("the bridge answered HTTP " + res.status); const r = await res.json(); if (!r.ok) throw new Error(r.error || "the bridge refused it");
    const url = r.url || "/GPU_Assets/" + file; favourites.addFavorite(url, label); favourites.writeSlots(store, favourites.promote(favourites.readSlots(store), url)); return url;
}
