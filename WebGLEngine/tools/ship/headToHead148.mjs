// WebGLEngine/tools/ship/headToHead148.mjs -- Round H148 (brain/HEAD_TO_HEAD.md): the live view runs as fast as the card allows. The page
// is driven in a real browser: exact runs (the page is still the model) and then the live view timed end to end at each speed setting.
// The command is headToHead148Cmd.mjs.
import * as F from "../../brain/flywireData.mjs";
import { HEADLESS_SHELL } from "./playwrightResolve.mjs";   // the browser this box has, not the one build this Playwright would download (v4952: Greener has another)
import { serve, adapterIsHardware, RIG_H142, ROWS_V783 } from "./headToHead145.mjs";

export const STEPS = 10000, SEEDS = Object.freeze([0, 1, 2, 3, 4]), SETTINGS = Object.freeze(["90", "900", "auto"]);
export const WARM = 2000, END = 32000, FASTER_X = 2, REAL_TIME = 10000, MIN_FPS = 20;
export { adapterIsHardware, RIG_H142 };

/** Time the page's live view at one setting, in the page: steps of model time and frames per wall second between `warm` and `end`. */
const LIVE = async ({ setting, warm, end, timeoutMs }) => {
    const $ = (id) => document.getElementById(id), st = () => window.__flyBrain.state();
    const until = async (fn) => { const t = performance.now(); while (!fn()) { if (performance.now() - t > timeoutMs) throw new Error("timed out at " + st().steps + " steps"); await new Promise((r) => setTimeout(r, 5)); } };
    if (st().running) $("run").click();
    await until(() => !st().running);
    $("reset").click(); await until(() => st().steps === 0);
    const sp = $("speed"); sp.value = setting; sp.dispatchEvent(new Event("change"));
    $("run").click();
    await until(() => st().steps >= warm); const a = { ...st(), wall: performance.now() };
    await until(() => st().steps >= end); const b = { ...st(), wall: performance.now() };
    $("run").click(); await until(() => !st().running);
    const secs = (b.wall - a.wall) / 1000;
    return { setting, steps: b.steps, stepsPerSecond: (b.steps - a.steps) / secs, fps: (b.frames - a.frames) / secs, stepsPerFrame: b.stepsPerFrame, msPerStepModel: b.msPerStep,
             drift: window.flyBrainWindowDrift(), speed: $("speedOut").textContent };
};

export async function drivePage({ chromium, launchArgs, engRoot, csvPath, pqPath, steps = STEPS, seeds = SEEDS, settings = SETTINGS, warm = WARM, end = END, drive = null,
                                   watch = [F.MN9.left, F.MN9.right], loadTimeoutMs = 600000, liveTimeoutMs = 900000 }) {
    const srv = await serve(engRoot), b = await chromium.launch({ ...(HEADLESS_SHELL && { executablePath: HEADLESS_SHELL }), args: [...launchArgs] }), errors = [];
    try {
        const p = await b.newPage();
        p.on("pageerror", (e) => errors.push(String(e).split("\n")[0]));
        p.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`HTTP ${r.status()} ${r.url()}`); });
        await p.goto(`http://127.0.0.1:${srv.address().port}/fly-brain.html?rule=port`, { waitUntil: "load" });   // H168: the rule this round was run on
        await p.setInputFiles("#csvFile", csvPath); await p.setInputFiles("#pqFile", pqPath);
        const st = () => p.evaluate(() => window.__flyBrain.state());
        await p.click("#useFiles");
        await p.waitForFunction(() => { const s = window.__flyBrain.state(); return (s.kind === "flywire" && !document.getElementById("run").disabled) || /failed|error|refus|Stopped|no WebGPU|lost/i.test(s.status); }, null, { timeout: loadTimeoutMs, polling: 250 });
        const out = { loaded: await st(), exact: [], live: [], errors };
        if (out.loaded.kind !== "flywire") return out;
        for (const s of seeds) out.exact.push({ seed: s, ...(await p.evaluate((a) => window.flyBrainRunExact(a), { steps, seed: s, drive, watch })) });
        for (const setting of settings) {
            try { out.live.push(await p.evaluate(LIVE, { setting, warm, end, timeoutMs: liveTimeoutMs })); }
            catch (e) { errors.push(`live at ${setting}: ` + String(e.message).split("\n")[0]); }
        }
        return out;
    } finally { await b.close(); srv.close(); }
}

