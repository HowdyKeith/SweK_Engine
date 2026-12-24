// WebGLEngine/tools/ship/pageOpen.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// *** DOES EVERY PAGE STILL START, THROUGH THE BRIDGE, IN A REAL BROWSER? *** v4951 shipped with an engine page that did not: a new route of the bridge answered /tv/... itself, so two of the files main.js
// imports came back as JSON, and the page stayed on ENGINE STARTING. Every gate was green, because none of them loads a page through the bridge, and no step of a release did either.
//
// Two questions, asked of the bridge in THIS tree, started on a port and a home folder of its own:
//   1. checkServed: is every script, style sheet and wasm file that the pages load answered with the file itself? All pages, a few seconds, no browser. This alone finds v4951's fault.
//   2. openPages: does the page start? Opened as a person would; an uncaught error, or a script that is refused, missing or not a script, is a fault. The engine page must also say that it has finished starting.
//
// A fault that is known and left as it is stands in page-open-known.json with its reason, and is printed on every run. The command is tools/ship/openPages.mjs, and shipVerdict.mjs runs it before verify.
//
// NOT HERE: what a page looks like. tools/render-qa/ takes the pictures.
"use strict";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { importClosure } from "../render-qa/pageFingerprint.mjs";
import { discover } from "../render-qa/discover.mjs";
import { holdFrames } from "./playwrightResolve.mjs";

export const ENGINE_PAGE = "index.html";
export const KNOWN_FILE = "tools/ship/page-open-known.json";
const CODE = /\.(m?js|css|wasm)$/, KIND = { ".js": /javascript/, ".mjs": /javascript/, ".css": /css/, ".wasm": /application\/wasm/ };

