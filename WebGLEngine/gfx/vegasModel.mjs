// WebGLEngine/gfx/vegasModel.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- READS THE MODELS OF FALLOUT: NEW VEGAS: a .nif into plain lists of points, and a .dds into plain pixels. Pure: no three.js, no network, no file.
//
// Keith: "would we be able to have a fallout new vegas model import and show in the avatar plaza?" The owner's own copy of the game gives the files (ai-bridge/vegasFiles.js); none of the game is in SweK.
// The layout of the blocks is written after niftools' public description (nif.xml, version 20.2.0.7 with stream 34 and below, which Fallout 3 and New Vegas have). WHAT IS READ: the tree of nodes, NiTriShape and NiTriStrips with their points, normals, places on
// the picture and colours, which picture lies on them, see-through, two-sided. WHAT IS NOT: movement, skeletons (a shape hung on one stands as it was modelled), particles, collisions, lights, shiny or bumpy surfaces.
// Everything is checked against the length of the file, so a broken file is an error with a sentence and never an endless loop. Gate: tools/ship/vegasModel-selfcheck.mjs, on files made in it. NOT TRIED: a file of the game itself.
"use strict";
/** One of the game's lengths in metres: 64 of them are a yard. */
export const UNIT = 0.9144 / 64;
const VERSION = 0x14020007, SHAPES = new Set(["NiTriShape", "NiTriStrips", "BSSegmentedTriShape"]), NODES = new Set(["NiNode", "BSFadeNode", "NiBillboardNode", "NiSwitchNode", "NiLODNode", "NiSortAdjustNode", "BSValueNode", "BSOrderedNode", "BSRangeNode", "BSBlastNode", "BSDamageStage", "BSMultiBoundNode", "BSLeafAnimNode", "BSTreeNode", "NiBSAnimationNode"]), MOST = 600000;

/** Where a picture is, as the archives write it: "textures\\clutter\\cup.dds"; "" when it is none. */
export function pathOf(p, kind = "textures") { const s = String(p || "").toLowerCase().replace(/\//g, "\\").replace(/^[\s\\]+|\s+$/g, ""); if (!s) return ""; const i = s.lastIndexOf(kind + "\\"); return i >= 0 ? s.slice(i) : kind + "\\" + s; }

class Read {
    constructor(b) { this.b = b; this.v = new DataView(b.buffer, b.byteOffset, b.byteLength); this.p = 0; }
    need(n) { if (!(n >= 0) || this.p + n > this.b.length) throw new Error("the file ends too soon"); const p = this.p; this.p += n; return p; }
    u8() { return this.b[this.need(1)]; } u16() { return this.v.getUint16(this.need(2), true); } u32() { return this.v.getUint32(this.need(4), true); } i32() { return this.v.getInt32(this.need(4), true); } f() { return this.v.getFloat32(this.need(4), true); }
    floats(n) { const p = this.need(4 * n), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = this.v.getFloat32(p + 4 * i, true); return o; }
    shorts(n) { const p = this.need(2 * n), o = new Uint16Array(n); for (let i = 0; i < n; i++) o[i] = this.v.getUint16(p + 2 * i, true); return o; }
    ints(n) { const p = this.need(4 * n), o = []; for (let i = 0; i < n; i++) o.push(this.v.getInt32(p + 4 * i, true)); return o; }
    text(n) { const p = this.need(n); let s = ""; for (let i = 0; i < n; i++) s += String.fromCharCode(this.b[p + i]); return s.replace(/\0+$/, ""); }
    long() { return this.text(this.u32()); } short() { return this.text(this.u8()); }
}
// a place in the tree: turn (nine numbers, row by row), move and size; a point p goes to turn * p * size + move
const under = (a, b) => { const m = new Array(9), t = [0, 0, 0]; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) m[3 * r + c] = a.m[3 * r] * b.m[c] + a.m[3 * r + 1] * b.m[3 + c] + a.m[3 * r + 2] * b.m[6 + c]; t[r] = a.s * (a.m[3 * r] * b.t[0] + a.m[3 * r + 1] * b.t[1] + a.m[3 * r + 2] * b.t[2]) + a.t[r]; } return { m, t, s: a.s * b.s }; }, HERE = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], s: 1 };

/**
 * bytes: a whole .nif. Gives { shapes: [{ name, position, normal, uv, color, index, picture, glow, see, cut, both, alone }], box: { min, max }, points, triangles }, in metres with y up.
 * picture and glow are paths for pathOf's archives; see: 0 to 1; cut: at which alpha a pixel is left out, or 0; blend: it is mixed with what is behind it; both: seen from both sides; alone: it shines by itself.
 */
