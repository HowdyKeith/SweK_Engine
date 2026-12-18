// WebGLEngine/tools/ship/headToHead161-selfcheck.mjs -- the gate for Round H161 (LB3b by side or by sugar's side; tonic inhibitors split).
// The connectome and annotations never enter the tree, so the round is held on a hand graph: the left LB3b inhibit the left MN9 and the
// right LB3b the right MN9 (so the LB3b opposite the sugar veto the MN9 the sugar drives); of two steady inhibitors, one synapses onto
// Shiu's MN9 and one does not. The verdict must be SIDE RELATIVE TO SUGAR; DIRECT BRAKE.
// Sabotages (2026-12-18, scratch worktree, each restored): S1 the split looking at the right MN9 only -> GREEN at first (no neuron in
// row 2 touched only the left MN9); row 2 now has one and S1 is red 2; S2 the cut read on Shiu's MN9 -> red 3, 4; S3 veto bar strict -> red 4;
// S4 side labels swapped -> red 3, 4; S5 brake bar strict -> red 4; S6 restoration measured from zero -> red 4; S7 split completeness
// unchecked -> red 4b; S8 M-only trials unchecked -> red 4b; S9 Shiu's two LB3b dropped from the left group -> GREEN at first (the hand
// graph's Shiu's 20 held no LB3b); two of them are LB3b now and S9 is red 3; S10 the finite check skipping Ci -> red 4b; S11 the wrong
// half silenced -> red 3. All eleven red by name.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead161.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import { armOf } from "./headToHead151.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H161, REGISTERED"));
ok("1 150 Hz, seeds 0-9, 12 right and 13 left LB3b, veto 50%, brake 0.8; the registration says so",
   H.HZ === 150 && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9" && H.STEPS === 10000 && H.RIGHT_LB3B === 12 && H.LEFT_LB3B === 13 && H.VETO === 0.5 && H.BRAKE === 0.8 && H.SHIU_MN9 === F.MN9.right
   && /at least 50% from M alone/.test(sec) && /restoration is at least 0\.8/.test(sec) && /12 right and 13 left LB3b/.test(sec));
const ref = H.references();
ok("1b the references read H159's M and M-only trials and H160's C, veto and C-silenced rates", ref.M.length === 20 && ref.mOnly.length === 10 && ref.C.length === 200 && ref.veto === 13.3 && ref.vetoC === 66.1);

// 2. the hand graph
const sug = F.SUGAR_GRN_630.filter((id) => id !== "720575940620900446"), good = Array.from({ length: 20 }, (_, k) => "g" + String(k).padStart(2, "0"));
const rb = ["rb0", "rb1", "rb2"], lb = ["lb0", "lb1"];
const names = [...sug, ...good, ...rb, ...lb, "PL", "PR", "QL", "QR", "ICd", "ICi", "Z", F.MN9.left, F.MN9.right];
const ix = new Map(names.map((id, i) => [id, i])), pre = [], post = [], cnt = [], syn = (a, b, c) => { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); };
for (const s of sug) syn(s, "PL", 6);
for (const r of good) syn(r, "PR", 6);
for (const r of rb) syn(r, "QR", 40);
for (const r of lb) syn(r, "QL", 40);
syn("PL", F.MN9.right, 150); syn("PR", F.MN9.left, 150); syn("PL", "ICd", 150); syn("PL", "ICi", 150);
syn("QR", F.MN9.right, -120); syn("QL", F.MN9.left, -250); syn("ICd", F.MN9.right, -60); syn("ICi", "Z", -1);
const graph = { index: ix, ids: names.map(String), net: L.buildNet(names.length, pre, post, cnt) };
const gus = (side, type) => ({ side, cell_type: type, cell_class: "gustatory", nerve: "MxLbN" }), rel = (side, type) => ({ side, cell_type: type, cell_class: "", nerve: "" });
const ann = new Map([...sug.map((id, k) => [id, gus("left", k < 2 ? "LB3b" : "LB3c")]), ...good.map((id) => [id, gus("right", "LB3c")]), ...rb.map((id) => [id, gus("right", "LB3b")]), ...lb.map((id) => [id, gus("left", "LB3b")]),
    ["PL", rel("left", "P")], ["PR", rel("right", "P")], ["QL", rel("left", "Q")], ["QR", rel("right", "Q")], ["ICd", rel("left", "I")], ["ICi", rel("left", "I")], ["Z", rel("left", "Zt")]]);
