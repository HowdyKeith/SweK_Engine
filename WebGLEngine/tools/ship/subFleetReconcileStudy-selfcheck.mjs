// WebGLEngine/tools/ship/subFleetReconcileStudy-selfcheck.mjs -- the gate of tools/ship/subFleetReconcileStudy.mjs, its command and the `main-fleet` arm it gave brain/subFleetNav.mjs (FOLLOW-UP 17 of
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): Q1 flySet arm-major 1 | Q2 SIZES its own copy 1 | Q3 SIZES 4 only 1.
// brain/SUB_FIELD_NAV_WIP.md). Flies only seeds outside the round's sets (HELD12's seed 1201 as a replay of its record; HELD12's DEV seed 1).
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): E1 main-fleet with avoidFleet off 1 (3) | E2 main-fleet never given the others 1 (3) | E3 main-fleet added to FLEET_ARMS 1 (1)
//   | E5 same-run ignoring sea hits 1 (4) | E6 the 90 % line at 80 2 (1, 4) | E7 the pooled arrivals unchecked 1 (4) | E8 the lost check dropped 1 (5) | E9 the start check dropped 1 (5) | E11 HELD17 shifted 2 (1, 7).
//   E4 (the registered fleet arm stepped with the others too) is EQUIVALENT: createFleetNavigator's step takes (state, t, dt) and ignores more. E10 (HELD flown before DEV) gave NO VERDICT on the first pass:
//   without the guard the command flew all of HELD17 into the gate's temp folder and the gate ran past the harness's 600 s; row 6 now gives the command 20 s, so a missing refusal is a red row.
"use strict";

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as R from "./subFleetReconcileStudy.mjs";
import * as F from "../../brain/subFleetNav.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
const rows = [];
const row = (name, fn) => { let ok = false, detail = ""; try { const r = fn(); ok = r === true || (r && r.ok === true); detail = r && r.detail ? r.detail : ""; } catch (e) { detail = "threw: " + e.message; } rows.push({ name, ok, detail }); };
const J = JSON.stringify, pick = (r) => [r.subContacts, r.seaHits, r.arrivals, r.travel, r.plans, r.noRoutePlans];

