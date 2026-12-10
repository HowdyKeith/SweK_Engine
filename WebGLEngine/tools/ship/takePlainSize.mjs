// WebGLEngine/tools/ship/takePlainSize.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/takePlainSizeCmd.mjs; the registration is brain/PLAIN_SIZE_WIP.md, written and committed BEFORE this file, before any search was trained and before any dive was flown on a new block; the trainer is tools/ship/trainPlainSize.mjs; the gate is tools/ship/takePlainSize-selfcheck.mjs)
//
// DOES THE NUMBER OF TRAINING DIVES DECIDE HOW FAR A PLAIN NET'S FLIGHT LEADS THE RULE? Sixteen new plain searches (plain:4 to 19, search seeds 96524 to 96539, the recipe of rounds 11 and 13) trained on 64 far-and-both dives (B64: round 13's 16 plus seeds 300001 to 300024 of far and of both), against round 13's FB arm trained on those 16 (FB16, its twelve eligible searches, not retrained, not re-flown) and round 11's nine four-kind searches (OLD). Each ELIGIBLE B64 search (crushed no more pool dives than the start) is flown with the rule on its OWN block of 600 seeds of all four kinds (2,400 dives; slot = index - 4, seeds 310001 + 600 slot to 310600 + 600 slot).
//   CHECKS (a failure is the first line and the verdicts are NOT WEIGHED): SPECS, ELIGIBLE, ARMS, WEIGHTS, BLOCKS, KEYS, SCORES, DISJOINT, TRAIN.
//   Q1 (VERDICT 1, 64 TRAINING DIVES AGAINST 16): the exact permutation test of the difference of the means of the eligible B64 far-and-both leads and FB16's twelve (B64 minus FB16): BEAT iff p+ <= 0.05, TRAIL iff p- <= 0.05, else CANNOT BE TOLD APART. Q2 (VERDICT 2, B64 AGAINST THE RULE): the exact sign-flip test of the sum of the eligible B64 searches' far-and-both leads: LEAD iff p+ <= 0.05, BELOW iff p- <= 0.05, else CANNOT BE TOLD APART. Q3 to Q7 REPORTED: by kind (B64 against FB16), the pool filter, the hull, the training line, the champion.
// Round 13's exact tests and helpers (takePlainMix.mjs) are imported, not copied. A library: no clock, no Math.random; the files are read through the seams `io` gives.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as RV from "./takeRankingValidity.mjs";
import { hullNumbers } from "./takeThirdAudit.mjs";
import { keysOf } from "./takeDecisionCircuit.mjs";
import { readRecords } from "./trainSubCircuits.mjs";
import { signFlip, welch } from "./takePlainFamily.mjs";
import { setsOf } from "./trainNeedsCircuit.mjs";
import * as TM from "./trainPlainMix.mjs";
import * as PM from "./takePlainMix.mjs";
import * as TS from "./trainPlainSize.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const FIRST = TS.FIRST, LAST = TS.LAST, SEED_BASE = 96520;
export const SLOT_FROM = 310001, SLOT_SIZE = PM.SLOT_SIZE, FLY_KINDS = PM.FLY_KINDS, FAR_BOTH = PM.FAR_BOTH, SURVEY_KINDS = PM.SURVEY_KINDS;
export const FB_ELIGIBLE = Object.freeze(["plain:4", "plain:5", "plain:6", "plain:7", "plain:9", "plain:12", "plain:13", "plain:14", "plain:16", "plain:17", "plain:18", "plain:19"]);
export const FILES = Object.freeze({ ledger: TS.ARM.out, newDir: "brain/plainSizeNew", fb: TM.MIXES["far-both"].out, fbDir: PM.FILES.newDir, old: PM.FILES.old, oldDir: PM.FILES.oldDir });
export const ALPHA = PM.ALPHA, TOL = PM.TOL;
const RULE = RV.RULE_ARM, J = JSON.stringify;
/** The ids of the sixteen searches of an arm in order: plain:4 to plain:19. */
export const idsOf = PM.idsOf;
const indexOf = (who, id) => { const m = /^plain:(\d+)$/.exec(id); if (!m) throw new Error(`takePlainSize.${who}: ${J(id)} is not a plain search (plain:${FIRST} to plain:${LAST})`); const k = Number(m[1]); if (k < FIRST || k > LAST) throw new Error(`takePlainSize.${who}: index ${k} is outside ${FIRST} to ${LAST}`); return k; };
/** The slot of a B64 search: 0 to 15. */
export const slotOf = (id) => indexOf("slotOf", id) - FIRST;
/** The block of a slot: { from, to, kinds }, 600 seeds of all four kinds. */
export const blockOf = (slot) => ({ from: SLOT_FROM + SLOT_SIZE * slot, to: SLOT_FROM + SLOT_SIZE * slot + SLOT_SIZE - 1, kinds: [...FLY_KINDS] });
/** The file of a B64 search's flight: <dir>/<id with ':' written '-'>.jsonl. */
export const fileOfNew = (id, dir = FILES.newDir) => { slotOf(id); return `${dir}/${id.replace(":", "-")}.jsonl`; };
const sameBlock = (rule, b) => !!rule && J(rule.range) === J({ from: b.from, to: b.to }) && J(rule.kinds) === J(b.kinds);

