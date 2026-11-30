// WebGLEngine/tools/ship/rockNavStrongStudy-selfcheck.mjs -- the gate of tools/ship/rockNavStrongStudy.mjs and its command (rock nav ROUND G, brain/ROCK_NAV_WIP.md)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): R1 scenariosOf kind-major 1 | R2 a survey seed in DEV 1 | R3 HURTS only under both 2 | R4 HELPS under either 2.
//
// Flies only gate seeds (space seeds 1-50). SABOTAGED 2026-11-29, each on a backup copy, restored after (red rows by name):
//   G1 L12 at 15: 1 red (1). G2 the cap never applied: 1 red (2). G3 L flown without the lane: 1 red (3). G4 the gunners not passed (every arm under the default regular): FIRST PASS 0 red (the gate's
//   ace fight on seed 43 ran the same under regular); row 2b added, the same arm under ace and regular on another seed, then 1 red (2b). G5 HURTS needing both presets: 1 red (4). G6 HELPS on one
//   preset: 1 red (4). G7 Q2 read against the doctrine: FIRST PASS 0 red (no fixture told D from L); row 4 now holds a fixture where cap 20 equals L but beats D, then 1 red (4). G8 the uncapped
//   arms' cut unchecked: 1 red (6). G9 the HELD guard dropped: 1 red (7). G10 HELD back to 60 seeds: 1 red (1). G11 strikes after arriving counted as all: 1 red (2).
"use strict";

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "./rockNavStrongStudy.mjs";
import * as RN from "./rockNavStudy.mjs";
import * as SC from "./signalCapStudy.mjs";
import * as AC from "./adaptiveCapStudy.mjs";
import * as G from "./strongGunnersStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const rows = [];
const row = (name, fn) => { let ok = false, detail = ""; try { const r = fn(); ok = r === true || (r && r.ok === true); detail = r && r.detail ? r.detail : ""; } catch (e) { ok = false; detail = "threw: " + e.message; } rows.push({ name, ok, detail }); };

