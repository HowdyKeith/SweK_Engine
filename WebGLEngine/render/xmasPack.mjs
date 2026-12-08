// WebGLEngine/render/xmasPack.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CHRISTMAS MODELS FOR sleigh.html, IF YOU HAVE DOWNLOADED THEM (2026-12-08, Keith: "it's 15 megs to download. i would think the user could download if they wanted to use them").
// The pack is "Stylized Christmas Pack" by WillowBoxArt on Sketchfab, licensed CC BY 4.0 (credit the author; commercial use allowed). NOTHING IN THIS TREE FETCHES IT AND NOTHING COMMITS IT:
// you download it yourself and put it in GPU_Assets/xmas/ (git-ignored; GPU_Assets/xmas/README.md has the link and the steps), and sleigh.html finds it there. Without it the page draws its own boxes.
//
// WHICH PART IS WHICH IS READ FROM THE NODE NAMES (ROLES, in precedence order -- "WBA_Vehicle_SantaSleigh" is the sleigh, not Santa). The names were READ FROM THE PACK Keith downloaded
// (221 nodes under WBA_ChristmasPack_GRP: WBA_Characters_GRP with Santa, Elf, Reindeer, Gingerbread, Snowman; WBA_Tree_GRP; WBA_Sleigh_GRP; WBA_Train_GRP; WBA_Gifts_GRP with three
// GiftBags, five GiftBoxes and the GiftSack; WBA_Decorations_GRP), and the rules are written so they also work on a re-export that renames things a little:
//   a CONTAINER (a name ending _GRP, or saying group) is never a part: it is searched inside -- else "WBA_Gifts_GRP" would be one present of nine models;
//   a name saying train, track, ornament or decoration is SKIPPED with all under it -- else the train's "GiftCart" is a present and "SantaOrnament" is Santa;
//   the GiftSack is the sleigh's sack (its own role, before gift), and the presents are the gift BOXES (a bag does not drop like a box).
// Only the TOPMOST matching node counts (a part under a matched node is part of it). A role the pack does not name keeps the page's drawn stand-in, and the page says which roles it found.
//
// The pure half (classify, topLevel, fitScale) runs anywhere and is gated by render/xmasPack-selfcheck.mjs; loadPack and fitted are the browser half, gated through the page by
// tools/ship/sleighPage-selfcheck.mjs with a generated fixture pack.
"use strict";

export const PACK = Object.freeze({
    title: "Stylized Christmas Pack", author: "WillowBoxArt", url: "https://sketchfab.com/3d-models/stylized-christmas-pack-ea57b1cc9a1644229d2b1aef1901ca3a",
    licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
});
/** Where sleigh.html looks, in order: the name the README asks for, then the names a Sketchfab GLB download is usually given. */
export const PACK_FILES = Object.freeze(["/GPU_Assets/xmas/christmas-pack.glb", "/GPU_Assets/xmas/stylized_christmas_pack.glb", "/GPU_Assets/xmas/scene.glb"]);
/** The roles, in precedence order, and the size each is fitted to (its largest dimension, metres). */
export const ROLES = Object.freeze([
    Object.freeze({ role: "sleigh", re: /sleigh|sled/i, size: 4.5 }),
    Object.freeze({ role: "reindeer", re: /reindeer|deer|rudolph/i, size: 2.2 }),
    Object.freeze({ role: "santa", re: /santa|claus/i, size: 1.8, face: "z" }),
    Object.freeze({ role: "snowman", re: /snow.?man/i, size: 2.2, face: "z" }),
    Object.freeze({ role: "tree", re: /tree|pine|fir\b/i, size: 7 }),
    Object.freeze({ role: "sack", re: /sack/i, size: 1.6 }),
    Object.freeze({ role: "gift", re: /gift.?box|present|parcel/i, size: 1.2 }),
]);
export const CONTAINER = /_grp$|group/i, SKIP = /train|track|ornament|decoration/i;
export const MAX_TRIANGLES = 600000;   // the pack is about 293,000 for all 42 models; a file over this is refused as not the pack

/** The role a node name plays, or null: the FIRST role in ROLES whose pattern matches. */
export function classify(name) {
    if (typeof name !== "string" || !name) return null;
    const r = ROLES.find((x) => x.re.test(name));
    return r ? r.role : null;
}

