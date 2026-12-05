// WebGLEngine/tools/ship/mutateIsolated-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/mutateIsolated-selfcheck.mjs      (about 20 s: it runs the harness on a FIXTURE engine directory it builds in the system's temp directory -- a target of nine lines and a gate of six rows -- and never on the real tree)
//
// THE GATE OF THE SABOTAGE HARNESS tools/ship/mutateIsolated.mjs (library) and tools/ship/runMutateIsolated.mjs (command):
//   1 THE TOKENS    the scanner on a sample (every kind, the things that are NOT tokens: a digit in a name, a comment, `!=`, `.somewhere(`, `trueish`), offsets, lineCol, what each token becomes, the mutants of the fixture target one by one
//   2 THE HAND      the hand mutants apply once; a `find` that occurs 0 or 2 times is an Error that names the mutant
//   3 THE VERDICTS  classify (red, hang, alive, crash and the cases between) and parses
//   4 THE FARM      the farm's shape (symlinks but for the target's directory, which is real with a symlink to each file), a run puts the mutant in as one real file and puts the symlink back, an invalid mutant leaves everything as it was
//   5 THE RUN       runMutants on the fixture: the control, the exact verdict of every mutant (red, alive, crash, hang, invalid), the counts, the real fixture target unchanged, the farms removed; a red control refuses and runs nothing
//   6 THE COMMAND   the usage and error exits, a run with a hand file and --out and --only, the exit 3 of a red control, the temp directory left empty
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
import { fileURLToPath } from "node:url";
import * as M from "./mutateIsolated.mjs";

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
const RED_GATE = 'console.log("  FAIL  always"); console.log("\\n1 FAIL"); process.exit(1);\n';
const HAND = [
    { name: "hang", find: "export const add = (a, b) => a + b;", replace: "export const add = (a, b) => { for (;;) {} };" },
    { name: "crash", find: 'export const NAME = "alpha";', replace: 'export const NAME = "alpha"; null.x;' },
    { name: "invalid", find: "export const LIMIT = 10;", replace: "export const LIMIT = ;" },
];
function fixture(gateSrc = GATE) {
    const eng = path.join(tmp("mutfix-"), "WebGLEngine");
    fs.mkdirSync(path.join(eng, "tools", "ship"), { recursive: true }); fs.mkdirSync(path.join(eng, "brain"));
    fs.writeFileSync(path.join(eng, "tools", "ship", "target.mjs"), TARGET); fs.writeFileSync(path.join(eng, "tools", "ship", "target-selfcheck.mjs"), gateSrc); fs.writeFileSync(path.join(eng, "tools", "ship", "other.mjs"), "export const x = 1;\n"); fs.writeFileSync(path.join(eng, "brain", "data.json"), '{"k":1}');
    return eng;
}
const sample = ['const a1 = 12 + 3.5 + .5; // 99 "no" true', 'const s = "xy" + \'z\' + "\\"q\\"";', "const t = `a${f(7)}b${x ? \"w\" : 2}c`;", "if (!ok && !!no || a === 2 || b !== 3 || c != 4) { xs.some(f); ys.every(g); zs.somewhere(1); w.some; }", "true; false; trueish; 5x;"].join("\n");

