// WebGLEngine/tools/ship/mutateIsolated.mjs -- UNNUMBERED (the version is chosen at ship time). THE SABOTAGE HARNESS of the evade gates, as a library; its command is tools/ship/runMutateIsolated.mjs (no exports, on purpose: the library is the gate's) and its gate tools/ship/mutateIsolated-selfcheck.mjs.
// WHY IT EXISTS: a gate that cannot fail is decoration, and the evade rounds' gates are graded by changing the source they guard one token at a time (plus hand mutants) and counting what the gate does. The first harness lived in a session's scratchpad and was lost between sessions, so the sabotage logs in the gates' headers named a tool nobody could run again; this is that tool, kept.
// HOW IT IS SAFE: it never touches the real tree. For each worker it builds a FARM: a copy of the engine directory made of symlinks, except the directory of the target (tools/ship), which is real and holds a symlink to each of its files, and the target itself, which is replaced by ONE REAL FILE holding the mutant. The gate runs from the farm with --preserve-symlinks and --preserve-symlinks-main, so every import of the target (and the gate's own spawned programs, which must pass the same flags) resolves to the mutant. The unmutated gate is run in the farm FIRST and must be green: a gate that is red before any mutation makes every verdict garbage, and the run is refused.
// THE VERDICTS: a mutant is INVALID when it does not parse (node --check): nobody could ship it and it is counted neither as killed nor as alive; RED when the gate prints a line starting `  FAIL`; HANG when it does not end in the time allowed (killed); CRASH when it ends without a FAIL line and without `all checks pass` (a throw, a missing module: killed); ALIVE when it exits 0 and prints `all checks pass`. An ALIVE mutant is a hole in the gate or an EQUIVALENT mutant (one that changes nothing the gate could see): which, is judged by hand and said in the gate's header.
// WHAT IT DOES NOT DO: it mutates ONE target file; it knows the tokens listed below and nothing else (the hand mutants carry the rest); its scanner does not understand regular-expression literals (one with a quote or a double slash in it can make the scanner see a string where there is none: the mutants it then makes mostly do not parse and come back INVALID, which is the reason that verdict exists).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const WORD = /[A-Za-z0-9_$]/;

