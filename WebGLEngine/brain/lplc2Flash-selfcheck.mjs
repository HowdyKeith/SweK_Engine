// WebGLEngine/brain/lplc2Flash-selfcheck.mjs -- the gate of brain/lplc2Flash.mjs (fly Part 191): one motion detector beside a bar that flashes, and the T5 cells it is read against.
// Run: node brain/lplc2Flash-selfcheck.mjs   (Node; exits 1 on any failure)
// SABOTAGED in scratch worktrees (2026-12-31), 53 ways beside four UNBROKEN controls, all 53 red by name, the controls green. Three were let through at first and closed the holes: SHARP with both paths (a brightening edge now has to give it
// nothing), an arm's constant kept when the division is off (invisible in a ratio; the maps are compared now), and the verdict read at the other time (the two times now differ in the made-up run). Two earlier runs count for nothing: one
// looked for another spacing of the word FAIL, and one had red controls (TM1's inputs have a surround that answers a bright edge weakly, so that check is SHARP's alone).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "./lplc2Appearance.mjs";
import * as L from "./lplc2Flash.mjs";
const { FLASH191, NAMES191, dark191, unit191, bars191, rows191, ratios191, fly191, word191, read191, verdict191, report191 } = L;
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8")), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const throws = (fn) => { try { fn(); return false; } catch { return true; } };
/** A section that stops half way is a failure with a name, not a crash. */
const part = (name, fn) => { try { fn(); } catch (e) { ok(`${name} runs to its end`, false, e.message); } };
const table = read("arenz2017T5.json").filters, R = FLASH191;

// 1. what was registered
ok("FLASH191 and NAMES191 are the registration's", R.W === 61 && R.barW === 9 && R.barH === 20.25 && R.stepDeg === 2.25 && R.positions === 13 && R.blankMs === 500 && R.afterMs === 300 && R.times.join() === "160,40" && R.floor === 0.1 && R.powers.join() === "1,2,3" && R.cells === 8
    && NAMES191.length === A.APPEAR189.detectors.length - 1 && !NAMES191.includes("EYE") && NAMES191.filter((n) => A.detector189(n).detector === "THREE").length === 5, NAMES191.join(", "));
