// WebGLEngine/tools/ship/headToHead195-selfcheck.mjs -- the gate on Round H195 (brain/HEAD_TO_HEAD.md): why H178's rigid reference converges on
// nothing. It checks the floor arithmetic against hand figures, the convergence test the round proposes, the graded-step shape, the determinism, the
// parts, the checks, the verdict and the report, all against records built here -- never against the round's own result, which a round may not grade
// itself by.
//
// SABOTAGE LOG (2026-12-26, 38 breaks of tools/ship/headToHead195.mjs in scratch git worktrees, each beside an UNBROKEN control; written after they ran):
//   01 floorOf drops the 2                                  -> RED rows 2, 2b        17 readStep reuses one solve for the determinism check -> RED row 6
//   02 floorOf drops EPSILON                                -> RED rows 2, 2b, 3     18 fellOf loses its sign                              -> RED rows 7, 7a
//   03 floorOf has no square root                           -> RED 2c, 3b, 9, 9b3    19 fellOf divides by the patient energy               -> RED row 7
//   04 floorOf forgets Math.abs                             -> RED row 2b            20 readStep takes the HIGHEST patient energy          -> RED row 7c
//   05 floorOf puts the curvature outside the root          -> RED 2, 2b, 2c, 3      21 readStep runs one patient start, not three         -> RED row 7c
//   06 settledBar takes the min, not the max                -> RED 3b, 9, 9c, 10b    22 patientIterations takes the min, not the max       -> RED row 5d
//   07 settledBar drops FLOOR_FACTOR                        -> RED 9, 9c, 10b        23 check 2 drops the took-an-iteration clause         -> RED row 8b2
//   08 settledBar ignores the accept bar                    -> RED row 3b            24 check 2 drops the memory comparison                -> RED row 8b4
//   09 curvatureAt returns the FIRST, not the largest       -> RED row 4             24b check 2 drops the stall comparison                -> RED row 8b4
//   10 curvatureAt uses a forward difference                -> RED row 4b            25 check 3 accepts any row count                      -> RED rows 5b, 8c
//   11 curvatureAt divides by h, not 2h                     -> RED 4, 4b, 4c         26 check 4 drops "curvature > 0"                      -> RED row 8d
//   12 curvatureAt forgets Math.abs                         -> RED row 4c            27 check 5 compares the fingerprint with itself       -> RED 8e, 10, 10d
//   13 STRIDE 6 -> 5                                        -> RED rows 1, 5b        28 THE ANSWER IS SETTLED uses >= SETTLED              -> RED 7b, 9, 9a, 10b
//   14 readCell grades at (i + 1) % STRIDE                  -> RED row 5c            29 THE FLOOR EXPLAINS THE STALL reads loose cells too -> RED row 9b
//   15 readCell advances non-graded steps by the free target -> RED row 5c           30 CLOTH IS UNAFFECTED drops the converged clause     -> RED rows 9d, 10b
//   16 readCell drops the non-graded advance                -> RED row 5c            31 verdictOf names a part when a check failed         -> RED row 10
//   32 readCell keeps the comment but grades at (i + 2) % STRIDE -> RED row 5c
// All 38 red BY NAME. The FIRST attempt was INVALID and is not counted above: the worktrees are built from HEAD, headToHead195Cmd.mjs was not yet
// committed, and row 11b's file read threw -- so the UNBROKEN control itself crashed. Four breaks then slipped the corrected run (14, 18, 22, 24),
// each a gap in this gate and not a pass:
//   * 14 -- row 5c matched `i % STRIDE === 0` in readCell's own COMMENT, because Function.prototype.toString keeps comments. Row 5c now strips
//     them, and break 32 keeps the comment while breaking the code to prove the stripping works.
//   * 18 -- row 7 matched `(eBase - ePatient) / Math.abs(eBase)`, which is a SUBSTRING of `Math.abs(eBase - ePatient) / Math.abs(eBase)`. The fall
//     is now its own exported function, fellOf, and rows 7 and 7a test it with a patient pass that ended higher.
//   * 22 -- nothing read patientIterations: every hand record set it by hand. Row 5d runs ONE real step of CHAIN and requires it to equal the max
//     of that row's own three patient counts, which the gate works out itself.
//   * 24 -- row 8b3 read check 2's WORDING, which still said "memory 400 over 50" after the comparison was deleted. Row 8b4 reads the condition's
//     own code, which is the only route open: BASE and PATIENT are frozen constants, so no record built here could vary them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead195.mjs";

