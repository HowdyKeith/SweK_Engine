// WebGLEngine/tools/ship/takePlainMix.mjs -- UNNUMBERED (the version is chosen at ship time) (the command line is tools/ship/takePlainMixCmd.mjs; the registration is brain/PLAIN_MIX_WIP.md, written and committed BEFORE this file, before any search was trained and before any dive was flown on a new block; the trainer is tools/ship/trainPlainMix.mjs; the gate is tools/ship/takePlainMix-selfcheck.mjs)
//
// DOES THE TRAINING MIX DECIDE WHERE A PLAIN NET'S GAIN GOES? Thirty-two new plain searches (plain:4 to 19, search seeds 96524 to 96539, the recipe of round 11): sixteen trained on the far and both dives of seeds 1 to 8 (FB, 16 dives) and sixteen on the deep and plain dives of seeds 1 to 8 (DP, 16 dives), into two ledgers. Each ELIGIBLE new search (crushed no more pool dives than the start) is flown with the rule on its OWN block of 600 seeds of all four kinds (2,400 dives; slot = (FB 0, DP 16) + index - 4, seeds 130001 + 600 slot to 130600 + 600 slot). OLD is round 11's nine eligible plain:4-19 on their own far-and-both blocks (seeds 70001 + 600 (index - 4)), not retrained and not re-flown.
//   CHECKS (a failure is the first line and the verdicts are NOT WEIGHED): SPECS, ELIGIBLE, ARMS, WEIGHTS, BLOCKS, KEYS, SCORES, DISJOINT.
//   Q1 (VERDICT 1, FB AGAINST THE RULE): the exact sign-flip test of the sum of the eligible FB searches' far-and-both leads: LEADS iff p+ <= 0.05, BELOW iff p- <= 0.05, else CANNOT BE TOLD APART. Q2 (VERDICT 2, FB AGAINST OLD): the exact permutation test of the difference of the means of the eligible FB far-and-both leads and the nine OLD leads: BEATS iff p+ <= 0.05, TRAILS iff p- <= 0.05, else CANNOT BE TOLD APART. Q3 to Q8 REPORTED: the DP arm, by kind, the pool filter, the hull, the training line, the champion.
// A library: no clock, no Math.random; the files are read through the seams `io` gives.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as RV from "./takeRankingValidity.mjs";
import * as B from "../../brain/switchboard.mjs";
import { hullNumbers } from "./takeThirdAudit.mjs";
import { keysOf } from "./takeDecisionCircuit.mjs";
import { readRecords } from "./trainSubCircuits.mjs";
import { signFlip, welch } from "./takePlainFamily.mjs";
import * as TM from "./trainPlainMix.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const ARMS = Object.freeze(["far-both", "deep-plain"]), LABEL = Object.freeze({ "far-both": "FB", "deep-plain": "DP" });
export const SLOT_BASE = Object.freeze({ "far-both": 0, "deep-plain": 16 }), FIRST = TM.FIRST, LAST = TM.LAST, SEED_BASE = 96520;
export const SLOT_FROM = 130001, SLOT_SIZE = 600, FLY_KINDS = Object.freeze(["far", "both", "deep", "plain"]), FAR_BOTH = Object.freeze(["far", "both"]), SURVEY_KINDS = Object.freeze(["plain", "deep", "far", "both"]);
export const OLD_SLOT_FROM = 70001;
export const OLD_ELIGIBLE = Object.freeze(["plain:4", "plain:5", "plain:9", "plain:11", "plain:12", "plain:13", "plain:15", "plain:17", "plain:18"]);
export const FILES = Object.freeze({ old: "brain/plainFamilyTrainingPlain.jsonl", oldDir: "brain/plainFamilyNew", newDir: "brain/plainMixNew" });
export const ALPHA = 0.05, TOL = 1e-12, MAX_N = 40;
const RULE = RV.RULE_ARM, J = JSON.stringify, recipeKey = (r) => J(["runs", "iters", "sigma", "maxK", "pruneBudget"].map((k) => r && r[k]));
/** The ids of the sixteen searches of an arm in order: plain:4 to plain:19. */
export const idsOf = () => Array.from({ length: LAST - FIRST + 1 }, (_, i) => `plain:${FIRST + i}`);
const indexOf = (who, id) => { const m = /^plain:(\d+)$/.exec(id); if (!m) throw new Error(`takePlainMix.${who}: ${J(id)} is not a plain search (plain:${FIRST} to plain:${LAST})`); const k = Number(m[1]); if (k < FIRST || k > LAST) throw new Error(`takePlainMix.${who}: index ${k} is outside ${FIRST} to ${LAST}`); return k; };
/** The slot of a new search: FB 0 to 15, DP 16 to 31. */
export const slotOf = (arm, id) => { if (!Object.prototype.hasOwnProperty.call(SLOT_BASE, arm)) throw new Error(`takePlainMix.slotOf: unknown arm ${J(arm)} (${ARMS.join(", ")})`); return SLOT_BASE[arm] + indexOf("slotOf", id) - FIRST; };
/** The block of a slot: { from, to, kinds }, 600 seeds of all four kinds. */
export const blockOf = (slot) => ({ from: SLOT_FROM + SLOT_SIZE * slot, to: SLOT_FROM + SLOT_SIZE * slot + SLOT_SIZE - 1, kinds: [...FLY_KINDS] });
/** The block of an OLD search (round 11's own block: far and both). */
export const oldBlockOf = (id) => { const k = indexOf("oldBlockOf", id) - FIRST; return { from: OLD_SLOT_FROM + SLOT_SIZE * k, to: OLD_SLOT_FROM + SLOT_SIZE * k + SLOT_SIZE - 1, kinds: [...FAR_BOTH] }; };
/** The file of a new search's flight: <dir>/<arm>/<id with ':' written '-'>.jsonl. */
export const fileOfNew = (arm, id, dir = FILES.newDir) => { slotOf(arm, id); return `${dir}/${arm}/${id.replace(":", "-")}.jsonl`; };
export const fileOfOld = (id, dir = FILES.oldDir) => { indexOf("fileOfOld", id); return `${dir}/${id.replace(":", "-")}.jsonl`; };
const sameBlock = (rule, b) => !!rule && J(rule.range) === J({ from: b.from, to: b.to }) && J(rule.kinds) === J(b.kinds);

