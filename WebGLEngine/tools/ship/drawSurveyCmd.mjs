// WebGLEngine/tools/ship/drawSurveyCmd.mjs -- the command of tools/ship/drawSurvey.mjs (docs/distant-sprites.md)
//   node tools/ship/drawSurveyCmd.mjs [--pages a.html,b.html?x=1] [--seconds 6] [--workers 3] [--out file.json]      count what each page draws (default: every top-level page)
//      a page may carry settings: "space-duel.html|ships=4|escorts=12|click:go" sets those controls 2 s after the page opens, then clicks, then counts afresh
//   node tools/ship/drawSurveyCmd.mjs --price                                                                       microseconds of main thread a separate model costs here, in three.js
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { LAUNCH_ARGS, SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import * as D from "./drawSurvey.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const TYPES = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".css": "text/css", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, s) => {
    let f; try { f = path.join(ENG, decodeURIComponent(String(q.url).split("?")[0])); } catch { s.writeHead(400); return s.end(); }
    if (q.url === "/blank") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>t</title><body></body>"); }
    if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
    s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s);
});
await new Promise((r) => srv.listen(0, SECURE_HOST, r));
const base = `http://${SECURE_HOST}:${srv.address().port}/`, pw = await resolvePlaywright(), open = () => pw.chromium.launch({ executablePath: HEADLESS_SHELL, args: LAUNCH_ARGS });

async function visit(b, name, seconds) {
    const ctx = await b.newContext({ viewport: { width: 960, height: 600 } }), page = await ctx.newPage(), r = { page: name, frames: 0, best: null, errors: 0 };
    await ctx.route((u) => !u.href.startsWith(base) && !/^(data|blob):/.test(u.href), (x) => x.abort());
    await page.addInitScript(D.drawCounter, D.REPEAT); page.on("pageerror", () => r.errors++); page.on("dialog", (d) => d.dismiss().catch(() => {}));
    try {
        const [url, ...sets] = name.split("|"); await page.goto(base + url, { waitUntil: "commit", timeout: 15000 });
        if (sets.length) {
            await new Promise((x) => setTimeout(x, 2000));
            r.set = await page.evaluate((sets) => sets.map((q) => { const c = q.startsWith("click:"), [id, v] = c ? [q.slice(6)] : q.split("="), e = document.getElementById(id); if (!e) return `${id}: no such control`; if (c) e.click(); else { if (e.type === "checkbox") e.checked = v === "1"; else e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); } return `${id}=${e.value}`; }), sets);
            await page.evaluate(() => { window.__draws.best = null; });
        }
        await new Promise((x) => setTimeout(x, seconds * 1000));
        const each = await Promise.race([Promise.all(page.frames().map((f) => f.evaluate(() => { window.__drawsClose?.(); return window.__draws; }).catch(() => null))), new Promise((x) => setTimeout(() => x(null), 15000))]);
        if (!each) r.stuck = true; else { const d = D.busiest(each); r.worker = each.some((e) => e?.worker); if (d) Object.assign(r, { frames: d.frames, best: d.best, indirect: d.indirect > 0 }); }
    } catch (e) { r.failed = String(e.message).split("\n")[0].slice(0, 120); }
    await Promise.race([ctx.close(), new Promise((x) => setTimeout(x, 8000))]).catch(() => {});
    return r;
}

if (args.includes("--price")) {
    const b = await open(), page = await b.newPage(); await page.goto(base + "blank");
    const points = await page.evaluate(async () => {
        const T = await import("/vendor/three/three.module.js"), out = [], r = new T.WebGLRenderer(); r.setSize(320, 200);
        for (const n of [0, 500, 1000, 2000]) {
            const s = new T.Scene(), c = new T.PerspectiveCamera(60, 1.6, 0.1, 1000), g = new T.IcosahedronGeometry(0.02, 1), m = new T.MeshStandardMaterial(); c.position.z = 60; s.add(new T.DirectionalLight(0xffffff, 2));
            for (let i = 0; i < n; i++) { const o = new T.Mesh(g, m); o.position.set((i % 50) - 25, (Math.floor(i / 50) % 40) - 20, 0); s.add(o); }
            const ms = []; for (let k = 0; k < 60; k++) { s.rotation.y = k * 0.001; const t = performance.now(); r.render(s, c); ms.push(performance.now() - t); await new Promise(requestAnimationFrame); }
            out.push([n, ms.slice(10).sort((a, z) => a - z)[25], r.info.render.calls]);
        }
        return out;
    });
    console.log(JSON.stringify({ points, usPerCall: D.slopeUs(points) })); await b.close();
} else {
    const pages = opt("--pages") ? opt("--pages").split(",") : fs.readdirSync(ENG).filter((f) => f.endsWith(".html")).sort(), seconds = Number(opt("--seconds", 6)), out = [], todo = pages.slice();
    await Promise.all(Array.from({ length: Number(opt("--workers", 3)) }, async () => {
        let b = await open(), used = 0;
        for (let p; (p = todo.shift()) !== undefined;) {
            if (used++ >= 15 || !b.isConnected()) { await Promise.race([b.close(), new Promise((x) => setTimeout(x, 5000))]).catch(() => {}); b = await open(); used = 1; }
            const r = await visit(b, p, seconds).catch((e) => ({ page: p, best: null, failed: String(e.message).slice(0, 100) })); out.push(r); if (opt("--out")) fs.writeFileSync(opt("--out"), JSON.stringify(out));
            if (r.best) console.log(`${p}: ${r.best.calls} calls, ${r.best.repeated} repeated, ${Math.round(r.best.triangles)} triangles (${r.frames} frames)`);
        }
        await Promise.race([b.close(), new Promise((x) => setTimeout(x, 5000))]).catch(() => {});
    }));
    console.log(`${out.length} pages, ${out.filter((r) => r.best).length} drew something`);
}
srv.close(); await exitCleanly(0);
