// WebGLEngine/tools/flyEarSweep.mjs -- the sabotage sweep of A Day in the Life, stage 12a (brain/FLY_DAY_DEMO_WIP.md section 21): MUTANTS against the pure gate tools/ship/flyEar-selfcheck.mjs.
// Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyEarSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine can sweep
//   at once, each its own)]
// THE GATE RUNS FIRST UNMUTATED: a gate that is red on its own would make every mutant red, so then no mutant is counted and the sweep fails; and a gate that skipped its python sections (no pyarrow)
// would not see the extract's mutants, so then too no mutant is counted.
// No mutant here can make the gate read the release's tables, vendor/male-cns/ear-circuit.json or giant-fiber-input-signs.json: the gate gives every function its inputs, and it runs the fetch and the
// reader only as copies in a temporary directory, whose own vendor/ and brain/ hold made-up files. Run it in a copy of the engine, as the other sweeps are.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyEar-selfcheck.mjs");
const EA = "brain/flyEar.mjs", AG = "tools/flyDayStage12aAgg.mjs", FE = "tools/flyEarFetch.mjs", PY = "tools/maleCnsEarExtract.py";
export const MUTANTS = [
    // flyEar: section 21's constants
    [EA, 'registeredAt: "a6d049ed7"', 'registeredAt: "a6d049ed8"'],
    [EA, 'section: 21, registeredAt', 'section: 20, registeredAt'],
    [EA, 'weighed: Object.freeze(["RELAY", "ESCAPE", "B-SPLIT", "IPSI"])', 'weighed: Object.freeze(["RELAY", "ESCAPE", "B-SPLIT"])'],
    [EA, 'predicted: Object.freeze(["A-SPLIT", "NO-FEEDBACK", "NO-AB", "GF-IPSI", "A1", "ZHOU"])', 'predicted: Object.freeze(["NO-FEEDBACK", "A-SPLIT", "NO-AB", "GF-IPSI", "A1", "ZHOU"])'],
    [EA, 'prefixes: Object.freeze(["JO-", "pC1_"]),', 'prefixes: Object.freeze(["JO-", "pC1"]),'],
    [EA, '"AVLP762m", "AVLP763m", "DNa02"]),   // ... and these types', '"AVLP762m", "DNa02"]),   // ... and these types'],
    [EA, 'jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_",', 'jo: "JO", joA: "JO-A", joB: "JO-B", pc1: "pC1_",'],
    [EA, 'jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_",', 'jo: "JO-", joA: "JO-A1", joB: "JO-B", pc1: "pC1_",'],
    [EA, 'jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_",', 'jo: "JO-", joA: "JO-A", joB: "JO-B1", pc1: "pC1_",'],
    [EA, 'jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_",', 'jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1",'],
    [EA, 'relay: Object.freeze(["CB1078", "CB1542", "SAD051_a", "SAD051_b"]),', 'relay: Object.freeze(["CB1078", "SAD051_a", "SAD051_b"]),'],
    [EA, 'gf: "DNp01", a1: "AMMC-A1",', 'gf: "DNp02", a1: "AMMC-A1",'],
    [EA, 'gf: "DNp01", a1: "AMMC-A1",', 'gf: "DNp01", a1: "AMMC-B1",'],
    [EA, 'vpn1: Object.freeze(["AVLP761m", "AVLP762m", "AVLP763m"]), dna02: "DNa02"', 'vpn1: Object.freeze(["AVLP761m", "AVLP763m"]), dna02: "DNa02"'],
    [EA, 'vpn1: Object.freeze(["AVLP761m", "AVLP762m", "AVLP763m"]), dna02: "DNa02"', 'vpn1: Object.freeze(["AVLP761m", "AVLP762m", "AVLP763m"]), dna02: "DNa03"'],
    [EA, "cells: Object.freeze({ joA: 50, joB: 88, relay: 24 }),", "cells: Object.freeze({ joA: 49, joB: 88, relay: 24 }),"],
    [EA, "cells: Object.freeze({ joA: 50, joB: 88, relay: 24 }),", "cells: Object.freeze({ joA: 50, joB: 89, relay: 24 }),"],
    [EA, "cells: Object.freeze({ joA: 50, joB: 88, relay: 24 }),", "cells: Object.freeze({ joA: 50, joB: 88, relay: 17 }),"],
    [EA, "cells: Object.freeze({ joA: 50, joB: 88, relay: 24 }),", "cells: Object.freeze({ joA: 50, joB: 88, relay: 23 }),"],
    [EA, 'amendedIn: "21.9", amendedAt:', 'amendedIn: "21.8", amendedAt:'],
    [EA, 'amendedAt: "f86c0ee7a",', 'amendedAt: "f86c0ee70",'],
    [EA, 'add("JO-A, JO-B and the song relay have 50, 88 and 24 cells (21.1; 21.9)",', 'add("JO-A, JO-B and the song relay have 50, 88 and 17 cells (21.1)",'],
    [EA, "kim: Object.freeze({ traced: 45, joaOntoGf: 690,", "kim: Object.freeze({ traced: 44, joaOntoGf: 690,"],
    [EA, "jobOntoGf: 251, joaOntoRelay: 3, jobOntoRelay: 587,", "jobOntoGf: 251, joaOntoRelay: 3, jobOntoRelay: 578,"],
    [EA, "kim: Object.freeze({ traced: 45, joaOntoGf: 690,", "kim: Object.freeze({ traced: 45, joaOntoGf: 960,"],
    [EA, "perRelayCell: Object.freeze([140, 119, 107, 84, 137]),", "perRelayCell: Object.freeze([140, 119, 107, 48, 137]),"],
    [EA, "makers: Object.freeze({ joaRelay: 2, jobRelay: 21, joaGf: 14, jobGf: 24 }) }),", "makers: Object.freeze({ joaRelay: 2, jobRelay: 21, joaGf: 14, jobGf: 42 }) }),"],
    [EA, "bounds: Object.freeze({ relay: 10, escape: 1.5,", "bounds: Object.freeze({ relay: 9, escape: 1.5,"],
    [EA, "bounds: Object.freeze({ relay: 10, escape: 1.5,", "bounds: Object.freeze({ relay: 10, escape: 2,"],
    [EA, "ipsi: 0.95, aSplit: 10, feedbackMax: 5,", "ipsi: 0.9, aSplit: 10, feedbackMax: 5,"],
    [EA, "ipsi: 0.95, aSplit: 10, feedbackMax: 5,", "ipsi: 0.95, aSplit: 5, feedbackMax: 5,"],
    [EA, "ipsi: 0.95, aSplit: 10, feedbackMax: 5,", "ipsi: 0.95, aSplit: 10, feedbackMax: 6,"],
    [EA, "abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),", "abMax: 4, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),"],
    [EA, "abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),", "abMax: 5, gfIpsi: 0.9, a1: 0.5, zhou: 10 }),"],
    [EA, "abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),", "abMax: 5, gfIpsi: 0.95, a1: 0.6, zhou: 10 }),"],
    [EA, "abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),", "abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 9 }),"],
    [EA, "forecasts: Object.freeze({ FETCH: 0.92,", "forecasts: Object.freeze({ FETCH: 0.93,"],
    [EA, 'ESCAPE: 0.60, "B-SPLIT": 0.75,', 'ESCAPE: 0.55, "B-SPLIT": 0.75,'],
    [EA, "SUPPORTED: 0.37 }),", "SUPPORTED: 0.35 }),"],
    [EA, 'sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2"', 'sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b3"'],
    [EA, "rows: 25568639 }),", "rows: 25568638 }),"],
    [EA, 'file: "body-neurotransmitters-male-cns-v1.0.feather"', 'file: "body-neurotransmitters-male-cns-v1.1.feather"'],
    [EA, 'circuit: "vendor/male-cns/ear-circuit.json"', 'circuit: "vendor/male-cns/ear-circuits.json"'],
    [EA, 'gfSigns: "vendor/male-cns/giant-fiber-input-signs.json"', 'gfSigns: "vendor/male-cns/giant-fiber-circuit.json"'],
    [EA, 'export const SIDES = Object.freeze(["L", "R"]);', 'export const SIDES = Object.freeze(["R", "L"]);'],
    [EA, 'export const GROUPS = Object.freeze(["joA", "joB", "joOther", "relay", "gf", "a1", "vpn1", "pc1", "dna02"]);', 'export const GROUPS = Object.freeze(["joA", "joB", "joOther", "relay", "gf", "vpn1", "pc1", "dna02"]);'],
    // the cells
    [EA, "const other = (s) => (s === \"L\" ? \"R\" : \"L\");", "const other = (s) => (s === \"L\" ? \"L\" : \"R\");"],
    [EA, 'export const isJo = (type) => typeof type === "string" && type.startsWith(EAR.jo);', 'export const isJo = (type) => typeof type === "string" && type.includes(EAR.jo);'],
    [EA, "const s = isJo(cell.type) ? cell.rootSide : cell.somaSide;", "const s = isJo(cell.type) ? cell.somaSide : cell.rootSide;"],
    [EA, "const s = isJo(cell.type) ? cell.rootSide : cell.somaSide;", "const s = isJo(cell.type) ? cell.rootSide ?? cell.somaSide : cell.somaSide;"],
    [EA, 'return s === "L" || s === "R" ? s : null;', 'return s === "L" || s === "R" || s === "M" ? s : null;'],
    [EA, 'return s === "L" || s === "R" ? s : null;', "return s ? s : null;"],
    [EA, "if (type.startsWith(EAR.joA)) return \"joA\";", "if (type === EAR.joA) return \"joA\";"],
    [EA, "if (EAR.relay.includes(type)) return \"relay\";", "if (EAR.relay.some((r) => type.startsWith(r))) return \"relay\";"],
    [EA, "if (type.startsWith(EAR.pc1)) return \"pc1\";", "if (type.includes(\"pC1\")) return \"pc1\";"],
    [EA, "if (side.has(c.bodyId)) throw", "if (false) throw"],
    [EA, 'g[groupOf(c.type) ?? "none"].push(c.bodyId);', 'g[groupOf(c.type) ?? "joOther"].push(c.bodyId);'],
    // the counts
    [EA, "for (const [pre, post, w] of edges) if (a.has(pre) && b.has(post)) s += w;", "for (const [pre, post, w] of edges) if (a.has(pre) || b.has(post)) s += w;"],
    [EA, "for (const [pre, post, w] of edges) if (a.has(pre) && b.has(post)) s += w;", "for (const [pre, post, w] of edges) if (a.has(pre) && b.has(post)) s += 1;"],
    [EA, "if (a.has(pre) && b.has(post) && w > 0) m.add(pre);", "if (a.has(pre) && b.has(post) && w >= 0) m.add(pre);"],
    [EA, "if (a.has(pre) && b.has(post) && w > 0) m.add(pre);", "if (a.has(pre) && b.has(post) && w > 0) m.add(post);"],
    [EA, "!(own + cross > 0) ? null : own / (own + cross));", "!(own + cross > 0) ? null : own / (own + cross + 1));"],
    [EA, "!(own + cross > 0) ? null : own / (own + cross));", "!(own + cross >= 0) ? null : own / (own + cross));"],
    [EA, "return [s, { own: S(on(joAB, s), r), cross: S(on(joAB, other(s)), r) }];", "return [s, { own: S(on(G.joB, s), r), cross: S(on(joAB, other(s)), r) }];"],
    [EA, "return [s, { own: S(on(joAB, s), r), cross: S(on(joAB, other(s)), r) }];", "return [s, { own: S(on(joAB, s), r), cross: S(joAB.filter((b) => G.side.get(b) !== s), r) }];"],
    [EA, "{ bodyId: g, side: s, own: S(on(joAB, s), [g]), cross: S(on(joAB, other(s)), [g]) }", "{ bodyId: g, side: s, own: S(on(joAB, other(s)), [g]), cross: S(on(joAB, s), [g]) }"],
    [EA, "none: G[k].filter((b) => G.side.get(b) === null).length", "none: G[k].filter((b) => G.side.get(b) === undefined).length"],
    [EA, "feedback: S([...G.relay, ...G.gf], joAB),", "feedback: S([...G.relay, ...G.gf], [...joAB, ...G.joOther]),"],
    [EA, "ab: { aOntoB, bOntoA, sum: aOntoB + bOntoA },", "ab: { aOntoB, bOntoA, sum: aOntoB },"],
    [EA, "a1: { joa: S(G.joA, G.a1), job: S(G.joB, G.a1) },", "a1: { joa: S(G.joB, G.a1), job: S(G.joA, G.a1) },"],
    [EA, "zhou: { relayVpn1: S(G.relay, G.vpn1), vpn1Pc1: S(G.vpn1, G.pc1) },", "zhou: { relayVpn1: S(G.relay, G.vpn1), vpn1Pc1: S(G.relay, G.pc1) },"],
    [EA, "joaRelay: S(G.joA, G.relay), jobRelay: S(G.joB, G.relay),", "joaRelay: S(G.joA, G.relay), jobRelay: S([...G.joB, ...G.joOther], G.relay),"],
    [EA, "joaGf: S(G.joA, G.gf), jobGf: S(G.joB, G.gf),", "joaGf: S(G.joA, G.gf), jobGf: S(G.joB, [...G.gf, ...G.relay]),"],
    // the rows
    [EA, "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nA >= b.relay * num.joaRelay * nB,", "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nA > b.relay * num.joaRelay * nB,"],
    [EA, "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nA >= b.relay * num.joaRelay * nB,", "RELAY: nA > 0 && nB > 0 && num.jobRelay * nA >= b.relay * num.joaRelay * nB,"],
    [EA, "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nA >= b.relay * num.joaRelay * nB,", "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nB >= b.relay * num.joaRelay * nA,"],
    [EA, "RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 &&", "RELAY: num.jobRelay > 0 &&"],
    [EA, "ESCAPE: nA > 0 && nB > 0 && num.joaGf > 0 && num.joaGf * nB >= b.escape * num.jobGf * nA,", "ESCAPE: nA > 0 && nB > 0 && num.joaGf > 0 && num.joaGf * nB > b.escape * num.jobGf * nA,"],
    [EA, "ESCAPE: nA > 0 && nB > 0 && num.joaGf > 0 && num.joaGf * nB >= b.escape * num.jobGf * nA,", "ESCAPE: nA > 0 && nB > 0 && num.joaGf * nB >= b.escape * num.jobGf * nA,"],
    [EA, "ESCAPE: nA > 0 && nB > 0 && num.joaGf > 0 &&", "ESCAPE: num.joaGf > 0 &&"],
    [EA, '"B-SPLIT": num.jobRelay > 0 && num.jobRelay >= num.jobGf,', '"B-SPLIT": num.jobRelay > 0 && num.jobRelay > num.jobGf,'],
    [EA, '"B-SPLIT": num.jobRelay > 0 && num.jobRelay >= num.jobGf,', '"B-SPLIT": num.jobRelay >= num.jobGf,'],
    [EA, "IPSI: SIDES.every((s) => sh(", "IPSI: SIDES.some((s) => sh("],
    [EA, "sh = (x, min) => x !== null && x >= min;", "sh = (x, min) => x === null || x >= min;"],
    [EA, "sh = (x, min) => x !== null && x >= min;", "sh = (x, min) => x !== null && x > min;"],
    [EA, '"A-SPLIT": num.joaGf >= b.aSplit * num.joaRelay,', '"A-SPLIT": num.joaGf > b.aSplit * num.joaRelay,'],
    [EA, '"NO-FEEDBACK": num.feedback <= b.feedbackMax,', '"NO-FEEDBACK": num.feedback < b.feedbackMax,'],
    [EA, '"NO-AB": num.ab.sum <= b.abMax,', '"NO-AB": num.ab.aOntoB <= b.abMax,'],
    [EA, '"GF-IPSI": num.gfIpsi.length > 0 && num.gfIpsi.every(', '"GF-IPSI": num.gfIpsi.every('],
    [EA, '"GF-IPSI": num.gfIpsi.length > 0 && num.gfIpsi.every(', '"GF-IPSI": num.gfIpsi.length > 0 && num.gfIpsi.some('],
    [EA, "A1: sh(shareOf(num.a1.joa, num.a1.job), b.a1),", "A1: sh(shareOf(num.a1.job, num.a1.joa), b.a1),"],
    [EA, "ZHOU: num.zhou.relayVpn1 >= b.zhou && num.zhou.vpn1Pc1 >= b.zhou,", "ZHOU: num.zhou.relayVpn1 >= b.zhou || num.zhou.vpn1Pc1 >= b.zhou,"],
    // the verdict, the Brier score
    [EA, 'EAR.registration.weighed.every((k) => rows && rows[k] === true) ? "SUPPORTED"', 'EAR.registration.weighed.some((k) => rows && rows[k] === true) ? "SUPPORTED"'],
    [EA, 'EAR.registration.weighed.every((k) => rows && rows[k] === true) ? "SUPPORTED"', '[...EAR.registration.weighed, ...EAR.registration.predicted].every((k) => rows && rows[k] === true) ? "SUPPORTED"'],
    [EA, 'o: verdict === "SUPPORTED" ? 1 : 0 }] : [];', 'o: verdict === "SUPPORTED" ? 1 : 0 }] : [{ row: "FETCH", p: f.FETCH, o: 0 }];'],
    [EA, "const terms = fetchHeld ? [...[...R.weighed", 'const terms = fetchHeld ? [{ row: "FETCH", p: f.FETCH, o: 1 }, ...[...R.weighed'],
    [EA, ": terms.length ? terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length : null,", ": terms.length ? terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length : 0,"],
    [EA, ', { row: "SUPPORTED", p: f.SUPPORTED, o: verdict === "SUPPORTED" ? 1 : 0 }]', "]"],
    [EA, 'o: verdict === "SUPPORTED" ? 1 : 0 }]', 'o: verdict !== "NOT WEIGHED" ? 1 : 0 }]'],
    [EA, "terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length : null", "terms.reduce((s, t) => s + Math.abs(t.p - t.o), 0) / terms.length : null"],
    [EA, "terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length : null", "terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / (terms.length + 1) : null"],
    // FETCH
    [EA, "export function canonicalCircuit(text) { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); }", "export function canonicalCircuit(text) { const o = JSON.parse(text); delete o.name; return JSON.stringify(o); }"],
    [EA, "s && s.file === T[k].file && s.sha256 === T[k].sha256 &&", "s && s.sha256 === T[k].sha256 &&"],
    [EA, '(k !== "weights" || s.rows === T.weights.rows),', "true,"],
    [EA, "TABLES.every((k) => rt[k] && rt[k].file === T[k].file && rt[k].sha256 === T[k].sha256)", "TABLES.every((k) => rt[k] && rt[k].sha256 === T[k].sha256)"],
    [EA, 'record && record.round === "fly-day-stage12a" && record.section === EAR.registration.section,', 'record && record.round.startsWith("fly-day") && record.section === EAR.registration.section,'],
    [EA, 'record && record.round === "fly-day-stage12a" && record.section === EAR.registration.section,', 'record && record.round === "fly-day-stage12a",'],
    [EA, "ex.length === 2 && ex[0].canonical === ex[1].canonical,", "ex.length === 2 && ex[0].canonical === ex[0].canonical,"],
    [EA, "ex.length === 2 && ex[0].canonical === mine,", "ex.length >= 1 && ex[1].canonical === mine,"],
    [EA, "eq(c.prefixes, EAR.prefixes) && eq(c.types, EAR.types),", "eq(c.types, EAR.types),"],
    [EA, ', ...EAR.prefixes.filter((p) => !has((n) => typeof n.type === "string" && n.type.startsWith(p)))]', "]"],
    [EA, "G.joA.length === EAR.cells.joA && G.joB.length === EAR.cells.joB", "G.joA.length >= EAR.cells.joA && G.joB.length === EAR.cells.joB"],
    [EA, "G.relay.length === EAR.cells.relay, `${G.joA.length}", "true, `${G.joA.length}"],
    [EA, "TABLES.every((k) => gt[k] && gt[k].sha256 === T[k].sha256));", "TABLES.every((k) => gt[k]));"],
    [EA, "fileGfs.length === 2 && eq(fileGfs, mineGfs),", "eq(fileGfs, mineGfs),"],
    [EA, "for (const g of fileGfs) if (synOf(c.edges, ids, [g]) !==", "for (const g of fileGfs) if (false && synOf(c.edges, ids, [g]) !=="],
    [EA, "(ref && ref.perGiantFiber ? ref.perGiantFiber[String(g)] ?? 0 : 0)", "(ref && ref.perGiantFiber ? ref.perGiantFiber[String(g)] ?? 0 : 1)"],
    [EA, "(ref && ref.perGiantFiber ? ref.perGiantFiber[String(g)] ?? 0 : 0)", "(ref && ref.perGiantFiber ? ref.synapses ?? 0 : 0)"],
    [EA, "const absent = q3.filter((x) => isJo(x.type) && !joTypes.includes(x.type))", "const absent = q3.filter((x) => !joTypes.includes(x.type))"],
    [EA, "const absent = q3.filter((x) => isJo(x.type) && !joTypes.includes(x.type))", "const absent = q3.filter((x) => isJo(x.type) && !joTypes.includes(x.type) && x.synapses > 1)"],
    [EA, "    return { held: checks.every((x) => x.held), checks };\n}", "    return { held: checks.some((x) => x.held), checks };\n}"],
    // the reader
    [AG, "if (!fetch.held) {", "if (false) {"],
    [AG, '(b.n === 0 ? "BRIER: none', '(b.n === 1 ? "BRIER: none'],
    [AG, "(the ten rows and SUPPORTED; FETCH is not forecast, 21.9)", "(the ten rows and SUPPORTED)"],
    [AG, '"BRIER: none (FETCH missed: nothing is weighed, and FETCH is not forecast, 21.9)"', '"BRIER: none"'],
    [AG, ", as ${E.registration.amendedIn} amends it): ", "): "],
    [AG, "`${ratio(pB(N.jobRelay), pA(N.joaRelay))} (bound:", "`${ratio(pA(N.joaRelay), pB(N.jobRelay))} (bound:"],
    [AG, 'const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3))', 'const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(2))'],
    [AG, "pc = (x) => (x === null ? \"none\" : `${(100 * x).toFixed(1)}%`);", "pc = (x) => (x === null ? \"none\" : `${(100 * x).toFixed(0)}%`);"],
    [AG, 'const holds = (x) => (x ? "HOLDS" : "MISSES")', 'const holds = (x) => (x ? "HOLDS" : "HOLDS")'],
    [AG, 'came = (x) => (x ? "CAME" : "DID NOT COME");', 'came = (x) => (x ? "CAME" : "CAME");'],
    [AG, "const ratio = (a, b) => (b > 0 ?", "const ratio = (a, b) => (b >= 0 ?"],
    [AG, "left ${ip(N.ipsi.L)}, right ${ip(N.ipsi.R)}", "left ${ip(N.ipsi.R)}, right ${ip(N.ipsi.L)}"],
    [AG, "const verdict = Ear.verdictOf(true, rows), brier = Ear.brierOf(true, rows, verdict);", "const verdict = Ear.verdictOf(true, { ...rows, IPSI: true }), brier = Ear.brierOf(true, rows, verdict);"],
    [AG, "const verdict = Ear.verdictOf(true, rows), brier = Ear.brierOf(true, rows, verdict);", "const verdict = Ear.verdictOf(true, rows), brier = Ear.brierOf(true, rows, \"SUPPORTED\");"],
    [AG, "(L ${s[k].L}, R ${s[k].R}, none ${s[k].none})", "(L ${s[k].L}, R ${s[k].R}, none 0)"],
    [AG, "RELAY's rule ${a.length && b.length && br > 0 && br * a.length >= B.relay * ar * b.length ?", "RELAY's rule ${a.length && b.length && br > 0 && br * a.length >= B.relay * ar * a.length ?"],
    [AG, "B-SPLIT's ${br > 0 && br >= bg ?", "B-SPLIT's ${br >= bg ?"],
    [AG, "RELAY's rule ${a.length && b.length && br > 0 && br * a.length", "RELAY's rule ${a.length && b.length && br * a.length"],
    [AG, "ESCAPE's ${a.length && b.length && ag > 0 && ag * b.length", "ESCAPE's ${a.length && b.length && ag * b.length"],
    [AG, "JO-B's share of the song relay's JO-A + JO-B input ${pc(Ear.shareOf(N.jobRelay, N.joaRelay))}", "JO-B's share of the song relay's JO-A + JO-B input ${pc(Ear.shareOf(N.joaRelay, N.jobRelay))}"],
    [AG, "JO-A onto the relay ${M(G.joA, G.relay)} of ${c.joA}", "JO-A onto the relay ${M(G.joB, G.relay)} of ${c.joA}"],
    [AG, "`${t} ${ids.length} (L ${on(ids, \"L\").length}, R ${on(ids, \"R\").length}): JO-A ${S(G.joA, ids)}, JO-B ${S(G.joB, ids)}`", "`${t} ${ids.length} (L ${on(ids, \"L\").length}, R ${on(ids, \"R\").length}): JO-A ${S(G.joB, ids)}, JO-B ${S(G.joB, ids)}`"],
    [AG, "${G.relay.map((b) => `${b} (${G.side.get(b) ?? \"-\"}) ${S(G.joB, [b])}`).join(\", \")}", "${G.relay.map((b) => `${b} (${G.side.get(b) ?? \"-\"}) ${S(G.joA, [b])}`).join(\", \")}"],
    [AG, "nz = oth.filter((x) => x.r > 0 || x.g > 0);", "nz = oth.filter((x) => x.r > 0);"],
    [AG, "${into(\"relay\", \"the song relay\")}, ${into(\"gf\", \"the GF\")}", "${into(\"relay\", \"the song relay\")}, ${into(\"a1\", \"the GF\")}"],
    [AG, "const m = nts.get(k), v = n.nt ?? \"none\";", "const m = nts.get(k), v = n.nt ?? \"acetylcholine\";"],
    [AG, 'function groupOf2(type) { const g = Ear.groupOf(type); return g === "joA" ? "JO-A" : g === "joB" ? "JO-B"', 'function groupOf2(type) { const g = Ear.groupOf(type); return g === "joA" ? "JO-A" : g === "joB" ? "JO-A"'],
    [AG, "of ${circuit.sources.weights.rows} rows read", "of ${circuit.edgeCount} rows read"],
    [AG, "process.argv.length !== 4)", "process.argv.length < 4)"],
    [AG, "const gfPath = path.join(ENG, E.files.gfSigns);", "const gfPath = path.join(ENG, \"vendor/male-cns/giant-fiber-circuit.json\");"],
    // the fetch's driver
    [FE, 'if (!tables || tables.startsWith("--") ||', "if (!tables ||"],
    [FE, 'python = opt("--python") ?? "python3",', 'python = opt("--python") ?? "python",'],
    [FE, "export const tablesHeld = (tables) => Ear.TABLES.every(", "export const tablesHeld = (tables) => Ear.TABLES.some("],
    [FE, '"--prefixes", Ear.EAR.prefixes.join(","),', '"--prefixes", Ear.EAR.prefixes[0],'],
    [FE, 'return [python, ["-I", "tools/maleCnsEarExtract.py",', 'return [python, ["tools/maleCnsEarExtract.py",'],
    [FE, "for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf.subarray(0, n));", "for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf);"],
    [FE, "if (!tablesHeld(tables)) {", "if (false) {"],
    [FE, "if (extracts[0].canonical !== extracts[1].canonical) {", "if (false) {"],
    [FE, "fs.copyFileSync(extracts[0].out, path.join(ENG, F.circuit));", "fs.copyFileSync(extracts[1].out, path.join(ENG, F.circuit));"],
    [FE, 'const record = { round: "fly-day-stage12a",', 'const record = { round: "fly-day-stage12",'],
    [FE, "const r = spawnSync(prog, args, { cwd: ENG,", "const r = spawnSync(prog, args, { cwd: A.tables,"],
    [FE, "if (r.status !== 0) { console.error(`[flyEarFetch] the extract (run ${i}) exited", "if (r.status > 2) { console.error(`[flyEarFetch] the extract (run ${i}) exited"],
    [FE, "if (!fs.existsSync(p)) { console.error(`[flyEarFetch] ${p} is not there", "if (false) { console.error(`[flyEarFetch] ${p} is not there"],
    // the extract (python)
    [PY, 'if (kind == "prefix" and t.startswith(v)) or (kind == "type" and t == v): return k', 'if (kind == "prefix" and v in t) or (kind == "type" and t == v): return k'],
    [PY, 'if (kind == "prefix" and t.startswith(v)) or (kind == "type" and t == v): return k', 'if (kind == "prefix" and t.startswith(v)) or (kind == "type" and t.startswith(v)): return k'],
    [PY, "rows.sort(key=lambda x: (x[0], x[1], x[2]))", "rows.sort(key=lambda x: (x[0], x[2]))"],
    [PY, "if empty: stop(", "if False: stop("],
    [PY, "if len(set(ids)) != len(ids): stop(", "if False: stop("],
    [PY, 'ann["somaSide"], ann["rootSide"], ann["statusLabel"]):', 'ann["somaSide"], ann["somaSide"], ann["statusLabel"]):'],
    [PY, "nts = {b: (c, None if q is None else round(q, 3))", "nts = {b: (c, None if q is None else round(q, 2))"],
    [PY, '"nt": nts.get(b, (None, None))[0],', '"nt": nts.get(b, ("acetylcholine", None))[0],'],
    [PY, 'm = pc.and_(pc.is_in(bt.column("body_pre"), value_set=idset), pc.is_in(bt.column("body_post"), value_set=idset))', 'm = pc.or_(pc.is_in(bt.column("body_pre"), value_set=idset), pc.is_in(bt.column("body_post"), value_set=idset))'],
    [PY, "    edges.sort()\n", "    edges.reverse()\n"],
    [PY, "bt = reader.get_batch(k); seen += bt.num_rows", "bt = reader.get_batch(k); seen = bt.num_rows"],
    [PY, '"rows": seen},', '"rows": len(edges)},'],
    [PY, '"neurotransmitters": {"file": os.path.basename(a.neurotransmitters),', '"neurotransmitters": {"file": a.neurotransmitters,'],
    [PY, '"fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),', '"fetchedAt": "now",'],
    [PY, '"name": a.name, "prefixes": prefixes, "types": types,', '"name": a.name, "types": types,'],
    [PY, "{len(edges)} edges among them, of {seen} rows read", "{sum(e[2] for e in edges)} edges among them, of {seen} rows read"],
    [PY, '    print(f"[maleCnsEarExtract] STOP: {msg}")\n    sys.exit(2)', '    print(f"[maleCnsEarExtract] STOP: {msg}")\n    sys.exit(1)'],
    [PY, "if not prefixes and not types: stop(", "if False: stop("],
    [PY, "if not isinstance(t, str): return None", "if not isinstance(t, str): return 0"],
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
        console.log(`  M${id}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 150)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
