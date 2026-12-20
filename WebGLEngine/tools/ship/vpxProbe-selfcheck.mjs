#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxProbe-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of Round I, the VPX probe (brain/VPX_PROBE_WIP.md, registered at 441d1ca28 before any code).
// Run: node tools/ship/vpxProbe-selfcheck.mjs   (about 1 s; it starts no program and opens no socket)
// Its Run gate, which drives the command against a stand-in program and, on the rig, against the real VPX, is tools/ship/vpxProbeRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the 56-byte datagram's layout (byte by byte, against the offsets in brain/vpxProbe.mjs's header), the registered constants (bounds, presses, forecasts) against the register's own text,
// the ini, the script patcher (anchors, line endings, the quoting of a path, what it says when an anchor is missing), the log parser, every row P1 to P8 AT ITS BOUNDARY, the words, and the command's pure parts
// (options, finding the executable and the table, reading a growing file, the refusals). What it CANNOT guard is whether VPX does what brain/vpxProbe.mjs's header says it does from reading VPX's source: that
// is the rig's read.
//
// SABOTAGES (60, each run against this gate, each restored md5-identical after it; logged here AFTER they were run; M is brain/vpxProbe.mjs, C is tools/ship/vpxProbe.mjs; every one went red BY NAME):
//   M, datagram: V01 sequence at byte 8 (3 red), V02 actionMask big endian (4), V03 last float at 52 (2), V04 decode takes a longer message (1), V05 sequence range past 32 bits (1), V06 LaunchBall and LeftNudge swapped in the enum (2),
//   V07 a release keeps the state bit (1), V08 hold 150 ms (1), V09 forecast P6 25 (1), V10 ackMs 3000 (1).  ini and script: V11 RunMode 1, V12 port bound 65536, V13 the tick hook calls SwekInit, V14 patched script always LF,
//   V15 the init anchor not whole-line, V16 a missing tick anchor named as init, V17 quotes in the path not doubled, V18 the file write not under On Error Resume Next, V19 the ASCII check dropped, V20 SwekF keeps the decimal comma,
//   V21 the tick every third call (1 red each).  log: V22 comma decimal not turned into a dot, V23 ballOf takes a number past the finite range, V24 speed is |vx|, V25 splitLines drops the carry.  rows: V26 P3 at < , V27 P4 60 s at <,
//   V28 P4 counts a record at the send ms, V29 P4 ignores vy, V30 P5 at <, V31 P5 takes a negative ack, V32 P6 before at <= 1, V33 P6 after at >= 5, V34 the before window one ms late, V35 the after window one ms long, V36 P6 reads
//   no record as below 1 (null < 1 is true in JS), V37 P7 at <, V38 P7 mean for median, V39 P8 at <, V40 P8 read off the rig, V41 the P5 sentence reworded, V42 the round trip is the first press only, V43 the X1 line loses its
//   UNREGISTERED mark, V44 long pull 1000, V45 P4 read though P3 missed, V46 the module imports a built-in.  C: C01 findVpx four folders down, C02 prefers Legacy, C03 takes the console build, C04 takes a .pdb, C05 findTable one
//   folder deeper, C06 readNewLines never re-reads a shrunk file, C07 readNewLines drops the carry, C08 port 0 accepted, C09 --eyemap a taken value, C10 --eyemap not refused by the command's own early check, C11 an unwritable --out
//   exits 0, C12 the command runs on import, C13 the kill is not looked at, C14 -Ini not passed.
//   TWO WENT 0 RED THE FIRST TIME, both findings and both mended in the gate, not in the code: V23 (a NaN or Infinity SPELLED as a word never reaches ballOf's finite check -- parseOursLine keeps it a string -- so only a number too large
//   to be one, 1e999, reaches it: that row now carries 1e999 and -1e999) and C10 (the argument parser refuses --eyemap by name too, so exit 2 and the name were the same with or without the command's own early check: the row now reads the
//   command's own message, "--eyemap is not taken here", for both spellings and says the value after = is not echoed). Both re-run red after the mend. Also found while writing the gate, not by a sabotage: six reds on the first run were
//   all MY FIXTURES (P6 is read only if P4 held, and P4 needs a ball record before the first datagram, so a fixture that replaced the balls left P6 NOT READ and the row under test unreached; findVpx reaches three folders down, not four),
//   and one row I wrote ended in `|| true` and could not fail: removed.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
const CMD = path.join(HERE, "vpxProbe.mjs"), MODULE = path.join(ENG, "brain", "vpxProbe.mjs"), REG = path.join(ENG, "brain", "VPX_PROBE_WIP.md");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start VPX from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./vpxProbe.mjs");
const P = await import("../../brain/vpxProbe.mjs");

const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const eq = (a, b) => JSON.stringify(a, (k, v) => (typeof v === "bigint" ? `${v}n` : v)) === JSON.stringify(b, (k, v) => (typeof v === "bigint" ? `${v}n` : v));
const throws = (fn) => { try { fn(); return ""; } catch (e) { return String((e && e.message) || e); } };
const hex = (u8) => Buffer.from(u8).toString("hex");
const reg = fs.readFileSync(REG, "utf8");

