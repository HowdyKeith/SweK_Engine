// WebGLEngine/tools/ship/winPathNative.mjs -- UNNUMBERED (the version is chosen at ship time; the gate is tools/ship/winPathNative-selfcheck.mjs; registered in brain/WIN_PATH_PROBE_2026-12-22.md)
//
// THE SECOND SHIM: EVERY PATH IS SPELT AS WINDOWS SPELLS IT, REAL ROOTS INCLUDED. Load it as `node --import tools/ship/winPathNative.mjs <gate>`, or through
// `node tools/ship/winPathLint.mjs --probe --native <gate> ...`. tools/ship/winPathShim.mjs respells path.join only for an invented root ("/x"), so a comparison built from a real root
// (path.join(ENG, "brain/a.jsonl").endsWith("brain/a.jsonl"): ten gates red on the rig at v4951) or from a relative path (path.join("tools", "ship", "x.mjs"): bezierEasing, red on a laptop) was
// not reproduced here. This one reproduces, on a POSIX box:
//   1 path.*           node's own path.win32 functions; path.sep is a backslash. path.posix stays POSIX (on this box it is the SAME object as path, so it is replaced by a copy first).
//   2 the named paths  fileURLToPath, os.tmpdir, os.homedir, process.cwd, process.argv[1], fs.mkdtemp, fs.realpath, fs.readlink, a recursive fs.readdir and a made require's resolve answer in backslashes; pathToFileURL, createRequire and process.chdir take them.
//   3 fs               sync, callback, promise and stream calls take either separator, as Windows does.
//   4 children         the command, its path arguments, its environment and cwd are spelt back for the real operating system; a node child loads this shim too (NODE_OPTIONS) and gets its own arguments as written, so what it prints is native, as on Windows. A path put in process.env is spelt back in the real environment (native libraries read it).
//   5 no execute bit   fs.access with X_OK answers as existence, and a file's mode carries no execute bit.
// NOT REPRODUCED, said plainly: process.platform stays what it is (win32 would send a gate into taskkill and .exe branches this box cannot run), import.meta.dirname and filename, __dirname and __filename, path.delimiter, the drive letter, case-insensitive
// names, the 260-character limit, file locks, kill semantics, line endings. A gate that is the same under this shim is not proven green on Windows.
// THE ONE TRICK: node's loaders, start-up code and path functions call the public `path`, `fs` and `process` objects themselves. A patched function answers in POSIX when node asks: while node code it called runs (`raw` > 0), and when its caller is a node: frame.
// No exports on purpose: importing it is the act. Pure but for patching the built-in modules of the process that imports it.
"use strict";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import url from "node:url";
import cp from "node:child_process";
import module from "node:module";

