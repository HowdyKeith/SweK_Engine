// WebGLEngine/tools/ship/takePricedHeldOut.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/takePricedHeldOutCmd.mjs; the registration is brain/PRICED_HELDOUT_WIP.md, written and committed BEFORE this file and before any priced lead was computed; the gate is tools/ship/takePricedHeldOut-selfcheck.mjs)
//
// DOES A PRICED HELD-OUT RANK THE SEARCHES BETTER THAN THE UNPRICED ONE? NO FLIGHT: the seven committed flight files of rounds 1, 8 and 9 (the 24 searches of the decision-circuit and station-and-price rounds and rule-low06 on the 40-dive set, BIG, MIXED, MATCHED and the three audits) carry
// every run's score AND its maxStrain, so each dive can be scored again with the station-and-price round's price (brain/stationSeat.mjs pricedScore, imported, not copied) and the same exact within-family test read on the priced leads.
//   CHECKS (a failure is the first line and the verdicts are NOT WEIGHED): the seven-file checks of takeKindMatched.checksOf, and PRICE (every run has a maxStrain that is a number or null, every score a number, and the rule's priced score equals its own on every dive: it never goes above 0.92).
//   Q1 (VERDICT): the PRICED MATCHED held-out lead against the PRICED TARGET (the three audits pooled by inverse variance), the exact test of rounds 1, 8 and 9: RANKS iff p(S as large) <= 0.05, BACKWARDS iff p(S as small) <= 0.05, else DOES NOT RANK.
//   Q2 (VERDICT): the same with the PRICED BIG held-out (400 dives, four kinds). Q3 to Q5 are reported: the four held-outs priced and unpriced against TARGET priced and unpriced; the champion rule redone with the priced held-outs; how much the price moves the leads.
// A library: no clock, no Math.random; the files are read through the seams `io` gives.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as RV from "./takeRankingValidity.mjs";
import * as KM from "./takeKindMatched.mjs";
import { pricedScore, PRICE } from "../../brain/stationSeat.mjs";
import { readRecords } from "./trainSubCircuits.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const FILES = KM.FILES, KEYS = KM.KEYS, BLOCKS = KM.BLOCKS, ALPHA = RV.ALPHA, TOL = 1e-12;
/** The four held-outs the questions read, in the order the tables print them, with their sizes and the name each verdict word uses. */
export const HELDOUTS = Object.freeze([
    Object.freeze({ key: "h40", label: "40-dive set", dives: 40, word: "40-DIVE" }),
    Object.freeze({ key: "mixed", label: "MIXED", dives: 600, word: "MIXED" }),
    Object.freeze({ key: "big", label: "BIG all kinds", dives: 400, word: "BIG" }),
    Object.freeze({ key: "matched", label: "MATCHED", dives: 600, word: "MATCHED" }),
]);
export { PRICE };

// ---- the price -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** One run scored again with the price: the same run with `score` the priced score and `rawScore` the one it had. */
export const pricedRun = (r) => ({ ...r, rawScore: r.score, score: pricedScore(r) });
/** An audit (readAudit's result) with every run priced, every arm. */
export const pricedAudit = (audit) => ({ arms: Object.fromEntries(Object.entries(audit.arms).map(([id, a]) => [id, { ...a, runs: a.runs.map(pricedRun) }])) });
/** The files of KEYS, each priced. */
export const pricedFiles = (files) => Object.fromEntries(Object.keys(files).map((k) => [k, pricedAudit(files[k])]));

// ---- the checks ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The checks, in order: [{ name, ok, text }]: takeKindMatched's, then PRICE. */
export function checksOf(files, searches) {
    const rows = KM.checksOf(files, searches), bad = [], ruleMoved = [];
    let runs = 0;
    for (const k of KEYS) for (const [id, arm] of Object.entries(files[k].arms)) for (const r of arm.runs) {
        runs++;
        if (!(typeof r.score === "number" && Number.isFinite(r.score))) bad.push(`${k}:${id}:${r.key} score`);
        if (!(r.maxStrain === null || (typeof r.maxStrain === "number" && Number.isFinite(r.maxStrain)))) bad.push(`${k}:${id}:${r.key} maxStrain`);
        if (id === RV.RULE_ARM && !(Math.abs(pricedScore(r) - r.score) <= TOL)) ruleMoved.push(`${k}:${r.key}`);
    }
    rows.push({ name: "PRICE", ok: bad.length === 0 && ruleMoved.length === 0 && runs > 0, text: bad.length ? `${bad.length} run(s) with a score or maxStrain that is not a number (first: ${bad[0]})` : ruleMoved.length ? `the price moves ${RV.RULE_ARM} on ${ruleMoved.length} dive(s) (first: ${ruleMoved[0]}), which has never gone above 0.92` : `${runs} runs in ${KEYS.length} files, every score and maxStrain a number (or null), ${RV.RULE_ARM} unchanged by the price on every dive; lambda ${PRICE.lambda}, free ${PRICE.free}` });
    return rows;
}