sec("1. THE DATAGRAM: 56 bytes, byte by byte");
{
    ok("the message is 56 bytes (arithmetic from VPX's struct definitions, said so in the module)", P.STATE_MSG_BYTES === 56 && P.buildStateMsg({ sequence: 1 }).length === 56);
    const m = P.buildStateMsg({ version: 1, sequence: 0x01020304, actionMask: 0x1122334455667788n, actionState: 0x0102030405060708n, stateMask: 0x0506, plungerPosition: 0.5, plungerVelocity: -2, nudgeAccelerationX: 1.5, nudgeAccelerationY: 2.5, nudgeDisplacementX: 3.5, nudgeDisplacementY: 4.5 });
    const h = hex(m);
    ok("!! version at 0 (2 bytes), two bytes of padding, sequence at 4, actionMask at 8, actionState at 16, stateMask at 24 -- all little endian", h.slice(0, 4) === "0100" && h.slice(4, 8) === "0000" && h.slice(8, 16) === "04030201" && h.slice(16, 32) === "8877665544332211" && h.slice(32, 48) === "0807060504030201" && h.slice(48, 52) === "0605", h.slice(0, 52));
    ok("!! the six floats sit at 28, 32, 36, 40, 44 and 48 (stateMask's padding is 26 and 27), and the tail 52 to 55 is zero", h.slice(52, 56) === "0000" && h.slice(56, 64) === "0000003f" && h.slice(64, 72) === "000000c0" && h.slice(72, 80) === "0000c03f" && h.slice(80, 88) === "00002040" && h.slice(88, 96) === "00006040" && h.slice(96, 104) === "00009040" && h.slice(104, 112) === "00000000", h.slice(52, 112));
    const d = P.decodeStateMsg(m);
    ok("a message decodes to what built it (every field)", d && d.version === 1 && d.sequence === 0x01020304 && d.actionMask === 0x1122334455667788n && d.actionState === 0x0102030405060708n && d.stateMask === 0x0506 && d.plungerPosition === 0.5 && d.plungerVelocity === -2 && d.nudgeAccelerationX === 1.5 && d.nudgeAccelerationY === 2.5 && d.nudgeDisplacementX === 3.5 && d.nudgeDisplacementY === 4.5);
    ok("the version defaults to 1 and the protocol constant is 1", P.PROTOCOL_VERSION === 1 && P.decodeStateMsg(P.buildStateMsg({ sequence: 1 })).version === 1);
    ok("a message of any other length does not decode (the plugin drops it too): 55, 57, 0, and null", P.decodeStateMsg(new Uint8Array(55)) === null && P.decodeStateMsg(new Uint8Array(57)) === null && P.decodeStateMsg(new Uint8Array(0)) === null && P.decodeStateMsg(null) === null);
    ok("a sequence outside 0 to 4294967295, or not an integer, is refused by name", /sequence/.test(throws(() => P.buildStateMsg({ sequence: -1 }))) && /sequence/.test(throws(() => P.buildStateMsg({ sequence: 4294967296 }))) && /sequence/.test(throws(() => P.buildStateMsg({ sequence: 1.5 }))) && /sequence/.test(throws(() => P.buildStateMsg({}))) && throws(() => P.buildStateMsg({ sequence: 4294967295 })) === "");
    ok("the 64-bit masks keep every bit (a mask above 2^53 is not rounded)", P.decodeStateMsg(P.buildStateMsg({ sequence: 1, actionMask: 0xFFFFFFFFFFFFFFFFn })).actionMask === 0xFFFFFFFFFFFFFFFFn && P.decodeStateMsg(P.buildStateMsg({ sequence: 1, actionMask: 1n << 63n })).actionMask === 1n << 63n);
}

sec("2. THE ACTIONS AND THE PRESSES");
{
    ok("!! the enum: 25 names, LaunchBall 6, AddCredit 11, StartGame 13, LeftFlipper 0, VRDown 24 (VPXAction in VPXPlugin.h), and the mask bit is 1 << value", P.ACTION_NAMES.length === 25 && P.actionIndex("LaunchBall") === 6 && P.actionIndex("AddCredit") === 11 && P.actionIndex("StartGame") === 13 && P.actionIndex("LeftFlipper") === 0 && P.actionIndex("VRDown") === 24 && P.ACTION_NAMES.every((a, i) => P.actionBit(a) === 1n << BigInt(i)) && new Set(P.ACTION_NAMES).size === 25);
    ok("an action that is not named is refused by name", /NoSuchAction/.test(throws(() => P.actionBit("NoSuchAction"))));
    const press = P.decodeStateMsg(P.actionMsg(7, "LaunchBall", true)), rel = P.decodeStateMsg(P.actionMsg(8, "LaunchBall", false)), ka = P.decodeStateMsg(P.keepAliveMsg(9));
    ok("!! a press sets the action's bit in BOTH masks; a release sets it in actionMask and clears actionState; a keep-alive drives no action and releases no plunger or nudge override only because it owns none", press.actionMask === 64n && press.actionState === 64n && rel.actionMask === 64n && rel.actionState === 0n && ka.actionMask === 0n && ka.actionState === 0n && press.stateMask === 0 && rel.stateMask === 0 && ka.stateMask === 0 && press.sequence === 7 && rel.sequence === 8 && ka.sequence === 9);
    const tl = P.pressTimeline();
    ok("!! the registered presses: AddCredit, StartGame, LaunchBall in that order, 300 ms apart, each held 200 ms -- press at 0, 300, 600 and release at 200, 500, 800", eq(tl.map((t) => [t.tMs, t.action, t.down]), [[0, "AddCredit", true], [200, "AddCredit", false], [300, "StartGame", true], [500, "StartGame", false], [600, "LaunchBall", true], [800, "LaunchBall", false]]));
    ok("the plan is frozen and its keep-alive interval is under the plugin's 500 ms receive timeout", Object.isFrozen(P.PRESS_PLAN) && Object.isFrozen(P.PRESS_PLAN.order) && P.PRESS_PLAN.keepAliveMs < 500 && P.PRESS_PLAN.keepAliveMs * 4 < 2500);
    ok("a plan with another spacing and hold is a timeline of its own, in time order (the function is not tied to the registered numbers)", eq(P.pressTimeline({ order: ["A", "B"], spacingMs: 100, holdMs: 40 }).map((t) => t.tMs), [0, 40, 100, 140]));
}

