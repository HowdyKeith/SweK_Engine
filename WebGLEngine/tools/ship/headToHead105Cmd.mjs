// WebGLEngine/tools/ship/headToHead105Cmd.mjs -- Round H105: the run (brain/HEAD_TO_HEAD.md, Round H105).
//
//   node tools/ship/headToHead105Cmd.mjs read [--steps N]     (one child per sheet; writes brain/rig-results/head-to-head105.json)
//   node tools/ship/headToHead105Cmd.mjs --from-json [file]   (the report from a saved run)
//
// --steps shortens the run for a smoke, written beside the real one (head-to-head105-short.json) and marked short;
// its check 1 reads red, by design.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead105.mjs";
import * as X96 from "./headToHead96.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head105-short.json" : "head-to-head105.json");
const DET_STEPS = 3;

function child(argv, file) {
    return new Promise((resolve, reject) => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argv, "--to-file", file], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve(JSON.parse(fs.readFileSync(file, "utf8"))) : reject(new Error(argv.join(" ") + " exited " + code))));
    });
}

async function read() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h105-")), t0 = Date.now();
    console.log(`[h105] ${X96.SCENES.length} sheets in parallel; reference ${H.REFERENCE}; ${STEPS} steps; ${H.STARTS.length} starts per step`);
    const jobs = X96.SCENES.map((s) => child(["--sheet", s, "--steps", String(STEPS)], path.join(tmp, s + ".json")));
    jobs.push(child(["--sheet", "HANG", "--steps", String(DET_STEPS)], path.join(tmp, "det.json")));
    const done = await Promise.all(jobs), sheets = done.slice(0, X96.SCENES.length), det = done[X96.SCENES.length];
    const first = sheets[0].rows.slice(0, DET_STEPS).map((row) => row.E);
    const r = { reference: H.REFERENCE, steps: STEPS, short: SHORT, sheets, determinism: { a: first, b: det.rows.map((row) => row.E) },
                seconds: (Date.now() - t0) / 1000,
                constants: { STARTS: H.STARTS, NOISE: H.NOISE, AGREE: H.AGREE, SAFE: H.SAFE, REFERENCE: X96.REFERENCES[H.REFERENCE] } };
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
    for (const l of r.report) console.log(l);
    console.log(`[h105] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--sheet")) fs.writeFileSync(val("--to-file"), JSON.stringify(H.runSheet(val("--sheet"), { steps: +val("--steps", H.STEPS) })));
else if (args[0] === "read") await read();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead105Cmd.mjs read [--steps N] | --from-json [file]"); process.exitCode = 2; }
