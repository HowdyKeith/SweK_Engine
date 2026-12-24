// WebGLEngine/tools/ship/headToHead189-selfcheck.mjs -- the gate for Round H189 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead189.mjs).
// Opens no device: the registration's numbers, a whole cell run on a stand-in card whose clock drops after a while of gaps, the bins, and every
// bar with a reading on each side. The arm itself is H185's and is held by headToHead185-selfcheck.mjs.
// SABOTAGED 2026-12-23 in scratch worktrees beside an unbroken control, 47 ways, 47 red by name: the runs' lengths, the pairs and their order (1, 1c),
// the longer clock line (2), settling left out or read (3c), the bins, the nearest reading and what is kept (4 to 4c), every check loosened (5b to 5f),
// every part's sign, bar or runs changed (5g to 5j), a verdict after a failed check, a software card quoted (6). Two went unseen at first -- a bin with
// two readings, refused for its steps instead (now 4b), and unread runs counted, which carried no product to count (now 5h) -- and are red since.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead189.mjs";
import * as H35 from "./headToHead135.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), J = JSON.stringify;
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };

// ---- 1: the registration
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = MD.slice(MD.indexOf("## Round H189, REGISTERED")).split("\n## ")[0], has = (...l) => l.every((t) => sec.includes(t));
ok("1 the registration's numbers are the library's", has("after 10 s of settling", "one **BUSY** (30 s", "three pairs of **GAP30** (30 ms spun before each step) for 90 s", "one **LAB** (the lab's per-iteration path before each step) for 90 s", "A bin is five seconds", "at least 3 stamped steps", "at least 3 readings", "at least 1.5 x the median", "at least 100 readings", "ends step 100", "at least half of the 18", "at least 90% have", "within 15% of their cell's BUSY median", "fewer than 10 slow bins", "90 s if none", "at most 15 s", "by at most 3", "at most 1 s away")
   && H.SETTLE_S === 10 && J(H.RUN_S) === J({ BUSY: 30, GAP30: 90, GAP30Q: 90, LAB: 90 }) && H.PAIRS === 3 && H.BIN_S === 5 && H.MIN_IN_BIN === 3 && H.SLOW === 1.5 && H.MIN_READS === 100 && H.SAME_AT === 100 && H.DROPS === 0.5 && H.MOST === 0.9 && H.WITHIN === 0.15 && H.MIN_SLOW === 10 && H.FIRST_WITHIN_S === 15 && H.COUNT_WITHIN === 3 && H.NEAR_S === 1);
ok("1b the cells and the parts are the registration's", J(H.CELLS.map((c) => c.key)) === J(["HANG 5", "HANG 20", "TWIST 20"]) && H.CELLS.every((c) => sec.includes(c.key)) && H.PARTS.length === 3 && H.PARTS.every((p) => sec.includes(`**${p}:**`)));
const order = [0, 1, 2].map((i) => H.runsOf(i).map((x) => x.id));
ok("1c every cell runs BUSY, three pairs and LAB; the first of a pair swaps from pair to pair and cell to cell", order.every((l) => l.length === 8 && l[0] === "BUSY" && l[7] === "LAB" && new Set(l).size === 8 && [1, 3, 5].every((k) => l[k].slice(-1) === l[k + 1].slice(-1))) && J([order[0][1], order[0][3], order[0][5]]) === J(["READ 1", "UNREAD 2", "READ 3"]) && J([order[1][1], order[1][3], order[1][5]]) === J(["UNREAD 1", "READ 2", "UNREAD 3"]) && J(order[2]) === J(order[0])
   && H.runsOf(0).every((x) => x.mix === ({ B: "BUSY", L: "LAB", R: "GAP30", U: "GAP30Q" })[x.id[0]]));

