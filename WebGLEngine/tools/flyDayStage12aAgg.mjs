// WebGLEngine/tools/flyDayStage12aAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEar-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 21.
//
//   node tools/flyDayStage12aAgg.mjs <circuit json> <fetch record json>
//
// THE ONE READER OF STAGE 12a (21.3), committed before the circuit is fetched. The circuit is tools/maleCnsEarExtract.py's (vendor/male-cns/ear-circuit.json), the record tools/flyEarFetch.mjs's
// (brain/flyDay-stage12a.fetch.json); giant-fiber-input-signs.json is read from its place (brain/flyEar.EAR.files.gfSigns), for FETCH's cross-check, and nothing else of it is used.
//   * FETCH (integrity) first: brain/flyEar.fetchCheck. If it misses, nothing else is weighed, and the Brier score is FETCH's term alone.
//   * The weighed rows: RELAY, ESCAPE, B-SPLIT and IPSI (brain/flyEar.rowsOf). The predicted rows: A-SPLIT, NO-FEEDBACK, NO-AB, GF-IPSI, A1 and ZHOU.
//   * THE VERDICT (21.3): SUPPORTED iff FETCH and the four weighed rows hold; NOT SUPPORTED if FETCH holds and any of the four misses; NOT WEIGHED if FETCH misses.
//   * The Brier score of 21.4's forecasts, and what 21.3 reports: each row's numbers on each side, Kim's form (the input shares), how many cells make each connection, the song relay by type, the
//     other JO subgroups onto the song relay and the GF, anything onto DNa02 from these cells, each type's predicted transmitter.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Ear from "../brain/flyEar.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const E = Ear.EAR, B = E.bounds, K = E.kim;
const f3 = (x) => (x === null || !Number.isFinite(x) ? "none" : x.toFixed(3)), pc = (x) => (x === null ? "none" : `${(100 * x).toFixed(1)}%`);
const holds = (x) => (x ? "HOLDS" : "MISSES"), came = (x) => (x ? "CAME" : "DID NOT COME");
const ratio = (a, b) => (b > 0 ? `${(a / b).toFixed(1)} to 1` : a > 0 ? "with none against" : "none against none");
const sideName = { L: "left", R: "right" };