// ---- the statistics (the exact tests are round 13's) ----------------------------------------------------------------------------------------------------------------------------------------------
const meanOf = (x) => x.reduce((s, v) => s + v, 0) / x.length;
const sdOf = (x) => { const m = meanOf(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1)); };
export const permDiff = PM.permDiff, rowsOf = PM.rowsOf, cut = PM.cut, leadIn = PM.leadIn;
export const q1Word = (t) => (t.pPos <= ALPHA ? "64 TRAINING DIVES BEAT 16" : t.pNeg <= ALPHA ? "64 TRAINING DIVES TRAIL 16" : "64 TRAINING DIVES CANNOT BE TOLD APART FROM 16");
export const q2Word = (t) => (t.pPos <= ALPHA ? "THE 64-DIVE SEARCHES LEAD THE RULE" : t.pNeg <= ALPHA ? "THE 64-DIVE SEARCHES ARE BELOW THE RULE" : "THE 64-DIVE SEARCHES CANNOT BE TOLD APART FROM THE RULE");

// ---- the checks ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The checks, in order: [{ name, ok, text }]. ctx = { b64: { recs, rows, files }, fb: { ... }, old: { ... } } where files is { id: audit | null } (and, for the gate, `trainSet` and `sets` to stand in for the 64 dives and the survey task's sets); `smoke` relaxes BLOCKS, DISJOINT and TRAIN (and says so). */
export function checksOf(ctx, { smoke = false } = {}) {
    const rows = [], { b64, fb, old } = ctx, bad = [], want = idsOf(), f0 = fb.rows[0], o0 = old.rows[0];
    for (const f of TS.checksOf(b64.recs)) bad.push(`B64: ${f}`);
    for (const f of TM.checksOf(fb.recs, "far-both")) bad.push(`FB16: ${f}`);
    const t64 = ctx.trainSet || TS.trainSetOf(), t16 = TM.trainSetOf("far-both");
    if (!t16.every((d) => t64.some((s) => J(s) === J(d)))) bad.push("the 64 training dives do not contain FB16's 16");
    if (b64.rows.length && f0) {
        if (b64.rows.some((r) => r.start.toFixed(9) !== f0.start.toFixed(9) || r.startPool !== f0.startPool)) bad.push("B64: the searches do not start from FB16's held-out and pool start");
    }
    if (o0 && f0 && (f0.start.toFixed(9) !== o0.start.toFixed(9) || f0.startPool !== o0.startPool)) bad.push("FB16: the searches do not start from the old start");
    if (J(old.rows.map((r) => r.id)) !== J(want)) bad.push(`OLD: the ledger gives ${old.rows.length} searches (${old.rows.length ? old.rows.map((r) => r.id).join(",") : "none"}), not ${want[0]} to ${want[want.length - 1]} in order`);
    rows.push({ name: "SPECS", ok: bad.length === 0, text: bad.length ? bad.join("; ") : "the B64 ledger holds plain:4 to 19 once each, the seed of index k 96520 + k, the registered recipe and FB16's start, each record marked with the b64 arm, its two training-seed ranges and 64 dives; FB16's ledger is its 16-dive ledger and its 16 dives are inside the 64; the old ledger holds plain:4 to 19" });
    const eb = [], haveOf = (files) => Object.keys(files).filter((id) => files[id]);
    { const el = b64.rows.filter((r) => r.eligible).map((r) => r.id), have = haveOf(b64.files), missing = el.filter((id) => !b64.files[id]), extra = have.filter((id) => !el.includes(id)); if (missing.length) eb.push(`B64: no flight for ${missing.join(", ")}`); if (extra.length) eb.push(`B64: a flight for the ineligible ${extra.join(", ")}`); }
    { const el = fb.rows.filter((r) => r.eligible).map((r) => r.id), missing = FB_ELIGIBLE.filter((id) => !fb.files[id]); if (J(el) !== J(FB_ELIGIBLE)) eb.push(`FB16: the eligible searches are ${el.join(",")}, not the registered twelve (${FB_ELIGIBLE.join(",")})`); if (missing.length) eb.push(`FB16: no flight for ${missing.join(", ")}`); }
    const oldEl = old.rows.filter((r) => r.eligible).map((r) => r.id), oldMissing = PM.OLD_ELIGIBLE.filter((id) => !old.files[id]);
    if (J(oldEl) !== J(PM.OLD_ELIGIBLE)) eb.push(`OLD: the eligible old searches are ${oldEl.join(",")}, not the registered nine (${PM.OLD_ELIGIBLE.join(",")})`); if (oldMissing.length) eb.push(`OLD: no flight for ${oldMissing.join(", ")}`);
    rows.push({ name: "ELIGIBLE", ok: eb.length === 0, text: eb.length ? eb.join("; ") : `B64 ${b64.rows.filter((r) => r.eligible).length} of ${b64.rows.length} new searches are eligible and each has its flight, none else; FB16's eligible are the registered twelve and the old eligible the registered nine, each with its flight` });
    const files = [];
    for (const r of b64.rows.filter((x) => x.eligible && b64.files[x.id])) files.push({ name: `B64 ${r.id}`, audit: b64.files[r.id], ids: [r.id], digests: { [r.id]: r.digest }, block: blockOf(slotOf(r.id)) });
    for (const id of FB_ELIGIBLE) if (fb.files[id]) files.push({ name: `FB16 ${id}`, audit: fb.files[id], ids: [id], digests: { [id]: (fb.rows.find((r) => r.id === id) || {}).digest }, block: PM.blockOf(PM.slotOf("far-both", id)) });
    for (const id of PM.OLD_ELIGIBLE) if (old.files[id]) files.push({ name: `OLD ${id}`, audit: old.files[id], ids: [id], digests: { [id]: (old.rows.find((r) => r.id === id) || {}).digest }, block: PM.oldBlockOf(id) });
    const ab = files.filter((f) => J(Object.keys(f.audit.arms).sort()) !== J([RULE, ...f.ids].sort())).map((f) => f.name);
    rows.push({ name: "ARMS", ok: ab.length === 0, text: ab.length ? `${ab.join(", ")}: the arms are not the rule and the named search once each` : `each of the ${files.length} files holds the rule and its one search` });
    const wb = files.flatMap((f) => f.ids.filter((id) => f.audit.arms[id] && f.audit.arms[id].digest !== f.digests[id]).map(() => f.name));
    rows.push({ name: "WEIGHTS", ok: wb.length === 0, text: wb.length ? `${wb.join(", ")} flew other weights than their ledger line` : "every flight flew the weights of its ledger line (by digest)" });
    const bb = files.filter((f) => !sameBlock(f.audit.arms[RULE], f.block)).map((f) => `${f.name} (${f.audit.arms[RULE] ? `seeds ${f.audit.arms[RULE].range.from} to ${f.audit.arms[RULE].range.to} of ${f.audit.arms[RULE].kinds.join(", ")}` : "no rule"})`);
    rows.push({ name: "BLOCKS", ok: smoke || bb.length === 0, text: bb.length ? (smoke ? `SMOKE, not weighed: ${bb.join("; ")}` : `${bb.join("; ")} did not fly its registered block`) : "every file flew its registered block (a B64 slot's 600 seeds of far, both, deep, plain from 310001; an FB16 slot's from 130001; an old search's 600 seeds of far and both from 70001)" });
    const kb = files.filter((f) => { const r = f.audit.arms[RULE]; if (!r) return true; const want0 = keysOf(r.range, r.kinds); return Object.values(f.audit.arms).some((a) => J(a.runs.map((x) => x.key)) !== J(want0) || J(a.range) !== J(r.range) || J(a.kinds) !== J(r.kinds)); }).map((f) => f.name);
    rows.push({ name: "KEYS", ok: kb.length === 0, text: kb.length ? `${kb.join(", ")}: an arm did not fly the same dives in the same order as the rule` : "in every file the arms flew the same dives in the same order" });
    const sb = files.filter((f) => Object.values(f.audit.arms).some((a) => a.runs.some((r) => !(Number.isFinite(r.score) && r.score >= 0 && r.score <= 1) || !(r.maxStrain === null || Number.isFinite(r.maxStrain))))).map((f) => f.name);
    rows.push({ name: "SCORES", ok: sb.length === 0, text: sb.length ? `${sb.join(", ")}: a score outside [0, 1] or a strain that is not a number` : "every score is a number in [0, 1] and every strain a number or null" });
    const keySets = files.map((f) => ({ name: f.name, keys: new Set(f.audit.arms[RULE] ? f.audit.arms[RULE].runs.map((r) => r.key) : []) })), shared = [];
    for (let i = 0; i < keySets.length; i++) for (let j = i + 1; j < keySets.length; j++) { const n = [...keySets[i].keys].filter((k) => keySets[j].keys.has(k)).length; if (n) shared.push(`${keySets[i].name} and ${keySets[j].name} share ${n} dives`); }
    rows.push({ name: "DISJOINT", ok: smoke || shared.length === 0, text: shared.length ? (smoke ? `SMOKE, not weighed: ${shared.join("; ")}` : shared.join("; ")) : `no dive is in two of the ${files.length} files` });
    const tr = t64.map((s) => `${s.kind}:${s.seed}`), sets = ctx.sets || setsOf(), hp = [...sets.heldOut, ...sets.pool].map((s) => `${s.kind}:${s.seed}`), onTrain = files.filter((f) => f.audit.arms[RULE] && f.audit.arms[RULE].runs.some((r) => tr.includes(r.key))).map((f) => f.name), inHp = tr.filter((k) => hp.includes(k));
    const tb = [...onTrain.map((n) => `${n} flew a training dive`), ...(inHp.length ? [`${inHp.length} training dives are in the held-out or the pool`] : [])];
    rows.push({ name: "TRAIN", ok: smoke || tb.length === 0, text: tb.length ? (smoke ? `SMOKE, not weighed: ${tb.join("; ")}` : tb.join("; ")) : `none of the 64 training dives is in a flown file, in the held-out or in the pool` });
    return rows;
}

