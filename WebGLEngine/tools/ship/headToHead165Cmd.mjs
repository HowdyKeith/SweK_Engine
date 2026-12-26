// WebGLEngine/tools/ship/headToHead165Cmd.mjs -- runs Round H165 (brain/HEAD_TO_HEAD.md) on this machine's CPU.
//   node tools/ship/headToHead165Cmd.mjs dump <testnet.json>                     (the test net and its kicks, for the Brian2 side)
//   python -I tools/ship/headToHead165Brian2.py <shiu clone>/model.py <testnet.json> <brian2.json>
//   node --max-old-space-size=6000 tools/ship/headToHead165Cmd.mjs read --brian2 <brian2.json>   (writes brain/rig-results/head-to-head165.json)
// The connectome comes from $SWEK_FLYWIRE_DIR (else ~/.swek/flywire), hash-pinned, downloaded if missing; it never enters the tree.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead165.mjs";
import { ensureData, loadLocal } from "./flywireFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), args = process.argv.slice(2);
const OUT = path.join(ENG, "brain/rig-results/head-to-head165.json"), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const write = (r) => { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n"); for (const l of H.report(r)) console.log(l); console.log("[h165] written " + path.relative(ENG, OUT).replace(/\\/g, "/")); };

if (args[0] === "dump" && args[1]) {
    fs.writeFileSync(args[1], JSON.stringify(H.testNet().dump)); console.log("[h165] test net written to " + args[1]);
} else if (args[0] === "read" && opt("--brian2")) {
    const t0 = Date.now(), b2 = JSON.parse(fs.readFileSync(opt("--brian2"), "utf8"));
    const repoRoot = path.resolve(ENG, ".."), log = (l) => console.log(l);
    let con, graph;
    try { con = await ensureData({ repoRoot, log }); graph = await loadLocal(con); }
    catch (e) { write({ round: "H165", notRun: "the data: " + e.message }); process.exit(0); }
    const h162 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head162.json"), "utf8"));
    // The connectome arms first: running the float64 test net first leaves the stepper about 5x slower in float32 (measured).
    const connectome = H.readOn(graph, { rightLB3b: h162.singles.map((s) => s.id), log }), test = H.testPart(b2);
    console.log(`[h165] test part: ${test.differ} differing steps`);
    const r = { round: "H165", test, connectome }, cks = H.checks(r);
    write({ ...r, checks: cks, verdict: H.verdictOf(r, cks), seconds: (Date.now() - t0) / 1000 });
} else { console.log("usage: node tools/ship/headToHead165Cmd.mjs dump <testnet.json> | read --brian2 <brian2.json>"); process.exitCode = 2; }
