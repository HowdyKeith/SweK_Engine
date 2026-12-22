// WebGLEngine/tools/ship/winPathNative.mjs -- UNNUMBERED (the version is chosen at ship time; the gate is tools/ship/winPathNative-selfcheck.mjs; registered in brain/WIN_PATH_PROBE_2026-12-22.md)
//
// THE SECOND SHIM: EVERY PATH IS SPELT AS WINDOWS SPELLS IT, REAL ROOTS INCLUDED. Load it as `node --import tools/ship/winPathNative.mjs <gate>`, or through
// `node tools/ship/winPathLint.mjs --probe --native <gate> ...`. tools/ship/winPathShim.mjs respells path.join only for an invented root ("/x"), so a comparison built from a real root
// (path.join(ENG, "brain/a.jsonl").endsWith("brain/a.jsonl"): ten gates red on the rig at v4951) or from a relative path (path.join("tools", "ship", "x.mjs"): bezierEasing, red on a laptop) was
// not reproduced here. This one reproduces, on a POSIX box:
//   1 path.*           every result in backslashes, every argument read with either separator; path.sep is a backslash. path.posix stays POSIX (on this box it is the SAME object as path, so it is replaced by a copy first).
//   2 the named paths  fileURLToPath, os.tmpdir, os.homedir, process.cwd, process.argv[1], fs.mkdtemp, fs.realpath, fs.readlink, a recursive fs.readdir and a made require's resolve answer in backslashes; pathToFileURL and createRequire take them.
//   3 fs               sync, callback, promise and stream calls take either separator, as Windows does.
//   4 children         the command, its path arguments and cwd are spelt back for the real operating system; a node child loads this shim too (NODE_OPTIONS), so what it prints is native, as on Windows.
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
const SELF = import.meta.url, realCwd = process.cwd.bind(process), existsReal = fs.existsSync;
let raw = 0;
const asNode = (f, self, args) => { raw++; try { return Reflect.apply(f, self, args); } finally { raw--; } };
/** Is the caller of the patched function node's own code? (Its loaders and start-up code call the public path, fs and process objects and need POSIX answers.) Frame 1 is this function, 2 the patched one, 3 its caller. */
const askedByNode = () => { const l = Error.stackTraceLimit; Error.stackTraceLimit = 3; const s = new Error().stack || ""; Error.stackTraceLimit = l; return /^\s*at (?:.*\()?node:/.test(s.split("\n")[3] || ""); };
const fwd = (x) => (typeof x === "string" && x.includes("\\") ? x.replace(/\\/g, "/") : x);
const nat = (x) => (typeof x === "string" ? x.replace(/\//g, "\\") : x);

// ---- 1. path
path.posix = Object.assign(Object.create(null), real); path.posix.posix = path.posix; path.posix.win32 = path.win32;
const pathFn = (name, out) => { const f = real[name]; path[name] = function (...a) { return raw || askedByNode() ? f.apply(path, a) : out(asNode(f, path, a.map(fwd))); }; };
for (const n of ["join", "resolve", "normalize", "relative", "dirname"]) pathFn(n, nat);
for (const n of ["basename", "extname", "isAbsolute"]) pathFn(n, (r) => r);
pathFn("parse", (r) => ({ ...r, root: nat(r.root), dir: nat(r.dir) }));
{ const f = real.format; path.format = function (o) { return raw ? f.call(path, o) : nat(asNode(f, path, [o])); }; }
path.sep = "\\";

// ---- 2. the named paths
{ const f = url.fileURLToPath; url.fileURLToPath = function (...a) { return raw ? f(...a) : nat(asNode(f, url, a)); }; }
{ const f = url.pathToFileURL; url.pathToFileURL = function (p, ...a) { return asNode(f, url, [fwd(p), ...a]); }; }
for (const n of ["tmpdir", "homedir"]) { const f = os[n]; os[n] = function () { return raw ? f() : nat(asNode(f, os, [])); }; }
process.cwd = function () { return raw || askedByNode() ? realCwd() : nat(realCwd()); };
if (typeof process.argv[1] === "string") { let v = process.argv[1]; Object.defineProperty(process.argv, 1, { configurable: true, enumerable: true, get() { return raw || askedByNode() ? fwd(v) : nat(v); }, set(x) { v = x; } }); }

// ---- 3 and 5. fs
const TWO = new Set(["copyFile", "rename", "cp", "link", "symlink"]), NATIVE_OUT = new Set(["mkdtemp", "realpath", "readlink"]);
const NOT_PATH = /^(?:[A-Z_]|f(?:chmod|chown|close|datasync|stat|sync|truncate|utimes)|close|read$|readSync|readv|write$|writeSync|writev|unwatchFile$|_to|exists$)/;
const noExec = (s) => { try { if (s && typeof s.isFile === "function" && s.isFile()) s.mode = typeof s.mode === "bigint" ? s.mode & ~0o111n : s.mode & ~0o111; } catch (e) { /* a frozen Stats keeps its bits */ } return s; };
const entries = (r, dir) => { if (!Array.isArray(r)) return r; for (const e of r) if (e && typeof e === "object" && typeof e.parentPath === "string") { try { e.parentPath = nat(e.parentPath); } catch (x) { /* read-only in this node */ } } return r.map(nat); };
const shape = (base) => (NATIVE_OUT.has(base) ? nat : base === "stat" || base === "lstat" ? noExec : base === "readdir" ? entries : (r) => r);
function wrapFs(owner, name, kind) {
    const f = owner[name]; if (typeof f !== "function" || NOT_PATH.test(name)) return;
    const base = name.replace(/Sync$/, ""), out = shape(base);
    const g = function (...a) {
        if (raw || (NATIVE_OUT.has(base) && askedByNode())) return f.apply(this, a);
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
{ const f = module.createRequire, g = function (p) { const r = asNode(f, module, [fwd(p)]), res = r.resolve; r.resolve = Object.assign((...a) => nat(res(fwd(a[0]), ...a.slice(1))), res); return r; }; module.createRequire = g; if (Module !== module) Module.createRequire = g; }

// ---- 4. children
const TOP = new RegExp("(?<![\\\\\\w])\\\\(" + TOPS.map((t) => t.replace(/[.\-]/g, "\\$&")).join("|") + ")(\\\\[^\\s\"'`;,|&<>()]*|(?=$|[\\s\"'`:;,]))", "g");
/** An argument with native paths in it, spelt back: a path under a directory of this box wherever it stands in the text, and a relative one when the whole argument names something that exists. */
const argBack = (s, cwd) => {
    if (typeof s !== "string" || !s.includes("\\")) return s;
    const t = s.replace(TOP, (m) => m.replace(/\\/g, "/"));
    return t.includes("\\") && !/\s/.test(t) && existsReal(real.posix.resolve(cwd, t.replace(/\\/g, "/"))) ? t.replace(/\\/g, "/") : t;
};
const LOAD = "--import=" + SELF, withShim = (env) => (String(env.NODE_OPTIONS || "").includes("winPathNative.mjs") ? env : { ...env, NODE_OPTIONS: (env.NODE_OPTIONS ? env.NODE_OPTIONS + " " : "") + LOAD });
process.env.NODE_OPTIONS = withShim(process.env).NODE_OPTIONS;
for (const n of ["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync", "fork"]) {
    const f = cp[n];
    const g = function (...a) {
        const oi = a.findIndex((v, i) => i > 0 && v && typeof v === "object" && !Array.isArray(v)), o = oi > 0 ? { ...a[oi] } : null;
        if (o) { if (typeof o.cwd === "string") o.cwd = fwd(o.cwd); if (o.env) o.env = withShim(o.env); a[oi] = o; }
        const cwd = o && typeof o.cwd === "string" ? o.cwd : realCwd();
        a[0] = n === "exec" || n === "execSync" ? argBack(a[0], cwd) : fwd(a[0]);
        if (Array.isArray(a[1])) a[1] = a[1].map((s) => argBack(s, cwd));
        return asNode(f, this, a);
    };
    for (const k of Object.getOwnPropertySymbols(f)) Object.defineProperty(g, k, Object.getOwnPropertyDescriptor(f, k));   // util.promisify(exec) keeps its { stdout, stderr }
    cp[n] = g;
}
module.syncBuiltinESMExports();
// after the sync, so `import { sep }` holds the backslash: node loads some of its own fs code late (recursive rm and cp) and that code must read "/"
Object.defineProperty(path, "sep", { configurable: true, enumerable: true, get() { return raw || askedByNode() ? "/" : "\\"; } });
