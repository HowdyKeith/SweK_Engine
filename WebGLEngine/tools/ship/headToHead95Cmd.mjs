// WebGLEngine/tools/ship/headToHead95Cmd.mjs -- the command for tools/ship/headToHead95.mjs (export-free on purpose). Round H95 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead95Cmd.mjs fly [--parts 4] [--from 109640 --to 109839] [--seconds 160] [--out brain/rig-results]     the nine arms dark and lit in still water and in the current, the report, head-to-head95.json
//   node tools/ship/headToHead95Cmd.mjs fly --from-json brain/rig-results/head-to-head95.json     report the runs of an earlier flight again (no flight)
//   node tools/ship/headToHead95Cmd.mjs --part 2/4 --sets-file <path> [--from ... --to ... --seconds ...] --to-file <path>     the child's mode of fly
// No search: H88's four networks are the 1800-iteration weights of its stored search, H75's champion its stored seed 26014. Reads H27's, H61's, H75's and H88's stored results and network-Wip; writes only head-to-head95.json.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead95.mjs";
import * as X88 from "./headToHead88.mjs";
import * as X61 from "./headToHead61.mjs";
import * as X75 from "./headToHead75.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = eng + "brain/rig-results/";
const readRows = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const loadWip = () => JSON.parse(fs.readFileSync(eng + "brain/pilotSubWeightsWip.json", "utf8")).weights;
const readJ = (f) => JSON.parse(fs.readFileSync(RR + f, "utf8"));
const h27Sets = () => { const f = readJ("head-to-head27.json").fresh; return { laws: [f.laws[3]] }; };
const h61Rows = () => readRows(RR + "head-to-head61-search.jsonl"), h75Rows = () => readRows(RR + "head-to-head75-search.jsonl"), h88Rows = () => [...readRows(RR + "head-to-head88-search.jsonl")].sort((a, b) => a.seed - b.seed);
const oldSets = () => ({ p16: X61.champion(h61Rows(), 1800).weights, p32: X75.SEEDS.P32.map((s) => h75Rows().find((r) => r.group === "P32" && r.seed === s).checkpoints.find((k) => k.iter === 1800).weights) });
const freshOf = (rows) => ({ nets: X88.SEEDS.P64.map((s) => rows.find((r) => r.seed === s && r.group === "P64").checkpoints.find((k) => k.iter === 1800).weights) });
const stored = () => ({ h75: h75Rows(), h88: h88Rows(), original: { search: readRows(RR + "head-to-head27-search.jsonl") } });
const armsOfPart = (p, P) => X.ARM_IDS.filter((a, i) => a === "autopilot" || i % P === p);
const range = { from: Number(val("--from", X.IDS.from)), to: Number(val("--to", X.IDS.to)) }, seconds = Number(val("--seconds", X.SECONDS));
const finish = (au, out) => {
    const lines = X.report(au); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "head-to-head95.json"), JSON.stringify({ range: au.range, seconds: au.seconds, current: au.current, fixture: au.fixture, tanks: au.tanks, proof: au.proof, report: lines, still: au.still, cur: au.cur }));
};
if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null), sf = val("--sets-file", null);
    if (!file || !sf) { console.error("--part needs --to-file and --sets-file"); process.exit(2); }
    const s = JSON.parse(fs.readFileSync(sf, "utf8")), au = X.audit(loadWip(), s.h27, s.old, s.fresh, { range, seconds, arms: armsOfPart(p, P) });
    fs.writeFileSync(file, JSON.stringify({ still: au.still, cur: au.cur, tanks: au.tanks, proof: au.proof }));
} else if (args[0] === "fly" && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8")), h88 = h88Rows();
    finish({ still: j.still, cur: j.cur, tanks: j.tanks, proof: j.proof, range: j.range, seconds: j.seconds, current: j.current, wip: loadWip(), h27: h27Sets(), old: oldSets(), fresh: freshOf(h88), ...stored(), fixture: j.fixture, c02: X88.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else if (args[0] === "fly") {
    const h88 = h88Rows();
    if (!h88.length) { console.error("no H88 search file at brain/rig-results/head-to-head88-search.jsonl"); process.exit(2); }
    let fresh; try { fresh = freshOf(h88); X88.champion(h88, 1800); } catch (e) { console.error(String(e.message)); process.exit(2); }
    const h27 = h27Sets(), old = oldSets(), fixture = X88.fixtureOf();
    const parts = Number(val("--parts", 4)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h95-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`)), sfile = path.join(tmp, "sets.json");
    fs.writeFileSync(sfile, JSON.stringify({ h27, old, fresh }));
    console.log(`[h95] H88's champion: seed ${X88.champion(h88, 1800).seed}; flying ${X.ARM_IDS.length} arms on ids ${range.from}-${range.to}, ${seconds} s, dark and lit, still and in a current of [${X.CURRENT}] m/s, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--sets-file", sfile, "--to-file", f, "--from", String(range.from), "--to", String(range.to), "--seconds", String(seconds)], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const seas = { still: { dark: {}, lit: {} }, cur: { dark: {}, lit: {} } }, tanks = { still: { made: 0, carrying: 0 }, cur: { made: 0, carrying: 0 } };
    let proof = null;
    for (const f of files) {
        const d = JSON.parse(fs.readFileSync(f, "utf8"));
        for (const s of X.SEAS) { for (const q of ["dark", "lit"]) for (const [a, runs] of Object.entries(d[s][q])) if (!(a in seas[s][q])) seas[s][q][a] = runs; tanks[s].made += d.tanks[s].made; tanks[s].carrying += d.tanks[s].carrying; }
        if (!proof || (proof.arm === "autopilot" && d.proof.arm !== "autopilot")) proof = d.proof;
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const order = (o) => Object.fromEntries(X.ARM_IDS.filter((a) => a in o).map((a) => [a, o[a]]));
    for (const s of X.SEAS) for (const q of ["dark", "lit"]) seas[s][q] = order(seas[s][q]);
    finish({ ...seas, tanks, proof, range, seconds, current: X.CURRENT.slice(), wip: loadWip(), h27, old, fresh, ...stored(), fixture, c02: X88.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else { console.error("usage: fly [--parts 4] | fly --from-json <file>   (see the header)"); process.exit(2); }
