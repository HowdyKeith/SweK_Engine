#!/usr/bin/env node
// WebGLEngine/tools/ship/tankTurnAwayCmd.mjs -- flies FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md. Export-free on purpose: the library is tools/ship/tankTurnAwayStudy.mjs, held by its gate.
//
//   node tools/ship/tankTurnAwayCmd.mjs dev                 DEV (tank seas 1-12), off and on: the sanity run (writes dev.json once); nothing is read as a result
//   node tools/ship/tankTurnAwayCmd.mjs held --part K/P     part K of P of HELD19, off and on, each flight once (writes held.K.json ONCE); refused until dev.json says DEV is not degenerate
//   node tools/ship/tankTurnAwayCmd.mjs held-read            the verdict, the guard, the default and R1-R4 from every part (writes held-report.json)
// --dir DIR overrides brain/rig-results/tank-turn-away.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./tankTurnAwayStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("tank-turn-away", { values: { "--dir": "path", "--part": "string" }, flags: [], positional: true });
const mode = cli.rest[0], DIR = path.resolve(cli.values["--dir"] || path.join(ENG, "brain", "rig-results", "tank-turn-away"));
const out = (n) => path.join(DIR, n), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[tank-turn-away] wrote ${rel(out(n))}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[tank-turn-away] REFUSED: ${rel(out(n))} exists -- a registered set is flown once`); process.exit(2); } };

if (mode === "dev") {
    refuse("dev.json");
    const rows = S.fly(S.DEV19), c = S.checksOf(rows, S.DEV19), d = S.degenerate(rows);
    console.log(`[tank-turn-away] DEV: ${rows.length} flights; checks ${c.ok ? "PASS" : "FAIL: " + c.failures.join("; ")}; degenerate ${d.degenerate} (ON fires ${d.fires}, every sea the same as OFF ${d.allSame})`);
    write("dev.json", { followUp: 19, set: "dev", checks: c, degenerate: d, summary: S.summarize(rows), rows });
} else if (mode === "held") {
    const m = /^(\d+)\/(\d+)$/.exec(cli.values["--part"] || ""); if (!m || +m[1] >= +m[2]) { console.error("[tank-turn-away] held needs --part K/P (K below P)"); process.exit(2); }
    let dev = null; try { dev = JSON.parse(fs.readFileSync(out("dev.json"), "utf8")); } catch (e) { /* refused below */ }
    if (!dev || !dev.checks.ok || dev.degenerate.degenerate) { console.error("[tank-turn-away] REFUSED: DEV has not passed (dev.json missing, its checks failed, or the change is degenerate)"); process.exit(2); }
    const k = +m[1], P = +m[2], name = `held.${k}.json`; refuse(name);
    const seeds = S.partOf(S.HELD19, k, P), t0 = Date.now(), rows = S.fly(seeds);
    write(name, { followUp: 19, set: "held19", part: [k, P], seeds, seconds: (Date.now() - t0) / 1000, rows });
    console.log("[tank-turn-away] commit every part before reading them (held-read)");
} else if (mode === "held-read") {
    const parts = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^held\.\d+\.json$/.test(f)).sort() : [], rows = parts.flatMap((f) => JSON.parse(fs.readFileSync(out(f), "utf8")).rows);
    const c = S.checksOf(rows, S.HELD19), q = S.readQ(rows), g = S.guardOf(rows), sum = S.summarize(rows), pr = S.predictions(rows), def = c.ok ? S.defaultOf(q, g) : "off";
    console.log(`[tank-turn-away] HELD19: ${parts.length} parts, ${rows.length} flights; checks ${c.ok ? "PASS" : "FAIL -- " + c.failures.join("; ")}`);
    for (const [arm, v] of Object.entries(sum)) console.log(`  ${arm.padEnd(4)} arrivals ${v.arrivals} (seas ${v.seasWithArrival}/${v.n}), contacts ${v.hits} (seas ${v.seasWithContact}), travel ${(v.travel / 1000).toFixed(1)} km; fires ${v.fires}, turns ${v.turns}, stuck ${v.stuck}; lost ${v.lost}`);
    console.log(`[tank-turn-away] verdict: ${c.ok ? q.reading : "NOT WEIGHED"} (ON fewer contacts in ${q.wins} seas, more in ${q.losses}, ${q.ties} ties; p ${q.pA.toFixed(4)} / ${q.pB.toFixed(4)})`);
    console.log(`[tank-turn-away] guard: ON arrivals ${g.on} against OFF ${g.off} (at least ${S.GUARD} x): ${g.holds ? "HOLDS" : "FAILS"}; the default: ${def.toUpperCase()}`);
    console.log(`[tank-turn-away] R1 ${pr.r1 ? "held" : "MISSED"}, R2 ${pr.r2 ? "held" : "MISSED"}, R3 ${pr.r3 ? "held" : "MISSED"}, R4 ${pr.r4 ? "held" : "MISSED"}`);
    write("held-report.json", { checks: c, verdict: q, guard: g, default: def, predictions: pr, summary: sum, weighed: c.ok });
} else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n"));
    process.exit(mode ? 2 : 0);
}