/** The mutable tokens of the code of a source, comments skipped: [{ kind, start, end, text }] (start and end are the offsets of the text to replace). Kinds: num, str (the text inside the quotes), tmpl (a static part of a template literal; the expressions in `${}` are scanned as code), op (=== !== && ||), not (a unary !), bool, meth (some / every after a dot). */
export function tokens(s, off = 0, out = []) {
    let i = 0;
    while (i < s.length) {
        if (s.startsWith("//", i)) { const j = s.indexOf("\n", i); if (j < 0) break; i = j; continue; }
        const ch = s[i];
        if (ch === '"' || ch === "'") { let j = i + 1; while (j < s.length && s[j] !== ch) { if (s[j] === "\\") j++; j++; } out.push({ kind: "str", start: off + i + 1, end: off + j, text: s.slice(i + 1, j) }); i = j + 1; continue; }
        if (ch === "`") {
            let j = i + 1, seg = j;
            while (j < s.length && s[j] !== "`") {
                if (s[j] === "\\") { j += 2; continue; }
                if (s[j] === "$" && s[j + 1] === "{") {
                    out.push({ kind: "tmpl", start: off + seg, end: off + j, text: s.slice(seg, j) });
                    let d = 1, k = j + 2; while (k < s.length && d > 0) { if (s[k] === "{") d++; else if (s[k] === "}") d--; k++; }
                    tokens(s.slice(j + 2, k - 1), off + j + 2, out); j = k; seg = j; continue;
                }
                j++;
            }
            out.push({ kind: "tmpl", start: off + seg, end: off + j, text: s.slice(seg, j) }); i = j + 1; continue;
        }
        const m3 = s.slice(i, i + 3), m2 = s.slice(i, i + 2);
        if (m3 === "===" || m3 === "!==") { out.push({ kind: "op", start: off + i, end: off + i + 3, text: m3 }); i += 3; continue; }
        if (m2 === "&&" || m2 === "||") { out.push({ kind: "op", start: off + i, end: off + i + 2, text: m2 }); i += 2; continue; }
        if (ch === "!" && s[i + 1] !== "=") { out.push({ kind: "not", start: off + i, end: off + i + 1, text: "!" }); i++; continue; }
        if (/\d/.test(ch) && (i === 0 || (!WORD.test(s[i - 1]) && s[i - 1] !== "."))) {
            const m = /^\d+(\.\d+)?/.exec(s.slice(i));
            if (!WORD.test(s[i + m[0].length] || " ")) out.push({ kind: "num", start: off + i, end: off + i + m[0].length, text: m[0] });
            i += m[0].length; continue;
        }
        if (/[A-Za-z_$]/.test(ch) && (i === 0 || !WORD.test(s[i - 1]))) {
            let j = i; while (j < s.length && WORD.test(s[j])) j++;
            const w = s.slice(i, j); if (w === "true" || w === "false") out.push({ kind: "bool", start: off + i, end: off + j, text: w });
            i = j; continue;
        }
        if (ch === ".") { const m = /^\.(some|every)\(/.exec(s.slice(i)); if (m) { out.push({ kind: "meth", start: off + i + 1, end: off + i + 1 + m[1].length, text: m[1] }); i += m[0].length; continue; } }
        i++;
    }
    return out;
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
    return { status: "crash", detail: (err.split("\n").find((l) => /Error|error/.test(l)) || err.slice(0, 120) || `exit ${code}`).slice(0, 140) };
}

/** A farm of the engine directory `eng` for worker k under `iso`: symlinks to everything but the directory of the target (`shipRel`, default tools/ship, mirrored with a symlink to each file). Returns the farm's engine root. */
export function makeFarm({ eng, iso, k, shipRel = "tools/ship" }) {
    const top = path.join(iso, `w${k}`), root = path.join(top, path.basename(eng));
    fs.rmSync(top, { recursive: true, force: true });
    const segs = shipRel.split("/");
    let realDir = eng, farmDir = root;
    fs.mkdirSync(root, { recursive: true });
    for (const seg of segs) {
        for (const e of fs.readdirSync(realDir)) if (e !== seg) fs.symlinkSync(path.join(realDir, e), path.join(farmDir, e));
        realDir = path.join(realDir, seg); farmDir = path.join(farmDir, seg); fs.mkdirSync(farmDir);
    }
    for (const e of fs.readdirSync(realDir)) fs.symlinkSync(path.join(realDir, e), path.join(farmDir, e));
    return root;
}

/** Whether a source parses as a module (node --check on a copy with the .mjs extension in `dir`). */
export function parses(source, dir) {
    const f = path.join(dir, `.check-${process.pid}.mjs`);
    fs.writeFileSync(f, source);
    try { return spawnSync(process.execPath, ["--check", f], { encoding: "utf8" }).status === 0; } finally { fs.rmSync(f, { force: true }); }
}

/** Runs the gate in a farm with the target replaced by `source` (null: the target as it is, the control) and returns { name, status, detail }. */
export function runGate({ root, shipRel = "tools/ship", gate, target, source, name, timeout, realTarget }) {
    return new Promise((resolve) => {
        const dir = path.join(root, shipRel), link = path.join(dir, target);
        if (source !== null) {
            if (!parses(source, dir)) { resolve({ name, status: "invalid", detail: "does not parse" }); return; }
            fs.rmSync(link); fs.writeFileSync(link, source);
        }
        const p = spawn(process.execPath, ["--preserve-symlinks", "--preserve-symlinks-main", path.join(dir, gate)], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
        let out = "", err = "", done = false, timedOut = false;
        const finish = (v) => { if (done) return; done = true; clearTimeout(tm); if (source !== null) { fs.rmSync(link); fs.symlinkSync(realTarget, link); } resolve({ name, ...v }); };
        const tm = setTimeout(() => { timedOut = true; p.kill("SIGKILL"); finish(classify({ code: null, out, err, timedOut }, timeout)); }, timeout);
        p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
        p.on("close", (code) => finish(classify({ code, out, err, timedOut }, timeout)));
    });
}

/** The whole run: { eng, iso, gate, target (basenames in shipRel), mutants ([{ name, source }]), jobs, timeout, shipRel, log }. Returns { control, results, counts } or { control } with a control that is not alive (nothing else is run). The farms are removed at the end. */
export async function runMutants({ eng, iso, gate, target, mutants, jobs = 4, timeout = 180000, shipRel = "tools/ship", log = () => {} }) {
    const realTarget = path.join(eng, shipRel, target), roots = Array.from({ length: jobs }, (_, k) => makeFarm({ eng, iso, k, shipRel }));
    try {
        const control = await runGate({ root: roots[0], shipRel, gate, target, source: null, name: "control", timeout, realTarget });
        if (control.status !== "alive") return { control };
        const results = []; let next = 0;
        await Promise.all(roots.map(async (root) => {
            for (;;) {
                const m = mutants[next++]; if (!m) return;
                const r = await runGate({ root, shipRel, gate, target, source: m.source, name: m.name, timeout, realTarget }); results.push(r);
                log(`  ${r.status.toUpperCase().padEnd(7)} ${m.name}${r.detail ? "   " + r.detail : ""}`);
            }
        }));
        const count = (s) => results.filter((r) => r.status === s).length;
        return { control, results, counts: { total: mutants.length, red: count("red"), crash: count("crash"), hang: count("hang"), alive: count("alive"), invalid: count("invalid") } };
    } finally { for (let k = 0; k < jobs; k++) fs.rmSync(path.join(iso, `w${k}`), { recursive: true, force: true }); }
}
