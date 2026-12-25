// WebGLEngine/vpx/pictures.mjs -- 2026-12-24 -- THE PICTURES A PINBALL TABLE NEEDS, MADE FROM NUMBERS: a ground seen from above, letters of dots, and PNG files in and out.
//   fromAbove(things, { wide, long, scale })  -> { wide, tall, rgb }: models drawn straight down on, the highest thing on top. No perspective and no shadow, as a playfield is printed.
//   flower(picture, x, y, r, colour)          a flower painted on that ground
//   letter("A")                               -> { wide, tall, rgb }: one letter of an amber dot sign. The letters are drawn by hand here, five dots by seven
//   encodePng / decodePng / deflate / inflate
// tools/ship/pngWrite.mjs and pngCoverage.mjs do PNGs too, with node's own zlib; these run in a page as well, because town-pinball.html makes the table in the browser.
"use strict";

const through = async (bytes, stream) => { const w = stream.writable.getWriter(), r = stream.readable.getReader(), got = []; const fed = w.write(bytes).then(() => w.close()); let n = 0; for (;;) { const { value, done } = await r.read(); if (done) break; got.push(value); n += value.length; } await fed; const out = new Uint8Array(n); let at = 0; for (const g of got) { out.set(g, at); at += g.length; } return out; };
/** zlib's format, both ways. */
export const deflate = (bytes) => through(bytes, new CompressionStream("deflate")), inflate = (bytes) => through(bytes, new DecompressionStream("deflate"));

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
/** { wide, tall, rgb } or { wide, tall, rgba } to a PNG file. */
export async function encodePng(p) {
    const n = p.rgba ? 4 : 3, data = p.rgba || p.rgb, row = p.wide * n, raw = new Uint8Array((row + 1) * p.tall); if (data.length !== row * p.tall) throw new Error(`encodePng: ${data.length} bytes are not ${p.wide} by ${p.tall}`);
    for (let y = 0; y < p.tall; y++) raw.set(data.subarray(y * row, (y + 1) * row), y * (row + 1) + 1);
    const chunk = (name, body) => { const out = new Uint8Array(12 + body.length), v = new DataView(out.buffer); v.setUint32(0, body.length); for (let i = 0; i < 4; i++) out[4 + i] = name.charCodeAt(i); out.set(body, 8); let c = 0xffffffff; for (let i = 4; i < 8 + body.length; i++) c = CRC[(c ^ out[i]) & 255] ^ (c >>> 8); v.setUint32(8 + body.length, ~c >>> 0); return out; };
    const head = new Uint8Array(13), v = new DataView(head.buffer); v.setUint32(0, p.wide); v.setUint32(4, p.tall); head[8] = 8; head[9] = n === 4 ? 6 : 2;
    const all = [Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10), chunk("IHDR", head), chunk("IDAT", await deflate(raw)), chunk("IEND", new Uint8Array(0))], out = new Uint8Array(all.reduce((s, a) => s + a.length, 0)); let at = 0; for (const a of all) { out.set(a, at); at += a.length; } return out;
}
/** A PNG of 8 bits, not interlaced, RGB or RGBA, to { wide, tall, rgba }. Any other kind is refused. */
export async function decodePng(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); if (bytes.length < 45 || v.getUint32(0) !== 0x89504e47) throw new Error("decodePng: this is not a PNG"); const wide = v.getUint32(16), tall = v.getUint32(20), n = { 2: 3, 6: 4 }[bytes[25]]; if (bytes[24] !== 8 || !n || bytes[28]) throw new Error("decodePng: only plain 8 bit RGB and RGBA are read here");
    const parts = []; for (let at = 8; at < bytes.length;) { const len = v.getUint32(at); if (String.fromCharCode(...bytes.subarray(at + 4, at + 8)) === "IDAT") parts.push(bytes.subarray(at + 8, at + 8 + len)); at += 12 + len; }
    const packed = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let to = 0; for (const p of parts) { packed.set(p, to); to += p.length; } const raw = await inflate(packed), row = wide * n, px = new Uint8Array(row * tall), rgba = new Uint8Array(wide * tall * 4).fill(255);
    for (let y = 0; y < tall; y++) for (let x = 0, how = raw[y * (row + 1)]; x < row; x++) { const a = x >= n ? px[y * row + x - n] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][how]; }
    for (let i = 0; i < wide * tall; i++) for (let k = 0; k < n; k++) rgba[i * 4 + k] = px[i * n + k]; return { wide, tall, rgba };
}

