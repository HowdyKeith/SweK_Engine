// WebGLEngine/brain/crabDiag60Agg.mjs -- aggregates stealth Round 60 (brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs.
//   node brain/crabDiag60Agg.mjs -> reads brain/crabDiag60Runs/rv<r/v>_g<g>_q<q>_t<theta>_wc<c>.json (brain/crabThr55.mjs on 247.5:<r/v> g 1 300 q theta wc: alarm sizes of the plain, static and moving ellipses) and prints, per r/v and setting, which thetas are GOOD.
//   GOOD (fixed in the registration): the plain ellipse alarms at contrasts 0.2, 0.4 and 1; the moving stripes at 0.2 are RESTORED (alarm size at or above the plain's, or no alarm); the moving stripes at 0.4 and 1 alarm with a size of at most 1.5 times the plain's.
import fs from "node:fs";
const RVS = [0.35, 0.4, 0.45, 0.5, 0.55, 0.6], SET = [{ g: 30, q: 100, name: "A (g 30, q 100)" }, { g: 100, q: 0, name: "B (g 100, q 0)" }], TH = [0, 0.03, 0.1, 0.3, 1], CS = [0.2, 0.4, 1], good = {};
const f = (v) => (v === null ? "none" : v.toFixed(1));
for (const rv of RVS) { good[rv] = []; for (const s of SET) for (const t of TH) {
    const c = {}; for (const wc of CS) { const j = JSON.parse(fs.readFileSync(`brain/crabDiag60Runs/rv${rv}_g${s.g}_q${s.q}_t${t}_wc${wc}.json`, "utf8")); if (j.thr !== t || j.g !== s.g || j.q !== s.q || j.wc !== wc || j.geo !== `247.5:${rv}` || j.pol !== "on") throw new Error(`crabDiag60Agg: rv${rv} g${s.g} q${s.q} t${t} wc${wc} does not match`); c[wc] = j; }
    const plainOk = CS.every((w) => c[w].none !== null), rest = c[0.2].moving === null || (c[0.2].none !== null && c[0.2].moving >= c[0.2].none), kept = [0.4, 1].every((w) => c[w].none !== null && c[w].moving !== null && c[w].moving <= 1.5 * c[w].none), ok = plainOk && rest && kept;
    console.log(`r/v ${rv} ${s.name} theta ${t}: plain ${CS.map((w) => f(c[w].none)).join("/")} | moving ${CS.map((w) => f(c[w].moving)).join("/")} | static ${CS.map((w) => f(c[w].static)).join("/")} | plainOk ${plainOk} restored ${rest} kept ${kept} => ${ok ? "GOOD" : "-"}`);
    if (ok) good[rv].push(`${s.name.split(" ")[0]}:${t}`); } }
console.log("\nGOOD thetas per r/v: " + RVS.map((rv) => `${rv}: ${good[rv].length ? good[rv].join(" ") : "none"}`).join(" | "));
const has = (rv) => good[rv].length > 0, p1 = has(0.4) && has(0.5), p2 = RVS.filter(has).length >= 3, p3 = has(0.35), p4 = RVS.every((rv) => !good[rv].some((x) => x.endsWith(":0")));
console.log(`P1 (a good theta at r/v 0.4 and 0.5) ${p1} | P2 (a good theta at at least 3 of 6 r/v) ${p2} | P3 (a good theta at 0.35) ${p3} | P4 (no good setting at theta 0 at any r/v) ${p4}`);
console.log(`VERDICT: ${p1 ? "SUPPORTED" : "NOT SUPPORTED"} (needs P1)`);
