// WebGLEngine/tools/ship/subAquariumPage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAquariumPage-selfcheck.mjs      (~5 s with a browser; sections 1-2 alone ~1 s)
//
// sub-aquarium.html IS THE PLACE A PEER'S SUB ARRIVES. A page that displays names and addresses from the network is exactly where "data became markup" happens, so this gate does two things: it reads the page's SOURCE for the
// rules it must keep, and it DRIVES the page in headless Chromium against the REAL bridge (ai-bridge/subAquariumBridge.js) behind a real HTTP server, with a hostile sub in the tank.
//   1  THE SOURCE   the page imports the tank (/render/subAquariumSim.mjs); every route it fetches is one the bridge OWNS; it never writes network text as markup (no innerHTML, outerHTML, insertAdjacentHTML,
//                   document.write, eval or new Function anywhere in the page); it loads nothing from outside (no http(s) script, style, image or fetch); it carries the demo: meta tags and a link back to server.html; it says
//                   what it flies (the subs in the tank are the fruit fly's circuit; a Fish1 zebrafish core is vendored and a pilot is wired to it, but the page does not fly that body yet) and the chip colours of every state
//   2  THE BRIDGE'S ROUTES   the four routes the page uses exist in the bridge's route table and the page uses POST only where the bridge wants POST
//   3  THE LIVE PAGE (needs a browser; SKIPPED, and said, without one)  loads with no script error and no console error; the empty tank says so; the FISH BRAIN chip reads 'live' in green on THIS tree (a fish circuit vendored and brain/pilotSubWeightsFishWip.json declaring it) and its detail says the tank still flies fly-wired subs;
//                   'Offer my subs' puts four rows in the list; both canvases are drawn; the stats line says m/s; a click selects a row and a second click deselects it; a sub whose NAME is markup (put into the
//                   tank past the validator, to test the PAGE and not the server) appears as text: no <img> exists, no handler ran; a sub from a peer says where it came from and has no remove button, a local one has
//                   it and removing really removes it; the speed selector works
//
// v4905 -- THE PUMP AND REPAIR BOXES row (section 3, driven in the browser), FIVE sabotages on sub-aquarium.html and render/needsView.mjs, each red BY NAME in that one row: B1 the boxes never reaching the sub | B2 never enabled (first a 30 s Playwright timeout and a crash: the checks now carry a 3 s timeout) | B3 never cleared | B4 the pump words dropped | B5 the repair never saying it waits.
// 2026-12-23 (FOLLOW-UP 47) -- THE RIDGE WITH A PASS, two sabotages on sub-aquarium.html, each red by name: F6 the message says over for round | F7 the choice named wrong
// 2026-12-24 -- THE WAITS AND THE TANK'S SPEED, after a slow laptop: run on one core beside 2 and 5 busy loops, two of these rows were red before (178 and 223 s) and all are green after (217 and 288 s). The sabotages again, each in a copy, red by name: F3, F4, F5, F6, G1 the full ridge drawn for 'round',
//   G2 the refused pilot not said. At 1 times the two pictures of the ridge with a pass differ by 21 to 83 pixels, where 10 times had given 43 to 1575; the limit of 1500 did not move.
// 2026-12-23 (FOLLOW-UP 46) -- THE FLOOR'S THREE ROWS, FIVE sabotages on sub-aquarium.html, each red by name: F1 the 40 m option says 60 | F2 the choice never starts disabled | F3 navigation off leaves the ridge chosen |
//   F4 the choice never enabled (first a 30 s wait that ended the gate without naming a row; the row waits 3 s and goes on now) | F5 every choice lays the flat floor
// SABOTAGE LOG -- TWENTY-FOUR, each applied to sub-aquarium.html in place, the gate run (with a real browser), the file restored; every one red by name EXCEPT ONE EQUIVALENT MUTANT (the number is how many rows went red):
//   P1 the name set as HTML 4 | P2 the stats set as HTML 2 | P3 an external script 2 | P4 a typo'd route 7 | P5 a remove button on every row 1 | P6 the chip colour wrong 1 | P7 the chip word wrong 2 | P8 the seed message dropped 1
//   P9 the tank import path wrong 6 | P10 nothing drawn 3 | P11 selection never toggles 1 | P12 the stats never updated 2 | P13 the demo meta dropped 1 | P15 the page calls /arrive 1 | P16 an eval in the page 1
//   P17 remove posts to the wrong route 3 | P18 the speed selector ignored 1 | P20 an outside image 3 | P21 the frame loop never starts (see the run) | P22 the fish chip never polled 1 | P23 the empty message dropped 1
//   P24 the remove buttons on the REMOTE rows instead of the local ones 3
//   P14 (one of THREE statements that no fish circuit is vendored removed -- the header comment, the demo:desc meta and the bridge's chip detail all said it) WAS AN EQUIVALENT MUTANT, left standing and said; the page's statements changed when the fish pilot was written (see the log below), and P14 no longer exists as a mutant.
// ADDENDUM (unnumbered work, the stateful fly pilot on the page; brain/TANK_PILOTS_WIP.md): NINE MORE MUTANTS of sub-aquarium.html, each run against a copy of this gate with a real browser, ALL RED BY NAME (rows in brackets): P25 the label read off the wire's pilot field instead of what the tank flies [1] |
//   P26 the stateful sub labelled 'network' [2] | P27 the kind never registered [1] | P28 registered under gfc (the tank refuses it) [1] | P29 the failure not said [1] | P30 the module path wrong [1] | P31 the failure message reworded [1] |
//   P32 the label read off the sub's circuit (a flycx sub whose kind did not load would say 'stateful' while it flies the autopilot) [1] | P33 the network label dropped [1]. ONE THING THE PAGE GATE CANNOT SEE, SAID: a kind built with its memory switched off
//   (`flyCxKind(circuit, { persist: false })`) reads the same on the page -- the list says 'stateful' either way; the memory is held in render/subAquariumFlyCx-selfcheck.mjs and the tank's own gate. The list shows seven subs now (the stateful pilot is the first), the
//   removal row takes the stateful one (the first local row) and the module-refused row offers the subs again to put it back.
// P4 first read 'every route is owned' off bridge.owns(), which owns the WHOLE /subaquarium namespace -- so a typo'd /subaquarium/lst passed; the row reads the bridge's explicit ROUTE TABLE now. THE GATE ITSELF WAS FLAKY: one run
// in four failed under CPU load on a 900 ms sleep; every fixed sleep is now a wait for the page to BE ready (the chip answered, four stats lines say m/s, the canvas has pixels, the hostile row has its stats), and five
// runs in a row pass. A page that shows a stranger's name is where this kind of gate earns its keep: P1 and P2 (innerHTML) are caught BOTH by the source scan and by the live hostile-name row.
// ADDENDUM (UNNUMBERED, the navigation picker and drawing; brain/SUB_FIELD_NAV_WIP.md FOLLOW-UP 4): THIRTY MORE MUTANTS of sub-aquarium.html, each run against a copy of this gate, 2 at a time. ALL 30 RED BY NAME (24 on the first run, 6 after the gate grew):
//   A01 to A04 the picker's options (a renamed arm, a missing one, the new-sea button enabled from the start, the off value); A05 to A16 the controls (no sea set, the sea not taken away on off, the button not disabled again, the two messages, the sub count, the button not enabled,
//   the picker not reset after an error, a new sea without a new seed, the large-tank guard and its title); A17 the refresh that sends a latecomer to goals; A18 and A19 the stats line and the arm names; A20 to A30 the drawing (the sea not drawn, the island colour, its outline,
//   the depth view's columns, the goal diamond, the contact ring, the keel label, the goal in the depth view, the handlers, the ship colour).
//   ON THE FIRST RUN SIX WENT 0 RED and the gate grew what separated them: A10 (the picker itself must send the subs: the stats are read two frames after the choice, not after the 3 s refresh that would send them anyway), A12 (forced past the disabled picker on a large tank, the TANK refuses and the page puts the picker back
//   to off), A17 (a sub that joins while navigation is on gets a navigator: a latecomer's line says so), A21 (the island outline colour is matched EXACTLY, not within 3), A23 (the islands reach the floor in the depth view: the outline colour in the bottom 15 percent of the canvas), A24 (a goal diamond in the sub's own colour, found by converting the swatch's colour to the goal marker's lightness).
//   ONE EXISTING ROW FLAKED ONCE under the load of five gates at once (a peer sub's stats line, `PD autopilot . from ...`, read before the first render after it joined) and passed on the next two runs; it is not one of this addendum's rows and was not changed.
// 2026-11-20 -- THE ONE-RUN-IN-FOUR FLAKE (named NOT CHECKED in the v4930 and v4931 notes) WAS THE PAGE, NOT THE GATE. renderList() rebuilt every row on each 3 s refresh and on every click and left each row's stats line EMPTY
//   until the next animation frame filled it, so for one frame every row was blank -- a visible flicker, and any read that landed in that frame failed whichever row it was (the pump boxes, a peer's line, 'plan ahead':
//   a different row each time, as noted). The page now fills the lines as it builds the rows (fillRows); a new row watches each rebuild with a MutationObserver, before any frame, and the page with the old renderList is
//   red in it 4 of 4 times. ALSO: the 'off' row read the plan canvas a frame early once (675 island pixels); its wait now includes the canvas redrawn without the sea. Under the load of a 4-worker training run: 3 of 8 runs
//   failed before, 0 of 8 after.
// 2026-11-30 (backlog aquarium-page-floor-land): THE DEPTH VIEW'S FLOOR ROW WAS RED FROM THE DAY IT WAS WRITTEN (8d5294fde, 2026-11-03: floorLand 0 there and at every later commit tried). The row counts full-strength pixels of the
//   island green in the bottom 15 %, and sub-aquarium.html drew the island column's 1 px outline at a FRACTIONAL x, split between two pixels at half strength, so no pixel was ever full green. The DRAWING was fixed (the outline
//   on the pixel grid: crisp, floorLand 256), not the row. Sabotaged, each alone, all red by this row: F1 the outline back at a fractional x | F2 islands to 25 m, not the floor | F3 the islands' outline one shade off.
"use strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs, holdFrames, heldFrames, FRAME_HOLD_MS } from "./playwrightResolve.mjs";
import * as TN from "../../brain/subTankNav.mjs";
import { CHOICES } from "../../brain/subTankRidge.mjs";

