#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxProbe.mjs -- UNNUMBERED (the version is chosen at ship time). Round I, the VPX probe: brain/VPX_PROBE_WIP.md (registered at 441d1ca28, before any of this code).
// Gates: tools/ship/vpxProbe-selfcheck.mjs (pure and stand-in) and tools/ship/vpxProbeRun-selfcheck.mjs (the real VPX, on the rig). The pure part is brain/vpxProbe.mjs.
//
//   node tools/ship/vpxProbe.mjs [--vpx-dir <folder>] [--port 48871] [--work <folder>] [--out <json path>] [--json] [--keep-wizard]
//   ROUND O (brain/VPX_PROBE_WIP.md section 6, registered at 80fa67216): the command now writes `[Frontend] SetupDone = 1` in its own ini (VPX's source says that ends the Startup Wizard's auto-opening, the welcome screen that
//   waits for a click and pauses the game behind it); --keep-wizard leaves the key out, which is Round N's ini. runProbe() itself writes the key only when asked (o.setupDone === true), so Round I's gate rows read what they did.
//
// CAN A PROGRAM OUTSIDE VISUAL PINBALL X PRESS A BUTTON IN IT AND SEE THE BALL MOVE? NO BRAIN PLAYS IN THIS. It finds VPX under --vpx-dir (default ~/.swek/vpx, where Keith unzips the Windows x64 BGFX release; nothing of
// VPX is in this repository), asks it for its version (-v), copies its example table to a folder of ours, writes OUR settings file (the Remote Control plugin on, as a player) and OUR copy of the table's script (the
// table's own script plus a logger of ours), starts it with -Ini, -PrefPath and -Play so Keith's own VPX settings are never touched, reads the log, sends the registered presses as UDP datagrams, reads the ball
// back, stops VPX, and scores the registered rows P1 to P8 (brain/vpxProbe.mjs). Whatever the rows say, every stage it can run is run; the readings past the first miss are printed as UNREGISTERED.
//
// WHAT IT TOUCHES: the folder it is given (read), a work folder under the system's temp folder (written, and left in place so the log can be read afterwards), one UDP port on 127.0.0.1, and the VPX process it
// starts (stopped at the end: the kill is VERIFIED, because a signal is not a stop). Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import dgram from "node:dgram";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import * as P from "../../brain/vpxProbe.mjs";

const TAG = "[vpxProbe]";
export const PROBE_SPEC = Object.freeze({ values: { "--vpx-dir": "path", "--port": "number", "--work": "path", "--out": "path" }, flags: ["--json", "--keep-wizard"] });
/** How long stop() looks for the effect of its kill (tools/ship/boundaryLint.mjs KILL_NOT_VERIFIED: a kill is a signal, not a stop). */
export const KILL_WAIT_MS = 5000;
/** Limits of the stages whose length is mine and not the register's (see the header of brain/vpxProbe.mjs). */
// ROUND N (brain/VPX_PROBE_WIP.md section 4): settleCapMs 40000 -> 75000 (so the probe does not press into a game that is still starting; the only number of Round I that changes, and no registered bound or forecast moves),
// and four limits of the new conditional step and the log: the stall rule's 45 s, the 10 s between the two steps, the 5 s each is read for, and the cap of 400 other lines kept.
export const LIMITS = Object.freeze({ settleCapMs: 75000, extraSettleCapMs: 15000, extraSettleMs: 1000, extraObserveMs: 3000, totalCapS: 200, versionTimeoutMs: 20000, convertTimeoutMs: 60000, pollMs: 5, stallMs: P.STALL_MS, nudgeGapMs: P.NUDGE_GAP_MS, nudgeReadMs: P.NUDGE_READ_MS, logCap: P.LOG_CAP });

export const defaultVpxDir = () => path.join(os.homedir(), ".swek", "vpx");

export function readOptions(values) {
    const bad = (m) => ({ ok: false, message: m });
    const v = values || {};
    const port = v["--port"] === undefined ? P.DEFAULT_PORT : v["--port"];
    if (!Number.isInteger(port) || port < 1 || port > 65535) return bad(`--port ${v["--port"]} -- a UDP port from 1 to 65535`);
    return { ok: true, opts: { vpxDir: v["--vpx-dir"] || defaultVpxDir(), port, work: v["--work"] || null, out: v["--out"] || null } };
}

