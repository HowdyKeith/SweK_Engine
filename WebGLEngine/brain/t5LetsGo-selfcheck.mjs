// WebGLEngine/brain/t5LetsGo-selfcheck.mjs -- the gate of brain/t5LetsGo.mjs (Part 197: does T5 let go of what stands still, and would that be enough for LPLC2).
//
// It holds: the registered detectors and that all else is Part 195's; that only Tm9's raw high-pass moves; that every detector reads its own Tm9 and gives layer193's answers for it; the HOLD against a sum done by hand;
// what T5's recordings allow, against Part 194's own score; the verdict and report; the two files read from outside; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 64 breaks of the library beside four UNBROKEN controls, all 64 red by name, the controls green.
"use strict";
import fs from "node:fs";
import * as K from "./t5LetsGo.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as T from "./t5Voltage.mjs";
import * as X from "./lplc2Release.mjs";
import * as Z from "./lplc2OnT5.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-12) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), js = JSON.stringify;
const r = K.LETSGO197, voltage = read("t5VoltageRun.json"), table = N.t5of175(read("arenz2017T5.json")).filters, tm = read("kohn2021Tm10s.json"), hold = read("gruntman2019T5Hold.json"), ds = K.detectors197(voltage), winner = voltage.found.reduce((a, x) => (x.score < a.score ? x : a));

ok("1 the detectors are Part 197's and everything else is Part 195's", js(r.detectors.map((d) => [d.name, d.mid, d.power, d.paths.join("+"), d.go])) === js([["T5 TM2 MEASURED", "Tm2", 2, "off+on", "MEASURED"], ["T5 TM4 MEASURED", "Tm4", 2, "off+on", "MEASURED"], ["T5 TM1 MEASURED", "Tm1", 2, "off+on", "MEASURED"], ["T5 TM2 1 S", "Tm2", 2, "off+on", 1], ["T5 TM2 0.5 S", "Tm2", 2, "off+on", 0.5], ["T5 TM2 0.25 S", "Tm2", 2, "off+on", 0.25]])
    && Object.keys(Z.ONT5195).every((k) => k === "detectors" || r[k] === Z.ONT5195[k]) && js([r.faster, r.lastMs, r.one, r.holds]) === js([[1, 0.5, 0.25], 20, 0.2, ["FLASH 4 160", "FLASH 4 320"]]));
