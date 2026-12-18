// WebGLEngine/tools/ship/lightingCost-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/lightingCost-selfcheck.mjs      (about a minute: two pages' variants on SwiftShader, small)
//
// THE RIG'S LIGHTING-COST REPORT, HELD (tools/lightingCost.mjs; Keith, 2026-11-27: "lets do 1 through 6", 3 being "time the new lighting on your rig"). What it measures can
// only be read on the rig's graphics card; what is held here is that it measures the right thing and says what it measured on:
//
//   1  THE ARITHMETIC   costOf: a variant's cost is its card total less its base's; a base-less row costs its total; a row with no card times costs nothing claimed
//   2  THE VARIANTS     every page and query the tool names is one the page understands (each page's flags are in its source), each base is a variant timed before it
//   3  ON SWIFTSHADER   the WebGL2 lights page and the lit sea, small: refused without --allow-software (nothing written); with it, a report that says SOFTWARE first, every
//                       row timed by the page's own GPU timer with its passes labelled (shadows, lit or water, fog where there is fog), fog rows costing more than their base
//                       -- 2026-11-27 (the publish merge): THAT LAST CLAUSE IS NOW REPORTED, NOT ASSERTED. It compares two page loads' totals, and on SwiftShader
//                       one pass reads 131 ms in one load and 243 ms in the next (gl.lit's and gl.soft's lit pass), while the sea's water pass runs 40-50 ms CHEAPER
//                       with the haze on than without: a fog row came out below its base on two runs of three, red on this branch as it arrived. What the haze adds on
//                       a card is the rig's reading (the tool's own header says it can only be read there); held here is that the fog pass is timed, above zero.
//                       tools/lightingCost.mjs now averages each label over every frame the settle publishes (it read one frame) and waits for a page that has none.
//                       SABOTAGED, restored byte for byte: L1 the tool dropping the fog label -> 2 red; L2 the tool reading nothing it sampled -> 2 red.
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as LC from "../lightingCost.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("lightingCost-selfcheck -- the rig's report of what the new lighting costs on the card\n");

console.log("1. THE ARITHMETIC");
await section(async () => {
    const rows = [{ id: "a", base: null, feature: "A", gpu: { shadows: 1, lit: 2 }, frameMs: 16 }, { id: "b", base: "a", feature: "B", gpu: { shadows: 1, lit: 2, fog: 1.5 }, frameMs: 17 }, { id: "c", base: "b", feature: "C", gpu: null, frameMs: 20 }];
    const c = LC.costOf(rows);
    ok("!! a base-less row costs its total; a row costs its total less its base's, and the ratio; a row with no card times claims no cost", c[0].totalMs === 3 && c[0].addsMs === 3 && c[1].addsMs === 1.5 && c[1].overBase === 1.5 && c[2].totalMs === null && c[2].addsMs === null, JSON.stringify(c.map((x) => [x.totalMs, x.addsMs, x.overBase])));
    // "the rest" holds the wait for the screen (a GTX 1080's WebGL2 rows all summed to one 60 Hz refresh, and soft shadows "cost" -0.22 ms): never in a total or a cost
    const vs = LC.costOf([{ id: "p", base: null, feature: "P", gpu: { lit: 2, "the rest": 14.6 }, frameMs: 16.7 }, { id: "q", base: "p", feature: "Q", gpu: { lit: 3.5, "the rest": 13.1 }, frameMs: 16.7 }]);
    ok("!! \"the rest\" IS NOT A COST: a total is its named passes only, the rest reported beside it (a frame paced by the screen does not hide what a pass adds)", vs[0].totalMs === 2 && vs[1].addsMs === 1.5 && vs[0].restMs === 14.6 && vs[1].restMs === 13.1 && c[0].restMs === null, JSON.stringify(vs.map((x) => [x.totalMs, x.addsMs, x.restMs])));
    const t = LC.tableLines({ software: true, adapters: ["SwiftShader"], rows, costs: c });
    ok("!! a software report says so on its first line, and a row with no card times says why", /SOFTWARE RENDERER/.test(t[0]) && t.some((l) => /no card times/.test(l)), t[0].slice(0, 80));
});

