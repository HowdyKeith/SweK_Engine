// WebGLEngine/tools/ship/peersCheckIn-selfcheck.mjs -- 2026-12-25 -- A PEER CHECKS IN, AND EVERYTHING THAT LISTS PEERS SHOWS IT.
//
// Run: node tools/ship/peersCheckIn-selfcheck.mjs
//
// The front page's Roundhouse tab and report.html both said "no peers have checked in" whatever had happened: they took GET /lighthouse's `roster` for a list, and it is an object by key. Behind that stood three
// more: checkIn() kept neither the build a peer runs nor what it is doing, though both pages ask for them; the peer's own script never sent the second; and the phone scan threw on the first peer that
// ever checked in. Each part had a gate, and each gate read its own part's text or fed it a list written by hand. So this one goes the whole way round: the real script checks in with the bridge's real
// handler, and the two real pages are read in a browser.
//
// Nothing of the owner's is touched: the handler keeps its roster in a folder of this gate's own (it looks under the folder it was started in), the script keeps its list of addresses there too, and the
// "own SweK" it asks what it is doing is this gate. The physics that a peer measures besides, six seconds of it, is left out: the script goes without it where it fails, and this is about the rest of what a peer says.
//
// Broken on copies, 2026-12-25, each caught: either page reads the roster as a list again | the build or the activity is dropped at check-in | the rows leave both out | the script does not ask its own SweK |
// silence is taken for idle | a stranger's block is kept whole | the other hub's list always wins | the phone scan is handed the object again | a witness has no address | a phase is called a round | a
// transcript is offered to a run that has none.
"use strict";
import fs from "node:fs"; import http from "node:http"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath, pathToFileURL } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { activityOf, activitySaid, readActivity, fleetActivity } from "../roundhouse/activity.mjs";
import { checkIn, emptyRoster, rosterSummary } from "../roundhouse/lighthouse.mjs";
import { rosterWitnesses, classifyCandidates } from "../roundhouse/candidateKnown.mjs";
import { fleetFromRoster } from "../roundhouse/officeDispatch.mjs";
import { mergeRosters } from "../roundhouse/meshMerge.mjs";
import VM from "./versionMarker.js";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0; const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (detail ? "   " + detail : "")); if (!cond) fails++; };
console.log("peersCheckIn-selfcheck -- a peer checks in, and everything that lists peers shows it\n");

