// WebGLEngine/tools/flyDayCourtTryoutFacts.mjs -- stage 13a's try-out in numbers, by code, for what brain/FLY_DAY_DEMO_WIP.md 25.7 says first.
// It reads ONLY a try-out file of tools/flyDayCourtRun.mjs --tryout (the chase's 20 try-out lives, DAY_CHASE.tryout[k], with LIF seeds 1700000001 + 7919 k) and refuses any other: the registered
// file is read once, by tools/flyDayStage13aAgg.mjs. It grades nothing (the rows count the registered 100): it prints each row's fact over the 20, with the reader's own functions (wayOk, netRow,
// chaseSameRow, factsOf, rowsOf's counts), and what 25.3's reported lines give on them.
//   node tools/flyDayCourtTryoutFacts.mjs <try-out json>
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const K = await import("../brain/flyDayCourt.mjs"), C = await import("../brain/flyDayChase.mjs"), AGG = await import("./flyDayStage13aAgg.mjs");
const X = K.COURT, D = C.DAY_CHASE;
if (process.argv.length !== 3) { console.error("usage: node tools/flyDayCourtTryoutFacts.mjs <try-out json>"); process.exit(2); }
const text = fs.readFileSync(process.argv[2], "utf8"), rec = JSON.parse(text), cts = Array.isArray(rec.courtships) ? rec.courtships : [], bad = [];
if (rec.tryout !== true) bad.push("not a try-out file: this tool reads only try-outs");
if (rec.round !== "fly-day-stage13a" || rec.section !== X.registration.section || rec.path !== "node") bad.push("not stage 13a's node run");
if (cts.length !== X.tryouts || cts.some((c, k) => !(c && c.kind === "court" && c.k === k && c.seed === D.tryout[k] && c.lifSeed === X.seeds.tryout + X.seeds.stride * k && c.full === X.full.includes(k))))
    bad.push(`not the ${X.tryouts} try-outs in order on the chase's try-out lives`);
const nAdded = Array.isArray(rec.added) ? rec.added.length : -1;
for (const c of bad.length ? [] : cts) for (const w of K.WAYS) { const o = AGG.wayOk(c[w], w, c.full, nAdded); if (!o.ok) bad.push(`try-out ${c.k}, ${w}: ${o.why.join(", ")}`); }
if (bad.length) { for (const b of bad) console.log(`  REFUSED: ${b}`); process.exit(1); }

