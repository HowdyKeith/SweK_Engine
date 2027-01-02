// WebGLEngine/tools/roundhouse/sensitivitySweep.mjs -- v4488
//
// libmSensitivitySweep over the whole lab, ONE CHILD PROCESS PER DEVICE, under a hard cap.
//
// *** WHY NOT JUST RUN THE SWEEP. *** Because it does not return. libmSensitivity-selfcheck's header says
// "~150s: three builds of the whole lab"; measured at v4488 the sweep ran forty minutes on an idle box without
// finishing, and with the eight known non-finishers DECLINED IN-PROCESS it still exceeded 900 s.
//
// TWO SEPARATE COSTS, BOTH MEASURED:
//   1. EIGHT DEVICES DO NOT FINISH -- em, optics, kh, kuramoto, hydrostatic, twof, stability, flip3d. Only an
//      external kill bounds those, which is v4486's finding about optics.converge in a second place.
//   2. THE PROCESS GETS SLOWER AS IT GOES. The same 120 devices that do finish cost 476.7 s in separate
//      processes and OVER 900 s in one, about 1.9x. libmSensitivity says why in its own comment: counting
//      unspecified libm calls means instrumenting Math, and that "deoptimises those callsites for the rest of
//      the process", so every device pays for the ones before it. A skip list cannot return that cost; a fresh
//      process can.
//
// So the child process is not a convenience here -- it is the only arrangement in which this sweep terminates
// AND the only one in which its cost is roughly the sum of its parts.
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { DEVICE_NAMES } from "./devices.mjs";
import { summaryOf } from "./libmSensitivity.mjs";

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ONE = path.join(HERE, "sensitivityOne.mjs");

/** 90 s clears every device that finishes -- the slowest was pipe3d at 56.5 s -- with half again in hand. */
export const DEVICE_CAP_MS = 90000;

/** 2027-01-01, backlog `libm-twof-over-its-cap`: `jobs` devices at a time, each still in a process of its own. What is handed back is in the LIST'S order whatever finishes first, so it is the one-at-a-time sweep's
 *  but for the times; `summary.totalMs` stays the sum over the devices and not the wait. `child` is a gate's: a stand-in for sensitivityOne.mjs. */
export async function sensitivitySweepBudgeted({ capMs = DEVICE_CAP_MS, onDevice = null, devices = null, jobs = 1, child = ONE } = {}) {
    if (!Number.isInteger(jobs) || jobs < 1) throw new Error(`sensitivitySweep.sensitivitySweepBudgeted: jobs is a whole number from 1 (got ${jobs})`);
    const list = devices || DEVICE_NAMES;
    const rows = [], cost = {}, overCap = [], errored = [], noModes = [];
    let determinismFailures = 0;
    const one = async (device) => {
        const t0 = Date.now(), got = { device };
        try {
            const { stdout } = await run(process.execPath, [child, device],
                                         { timeout: capMs, maxBuffer: 64 * 1024 * 1024, killSignal: "SIGKILL" });
            const r = JSON.parse(stdout);
            // UNNUMBERED (2026-11-28): a device the mode table holds no mode for is not an ERROR -- the in-process sweep never visits it -- so it is named on its own list
            if (r.error === "no modes") got.to = noModes;
            else if (r.error) got.to = errored;
            else { got.rows = r.rows; got.failures = r.determinismFailures || 0; }
        } catch (e) {
            got.to = e.killed || e.signal === "SIGKILL" ? overCap : errored;
        }
        got.ms = Date.now() - t0;
        if (onDevice) onDevice(device, got.ms, got.to === overCap);
        return got;
    };
    const done = new Array(list.length); let next = 0;
    await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, async () => { while (next < list.length) { const i = next++; done[i] = await one(list[i]); } }));
    for (const g of done) {
        cost[g.device] = g.ms;
        if (g.to) g.to.push(g.device); else { rows.push(...g.rows); determinismFailures += g.failures; }
    }
    return {
        rows, determinismFailures, cost,
        // NAMED, so a caller reports an absence instead of inferring the lab was covered.
        overCap, errored, noModes,
        // UNNUMBERED (2026-11-28): the summary is libmSensitivity's own summaryOf(rows), so a gate reading this sweep reads every count the in-process one gives
        summary: {
            ...summaryOf(rows),
            devicesRun: list.length - overCap.length - errored.length - noModes.length,
            totalMs: Object.values(cost).reduce((a, b) => a + b, 0),
        },
    };
}

/**
 * MEASURED AT v4488 by running it. Reproduced twice within 0.4 s of each other (1196.7 s in the diagnostic
 * probe, 1196.3 s through this module), which is what makes the cost a figure rather than an impression.
 */
export const SWEEP_AT_V4488 = Object.freeze({
    at: "v4488",
    devicesRun: 120, deviceModes: 450, observables: 3305, moved: 650, wallMs: 1196325,
    overCap: Object.freeze(["em", "optics", "kh", "kuramoto", "hydrostatic", "twof", "stability", "flip3d"]),
    capMs: 90000,
    // The two numbers that decide the architecture. Same 120 devices, two arrangements.
    inSeparateProcessesMs: 476700,
    inOneProcessMs: 900000,            // a floor: `timeout 900` KILLED it, so the true figure is larger
    inOneProcessCompleted: false,
    statedInHeader: "~150s",
    // What the gate's own header claimed against what it costs. Not a drift -- it was never measured.
    understatedBy: 8,
});
