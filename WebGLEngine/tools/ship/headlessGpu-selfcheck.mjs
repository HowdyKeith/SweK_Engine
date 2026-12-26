#!/usr/bin/env node
// WebGLEngine/tools/ship/headlessGpu-selfcheck.mjs -- v4292
//
// GRADES the browser-free WebGPU path against the browser one, on the same shader, in the same run.
//
// *** THE CLAIM IS AGREEMENT, NOT SPEED. *** A faster backend that returns different numbers is not a faster
// backend, it is a second renderer, and this tree has spent four rounds establishing how easily two GPU paths
// can differ while both being conformant. So section 2 compares element for element and section 3 proves the
// comparison can fail, before section 5 is allowed to mention a millisecond.
//
// Section 4 is the one that matters most operationally. Dawn aborts on a natural process exit AFTER doing the
// work correctly, so the failure mode is a gate that prints PASS and returns 134 -- or, read by stdout alone,
// a PASS on a process that died. That is checked by SPAWNING BOTH SHAPES and reading both exit codes, because
// a mitigation nobody has watched fail is not known to be doing anything.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as HG from "./headlessGpu.mjs";
// rig run 10: launched with PARITY_ARGS -- the two backends held to one picture must be on one rasteriser (tools/ship/webgpuHarness.mjs)
import { runWgslCompute, webgpuSkipReason, PARITY_ARGS } from "./webgpuHarness.mjs";
// v4647 -- the adapter's nature is READ, not asserted: this file said "a software rasteriser on both
// sides" in two places, unconditionally, and on Keith's Intel gen-9 through D3D12 both of those are
// false. The list lives in ONE place and is gated there (localModelProbe-selfcheck), so it is imported
// rather than copied.
import { SOFTWARE_HINTS } from "../../ui/localModelProbe.js";
import { lcgWgsl, lcgUniforms, lcgStatesCpu, lcgValuesCpu, unpackState, bracketsF64 }
    from "../../physics/render/pathTracerWgsl.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
let fails = 0;
const ok = (c, name, detail) => {
    console.log(`  ${c ? "PASS" : "FAIL"}${c ? "  " : "  !! "}${name}${detail ? "   " + detail : ""}`);
    if (!c) fails++;
};
const sec = (t) => console.log("\n" + t);

const skip = HG.headlessGpuSkipReason();
if (skip) {
    // *** v4534 -- THIS FAILED WITHOUT SAYING SO IN THE ONE FORMAT THE TREE COUNTS. *** The ship skill's rule
    // is "Count reds with `grep -c '^  FAIL'`, never `grep -c FAIL`" -- and this branch printed a summary
    // line and no row, so every tally built on that rule read ZERO REDS FOR A GATE THAT WAS FAILING. It is
    // the only gate in v4460's census that reported exit 1 with nothing to count, and it stayed classified as
    // "environmental, nothing to do" for the whole of this session's sweep because of it.
    //
    // The doctrine below is UNCHANGED and correct: a missing device is a red, not a skip. What changes is
    // that the red is legible to the counter the ritual actually uses.
    console.log("headlessGpu-selfcheck: NO NATIVE GPU -- " + skip);
    console.log("  FAIL  *** NO NATIVE GPU: the device this gate measures is absent, so nothing was measured ***   " + skip);
    console.log("\nFAIL -- 1 check(s)");
    console.log("A GATE THAT SKIPS IS NOT A GATE THAT PASSES. Every number here came off a real Dawn instance.");
    process.exit(1);
}

const N = 512, SEED = 1, STRIDE = 3, OUT = N * STRIDE;
const CODE = lcgWgsl(), UNI = lcgUniforms(SEED, N), WG = Math.ceil(N / 64);

// ---------------------------------------------------------------------------------------------------------
sec("1. THE DRIVER IS DISCOVERED, NOT HARDCODED -- AND IT COMES OUT OF THE BROWSER BUNDLE");
// ---------------------------------------------------------------------------------------------------------
{
    // v4616 -- *** THIS SECTION WAS UNCONDITIONALLY LINUX-SHAPED. *** A Vulkan ICD is how Dawn gets a software
    // rasteriser on Linux, where Vulkan is the ONLY backend; win32 (D3D12) and darwin (Metal) have their own
    // native backend and never need one, measured directly (see headlessGpu.mjs's own v4616 note). So finding
    // ZERO manifests on those platforms is the CORRECT reading, not a discovery failure -- asserting `> 0`
    // there would fail a working gate for the reason this whole round exists to stop happening.
    const icds = HG.findVulkanIcds();
    if (process.platform === "linux") {
        ok(icds.length > 0, "*** a SwiftShader ICD is found under the Playwright browser root ***",
           `${icds.length} manifest(s), first: ${icds[0]}`);
        ok(icds.every((p) => /chromium/i.test(p)),
           "and it ships INSIDE chromium -- the browser we are avoiding is where the driver lives",
           "so this takes no new dependency on a GPU driver; it uses the one the tree already downloads");
    } else {
        ok(icds.length === 0, "*** this platform's Dawn backend needs no Vulkan ICD, and correctly finds none ***",
           process.platform + " uses its own native backend (D3D12 on win32, Metal on darwin) -- " +
           "section 2 proves requestAdapter() succeeds without one");
    }
    ok(icds.join(",") === HG.findVulkanIcds().join(","), "discovery is stable across calls (sorted)",
       "two boxes with the same bundles must pick the same driver or their results are not comparable");
    ok(HG.findVulkanIcds("/nonexistent-browser-root").length === 0,
       "CONTROL: a root with no bundles finds nothing rather than throwing",
       "the skip reason has to be reachable, which means discovery must fail quietly");
    ok(HG.resolveWebgpu().from !== "", "node-webgpu resolves, and the gate can say from where",
       HG.resolveWebgpu().from);
    ok(HG.WEBGPU_PATHS.length > 1 && HG.WEBGPU_PATHS[0] === "webgpu",
       "the resolver is a LIST tried in order, per playwrightResolve.mjs's rule",
       "three gates each grew their own guess once and two went stale on the same box");
    // round 19's probe (the denoiser arc, section 64): SWEK_WEBGPU runs another package from one console, and a name that does
    // not resolve is REFUSED -- a run that asked for 0.6.2 and measured the global 0.6.0 would file one package's numbers
    // under the other's name. Driven with this box's own package, whatever its version, and with an empty directory.
    // SABOTAGES (round 19's probe, each restored by copy): the refusal replaced by a fall-through to the list -> this row red
    // alone; a relative path accepted -> this row red alone; webgpuPackage back to path.dirname(from) -> the next row red alone. The first draft of both rows passed their
    // NAME as the condition -- this file's ok() takes the condition first -- and printed "PASS true" whatever they held.
    const here = HG.webgpuPackage(HG.resolveWebgpu().from);
    const viaEnv = here ? HG.resolveWebgpu(undefined, { [HG.WEBGPU_ENV]: here.dir }) : { from: "" };
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "swek-webgpu-none-"));
    const bad = HG.resolveWebgpu(undefined, { [HG.WEBGPU_ENV]: emptyDir });
    ok(!!here && !!viaEnv.mod && path.normalize(viaEnv.from) === path.join(here.dir, "index.js") &&
       bad.mod === null && bad.from === "" && /holds no node-webgpu package/.test(bad.refused || "") &&
       HG.headlessGpuSkipReason(undefined, { [HG.WEBGPU_ENV]: emptyDir }) === bad.refused &&
       /not an absolute path/.test(HG.resolveWebgpu(undefined, { [HG.WEBGPU_ENV]: "node_modules/webgpu" }).refused || ""),
       "SWEK_WEBGPU names a package directory and is tried first; one that holds no package, or is not absolute, is REFUSED, not passed over to the list",
       `${here ? "node-webgpu " + here.version + " at " + here.dir : "no package here"}; an empty directory: ${bad.refused || "NOT refused"}`);
    try { fs.rmSync(emptyDir, { recursive: true, force: true }); } catch {}
    const fakeReq = { resolve: (m) => (m === "webgpu" ? path.join("/pk", "node_modules", "webgpu", "index.js") : null) };
    const fp = HG.webgpuPackage("webgpu", fakeReq, { platform: "win32", arch: "x64", read: () => JSON.stringify({ name: "webgpu", version: "0.6.2" }),
                                                     exists: (f) => f === path.join("/pk", "node_modules", "webgpu", "dist", "win32-x64", "dxcompiler.dll") });
    ok(!!fp && fp.dir === path.join("/pk", "node_modules", "webgpu") && fp.dawnDir === path.join("/pk", "node_modules", "webgpu", "dist", "win32-x64") &&
       fp.version === "0.6.2" && fp.dxcBeside === true && HG.webgpuPackage("", fakeReq) === null,
       "webgpuPackage resolves `from` to a FILE: the bare specifier's dawn.node directory is the package's, not \".\" -- with its version, and whether DXC ships beside it",
       fp ? `${fp.dawnDir}, ${fp.version}, DXC beside: ${fp.dxcBeside}` : "null");
}

