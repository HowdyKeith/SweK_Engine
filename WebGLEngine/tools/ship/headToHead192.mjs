// WebGLEngine/tools/ship/headToHead192.mjs -- Round H192 (brain/HEAD_TO_HEAD.md): one command buffer for a whole batch of cloth steps, against
// five, and what an empty command buffer costs on the card. The library its command and gate share.
//
// H190's harness runs the arms (its runCell takes an arm table since this round; its own ARMS stay what it recorded). The fourth arm is
// nedoResident's chain.oneBuffer: every step of a batch written into ONE encoder and finished once. The slots stay baked a step at a time inside
// the single buffer -- nothing moves to the card -- so every step must end where ONE's does, bit for bit, and check 3 holds it to that.
"use strict";
import * as H190 from "./headToHead190.mjs";
import { median } from "./headToHead177.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";

export const STEPS = H190.STEPS, BATCH = H190.BATCH, EMPTIES = 300;
export const CHEAPER = 0.8, NO_SLOWER = 1.02, BUSY = 0.8, FIVE = 5, FRAME = H190.FRAME, AHEAD_USED = H190.AHEAD_USED, MIN_PAIR_STEPS = H190.MIN_PAIR_STEPS;
export const CELLS = H190.CELLS, HOST = H190.HOST;
/** H190's three arms and ONEBUF: one command buffer a batch, one submission. */
export const ARMS = Object.freeze({ ONE: null, EACH: Object.freeze({ together: false }), TOGETHER: Object.freeze({ together: true }), ONEBUF: Object.freeze({ together: true, oneBuffer: true }) });
export const AT = Object.freeze(Object.keys(ARMS));
/** The host time this round is about: writing commands, whether on the step's own path or ahead of it. */
/** How many times an arm could have used commands written ahead: once a step, or once a batch when the batch is one buffer. */
export const chances = (a) => (a === "ONEBUF" ? STEPS / BATCH : STEPS);
export const writing = (d) => (d && d.host ? d.host.encode + d.host.ahead : NaN);

/** The cost of a command buffer that does nothing: an encoder, an empty compute pass, finish(). The floor four of these a batch is bounded by. */
export function emptyCost(gpu, { goes = EMPTIES, now = () => performance.now() } = {}) {
    const ms = [];
    for (let i = 0; i < goes; i++) {
        const t = now(), enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
        pass.end(); enc.finish();
        ms.push(now() - t);
    }
    return { goes, ms: median(ms) };
}

/** One cell, every arm, through H190's harness with this round's table. */
export const runCell = (c, resident, opts = {}) => H190.runCell(c, resident, { ...opts, arms: ARMS, at: AT });

const arm = (r, c, a) => (((r.cells || {})[c.key] || {}).arms || {})[a] || {}, pos = (v) => Number.isFinite(v) && v > 0;
export function checks(r) {
    const all = (f) => CELLS.every((c) => AT.every((a) => f(arm(r, c, a), c, a)));
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: all((d) => d.steps === STEPS && d.finite === true && d.pins === true && pos(d.ms) && pos(d.gpu) && d.stamps >= STEPS), what: `every arm took ${STEPS} steps, finite, on its pins, stamped` },
        { id: 3, pass: all((d, c, a) => !ARMS[a] || (d.off === 0 && d.start === 0)), what: "EACH, TOGETHER and ONEBUF end every step where ONE does, bit for bit, and the last start the card formed is the host's word for word" },
        { id: 4, pass: CELLS.every((c) => { const p = arm(r, c, "ONE").pairSteps; return c.pairs === null ? true : c.pairs ? p >= MIN_PAIR_STEPS : p === 0; }), what: `pairs in at least ${MIN_PAIR_STEPS} steps of DRAPE 10 and FOLD 5, none of HANG and TWIST` },
        { id: 5, pass: all((d, c, a) => d.ahead >= AHEAD_USED * chances(a)), what: `commands written ahead used in at least ${100 * AHEAD_USED}% of the chances to use them (a step's, or a batch's under ONEBUF)` },
        { id: 6, pass: CELLS.every((c) => { const o = arm(r, c, "ONEBUF").buffers, t = arm(r, c, "TOGETHER").buffers; return o > 0 && t > 0 && 4 * o <= t; }), what: "ONEBUF recorded at most a quarter of TOGETHER's command buffers, which is the thing being measured" },
        { id: 7, pass: pos((r.empty || {}).ms) && (r.empty || {}).goes === EMPTIES, what: `the empty command buffer was timed ${EMPTIES} times and cost something` },
    ];
}

export const PARTS = Object.freeze(["ONE BUFFER COSTS LESS", "ONE BUFFER IS NO SLOWER", "THE CARD IS KEPT BUSY", "REAL TIME AT THE LAB'S ITERATIONS"]);
export function partsOf(r) {
    const n = (f) => CELLS.filter(f).length;
    const answers = [
        n((c) => writing(arm(r, c, "ONEBUF")) <= CHEAPER * writing(arm(r, c, "TOGETHER"))) >= FIVE,
        CELLS.every((c) => arm(r, c, "ONEBUF").ms <= NO_SLOWER * arm(r, c, "TOGETHER").ms),
        n((c) => arm(r, c, "ONEBUF").busy >= BUSY) >= FIVE,
        CELLS.filter((c) => c.lab).every((c) => arm(r, c, "ONEBUF").ms * BATCH <= FRAME),
    ];
    return Object.fromEntries(PARTS.map((p, i) => [p, answers[i]]));
}
export const verdictOf = (r) => (checks(r).some((c) => !c.pass) ? "NOT WEIGHED" : Object.entries(partsOf(r)).map(([p, a]) => (a ? p : "NOT: " + p)).join("; "));

export function report(r) {
    if (r.notRun) return ["NOT RUN: " + r.notRun];
    const soft = !adapterIsHardware(r.adapter), f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : "-");
    if (soft && !r.smoke) return [`adapter ${r.adapter}: software, measuring nothing (H103's rule)`];
    const out = soft ? [`adapter ${r.adapter}: software -- a rehearsal, the times mean nothing`] : [`adapter ${r.adapter}`, ...checks(r).map((c) => `check ${c.id} ${c.pass ? "ok" : "FAILED"}: ${c.what}`)];
    if (r.empty) out.push(`an empty command buffer: ${f(r.empty.ms, 4)} ms (median of ${r.empty.goes}); four a batch is ${f(4 * r.empty.ms, 3)} ms, the most one buffer a batch can save`);
    for (const c of CELLS) for (const a of AT) {
        const d = arm(r, c, a), tg = arm(r, c, "TOGETHER"); if (!d.steps) continue;
        out.push(`${c.key} ${a}: ${f(d.ms)} ms a step, ${f(d.ms * BATCH, 1)} ms for ${BATCH} (${f(d.ms / tg.ms)} of TOGETHER); pass ${f(d.gpu)} ms, card busy ${f(100 * d.busy, 0)}% | writing ${f(writing(d))} ms (${f(writing(d) / writing(tg))} of TOGETHER) | ` +
                 HOST.map((h) => `${h} ${f(d.host[h])}`).join(", ") + ` | ${d.buffers} buffers, ${d.submissions} submissions, ${d.ahead} ahead` + (ARMS[a] ? `, ${d.off} steps off, ${d.start} start words off` : `, ${d.mostPairs} pairs at most in ${d.pairSteps} steps`));
    }
    return [...out, soft ? "VERDICT: none (a rehearsal)" : "VERDICT: " + verdictOf(r)];
}