/** Every file of this tree that a page loads: what its <script> and <link> tags name, and all that those import. Paths from `root`, with forward slashes. */
export function pageFiles(page, root) {
    const html = fs.readFileSync(path.join(root, page), "utf8").replace(/<!--[\s\S]*?-->/g, ""), seen = importClosure(path.join(root, page), root), from = path.dirname(path.join(root, page));
    const at = (spec) => (/^([a-z][a-z0-9+.-]*:|\/\/|data:)/i.test(spec) ? null : spec.startsWith("/") ? path.join(root, spec) : path.join(from, spec));
    for (const m of html.matchAll(/<script\b[^>]*?\bsrc\s*=\s*["']([^"'?#]+)/gi)) { const f = at(m[1]); if (f) importClosure(f, root, seen); }
    for (const m of html.matchAll(/<link\b[^>]*?\bhref\s*=\s*["']([^"'?#]+\.css)/gi)) { const f = at(m[1]); if (f && fs.existsSync(f)) seen.add(path.normalize(f)); }
    return new Set([...seen].map((f) => path.relative(root, f).split(path.sep).join("/")));
}

/** The pages there are, as render-qa finds them: { open: [{ url, file }], left: [{ file, reason }] }. The ones left out need a device, a login, or do something when opened; each says which. */
export function listPages(root) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, "tools/render-qa/manifest.json"), "utf8")), d = discover({ dir: root, manifest }), seen = new Set(), open = [];
    for (const p of d.pages) { const url = String(p.url).replace(/^\//, ""); if (!seen.has(url)) { seen.add(url); open.push({ url, file: url.split("?")[0] }); } }
    return { open, left: d.skipped.map((s) => ({ file: s.file, reason: s.reason })) };
}

/** Of these pages, the ones that load a changed file. The engine page is always one of them. */
export function pagesToOpen(open, changed, root) {
    const set = new Set(changed);
    return open.filter((p) => p.url === ENGINE_PAGE || (fs.existsSync(path.join(root, p.file)) && [...pageFiles(p.file, root)].some((f) => set.has(f))));
}

/** What is wrong with the bridge's answer for one file, or null. `disk` is the file as it is in the tree. */
export function servedFault(file, { status, type, body }, disk) {
    if (status !== 200) return `answered ${status}`;
    const want = KIND[path.extname(file)];
    if (want && !want.test(type || "")) return `sent as ${String(type || "nothing").split(";")[0]}`;
    return Buffer.compare(body, disk) === 0 ? null : "another file came back";
}

/** Ask the bridge for each of these files. Returns { asked, faults: [{ file, fault }] }. */
export async function checkServed({ base, files, root, at = 24 }) {
    const todo = [...files].filter((f) => CODE.test(f) && !f.startsWith("..")), asked = todo.length, faults = [];
    await Promise.all(Array.from({ length: at }, async () => {
        for (let f; (f = todo.shift());) {
            let got;
            try { const r = await fetch(`${base}/${f.split("/").map(encodeURIComponent).join("/")}`, { signal: AbortSignal.timeout(30000) }); got = { status: r.status, type: r.headers.get("content-type"), body: Buffer.from(await r.arrayBuffer()) }; }
            catch (e) { faults.push({ file: f, fault: "no answer: " + String((e && e.message) || e).slice(0, 80) }); continue; }
            const fault = servedFault(f, got, fs.readFileSync(path.join(root, f)));
            if (fault) faults.push({ file: f, fault });
        }
    }));
    return { asked, faults: faults.sort((a, b) => (a.file < b.file ? -1 : 1)) };
}

/**
 * What one thing the browser reported says about the page, or null when it says nothing. What other sites answer is not the page's fault. The bridge is known by its port, not by the whole of `base`: the engine
 * page moves itself from 127.0.0.1 to the machine's network address (index.html, "127 -> LAN"), and what is missing there is missing all the same.
 */
export function faultOf(e, base) {
    const { port } = new URL(base), m = /^https?:\/\/[^/?#]*?:(\d+)(\/[^?#]*)/.exec(String(e.url || "")), own = !!m && m[1] === port, where = own ? m[2] : "", line = String(e.text || "").split("\n")[0].trim().slice(0, 200);
    if (e.kind === "error") return "error: " + line;
    if (e.kind === "console") return /module script|MIME type|dynamically imported|does not provide an export|Refused to (execute|load)/i.test(line) ? "script: " + line.replace(new RegExp(`https?://[^/\\s]*:${port}(?=/)`, "g"), "") : null;
    if (!own) return null;
    if (e.kind === "failed") return e.resource === "script" && !/ABORTED/.test(line) ? `did not arrive: ${where}` : null;
    if (e.kind === "answer") {
        if (e.status >= 400) return CODE.test(where) || e.resource === "script" ? `answered ${e.status}: ${where}` : null;
        if (e.resource === "script" && e.status === 200 && !(/\.json$/.test(where) ? /json/ : /javascript|wasm/).test(e.type || "")) return `sent as ${String(e.type || "nothing").split(";")[0]}: ${where}`;
    }
    return null;
}

/**
 * Open pages, `workers` at a time, each in a browser profile of its own, and stay `seconds` after it has loaded. Returns [{ url, faults, ms }] in the order given; onPage(result) is called as each is done.
 * A page reaches this bridge and nothing else: not the bridge that a person may have running on the usual port, and no other site. All the rest goes to a proxy that is not there, which refuses it at once.
 * The engine page is done when it says so (window._engineBooting === false), and has a fault if it has not after `engineSeconds`.
 */
export async function openPages({ browser, base, pages, seconds = 4, workers = 3, engineSeconds = 90, onPage = () => {} }) {
    const todo = pages.map((p, i) => [p, i]), out = [];
    const one = async (url) => {
        const t0 = Date.now(), faults = new Set(), note = (e) => { const f = faultOf(e, base); if (f) faults.add(f); }, ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, proxy: { server: "http://127.0.0.1:9", bypass: `*:${new URL(base).port}` } });
        try {
            await holdFrames(ctx);
            const page = await ctx.newPage();
            page.on("pageerror", (e) => note({ kind: "error", text: (e && e.message) || e }));
            page.on("console", (m) => { if (m.type() === "error") note({ kind: "console", text: m.text() }); });
            page.on("requestfailed", (q) => note({ kind: "failed", url: q.url(), resource: q.resourceType(), text: q.failure()?.errorText }));
            page.on("response", (r) => note({ kind: "answer", url: r.url(), status: r.status(), type: r.headers()["content-type"], resource: r.request().resourceType() }));
            page.on("dialog", (d) => d.dismiss().catch(() => {}));
            try { await page.goto(`${base}/${url}`, { waitUntil: "domcontentloaded", timeout: 60000 }); } catch (e) { faults.add("did not open: " + String((e && e.message) || e).split("\n")[0].replaceAll(base, "").slice(0, 120)); }
            if (url.split("?")[0] === ENGINE_PAGE) await page.waitForFunction(() => window._engineBooting === false, null, { timeout: engineSeconds * 1000, polling: 250 }).catch(() => faults.add(`never finished starting (${engineSeconds} s)`));
            await page.waitForTimeout(seconds * 1000);
        } finally { await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 5000))]); }
        return { url, faults: [...faults], ms: Date.now() - t0 };
    };
    await Promise.all(Array.from({ length: workers }, async () => { for (let next; (next = todo.shift());) { const [p, i] = next; out[i] = await one(p.url); onPage(out[i]); } }));
    return out;
}