// ---- 2: the longer clock line
ok("2 seven fields are read, a driver without the last two is refused, and an unreadable draw is no number", J(H.parseMore("1607, 5005, P2, 61, 98, 0x0000000000000004, 151.20\n")) === J({ sm: 1607, mem: 5005, pstate: "P2", temp: 61, util: 98, why: "0x0000000000000004", watts: 151.2 }) && H.parseMore("1607, 5005, P2, 61, 98") === null && H.parseMore("") === null && H.parseMore('Field "x" is not a valid field to query.') === null && H.parseMore("[N/A], 1, P0, 1, 1, 0x1, 5") === null && H.parseMore("1607, 5005, P2, 61, 98, 0x4, [N/A]").watts === null
   && H.READ_MORE[0] === "--query-gpu=clocks.sm,clocks.mem,pstate,temperature.gpu,utilization.gpu,clocks_throttle_reasons.active,power.draw");

// ---- 3: a cell on a stand-in card: a pass takes 5,400 / MHz ms; after dropAt seconds of gaps the clock falls from 1800 to 600, and comes back with work
const PINS = H35.sceneFor("HANG").sc.pins;
function bench({ dropAt = 1, blind = false, bad = false } = {}) {
    let T = 0, last = 0, gapped = 0; const log = { binds: 0, open: 0, reads: 0 }, clock = () => (gapped > dropAt * 1000 ? 600 : 1800);
    const bind = () => { const ns = []; log.binds++; log.open++; return { load() {}, destroy() { log.open--; }, readStamps: async () => ns, async step(s, ctx) {
        const idle = T - last; if (idle > 8) gapped += idle; else gapped = 0;
        const pass = 5400 / clock(); T += pass + 1; last = T; ns.push(pass * 1e6); const x = Float64Array.from(s.positions); x[0] += 1e-6; if (bad && ns.length === 7) x[5] = NaN;
        PINS.forEach((v, r) => { for (let q = 0; q < 3; q++) x[3 * v + q] = ctx.pinTargets[3 * r + q]; }); s.velocity = x.map((p, i) => (p - s.positions[i]) * 300); s.positions = x; } }; };
    const n3 = (i) => ({ update: new Float64Array(i.gradient.length), logScale: Array.from(i.logScale), rawGradient: i.gradient });
    return { log, parts: { stampable: true, networks: { tiled: async (i) => { T += 2; return n3(i); } }, residents: { new: { bind }, old: null } },
             io: { now: () => (T += 0.001), sleep: async (ms) => { T += ms; }, read: async () => { log.reads++; return blind ? null : { sm: clock(), mem: 5000, pstate: clock() > 1000 ? "P0" : "P8", temp: 60, util: 90, why: "0x1", watts: 50 }; } } };
}
const b = bench({ dropAt: 6 }), said = [], out = await H.runCell(0, b.parts, b.io, { settle: 1, pairs: 1, seconds: 15, sameAt: 10, say: (m) => said.push(m) });
ok("3 a cell's runs come back in order, each settled first, every bind released", J(Object.keys(out)) === J(["BUSY", "READ 1", "UNREAD 1", "LAB"]) && said.length === 4 && b.log.open === 0 && Object.values(out).every((d) => d.seconds >= 15 && d.bins.length === 3 && d.finite && d.pins && d.steps > 50));
ok("3b the gapped runs are the gapped ones, and only the read ones ask the clock", out.BUSY.gap < 0.1 && Math.abs(out["READ 1"].gap - 30) < 0.1 && Math.abs(out["UNREAD 1"].gap - 30) < 0.1 && out.LAB.gap >= 10 && out["READ 1"].reads >= 29 && out["READ 1"].reads <= 31 && out["UNREAD 1"].reads === 0 && out.LAB.reads >= 25 && out.BUSY.reads >= 29);
const settled = await (async () => { const x = bench({ dropAt: 6 }); await H.runCell(0, x.parts, x.io, { settle: 0, pairs: 1, seconds: 5, sameAt: 10 }); const y = bench({ dropAt: 6 }); await H.runCell(0, y.parts, y.io, { settle: 2, pairs: 1, seconds: 5, sameAt: 10 }); return [x.log.binds, y.log.binds]; })();
ok("3c the settling is a run of its own, and asks nothing of the clock", settled[1] - settled[0] >= 4 && b.log.reads === ["BUSY", "READ 1", "LAB"].reduce((n, id) => n + out[id].reads, 0), J(settled));
const R3 = { cells: { "HANG 5": out } }, base3 = H.baseOf(R3, H.CELLS[0]);
ok("3d the stand-in's drop is found at the bin it came in, read or not, and never back to back", base3.pass === 3 && Math.abs(base3.product - 5400) < 1e-6 && H.firstSlow(out["READ 1"], base3) === 5 && H.firstSlow(out["UNREAD 1"], base3) === 5 && H.firstSlow(out.BUSY, base3) === null, J([out["READ 1"].bins.map((x) => x.pass), out["READ 1"].bins.map((x) => x.sm)]));
ok("3e a bin the clock moved in keeps its product, step by step", out["READ 1"].bins.every((x) => Math.abs(x.product / 5400 - 1) < 0.01) && out["UNREAD 1"].bins.every((x) => x.product === null && x.pass !== null));
const broken = bench({ bad: true }), hurt = await H.runCell(0, broken.parts, broken.io, { settle: 0, pairs: 1, seconds: 2, sameAt: 3 }), dark = bench({ blind: true }), unlit = await H.runCell(0, dark.parts, dark.io, { settle: 0, pairs: 1, seconds: 5, sameAt: 3 });
ok("3f a broken step is noticed, a clock that stops answering leaves no product, and the runs end the same step alike", Object.values(hurt).every((d) => !d.finite) && unlit.BUSY.reads === 0 && unlit.BUSY.bins[0].product === null && unlit.BUSY.bins[0].pass === 3 && Object.values(out).every((d) => d.same && H35.maxDiff(d.same, out.BUSY.same) === 0));

