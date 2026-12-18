// WebGLEngine/tools/ship/takePlainScale.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/takePlainScaleCmd.mjs; the registration is brain/PLAIN_SCALE_WIP.md, written and committed BEFORE this file, before any search was trained and before any dive was flown on a new block; the trainer is tools/ship/trainPlainScale.mjs; the gate is tools/ship/takePlainScale-selfcheck.mjs)
//
// DOES THE LEAD KEEP RISING WITH THE NUMBER OF TRAINING DIVES? Sixteen new plain searches (plain:4 to 19, search seeds 96524 to 96539, the recipe of rounds 11, 13 and 14) trained on 32 far-and-both dives (B32) and sixteen on 256 (B256), against round 13's FB arm trained on 16 (FB16, its twelve eligible searches) and round 14's arm trained on 64 (B64, its fourteen eligible), none of the controls retrained or re-flown, and round 11's nine four-kind searches (OLD, reported only). Each ELIGIBLE new search (crushed no more pool dives than the start) is flown with the rule on its OWN block of 600 seeds of all four kinds (2,400 dives; slot = index - 4; B32's seeds 320001 + 600 slot to 320600 + 600 slot, B256's from 330001).
//   CHECKS (a failure is the first line and the verdicts are NOT WEIGHED): SPECS (including the four training sets NESTED), ELIGIBLE, ARMS, WEIGHTS, BLOCKS, KEYS, SCORES, DISJOINT, TRAIN.
//   Q1 (VERDICT 1, 32 TRAINING DIVES AGAINST 16): the exact permutation test of the difference of the means of the eligible B32 far-and-both leads and FB16's twelve (B32 minus FB16): BEAT iff p+ <= 0.05, TRAIL iff p- <= 0.05, else CANNOT BE TOLD APART. Q2 (VERDICT 2, 256 AGAINST 64): the same test, B256 minus B64. Q3 (VERDICT 3, B256 AGAINST THE RULE): the exact sign-flip test of the sum of the eligible B256 searches' far-and-both leads: LEAD iff p+ <= 0.05, BELOW iff p- <= 0.05, else CANNOT BE TOLD APART. Each at 0.05, UNCORRECTED (the registration says so). Q4 to Q9 REPORTED: B32 against the rule and against B64, the size curve at 16, 32, 64 and 256 (and whether it rises strictly), by kind, the pool filter, the hull, the training line, the champion.
// Round 13's exact tests and helpers (takePlainMix.mjs) and round 14's block arithmetic (takePlainSize.mjs) are imported, not copied. A library: no clock, no Math.random; the files are read through the seams `io` gives.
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
import * as TS from "./trainPlainSize.mjs";
import * as TC from "./trainPlainScale.mjs";
import * as PM from "./takePlainMix.mjs";
import * as PS from "./takePlainSize.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const FIRST = TC.FIRST, LAST = TC.LAST, SEED_BASE = 96520;
export const SLOT_SIZE = PM.SLOT_SIZE, FLY_KINDS = PM.FLY_KINDS, FAR_BOTH = PM.FAR_BOTH, SURVEY_KINDS = PM.SURVEY_KINDS;
/** The new arms: the label, the first seed of the arm's flight blocks and the folder of its flights. */
export const NEW = Object.freeze({
    b32: Object.freeze({ label: "B32", from: 320001, dir: "brain/plainScaleNew/b32" }),
    b256: Object.freeze({ label: "B256", from: 330001, dir: "brain/plainScaleNew/b256" }),
});
export const FB_ELIGIBLE = PS.FB_ELIGIBLE;
export const B64_ELIGIBLE = Object.freeze(["plain:4", "plain:5", "plain:6", "plain:7", "plain:8", "plain:9", "plain:11", "plain:12", "plain:13", "plain:14", "plain:16", "plain:17", "plain:18", "plain:19"]);
export const FILES = Object.freeze({ b32: TC.ARMS.b32.out, b256: TC.ARMS.b256.out, b64: PS.FILES.ledger, b64Dir: PS.FILES.newDir, fb: PS.FILES.fb, fbDir: PS.FILES.fbDir, old: PS.FILES.old, oldDir: PS.FILES.oldDir });
export const ALPHA = PM.ALPHA, TOL = PM.TOL;
const RULE = RV.RULE_ARM, J = JSON.stringify;
/** The ids of the sixteen searches of an arm in order: plain:4 to plain:19. */
export const idsOf = PM.idsOf;
const armKey = (who, a) => { if (typeof a !== "string" || !Object.hasOwn(NEW, a)) throw new Error(`takePlainScale.${who}: ${J(a)} is not an arm (${Object.keys(NEW).join(" or ")})`); return a; };
const indexOf = (who, id) => { const m = /^plain:(\d+)$/.exec(id); if (!m) throw new Error(`takePlainScale.${who}: ${J(id)} is not a plain search (plain:${FIRST} to plain:${LAST})`); const k = Number(m[1]); if (k < FIRST || k > LAST) throw new Error(`takePlainScale.${who}: index ${k} is outside ${FIRST} to ${LAST}`); return k; };
/** The slot of a search: 0 to 15 (the same in every arm). */
export const slotOf = (id) => indexOf("slotOf", id) - FIRST;
/** The block of a slot of an arm: { from, to, kinds }, 600 seeds of all four kinds. */
export const blockOf = (arm, slot) => { const s = NEW[armKey("blockOf", arm)].from; return { from: s + SLOT_SIZE * slot, to: s + SLOT_SIZE * slot + SLOT_SIZE - 1, kinds: [...FLY_KINDS] }; };
/** The file of an arm's search's flight: <dir>/<id with ':' written '-'>.jsonl. */
export const fileOfNew = (arm, id, dir = NEW[armKey("fileOfNew", arm)].dir) => { slotOf(id); return `${dir}/${id.replace(":", "-")}.jsonl`; };
const sameBlock = (rule, b) => !!rule && J(rule.range) === J({ from: b.from, to: b.to }) && J(rule.kinds) === J(b.kinds);