console.log("2. THE VARIANTS");
await section(async () => {
    const ids = LC.CONFIGS.map((c) => c.id), seen = new Set(); let badBase = [], badFlag = [], badPage = [];
    for (const c of LC.CONFIGS) {
        if (c.base && !seen.has(c.base)) badBase.push(c.id); seen.add(c.id);
        const f = path.join(ENG, c.page); if (!fs.existsSync(f) || !LC.STATE_VAR[c.page]) { badPage.push(c.id); continue; }
        const src = fs.readFileSync(f, "utf8");
        for (const [k] of [...c.query.matchAll(/&([a-z]+)=/g)].map((m) => [m[1]])) if (!new RegExp(`get\\(\\s*"${k}"\\s*\\)`).test(src)) badFlag.push(`${c.id}:${k}`);
        if (!src.includes(LC.STATE_VAR[c.page])) badPage.push(c.id);
    }
    // (2026-11-30) the Intel box's run: a fog row that names no resolution gets the page's own pick, half on an integrated GPU -- its "full" row was half
    const unnamed = LC.CONFIGS.filter((c) => /fog=1/.test(c.query) && !(/\.half$/.test(c.id) ? /&fogres=half\b/ : /&fogres=full\b/).test(c.query)).map((c) => c.id);
    ok("!! EVERY FOG ROW NAMES ITS RESOLUTION: the .half rows &fogres=half, every other &fogres=full (a page left to pick goes half on an integrated GPU)", unnamed.length === 0 && LC.CONFIGS.some((c) => /\.half$/.test(c.id)), unnamed.join(", ") || `${LC.CONFIGS.filter((c) => /fog=1/.test(c.query)).length} fog rows named`);
    ok("!! every variant's page exists and reports under the state the tool reads; every flag in its query is one the page reads; every base is timed before it", !badBase.length && !badFlag.length && !badPage.length && new Set(ids).size === ids.length, `${ids.length} variants${badBase.length ? "; bases after: " + badBase : ""}${badFlag.length ? "; flags unread: " + badFlag : ""}${badPage.length ? "; pages: " + badPage : ""}`);
});

console.log("3. ON SWIFTSHADER");
await section(async () => {
    // 2026-12-18 (v4950) -- --enable-webgl-developer-extensions: this sandbox's Chromium 1243 headless shell offers NO EXT_disjoint_timer_query_webgl2 on SwiftShader
    // without it ("this browser has no EXT_disjoint_timer_query_webgl2", every row's gpu null), so both rows below read red and the gate ran 580 s instead of ~60 s.
    // The flag only unlocks the extension; the page and the tool are untouched. Last green before it: 2026-11-27 (62 s), on a browser that offered the timer unasked.
    const env = process.env.SWEK_LAUNCH_ARGS; process.env.SWEK_LAUNCH_ARGS = "--use-angle=swiftshader --enable-unsafe-swiftshader --enable-unsafe-webgpu --enable-webgl-developer-extensions";
    const out = path.join(os.tmpdir(), `lightingCost-selfcheck-${process.pid}.json`), quiet = { log: () => {} };
    try {
        const refused = await LC.run(["--only", "gl.lit", "--size", "320x200", "--seconds", "0.6", "--out", out], quiet);
        ok("!! WITHOUT --allow-software A SOFTWARE RUN IS REFUSED AND WRITES NOTHING", refused.code === 2 && refused.written === null && !fs.existsSync(out) && refused.report.software === true, `code ${refused.code}`);
        const lights = await LC.run(["--only", "lights-demo", "--size", "320x200", "--seconds", "0.8", "--allow-software", "--out", out], quiet), r = JSON.parse(fs.readFileSync(out, "utf8")); fs.unlinkSync(out);
        const asked = (x) => /fogres=(half|full)/.exec(x.query)?.[1], used = (rows) => rows.filter((x) => /fog=1/.test(x.query)).every((x) => x.fogResolution === asked(x));
        const labelled = r.rows.every((x) => x.gpu && x.gpu.shadows > 0 && x.gpu.lit > 0 && (!/fog=1/.test(x.query) || x.gpu.fog > 0) && !x.error);
        const fogDear = r.costs.filter((c) => c.id === "gl.fog")[0];
        ok("!! THE WEBGL2 LIGHTS PAGE: every variant the tool names for it (five, and gl.half since 2026-11-29), the report SOFTWARE first, each timed by the page's own GPU timer under shadows, lit and (with fog) fog, at the fog resolution it asked for (the page's own report); the fog pass timed above zero (what it adds over its base is REPORTED: see section 3's note)", lights.code === 0 && used(r.rows) && r.software === true && r.rows.length === LC.CONFIGS.filter((c) => c.page === "lights-demo.html").length && r.rows.length >= 5 && labelled && fogDear && Number.isFinite(fogDear.addsMs) && /SOFTWARE/.test(LC.tableLines(r)[0]), `gl.fog adds ${fogDear && fogDear.addsMs?.toFixed(1)} ms over gl.lit (reported); ${r.rows.map((x) => `${x.id} ${JSON.stringify(x.gpu)}`).join("; ").slice(0, 300)}`);
        const sea = await LC.run(["--only", "ocean-default", "--size", "320x200", "--seconds", "0.8", "--allow-software", "--out", out], quiet), s = JSON.parse(fs.readFileSync(out, "utf8")); fs.unlinkSync(out);
        const plain = s.rows.find((x) => x.id === "sea.plain"), litRows = s.rows.filter((x) => x.id !== "sea.plain");
        ok("!! THE SEA: the plain page timed as water and buoys alone; lit, the shadows too; with the haze, the fog -- the haze pass timed above zero (what it adds over the lit sea is REPORTED: see section 3's note)", sea.code === 0 && used(s.rows) && plain && plain.gpu && plain.gpu.water > 0 && !("shadows" in plain.gpu) && litRows.every((x) => x.gpu && x.gpu.shadows > 0 && (!/fog=1/.test(x.query) || x.gpu.fog > 0)) && Number.isFinite(s.costs.find((c) => c.id === "sea.fog").addsMs), `sea.fog adds ${s.costs.find((c) => c.id === "sea.fog").addsMs?.toFixed(1)} ms over sea.lit (reported); ` + s.rows.map((x) => `${x.id} ${JSON.stringify(x.gpu)}`).join("; ").slice(0, 300));
    } finally { if (env === undefined) delete process.env.SWEK_LAUNCH_ARGS; else process.env.SWEK_LAUNCH_ARGS = env; if (fs.existsSync(out)) fs.unlinkSync(out); }
});