// ---- 4: the bins by hand
const hand = { mix: "GAP30", seconds: 10, episodes: 1, finite: true, pins: true, same: null, gaps: [30, 30], samples: [0, 1, 2, 3, 4, 5, 6, 7].map((at) => ({ at, ms: 9, gpu: at === 1 ? null : at < 3 ? 3 : 9 })), reads: [[0.2, 1800], [2.2, 1800], [3.1, 600], [4.2, 600], [5.1, 600], [9.9, 1700]].map(([at, sm]) => ({ at, sm, mem: 5000 + sm, pstate: "P" + (sm > 1000 ? 0 : 8), temp: 60, util: 5, why: "0x1", watts: 40 })) }, dh = H.digest(hand, 10);
ok("4 medians per bin over stamped steps, each step against its nearest reading, at most a second away", J(dh.bins[0]) === J({ from: 0, steps: 4, reads: 4, pass: 6, sm: 1200, mem: 6200, pstates: ["P0", "P8"], product: 5400 }) && dh.bins[1].steps === 3 && dh.bins[1].pass === 9 && dh.bins[1].reads === 2 && dh.bins[1].product === null, J(dh.bins));
const far = H.digest({ ...hand, reads: [0.1, 0.2, 0.3].map((at) => ({ ...hand.reads[0], at })) }, 5), two = H.digest({ ...hand, samples: hand.samples.slice(0, 3) }, 5);
const sparse = H.digest({ ...hand, samples: [0, 0.4, 0.8, 1.2].map((at) => ({ at, ms: 4, gpu: 3 })), reads: [0.2, 0.9].map((at) => ({ ...hand.reads[0], at })) }, 5);
ok("4b a step with no reading near it is not counted, two steps are not a bin, and two readings are no clock", sparse.bins[0].pass === 3 && sparse.bins[0].reads === 2 && sparse.bins[0].product === null && far.bins[0].product === null && far.bins[0].pass === 6 && two.bins[0].steps === 2 && two.bins[0].pass === null && two.bins[0].product === null);
ok("4c every stamped step and every reading is kept", J(dh.raw.at) === J([0, 2, 3, 4, 5, 6, 7]) && J(dh.raw.pass) === J([3, 3, 9, 9, 9, 9, 9]) && dh.raw.read.length === 6 && J(dh.raw.read[2]) === J([3.1, 600, 5600, "P8", 60, 5, "0x1", 40]) && dh.steps === 8);

