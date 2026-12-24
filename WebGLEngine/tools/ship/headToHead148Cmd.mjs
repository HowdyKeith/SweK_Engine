// WebGLEngine/tools/ship/headToHead148Cmd.mjs -- runs Round H148 (brain/HEAD_TO_HEAD.md) on this machine's GPU, in headless Chromium.
//   node tools/ship/headToHead148Cmd.mjs read   (the rig runner's phase; writes brain/rig-results/head-to-head148.json)
//   node tools/ship/headToHead148Cmd.mjs read --smoke   (one exact seed, a short live window, any adapter; writes head-to-head148-smoke.json)
// The FlyWire files come from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; the page reads them from
// there through its file inputs. They never enter the tree.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead148.mjs";
import { ensureData } from "./flywireFetch.mjs";
import { HARDWARE_ARGS } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2), SMOKE = args.includes("--smoke");
const OUT = path.join(ENG, "brain/rig-results", SMOKE ? "head-to-head148-smoke.json" : "head-to-head148.json");
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h148] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };
const SMOKE_OPTS = { seeds: [0], warm: 360, end: 2160 };

if (args[0] === "read") {
    const { resolvePlaywright, browserSkipReason } = await import("./playwrightResolve.mjs");
    const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), why = browserSkipReason(chromium, from);
    let got = null;
    if (why) write({ round: "H148", notRun: "the browser: " + why, smoke: SMOKE });
    else {
        try { got = await ensureData({ repoRoot: path.resolve(ENG, ".."), log: (l) => console.log(l) }); }
        catch (e) { write({ round: "H148", notRun: "the FlyWire data: " + e.message, smoke: SMOKE }); }
    }
    if (got) {
        const t0 = Date.now(), opts = SMOKE ? SMOKE_OPTS : {};
        const r = await H.drivePage({ chromium, launchArgs: HARDWARE_ARGS, engRoot: ENG, csvPath: got.files.completeness.path, pqPath: got.files.connectivity.path, ...opts });
        const cks = H.checks(r, { needHardware: !SMOKE, ...(SMOKE ? { seeds: SMOKE_OPTS.seeds, end: SMOKE_OPTS.end } : {}) });
        write({ round: "H148", smoke: SMOKE, launchArgs: HARDWARE_ARGS, ...r, checks: cks, verdict: H.verdictOf(r, cks), seconds: (Date.now() - t0) / 1000 });
    }
} else { console.log("usage: node tools/ship/headToHead148Cmd.mjs read [--smoke]"); process.exitCode = 2; }
