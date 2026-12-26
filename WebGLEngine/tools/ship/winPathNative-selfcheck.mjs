// WebGLEngine/tools/ship/winPathNative-selfcheck.mjs -- the gate of tools/ship/winPathNative.mjs (the native Windows path shim) and of --native in tools/ship/winPathLint.mjs (registered in brain/WIN_PATH_PROBE_2026-12-22.md).
// Every shimmed row runs a small program in a child node with the shim loaded and reads what it printed. On a Windows host those rows are SKIPPED by name: there the paths are native without a shim.
// SABOTAGE LOG (2026-12-22, 26 faults, each alone in an isolated checkout, restored md5-identical). "2-9" is the row that says the shimmed program did not finish: the fault broke it outright.
//   N1 join left POSIX -> 2, 6, 7, 10. N2 dirname respelt instead of node's own win32 -> 2. N3 fileURLToPath left POSIX -> 3. N4 process.cwd left POSIX -> 3. N5 promise calls not patched -> 2-9. N6 copyFile's second path not
//   spelt back -> 4, 9. N7 the recursive listing left POSIX -> 4. N8 X_OK asks for the bit -> 5, 10. N9 the mode keeps its bits -> 5. N10 a sealed environment loses the shim -> 6. N11 an environment value reaches a child
//   native -> 2-9. N12 process.env passes the native value on -> 2-9. N13 process.env reads back POSIX -> 6. N14 a node child's own arguments respelt -> 6. N15 a shell command left native -> 2-9. N16 doubled backslashes not spelt
//   back -> 2-9. N17 a relative argument left native -> 2-9 (this one was no sabotage at first: the gate found it in the shim, whose captured path.posix was the very object it had patched). N18 a package gets native answers -> 7.
//   N19 require.cache keys not read -> 7. N20 node:sqlite not patched -> 8, 9. N21 node:sqlite's warning reaches stderr -> 0 RED at first: row 8 removed that very line before it looked; it now asks for an empty stderr, of this program
//   and of one that never touches sqlite -> 8. N22 process.platform set to win32 -> 1, 2-9. N23 exec loses its promisify form -> 6. L1 --native runs the older shim -> 12. L2 --native on Windows runs anyway -> 12.
//   L3 probeGate ignores the shim it was given -> 10.
//   Second pass, rows 10b and 13: H1 the shim no longer says "Windows host" to the shims' own gates -> 10b (and, before the guard on that row, a gate that started itself without end). L4 the lint's own gate probed under --native -> 13, 10b. L5 left out without a word -> 13, 10b. L6 left out when named outright -> 13, 10b (10b runs this gate again, so it carries any red of rows 1, 12 and 13).
//   2026-12-26, row 3b: C1 process.chdir left taking POSIX paths only (as it was until then: peersCheckIn, the first gate here to call it, was red under the shim and right on Windows) -> 3b.
//   2026-12-26, row 6, a relative argument naming a file the program is about to write (rigRunner's `zip -q rig-out\\H99.zip`: it was left with its backslash, so the file landed beside the folder, and peerJobs' zip row was red under
//   the shim and right on Windows): C2 the folder rule taken out -> 6. C3 the guard that leaves a pattern such as \\d+ alone taken out -> 6.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import * as L from "./winPathLint.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const HERE = path.dirname(fileURLToPath(import.meta.url)), WIN = process.platform === "win32" || process.env.SWEK_PRETEND_WIN32_HOST === "1", CHILD = process.env.SWEK_WPN_CHILD === "1", J = JSON.stringify;
const text = fs.readFileSync(L.NATIVE, "utf8"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "winPathNative-"));
const run = (args, o = {}) => new Promise((done) => { const p = spawn(process.execPath, args, { cwd: tmp, timeout: 60000, ...o }); let out = "", err = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { err += d; }); p.on("close", (code) => done({ out, err, code })); });
const file = (name, body) => { const f = path.join(tmp, name); fs.writeFileSync(f, body); return f; };
const SHIM = ["--import", pathToFileURL(L.NATIVE).href];

