// FILE: render/spriteStack.mjs
// VERSION: v1 -- Round C, registered in docs/sprite-stacking.md before this file existed
//
// SPRITE STACKING, THE DATA AND THE REFERENCE: a voxel model cut into horizontal slices, an atlas of those
// slices, a CPU raster of the stack (the reference a GPU render is compared with), and a ground-truth raster of
// the SAME voxels (a ray walked through the grid) so the two can be compared and the stack's gaps counted.
//
// The input is what ui/assetVoxelizer.js already writes: toJSON() = { dims, voxelSize, origin, voxels: [x,y,z,r,g,b,liquid] }
// with y up and r,g,b in 0..255. NOTHING here voxelises: a second voxeliser would be a second thing to be wrong.
// ply2d (danielwh2/ply2d, MIT) is the idea this round took, not code: it is not vendored, copied or run.
//
// No three, no GL, no DOM in this file, so every row of tools/ship/spriteStack-selfcheck.mjs runs in node. The
// three.js side is render/spriteStackThree.js; both read STACK_VERT and STACK_FRAG from here so the shader text a
// gate looks at is the shader text a page runs.
//
// THE VIEW (frozen in docs/sprite-stacking.md section 2). A point of the stack in its yawed frame is (x', y, z'),
// y up. A pixel is  sx = k * x' + ox,   sy = k * (tilt * z' - lift * y) + oy,  sy growing DOWN the image.
// The view ray through a pixel moves along (0, tilt, lift) in (x', y, z'); "nearer the camera" is the larger
// closeness = tilt * y + lift * z'. LEAN = lift / tilt: the cells a ray advances horizontally per layer it descends.
// Slice i is the quad at height y = i over the layer's footprint; a layer's voxels are the texels of its tile.
//
// THE TURNTABLE. The stack turns about the centre of its footprint. The footprint is the voxel dims PADDED UP TO
// EVEN (foot), so the centre is a texel corner, and k * (foot / 2) is a whole number of pixels: at a quarter turn
// every texel edge then lands on a pixel edge, which is what lets a GPU render equal this file's raster byte for
// byte. The padding is empty texels; it adds no voxel and no quad.
"use strict";

/** Pixels per texel across, how much of a texel's depth shows, how many texel-heights one layer is raised. */
export const VIEWS = Object.freeze({
    V1: Object.freeze({ k: 3, tilt: 1, lift: 1 }),      // lean 1
    V2: Object.freeze({ k: 4, tilt: 0.5, lift: 0.5 }),  // lean 1, a 2:1 look
    V3: Object.freeze({ k: 4, tilt: 1, lift: 0.5 }),    // lean 0.5
    V4: Object.freeze({ k: 4, tilt: 0.5, lift: 1 }),    // lean 2
    V5: Object.freeze({ k: 2, tilt: 1, lift: 1 }),      // lean 1, the cost rows' view (smaller texels, so more stacks fit a window)
    TOP: Object.freeze({ k: 4, tilt: 1, lift: 0 }),     // lean 0: looking straight down
});

/** The cells a view ray advances horizontally per layer it descends. */
export const leanOf = (view) => view.lift / view.tilt;

/** Cosine and sine of a yaw in degrees, EXACT at multiples of 90 (JS Math.cos(PI/2) is 6e-17, which is not 0 pixels). */
export function quarterTurn(yawDeg) {
    const q = ((yawDeg % 360) + 360) % 360;
    if (q === 0) return { c: 1, s: 0 };
    if (q === 90) return { c: 0, s: 1 };
    if (q === 180) return { c: -1, s: 0 };
    if (q === 270) return { c: 0, s: -1 };
    const r = (q * Math.PI) / 180;
    return { c: Math.cos(r), s: Math.sin(r) };
}

/**
 * The voxel list as a solid-or-not grid with the colour packed, and the padded footprint the turntable uses.
 * Index is (x * DY + y) * DZ + z, the voxeliser's own.
 */
export function gridOf(json) {
    const [DX, DY, DZ] = json.dims;
    const N = DX * DY * DZ;
    const solid = new Uint8Array(N), rgb = new Uint32Array(N);
    for (const v of json.voxels) {
        const id = (v[0] * DY + v[1]) * DZ + v[2];
        solid[id] = 1; rgb[id] = ((v[3] & 255) << 16) | ((v[4] & 255) << 8) | (v[5] & 255);
    }
    return { dims: [DX, DY, DZ], foot: [DX + (DX & 1), DZ + (DZ & 1)], solid, rgb };
}

