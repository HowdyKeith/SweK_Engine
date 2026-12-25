// WebGLEngine/tools/ship/flyChainDelta-selfcheck.mjs -- THE GATE OF brain/flyChainDelta.mjs (the chain run three times in one page: reference, fast model with the delta bridge wired in, reference) and tools/ship/flyChainDelta.mjs
// (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 52, committed at 1cd90f557 before either existed).
//
// Run: node tools/ship/flyChainDelta-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the files this round stands on and does not edit, by md5 (brain/flyChain.mjs, tools/ship/flyChain.mjs, brain/flyModelFast.mjs, brain/flyBridgeFast.mjs, brain/flyChainFast.mjs, tools/ship/flyChainFast.mjs); the wrapper
// (one delta bridge a map OBJECT, bit-equal to the reference bridge over a scripted value series, two maps interleaved); the pieces (the fast model, a fresh wrapper each call); runDelta on the REAL chain loops in node over a card that replays the REAL stimulus' key
// values (rows 140 to 155 of loom, recede and pass: the loom's firing phase), the real maps, the real right-side units, the real fast and reference models -- and the same run with a STALE-BY-ONE-FRAME bridge, which must read D1 MISSED (the control that says
// the fixture can see a wrong bridge); every forecast row at its edges; the report; and the command (the refusal of --eyemap, its exit codes, what this side grades) through a scripted page runner. The try-out in a browser page and the
// registered measurement are tools/ship/flyChainDeltaRun-selfcheck.mjs's. NOTHING HERE ASSERTS ON TIME.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read. Before this gate I ran the command once as a try-out at --size 32 --frames 12 --warmup 2 and READ it: D1 and D2 held (12 of 12 readings
// equal against each reference, 0 of 36 frames differ, the node's re-run equal); the D run built 2 bridges and served 152 frames; D3 read MISSED in that try-out (smooth bridge 0.800 ms against at most 0.5; R1 1.25, R3 1.20; mosaic 0.200)
// over 36 timed frames of a cold page. That is a shortened run, NOT the registered experiment; the bound is as registered (section 52) and is not moved.
// SABOTAGE LOG (36 sabotages: each written, run against this gate, restored md5-identical, and logged only after it was run): ALL 36 RED BY NAME. (red rows in brackets)
//   module: M1 one bridge for every map [8]; M2 a new bridge every call [5]; M3 the wrapper returns the previous frame [4]; M4 deltaPieces shares one wrapper [2]; M5 deltaPieces leaves the model out [3]; M6 runDelta takes a caller's fastPieces [1]; M7 runDelta ignores
//     deltaMake [1]; M8 the D run keeps the name F [1]; M9 the bridge record says nothing was built [2]; M10 the smooth bridge bound moved to 0.6 [2]; M11 D1 ignores R3 [1]; M12 D2 ignores the values [1]; M13 D3's smooth bound is strict [1]; M14 D3's mosaic uses the
//     smooth bound [1]; M15 D4's mosaic uses the smooth gain [1]; M16 D5 drops "the smooth bridge below the step" [1]; M17 D6 reads the mosaic [1]; M18 D7 without its absolute value [1]; M19 D4 to D7 graded on a software adapter [2]; M20 the report numbers its rows FD [3];
//     M21 the registration names another commit [1].
//   command: T1 --eyemap taken [2]; T2 a failed page exits 1 [1]; T3 no page exits 0 [1]; T4 the values stay in the record [1]; T5 the node grades one frame too many [1]; T6 the page script runs runTriple [2]; T7 the cone check cannot fire [2]; T8 an unwritable --out
//     exits 0 [1]; T9 a shortened run is not said to be shortened [1]; T10 the hardware arguments are always passed [1]; T11 the command runs on import [1].
//   this gate and the pins: G1 the fixture reads the SILENT rows 0 to 15 (the first run's defect) [2]; G2 the stale-bridge control is not stale [1]; P1 and P2 a pinned file gains a newline [1 each].
//   rows written after referenceKind and definitionGates named five exports of this round that no gate named (pairedOf, DELTACHAIN_SPEC, CHAIN_PAGE_TIMEOUT_MS, and in the spread files SPREAD_SPEC and runSpread), each swept: Z1 pairedOf is a wrapper and not the fast chain's [1 red];
//     Z2 the option spec is a copy [1]; Z3 the page allowance is not exported [1].
//   and the row that calls runChainDelta directly (definitionGates found the command's `runChainDelta` named only by the Run gate, not by the gate that shares its name): Z7 the record says the adapter is not software [1 red]; Z8 the record forgets that hardware was asked [1]; Z9 the harness's
//     launch arguments are never passed [1].
// WHAT THE SWEEPS FOUND, said plainly. (a) The first run of this gate read 35 of 38: the module gave its models back in the order R1, R3, D (registered: R1, D, R3; fixed in the module), and the scripted card I had written never excited the model (N_act 0 throughout),
// so the liveness row and the stale-bridge control were red. The card now replays the REAL loom, recede and pass key values of rows 140 to 155 (stage 3's keyValues): 73 to 244 of the 757 cells change a frame, so the delta's sparse branch (up to a quarter, 189) and its
// whole-frame branch both run, and N_act reads 0 to 10 over the loom. (b) The first sweep of this gate had TWO ZERO-RED SABOTAGES, the finding the skill names: M16 (the D5 edge row was built on the real run's mosaic numbers, whose card trip is not the largest, so
// it read MISSED with or without the clause under test) and T5 (the scripted key path ignored how many rows it was asked for). Both rows were rebuilt (D5 now starts from a valid state and moves one number; the kit records its three key reads of 16 rows) and went red
// on the re-run; P1's first pattern was not in the file and was rewritten. The whole sweep was then run again against this final file: the 36 above.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyChainDelta.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyChainDelta.mjs");
const XC = await import("./flyChain.mjs");
const CD = await import("../../brain/flyChainDelta.mjs");
const CF = await import("../../brain/flyChainFast.mjs");
const C = await import("../../brain/flyChain.mjs");
const FM = await import("../../brain/flyModelFast.mjs");
const BF = await import("../../brain/flyBridgeFast.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const LU = await import("./flyEyeLattice.mjs");

const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log("\n" + s);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const md5 = (p) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, p))).digest("hex");
const VS = ["mosaic", "smooth"], KS = ["loom", "recede", "pass"];
const bitsOf = (a) => new Uint32Array(a.buffer, a.byteOffset, a.length);
const sameBits = (a, b) => { const x = bitsOf(a), y = bitsOf(b); if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };

sec("1. THE FILES THIS ROUND STANDS ON ARE NOT EDITED (md5), AND THE REGISTRATION IS WHAT SECTION 52 SAYS");
{
    const PIN = { "brain/flyChain.mjs": "d4c304c40edf2cd084f3efb74967bf89", "tools/ship/flyChain.mjs": "6e8b2d06ac94e5e31d4fcce44e9bc930", "brain/flyModelFast.mjs": "5cd4dfa2e59be48e720c911f2d712588", "brain/flyBridgeFast.mjs": "b8122f857bc2f30ad111b60d03cd91fa",
        "brain/flyChainFast.mjs": "beaaff0d9cd74d121491f778efb520f4", "tools/ship/flyChainFast.mjs": "608c8c1b4b2b5e12b8be67474dc516bd" };
    const off = Object.entries(PIN).filter(([p, h]) => md5(p) !== h).map(([p]) => p);
    ok("!! brain/flyChain.mjs, tools/ship/flyChain.mjs, brain/flyModelFast.mjs, brain/flyBridgeFast.mjs, brain/flyChainFast.mjs and tools/ship/flyChainFast.mjs are the files the chain and bridge gates swept (this round edits none of them)", off.length === 0, off.length ? "CHANGED: " + off.join(", ") : "6 files, md5-identical");
    const wip = fs.readFileSync(path.join(ENG, "brain", "FLY_ENGINE_VIEW_WIP.md"), "utf8"), s52 = wip.split(/^## 52\. /m)[1] || "";
    ok("section 52 of the register is there, names its two builds and holds the D1 to D7 and S1 to S5 rows", /STAGE 10: THE DELTA BRIDGE IN THE CHAIN/.test(wip) && ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "S1", "S2", "S3", "S4", "S5"].every((id) => new RegExp("\\| " + id + " \\|").test(s52)));
    const t = CD.DELTA_THRESHOLDS;
    ok("!! the bounds are the register's table: bridge 0.5 (smooth) and 0.2 (mosaic), gain 2.0 and 0.5, pipelined smooth 2.6, drift 0.15", t.bridgeSmooth === 0.5 && t.bridgeMosaic === 0.2 && t.gainSmooth === 2.0 && t.gainMosaic === 0.5 && t.pipeSmooth === 2.6 && t.drift === 0.15 && Object.isFrozen(t), JSON.stringify(t));
    ok("the runs are R1, D, R3 in that order, lone and pipelined; the registration names section 52, its commit and D1 to D7", eq(CD.DELTA_REGISTERED.runs, ["R1", "D", "R3"]) && eq(CD.DELTA_REGISTERED.passes, ["lone", "pipe"]) && CD.REGISTRATION.section === 52 && CD.REGISTRATION.registeredAt === "1cd90f557" && eq(CD.REGISTRATION.forecasts, ["D1", "D2", "D3", "D4", "D5", "D6", "D7"]) && X.REGISTRATION === CD.REGISTRATION);
}