row("1 THE SETS: ace and perfect; the four arms with their caps; 24 rocks; DEV 30 and HELD 120 seeds, new (not rock nav's, the space doctrine's Rounds 3-5' or the gates')", () => {
    const all = [...S.DEV_SEEDS, ...S.HELD_SEEDS], used = new Set([...RN.DEV_SEEDS, ...RN.HELD_SEEDS, ...RN.DEV_F_SEEDS, ...RN.HELD_F_SEEDS, ...RN.DEV_E_SEEDS, ...RN.HELD_E_SEEDS, ...SC.DEV_SEEDS, ...SC.HELD_SEEDS, ...AC.DEV_SEEDS, ...AC.HELD_SEEDS, ...G.DEV_SEEDS, ...G.HELD_SEEDS]);
    return JSON.stringify(S.PRESETS) === '["ace","perfect"]' && JSON.stringify(S.ARMS) === '["D","L","L12","L20"]' && S.CAP_OF.L12 === 12 && S.CAP_OF.L20 === 20 && S.CAP_OF.L === null && S.ROCKS === 24
        && S.DEV_SEEDS.length === 30 && S.HELD_SEEDS.length === 120 && new Set(all).size === all.length && all.every((x) => x > 50 && !used.has(x) && !(x >= 3101 && x <= 4920));
});
const F = {}; for (const a of S.ARMS) F[a] = (() => { try { return S.flyOne({ seed: 43, kind: "bow", preset: "ace", arm: a }); } catch (e) { return { error: e.message }; } })();
row("2 THE ARMS FLY ONE FIELD: the same rocks and starts; L12 and L20 capped at the arena's record (over-cap decisions, none with thrust); L and D never capped; every fighter accounted for", () => {
    const ok = S.ARMS.every((a) => !F[a].error && F[a].fieldKey === F.D.fieldKey && F[a].approachStruck + F[a].approachShot + F[a].arrived <= 8 && F[a].struck === F[a].approachStruck + F[a].combatStruck)
        && F.L12.overCap > 0 && F.L20.overCap > 0 && F.L12.notCut === 0 && F.L20.notCut === 0 && F.L.overCap === 0 && F.D.overCap === 0 && F.L12.overCap !== F.L20.overCap;
    return { ok, detail: S.ARMS.map((a) => `${a}: R ${F[a].R}, arrived ${F[a].arrived}, over ${F[a].overCap}`).join("; ") };
});
row("2b THE PRESET REACHES THE FIGHT: the same arm on the same seed flies differently under ace and under regular gunners", () => {
    const a = S.flyOne({ seed: 44, kind: "beam", preset: "ace", arm: "L" }), r = S.flyOne({ seed: 44, kind: "beam", preset: "regular", arm: "L" });
    return { ok: a.fieldKey === r.fieldKey && (a.damageOnShip !== r.damageOnShip || a.approachShot !== r.approachShot || a.t !== r.t), detail: `ace damage ${a.damageOnShip}, shot ${a.approachShot}; regular damage ${r.damageOnShip}, shot ${r.approachShot}` };
});
row("3 ARM L IS ROUND B's LAYER: under regular gunners on a gate seed it flies rockNavStudy's arm L fight, strike for strike and damage for damage", () => {
    const mine = S.flyOne({ seed: 41, kind: "bow", preset: "regular", arm: "L" }), ref = RN.flyOne({ seed: 41, kind: "bow", arm: "L" });
    return { ok: mine.struck === ref.struck && mine.damageOnShip === ref.damageOnShip && mine.arrived === ref.arrived && mine.fieldKey === ref.fieldKey, detail: `struck ${mine.struck}/${ref.struck}, damage ${mine.damageOnShip}/${ref.damageOnShip}` };
});
const H = (n, f) => { const out = []; for (const preset of S.PRESETS) for (let i = 0; i < n; i++) for (const arm of S.ARMS) out.push({ seed: 9000 + i, kind: "bow", preset, arm, R: 10, damageOnShip: 10, shipDead: false, t: 30, over: true, approachStruck: 0, combatStruck: 0, struck: 0, approachShot: 4, arrived: 4, overCap: S.CAP_OF[arm] ? 3 : 0, notCut: 0, fieldKey: "k" + i, ...f(preset, arm, i) }); return out; };
row("4 THE ANSWERS: HURTS if L is better under EITHER preset; HELPS only if the capped arm is better under BOTH; otherwise NOT SHOWN -- and the bottom line names both", () => {
    const hurts = S.readHeld(H(40, (p, a, i) => (a === "L12" && p === "perfect" && i < 30 ? { R: 0 } : {}))), helps = S.readHeld(H(40, (p, a, i) => (a === "L20" && i < 30 ? { R: 40 } : {})));
    const half = S.readHeld(H(40, (p, a, i) => (a === "L20" && p === "ace" && i < 30 ? { R: 40 } : {}))), none = S.readHeld(H(40, () => ({})));
    const vsL = S.readHeld(H(40, (p, a) => (a === "D" ? { R: 0 } : {})));   // cap 20 beats the doctrine but equals L: the questions are against L, so NOT SHOWN
    return { ok: hurts.a1 === "HURTS" && hurts.a2 === "NOT SHOWN" && helps.a2 === "HELPS" && half.a2 === "NOT SHOWN" && none.bottom === "AGAINST STRONG GUNNERS: CAP 12 NOT SHOWN; CAP 20 NOT SHOWN" && hurts.bottom === "AGAINST STRONG GUNNERS: CAP 12 HURTS; CAP 20 NOT SHOWN" && vsL.a2 === "NOT SHOWN" && vsL.a1 === "NOT SHOWN" && vsL.layer.ace.verdict === "L BETTER",
        detail: [hurts.bottom, helps.bottom, half.bottom].join(" / ") };
});
row("5 THE TOTALS: per preset and arm, mean R, the fights with R, rock strikes split before and after arriving, shot before arriving, arrivals", () => {
    const h = S.readHeld(H(10, (p, a, i) => (a === "D" && p === "ace" ? { approachStruck: 1, struck: 1, R: i < 4 ? 5 : 0 } : {}))), t = h.totals["ace D"];
    return t.n === 10 && t.struck === 10 && t.approachStruck === 10 && t.withR === 4 && Math.abs(t.meanR - 2) < 1e-12 && h.totals["perfect L"].arrived === 40 && h.layer.ace.verdict === "FLOOR";
});
row("6 DEV'S CHECKS PASS ON GOOD ROWS AND EACH FAILS ON ITS OWN FAULT (a different field in one arm; a capped arm with thrust over the cap; an uncapped arm cut; a cap never reached; a fight that does not end)", () => {
    const good = H(4, () => ({})), c0 = S.devChecks(good);
    const fault = (k, edit) => { const rs = JSON.parse(JSON.stringify(good)); edit(rs); return S.devChecks(rs)[k].ok; };
    const f = [fault("sameField", (rs) => { rs[2].fieldKey = "x"; }), fault("capApplied", (rs) => { rs.find((r) => r.arm === "L20").notCut = 1; }), fault("capApplied", (rs) => { rs.find((r) => r.arm === "L").overCap = 2; }),
        fault("capApplied", (rs) => rs.filter((r) => r.arm === "L12").forEach((r) => { r.overCap = 0; })), fault("allEnd", (rs) => { rs[0].t = 200; })];
    return { ok: Object.values(c0).every((x) => x.ok) && f.every((x) => x === false), detail: `faults pass: ${f.join(",")}` };
});
row("7 THE COMMAND: export-free; HELD refused before DEV passes; an unknown option refused; a part never flown twice", () => {
    const cmd = path.join(HERE, "rockNavStrongStudyCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "rns-"));
    const run = (...a) => spawnSync(process.execPath, [cmd, ...a, "--dir", dir], { encoding: "utf8" }).status;
    const noDev = run("held", "--part", "1/90"); fs.writeFileSync(path.join(dir, "dev-1of1.json"), "{}"); const twice = run("dev", "--part", "1/1");
    const unknown = spawnSync(process.execPath, [cmd, "dev", "--bogus"], { encoding: "utf8" }).status; fs.rmSync(dir, { recursive: true, force: true });
    return { ok: !/^export\s/m.test(src) && noDev === 2 && twice === 2 && unknown === 2, detail: `no DEV ${noDev}, twice ${twice}, unknown ${unknown}` };
});
row("8 reportLines NAMES THE SETS", () => { const l = S.reportLines().join(" "); return l.includes(String(S.HELD_SEEDS[0])) && l.includes(String(S.HELD_SEEDS.at(-1))); });

// 2026-11-30 (definitionGates): scenariosOf, answerOf and SPENT by name
row("9 scenariosOf: every seed with every kind, seed-major; SPENT's survey seeds are outside DEV and HELD", () => {
    const sc = S.scenariosOf([7, 8]), K = sc.length / 2;
    return { ok: K >= 1 && sc.length === 2 * K && sc.slice(0, K).every((x) => x.seed === 7) && sc.slice(K).every((x) => x.seed === 8) && new Set(sc.slice(0, K).map((x) => x.kind)).size === K && JSON.stringify(sc.slice(0, K).map((x) => x.kind)) === JSON.stringify(sc.slice(K).map((x) => x.kind))
        && S.SPENT.survey.length === 2 && S.SPENT.survey.every((x) => !S.DEV_SEEDS.includes(x) && !S.HELD_SEEDS.includes(x)) && Object.isFrozen(S.SPENT), detail: JSON.stringify(sc) };
});
row("10 answerOf: HURTS if L is better under either preset, HELPS if the arm is better under both, otherwise NOT SHOWN", () => {
    const v = (a, b) => ({ ace: { verdict: a }, perfect: { verdict: b } });
    return S.answerOf(v("L BETTER", "L12 BETTER"), "L12") === "HURTS" && S.answerOf(v("L12 BETTER", "L BETTER"), "L12") === "HURTS" && S.answerOf(v("L12 BETTER", "L12 BETTER"), "L12") === "HELPS"
        && S.answerOf(v("L12 BETTER", "NO DIFFERENCE"), "L12") === "NOT SHOWN" && S.answerOf(v("L12 BETTER", "L12 BETTER"), "L20") === "NOT SHOWN";
});
for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[rockNavStrongStudy-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
