#!/usr/bin/env node
// WebGLEngine/tools/ship/openPages.mjs -- UNNUMBERED (the version is chosen at ship time).
//
//   node tools/ship/openPages.mjs                      the engine page and every page that loads a file changed since origin/main: a minute or a few
//   node tools/ship/openPages.mjs --all                every page: about a quarter of an hour
//   node tools/ship/openPages.mjs --only a.html,b.html
//   node tools/ship/openPages.mjs --since <commit>     changed since another commit
//   node tools/ship/openPages.mjs --demos              every demo of the engine page's own menu, in place of the pages: four to five minutes (with --only a,b the demos named)
//
// Whatever is opened, the bridge is also asked for every script, style sheet and wasm file that any page loads (pageOpen.mjs, which holds the rules). Nothing is installed, saved or sent by this: the bridge
// it starts only answers questions, and the pages reach nothing else.
// A page with a fault is opened once more, alone and with the flags under which this machine shows WebGPU (presentArgs.mjs): under the ordinary ones a WebGPU page can lose its device, which is no fault of
// the page, and the engine page takes five times as long under those. Only what is wrong the second time counts; what was wrong the first time is still printed.
// Exit 0: nothing new is wrong. 1: a page has a fault that is not in page-open-known.json. 3: NOT RUN, which is not a pass (no browser, no bridge, or a commit that is not here).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { ENGINE_PAGE, KNOWN_FILE, pageFiles, listPages, pagesToOpen, checkServed, openPages, openDemos, readKnown, sortFaults, startBridge } from "./pageOpen.mjs";

const cli = parseOrExit("openPages", { values: { "--only": "string", "--since": "string", "--workers": "number", "--seconds": "number" }, flags: ["--all", "--demos"] });
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), say = (m) => console.log("[pages] " + m), since = cli.values["--since"] || "origin/main";
const notRun = (why) => { say("NOT RUN, and that is not a pass: " + why); process.exit(3); };

const { open, left } = listPages(ENG);
const demos = cli.flags.has("--demos"), named = (cli.values["--only"] || "").split(",").map((s) => s.trim()).filter(Boolean);
let pages = open, picked = "every page";
if (demos) pages = [];
else if (cli.values["--only"]) { const want = cli.values["--only"].split(",").map((s) => s.trim()).filter(Boolean); pages = open.filter((p) => want.includes(p.url) || want.includes(p.file)); picked = "the pages named"; const none = want.filter((w) => !pages.some((p) => p.url === w || p.file === w)); if (none.length) notRun("there is no such page to open: " + none.join(", ")); }
else if (!cli.flags.has("--all")) {
    let changed;
    try {
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 }).split("\n").filter(Boolean), pre = git("rev-parse", "--show-prefix")[0] || "";
        changed = [...git("diff", "--name-only", since), ...git("ls-files", "--others", "--exclude-standard", "--full-name")].filter((f) => f.startsWith(pre)).map((f) => f.slice(pre.length));
    } catch (e) { notRun(`what changed since ${since} could not be read: ${String((e && e.stderr) || e).split("\n")[0].slice(0, 160)}`); }
    pages = pagesToOpen(open, changed, ENG); picked = `the engine page and every page that loads one of the ${changed.length} files changed since ${since}`;
}

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) notRun(skip);
let bridge; try { bridge = await startBridge(ENG); } catch (e) { notRun(e.message); }
const end = async (code) => { try { await bridge.stop(); } catch (e) { if (!code) notRun(e.message); say(e.message); } process.exit(code); };
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { say("NOT RUN to the end: stopped by " + sig); end(3); });

const files = new Set(); for (const p of [...open, ...left]) if (fs.existsSync(path.join(ENG, p.file))) for (const f of pageFiles(p.file, ENG)) files.add(f);
const served = await checkServed({ base: bridge.base, files, root: ENG });
say(`the bridge was asked for the ${served.asked} scripts, style sheets and wasm files that ${open.length + left.length} pages load: ${served.faults.length ? served.faults.length + " did not come back as themselves" : "each came back as itself"}`);
for (const f of served.faults) say(`  FAULT  /${f.file}  ${f.fault}`);