row("1 THE SETS: HELD17 16401-16430, DEV 16501-16505, disjoint and outside series B's fleet sets; three arms (the reference, the fleet arm, main's shipped avoidance); the 90 % and 10 % lines", () => {
    const all = [...R.HELD17, ...R.DEV17], used = new Set(Object.values(F.SETS).flat());
    return R.HELD17.length === 30 && R.HELD17[0] === 16401 && R.DEV17.length === 5 && new Set(all).size === all.length && all.every((s) => !used.has(s)) && J(R.ARMS) === J(["any+predict", "fleet", "main-fleet"]) && R.SAME_MIN === 0.9 && R.POOL_TOL === 0.1 && J(F.FLEET_ARMS) === J(["any+predict", "fleet"]);
});
const rec = fs.readFileSync(path.join(ENG, "brain", "subFleetHeld12.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((r) => r.seed === 1201);
// 2026-11-30 (definitionGates): flown through flySet, which names it and SIZES, and replays the record at BOTH sizes (it held only 4 subs before)
const set1201 = (() => { try { return R.flySet([1201]); } catch (e) { console.log(`    (flySet threw: ${e.message})`); return []; } })();   // a throw is row 2 red, not a dead gate
row("2 !! THE REGISTERED ARMS FLY AS BEFORE: flySet flies HELD12 seed 1201 at each of SIZES (4 and 8, series B's) with the three arms in order, and its reference and fleet arms replay the record at both sizes, to the digit", () => {
    const order = set1201.map((r) => `${r.n} ${r.arm}`), want = R.SIZES.flatMap((n) => R.ARMS.map((a) => `${n} ${a}`));
    const same = R.SIZES.every((n) => ["any+predict", "fleet"].every((a) => { const f = set1201.find((r) => r.n === n && r.arm === a), w = rec.find((r) => r.n === n && r.arm === a); return f && w && J(pick(f)) === J(pick(w)); }));
    return { ok: R.SIZES === F.SIZES && J(R.SIZES) === "[4,8]" && J(order) === J(want) && set1201.every((r) => r.seed === 1201) && same, detail: J({ order, ref4: pick(set1201[0]) }) };
});
const m1 = R.flyOne(1, 4, "main-fleet"), r1 = R.flyOne(1, 4, "any+predict");
row("3 !! main-fleet IS MAIN'S NAVIGATOR WITH THE FLEET SEEN: accepted by name (an unknown arm refused); it flies differently from the reference on the same sea (the others reach its plan)", () => {
    let bad = null; try { F.flyFleet(() => ({}), 1, 4, "nope"); } catch (e) { bad = e.message; }
    return { ok: m1.arm === "main-fleet" && /unknown arm "nope".*main-fleet/.test(bad || "") && J(pick(m1)) !== J(pick(r1)), detail: J({ main: pick(m1), ref: pick(r1) }) };
});
const run = (arm, seed, n, c, s, a) => ({ arm, seed, n, subs: n, subContacts: c, seaHits: s, arrivals: a, lost: 0 });
row("4 readHeld: THE SAME RUN needs contacts, sea hits and arrivals equal; IS needs 90 % same AND the pooled contacts and arrivals within 10 %", () => {
    const set = (diff) => { const out = []; for (let i = 0; i < 10; i++) { out.push(run("fleet", i, 4, 2, 1, 7), run("any+predict", i, 4, 6, 1, 9)); out.push(i < diff ? run("main-fleet", i, 4, 2, 2, 7) : run("main-fleet", i, 4, 2, 1, 7)); } return out; };
    const same = R.readHeld(set(1)), two = R.readHeld(set(2)), pool = R.readHeld([run("fleet", 1, 4, 10, 0, 50), run("main-fleet", 1, 4, 10, 0, 50), ...Array.from({ length: 9 }, (_, i) => [run("fleet", 10 + i, 4, 0, 0, 0), run("main-fleet", 10 + i, 4, 0, 0, 0)]).flat()]);
    const arr = R.readHeld([...Array.from({ length: 10 }, (_, i) => [run("fleet", i, 4, 1, 0, i === 0 ? 50 : 1), run("main-fleet", i, 4, 1, 0, 1)]).flat()]);   // 9 of 10 the same, but the pooled arrivals 10 against 59
    return { ok: same.reading === "MAIN'S SHIPPED AVOIDANCE IS SERIES B'S FLEET ARM" && same.same === 9 && two.reading === "THEY DIFFER" && two.differsOn.seaHits[4] === 2 && pool.reading.startsWith("MAIN") && arr.reading === "THEY DIFFER" && same.pooled.reference.subContacts === 60,
        detail: [same.reading, two.reading, arr.reading].join(" / ") };
});
row("5 THE CHECKS fail on their own faults (a start not drawn, a vessel lost in one arm only, no reference contact at 8) and pass on good runs", () => {
    const good = [run("any+predict", 1, 8, 1, 0, 1), run("fleet", 1, 8, 0, 0, 1), run("main-fleet", 1, 8, 0, 0, 1)];
    const short = good.map((r, i) => (i === 1 ? { ...r, subs: 7 } : r)), lost = good.map((r, i) => (i === 2 ? { ...r, lost: 1 } : r)), none = good.map((r) => ({ ...r, subContacts: 0 }));
    const c = (x) => R.checksOf(x);
    return { ok: c(good).ok && /starts drawn/.test(c(short).failures[0]) && /lost in main-fleet only/.test(c(lost).failures[0]) && /no sub contact/.test(c(none).failures[0]), detail: J([c(short).failures, c(lost).failures]) };
});
row("6 THE COMMAND: export-free; HELD refused before DEV passes; an unknown option refused", () => {
    const cmd = path.join(HERE, "subFleetReconcileCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "sfr-"));
    // 20 s: a missing refusal would fly HELD17 (minutes); it is read as red, not waited out
    const noDev = spawnSync(process.execPath, [cmd, "held", "--dir", dir], { encoding: "utf8", timeout: 20000 }).status, unknown = spawnSync(process.execPath, [cmd, "dev", "--bogus"], { encoding: "utf8" }).status;
    fs.rmSync(dir, { recursive: true, force: true });
    return { ok: !/^export\s/m.test(src) && noDev === 2 && unknown === 2, detail: J({ noDev, unknown }) };
});
row("7 reportLines names the sets", () => { const l = R.reportLines().join(" "); return l.includes("16401") && l.includes("FOLLOW-UP 17"); });

for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[subFleetReconcileStudy-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