// ---- the statistics --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const meanOf = (x) => x.reduce((s, v) => s + v, 0) / x.length;
const sdOf = (x) => { const m = meanOf(x); return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1)); };
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
/** The subset sums of v grouped by subset size: by[s] is the list of the sums of the subsets of s elements. */
const bySize = (v) => { const by = [[0]]; for (const x of v) { by.push([]); for (let s = by.length - 1; s >= 1; s--) by[s] = by[s].concat(by[s - 1].map((t) => t + x)); } return by; };
/** The exact permutation test of the difference of means a minus b: every way of splitting the pooled leads into a group of a.length and one of b.length, counted exactly by splitting the pool into two halves (meet in the middle): { nA, nB, diff, splits, pPos, pNeg } (pPos the share of splits whose difference of means is at least the observed, pNeg at most it, tolerance 1e-12 on the difference of the means). Throws with fewer than one of either or more than 40 in all. */
export function permDiff(a, b) {
    const nA = a.length, nB = b.length, n = nA + nB;
    if (nA < 1 || nB < 1) throw new Error(`takePlainMix.permDiff: the groups have ${nA} and ${nB} leads (each needs at least one)`);
    if (n > MAX_N) throw new Error(`takePlainMix.permDiff: ${n} leads (the exact test takes at most ${MAX_N})`);
    const pool = [...a, ...b], obs = a.reduce((s, x) => s + x, 0), tol = TOL / (1 / nA + 1 / nB), h = n >> 1;
    const L = bySize(pool.slice(0, h)), R = bySize(pool.slice(h)).map((s) => s.slice().sort((p, q) => p - q));
    const lower = (s, v) => { let lo = 0, hi = s.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (s[mid] < v) lo = mid + 1; else hi = mid; } return lo; };
    const upper = (s, v) => { let lo = 0, hi = s.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (s[mid] <= v) lo = mid + 1; else hi = mid; } return lo; };
    let ge = 0, le = 0;
    for (let i = 0; i < L.length; i++) { const j = nA - i; if (j < 0 || j >= R.length) continue; for (const t of L[i]) { ge += R[j].length - lower(R[j], obs - tol - t); le += upper(R[j], obs + tol - t); } }
    const total = binom(n, nA);
    return { nA, nB, diff: meanOf(a) - meanOf(b), splits: total, pPos: ge / total, pNeg: le / total };
}
export const q1Word = (t) => (t.pPos <= ALPHA ? "THE FAR-AND-BOTH MIX LEADS THE RULE" : t.pNeg <= ALPHA ? "THE FAR-AND-BOTH MIX IS BELOW THE RULE" : "THE FAR-AND-BOTH MIX CANNOT BE TOLD APART FROM THE RULE");
export const q2Word = (t) => (t.pPos <= ALPHA ? "THE FAR-AND-BOTH MIX BEATS THE FOUR-KIND MIX" : t.pNeg <= ALPHA ? "THE FAR-AND-BOTH MIX TRAILS THE FOUR-KIND MIX" : "THE FAR-AND-BOTH MIX CANNOT BE TOLD APART FROM THE FOUR-KIND MIX");
const readsWord = (t) => (t.pPos <= ALPHA ? "BEATS" : t.pNeg <= ALPHA ? "TRAILS" : "CANNOT BE TOLD APART");

