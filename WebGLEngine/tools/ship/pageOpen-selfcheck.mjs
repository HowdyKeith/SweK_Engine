// WebGLEngine/tools/ship/pageOpen-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node tools/ship/pageOpen-selfcheck.mjs   (about 30 s, a headless browser at a time; the real bridge once, a stand-in for it nine times)
//
// The page check of a release (pageOpen.mjs, and its command openPages.mjs), proven on a small tree of pages that are broken in the ways a page can be, each of which has to be named, next to pages that only
// look broken, none of which may be. One of them is v4951's fault: a route of the bridge that answers for a script with JSON. The command is then run as a release runs it, in that small tree, for its exit
// status, and last the real bridge of this tree is started and asked for every file that the real pages load.
//
// NOT HERE: opening the real pages, which is the command itself (a minute or a few at every release, about a quarter of an hour for all of them).
//
// SABOTAGES (2026-12-23 and 24, 53 in pageOpen.mjs, openPages.mjs and the bridge's read-only answer, one change each in a copy of the tree; every one red):
//   which files and pages (6): scripts named by a tag not followed, those in a comment followed, style sheets forgotten, one variant of a page only, the engine page only when it changed, a changed page not opened
//   what the bridge serves (4): the type, the bytes or the status not looked at, no answer passed over      what a page does (13): errors not faults, everything printed a fault, nothing printed one, a missing picture one, a missing
//   script none, JSON for a script none, data for data one, anything taken for data, other sites held against it, what it broke off itself, a question left open, the engine page not waited for, any page left at once
//   the bridge (15): known by its first address only, or taken for every site; pages let past it, or its proxy open; not told to be read-only, doing what it is asked all the same, or refusing plain questions; writing where a person's
//   does, using their home folder, doing what a real one does at a start; left running, not waited for, not killed when it will not listen, or its end not told; its folder left behind      the second look (4): not taken, not
//   believed, not told of, taken for every page      the known list (7): not read, read without its pages, known on every page, hiding a page's other faults, a cured one not told of, the reason not printed or for one page only
//   the exit status (4): faults, or files served wrongly, no reason to fail; no browser a pass; new files not counted as changed
//   FINDINGS: a script in a comment that was followed went unnoticed at first, and so did a page that asks for changes: the first full run had the bridge download Spark into vendor/, which is what SWEK_READ_ONLY is for.
"use strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { importClosure } from "../render-qa/pageFingerprint.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { ENGINE_PAGE, KNOWN_FILE, pageFiles, listPages, pagesToOpen, servedFault, checkServed, faultOf, openPages, readKnown, sortFaults, startBridge } from "./pageOpen.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("pageOpen-selfcheck -- does every page still start, through the bridge, in a real browser?\n");

