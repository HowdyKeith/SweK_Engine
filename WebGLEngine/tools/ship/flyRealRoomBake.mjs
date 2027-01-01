#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRealRoomBake.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealFirst-selfcheck.mjs
//
// Makes render/flyRealRoom.bin: what shines back in the lifelike fly, drawn by render/flyRealLook.mjs in a browser here and read back (docs/fly-real-first-picture.md). Run it again when the boxes in that file, or three.js, change.
// Another card's picture differs in the last digits; the gate says by how much a fly lit by the file may differ from one lit on the spot.
//   node tools/ship/flyRealRoomBake.mjs            says what it would write
//   node tools/ship/flyRealRoomBake.mjs --write    writes it
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ROOM } from "../../render/flyRealRoom.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const OUT = ROOM.url.slice(1);
/** The picture as the browser here draws it: a Uint16Array of half floats. */
export async function drawn() {
    const { chromium, how } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason({ chromium, how }); if (why) throw new Error(why); let got = null;
    const srv = http.createServer((q, s) => {
        const p = new URL(q.url, "http://x").pathname; if (p === "/got") { const b = []; q.on("data", (d) => b.push(d)); q.on("end", () => { got = Buffer.concat(b); s.end("ok"); }); return; } if (p === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>room</title><body>"); }
        const f = path.join(ENG, p); if (!f.startsWith(ENG + path.sep) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": "text/javascript" }); s.end(fs.readFileSync(f));
    }); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const b = await chromium.launch({ headless: true, executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
    try {
        const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
        await p.evaluate(async () => { const { createLook } = await import("/render/flyRealLook.mjs"), l = createLook({ canvas: document.createElement("canvas"), bodies: 67, wingBodies: { left: 8, right: 9 } }), a = l.roomHere(); await fetch("/got", { method: "POST", body: a.buffer }); });
    } finally { await b.close(); srv.close(); } return new Uint16Array(got.buffer.slice(got.byteOffset, got.byteOffset + got.length));
}
export const pack = (numbers) => zlib.deflateSync(Buffer.from(numbers.buffer, numbers.byteOffset, numbers.byteLength), { level: 9 });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const a = await drawn(), bytes = pack(a); console.log(`[flyRealRoomBake] ${a.length / 4} dots, ${bytes.length} bytes`);
    if (process.argv.includes("--write")) { fs.writeFileSync(path.join(ENG, OUT), bytes); console.log("[flyRealRoomBake] written to " + OUT); }
}
