// WebGLEngine/tools/ship/bridgeNames-selfcheck.mjs -- 2026-12-30 -- the bridge names nothing that nobody defines.
//
// Run: node tools/ship/bridgeNames-selfcheck.mjs        (~6 s)
//
// `node --check` lets an undefined name through; it throws only when its line runs, inside a request, and the bridge goes on without having answered. Seven such names stood in v4954: the bomb of the
// multiplayer game, the name on the network, Install ADB, the report of an instrument, the reason why an upload to GitHub failed, the push of a duel, and the hash of a peer's zip, which was
// therefore never checked. So this reads every file of ai-bridge/ and ai-bridge/routes/ with a parser (the one that comes with Playwright) and asks for each name who defines it.
//
// SABOTAGE LOG: see the bottom.
import fs from "node:fs"; import http from "node:http"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), AB = path.join(ENG, "ai-bridge"), J = JSON.stringify; let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + String(d).slice(0, 700) : ""}`); if (!c) fails++; };
console.log("bridgeNames-selfcheck");
const babel = (() => { for (const from of [import.meta.url, path.join(ENG, "tools", "render-qa", "x.js")]) try { const r = createRequire(from), at = path.dirname(r.resolve("playwright")); return r(path.join(at, "lib", "transform", "babelBundle.js")); } catch {} return null; })();
const G = new Set([...Object.getOwnPropertyNames(globalThis), "require", "module", "exports", "__dirname", "__filename", "arguments", "undefined", "Bun", "Deno"]);
/** Names that code uses and nothing in it, or in the language, defines. A `typeof x` asks whether there is one, and counts for nothing. */
function unknown(code, esm) {
    const asked = [], ast = babel.babelParse(code, "x.js", esm); let free = null; const plain = new Set();
    babel.traverse(ast, { Program(p) { free = Object.keys(p.scope.globals); }, Identifier(p) { if (p.parent.type === "UnaryExpression" && p.parent.operator === "typeof") return; if (p.isReferencedIdentifier() || p.key === "left") plain.add(p.node.name); } });
    for (const n of free) if (!G.has(n) && plain.has(n)) asked.push(n); return asked;
}
if (!babel) { console.log("  NOT RUN  Playwright is not here, and its parser with it: cd tools/render-qa && npm install"); process.exit(3); }
const files = [AB, path.join(AB, "routes")].flatMap((d) => fs.readdirSync(d).filter((f) => /\.m?js$/.test(f) && !/-selfcheck\.mjs$/.test(f)).map((f) => path.join(d, f))), PAGE = { "puppeteerBridge.js": ["requestAnimationFrame"] /* handed to a page as text of a function, and runs there */ }, bad = [], cannot = [];
for (const f of files) { const code = fs.readFileSync(f, "utf8"); try { const u = unknown(code, /^\s*(import|export)\s/m.test(code)).filter((n) => !(PAGE[path.basename(f)] || []).includes(n)); if (u.length) bad.push(path.basename(f) + ": " + u.join(", ")); } catch (e) { cannot.push(path.basename(f) + ": " + String(e.message).split("\n")[0]); } }
ok("!! *** NO FILE OF THE BRIDGE NAMES WHAT NOBODY DEFINES ***", files.length > 100 && !bad.length && !cannot.length, bad.concat(cannot).join(" | ") || files.length + " files");
ok("...and the reader sees one when there is one, in a function that nothing calls, and lets a typeof pass", J(unknown("function f(a) { return a + b; } const c = typeof d;", false)) === '["b"]');

// A PEER'S ZIP, FETCHED FOR REAL: this computer is one machine and a small server the other. HOME is a folder of its own, so nothing here is installed or offered to anyone.
const T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-pull-")), zip = Buffer.from("PK" + "a build of the engine ".repeat(5000)), cv = await import("../../ai-bridge/chunkVerify.mjs"); let sent = zip, manifest = true;
const peer = http.createServer((q, r) => { const say = (o, c = 200) => { r.writeHead(c, { "Content-Type": "application/json" }); r.end(J(o)); }; if (q.url === "/update/offer") return say({ ok: true, available: true, version: 99999 }); if (q.url === "/update/zip/manifest") return manifest ? say({ ok: true, name: "x.zip", ...cv.chunkManifest(zip) }) : say({ ok: false }, 404); if (q.url === "/update/zip") { r.writeHead(200, { "Content-Length": sent.length }); return r.end(sent); } say({}, 404); });
await new Promise((r) => peer.listen(0, "127.0.0.1", r)); const at = "http://127.0.0.1:" + peer.address().port, dest = path.join(T, "Downloads", "EngineProject_v99999.zip");
const pull = () => new Promise((done) => { fs.rmSync(path.join(T, "Downloads"), { recursive: true, force: true }); fs.mkdirSync(path.join(T, "Downloads")); const run = path.join(T, "pull.js"); /* a file, not -e: there node has http and the rest as globals, and the fault this is about does not show */ fs.writeFileSync(run, `require(${J(path.join(AB, "sysadminBridge.js"))}).pullFrom(${J(at)}).then((r) => { console.log("RESULT " + JSON.stringify(r)); process.exit(0); })`); const c = spawn(process.execPath, [run], { env: { ...process.env, HOME: T, USERPROFILE: T, HTTP_PROXY: "", HTTPS_PROXY: "", http_proxy: "", https_proxy: "" } }); let o = "", e = ""; c.stdout.on("data", (d) => { o += d; }); c.stderr.on("data", (d) => { e += d; }); const stop = setTimeout(() => c.kill(), 30000); c.on("close", () => { clearTimeout(stop); const m = o.match(/^RESULT (.*)$/m); done(m ? JSON.parse(m[1]) : { error: e.slice(0, 300) }); }); });
const good = await pull(), there = fs.existsSync(dest) && fs.readFileSync(dest).equals(zip); ok("!! *** A PEER'S ZIP IS HASHED BEFORE IT IS TAKEN ***, and a good one is taken", good.ok === true && good.hashChecked === true && there, J(good));
sent = Buffer.from(zip); sent[4000] ^= 1; const hurt = await pull(); ok("!! one changed bit, the same length: refused, and nothing of it is left", hurt.ok === false && /verification/.test(hurt.error || "") && !fs.readdirSync(path.join(T, "Downloads")).length, J(hurt));
sent = zip; manifest = false; const old = await pull(); ok("a peer too old to say its hash is still taken, and the answer says that it was not checked", old.ok === true && old.hashChecked === false && /no manifest/.test(J(old)), J(old));
peer.close(); fs.rmSync(T, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAILED` : "\nall checks pass"); process.exit(fails ? 1 : 0);
// SABOTAGE LOG, 2026-12-30: the five files of v4954 put back -> red by name, all seven names in their files; and sysadminBridge.js among them -> a good zip taken unhashed and a hurt one taken, both red by name.
