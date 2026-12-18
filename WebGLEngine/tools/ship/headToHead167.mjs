// WebGLEngine/tools/ship/headToHead167.mjs -- Round H167 (brain/HEAD_TO_HEAD.md): the eight fly rounds H166 left on the port's rule
// (H149, H150, H152, H158-H162) re-run with their own readOn on Brian2's refractory rule (brain/lifShiuWgsl.mjs, rules: "brian2") and graded
// by their own checks and verdictOf, with references from this round's own runs and H166's Brian2-rule base arm. Annotations are H153's
// pin (cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026); the connectome
// and annotations are never committed. The command is headToHead167Cmd.mjs.
import fs from "node:fs";
import * as L from "../../brain/lifShiuPort.mjs";
import * as H149 from "./headToHead149.mjs";
import * as H150 from "./headToHead150.mjs";
import * as H152 from "./headToHead152.mjs";
import * as H158 from "./headToHead158.mjs";
import * as H159 from "./headToHead159.mjs";
import * as H160 from "./headToHead160.mjs";
import * as H161 from "./headToHead161.mjs";
import * as H162 from "./headToHead162.mjs";

export const PARTS = Object.freeze(["149", "150", "152", "158", "159", "160", "161", "162"]);
export const MOD = Object.freeze({ 149: H149, 150: H150, 152: H152, 158: H158, 159: H159, 160: H160, 161: H161, 162: H162 });
/** Which parts a part's references come from (they must be read first). */
export const DEPENDS = Object.freeze({ 152: ["150"], 160: ["159"], 161: ["159", "160"], 162: ["159"] });
export const NEEDS_ANN = Object.freeze(["158", "159", "160", "161", "162"]);
/** The rounds whose row 2 compares an arm with H142's trials (sugar 150 Hz, seeds 0-9): V2. */
export const BASE_ROWS = Object.freeze(["149", "150", "158", "159", "160", "162"]);
/** H150's row 3 (water-only arms equal H147's) has no Brian2-rule reference and is dropped (registered). */
export const DROPPED = Object.freeze({ 150: ["3 "] });
/** The port-rule verdicts, exactly as recorded. */
export const ORIGINAL = Object.freeze({
    149: "SPARSE", 150: "NOT REPRODUCED: not MONOTONE", 152: "RECRUITED INHIBITION", 158: "SYMMETRIC",
    159: "NOT HOLDS: not BILATERAL HOLDS; suppresses: LB3b",
    160: "NOT CARRIES (R does not restore, C not inert); LEFT DOES NOT SUPPRESS; ADDS AT 75",
    161: "FIXED SIDE; DIRECT BRAKE, INDIRECT BRAKE", 162: "SPREAD; K RUNAWAY" });

/** The Brian2-rule active-set step every arm runs on. */
export const step = (net, inp, st, steps, o = {}) => L.stepCpuActive(net, inp, st, steps, { ...o, rules: "brian2" });

/** H166's Brian2-rule base arm (sugar 150 Hz, seeds 0-9), [left MN9, Shiu's MN9] per trial. */
export function h166Base(file = new URL("../../brain/rig-results/head-to-head166-163.json", import.meta.url)) {
    return JSON.parse(fs.readFileSync(file, "utf8")).base.trials;
}

/** Run one part. file(k): the URL or path of part k's record (its dependencies must already be written). */
export function read(part, graph, ann, { file, log = null, smoke = null } = {}) {
    const o = { step, ...(log ? { log } : {}), ...(smoke || {}) };
    switch (part) {
        case "149": return H149.readOn(graph, o);
        case "150": { const { log: _l, ...p } = o; return H150.readOn(graph, p); }
        case "152": return H152.readOn(graph, o);
        case "158": { const { log: _l, ...p } = o; return H158.readOn(graph, ann, p); }
        case "159": { const { log: _l, ...p } = o; return H159.readOn(graph, ann, p); }
        case "160": return H160.readOn(graph, ann, o);
        case "161": return H161.readOn(graph, ann, { ...o, C: H161.references(file("159"), file("160")).C });
        case "162": return H162.readOn(graph, ann, o);
        default: throw new Error("h167: unknown part " + part);
    }
}