// 2. the bars
part("bars", () => {
    const a = bars191(false, 160), b = bars191(true, 40), on = b.filter((x) => x !== null);
    ok("bars191: grey, one place for the flash or thirteen steps of 2.25 degrees to the right, grey", a.length === 960 && a.slice(0, 500).every((x) => x === null) && a.slice(500, 660).every((x) => x === 0) && a.slice(660).every((x) => x === null) && b.length === 500 + 13 * 40 + 300 && on.length === 520 && on[0] === -13.5 && on[40] === -11.25 && on.at(-1) === 13.5);
});
// 3. the dark path and the arms taken off
part("arms", () => {
    const s = (v) => ({ off: Float64Array.of(v, 2), on: Float64Array.of(7, 7) }), sig = { Tm1: s(3), Tm2: s(4), Tm9: s(5) }, d = dark191(sig), nd = dark191(sig, "NO DIVISION"), ng = dark191(sig, "NO GATE"), v = (q) => ["Tm1", "Tm2", "Tm9"].map((k) => [...q[k].off].join()).join("|");
    ok("dark191 empties the bright path, and an arm taken off is Tm9 at nought or Tm2 at one", [d, nd, ng].every((q) => Object.values(q).every((x) => x.on.every((y) => y === 0))) && v(d) === "3,2|4,2|5,2" && v(nd) === "3,2|4,2|0,0" && v(ng) === "3,2|1,1|5,2" && sig.Tm9.off[0] === 5 && throws(() => dark191(sig, "NO SUCH")));
});
// 4. the ratios on made-up rows
part("ratios", () => {
    const W = R.W, mid = 30, row = (o) => { const r = new Float64Array(W); for (const [i, v] of Object.entries(o)) r[i] = v; return r; };
    const moving = [row({ 30: 10 }), row({ 30: 4 }), row({ 30: 0.9 }), row({ 30: -5 })], flash = [row({ 32: 5, 34: 2, 28: 1 }), row({ 32: 3, 34: 0.5, 20: -9 }), row({ 32: 1.0 })], q = ratios191(flash, moving);   // the floor is 1, and a value at it does not count
    ok("ratios191: the peak, the area at that place, the pool over all places by power, and the side", near(q.peak, 0.5) && near(q.area, 8 / 14) && near(q.pool[1], 10 / 14) && near(q.pool[2], 38 / 116) && near(q.pool[3], 160 / 1064) && near(q.side, (8 * 2 + 2 * 4) / 10), JSON.stringify(q));
    const none = ratios191([row({})], moving); ok("ratios191: no answer to the flash is nought with no side; no answer to the passing bar is refused", none.peak === 0 && none.area === 0 && none.pool[1] === 0 && none.side === null && throws(() => ratios191(flash, [row({ 29: 3 })])));
});
// 5. the detectors on real bars
part("detectors", () => {
    const go = (n, moving, sign = 1, cut = null) => rows191(unit191(n, table, R.W, cut), bars191(moving, 40), { sign }), big = (rows) => rows.reduce((t, r) => Math.max(t, ...r.map(Math.abs)), 0);
    const f = go("THREE 0.01", false), m = go("THREE 0.01", true), b = go("THREE 0.01", true, -1), q = ratios191(f, m), tiny = 1e-9 * big(m);
    ok("rows191 starts at the bar's appearance and gives the middle row a ms at a time", f.length === 340 && m.length === 820 && f[0].length === R.W && big(f.slice(0, 1)) < 0.02 * big(f), `${big(f.slice(0, 1)).toExponential(1)} of ${big(f).toExponential(1)}`);
    ok("a bar stepping left gives the mirrored negative of one stepping right", m.every((r, k) => r.every((v, i) => near(v, -b[k][R.W - 1 - i], tiny))));
    ok("THREE answers a flash, on the side motion comes from", q.peak > 0 && q.side > 0, `side ${q.side.toFixed(1)}`);
    ok("SHARP cancels on a flash and answers the bar passing", big(go("SHARP", false)) < 1e-9 * big(go("SHARP", true)) && big(go("SHARP", true)) > 0);
    // by hand: NO DIVISION is the gate times the difference of the two far arms, so it is symmetric about nought and unlike the whole
    const nd = ratios191(go("THREE 0.01", false, 1, "NO DIVISION"), go("THREE 0.01", true, 1, "NO DIVISION")), ng = ratios191(go("THREE 0.01", false, 1, "NO GATE"), go("THREE 0.01", true, 1, "NO GATE"));
    ok("unit191 takes the arm off that it is told to", !near(nd.pool[1], q.pool[1], 1e-3) && !near(ng.pool[1], q.pool[1], 1e-3) && !near(nd.pool[1], ng.pool[1], 1e-3));
    const edge = (n) => { const u = unit191(n, table); let t = 0; for (let k = 0; k < 200; k++) { const at = 10 + Math.floor(k / 5), m = u({ w: R.W, h: R.W, data: Float32Array.from({ length: R.W * R.W }, (_, i) => (i % R.W < at ? 1 : 0.5)) }); if (m) t = m.reduce((a, v) => Math.max(a, Math.abs(v)), t); } return t; };
    ok("a brightening edge gives SHARP nothing: only its dark path is left (the others' inputs have a surround, which answers it weakly)", edge("SHARP") === 0);
    const c4 = go("THREE MIXED 0.0001", false, 1, "NO DIVISION"), c2 = go("THREE MIXED 0.01", false, 1, "NO DIVISION"); ok("without the division the constant is one, whatever the detector's was", big(c4) > 0 && c4.every((x, k) => x.every((v, i) => v === c2[k][i])));
    ok("unit191 uses the detector's own filters and constant", ["THREE MIXED 0.0001", "THREE MIXED 0.01", "THREE RAW 0.001", "THREE CDM 0.001"].map((n) => big(go(n, false))).concat(big(f)).every((v, i, all) => v > 0 && all.every((w, j) => i === j || !near(v, w, 1e-6 * v))));
    ok("unit191 refuses EYE and an arm off a detector of two arms", throws(() => unit191("EYE", table)) && throws(() => unit191("TM9", table, R.W, "NO GATE")) && throws(() => unit191("SHARP", table, R.W, "NO GATE")));
});
// 6. the fly's side and the words
part("words", () => {
    const rows = Array.from({ length: 9 }, (_, i) => ({ peak: 1 + i / 10, area: 2 + i / 10, pool: i < 8 ? { 1: 5 + i, 2: 3 + i, 3: 1 + i } : null })), t5 = { times: { 160: rows, 40: rows.slice(0, 7).map((x) => ({ ...x })) } }, p = fly191(t5, 160, "peak"), q = fly191(t5, 160, "pool", 2);
    ok("fly191: smallest, median, largest and how many; a pool of fewer than eight cells is not given", near(p.lo, 1) && near(p.mid, 1.4) && near(p.hi, 1.8) && p.n === 9 && q.lo === 3 && near(q.mid, 6.5) && q.hi === 10 && q.n === 8 && fly191(t5, 40, "pool") === null && fly191(t5, 40, "area").n === 7 && throws(() => fly191(t5, 80, "peak")) && throws(() => fly191(t5, 160, "nothing")));
    ok("word191: inside, over, under, and not given", word191(1.8, p) === "AS T5" && word191(1, p) === "AS T5" && word191(1.81, p) === "TOO LARGE" && word191(0.99, p) === "TOO SMALL" && word191(1, null) === "NOT GIVEN");
    const mk = (peak, area, pool, side = 2) => ({ peak, area, pool: { 1: pool, 2: pool, 3: pool }, side }), w = (x, ms) => read191(x, t5, ms).word;
    ok("read191: one TOO LARGE carries it, then one TOO SMALL, a pool not given is left out, and the side", w(mk(1.2, 2.2, 6)) === "T5'S OWN" && w(mk(0.1, 2.2, 60)) === "TOO LARGE" && w(mk(1.2, 9, 6)) === "TOO LARGE" && w(mk(9, 2.2, 6)) === "TOO LARGE" && w(mk(1.2, 0.1, 6)) === "TOO SMALL" && w(mk(1.2, 2.2, 99), 40) === "T5'S OWN" && read191(mk(1, 2, 6), t5).leading === true && read191(mk(1, 2, 6, -1), t5).leading === false && read191(mk(1, 2, 6, null), t5).leading === null);
    const run = (list, other) => { let i = 0; return { units: Object.fromEntries(NAMES191.map((n) => { const x = A.detector189(n).detector === "THREE" ? list[i++] : mk(99, 99, 99); return [n, { 160: x, 40: other ?? x }]; })), cut: { "THREE 0.01 NO GATE": { 160: mk(1, 2, 6), 40: mk(1, 2, 6) } } }; }, o = mk(1.2, 2.2, 6), l = mk(1.2, 2.2, 60), z = mk(0, 0, 0);
    ok("verdict191: one of its own is enough, all too large is the detector's fault, else mixed, over the THREEs alone", verdict191(run([l, l, o, l, z]), t5).startsWith("FLASH: THE FLASH IS T5'S;") && verdict191(run([l, l, l, l, l]), t5).startsWith("FLASH: THE DETECTOR'S FAULT;") && verdict191(run([l, l, l, l, z]), t5).startsWith("FLASH: MIXED;") && !verdict191(run([l, l, l, l, z]), t5).includes("SHARP") && verdict191(run([l, l, l, l, l], o), t5).startsWith("FLASH: THE DETECTOR'S FAULT;"));
    const rep = report191(run([l, l, o, l, z]), t5); ok("report191 has every detector and every cut at both times", rep.length === 1 + 2 * (2 + NAMES191.length + 1) && NAMES191.every((n) => rep.filter((x) => x.startsWith(`  ${n}: `)).length === 2));
});
// 7. the fly's file, and the committed run read again
part("files", () => {
    const t5 = read("gruntman2019T5Flash.json"), old = read("gruntman2019T5.json"), peaks = (ms) => old.conditions.find((c) => c.widthDeg === 9 && c.stepMs === ms).perCell;
    ok("the fly's file is off December's recordings and its peaks are December's", JSON.stringify(t5.sha256) === JSON.stringify(old.sha256) && R.times.every((ms) => t5.times[ms].length === 14 && peaks(ms).every((x) => near(t5.times[ms].find((y) => y.cell === x.cell).peak, x.ratio, 1e-4))));
    if (fs.existsSync(path.join(HERE, "lplc2FlashRun.json"))) {
        const run = read("lplc2FlashRun.json"), one = ratios191(rows191(unit191("THREE MIXED 0.0001", table), bars191(false, 40)), rows191(unit191("THREE MIXED 0.0001", table), bars191(true, 40))), was = run.units["THREE MIXED 0.0001"][40];
        ok("the committed run: every detector and cut, its checks held, and one walk again gives its numbers", NAMES191.every((n) => R.times.every((ms) => Number.isFinite(run.units[n][ms].pool[1]))) && Object.keys(run.cut).length === 10 && run.mirror < 1e-6 && run.units.SHARP[160].peak < 1e-6 && near(one.peak, was.peak, 1e-9) && near(one.pool[1], was.pool[1], 1e-9) && near(one.side, was.side, 1e-9));
    } else console.log("  --   brain/lplc2FlashRun.json is not there yet (the round has not run)");
});
console.log(fails ? `lplc2Flash-selfcheck: ${fails} FAILED` : "lplc2Flash-selfcheck: all checks pass"); process.exit(fails ? 1 : 0);
