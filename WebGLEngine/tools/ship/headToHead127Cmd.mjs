// WebGLEngine/tools/ship/headToHead127Cmd.mjs -- Round H127: H126's timing on a quiet box (brain/HEAD_TO_HEAD.md).
//
//   node tools/ship/headToHead127Cmd.mjs run           (waits for a quiet box, times, writes brain/rig-results/head-to-head127.json)
//   node tools/ship/headToHead127Cmd.mjs --from-json [file]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead127.mjs";
import { timing, REPS } from "./headToHead126.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head127.json");
const args = process.argv.slice(2);

async function run() {
    const t0 = Date.now(), startLoad = os.loadavg()[0];
    while (os.loadavg()[0] >= H.QUIET) {
        if ((Date.now() - t0) / 1000 > H.GIVE_UP_S) { finish({ notRun: `the one-minute load stayed at or above ${H.QUIET} for ${H.GIVE_UP_S} s (now ${os.loadavg()[0].toFixed(2)})` }); return; }
        await new Promise((r) => setTimeout(r, H.POLL_S * 1000));
    }
    const waitedS = Math.round((Date.now() - t0) / 1000);
    const blobs = Object.fromEntries(Object.keys(H.BLOBS).map((p) => [p, execFileSync("git", ["hash-object", path.join(ENG, p)], { encoding: "utf8" }).trim()]));
    const d = path.join(ENG, "physics/learned/nedo");
    const W = loadWeights(JSON.parse(fs.readFileSync(path.join(d, C.WEIGHTS_FILES.manifest), "utf8")), new Uint8Array(fs.readFileSync(path.join(d, C.WEIGHTS_FILES.bin))));
    console.log(`[h127] quiet after ${waitedS} s; timing ${H.SIDES.join(", ")}`);
    const t = timing(W).map((x) => ({ ...x, reps: REPS }));
    finish({ cores: os.cpus().length, startLoad, waitedS, blobs, timing: t, constants: { QUIET: H.QUIET, LOAD_SHARE: H.LOAD_SHARE, FASTER: H.FASTER } });
}
function finish(r) {
    r.report = H.report(r);
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
    console.log(`[h127] written ${path.relative(ENG, OUT).replace(/\\/g, "/")}`);
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported by a gate: nothing runs */ }
else if (args[0] === "run") await run();
else if (args[0] === "--from-json") { for (const l of H.report(JSON.parse(fs.readFileSync(args[1] || OUT, "utf8")))) console.log(l); }
else { console.log("usage: node tools/ship/headToHead127Cmd.mjs run | --from-json [file]"); process.exitCode = 2; }