// ---------------------------------------------------------------------------------------------------------
sec("2. THE TWO BACKENDS AGREE, ELEMENT FOR ELEMENT, ON THE TREE'S OWN SHADER");
// ---------------------------------------------------------------------------------------------------------
const tNative0 = Date.now();
const native = await HG.runWgslComputeNative({ code: CODE, outCount: OUT, uniforms: UNI, workgroups: WG });
const tNative = Date.now() - tNative0;
let browser = null, tBrowser = 0;
let SOFT = null, ADAPTER_NAME = "(unread)";
{
    ok(native.ok, "the native backend runs", native.ok
        ? `${native.adapter.vendor}/${native.adapter.architecture} -- ${native.adapter.description}`
        : native.reason);
    const bSkip = webgpuSkipReason();
    ok(!bSkip, "and the browser backend is available to compare against", bSkip || "");
    if (!native.ok || bSkip) { console.log("\nFAIL -- " + (++fails) + " check(s)"); process.exit(1); }

    const t0 = Date.now();
    browser = await runWgslCompute({ launchArgs: PARITY_ARGS, code: CODE, outCount: OUT, uniforms: UNI, workgroups: WG });
    tBrowser = Date.now() - t0;
    ok(browser.ok, "the browser backend runs", browser.ok ? `${browser.adapter?.vendor}/${browser.adapter?.architecture}` : browser.reason);

    ok(native.adapter.vendor === browser.adapter?.vendor &&
       native.adapter.architecture === browser.adapter?.architecture,
       "*** both report the SAME ADAPTER -- it is one rasteriser reached two ways ***",
       `${native.adapter.vendor}/${native.adapter.architecture}`);

    // Read ONCE, from the adapter both backends agreed on, and used by the timing note and the closing line.
    ADAPTER_NAME = `${native.adapter.vendor}/${native.adapter.architecture}`;
    SOFT = SOFTWARE_HINTS.test([native.adapter.vendor, native.adapter.architecture,
                                native.adapter.device, native.adapter.description].filter(Boolean).join(" "));

    let same = 0, firstDiff = -1;
    for (let i = 0; i < OUT; i++) {
        if (native.values[i] === browser.values[i]) same++;
        else if (firstDiff < 0) firstDiff = i;
    }
    ok(same === OUT, "*** every one of the returned floats is BYTE-IDENTICAL across the two backends ***",
       same === OUT ? `${same} of ${OUT}` : `${same} of ${OUT}, first difference at index ${firstDiff}`);
}

// ---------------------------------------------------------------------------------------------------------
sec("3. AND THE COMPARISON CAN FAIL, SO SECTION 2 IS A MEASUREMENT");
// ---------------------------------------------------------------------------------------------------------
{
    // Same shader, one different seed. If THIS came back identical the equality above would be a fact about
    // the comparison rather than about the backends -- v4290's silhouette band, one layer up.
    const other = await HG.runWgslComputeNative({ code: CODE, outCount: OUT, uniforms: lcgUniforms(SEED + 1, N), workgroups: WG });
    ok(other.ok, "a second native run with a different seed completes");
    let diff = 0;
    for (let i = 0; i < OUT; i++) if (other.values[i] !== browser.values[i]) diff++;
    ok(diff > OUT / 2, "*** CONTROL: a different seed disagrees with the browser run on most values ***",
       `${diff} of ${OUT} differ -- the equality in section 2 was not free`);

    // And the native result must satisfy the SAME arithmetic facts v4290 established through the browser.
    const cpu = lcgStatesCpu(SEED, N), f64 = lcgValuesCpu(cpu);
    let states = 0, brackets = 0;
    for (let i = 0; i < N; i++) {
        if (unpackState(native.values[i * 3], native.values[i * 3 + 1]) === cpu[i]) states++;
        if (bracketsF64(native.values[i * 3 + 2], f64[i])) brackets++;
    }
    ok(states === N, "the u32 state sequence is exact natively, as it was in the browser", `${states} of ${N}`);
    ok(brackets === N, "and every value still brackets the f64 answer, which is the WGSL contract", `${brackets} of ${N}`);
}

