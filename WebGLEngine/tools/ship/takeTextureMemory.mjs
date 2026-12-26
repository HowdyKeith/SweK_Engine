// WebGLEngine/tools/ship/takeTextureMemory.mjs -- UNNUMBERED. Export-free command (library tools/ship/textureMemory.mjs, gate tools/ship/textureMemory-selfcheck.mjs):
//   node tools/ship/takeTextureMemory.mjs [--jobs 4] [--settle 6000] [--only a.html,b.html] [--out brain/texture_memory.json] [--root <folder of pages>]
// Opens every *.html at the engine root in Chromium and records what textures it holds `settle` ms after load. Every frame of a page is counted. A page that does not answer is tried once more at the end, alone and with a minute to answer. Read-only towards the pages. Needs no bridge; a page that needs one is measured without it.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { HOOK, merge, read } from "./textureMemory.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { PRESENT_ARGS } from "./presentArgs.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (why) { console.error("takeTextureMemory: " + why); process.exit(2); }
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), cli = parseOrExit("takeTextureMemory", { values: { "--jobs": "number", "--settle": "number", "--only": "string", "--out": "path", "--root": "path" } }), arg = (k, d) => cli.values[k] ?? d;
const jobs = Number(arg("--jobs", "4")), settle = Number(arg("--settle", "6000")), only = arg("--only", ""), out = path.resolve(ENG, arg("--out", "brain/texture_memory.json"));
const ROOT = path.resolve(arg("--root", ENG)), pages = only ? only.split(",") : fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".wgsl": "text/plain", ".wasm": "application/wasm", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(String(q.url).split("?")[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); } s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f)); });
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const base = `http://${SECURE_HOST}:${srv.address().port}/`, rows = [], queue = [...pages], t0 = Date.now();
const launch = () => chromium.launch({ executablePath: HEADLESS_SHELL, args: [...PRESENT_ARGS] });
const one = async (browser, page, patience = 25000) => {
    const row = { page, ok: false, missing: [] }, ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    try {
        await ctx.addInitScript(HOOK); const p = await ctx.newPage(), errs = [];
        p.on("pageerror", (e) => errs.push(String(e).slice(0, 160))); p.on("dialog", (d) => d.dismiss().catch(() => {}));
        p.on("response", (r) => { if (r.status() === 404) row.missing.push(r.url().replace(base, "").slice(0, 120)); }); p.on("requestfailed", (r) => { if (!r.url().startsWith(base)) row.missing.push(r.url().slice(0, 120)); });
        await p.goto(base + page, { waitUntil: "load", timeout: 30000 }).catch((e) => { row.load = String(e.message).split("\n")[0].slice(0, 120); });
        await new Promise((r) => setTimeout(r, settle));
        const ask = (f) => Promise.race([f.evaluate(() => window.__texmem && window.__texmem()).catch(() => null), new Promise((r) => setTimeout(() => r(null), patience))]), all = await Promise.all(p.frames().map(ask));
        if (all[0]) Object.assign(row, merge(all.filter(Boolean)), { ok: true, silentFrames: all.filter((x) => !x).length }); else row.why = `the page did not answer in ${patience / 1000} s`; if (errs.length) row.pageErrors = errs.slice(0, 3);
    } catch (e) { row.why = String(e.message).split("\n")[0].slice(0, 160); }
    await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); return row;
};
await Promise.all(Array.from({ length: jobs }, async () => { let b = await launch(), n = 0; for (let pg; (pg = queue.shift());) { const row = await one(b, pg); rows.push(row); if (++n % 25 === 0 || !row.ok) { await Promise.race([b.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); b = await launch(); } if (rows.length % 50 === 0) console.log(`${rows.length}/${pages.length}  ${Math.round((Date.now() - t0) / 1000)} s`); } await b.close().catch(() => {}); }));
for (const bad of rows.filter((r) => !r.ok)) { const b = await launch(), again = await one(b, bad.page, 60000); rows[rows.indexOf(bad)] = { ...again, triedTwice: true }; await Promise.race([b.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); }
srv.close(); rows.sort((a, b) => (a.page < b.page ? -1 : 1));
fs.writeFileSync(out, JSON.stringify({ settleMs: settle, viewport: "1280x720", minutes: +((Date.now() - t0) / 60000).toFixed(1), reading: read(rows), rows }, null, 1) + "\n");
console.log(`takeTextureMemory: ${rows.filter((r) => r.ok).length}/${rows.length} pages answered; wrote ${path.relative(ENG, out).replace(/\\/g, "/")}`);
process.exit(0);
