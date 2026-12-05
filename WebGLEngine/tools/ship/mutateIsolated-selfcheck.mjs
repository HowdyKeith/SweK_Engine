// WebGLEngine/tools/ship/mutateIsolated-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/mutateIsolated-selfcheck.mjs      (about 20 s: it runs the harness on a FIXTURE engine directory it builds in the system's temp directory -- a target of nine lines and a gate of six rows -- and never on the real tree)
//
// THE GATE OF THE SABOTAGE HARNESS tools/ship/mutateIsolated.mjs (library) and tools/ship/runMutateIsolated.mjs (command):
//   1 THE TOKENS    the scanner on a sample (every kind, the things that are NOT tokens: a digit in a name, a comment, `!=`, `.somewhere(`, `trueish`), offsets, lineCol, what each token becomes, the mutants of the fixture target one by one
//   2 THE HAND      the hand mutants apply once; a `find` that occurs 0 or 2 times is an Error that names the mutant
//   3 THE VERDICTS  classify (red, hang, alive, crash and the cases between) and parses
//   4 THE FARM      the farm's shape (symlinks but for the target's directory, which is real with a symlink to each file), a run puts the mutant in as one real file and puts the symlink back, an invalid mutant leaves everything as it was
//   4b THE SNAPSHOT the real tree's snapshot (every file's size and time, node_modules and .git skipped, symlinks by their target) and the changes between two (created, modified, removed), in path order
//   4c THE GUARD   the write guard preload, run on a probe: every kind of write whose real path is inside the guarded root is refused (EROFS: sync, callback, promises, streams, write-opens, renames either way, copies INTO the root, symlinks, a file URL, a Buffer path, a named ESM import, a write through a symlink that points into the root), writes outside the root and reads inside it go through, a sibling directory whose name starts with the root's is outside
//   5 THE RUN       runMutants on the fixture: the control, the exact verdict of every mutant (red, alive, crash, hang, invalid), the counts, the real fixture target unchanged, the farms removed, nothing touched in the real tree; a mutant that WRITES through a symlinked directory is refused by the write guard, and with the guard off (or by a child process the guard cannot see) it is reported (`touched`) and not deleted; a gate that writes into the real tree on purpose is refused at its control; a red or crashing control refuses and runs nothing
//   6 THE COMMAND   the usage and error exits, a run with a hand file and --out and --only, the exit 3 of a red control, the exit 4 and the warning line when the real tree changed (guard off), the guarded run, --no-guard, the temp directory left empty
//   7 THE SOURCE    the headers, ASCII, no clock and no Math.random in the library
// NOT CHECKED, said plainly: that the harness is exhaustive (it knows the token kinds of its header and the hand mutants it is given, nothing else), that a regular-expression literal is scanned (it is not), and the evade gates' own sabotage logs (those are in their headers).
//
// SABOTAGES (the harness is run on ITS OWN library with this gate, in isolated trees; run ONE AT A TIME):
//   (the pass is logged here when it has been run)
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as M from "./mutateIsolated.mjs";

// THIS GATE TESTS THE HARNESS IN ISOLATION. When the harness itself runs this gate (the sabotage pass of the harness on its own library) it hands the gate a write guard through NODE_OPTIONS and MUTATE_GUARD_ROOT; every child this gate starts would inherit that UNMUTATED guard and mask a mutant of the guard under test (the first pass of this gate on itself left 48 guard mutants alive for that reason). So the gate drops both before it starts anything.
delete process.env.NODE_OPTIONS; delete process.env.MUTATE_GUARD_ROOT;
let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const J = JSON.stringify;
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const made = [];
const tmp = (p) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), p)); made.push(d); return d; };

// ---- the fixture: an engine directory with a target and a gate, as the evade gates have them
const TARGET = ['"use strict";', '// comment: 7 "q" true', "export const LIMIT = 10;", 'export const NAME = "alpha";', "export const add = (a, b) => a + b;", "export const big = (n) => n >= LIMIT && n !== 13;", "export const flag = true;", "export const has = (xs) => xs.some((x) => x === 3);", "export const label = (n) => `n=${n}!`;", ""].join("\n");
const GATE = ['import fs from "node:fs";', 'import * as T from "./target.mjs";', "let fails = 0;", 'const ok = (l, c) => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}`); };', 'ok("add", T.add(2, 3) === 5);', 'ok("limit and big", T.LIMIT === 10 && T.big(10) === true && T.big(9) === false && T.big(13) === false);', 'ok("name", T.NAME === "alpha");', 'ok("has", T.has([1, 3]) === true && T.has([1, 2]) === false);', 'ok("label", T.label(4) === "n=4!");', 'ok("data through the farm", JSON.parse(fs.readFileSync(new URL("../../brain/data.json", import.meta.url), "utf8")).k === 1);', 'ok("the working directory is the farm root", fs.existsSync("brain/data.json"));', 'console.log(fails ? `\\n${fails} FAIL` : "\\nall checks pass");', "process.exit(fails ? 1 : 0);", ""].join("\n");
const VIA_GATE = ["import { viaOther } from \"./other.mjs\";", "const ok = viaOther(2, 3) === 5;", "console.log(`  ${ok ? \"PASS\" : \"FAIL\"}  via a symlinked module`);", "console.log(ok ? \"\\nall checks pass\" : \"\\n1 FAIL\");", "process.exit(ok ? 0 : 1);", ""].join("\n");
const WRITER_GATE = 'import fs from "node:fs";\nfs.writeFileSync(new URL("../../brain/legit.json", import.meta.url), "x");\nconsole.log("  PASS  wrote");\nconsole.log("\\nall checks pass");\n';
const CRASH_GATE = 'throw new Error("boom");\n';
const WRITE_RED_GATE = 'import fs from "node:fs";\nfs.writeFileSync(new URL("../../brain/legit.json", import.meta.url), "x");\nconsole.log("  FAIL  always");\nconsole.log("\\n1 FAIL");\nprocess.exit(1);\n';
const RED_GATE = 'console.log("  FAIL  always"); console.log("\\n1 FAIL"); process.exit(1);\n';
const HAND = [
    { name: "hang", find: "export const add = (a, b) => a + b;", replace: "export const add = (a, b) => { for (;;) {} };" },
    { name: "crash", find: 'export const NAME = "alpha";', replace: 'export const NAME = "alpha"; null.x;' },
    { name: "invalid", find: "export const LIMIT = 10;", replace: "export const LIMIT = ;" },
    { name: "crash two", find: "export const flag = true;", replace: "export const flag = true; null.y;" },
];
function fixture(gateSrc = GATE) {
    const eng = path.join(tmp("mutfix-"), "EngFix");
    fs.mkdirSync(path.join(eng, "tools", "ship"), { recursive: true }); fs.mkdirSync(path.join(eng, "brain"));
    fs.writeFileSync(path.join(eng, "tools", "ship", "target.mjs"), TARGET); fs.writeFileSync(path.join(eng, "tools", "ship", "target-selfcheck.mjs"), gateSrc); fs.writeFileSync(path.join(eng, "tools", "ship", "other.mjs"), 'import { add } from "./target.mjs";\nexport const viaOther = (a, b) => add(a, b);\n'); fs.writeFileSync(path.join(eng, "tools", "ship", "via-selfcheck.mjs"), VIA_GATE); fs.writeFileSync(path.join(eng, "brain", "data.json"), '{"k":1}');
    return eng;
}
const sample = ['const a1 = 12 + 3.5 + .5; // 99 "no" true', 'const s = "xy" + \'z\' + "\\"q\\"";', "const t = `a${f(7)}b${x ? \"w\" : 2}c`;", "if (!ok && !!no || a === 2 || b !== 3 || c != 4) { xs.some(f); ys.every(g); zs.somewhere(1); w.some; }", "true; false; trueish; 5x;"].join("\n");