// ---- the statistics (the exact tests are round 13's) ----------------------------------------------------------------------------------------------------------------------------------------------
const meanOf = (x) => x.reduce((s, v) => s + v, 0) / x.length;
const sdOf = (x) => { const m = meanOf(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1)); };
export const permDiff = PM.permDiff, rowsOf = PM.rowsOf, cut = PM.cut, leadIn = PM.leadIn;
export const q1Word = (t) => (t.pPos <= ALPHA ? "32 TRAINING DIVES BEAT 16" : t.pNeg <= ALPHA ? "32 TRAINING DIVES TRAIL 16" : "32 TRAINING DIVES CANNOT BE TOLD APART FROM 16");
export const q2Word = (t) => (t.pPos <= ALPHA ? "256 TRAINING DIVES BEAT 64" : t.pNeg <= ALPHA ? "256 TRAINING DIVES TRAIL 64" : "256 TRAINING DIVES CANNOT BE TOLD APART FROM 64");
export const q3Word = (t) => (t.pPos <= ALPHA ? "THE 256-DIVE SEARCHES LEAD THE RULE" : t.pNeg <= ALPHA ? "THE 256-DIVE SEARCHES ARE BELOW THE RULE" : "THE 256-DIVE SEARCHES CANNOT BE TOLD APART FROM THE RULE");
const WORD1_NONE = "32 TRAINING DIVES CANNOT BE TOLD APART FROM 16", WORD2_NONE = "256 TRAINING DIVES CANNOT BE TOLD APART FROM 64";