let fails = 0;
const ok = (name, pass, detail = "") => { console.log(`  ${pass ? "PASS" : "FAIL"} ${name}${detail ? " -- " + detail : ""}`); if (!pass) fails++; };
const near = (a, b, tol) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// ---------- 1: the registered shape ----------
ok("1 the bars are the ones registered", H.SETTLED === 1e-9 && H.FLOOR_FACTOR === 20 && H.BELOW === 100 && H.CONVERGED === 0.995 && H.STEPS === 240 && H.STRIDE === 6 && H.GRADED === 40,
    `SETTLED ${H.SETTLED}, FLOOR_FACTOR ${H.FLOOR_FACTOR}, BELOW ${H.BELOW}, CONVERGED ${H.CONVERGED}, ${H.GRADED} graded of ${H.STEPS} at ${H.STRIDE}`);
ok("1b the cells are H194's three, two hinged and one loose", H.CELLS.length === 3 && H.CELLS.map((c) => c.key).join(",") === "CHAIN,HEAP,CHAIN48" && H.CELLS.filter((c) => c.hinged).length === 2 && !H.CELLS[1].hinged);
ok("1c the base is H116's settings and the patient pass is its fallback", H.BASE.accept === 1e-8 && H.BASE.tolerance === 1e-10 && H.BASE.memory === 50 && H.BASE.stall === 100
    && H.PATIENT.memory === 400 && H.PATIENT.stall === 2000 && H.PATIENT.restarts === 20 && H.PATIENT.accept === H.BASE.accept,
    `graded on accept ${H.BASE.accept}, not tolerance ${H.BASE.tolerance}; memory ${H.BASE.memory} then ${H.PATIENT.memory}, stall ${H.BASE.stall} then ${H.PATIENT.stall}`);

// ---------- 2: the floor, against hand arithmetic ----------
// sqrt(2 eps |E| k): with E = 1 and k = 1 / (2 eps) the root is exactly 1.
ok("2 the floor is sqrt(2 eps |E| k)", near(H.floorOf(1, 1 / (2 * Number.EPSILON)), 1, 1e-12) && near(H.floorOf(8.59e-1, 2.0e7), 8.7299e-5, 1e-4) && near(H.floorOf(5.95e-4, 2.0e7), 2.2982e-6, 1e-4),
    `E 1, k 1/(2 eps) -> ${H.floorOf(1, 1 / (2 * Number.EPSILON))}; a stretched chain -> ${H.floorOf(8.59e-1, 2.0e7).toExponential(4)}; a graded step -> ${H.floorOf(5.95e-4, 2.0e7).toExponential(4)}`);
ok("2b a negative energy gives the same floor as its absolute value", H.floorOf(-5.95e-4, 2.0e7) === H.floorOf(5.95e-4, 2.0e7) && H.floorOf(-1, 1 / (2 * Number.EPSILON)) === 1);
ok("2c the floor grows as the square root of each argument", near(H.floorOf(4, 1) / H.floorOf(1, 1), 2, 1e-12) && near(H.floorOf(1, 9) / H.floorOf(1, 1), 3, 1e-12) && H.floorOf(0, 1e9) === 0);

// ---------- 3: the convergence test the round proposes ----------
ok("3 the bar is FLOOR_FACTOR times the floor where the floor is the larger", near(H.settledBar(5.95e-4, 2.0e7), 20 * 2.2982e-6, 1e-4), `${H.settledBar(5.95e-4, 2.0e7).toExponential(4)} against 20 x 2.2982e-6`);
ok("3b the bar never falls below the accept bar", H.settledBar(1e-30, 1) === H.BASE.accept && H.settledBar(0, 0) === H.BASE.accept && H.settledBar(5.95e-4, 2.0e7) > H.BASE.accept,
    `a free-fall step -> ${H.settledBar(1e-30, 1)}, which is the accept bar`);

