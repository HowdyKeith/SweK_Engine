// WebGLEngine/brain/crabOrder42Agg.mjs -- aggregates stealth Round 42 (a collision-course contrast ordering with the full model; derived from crabMotionTex39Agg.mjs), written BEFORE any of its runs were read (brain/STEALTH_ROUNDS_WIP.md), written BEFORE any of its runs were read.
//   node brain/crabOrder42Agg.mjs S1|S2 -> reads brain/crabOrder42Runs/<S>_wc<c>.json (5 contrasts), fits the readout on the Grey trials, prints the 15 cells, C1-C4, the log-likelihoods against the plain null and the in-sample two-constant null, and the verdict for S1.
// The readout, r and the null are Round 31's (brain/crabReadout31Agg.mjs), as copied into brain/crabGain32Agg.mjs; both files stay as they were read.
import fs from "node:fs";
const D = "brain/crabOrder42Runs/", CS = [0.2, 0.4, 0.6, 0.8, 1], HS = [0, 3, 10, 30, 100], STIMS = ["Grey", "Static stripes", "Moving stripes"];
const rOf = (size) => (size === null ? 0 : (74 - size) / 74), sig = (z) => 1 / (1 + Math.exp(-z));
const trials = fs.readFileSync("vendor/santon2025/Treadmill_data.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((f) => ({ stim: f[0], c: Number(f[3]), y: Number(f[6]) }));
const SETS = { S1: { g: 100, h: 3, kappa: 30, q: 100 }, S2: { g: 100, h: 1, kappa: 30, q: 300 } };
const load = (name) => { const S = SETS[name], r = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }, ra = { Grey: {}, "Static stripes": {}, "Moving stripes": {} }; for (const c of CS) { const j = JSON.parse(fs.readFileSync(`${D}${name}_wc${c}.json`, "utf8")); if (j.g !== S.g || j.h !== S.h || j.kappa !== S.kappa || j.q !== S.q || j.wc !== c || j.az !== 67.5 || j.rv !== 0.8) throw new Error(`crabOrder42Agg: ${name} wc${c} does not match its setting or geometry`); r.Grey[c] = rOf(j.none); r["Static stripes"][c] = rOf(j.static); r["Moving stripes"][c] = rOf(j.moving); ra.Grey[c] = j.none; ra["Static stripes"][c] = j.static; ra["Moving stripes"][c] = j.moving; } return { r, ra }; };
function fit(r) {   // Newton's method on the Grey trials only
    const grey = trials.filter((t) => t.stim === "Grey"); let a = 0, b = 0;
    for (let it = 0; it < 100; it++) {
        let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0;
        for (const t of grey) { const x = r.Grey[t.c], p = sig(a + b * x), w = p * (1 - p); ga += t.y - p; gb += (t.y - p) * x; haa += w; hab += w * x; hbb += w * x * x; }
        const det = haa * hbb - hab * hab; if (!(Math.abs(det) > 1e-12)) break;
        const da = (hbb * ga - hab * gb) / det, db = (haa * gb - hab * ga) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break;
    }
    return { a, b, P: (stim, c) => sig(a + b * r[stim][c]) };
}
const ll = (p, y) => Math.log(Math.min(1 - 1e-9, Math.max(1e-9, y ? p : 1 - p)));
const obs = (stim, c) => { const s = trials.filter((t) => t.stim === stim && t.c === c); return s.reduce((x, t) => x + t.y, 0) / s.length; };
const name = process.argv[2]; if (!SETS[name]) { console.error("crabOrder42Agg: S1 or S2"); process.exit(2); }
{
    const { r, ra } = load(name), R = fit(r), G = (c) => R.P("Grey", c), S = (c) => R.P("Static stripes", c), M = (c) => R.P("Moving stripes", c);
    console.log(`${name} (g ${SETS[name].g}, h ${SETS[name].h}, kappa ${SETS[name].kappa}, q ${SETS[name].q}) at azimuth 67.5, r/v 0.8: readout a ${R.a.toFixed(4)} b ${R.b.toFixed(4)}`);
    console.log("contrast | alarm size (deg): grey static moving | r: grey static moving | predicted: grey static moving | observed: grey static moving");
    for (const c of CS) console.log(`${c.toFixed(1)} | ${STIMS.map((s) => (ra[s][c] === null ? "none" : ra[s][c].toFixed(1))).join(" ")} | ${STIMS.map((s) => r[s][c].toFixed(3)).join(" ")} | ${STIMS.map((s) => R.P(s, c).toFixed(3)).join(" ")} | ${STIMS.map((s) => obs(s, c).toFixed(3)).join(" ")}`);
    const C1 = G(0.2) <= G(0.6) + 0.05 && G(0.6) <= G(1) + 0.05;
    const C2 = G(0.2) - S(0.2) > 0.1 && G(0.2) - M(0.2) > 0.1 && Math.abs(S(0.2) - M(0.2)) <= 0.1;
    const C3 = [0.6, 0.8, 1].every((c) => Math.abs(G(c) - S(c)) <= 0.1);
    const C4 = [0.6, 0.8, 1].filter((c) => G(c) - M(c) > 0.1).length >= 2;
    let llM = 0, llN = 0; for (const t of trials) { if (t.stim === "Grey") continue; llM += ll(R.P(t.stim, t.c), t.y); llN += ll(obs("Grey", t.c), t.y); }
    const FSx = Array.from({ length: 200 }, (_, i) => (i + 1) / 100), cl = (p) => Math.min(0.999, Math.max(0.001, p)), frac = (stim) => { const set = trials.filter((t) => t.stim === stim); let bf = FSx[0], bl = -Infinity; for (const x of FSx) { const l = set.reduce((a, t) => a + ll(cl(x * obs("Grey", t.c)), t.y), 0); if (l > bl + 1e-12) { bl = l; bf = x; } } return bf; }, sF = frac("Static stripes"), fF = frac("Moving stripes");
    let l2 = 0; for (const t of trials) { if (t.stim === "Grey") continue; l2 += ll(cl((t.stim === "Static stripes" ? sF : fF) * obs("Grey", t.c)), t.y); }
    console.log(`C1 ${C1} (reported) | C2 ${C2} (${(G(0.2) - S(0.2)).toFixed(3)}, ${(G(0.2) - M(0.2)).toFixed(3)}, ${Math.abs(S(0.2) - M(0.2)).toFixed(3)}) | C3 ${C3} (${[0.6, 0.8, 1].map((c) => (G(c) - S(c)).toFixed(3)).join(", ")}) | C4 ${C4} (${[0.6, 0.8, 1].map((c) => (G(c) - M(c)).toFixed(3)).join(", ")})`);
    console.log(`striped trials: log-likelihood ${llM.toFixed(2)} under the predictions; plain null ${llN.toFixed(2)} (${llM > llN ? "better" : "worse"} by ${Math.abs(llM - llN).toFixed(2)}); two-constant null in-sample (s ${sF.toFixed(2)}, f ${fF.toFixed(2)}) ${l2.toFixed(2)} (${llM > l2 ? "better" : "worse"} by ${Math.abs(llM - l2).toFixed(2)})`);
    console.log(`predicted moving rate at contrast 0.2: ${M(0.2).toFixed(3)} (observed ${obs("Moving stripes", 0.2).toFixed(3)}); static ${S(0.2).toFixed(3)} (observed ${obs("Static stripes", 0.2).toFixed(3)})`);
    // Round 29's version on the alarm-size response r (not the probability)
    const g = (c) => r.Grey[c], s_ = (c) => r["Static stripes"][c], m_ = (c) => r["Moving stripes"][c], near = (a, b, t) => Math.abs(a - b) <= t;
    const c1 = g(0.2) <= g(0.6) + 0.05 && g(0.6) <= g(1) + 0.05, c2 = g(0.2) - s_(0.2) > 0.1 && g(0.2) - m_(0.2) > 0.1 && near(s_(0.2), m_(0.2), 0.1), c3 = [0.6, 0.8, 1].every((c) => near(g(c), s_(c), 0.1)), c4 = [0.6, 0.8, 1].filter((c) => g(c) - m_(c) > 0.1).length >= 2;
    console.log(`side table, Round 29's C1-C4 on the alarm-size response r: C1 ${c1} C2 ${c2} C3 ${c3} C4 ${c4}`);
    const failed = [["C2", C2], ["C3", C3], ["C4", C4], ["the plain null", llM > llN], ["the two-constant null", llM > l2]].filter(([, v]) => !v).map(([k]) => k);
    console.log(`${name} ${failed.length ? `NOT SUPPORTED (${failed.join(", ")})` : "SUPPORTED"}${name === "S2" ? "  (S2 is reported, not decisive)" : ""}`);
}
