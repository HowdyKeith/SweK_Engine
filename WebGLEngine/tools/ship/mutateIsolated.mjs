// WebGLEngine/tools/ship/mutateIsolated.mjs -- UNNUMBERED (the version is chosen at ship time). THE SABOTAGE HARNESS of the evade gates, as a library; its command is tools/ship/runMutateIsolated.mjs (no exports, on purpose: the library is the gate's) and its gate tools/ship/mutateIsolated-selfcheck.mjs.
// WHY IT EXISTS: a gate that cannot fail is decoration, and the evade rounds' gates are graded by changing the source they guard one token at a time (plus hand mutants) and counting what the gate does. The first harness lived in a session's scratchpad and was lost between sessions, so the sabotage logs in the gates' headers named a tool nobody could run again; this is that tool, kept.
// HOW IT IS SAFE, AND WHERE IT IS NOT: the harness itself writes nothing into the real tree. For each worker it builds a FARM: a copy of the engine directory made of symlinks, except the directory of the target (tools/ship), which is real and holds a symlink to each of its files, and the target itself, which is replaced by ONE REAL FILE holding the mutant. The gate runs from the farm with --preserve-symlinks and --preserve-symlinks-main, so every import of the target (and the gate's own spawned programs, which must pass the same flags) resolves to the mutant. The unmutated gate is run in the farm FIRST and must be green: a gate that is red before any mutation makes every verdict garbage, and the run is refused. *** BUT A MUTANT CAN WRITE THROUGH THE SYMLINKS. *** The farm's directories other than the target's are symlinks to the real ones, so a mutant of a COMMAND that writes a record (a gate that calls it without a write stub, with a mutant that skips a refusal) writes into the REAL tree: that happened on 2026-12-05, when a mutant of takeEvadeType.mjs wrote brain/subEvadeTypeHeld.json. The harness therefore (1) gives every gate process a WRITE GUARD, a preload (`GUARD_SOURCE`, written to the run's temp directory and loaded with NODE_OPTIONS --import) that refuses every file-system write, create, delete, rename, copy, symlink or write-open whose REAL path (symlinks resolved, also for a file that does not exist yet) is inside the real tree: a mutant that tries one gets `EROFS`, which kills it as a crash; the guard covers node's own fs functions (sync, callback, promises, streams, named ESM imports too) and NOT a child process that writes by itself (a shell redirect, `rm`): that is what (2) is for; and (3) takes a SNAPSHOT of the real tree (every file's size and modification time, node_modules and .git skipped) before the run and again after it, and reports every file created, modified or removed in between (`touched`); the command says so loudly and exits 4. It does not delete or restore anything: what a mutant wrote is the reader's to remove. A file changed by a person during the run is reported too. A gate that writes into the real tree ON PURPOSE is refused by the guard at the CONTROL run (nothing is run: `crash`, EROFS); `guard: false` (the command's --no-guard) runs it unguarded, the snapshot still watching.
// THE VERDICTS: a mutant is INVALID when it does not parse (node --check): nobody could ship it and it is counted neither as killed nor as alive; RED when the gate prints a line starting `  FAIL`; HANG when it does not end in the time allowed (killed); CRASH when it ends without a FAIL line and without `all checks pass` (a throw, a missing module: killed; its detail is the first stderr line that starts with an error name, else the first that mentions one, else the start of stderr, else the exit code); ALIVE when it exits 0 and prints `all checks pass`. An ALIVE mutant is a hole in the gate or an EQUIVALENT mutant (one that changes nothing the gate could see): which, is judged by hand and said in the gate's header.
// WHAT IT DOES NOT DO: it mutates ONE target file; it knows the tokens listed below and nothing else (the hand mutants carry the rest); its scanner skips line and block comments and understands strings, template literals (nested ones too) and the token kinds listed at `tokens`, and does NOT understand regular-expression literals (one with a quote or a double slash in it can make the scanner see a string where there is none: the mutants it then makes mostly do not parse and come back INVALID, which is the reason that verdict exists).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const WORD = /[A-Za-z0-9_$]/;

/** The mutable tokens of the code of a source, line comments and block comments skipped: [{ kind, start, end, text }] (start and end are the offsets of the text to replace). Kinds: num (digits, with a fraction when it has one; a name or a number with letters in it is not a number, and a bare fraction .5 is not a token), str (the text inside the quotes), tmpl (a static part of a template literal, raw; the code inside its ${} is scanned as code, nested templates, strings and braces included), op (=== !== && ||), not (a unary !, not the ! of != or !==), bool (the words true and false), meth (some or every after a dot and before a paren). */
export function tokens(s) {
    const out = [];
    scan(s, 0, out, false);
    return out;
}