// *** v4814 -- SECTION 4'S THREE CHILDREN RUN AT ONCE; 4b'S TWO STILL RUN ONE AFTER THE OTHER, AND THAT WAS MEASURED. ***
// tools/ship/gateProfile.mjs --rig-slow put this gate at 8.7 s on Keith's Windows rig, 6.2 s of it inside spawnSync --
// five GPU device starts in series. Section 4's three (a device held at exit, the same with exitCleanly, the harness)
// do not depend on timing, so they overlap. 4b's per-call control DOES: it crashes only if V8 finalizes a Dawn instance
// in the middle of a later call, and load moves that. Measured here (4 cores), the per-call probe exited 0 -- a red --
// in 0 of 20 runs alone, 0 of 25 beside the shared probe, and 8 of 50 five at a time. So 4b stays serial, as it was.
// *** AND THAT CONTROL WAS ALREADY LOAD-SENSITIVE BEFORE THIS CHANGE, WHICH IS A FINDING, NOT A FIX. *** Three copies of
// the whole gate at once, ten rounds: the v4813 code went red 3 of 30 and this code 4 of 30, every red that row. Alone
// it is 0 of 20, and the quick sweep re-runs a red alone before it counts it, so a ship does not see it; a full
// sweep's 8-wide phase can. The assertions are unchanged; a child reaped at its cap has status null with the signal
// set, which every row below already treats as not-zero, as spawnSync's did.
function spawnChild(args, { timeout, env = process.env }) {
    return new Promise((resolve) => {
        // spawn's own timeout sends SIGTERM at the cap, as spawnSync's did; the outcome is whatever "close" reports.
        const ch = spawn(process.execPath, args, { env, stdio: ["ignore", "pipe", "pipe"], timeout, killSignal: "SIGTERM" });
        let stdout = "", stderr = "";
        ch.stdout.setEncoding("utf8").on("data", (d) => { stdout += d; });
        ch.stderr.setEncoding("utf8").on("data", (d) => { stderr += d; });
        ch.on("close", (status, signal) => resolve({ status, signal, stdout, stderr }));
        ch.on("error", (e) => resolve({ status: null, signal: null, stdout, stderr: stderr + String(e) }));
    });
}
const texinProbe = (perCall) => spawnChild(["--expose-gc", path.join(HERE, "textureInProbe.mjs")], { timeout: 10000,
    env: { ...process.env, SWEK_TEXIN_MODE: "order-gc", ...(perCall ? { SWEK_GPU_INSTANCE_PER_CALL: "1" } : {}) } });

// ---------------------------------------------------------------------------------------------------------
sec("4. THE EXIT HAZARD IS REAL, AND ITS EXACT CONDITION IS SPAWNED RATHER THAN ASSERTED");
// ---------------------------------------------------------------------------------------------------------
{
    // THE FIRST VERSION OF THIS SECTION WENT RED FOR THE RIGHT REASON. It claimed any natural exit after
    // requesting a device aborts, spawned a child that used runWgslComputeNative, and got status 0 -- because
    // that harness keeps its device LOCAL. The claim was too wide, and only a spawned process could show it.
    // Three shapes now, because the difference between them IS the finding.
    //
    // v4619 -- *** A RAW WINDOWS PATH IS NOT AN IMPORT SPECIFIER, AND THIS IS THE BUG posixAssumption.mjs
    // ALREADY NAMED ONCE. *** path.join(HERE, ...) JSON.stringify'd straight into `await import(...)` gives
    // Node's ESM loader "C:\\Users\\...\\headlessGpu.mjs" on Windows -- ERR_UNSUPPORTED_ESM_URL_SCHEME, the
    // exact failure posixAssumption.mjs's header already recorded from songHeightfield. Measured directly on
    // Keith's rig: all three spawned children in this section died on their own first line with status=1,
    // never SIGABRT/SIGSEGV, because none of them got past the import. pathToFileURL().href is a valid
    // specifier on every platform, POSIX included -- this is not a Windows-only guard, it fixes a latent bug
    // that happened to go unnoticed on Linux rather than adding a branch for one platform.
    const mod = JSON.stringify(pathToFileURL(path.join(HERE, "headlessGpu.mjs")).href);
    const prelude = `const HG = await import(${mod}); HG.configureVulkanIcd();
        const { create } = HG.resolveWebgpu().mod;`;
    // A device pinned at module scope -- reachable when the process ends.
    const holds = `${prelude}
        const dev = await (await create([]).requestAdapter()).requestDevice();
        console.log("WORK_OK:" + !!dev);`;
    // The harness, whose device is a local and is gone before it returns.
    const harness = `${prelude}
        const r = await HG.runWgslComputeNative({ code: ${JSON.stringify(CODE)}, outCount: 3,
            uniforms: new Float32Array(64), workgroups: 1 });
        console.log("WORK_OK:" + r.ok);`;
    // 2026-12-23: THE CONDITION WAS NARROWER STILL. The device is reachable at exit, and the INSTANCE it came from is not: `create([])` in one expression drops it. resolveWebgpu holds every instance now, and the same child
    // exits 0 (40 of 40, against 40 of 40 crashing or hanging without). So the child that must crash runs with the per-call switch, and a fourth child, without it, must not.
    const LOOSE = { ...process.env, SWEK_GPU_INSTANCE_PER_CALL: "1" }, KEPT = { ...process.env }; delete KEPT.SWEK_GPU_INSTANCE_PER_CALL;
    const run = (body, tail, timeout = 180000, env = KEPT) => spawnChild(["--input-type=module", "-e", body + "\n" + tail], { timeout, env });

    // *** v4814 -- THE CHILD THAT HOLDS ITS DEVICE SOMETIMES HANGS INSTEAD OF CRASHING, AND ALWAYS COULD. *** Measured
    // here, that child alone: 1 of 8 run one after another and 1 of 40 run five at a time slept in Dawn's exit path
    // past a 15 s cap; the rest died by SIGABRT or SIGSEGV in under 0.6 s. Under the old 180 s cap that was a 3-minute
    // run of this gate now and then, which the quick sweep's 20 s alone-cap reads as a red. A hang is the hazard too --
    // the row asserts "does not exit 0", and a child reaped at its cap has status null -- so this one child gets 10 s:
    // room for a GPU device start under load, and the WORK_OK row still requires its work to have finished first.
    // *** 2026-12-24 (v4952) -- IT SOMETIMES EXITS 0 TOO, SO IT GETS UP TO FIVE ATTEMPTS, AS 4b's CONTROL GETS THREE. *** Greener's first reading of this row (win32, node 24.15, a sweep going on) was status 0, and so was one
    // here on node 24 with three gates beside it; alone, 3 of 3 crashed on node 24 and all on node 22. The claim is that the shape CAN crash after a right answer, and one crash shows it. The children that must exit 0 get one attempt.
    // SABOTAGE: every attempt answered by the child that lets its device go -> 2 RED, this row ("attempt 5 of at most 5: status=0") and "the two differ"; restored md5-identical.
    const [first, heldClean, local, heldBoth] = await Promise.all([
        run(holds, "/* exit naturally, still holding the device */", 10000, LOOSE),
        run(holds, "HG.exitCleanly(0);", 180000, LOOSE),
        run(harness, "/* exit naturally; the harness released its device */"),
        run(holds, "/* exit naturally, holding the device; resolveWebgpu holds the instance */", 10000),
    ]);

    const tries = [first]; while (tries[tries.length - 1].status === 0 && tries.length < 5) tries.push(await run(holds, "/* exit naturally, still holding the device */", 10000, LOOSE));
    const held = tries[tries.length - 1], seen = held.status !== 0;
    ok(/WORK_OK:true/.test(heldBoth.stdout) && heldBoth.status === 0, "*** and the same child with its INSTANCE held as well exits 0: that is what resolveWebgpu gives every caller ***", `status=${heldBoth.status} signal=${heldBoth.signal}`);
    ok(tries.every((r) => /WORK_OK:true/.test(r.stdout)), "the child holding a device COMPLETES ITS WORK",
       "which is the whole trap: the numbers are right and the process still dies");
    // NOT PINNED TO SIGABRT. Sabotage C caught this child dying with SIGSEGV instead, so the signal Dawn
    // happens to die by is not stable -- and a check that named one of them would flake on a clean run for a
    // reason having nothing to do with what it is testing. The claim that matters is that it does NOT exit 0.
    // *** 2026-12-26 -- ON WINDOWS IT HAS NEVER BEEN SEEN TO CRASH, SO THERE IT IS READ OUT AND NOT ASSERTED. *** Greener (D3D12, node-webgpu 0.6.2, node 24.15) exited 0 on 2026-12-24 and again in all five attempts on
    // 2026-12-26, alone; here the FIRST attempt crashed in 6 of 6 runs of this gate that day, three on node 22 and three on 24.15. What a driver does at exit is a claim about the boxes it was seen on
    // (HG.EXIT_HAZARD.seenOn). There five clean exits are red, as they were; elsewhere they are a reading. Every other row of this section, 4b's crash among them, is asserted on every box.
    // SABOTAGE, each run and restored: every attempt answered by the child that lets its device go -> 2 RED on linux, as before; seenOn emptied -> 1 RED (the rule's row); the rule made to owe nothing -> 1 RED (the same); the rule made to owe it on every box -> 1 RED (the same).
    const owed = (platform, crashed) => crashed || HG.EXIT_HAZARD.seenOn.includes(platform);
    ok(owed("linux", false) && owed("linux", true) && owed("win32", true) && !owed("win32", false) && HG.EXIT_HAZARD.notSeen.win32.includes("all five attempts"),
       "the crash is owed where it has been seen, on linux: there five clean exits are a failure; where it never was they are a reading", `seen on ${HG.EXIT_HAZARD.seenOn.join(", ")}; not on win32: ${HG.EXIT_HAZARD.notSeen.win32}`);
    const how = `attempt ${tries.length} of at most 5: status=${held.status} signal=${held.signal}${held.error && held.error.code === "ETIMEDOUT" ? " (hung; killed at 10 s)" : ""}`;
    if (!owed(process.platform, seen)) console.log(`  ----  A REACHABLE DEVICE AT EXIT DID NOT CRASH HERE (${process.platform}): ${how}. So what exitCleanly() saves is not shown on this box, only that it ends well`);
    else ok(seen,
       "*** and a REACHABLE DEVICE at exit, its instance let go, CRASHES the process, after a correct result ***",
       `${how} -- the ending varies (SIGABRT, SIGSEGV and a hang all seen); the not-clean exit does not`);
    ok(/WORK_OK:true/.test(heldClean.stdout) && heldClean.status === 0,
       "*** exitCleanly() ends that same shape with status 0 ***",
       `status=${heldClean.status} signal=${heldClean.signal}`);
    if (owed(process.platform, seen)) ok(held.status !== heldClean.status,
       "the two differ, so the mitigation is load-bearing rather than decoration",
       `${held.status} vs ${heldClean.status} -- a guard nobody has watched fail is not known to do anything`);
    ok(/WORK_OK:true/.test(local.stdout) && local.status === 0,
       "*** and runWgslComputeNative is safe BY CONSTRUCTION -- natural exit, status 0, no guard needed ***",
       `status=${local.status} -- its device is a local and is released before the call returns`);
    ok(HG.EXIT_HAZARD.condition.includes("REACHABLE") &&
       HG.EXIT_HAZARD.firstDraftWasWrong.includes("narrowed"),
       "and the record states the NARROWED condition, and that it was narrowed",
       "a hazard recorded more widely than it was measured is a claim, not a finding");
}

