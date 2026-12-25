// WebGLEngine/tools/ship/headToHead183-selfcheck.mjs -- gate for Round H183 (brain/HEAD_TO_HEAD.md): tools/ship/headToHead183.mjs.
// WHERE THE OPENING SHEET'S EXTRA 9 ms GO. Four arms separate the two costs a pairless sheet pays for self-contact: A contact off, B the
// tree as it stands, C the search left out after the first (searchOnce), D the pair capacity at 16. This gate holds the cells, the arms'
// bind options, the four validity checks and the round's arithmetic; the loops it shares with H135 and H177 are gated there.
// Rows 1-6 touch no GPU (5 runs a cell on stand-in arms); row 7 takes two real steps of a cell of each kind headless and says so when
// there is no device.
// SABOTAGED 2026-12-23 in a scratch worktree beside an unbroken control, 47 ways, 46 red by name:
//   the numbers and the cells: 150 steps become 100, the shares held to 0.5, the sum allowed half, one cost 4x, H181's medians 60%, the small
//     capacity 256, the touching sheets given all four arms, one count only, the two kinds of sheet swapped, H181's medians misremembered (1, 2, 4)
//   what each arm is bound with: A given self-contact, C left searching, D left at the full capacity, the lagged gradient (2, 5, 6b, 7)
//   the loop: the arms not interleaved, the mean taken for the median, the pairs not watched or taken from the last step instead of the largest,
//     the distance from B not measured, the searches read off the host or taken from B's arm, finiteness or the pins not tracked, the arms
//     never freed (5, 5b)
//   the arithmetic: the extra measured against B, the search share measured against D, the shares not held to the bar, a share that is no number
//     read as an answer, the sum compared the wrong way round, a cell with no extra passing the sum, the other sheet not compared, ms a search
//     taken from the saving alone, a verdict given though a check failed (3, 4b)
//   the checks: a software adapter accepted, cells allowed to be short, the probes not held exact, a pair on a pairless sheet allowed, the probes'
//     own steps not compared with B, H181's medians not graded (4)
//   the probes themselves: searchOnce ignored or skipping the iterations alone, taken without the pairs on the device, the searches not counted on
//     the card, the count read from the wrong word, the count word not copied back (6, 6b, 7)
// EQUIVALENT: each arm's state built from the sheet's rest array rather than a copy of it, since createState copies with Float64Array.from.
// Two of the loop's breaks and three of the probes' went 0 red at first: the stand-in arms were all alike (the same cost, pairs, searches and
// step), and nothing held the probe to actually stopping. The arms now differ in each of those and rows 5b, 6 and 6b were added for the rest.
// The control must be run alone: an overlapping run left this worktree's nedoResident.mjs broken and the control red on rows 6b and 7.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead183.mjs";
import * as H35 from "./headToHead135.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d = "") => { console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "  -- " + d : ""}`); if (!c) fails++; };
const J = JSON.stringify, tried = async (f) => { try { return await f(); } catch (e) { return "threw " + e.message; } };
console.log("headToHead183-selfcheck -- where the opening sheet's extra milliseconds go\n");

// 1. the registration's numbers are the library's
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H183, REGISTERED"), j0 = reg.indexOf("\n## ", i0 + 5);
const sec = i0 < 0 ? "" : reg.slice(i0, j0 > 0 ? j0 : undefined);
ok("1 the registration's numbers are the library's: 150 steps, the shares held to 0.6, the sum to 0.25 of the extra, one cost to 2.5x, H181's medians to 30%, the small capacity 16",
   ["150 steps a cell", "at least 0.6", "0.25 * extra", "within 2.5x", "within 30%", "capacity 16", "capacity 2,048"].every((t) => sec.includes(t))
   && J([H.STEPS, H.SHARE, H.ADDS_TOL, H.ONE_COST, H.REPRO, H.SMALL_CAP]) === "[150,0.6,0.25,2.5,0.3,16]"
   && sec.includes("`stats.searches`") && sec.includes("no bar moved"), J([H.STEPS, H.SHARE, H.ADDS_TOL, H.ONE_COST, H.REPRO, H.SMALL_CAP]));