/** The scanner: from index i to the end of the source, or (stop) to the `}` that closes the `${` it was called from, whose index it returns. */
function scan(s, i, out, stop) {
    let depth = 0;
    while (i < s.length) {
        const ch = s[i];
        if (s.startsWith("//", i)) { const j = s.indexOf("\n", i); if (j < 0) return s.length; i = j; continue; }
        if (s.startsWith("/*", i)) { const j = s.indexOf("*/", i + 2); if (j < 0) return s.length; i = j + 2; continue; }
        if (ch === '"' || ch === "'") { let j = i + 1; while (j < s.length && s[j] !== ch) { if (s[j] === "\\") j++; j++; } out.push({ kind: "str", start: i + 1, end: j, text: s.slice(i + 1, j) }); i = j + 1; continue; }
        if (ch === "`") { i = template(s, i, out); continue; }
        if (stop && ch === "{") depth++;
        if (stop && ch === "}") { if (depth === 0) return i; depth--; }
        const m3 = s.slice(i, i + 3), m2 = s.slice(i, i + 2);
        if (m3 === "===" || m3 === "!==") { out.push({ kind: "op", start: i, end: i + 3, text: m3 }); i += 3; continue; }
        if (m2 === "&&" || m2 === "||") { out.push({ kind: "op", start: i, end: i + 2, text: m2 }); i += 2; continue; }
        if (ch === "!" && s[i + 1] !== "=") { out.push({ kind: "not", start: i, end: i + 1, text: "!" }); i++; continue; }
        if (ch === "." && /\d/.test(s[i + 1] || "")) { i++; while (i < s.length && /\d/.test(s[i])) i++; continue; }
        if (WORD.test(ch)) {
            let j = i; while (j < s.length && WORD.test(s[j])) j++;
            const run = s.slice(i, j);
            if (/\d/.test(ch)) {
                let k = j;
                if (/^\d+$/.test(run) && s[j] === "." && /\d/.test(s[j + 1] || "")) { k = j + 1; while (k < s.length && /\d/.test(s[k])) k++; }
                if (/^\d+$/.test(run)) out.push({ kind: "num", start: i, end: k, text: s.slice(i, k) });
                i = k; continue;
            }
            if (run === "true" || run === "false") out.push({ kind: "bool", start: i, end: j, text: run });
            else if ((run === "some" || run === "every") && s[i - 1] === "." && s[j] === "(") out.push({ kind: "meth", start: i, end: j, text: run });
            i = j; continue;
        }
        i++;
    }
    return i;
}

/** A template literal from its opening backtick at i: its static parts (raw) and the code of its ${} expressions are pushed; returns the index after the closing backtick. */
function template(s, i, out) {
    let j = i + 1, seg = j;
    while (j < s.length && s[j] !== "`") {
        if (s[j] === "\\") { j += 2; continue; }
        if (s[j] === "$" && s[j + 1] === "{") { out.push({ kind: "tmpl", start: seg, end: j, text: s.slice(seg, j) }); j = scan(s, j + 2, out, true) + 1; seg = j; continue; }
        j++;
    }
    out.push({ kind: "tmpl", start: seg, end: j, text: s.slice(seg, j) });
    return j + 1;
}

/** Whether an open's flags write: a number by the PLATFORM's own constants (C is fs.constants: O_WRONLY or O_RDWR, O_CREAT or O_TRUNC -- O_CREAT is 64 on Linux and 256 on Windows), a string by w, a or +, none a read.
 *  2026-12-07: the guard tested the numbers 3, 64 and 512, Linux's, so on Windows an O_RDONLY | O_CREAT open made a file inside the guarded root (Greener's gate request). The guard below carries this function's own source. */
export function writesFlag(flags, C) { return typeof flags === "number" ? (flags & (C.O_WRONLY | C.O_RDWR)) !== 0 || (flags & C.O_CREAT) !== 0 || (flags & C.O_TRUNC) !== 0 : /[wa+]/.test(String(flags === undefined ? "r" : flags)); }

