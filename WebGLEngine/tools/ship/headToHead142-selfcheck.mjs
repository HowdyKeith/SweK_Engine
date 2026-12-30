// WebGLEngine/tools/ship/headToHead142-selfcheck.mjs -- gate for Round H142 and the FlyWire loader it rests on
// (brain/flywireData.mjs, tools/ship/flywireFetch.mjs, vendor/hyparquet). No connectome data: the parquet files are synthetic
// (tools/ship/fixtures/flywire/make.py), the downloads are a fake fetch, and the GPU run uses a hand-wired graph that carries the
// real sugar and MN9 ids on made-up neurons.
// Sabotages (2026-12-17, scratch worktree, one at a time; all red by name): U1 a pin off by one character -> 1. U2 fractional weights
//   accepted -> 2. U3 the sign dropped -> 2. U4 the row-group offset ignored -> 2. U5 ids through Number -> 2b. U6 an existing file
//   trusted unhashed -> 3. U7 the file kept before its hash -> 3. U8 a folder inside the repository allowed -> 3. U9 the control keeps
//   the drive -> 8. U10 every trial on seed 0 -> 8. U11 sugar neurons in the top list -> 8. U12 a strict 20 Hz bar -> 5. U13 MN9 left
//   only -> 5, 6. U14 the command without the repository named -> 7. U15 21 sugar ids found passes -> 4. (From U9 on row 3 was also
//   red: U8 had written its folder into the scratch tree, which the later runs saw.)
//   Row 2c (2026-12-17): C1 the browser route's Brotli returns zeros -> at first the gate died inside the parquet reader (exit 1, no row named);
//   fixed by reading each route under its own catch; re-sabotaged -> 2c red by name. C2 the Node route's BROTLI dropped -> 2c red by name.
//   C3 the reader takes one row group only -> the reader's own row-count refusal; the gate exits 1 at its first read (row 2), before 2c.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/flywireData.mjs";
import * as W from "./flywireFetch.mjs";
import * as H from "./headToHead142.mjs";
import * as L from "../../brain/lifShiuPort.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
console.log("headToHead142-selfcheck -- Shiu's sugar -> MN9 on the real connectome, and its loader\n");
const J = JSON.stringify, FIX = new URL("./fixtures/flywire/", import.meta.url), rd = (f) => fs.readFileSync(new URL(f, FIX));

ok("1 the pins are flysim's (commit 91bdd1e7, 100,804,642 and 3,327,347 bytes, their SHA-256), the neuron lists are 21 sugar GRNs and MN9 left/right, v783 has 138,639 neurons, the run is 30 trials of 10,000 steps at 150 Hz with 1,000 agreement steps and a 20 Hz bar",
   F.PINS.connectivity.sha256 === "efeb23fb99098e9c390f6869969b2a121a2ee92c833cfc45ecb2c1d8e1af0347" && F.PINS.completeness.sha256 === "bbb847a4cc2caaa7a16349722d220c087317b946d148d4d592d94d250617a311" &&
   F.PINS.connectivity.bytes === 100804642 && F.PINS.completeness.bytes === 3327347 && /91bdd1e7dcf193f3e7ca5a8933497fcef63b7960\/Connectivity_783\.parquet$/.test(F.PINS.connectivity.url) &&
   F.SUGAR_GRN_630.length === 21 && new Set(F.SUGAR_GRN_630).size === 21 && F.MN9.left === "720575940618238523" && F.MN9.right === "720575940660219265" && F.V783_NEURONS === 138639 &&
   H.TRIALS === 30 && H.STEPS === 10000 && H.RATE === 150 && H.AGREE_STEPS === 1000 && H.REPRODUCED_HZ === 20 && H.SUGAR_FOUND === 20);

