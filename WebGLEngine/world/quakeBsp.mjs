// WebGLEngine/world/quakeBsp.mjs -- 2026-12-28 -- A LEVEL FOR QUAKE, MADE OF BLOCKS: from which cells of a box are solid to the .bsp file the game opens (version 29, as id's own).
//
// Keith: "Let's do 2 through 5" (your scanned room as a Quake level). world/roomLevel.mjs says what is solid, how it looks and what stands in it. No code of id's or of any level compiler is in here; the file's form is public.
//   bspOf({ nx, ny, nz, solid, paint, entities, palette, unit }) -> { file: ArrayBuffer, atlas: [{ w, h, rgba }], stats }
// Cells are UNIT of the game's units a side; solid[x + nx * (y + ny * z)], z up; the floor is at 0 and the middle at 0 0. Whatever is outside the box is solid.
// HOW IT IS CUT: whatever is not all one thing is cut in two at the plane where most changes from solid to empty, until every piece is one thing. Every wall lies on such a plane, so none is ever cut through. The two other trees are for whoever has
// a body: the game asks them whether his middle may be somewhere, so in them every block is thicker by half his size.
// WHAT IS SEEN: the walls are put together into rectangles, each painted by paint(x, y, z) into a picture of its own on a shared sheet. To the game the light is the same everywhere: what there is of light and shadow is in the pictures (world/roomLevel.mjs). Everything is told to be visible from
// everywhere, which a room is, and the rectangles hang on few leaves, so that WebQuake draws them in few goes. Pure. Gate: tools/ship/quakeRoom-selfcheck.mjs.
"use strict";
export const UNIT = 16, DOT = 4, SHEET = 256, HIGH = 8;   // a cell; how many units a dot of the pictures is wide; dots a side of a sheet; how finely a body's height is told. With unit: 8 cells and dots are half as large
const LONG = 32, GROUP = 512, LIT = 128, LUMPS = 15, ORDER = ["entities", "planes", "textures", "vertexes", "visibility", "nodes", "texinfo", "faces", "lighting", "clipnodes", "leafs", "marksurfaces", "edges", "surfedges", "models"];
export const BODIES = Object.freeze([{ side: 1, down: 4, up: 3 }, { side: 2, down: 8, up: 3 }]);   // a player (32 wide, 24 below his middle and 32 above), and something big (64, 24, 64): in cells of UNIT to the side and in HIGH up and down

/** Where the middle of a body may be, with every wall about it solid: cells as before, but HIGH high. pad cells of stone round it. */
export function bodyGrid({ nx, ny, nz, solid, unit = UNIT }, body) {
    const { down, up } = body, side = body.side * UNIT / unit, per = unit / HIGH, X = nx + 2, Y = ny + 2, Z = per * (nz + 2), out = new Uint8Array(X * Y * Z), at = (x, y, z) => x + X * (y + Y * z); let now = out;
    for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const k = Math.floor(z / per) - 1; now[at(x, y, z)] = x && y && x <= nx && y <= ny && k >= 0 && k < nz ? solid[x - 1 + nx * (y - 1 + ny * k)] : 1; }
    // a wall is felt so many cells before it: one way at a time
    const spread = (n, step, starts, before, after) => { const old = now; now = new Uint8Array(old.length); for (const s of starts) { let last = -1e9; for (let i = 0; i < n; i++) { if (old[s + i * step]) last = i; if (i - last <= after) now[s + i * step] = 1; } last = 1e9; for (let i = n - 1; i >= 0; i--) { if (old[s + i * step]) last = i; if (last - i <= before) now[s + i * step] = 1; } } };
    const rows = (A, B, f) => { const r = []; for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) r.push(f(a, b)); return r; };
    spread(X, 1, rows(Y, Z, (y, z) => at(0, y, z)), side, side); spread(Y, X, rows(X, Z, (x, z) => at(x, 0, z)), side, side); spread(Z, X * Y, rows(X, Y, (x, y) => at(x, y, 0)), down, up);
    return { X, Y, Z, per, solid: now, step: [unit, unit, HIGH] };
}
const padded = ({ nx, ny, nz, solid, unit }) => { const X = nx + 2, Y = ny + 2, Z = nz + 2, s = new Uint8Array(X * Y * Z).fill(1); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) s[x + 1 + X * (y + 1 + Y * (z + 1))] = solid[x + nx * (y + ny * z)]; return { X, Y, Z, solid: s, step: [unit, unit, unit] }; };