sec("3. THE REGISTERED CONSTANTS AGAINST THE REGISTER'S OWN TEXT");
{
    const rowText = (id) => (new RegExp("^\\| " + id + " \\|(.*)\\|\\s*(\\d+)\\s*\\|\\s*$", "m").exec(reg) || []);
    const fc = {};
    for (const id of ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"]) { const r = rowText(id); fc[id] = r[2] === undefined ? null : Number(r[2]); }
    ok("!! the forecasts in the module are the forecasts in the register's table, row by row (90, 55, 40, 30, 50, 20, 30, 70)", eq(fc, P.FORECAST) && eq(Object.values(P.FORECAST), [90, 55, 40, 30, 50, 20, 30, 70]), JSON.stringify(fc));
    ok("!! the bounds are the ones the rows say: 15 s alive, 30 s for our script, 60 s for the ball, 2 s for the acknowledgement, speed below 1 then above 5, 2 s before and 5 s after, 150 ms, 240 s, up to five presses", eq(P.BOUNDS, { aliveMs: 15000, scriptMs: 30000, ballMs: 60000, ackMs: 2000, speedLow: 1, speedHigh: 5, settleBeforeMs: 2000, afterLaunchMs: 5000, tripMs: 150, gateSeconds: 240, maxPresses: 5 }) && Object.isFrozen(P.BOUNDS));
    ok("the register says those numbers in its own words (15 s, 30 s, 60 s, 2 s, 5 within 5 s, below 1 in the 2 s, 150 ms or less, 240 s or less, up to five presses)", /still running 15 s/.test(reg) && /within 30 s of the start/.test(reg) && /within 60 s of the start/.test(reg) && /within 2 s/.test(reg) && /speed exceeded 5 within 5 s/.test(reg) && /below 1 in the 2 s before/.test(reg) && /150 ms or less/.test(reg) && /240 s or less/.test(reg) && /up to five presses/.test(reg));
    ok("the register names the presses and their timing (AddCredit, StartGame, LaunchBall, 300 ms apart, each held 200 ms) and the port protocol (56 bytes, version 1)", /AddCredit, StartGame, LaunchBall, in that order, 300 ms apart, each held 200 ms/.test(reg) && /\*\*56 bytes\*\*/.test(reg) && /version \(1\)/.test(reg));
    ok("the unregistered long pull is 1500 ms and is named unregistered in the module's own header", P.LONG_PULL_MS === 1500 && /UNREGISTERED, DECIDED NOW/.test(fs.readFileSync(MODULE, "utf8")));
    ok("the registered words are in the register in capitals, each one the module returns", ["VPX WAS NOT FOUND OR WOULD NOT RUN ON THE RIG", "VPX WAS FOUND BUT DID NOT STAY RUNNING UNDER THE PEER RUNNER", "VPX RAN BUT OUR SCRIPT DID NOT RUN IN IT", "OUR SCRIPT RUNS IN VPX BUT NO BALL WAS READ WITHOUT INPUT (THIS DOES NOT SAY A BALL CANNOT BE READ)", "THE PLUGIN DID NOT ANSWER OUR DATAGRAM (THE LAYOUT, THE SETTINGS OR THE PLUGIN IS WRONG; THIS DOES NOT SAY WHICH)", "THE BALL CAN BE READ AND THE PLUGIN ANSWERS, BUT THE PRESSES DID NOT MOVE A BALL", "THE RIG CAN PRESS A BUTTON IN VPX AND SEE THE BALL MOVE"].every((w) => reg.includes(w)));
    ok("the register names every row P1 to P8 and the round's registration commit 441d1ca28 is the one the command names", /P1.*P2.*P3.*P4.*P5.*P6.*P7.*P8/s.test(reg) && X.REGISTRATION.commit === "441d1ca28" && X.REGISTRATION.file === "brain/VPX_PROBE_WIP.md" && eq(X.REGISTRATION.forecast, P.FORECAST));
}

sec("4. THE INI AND THE SCRIPT");
{
    const ini = P.iniText({ port: 4242 });
    ok("!! the ini turns the Remote Control plugin on, as a player, on the given port, and says nothing else (Keith's own settings are never touched)", ini.split("\r\n").filter(Boolean).join("|") === "[Plugin.RemoteControl]|Enable = 1|RunMode = 2|Port = 4242" && P.iniText().includes(`Port = ${P.DEFAULT_PORT}`));
    ok("a port that is not 1 to 65535, or not an integer, is refused by name", /port/.test(throws(() => P.iniText({ port: 0 }))) && /port/.test(throws(() => P.iniText({ port: 65536 }))) && /port/.test(throws(() => P.iniText({ port: 80.5 }))) && throws(() => P.iniText({ port: 65535 })) === "");
    const lf = "Option Explicit\nSub Table1_Init()\n    Dim a\nEnd Sub\nSub RollingTimer_Timer()\n    Dim b\nEnd Sub\n", crlf = lf.replace(/\n/g, "\r\n");
    const a = P.patchScript(lf, { logFile: "/tmp/x/swek-probe.log" }), c = P.patchScript(crlf, { logFile: "C:\\Temp\\swek-probe.log" });
    ok("!! both anchors are hooked: a call to SwekInit on the line after `Sub Table1_Init()` and to SwekTick after `Sub RollingTimer_Timer()`, and nothing is said about a missing anchor", a.hooked.init && a.hooked.tick && a.why === "" && /Sub Table1_Init\(\)\n    SwekInit\n    Dim a/.test(a.text) && /Sub RollingTimer_Timer\(\)\n    SwekTick\n    Dim b/.test(a.text));
    ok("the table's own script is kept whole and first, and our subs are appended after it", a.text.startsWith("Option Explicit\nSub Table1_Init()") && a.text.indexOf("Sub SwekInit()") > a.text.indexOf("End Sub\nSub RollingTimer_Timer()") && /Sub SwekOut\(s\)/.test(a.text) && /Sub SwekTick\(\)/.test(a.text));
    ok("a script with Windows line endings gets Windows line endings throughout, and one with Unix endings gets none (no mixed endings)", !/[^\r]\n/.test(c.text) && !/\r/.test(a.text));
    ok("the anchors are matched whole-line and case-insensitively, with spaces or tabs: `sub table1_init ( )` hooks, `Sub Table1_Initialize()` and a commented-out Sub do not", P.patchScript("sub table1_init ( )\nEnd Sub\n", { logFile: "x" }).hooked.init && P.patchScript("\tSub RollingTimer_Timer()\nEnd Sub\n", { logFile: "x" }).hooked.tick && !P.patchScript("Sub Table1_Initialize()\nEnd Sub\n", { logFile: "x" }).hooked.init && !P.patchScript("' Sub Table1_Init()\n", { logFile: "x" }).hooked.init);
    const none = P.patchScript("Sub Other()\nEnd Sub\n", { logFile: "x" }), half = P.patchScript("Sub Table1_Init()\nEnd Sub\n", { logFile: "x" });
    ok("!! a missing anchor is NAMED: both missing says both, one missing says that one, and the hooked flags say which are in", /Table1_Init/.test(none.why) && /RollingTimer_Timer/.test(none.why) && !none.hooked.init && !none.hooked.tick && /RollingTimer_Timer/.test(half.why) && !/Table1_Init/.test(half.why) && half.hooked.init && !half.hooked.tick);
    const code = P.probeCode({ logFile: 'C:\\a "b"\\swek-probe.log' });
    ok("a quote in the log path is doubled inside the VBScript string (it would end the string otherwise), and the path is written once", code.includes('OpenTextFile("C:\\a ""b""\\swek-probe.log", 8, True)') && (code.match(/OpenTextFile/g) || []).length === 1);
    ok("!! our file is opened for APPEND (8), created if missing, written and CLOSED on every line, under On Error Resume Next, so a table whose script engine has no FileSystemObject still logs through Debug.Print", /OpenTextFile\([^)]*, 8, True\)/.test(code) && /f\.WriteLine/.test(code) && /f\.Close/.test(code) && /On Error Resume Next[\s\S]*CreateObject\("Scripting\.FileSystemObject"\)/.test(code) && /Debug\.Print "SWEKPROBE " & s/.test(code));
    ok("a ball line carries the registered fields (x, y, vx, vy) with a dot decimal whatever the locale, and the count and index of the ball", /Replace\(CStr\(Round\(v, 4\)\), ",", "\."\)/.test(code) && /" x=" & SwekF\(b\(i\)\.X\)/.test(code) && /" y=" & SwekF\(b\(i\)\.Y\)/.test(code) && /" vx=" & SwekF\(b\(i\)\.VelX\)/.test(code) && /" vy=" & SwekF\(b\(i\)\.VelY\)/.test(code) && /" n=" & n/.test(code) && /" i=" & i/.test(code));
    ok("with no ball GetBalls' UBound raises and is read as zero balls, and the tick writes every second call only (a 10 ms timer is a 20 ms record)", /n = UBound\(b\) \+ 1\r\n    If Err\.Number <> 0 Then n = 0/.test(code) && /If SwekN Mod 2 <> 0 Then Exit Sub/.test(code));
    ok("a log path with a line break or a character outside printable ASCII is refused (the script is ASCII and one line per statement)", /ASCII/.test(throws(() => P.probeCode({ logFile: "a\nb" }))) && /ASCII/.test(throws(() => P.probeCode({ logFile: "caf\u00e9" }))) && !/[^\x20-\x7E\r\n]/.test(code));
    const st = P.standaloneScript({ logFile: "/tmp/x" });
    ok("the stand-alone script (for a table with no anchor) says hello from Table1_Init and carries our subs, and hooks no tick", /Sub Table1_Init\(\)\r\n    SwekInit/.test(st) && /Sub SwekInit\(\)/.test(st) && !/^\s*SwekTick\s*$/m.test(st));
}