sec("2. THE WRAPPER: ONE DELTA BRIDGE A MAP OBJECT, AND THE FRAMES ARE THE REFERENCE'S, BIT FOR BIT");
const eye = F.makeEye(), maps = { mosaic: B.makeFrameMap(eye, "mosaic"), smooth: B.makeFrameMap(eye, "smooth") };
const nCells = maps.smooth.n;
// a deterministic value series: a window of cells that moves a few dozen cells a frame over a fixed per-cell base, plus a repeat of the previous frame and a frame that changes every cell
const baseOf = (k) => 0.1 + 0.4 * (((k * 2654435761) >>> 0) % 1000) / 1000;
const valuesAt = (i, j = 0) => { const v = new Float32Array(nCells), c = (i * (23 + 5 * j) + 100 * j) % nCells; for (let k = 0; k < nCells; k++) v[k] = baseOf(k) + (Math.abs(k - c) < 20 ? 0.5 : 0); return v; };
{
    const seq = [];
    for (let i = 0; i < 60; i++) seq.push(valuesAt(i));
    seq.push(seq[seq.length - 1]);                                                                       // an identical frame
    seq.push(Float32Array.from({ length: nCells }, (_, k) => baseOf(k) * 0.5 + 0.3));                     // every cell changes: the delta's full-frame fallback
    for (let i = 0; i < 20; i++) seq.push(valuesAt(i, 1));
    const E = CD.createDeltaEyeFrame();
    let bad = 0, first = -1, served = 0;
    seq.forEach((v, i) => { for (const kind of VS) { const a = E(maps[kind], v), b = B.eyeFrame(maps[kind], v); served++; if (a.w !== b.w || a.h !== b.h || !sameBits(a.data, b.data)) { bad++; if (first < 0) first = i; } } });
    ok("!! *** over 82 frames (sparse changes, an identical frame, an all-cells change, a second window) and BOTH maps interleaved, every frame the wrapper returns equals B.eyeFrame's, bit for bit (float32 words) ***", bad === 0 && served === 164, `${bad} of ${served} differ${first >= 0 ? ", first at frame " + first : ""}`);
    ok("one bridge per map OBJECT: two maps are two bridges, however many calls; the stats say so", E.stats.built === 2 && E.stats.calls === 164, JSON.stringify(E.stats));
    const E2 = CD.createDeltaEyeFrame(); E2(maps.smooth, seq[0]);
    ok("a second wrapper has its own bridges and its own counts (the D run's start from no previous frame)", E2.stats.built === 1 && E2.stats.calls === 1 && E.stats.calls === 164);
    const made = []; const E3 = CD.createDeltaEyeFrame({ make: (m) => { made.push(m.kind); return { frame: (v) => ({ w: 1, h: 1, data: v }) }; } });
    E3(maps.smooth, seq[0]); E3(maps.smooth, seq[1]); E3(maps.mosaic, seq[1]); const clone = { ...maps.smooth }; E3(clone, seq[1]);
    ok("`make` is injectable and is called once per map object: a clone of a map (another object) is another bridge", eq(made, ["smooth", "mosaic", "smooth"]) && E3.stats.built === 3 && E3.stats.calls === 4, made.join(","));
    let refused = ""; try { CD.createDeltaEyeFrame({ make: 3 }); } catch (e) { refused = String(e.message); }
    ok("a `make` that is not a function is refused by name", /createDeltaEyeFrame: make/.test(refused), refused);
    const P1 = CD.deltaPieces(), P2 = CD.deltaPieces();
    ok("deltaPieces() is the fast model and a wrapper, and a FRESH wrapper each call", P1.createModel === FM.createFastModel && typeof P1.eyeFrame === "function" && P1.eyeFrame !== P2.eyeFrame && P1.eyeFrame.stats !== P2.eyeFrame.stats && eq(Object.keys(P1).sort(), ["createModel", "eyeFrame"]));
}