/**
 * Cut the voxels into slices. One TILE per non-empty layer (foot[0] x foot[1] RGBA texels in an atlas), and
 * `sub` slices per layer at y = layer + phase + j / sub, all reading the layer's tile. `phase` (default 0, the registered
 * convention: slice i at the layer's bottom face) moves the planes up inside the layer; it was added AFTER the registered G read, for a
 * diagnostic that is labelled as unregistered where it is printed. alpha is 255 where a voxel is, else 0.
 * Liquid voxels are drawn as solid texels: the stack is alpha-TESTED, there is no blending to give them.
 */
export function stackFromVoxels(json, { sub = 1, phase = 0 } = {}) {
    if (!(sub >= 1) || sub !== Math.floor(sub)) throw new Error("sub must be a whole number of slices per layer, at least 1");
    if (!(phase >= 0 && phase <= 1)) throw new Error("phase must be between 0 and 1: where in its layer the first slice sits (0 = the layer's bottom face, 1 = its top face)");
    const [DX, DY, DZ] = json.dims;
    const FX = DX + (DX & 1), FZ = DZ + (DZ & 1);
    const byLayer = new Map();
    for (const v of json.voxels) { let a = byLayer.get(v[1]); if (!a) byLayer.set(v[1], a = []); a.push(v); }
    const layers = [...byLayer.keys()].sort((a, b) => a - b);
    const tiles = layers.length;
    const cols = Math.max(1, Math.ceil(Math.sqrt(tiles))), rows = Math.max(1, Math.ceil(tiles / cols));
    const width = cols * FX, height = rows * FZ;
    const data = new Uint8Array(width * height * 4);
    const slices = [];
    let texels = 0;
    layers.forEach((layer, tile) => {
        const tc = tile % cols, tr = Math.floor(tile / cols);
        for (const v of byLayer.get(layer)) {
            const o = ((tr * FZ + v[2]) * width + tc * FX + v[0]) * 4;
            data[o] = v[3]; data[o + 1] = v[4]; data[o + 2] = v[5]; data[o + 3] = 255; texels++;
        }
        for (let j = 0; j < sub; j++) slices.push({ y: layer + phase + j / sub, tile, layer });
    });
    const top = slices.length ? slices[slices.length - 1].y : 0, bottom = slices.length ? slices[0].y : 0;
    return { dims: [DX, DY, DZ], foot: [FX, FZ], sub, tiles, slices, top, bottom, texels, atlas: { width, height, cols, rows, data } };
}

/** The alpha of one texel of one tile (0 outside the footprint). */
export function texelAlpha(stack, tile, tx, tz) {
    const [FX, FZ] = stack.foot;
    if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) return 0;
    const a = stack.atlas, tc = tile % a.cols, tr = Math.floor(tile / a.cols);
    return a.data[((tr * FZ + tz) * a.width + tc * FX + tx) * 4 + 3];
}

/** Radius of the disc a turning footprint stays inside, in texels. */
export const discRadius = (stack) => Math.hypot(stack.foot[0], stack.foot[1]) / 2;

/**
 * A frame (an integer pixel size and an integer origin) that holds the stack at every yaw, for objects at world
 * (x, z) in texel units. ox and oy are whole numbers: that is what the exactness rests on.
 */
export function frameFor(stack, view, objects = [{ x: 0, z: 0, yaw: 0 }]) {
    const { k, tilt, lift } = view, R = discRadius(stack);
    let minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
    for (const o of objects) {
        minSx = Math.min(minSx, k * (o.x - R)); maxSx = Math.max(maxSx, k * (o.x + R));
        minSy = Math.min(minSy, k * (tilt * (o.z - R) - lift * (stack.top + 1))); maxSy = Math.max(maxSy, k * (tilt * (o.z + R) - lift * stack.bottom));
    }
    const ox = -Math.floor(minSx), oy = -Math.floor(minSy);
    return { width: Math.ceil(maxSx) + ox, height: Math.ceil(maxSy) + oy, ox, oy };
}

/**
 * True if the stack's whole picture (its turning disc, raised by its height) lies outside the frame: no pixel of it can be drawn. The frame is { width, height, ox, oy }
 * as frameFor gives it. (Round F: the world can be bigger than the window, and the depth range must not stretch to cover what is never drawn.)
 */
export function outsideFrame(o, stack, view, frame) {
    const { k, tilt, lift } = view, R = discRadius(stack), ox = frame.ox || 0, oy = frame.oy || 0;
    const sxMin = k * (o.x - R) + ox, sxMax = k * (o.x + R) + ox;
    const syMin = k * (tilt * (o.z - R) - lift * (stack.top + 1)) + oy, syMax = k * (tilt * (o.z + R) - lift * stack.bottom) + oy;
    return sxMax <= 0 || sxMin >= frame.width || syMax <= 0 || syMin >= frame.height;
}