export function parseNif(bytes) {
    const r = new Read(bytes); let head = ""; while (head.length < 80) { const c = r.u8(); if (c === 10) break; head += String.fromCharCode(c); } if (!/^Gamebryo File Format/.test(head)) throw new Error("this is not a model of the game"); const version = r.u32(); if (version !== VERSION) throw new Error("this model is written in another version, which SweK does not read"); if (r.u8() !== 1) throw new Error("this model is written for another machine");
    r.u32(); const many = r.u32(), stream = r.u32(); if (stream > 34) throw new Error("this model is of a newer game"); r.short(); r.short(); r.short(); const kinds = Array.from({ length: r.u16() }, () => r.long()); if (many > 50000) throw new Error("this model has too many parts"); const kind = [...r.shorts(many)].map((k) => kinds[k & 0x7fff]), size = r.ints(many).map((n) => n >>> 0), words = r.u32(); r.u32(); if (words > 1e6) throw new Error("the file ends too soon"); const said = Array.from({ length: words }, () => r.long()); r.ints(r.u32());
    const at = []; let p = r.p; for (const n of size) { at.push(p); p += n; } if (p > bytes.length) throw new Error("the file ends too soon"); const go = (i) => { r.p = at[i]; return kind[i]; }, ok = (i) => Number.isInteger(i) && i >= 0 && i < many, count = () => { const n = r.u32(); if (n > many) throw new Error("the file ends too soon"); return n; };
    const thing = () => { const name = said[r.i32()] || ""; r.ints(count()); r.i32(); return name; }, placed = () => { const name = thing(), flags = stream > 26 ? r.u32() : r.u16(), t = [...r.floats(3)], m = [...r.floats(9)], s = r.f(), props = r.ints(count()); r.i32(); return { name, hidden: (flags & 1) === 1, at: { m, t, s }, props }; };
    /** What lies on a shape: its own words last, so that they win over those of the nodes above it. */
    function looksOf(list) {
        const o = { picture: "", glow: "", see: 1, cut: 0, blend: false, both: false, alone: false, painted: true };
        for (const i of list) { if (!ok(i)) continue; const k = go(i); if (!/Property$/.test(k)) continue; if (!/^(BSShader(PP|No)LightingProperty|NiAlphaProperty|NiStencilProperty|NiMaterialProperty|Lighting30ShaderProperty)$/.test(k)) continue; thing();
            if (k === "NiAlphaProperty") { const f = r.u16(), t = r.u8(); o.blend = (f & 1) === 1; o.cut = f & 0x200 ? Math.max(1, t) / 255 : 0; } else if (k === "NiStencilProperty") { const d = (r.u16() >> 10) & 3; o.both = d === 3; } else if (k === "NiMaterialProperty") { if (stream < 26) r.floats(6); r.floats(7); o.see = Math.max(0, Math.min(1, r.f())); }
            else { r.u16(); r.u32(); r.u32(); o.painted = ((r.u32() >> 5) & 1) === 1; r.f(); r.u32(); if (k === "BSShaderNoLightingProperty") { o.picture = pathOf(r.long()); o.alone = true; } else { const set = r.i32(); if (ok(set) && go(set) === "BSShaderTextureSet") { const n = r.u32(), l = []; for (let q = 0; q < Math.min(n, 3); q++) l.push(pathOf(r.long())); o.picture = l[0] || ""; o.glow = l[2] || ""; } } } }
        return o;
    }
    const shapes = [], min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]; let points = 0, triangles = 0; const seen = new Set(), inside = new Set(kind.flatMap((k, i) => (NODES.has(k) ? (go(i), placed(), r.ints(count())) : [])));
    function shape(q, data, strips, where, looks) {
        go(data); r.i32(); const n = r.u16(); r.u16(); if (!r.u8()) return; const pos = r.floats(3 * n), flags = r.u16(); if (stream > 34) r.u32(); let nor = null, uv = null, col = null; if (r.u8()) { nor = r.floats(3 * n); if (flags & 4096) r.need(24 * n); } r.need(16); if (r.u8()) col = r.floats(4 * n); if (flags & 1) uv = r.floats(2 * n); r.u16(); r.i32();
        const three = r.u16(); let index = []; if (!strips) { r.u32(); if (!r.u8()) return; index = [...r.shorts(3 * three)]; } else { const lens = [...r.shorts(r.u16())]; if (!r.u8()) return; for (const l of lens) { const s = r.shorts(l); for (let i = 0; i + 2 < l; i++) { const [a, b, c] = i % 2 ? [s[i + 1], s[i], s[i + 2]] : [s[i], s[i + 1], s[i + 2]]; if (a !== b && b !== c && a !== c) index.push(a, b, c); } } }
        if (index.some((i) => i >= n)) throw new Error("the model points past its own points"); points += n; triangles += index.length / 3; if (points > MOST || triangles > MOST) throw new Error("this model is too large to show"); if (!index.length) return;
        const position = new Float32Array(3 * n), normal = nor && new Float32Array(3 * n), { m, t, s } = where, put = (o, i, x, y, z) => { o[i] = x; o[i + 1] = z; o[i + 2] = -y; };   // the game's z is up
        for (let i = 0; i < 3 * n; i += 3) { const v = [0, 3, 6].map((k) => m[k] * pos[i] + m[k + 1] * pos[i + 1] + m[k + 2] * pos[i + 2]); put(position, i, ...v.map((x, k) => (x * s + t[k]) * UNIT)); if (nor) put(normal, i, ...[0, 3, 6].map((k) => m[k] * nor[i] + m[k + 1] * nor[i + 1] + m[k + 2] * nor[i + 2])); }
        for (const i of new Set(index)) for (let k = 0; k < 3; k++) { const v = position[3 * i + k]; if (!Number.isFinite(v)) throw new Error("the model has a point that is nowhere"); if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
        const { painted, ...rest } = looks; shapes.push({ name: q.name, position, normal, uv, color: painted ? col : null, index: Uint32Array.from(index), ...rest });
    }
    function walk(i, where, above, deep) {
        if (!ok(i) || seen.has(i) || deep > 60) return; seen.add(i); const k = kind[i], node = NODES.has(k); if (!node && !SHAPES.has(k)) return; go(i); const q = placed(); if (q.hidden || /^(editormarker|shadow|collision)/i.test(q.name)) return; const here = under(where, q.at), props = [...above, ...q.props];
        if (node) { const kids = r.ints(count()); if (k === "NiSwitchNode" || k === "NiLODNode") { r.ints(r.u32()); r.u16(); const n = r.u32(); walk(kids[n < kids.length ? n : 0], here, props, deep + 1); } else for (const c of kids) walk(c, here, props, deep + 1); return; }
        const data = r.i32(), skin = r.i32(); if (!ok(data) || !/^NiTri(Shape|Strips)Data$/.test(kind[data])) return; shape(q, data, kind[data] === "NiTriStripsData", ok(skin) ? HERE : here, looksOf(props));
    }
    for (let i = 0; i < many; i++) if ((NODES.has(kind[i]) || SHAPES.has(kind[i])) && (i === 0 || !inside.has(i))) walk(i, HERE, [], 0); if (!shapes.length) throw new Error("there is nothing to see in this model"); return { shapes, box: { min, max }, points, triangles };
}