// ---- the rows --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The share of an arm's dives above strain 0.92 or with no strain number (the dives the price can touch). */
export const shareAbove = (runs) => (runs.length ? runs.filter((r) => !(typeof r.maxStrain === "number" && r.maxStrain <= PRICE.free)).length / runs.length : NaN);
/** One row a search, both ways: { id, family, index, eligible, champion, u: takeKindMatched.rowsOf row on the files as flown, p: the same on the priced files, h40u, h40p (the 40-dive set's lead), share (of AUDIT 3's dives above 0.92) }. */
export function rowsOf(files, searches) {
    const u = KM.rowsOf(files, searches), p = KM.rowsOf(pricedFiles(files), searches), pf = pricedFiles(files);
    const hu = new Map(RV.leadsOf(files.h40, searches).map((r) => [r.id, r.audit])), hp = new Map(RV.leadsOf(pf.h40, searches).map((r) => [r.id, r.audit])), pById = new Map(p.map((r) => [r.id, r]));
    return u.map((r) => ({ id: r.id, family: r.family, index: r.index, eligible: r.eligible, champion: r.champion, u: r, p: pById.get(r.id), h40u: hu.get(r.id), h40p: hp.get(r.id), share: shareAbove(files.audit3.arms[r.id].runs) }));
}
/** The held-out lead of row `r` on held-out `key`, priced or not: { mean, se, n }. */
export const heldLead = (r, key, priced) => (key === "h40" ? (priced ? r.h40p : r.h40u) : (priced ? r.p : r.u)[key]);
export const targetLead = (r, priced) => (priced ? r.p : r.u).target;
/** The exact within-family test of held-out `key` (priced or not) against TARGET (priced or not) over `rows`. */
export const rankTest = (rows, key, hPriced, tPriced) => RV.exactWithin(rows.map((r) => heldLead(r, key, hPriced).mean), rows.map((r) => targetLead(r, tPriced).mean), rows.map((r) => r.family));

// ---- the words -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const wordOf = (name, t) => (t.pPos <= ALPHA ? `THE PRICED ${name} HELD-OUT RANKS THE SEARCHES` : t.pNeg <= ALPHA ? `THE PRICED ${name} HELD-OUT RANKS THEM BACKWARDS` : `THE PRICED ${name} HELD-OUT DOES NOT RANK THE SEARCHES`);
const sg = (x) => (x.toFixed(4) === "-0.0000" ? "+0.0000" : (x >= 0 ? "+" : "") + x.toFixed(4)), fp = (p) => (p < 0.001 ? p.toExponential(1) : p.toFixed(4)), pct = (x) => (100 * x).toFixed(1) + "%";
const sLine = (t) => `S = ${t.s} (${t.pairs} pairs, ${t.untied} untied), exact p ${fp(t.pPos)} / ${fp(t.pNeg)}`, sgnInt = (n) => (n >= 0 ? "+" : "") + n;
const sameBlock = (rule, b) => !!rule && JSON.stringify(rule.range) === JSON.stringify({ from: b.from, to: b.to }) && JSON.stringify(rule.kinds) === JSON.stringify(b.kinds);