// ---- a small tree of pages -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), "swek-pageopen-")), put = (f, text) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }, page = (body) => `<!doctype html><title>x</title><body>${body}</body>`;
put("tools/render-qa/manifest.json", JSON.stringify({ defaults: {}, auto: true, pages: [{ name: "ok", url: "/ok.html" }, { name: "ok-two", url: "/ok.html?mode=2" }], exclude: { "login.html": "needs a session" } }));
put("index.html", page('<!-- <script src="old.js"></script> --><script type="module" src="./main.js"></script>')); put("main.js", 'import { one } from "./lib/one.mjs"; window._engineBooting = true; setTimeout(() => { window._engineBooting = false; }, one * 300);\n');
put("old.js", "throw new Error('nobody loads this');\n"); put("lib/one.mjs", 'import "./deep.mjs"; export const one = 1;\n'); put("lib/deep.mjs", "export const deep = 1;\n"); put("lib/late.mjs", "export const late = 1;\n"); put("lib/style.css", "body { color: black }\n"); put("lib/unused.mjs", "export const unused = 1;\n");
put("ok.html", page('<link rel="stylesheet" href="/lib/style.css"><script type="module">import { one } from "./lib/one.mjs"; const { late } = await import("./lib/late.mjs"); document.title = String(one + late);</script>'));
put("throws.html", page('<script>setTimeout(() => { throw new Error("boom in throws"); }, 200);</script>'));
put("rejects.html", page('<script>Promise.reject(new Error("nobody caught this"));</script>'));
put("missing.html", page('<script src="lib/gone.js"></script>'));
put("wall.html", page('<script type="module" src="./wall.js"></script>')); put("wall.js", 'import { TVWall } from "./tv/TVWall.js"; TVWall();\n'); put("tv/TVWall.js", "export const TVWall = () => 1;\n");
put("noname.html", page('<script type="module">import { two } from "./lib/one.mjs"; two();</script>'));
put("quiet.html", page('<img src="no-such-picture.png"><script>console.error("only saying"); fetch("/no-such-setting.json").then((r) => r.status); fetch("/slow").catch(() => {}); const c = new AbortController(); fetch("/slow", { signal: c.signal }).catch(() => {}); c.abort(); alert("a question");</script><script src="http://127.0.0.1:9/elsewhere.js"></script>'));
put("moves.html", page('<script>if (location.hostname === "127.0.0.1") location.hostname = "localhost"; else document.write("<script src=lib/gone2.js></" + "script>");</script>'));
put("data.html", page('<script type="module">import data from "./lib/data.json" with { type: "json" }; if (data.n !== 7) throw new Error("not the data");</script>')); put("lib/data.json", '{"n":7}');
put("reaches.html", page('<script>fetch("/lib/port.txt").then((r) => r.text()).then((port) => { for (const at of ["http://127.0.0.1:", "http://localhost:"]) fetch(at + port + "/save", { method: "POST", mode: "no-cors", body: "x" }).catch(() => {}); });</script>'));
put("login.html", page('<script src="lib/login.mjs"></script>')); put("lib/login.mjs", "export const login = 1;\n");
/** Stands in for the bridge: files as they are, but /tv/ is answered by a route of its own, as in v4951. `cured` takes that route out. */
const serve = (root, cured) => (req, res) => { const u = decodeURIComponent(req.url.split("?")[0]), f = path.join(root, u), t = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" }; if (u === "/slow") return void setTimeout(() => res.end("{}"), 1500); if (u === "/turn") return res.end(String(globalThis.turn = (globalThis.turn || 0) + 1)); if (u.startsWith("/tv/") && !cured()) { res.writeHead(200, { "Content-Type": "application/json" }); return res.end('{"ok":false}'); } if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404, { "Content-Type": "application/json" }); return res.end("{}"); } res.writeHead(200, { "Content-Type": t[path.extname(f)] || "application/octet-stream" }); res.end(fs.readFileSync(f)); };
const names = (list) => list.map((p) => p.url).sort().join(" ");

console.log("1. *** WHAT A PAGE LOADS, AND WHICH PAGES A CHANGE TOUCHES ***");
{
    const eng = pageFiles("index.html", ROOT), one = pageFiles("ok.html", ROOT);
    ok("a page's files are its scripts and style sheets and all that they import, also later on, from anywhere in the tree", [...eng].sort().join() === "index.html,lib/deep.mjs,lib/one.mjs,main.js" && [...one].sort().join() === "lib/deep.mjs,lib/late.mjs,lib/one.mjs,lib/style.css,ok.html", [...one].join(", "));
    ok("...but not one that stands in a comment, or comes from another site", ![...eng].some((f) => /old\.js/.test(f)) && ![...pageFiles("quiet.html", ROOT)].some((f) => /elsewhere/.test(f)));
    const { open, left } = listPages(ROOT);
    ok("every page there is, is opened, and one that needs something else is left out by name and reason", names(open) === "data.html index.html missing.html moves.html noname.html ok.html ok.html?mode=2 quiet.html reaches.html rejects.html throws.html wall.html" && JSON.stringify(left) === '[{"file":"login.html","reason":"needs a session"}]', `${open.length} to open, ${left.length} left out`);
    ok("!! *** a change deep down selects every page that loads it, in each of its variants, and always the engine page ***", names(pagesToOpen(open, ["lib/late.mjs"], ROOT)) === "index.html ok.html ok.html?mode=2" && names(pagesToOpen(open, ["lib/deep.mjs"], ROOT)) === "index.html noname.html ok.html ok.html?mode=2" && names(pagesToOpen(open, ["wall.html"], ROOT)) === "index.html wall.html" && names(pagesToOpen(open, ["docs/notes.md"], ROOT)) === ENGINE_PAGE);
    const real = pageFiles(ENGINE_PAGE, ENG), all = listPages(ENG);
    ok("in this tree: the engine page loads main.js and the two files v4951 lost", ["main.js", "tv/TVWall.js", "tv/TVOverlay.js"].every((f) => real.has(f)) && real.size > 700, `${real.size} files`);
    ok("...and there are hundreds of pages to open", all.open.length > 450 && all.left.every((l) => l.reason.length > 5) && all.open.some((p) => p.url === ENGINE_PAGE), `${all.open.length} to open, ${all.left.length} left out`);
}

console.log("\n2. *** IS EVERY FILE SERVED AS ITSELF? ***");
{
    const js = Buffer.from("export {}"), as = (over) => servedFault("a.mjs", { status: 200, type: "text/javascript; charset=utf-8", body: js, ...over }, js);
    ok("the file itself, as a script, is fine", as({}) === null && servedFault("a.css", { status: 200, type: "text/css", body: js }, js) === null && servedFault("a.wasm", { status: 200, type: "application/wasm", body: js }, js) === null);
    ok("...a refusal, another type, and another file are not", as({ status: 404 }) === "answered 404" && as({ type: "application/json; charset=utf-8" }) === "sent as application/json" && as({ type: null }) === "sent as nothing" && as({ body: Buffer.from("export {};") }) === "another file came back" && servedFault("a.wasm", { status: 200, type: "text/html", body: js }, js) === "sent as text/html");
    let cured = false; const srv = http.createServer(serve(ROOT, () => cured)); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${srv.address().port}`, files = new Set(listPages(ROOT).open.flatMap((p) => [...pageFiles(p.file, ROOT)]));
    const got = await checkServed({ base, files, root: ROOT });
    ok("!! *** v4951's fault: a route that answers for a script is found, and nothing else is ***", JSON.stringify(got.faults) === '[{"file":"tv/TVWall.js","fault":"sent as application/json"}]' && got.asked === [...files].filter((f) => !f.endsWith(".html")).length, `${got.asked} files asked for, ${got.faults.map((f) => f.file + " " + f.fault).join()}`);
    cured = true; ok("...and with that route gone, all is well", (await checkServed({ base, files, root: ROOT })).faults.length === 0);
    srv.closeAllConnections(); await new Promise((r) => srv.close(r)); const dead = await checkServed({ base, files: ["main.js"], root: ROOT }); ok("...and a bridge that is not there is a fault too, not silence", dead.faults.length === 1 && /^no answer/.test(dead.faults[0].fault));
}

console.log("\n3. *** WHAT THE BROWSER SAYS ABOUT A PAGE ***");
{
    const B = "http://127.0.0.1:1", f = (e) => faultOf(e, B);
    ok("an uncaught error is a fault, by its first line", f({ kind: "error", text: "x is not defined\n  at y" }) === "error: x is not defined");
    ok("...what a page merely prints is not, unless it is about a script that would not load", f({ kind: "console", text: "only saying" }) === null && f({ kind: "console", text: `Failed to load module script: Expected a JavaScript module script but the server responded with a MIME type of "application/json" ${B}/a.js` })?.startsWith("script: ") && f({ kind: "console", text: `Failed to load module script ${B}/a.js` }) === "script: Failed to load module script /a.js");
    ok("...a missing script, style sheet or wasm file is, a missing picture or setting is not", f({ kind: "answer", url: B + "/a.js?v=2", status: 404, resource: "script" }) === "answered 404: /a.js" && f({ kind: "answer", url: B + "/a.css", status: 500, resource: "stylesheet" }) === "answered 500: /a.css" && f({ kind: "answer", url: B + "/a.png", status: 404, resource: "image" }) === null && f({ kind: "answer", url: B + "/a.json", status: 404, resource: "fetch" }) === null);
    ok("...a script that is sent as something else is", f({ kind: "answer", url: B + "/tv/a.js", status: 200, type: "application/json", resource: "script" }) === "sent as application/json: /tv/a.js" && f({ kind: "answer", url: B + "/a.js", status: 200, type: "text/javascript", resource: "script" }) === null);
    ok("...but data that a page loads as a module is meant to be data", f({ kind: "answer", url: B + "/a.json", status: 200, type: "application/json", resource: "script" }) === null && f({ kind: "answer", url: B + "/a.json", status: 200, type: "text/html", resource: "script" }) === "sent as text/html: /a.json");
    ok("!! *** the bridge is the bridge under any name: the engine page moves itself to the machine's network address ***", f({ kind: "answer", url: "http://192.0.2.2:1/tv/a.js", status: 404, resource: "script" }) === "answered 404: /tv/a.js" && f({ kind: "console", text: "Failed to load module script http://192.0.2.2:1/a.js" }) === "script: Failed to load module script /a.js" && f({ kind: "answer", url: "http://127.0.0.1:12/a.js", status: 404, resource: "script" }) === null);
    ok("...what another site does is not, nor what the page itself broke off", f({ kind: "answer", url: "https://example.org/a.js", status: 404, resource: "script" }) === null && f({ kind: "failed", url: "https://example.org/a.js", resource: "script", text: "net::ERR_FAILED" }) === null && f({ kind: "failed", url: B + "/a.js", resource: "script", text: "net::ERR_ABORTED" }) === null && f({ kind: "failed", url: B + "/a.js", resource: "script", text: "net::ERR_FAILED" }) === "did not arrive: /a.js");
    const row = { fault: "old trouble", why: "because" }, everywhere = { fault: "no camera", why: "none here" }, s = sortFaults([{ url: "a.html", faults: ["error: old trouble 7", "error: new trouble"] }, { url: "b.html", faults: ["error: old trouble 7", "error: no camera"] }, { url: "c.html", faults: [] }], { "a.html": [row], "c.html": [{ fault: "cured", why: "x" }], "d.html": [{ fault: "not opened", why: "x" }], "*": [everywhere] });
    ok("!! *** a known fault is known on its own page only, and a new one next to it is still new ***", JSON.stringify(s.fresh) === '[{"url":"a.html","fault":"error: new trouble"},{"url":"b.html","fault":"error: old trouble 7"}]' && s.known.length === 2 && s.known[0].why === "because" && s.known[1].why === "none here");
    ok("...and one that no longer happens is named, if its page was opened", JSON.stringify(s.gone) === '[{"page":"c.html","fault":"cured"}]');
    const known = readKnown(ENG), rows = Object.entries(known).flatMap(([p, list]) => list.map((r) => [p, r])), pages = new Set(listPages(ENG).open.map((p) => p.url));
    ok(`every row of ${KNOWN_FILE} names a page there is, a fault and a reason`, rows.every(([p, r]) => (p === "*" || pages.has(p)) && r.fault.length > 5 && r.why.length > 20) && !(ENGINE_PAGE in known), `${rows.length} known`);
}

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) console.log("\n  ----  4 and 5 SKIPPED, and that is not a pass: " + skip);
else {
    console.log("\n4. *** THE BROKEN PAGES, OPENED ***");
    let cured = false; const srv = http.createServer(serve(ROOT, () => cured)); await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${srv.address().port}`, browser = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args }), { open } = listPages(ROOT), told = [];
    let reached = 0; const other = http.createServer((req, res) => { reached++; res.end("{}"); }); await new Promise((r) => other.listen(0, "127.0.0.1", r)); put("lib/port.txt", String(other.address().port));
    try {
        const res = await openPages({ browser, base, pages: open, seconds: 1, workers: 4, engineSeconds: 5, onPage: (r) => told.push(r.url) }), of = Object.fromEntries(res.map((r) => [r.url, r.faults.join(" + ")]));
        ok("a page that works has no fault, in either variant, and the engine page is waited for until it says it has started", of["ok.html"] === "" && of["ok.html?mode=2"] === "" && of["index.html"] === "");
        ok("!! *** each broken page is named with what broke it ***", of["throws.html"] === "error: boom in throws" && of["rejects.html"] === "error: nobody caught this" && of["missing.html"] === "answered 404: /lib/gone.js" && /does not provide an export named 'two'/.test(of["noname.html"]), JSON.stringify([of["throws.html"], of["rejects.html"], of["missing.html"], of["noname.html"]]));
        ok("!! *** and v4951's fault stops the page that has it ***", /sent as application\/json: \/tv\/TVWall\.js/.test(of["wall.html"]), of["wall.html"]);
        ok("...a page that prints an error, misses a picture, gives up on an answer, asks a question and uses a dead site is not called broken", of["quiet.html"] === "", of["quiet.html"] || "no fault");
        ok("...nor is one that loads its data as a module", of["data.html"] === "", of["data.html"] || "no fault");
        ok("!! *** a page that moves itself to another name of this machine, as the engine page does, is still watched ***", of["moves.html"] === "answered 404: /lib/gone2.js", of["moves.html"] || "no fault");
        ok("!! *** no page gets past this bridge: what one sends to another port never arrives ***", of["reaches.html"] === "" && reached === 0 && (await fetch(`http://127.0.0.1:${other.address().port}/`)).ok && reached === 1, `${reached - 1} arrived`);
        ok("results come in the order asked for, and each page is told of once", names(res) === names(open) && res.every((r, i) => r.url === open[i].url && r.ms > 0) && told.length === open.length);
        cured = true; put("main.js", "window._engineBooting = true;\n"); const stuck = await openPages({ browser, base, pages: open.filter((p) => ["index.html", "wall.html"].includes(p.url)), seconds: 0, engineSeconds: 1 });
        ok("!! *** an engine page that stays on ENGINE STARTING without any error is a fault as well ***", stuck[0].faults.join() === "never finished starting (1 s)" && stuck[1].faults.length === 0, stuck[0].faults.join());
        put("main.js", 'import { one } from "./lib/one.mjs"; window._engineBooting = false; void one;\n');
    } finally { await browser.close(); for (const x of [srv, other]) { x.closeAllConnections(); x.close(); } }

    console.log("\n5. *** THE COMMAND, AS A RELEASE RUNS IT ***");
    for (const f of importClosure(path.join(ENG, "tools", "ship", "openPages.mjs"), ENG)) put(path.relative(ENG, f).split(path.sep).join("/"), fs.readFileSync(f));
    put("ai-bridge/server.js", `const http = require("http"), fs = require("fs"), path = require("path"); const serve = ${serve.toString()}; const e = process.env; if (!e.SWEK_TEST_SERVER || !e.SWEK_READ_ONLY || e.HOME === ${JSON.stringify(os.homedir())} || require("os").tmpdir() !== e.HOME) process.exit(9); http.createServer(serve(path.join(__dirname, ".."), () => fs.existsSync(path.join(__dirname, "cured")))).listen(+process.env.PORT, "127.0.0.1");\n`);
    put("server.html", page("console")); put("first.html", page('<script>fetch("/turn").then((r) => r.json()).then((n) => { if (n === 1) throw new Error("only the first time"); });</script>')); for (const f of ["throws", "rejects", "missing", "noname", "moves"]) fs.unlinkSync(path.join(ROOT, f + ".html"));
    const git = (...a) => execFileSync("git", ["-c", "user.name=x", "-c", "user.email=x@example.invalid", "-c", "commit.gpgsign=false", ...a], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    git("init", "-q"); git("add", "-A"); git("commit", "-q", "-m", "released");
    const { NODE_PATH = "" } = process.env, pw = path.dirname(path.dirname(createRequire(import.meta.url).resolve(from.endsWith("playwright") ? from : "playwright", { paths: [path.dirname(from), ENG, path.join(ENG, "tools", "render-qa")] }))), run = (...a) => { const r = spawnSync(process.execPath, [path.join(ROOT, "tools/ship/openPages.mjs"), "--seconds", "0.5", ...a], { cwd: os.tmpdir(), encoding: "utf8", timeout: 90000, env: { ...process.env, NODE_PATH: [NODE_PATH, pw].filter(Boolean).join(path.delimiter) } }); return { code: r.status, text: r.stdout + r.stderr, last: (r.stdout || "").trim().split("\n").pop() }; };
    const quiet = run("--since", "HEAD");
    ok("nothing changed: the engine page alone is opened, and the file that is not served as itself still fails it", quiet.code === 1 && /opening 1 of \d+ pages/.test(quiet.text) && /FAULT {2}\/tv\/TVWall\.js {2}sent as application\/json/.test(quiet.text) && /ok {5}index\.html/.test(quiet.text), `exit ${quiet.code}: ${quiet.last}`);
    put("ai-bridge/cured", "1"); const good = run("--since", "HEAD"); ok("...with the bridge cured it passes, exit 0", good.code === 0 && /ALL OPEN -- 1 of 1 pages open with nothing new wrong/.test(good.last), `exit ${good.code}: ${good.last}`);
    put("lib/late.mjs", 'setTimeout(() => { throw new Error("late trouble"); }, 50); export const late = 1;\n'); put("fresh.html", page("a new page"));
    const bad = run("--since", "HEAD"); ok("!! *** a changed file that breaks two pages: both and the new page are opened, the two once more, exit 1, and the last line names them ***", bad.code === 1 && /again {2}ok\.html/.test(bad.text) && /opening 2 of them once more/.test(bad.text) && /FAULT {2}ok\.html/.test(bad.text) && /opening 4 of \d+ pages/.test(bad.text) && /ok {5}fresh\.html/.test(bad.text) && /FAULTS -- 2 of 4 pages open with nothing new wrong; not these: ok\.html(\?mode=2)?, ok\.html/.test(bad.last), `exit ${bad.code}: ${bad.last}`);
    put(KNOWN_FILE, JSON.stringify({ pages: { "ok.html": [{ fault: "late trouble", why: "left as it is for this test" }], "ok.html?mode=2": [{ fault: "late trouble", why: "left as it is for this test" }], "index.html": [{ fault: "was cured long ago", why: "left as it is for this test" }] } }));
    const known = run("--since", "HEAD"); ok("...listed with a reason they pass, the reason is printed, and a row that is no longer needed is named", known.code === 0 && /known, and left as it is: ok\.html, ok\.html\?mode=2 -- left as it is for this test/.test(known.text) && /no longer happens, take it out of tools\/ship\/page-open-known\.json: index\.html -- was cured long ago/.test(known.text), `exit ${known.code}: ${known.last}`);
    const all = run("--all"), only = run("--only", "ok.html"); ok("--all opens every page and says which are left out, --only those that are named", all.code === 0 && /opening (\d+) of \1 pages: every page/.test(all.text) && /login\.html \(needs a session\)/.test(all.text) && only.code === 0 && /opening 2 of \d+ pages: the pages named/.test(only.text));
    ok("!! *** a page that is wrong the first time only is not held against the round, and is still told of ***", /again {2}first\.html/.test(all.text) && /opening 1 of them once more/.test(all.text) && /ok {5}first\.html/.test(all.text) && /wrong the first time only: first\.html -- error: only the first time/.test(all.text) && !/again|once more|first time/.test(only.text), all.last);
    const nope = [run("--only", "no-such.html"), run("--since", "no-such-commit"), run("--al")]; ok("!! *** what cannot be run is NOT RUN, exit 3, never a pass; a mistyped option is refused ***", nope[0].code === 3 && nope[1].code === 3 && nope.slice(0, 2).every((r) => /NOT RUN, and that is not a pass/.test(r.last)) && nope[2].code === 2, nope.map((r) => r.code).join());
    put("ai-bridge/server.js", 'console.log("the port is taken by a test"); process.exit(1);\n'); const dead = run("--since", "HEAD"); ok("...nor is a bridge that does not come up", dead.code === 3 && /the bridge did not come up \(exit 1\): the port is taken by a test/.test(dead.last), dead.last);
    const deaf = (more) => put("ai-bridge/server.js", `process.on("SIGTERM", () => {}); require("http").createServer((q, r) => r.end("here")).listen(+process.env.PORT, "127.0.0.1", () => {${more}});\n`), lives = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
    deaf(""); const d = await startBridge(ROOT, { stopMs: 300 }), up = lives(d.pid); await d.stop(); ok("!! *** a bridge that will not listen is stopped all the same, and stop() returns only when it is gone ***", up && !lives(d.pid) && !fs.existsSync(d.home));
}
fs.rmSync(ROOT, { recursive: true, force: true });