sec("5. THE LOG");
{
    const plog = "2026-12-19 12:00:00.123 INFO  [1234] Script.Print 'SWEKPROBE ball t=1.5 n=2 i=1 x=10,5 y=-3 vx=0.25 vy=1e-3'";
    const p = P.parseOursLine(plog);
    ok("!! a line as the logger writes it (a stamp, a level, a thread, Script.Print and quotes) parses: the kind, a comma decimal read as a dot, a negative number, an exponent", p && p.kind === "ball" && p.t === 1.5 && p.n === 2 && p.i === 1 && p.x === 10.5 && p.y === -3 && p.vx === 0.25 && p.vy === 0.001, JSON.stringify(p));
    ok("a line of our own file (no stamp) parses the same; a line that is not ours, an empty line and one with the marker alone give null or a kind with no numbers", eq(P.parseOursLine("SWEKPROBE init t=0.5"), { kind: "init", t: 0.5 }) && P.parseOursLine("2026 INFO ball x=1") === null && P.parseOursLine("") === null && eq(P.parseOursLine("SWEKPROBE hello"), { kind: "hello" }));
    ok("!! a ball needs ALL FOUR of x, y, vx, vy to be finite numbers: one missing, a NaN or Infinity spelled as a word, a number too large to be one (1e999 reads as Infinity), or an init line gives no ball", P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=3 vy=4")) !== null && P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=3")) === null && P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=3 vy=NaN")) === null && P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=Infinity vy=0")) === null && P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=3 vy=1e999")) === null && P.ballOf(P.parseOursLine("SWEKPROBE ball i=0 x=1 y=2 vx=3 vy=-1e999")) === null && P.ballOf(P.parseOursLine("SWEKPROBE init t=1 x=1 y=2 vx=3 vy=4")) === null && P.ballOf(null) === null);
    ok("a ball with no index is ball 0, and the speed is the length of (vx, vy): 3, 4 is 5", P.ballOf(P.parseOursLine("SWEKPROBE ball x=1 y=2 vx=3 vy=4")).i === 0 && P.speedOf({ vx: 3, vy: 4 }) === 5 && P.speedOf({ vx: -3, vy: 0 }) === 3);
    const r1 = P.splitLines("", "abc\ndef"), r2 = P.splitLines(r1.carry, "ghi\r\nj"), r3 = P.splitLines(r2.carry, "\n");
    ok("a growing file's chunks are cut into whole lines, with the unfinished line carried to the next call, whatever the line ending", eq(r1, { carry: "def", lines: ["abc"] }) && eq(r2, { carry: "j", lines: ["defghi"] }) && eq(r3, { carry: "", lines: ["j"] }));
}