// 2. the cells and what each arm is bound with
ok("2 six cells: the two pairless sheets at 5 and 20 iterations on all four arms, the two touching sheets at 5 on A and B alone; A is the only arm without self-contact, C leaves the search out, D shrinks the capacity",
   J(H.CELLS.map((c) => c.key)) === '["HANG 5","HANG 20","TWIST 5","TWIST 20","DRAPE 5","FOLD 5"]'
   && J(H.CELLS.map((c) => c.arms)) === '[["A","B","C","D"],["A","B","C","D"],["A","B","C","D"],["A","B","C","D"],["A","B"],["A","B"]]'
   && J(H.CELLS.map((c) => c.plain)) === "[true,true,true,true,false,false]"
   && J(H.ARMS.A) === '{"contact":false,"bind":{"dispatch":"direct"}}' && J(H.ARMS.B) === '{"contact":true,"bind":{"devicePairs":true}}'
   && J(H.ARMS.C) === '{"contact":true,"bind":{"devicePairs":true,"searchOnce":true}}' && J(H.ARMS.D) === '{"contact":true,"bind":{"devicePairs":true,"pairCapacity":16}}'
   && J(H.RIG) === '{"HANG 5":[3.449,12.453],"HANG 20":[11.803,23.679],"TWIST 5":[3.238,4.826],"TWIST 20":[11.646,17.313]}', J(H.CELLS.map((c) => c.key)));

// 2b: everything the library offers, so nothing arrives unheld. stepper binds one arm, report prints the rows, the rest are above.
ok("2b the library offers exactly these: the cells, the arms (ALL_ARMS and AB), the pairless and touching sheets (PLAIN, TOUCHING), the counts (COUNTS), H181's medians, the six numbers, and stepper, runCell, checks, sharesOf, partsOf, verdictOf, report and median",
   J(Object.keys(H).sort()) === J(["AB", "ADDS_TOL", "ALL_ARMS", "ARMS", "CELLS", "COUNTS", "ONE_COST", "PLAIN", "REPRO", "RIG", "SHARE", "SMALL_CAP", "STEPS", "TOUCHING", "checks", "median", "partsOf", "report", "runCell", "sharesOf", "stepper", "verdictOf"])
   && J(H.ALL_ARMS) === '["A","B","C","D"]' && J(H.AB) === '["A","B"]' && J(H.PLAIN) === '["HANG","TWIST"]' && J(H.TOUCHING) === '["DRAPE","FOLD"]' && J(H.COUNTS) === "[5,20]"
   && typeof H.stepper === "function" && H.report({ notRun: "no device here" })[0] === "NOT RUN: no device here"
   && H.report({ adapter: "google / swiftshader" })[0].includes("software, measuring nothing")
   && H.report({ adapter: "google / swiftshader", smoke: true, cells: {} })[0].includes("a rehearsal"), J(Object.keys(H).sort()));