/** The VPX executable under dir (depth 3), by name: VPinballX*.exe on Windows (BGFX and 64 preferred, no console or pdb), an executable VPinballX* elsewhere. { exe, rel } or null. */
export function findVpx(dir, platform = process.platform) {
    const found = [];
    const walk = (d, depth) => {
        let ents = [];
        try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
        for (const e of ents) {
            const full = path.join(d, e.name);
            if (e.isDirectory()) { if (depth < 3) walk(full, depth + 1); continue; }
            if (!e.isFile() || !/^VPinballX/i.test(e.name)) continue;
            if (platform === "win32" ? !/\.exe$/i.test(e.name) || /console|crashpad/i.test(e.name) : path.extname(e.name) !== "") continue;
            if (platform !== "win32") { try { fs.accessSync(full, fs.constants.X_OK); } catch (err) { continue; } }
            found.push({ exe: full, rel: path.relative(dir, full), score: (/BGFX/i.test(e.name) ? 4 : 0) + (/64/.test(e.name) ? 2 : 0) + (/Legacy/i.test(e.name) ? 0 : 1) - depth * 0.1 });   // win32-ok: rel is only sorted, recorded and compared with path.join in the same spelling, never with a posix name
        }
    };
    walk(dir, 0);
    found.sort((a, b) => b.score - a.score || a.rel.localeCompare(b.rel));
    return found.length ? { exe: found[0].exe, rel: found[0].rel } : null;
}

/** The example table (a pack folder, or a VPZ file) under dir, depth 4. */
export function findTable(dir) {
    let hit = null;
    const walk = (d, depth) => {
        let ents = [];
        try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
        for (const e of ents) {
            const full = path.join(d, e.name);
            if (/^exampleTable\.vpz$/i.test(e.name)) { hit = hit || full; continue; }
            if (e.isDirectory() && depth < 4) walk(full, depth + 1);
        }
    };
    walk(dir, 0);
    return hit;
}

/** New lines of a growing file: state { offset, carry } is updated; a file that is not there yet gives none. */
export function readNewLines(file, st) {
    let size = 0;
    try { size = fs.statSync(file).size; } catch (e) { return []; }
    if (size < st.offset) { st.offset = 0; st.carry = ""; }
    if (size === st.offset) return [];
    let fd = -1;
    try {
        fd = fs.openSync(file, "r");
        const buf = Buffer.alloc(size - st.offset);
        const n = fs.readSync(fd, buf, 0, buf.length, st.offset);
        st.offset += n;
        const r = P.splitLines(st.carry, buf.toString("utf8", 0, n));
        st.carry = r.carry;
        return r.lines;
    } catch (e) { return []; } finally { if (fd >= 0) try { fs.closeSync(fd); } catch (e) { /* closing a file that was read */ } }
}

/** Brings the window of a process to the front: Windows only, PowerShell's WScript.Shell.AppActivate on the process id (it types nothing and moves nothing else); elsewhere there is no window to bring. { ok, note }. */
export function activateWindow(pid, platform = process.platform) {
    if (platform !== "win32") return { ok: false, note: `no window to bring forward on ${platform}` };
    if (!Number.isInteger(pid) || pid <= 0) return { ok: false, note: "no process id" };
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `$s = New-Object -ComObject WScript.Shell; if ($s.AppActivate(${pid})) { 'ACTIVATED' } else { 'REFUSED' }`], { timeout: 15000, encoding: "utf8", windowsHide: true });
    const text = String((r.stdout || "") + (r.stderr || "")).trim().slice(0, 100);
    return { ok: /ACTIVATED/.test(text), note: r.error ? String(r.error.code || r.error.message).slice(0, 80) : text };
}