const PROBE = `
import fs from "node:fs";
import path from "node:path";
import { writeFileSync as namedWrite } from "node:fs";
import { writeFile as namedPromWrite } from "node:fs/promises";
const [gr, go, gs] = process.argv.slice(2);
const out = {};
const t = (name, fn) => { try { fn(); out[name] = "ok"; } catch (e) { out[name] = e.code === "EROFS" ? "refused" : "error:" + e.code; } };
t("writeFileSync new inside", () => fs.writeFileSync(gr + "/new.txt", "x"));
t("writeFileSync existing inside", () => fs.writeFileSync(gr + "/exist.txt", "x"));
t("appendFileSync inside", () => fs.appendFileSync(gr + "/exist.txt", "x"));
t("mkdirSync inside", () => fs.mkdirSync(gr + "/newdir"));
t("rmSync inside", () => fs.rmSync(gr + "/exist.txt", { force: true }));
t("mkdirSync the root itself", () => fs.mkdirSync(gr));
t("linkSync inside", () => fs.linkSync(go + "/src.txt", gr + "/hl.txt"));
t("mkdtempSync inside", () => fs.mkdtempSync(gr + "/tmp-"));
t("cpSync outside to inside", () => fs.cpSync(go + "/src.txt", gr + "/cp.txt"));
t("utimesSync inside", () => fs.utimesSync(gr + "/exist.txt", 1, 1));
t("chmodSync inside", () => fs.chmodSync(gr + "/exist.txt", 0o644));
t("callback open w inside", () => fs.open(gr + "/co.txt", "w", () => {}));
t("openSync O_WRONLY alone inside", () => fs.openSync(gr + "/exist.txt", fs.constants.O_WRONLY));
t("openSync O_RDWR inside", () => fs.openSync(gr + "/exist.txt", fs.constants.O_RDWR));
t("openSync O_CREAT with O_RDONLY inside", () => fs.openSync(gr + "/oc.txt", fs.constants.O_RDONLY | fs.constants.O_CREAT));
t("openSync O_TRUNC with O_RDONLY inside", () => fs.openSync(gr + "/exist.txt", fs.constants.O_RDONLY | fs.constants.O_TRUNC));
t("unlinkSync inside", () => fs.unlinkSync(gr + "/exist.txt"));
t("rmdirSync inside", () => fs.rmdirSync(gr + "/sub"));
t("truncateSync inside", () => fs.truncateSync(gr + "/exist.txt", 0));
t("renameSync inside to inside", () => fs.renameSync(gr + "/exist.txt", gr + "/moved.txt"));
t("renameSync outside to inside", () => fs.renameSync(go + "/src.txt", gr + "/moved2.txt"));
t("renameSync inside to outside", () => fs.renameSync(gr + "/exist.txt", go + "/moved3.txt"));
t("copyFileSync outside to inside", () => fs.copyFileSync(go + "/src.txt", gr + "/copy.txt"));
t("symlinkSync inside", () => fs.symlinkSync("/x", gr + "/lnk2"));
t("createWriteStream inside", () => fs.createWriteStream(gr + "/s.txt"));
t("openSync w inside", () => fs.openSync(gr + "/o.txt", "w"));
t("openSync a inside", () => fs.openSync(gr + "/o.txt", "a"));
t("openSync r+ inside", () => fs.openSync(gr + "/exist.txt", "r+"));
t("openSync numeric write inside", () => fs.openSync(gr + "/o2.txt", fs.constants.O_WRONLY | fs.constants.O_CREAT));
t("named import writeFileSync inside", () => namedWrite(gr + "/n.txt", "x"));
t("through an outside symlink into the root", () => fs.writeFileSync(go + "/lnk/viaLink.txt", "x"));
t("a file URL inside", () => fs.writeFileSync(new URL("file://" + gr + "/u.txt"), "x"));
t("a Buffer path inside", () => fs.writeFileSync(Buffer.from(gr + "/b.txt"), "x"));
t("callback writeFile inside", () => fs.writeFile(gr + "/cb.txt", "x", () => {}));
t("writeFileSync outside", () => fs.writeFileSync(go + "/new.txt", "x"));
t("mkdirSync outside", () => fs.mkdirSync(go + "/newdir"));
t("rmSync outside", () => fs.rmSync(go + "/a.txt"));
t("renameSync outside to outside", () => fs.renameSync(go + "/new.txt", go + "/renamed.txt"));
t("copyFileSync inside to outside", () => fs.copyFileSync(gr + "/exist.txt", go + "/copied.txt"));
t("createWriteStream outside", () => fs.createWriteStream(go + "/s.txt").destroy());
t("openSync w outside", () => fs.closeSync(fs.openSync(go + "/o.txt", "w")));
t("a sibling whose name starts with the root's", () => fs.writeFileSync(gs + "/sib.txt", "x"));
t("readFileSync inside", () => fs.readFileSync(gr + "/exist.txt"));
t("existsSync inside", () => fs.existsSync(gr + "/exist.txt"));
t("readdirSync inside", () => fs.readdirSync(gr));
t("statSync inside", () => fs.statSync(gr + "/exist.txt"));
t("openSync r inside", () => fs.closeSync(fs.openSync(gr + "/exist.txt", "r")));
t("openSync no flags inside", () => fs.closeSync(fs.openSync(gr + "/exist.txt")));
t("openSync numeric read inside", () => fs.closeSync(fs.openSync(gr + "/exist.txt", fs.constants.O_RDONLY)));
t("writeFileSync to a file descriptor opened outside", () => { const fd = fs.openSync(go + "/fd.txt", "w"); try { fs.writeFileSync(fd, "x"); } finally { fs.closeSync(fd); } });
for (const [name, fn] of [["promises.writeFile inside", () => fs.promises.writeFile(gr + "/p.txt", "x")], ["fs/promises named writeFile inside", () => namedPromWrite(gr + "/pw.txt", "x")], ["promises.writeFile outside", () => fs.promises.writeFile(go + "/p.txt", "x")], ["promises.open w inside", () => fs.promises.open(gr + "/po.txt", "w")]]) {
    try { await fn(); out[name] = "ok"; } catch (e) { out[name] = e.code === "EROFS" ? "refused" : "error:" + e.code; }
}
out["no phantom functions"] = [typeof fs.createWriteStreamSync, typeof fs.promises.createWriteStream, typeof fs.cpSync].join();
console.log(JSON.stringify(out));
`;
const PROBE_REFUSED = ["writeFileSync new inside", "writeFileSync existing inside", "appendFileSync inside", "mkdirSync inside", "rmSync inside", "mkdirSync the root itself", "linkSync inside", "mkdtempSync inside", "cpSync outside to inside", "utimesSync inside", "chmodSync inside", "callback open w inside", "openSync O_WRONLY alone inside", "openSync O_RDWR inside", "openSync O_CREAT with O_RDONLY inside", "openSync O_TRUNC with O_RDONLY inside", "unlinkSync inside", "rmdirSync inside", "truncateSync inside", "renameSync inside to inside", "renameSync outside to inside", "renameSync inside to outside", "copyFileSync outside to inside", "symlinkSync inside", "createWriteStream inside", "openSync w inside", "openSync a inside", "openSync r+ inside", "openSync numeric write inside", "named import writeFileSync inside", "through an outside symlink into the root", "a file URL inside", "a Buffer path inside", "callback writeFile inside", "promises.writeFile inside", "fs/promises named writeFile inside", "promises.open w inside"];
const PROBE_OK = ["writeFileSync outside", "mkdirSync outside", "rmSync outside", "renameSync outside to outside", "copyFileSync inside to outside", "createWriteStream outside", "openSync w outside", "a sibling whose name starts with the root's", "readFileSync inside", "existsSync inside", "readdirSync inside", "statSync inside", "openSync r inside", "openSync no flags inside", "openSync numeric read inside", "writeFileSync to a file descriptor opened outside", "promises.writeFile outside"];

