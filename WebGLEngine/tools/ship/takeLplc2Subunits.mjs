// WebGLEngine/tools/ship/takeLplc2Subunits.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/takeLplc2Subunits.mjs [--round 5|7|9] [--write]
//
// THE LPLC2 SUBUNIT ROUND, RUN ONCE (brain/FLY_RETINOTOPY_RF_WIP.md Part 5, registered before brain/lplc2Subunits.mjs): the eleven stimuli through the subunit cell, and the same frames through
// brain/flyEmdLplc2Gf.mjs's multiplicative cross unit (reported only). With --write the responses go to brain/lplc2SubunitsRun.json, which is committed unread and then read once with the registered
// predictions (lplc2Subunits.predictions). Without --write it prints nothing of the result, only what it would write where. Export-free on purpose: the library is brain/lplc2Subunits.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as L from "../../brain/lplc2Subunits.mjs";

// 2026-11-26 -- --round 7: Part 7's oriented-arms round (the cos2 tuning on Part 5's stimuli and S11) to brain/lplc2OrientedRun.json, with Part 5's model and Zhao's unit on S11 reported beside it. --round 5 (the default) is Part 5's, unchanged.
// 2026-11-29 -- --round 15: Part 15's surround-balance range round (the whole-field inhibition at r = 0, 1/16, 2/3, set on S7) to brain/lplc2BalanceRun.json, refused if that file exists;
//   Part 9's shape at the same calibration reported beside it. --round 15 --read reads the committed file once: the r = 0 check against lplc2OrientedRun.json, then the verdict. It writes nothing.
const cli = parseOrExit("takeLplc2Subunits", { values: { "--round": "string" }, flags: ["--write", "--read"] });
const round = cli.values["--round"] || "5";
if (!["5", "7", "9", "15", "17", "19", "22", "24", "26", "28", "30", "32", "34", "36", "38", "40"].includes(round)) { console.error(`[takeLplc2Subunits] --round is 5, 7, 9, 15, 17, 19, 22, 24, 26, 28, 30, 32, 34, 36, 38 or 40, got ${JSON.stringify(round)}`); process.exit(2); }
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", round === "40" ? "lplc2CentreTangentialRun.json" : round === "38" ? "lplc2PairingCheck.json" : round === "36" ? "lplc2DiamondCheck.json" : round === "34" ? "lplc2ZoneCheck.json" : round === "32" ? "lplc2StraightEdgeSlow.json" : round === "30" ? "lplc2RadiusProfile.json" : round === "28" ? "lplc2StraightEdge.json" : round === "26" ? "lplc2TangentialProfile.json" : round === "24" ? "lplc2TangentialRun.json" : round === "22" ? "lplc2OffAxisRun.json" : round === "19" ? "lplc2OpposingRun.json" : round === "17" ? "lplc2IsotropyRun.json" : round === "15" ? "lplc2BalanceRun.json" : round === "9" ? "lplc2SurroundRun.json" : round === "7" ? "lplc2OrientedRun.json" : "lplc2SubunitsRun.json");
const rel = (f) => path.relative(ENG, f).replace(/\\/g, "/"), rName = (r) => (r === 0 ? "0" : r === 1 / 16 ? "1/16" : r === 2 / 3 ? "2/3" : String(r));
// 2026-11-29 -- --round 17: Part 17's layer 1 isotropy check (a reported check, its method written first) to brain/lplc2IsotropyRun.json, refused if that file exists; --round 17 --read reads it once
//   against the threshold Part 17 computed from Part 16's file (k < 1.021: P8 stands on the cell; above: it rests on layer 1).
const ISO_THRESHOLD = 3.382e5 / 3.311e5;
// 2026-11-29 -- --round 19: Part 19's radially opposing inhibition round (w = 1, with w = 0 the check and 1/16, 2/3 reported) to brain/lplc2OpposingRun.json, refused if that file exists;
//   --round 19 --read reads it once: the w = 0 check against lplc2OrientedRun.json, then the verdict at w = 1 (P8 credited only past layer 1's anisotropy).
const OPP_WEIGHTS = [0, 1, 1 / 16, 2 / 3];
// 2026-11-29 -- --round 22: Part 22's off-axis periphery round (Part 19's form at w = 1 plus the off-axis term at w2 = 1; w2 = 0 the check against lplc2OpposingRun.json's w = 1, w2 = 1/16 and 2/3 reported) to
//   brain/lplc2OffAxisRun.json, refused if it exists; --round 22 --read reads it once.
const OFF_WEIGHTS = [0, 1, 1 / 16, 2 / 3];
// 2026-11-29 -- --round 24: Part 24's tangential periphery round (Part 19's form at w = 1 plus the tangential term at w3 = 1; w3 = 0 the check against lplc2OpposingRun.json's w = 1; 1/16 and 2/3 reported),
//   with P9 against the uninhibited cell's S7 (lplc2OrientedRun.json), to brain/lplc2TangentialRun.json, refused if it exists; --round 24 --read reads it once.
const TAN_WEIGHTS = [0, 1, 1 / 16, 2 / 3];
// 2026-11-29 -- --round 26: Part 26's detector check (a reported check, its method written first): S7's and S1's tangential profiles through layer 1 over the territories, to brain/lplc2TangentialProfile.json,
//   refused if it exists; --round 26 --read reads it once.
// 2026-11-29 -- --round 28: Part 28's straight-edge check (a reported check, its method written first) to brain/lplc2StraightEdge.json, refused if it exists; --round 28 --read reads it once against Part 27's profile.
// 2026-11-29 -- --round 30: Part 30's radius check (a reported check, its method written first) to brain/lplc2RadiusProfile.json, refused if it exists; --round 30 --read reads it once.
// 2026-11-29 -- --round 32: Part 32's speed check (the straight edge at 10 degrees/s; a reported check, its method written first) to brain/lplc2StraightEdgeSlow.json, refused if it exists; --round 32 --read
//   reads it once against Part 27's disc and Part 28's 20 degrees/s edge.
// 2026-11-30 -- --round 34: Part 34's zone check (a reported check, its method written first) to brain/lplc2ZoneCheck.json, refused if it exists; --round 34 --read reads it once, first checking that the
//   disc's three zones add to Part 31's committed totals (brain/lplc2RadiusProfile.json: the same frames, the same pixels).
// 2026-11-30 -- --round 36: Part 36's diamond check (a reported check, its method written first) to brain/lplc2DiamondCheck.json, refused if it exists; --round 36 --read reads it once against Part 35's disc
//   (brain/lplc2ZoneCheck.json's AT bins).
// 2026-11-30 -- --round 38: Part 38's pairing check (a reported check, its method written first) to brain/lplc2PairingCheck.json, refused if it exists; --round 38 --read reads it once, first checking that the
//   INDEX pairing reproduces Part 37's diagnostic (its AT shares by quadrant, to the note's four decimals).
const PART37 = { diamond: [0.0000, 0.2819, 0.0254, 0.2819], disc: [0.1246, 0.2064, 0.0139, 0.2064] };
// 2026-11-30 -- --round 40: Part 40's round (Part 24's tangential term on the centre pairing; w3 = 0 and w3 = 1 on the index pairing the two checks) to brain/lplc2CentreTangentialRun.json, refused if it exists;
//   --round 40 --read reads it once: the two checks, then the verdict at w3 = 1.
if (round === "40" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 40 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), ref19 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OpposingRun.json"), "utf8")).byW["1"], ref25 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2TangentialRun.json"), "utf8")).byW["1"];
    const S7u = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OrientedRun.json"), "utf8")).responses.S7;
    const c1 = L.STIMULI7.every((k) => run.byW["0"][k] === ref19[k]), c2 = L.STIMULI7.every((k) => run.byW["1-index"][k] === ref25[k]);
    console.log(`[takeLplc2Subunits] PART 40 CHECKS: w3 = 0 reproduces Part 19's run ${c1 ? "PASS" : "FAIL"}; w3 = 1 on the index pairing reproduces Part 25's run ${c2 ? "PASS" : "FAIL"}`);
    if (!c1 || !c2) { console.log("[takeLplc2Subunits] VERDICT: NOT WEIGHED (a check failed)"); process.exit(1); }
    const pct = (x, s1) => (s1 > 0 ? ((100 * x) / s1).toFixed(1) + " %" : "-");
    for (const k of ["1", "1/16", "2/3", "1-index"]) { const R = run.byW[k], v = L.predictions24(R, S7u);
        console.log(`  ${k === "1" ? "REGISTERED" : k === "1-index" ? "the check " : "reported  "} w3 = ${k.padEnd(7)}: ${v.verdict}; ${v.p8} (S11 / S10 = ${R.S10 > 0 ? (R.S11 / R.S10).toFixed(3) : "-"}); looming kept ${v.share.toFixed(3)} of the uninhibited cell's`);
        console.log("      " + L.STIMULI7.map((s) => `${s} ${pct(R[s], R.S1)}`).join(", ") + `  (S1 = ${R.S1.toPrecision(4)})`);
        for (const pr of v.predictions) if (k === "1") console.log(`      ${pr.id} ${pr.holds ? "holds" : "FAILS"}: ${pr.detail}`); }
    console.log(`[takeLplc2Subunits] VERDICT (w3 = 1, centre pairing): ${L.predictions24(run.byW["1"], S7u).verdict}`);
    process.exit(0);
}
if (round === "38" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 38 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), v = L.readPairing(run), f = (x) => x.toFixed(4), q = (a) => a.map(f).join(" / ");
    const rep = ["diamond", "disc"].every((k) => v[k].index.at.q.every((x, j) => Math.abs(x - PART37[k][j]) <= 5e-5));
    console.log(`[takeLplc2Subunits] PART 38: the INDEX pairing reproduces Part 37's diagnostic: ${rep ? "YES" : "NO"}`);
    if (!rep) { console.error("[takeLplc2Subunits] NOT READ: the index pairing does not reproduce Part 37's numbers"); process.exit(1); }
    for (const k of ["diamond", "disc"]) for (const pr of ["index", "centre"]) console.log(`  ${k.padEnd(7)} ${pr.padEnd(6)} AT by quadrant ${q(v[k][pr].at.q)} (all ${f(v[k][pr].at.overall)}); whole field ${q(v[k][pr].all.q)} (all ${f(v[k][pr].all.overall)})`);
    console.log(`  the disc's centre AT quadrants within 1.5 of each other: ${v.even}`);
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "36" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 36 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), disc = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2ZoneCheck.json"), "utf8")).disc, v = L.readDiamond(run.diamond, disc.atBins), f = (x) => x.toFixed(4), z = v.zones.disc;
    console.log(`[takeLplc2Subunits] PART 36: the diamond's overall share ${f(z.overall)}; ` + L.ZONES.map((n, k) => `${n} share ${f(z.share[k])}, part of T ${f(z.partT[k])}, part of E ${f(z.partE[k])}`).join("; "));
    console.log(`  the diamond's AT zone by angle, across its edge's normal: ` + v.diamond.map((x, b) => `${5 * b}-${5 * b + 5} ${x.toFixed(3)}`).join(", "));
    console.log(`  ...and read radially, as the disc was: ` + v.radial.map((x, b) => `${5 * b}-${5 * b + 5} ${x.toFixed(3)}`).join(", "));
    console.log(`  25-65 mean ${f(v.dMid)} against the disc's ${f(v.cMid)}; 40-50 ${f(v.d45)} against the disc's ${f(v.c45)}`);
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "34" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 34 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), p31 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2RadiusProfile.json"), "utf8")).S7, sum = (a) => a.reduce((x, y) => x + y, 0);
    const okT = Math.abs(sum(run.disc.T) - sum(p31.T)) <= 1e-9 * sum(p31.T), okE = Math.abs(sum(run.disc.E) - sum(p31.E)) <= 1e-9 * sum(p31.E);
    console.log(`[takeLplc2Subunits] PART 34: the disc's zones add to Part 31's totals: T ${okT ? "YES" : "NO"}, E ${okE ? "YES" : "NO"}`);
    if (!okT || !okE) { console.error("[takeLplc2Subunits] NOT READ: the zones do not add to Part 31's totals"); process.exit(1); }
    const v = L.readZones(run.disc, run.edge), f = (x) => x.toFixed(4);
    for (const [name, z] of [["disc", v.disc], ["straight edge (10 degrees/s, 25-65)", v.edge]]) console.log(`  ${name}: overall share ${f(z.overall)}; ` + L.ZONES.map((n, k) => `${n} share ${f(z.share[k])}, part of T ${f(z.partT[k])}, part of E ${f(z.partE[k])}`).join("; "));
    console.log(`  the disc's AT zone by angle: ` + v.atBin.map((x, b) => `${5 * b}-${5 * b + 5} ${x.toFixed(3)}`).join(", ") + `; its 25-65 mean ${f(v.atMid)} (the straight edge's AT share ${f(v.edge.share[0])})`);
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "32" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 32 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), disc = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2TangentialProfile.json"), "utf8")).S7, fast = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2StraightEdge.json"), "utf8")).byTheta;
    const v = L.readSpeed(run.byTheta, disc, fast);
    console.log(`[takeLplc2Subunits] PART 32: the 10 degrees/s edge's 25-65 mean ${v.slowMid.toFixed(4)} (the 20 degrees/s edge's ${v.fastMid.toFixed(4)}, the disc's ${v.discMid.toFixed(4)}); at 45 ${v.slow45.toFixed(4)} (the disc's ${v.disc45.toFixed(4)})`);
    console.log("  10 degrees/s by theta: " + L.EDGE_THETAS.map((t, k) => `${t} ${v.slow[k].toFixed(3)}`).join(", "));
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "30" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 30 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), v = L.readRadius(run.S7);
    console.log(`[takeLplc2Subunits] PART 30: S7's tangential share over the whole field ${v.overall.toFixed(4)}; by the disc's radius: ` + L.RADIUS_BINS.map(([lo, hi], b) => `${lo}-${hi} ${v.share[b].toFixed(4)}`).join(", "));
    console.log(`  the last bin at most half the first: ${v.halves}; never rising more than 10 %: ${v.monotone}`);
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "28" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 28 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), disc = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2TangentialProfile.json"), "utf8")).S7, v = L.readStraightEdge(run.byTheta, disc);
    console.log(`[takeLplc2Subunits] PART 28: straight edge mean share over 25-65 ${v.edgeMid.toFixed(4)} against the disc's ${v.discMid.toFixed(4)}; at 45 ${v.edge45.toFixed(4)} against the disc's ${v.disc45.toFixed(4)}`);
    console.log("  straight edge by theta: " + L.EDGE_THETAS.map((t, k) => `${t} ${v.edge[k].toFixed(3)}`).join(", "));
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "26" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 26 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), v = L.readProfile(run.S7, run.S1);
    console.log(`[takeLplc2Subunits] PART 26: S7's tangential share ${v.share7.toFixed(4)}, S1's ${v.share1.toFixed(4)}; S7 between the symmetric angles ${v.between.toFixed(4)}, at them ${v.at.toFixed(4)} (ratio ${v.ratio.toFixed(2)})`);
    console.log("  S7 by angle: " + v.perBin.map((x, b) => `${b * L.PROFILE_BIN_DEG}-${(b + 1) * L.PROFILE_BIN_DEG} ${x.toFixed(3)}`).join(", "));
    console.log(`[takeLplc2Subunits] READING: ${v.reading}`);
    process.exit(0);
}
if (round === "24" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 24 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), ref = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OpposingRun.json"), "utf8")).byW["1"], S7u = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OrientedRun.json"), "utf8")).responses.S7;
    const check = L.STIMULI7.every((k) => run.byW["0"][k] === ref[k]);
    console.log(`[takeLplc2Subunits] PART 24 CHECK, w3 = 0 reproduces Part 19's registered run (lplc2OpposingRun.json, w = 1) on all ${L.STIMULI7.length} stimuli: ${check ? "PASS" : "FAIL"}`);
    if (!check) { console.log("[takeLplc2Subunits] VERDICT: NOT WEIGHED (the w3 = 0 check failed)"); process.exit(1); }
    const pct = (x, s1) => (s1 > 0 ? ((100 * x) / s1).toFixed(1) + " %" : "-");
    for (const k of ["1", "1/16", "2/3"]) { const R = run.byW[k], v = L.predictions24(R, S7u);
        console.log(`  ${k === "1" ? "REGISTERED" : "reported  "} w3 = ${k.padEnd(4)}: ${v.verdict}; ${v.p8} (S11 / S10 = ${R.S10 > 0 ? (R.S11 / R.S10).toFixed(3) : "-"}); looming kept ${v.share.toFixed(3)} of the uninhibited cell's`);
        console.log("      " + L.STIMULI7.map((s) => `${s} ${pct(R[s], R.S1)}`).join(", ") + `  (S1 = ${R.S1.toPrecision(4)})`);
        for (const pr of v.predictions) if (k === "1") console.log(`      ${pr.id} ${pr.holds ? "holds" : "FAILS"}: ${pr.detail}`); }
    console.log(`[takeLplc2Subunits] VERDICT (w3 = 1): ${L.predictions24(run.byW["1"], S7u).verdict}`);
    process.exit(0);
}
if (round === "22" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 22 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), ref = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OpposingRun.json"), "utf8")).byW["1"];
    const check = L.STIMULI7.every((k) => run.byW["0"][k] === ref[k]);
    console.log(`[takeLplc2Subunits] PART 22 CHECK, w2 = 0 reproduces Part 19's registered run (lplc2OpposingRun.json, w = 1) on all ${L.STIMULI7.length} stimuli: ${check ? "PASS" : "FAIL"}`);
    if (!check) { console.log("[takeLplc2Subunits] VERDICT: NOT WEIGHED (the w2 = 0 check failed)"); process.exit(1); }
    const pct = (x, s1) => (s1 > 0 ? ((100 * x) / s1).toFixed(1) + " %" : "-");
    for (const k of ["1", "1/16", "2/3"]) { const R = run.byW[k], v = L.predictions19(R);
        console.log(`  ${k === "1" ? "REGISTERED" : "reported  "} w2 = ${k.padEnd(4)}: ${v.verdict}; ${v.p8} (S11 / S10 = ${R.S10 > 0 ? (R.S11 / R.S10).toFixed(3) : "-"})`);
        console.log("      " + L.STIMULI7.map((s) => `${s} ${pct(R[s], R.S1)}`).join(", ") + `  (S1 = ${R.S1.toPrecision(4)})`);
        for (const pr of v.predictions) if (k === "1") console.log(`      ${pr.id} ${pr.holds ? "holds" : "FAILS"}: ${pr.detail}`); }
    console.log(`[takeLplc2Subunits] VERDICT (w2 = 1): ${L.predictions19(run.byW["1"]).verdict}`);
    process.exit(0);
}
if (round === "19" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 19 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), ref = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OrientedRun.json"), "utf8")).responses;
    const check = L.STIMULI7.every((k) => run.byW["0"][k] === ref[k]);
    console.log(`[takeLplc2Subunits] PART 19 CHECK, w = 0 reproduces Part 8 (brain/lplc2OrientedRun.json) on all ${L.STIMULI7.length} stimuli: ${check ? "PASS" : "FAIL"}`);
    if (!check) { console.log("[takeLplc2Subunits] VERDICT: NOT WEIGHED (the w = 0 check failed)"); process.exit(1); }
    const pct = (x, s1) => (s1 > 0 ? ((100 * x) / s1).toFixed(1) + " %" : "-");
    for (const k of ["1", "1/16", "2/3"]) { const R = run.byW[k], v = L.predictions19(R);
        console.log(`  ${k === "1" ? "REGISTERED" : "reported  "} w = ${k.padEnd(4)}: ${v.verdict}; ${v.p8} (S11 / S10 = ${(R.S11 / R.S10).toFixed(3)})`);
        console.log("      " + L.STIMULI7.map((s) => `${s} ${pct(R[s], R.S1)}`).join(", ") + `  (S1 = ${R.S1.toPrecision(4)})`);
        for (const pr of v.predictions) if (k === "1") console.log(`      ${pr.id} ${pr.holds ? "holds" : "FAILS"}: ${pr.detail}`); }
    console.log(`[takeLplc2Subunits] VERDICT (w = 1): ${L.predictions19(run.byW["1"]).verdict}`);
    process.exit(0);
}
if (round === "17" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 17 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), I = L.ISOTROPY, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const kOf = (kind) => { const by = {}, perPhase = I.phases.map((p, j) => { const b = {}; for (const t of I.directions) b[t] = run[kind][t][j].score; return L.isoRatio(b); });
        for (const t of I.directions) by[t] = mean(run[kind][t].map((x) => x.score)); return { k: L.isoRatio(by), lo: Math.min(...perPhase), hi: Math.max(...perPhase) }; };
    const edge = kOf("edge"), square = kOf("square");
    console.log(`[takeLplc2Subunits] PART 17 edge: k ${edge.k.toFixed(4)} (per phase ${edge.lo.toFixed(4)} to ${edge.hi.toFixed(4)}); square: k ${square.k.toFixed(4)} (per phase ${square.lo.toFixed(4)} to ${square.hi.toFixed(4)})`);
    for (const kind of ["edge", "square"]) for (const t of [0, 45]) console.log(`  ${kind} theta ${t}: |dh| ${mean(run[kind][t].map((x) => x.dh)).toExponential(4)}, |dv| ${mean(run[kind][t].map((x) => x.dv)).toExponential(4)}, energy ${mean(run[kind][t].map((x) => x.score)).toExponential(4)}`);
    console.log(`[takeLplc2Subunits] READING (threshold ${ISO_THRESHOLD.toFixed(4)}, from Part 16's file): ${edge.k > ISO_THRESHOLD ? "PART 16's P8 RESTS ON LAYER 1's ANISOTROPY" : "PART 16's P8 STANDS ON THE CELL'S GEOMETRY"}`);
    process.exit(0);
}
if (round === "15" && cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Subunits] ${rel(out)} does not exist -- run --round 15 --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), ref = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2OrientedRun.json"), "utf8")).responses;
    const r0 = run.whole.byR["0"], check = L.STIMULI7.every((k) => r0[k] === ref[k]);
    console.log(`[takeLplc2Subunits] PART 15 CHECK, r = 0 reproduces Part 8 (brain/lplc2OrientedRun.json) on all ${L.STIMULI7.length} stimuli: ${check ? "PASS" : "FAIL"}`);
    if (!check) { console.log("[takeLplc2Subunits] BOTTOM LINE: NOT WEIGHED (the r = 0 check failed)"); process.exit(1); }
    const byR = {}; for (const r of L.BALANCE.ratios) byR[r] = run.whole.byR[rName(r)];
    const v = L.predictions15(byR), pct = (x, s1) => (s1 > 0 ? ((100 * x) / s1).toFixed(1) + " %" : "-");
    for (const p of v.per) { const R = byR[p.r]; console.log(`  r = ${rName(p.r).padEnd(4)} w ${run.whole.w[rName(p.r)].toPrecision(4)}: ${p.verdict}`);
        console.log("      " + L.STIMULI7.map((k) => `${k} ${pct(R[k], R.S1)}`).join(", ") + `  (S1 = ${R.S1.toPrecision(4)})`); }
    for (const a of v.across) console.log(`  ${a.id}: ${a.reading}`);
    for (const r of ["1/16", "2/3"]) { const R = run.ring.byR[r], p = L.predictions7(R); console.log(`  reported, Part 9's shape at r = ${r} (w ${run.ring.w[r].toPrecision(4)}): ${p.verdict}; S9 ${pct(R.S9, R.S1)}, S10 ${pct(R.S10, R.S1)}, S11 ${pct(R.S11, R.S1)}`); }
    console.log(`[takeLplc2Subunits] BOTTOM LINE: ${v.bottom}`);
    process.exit(0);
}
if (!cli.flags.has("--write")) { console.log(`[takeLplc2Subunits] round ${round}: would run ${(round === "5" ? L.STIMULI : L.STIMULI7).length} stimuli and write ${path.relative(ENG, out).replace(/\\/g, "/")}; pass --write to run (once: the round is registered)`); process.exit(0); }
if (round === "40") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const M = L.masks(), territories = L.lpiTerritories(M), frames = {}, byW = {};
    for (const name of L.STIMULI7) frames[name] = L.stimulus(name).frames;
    for (const [key, w3, pairing] of [["0", 0, "centre"], ["1", 1, "centre"], ["1/16", 1 / 16, "centre"], ["2/3", 2 / 3, "centre"], ["1-index", 1, "index"]]) {
        byW[key] = {};
        for (const name of L.STIMULI7) byW[key][name] = L.respond(frames[name], M, { tuning: "cos2", lpi: { weight: L.TANGENTIAL.lpiWeight, territories }, tangential: w3 === 0 ? null : { weight: w3, territories, pairing } }).peak;
        console.log(`[takeLplc2Subunits] w3 = ${key} done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 40", tuning: "cos2", pairing: "centre", tangential: L.TANGENTIAL, loomingShare: L.LOOMING_SHARE, lpi: L.LPI, frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, byW }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 40 --read)`); process.exit(0);
}
if (round === "38") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const disc = L.pairingZones(L.stimulus("S7").frames, "disc"), diamond = L.pairingZones(L.diamondStimulus().frames, "diamond");
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 38", zone: L.ZONE, reading: L.PAIRING, quadrants: ["+x+y", "-x+y", "-x-y", "+x-y"], frame: L.FRAME, disc, diamond }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 38 --read)`); process.exit(0);
}
if (round === "36") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const diamond = L.diamondZones(L.diamondStimulus().frames, L.S7_RADIUS);
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 36", zone: L.ZONE, zones: L.ZONES, reading: L.DIAMOND, frame: L.FRAME, diamond }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 36 --read)`); process.exit(0);
}
if (round === "34") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const disc = L.discZones(L.stimulus("S7").frames, L.S7_RADIUS), edge = { T: [0, 0, 0], E: [0, 0, 0] };
    for (const t of L.ZONE.thetas) for (const ph of L.ISOTROPY.phases) { const r = L.edgeZones(t, ph); for (let z = 0; z < 3; z++) { edge.T[z] += r.T[z]; edge.E[z] += r.E[z]; } }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 34", zone: L.ZONE, zones: L.ZONES, phases: L.ISOTROPY.phases, frame: L.FRAME, disc, edge }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 34 --read)`); process.exit(0);
}
if (round === "32") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const byTheta = {};
    for (const t of L.EDGE_THETAS) { const acc = { T: 0, E: 0 }; for (const ph of L.ISOTROPY.phases) { const r = L.edgeDirectionShare(t, ph, { speed: L.SPEED_CHECK.speed }); acc.T += r.T; acc.E += r.E; } byTheta[t] = acc; }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 32", speed: L.SPEED_CHECK.speed, thetas: L.EDGE_THETAS, phases: L.ISOTROPY.phases, frame: L.FRAME, byTheta }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 32 --read)`); process.exit(0);
}
if (round === "30") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const S7 = L.radiusProfile(L.stimulus("S7").frames, L.S7_RADIUS);
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 30", radiusBins: L.RADIUS_BINS, frame: L.FRAME, S7 }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 30 --read)`); process.exit(0);
}
if (round === "28") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const byTheta = {};
    for (const t of L.EDGE_THETAS) { const acc = { T: 0, E: 0 }; for (const ph of L.ISOTROPY.phases) { const r = L.edgeDirectionShare(t, ph); acc.T += r.T; acc.E += r.E; } byTheta[t] = acc; }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 28", thetas: L.EDGE_THETAS, phases: L.ISOTROPY.phases, frame: L.FRAME, byTheta }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 28 --read)`); process.exit(0);
}
if (round === "26") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const T = L.lpiTerritories(L.masks()), S7 = L.tangentialProfile(L.stimulus("S7").frames, T), S1 = L.tangentialProfile(L.stimulus("S1").frames, T);
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 26", binDeg: L.PROFILE_BIN_DEG, frame: L.FRAME, S7, S1 }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 26 --read)`); process.exit(0);
}
if (round === "24") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const M = L.masks(), territories = L.lpiTerritories(M), n = Math.round(L.PEAK_WINDOW_S / L.FRAME.step), frames = {}, byW = {}, atPeak = {};
    for (const name of L.STIMULI7) frames[name] = L.stimulus(name).frames;
    for (const w3 of TAN_WEIGHTS) {
        const k = rName(w3); byW[k] = {}; atPeak[k] = {};
        for (const name of L.STIMULI7) {
            const res = L.respond(frames[name], M, { tuning: "cos2", lpi: { weight: L.TANGENTIAL.lpiWeight, territories }, tangential: w3 === 0 ? null : { weight: w3, territories } }); byW[k][name] = res.peak;
            let best = -Infinity, at = 0, sw = 0; for (let i = 0; i < res.trace.length; i++) { sw += res.trace[i]; if (i >= n) sw -= res.trace[i - n]; if (i >= n - 1 && sw > best) { best = sw; at = i; } }
            const mean = (a) => a.slice(Math.max(0, at - n + 1), at + 1).reduce((x, y) => x + y, 0) / n;
            atPeak[k][name] = { D: mean(res.dTrace), I: mean(res.iTrace) };
        }
        console.log(`[takeLplc2Subunits] w3 = ${k} done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 24", tuning: "cos2", tangential: L.TANGENTIAL, loomingShare: L.LOOMING_SHARE, lpi: L.LPI, frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, byW, atPeak }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 24 --read)`); process.exit(0);
}
if (round === "22") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const M = L.masks(), territories = L.lpiTerritories(M), n = Math.round(L.PEAK_WINDOW_S / L.FRAME.step), frames = {}, byW = {}, atPeak = {};
    for (const name of L.STIMULI7) frames[name] = L.stimulus(name).frames;
    for (const w2 of OFF_WEIGHTS) {
        const k = rName(w2); byW[k] = {}; atPeak[k] = {};
        for (const name of L.STIMULI7) {
            const res = L.respond(frames[name], M, { tuning: "cos2", lpi: { weight: L.OFF_AXIS.lpiWeight, territories }, offAxis: w2 === 0 ? null : { weight: w2, territories } }); byW[k][name] = res.peak;
            let best = -Infinity, at = 0, sw = 0; for (let i = 0; i < res.trace.length; i++) { sw += res.trace[i]; if (i >= n) sw -= res.trace[i - n]; if (i >= n - 1 && sw > best) { best = sw; at = i; } }
            const mean = (a) => a.slice(Math.max(0, at - n + 1), at + 1).reduce((x, y) => x + y, 0) / n;
            atPeak[k][name] = { D: mean(res.dTrace), I: mean(res.iTrace) };
        }
        console.log(`[takeLplc2Subunits] w2 = ${k} done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 22", tuning: "cos2", offAxis: L.OFF_AXIS, lpi: L.LPI, frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, byW, atPeak }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 22 --read)`); process.exit(0);
}
if (round === "19") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const M = L.masks(), territories = L.lpiTerritories(M), n = Math.round(L.PEAK_WINDOW_S / L.FRAME.step), frames = {}, byW = {}, atPeak = {};
    for (const name of L.STIMULI7) frames[name] = L.stimulus(name).frames;
    for (const w of OPP_WEIGHTS) {
        const k = rName(w); byW[k] = {}; atPeak[k] = {};
        for (const name of L.STIMULI7) {
            const res = L.respond(frames[name], M, { tuning: "cos2", lpi: w === 0 ? null : { weight: w, territories } }); byW[k][name] = res.peak;
            let best = -Infinity, at = 0, sw = 0; for (let i = 0; i < res.trace.length; i++) { sw += res.trace[i]; if (i >= n) sw -= res.trace[i - n]; if (i >= n - 1 && sw > best) { best = sw; at = i; } }
            const mean = (a) => a.slice(Math.max(0, at - n + 1), at + 1).reduce((x, y) => x + y, 0) / n;
            atPeak[k][name] = { D: mean(res.dTrace), I: mean(res.iTrace) };
        }
        console.log(`[takeLplc2Subunits] w = ${k} done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 19", tuning: "cos2", lpi: L.LPI, territoryPixels: Object.fromEntries(Object.entries(territories).map(([a, v]) => [a, v.length])), frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, byW, atPeak }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 19 --read)`); process.exit(0);
}
if (round === "17") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const res = { edge: {}, square: {} };
    for (const kind of ["edge", "square"]) for (const t of L.ISOTROPY.directions) { res[kind][t] = L.ISOTROPY.phases.map((p) => L.isoScore(kind, t, p)); console.log(`[takeLplc2Subunits] ${kind} ${t} done`); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 17", isotropy: L.ISOTROPY, frame: L.FRAME, field: L.BALANCE.field, ...res }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 17 --read)`); process.exit(0);
}
if (round === "15") {
    if (fs.existsSync(out)) { console.error(`[takeLplc2Subunits] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const M = L.masks(), shapes = { whole: L.fieldMask(), ring: L.surroundMask(M) }, n = Math.round(L.PEAK_WINDOW_S / L.FRAME.step), frames = {};
    for (const name of L.STIMULI7) frames[name] = L.stimulus(name).frames;
    const result = {};
    for (const [shape, mask] of Object.entries(shapes)) {
        const cal = L.respond(frames[L.BALANCE.calibration], M, { tuning: "cos2", surround: { idx: mask.idx, weight: 0 } }), ratios = shape === "whole" ? L.BALANCE.ratios : L.BALANCE.ratios.filter((r) => r > 0);
        const w = {}, byR = {}, atPeak = {};
        for (const r of ratios) {
            const k = rName(r); w[k] = L.weightFor(cal.dTrace, cal.eTrace, r); byR[k] = {}; atPeak[k] = {};
            for (const name of L.STIMULI7) {
                const res = L.respond(frames[name], M, { tuning: "cos2", surround: { idx: mask.idx, weight: w[k] } }); byR[k][name] = res.peak;
                let best = -Infinity, at = 0, sw = 0; for (let i = 0; i < res.trace.length; i++) { sw += res.trace[i]; if (i >= n) sw -= res.trace[i - n]; if (i >= n - 1 && sw > best) { best = sw; at = i; } }
                const mean = (a) => a.slice(Math.max(0, at - n + 1), at + 1).reduce((x, y) => x + y, 0) / n;
                atPeak[k][name] = { D: mean(res.dTrace), I: w[k] * mean(res.eTrace) };
            }
            console.log(`[takeLplc2Subunits] ${shape} r = ${k} done`);
        }
        result[shape] = { pixels: mask.idx.length, w, byR, atPeak };
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 15", tuning: "cos2", balance: L.BALANCE, frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, ...result }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${rel(out)} -- commit it before reading it (--round 15 --read)`); process.exit(0);
}
// 2026-11-26 -- --round 9: Part 9's wide-suppression round (Part 7's cell less w x the surround's motion energy) to brain/lplc2SurroundRun.json, with each stimulus's surround energy over its peak window
if (round === "9") {
    const M = L.masks(), sur = L.surroundMask(M), responses = {}, energyAtPeak = {}, n = Math.round(L.PEAK_WINDOW_S / L.FRAME.step);
    for (const name of L.STIMULI7) { const r = L.respond(L.stimulus(name).frames, M, { tuning: "cos2", surround: sur }); responses[name] = r.peak;
        let best = -Infinity, at = 0, sw = 0; for (let i = 0; i < r.trace.length; i++) { sw += r.trace[i]; if (i >= n) sw -= r.trace[i - n]; if (i >= n - 1 && sw > best) { best = sw; at = i; } }
        energyAtPeak[name] = r.eTrace.slice(Math.max(0, at - n + 1), at + 1).reduce((a, b) => a + b, 0) / n; console.log(`[takeLplc2Subunits] ${name} done`); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 9", tuning: "cos2", surround: { ...L.SURROUND, pixels: sur.idx.length }, frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, responses, surroundEnergyAtPeak: energyAtPeak }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${path.relative(ENG, out).replace(/\\/g, "/")} -- commit it before reading it`); process.exit(0);
}
if (round === "7") {
    const M = L.masks(), responses = {}, part5 = {}, zhao = {};
    for (const name of L.STIMULI7) { const s = L.stimulus(name); responses[name] = L.respond(s.frames, M, { tuning: "cos2" }).peak; console.log(`[takeLplc2Subunits] ${name} done`);
        if (name === "S11") { part5.S11 = L.respond(s.frames, M).peak; zhao.S11 = L.respondZhao(s.frames).activeFrames; } }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 7", tuning: "cos2", frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, responses, part5ModelOnS11: part5, zhaoActiveFramesOnS11: zhao }, null, 1) + "\n");
    console.log(`[takeLplc2Subunits] wrote ${path.relative(ENG, out).replace(/\\/g, "/")} -- commit it before reading it`); process.exit(0);
}
const M = L.masks(), responses = {}, zhao = {};
for (const name of L.STIMULI) {
    const s = L.stimulus(name);
    responses[name] = L.respond(s.frames, M).peak;
    zhao[name] = L.respondZhao(s.frames).activeFrames;
    console.log(`[takeLplc2Subunits] ${name} done`);
}
fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 5", frame: L.FRAME, subunits: L.SUBUNITS, stim: L.STIM, peakWindowS: L.PEAK_WINDOW_S, responses, zhaoActiveFrames: zhao }, null, 1) + "\n");
console.log(`[takeLplc2Subunits] wrote ${path.relative(ENG, out).replace(/\\/g, "/")} -- commit it before reading it`);
