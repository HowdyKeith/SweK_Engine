// WebGLEngine/tools/ship/headToHead93.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/headToHead93Cmd.mjs; the gate is tools/ship/headToHead93-selfcheck.mjs)
//
// ROUND H93 of brain/HEAD_TO_HEAD.md (registered before this file existed): A SECOND AUDIT -- H88'S THIRTEEN ARMS ON 200 FRESH IDS, DOES H88'S READING REPEAT? No search: the arms, the audit, the checks and the eight verdict parts are H88's own functions
// (tools/ship/headToHead88.mjs), flown on ids 109400-109599 in place of H88's 108200-108399. This round adds part I (how many of H88's eight printed parts repeat word for word), the AGAINST H88 line and two check rows, and replaces H88's
// row about the audit's start with one about this audit's.
// Reads and writes nothing itself (the command hands in the weights, the stored results and the file functions).
"use strict";
import * as X88 from "./headToHead88.mjs";

export const IDS = Object.freeze({ from: 109400, to: 109599 }), SECONDS = X88.SECONDS, PRICE = X88.PRICE, EARLIER_AUDIT = 109199, ARM_IDS = X88.ARM_IDS;
/** H88's verdict as printed in its RESULT section (brain/HEAD_TO_HEAD.md), part by part. */
export const H88_PARTS = Object.freeze(["THE CHAMPION BEATS C02", "THE CHAMPION BEATS THE LAW OF PRICE 0.04", "THE CHAMPION BEATS H75'S CHAMPION", "TWINS: 1 AHEAD, 2 BEHIND, 1 TIED", "LOST SUBS IN THE P64 NETWORKS: p64_26011 8, p64_26012 22, p64_26014 1",
    "NETWORKS NOT BEHIND C02: 4 OF 4", "THE CHAMPION'S MEAN POWER IS BELOW H75'S CHAMPION'S: YES", "AT 0.32 THE CHAMPION TIES H75'S CHAMPION, AT 0.16 THE CHAMPION IS BEHIND H61'S CHAMPION"]);
/** H88's printed paired differences of its champion at 0.64: { against: [mean, se] }. */
export const H88_PAIRED = Object.freeze({ c02: Object.freeze([2.2407, 0.0545]), q04: Object.freeze([1.5088, 0.0507]), p32_26014: Object.freeze([0.0343, 0.0124]) });
const J = JSON.stringify;
/** The audit: H88's audit on this round's ids (the arguments are H88's: wip, h27, old = { p16, p32 }, fresh = { nets: H88's four }). */
export const audit = (wip, h27, old, fresh, opts = {}) => X88.audit(wip, h27, old, fresh, { range: IDS, ...opts });
/** H88's eight parts on this audit (H88's verdictOf, split on "; "). */
export const partsOf = (au) => X88.verdictOf(au).split("; ");
/** Part I: how many of the eight parts equal H88's printed ones, and which. */
export function repeatsOf(au) { const p = partsOf(au), same = p.map((t, i) => t === H88_PARTS[i]); return { n: same.filter(Boolean).length, same }; }
/** The registered verdict: H88's eight parts on this audit and part I, joined by "; ". */
export const verdictOf = (au) => [...partsOf(au), `PARTS AS H88 READ THEM: ${repeatsOf(au).n} OF 8`].join("; ");
const disjoint = (a, b) => a.to < b.from || b.to < a.from;
/** The eighteen rows: H88's sixteen (its row about the audit's start replaced by this audit's), the arms are H88's, and the ids are this round's. */
export function checksOf(au) {
    const rows = X88.checksOf(au).map((r) => {
        if (r.name !== "ID SETS DISJOINT, THE AUDIT PAST EVERY EARLIER ONE") return r;
        const ok = [...X88.TRAIN, X88.HELD].every((q) => disjoint(q, au.range)) && au.range.from > EARLIER_AUDIT;
        return { name: r.name, ok, text: `the audit ids do not overlap any train id (26000-26023 and 30000-30047) or the held-out ids 26100-26139, and start after H92's audit (${EARLIER_AUDIT}): ${ok}` };
    });
    const s = au.search, nets = au.fresh && au.fresh.nets;
    const h88 = Array.isArray(s) && s.length === 4 && s.every((r) => r && r.group === "P64" && r.price === 0.64) && Array.isArray(nets) && nets.length === 4 && X88.SEEDS.P64.every((q, i) => { const r = s.find((x) => x.seed === q), k = r && (r.checkpoints || []).find((c) => c.iter === 1800); return !!k && J(Array.from(nets[i])) === J(k.weights); }) && J(Object.keys(au.dark)) === J(ARM_IDS) && J(Object.keys(au.lit)) === J(ARM_IDS);
    rows.push({ name: "THE ARMS ARE H88'S", ok: h88, text: `the thirteen arms are H88's, in H88's order, the four p64 networks the 1800-iteration weights of H88's stored search (price 0.64, group P64): ${h88}` });
    const ids = au.range.from === IDS.from && au.range.to === IDS.to && [...X88.TRAIN, X88.HELD, X88.IDS].every((q) => disjoint(q, au.range));
    rows.push({ name: "THE AUDIT IS THIS ROUND'S", ok: ids, text: `the audit ids are ${IDS.from}-${IDS.to}, disjoint from the train, held-out and H88's audit ids: ${ids}` });
    return rows;
}
const f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4);
/** The AGAINST H88 line: each part here beside H88's, and the champion's paired differences here beside H88's printed ones. */
export function againstLine(au) {
    const p = partsOf(au), c = X88.champArm(au), c75 = X88.champ75(au);
    const parts = p.map((t, i) => `${"ABCDEFGH"[i]} ${t === H88_PARTS[i] ? "SAME" : "DIFFERENT"}: here "${t}", H88 "${H88_PARTS[i]}"`).join("; ");
    const pairs = [["c02", "c02"], ["q04", "q04"], [c75, "p32_26014"]].map(([b, k]) => { const q = X88.penPair(au, c, b, PRICE); return `${c} minus ${b} here ${f4(q.mean)} (se ${q.se.toFixed(4)}) ${q.reading}, H88 ${f4(H88_PAIRED[k][0])} (se ${H88_PAIRED[k][1].toFixed(4)})`; }).join("; ");
    return `AGAINST H88: ${parts}; the champion at 0.64: ${pairs}`;
}
export function report(au) {
    const R = [`ROUND H93: a second audit of H88's thirteen arms (no search; H88's stored networks, H88's flight, H88's readings at 0.64). Audit ids ${au.range.from}-${au.range.to} (${au.range.to - au.range.from + 1}), ${au.seconds} s, dark and lit; read once`];
    const checks = checksOf(au), bad = checks.filter((c) => !c.ok);
    for (const c of checks) R.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (bad.length) { R.push("A CHECK FAILED: the verdict below is NOT WEIGHED.", "BOTTOM LINE: NOT WEIGHED (a check failed)"); return R; }
    const h = X88.report(au), first = h.findIndex((l) => l.startsWith("means "));
    for (const l of h.slice(first)) R.push(l.startsWith("BOTTOM LINE: VERDICT: ") ? l.replace("BOTTOM LINE: VERDICT: ", "BOTTOM LINE: H88'S EIGHT PARTS ON THIS AUDIT: ") : l);
    R.push(`BOTTOM LINE: ${againstLine(au)}`, `BOTTOM LINE: VERDICT: ${verdictOf(au)}`);
    return R;
}
