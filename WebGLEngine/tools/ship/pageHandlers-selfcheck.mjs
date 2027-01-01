// WebGLEngine/tools/ship/pageHandlers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: no page has a button that calls a name the page does not give it.
//
// A module keeps its functions to itself, so <button onclick="train()"> beside <script type="module"> function train() ... does nothing when it is pressed, and nothing is said but in the console. Five pages had been
// like that since August (2027-01-01: box3d-vs-jolt, dock-brain, dock-hazards, anime4k, es-hull-combat). Every page's on...="" attributes are read for the names they call, and each has to be given: by a script of the page that is no module,
// by a file it loads, or by a module that puts it on window. Those pages' buttons are then pressed in a browser.
//   1 THE READING   2 EVERY PAGE   3 THE FIVE, PRESSED
// SABOTAGE LOG at the foot.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."); let failed = 0;
function ok(name, r) { if (r !== true) failed++; console.log(`  ${r === true ? "PASS" : "FAIL"}  ${name}${r === true ? "" : "  -- " + r}`); }
const esc = (s) => s.replace(/\$/g, "\\$"), KEYWORDS = new Set("if for while switch return typeof function catch new void this event alert confirm prompt open close print focus blur scrollTo fetch parseInt parseFloat Number String Boolean Date Math JSON Object Array encodeURIComponent setTimeout setInterval requestAnimationFrame".split(" "));
/** The names a page's on...="" attributes call that nothing in the page gives them. source(src): the text of a file the page loads, or null where it cannot be read (then nothing is said of the page). */
export function deadNames(html, source) {
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)], markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, ""), called = new Set();
    for (const m of markup.matchAll(/\son[a-z]+\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) { const code = (m[1] ?? m[2]).replace(/&quot;|&#39;/g, "'").replace(/'(?:[^'\\]|\\.)*'/g, "''"); for (const c of code.matchAll(/(?<![\w$.])(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/g)) if (!KEYWORDS.has(c[1]) && !new RegExp(`(?:function|const|let|var)\\s+${esc(c[1])}\\b`).test(code)) called.add(c[1]); } if (!called.size) return [];
    let plain = "", all = ""; for (const [, attrs, body] of scripts) { const src = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i), text = src ? source(src[1]) : body; if (text === null) return []; all += text + "\n"; if (!/type\s*=\s*["']module["']/i.test(attrs)) plain += text + "\n"; }
    for (const m of all.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+\.m?js)["']/g)) all += (source(m[1]) ?? "") + "\n";
    const puts = [...all.matchAll(/Object\.assign\(\s*(?:window|globalThis|self)\s*,\s*\{([\s\S]*?)\}\s*\)/g)].map((m) => m[1]).join(",");
    return [...called].filter((n) => { const e = esc(n); return !new RegExp(`(?:function\\*?|const|let|var|class)\\s+${e}\\b|[,{]\\s*${e}\\s*=`).test(plain) && !new RegExp(`(?:window|globalThis|self)(?:\\.${e}|\\[["']${e}["']\\])\\s*=(?!=)`).test(all) && !new RegExp(`(?:^|[,{\\s])${e}\\s*(?:[,:(]|$)`).test(puts); });
}

console.log(" 1 the reading");
const page = (button, script, attrs = "") => `<button onclick="${button}">x</button><script${attrs}>${script}</script>`, M = ' type="module"', none = () => null, dead = (...a) => deadNames(page(...a), none).join();
ok("a module's own function is out of a button's reach; put on window in any of the usual ways, or in a plain script, it is not", dead("go()", "function go() {}", M) === "go" && dead("go()", "function go() {}") === "" && dead("go()", "window.go = () => 1", M) === "" && dead("go()", "Object.assign(window, { stop, go });", M) === "" && dead("go()", "Object.assign(window, { stop });", M) === "go" && dead("go()", "globalThis['go'] = 1", M) === "" && dead("go()", "if (window.go == 1) {}", M) === "go" || "misread");
ok("a method, a word in quotes, what the browser has, a button in a comment or in a script's text, and what a loaded file gives, are no mistakes; every name of an attribute is read", dead("this.go(); say.it('go()')", "", M) === "" && dead("alert('go()')", "", M) === "" && deadNames(`<!-- <b onclick="go()"> --><script>x = '<b onclick="go()">'</script>`, none).length === 0 && deadNames(`<b onclick="go()"></b><script src="a.js"></script>`, () => "function go() {}").length === 0 && deadNames(`<b onclick="go()"></b><script src="a.js"></script>`, () => "").join() === "go" && dead("a(); if (b(1)) c()", "function b() {}") === "a,c" && deadNames(`<i onchange='go(event)'></i>${page("", "function go() {}", M)}`, none).join() === "go" || "misread");

console.log(" 2 every page");
const pages = fs.readdirSync(ENG).filter((f) => f.endsWith(".html")), read = new Map(), source = (src) => { if (/^(?:https?:)?\/\//.test(src)) return null; const f = path.join(ENG, src.split("?")[0].replace(/^\.?\//, "")); if (!read.has(f)) read.set(f, fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""); return read.get(f); };
let asks = 0; const bad = pages.flatMap((f) => { const html = fs.readFileSync(path.join(ENG, f), "utf8"); asks += /\son(?:click|change|input)\s*=\s*["']/.test(html); const d = deadNames(html, source); return d.length ? [`${f}: ${d.join(", ")}`] : []; });
ok(`${pages.length} pages, ${asks} of them with such attributes: every name they call is there`, pages.length > 400 && asks > 15 && (!bad.length || bad.join(" | ")));

console.log(" 3 the five, pressed");
const run = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 120000, script: `async () => {
    const errs = [], until = async (g, ms = 20000) => { const t = performance.now(); while (performance.now() - t < ms) { let v; try { v = g(); } catch (e) { v = null; } if (v) return v; await new Promise((r) => setTimeout(r, 40)); } return null; };
    const open = async (u) => { const f = document.createElement("iframe"); f.width = 1000; f.height = 700; f.src = u; document.body.append(f); await new Promise((r) => { f.onload = r; }); f.contentWindow.addEventListener("error", (e) => errs.push(u + ": " + e.message)); return f.contentWindow; }, by = (w, fn) => w.document.querySelector('[onclick^="' + fn + '("]'), T = (w, id) => w.document.getElementById(id).textContent;
    const out = {}; await Promise.all([
        (async () => { const w = await open("/anime4k.html"); await until(() => /Anime4K/.test(T(w, "metric"))); const was = T(w, "metric"); const s = w.document.getElementById("deblur"); s.value = "0"; s.dispatchEvent(new w.Event("input")); out.render = !!await until(() => T(w, "dv") === "0.0" && T(w, "metric") !== was); const c = w.document.getElementById("cA4k"); c.width = 1; by(w, "genTest").click(); out.genTest = !!await until(() => c.width > 1); out.loadFile = typeof w.loadFile; })(),
        (async () => { const w = await open("/box3d-vs-jolt.html"); await until(() => /%/.test(T(w, "diff"))); by(w, "restart").click(); out.restart = typeof w.restart; })(),
        (async () => { const w = await open("/es-hull-combat.html"); await until(() => typeof w.toggle === "function"); const b = w.document.getElementById("pauseBtn"), was = b.textContent; b.click(); out.pause = was + ">" + b.textContent; b.click(); by(w, "reset").click(); })(),
        ...["dock-brain", "dock-hazards"].map(async (p) => { const w = await open("/" + p + ".html"); await until(() => typeof w.train === "function", 5000); const was = T(w, "status"); by(w, "train").click(); out[p] = !!await until(() => T(w, "status") !== was); by(w, "resetPolicy").click(); }),
    ]); return { out, errs }; }` });
if (!run.ok && run.skipped) console.log("  SKIP  the five pages in a browser: " + run.reason);
else ok("the upscaler draws again when its slider moves and when its test image is asked for, the two worlds start again, the hulls' battle pauses and begins anew, both docking brains train and are reset, and no press is an error", run.ok && !run.result.errs.length && !run.pageErrors.length && JSON.stringify(run.result.out, Object.keys(run.result.out).sort()) === '{"dock-brain":true,"dock-hazards":true,"genTest":true,"loadFile":"function","pause":"Pause>Resume","render":true,"restart":"function"}' || JSON.stringify(run.result || run.reason).slice(0, 500) + (run.pageErrors || []).join());
console.log(failed ? `pageHandlers-selfcheck: ${failed} FAILED` : "pageHandlers-selfcheck: all checks pass"); process.exit(failed ? 1 : 0);
// SABOTAGE LOG (2027-01-01), one fault each, 9 of 9 RED, the untouched control 0 red. Rows gone red in brackets.
//   restart, train, the upscaler's render and the battle's pause each kept in its module again [2 and 3]; a button of brain-lab.html that calls a name that is not there [2]; the upscaler's render that returns at once [3];
//   a module read as a plain script [both of 1]; comments read as markup, and only the first name of an attribute read [1]. The gate's own first run found the fifth page, es-hull-combat, which the look by hand had passed over.
