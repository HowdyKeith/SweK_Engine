// WebGLEngine/tools/ship/headToHead94Cmd.mjs -- the command for tools/ship/headToHead94.mjs (export-free on purpose). Round H94 of brain/HEAD_TO_HEAD.md.
//   node tools/ship/headToHead94Cmd.mjs fly [--parts 4] [--from 109600 --to 109639] [--seconds 160] [--out brain/rig-results]     the five arms traced and flown by flyPen, dark and lit; the report, head-to-head94.json
//   node tools/ship/headToHead94Cmd.mjs fly --from-json brain/rig-results/head-to-head94.json     report the runs of an earlier flight again (no flight)
//   node tools/ship/headToHead94Cmd.mjs --part 2/4 --sets-file <path> [--from ... --to ... --seconds ...] --to-file <path>     the child's mode of fly
// No search: the networks are the 1800-iteration weights of H75's and H88's stored searches. Reads those and nothing else of theirs; writes only head-to-head94.json.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead94.mjs";
const eng = fileURLToPath(new URL("../../", import.meta.url)), self = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = (k) => args.includes(k);
const RR = eng + "brain/rig-results/";
const readRows = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const h75Rows = () => readRows(RR + "head-to-head75-search.jsonl"), h88Rows = () => readRows(RR + "head-to-head88-search.jsonl");
const range = { from: Number(val("--from", X.IDS.from)), to: Number(val("--to", X.IDS.to)) }, seconds = Number(val("--seconds", X.SECONDS));
const armsOfPart = (p, P) => X.ARM_IDS.filter((a, i) => a === "autopilot" || i % P === p);
const finish = (au, out) => {
    const lines = X.report(au); for (const l of lines) console.log(l);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "head-to-head94.json"), JSON.stringify({ range: au.range, seconds: au.seconds, report: lines, trace: au.trace, pen: au.pen }));
};
if (has("--part")) {
    const [p, P] = val("--part", "0/1").split("/").map(Number), file = val("--to-file", null), sf = val("--sets-file", null);
    if (!file || !sf) { console.error("--part needs --to-file and --sets-file"); process.exit(2); }
    const au = X.audit(JSON.parse(fs.readFileSync(sf, "utf8")), { range, seconds, arms: armsOfPart(p, P) });
    fs.writeFileSync(file, JSON.stringify({ trace: au.trace, pen: au.pen }));
} else if (args[0] === "fly" && has("--from-json")) {
    const j = JSON.parse(fs.readFileSync(path.resolve(val("--from-json", "")), "utf8")), h75 = h75Rows(), h88 = h88Rows(), w = X.weightsOf(h75, h88);
    finish({ trace: j.trace, pen: j.pen, range: j.range, seconds: j.seconds, weights: w, h75, h88, c02: X.armsOf(w).c02.entry().weights }, path.resolve(val("--out", RR)));
} else if (args[0] === "fly") {
    const h75 = h75Rows(), h88 = h88Rows();
    let w; try { w = X.weightsOf(h75, h88); } catch (e) { console.error(String(e.message)); process.exit(2); }
    const parts = Number(val("--parts", 4)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h94-")), files = Array.from({ length: parts }, (_, p) => path.join(tmp, `part${p}.json`)), sfile = path.join(tmp, "sets.json");
    fs.writeFileSync(sfile, JSON.stringify(w));
    console.log(`[h94] tracing ${X.ARM_IDS.length} arms on ids ${range.from}-${range.to}, ${seconds} s, dark and lit (each traced and flown by flyPen), in ${parts} parts`);
    const codes = await Promise.all(files.map((f, p) => new Promise((resolve) => {
        const child = spawn(process.execPath, [self, "--part", `${p}/${parts}`, "--sets-file", sfile, "--to-file", f, "--from", String(range.from), "--to", String(range.to), "--seconds", String(seconds)], { stdio: ["ignore", "inherit", "inherit"] });
        child.on("close", resolve);
    })));
    if (codes.some((c) => c !== 0)) { console.error(`a part FAILED (exit codes ${codes.join(", ")})`); process.exit(1); }
    const trace = { dark: {}, lit: {} }, pen = { dark: {}, lit: {} };
    for (const f of files) { const d = JSON.parse(fs.readFileSync(f, "utf8")); for (const k of ["trace", "pen"]) for (const c of ["dark", "lit"]) for (const [a, runs] of Object.entries(d[k][c])) if (!(a in (k === "trace" ? trace : pen)[c])) (k === "trace" ? trace : pen)[c][a] = runs; }
    fs.rmSync(tmp, { recursive: true, force: true });
    const order = (o) => Object.fromEntries(X.ARM_IDS.filter((a) => a in o).map((a) => [a, o[a]]));
    finish({ trace: { dark: order(trace.dark), lit: order(trace.lit) }, pen: { dark: order(pen.dark), lit: order(pen.lit) }, range, seconds, weights: w, h75, h88, c02: X.armsOf(w).c02.entry().weights }, path.resolve(val("--out", RR)));
} else { console.error("usage: fly [--parts 4] | fly --from-json <file>   (see the header)"); process.exit(2); }