// 3, 4: a hand reading exactly on every bar, and each way off it. A and B are H181's own medians, so check 4 is met; C and D sit exactly on
// the shares (search 0.6, capacity 0.4), which also makes the two savings sum to the extra exactly.
const SEARCH_SHARE = 0.6, CAP_SHARE = 0.4, MS_EACH = 10;
const one = (c) => {
    const [A, B] = H.RIG[c.key] || [4, 8], extra = B - A, arms = {}, perStep = (SEARCH_SHARE * extra) / MS_EACH;
    for (const id of c.arms) arms[id] = { steps: H.STEPS, median: id === "A" ? A : id === "B" ? B : B - (id === "C" ? SEARCH_SHARE : CAP_SHARE) * extra,
        maxPairs: c.plain ? 0 : 97, finite: true, pins: true, searches: perStep * H.STEPS, perStep, submissions: H.STEPS, retakes: 0, offB: 0 };
    return { arms };
};
const good = () => ({ adapter: "nvidia / pascal", cells: Object.fromEntries(H.CELLS.map((c) => [c.key, one(c)])) });
const of = (f) => { const r = good(); f(r.cells, r); return H.verdictOf(r); };
const said = (w5, w20, adds = true, agrees = true, cost = true) => `WHERE 5: ${w5}; WHERE 20: ${w20}; ${adds ? "" : "NOT "}ADDS UP; ${agrees ? "" : "NOT "}TWIST AGREES; ${cost ? "" : "NOT "}ONE COST`;
// moves a cell's arm by a factor of its own extra, keeping the others
const mv = (q, id, by) => { const e = q.arms.B.median - q.arms.A.median; q.arms[id].median = q.arms.B.median - by * e; };
const table = [
    ["on every bar: the search share 0.6, the capacity 0.4, the two savings summing to the extra, a search costing 10 ms on either sheet", () => {}, said("SEARCH", "SEARCH")],
    ["the search share a hair under 0.6 at 5", (c) => mv(c["HANG 5"], "C", 0.5999), said("SPLIT", "SEARCH")],
    ["the capacity share over 0.6 at 5 and the search under it, on both sheets", (c) => { for (const k of ["HANG 5", "TWIST 5"]) { mv(c[k], "C", 0.39); mv(c[k], "D", 0.61); } }, said("CAPACITY", "SEARCH")],
    ["both shares over 0.6 at 20, the search the larger", (c) => { mv(c["HANG 20"], "C", 0.7); mv(c["HANG 20"], "D", 0.65); }, said("SEARCH", "SEARCH", false)],
    ["both over 0.6 at 20 with the capacity the larger, on both sheets", (c) => { for (const k of ["HANG 20", "TWIST 20"]) { mv(c[k], "C", 0.65); mv(c[k], "D", 0.7); } }, said("SEARCH", "CAPACITY", false)],
    ["neither share reaches 0.6 at 5", (c) => { mv(c["HANG 5"], "C", 0.5); mv(c["HANG 5"], "D", 0.5); }, said("SPLIT", "SEARCH")],
    ["the two savings sum to 0.8 of the extra, inside the allowance", (c) => mv(c["HANG 5"], "D", 0.2), said("SEARCH", "SEARCH")],
    ["and to 0.7, past it", (c) => mv(c["HANG 5"], "D", 0.1), said("SEARCH", "SEARCH", false)],
    ["and to 1.3, past it the other way", (c) => mv(c["HANG 5"], "D", 0.7), said("CAPACITY", "SEARCH", false, false)],
    ["the other sheet's larger share is the other one", (c) => { mv(c["TWIST 5"], "C", 0.3); mv(c["TWIST 5"], "D", 0.7); }, said("SEARCH", "SEARCH", true, false)],
    ["the other sheet's two shares are equal: not against it", (c) => { mv(c["TWIST 20"], "C", 0.5); mv(c["TWIST 20"], "D", 0.5); }, said("SEARCH", "SEARCH")],
    ["a search costs 2.6x as much on one sheet", (c) => { c["TWIST 5"].arms.B.perStep /= 2.6; }, said("SEARCH", "SEARCH", true, true, false)],
    ["2.4x, inside the allowance", (c) => { c["TWIST 5"].arms.B.perStep /= 2.4; }, said("SEARCH", "SEARCH")],
    ["the searches a step not counted on one sheet", (c) => { c["TWIST 20"].arms.B.perStep = 0; }, said("SEARCH", "SEARCH", true, true, false)],
];
for (const [name, f, want] of table) { const got = of(f); ok(`3 ${name}`, got === want, got === want ? got : `got ${got}, wanted ${want}`); }

