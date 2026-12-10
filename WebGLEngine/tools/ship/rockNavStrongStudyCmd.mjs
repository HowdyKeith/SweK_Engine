#!/usr/bin/env node
// WebGLEngine/tools/ship/rockNavStrongStudyCmd.mjs -- flies rock nav ROUND G (brain/ROCK_NAV_WIP.md). Export-free on purpose: the library is tools/ship/rockNavStrongStudy.mjs, held by its gate.
//
//   node tools/ship/rockNavStrongStudyCmd.mjs dev --part 1/4      DEV, a quarter of the scenarios: the four arms under ace and perfect (writes dev-1of4.json once)
//   node tools/ship/rockNavStrongStudyCmd.mjs dev-read            DEV's three checks (writes dev-report.json); nothing is chosen
//   node tools/ship/rockNavStrongStudyCmd.mjs held --part 1/4     HELD, a quarter (writes held-1of4.json ONCE); refused until DEV passed
//   node tools/ship/rockNavStrongStudyCmd.mjs held-read           the verdict (writes held-report.json)
// --dir DIR overrides brain/rig-results/rock-nav-strong. A part file is written the moment it exists and is never flown again.
"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./rockNavStrongStudy.mjs";
import { parseOrExit } from "./cliArgs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = parseOrExit("rock-nav-strong", { values: { "--part": "string", "--dir": "path" }, flags: [], positional: true });
const mode = cli.rest[0], arg = (k) => cli.values[k] ?? null;
const DIR = path.resolve(arg("--dir") || path.join(ENG, "brain", "rig-results", "rock-nav-strong"));
const out = (n) => path.join(DIR, n), readJson = (n) => JSON.parse(fs.readFileSync(out(n), "utf8"));
const write = (n, o) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(out(n), JSON.stringify(o, null, 1) + "\n"); console.log(`[rock-nav-strong] wrote ${path.relative(ENG, out(n)).split(path.sep).join("/")}`); };
const refuse = (n) => { if (fs.existsSync(out(n))) { console.error(`[rock-nav-strong] REFUSED: ${path.relative(ENG, out(n)).split(path.sep).join("/")} exists -- a registered set is flown once`); process.exit(2); } };
const fmt = (x, d = 3) => (x === null || x === undefined ? "-" : typeof x === "number" ? (Number.isFinite(x) ? x.toFixed(d) : String(x)) : String(x));
function partArg() {
    const m = /^(\d+)\/(\d+)$/.exec(arg("--part") || "1/1"), k = m ? +m[1] : 0, K = m ? +m[2] : 0;
    if (!m || K < 1 || k < 1 || k > K) { console.error("[rock-nav-strong] --part must be k/K with 1 <= k <= K"); process.exit(2); }
    return { k, K };
}
function fly(set, seeds) {
    const { k, K } = partArg(), name = `${set}-${k}of${K}.json`; refuse(name);
    const t0 = Date.now(), rows = [];
    S.scenariosOf(seeds).forEach(({ seed, kind }, i) => { if (i % K !== k - 1) return; for (const preset of S.PRESETS) for (const arm of S.ARMS) rows.push(S.flyOne({ seed, kind, preset, arm })); });
    write(name, { round: "rock nav ROUND G", set, part: [k, K], seeds: [seeds[0], seeds.at(-1)], seconds: (Date.now() - t0) / 1000, rows });
}
function gather(set) {
    const names = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => new RegExp(`^${set}-\\d+of\\d+\\.json$`).test(f)) : [];
    const Ks = new Set(names.map((f) => +/of(\d+)/.exec(f)[1]));
    if (Ks.size !== 1) { console.error(`[rock-nav-strong] ${set} is missing or mixes part counts (${names.join(", ") || "none"})`); process.exit(2); }
    const K = [...Ks][0], want = Array.from({ length: K }, (_, i) => `${set}-${i + 1}of${K}.json`), missing = want.filter((f) => !names.includes(f));
    if (missing.length) { console.error(`[rock-nav-strong] ${set} is incomplete: ${missing.join(", ")}`); process.exit(2); }
    const order = new Map(S.scenariosOf(set === "dev" ? S.DEV_SEEDS : S.HELD_SEEDS).map((s, i) => [`${s.seed}/${s.kind}`, i]));
    return want.flatMap((f) => readJson(f).rows).sort((a, b) => order.get(`${a.seed}/${a.kind}`) - order.get(`${b.seed}/${b.kind}`));
}
const line = (T) => `R ${fmt(T.meanR, 2)} (R > 0 in ${T.withR} of ${T.n}), rock strikes ${T.struck} (before ${T.approachStruck}, after ${T.combatStruck}), shot before ${T.approachShot}, arrived ${T.arrived}`;

