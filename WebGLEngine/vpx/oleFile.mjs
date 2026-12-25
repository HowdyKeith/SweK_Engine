// WebGLEngine/vpx/oleFile.mjs -- 2026-12-24 -- THE CONTAINER A VISUAL PINBALL TABLE LIVES IN: a small file system inside one file, which Microsoft calls a compound file ([MS-CFB]).
// writeOle({ folder: { stream: bytes, ... }, ... }) gives the whole file. Folders are plain objects, streams are Uint8Arrays. Version 4 with sectors of 4096 bytes, because that is what the tables
// Visual Pinball saves are. Streams shorter than 4096 bytes share a "mini stream" cut in pieces of 64. The names of a folder are a red-black tree, sorted by length first and then letter by letter;
// a tree split in the middle every time is full in every row but the last, so painting only that last row red keeps the rules.
// Pure: no files, no clock. Read back by an unrelated reader (Python's olefile) and by Visual Pinball itself; see tools/ship/townPinball-selfcheck.mjs.
"use strict";

const SECTOR = 4096, MINI = 64, FREE = 0xffffffff, END = 0xfffffffe, FAT = 0xfffffffd, NONE = 0xffffffff, ENTRY = 128;
export const MOST = 109 * (SECTOR / 4) * SECTOR;   // bytes: what 109 lists of sectors can hold, which is all the header has room for. A list of lists is not written here
const order = (a, b) => a.length - b.length || (a.toUpperCase() < b.toUpperCase() ? -1 : a.toUpperCase() > b.toUpperCase() ? 1 : 0);

export function writeOle(tree) {
    const dir = [{ name: "Root Entry", type: 5, black: 1, left: NONE, right: NONE, child: NONE, start: END, size: 0 }];
    const hang = (folder, parent) => {
        const kids = Object.keys(folder).map((name) => {
            if (!name || name.length > 31 || /[/\\:!]/.test(name)) throw new Error(`oleFile: "${name}" cannot be a name in a compound file (31 letters, none of / \\ : !)`);
            const what = folder[name], stream = what instanceof Uint8Array; dir.push({ name, type: stream ? 2 : 1, black: 1, left: NONE, right: NONE, child: NONE, start: stream ? END : 0, size: stream ? what.length : 0, bytes: stream ? what : null }); return dir.length - 1;
        }).sort((a, b) => order(dir[a].name, dir[b].name)), full = Math.floor(Math.log2(kids.length + 1));
        for (let i = 1; i < kids.length; i++) if (!order(dir[kids[i - 1]].name, dir[kids[i]].name)) throw new Error(`oleFile: two entries are called "${dir[kids[i]].name}"`);
        const tie = (lo, hi, row) => { if (lo > hi) return NONE; const mid = (lo + hi) >> 1, e = dir[kids[mid]]; e.black = row < full ? 1 : 0; e.left = tie(lo, mid - 1, row + 1); e.right = tie(mid + 1, hi, row + 1); return kids[mid]; };
        dir[parent].child = tie(0, kids.length - 1, 0); for (const id of kids) if (dir[id].type === 1) hang(folder[dir[id].name], id);
    };
    hang(tree, 0);
    const streams = dir.filter((e) => e.type === 2 && e.size), small = streams.filter((e) => e.size < SECTOR), big = streams.filter((e) => e.size >= SECTOR), up = (n, by) => Math.ceil(n / by);
    let minis = 0; for (const e of small) { e.start = minis; minis += up(e.size, MINI); }
    // where everything goes, in sectors after the header: the lists of sectors, the names, the list of mini pieces, the mini stream, the streams
    const nDir = up(dir.length * ENTRY, SECTOR), nMiniFat = up(minis * 4, SECTOR), nMini = up(minis * MINI, SECTOR), rest = nDir + nMiniFat + nMini + big.reduce((n, e) => n + up(e.size, SECTOR), 0);
    let nFat = 1; while (nFat * (SECTOR / 4) < nFat + rest) nFat++; if (nFat > 109) throw new Error(`oleFile: more than ${MOST} bytes`);
    const total = nFat + rest, out = new Uint8Array((total + 1) * SECTOR), dv = new DataView(out.buffer), at = (s) => (s + 1) * SECTOR, fat = new Uint32Array(nFat * (SECTOR / 4)).fill(FREE);
    let next = 0; const take = (n, kind) => { const first = next; for (let i = 0; i < n; i++) fat[next + i] = kind || (i === n - 1 ? END : next + i + 1); next += n; return n ? first : END; };
    const sFat = take(nFat, FAT), sDir = take(nDir), sMiniFat = take(nMiniFat), sMini = take(nMini);
    for (const e of big) { e.start = take(up(e.size, SECTOR)); out.set(e.bytes, at(e.start)); }
    for (const e of small) { out.set(e.bytes, at(sMini) + e.start * MINI); const n = up(e.size, MINI); for (let i = 0; i < n; i++) dv.setUint32(at(sMiniFat) + (e.start + i) * 4, i === n - 1 ? END : e.start + i + 1, true); }
    for (let i = minis; i < nMiniFat * (SECTOR / 4); i++) dv.setUint32(at(sMiniFat) + i * 4, FREE, true);
    dir[0].start = sMini; dir[0].size = minis * MINI; fat.forEach((v, i) => dv.setUint32(at(sFat) + i * 4, v, true));
    for (let i = 0; i < nDir * (SECTOR / ENTRY); i++) {
        const o = at(sDir) + i * ENTRY, e = dir[i]; if (!e) { for (const k of [68, 72, 76]) dv.setUint32(o + k, NONE, true); continue; }
        for (let k = 0; k < e.name.length; k++) dv.setUint16(o + k * 2, e.name.charCodeAt(k), true); dv.setUint16(o + 64, (e.name.length + 1) * 2, true); out[o + 66] = e.type; out[o + 67] = e.black;
        dv.setUint32(o + 68, e.left, true); dv.setUint32(o + 72, e.right, true); dv.setUint32(o + 76, e.child, true); dv.setUint32(o + 116, e.start, true); dv.setUint32(o + 120, e.size, true);
    }
    out.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]); dv.setUint16(24, 0x3e, true); dv.setUint16(26, 4, true); dv.setUint16(28, 0xfffe, true); dv.setUint16(30, 12, true); dv.setUint16(32, 6, true);
    for (const [o, v] of [[40, nDir], [44, nFat], [48, sDir], [56, SECTOR], [60, sMiniFat], [64, nMiniFat], [68, END], [72, 0]]) dv.setUint32(o, v, true); for (let i = 0; i < 109; i++) dv.setUint32(76 + i * 4, i < nFat ? sFat + i : FREE, true);
    return out;
}