const HOME = fs.mkdtempSync(path.join(os.tmpdir(), "swek-peers-")); fs.mkdirSync(path.join(HOME, "tools/roundhouse"), { recursive: true });
const VERSION = VM.markerRe("ENGINE_VERSION").exec(fs.readFileSync(path.join(ENG, "main.js"), "utf8"))[1]; fs.writeFileSync(path.join(HOME, "main.js"), `const ENGINE_VERSION = "${VERSION}";\n`);
process.chdir(HOME); const B = require(path.join(ENG, "ai-bridge/fingerprintBridge.js"));
const RUN = { id: "curriculum-7", device: "curriculum", round: 3, maxRounds: 8, startedAt: Date.now() - 60000, unit: "phase" };
let asked = 0; const TYPE = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json" };
const web = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x"), json = (o, code = 200) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (u.pathname.startsWith("/lighthouse")) { req.url = u.pathname; if (B.handle(req, res)) return; }
    if (u.pathname === "/fabric/whoami") { asked++; return json({ ok: true, name: "the peer's own", doing: activityOf(RUN) }); }
    if (u.pathname === "/fingerprint") return json({ host: "hub", roundhouse: activityOf(null) });
    const f = path.join(ENG, decodeURIComponent(u.pathname)); if (req.method === "GET" && f.startsWith(ENG) && TYPE[path.extname(f)] && fs.existsSync(f)) { res.writeHead(200, { "Content-Type": TYPE[path.extname(f)] }); return fs.createReadStream(f).pipe(res); }
    json({ ok: false, error: "not in this gate" }, 404);
});
await new Promise((r) => web.listen(0, "127.0.0.1", r)); const PORT = web.address().port, AT = `http://127.0.0.1:${PORT}`;
const post = (o) => fetch(AT + "/lighthouse/checkin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }).then((r) => r.json()), list = () => fetch(AT + "/lighthouse").then((r) => r.json());

// ---- 1. THE SCRIPT A PEER RUNS, AGAINST THE BRIDGE'S OWN HANDLER ----
{
    console.log("1. a peer checks in");
    const quick = pathToFileURL(path.join(HOME, "quick.mjs")).href; fs.writeFileSync(new URL(quick), `import { register } from "node:module"; register("data:text/javascript," + encodeURIComponent('export async function resolve(name, more, next) { if (name.endsWith("/peerReport.mjs")) throw new Error("left out by this gate"); return next(name, more); }'));\n`);
    const said = await new Promise((done) => { let out = ""; const p = spawn(process.execPath, ["--import", quick, path.join(ENG, "tools/roundhouse/lighthouse_checkin.mjs"), AT], { cwd: HOME, env: { ...process.env, PORT: String(PORT), SWEK_LIGHTHOUSE_MEMO: path.join(HOME, "memo") } }); p.stdout.on("data", (d) => out += d); p.stderr.on("data", (d) => out += d); p.on("close", (code) => done({ code, out })); });
    const j = await list(), r = (j.summary.rows || [])[0] || {};
    ok("the script gets in, and the list has one peer", said.code === 0 && j.summary.peerCount === 1 && r.host === os.hostname(), said.code === 0 ? "" : said.out.slice(-300));
    ok("!! the list says which build the peer runs", r.engineVersion === VERSION, String(r.engineVersion));
    ok("!! ...and what it is doing, which the script asked its own SweK for", asked === 1 && r.roundhouse && r.roundhouse.state === "running" && r.roundhouse.device === "curriculum" && r.roundhouse.round === 3 && r.roundhouse.unit === "phase", JSON.stringify(r.roundhouse));
    ok("the office reads the same activity for that peer", (fleetFromRoster(j.roster)[0].activity || {}).state === "running", "officeDispatch.mjs hands work only to a peer that says it is idle");
    ok("the script kept its list of addresses where it was told", fs.readFileSync(path.join(HOME, "memo"), "utf8").includes(AT));
}

// ---- 2. PEERS OF OTHER KINDS, WITHOUT A BROWSER ----
{
    console.log("\n2. what is kept, and what is not");
    const at = (h) => new Date(Date.UTC(2026, 11, 25, h)).toISOString(), box = (host, more) => ({ host, arch: "x64", platform: "linux", master: "AAAA", ...more });
    let R = checkIn(emptyRoster(), box("old"), { at: at(1), remoteHint: "::ffff:192.168.11.40" }); R = checkIn(R, box("far", { engineVersion: "v4000" }), { at: at(1), remoteHint: "via-tunnel" });
    const rows = rosterSummary(R, { now: at(2) }).rows, old = rows.find((x) => x.host === "old");
    ok("!! a build too old to say either is kept as not having said, and not as idle", old.engineVersion === null && old.roundhouse === null && readActivity(old.roundhouse).state === "unknown");
    ok("...and the fleet's line counts it so", fleetActivity(rows).note === "0 running, 0 idle, 0 UNATTENDED, 2 that did not say", fleetActivity(rows).note);
    const long = activitySaid({ state: "running", device: "x".repeat(5000), round: "seven", extra: { a: 1 }, runId: "r", at: at(1) });
    ok("a stranger's block is kept short, in the fields the block has and no others", long.device.length === 80 && long.round === null && !("extra" in long) && activitySaid({ state: "dancing" }) === null && activitySaid("running") === null);
    const later = checkIn(emptyRoster(), box("old", { engineVersion: "v4952", roundhouse: activityOf(null) }), { at: at(5) }), one = mergeRosters(R, later), two = mergeRosters(later, R), k = Object.keys(later.peers)[0];
    ok("!! two hubs that compare lists keep what a peer said LAST, whichever hub heard it", one.peers[k].engineVersion === "v4952" && two.peers[k].engineVersion === "v4952" && two.peers[k].roundhouse.state === "idle");
    const w = rosterWitnesses(R), c = classifyCandidates([{ ip: "192.168.11.40" }, { ip: "192.168.11.55" }], { roster: w }, Date.parse(at(2)));
    ok("!! the phone scan knows an address that has checked in, and by what name", c.knownCount === 1 && c.rows[0].host === "old" && !c.rows[0].stale && c.rows[0].witnesses.join() === "checked-in", JSON.stringify(c.rows[0]).slice(0, 140));
    ok("...one that came through a tunnel left no address, and says nothing", w.length === 1);
    ok("...and a hub nobody has checked in with has no witnesses", rosterWitnesses(null).length === 0 && rosterWitnesses(emptyRoster()).length === 0);
    const bridge = fs.readFileSync(path.join(ENG, "ai-bridge/androidInviteBridge.js"), "utf8"); ok("the phone scan's route asks for them that way", /known\.roster = m\.rosterWitnesses\(readJson\("lighthouse-roster\.json"\)\)/.test(bridge) && !/\.peers \|\| \[\]/.test(bridge));
}

// ---- 3. THE TWO PAGES, IN A BROWSER ----
const { chromium, from } = resolvePlaywright(require), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) console.log("\npeersCheckIn-selfcheck: SKIPPED the two pages -- " + skip);
else {
    console.log("\n3. the two pages that list peers");
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL }), ctx = await b.newContext(); await ctx.route((u) => u.host !== `127.0.0.1:${PORT}`, (r) => r.abort());
    // report.html reads the list once, so it is opened anew each time; the front page, a megabyte of it, stays open and its tab is pressed again, as somebody would
    const report = async () => { const p = await ctx.newPage(); await p.goto(AT + "/report.html", { waitUntil: "domcontentloaded" }); await p.waitForFunction(() => { const e = document.getElementById("fleetVer"); return e && !/reading|checking|loading/i.test(e.textContent) && (/peer/.test(e.textContent) || /MIXED/.test(e.textContent)); }, null, { timeout: 15000 }).catch(() => { }); const t = await p.evaluate(() => (document.getElementById("fleetVer") || {}).innerText || ""); await p.close(); return t.replace(/\s+/g, " "); };
    let door = null, last = ""; const front = async () => { if (!door) { door = await ctx.newPage(); await door.goto(AT + "/server.html", { waitUntil: "domcontentloaded" }); await door.waitForFunction(() => document.querySelector('[data-tab="roundhouse"]')); } let t = last; for (let i = 0; i < 40 && (t === last || !/fleet:/.test(t)); i++) { await door.evaluate(() => document.querySelector('[data-tab="roundhouse"]').click()); await door.waitForTimeout(i ? 150 : 60); t = await door.evaluate(() => document.getElementById("rhBody").textContent); } return (last = t).replace(/\s+/g, " "); };
    const [r1, f1] = await Promise.all([report(), front()]);
    ok("!! report.html lists the peer that checked in, with its build and what it is doing", r1.includes("all peers on " + VERSION) && r1.includes("1 running") && r1.includes("curriculum phase 3/8") && !/inspect/.test(r1) && r1.includes(os.hostname()), r1.slice(0, 200));
    ok("!! the front page's Roundhouse tab counts it", /fleet: 1 running, 0 idle, 0 UNATTENDED, 0 that did not say/.test(f1), f1.slice(0, 200));
    await post({ host: "garage", arch: "arm64", platform: "linux", master: "AAAA", engineVersion: "v4000", roundhouse: activityOf(null) }); await post({ host: "attic", arch: "x64", platform: "win32", master: "BBBB" });
    const [r2, f2] = await Promise.all([report(), front()]);
    ok("!! two builds are called two builds, and a peer that did not say is said not to have said", /MIXED: 2 builds/.test(r2) && r2.includes("v4000") && /attic version not reported/.test(r2), r2.slice(0, 260));
    ok("...and the front page counts all three", /fleet: 1 running, 1 idle, 0 UNATTENDED, 1 that did not say/.test(f2), f2.slice(0, 160));
    fs.writeFileSync(path.join(HOME, "tools/roundhouse/lighthouse-roster.json"), JSON.stringify(emptyRoster())); const [r3, f3] = await Promise.all([report(), front()]);
    ok("with nobody checked in, both say so", /no peers have checked in/.test(r3) && /no peers have checked in/.test(f3), "and only then");
    await b.close();
}
web.closeAllConnections(); web.close(); process.chdir(ENG); fs.rmSync(HOME, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