// ---- the report ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x)), sg = (x) => (!Number.isFinite(x) ? String(x) : x.toFixed(4) === "-0.0000" ? "+0.0000" : (x >= 0 ? "+" : "") + x.toFixed(4)), fp = (p) => (p < 0.001 ? p.toExponential(1) : p.toFixed(4));
const sdTxt = (x) => (x.length > 1 ? f4(sdOf(x)) : "n/a"), above = (x) => x.filter((v) => v > TOL).length, tTxt = (a, b) => { const t = welch(a, b); return t === null ? "n/a" : t.toFixed(2); };
const summary = (x) => (x.length ? `mean ${sg(meanOf(x))} (sd ${sdTxt(x)}, ${above(x)} of ${x.length} above 0)` : "no eligible search");
/** THE REPORT: the checks first (a failure is the first line and the verdicts are NOT WEIGHED), the tables, Q1 to Q7, the bottom lines. `opts`: smoke. Returns the lines. */
export function report(ctx, opts = {}) {
    const L = [], smoke = !!opts.smoke, checks = checksOf(ctx, { smoke }), failed = checks.filter((c) => !c.ok), { b64, fb, old } = ctx, elig = (rs) => rs.filter((r) => r.eligible);
    if (failed.length) L.push(`CHECK FAILED -- ${failed.map((c) => c.name).join(", ")}: THE CHECKS FAILED, THE VERDICTS ARE NOT WEIGHED`);
    L.push(`PLAIN SIZE (brain/PLAIN_SIZE_WIP.md): sixteen plain searches trained on 64 far-and-both dives (B64) against round 13's sixteen trained on 16 (FB16) and round 11's four-kind searches (OLD), each eligible B64 search flown with the rule on its own 2,400 dives (600 seeds of each of the four kinds): eligible B64 ${elig(b64.rows).length} of ${b64.rows.length}, FB16 ${elig(fb.rows).length} of ${fb.rows.length}, OLD ${elig(old.rows).length} of ${old.rows.length}`);
    for (const c of checks) L.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (failed.length) { L.push("BOTTOM LINE: NOT WEIGHED (a check failed)"); return L; }
    const tag = checks.some((c) => c.text.startsWith("SMOKE, not weighed")) ? " [SMOKE: not the registered blocks]" : "";
    const dataOf = (c) => elig(c.rows).map((r) => { const au = c.files[r.id], fbm = leadIn(au, r.id, FAR_BOTH), kind = Object.fromEntries(SURVEY_KINDS.map((k) => [k, leadIn(au, r.id, [k])])); return { row: r, audit: au, fb: fbm, kind, four: meanOf(SURVEY_KINDS.map((k) => kind[k].mean)) }; });
    const dB = dataOf(b64), dF = dataOf(fb), oldData = elig(old.rows).map((r) => ({ row: r, audit: old.files[r.id], fb: leadIn(old.files[r.id], r.id) }));
    L.push("B64: the eligible searches: slot and block, the training-line held-out lead (four kinds), the far-and-both lead over the rule (se), dives better / worse / same, then the lead on plain, deep, far, both (600 dives each); CH the arm's champion by the ledger");
    for (const e of dB) { const b = blockOf(slotOf(e.row.id)), p = e.fb; L.push(`  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} slot ${String(slotOf(e.row.id)).padStart(2)} seeds ${b.from}-${b.to}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}  plain ${sg(e.kind.plain.mean)} deep ${sg(e.kind.deep.mean)} far ${sg(e.kind.far.mean)} both ${sg(e.kind.both.mean)}`); }
    L.push("FB16: round 13's twelve eligible searches (the control, not re-flown), in the same columns");
    for (const e of dF) { const b = PM.blockOf(PM.slotOf("far-both", e.row.id)), p = e.fb; L.push(`  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} seeds ${b.from}-${b.to}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}  plain ${sg(e.kind.plain.mean)} deep ${sg(e.kind.deep.mean)} far ${sg(e.kind.far.mean)} both ${sg(e.kind.both.mean)}`); }
    L.push("OLD: the nine eligible four-kind searches of round 11 on their own far-and-both blocks (not re-flown)");
    for (const e of oldData) { const b = PM.oldBlockOf(e.row.id), p = e.fb; L.push(`  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} seeds ${b.from}-${b.to}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}`); }
    const bX = dB.map((e) => e.fb.mean), fX = dF.map((e) => e.fb.mean), oX = oldData.map((e) => e.fb.mean);
    const q1 = bX.length && fX.length ? permDiff(bX, fX) : null, q2 = signFlip(bX);
    L.push(`Q1 (VERDICT 1: 64 TRAINING DIVES AGAINST 16) B64 ${summary(bX)} against FB16 ${summary(fX)}: ${q1 ? `difference ${sg(q1.diff)}, exact permutation over ${q1.splits} splits, p+ ${fp(q1.pPos)} / p- ${fp(q1.pNeg)}: ${q1Word(q1)}` : "no eligible B64 search: 64 TRAINING DIVES CANNOT BE TOLD APART FROM 16"}`);
    L.push(`Q2 (VERDICT 2: B64 AGAINST THE RULE) the ${bX.length} eligible B64 searches, each on its own 1,200 far and both dives: ${summary(bX)}; exact sign-flip over ${q2.assignments} assignments, p+ ${fp(q2.pPos)} / p- ${fp(q2.pNeg)}: ${q2Word(q2)}`);
    L.push("Q3 by kind (reported): for each arm over its eligible searches the mean lead on each kind (600 dives a search, paired by dive), its sd across the searches, how many are above 0, and the mean of the four kinds; B64 minus FB16 for each");
    const kindX = (d, k) => d.map((e) => (k === "four" ? e.four : e.kind[k].mean));
    for (const [name, d] of [["B64", dB], ["FB16", dF]]) for (const k of [...SURVEY_KINDS, "four"]) L.push(`  ${name.padEnd(4)} ${(k === "four" ? "mean of four" : k).padEnd(12)} ${summary(kindX(d, k))}`);
    for (const k of [...SURVEY_KINDS, "four"]) { const a = kindX(dB, k), b = kindX(dF, k); L.push(`  B64 minus FB16 ${(k === "four" ? "mean of four" : k).padEnd(12)} ${a.length && b.length ? `${sg(meanOf(a) - meanOf(b))}, Welch t ${tTxt(a, b)}` : "n/a"}`); }
    L.push("Q4 the pool filter (reported): eligible of 16 (FB16 12, OLD 9), the searches that are not eligible (not flown) with their pool crash counts and training-line held-out leads, the mean held-out lead of the eligible and of the ineligible");
    for (const [name, rs] of [["B64", b64.rows], ["FB16", fb.rows], ["OLD", old.rows]]) { const no = rs.filter((r) => !r.eligible), el = elig(rs); L.push(`  ${name.padEnd(4)} eligible ${el.length} of ${rs.length}; not eligible: ${no.length ? no.map((r) => `${r.id} (pool crashed ${r.poolCrashed}, held-out lead ${sg(r.lead)})`).join(", ") : "none"}; mean held-out lead of the eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}, of the ineligible ${no.length ? sg(meanOf(no.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q5 the hull (reported): dives above strain 0.92 and 0.95, crushed and stranded, of the eligible searches' dives of the kind, with the rule's on the same dives (OLD flew far and both only)");
    const hullSum = (entries, kinds) => { const t = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }, rt = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }; for (const e of entries) { const au = cut(e.audit, kinds), h = hullNumbers(au.arms[e.row.id].runs), r = hullNumbers(au.arms[RULE].runs); t.dives += h.dives; t.a92 += h.above[0]; t.a95 += h.above[1]; t.crushed += h.crushed; t.stranded += h.stranded; rt.dives += r.dives; rt.a92 += r.above[0]; rt.a95 += r.above[1]; rt.crushed += r.crushed; rt.stranded += r.stranded; } return { t, rt }; };
    const hullLine = (name, entries, kinds, label) => { const { t, rt } = hullSum(entries, kinds); return `  ${name.padEnd(4)} ${label.padEnd(12)} ${t.a92} of ${t.dives} above 0.92, ${t.a95} above 0.95, crushed ${t.crushed}, stranded ${t.stranded} (the rule: ${rt.a92}, ${rt.a95}, ${rt.crushed}, ${rt.stranded})`; };
    for (const [name, d] of [["B64", dB], ["FB16", dF]]) { for (const k of SURVEY_KINDS) L.push(hullLine(name, d, [k], k)); L.push(hullLine(name, d, FAR_BOTH, "far and both")); }
    for (const k of FAR_BOTH) L.push(hullLine("OLD", oldData, [k], k)); L.push(hullLine("OLD", oldData, FAR_BOTH, "far and both"));
    L.push("Q6 the training line (reported): over all sixteen searches of the arm the mean gain of the train score over the start's (the start's train score differs between 16 and 64 dives, only the gain is compared), how many gained, and the mean held-out lead (four kinds) of the eligible");
    for (const [name, rs] of [["B64", b64.rows], ["FB16", fb.rows], ["OLD", old.rows]]) { const g = rs.map((r) => r.gain), el = elig(rs); L.push(`  ${name.padEnd(4)} mean gain ${g.length ? sg(meanOf(g)) : "n/a"} over ${g.length} searches, ${g.filter((x) => x > TOL).length} gained; mean held-out lead of the ${el.length} eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q7 the champion by the ledger (reported): eligible, best training-line held-out, ties to the lower k; its far-and-both lead and its rank among the arm's eligible far-and-both leads");
    { const c = dB.find((e) => e.row.champion); if (!c) L.push("  B64 no champion (no eligible search)"); else { const rank = 1 + dB.filter((e) => e.fb.mean > c.fb.mean + TOL).length; L.push(`  B64 champion ${c.row.id}: far-and-both lead ${sg(c.fb.mean)}, rank ${rank} of ${dB.length} (the arm's mean eligible lead ${sg(meanOf(bX))})`); } }
    L.push(`BOTTOM LINE (64 TRAINING DIVES AGAINST 16): ${q1 ? q1Word(q1) : "64 TRAINING DIVES CANNOT BE TOLD APART FROM 16"}${tag} (B64 mean ${bX.length ? sg(meanOf(bX)) : "n/a"} over ${bX.length}, FB16 mean ${fX.length ? sg(meanOf(fX)) : "n/a"} over ${fX.length}${q1 ? `, exact permutation p+ ${fp(q1.pPos)} and p- ${fp(q1.pNeg)}` : ""})`);
    L.push(`BOTTOM LINE (B64 AGAINST THE RULE): ${q2Word(q2)}${tag} (${bX.length} eligible B64 searches, mean far-and-both lead ${bX.length ? sg(meanOf(bX)) : "n/a"}, exact sign-flip p+ ${fp(q2.pPos)} and p- ${fp(q2.pNeg)})`);
    return L;
}

// ---- plan and the command --------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The commands of the registration from the B64 ledger's rows: the training, then one flight for each eligible B64 search: [{ kind: "TRAIN" | "NEW", id, text }]. */
export function planOf(rows, ledger = FILES.ledger, dir = FILES.newDir) {
    const out = [{ kind: "TRAIN", id: TS.ARM.name, text: `node tools/ship/trainPlainSizeCmd.mjs run --specs plain:${FIRST}-${LAST} --runs ${TS.RUNS} --out ${ledger} --workers 4` }];
    for (const r of rows.filter((x) => x.eligible)) { const b = blockOf(slotOf(r.id)); out.push({ kind: "NEW", id: `B64 ${r.id}`, text: `node tools/ship/takeRankingValidityCmd.mjs fly --decision ${ledger} --arms ${RULE},${r.id} --from ${b.from} --to ${b.to} --kinds ${b.kinds.join(",")} --out ${fileOfNew(r.id, dir)} --workers 2` }); }
    return out;
}
/** `report [--smoke] [--ledger f] [--fb-ledger f] [--old f] [--old-dir d] [--fb-dir d] [--new-dir d]` and `plan [--ledger f] [--new-dir d]`. Returns 0, 1 (a refusal) or 2 (a bad argument). `io`: { out, err, readFile, exists }. */
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), readFile = io.readFile || ((f) => fs.readFileSync(path.resolve(ENG, f), "utf8")), exists = io.exists || ((f) => fs.existsSync(path.resolve(ENG, f)));
    const [cmd, ...rest] = argv;
    if (cmd !== "report" && cmd !== "plan") { err(`takePlainSize: the first word must be report or plan, got ${J(cmd)}`); return 2; }
    const known = { ledger: String, "new-dir": String, ...(cmd === "report" ? { "fb-ledger": String, old: String, "old-dir": String, "fb-dir": String, smoke: Boolean } : {}) }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) { err(`takePlainSize: unexpected argument ${J(a)}`); return 2; }
        const k = a.slice(2); if (!(k in known)) { err(`takePlainSize: unknown option ${J(a)} (known for ${cmd}: ${Object.keys(known).map((n) => "--" + n).join(", ")})`); return 2; }
        if (known[k] === Boolean) { given[k] = true; continue; }
        const v = rest[++i]; if (v == null || v.startsWith("--")) { err(`takePlainSize: ${a} needs a value`); return 2; } given[k] = v;
    }
    const ledger = given.ledger || FILES.ledger, dir = given["new-dir"] || FILES.newDir, fbF = given["fb-ledger"] || FILES.fb, fbDir = given["fb-dir"] || FILES.fbDir, oldF = given.old || FILES.old, oldDir = given["old-dir"] || FILES.oldDir;
    let lines;
    try {
        if (!exists(ledger)) { err(`takePlainSize: the B64 ledger ${ledger} is not here`); return 1; }
        const recs = readRecords(readFile(ledger)), rows = rowsOf(recs);
        if (cmd === "plan") { for (const p of planOf(rows, ledger, dir)) out(`${p.kind} ${p.id}: ${p.text}`); return 0; }
        if (!exists(fbF)) { err(`takePlainSize: the FB16 ledger ${fbF} is not here`); return 1; }
        if (!exists(oldF)) { err(`takePlainSize: the old ledger ${oldF} is not here`); return 1; }
        const fbRecs = readRecords(readFile(fbF)), fbRows = rowsOf(fbRecs), oldRecs = readRecords(readFile(oldF)), oldRows = rowsOf(oldRecs), ctx = { b64: { recs, rows, files: {} }, fb: { recs: fbRecs, rows: fbRows, files: {} }, old: { recs: oldRecs, rows: oldRows, files: {} } };
        for (const r of rows) { const f = fileOfNew(r.id, dir); ctx.b64.files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; }
        for (const r of fbRows) { const f = PM.fileOfNew("far-both", r.id, fbDir); ctx.fb.files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; }
        for (const r of oldRows) { const f = PM.fileOfOld(r.id, oldDir); ctx.old.files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; }
        lines = report(ctx, { smoke: !!given.smoke });
    } catch (e) { err("takePlainSize: " + e.message); return 1; }
    for (const l of lines) out(l);
    return 0;
}
