// WebGLEngine/tools/ship/headToHead156-selfcheck.mjs -- the gate for Round H156 (CB0493's partner and the other MN9).
// The connectome and annotations never enter the tree, so the round is held on a hand graph and hand annotations with the registered
// ids: partners are found by type and opposite side, synapses are summed, and MIRRORED / PARTIAL / ONE-SIDED / NO PARTNER / NOT A PAIR
// sit on their bars (141, 29 and 28 synapses).
// Sabotages (scratch worktree, each restored): S1 the 141 bar strict -> 3, 3c; S2 the 28 bar inclusive -> 3b; S3 same-side neurons as
// partners -> 3c; S5 only the first edge summed -> 2b, 3, 3b, 3c; S6 graded on Shiu's MN9 -> 3, 3b, 3c; S7 the type check dropped -> 3d;
// S8 281 within 5 accepted -> 3d; S9 the hash ignored -> 3d; S10 two partners accepted -> 3c. One went 0 red and cannot go red: S4 (the
// focus not excluded from its own partners) -- a neuron is never on the opposite side to itself, so the clause is redundant.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead156.mjs";
import * as F from "../../brain/flywireData.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H156, REGISTERED"));
ok("1 the registered ids, types and bars: 281 synapses, MIRRORED at 141, PARTIAL from 29, ONE-SIDED at 28 or fewer; Shiu's MN9 and the other",
   H.CB === "720575940632252743" && H.DN === "720575940627099338" && H.CB_TYPE === "CB0493" && H.DN_TYPE === "DNge062" && H.SHIU_MN9 === F.MN9.right && H.OTHER_MN9 === F.MN9.left
   && H.CB_SYN === 281 && H.HALF === 141 && H.TENTH === 28 && /at least 141 synapses/.test(sec) && /29 to 140/.test(sec) && /28 or fewer/.test(sec));
const ann = H.parseAnnotations("x\tcell_type\troot_id\tstatus\tside\n1\tCB0493\t42\t\tleft\n2\tDNge062\t43\toutlier_seg\tright\n");
ok("2 annotations parse by column name (any order); a missing column is refused; the completeness file maps id to its flag",
   ann.get("42").cell_type === "CB0493" && ann.get("42").side === "left" && ann.get("43").status === "outlier_seg"
   && (() => { try { H.parseAnnotations("root_id\tside\n1\tleft\n"); return false; } catch (e) { return /missing columns/.test(e.message); } })()
   && H.parseCompleted(",Completed\n42,True\n43,False\n").get("43") === "False");
const sn = L.buildNet(3, [0, 0, 0, 1], [2, 2, 1, 2], [3, 4, 9, -2]);
ok("2b synapses onto a target are summed over every edge, signed", H.synOnto(sn, 0, 2) === 7 && H.synOnto(sn, 1, 2) === -2 && H.synOnto(sn, 2, 0) === 0);

// 3. a hand graph: the focus CB0493 (left) onto Shiu's MN9 281; a partner CB0493 (right) onto the other MN9 n; DNge062 likewise
const build = (n, extra = []) => {
    const ids = [H.CB, "P", H.DN, "Q", H.SHIU_MN9, H.OTHER_MN9, ...extra.map((e) => e.id)], ix = new Map(ids.map((id, i) => [id, i])), pre = [], post = [], cnt = [];
    const syn = (a, b, c) => { if (c) { pre.push(ix.get(a)); post.push(ix.get(b)); cnt.push(c); } };
    syn(H.CB, H.SHIU_MN9, 200); syn(H.CB, H.SHIU_MN9, 81); syn(H.CB, H.OTHER_MN9, 10); syn("P", H.OTHER_MN9, n); syn("P", H.SHIU_MN9, 11);
    syn(H.DN, H.SHIU_MN9, 561); syn("Q", H.OTHER_MN9, 631);
    for (const e of extra) syn(e.id, H.OTHER_MN9, e.n);
    const a = new Map([[H.CB, { side: "left", cell_type: "CB0493", status: "" }], ["P", { side: "right", cell_type: "CB0493", status: "" }],
        [H.DN, { side: "left", cell_type: "DNge062", status: "" }], ["Q", { side: "right", cell_type: "DNge062", status: "" }],
        [H.SHIU_MN9, { side: "right", cell_type: "CB0701", status: "" }], [H.OTHER_MN9, { side: "left", cell_type: "CB0701", status: "" }],
        ...extra.map((e) => [e.id, { side: e.side, cell_type: "CB0493", status: "" }])]);
    return { graph: { index: ix, ids, net: L.buildNet(ids.length, pre, post, cnt) }, ann: a };
};
const done = new Map([[H.CB, "True"], ["P", "True"]]);
const vdOf = (n, extra) => { const b = build(n, extra), r = H.readOn(b.graph, b.ann, done), c = H.checks(r); return { r, c, v: H.verdictOf(r, c) }; };
const m = vdOf(141);
ok("3 on the hand graph the focus makes 281 onto Shiu's MN9 (summed over two edges), the partner is found by type and opposite side, and 141 onto the other MN9 reads MIRRORED; DNge062's partner is found too",
   m.c.every((x) => x.ok) && m.r.cbFocus.ontoShiu === 281 && m.v.verdict === "MIRRORED" && m.v.partners.join() === "P" && m.v.partnerOntoOther === 141 && m.v.dnPartners.join() === "Q"
   && m.r.cb.length === 2 && m.r.cbFocus.completed === "True" && m.r.dnFocus.completed === null, JSON.stringify(m.v));