const texts = Object.fromEntries(["a", "twoStep", "joOut"].map((k) => [k, fs.readFileSync(path.join(ENG, X.circuits[k].file), "utf8")]));
const net = AGG.netRow(rec, texts), cs = AGG.chaseSameRow(rec), two = JSON.parse(texts.twoStep), F = AGG.factsOf(rec, two);
const { counts: n } = K.rowsOf({ net: net.held, chaseSame: cs.held, courtships: F.courtships });
const quant = (xs) => { const s = [...xs].sort((p, q) => p - q), m = s.length; if (!m) return null; return { lo: s[0], med: m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2, hi: s[m - 1], n: m }; };
const rng = (q, f = (x) => String(x)) => (q ? `${f(q.lo)} to ${f(q.hi)} (median ${f(q.med)}, over ${q.n})` : "none");
const f3 = (x) => (x === null ? "-" : x.toFixed(3)), f4 = (x) => (x === null ? "-" : x.toFixed(4)), f5 = (x) => (x === null ? "-" : x.toFixed(5)), spk = (g) => g.L + g.R + g.none, W = X.ticks / X.windowTicks;
const put = (s) => console.log(s), of = `of ${cts.length}`;
put(`[flyDayCourtTryoutFacts] stage 13a's TRY-OUT (not the registered experiment): ${cts.length} courtships, three ways each, ${rec.seconds} s on ${rec.workers} workers; the file ${text.length} bytes`);
put(`  NET's check on the try-out's networks: ${net.held ? "held" : "missed"}. (a) ${net.a.cells} cells, ${net.a.edges} edges; (b) ${net.b.cells} cells, ${net.b.edges} edges; ${net.added} added; negative edges ${net.negatives.a} and ${net.negatives.b}${net.miss.length ? `; ${net.miss.join("; ")}` : ""}`);
put(`  CHASE-SAME's check on the try-out lives: ${cs.same} ${of} without the song are stage 4a's chase over 800 ticks, her step 0.02 cm throughout${cs.miss.length ? `; ${cs.miss.slice(0, 3).join("; ")}` : ""}`);
put(`  paths broken (equal relay ticks, unequal paths): ${F.broken.length ? F.broken.join(", ") : "none"}`);
put(`  FOLLOW's fact: on (b) he was in front on ${n.inFront} of ${n.scored} scored ticks: ${f4(n.follow)}`);
put(`  HEARD's: on (b) her relay spiked on ${n.heard} ${of}`);
put(`  SLOWS's: on (b) her pooled mean step over ticks ${X.lateFrom} to ${X.ticks - 1}: ${n.slows === null ? "-" : n.slows.toFixed(6)} cm`);
put(`  STAYS's: on (b) neither GF spiked on ${n.stays} ${of}`);
put(`  SINGS's: on (b) he sang on ${n.sung} of ${n.scored} scored ticks: ${f4(n.sings)}`);
put(`  GF-12A's: on (a) a GF spiked on ${n.gf12a} ${of}`);
put(`  TWO-LESS's: the GFs' spikes summed, (b) ${n.gfB} and (a) ${n.gfA}`);
put(`  SAME-PATH's: the relay spiked on the same ticks on (a) and (b) on ${n.samePath} ${of}`);
put(`  SAD109's: on (b) SAD109 (${F.sad109Cells} cell${F.sad109Cells === 1 ? "" : "s"}) spiked on ${n.sad109} ${of}; its spikes a courtship ${rng(quant(F.courtships.map((c) => c.b.sad109)))}`);
put(`  PC1-QUIET's: on (b) no pC1 cell spiked on ${n.pc1Quiet} ${of}`);
const way = (w) => cts.map((c) => c[w]);
for (const w of ["a", "b"]) {
    const earliest = (g) => [g.L, g.R, g.none].filter(Boolean).sort((p, q) => p.step - q.step)[0] || null;
    const ws = way(w), gfFirst = ws.map((x) => earliest(x.first.gf)), rFirst = ws.map((x) => earliest(x.first.relay)), firsts = gfFirst.filter(Boolean);
    put(`  circuit (${w}):`);
    put(`    the GFs' spikes a courtship: ${rng(quant(ws.map((x) => spk(x.groups.gf))))}; left ${rng(quant(ws.map((x) => x.groups.gf.L)))}; right ${rng(quant(ws.map((x) => x.groups.gf.R)))}; none ${rng(quant(ws.map((x) => x.groups.gf.none)))}`);
    put(`    their first spike, on ${firsts.length} courtships: tick ${rng(quant(firsts.map((f) => f.tick)))}; distance ${rng(quant(firsts.map((f) => f.r)), f3)} cm; her bearing of him ${rng(quant(firsts.map((f) => f.eh * 180 / Math.PI)), (x) => x.toFixed(1))} deg; while he sang on ${firsts.filter((f) => f.sings).length}`);
    put(`    the GF's first spike before the relay's (or with no relay spike) on ${ws.filter((_, i) => gfFirst[i] && (!rFirst[i] || gfFirst[i].step < rFirst[i].step)).length} ${of}`);
    put(`    the relay's spikes a courtship: ${rng(quant(ws.map((x) => spk(x.groups.relay))))} (left ${rng(quant(ws.map((x) => x.groups.relay.L)))}; right ${rng(quant(ws.map((x) => x.groups.relay.R)))}); its ticks ${rng(quant(ws.map((x) => x.relay.ticks)))}`);
    put(`    the relay's first spike: tick ${rng(quant(rFirst.filter(Boolean).map((f) => f.tick)))}; distance ${rng(quant(rFirst.filter(Boolean).map((f) => f.r)), f3)} cm`);
    put(`    H at the end: ${rng(quant(ws.map((x) => x.her.H)), f4)}`);
    for (const g of ["a1", "vpn1", "pc1", "dna02"]) put(`    ${g}: spiked on ${ws.filter((x) => spk(x.groups[g]) > 0).length} courtships; ${ws.reduce((s, x) => s + spk(x.groups[g]), 0)} spikes in all`);
    put(`    her mean step in each 10 s, pooled (cm): ${Array.from({ length: W }, (_, i) => f5(ws.reduce((s, x) => s + x.windows[i].stepSum, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
    put(`    his in-front share in each 10 s, pooled: ${Array.from({ length: W }, (_, i) => f3(ws.reduce((s, x) => s + x.windows[i].inFront, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
    put(`    the ticks sung in each 10 s, pooled share: ${Array.from({ length: W }, (_, i) => f3(ws.reduce((s, x) => s + x.windows[i].sung, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
    put(`    the least distance over the scored ticks: ${rng(quant(ws.map((x) => x.scores.least)), f3)} cm; ticks standing ${rng(quant(ws.map((x) => x.scores.stood)))}; his first in-front tick ${rng(quant(ws.map((x) => x.scores.first)))}`);
}
const bw = way("b"), types = new Map(two.inputs.map((x) => [x.bodyId, x.type])), byType = new Map(), cellsBy = new Map();
rec.added.forEach((b, i) => { const t = types.get(b), s = bw.reduce((q, x) => q + x.counts[i], 0); byType.set(t, (byType.get(t) || 0) + s); cellsBy.set(t, (cellsBy.get(t) || 0) + 1); });
put(`  on (b): ${rec.added.filter((b, i) => bw.some((x) => x.counts[i] > 0)).length} of the ${rec.added.length} added cells spiked on some try-out; added cells that spiked, a courtship: ${rng(quant(bw.map((x) => x.counts.filter((c) => c > 0).length)))}`);
put(`    the 20 most active added types (spikes over the ${cts.length}; cells): ${[...byType.entries()].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, 20).map(([t, s]) => `${t} ${s}; ${cellsBy.get(t)}`).join(" | ")}`);
const ow = way("off");
put(`  without the song: his in-front share ${f4(ow.reduce((s, x) => s + x.scores.inFront, 0) / ow.reduce((s, x) => s + x.scores.scored, 0))}; in each 10 s: ${Array.from({ length: W }, (_, i) => f3(ow.reduce((s, x) => s + x.windows[i].inFront, 0) / ow.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}; he was within 1 cm on ${ow.reduce((s, x) => s + x.scores.sungScored, 0)} of ${ow.reduce((s, x) => s + x.scores.scored, 0)} scored ticks`);
const sizes = cts.map((c) => JSON.stringify(c).length), full = cts.filter((c) => c.full).map((c) => JSON.stringify(c).length), part = cts.filter((c) => !c.full).map((c) => JSON.stringify(c).length);
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
put(`  sizes: a courtship kept in full ${full.join(" and ")} bytes; the others ${rng(quant(part))} bytes; so the registered file about ${Math.round((text.length + (X.courtships - X.tryouts) * mean(part)) / 1e5) / 10} MB (computed: this file plus ${X.courtships - X.tryouts} more courtships of the others' mean size, ${Math.round(mean(part))} bytes; ${sizes.length} courtships here)`);
