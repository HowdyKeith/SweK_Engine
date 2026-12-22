// FILE: render/spriteStackModel.mjs
// VERSION: v1 -- Round C (docs/sprite-stacking.md)
//
// THE MODEL THE ROUND'S ROWS ARE READ ON: a three.js group (a red box body, four dark cylinder wheels, a blue sphere on top) of plain
// MeshStandardMaterial colours. voxelizeObject (ui/assetVoxelizer.js) turns it into voxels, so the stack is built from the engine's OWN
// voxeliser output. three is passed in, so this runs in node and in a page. At resolution 24 it voxelises to 24 x 18 x 17 with 3690 voxels.
"use strict";

export function demoGroup(THREE) {
    const g = new THREE.Group();
    const mk = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c })); m.position.set(x, y, z); g.add(m); return m; };
    mk(new THREE.BoxGeometry(2, 0.6, 1), 0xc03030, 0, 0.5, 0);
    for (const [x, z] of [[-0.6, 0.55], [0.6, 0.55], [-0.6, -0.55], [0.6, -0.55]]) mk(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 16), 0x202020, x, 0.35, z).rotation.x = Math.PI / 2;
    mk(new THREE.SphereGeometry(0.4, 12, 8), 0x3070d0, 0.1, 1.05, 0);
    return g;
}

/** The voxeliser's toJSON() for the demo group at the given resolution (voxelizeObject is passed in: this file imports nothing). */
export function demoVoxels(THREE, voxelizeObject, resolution = 24) {
    return voxelizeObject(THREE, demoGroup(THREE), { resolution, fill: true }).toJSON();
}
