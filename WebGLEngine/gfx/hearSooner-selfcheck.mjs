// WebGLEngine/gfx/hearSooner-selfcheck.mjs -- THE GATE OF gfx/hearSooner.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 29, committed at c390bf587 before it existed).
//
//   node gfx/hearSooner-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// Pure rows on scripted queues and yields: awaitHeard asks once a turn and never submits, resolves with the value and rejects with the error, stops at its cap, counts; channelYield yields on a later turn
// through a MessageChannel (node has one) and is refused without one. The rig's timing is tools/ship/flyHearEngine-selfcheck.mjs's, not this gate's.
"use strict";
import { exitCleanly } from "../tools/ship/headlessGpu.mjs";

let n = 0, fails = 0, finished = false;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")}`); process.exit(1); });
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const HS = await import("./hearSooner.mjs");
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("\n1. awaitHeard, on a scripted queue and yield (the promise settles on the third yield)");
const rig = ({ settleAt = 3, reject = false, askRejects = false } = {}) => {
    const log = []; let turns = 0, settle = null;
    const promise = new Promise((res, rej) => { settle = () => (reject ? rej(new Error("map failed")) : res("VALUE")); });
    const queue = { onSubmittedWorkDone() { log.push("ask"); return askRejects ? Promise.reject(new Error("lost")) : Promise.resolve(); }, submit() { log.push("SUBMIT"); } };
    const yieldTask = async () => { log.push("yield"); if (++turns === settleAt) settle(); };
    return { log, promise, queue, yieldTask, settleNow: () => settle() };
};
{
    const r = rig(), counter = {}, v = await HS.awaitHeard(r.promise, { queue: r.queue, yieldTask: r.yieldTask, counter });
    ok("each turn ONE ask (onSubmittedWorkDone) then ONE yield, until the promise settles: three of each here; it resolves with the promise's value", eq(r.log, ["ask", "yield", "ask", "yield", "ask", "yield"]) && v === "VALUE");
    ok("it never submits (28.3: submitting while waiting made the trip 18 to 36 ms)", !r.log.includes("SUBMIT"));
    ok("counter.asks counts the asks (3)", counter.asks === 3);
    const r2 = rig({ reject: true });
    ok("a promise that rejects: awaitHeard rejects with ITS error, after the turns that ran", await rejectsWith(() => HS.awaitHeard(r2.promise, { queue: r2.queue, yieldTask: r2.yieldTask }), /^Error: map failed$|map failed/) && r2.log.filter((x) => x === "ask").length === 3);
    const r3 = rig({ askRejects: true });
    ok("an ask whose promise rejects is swallowed (no unhandled rejection) and the wait goes on to the value", (await HS.awaitHeard(r3.promise, { queue: r3.queue, yieldTask: r3.yieldTask })) === "VALUE");
    const r4 = rig(); r4.settleNow(); await Promise.resolve();
    const v4 = await HS.awaitHeard(r4.promise, { queue: r4.queue, yieldTask: r4.yieldTask });
    ok("a promise already settled before the wait: no ask and no yield at all (the settled flag is set before the first check), the value returned", v4 === "VALUE" && r4.log.length === 0);
    const r5 = rig({ settleAt: -1 });
    ok("a promise that never settles is refused by name at the cap (5 turns here), not an endless loop", await rejectsWith(() => HS.awaitHeard(r5.promise, { queue: r5.queue, yieldTask: r5.yieldTask, cap: 5 }), /5 turns and the promise never settled/) && r5.log.filter((x) => x === "ask").length === 5);
    ok("the default cap is 100000", HS.HEAR_CAP === 100000);
    const r6 = rig();
    ok("refusals by name: not a promise; a queue without onSubmittedWorkDone; no yieldTask; a cap of 0 or 1.5", await rejectsWith(() => HS.awaitHeard(42, { queue: r6.queue, yieldTask: r6.yieldTask }), /promise is not a promise/) && await rejectsWith(() => HS.awaitHeard(r6.promise, { queue: {}, yieldTask: r6.yieldTask }), /queue needs onSubmittedWorkDone/) && await rejectsWith(() => HS.awaitHeard(r6.promise, { queue: r6.queue }), /yieldTask/) && await rejectsWith(() => HS.awaitHeard(r6.promise, { queue: r6.queue, yieldTask: r6.yieldTask, cap: 0 }), /cap 0/) && await rejectsWith(() => HS.awaitHeard(r6.promise, { queue: r6.queue, yieldTask: r6.yieldTask, cap: 1.5 }), /cap 1.5/));
}

console.log("\n2. channelYield");
{
    const y = HS.channelYield(), order = [];
    const p = y().then(() => order.push("yielded"));
    await Promise.resolve(); order.push("microtask");
    await p;
    ok("channelYield (node's MessageChannel): resolves on a LATER turn -- after this turn's microtasks", eq(order, ["microtask", "yielded"]));
    const ys = await Promise.all([y(), y(), y()]);
    ok("three yields in flight all resolve, in order", ys.length === 3);
    y.close();
    ok("no MessageChannel: refused by name (setTimeout is not offered in its place)", throwsWith(() => HS.channelYield(null), /no MessageChannel here -- setTimeout\(0\) is clamped to 4 ms/));
    let made = 0; class FakeMC { constructor() { made++; this.port1 = { onmessage: null, close() {} }; this.port2 = { postMessage: () => this.port1.onmessage() , close() {} }; } }
    const fy = HS.channelYield(FakeMC); await fy();
    ok("it uses the MessageChannel it is given, one channel per yielder", made === 1);
}

finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