const Module = module.Module || module, real = { ...path }, TOPS = fs.readdirSync("/").filter((n) => /^[A-Za-z0-9._-]+$/.test(n));
const SELF = url.pathToFileURL(url.fileURLToPath(import.meta.url)).href, realCwd = process.cwd.bind(process), existsReal = fs.existsSync;
let raw = 0;
const asNode = (f, self, args) => { raw++; try { return Reflect.apply(f, self, args); } finally { raw--; } };
/** Is the caller of the patched function node's own code, or an installed package's? (Node's loaders and start-up code call the public path, fs and process objects and need POSIX answers; a package such as Playwright hands paths to native programs.) Frame 1 is this function, 2 the patched one, 3 its caller. */
const askedByNode = () => { const l = Error.stackTraceLimit; Error.stackTraceLimit = 3; const s = new Error().stack || ""; Error.stackTraceLimit = l; return /^\s*at (?:.*\()?(?:node:|.*\/node_modules\/)/.test(s.split("\n")[3] || ""); };
const fwd = (x) => (typeof x === "string" && x.includes("\\") ? x.replace(/\\/g, "/") : x);
const nat = (x) => (typeof x === "string" ? x.replace(/\//g, "\\") : x);

const TOP = new RegExp("(?<![\\\\\\w])\\\\{1,2}(" + TOPS.map((t) => t.replace(/[.\-]/g, "\\$&")).join("|") + ")(\\\\[^\\s\"'`;,|&<>()]*|(?=$|[\\s\"'`:;,]))", "g");
/** Text for something that is not node (a shell, git, python, a native library): a path under a directory of this box is spelt back wherever it stands, doubled backslashes (a path quoted into source) included. */
const textBack = (s) => (typeof s === "string" && s.includes("\\") ? s.replace(TOP, (m) => m.replace(/\\{1,2}/g, "/")) : s);

// ---- 1. path
path.posix = Object.assign(Object.create(null), real); path.posix.posix = path.posix; path.posix.win32 = path.win32;
// node's own Windows functions, not an imitation: win32.dirname keeps the slashes it was given, win32.join and resolve respell them, win32.relative ignores case. Node's code and packages get the POSIX function, with native arguments read.
for (const n of ["join", "resolve", "normalize", "relative", "dirname", "basename", "extname", "isAbsolute", "parse", "format"]) { const p = real[n], w = path.win32[n]; path[n] = function (...a) { return raw || askedByNode() ? asNode(p, path, a.map(fwd)) : asNode(w, path.win32, a); }; }
path.sep = "\\";

// ---- 2. the named paths
{ const f = url.fileURLToPath; url.fileURLToPath = function (...a) { const posix = raw || askedByNode(), r = asNode(f, url, a); return posix ? r : nat(r); }; }
{ const f = url.pathToFileURL; url.pathToFileURL = function (p, ...a) { return asNode(f, url, [fwd(p), ...a]); }; }
for (const n of ["tmpdir", "homedir"]) { const f = os[n]; os[n] = function () { const posix = raw || askedByNode(), r = asNode(f, os, []); return posix ? r : nat(r); }; }
process.cwd = function () { return raw || askedByNode() ? realCwd() : nat(realCwd()); };
{ const f = process.chdir; process.chdir = function (d) { return asNode(f, process, [fwd(d)]); }; }
if (typeof process.argv[1] === "string") { let v = process.argv[1]; Object.defineProperty(process.argv, 1, { configurable: true, enumerable: true, get() { return raw || askedByNode() ? fwd(v) : nat(v); }, set(x) { v = x; } }); }

// ---- 3 and 5. fs
const TWO = new Set(["copyFile", "rename", "cp", "link", "symlink"]), NATIVE_OUT = new Set(["mkdtemp", "realpath", "readlink"]);
const NOT_PATH = /^(?:[A-Z_]|f(?:chmod|chown|close|datasync|stat|sync|truncate|utimes)|close|read$|readSync|readv|write$|writeSync|writev|unwatchFile$|_to|exists$)/;
const noExec = (s) => { try { if (s && typeof s.isFile === "function" && s.isFile()) s.mode = typeof s.mode === "bigint" ? s.mode & ~0o111n : s.mode & ~0o111; } catch (e) { /* a frozen Stats keeps its bits */ } return s; };
const entries = (r, dir) => { if (!Array.isArray(r)) return r; for (const e of r) if (e && typeof e === "object" && typeof e.parentPath === "string") { try { e.parentPath = nat(e.parentPath); } catch (x) { /* read-only in this node */ } } return r.map(nat); };
const shape = (base) => (NATIVE_OUT.has(base) ? nat : base === "stat" || base === "lstat" ? noExec : base === "readdir" ? entries : (r) => r);
function wrapFs(owner, name, kind) {
    const f = owner[name]; if (typeof f !== "function" || NOT_PATH.test(name)) return;
    const base = name.replace(/Sync$/, "");
    const g = function (...a) {
        if (raw) return f.apply(this, a);
        const out = askedByNode() ? (r) => r : shape(base);
        a[0] = fwd(a[0]); if (TWO.has(base)) a[1] = fwd(a[1]);
        if (base === "access" && typeof a[1] === "number") a[1] &= ~fs.constants.X_OK;
        if (kind === "callback" && typeof a[a.length - 1] === "function") { const cb = a[a.length - 1]; a[a.length - 1] = function (err, r, ...rest) { return cb.call(this, err, err ? r : out(r), ...rest); }; }
        const r = asNode(f, this, a);
        return kind === "promise" && r && typeof r.then === "function" ? r.then(out) : kind === "sync" ? out(r) : r;
    };
    for (const k of Object.keys(f)) g[k] = f[k];   // realpathSync.native and the like
    if (typeof f.native === "function") g.native = function (...a) { a[0] = fwd(a[0]); const r = f.native.apply(this, a); return typeof r === "string" ? nat(r) : r; };
    owner[name] = g;
}
for (const n of Object.keys(fs)) wrapFs(fs, n, n.endsWith("Sync") || /^create|^watch|^opendir/.test(n) ? "sync" : "callback");
for (const n of Object.keys(fs.promises)) wrapFs(fs.promises, n, "promise");
{ const f = fs.exists; if (typeof f === "function") fs.exists = function (p, cb) { return asNode(f, fs, [fwd(p), cb]); }; }

// ---- node's CommonJS loader takes either separator; a require made here resolves to a native path
{ const f = Module._load; Module._load = function (...a) { a[0] = fwd(a[0]); return f.apply(this, a); }; }
{ const by = (f) => (t, k, ...a) => f(t, fwd(k), ...a); Module._cache = new Proxy(Module._cache, { get: by(Reflect.get), has: by(Reflect.has), set: (t, k, v) => { t[fwd(k)] = v; return true; }, deleteProperty: by(Reflect.deleteProperty) }); }   // delete require.cache[<native path>]
{ const f = module.createRequire, g = function (p) { const r = asNode(f, module, [fwd(p)]), res = r.resolve; r.resolve = Object.assign((...a) => nat(res(fwd(a[0]), ...a.slice(1))), res); return r; }; module.createRequire = g; if (Module !== module) Module.createRequire = g; }

// ---- 4. children
/** One argument, spelt back: as text, and a relative path when the whole argument names something that exists, or a file in a folder that does (one the program is about to write). */
const argBack = (s, cwd) => { const t = textBack(s); if (typeof t !== "string" || !t.includes("\\") || /\s/.test(t)) return t; const f = t.replace(/\\/g, "/"), at = real.resolve(cwd, f); return existsReal(at) || (/^[^/]+\/./.test(f) && existsReal(real.dirname(at))) ? f : t; };
/** A node child's arguments: the script (and what --import and -r load) for node's own loader; what follows the script, or code given with -e or -p, is the child's own and stays as written, as on Windows. */
const nodeArgs = (list) => { const out = [...list]; for (let i = 0; i < out.length; i++) { const v = String(out[i]); if (/^(-e|-p|-pe|--eval|--print)$/.test(v)) break; if (/^(-r|--require|--import|--loader|--experimental-loader)$/.test(v)) { i++; out[i] = fwd(out[i]); } else if (v.startsWith("-")) out[i] = /^--(import|require|loader)=/.test(v) ? fwd(v) : out[i]; else { out[i] = fwd(out[i]); break; } } return out; };
const isNode = (c) => c === process.execPath || /^node(\.exe)?$/.test(real.basename(String(fwd(c))));
if (process.env.SWEK_PRETEND_WIN32_HOST === undefined) process.env.SWEK_PRETEND_WIN32_HOST = "1";   // the two shims' own gates skip, as on a Windows host, the rows that load a shim: one inside another is read by nobody
const LOAD = "--import=" + SELF, withShim = (env) => (String(env.NODE_OPTIONS || "").includes("winPathNative.mjs") ? env : { ...env, NODE_OPTIONS: (env.NODE_OPTIONS ? env.NODE_OPTIONS + " " : "") + LOAD });
process.env.NODE_OPTIONS = withShim(process.env).NODE_OPTIONS;
// a path put in process.env reaches native code through the real environment (the Vulkan loader reads VK_ICD_FILENAMES), so the real value is spelt back and the program reads what it wrote
{ const wrote = new Map(); process.env = new Proxy(process.env, {
    set(t, k, v) { const b = textBack(typeof v === "symbol" ? v : String(v)); t[k] = b; if (b !== String(v)) wrote.set(k, String(v)); else wrote.delete(k); return true; },
    get(t, k) { return wrote.has(k) && !raw && !askedByNode() ? wrote.get(k) : t[k]; },
    deleteProperty(t, k) { wrote.delete(k); return delete t[k]; } }); }
for (const n of ["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync", "fork"]) {
    const f = cp[n];
    const g = function (...a) {
        const oi = a.findIndex((v, i) => i > 0 && v && typeof v === "object" && !Array.isArray(v)), o = oi > 0 ? { ...a[oi] } : null;
        if (o) { if (typeof o.cwd === "string") o.cwd = fwd(o.cwd); if (o.env) { o.env = withShim(o.env); for (const k of Object.keys(o.env)) o.env[k] = textBack(o.env[k]); } a[oi] = o; }
        const cwd = o && typeof o.cwd === "string" ? o.cwd : realCwd();
        a[0] = n === "exec" || n === "execSync" ? argBack(a[0], cwd) : fwd(a[0]);
        if (Array.isArray(a[1]) && n !== "fork") a[1] = isNode(a[0]) ? nodeArgs(a[1]) : a[1].map((s) => argBack(s, cwd));
        return asNode(f, this, a);
    };
    for (const k of Object.getOwnPropertySymbols(f)) Object.defineProperty(g, k, Object.getOwnPropertyDescriptor(f, k));   // util.promisify(exec) keeps its { stdout, stderr }
    cp[n] = g;
}
// node:sqlite opens its file in native code; loading it here prints its "experimental" warning, which is held back so that a gate's stderr is unchanged
{ const w = process.emitWarning; process.emitWarning = () => {}; let sq = null; try { sq = process.getBuiltinModule("node:sqlite"); } catch (e) { /* a node without it */ } process.emitWarning = w;
  if (sq && sq.DatabaseSync) { const D = sq.DatabaseSync; sq.DatabaseSync = class DatabaseSync extends D { constructor(p, ...a) { super(fwd(p), ...a); } }; } }
module.syncBuiltinESMExports();
// after the sync, so `import { sep }` holds the backslash: node loads some of its own fs code late (recursive rm and cp) and that code must read "/"
Object.defineProperty(path, "sep", { configurable: true, enumerable: true, get() { return raw || askedByNode() ? "/" : "\\"; } });
