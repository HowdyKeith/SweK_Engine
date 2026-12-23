// WebGLEngine/tools/flyDayEscapeSweep.mjs -- the sabotage sweep of A Day in the Life, stage 10 (brain/FLY_DAY_DEMO_WIP.md section 18): MUTANTS against the pure gate tools/ship/flyDayEscape-selfcheck.mjs,
// PAGE_MUTANTS against the page gate's stage-10 sections (tools/ship/flyDayRun-selfcheck.mjs --10-only; needs a browser, skipped with a note where there is none). Each mutant is one exact text
// replacement; the file is restored after each. Every mutant must apply once and turn its gate red. Before any mutant, each gate swept is run unmutated and must be green.
//   node tools/flyDayEscapeSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)] [--part i/k (every k-th mutant
//   from the i-th, 1-based: k copies of the engine can sweep at once, each its own)]
// RUN IT IN A COPY OF THE ENGINE (it writes the files it mutates). No mutant here makes a gate fly a registered stage-10 flight or day. The pure gate flies the try-out alone (LOOM seeds 21 and 22, in stage
// 4b's try-out lives, as days 100, 101, 110 and 111, which flyDayWhole.daySeeds refuses) and stops before its first flight if any check of its sections 1 to 7 fails; it calls the command's runDay10 and main
// only as try-outs on a scripted page, and spawns the node runner only as --tryout. The mutants that would route a try-out to the registered days or seeds (the command's try-out days, the page script's
// seeds, the runner's try-out) are in the pure list only, and their seed changes go to 23 or 24, try-out seeds still, never the registered LOOM seeds 11 to 20. The page gate's 2k plays registered day 12 with
// both eyes and stops it in its morning (its threat, a registered flight, is never flown): no page mutant touches Stop, the pace or the day's morning, and no page mutant touches a try-out's days or seeds.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayEscape-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const ES = "brain/flyDayEscape.mjs", EP = "brain/flyDayEscapePage.mjs", WH = "brain/flyDayWhole.mjs", CD = "brain/flyDayCpuDay.mjs", RN = "tools/flyDayEscapeRun.mjs", AG = "tools/flyDayStage10Agg.mjs";
const CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // 18.2's to 18.4's constants
    [ES, 'registeredAt: "84fdf0ec3"', 'registeredAt: "84fdf0ec4"'],
    [ES, 'rows: Object.freeze(["ACTS-SAME", "THREAT-SAME", "CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"])', 'rows: Object.freeze(["ACTS-SAME", "THREAT-SAME", "CALL-R", "CALL-L", "ESCAPE", "D3-BOTH"])'],
    [ES, 'integrity: Object.freeze(["ACTS-SAME", "THREAT-SAME"])', 'integrity: Object.freeze(["ACTS-SAME"])'],
    [ES, 'verdictRows: Object.freeze(["CALL-R", "CALL-L", "ESCAPE", "PAGE", "D3-BOTH"])', 'verdictRows: Object.freeze(["CALL-R", "CALL-L", "ESCAPE", "PAGE"])'],
    [ES, "block: 10,", "block: 5,"],
    [ES, "pageDays: range(0, 20)", "pageDays: range(0, 10)"],
    [ES, "tryoutSeeds: Object.freeze([21, 22])", "tryoutSeeds: Object.freeze([21, 23])"],
    [ES, "callMin: 9,", "callMin: 8,"],
    [ES, 'jumps: Object.freeze(["circuit", "true"])', 'jumps: Object.freeze(["true", "circuit"])'],
    [ES, "climbDeg: D.DAY_THREAT.takeoff.climbDeg })", "climbDeg: D.DAY_THREAT.takeoff.climbDeg + 1 })"],
    [ES, "frameP95: CD.CPU_DAY.bounds.frameP95 })", "frameP95: CD.CPU_DAY.bounds.frameMedian })"],
    [ES, '"CALL-L": 0.70,', '"CALL-L": 0.75,'],
    [ES, "SUPPORTED: 0.42 })", "SUPPORTED: 0.44 })"],
    [ES, 'node: "brain/flyDay-stage10.node.json"', 'node: "brain/flyDay-stage10-node.json"'],
    [ES, 'page: "brain/flyDay-stage10-page.json"', 'page: "brain/flyDay-stage10.page.json"'],
    [ES, "the jump has no sideways part, as no lateral DN is modelled.", "the jump has no sideways part."],
    // the day's side and path
    [ES, "if (!Number.isInteger(k) || k < 0) throw new Error(`flyDayEscape.daySide", "if (!Number.isInteger(k)) throw new Error(`flyDayEscape.daySide"],
    [ES, 'return Math.floor(k / ESCAPE.block) % 2 === 0 ? "R" : "L";', 'return Math.floor(k / ESCAPE.block) % 2 === 0 ? "L" : "R";'],
    [ES, 'if (side === "R") return BI.pathOf("DAY", ESCAPE.kind, seed, P0);', 'if (side === "R") return BI.pathOf("LEFT", ESCAPE.kind, seed, P0);'],
    [ES, "throw new Error(`flyDayEscape.pathFor: side ${side} -- R or L`);", 'return BI.pathOf("DAY", ESCAPE.kind, seed, P0);'],
    // stage 7's read-out, copied
    [ES, "y: (frameH - 1) / 2 - el / degPerPixel,", "y: (frameH - 1) / 2 + el / degPerPixel,"],
    [ES, 'const cells = retino.cells.filter((c) => c.type === "LC4" && c.side === side &&', 'const cells = retino.cells.filter((c) => c.type === "LC4" &&'],
    [ES, "units.push({ x: p.x, y: p.y, bodyId: c.bodyId,", "units.push({ x: p.y, y: p.x, bodyId: c.bodyId,"],
    [ES, "if (!ESCAPE.sides.includes(side)) throw new Error(`flyDayEscape.lc4Units", "if (false) throw new Error(`flyDayEscape.lc4Units"],
    [ES, "a[k] = pos(Lr) + pos(Ll) + pos(Ld) + pos(Lu);", "a[k] = pos(Lr) + pos(Ll) + pos(Ld);"],
    [ES, "if (!t || !t.Ih || !t.Iv || t.Ih.length !== size || t.Iv.length !== size) throw", "if (!t || !t.Ih || !t.Iv) throw"],
    [ES, "x.type === type && x.somaSide === side).map((x) => x.bodyId)", "x.type === type).map((x) => x.bodyId)"],
    [ES, 'if (at.size !== ids.length) throw new Error("flyDayEscape.weightsOf', 'if (false) throw new Error("flyDayEscape.weightsOf'],
    [ES, "w[at.get(pre)] += n;", "w[at.get(pre)] += 1;"],
    [ES, "    return s / sw;\n", "    return s;\n"],
    [ES, "for (let t = from; t <= to; t++) { const a = acts[t];", "for (let t = from; t < to; t++) { const a = acts[t];"],
    [ES, "if (from < 0 || to >= acts.length) throw", "if (from < 0) throw"],
    [ES, "if (a.length !== w.length) throw new Error(`flyDayEscape.driveOf", "if (false) throw new Error(`flyDayEscape.driveOf"],
    [ES, 'weights: Object.freeze({ DNp02: weightsOf(circuit, ids, "DNp02", { side }), DNp11: weightsOf(circuit, ids, "DNp11", { side }) })',
        'weights: Object.freeze({ DNp02: weightsOf(circuit, ids, "DNp11", { side }), DNp11: weightsOf(circuit, ids, "DNp02", { side }) })'],
    // the call and the jump
    [ES, 'if (!d || d.DNp02 === null || d.DNp11 === null) return "NONE";', 'if (!d) return "NONE";'],
    [ES, 'return d02 > d11 ? "BACKWARD" : d11 > d02 ? "FORWARD" : "NONE";', 'return d02 >= d11 ? "BACKWARD" : d11 > d02 ? "FORWARD" : "NONE";'],
    [ES, "for (const label of spiked) { const d = by[label];", "for (const label of spiked.slice(0, 1)) { const d = by[label];"],
    [ES, 'const sign = call === "BACKWARD" ? -1 : call === "FORWARD" ? 1 :', 'const sign = call === "BACKWARD" ? 1 : call === "FORWARD" ? -1 :'],
    [ES, "if (sign === 0) return [speed * P.u[0], speed * P.u[1], speed * P.u[2]];", "if (sign === 0) return [0, 0, 0];"],
    [ES, "const c = Math.cos(climbDeg * Math.PI / 180), s = Math.sin(climbDeg * Math.PI / 180);", "const s = Math.cos(climbDeg * Math.PI / 180), c = Math.sin(climbDeg * Math.PI / 180);"],
    [ES, "if (sign === null) throw", "if (false) throw"],
    // runThreat3's refusals
    [ES, "if (!path || !Array.isArray(path.rows) || !Array.isArray(path.centres) || path.rows.length !== path.centres.length || !path.P0) throw", "if (!path) throw"],
    [ES, "if (!Array.isArray(sides) || sides.length < 1 || sides.length > 2) throw", "if (!Array.isArray(sides) || sides.length < 1) throw"],
    [ES, "if (sides.length === 2 && (sides[0].chain === sides[1].chain || sides[0].label === sides[1].label)) throw", "if (sides.length === 2 && sides[0].chain === sides[1].chain) throw"],
    [ES, "sides.some((s) => !readouts[s.chain.name] || readouts[s.chain.name].side !== s.chain.name)", "sides.some((s) => !readouts[s.chain.name])"],
    [ES, "if (!ESCAPE.jumps.includes(jump)) throw", "if (false) throw"],
    [ES, 'if (typeof takeoff !== "boolean") throw new Error("flyDayEscape.runThreat3', 'if (false) throw new Error("flyDayEscape.runThreat3'],
    // runThreat3's flight
    [ES, "scale: (w * h) / s.nUnits,", "scale: (w * h) / 57,"],
    [ES, "x.acts.push(Array.from(x.ro.layer.read(x.model.tables())));", "x.acts.push(Array.from(x.ro.layer.read(x.model.tables()), (a) => 2 * a));"],
    [ES, "if (k === 0) x.sky = Float32Array.from(img.data);", "if (k === 1 || !x.sky) x.sky = Float32Array.from(img.data);"],
    [ES, "x.spikeFrames.push(k); if (x.firstSpikeFrame === null) x.firstSpikeFrame = k; }", "x.spikeFrames.push(k + 1); if (x.firstSpikeFrame === null) x.firstSpikeFrame = k; }"],
    [ES, "x.spikeFrames.push(k); if (x.firstSpikeFrame === null) x.firstSpikeFrame = k; }", "x.spikeFrames.push(k); x.firstSpikeFrame = k; }"],
    [ES, "theta.push(B.ballAngleDeg(r, len3(sub3(c, P.eye))));", "theta.push(B.ballAngleDeg(r, len3(sub3(c, path.P0.eye))));"],
    [ES, "if (takeoff && spiked.length && takeoffFrame === null) {", "if (spiked.length && takeoffFrame === null) {"],
    [ES, "{ DNp02: driveOf(x.acts, x.ro.weights.DNp02, path.leadFrames, k), DNp11:", "{ DNp02: driveOf(x.acts, x.ro.weights.DNp02, path.leadFrames + 1, k), DNp11:"],
    [ES, "call = { call: callOfSides(by, spiked), from: path.leadFrames, to: k, by };", "call = { call: callOfSides(by, spiked), from: path.leadFrames, to: k - 1, by };"],
    [ES, 'vel = jump === "circuit" ? jumpOf(call.call, P) : D.takeoffVelocity(P.eye, c);', 'vel = jump === "circuit" ? jumpOf(call.call, P).map((x) => x / 2) : D.takeoffVelocity(P.eye, c);'],
    [ES, "const ms = { frame: now() - t0 };", "const ms = { frame: 0 };"],
    [ES, "if (onFrame) await onFrame(k, { P, scene, values: vals,", "if (onFrame && k > 0) await onFrame(k, { P, scene, values: vals,"],
    [ES, "if (vel) P = V.makePose({ eye: [P.eye[0] + vel[0] * dtS,", "if (vel) P = V.makePose({ eye: [P.eye[0] - vel[0] * dtS,"],
    [ES, "spikes: x.gf.spikes.slice(), firstSpikeFrame: x.firstSpikeFrame,", "spikes: x.gf.spikes.slice(1), firstSpikeFrame: x.firstSpikeFrame,"],
    [ES, "...(keepActs ? { acts: x.acts } : {}) })) };", "...({ acts: x.acts }) })) };"],
    [ES, "records: run.theta.map((theta) => ({ theta })), thetaLoom: run.thetaLoom });", "records: run.theta.map((theta) => ({ theta })), thetaLoom: run.theta });"],
    // eyesOf and dayThreat2
    [ES, 'if (!ro.R || ro.R.side !== "R" || !ro.L || ro.L.side !== "L") throw', "if (!ro.R || !ro.L) throw"],
    [ES, 'BI.sideOf("L", chains.L, unitsL)]', 'BI.sideOf("L", chains.L, unitsR)]'],
    [ES, "if (!Number.isInteger(seed)) throw new Error(`flyDayEscape.dayThreat2", "if (false) throw new Error(`flyDayEscape.dayThreat2"],
    [ES, 'if (!eyes || !Array.isArray(eyes.sides) || eyes.sides.length !== 2 || eyes.sides[0].label !== "R" || eyes.sides[1].label !== "L") throw', "if (!eyes || !Array.isArray(eyes.sides)) throw"],
    [ES, "readouts: eyes.readouts, jump, takeoff, onFrame, now });", "readouts: eyes.readouts, jump, takeoff: true, onFrame, now });"],
    [ES, 'return { eyes: "both", seed, side, takeoff, jump, frames: run.frames,', 'return { eyes: "both", seed, side, takeoff: true, jump, frames: run.frames,'],
    [ES, "theta: run.theta, thetaLoom: run.thetaLoom, d4: d4Of3(run) };", "theta: run.theta, thetaLoom: run.thetaLoom, d4: null };"],
    // the rows (18.3)
    [ES, "if (!a || !b || a.frames !== b.frames) return { held: false,", "if (!a || !b) return { held: false,"],
    [ES, "until = (K + 1) * M.PARAMS.step + M.PARAMS.rkStep / 2;", "until = K * M.PARAMS.step + M.PARAMS.rkStep / 2;"],
    [ES, "const takeoff = a.takeoffFrame === b.takeoffFrame && J(a.takeoffBy) === J(b.takeoffBy);", "const takeoff = a.takeoffFrame === b.takeoffFrame;"],
    [ES, "if (x.firstSpikeFrame !== y.firstSpikeFrame) firstWhole = false;", "if (false) firstWhole = false;"],
    [ES, "if (J(x.nAct.slice(0, K + 1)) !== J(y.nAct.slice(0, K + 1))) nAct = false;", "if (J(x.nAct.slice(0, K)) !== J(y.nAct.slice(0, K))) nAct = false;"],
    [ES, "if (J(x.spikes.filter((t) => t <= until)) !== J(y.spikes.filter((t) => t <= until))) spikes = false;", "if (false) spikes = false;"],
    [ES, "const fx = x.firstSpikeFrame !== null && x.firstSpikeFrame <= K ? x.firstSpikeFrame : null,", "const fx = x.firstSpikeFrame,"],
    [ES, "return { held: nAct && spikes && first && takeoff, nAct,", "return { held: nAct && spikes && takeoff, nAct,"],
    [ES, "return { held: per.length === seeds.length && backward >= ESCAPE.callMin,", "return { held: per.length === seeds.length && backward > ESCAPE.callMin,"],
    [ES, "return { seed, call: f && f.call ? f.call.call : null }; });", 'return { seed, call: f && f.call ? "BACKWARD" : null }; });'],
    [ES, "per.push({ side, seed, held: !!f && !!f.d4 && f.d4.held, frame:", "per.push({ side, seed, held: !!f && !!f.d4, frame:"],
    [ES, 'b = flights.find((x) => x.side === side && x.seed === seed && x.jump === "true");', 'b = flights.find((x) => x.side === side && x.seed === seed && x.jump === "circuit");'],
    [ES, "{ side: t.side, frames: t.frames, call: t.call, sides:", "{ side: t.side, frames: t.frames, sides:"],
    [ES, "({ label: s.label, active: s.active, spikeFrames: s.spikeFrames })", "({ label: s.label, active: s.active })"],
    [ES, "({ label: s.label, active: s.active, spikeFrames: s.spikeFrames })", "({ label: s.label, spikeFrames: s.spikeFrames })"],
    [ES, "J(keep(page.record)) === J(keep(node.record)) && page.takeoffFrame === node.takeoffFrame;", "J(keep(page.record)) === J(keep(node.record));"],
    [ES, 'if (!actsSame || !threatSame) return "NOT WEIGHED";', 'if (!actsSame) return "NOT WEIGHED";'],
    [ES, 'return callR && callL && escape && page && d3 ? "SUPPORTED"', 'return callR && escape && page && d3 ? "SUPPORTED"'],
    // the BOTH act (brain/flyDayEscapePage.mjs), in node: its words, its refusals, its flight
    [EP, 'const rel = call.call === "BACKWARD" ? ">" : call.call === "FORWARD" ? "<" : "=";', 'const rel = call.call === "BACKWARD" ? "<" : call.call === "FORWARD" ? ">" : "=";'],
    [EP, '(l === "R" ? "the right eye" : "the left eye")', '(l === "R" ? "the left eye" : "the right eye")'],
    [EP, "call.by[l].DNp11 !== null && (call.by[l].DNp02 > 0 || call.by[l].DNp11 > 0));", "call.by[l].DNp11 !== null);"],
    [EP, 'if (!call) return "";', 'if (!call) return "no call";'],
    [EP, "if (!Array.isArray(unitsR) || !unitsR.length || !Array.isArray(unitsL) || !unitsL.length) throw", "if (!Array.isArray(unitsR) || !unitsR.length) throw"],
    [EP, "if (!retino || !Array.isArray(retino.cells)) throw", "if (!retino) throw"],
    [EP, "if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw", "if (!circuit) throw"],
    [EP, 'L: E.readoutOf("L", retino, circuit) });', 'L: E.readoutOf("R", retino, circuit) });'],
    [EP, "const side = E.daySide(k), t0 = now(),", 'const side = "R", t0 = now(),'],
    [EP, "eyes = E.eyesOf({ unitsR, unitsL, readouts, chainOf }), setupMs = now() - t0;", "eyes = E.eyesOf({ unitsR, unitsL, readouts, chainOf }), setupMs = 0;"],
    [EP, "ms.push({ frame: st.ms.frame, draw, whole: st.ms.frame + draw });", "ms.push({ frame: st.ms.frame, draw, whole: st.ms.frame });"],
    [EP, "if (pace) await pace(fk);", "if (pace) { await pace(fk); await pace(fk); }"],
    [EP, "call: run.call, vel: run.vel, d4: run.d4,", "call: run.call, vel: run.vel, d4: null,"],
    [EP, "spikes: x.spikes, spikeFrames: x.spikeFrames, firstSpikeFrame: x.firstSpikeFrame })), ms, setupMs };", "spikes: x.spikes, firstSpikeFrame: x.firstSpikeFrame })), ms, setupMs };"],
    [EP, "return { flight, record: run, setupMs };", "return { flight, record: { ...run, call: null }, setupMs };"],
    [EP, "async function act({ k, seed, takeoff = E.ESCAPE.takeoff,", "async function act({ k, seed, takeoff = false,"],
    // flyDayWhole: dayInNode's two-eyed threat, threatOk2, the record, the portrait's activity
    [WH, "if (threat2 !== null && (threat !== null || !threatOk2(threat2, s.threat, !les.gfCut, threatSide))) throw", "if (threat2 !== null && !threatOk2(threat2, s.threat, !les.gfCut, threatSide)) throw"],
    [WH, "(threat !== null || !threatOk2(threat2, s.threat, !les.gfCut, threatSide))", "(threat !== null || !threatOk2(threat2, s.threat, true, threatSide))"],
    [WH, "if (threat2) { clock.push(spanOf(\"threat\", at, threat2.frames)); at += threat2.frames;", "if (threat2) { clock.push(spanOf(\"threat\", at, threat2.frames)); at += threat2.frames - 1;"],
    [WH, "...(threat2 ? { threat2 } : {})", "...({})"],
    [WH, 'return !!t && t.eyes === "both" && t.seed === seed &&', "return !!t && t.seed === seed &&"],
    [WH, 'return !!t && t.eyes === "both" && t.seed === seed && t.takeoff === takeoff &&', 'return !!t && t.eyes === "both" && t.takeoff === takeoff &&'],
    [WH, 'return !!t && t.eyes === "both" && t.seed === seed && t.takeoff === takeoff &&', 'return !!t && t.eyes === "both" && t.seed === seed &&'],
    [WH, '(side === "R" || side === "L") && t.side === side &&', "t.side === side &&"],
    [WH, '(side === "R" || side === "L") && t.side === side &&', '(side === "R" || side === "L") &&'],
    [WH, "x.active.length === n && x.active.every((a) =>", "x.active.length >= n - 1 && x.active.every((a) =>"],
    [WH, "a.length > 0 && a.length === x.active[0].length && /^[01]+$/.test(a))", "a.length > 0 && /^[01]+$/.test(a))"],
    [WH, "list.every((x, i) => Number.isInteger(x) && x >= 0 && x < n && (i === 0 || x > list[i - 1]))", "list.every((x, i) => Number.isInteger(x) && x >= 0 && x <= n && (i === 0 || x > list[i - 1]))"],
    [WH, "list.every((x, i) => Number.isInteger(x) && x >= 0 && x < n && (i === 0 || x > list[i - 1]))", "list.every((x, i) => Number.isInteger(x) && x >= 0 && x < n && (i === 0 || x >= list[i - 1]))"],
    [WH, "&& Array.isArray(t.sides) && t.sides.length === 2 && sideOk(t.sides[0], \"R\", t.frames) && sideOk(t.sides[1], \"L\", t.frames)", "&& Array.isArray(t.sides) && t.sides.length >= 1 && sideOk(t.sides[0], \"R\", t.frames)"],
    [WH, '(t.call === null || (takeoff && !!t.call && ["BACKWARD", "FORWARD", "NONE"].includes(t.call.call)));', "(t.call === null || !!t.call);"],
    [WH, '(t.call === null || (takeoff && !!t.call && ["BACKWARD", "FORWARD", "NONE"].includes(t.call.call)));', '(t.call === null || (!!t.call && ["BACKWARD", "FORWARD", "NONE"].includes(t.call.call)));'],
    [WH, "call: t.call === null ? null : JSON.parse(JSON.stringify(t.call)),", "call: null,"],
    [WH, "active: x.active.slice(), spikeFrames: x.spikeFrames.slice() })) });", "active: x.active.slice(), spikeFrames: [] })) });"],
    [WH, "v[o + q.n] = q.spiked.has(t) ? 1 : 0;", "v[o + q.n] = 0;"],
    [WH, "v[o + i] = a.charCodeAt(i) === 49 ? 1 : 0;", "v[o + i] = a.charCodeAt(i) === 48 ? 1 : 0;"],
    [WH, 'if (g.eyes === "both") {   // stage 10', 'if (g.eyes === "two") {   // stage 10'],
    // flyDayCpuDay.dayOnCpu's eyes
    [CD, 'if (eyes !== "one" && eyes !== "both") throw', "if (false) throw"],
    [CD, 'if (eyes === "both" ? !(both && typeof both.act === "function") : both !== null) throw', 'if (eyes === "both" ? !both : both !== null) throw'],
    [CD, 'if (eyes === "both" ? !(both && typeof both.act === "function") : both !== null) throw', 'if (eyes === "both" ? !(both && typeof both.act === "function") : false) throw'],
    [CD, 'if (eyes === "both") out.eyes = "both";', "out.eyes = eyes;"],
    [CD, "t2 = await both.act({ k, seed: s.threat, takeoff: !les.gfCut,", "t2 = await both.act({ k, seed: s.threat, takeoff: true,"],
    [CD, "t2 = await both.act({ k, seed: s.threat, takeoff: !les.gfCut,", "t2 = await both.act({ k, seed: s.threat + 2, takeoff: !les.gfCut,"],   // a try-out seed still (23 or 24)
    [CD, "if (!Wh.threatOk2(t2.record, s.threat, !les.gfCut, t2.record.side)) throw", "if (false) throw"],
    [CD, "out.threatCpu = { setupMs: t2.setupMs };", "out.threatCpu = { setupMs: 0 };"],
    [CD, "rec.threat = Wh.twoEyedRecordOf(t2.record);", "rec.threat = t2.record;"],
    [CD, "clock.push(Wh.spanOf(\"threat\", at, t2.record.frames)); at += t2.record.frames;", "clock.push(Wh.spanOf(\"threat\", at, t2.record.frames)); at += t2.record.frames - 1;"],
    [CD, "actMs.threat = now() - tb;", "void tb;"],
    // the node runner
    [RN, '"brain/flyDayEscape.mjs", "brain/flyDayBinocular.mjs", ', '"brain/flyDayEscape.mjs", '],
    [RN, "[[100, 0], [101, 1], [110, 0], [111, 1]]", "[[100, 0], [101, 1], [110, 0], [112, 1]]"],
    [RN, "const seeds = tryout ? TRYOUT.seeds : E.ESCAPE.daySeeds, flights = [];", "const seeds = tryout ? TRYOUT.seeds.map((s) => s + 2) : E.ESCAPE.daySeeds, flights = [];"],   // 23 and 24: try-outs still
    [RN, "for (const side of E.ESCAPE.sides) for (const seed of seeds) for (const jump of E.ESCAPE.jumps) flights.push(", "for (const seed of seeds) for (const side of E.ESCAPE.sides) for (const jump of E.ESCAPE.jumps) flights.push("],
    [RN, "full: E.ESCAPE.fullDays.includes(k) }))];", "full: k < 9 }))];"],
    [RN, "const after = takeoffFrame === null ? [] : dist.slice(takeoffFrame + 1);", "const after = takeoffFrame === null ? [] : dist.slice(takeoffFrame);"],
    [RN, "closest: after.length ? Math.min(...after) : null", "closest: after.length ? Math.max(...after) : null"],
    [RN, "spikeFrames: x.spikeFrames || null,", "spikeFrames: null,"],
    [RN, 'const t = await E.dayThreat2(seed, side, { eyes: C.eyes, jump: "circuit", onFrame });', 'const t = await E.dayThreat2(seed, side, { eyes: C.eyes, jump: "true", onFrame });'],
    [RN, "records: t.theta.map((theta) => ({ theta })), thetaLoom });", "records: t.theta.map((theta) => ({ theta })), thetaLoom: t.theta });"],
    [RN, "th = await E.dayThreat2(s.threat, side, { eyes: C.eyes });", 'th = await E.dayThreat2(s.threat, "R", { eyes: C.eyes });'],
    [RN, "takeoffFrame: th.takeoffFrame, takeoffBy: th.takeoffBy, d4: th.d4 },", "takeoffFrame: th.takeoffFrame, takeoffBy: th.takeoffBy, d4: null },"],
    [RN, "evening: d.record.evening.phi.slice() }", "evening: d.record.morning.phi.slice() }"],
    [RN, "if (got.has(kk)) throw", "if (false) throw"],
    [RN, "if (got.size !== jobs.length) throw", "if (false) throw"],
    [RN, "tryout === registered", "tryout && registered"],
    [RN, 'a.some((x) => x.startsWith("--") && !known.has(x))', "false"],
    [RN, "!(Number.isInteger(workers) && workers >= 1)", "!(workers >= 1)"],
    [RN, 'process.send({ kind: "done", w, n }, () => process.disconnect());', 'process.send({ kind: "done", w, n: n + 1 }, () => process.disconnect());'],
    [RN, "fullDays: tryout ? TRYOUT.days.map((d) => d.k) : E.ESCAPE.fullDays,", "fullDays: E.ESCAPE.fullDays,"],
    [RN, "nLc4: { R: ro.R.units.length, L: ro.L.units.length }", "nLc4: { R: ro.R.units.length, L: ro.R.units.length }"],
    [RN, "sha256: shaOf([E.ESCAPE.files.stage8])[E.ESCAPE.files.stage8] }", "sha256: null }"],
    [RN, "DNp11: sum(ro[s].weights.DNp11) }]))", "DNp11: sum(ro[s].weights.DNp02) }]))"],
    [RN, "return { eyes, weights: committedWeights().weights[Wh.DAY_WHOLE.orient.fly], kit: committedKit().kit };", 'return { eyes, weights: committedWeights().weights["PLASTIC-2"], kit: committedKit().kit };'],
    [RN, '${tryout ? " (TRYOUT: not the registered experiment)" : ""}', '${tryout ? " (TRYOUT)" : ""}'],
    // the reader
    [AG, 'SIX = Object.freeze(["orient", "home", "out", "closest", "offset", "wobble"]), SEVEN', 'SIX = Object.freeze(["orient", "home", "out", "closest", "offset"]), SEVEN'],
    [AG, '"first", "never", "stood", "least"]);', '"first", "never", "stood"]);'],
    [AG, "units: Object.freeze({ R: 57, L: 58 })", "units: Object.freeze({ R: 57, L: 57 })"],
    [AG, "lc4: Object.freeze({ R: 31, L: 42 })", "lc4: Object.freeze({ R: 31, L: 41 })"],
    [AG, "c.from === leadFrames && c.to === takeoffFrame && okBy(c.by)", "c.from === leadFrames && okBy(c.by)"],
    [AG, "X.sides.every((s) => !!by[s] && (by[s].DNp02 === null || fin(by[s].DNp02)) && (by[s].DNp11 === null || fin(by[s].DNp11)))", "X.sides.every((s) => !!by[s])"],
    [AG, "f.g.length === STAGE10.visits && f.flowers.length === STAGE10.visits", "f.g.length === STAGE10.visits"],
    [AG, "f.chase.trace.e.length === STAGE10.chaseTicks", "f.chase.trace.e.length > 0"],
    [AG, "r.sides.every((s) => s.active[0].length === STAGE10.units[s.label])", "r.sides.every((s) => s.active[0].length > 0)"],
    [AG, "s.nAct.every((x) => int(x) && x >= 0 && x <= STAGE10.units[label])", "s.nAct.every((x) => int(x) && x >= 0)"],
    [AG, "|| f.frames < 2 || f.leadFrames !== LEAD) return false;", "|| f.frames < 2) return false;"],
    [AG, "if (t === null ? f.takeoffBy !== null :", "if (t === null ? false :"],
    [AG, "!numList(f.thetaLoom, n) || !numList(f.dist, n) ||", "!numList(f.thetaLoom, n) ||"],
    [AG, "(t === null ? f.vel === null : numList(f.vel, 3)) && f.sides.every((s) => frameList(s.spikeFrames, n));", "(t === null ? f.vel === null : numList(f.vel, 3));"],
    [AG, "(t === null ? f.vel === null : numList(f.vel, 3)) && f.sides.every((s) => frameList(s.spikeFrames, n));", "f.sides.every((s) => frameList(s.spikeFrames, n));"],
    [AG, "return f.call === null && f.vel === null;", "return f.call === null;"],
    [AG, 'if (N.tryout !== false) bad.push("a TRYOUT node file', 'if (N.tryout === "x") bad.push("a TRYOUT node file'],
    [AG, "if (!N.registration || N.registration.registeredAt !== X.registeredAt) bad.push(\"the node file's", "if (!N.registration) bad.push(\"the node file's"],
    [AG, "if (!N.modules || MODULES.some((m) => !hex64(N.modules[m])))", "if (!N.modules || MODULES.slice(3).some((m) => !hex64(N.modules[m])))"],
    [AG, "if (!N.stage8 || N.stage8.path !== X.files.stage8 || !hex64(N.stage8.sha256))", "if (!N.stage8 || !hex64(N.stage8.sha256))"],
    [AG, "if (J(N.fullDays) !== J(X.fullDays)) bad.push", "if (false) bad.push"],
    [AG, "if (J(N.nUnits) !== J(STAGE10.units) || J(N.nLc4) !== J(STAGE10.lc4)) bad.push", "if (J(N.nUnits) !== J(STAGE10.units)) bad.push"],
    [AG, "for (const side of X.sides) for (const seed of X.daySeeds) for (const jump of X.jumps) want.push({ side, seed, jump });", "for (const seed of X.daySeeds) for (const side of X.sides) for (const jump of X.jumps) want.push({ side, seed, jump });"],
    [AG, "sameSeeds(d.seeds, Wh.daySeeds(k)) && d.side === E.daySide(k) && Wh.clockOk(d.clock)", "sameSeeds(d.seeds, Wh.daySeeds(k)) && Wh.clockOk(d.clock)"],
    [AG, "d.kind === \"day\" && d.k === k && sameSeeds(d.seeds, Wh.daySeeds(k)) &&", "d.kind === \"day\" && d.k === k && !!d.seeds &&"],
    [AG, "&& okRecord(d.threat.record, d.seeds.threat, d.side) && d.clock[2].ticks === d.threat.record.frames &&", "&& okRecord(d.threat.record, d.seeds.threat, d.side) &&"],
    [AG, "&& okCall(d.threat.record.call, d.threat.takeoffFrame, LEAD) && !!d.threat.d4", "&& !!d.threat.d4"],
    [AG, "(X.fullDays.includes(k) ? okFull(d.full) : d.full === undefined);", "(X.fullDays.includes(k) ? okFull(d.full) : true);"],
    [AG, 'if (P.tryout !== false) bad.push("a TRYOUT page file', 'if (P.tryout === "x") bad.push("a TRYOUT page file'],
    [AG, "if (P.device !== null) bad.push", 'if (P.device === "x") bad.push'],
    [AG, "if (J(P.nUnits) !== J(STAGE10.units) || P.middleAt !== DW.homeAt || P.ticksCut !== null) bad.push", "if (P.middleAt !== DW.homeAt || P.ticksCut !== null) bad.push"],
    [AG, "if (!Array.isArray(P.pageErrors) || P.pageErrors.length) bad.push", "if (!Array.isArray(P.pageErrors)) bad.push"],
    [AG, 'd.eye === "cpu" && d.eyes === "both" && d.early === false &&', 'd.eye === "cpu" && d.early === false &&'],
    [AG, "&& !!d.lesion && d.lesion.gfCut === false\n", "&& !!d.lesion\n"],
    [AG, "&& d.threat.side === E.daySide(d.k) && int(d.threat.frames)", "&& int(d.threat.frames)"],
    [AG, "&& Array.isArray(d.threat.ms) && d.threat.ms.length === d.threat.frames &&", "&& Array.isArray(d.threat.ms) &&"],
    [AG, "okMs(d.orient.whole, STAGE10.ticks)", "okMs(d.orient.whole, d.orient.whole.length)"],
    [AG, "&& d.record.threat.frames === d.threat.frames\n", "\n"],
    [AG, "if (!node || !node.stage8 || sha !== node.stage8.sha256) bad.push", "if (!node || !node.stage8) bad.push"],
    [AG, "!Array.isArray(s8.days) || s8.days.length !== X.nodeDays) bad.push", "!Array.isArray(s8.days)) bad.push"],
    [AG, "!== (node.modules || {})[m]);", "=== (node.modules || {})[m]);"],
    [AG, 'if (J(d.clock) !== J(o.clock)) miss.push("clock");', 'if (false) miss.push("clock");'],
    [AG, 'if (J(d.orient) !== J(o.orient)) miss.push("orient");', 'if (false) miss.push("orient");'],
    [AG, 'if (J(d.forage) !== J(o.forage)) miss.push("forage");', 'if (false) miss.push("forage");'],
    [AG, 'if (J(d.chase) !== J(o.chase)) miss.push("chase");', 'if (false) miss.push("chase");'],
    [AG, 'if (X.fullDays.includes(k) && J(d.full) !== J(o.full)) miss.push("full");', 'if (false) miss.push("full");'],
    [AG, 'if (J(d.seeds) !== J(o.seeds)) miss.push("seeds");', 'if (false) miss.push("seeds");'],
    [AG, "{ record: n.threat.record, takeoffFrame: n.threat.takeoffFrame }) }; });", "{ record: d.record.threat, takeoffFrame: d.threat.takeoffFrame }) }; });"],
    [AG, "return { held: days.length === X.pageDays.length && days.every((x) => x.held), days };", "return { held: days.every((x) => x.held), days };"],
    [AG, "held: s.n > 0 && s.median <= bounds.frameMedian && s.p95 <= bounds.frameP95,", "held: s.n > 0 && s.median <= bounds.frameMedian,"],
    [AG, "const a = page.days.flatMap((d) => d.threat.ms.map((m) => m.whole)), s = stats(a);", "const a = page.days.flatMap((d) => d.threat.ms.map((m) => m.frame)), s = stats(a);"],
    [AG, 'if (verdict !== "NOT WEIGHED") terms.push({ row: "SUPPORTED"', 'if (true) terms.push({ row: "SUPPORTED"'],
    [AG, "(t.p - t.o) ** 2", "Math.abs(t.p - t.o)"],
    [AG, "if (!ni.ok || !pi.ok || !si.ok) {", "if (!ni.ok || !pi.ok) {"],
    [AG, "equal on ${same.per.length - fw.length} of ${same.per.length}", "equal on ${same.per.length} of ${same.per.length}"],
    [AG, "return f && f.takeoffFrame === d.threat.takeoffFrame && J(f.call) === J(d.threat.record.call); });", "return f && f.takeoffFrame === d.threat.takeoffFrame; });"],
    [AG, 'const HOLD = (h) => (h ? "HOLDS" : "MISSES");', 'const HOLD = (h) => (h ? "MISSES" : "HOLDS");'],
    [AG, "if (modulesNow && modulesNow.length) lines.push(", "if (false) lines.push("],
    [AG, '<node json> <page json>"); process.exit(2); }', '<node json> <page json>"); process.exit(1); }'],
    [AG, 's8Sha: createHash("sha256").update(s8Text).digest("hex"),', "s8Sha: node.stage8.sha256,"],
    // the command (tools/ship/flyDay.mjs --stage 10)
    [CMD, 'if (stage !== "10")   // stage 10 (section 18) is accepted here', 'if (stage !== "100")   // stage 10 (section 18) is accepted here'],
    [CMD, 'if (stage === "10" && lead !== null) return bad(', 'if (stage === "10" && lead === "x") return bad('],
    [CMD, 'if (stage === "10" && v["--size"] !== undefined) return bad(', "if (false) return bad("],
    [CMD, 'if (stage === "10" && flags.has("--hardware")) return bad(', "if (false) return bad("],
    [CMD, "seeds: TRY10.days.map((d) => ({ ...d.seeds })), middleAt:", "seeds: TRY10.days.map((d) => ({ ...d.seeds, threat: d.seeds.threat + 2 })), middleAt:"],   // pure only: 23 and 24, try-outs still
    [CMD, ": { days: ES.ESCAPE.pageDays.slice(), seeds: null,", ": { days: ES.ESCAPE.pageDays, seeds: null,"],   // pure only
    [CMD, ": { days: ES.ESCAPE.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: null });", ": { days: ES.ESCAPE.pageDays.slice(), seeds: null, middleAt: S5.DAY_WHOLE.homeAt, ticks: 1500 });"],   // pure only
    [CMD, 'if (!tryout && (lesions !== null || days !== null)) throw new Error("flyDay --stage 10', 'if (false) throw new Error("flyDay --stage 10'],
    [CMD, 'const units = K.units("R"), unitsL = K.units("L"),', 'const units = K.units("R"), unitsL = K.units("R"),'],
    [CMD, "const files = { retinotopy: ES.ESCAPE.files.retinotopy, circuit: ES.ESCAPE.files.circuit };", "const files = { retinotopy: ES.ESCAPE.files.retinotopy, circuit: ES.ESCAPE.files.retinotopy };"],
    [CMD, "script: PAGE_SCRIPT_10,\n        args: { ...d, ...(lesions ? { lesions } : {}), files,", "script: PAGE_SCRIPT_10,\n        args: { ...d, files,"],
    [CMD, "script: PAGE_SCRIPT_10,\n", "script: PAGE_SCRIPT_8,\n"],
    [CMD, 'round: "fly-day-stage10", section: ES.ESCAPE.section,', 'round: "fly-day-stage1o", section: ES.ESCAPE.section,'],
    [CMD, "nUnits: { R: units.length, L: unitsL.length }, middleAt: d.middleAt, ticksCut: d.ticks,", "nUnits: { R: units.length, L: units.length }, middleAt: d.middleAt, ticksCut: d.ticks,"],
    [CMD, "readouts: page.readouts || null, days: page.days,", "readouts: null, days: page.days,"],
    [CMD, "no browser page here (stage 10 asks for no device): ${r.reason}`); return 3; }", "no browser page here (stage 10 asks for no device): ${r.reason}`); return 2; }"],
    [CMD, 'page days with both eyes on the CPU${r.tryout ? " (TRYOUT: not the registered run)" : ""}', 'page days with both eyes on the CPU${r.tryout ? " (TRYOUT)" : ""}'],
    [CMD, "lesion: a.lesions ? a.lesions[i] : {}, canvases, keyCheck: false,", "lesion: a.lesions ? a.lesions[i] : {}, canvases, keyCheck: true,"],
    [CMD, "k: a.days[i], seeds: a.seeds ? a.seeds[i] : null, middleAt: a.middleAt,", "k: a.days[i], seeds: null, middleAt: a.middleAt,"],   // pure only: read in the text; in the page it would ask for day 100's own seeds
    [CMD, "const canvases = { world: mk(480, 270), eye: mk(480, 270), eyeL: mk(480, 270), gf: mk(480, 120), gfL: mk(480, 120) }, days = [];", "const canvases = { world: mk(480, 270), eye: mk(480, 270), gf: mk(480, 120) }, days = [];"],
    [CMD, 'retino = await json("/" + a.files.retinotopy), circuit = await json("/" + a.files.circuit);', 'retino = await json("/" + a.files.retinotopy), circuit = await json("/" + a.files.retinotopy);'],
    // fly-day.html (its text)
    [HTML, '<option value="one">one, the right (stage 8)</option><option value="both">both, with the circuit\'s direction (stage 10)</option>', '<option value="both">both, with the circuit\'s direction (stage 10)</option><option value="one">one, the right (stage 8)</option>'],
    [HTML, 'const both = a === "day" && el("dayEyes").value === "both";', 'const both = el("dayEyes").value === "both";'],
    [HTML, 'if (both) el("measure").textContent = "Measure the 20 days with both eyes";', 'if (both) el("measure").textContent = "Measure the 20 days";'],
    [HTML, 'el("dayEyes").onchange = showAct;', 'el("dayEyes").onchange = null;'],
    [HTML, "for (const k of ES.ESCAPE.pageDays) {", "for (const k of [0]) {"],
    [HTML, 'const unitsL = M.latticeUnits(retino, { side: "L" })', 'const unitsL = M.latticeUnits(retino, { side: "R" })'],
    [HTML, "canvases: bothCanvases, pace, stop: () => stopped, picture: true, keyCheck: false,\n      eyes: \"both\", both,", "canvases: bothCanvases, pace, stop: () => false, picture: true, keyCheck: false,\n      eyes: \"both\", both,"],   // pure only: Stop must work in the page gate's 2k
    [HTML, 'if (el("act").value === "day" && el("dayEyes").value === "both") { try { await measureDayBoth(); }', 'if (false) { try { await measureDayBoth(); }'],
    [HTML, '<canvas id="eyeL" width="480" height="270" style="display:none"></canvas>', '<canvas id="eyeL" width="240" height="270" style="display:none"></canvas>'],
    [HTML, 'el("bothStrip").textContent = "The threat with both eyes (stage 10): " + ES.ESCAPE.strip;', 'el("bothStrip").textContent = "The threat with both eyes (stage 10): " + ES.ESCAPE.note;'],
    [HTML, "no lateral DN is modelled, so it has no sideways part", "no lateral DN is modelled, so it has a sideways part"],
    [HTML, "if (bothKit) return bothKit;", "if (false) return bothKit;"],
];
// the page's side (BOTH in Chromium on the CPU eye with no device, the command's page script, the runner's try-out, fly-day.html's eyes switch), against the page gate's stage-10 sections. None touches Stop, the
// pace, the day's morning, or a try-out's days or seeds.
export const PAGE_MUTANTS = [
    [HTML, 'for (const id of ["h-eyeL", "eyeL", "h-gfL", "gfL", "bothText", "bothStrip"]) el(id).style.display', 'for (const id of ["h-eyeL", "eyeL", "h-gfL", "gfL", "bothText"]) el(id).style.display'],
    [HTML, 'el("dayEyes").onchange = showAct;', 'el("dayEyes").onchange = null;'],
    [HTML, 'if (both) el("measure").textContent = "Measure the 20 days with both eyes";', 'if (false) el("measure").textContent = "Measure the 20 days with both eyes";'],
    [HTML, 'el("bothStrip").textContent = "The threat with both eyes (stage 10): " + ES.ESCAPE.strip;', 'el("bothStrip").textContent = "The threat with both eyes (stage 10): " + ES.ESCAPE.note;'],
    [HTML, "During the threat, with both eyes: the left Giant Fiber</h2>", "During the threat: the left Giant Fiber</h2>"],
    [HTML, 'if (el("dayEyes").value === "both") {   // stage 10', 'if (el("dayEyes").value === "two") {   // stage 10'],
    [EP, "if (g.eyeL) S.drawEye(g.eyeL, eyes.chains.L.eye, st.values[1], st.imgs[1]);", "if (g.eyeL && false) S.drawEye(g.eyeL, eyes.chains.L.eye, st.values[1], st.imgs[1]);"],
    [EP, "if (g.gfL) S.drawGf(g.gfL, live[1]);", "if (g.gfL && false) S.drawGf(g.gfL, live[1]);"],
    [EP, "if (g.world) {", "if (g.world && false) {"],
    [EP, "const side = E.daySide(k), t0 = now(),", 'const side = "R", t0 = now(),'],
    [EP, "ms.push({ frame: st.ms.frame, draw, whole: st.ms.frame + draw });", "ms.push({ frame: st.ms.frame, draw, whole: st.ms.frame });"],
    [EP, "eyes = E.eyesOf({ unitsR, unitsL, readouts, chainOf }), setupMs = now() - t0;", "eyes = E.eyesOf({ unitsR, unitsL, readouts, chainOf }), setupMs = 0;"],
    [CD, "t2 = await both.act({ k, seed: s.threat, takeoff: !les.gfCut,", "t2 = await both.act({ k, seed: s.threat, takeoff: true,"],
    [CD, "clock.push(Wh.spanOf(\"threat\", at, t2.record.frames)); at += t2.record.frames;", "clock.push(Wh.spanOf(\"threat\", at, t2.record.frames)); at += t2.record.frames - 1;"],
    [CD, "out.threatCpu = { setupMs: t2.setupMs };", "out.threatCpu = { setupMs: 0 };"],
    [WH, 'if (g.eyes === "both") {   // stage 10', 'if (g.eyes === "two") {   // stage 10'],
    [CMD, "const both = EP.bothOf({ unitsR: a.units, unitsL: a.unitsL, retino, circuit })", "const both = EP.bothOf({ unitsR: a.units, unitsL: a.units, retino, circuit })"],
    [CMD, "DNp11: sum(both.readouts[s].weights.DNp11) }]));", "DNp11: sum(both.readouts[s].weights.DNp02) }]));"],
    [CMD, "lesion: a.lesions ? a.lesions[i] : {}, canvases, keyCheck: false,", "lesion: {}, canvases, keyCheck: false,"],
    [CMD, "null, middleAt: a.middleAt, ticks: a.ticks,", "null, middleAt: 1000, ticks: a.ticks,"],
    [CMD, "machine: { cores: K.cores(), load: { before, after: K.loadavg() } }, nUnits: { R:", "machine: null, nUnits: { R:"],
    [RN, 'process.send({ kind: "done", w, n }, () => process.disconnect());', 'process.send({ kind: "done", w, n: n + 1 }, () => process.disconnect());'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
const runOf = (which) => () => spawnSync(process.execPath, which === "pure" ? [GATE] : [PAGE, "--10-only"], { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 900000 : 1800000 });
let green = 0, missing = 0, ran = 0, skipped = 0, stalled = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, run = runOf(which), tag = which === "pure" ? "M" : "P";
    if (!dry && !(which === "page" && pageWhy)) {
        const g0 = run();
        if (g0.status !== 0) { console.log(`  THE ${which.toUpperCase()} GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
        console.log(`  the ${which} gate unmutated: green   ${lastLine(g0)}`);
    }
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        if (part && i % part[1] !== part[0] - 1) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no browser page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, () => to));
        try {
            // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
            const r = run(), stall = r.status === null, red = !stall && r.status !== 0;
            if (stall) stalled++; else if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || lastLine(r)).trim().slice(0, 150)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed), ${skipped} skipped (no browser)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