// ---------- 4: the curvature, against energies whose curvature is known by hand ----------
const quad = (k) => ({ evaluate: (y) => ({ total: 0.5 * k.reduce((s, v, i) => s + v * y[i] * y[i], 0), grad: Float64Array.from(k.map((v, i) => v * y[i])) }) });
const kinked = { evaluate: (y) => ({ total: 0, grad: Float64Array.from([y[0] < 0 ? 1000 * y[0] : 0]) }) };
ok("4 the curvature is the largest diagonal second derivative", near(H.curvatureAt(quad([3, 11, 7]), new Float64Array(3)), 11, 1e-6), `${H.curvatureAt(quad([3, 11, 7]), new Float64Array(3))} against 11`);
ok("4b it is a CENTRAL difference: a gradient steep below the point and flat above reads as half its slope, where a forward difference reads none of it",
    near(H.curvatureAt(kinked, new Float64Array(1)), 500, 1e-6), `${H.curvatureAt(kinked, new Float64Array(1))} against 500, half of 1000`);
ok("4c a falling gradient reads as curvature, not as a negative", near(H.curvatureAt(quad([-13]), new Float64Array(1)), 13, 1e-6), `${H.curvatureAt(quad([-13]), new Float64Array(1))} against 13`);

// ---------- 5 to 7: records built here, so the parts and checks are read against figures written in this file ----------
const patientsOf = (answer, target, start) => [{ who: "answer", iterations: 0, gmax: 1e-5, energy: answer }, { who: "target", iterations: 131, gmax: 8e-6, energy: target }, { who: "start", iterations: 190, gmax: 1.4e-7, energy: start }];
const row = (over) => { const energy = 5.95e-4, curvature = 2.0e7, floor = H.floorOf(energy, curvature), bar = H.settledBar(energy, curvature), p = patientsOf(energy, energy, energy);
    return { gmax: over * floor, converged: false, iterations: 212, same: true, energy, patientEnergy: energy, fell: 0, curvature, floor, bar, overFloor: over, patients: p, patientIterations: 190 }; };
const cellOf = (key, hinged, over = 6, n = H.GRADED) => ({ key, hinged, bodies: 6, rows: Array.from({ length: n }, () => row(over)) });
const clothOf = (floor = 1e-11) => H.CLOTH.map((name) => ({ name, gmax: 8.8e-11, converged: true, energy: 1e-9, curvature: 2e2, floor, accept: H.BASE.accept }));
const good = { round: "H195", h194: "a".repeat(64), h194OnDisk: "a".repeat(64), steps: 240, cells: [cellOf("CHAIN", true), cellOf("HEAP", false), cellOf("CHAIN48", true)], cloth: clothOf() };

ok("5 a cell of the registered shape has GRADED rows", good.cells.every((c) => c.rows.length === H.GRADED) && H.checks(good).find((c) => c.id === 3).pass);
ok("5b a cell graded at the wrong stride is caught", !H.checks({ ...good, cells: [cellOf("CHAIN", true, 6, 48), good.cells[1], good.cells[2]] }).find((c) => c.id === 3).pass,
    "48 rows is what (i + 1) % STRIDE grades over 240 steps, which misses the first step H194 grades");
// readCell's text with its comments stripped: a comment saying "grades at i % STRIDE === 0" would otherwise satisfy a test of the code.
const bare = (f) => f.toString().replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
ok("5c the round advances by the reference at every step, graded or not", /referenceOf\(world, problem\)\.pose/.test(bare(H.readCell)) && /\bi % STRIDE === 0/.test(bare(H.readCell)),
    "readCell's code with comments stripped: a world advanced by an arm is a different trajectory, and H194's gaps would then not be the same problems");