// ---------------------------------------------------------------------------------------------------------
sec("4b. ONE DAWN INSTANCE PER PROCESS, BECAUSE A FINALIZED ONE KILLED THE NEXT CALL -- v4691");
// ---------------------------------------------------------------------------------------------------------
{
    // bloomFusedTexture-selfcheck exited 0xC0000005 on Keith's rig every run, in its fifth native call. Each call
    // used to create a Dawn instance and drop it; V8 finalizing those in the middle of a later call's read-back
    // is the crash, and tools/ship/textureInProbe.mjs reproduces it here by forcing the collection after each of
    // that gate's calls. The probe runs twice: as the harness is (one shared instance), and with
    // SWEK_GPU_INSTANCE_PER_CALL=1 restoring the per-call instance, which must crash -- a fix nobody has watched
    // the absence of fail is not known to do anything. Only a non-zero exit is asserted for the control: SIGSEGV
    // and SIGABRT both occur, as they do for EXIT_HAZARD, and a hang killed at the 10 s cap reads as one too. Each
    // child takes under a second here; the cap keeps a hang inside the sweep's 20 s alone-cap.
    // One after the other, and after section 4's children have exited -- see spawnChild above for the measurement.
    const lastMark = (r) => (String(r.stderr || "").match(/^@@ .*$/gm) || ["(no marker)"]).pop().slice(3);
    // *** v4815 -- THE CONTROL GETS UP TO THREE ATTEMPTS; THE SHARED ARM STILL GETS ONE. *** The per-call crash is a V8
    // finalizer landing in the middle of a later call's read-back, and load moves when finalizers run. Measured here (4
    // cores), the per-call probe exited 0 in 0 of 20 runs alone but 8 of 24 with four other probes beside it, and the
    // whole gate, three copies at once, went red on this row 3 of 30 (v4813 code) and 4 of 30 (v4814). A fourth draft --
    // the probe's five calls repeated three times in one child -- cut 8 of 24 to 3 of 24 and doubled the shared arm's
    // time, so it was dropped. The claim this row carries is "per-call instances crash this sequence and the shared one
    // does not", and that needs ONE crash, so a run that exits 0 is retried, at most twice. A retry only ever happens
    // when the first exits 0, so the usual cost is unchanged. The shared arm is NOT retried: one crash there is red.
    // SABOTAGE (v4815): SWEK_GPU_INSTANCE_PER_CALL removed from the control's env, so every attempt runs the shared
    // instance -> 1 RED, this row, "3 attempt(s), every one exited 0"; restored md5-identical.
    const shared = await texinProbe(false);
    const attempts = [];
    for (let k = 0; k < 3; k++) { const r = await texinProbe(true); attempts.push(r); if (r.status !== 0) break; }
    const perCall = attempts[attempts.length - 1];
    ok(shared.status === 0 && /all calls returned/.test(lastMark(shared)),
       "*** the gate's five calls with a forced collection after each COMPLETE, on the shared instance ***",
       `status=${shared.status} signal=${shared.signal}; last step: ${lastMark(shared)}`);
    ok(perCall.status !== 0,
       "*** and the SAME run with an instance per call CRASHES, so the shared instance is the fix and not luck ***",
       perCall.status !== 0
           ? `attempt ${attempts.length} of at most 3: status=${perCall.status} signal=${perCall.signal}; last step: ${lastMark(perCall)}`
           : `${attempts.length} attempt(s), every one exited 0 -- the per-call path no longer crashes, so the shared instance is not shown to be the fix`);
    // 2026-12-23: and an instance a CALLER makes is held for it. A module that makes plain objects is handed through resolveWebgpu; its instance goes out of reach, two collections are forced, and a WeakRef says
    // whether it is still there. Broken once: `HELD.push(g)` taken out -> this row alone.
    const code = `import { resolveWebgpu } from ${JSON.stringify(pathToFileURL(path.join(HERE, "headlessGpu.mjs")).href)}; const fake = { create: () => ({ made: 1 }) }, { mod } = resolveWebgpu(() => fake); let w; (() => { w = new WeakRef(mod.create([])); })(); for (let i = 0; i < 2; i++) { await new Promise((r) => setTimeout(r, 5)); gc(); } console.log(w.deref() ? "HELD" : "COLLECTED");`;
    const held = (perCall) => { const env = { ...process.env }; delete env.SWEK_WEBGPU; delete env.SWEK_GPU_INSTANCE_PER_CALL; if (perCall) env.SWEK_GPU_INSTANCE_PER_CALL = "1"; return String(spawnSync(process.execPath, ["--expose-gc", "--input-type=module", "-e", code], { encoding: "utf8", env, timeout: 10000 }).stdout).trim(); };
    const kept = held(false), loose = held(true);
    ok(kept === "HELD" && loose === "COLLECTED", "*** an instance a caller makes through resolveWebgpu's module and lets go of is HELD; with the per-call switch it is collected ***", `${kept || "no answer"} / ${loose || "no answer"}`);
}

