// WebGLEngine/tools/ship/headToHead153-selfcheck.mjs -- the gate for Round H153 (FlyWire annotations against our neurons).
// The annotations table never enters the tree (no licence file), so the round is held on a made-up table with the registered columns:
// parsing, the 783-only GRN filter, the three checks and A/B/C sit on their bars.
// Sabotages (scratch worktree, each restored), all red by name on the first run: S1 no 783 filter on the GRN lists -> 2, 3, 3b; S2 repeated
// root_ids allowed -> 3b; S3 the 99% cover strict -> 3b; S4 A on one side only -> 3; S5 A ignores the cell type -> 3; S6 B on any GRN ->
// 3; S7 C on GABA only -> 1, 3; S8 check 2 accepts any water count -> 3b; S9 the hash ignored -> 3b; S10 columns read by position -> 2,
// 2b, 3, 3b.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead153.mjs";
import * as F from "../../brain/flywireData.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H153, REGISTERED"));
ok("1 the pin is the registered commit, size and sha256; 139,248 rows; 99% cover; GABA or glutamate; Shiu's MN9; the file is named outside the tree only",
   H.COMMIT === "a83b2776d60d5764cef36b927f5f9679c16c47a2" && H.ANNOT_PIN.annotations.bytes === 31720298 && H.ANNOT_PIN.annotations.sha256 === "b214970b55d2fbe0853bba536fdcb9e28730f4eb7ab06f600491df795da683cd"
   && H.ANNOT_PIN.annotations.url.includes(H.COMMIT) && H.ROWS === 139248 && H.COVER === 0.99 && H.INHIB_NT.join() === "gaba,glutamate" && H.SHIU_MN9 === F.MN9.right
   && sec.includes(H.COMMIT) && sec.includes(H.ANNOT_PIN.annotations.sha256) && /never committed/.test(sec)
   && !fs.readdirSync(path.join(ENG, "brain/rig-results")).some((f) => /\.tsv$/i.test(f)));

// a made-up table: header in a different column order, the registered ids, plus filler
const R = ["r1", "r2", "r3"], ids = { sugar: [...F.SUGAR_GRN_630], water: [...F.WATER_GRN], mn9: [F.MN9.left, F.MN9.right], h151: Array.from({ length: 14 }, (_, k) => "h" + k), R };
const notInCon = F.SUGAR_GRN_630[20];
const head = ["top_nt", "root_id", "extra", "cell_type", "side", "cell_class", "super_class"];
const row = (o) => head.map((c) => o[c] ?? "").join("\t");
const mkTable = (edit = {}) => {
    const rows = [];
    for (const id of [...ids.sugar.slice(0, 20), ...ids.water]) rows.push({ root_id: id, side: "left", super_class: "sensory", cell_class: "gustatory", cell_type: "GRN", top_nt: "acetylcholine" });
    rows.push({ root_id: F.MN9.left, side: "left", super_class: "motor", cell_class: "x", cell_type: "MN9", top_nt: "acetylcholine" });
    rows.push({ root_id: F.MN9.right, side: "right", super_class: "motor", cell_class: "x", cell_type: "MN9", top_nt: "acetylcholine" });
    for (const id of ids.h151) rows.push({ root_id: id, side: "left", super_class: "central", cell_type: "CBx", top_nt: "acetylcholine" });
    for (const id of R) rows.push({ root_id: id, side: "right", super_class: "central", cell_type: "CBy", top_nt: "gaba" });
    for (const [id, o] of Object.entries(edit)) { const k = rows.findIndex((x) => x.root_id === id); if (o === null) rows.splice(k, 1); else Object.assign(rows[k], o); }
    return [head.join("\t"), ...rows.map(row)].join("\n") + "\n";
};
const con = [...ids.sugar.slice(0, 20), ...ids.water, ...ids.mn9, ...ids.h151, ...R];
const run = (text, connectome = con) => { const t = H.parseTsv(text), r = H.readOn(t, connectome, { ids }), c = H.checks(r, { rows: t.rows }); return { t, r, c, v: H.verdictOf(r, c) }; };
const g = run(mkTable());
ok("2 a table in another column order parses by name; the sugar id absent from the connectome is dropped, not reported missing; all checks pass; CONSISTENT",
   g.t.rows === 57 && g.t.distinct && g.r.counts.sugar === 20 && !g.r.missing.includes(notInCon) && g.c.every((x) => x.ok) && g.v.verdict === "CONSISTENT" && g.v.shiuSide === "right", JSON.stringify(g.c.filter((x) => !x.ok)));
