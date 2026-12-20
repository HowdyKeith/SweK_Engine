#!/usr/bin/env node
// WebGLEngine/tools/ship/standalonePage.mjs -- one HTML file from a page and its module graph (Round P, arm A; docs/sprite-stacking.md 19.1 and 19.2, registered at db069770b before this file existed)
//
// WHY: Keith's second machine has no clone, no node and no peer watcher; it has a browser. A page of this repo imports its modules by path, which a browser refuses from a file:// path, so the page cannot be saved
// and opened. This tool writes ONE file that carries the page and every module it reaches as TEXT, and a small classic script that, when the file is opened, turns each module's text into a blob URL (dependencies
// first, each module's import specifiers replaced by the blob URLs of the modules they name) and import()s the page's own module script. NO MODULE IS EDITED: the text embedded is the repository file's, and the
// rewriting happens in the browser, at the offsets this tool recorded. Whether a browser lets a file:// page import a blob module is read by row PA2 on SwiftShader's Chromium; if it does not, the round says so
// and this tool is NOT patched into a flattened script.
//
// WHAT IT TAKES: a page with exactly ONE <script type="importmap"> (whose imports map a bare name to a "./" path) and exactly ONE inline <script type="module">, no other script, no <script src>, no <link>, and no
// src= or href= attribute that names anything but a "#fragment" or a data: URL. WHAT IT REFUSES, BY NAME (each has a fixture in the pure gate): a specifier it cannot resolve (not "./", "../" or in the import map; an
// absolute path, an http(s): URL, node:, data:, blob:), a module that is missing, an import cycle (a blob graph cannot hold one), a dynamic import with a non-literal argument, a module text that already contains the
// escape the file uses (`<\/script` or `<\!--`), a CR or NUL in a module text, a second importmap or module script, a markup reference to a file, and a result over the byte cap (2,600,000 by default).
//
// THE ESCAPE (reversible, and the tool refuses a text it would not reverse): `</script` (any case) is written `<\/script` and `<!--` is written `<\!--` inside the embedded text; the loader undoes both.
// The output carries no timestamp, no path of this machine and no version of this tool beyond MARK, so building the same sources twice gives the same bytes.
//
// Run: node tools/ship/standalonePage.mjs <page.html> [--out <file>] [--max-bytes <n>] [--check]
//      --check builds in memory and exits 1 if the file at --out (default <page>-standalone.html beside the page) is not that build, 0 if it is. Without --check it writes the file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";

export const MARK = "swek-standalone-1";
export const MAX_BYTES = 2600000;
const sha = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

/** The escape the file uses for module text, and its inverse. */
export const escapeText = (t) => t.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");
export const unescapeText = (t) => t.replace(/<\\\/(script)/gi, "</$1").replace(/<\\!--/g, "<!--");

