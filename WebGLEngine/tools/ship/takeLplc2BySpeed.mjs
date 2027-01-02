// WebGLEngine/tools/ship/takeLplc2BySpeed.mjs -- the command of brain/FLY_RETINOTOPY_RF_WIP.md Part 179 (registered first): what an LPLC2 cell must put out at each size and each speed, from the recordings alone.
// No exports: the library is brain/lplc2BySpeed.mjs, its gate brain/lplc2BySpeed-selfcheck.mjs.
//
//   node tools/ship/takeLplc2BySpeed.mjs            what it would do
//   node tools/ship/takeLplc2BySpeed.mjs --write    the fits and the checks, to brain/lplc2BySpeedRun.json (once; prints no result: commit it unread)
//   node tools/ship/takeLplc2BySpeed.mjs --read     the readings, from that file
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as D from "../../brain/lplc2Decay.mjs";
import * as N from "../../brain/lplc2Inputs.mjs";
import * as X from "../../brain/lplc2Release.mjs";
import * as Z from "../../brain/lplc2BySpeed.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "brain", f), "utf8")), SAY = "[takeLplc2BySpeed]", OUT = path.join(ENG, "brain", "lplc2BySpeedRun.json"), R = Z.SPEED179;
const IN = { speeds: "klapoetke2017FigED3.json", traces: "klapoetke2017FigED4g.json", t5: "arenz2017T5.json" };
const fly = X.fly171(read(IN.speeds)), data = { curves: fly.curves, peaks: Object.fromEntries(X.RELEASE171.speeds.map((v, i) => [v, fly.peaks[i]])), traces: D.fly155(read(IN.traces)).traces, t5: N.t5of175(read(IN.t5)) };
function write() {
    if (fs.existsSync(OUT)) { console.error(`${SAY} REFUSED: brain/lplc2BySpeedRun.json exists -- the round is run once`); process.exit(2); }
    const stop = (why) => { throw new Error(`STOPPED (Part 179's checks): ${why}; nothing written`); }, t0 = Date.now(), arms = {}, rows = []; let bases = null, at = null;
    const basesOf = (s) => { const k = `${s.tau} ${s.lag}`; if (k !== at) { at = k; bases = Z.bases179(s.tau, s.lag); } return bases; };
    for (const arm of R.arms) {
        const mine = Z.settings179(arm).map((s) => Z.fit179(s, data.curves, R, basesOf(s))); if (!mine.every((x) => [x.miss, ...x.f, ...Object.values(x.g)].every(Number.isFinite))) stop(`${arm}: a number that is not finite`);
        const x = mine.reduce((a, b) => (b.miss < a.miss ? b : a)), b = Z.bases179(x.tau, x.lag), own = Z.curves179(x, b); if (Z.miss179(own, data.curves) !== x.miss) stop(`${arm}: its best setting run again misses otherwise`);
        const again = Z.fit179(Object.fromEntries(["arm", "tau", "lag", "K", "u"].filter((k) => k in x).map((k) => [k, x[k]])), own); if (!(again.miss < 0.1 && R.speeds.every((v) => Math.abs(again.g[v] / x.g[v] - 1) <= 0.02))) stop(`${arm}: its own curves do not give its g back`);
        arms[arm] = Z.read179(x, mine, data); rows.push(...mine.map(({ f, ...q }) => q)); console.log(`${SAY} ${arm} fitted (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
    for (const q of rows.filter((x) => x.arm === "LEAK" && x.lag === 0)) if (Z.table179(data.curves, [q.tau]).miss > q.miss + 1e-9) stop(`the table misses more than LEAK at a decay of ${q.tau}`);
    fs.writeFileSync(OUT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 179", from: Object.values(IN).map((f) => `brain/${f}`), settings: rows.length, checked: "every arm's best run again gives its miss, its own curves give its g back, and the table is never worse than LEAK", table: Z.table179(data.curves), arms, rows, seconds: Math.round((Date.now() - t0) / 1000) }) + "\n");
    console.log(`${SAY} wrote brain/lplc2BySpeedRun.json -- commit it before reading it (--read)`);
}
const { flags } = parseOrExit("takeLplc2BySpeed", { flags: ["--write", "--read"] });
if (flags.has("--write") && flags.has("--read")) { console.error(`${SAY} REFUSED: --read and --write together`); process.exit(2); }
if (flags.has("--write")) { try { write(); } catch (e) { console.error(`${SAY} ${e.message}`); process.exitCode = 1; } }
else if (flags.has("--read")) { if (!fs.existsSync(OUT)) { console.error(`${SAY} brain/lplc2BySpeedRun.json does not exist -- run --write and commit it first`); process.exit(2); } for (const line of Z.report179(JSON.parse(fs.readFileSync(OUT, "utf8")), data)) console.log(line); }
else console.log(`${SAY} Part 179: would fit one curve of size times one number a speed to the fly's three curves through ${R.arms.join(", ")} (${R.arms.reduce((s, a) => s + Z.settings179(a).length, 0)} settings), ask its best for the fast peaks and the partial growths, and write brain/lplc2BySpeedRun.json. --write runs it, --read reads it.`);