const checkRow = (f) => { const r = good(); f(r.cells, r); return H.checks(r).filter((c) => !c.pass).map((c) => c.id).join(",") || "all pass"; };
const cTable = [
    ["every check on a sound reading", () => {}, "all pass"],
    ["a software adapter", (c, r) => { r.adapter = "google / swiftshader"; }, "1"],
    ["a cell short of the run's steps", (c) => { c["FOLD 5"].arms.B.steps = 149; }, "2"],
    ["an arm missing from a cell: check 3 cannot say the probes agree either", (c) => { delete c["HANG 20"].arms.D; }, "2,3"],
    ["a cell missing", (c) => { delete c["TWIST 5"]; }, "2,3,4"],
    ["an arm not finite", (c) => { c["HANG 5"].arms.C.finite = false; }, "2"],
    ["an arm off its pins", (c) => { c["TWIST 20"].arms.A.pins = false; }, "2"],
    ["a median of zero", (c) => { c["DRAPE 5"].arms.B.median = 0; }, "2"],
    ["a pairless sheet that found a pair", (c) => { c["TWIST 5"].arms.B.maxPairs = 1; }, "3"],
    ["a pairless sheet whose probe arm found a pair", (c) => { c["HANG 20"].arms.D.maxPairs = 2; }, "3"],
    ["a touching sheet that found none: not this check's business", (c) => { c["DRAPE 5"].arms.B.maxPairs = 0; }, "all pass"],
    ["the search left out moves a pairless step", (c) => { c["HANG 5"].arms.C.offB = 1e-18; }, "3"],
    ["the small capacity moves a pairless step", (c) => { c["TWIST 20"].arms.D.offB = 1e-18; }, "3"],
    ["an arm 30% off H181's median", (c) => { c["HANG 5"].arms.B.median = 1.3001 * 12.453; }, "4"],
    ["an arm 30% off, the other way", (c) => { c["TWIST 20"].arms.A.median = 0.6999 * 11.646; }, "4"],
    ["29.9% off, inside the allowance", (c) => { c["HANG 20"].arms.A.median = 1.299 * 11.803; }, "all pass"],
    ["a cell H181 timed left out of the run altogether", (c) => { delete c["HANG 5"]; }, "2,3,4"],
];
for (const [name, f, want] of cTable) { const got = checkRow(f); ok(`4 ${name}`, got === want, got === want ? got : `got ${got}, wanted ${want}`); }
ok("4b a reading that fails a check gets no verdict; a cell with no extra time to explain is read as nothing rather than as an answer; and a cell where every arm took the same time, so there is nothing to explain and nothing explained, does not read as adding up",
   H.verdictOf({ adapter: "google / swiftshader", cells: good().cells }) === "NOT WEIGHED" && H.verdictOf({ adapter: "nvidia / pascal", cells: {} }) === "NOT WEIGHED"
   && (() => { const r = good(); for (const k of ["HANG 20", "TWIST 20"]) r.cells[k].arms.A.median = r.cells[k].arms.B.median; const p = H.partsOf(r); return p.where[20] === "NOT READ" && p.where[5] === "SEARCH" && !p.addsUp[20] && !p.agrees[20] && p.oneCost[20]; })()
   && (() => { const r = good(); for (const k of ["HANG 5", "HANG 20"]) for (const id of ["B", "C", "D"]) r.cells[k].arms[id].median = r.cells[k].arms.A.median; const p = H.partsOf(r); return !p.addsUp[5] && !p.addsUp[20]; })()
   , H.verdictOf({ adapter: "nvidia / pascal", cells: {} }));