part("2", () => {
    const before = js(table), t = K.table197(table, 2), F = K.filters197(table, 3.5);
    ok("2 only Tm9's raw high-pass moves, and the table given is left alone", js(table) === before && table.raw.Tm9.hp === null && js(t) === js({ ...table, raw: { ...table.raw, Tm9: { ...table.raw.Tm9, hp: 2 } } }) && t.raw.Tm9.hp === 2 && t.raw.Tm9.lp === table.raw.Tm9.lp && t.control.Tm9 === table.control.Tm9 && js(K.table197(table, null)) === before);
    ok("2b the walk's inputs: Part 195's four, and a Tm9 for each speed of letting go", Object.keys(F).join() === "Tm1,Tm2,Tm4,Tm9,Tm9 MEASURED,Tm9 1,Tm9 0.5,Tm9 0.25" && F.Tm9 === table.raw.Tm9 && F.Tm2 === table.control.Tm2 && js([F["Tm9 MEASURED"].hp, F["Tm9 1"].hp, F["Tm9 0.5"].hp, F["Tm9 0.25"].hp]) === "[3.5,1,0.5,0.25]" && F["Tm9 1"].lp === table.raw.Tm9.lp);
    ok("2c each detector has Part 194's numbers and its own Tm9 on both sides", ds.every((d, i) => d.p === voltage.found.find((x) => x.arr.X === "Tm9" && x.arr.Z === "Tm9" && x.arr.state === "mixed" && x.arr.Y === d.mid).p && d.arr.Y === d.mid && d.arr.X === `Tm9 ${r.detectors[i].go}` && d.arr.Z === d.arr.X && d.arr.state === "mixed") && ds[3].p === winner.p);
});
part("3", () => {
    const w = 41, T9 = 1.7, F = K.filters197(table, T9), eyes = N.inputs175({ w, h: 1, filters: F, r: { ...N.INPUTS175, cells: Object.keys(F) } }), plain = Z.detectors195(voltage, r), pairs = ds.map((d, i) => [1, -1].map((s) => T.layer193(K.table197(table, d.go === "MEASURED" ? T9 : d.go), plain[i].arr, d.p, w, 1, d.power, { ...T.VOLT193, apart: 5 * s }))); let bad = 0, seen = 0; const last = [];
    for (let k = 0; k < 900; k++) { const f = { w, h: 1, data: Float32Array.from({ length: w }, (_, i) => (i < Math.min(k, 160) / 8 ? 0 : 0.5)) }, sig = eyes.step(f), maps = pairs.map((q) => q.map((l) => l.step(f).maps)); if (sig) ds.forEach((d, i) => { const m = Z.maps195({ ...d, paths: ["off"] }, sig, w, 1).dh; last[i] = m.reduce((a, x) => a + Math.abs(x), 0); for (let x = 10; x < w - 10; x++) { if (m[x] !== maps[i][0].dh[x] - maps[i][1].dh[x]) bad++; if (m[x] > 0) seen++; } }); }
    ok("3 every detector's dark map is layer193's with its own Tm9, bit for bit", bad === 0 && seen > 10000, `${seen} answers`);
    ok("3b the faster Tm9 lets go, the less is left of an edge that has stopped", last[0] > last[3] && last[3] > last[4] && last[4] > last[5], last.map((x) => x.toFixed(4)).join(", "));
});
const passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), v = T.VOLT193, fly = { fit: T.fly193(passing, flash, v.fit), held: T.fly193(passing, flash, v.held) };
part("4", () => {
    const at = (walk, hp, want) => { const laid = T.signals193(walk, Z.filters195(K.table197(table, hp))), ms = Number(walk.split(" ")[2]), { a, m, i, r: back } = winner.p; let top = 0, held = 0; for (let j = 5; j < v.W - 5; j++) { const y = laid.Tm9.map((_, k) => { const e = a * laid.Tm9[k][j - 5] + m * laid.Tm2[k][j], g = i * laid.Tm9[k][j + 5]; return (e - back * g) / (1 + e + g); }), t = Math.max(...y); if (t > top) { top = t; const w = y.slice(ms / 5 - 3, ms / 5 + 1); held = w.reduce((s, x) => s + x, 0) / 4 / t; } } return near(K.hold197(walk, table, hp, winner), held, 1e-12) && want(held); };
    ok("4 the HOLD by hand: the last four readings the bar is on, at the place of the largest peak", at("FLASH 4 160", null, (x) => x > 0.5 && x <= 1) && at("FLASH 4 320", 0.25, (x) => x < 1) && at("FLASH 1 40", 1, () => true));
    const h = [null, 1, 0.5, 0.25].map((hp) => K.hold197("FLASH 4 320", table, hp, winner)); ok("4b a faster letting go holds less, and a silent detector has none", h[0] > h[1] && h[1] > h[2] && h[2] > h[3] && K.hold197("FLASH 4 160", table, null, { arr: winner.arr, p: { a: 0, m: 0, i: 0, r: 0 } }) === null, h.map((x) => x.toFixed(3)).join(", "));
});
part("5", () => {
    const plain = K.bars197(table, null, winner), fast = K.bars197(table, 0.25, winner);
    const wide = { times: { 160: [{ hold: -9 }, { hold: 9 }], 320: [{ hold: 0.5 }] } }, loose = { ...r, one: 9 }, a = K.allow197(plain, winner, fly, wide, loose), h = a.holds, held = voltage.inside ?? null;
    ok("5 with no high-pass the score is Part 194's own and ten of its twelve are in", near(a.score, winner.score, 1e-9) && a.inside === 10 && a.word === "ALLOWED" && a.hp === null && fast.hp === 0.25, `${a.score} ${a.inside} ${js(h)} ${held === null ? "" : held}`);
    const on = (times, q = loose) => K.allow197(plain, winner, fly, { times }, q).word === "ALLOWED", one = [{ hold: h[1] }];
    ok("5b the HOLDs must lie in the cells' range and within 0.2 of the one cell", on({ 160: [{ hold: h[0] }], 320: one }) && !on({ 160: [{ hold: h[0] + 1e-9 }, { hold: 9 }], 320: one }) && !on({ 160: [{ hold: h[0] - 1e-9 }, { hold: -9 }], 320: one }) && on({ 160: [{ hold: h[0] }], 320: [{ hold: h[1] - 0.199 }] }, r) && !on({ 160: [{ hold: h[0] }], 320: [{ hold: h[1] - 0.201 }] }, r) && !on({ 160: [{ hold: h[0] }], 320: [{ hold: h[1] + 0.201 }] }, r));
    const bars = (q) => K.allow197(plain, winner, fly, wide, loose, { ...v, ...q }).word; ok("5c the score and the count have Part 193's bars", bars({ fits: 0.4 }) === "NOT ALLOWED" && bars({ inside: 11 }) === "NOT ALLOWED" && bars({}) === "ALLOWED");
    ok("5d a high-pass is put on before it is scored", K.allow197(fast, winner, fly, wide, loose).score !== a.score && K.allow197(fast, winner, fly, wide, loose).holds[1] < h[1]);
});
const say = { appears: read("klapoetke2017FigED4.json").staticPct, ...X.fly171(read("klapoetke2017FigED3.json")) }, arm = (k, three) => ({ row: { arm: k, expo: 0.5, tau: 1.2, growths: 4, speeds: 7, appearing: 0.9, pct: [3, 6, 3, 1], three, joint: 5, ...(/BEND/.test(k) ? { K: 31.62 } : {}) }, alone: { growths: 1.5, speeds: 2.5, appearing: 0.5 }, bare: 4.25, misses: [4, 4, 4], traces: [[1, 9], [2, 8], [3, 7], [4, 6]], curves: say.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], miss: 0.003, without: 0.004, word: "KEPT" } });
const make = (list) => ({ counted: 2, settings: 9, checked: "x", go: { T: 1.75, allowed: [null, "MEASURED", 1, 0.5, 0.25].map((go, i) => ({ go, hp: go, score: 0.5 + i / 10, inside: 10 - i, holds: i === 4 ? [0.5, null] : [0.9, 0.8], word: i < 2 ? "ALLOWED" : "NOT ALLOWED" })) }, arms: Object.fromEntries(r.detectors.flatMap((d, i) => r.stages.map((s, j) => { const k = S.arm173(d.name, s); return [k, arm(k, list[i] + j / 10)]; }))), own: Object.fromEntries(r.detectors.map((d) => [d.name, { target: { expo: 0.4, size: 9, speed: 1.4 }, stand: [0.1, 0.2, 0.3, 0.4].map((x) => ({ early: x, end: x / 2 })) }])) });
part("6", () => {
    const e = (list) => K.enough197(make(list)); ok("6 the slowest at which something is BETTER", e([6, 9, 9, 6, 6, 6]) === "MEASURED" && e([9, 9, 7.2, 9, 9, 9]) === "MEASURED" && e([9, 9, 9, 7.24, 9, 6]) === 1 && e([9, 9, 9, 7.25, 7.1, 6]) === 0.5 && e([9, 9, 9, 9, 9, 7]) === 0.25 && e([9, 9, 9, 9, 9, 9]) === null);
    const a = K.verdict197(make([9, 8, 9, 7.9, 7.1, 7])), b = K.verdict197(make([9, 8, 9, 7.9, 7.8, 7.7])), c = K.verdict197({ ...make([7, 8, 9, 7.9, 7.8, 7.7]), go: { T: 2, allowed: [] } });
    ok("6b the verdict, in the registration's words", /^LETS GO: Tm9 T 1\.75 s; ALLOWED NO HIGH-PASS, MEASURED \(1\.75 s\); BEST T5 TM4 MEASURED PLAIN p 0\.5, decay 1\.2 s: GROWTHS 4\.00 FITS, .*: STANDS, NOT BETTER than 7\.49 \(8\.00\); WHICHEVER THE MIDDLE CELL; FASTER: 1 s 7\.90, 0\.5 s 7\.10, 0\.25 s 7\.00; ENOUGH AT 0\.5 s$/.test(a) && b.endsWith("; NOT ENOUGH AT ANY") && /ALLOWED NONE; BEST/.test(c) && c.endsWith("ENOUGH AT MEASURED (2.00 s)"), a);
    const lines = K.report197(JSON.parse(js(make([9, 8, 9, 7.9, 7.1, 7]))), say, { cells: { Tm9: { T: 1.755, L: 0.2, peak: 9, peakAt: 0.4, after2s: 0.456, rms: 0.1 } } }, { times: { 160: [{ hold: 0.9 }, { hold: 0.5 }, { hold: 0.6 }, { hold: 0.8 }], 320: [{ hold: 0.4 }] } });
    ok("6c the report", lines.length === 2 + 5 + 5 + 6 * 7 + 1 && lines[0] === "Tm9 lets go of a 10 s flash with T 1.75 s (rises with 0.2 s; peak 9 mV at 0.4 s, 46 % of it at 2 s; off the readings by 0.1 mV)" && lines[1] === "T5's HOLD: 160 ms 0.70 (0.50 to 0.90, 4 cells), 320 ms 0.40 (one cell)" && lines[2] === "Tm9 as it was: score 0.50, 10 of 12 held out in, HOLD 0.90 and 0.80: ALLOWED" && lines[3].startsWith("Tm9 MEASURED (1.75 s): score 0.60, 9 of 12") && lines[6] === "Tm9 0.25 s: score 0.90, 6 of 12 held out in, HOLD 0.50 and none: NOT ALLOWED" && lines[7] === "PART 197: 2 cells, 9 settings; x" && lines[54] === `VERDICT: ${a}` && K.report197(make([9, 8, 9, 8, 7, 7]), say, tm, { times: { 160: [{ hold: 0.9 }, { hold: 0.5 }, { hold: 0.6 }], 320: [{ hold: 0.4 }] } })[4].startsWith("T5's HOLD: 160 ms 0.60"), lines[0] + " | " + lines[1]);
});
part("7", () => {
    // Tm4 undershoots, which the fitted shape cannot: its two times come out equal, and its T says nothing. Only Tm9's is used.
    ok("7 the flash of 10 s: four cells off one figure, each fitted close to its readings", Object.keys(tm.cells).join() === "Tm1,Tm2,Tm4,Tm9" && tm.sha256 === "de56822b685d31d89d072366d184be318fccf9bdab504c78683fae9ac52b9c16" && Object.values(tm.cells).every((x) => x.T >= x.L && x.L > 0 && x.readings > 0.6 * x.columns && x.rms < 0.15 * x.peak) && tm.cells.Tm9.T > 5 * tm.cells.Tm9.L && tm.cells.Tm9.rms < 0.05 * tm.cells.Tm9.peak && tm.from === 0.1 && tm.to === 6, js(Object.fromEntries(Object.entries(tm.cells).map(([k, x]) => [k, x.T]))));
    ok("7b T5's HOLD: Part 193's cells and one more, ratios only", js(hold.times["160"].map((x) => x.cell)) === js(passing.cells.map((c) => c.cell).sort((a, b) => a - b)) && hold.times["320"].length === 1 && hold.times["320"][0].cell === 17 && [...hold.times["160"], ...hold.times["320"]].every((x) => x.width === 9 && x.hold <= 1 && x.places > 0 && Object.keys(x).join() === "cell,width,places,hold,peakAt"), `${hold.times["160"].length} cells`);
});
if (fs.existsSync(new URL("./t5LetsGoRun.json", import.meta.url))) part("8", () => {
    const x = read("t5LetsGoRun.json"), names = r.detectors.flatMap((d) => r.stages.map((s) => S.arm173(d.name, s))), again = x.go.allowed.map((g) => ({ go: g.go, ...K.allow197(K.bars197(table, g.go === "MEASURED" ? x.go.T : g.go, winner), winner, fly, hold) }));
    ok("8 the committed run: its Tm9 is the figure's, what is allowed comes out again, its misses are its own curves'", x.registered.includes("Part 197") && x.go.T === tm.cells.Tm9.T && js(again) === js(x.go.allowed) && Object.keys(x.arms).join() === names.join() && names.every((k) => { const a = x.arms[k], g = a.row; return near(S.missSpeeds173(a.curves, say.curves), g.speeds, 1e-9) && near(Math.sqrt((g.growths ** 2 + g.speeds ** 2 + g.appearing ** 2) / 3), g.three, 1e-9) && near(Math.sqrt(g.pct.reduce((s, p, i) => s + (p - say.appears[i]) ** 2, 0) / 4), g.appearing, 1e-9); }), K.verdict197(x).slice(0, 60));
}); else console.log("  --    brain/t5LetsGoRun.json is not there yet (the round has not run)");
const named = ["LETSGO197", "table197", "filters197", "detectors197", "hold197", "bars197", "allow197", "enough197", "verdict197", "report197"];
ok("9 every export of brain/t5LetsGo.mjs is named here", Object.keys(K).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `t5LetsGo-selfcheck: ${fails} FAILED` : "t5LetsGo-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