console.log("winPathNative-selfcheck");
ok("1 the shim imports only node's own modules, exports nothing, leaves process.platform alone, and its head names what it does not reproduce",
   [...text.matchAll(/^import .* from "([^"]+)";$/gm)].every((m) => m[1].startsWith("node:")) && !/^export /m.test(text) && !/defineProperty\(process, "platform"/.test(text) && /NOT REPRODUCED, said plainly: process\.platform/.test(text) && ["__dirname", "drive letter", "file locks", "line endings"].every((w) => text.includes(w)));

const PROG = file("prog.mjs", `
import path, { join, sep } from "node:path"; import fs, { readFileSync } from "node:fs"; import fsp from "node:fs/promises"; import os from "node:os"; import { fileURLToPath, pathToFileURL } from "node:url"; import { createRequire } from "node:module";
import cp, { execFileSync, spawnSync, execSync, fork } from "node:child_process"; import { promisify } from "node:util";
const D = process.env.FIX, o = {}, t = (f) => { try { return f(); } catch (e) { return "THREW " + (e.code || e.message); } };
o.path = { real: join(D, "a/b"), rel: join("tools", "ship", "x.mjs"), relative: path.relative(D, D + "/a/b"), dirNative: path.dirname(join(D, "a")), dirSlash: path.dirname("/a/b/c"), base: path.basename(join(D, "a.txt")), abs: path.isAbsolute(join(D, "a")), norm: path.normalize("a/../b/c"), posix: path.posix.join("a", "b"), sep, sep2: path.sep, resolve: path.resolve("q"), parse: path.parse(join(D, "a.txt")).dir };
const self = fileURLToPath(import.meta.url), T = fs.mkdtempSync(join(os.tmpdir(), "wpnfix-"));
o.named = { self, tmp: os.tmpdir(), home: os.homedir(), cwd: process.cwd(), T, main: path.resolve(process.argv[1]) === self, href: pathToFileURL(process.argv[1]).href === import.meta.url, real: fs.realpathSync(T), rl: createRequire(import.meta.url).resolve("./cjs.cjs") };
{ const was = process.cwd(); o.moved = { to: t(() => (process.chdir(T), process.cwd())), here: path.resolve("q"), missing: t(() => process.chdir(join(T, "no"))), still: process.cwd() }; o.moved.back = t(() => (process.chdir(was), process.cwd() === was)); }
fs.writeFileSync(join(T, "a.txt"), "hello"); fs.mkdirSync(join(T, "d")); await fsp.writeFile(join(T, "d", "b.txt"), "deep"); fs.copyFileSync(join(T, "a.txt"), join(T, "d", "c.txt"));
o.fs = { sync: readFileSync(join(T, "a.txt"), "utf8"), promise: await fsp.readFile(join(T, "d", "b.txt"), "utf8"), callback: await new Promise((r) => fs.readFile(join(T, "a.txt"), "utf8", (e, s) => r(e ? e.code : s))), stream: await new Promise((r) => { let s = ""; fs.createReadStream(join(T, "a.txt")).on("data", (b) => { s += b; }).on("end", () => r(s)); }), list: fs.readdirSync(T, { recursive: true }).sort(), missing: t(() => readFileSync(join(T, "no.txt"))), copied: fs.existsSync(join(T, "d", "c.txt")) };
fs.chmodSync(join(T, "a.txt"), 0o755); o.exec = { mode: fs.statSync(join(T, "a.txt")).mode & 0o111 }; fs.chmodSync(join(T, "a.txt"), 0o644); o.exec.x = t(() => fs.accessSync(join(T, "a.txt"), fs.constants.X_OK) === undefined); o.exec.missing = t(() => fs.accessSync(join(T, "no.txt"), fs.constants.X_OK)); o.exec.promise = await fsp.access(join(T, "a.txt"), fs.constants.X_OK).then(() => true, (e) => e.code);
const code = "console.log(require('path').join('a','b') + ' ' + process.argv[1])", A = join(T, "a.txt");
process.env.WPN_FILE = A;
o.child = { node: execFileSync(process.execPath, ["-e", code, A], { encoding: "utf8" }).trim(), sealed: spawnSync(process.execPath, ["-e", code, "x"], { env: { PATH: process.env.PATH }, encoding: "utf8" }).stdout.trim(), script: execFileSync(process.execPath, [join(D, "echo.mjs"), A], { encoding: "utf8", cwd: T }).trim(), cat: execFileSync("cat", [A], { encoding: "utf8" }), shell: execSync('cat "' + A + '"', { encoding: "utf8" }), relative: execFileSync("cat", [join("d", "b.txt")], { encoding: "utf8", cwd: T }), made: (execFileSync("cp", [join("d", "b.txt"), join("d", "new.txt")], { cwd: T }), t(() => readFileSync(join(T, "d", "new.txt"), "utf8"))), pattern: execFileSync("printf", ["%s", "\\\\d+"], { encoding: "utf8", cwd: T }), envShell: execSync('cat "$WPN_FILE"', { encoding: "utf8" }), envSeen: process.env.WPN_FILE === A, envGiven: execSync('cat "$P2"', { encoding: "utf8", env: { ...process.env, P2: A } }), promisified: (await promisify(cp.exec)('cat "' + A + '"')).stdout, forked: await new Promise((r) => fork(join(D, "echo.mjs"), [A], { silent: true }).stdout.on("data", (b) => r(String(b).trim()))), quoted: execFileSync("sh", ["-c", "cat " + JSON.stringify(A).replace(/"/g, "")], { encoding: "utf8" }) };
const req = createRequire(import.meta.url), C = req.resolve("./cjs.cjs"), one = req("./cjs.cjs").n, two = req(C).n; delete req.cache[C]; o.cjs = { one, two, three: req(C).n, join: req(C).join, pkg: req("pkg").where };
const { DatabaseSync } = process.getBuiltinModule("node:sqlite") || {}; if (DatabaseSync) { const db = new DatabaseSync(join(T, "x.db")); db.exec("create table t(a)"); db.close(); o.sqlite = fs.existsSync(join(T, "x.db")); } else o.sqlite = null;
fs.rmSync(T, { recursive: true, force: true }); o.gone = !fs.existsSync(T); console.log(JSON.stringify(o));
`);
file("echo.mjs", `import path from "node:path"; console.log(path.join("a", "b") + " " + process.argv[2]);`);
file("cjs.cjs", `const path = require("path"); globalThis.__n = (globalThis.__n || 0) + 1; module.exports = { n: globalThis.__n, join: path.join("a", "b") };`);
fs.mkdirSync(path.join(tmp, "node_modules", "pkg"), { recursive: true }); fs.writeFileSync(path.join(tmp, "node_modules", "pkg", "index.js"), `const path = require("path"), os = require("os"); module.exports = { where: [path.join("a", "b"), path.sep, os.tmpdir(), path.basename("\\\\a\\\\b")] };`);
// THE CLASS, as three small gates: each is right on POSIX and wrong on Windows, with its repaired twin
const gate = (name, body) => file(name, `import path from "node:path"; import fs from "node:fs"; const D = ${J(tmp)}; let bad = 0; const ok = (n, c) => { console.log("  " + (c ? "PASS" : "FAIL") + "  " + n); if (!c) bad++; };\n${body}\nconsole.log(bad ? "red" : "all checks pass"); process.exit(bad ? 1 : 0);`);
gate("ends-bug-selfcheck.mjs", `ok("the output is where it belongs", path.join(D, "brain/out.jsonl").endsWith("brain/out.jsonl"));`);
gate("ends-fix-selfcheck.mjs", `ok("the output is where it belongs", path.join(D, "brain/out.jsonl").replace(/\\\\/g, "/").endsWith("brain/out.jsonl"));`);
gate("oneside-bug-selfcheck.mjs", `const owners = [D + "/tools/x.mjs"].map((f) => path.relative(D, f).replace(/\\\\/g, "/")); const want = path.join("tools", "x.mjs"); ok("one owner", owners[0] === want);`);
gate("oneside-fix-selfcheck.mjs", `const owners = [D + "/tools/x.mjs"].map((f) => path.relative(D, f).replace(/\\\\/g, "/")); ok("one owner", owners[0] === "tools/x.mjs");`);
fs.writeFileSync(path.join(tmp, "plain.txt"), "x", { mode: 0o644 });
gate("xbit-bug-selfcheck.mjs", `let x = true; try { fs.accessSync(path.join(D, "plain.txt"), fs.constants.X_OK); } catch { x = false; } ok("a file with no execute bit is refused", x === false);`);

const FIX = ["ends-bug", "ends-fix", "oneside-bug", "oneside-fix", "xbit-bug"];
if (WIN) for (const r of ["2 path", "3 named paths", "4 fs", "5 execute bit", "6 children", "7 CommonJS and packages", "8 node:sqlite", "9 no litter", "10 the class", "11 the older shim"]) console.log(`  SKIP  ${r}: this host is Windows (or pretends to be); its paths are native without the shim`);
else {
    const [quiet, r, plain, ...probes] = await Promise.all([run([...SHIM, file("quiet.mjs", `import path from "node:path"; console.log(path.join("a", "b"));`)]), run([...SHIM, PROG], { env: { ...process.env, FIX: tmp } }), run([PROG], { env: { ...process.env, FIX: tmp } }), ...FIX.map((f) => L.probeGate(`${f}-selfcheck.mjs`, { cwd: tmp, shim: L.NATIVE, timeout: 60000 })), L.probeGate("ends-bug-selfcheck.mjs", { cwd: tmp, timeout: 60000 })]);
    let o = null; try { o = JSON.parse(r.out); } catch { /* the row below prints what it said */ }
    const n = (s) => s.replace(/\//g, "\\"), all = (x) => x && Object.values(x);
    if (!o) ok("2-9 the program under the shim ran and printed its reading", false, r.err || r.out);
    else {
        const p = o.path, m = o.named;
        ok("2 !! every path function answers in backslashes for a real root and for a relative path; dirname keeps the slashes it was given, as Windows does; path.posix stays POSIX", p.real === n(`${tmp}/a/b`) && p.rel === "tools\\ship\\x.mjs" && p.relative === "a\\b" && p.dirNative === n(tmp) && p.dirSlash === "/a/b" && p.base === "a.txt" && p.abs === true && p.norm === "b\\c" && p.posix === "a/b" && p.sep === "\\" && p.sep2 === "\\" && p.resolve === n(`${tmp}/q`) && p.parse === n(tmp), J(p));
        ok("3 !! fileURLToPath, tmpdir, homedir, cwd, mkdtemp, realpath and a made require's resolve are native, and the main-module test still holds both ways it is written", [m.self, m.tmp, m.home, m.cwd, m.T, m.real, m.rl].every((x) => x.startsWith("\\") && !x.includes("/")) && m.self === n(PROG) && m.main && m.href, J(m));
        const v = o.moved;
        ok("3b !! process.chdir takes a native path, cwd then answers with that folder and a relative path resolves inside it; a folder that is not there is still ENOENT and moves nothing", v.to === m.T && v.here === `${m.T}\\q` && v.missing === "THREW ENOENT" && v.still === m.T && v.back === true, J(v));
        ok("4 !! sync, callback, promise and stream reads and writes take native paths; a recursive listing is native; a missing file is still ENOENT", o.fs.sync === "hello" && o.fs.promise === "deep" && o.fs.callback === "hello" && o.fs.stream === "hello" && o.fs.copied && o.fs.missing === "THREW ENOENT" && J(o.fs.list) === J(["a.txt", "d", "d\\b.txt", "d\\c.txt"]) && o.gone, J(o.fs));
        ok("5 !! no execute bit: a 0o755 file reads back without one, X_OK on a 0o644 file answers as existence (sync and promise), and a missing file is still refused", o.exec.mode === 0 && o.exec.x === true && o.exec.promise === true && o.exec.missing === "THREW ENOENT", J(o.exec));
        const A = `${m.T}\\a.txt`, c = o.child;
        ok("6 !! a node child prints native paths, with its environment sealed too, and gets its own arguments as written (-e, a script, fork); cat and a shell get paths they can open, as an argument, inside a command, relative to cwd (of a file that is there and of one it is about to write), quoted into source, and from an environment variable the program still reads as it wrote it",
           c.node === `a\\b ${A}` && c.sealed === "a\\b x" && c.script === `a\\b ${A}` && c.forked === `a\\b ${A}` && [c.cat, c.shell, c.envShell, c.envGiven, c.promisified, c.quoted].every((x) => x === "hello") && c.relative === "deep" && c.made === "deep" && c.pattern === "\\d+" && c.envSeen, J(c));
        ok("7 !! CommonJS sees native paths, a native key deletes from require.cache, and an installed package gets POSIX answers and reads a native path", o.cjs.one === 1 && o.cjs.two === 1 && o.cjs.three === 2 && o.cjs.join === "a\\b" && o.cjs.pkg[0] === "a/b" && o.cjs.pkg[1] === "/" && !o.cjs.pkg[2].includes("\\") && o.cjs.pkg[3] === "b", J(o.cjs));
        ok("8 node:sqlite opens a native path where it says, and the shim adds nothing to stderr", o.sqlite !== false && r.err === "" && r.code === 0 && quiet.err === "" && quiet.out === "a\\b\n", r.err + quiet.err);
        const odd = [tmp, HERE].flatMap((d) => fs.readdirSync(d)).filter((f) => f.includes("\\"));
        ok("9 !! nothing was left behind under a name with a backslash in it", odd.length === 0, odd.join(", "));
        ok("9b the same program without the shim is POSIX throughout, so rows 2 to 8 read the shim and not the program", (() => { const q = JSON.parse(plain.out); return all(q.path).concat(all(q.named)).every((x) => typeof x !== "string" || !x.includes("\\")) && q.exec.mode === 0o111 && q.exec.x === "THREW EACCES"; })());
    }
    const v = Object.fromEntries(FIX.map((f, i) => [f, probes[i].verdict]));
    ok("10 !! THE CLASS: the three bugs that reached a Windows box (a joined real root against a slashed ending; one side of a comparison normalised; the execute bit) are red only under this shim, and the two repaired forms are the same", ["ends-bug", "oneside-bug", "xbit-bug"].every((f) => v[f] === "RED ONLY UNDER THE WIN32 SPELLING") && v["ends-fix"] === "SAME" && v["oneside-fix"] === "SAME", J(v));
    // A CHILD OF THIS ROW NEVER STARTS ANOTHER (SWEK_WPN_CHILD): the first form of this row had no such guard, and the H1 sabotage, which takes the skip away, left the gate starting itself without end, dozens deep about a quarter of an hour later.
    const again = { ...process.env, SWEK_WPN_CHILD: "1" }, w = CHILD ? null : await run([fileURLToPath(import.meta.url)], { env: { ...again, SWEK_PRETEND_WIN32_HOST: "1" } }), inside = CHILD ? null : await run([...SHIM, fileURLToPath(import.meta.url)], { env: again });
    if (CHILD) ok("10b NOT RUN AGAIN: this is already the child of that row, and it should have skipped every shim row", false);
    else ok("10b this gate as a Windows host runs it, and as it runs under its own shim: exit 0, the ten shim rows skipped by name, rows 1 and 12 still read", [w, inside].every((x) => x.code === 0 && (x.out.match(/^  SKIP  /gm) || []).length === 10 && /^  PASS  1 /m.test(x.out) && /^  PASS  12 /m.test(x.out) && !/^  FAIL/m.test(x.out)), J([w.code, inside.code]) + w.err + inside.err);
    ok("11 the older shim reads the first of them SAME, which is why this one exists", probes[FIX.length].verdict === "SAME", probes[FIX.length].verdict);
}

{ const say = [], err = [], seen = [], red = (g) => ({ gate: g, plain: { fails: 0, code: 0 }, shim: { fails: 1, code: 1 }, verdict: "RED ONLY UNDER THE WIN32 SPELLING" }), io = { print: (t) => say.push(t), err: (t) => err.push(t), changed: () => ["a-selfcheck.mjs"], platform: "linux", probe: async (g, shim) => { seen.push(shim); return red(g); } };
  const a = await L.main(["--probe", "--native", "--changed"], io), b = await L.main(["--probe", "--changed"], io), c = await L.main(["--probe", "--native"], io), d = await L.main(["--probe", "--native", "--changed"], { ...io, platform: "win32" });
  ok("12 !! --native runs the probe under this shim and names it, without it the older shim runs; a red exits 1; --native alone is a usage error; on Windows it says the gate itself is the reading and exits 2",
     a === 1 && b === 1 && c === 2 && d === 2 && seen.length === 2 && seen[0] === L.NATIVE && seen[1] === L.SHIM && say[0].includes("winPathNative.mjs") && say[1].includes("winPathShim.mjs") && /this box IS Windows/.test(err[1]) && L.USAGE.includes("--native"), J([a, b, c, d])); }

{ const OWN = "tools/ship/winPathLint-selfcheck.mjs", go = async (argv) => { const say = [], seen = []; const code = await L.main(argv, { print: (t) => say.push(t), err: () => {}, platform: "linux", changed: () => ["a-selfcheck.mjs", OWN], gates: () => ["b-selfcheck.mjs", OWN], probe: async (g) => { seen.push(g); return { gate: g, plain: { fails: 0, code: 0 }, shim: { fails: 0, code: 0 }, verdict: "SAME" }; } }); return { code, seen: seen.join(), out: say.join("") }; };
  const a = await go(["--probe", "--native", "--changed"]), b = await go(["--probe", "--native", "--all"]), c = await go(["--probe", "--changed"]), d = await go(["--probe", "--native", OWN]);
  ok("13 !! under --native the lint's own gate, which loads the older shim itself, is left out of --changed and --all and NAMED as not probed; without --native, or named outright, it is probed", a.code === 0 && a.seen === "a-selfcheck.mjs" && b.seen === "b-selfcheck.mjs" && [a, b].every((x) => x.out.includes("NOT PROBED  " + OWN)) && c.seen === "a-selfcheck.mjs," + OWN && d.seen === OWN && ![c, d].some((x) => x.out.includes("NOT PROBED")), J([a.seen, b.seen, c.seen, d.seen])); }

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exit(fails ? 1 : 0);