// ---------------------------------------------------------------------------------------------------------
sec("5. NOW THE TIMING, WHICH IS OVERHEAD AND NOT GPU WORK");
// ---------------------------------------------------------------------------------------------------------
{
    ok(tNative < tBrowser, "*** the native call is faster than the browser call, this run ***",
       `${tNative} ms native vs ${tBrowser} ms browser`);
    ok(HG.MEASURED.whatIsTimed.includes("not GPU work"),
       "and the record says plainly that this is HARNESS overhead",
       `the adapter is ${SOFT ? "a software rasteriser" : "real silicon (" + ADAPTER_NAME + ")"} on both sides, so this number is harness overhead either way -- ` +
       `on a software adapter a GPU timing would mean nothing, and on real silicon it would be a driver's number rather than this harness's`);
    ok(Math.min(...HG.MEASURED.chromiumPerCallMs) > Math.max(...HG.MEASURED.nativeColdProcessMs),
       "the recorded ranges do not overlap: the slowest native cold process beats the fastest browser call",
       `browser ${Math.min(...HG.MEASURED.chromiumPerCallMs)}-${Math.max(...HG.MEASURED.chromiumPerCallMs)} ms, ` +
       `native cold ${Math.min(...HG.MEASURED.nativeColdProcessMs)}-${Math.max(...HG.MEASURED.nativeColdProcessMs)} ms`);
}

// ---------------------------------------------------------------------------------------------------------
sec("6. WHAT IS NOT SOLVED IS SAID IN THE MODULE, NOT ONLY HERE");
// ---------------------------------------------------------------------------------------------------------
{
    const src = (await import("node:fs")).readFileSync(path.join(HERE, "headlessGpu.mjs"), "utf8");
    ok(/WebGL2 IS UNCHANGED AND STILL NEEDS CHROMIUM/.test(src),
       "*** the module says WebGL2 still needs a browser ***",
       "Dawn is WebGPU only; renderGlslToPixels and renderThreePassToPixels are untouched");
    ok(typeof runWgslCompute === "function",
       "and the browser harness is still imported and used here rather than retired",
       "this is a second backend, not a replacement -- the GLSL gates keep launching chromium");
    ok(HG.LICENCES.nodeWebgpu.licence === "MIT" && HG.LICENCES.swiftShader.licence === "Apache-2.0",
       "the two licences are recorded, and they are not the same one",
       `${HG.LICENCES.nodeWebgpu.npm} MIT, SwiftShader Apache-2.0`);
    ok(HG.LICENCES.nodeWebgpu.vendored === false && HG.LICENCES.swiftShader.vendored === false,
       "*** and NEITHER is vendored -- the driver is reached by path inside Playwright's own bundle ***",
       "no file is copied into this repository, so no distribution obligation is added");
    // v4856 -- the pin moved to 0.6.2 (section 70). It is spelled twice -- the record here and the session-start hook that installs
    // it -- and two spellings of one fact are how a pin drifts, so the hook's WEBGPU_PIN is held to the record.
    // SABOTAGED v4856: the hook's WEBGPU_PIN set back to 0.6.0 -> 1 RED, this row; the record's dxc licence as "MIT" -> 1 RED, the
    // next. Each restored, md5 verified.
    // A tree without the hook (an unpacked release, which carries the engine and not the repository's .claude) holds the record alone.
    const hookPath = path.join(HERE, "..", "..", "..", ".claude", "hooks", "session-start.sh"), FS = await import("node:fs");
    const hook = FS.existsSync(hookPath) ? FS.readFileSync(hookPath, "utf8") : null;
    const hookPin = hook ? ((hook.match(/^WEBGPU_PIN=(\S+)$/m) || [])[1] || null) : null;
    ok(HG.LICENCES.nodeWebgpu.version === "0.6.2" && (hook === null || (hookPin === HG.LICENCES.nodeWebgpu.version && /npm install -g webgpu@\$WEBGPU_PIN\b/.test(hook) && !/webgpu@0\.6\.[01]\b/.test(hook))),
       "the pin is 0.6.2 (section 70), and the session-start hook installs exactly the version this record names -- and no other",
       `record ${HG.LICENCES.nodeWebgpu.version}, hook ${hook === null ? "not in this tree (an unpacked release)" : hookPin}`);
    ok(HG.LICENCES.dxc && HG.LICENCES.dxc.licence === "NCSA" && HG.LICENCES.dxc.vendored === false && /dxcompiler-LICENSE\.TXT/.test(HG.LICENCES.dxc.shipped),
       "  ...and the DXC 0.6.2 carries on win32 has its own licence recorded, read from the package (NCSA), and is not vendored either",
       HG.LICENCES.dxc ? HG.LICENCES.dxc.what : "no dxc entry");
    const icdBefore = process.env.VK_ICD_FILENAMES;
    process.env.VK_ICD_FILENAMES = "/somebody/elses/choice.json";
    const res = HG.configureVulkanIcd();
    ok(res.chosen === false && res.path === "/somebody/elses/choice.json",
       "*** an explicit VK_ICD_FILENAMES is never overridden ***",
       "somebody who set it meant it -- a real GPU, a debug driver -- and redirecting them would silently change what every number describes");
    if (icdBefore) process.env.VK_ICD_FILENAMES = icdBefore; else delete process.env.VK_ICD_FILENAMES;
}