/** The whole probe as a function. o: { vpxDir, port, work }; o.kit (gates only): { exe, exePrefix, tableSrc, bounds, limits, env, activate (a function of the process id that stands for bringing the window forward) } to point it at a stand-in and shorten it (a shortened run says so in its record). Returns the record. */
export async function runProbe(o) {
    const kit = o.kit || {};
    const B = { ...P.BOUNDS, ...(kit.bounds || {}) };
    const L = { ...LIMITS, ...(kit.limits || {}) };
    const shortened = Object.keys(kit.bounds || {}).some((k) => kit.bounds[k] !== P.BOUNDS[k]) || Object.keys(kit.limits || {}).some((k) => kit.limits[k] !== LIMITS[k]);
    const clock = () => performance.now();
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const T0 = clock();
    const rec = { schema: 1, platform: process.platform, node: process.version, port: o.port, shortened, found: false, exe: null, version: null, hook: null, attempts: [], aliveAt15s: false, ours: [], balls: [], sent: [], presses: {}, trips: [], tripDetail: [], beyond: [], notes: [], log: [], gameLines: [], logDropped: 0, nudges: [], observedMs: 0, spawnEpochMs: null, rig: process.platform === "win32" && !kit.exe, seconds: 0 };
    const note = (s) => rec.notes.push(s);
    const finish = () => { rec.seconds = (clock() - T0) / 1000; rec.rows = P.scoreRows(rec, B); rec.words = P.words(rec.rows, rec); rec.derived = P.pauseReading(rec); return rec; };

    // ---- P1: find it, ask its version
    const exeInfo = kit.exe ? { exe: kit.exe, rel: path.basename(kit.exe) } : findVpx(o.vpxDir);
    if (!exeInfo) { note(`no VPX executable under ${o.vpxDir}`); return finish(); }
    rec.found = true; rec.exe = exeInfo.rel;
    const prefix = kit.exePrefix || [];
    const baseDir = kit.exe ? path.dirname(kit.exe) : path.dirname(exeInfo.exe);
    const env = { ...process.env, ...(kit.env || {}) };
    const v = spawnSync(exeInfo.exe, [...prefix, "-v"], { timeout: L.versionTimeoutMs, encoding: "utf8", cwd: baseDir, env, windowsHide: true });
    rec.version = { exit: v.status, text: String((v.stdout || "") + (v.stderr || "")).trim().slice(0, 300), error: v.error ? String(v.error.code || v.error.message).slice(0, 80) : null };
    if (v.error) note(`-v did not finish: ${rec.version.error} (a dialog that waits for a click would do this)`);

    // ---- the work folder, the table, the script, the ini
    const work = o.work || fs.mkdtempSync(path.join(os.tmpdir(), "swek-vpx-probe-"));
    fs.mkdirSync(work, { recursive: true });
    const prefDir = path.join(work, "pref"), tableDir = path.join(work, "table"), ourFile = path.join(work, "swek-probe.log"), iniFile = path.join(work, "probe.ini");
    for (const d of [prefDir, tableDir]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(iniFile, P.iniText({ port: o.port, setupDone: o.setupDone === true }));
    rec.setupDone = o.setupDone === true;
    fs.writeFileSync(ourFile, "");
    const tableSrc = kit.tableSrc || findTable(baseDir);
    if (!tableSrc) { note(`no exampleTable.vpz under ${baseDir}`); return finish(); }
    rec.work = work;

    const stopProc = async (h) => {
        if (!h || !h.child || h.exited) return 0;
        const pid = h.child.pid;
        if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true, timeout: 10000 });
        else { try { h.child.kill("SIGKILL"); } catch (e) { /* already gone */ } }
        const until = clock() + KILL_WAIT_MS;
        while (!h.exited && clock() < until) await sleep(25);
        return h.exited ? 0 : 1;
    };

    const prepare = (kind) => {
        const dst = path.join(tableDir, kind === "pack" ? "exampleTable.vpz" : "exampleTable.vpx");
        if (kind === "pack") fs.cpSync(tableSrc, dst, { recursive: true });
        else {
            const pk = path.join(tableDir, "exampleTable.vpz");
            if (!fs.existsSync(pk)) fs.cpSync(tableSrc, pk, { recursive: true });
            const c = spawnSync(exeInfo.exe, [...prefix, "-Convert", pk, dst], { timeout: L.convertTimeoutMs, cwd: baseDir, env, windowsHide: true });
            if (c.status !== 0 || !fs.existsSync(dst)) return { dst: null, why: `-Convert exit ${c.status}` };
        }
        const sidecar = path.join(tableDir, "exampleTable.vbs");
        try { fs.rmSync(sidecar, { force: true }); } catch (e) { /* none yet */ }
        spawnSync(exeInfo.exe, [...prefix, "-ExtractVBS", dst], { timeout: L.convertTimeoutMs, cwd: baseDir, env, windowsHide: true });
        let text = null, source = "extracted";
        if (fs.existsSync(sidecar)) text = fs.readFileSync(sidecar, "utf8");
        else if (kind === "pack" && fs.existsSync(path.join(tableSrc, "script.vbs"))) { text = fs.readFileSync(path.join(tableSrc, "script.vbs"), "utf8"); source = "folder-pack"; }
        let patched;
        if (text !== null) patched = P.patchScript(text, { logFile: ourFile });
        if (!patched || !patched.hooked.init) { patched = { text: P.standaloneScript({ logFile: ourFile }), hooked: { init: true, tick: false }, why: patched ? patched.why : "the table's script could not be had", standalone: true }; source = "standalone"; }
        fs.writeFileSync(sidecar, patched.text);
        rec.hook = { init: patched.hooked.init, tick: patched.hooked.tick, source, why: patched.why || "" };
        return { dst };
    };

    // ---- one attempt: start VPX on the table, watch, and (if it stays up) go on to the datagrams
    const states = { vpx: { offset: 0, carry: "" }, ours: { offset: 0, carry: "" } };
    const seen = new Set();
    let spawnAt = 0, seq = 0, sock = null, lastSendAt = 0, linkOn = false;
    const rel = () => clock() - spawnAt;
    // ROUND N: every line that is not ours is kept with the probe-clock time it was READ at (and its own time of day when it has one). The pause, unpause and startup lines are always kept; the other lines up to the cap, the rest counted.
    const keepLine = (key, line) => {
        const text = String(line).slice(0, 300), kind = P.gameLineKind(text), e = { tMs: rel(), from: key, text, stamp: P.stampOf(text), kind };
        if (kind) rec.gameLines.push(e);
        else if (rec.log.length < L.logCap) rec.log.push(e);
        else rec.logDropped++;
    };
    const poll = () => {
        for (const [key, file] of [["vpx", path.join(prefDir, "vpinball.log")], ["ours", ourFile]]) {
            for (const line of readNewLines(file, states[key])) {
                const p = P.parseOursLine(line);
                if (!p) { keepLine(key, line); continue; }
                const k = line.slice(line.indexOf(P.MARKER)).replace(/'\s*$/, "");
                if (seen.has(k)) continue;
                seen.add(k);
                const tMs = rel();
                rec.ours.push({ tMs, text: k.slice(0, 160), from: key });
                const b = P.ballOf(p);
                if (b) rec.balls.push({ tMs, ...b });
            }
        }
        if (linkOn && rel() - lastSendAt >= P.PRESS_PLAN.keepAliveMs) send("keepalive", null, false);
    };
    function send(kind, action, down) {
        seq += 1;
        const bytes = kind === "keepalive" ? P.keepAliveMsg(seq) : P.actionMsg(seq, action, down);
        const rec1 = { tMs: rel(), sequence: seq, kind, action, down, ackMs: null };
        rec.sent.push(rec1);
        lastSendAt = rec1.tMs;
        sock.send(Buffer.from(bytes), o.port, "127.0.0.1");
        return rec1;
    }
    const waitUntil = async (pred, deadlineRel) => { for (;;) { poll(); if (pred()) return true; if (rel() >= deadlineRel) return false; await sleep(L.pollMs); } };
    const holdFor = async (ms) => waitUntil(() => false, rel() + ms);
    const lastBalls = (ms) => rec.balls.filter((b) => b.tMs >= rel() - ms);
    const quiet = (ms, lim) => { const w = lastBalls(ms); return w.length > 0 && rec.balls[0].tMs <= rel() - ms && w.every((b) => P.speedOf(b) < lim); };

    const runAttempt = async (kind) => {
        const prep = prepare(kind);
        const a = { kind, started: false, exitedAtMs: null, exitCode: null, why: prep.why || "" };
        rec.attempts.push(a);
        if (!prep.dst) return { a, h: null };
        const args = [...prefix, "-Ini", iniFile, "-PrefPath", prefDir, "-Play", prep.dst];
        const h = { child: null, exited: false };
        rec.log = []; rec.gameLines = []; rec.logDropped = 0;   // a second attempt's lines are read against the second spawn's clock
        spawnAt = clock(); rec.spawnEpochMs = Date.now();
        h.child = spawn(exeInfo.exe, args, { cwd: baseDir, env, stdio: "ignore", windowsHide: false });
        h.child.on("error", (e) => { a.why = a.why || String(e.message).slice(0, 120); h.exited = true; a.exitedAtMs = a.exitedAtMs ?? rel(); });
        h.child.on("exit", (code) => { h.exited = true; a.exitedAtMs = rel(); a.exitCode = code; });
        a.started = true;
        // watch for the registered 15 s (P2), the script's first line (P3) and the ball (P4); nothing is sent yet
        await waitUntil(() => h.exited, B.aliveMs);
        rec.aliveAt15s = !h.exited;
        return { a, h };
    };

    let h = null, a = null;
    try {
      flow: {
        ({ a, h } = await runAttempt("pack"));
        if (a.started && !rec.aliveAt15s && rec.ours.length === 0) {
            note(`the pack folder did not stay up (exit ${a.exitCode} at ${a.exitedAtMs === null ? "?" : Math.round(a.exitedAtMs)} ms): trying the table converted to .vpx, as the register allowed`);
            await stopProc(h);
            states.vpx = { offset: 0, carry: "" }; states.ours = { offset: 0, carry: "" };
            ({ a, h } = await runAttempt("vpx"));
        }
        if (!a.started || h === null || h.exited) break flow;

        // the rest of P3 and P4's window: until the first ball record and a second more, or the script's 30 s with no line of ours, or the ball window's 60 s
        await waitUntil(() => (rec.balls.length > 0 && rel() >= rec.balls[0].tMs + 1000) || h.exited || (rec.ours.length === 0 && rel() >= B.scriptMs) || rel() >= B.ballMs, B.ballMs);
        if (h.exited) break flow;

        // P5: a datagram that drives nothing, up to three times, 2 s each
        sock = dgram.createSocket("udp4");
        sock.on("message", (msg) => { const s = rec.sent.find((x) => x.ackMs === null); if (s && msg.length >= 1) s.ackMs = rel() - s.tMs; });
        sock.on("error", (e) => note(`socket: ${String(e.message).slice(0, 100)}`));
        await new Promise((res) => sock.bind(0, "127.0.0.1", res));
        linkOn = true;
        for (let i = 0; i < 3 && !rec.sent.some((s) => s.ackMs !== null); i++) { send("keepalive", null, false); await waitUntil(() => rec.sent.some((s) => s.ackMs !== null), rel() + B.ackMs); }

        // settle: the ball below 1 for 2 s (at most 75 s, ROUND N; it was 40 s); with no ball records the wait is the 2 s. ROUND N's conditional step (4.3) runs inside this wait, ONCE, only when the log says the game is
        // paused and no ball record has arrived for the stall limit: (1) the window to the front, read for 5 s; (2) 10 s after the first step began, if the log still says paused, the Pause action once, read for 5 s.
        const settledNow = () => (rec.balls.length ? quiet(B.settleBeforeMs, B.speedLow) : rel() >= (rec.sent.length ? rec.sent[0].tMs : 0) + B.settleBeforeMs);
        const pausesNow = () => P.pauseIntervals(rec.gameLines);
        const stalledNow = () => P.isStalled({ pauses: pausesNow(), balls: rec.balls, nowMs: rel(), stallMs: L.stallMs });
        const watchAfter = async (atMs, ms) => { await waitUntil(() => P.nudgeEffect({ atMs, readMs: ms, gameLines: rec.gameLines, balls: rec.balls }).by !== null || h.exited, atMs + ms); return P.nudgeEffect({ atMs, readMs: ms, gameLines: rec.gameLines, balls: rec.balls }); };
        const nudgeStep = async () => {
            const t1 = rel(), n1 = { kind: "window", atMs: t1, ok: null, note: "", followedBy: null, afterMs: null };
            rec.nudges.push(n1);
            const act = await (kit.activate || activateWindow)(h.child.pid);
            n1.ok = !!(act && act.ok); n1.note = String((act && act.note) || "").slice(0, 120);
            const r1 = await watchAfter(t1, L.nudgeReadMs);
            n1.followedBy = r1.by; n1.afterMs = r1.ms;
            if (r1.by) return;
            await waitUntil(() => h.exited, t1 + L.nudgeGapMs);
            const last = pausesNow().slice(-1)[0];
            if (h.exited || !last || !last.open) { rec.nudges.push({ kind: "pauseAction", atMs: rel(), ok: false, note: h.exited ? "the process had ended" : "the log no longer says paused: the Pause action was NOT sent (it is a toggle)", followedBy: null, afterMs: null, sent: false }); return; }
            const t2 = rel(), n2 = { kind: "pauseAction", atMs: t2, ok: true, note: "", followedBy: null, afterMs: null, sent: true };
            rec.nudges.push(n2);
            send("press", "Pause", true); await holdFor(P.PRESS_PLAN.holdMs); send("press", "Pause", false);
            const r2 = await watchAfter(t2, L.nudgeReadMs);
            n2.followedBy = r2.by; n2.afterMs = r2.ms;
        };
        const settleEnd = rel() + L.settleCapMs;
        let nudged = false;
        for (;;) {
            await waitUntil(() => settledNow() || h.exited || (!nudged && stalledNow()), settleEnd);
            if (h.exited || settledNow() || rel() >= settleEnd) break;
            if (!nudged) { nudged = true; await nudgeStep(); }
        }
        rec.settled = rec.balls.length ? quiet(B.settleBeforeMs, B.speedLow) : false;

        // the registered presses, in time order, then 5 s after the LaunchBall
        const tl = P.pressTimeline();
        const t00 = rel();
        const tripOf = (pressSent, releaseSent, after) => {
            const first = rec.balls.find((b) => b.tMs >= pressSent.tMs && b.tMs >= after && P.speedOf(b) >= B.speedLow);
            if (!first) return null;
            const from = releaseSent && releaseSent.tMs <= first.tMs ? releaseSent : pressSent;
            return { pressMs: pressSent.tMs, releaseMs: releaseSent ? releaseSent.tMs : null, seenMs: first.tMs, ms: first.tMs - from.tMs, from: from === pressSent ? "press" : "release" };
        };
        let launchDown = null, launchUp = null, firstMs = null;
        for (const step of tl) {
            await waitUntil(() => false, t00 + step.tMs);
            const m = send("press", step.action, step.down);
            if (firstMs === null) firstMs = m.tMs;
            if (step.action === "LaunchBall") { if (step.down) { launchDown = m; rec.presses.launchMs = m.tMs; } else launchUp = m; }
        }
        rec.presses.firstMs = firstMs;
        await waitUntil(() => h.exited, rec.presses.launchMs + B.afterLaunchMs);
        const t1 = launchDown ? tripOf(launchDown, launchUp, launchDown.tMs) : null;
        if (t1) { rec.trips.push(t1.ms); rec.tripDetail.push(t1); }
        const interim = P.scoreRows({ ...rec, rig: false }, B);
        const p6 = interim.find((r) => r.id === "P6");

        // up to four more LaunchBall presses for P7, each after the ball has been below 1 for 1 s
        for (let i = 1; i < B.maxPresses && !h.exited && (clock() - T0) / 1000 < L.totalCapS; i++) {
            const ok = await waitUntil(() => quiet(L.extraSettleMs, B.speedLow) || h.exited, rel() + L.extraSettleCapMs);
            if (!ok || h.exited) break;
            const d = send("press", "LaunchBall", true);
            await holdFor(P.PRESS_PLAN.holdMs);
            const u = send("press", "LaunchBall", false);
            await holdFor(L.extraObserveMs);
            const t = tripOf(d, u, d.tMs);
            if (t) { rec.trips.push(t.ms); rec.tripDetail.push(t); }
        }

        // X1, decided before any run: P6 MISSED -> one longer pull
        if (p6 && p6.state === "MISSED" && !h.exited) {
            await waitUntil(() => quiet(L.extraSettleMs, B.speedLow) || h.exited, rel() + L.extraSettleCapMs);
            const at = rel();
            send("press", "LaunchBall", true);
            await holdFor(P.LONG_PULL_MS);
            send("press", "LaunchBall", false);
            await holdFor(B.afterLaunchMs);
            const hi = rec.balls.filter((b) => b.tMs >= at).reduce((m, b) => Math.max(m, P.speedOf(b)), -1);
            rec.x1 = { moved: hi > B.speedHigh, maxSpeed: hi < 0 ? null : hi };
        }
        // the readings past the first miss, as UNREGISTERED lines
        const rows = P.scoreRows({ ...rec, rig: false }, B);
        const firstMiss = rows.find((r) => r.state === "MISSED");
        if (firstMiss) {
            const acks = rec.sent.filter((s) => s.ackMs !== null);
            rec.beyond.push(`${rec.sent.length} datagram(s) sent, ${acks.length} acknowledged (${acks.slice(0, 5).map((s) => s.ackMs.toFixed(0) + " ms").join(", ")}); ${rec.ours.length} line(s) of ours; ${rec.balls.length} ball record(s); highest ball speed ${rec.balls.length ? Math.max(...rec.balls.map(P.speedOf)).toFixed(3) : "none"}; trips ${rec.trips.length ? rec.trips.map((t) => t.toFixed(0)).join(", ") : "none"} ms`);
        }
      }
    } finally {
        poll(); rec.observedMs = spawnAt ? rel() : 0;
        if (h) { const left = await stopProc(h); if (left > 0) note(`VPX was still running ${KILL_WAIT_MS / 1000} s after the kill`); rec.stopFailed = left > 0; }
        if (sock) { try { sock.close(); } catch (e) { /* closed once */ } }
        // ROUND O: the key as VPX left it (VPX rewrites the ini it is given); null when the file could not be read
        try { const text = fs.readFileSync(iniFile, "utf8"); rec.iniAfter = { value: P.iniKeyKept(text), chars: text.length }; } catch (e) { rec.iniAfter = null; }
    }
    return finish();
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken here: nothing of the fly eye's map belongs to this command`); return 2; }
    const cli = parseArgs(argv, PROBE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("vpxProbe", cli.errors, PROBE_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values);
    if (!o.ok) { for (const l of refusalLines("vpxProbe", [o.message], PROBE_SPEC)) io.err(l); return 2; }
    const rec = await runProbe({ ...o.opts, setupDone: !cli.flags.has("--keep-wizard"), kit: io.kit || {} });
    if (!cli.flags.has("--json")) {
        if (rec.shortened) io.out("  ----  SHORTENED: a try-out, not the registered run");
        for (const l of P.formatReport(rec, rec.rows)) io.out(l);
        for (const l of P.formatGapReport(rec)) io.out(l);
        for (const l of P.formatWizardReport(rec)) io.out(l);
        for (const n of rec.notes) io.out(`  ----  NOTE: ${n}`);
        if (rec.hook) io.out(`  ----  script: ${rec.hook.source}; hooks init ${rec.hook.init}, tick ${rec.hook.tick}${rec.hook.why ? `; ${rec.hook.why}` : ""}`);
    }
    io.out("VPXPROBE_JSON " + JSON.stringify(rec));
    let code = 0;
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(rec, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); code = 1; }
    }
    return code;
}

/** The registered experiment this command runs: brain/VPX_PROBE_WIP.md, committed at 441d1ca28 before any of the code, and its forecasts. */
export const REGISTRATION = Object.freeze({ file: "brain/VPX_PROBE_WIP.md", commit: "441d1ca28", forecast: P.FORECAST });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
