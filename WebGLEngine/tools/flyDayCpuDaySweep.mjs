// WebGLEngine/tools/flyDayCpuDaySweep.mjs -- the sabotage sweep of A Day in the Life, stage 8 (brain/FLY_DAY_DEMO_WIP.md section 16): MUTANTS against the pure gate tools/ship/flyDayCpuDay-selfcheck.mjs,
// PAGE_MUTANTS against the page gate's stage-8 sections (tools/ship/flyDayRun-selfcheck.mjs --8-only; needs a browser, skipped with a note where there is none). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn its gate red.
//   node tools/flyDayCpuDaySweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)] [--part i/k (every k-th mutant
//   from the i-th, 1-based: k copies of the engine can sweep at once, each its own)]
// No mutant here makes a gate run a registered day or flight. The pure gate runs the try-out lives alone (stage 4b's try-out days, the LOOM seeds 21 and 22), asks for its days as day 100 (which
// flyDayWhole.daySeeds refuses), calls the command's runDay8 and main only as try-outs on a scripted page, and spawns the node runner only as --tryout with no --out (its refusal, exit 2). The mutants
// that would route a try-out to the registered days in the page (the CPU day dropping its seeds, the page script dropping its seeds) are in the pure list only, where they stop at day 100 or are read in the
// text. The page list touches neither the try-out days (flyDayCpuDayRun.TRYOUT, flyDay.days8Of(true)) nor any seed. The pure list's seed changes (the runner's try-out flights, the command's try-out seeds, the
// CPU day's threat) go to 22, 23 or 24: try-out seeds still, never the registered LOOM seeds 11 to 20.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayCpuDay-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const CD = "brain/flyDayCpuDay.mjs", WH = "brain/flyDayWhole.mjs", PC = "brain/flyDayCpuPage.mjs", RN = "tools/flyDayCpuDayRun.mjs", AG = "tools/flyDayStage8Agg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
const SW = '<span id="eyeControls"><label>eye <select id="eyeKind"><option value="card">the card (WebGPU)</option><option value="cpu">the CPU (no WebGPU)</option></select></label></span>';
const NOCARD = "el(\"eyeKind\").value = \"cpu\"; el(\"eyeKind\").querySelector('option[value=\"card\"]').disabled = true;\n  showStealth();";
const noCardOff = (act) => NOCARD.replace("\n  showStealth();", `\n  for (const o of el("act").options) if (o.value === "${act}") o.disabled = true;\n  showStealth();`);
export const MUTANTS = [
    // 16.2's and 16.3's constants
    [CD, 'registeredAt: "5edbe0303"', 'registeredAt: "5edbe0304"'],
    [CD, 'rows: Object.freeze(["NODE-DAY", "GF", "EXACT-DAY", "SAME-DAY", "ORIENT", "D3-DAY"])', 'rows: Object.freeze(["NODE-DAY", "GF", "EXACT-DAY", "SAME-DAY", "D3-DAY"])'],
    [CD, 'integrity: Object.freeze(["NODE-DAY", "GF"])', 'integrity: Object.freeze(["NODE-DAY"])'],
    [CD, "pageDays: range(0, 10)", "pageDays: range(0, 9)"],
    [CD, "fullDays: range(0, 10)", "fullDays: range(1, 10)"],
    [CD, "seeds: range(DW.threat.seed0, DW.threat.seeds) })", "seeds: range(DW.threat.seed0 + 1, DW.threat.seeds) })"],
    [CD, 'threat: Object.freeze({ arm: "plain",', 'threat: Object.freeze({ arm: "static",'],
    [CD, "tol: 1e-9,", "tol: 1e-8,"],
    [CD, "tickMedian: 10,", "tickMedian: 11,"],
    [CD, "tickP95: 20,", "tickP95: 21,"],
    [CD, "frameMedian: 16.7,", "frameMedian: 16.8,"],
    [CD, "frameP95: 33 }", "frameP95: 34 }"],
    [CD, 'node: "brain/flyDay-stage8.node.json"', 'node: "brain/flyDay-stage8-node.json"'],
    // the day's threat (dayThreat)
    [CD, 'Array.from(active, (x) => (x ? "1" : "0")).join("")', 'Array.from(active, (x) => (x ? "0" : "1")).join("")'],
    [CD, "if (!Number.isInteger(seed)) throw new Error(`flyDayCpuDay.dayThreat: seed", "if (false) throw new Error(`flyDayCpuDay.dayThreat: seed"],
    [CD, 'if (typeof takeoff !== "boolean") throw new Error("flyDayCpuDay.dayThreat: takeoff', 'if (false) throw new Error("flyDayCpuDay.dayThreat: takeoff'],
    [CD, "if (!eye || !Array.isArray(units) || !units.length || !map || !cpu", "if (!eye || !Array.isArray(units) || !map || !cpu"],
    [CD, 'if (keyOf !== null && typeof keyOf !== "function") throw', "if (false) throw"],
    [CD, "spec, takeoff, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, ...(sceneOf", "spec, takeoff: true, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, ...(sceneOf"],
    [CD, "if (!c.equal) differ.push({ k: compared,", "if (c.equal) differ.push({ k: compared,"],
    [CD, "differ.push({ k: compared, cells: c.cells, max: c.max, first: c.first }); compared++; }", "differ.push({ k: compared, cells: c.cells, max: c.max, first: c.first }); }"],
    [CD, "if (rec.spikes > last) { spikeFrames.push(fi); last = rec.spikes; }", "if (rec.spikes > last) { spikeFrames.push(fi + 1); last = rec.spikes; }"],
    [CD, "...(keyOf ? { exact: { frames: compared, differ } } : {}) };", "...({ exact: { frames: compared, differ } }) };"],
    [CD, "d1: D.d1Of(run),", "d1: true,"],
    // the CPU orient act (orientActOnCpu)
    [CD, "if (!W.DAY_ORIENT.arms.includes(arm)) throw", "if (false) throw"],
    [CD, "key = keyView(lands);", 'key = keyView(W.landmarksOf(marks, "far"));'],
    [CD, "stop: () => (ticks !== null && tick >= ticks) || !!(stop && stop()),", "stop: () => !!(stop && stop()),"],
    [CD, "const d = now() - t1; ms.push(t.viewMs + t.stepMs);", "const d = now() - t1; ms.push(t.viewMs);"],
    [CD, "draw.push(d); whole.push(", "draw.push(0); whole.push("],
    [CD, "whole.push(t.viewMs + t.stepMs + d);", "whole.push(t.viewMs + t.stepMs);"],
    [CD, "if (pace) await pace(life);              // a page's slow motion", "if (pace) { await pace(life); await pace(life); }              // a page's slow motion"],
    [CD, "else if (yieldEach) await PC.yieldTurn(); // one turn", "else if (yieldEach && false) await PC.yieldTurn(); // one turn"],
    [CD, "if (onStep) await onStep(life, h);       // the day's hook", "if (onStep && false) await onStep(life, h);       // the day's hook"],
    [CD, "told: W.toldOf(fly), view, now,", "told: true, view, now,"],
    [CD, 'const rec = { seed, arm, fly, eye: "cpu", ...res, ms, draw, whole };', 'const rec = { seed, arm, fly, eye: "card", ...res, ms, draw, whole };'],
    [CD, "if (onLife) await onLife(rec);", "if (onLife && false) await onLife(rec);"],
    [CD, 'return { arm, fly, eye: "cpu", lives: out };', 'return { arm, fly, eye: "cpu", lives: out.slice(0, 1) };'],
    // the CPU day (dayOnCpu)
    [CD, 'if (!Array.isArray(units) || !units.length) throw new Error("flyDayCpuDay.dayOnCpu: units', 'if (!Array.isArray(units)) throw new Error("flyDayCpuDay.dayOnCpu: units'],
    [CD, "if (!kit || !kit.circuit) throw", "if (!kit) throw"],
    [CD, "const s = seeds ? { ...seeds } : Wh.daySeeds(k), les = Wh.lesionOf(lesion);", "const s = Wh.daySeeds(k), les = Wh.lesionOf(lesion);"],   // pure only: the gate's day 100 stops it
    [CD, "const s = seeds ? { ...seeds } : Wh.daySeeds(k), les = Wh.lesionOf(lesion);", "const s = seeds ? { ...seeds } : Wh.daySeeds(k), les = Wh.lesionOf({});"],
    [CD, 'reached = true; clock.push(Wh.spanOf("morning", 0, middleAt)); at = middleAt;', 'reached = true; clock.push(Wh.spanOf("morning", 0, middleAt)); at = middleAt + 1;'],
    [CD, "const teach = les.forage.length ? L.teachLesioned(kit.circuit, les.forage) : kit.teach,", "const teach = kit.teach,"],
    [CD, 'if (ev.kind === "smell") events.push(', 'if (ev.kind !== "smell") events.push('],
    [CD, "takeoff: !les.gfCut, now, pace, yieldEach, cpuOf,", "takeoff: true, now, pace, yieldEach, cpuOf,"],
    [CD, "seed: s.threat }], takeoff:", "seed: s.threat + 1 }], takeoff:"],
    [CD, "keepFrames: keyCheck, keyCheck, onState:", "keepFrames: keyCheck, keyCheck: false, onState:"],
    [CD, "onState: (r1, st) => { active.push(unitsString(st.active));", "onState: (r1, st) => { active.push(unitsString(st.active).slice(1));"],
    [CD, "if (r1.spikes > last) { spikeFrames.push(fi); last = r1.spikes; }", "if (r1.spikes > last) { spikeFrames.push(fi + 1); last = r1.spikes; }"],
    [CD, "rec.threat = { frames: out.threat.frames, active, spikeFrames };", "rec.threat = { frames: out.threat.frames, active, spikeFrames: [] };"],
    [CD, "at += out.threat.frames;", "at += out.threat.frames - 1;"],
    [CD, "if (stop && stop()) { halted = true; return; }", "if (false) { halted = true; return; }"],
    [CD, "const lib = L.chaseLibOf(les.chase), c = await P4.chaseActOnPage(", "const lib = L.chaseLibOf([]), c = await P4.chaseActOnPage("],
    [CD, "off: lib.off.slice() };", "off: [] };"],
    [CD, "onStep: async (life, h) => { if (life.t <= middleAt) rec.morning.phi.push(h.phi);", "onStep: async (life, h) => { if (life.t < middleAt) rec.morning.phi.push(h.phi);"],
    [CD, "if (life.t === middleAt) { await middle(); tEve = now(); }", "if (life.t === middleAt + 1) { await middle(); tEve = now(); }"],
    [CD, 'if (reached) clock.push(Wh.spanOf("evening", at, evening));', 'if (reached) clock.push(Wh.spanOf("evening", at, evening + 1));'],
    [CD, "out.early = !reached || halted || (!!out.orient.early && ticks === null);", "out.early = !reached || halted || !!out.orient.early;"],
    [CD, "if (portrait && !out.early) {", "if (portrait) {"],
    [CD, "out.portrait = { hash: P.hash, segments: P.segments, strokes:", "out.portrait = { hash: P.hash, segments: P.segments + 1, strokes:"],
    [CD, 'if (onAct) await onAct("night", out.portrait);', 'if (onAct && false) await onAct("night", out.portrait);'],
    [CD, "actMs.threat = now() - ta;", "void ta;"],
    [CD, "if (tEve !== null) actMs.evening = now() - tEve;", "if (false) actMs.evening = now() - tEve;"],
    [CD, "out.actMs = actMs;", "out.actMs = {};"],
    [CD, "out.threatCpu = { n: t.n, maxOff: t.maxOff, margin: t.margin,", "out.threatCpu = { n: t.n, maxOff: t.maxOff, margin: t.margin / 2,"],
    // flyDayWhole: dayInNode's threat and threatOk
    [WH, "if (threat !== null && !threatOk(threat, s.threat, !les.gfCut)) throw", "if (false) throw"],
    [WH, "threatOk(threat, s.threat, !les.gfCut)", "threatOk(threat, s.threat, true)"],
    [WH, 'if (threat) { clock.push(spanOf("threat", at, threat.frames)); at += threat.frames;', 'if (threat) { clock.push(spanOf("threat", at, threat.frames)); at += threat.frames - 1;'],
    [WH, "active: threat.active.slice(), spikeFrames: threat.spikeFrames.slice() }; }", "active: threat.active, spikeFrames: threat.spikeFrames.slice() }; }"],
    [WH, "...(threat ? { threat } : {}) };", "...({}) };"],
    [WH, "return !!t && t.seed === seed && t.takeoff === takeoff &&", "return !!t && t.takeoff === takeoff &&"],
    [WH, "return !!t && t.seed === seed && t.takeoff === takeoff &&", "return !!t && t.seed === seed &&"],
    [WH, "t.active.length === t.frames && t.active.every(", "t.active.length >= t.frames - 1 && t.active.every("],
    [WH, "/^[01]+$/.test(x)", "/^[012]+$/.test(x)"],
    [WH, "f >= 0 && f < t.frames && (i === 0", "f >= 0 && f <= t.frames && (i === 0"],
    [WH, "(i === 0 || f > t.spikeFrames[i - 1])", "(i === 0 || f >= t.spikeFrames[i - 1])"],
    [WH, "Number.isInteger(t.frames) && t.frames > 0 &&", "Number.isInteger(t.frames) && t.frames >= 0 &&"],
    // flyDayCpuPage: cpuActOnPage's takeoff and onState
    [PC, 'if (typeof takeoff !== "boolean") throw new Error("cpuActOnPage: takeoff', 'if (false) throw new Error("cpuActOnPage: takeoff'],
    [PC, 'if (onState !== null && typeof onState !== "function") throw', "if (false) throw"],
    [PC, "rec.ms.draw = now() - t1; rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);\n                if (onState) await onState(rec, st);",
        "if (onState) await onState(rec, st);\n                rec.ms.draw = now() - t1; rec.ms.whole = rec.ms.frame + rec.ms.draw; frameMs.push(rec.ms.whole);"],
    [PC, "spec, takeoff, lead, map, model:", "spec, takeoff: true, lead, map, model:"],
    [PC, "takeoff = Cpu.CPU_EYE.takeoff, onState = null }) {", "takeoff = false, onState = null }) {"],
    // the node runner
    [RN, '"brain/flyDayCpuDay.mjs", "brain/flyDayWhole.mjs", ', '"brain/flyDayCpuDay.mjs", '],
    [RN, "flights: Object.freeze(TRY4B.days.map((s) => s.threat)) });", "flights: Object.freeze(TRY4B.days.map((s) => s.threat + 1)) });"],
    [RN, "full: CD.CPU_DAY.fullDays.includes(k) }))];", "full: k < 9 }))];"],
    [RN, "const t = await CD.dayThreat(seed, { takeoff: true, eye: C.eye,", "const t = await CD.dayThreat(seed, { takeoff: false, eye: C.eye,"],
    [RN, "th = await CD.dayThreat(s.threat, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu });", "th = await CD.dayThreat(s.threat, { takeoff: true, eye: C.eye, units: C.units, map: C.map, cpu: C.cpu, keyOf: (sc, P) => C.cpu.view(sc, P).values });"],
    [RN, "forage: { g: Fo.goOf(d.forage), flowers: Fo.flowersOf(d.forage),", "forage: { g: Fo.flowersOf(d.forage), flowers: Fo.goOf(d.forage),"],
    [RN, "portrait: { hash: P.hash, segments: P.segments },", "portrait: { hash: P.hash, segments: P.strokes.length },"],
    [RN, "evening: d.record.evening.phi.slice() }", "evening: d.record.morning.phi.slice() }"],
    [RN, "chase: { seed: d.seeds.chase, scores: d.chase, trace: d.chaseTrace }", "chase: { seed: d.seeds.orient, scores: d.chase, trace: d.chaseTrace }"],
    [RN, "if (got.has(kk)) throw", "if (false) throw"],
    [RN, "if (got.size !== jobs.length) throw", "if (false) throw"],
    [RN, "tryout === registered", "tryout && registered"],
    [RN, 'a.some((x) => x.startsWith("--") && !known.has(x))', "false"],
    [RN, "!(Number.isInteger(workers) && workers >= 1)", "!(workers >= 1)"],
    [RN, '--registered | --tryout [--workers N]"); process.exit(2); }', '--registered | --tryout [--workers N]"); process.exit(3); }'],
    [RN, 'process.send({ kind: "done", w, n }, () => process.disconnect());', 'process.send({ kind: "done", w, n: n + 1 }, () => process.disconnect());'],
    [RN, "code === 0 && done && done.n === got.length ? resolve(got)", "code === 0 && done ? resolve(got)"],
    [RN, "fullDays: tryout ? [0, 1] : CD.CPU_DAY.fullDays", "fullDays: CD.CPU_DAY.fullDays"],
    [RN, "sha256: shaOf([CD.CPU_DAY.files.key4b])[CD.CPU_DAY.files.key4b] }", "sha256: null }"],
    [RN, 'cpu = Cpu.makeCpuEye(eye), units = loadUnits("R").map(', 'cpu = Cpu.makeCpuEye(eye), units = loadUnits("L").map('],
    [RN, "weights: committedWeights().weights[Wh.DAY_WHOLE.orient.fly], kit: committedKit().kit };", 'weights: committedWeights().weights["PLASTIC-2"], kit: committedKit().kit };'],
    // the reader
    [AG, 'export const SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"])', 'export const SIX = Object.freeze(["orient", "home", "out", "closest", "offset"])'],
    [AG, '"leadFrames", "d1", "active", "spikeFrames"]', '"leadFrames", "d1", "spikeFrames"]'],
    [AG, "STAGE8 = Object.freeze({ units: 57,", "STAGE8 = Object.freeze({ units: 56,"],
    [AG, "return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / r; };", "return Math.abs(d) / r; };"],
    [AG, "if (St.storedAt(k, x.leadFrames, x.takeoffFrame)) out.push(k);", "if (St.storedAt(k, x.leadFrames, null)) out.push(k);"],
    [AG, "t.active.every((u) => u.length === STAGE8.units)", "t.active.every((u) => u.length > 0)"],
    [AG, 'if (N.tryout !== false) bad.push("a TRYOUT node file', 'if (N.tryout === "x") bad.push("a TRYOUT node file'],
    [AG, "if (!N.modules || MODULES.some((m) => !hex64(N.modules[m])))", "if (!N.modules || MODULES.slice(3).some((m) => !hex64(N.modules[m])))"],
    [AG, "if (!N.key4b || N.key4b.path !== U.files.key4b || !hex64(N.key4b.sha256))", "if (!N.key4b || !hex64(N.key4b.sha256))"],
    [AG, "if (J(N.fullDays) !== J(U.fullDays)) bad.push", "if (false) bad.push"],
    [AG, "(U.fullDays.includes(k) ? okFull(d.full) : d.full === undefined)", "(U.fullDays.includes(k) ? okFull(d.full) : true)"],
    [AG, "Wh.clockOk(d.clock) && !d.clock[2].absent && !!d.threat && d.clock[2].ticks === d.threat.frames", "Wh.clockOk(d.clock) && !d.clock[2].absent && !!d.threat"],
    [AG, "f.phi.evening.length === STAGE8.evening", "f.phi.evening.length >= STAGE8.evening - 1"],
    [AG, "if (P.device !== null) bad.push", 'if (P.device === "x") bad.push'],
    [AG, 'd.eye === "cpu" && d.early === false &&', "d.early === false &&"],
    [AG, 'd.eye === "cpu" && d.early === false &&', 'd.eye === "cpu" &&'],
    [AG, "Array.isArray(d.lesion.chase) && !d.lesion.chase.length &&", "Array.isArray(d.lesion.chase) &&"],
    [AG, "okMs(d.orient.whole, STAGE8.ticks)", "okMs(d.orient.whole, d.orient.whole.length)"],
    [AG, "J(d.threat.stored.map((s) => s && s.k)) === J(storedFramesOf(d.threat))", "d.threat.stored.length > 0"],
    [AG, 'd.threat.stored.every((s) => !!s.key && typeof s.key.equal === "boolean")', "true"],
    [AG, "fin(d.threatCpu.setupMs) && fin(d.threatCpu.keySeconds)", "fin(d.threatCpu.setupMs)"],
    [AG, "if (!keyFile) miss.push(", "if (false) miss.push("],
    [AG, "for (const f of SIX) if (!Object.is(d.orient[f], b.orient[f]))", "for (const f of SIX) if (!(Math.abs(d.orient[f] - b.orient[f]) < 1e-9))"],
    [AG, "for (const f of FORAGE5) if (", "for (const f of FORAGE5.slice(1)) if ("],
    [AG, "J(d.clock) !== J(clockWithThreat(b.clock, d.threat.frames))", "J(d.clock.slice(0, 3)) !== J(clockWithThreat(b.clock, d.threat.frames).slice(0, 3))"],
    [AG, "for (const i of [3, 4])", "for (const i of [3])"],
    [AG, "if (!f || THREAT_SAME.some((x) => J(d.threat[x]) !== J(f[x])))", "if (!f)"],
    [AG, "!rerunGf(d.threat, page.nUnits).equal", "!rerunGf(d.threat, page.nUnits * 2).equal"],   // first written as nUnits + 1, which is equivalent: the re-run spikes the same with 56, 57 or 58 units (16.7)
    [AG, "per.every((x) => x.whole && x.differ === 0)", "per.every((x) => x.differ === 0)"],
    [AG, "fo = card3Rows({ card: { days: [n.full.forage] } }, { lives: [d.forage] })", "fo = card3Rows({ card: { days: [d.forage] } }, { lives: [d.forage] })"],
    [AG, "ch = card4Near({ card: { lives: [n.full.chase] } }, { lives: [d.chase] })", "ch = card4Near({ card: { lives: [d.chase] } }, { lives: [d.chase] })"],
    [AG, 'const th = ["nAct", "spikes", "firstSpikeFrame", "takeoffFrame", "frames"]', 'const th = ["spikes", "firstSpikeFrame", "takeoffFrame", "frames"]'],
    [AG, "clock = J(d.clock) === J(n.clock);", "clock = true;"],
    [AG, 'x === "offset" ? angleDiff(d.orient[x], n.orient[x], true)', 'x === "offset" ? angleDiff(d.orient[x], n.orient[x])'],
    [AG, "const e = angleDiff(x, q[t]);", "const e = Math.abs(x - q[t]);"],
    [AG, "if (!(e <= 1e-9) && over9 === null) over9 = t + 1;", "if (!(e <= 1e-9) && over9 === null) over9 = t;"],
    [AG, "held: o.outEqual && five && phi", "held: five && phi"],
    [AG, 'five = SIX.filter((x) => x !== "out").every(', 'five = SIX.filter((x) => x !== "out" && x !== "home").every('],
    [AG, "phi = o.phi.ticks === STAGE8.ticks && o.phi.largest <= tol", "phi = o.phi.ticks === STAGE8.ticks && o.phi.largest <= tol * 10"],
    [AG, "held: medianOf(a) <= med && nearestRank(a, 0.95) <= p95 }", "held: medianOf(a) <= med }"],
    [AG, "held: medianOf(a) <= med && nearestRank(a, 0.95) <= p95 }", "held: medianOf(a) <= med && nearestRank(a, 0.9) <= p95 }"],
    [AG, "d.orient.whole), B8.tickMedian, B8.tickP95)", "d.orient.whole), B8.tickP95, B8.tickP95)"],
    [AG, "d.threat.ms.map((m) => m.whole)), B8.frameMedian", "d.threat.ms.map((m) => m.frame)), B8.frameMedian"],
    [AG, 'if (!nodeDay || !gf) return "NOT WEIGHED";', 'if (!nodeDay) return "NOT WEIGHED";'],
    [AG, 'return exact && same && orient && d3 ? "SUPPORTED"', 'return exact && same && orient ? "SUPPORTED"'],
    [AG, 'if (!ni.ok || !pi.ok) { lines.push("VERDICT: NOT WEIGHED (a run file', 'if (!ni.ok && !pi.ok) { lines.push("VERDICT: NOT WEIGHED (a run file'],
    [AG, 'if (!nd.held || !gf.held) { lines.push("VERDICT: NOT WEIGHED (an integrity row missed)");', 'if (!nd.held && !gf.held) { lines.push("VERDICT: NOT WEIGHED (an integrity row missed)");'],
    [AG, "by its difference on ${cnt(or.days, (x) => x.outWithin)}", "by its difference on ${cnt(or.days, (x) => x.outEqual)}"],
    [AG, 'forage ${fo ? "the same by C1" : "not the same by C1"}', 'forage ${fo ? "not the same by C1" : "the same by C1"}'],
    [AG, "!== (node.modules || {})[m]);", "=== (node.modules || {})[m]);"],
    [AG, 'key4bSha: createHash("sha256").update(keyText).digest("hex"),', "key4bSha: node.key4b.sha256,"],
    [AG, '<node json> <page json>"); process.exit(2); }', '<node json> <page json>"); process.exit(1); }'],
    // the command (tools/ship/flyDay.mjs --stage 8)
    [CMD, 'if (stage === "8" && lead !== null) return bad(', 'if (stage === "8" && lead === "x") return bad('],
    [CMD, 'if (stage === "8" && v["--size"] !== undefined) return bad(', "if (false) return bad("],
    [CMD, 'if (stage === "8" && flags.has("--hardware")) return bad(', "if (false) return bad("],
    [CMD, '&& stage !== "6" && stage !== "8") return bad(', '&& stage !== "6") return bad('],
    [CMD, "6 (section 14) or 8 (section 16)", "6 (section 14) or 7 (section 16)"],
    [CMD, "{ days: [0, 1], seeds: TRY4B.days.map((x) => ({ ...x })), middleAt:", "{ days: [0, 1], seeds: TRY4B.days.map((x) => ({ ...x, threat: x.threat + 2 })), middleAt:"],
    [CMD, ": { days: CD.CPU_DAY.pageDays.slice(), seeds: null,", ": { days: CD.CPU_DAY.pageDays, seeds: null,"],
    [CMD, ": { days: CD.CPU_DAY.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });", ": { days: CD.CPU_DAY.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: 1500 });"],
    [CMD, "if ((lesions !== null || days !== null) && !tryout) throw", "if (false) throw"],
    [CMD, "args: { ...d, ...(lesions ? { lesions } : {}), units:", "args: { ...d, units:"],
    [CMD, "script: PAGE_SCRIPT_8 });", "script: PAGE_SCRIPT_6 });"],
    [CMD, "weights: Array.from(weights), middleAt: d.middleAt, ticksCut: d.ticks, days: page.days", "weights: Array.from(weights), middleAt: d.middleAt, ticksCut: null, days: page.days"],
    [CMD, 'round: "fly-day-stage8", section: CD.CPU_DAY.section, registration: CD.REGISTRATION, path: "page",', 'round: "fly-day-stage8", section: CD.CPU_DAY.section, registration: CD.REGISTRATION, path: "pages",'],
    [CMD, "weights: Array.from(weights), middleAt: d.middleAt", "weights: [], middleAt: d.middleAt"],
    [CMD, "canvases, keyCheck: true, onAct:", "canvases, keyCheck: false, onAct:"],
    [CMD, "P.dayOnCpu({ units: a.units, weights: a.weights, kit, k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, lesion:", "P.dayOnCpu({ units: a.units, weights: a.weights, kit, k: a.days[i], seeds: null, lesion:"],   // pure only: read in the text; in the page it would run the registered days
    [CMD, "page days on the CPU${r.tryout", "page days on the card${r.tryout"],
    [CMD, '${o.opts.stage === "6" || o.opts.stage === "8" ? "no browser page here" : "no WebGPU page here"}', '${o.opts.stage === "6" ? "no browser page here" : "no WebGPU page here"}'],
    // fly-day.html (its text)
    [HTML, 'el("eyeControls").style.display = a === "threat" || a === "orient" || a === "day" ? "" : "none";', 'el("eyeControls").style.display = a === "threat" || a === "orient" ? "" : "none";'],
    [HTML, 'const cpuDay = (a === "orient" || a === "day") && el("eyeKind").value === "cpu";', 'const cpuDay = a === "orient" && el("eyeKind").value === "cpu";'],
    [HTML, "const r = await CD.orientActOnCpu({ weights: weights[fly] || null, fly, lives: [seed], arm, canvases,", 'const r = await CD.orientActOnCpu({ weights: weights[fly] || null, fly, lives: [seed], arm: "far", canvases,'],
    [HTML, "keyCheck: false, onAct })   // stage 8: no card", "keyCheck: true, onAct })   // stage 8: no card"],
    [HTML, "for (const k of CD.CPU_DAY.pageDays) {", "for (const k of [0]) {"],
    [HTML, "so every act runs on the CPU: the threat on the CPU eye (stage 6)", "so the threat runs on the CPU eye (stage 6)"],
    [HTML, NOCARD, noCardOff("day")],
    [HTML, `${SW}\n  <span id="threatControls">`, `<span id="threatControls">\n  ${SW}`],
    [HTML, '<p id="cpuDayText" style="display:none">On the CPU (stage 8)', '<p id="cpuDayText">On the CPU (stage 8)'],
    [HTML, "if (!device) noCard();", "if (!device && false) noCard();"],
    [HTML, 'await (el("eyeKind").value === "cpu" ? measureDayCpu() : measureDay())', "await measureDay()"],
];
// the page's side (the CPU orient act and day in Chromium with no device, the command's page script, the runner's try-out, fly-day.html's switch and start), against the page gate's stage-8 sections
export const PAGE_MUTANTS = [
    [HTML, 'el("eyeControls").style.display = a === "threat" || a === "orient" || a === "day" ? "" : "none";', 'el("eyeControls").style.display = a === "threat" || a === "orient" ? "" : "none";'],
    [HTML, 'if (el("eyeKind").value === "cpu") {   // stage 8', 'if (el("eyeKind").value === "cpux") {   // stage 8'],
    [HTML, NOCARD, noCardOff("orient")],
    [HTML, "so every act runs on the CPU: the threat on the CPU eye (stage 6)", "so the threat runs on the CPU eye (stage 6)"],
    [HTML, 'el("cpuDayText").style.display = cpuDay ? "" : "none";', 'el("cpuDayText").style.display = "none";'],
    [HTML, 'a === "orient" ? "Measure the 2 card lives on the CPU" : "Measure the 10 days on the CPU"', 'a === "orient" ? "Measure the 2 card lives" : "Measure the 10 days on the CPU"'],
    [HTML, 'el("eyeKind").onchange = showStealth;', 'el("eyeKind").onchange = null;'],
    [CD, "else if (yieldEach) await PC.yieldTurn(); // one turn", "else if (yieldEach && false) await PC.yieldTurn(); // one turn"],
    [CD, "if (g) {\n                    S.drawTop(g.top,", "if (g && false) {\n                    S.drawTop(g.top,"],
    [CD, "key = keyView(lands);", 'key = keyView(W.landmarksOf(marks, arm === "far" ? "near" : "far"));'],
    [CD, "takeoff: !les.gfCut, now, pace, yieldEach, cpuOf,", "takeoff: true, now, pace, yieldEach, cpuOf,"],
    [CD, "const teach = les.forage.length ? L.teachLesioned(kit.circuit, les.forage) : kit.teach,", "const teach = kit.teach,"],
    [CD, "const lib = L.chaseLibOf(les.chase), c = await P4.chaseActOnPage(", "const lib = L.chaseLibOf([]), c = await P4.chaseActOnPage("],
    [CD, "at += out.threat.frames;", "at += out.threat.frames - 1;"],
    [CMD, "canvases, keyCheck: true, onAct:", "canvases, keyCheck: false, onAct:"],
    [CMD, "lesion: a.lesions ? a.lesions[i] : {}, middleAt:", "lesion: {}, middleAt:"],
    [CMD, "lesion: a.lesions ? a.lesions[i] : {}, middleAt: a.middleAt, ticks: a.ticks,", "lesion: a.lesions ? a.lesions[i] : {}, middleAt: 1000, ticks: a.ticks,"],
    [CMD, "machine: { cores: K.cores(), load: { before, after: K.loadavg() } }, nUnits: units.length, weights: Array.from(weights)", "machine: null, nUnits: units.length, weights: Array.from(weights)"],
    [RN, 'process.send({ kind: "done", w, n }, () => process.disconnect());', 'process.send({ kind: "done", w, n: n + 1 }, () => process.disconnect());'],
    [RN, "keyOf = (scene, P) => Cpu.keyValuesFor(scene, P, C.eye)) {", "keyOf = null) {"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
let green = 0, missing = 0, ran = 0, skipped = 0, stalled = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, gate = which === "pure" ? [GATE] : [PAGE, "--8-only"], tag = which === "pure" ? "M" : "P";
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        if (part && i % part[1] !== part[0] - 1) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no browser page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, to));
        try {
            // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
            const r = spawnSync(process.execPath, gate, { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 900000 : 1800000 }), stall = r.status === null, red = !stall && r.status !== 0;
            if (stall) stalled++; else if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 100)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed), ${skipped} skipped (no browser)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