sec("3. runDelta ON THE REAL CHAIN IN NODE: a card replaying the real stimulus, the real maps, the real right-side units, the real fast and reference models");
const units = LU.loadUnits("R"), NF = 16, SLICE0 = 140;
// REAL stimulus: rows 140..155 of each flight (the loom's firing phase: theta 24.3 to 69.9 degrees, N_act peaks 10 to 11 in the real 157-frame flight) through the answer key's path (stage 3's keyValues). A scripted card (a window of cells
// moving over a flat base) never excited the model: N_act read 0 throughout, so the stale-bridge control could not tell a wrong bridge from a right one (first run of this gate: LIVENESS and CONTROL red on that, said plainly).
const rowsFor = (k) => B.stimulus(k).slice(SLICE0, SLICE0 + NF);
const kvOf = Object.fromEntries(KS.map((k) => [k, LU.keyValues(eye, rowsFor(k)).map((v) => Float32Array.from(v))]));
const flightsOf = (thetaFor = (k) => rowsFor(k).map((r) => r.theta)) => Object.fromEntries(KS.map((k, j) => [k, { views: Array.from({ length: NF }, (_, i) => ({ id: j * 1000 + i, i, j })), theta: thetaFor(k) }]));
const cardOf = () => {
    const rawOf = (view) => { const v = kvOf[KS[view.j]][view.i], r = new Float32Array(3 * nCells + 3); for (let k = 0; k < nCells; k++) { r[3 * k] = v[k]; r[3 * k + 1] = 7; r[3 * k + 2] = 9; } return r; };
    const out = new Set(); let serial = 0;
    return { n: nCells, hearing: false, async frame(view) { return rawOf(view); }, async submit(view) { const t = { serial: serial++, view }; out.add(t); return t; }, async collect(t) { out.delete(t); return rawOf(t.view); } };
};
const envOf = (o = {}) => ({ frame: cardOf(), flights: flightsOf(), maps, units, warmup: 2, builds: { frame: 1, maps: 1 }, ...o });
let real = null;
{
    real = await CD.runDelta(envOf());
    ok("!! *** D1 on the real chain: the D run (fast model + delta bridge) gives the same N_act series, spikes and reading as R1 AND as R3, in all 3 flights x 2 variants x lone and pipelined (12 of 12 against each) ***",
        real.vs.nAct.R1.equal && real.vs.nAct.R3.equal && real.vs.nAct.R1.compared === 12 && real.vs.nAct.R3.compared === 12 && real.vs.refs.equal, `against R1 ${real.vs.nAct.R1.compared - real.vs.nAct.R1.bad.length} of ${real.vs.nAct.R1.compared}, R3 ${real.vs.nAct.R3.compared - real.vs.nAct.R3.bad.length} of ${real.vs.nAct.R3.compared}, R1 against R3 ${real.vs.refs.compared - real.vs.refs.bad.length}`);
    ok("the card's values are the same three times (the bridge is after the card): the D values equal R1's and R3's, bit for bit", real.vs.values.R1.equal && real.vs.values.R3.equal && real.vs.values.R1.frames === 3 * NF, JSON.stringify([real.vs.values.R1.bad, real.vs.values.R1.frames]));
    ok("the runs used what they were meant to: R1 and R3 the reference model, D the fast model; the wrapper built 2 bridges (one a map) and served every frame the D run asked for", eq(real.models, { R1: "reference", D: "createFastModel", R3: "reference" }) && real.bridge.kind === "delta" && real.bridge.built === 2 && real.bridge.calls > 3 * NF * 2, JSON.stringify(real.models) + " " + JSON.stringify(real.bridge));
    // LIVENESS: the loom's real key values change between 73 and 244 cells a frame (the delta's sparse branch runs under a quarter of the cells, 189 here, and its whole-frame branch above it), and the model answers them (a series the model
    // never answers could not tell a wrong bridge from a right one)
    const flightV = real.values.loom, changed = flightV.slice(1).map((v, i) => { let c = 0; for (let k = 0; k < nCells; k++) if (!Object.is(v[k], flightV[i][k])) c++; return c; });
    const na = real.variants.smooth.lone.flights.loom.nAct, quarter = Math.floor(nCells / 4);
    ok("LIVENESS: over the loom's firing phase some frames change at most a quarter of the cells (the sparse branch) and some more (the whole-frame branch), none change nothing, and the model's N_act is not constant", changed.every((c) => c >= 1) && changed.some((c) => c <= quarter) && changed.some((c) => c > quarter) && new Set(na).size > 1, `cells changed a frame ${Math.min(...changed)}..${Math.max(...changed)} (quarter = ${quarter}); N_act ${Math.min(...na)}..${Math.max(...na)}`);
    // THE CONTROL: a bridge stale by one frame must read D1 MISSED, so that D1 above is evidence and not an agreement of two things that cannot differ
    const stale = (map) => { const b = BF.createDeltaBridge(map); let prev = null; return { frame(v) { const cur = b.frame(v); const o = prev || cur; prev = cur; return o; } }; };
    const bad = await CD.runDelta(envOf({ deltaMake: stale }));
    ok("!! *** THE CONTROL: with a delta bridge that returns the PREVIOUS frame (stale by one) the same chain reads D1 MISSED (the readings differ in some flight), while the card's values still equal R1's (the bridge is after the card) ***",
        !bad.vs.nAct.R1.equal && bad.vs.nAct.R1.bad.length >= 1 && bad.vs.values.R1.equal, `differ: ${bad.vs.nAct.R1.bad.slice(0, 4).join(", ")} (${bad.vs.nAct.R1.bad.length} of ${bad.vs.nAct.R1.compared})`);
    let refusedFast = ""; try { await CD.runDelta(envOf({ fastPieces: {} })); } catch (e) { refusedFast = String(e.message); }
    let refusedEnv = ""; try { await CD.runDelta(null); } catch (e) { refusedEnv = String(e.message); }
    ok("a caller's fastPieces is refused (the D run's pieces are the wiring), and no environment is refused by name", /runDelta: fastPieces/.test(refusedFast) && /runDelta: an environment/.test(refusedEnv), refusedFast + " | " + refusedEnv);
    // R1 and R3 got the chain's own bridge: they run with the pieces the caller gave, not the wrapper
    const seen = []; const spyChain = async (e) => { seen.push({ eyeFrame: e.pieces.eyeFrame, createModel: e.pieces.createModel }); return real; };
    await CD.runDelta({ ...envOf(), chain: spyChain });
    ok("R1 and R3 are given NO eyeFrame (the chain's own bridge) and the reference model; D is given the wrapper and the fast model", seen.length >= 3 && seen[0].eyeFrame === undefined && seen[2].eyeFrame === undefined && typeof seen[1].eyeFrame === "function" && seen[1].createModel === FM.createFastModel && seen[0].createModel === undefined, seen.map((s) => typeof s.eyeFrame + "/" + (s.createModel && s.createModel.name)).join(", "));
}

