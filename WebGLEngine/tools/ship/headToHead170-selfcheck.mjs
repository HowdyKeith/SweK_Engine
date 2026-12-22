// WebGLEngine/tools/ship/headToHead170-selfcheck.mjs -- the gate for Round H170 (brain/HEAD_TO_HEAD.md): the port against Shiu et al.'s
// figure 3b/3c and 5g values. Checks the registered reference tables, the arm list, the runner on a hand graph and the grading.
// Sabotage log (scratch worktree, library broken one way at a time; each went red by name): S1 one fig. 3 value misread (11.2 -> 12.2) -> 2, 3.
// S2 one fig. 5g value misread -> 2b. S3 tolerance 10 -> 15 Hz -> 5b, 5f. S4 tolerance made strict -> 5b. S5 fig. 3 needs 22 -> 5c. S6 sparing on
// Ir94e alone -> 5d. S7 the bitter arms drive Ir94e -> 3 (then the runner throws on a missing arm). S8 fig. 5g reads MN9 -> 3, 4. S9 the runaway
// bar made >= -> 5e. S10 V1 ignores the arm count -> 5e. S11 Hz not averaged over seeds -> 4b. S12 the library swapped for lifShiuPort.mjs -> 3c.
// S13 the JO rates miss 180 -> 3 (then throws). S14 V2 ignores finiteness -> 5e.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead170.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as F from "../../brain/flywireData.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H170, REGISTERED"), sec = reg.slice(i0, reg.indexOf("\n## ", i0 + 10) > 0 ? reg.indexOf("\n## ", i0 + 10) : undefined);
ok("1 the registration exists and names V1-V3, the tolerance, 23/28, 15/18 and the three verdicts", i0 > 0 && ["V1", "V2", "V3", "max(10 Hz, 25%", "23 of the 28", "15 of the 18", "FIG 3 MATCHES", "FIG 5G MATCHES", "IR94E SPARES STRONG SUGAR"].every((x) => sec.includes(x)));

// 2: every reference value in the library is the one in the registration's tables.
const row = (label) => { const l = sec.split("\n").find((x) => x.startsWith("| " + label)); return l ? l.split("|").slice(2, -1).map((c) => c.trim()) : []; };
const alone = row("sugar alone"), irr = row("+ Ir94e"), bit = row("+ bitter"), ce = row("JO-CE"), jf = row("JO-F");
const trip = (cells, k) => H.SUGAR_RATES.every((s, j) => cells[j].split(" / ").map(Number).every((v, m) => v === H.FIG3[k][H.SECOND_RATES[m]][s]));
ok("2 fig. 3's 28 values equal the registration's table, cell for cell", alone.map(Number).every((v, j) => v === H.FIG3.alone[H.SUGAR_RATES[j]]) && trip(irr, "IR94E") && trip(bit, "BITTER"), `${alone.join(",")} | ${irr[3]} | ${bit[3]}`);
ok("2b fig. 5g's 18 values equal the registration's table", H.JO_RATES.every((x, j) => Number(ce[j]) === H.FIG5G.JO_CE[x] && Number(jf[j]) === H.FIG5G.JO_F[x]), `${ce.join(",")} / ${jf.join(",")}`);

// 3: the arms.
const A = H.arms();
ok("3 46 arms: 4 sugar alone, 12 with Ir94e, 12 with bitter (fig. 3, reading MN9), 9 JO-CE and 9 JO-F (fig. 5g, reading aBN1); names distinct",
   A.length === 46 && new Set(A.map((a) => a.name)).size === 46 && A.filter((a) => a.fig === "3").length === 28 && A.filter((a) => a.fig === "3").every((a) => a.read === F.MN9.right && a.drive.SUGAR > 0)
   && A.filter((a) => a.drive.IR94E).length === 12 && A.filter((a) => a.drive.BITTER).length === 12 && A.filter((a) => a.fig === "5g").every((a) => a.read === H.ABN1 && Object.keys(a.drive).length === 1)
   && A.find((a) => a.name === "sugar200+ir94e200").ref === 63.1 && A.find((a) => a.name === "sugar200+bitter200").ref === 11.2 && A.find((a) => a.name === "jo_ce100").ref === 25.5);
