// WebGLEngine/tools/ship/mainParts-selfcheck.mjs -- 2026-12-30 -- the parts that left main.js are handed what they take, and main.js does not grow back.
//
// Run: node tools/ship/mainParts-selfcheck.mjs        (~0.3 s)
//
// 32 parts, 15,861 of main.js's 25,828 lines, stand in main/*.mjs, each called in the place where it stood. They were cut with a parser: put back, the text is the same line for line, and
// the engine page of before and after had the same 1,531 globals, each of the same kind and with the same keys, the same elements and no error. This holds what can go wrong from here on.
// The first cut did go wrong: a list handed itself over before it was made (DEMO_MODES), and the engine page stopped half way. That is the row about what stands below the call.
//
// SABOTAGE LOG: see the bottom.
import fs from "node:fs"; import path from "node:path";
import { mainParts, mainNow, mainText, MAIN } from "./mainText.mjs";
const DIR = path.join(path.dirname(MAIN), "main"), J = JSON.stringify, src = fs.readFileSync(MAIN, "utf8"), parts = mainParts(), now = mainNow(), files = fs.readdirSync(DIR).filter((f) => f.endsWith(".mjs")); let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 500) : ""}`); if (!c) fails++; };
console.log("mainParts-selfcheck");
const off = parts.filter((p) => p.text === null || p.given === null || p.given !== p.taken); ok("!! *** EVERY PART IS GIVEN EXACTLY WHAT IT TAKES ***", parts.length >= 32 && !off.length, off.map((p) => p.file + " " + p.part).join(", ") || parts.length + " parts");
const made = files.flatMap((f) => [...fs.readFileSync(path.join(DIR, f), "utf8").matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1])).sort(), calls = parts.map((p) => p.part).sort(), twice = calls.filter((p) => (src.match(new RegExp(`(?<![\\w.])${p}\\(\\{`, "g")) || []).length !== 1); ok("!! each part is called, and once", J(made) === J(calls) && !twice.length, made.filter((x) => !calls.includes(x)).concat(twice).join(", "));
const text = off.length ? src : mainText(), written = (n) => new RegExp(`(?<![\\w.$"'\`-])${n}\\s*(?:=(?![=>])|[-+*/|&^%]=|\\?\\?=|\\|\\|=|&&=|\\+\\+|--)|(?:\\+\\+|--)${n}\\b`).test(text.replace(new RegExp(`^let [^;]*?\\b${n}\\b[^;]*;`, "m"), "").replace(/^\s*\/\/.*$/gm, "")), lets = new Map([...src.matchAll(/^(let|const|class) +(\w+)/gm)].map((m) => [m[2], { kind: m[1], at: m.index }]));
const old = parts.flatMap((p) => p.given.split(", ").filter((n) => lets.get(n)?.kind === "let" && written(n)).map((n) => p.part + ": " + n)); ok("!! *** WHAT MAIN.JS CHANGES LATER IS NOT HANDED OVER AS IT WAS ***, but read and set through `main`", !old.length, old.slice(0, 6).join(", ") || [...lets.values()].filter((l) => l.kind === "let").length + " that may change");
const early = parts.flatMap((p) => p.given.split(", ").filter((n) => n !== "main" && lets.has(n) && lets.get(n).at >= src.lastIndexOf("\n", p.at)).map((n) => p.part + ": " + n)); ok("!! *** NOTHING IS HANDED OVER BEFORE IT IS MADE ***: what stands below the call goes through `main` too", !early.length, early.join(", "));
const bare = (t) => t.replace(/^\s*\/\/.*$/gm, ""), used = new Set(parts.flatMap((p) => (/\bmain\b/.test(p.given) ? [...bare(p.text).matchAll(/(?<![\w$.\/"'`-])main\.(?!js\b)(\w+)/g)].map((m) => m[1]) : []))), sets = new Set(parts.flatMap((p) => (/\bmain\b/.test(p.given) ? [...bare(p.text).matchAll(/(?<![\w$.\/"'`-])main\.(\w+)\s*(?:=(?![=>])|[-+*/|&]=|\?\?=|\+\+|--)/g)].map((m) => m[1]) : []))), wrong = [...used].filter((n) => !now.some((x) => x.name === n)).concat([...sets].filter((n) => !now.some((x) => x.name === n && x.set)), now.filter((x) => !x.same || !used.has(x.name)).map((x) => x.name));
ok("!! `main` is each name itself, for reading and, where a part sets it, for setting", now.length >= 78 && !wrong.length, [...new Set(wrong)].join(", ") || `${now.length} names, ${sets.size} of them set`);
const lost = files.flatMap((f) => [...bare(fs.readFileSync(path.join(DIR, f), "utf8")).matchAll(/\bimport\(\s*(?:\/\*.*?\*\/\s*)?["'](\.[^"'?]+)/g)].map((m) => m[1]).filter((r) => !fs.existsSync(path.join(DIR, r))).map((r) => f + ": " + r)); ok("every file that a part imports is where it says", !lost.length, lost.join(", "));
ok("main.js does not grow back: 600,000 characters at most", src.length < 600000, `${src.length} characters, ${src.split("\n").length} lines; ${text.length} with its parts`);
console.log(fails ? `\n${fails} FAILED` : "\nall checks pass"); process.exit(fails ? 1 : 0);
// SABOTAGE LOG, 2026-12-30, each on the files themselves and put back, each red by name:
//   a name left out of a call; a call taken out; a changing value handed over plain; DEMO_MODES handed to the list that makes it; `main` that does not set; an import one folder off.