/**
 * The closeness range the depth buffer is fed from, with a margin so no slice sits on the clip boundary.
 * *** ROUND F: WITH A FRAME, ONLY THE STACKS THAT CAN REACH IT COUNT. *** The range used to cover every object, so a world 5000 texels deep spread a 24-bit depth buffer over 5119 units
 * (0.0003 of a texel a step) and 62 of 896,012 pixels of an unchanged window came out different from the 1000-stack frame's (the scale gate's S2, SwiftShader, 24 depth bits; forcing the
 * 1000-stack range on the 30000-stack draw made the frames byte-identical). A stack wholly outside the frame draws nothing, so it no longer widens the range; if none can reach the
 * frame the range covers them all, as before. Called without a frame it is unchanged.
 */
export function depthRange(stack, view, objects = [{ x: 0, z: 0, yaw: 0 }], frame = null) {
    const R = discRadius(stack), seen = frame ? objects.filter((o) => !outsideFrame(o, stack, view, frame)) : objects, use = seen.length ? seen : objects;
    let minZ = Infinity, maxZ = -Infinity;
    for (const o of use) { minZ = Math.min(minZ, o.z - R); maxZ = Math.max(maxZ, o.z + R); }
    const a = view.tilt * stack.bottom + view.lift * minZ, b = view.tilt * stack.top + view.lift * maxZ;
    return { min: Math.min(a, b) - 1, max: Math.max(a, b) + 1 };
}

/**
 * The reference raster of the stack: for every pixel centre, every slice of every object, the texel the pixel's ray
 * crosses on that slice's plane, alpha-tested, the NEAREST hit (largest closeness) winning. RGBA, row 0 at the top.
 * Uncovered pixels are 0,0,0,0.
 */
export function cpuRaster(stack, view, objects, frame) {
    const { k, tilt, lift } = view, { width: W, height: H, ox, oy } = frame;
    const [FX, FZ] = stack.foot, data = new Uint8Array(W * H * 4);
    const turns = objects.map((o) => quarterTurn(o.yaw));
    const atlas = stack.atlas;
    for (let py = 0; py < H; py++) {
        const v = py + 0.5 - oy;
        for (let px = 0; px < W; px++) {
            const u = px + 0.5 - ox;
            let best = -Infinity, bo = -1;
            for (let oi = 0; oi < objects.length; oi++) {
                const o = objects[oi], { c, s } = turns[oi];
                const xr = u / k - o.x;
                for (let si = stack.slices.length - 1; si >= 0; si--) {
                    const sl = stack.slices[si];
                    const zp = (v / k + lift * sl.y) / tilt;            // z' in the world, on this slice's plane
                    const zr = zp - o.z;
                    const tx = Math.floor(c * xr + s * zr + FX / 2), tz = Math.floor(-s * xr + c * zr + FZ / 2);
                    if (tx < 0 || tz < 0 || tx >= FX || tz >= FZ) continue;
                    const tc = sl.tile % atlas.cols, tr = Math.floor(sl.tile / atlas.cols);
                    const a = ((tr * FZ + tz) * atlas.width + tc * FX + tx) * 4;
                    if (atlas.data[a + 3] === 0) continue;
                    const close = tilt * sl.y + lift * zp;
                    if (close > best) { best = close; bo = a; }
                    break;                                              // slices run bottom-up: the first hit from the top is this object's nearest
                }
            }
            if (bo >= 0) { const d = (py * W + px) * 4; data[d] = atlas.data[bo]; data[d + 1] = atlas.data[bo + 1]; data[d + 2] = atlas.data[bo + 2]; data[d + 3] = 255; }
        }
    }
    return { width: W, height: H, data };
}

/**
 * The ground truth: the same pixel centres, the same yaw, but a ray walked through the voxel CELLS (every cell
 * between the planes, not just the plane crossings). One object at the origin. The nearest solid cell's colour.
 */
