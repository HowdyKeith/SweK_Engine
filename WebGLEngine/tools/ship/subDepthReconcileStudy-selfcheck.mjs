// WebGLEngine/tools/ship/subDepthReconcileStudy-selfcheck.mjs -- the gate of tools/ship/subDepthReconcileStudy.mjs, its command and the two default-off options it gave brain/subTerrain3dNav.mjs (FOLLOW-UP 16 of
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): D1 DEEP 900 2 | D2 SPACING_MIN 120 1 | D3 the spacing check 5 slack 1.
// brain/SUB_FIELD_NAV_WIP.md). Flies only seeds outside the round's sets (main's old DEV seeds 1-2, series B's HELD11 seed 1101 as a replay of its record).
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): D1 the floor function ignored 1 (5) | D2 the scenario ignored | D3 the kind always hard-islands 1 (4) | D4 mainFloor counts
//   keel walls 2 (3, 4) | D5 series B on main's world without main's floor | D6 main's arm on series B's world without the seabed 1 (5) | D7 the bar 30 1 (1) | D8 the gain test inverted 1 (6) | D9 Q2's ratio
//   inverted 1 (7) | D10 Q2 counting pairs one arm reached 1 (7) | D11 the BOTH spacing unchecked 1 (8) | D12 HELD flown before DEV 1 (9) | D13 main's arm on main's world its plain any.
//   FIRST PASS: D2, D5 and D13 went 0 red -- row 4 never asked the flight's world, the floor it saw or main's arm itself; it now checks the chord and the passable count (the scenario), the least floor gap on
//   a ridge under the crest (the floor) and that main's arm reaches where its plain any does not (the schedule); then 1 red each (4).
"use strict";

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as R from "./subDepthReconcileStudy.mjs";
import * as M from "../../brain/subNav3d.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import { pilot } from "./subNavPlusStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
const rows = [];
const row = (name, fn) => { let ok = false, detail = ""; try { const r = fn(); ok = r === true || (r && r.ok === true); detail = r && r.detail ? r.detail : ""; } catch (e) { detail = "threw: " + e.message; } rows.push({ name, ok, detail }); };
const J = JSON.stringify;