/** things: [{ mesh: { at, out, uv, faces }, picture }] already standing where they belong, in the table's lengths. */
export function fromAbove(things, { wide, long, scale, ground = [92, 168, 110] }) {
    const W = Math.round(wide * scale), H = Math.round(long * scale), rgb = new Uint8Array(W * H * 3), top = new Float32Array(W * H).fill(-1e9); for (let i = 0; i < W * H; i++) rgb.set(ground, i * 3);
    for (const { mesh: m, picture: t } of things) for (let f = 0; f < m.faces.length; f += 3) {
        const [a, b, c] = [m.faces[f], m.faces[f + 1], m.faces[f + 2]], X = (i) => m.at[i * 3] * scale, Y = (i) => m.at[i * 3 + 1] * scale, d = (Y(b) - Y(c)) * (X(a) - X(c)) + (X(c) - X(b)) * (Y(a) - Y(c)); if (Math.abs(d) < 1e-9) continue;
        const x0 = Math.max(0, Math.floor(Math.min(X(a), X(b), X(c)))), x1 = Math.min(W - 1, Math.ceil(Math.max(X(a), X(b), X(c)))), y0 = Math.max(0, Math.floor(Math.min(Y(a), Y(b), Y(c)))), y1 = Math.min(H - 1, Math.ceil(Math.max(Y(a), Y(b), Y(c))));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const px = x + 0.5, py = y + 0.5, u = ((Y(b) - Y(c)) * (px - X(c)) + (X(c) - X(b)) * (py - Y(c))) / d, w = ((Y(c) - Y(a)) * (px - X(c)) + (X(a) - X(c)) * (py - Y(c))) / d, q = 1 - u - w; if (u < -1e-6 || w < -1e-6 || q < -1e-6) continue;
            const mix = (list, n, k) => list[a * n + k] * u + list[b * n + k] * w + list[c * n + k] * q, z = mix(m.at, 3, 2), i = y * W + x; if (z <= top[i]) continue; top[i] = z; const lit = 0.72 + 0.28 * Math.max(0, mix(m.out, 3, 2)), tx = Math.min(t.wide - 1, Math.max(0, Math.floor(mix(m.uv, 2, 0) * t.wide))), ty = Math.min(t.tall - 1, Math.max(0, Math.floor(mix(m.uv, 2, 1) * t.tall)));
            for (let k = 0; k < 3; k++) rgb[i * 3 + k] = t.rgba[(ty * t.wide + tx) * 4 + k] * lit;
        }
    }
    return { wide: W, tall: H, rgb, scale };
}
/** Six petals and a yellow middle, r from its middle to a petal's tip, in the table's lengths. */
export function flower(p, x, y, r, colour, turn = 0) {
    const s = p.scale, R = r * s, X = x * s, Y = y * s; for (let j = Math.max(0, Math.floor(Y - R)); j <= Math.min(p.tall - 1, Y + R); j++) for (let i = Math.max(0, Math.floor(X - R)); i <= Math.min(p.wide - 1, X + R); i++) {
        const dx = i + 0.5 - X, dy = j + 0.5 - Y, d = Math.hypot(dx, dy) / R, a = Math.atan2(dy, dx) + turn, petal = 0.62 + 0.38 * Math.abs(Math.cos(3 * a)); if (d > petal) continue; const c = d < 0.26 ? [250, 206, 70] : colour.map((v) => v * (0.82 + 0.18 * d / petal)); p.rgb.set(c, (j * p.wide + i) * 3);
    }
}

// each letter is seven rows of five dots, a row written as one digit of base 32
const FONT = { A: "EHHVHHH", B: "UHHUHHU", C: "EHGGGHE", D: "UHHHHHU", E: "VGGUGGV", F: "VGGUGGG", G: "EHGNHHF", H: "HHHVHHH", I: "E44444E", J: "72222IC", K: "HIKOKIH", L: "GGGGGGV", M: "HRLLHHH", N: "HHPLJHH", O: "EHHHHHE", P: "UHHUGGG", Q: "EHHHLID", R: "UHHUKIH", S: "FGGE11U", T: "V444444", U: "HHHHHHE", V: "HHHHHA4", W: "HHHLLLA", X: "HHA4AHH", Y: "HHHA444", Z: "V1248GV",
    0: "EHJLPHE", 1: "4C4444E", 2: "EH1248V", 3: "V2421HE", 4: "26AIV22", 5: "VGU11HE", 6: "68GUHHE", 7: "V124888", 8: "EHHEHHE", 9: "EHHF12C", " ": "0000000", ".": "00000CC", ",": "0000C48", ":": "0CC0CC0", "!": "4444404", "?": "EH12404", "-": "000V000", "'": "C480000", "%": "OP248J3", "+": "044V440" };
export const LETTERS = Object.keys(FONT).sort().join("");
// the dots stand half a dot in, so that both edges of a letter cut the same dark row in two: Visual Pinball lets a picture's one edge show at the other
export function letter(ch, dot = 8) {
    const rows = FONT[ch]; if (!rows) throw new Error(`letter: there is no "${ch}" on this sign (it has ${LETTERS})`); const wide = 6 * dot, tall = 9 * dot, rgb = new Uint8Array(wide * tall * 3);
    for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) { const u = (x + dot / 2) % wide, c = Math.floor(u / dot) - 1, r = Math.floor(y / dot) - 1, d = Math.hypot((u % dot) + 0.5 - dot / 2, (y % dot) + 0.5 - dot / 2) / (dot / 2), on = c >= 0 && r >= 0 && r < 7 && (parseInt(rows[r], 32) >> (4 - c)) & 1; rgb.set(on && d < 1.02 ? [255, 176 - 40 * d, 40] : d < 0.62 ? [44, 34, 26] : [22, 19, 18], (y * wide + x) * 3); }
    return { wide, tall, rgb };
}
