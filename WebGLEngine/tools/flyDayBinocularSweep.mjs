// WebGLEngine/tools/flyDayBinocularSweep.mjs -- the sabotage sweep of A Day in the Life, stage 9 (brain/FLY_DAY_DEMO_WIP.md section 17): MUTANTS against the pure gate
// tools/ship/flyDayBinocular-selfcheck.mjs. Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyDayBinocularSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine
//   can sweep at once, each its own)]
// THE GATE RUNS FIRST UNMUTATED: a gate that is red on its own would make every mutant red, so then no mutant is counted and the sweep fails.
// No mutant here makes the gate fly a registered flight. The gate flies only the try-out's seeds (the day's LOOM 21 and 123), and it stops before any flight when a check of its sections 1 to 6 fails;
// the mutants that change the try-out's seeds, the flights or the jobs (M8, M9, M20, M69, M70) are caught there, and the seeds they move to are try-out seeds or are never flown. The worker's choice
// of the try-out (its "1") and the gate's own seeds are not mutated. Mutants that the try-outs cannot tell from the code (the takeoff kept once, the first spike frame kept first, a fiber's scale: the
// try-outs' spikes fall in one frame, on the same 0.5 ms sub-steps) are not in the list; the scale is checked in the text.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayBinocular-selfcheck.mjs");
const BI = "brain/flyDayBinocular.mjs", RN = "tools/flyDayBinocularRun.mjs", AG = "tools/flyDayStage9Agg.mjs";
const RET = "return { held: per.length > 0 && per.every((x) => x.held), per };";
export const MUTANTS = [
    // 17.2 to 17.4's constants
    [BI, 'registeredAt: "2f819e461"', 'registeredAt: "2f819e462"'],
    [BI, 'rows: Object.freeze(["DAY-SAME", "MIRROR", "BLIND", "LEFT", "CROSS", "AHEAD"])', 'rows: Object.freeze(["DAY-SAME", "MIRROR", "BLIND", "LEFT", "CROSS"])'],
    [BI, 'integrity: Object.freeze(["DAY-SAME", "MIRROR", "BLIND"])', 'integrity: Object.freeze(["DAY-SAME", "MIRROR"])'],
    [BI, 'verdictRows: Object.freeze(["LEFT", "CROSS"])', 'verdictRows: Object.freeze(["LEFT"])'],
    [BI, 'arm: "plain", lead: "sky", takeoff: true,', 'arm: "static", lead: "sky", takeoff: true,'],
    [BI, 'arm: "plain", lead: "sky", takeoff: true,', 'arm: "plain", lead: "none", takeoff: true,'],
    [BI, 'arm: "plain", lead: "sky", takeoff: true,', 'arm: "plain", lead: "sky", takeoff: false,'],
    [BI, "seeds: range(111, 10), tryoutSeeds", "seeds: range(112, 10), tryoutSeeds"],
    [BI, "tryout: Object.freeze({ day: 21, seed: 123 })", "tryout: Object.freeze({ day: 21, seed: 124 })"],
    [BI, "aheadShift: -60,", "aheadShift: -50,"],
    [BI, "LEFT: 0.85, CROSS: 0.88,", "LEFT: 0.8, CROSS: 0.88,"],
    [BI, "recede: Object.freeze([115, 118]), recedeEdge", "recede: Object.freeze([115]), recedeEdge"],
    [BI, "recede: Object.freeze([123]), recedeEdge", "recede: Object.freeze([]), recedeEdge"],
    [BI, 'files: Object.freeze({ run: "brain/flyDay-stage9.json" })', 'files: Object.freeze({ run: "brain/flyDay-stage9.node.json" })'],
    // the flights and their paths
    [BI, 'for (const eyes of ["one", "both"])', 'for (const eyes of ["both", "one"])'],
    [BI, 'for (const eyes of ["both", "right"])', 'for (const eyes of ["right", "both"])'],
    [BI, 'for (const eyes of ["both", "mirror"])', 'for (const eyes of ["both", "right"])'],
    [BI, 'out.push({ group: "AHEAD", kind: "loom", seed, eyes: "both" })', 'out.push({ group: "AHEAD", kind: "loom", seed, eyes: "one" })'],
    [BI, "export const keyOf = (f) => `${f.group}/${f.kind}/${f.seed}/${f.eyes}`;", "export const keyOf = (f) => `${f.group}/${f.kind}/${f.seed}`;"],
    [BI, "const days = tryout ? [BINOCULAR.tryout.day] : BINOCULAR.daySeeds,", "const days = tryout ? [BINOCULAR.tryout.day, 22] : BINOCULAR.daySeeds,"],
    [BI, "az: spec.az + BINOCULAR.aheadShift", "az: spec.az - BINOCULAR.aheadShift"],
    [BI, "rows = p.rows.map((row) => ({ ...row, az: -row.az }))", "rows = p.rows.map((row) => ({ ...row, az: row.az }))"],
    [BI, "centres: rows.map((row) => V.bodyAt(P0, row.az, row.el, row.dist, D.DAY_THREAT.r).c)", "centres: rows.map((row) => V.bodyAt(P0, row.az, -row.el, row.dist, D.DAY_THREAT.r).c)"],
    [BI, "if (!BINOCULAR.groups.includes(group)) throw", "if (false) throw"],
    [BI, 'if ((group === "DAY" || group === "AHEAD") && kind !== "loom") throw', 'if (group === "DAY" && kind !== "loom") throw'],
    // the chains, the sides, the changed pixels
    [BI, 'name === "L" ? F.mirrorEye(F.makeEye()) : null', 'name === "L" ? F.makeEye() : null'],
    [BI, "cpu: Cpu.makeCpuEye(eye),", "cpu: Cpu.makeCpuEye(F.makeEye()),"],
    [BI, 'const want = label === "R" ? "R" : "L";', 'const want = label === "L" ? "L" : "R";'],
    [BI, "units: units.map((u) => ({ x: u.x, y: u.y })), nUnits: units.length", "units: units.map((u) => ({ x: u.y, y: u.x })), nUnits: units.length"],
    [BI, "units: units.map((u) => ({ x: u.x, y: u.y })), nUnits: units.length", "units: units.map((u) => ({ x: u.x, y: u.y })), nUnits: units.length + 1"],
    [BI, "if (!Array.isArray(units) || !units.length) throw", "if (!Array.isArray(units)) throw"],
    [BI, "if (a !== b && !(a !== a && b !== b)) n++;", "if (a !== b) n++;"],
    [BI, "if (a !== b && !(a !== a && b !== b)) n++;", "if (a > b && !(a !== a && b !== b)) n++;"],
    // one flight (runThreat2) and the day's one-eyed flight
    [BI, "x.changed.push(changedOf(img.data, x.sky));", "x.changed.push(changedOf(img.data, img.data));"],
    [BI, "vel = D.takeoffVelocity(P.eye, c);", "vel = D.takeoffVelocity(c, P.eye);"],
    [BI, "P.eye[1] + vel[1] * dtS, P.eye[2]", "P.eye[1] + vel[1] * dtS * 2, P.eye[2]"],
    [BI, "theta.push(B.ballAngleDeg(r, len3(sub3(c, P.eye))));", "theta.push(B.ballAngleDeg(r, len3(sub3(c, path.P0.eye))));"],
    [BI, "if (onFrame) await onFrame(k, { P, scene, values: vals });", "if (onFrame) await onFrame(k, { P, scene, values: vals.slice(0, 1) });"],
    [BI, "model: createFastModel({ w, h, units: s.units })", "model: createFastModel({ w, h, units: sides[0].units })"],
    [BI, "sides.length < 1 || sides.length > 2) throw", "sides.length < 1 || sides.length > 3) throw"],
    [BI, "if (sides.length === 2 && (sides[0].chain === sides[1].chain || sides[0].label === sides[1].label)) throw", "if (sides.length === 2 && sides[0].label === sides[1].label) throw"],
    [BI, 'if (typeof takeoff !== "boolean") throw new Error("flyDayBinocular.runThreat2: takeoff', 'if (false) throw new Error("flyDayBinocular.runThreat2: takeoff'],
    [BI, "path.rows.length !== path.centres.length || !path.P0) throw", "!path.P0) throw"],
    [BI, "takeoffBy = spiked;", 'takeoffBy = ["R"];'],
    [BI, 'if (!side || side.label !== "R") throw', "if (!side) throw"],
    [BI, "CD.dayThreat(seed, { takeoff: BINOCULAR.takeoff, eye,", "CD.dayThreat(seed, { takeoff: false, eye,"],
    [BI, "changed.push(changedOf(d, sky));", "changed.push(changedOf(d, d));"],
    [BI, 'sides: [{ label: "R", nAct: t.nAct.slice(), changed,', 'sides: [{ label: "L", nAct: t.nAct.slice(), changed,'],
    [BI, '["R"], theta: null,', '["R"], theta: [],'],
    [BI, "if (sky === null) sky = Float32Array.from(d);", "sky = Float32Array.from(d);"],
    // the rows
    [BI, "held: nAct && spikes && takeoff && leftSilent,", "held: nAct && spikes && takeoff,"],
    [BI, 'l = sideIn(both, "L");', 'l = sideIn(both, "R");'],
    [BI, `return { seed, held: nAct && spikes && takeoff && leftSilent, nAct, spikes, takeoff, leftSilent };\n    });\n    ${RET}`, `return { seed, held: nAct && spikes && takeoff && leftSilent, nAct, spikes, takeoff, leftSilent };\n    });\n    return { held: per.length > 0 && per.some((x) => x.held), per };`],
    [BI, 'm = find("LEFT", kind, seed, "mirror")', 'm = find("LEFT", kind, seed, "both")'],
    [BI, "per.push({ kind, seed, held: nAct && spikes && takeoff, nAct, spikes, takeoff });", "per.push({ kind, seed, held: nAct && spikes, nAct, spikes, takeoff });"],
    [BI, "!s.changed.every((c) => c === 0)) continue;", "!s.changed.some((c) => c === 0)) continue;"],
    [BI, "if (!(s.nAct.every((n) => n === 0) && s.spikes.length === 0)) miss.push", "if (!s.nAct.every((n) => n === 0)) miss.push"],
    [BI, 'f.takeoffBy.includes("L");', 'f.takeoffBy.includes("R");'],
    [BI, "return { seed, held: off && byL, takeoffFrame", "return { seed, held: off, takeoffFrame"],
    [BI, 'for (const [group, far] of [["RIGHT", "L"], ["LEFT", "R"]])', 'for (const [group, far] of [["RIGHT", "R"], ["LEFT", "L"]])'],
    [BI, "per.push({ group, kind, seed, held: !!s && s.spikes.length === 0,", "per.push({ group, kind, seed, held: !!s,"],
    [BI, "s.changed.map((c, k) => (c > 0 ? k : -1))", "s.changed.map((c, k) => (c >= 0 ? k : -1))"],
    [BI, "return { seed, held: !!f && f.takeoffFrame !== null, takeoffFrame: f ? f.takeoffFrame : null, takeoffBy: f ? f.takeoffBy : null, first", "return { seed, held: !!f, takeoffFrame: f ? f.takeoffFrame : null, takeoffBy: f ? f.takeoffBy : null, first"],
    [BI, "first: { R: r ? r.firstSpikeFrame : null, L: l ? l.firstSpikeFrame : null }", "first: { R: l ? l.firstSpikeFrame : null, L: r ? r.firstSpikeFrame : null }"],
    [BI, 'if (!daySame || !mirror || !blind) return "NOT WEIGHED";', 'if (!daySame || !mirror) return "NOT WEIGHED";'],
    [BI, 'return left && cross ? "SUPPORTED" : "NOT SUPPORTED";', 'return left || cross ? "SUPPORTED" : "NOT SUPPORTED";'],
    // the runner
    [RN, '"brain/flyDayCpuDay.mjs", "brain/flyDayCpuEye.mjs", "brain/flyDayStealth.mjs"', '"brain/flyDayCpuDay.mjs", "brain/flyDayStealth.mjs"'],
    [RN, 'createHash("sha256").update(read(m))', 'createHash("sha1").update(read(m))'],
    [RN, '...days.map((seed) => ({ kind: "day", seed }))', '...days.slice(1).map((seed) => ({ kind: "day", seed }))'],
    [RN, '...seeds.map((seed) => ({ kind: "ahead", seed }))', '...seeds.slice(1).map((seed) => ({ kind: "ahead", seed }))'],
    [RN, "d = x !== x && y !== y ? 0 : x !== x || y !== y ? Infinity : Math.abs(x - y);", "d = x !== x || y !== y ? Infinity : Math.abs(x - y);"],
    [RN, "if (d > max) { max = d; frame = k; cell = i; }", "if (d >= max) { max = d; frame = k; cell = i; }"],
    [RN, "if (a[k].length !== b[k].length) throw", "if (false) throw"],
    [RN, 'sides: [C.R, C.L] });\n        return [named("DAY"', 'sides: [C.R] });\n        return [named("DAY"'],
    [RN, "sides: [C.Lr], onFrame", "sides: [C.L], onFrame"],
    [RN, "valueDiff: valueDiff(mirror, right)", "valueDiff: valueDiff(right, right)"],
    [RN, 'BI.pathOf("AHEAD", "loom", job.seed)', 'BI.pathOf("RIGHT", "loom", job.seed)'],
    [RN, "if (got.has(k)) throw new Error(`flyDayBinocularRun.assemble: ${k} came back twice`);", ""],
    [RN, 'if (got.size !== flights.length) throw new Error("flyDayBinocularRun.assemble: a flight no job asked for came back");', ""],
    [RN, 'Lr: BI.sideOf("Lr", L, uR)', 'Lr: BI.sideOf("Lr", L, uL)'],
    [RN, "|| tryout === registered ||", "|| (tryout && registered) ||"],
    [RN, "if (!out || out.startsWith(\"--\") ||", "if (!out ||"],
    [RN, ' || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };', ") return { ok: false };"],
    [RN, ": Math.min(4, os.cpus().length);", ": Math.min(3, os.cpus().length);"],
    [RN, 'path: "node", tryout, modules,', 'path: "node", tryout: false, modules,'],
    [RN, 'nUnits: { R: loadUnits("R").length, L: loadUnits("L").length }', 'nUnits: { R: loadUnits("R").length, L: loadUnits("R").length }'],
    [RN, '${tryout ? " (TRYOUT: not the registered experiment)" : ""}', ""],
    [RN, "if (i % k === w) {", "if (i % k === 0) {"],
    [RN, "process.send(f); n++; }", "process.send(f); }"],
    // the reader
    [AG, '"LEFT/mirror": ["Lr"]', '"LEFT/mirror": ["L"]'],
    [AG, "UNITS = Object.freeze({ R: 57, L: 58, Lr: 57 })", "UNITS = Object.freeze({ R: 57, L: 57, Lr: 57 })"],
    [AG, " || s.changed[0] !== 0) return", ") return"],
    [AG, "s.nAct.every((n) => int(n) && n >= 0 && n <= u)", "s.nAct.every((n) => int(n) && n >= 0)"],
    [AG, "(i === 0 || t > s.spikes[i - 1])", "(i === 0 || t >= s.spikes[i - 1])"],
    [AG, "fin(t) && t > 0 && t <= frames * STEP", "fin(t) && t >= 0 && t <= frames * STEP"],
    [AG, "s.spikes[0] <= (s.firstSpikeFrame + 1) * STEP + 1e-9", "s.spikes[0] <= (s.firstSpikeFrame + 2) * STEP + 1e-9"],
    [AG, "if (f.takeoffFrame !== off) return", "if (false) return"],
    [AG, "if (J(f.takeoffBy) !== J(by)) return", "if (false) return"],
    [AG, 'f.group === "DAY" && f.eyes === "one" ? f.theta !== null :', 'f.group === "DAY" && f.eyes === "one" ? false :'],
    [AG, '} else if ("valueDiff" in f) return', "} else if (false) return"],
    [AG, "if (N.tryout !== tryout) bad.push", "if (N.tryout === !tryout) bad.push"],
    [AG, "if (J(N.registration) !== J(BI.REGISTRATION)) bad.push", "if (false) bad.push"],
    [AG, "if (!N.modules || MODULES.some((m) => !hex64(N.modules[m]))) bad.push", "if (!N.modules) bad.push"],
    [AG, "|| N.nUnits.L !== UNITS.L) bad.push", ") bad.push"],
    [AG, "else for (let i = 0; i < want.length; i++) {", "else for (let i = 0; i < want.length - 1; i++) {"],
    [AG, "for (const n of got) if (!named.has(n) && !edge.has(n)) out.extra.push", "for (const n of got) if (!named.has(n)) out.extra.push"],
    [AG, "for (const n of named) if (all.has(n) && !set.has(n)) out.missing.push", "for (const n of named) if (false) out.missing.push"],
    [AG, "if (!integ.ok) { lines.push(`${T}VERDICT: NOT WEIGHED", "if (false) { lines.push(`${T}VERDICT: NOT WEIGHED"],
    [AG, "const integrity = ds.held && mi.held && bl.held,", "const integrity = ds.held && mi.held,"],
    [AG, 'one: find("RIGHT", "loom", s, "right")', 'one: find("RIGHT", "loom", s, "both")'],
    [AG, "l === null || (r !== null && r < l) ? \"R first\"", "l === null || (r !== null && r > l) ? \"R first\""],
    [AG, "(f.valueDiff.max > a.valueDiff.max ? f : a)", "(f.valueDiff.max < a.valueDiff.max ? f : a)"],
    [AG, 'x.group === "RIGHT" ? "L" : "R")', 'x.group === "RIGHT" ? "R" : "L")'],
    [AG, "if (!runPath || process.argv.length !== 3) {", "if (!runPath) {"],
    [AG, '.digest("hex") !== (run.modules || {})[m]', '.digest("hex") === (run.modules || {})[m]'],
    [AG, "seeds: [BN.tryout.seed], seen: BN.seenTryout }", "seeds: [BN.tryout.seed], seen: BN.seen }"],
    [AG, "lines.push(`${T}VERDICT: ${verdict}`);", "lines.push(`${T}VERDICT: SUPPORTED`);"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const runGate = () => spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 900000 });
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
let green = 0, missing = 0, ran = 0, stalled = 0;
if (!dry) {
    const g0 = runGate();
    if (g0.status !== 0) { console.log(`  THE GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
    console.log(`  the gate unmutated: green   ${lastLine(g0)}`);
}
MUTANTS.forEach(([rel, from, to], i) => {
    const id = `${i + 1}`;
    if (only && !only.has(id)) return;
    if (part && i % part[1] !== part[0] - 1) return;
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${id}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, () => to));
    try {
        // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep
        const r = runGate(), stall = r.status === null, red = !stall && r.status !== 0;
        if (stall) stalled++; else if (!red) green++;
        console.log(`  M${id}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || lastLine(r)).trim().slice(0, 150)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
