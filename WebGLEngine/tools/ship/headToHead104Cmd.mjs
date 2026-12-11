// WebGLEngine/tools/ship/headToHead104Cmd.mjs -- Round H104: the run (brain/HEAD_TO_HEAD.md, Round H104).
//
//   node tools/ship/headToHead104Cmd.mjs read [--steps N]     (the rig runner's phase; one child per sheet; writes brain/rig-results/head-to-head104.json)
//   node tools/ship/headToHead104Cmd.mjs --from-json [file]   (the report from a saved run)
//
// --steps shortens the run for a smoke, written beside the real one (head-to-head104-short.json) and marked short;
// its check 1 reads red, by design.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead104.mjs";
import { partOne } from "./headToHead102.mjs";
import * as X96 from "./headToHead96.mjs";
import { weightsCheck } from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const flag = (k) => args.includes(k), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STEPS = +val("--steps", H.STEPS), SHORT = STEPS !== H.STEPS;
const OUT = path.join(ENG, "brain/rig-results", SHORT ? "head-to-head104-short.json" : "head-to-head104.json");

function weights() {
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.manifest), "utf8"));
    const bytes = new Uint8Array(fs.readFileSync(path.join(dir, C.WEIGHTS_FILES.bin)));
    return { W: loadWeights(manifest, bytes), check: weightsCheck(manifest, bytes) };
}

function sheet(name, file) {
    C.setReference(H.REFERENCE);
    const out = partOne(name, weights().W, { steps: STEPS, reference: H.REFERENCE, keepGaps: true });
    fs.writeFileSync(file, JSON.stringify(out));
}

async function read() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h104-")), t0 = Date.now();
    console.log(`[h104] ${X96.SCENES.length} sheets in parallel; reference ${H.REFERENCE}; ${STEPS} steps per adjudication`);
    const sheets = await Promise.all(X96.SCENES.map((s) => new Promise((resolve, reject) => {
        const file = path.join(tmp, s + ".json");
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), "--sheet", s, "--to-file", file, "--steps", String(STEPS)], { stdio: ["ignore", "inherit", "inherit"] });
        c.on("exit", (code) => (code === 0 ? resolve(JSON.parse(fs.readFileSync(file, "utf8"))) : reject(new Error(s + " exited " + code))));
    })));
    const r = { reference: H.REFERENCE, steps: STEPS, short: SHORT, sheets, weights: weights().check, seconds: (Date.now() - t0) / 1000,
                constants: { KEY: C.KEY, CLOTH_ITERS: C.CLOTH_ITERS, AT_60: H.AT_60, REFERENCE: X96.REFERENCES[H.REFERENCE] } };
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
    for (const l of r.report) console.log(l);
    console.log(`[h104] ${r.seconds.toFixed(0)} s; written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (flag("--sheet")) sheet(val("--sheet"), val("--to-file"));
else if (args[0] === "read") await read();
else if (flag("--from-json")) { const r = JSON.parse(fs.readFileSync(val("--from-json") || OUT, "utf8")); for (const l of H.report(r)) console.log(l); }
else { console.log("usage: node tools/ship/headToHead104Cmd.mjs read [--steps N] | --from-json [file]"); process.exitCode = 2; }