ok("5d ONE real step of CHAIN is graded, and its row is the shape the parts read", (() => {
    // The cheapest run that tells i % STRIDE === 0 from (i + 1) % STRIDE === 0: the first grades step 0, the second grades nothing.
    const one = H.readCell(H.CELLS[0], () => {}, 1);
    if (one.rows.length !== 1) return false;
    const r = one.rows[0];
    return r.patients.length === 3 && r.patients.map((p) => p.who).join(",") === "answer,target,start"
        && r.patientIterations === Math.max(...r.patients.map((p) => p.iterations))        // the max, not the min: the gate works it out from the row itself
        && r.same === true && r.curvature > 0 && Number.isFinite(r.energy) && r.gmax > 0;
})(), (() => { const r = H.readCell(H.CELLS[0], () => {}, 1).rows[0]; return `step 0: gmax ${r.gmax.toExponential(2)}, floor ${r.floor.toExponential(2)}, patient iterations ${r.patients.map((p) => p.iterations).join("/")} -> ${r.patientIterations}`; })());
ok("6 the determinism check reads two separate solves", (H.readStep.toString().match(/referenceOf\(world, problem\)/g) || []).length >= 2,
    `referenceOf appears ${(H.readStep.toString().match(/referenceOf\(world, problem\)/g) || []).length} times in readStep`);
ok("7 `fell` is the fall as a share of the REFERENCE's energy, not the patient pass's", near(H.fellOf(1e-3, 0.5e-3), 0.5, 1e-9) && near(H.fellOf(1e-3, 2e-3), -1.0, 1e-9) && H.fellOf(0, 1e-9) === 0,
    `a half fall reads ${H.fellOf(1e-3, 0.5e-3)} against the reference, where against the patient pass it would read ${(1e-3 - 0.5e-3) / 0.5e-3}`);
ok("7a a patient pass that ended HIGHER keeps its sign", H.fellOf(1e-3, 1e-3 + 1e-16) < 0 && H.fellOf(5.95e-4, 5.95e-4 * (1 + 9.29e-14)) < 0,
    `the round's own worst rise reads ${H.fellOf(5.95e-4, 5.95e-4 * (1 + 9.29e-14)).toExponential(2)}; with the sign lost it would read as a FALL and the part would still pass`);
ok("7b a patient pass that ends HIGHER gives a negative fall, which the part does not fail on", H.partsOf({ ...good, cells: good.cells.map((c) => ({ ...c, rows: c.rows.map((r) => ({ ...r, fell: -7.8e-12 })) })) })[0].yes,
    "the round's own readings run to -9.3e-14, and the bar is an upper one");