// 2026-12-10 (nextRounds sea-lighting-gpu-cost) -- THE SEA'S HAZE COST, ASSERTED FROM THE RIG'S OWN REPORTS. Section 3 can only report it (SwiftShader's
// numbers swing load to load); the card's numbers are in the committed render/lighting-cost-*.json, eight of them when this was written: three on the
// GTX 1080 (b70b27) and five on the UHD 620 laptop (fe8d9a), all 1920x1080, none software. Across those eight, sea.fog (the haze over the lit sea)
// ADDED 0.21..0.90 ms on the 1080 and 3.77..6.98 ms on the 620, i.e. 1.153..1.690 times the lit sea; its fog pass was 0.34..0.44 of the row's named
// passes. The bounds below take those readings with room above the worst (ratio <= 2.0, share <= 0.55) and hold every report committed from now on to
// them, so a rig run that comes back with a haze twice the lit sea is red here instead of printed. A report on a software adapter, or one that never
// timed sea.fog, is red too: the bound only means something on a card.
//   SABOTAGED (2026-12-10), restored byte for byte: S1 the newest 1080 report's sea.fog fog pass x4 (ratio 2.30) -> row 2 and row 3 red;
//   S2 one report's software flag set true -> row 1 red; S3 a report's sea.fog row removed -> row 1 red; S4 the bound read as 1.0 -> row 2 red.
console.log("4. THE SEA'S HAZE ON THE RIG'S CARDS (the committed reports)");
await section(async () => {
    const SEA_FOG_MAX_RATIO = 2.0, SEA_FOG_MAX_SHARE = 0.55;
    const files = fs.readdirSync(path.join(ENG, "render")).filter((f) => /^lighting-cost-.*\.json$/.test(f)).sort();
    const reps = files.map((f) => ({ f, j: JSON.parse(fs.readFileSync(path.join(ENG, "render", f), "utf8")) }));
    const bad = reps.filter(({ j }) => j.software !== false || !j.costs?.some((c) => c.id === "sea.fog" && c.totalMs > 0) || !j.costs?.some((c) => c.id === "sea.lit" && c.totalMs > 0)).map(({ f }) => f);
    ok("!! EVERY COMMITTED REPORT IS FROM A CARD AND TIMED THE LIT SEA AND ITS HAZE (eight when the bound was taken: three GTX 1080, five UHD 620)", reps.length >= 8 && bad.length === 0, `${reps.length} reports${bad.length ? "; not on a card or no sea.fog: " + bad.join(", ") : ""}`);
    const seen = reps.filter(({ f }) => !bad.includes(f)).map(({ f, j }) => {
        const c = j.costs.find((x) => x.id === "sea.fog"), g = j.rows.find((x) => x.id === "sea.fog").gpu, named = Object.entries(g).filter(([k]) => k !== "the rest").reduce((a, [, v]) => a + v, 0);
        return { f: f.replace(/^lighting-cost-win32-x64-|-\d\dT.*$/g, ""), ratio: c.overBase, adds: c.addsMs, share: (g.fog || 0) / named };
    });
    const over = seen.filter((s) => !(s.adds > 0 && s.ratio <= SEA_FOG_MAX_RATIO));
    ok(`!! THE HAZE COSTS SOMETHING AND AT MOST ${SEA_FOG_MAX_RATIO}x THE LIT SEA on every card (read 1.153..1.690 when the bound was set)`, seen.length > 0 && over.length === 0, `ratios ${seen.map((s) => s.ratio.toFixed(3)).join(" ")}${over.length ? "; OVER: " + over.map((s) => `${s.f} ${s.ratio.toFixed(3)} (adds ${s.adds.toFixed(2)} ms)`).join(", ") : ""}`);
    const heavy = seen.filter((s) => !(s.share > 0 && s.share <= SEA_FOG_MAX_SHARE));
    ok(`!! THE FOG PASS IS AT MOST ${SEA_FOG_MAX_SHARE} OF THE HAZY SEA'S PASSES (read 0.34..0.44)`, seen.length > 0 && heavy.length === 0, `shares ${seen.map((s) => s.share.toFixed(2)).join(" ")}${heavy.length ? "; OVER: " + heavy.map((s) => `${s.f} ${s.share.toFixed(2)}`).join(", ") : ""}`);
});