/** The one reading: { lines, verdict, rows, numbers, brier, fetch }. Pure: the three files' contents are given. */
export function readStage12a({ circuitText, record, gfSigns, paths = {} }) {
    const lines = [`[flyDayStage12aAgg] stage 12a (section ${E.registration.section}, as ${E.registration.amendedIn} amends it): ${paths.circuit ?? "the circuit"}, ${paths.record ?? "the record"}, ${paths.gfSigns ?? E.files.gfSigns}`];
    const fetch = Ear.fetchCheck({ circuitText, record, gfSigns });
    lines.push(`FETCH (integrity) ${holds(fetch.held)}`);
    for (const c of fetch.checks) lines.push(`  ${c.held ? "held  " : "MISSED"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    const brierLine = (b) => (b.n === 0 ? "BRIER: none (FETCH missed: nothing is weighed, and FETCH is not forecast, 21.9)"
        : `BRIER over ${b.n} (the ten rows and SUPPORTED; FETCH is not forecast, 21.9): ${b.score.toFixed(4)} (${b.terms.map((t) => `${t.row} ${t.p} -> ${t.o}`).join(", ")})`);
    if (!fetch.held) {
        const brier = Ear.brierOf(false, null, "NOT WEIGHED");
        lines.push("VERDICT: NOT WEIGHED (FETCH missed)", brierLine(brier));
        return { lines, verdict: "NOT WEIGHED", rows: null, numbers: null, brier, fetch };
    }
    const circuit = JSON.parse(circuitText), N = Ear.numbersOf(circuit), G = N.groups, rows = Ear.rowsOf(N), c = N.cells, s = N.bySide;
    const cl = (k, name) => `${name} ${c[k]} (L ${s[k].L}, R ${s[k].R}, none ${s[k].none})`;
    lines.push(`THE CELLS (a JO body's side is its rootSide, any other cell's its somaSide): ${cl("joA", "JO-A")}; ${cl("joB", "JO-B")}; ${cl("joOther", "the other JO")}; ${cl("relay", "the song relay")}; `
        + `${cl("gf", "the GF")}; AMMC-A1 ${c.a1}; vPN1 ${c.vpn1}; pC1 ${c.pc1}; DNa02 ${c.dna02}${G.none.length ? `; in no group ${G.none.length}` : ""}`);
    const pA = (x) => x / c.joA, pB = (x) => x / c.joB;
    lines.push(`RELAY ${holds(rows.RELAY)}: per cell, JO-B onto the song relay ${N.jobRelay} / ${c.joB} = ${f3(pB(N.jobRelay))} against JO-A's ${N.joaRelay} / ${c.joA} = ${f3(pA(N.joaRelay))}, `
        + `${ratio(pB(N.jobRelay), pA(N.joaRelay))} (bound: at least ${B.relay} to 1, and above 0; Kim ${f3(K.jobOntoRelay / K.traced)} against ${f3(K.joaOntoRelay / K.traced)}, ${ratio(K.jobOntoRelay, K.joaOntoRelay)})`);
    lines.push(`ESCAPE ${holds(rows.ESCAPE)}: per cell, JO-A onto the GF ${N.joaGf} / ${c.joA} = ${f3(pA(N.joaGf))} against JO-B's ${N.jobGf} / ${c.joB} = ${f3(pB(N.jobGf))}, `
        + `${ratio(pA(N.joaGf), pB(N.jobGf))} (bound: at least ${B.escape} to 1, and above 0; Kim ${f3(K.joaOntoGf / K.traced)} against ${f3(K.jobOntoGf / K.traced)}, ${(K.joaOntoGf / K.jobOntoGf).toFixed(2)} to 1)`);
    lines.push(`B-SPLIT ${holds(rows["B-SPLIT"])}: JO-B onto the song relay ${N.jobRelay} against onto the GF ${N.jobGf} (bound: the relay's at least the GF's, and above 0; Kim ${K.jobOntoRelay} against ${K.jobOntoGf})`);
    const ip = (x) => `${x.own} of ${x.own + x.cross} (${pc(Ear.shareOf(x.own, x.cross))})`;
    lines.push(`IPSI ${holds(rows.IPSI)}: the song relay's synapses from JO-A and JO-B cells with a side that come from its own side: left ${ip(N.ipsi.L)}, right ${ip(N.ipsi.R)} (bound: at least ${pc(B.ipsi)} on both sides; a side with none misses)`);
    lines.push(`A-SPLIT (predicted) ${came(rows["A-SPLIT"])}: JO-A onto the GF ${N.joaGf} against onto the song relay ${N.joaRelay} (predicted: the GF's at least ${B.aSplit} x the relay's; Kim ${K.joaOntoGf} against ${K.joaOntoRelay})`);
    lines.push(`NO-FEEDBACK (predicted) ${came(rows["NO-FEEDBACK"])}: the song relay and the GF onto JO-A and JO-B ${N.feedback} (predicted: at most ${B.feedbackMax}; Kim none)`);
    lines.push(`NO-AB (predicted) ${came(rows["NO-AB"])}: JO-A onto JO-B ${N.ab.aOntoB}, JO-B onto JO-A ${N.ab.bOntoA}, ${N.ab.sum} in all (predicted: at most ${B.abMax}; Kim none)`);
    lines.push(`GF-IPSI (predicted) ${came(rows["GF-IPSI"])}: ${N.gfIpsi.map((g) => `the GF ${g.bodyId} (${g.side ?? "no side"}) ${g.side === null ? "none" : ip(g)}`).join("; ")} (predicted: at least ${pc(B.gfIpsi)} from its own side for both)`);
    lines.push(`A1 (predicted) ${came(rows.A1)}: AMMC-A1's synapses from JO-A and JO-B that come from JO-A ${N.a1.joa} of ${N.a1.joa + N.a1.job} (${pc(Ear.shareOf(N.a1.joa, N.a1.job))}) (predicted: at least ${pc(B.a1)}, the input above 0)`);
    lines.push(`ZHOU (predicted) ${came(rows.ZHOU)}: the song relay onto vPN1 ${N.zhou.relayVpn1}, vPN1 onto pC1 ${N.zhou.vpn1Pc1} (predicted: at least ${B.zhou} each)`);
    const verdict = Ear.verdictOf(true, rows), brier = Ear.brierOf(true, rows, verdict);
    lines.push(`VERDICT: ${verdict}`, brierLine(brier));

    lines.push("REPORTED:");
    const S = (a, b) => Ear.synOf(circuit.edges, a, b), M = (a, b) => Ear.makersOf(circuit.edges, a, b), on = (ids, sd) => ids.filter((b) => G.side.get(b) === sd);
    for (const sd of Ear.SIDES) {
        const a = on(G.joA, sd), b = on(G.joB, sd), r = on(G.relay, sd), g = on(G.gf, sd), per = (x, n) => (n > 0 ? f3(x / n) : "none");
        const ar = S(a, r), br = S(b, r), ag = S(a, g), bg = S(b, g);
        lines.push(`  the ${sideName[sd]} side, its JO cells onto its own side's (JO-A ${a.length}, JO-B ${b.length}, the relay ${r.length}, the GF ${g.length}): JO-B onto the relay ${br} (${per(br, b.length)} a cell), `
            + `JO-A ${ar} (${per(ar, a.length)}); JO-A onto the GF ${ag} (${per(ag, a.length)}), JO-B ${bg} (${per(bg, b.length)}); RELAY's rule ${a.length && b.length && br > 0 && br * a.length >= B.relay * ar * b.length ? "would hold" : "would miss"}, `
            + `ESCAPE's ${a.length && b.length && ag > 0 && ag * b.length >= B.escape * bg * a.length ? "would hold" : "would miss"}, B-SPLIT's ${br > 0 && br >= bg ? "would hold" : "would miss"} (reported)`);
    }
    lines.push(`  Kim's form, the input shares: JO-B's share of the song relay's JO-A + JO-B input ${pc(Ear.shareOf(N.jobRelay, N.joaRelay))} (Kim ${pc(K.jobOntoRelay / (K.jobOntoRelay + K.joaOntoRelay))}); `
        + `JO-A's share of the GF's ${pc(Ear.shareOf(N.joaGf, N.jobGf))} (Kim ${pc(K.joaOntoGf / (K.joaOntoGf + K.jobOntoGf))})`);
    lines.push(`  the cells that make each connection: JO-A onto the relay ${M(G.joA, G.relay)} of ${c.joA} (Kim ${K.makers.joaRelay} of ${K.traced}), JO-B onto the relay ${M(G.joB, G.relay)} of ${c.joB} `
        + `(Kim ${K.makers.jobRelay} of ${K.traced}), JO-A onto the GF ${M(G.joA, G.gf)} of ${c.joA} (Kim ${K.makers.joaGf}), JO-B onto the GF ${M(G.joB, G.gf)} of ${c.joB} (Kim ${K.makers.jobGf})`);
    const byType = (ids) => { const m = new Map(); for (const b of ids) { const t = G.type.get(b); if (!m.has(t)) m.set(t, []); m.get(t).push(b); } return [...m.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)); };
    lines.push(`  the song relay by type (cells, sides; JO-A and JO-B synapses onto it): ${byType(G.relay).map(([t, ids]) => `${t} ${ids.length} (L ${on(ids, "L").length}, R ${on(ids, "R").length}): JO-A ${S(G.joA, ids)}, JO-B ${S(G.joB, ids)}`).join("; ")}`);
    lines.push(`  the song relay by cell (JO-B onto each; Kim ${K.perRelayCell.join(", ")} onto his five): ${G.relay.map((b) => `${b} (${G.side.get(b) ?? "-"}) ${S(G.joB, [b])}`).join(", ")}`);
    const oth = byType(G.joOther).map(([t, ids]) => ({ t, n: ids.length, r: S(ids, G.relay), g: S(ids, G.gf) })), nz = oth.filter((x) => x.r > 0 || x.g > 0);
    lines.push(`  the other JO subgroups (${oth.length} types, ${c.joOther} cells) onto the song relay ${oth.reduce((x, y) => x + y.r, 0)} and the GF ${oth.reduce((x, y) => x + y.g, 0)}; by type, where any: `
        + `${nz.length ? nz.map((x) => `${x.t} (${x.n}) ${x.r} and ${x.g}`).join(", ") : "none"}`);
    const into = (k, name) => `${name} ${S(G[k], G.dna02)}`;
    lines.push(`  onto DNa02 (${c.dna02} cells): ${into("joA", "JO-A")}, ${into("joB", "JO-B")}, ${into("joOther", "the other JO")}, ${into("relay", "the song relay")}, ${into("gf", "the GF")}, ${into("a1", "AMMC-A1")}, `
        + `${into("vpn1", "vPN1")}, ${into("pc1", "pC1")}`);
    const nts = new Map();
    for (const n of circuit.neurons) { const k = groupOf2(n.type); if (!nts.has(k)) nts.set(k, new Map()); const m = nts.get(k), v = n.nt ?? "none"; m.set(v, (m.get(v) || 0) + 1); }
    lines.push(`  the predicted transmitters (the release's consensus, cells by transmitter): ${[...nts.entries()].map(([k, m]) => `${k}: ${[...m.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(([v, n]) => `${v} ${n}`).join(", ")}`).join("; ")}`);
    lines.push(`  the circuit: ${circuit.neuronCount} neurons, ${circuit.edgeCount} edges among them, of ${circuit.sources.weights.rows} rows read; fetched ${circuit.fetchedAt}`);
    return { lines, verdict, rows, numbers: N, brier, fetch };
}

/** The transmitter line's groups: JO-A, JO-B, the other JO, and each other type by its name. */
function groupOf2(type) { const g = Ear.groupOf(type); return g === "joA" ? "JO-A" : g === "joB" ? "JO-B" : g === "joOther" ? "the other JO" : type; }

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [circuitPath, recordPath] = process.argv.slice(2);
    if (!circuitPath || !recordPath || process.argv.length !== 4) { console.error("usage: node tools/flyDayStage12aAgg.mjs <circuit json> <fetch record json>"); process.exit(2); }
    const gfPath = path.join(ENG, E.files.gfSigns);
    const r = readStage12a({ circuitText: fs.readFileSync(circuitPath, "utf8"), record: JSON.parse(fs.readFileSync(recordPath, "utf8")), gfSigns: JSON.parse(fs.readFileSync(gfPath, "utf8")),
        paths: { circuit: circuitPath, record: recordPath, gfSigns: E.files.gfSigns } });
    for (const l of r.lines) console.log(l);
}