try {
    console.log("1. THE TOKENS");
    {
        const tk = M.tokens(sample);
        ok("!! the scanner finds, in order: 12, 3.5 (not the 1 of a1, not the 5 of .5, not the 99 or the \"no\" or the true of the comment); the strings xy, z and the escaped one (text kept raw); the template's static parts a, b, c and the code inside its ${} (7, \"w\", 2); the unary ! (three, not the ! of != ), the operators && || === !==, the numbers 2, 3, 4 (not the 5 of 5x), the methods some and every (not somewhere, not a some with no paren), the bools true and false (not trueish)", tk.map((t) => t.kind + ":" + t.text).join(" ") === 'num:12 num:3.5 str:xy str:z str:\\"q\\" tmpl:a num:7 tmpl:b str:w num:2 tmpl:c not:! op:&& not:! not:! op:|| op:=== num:2 op:|| op:!== num:3 op:|| num:4 meth:some meth:every num:1 bool:true bool:false');
        ok("every token's offsets cut its own text out of the source", tk.every((t) => sample.slice(t.start, t.end) === t.text) && tk.length === 28);
        ok("lineCol: offset 0 is L1:1, the second line's second character is L2:2, a third-line token L3:1", M.lineCol("ab\ncd", 0) === "L1:1" && M.lineCol("ab\ncd", 4) === "L2:2" && M.lineCol("a\nb\nc", 4) === "L3:1");
        const mo = (kind, text) => M.mutantOf({ kind, text });
        ok("!! what a token becomes: 10 -> 11, 0 -> 1, 16.0 -> 17.0, 2.5 -> 3.5; a string or template text of two characters or more has its last character raised (ab -> ac, n= -> n>), a one-character one has no mutant; === !== && || swap; true false swap; ! is removed; some every swap; an unknown kind has none", mo("num", "10") === "11" && mo("num", "0") === "1" && mo("num", "16.0") === "17.0" && mo("num", "2.5") === "3.5" && mo("num", "0.25") === "1.25" && mo("num", "9.99") === "10.99" && mo("str", "ab") === "ac" && mo("tmpl", "n=") === "n>" && mo("str", "a") === null && mo("tmpl", "!") === null && mo("op", "===") === "!==" && mo("op", "!==") === "===" && mo("op", "&&") === "||" && mo("op", "||") === "&&" && mo("bool", "true") === "false" && mo("bool", "false") === "true" && mo("not", "!") === "" && mo("meth", "some") === "every" && mo("meth", "every") === "some" && mo("other", "x") === null);
        const tm = M.tokenMutants(TARGET);
        ok("!! the token mutants of the fixture target are these eleven, in order (the comment's 7, \"q\" and true are not tokens; the one-character template part ! has none)", J(tm.map((m) => m.name)) === J(['tok L1:2 str "use strict" -> "use stricu"', 'tok L3:22 num "10" -> "11"', 'tok L4:22 str "alpha" -> "alphb"', 'tok L6:38 op "&&" -> "||"', 'tok L6:43 op "!==" -> "==="', 'tok L6:47 num "13" -> "14"', 'tok L7:21 bool "true" -> "false"', 'tok L8:31 meth "some" -> "every"', 'tok L8:45 op "===" -> "!=="', 'tok L8:49 num "3" -> "4"', 'tok L9:30 tmpl "n=" -> "n>"']));
        ok("!! each token mutant is the target with exactly that token replaced and nothing else (the same prefix and suffix around the one changed span)", tm.every((m) => { let a = 0; while (a < TARGET.length && m.source[a] === TARGET[a]) a++; let b = 0; while (b < TARGET.length - a && m.source[m.source.length - 1 - b] === TARGET[TARGET.length - 1 - b]) b++; return m.source !== TARGET && TARGET.length - a - b <= 4 && m.source.length - a - b <= 6; }));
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
        ok("!! a `find` that occurs 0 times is an Error naming the mutant (its index and name), and one that occurs twice likewise", e0 === "hand mutant 1 (b): find occurs 0 times" && e2 === "hand mutant 0 (c): find occurs more than 1 times");
    }

    console.log("\n3. THE VERDICTS");
    {
        const cl = (o, t) => M.classify({ code: 0, out: "", err: "", timedOut: false, ...o }, t);
        ok("!! a run that ends `all checks pass` with exit 0 is ALIVE; with a FAIL line it is RED (the count and the first label in the detail), whatever else it says; at exit 1 without a FAIL line, or at exit 0 without the sentence, it is a CRASH (the first Error line of stderr, else `exit <code>`); a run that did not end in time is a HANG (and says how long)", cl({ out: "  PASS  a\n\nall checks pass\n" }).status === "alive" && cl({ out: "  PASS  a\n  FAIL  two\n  FAIL  three\n\n2 FAIL\n", code: 1 }).detail === "2 FAIL; first: two" && cl({ out: "  FAIL  x\nall checks pass\n", code: 0 }).status === "red" && cl({ out: "  PASS  a\nall checks pass\n", code: 1 }).status === "crash" && cl({ out: "  PASS  a\n", code: 0 }).status === "crash" && cl({ code: 1, err: "foo\nTypeError: bad\n    at x" }).detail === "TypeError: bad" && cl({ code: 7 }).detail === "exit 7" && cl({ timedOut: true, out: "all checks pass\n" }, 1500).status === "hang" && cl({ timedOut: true }, 1500).detail === "no end in 1500 ms");
        const d = tmp("mutchk-");
        ok("!! parses: a module that parses is true (also one that would throw or never end if it were run: it is only checked) and a syntax error is false; the checked copy is removed", M.parses("export const a = 1;\n", d) === true && M.parses("null.x;\n", d) === true && M.parses("for (;;) {}\n", d) === true && M.parses("export const a = ;\n", d) === false && fs.readdirSync(d).length === 0);
    }

    console.log("\n4. THE FARM");
    {
        const eng = fixture(), iso = tmp("mutiso-"), root = M.makeFarm({ eng, iso, k: 3 }), real = (...p) => path.join(eng, ...p), farm = (...p) => path.join(root, ...p);
        const isLink = (p) => fs.lstatSync(p).isSymbolicLink(), isDir = (p) => fs.lstatSync(p).isDirectory();
        ok("!! the farm: its root is <iso>/w3/WebGLEngine; brain is a symlink to the real brain; tools and tools/ship are REAL directories; every file in tools/ship (the target, its gate, the others) is a symlink to the real file", root === path.join(iso, "w3", "WebGLEngine") && isLink(farm("brain")) && fs.readlinkSync(farm("brain")) === real("brain") && isDir(farm("tools")) && isDir(farm("tools", "ship")) && ["target.mjs", "target-selfcheck.mjs", "other.mjs"].every((f) => isLink(farm("tools", "ship", f)) && fs.readlinkSync(farm("tools", "ship", f)) === real("tools", "ship", f)) && fs.readdirSync(farm("tools", "ship")).length === 3);
        const before = sha(fs.readFileSync(real("tools", "ship", "target.mjs")));
        const mut = TARGET.replace("= 10;", "= 11;");
        const run = (source, name = "m", timeout = 20000) => M.runGate({ root, gate: "target-selfcheck.mjs", target: "target.mjs", source, name, timeout, realTarget: real("tools", "ship", "target.mjs") });
        const r1 = await run(mut);
        ok("!! runGate with a mutant: the verdict is RED for that mutant; the target in the farm is a symlink to the real target again afterwards; the real target is byte for byte what it was", r1.status === "red" && r1.name === "m" && isLink(farm("tools", "ship", "target.mjs")) && fs.readlinkSync(farm("tools", "ship", "target.mjs")) === real("tools", "ship", "target.mjs") && sha(fs.readFileSync(real("tools", "ship", "target.mjs"))) === before);
        const r2 = await run(null, "control");
        ok("!! runGate with no source (the control) runs the target as it is: ALIVE, and the gate reads the fixture's data file through the farm", r2.status === "alive" && r2.name === "control");
        const r3 = await run("export const LIMIT = ;\n", "bad");
        ok("!! an invalid mutant is `invalid` (it does not parse), the gate is not run for it, the target in the farm is still the symlink, and no checked copy is left", r3.status === "invalid" && r3.detail === "does not parse" && isLink(farm("tools", "ship", "target.mjs")) && fs.readdirSync(farm("tools", "ship")).length === 3);
        const t4 = Date.now(), r4 = await run(TARGET.replace("export const add = (a, b) => a + b;", "export const add = (a, b) => { for (;;) {} };"), "spin", 1500), spent = Date.now() - t4;
        ok("!! a mutant that never ends is killed at the time allowed (not before it, not much after) and called a HANG; the symlink is put back after the kill", r4.status === "hang" && r4.detail === "no end in 1500 ms" && spent >= 1400 && spent < 2900 && isLink(farm("tools", "ship", "target.mjs")));
    }

    console.log("\n5. THE RUN");
    {
        const eng = fixture(), iso = tmp("mutiso-"), mutants = [...M.tokenMutants(TARGET), ...M.handMutants(TARGET, HAND)], logs = [];
        const res = await M.runMutants({ eng, iso, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 2, timeout: 2500, log: (l) => logs.push(l) });
        const st = (n) => res.results.find((r) => r.name === n)?.status;
        ok("!! the control is ALIVE and the counts are exact: 14 mutants, 9 red, 1 crash, 1 hang, 2 ALIVE, 1 invalid", res.control.status === "alive" && J(res.counts) === '{"total":14,"red":9,"crash":1,"hang":1,"alive":2,"invalid":1}' && res.results.length === 14);
        ok("!! the verdict of each mutant: the two that no row of the fixture gate could see are ALIVE (the directive `use strict`, and the untested `flag`); the hand mutants come back hang, crash and invalid; every other token mutant is RED", st('tok L1:2 str "use strict" -> "use stricu"') === "alive" && st('tok L7:21 bool "true" -> "false"') === "alive" && st("hand hang") === "hang" && st("hand crash") === "crash" && st("hand invalid") === "invalid" && ['tok L3:22 num "10" -> "11"', 'tok L4:22 str "alpha" -> "alphb"', 'tok L6:38 op "&&" -> "||"', 'tok L6:43 op "!==" -> "==="', 'tok L6:47 num "13" -> "14"', 'tok L8:31 meth "some" -> "every"', 'tok L8:45 op "===" -> "!=="', 'tok L8:49 num "3" -> "4"', 'tok L9:30 tmpl "n=" -> "n>"'].every((n) => st(n) === "red"));
        ok("!! the log has one line per mutant, `  <STATUS padded to 7> <name>` with the detail after three spaces where there is one (a red one says its FAIL count)", logs.length === 14 && logs.every((l) => /^  [A-Z]{3,7} +(tok|hand) /.test(l)) && logs.some((l) => l.startsWith("  RED     tok L3:22 num \"10\" -> \"11\"   1 FAIL; first: ")) && logs.some((l) => l === '  ALIVE   tok L1:2 str "use strict" -> "use stricu"') && logs.some((l) => l === "  INVALID hand invalid   does not parse"));
        ok("!! nothing of the real fixture is touched (the target is the text it was), and the farms are removed (the iso directory holds no w0 or w1)", fs.readFileSync(path.join(eng, "tools", "ship", "target.mjs"), "utf8") === TARGET && fs.readdirSync(path.join(eng, "tools", "ship")).sort().join() === "other.mjs,target-selfcheck.mjs,target.mjs" && fs.readdirSync(iso).length === 0);
        const eng2 = fixture(RED_GATE), iso2 = tmp("mutiso-"), res2 = await M.runMutants({ eng: eng2, iso: iso2, gate: "target-selfcheck.mjs", target: "target.mjs", mutants, jobs: 2, timeout: 2500 });
        ok("!! a gate that is red before any mutation (the control) is refused: the result is the red control alone, nothing is run, the farms are removed", res2.control.status === "red" && res2.results === undefined && res2.counts === undefined && fs.readdirSync(iso2).length === 0);
    }

    console.log("\n6. THE COMMAND");
    {
        const prog = here("./runMutateIsolated.mjs"), flags = ["--preserve-symlinks", "--preserve-symlinks-main", prog];
        const run = (a, env = {}) => spawnSync(process.execPath, [...flags, ...a], { encoding: "utf8", timeout: 120000, env: { ...process.env, ...env } });
        const eng = fixture(), hand = path.join(tmp("muthand-"), "hand.json"); fs.writeFileSync(hand, J(HAND));
        const u = run([]), u2 = run(["onlyone"]), u3 = run(["nogate.mjs", "target.mjs", "--eng", eng]), u4 = run(["target-selfcheck.mjs", "nothere.mjs", "--eng", eng]), u5 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--jobs", "0"]), u6 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--timeout", "x"]);
        const usage = "usage: node tools/ship/runMutateIsolated.mjs <gate> <target> [--hand f] [--jobs n] [--timeout ms] [--out f] [--only f] [--eng dir] [--iso dir]\n";
        ok("!! the usage exits: no argument and one argument exit 2 with the usage line; a gate or a target that does not exist exits 2 naming the missing file; --jobs 0 and a --timeout that is not a number exit 2 with their message", u.status === 2 && u.stdout === usage && u2.status === 2 && u2.stdout === usage && u3.status === 2 && u3.stdout === `runMutateIsolated: ${path.join(eng, "tools", "ship", "nogate.mjs")} does not exist\n` && u4.status === 2 && u4.stdout === `runMutateIsolated: ${path.join(eng, "tools", "ship", "nothere.mjs")} does not exist\n` && u5.status === 2 && u5.stdout === "runMutateIsolated: --jobs and --timeout must be positive numbers\n" && u6.status === 2 && u6.stdout === "runMutateIsolated: --jobs and --timeout must be positive numbers\n");
        const priv = tmp("muttmp-"), out = path.join(tmp("mutout-"), "report.json");
        const r = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--hand", hand, "--jobs", "2", "--timeout", "2500", "--out", out], { TMPDIR: priv });
        const lines = r.stdout.split("\n");
        ok("!! a run with a hand file: exit 0; the first line says the gate, the target, 14 mutants and 2 jobs; the control line says alive; the summary line says `14 mutants: 9 red, 1 crash, 1 hang, 2 ALIVE, 1 invalid`; the two survivors are listed as `  ALIVE: <name>`", r.status === 0 && lines[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 14 mutants, 2 jobs" && lines.includes("[mutate] control (the unmutated gate in the isolated tree): alive") && lines.some((l) => /^\[mutate\] 14 mutants: 9 red, 1 crash, 1 hang, 2 ALIVE, 1 invalid \(\d+ s\)$/.test(l)) && lines.includes('  ALIVE: tok L1:2 str "use strict" -> "use stricu"') && lines.includes('  ALIVE: tok L7:21 bool "true" -> "false"') && lines.filter((l) => l.startsWith("  ALIVE: ")).length === 2);
        const rep = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : null;
        ok("!! --out writes the report: the gate, the target, the control, the counts and 14 results; the temp directory the command was given (TMPDIR) holds nothing afterwards (its farms were removed)", rep !== null && rep.gate === "target-selfcheck.mjs" && rep.target === "target.mjs" && rep.control.status === "alive" && rep.counts.total === 14 && rep.counts.alive === 2 && rep.results.length === 14 && fs.readdirSync(priv).length === 0);
        const only = path.join(tmp("mutonly-"), "only.json"); fs.writeFileSync(only, J(['tok L7:21 bool "true" -> "false"', 'tok L3:22 num "10" -> "11"']));
        const r2 = run(["target-selfcheck.mjs", "target.mjs", "--eng", eng, "--only", only, "--jobs", "1", "--timeout", "2500"]);
        ok("!! --only runs just the named mutants: two mutants, one ALIVE (the untested flag) and one RED", r2.status === 0 && r2.stdout.split("\n")[0] === "[mutate] gate target-selfcheck.mjs, target target.mjs: 2 mutants, 1 jobs" && /\[mutate\] 2 mutants: 1 red, 0 crash, 0 hang, 1 ALIVE, 0 invalid/.test(r2.stdout));
        const engRed = fixture(RED_GATE), r3 = run(["target-selfcheck.mjs", "target.mjs", "--eng", engRed, "--jobs", "1", "--timeout", "2500"]);
        ok("!! a red control exits 3 with `the control is not green` and the red verdict, and prints no summary", r3.status === 3 && r3.stdout.includes("[mutate] control (the unmutated gate in the isolated tree): red 1 FAIL; first: always") && r3.stdout.includes("[mutate] the control is not green: every verdict would be garbage; refusing") && !/\[mutate\] \d+ mutants:/.test(r3.stdout));
    }

    console.log("\n7. THE SOURCE");
    {
        const lib = fs.readFileSync(here("./mutateIsolated.mjs"), "utf8"), cmd = fs.readFileSync(here("./runMutateIsolated.mjs"), "utf8"), code = (t) => t.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
        ok("!! the library has no clock and no Math.random; the command has no exports (the library is the gate's)", !/Math\.random|Date\.now|new Date|performance\.now/.test(code(lib)) && !/^export /m.test(code(cmd)) && /^export /m.test(code(lib)));
        ok("the headers name the files that go together (the library: the command and the gate; the command: the library and the gate), and both files are ASCII", /runMutateIsolated\.mjs/.test(lib) && /mutateIsolated-selfcheck\.mjs/.test(lib) && /mutateIsolated\.mjs/.test(cmd) && /mutateIsolated-selfcheck\.mjs/.test(cmd) && !/[^\x00-\x7F]/.test(lib) && !/[^\x00-\x7F]/.test(cmd));
    }
} finally { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