const ml = ix.get(F.MN9.left), mr = ix.get(F.MN9.right);
const sp = H.splitDirect(graph, ["ICi", "ICd", "QL", "PL", "Z"], ml, mr);
ok("2 splitDirect puts a neuron with any synapse onto either MN9 (left or right) in the direct half and keeps the order", sp.direct.join() === "ICd,QL,PL" && sp.indirect.join() === "ICi,Z");
const o = { steps: 3000, step: L.stepCpuActive, ml, mr }, seeds = [0, 1, 2], rate = (ids) => { const x = new Float64Array(names.length); for (const id of ids) x[ix.get(id)] = 150; return x; };
const veto = armOf(graph, rate([...sug, ...rb]), [], seeds, o), vetoC = armOf(graph, rate([...sug, ...rb]), [ix.get("ICd"), ix.get("ICi")], seeds, o);
const rd = H.readOn(graph, ann, { steps: 3000, seeds, C: ["ICd", "ICi"] });
const href = { M: good, mOnly: rd.mOnly.trials, C: ["ICi", "ICd"], veto: veto.shiu, vetoC: vetoC.shiu };
const cks = H.checks({ ...rd, rightLB3b: 12, leftLB3b: 13 }, { ref: href }), v = H.verdictOf(rd, cks, { ref: href });
ok("3 on the hand graph M is the twenty good; the left LB3b group includes Shiu's two (as registered); C splits into ICd (direct) and ICi; the left LB3b veto M's MN9 and the right do not; SIDE RELATIVE TO SUGAR; DIRECT BRAKE",
   rd.M.join() === good.join() && rd.leftLB3b === 4 && rd.rightLB3b === 3 && rd.Cd.join() === "ICd" && rd.Ci.join() === "ICi" && cks.every((c) => c.ok) && v.verdict === "SIDE RELATIVE TO SUGAR; DIRECT BRAKE",
   JSON.stringify({ m: rd.mOnly.other, mR: rd.mRight.other, mL: rd.mLeft.other, veto: veto.shiu, vetoC: vetoC.shiu, cd: rd.vetoCd.shiu, ci: rd.vetoCi.shiu, v: v.verdict }));
let used = ""; H.readOn(graph, ann, { steps: 10, seeds: [0], C: ["ICd"], step: (...x) => { used = "custom"; return L.stepCpu(...x); } });
ok("3b readOn steps with the step it is given; the registered default is stepCpuActive and the default C is H160's", used === "custom"
   && /step = L\.stepCpuActive, mn9 = F\.MN9, C = references\(\)\.C/.test(fs.readFileSync(path.join(ENG, "tools/ship/headToHead161.mjs"), "utf8")));

// 4. verdicts and checks on made-up readings
const T = (l, r) => Array.from({ length: 10 }, () => [l, r]), arm = (shiu, other) => ({ trials: T(other, shiu), finite: true, shiu, other });
const R0 = { M: ["m"], mOnly: T(100, 40), C: ["a", "b"], veto: 10, vetoC: 60 };
const mk = (mR, mL, cd, ci) => ({ n: 1, mn9: { found: 2, shiuIsRight: true }, rightLB3b: 12, leftLB3b: 13, M: ["m"], Cd: ["a"], Ci: ["b"], C: ["a", "b"],
    mOnly: arm(40, 100), mRight: arm(40, mR), mLeft: arm(40, mL), vetoCd: arm(cd, 5), vetoCi: arm(ci, 5) });
const vd = (r) => H.verdictOf(r, H.checks(r, { ref: R0 }), { ref: R0 }).verdict;
ok("4 a cut of exactly 50% vetoes and 49% does not; the four side labels; a restoration of exactly 0.8 brakes and below does not; SHARED when neither",
   vd(mk(51, 50, 50, 10)) === "SIDE RELATIVE TO SUGAR; DIRECT BRAKE" && vd(mk(50, 51, 10, 50)) === "FIXED SIDE; INDIRECT BRAKE" && vd(mk(50, 50, 50, 50)) === "BOTH VETO; DIRECT BRAKE, INDIRECT BRAKE"
   && vd(mk(51, 51, 49, 49)) === "NEITHER; SHARED" && vd(mk(51, 50, 49.9, 10)) === "SIDE RELATIVE TO SUGAR; SHARED");
const a = mk(51, 50, 50, 10), chk = (r, rr = R0) => H.checks(r, { ref: rr });
const b = mk(51, 50, 50, 10); b.leftLB3b = 12; const c = mk(51, 50, 50, 10); c.mn9.shiuIsRight = false; const d = mk(51, 50, 50, 10); d.Ci = ["a"]; d.Cd = ["a"];
const e = mk(51, 50, 50, 10); e.Ci = []; const g = mk(51, 50, 50, 10); g.vetoCi.finite = false; const h = mk(51, 50, 50, 10); h.mLeft.finite = false;
ok("4b another M or M-only off H159 fails check 2; 12 left LB3b or the wrong MN9 fails check 1; an overlapping or incomplete split, or a member put in the wrong half, fails check 3; a non-finite arm fails check 4; all NOT WEIGHED",
   chk(a).every((x) => x.ok) && !chk(a, { ...R0, M: ["x"] })[1].ok && !chk(a, { ...R0, mOnly: T(100, 41) })[1].ok && !chk(b)[0].ok && !chk(c)[0].ok && !chk(d)[2].ok && !chk(e)[2].ok
   && !H.checks(a, { ref: R0, directOf: (id) => id === "b" })[2].ok && H.checks(a, { ref: R0, directOf: (id) => id === "a" })[2].ok && !chk(g)[3].ok && !chk(h)[3].ok
   && [b, c, d, e, g, h].every((r) => vd(r) === "NOT WEIGHED"));
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead161Cmd.mjs"), "utf8");
ok("5 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H161's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head161/.test(cmd) && !/160/.test(cmd));
console.log(fails ? `headToHead161-selfcheck: ${fails} FAILED` : "headToHead161-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