// 5. runCell drives the arms in turn, one step each with the first rotating, and reads each arm's own numbers back.
//    The stand-in arms differ on purpose: each moves the sheet by its own amount, costs its own time (its third step dear), carries its own
//    pair count and counts two searches a step. So the loop's order, its medians, its pair counts and its distances from B are all visible.
const COST = { A: 2, B: 7, C: 5, D: 4 }, DRIFT = { A: 0, B: 0, C: 0, D: 3e-4 }, PAIRS = { A: 0, B: 11, C: 11, D: 5 }, FOUND = { A: 0, B: 2, C: 1, D: 3 }, DEAR = 90, PEAK = 2;
function stand(bad = null) {
    const seen = [], log = [];
    let clock = 0;
    return {
        seen, log, now: () => clock,
        bind(model, graph, o) {
            const id = o.dispatch === "direct" ? "A" : o.searchOnce ? "C" : o.pairCapacity ? "D" : "B";
            const e = { id, o, steps: [], gone: 0, stats: { submissions: 0, halts: 0, detections: 0, pairs: 0, retakes: 0, searches: 0 } };
            seen.push(e);
            return { stats: e.stats, destroy() { e.gone++; },
                async step(s, ctx, { iterations }) {
                    e.steps.push(iterations); e.stats.submissions++; e.stats.searches += FOUND[id]; log.push(id);
                    e.stats.pairs = PAIRS[id] * (e.steps.length === PEAK ? 2 : 1);   // a peak in the middle, so the largest count is not the last
                    clock += COST[id] + (e.steps.length === 3 ? DEAR : 0);
                    const off = bad && bad.id === id && e.steps.length === 2;
                    for (let q = 0; q < s.positions.length; q++) s.positions[q] += 1e-5 + DRIFT[id];
                    if (off && bad.what === "finite") s.positions[s.positions.length - 1] = NaN;
                    let r = 0;
                    for (let q = 0; q < model.n; q++) if (model.pinned[q]) { for (let c = 0; c < 3; c++) s.positions[3 * q + c] = ctx.pinTargets[3 * r + c] + (off && bad.what === "pins" ? 1e-9 : 0); r++; }
                    return { positions: s.positions };
                } };
        },
    };
}
{
    const a = stand(), out = await H.runCell(H.CELLS[0], { networks: { tiled: null }, residents: { tiled: a } }, { steps: 4, now: a.now });
    const ids = Object.keys(out.arms), binds = a.seen.map((e) => J(e.o)), each = (id) => out.arms[id];
    const wantMs = (id) => H.median([COST[id], COST[id], COST[id] + DEAR, COST[id]]);
    ok("5 a cell runs each arm from rest on its own state, one step each in turn with the first rotating, and reports every arm's own median time, largest pair count (not its last), count of searches and largest distance from B",
       J(ids) === '["A","B","C","D"]' && a.seen.length === 4 && a.seen.every((e) => e.steps.length === 4 && e.steps.every((k) => k === 5) && e.gone === 1)
       && a.log.join("") === "ABCDBCDACDABDABC"
       && binds[0] === J({ gradient: LAB_GRADIENT, dispatch: "direct" }) && binds[1] === J({ gradient: LAB_GRADIENT, selfContact: H35.sceneFor("HANG").contact, devicePairs: true })
       && binds[2].includes('"searchOnce":true') && binds[3].includes('"pairCapacity":16')
       && ids.every((id) => each(id).steps === 4 && each(id).finite && each(id).pins && each(id).searches === 4 * FOUND[id] && each(id).perStep === FOUND[id] && each(id).median === wantMs(id) && each(id).maxPairs === 2 * PAIRS[id])
       && ["A", "B", "C"].every((id) => each(id).offB === 0) && Math.abs(each("D").offB - 4 * DRIFT.D) < 1e-12,
       `order ${a.log.join("")}, searches ${J(ids.map((id) => each(id).searches))}, medians ${J(ids.map((id) => each(id).median))}, pairs ${J(ids.map((id) => each(id).maxPairs))}, off B ${J(ids.map((id) => each(id).offB))}`);
}
for (const what of ["finite", "pins"]) {
    const a = stand({ id: "C", what }), out = await H.runCell(H.CELLS[1], { networks: { tiled: null }, residents: { tiled: a } }, { steps: 4, now: a.now });
    ok(`5b an arm that goes ${what === "finite" ? "not finite" : "off its pins"} at one step is reported so, and the others are not`,
       out.arms.C[what] === false && ["A", "B", "D"].every((id) => out.arms[id].finite && out.arms[id].pins),
       J(Object.fromEntries(Object.keys(out.arms).map((id) => [id, [out.arms[id].finite, out.arms[id].pins]]))));
}