// ---- 5: the checks and the parts, each bar from both sides
const same = Float64Array.from([1, 2, 3]), bin = (pass, sm, product = sm === null ? null : pass * sm) => ({ steps: 50, reads: sm === null ? 0 : 10, pass, sm, product });
// a run of n bins that goes from fast to slow at bin `at`
const D = (n, at, read, k = 1) => ({ seconds: 5 * n, finite: true, pins: true, reads: read ? 170 : 0, same, steps: 900, bins: Array.from({ length: n }, (_, i) => ({ from: 5 * i, ...(i < at ? bin(3 * k, read ? 1800 / k : null) : bin(9 * k, read ? 600 / k : null)) })) });
const reading = (edit = () => {}) => {
    const cells = Object.fromEntries(H.CELLS.map((c, i) => [c.key, { BUSY: D(6, 6, true), "READ 1": D(18, 3, true), "UNREAD 1": D(18, 4, false), "READ 2": D(18, 4, true), "UNREAD 2": D(18, 3, false), "READ 3": D(18, 5, true), "UNREAD 3": D(18, 5, false), LAB: D(18, 1, true) }]));
    const r = { adapter: "nvidia / pascal", clock: true, cells }; edit(r, (f) => H.CELLS.forEach((c, i) => f(cells[c.key], i))); return r;
};
const part = (p, edit) => H.partsOf(reading(edit))[p], pass = (id, edit) => H.checks(reading(edit)).find((c) => c.id === id).pass, [DROP, CLOCK, READS] = H.PARTS;
ok("5 the whole story reads YES on every part, and as a verdict", Object.values(H.partsOf(reading())).every((v) => v === true) && H.verdictOf(reading()) === H.PARTS.join("; ") && H.checks(reading()).every((c) => c.pass) && H.checks(reading()).length === 5);
ok("5b check 1: a software card or no clock fails", !pass(1, (r) => { r.adapter = "google / swiftshader"; }) && !pass(1, (r) => { r.clock = false; }) && pass(1));
ok("5c check 2: a short, missing, broken or slipped run fails, whichever it is", [["seconds", 89.9], ["finite", false], ["pins", false], ["bins", []]].every(([k, v]) => ["READ 2", "UNREAD 3", "LAB"].every((id) => !pass(2, (r) => { r.cells["HANG 20"][id][k] = v; }))) && !pass(2, (r) => { r.cells["HANG 5"].BUSY.seconds = 29; }) && !pass(2, (r) => { delete r.cells["TWIST 20"]; }) && !pass(2, (r) => { delete r.cells["HANG 5"].LAB; }) && pass(2));
ok("5d check 3: one run ending elsewhere, or BUSY with no end to compare, fails", !pass(3, (r) => { r.cells["HANG 5"]["UNREAD 1"].same = Float64Array.from([1, 2, 3 + 1e-12]); }) && !pass(3, (r) => { r.cells["HANG 5"].LAB.same = null; }) && !pass(3, (r) => { r.cells["HANG 5"].BUSY.same = null; }) && pass(3));
ok("5e check 4: 99 readings are too few in a read run, and an unread run needs none", !pass(4, (r) => { r.cells["HANG 5"]["READ 3"].reads = 99; }) && !pass(4, (r) => { r.cells["TWIST 20"].LAB.reads = 99; }) && pass(4, (r) => { r.cells["HANG 5"]["READ 3"].reads = 100; r.cells["HANG 5"].BUSY.reads = 59; }));
ok("5f check 5: one BUSY bin 16% off its cell's median fails, either way, and so does a BUSY with no product", !pass(5, (r) => { r.cells["HANG 5"].BUSY.bins[2].product = 5400 * 1.16; }) && !pass(5, (r) => { r.cells["HANG 5"].BUSY.bins[2].product = 5400 * 0.84; }) && pass(5, (r) => { r.cells["HANG 5"].BUSY.bins[2].product = 5400 * 1.14; }) && !pass(5, (r) => { r.cells["HANG 5"].BUSY.bins.forEach((x) => { x.product = null; }); }));
const never = (k) => (r, each) => { let n = 0; each((c) => ["READ 1", "UNREAD 1", "READ 2", "UNREAD 2", "READ 3", "UNREAD 3"].forEach((id) => { if (n++ < k) c[id].bins.forEach((x) => { x.pass = 3; }); })); };
ok("5g THE DROP COMES BACK: 9 runs of 18, by a bin at 1.5 x BUSY's pass", part(DROP, never(9)) === true && part(DROP, never(10)) === false && part(DROP, (r, each) => each((c) => Object.values(c).forEach((d) => d.bins.forEach((x) => { if (x.pass === 9) x.pass = 4.45; })))) === false && part(DROP, (r, each) => each((c) => Object.values(c).forEach((d) => d.bins.forEach((x) => { if (x.pass === 9) x.pass = 4.5; })))) === true);
ok("5h the clock's bins are the read runs' and LAB's, never BUSY's or the unread's", (() => { const t = H.tally(reading()); return t.counted === 3 * 4 * 18 && t.slowCounted === 3 * (15 + 14 + 13 + 17) && t.within === t.counted && t.firsts.read.length === 9 && t.firsts.unread.length === 9 && t.drops.read === 9 && t.drops.unread === 9 && H.tally(reading((r) => { r.cells["HANG 5"]["UNREAD 1"].bins.forEach((x) => { x.product = 1; }); })).counted === 216; })(), J(H.tally(reading()).counted));
const off = (n, k) => (r, each) => { let i = 0; each((c) => ["READ 1", "LAB", "READ 2", "READ 3"].forEach((id) => c[id].bins.forEach((x) => { if (i++ < n) x.product *= k; }))); };
ok("5i THE CLOCK EXPLAINS IT: nine bins in ten within 15% either way, and not asked with nine slow ones", part(CLOCK, off(21, 1.2)) === true && part(CLOCK, off(22, 1.2)) === false && part(CLOCK, off(22, 0.8)) === false && part(CLOCK, off(216, 1.14)) === true && part(CLOCK, (r, each) => { let n = 0; each((c) => Object.values(c).forEach((d) => d.bins.forEach((x) => { if (x.pass === 9 && x.product !== null && ++n > 9) x.pass = 3; }))); }) === "NOT ASKED" && part(CLOCK, (r, each) => { let n = 0; each((c) => Object.values(c).forEach((d) => d.bins.forEach((x) => { if (x.pass === 9 && x.product !== null && ++n > 10) x.pass = 3; }))); }) === true);
const unread = (at) => (r, each) => each((c) => [1, 2, 3].forEach((k) => { c[`UNREAD ${k}`] = D(18, at, false); })), lose = (n) => (r, each) => { let i = 0; each((c) => [1, 2, 3].forEach((k) => { if (i++ < n) c[`UNREAD ${k}`] = D(18, 18, false); })); };
ok("5j READING DOES NOT BRING IT ON: medians 15 s apart pass and 20 s do not, either way; three fewer drops pass and four do not", part(READS, unread(7)) === true && part(READS, unread(8)) === false && part(READS, unread(1)) === true && part(READS, unread(0)) === false && part(READS, lose(3)) === true && part(READS, lose(4)) === false && H.tally(reading(unread(18))).firsts.unread.every((v) => v === 90));

// ---- 6: what is printed
const text = H.report(reading()).join("\n"), soft = reading((r) => { r.adapter = "google / swiftshader"; });
ok("6 a failed check gives no verdict, a missing answer is said, and a software card prints nothing it could be quoted on", H.verdictOf(reading((r) => { r.cells["HANG 5"].BUSY.finite = false; })) === "NOT WEIGHED" && H.verdictOf(reading(never(18))).startsWith("NOT THE DROP COMES BACK; ") && text.includes("VERDICT: " + H.PARTS.join("; ")) && text.includes("check 5 ok") && text.includes("slow from 15 s") && text.includes("dropped: 9 of 9 read, 9 of 9 unread") && H.report(soft).length === 1 && H.report(soft)[0].includes("measuring nothing") && H.report({ ...soft, smoke: true }).at(-1) === "VERDICT: none (a rehearsal)" && H.report({ notRun: "no device" })[0] === "NOT RUN: no device");
ok("6b a cell never run is left out of the report", !H.report(reading((r) => { delete r.cells["TWIST 20"]; })).join("\n").includes("TWIST 20: back"));

console.log(fails ? `FAILED: ${fails}` : "all checks pass"); process.exit(fails ? 1 : 0);