sec("3b. WHAT THE D PAGE AND THE COMMAND TAKE FROM THE CHAIN AND THE FAST CHAIN UNCHANGED");
ok("pairedOf is the fast chain's (runTriple's own pairing of the lone medians: the D page needs no other), and the command's option spec and page allowance are the chain command's, the very objects", CD.pairedOf === CF.pairedOf && X.DELTACHAIN_SPEC === XC.CHAIN_SPEC && X.CHAIN_PAGE_TIMEOUT_MS === XC.CHAIN_PAGE_TIMEOUT_MS && Number.isFinite(X.CHAIN_PAGE_TIMEOUT_MS) && X.FLIGHT_FRAMES === XC.FLIGHT_FRAMES);

sec("4. THE ROWS, AT THEIR EDGES (on the real run's own numbers, one value moved at a time)");
{
    const base = () => JSON.parse(JSON.stringify(real));
    const withSoft = (page, o = {}) => ({ software: false, page, rerun: { equal: true, bad: [] }, ...o });
    const row = (r, id) => CD.deltaRows(r).find((x) => x.id === id);
    const set = (page, v, link, med) => { page.variants[v].lone.links[link].median = med; return page; };
    const rows0 = CD.deltaRows(withSoft(base()));
    ok("the rows are D1 to D7, in order", eq(rows0.map((x) => x.id), ["D1", "D2", "D3", "D4", "D5", "D6", "D7"]));
    const softRows = CD.deltaRows(withSoft(base(), { software: true })), heldOf = (id) => softRows.find((x) => x.id === id).held;
    ok("D1 and D2 read on a software adapter (graded true or false); D3 is a CPU link and is read there too; D4 to D7 read NOT READ", ["D1", "D2", "D3"].every((id) => typeof heldOf(id) === "boolean") && ["D4", "D5", "D6", "D7"].every((id) => heldOf(id) === null), softRows.map((x) => x.id + ":" + x.held).join(" "));
    ok("D1 reads MISSED when R1's comparison differs, and when R3's does (each alone)", !row(withSoft((() => { const p = base(); p.vs.nAct.R1 = { equal: false, compared: 12, bad: ["mosaic-lone-loom"] }; return p; })()), "D1").held && !row(withSoft((() => { const p = base(); p.vs.nAct.R3 = { equal: false, compared: 12, bad: ["smooth-pipe-pass"] }; return p; })()), "D1").held && row(withSoft(base()), "D1").held === true);
    ok("D2 reads MISSED when the node's re-run differs, when the values differ from R1's, and when there is no re-run (each alone)", row(withSoft(base(), { rerun: { equal: false, bad: ["smooth-loom"] } }), "D2").held === false && row(withSoft((() => { const p = base(); p.vs.values.R1 = { equal: false, bad: 3, frames: 48 }; return p; })()), "D2").held === false && row({ software: false, page: base() }, "D2").held === false && row(withSoft(base()), "D2").held === true);
    const d3 = (s, m) => row(withSoft(set(set(base(), "smooth", "bridge", s), "mosaic", "bridge", m)), "D3").held;
    ok("D3's edges: smooth 0.5 and mosaic 0.2 HOLD; smooth 0.5001 or mosaic 0.2001 MISS (each alone)", d3(0.5, 0.2) === true && d3(0.5001, 0.2) === false && d3(0.5, 0.2001) === false);
    const gainOf = (v, ref, fast) => { const p = base(); p.ref.R1.variants[v].lone.links.whole.median = ref; p.ref.R3.variants[v].lone.links.whole.median = ref; p.variants[v].lone.links.whole.median = fast; return p; };
    const d4 = (gs, gm) => { const p = gainOf("smooth", 5.3, 5.3 - gs); const q = gainOf("mosaic", 3.9, 3.9 - gm); p.ref.R1.variants.mosaic = q.ref.R1.variants.mosaic; p.ref.R3.variants.mosaic = q.ref.R3.variants.mosaic; p.variants.mosaic = q.variants.mosaic; return row(withSoft(p), "D4").held; };
    ok("D4's edges: gains of 2.0 (smooth) and 0.5 (mosaic) HOLD (decimal clocks are read with a float tolerance); 1.99 or 0.49 MISS (each alone)", d4(2.0, 0.5) === true && d4(1.99, 0.5) === false && d4(2.0, 0.49) === false);
    const d5ok = (() => { const p = base(); for (const v of VS) { p.variants[v].lone.links.gpu.median = 2.5; p.variants[v].lone.links.bridge.median = 0.3; p.variants[v].lone.links.step.median = 0.7; } return p; })();
    const d5 = (g, b, s, v) => { const p = JSON.parse(JSON.stringify(d5ok)); p.variants[v].lone.links.gpu.median = g; p.variants[v].lone.links.bridge.median = b; p.variants[v].lone.links.step.median = s; return row(withSoft(p), "D5").held; };
    ok("D5 holds on gpu > bridge and gpu > step in both variants with the smooth bridge below the step; it MISSES when smooth's bridge equals the step, or the card's trip is not the largest in either variant", row(withSoft(d5ok), "D5").held === true &&
        d5(2.5, 0.7, 0.7, "smooth") === false && d5(2.5, 0.7, 0.7, "mosaic") === true && (() => { const p = JSON.parse(JSON.stringify(d5ok)); p.variants.mosaic.lone.links.gpu.median = 0.5; return row(withSoft(p), "D5").held === false; })() && (() => { const p = JSON.parse(JSON.stringify(d5ok)); p.variants.smooth.lone.links.gpu.median = 0.6; return row(withSoft(p), "D5").held === false; })());
    const d6 = (m) => { const p = base(); p.variants.smooth.pipe.steps.median = m; return row(withSoft(p), "D6").held; };
    ok("D6's edge: 2.6 HOLDS, 2.6001 MISSES", d6(2.6) === true && d6(2.6001) === false);
    const d7 = (a, b) => { const p = base(); for (const v of VS) { p.ref.R1.variants[v].lone.links.whole.median = 4; p.ref.R3.variants[v].lone.links.whole.median = 4; } p.ref.R1.variants.smooth.lone.links.whole.median = a; p.ref.R3.variants.smooth.lone.links.whole.median = b; return row(withSoft(p), "D7").held; };
    ok("D7's edge: R1 and R3 within 15 percent of their mean HOLD (4.0 and 4.6 are 14.0 percent apart), 15.5 percent apart MISSES", d7(4.0, 4.6) === true && d7(4.0, 4.7) === false);
    const none = CD.deltaRows({ software: false, page: {} });
    ok("a page with no comparisons grades every row MISSED with the words 'no pass' or 'no comparison', and does not throw", none.length === 7 && none.every((x) => x.held === false || x.held === null) && none.filter((x) => x.held === false).length >= 6 && /no (pass|comparison)/.test(none.map((x) => x.detail).join(" ")), none.map((x) => x.id + ":" + x.held).join(" "));
}