// 7. two real steps of a cell of each kind, where there is a GPU
const skip = headlessGpuSkipReason();
if (skip) ok("7 SKIPPED (no headless WebGPU here): two steps of a pairless and a touching cell, the probes bit-identical to B", true, skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), dev = await adapter.requestDevice();
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const T = makeNedoGpuTiled(dev, o), parts = { networks: { tiled: (i, p, g) => T.forward(i, p, g) }, residents: { tiled: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }) } };
    const R = parts.residents.tiled, SD = H35.sceneFor("DRAPE");
    const refuse = await tried(async () => R.bind(SD.model, SD.graph, { gradient: LAB_GRADIENT, searchOnce: true }));
    const refuse2 = await tried(async () => R.bind(SD.model, SD.graph, { gradient: LAB_GRADIENT, selfContact: SD.contact, searchOnce: true }));
    ok("6 the device step takes the search-once probe only where it finds its own pairs: with no self-contact at all, and with self-contact but the pairs left to the host, it refuses",
       typeof refuse === "string" && refuse.includes("searchOnce needs devicePairs") && typeof refuse2 === "string" && refuse2.includes("searchOnce needs devicePairs"), `${refuse} | ${refuse2}`);
    // 6b: the probe must really stop searching. A sheet at rest refreshes nothing for a while (measured here: DRAPE searched once in its first
    // eight steps), so the tree's arm is stepped until it searches a second time and the probe is then given exactly as many steps. If the cap
    // is reached the row says so and fails rather than pass on a sheet that never searched.
    {
        const SH = H35.sceneFor("HANG"), mk = (o) => R.bind(SH.model, SH.graph, { gradient: LAB_GRADIENT, selfContact: SH.contact, devicePairs: true, ...o });
        const bs = mk({}), cs = mk({ searchOnce: true }), fresh = () => createState(Float64Array.from(SH.sc.rest), new Float64Array(3 * SH.model.n));
        const sb = fresh(), scs = fresh(), CAP = 30;
        let k = 0;
        for (; k < CAP && bs.stats.searches < 2; k++) await bs.step(sb, H35.ctxAt(SH, sb.positions, k), { iterations: 5 });
        for (let q = 0; q < k; q++) await cs.step(scs, H35.ctxAt(SH, scs.positions, q), { iterations: 5 });
        ok("6b the search-once probe really stops searching: the tree's arm is stepped until it searches a second time, and the probe takes as many steps on the one search its load forced",
           k < CAP && bs.stats.searches >= 2 && cs.stats.searches <= 1, `${k} steps: tree ${bs.stats.searches} searches, probe ${cs.stats.searches}`);
        for (const x of [bs, cs]) x.destroy();
    }
    const plain = await H.runCell(H.CELLS[0], parts, { steps: 2 }), touch = await H.runCell(H.CELLS[4], parts, { steps: 2 });
    const pa = plain.arms, ta = touch.arms;
    ok("7 on a headless GPU: two steps of each kind of cell. The pairless sheet finds no pair on any arm and its probe arms end where B does to the last bit; the touching sheet's arms run and stay finite",
       ["A", "B", "C", "D"].every((id) => pa[id].steps === 2 && pa[id].finite && pa[id].pins && pa[id].maxPairs === 0) && pa.C.offB === 0 && pa.D.offB === 0
       && pa.B.searches > 0 && ["A", "B"].every((id) => ta[id].steps === 2 && ta[id].finite && ta[id].pins),
       `pairless C ${pa.C.offB} D ${pa.D.offB} m, searches ${pa.B.searches}, pairs ${pa.B.maxPairs}; touching pairs ${ta.B.maxPairs}`);
    for (const s of [parts.residents.tiled, T]) s.destroy();
    inst.destroy && inst.destroy();
}

console.log(fails ? `\nheadToHead183-selfcheck: ${fails} FAILED` : "\nheadToHead183-selfcheck: all checks pass");
if (!skip) exitCleanly(fails ? 1 : 0);
process.exit(fails ? 1 : 0);