row("1 THE SETS: HELD16A 16001-16040 (x 3 kinds), HELD16B 16101-16160, DEV 16201-16212 and 16301-16330; disjoint, and in no set of the two series' own rounds", () => {
    const all = [...R.HELD16A, ...R.HELD16B, ...R.DEV16A, ...R.DEV16B], used = new Set([...M.SETS3D.dev, ...M.SETS3D.held77, ...T.HELD11, ...T.SETS.dev]);
    return R.HELD16A.length === 40 && R.HELD16A[0] === 16001 && R.HELD16B.length === 60 && R.HELD16B[0] === 16101 && R.DEV16A.length === 12 && R.DEV16B.length === 30 && new Set(all).size === all.length && all.every((s) => !used.has(s))
        && R.BAR === 32 && R.GAIN_MAX === 4 && R.RATIO === 1.02;
});
row("2 !! flyTerrain's NEW OPTIONS CHANGE NOTHING BY DEFAULT: series B's any+3d on HELD11 seed 1101 flies its recorded flight (status, path, time, dives)", () => {
    const rec = fs.readFileSync(path.join(ENG, "brain", "subTerrainHeld11.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)).find((r) => r.seed === 1101 && r.arm === "any+3d");
    const r = T.flyTerrain(pilot, 1101, "any+3d");
    return { ok: !!rec && r.status === rec.status && r.path === rec.path && r.t === rec.t && r.dives === rec.dives && r.kind === "hard-islands", detail: J({ rec: rec && [rec.status, rec.path, rec.dives], now: [r.status, r.path, r.dives] }) };
});
row("3 mainFloor: a ridge's crest inside its x-range (any y), 1000 m elsewhere; a keel wall is not floor", () => {
    const ridge = M.scenario3d(1, "ridge"), w = ridge.walls[0], f = R.mainFloor(ridge), keel = R.mainFloor(M.scenario3d(1, "keel-wall")), kw = M.scenario3d(1, "keel-wall").walls[0];
    return { ok: f((w.x0 + w.x1) / 2, 7) === w.crest && f(w.x0, -40) === w.crest && f(w.x1 + 0.01, 0) === 1000 && f(w.x0 - 0.01, 0) === 1000 && keel((kw.x0 + kw.x1) / 2, 0) === 1000, detail: J({ crest: w.crest }) };
});
row("4 !! SERIES B'S ARM GETS MAIN'S WORLD: main's scenario (its chord, its curtain counted passable under main's floor, the flight diving) and main's floor (on a ridge its least floor gap is under the crest); the record names main's kind; main's arm is the schedule (it reaches where its plain any does not)", () => {
    const sc = M.scenario3d(1, "keel-wall"), curtain = sc.obstacles.filter((o) => o.type === "berg"), floor = R.mainFloor(sc);
    const [a, b] = R.flyMainWorld(sc);
    const chord = Math.hypot(sc.goal.x - sc.start.x, sc.goal.y - sc.start.y), plainAny = M.fly3d(pilot, sc, "any");
    const ridge = M.scenario3d(1, "ridge"), [, rb] = R.flyMainWorld(ridge), crest = ridge.walls[0].crest;
    return { ok: curtain.length > 5 && curtain.every((o) => T.passableUnder(floor, o)) && a.side === "main" && b.side === "B" && b.kind === "keel-wall" && b.world === "main" && b.dives > 0 && Number.isFinite(b.path)
        && b.passable === curtain.length && Math.abs(b.chord - chord) < 1e-9 && a.reached === true && plainAny.reached === false && rb.minFloor < crest,
        detail: J({ curtain: curtain.length, passable: b.passable, main: a.status, plainAny: plainAny.status, B: [b.status, b.dives], ridgeMinFloor: rb.minFloor, crest }) };
});
row("5 !! MAIN'S ARM ON SERIES B'S WORLD IS ITS OWN `any` THERE (no walls: the waypoint's depth), to the digit; and the seabed reaches it as groundAt", () => {
    const seed = 2, [b, a] = R.flyBWorld(seed), sc = R.bScenario(seed), plain = M.fly3d(pilot, sc, "any");
    const [, g] = R.flyBWorld(seed, pilot, { terrain: () => 15 });   // a floor at 15 m: a vessel asked for 18-28 m must ground at once
    return { ok: a.side === "main" && a.world === "B" && b.side === "B" && a.path === plain.path && a.status === plain.status && a.t === plain.t && b.kind === "hard-islands" && g.status === "grounded",
        detail: J({ main: [a.status, a.path], any: [plain.status, plain.path], shallow: g.status }) };
});
const fixA = (kind, mainR, bR, n = 40) => Array.from({ length: n }, (_, i) => [{ side: "main", world: "main", kind, seed: i, reached: i < mainR, status: i < mainR ? "reached" : "collided", path: 1 }, { side: "B", world: "main", kind, seed: i, reached: i < bR, status: i < bR ? "reached" : "grounded", path: 1 }]).flat();
row("6 readQ1: MATCHES needs B at 32 or more AND main-only less B-only at most 4; three MATCHES read CROSSES, some IN PART, none NOT", () => {
    const all = [...fixA("keel-wall", 40, 36), ...fixA("ridge", 40, 36), ...fixA("both", 39, 35)], some = [...fixA("keel-wall", 40, 40), ...fixA("ridge", 40, 31), ...fixA("both", 40, 35)], none = [...fixA("keel-wall", 40, 20), ...fixA("ridge", 40, 10), ...fixA("both", 40, 0)];
    const a = R.readQ1(all), s = R.readQ1(some), z = R.readQ1(none);
    return { ok: a.reading === "SERIES B'S ARM CROSSES MAIN'S WALLS" && s.reading === "SERIES B'S ARM CROSSES MAIN'S WALLS IN PART" && s.per.ridge.verdict === "FALLS SHORT" && s.per["both"].verdict === "FALLS SHORT"
        && z.reading === "SERIES B'S ARM DOES NOT CROSS MAIN'S WALLS" && a.per.ridge.mainOnly === 4 && a.per.ridge.bGrounded === 4 && R.readQ1(fixA("keel-wall", 40, 32).concat(fixA("ridge", 40, 40), fixA("both", 40, 40))).per["keel-wall"].verdict === "FALLS SHORT",
        detail: [a.reading, s.reading, z.reading].join(" / ") };
});
row("7 readQ2: the summed path of main's arm over series B's on the seeds both reach -- 1.02 or more MISSES the shortcut, below TAKES it", () => {
    const fix = (pm, pb, both = true) => Array.from({ length: 10 }, (_, i) => [{ side: "B", world: "B", kind: "hard-islands", seed: i, reached: true, path: pb }, { side: "main", world: "B", kind: "hard-islands", seed: i, reached: both || i < 5, path: pm }]).flat();
    const miss = R.readQ2(fix(102, 100)), take = R.readQ2(fix(101.9, 100)), part = R.readQ2(fix(110, 100, false));
    return { ok: miss.reading === "MAIN'S SCHEDULE MISSES SERIES B'S SHORTCUT" && Math.abs(miss.ratio - 1.02) < 1e-12 && take.reading === "MAIN'S SCHEDULE TAKES SERIES B'S SHORTCUT" && part.n === 5 && part.mainReached === 5 && part.bReached === 10 && R.readQ2([]).reading === "NOT WEIGHED", detail: J([miss.ratio, take.ratio]) };
});
row("8 THE CHECKS fail on their own faults (walls too close in BOTH, a non-finite path) and pass on good scenarios", () => {
    const scA = R.scenariosA([1]), good = R.checksOf(scA, [1101], [{ side: "B", world: "main", kind: "ridge", seed: 1, path: 3 }]);
    const both = scA.find((s) => s.kind === "both"), close = { ...both, walls: both.walls.map((w) => (w.type === "ridge" ? { ...w, x0: both.walls[0].x1 + 10, x1: both.walls[0].x1 + 50 } : w)) };
    const bad1 = R.checksOf([close], [], []), bad2 = R.checksOf([], [], [{ side: "main", world: "B", kind: "x", seed: 1, path: NaN }]);
    return { ok: good.ok && !bad1.ok && /apart/.test(bad1.failures[0]) && !bad2.ok && /not finite/.test(bad2.failures[0]), detail: J([good.failures, bad1.failures, bad2.failures]) };
});
row("9 THE COMMAND: export-free; HELD refused before DEV passes; an unknown option refused", () => {
    const cmd = path.join(HERE, "subDepthReconcileCmd.mjs"), src = fs.readFileSync(cmd, "utf8"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "sdr-"));
    const noDev = spawnSync(process.execPath, [cmd, "held", "--dir", dir], { encoding: "utf8" }).status, unknown = spawnSync(process.execPath, [cmd, "dev", "--bogus"], { encoding: "utf8" }).status;
    fs.rmSync(dir, { recursive: true, force: true });
    return { ok: !/^export\s/m.test(src) && noDev === 2 && unknown === 2, detail: J({ noDev, unknown }) };
});
row("10 reportLines names the sets", () => { const l = R.reportLines().join(" "); return l.includes("16001") && l.includes("16101") && l.includes("FOLLOW-UP 16"); });

// 2026-11-30 (definitionGates): DEEP and SPACING_MIN by name
row("11 DEEP is main's open floor, 1000 m, read by mainFloor outside every ridge; SPACING_MIN is the registered 130 m between the walls of `both`, and checksOf refuses a pair closer than it", () => {
    const f = R.mainFloor({ walls: [{ type: "ridge", x0: 0, x1: 10, crest: 50 }, { type: "keel", x0: 20, x1: 30 }] });
    let refusal = null; try { const sc = { kind: "both", seed: 1, walls: [{ type: "keel", x0: 0, x1: 10, top: 40, bottom: 80 }, { type: "ridge", x0: 10 + R.SPACING_MIN - 1, x1: 200, crest: 90 }] }; refusal = R.checksOf([sc], [], []).failures.find((x) => /apart/.test(x)) || null; } catch (e) { refusal = "threw: " + e.message; }
    return { ok: R.DEEP === 1000 && f(5) === 50 && f(25) === R.DEEP && f(-1) === R.DEEP && R.SPACING_MIN === 130 && typeof refusal === "string" && !refusal.startsWith("threw"), detail: String(refusal) };
});
for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[subDepthReconcileStudy-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