/** The write guard, as the source of the preload module each gate process gets (see the header): it needs MUTATE_GUARD_ROOT, the real tree. */
export const GUARD_SOURCE = String.raw`
import fs from "node:fs";
import path from "node:path";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
if (!process.env.MUTATE_GUARD_ROOT) throw new Error("MUTATE_GUARD_ROOT is not set: the write guard does not run without a root");
const ROOT = fs.realpathSync(process.env.MUTATE_GUARD_ROOT);
const asPath = (p) => (p instanceof URL ? fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : typeof p === "string" ? p : null);
const real = (p) => { let q = path.resolve(p); const tail = []; for (;;) { try { return path.join(fs.realpathSync(q), ...tail.reverse()); } catch { const up = path.dirname(q); if (up === q) return path.resolve(p); tail.push(path.basename(q)); q = up; } } };
const inside = (p) => { const r = real(p); return r === ROOT || r.startsWith(ROOT + path.sep); };
const refuse = (name, p) => { const e = new Error("EROFS: the sabotage harness refuses " + name + " on " + p + ": it is inside the real tree " + ROOT); e.code = "EROFS"; throw e; };
const POS = { writeFile: [0], appendFile: [0], truncate: [0], unlink: [0], rm: [0], rmdir: [0], mkdir: [0], rename: [0, 1], copyFile: [1], cp: [1], symlink: [1], link: [1], utimes: [0], chmod: [0], chown: [0], createWriteStream: [0], mkdtemp: [0] };
const WRITES = (flags) => (${writesFlag})(flags, fs.constants);
const guard = (obj, name, pos, flagsAt) => {
    const orig = obj[name];
    if (typeof orig !== "function") return;
    obj[name] = function (...a) {
        for (const i of pos) { const p = asPath(a[i]); if (p !== null && inside(p)) refuse(name, p); }
        if (flagsAt !== undefined) { const p = asPath(a[0]); if (p !== null && WRITES(a[flagsAt]) && inside(p)) refuse(name, p); }
        return orig.apply(this, a);
    };
};
for (const [base, pos] of Object.entries(POS)) { guard(fs, base, pos); guard(fs, base + "Sync", pos); guard(fs.promises, base, pos); }
guard(fs, "openSync", [], 1); guard(fs, "open", [], 1); guard(fs.promises, "open", [], 1);
syncBuiltinESMExports();
`;

/** The files under `dir` as { relative path: "<mtimeMs>:<size>" } (a symlink by "-> <its target>"; node_modules and .git are skipped). */
export function snapshot(dir) {
    const out = {};
    const walk = (d, rel) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            if (e.name === "node_modules" || e.name === ".git") continue;
            const r = rel ? `${rel}/${e.name}` : e.name, full = path.join(d, e.name);
            if (e.isDirectory()) walk(full, r);
            else if (e.isSymbolicLink()) out[r] = "-> " + fs.readlinkSync(full);
            else { const st = fs.statSync(full); out[r] = `${st.mtimeMs}:${st.size}`; }
        }
    };
    walk(dir, "");
    return out;
}

