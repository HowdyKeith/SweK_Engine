// WebGLEngine/tools/ship/changed-selfcheck.mjs -- 2026-12-24
// Run: node tools/ship/changed-selfcheck.mjs
//
// GATES tools/ship/changed.mjs, which runs the tests a change can break. The defect it answers: affected.mjs, asked about server.html, chose 0 of 3,292 gates, because a page is opened
// and never imported. A picker that misses a gate is worse than none, so what is held here is that each of the five reasons finds a gate the others do not, on this tree and
// on a made-up record; and that a red gate is run again by itself and still reported when it is red twice.
//
// Broken on copies, 2026-12-24, each caught: imports not followed; opened files not asked; what it remembers from one question to the next mixed up, empty, or wrong about which gates open a page; a gate that fails once counted as red; a new file unseen by a gate that lists its folder; the shortest gates first. 2026-12-25: any table taken for the times; a second taken for a minute; a browser known only by one name; the gates that read the whole project not asked, or anything that lists a folder taken for one.
"use strict";
import { BROWSER, LONG_MS, WHOLE, choose, loads, memory, pagesLoading, runAll, timesOf } from "./changed.mjs";
import { affectedGates, buildGraph } from "./affected.mjs";
let fails = 0; const ok = (n, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + String(d).slice(0, 300) : "")); if (!c) fails++; };
const graph = buildGraph(), seen = memory(), pick = (f, o = {}) => choose([].concat(f), { graph, seen, ...o }).why, none = { gates: {} }, others = (m) => [...m].filter(([g, r]) => r !== "whole" && !g.endsWith("/changed-selfcheck.mjs")).length;   // this file names what it asks about

const imports = affectedGates(["server.html"], graph).gates.length, page = pick("server.html");
ok("!! a page brings the gates that open or name it, where the import graph brings none", imports === 0 && page.size > 100 && page.has("tools/ship/avatarDock-selfcheck.mjs"), `${imports} by imports, ${page.size} now`);
const stage = pick("face/avatarStage.js", { record: none }), byPage = [...stage].filter(([, r]) => r === "page"); ok("!! a module only a page loads brings the gates that open the page", affectedGates(["face/avatarStage.js"], graph).gates.length === 0 && byPage.length > 10, `${byPage.length}, such as ${byPage[0]}`);
const why = new Set([page, stage, pick("ui/avatarFeelings.mjs")].flatMap((m) => [...m.values()])); ok("all five reasons are in use", ["imports", "opened", "names", "page", "whole"].every((r) => why.has(r)), [...why].join());
const G = "tools/ship/cliArgs-selfcheck.mjs", rec = { gates: { [G]: { reads: ["docs/zz-made-up.bin"], dirs: ["zz/made"] } } }, few = { ...graph, deps: new Map([[G, graph.deps.get(G)]]) };   // the made-up record knows one gate, so only that one is asked
ok("!! a recorded read is enough by itself, and a new file reaches a gate that lists its folder", pick("docs/zz-made-up.bin", { record: rec, graph: few }).get(G) === "opened" && pick("zz/made/new.txt", { record: rec, graph: few, fresh: ["zz/made/new.txt"] }).get(G) === "opened" && !pick("zz/made/new.txt", { record: rec, graph: few }).has(G));
const lone = pick("zz/nobody-knows-this.bin", { record: none }); ok("a file nothing knows brings no gate that would have to know it", others(lone) === 0);
ok("!! but it does bring those that go through the whole project", ["definitionGates", "graveyard", "windowsImport", "roundTrip"].every((n) => lone.get(`tools/ship/${n}-selfcheck.mjs`) === "whole") && WHOLE.test('execFileSync("git", ["ls-files"])') && WHOLE.test("readdirSync(ROOT, o)") && !WHOLE.test("readdirSync(TMP)") && !WHOLE.test("walk(leg)"), `${lone.size} of ${graph.deps.size}`);
ok("a name is matched whole: server.html is not in my-server.html, nor in server.html5", others(pick("rver.html", { record: none })) === 0);
const L = loads("a/p.html", `<script src="/ui/x.js?v=1"></script> ${"im" + "port"} "../b/y.mjs"; fetch("z.json"); "https://x.org/q.js"`); ok("what a page loads: from the root, beside it, and not from another site", ["ui/x.js", "b/y.mjs", "a/z.json"].every((f) => L.has(f)) && L.size === 3, [...L].join());
const P = pagesLoading(["render/slugTicker.mjs"], undefined, seen); ok("a module two steps down is still loaded by the page, and a link to a page is not a load", P.has("gauges3000.html") && !P.has("page-index.html"), [...P].join());
{ const many = Object.fromEntries(Array.from({ length: 1001 }, (_, i) => ["g" + i, i])), dates = Object.fromEntries(Object.keys(many).map((k) => [k, "2026-12-25"])), live = Object.values(timesOf());
  ok("a gate's time is read off the record's one large table of numbers, and a minute is long", timesOf({ host: "box", few: { a: 5 }, at: dates, timings: many }) === many && Object.keys(timesOf({ few: { a: 5 }, at: dates })).length === 0 && LONG_MS === 60000 && live.length > 1000 && live.some((v) => v >= LONG_MS), `${live.filter((v) => v >= LONG_MS).length} of ${live.length} on record are long`);
  ok("a gate that opens a browser is known by what it calls", BROWSER.test("await runInEngineOrigin({ script })") && BROWSER.test("await pw.chromium.launch()") && !BROWSER.test("spawnSync(process.execPath, [gate])")); }
{ const seen = [], one = async (g) => { seen.push(g); const n = seen.filter((x) => x === g).length; return { gate: g, code: g === "bad" || (g === "shy" && n === 1) ? 1 : 0, ms: 1, out: "" }; }, r = await runAll(["fine", "bad", "shy", "long"], { workers: 2, cap: 1, times: { long: 9000 }, one });
  ok("!! a red gate is run again by itself: red twice is red, red once is not, and the longest goes first", r.red.map((x) => x.gate).join() === "bad" && r.ran === 4 && seen[0] === "long" && seen.length === 6, seen.join()); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
