// WebGLEngine/tools/ship/headToHead192-selfcheck.mjs -- the gate for Round H192 (brain/HEAD_TO_HEAD.md): one command buffer for a whole batch of
// cloth steps (nedoResident's chain.oneBuffer), against five, and what a command buffer that does nothing costs. The witness is TOGETHER, the five
// buffers the lab sends today: ONEBUF must end every step where it does, bit for bit, while recording a quarter as many buffers.
// SABOTAGE LOG (2026-12-24, in scratch worktrees, each beside an unbroken control; 25 breaks, all 25 red BY NAME -- the row that caught each is named):
//   the one-buffer path in nedoResident (7): only the batch's first step in it (3); the steps written back to front (3); every step writing to slot 0 (3); no step
//     forming its own start (3); the buffer written ahead taken whatever batch it was for (3e); the buffer not counted (3b); one buffer a batch allowed without one
//     submission (3c); the unreachable dispatch guard put back (3c).
//   the harness (1): a step's buffers counted but not a batch's (3f).
//   the round's library (17): the empty cost without its pass (2c), as a mean (2d), timed once (2c, 2d); writing counting the submission (2, 6c); the chances to use
//     what was written ahead the same for every arm (2b, 4, 6, 6c); the buffer counts compared the other way (4, 6, 6c) and a quarter read as four times (4g); the
//     cheaper line moved until anything passes (1, 5, 5b, 6, 6c); the no-slower line as loose as a tenth (1, 5c); the busy share asked of four cells (5d); real time
//     asked of every cell (5e); the verdict never saying NOT (6, 6c) and no longer stopping at a failed check (6b); the start the card formed left out of check 3
//     (4d); the empty reading left out of the report (6c); the arms in another order (1c, 2b).
// THREE WENT 0 RED AT FIRST, which is a finding about these rows and not a pass. (a) The buffer written ahead taken whatever batch it was for: every batch in the
//   first draft had the same shape, so the key never had to tell them apart -- row 3e now sends a second batch at another iteration count. (b) A step's buffers
//   counted but not a batch's: nothing read the count through the harness -- row 3f now runs one cell and reads all four arms' counts. (c) The busy share asked of
//   four cells instead of five: the draft broke three cells and seven, neither of which is the side of the line that tells four from five -- row 5d now breaks
//   exactly three, leaving four.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead192.mjs";
import * as H190 from "./headToHead190.mjs";
import * as H35 from "./headToHead135.mjs";
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), text = (p) => fs.readFileSync(path.join(ENG, p), "utf8"), J = JSON.stringify;
let fails = 0; const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"} ${name}${detail ? "  -- " + detail : ""}`); };
console.log("H192: one command buffer for a whole batch");