// 2. the loader on synthetic parquet files written by pyarrow
{
    const exp = rd("expected.csv").toString().trim().split("\n").map((l) => l.split(",").map(Number)), comp = F.nodeCompressors(zlib);
    const same = (c) => c.rows === exp.length && exp.every((e, k) => c.pre[k] === e[0] && c.post[k] === e[1] && c.count[k] === e[2]);
    const sn = await F.connectionsFromParquet(rd("conn-snappy.parquet")), gz = await F.connectionsFromParquet(rd("conn-gzip.parquet"), { compressors: comp });
    let noGz = "", frac = "", miss = "";
    try { await F.connectionsFromParquet(rd("conn-gzip.parquet")); } catch (e) { noGz = e.message; }
    try { await F.connectionsFromParquet(rd("conn-fraction.parquet")); } catch (e) { frac = e.message; }
    try { await F.connectionsFromParquet(rd("conn-missing.parquet")); } catch (e) { miss = e.message; }
    ok("2 the loader reads every connection of a snappy file (int64, 5 row groups) and a gzip one (int32) exactly; gzip without Node's decoder, a fractional weight and a missing column are each refused by name",
       same(sn) && same(gz) && /unsupported compression codec: GZIP/.test(noGz) && /row 5 is 2\.5, not a whole number/.test(frac) && /no column "Postsynaptic_Index"/.test(miss), `${sn.rows} rows; ${frac}`);
    const g = await F.connectomeFrom({ csvText: rd("completeness.csv").toString(), parquetBytes: rd("conn-snappy.parquet") }), lk = F.lookup(g.index, ["720575940600007919", "720575940600000000", "1"]);
    let badCsv = ""; try { F.idsFromCsv(",Completed\nabc,True\n"); } catch (e) { badCsv = e.message; }
    ok("2b the root ids stay exact decimal strings above 2^53, in file order, with Windows line ends too; lookup keeps list order and names the ids it cannot find; a row without an id is refused",
       g.ids.length === 200 && g.ids[1] === "720575940600007919" && g.ids[199] === String(720575940600000000n + 199n * 7919n) && J(lk) === J({ found: [1, 0], missing: ["1"] }) && g.net.E === 3000 &&
       J(F.idsFromCsv(",C\r\n12,1\r\n34,1\r\n")) === '["12","34"]' && /row 1 does not start with a root id/.test(badCsv));
}
// 2c. Shiu's file is Brotli (15 row groups, the pandas index kept): Node decodes it with zlib, a browser with the vendored decoder
{
    const exp = rd("expected.csv").toString().trim().split("\n").map((l) => l.split(",").map(Number));
    const { decompressBrotli } = await import("../../vendor/hyparquet-compressors/src/brotli.js");
    const same = (c) => c.rows === exp.length && exp.every((e, k) => c.pre[k] === e[0] && c.post[k] === e[1] && c.count[k] === e[2]);
    const tryRead = async (o) => { try { return await F.connectionsFromParquet(rd("conn-brotli.parquet"), o); } catch (e) { return { rows: -1, error: e.message }; } };
    const viaNode = await tryRead({ compressors: F.nodeCompressors(zlib) }), viaJs = await tryRead({ compressors: F.browserCompressors(decompressBrotli) });
    let none = ""; try { await F.connectionsFromParquet(rd("conn-brotli.parquet")); } catch (e) { none = e.message; }
    ok("2c a Brotli parquet with the pandas index kept (as Shiu's is) reads exactly through Node's zlib and through the vendored JavaScript decoder a browser uses; with neither it is refused by name",
       same(viaNode) && same(viaJs) && /unsupported compression codec: BROTLI/.test(none), [viaNode.error && "Node: " + viaNode.error, viaJs.error && "JS: " + viaJs.error].filter(Boolean).join("; "));
}
// 3. the download: hash-pinned, never left half-written, never inside the repository
{
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "h142-")), body = Buffer.from("synthetic flywire file\n"), sha = crypto.createHash("sha256").update(body).digest("hex");
    const pins = { completeness: { file: "C.csv", url: "https://example.invalid/C.csv", bytes: body.length, sha256: sha } };
    let calls = 0; const fetchOk = async () => { calls++; return { ok: true, status: 200, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.length) }; };
    const a = await W.ensureData({ dir: tmp, pins, fetchImpl: fetchOk }), callsA = calls;
    const b = await W.ensureData({ dir: tmp, pins, fetchImpl: fetchOk }), callsB = calls;
    fs.writeFileSync(path.join(tmp, "C.csv"), "tampered");
    const c = await W.ensureData({ dir: tmp, pins, fetchImpl: fetchOk }), callsC = calls;
    const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), "h142-")); let wrong = "", http = "", inside = "";
    try { await W.ensureData({ dir: tmp2, pins, fetchImpl: async () => ({ ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(8) }) }); } catch (e) { wrong = e.message; }
    try { await W.ensureData({ dir: tmp2, pins, fetchImpl: async () => ({ ok: false, status: 404 }) }); } catch (e) { http = e.message; }
    const repo = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)));   // v4950: was `.pathname`, which is "/C:/..." on Windows (winPathGuard-selfcheck)
    try { await W.ensureData({ dir: path.join(repo, "WebGLEngine", "flywire-data"), repoRoot: repo, pins, fetchImpl: fetchOk }); } catch (e) { inside = e.message; }
    const left = fs.readdirSync(tmp2);
    ok("3 the download: fetched once and kept with its pinned hash; a file already right is not fetched again; a tampered one is fetched again; wrong bytes and an HTTP error are refused with nothing left behind; a folder inside the repository is refused before anything is written",
       a.files.completeness.downloaded === true && callsA === 1 && b.files.completeness.downloaded === false && callsB === 1 && c.files.completeness.downloaded === true && callsC === 2 &&
       fs.readFileSync(path.join(tmp, "C.csv")).equals(body) && !fs.existsSync(path.join(tmp, "C.csv.part")) && /not the pinned/.test(wrong) && /HTTP 404/.test(http) && left.length === 0 &&
       /inside the repository/.test(inside) && !fs.existsSync(path.join(repo, "WebGLEngine", "flywire-data")) && W.dataDir({ SWEK_FLYWIRE_DIR: "/x/y" }) === path.resolve("/x/y") && W.dataDir({}).endsWith(path.join(".swek", "flywire")),
       `${wrong.slice(0, 60)} | ${inside.slice(0, 60)}`);
    fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(tmp2, { recursive: true, force: true });
    const tracked = execFileSync("git", ["ls-files"], { cwd: repo, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter((f) => /(Connectivity|Completeness)_\d+\.(parquet|csv)$/i.test(f));
    ok("3b no FlyWire data file is tracked anywhere in the repository", tracked.length === 0, tracked.join(", ") || "none");
}
// 4-6. checks, verdict and report on hand-made readings
const trial = (seed, mn9) => ({ seed, mn9, spikes: 10, fired: 50, ms: 5 });
const good = (o = {}) => ({ n: 138639, rows: 15091983, sugar: { found: 20, missing: ["x"] }, mn9: { found: 2, missing: [] }, agreement: { steps: 1000, gpuSpikes: 9, cpuSpikes: 9, same: true, overCap: false },
                            trials: [trial(0, [80, 100]), trial(1, [70, 90])], control: { spikes: 0 }, top: [{ index: 1, id: "7", hz: 200 }], finite: true, steps: 10000, trialSeconds: 1, ...o });
const DATA = { hashesOk: true, wholeCounts: true };
{
    const all = H.checks(good(), DATA), fl = [H.checks(good(), { ...DATA, hashesOk: false })[0], H.checks(good({ n: 138638 }), DATA)[0], H.checks(good(), null)[0], H.checks(good({ sugar: { found: 21, missing: [] } }), DATA)[1],
        H.checks(good({ mn9: { found: 1, missing: ["y"] } }), DATA)[1], H.checks(good({ control: { spikes: 1 } }), DATA)[2], H.checks(good({ agreement: { ...good().agreement, same: false } }), DATA)[3], H.checks(good({ finite: false }), DATA)[4]];
    ok("4 the checks pass on a good reading; a hash off its pin, 138,638 neurons, no data, 21 sugar ids found, one MN9, one control spike, a GPU/CPU difference and a non-finite voltage each fail their own check",
       all.every((c) => c.ok) && fl.every((c) => !c.ok), J(fl.map((c) => c.ok)));
}
{
    const at = (a, b) => H.verdictOf(good({ trials: [trial(0, [a, b])] }), H.checks(good(), DATA));
    ok("5 the verdict: MN9's mean over both neurons and all trials; 20 Hz (10 and 30) is REPRODUCED, 19.99 is NOT REPRODUCED; a failed check is NOT WEIGHED",
       H.mn9Rate(good()) === 85 && J(H.sideRates(good())) === "[75,95]" && at(10, 30).verdict === "REPRODUCED" && at(19.99, 19.99).verdict === "NOT REPRODUCED" &&
       H.verdictOf(good(), H.checks(good({ control: { spikes: 3 } }), DATA)).verdict === "NOT WEIGHED");
    const lines = H.report({ ...good(), adapter: "GTX 1080", checks: H.checks(good(), DATA), verdict: H.verdictOf(good(), H.checks(good(), DATA)) });
    ok("6 the report gives the mean and each side's rate with the trial spread, how much of the brain fired, the most active non-sugar neurons, each check and the verdict; NOT RUN says why",
       /MN9 over 2 trials of 1 s: 85\.0 Hz mean \(left 75\.0, right 95\.0; trial sd 5\.0\)/.test(lines[1]) && /50 \(0\.036% of the brain\)/.test(lines[2]) && /7 200/.test(lines[3]) && lines.length === 4 + 5 + 1 &&
       /VERDICT: REPRODUCED/.test(lines.at(-1)) && H.report({ notRun: "the FlyWire data: HTTP 404" })[0] === "[h142] NOT RUN: the FlyWire data: HTTP 404");
}
{
    const src = fs.readFileSync(new URL("./headToHead142Cmd.mjs", import.meta.url), "utf8");
    ok("7 the command fetches into the machine's data folder with the repository named (so it is refused inside it), writes NOT RUN with the reason when the data fails, and a smoke (trials other than 30) to its own file",
       /ensureData\(\{ repoRoot: path\.resolve\(ENG, "\.\."\)/.test(src) && /catch \(e\) \{ write\(\{ round: "H142", notRun: "the FlyWire data: " \+ e\.message/.test(src) && /SMOKE = trials !== H\.TRIALS/.test(src) && /SMOKE \? "head-to-head142-smoke\.json"/.test(src));
}
const skip = headlessGpuSkipReason();
if (skip) console.log("  ----  no headless GPU here (" + skip + "): row 8 not run");
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h142GateInstance = inst;
    const dev = await (await inst.requestAdapter()).requestDevice();
    // a made-up 400-neuron graph: neurons 0..19 carry 20 of the 21 sugar ids (the 15th is left out, as v783 leaves one out), 20..39 relay, 40 and 41 are MN9
    const n = 400, ids = Array.from({ length: n }, (_, i) => String(900000000000000000n + BigInt(i)));
    F.SUGAR_GRN_630.filter((_, k) => k !== 14).forEach((id, k) => (ids[k] = id)); ids[40] = F.MN9.left; ids[41] = F.MN9.right;
    const pre = [], post = [], cnt = [];
    for (let s = 0; s < 20; s++) for (let r = 20; r < 40; r++) if ((s + r) % 3 === 0) { pre.push(s); post.push(r); cnt.push(20); }
    for (let r = 20; r < 40; r++) { pre.push(r, r); post.push(40, 41); cnt.push(12, 10); }
    const extra = L.randomNet(n, 6000, { seed: 4, maxCount: 3 }); for (let i = 0; i < n; i++) for (let e = extra.rowPtr[i]; e < extra.rowPtr[i + 1]; e++) if (extra.col[e] >= 42) { pre.push(i); post.push(extra.col[e]); cnt.push(extra.cnt[e]); }
    const net = L.buildNet(n, pre, post, cnt), graph = { ids, index: new Map(ids.map((id, i) => [id, i])), net, rows: net.E };
    const r = await H.readOn(dev, graph, { trials: 3, steps: 2000, agreeSteps: 600, BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const cks = H.checks(r, DATA), seedsDiffer = new Set(r.trials.map((t) => t.spikes)).size > 1;
    ok("8 a real run on a hand-wired graph carrying the real ids: 20 sugar and 2 MN9 found (the left-out id named), the GPU equals the CPU, the control is silent, MN9 fires, the trials differ by seed, no sugar neuron among the most active",
       r.sugar.found === 20 && J(r.sugar.missing) === J([F.SUGAR_GRN_630[14]]) && r.mn9.found === 2 && cks.slice(1).every((c) => c.ok) && H.mn9Rate(r) > 20 && seedsDiffer && r.top.every((x) => x.index >= 20) && r.trials.length === 3 && r.trialSeconds === 0.2,
       `MN9 ${H.mn9Rate(r).toFixed(1)} Hz; ${r.agreement.gpuSpikes}/${r.agreement.cpuSpikes} agreement spikes; trial spikes ${r.trials.map((t) => t.spikes).join(", ")}`);
}
console.log(fails ? `\nheadToHead142-selfcheck: ${fails} FAILED` : "\nheadToHead142-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