// ---- SABOTAGE LOG ---------------------------------------------------------------------------------------
//
//   A  ICD_LEAF renamed, so discovery finds no Vulkan driver.
//      -> exit=1 at the skip gate, and the reason SEPARATES the two facts correctly: "node-webgpu resolved but
//      there is no Vulkan driver". That is browserSkipReason's rule -- report each fact on its own evidence
//      rather than guessing which half is missing -- reproduced here and working the first time.
//
//   B  the harness leaks its device to a module-scope variable, so it stops being safe by construction.
//      -> *** exit=134, AND THE GATE DIED MID-RUN RATHER THAN REPORTING. *** It printed nine PASS lines and
//      aborted inside section 2, at the moment Playwright spawned a browser -- so a reachable device does not
//      merely poison the exit, it destabilises the process while it is still working. A runner reading exit
//      codes still sees failure, which is the safe direction, but the gate cannot say why. Logged because a
//      sabotage that kills the instrument is a different result from one it diagnoses.
//
//   C  configureVulkanIcd stops honouring an explicit VK_ICD_FILENAMES.
//      -> exit=1, 2 red. One is the intended check. *** THE OTHER WAS A BRITTLE ASSERTION OF MINE, and the
//      sabotage is what found it: *** the held-device child died with SIGSEGV where every clean run had
//      produced SIGABRT, and section 4 was pinned to SIGABRT. The signal Dawn dies by is not stable; only the
//      non-zero exit is. The check now asserts that and says so, which also removes a flake that had nothing
//      to do with the thing being tested.
//
// A found the diagnosis working, B found that the worst version of this bug kills the instrument, and C found
// a brittle assertion in the gate itself. None went 0 RED.
// ================================================================================================
// *** v4573 -- THE TEXTURE PATH'S ARITHMETIC, WHICH THIS GATE HAS SHIPPED AND NEVER NAMED. ***
//
// definitionGates' census found these four exports unmentioned by any gate that imports this module:
// BYTES_PER_TEXEL, paddedBytesPerRow, halfToDouble and ICD_ROOT. They are not obscure -- they are the
// arithmetic that turns a read-back texture into numbers, and v4572's closing listed the texture path as the
// thing it could not check. A wrong bytes-per-row shears the image by a few texels per row, which reads as a
// shader defect; a wrong half decode reads as a backend divergence. Both are decided here, in eight lines of
// integer and bit arithmetic that nothing has ever exercised.
sec("8b. v4845 -- THE FINE CLOCK: ONE SPELLING, AND EVERY NATIVE CHILD THAT TIMES PASSES IT");
{
    // FINE_CLOCK_FLAG was the one export of this module no row here named (definitionGates' census). Dawn rounds every timestamp to a whole
    // 65,536 ns unless the device is made with it (render/denoiseTiming-selfcheck.mjs reads the grid). What can drift is the WIRING: a timing
    // child that builds its own flag list times on the rounded clock and every number it reports is a multiple of the quantum.
    const ENGR = path.resolve(HERE, "..", ".."), read = (r) => fs.readFileSync(path.join(ENGR, r), "utf8");
    const children = ["render/denoiseTiming-selfcheck.mjs", "render/denoiseCompile-selfcheck.mjs", "tools/denoiseBuildProbe.mjs"];
    const passes = children.map((r) => [r, [...read(r).matchAll(/\bmod\.create\(([^\n]*)/g)].map((m) => m[1])]);
    ok(HG.FINE_CLOCK_FLAG === "disable-dawn-features=timestamp_quantization" &&
        passes.every(([, calls]) => calls.length === 1 && /FINE_CLOCK_FLAG/.test(calls[0]) && !/timestamp_quantization/.test(calls[0])),
        "!! FINE_CLOCK_FLAG is Dawn's disable entry for timestamp_quantization, and every native child that times builds its device with it -- by name, not a hand-typed copy",
        passes.map(([r, c]) => `${path.basename(r)}: create(${(c[0] || "NONE").slice(0, 48)}`).join("; "));
}

sec("8c. v4851 -- ROUND 19'S CORE: THE COMPILER READ OFF THE PACKAGE, AND THE NATIVE ADAPTER NAMED WHERE realGpuRun READS IT");
{
    // Section 66 of render/learned-denoiser-preregistration.md: which compiler a native run on Windows will use cannot be read off
    // the adapter ("D3D12 driver version ..." under either), so it is read off the package. These rows hold the three exports
    // definitionGates found unnamed, on every box -- this one has no D3D12, so the win32 answers are driven with `platform`.
    // SABOTAGED v4851: versionAtLeast comparing the parts as strings -> the first row RED by name ("0.6.10" read below "0.6.2");
    // nativeCompiler ignoring a merged disable entry -> the second row RED by name; noteNativeAdapter calling a record without
    // isFallbackAdapter software -> the third row RED by name; each restored.
    const V = HG.versionAtLeast;
    ok(V("0.6.2", "0.6.2") && V("0.6.10", "0.6.2") && V("1.0.0", "0.6.2") && !V("0.6.1", "0.6.2") && !V("0.6", "0.6.2") &&
        !V("0.6.2-beta.1", "0.6.2") && !V(null, "0.6.2") && !V("", "0.6.2"),
        "!! versionAtLeast reads three numbers and compares them AS numbers; anything else is not at least anything (the safe side, FXC)",
        "0.6.10 >= 0.6.2, 0.6.1 < 0.6.2, and 0.6 / 0.6.2-beta.1 / null are not versions");
    const W = (pkg, flags = []) => HG.nativeCompiler({ pkg, platform: "win32", flags });
    const p062 = { version: "0.6.2", dxcBeside: true }, p061 = { version: "0.6.1", dxcBeside: true }, p062bare = { version: "0.6.2", dxcBeside: false };
    const said = [W(p062), W(p062, ["disable-dawn-features=use_dxc"]), W(p062, ["disable-dawn-features=timestamp_quantization,use_dxc"]),
                  W(p062, ["disable-dawn-features=timestamp_quantization"]), W(p062, ["enable-dawn-features=use_dxc"]), W(p061), W(p062bare), W(null),
                  HG.nativeCompiler({ pkg: p062, platform: "linux" })];
    ok(said.join() === "DXC,FXC,FXC,DXC,DXC,FXC,FXC,FXC,",
        "!! nativeCompiler: DXC only for win32, 0.6.2 or later, dxcompiler.dll beside dawn.node, and use_dxc not disabled -- also inside a MERGED disable entry; off win32, none",
        `0.6.2 ${said[0]}; use_dxc off ${said[1]}; merged with the fine clock ${said[2]}; fine clock alone ${said[3]}; 0.6.1 ${said[5]}; no DLL ${said[6]}; no package ${said[7]}; linux ${said[8]}`);
    const lines = [], recs = [], env = { SWEK_ADAPTER_LOG: "/nowhere/log.jsonl" };
    const sink = { env, say: (m) => lines.push(m), append: (f, t) => recs.push({ f, rec: JSON.parse(t) }) };
    const hw = HG.noteNativeAdapter({ isFallbackAdapter: false, info: { vendor: "nvidia", architecture: "pascal", description: "D3D12 driver version 32.0.15.8180" } },
        { ...sink, gate: path.join(HERE, "..", "..", "render", "denoiseTiming-selfcheck.mjs"), compiler: "DXC" });
    const sw = HG.noteNativeAdapter({ info: { vendor: "google", architecture: "swiftshader", description: "Vulkan" } }, { ...sink, gate: "x" });
    const quiet = HG.noteNativeAdapter({ info: { vendor: "intel", architecture: "gen-9" } }, { env: {}, say: () => {}, append: () => recs.push("WROTE") });
    ok(hw.software === false && sw.software === true && quiet.software === false && /hardware\); compiler, from the package: DXC/.test(lines[0]) && /SOFTWARE/.test(lines[1]) &&
        recs.length === 2 && recs[0].f === env.SWEK_ADAPTER_LOG && recs[0].rec.gate === "render/denoiseTiming-selfcheck.mjs" && recs[0].rec.software === false &&
        recs[0].rec.launchArgs.join() === "node-webgpu (native)" && recs[0].rec.adapter.vendor === "nvidia",
        "!! noteNativeAdapter names the adapter as a measured line with the package's compiler, and appends the record realGpuRun reads (gate relative, native, software an explicit boolean) -- only when a log is set",
        lines.join(" | ").slice(0, 200));
    // v4872 -- rig-adapter-features-probe's two exports, named in THIS gate: definitionGates found them exercised only by
    // realGpuRun-selfcheck, which imports the module but does not share its name, and the tree-wide ratchets read 351 and 686
    // against 350 and 684. ADAPTER_LIMITS is the list both halves of a run record; adapterCaps reads one adapter against it.
    // SABOTAGED v4872: adapterCaps leaving the features in insertion order -> this row RED by name; ADAPTER_LIMITS without
    // maxComputeWorkgroupStorageSize -> this row RED by name; noteNativeAdapter's record without caps -> this row RED by name; each
    // restored byte-identical (sha256).
    const L = HG.ADAPTER_LIMITS;
    const fakeCaps = HG.adapterCaps({ info: { subgroupMinSize: 16, subgroupMaxSize: 16 }, features: new Set(["timestamp-query", "subgroups", "shader-f16"]),
                                      limits: { maxComputeWorkgroupStorageSize: 16384, maxBufferSize: 268435456n } });
    const bare = HG.adapterCaps({ info: {} }), two = HG.adapterCaps({ limits: { maxBufferSize: 1, maxComputeWorkgroupSizeX: 256 } }, ["maxComputeWorkgroupSizeX"]);
    ok(Object.isFrozen(L) && L.length === 7 && new Set(L).size === 7 && L.includes("maxComputeWorkgroupStorageSize") && L.includes("maxBufferSize") &&
        JSON.stringify(fakeCaps.features) === JSON.stringify(["shader-f16", "subgroups", "timestamp-query"]) &&
        Object.keys(fakeCaps.limits).join() === L.join() && fakeCaps.limits.maxComputeWorkgroupStorageSize === 16384 && fakeCaps.limits.maxBufferSize === 268435456 &&
        fakeCaps.limits.maxStorageBuffersPerShaderStage === null && fakeCaps.subgroups.min === 16 && fakeCaps.subgroups.max === 16 &&
        bare.features === null && bare.limits === null && bare.subgroups === null && JSON.stringify(two.limits) === '{"maxComputeWorkgroupSizeX":256}' &&
        recs[0].rec.adapter.caps && recs[0].rec.adapter.caps.features === null && recs[0].rec.adapter.caps.subgroups === null,
        "!! ADAPTER_LIMITS is seven frozen limit names, and adapterCaps reads an adapter against them: features sorted, a BigInt limit as a number, a missing one null, subgroup sizes -- null for whatever it does not expose, and noteNativeAdapter's record carries it",
        `features ${fakeCaps.features.join(",")}; maxBufferSize ${fakeCaps.limits.maxBufferSize}`);
}