ok("2b a table missing a needed column is refused", (() => { try { H.parseTsv("root_id\tside\n1\tleft\n"); return false; } catch (e) { return /missing columns/.test(e.message); } })());
const m1 = run(mkTable({ [F.MN9.left]: { cell_type: "CB0701" } })), m2 = run(mkTable({ [F.MN9.left]: { side: "right" } }));
const b1 = run(mkTable({ [F.WATER_GRN[3]]: { cell_class: "mechanosensory" } })), c1 = run(mkTable({ r2: { top_nt: "acetylcholine" } })), c2 = run(mkTable({ r3: { top_nt: "glutamate" } }));
ok("3 A fails on a cell type without MN9 or two MN9 on one side; B fails on one non-gustatory GRN; C fails on one acetylcholine inhibitor and glutamate passes; failures are named",
   m1.v.verdict === "NOT CONSISTENT: A (MN9)" && m2.v.verdict === "NOT CONSISTENT: A (MN9)" && b1.v.verdict === "NOT CONSISTENT: B (GRNs)" && b1.v.gustatory === 37
   && c1.v.verdict === "NOT CONSISTENT: C (transmitter)" && c1.v.inhibNt === 2 && c2.v.verdict === "CONSISTENT"
   && run(mkTable({ [F.MN9.left]: { cell_type: "CB0701" }, r1: { top_nt: "dopamine" } })).v.verdict === "NOT CONSISTENT: A (MN9), C (transmitter)");
const gone = run(mkTable({ r1: null })), goneW = run(mkTable({ [F.WATER_GRN[0]]: null }), con.filter((x) => x !== F.WATER_GRN[0]));
const dupText = mkTable() + row({ root_id: "r1", side: "left", top_nt: "gaba" }) + "\n", dup = run(dupText);
const lowCover = run(mkTable(), [...con, ...Array.from({ length: 2 }, (_, k) => "x" + k)]);
const atCover = (() => { const t = H.parseTsv(mkTable()), extra = Array.from({ length: 1 }, (_, k) => "y" + k), r = H.readOn(t, [...con, ...Array(42).fill(con[0]), ...extra], { ids }); return { cover: r.cover, ok: H.checks(r, { rows: t.rows })[2].ok }; })();
ok("3b a named id missing fails check 2; a GRN missing from the connectome too leaves 17 water and fails check 2; a repeated root_id fails check 1; under 99% cover fails check 3 and exactly 99% passes; a bad hash fails check 1; each NOT WEIGHED",
   !gone.c[1].ok && gone.r.missing.join() === "r1" && !goneW.c[1].ok && goneW.r.counts.water === 17 && !dup.c[0].ok && !lowCover.c[2].ok && atCover.ok && Math.abs(atCover.cover - 0.99) < 1e-12
   && !H.checks(g.r, { hashesOk: false, rows: g.t.rows })[0].ok && [gone, goneW, dup, lowCover].every((x) => x.v.verdict === "NOT WEIGHED"), JSON.stringify(atCover));
ok("3c H152's R comes from its committed result (19 ids) and H151's 14 from its module", H.h152R().length === 19 && H.named().h151.length === 14 && H.named().R.length === 19);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead153Cmd.mjs"), "utf8");
ok("4 the command exports nothing, fetches only through the pinned fetcher with the annotation pin, and writes H153's own file",
   !/^export /m.test(cmd) && /ensureData\(\{ repoRoot, pins: H\.ANNOT_PIN/.test(cmd) && /head-to-head153/.test(cmd) && !/14[0-9]|15[0-24-9]/.test(cmd));
// 2026-12-22 (brain/BRANCH_EXPORTS_2026-12-22.md, step 3): other files read this export and no gate had named it.
//   Broken once, red by name: headToHead153.mjs "RAISERS.includes" made "CUTTERS.includes".
{ const { CUTTERS, RAISERS } = await import("./headToHead151.mjs"), named = [...CUTTERS.slice(0, 3), ...RAISERS], swap = (id) => (/^h[0-4]$/.test(id) ? named[Number(id.slice(1))] : id), T3 = H.parseTsv(mkTable().replace(/(?<=\t)h[0-4](?=\t)/g, swap)), r3 = H.readOn(T3, con.map(swap), { ids: { ...ids, h151: ids.h151.map(swap) } }), c3 = H.checks(r3, { rows: T3.rows }), v3 = H.verdictOf(r3, c3);
  const t = H.report({ ...r3, checks: c3, verdict: v3 }), after = (k) => { const i = t.findIndex((l) => l.startsWith("[h153] " + k)); let n = 0; while (/^    /.test(t[i + 1 + n] || "")) n++; return n; };
  ok("5 report lists the two MN9 with side, class, type and transmitter, H151's cutters and raisers, every recruited inhibitor, and ends with the verdict", after("MN9:") === 2 && after("H151's top three") === 3 && after("H151's raisers") === 2 && t.some((l) => l.startsWith("    " + CUTTERS[0] + "  left  central")) && after("H152's") === R.length && t.includes(`    ${F.MN9.left}  left  motor / x  type MN9  nt acetylcholine`) && t.at(-1) === "[h153] CONSISTENT" && !/undefined|NaN/.test(t.join()) && H.report({ notRun: "no data" }).join() === "[h153] NOT RUN: no data", `${after("H151's raisers")} raisers, ${after("H152's")} inhibitors`); }
console.log(fails ? `headToHead153-selfcheck: ${fails} FAILED` : "headToHead153-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