try {
    console.log("1. THE TOKENS");
    {
        const tk = M.tokens(sample);
        ok("!! the scanner finds, in order: 12, 3.5 (not the 1 of a1, not the 5 of .5, not the 99 or the \"no\" or the true of the comment); the strings xy, z and the escaped one (text kept raw); the template's static parts a, b, c and the code inside its ${} (7, \"w\", 2); the unary ! (three, not the ! of != ), the operators && || === !==, the numbers 2, 3, 4 (not the 5 of 5x), the methods some and every (not somewhere, not a some with no paren), the bools true and false (not trueish)", tk.map((t) => t.kind + ":" + t.text).join(" ") === 'num:12 num:3.5 str:xy str:z str:\\"q\\" tmpl:a num:7 tmpl:b str:w num:2 tmpl:c not:! op:&& not:! not:! op:|| op:=== num:2 op:|| op:!== num:3 op:|| num:4 meth:some meth:every num:1 bool:true bool:false');
        const kt = (src) => M.tokens(src).map((t) => t.kind + ":" + t.text).join(" ");
        ok("!! comments: a block comment (with an apostrophe, a quote, a number and a bool in it) is skipped, a line comment at the end of the source with no newline after it is skipped, an unterminated block comment ends the scan; nothing in them is a token", kt("a /* 7 'q' \"r\" true */ b // 8\n 9") === "num:9" && kt("x // 7 true") === "" && kt("1 /* 2") === "num:1" && kt("/* 5 */ 6") === "num:6" && kt("// 5\n6") === "num:6");
        ok("!! templates: a nested template in an expression (`a${`b${1}c`}d`), a string with a brace in an expression (`x${\"}\"}y`), an object literal in an expression (`p${{x:1}.x}q`), an escaped backtick (`p\\`q${2}`) and a lone $ and a lone { in the static text (`a$b{c${3}`) each scan to the right static parts and code", kt("`a${`b${1}c`}d`") === "tmpl:a tmpl:b num:1 tmpl:c tmpl:d" && kt("`x${\"}\"}y`") === "tmpl:x str:} tmpl:y" && kt("`p${{x:1}.x}q`") === "tmpl:p num:1 tmpl:q" && kt("`p\\`q${2}`") === "tmpl:p\\`q num:2 tmpl:" && kt("`a$b{c${3}`") === "tmpl:a$b{c num:3 tmpl:" && kt("`a${1}`&&2") === "tmpl:a num:1 tmpl: op:&& num:2");
        ok("!! a token right after another with no space between is found: \"a\"&&1, `a`||2, 'z'!==3, x===2&&y!==3||z, !a", kt('"a"&&1') === "str:a op:&& num:1" && kt("`a`||2") === "tmpl:a op:|| num:2" && kt("'z'!==3") === "str:z op:!== num:3" && kt("x===2&&y!==3||z") === "op:=== num:2 op:&& op:!== num:3 op:||" && kt("!a") === "not:!");
        ok("!! the start of a source and what a name is: a number at index 0 (12;), a bool at index 0 (true;), a method name at index 0 is not a method (some(1) has only the 1), $1 and x$2=3 (a $ is part of a name: only the 3), 5x is no number, .5 is no token, 3.5 and 1. are numbers (3.5; 1), a.b5 is no number", kt("12;") === "num:12" && kt("true;") === "bool:true" && kt("some(1)") === "num:1" && kt("$1") === "" && kt("x$2=3") === "num:3" && kt("5x") === "" && kt(".5") === "" && kt("3.5") === "num:3.5" && kt("1.") === "num:1" && kt("a.b5") === "" && kt("a.some(b); c.every(d)") === "meth:some meth:every" && kt("a.some; every(b)") === "");
        ok("!! the edges of the scanner: a stray closing brace at the top level does not end the scan (1 } 2 has both numbers); an empty block comment (/**/ 7) and a block comment that is followed at once by a token (/* c */7) end where they should; a block comment may not close on its own opener (/*/ 5 */ 6 has only the 6) and ends after its last character (/* a *//* b */ 8 has the 8: the second comment is not read as a line comment); an escaped backtick right before a ${} keeps the expression; a string that never ends runs to the end of the source; a ${} that never ends ends with the source", kt("1 } 2") === "num:1 num:2" && kt("/**/ 7") === "num:7" && kt("/* c */7") === "num:7" && kt("/*/ 5 */ 6") === "num:6" && kt("/* a *//* b */ 8") === "num:8" && kt("`\\`${2}`") === "tmpl:\\` num:2 tmpl:" && kt('1 "abc') === "num:1 str:abc" && kt("`a${1") === "tmpl:a num:1 tmpl:");
        ok("every token's offsets cut its own text out of the source", tk.every((t) => sample.slice(t.start, t.end) === t.text) && tk.length === 28);
        ok("lineCol: offset 0 is L1:1, the second line's second character is L2:2, a third-line token L3:1", M.lineCol("ab\ncd", 0) === "L1:1" && M.lineCol("ab\ncd", 4) === "L2:2" && M.lineCol("a\nb\nc", 4) === "L3:1");
        const mo = (kind, text) => M.mutantOf({ kind, text });
        ok("!! what a token becomes: 10 -> 11, 0 -> 1, 16.0 -> 17.0, 2.5 -> 3.5; a string or template text of two characters or more has its last character raised (ab -> ac, n= -> n>), a one-character one has no mutant; === !== && || swap; true false swap; ! is removed; some every swap; an unknown kind has none", mo("num", "10") === "11" && mo("num", "0") === "1" && mo("num", "16.0") === "17.0" && mo("num", "2.5") === "3.5" && mo("num", "0.25") === "1.25" && mo("num", "9.99") === "10.99" && mo("str", "ab") === "ac" && mo("tmpl", "n=") === "n>" && mo("str", "a") === null && mo("tmpl", "!") === null && mo("op", "===") === "!==" && mo("op", "!==") === "===" && mo("op", "&&") === "||" && mo("op", "||") === "&&" && mo("bool", "true") === "false" && mo("bool", "false") === "true" && mo("not", "!") === "" && mo("meth", "some") === "every" && mo("meth", "every") === "some" && mo("other", "x") === null);
        const tm = M.tokenMutants(TARGET);
        ok("!! the token mutants of the fixture target are these eleven, in order (the comment's 7, \"q\" and true are not tokens; the one-character template part ! has none)", J(tm.map((m) => m.name)) === J(['tok L1:2 str "use strict" -> "use stricu"', 'tok L3:22 num "10" -> "11"', 'tok L4:22 str "alpha" -> "alphb"', 'tok L6:38 op "&&" -> "||"', 'tok L6:43 op "!==" -> "==="', 'tok L6:47 num "13" -> "14"', 'tok L7:21 bool "true" -> "false"', 'tok L8:31 meth "some" -> "every"', 'tok L8:45 op "===" -> "!=="', 'tok L8:49 num "3" -> "4"', 'tok L9:30 tmpl "n=" -> "n>"']));
        ok("!! each token mutant is the target with exactly that token replaced and nothing else (the same prefix and suffix around the one changed span)", tm.every((m) => { let a = 0; while (a < TARGET.length && m.source[a] === TARGET[a]) a++; let b = 0; while (b < TARGET.length - a && m.source[m.source.length - 1 - b] === TARGET[TARGET.length - 1 - b]) b++; return m.source !== TARGET && TARGET.length - a - b <= 4 && m.source.length - a - b <= 6; }));
        const nm = (n) => M.tokenMutants('const s = "' + "x".repeat(n - 1) + 'y";')[0].name;
        ok("!! names keep up to 28 characters of a token and cut a longer one to 25 and `...`: a 28-character string is named whole, a 29-character one is cut", nm(28) === 'tok L1:12 str "' + "x".repeat(27) + 'y" -> "' + "x".repeat(27) + 'z"' && nm(29) === 'tok L1:12 str "' + "x".repeat(25) + '..." -> "' + "x".repeat(25) + '..."');
        const longTok = M.tokenMutants('const s = "' + "x".repeat(40) + '";')[0];
        ok("a long string is named with its first 25 characters and `...`", longTok.name === 'tok L1:12 str "' + "x".repeat(25) + '..." -> "' + "x".repeat(25) + '..."');
    }

    console.log("\n2. THE HAND MUTANTS");
    {
        const hm = M.handMutants("aXb", [{ name: "one", find: "X", replace: "YY" }]);
        ok("!! a hand mutant replaces its `find` once and is named `hand <name>`", hm.length === 1 && hm[0].name === "hand one" && hm[0].source === "aYYb");
        let e0 = "", e2 = "";
        try { M.handMutants("ab", [{ name: "a", find: "a", replace: "c" }, { name: "b", find: "zz", replace: "c" }]); } catch (e) { e0 = e.message; }
        try { M.handMutants("aXbX", [{ name: "c", find: "X", replace: "Y" }]); } catch (e) { e2 = e.message; }
        let eo = "", e0b = "";
        try { M.handMutants("aaa", [{ name: "o", find: "aa", replace: "b" }]); } catch (e) { eo = e.message; }
        try { M.handMutants("XaX", [{ name: "s", find: "X", replace: "Y" }]); } catch (e) { e0b = e.message; }
        ok("!! a `find` that occurs twice overlapping (aa in aaa), or twice with the first at index 0 (X in XaX), is an Error; one that occurs once AT index 0 applies (X in Xab -> Yab)", eo === "hand mutant 0 (o): find occurs more than 1 times" && e0b === "hand mutant 0 (s): find occurs more than 1 times" && M.handMutants("Xab", [{ name: "z", find: "X", replace: "Y" }])[0].source === "Yab");
        ok("!! a `find` that occurs 0 times is an Error naming the mutant (its index and name), and one that occurs twice likewise", e0 === "hand mutant 1 (b): find occurs 0 times" && e2 === "hand mutant 0 (c): find occurs more than 1 times");
    }

    console.log("\n3. THE VERDICTS");
    {
        const cl = (o, t) => M.classify({ code: 0, out: "", err: "", timedOut: false, ...o }, t);
        ok("!! a run that ends `all checks pass` with exit 0 is ALIVE; with a FAIL line it is RED (the count and the first label in the detail), whatever else it says; at exit 1 without a FAIL line, or at exit 0 without the sentence, it is a CRASH (the first Error line of stderr, else `exit <code>`); a run that did not end in time is a HANG (and says how long)", cl({ out: "  PASS  a\n\nall checks pass\n" }).status === "alive" && cl({ out: "  PASS  a\n  FAIL  two\n  FAIL  three\n\n2 FAIL\n", code: 1 }).detail === "2 FAIL; first: two" && cl({ out: "  FAIL  x\nall checks pass\n", code: 0 }).status === "red" && cl({ out: "  PASS  a\nall checks pass\n", code: 1 }).status === "crash" && cl({ out: "  PASS  a\n", code: 0 }).status === "crash" && cl({ code: 1, err: "foo\nTypeError: bad\n    at x" }).detail === "TypeError: bad" && cl({ code: 7 }).detail === "exit 7" && cl({ timedOut: true, out: "all checks pass\n" }, 1500).status === "hang" && cl({ timedOut: true }, 1500).detail === "no end in 1500 ms");
        ok("!! the cuts: a hang without a time says `no end in 0 ms`; a FAIL label is cut at 112 characters after the 8 of `  FAIL  `; the first Error line of stderr is cut at 140 and, with no Error line, the start of stderr at 120", cl({ timedOut: true }).detail === "no end in 0 ms" && cl({ out: "  FAIL  " + "x".repeat(200) + "\n", code: 1 }).detail === "1 FAIL; first: " + "x".repeat(112) && cl({ code: 1, err: "Error: " + "e".repeat(200) }).detail === "Error: " + "e".repeat(133) && cl({ code: 1, err: "z".repeat(200) }).detail === "z".repeat(120));
        ok("!! a crash's detail is the line that STARTS with an error name (`TypeError: bad`), not an earlier source line that merely mentions one (`const e = new Error(...)`); with no such line the first that mentions one; an error name in the middle of a line does not start it", cl({ code: 1, err: "file:///x.mjs:3\nconst e = new Error(\"boom\");\n          ^\n\nTypeError: bad\n    at y" }).detail === "TypeError: bad" && cl({ code: 1, err: "file:///x.mjs:3\nconst e = new Error(\"boom\");\nsomething" }).detail === 'const e = new Error("boom");' && cl({ code: 1, err: "a UnknownError here\nError: second" }).detail === "Error: second");
        const d = tmp("mutchk-");
        ok("!! parses: a module that parses is true (also one that would throw or never end if it were run: it is only checked) and a syntax error is false; the checked copy is removed", M.parses("export const a = 1;\n", d) === true && M.parses("null.x;\n", d) === true && M.parses("for (;;) {}\n", d) === true && M.parses("export const a = ;\n", d) === false && fs.readdirSync(d).length === 0);
    }

    console.log("\n4. THE FARM");
    {
        const eng = fixture(), iso = tmp("mutiso-"), root = M.makeFarm({ eng, iso, k: 3 }), real = (...p) => path.join(eng, ...p), farm = (...p) => path.join(root, ...p);
        const isLink = (p) => fs.lstatSync(p).isSymbolicLink(), isDir = (p) => fs.lstatSync(p).isDirectory();
        ok("!! the farm: its root is <iso>/w3/<the engine directory's own name> (here EngFix); brain is a symlink to the real brain; tools and tools/ship are REAL directories; every file in tools/ship (the target, its gate, the others) is a symlink to the real file", root === path.join(iso, "w3", "EngFix") && isLink(farm("brain")) && fs.readlinkSync(farm("brain")) === real("brain") && isDir(farm("tools")) && isDir(farm("tools", "ship")) && ["target.mjs", "target-selfcheck.mjs", "other.mjs", "via-selfcheck.mjs"].every((f) => isLink(farm("tools", "ship", f)) && fs.readlinkSync(farm("tools", "ship", f)) === real("tools", "ship", f)) && fs.readdirSync(farm("tools", "ship")).length === 4);
        const again = M.makeFarm({ eng, iso, k: 3 });
        ok("!! making a farm twice for the same worker replaces the first (no error, the same shape, no stale file left from the first: a stray file put in the old farm is gone)", (() => { fs.writeFileSync(farm("tools", "ship", "stray.txt"), "x"); const r2 = M.makeFarm({ eng, iso, k: 3 }); return r2 === again && !fs.existsSync(farm("tools", "ship", "stray.txt")) && fs.readdirSync(farm("tools", "ship")).length === 4 && isLink(farm("brain")); })());
        const before = sha(fs.readFileSync(real("tools", "ship", "target.mjs")));
        const mut = TARGET.replace("= 10;", "= 11;"), mut2 = TARGET.replace("a + b;", "a - b;");
        const run = (source, name = "m", timeout = 20000) => M.runGate({ root, gate: "target-selfcheck.mjs", target: "target.mjs", source, name, timeout, realTarget: real("tools", "ship", "target.mjs") });
        const r1 = await run(mut);
        ok("!! runGate with a mutant: the verdict is RED for that mutant; the target in the farm is a symlink to the real target again afterwards; the real target is byte for byte what it was", r1.status === "red" && r1.name === "m" && isLink(farm("tools", "ship", "target.mjs")) && fs.readlinkSync(farm("tools", "ship", "target.mjs")) === real("tools", "ship", "target.mjs") && sha(fs.readFileSync(real("tools", "ship", "target.mjs"))) === before);
        const r2 = await run(null, "control");
        ok("!! runGate with no source (the control) runs the target as it is: ALIVE, and the gate reads the fixture's data file through the farm", r2.status === "alive" && r2.name === "control");
        const r3 = await run("export const LIMIT = ;\n", "bad");
        ok("!! an invalid mutant is `invalid` (it does not parse), the gate is not run for it, the target in the farm is still the symlink, and no checked copy is left", r3.status === "invalid" && r3.detail === "does not parse" && isLink(farm("tools", "ship", "target.mjs")) && fs.readdirSync(farm("tools", "ship")).length === 4);
        const rv = await M.runGate({ root, gate: "via-selfcheck.mjs", target: "target.mjs", source: mut2, name: "via", timeout: 20000, realTarget: real("tools", "ship", "target.mjs") }), rv0 = await M.runGate({ root, gate: "via-selfcheck.mjs", target: "target.mjs", source: null, name: "via0", timeout: 20000, realTarget: real("tools", "ship", "target.mjs") });
        ok("!! a module that is itself a symlink in the farm and imports the target sees the MUTANT (the gate that reaches the target only through other.mjs goes red for a mutant of add, and is green for the control): this is what --preserve-symlinks is for", rv.status === "red" && rv0.status === "alive");
        const t4 = Date.now(), r4 = await run(TARGET.replace("export const add = (a, b) => a + b;", "export const add = (a, b) => { for (;;) {} };"), "spin", 1500), spent = Date.now() - t4;
        ok("!! a mutant that never ends is killed at the time allowed (not before it, not much after) and called a HANG; the symlink is put back after the kill", r4.status === "hang" && r4.detail === "no end in 1500 ms" && spent >= 1400 && spent < 2900 && isLink(farm("tools", "ship", "target.mjs")));
    }

    console.log("\n4b. THE SNAPSHOT");
    {
        const sd = tmp("mutsnap-");
        fs.mkdirSync(path.join(sd, "a", "b"), { recursive: true }); fs.writeFileSync(path.join(sd, "a", "b", "f.txt"), "hello"); fs.writeFileSync(path.join(sd, "top.txt"), "x");
        fs.mkdirSync(path.join(sd, "node_modules")); fs.writeFileSync(path.join(sd, "node_modules", "skip.js"), "y"); fs.mkdirSync(path.join(sd, ".git")); fs.writeFileSync(path.join(sd, ".git", "skip"), "z"); fs.symlinkSync("/some/target", path.join(sd, "lnk"));
        const s1 = M.snapshot(sd);
        ok("!! the snapshot lists every file under the directory with its modification time and size (`<ms>:<bytes>`), a symlink by `-> <target>`, and skips node_modules and .git: here exactly a/b/f.txt (5 bytes), lnk and top.txt (1 byte)", J(Object.keys(s1).sort()) === '["a/b/f.txt","lnk","top.txt"]' && /^\d+(\.\d+)?:5$/.test(s1["a/b/f.txt"]) && /^\d+(\.\d+)?:1$/.test(s1["top.txt"]) && s1.lnk === "-> /some/target");
        ok("!! no change is `[]`: two snapshots with nothing between them", J(M.changes(s1, M.snapshot(sd))) === "[]" && J(M.changes({}, {})) === "[]");
        fs.writeFileSync(path.join(sd, "a", "b", "f.txt"), "hello!"); fs.writeFileSync(path.join(sd, "a", "new.txt"), "n"); fs.rmSync(path.join(sd, "top.txt")); fs.rmSync(path.join(sd, "lnk")); fs.symlinkSync("/other/target", path.join(sd, "lnk"));
        ok("!! the changes between two snapshots, in path order: a file whose size changed is `modified`, a new one `created`, a deleted one `removed`, a symlink pointed elsewhere `modified`", J(M.changes(s1, M.snapshot(sd))) === J([{ path: "a/b/f.txt", change: "modified" }, { path: "a/new.txt", change: "created" }, { path: "lnk", change: "modified" }, { path: "top.txt", change: "removed" }]) && J(M.changes({ a: "1:1" }, { a: "2:1" })) === '[{"path":"a","change":"modified"}]' && J(M.changes({ a: "1:1", b: "1:1" }, {})) === '[{"path":"a","change":"removed"},{"path":"b","change":"removed"}]' && J(M.changes({}, { b: "1:1", a: "1:1" })) === '[{"path":"a","change":"created"},{"path":"b","change":"created"}]');
    }

    console.log("\n4c. THE GUARD");
    {
        const gr = tmp("mutgrd-"), go = tmp("mutgro-"), gd = tmp("mutgrs-"), gs = gr + "-sib"; made.push(gs); fs.mkdirSync(gs);
        fs.writeFileSync(path.join(gr, "exist.txt"), "e"); fs.mkdirSync(path.join(gr, "sub")); fs.writeFileSync(path.join(gr, "sub", "f.txt"), "f");
        fs.writeFileSync(path.join(go, "a.txt"), "a"); fs.writeFileSync(path.join(go, "src.txt"), "s"); fs.symlinkSync(gr, path.join(go, "lnk"));
        const guardFile = path.join(gd, "guard.mjs"), probeFile = path.join(gd, "probe.mjs"); fs.writeFileSync(guardFile, M.GUARD_SOURCE); fs.writeFileSync(probeFile, PROBE);
        const pr = spawnSync(process.execPath, ["--import", pathToFileURL(guardFile).href, probeFile, gr, go, gs], { encoding: "utf8", cwd: gr, env: { ...process.env, MUTATE_GUARD_ROOT: path.join(go, "lnk") }, timeout: 30000 });
        let got = null; try { got = JSON.parse(pr.stdout.trim().split("\n").pop()); } catch { got = null; }
        const want = Object.fromEntries([...PROBE_REFUSED.map((n) => [n, "refused"]), ...PROBE_OK.map((n) => [n, "ok"]), ["no phantom functions", "undefined,undefined,function"]]);
        ok("!! the guard refuses every write whose real path is inside the guarded root (the root given as a SYMLINK to it, the working directory inside it; 37 kinds, the root itself among them: sync, callback, promises, named imports, streams, write-opens by flag string and by number, renames and copies INTO the root, a rename OUT of it, symlinks, a file URL, a Buffer path, a write through a symlink outside that points in) and lets through the writes outside it, the reads inside it, and a sibling directory whose name starts with the root's, numeric read flags and a write to a file descriptor opened outside (17 kinds), and no function the guard has no business creating", pr.status === 0 && got !== null && J(Object.keys(got).sort()) === J(Object.keys(want).sort()) && Object.keys(want).every((k) => got[k] === want[k]), got === null ? pr.stderr.slice(0, 200) : Object.keys(want).filter((k) => got[k] !== want[k]).map((k) => `${k}: ${got[k]}`).join("; "));
        ok("!! and nothing inside the guarded root changed (exist.txt still `e`, sub/f.txt, nothing new: only exist.txt and sub), while the outside writes happened (renamed.txt, copied.txt, p.txt exist next to a.txt's directory)", fs.readdirSync(gr).sort().join() === "exist.txt,sub" && fs.readFileSync(path.join(gr, "exist.txt"), "utf8") === "e" && fs.readdirSync(path.join(gr, "sub")).join() === "f.txt" && ["renamed.txt", "copied.txt", "p.txt"].every((f) => fs.existsSync(path.join(go, f))) && fs.existsSync(path.join(gs, "sib.txt")));
        const envNo = { ...process.env }; delete envNo.MUTATE_GUARD_ROOT;
        const pn = spawnSync(process.execPath, ["--import", pathToFileURL(guardFile).href, probeFile, gr, go, gs], { encoding: "utf8", env: envNo, timeout: 30000 }), pn2 = spawnSync(process.execPath, ["--import", pathToFileURL(guardFile).href, probeFile, gr, go, gs], { encoding: "utf8", env: { ...process.env, MUTATE_GUARD_ROOT: "" }, timeout: 30000 });
        ok("!! the guard needs MUTATE_GUARD_ROOT: without it (unset, or empty) it stops the process with a message and does not run unguarded", pn.status !== 0 && pn2.status !== 0 && pn.stderr.includes("MUTATE_GUARD_ROOT is not set") && pn2.stderr.includes("MUTATE_GUARD_ROOT is not set"));
    }

    console.log("\n5. THE RUN");
    {
        const eng = fixture(), iso = tmp("mutiso-"), mutants = [...M.tokenMutants(TARGET), ...M.handMutants(TARGET, HAND)], logs = [];
        const res = await M.runMutants({ eng, iso, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 2, timeout: 2500, log: (l) => logs.push(l) });
        const st = (n) => res.results.find((r) => r.name === n)?.status;
        ok("!! the control is ALIVE and the counts are exact: 15 mutants, 9 red, 2 crash, 1 hang, 2 ALIVE, 1 invalid", res.control.status === "alive" && J(res.counts) === '{"total":15,"red":9,"crash":2,"hang":1,"alive":2,"invalid":1}' && res.results.length === 15);
        ok("!! the verdict of each mutant: the two that no row of the fixture gate could see are ALIVE (the directive `use strict`, and the untested `flag`); the hand mutants come back hang, crash and invalid; every other token mutant is RED", st('tok L1:2 str "use strict" -> "use stricu"') === "alive" && st('tok L7:21 bool "true" -> "false"') === "alive" && st("hand hang") === "hang" && st("hand crash") === "crash" && st("hand crash two") === "crash" && res.results.find((r) => r.name === "hand crash").detail.startsWith("TypeError: Cannot read properties of null") && st("hand invalid") === "invalid" && ['tok L3:22 num "10" -> "11"', 'tok L4:22 str "alpha" -> "alphb"', 'tok L6:38 op "&&" -> "||"', 'tok L6:43 op "!==" -> "==="', 'tok L6:47 num "13" -> "14"', 'tok L8:31 meth "some" -> "every"', 'tok L8:45 op "===" -> "!=="', 'tok L8:49 num "3" -> "4"', 'tok L9:30 tmpl "n=" -> "n>"'].every((n) => st(n) === "red"));
        ok("!! the log has one line per mutant, `  <STATUS padded to 7> <name>` with the detail after three spaces where there is one (a red one says its FAIL count)", logs.length === 15 && logs.every((l) => /^  [A-Z]{3,7} +(tok|hand) /.test(l)) && logs.some((l) => l.startsWith("  RED     tok L3:22 num \"10\" -> \"11\"   1 FAIL; first: ")) && logs.some((l) => l === '  ALIVE   tok L1:2 str "use strict" -> "use stricu"') && logs.some((l) => l === "  INVALID hand invalid   does not parse"));
        ok("!! nothing of the real fixture is touched (the target is the text it was; the run reports `touched` as an empty list), and the farms are removed (the iso directory holds no w0 or w1)", fs.readFileSync(path.join(eng, "tools", "ship", "target.mjs"), "utf8") === TARGET && fs.readdirSync(path.join(eng, "tools", "ship")).sort().join() === "other.mjs,target-selfcheck.mjs,target.mjs,via-selfcheck.mjs" && fs.readdirSync(iso).length === 0 && J(res.touched) === "[]");
        const WRITE = 'import fs from "node:fs"; fs.writeFileSync(new URL("../../brain/stray.json", import.meta.url), "x");', SH = 'import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url"; spawnSync("sh", ["-c", "echo x > " + fileURLToPath(new URL("../../brain/stray2.json", import.meta.url))]);';
        const wmut = (code) => [{ name: "writes", source: TARGET.replace('"use strict";', code) }];
        const engW = fixture(), isoW = tmp("mutiso-"), resW = await M.runMutants({ eng: engW, iso: isoW, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: wmut(WRITE), jobs: 1, timeout: 2500 });
        ok("!! a mutant that WRITES through the farm's symlinked brain directory is REFUSED by the write guard: the verdict is `crash` with `Error: EROFS: the sabotage harness refuses writeFileSync on ...`, `touched` is [], the file is not there, and the farms and the guard file are removed", resW.results[0].status === "crash" && resW.results[0].detail.startsWith("Error: EROFS: the sabotage harness refuses writeFileSync on ") && J(resW.touched) === "[]" && !fs.existsSync(path.join(engW, "brain", "stray.json")) && fs.readdirSync(isoW).length === 0);
        const engW2 = fixture(), isoW2 = tmp("mutiso-"), resW2 = await M.runMutants({ eng: engW2, iso: isoW2, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: wmut(WRITE), jobs: 1, timeout: 2500, guard: false });
        ok("!! with the guard OFF the same mutant writes into the real tree, and the run SAYS so: `touched` is [{ path: brain/stray.json, change: created }], the file is there (nothing is deleted for the reader), the mutant itself is ALIVE (the gate cannot see a stray file)", J(resW2.touched) === '[{"path":"brain/stray.json","change":"created"}]' && fs.readFileSync(path.join(engW2, "brain", "stray.json"), "utf8") === "x" && resW2.results[0].status === "alive" && fs.readdirSync(isoW2).length === 0);
        const engW3 = fixture(), isoW3 = tmp("mutiso-"), resW3 = await M.runMutants({ eng: engW3, iso: isoW3, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: wmut(SH), jobs: 1, timeout: 2500 });
        ok("!! a write the guard cannot see (a child process: `sh -c \"echo x > ...\"`) gets through the guard and is caught by the SNAPSHOT: `touched` is [{ path: brain/stray2.json, change: created }] and the mutant is ALIVE", J(resW3.touched) === '[{"path":"brain/stray2.json","change":"created"}]' && fs.existsSync(path.join(engW3, "brain", "stray2.json")) && resW3.results[0].status === "alive");
        const engL = fixture(WRITER_GATE), isoL = tmp("mutiso-"), resL = await M.runMutants({ eng: engL, iso: isoL, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 1, timeout: 2500 }), engL2 = fixture(WRITER_GATE), isoL2 = tmp("mutiso-"), resL2 = await M.runMutants({ eng: engL2, iso: isoL2, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: [], jobs: 1, timeout: 2500, guard: false });
        ok("!! a gate that writes into the real tree ON PURPOSE is refused at the control under the guard (`crash`, EROFS, nothing run, nothing written), and runs with the guard off (the control is alive and the snapshot reports the file it wrote: brain/legit.json created)", resL.control.status === "crash" && resL.control.detail.startsWith("Error: EROFS") && resL.results === undefined && J(resL.touched) === "[]" && !fs.existsSync(path.join(engL, "brain", "legit.json")) && resL2.control.status === "alive" && J(resL2.touched) === '[{"path":"brain/legit.json","change":"created"}]');
        const engC = fixture(CRASH_GATE), isoC = tmp("mutiso-"), resC = await M.runMutants({ eng: engC, iso: isoC, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 2, timeout: 2500 });
        ok("!! a gate that CRASHES before any mutation is refused too (the control is `crash`, not only `red`): nothing is run", resC.control.status === "crash" && resC.results === undefined && J(resC.touched) === "[]" && fs.readdirSync(isoC).length === 0);
        const spin = (extra) => ({ name: "spin" + extra.length, source: TARGET.replace("export const add = (a, b) => a + b;", "export const add = (a, b) => { for (;;) {} };" + extra) });
        const engP = fixture(), isoP = tmp("mutiso-"), tP = Date.now(), resP = await M.runMutants({ eng: engP, iso: isoP, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: [spin(""), spin("\n")], jobs: 2, timeout: 1500 }), spentP = Date.now() - tP;
        ok("!! the workers run in parallel: two mutants that never end, two jobs, 1500 ms allowed each, both HANG and the run takes well under two time-outs in a row (under 2900 ms; one worker would need 3000 and more). A loaded box can make this row fail: run it again", resP.counts.hang === 2 && resP.counts.total === 2 && spentP < 2900, String(spentP) + " ms");
        const engD = fixture(), isoD = tmp("mutiso-"), resD = await M.runMutants({ eng: engD, iso: isoD, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: [mutants[1]] });
        ok("!! with no jobs and no time given the defaults are 4 jobs and 180000 ms (a run is not cut at once: the one mutant comes back RED, not HANG)", resD.control.status === "alive" && J(resD.counts) === '{"total":1,"red":1,"crash":0,"hang":0,"alive":0,"invalid":0}' && fs.readdirSync(isoD).length === 0);
        const engJ = fixture(), isoJ = tmp("mutiso-"), spin2 = [spin(""), spin("\n")], pJ = M.runMutants({ eng: engJ, iso: isoJ, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: spin2, timeout: 1500 });
        await new Promise((r) => setTimeout(r, 500));
        const during = fs.readdirSync(isoJ).sort().join(), resJ = await pJ;
        ok("!! the default is 4 jobs and the control is named `control`: while a run with no `jobs` goes, the iso directory holds the guard file and exactly four farms (w0 to w3); the control's own name is `control`", during === "guard.mjs,w0,w1,w2,w3" && resJ.control.name === "control" && resJ.counts.total === 2);
        const pidFile = path.join(tmp("mutpid-"), "pid.txt"), engK = fixture(), isoK = tmp("mutiso-"), spinPid = { name: "spinpid", source: TARGET.replace('"use strict";', `import fs from "node:fs"; fs.writeFileSync(${J(pidFile)}, String(process.pid));`).replace("export const add = (a, b) => a + b;", "export const add = (a, b) => { for (;;) {} };") };
        const resK = await M.runMutants({ eng: engK, iso: isoK, gate: "target-selfcheck.mjs", target: "target.mjs", mutants: [spinPid], jobs: 1, timeout: 1500 });
        await new Promise((r) => setTimeout(r, 300));
        const pidK = Number(fs.existsSync(pidFile) ? fs.readFileSync(pidFile, "utf8") : 0), aliveK = (() => { try { process.kill(pidK, 0); return true; } catch { return false; } })();
        if (aliveK) { try { process.kill(pidK, "SIGKILL"); } catch { /* gone */ } }
        ok("!! a mutant that hangs is not only called a HANG: the process is KILLED (the pid it wrote is no longer running after the run returns)", resK.results[0].status === "hang" && pidK > 0 && aliveK === false);
        const outFile = path.join(tmp("mutenv-"), "env.json"), ENVGATE = 'import fs from "node:fs";\nfs.writeFileSync(process.env.OUT_FILE, JSON.stringify({ foo: process.env.FOO_TEST ?? null, options: process.env.NODE_OPTIONS ?? null, root: process.env.MUTATE_GUARD_ROOT ?? null }));\nconsole.log("  PASS  env");\nconsole.log("\\nall checks pass");\n';
        const engE = fixture(ENVGATE), farmE = M.makeFarm({ eng: engE, iso: tmp("mutiso-"), k: 0 }), guardE = path.join(tmp("mutgs-"), "guard.mjs"); fs.writeFileSync(guardE, M.GUARD_SOURCE);
        process.env.FOO_TEST = "kept"; process.env.OUT_FILE = outFile; process.env.NODE_OPTIONS = "--no-warnings";
        const eG = await M.runGate({ root: farmE, gate: "target-selfcheck.mjs", target: "target.mjs", source: null, name: "e", timeout: 20000, realTarget: path.join(engE, "tools", "ship", "target.mjs"), guard: guardE, eng: engE }), envG = JSON.parse(fs.readFileSync(outFile, "utf8")); fs.rmSync(outFile);
        const eN = await M.runGate({ root: farmE, gate: "target-selfcheck.mjs", target: "target.mjs", source: null, name: "e", timeout: 20000, realTarget: path.join(engE, "tools", "ship", "target.mjs") }), envN = JSON.parse(fs.readFileSync(outFile, "utf8"));
        delete process.env.FOO_TEST; delete process.env.OUT_FILE; delete process.env.NODE_OPTIONS;
        ok("!! the environment of a guarded gate process: the rest of the environment is kept (FOO_TEST), the user's NODE_OPTIONS is kept and the guard import appended (`--no-warnings --import=file:///...guard.mjs`), MUTATE_GUARD_ROOT is the real tree; with no guard the environment is passed as it is (the same NODE_OPTIONS, no MUTATE_GUARD_ROOT)", eG.status === "alive" && envG.foo === "kept" && envG.options === "--no-warnings --import=" + pathToFileURL(guardE).href && envG.root === fs.realpathSync(engE) && eN.status === "alive" && envN.foo === "kept" && envN.options === "--no-warnings" && envN.root === null);
        const eng2 = fixture(RED_GATE), iso2 = tmp("mutiso-"), res2 = await M.runMutants({ eng: eng2, iso: iso2, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 2, timeout: 2500 });
        ok("!! a gate that is red before any mutation (the control) is refused: the result is the red control alone, nothing is run, the farms are removed", res2.control.status === "red" && res2.results === undefined && res2.counts === undefined && J(res2.touched) === "[]" && fs.readdirSync(iso2).length === 0);
    }

    console.log("\n6. THE COMMAND");
    {
        const prog = here("./runMutateIsolated.mjs"), flags = ["--preserve-symlinks", "--preserve-symlinks-main", prog];
        const run = (a, env = {}) => spawnSync(process.execPath, [...flags, ...a], { encoding: "utf8", timeout: 120000, env: { ...process.env, ...env } });
        const eng = fixture(), hand = path.join(tmp("muthand-"), "hand.json"); fs.writeFileSync(hand, J(HAND));
        const u = run([]), u2 = run(["onlyone"]), u3 = run(["nogate.mjs", "target.mjs", "--eng", eng]), u4 = run(["target-selfcheck.mjs", "nothere.mjs", "--eng", eng]), u5 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--jobs", "0"]), u6 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--timeout", "x"]);
        const usage = "usage: node tools/ship/runMutateIsolated.mjs <gate> <target> [--hand f] [--jobs n] [--timeout ms] [--out f] [--only f] [--eng dir] [--iso dir] [--no-guard]\n";
        ok("!! the usage exits: no argument and one argument exit 2 with the usage line; a gate or a target that does not exist exits 2 naming the missing file; --jobs 0 and a --timeout that is not a number exit 2 with their message", u.status === 2 && u.stdout === usage && u2.status === 2 && u2.stdout === usage && u3.status === 2 && u3.stdout === `runMutateIsolated: ${path.join(eng, "tools", "ship", "nogate.mjs")} does not exist\n` && u4.status === 2 && u4.stdout === `runMutateIsolated: ${path.join(eng, "tools", "ship", "nothere.mjs")} does not exist\n` && u5.status === 2 && u5.stdout === "runMutateIsolated: --jobs and --timeout must be positive numbers\n" && u6.status === 2 && u6.stdout === "runMutateIsolated: --jobs and --timeout must be positive numbers\n");
        const priv = tmp("muttmp-"), out = path.join(tmp("mutout-"), "report.json");
        const r = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--hand", hand, "--jobs", "2", "--timeout", "2500", "--out", out], { TMPDIR: priv });
        const lines = r.stdout.split("\n");
        ok("!! a run with a hand file: exit 0; the first line says the gate, the target, 15 mutants and 2 jobs; the control line says alive; the summary line says `15 mutants: 9 red, 2 crash, 1 hang, 2 ALIVE, 1 invalid`; the two survivors are listed as `  ALIVE: <name>`", r.status === 0 && lines[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 15 mutants, 2 jobs" && lines.includes("[mutate] control (the unmutated gate in the isolated tree): alive") && lines.some((l) => /^\[mutate\] 15 mutants: 9 red, 2 crash, 1 hang, 2 ALIVE, 1 invalid \(\d+ s\)$/.test(l)) && lines.includes('  ALIVE: tok L1:2 str "use strict" -> "use stricu"') && lines.includes('  ALIVE: tok L7:21 bool "true" -> "false"') && lines.filter((l) => l.startsWith("  ALIVE: ")).length === 2);
        const rep = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
        ok("!! --out writes the report: the gate, the target, the control, the counts and 15 results; the temp directory the command was given (TMPDIR) holds nothing afterwards (its farms were removed)", rep !== null && rep.gate === "target-selfcheck.mjs" && rep.target === "target.mjs" && rep.control.status === "alive" && rep.counts.total === 15 && rep.counts.alive === 2 && rep.results.length === 15 && fs.readdirSync(priv).length === 0);
        const only = path.join(tmp("mutonly-"), "only.json"); fs.writeFileSync(only, J(['tok L7:21 bool "true" -> "false"', 'tok L3:22 num "10" -> "11"']));
        const r2 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--only", only, "--jobs", "1", "--timeout", "2500"]);
        ok("!! --only runs just the named mutants: two mutants, one ALIVE (the untested flag) and one RED", r2.status === 0 && r2.stdout.split("\n")[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 2 mutants, 1 jobs" && /\[mutate\] 2 mutants: 1 red, 0 crash, 0 hang, 1 ALIVE, 0 invalid/.test(r2.stdout));
        const engT = fixture(), onlyT = path.join(tmp("mutonly-"), "only.json"), handT = path.join(tmp("muthand-"), "hand.json"); fs.writeFileSync(handT, J([{ name: "writes", find: '"use strict";', replace: 'import fs from "node:fs"; fs.writeFileSync(new URL("../../brain/stray.json", import.meta.url), "x");' }])); fs.writeFileSync(onlyT, J(["hand writes"]));
        const outT = path.join(tmp("mutout-"), "report.json"), rT = run(["target-selfcheck.mjs", "target.mjs", "--eng", engT, "--hand", handT, "--only", onlyT, "--jobs", "1", "--timeout", "2500", "--out", outT, "--no-guard"]), linesT = rT.stdout.split("\n"), repT = fs.existsSync(outT) ? JSON.parse(fs.readFileSync(outT, "utf8")) : null;
        ok("!! with --no-guard, when the real tree changed during the run the command prints the summary and then `[mutate] THE REAL TREE CHANGED DURING THE RUN (a mutant may have written through a symlinked directory): created brain/stray.json` and exits 4; the report written with --out lists it in `touched`; a clean run's report has `touched: []`", rT.status === 4 && linesT.some((l) => /^\[mutate\] 1 mutants: 0 red, 0 crash, 0 hang, 1 ALIVE, 0 invalid \(\d+ s\)$/.test(l)) && linesT[linesT.length - 2] === "[mutate] THE REAL TREE CHANGED DURING THE RUN (a mutant may have written through a symlinked directory): created brain/stray.json" && repT !== null && J(repT.touched) === '[{"path":"brain/stray.json","change":"created"}]' && J(rep.touched) === "[]" && fs.existsSync(path.join(engT, "brain", "stray.json")));
        const engG = fixture(), rG = run(["target-selfcheck.mjs", "target.mjs", "--eng", engG, "--hand", handT, "--only", onlyT, "--jobs", "1", "--timeout", "2500"]);
        ok("!! the same writing mutant run WITHOUT --no-guard (the default) is killed by the guard: exit 0, the summary says `1 mutants: 0 red, 1 crash, 0 hang, 0 ALIVE, 0 invalid`, no warning about the real tree, and no stray file", rG.status === 0 && /\[mutate\] 1 mutants: 0 red, 1 crash, 0 hang, 0 ALIVE, 0 invalid \(\d+ s\)/.test(rG.stdout) && !rG.stdout.includes("THE REAL TREE CHANGED") && rG.stdout.includes("Error: EROFS") && !fs.existsSync(path.join(engG, "brain", "stray.json")));
        const engF = fixture(), onlyF = path.join(tmp("mutonly-"), "only.json"); fs.writeFileSync(onlyF, J(['tok L7:21 bool "true" -> "false"']));
        const rF1 = run(["--no-guard", "--jobs", "1", "--timeout", "2500", "--eng", engF, "--only", onlyF, "target-selfcheck.mjs", "target.mjs"]), rF2 = run(["--eng", engF, "--only", onlyF, "target-selfcheck.mjs", "target.mjs"]);
        ok("!! flags may come BEFORE the positionals and --no-guard may be the first argument: `--no-guard --jobs 1 --timeout 2500 --eng <dir> --only <file> <gate> <target>` runs (exit 0, `1 mutants: 0 red, 0 crash, 0 hang, 1 ALIVE, 0 invalid`), and with no --jobs given the first line says `4 jobs` (the default)", rF1.status === 0 && /\[mutate\] 1 mutants: 0 red, 0 crash, 0 hang, 1 ALIVE, 0 invalid \(\d+ s\)/.test(rF1.stdout) && rF1.stdout.split("\n")[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 1 mutants, 1 jobs" && rF2.status === 0 && rF2.stdout.split("\n")[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 1 mutants, 4 jobs");
        const rF3 = run(["--no-guard", "target-selfcheck.mjs", "target.mjs", "--eng", engF, "--only", onlyF, "--jobs", "1", "--timeout", "2500"]);
        ok("!! --no-guard directly before the gate and the target is a switch, not a flag that takes the gate as its value: `--no-guard target-selfcheck.mjs target.mjs --eng ...` runs", rF3.status === 0 && rF3.stdout.split("\n")[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 1 mutants, 1 jobs");
        const t0r = run(["target-selfcheck.mjs", "target.mjs", "--eng", engF, "--only", onlyF, "--timeout", "0"]), t1r = run(["target-selfcheck.mjs", "target.mjs", "--eng", engF, "--only", onlyF, "--timeout", "1", "--jobs", "1"]);
        ok("!! --timeout 0 is refused (exit 2, `--jobs and --timeout must be positive numbers`) and --timeout 1 is accepted (the run is made and the control is cut at once: exit 3, `control ...: hang no end in 1 ms`)", t0r.status === 2 && t0r.stdout === "runMutateIsolated: --jobs and --timeout must be positive numbers\n" && t1r.status === 3 && t1r.stdout.includes("[mutate] control (the unmutated gate in the isolated tree): hang no end in 1 ms"));
        const isoDir = path.join(tmp("mutisodir-"), "nested", "iso"), rI = run(["target-selfcheck.mjs", "target.mjs", "--eng", engF, "--only", onlyF, "--jobs", "2", "--timeout", "2500", "--iso", isoDir]);
        ok("!! --iso names the directory the farms are built in (one that does not exist yet is made, here nested two levels down) and KEEPS it (it exists afterwards, empty: the farms and the guard file are removed from it); without --iso the temp directory is removed", rI.status === 0 && fs.existsSync(isoDir) && fs.readdirSync(isoDir).length === 0);
        const engDefault = path.resolve(fileURLToPath(new URL("../../", import.meta.url))), rD = run(["nogate.mjs", "mutateIsolated.mjs"]);
        ok("!! with no --eng the engine directory is the one two levels above the command (here this gate's own, whatever tree it runs in): a gate that does not exist there (with a target that does: this library) is named with that path", rD.status === 2 && rD.stdout === `runMutateIsolated: ${path.join(engDefault, "tools", "ship", "nogate.mjs")} does not exist\n`);
        const engCr = fixture(CRASH_GATE), rCr = run(["target-selfcheck.mjs", "target.mjs", "--eng", engCr, "--jobs", "1", "--timeout", "2500"]);
        ok("!! a gate that CRASHES before any mutation exits 3 as a red one does (`control ...: crash Error: boom`, `the control is not green`)", rCr.status === 3 && rCr.stdout.includes("[mutate] control (the unmutated gate in the isolated tree): crash Error: boom") && rCr.stdout.includes("[mutate] the control is not green: every verdict would be garbage; refusing"));
        const engWR = fixture(WRITE_RED_GATE), rWR = run(["target-selfcheck.mjs", "target.mjs", "--eng", engWR, "--jobs", "1", "--timeout", "2500", "--no-guard"]);
        ok("!! a gate that is red AND wrote into the real tree (guard off) exits 3 and still says so: `[mutate] THE REAL TREE CHANGED DURING THE RUN: created brain/legit.json`", rWR.status === 3 && rWR.stdout.includes("[mutate] control (the unmutated gate in the isolated tree): red 1 FAIL; first: always") && rWR.stdout.includes("\n[mutate] THE REAL TREE CHANGED DURING THE RUN: created brain/legit.json\n"));
        const manyOf = (n) => `import fs from "node:fs"; for (let i = 0; i < ${n}; i++) fs.writeFileSync(new URL(\`../../brain/s${"${i}"}.json\`, import.meta.url), "x");`;
        const runMany = (n) => { const eng = fixture(), hand = path.join(tmp("muthand-"), "hand.json"), only = path.join(tmp("mutonly-"), "only.json"), out = path.join(tmp("mutout-"), "report.json"); fs.writeFileSync(hand, J([{ name: "many", find: '"use strict";', replace: manyOf(n) }])); fs.writeFileSync(only, J(["hand many"])); const r = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--hand", hand, "--only", only, "--jobs", "1", "--timeout", "2500", "--no-guard", "--out", out]); return { r, text: fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "", list: Array.from({ length: n }, (_, i) => `brain/s${i}.json`).sort() }; };
        const m25 = runMany(25), m21 = runMany(21), m20 = runMany(20), warn = (r, tail) => r.r.stdout.includes(`\n[mutate] THE REAL TREE CHANGED DURING THE RUN (a mutant may have written through a symlinked directory): ${r.list.slice(0, 20).map((p) => `created ${p}`).join(", ")}${tail}\n`);
        ok("!! the warning lists at most 20 files, in path order, as `created <path>` joined by `, `, and says the rest: 25 files end `, and 5 more`, 21 files end `, and 1 more`, exactly 20 files have no tail; each run exits 4; the report written with --out is JSON with an indent of 1 (it is its own `JSON.stringify(parsed, null, 1)`) and lists them all", [m25, m21, m20].every((m) => m.r.status === 4) && warn(m25, ", and 5 more") && warn(m21, ", and 1 more") && warn(m20, "") && [m25, m21, m20].every((m) => m.text.length > 0 && m.text === J(JSON.parse(m.text), null, 1)) && JSON.parse(m25.text).touched.length === 25 && JSON.parse(m21.text).touched.length === 21 && JSON.parse(m20.text).touched.length === 20);
        const engRed = fixture(RED_GATE), r3 = run(["target-selfcheck.mjs", "target.mjs", "--eng", engRed, "--jobs", "1", "--timeout", "2500"]);
        ok("!! a red control exits 3 with `the control is not green` and the red verdict, and prints no summary", r3.status === 3 && r3.stdout.includes("[mutate] control (the unmutated gate in the isolated tree): red 1 FAIL; first: always") && r3.stdout.includes("[mutate] the control is not green: every verdict would be garbage; refusing") && !/\[mutate\] \d+ mutants:/.test(r3.stdout));
    }

    console.log("\n7. THE SOURCE");
    {
        const lib = fs.readFileSync(here("./mutateIsolated.mjs"), "utf8"), cmd = fs.readFileSync(here("./runMutateIsolated.mjs"), "utf8"), code = (t) => t.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
        ok("!! the library has no clock and no Math.random; the command has no exports (the library is the gate's)", !/Math\.random|Date\.now|new Date|performance\.now/.test(code(lib)) && !/^export /m.test(code(cmd)) && /^export /m.test(code(lib)));
        ok("the headers name the files that go together (the library: the command and the gate; the command: the library and the gate), and both files are ASCII", /runMutateIsolated\.mjs/.test(lib) && /mutateIsolated-selfcheck\.mjs/.test(lib) && /mutateIsolated\.mjs/.test(cmd) && /mutateIsolated-selfcheck\.mjs/.test(cmd) && !/[^\x00-\x7F]/.test(lib) && !/[^\x00-\x7F]/.test(cmd));
    }
} finally { for (const d of made) { try { spawnSync("pkill", ["-9", "-f", d], { stdio: "ignore" }); } catch { /* no pkill: nothing to kill */ } fs.rmSync(d, { recursive: true, force: true }); } }   // a mutant of the harness can lose its kill and leave a spinning fixture gate behind: kill whatever still runs from a temp directory of this gate
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
