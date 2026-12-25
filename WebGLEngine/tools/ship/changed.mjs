#!/usr/bin/env node
// WebGLEngine/tools/ship/changed.mjs -- 2026-12-24 -- RUN THE TESTS A CHANGE CAN BREAK, AND SAY WHY EACH WAS CHOSEN.
//
// affected.mjs answers "which gates import this file". Asked about server.html it said NONE of 3,292, though 163 gates name that page and 88 are on record as having opened it: a page
// is read or loaded in a browser, never imported. So five questions are asked here, and a gate that answers yes to any is run:
//   imports   it reaches the file through imports                               (affected.mjs)
//   opened    it was seen opening the file, or listing the folder of a new one  (inputSets.mjs, the recorded reads)
//   names     its source has the file's name in it
//   page      it opens a page in a browser, and that page loads the file, however far down
//   whole     its source goes through the files of the project, so any file may be the one it trips over (2026-12-25: six such had turned red unseen). --near leaves these out
// STILL NOT A SHIP: a gate that walks the tree only through a module it imports, and was never recorded, can be missed. quickSweep and verify stay as they are. Gate: tools/ship/changed-selfcheck.mjs.
//
// Run: node tools/ship/changed.mjs [--since <git ref>] [--list] [--slow] [--near] [--workers 4] [file ...]     with no file: everything not on the upstream branch yet
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { affectedGates, buildGraph } from "./affected.mjs";
import { normaliseChanged, refusalLines } from "./changedPaths.mjs";
import { readRecordCached } from "./inputSets.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => { try { return fs.readFileSync(path.join(ENG, f), "utf8"); } catch (e) { return ""; } };
export const LONG_MS = 60000, BROWSER = /runInEngineOrigin|playwright|puppeteer|chromium/;
/** What a gate says that goes through the project by itself: it has git list the files, or walks the folders from the top. */
export const WHOLE = /\bls-files\b|\breferenceGraph\(|\bsourceFiles\(|\bwalkTree\b|\ballSelfchecks\b|\bdefinitionCoverage\(|readdirSync\((?:ENG|ROOT|root|REPO)\b|\bwalk\((?:ENG|ROOT|root|REPO|")/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), nameRe = (names) => new RegExp("(?<![\\w.-])(" + names.map(esc).join("|") + ")(?![\\w-])", "g");

/** What a page or a module loads from this engine: imports, scripts, frames and workers, as engine paths. Fetched data counts when its path is written out. */
export function loads(file, text) {
    const out = new Set(), dir = path.posix.dirname(file); for (const m of text.matchAll(/["'`](\.{0,2}\/?[\w./-]+\.(?:mjs|js|json|html|css|wasm|glb))(?:[?#][^"'`]*)?["'`]/g)) { const p = m[1].startsWith("/") ? m[1].slice(1) : /^\.\.?\//.test(m[1]) ? path.posix.join(dir, m[1]) : file.endsWith(".html") ? path.posix.join(dir, m[1]) : null; if (p && !p.startsWith("..") && p !== file) out.add(p); } return out;
}
/** What has been read, for a caller that asks more than once about a tree that stands still: the gate asks sixteen times, and reading 3,300 files each time was half of its six seconds. */
export const memory = () => ({ text: new Map(), loads: new Map(), opens: new Map() });
const textIn = (seen, f) => { if (!seen) return read(f); let t = seen.text.get(f); if (t === undefined) seen.text.set(f, t = read(f)); return t; };
const opensPage = (seen, f, s) => { if (!seen) return BROWSER.test(s); let t = seen.opens.get(f); if (t === undefined) seen.opens.set(f, t = BROWSER.test(s)); return t; };
/** Every page that reaches one of `files`. A page does not pass through another page: a link is not a load. */
export function pagesLoading(files, root = ENG, seen = null) {
    const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html")), want = new Set(files), known = seen ? seen.loads : new Map(), out = new Set();
    const of = (f) => { let l = known.get(f); if (!l) { l = /\.(html|mjs|js)$/.test(f) ? [...loads(f, textIn(seen, f))].filter((x) => !x.endsWith(".html")) : []; known.set(f, l); } return l; };
    for (const p of pages) { const been = new Set([p]), todo = [p]; while (todo.length) { const f = todo.pop(); if (want.has(f)) { out.add(p); break; } for (const x of of(f)) if (!been.has(x)) { been.add(x); todo.push(x); } } } return out;
}
/** gate -> why, for every gate one of `changed` (engine paths) can reach. `fresh` are those added or taken away, which a listing of their folder would show. */
export function choose(changed, { fresh = [], graph = null, record = readRecordCached(), seen = null } = {}) {
    const g = graph || buildGraph(), why = new Map(), add = (gate, r) => { if (g.deps.has(gate) && !why.has(gate)) why.set(gate, r); }, names = [...new Set(changed.map((f) => path.posix.basename(f)))].filter((n) => !["index", "main", "package", "README"].includes(path.posix.parse(n).name));
    for (const x of affectedGates(changed, g).gates) add(x, "imports"); const set = new Set(changed), dirs = new Set(fresh.map((f) => path.posix.dirname(f)));
    for (const [gate, v] of Object.entries(record.gates || {})) if ((v.reads || []).some((f) => set.has(f)) || (v.dirs || []).some((d) => dirs.has(d === "" ? "." : d))) add(gate, "opened");
    const byName = names.length ? nameRe(names) : null, pages = pagesLoading(changed, ENG, seen), byPage = pages.size ? nameRe([...pages]) : null;
    for (const gate of g.deps.keys()) { if (why.has(gate)) continue; const s = textIn(seen, gate); if (byName && byName.test(s)) add(gate, "names"); else if (byPage && opensPage(seen, gate, s) && byPage.test(s)) add(gate, "page"); else if (WHOLE.test(s)) add(gate, "whole"); if (byName) byName.lastIndex = 0; if (byPage) byPage.lastIndex = 0; } return { why, total: g.deps.size };
}
export function timesOf(t = JSON.parse(read("tools/ship/sweep-timings.json"))) { return Object.values(t).find((v) => v && typeof v === "object" && Object.keys(v).length > 1000 && typeof Object.values(v)[0] === "number") || {}; }
const run = (gate, cap) => new Promise((done) => { const t = Date.now(), c = spawn(process.execPath, [gate], { cwd: ENG, stdio: ["ignore", "pipe", "pipe"], timeout: cap, killSignal: "SIGKILL" }); let out = ""; const keep = (b) => { out = (out + b).slice(-200000); }; c.stdout.on("data", keep); c.stderr.on("data", keep); c.on("close", (code, by) => { if (by) out += "\n  (stopped at " + cap / 1000 + " s, by " + by + ")"; done({ gate, code, ms: Date.now() - t, out }); }); });
/** Longest first, so that one long gate does not run on alone at the end; whatever fails is run again by itself, since a crowded machine can fail a gate that waits on a clock. */
export async function runAll(gates, { workers, cap, times = {}, one = run, note = () => {} }) {
    const todo = [...gates].sort((a, b) => (times[b] || 1000) - (times[a] || 1000)), first = []; await Promise.all(Array.from({ length: workers }, async () => { while (todo.length) { const r = await one(todo.shift(), cap); first.push(r); note(first.length, r); } }));
    const red = []; for (const r of first.filter((x) => x.code !== 0)) { const again = await one(r.gate, cap); if (again.code !== 0) red.push(again); } return { ran: first.length, red, slow: [...first].sort((a, b) => b.ms - a.ms).slice(0, 3) };
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const cli = parseOrExit("changed", { values: { "--since": "string", "--workers": "number" }, flags: ["--list", "--slow", "--near"], positional: true });
    const git = (...a) => { try { return execFileSync("git", a, { cwd: ENG, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean); } catch (e) { return null; } }; let files = cli.rest || [], fresh = [];
    if (!files.length) { const since = cli.values["--since"] || (git("rev-parse", "@{u}") || ["HEAD"])[0], base = (git("merge-base", since, "HEAD") || [])[0]; if (!base) { console.log("[changed] git does not know " + since); process.exit(2); } const rows = git("diff", "--name-status", "--no-renames", base).map((l) => l.split("\t")), novel = git("ls-files", "--others", "--exclude-standard", "--full-name", ":/").filter((f) => !/(^|\/)node_modules(\/|$)/.test(f)); files = [...rows.map((r) => r[1]), ...novel]; fresh = [...rows.filter((r) => r[0] !== "M").map((r) => r[1]), ...novel]; }
    if (!files.length) { console.log("[changed] nothing has changed, so nothing was run."); process.exit(3); } const gone = new Set(fresh), n = normaliseChanged(files.filter((f) => !gone.has(f) || fs.existsSync(path.join(ENG, "..", f)) || fs.existsSync(path.join(ENG, f)))); if (n.refusals.length) { for (const l of refusalLines(n)) console.log("[changed] " + l); process.exit(2); }
    const strip = (f) => f.replace(/^WebGLEngine\//, ""), changed = [...new Set([...n.resolved, ...fresh.filter((f) => f.startsWith("WebGLEngine/")).map(strip)])]; if (!changed.length) { console.log("[changed] every change is outside the engine; no gate reads it."); process.exit(3); }
    const { why, total } = choose(changed, { fresh: fresh.map(strip) }); if (cli.flags.has("--near")) for (const [g, r] of [...why]) if (r === "whole") why.delete(g); const times = timesOf(), long = [...why.keys()].filter((x) => times[x] >= LONG_MS), go = [...why.keys()].filter((x) => cli.flags.has("--slow") || !(times[x] >= LONG_MS)), count = {}; for (const r of why.values()) count[r] = (count[r] || 0) + 1;
    console.log(`[changed] ${changed.length} file(s) can break ${why.size} of ${total} gates: ` + Object.entries(count).map(([k, v]) => v + " " + k).join(", ") + `. About ${Math.ceil(go.reduce((s, x) => s + (times[x] || 1000), 0) / 60000)} min of work, shared out.`); if (long.length && !cli.flags.has("--slow")) console.log(`[changed] NOT RUN, on record as a minute or more (--slow runs them): ${long.join(" ")}`);
    if (cli.flags.has("--list")) { for (const x of go) console.log("  " + why.get(x).padEnd(8) + x); process.exit(3); }
    const workers = Math.max(1, Number(cli.values["--workers"]) || Math.min(4, os.cpus().length)), t = Date.now(), r = await runAll(go, { workers, cap: 170000, times, note: (i) => { if (i % 50 === 0) console.log(`[changed] ${i} of ${go.length}`); } });
    for (const x of r.red) { console.log("RED " + x.gate + "   (" + why.get(x.gate) + ")"); for (const l of x.out.split("\n").filter((q) => /^\s*FAIL|Error:|stopped at/.test(q)).slice(0, 4)) console.log("  " + l.trim().slice(0, 300)); } console.log(`[changed] ${r.ran - r.red.length} of ${r.ran} pass, in ${Math.round((Date.now() - t) / 1000)} s with ${workers} at once.`); process.exit(r.red.length ? 1 : 0);
}
