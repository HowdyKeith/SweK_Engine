#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoop.mjs -- UNNUMBERED (the version is chosen at ship time). Round Q, a trained brain plays VPX (brain/VPX_LOOP_WIP.md, registered at 67c320e99 before this code).
//
//   node tools/ship/vpxLoop.mjs [--vpx-dir <dir>] [--port <n>] [--work <dir>] [--out <file.json>] [--json]
//
// Starts VPX (the Windows BGFX build under %USERPROFILE%\.swek\vpx, found as round I's probe finds it) on its own example table with our ini (`SetupDone = 1`, the Remote Control plugin as a
// player) and our preferences folder, patches the table's own script with ours (brain/vpxLoop.mjs's loopCode), waits for VPX's own `Unpausing Game`, and then plays: ball by ball, in the registered
// order, L600 (round 12's champion, checked by its sha), SCRIPTED and NONE, through round I's datagrams, until 40 balls a player or 45 minutes of play. Writes one JSON record and prints the rows.
//
// It never touches Keith's own VPX settings (-Ini and -PrefPath are its own, in a fresh temp folder), never types into a window, and adds nothing of VPX to this repository.
// The pure parts are brain/vpxLoop.mjs; the gates are tools/ship/vpxLoop-selfcheck.mjs (pure) and tools/ship/vpxLoopRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import dgram from "node:dgram";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/vpxProbe.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import { findVpx, findTable, readNewLines, defaultVpxDir } from "./vpxProbe.mjs";
import { hashWeights, RECIPE } from "./pinball8.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";

const TAG = "[vpxLoop]";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const LOOP_SPEC = Object.freeze({ values: { "--vpx-dir": "path", "--port": "number", "--work": "path", "--out": "path" }, flags: ["--json"] });
/** The command's own limits (not registered numbers): how long to wait for a process, a version, a conversion; how often to read the logs; the hard stop inside the job's limit. */
export const LIMITS = Object.freeze({ versionTimeoutMs: 20000, convertTimeoutMs: 60000, aliveMs: 15000, pollMs: 2, keepAliveMs: P.PRESS_PLAN.keepAliveMs, hardStopS: 3300, killWaitMs: 5000, firstRecMs: 60000 });