// (2026-11-30) THE WEBGL2 ROW HAD BEEN RED SINCE gl.half WAS ADDED (2026-11-29): it wanted exactly five rows and the page now has six. It counts the tool's own
// list now. And the resolution rows: a fog row with no &fogres, and the page's report not read, were each red when tried (see the log at the bottom).
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-27): 5 mutants of tools/lightingCost.mjs. ALL 5 RED -- a cost not less its base, software never refused, software never detected, the WebGL2
// timer's labels not read, a variant's query not applied.
// SABOTAGE LOG (2026-11-28, "the rest" out of the totals): 2 mutants, BOTH RED -- the rest counted in a total, the rest not reported beside it. (The second also turned THE SEA's
// SwiftShader row red on that run, a row that mutant does not touch: the sea's timer readings on SwiftShader vary load to load, as section 3's note records.)
// SABOTAGE LOG (2026-11-30, the fog resolution each row asks for): 4 mutants, all RED at first:
//   - gl.beams left to pick its own resolution (3 red);
//   - the page's report not read (2 red);
//   - the sea's report not read (1 red);
//   - ocean-default.html not reporting its resolution (1 red).
// SABOTAGE LOG (2026-12-02, the sea's and the flight page's half rows): 1 mutant, RED: sea.half asking for full resolution (2 red).
// SABOTAGE LOG (2026-12-18, v4950 -- the timer unlocked for this sandbox's Chromium): 1 mutant, RED BY NAME, twice: section 3's launch args WITHOUT
//   --enable-webgl-developer-extensions (the state this gate was in) -> 2 red, the WebGL2 lights row (gl.lit .. gl.half all gpu null) and the sea row ("sea.fog adds
//   undefined ms"), in 580 s and again in a re-run alone; the tool's own line for it: "this browser has no EXT_disjoint_timer_query_webgl2". With the flag: ALL PASS.
//   What is NOT established: which Chromium change took the timer from the default set -- the last green record is 2026-11-27, and no browser version was kept with it.