sec("6. THE ROWS, EACH AT ITS BOUNDARY");
{
    const B = P.BOUNDS;
    const balls = [];
    for (let t = 1000; t <= 11900; t += 100) balls.push({ tMs: t, x: 1, y: 2, vx: 0.5, vy: 0 });
    for (let t = 12700; t <= 17600; t += 100) balls.push({ tMs: t, x: 1, y: 2, vx: 12, vy: 0 });
    const good = () => ({ found: true, version: { exit: 0, text: "VPinballX 10.8.1" }, aliveAt15s: true, ours: [{ tMs: 900, text: "init" }], balls: balls.map((b) => ({ ...b })),
        sent: [{ tMs: 6000, sequence: 1, kind: "keepalive", ackMs: 3 }, { tMs: 12000, sequence: 2, kind: "press", ackMs: 2 }], presses: { firstMs: 12000, launchMs: 12600 }, trips: [20, 30, 40], rig: true, seconds: 100 });
    const st = (r, id, bounds) => P.scoreRows(r, bounds).find((x) => x.id === id).state;
    // P6 is read only if P4 held, and P4 needs a ball record BEFORE the first datagram (at 6,000 ms in good()): a fixture that replaces the balls must carry one, or P6 is NOT READ and the row under test is never reached.
    const base = { tMs: 1000, x: 1, y: 2, vx: 0, vy: 0 };
    const withBase = (list) => [{ ...base }, ...list];
    const all = (r) => P.scoreRows(r).map((x) => x.state[0]).join("");
    ok("a record in which every stage held reads HELD for P1 to P8", all(good()) === "HHHHHHHH" && P.scoreRows(good()).length === 8 && P.scoreRows(good()).every((x, i) => x.id === "P" + (i + 1) && x.forecast === P.FORECAST[x.id]), all(good()));
    { const r = good(); r.found = false; ok("!! P1 needs the executable FOUND (found: false is MISSED, and P2 is still read)", st(r, "P1") === "MISSED" && st(r, "P2") === "HELD"); }
    { const r = good(); r.version = { exit: 1, text: "VPinballX 10.8.1" }; ok("P1: -v exiting 1 is MISSED; exiting null (killed on its timeout) is MISSED", st(r, "P1") === "MISSED" && st({ ...good(), version: { exit: null, text: "VPinballX 10.8.1" } }, "P1") === "MISSED"); }
    { const r = good(); r.version = { exit: 0, text: "no digits here" }; ok("P1: exit 0 with no version in the text is MISSED, and '10.8' is the version it wants (a dotted number)", st(r, "P1") === "MISSED" && st({ ...good(), version: { exit: 0, text: "x 10.8" } }, "P1") === "HELD" && st({ ...good(), version: { exit: 0, text: "build 1080" } }, "P1") === "MISSED"); }
    { const r = good(); r.aliveAt15s = false; ok("!! P2 not alive at 15 s is MISSED and P3 to P7 are NOT READ (never MISSED), P8 still read; alive is a strict true", st(r, "P2") === "MISSED" && ["P3", "P4", "P5", "P6", "P7"].every((id) => st(r, id) === "NOT READ") && st(r, "P8") === "HELD" && st({ ...good(), aliveAt15s: 1 }, "P2") === "MISSED"); }
    { const r = good(); r.ours = [{ tMs: B.scriptMs, text: "" }]; const r2 = good(); r2.ours = [{ tMs: B.scriptMs + 1, text: "" }]; ok("!! P3: a line of ours at exactly 30,000 ms holds; at 30,001 it is MISSED and P4 on are NOT READ; none at all is MISSED", st(r, "P3") === "HELD" && st(r2, "P3") === "MISSED" && st(r2, "P4") === "NOT READ" && st({ ...good(), ours: [] }, "P3") === "MISSED"); }
    { const r = good(); r.balls = [{ tMs: B.ballMs, x: 1, y: 2, vx: 0, vy: 0 }]; r.sent = [{ tMs: B.ballMs + 1, ackMs: 3 }]; const r2 = good(); r2.balls = [{ tMs: B.ballMs + 1, x: 1, y: 2, vx: 0, vy: 0 }]; r2.sent = [{ tMs: B.ballMs + 5, ackMs: 3 }];
        ok("!! P4: a ball record at exactly 60,000 ms, before the first datagram, holds; at 60,001 it is MISSED", st(r, "P4") === "HELD" && st(r2, "P4") === "MISSED"); }
    { const r = good(); r.balls = [{ tMs: 6000, x: 1, y: 2, vx: 0, vy: 0 }]; r.sent = [{ tMs: 6000, ackMs: 3 }]; const r2 = good(); r2.balls = [{ tMs: 5999, x: 1, y: 2, vx: 0, vy: 0 }]; r2.sent = [{ tMs: 6000, ackMs: 3 }];
        ok("!! P4 is 'with no input sent': a ball record at the very ms of the first datagram does not count, one a ms before does, and a record after it never does (a read made with a datagram already sent is not a read without input)", st(r, "P4") === "MISSED" && st(r2, "P4") === "HELD"); }
    { const mk = (b) => ({ ...good(), balls: [b] }); ok("P4 needs x, y, vx, vy all finite: NaN, Infinity, a string, or a missing field is MISSED", ["x", "y", "vx", "vy"].every((k) => st(mk({ tMs: 1000, x: 1, y: 2, vx: 3, vy: 4, [k]: NaN }), "P4") === "MISSED" && st(mk({ tMs: 1000, x: 1, y: 2, vx: 3, vy: 4, [k]: Infinity }), "P4") === "MISSED" && st(mk({ tMs: 1000, x: 1, y: 2, vx: 3, vy: 4, [k]: "1" }), "P4") === "MISSED" && st(mk({ tMs: 1000, x: 1, y: 2, vx: 3, vy: 4, [k]: undefined }), "P4") === "MISSED")); }
    { const r = good(); r.sent = [{ tMs: 6000, ackMs: B.ackMs }]; const r2 = good(); r2.sent = [{ tMs: 6000, ackMs: B.ackMs + 0.5 }]; const r3 = good(); r3.sent = [{ tMs: 6000, ackMs: null }, { tMs: 6400, ackMs: -1 }];
        ok("!! P5: an acknowledgement at exactly 2,000 ms holds; at 2,000.5 it is MISSED; none (null), or a negative one, is MISSED; P6 on are then NOT READ", st(r, "P5") === "HELD" && st(r2, "P5") === "MISSED" && st(r3, "P5") === "MISSED" && st(r2, "P6") === "NOT READ" && st({ ...good(), sent: [] }, "P5") === "MISSED"); }
    { const tw = (before, after, over = {}) => { const r = good(); r.balls = withBase([{ tMs: 11000, x: 0, y: 0, vx: before, vy: 0 }, { tMs: 13000, x: 0, y: 0, vx: after, vy: 0 }]); return { ...r, ...over }; };
        ok("!! P6 needs the ball below 1 before and above 5 after: 0.99 before holds, 1.0 before is MISSED; 5.01 after holds, 5.0 after is MISSED ('exceeded')", st(tw(0.99, 5.01), "P6") === "HELD" && st(tw(1, 9), "P6") === "MISSED" && st(tw(0.5, 5), "P6") === "MISSED" && st(tw(0.5, 5.01), "P6") === "HELD");
        const edge = (tBefore, vBefore, tAfter, vAfter) => { const r = good(); r.balls = withBase([{ tMs: tBefore, x: 0, y: 0, vx: vBefore, vy: 0 }, { tMs: 11999, x: 0, y: 0, vx: 0.1, vy: 0 }, { tMs: tAfter, x: 0, y: 0, vx: vAfter, vy: 0 }]); return r; };
        ok("!! the 'before' window is the 2 s up to the first press: a fast record at 10,000 (first press at 12,000 minus 2,000) is IN it and MISSES; at 9,999 it is out and holds", st(edge(10000, 3, 13000, 9), "P6") === "MISSED" && st(edge(9999, 3, 13000, 9), "P6") === "HELD");
        ok("!! the 'after' window ends 5 s after the LaunchBall (12,600 + 5,000): a fast record at 17,600 counts, at 17,601 it does not; one at the first press itself (12,000) counts", st(edge(9000, 0.1, 17600, 9), "P6") === "HELD" && st(edge(9000, 0.1, 17601, 9), "P6") === "MISSED" && st(edge(9000, 0.1, 12000, 9), "P6") === "HELD");
        const noBefore = good(); noBefore.balls = [{ tMs: 50, x: 0, y: 0, vx: 0, vy: 0 }, { tMs: 13000, x: 0, y: 0, vx: 9, vy: 0 }]; noBefore.sent = [{ tMs: 100, ackMs: 3 }];   // the ball at 50 ms is before the first datagram (so P4 holds) and outside the 2 s window
        const noAfter = good(); noAfter.balls = withBase([{ tMs: 11000, x: 0, y: 0, vx: 0, vy: 0 }]);
        ok("!! no record in the 'before' window is MISSED, and no record in the 'after' window is MISSED", st(noBefore, "P6") === "MISSED" && st(noAfter, "P6") === "MISSED" && st({ ...good(), presses: {} }, "P6") === "MISSED");
        ok("speed is the length of (vx, vy): 4 and 4 is 5.66 and exceeds 5; 3 and 4 is 5 and does not", st({ ...good(), balls: withBase([{ tMs: 11000, x: 0, y: 0, vx: 0, vy: 0 }, { tMs: 13000, x: 0, y: 0, vx: 4, vy: 4 }]) }, "P6") === "HELD" && st({ ...good(), balls: withBase([{ tMs: 11000, x: 0, y: 0, vx: 0, vy: 0 }, { tMs: 13000, x: 0, y: 0, vx: 3, vy: 4 }]) }, "P6") === "MISSED"); }
    { const t = (trips) => st({ ...good(), trips }, "P7"); ok("!! P7: the MEDIAN of the trips: 150 holds, 150.01 is MISSED; an even count averages the middle two (100 and 200 is 150: holds); one slow press among three does not miss it; no trips is MISSED", t([150]) === "HELD" && t([150.01]) === "MISSED" && t([100, 200]) === "HELD" && t([100, 200.1]) === "MISSED" && t([10, 20, 900]) === "HELD" && t([10, 900, 900]) === "MISSED" && t([]) === "MISSED" && t([NaN, 20]) === "HELD" && t([900]) === "MISSED"); }
    { ok("!! P8 is read on the rig only: not the rig is NOT READ; the rig at 240 s holds, at 240.001 it is MISSED, and with no time it is MISSED", st({ ...good(), rig: false }, "P8") === "NOT READ" && st({ ...good(), seconds: 240 }, "P8") === "HELD" && st({ ...good(), seconds: 240.001 }, "P8") === "MISSED" && st({ ...good(), seconds: undefined }, "P8") === "MISSED" && st({ ...good(), rig: undefined }, "P8") === "NOT READ"); }
    { const r = good(); r.sent = []; ok("a record with nothing in it does not crash the rows (missing arrays are empty, a missing record of the version is MISSED)", P.scoreRows({}).length === 8 && P.scoreRows({}).every((x) => ["MISSED", "NOT READ"].includes(x.state)) && P.scoreRows({ found: true }).length === 8); }
    { const custom = { ...B, speedHigh: 20 }; ok("the rows read the bounds they are given (a shortened try-out passes its own, and the registered ones are the default)", st(good(), "P6", custom) === "MISSED" && st(good(), "P6") === "HELD"); }
}