// ---- the cuts ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const keepKinds = (kinds) => (key) => kinds.some((k) => key.startsWith(k + ":"));
/** An audit with only the dives of the named kinds, in every arm. */
export const cut = (audit, kinds) => { const keep = keepKinds(kinds); return { arms: Object.fromEntries(Object.entries(audit.arms).map(([id, a]) => [id, { ...a, runs: a.runs.filter((r) => keep(r.key)) }])) }; };
/** The paired lead of arm `id` over the rule in an audit (optionally cut to kinds): { n, mean, se, better, worse, same, badA, badB }. */
export const leadIn = (audit, id, kinds = null) => { const au = kinds ? cut(audit, kinds) : audit; return B.paired(au.arms[id].runs, au.arms[RULE].runs); };
/** The searches' rows of one ledger's records: the validity module's rows (id, family, index, seed, heldOut, start, lead, poolCrashed, startPool, eligible, champion, digest, weights, recipe) with the training gain: `gain` = trainScore minus the start's train score. */
export function rowsOf(records) {
    return RV.searchesOf(records, []).map((r) => { const rec = records.find((x) => x.spec === r.id); return { ...r, gain: rec.trainScore - rec.start.train }; });
}

// ---- the checks ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The checks, in order: [{ name, ok, text }]. ctx = { arms: { "far-both": { recs, rows, files }, "deep-plain": { ... } }, old: { recs, rows, files } } where files is { id: audit | null }; `smoke` relaxes BLOCKS and DISJOINT (and says so). */
export function checksOf(ctx, { smoke = false } = {}) {
    const rows = [], { arms, old } = ctx, bad = [], want = idsOf(), o0 = old.rows[0];
    for (const arm of ARMS) {
        const a = arms[arm], L = LABEL[arm];
        for (const f of TM.checksOf(a.recs, arm)) bad.push(`${L}: ${f}`);
        if (a.rows.length && o0) {
            if (a.rows.some((r) => r.start.toFixed(9) !== o0.start.toFixed(9) || r.startPool !== o0.startPool)) bad.push(`${L}: the searches do not start from the old start`);
            if (a.rows.some((r) => recipeKey(r.recipe) !== recipeKey(o0.recipe))) bad.push(`${L}: the searches were not trained by the old recipe`);
        }
    }
    if (J(old.rows.map((r) => r.id)) !== J(want)) bad.push(`OLD: the ledger gives ${old.rows.length} searches (${old.rows.length ? old.rows.map((r) => r.id).join(",") : "none"}), not ${want[0]} to ${want[want.length - 1]} in order`);
    rows.push({ name: "SPECS", ok: bad.length === 0, text: bad.length ? bad.join("; ") : "the two new ledgers hold plain:4 to 19 once each, the seed of index k 96520 + k, the old recipe and the old start, each record marked with its arm's mix and its 16-dive train set; the old ledger holds plain:4 to 19" });
    const eb = [], haveOf = (files) => Object.keys(files).filter((id) => files[id]);
    for (const arm of ARMS) {
        const a = arms[arm], L = LABEL[arm], el = a.rows.filter((r) => r.eligible).map((r) => r.id), have = haveOf(a.files), missing = el.filter((id) => !a.files[id]), extra = have.filter((id) => !el.includes(id));
        if (missing.length) eb.push(`${L}: no flight for ${missing.join(", ")}`); if (extra.length) eb.push(`${L}: a flight for the ineligible ${extra.join(", ")}`);
    }
    const oldEl = old.rows.filter((r) => r.eligible).map((r) => r.id), oldMissing = OLD_ELIGIBLE.filter((id) => !old.files[id]);
    if (J(oldEl) !== J(OLD_ELIGIBLE)) eb.push(`OLD: the eligible old searches are ${oldEl.join(",")}, not the registered nine (${OLD_ELIGIBLE.join(",")})`); if (oldMissing.length) eb.push(`OLD: no flight for ${oldMissing.join(", ")}`);
    rows.push({ name: "ELIGIBLE", ok: eb.length === 0, text: eb.length ? eb.join("; ") : `${ARMS.map((arm) => `${LABEL[arm]} ${arms[arm].rows.filter((r) => r.eligible).length} of ${arms[arm].rows.length}`).join(", ")} new searches are eligible and each has its flight, none else; the old eligible are the registered nine, each with its flight` });
    const files = [];
    for (const arm of ARMS) for (const r of arms[arm].rows.filter((x) => x.eligible && arms[arm].files[x.id])) files.push({ name: `${LABEL[arm]} ${r.id}`, audit: arms[arm].files[r.id], ids: [r.id], digests: { [r.id]: r.digest }, block: blockOf(slotOf(arm, r.id)) });
    for (const id of OLD_ELIGIBLE) if (old.files[id]) files.push({ name: `OLD ${id}`, audit: old.files[id], ids: [id], digests: { [id]: (old.rows.find((r) => r.id === id) || {}).digest }, block: oldBlockOf(id) });
    const ab = files.filter((f) => J(Object.keys(f.audit.arms).sort()) !== J([RULE, ...f.ids].sort())).map((f) => f.name);
    rows.push({ name: "ARMS", ok: ab.length === 0, text: ab.length ? `${ab.join(", ")}: the arms are not the rule and the named search once each` : `each of the ${files.length} files holds the rule and its one search` });
    const wb = files.flatMap((f) => f.ids.filter((id) => f.audit.arms[id] && f.audit.arms[id].digest !== f.digests[id]).map(() => f.name));
    rows.push({ name: "WEIGHTS", ok: wb.length === 0, text: wb.length ? `${wb.join(", ")} flew other weights than their ledger line` : "every flight flew the weights of its ledger line (by digest)" });
    const bb = files.filter((f) => !sameBlock(f.audit.arms[RULE], f.block)).map((f) => `${f.name} (${f.audit.arms[RULE] ? `seeds ${f.audit.arms[RULE].range.from} to ${f.audit.arms[RULE].range.to} of ${f.audit.arms[RULE].kinds.join(", ")}` : "no rule"})`);
    rows.push({ name: "BLOCKS", ok: smoke || bb.length === 0, text: bb.length ? (smoke ? `SMOKE, not weighed: ${bb.join("; ")}` : `${bb.join("; ")} did not fly its registered block`) : "every file flew its registered block (a new slot's 600 seeds of far, both, deep, plain from 130001; an old search's 600 seeds of far and both from 70001)" });
    const kb = files.filter((f) => { const r = f.audit.arms[RULE]; if (!r) return true; const want0 = keysOf(r.range, r.kinds); return Object.values(f.audit.arms).some((a) => J(a.runs.map((x) => x.key)) !== J(want0) || J(a.range) !== J(r.range) || J(a.kinds) !== J(r.kinds)); }).map((f) => f.name);
    rows.push({ name: "KEYS", ok: kb.length === 0, text: kb.length ? `${kb.join(", ")}: an arm did not fly the same dives in the same order as the rule` : "in every file the arms flew the same dives in the same order" });
    const sb = files.filter((f) => Object.values(f.audit.arms).some((a) => a.runs.some((r) => !(Number.isFinite(r.score) && r.score >= 0 && r.score <= 1) || !(r.maxStrain === null || Number.isFinite(r.maxStrain))))).map((f) => f.name);
    rows.push({ name: "SCORES", ok: sb.length === 0, text: sb.length ? `${sb.join(", ")}: a score outside [0, 1] or a strain that is not a number` : "every score is a number in [0, 1] and every strain a number or null" });
    const keySets = files.map((f) => ({ name: f.name, keys: new Set(f.audit.arms[RULE] ? f.audit.arms[RULE].runs.map((r) => r.key) : []) })), shared = [];
    for (let i = 0; i < keySets.length; i++) for (let j = i + 1; j < keySets.length; j++) { const n = [...keySets[i].keys].filter((k) => keySets[j].keys.has(k)).length; if (n) shared.push(`${keySets[i].name} and ${keySets[j].name} share ${n} dives`); }
    rows.push({ name: "DISJOINT", ok: smoke || shared.length === 0, text: shared.length ? (smoke ? `SMOKE, not weighed: ${shared.join("; ")}` : shared.join("; ")) : `no dive is in two of the ${files.length} files` });
    return rows;
}