/** The faults that are known and left as they are, the record's `pages`: { "page.html": [{ fault: "text in it", why: "reason" }] }, "*" for any page. */
export function readKnown(root) { const f = path.join(root, KNOWN_FILE); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).pages : {}; }

/** Sort results by what is known: { fresh: [{ url, fault }], known: [{ url, fault, why }], gone: [{ page, fault }] }. `gone` is listed for a page that was opened and did not show it. */
export function sortFaults(results, known) {
    const fresh = [], listed = [], met = new Set(), opened = new Set(results.map((r) => r.url));
    for (const { url, faults } of results) for (const fault of faults) {
        const hit = [url, "*"].flatMap((k) => (known[k] || []).map((row) => [k, row])).find(([, row]) => row.fault && fault.includes(row.fault));
        if (hit) { met.add(hit[1]); listed.push({ url, fault, why: hit[1].why }); } else fresh.push({ url, fault });
    }
    const gone = Object.entries(known).flatMap(([page, rows]) => (opened.has(page) ? rows.filter((row) => !met.has(row)).map((row) => ({ page, fault: row.fault })) : []));
    return { fresh, known: listed, gone };
}

const freePort = () => new Promise((r, no) => { const s = net.createServer(); s.on("error", no); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => r(port)); }); });

/**
 * Start the bridge of this tree for as long as it is needed: its own port, an empty folder as home and for temporary files so that nothing of the person's is read or written, SWEK_TEST_SERVER so that it leaves
 * updates and autostart alone, and SWEK_READ_ONLY so that a page cannot have it install, save or start anything (splat_viewer.html has it download Spark into vendor/ as soon as it is opened). Asking for
 * server.html once keeps it from opening a browser tab (it does after 10 s when nobody has). Returns { base, port, home, pid, stop }, or throws with what it said. stop() returns once the bridge is gone, and
 * throws if it will not go.
 */
export async function startBridge(root, { waitMs = 60000, stopMs = 5000 } = {}) {
    const port = await freePort(), home = fs.mkdtempSync(path.join(os.tmpdir(), "swek-pages-")), base = `http://127.0.0.1:${port}`;
    const p = spawn(process.execPath, [path.join(root, "ai-bridge", "server.js")], { cwd: path.join(root, "ai-bridge"), env: { ...process.env, PORT: String(port), HOME: home, USERPROFILE: home, TMPDIR: home, TEMP: home, TMP: home, SWEK_TEST_SERVER: "1", SWEK_READ_ONLY: "1" }, stdio: ["ignore", "pipe", "pipe"] });
    let said = ""; const keep = (d) => { said = (said + d).slice(-4000); }; p.stdout.on("data", keep); p.stderr.on("data", keep);
    const closed = new Promise((r) => p.once("close", r)), closes = (ms) => Promise.race([closed, new Promise((r) => setTimeout(r, ms))]), over = () => p.exitCode !== null || p.signalCode !== null;
    const stop = async () => {
        for (const signal of ["SIGTERM", "SIGKILL"]) if (!over()) { p.kill(signal); await closes(stopMs); }
        fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        if (!over()) throw new Error(`the bridge that this started (process ${p.pid}) was told to stop twice and is still running`);
    };
    for (const t0 = Date.now(); Date.now() - t0 < waitMs && !over();) { try { const r = await fetch(base + "/server.html", { signal: AbortSignal.timeout(3000) }); if (r.ok) { await r.arrayBuffer(); return { base, port, home, pid: p.pid, stop }; } } catch {} await new Promise((r) => setTimeout(r, 200)); }
    const how = over() ? ` (exit ${p.exitCode ?? p.signalCode})` : ""; if (how) await closes(1000);
    await stop(); throw new Error(`the bridge did not come up${how}: ${said.trim().split("\n").slice(-3).join(" | ").slice(0, 300)}`);
}
