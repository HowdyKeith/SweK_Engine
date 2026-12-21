// WebGLEngine/tools/ship/headToHead114Cmd.mjs -- Round H114 of brain/HEAD_TO_HEAD.md (registered 2026-12-10): H100 at batch size 4,
// for a GPU with 8 GB. Export-free on purpose: it is H100's command (tools/ship/headToHead100Cmd.mjs) with `--variant 114`, so the
// prerequisites, the training, the conversion and the grading are H100's line for line; only the recipe differs (nedoTrainRig.mjs
// VARIANTS["114"]: batch_size 4 in train-b4.yaml, a GPU of at least 7,680 MiB, <home>/swek-h114, brain/rig-results/head-to-head114*).
//   node tools/ship/headToHead114Cmd.mjs read  [--nedo-home <dir>] [--python <exe>]   (the phase tools/ship/rigRunner.mjs runs; "run" is the same)
//   node tools/ship/headToHead114Cmd.mjs check [--nedo-home <dir>] [--python <exe>]   the prerequisite check alone
//   node tools/ship/headToHead114Cmd.mjs read --from-json <file>
//   node tools/ship/headToHead114Cmd.mjs regrade --reference h101   H171: H114 graded again on H101's reference (needs the weight files)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const args = process.argv.slice(2);
if (args.includes("--variant")) { console.error("headToHead114Cmd: the recipe is H114's; run headToHead100Cmd.mjs for another"); process.exit(2); }
if (!(args[0] === "read" || args[0] === "run" || args[0] === "check" || args[0] === "regrade")) { console.error("usage: read | check | read --from-json <file>   (see the header)"); process.exit(2); }
const r = spawnSync(process.execPath, [fileURLToPath(new URL("./headToHead100Cmd.mjs", import.meta.url)), ...args, "--variant", "114"], { stdio: "inherit" });
process.exit(r.status === null ? 1 : r.status);
