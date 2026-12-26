// WebGLEngine/tools/flyGfJumpSweep.mjs -- the sabotage sweep of stage 16, the jump's motor end (brain/FLY_DAY_DEMO_WIP.md section 29): MUTANTS against the pure gate tools/ship/flyGfJump-selfcheck.mjs.
// Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyGfJumpSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine can
//   sweep at once, each its own)]
// THE GATE RUNS FIRST UNMUTATED: a gate that is red on its own would make every mutant red, so then no mutant is counted and the sweep fails; and a gate that skipped its python sections (no pyarrow)
// would not see the extract's mutants, so then too no mutant is counted.
// No mutant here can make the gate read the release's tables or vendor/male-cns/gf-outputs.json (not fetched when this was written): the gate gives every function its inputs, writes its made-up Feather
// tables in a temporary directory, and reads nothing of vendor/male-cns but PROVENANCE.md.
// LEFT OUT AS EQUAL: the ties in measuresOf's three sorts by name (the made-up world has no two types of the same synapse count); zeroG's "both" key (every reader of it names the key); the extract's
// `if via:` guard (with no via cell the loop runs over an empty filter and writes the same file); groupsOf's `!n` guard (an empty type name matches no key either way, as every rule needs a non-empty key);
// and which key viaOk reads the via cells by, when that key is PSI (FETCH's own check holds the file's viaKey to PSI, so no file can tell the file's key from the module's). A guard on the hash link's
// first extract is left out too, and the code reads that extract defensively instead: with no extract in the record at all, the hash comparison misses on its own.
// Run it in a copy of the engine, as the other sweeps are.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyGfJump-selfcheck.mjs");
const TM = "brain/flyGfJump.mjs", AG = "tools/flyDayStage16Agg.mjs", FT = "tools/flyGfJumpFetch.mjs", PY = "tools/maleCnsGfOutputsExtract.py";
export const MUTANTS = [
    // flyGfJump: section 29's constants
    [TM, 'registeredAt: "4000c34c7"', 'registeredAt: "4000c34c8"'],
    [TM, 'section: 29, registeredAt', 'section: 28, registeredAt'],
    [TM, 'rows: Object.freeze(["NAMED", "TTM", "PSI", "DLM-2", "SPREAD"])', 'rows: Object.freeze(["TTM", "NAMED", "PSI", "DLM-2", "SPREAD"])'],
    [TM, 'rows: Object.freeze(["NAMED", "TTM", "PSI", "DLM-2", "SPREAD"])', 'rows: Object.freeze(["NAMED", "TTM", "PSI", "DLM-2"])'],
    [TM, 'gf: Object.freeze({ type: "DNp01", right: 10001, left: 10010 })', 'gf: Object.freeze({ type: "DNp02", right: 10001, left: 10010 })'],
    [TM, 'gf: Object.freeze({ type: "DNp01", right: 10001, left: 10010 })', 'gf: Object.freeze({ type: "DNp01", right: 10010, left: 10001 })'],
    [TM, 'groups: Object.freeze(["TTM", "PSI", "DLM"])', 'groups: Object.freeze(["TTM", "DLM", "PSI"])'],
    [TM, 'groups: Object.freeze(["TTM", "PSI", "DLM"])', 'groups: Object.freeze(["TTM", "PSI"])'],
    [TM, 'keys: Object.freeze({ TTM: "TTMN", PSI: "PSI", DLM: "DLM" })', 'keys: Object.freeze({ TTM: "TTM", PSI: "PSI", DLM: "DLM" })'],
    [TM, 'keys: Object.freeze({ TTM: "TTMN", PSI: "PSI", DLM: "DLM" })', 'keys: Object.freeze({ TTM: "TTMN", PSI: "PSI", DLM: "DLMN" })'],
    [TM, 'rules: Object.freeze({ TTM: "starts", PSI: "key", DLM: "contains" })', 'rules: Object.freeze({ TTM: "contains", PSI: "key", DLM: "contains" })'],
    [TM, 'rules: Object.freeze({ TTM: "starts", PSI: "key", DLM: "contains" })', 'rules: Object.freeze({ TTM: "starts", PSI: "starts", DLM: "contains" })'],
    [TM, 'rules: Object.freeze({ TTM: "starts", PSI: "key", DLM: "contains" })', 'rules: Object.freeze({ TTM: "starts", PSI: "key", DLM: "starts" })'],
    [TM, 'bounds: Object.freeze({ ttmMin: 1, psiMin: 10, spreadMax: 0.5 })', 'bounds: Object.freeze({ ttmMin: 2, psiMin: 10, spreadMax: 0.5 })'],
    [TM, 'bounds: Object.freeze({ ttmMin: 1, psiMin: 10, spreadMax: 0.5 })', 'bounds: Object.freeze({ ttmMin: 1, psiMin: 9, spreadMax: 0.5 })'],
    [TM, 'bounds: Object.freeze({ ttmMin: 1, psiMin: 10, spreadMax: 0.5 })', 'bounds: Object.freeze({ ttmMin: 1, psiMin: 10, spreadMax: 0.6 })'],
    [TM, 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.80,', 'forecasts: Object.freeze({ FETCH: 0.93, NAMED: 0.80,'],
    [TM, 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.80,', 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.85,'],
    [TM, 'TTM: 0.70, PSI: 0.55,', 'TTM: 0.75, PSI: 0.55,'],
    [TM, 'TTM: 0.70, PSI: 0.55,', 'TTM: 0.70, PSI: 0.50,'],
    [TM, '"DLM-2": 0.80, SPREAD: 0.75 })', '"DLM-2": 0.85, SPREAD: 0.75 })'],
    [TM, '"DLM-2": 0.80, SPREAD: 0.75 })', '"DLM-2": 0.80, SPREAD: 0.70 })'],
    [TM, 'needs: Object.freeze({ TTM: Object.freeze(["TTM"]), PSI: Object.freeze(["PSI"]), "DLM-2": Object.freeze(["DLM", "PSI"]), SPREAD: Object.freeze(["TTM", "PSI", "DLM"]) })',
        'needs: Object.freeze({ TTM: Object.freeze(["TTM"]), PSI: Object.freeze(["PSI"]), "DLM-2": Object.freeze(["DLM"]), SPREAD: Object.freeze(["TTM", "PSI", "DLM"]) })'],
    [TM, 'needs: Object.freeze({ TTM: Object.freeze(["TTM"]), PSI: Object.freeze(["PSI"]), "DLM-2": Object.freeze(["DLM", "PSI"]), SPREAD: Object.freeze(["TTM", "PSI", "DLM"]) })',
        'needs: Object.freeze({ TTM: Object.freeze(["TTM"]), PSI: Object.freeze(["PSI"]), "DLM-2": Object.freeze(["DLM", "PSI"]), SPREAD: Object.freeze(["TTM", "PSI"]) })'],
    [TM, '    tables: Ear.EAR.tables,', '    tables: { ...Ear.EAR.tables },'],
    [TM, 'outputs: "vendor/male-cns/gf-outputs.json"', 'outputs: "vendor/male-cns/gf-output.json"'],
    [TM, 'fetch: "brain/flyDay-stage16.fetch.json"', 'fetch: "brain/flyDay-stage16b.fetch.json"'],
    [TM, 'circuit: Ear.EAR.files.circuit, twoStep: Two.TWO.files.inputs', 'circuit: Ear.EAR.files.gfSigns, twoStep: Two.TWO.files.inputs'],
    [TM, 'circuit: Ear.EAR.files.circuit, twoStep: Two.TWO.files.inputs', 'circuit: Ear.EAR.files.circuit, twoStep: Two.TWO.files.outputs'],
    [TM, 'round: "fly-day-stage16",', 'round: "fly-day-stage16a",'],
    [TM, 'and of the PSI cells they reach (fly day stage 16, section 29)', 'and of the PSI cells they reach (fly day stage 16)'],
    [TM, '    via: "PSI",', '    via: "PSIL",'],
    [TM, '    top: 20,', '    top: 19,'],
    [TM, 'export const GF_IDS = Object.freeze([JUMP.gf.right, JUMP.gf.left]);', 'export const GF_IDS = Object.freeze([JUMP.gf.left, JUMP.gf.right]);'],
    [TM, 'export const SIDE_OF = Object.freeze({ [JUMP.gf.right]: "right", [JUMP.gf.left]: "left" });', 'export const SIDE_OF = Object.freeze({ [JUMP.gf.right]: "left", [JUMP.gf.left]: "right" });'],
    [TM, 'const zeroSign = () => ({ E: 0, I: 0, O: 0 });', 'const zeroSign = () => ({ E: 0, I: 0 });'],
    // the normal form, the groups and the via key
    [TM, 'name.toUpperCase().replace(/[ _]/g, "")', 'name.toUpperCase().replace(/[_]/g, "")'],
    [TM, 'name.toUpperCase().replace(/[ _]/g, "")', 'name.toUpperCase().replace(/[ ]/g, "")'],
    [TM, 'export const normType = (name) => (typeof name === "string" ?', 'export const normType = (name) => (name !== null ?'],
    [TM, 'export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePost === "string" && x.typePost) || "(untyped)";',
        'export const typeKeyOf = (x) => (typeof x.typePost === "string" && x.typePost) || (typeof x.type === "string" && x.type) || "(untyped)";'],
    [TM, 'export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePost === "string" && x.typePost) || "(untyped)";',
        'export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || "(untyped)";'],
    [TM, 'if (rule === "contains") { if (n.includes(k)) out.push(G); continue; }', 'if (rule === "contains") { if (n.startsWith(k)) out.push(G); continue; }'],
    [TM, 'if (!n.startsWith(k)) continue;', 'if (!n.includes(k)) continue;'],
    [TM, 'if (rule === "starts") { out.push(G); continue; }', 'if (rule === "starts") { continue; }'],
    [TM, 'if (rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest)) out.push(G);', 'if (rest === "" || /^[0-9]+$/.test(rest)) out.push(G);'],
    [TM, 'if (rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest)) out.push(G);', 'if (rest === "" || /^[A-Z]$/.test(rest)) out.push(G);'],
    [TM, 'if (rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest)) out.push(G);', 'if (rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]+$/.test(rest)) out.push(G);'],
    [TM, 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);', 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]+$/.test(rest);'],
    [TM, 'if (!k || !n.startsWith(k)) return false;', 'if (!k || !n.includes(k)) return false;'],
    // signOf comes from 12a″'s module: that it is the same function is the check
    [TM, 'export const signOf = Two.signOf;', 'export const signOf = (nt) => (Two.signOf(nt) === "I" ? "E" : Two.signOf(nt));'],
    // measuresOf
    [TM, 'if (!(pre in SIDE_OF)) continue;', 'if (false) continue;'],
    [TM, 'out[pre] += w; out.both += w;', 'out[pre] += w; out.both += 1;'],
    [TM, 'rowsOf[pre] += 1; rowsOf.both += 1;', 'rowsOf[pre] += 1; rowsOf.both += 2;'],
    [TM, 'seen[pre].add(post); seen.both.add(post);', 'seen[pre].add(pre); seen.both.add(post);'],
    [TM, 'const by = fromGf.get(post) || zeroG(); by[pre] += w; by.both += w; fromGf.set(post, by);', 'const by = zeroG(); by[pre] += w; by.both += w; fromGf.set(post, by);'],
    [TM, 'if (!groupsOf(typeKeyOf(t)).includes(G)) continue;', 'if (!groupsOf(typeKeyOf(t)).length) continue;'],
    [TM, 'e.cells += 1; e.synapses += by.both; e.sides[sideOf(t)] = (e.sides[sideOf(t)] || 0) + 1; e.nts[Two.ntKeyOf(t.nt)] = (e.nts[Two.ntKeyOf(t.nt)] || 0) + 1;\n            types.set(key, e);',
        'e.cells += 1; e.synapses += by[JUMP.gf.right]; e.sides[sideOf(t)] = (e.sides[sideOf(t)] || 0) + 1; e.nts[Two.ntKeyOf(t.nt)] = (e.nts[Two.ntKeyOf(t.nt)] || 0) + 1;\n            types.set(key, e);'],
    [TM, 'groups[G] = { types: [...types.values()].sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)), cells, named: cells.length > 0 };',
        'groups[G] = { types: [...types.values()].sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)), cells, named: true };'],
    [TM, 'for (const b of cells) { const by = fromGf.get(b) || zeroG(); for (const g of GF_IDS) d1[G][g] += by[g]; d1[G].both += by.both; }',
        'for (const b of cells) { const by = fromGf.get(b) || zeroG(); for (const g of GF_IDS) d1[G][g] += by[g]; d1[G].both += by[JUMP.gf.right]; }'],
    [TM, 'if (!viaSet.has(pre)) continue;', 'if (!viaSet.has(post)) continue;'],
    [TM, 'const m = viaOut.get(pre) || new Map(); m.set(post, (m.get(post) || 0) + w); viaOut.set(pre, m);', 'const m = viaOut.get(pre) || new Map(); m.set(post, w); viaOut.set(pre, m);'],
    [TM, 'const x = targets.get(b), by = fromGf.get(b) || zeroG(), input = x ? x.inSynapses : 0, m = viaOut.get(b);', 'const x = targets.get(b), by = fromGf.get(b) || zeroG(), input = x ? x.inRows : 0, m = viaOut.get(b);'],
    [TM, 'if (!x || !m || !(input > 0)) continue;', 'if (!x || !m) continue;'],
    [TM, 'for (const [post, w] of m) { const t = viaTargets.get(post); if (t && groupsOf(typeKeyOf(t)).includes(G)) onto += w; }',
        'for (const [post, w] of m) { const t = viaTargets.get(post); if (t) onto += w; }'],
    [TM, 'if (!onto) continue;', 'if (onto) continue;'],
    [TM, 'for (const g of GF_IDS) { const term = (by[g] * onto) / input; d2[G][g] += term; d2[G].sign[g][s] += term; }',
        'for (const g of GF_IDS) { const term = (by[g] * onto) / input; d2[G][g] += term; d2[G].sign[g].E += term; }'],
    [TM, 'for (const g of GF_IDS) { const term = (by[g] * onto) / input; d2[G][g] += term; d2[G].sign[g][s] += term; }',
        'for (const g of GF_IDS) { const term = (by[g] * onto) * input; d2[G][g] += term; d2[G].sign[g][s] += term; }'],
    [TM, 'd2[G].both += (by.both * onto) / input; d2[G].sign.both[s] += (by.both * onto) / input;', 'd2[G].both += (by.both * onto) / input; d2[G].sign.both.I += (by.both * onto) / input;'],
    [TM, 'd2[G].both += (by.both * onto) / input; d2[G].sign.both[s] += (by.both * onto) / input;', 'd2[G].both += (by.both + onto) / input; d2[G].sign.both[s] += (by.both * onto) / input;'],
    [TM, 'const s = signOf(x.nt);', 'const s = signOf(t && t.nt);'],
    [TM, 'const union = new Set(JUMP.groups.flatMap((G) => groups[G].cells));', 'const union = new Set(JUMP.groups.flatMap((G) => groups[G].cells).filter((b) => true).slice(1));'],
    [TM, 'const spreadSyn = [...union].reduce((s, b) => s + (fromGf.get(b) || zeroG()).both, 0);', 'const spreadSyn = [...union].reduce((s, b) => s + (fromGf.get(b) || zeroG())[JUMP.gf.right], 0);'],
    [TM, 'share: out.both > 0 ? spreadSyn / out.both : null, cells: union.size };', 'share: out.both > 0 ? spreadSyn / out.both : null, cells: union.size - 1 };'],
    [TM, 'const n = Two.ntKeyOf(t.nt), q = byNt.get(n) || { nt: n, synapses: 0, cells: 0 }; q.synapses += by.both; q.cells += 1; byNt.set(n, q);',
        'const n = Two.ntKeyOf(t.nt), q = byNt.get(n) || { nt: n, synapses: 0, cells: 0 }; q.synapses += by.both; q.cells = 1; byNt.set(n, q);'],
    [TM, 'const topTypes = [...byType.values()].sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)).slice(0, JUMP.top);',
        'const topTypes = [...byType.values()].sort((a, b) => a.synapses - b.synapses || (a.type < b.type ? -1 : 1)).slice(0, JUMP.top);'],
    [TM, 'input: x ? x.inSynapses : 0, share: x && x.inSynapses > 0 ? by.both / x.inSynapses : null, rows: m.size, synapses: [...m.values()].reduce((s, w) => s + w, 0) };',
        'input: x ? x.inSynapses : 0, share: x && x.inSynapses > 0 ? by.both / x.inSynapses : null, rows: m.size, synapses: [...m.keys()].reduce((s, w) => s + w, 0) };'],
    [TM, 'input: x ? x.inSynapses : 0, share: x && x.inSynapses > 0 ? by.both / x.inSynapses : null, rows: m.size, synapses: [...m.values()].reduce((s, w) => s + w, 0) };',
        'input: x ? x.inSynapses : 0, share: x && x.inSynapses > 0 ? by[JUMP.gf.right] / x.inSynapses : null, rows: m.size, synapses: [...m.values()].reduce((s, w) => s + w, 0) };'],
    [TM, 'e.cells.add(post); e.synapses += w; viaByType.set(key, e);', 'e.cells.add(key); e.synapses += w; viaByType.set(key, e);'],
    [TM, 'groups: t ? groupsOf(typeKeyOf(t)) : []', 'groups: []'],
    [TM, 'for (const [b, by] of fromGf) { if (circuitCells.has(b)) overlap.circuit += by.both; if (inputCells.has(b)) overlap.twoStep += by.both; }',
        'for (const [b, by] of fromGf) { if (circuitCells.has(b)) overlap.circuit += by.both; if (circuitCells.has(b)) overlap.twoStep += by.both; }'],
    [TM, 'const manyGroups = (file.targets || []).filter((t) => groupsOf(typeKeyOf(t)).length > 1).length;', 'const manyGroups = (file.targets || []).filter((t) => groupsOf(typeKeyOf(t)).length > 0).length;'],
    [TM, 'const sideOf = (t) => (typeof t.somaSide === "string" && t.somaSide) || (typeof t.rootSide === "string" && t.rootSide) || "none";',
        'const sideOf = (t) => (typeof t.rootSide === "string" && t.rootSide) || (typeof t.somaSide === "string" && t.somaSide) || "none";'],
    // rowsOf, readingsOf, brierOf
    [TM, 'const named = JUMP.groups.every((G) => M.groups[G].named);', 'const named = JUMP.groups.some((G) => M.groups[G].named);'],
    [TM, 'const need = (row) => JUMP.needs[row].every((G) => M.groups[G].named);', 'const need = (row) => JUMP.needs[row].some((G) => M.groups[G].named);'],
    [TM, 'TTM: need("TTM") ? GF_IDS.every((g) => M.d1.TTM[g] >= B.ttmMin) : null,', 'TTM: need("TTM") ? GF_IDS.some((g) => M.d1.TTM[g] >= B.ttmMin) : null,'],
    [TM, 'TTM: need("TTM") ? GF_IDS.every((g) => M.d1.TTM[g] >= B.ttmMin) : null,', 'TTM: need("TTM") ? GF_IDS.every((g) => M.d1.TTM[g] > B.ttmMin) : null,'],
    [TM, 'PSI: need("PSI") ? GF_IDS.every((g) => M.d1.PSI[g] >= B.psiMin) : null,', 'PSI: need("PSI") ? GF_IDS.some((g) => M.d1.PSI[g] >= B.psiMin) : null,'],
    [TM, 'PSI: need("PSI") ? GF_IDS.every((g) => M.d1.PSI[g] >= B.psiMin) : null,', 'PSI: need("PSI") ? GF_IDS.every((g) => M.d1.PSI[g] > B.psiMin) : null,'],
    [TM, '"DLM-2": need("DLM-2") ? M.d2.DLM.both > M.d1.DLM.both : null,', '"DLM-2": need("DLM-2") ? M.d2.DLM.both >= M.d1.DLM.both : null,'],
    [TM, '"DLM-2": need("DLM-2") ? M.d2.DLM.both > M.d1.DLM.both : null,', '"DLM-2": need("DLM-2") ? M.d2.DLM.both < M.d1.DLM.both : null,'],
    [TM, 'SPREAD: need("SPREAD") ? M.spread.share !== null && M.spread.share < B.spreadMax : null,', 'SPREAD: need("SPREAD") ? M.spread.share !== null && M.spread.share <= B.spreadMax : null,'],
    [TM, 'SPREAD: need("SPREAD") ? M.spread.share !== null && M.spread.share < B.spreadMax : null,', 'SPREAD: need("SPREAD") ? M.spread.share === null || M.spread.share < B.spreadMax : null,'],
    [TM, 'firstSynapse: rows.TTM === true && rows.PSI === true ? "BOTH" : rows.TTM === true ? "TTM ONLY" : rows.PSI === true ? "PSI ONLY" : "NEITHER",',
        'firstSynapse: rows.TTM === true || rows.PSI === true ? "BOTH" : rows.TTM === true ? "TTM ONLY" : rows.PSI === true ? "PSI ONLY" : "NEITHER",'],
    [TM, 'firstSynapse: rows.TTM === true && rows.PSI === true ? "BOTH" : rows.TTM === true ? "TTM ONLY" : rows.PSI === true ? "PSI ONLY" : "NEITHER",',
        'firstSynapse: rows.TTM === true && rows.PSI === true ? "BOTH" : rows.PSI === true ? "TTM ONLY" : rows.TTM === true ? "PSI ONLY" : "NEITHER",'],
    [TM, 'named: rows.NAMED === true,', 'named: rows.NAMED !== false,'],
    [TM, 'throughPsi: rows["DLM-2"] === true, small: rows.SPREAD === true,', 'throughPsi: rows["DLM-2"] !== false, small: rows.SPREAD === true,'],
    [TM, 'throughPsi: rows["DLM-2"] === true, small: rows.SPREAD === true,', 'throughPsi: rows["DLM-2"] === true, small: rows.SPREAD !== false,'],
    [TM, 'const terms = [["FETCH", fetchHeld === true]];', 'const terms = [["FETCH", fetchHeld !== true]];'],
    [TM, 'if (fetchHeld) for (const r of JUMP.registration.rows) if (rows[r] !== null && rows[r] !== undefined) terms.push([r, rows[r] === true]);',
        'if (fetchHeld) for (const r of JUMP.registration.rows) terms.push([r, rows[r] === true]);'],
    [TM, 'const sum = terms.reduce((s, [r, held]) => s + (JUMP.forecasts[r] - (held ? 1 : 0)) ** 2, 0);', 'const sum = terms.reduce((s, [r, held]) => s + Math.abs(JUMP.forecasts[r] - (held ? 1 : 0)), 0);'],
    [TM, 'return { brier: sum / terms.length, n: terms.length,', 'return { brier: sum / (terms.length + 1), n: terms.length,'],
    [TM, 'skipped: fetchHeld && rows ? JUMP.registration.rows.filter((r) => rows[r] === null) : [] };', 'skipped: fetchHeld && rows ? JUMP.registration.rows.filter((r) => rows[r] === false) : [] };'],
    // fetchCheck
    [TM, 'add("gf-outputs.json parses", !!file);', 'add("gf-outputs.json parses", true);'],
    [TM, 'add("12a\'s circuit and 12a″\'s inputs parse", !!circuit && !!twoStep);', 'add("12a\'s circuit and 12a″\'s inputs parse", !!circuit || !!twoStep);'],
    [TM, 'add(`the ${k} table is the release\'s`, !!src[k] && src[k].file === T[k].file && src[k].sha256 === T[k].sha256,', 'add(`the ${k} table is the release\'s`, !!src[k] && src[k].file === T[k].file,'],
    [TM, 'add(`the ${k} table is the release\'s`, !!src[k] && src[k].file === T[k].file && src[k].sha256 === T[k].sha256,', 'add(`the ${k} table is the release\'s`, !!src[k] && src[k].sha256 === T[k].sha256,'],
    [TM, 'add("the weights table\'s rows", (src.weights || {}).rows === T.weights.rows,', 'add("the weights table\'s rows", (src.weights || {}).rows >= 0,'],
    [TM, 'add("the file is this section\'s", file.dataset === "male-cns:v1.0" && file.gfType === JUMP.gf.type && file.viaKey === JUMP.via && file.name === JUMP.name,',
        'add("the file is this section\'s", file.dataset === "male-cns:v1.0" && file.gfType === JUMP.gf.type && file.viaKey === JUMP.via,'],
    [TM, 'add("the file is this section\'s", file.dataset === "male-cns:v1.0" && file.gfType === JUMP.gf.type && file.viaKey === JUMP.via && file.name === JUMP.name,',
        'add("the file is this section\'s", file.dataset === "male-cns:v1.0" && file.viaKey === JUMP.via && file.name === JUMP.name,'],
    [TM, 'add("the record is this section\'s", r.round === JUMP.round && r.section === JUMP.registration.section,', 'add("the record is this section\'s", r.round === JUMP.round,'],
    [TM, 'add("the record is this section\'s", r.round === JUMP.round && r.section === JUMP.registration.section,', 'add("the record is this section\'s", r.section === JUMP.registration.section,'],
    [TM, 'add("the extract ran twice and gave the same file but for fetchedAt", ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)',
        'add("the extract ran twice and gave the same file but for fetchedAt", ex.length === 2 && ex.every((e) => typeof e.sha256 === "string")'],
    [TM, 'add("the extract ran twice and gave the same file but for fetchedAt", ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)',
        'add("the extract ran twice and gave the same file but for fetchedAt", ex.length >= 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)'],
    [TM, '        && !!ex[0].canonical && ex[0].canonical === ex[1].canonical, ex.map', '        && ex[0].canonical === ex[1].canonical, ex.map'],
    [TM, '        && !!ex[0].canonical && ex[0].canonical === ex[1].canonical, ex.map', '        && !!ex[0].canonical, ex.map'],
    [TM, 'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256,',
        'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && r.outputs.sha256 === (ex[0] || {}).sha256,'],
    [TM, 'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256,',
        'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256,'],
    [TM, 'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256,',
        'add("the file read here is the one the record names, and the first run\'s", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[1] || {}).sha256,'],
    [TM, '    const ex = Array.isArray(r.extracts) ? r.extracts : [];', '    const ex = Array.isArray(r.extracts) ? r.extracts.slice(0, 1) : [];'],
    [TM, '&& r.outputs.sha256 === (ex[0] || {}).sha256,', '&& r.outputs.sha256 === (ex[0] || {}).canonical,'],
    [TM, 'add("the record names the three tables the file does", !!r.tables && ["annotations", "weights", "neurotransmitters"].every((k) => r.tables[k] && r.tables[k].file === T[k].file && r.tables[k].sha256 === T[k].sha256));',
        'add("the record names the three tables the file does", !!r.tables && ["annotations", "weights", "neurotransmitters"].every((k) => r.tables[k] && r.tables[k].file === T[k].file));'],
    [TM, 'gfs.length === 2 && GF_IDS.every((g) => gfs.some((x) => x.bodyId === g && x.type === JUMP.gf.type && sideOf(x).toLowerCase().startsWith(SIDE_OF[g][0])))',
        'gfs.length === 2 && GF_IDS.some((g) => gfs.some((x) => x.bodyId === g && x.type === JUMP.gf.type && sideOf(x).toLowerCase().startsWith(SIDE_OF[g][0])))'],
    [TM, 'gfs.length === 2 && GF_IDS.every((g) => gfs.some((x) => x.bodyId === g && x.type === JUMP.gf.type && sideOf(x).toLowerCase().startsWith(SIDE_OF[g][0])))',
        'gfs.length === 2 && GF_IDS.every((g) => gfs.some((x) => x.bodyId === g && x.type === JUMP.gf.type))'],
    [TM, 'add("every row is out of a Giant Fiber, onto a target of the file\'s, with a weight of at least 1", rowsOntoTargets(rows, targets),',
        'add("every row is out of a Giant Fiber, onto a target of the file\'s, with a weight of at least 1", rows.length > 0,'],
    [TM, 'add("the rows are sorted by sender and target, and the targets and via cells by bodyId", sorted(rows) && upwards(targets.map((t) => t.bodyId)) && upwards(file.via || [])',
        'add("the rows are sorted by sender and target, and the targets and via cells by bodyId", sorted(rows) && upwards(file.via || [])'],
    [TM, '&& upwards((file.viaTargets || []).map((t) => t.bodyId)));', '&& true);'],
    [TM, 'add("the counts are the rows\'", file.gfCount === gfs.length && file.rowCount === rows.length && file.targetCount === targets.length && file.viaCount === (file.via || []).length',
        'add("the counts are the rows\'", file.gfCount === gfs.length && file.rowCount === rows.length && file.targetCount === targets.length'],
    [TM, '&& file.viaRowCount === (file.viaRows || []).length && file.viaTargetCount === (file.viaTargets || []).length', '&& file.viaTargetCount === (file.viaTargets || []).length'],
    [TM, '&& file.unannotated === targets.filter((t) => t.type === null && t.instance === null && t.somaSide === null && t.rootSide === null && t.statusLabel === null).length,',
        '&& file.unannotated >= 0,'],
    [TM, 'add("every target\'s own input holds what the Giant Fibers give it", ownInput(rows, targets));', 'add("every target\'s own input holds what the Giant Fibers give it", true);'],
    [TM, 'add("the via cells are targets whose type matches the key, and all of them", viaOk(file, targets));', 'add("the via cells are targets whose type matches the key, and all of them", true);'],
    [TM, 'add("every via row is out of a via cell, and its targets are the file\'s", viaRowsOk(file));', 'add("every via row is out of a via cell, and its targets are the file\'s", true);'],
    [TM, 'return { held: checks.every((c) => c.held), checks };', 'return { held: checks.some((c) => c.held), checks };'],
    [TM, 'const upwards = (xs) => xs.every((x, i) => i === 0 || xs[i - 1] < x);', 'const upwards = (xs) => xs.every((x, i) => i === 0 || xs[i - 1] <= x);'],
    [TM, 'const sorted = (rows) => rows.every((r, i) => i === 0 || rows[i - 1][0] < r[0] || (rows[i - 1][0] === r[0] && rows[i - 1][1] < r[1]));',
        'const sorted = (rows) => rows.every((r, i) => i === 0 || rows[i - 1][0] <= r[0]);'],
    [TM, 'return rows.length > 0 && rows.every(([pre, post, w]) => pre in SIDE_OF && ids.has(post) && Number.isInteger(w) && w >= 1); };',
        'return rows.length > 0 && rows.every(([pre, post, w]) => pre in SIDE_OF && ids.has(post) && Number.isInteger(w)); };'],
    [TM, 'return rows.length > 0 && rows.every(([pre, post, w]) => pre in SIDE_OF && ids.has(post) && Number.isInteger(w) && w >= 1); };',
        'return rows.length > 0 && rows.every(([pre, post, w]) => ids.has(post) && Number.isInteger(w) && w >= 1); };'],
    [TM, 'return targets.every((t) => t.inSynapses >= (from.get(t.bodyId) || 0) && t.inRows >= (rowsOnto.get(t.bodyId) || 0));',
        'return targets.every((t) => t.inSynapses >= (from.get(t.bodyId) || 0));'],
    [TM, 'const want = targets.filter((t) => matchesKey(typeKeyOf(t), file.viaKey)).map((t) => t.bodyId).sort((a, b) => a - b);',
        'const want = targets.filter((t) => matchesKey(typeKeyOf(t), file.gfType)).map((t) => t.bodyId).sort((a, b) => a - b);'],
    [TM, 'return want.length === got.length && want.every((b, i) => b === got[i]);', 'return want.every((b, i) => b === got[i]);'],
    [TM, 'for (const [pre, post, w] of file.viaRows || []) { if (!via.has(pre) || !Number.isInteger(w) || w < 1) return false; posts.add(post); }',
        'for (const [pre, post, w] of file.viaRows || []) { if (!Number.isInteger(w) || w < 1) return false; posts.add(post); }'],
    [TM, 'return posts.size === ids.size && [...posts].every((b) => ids.has(b));', 'return [...posts].every((b) => ids.has(b));'],
    // the reader
    [AG, 'const came = (x) => (x === null ? "IS NOT WEIGHED" : x ? "CAME" : "DID NOT COME");', 'const came = (x) => (x === null ? "IS NOT WEIGHED" : x ? "DID NOT COME" : "CAME");'],
    [AG, 'lines.push(`FETCH (integrity) ${fetch.held ? "HOLDS" : "MISSES"}`);', 'lines.push(`FETCH (integrity) ${fetch.held ? "MISSES" : "HOLDS"}`);'],
    [AG, 'for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}', 'for (const c of fetch.checks) lines.push(`  ${c.held ? "MISSED" : "held  "} ${c.name}'],
    [AG, 'const M = Jump.measuresOf(file, circuit, twoStep), rows = Jump.rowsOf(M), readings = Jump.readingsOf(rows);', 'const M = Jump.measuresOf(file, twoStep, circuit), rows = Jump.rowsOf(M), readings = Jump.readingsOf(rows);'],
    [AG, 'const brier = Jump.brierOf(true, rows);', 'const brier = Jump.brierOf(true, { ...rows, NAMED: true });'],
    [AG, 'lines.push("NOTHING IS READ (FETCH missed)", brierLine(brier));', 'lines.push("NOTHING IS READ (FETCH held)", brierLine(brier));'],
    [AG, 'return { lines, rows: null, readings: null, measures: null, brier, fetch };', 'return { lines, rows: {}, readings: null, measures: null, brier, fetch };'],
    [AG, '${M.out.both} synapses', '${M.out.rows.both} synapses'],
    [AG, '(predicted: at least ${B.ttmMin} from each)', '(predicted: at least ${B.psiMin} from each)'],
    [AG, 'against the direct D1 ${M.d1.DLM.both}', 'against the direct D1 ${M.d1.TTM.both}'],
    [AG, 'take ${M.spread.synapses} of the ${M.spread.of} output synapses (${pc(M.spread.share)})', 'take ${M.spread.synapses} of the ${M.out.rows.both} output synapses (${pc(M.spread.share)})'],
    [AG, 'THIS SAYS NOTHING ABOUT THE ELECTRICAL SYNAPSE the classic account rests on: these tables count chemical synapses only`);', 'these tables count chemical synapses only`);'],
    [AG, 'lines.push("  there is no verdict and no claim: this is a wiring check, like 12a′ and 12a″");', 'lines.push("  the classic escape pathway is confirmed");'],
    [AG, 'its own input ${v.input} (${pc(v.share)} of it)', 'its own input ${v.input} (${pc(v.rows)} of it)'],
    [AG, 'onto cells 12a\'s circuit holds: ${M.overlap.circuit} synapses', 'onto cells 12a\'s circuit holds: ${M.overlap.twoStep} synapses'],
    [AG, 'const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);',
        'const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(2)), pc = (x) => (x === null || !Number.isFinite(x) ? "none" : `${(100 * x).toFixed(1)}%`);'],
    [AG, '${b.brier.toFixed(4)}`', '${b.brier.toFixed(3)}`'],
    [AG, '`BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : `FETCH and ${b.n - 1} of the five rows`})', '`BRIER over ${b.n} (${b.n === 1 ? "FETCH alone: it missed, and nothing is read" : `FETCH and ${b.n} of the five rows`})'],
    [AG, '${b.skipped.length ? `; NOT WEIGHED: ${b.skipped.join(", ")}` : ""}', '${b.skipped.length ? "" : ""}'],
    // the fetch tool
    [FT, 'if (!tables || tables.startsWith("--") || !python || python.startsWith("--") || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };',
        'if (!tables || !python || python.startsWith("--") || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };'],
    [FT, 'if (!tables || tables.startsWith("--") || !python || python.startsWith("--") || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };',
        'if (!tables || tables.startsWith("--") || !python || python.startsWith("--")) return { ok: false };'],
    [FT, 'const known = new Set(["--tables", "--python"]);', 'const known = new Set(["--tables", "--python", "--what"]);'],
    [FT, '"--gf", Jump.JUMP.gf.type, "--via", Jump.JUMP.via, "--name", Jump.JUMP.name, "--out", out]];', '"--gf", Jump.JUMP.gf.type, "--name", Jump.JUMP.name, "--out", out]];'],
    [FT, 'return [python, ["-I", "tools/maleCnsGfOutputsExtract.py", "--annotations", path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file),',
        'return [python, ["tools/maleCnsGfOutputsExtract.py", "--annotations", path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file),'],
    // the extract
    [PY, 'return "".join(c for c in str(name).upper() if c not in " _") if name is not None else ""', 'return "".join(c for c in str(name).upper() if c not in "_") if name is not None else ""'],
    [PY, 'if not k or not n.startswith(k): return False', 'if not k or k not in n: return False'],
    [PY, 'return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())', 'return rest == "" or rest.isdigit() or rest.isalpha()'],
    [PY, 'return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())', 'return rest == "" or rest.isdigit()'],
    [PY, 'if not a.gf: stop("give --gf")', 'if False: stop("give --gf")'],
    [PY, 'if not a.via: stop("give --via")', 'if False: stop("give --via")'],
    [PY, 'if len(gfs) != 2: stop(f"the annotations hold {len(gfs)} bodies of type {a.gf}, not two")', 'if len(gfs) < 1: stop(f"the annotations hold {len(gfs)} bodies of type {a.gf}, not two")'],
    [PY, 'if any(count[b] > 1 for b in gfs): stop("a Giant Fiber is in the annotations twice")', 'if any(count[b] > 2 for b in gfs): stop("a Giant Fiber is in the annotations twice")'],
    [PY, 'f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=gfset))', 'f = bt.filter(pc.is_in(bt.column("body_post"), value_set=gfset))'],
    [PY, 'if post in tpost and tpost[post] != t: stop("a target\'s rows give two type_post")', 'if post in tpost and tpost[post] == t: stop("a target\'s rows give two type_post")'],
    [PY, 'if not outOf: stop(f"no row is out of the bodies of type {a.gf}")', 'if outOf: stop(f"no row is out of the bodies of type {a.gf}")'],
    [PY, '    outOf.sort()', '    outOf.sort(reverse=True)'],
    [PY, 'if any(count.get(b, 0) > 1 for b in ids): stop("a target is in the annotations twice")', 'if any(count.get(b, 0) > 2 for b in ids): stop("a target is in the annotations twice")'],
    [PY, 'if any(count.get(b, 0) > 1 for b in vids): stop("a via cell\'s target is in the annotations twice")', 'if any(count.get(b, 0) > 2 for b in vids): stop("a via cell\'s target is in the annotations twice")'],
    [PY, 'def typeOf(b): return (rows[b][0] if b in rows else None) or tpost.get(b)', 'def typeOf(b): return tpost.get(b)'],
    [PY, 'via = sorted(b for b in ids if matches(typeOf(b), a.via))', 'via = sorted(b for b in ids if matches(typeOf(b), a.gf))'],
    [PY, '            insyn[post] += w; inrows[post] += 1', '            insyn[post] += w; inrows[post] += w'],
    [PY, 'f = bt.filter(pc.is_in(bt.column("body_post"), value_set=idset))', 'f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=idset))'],
    [PY, 'f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=viaset))', 'f = bt.filter(pc.is_in(bt.column("body_post"), value_set=viaset))'],
    [PY, 'if post in vpost and vpost[post] != t: stop("a via cell\'s target\'s rows give two type_post")', 'if post in vpost and vpost[post] == t: stop("a via cell\'s target\'s rows give two type_post")'],
    [PY, '        viaRows.sort()', '        viaRows.sort(reverse=True)'],
    [PY, 'want = pa.array(sorted(set(ids) | set(gfs) | set(vids)), type=pa.int64())', 'want = pa.array(sorted(set(ids) | set(gfs)), type=pa.int64())'],
    [PY, 'if b in nts: stop("a Giant Fiber, a target or a via cell\'s target is in the transmitter table twice")', 'if False: stop("a Giant Fiber, a target or a via cell\'s target is in the transmitter table twice")'],
    [PY, 'unannotated = sum(1 for b in ids if b not in rows)', 'unannotated = sum(1 for b in ids if b in rows)'],
    [PY, '"gfCount": len(gfs), "rowCount": len(outOf), "targetCount": len(ids),', '"gfCount": len(gfs), "rowCount": len(ids), "targetCount": len(ids),'],
    [PY, '"viaCount": len(via), "viaRowCount": len(viaRows), "viaTargetCount": len(vids),', '"viaCount": len(via), "viaRowCount": len(via), "viaTargetCount": len(vids),'],
    [PY, '"sha256": sha256(a.weights), "rows": seen},', '"sha256": sha256(a.weights), "rows": len(outOf)},'],
    [PY, '"neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},', '"neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.annotations)}},'],
    [PY, '"targets": [{"bodyId": b, **annotation(b), "typePost": tpost[b], "nt": nts.get(b), "inSynapses": insyn[b], "inRows": inrows[b]} for b in ids],',
        '"targets": [{"bodyId": b, **annotation(b), "typePost": tpost[b], "nt": nts.get(b), "inSynapses": insyn[b], "inRows": insyn[b]} for b in ids],'],
    [PY, '"viaTargets": [{"bodyId": b, **annotation(b), "typePost": vpost[b], "nt": nts.get(b)} for b in vids],', '"viaTargets": [{"bodyId": b, **annotation(b), "typePost": vpost[b], "nt": None} for b in vids],'],
    [PY, '"gfs": [{"bodyId": b, **annotation(b), "nt": nts.get(b)} for b in gfs],', '"gfs": [{"bodyId": b, **annotation(b), "nt": None} for b in gfs],'],
    [PY, 'def annotation(b): return dict(zip(FIELDS, rows[b])) if b in rows else dict.fromkeys(FIELDS)', 'def annotation(b): return dict(zip(FIELDS, rows[b])) if b in rows else dict.fromkeys(FIELDS, "")'],
    [PY, 'print(f"[maleCnsGfOutputsExtract] STOP: {msg}")\n    sys.exit(2)', 'print(f"[maleCnsGfOutputsExtract] STOP: {msg}")\n    sys.exit(1)'],
    [PY, '"fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),', '"fetchedAt": "2026-12-25",'],
    [PY, '"dataset": "male-cns:v1.0", "server": SERVER,', '"dataset": "male-cns", "server": SERVER,'],
    [PY, 'h.update(chunk)', 'h.update(chunk[:-1])'],
    [PY, 'json.dump(out, f, separators=(",", ":")); f.write("\\n")', 'json.dump(out, f, separators=(",", ":"))'],
    [PY, 'f" {len(via)} via cells ({a.via}) with {len(viaRows)} rows onto {len(vids)} targets, of {seen} rows read three times")',
        'f" {len(via)} via cells ({a.via}) with {len(viaRows)} rows onto {len(vids)} targets, of {len(outOf)} rows read three times")'],
    [PY, 'for k in range(reader.num_record_batches):\n        bt = reader.get_batch(k); seen += bt.num_rows', 'for k in range(reader.num_record_batches - 1):\n        bt = reader.get_batch(k); seen += bt.num_rows'],
    [PY, '    for k in range(reader.num_record_batches):\n        bt = reader.get_batch(k)\n        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=idset))',
        '    for k in range(reader.num_record_batches - 1):\n        bt = reader.get_batch(k)\n        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=idset))'],
    [PY, '        for k in range(reader.num_record_batches):\n            bt = reader.get_batch(k)\n            f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=viaset))',
        '        for k in range(reader.num_record_batches - 1):\n            bt = reader.get_batch(k)\n            f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=viaset))'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const runGate = () => spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 600000 });
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
let green = 0, missing = 0, ran = 0, stalled = 0;
if (!dry) {
    const g0 = runGate();
    if (g0.status !== 0) { console.log(`  THE GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
    if (/SKIP/.test(g0.stdout || "")) { console.log("  THE GATE SKIPPED A SECTION UNMUTATED (no pyarrow?): the extract's mutants would not be seen, so no mutant is counted"); process.exit(1); }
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
        console.log(`  M${id}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 120)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