sec("7. THE WORDS AND THE REPORT");
{
    const R = (states) => ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"].map((id, i) => ({ id, state: states[i] }));
    const H = "HELD", M = "MISSED", NR = "NOT READ";
    ok("!! each registered sentence, by the first stage that did not hold: P1, P2, P3, P4, P5, P6", P.words(R([M, NR, NR, NR, NR, NR, NR, NR])) === "VPX WAS NOT FOUND OR WOULD NOT RUN ON THE RIG" && P.words(R([H, M, NR, NR, NR, NR, NR, NR])) === "VPX WAS FOUND BUT DID NOT STAY RUNNING UNDER THE PEER RUNNER" && P.words(R([H, H, M, NR, NR, NR, NR, NR])) === "VPX RAN BUT OUR SCRIPT DID NOT RUN IN IT" && P.words(R([H, H, H, M, NR, NR, NR, NR])) === "OUR SCRIPT RUNS IN VPX BUT NO BALL WAS READ WITHOUT INPUT (THIS DOES NOT SAY A BALL CANNOT BE READ)" && P.words(R([H, H, H, H, M, NR, NR, NR])) === "THE PLUGIN DID NOT ANSWER OUR DATAGRAM (THE LAYOUT, THE SETTINGS OR THE PLUGIN IS WRONG; THIS DOES NOT SAY WHICH)" && P.words(R([H, H, H, H, H, M, NR, NR])) === "THE BALL CAN BE READ AND THE PLUGIN ANSWERS, BUT THE PRESSES DID NOT MOVE A BALL");
    ok("!! P6 held: the plumbing sentence, with the median round trip over the presses that were timed (an even count averages), and says no trip was timed when none was", P.words(R([H, H, H, H, H, H, H, H]), { trips: [10, 20, 90] }) === "THE RIG CAN PRESS A BUTTON IN VPX AND SEE THE BALL MOVE; MEDIAN ROUND TRIP 20 MS OVER 3 PRESS(ES)" && /MEDIAN ROUND TRIP 15 MS OVER 2/.test(P.words(R([H, H, H, H, H, H, H, H]), { trips: [10, 20] })) && /NO ROUND TRIP WAS TIMED/.test(P.words(R([H, H, H, H, H, H, M, H]), { trips: [] })));
    ok("a NOT READ is never a 'held' to the words: a stage that was not read stops the sentence where it stands (P3 not read after a P2 miss says the P2 sentence)", P.words(R([H, M, NR, NR, NR, NR, NR, NR])) === "VPX WAS FOUND BUT DID NOT STAY RUNNING UNDER THE PEER RUNNER" && P.words([]) === "VPX WAS NOT FOUND OR WOULD NOT RUN ON THE RIG");
    const rec = { x1: { moved: true, maxSpeed: 12.5 }, beyond: ["3 datagram(s) sent"], trips: [10] }, lines = P.formatReport(rec, P.scoreRows({ found: true, version: { exit: 0, text: "10.8" }, aliveAt15s: true, ours: [], balls: [], sent: [], presses: {}, trips: [], rig: false }));
    ok("the report prints a line a row (state, id, forecast, text, detail), the words, the X1 reading marked UNREGISTERED, and each reading past the first miss marked UNREGISTERED", lines.filter((l) => /^  (HELD|MISSED|NOT READ)\s+P\d \(forecast \d+\)/.test(l)).length === 8 && lines.some((l) => /^  WORDS: /.test(l)) && lines.some((l) => /UNREGISTERED reading X1 .*the ball moved.*12\.500/.test(l)) && lines.some((l) => /UNREGISTERED reading past the first miss: 3 datagram/.test(l)));
}