/** Every module specifier of a source: [{ start, end, spec, kind }] with start..end the characters of the specifier INSIDE its quotes, in source order. Dynamic imports with a non-literal argument are `unresolvable`. */
export function scanSpecifiers(source) {
    const found = [], push = (m, group, kind) => { const spec = m[group], at = m.index + m[0].lastIndexOf(spec); found.push({ start: at, end: at + spec.length, spec, kind }); };
    const stat = /^[ \t]*(?:import|export)\b[^;"'`]*?\bfrom\s*(["'])([^"'\n]+)\1/gm;
    const side = /^[ \t]*import\s*(["'])([^"'\n]+)\1/gm;
    const dyn = /\bimport\s*\(\s*(["'])([^"'\n]+)\1\s*\)/g;
    let m;
    while ((m = stat.exec(source))) push(m, 2, "static");
    while ((m = side.exec(source))) push(m, 2, "side");
    while ((m = dyn.exec(source))) push(m, 2, "dynamic");
    const bad = /(^|[^\w$.])import\s*\(\s*(?!["'])/g, unresolvable = [];
    while ((m = bad.exec(source))) unresolvable.push(m.index + m[1].length);
    found.sort((a, b) => a.start - b.start);
    const seen = new Set(), unique = found.filter((f) => !seen.has(f.start) && seen.add(f.start));
    return { found: unique, unresolvable };
}

/** The posix path (no leading "./") a specifier names from `from` (a posix path under the root, or "" for the page), through the page's import map; throws a named Error otherwise. */
export function resolveSpec(from, spec, importmap = {}) {
    const dir = from.includes("/") ? from.slice(0, from.lastIndexOf("/")) : "";
    let target;
    if (spec.startsWith("./") || spec.startsWith("../")) target = path.posix.join(dir, spec);
    else if (Object.prototype.hasOwnProperty.call(importmap, spec)) {
        const mapped = importmap[spec];
        if (typeof mapped !== "string" || !(mapped.startsWith("./") || mapped.startsWith("../"))) throw new Error(`the import map names "${spec}" as "${mapped}", which is not a "./" path`);
        target = path.posix.join("", mapped);
    } else throw new Error(`the specifier "${spec}" in ${from || "the page"} is not "./", "../" or in the page's import map (absolute paths, URLs, node: and data: are refused)`);
    if (target.startsWith("../") || target === ".." || path.posix.isAbsolute(target)) throw new Error(`the specifier "${spec}" in ${from || "the page"} leaves the root`);
    return target;
}

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
/** The page's parts: { head (everything before the importmap and the module script), importmap, entryText, spans } or a thrown named Error. */
export function parsePage(html) {
    const scripts = [...html.matchAll(SCRIPT_RE)].map((m) => ({ attrs: m[1], body: m[2], start: m.index, end: m.index + m[0].length }));
    const type = (s) => { const t = /\btype\s*=\s*["']?([\w/+.-]+)/i.exec(s.attrs); return t ? t[1].toLowerCase() : ""; };
    for (const s of scripts) if (/\bsrc\s*=/i.test(s.attrs)) throw new Error("the page has a <script src>; a standalone page carries no file");
    const maps = scripts.filter((s) => type(s) === "importmap"), mods = scripts.filter((s) => type(s) === "module"), other = scripts.filter((s) => type(s) !== "importmap" && type(s) !== "module");
    if (other.length) throw new Error("the page has a script that is neither the import map nor the module script");
    if (maps.length > 1) throw new Error("the page has more than one import map");
    if (mods.length !== 1) throw new Error(`the page must have exactly one inline module script (it has ${mods.length})`);
    let importmap = {};
    if (maps.length) {
        try { const j = JSON.parse(maps[0].body); importmap = (j && j.imports) || {}; } catch (e) { throw new Error("the import map is not JSON"); }
        if (typeof importmap !== "object" || Array.isArray(importmap)) throw new Error("the import map's imports is not an object");
    }
    const rest = html.replace(SCRIPT_RE, "");
    if (/https?:\/\//i.test(rest)) throw new Error("the page's own markup names an http(s) URL");
    if (/<link\b/i.test(rest)) throw new Error("the page has a <link>; a standalone page carries no file");
    for (const m of rest.matchAll(/\b(?:src|href)\s*=\s*(["']?)([^"'\s>]*)/gi)) {
        const v = m[2];
        if (!(v.startsWith("#") || /^data:/i.test(v))) throw new Error(`the page's markup names a file or a URL (${(m[0].length > 60 ? m[0].slice(0, 57) + "..." : m[0])})`);
    }
    return { importmap, entry: mods[0], map: maps[0] || null, scripts };
}

/** The graph from the entry: modules in dependency order (every module after the ones it imports), each { path, text, deps: [[start, end, index]] }; the entry is last with path "#entry". */
export function buildGraph(root, entryText, importmap, read = (p) => fs.readFileSync(path.join(root, p), "utf8")) {
    const modules = [], index = new Map(), state = new Map();
    const visit = (file, text, chain) => {
        if (state.get(file) === 1) throw new Error(`an import cycle: ${[...chain, file].join(" -> ")} (a blob graph cannot hold a cycle)`);
        if (state.get(file) === 2) return index.get(file);
        state.set(file, 1);
        if (/\r/.test(text)) throw new Error(`${file} has a carriage return (an HTML parser would change it)`);
        if (/\0/.test(text)) throw new Error(`${file} has a NUL character`);
        if (/<\\\/script/i.test(text) || /<\\!--/.test(text)) throw new Error(`${file} already contains the escape the file uses (<\\/script or <\\!--), which would not round-trip`);
        const { found, unresolvable } = scanSpecifiers(text);
        if (unresolvable.length) throw new Error(`${file} has a dynamic import with a non-literal argument, which cannot be resolved`);
        const deps = [];
        for (const f of found) {
            const target = resolveSpec(file === "#entry" ? "" : file, f.spec, importmap);
            let src;
            try { src = read(target); } catch (e) { throw new Error(`${file} imports ${target}, which is missing (${String((e && e.code) || e.message)})`); }
            deps.push([f.start, f.end, visit(target, src, [...chain, file])]);
        }
        const i = modules.length;
        modules.push({ path: file, text, deps });
        index.set(file, i); state.set(file, 2);
        return i;
    };
    visit("#entry", entryText, []);
    return modules;
}

const LOADER = `(function () {
  "use strict";
  var info = JSON.parse(document.getElementById("swek-modules").textContent), mods = info.modules, urls = [];
  var fail = function (e) { var m = "STANDALONE LOAD FAILED: " + String((e && e.message) || e); window.__swekStandaloneError = m; var s = document.getElementById("stat"); if (s) s.textContent = m; };
  try {
    for (var i = 0; i < mods.length; i++) {
      var text = document.getElementById("swek-src-" + i).textContent.replace(/<\\\\\\/(script)/gi, "</$1").replace(/<\\\\!--/g, "<!--");
      var deps = mods[i].deps.slice().sort(function (a, b) { return b[0] - a[0]; });
      for (var d = 0; d < deps.length; d++) text = text.slice(0, deps[d][0]) + urls[deps[d][2]] + text.slice(deps[d][1]);
      urls[i] = URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    }
    window.__swekStandalone = { modules: mods.length, scheme: location.protocol };
    import(urls[mods.length - 1]).catch(fail);
  } catch (e) { fail(e); }
})();`;

/**
 * Build the standalone file: { html, modules: [{ path, bytes, sha256 }], bytes } or a thrown named Error. `html` is the page's text; `root` the directory its paths are under; `read(path)` may be replaced by a gate.
 * The page's importmap and module script are replaced; everything else of the page is kept as it is.
 */
export function buildStandalone({ html, root, read, maxBytes = MAX_BYTES, name = "page" }) {
    const { importmap, entry, map } = parsePage(html);
    const modules = buildGraph(root, entry.body, importmap, read);
    const meta = { mark: MARK, page: name, modules: modules.map((m) => ({ path: m.path, bytes: Buffer.byteLength(m.text, "utf8"), sha256: sha(m.text), deps: m.deps })) };
    const blocks = modules.map((m, i) => `<script type="text/plain" id="swek-src-${i}">${escapeText(m.text)}</script>`).join("\n");
    const bundle = `<!-- ${MARK}: built by tools/ship/standalonePage.mjs from ${name} and ${modules.length - 1} modules; every module below is the repository file's text, not edited -->\n<script type="application/json" id="swek-modules">${JSON.stringify(meta)}</script>\n${blocks}\n<script>${LOADER}</script>`;
    // the importmap script is removed; the module script is replaced by the bundle (the replacement is made at the later of the two spans first so the earlier span's offsets hold)
    const spans = [{ s: entry.start, e: entry.end, t: bundle }, ...(map ? [{ s: map.start, e: map.end, t: "" }] : [])].sort((a, b) => b.s - a.s);
    let out = html;
    for (const sp of spans) out = out.slice(0, sp.s) + sp.t + out.slice(sp.e);
    if (!/<meta\s+charset\s*=\s*["']?utf-8/i.test(out)) throw new Error("the page has no <meta charset=\"utf-8\"> (the embedded modules are UTF-8 text)");
    const bytes = Buffer.byteLength(out, "utf8");
    if (bytes > maxBytes) throw new Error(`the standalone file would be ${bytes} bytes, over the cap of ${maxBytes}`);
    return { html: out, modules: meta.modules.map(({ path: p, bytes: b, sha256 }) => ({ path: p, bytes: b, sha256 })), bytes };
}

/** What a standalone file carries, read back: { mark, modules: [{ path, sha256, deps, text }] } (text decoded), or a thrown Error. */
export function readStandalone(html) {
    const m = /<script type="application\/json" id="swek-modules">([\s\S]*?)<\/script>/.exec(html);
    if (!m) throw new Error("no module table in the file");
    const meta = JSON.parse(m[1]);
    return { mark: meta.mark, page: meta.page, modules: meta.modules.map((mod, i) => { const t = new RegExp(`<script type="text/plain" id="swek-src-${i}">([\\s\\S]*?)</script>`).exec(html); if (!t) throw new Error(`module ${i} has no text block`); return { ...mod, text: unescapeText(t[1]) }; }) };
}

export const standalonePathOf = (page) => page.replace(/\.html$/, "-standalone.html");

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const cli = parseOrExit("standalonePage", { values: { "--out": "string", "--max-bytes": "number" }, flags: ["--check"], positional: true });
    if (cli.rest.length !== 1) { console.error("[standalonePage] give exactly one page: node tools/ship/standalonePage.mjs <page.html> [--out <file>] [--max-bytes <n>] [--check]"); process.exit(2); }
    const pagePath = path.resolve(process.cwd(), cli.rest[0]), root = path.dirname(pagePath), out = cli.values["--out"] ? path.resolve(process.cwd(), cli.values["--out"]) : standalonePathOf(pagePath);
    let built;
    try { built = buildStandalone({ html: fs.readFileSync(pagePath, "utf8"), root, name: path.basename(pagePath), maxBytes: cli.values["--max-bytes"] || MAX_BYTES }); }
    catch (e) { console.error(`[standalonePage] refused: ${e.message}`); process.exit(1); }
    if (cli.flags.has("--check")) {
        const have = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : null;
        const same = have === built.html;
        console.log(`[standalonePage] ${path.basename(out)} ${same ? "IS" : "IS NOT"} the build of ${path.basename(pagePath)} (${built.bytes} bytes, ${built.modules.length} modules)`);
        process.exit(same ? 0 : 1);
    }
    fs.writeFileSync(out, built.html);
    console.log(`[standalonePage] wrote ${path.basename(out)}: ${built.bytes} bytes, ${built.modules.length} modules (${built.modules.map((m) => m.path).join(", ")})`);
}