export function voxelRaster(grid, view, yawDeg, frame) {
    const { k, tilt, lift } = view, lean = lift / tilt, { width: W, height: H, ox, oy } = frame;
    const [DX, DY, DZ] = grid.dims, [FX, FZ] = grid.foot, { c, s } = quarterTurn(yawDeg);
    const data = new Uint8Array(W * H * 4);
    const ys = [];
    for (let py = 0; py < H; py++) {
        const v = py + 0.5 - oy, zr0 = v / (k * tilt);
        for (let px = 0; px < W; px++) {
            const xr = (px + 0.5 - ox) / k;
            const X0 = FX / 2 + c * xr + s * zr0, dX = s * lean;
            const Z0 = FZ / 2 - s * xr + c * zr0, dZ = c * lean;
            // the y interval where the ray is inside [0,DX) x [0,DY] x [0,DZ)
            let lo = 0, hi = DY;
            const clip = (p0, dp, n) => {
                if (dp === 0) { if (p0 < 0 || p0 >= n) { lo = 1; hi = 0; } return; }
                let a = (0 - p0) / dp, b = (n - p0) / dp; if (a > b) { const t = a; a = b; b = t; }
                if (a > lo) lo = a; if (b < hi) hi = b;
            };
            clip(X0, dX, DX); clip(Z0, dZ, DZ);
            if (!(hi > lo)) continue;
            // every y where the ray changes cell, then the cell at the middle of each stretch, nearest (largest y) first
            ys.length = 0; ys.push(lo, hi);
            for (let i = Math.ceil(lo); i <= hi; i++) if (i > lo && i < hi) ys.push(i);
            if (dX !== 0) { const a0 = Math.min(X0 + dX * lo, X0 + dX * hi), a1 = Math.max(X0 + dX * lo, X0 + dX * hi); for (let g = Math.ceil(a0); g <= a1; g++) { const y = (g - X0) / dX; if (y > lo && y < hi) ys.push(y); } }
            if (dZ !== 0) { const a0 = Math.min(Z0 + dZ * lo, Z0 + dZ * hi), a1 = Math.max(Z0 + dZ * lo, Z0 + dZ * hi); for (let g = Math.ceil(a0); g <= a1; g++) { const y = (g - Z0) / dZ; if (y > lo && y < hi) ys.push(y); } }
            ys.sort((a, b) => b - a);
            for (let i = 0; i + 1 < ys.length; i++) {
                const ym = (ys[i] + ys[i + 1]) / 2;
                const cx = Math.floor(X0 + dX * ym), cy = Math.floor(ym), cz = Math.floor(Z0 + dZ * ym);
                if (cx < 0 || cz < 0 || cx >= DX || cz >= DZ || cy < 0 || cy >= DY) continue;
                const id = (cx * DY + cy) * DZ + cz;
                if (!grid.solid[id]) continue;
                const col = grid.rgb[id], d = (py * W + px) * 4;
                data[d] = (col >> 16) & 255; data[d + 1] = (col >> 8) & 255; data[d + 2] = col & 255; data[d + 3] = 255;
                break;
            }
        }
    }
    return { width: W, height: H, data };
}

/** Compare two rasters of one size: which of the true model's covered pixels the stack missed, which it added, which colours differ. */
export function gapReport(stackImg, trueImg) {
    if (stackImg.width !== trueImg.width || stackImg.height !== trueImg.height) throw new Error("rasters differ in size");
    let covered = 0, miss = 0, extra = 0, colour = 0, both = 0, firstMiss = null;
    const n = stackImg.width * stackImg.height;
    for (let i = 0; i < n; i++) {
        const sa = stackImg.data[i * 4 + 3] !== 0, ta = trueImg.data[i * 4 + 3] !== 0;
        if (ta) covered++;
        if (ta && !sa) { miss++; if (!firstMiss) firstMiss = { x: i % stackImg.width, y: Math.floor(i / stackImg.width) }; }
        else if (sa && !ta) extra++;
        else if (sa && ta) { both++; for (let c = 0; c < 3; c++) if (stackImg.data[i * 4 + c] !== trueImg.data[i * 4 + c]) { colour++; break; } }
    }
    return { covered, miss, extra, colour, both, missFraction: covered ? miss / covered : 0, firstMiss };
}

/** Byte-for-byte difference of two RGBA rasters: how many pixels differ, the first one, and how many of the covered pixels that is. */
export function rasterDiff(a, b) {
    if (a.width !== b.width || a.height !== b.height) throw new Error("rasters differ in size");
    let differ = 0, covered = 0, first = null;
    const n = a.width * a.height;
    for (let i = 0; i < n; i++) {
        const o = i * 4;
        if (a.data[o + 3] !== 0 || b.data[o + 3] !== 0) covered++;
        if (a.data[o] !== b.data[o] || a.data[o + 1] !== b.data[o + 1] || a.data[o + 2] !== b.data[o + 2] || a.data[o + 3] !== b.data[o + 3]) {
            differ++;
            if (!first) first = { x: i % a.width, y: Math.floor(i / a.width), a: [...a.data.subarray(o, o + 4)], b: [...b.data.subarray(o, o + 4)] };
        }
    }
    return { differ, covered, fraction: covered ? differ / covered : 0, first };
}