ok("3b 140 and 29 read PARTIAL; 28 and 0 read ONE-SIDED", vdOf(140).v.verdict === "PARTIAL" && vdOf(29).v.verdict === "PARTIAL" && vdOf(28).v.verdict === "ONE-SIDED" && vdOf(0).v.verdict === "ONE-SIDED");
const noP = (() => { const b = build(141); b.ann.set("P", { side: "left", cell_type: "CB0493", status: "" }); const r = H.readOn(b.graph, b.ann, done); return H.verdictOf(r, H.checks(r)); })();
const two = vdOf(141, [{ id: "P2", side: "right", n: 5 }]), sameSide = vdOf(141, [{ id: "P3", side: "left", n: 500 }]), center = vdOf(141, [{ id: "P4", side: "center", n: 500 }]);
ok("3c a second CB0493 on the same side is not a partner (NO PARTNER when it is the only other one); two on the opposite side read NOT A PAIR; a same-side or center one beside a true partner leaves MIRRORED",
   noP.verdict === "NO PARTNER" && two.v.verdict === "NOT A PAIR: 2 CB0493 on the opposite side" && sameSide.v.verdict === "MIRRORED" && center.v.verdict === "MIRRORED");
const bad = (edit) => { const b = build(141); edit(b); const r = H.readOn(b.graph, b.ann, done); return { c: H.checks(r), v: H.verdictOf(r, H.checks(r)) }; };
const wrongType = bad((b) => b.ann.set(H.DN, { side: "left", cell_type: "DNge063", status: "" })), noAnn = bad((b) => b.ann.delete(H.OTHER_MN9));
const notInCon = (() => { const b = build(141); b.graph.index.delete(H.CB); const r = H.readOn(b.graph, b.ann, done); return { c: H.checks(r), v: H.verdictOf(r, H.checks(r)) }; })();
const syn280 = (() => { const b = build(141), net = b.graph.net, i = b.graph.index.get(H.CB); for (let k = net.rowPtr[i]; k < net.rowPtr[i + 1]; k++) if (net.cnt[k] === 81) net.cnt[k] = 80; const r = H.readOn(b.graph, b.ann, done); return { c: H.checks(r), v: H.verdictOf(r, H.checks(r)) }; })();
ok("3d a wrong type or a missing annotation or a neuron absent from the connectome fails check 2; 280 synapses fails check 3; a bad hash fails check 1; each NOT WEIGHED",
   !wrongType.c[1].ok && !noAnn.c[1].ok && !notInCon.c[1].ok && !syn280.c[2].ok && !H.checks(m.r, { hashesOk: false })[0].ok
   && [wrongType, noAnn, notInCon, syn280].every((x) => x.v.verdict === "NOT WEIGHED") && H.verdictOf(m.r, H.checks(m.r, { hashesOk: false })).verdict === "NOT WEIGHED");
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead156Cmd.mjs"), "utf8");
ok("4 the command exports nothing, fetches the connectome and H153's annotation pin only through the pinned fetcher, and writes H156's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, log \}\)/.test(cmd) && /ensureData\(\{ repoRoot, pins: ANNOT_PIN/.test(cmd) && /head-to-head156/.test(cmd));
console.log(fails ? `headToHead156-selfcheck: ${fails} FAILED` : "headToHead156-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