ok("7c the patient energy is the LOWEST of three starts", /Math\.min\(\.\.\.patients\.map/.test(H.readStep.toString()) && /"answer"[\s\S]*"target"[\s\S]*"start"/.test(H.readStep.toString()),
    "readStep's own text: with one start, or with the highest of three, a lower minimum found elsewhere would go unseen");

// ---------- 8: the checks ----------
const checkFails = (r, id) => !H.checks(r).find((c) => c.id === id).pass;
const swap = (r, i, f) => ({ ...r, cells: r.cells.map((c, j) => (j === i ? { ...c, rows: c.rows.map(f) } : c)) });
ok("8 every check passes on the good record", H.checks(good).every((c) => c.pass) && H.checks(good).length === 5);
ok("8a a step that did not reproduce fails check 1", checkFails(swap(good, 0, (r, k) => (k === 7 ? { ...r, same: false } : r)), 1));
ok("8b three patient starts are required at every graded step", checkFails(swap(good, 0, (r) => ({ ...r, patients: r.patients.slice(0, 1) })), 2));
ok("8b2 a step where every patient pass stalled at once fails check 2", checkFails(swap(good, 1, (r, k) => (k === 0 ? { ...r, patients: r.patients.map((p) => ({ ...p, iterations: 0 })), patientIterations: 0 } : r)), 2),
    "this is the clause H195's amendment added, and the clause its own run failed on -- the six HEAP free-fall steps, where there is nothing to solve");
ok("8b3 check 2 says in words that it compares the settings", H.checks(good).find((c) => c.id === 2).what.includes(`memory ${H.PATIENT.memory} over ${H.BASE.memory}`) && H.PATIENT.memory > H.BASE.memory);
ok("8b4 and check 2's CONDITION compares all three settings, not just its wording", /PATIENT\.memory > BASE\.memory/.test(bare(H.checks)) && /PATIENT\.restarts > BASE\.restarts/.test(bare(H.checks)) && /PATIENT\.stall > BASE\.stall/.test(bare(H.checks)),
    "read from the condition's own code: BASE and PATIENT are frozen constants, so no record the gate can build would vary them");
ok("8c a short cell fails check 3", checkFails({ ...good, cells: [cellOf("CHAIN", true, 6, H.GRADED - 1), good.cells[1], good.cells[2]] }, 3));
ok("8c2 a record with fewer than three cells fails every cell check", [1, 2, 3, 4].every((id) => checkFails({ ...good, cells: good.cells.slice(0, 2) }, id)));
ok("8d a curvature of zero or below, or an energy that is not finite, fails check 4", checkFails(swap(good, 0, (r) => ({ ...r, curvature: 0 })), 4) && checkFails(swap(good, 2, (r) => ({ ...r, curvature: -1 })), 4)
    && checkFails(swap(good, 0, (r) => ({ ...r, energy: Number.NaN })), 4));
ok("8e a record whose fingerprint does not match fails check 5", checkFails({ ...good, h194OnDisk: "b".repeat(64) }, 5) && checkFails({ ...good, h194: "short" }, 5));

// ---------- 9: the parts ----------
const parts = (r) => Object.fromEntries(H.partsOf(r).map((p) => [p.name, p.yes]));
ok("9 every part is YES on the good record", H.partsOf(good).length === 5 && H.partsOf(good).every((p) => p.yes) && H.PARTS.length === 5);
ok("9a a fall at the bar is settled and one above it is not", parts(swap(good, 0, (r) => ({ ...r, fell: H.SETTLED })))[H.PARTS[0]] && !parts(swap(good, 0, (r) => ({ ...r, fell: H.SETTLED * 1.000001 })))[H.PARTS[0]]);
ok("9b the floor part reads the HINGED cells only", parts(swap(good, 1, (r) => ({ ...r, gmax: 1e9 * r.floor, overFloor: 1e9 })))[H.PARTS[1]] && !parts(swap(good, 0, (r) => ({ ...r, gmax: 21 * r.floor })))[H.PARTS[1]],
    "a loose world in free fall has no contact and so no floor to be at; the round registers this part over the hinged two");
ok("9b2 a gradient at FLOOR_FACTOR times the floor passes and just over it does not", parts({ ...good, cells: [cellOf("CHAIN", true, H.FLOOR_FACTOR), good.cells[1], cellOf("CHAIN48", true, H.FLOOR_FACTOR)] })[H.PARTS[1]]
    && !parts({ ...good, cells: [cellOf("CHAIN", true, H.FLOOR_FACTOR), good.cells[1], cellOf("CHAIN48", true, H.FLOOR_FACTOR * 1.000001)] })[H.PARTS[1]],
    "the round's own CHAIN48 reads 21.33 at one step, which is what turned this part NO");
ok("9b3 THE BAR IS BELOW THE FLOOR reads BELOW times the accept bar", (() => { const at = (floor) => swap(good, 0, (r) => ({ ...r, floor }));
    return parts(at(H.BELOW * H.BASE.accept))[H.PARTS[2]] && !parts(at(H.BELOW * H.BASE.accept * 0.999999))[H.PARTS[2]]; })(),
    "the round's own hinged readings sit at about 132 times, so this part is tight");
ok("9c the floor test must weigh EVERY cell, the loose one included", (() => { const miss = Math.ceil(H.GRADED * (1 - H.CONVERGED)) + 1;
    return !parts(swap(good, 1, (r, k) => (k < miss ? { ...r, gmax: 10 * r.bar } : r)))[H.PARTS[3]] && parts(good)[H.PARTS[3]]; })(),
    `${Math.ceil(H.GRADED * (1 - H.CONVERGED)) + 1} of ${H.GRADED} steps over the bar is past ${100 * H.CONVERGED}%`);
ok("9c2 one miss of forty is already past the bar, which is what CHAIN48 did", !parts(swap(good, 2, (r, k) => (k === 0 ? { ...r, gmax: 10 * r.bar } : r)))[H.PARTS[3]], `1 / ${H.GRADED} = ${(1 / H.GRADED * 100).toFixed(1)}% missed against ${(100 * (1 - H.CONVERGED)).toFixed(1)}% allowed`);
ok("9d cloth is only unaffected if its floor is under the bar AND it still converges", !parts({ ...good, cloth: clothOf(H.BASE.accept) })[H.PARTS[4]]
    && !parts({ ...good, cloth: good.cloth.map((q) => ({ ...q, converged: false })) })[H.PARTS[4]] && !parts({ ...good, cloth: good.cloth.slice(0, 2) })[H.PARTS[4]],
    "DRAPE's own floor read 6.20e-8 against a bar of 1e-8, which is what turned this part NO");

// ---------- 10: the verdict and the report ----------
ok("10 a failed check hides every part", (() => { const v = H.verdictOf({ ...good, h194OnDisk: "b".repeat(64) }); return v.startsWith("NOT WEIGHED (check 5") && !H.PARTS.some((p) => v.includes(p)); })(),
    H.verdictOf({ ...good, h194OnDisk: "b".repeat(64) }).slice(0, 60));
ok("10b a weighed verdict names every part, and NOT only where it is NO", (() => { const v = H.verdictOf(good);
    if (H.PARTS.some((p) => !v.includes(p)) || v.includes("NOT:")) return false;
    const one = H.verdictOf({ ...good, cloth: good.cloth.map((q) => ({ ...q, converged: false })) });
    return one.includes(`NOT: ${H.PARTS[4]}`) && !one.includes(`NOT: ${H.PARTS[0]}`); })(), H.verdictOf(good).slice(0, 80));
ok("10c the report names each cell, each cloth scene, every check and every part", (() => { const lines = H.report(good).join("\n");
    return H.CELLS.every((c) => lines.includes(c.key)) && H.CLOTH.every((n) => lines.includes(n)) && H.PARTS.every((p) => lines.includes(p))
        && [1, 2, 3, 4, 5].every((i) => lines.includes(`check ${i}:`)) && lines.includes("VERDICT:") && /patient from the answer: 0 to 0 iterations/.test(lines); })());
ok("10d the report says CHECK FAILED where a check failed", H.report({ ...good, h194OnDisk: "b".repeat(64) }).join("\n").includes("CHECK FAILED 5:"));

// ---------- 11: the export surface, for definitionGates ----------
const WANT = ["STEPS", "STRIDE", "GRADED", "BASE", "PATIENT", "SETTLED", "FLOOR_FACTOR", "BELOW", "CONVERGED", "RECHECK", "CELLS", "CLOTH", "CLOTH_STEP",
    "fellOf", "floorOf", "settledBar", "curvatureAt", "readStep", "readCell", "readCloth", "h194Record", "medianOf", "rateOf", "floorRateOf", "checks", "PARTS", "partsOf", "verdictOf", "report"];
ok("11 every export the round has is named here", WANT.every((k) => k in H) && Object.keys(H).every((k) => WANT.includes(k)),
    `${Object.keys(H).length} exports; in the round but not named here: ${Object.keys(H).filter((k) => !WANT.includes(k)).join(",") || "none"}; named here but absent: ${WANT.filter((k) => !(k in H)).join(",") || "none"}`);
ok("11b the command has no exports of its own", (() => { const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "headToHead195Cmd.mjs");
    const src = fs.readFileSync(file, "utf8"); return fs.existsSync(file) && !/^\s*export[\s{]/m.test(src) && src.includes("headToHead195.mjs"); })(),
    "read from tools/ship/headToHead195Cmd.mjs: a command with exports would need a caller that is not a gate");

console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exit(fails ? 1 : 0);