/**
 * Objects laid on a grid that fills a window, for the cost rows: the frame is the window (origin 0,0), positions in
 * texel units, a different quarter-or-odd yaw each. `fill` is the sum of the stacks' bounding-disc areas over the window's.
 */
export function layoutGrid(count, stack, view, width, height) {
    const cols = Math.max(1, Math.ceil(Math.sqrt(count * width / height))), rows = Math.max(1, Math.ceil(count / cols));
    const cw = width / cols, ch = height / rows, objects = [];
    for (let i = 0; i < count; i++) {
        const col = i % cols, row = Math.floor(i / cols);
        objects.push({ x: ((col + 0.5) * cw) / view.k, z: ((row + 0.5) * ch) / (view.k * view.tilt), yaw: (i * 37) % 360 });
    }
    return { objects, frame: { width, height, ox: 0, oy: 0 } };
}

/**
 * Six stacks on a 3 x 2 grid of `spacing`-texel cells at quarter-turn yaws (0, 90, 180, 270, 0, 90). Their FOOTPRINTS are disjoint in the
 * world (a 24 x 18 footprint fits a 26 x 26 cell at any quarter turn, so no two slices share a plane's point) but their PICTURES overlap on
 * screen, because a stack's raised top reaches into the cell behind it: which is what makes "the order of the list changes nothing" a test
 * of the depth buffer and not a test of nothing touching.
 */
export function sixOverlapping(spacing = 26) {
    const out = [];
    for (let i = 0; i < 6; i++) out.push({ x: (i % 3) * spacing, z: Math.floor(i / 3) * spacing, yaw: (i * 90) % 360 });
    return out;
}

/** What a draw of `stacks` stacks asks of the GPU: quads, triangles, and the pixel area the quads cover against the window's. */
export function stackCost(stack, view, stacks, width, height) {
    const quads = stacks * stack.slices.length, [FX, FZ] = stack.foot;
    const quadPx = FX * FZ * view.k * view.k * view.tilt;      // a quad's projected area, in pixels
    return { quads, triangles: quads * 2, quadPixels: quads * quadPx, overdraw: (quads * quadPx) / (width * height) };
}

// ------------------------------------------------------------------------------------------------------------
// THE SHADERS. three's ShaderMaterial prepends the version line, the precision and the texture2D / gl_FragColor
// mapping, so this is GLSL ES 1.00 spelling that three lifts to 3.00. No camera matrix is read: the view above IS
// the camera, and uView/uOrigin/uFrame are its numbers.
// ------------------------------------------------------------------------------------------------------------
export const STACK_VERT = `
uniform vec2 uFoot;        // padded footprint in texels
uniform vec3 uView;        // k, tilt, lift
uniform vec2 uOrigin;      // pixel position of the world origin
uniform vec2 uFrame;       // frame width, height in pixels
uniform vec2 uDepth;       // closeness range
uniform vec3 uAtlas;       // tile columns, atlas width, atlas height
attribute vec4 aSlice;     // tile, y, world x, world z
attribute vec2 aTurn;      // cos, sin of the stack's yaw
varying vec2 vUv;
void main() {
    vec2 local = position.xz * uFoot;
    vec2 d = local - 0.5 * uFoot;
    float xp = aTurn.x * d.x - aTurn.y * d.y + aSlice.z;
    float zp = aTurn.y * d.x + aTurn.x * d.y + aSlice.w;
    float y = aSlice.y;
    float sx = uView.x * xp + uOrigin.x;
    float sy = uView.x * (uView.y * zp - uView.z * y) + uOrigin.y;
    float close = uView.y * y + uView.z * zp;
    float t = (close - uDepth.x) / (uDepth.y - uDepth.x);
    gl_Position = vec4(sx / uFrame.x * 2.0 - 1.0, 1.0 - sy / uFrame.y * 2.0, 1.0 - 2.0 * t, 1.0);
    float col = mod(aSlice.x, uAtlas.x), row = floor(aSlice.x / uAtlas.x);
    vUv = (vec2(col, row) * uFoot + local) / uAtlas.yz;
}
`;

export const STACK_FRAG = `
uniform sampler2D uTiles;
varying vec2 vUv;
void main() {
    vec4 c = texture2D(uTiles, vUv);
    if (c.a < 0.5) discard;
    gl_FragColor = vec4(c.rgb, 1.0);
}
`;