sec("5. THE REPORT");
{
    const r = { adapter: "test adapter", software: false, hear: true, size: 256, page: real, err: { median: 0.1, p95: 0.2, max: 0.3, n: 5 }, rerun: { equal: true, bad: [] } };
    const L = CD.formatDelta(r), text = L.join("\n");
    ok("every line carries the `  ----  ` marker, names D (not F), the delta bridge and what each run used, and prints D1 to D7 as FORECAST lines", L.every((l) => l.startsWith("  ----  ")) && /R1 \(reference\), D \(fast model \+ delta bridge\), R3 \(reference\)/.test(text) && /the D run's bridge: delta, 2 built, \d+ frames served/.test(text) && ["D1", "D2", "D3", "D4", "D5", "D6", "D7"].every((id) => new RegExp("FORECAST " + id + ": (HELD|MISSED)").test(text)) && !/FORECAST F\d/.test(text) && !/ fast \| /.test(text), L.length + " lines");
    const soft = CD.formatDelta({ ...r, software: true }).join("\n");
    ok("on a software adapter D4 to D7 print NOT READ and D1 to D3 print a verdict; the lone and pipelined medians are printed (D | R1 | R3) for both variants", ["D4", "D5", "D6", "D7"].every((id) => new RegExp("FORECAST " + id + ": NOT READ").test(soft)) && /MOSAIC LONE medians, ms \(D \| R1 \| R3\)/.test(soft) && /SMOOTH PIPELINED step median, ms \(D \| R1 \| R3\)/.test(soft) && /SOFTWARE/.test(soft));
    ok("the clock line is a sentence and not a forecast row (register 52 asks no bound on the Run gate's clock)", /^the Run gate took \d/.test(CD.clockLine(12.34)) && /asks no bound/.test(CD.clockLine(12.34)));
}

sec("6. THE COMMAND, THROUGH A SCRIPTED PAGE RUNNER (no browser): the page it asks for, what this side grades, every exit");
{
    const asks = [];
    const mkKit = (page, extra = {}) => ({ runPage: async (req) => { asks.push(req); return { ok: true, adapter: { vendor: "google", architecture: "swiftshader" }, software: true, result: { r: page, errs: [] }, pageErrors: [] }; }, units: () => units, eye: () => eye, seen: [], keyValues(e, rows) { this.seen.push(rows.length); return kvOf[KS[(this.seen.length - 1) % 3]]; }, ...extra });
    // the page's answer is the real D run of section 3, with the cone and the sizes the page adds, and its values kept (gradeOnNode reads them and the command then deletes them)
    const frames = NF;
    // the command's node side takes each flight's thetas from rows 0..frames (flyChain.rowsOf), so the page it grades must have RUN under those thetas: the same chain again, the same key values on the card (the node's kit hands them back by call
    // order), the thetas of rows 0..15. (Section 3 is the liveness: this section is the command's own logic.)
    const run6 = await CD.runDelta(envOf({ flights: flightsOf((k) => B.stimulus(k).slice(0, NF).map((r) => r.theta)) }));
    const page = { ...run6, cone: { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 5, cutFwhm: 2 } }, hearing: false, size: 32 };
    const lines = [], errs = [];
    const io = (kit) => ({ out: (l) => lines.push(l), err: (l) => errs.push(l), kit });
    // the command's stimuli rows come from B.stimulus, which is longer than NF: the frames option is NF, and the key path reads NF rows
    const kit1 = mkKit(JSON.parse(JSON.stringify({ ...page, values: run6.values })));
    const code = await X.main(["--size", "32", "--frames", String(frames), "--warmup", "2"], io(kit1));
    const jl = lines.find((l) => l.startsWith("DELTACHAIN_JSON "));
    ok("!! the command ran to exit 0 on the scripted page, said it was SHORTENED, printed the D report and one DELTACHAIN_JSON line that parses, with the values taken out of the record", code === 0 && lines.some((l) => /SHORTENED: 16 frames a flight/.test(l)) && lines.some((l) => /FORECAST D1:/.test(l)) && !!jl && !("values" in JSON.parse(jl.slice(16)).page), `exit ${code}; ${lines.length} lines; ${errs.join(" | ").slice(0, 160)}`);
    ok("it asked the page for THIS command's script (runDelta, the delta module from the engine's origin), the chain's argument (cube 32, 16 frames, 2 warm-up, the units' positions) and no hardware arguments", asks.length === 1 && /CD\.runDelta\(/.test(asks[0].script) && /import\("\/brain\/flyChainDelta\.mjs"\)/.test(asks[0].script) && !/runTriple\(/.test(asks[0].script) && asks[0].args.size === 32 && asks[0].args.frames === 16 && asks[0].args.warmup === 2 && !("launchArgs" in asks[0]), JSON.stringify(Object.keys(asks[0] || {})));
    const j = jl ? JSON.parse(jl.slice(16)) : null;
    ok("the node read the answer key for exactly the frames the page ran: three key reads (loom, recede, pass) of 16 rows each", eq(kit1.seen, [NF, NF, NF]), JSON.stringify(kit1.seen));
    ok("it graded on this side what the page cannot grade itself on: the node's re-run of the D page's values through the REFERENCE model is equal, and the values' error against the key (the page's values ARE the key here, by call order) is 0 over its 3 x 16 x 757 values", !!j && j.rerun && j.rerun.equal === true && j.err && j.err.n === 3 * NF * nCells && j.err.max === 0, j ? JSON.stringify(j.rerun) + " err.max " + (j.err && j.err.max) : "no JSON");
    const direct = await X.runChainDelta({ size: 32, frames, warmup: 2, kit: mkKit(JSON.parse(JSON.stringify({ ...page, values: run6.values }))) });
    const hwRun = await X.runChainDelta({ size: 32, frames, warmup: 2, hardware: true, kit: mkKit(JSON.parse(JSON.stringify({ ...page, values: run6.values }))) });
    ok("runChainDelta, called directly, returns the record: not skipped, not failed, software (the scripted adapter), hardware not asked, shortened, the page's values taken out, the node's re-run equal; with hardware asked it says so and passes the harness's launch arguments", direct.skipped === false && direct.failed === false && direct.software === true && direct.hardwareAsked === false && direct.shortened === true && !("values" in direct.page) && direct.rerun.equal === true && direct.frames === frames && direct.size === 32 && hwRun.hardwareAsked === true && Array.isArray(asks[asks.length - 1].launchArgs) && !("launchArgs" in asks[asks.length - 2]), `hardware asked ${hwRun.hardwareAsked}`);
    const noPage = await X.main(["--size", "32"], { out: () => {}, err: (l) => errs.push(l), kit: { runPage: async () => ({ skipped: true, reason: "no browser" }), units: () => units, eye: () => eye } });
    const failPage = await X.main(["--size", "32"], { out: () => {}, err: (l) => errs.push(l), kit: { runPage: async () => ({ ok: false, reason: "the page threw" }), units: () => units, eye: () => eye } });
    const devErr = await X.main(["--size", "32"], { out: () => {}, err: (l) => errs.push(l), kit: { runPage: async () => ({ ok: true, result: { r: page, errs: ["device lost"] } }), units: () => units, eye: () => eye } });
    const badCone = await X.main(["--size", "32"], { out: () => {}, err: (l) => errs.push(l), kit: { runPage: async () => ({ ok: true, result: { r: { ...page, cone: { gather: { fwhmDeg: 5, cutFwhm: 2 }, eye: { fwhmDeg: 6, cutFwhm: 2 } } }, errs: [] } }), units: () => units, eye: () => eye } });
    ok("exit 3 for no WebGPU page, for a page that failed, for a device that reported errors, and for a card cone that is not the eye's", noPage === 3 && failPage === 3 && devErr === 3 && badCone === 3, [noPage, failPage, devErr, badCone].join(","));
    const e1 = [], noMap = await X.main(["--eyemap", "m.json"], { out: () => {}, err: (l) => e1.push(l), kit: {} }), e2 = [], badSize = await X.main(["--size", "3"], { out: () => {}, err: (l) => e2.push(l), kit: {} }), e3 = [], unk = await X.main(["--sise", "32"], { out: () => {}, err: (l) => e3.push(l), kit: {} });
    ok("exit 2 for --eyemap (by name, Zhao's values stay outside the repository), for a bad size, and for a mistyped option with the nearest spelling", noMap === 2 && /--eyemap is not taken/.test(e1.join()) && badSize === 2 && /--size 3/.test(e2.join()) && unk === 2 && /did you mean --size/.test(e3.join()), [noMap, badSize, unk].join(","));
    const unw = await X.main(["--size", "32", "--frames", String(frames), "--out", path.join(ENG, "no-such-dir-xyz", "r.json")], { out: () => {}, err: (l) => errs.push(l), writeFile: () => { throw new Error("EACCES"); }, kit: mkKit(JSON.parse(JSON.stringify({ ...page, values: run6.values }))) });
    ok("a report that could not be written to --out exits 1 (the report was printed first)", unw === 1);
    const real2 = spawnSync(process.execPath, [CMD, "--eyemap", "m.json"], { cwd: ENG, encoding: "utf8", timeout: 60000 });
    ok("the real command, run as a process, refuses --eyemap and exits 2 without starting a page", real2.status === 2 && /--eyemap is not taken/.test(real2.stderr));
    const S = X.PAGE_SCRIPT;
    ok("the page script loads the pure module from the engine's origin and runs runDelta, not runTriple or runChain", /const CD = await import\("\/brain\/flyChainDelta\.mjs"\);/.test(S) && /await CD\.runDelta\(/.test(S) && !/CF\.runTriple|CH\.runChain\(/.test(S));
}

say(`this gate's own cost: ${((performance.now() - T_START) / 1000).toFixed(1)} s (nothing here asserts on it); the try-out and the registered run are the Run gate's`);
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
