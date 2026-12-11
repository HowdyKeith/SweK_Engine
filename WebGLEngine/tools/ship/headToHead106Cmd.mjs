// WebGLEngine/tools/ship/headToHead106Cmd.mjs -- Round H106 stage A: the comparison (brain/HEAD_TO_HEAD.md, Round H106).
//
//   node tools/ship/headToHead106Cmd.mjs read      (writes brain/rig-results/head-to-head106.json; about a second)
//
// Check 5's two parts are run here: H96's selfcheck (its NeDO fixtures) in a child process, and a 3-step HANG reference
// compared with the energies H96's selfcheck pins for the same steps (tools/ship/h106-hang3.json, written by the
// first `read` from the tree BEFORE the port and committed with this round).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead106.mjs";
import * as X96 from "./headToHead96.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ENG, "brain/rig-results/head-to-head106.json"), HANG = path.join(ENG, "tools/ship/h106-hang3.json");

export function hang3() {
    const s = X96.sceneOf("HANG"), m = X96.modelOf(s);
    let x = Float64Array.from(s.rest), v = new Float64Array(x.length);
    const E = [];
    for (let n = 0; n < 3; n++) {
        const p = X96.stepProblem(s, x, v, n), r = X96.lbfgs(m, p.ctx, p.x0, X96.REFERENCES.h101);
        E.push(r.E, r.iterations);
        const vn = new Float64Array(x.length);
        for (let i = 0; i < x.length; i++) vn[i] = (r.x[i] - x[i]) / X96.DT;
        x = r.x; v = vn;
    }
    return E;
}

function read() {
    const fx = JSON.parse(fs.readFileSync(path.join(ENG, "tools/ship/nedo-contact-fixtures.json"), "utf8"));
    const rows = fx.contact.map(H.caseOf);
    const g = spawnSync(process.execPath, [path.join(ENG, "tools/ship/headToHead96-selfcheck.mjs")], { encoding: "utf8" });
    const before = JSON.parse(fs.readFileSync(HANG, "utf8")).values, now = hang3();
    const identity = { fixtures: g.status === 0 && !/^  FAIL/m.test(g.stdout), hang: before.length === now.length && before.every((e, i) => Object.is(e, now[i])) };
    const r = { rows, identity, report: H.report(rows, identity) };
    fs.writeFileSync(OUT, JSON.stringify(r, null, 1));
    for (const l of r.report) console.log(l);
    console.log("[h106] written " + path.relative(ENG, OUT).replace(/\\/g, "/"));
}

const MAIN = !!process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) { /* imported */ }
else if (process.argv[2] === "read") read();
else { console.log("usage: node tools/ship/headToHead106Cmd.mjs read"); process.exitCode = 2; }