/** Sums over any box of cells at once. */
function sums(X, Y, Z, f) {
    const A = X + 1, B = Y + 1, s = new Int32Array(A * B * (Z + 1)), i = (x, y, z) => x + A * (y + B * z);
    for (let z = 1; z <= Z; z++) for (let y = 1; y <= Y; y++) { let row = 0; for (let x = 1; x <= X; x++) { row += f(x - 1, y - 1, z - 1); s[i(x, y, z)] = row + s[i(x, y - 1, z)] + s[i(x, y, z - 1)] - s[i(x, y - 1, z - 1)]; } }
    return (x0, y0, z0, x1, y1, z1) => s[i(x1, y1, z1)] - s[i(x0, y1, z1)] - s[i(x1, y0, z1)] - s[i(x1, y1, z0)] + s[i(x0, y0, z1)] + s[i(x0, y1, z0)] + s[i(x1, y0, z0)] - s[i(x0, y0, z0)];
}
/** Cuts a grid into pieces of one kind. node(axis, at, box) is told of a cut and gives it a number, leaf(solid, box) of a piece; join(n, front, back) once both halves are done. Returns what the whole became. */
export function cut({ X, Y, Z, solid }, { node, leaf, join }) {
    const S = (x, y, z) => solid[x + X * (y + Y * z)], full = sums(X, Y, Z, S), change = [sums(X, Y, Z, (x, y, z) => (x && S(x, y, z) !== S(x - 1, y, z) ? 1 : 0)), sums(X, Y, Z, (x, y, z) => (y && S(x, y, z) !== S(x, y - 1, z) ? 1 : 0)), sums(X, Y, Z, (x, y, z) => (z && S(x, y, z) !== S(x, y, z - 1) ? 1 : 0))];
    const go = (b) => {
        const long = [b[3] - b[0], b[4] - b[1], b[5] - b[2]], all = long[0] * long[1] * long[2], n = full(...b); if (n === 0 || n === all) return leaf(n > 0, b);
        let best = -1, axis = 0, at = 0; for (let k = 0; k < 3; k++) for (let p = b[k] + 1; p < b[k + 3]; p++) { const c = [...b]; c[k] = p; c[k + 3] = p + 1; const t = change[k](...c); if (!t) continue; const score = t * long[k] / all + 0.35 * Math.min(p - b[k], b[k + 3] - p) / long[k]; if (score > best) { best = score; axis = k; at = p; } }
        const me = node(axis, at, b), front = [...b], back = [...b]; front[axis] = at; back[axis + 3] = at; const f = go(front); join(me, f, go(back)); return me;
    }; return go([0, 0, 0, X, Y, Z]);
}

/** Rectangles that cover the marked cells of a sheet W by H, none longer than LONG. mark: 0 is nothing, and one rectangle has one mark. */
export function tiles(W, H, mark) {
    const out = [], used = new Uint8Array(W * H); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const m = mark(u, v); if (!m || used[u + W * v]) continue; let w = 1, h = 1; while (u + w < W && w < LONG && !used[u + w + W * v] && mark(u + w, v) === m) w++;
        grow: while (v + h < H && h < LONG) { for (let i = 0; i < w; i++) if (used[u + i + W * (v + h)] || mark(u + i, v + h) !== m) break grow; h++; }
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[u + i + W * (v + j)] = 1; out.push({ u, v, w, h, m }); }
    return out;
}
/** Puts pictures of w by h dots on as few sheets as it easily can: gives each { sheet, x, y }. */
function lay(list) {
    const sheets = [], order = list.map((_, i) => i).sort((a, b) => list[a].group - list[b].group || list[b].h - list[a].h), out = []; for (const i of order) { const { w, h } = list[i]; let s = sheets[sheets.length - 1]; if (s && s.x + w > SHEET) { s.x = 0; s.y += s.row; s.row = 0; } if (!s || s.y + h > SHEET) sheets.push(s = { x: 0, y: 0, row: 0 }); out[i] = { sheet: sheets.length - 1, x: s.x, y: s.y }; s.x += w; s.row = Math.max(s.row, h); } return { places: out, sheets: sheets.length };
}

