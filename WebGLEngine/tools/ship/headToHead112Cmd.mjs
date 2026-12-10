// WebGLEngine/tools/ship/headToHead112Cmd.mjs -- Round H112: the comparison (brain/HEAD_TO_HEAD.md, Round H112).
//
//   node tools/ship/headToHead112Cmd.mjs read      (writes brain/rig-results/head-to-head112.json; seconds, most of it the two gates)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead112.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head112.json");
const green = (g) => { const r = spawnSync(process.execPath, [path.join(ENG, "tools/ship", g)], { encoding: "utf8", cwd: ENG }); return r.status === 0 && !/^  FAIL/m.test(r.stdout); };

if (process.argv[2] === "read") {
    const fx = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-contact-fixtures.json"), "utf8"));
    const identity = { bits: fx.contact.every(H.identityOf), h106: green("headToHead106-selfcheck.mjs"), h110: green("headToHead110-selfcheck.mjs") };
    identity.gates = identity.h106 && identity.h110;
    const t = H.table(fx), r = { table: t, identity, verdict: H.verdictOf(t, identity), report: H.report(t, identity) };
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1) + "\n");
    for (const l of r.report) console.log(l);
} else { console.log("usage: node tools/ship/headToHead112Cmd.mjs read"); process.exitCode = 2; }