/** How a model stands on a pedestal: its size there, and where its middle and its feet are. Small things are made larger, large ones smaller, and the plaque says so. */
export function fit(box, { wide = 3, tall = 3, small = 0.9 } = {}) {
    const w = Math.hypot(box.max[0] - box.min[0], box.max[2] - box.min[2]) || 1e-3, h = box.max[1] - box.min[1] || 1e-3, most = Math.min(wide / w, tall / h), size = most < 1 ? most : Math.max(1, Math.min(most, small / Math.max(w, h))); return { size, x: -(box.min[0] + box.max[0]) / 2, y: -box.min[1], z: -(box.min[2] + box.max[2]) / 2, w, h };
}

// ---- pictures
const five = (c) => [((c >> 11) & 31) * 255 / 31, ((c >> 5) & 63) * 255 / 63, (c & 31) * 255 / 31];
/** bytes: a whole .dds (DXT1, DXT3, DXT5, or plain with 8, 24 or 32 bits). Gives { width, height, data: RGBA, clear: whether any of it is see-through }, the largest of its sizes that is not over `most`. */
export function decodeDds(bytes, most = 1024) {
    const r = new Read(bytes); if (r.u32() !== 0x20534444 || r.u32() !== 124) throw new Error("this is not a picture of the game"); r.p = 12; let height = r.u32(), width = r.u32(); r.p = 28; const mips = Math.max(1, r.u32()); r.p = 80; const flags = r.u32(), code = r.text(4), bits = r.u32(), masks = [r.u32(), r.u32(), r.u32(), r.u32()]; if (!width || !height || width > 8192 || height > 8192) throw new Error("this picture has no size");
    const packed = flags & 4, wide = packed ? { DXT1: 8, DXT3: 16, DXT5: 16 }[code] : bits / 8; if (!wide || (!packed && ![8, 24, 32].includes(bits))) throw new Error("this kind of picture is not read: " + (packed ? code : bits + " bits")); let p = 128; const long = (w, h) => (packed ? Math.max(1, (w + 3) >> 2) * Math.max(1, (h + 3) >> 2) * wide : w * h * wide); for (let k = 1; k < mips && Math.max(width, height) > most; k++) { p += long(width, height); width = Math.max(1, width >> 1); height = Math.max(1, height >> 1); }
    r.p = p; r.need(long(width, height)); const data = new Uint8Array(4 * width * height), v = r.v, b = bytes; let clear = false;
    if (!packed) { const part = (x, m) => { if (!m) return -1; const low = Math.log2((m & -m) >>> 0), top = m >>> low; return Math.round(((x & m) >>> low) * 255 / top); }; for (let i = 0; i < width * height; i++, p += wide) { const x = wide === 1 ? b[p] : (b[p] | b[p + 1] << 8 | b[p + 2] << 16 | (wide === 4 ? b[p + 3] << 24 : 0)) >>> 0, c = masks.map((m) => part(x, m)), one = wide === 1; data[4 * i] = Math.max(0, one && c[0] < 0 ? x : c[0]); data[4 * i + 1] = one ? data[4 * i] : Math.max(0, c[1]); data[4 * i + 2] = one ? data[4 * i] : Math.max(0, c[2]); const a = flags & 1 && c[3] >= 0 ? c[3] : 255; data[4 * i + 3] = a; if (a < 250) clear = true; } return { width, height, data, clear }; }
    const col = [new Array(4), new Array(4), new Array(4), new Array(4)], al = new Uint8Array(16);
    for (let y = 0; y < height; y += 4) for (let x = 0; x < width; x += 4, p += wide) {
        const c = p + wide - 8, c0 = v.getUint16(c, true), c1 = v.getUint16(c + 2, true), a = five(c0), d = five(c1), four = code !== "DXT1" || c0 > c1; for (let k = 0; k < 3; k++) { col[0][k] = a[k]; col[1][k] = d[k]; col[2][k] = four ? (2 * a[k] + d[k]) / 3 : (a[k] + d[k]) / 2; col[3][k] = four ? (a[k] + 2 * d[k]) / 3 : 0; } col[0][3] = col[1][3] = col[2][3] = 255; col[3][3] = four ? 255 : 0;
        if (code === "DXT3") for (let i = 0; i < 16; i++) al[i] = ((b[p + (i >> 1)] >> (4 * (i & 1))) & 15) * 17; else if (code === "DXT5") { const e = b[p], g = b[p + 1]; for (let i = 0; i < 16; i++) { const bit = 3 * i, q = p + 2 + (bit >> 3), w = ((b[q] | (q + 1 < p + 8 ? b[q + 1] << 8 : 0)) >> (bit & 7)) & 7; al[i] = w === 0 ? e : w === 1 ? g : e > g ? ((8 - w) * e + (w - 1) * g) / 7 : w === 6 ? 0 : w === 7 ? 255 : ((6 - w) * e + (w - 1) * g) / 5; } }
        const bitsOf = v.getUint32(c + 4, true); for (let i = 0; i < 16; i++) { const X = x + (i & 3), Y = y + (i >> 2); if (X >= width || Y >= height) continue; const o = 4 * (Y * width + X), q = col[(bitsOf >>> (2 * i)) & 3], A = code === "DXT1" ? q[3] : al[i]; data[o] = q[0]; data[o + 1] = q[1]; data[o + 2] = q[2]; data[o + 3] = A; if (A < 250) clear = true; }
    }
    return { width, height, data, clear };
}
/** A path as somebody would say it: "meshes\\clutter\\nukacola\\nukacolamachine01.nif" is "Nukacolamachine 01". */
export const nameOf = (p) => { const s = String(p).split("\\").pop().replace(/\.nif$/i, "").replace(/^nv_?(?=[a-z])/i, "").replace(/[_\s]+/g, " ").replace(/([a-z])(\d)/gi, "$1 $2").trim(); return s ? s[0].toUpperCase() + s.slice(1) : "A model"; };