// ---- the report ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const f4 = (x) => (Number.isFinite(x) ? x.toFixed(4) : String(x)), sg = (x) => (!Number.isFinite(x) ? String(x) : x.toFixed(4) === "-0.0000" ? "+0.0000" : (x >= 0 ? "+" : "") + x.toFixed(4)), fp = (p) => (p < 0.001 ? p.toExponential(1) : p.toFixed(4));
const sdTxt = (x) => (x.length > 1 ? f4(sdOf(x)) : "n/a"), above = (x) => x.filter((v) => v > TOL).length, tTxt = (a, b) => { const t = welch(a, b); return t === null ? "n/a" : t.toFixed(2); };
const summary = (x) => (x.length ? `mean ${sg(meanOf(x))} (sd ${sdTxt(x)}, ${above(x)} of ${x.length} above 0)` : "no eligible search");
/** THE REPORT: the checks first (a failure is the first line and the verdicts are NOT WEIGHED), the tables, Q1 to Q8, the bottom lines. `opts`: smoke. Returns the lines. */
export function report(ctx, opts = {}) {
    const L = [], smoke = !!opts.smoke, checks = checksOf(ctx, { smoke }), failed = checks.filter((c) => !c.ok), { arms, old } = ctx, elig = (rs) => rs.filter((r) => r.eligible);
    if (failed.length) L.push(`CHECK FAILED -- ${failed.map((c) => c.name).join(", ")}: THE CHECKS FAILED, THE VERDICTS ARE NOT WEIGHED`);
    L.push(`PLAIN MIX (brain/PLAIN_MIX_WIP.md): sixteen plain searches trained on far-and-both dives (FB) and sixteen on deep-and-plain dives (DP), each eligible one flown with the rule on its own 2,400 dives (600 seeds of each of the four kinds); OLD is round 11's nine eligible four-kind searches on their own 1,200 far-and-both dives: eligible FB ${elig(arms["far-both"].rows).length} of ${arms["far-both"].rows.length}, DP ${elig(arms["deep-plain"].rows).length} of ${arms["deep-plain"].rows.length}, OLD ${elig(old.rows).length} of ${old.rows.length}`);
    for (const c of checks) L.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (failed.length) { L.push("BOTTOM LINE: NOT WEIGHED (a check failed)"); return L; }
    const tag = checks.some((c) => c.text.startsWith("SMOKE, not weighed")) ? " [SMOKE: not the registered blocks]" : "";
    const data = {};
    for (const arm of ARMS) data[arm] = elig(arms[arm].rows).map((r) => { const au = arms[arm].files[r.id], fb = leadIn(au, r.id, FAR_BOTH), kind = Object.fromEntries(SURVEY_KINDS.map((k) => [k, leadIn(au, r.id, [k])])); return { row: r, audit: au, fb, kind, four: meanOf(SURVEY_KINDS.map((k) => kind[k].mean)) }; });
    const oldData = elig(old.rows).map((r) => ({ row: r, audit: old.files[r.id], fb: leadIn(old.files[r.id], r.id) }));
    for (const arm of ARMS) {
        L.push(`${LABEL[arm]}: the eligible searches: slot and block, the training-line held-out lead (four kinds), the far-and-both lead over the rule (se), dives better / worse / same, then the lead on plain, deep, far, both (600 dives each); CH the arm's champion by the ledger`);
        for (const e of data[arm]) { const b = blockOf(slotOf(arm, e.row.id)), p = e.fb; L.push(`  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} slot ${String(slotOf(arm, e.row.id)).padStart(2)} seeds ${b.from}-${b.to}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}  plain ${sg(e.kind.plain.mean)} deep ${sg(e.kind.deep.mean)} far ${sg(e.kind.far.mean)} both ${sg(e.kind.both.mean)}`); }
    }
    L.push("OLD: the nine eligible four-kind searches of round 11 on their own far-and-both blocks (not re-flown)");
    for (const e of oldData) { const b = oldBlockOf(e.row.id), p = e.fb; L.push(`  ${e.row.id.padEnd(9)} ${e.row.champion ? "CH" : "  "} seeds ${b.from}-${b.to}  held-out lead ${sg(e.row.lead)}  far-and-both ${sg(p.mean)} (se ${f4(p.se)})  ${p.better} / ${p.worse} / ${p.same}`); }
    const fbX = data["far-both"].map((e) => e.fb.mean), dpX = data["deep-plain"].map((e) => e.fb.mean), oldX = oldData.map((e) => e.fb.mean);
    const q1 = signFlip(fbX), q2 = fbX.length ? permDiff(fbX, oldX) : null;
    L.push(`Q1 (VERDICT 1: THE FAR-AND-BOTH MIX AGAINST THE RULE) the ${fbX.length} eligible FB searches, each on its own 1,200 far and both dives: ${summary(fbX)}; exact sign-flip over ${q1.assignments} assignments, p+ ${fp(q1.pPos)} / p- ${fp(q1.pNeg)}: ${q1Word(q1)}`);
    L.push(`Q2 (VERDICT 2: THE FAR-AND-BOTH MIX AGAINST THE FOUR-KIND MIX) FB ${summary(fbX)} against OLD ${summary(oldX)}: ${q2 ? `difference ${sg(q2.diff)}, exact permutation over ${q2.splits} splits, p+ ${fp(q2.pPos)} / p- ${fp(q2.pNeg)}: ${q2Word(q2)}` : "no eligible FB search: THE FAR-AND-BOTH MIX CANNOT BE TOLD APART FROM THE FOUR-KIND MIX"}`);
    const q3a = signFlip(dpX), q3b = dpX.length ? permDiff(dpX, oldX) : null, q3c = dpX.length && fbX.length ? permDiff(dpX, fbX) : null;
    L.push("Q3 the DP arm (reported, no verdict): the same readings on its far-and-both leads, and DP against FB");
    L.push(`  DP against the rule: ${dpX.length} eligible searches, ${summary(dpX)}; exact sign-flip over ${q3a.assignments} assignments, p+ ${fp(q3a.pPos)} / p- ${fp(q3a.pNeg)}`);
    L.push(`  DP against OLD: ${q3b ? `difference ${sg(q3b.diff)}, exact permutation over ${q3b.splits} splits, p+ ${fp(q3b.pPos)} / p- ${fp(q3b.pNeg)}: DP ${readsWord(q3b)} OLD` : "no eligible DP search"}`);
    L.push(`  DP against FB: ${q3c ? `difference ${sg(q3c.diff)}, exact permutation over ${q3c.splits} splits, p+ ${fp(q3c.pPos)} / p- ${fp(q3c.pNeg)}: DP ${readsWord(q3c)} FB` : "an arm has no eligible search"}`);
    L.push("Q4 by kind (reported): for each arm over its eligible searches the mean lead on each kind (600 dives a search, paired by dive), its sd across the searches, how many are above 0, and the mean of the four kinds");
    const kindX = (arm, k) => data[arm].map((e) => (k === "four" ? e.four : e.kind[k].mean));
    for (const arm of ARMS) for (const k of [...SURVEY_KINDS, "four"]) L.push(`  ${LABEL[arm]} ${(k === "four" ? "mean of four" : k).padEnd(12)} ${summary(kindX(arm, k))}`);
    for (const k of [...SURVEY_KINDS, "four"]) { const a = kindX("far-both", k), b = kindX("deep-plain", k); L.push(`  FB minus DP ${(k === "four" ? "mean of four" : k).padEnd(12)} ${a.length && b.length ? `${sg(meanOf(a) - meanOf(b))}, Welch t ${tTxt(a, b)}` : "n/a"}`); }
    L.push("Q5 what the pool filter does (reported): eligible of 16 (OLD of 16), the searches that are not eligible (not flown) with their pool crash counts and training-line held-out leads, the mean held-out lead of the eligible and of the ineligible");
    const rowsBy = { "far-both": arms["far-both"].rows, "deep-plain": arms["deep-plain"].rows, old: old.rows };
    for (const [name, rs] of [["FB", rowsBy["far-both"]], ["DP", rowsBy["deep-plain"]], ["OLD", rowsBy.old]]) { const no = rs.filter((r) => !r.eligible), el = elig(rs); L.push(`  ${name.padEnd(3)} eligible ${el.length} of ${rs.length}; not eligible: ${no.length ? no.map((r) => `${r.id} (pool crashed ${r.poolCrashed}, held-out lead ${sg(r.lead)})`).join(", ") : "none"}; mean held-out lead of the eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}, of the ineligible ${no.length ? sg(meanOf(no.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q6 the hull (reported): dives above strain 0.92 and 0.95, crushed and stranded, of the eligible searches' dives of the kind, with the rule's on the same dives (OLD flew far and both only)");
    const hullSum = (entries, kinds) => { const t = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }, rt = { dives: 0, a92: 0, a95: 0, crushed: 0, stranded: 0 }; for (const e of entries) { const au = cut(e.audit, kinds), h = hullNumbers(au.arms[e.row.id].runs), r = hullNumbers(au.arms[RULE].runs); t.dives += h.dives; t.a92 += h.above[0]; t.a95 += h.above[1]; t.crushed += h.crushed; t.stranded += h.stranded; rt.dives += r.dives; rt.a92 += r.above[0]; rt.a95 += r.above[1]; rt.crushed += r.crushed; rt.stranded += r.stranded; } return { t, rt }; };
    const hullLine = (name, entries, kinds, label) => { const { t, rt } = hullSum(entries, kinds); return `  ${name.padEnd(3)} ${label.padEnd(12)} ${t.a92} of ${t.dives} above 0.92, ${t.a95} above 0.95, crushed ${t.crushed}, stranded ${t.stranded} (the rule: ${rt.a92}, ${rt.a95}, ${rt.crushed}, ${rt.stranded})`; };
    for (const [name, arm] of [["FB", "far-both"], ["DP", "deep-plain"]]) { for (const k of SURVEY_KINDS) L.push(hullLine(name, data[arm], [k], k)); L.push(hullLine(name, data[arm], FAR_BOTH, "far and both")); }
    for (const k of FAR_BOTH) L.push(hullLine("OLD", oldData, [k], k)); L.push(hullLine("OLD", oldData, FAR_BOTH, "far and both"));
    L.push("Q7 the training line (reported): over all sixteen searches of the arm the mean gain of the train score over the start's (the start's train score differs between the arms' sets, only the gain is compared), how many gained, and the mean held-out lead (four kinds) of the eligible");
    for (const [name, rs] of [["FB", rowsBy["far-both"]], ["DP", rowsBy["deep-plain"]], ["OLD", rowsBy.old]]) { const g = rs.map((r) => r.gain), el = elig(rs); L.push(`  ${name.padEnd(3)} mean gain ${g.length ? sg(meanOf(g)) : "n/a"} over ${g.length} searches, ${g.filter((x) => x > TOL).length} gained; mean held-out lead of the ${el.length} eligible ${el.length ? sg(meanOf(el.map((r) => r.lead))) : "n/a"}`); }
    L.push("Q8 the champion by the ledger (reported): eligible, best training-line held-out, ties to the lower k; its far-and-both lead and its rank among the arm's eligible far-and-both leads");
    for (const [name, arm] of [["FB", "far-both"], ["DP", "deep-plain"]]) { const c = data[arm].find((e) => e.row.champion); if (!c) { L.push(`  ${name.padEnd(3)} no champion (no eligible search)`); continue; } const rank = 1 + data[arm].filter((e) => e.fb.mean > c.fb.mean + TOL).length; L.push(`  ${name.padEnd(3)} champion ${c.row.id}: far-and-both lead ${sg(c.fb.mean)}, rank ${rank} of ${data[arm].length} (the arm's mean eligible lead ${sg(meanOf(data[arm].map((e) => e.fb.mean)))})`); }
    L.push(`BOTTOM LINE (FB AGAINST THE RULE): ${q1Word(q1)}${tag} (${fbX.length} eligible FB searches, mean far-and-both lead ${fbX.length ? sg(meanOf(fbX)) : "n/a"}, exact sign-flip p+ ${fp(q1.pPos)} and p- ${fp(q1.pNeg)})`);
    L.push(`BOTTOM LINE (FB AGAINST OLD): ${q2 ? q2Word(q2) : "THE FAR-AND-BOTH MIX CANNOT BE TOLD APART FROM THE FOUR-KIND MIX"}${tag} (FB mean ${fbX.length ? sg(meanOf(fbX)) : "n/a"} over ${fbX.length}, OLD mean ${sg(meanOf(oldX))} over ${oldX.length}${q2 ? `, exact permutation p+ ${fp(q2.pPos)} and p- ${fp(q2.pNeg)}` : ""})`);
    return L;
}

// ---- plan and the command --------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The commands of the registration from the ledgers' rows ({ "far-both": rows, "deep-plain": rows }): the two trainings, then one flight for each eligible new search (FB first): [{ kind: "TRAIN" | "NEW", id, text }]. */
export function planOf(rowsByArm, ledgers = Object.fromEntries(ARMS.map((a) => [a, TM.MIXES[a].out])), dir = FILES.newDir) {
    const out = ARMS.map((arm) => ({ kind: "TRAIN", id: arm, text: `node tools/ship/trainPlainMixCmd.mjs run --mix ${arm} --specs plain:${FIRST}-${LAST} --runs ${TM.RUNS} --out ${ledgers[arm]} --workers 4` }));
    for (const arm of ARMS) for (const r of (rowsByArm[arm] || []).filter((x) => x.eligible)) { const b = blockOf(slotOf(arm, r.id)); out.push({ kind: "NEW", id: `${LABEL[arm]} ${r.id}`, text: `node tools/ship/takeRankingValidityCmd.mjs fly --decision ${ledgers[arm]} --arms ${RULE},${r.id} --from ${b.from} --to ${b.to} --kinds ${b.kinds.join(",")} --out ${fileOfNew(arm, r.id, dir)} --workers 2` }); }
    return out;
}
/** `report [--smoke] [--ledger-fb f] [--ledger-dp f] [--old f] [--old-dir d] [--new-dir d]` and `plan [--ledger-fb f] [--ledger-dp f] [--new-dir d]`. Returns 0, 1 (a refusal) or 2 (a bad argument). `io`: { out, err, readFile, exists }. */
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), readFile = io.readFile || ((f) => fs.readFileSync(path.resolve(ENG, f), "utf8")), exists = io.exists || ((f) => fs.existsSync(path.resolve(ENG, f)));
    const [cmd, ...rest] = argv;
    if (cmd !== "report" && cmd !== "plan") { err(`takePlainMix: the first word must be report or plan, got ${J(cmd)}`); return 2; }
    const known = { "ledger-fb": String, "ledger-dp": String, "new-dir": String, ...(cmd === "report" ? { old: String, "old-dir": String, smoke: Boolean } : {}) }, given = {};
    for (let i = 0; i < rest.length; i++) {
        const a = rest[i]; if (!a.startsWith("--")) { err(`takePlainMix: unexpected argument ${J(a)}`); return 2; }
        const k = a.slice(2); if (!(k in known)) { err(`takePlainMix: unknown option ${J(a)} (known for ${cmd}: ${Object.keys(known).map((n) => "--" + n).join(", ")})`); return 2; }
        if (known[k] === Boolean) { given[k] = true; continue; }
        const v = rest[++i]; if (v == null || v.startsWith("--")) { err(`takePlainMix: ${a} needs a value`); return 2; } given[k] = v;
    }
    const ledgers = { "far-both": given["ledger-fb"] || TM.MIXES["far-both"].out, "deep-plain": given["ledger-dp"] || TM.MIXES["deep-plain"].out }, dir = given["new-dir"] || FILES.newDir, oldF = given.old || FILES.old, oldDir = given["old-dir"] || FILES.oldDir;
    let lines;
    try {
        const rowsByArm = {}, recsByArm = {};
        for (const arm of ARMS) { if (!exists(ledgers[arm])) { err(`takePlainMix: the ${LABEL[arm]} ledger ${ledgers[arm]} is not here`); return 1; } recsByArm[arm] = readRecords(readFile(ledgers[arm])); rowsByArm[arm] = rowsOf(recsByArm[arm]); }
        if (cmd === "plan") { for (const p of planOf(rowsByArm, ledgers, dir)) out(`${p.kind} ${p.id}: ${p.text}`); return 0; }
        if (!exists(oldF)) { err(`takePlainMix: the old ledger ${oldF} is not here`); return 1; }
        const oldRecs = readRecords(readFile(oldF)), oldRows = rowsOf(oldRecs), ctx = { arms: {}, old: { recs: oldRecs, rows: oldRows, files: {} } };
        for (const arm of ARMS) { const files = {}; for (const r of rowsByArm[arm]) { const f = fileOfNew(arm, r.id, dir); files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; } ctx.arms[arm] = { recs: recsByArm[arm], rows: rowsByArm[arm], files }; }
        for (const r of oldRows) { const f = fileOfOld(r.id, oldDir); ctx.old.files[r.id] = exists(f) ? RV.readAudit(readFile(f), [r.id]) : null; }
        lines = report(ctx, { smoke: !!given.smoke });
    } catch (e) { err("takePlainMix: " + e.message); return 1; }
    for (const l of lines) out(l);
    return 0;
}
