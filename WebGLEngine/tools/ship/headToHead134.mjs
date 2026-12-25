// WebGLEngine/tools/ship/headToHead134.mjs -- Round H134 of brain/HEAD_TO_HEAD.md (registered 2026-12-16)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S NETWORK IN FIVE DISPATCHES: physics/learned/nedoWgslFused.mjs (FUSED) against H119's seventeen
// (physics/learned/nedoWgslWide.mjs, WIDE) on the rig's hardware GPU.
//   A  FUSED bit-identical to WIDE on n of 7 (H97's 3 fixtures and the 4 sheets): H119's identity check, unchanged
//   B  ms per call, FUSED against WIDE, at each side
// Opens no device: the command (headToHead134Cmd.mjs) hands the networks in.
// ---------------------------------------------------------------------------------------------------------------
import { identity, identityOn, withinPort, adapterName, sheetInput, adapterIsHardware, SOFTWARE, SIDES } from "./headToHead119.mjs";

export { identity, identityOn, withinPort, adapterName, sheetInput, adapterIsHardware, SOFTWARE, SIDES };
export const REPS = 20, WARMUP = 3, FASTER = 0.9, AT = 21;
export const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** (B) per side: WARMUP untimed calls of each, then REPS interleaved timed calls of WIDE and FUSED, each awaited. */
export async function timingAt(wide, fused, side, reps = REPS, warm = WARMUP, now = () => performance.now()) {
    const t = sheetInput(side), call = (f) => f(t.input, t.pinned, t.graph);
    for (let i = 0; i < warm; i++) { await call(wide); await call(fused); }
    const w = [], f = [];
    for (let i = 0; i < reps; i++) {
        let a = now(); await call(wide); w.push(now() - a);
        a = now(); await call(fused); f.push(now() - a);
    }
    return { side, n: t.n, wide: median(w), fused: median(f), ratio: median(f) / median(w) };
}

export function checks(r, adapter) {
    const c1 = adapterIsHardware(adapter), c2 = r.identity.every((x) => x.finite) && r.timing.every((x) => Number.isFinite(x.wide) && Number.isFinite(x.fused));
    const c3 = r.identity.length === 7 && r.identity.every((x) => x.identical);
    return { c1, c2, c3, weighed: c1 && c2 && c3 };
}
export const verdictOf = (r) => { const t = r.timing.find((x) => x.side === AT); return t && t.fused <= FASTER * t.wide ? "FASTER" : "NOT FASTER"; };

export function report(r) {
    if (!r.identity) return [`ADAPTER ${r.adapter || "none"}`, r.notRun ? `NOT RUN: ${r.notRun}` : "NOT RUN: not a hardware adapter (H103's rule); --allow-software for a smoke"];
    const c = r.checks;
    return [`ADAPTER ${r.adapter}`,
        `IDENTITY FUSED == WIDE on ${r.identity.filter((x) => x.identical).length} of ${r.identity.length}: ${r.identity.map((x) => `${x.case} ${x.identical ? "same" : "DIFFERENT"}`).join(", ")}`,
        ...r.timing.map((x) => `SIDE ${x.side} (${x.n}): WIDE ${x.wide.toFixed(2)} ms, FUSED ${x.fused.toFixed(2)} ms, ratio ${x.ratio.toFixed(3)}`),
        `CHECKS 1 ${c.c1} 2 ${c.c2} 3 ${c.c3}`,
        `VERDICT ${c.weighed ? r.verdict : "NOT WEIGHED (" + r.verdict + " unweighed)"}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