export function checks(r, { expectNeurons = F.V783_NEURONS, expectRows = ROWS_V783, needPinned = true, needHardware = true, expect = (s) => RIG_H142[s], seeds = SEEDS, settings = SETTINGS, end = END } = {}) {
    const l = r.loaded || {};
    return [
        { name: "1 the page's adapter is hardware and it reports the pinned files (138,639 neurons, 15,091,983 connections)", ok: (!needHardware || adapterIsHardware(l.adapter)) && l.kind === "flywire" && (!needPinned || l.pinned === true) && l.n === expectNeurons && l.E === expectRows,
          detail: JSON.stringify({ adapter: l.adapter, pinned: l.pinned, n: l.n, E: l.E }) },
        { name: "2 the exact runs' MN9 counts equal Greener's H142 trials exactly", ok: r.exact.length === seeds.length && r.exact.every((x, k) => x.seed === seeds[k] && x.engine === "gpu" && JSON.stringify(x.counts) === JSON.stringify(expect(x.seed))) },
        { name: "3 at every setting the running window equals a fresh re-sum and the live run passes its end", ok: r.live.length === settings.length && r.live.every((x, k) => x.setting === settings[k] && x.drift.worst === 0 && x.steps >= end),
          detail: JSON.stringify(r.live.map((x) => [x.setting, x.drift.worst, x.steps])) },
        { name: "4 no page error", ok: (r.errors || []).length === 0, detail: (r.errors || []).slice(0, 3).join(" | ") },
    ];
}

export function verdictOf(r, cks) {
    if (!cks.every((c) => c.ok)) return { weighed: false, verdict: "NOT WEIGHED" };
    const at = (s) => r.live.find((x) => x.setting === s), base = at("90"), fast = at("auto");
    const f = { twice: fast.stepsPerSecond >= FASTER_X * base.stepsPerSecond, realTime: fast.stepsPerSecond >= REAL_TIME, fps: fast.fps >= MIN_FPS };
    const miss = [!f.twice && "under 2x the 90 setting", !f.realTime && "under real time", !f.fps && "under 20 frames a second"].filter(Boolean);
    return { weighed: true, ...f, ratio: fast.stepsPerSecond / base.stepsPerSecond, xRealTime: fast.stepsPerSecond / REAL_TIME, verdict: miss.length ? "NOT FASTER: " + miss.join(", ") : "FASTER" };
}

export function report(r) {
    if (r.notRun) return ["[h148] NOT RUN: " + r.notRun];
    const out = [`[h148] adapter ${r.loaded && r.loaded.adapter}`];
    for (const x of r.exact || []) out.push(`  exact seed ${x.seed}: MN9 ${JSON.stringify(x.counts)} (${(x.ms / 1000).toFixed(2)} s)`);
    for (const x of r.live || []) out.push(`  live ${x.setting.padEnd(4)}: ${Math.round(x.stepsPerSecond)} steps/s (${(x.stepsPerSecond / REAL_TIME).toFixed(2)}x real time), ${x.fps.toFixed(1)} fps, ${x.stepsPerFrame} steps/frame at the end`);
    for (const c of r.checks || []) out.push(`  ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? "  " + c.detail : ""}`);
    if (r.verdict) out.push("[h148] " + r.verdict.verdict + (r.verdict.weighed ? `  (Fastest ${r.verdict.ratio.toFixed(2)}x the 90 setting, ${r.verdict.xRealTime.toFixed(2)}x real time)` : ""));
    return out;
}
