// WebGLEngine/brain/lplc2Drives.mjs -- UNNUMBERED (the version is chosen at ship time), GATED (brain/lplc2Drives-selfcheck.mjs)
//
// IS THERE AN INHIBITORY INPUT THAT COULD TELL LPLC2 A DISC HAS APPEARED (brain/FLY_RETINOTOPY_RF_WIP.md Part 207, registered first): LPLC2's optic-lobe inputs of vendor/male-cns/lplc2-drives.json, each put in a class by what feeds it --
// cells that answer a dark spot coming on, or the motion cells T4 and T5 -- and the synapses of the dark-fed ones counted for and against.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";

export const DRIVES207 = Object.freeze({
    dark: Object.freeze(["L2", "L3", "L4", "Tm1", "Tm2", "Tm4", "Tm9", "T2", "T2a", "T3"]), motion: Object.freeze(["T4a", "T4b", "T4c", "T4d", "T5a", "T5b", "T5c", "T5d"]), untyped: "(untyped)", lobe: "ol_intrinsic",
    fed: 0.3, times: 3, who: 0.005, outweighed: 0.5, held: 2, against: Object.freeze(["gaba", "glutamate"]), for: "acetylcholine",
});
/** What was found published of WHO's answer to a dark spot coming on (Part 208): of Li17, no recording was found; two of the likeliest papers could not be opened. */
export const PUBLISHED208 = Object.freeze({ Li17: false });
/** What share of a type's typed input DARK and MOTION give. from: [[type, synapses], ...] */
export function shares207(from, r = DRIVES207) { let all = 0, dark = 0, motion = 0; for (const [t, n] of from) { if (t === r.untyped) continue; all += n; if (r.dark.includes(t)) dark += n; if (r.motion.includes(t)) motion += n; } return all > 0 ? { dark: dark / all, motion: motion / all } : { dark: 0, motion: 0 }; }
export function class207(type, s, r = DRIVES207) { if (r.motion.includes(type)) return "MOTION-FED"; if (r.dark.includes(type) || (s.dark >= r.fed && s.dark >= r.times * s.motion)) return "DARK-FED"; return s.motion >= r.fed ? "MOTION-FED" : "MIXED"; }
/** LPLC2's optic-lobe types with their inputs' table: [{ type, sign, n, share, dark, motion, word }], most synapses first; a type's sign is that of most of its synapses. */
export function types207(t, r = DRIVES207) {
    const by = new Map(); for (const [type, sign, sc, n] of t.inputs) { if (sc !== r.lobe || !(type in t.drives)) continue; const x = by.get(type) ?? { n: 0, signs: {} }; x.n += n; x.signs[sign] = (x.signs[sign] ?? 0) + n; by.set(type, x); }
    return [...by].map(([type, x]) => { const s = shares207(t.drives[type].from, r); return { type, sign: Object.entries(x.signs).sort((a, b) => b[1] - a[1])[0][0], n: x.n, share: x.n / t.synapses, ...s, word: class207(type, s, r) }; }).sort((a, b) => b.n - a.n);
}
/** The inhibitory dark-fed types over the line. */
export const who207 = (types, r = DRIVES207) => types.filter((x) => r.against.includes(x.sign) && x.word === "DARK-FED" && x.share >= r.who);
/** Dark-fed synapses against over dark-fed synapses for, and the word. */
export function balance207(types, r = DRIVES207) {
    const sum = (f) => types.filter((x) => x.word === "DARK-FED" && f(x.sign)).reduce((a, x) => a + x.n, 0), against = sum((s) => r.against.includes(s)), pro = sum((s) => s === r.for), ratio = against / pro;
    return { against, for: pro, ratio, word: ratio < r.outweighed ? "OUTWEIGHED" : ratio > r.held ? "HELD DOWN" : "LEVEL" };
}
/** The reading. known: { type: true when a published recording shows it answering a dark spot coming on }. */
export function verdict207(who, known) { return who.length === 0 ? "NONE" : who.some((x) => known[x.type] === true) ? "A CANDIDATE" : "BY WIRING ONLY"; }
/** The table in lines; known is what Part 208 found published, or null before that. */
export function report207(t, known = null, r = DRIVES207) {
    const p = (x) => (100 * x).toFixed(1), types = types207(t, r), who = who207(types, r), b = balance207(types, r), signs = {}; for (const [, s, , n] of t.inputs) signs[s] = (signs[s] ?? 0) + n;
    const out = [`PART 207: ${t.cells} ${t.target} cells, ${t.synapses} input synapses: ${Object.entries(signs).sort((x, y) => y[1] - x[1]).map(([s, n]) => `${s} ${p(n / t.synapses)} %`).join(", ")}; ${types.length} optic-lobe types`];
    for (const x of types) out.push(`${x.type} (${x.sign}) ${(100 * x.share).toFixed(2)} %: ${x.word}, dark ${p(x.dark)} %, motion ${p(x.motion)} %; from ${t.drives[x.type].from.slice(0, 6).map(([k, n]) => `${k} ${p(n / t.drives[x.type].synapses)}`).join(", ")}`);
    out.push(`WHO: ${who.map((x) => x.type).join(", ") || "NOBODY"}`, `THE BALANCE: ${b.word}: dark-fed synapses against ${b.against}, for ${b.for}, ratio ${b.ratio.toFixed(2)}`); if (known) out.push(`VERDICT: ${verdict207(who, known)}`); return out;
}