sec("8. THE COMMAND'S PURE PARTS");
{
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxprobe-gate-"));
    try {
        const mk = (rel, body = "x", mode) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); if (mode) fs.chmodSync(p, mode); return p; };
        const best = mk("release/VPinballX_BGFX64.exe"); mk("release/VPinballX_Legacy_GL64.exe"); mk("release/VPinballX_BGFX64.pdb"); mk("release/VPinballX_Console.exe"); mk("release/other.exe"); mk("none/other.exe"); mk("none/VPinballX_BGFX64.pdb"); mk("cons/VPinballX_Console.exe"); mk("cons/VPinballX_BGFX64.pdb"); mk("reach/a/b/c/VPinballX_BGFX64.exe"); mk("deep/a/b/c/d/VPinballX_BGFX64.exe");
        const f = X.findVpx(tmp, "win32");
        ok("!! the executable is found by name under the folder: the BGFX 64-bit one is preferred over Legacy, a .pdb and a console build and any other .exe are not taken", f && f.exe === best && f.rel === path.join("release", "VPinballX_BGFX64.exe"), f && f.rel);
        const reach = X.findVpx(path.join(tmp, "reach"), "win32");
        ok("!! the search goes three folders down and no further: one at reach/a/b/c is found, one at deep/a/b/c/d is not (null)", reach && reach.rel === path.join("a", "b", "c", "VPinballX_BGFX64.exe") && X.findVpx(path.join(tmp, "deep"), "win32") === null);
        ok("!! a folder with no VPinballX program (another .exe, a .pdb), a folder with only a console build and a .pdb, and a folder that does not exist, find nothing (null, not a throw)", X.findVpx(path.join(tmp, "none"), "win32") === null && X.findVpx(path.join(tmp, "cons"), "win32") === null && X.findVpx(path.join(tmp, "nope"), "win32") === null);
        mk("lin/VPinballX_BGFX", "#!/bin/sh\n", 0o755); mk("lin/VPinballX_BGFX.txt", "x", 0o755); mk("lin2/VPinballX_BGFX", "x", 0o644);
        ok("off Windows an executable VPinballX file with no extension is taken; one with an extension, and one without the execute bit, is not", X.findVpx(path.join(tmp, "lin"), "linux") && X.findVpx(path.join(tmp, "lin"), "linux").rel === "VPinballX_BGFX" && X.findVpx(path.join(tmp, "lin2"), "linux") === null);
        mk("tab/assets/exampleTable.vpz/script.vbs"); mk("tab2/deep/a/b/c/d/exampleTable.vpz", "x");
        ok("the example table is found, as a pack folder, within 4 folders, and not beyond", X.findTable(path.join(tmp, "tab")) === path.join(tmp, "tab", "assets", "exampleTable.vpz") && X.findTable(path.join(tmp, "tab2")) === null && X.findTable(path.join(tmp, "nope")) === null);
        const lf = path.join(tmp, "grow.log"), s = { offset: 0, carry: "" };
        fs.writeFileSync(lf, "one\ntw");
        const a = X.readNewLines(lf, s); fs.appendFileSync(lf, "o\nthree\n"); const b = X.readNewLines(lf, s), c = X.readNewLines(lf, s); fs.writeFileSync(lf, "new\n"); const d = X.readNewLines(lf, s);
        ok("!! a growing file is read from where it was left: a half line waits for its end, nothing new gives nothing, a file that shrank (VPX rolled its log) is read again from the start, and a file that is not there gives nothing", eq(a, ["one"]) && eq(b, ["two", "three"]) && eq(c, []) && eq(d, ["new"]) && eq(X.readNewLines(path.join(tmp, "missing.log"), { offset: 0, carry: "" }), []));
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    ok("the options: the default folder is ~/.swek/vpx, the default port is the module's, a port outside 1 to 65535 or a fraction is refused by name", X.defaultVpxDir() === path.join(os.homedir(), ".swek", "vpx") && X.readOptions({}).opts.port === P.DEFAULT_PORT && X.readOptions({ "--port": 5 }).ok && !X.readOptions({ "--port": 0 }).ok && !X.readOptions({ "--port": 70000 }).ok && !X.readOptions({ "--port": 2.5 }).ok && /--port/.test(X.readOptions({ "--port": 0 }).message) && X.readOptions({ "--vpx-dir": "D:\\vpx" }).opts.vpxDir === "D:\\vpx");
    ok("the option spec names the four values and the one flag the command reads, and is frozen; no --eyemap exists", eq(Object.keys(X.PROBE_SPEC.values), ["--vpx-dir", "--port", "--work", "--out"]) && eq(X.PROBE_SPEC.flags, ["--json"]) && Object.isFrozen(X.PROBE_SPEC));
    const run = async (argv) => { const o = [], e = []; const code = await X.main(argv, { out: (l) => o.push(l), err: (l) => e.push(l), kit: {} }); return { code, o, e }; };
    const unk = await run(["--nonesuch"]), badp = await run(["--port", "abc"]), eye = await run(["--eyemap", "x.json"]), eye2 = await run(["--eyemap=x.json"]), nofile = await run(["--vpx-dir", path.join(os.tmpdir(), "swek-no-such-vpx-folder"), "--json"]);
    ok("!! an unknown option is REFUSED BY NAME with exit 2 and nothing runs; a port that is not a number is refused; --eyemap is refused by name (Zhao's values stay outside the repository)", unk.code === 2 && unk.e.join("\n").includes("--nonesuch") && unk.o.length === 0 && badp.code === 2 && badp.o.length === 0 && eye.code === 2 && /--eyemap/.test(eye.e.join("\n")) && eye.o.length === 0 && /--eyemap is not taken here/.test(eye.e.join("\n")) && eye2.code === 2 && /--eyemap is not taken here/.test(eye2.e.join("\n")) && !/x\.json/.test(eye2.e.join("\n")) && eye2.o.length === 0);
    const rec = JSON.parse((nofile.o.find((l) => l.startsWith("VPXPROBE_JSON ")) || "VPXPROBE_JSON {}").slice("VPXPROBE_JSON ".length));
    ok("!! with no VPX in the folder the command runs, says so, starts nothing, and scores P1 MISSED with the words 'not found' and every later stage NOT READ (exit 0)", nofile.code === 0 && rec.found === false && rec.rows.find((r) => r.id === "P1").state === "MISSED" && rec.rows.filter((r) => /^P[3-7]$/.test(r.id)).every((r) => r.state === "NOT READ") && /WAS NOT FOUND/.test(rec.words) && rec.notes.some((s) => /no VPX executable/.test(s)) && rec.sent.length === 0, String(rec.words));
    const out = path.join(os.tmpdir(), "swek-vpxprobe-gate-out.json");
    const w = await X.main(["--vpx-dir", path.join(os.tmpdir(), "swek-no-such-vpx-folder"), "--out", out], { out: () => {}, err: () => {}, kit: {} });
    let written = null; try { written = JSON.parse(fs.readFileSync(out, "utf8")); } catch (e) { written = null; } try { fs.rmSync(out, { force: true }); } catch (e) { /* a scratch file */ }
    const bad = await X.main(["--vpx-dir", path.join(os.tmpdir(), "swek-no-such-vpx-folder"), "--out", path.join(os.tmpdir(), "swek-no-such-folder", "deeper", "out.json")], { out: () => {}, err: () => {}, kit: {} });
    ok("!! --out writes the record as JSON; one that cannot be written exits 1 after the report was printed (not 0, and not a throw)", w === 0 && written && written.found === false && bad === 1);
    const srcCmd = fs.readFileSync(CMD, "utf8"), srcMod = fs.readFileSync(MODULE, "utf8");
    ok("!! the module is PURE: it imports nothing (no fs, no net, no child process), and the command stops VPX in a finally with a kill it then looks for the effect of, and a Windows kill by process tree", !/^\s*import\b/m.test(srcMod) && /finally \{[\s\S]*stopProc\(h\)/.test(srcCmd) && /while \(!h\.exited && clock\(\) < until\) await sleep\(25\)/.test(srcCmd) && /taskkill/.test(srcCmd) && /\/T/.test(srcCmd) && /KILL_WAIT_MS/.test(srcCmd));
    ok("the command starts VPX with OUR ini and preferences folder and the table to play, so Keith's own VPX settings are never read or written (-Ini, -PrefPath, -Play, in the spelling VPX's own option list uses)", /"-Ini", iniFile, "-PrefPath", prefDir, "-Play", prep\.dst/.test(srcCmd) && /"-ExtractVBS"/.test(srcCmd) && /"-Convert"/.test(srcCmd) && /"-v"/.test(srcCmd));
    ok("nothing sends before P4's window has been watched, and the presses are the module's registered timeline, sent in time order", /const tl = P\.pressTimeline\(\);/.test(srcCmd) && srcCmd.indexOf("await waitUntil(() => (rec.balls.length > 0") < srcCmd.indexOf("sock = dgram.createSocket"));
}

console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
void pathToFileURL;