console.log("\n6. *** THE REAL BRIDGE OF THIS TREE ***");
{
    const b = await startBridge(ENG); let r, home, no, own; try { no = await fetch(b.base + "/no-such-route", { method: "POST", body: "{}" }); no = [no.status, await no.text()]; own = fs.existsSync(path.join(b.home, "swek_bridge_port.json")); const { open, left } = listPages(ENG), files = new Set([...open, ...left].flatMap((p) => [...pageFiles(p.file, ENG)])); r = await checkServed({ base: b.base, files, root: ENG }); home = fs.existsSync(b.home) && b.home !== os.homedir(); } finally { await b.stop(); }
    ok("!! *** every script, style sheet and wasm file that any page loads comes back as itself ***", r.asked > 1500 && r.faults.length === 0, `${r.asked} files${r.faults.length ? "; not these: " + r.faults.slice(0, 6).map((f) => `${f.file} (${f.fault})`).join(", ") : ""}`);
    ok("!! *** it answers questions and does nothing else: whatever a page would have it install, save or start is refused ***", no[0] === 403 && /"read only: /.test(no[1]), no.join(": ").slice(0, 90));
    ok("...and says where it listens in a folder of its own, not where the programs that look for a person's bridge read it", own);
    let alive = true; try { process.kill(b.pid, 0); } catch { alive = false; } ok("...from a bridge with a home folder of its own, which is gone afterwards, as the bridge is", home && !fs.existsSync(b.home) && !alive);
}
console.log(`\npageOpen-selfcheck: ${fails ? fails + " FAILURE(S)" : "all checks pass"}`);
process.exit(fails ? 1 : 0);