/**
 * The topmost node for each role in a tree of { name, children } (a three.js Object3D is one): { sleigh: [nodes], reindeer: [...], ... }. A node under a node that already matched is part of
 * it and is not visited. Children are visited in order, so the result is the same for the same file.
 */
export function topLevel(root) {
    const out = Object.fromEntries(ROLES.map((r) => [r.role, []]));
    const visit = (n) => {
        const name = typeof n.name === "string" ? n.name : "";
        if (n !== root && SKIP.test(name)) return;
        const role = n !== root && !CONTAINER.test(name) ? classify(name) : null;
        if (role) { out[role].push(n); return; }
        for (const c of n.children || []) visit(c);
    };
    visit(root);
    return out;
}

/** The uniform scale that makes a box of `size` [x, y, z] have `target` as its largest dimension (1 for an empty box). */
export function fitScale(size, target) {
    const m = Math.max(...size.map((v) => Math.abs(v)));
    return m > 1e-9 ? target / m : 1;
}

/** The attribution line the page shows while any of the pack is on screen. */
export const attribution = () => `${PACK.title} by ${PACK.author}, ${PACK.licence}`;

// ---- the browser half -----------------------------------------------------------------------------------------------------------------------------------------------------------------------

/** A clone of `node` scaled so its largest dimension is the role's size, centred on its footprint, standing on y = 0, facing +X (see the rule inside; flip: -X instead). */
export function fitted(THREE, node, role, { flip = false } = {}) {
    const spec = ROLES.find((r) => r.role === role);
    // the node's WORLD orientation and scale, not its local ones: a Sketchfab file turns its Z-up export upright on a node far above the part, and a clone of the part alone would lie on its side
    node.updateWorldMatrix(true, false);
    const c = node.clone(true), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    node.matrixWorld.decompose(new THREE.Vector3(), q, sc); c.position.set(0, 0, 0); c.quaternion.copy(q); c.scale.copy(sc); c.updateMatrixWorld(true);
    const inner = new THREE.Group(); inner.add(c);
    let box = new THREE.Box3().setFromObject(inner), size = box.getSize(new THREE.Vector3());
    // A VEHICLE OR AN ANIMAL is longest nose to tail, so its long side is turned to +X; A FIGURE (face: "z") is wider than it is deep, so it keeps the glTF forward, +Z, turned to +X.
    // Seen in the pack (sleigh.html, side view, 2026-12-08): the sleigh and the reindeer face the way they fly by the first rule; Santa, by that rule, faced the camera.
    if (spec.face === "z") inner.rotation.y = Math.PI / 2; else if (size.z > size.x) inner.rotation.y = Math.PI / 2;
    if (flip) inner.rotation.y += Math.PI;
    inner.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(inner); size = box.getSize(new THREE.Vector3());
    const k = fitScale([size.x, size.y, size.z], spec.size), ctr = box.getCenter(new THREE.Vector3());
    inner.scale.setScalar(k); inner.position.set(-ctr.x * k, -box.min.y * k, -ctr.z * k);
    const out = new THREE.Group(); out.add(inner); out.userData.role = role; out.userData.source = node.name;
    return out;
}

/** Load a pack from a url or an ArrayBuffer: { gltf, roles (topLevel of its scene), names: { role: [node names] }, triangles }. Throws on a file over MAX_TRIANGLES. */
export async function loadPack(source) {
    const [{ parseGlb }, { GLTFLoader }] = await Promise.all([import("/gpu/gltfDraco.js"), import("/vendor/three/jsm/loaders/GLTFLoader.js")]);
    let buf = source;
    if (typeof source === "string") { const r = await fetch(source); if (!r.ok) throw new Error(`HTTP ${r.status}`); buf = await r.arrayBuffer(); }
    const gltf = await parseGlb(buf, GLTFLoader);
    let triangles = 0;
    gltf.scene.traverse((o) => { if (o.isMesh && o.geometry) { const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    if (triangles > MAX_TRIANGLES) throw new Error(`${triangles} triangles is over ${MAX_TRIANGLES}: not the pack`);
    const roles = topLevel(gltf.scene);
    return { gltf, roles, names: Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, v.map((n) => n.name)])), triangles };
}

export function reportLines() {
    return [`xmasPack: ${attribution()} -- downloaded by you into GPU_Assets/xmas/, read by node name into ${ROLES.map((r) => r.role).join(", ")}`];
}