const require_ = createRequire(import.meta.url);
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const B = require_(path.join(ENG, "ai-bridge/subAquariumBridge.js"));
let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const report = (l) => console.log("  ----  " + l);

const raw = fs.readFileSync(path.join(ENG, "sub-aquarium.html"), "utf8");
const sm = /<script type="module">([\s\S]*?)<\/script>/.exec(raw), code = sm ? sm[1] : "";
const noComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

console.log("subAquariumPage-selfcheck -- the page a peer's sub arrives in\n");

console.log("1. THE SOURCE");
{
    const body = noComments(raw);
    ok("!! the page imports the tank from /render/subAquariumSim.mjs (the simulation is not copied into the page) and the file exists", /from\s+"\/render\/subAquariumSim\.mjs"/.test(code) && fs.existsSync(path.join(ENG, "render/subAquariumSim.mjs")) && !/stepSub|createSubModel|attitude\(/.test(code));
    const hits = ["innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "eval(", "new Function", "setAttribute(\"on", "srcdoc"].filter((w) => body.includes(w));
    ok("!! the page NEVER turns data into markup: no innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, new Function, onXXX attributes or srcdoc anywhere in it", hits.length === 0, hits.join(", "));
    ok("!! every name and address reaches the DOM through textContent (the list code sets .textContent for the name and the stats line)", /n\.textContent\s*=\s*s\.name/.test(code) && /m\.textContent\s*=/.test(code));
    const navOptions = [...raw.matchAll(/<select id="navSel">([\s\S]*?)<\/select>/g)].map((m) => [...m[1].matchAll(/<option value="([^"]*)"/g)].map((o) => o[1]));
    ok("!! the page's NAVIGATION controls (unnumbered, FOLLOW-UP 4): a select whose values are the off value and exactly the tank's four arms (subTankNav.TANK_ARMS, not a list of the page's own), a new-sea button that starts disabled, calls to tank.setScene and tank.setNav, and a sea drawn from tank.sceneNow() and each sub's nav -- the page imports no navigation code itself and fetches nothing for it",
        navOptions.length === 1 && navOptions[0].join("|") === ["", ...[...TN.TANK_ARMS].reverse().slice(0, 0), "any+predict", "any+replan", "any", "straight"].join("|") && [...TN.TANK_ARMS].sort().join() === navOptions[0].filter(Boolean).sort().join() && /<button id="navSeaBtn" disabled/.test(raw) && /tank\.setScene\(/.test(code) && /tank\.setNav\(/.test(code) && /tank\.sceneNow\(\)/.test(code) && /s\.nav\b/.test(code) && !/subTankNav|tankScene|createNavigator/.test(code));
    ok("!! the sea is for the standard tank only: the page disables the picker for any other size and says why; a goal and a contact ring are drawn from the snapshot (s.nav.goal, s.nav.contact)", /sizeKey !== "standard"/.test(code) && /\$\("navSel"\)\.disabled = true/.test(code) && /s\.nav\.goal/.test(code) && /s\.nav\.contact/.test(code));
    const floorOptions = [.../<select id="floorSel" disabled>([\s\S]*?)<\/select>/.exec(raw)?.[1].matchAll(/<option value="([^"]*)">([^<]*)</g) ?? []].map((m) => [m[1], m[2]]);
    ok("!! the FLOOR's choices are the module's (brain/subTankRidge.mjs CHOICES), each naming the look it really has, and the select starts disabled", floorOptions.map((o) => o[0]).join() === Object.keys(CHOICES).join() && floorOptions.every(([v, t]) => (v === "" ? t === "flat" : t === (CHOICES[v].pass ? `ridge with a pass: ${CHOICES[v].round ? "round" : "over"} the ridge` : `ridge, seen ${CHOICES[v].look} m ahead`))) && /tank\.setRidge\(FLOORS\[v\]\)/.test(code), JSON.stringify(floorOptions));
    const ext = [...body.matchAll(/(?:src|href)\s*=\s*"(https?:\/\/[^"]+)"|fetch\(\s*"(https?:\/\/[^"]+)"|url\(\s*"?(https?:\/\/[^")]+)/g)];
    ok("!! the page loads NOTHING from outside: no http(s) script, stylesheet, image or fetch", ext.length === 0, ext.map((m) => m[0]).join(" | "));
    ok("the page has the demo: meta tags (title, desc, category), a <title>, and a link back to server.html", /name="demo:title"/.test(raw) && /name="demo:desc"/.test(raw) && /name="demo:category"/.test(raw) && /<title>[^<]+<\/title>/.test(raw) && /href="\/server\.html"/.test(raw));
    ok("!! the page is honest about what it flies: its header says the subs it flies are still the fly's, that a zebrafish circuit is vendored and a pilot wired to it, and that the tank flies that pilot as one kind of sub beside the fly's (corrected 2026-11-17: it said it did not, after it began to); the chip's words and colours for every state are in the code (live green, stand-in amber, offline red)", /still the fly's/.test(raw) && /the tank flies that pilot as ONE KIND of sub/.test(raw.replace(/\s+/g, " ")) && /vendor\/zebrafish\/PROVENANCE\.md/.test(raw) && /standin: "stand-in"/.test(code) && /live: "live"/.test(code) && /live: "#4ade80"/.test(code) && /standin: "#f6a623"/.test(code) && /offline: "#ff5a5a"/.test(code));
}

console.log("\n2. THE BRIDGE'S ROUTES");
{
    const used = [...new Set([...code.matchAll(/(?:fetch\(|post\()\s*"(\/[^"]+)"/g)].map((m) => m[1]))];
    ok("!! every route the page fetches is in the bridge's ROUTE TABLE (not merely under its namespace, which would accept a typo): " + used.join(", "), used.length >= 4 && used.every((r) => B.ROUTES.has(r)), used.join(" "));
    ok("!! the page POSTs only the routes the bridge makes POST-only (seed, remove) and GETs list and health; it does not call arrive or send (those are server.html's job)", /post\("\/subaquarium\/seed"\)/.test(code) && /post\("\/subaquarium\/remove"/.test(code) && /fetch\("\/subaquarium\/list"/.test(code) && /fetch\("\/ai\/fishbrain\/health"/.test(code) && !/subaquarium\/arrive|subaquarium\/send/.test(code));
}

console.log("\n3. THE LIVE PAGE");
{
    const { chromium, from: pwFrom } = resolvePlaywright(require_);
    const skip = browserSkipReason(chromium, pwFrom, HEADLESS_SHELL);
    if (skip) {
        report("live half SKIPPED -- " + skip);
        report("*** THAT IS A SKIP AND NOT A PASS: sections 1-2 read source, and source cannot show it runs or that hostile text stays text");
    } else {
        // 2026-12-24 -- HOW LONG THIS GATE WAITS FOR THE PAGE TO SAY A THING. Every wait below ends as soon as the page has said it, so a longer one costs time only when the page never does. They were 3 to 15 s, and Keith's laptop (237 s for this gate, 94 here) was still
        // drawing when the 3 s for the floor's picker ran out: the choice was never made, the row read the message before it, and three rows were red with nothing wrong. Reproduced here with the browser on one core beside 2 and 5 busy loops.
        const PAGE_WAIT_MS = 60000;
        let patience = PAGE_WAIT_MS; const giveUp = () => { patience = 1000; };   // a box or a picker that never lets itself be used costs the long wait once, and the rows after it say so by name
        const bridge = B.createBridge({ root: ENG }), types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".json": "application/json", ".css": "text/css" };
        const server = http.createServer((req, res) => {
            const sendJson = (o, code2 = 200) => { res.writeHead(code2, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
            if (bridge.owns(req.url)) return bridge.handle(req, res, { sendJson, isTrusted: () => true }).catch((e) => sendJson({ ok: false, error: String(e) }, 500));
            const fp = path.join(ENG, decodeURIComponent(req.url.split("?")[0]));
            if (fp.startsWith(ENG) && fs.existsSync(fp) && fs.statSync(fp).isFile()) { res.writeHead(200, { "Content-Type": types[path.extname(fp)] || "text/plain" }); return res.end(fs.readFileSync(fp)); }
            res.writeHead(404); res.end("not found");
        });
        await new Promise((r) => server.listen(0, "127.0.0.1", r));
        const base = "http://127.0.0.1:" + server.address().port;
        const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: webglLaunchArgs().args });
        try {
            const pg = await (await b.newContext({ viewport: { width: 1200, height: 900 } })).newPage();
            await holdFrames(pg);   // v4923 -- the frame loop held while this gate looks: see frameHold in tools/ship/playwrightResolve.mjs, and the row below.
            const errs = [], cerrs = [], dialogs = []; pg.on("pageerror", (e) => errs.push(String(e.message))); pg.on("console", (m) => { if (m.type() === "error") cerrs.push(m.text()); }); pg.on("dialog", (d) => { dialogs.push(d.message()); d.dismiss(); });
            await pg.goto(base + "/sub-aquarium.html", { waitUntil: "load" });
            // wait for the page to be READY (the first list answer rendered and the chip answered), never for a fixed time: this gate once failed once in four runs under CPU load on a 900 ms sleep
            await pg.waitForFunction(() => document.getElementById("fishWord").textContent !== "checking\u2026" && document.getElementById("list").textContent.length > 0, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            ok("!! the page loads with no script error and no console error", errs.length === 0 && cerrs.length === 0, (errs.concat(cerrs)).join(" | ").slice(0, 300));
            const empty = await pg.textContent("#list"), chip = await pg.evaluate(() => ({ word: document.getElementById("fishWord").textContent, dot: getComputedStyle(document.getElementById("fishDot")).backgroundColor, detail: document.getElementById("fishDetail").textContent }));
            ok("!! the empty tank SAYS it is empty (and how to fill it); the FISH BRAIN chip reads 'live' in GREEN (rgb 74,222,128) on this tree -- a fish circuit is vendored and a pilot declares it -- and the detail line says so AND that the tank still flies the FLY-wired subs", /tank is empty/i.test(empty) && chip.word === "live" && chip.dot === "rgb(74, 222, 128)" && /vendored fish circuit/.test(chip.detail) && /flies it as one kind of sub \(zebrafish\) beside the FLY-wired subs/.test(chip.detail), JSON.stringify(chip).slice(0, 200));
            await pg.click("#seedBtn"); await pg.waitForFunction(() => document.querySelectorAll("#list .row").length === 8, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const rows = await pg.$$eval("#list .row", (r) => r.map((x) => ({ name: x.querySelector(".nm").textContent, remove: !!x.querySelector("button") })));
            // 2026-11-17: seven -> EIGHT champions. The zebrafish TEN-core pilot (rung 4b) joined the seed list on this branch (ai-bridge/subAquariumCore.js SEED_RECIPES) and this gate, over
            // the quick sweep's budget, was not restated with the four that were; it sat red until the tank-current round ran it. Its stats line reads 'zebrafish' (render/subAquariumLabel.mjs).
            ok("!! 'Offer my subs' puts this box's eight champions in the list (names as text), each with a remove button (they are LOCAL), and the message says 'offered 8 subs'", rows.length === 8 && rows.every((r) => r.remove) && rows.some((r) => r.name === "Explorer PD autopilot") && rows.some((r) => /Zebrafish/.test(r.name)) && /offered 8 subs/.test(await pg.textContent("#msg")), rows.map((r) => r.name).join(" | "));
            // 2026-11-20 -- THE LIST NEVER SHOWS A ROW WITHOUT ITS LINES: renderList rebuilds every row on each 3 s refresh and on a click, and used to leave each stats line empty until the next frame (a flicker; this gate's
            //   one-run-in-four flake). A MutationObserver's callback runs right after renderList returns, before any frame: every rebuilt row must already say m/s there. Three refreshes and a click are watched.
            const blank = await pg.evaluate(() => new Promise((res) => { let seen = 0, empty = 0; const obs = new MutationObserver(() => { const rows = [...document.querySelectorAll("#list .row")]; if (!rows.length) return; seen++; if (rows.some((r) => !/m\/s/.test(r.querySelector(".sub").textContent))) empty++; });
                obs.observe(document.getElementById("list"), { childList: true }); document.getElementById("refreshBtn").click(); setTimeout(() => document.querySelector("#list .row").click(), 400); setTimeout(() => document.getElementById("refreshBtn").click(), 800);
                setTimeout(() => { obs.disconnect(); res({ seen, empty }); }, 3600); }));
            ok("!! the list NEVER shows a rebuilt row without its stats line: watched right after each rebuild (refreshes and a click, before the next frame), every row already says m/s", blank.seen >= 3 && blank.empty === 0, JSON.stringify(blank));
            await pg.waitForFunction(() => [...document.querySelectorAll("#list .row .sub")].length === 8 && [...document.querySelectorAll("#list .row .sub")].some((e) => /^stateful/.test(e.textContent)) && [...document.querySelectorAll("#list .row .sub")].every((e) => /m\/s/.test(e.textContent)), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            await pg.waitForFunction(() => { const c = document.getElementById("plan"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n > 2000; }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const px = await pg.evaluate(() => { const cnt = (id) => { const c = document.getElementById(id), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0, hues = new Set(); for (let i = 3; i < d.length; i += 4) if (d[i] > 0) { n++; if ((i >> 2) % 7 === 0) hues.add(((d[i - 3] >> 5) << 6) | ((d[i - 2] >> 5) << 3) | (d[i - 1] >> 5)); } return { n, hues: hues.size }; }; return { plan: cnt("plan"), side: cnt("sideView") }; });
            ok("!! both canvases are DRAWN (the plan and the side view each have more than 2,000 painted pixels and more than 6 distinct colours: the grid, the water band and the subs)", px.plan.n > 2000 && px.side.n > 2000 && px.plan.hues > 6 && px.side.hues > 6, JSON.stringify(px));
            const stats = await pg.$$eval("#list .row .sub", (e) => e.map((x) => x.textContent));
            ok("!! each row's stats line is live and says what the pilot is: 'PD autopilot', 'network', 'stateful fly' (the fly pilot with a memory, seated by the tank once the page has registered its kind) or 'zebrafish-wired' (the fish pilot, likewise; the words of render/subAquariumKinds.mjs since the v4932 merge), 'this box', a depth in m and a speed in m/s", stats.length === 8 && stats.every((t) => /(network|PD autopilot|stateful fly|zebrafish-wired) · this box · \d+ m · \d+\.\d m\/s/.test(t)) && stats.filter((t) => /^network/.test(t)).length === 5 && stats.filter((t) => /^stateful/.test(t)).length === 1 && stats.filter((t) => /^zebrafish/.test(t)).length === 1 && stats.filter((t) => /^PD autopilot/.test(t)).length === 1, stats.map((x) => x.split(" ")[0]).join(","));
            await pg.click("#list .row >> nth=1"); const s1 = await pg.$$eval("#list .row.sel", (e) => e.length); await pg.click("#list .row >> nth=1"); const s2 = await pg.$$eval("#list .row.sel", (e) => e.length);
            ok("a click selects a row (exactly one) and a second click deselects it", s1 === 1 && s2 === 0);
            // v4905 -- THE PUMP AND REPAIR BOXES, DRIVEN: disabled with nothing selected and with no needs, enabled once the selected sub has needs, ticking them reaches the sub (the list line says so), they follow the sub, and they clear when the needs go
            const boxes = () => pg.evaluate(() => ({ pump: [document.getElementById("pumpChk").checked, document.getElementById("pumpChk").disabled], repair: [document.getElementById("repairChk").checked, document.getElementById("repairChk").disabled], line: (document.querySelector("#list .row.sel [id^=t_]") || {}).textContent || "" }));
            const none = await boxes(); await pg.click("#list .row >> nth=0"); await pg.waitForFunction(() => document.querySelectorAll("#list .row.sel").length === 1, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const noNeeds = await boxes(); await pg.selectOption("#needsSel", "battery");
            await pg.waitForFunction(() => !document.getElementById("pumpChk").disabled, null, { timeout: PAGE_WAIT_MS }).catch(() => {}); const withNeeds = await boxes();
            await pg.check("#pumpChk", { timeout: patience }).catch(giveUp); await pg.check("#repairChk", { timeout: patience }).catch(giveUp);   // a disabled box must be a RED ROW, not a thirty-second timeout and a crash
            await pg.waitForFunction(() => /pump 100%/.test((document.querySelector("#list .row.sel [id^=t_]") || {}).textContent || "") && /repair 100% \(waits for the surface\)/.test((document.querySelector("#list .row.sel [id^=t_]") || {}).textContent || ""), null, { timeout: PAGE_WAIT_MS }).catch(() => {}); const ticked = await boxes();
            await pg.uncheck("#pumpChk", { timeout: patience }).catch(giveUp); await pg.waitForFunction(() => !/pump/.test((document.querySelector("#list .row.sel [id^=t_]") || {}).textContent || ""), null, { timeout: PAGE_WAIT_MS }).catch(() => {}); const unp = await boxes();
            await pg.selectOption("#needsSel", ""); await pg.waitForFunction(() => document.getElementById("pumpChk").disabled, null, { timeout: PAGE_WAIT_MS }).catch(() => {}); const gone = await boxes();
            ok("!! the pump and repair boxes: disabled with nothing selected and with no needs; enabled once the selected sub has needs; ticking both puts 'pump 100%' and 'repair 100% (waits for the surface)' on the sub's list line; unticking the pump takes its words off and leaves the repair; ending the needs disables and clears them", none.pump[1] && none.repair[1] && noNeeds.pump[1] && noNeeds.repair[1] && !withNeeds.pump[1] && !withNeeds.repair[1] && !withNeeds.pump[0] && ticked.pump[0] && ticked.repair[0] && /pump 100%/.test(ticked.line) && /repair 100% \(waits for the surface\)/.test(ticked.line) && !/pump/.test(unp.line) && /repair 100%/.test(unp.line) && unp.repair[0] && !unp.pump[0] && gone.pump[1] && gone.repair[1] && !gone.pump[0] && !gone.repair[0]);
            await pg.click("#list .row >> nth=0");
            // a HOSTILE sub that got into the tank PAST the validator: the page itself must still keep it text
            const evil = '<img src=x onerror="window.__pwned=1">';
            bridge.registry.add({ name: evil, circuit: "gfc", weights: null, theta: null, hue: 10 }, { from: '<b onmouseover="window.__pwned=2">10.9.9.9', local: false });
            await pg.click("#refreshBtn"); await pg.waitForFunction(() => { const r = [...document.querySelectorAll("#list .row")].find((x) => x.querySelector(".nm").textContent.includes("onerror")); return document.querySelectorAll("#list .row").length === 8 && r && /m\/s/.test(r.querySelector(".sub").textContent); }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const evilRow = await pg.evaluate(() => { const r = [...document.querySelectorAll("#list .row")].find((x) => x.querySelector(".nm").textContent.includes("onerror")); return r ? { name: r.querySelector(".nm").textContent, stats: r.querySelector(".sub").textContent, button: !!r.querySelector("button"), imgs: document.querySelectorAll("#list img, img").length, bold: document.querySelectorAll("#list b").length, pwned: window.__pwned === undefined ? null : window.__pwned } : null; });
            ok("!! a sub whose NAME is markup (<img src=x onerror=...>) and whose FROM is markup, put into the tank past the validator, appears as TEXT: the name is shown literally, there is no <img> and no <b> anywhere, no handler ran (window.__pwned unset), no dialog opened", evilRow && evilRow.name === evil && evilRow.imgs === 0 && evilRow.bold === 0 && evilRow.pwned === null && dialogs.length === 0, JSON.stringify(evilRow).slice(0, 200));
            ok("!! a sub FROM A PEER says where it came from ('PD autopilot · from <address text> ·', as text) and has NO remove button (only this box's own subs can be removed from here)", evilRow && /^PD autopilot · from \S+ · \d+ m · \d+\.\d m\/s/.test(evilRow.stats) && evilRow.button === false, evilRow && evilRow.stats);
    const before = await pg.$$eval("#list .row", (e) => e.length); await pg.click("#list .row button >> nth=0"); await pg.waitForFunction((n) => document.querySelectorAll("#list .row").length === n - 1, before, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const after = await pg.$$eval("#list .row", (e) => e.length);
            ok("!! removing a local sub with its button REALLY removes it (the bridge's tank lost one, and so did the list)", after === before - 1 && bridge.registry.counts().local === 7, `${before} -> ${after}`);
            await pg.selectOption("#speedSel", "10"); await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // two frames at 10x, not a sleep
            ok("the speed selector accepts 10x and the page keeps running without error", (await pg.$eval("#speedSel", (e) => e.value)) === "10" && errs.length === 0);
            const hulls = await pg.$$eval("#hullSel option", (o) => o.map((x) => [x.value, x.textContent]));
            ok("!! the hull picker lists all thirteen hulls of physics/mechanics/subHulls.mjs, each with its label as TEXT, and starts on the nominal hull", hulls.length === 13 && hulls.every(([v, t]) => v && t.length > 3) && (await pg.$eval("#hullSel", (e) => e.value)) === "nominal" && hulls.some(([v]) => v === "munk5"));
            await pg.selectOption("#hullSel", "munk5"); await pg.waitForFunction(() => /hull: Munk x5/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            const afterHull = await pg.$$eval("#list .row .sub", (e) => e.map((x) => x.textContent));
            ok("!! choosing the Munk x5 hull says so, resets the subs on the new vessel without a script error, and the rows keep their live stats (a depth in m and a speed in m/s)", /hull: Munk x5/.test(await pg.textContent("#msg")) && (await pg.$eval("#hullSel", (e) => e.value)) === "munk5" && errs.length === 0 && afterHull.length > 0 && afterHull.every((t) => /\d+ m · \d+\.\d m\/s · Munk x5 \(extreme\)/.test(t)), afterHull[0]);
            // UNNUMBERED (brain/SUB_FIELD_NAV_WIP.md FOLLOW-UP 4) -- NAVIGATION, DRIVEN: an arm puts the sea in the tank and sends every sub to goals; the message says so, the stats lines carry arrivals and hits, the plan canvas gets the islands (their outline colour); off takes it all away; a large tank cannot use it
            const landPx = () => pg.evaluate(() => { const c = document.getElementById("plan"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] === 61 && d[i + 1] === 107 && d[i + 2] === 58) n++; return n; });
            const land0 = await landPx(), navBtn0 = await pg.$eval("#navSeaBtn", (e) => e.disabled), floorWas = await pg.$eval("#floorSel", (e) => e.disabled);
            await pg.selectOption("#navSel", "any+predict");
            await pg.waitForFunction(() => /navigation \(plan ahead\): sea 1, \d+ subs? sent to goals/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   // two frames, not the 3 s refresh: the picker itself must have sent every sub
            const navFast = await pg.$$eval("#list .row .sub", (e) => e.map((x) => x.textContent));
            await pg.waitForFunction(() => { const e = [...document.querySelectorAll("#list .row .sub")]; return e.length > 0 && e.every((x) => /plan ahead: \d+ arrivals?, \d+ hits?/.test(x.textContent)); }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            await pg.waitForFunction(() => { const c = document.getElementById("plan"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] === 61 && d[i + 1] === 107 && d[i + 2] === 58) n++; return n > 20; }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const probe = await pg.evaluate(() => {
                const px = (id, f) => { const c = document.getElementById(id), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3] > 200 && f(d[i], d[i + 1], d[i + 2], y, c.height)) n++; } return n; };
                const sw = getComputedStyle(document.querySelector("#list .row .sw")).backgroundColor.match(/\d+/g).map(Number), r = sw[0] / 255, g2 = sw[1] / 255, b2 = sw[2] / 255, mx = Math.max(r, g2, b2), mn = Math.min(r, g2, b2), dl = mx - mn;
                let h = dl === 0 ? 0 : mx === r ? ((g2 - b2) / dl) % 6 : mx === g2 ? (b2 - r) / dl + 2 : (r - g2) / dl + 4; h = ((h * 60) + 360) % 360;
                const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cg = cv.getContext("2d"); cg.fillStyle = `hsl(${Math.round(h)} 80% 65%)`; cg.fillRect(0, 0, 1, 1); const goal = cg.getImageData(0, 0, 1, 1).data;
                const near = (a, b) => Math.abs(a - b) <= 6;
                return { floorLand: px("sideView", (r3, g3, b3, y, hh) => r3 === 61 && g3 === 107 && b3 === 58 && y > 0.85 * hh), goalPx: px("plan", (r3, g3, b3) => near(r3, goal[0]) && near(g3, goal[1]) && near(b3, goal[2])) };
            });
            const navMsg = await pg.textContent("#msg"), navStats = await pg.$$eval("#list .row .sub", (e) => e.map((x) => x.textContent)), land1 = await landPx(), navBtn1 = await pg.$eval("#navSeaBtn", (e) => e.disabled);
            ok("!! choosing 'plan ahead' puts sea 1 in the tank: the message says navigation (plan ahead), sea 1 and how many subs were sent; EVERY row's stats line carries its arrivals and hits; the plan view gets the islands (their green outline, none before); the new-sea button is enabled (it was not)", /navigation \(plan ahead\): sea 1, \d+ subs? sent to goals/.test(navMsg) && navStats.length >= 6 && navStats.every((x) => /plan ahead: \d+ arrivals?, \d+ hits?/.test(x)) && navFast.length >= 6 && navFast.every((x) => /plan ahead: \d+ arrivals?, \d+ hits?/.test(x)) && land0 === 0 && land1 > 20 && navBtn0 === true && navBtn1 === false && errs.length === 0, `${land0} -> ${land1}; ` + JSON.stringify({ msg: /navigation \(plan ahead\): sea 1, \d+ subs? sent to goals/.test(navMsg), rows: navStats.length, allStats: navStats.every((x) => /plan ahead: \d+ arrivals?, \d+ hits?/.test(x)), fast: navFast.length, allFast: navFast.every((x) => /plan ahead: \d+ arrivals?, \d+ hits?/.test(x)), btn: [navBtn0, navBtn1], errs: errs.length, notFast: navFast.filter((x) => !/plan ahead: \d+ arrivals?, \d+ hits?/.test(x)).slice(0, 2) }));
            ok("!! the depth view draws the islands as columns to the FLOOR (their outline colour is present in the bottom 15% of the canvas) and the plan view draws each goal as a diamond in its sub's own colour (that colour, at the goal marker's lightness, is on the canvas: over 50 pixels)", probe.floorLand > 20 && probe.goalPx > 50, JSON.stringify(probe));
            bridge.registry.add({ name: "Latecomer", circuit: "gfc", weights: null, theta: null, hue: 200 }, { from: "10.9.9.8", local: false });
            await pg.click("#refreshBtn");
            await pg.waitForFunction(() => { const r = [...document.querySelectorAll("#list .row")].find((x) => x.querySelector(".nm").textContent === "Latecomer"); return !!r && /plan ahead: \d+ arrivals?/.test(r.querySelector(".sub").textContent); }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const lateLine = await pg.evaluate(() => { const r = [...document.querySelectorAll("#list .row")].find((x) => x.querySelector(".nm").textContent === "Latecomer"); return r ? r.querySelector(".sub").textContent : null; });
            ok("!! a sub that JOINS the tank while navigation is on is sent to goals too (the list refresh gives it a navigator): a latecomer's line carries 'plan ahead: N arrivals, N hits'", !!lateLine && /plan ahead: \d+ arrivals?, \d+ hits?/.test(lateLine), String(lateLine).slice(0, 100));
            await pg.click("#navSeaBtn"); await pg.waitForFunction(() => /a new sea \(2\)/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const seaMsg = await pg.textContent("#msg");
            await pg.selectOption("#navSel", "straight"); await pg.waitForFunction(() => /navigation \(straight at the goal\): sea 2/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const arms2 = await pg.textContent("#msg");
            ok("!! 'new sea' draws sea 2 (the message says so) and a change of arm keeps that sea and sends every sub through it ('straight at the goal', sea 2)", /a new sea \(2\)/.test(seaMsg) && /navigation \(straight at the goal\): sea 2/.test(arms2));
            // 2026-12-23 (FOLLOW-UP 46) -- THE FLOOR, DRIVEN: the ridge is put in the tank and drawn in both flat views, the old look is the other choice, flat takes it away, and navigation off takes the choice away.
            const sand = () => pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => pg.evaluate(() => ["plan", "sideView"].map((id) => { const c = document.getElementById(id), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60 && d[i] > d[i + 1] + 8 && d[i + 1] > d[i + 2] + 8 && d[i] < 185) n++; return n; })));
            // 2026-12-24: the tank had been left at 10 times its speed, so the subs and their lines covered other sand in each picture (the same ridge read 36.0 to 37.7 thousand pixels over 24 s, and two pictures differed by 1575 against 1500 once): the floor's pictures are taken at 1 times
            await pg.selectOption("#speedSel", "1");
            const floorIs = (v) => pg.selectOption("#floorSel", v, { timeout: patience }).catch(giveUp).then(() => pg.textContent("#msg")), sand0 = await sand(), ridge1 = await floorIs("ahead"), sand1 = await sand(), ridge2 = await floorIs("old"), flat = await floorIs(""), sand2 = await sand();
            ok("!! the floor choice puts a ridge in the tank: the message says how deep its top is and how far ahead the pilots read it (the module's two looks), both flat views show it, 'flat' takes it away", new RegExp(`a ridge \\d+ m deep at its top; the pilots read the floor ${CHOICES.ahead.look} m ahead`).test(ridge1) && new RegExp(`read the floor ${CHOICES.old.look} m ahead`).test(ridge2) && flat === "the flat floor" && [0, 1].every((k) => sand1[k] > sand0[k] + 5000 && sand2[k] < sand0[k] + 1000) && errs.length === 0, JSON.stringify({ sand0, sand1, sand2, ridge1 }));
            // FOLLOW-UP 47 -- the ridge with a pass, by both plans: the message says which, and less of the plan is sand than under the full ridge
            const round = await floorIs("round"), sand3 = await sand(), over = await floorIs("over"), sand4 = await sand();
            ok("!! the ridge with a pass: the message says whether the plans go through the pass or over the ridge, and the plan view shows less sand than under the full ridge", /top, a pass through it, plans through the pass; the pilots read the floor 40 m ahead/.test(round) && /a pass through it, plans over the ridge;/.test(over) && sand3[0] < 0.95 * sand1[0] && sand3[0] > sand0[0] + 3000 && Math.abs(sand4[0] - sand3[0]) < 1500 && errs.length === 0, JSON.stringify({ sand1, sand3, sand4, round, over }));
            const floorOn = await pg.$eval("#floorSel", (e) => e.disabled); await floorIs("ahead");
            await pg.selectOption("#speedSel", "10");
            await pg.selectOption("#navSel", ""); const floorOff = await pg.$eval("#floorSel", (e) => ({ off: e.disabled, v: e.value }));
            ok("!! the floor can be chosen only while navigation is on, and navigation off puts it back to flat", floorWas === true && floorOn === false && floorOff.off === true && floorOff.v === "", JSON.stringify({ floorWas, floorOn, floorOff }));
            await pg.waitForFunction(() => { if (!/navigation off/.test(document.getElementById("msg").textContent) || ![...document.querySelectorAll("#list .row .sub")].every((x) => !/arrival/.test(x.textContent))) return false;
                // 2026-11-20 -- AND THE PLAN VIEW REDRAWN WITHOUT THE SEA: the message and the list change at the choice, the canvas at the next frame; under load this row read the canvas a frame early (675 island pixels, 1 run in 6)
                const c = document.getElementById("plan"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] === 61 && d[i + 1] === 107 && d[i + 2] === 58) return false; return true; }, null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const offMsg = await pg.textContent("#msg"), offStats = await pg.$$eval("#list .row .sub", (e) => e.map((x) => x.textContent)), land2 = await landPx();
            ok("!! 'off' takes the sea away and sends the subs wandering: the message says navigation off, no row mentions an arrival, the islands are gone from the plan view, the new-sea button is disabled again", /navigation off/.test(offMsg) && offStats.length > 0 && offStats.every((x) => !/arrival|plan ahead/.test(x)) && land2 === 0 && (await pg.$eval("#navSeaBtn", (e) => e.disabled)) === true && errs.length === 0, JSON.stringify({ msg: offMsg.slice(0, 80), rows: offStats.length, withArrival: offStats.filter((x) => /arrival|plan ahead/.test(x)).slice(0, 2), land2, errs: errs.slice(0, 2) }));
            const pgL = await (await b.newContext({ viewport: { width: 1200, height: 900 } })).newPage(), errsL = []; pgL.on("pageerror", (e) => errsL.push(String(e.message)));
            await holdFrames(pgL);   // v4923 -- the frame loop held while this gate looks: see frameHold in tools/ship/playwrightResolve.mjs, and the row below.
            await pgL.goto(base + "/sub-aquarium.html?size=large", { waitUntil: "load" });
            await pgL.waitForFunction(() => document.getElementById("navSel").disabled, null, { timeout: PAGE_WAIT_MS }).catch(() => {});   // the page's module runs after its first await: wait for it, not for 'load'
            const largeNav = await pgL.evaluate(() => ({ disabled: document.getElementById("navSel").disabled, title: document.getElementById("navSel").title }));
            await pgL.evaluate(() => { const s = document.getElementById("navSel"); s.disabled = false; s.value = "any"; s.dispatchEvent(new Event("change")); });   // forced past the disabled picker: the tank itself refuses and the page must put the picker back
            await pgL.waitForFunction(() => /standard 500 x 300/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const forced = await pgL.evaluate(() => ({ value: document.getElementById("navSel").value, msg: document.getElementById("msg").textContent, btn: document.getElementById("navSeaBtn").disabled }));
            ok("!! forced on a large tank the TANK refuses (the message names the standard 500 x 300 m tank), the picker goes back to off and the new-sea button stays disabled", forced.value === "" && /standard 500 x 300/.test(forced.msg) && forced.btn === true && errsL.length === 0, forced.msg.slice(0, 100));
            ok("!! on a large tank the navigation picker is DISABLED and says why (the sea is for the standard 500 x 300 m tank), and the page throws nothing", largeNav.disabled === true && /standard 500 x 300/.test(largeNav.title) && errsL.length === 0);
            // unnumbered work -- THE KIND CANNOT BE LOADED (its module is refused): the stateful sub is still in the list, flies the PD autopilot, SAYS it does ("PD autopilot", never "stateful") and the page says why; nothing throws
            const pg2 = await (await b.newContext({ viewport: { width: 1200, height: 900 } })).newPage(), errs2 = []; pg2.on("pageerror", (e) => errs2.push(String(e.message)));
            await holdFrames(pg2);   // v4923 -- the frame loop held while this gate looks: see frameHold in tools/ship/playwrightResolve.mjs, and the row below.
            await pg2.route("**/render/subAquariumFlyCx.mjs", (r) => r.abort());
            await pg2.goto(base + "/sub-aquarium.html", { waitUntil: "load" });
            await pg2.waitForFunction(() => /stateful fly pilot is not available/.test(document.getElementById("msg").textContent), null, { timeout: PAGE_WAIT_MS }).catch(() => {});   // merge 2026-11-04: the page now awaits the sub-model picker's imports before its handlers exist (v4910 + the pilot kinds); the refusal is said once the page's module has run, and the offer below would overwrite it: take the message first
            const refusalMsg = await pg2.textContent("#msg");
            await pg2.click("#seedBtn");   // the removal above took the first local sub, which is the stateful one: offering this box's subs puts it back
            await pg2.waitForFunction(() => [...document.querySelectorAll("#list .row")].some((x) => /Fly heading-loop/.test(x.querySelector(".nm").textContent) && /m\/s/.test(x.querySelector(".sub").textContent)), null, { timeout: PAGE_WAIT_MS }).catch(() => {});
            const fb = await pg2.evaluate(() => { const r = [...document.querySelectorAll("#list .row")].find((x) => /Fly heading-loop/.test(x.querySelector(".nm").textContent)); return { stats: r ? r.querySelector(".sub").textContent : null, msg: null, stateful: [...document.querySelectorAll("#list .row .sub")].filter((e) => /^stateful/.test(e.textContent)).length }; });
            ok("!! the stateful pilot's module REFUSED: the page says the stateful fly pilot is not available here, the stateful sub stays in the list and its line says the AUTOPILOT flies it because its kind FAILED TO LOAD ('autopilot: the flycx kind failed to load (...)': since the v4932 merge the page tells render/subAquariumKinds.mjs, which would otherwise say 'waiting for its kind' forever), not 'stateful', and the page throws nothing", /stateful fly pilot is not available here/.test(refusalMsg) && fb.stats !== null && /^autopilot: the flycx kind failed to load \(.*\) · this box/.test(fb.stats) && fb.stateful === 0 && errs2.length === 0, JSON.stringify(fb) + " " + errs2.join(" | ").slice(0, 120));
            // v4923 -- measured: 32.8 and 32.4 s for this gate unheld, 17.1 and 18.3 s held.
            const heldMain = await heldFrames(pg), held2 = await heldFrames(pg2);
            ok(`the frame loop of the pages this gate drives was HELD to one frame per ${FRAME_HOLD_MS} ms, and ran: ${heldMain} and ${held2} frames`,
               heldMain > 0 && held2 > 0, "-1: the hold was never installed; 0: it stopped the loop");
            try { await pg.screenshot({ path: process.env.AQ_SHOT || "/tmp/sub-aquarium.png" }); report("screenshot at " + (process.env.AQ_SHOT || "/tmp/sub-aquarium.png")); } catch {}
        } finally { await b.close(); server.close(); }
    }
}

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
