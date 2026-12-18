// WebGLEngine/tools/ship/headToHead130Cmd.mjs -- runs Round H130 (brain/HEAD_TO_HEAD.md): the lab's three cloth
// proposers through the registry at the lab's 300 steps, then writes brain/rig-results/head-to-head130.json.
//   node tools/ship/headToHead130Cmd.mjs [--sheets HANG,DRAPE,TWIST]
// SWEK_NEDO_CLOTH_STEPS (the proposer's own short-window switch) is refused here: this round is the 300-step run.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead130.mjs";
import * as P from "../../physics/proposers.mjs";
import * as K from "../../physics/knobRegistry.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
if (process.env.SWEK_NEDO_CLOTH_STEPS) { console.error("H130: unset SWEK_NEDO_CLOTH_STEPS -- this round is the lab's 300 steps"); process.exit(2); }
import { parseOrExit } from "./cliArgs.mjs";
// v4949 ship: read through parseOrExit (cliArgs-selfcheck's ratchet found this the one silent reader in the tree); an unknown option is now refused.
const cli = parseOrExit("headToHead130", { values: { "--sheets": "string" } }), sheets = "--sheets" in cli.values ? cli.values["--sheets"].split(",") : H.SHEETS;
const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", "rig-results", f), "utf8"));
const t0 = Date.now(), records = [];
for (const s of sheets) {
    const r = await H.runSheet(s, P, K);
    console.log(`[h130] ${s}: accepted ${r.accepted ?? "NONE"} in ${Math.round(r.seconds)} s; ` + r.trail.map((t) => `${t.iterations}: ${t.reason} (ref ${t.refConverged}/${t.ran})`).join("; "));
    records.push(r);
}
const c = H.checks(records, H.priorReadings(read("head-to-head104.json"), read("head-to-head128.json")));
const report = [H.verdictLine(records), `checks: 1 ${c.c1}, 2 ${c.c2} (${c.pooled.converged}/${c.pooled.solves}), 3 ${c.c3}, 4 ${c.c4} -> ${c.weighed ? "WEIGHED" : "NOT WEIGHED"}`,
    ...c.compared.map((q) => `  ${q.sheet} ${q.iterations} vs ${q.from}: median ${q.median.join(" / ")}, largest ${q.max.join(" / ")} ${q.same ? "same" : "DIFFERENT"}`)];
report.forEach((l) => console.log("[h130] " + l));
if (sheets.length === H.SHEETS.length) {
    const out = path.join(ENG, "brain", "rig-results", "head-to-head130.json");
    fs.writeFileSync(out, JSON.stringify({ round: "H130", steps: 300, records, checks: c, seconds: (Date.now() - t0) / 1000, report }, null, 1) + "\n");
    console.log("[h130] wrote " + path.relative(ENG, out).replace(/\\/g, "/"));
}
