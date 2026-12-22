#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopWRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round W (brain/VPX_LOOP_W_WIP.md, registered at da004bbd6 before any
// code). Run: node tools/ship/vpxLoopWRun-selfcheck.mjs   (about two and a half minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopW-selfcheck.mjs.
//
// TWO SECTIONS, as in Rounds Q's to V's Run gates:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, at once, on ports 48990 and up: a short
//      default play with X and a window helper put in PowerShell's place; a ball held in the kicker as the only ball, its ask files coming back when deleted; a script that never answers; one whose
//      FileExists fails; one that answers the channel test and nothing after; the left flipper's dead spot; the multiball; no unpause. On Windows the real helper is also run once on this gate's
//      own process, which has no window: that shows its C# compiles and answers there. *** THE STAND-IN ANSWERS THE ASKS IN OUR SCRIPT'S PLACE. NOTHING HERE SAYS VPX'S SCRIPT HOST HEARS ONE,
//      AND NOTHING HERE HAS MOVED A VPX WINDOW. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows W0 to WT are READ and PRINTED, NOT ASSERTED, with one line
//      `VPXLOOPW_JSON {...}` so the rig's result carries the read. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and says so.
//
// SABOTAGES (27, each one edit in its own worktree on its own ports, the gate run whole; C is tools/ship/vpxLoopW.mjs, T is tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER they were
// run; the runs with no edit were green):
//   C: R01 the records not read before a deaf ending (2), R02 a deaf channel played on (2), R03 ask 0 never written (15), R04 kickerr lines dropped (1), R05 the helper once only (2), R06 the helper on this
//   gate's own process (1), R07 some windows moved is behind (1, after the mend below), R08 a failed helper is behind (1), R09 stage F after a deaf channel (1), R10 a kick without its player (1), R11 the
//   ask's file one number on (2), R12 an escape without its player (1), R13 the ask files left (1), R14 the record gaps not measured (1), R15 the channel's answer taken for a kick (15), R16 no place for a
//   ball booked still (crash, exit 1), R17 Round U's script (16), R18 the measures on the first 900 samples (2), R19 Round V's reference (crash), R20 Round V's dead-spot rule (crash), R21 a record during
//   the escape pressing the player's want (2), R22 the escape cut at 500 ms (2), R23 a channel of 100 ms (11), R24 the helper's answer not read (1, after the mend below).
//   T: R26 the number never goes on (3), R27 a look every 6 s (2). R25 (ask 0 frees a held ball) is 0 red and EQUIVALENT: ask 0 is answered before any ball is in play.
//   FOUND, said plainly: (1) before the sweep, the first run of this gate showed a deaf channel reported as `W0 missed`: the job ended with its records unread, so no tick was counted. The command now reads
//   them first. (2) R07 and R24 were 0 red at first: no run had a helper that moved only some windows, and nothing read a helper's real output. Both have a check now, and were run again.
//   Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopW.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopWRun-selfcheck.mjs");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STANDIN = path.join(HERE, "vpxLoopStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (typeof cond === "function") { try { cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };   // a check given as a function is CALLED (Round R's ok took any function for a pass, and three of Round S's checks passed unread until its sweep found it)
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir();
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status;
const rd = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).read;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopw-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 8;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), eight runs at once on ports 48990 and up");
    const outFile = path.join(tmp, "default.json");
    const refM = W.referenceMeasuresW();   // worked out once BEFORE the runs: the runs share this process, and seconds of our simulator inside one would stall the others
    (await import("../../brain/vpxLoopU.mjs")).referenceMeasures();
    const never = { act: () => [-1, -1, 0], weightsHash: "never-presses" };
    const helperCalls = [];
    const fakeHelper = (label, answer) => (pid, ms) => { helperCalls.push({ label, pid, ms, at: performance.now() }); return new Promise((r) => setTimeout(() => r(answer), 300)); };
    const moved = { read: { windows: 2, moved: 2, front: 1 }, code: 0, err: "", ms: 300 }, refused = { read: null, code: 1, err: "refused", ms: 300 };
    const run = (nm, port, mode, extra) => () => C.runLoopW({ port, work: path.join(tmp, "w-" + nm), kit: kitFor(mode, { brain: never, ...extra }) });
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48990", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 }, putBehind: fakeHelper("default", moved) }) })),
        kicker: run("kicker", 48991, "kicker,keepask", { limits: { hardStopS: 300 }, putBehind: fakeHelper("kicker", refused) }),
        deafask: run("deafask", 48992, "deafask"),
        kickerr: run("kickerr", 48993, "kickerr"),
        deafkick: run("deafkick", 48994, "kicker,deafkick", { limits: { hardStopS: 70 } }),
        deadleft: run("deadleft", 48995, "deadleft", { limits: { hardStopS: 300 }, putBehind: fakeHelper("deadleft", { read: { windows: 2, moved: 1, front: 0 }, code: 0, err: "", ms: 300 }) }),
        multiball: run("multiball", 48996, "multiball", { limits: { hardStopS: 300 } }),
        nounpause: run("nounpause", 48997, "nounpause"),
    };
    const names = Object.keys(jobs);
    const got = await pool(names.map((k) => jobs[k]), CONCURRENT);
    const Rr = Object.fromEntries(names.map((k, i) => [k, got[i]]));
    const d = Rr.default.value, all = names.map((nm) => (nm === "default" ? d : Rr[nm]));
    console.log("  ----  the default run's report (shortened: one ball a player):");
    for (const l of Rr.default.kept) console.log(scrub(`        ${l}`));
    const sidecar = (nm) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "table", "exampleTable.vbs"), "utf8"); } catch (e) { return ""; } };
    const ourLines = (nm, kind) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "swek-loop.log"), "utf8").split(/\r?\n/).filter((l) => l.includes("SWEKPROBE " + kind + " ")); } catch (e) { return []; } };
    const askFiles = (nm) => { try { return fs.readdirSync(path.join(tmp, "w-" + nm)).filter((f) => f.includes(".kick")); } catch (e) { return ["?"]; } };
    const REST = ["WK", "WF", "WE", "WB", "WG", "WP", "WH", "WN", "W1", "W2"];

    console.log("\n  A1. the default run");
    ok("the record is a shortened one, names Round W's registration, and the brain is X, Round V's champion, by its seed and sha", d.shortened === true && d.registration.commit === "da004bbd6" && d.registration.file === "brain/VPX_LOOP_W_WIP.md" && !!d.x && d.x.seed === VV.X_BRAIN.seed && d.x.weightsHash === VV.X_BRAIN.weightsHash, JSON.stringify(d.x));
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the table's script the program was given is Round W's (the kick check by numbered asks, called after SwekTick); with no ball at the kicker nothing was asked or kicked but ask 0", () => {
        const sc = sidecar("default");
        return sc.includes("    SwekTick\r\n    SwekKickCheck\r\n") && sc.includes("round W (ours)") && sc.includes("seen = SwekFso.FileExists(") && !/DateLastModified|DeleteFile/.test(sc) && d.asks.length === 0 && d.kicks.length === 0 && ourLines("default", "kick").length === 1;
    }, `asks ${d.asks.length}, kicks ${d.kicks.length}`);
    ok("!! the channel test: ask 0 was written as the game awoke (within 250 ms of the unpause) and answered within 1.5 s; WC HELD", d.channel && d.channel.sentMs - d.startup.unpauseMs >= 0 && d.channel.sentMs - d.startup.unpauseMs < 250 && d.channel.answeredMs - d.channel.sentMs <= 1500 && st(d, "WC") === "HELD", `${rd(d, "WC")}`);
    ok("!! the helper was called twice, 5 s apart, on the process the loop started, and the play went on behind: a median record gap of 25 ms or less over the whole play; WB scored on it", () => {
        const c = helperCalls.filter((x) => x.label === "default"), b = d.behind;
        return c.length === 2 && c[0].pid === c[1].pid && c[0].pid > 0 && c[0].pid !== process.pid && c[1].at - c[0].at > 4900 && c[1].at - c[0].at < 5600 && b.tries.length === 2 && b.sinceMs - b.tries[0].atMs >= 290 && b.sinceMs - b.tries[0].atMs < 900 && b.medianGapMs > 5 && b.medianGapMs <= 25 && b.gaps > 1000 && b.playS > 10 && st(d, "WB") === (b.playS >= 60 ? "HELD" : "NOT READ");
    }, `${rd(d, "WB")}`);
    ok("!! both sides measured by round W's yardstick: VPX's side (here the stand-in) from the record's samples, VX's exactly the reference's", () => d.measures && d.measures.samples > 1000 && d.measures.place.n > 1000 && d.samplesDropped === 0 && d.sampleNewBalls === d.balls.length && JSON.stringify(d.reference) === JSON.stringify(refM) && !!d.measuresU && d.measuresU.samples === d.measures.samples, `samples ${d.measures && d.measures.samples}`);
    ok("!! THE YARDSTICK THROUGH THE WHOLE PLUMBING gives back the stand-in's own physics: our home table's gravity, 25 within 2.5, from at least 5 moving windows", !!d.measures && d.measures.gravity.kept >= 5 && near(d.measures.gravity.g, 25, 2.5), d.measures ? `gravity ${d.measures.gravity.g} from ${d.measures.gravity.kept} of ${d.measures.gravity.windows}, ${d.measures.gravity.still} still` : "none");
    ok("W0 HELD, WK, WF and WE NOT READ (no ask, no escape), WN MISSED at one ball a player, W1 and W2 NOT READ, WT HELD", st(d, "W0") === "HELD" && ["WK", "WF", "WE", "W1", "W2"].every((id) => st(d, id) === "NOT READ") && st(d, "WN") === "MISSED" && st(d, "WT") === "HELD", d.rows.map((r) => `${r.id} ${r.status}`).join(", "));
    ok("!! three balls booked in the order PERMS_V[0] (NONE, SCRIPTED, X), each by drain or limit; every sample by its player", d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === VV.PERMS_V[0].join(",") && d.balls.every((b) => b.end === "drain" || b.end === "limit") && VV.PLAYERS_V.every((p) => (d.samplesByPlayer || {})[p] > 100), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("every datagram was answered, the coil hold on the script clock is at most 1,520 ms, and --out wrote the same record", () => { let o = null; try { o = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ } return d.sent.total > 0 && d.sent.acked === d.sent.total && d.holdMsScript.every((m) => m <= 1520) && !!o && o.words === d.words && JSON.stringify(o.measures) === JSON.stringify(d.measures); }, `sent ${d.sent.total}, answered ${d.sent.acked}; hold ${d.holdMsScript.join(" / ")} ms`);

    console.log("\n  A2. THE KICKER: the only ball held there until an ask is answered (its ask files come back when deleted)");
    const k = Rr.kicker;
    ok("!! every held ball was freed: one numbered ask each, 1, 2, 3, answered once, ok=1, within 3 s, though no ask file ever goes; WK and WF HELD; the job ends on its balls", k.ended === "balls" && k.asks.length === 3 && k.asks.map((a) => a.n).join() === "1,2,3" && k.kicks.map((x) => x.n).join() === "1,2,3" && k.kicks.every((x) => x.ok === 1 && x.err === 0 && x.freed === true) && st(k, "WK") === "HELD" && st(k, "WF") === "HELD" && ourLines("kicker", "kick").length === 4,
        `asks ${k.asks.map((a) => `${a.n}@${a.t.toFixed(1)}`).join(" ")}; kicks ${k.kicks.map((x) => `${x.n}@${x.t.toFixed(1)}/${x.freed}`).join(" ")}; ${k.ended}`);
    ok("!! asked 3 s after the ball lay still, so no held ball was booked still; no pulse and no escape at the kicker; each kick is counted as its player's rescue", k.ends.still === 0 && k.balls.length === 3 && k.pulses.length === 0 && k.escapes.length === 0 && W.PLAYERS_W.every((p) => k.rescues[p].kicks === 1 && k.rescues[p].kicksFreed === 1) && k.asks.every((a) => a.balls.length === 1 && a.balls[0][0] === 449 && a.balls[0][1] === 959 && a.written === true),
        `ends ${JSON.stringify(k.ends)}; rescues ${JSON.stringify(k.rescues.X)}; seconds still ${JSON.stringify(k.stillS)}`);
    ok("!! a helper that fails does not stop the play: WB MISSED with its words", k.behind.tries.length === 2 && k.behind.sinceMs === null && st(k, "WB") === "MISSED" && /refused/.test(rd(k, "WB")), rd(k, "WB"));
    ok("!! a helper that moves only one of two windows has not put them behind: WB MISSED, saying so", Rr.deadleft.behind.sinceMs === null && st(Rr.deadleft, "WB") === "MISSED" && /1 of 2 moved/.test(rd(Rr.deadleft, "WB")), rd(Rr.deadleft, "WB"));
    ok("!! the loop deletes its own ask files at the end (in the runs where the stand-in does not write them again)", ["default", "deafkick", "deadleft", "multiball", "deafask"].every((nm) => askFiles(nm).length === 0), names.map((nm) => `${nm} ${askFiles(nm).length}`).join(", "));
    const da = Rr.deafask, ke = Rr.kickerr;
    ok("!! a script that never answers: the job ends on the channel test, no ball played, nothing pressed; W0 HELD, WC MISSED, all but WT NOT READ, and the words", da.ended === W.DEAF && da.balls.length === 0 && da.launches.length === 0 && da.sent.launches === 0 && da.sent.flips === 0 && st(da, "W0") === "HELD" && st(da, "WC") === "MISSED" && REST.every((id) => st(da, id) === "NOT READ") && da.words === "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED" && da.jobSeconds < 60, `${da.ended}; ${da.jobSeconds.toFixed(0)} s; ${rd(da, "WC")}`);
    ok("!! a script whose FileExists fails says so: the kickerr line with its number is in the record and in WC's read", ke.ended === W.DEAF && ke.kickErrs.length === 1 && ke.kickErrs[0].err === 438 && st(ke, "WC") === "MISSED" && /kickerr n=0 err=438/.test(rd(ke, "WC")), rd(ke, "WC"));
    const dk = Rr.deafkick;
    ok("!! a script that answers the channel test and nothing after: asks 5 s apart while the ball lies there (4.9 to 5.3 s), no kick, WC HELD, WK MISSED; the ball is booked still at the kicker", st(dk, "WC") === "HELD" && st(dk, "WK") === "MISSED" && dk.kicks.length === 0 && dk.asks.length >= 4 && dk.asks.slice(1).every((a, i) => a.t - dk.asks[i].t >= 4.9 && a.t - dk.asks[i].t <= 5.3) && dk.balls.length === 1 && dk.balls[0].end === "still" && dk.balls[0].at.join() === "449,959", `asks ${dk.asks.map((a) => a.t.toFixed(1)).join(" ")}; ${rd(dk, "WK")}`);

    console.log("\n  A3. THE ESCAPE FIRST at the left flipper's dead spot; the multiball carried");
    const dl = Rr.deadleft, esc = dl.escapes;
    ok("!! deadleft: the FIRST attempt at (289, 1753) is an escape on the left flipper, 5 s after the ball lay still, and frees it, once a ball; no pulse there; no ball booked still; WE HELD", esc.length === 3 && esc.every((e) => e.side === 0 && e.x === 289 && e.y === 1753 && e.freed === true && e.state === "play") && dl.pulses.length === 0 && dl.ends.still === 0 && dl.ended === "balls" && st(dl, "WE") === "HELD" && W.PLAYERS_W.every((p) => dl.rescues[p].escapesFreed === 1),
        `escapes ${esc.map((e) => `${e.side ? "R" : "L"}@${e.x},${e.y}/${e.freed}/${e.player}`).join(" ")}; ends ${JSON.stringify(dl.ends)}`);
    ok("!! the escape's hold reached the program (990 to 1,520 ms) and its presses were over 1.8 s after they began (1,790 to 1,950 ms)", dl.maxHeldMs[0] >= 990 && dl.maxHeldMs[0] <= 1520 && esc.length >= 3 && esc.every((e) => e.endedMs - e.sentMs >= 1790 && e.endedMs - e.sentMs <= 1950), `left held up to ${dl.maxHeldMs[0]} ms; ${esc.map((e) => e.endedMs - e.sentMs).join(" ")} ms`);
    const mb = Rr.multiball, nu = Rr.nounpause;
    ok("multiball (Round S's rule carried): a drain inside a multiball does not end the ball, and every drain's n is the number of balls in the record before it", mb.ended === "balls" && mb.multiDrains.length >= 1 && mb.balls.length === 3 && mb.ends.unlaned === 0 && mb.drains.length >= 3 && mb.drains.every((x) => x.n === x.ballsBefore));
    ok("no unpause: W0 MISSED, every other row but WT NOT READ, no ask written, the words say the loop never reached a game", st(nu, "W0") === "MISSED" && ["WC", ...REST].every((id) => st(nu, id) === "NOT READ") && nu.channel === null && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    if (process.platform === "win32") {
        const own = await C.putBehind(process.pid);
        ok("!! ON WINDOWS: the real helper compiles and answers for this gate's own process, which has no window of its own", !!own.read && own.read.windows === own.read.moved, JSON.stringify(own));
    } else {
        const own = await C.putBehind(process.pid);
        ok("with no PowerShell the helper answers with a failure and does not throw (the real one is NOT tested in this box)", own.read === null && own.err.length > 0, own.err);
        const bin = path.join(tmp, "bin"), was = process.env.PATH; fs.mkdirSync(bin);
        fs.writeFileSync(path.join(bin, "powershell.exe"), "#!/bin/sh\nprintf '%s\\n' \"$@\" > \"$0.args\"\necho 'BEHIND windows=3 moved=3 front=0'\necho 'a warning' >&2\n", { mode: 0o755 });
        process.env.PATH = bin + path.delimiter + was;
        let fake; try { fake = await C.putBehind(4321); } finally { process.env.PATH = was; }
        const args = fs.readFileSync(path.join(bin, "powershell.exe.args"), "utf8");
        ok("!! the helper is started as `powershell.exe -NoProfile -NonInteractive -Command <the text for that process>` and its answer is read (a fake program in PowerShell's place)", args === ["-NoProfile", "-NonInteractive", "-Command", W.behindScript(4321)].join("\n") + "\n" && !!fake.read && fake.read.windows === 3 && fake.read.moved === 3 && fake.read.front === 0 && fake.code === 0 && fake.err === "a warning", JSON.stringify(fake));
    }
    REPORT.table("A: Round W's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "W0", "WC", "WK", "WF", "WE", "WB", "balls"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, ...["W0", "WC", "WK", "WF", "WE", "WB"].map((id) => st(x, id)), x.balls.length]; }));

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_W.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopW({ vpxDir, port: 48876, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportW(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: thirteen rows W0 to WT, words, a job's seconds, both sides' measures", rec.rows.map((r) => r.id).join(",") === W.ROW_IDS_W.join(",") && !!rec.measures && !!rec.reference && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was X by its seed and sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.x && rec.x.seed === VV.X_BRAIN.seed && rec.x.weightsHash === VV.X_BRAIN.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs, b.at || null]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace, pulses: rec.pulses.map((p) => [Math.round(p.t * 10) / 10, p.x, p.y, p.state, p.freed, p.balls || null, p.player]), asks: rec.asks.map((a) => [a.n, Math.round(a.t * 100) / 100, a.balls, a.player, a.written]), kicks: rec.kicks.map((k) => [k.n, Math.round(k.t * 100) / 100, k.ok, k.err, k.freed, k.player]), channel: rec.channel, kickErrs: rec.kickErrs, behind: rec.behind, rescues: rec.rescues, stillS: rec.stillS, lastT: rec.lastT, measures: rec.measures, reference: rec.reference, measuresU: rec.measuresU, referenceU6: rec.referenceU6, x: rec.x, samplesByPlayer: rec.samplesByPlayer, escapes: rec.escapes.map((e) => [Math.round(e.t * 10) / 10, e.x, e.y, e.side, e.state, e.freed, e.balls || null, e.player]), samplesDropped: rec.samplesDropped, pulseSends: rec.pulseSends, multiDrains: rec.multiDrains, drains: rec.drains.map((x) => [Math.round(x.t * 10) / 10, x.n, x.ballsBefore, x.multi ? 1 : 0, x.booked ? 1 : 0]),
        };
        console.log(scrub("VPXLOOPW_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows W0..WT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  WT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