// ---- the checks ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whether `small`'s dives are the first dives of `big`'s, kind by kind and in order (both lists of "kind:seed"). */
const nestedIn = (small, big) => ["far", "both"].every((k) => { const s = small.filter((x) => x.startsWith(k + ":")), b = big.filter((x) => x.startsWith(k + ":")); return s.length <= b.length && J(s) === J(b.slice(0, s.length)); });
/** The checks, in order: [{ name, ok, text }]. ctx = { b32, b256, b64, fb, old } each { recs, rows, files } where files is { id: audit | null } (and, for the gate, `trainSets` { b32, b256 } and `sets` to stand in for the training sets and the survey task's sets); `smoke` relaxes BLOCKS, DISJOINT and TRAIN (and says so). */
export function checksOf(ctx, { smoke = false } = {}) {
    const rows = [], { b32, b256, b64, fb, old } = ctx, bad = [], want = idsOf(), f0 = fb.rows[0], o0 = old.rows[0], newArms = [["b32", b32], ["b256", b256]];
    for (const [n, a] of newArms) for (const f of TC.checksOf(a.recs, TC.ARMS[n])) bad.push(`${NEW[n].label}: ${f}`);
    for (const f of TS.checksOf(b64.recs)) bad.push(`B64: ${f}`);
    for (const f of TM.checksOf(fb.recs, "far-both")) bad.push(`FB16: ${f}`);
    const ts = ctx.trainSets || {}, t16 = TM.trainSetOf("far-both"), t32 = ts.b32 || TC.trainSetOf(TC.ARMS.b32), t64 = ts.b64 || TS.trainSetOf(), t256 = ts.b256 || TC.trainSetOf(TC.ARMS.b256), idOf = (set) => set.map((s) => `${s.kind}:${s.seed}`);
    if (!(nestedIn(idOf(t16), idOf(t32)) && nestedIn(idOf(t32), idOf(t64)) && nestedIn(idOf(t64), idOf(t256)))) bad.push("the training sets are not nested (FB16's 16 inside B32's 32 inside B64's 64 inside B256's 256, the first dives of each kind in order)");
    if (t16.length !== 16 || t32.length !== 32 || t64.length !== 64 || t256.length !== 256) bad.push(`the training sets have ${t16.length}, ${t32.length}, ${t64.length} and ${t256.length} dives, not 16, 32, 64 and 256`);
    for (const [name, a] of [["B32", b32], ["B256", b256], ["B64", b64]]) if (a.rows.length && f0 && a.rows.some((r) => r.start.toFixed(9) !== f0.start.toFixed(9) || r.startPool !== f0.startPool)) bad.push(`${name}: the searches do not start from FB16's held-out and pool start`);
    if (o0 && f0 && (f0.start.toFixed(9) !== o0.start.toFixed(9) || f0.startPool !== o0.startPool)) bad.push("FB16: the searches do not start from the old start");
    if (J(old.rows.map((r) => r.id)) !== J(want)) bad.push(`OLD: the ledger gives ${old.rows.length} searches (${old.rows.length ? old.rows.map((r) => r.id).join(",") : "none"}), not ${want[0]} to ${want[want.length - 1]} in order`);
    rows.push({ name: "SPECS", ok: bad.length === 0, text: bad.length ? bad.join("; ") : "the B32 and B256 ledgers hold plain:4 to 19 once each, the seed of index k 96520 + k, the registered recipe and FB16's start, each record marked with its arm, its two training-seed ranges and its number of dives; the B64 and FB16 ledgers are their own; the four training sets (16, 32, 64, 256) are nested; the old ledger holds plain:4 to 19" });
    const eb = [], haveOf = (files) => Object.keys(files).filter((id) => files[id]);
    for (const [n, a] of newArms) { const el = a.rows.filter((r) => r.eligible).map((r) => r.id), have = haveOf(a.files), missing = el.filter((id) => !a.files[id]), extra = have.filter((id) => !el.includes(id)); if (missing.length) eb.push(`${NEW[n].label}: no flight for ${missing.join(", ")}`); if (extra.length) eb.push(`${NEW[n].label}: a flight for the ineligible ${extra.join(", ")}`); }
    for (const [name, c, reg] of [["B64", b64, B64_ELIGIBLE], ["FB16", fb, FB_ELIGIBLE], ["OLD", old, PM.OLD_ELIGIBLE]]) { const el = c.rows.filter((r) => r.eligible).map((r) => r.id), missing = reg.filter((id) => !c.files[id]); if (J(el) !== J(reg)) eb.push(`${name}: the eligible searches are ${el.join(",")}, not the registered ${reg.length} (${reg.join(",")})`); if (missing.length) eb.push(`${name}: no flight for ${missing.join(", ")}`); }
    rows.push({ name: "ELIGIBLE", ok: eb.length === 0, text: eb.length ? eb.join("; ") : `B32 ${b32.rows.filter((r) => r.eligible).length} of ${b32.rows.length} and B256 ${b256.rows.filter((r) => r.eligible).length} of ${b256.rows.length} new searches are eligible and each has its flight, none else; B64's eligible are the registered fourteen, FB16's the registered twelve and the old eligible the registered nine, each with its flight` });
    const files = [], rowOf = (c, id) => c.rows.find((r) => r.id === id) || {};
    for (const [n, a] of newArms) for (const r of a.rows.filter((x) => x.eligible && a.files[x.id])) files.push({ name: `${NEW[n].label} ${r.id}`, audit: a.files[r.id], ids: [r.id], digests: { [r.id]: r.digest }, block: blockOf(n, slotOf(r.id)) });
    for (const id of B64_ELIGIBLE) if (b64.files[id]) files.push({ name: `B64 ${id}`, audit: b64.files[id], ids: [id], digests: { [id]: rowOf(b64, id).digest }, block: PS.blockOf(PS.slotOf(id)) });
    for (const id of FB_ELIGIBLE) if (fb.files[id]) files.push({ name: `FB16 ${id}`, audit: fb.files[id], ids: [id], digests: { [id]: rowOf(fb, id).digest }, block: PM.blockOf(PM.slotOf("far-both", id)) });
    for (const id of PM.OLD_ELIGIBLE) if (old.files[id]) files.push({ name: `OLD ${id}`, audit: old.files[id], ids: [id], digests: { [id]: rowOf(old, id).digest }, block: PM.oldBlockOf(id) });
    const ab = files.filter((f) => J(Object.keys(f.audit.arms).sort()) !== J([RULE, ...f.ids].sort())).map((f) => f.name);
    rows.push({ name: "ARMS", ok: ab.length === 0, text: ab.length ? `${ab.join(", ")}: the arms are not the rule and the named search once each` : `each of the ${files.length} files holds the rule and its one search` });
    const wb = files.flatMap((f) => f.ids.filter((id) => f.audit.arms[id] && f.audit.arms[id].digest !== f.digests[id]).map(() => f.name));
    rows.push({ name: "WEIGHTS", ok: wb.length === 0, text: wb.length ? `${wb.join(", ")} flew other weights than their ledger line` : "every flight flew the weights of its ledger line (by digest)" });
    const bb = files.filter((f) => !sameBlock(f.audit.arms[RULE], f.block)).map((f) => `${f.name} (${f.audit.arms[RULE] ? `seeds ${f.audit.arms[RULE].range.from} to ${f.audit.arms[RULE].range.to} of ${f.audit.arms[RULE].kinds.join(", ")}` : "no rule"})`);
    rows.push({ name: "BLOCKS", ok: smoke || bb.length === 0, text: bb.length ? (smoke ? `SMOKE, not weighed: ${bb.join("; ")}` : `${bb.join("; ")} did not fly its registered block`) : "every file flew its registered block (a B32 slot's 600 seeds of far, both, deep, plain from 320001, a B256 slot's from 330001, a B64 slot's from 310001, an FB16 slot's from 130001; an old search's 600 seeds of far and both from 70001)" });
    const kb = files.filter((f) => { const r = f.audit.arms[RULE]; if (!r) return true; const want0 = keysOf(r.range, r.kinds); return Object.values(f.audit.arms).some((a) => J(a.runs.map((x) => x.key)) !== J(want0) || J(a.range) !== J(r.range) || J(a.kinds) !== J(r.kinds)); }).map((f) => f.name);
    rows.push({ name: "KEYS", ok: kb.length === 0, text: kb.length ? `${kb.join(", ")}: an arm did not fly the same dives in the same order as the rule` : "in every file the arms flew the same dives in the same order" });
    const sb = files.filter((f) => Object.values(f.audit.arms).some((a) => a.runs.some((r) => !(Number.isFinite(r.score) && r.score >= 0 && r.score <= 1) || !(r.maxStrain === null || Number.isFinite(r.maxStrain))))).map((f) => f.name);
    rows.push({ name: "SCORES", ok: sb.length === 0, text: sb.length ? `${sb.join(", ")}: a score outside [0, 1] or a strain that is not a number` : "every score is a number in [0, 1] and every strain a number or null" });
    const keySets = files.map((f) => ({ name: f.name, keys: new Set(f.audit.arms[RULE] ? f.audit.arms[RULE].runs.map((r) => r.key) : []) })), shared = [];
    for (let i = 0; i < keySets.length; i++) for (let j = i + 1; j < keySets.length; j++) { const n = [...keySets[i].keys].filter((k) => keySets[j].keys.has(k)).length; if (n) shared.push(`${keySets[i].name} and ${keySets[j].name} share ${n} dives`); }
    rows.push({ name: "DISJOINT", ok: smoke || shared.length === 0, text: shared.length ? (smoke ? `SMOKE, not weighed: ${shared.join("; ")}` : shared.join("; ")) : `no dive is in two of the ${files.length} files` });
    const tr = [...new Set([...idOf(t16), ...idOf(t32), ...idOf(t64), ...idOf(t256)])], sets = ctx.sets || setsOf(), hp = [...sets.heldOut, ...sets.pool].map((s) => `${s.kind}:${s.seed}`), onTrain = files.filter((f) => f.audit.arms[RULE] && f.audit.arms[RULE].runs.some((r) => tr.includes(r.key))).map((f) => f.name), inHp = tr.filter((k) => hp.includes(k));
    const tb = [...onTrain.map((n) => `${n} flew a training dive`), ...(inHp.length ? [`${inHp.length} training dives are in the held-out or the pool`] : [])];
    rows.push({ name: "TRAIN", ok: smoke || tb.length === 0, text: tb.length ? (smoke ? `SMOKE, not weighed: ${tb.join("; ")}` : tb.join("; ")) : `none of the ${tr.length} training dives of the four sets is in a flown file, in the held-out or in the pool` });
    return rows;
}