ok("3b the lists: the port's sugar (21, 20 in v783), the paper's 18 Ir94e, flywireData's 20 bitter, flysim's 69 JO-CE and 60 JO-F, all distinct strings",
   H.LISTS.SUGAR === F.SUGAR_GRN_630 && H.LISTS.BITTER === F.BITTER_GRN && H.LISTS.IR94E.length === 18 && H.LISTS.JO_CE.length === 69 && H.LISTS.JO_F.length === 60
   && new Set(Object.values(H.LISTS).flat()).size === Object.values(H.LISTS).reduce((s, v) => s + v.length, 0) && Object.values(H.LISTS).flat().every((x) => typeof x === "string"));
ok("3c 10 seeds x 10,000 steps on the main library (Brian2's rule); runaway bar 64,239", H.STEPS === 10000 && H.SEEDS.length === 10 && H.RUNAWAY === 64239
   && /from "\.\.\/\.\.\/brain\/lifShiuWgsl\.mjs"/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead170.mjs"), "utf8")));

// 4: the runner on a hand graph -- 0 sugar, 1 Ir94e, 2 bitter, 3 MN9, 4 JO-CE, 5 JO-F, 6 aBN1.
const index = new Map(); const put = (ids, i) => ids.forEach((id) => index.set(id, i));
put(H.LISTS.SUGAR.slice(0, 20), 0); put(H.LISTS.IR94E, 1); put(H.LISTS.BITTER, 2); put(H.LISTS.JO_CE, 4); put(H.LISTS.JO_F, 5); index.set(H.MN9, 3); index.set(H.ABN1, 6);
const E = [[0, 3, 200], [1, 3, -100], [2, 3, -400], [4, 6, 200], [5, 6, 30]];
const graph = { net: L.buildNet(7, E.map((e) => e[0]), E.map((e) => e[1]), E.map((e) => e[2])), index };
const r = { n: 7, ...H.readOn(graph, { seeds: [0, 1], steps: 2000 }) }, hz = (nm) => r.arms.find((a) => a.name === nm).hz;
ok("4 the runner: sugar drives MN9 and rises with rate; Ir94e cuts less than bitter; JO-CE drives aBN1, JO-F barely",
   hz("sugar200") > hz("sugar60") && hz("sugar200") > 20 && hz("sugar200+ir94e200") < hz("sugar200") && hz("sugar200+bitter200") < hz("sugar200+ir94e200")
   && hz("jo_ce180") > 20 && hz("jo_f180") < hz("jo_ce180"), ["sugar60", "sugar200", "sugar200+ir94e200", "sugar200+bitter200", "jo_ce180", "jo_f180"].map((k) => `${k} ${hz(k).toFixed(0)}`).join(", "));
const st = L.makeState(7, 36); L.stepCpuActive(graph.net, L.inputsOf(7, { rate: Float64Array.from([200, 0, 0, 0, 0, 0, 0]) }), st, 2000, { seed: 1 });
const s200 = r.arms.find((a) => a.name === "sugar200");
ok("4b Hz is the read neuron's count x 10^4 / steps averaged over seeds; spikes are the whole brain's; found counts each list", s200.counts[1] === st.counts[3]
   && Math.abs(s200.hz - (s200.counts[0] + s200.counts[1]) * 5 / 2) < 1e-9 && s200.spikes >= s200.counts[1] && r.found.SUGAR === 20 && r.found.JO_F === 60 && r.reads.MN9 && r.reads.ABN1);

// 5: grading on synthetic records.
const base = { found: { ...H.FOUND }, reads: { MN9: true, ABN1: true }, arms: A.map((a) => ({ name: a.name, fig: a.fig, ref: a.ref, hz: a.ref, spikes: 10000, finite: true, counts: [] })) };
const W = (patch) => { const x = structuredClone(base); patch(x); return x; }, V = (x) => H.verdictOf(x, H.checks(x)).verdict;
const miss = (x, fig, k) => x.arms.filter((a) => a.fig === fig).slice(0, k).forEach((a) => { a.hz = a.ref + 30; });
ok("5 a record equal to the figures matches all three", V(base) === "FIG 3 MATCHES; FIG 5G MATCHES; IR94E SPARES STRONG SUGAR", V(base));
ok("5b the tolerance: 10 Hz or 25%, whichever is larger, inclusive", H.within(10, 0) && !H.within(10.01, 0) && H.within(62.5, 50) && !H.within(62.6, 50) && H.within(30, 20) && !H.within(30.1, 20) && H.within(125, 100) && !H.within(125.1, 100) && H.within(75, 100));
ok("5c fig. 3 matches with 5 misses, differs with 6; fig. 5g matches with 3 misses, differs with 4", V(W((x) => miss(x, "3", 5))).startsWith("FIG 3 MATCHES") && V(W((x) => miss(x, "3", 6))).startsWith("FIG 3 DIFFERS")
   && V(W((x) => miss(x, "5g", 3))).includes("FIG 5G MATCHES") && V(W((x) => miss(x, "5g", 4))).includes("FIG 5G DIFFERS"));
const set = (x, nm, v) => { x.arms.find((a) => a.name === nm).hz = v; };
ok("5d sparing needs Ir94e-200 at 40 Hz or more and bitter-200 at 25 Hz or less", V(W((x) => set(x, "sugar200+ir94e200", 40))).endsWith("IR94E SPARES STRONG SUGAR") && V(W((x) => set(x, "sugar200+ir94e200", 39.9))).endsWith("NO SPARING")
   && V(W((x) => set(x, "sugar200+bitter200", 25))).endsWith("IR94E SPARES STRONG SUGAR") && V(W((x) => set(x, "sugar200+bitter200", 25.1))).endsWith("NO SPARING"));
ok("5e NOT WEIGHED on a missing list, a missing read neuron, a missing arm, a non-finite arm or a runaway (64,240); 64,239 is not one",
   V(W((x) => { x.found.BITTER = 19; })) === "NOT WEIGHED" && V(W((x) => { x.reads.ABN1 = false; })) === "NOT WEIGHED" && V(W((x) => { x.arms.pop(); })) === "NOT WEIGHED"
   && V(W((x) => { x.arms[7].finite = false; })) === "NOT WEIGHED" && V(W((x) => { x.arms[7].spikes = 64240; })) === "NOT WEIGHED" && V(W((x) => { x.arms[7].spikes = 64239; })) !== "NOT WEIGHED");
const sc = H.verdictOf(W((x) => { set(x, "jo_ce100", 40); }), H.checks(base));
ok("5f the score counts hits, the RMS error and the largest miss", sc.fig5g.hit === 17 && sc.fig5g.worst.name === "jo_ce100" && Math.abs(sc.fig5g.rms - Math.sqrt(14.5 * 14.5 / 18)) < 1e-9 && sc.fig3.rms === 0);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead170Cmd.mjs"), "utf8");
ok("6 the command has no exports and writes head-to-head170.json from readOn, checks and verdictOf", !/^export /m.test(cmd) && /head-to-head170\.json/.test(cmd) && /H\.readOn\(graph/.test(cmd) && /H\.verdictOf\(r, r\.checks\)/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head170.json");
if (!fs.existsSync(resF)) console.log("  ----  7 not run: no result yet");
else { const R = JSON.parse(fs.readFileSync(resF, "utf8")), cks = H.checks(R), v = H.verdictOf(R, cks);
    ok("7 the recorded result re-grades to its own checks and verdict", JSON.stringify(cks.map((c) => c.ok)) === JSON.stringify(R.checks.map((c) => c.ok)) && v.verdict === R.verdict.verdict, v.verdict); }

console.log(fails ? `[h170] ${fails} FAILED` : "[h170] all checks pass");
process.exit(fails ? 1 : 0);