export function bspOf({ nx, ny, nz, solid, paint = () => [128, 128, 128], entities = "", palette = null, unit = UNIT }) {
    const dot = unit * DOT / UNIT, world = padded({ nx, ny, nz, solid, unit }), from = [-unit * (nx / 2 + 1), -unit * (ny / 2 + 1), -unit], planes = [], planeAt = new Map(), plane = (k, d) => { const key = k + ":" + d; if (!planeAt.has(key)) { planeAt.set(key, planes.length); planes.push([k, d]); } return planeAt.get(key); };
    const boxOf = (b, step) => [0, 1, 2, 3, 4, 5].map((i) => from[i % 3] + step[i % 3] * b[i]), S = (x, y, z) => world.solid[x + world.X * (y + world.Y * z)];
    // ---- what is seen, and the tree a point falls through
    const nodes = [], leafs = [{ solid: true, box: [0, 0, 0, 0, 0, 0], marks: [] }], faces = [];
    const root = cut(world, {
        node(axis, at, b) {
            const [U, V] = [[1, 2], [0, 2], [0, 1]][axis], first = faces.length, cell = (u, v, d) => { const c = [0, 0, 0]; c[axis] = at + d; c[U] = b[U] + u; c[V] = b[V] + v; return S(...c); }, d = from[axis] + unit * at;
            for (const t of tiles(b[U + 3] - b[U], b[V + 3] - b[V], (u, v) => { const back = cell(u, v, -1), front = cell(u, v, 0); return back === front ? 0 : back ? 1 : 2; })) { const lo = [0, 0, 0], hi = [0, 0, 0]; lo[axis] = hi[axis] = d; lo[U] = from[U] + unit * (b[U] + t.u); hi[U] = lo[U] + unit * t.w; lo[V] = from[V] + unit * (b[V] + t.v); hi[V] = lo[V] + unit * t.h; faces.push({ axis, U, V, lo, hi, side: t.m === 2 ? 1 : 0, plane: plane(axis, d) }); }
            nodes.push({ plane: plane(axis, d), box: boxOf(b, world.step), kids: null, first, count: faces.length - first }); return nodes.length - 1;
        },
        leaf(full, b) { if (full) return -1; leafs.push({ solid: false, box: boxOf(b, world.step), marks: [] }); return -leafs.length; }, join(n, f, k) { nodes[n].kids = [f, k]; },
    });
    if (root !== 0) throw new Error("there is no room in it"); const leafAt = (p) => { let n = 0; while (n >= 0) { const { plane: q, kids } = nodes[n], [k, d] = planes[q]; n = kids[p[k] >= d ? 0 : 1]; } return -1 - n; };
    // ---- the trees for bodies
    const clips = [], heads = BODIES.map((body) => { const g = bodyGrid({ nx, ny, nz, solid, unit }, body), start = clips.length; const r = cut(g, { node(axis, at) { clips.push({ plane: plane(axis, from[axis] + g.step[axis] * at), kids: null }); return clips.length - 1; }, leaf: (full) => (full ? -2 : -1), join(n, f, k) { clips[n].kids = [f, k]; } }); if (r < 0) { clips.push({ plane: 0, kids: [r, r] }); return clips.length - 1; } return start; });
    // ---- which leaf a rectangle hangs on, and where its picture is
    const chief = new Map(), pictures = faces.map((f) => { const mid = f.lo.map((x, i) => (x + f.hi[i]) / 2); mid[f.axis] += f.side ? -1 : 1; const at = leafAt(mid), l = leafs[at], key = [0, 1, 2].map((i) => Math.floor((l.box[i] + l.box[i + 3]) / 2 / GROUP)).join(); if (!chief.has(key)) chief.set(key, at); f.leaf = chief.get(key); const c = leafs[f.leaf].box; for (let i = 0; i < 3; i++) { c[i] = Math.min(c[i], f.lo[i]); c[i + 3] = Math.max(c[i + 3], f.hi[i]); } return { group: f.leaf, w: (f.hi[f.U] - f.lo[f.U]) / dot + 2, h: (f.hi[f.V] - f.lo[f.V]) / dot + 2 }; });
    faces.forEach((f, i) => leafs[f.leaf].marks.push(i)); const wide = (n) => { if (n < 0) return n === -1 ? null : leafs[-1 - n].box; const me = nodes[n]; for (const k of me.kids) { const b = wide(k); if (b) for (let i = 0; i < 3; i++) { me.box[i] = Math.min(me.box[i], b[i]); me.box[i + 3] = Math.max(me.box[i + 3], b[i + 3]); } } return me.box; }; wide(0);
    const { places, sheets } = lay(pictures), atlas = Array.from({ length: sheets }, () => ({ w: SHEET, h: SHEET, rgba: new Uint8Array(4 * SHEET * SHEET).fill(255) }));
    faces.forEach((f, i) => {   // a dot more all round, so that a neighbour on the sheet does not shine through
        const { sheet, x, y } = places[i], { w, h } = pictures[i], out = atlas[sheet].rgba, p = [0, 0, 0]; p[f.axis] = f.lo[f.axis]; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { p[f.U] = f.lo[f.U] + dot * (Math.max(1, Math.min(w - 2, u)) - 0.5); p[f.V] = f.lo[f.V] + dot * (Math.max(1, Math.min(h - 2, v)) - 0.5); const c = paint(p[0], p[1], p[2], f.axis, f.side ? -1 : 1), o = 4 * (x + u + SHEET * (y + v)); out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; }
    });
    // ---- the file
    if (faces.length > 16000 || nodes.length > 32000 || leafs.length > 32000 || clips.length > 32000 || planes.length > 65000) throw new Error("the room is too ragged for Quake");
    const bytes = (n) => { const b = new DataView(new ArrayBuffer(n)); let o = 0; return { b, i16(...v) { for (const x of v) { b.setInt16(o, x, true); o += 2; } return this; }, i32(...v) { for (const x of v) { b.setInt32(o, x, true); o += 4; } return this; }, f32(...v) { for (const x of v) { b.setFloat32(o, x, true); o += 4; } return this; }, u8(...v) { for (const x of v) b.setUint8(o++, x); return this; } }; }, lump = {};
    lump.entities = new TextEncoder().encode(entities + "\0"); lump.planes = bytes(20 * planes.length); for (const [k, d] of planes) lump.planes.f32(+(k === 0), +(k === 1), +(k === 2), d).i32(k);
    const verts = [], vertAt = new Map(), vert = (p) => { const key = p.join(); if (!vertAt.has(key)) { vertAt.set(key, verts.length); verts.push(p); } return vertAt.get(key); }, edges = [[0, 0]], rings = []; lump.texinfo = bytes(40 * faces.length); lump.faces = bytes(20 * faces.length);
    faces.forEach((f, i) => {
        const at = (u, v) => { const p = [...f.lo]; if (u) p[f.U] = f.hi[f.U]; if (v) p[f.V] = f.hi[f.V]; return vert(p); }, ring = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]; if ((f.axis === 1) === (f.side === 1)) ring.reverse();   // clockwise, for whoever stands before it
        lump.faces.i16(f.plane, f.side).i32(rings.length).i16(4, i).u8(0, 255, 255, 255).i32(1); ring.forEach((a, k) => { rings.push(edges.length); edges.push([a, ring[(k + 1) % 4]]); }); const s = [0, 0, 0], t = [0, 0, 0]; s[f.U] = t[f.V] = 1 / dot; lump.texinfo.f32(...s, places[i].x + 1 - f.lo[f.U] / dot, ...t, places[i].y + 1 - f.lo[f.V] / dot).i32(places[i].sheet, 0);
    });
    if (verts.length > 65000) throw new Error("the room is too ragged for Quake");
    lump.vertexes = bytes(12 * verts.length); for (const p of verts) lump.vertexes.f32(...p); lump.edges = bytes(4 * edges.length); for (const e of edges) lump.edges.i16(...e); lump.surfedges = bytes(4 * rings.length).i32(...[]); for (const r of rings) lump.surfedges.i32(r);
    lump.nodes = bytes(24 * nodes.length); for (const n of nodes) lump.nodes.i32(n.plane).i16(...n.kids, ...n.box, n.first, n.count); let mark = 0; lump.leafs = bytes(28 * leafs.length); lump.marksurfaces = bytes(2 * faces.length); for (const l of leafs) { lump.leafs.i32(l.solid ? -2 : -1, l.solid ? -1 : 0).i16(...l.box, mark, l.marks.length).u8(0, 0, 0, 0); lump.marksurfaces.i16(...l.marks); mark += l.marks.length; }
    lump.clipnodes = bytes(8 * clips.length); for (const c of clips) lump.clipnodes.i32(c.plane).i16(...c.kids); lump.visibility = new Uint8Array((leafs.length + 7 >> 3) + 1).fill(255); const most = (Math.ceil((LONG * UNIT / DOT + 2) / 16) + 2) ** 2; lump.lighting = new Uint8Array(most + 1).fill(LIT);   // from the second on: light at 0 is no light, for whoever stands on it
    const b = boxOf([1, 1, 1, nx + 1, ny + 1, nz + 1], world.step); lump.models = bytes(64).f32(...b, 0, 0, 0).i32(0, ...heads, 0, leafs.length - 1, 0, faces.length); lump.textures = picturesOf(atlas, palette);
    const parts = ORDER.map((k) => { const l = lump[k]; return l.b ? new Uint8Array(l.b.buffer) : l; }); let size = 4 + 8 * LUMPS; const at = parts.map((p) => { const o = size; size += (p.length + 3) & ~3; return o; }), file = new Uint8Array(size), head = new DataView(file.buffer); head.setInt32(0, 29, true); parts.forEach((p, i) => { head.setInt32(4 + 8 * i, at[i], true); head.setInt32(8 + 8 * i, p.length, true); file.set(p, at[i]); });
    return { file: file.buffer, atlas, stats: { faces: faces.length, nodes: nodes.length, leafs: leafs.length, clips: clips.length, planes: planes.length, sheets, bytes: size } };
}
/** The sheets as the game keeps pictures: a number for each dot, out of the 256 colours of the game that are not lamps (the last 32 are). palette: 768 bytes, or null: greys that only stand for them. */
function picturesOf(atlas, palette) {
    const near = new Map(), find = (r, g, b) => { if (!palette) return (r + g + b) / 48 | 0; const key = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3; if (near.has(key)) return near.get(key); let best = 0, d = 1e9; for (let i = 0; i < 224; i++) { const x = r - palette[3 * i], y = g - palette[3 * i + 1], z = b - palette[3 * i + 2], e = 2 * x * x + 4 * y * y + 3 * z * z; if (e < d) { d = e; best = i; } } near.set(key, best); return best; };
    const head = 4 + 4 * atlas.length, one = 40 + SHEET * SHEET * 85 / 64, out = new Uint8Array(head + one * atlas.length), v = new DataView(out.buffer); v.setInt32(0, atlas.length, true);
    atlas.forEach((a, i) => { const at = head + one * i; v.setInt32(4 + 4 * i, at, true); out.set(new TextEncoder().encode("room" + i), at); v.setInt32(at + 16, a.w, true); v.setInt32(at + 20, a.h, true); let o = 40; for (let m = 0; m < 4; m++) { v.setInt32(at + 24 + 4 * m, o, true); const k = 1 << m; for (let y = 0; y < a.h; y += k) for (let x = 0; x < a.w; x += k) { let r = 0, g = 0, b = 0; for (let j = 0; j < k; j++) for (let l = 0; l < k; l++) { const q = 4 * (x + l + a.w * (y + j)); r += a.rgba[q]; g += a.rgba[q + 1]; b += a.rgba[q + 2]; } out[at + o++] = find(r / k / k, g / k / k, b / k / k); } } });
    return out;
}
