#!/usr/bin/env node
// WebGLEngine/tools/ship/captainsTurnAwayCmd.mjs -- flies stations round 23 (brain/SUB_STATIONS_WIP.md section 50, registered first): round 10's held set with the couriers turning away. Export-free on purpose: it flies
// brain/breachCourierTask.mjs's run() (its gate holds the turnAway option) and reads with its condVerdict and compare.
//
//   node tools/ship/captainsTurnAwayCmd.mjs check              seeds 199001-199004, four crews, turn-away OFF, against round 10's committed records (writes check.json once)
//   node tools/ship/captainsTurnAwayCmd.mjs held --part K/P    part K of P of 199001-199096, four crews, turn-away ON (writes held.K.json ONCE); refused until check.json says the check passed
//   node tools/ship/captainsTurnAwayCmd.mjs held-read          the verdict and the report from every part (writes held-report.json)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as B from "../../brain/breachCourierTask.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), DIR = path.join(ENG, "brain", "rig-results", "captains-turn-away"), out = (n) => path.join(DIR, n), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const cli = parseOrExit("captainsTurnAway", { values: { "--part": "string" }, flags: [], positional: true }), mode = cli.rest[0];
const CREWS = ["COND", "COMBINED", "ROUTE+DC", "TRIAGE"], HELD = B.R10_HELD_SET, CHECK = HELD.slice(0, 4);
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[captainsTurnAway] wrote ${rel(out(n))}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[captainsTurnAway] REFUSED: ${rel(out(n))} exists -- a registered set is flown once`); process.exit(2); } };
const committed = () => fs.readFileSync(path.join(ENG, "brain", "condHeld.0.jsonl"), "utf8").trim().split("\n").concat(fs.readFileSync(path.join(ENG, "brain", "condHeld.1.jsonl"), "utf8").trim().split("\n")).map((l) => JSON.parse(l));
const byCrew = (rows) => Object.fromEntries(CREWS.map((c) => [c, rows.filter((r) => r.crew === c).sort((a, b) => a.seed - b.seed)]));

if (mode === "check") {
    refuse("check.json");
    const ref = committed(), rows = [], fails = [];
    for (const seed of CHECK) for (const crew of CREWS) { const r = B.run(seed, crew), c = ref.find((x) => x.seed === seed && x.crew === crew); rows.push(r); if (!c || c.goals !== r.goals || c.survived !== r.survived || c.status !== r.status) fails.push(`${crew} ${seed}`); }
    console.log(`[captainsTurnAway] CHECK (turn-away off, ${rows.length} runs against round 10's committed records): ${fails.length ? "FAIL: " + fails.join(", ") : "PASS"}`);
    write("check.json", { round: 23, check: { ok: fails.length === 0, failures: fails }, rows });
} else if (mode === "held") {
    const m = /^(\d+)\/(\d+)$/.exec(cli.values["--part"] || ""); if (!m || +m[1] >= +m[2]) { console.error("[captainsTurnAway] held needs --part K/P (K below P)"); process.exit(2); }
    let ck = null; try { ck = JSON.parse(fs.readFileSync(out("check.json"), "utf8")); } catch (e) { /* refused below */ }
    if (!ck || !ck.check.ok) { console.error("[captainsTurnAway] REFUSED: the check has not passed (check.json missing or failed)"); process.exit(2); }
    const k = +m[1], P = +m[2], name = `held.${k}.json`; refuse(name);
    const seeds = HELD.filter((_, i) => i % P === k), rows = [];
    for (const seed of seeds) for (const crew of CREWS) rows.push(B.run(seed, crew, { turnAway: true }));
    write(name, { round: 23, turnAway: true, part: [k, P], seeds, rows });
    console.log("[captainsTurnAway] commit every part before reading them (held-read)");
} else if (mode === "held-read") {
    const parts = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => /^held\.\d+\.json$/.test(f)).sort() : [], on = parts.flatMap((f) => JSON.parse(fs.readFileSync(out(f), "utf8")).rows), off = committed();
    const complete = CREWS.every((c) => HELD.every((s) => on.filter((r) => r.crew === c && r.seed === s).length === 1));
    console.log(`[captainsTurnAway] ROUND 23: ${parts.length} parts, ${on.length} runs; every crew once on every seed: ${complete ? "yes" : "NO"}`);
    if (!complete) { console.log("[captainsTurnAway] VERDICT: NOT WEIGHED"); process.exit(1); }
    const ON = byCrew(on), OFF = byCrew(off), v = B.condVerdict(ON), v0 = B.condVerdict(OFF);
    for (const c of CREWS) { const s = (rs) => `${rs.filter((r) => r.survived).length}/${rs.length} survived, ${(rs.reduce((a, r) => a + r.goals, 0) / rs.length).toFixed(2)} goals`; console.log(`  ${c.padEnd(9)} ON ${s(ON[c])} | OFF (round 10) ${s(OFF[c])}`); }
    const p = v.pairs, f = (x) => `${x.aMore} to ${x.bMore}, p ${x.pA.toExponential(2)} / ${x.pB.toExponential(2)}`;
    console.log(`  ON: COND against COMBINED, goals ${f(p.goalsVsCombined)}; survival ${f(p.survivalVsCombined)}; against ROUTE+DC goals ${f(p.goalsVsRoute)}; against TRIAGE survival ${f(p.survivalVsTriage)}`);
    const gC = B.compare(ON.COND, OFF.COND, "goals"), sC = B.compare(ON.COND, OFF.COND, "survived");
    console.log(`  COND ON against COND OFF (the turn-away's cost or gain to the default courier): goals ${f(gC)}; survival ${f(sC)}`);
    const holds = v.verdict === "COND BEATS COMBINED" && v.keepsRouteGoals && v.keepsTriageSurvival;
    console.log(`[captainsTurnAway] ON: ${v.verdict}; keeps ROUTE+DC's goals ${v.keepsRouteGoals}, TRIAGE's survival ${v.keepsTriageSurvival} (round 10 OFF: ${v0.verdict})`);
    console.log(`[captainsTurnAway] READING: ${holds ? "ROUND 10 HOLDS WITH THE TURN-AWAY" : "ROUND 10 DOES NOT HOLD WITH THE TURN-AWAY"}`);
    write("held-report.json", { round: 23, on: v, off: v0, condOnOff: { goals: gC, survival: sC }, holds });
} else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n")); process.exit(mode ? 2 : 0); }
