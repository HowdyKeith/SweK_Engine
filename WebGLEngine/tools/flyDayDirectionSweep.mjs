// WebGLEngine/tools/flyDayDirectionSweep.mjs -- the sabotage sweep of A Day in the Life, stage 7 (brain/FLY_DAY_DEMO_WIP.md section 15): MUTANTS against the pure gate
// tools/ship/flyDayDirection-selfcheck.mjs. Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyDayDirectionSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)]
// No mutant here makes the gate run a registered flight. The gate runs flights on the try-out seeds alone (101 to 105, written in the gate itself, which refuses any other seed before it runs a flight),
// spawns the runner only with no --out (its refusal, exit 2), never runs the fetch's main, and reads no fetched circuit. No mutant touches the gate.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayDirection-selfcheck.mjs");
const DM = "brain/flyDayDirection.mjs", RN = "tools/flyDayDirectionRun.mjs", AG = "tools/flyDayStage7Agg.mjs", FT = "tools/flyDayDirectionFetch.mjs";
export const MUTANTS = [
    // 15.2's fixed choices
    [DM, "registeredAt: \"dc6419fe3\"", "registeredAt: \"dc6419fe4\""],
    [DM, "rows: Object.freeze([\"FETCH\", \"GF-SAME\", \"GRADIENT\", \"FRONT\", \"REAR\"])", "rows: Object.freeze([\"FETCH\", \"GF-SAME\", \"GRADIENT\", \"FRONT\"])"],
    [DM, "predicted: Object.freeze([\"FLAT\"])", "predicted: Object.freeze([])"],
    [DM, "types: Object.freeze([\"LC4\", \"DNp01\", \"DNp02\", \"DNp04\", \"DNp11\"])", "types: Object.freeze([\"LC4\", \"DNp01\", \"DNp04\", \"DNp02\", \"DNp11\"])"],
    [DM, "backward: \"DNp02\", forward: \"DNp11\"", "backward: \"DNp11\", forward: \"DNp02\""],
    [DM, "flat: Object.freeze([\"DNp01\", \"DNp04\"])", "flat: Object.freeze([\"DNp01\"])"],
    [DM, "    side: \"R\",\n", "    side: \"L\",\n"],
    [DM, "az: Object.freeze({ front: 20, side: 60, rear: 100 })", "az: Object.freeze({ front: 25, side: 60, rear: 100 })"],
    [DM, "az: Object.freeze({ front: 20, side: 60, rear: 100 })", "az: Object.freeze({ front: 20, side: 60, rear: 95 })"],
    [DM, "az: Object.freeze({ front: 20, side: 60, rear: 100 })", "az: Object.freeze({ front: 20, side: 61, rear: 100 })"],
    [DM, "kind: \"loom\", lead: Cpu.CPU_EYE.lead, takeoff: Cpu.CPU_EYE.takeoff", "kind: \"loom\", lead: \"none\", takeoff: Cpu.CPU_EYE.takeoff"],
    [DM, "kind: \"loom\", lead: Cpu.CPU_EYE.lead, takeoff: Cpu.CPU_EYE.takeoff", "kind: \"loom\", lead: Cpu.CPU_EYE.lead, takeoff: false"],
    [DM, "seeds: Object.freeze(range(91, 100))", "seeds: Object.freeze(range(91, 99))"],
    [DM, "tryoutSeeds: Object.freeze(range(101, 105))", "tryoutSeeds: Object.freeze(range(101, 104))"],
    [DM, "throwaway: Object.freeze(range(86, 90))", "throwaway: Object.freeze(range(86, 89))"],
    [DM, "rho02Max: -0.3,", "rho02Max: -0.2,"],
    [DM, "rho11Min: 0.3,", "rho11Min: 0.2,"],
    [DM, "flatAbs: 0.3,", "flatAbs: 0.4,"],
    [DM, "frontMin: 9,", "frontMin: 8,"],
    [DM, "rearMin: 9,", "rearMin: 8,"],
    [DM, "of: 10 })", "of: 9 })"],
    [DM, "sha256: \"2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2\"", "sha256: \"2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b3\""],
    [DM, "rows: 25568639 }", "rows: 25568640 }"],
    [DM, "circuit: \"vendor/male-cns/lc4-direction-circuit.json\"", "circuit: \"vendor/male-cns/lc4-direction.json\""],
    // the LC4 units
    [DM, "az = (dx - dy) * r2 * degPerColumn, el = (dx + dy) * r2 * degPerColumn;\n    return", "az = (dx + dy) * r2 * degPerColumn, el = (dx - dy) * r2 * degPerColumn;\n    return"],
    [DM, "export function placeAbout(center, p, { degPerColumn = 5,", "export function placeAbout(center, p, { degPerColumn = 4.5,"],
    [DM, "y: (frameH - 1) / 2 - el / degPerPixel", "y: (frameH - 1) / 2 + el / degPerPixel"],
    [DM, "c.type === \"LC4\" && c.side === side && c.lo && Number.isFinite(c.lo.x)", "c.type === \"LC4\" && c.side !== side && c.lo && Number.isFinite(c.lo.x)"],
    [DM, "const p = placeAbout(center, c.lo, opts);", "const p = placeAbout(center, { x: c.lo.y, y: c.lo.x }, opts);"],
    [DM, "if (p.x < 0 || p.x > frameW - 1 || p.y < 0 || p.y > frameH - 1) { dropped++; continue; }", "if (p.x < 0 || p.x > frameW - 1 || p.y < 0 || p.y > frameH - 1) { dropped++; }"],
    [DM, "{ center } = M.latticeUnits(retino, { side, ...opts });", "{ center } = M.latticeUnits(retino, { side: \"L\", ...opts });"],
    // the layer
    [DM, "rfSide = M.PARAMS.rfSide } = {}) {", "rfSide = 90 } = {}) {"],
    [DM, "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);", "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);"],
    [DM, "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);", "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = boxAt(t.Iv, cr, o + 12);"],
    [DM, "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Iv, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);", "const o = 16 * k, Lr = boxAt(t.Ih, cr, o), Ll = -boxAt(t.Ih, cr, o + 4), Ld = boxAt(t.Ih, cr, o + 8), Lu = -boxAt(t.Iv, cr, o + 12);"],
    [DM, "a[k] = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu);", "a[k] = pos(Lr) + pos(Ll) + pos(Ld);"],
    [DM, "a[k] = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu);", "a[k] = pos(Lr + Ll + Ld + Lu);"],
    [DM, "out[4 * k + 1] = -boxAt(t.Ih, cr, o + 4);", "out[4 * k + 1] = boxAt(t.Ih, cr, o + 4);"],
    [DM, "if (!t || !t.Ih || !t.Iv || t.Ih.length !== size || t.Iv.length !== size) throw", "if (!t || !t.Ih || !t.Iv) throw"],
    [DM, "if (!Array.isArray(units) || !units.length) throw new Error(\"flyDayDirection.createLc4Layer: units", "if (!Array.isArray(units)) throw new Error(\"flyDayDirection.createLc4Layer: units"],
    // the weights and the read-out
    [DM, "x.type === type && x.somaSide === side).map((x) => x.bodyId)", "x.type === type).map((x) => x.bodyId)"],
    [DM, "if (post.has(to) && at.has(pre)) w[at.get(pre)] += n;", "if (post.has(to) && at.has(pre)) w[at.get(pre)] = n;"],
    [DM, "if (post.has(to) && at.has(pre)) w[at.get(pre)] += n;", "if (at.has(pre)) w[at.get(pre)] += n;"],
    [DM, "if (at.size !== ids.length) throw new Error(\"flyDayDirection.weightsOf: the bodies are not distinct\");", ""],
    [DM, "if (!(sw > 0) || !(Number.isInteger(from) && Number.isInteger(to)) || to < from) return null;", "if (!(Number.isInteger(from) && Number.isInteger(to)) || to < from) return null;"],
    [DM, "for (let t = from; t <= to; t++) { const a = acts[t];", "for (let t = from; t < to; t++) { const a = acts[t];"],
    [DM, "for (let t = from; t <= to; t++) { const a = acts[t];", "for (let t = from + 1; t <= to; t++) { const a = acts[t];"],
    [DM, "    return s / sw;\n}", "    return s;\n}"],
    [DM, "if (from < 0 || to >= acts.length) throw", "if (from < 0) throw"],
    [DM, "d02 > d11 ? \"BACKWARD\" : d11 > d02 ? \"FORWARD\" : \"NONE\"", "d02 >= d11 ? \"BACKWARD\" : d11 > d02 ? \"FORWARD\" : \"NONE\""],
    [DM, "d02 > d11 ? \"BACKWARD\" : d11 > d02 ? \"FORWARD\" : \"NONE\"", "d02 > d11 ? \"FORWARD\" : d11 > d02 ? \"BACKWARD\" : \"NONE\""],
    [DM, "const from = leadFrames, to = firstSpikeFrame, Dk", "const from = 0, to = firstSpikeFrame, Dk"],
    [DM, "const from = leadFrames, to = firstSpikeFrame, Dk", "const from = leadFrames, to = acts.length - 1, Dk"],
    [DM, "if (firstSpikeFrame === null) return { from: leadFrames, to: null, D: nulls, call: \"NONE\", why: \"the Giant Fiber did not spike\" };", ""],
    [DM, "const call = callOf(Dk[DIRECTION.backward], Dk[DIRECTION.forward]);", "const call = callOf(Dk[DIRECTION.forward], Dk[DIRECTION.backward]);"],
    // Spearman's rho
    [DM, "const avg = (i + j) / 2 + 1;", "const avg = i + 1;"],
    [DM, "sort((a, b) => v[a] - v[b] || a - b)", "sort((a, b) => v[b] - v[a] || a - b)"],
    [DM, "while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++;", ""],
    [DM, "if (!v.every((x) => Number.isFinite(x))) throw new Error(\"flyDayDirection.ranks: finite numbers only\");", ""],
    [DM, "return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : null;", "return saa > 0 ? sab / Math.sqrt(saa * sbb) : null;"],
    [DM, "x.length !== y.length || x.length < 3) throw", "x.length !== y.length || x.length < 2) throw"],
    [DM, "return pearson(ranks(x), ranks(y));", "return pearson(x, y);"],
    // the flights
    [DM, "return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: g.el, speed: g.speed });", "return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: 0, speed: g.speed });"],
    [DM, "return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: g.el, speed: g.speed });", "return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: g.el, speed: 30 });"],
    [DM, "return Object.freeze({ kind: DIRECTION.kind, seed, az: DIRECTION.az[arm], el: g.el, speed: g.speed });", "return Object.freeze({ kind: DIRECTION.kind, seed, az: g.az, el: g.el, speed: g.speed });"],
    [DM, "if (!DIRECTION.arms.includes(arm)) throw new Error(`flyDayDirection.directionSpec: arm ${arm} -- front, side or rear`);", ""],
    [DM, "return DIRECTION.arms.flatMap((arm) => seeds.map((seed) => ({ seed, arm })));", "return seeds.flatMap((seed) => DIRECTION.arms.map((arm) => ({ seed, arm })));"],
    [DM, "acts.push(Array.from(layer.read(model.tables()))); return st; } } : model;", "acts.push(Array.from(layer.read(model.tables()))); return acts.length === 120 ? { ...st, nAct: st.nAct + 1 } : st; } } : model;"],
    [DM, "acts.push(Array.from(layer.read(model.tables()))); return st; } } : model;", "acts.push(Array.from(layer.read(model.tables()), () => 0)); return st; } } : model;"],
    [DM, "const stepper = layer ? { step(img) { const st = model.step(img); acts.push(Array.from(layer.read(model.tables()))); return st; } } : model;", "const stepper = layer ? { step(img) { acts.push(Array.from(layer.read(model.tables()))); return model.step(img); } } : model;"],
    [DM, "const run = await D.runThreat({ spec, takeoff: DIRECTION.takeoff, lead: DIRECTION.lead, map, model: stepper,", "const run = await D.runThreat({ spec, takeoff: DIRECTION.takeoff, lead: \"runup\", map, model: stepper,"],
    // the reader's arithmetic
    [DM, "const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o);", "const o = JSON.parse(text); delete o.name; return JSON.stringify(o);"],
    [DM, "d4 = new Set(circuit.neurons.filter((x) => x.type === \"DNp04\").map((x) => x.bodyId));", "d4 = new Set(circuit.neurons.filter((x) => x.type !== \"LC4\").map((x) => x.bodyId));"],
    [DM, "c.sources.weights.sha256 === T.weights.sha256 && c.sources.weights.rows === T.weights.rows,", "c.sources.weights.sha256 === T.weights.sha256,"],
    [DM, "add(\"the extract ran twice and gave the same circuit but for fetchedAt\", ex.length === 2 && ex[0].canonical === ex[1].canonical,", "add(\"the extract ran twice and gave the same circuit but for fetchedAt\", ex.length >= 1,"],
    [DM, "add(\"the committed circuit is that circuit\", ex.length === 2 && ex[0].canonical === mine,", "add(\"the committed circuit is that circuit\", ex.length === 2,"],
    [DM, "add(\"the circuit's types are the five\", JSON.stringify(c.types) === JSON.stringify(DIRECTION.types),", "add(\"the circuit's types are the five\", true,"],
    [DM, "add(\"its LC4-onto-DNp04 edges are lc4-loom-circuit.json's\", a.length === b.length && a.every((x, i) => x === b[i]),", "add(\"its LC4-onto-DNp04 edges are lc4-loom-circuit.json's\", a.length === b.length,"],
    [DM, "add(\"its LC4 cells are the retinotopy file's\", l1.length === l2.length && l1.every((x, i) => x === l2[i]),", "add(\"its LC4 cells are the retinotopy file's\", l1.length >= l2.length - 1,"],
    [DM, "rt.annotations && rt.weights && rt.annotations.sha256 === T.annotations.sha256 && rt.weights.sha256 === T.weights.sha256,", "rt.annotations && rt.weights && rt.annotations.sha256 === T.annotations.sha256,"],
    [DM, "return { held: checks.every((x) => x.held), checks };", "return { held: checks.slice(0, 7).every((x) => x.held), checks };"],
    [DM, "&& a.firstSpikeFrame === b.firstSpikeFrame && a.takeoffFrame === b.takeoffFrame).length;", "&& a.firstSpikeFrame === b.firstSpikeFrame).length;"],
    [DM, "return { held: pairs.length > 0 && same === pairs.length, same, of: pairs.length };", "return { held: same === pairs.length, same, of: pairs.length };"],
    [DM, "a.spikes.length === b.spikes.length && a.spikes.every((s, i) => Object.is(s, b.spikes[i]))", "a.spikes.length === b.spikes.length"],
    [DM, "c.type === \"LC4\" && c.side === side && c.inside === true), ids", "c.type === \"LC4\" && c.side === side), ids"],
    [DM, "az = cells.map((c) => (side === \"L\" ? -c.az : c.az));", "az = cells.map((c) => c.az);"],
    [DM, "r[DIRECTION.backward] <= b.rho02Max && r[DIRECTION.forward] >= b.rho11Min;", "r[DIRECTION.backward] < b.rho02Max && r[DIRECTION.forward] >= b.rho11Min;"],
    [DM, "r[DIRECTION.backward] <= b.rho02Max && r[DIRECTION.forward] >= b.rho11Min;", "r[DIRECTION.backward] <= b.rho02Max && r[DIRECTION.forward] > b.rho11Min;"],
    [DM, "const FRONT = calls.front.length === b.of && n(calls.front, \"BACKWARD\") >= b.frontMin", "const FRONT = n(calls.front, \"BACKWARD\") >= b.frontMin"],
    [DM, "REAR = calls.rear.length === b.of && n(calls.rear, \"FORWARD\") >= b.rearMin;", "REAR = calls.rear.length === b.of && n(calls.rear, \"BACKWARD\") >= b.rearMin;"],
    [DM, "const FLAT = DIRECTION.flat.every((t) => r[t] !== null && Math.abs(r[t]) < b.flatAbs);", "const FLAT = DIRECTION.flat.every((t) => r[t] === null || Math.abs(r[t]) < b.flatAbs);"],
    [DM, "const FLAT = DIRECTION.flat.every((t) => r[t] !== null && Math.abs(r[t]) < b.flatAbs);", "const FLAT = DIRECTION.flat.every((t) => r[t] !== null && Math.abs(r[t]) <= b.flatAbs);"],
    [DM, "const verdict = !(fetch.held && gfSame.held) ? \"NOT WEIGHED\" : GRADIENT && FRONT && REAR ? \"SUPPORTED\" : \"NOT SUPPORTED\";", "const verdict = !fetch.held ? \"NOT WEIGHED\" : GRADIENT && FRONT && REAR ? \"SUPPORTED\" : \"NOT SUPPORTED\";"],
    [DM, "const verdict = !(fetch.held && gfSame.held) ? \"NOT WEIGHED\" : GRADIENT && FRONT && REAR ? \"SUPPORTED\" : \"NOT SUPPORTED\";", "const verdict = !(fetch.held && gfSame.held) ? \"NOT WEIGHED\" : GRADIENT && FRONT && REAR && FLAT ? \"SUPPORTED\" : \"NOT SUPPORTED\";"],
    [DM, "const verdict = !(fetch.held && gfSame.held) ? \"NOT WEIGHED\" : GRADIENT && FRONT && REAR ? \"SUPPORTED\" : \"NOT SUPPORTED\";", "const verdict = !(fetch.held && gfSame.held) ? \"NOT WEIGHED\" : GRADIENT && (FRONT || REAR) ? \"SUPPORTED\" : \"NOT SUPPORTED\";"],
    // the runner
    [RN, "const part = (x) => ({ layer: x.layer, spikes:", "const part = (x) => ({ layer: true, spikes:"],
    [RN, "withLayer: part(a), withoutLayer: part(b), acts: a.acts };", "withLayer: part(a), withoutLayer: part(a), acts: a.acts };"],
    [RN, "b = await Dir.directionFlight(f, { units, map, cpu });", "b = await Dir.directionFlight(f, { units, map, cpu, layer });"],
    [RN, "units = loadUnits(\"R\"), map = B.makeFrameMap(eye, \"mosaic\")", "units = loadUnits(\"L\"), map = B.makeFrameMap(eye, \"mosaic\")"],
    [RN, "lc4 = Dir.lc4Units(retino), layer", "lc4 = Dir.lc4Units(retino, { side: \"L\" }), layer"],
    [RN, "if (!out || out.startsWith(\"--\") || tryout === registered ||", "if (!out || out.startsWith(\"--\") ||"],
    [RN, "a.some((x) => x.startsWith(\"--\") && !known.has(x))) return { ok: false };", "false) return { ok: false };"],
    [RN, "\"brain/flyDayDirection.mjs\", \"brain/flyDayCpuEye.mjs\",", "\"brain/flyDayCpuEye.mjs\","],
    [RN, "process.exit(2); }\n    const { out, tryout }", "process.exit(1); }\n    const { out, tryout }"],
    [RN, "lc4Dropped: C.lc4.dropped }, flights: runs, seconds };", "lc4Dropped: C.lc4.dropped }, flights: runs.slice(1), seconds };"],
    [RN, "path: \"node\", tryout, modules, direction", "path: \"node\", tryout: false, modules, direction"],
    [RN, "for (const f of flights) runs.push(await flightPair(f, C));", "for (const f of flights.slice(0, 29)) runs.push(await flightPair(f, C));"],
    // the reader
    [AG, "run && run.round === \"fly-day-stage7\" && run.section === 15 && run.path === \"node\"", "run && run.section === 15 && run.path === \"node\""],
    [AG, "add(\"it is the registered run, not the try-out\", run && run.tryout === false);", "add(\"it is the registered run, not the try-out\", !!run);"],
    [AG, "fl.length === want.length && want.every((w, i) => fl[i].seed === w.seed && fl[i].arm === w.arm), `${fl.length} flights`);", "fl.length === want.length, `${fl.length} flights`);"],
    [AG, "return x.az === s.az && x.el === s.el && x.speed === s.speed;", "return x.el === s.el && x.speed === s.speed;"],
    [AG, "a.every((v) => Number.isFinite(v) && v >= 0)", "a.every((v) => Number.isFinite(v))"],
    [AG, "&& x.withLayer.layer === true && x.withoutLayer.layer === false", ""],
    [AG, "x.acts.length === x.frames && x.acts.every(", "x.acts.length >= x.frames - 1 && x.acts.every("],
    [AG, "run.units.lc4.every((u, i) => u.bodyId === now[i].bodyId && Object.is(u.x, now[i].x) && Object.is(u.y, now[i].y));", "run.units.lc4.every((u, i) => u.bodyId === now[i].bodyId);"],
    [AG, "if (!checks.every((c) => c.held)) { lines.push(\"VERDICT: NOT WEIGHED (the run file's checks failed)\");", "if (!checks.slice(1).every((c) => c.held)) { lines.push(\"VERDICT: NOT WEIGHED (the run file's checks failed)\");"],
    [AG, "if (!fetch.held || !gfSame.held) { lines.push(\"VERDICT: NOT WEIGHED (an integrity row missed)\");", "if (!gfSame.held) { lines.push(\"VERDICT: NOT WEIGHED (an integrity row missed)\");"],
    [AG, "W = Object.fromEntries(Dir.DIRECTION.dns.map((t) => [t, Dir.weightsOf(circuit, ids, t)]));", "W = Object.fromEntries(Dir.DIRECTION.dns.map((t) => [t, Dir.weightsOf(circuit, [...ids].reverse(), t)]));"],
    [AG, "leadFrames: x.leadFrames, firstSpikeFrame: x.withLayer.firstSpikeFrame }, W)", "leadFrames: x.leadFrames + 1, firstSpikeFrame: x.withLayer.firstSpikeFrame }, W)"],
    [AG, "calls: { front: callsOf(\"front\"), rear: callsOf(\"rear\") } })", "calls: { front: callsOf(\"rear\"), rear: callsOf(\"front\") } })"],
    [AG, "gradient = Dir.gradientOf(circuit, part48), b = Dir.DIRECTION.bounds;", "gradient = Dir.gradientOf(circuit, part48, { side: \"L\" }), b = Dir.DIRECTION.bounds;"],
    [AG, "lines.push(`VERDICT: ${rows.verdict}`);", "lines.push(`VERDICT: ${rows.verdict === \"SUPPORTED\" ? \"NOT SUPPORTED\" : rows.verdict}`);"],
    [AG, "if (run.tryout) { console.error(\"[flyDayStage7Agg] this is a try-out file, not the registered run: nothing is read\"); process.exit(2); }", ""],
    [AG, "const stale = Object.keys(run.modules).filter((m) => run.modules[m] !== modulesNow[m]);", "const stale = Object.keys(run.modules).filter((m) => run.modules[m] === modulesNow[m]);"],
    [AG, "const side = callsOf(\"side\"), cnt", "const side = callsOf(\"front\"), cnt"],
    [AG, "const left = Dir.gradientOf(circuit, part48, { side: \"L\" });", "const left = Dir.gradientOf(circuit, part48);"],
    // the fetch
    [FT, "python = opt(\"--python\") ?? \"python3\"", "python = opt(\"--python\") ?? \"python\""],
    [FT, "for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf.subarray(0, n));", "for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf);"],
    [FT, "return [python, [\"-I\", \"tools/maleCnsFlatExtract.py\",", "return [python, [\"tools/maleCnsFlatExtract.py\","],
    [FT, "\"--types\", Dir.DIRECTION.types.join(\",\"),", "\"--types\", Dir.DIRECTION.types.slice(0, 4).join(\",\"),"],
    [FT, "if (tables.annotations.sha256 !== T.annotations.sha256 || tables.weights.sha256 !== T.weights.sha256) {", "if (tables.annotations.sha256 !== T.annotations.sha256) {"],
    [FT, "if (extracts[0].canonical !== extracts[1].canonical) {", "if (false) {"],
    [FT, "if (!tables || tables.startsWith(\"--\") || python.startsWith(\"--\") ||", "if (!tables || python.startsWith(\"--\") ||"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
let green = 0, missing = 0, ran = 0, stalled = 0;
MUTANTS.forEach(([rel, from, to], i) => {
    const id = String(i + 1);
    if (only && !only.has(id)) return;
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, to));
    try {
        // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
        const r = spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 600000 }), stall = r.status === null, red = !stall && r.status !== 0;
        if (stall) stalled++; else if (!red) green++;
        console.log(`  M${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 110)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