sec("9. THE TEXTURE READ-BACK ARITHMETIC");
{
    // BYTES_PER_TEXEL is four channels times the channel width, and saying it that way is the check: the
    // table is derivable, so a typo in it disagrees with its own definition rather than merely looking odd.
    ok(HG.BYTES_PER_TEXEL.rgba8unorm === 4 * 1 && HG.BYTES_PER_TEXEL.rgba16float === 4 * 2,
        "BYTES_PER_TEXEL is four channels times the channel width, not a remembered pair of numbers",
        `rgba8unorm ${HG.BYTES_PER_TEXEL.rgba8unorm} = 4x1, rgba16float ${HG.BYTES_PER_TEXEL.rgba16float} = 4x2`);
    // WebGPU requires every copyTextureToBuffer row to start on a 256-byte boundary. The padding is where a
    // reader shears an image, so the key is the alignment itself plus the smallest row that already meets it.
    const P = (n, f) => HG.paddedBytesPerRow(n, f);
    ok([[64, "rgba8unorm", 256], [40, "rgba8unorm", 256], [40, "rgba16float", 512],
        [32, "rgba16float", 256], [1, "rgba8unorm", 256]].every(([n, f, want]) => P(n, f) === want),
        "paddedBytesPerRow rounds UP to the 256-byte boundary copyTextureToBuffer requires",
        `40x rgba8unorm: 160 raw -> ${P(40, "rgba8unorm")}; 40x rgba16float: 320 raw -> ${P(40, "rgba16float")}`);
    ok([[64, "rgba8unorm"], [32, "rgba16float"]].every(([n, f]) => P(n, f) === n * HG.BYTES_PER_TEXEL[f]),
        "  and a row that is ALREADY aligned is returned unpadded, so the function is not simply a constant",
        `64x rgba8unorm and 32x rgba16float are both exactly 256`);
    // The unknown-format fallback is 4 bytes, and it is invisible at any n where 4 and 8 pad to the same
    // multiple -- 64 is exactly that n, which is why the distinction is taken at 40.
    ok(P(40, "nope") === P(40, "rgba8unorm") && P(40, "nope") !== P(40, "rgba16float"),
        "  and an unknown format falls back to four bytes a texel, checked at a width where four and eight DIFFER",
        `40: unknown ${P(40, "nope")}, rgba8unorm ${P(40, "rgba8unorm")}, rgba16float ${P(40, "rgba16float")}`);
    // *** THE HALF DECODE, KEYED ON ITS OWN MANTISSA RATHER THAN ON A PICKED TOLERANCE. *** rgba16float has
    // ten mantissa bits, so a round trip through it can lose at most one part in 2^11. MEASURED over 2000
    // values: 4.685e-4 against that bound of 4.883e-4 -- under it, and close enough to it that a decode
    // reading the exponent one bit wrong could not hide there.
    let worst = 0, at = 0;
    for (let i = 0; i < 2000; i++) {
        const v = (i - 1000) / 137;
        if (v === 0) continue;
        const e = Math.abs(HG.halfToDouble(HG.doubleToHalf(v)) - v) / Math.abs(v);
        if (e > worst) { worst = e; at = v; }
    }
    ok(worst < Math.pow(2, -11),
        "*** halfToDouble inverts doubleToHalf to within the format's OWN mantissa, 2^-11, over 2000 values ***",
        `worst ${worst.toExponential(3)} at ${at.toFixed(4)}, bound ${Math.pow(2, -11).toExponential(3)}`);
    ok(HG.halfToDouble(HG.doubleToHalf(0.5)) === 0.5 && HG.halfToDouble(HG.doubleToHalf(-0.5)) === -0.5,
        "  and it is EXACT for a value the format represents, sign included -- so the bound above is the format's and not the decoder's slack",
        "0.5 and -0.5 round trip bit for bit");
    {   // the carry: a value within half a ULP below a power of two rounds UP into the next binade (it was masked to the binade below: 0.4999924 -> 0.25)
        const cases = [[0.4999924, 0.5], [0.99999, 1], [1023.9, 1024], [65519, 65504], [65520, Infinity], [-0.4999924, -0.5], [6.1025e-5, 6.103515625e-5]];
        const got = cases.map(([v]) => HG.halfToDouble(HG.doubleToHalf(v)));
        let worst = 0; for (let i = 0; i < 20000; i++) { const v = Math.pow(2, (i % 26) - 12) * (1 - 1 / 4096 * (i % 7) * 0.1), b = HG.halfToDouble(HG.doubleToHalf(v)); worst = Math.max(worst, Math.abs(b - v) / v); }
        ok(cases.every(([, w], i) => got[i] === w) && worst < Math.pow(2, -11) + 1e-12,
            "*** doubleToHalf CARRIES a rounded-up mantissa into the exponent: 0.4999924 is 0.5, 0.99999 is 1, 65520 is infinity, the top of the denormals reaches the smallest normal; and 20,000 values just under a power of two are all within the format's own 2^-11 ***",
            cases.map(([v], i) => v + "->" + got[i]).join(", ") + "; worst " + worst.toExponential(2));
    }
    // The three branches an exponent field can take. A decoder that dropped the denormal case would pass
    // every row above, because the sweep never reaches 2^-14.
    ok(HG.halfToDouble(1) === Math.pow(2, -14) * (1 / 1024) &&
       HG.halfToDouble(0x7c00) === Infinity && Number.isNaN(HG.halfToDouble(0x7e00)),
        "  and all three exponent branches are reached: the denormal at e=0, infinity at e=31 m=0, NaN at e=31 m!=0",
        `denormal ${HG.halfToDouble(1).toExponential(3)}, ${HG.halfToDouble(0x7c00)}, NaN ${Number.isNaN(HG.halfToDouble(0x7e00))}`);
    // ICD_ROOT decides where the Vulkan ICD is looked for. It reads an env var with a fallback, and the
    // fallback is the container's real path -- so the check is the PRECEDENCE, which is the part that breaks.
    ok(HG.ICD_ROOT === (process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers"),
        "ICD_ROOT takes PLAYWRIGHT_BROWSERS_PATH when the environment sets it and falls back to the image's path",
        `${HG.ICD_ROOT}${process.env.PLAYWRIGHT_BROWSERS_PATH ? " (from the environment)" : " (the fallback)"}`);
    ok(HG.ICD_LEAF === path.join("chrome-linux", "vk_swiftshader_icd.json"),
        "  and ICD_LEAF is the path under it that findVulkanIcds joins, named here beside the root it is joined to",
        HG.ICD_LEAF);
}

// v4904 -- THE VULKAN ICD LEAVES MIRROR THE SHELL LEAVES. A fresh Linux box with a current Playwright keeps the full browser in chrome-linux64 and the headless shell in chrome-headless-shell-linux64; ICD_LEAVES named
// neither, so findVulkanIcds found no driver and thirteen GPU gates read red for want of one. Two rows: the two Linux layouts are FOUND in a fixture root, and every folder playwrightResolve.mjs's SHELL_LEAVES names has an
// ICD leaf under it (the older bare chrome-linux, chrome-win and chrome-mac folders are named). SABOTAGE (each restored): chrome-linux64 removed from ICD_LEAVES -> 1 RED, the fixture row (the mirror row does not see it: SHELL_LEAVES names
// no chrome-linux64 folder, which is why the fixture exists); chrome-headless-shell-linux64 removed -> 2 RED, the fixture and the mirror.
{
    const { SHELL_LEAVES } = await import("./playwrightResolve.mjs");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "swek-icd-layouts-"));
    try {
        for (const d of ["chromium-9999/chrome-linux64", "chromium" + "_headless_shell-9999/chrome-headless-shell-linux64"]) { fs.mkdirSync(path.join(root, d), { recursive: true }); fs.writeFileSync(path.join(root, d, "vk_swiftshader_icd.json"), "{}"); }
        const found = HG.findVulkanIcds(root).map((f) => path.relative(root, f).split(path.sep).join("/"));
        ok(found.length === 2 && found.includes("chromium-9999/chrome-linux64/vk_swiftshader_icd.json") && found.includes("chromium" + "_headless_shell-9999/chrome-headless-shell-linux64/vk_swiftshader_icd.json"),
            "findVulkanIcds finds the driver in BOTH layouts a current Playwright unpacks on Linux (chrome-linux64 and chrome-headless-shell-linux64), not only the old chrome-linux", found.join(", "));
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
    const OLD_BARE = new Set(["chrome-linux", "chrome-win", "chrome-mac"]);   // the older bare folders: ICD_LEAVES has chrome-linux, chrome-win and chrome-mac by name already
    const folders = [...new Set(SHELL_LEAVES.map((l) => l.split(path.sep)[0]))], have = new Set(HG.ICD_LEAVES.map((l) => l.split(path.sep)[0])), missing = folders.filter((f) => !have.has(f));
    ok(folders.length >= 8 && missing.length === 0 && [...OLD_BARE].every((f) => have.has(f)),
        "every folder playwrightResolve.mjs's SHELL_LEAVES names has a Vulkan ICD leaf under it too, so the next layout rename is one red row and not thirteen red gates",
        missing.length ? "MISSING an ICD leaf for: " + missing.join(", ") : `${folders.length} folders, all mirrored`);
}

