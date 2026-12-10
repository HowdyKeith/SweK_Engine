// WebGLEngine/tools/ship/headToHead118Cmd.mjs -- Round H118: the run (brain/HEAD_TO_HEAD.md, Round H118). Export-free on purpose.
//
//   node tools/ship/headToHead118Cmd.mjs run [--steps N] [--workers 4]   one child per arm and k; writes brain/rig-results/head-to-head118.json
//   node tools/ship/headToHead118Cmd.mjs --from-json [file]               the report from a saved run
//   node tools/ship/headToHead118Cmd.mjs --arm ID --k K --to DIR [--steps N]   the child's mode: one arm, its trajectory to DIR
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead118.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), self = fileURLToPath(import.meta.url);
const OUT = path.join(ENG, "brain/rig-results/head-to-head118.json"), H113 = path.join(ENG, "brain/rig-results/head-to-head113.json");
const args = process.argv.slice(2), val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const steps = Number(val("--steps", H.STEPS));
const weights = () => { const dir = path.join(ENG, "physics/learned/nedo"); return loadWeights(JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin")))); };
const h113 = () => JSON.parse(fs.readFileSync(H113, "utf8"));

async function child() {
    const id = val("--arm"), k = Number(val("--k")), dir = val("--to");
    const a = await H.runArm(id, k, weights(), { steps, onStep: (n) => { if ((n + 1) % 100 === 0) console.log(`  ${id}-${k}: step ${n + 1}`); } });
    fs.writeFileSync(path.join(dir, `${id}-${k}.bin`), Buffer.from(a.traj.buffer, a.traj.byteOffset, a.traj.byteLength));
    fs.writeFileSync(path.join(dir, `${id}-${k}.json`), JSON.stringify({ id, k, rows: a.rows, n3: a.n3, ms: a.ms, start: a.start, changed: a.changed }));
}
async function run() {
    const workers = Number(val("--workers", Math.max(1, Math.min(4, os.cpus().length)))), dir = fs.mkdtempSync(path.join(os.tmpdir(), "h118-"));
    const jobs = []; for (const k of [...H.ITERS].reverse()) for (const id of H.ARMS) jobs.push({ id, k });   // the slow k first
    console.log(`[h118] ${jobs.length} arms, ${steps} steps, ${workers} at once, trajectories in ${dir}`);
    let next = 0, failed = 0;
    await Promise.all(Array.from({ length: workers }, async () => {
        while (next < jobs.length) {
            const j = jobs[next++];
            const code = await new Promise((res) => spawn(process.execPath, [self, "--arm", j.id, "--k", String(j.k), "--to", dir, "--steps", String(steps)], { stdio: ["ignore", "inherit", "inherit"] }).on("close", res));
            if (code !== 0) { failed++; console.log(`[h118] ${j.id}-${j.k} exited ${code}`); }
        }
    }));
    if (failed) { console.log(`[h118] ${failed} arm(s) failed; nothing written`); process.exit(1); }
    const load = (id, k) => { const m = JSON.parse(fs.readFileSync(path.join(dir, `${id}-${k}.json`), "utf8")), b = fs.readFileSync(path.join(dir, `${id}-${k}.bin`)); return { ...m, traj: new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8) }; };
    const res = { steps, ks: {} };
    for (const k of H.ITERS) {
        const base = load("BASE", k); res.ks[k] = { arms: {} };
        for (const id of H.ARMS) { const a = id === "BASE" ? base : load(id, k); const { traj, ...rest } = a; res.ks[k].arms[id] = { ...rest, distance: H.distances(base, a) }; }
    }
    fs.rmSync(dir, { recursive: true, force: true });
    res.report = H.report(res, h113());
    const file = steps === H.STEPS ? OUT : OUT.replace(/\.json$/, "-short.json");   // a short run never overwrites the round's file
    fs.writeFileSync(file, JSON.stringify(res) + "\n");
    for (const l of res.report) console.log(l);
}

if (args.includes("--arm")) await child();
else if (args[0] === "run") await run();
else if (args.includes("--from-json")) { const f = val("--from-json") && !val("--from-json").startsWith("--") ? val("--from-json") : OUT; for (const l of H.report(JSON.parse(fs.readFileSync(f, "utf8")), h113())) console.log(l); }
else { console.log("usage: node tools/ship/headToHead118Cmd.mjs run [--steps N] [--workers 4] | --from-json [file]"); process.exitCode = 2; }