// ---- the report ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The report: an array of lines. `files` = readAudit's results by KEYS, `searches` searchesOf's. */
export function report(files, searches) {
    const L = [], checks = checksOf(files, searches), failed = checks.filter((c) => !c.ok), smoke = [];
    for (const k of KEYS) { const rule = files[k].arms[RV.RULE_ARM], b = BLOCKS[k]; if (rule && !sameBlock(rule, b)) { smoke.push(k); L.push(`NOT THE REGISTERED BLOCK (${k.toUpperCase()}): this file flew seeds ${rule.range.from} to ${rule.range.to} of ${rule.kinds.join(", ")}; the registered block is ${b.from} to ${b.to} of ${b.kinds.join(", ")}. A smoke, not a reading.`); } }
    if (failed.length) L.push(`CHECK FAILED -- ${failed.map((c) => c.name).join(", ")}: THE CHECKS FAILED, THE VERDICT IS NOT WEIGHED`);
    L.push(`PRICED HELD-OUT (brain/PRICED_HELDOUT_WIP.md): ${searches.length} searches and ${RV.RULE_ARM}, the seven committed flight files scored again with the price (lambda ${PRICE.lambda}, free ${PRICE.free}); no dive was flown`);
    for (const c of checks) L.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (failed.length) { L.push("BOTTOM LINE: NOT WEIGHED (a check failed)"); return L; }
    const rows = rowsOf(files, searches), el = rows.filter((r) => r.eligible), tag = smoke.length ? ` [SMOKE: ${smoke.map((k) => k.toUpperCase()).join(", ")} not the registered block]` : "";
    const q1 = rankTest(el, "matched", true, true), q2 = rankTest(el, "big", true, true);
    L.push(`Q1 (THE FIRST VERDICT) the PRICED MATCHED held-out lead (600 far-and-both dives) against the PRICED TARGET (the three audits pooled), within the families, the ${el.length} eligible searches: ${sLine(q1)} over ${q1.arrangements} arrangements: ${wordOf("MATCHED", q1)}`);
    L.push(`Q2 (THE SECOND VERDICT) the PRICED BIG held-out lead (400 dives of four kinds) against the PRICED TARGET: ${sLine(q2)} over ${q2.arrangements} arrangements: ${wordOf("BIG", q2)}`);
    L.push("Q3 (reported) each held-out priced and unpriced against TARGET priced and unpriced, the eligible, S and exact p; UP = the held-out unpriced, target priced; S(P) minus S(U) is the change the price makes where both sides are priced:");
    for (const h of HELDOUTS) {
        const uu = rankTest(el, h.key, false, false), pp = rankTest(el, h.key, true, true), pu = rankTest(el, h.key, true, false), up = rankTest(el, h.key, false, true);
        L.push(`  ${h.label.padEnd(14)} (${String(h.dives).padStart(3)} dives)  unpriced/unpriced ${sLine(uu)}`);
        L.push(`  ${"".padEnd(14)} ${"".padEnd(11)}  priced/priced     ${sLine(pp)}   S(P) minus S(U) ${sgnInt(pp.s - uu.s)}`);
        L.push(`  ${"".padEnd(14)} ${"".padEnd(11)}  priced/unpriced   S = ${pu.s}, p ${fp(pu.pPos)}; unpriced/priced S = ${up.s}, p ${fp(up.pPos)}`);
    }
    L.push("Q4 (reported) the champion rule redone with the priced held-outs (the champion of each family among its eligible searches by that lead, ties to the lower k), beside the unpriced picks; the priced TARGET lead and the unpriced TARGET lead of each pick, and the oracle (the eligible search of highest priced TARGET lead):");
    const byId = new Map(rows.map((r) => [r.id, r])), pickIds = (key, priced) => RV.FAMILY_ORDER.map((family) => { const m = el.filter((r) => r.family === family).sort((a, b) => heldLead(b, key, priced).mean - heldLead(a, key, priced).mean || a.index - b.index)[0]; return m ? m.id : null; });
    const oracle = RV.FAMILY_ORDER.map((family) => { const m = el.filter((r) => r.family === family).sort((a, b) => targetLead(b, true).mean - targetLead(a, true).mean || a.index - b.index)[0]; return m ? m.id : null; });
    const cell = (id) => (id ? `${id} (${sg(targetLead(byId.get(id), true).mean)}, ${sg(targetLead(byId.get(id), false).mean)})` : "none"), muT = (ids, pr) => { const x = ids.filter(Boolean); return x.length ? x.reduce((s, id) => s + targetLead(byId.get(id), pr).mean, 0) / x.length : NaN; };
    const picks = Object.fromEntries(HELDOUTS.flatMap((h) => [[h.key + "U", pickIds(h.key, false)], [h.key + "P", pickIds(h.key, true)]]));
    RV.FAMILY_ORDER.forEach((family, i) => L.push(`  ${family}: ${HELDOUTS.map((h) => `${h.word} unpriced ${cell(picks[h.key + "U"][i])} priced ${cell(picks[h.key + "P"][i])}`).join("; ")}; oracle ${cell(oracle[i])}`));
    const differ = (a, b) => a.filter((x, i) => x !== b[i]).length;
    for (const h of HELDOUTS) L.push(`  ${h.label.padEnd(14)} priced picks differ from the unpriced picks in ${differ(picks[h.key + "P"], picks[h.key + "U"])} of ${RV.FAMILY_ORDER.length} families; mean priced TARGET lead of the picks: unpriced rule ${sg(muT(picks[h.key + "U"], true))}, priced rule ${sg(muT(picks[h.key + "P"], true))}; mean unpriced TARGET lead: ${sg(muT(picks[h.key + "U"], false))} and ${sg(muT(picks[h.key + "P"], false))}`);
    L.push(`  the oracle's mean priced TARGET lead ${sg(muT(oracle, true))}, unpriced ${sg(muT(oracle, false))}`);
    L.push("Q5 (reported) how much the price moves the leads: per search on TARGET, the unpriced lead, the priced lead, the loss (unpriced minus priced), and the share of AUDIT 3's dives above strain 0.92 or with no strain number:");
    for (const r of rows) L.push(`  ${r.id.padEnd(15)} ${r.eligible ? "eligible" : "dropped "} unpriced ${sg(r.u.target.mean)}  priced ${sg(r.p.target.mean)}  loss ${sg(r.u.target.mean - r.p.target.mean)}  above 0.92 on ${pct(r.share)} of AUDIT 3's dives`);
    const q5 = RV.exactWithin(el.map((r) => r.share), el.map((r) => r.u.target.mean - r.p.target.mean), el.map((r) => r.family));
    L.push(`  S of (the share above 0.92) against (the loss), the eligible, within families: ${sLine(q5)} over ${q5.arrangements} arrangements`);
    L.push(`BOTTOM LINE (Q1, PRICED MATCHED): ${wordOf("MATCHED", q1)}${tag} (S = ${q1.s} of ${q1.untied} untied pairs, exact p ${fp(q1.pPos)} for a positive S and ${fp(q1.pNeg)} for a negative one)`);
    L.push(`BOTTOM LINE (Q2, PRICED BIG): ${wordOf("BIG", q2)}${tag} (S = ${q2.s} of ${q2.untied} untied pairs, exact p ${fp(q2.pPos)} and ${fp(q2.pNeg)}; unpriced BIG against the unpriced TARGET read S = ${rankTest(el, "big", false, false).s})`);
    return L;
}

