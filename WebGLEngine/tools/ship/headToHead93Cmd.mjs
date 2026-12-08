// WebGLEngine/tools/ship/headToHead93Cmd.mjs -- the command for tools/ship/headToHead93.mjs (export-free on purpose). Round H93 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead93Cmd.mjs fly [--parts 4] [--from 109400 --to 109599] [--seconds 160] [--out brain/rig-results]     H88's thirteen arms flown dark and lit on the fresh ids, the report, head-to-head93.json
//   node tools/ship/headToHead93Cmd.mjs fly --from-json brain/rig-results/head-to-head93.json     report the runs of an earlier flight again (no audit flight)
//   node tools/ship/headToHead93Cmd.mjs --part 2/4 --sets-file <path> [--from ... --to ... --seconds ...] --to-file <path>     the child's mode of fly
// No search: the four p64 networks are the 1800-iteration weights of H88's stored search (brain/rig-results/head-to-head88-search.jsonl). wip's start value on the 72 train ids is computed again here (H88's row about the first parent).
// Reads H27's, H32's, H61's, H75's and H88's stored results and network-Wip; nothing of theirs is written.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead93.mjs";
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
const h61Rows = () => readRows(RR + "head-to-head61-search.jsonl");
const h75Rows = () => readRows(RR + "head-to-head75-search.jsonl");
const h88Rows = () => [...readRows(RR + "head-to-head88-search.jsonl")].sort((a, b) => a.seed - b.seed);
const oldSets = () => ({ p16: X61.champion(h61Rows(), 1800).weights, p32: X75.SEEDS.P32.map((s) => h75Rows().find((r) => r.group === "P32" && r.seed === s).checkpoints.find((k) => k.iter === 1800).weights) });
const allSeeds = () => [...new Set(fs.readdirSync(RR).filter((f) => /^head-to-head\d+-search\.jsonl$/.test(f) && f !== "head-to-head88-search.jsonl").flatMap((f) => readRows(RR + f).map((x) => x.seed)))];
const originals = () => ({ original: { search: readRows(RR + "head-to-head27-search.jsonl") }, h32: { search: readRows(RR + "head-to-head32-search.jsonl") }, h61: { search: h61Rows() }, h75: { search: h75Rows() }, earlier: allSeeds(), proof32: readJ("head-to-head32-proof.json") });
const armsOfPart = (p, P) => X.ARM_IDS.filter((a, i) => a === "autopilot" || i % P === p);
const range = { from: Number(val("--from", X.IDS.from)), to: Number(val("--to", X.IDS.to)) }, seconds = Number(val("--seconds", X.SECONDS));
const freshOf = (rows) => ({ nets: X88.SEEDS.P64.map((s) => rows.find((r) => r.seed === s && r.group === "P64").checkpoints.find((k) => k.iter === 1800).weights) });
const finish = (au, out) => {
    const lines = X.report(au); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "head-to-head93.json"), JSON.stringify({ range: au.range, seconds: au.seconds, fixture: au.fixture, startVal: au.startVal, report: lines, dark: au.dark, lit: au.lit }));
};
if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null), sf = val("--sets-file", null);
    if (!file || !sf) { console.error("--part needs --to-file and --sets-file"); process.exit(2); }
    const sets = JSON.parse(fs.readFileSync(sf, "utf8")), au = X88.audit(loadWip(), sets.h27, sets.old, sets.fresh, { range, seconds, arms: armsOfPart(p, P) });
    fs.writeFileSync(file, JSON.stringify({ dark: au.dark, lit: au.lit }));
} else if (args[0] === "fly" && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8")), rows = h88Rows();
    finish({ dark: j.dark, lit: j.lit, range: j.range, seconds: j.seconds, wip: loadWip(), h27: h27Sets(), old: oldSets(), fresh: freshOf(rows), search: rows, ...originals(), startVal: j.startVal, fixture: j.fixture, c02: X88.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else if (args[0] === "fly") {
    const rows = h88Rows();
    if (!rows.length) { console.error("no H88 search file at brain/rig-results/head-to-head88-search.jsonl"); process.exit(2); }
    let fresh; try { fresh = freshOf(rows); X88.champion(rows, 1800); } catch (e) { console.error(String(e.message)); process.exit(2); }
    const wip = loadWip(), h27 = h27Sets(), old = oldSets(), fixture = X88.fixtureOf(), startVal = X88.startVal(wip);
    const parts = Number(val("--parts", 4)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h93-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`)), sfile = path.join(tmp, "sets.json");
    fs.writeFileSync(sfile, JSON.stringify({ h27, old, fresh }));
    console.log(`[h93] H88's 1800-iteration champion: seed ${X88.champion(rows, 1800).seed}; flying ${X.ARM_IDS.length} arms on ids ${range.from}-${range.to}, ${seconds} s, dark and lit, in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--sets-file", sfile, "--to-file", f, "--from", String(range.from), "--to", String(range.to), "--seconds", String(seconds)], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const dark = {}, lit = {};
    for (const f of files) { const d = JSON.parse(fs.readFileSync(f, "utf8")); for (const [a, runs] of Object.entries(d.dark)) if (!(a in dark)) dark[a] = runs; for (const [a, runs] of Object.entries(d.lit)) if (!(a in lit)) lit[a] = runs; }
    fs.rmSync(tmp, { recursive: true, force: true });
    const order = (o) => Object.fromEntries(X.ARM_IDS.filter((a) => a in o).map((a) => [a, o[a]]));
    finish({ dark: order(dark), lit: order(lit), range, seconds, wip, h27, old, fresh, search: rows, ...originals(), startVal, fixture, c02: X88.LAW_C02.slice() }, path.resolve(val("--out", RR)));
} else { console.error("usage: fly [--parts 4] | fly --from-json <file>   (see the header)"); process.exit(2); }
