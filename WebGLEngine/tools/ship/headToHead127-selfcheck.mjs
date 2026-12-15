// WebGLEngine/tools/ship/headToHead127-selfcheck.mjs -- gate for Round H127 (H126's timing on a quiet box).
// Synthetic results only: it opens no file but the library, times nothing, and needs no quiet box.
//
// Sabotage log: (filled in below once run)
import * as H from "./headToHead127.mjs";

let fail = 0;
const row = (name, ok, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? " -- " + detail : ""}`); if (!ok) fail++; };
const timingOf = (f21, load = 1.1) => H.SIDES.map((s) => ({ side: s, n: s * s, reps: H.REPS, old: 70 * s / 21, fast: (s === 21 ? 70 / f21 : 30) * s / 21, maxLoad: load }));
const good = (o = {}) => ({ cores: 4, blobs: { ...H.BLOBS }, timing: timingOf(2.3), ...o });

row("1 a clean result is weighed and FASTER", H.verdictOf(good()).weighed && H.verdictOf(good()).faster === true, H.verdictOf(good()).line);
row("2 1.99x at 21 x 21 is NOT FASTER, 2.00x is FASTER", H.verdictOf(good({ timing: timingOf(1.99) })).faster === false && H.verdictOf(good({ timing: timingOf(2.0) })).faster === true);
const changed = good({ blobs: { ...H.BLOBS, "physics/learned/nedoNetFast.mjs": "0".repeat(40) } });
row("3 a changed nedoNetFast.mjs fails check 1", H.checksOf(changed).failed.join() === "1");
const missing = good({ blobs: { "physics/learned/nedoNetFast.mjs": H.BLOBS["physics/learned/nedoNetFast.mjs"] } });
row("4 a missing nedoNet.mjs hash fails check 1", H.checksOf(missing).failed.includes(1));
row("5 a load of exactly half the cores fails check 2 (strictly below, as H126)", H.checksOf(good({ timing: timingOf(2.3, 2.0) })).failed.join() === "2" && H.checksOf(good({ timing: timingOf(2.3, 1.999) })).weighed);
row("6 one side's load over the line fails check 2", (() => { const t = timingOf(2.3); t[1].maxLoad = 2.4; return H.checksOf(good({ timing: t })).failed.join() === "2"; })());
row("7 a missing side or a short rep count fails check 3", H.checksOf(good({ timing: timingOf(2.3).slice(0, 2) })).failed.includes(3) && (() => { const t = timingOf(2.3); t[2].reps = 5; return H.checksOf(good({ timing: t })).failed.join() === "3"; })());
row("8 a NaN timing fails check 3", (() => { const t = timingOf(2.3); t[0].fast = NaN; return H.checksOf(good({ timing: t })).failed.join() === "3"; })());
row("9 NOT RUN is never weighed and says why", (() => { const v = H.verdictOf({ notRun: "load stayed high" }); return !v.weighed && /^NOT RUN: load stayed high/.test(v.line) && H.report({ notRun: "x" }).length === 1; })());
row("10 R2 reads within 10% of H126 per size", H.nearH126({ timing: H.SIDES.map((s) => ({ side: s, old: H.H126_FACTOR[s] * 1.09, fast: 1 })) }) && !H.nearH126({ timing: H.SIDES.map((s) => ({ side: s, old: H.H126_FACTOR[s] * (s === 81 ? 1.11 : 1), fast: 1 })) }));
row("11 the blobs pinned are H126's registration's", H.BLOBS["physics/learned/nedoNetFast.mjs"] === "86e467850cfb2cfaa89a887d71cac78372518791" && H.BLOBS["physics/learned/nedoNet.mjs"] === "3d6c3aa224dafaad86a9f56a05183629aa43030a");
row("12 the report names every side and both files", (() => { const r = H.report(good()); return H.SIDES.every((s) => r.some((l) => l.includes(`${s} x ${s}`))) && Object.keys(H.BLOBS).every((p) => r.some((l) => l.includes(p))); })());

console.log(fail ? `FAILED: ${fail} row(s)` : "all checks pass");
process.exitCode = fail ? 1 : 0;
