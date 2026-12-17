// WebGLEngine/tools/ship/headToHead153.mjs -- Round H153 (brain/HEAD_TO_HEAD.md): FlyWire's cell-type annotations (flyconnectome/
// flywire_annotations, 783 release; cite Schlegel et al. 2024, Dorkenwald et al. 2024, Matsliah et al. 2024, Berg et al. 2026,
// Tastekin et al. 2026) against our MN9, GRNs, H151's neurons and H152's recruited inhibitors. The table carries no licence file, so it
// is fetched on demand, hash-pinned, outside the tree, and never committed. The command is headToHead153Cmd.mjs.
import fs from "node:fs";
import * as F from "../../brain/flywireData.mjs";
import { NEURONS as H151_NEURONS, CUTTERS, RAISERS } from "./headToHead151.mjs";

export const COMMIT = "a83b2776d60d5764cef36b927f5f9679c16c47a2";
export const ANNOT_PIN = Object.freeze({ annotations: Object.freeze({ file: "Supplemental_file1_neuron_annotations_a83b277.tsv",
    url: `https://raw.githubusercontent.com/flyconnectome/flywire_annotations/${COMMIT}/supplemental_files/Supplemental_file1_neuron_annotations.tsv`,
    bytes: 31720298, sha256: "b214970b55d2fbe0853bba536fdcb9e28730f4eb7ab06f600491df795da683cd" }) });
export const ROWS = 139248, COVER = 0.99, SHIU_MN9 = "720575940660219265", INHIB_NT = Object.freeze(["gaba", "glutamate"]);
export const COLS = Object.freeze(["root_id", "side", "super_class", "cell_class", "cell_type", "top_nt"]);

/** The table as { rows, distinct, byId: Map(root_id -> { side, super_class, cell_class, cell_type, top_nt }) }. */
export function parseTsv(text) {
    const lines = text.split("\n").filter((l) => l.length), head = lines[0].split("\t"), at = COLS.map((c) => head.indexOf(c));
    if (at.some((k) => k < 0)) throw new Error("h153: missing columns " + COLS.filter((_, j) => at[j] < 0).join(","));
    const byId = new Map(); let rows = 0;
    for (let k = 1; k < lines.length; k++) {
        const f = lines[k].split("\t"); rows++;
        byId.set(f[at[0]], Object.fromEntries(COLS.slice(1).map((c, j) => [c, (f[at[j + 1]] ?? "").trim()])));
    }
    return { rows, distinct: byId.size === rows, byId };
}

/** H152's recruited set R, from its committed result. */
export function h152R(file = new URL("../../brain/rig-results/head-to-head152.json", import.meta.url)) {
    return JSON.parse(fs.readFileSync(file, "utf8")).sets.R.map((x) => x.id);
}

export function named({ R = h152R() } = {}) {
    return { sugar: [...F.SUGAR_GRN_630], water: [...F.WATER_GRN], mn9: [F.MN9.left, F.MN9.right], h151: [...H151_NEURONS], R };
}

export function readOn(table, connectomeIds, { ids: given = named() } = {}) {
    const get = (id) => ({ id, ...(table.byId.get(id) || { missing: true }) }), inCon = new Set(connectomeIds);
    // The GRN lists are Shiu's (630 release); one sugar id is not in the 783 connectome, so the rounds use the 20 that are.
    const ids = { ...given, sugar: given.sugar.filter((id) => inCon.has(id)), water: given.water.filter((id) => inCon.has(id)) };
    const all = [...new Set(Object.values(ids).flat())];
    let inTable = 0; for (const id of connectomeIds) if (table.byId.has(id)) inTable++;
    return { rows: table.rows, distinct: table.distinct, missing: all.filter((id) => !table.byId.has(id)), cover: inTable / (connectomeIds.length || 1), connectome: connectomeIds.length,
             mn9: ids.mn9.map(get), sugar: ids.sugar.map(get), water: ids.water.map(get), h151: ids.h151.map(get), R: ids.R.map(get), counts: Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, v.length])) };
}

export function checks(r, { hashesOk = true, rows = ROWS } = {}) {
    return [
        { name: `1 the file matches its pin; ${rows} rows; every root_id distinct`, ok: hashesOk && r.rows === rows && r.distinct === true, detail: `${r.rows} rows` },
        { name: "2 every named id is in the table (20 sugar, 18 water, 2 MN9, H151's 14, H152's R)", ok: r.missing.length === 0 && r.counts.sugar === 20 && r.counts.water === 18 && r.counts.mn9 === 2 && r.counts.h151 === 14 && r.counts.R >= 1,
          detail: r.missing.length ? "missing: " + r.missing.join(" ") : "" },
        { name: "3 at least 99% of the connectome's neurons are in the table", ok: r.cover >= COVER, detail: (100 * r.cover).toFixed(2) + "% of " + r.connectome },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const [a, b] = r.mn9, sides = new Set([a.side, b.side]);
    const A = a.cell_type.includes("MN9") && b.cell_type.includes("MN9") && sides.has("left") && sides.has("right");
    const grn = [...r.sugar, ...r.water], B = grn.every((x) => x.cell_class === "gustatory");
    const C = r.R.every((x) => INHIB_NT.includes(x.top_nt));
    const fail = [!A && "A (MN9)", !B && "B (GRNs)", !C && "C (transmitter)"].filter(Boolean);
    return { weighed: true, A, B, C, shiuSide: r.mn9.find((x) => x.id === SHIU_MN9).side, gustatory: grn.filter((x) => x.cell_class === "gustatory").length, grns: grn.length,
             inhibNt: r.R.filter((x) => INHIB_NT.includes(x.top_nt)).length, nR: r.R.length, strongest: r.h151.find((x) => x.id === CUTTERS[0]),
             verdict: fail.length ? "NOT CONSISTENT: " + fail.join(", ") : "CONSISTENT" };
}

const line = (x) => `${x.id}  ${x.side || "-"}  ${x.super_class || "-"} / ${x.cell_class || "-"}  type ${x.cell_type || "-"}  nt ${x.top_nt || "-"}`;
export function report(r) {
    if (r.notRun) return ["[h153] NOT RUN: " + r.notRun];
    const out = ["[h153] MN9:", ...r.mn9.map((x) => "    " + line(x)), "[h153] H151's top three cutters:", ...r.h151.filter((x) => CUTTERS.slice(0, 3).includes(x.id)).map((x) => "    " + line(x)),
                 "[h153] H151's raisers:", ...r.h151.filter((x) => RAISERS.includes(x.id)).map((x) => "    " + line(x)), `[h153] H152's ${r.R.length} recruited inhibitors:`, ...r.R.map((x) => "    " + line(x))];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    const v = r.verdict;
    if (v && v.weighed) out.push(`  A ${v.A} (Shiu's MN9 is on the ${v.shiuSide}); B ${v.B} (${v.gustatory}/${v.grns} gustatory); C ${v.C} (${v.inhibNt}/${v.nR} GABA or glutamate); strongest cutter super class ${v.strongest.super_class}`);
    if (v) out.push("[h153] " + v.verdict);
    return out;
}