const workers = cli.values["--workers"] || 3;
if (!demos) say(`opening ${pages.length} of ${open.length} pages: ${picked}`);
const launch = (gpu) => chromium.launch({ executablePath: HEADLESS_SHELL, args: [...webglLaunchArgs().args, ...gpu, "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }), known = readKnown(ENG), seconds = cli.values["--seconds"] ?? 4; let done = 0;
const shut = (b) => Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]), tell = (r, word) => { const { fresh, known: old } = sortFaults([r], known); return `  ${fresh.length ? word : old.length ? "known" : "ok   "}  ${r.url}  ${(r.ms / 1000).toFixed(0)} s${fresh.map((f) => "\n[pages]           " + f.fault).join("")}`; }, wrongNow = (r) => sortFaults([r], known).fresh.length > 0;
let browser = await launch(["--enable-unsafe-webgpu"]);
if (demos) {
    // As with the pages, only what is wrong the second time, alone and with longer to show itself, counts.
    say(named.length ? `picking ${named.length} demos: ${named.join(", ")}` : "picking every demo of the engine page's menu");
    const onPage = (word) => (r) => say(tell(r, word)), stay = cli.values["--seconds"] ?? 25, first = await openDemos({ browser, seconds: stay, base: bridge.base, workers, only: named.length ? named : null, onPage: onPage("again") }), wrong = first.filter(wrongNow).map((r) => r.url.replace(/^demo:/, "")), had = new Set(first.map((r) => r.url));
    const missing = named.filter((id) => !had.has("demo:" + id)); if (missing.length) { await shut(browser); say(`no demo is called ${missing.join(", ")}`); say("NOT RUN, and that is not a pass: a demo that is not there was asked for"); await end(3); }
    let bad = first.filter((r) => r.url === "demos" && wrongNow(r)); const again = wrong.filter((id) => id !== "demos");
    if (again.length) { say(`picking ${again.length} of them once more, one at a time`); bad = [...bad, ...(await openDemos({ browser, base: bridge.base, workers: 1, seconds: stay * 2.4, only: again, onPage: onPage("FAULT") })).filter((r) => r.url !== "demos" && wrongNow(r))]; }
    await shut(browser);
    const n = first.filter((r) => r.url !== "demos").length;
    say(`${bad.length || served.faults.length ? "FAULTS" : "ALL SHOW"} -- ${n - bad.filter((r) => r.url !== "demos").length} of ${n} demos show their scene with nothing new wrong${bad.length ? `; not these: ${bad.map((r) => r.url).join(", ")}` : ""}${served.faults.length ? `; ${served.faults.length} files are not served as themselves` : ""}; ${Math.round((Date.now() - t0) / 1000)} s`);
    await end(!n ? 3 : bad.length || served.faults.length ? 1 : 0);
}
const results = await openPages({ browser, base: bridge.base, pages, workers, seconds, onPage: (r) => { done++; if (wrongNow(r) || r.url === ENGINE_PAGE || pages.length <= 40) say(tell(r, "again")); else if (done % 25 === 0) say(`  ${done} of ${pages.length}, ${Math.round((Date.now() - t0) / 1000)} s`); } });
await shut(browser);
const again = results.filter(wrongNow), once = [];
if (again.length) {
    say(`opening ${again.length} of them once more, one at a time, with the flags this machine shows WebGPU under`);
    browser = await launch((await import("./presentArgs.mjs")).PRESENT_ARGS);
    for (const r of await openPages({ browser, base: bridge.base, pages: again, workers: 1, seconds, engineSeconds: 240, onPage: (r) => say(tell(r, "FAULT")) })) { if (!wrongNow(r)) once.push(again.find((a) => a.url === r.url)); results[results.findIndex((a) => a.url === r.url)] = r; }
    await shut(browser);
}
const { fresh, known: old, gone } = sortFaults(results, known), bad = new Set(fresh.map((f) => f.url));
const whys = new Map(); for (const f of old) whys.set(f.why, (whys.get(f.why) || new Set()).add(f.url));
for (const [why, on] of whys) say(`  known, and left as it is: ${[...on].slice(0, 6).join(", ")}${on.size > 6 ? ` and ${on.size - 6} more` : ""} -- ${why}`);
for (const r of once) say(`  wrong the first time only: ${r.url} -- ${r.faults.join("; ")}`);
for (const g of gone) say(`  no longer happens, take it out of ${KNOWN_FILE}: ${g.page} -- ${g.fault}`);
if (cli.flags.has("--all")) say(`${left.length} pages are not opened: ${left.map((l) => `${l.file} (${l.reason})`).join(", ")}`);
const wrong = bad.size + served.faults.length;
say(`${wrong ? "FAULTS" : "ALL OPEN"} -- ${results.length - bad.size} of ${results.length} pages open with nothing new wrong${bad.size ? `; not these: ${[...bad].join(", ")}` : ""}${served.faults.length ? `; ${served.faults.length} files are not served as themselves` : ""}; ${Math.round((Date.now() - t0) / 1000)} s`);
await end(wrong ? 1 : 0);
