// WebGLEngine/tools/ship/headToHead156.mjs -- Round H156 (brain/HEAD_TO_HEAD.md): does CB0493 have a partner on the other side that
// reaches the other MN9? No simulation: the v783 connectome and H153's pinned annotations table (cite Schlegel et al. 2024, Dorkenwald
// et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026). The command is headToHead156Cmd.mjs.
import * as F from "../../brain/flywireData.mjs";

export const CB = "720575940632252743", DN = "720575940627099338", CB_TYPE = "CB0493", DN_TYPE = "DNge062";
export const SHIU_MN9 = "720575940660219265", OTHER_MN9 = "720575940618238523", CB_SYN = 281, HALF = 141, TENTH = 28;

/** The annotations as Map(root_id -> { side, cell_type, status }), by column name. */
export function parseAnnotations(text) {
    const lines = text.split("\n").filter((l) => l.length), head = lines[0].split("\t"), want = ["root_id", "side", "cell_type", "status"], at = want.map((c) => head.indexOf(c));
    if (at.some((k) => k < 0)) throw new Error("h156: missing columns " + want.filter((_, j) => at[j] < 0).join(","));
    const m = new Map();
    for (let k = 1; k < lines.length; k++) { const f = lines[k].split("\t"); m.set(f[at[0]], { side: (f[at[1]] ?? "").trim(), cell_type: (f[at[2]] ?? "").trim(), status: (f[at[3]] ?? "").trim() }); }
    return m;
}

/** The completeness file as Map(root_id -> "True"/"False"). */
export function parseCompleted(text) {
    const m = new Map();
    for (const line of text.split(/\r?\n/).slice(1)) { if (!line) continue; const [id, c] = line.split(","); m.set(id, (c ?? "").trim()); }
    return m;
}

/** Summed signed synapse count from neuron index i onto index t. */
export function synOnto(net, i, t) {
    let s = 0; for (let k = net.rowPtr[i]; k < net.rowPtr[i + 1]; k++) if (net.col[k] === t) s += net.cnt[k];
    return s;
}

export function readOn(graph, ann, completed) {
    const ix = graph.index, mS = ix.get(SHIU_MN9), mO = ix.get(OTHER_MN9);
    const rowOf = (id) => {
        const a = ann.get(id) || {}, i = ix.get(id);
        return { id, side: a.side ?? null, cell_type: a.cell_type ?? null, status: a.status ?? null, completed: completed.get(id) ?? null, inConnectome: i !== undefined,
                 ontoShiu: i === undefined || mS === undefined ? null : synOnto(graph.net, i, mS), ontoOther: i === undefined || mO === undefined ? null : synOnto(graph.net, i, mO) };
    };
    const ofType = (type) => [...ann.entries()].filter(([, a]) => a.cell_type === type).map(([id]) => id).sort().map(rowOf);
    return { mn9: [SHIU_MN9, OTHER_MN9].map(rowOf), cb: ofType(CB_TYPE), dn: ofType(DN_TYPE), cbFocus: rowOf(CB), dnFocus: rowOf(DN) };
}

export function checks(r, { hashesOk = true } = {}) {
    const inBoth = (x) => x.inConnectome && x.side !== null;
    return [
        { name: "1 the files match their pins", ok: hashesOk },
        { name: `2 both MN9, ${CB} and ${DN} are in both tables, typed ${CB_TYPE} and ${DN_TYPE}`, ok: r.mn9.every(inBoth) && inBoth(r.cbFocus) && inBoth(r.dnFocus) && r.cbFocus.cell_type === CB_TYPE && r.dnFocus.cell_type === DN_TYPE },
        { name: `3 ${CB} makes ${CB_SYN} synapses onto Shiu's MN9`, ok: r.cbFocus.ontoShiu === CB_SYN, detail: String(r.cbFocus.ontoShiu) },
    ];
}

const opposite = (s) => (s === "left" ? "right" : s === "right" ? "left" : null);
export function partnersOf(rows, focus) { return rows.filter((x) => x.id !== focus.id && x.side === opposite(focus.side)); }

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const p = partnersOf(r.cb, r.cbFocus), dp = partnersOf(r.dn, r.dnFocus);
    let verdict;
    if (p.length === 0) verdict = "NO PARTNER";
    else if (p.length > 1) verdict = `NOT A PAIR: ${p.length} CB0493 on the opposite side`;
    else { const n = p[0].ontoOther; verdict = n >= HALF ? "MIRRORED" : n > TENTH ? "PARTIAL" : "ONE-SIDED"; }
    return { weighed: true, partners: p.map((x) => x.id), partnerOntoOther: p.length === 1 ? p[0].ontoOther : null, dnPartners: dp.map((x) => x.id), verdict };
}

const line = (x) => `${x.id}  ${x.side || "-"}  ${x.cell_type || "-"}  status ${x.status || "-"}  completed ${x.completed ?? "-"}  -> Shiu's MN9 ${x.ontoShiu ?? "-"}, other MN9 ${x.ontoOther ?? "-"}`;
export function report(r) {
    if (r.notRun) return ["[h156] NOT RUN: " + r.notRun];
    const out = ["[h156] MN9:", ...r.mn9.map((x) => "    " + line(x)), `[h156] every ${CB_TYPE}:`, ...r.cb.map((x) => "    " + line(x)), `[h156] every ${DN_TYPE}:`, ...r.dn.map((x) => "    " + line(x))];
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) out.push("[h156] " + r.verdict.verdict);
    return out;
}