/** L600's weights from the committed round 12 record, refused unless their sha is the registered one. -> { weights, act } */
export function loadL600(root = ENG) {
    const lines = fs.readFileSync(path.join(root, V.L600.file), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    const b = lines.find((r) => r && r.kind === "brain" && r.seed === V.L600.seed);
    if (!b) throw new Error(`${TAG} no brain ${V.L600.seed} in ${V.L600.file}`);
    const h = hashWeights(b.weights);
    if (h !== V.L600.weightsHash) throw new Error(`${TAG} brain ${V.L600.seed}'s weights hash ${h}, not the registered ${V.L600.weightsHash}`);
    const p = new FlightPolicy({ hidden: RECIPE.hidden, obsDim: V.L600.obsDim, actDim: V.L600.actDim });
    p.setParams(Float32Array.from(b.weights));
    return { weights: b.weights, weightsHash: h, act: (obs) => p.act(obs) };
}

/** The whole loop. o: { vpxDir, port, work }; o.kit (gates only): { exe, exePrefix, tableSrc, env, limits, play (overrides of V.PLAY for a short stand-in run) }. -> the record. */
export async function runLoop(o) {
    const kit = o.kit || {};
    const L = { ...LIMITS, ...(kit.limits || {}) };
    const PLAY = { ...V.PLAY, ...(kit.play || {}) };
    const clock = () => performance.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const T0 = clock();
    const rec = {
        schema: 1, registration: V.REGISTRATION, platform: process.platform, node: process.version, port: o.port, shortened: !!kit.play, play: PLAY,
        found: false, exe: null, version: null, hook: null, attempt: null, aliveAt15s: false,
        startup: { startupDoneMs: null, unpauseMs: null }, tickGapsMs: [], flips: [], launches: [], balls: [], ratios: [], decisionGapsMs: [],
        sent: { total: 0, flips: 0, launches: 0, keepalives: 0, acked: 0 }, recs: 0, multiBallRecs: 0, emptyRecs: 0, stuck: false, ended: null, notes: [], gameLines: [], l600: null, maxHeldMs: [0, 0], processGone: null,
    };
    const note = (s) => rec.notes.push(String(s).slice(0, 300));
    const finish = () => { rec.jobSeconds = (clock() - T0) / 1000; rec.rows = V.scoreRows(rec); rec.words = V.words(rec.rows); return rec; };

    let brain;
    try { brain = kit.brain || loadL600(); rec.l600 = { seed: V.L600.seed, weightsHash: brain.weightsHash }; } catch (e) { note(e.message); rec.ended = "no brain"; return finish(); }

    // ---- find VPX, ask its version
    const exeInfo = kit.exe ? { exe: kit.exe, rel: path.basename(kit.exe) } : findVpx(o.vpxDir);
    if (!exeInfo) { note(`no VPX executable under ${o.vpxDir}`); rec.ended = "no vpx"; return finish(); }
    rec.found = true; rec.exe = exeInfo.rel;
    const prefix = kit.exePrefix || [], baseDir = kit.exe ? path.dirname(kit.exe) : path.dirname(exeInfo.exe), env = { ...process.env, ...(kit.env || {}) };
    const v = spawnSync(exeInfo.exe, [...prefix, "-v"], { timeout: L.versionTimeoutMs, encoding: "utf8", cwd: baseDir, env, windowsHide: true });
    rec.version = { exit: v.status, text: String((v.stdout || "") + (v.stderr || "")).trim().slice(0, 300) };

    // ---- the work folder, the table, our script, the ini
    const work = o.work || fs.mkdtempSync(path.join(os.tmpdir(), "swek-vpx-loop-"));
    const prefDir = path.join(work, "pref"), tableDir = path.join(work, "table"), ourFile = path.join(work, "swek-loop.log"), iniFile = path.join(work, "loop.ini");
    for (const d of [prefDir, tableDir]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(iniFile, P.iniText({ port: o.port, setupDone: true }));
    fs.writeFileSync(ourFile, "");
    rec.work = work;
    const tableSrc = kit.tableSrc || findTable(baseDir);
    if (!tableSrc) { note(`no exampleTable.vpz under ${baseDir}`); rec.ended = "no table"; return finish(); }
    const prepare = (kind) => {
        const dst = path.join(tableDir, kind === "pack" ? "exampleTable.vpz" : "exampleTable.vpx");
        const pk = path.join(tableDir, "exampleTable.vpz");
        if (!fs.existsSync(pk)) fs.cpSync(tableSrc, pk, { recursive: true });
        if (kind === "vpx") {
            const c = spawnSync(exeInfo.exe, [...prefix, "-Convert", pk, dst], { timeout: L.convertTimeoutMs, cwd: baseDir, env, windowsHide: true });
            if (c.status !== 0 || !fs.existsSync(dst)) return { dst: null, why: `-Convert exit ${c.status}` };
        }
        const sidecar = path.join(tableDir, "exampleTable.vbs");
        fs.rmSync(sidecar, { force: true });
        spawnSync(exeInfo.exe, [...prefix, "-ExtractVBS", dst], { timeout: L.convertTimeoutMs, cwd: baseDir, env, windowsHide: true });
        let text = null, source = "extracted";
        if (fs.existsSync(sidecar)) text = fs.readFileSync(sidecar, "utf8");
        else if (fs.existsSync(path.join(tableSrc, "script.vbs"))) { text = fs.readFileSync(path.join(tableSrc, "script.vbs"), "utf8"); source = "folder-pack"; }
        if (text === null) return { dst: null, why: "the table's script could not be had" };
        const patched = V.patchLoopScript(text, { logFile: ourFile });
        rec.hook = { ...patched.hooked, source, why: patched.why };
        if (patched.why) return { dst: null, why: patched.why };
        fs.writeFileSync(sidecar, patched.text);
        return { dst };
    };

    // ---- reading
    const states = { vpx: { offset: 0, carry: "" }, ours: { offset: 0, carry: "" } };
    const seen = new Set(), queue = [];
    let spawnAt = 0;
    const rel = () => clock() - spawnAt;
    const poll = () => {
        for (const [key, file] of [["vpx", path.join(prefDir, "vpinball.log")], ["ours", ourFile]]) {
            for (const line of readNewLines(file, states[key])) {
                const at = line.indexOf(P.MARKER);
                if (at < 0) {
                    const kind = P.gameLineKind(line);
                    if (kind) { rec.gameLines.push({ tMs: rel(), kind, text: line.slice(0, 160) }); if (kind === "startup" && rec.startup.startupDoneMs === null) rec.startup.startupDoneMs = rel(); if (kind === "unpausing" && rec.startup.startupDoneMs !== null && rec.startup.unpauseMs === null) rec.startup.unpauseMs = rel(); }
                    continue;
                }
                const k = line.slice(at).replace(/'\s*$/, "");
                if (seen.has(k)) continue;
                seen.add(k);
                if (seen.size > 20000) seen.clear();   // a line repeats only within a moment (it reaches both logs); the set need not keep the whole job
                const r = V.lineRecord(k);
                if (r) queue.push({ tMs: rel(), r });
            }
        }
    };

    // ---- start
    const h = { child: null, exited: false };
    const start = (kind) => {
        const prep = prepare(kind);
        rec.attempt = { kind, why: prep.why || "" };
        if (!prep.dst) return false;
        spawnAt = clock();
        h.exited = false;
        h.child = spawn(exeInfo.exe, [...prefix, "-Ini", iniFile, "-PrefPath", prefDir, "-Play", prep.dst], { cwd: baseDir, env, stdio: "ignore", windowsHide: false });
        h.child.on("error", (e) => { note(`spawn: ${e.message}`); h.exited = true; });
        h.child.on("exit", (code) => { h.exited = true; rec.exitCode = code; rec.exitedAtMs = rel(); });
        return true;
    };
    const stop = async () => {
        if (!h.child || h.exited) return;
        if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(h.child.pid), "/T", "/F"], { windowsHide: true, timeout: 10000 });
        else { try { h.child.kill("SIGKILL"); } catch (e) { /* gone */ } }
        const until = clock() + L.killWaitMs;
        while (!h.exited && clock() < until) await sleep(20);
    };
    const waitFor = async (pred, ms) => { const until = rel() + ms; for (;;) { poll(); if (pred()) return true; if (rel() >= until || h.exited) return pred(); await sleep(L.pollMs); } };

    let sock = null;
    try {
        if (!start("pack")) { rec.ended = "prepare: " + rec.attempt.why; return finish(); }
        await waitFor(() => false, L.aliveMs);
        rec.aliveAt15s = !h.exited;
        if (h.exited && !queue.length) {
            note(`the pack folder did not stay up (exit ${rec.exitCode}): trying the table converted to .vpx`);
            states.vpx = { offset: 0, carry: "" }; states.ours = { offset: 0, carry: "" };
            if (!start("vpx")) { rec.ended = "prepare: " + rec.attempt.why; return finish(); }
            await waitFor(() => false, L.aliveMs);
            rec.aliveAt15s = !h.exited;
        }
        if (h.exited) { rec.ended = "vpx exited"; return finish(); }
        // VPX's own unpause after its startup, within the registered 30 s of the start (counted from the spawn)
        await waitFor(() => rec.startup.unpauseMs !== null, Math.max(0, V.BOUNDS.unpauseS * 1000 - rel()));
        if (rec.startup.unpauseMs === null) { rec.ended = "no unpause within 30 s"; return finish(); }

        // ---- the link
        sock = dgram.createSocket("udp4");
        sock.on("message", () => { rec.sent.acked++; });
        sock.on("error", (e) => note(`socket: ${e.message}`));
        await new Promise((res) => sock.bind(0, "127.0.0.1", res));
        let seq = 0, lastSend = 0;
        const send = (kind, action, down) => {
            seq += 1;
            const bytes = kind === "keepalive" ? P.keepAliveMsg(seq) : P.actionMsg(seq, action, down);
            sock.send(Buffer.from(bytes), o.port, "127.0.0.1");
            lastSend = rel(); rec.sent.total++;
            if (kind === "keepalive") rec.sent.keepalives++; else if (action === "LaunchBall") rec.sent.launches++; else rec.sent.flips++;
        };

        // ---- play
        let ballIndex = 0, book = new V.BallBook(), coil = new V.CoilRule(), inputs = new V.InputBuilder();
        let player = null, playerName = null, held = [false, false], launchUpAt = null, firstLaunchMs = null, lastRecT = null, lastDecMs = null;
        const pending = [null, null];   // a flipper press waiting to read 0.9: { sendMs }
        const heldSince = [null, null];   // the command's clock when each flipper was last pressed (the longest hold is recorded: the coil rule's 1.5 s, as sent)
        const counts = () => Object.fromEntries(V.PLAYERS.map((p) => [p, rec.balls.filter((b) => b.player === p).length]));
        const done = () => { const c = counts(); return V.PLAYERS.every((p) => c[p] >= PLAY.perPlayer); };
        const sides = ["LeftFlipper", "RightFlipper"];
        const setHeld = (want) => {
            want.forEach((w, i) => {
                if (w === held[i]) return;
                send("press", sides[i], w);
                held[i] = w;
                if (w) { pending[i] = { sendMs: rel() }; heldSince[i] = rel(); return; }
                if (heldSince[i] !== null) { rec.maxHeldMs[i] = Math.max(rec.maxHeldMs[i], Math.round(rel() - heldSince[i])); heldSince[i] = null; }
                if (pending[i]) { if (rel() - pending[i].sendMs >= V.BOUNDS.flipMs) rec.flips.push({ side: i, fracReachedMs: null }); pending[i] = null; }   // a press released before 250 ms is not counted
            });
        };
        for (;;) {
            poll();
            const now = rel();
            if (h.exited) { rec.ended = "vpx exited"; break; }
            if ((clock() - T0) / 1000 >= L.hardStopS) { rec.ended = "hard stop"; break; }
            if (firstLaunchMs !== null && now - firstLaunchMs >= PLAY.maxPlayMs && book.phase === "lane") { rec.ended = "play time"; break; }
            if (done() && book.phase === "lane") { rec.ended = "balls"; break; }
            while (queue.length) {
                const { tMs, r } = queue.shift();
                if (r.kind === "drain") {
                    const fin = book.onDrain(r.t);
                    if (fin) { rec.balls.push({ i: ballIndex, player: playerName, ...fin }); ballIndex++; }
                    book = new V.BallBook(); player = null; playerName = null; inputs.reset(); coil = new V.CoilRule();
                    continue;
                }
                if (r.kind !== "rec") continue;
                rec.recs++;
                if (r.balls.length > 1) rec.multiBallRecs++;
                if (!r.balls.length) rec.emptyRecs++;
                if (lastRecT !== null && tMs - rec.startup.unpauseMs <= V.BOUNDS.tickWindowS * 1000 && tMs >= rec.startup.unpauseMs) rec.tickGapsMs.push(Math.round((r.t - lastRecT) * 1e6) / 1e3);
                lastRecT = r.t;
                const st = book.onRec(r);
                if (st.started) { playerName = V.playerOf(ballIndex); player = V.playerFn(playerName, brain.act); rec.launches.push({ left: true, presses: book.presses.length, afterPressMs: book.presses.length ? Math.round(tMs - book.presses[book.presses.length - 1]) : null }); inputs.reset(); }   // the lane's motion is not the ball in play
                const inp = inputs.push(r);
                if (inp.vpxVelRatio !== null && inp.vpxVelRatio !== undefined && rec.ratios.length < 2000) rec.ratios.push(Math.round(inp.vpxVelRatio * 1e4) / 1e4);
                for (const i of [0, 1]) if (pending[i]) { const u = V.flipFraction(i === 0 ? "left" : "right", i === 0 ? r.la : r.ra); if (u >= V.BOUNDS.flipFrac) { rec.flips.push({ side: i, fracReachedMs: tMs - pending[i].sendMs }); pending[i] = null; } }
                let want = [false, false];
                if (book.phase === "play" && player && inp.obs) want = player(inp.obs, inp.sim);
                const out = coil.step(want, r.t);
                if (lastDecMs !== null && rec.decisionGapsMs.length < 5000) rec.decisionGapsMs.push(Math.round((tMs - lastDecMs) * 10) / 10);
                lastDecMs = tMs;
                setHeld(out);
            }
            if (launchUpAt === null && book.stuck(now)) { rec.stuck = true; rec.launches.push({ left: false, presses: book.presses.length, sinceLastPressMs: Math.round(now - book.presses[book.presses.length - 1]) }); rec.ended = "stuck in the lane"; break; }
            if (launchUpAt === null && book.wantLaunch(now)) { send("press", "LaunchBall", true); book.pressed(now); launchUpAt = now + V.LAUNCH.holdMs; if (firstLaunchMs === null) firstLaunchMs = now; }
            if (launchUpAt !== null && now >= launchUpAt) { send("press", "LaunchBall", false); launchUpAt = null; }
            if (now - lastSend >= L.keepAliveMs) send("keepalive", null, false);
            await sleep(L.pollMs);
        }
        setHeld([false, false]);
        if (launchUpAt !== null) { send("press", "LaunchBall", false); launchUpAt = null; }   // never leave LaunchBall held as the loop stops
    } finally {
        if (sock) try { sock.close(); } catch (e) { /* closed */ }
        await stop();
        rec.processGone = !h.child || h.exited;
    }
    rec.ratioMedian = V.median(rec.ratios);
    return finish();
}

/** The report's lines. */
export function formatReport(rec) {
    const out = [`${TAG} ${rec.exe || "no VPX"}${rec.version ? ` (${String(rec.version.text).split(/\r?\n/)[0]})` : ""}; ended: ${rec.ended}; ${rec.jobSeconds.toFixed(1)} s`];
    out.push(`${TAG} balls: ${V.PLAYERS.map((p) => { const s = rec.balls.filter((b) => b.player === p).map((b) => b.inPlayS); return `${p} ${s.length} (median ${s.length ? V.median(s).toFixed(2) : "-"} s)`; }).join(", ")}`);
    out.push(`${TAG} records ${rec.recs} (${rec.multiBallRecs} with more than one ball, ${rec.emptyRecs} with none); datagrams ${rec.sent.total}, acknowledged ${rec.sent.acked}; VPX speed / our speed ratio median ${Number.isFinite(rec.ratioMedian) ? rec.ratioMedian.toFixed(3) : "-"}`);
    for (const r of rec.rows) out.push(`  ${r.id.padEnd(3)} ${String(r.status).padEnd(8)} ${r.read}   (forecast ${typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast})`);
    out.push(`${TAG} ${rec.words}`);
    for (const n of rec.notes) out.push(`${TAG} note: ${n}`);
    return out;
}

export async function main(argv, io = {}) {
    const cli = parseOrExit("vpxLoop", LOOP_SPEC, argv);
    const port = cli.values["--port"] ?? P.DEFAULT_PORT;
    const rec = await runLoop({ vpxDir: cli.values["--vpx-dir"] || defaultVpxDir(), port, work: cli.values["--work"] || null, kit: io.kit });
    const out = cli.values["--out"];
    if (out) fs.writeFileSync(out, JSON.stringify(rec, null, 1));
    if (cli.flags.has("--json")) console.log(JSON.stringify(rec));
    else for (const l of formatReport(rec)) console.log(l);
    return rec;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main(process.argv.slice(2)).then((rec) => process.exit(rec.rows.find((r) => r.id === "Q0").status === "HELD" ? 0 : 1)).catch((e) => { console.error(`${TAG} ${e.stack || e.message}`); process.exit(1); });