/** What changed between two snapshots: [{ path, change }] in path order, change `created`, `modified` or `removed`. */
export function changes(before, after) {
    const out = [];
    for (const k of Object.keys(after)) { if (!(k in before)) out.push({ path: k, change: "created" }); else if (before[k] !== after[k]) out.push({ path: k, change: "modified" }); }
    for (const k of Object.keys(before)) if (!(k in after)) out.push({ path: k, change: "removed" });
    return out.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** The place of an offset as `L<line>:<column>`. */
export const lineCol = (s, at) => { const pre = s.slice(0, at); return `L${pre.split("\n").length}:${at - pre.lastIndexOf("\n")}`; };
const short = (t) => JSON.stringify(t.length > 28 ? t.slice(0, 25) + "..." : t);

/** What a token becomes: a number n to n+1 (a decimal keeps its number of decimals: 16.0 to 17.0, 2.5 to 3.5, 0.25 to 1.25), a string or template text of two characters or more has its last character raised by one, === to !==, !== to ===, && to ||, || to &&, true to false and back, a unary ! removed, some to every and back; null for a token with no mutant. */
export function mutantOf(t) {
    if (t.kind === "num") return /\./.test(t.text) ? (Number(t.text) + 1).toFixed(t.text.length - t.text.indexOf(".") - 1) : String(Number(t.text) + 1);
    if ((t.kind === "str" || t.kind === "tmpl") && t.text.length >= 2) return t.text.slice(0, -1) + String.fromCharCode(t.text.charCodeAt(t.text.length - 1) + 1);
    if (t.kind === "op") return { "===": "!==", "!==": "===", "&&": "||", "||": "&&" }[t.text];
    if (t.kind === "bool") return t.text === "true" ? "false" : "true";
    if (t.kind === "not") return "";
    if (t.kind === "meth") return t.text === "some" ? "every" : "some";
    return null;
}

/** The token mutants of a source: [{ name, source }]. */
export function tokenMutants(s) {
    const ms = [];
    for (const t of tokens(s)) {
        const to = mutantOf(t);
        if (to === null || to === undefined) continue;
        ms.push({ name: `tok ${lineCol(s, t.start)} ${t.kind} ${short(t.text)} -> ${short(to)}`, source: s.slice(0, t.start) + to + s.slice(t.end) });
    }
    return ms;
}

/** The hand mutants of a source: list is [{ name, find, replace }], `find` exactly once in the source (else an Error naming the mutant). Returns [{ name, source }]. */
export function handMutants(s, list) {
    return list.map((h, n) => {
        const at = s.indexOf(h.find), again = at < 0 ? -1 : s.indexOf(h.find, at + 1);
        if (at < 0 || again >= 0) throw new Error(`hand mutant ${n} (${h.name}): find occurs ${at < 0 ? "0" : "more than 1"} times`);
        return { name: `hand ${h.name}`, source: s.slice(0, at) + h.replace + s.slice(at + h.find.length) };
    });
}

/** The verdict of one run of a gate: { code, out, err, timedOut } -> { status, detail }. */
export function classify({ code, out, err, timedOut }, timeout = 0) {
    if (timedOut) return { status: "hang", detail: `no end in ${timeout} ms` };
    const fl = out.split("\n").filter((l) => l.startsWith("  FAIL"));
    if (code === 0 && /all checks pass/.test(out) && !fl.length) return { status: "alive", detail: "" };
    if (fl.length) return { status: "red", detail: `${fl.length} FAIL; first: ${fl[0].slice(8, 120)}` };
    const lines = err.split("\n");
    return { status: "crash", detail: (lines.find((l) => /^\w*Error\b/.test(l)) || lines.find((l) => /Error|error/.test(l)) || err.slice(0, 120) || `exit ${code}`).slice(0, 140) };
}

/** A farm of the engine directory `eng` for worker k under `iso`: symlinks to everything but the directory of the target (`shipRel`, default tools/ship, mirrored with a symlink to each file). Returns the farm's engine root. */
/**
 * v4939 -- THE FARM ON WINDOWS. The rig's verdict died building a farm: a symlink to a DIRECTORY needs administrator rights (or Developer Mode) there,
 * so `fs.symlinkSync` threw EPERM at the first one. On win32 a directory becomes a JUNCTION (no privilege needed; the write guard's realpath resolves it
 * into the real tree like a symlink, and `fs.rmSync` removes the junction, not what it points at), and a file is symlinked when the account may, else
 * COPIED -- a copy cannot write through to the real tree at all, so it is the safer of the two. Everywhere else nothing changes: a symlink, as before.
 */
export function linkInto(real, link, platform = process.platform) {
    if (platform !== "win32") { fs.symlinkSync(real, link); return "symlink"; }
    if (fs.statSync(real).isDirectory()) { fs.symlinkSync(real, link, "junction"); return "junction"; }
    try { fs.symlinkSync(real, link, "file"); return "symlink"; }
    catch (e) { if (e.code !== "EPERM") throw e; fs.copyFileSync(real, link); return "copy"; }
}

/** Whether the farm entry `link` stands for `real`: a symlink (or, on win32, a junction) naming it, or on win32 only a byte-identical copy of a file. Off win32 a copy is NOT accepted. */
export function linkedTo(link, real, platform = process.platform) {
    const st = fs.lstatSync(link);
    if (st.isSymbolicLink()) {
        const norm = (x) => { let y = path.resolve(x.replace(/^(\\\\\?\\|\\\?\?\\)/, "")); if (y.length > 1 && /[\\/]$/.test(y)) y = y.slice(0, -1); return platform === "win32" ? y.toLowerCase() : y; };
        return norm(fs.readlinkSync(link)) === norm(real);
    }
    return platform === "win32" && st.isFile() && fs.readFileSync(link).equals(fs.readFileSync(real));
}

export function makeFarm({ eng, iso, k, shipRel = "tools/ship" }) {
    const top = path.join(iso, `w${k}`), root = path.join(top, path.basename(eng));
    fs.rmSync(top, { recursive: true, force: true });
    const segs = shipRel.split("/");
    let realDir = eng, farmDir = root;
    fs.mkdirSync(root, { recursive: true });
    for (const seg of segs) {
        for (const e of fs.readdirSync(realDir)) if (e !== seg) linkInto(path.join(realDir, e), path.join(farmDir, e));
        realDir = path.join(realDir, seg); farmDir = path.join(farmDir, seg); fs.mkdirSync(farmDir);
    }
    for (const e of fs.readdirSync(realDir)) linkInto(path.join(realDir, e), path.join(farmDir, e));
    return root;
}

/** Whether a source parses as a module (node --check on a copy with the .mjs extension in `dir`). */
export function parses(source, dir) {
    const f = path.join(dir, `.check-${process.pid}.mjs`);
    fs.writeFileSync(f, source);
    try { return spawnSync(process.execPath, ["--check", f], { encoding: "utf8" }).status === 0; } finally { fs.rmSync(f, { force: true }); }
}

/** Runs the gate in a farm with the target replaced by `source` (null: the target as it is, the control) and returns { name, status, detail }. */
export function runGate({ root, shipRel = "tools/ship", gate, target, source, name, timeout, realTarget, guard = null, eng = null }) {
    return new Promise((resolve) => {
        const dir = path.join(root, shipRel), link = path.join(dir, target);
        if (source !== null) {
            if (!parses(source, dir)) { resolve({ name, status: "invalid", detail: "does not parse" }); return; }
            fs.rmSync(link); fs.writeFileSync(link, source);
        }
        const env = guard ? { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS ? process.env.NODE_OPTIONS + " " : ""}--import=${pathToFileURL(guard).href}`, MUTATE_GUARD_ROOT: eng } : process.env;
        const p = spawn(process.execPath, ["--preserve-symlinks", "--preserve-symlinks-main", path.join(dir, gate)], { cwd: root, env, stdio: ["ignore", "pipe", "pipe"] });
        let out = "", err = "", done = false, timedOut = false;
        const finish = (v) => { if (done) return; done = true; clearTimeout(tm); if (source !== null) { fs.rmSync(link); linkInto(realTarget, link); } resolve({ name, ...v }); };
        // v4939 -- A HUNG MUTANT'S VERDICT WAITS FOR ITS EXIT. This used to finish straight after p.kill(), so the farm's target was put back (and the next
        // mutant could be written into the same farm) while the killed gate might still be running. The kill is now VERIFIED by the process's own
        // 'exit' event, which fires once it has really ended even if a grandchild still holds its pipes (that is why 'close' is not used here).
        // If the gate itself has already exited (its pipes held open by a grandchild), 'exit' will not fire again: it is dead, so the verdict is given now.
        const tm = setTimeout(() => {
            timedOut = true;
            const hang = () => finish(classify({ code: null, out, err, timedOut }, timeout));
            if (p.exitCode !== null || p.signalCode !== null) { hang(); return; }
            p.once("exit", hang); p.kill("SIGKILL");
        }, timeout);
        p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
        p.on("close", (code) => finish(classify({ code, out, err, timedOut }, timeout)));
    });
}

/** The whole run: { eng, iso, gate, target (basenames in shipRel), mutants ([{ name, source }]), jobs, timeout, shipRel, log }. Returns { control, results, counts } or { control } with a control that is not alive (nothing else is run). The write guard is on unless `guard` is false. The farms and the guard file are removed at the end, and `touched` (see the header) lists what changed in the real tree `eng` meanwhile. */
export async function runMutants({ eng, iso, gate, target, mutants, jobs = 4, timeout = 180000, shipRel = "tools/ship", guard = true, log = () => {} }) {
    const realTarget = path.join(eng, shipRel, target), before = snapshot(eng), guardFile = guard ? path.join(iso, "guard.mjs") : null;
    if (guard) { fs.mkdirSync(iso, { recursive: true }); fs.writeFileSync(guardFile, GUARD_SOURCE); }
    const opt = { guard: guardFile, eng: fs.realpathSync(eng) }, roots = Array.from({ length: jobs }, (_, k) => makeFarm({ eng, iso, k, shipRel }));
    let res;
    try {
        const control = await runGate({ root: roots[0], shipRel, gate, target, source: null, name: "control", timeout, realTarget, ...opt });
        if (control.status !== "alive") { res = { control }; return res; }
        const results = []; let next = 0;
        await Promise.all(roots.map(async (root) => {
            for (;;) {
                const m = mutants[next++]; if (!m) return;
                const r = await runGate({ root, shipRel, gate, target, source: m.source, name: m.name, timeout, realTarget, ...opt }); results.push(r);
                log(`  ${r.status.toUpperCase().padEnd(7)} ${m.name}${r.detail ? "   " + r.detail : ""}`);
            }
        }));
        const count = (s) => results.filter((r) => r.status === s).length;
        res = { control, results, counts: { total: mutants.length, red: count("red"), crash: count("crash"), hang: count("hang"), alive: count("alive"), invalid: count("invalid") } };
        return res;
    } finally {
        for (let k = 0; k < jobs; k++) fs.rmSync(path.join(iso, `w${k}`), { recursive: true, force: true });
        if (guardFile) fs.rmSync(guardFile, { force: true });
        if (res) res.touched = changes(before, snapshot(eng));
    }
}