// ---- the report ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x)), sg = (x) => (!Number.isFinite(x) ? String(x) : x.toFixed(4) === "-0.0000" ? "+0.0000" : (x >= 0 ? "+" : "") + x.toFixed(4)), fp = (p) => (p < 0.001 ? p.toExponential(1) : p.toFixed(4));
const sdTxt = (x) => (x.length > 1 ? f4(sdOf(x)) : "n/a"), above = (x) => x.filter((v) => v > TOL).length, tTxt = (a, b) => { const t = welch(a, b); return t === null ? "n/a" : t.toFixed(2); };
const summary = (x) => (x.length ? `mean ${sg(meanOf(x))} (sd ${sdTxt(x)}, ${above(x)} of ${x.length} above 0)` : "no eligible search");
/** THE REPORT: the checks first (a failure is the first line and the verdicts are NOT WEIGHED), the tables, Q1 to Q9, the bottom lines. `opts`: smoke. Returns the lines. */
export function report(ctx, opts = {}) {
    const L = [], smoke = !!opts.smoke, checks = checksOf(ctx, { smoke }), failed = checks.filter((c) => !c.ok), { b32, b256, b64, fb, old } = ctx, elig = (rs) => rs.filter((r) => r.eligible);
    if (failed.length) L.push(`CHECK FAILED -- ${failed.map((c) => c.name).join(", ")}: THE CHECKS FAILED, THE VERDICTS ARE NOT WEIGHED`);
    L.push(`PLAIN SCALE (brain/PLAIN_SCALE_WIP.md): sixteen plain searches trained on 32 far-and-both dives (B32) and sixteen on 256 (B256) against round 14's sixteen trained on 64 (B64), round 13's sixteen trained on 16 (FB16) and round 11's four-kind searches (OLD), each eligible new search flown with the rule on its own 2,400 dives (600 seeds of each of the four kinds): eligible B32 ${elig(b32.rows).length} of ${b32.rows.length}, B256 ${elig(b256.rows).length} of ${b256.rows.length}, B64 ${elig(b64.rows).length} of ${b64.rows.length}, FB16 ${elig(fb.rows).length} of ${fb.rows.length}, OLD ${elig(old.rows).length} of ${old.rows.length}`);
    for (const c of checks) L.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (failed.length) { L.push("BOTTOM LINE: NOT WEIGHED (a check failed)"); return L; }
    const tag = checks.some((c) => c.text.startsWith("SMOKE, not weighed")) ? " [SMOKE: not the registered blocks]" : "";
    const dataOf = (c) => elig(c.rows).map((r) => { const au = c.files[r.id], fbm = leadIn(au, r.id, FAR_BOTH), kind = Object.fromEntries(SURVEY_KINDS.map((k) => [k, leadIn(au, r.id, [k])])); return { row: r, audit: au, fb: fbm, kind, four: meanOf(SURVEY_KINDS.map((k) => kind[k].mean)) }; });
    const d32 = dataOf(b32), d256 = dataOf(b256), d64 = dataOf(b64), dF = dataOf(fb), oldData = elig(old.rows).map((r) => ({ row: r, audit: old.files[r.id], fb: leadIn(old.files[r.id], r.id) }));
    const line = (e, b, extra) => { const p = e.fb; return `  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} ${b}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}${extra}`; };
    const kindTxt = (e) => `  plain ${sg(e.kind.plain.mean)} deep ${sg(e.kind.deep.mean)} far ${sg(e.kind.far.mean)} both ${sg(e.kind.both.mean)}`;
    for (const [n, d] of [["b32", d32], ["b256", d256]]) { L.push(`${NEW[n].label}: the eligible searches: slot and block, the training-line held-out lead (four kinds), the far-and-both lead over the rule (se), dives better / worse / same, then the lead on plain, deep, far, both (600 dives each); CH the arm's champion by the ledger`); for (const e of d) { const bl = blockOf(n, slotOf(e.row.id)); L.push(line(e, `slot ${String(slotOf(e.row.id)).padStart(2)} seeds ${bl.from}-${bl.to}`, kindTxt(e))); } }
    L.push("B64: round 14's fourteen eligible searches (a control, not re-flown), in the same columns");
    for (const e of d64) { const bl = PS.blockOf(PS.slotOf(e.row.id)); L.push(line(e, `seeds ${bl.from}-${bl.to}`, kindTxt(e))); }
    L.push("FB16: round 13's twelve eligible searches (a control, not re-flown), in the same columns");
    for (const e of dF) { const bl = PM.blockOf(PM.slotOf("far-both", e.row.id)); L.push(line(e, `seeds ${bl.from}-${bl.to}`, kindTxt(e))); }
    L.push("OLD: the nine eligible four-kind searches of round 11 on their own far-and-both blocks (not re-flown)");
    for (const e of oldData) { const bl = PM.oldBlockOf(e.row.id); L.push(line(e, `seeds ${bl.from}-${bl.to}`, "")); }
    const x32 = d32.map((e) => e.fb.mean), x256 = d256.map((e) => e.fb.mean), x64 = d64.map((e) => e.fb.mean), xF = dF.map((e) => e.fb.mean), xO = oldData.map((e) => e.fb.mean);
    const q1 = x32.length && xF.length ? permDiff(x32, xF) : null, q2 = x256.length && x64.length ? permDiff(x256, x64) : null, q3 = signFlip(x256);
    L.push(`Q1 (VERDICT 1: 32 TRAINING DIVES AGAINST 16) B32 ${summary(x32)} against FB16 ${summary(xF)}: ${q1 ? `difference ${sg(q1.diff)}, exact permutation over ${q1.splits} splits, p+ ${fp(q1.pPos)} / p- ${fp(q1.pNeg)}: ${q1Word(q1)}` : `no eligible B32 search: ${WORD1_NONE}`}`);
    L.push(`Q2 (VERDICT 2: 256 TRAINING DIVES AGAINST 64) B256 ${summary(x256)} against B64 ${summary(x64)}: ${q2 ? `difference ${sg(q2.diff)}, exact permutation over ${q2.splits} splits, p+ ${fp(q2.pPos)} / p- ${fp(q2.pNeg)}: ${q2Word(q2)}` : `no eligible B256 search: ${WORD2_NONE}`}`);
    L.push(`Q3 (VERDICT 3: B256 AGAINST THE RULE) the ${x256.length} eligible B256 searches, each on its own 1,200 far and both dives: ${summary(x256)}; exact sign-flip over ${q3.assignments} assignments, p+ ${fp(q3.pPos)} / p- ${fp(q3.pNeg)}: ${q3Word(q3)}`);
    L.push("THE THREE VERDICTS ARE EACH TESTED AT 0.05, UNCORRECTED (the registration says so); Q2 and Q3 both use B256's mean.");
    const q4a = x32.length ? signFlip(x32) : null, q4b = x32.length && x64.length ? permDiff(x32, x64) : null;
    L.push(`Q4 (reported, no verdict word) B32 against the rule: ${q4a ? `${summary(x32)}; exact sign-flip over ${q4a.assignments} assignments, p+ ${fp(q4a.pPos)} / p- ${fp(q4a.pNeg)}` : "no eligible B32 search"}`);
    L.push(`Q4 (reported, no verdict word) B32 against B64: ${q4b ? `difference ${sg(q4b.diff)}, exact permutation over ${q4b.splits} splits, p+ ${fp(q4b.pPos)} / p- ${fp(q4b.pNeg)}` : "n/a"}`);
    L.push("Q4 the size curve (reported): the eligible searches' far-and-both leads by number of training dives");
    const curve = [["16", "FB16", xF, fb.rows], ["32", "B32", x32, b32.rows], ["64", "B64", x64, b64.rows], ["256", "B256", x256, b256.rows]];
    for (const [sz, name, x, rs] of curve) L.push(`  ${sz.padStart(3)} dives ${name.padEnd(4)} eligible ${elig(rs).length} of ${rs.length}  ${summary(x)}`);
    const means = curve.map((c) => (c[2].length ? meanOf(c[2]) : NaN)), rising = means.every(Number.isFinite) && means.every((m, i) => i === 0 || m > means[i - 1] + TOL);
    L.push(`  the size curve rises strictly (the means at 16, 32, 64 and 256 dives in that order): ${rising ? "YES" : "NO"}${means.every(Number.isFinite) ? ` (${means.map(sg).join(", ")})` : ""}; OLD (four-kind, 16 dives) ${summary(xO)}`);
    L.push("Q5 by kind (reported): for each arm over its eligible searches the mean lead on each kind (600 dives a search, paired by dive), its sd across the searches, how many are above 0, and the mean of the four kinds; B32 minus FB16 and B256 minus B64 for each");
    const kindX = (d, k) => d.map((e) => (k === "four" ? e.four : e.kind[k].mean)), kn = (k) => (k === "four" ? "mean of four" : k).padEnd(12);
    for (const [name, d] of [["B32", d32], ["B256", d256], ["B64", d64], ["FB16", dF]]) for (const k of [...SURVEY_KINDS, "four"]) L.push(`  ${name.padEnd(4)} ${kn(k)} ${summary(kindX(d, k))}`);
    for (const [name, da, db] of [["B32 minus FB16", d32, dF], ["B256 minus B64", d256, d64]]) for (const k of [...SURVEY_KINDS, "four"]) { const a = kindX(da, k), b = kindX(db, k); L.push(`  ${name} ${kn(k)} ${a.length && b.length ? `${sg(meanOf(a) - meanOf(b))}, Welch t ${tTxt(a, b)}` : "n/a"}`); }
    L.push("Q6 the pool filter (reported): eligible of 16 (B64 14, FB16 12, OLD 9), the searches that are not eligible (not flown) with their pool crash counts and training-line held-out leads, the mean held-out lead of the eligible and of the ineligible");
    for (const [name, rs] of [["B32", b32.rows], ["B256", b256.rows], ["B64", b64.rows], ["FB16", fb.rows], ["OLD", old.rows]]) { const no = rs.filter((r) => !r.eligible), el = elig(rs); L.push(`  ${name.padEnd(4)} eligible ${el.length} of ${rs.length}; not eligible: ${no.length ? no.map((r) => `${r.id} (pool crashed ${r.poolCrashed}, held-out lead ${sg(r.lead)})`).join(", ") : "none"}; mean held-out lead of the eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}, of the ineligible ${no.length ? sg(meanOf(no.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q7 the hull (reported): dives above strain 0.92 and 0.95, crushed and stranded, of the eligible searches' dives of the kind, with the rule's on the same dives (OLD flew far and both only)");
    const hullSum = (entries, kinds) => { const t = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }, rt = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }; for (const e of entries) { const au = cut(e.audit, kinds), h = hullNumbers(au.arms[e.row.id].runs), r = hullNumbers(au.arms[RULE].runs); t.dives += h.dives; t.a92 += h.above[0]; t.a95 += h.above[1]; t.crushed += h.crushed; t.stranded += h.stranded; rt.dives += r.dives; rt.a92 += r.above[0]; rt.a95 += r.above[1]; rt.crushed += r.crushed; rt.stranded += r.stranded; } return { t, rt }; };
    const hullLine = (name, entries, kinds, label) => { const { t, rt } = hullSum(entries, kinds); return `  ${name.padEnd(4)} ${label.padEnd(12)} ${t.a92} of ${t.dives} above 0.92, ${t.a95} above 0.95, crushed ${t.crushed}, stranded ${t.stranded} (the rule: ${rt.a92}, ${rt.a95}, ${rt.crushed}, ${rt.stranded})`; };
    for (const [name, d] of [["B32", d32], ["B256", d256], ["B64", d64], ["FB16", dF]]) { for (const k of SURVEY_KINDS) L.push(hullLine(name, d, [k], k)); L.push(hullLine(name, d, FAR_BOTH, "far and both")); }
    for (const k of FAR_BOTH) L.push(hullLine("OLD", oldData, [k], k)); L.push(hullLine("OLD", oldData, FAR_BOTH, "far and both"));
    L.push("Q8 the training line (reported): over all sixteen searches of the arm the mean gain of the train score over the start's (the start's train score differs with the number of dives, only the gain is compared), how many gained, and the mean held-out lead (four kinds) of the eligible");
    for (const [name, rs] of [["B32", b32.rows], ["B256", b256.rows], ["B64", b64.rows], ["FB16", fb.rows], ["OLD", old.rows]]) { const g = rs.map((r) => r.gain), el = elig(rs); L.push(`  ${name.padEnd(4)} mean gain ${g.length ? sg(meanOf(g)) : "n/a"} over ${g.length} searches, ${g.filter((x) => x > TOL).length} gained; mean held-out lead of the ${el.length} eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q9 the champion by the ledger (reported): eligible, best training-line held-out, ties to the lower k; its far-and-both lead and its rank among the arm's eligible far-and-both leads");
    for (const [name, d, x] of [["B32", d32, x32], ["B256", d256, x256]]) { const c = d.find((e) => e.row.champion); if (!c) L.push(`  ${name} no champion (no eligible search)`); else { const rank = 1 + d.filter((e) => e.fb.mean > c.fb.mean + TOL).length; L.push(`  ${name} champion ${c.row.id}: far-and-both lead ${sg(c.fb.mean)}, rank ${rank} of ${d.length} (the arm's mean eligible lead ${sg(meanOf(x))})`); } }
    L.push(`BOTTOM LINE (32 TRAINING DIVES AGAINST 16): ${q1 ? q1Word(q1) : WORD1_NONE}${tag} (B32 mean ${x32.length ? sg(meanOf(x32)) : "n/a"} over ${x32.length}, FB16 mean ${xF.length ? sg(meanOf(xF)) : "n/a"} over ${xF.length}${q1 ? `, exact permutation p+ ${fp(q1.pPos)} and p- ${fp(q1.pNeg)}` : ""})`);
    L.push(`BOTTOM LINE (256 TRAINING DIVES AGAINST 64): ${q2 ? q2Word(q2) : WORD2_NONE}${tag} (B256 mean ${x256.length ? sg(meanOf(x256)) : "n/a"} over ${x256.length}, B64 mean ${x64.length ? sg(meanOf(x64)) : "n/a"} over ${x64.length}${q2 ? `, exact permutation p+ ${fp(q2.pPos)} and p- ${fp(q2.pNeg)}` : ""})`);
    L.push(`BOTTOM LINE (B256 AGAINST THE RULE): ${q3Word(q3)}${tag} (${x256.length} eligible B256 searches, mean far-and-both lead ${x256.length ? sg(meanOf(x256)) : "n/a"}, exact sign-flip p+ ${fp(q3.pPos)} and p- ${fp(q3.pNeg)})`);
    return L;
}

// ---- plan and the command --------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The commands of the registration for an arm from its ledger's rows: the training, then one flight for each eligible search: [{ kind: "TRAIN" | "NEW", id, text }]. */
export function planOf(arm, rows, ledger = FILES[armKey("planOf", arm)], dir = NEW[armKey("planOf", arm)].dir) {
    const out = [{ kind: "TRAIN", id: arm, text: `node tools/ship/trainPlainScaleCmd.mjs run --arm ${arm} --specs plain:${FIRST}-${LAST} --runs ${TC.RUNS} --out ${ledger} --workers 4` }];
    for (const r of rows.filter((x) => x.eligible)) { const b = blockOf(arm, slotOf(r.id)); out.push({ kind: "NEW", id: `${NEW[arm].label} ${r.id}`, text: `node tools/ship/takeRankingValidityCmd.mjs fly --decision ${ledger} --arms ${RULE},${r.id} --from ${b.from} --to ${b.to} --kinds ${b.kinds.join(",")} --out ${fileOfNew(arm, r.id, dir)} --workers 2` }); }
    return out;
}
/** `report [--smoke] [--b32-ledger f] [--b256-ledger f] [--b64-ledger f] [--fb-ledger f] [--old f] [--b32-dir d] [--b256-dir d] [--b64-dir d] [--fb-dir d] [--old-dir d]` and `plan --arm b32|b256 [--ledger f] [--new-dir d]`. Returns 0, 1 (a refusal) or 2 (a bad argument). `io`: { out, err, readFile, exists }. */
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), readFile = io.readFile || ((f) => fs.readFileSync(path.resolve(ENG, f), "utf8")), exists = io.exists || ((f) => fs.existsSync(path.resolve(ENG, f)));
    const [cmd, ...rest] = argv;
    if (cmd !== "report" && cmd !== "plan") { err(`takePlainScale: the first word must be report or plan, got ${J(cmd)}`); return 2; }
    const known = cmd === "plan" ? { arm: String, ledger: String, "new-dir": String } : { "b32-ledger": String, "b256-ledger": String, "b64-ledger": String, "fb-ledger": String, old: String, "b32-dir": String, "b256-dir": String, "b64-dir": String, "fb-dir": String, "old-dir": String, smoke: Boolean }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) { err(`takePlainScale: unexpected argument ${J(a)}`); return 2; }
        const k = a.slice(2); if (!(k in known)) { err(`takePlainScale: unknown option ${J(a)} (known for ${cmd}: ${Object.keys(known).map((n) => "--" + n).join(", ")})`); return 2; }
        if (known[k] === Boolean) { given[k] = true; continue; }
        const v = rest[++i]; if (v == null || v.startsWith("--")) { err(`takePlainScale: ${a} needs a value`); return 2; } given[k] = v;
    }
    let lines;
    try {
        if (cmd === "plan") {
            if (given.arm === undefined) { err(`takePlainScale: plan needs --arm ${Object.keys(NEW).join("|")}`); return 2; }
            if (!Object.hasOwn(NEW, given.arm)) { err(`takePlainScale: --arm must be one of ${Object.keys(NEW).join(" or ")}, got ${J(given.arm)}`); return 2; }
            const arm = given.arm, ledger = given.ledger || FILES[arm], dir = given["new-dir"] || NEW[arm].dir;
            if (!exists(ledger)) { err(`takePlainScale: the ${NEW[arm].label} ledger ${ledger} is not here`); return 1; }
            for (const p of planOf(arm, rowsOf(readRecords(readFile(ledger))), ledger, dir)) out(`${p.kind} ${p.id}: ${p.text}`);
            return 0;
        }
        const L = { b32: given["b32-ledger"] || FILES.b32, b256: given["b256-ledger"] || FILES.b256, b64: given["b64-ledger"] || FILES.b64, fb: given["fb-ledger"] || FILES.fb, old: given.old || FILES.old };
        const D = { b32: given["b32-dir"] || NEW.b32.dir, b256: given["b256-dir"] || NEW.b256.dir, b64: given["b64-dir"] || FILES.b64Dir, fb: given["fb-dir"] || FILES.fbDir, old: given["old-dir"] || FILES.oldDir };
        const NAMES = { b32: "B32", b256: "B256", b64: "B64", fb: "FB16", old: "old" };
        for (const k of Object.keys(L)) if (!exists(L[k])) { err(`takePlainScale: the ${NAMES[k]} ledger ${L[k]} is not here`); return 1; }
        const ctx = {};
        for (const k of Object.keys(L)) { const recs = readRecords(readFile(L[k])); ctx[k] = { recs, rows: rowsOf(recs), files: {} }; }
        const fileFor = { b32: (id) => fileOfNew("b32", id, D.b32), b256: (id) => fileOfNew("b256", id, D.b256), b64: (id) => PS.fileOfNew(id, D.b64), fb: (id) => PM.fileOfNew("far-both", id, D.fb), old: (id) => PM.fileOfOld(id, D.old) };
        for (const k of Object.keys(L)) for (const r of ctx[k].rows) { const f = fileFor[k](r.id); ctx[k].files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; }
        lines = report(ctx, { smoke: !!given.smoke });
    } catch (e) { err("takePlainScale: " + e.message); return 1; }
    for (const l of lines) out(l);
    return 0;
}