// ---- the command -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** `report [--mixed f] [--matched f] [--audit3 f] [--audit2 f] [--round1 f] [--big f] [--h40 f] [--decision f] [--station f]`. Returns 0, 1 (a refusal) or 2 (a bad argument). `io`: { out, err, readFile, exists }. */
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), readFile = io.readFile || ((f) => fs.readFileSync(path.resolve(ENG, f), "utf8")), exists = io.exists || ((f) => fs.existsSync(path.resolve(ENG, f)));
    const [cmd, ...rest] = argv;
    if (cmd !== "report") { err(`takePricedHeldOut: the first word must be report, got ${JSON.stringify(cmd)}`); return 2; }
    const known = { ...Object.fromEntries(KEYS.map((k) => [k, String])), decision: String, station: String }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) { err(`takePricedHeldOut: unexpected argument ${JSON.stringify(a)}`); return 2; }
        const k = a.slice(2); if (!(k in known)) { err(`takePricedHeldOut: unknown option ${JSON.stringify(a)} (known for report: ${Object.keys(known).map((n) => "--" + n).join(", ")})`); return 2; }
        const v = rest[++i]; if (v == null || v.startsWith("--")) { err(`takePricedHeldOut: ${a} needs a value`); return 2; }
        given[k] = v;
    }
    const f = { ...FILES, ...Object.fromEntries(KEYS.filter((k) => given[k]).map((k) => [k, given[k]])) }, decision = given.decision || RV.DECISION_FILE, station = given.station || RV.STATION_FILE;
    let searches, files, lines;
    try {
        searches = RV.searchesOf(readRecords(readFile(decision)), readRecords(readFile(station)));
        const ids = searches.map((s) => s.id);
        for (const k of KEYS) if (!exists(f[k])) { err(`takePricedHeldOut: the ${k} flight file ${f[k]} is not here`); return 1; }
        files = Object.fromEntries(KEYS.map((k) => [k, RV.readAudit(readFile(f[k]), ids)]));
        for (const k of KEYS) if (!Object.keys(files[k].arms).length) { err(`takePricedHeldOut: the ${k} flight file has no records`); return 1; }
        lines = report(files, searches);
    } catch (e) { err("takePricedHeldOut: " + e.message); return 1; }
    for (const l of lines) out(l);
    return 0;
}