// ---- 1: the registration
{ const doc = text("brain/HEAD_TO_HEAD.md"), at = doc.indexOf("## Round H192, REGISTERED"), reg = doc.slice(at, at + 9000);
  ok("1 the code runs the registered round: its four arms, its bars and the 300 empties",
     at > 0 && [/at most \*\*0\.8\*\* of TOGETHER's in at least 5 of the 7 cells/, /at most \*\*1\.02\*\* of TOGETHER's in every cell/, /at least \*\*0\.8\*\* in at least 5 cells/, /at most 16\.7 ms for its batch of five under ONEBUF/, /over 300 goes/, /at most a quarter/].every((re) => re.test(reg))
     && J([H.STEPS, H.BATCH, H.EMPTIES, H.CHEAPER, H.NO_SLOWER, H.BUSY, H.FIVE, H.FRAME, H.AHEAD_USED, H.MIN_PAIR_STEPS]) === J([300, 5, 300, 0.8, 1.02, 0.8, 5, 16.7, 0.95, 10]),
     J([H.STEPS, H.BATCH, H.EMPTIES, H.CHEAPER, H.NO_SLOWER, H.BUSY]));
  ok("1b2 the amendment before the run is in the registration, with the rehearsal's own counts and what it did not move",
     /AMENDED 2026-12-24, BEFORE THE RUN AND WITH NO DATA IN HAND/.test(reg) && /3 and 15 over ten steps/.test(reg) && /No arm, bar, part or expectation moved/.test(reg), "said");
  ok("1b the registration says out loud that a command buffer is submitted once, so no uniform needs to move for one buffer a batch",
     /can be submitted once/.test(reg) && /the slots stay baked a step at a time inside the single buffer/.test(reg), reg ? "said" : "MISSING");
  ok("1c four arms, the fourth one buffer a batch, and the cells are H190's",
     J(H.ARMS) === J({ ONE: null, EACH: { together: false }, TOGETHER: { together: true }, ONEBUF: { together: true, oneBuffer: true } }) && J(H.AT) === J(["ONE", "EACH", "TOGETHER", "ONEBUF"])
     && H.CELLS === H190.CELLS && H.CELLS.filter((c) => c.lab).length === 4, J(H.AT));
}
// ---- 2: the round's own arithmetic
ok("2 writing() is the two host laps that write commands, and nothing else", H.writing({ host: { pack: 1, encode: 2, submit: 4, ahead: 8, wait: 16, post: 32 } }) === 10 && Number.isNaN(H.writing({})), String(H.writing({ host: { pack: 1, encode: 2, submit: 4, ahead: 8, wait: 16, post: 32 } })));
ok("2b the chances to use commands written ahead: one a step, one a batch under ONEBUF", J(H.AT.map(H.chances)) === J([300, 300, 300, 60]), J(H.AT.map(H.chances)));
{ const counted = () => { const c = { made: 0, finished: 0, ended: 0 }; c.gpu = { createCommandEncoder: () => { c.made++; return { beginComputePass: () => ({ end: () => c.ended++ }), finish: () => c.finished++ }; } }; return c; };
  const ticker = (each) => { let i = 0, base = 0; return () => { const at = Math.floor(i / 2), v = i % 2 === 0 ? base : (base += each[at]); i++; return v; } ; };
  const a = counted(), e = H.emptyCost(a.gpu, { goes: 7, now: ticker([1, 1, 1, 1, 1, 1, 1]) });
  ok("2c emptyCost makes, opens, closes and finishes one buffer a go, and times each go end to end", e.goes === 7 && a.made === 7 && a.finished === 7 && a.ended === 7 && e.ms === 1, J([e, a.made, a.finished, a.ended]));
  const b = counted(), e2 = H.emptyCost(b.gpu, { goes: 7, now: ticker([1, 1, 1, 9, 1, 1, 1]) });
  ok("2d it returns the MEDIAN of the goes, not their mean (six goes of 1 and one of 9 is 1, not 2.14)", e2.ms === 1 && b.made === 7, J([e2.ms, b.made]));
}
// ---- 3: on the card
const skip = headlessGpuSkipReason(), throws = async (f, re) => { try { await f(); return false; } catch (err) { return re.test(err.message); } };
if (skip) console.log("  ----  rows 3 to 3c NOT RUN: " + skip);
else {
    configureVulkanIcd(); const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis; globalThis.__h192gate = inst;
    const ad = await inst.requestAdapter(), dev = await ad.requestDevice(), wrong = []; dev.onuncapturederror = (e) => wrong.push(e.error.message.slice(0, 120));
    const dir = path.join(ENG, "physics/learned/nedo");
    const R = makeNedoResident(dev, { manifest: JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))),
                                      BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage, network: "tiled", edgeForm: "cross" });
    const scene = Object.fromEntries(["HANG", "TWIST", "DRAPE", "FOLD"].map((k) => [k, H35.sceneFor(k)]));
    const same = (a, b) => a.length === b.length && a.every((e, i) => H190.sameBits(e.positions, b[i].positions) && H190.sameBits(e.velocity, b[i].velocity));
    const ends = {}, counts = {};
    for (const [k, S0] of Object.entries(scene)) {
        const S = { ...S0, iterations: 1 }, got = {};
        for (const id of ["ONE", "TOGETHER", "ONEBUF"]) {
            const sim = R.bind(S.model, S.graph, { ...H.optionsOf?.(S, id) ?? H190.optionsOf(S, id, H.ARMS), hostClock: true }), s = createState(Float64Array.from(S.sc.rest), new Float64Array(3 * S.model.n));
            got[id] = [...await H190.takeBatch(S, sim, s, 0, 5, id, H.ARMS), ...await H190.takeBatch(S, sim, s, 5, 5, id, H.ARMS)];
            if (id !== "ONE") counts[k + " " + id] = [sim.stats.buffers, sim.stats.submissions, sim.stats.ahead];
            sim.destroy();
        }
        ends[k] = same(got.ONE, got.TOGETHER) && same(got.ONE, got.ONEBUF);
    }
    ok("3 on all four sheets, ten steps in two batches: ONEBUF ends every step where ONE and TOGETHER do, bit for bit", Object.values(ends).every(Boolean) && !wrong.length, J(ends) + (wrong.length ? " errors " + wrong[0] : ""));
    ok("3b ONEBUF records one command buffer and makes one submission a batch, where TOGETHER records five", Object.keys(scene).every((k) => { const [b, s] = counts[k + " ONEBUF"], [tb, ts] = counts[k + " TOGETHER"]; return s === 2 && ts === 2 && b === 3 && tb === 15 && 4 * b <= tb; }), J(counts));
    const S = { ...scene.HANG, iterations: 1 };
    const bad = async (x) => await throws(async () => { const sim = R.bind(S.model, S.graph, { ...H190.optionsOf(S, "ONEBUF", H.ARMS), ...x }); sim.destroy(); }, /oneBuffer needs/);
    // 3e: a second batch that is NOT the one the ahead buffer was written for -- a different iteration count. Without the key the stale buffer would run,
    // and every step of the second batch would come out of the wrong number of iterations.
    { const S2 = { ...scene.TWIST, iterations: 1 }, got = {};
      for (const id of ["ONE", "ONEBUF"]) {
          const sim = R.bind(S2.model, S2.graph, { ...H190.optionsOf(S2, id, H.ARMS), hostClock: true }), st = createState(Float64Array.from(S2.sc.rest), new Float64Array(3 * S2.model.n));
          const one = await H190.takeBatch({ ...S2, iterations: 1 }, sim, st, 0, 5, id, H.ARMS), two = await H190.takeBatch({ ...S2, iterations: 3 }, sim, st, 5, 5, id, H.ARMS);
          got[id] = [...one, ...two]; sim.destroy();
      }
      ok("3e a batch sent with another iteration count than the one written ahead is recorded again, not taken from the shelf", same(got.ONE, got.ONEBUF), `${got.ONE.length} steps, 1 then 3 iterations`);
    }
    // 3f: the counts as the round's own harness reports them, not as stats reads them -- one batch of five.
    { const c = await H.runCell(H.CELLS[0], R, { steps: 5, stampable: false, now: () => 0 }), a = c.arms;
      ok("3f the harness carries each arm's buffer count through: one batch of five is two buffers under ONEBUF (its own and the next written ahead) and ten under TOGETHER",
         a.ONEBUF.buffers === 2 && a.TOGETHER.buffers === 10 && a.EACH.buffers === 10 && a.ONE.buffers > 0 && 4 * a.ONEBUF.buffers <= a.TOGETHER.buffers, J(Object.fromEntries(H.AT.map((k) => [k, a[k].buffers]))));
    }
    const badAny = async (x, re) => await throws(async () => { const sim = R.bind(S.model, S.graph, { ...H190.optionsOf(S, "ONEBUF", H.ARMS), ...x }); sim.destroy(); }, re);
    ok("3c one buffer a batch is refused without one submission a batch, and the chained path refuses the indirect dispatch itself -- so no oneBuffer guard for the dispatch is needed, or possible",
       (await bad({ chain: { steps: 5, oneBuffer: true, together: false } }))
       && (await badAny({ selfContact: null, devicePairs: false, pairBoxes: false, encodeAhead: false, chain: { steps: 5, oneBuffer: true, together: true } }, /chain needs a sheet on the direct dispatch/))
       && !/oneBuffer needs the direct dispatch/.test(text("physics/learned/nedoResident.mjs")), "refused by name, and the unreachable guard is not in the step");
    R.destroy?.();
}
// ---- 4: the checks, one at a time
const reading = (f = (x) => x) => {
    const cells = Object.fromEntries(H.CELLS.map((c) => [c.key, { steps: 300, arms: Object.fromEntries(H.AT.map((a) => [a, {
        steps: 300, finite: true, pins: true, ms: 2, gpu: 1.8, stamps: 300, busy: 0.9, host: { pack: 0.1, encode: 0.2, submit: 0.1, ahead: 0.2, wait: 0.05, post: 0.1 },
        ahead: a === "ONEBUF" ? 59 : 295, buffers: a === "ONEBUF" ? 61 : 305, submissions: 60, retakes: 0, pairs: 0, searches: 0,
        ...(H.ARMS[a] ? { off: 0, start: 0 } : { pairSteps: c.pairs ? 20 : 0, mostPairs: c.pairs ? 40 : 0 }),
    }])) }]));
    return f({ round: "H192", adapter: "nvidia / pascal / NVIDIA GeForce GTX 1080", cells, empty: { goes: 300, ms: 0.004 } });
};
const red = (name, f, id) => { const r = reading(f), c = H.checks(r).find((x) => x.id === id); ok(name, c && !c.pass, c ? `check ${id}: ${c.what}` : "no such check"); };
ok("4 a clean reading passes every check", H.checks(reading()).every((c) => c.pass), H.checks(reading()).filter((c) => !c.pass).map((c) => c.id).join() || "all 7");
red("4a a software adapter fails check 1", (r) => ({ ...r, adapter: "google / swiftshader / SwiftShader driver 5.0.0" }), 1);
red("4b a cell short of its steps fails check 2", (r) => { r.cells["HANG 5"].arms.ONEBUF.steps = 295; return r; }, 2);
red("4c a step that ends elsewhere than ONE's fails check 3", (r) => { r.cells["TWIST 20"].arms.ONEBUF.off = 1; return r; }, 3);
red("4d a start the card formed differently fails check 3", (r) => { r.cells["FOLD 5"].arms.EACH.start = 2; return r; }, 3);
red("4e a sheet that never touches itself where it must fails check 4", (r) => { r.cells["DRAPE 10"].arms.ONE.pairSteps = 3; return r; }, 4);
red("4f commands written ahead going unused fails check 5", (r) => { r.cells["HANG 10"].arms.ONEBUF.ahead = 40; return r; }, 5);
red("4g ONEBUF recording as many buffers as TOGETHER fails check 6", (r) => { r.cells["HANG 5"].arms.ONEBUF.buffers = 305; return r; }, 6);
red("4h an empty-buffer reading of nothing fails check 7", (r) => ({ ...r, empty: { goes: 300, ms: 0 } }), 7);
red("4i the empty buffer timed fewer times than registered fails check 7", (r) => ({ ...r, empty: { goes: 10, ms: 0.004 } }), 7);
// ---- 5: the four parts, each side of its line
{ const P = (f) => H.partsOf(reading(f)), base = P();
  ok("5 a reading where one buffer saves nothing says so, and the rest hold", J(base) === J({ "ONE BUFFER COSTS LESS": false, "ONE BUFFER IS NO SLOWER": true, "THE CARD IS KEPT BUSY": true, "REAL TIME AT THE LAB'S ITERATIONS": true }), J(base));
  const cheaper = P((r) => { for (const c of H.CELLS.slice(0, 5)) { r.cells[c.key].arms.ONEBUF.host.encode = 0.1; r.cells[c.key].arms.ONEBUF.host.ahead = 0.1; } return r; });
  ok("5b writing at 0.5 of TOGETHER in five cells of seven crosses the first line, at four it does not", cheaper["ONE BUFFER COSTS LESS"] === true
     && P((r) => { for (const c of H.CELLS.slice(0, 4)) { r.cells[c.key].arms.ONEBUF.host.encode = 0.1; r.cells[c.key].arms.ONEBUF.host.ahead = 0.1; } return r; })["ONE BUFFER COSTS LESS"] === false, J([cheaper["ONE BUFFER COSTS LESS"]]));
  ok("5c a hundredth slower a step is inside the second line and a tenth is not", P((r) => { r.cells["HANG 5"].arms.ONEBUF.ms = 2.02; return r; })["ONE BUFFER IS NO SLOWER"] === true
     && P((r) => { r.cells["HANG 5"].arms.ONEBUF.ms = 2.2; return r; })["ONE BUFFER IS NO SLOWER"] === false, "both sides");
  // exactly four cells busy enough is the side of the line that tells a bar of five from a bar of four, so the break that moves it goes red here.
  ok("5d the card busy in exactly four cells of seven does not keep the third part, and five does", P((r) => { for (const c of H.CELLS.slice(0, 3)) r.cells[c.key].arms.ONEBUF.busy = 0.5; return r; })["THE CARD IS KEPT BUSY"] === false
     && P((r) => { for (const c of H.CELLS.slice(0, 2)) r.cells[c.key].arms.ONEBUF.busy = 0.5; return r; })["THE CARD IS KEPT BUSY"] === true, "four: no, five: yes");
  ok("5e real time is asked of the lab's own cells only, and 16.7 ms for five is the line", P((r) => { r.cells["HANG 5"].arms.ONEBUF.ms = 9; return r; })["REAL TIME AT THE LAB'S ITERATIONS"] === true
     && P((r) => { r.cells["TWIST 20"].arms.ONEBUF.ms = 3.35; return r; })["REAL TIME AT THE LAB'S ITERATIONS"] === false
     && P((r) => { r.cells["TWIST 20"].arms.ONEBUF.ms = 3.34; return r; })["REAL TIME AT THE LAB'S ITERATIONS"] === true, "both sides, and a cell the lab would not pick");
}
// ---- 6: the verdict and the report
{ const r = reading(), v = H.verdictOf(r);
  ok("6 the verdict names every part, with NOT before the ones that did not hold", v === "NOT: ONE BUFFER COSTS LESS; ONE BUFFER IS NO SLOWER; THE CARD IS KEPT BUSY; REAL TIME AT THE LAB'S ITERATIONS", v);
  ok("6b a failed check makes it NOT WEIGHED, whatever the parts say", H.verdictOf(reading((x) => ({ ...x, empty: { goes: 300, ms: 0 } }))) === "NOT WEIGHED", H.verdictOf(reading((x) => ({ ...x, empty: { goes: 300, ms: 0 } }))));
  const out = H.report(r).join("\n");
  ok("6c the report names the empty buffer and what four a batch would be, every cell and arm, and the verdict",
     /an empty command buffer: 0\.0040 ms \(median of 300\); four a batch is 0\.016 ms/.test(out) && H.CELLS.every((c) => H.AT.every((a) => out.includes(`${c.key} ${a}:`))) && /VERDICT: NOT: ONE BUFFER COSTS LESS/.test(out)
     && /writing 0\.40 ms \(1\.00 of TOGETHER\)/.test(out) && /61 buffers, 60 submissions/.test(out), out.split("\n")[8] || "");
  ok("6d a software adapter measures nothing unless the run says it is a rehearsal", J(H.report({ round: "H192", adapter: "google / swiftshader / x" })) === J(["adapter google / swiftshader / x: software, measuring nothing (H103's rule)"])
     && H.report({ round: "H192", adapter: "google / swiftshader / x", smoke: true })[0].includes("a rehearsal") && J(H.report({ notRun: "no card" })) === J(["NOT RUN: no card"]), "all three");
}
// ---- 7: the export surface
{ const named = ["STEPS", "BATCH", "EMPTIES", "CHEAPER", "NO_SLOWER", "BUSY", "FIVE", "FRAME", "AHEAD_USED", "MIN_PAIR_STEPS", "CELLS", "HOST", "ARMS", "AT", "chances", "writing", "emptyCost", "runCell", "checks", "PARTS", "partsOf", "verdictOf", "report"];
  ok("7 every export of the round's library is named here", J(Object.keys(H).sort()) === J([...named].sort()), Object.keys(H).filter((k) => !named.includes(k)).join() || `${named.length} exports`);
}
console.log(fails ? `H192: ${fails} FAILED` : "headToHead192-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