/** One part's own checks (references swapped) and verdict. */
export function gradePart(part, rec, { file, base = h166Base() } = {}) {
    let cks, v;
    if (part === "149") cks = H149.checks(rec, { rig: base });
    else if (part === "150") cks = H150.checks(rec, { rig: base });
    else if (part === "152") cks = H152.checks(rec, { ref: H152.h150Reference(file("150")) });
    else if (part === "158") cks = H158.checks(rec, { rig: base });
    else if (part === "159") cks = H159.checks(rec, { rig: base });
    else if (part === "160") cks = H160.checks(rec, { rig: base, ref: H160.h159Reference(file("159")) });
    else if (part === "161") { const ref = H161.references(file("159"), file("160")); cks = H161.checks(rec, { ref }); v = H161.verdictOf(rec, cks.filter((c) => !dropped(part, c)), { ref }); }
    else if (part === "162") cks = H162.checks(rec, { rig: base, veto: H162.h159Veto(file("159")) });
    else throw new Error("h167: unknown part " + part);
    const kept = cks.filter((c) => !dropped(part, c));
    if (!v) v = MOD[part].verdictOf(rec, kept);
    return { checks: cks.map((c) => ({ name: c.name, ok: !!c.ok, dropped: dropped(part, c) })), verdict: v.verdict ?? v };
}
const dropped = (part, c) => (DROPPED[part] || []).some((p) => c.name.startsWith(p));
const kind = (c) => (/^2 /.test(c.name) ? "row2" : /finite/i.test(c.name) ? "finite" : "other");

/** The round's checks over every graded part. */
export function checks(graded) {
    const live = (k) => (graded[k] ? graded[k].checks.filter((c) => !c.dropped) : null);
    const fails = (pred) => PARTS.flatMap((k) => (live(k) ? live(k).filter((c) => pred(k, c) && !c.ok).map((c) => `H${k}: ${c.name.slice(0, 60)}`) : [`H${k}: missing`]));
    const v1 = fails((k, c) => kind(c) === "other" || (kind(c) === "row2" && !BASE_ROWS.includes(k)));
    const v2 = fails((k, c) => kind(c) === "row2" && BASE_ROWS.includes(k));
    const v3 = fails((k, c) => kind(c) === "finite");
    return [
        { name: "V1 every round's own checks pass with this round's references (H150's row 3 dropped)", ok: v1.length === 0, detail: v1.join("; ") },
        { name: "V2 the shared base arm: every round's sugar 150 Hz arm gives H166's Brian2-rule base trials exactly", ok: v2.length === 0, detail: v2.join("; ") },
        { name: "V3 every voltage finite in every round", ok: v3.length === 0, detail: v3.join("; ") },
    ];
}

const clauses = (s) => String(s).split("; ");
export function verdictOf(graded, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const rounds = {};
    for (const k of PARTS) {
        const now = graded[k].verdict, was = ORIGINAL[k], a = clauses(now), b = clauses(was);
        rounds[k] = { now, was, same: now === was, moved: a.filter((x) => !b.includes(x)) };
    }
    return { weighed: true, rounds, verdict: PARTS.map((k) => `H${k} ${rounds[k].same ? "SAME" : "CHANGED"}`).join("; ") };
}

export function report(r) {
    const out = [];
    for (const c of r.checks) out.push(`[h167] ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? " -- " + c.detail : ""}`);
    if (!r.verdict.weighed) { out.push("[h167] VERDICT: NOT WEIGHED"); return out; }
    for (const k of PARTS) { const x = r.verdict.rounds[k]; out.push(`[h167] H${k}: ${x.same ? "SAME" : "CHANGED"} -- ${x.now}${x.same ? "" : `  (was: ${x.was})`}`); }
    return out;
}
