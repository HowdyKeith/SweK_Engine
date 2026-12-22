// WebGLEngine/tools/ship/takeTextureMemory.mjs -- UNNUMBERED. Export-free command (library tools/ship/textureMemory.mjs, gate tools/ship/textureMemory-selfcheck.mjs):
//   node tools/ship/takeTextureMemory.mjs [--jobs 4] [--settle 6000] [--only a.html,b.html] [--out brain/texture_memory.json]
// Opens every *.html at the engine root in Chromium and records what textures it holds `settle` ms after load. Read-only towards the pages. Needs no bridge; a page that needs one is measured without it.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { HOOK, read } from "./textureMemory.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { PRESENT_ARGS } from "./presentArgs.mjs";

const pw = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason(pw && pw.chromium, null, HEADLESS_SHELL);
if (!pw || why) { console.error("takeTextureMemory: " + (why || "playwright not resolvable")); process.exit(2); }
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const jobs = Number(arg("--jobs", "4")), settle = Number(arg("--settle", "6000")), only = arg("--only", ""), out = path.resolve(ENG, arg("--out", "brain/texture_memory.json"));
const pages = only ? only.split(",") : fs.readdirSync(ENG).filter((f) => f.endsWith(".html")).sort();
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".wgsl": "text/plain", ".wasm": "application/wasm", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, s) => { const f = path.join(ENG, decodeURIComponent(String(q.url).split("?")[0])); if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); } s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f)); });
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const base = `http://${SECURE_HOST}:${srv.address().port}/`, rows = [], queue = [...pages], t0 = Date.now();
const launch = () => pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: [...PRESENT_ARGS] });
const one = async (browser, page) => {
    const row = { page, ok: false, missing: [] }, ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
        await ctx.addInitScript(HOOK); const p = await ctx.newPage(), errs = [];
        p.on("pageerror", (e) => errs.push(String(e).slice(0, 160))); p.on("dialog", (d) => d.dismiss().catch(() => {}));
        p.on("response", (r) => { if (r.status() === 404) row.missing.push(r.url().replace(base, "").slice(0, 120)); }); p.on("requestfailed", (r) => { if (!r.url().startsWith(base)) row.missing.push(r.url().slice(0, 120)); });
        await p.goto(base + page, { waitUntil: "load", timeout: 30000 }).catch((e) => { row.load = String(e.message).split("\n")[0].slice(0, 120); });
        await new Promise((r) => setTimeout(r, settle));
        const m = await Promise.race([p.evaluate(() => window.__texmem && window.__texmem()), new Promise((r) => setTimeout(() => r(null), 25000))]);
        if (m) Object.assign(row, m, { ok: true }); else row.why = "the page did not answer in 25 s"; if (errs.length) row.pageErrors = errs.slice(0, 3);
    } catch (e) { row.why = String(e.message).split("\n")[0].slice(0, 160); }
    await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); return row;
};
await Promise.all(Array.from({ length: jobs }, async () => { let b = await launch(), n = 0; for (let pg; (pg = queue.shift());) { const row = await one(b, pg); rows.push(row); if (++n % 25 === 0 || !row.ok) { await Promise.race([b.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); b = await launch(); } if (rows.length % 50 === 0) console.log(`${rows.length}/${pages.length}  ${Math.round((Date.now() - t0) / 1000)} s`); } await b.close().catch(() => {}); }));
srv.close(); rows.sort((a, b) => (a.page < b.page ? -1 : 1));
fs.writeFileSync(out, JSON.stringify({ settleMs: settle, viewport: "1280x720", minutes: +((Date.now() - t0) / 60000).toFixed(1), reading: read(rows), rows }, null, 1) + "\n");
console.log(`takeTextureMemory: ${rows.filter((r) => r.ok).length}/${rows.length} pages answered; wrote ${path.relative(ENG, out)}`);
process.exit(0);