if (mode === "dev") fly("dev", S.DEV_SEEDS);
else if (mode === "dev-read") {
    const rows = gather("dev"), c = S.devChecks(rows), H = S.readHeld(rows);
    console.log(`[rock-nav-strong] DEV ${S.DEV_SEEDS[0]}-${S.DEV_SEEDS.at(-1)}: ${rows.length} fights; checks only`);
    console.log(`  check 1 SAME FIELD (${c.sameField.fights} fights, four arms each): ${c.sameField.ok ? "PASS" : "FAIL"}`);
    console.log(`  check 2 THE CAP IS APPLIED (${c.capApplied.overCap} decisions at or over a cap in L12 and L20, ${c.capApplied.notCut} with thrust): ${c.capApplied.ok ? "PASS" : "FAIL"}`);
    console.log(`  check 3 EVERY FIGHT ENDS (${c.allEnd.n} fights): ${c.allEnd.ok ? "PASS" : "FAIL"}`);
    for (const p of S.PRESETS) for (const a of S.ARMS) console.log(`  reported, moving nothing: ${p.padEnd(7)} ${a.padEnd(3)} ${line(H.totals[`${p} ${a}`])}`);
    const allOk = Object.values(c).every((x) => x.ok);
    console.log(`[rock-nav-strong] DEV: ${allOk ? "ALL CHECKS PASS -- commit the DEV files and this report, then fly HELD once" : "A CHECK FAILED -- HELD stays unflown"}`);
    write("dev-report.json", { checks: c, allOk });
} else if (mode === "held") {
    if (!fs.existsSync(out("dev-report.json")) || !readJson("dev-report.json").allOk) { console.error("[rock-nav-strong] REFUSED: DEV has not passed its checks (dev-report.json)"); process.exit(2); }
    fly("held", S.HELD_SEEDS);
} else if (mode === "held-read") {
    const rows = gather("held"), H = S.readHeld(rows), allEnd = rows.every((r) => r.over && r.t <= 120 + 1e-9);
    const want = JSON.stringify(S.scenariosOf(S.HELD_SEEDS)), same = S.PRESETS.every((p) => S.ARMS.every((a) => JSON.stringify(rows.filter((r) => r.preset === p && r.arm === a).map((r) => ({ seed: r.seed, kind: r.kind }))) === want));
    const v = (x) => `${x.verdict} (${x.wins} to ${x.losses}, tied ${x.ties}; p ${fmt(x.p, 4)})`;
    console.log(`[rock-nav-strong] HELD ${S.HELD_SEEDS[0]}-${S.HELD_SEEDS.at(-1)}: SAME SCENARIOS ${same ? "PASS" : "FAIL"}; EVERY FIGHT ENDS ${allEnd ? "PASS" : "FAIL"}`);
    for (const p of S.PRESETS) {
        console.log(`  ${p.padEnd(7)} Q1 L12 vs L ${v(H.q1[p])}; Q2 L20 vs L ${v(H.q2[p])}; reported L vs D ${v(H.layer[p])}`);
        for (const a of S.ARMS) console.log(`          ${a.padEnd(3)} ${line(H.totals[`${p} ${a}`])}`);
    }
    const notWeighed = !same || !allEnd;
    console.log(`[rock-nav-strong] Q1 ROUND D'S CAP 12: ${notWeighed ? "NOT WEIGHED" : H.a1}; Q2 CAP 20: ${notWeighed ? "NOT WEIGHED" : H.a2}`);
    console.log(`[rock-nav-strong] BOTTOM LINE: ${notWeighed ? "NOT WEIGHED (a check failed)" : H.bottom}`);
    write("held-report.json", { ...H, checks: { sameScenarios: same, allEnd }, notWeighed });
} else {
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 8).join("\n"));
    process.exit(mode ? 2 : 0);
}