// v4896 -- readingLine and reading: the measured line a kernel-versus-twin gate prints for the real-hardware report. The full grading (format, margin, NaN, the parser carrying it)
// is tools/ship/snowReadings-selfcheck.mjs; the two are named here, beside the module that owns them, with the one property a rig run leans on.
{
    const line = HG.readingLine("probe: kernel vs twin", 1.5e-7, 1e-3, 64, "Some Adapter");
    const printed = []; const log = console.log; console.log = (l) => printed.push(l); const returned = HG.reading("probe: kernel vs twin", 1.5e-7, 1e-3, 64, "Some Adapter"); console.log = log;
    ok(/^  ----  reading probe: kernel vs twin: worst 1\.50e-7 against a limit of 1\.00e-3, margin 6666\.7x over 64 values, adapter Some Adapter$/.test(line) && printed.length === 1 && printed[0] === line && returned === line,
        "readingLine builds a '----' measured line (the only kind realGpuRun keeps besides FAIL rows), and reading() prints exactly that line and returns it", line);
}

console.log(fails ? "\nFAIL -- " + fails + " check(s)" : "\nALL GREEN");
console.log(`unchecked here: ${SOFT ? "ANY GPU WORTH THE NAME. Both backends land on the same SOFTWARE rasteriser (" + ADAPTER_NAME + "), so nothing above says how Dawn behaves on real hardware, where the driver -- not the harness -- decides the numbers."
                                : "HOW THIS COMPARES TO A SOFTWARE RASTERISER. Both backends land on REAL SILICON here (" + ADAPTER_NAME + "), which is the case the first sixteen rounds of this file never saw; what is now unread is the software side it was written against."} ` +
    "Also unchecked: every WGSL gate in the tree still calls the browser harness; this round builds " +
    "the second backend and proves it agrees, and moving the callers over is a separate change with its own " +
    "risk. And WebGL2 is untouched: the GLSL gates need a browser and still launch one.");
HG.exitCleanly(fails ? 1 : 0);
