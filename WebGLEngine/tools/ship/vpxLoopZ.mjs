#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopZ.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND Z, the same brain against the script on VPX with flippers that are told everything every time
// (brain/VPX_LOOP_Z_WIP.md, registered at 49f34b599, amended at 8768d3cf2, before this code).
//
//   node tools/ship/vpxLoopZ.mjs [--vpx-dir <dir>] [--port <n>] [--work <dir>] [--out <file.json>] [--json]
//
// Round W's command (tools/ship/vpxLoopW.mjs, copied; it is not edited) with what Round Z's section 1 changes, and nothing else:
//   * the mended link: every datagram is the whole state (both flippers and LaunchBall), one a decision, sent again after 100 ms with nothing to say;
//   * the link test after stage F: 20 pairs the old way (one datagram a flipper, the left first, nothing in between), 20 the new; if the new way loses anything, or the test cannot be run, no ball is played;
//   * UNASKED: every record of a ball in play is set against what the loop wanted; every change of what it wants is kept (`wants`);
//   * a ball's seconds to its first rescue (`cutS`) beside its seconds as booked; the ball an escape belongs to;
//   * the rows Z0 to ZT and the words; Round W's own rows are worked out as well and described (`rowsW`).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import dgram from "node:dgram";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/vpxProbe.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as R from "../../brain/vpxLoopR.mjs";
import * as S from "../../brain/vpxLoopS.mjs";
import { TraceT } from "../../brain/vpxLoopT.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import * as Z from "../../brain/vpxLoopZ.mjs";
import { findVpx, findTable, readNewLines, defaultVpxDir } from "./vpxProbe.mjs";
import { loadX } from "./vpxLoopV.mjs";
import { LIMITS_W, putBehind } from "./vpxLoopW.mjs";

const TAG = "[vpxLoopZ]";
export const LOOP_Z_SPEC = Object.freeze({ values: { "--vpx-dir": "path", "--port": "number", "--work": "path", "--out": "path" }, flags: ["--json"] });
/** Round W's limits; the keep-alive is the link's own 100 ms (LINK_Z.repeatMs). */
export const LIMITS_Z = Object.freeze({ ...LIMITS_W, keepAliveMs: Z.LINK_Z.repeatMs });

/** The whole loop. o: { vpxDir, port, work }; o.kit (gates only): { exe, exePrefix, tableSrc, env, limits, play, brain, pairs, putBehind }. -> the record. */
export async function runLoopZ(o) {
    const kit = o.kit || {};
    const L = { ...LIMITS_Z, ...(kit.limits || {}) };
    const PLAY = { ...V.PLAY, ...(kit.play || {}) };
    const clock = () => performance.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const T0 = clock();
    const rec = {
        schema: 1, registration: Z.REGISTRATION_Z, platform: process.platform, node: process.version, port: o.port, shortened: !!kit.play || kit.pairs !== undefined, play: PLAY,
        found: false, exe: null, version: null, hook: null, attempt: null, aliveAt15s: false,
        startup: { startupDoneMs: null, unpauseMs: null }, tickGapsMs: [], flips: [], launches: [], balls: [], stageF: [], stageFNote: null, trace: [], holdMsScript: [0, 0], ends: { drain: 0, limit: 0, still: 0, unlaned: 0 }, backs: 0, ratios: [], decisionGapsMs: [],
        sent: { total: 0, changes: 0, repeats: 0, oldWay: 0, acked: 0 }, recs: 0, multiBallRecs: 0, emptyRecs: 0, stuck: false, ended: null, notes: [], gameLines: [], maxHeldMs: [0, 0], processGone: null, stalled: false, x: null, escapes: [], measuresU: null, referenceU6: null,
        pulses: [], multiDrains: [], drains: [], pulseSends: 0, asks: [], kicks: [], measures: null, reference: null, samplesDropped: 0,
        channel: null, kickErrs: [], behind: null, rescues: null, stillS: null, lastT: null,
        link: null, unasked: [], watchedS: 0, upShare: null, wants: [], shortPresses: [0, 0], rowsW: null,
    };
    const note = (s) => rec.notes.push(String(s).slice(0, 300));
    const finish = () => { rec.jobSeconds = (clock() - T0) / 1000; rec.rowsW = W.scoreRowsW(rec); rec.rows = Z.scoreRowsZ(rec); rec.words = Z.wordsZ(rec.rows, rec); return rec; };

    let brain;
    try { brain = kit.brain || loadX(); rec.x = { seed: brain.seed ?? null, weightsHash: brain.weightsHash }; } catch (e) { note(e.message); rec.ended = "no brain"; return finish(); }

    // ---- find VPX, ask its version
    const exeInfo = kit.exe ? { exe: kit.exe, rel: path.basename(kit.exe) } : findVpx(o.vpxDir);
    if (!exeInfo) { note(`no VPX executable under ${o.vpxDir}`); rec.ended = "no vpx"; return finish(); }
    rec.found = true; rec.exe = exeInfo.rel;
    const prefix = kit.exePrefix || [], baseDir = kit.exe ? path.dirname(kit.exe) : path.dirname(exeInfo.exe), env = { ...process.env, ...(kit.env || {}) };
    const v = spawnSync(exeInfo.exe, [...prefix, "-v"], { timeout: L.versionTimeoutMs, encoding: "utf8", cwd: baseDir, env, windowsHide: true });
    rec.version = { exit: v.status, text: String((v.stdout || "") + (v.stderr || "")).trim().slice(0, 300) };

    // ---- the work folder, the table, our script, the ini
    const work = o.work || fs.mkdtempSync(path.join(os.tmpdir(), "swek-vpx-loop-"));
    const prefDir = path.join(work, "pref"), tableDir = path.join(work, "table"), ourFile = path.join(work, "swek-loop.log"), askBase = ourFile + ".kick", iniFile = path.join(work, "loop.ini");
    for (const d of [prefDir, tableDir]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(iniFile, P.iniText({ port: o.port, setupDone: true }));
    fs.writeFileSync(ourFile, "");
    const dropAsks = () => { try { for (const f of fs.readdirSync(work)) if (f.startsWith("swek-loop.log.kick.")) fs.rmSync(path.join(work, f), { force: true }); } catch (e) { note(`ask files: ${e.message}`); } };   // the loop's own files, before the first ask and at the end
    dropAsks();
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
        const patched = W.patchLoopScriptW(text, { logFile: ourFile, askBase });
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
    // the moment the game is awake: ask 0 (the channel test), and the windows behind (now and once more 5 s later)
    const writeAsk = (n, text) => { try { fs.writeFileSync(W.askFileOf(askBase, n), text + "\r\n"); return true; } catch (e) { note(`ask ${n}: ${e.message}`); return false; } };
    const helpers = []; let againTimer = null;
    const behindNow = () => {
        if (!h.child || h.exited) return;
        const x = { atMs: Math.round(rel()), doneMs: null, read: null, code: null, err: "", ms: null }; const bh = rec.behind; bh.tries.push(x);
        helpers.push((kit.putBehind || putBehind)(h.child.pid, L.helperMs).then((r) => { Object.assign(x, r, { doneMs: Math.round(rel()) }); if (bh.sinceMs === null && W.wasPutBehind(r.read)) bh.sinceMs = rel(); }));
    };
    const onAwake = () => {
        rec.channel = { sentMs: rel(), answeredMs: null, t: null }; writeAsk(0, "ask 0");
        if (process.platform !== "win32" && !kit.putBehind) return;
        rec.behind = { tries: [], sinceMs: null, medianGapMs: null, playS: null };
        behindNow(); againTimer = setTimeout(behindNow, W.BEHIND.againMs);
    };
    const poll = () => {
        for (const [key, file] of [["vpx", path.join(prefDir, "vpinball.log")], ["ours", ourFile]]) {
            for (const line of readNewLines(file, states[key])) {
                const at = line.indexOf(P.MARKER);
                if (at < 0) {
                    const kind = P.gameLineKind(line);
                    if (kind) { rec.gameLines.push({ tMs: rel(), kind, text: line.slice(0, 160) }); if (kind === "startup" && rec.startup.startupDoneMs === null) rec.startup.startupDoneMs = rel(); if (kind === "unpausing" && rec.startup.startupDoneMs !== null && rec.startup.unpauseMs === null) { rec.startup.unpauseMs = rel(); onAwake(); } }
                    continue;
                }
                const k = line.slice(at).replace(/'\s*$/, "");
                if (seen.has(k)) continue;
                seen.add(k);
                if (seen.size > 20000) seen.clear();   // a line repeats only within a moment (it reaches both logs); the set need not keep the whole job
                const r = W.lineRecordW(k);
                if (r && r.kind === "kick" && r.n === 0) { if (rec.channel && rec.channel.answeredMs === null) { rec.channel.answeredMs = rel(); rec.channel.t = r.t; } continue; }   // the channel test's answer: no kick
                if (r && r.kind === "kickerr") { if (rec.kickErrs.length < 50) rec.kickErrs.push(r); continue; }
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
            if (againTimer) { clearTimeout(againTimer); againTimer = null; }
            rec.startup = { startupDoneMs: null, unpauseMs: null }; rec.channel = null; rec.behind = null; dropAsks();   // a second program is a second start: its own awakening, its own channel test
            if (!start("vpx")) { rec.ended = "prepare: " + rec.attempt.why; return finish(); }
            await waitFor(() => false, L.aliveMs);
            rec.aliveAt15s = !h.exited;
        }
        if (h.exited) { rec.ended = "vpx exited"; return finish(); }
        // VPX's own unpause after its startup, within the registered 30 s of the start (counted from the spawn)
        await waitFor(() => rec.startup.unpauseMs !== null, Math.max(0, V.BOUNDS.unpauseS * 1000 - rel()));
        if (rec.startup.unpauseMs === null) { rec.ended = "no unpause within 30 s"; return finish(); }

        // ---- the channel test: ask 0 was written as the game awoke; its 10 s run from there
        await waitFor(() => rec.channel.answeredMs !== null, Math.max(0, rec.channel.sentMs + W.KICK_W.channelMs - rel()));
        const deaf = rec.channel.answeredMs === null || rec.channel.answeredMs - rec.channel.sentMs > W.KICK_W.channelMs;

        // ---- the link
        sock = dgram.createSocket("udp4");
        sock.on("message", () => { rec.sent.acked++; });
        sock.on("error", (e) => note(`socket: ${e.message}`));
        await new Promise((res) => sock.bind(0, "127.0.0.1", res));
        let seq = 0, lastSend = 0;
        const wire = (bytes, kind) => { sock.send(Buffer.from(bytes), o.port, "127.0.0.1"); lastSend = rel(); rec.sent.total++; rec.sent[kind]++; };
        let held = [false, false], launching = false, oldWay = false;   // what the loop wants now; oldWay: the link test's old pairs, during which nothing but they is sent
        /** THE MENDED LINK: the whole state, whatever changed. */
        const sendState = (kind) => { seq += 1; wire(Z.wholeMsg(seq, [held[0], held[1], launching]), kind); };
        const sendOld = (action, down) => { seq += 1; wire(P.actionMsg(seq, action, down), "oldWay"); };
        const repeat = () => { if (!oldWay && rel() - lastSend >= L.keepAliveMs) sendState("repeats"); };

        // ---- play (Round R: brain/VPX_LOOP_R_WIP.md section 1; the pulse and the multiball: brain/VPX_LOOP_S_WIP.md section 1)
        let ballIndex = 0, book = new S.BallBookS(), pulse = new W.DeadSpotRuleW(), kick = new W.KickRuleW(), coil = new V.CoilRule(), inputs = new V.InputBuilder(), hold = new R.HoldMeter(), trace = new TraceT(), sampler = new VV.VpxSamplerV();
        const behindGaps = []; let behindT0 = null;   // the record gaps once the windows are behind
        const playing = () => (player ? playerName : null), where = (r) => r.balls.map((b) => [Math.round(b.x), Math.round(b.y)]);
        let player = null, playerName = null, launchUpAt = null, firstLaunchMs = null, lastRecT = null, lastDecMs = null, lastEventT = null;
        const pending = [null, null];   // a flipper press in play waiting to read 0.9: { sendMs }
        const heldSince = [null, null];
        const counted = () => Object.fromEntries(VV.PLAYERS_V.map((p) => [p, rec.balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit")).length]));
        const done = () => { const c = counted(); return VV.PLAYERS_V.every((p) => c[p] >= PLAY.perPlayer); };
        const sides = ["LeftFlipper", "RightFlipper"], watch = new Z.UnaskedWatch(), cut = new Z.CutClock();
        const rescued = (by) => { if (playing() && book.playing) cut.rescued(book.playS, by); };
        let inPlayPresses = true;   // false during stage F: its presses are read by stage F, not counted as presses in play
        let pulseUntil = null, lastOut = [false, false], lastRecBalls = null, escape = null;   // escape: { atMs, side } while the escape's presses run   // a pulse's end on the loop's clock (ms), and the coil rule's last output, which the loop goes back to when the pulse ends
        const setHeld = (want) => {
            if (want[0] === held[0] && want[1] === held[1]) return;
            const was = held;
            held = [want[0], want[1]];
            sendState("changes");   // one datagram for the whole change
            if (rec.wants.length < 300000) rec.wants.push([lastRecT, held[0] ? 1 : 0, held[1] ? 1 : 0]);
            held.forEach((w, i) => {
                if (w === was[i]) return;
                watch.mark(i, lastRecT);   // wanted up to now (a release), or from now (a press)
                if (w) { if (inPlayPresses && pulseUntil === null && escape === null) pending[i] = { sendMs: rel() }; heldSince[i] = rel(); return; }
                if (heldSince[i] !== null) { const ms = rel() - heldSince[i]; rec.maxHeldMs[i] = Math.max(rec.maxHeldMs[i], Math.round(ms)); if (ms < 10) rec.shortPresses[i]++; heldSince[i] = null; }
                if (pending[i]) { if (rel() - pending[i].sendMs >= R.ROWS.rmHeldMs) rec.flips.push({ side: i, fracReachedMs: null, sendMs: Math.round(pending[i].sendMs) }); pending[i] = null; }   // a press released before 250 ms is not counted
            });
        };
        const escapeWant = () => { const h = VV.escapeHeldAt(rel() - escape.atMs); return escape.side === 0 ? [!!h, false] : [false, !!h]; };
        const bookBall = (bk, t, at = null) => {
            rec.ends[bk.end] = (rec.ends[bk.end] || 0) + 1;
            lastEventT = t;
            if (bk.end === "unlaned") { rec.balls.push({ i: null, player: null, ...bk }); return; }
            rec.balls.push({ i: ballIndex, player: playerName, ...bk, at, ...cut.of(bk.inPlayS) }); ballIndex++;
            player = null;   // NONE plays an ended ball until it drains
        };
        // one record: the book, the trace, the player's want through the coil rule
        const take = (tMs, r, allowPlay) => {
            if (r.kind === "kick") { kick.onKick(r).player = playing(); rescued("kick"); return; }   // our script called the table's Gate_Hit, once for this number
            if (r.kind === "drain") {
                const d = book.onDrainN(r.t, r.n);
                if (rec.drains.length < 5000) rec.drains.push({ t: r.t, n: r.n, ballsBefore: lastRecBalls, multi: d.multi, booked: !!d.booked });   // the drain's n beside the balls in the record before it
                if (d.multi) { rec.multiDrains.push({ t: r.t, n: r.n, state: book.state }); lastEventT = r.t; return; }   // a drain inside a multiball: the ball plays on
                if (d.booked) bookBall(d.booked, r.t); else lastEventT = r.t;
                rec.backs += book.backs;
                book = new S.BallBookS();
                return;
            }
            if (r.kind !== "rec") return;
            rec.recs++;
            lastRecBalls = r.balls.length;
            if (r.balls.length > 1) rec.multiBallRecs++;
            if (!r.balls.length) rec.emptyRecs++;
            if (lastRecT !== null && tMs - rec.startup.unpauseMs <= V.BOUNDS.tickWindowS * 1000 && tMs >= rec.startup.unpauseMs) rec.tickGapsMs.push(Math.round((r.t - lastRecT) * 1e6) / 1e3);
            if (rec.behind && rec.behind.sinceMs !== null && tMs >= rec.behind.sinceMs) { if (behindT0 === null) behindT0 = r.t; else behindGaps.push((r.t - lastRecT) * 1000); }
            lastRecT = r.t; rec.lastT = r.t;
            if (lastEventT === null) lastEventT = r.t;
            const st = book.onRec(r);
            watch.step(r, held, book.playing && player ? playerName : null, ballIndex);   // before the loop acts on this record: held is what it wanted up to here
            trace.push(r, st.state);
            if (st.started) sampler.newBall();
            if (st.launchEpisode) rec.launches.push({ kind: st.launchEpisode.kind, left: true, presses: st.launchEpisode.presses, afterPressMs: st.launchEpisode.lastPressMs !== null ? Math.round(tMs - st.launchEpisode.lastPressMs) : null });
            if (st.started) { playerName = VV.playerOfV(ballIndex); player = VV.playerFnV(playerName, brain.act); inputs.reset(); }
            sampler.push(r, book.playing && player ? playerName : null);   // the lowest ball as a sample, with its player, for the measures
            if (st.ended) { const lb = V.lowestBall(r.balls); bookBall(st.ended, r.t, lb ? [Math.round(lb.x), Math.round(lb.y)] : null); }
            const inp = inputs.push(r);
            if (inp.vpxVelRatio !== null && inp.vpxVelRatio !== undefined && rec.ratios.length < 2000) rec.ratios.push(Math.round(inp.vpxVelRatio * 1e4) / 1e4);
            for (const i of [0, 1]) if (pending[i]) { const u = V.flipFraction(i === 0 ? "left" : "right", i === 0 ? r.la : r.ra); if (u >= V.BOUNDS.flipFrac) { rec.flips.push({ side: i, fracReachedMs: tMs - pending[i].sendMs, sendMs: Math.round(pending[i].sendMs) }); pending[i] = null; } }
            if (!allowPlay) return;
            let want = [false, false];
            if (book.playing && player && inp.obs) want = player(inp.obs, inp.sim);
            const out = coil.step(want, r.t);
            hold.step(r.t, out);
            lastOut = out;
            const dz = pulse.step(r, book.state);
            if (dz) { dz.sentMs = Math.round(rel()); dz.balls = where(r); dz.player = playing(); dz.ball = ballIndex; rescued(dz.kind); }
            if (dz && dz.kind === "pulse") { pulseUntil = tMs + S.PULSE.pressMs; rec.pulseSends++; setHeld([true, true]); }
            if (dz && dz.kind === "escape") { pulseUntil = null; escape = { atMs: rel(), side: dz.side, le: dz }; setHeld(escapeWant()); }
            const ask = kick.step(r);
            if (ask) { ask.sentMs = Math.round(rel()); ask.player = playing(); ask.written = writeAsk(ask.n, `ask ${ask.n} t=${r.t}`); }
            if (lastDecMs !== null && rec.decisionGapsMs.length < 5000) rec.decisionGapsMs.push(Math.round((tMs - lastDecMs) * 10) / 10);
            lastDecMs = tMs;
            setHeld(escape !== null ? escapeWant() : pulseUntil !== null ? [true, true] : out);
        };

        if (deaf) { while (queue.length) { const { tMs, r } = queue.shift(); take(tMs, r, false); } rec.ended = W.DEAF; }   // no ball is played on a table our script cannot free; the records so far are read, for W0

        // ---- stage F: the first ball quiet in the lane, then five presses a flipper, each read against its angle; its time is not play
        if (!rec.ended) {
            const fStart = rel();
            let ready = false;
            while (!ready) {
                poll();
                while (queue.length) { const { tMs, r } = queue.shift(); take(tMs, r, false); }
                if (h.exited) break;
                ready = book.state === "lane" && book.quietSince !== null && book.lastT - book.quietSince >= V.LAUNCH.quietS;
                if (!ready && rel() - fStart >= L.stageFWaitMs) break;
                repeat();
                await sleep(L.pollMs);
            }
            if (!ready) rec.stageFNote = `stage F not run: no ball lay quiet in the lane within ${L.stageFWaitMs} ms (book ${book.state})`;
            else {
                inPlayPresses = false;
                const plan = R.stageFPlan(), t0 = rel(), seen = plan.map(() => []), sendAt = [];
                const pump = async (untilMs, idx) => {   // read and keep alive until the stage's own clock reaches untilMs; records go to press idx (or none, before the first)
                    while (rel() - t0 < untilMs && !h.exited) {
                        poll();
                        while (queue.length) { const it = queue.shift(); take(it.tMs, it.r, false); if (idx >= 0 && it.r.kind === "rec") seen[idx].push({ tMs: it.tMs, la: it.r.la, ra: it.r.ra }); }
                        repeat();
                        await sleep(L.pollMs);
                    }
                };
                const step = R.STAGE_F.pressMs + R.STAGE_F.releaseMs;
                for (let i = 0; i < plan.length && !h.exited; i++) {
                    await pump(plan[i].downAtMs, i - 1);
                    setHeld(plan[i].side === "left" ? [true, false] : [false, true]); sendAt[i] = rel();
                    await pump(plan[i].upAtMs, i);
                    setHeld([false, false]);
                    await pump(plan[i].downAtMs + step, i);
                }
                setHeld([false, false]);
                rec.stageF = plan.map((p, i) => (sendAt[i] === undefined ? { side: p.side, maxFrac: 0, reachedMs: null, sent: false } : R.readPress(p.side, sendAt[i], seen[i])));
                inPlayPresses = true;
                rec.maxHeldMs = [0, 0];
            }
            if (R.flippersDead(rec.stageF)) { rec.ended = "the flippers did not answer"; }
            // ---- the link test: the ball still waits in the lane; the old way first, then the new
            if (ready && !rec.ended) {
                inPlayPresses = false;
                rec.link = { old: [], mended: [], pairs: kit.pairs ?? Z.LINK_Z.pairs, between: 0 };   // between: datagrams sent during the old pairs that were not theirs (must stay 0)
                const listen = async (untilMs, into) => { while (rel() < untilMs && !h.exited) { poll(); while (queue.length) { const it = queue.shift(); take(it.tMs, it.r, false); if (it.r.kind === "rec") into.push({ tMs: it.tMs, la: it.r.la, ra: it.r.ra }); } repeat(); await sleep(L.pollMs); } };
                for (const way of ["old", "mended"]) for (let i = 0; i < rec.link.pairs && !h.exited; i++) {
                    const recs = [], both = (down) => { if (way === "old") sides.forEach((s) => sendOld(s, down)); else setHeld([down, down]); };
                    oldWay = way === "old";
                    const others = () => rec.sent.changes + rec.sent.repeats, before = others();
                    const downMs = rel(); both(true); await listen(downMs + Z.LINK_Z.pressMs, recs);
                    const upMs = rel(); both(false); await listen(upMs + Z.LINK_Z.releaseMs, recs);
                    if (way === "old") rec.link.between += others() - before;
                    if (oldWay) { oldWay = false; sendState("repeats"); await listen(rel() + Z.LINK_Z.settleMs, []); }   // nothing stuck is carried on
                    rec.link[way].push(Z.readPairZ(recs, downMs, upMs));
                }
                oldWay = false; inPlayPresses = true; rec.maxHeldMs = [0, 0]; rec.shortPresses = [0, 0];
            }
            if (!rec.ended) rec.ended = Z.linkVerdict(rec.link, rec.link ? rec.link.pairs : undefined);   // null: a ball may be played
            if (book.state === "lane") book.quietSince = null;   // the presses' time is not counted as the launch's quiet
        }

        // ---- the play
        lastEventT = lastRecT;
        while (!rec.ended) {
            poll();
            const now = rel();
            if (h.exited) { rec.ended = "vpx exited"; break; }
            if ((clock() - T0) / 1000 >= L.hardStopS) { rec.ended = "hard stop"; break; }
            const quietBook = book.state !== "play";
            if (firstLaunchMs !== null && now - firstLaunchMs >= PLAY.maxPlayMs && quietBook) { rec.ended = "play time"; break; }
            if (done() && quietBook) { rec.ended = "balls"; break; }
            if (lastEventT !== null && lastRecT !== null && lastRecT - lastEventT >= R.RULES.stallS) { rec.stalled = true; rec.ended = "stalled"; break; }
            while (queue.length) { const { tMs, r } = queue.shift(); take(tMs, r, true); }
            if (launchUpAt === null && book.stuck(now)) { rec.stuck = true; rec.launches.push({ kind: book.state === "lane" ? "first" : "back", left: false, presses: book.presses.length, sinceLastPressMs: Math.round(now - book.presses[book.presses.length - 1]) }); rec.ended = "stuck in the lane"; break; }
            if (launchUpAt === null && book.wantLaunch(now)) { launching = true; sendState("changes"); book.pressed(now); launchUpAt = now + V.LAUNCH.holdMs; if (firstLaunchMs === null) firstLaunchMs = now; }
            if (launchUpAt !== null && now >= launchUpAt) { launching = false; sendState("changes"); launchUpAt = null; }
            if (pulseUntil !== null && now >= pulseUntil) { pulseUntil = null; setHeld(lastOut); }
            if (escape !== null) { if (now - escape.atMs >= VV.ESCAPE_MS) { escape.le.endedMs = Math.round(now); escape = null; setHeld(lastOut); } else setHeld(escapeWant()); }   // the escape's own presses, then back to the coil rule   // the pulse's 200 ms are up: back to what the coil rule last said
            repeat();
            await sleep(L.pollMs);
        }
        rec.holdMsScript = hold.max;
        rec.trace = trace.points;
        rec.unasked = watch.finish(); rec.watchedS = watch.watchedS; rec.upShare = watch.shares();
        rec.pulses = pulse.pulses; rec.escapes = pulse.escapes;
        rec.asks = kick.asks; rec.kicks = kick.kicks;
        if (rec.behind && behindT0 !== null) { rec.behind.playS = lastRecT - behindT0; rec.behind.medianGapMs = V.median(behindGaps); rec.behind.gaps = behindGaps.length; }
        rec.rescues = W.rescuesOf(rec); rec.stillS = W.stillSecondsOf(sampler.samples);
        rec.samplesDropped = sampler.dropped; rec.sampleNewBalls = sampler.newBalls;
        rec.samplesByPlayer = sampler.samples.reduce((m, x) => { const k = x.p === null ? "none" : x.p; m[k] = (m[k] || 0) + 1; return m; }, {});   // each sample's player (null between balls)
        rec.measures = W.measureW(sampler.samples, U.vpxPivots);    // VPX's side of the yardstick, gravity from moving windows
        rec.reference = W.referenceMeasuresW();                    // VX's: SCRIPTED on VX audit tables 501 to 512
        rec.measuresU = U.measure(sampler.samples, U.vpxPivots);    // Round U's four measures, described, against round 6's tables too
        rec.referenceU6 = U.referenceMeasures();
        pulseUntil = null; escape = null;
        setHeld([false, false]); sendState("repeats");   // the last word: both flippers down
        if (launchUpAt !== null) { launching = false; sendState("changes"); launchUpAt = null; }   // never leave LaunchBall held as the loop stops
        rec.ackedBeforeWait = rec.sent.acked;
        for (const until = rel() + 500; rec.sent.acked < rec.sent.total && rel() < until;) await sleep(5);   // the last releases' answers, before the socket closes
    } finally {
        if (sock) try { sock.close(); } catch (e) { /* closed */ }
        if (againTimer) clearTimeout(againTimer);
        await Promise.all(helpers);
        await stop();
        dropAsks();
        rec.processGone = !h.child || h.exited;
    }
    rec.ratioMedian = V.median(rec.ratios);
    return finish();
}


/** The report's lines. */
export function formatReportZ(rec) {
    const out = [`${TAG} ${rec.exe || "no VPX"}${rec.version ? ` (${String(rec.version.text).split(/\r?\n/)[0]})` : ""}; ended: ${rec.ended}; ${rec.jobSeconds.toFixed(1)} s`];
    const f = rec.stageF || [];
    out.push(`${TAG} stage F: ${f.length ? f.map((x) => `${x.side[0].toUpperCase()}${Number.isFinite(x.reachedMs) ? Math.round(x.reachedMs) : "-"}/${x.maxFrac.toFixed(2)}`).join(" ") : rec.stageFNote || "not run"}`);
    out.push(`${TAG} balls: ${VV.PLAYERS_V.map((p) => { const s = rec.balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit")).map((b) => b.inPlayS); return `${p} ${s.length} (median ${s.length ? V.median(s).toFixed(2) : "-"} s)`; }).join(", ")}; ends ${JSON.stringify(rec.ends)}; back in the lane ${rec.backs}`);
    out.push(`${TAG} escapes ${rec.escapes.length} (freed ${rec.escapes.filter((e) => e.freed === true).length}, not freed ${rec.escapes.filter((e) => e.freed === false).length}, not read ${rec.escapes.filter((e) => e.freed === null).length}): ${rec.escapes.map((e) => `${e.side ? "R" : "L"}@${e.x},${e.y}`).join(" ") || "none"}`);
    out.push(`${TAG} pulses ${rec.pulses.length} (freed ${rec.pulses.filter((p) => p.freed === true).length}, not freed ${rec.pulses.filter((p) => p.freed === false).length}, not read ${rec.pulses.filter((p) => p.freed === null).length}); drains inside a multiball ${rec.multiDrains.length}`);
    const freed = (l) => `freed ${l.filter((k) => k.freed === true).length}, not freed ${l.filter((k) => k.freed === false).length}, not read ${l.filter((k) => k.freed === null).length}`;
    out.push(`${TAG} the channel test: ${rec.channel ? (rec.channel.answeredMs === null ? "ask 0 not answered" : `ask 0 answered in ${Math.round(rec.channel.answeredMs - rec.channel.sentMs)} ms`) : "not reached"}; asks ${rec.asks.length}, kicks ${rec.kicks.length} (${freed(rec.kicks)}; ok=0 ${rec.kicks.filter((k) => k.ok === 0).length}); kickerr ${rec.kickErrs.map((e) => `n=${e.n} err=${e.err}`).join(", ") || "none"}`);
    out.push(`${TAG} the windows behind: ${rec.behind ? rec.behind.tries.map((x) => `at ${(x.atMs / 1000).toFixed(1)} s ${x.read ? `${x.read.moved} of ${x.read.windows} moved, front ${x.read.front}` : `failed (${x.err || "no answer"})`} in ${x.ms} ms`).join("; ") : "not asked"}${rec.behind && Number.isFinite(rec.behind.medianGapMs) ? `; median record gap after ${rec.behind.medianGapMs.toFixed(1)} ms over ${rec.behind.playS.toFixed(0)} s` : ""}`);
    if (rec.rescues) out.push(`${TAG} rescues (freed of all) while in play: ${W.PLAYERS_W.map((p) => { const x = rec.rescues[p]; return `${p} kicks ${x.kicksFreed}/${x.kicks} pulses ${x.pulsesFreed}/${x.pulses} escapes ${x.escapesFreed}/${x.escapes}`; }).join("; ")}; seconds still ${JSON.stringify(rec.stillS)}`);
    out.push(`${TAG} booked still: ${rec.balls.filter((b) => b.end === "still").map((b) => `${b.player}@${b.at ? b.at.join(",") : "?"}`).join(" ") || "none"}`);
    out.push(`${TAG} records ${rec.recs} (${rec.multiBallRecs} with more than one ball, ${rec.emptyRecs} with none); datagrams ${rec.sent.total}, acknowledged ${rec.sent.acked}; longest coil hold on the script clock ${rec.holdMsScript.join(" / ")} ms; speed ratio median ${Number.isFinite(rec.ratioMedian) ? rec.ratioMedian.toFixed(3) : "-"}; trace ${rec.trace.length} points`);
    const pct = (v) => (v ? v.map((x) => x.toFixed(2)).join("/") : "-");
    out.push(`${TAG} UNASKED: ${rec.unasked.length} in ${rec.watchedS.toFixed(0)} s of play${rec.unasked.length ? `: ${rec.unasked.slice(0, 20).map((x) => `${x.player[0]}#${x.ball} ${x.side} ${x.s.toFixed(1)} s`).join(", ")}` : ""}; share of play with a flipper UP, left/right: ${rec.upShare ? Z.PLAYERS_Z.map((p) => `${p} ${pct(rec.upShare[p])}`).join(", ") : "-"}; presses under 10 ms ${rec.shortPresses.join("/")}`);
    const cutBy = (p) => rec.balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit"));
    out.push(`${TAG} to the first rescue, median / mean s: ${Z.PLAYERS_Z.map((p) => { const v = cutBy(p).map((b) => b.cutS); return `${p} ${v.length ? `${V.median(v).toFixed(2)} / ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)}` : "-"} (${cutBy(p).filter((b) => b.rescuedBy).length} rescued)`; }).join(", ")}`);
    const mline = (x) => (x ? `gravity ${x.gravity.g} (${x.gravity.kept} moving windows, ${x.gravity.still} still; Round U's ${x.gravityU.g}); speed median ${x.speed.median}, 90th ${x.speed.p90} (${x.speed.n}); after-strike ${x.strike.median} (${x.strike.n} of ${x.strike.rises} rises); inside VX ${x.place.inside} (${x.place.n})` : "none");
    const uline = (x) => (x ? `gravity ${x.gravity.g}; speed median ${x.speed.median}, 90th ${x.speed.p90}; after-hit ${x.hit.median} (${x.hit.n}); inside ${x.place.inside}, above ${x.place.above}, right ${x.place.right}` : "none");
    out.push(`${TAG} measures VPX: ${mline(rec.measures)}`);
    out.push(`${TAG} measures VX (SCRIPTED, VX audit tables 501 to 512): ${mline(rec.reference)}`);
    out.push(`${TAG} Round U's measures, VPX: ${uline(rec.measuresU)}; round 6's tables: ${uline(rec.referenceU6)}`);
    for (const r of rec.rows) out.push(`  ${r.id.padEnd(3)} ${String(r.status).padEnd(8)} ${r.read}   (forecast ${typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast})`);
    out.push(`${TAG} ${rec.words}`);
    for (const r of rec.rowsW) if (!["W0", "WC", "WT"].includes(r.id)) out.push(`${TAG} Round W's row, not scored: ${r.id} ${r.status} ${r.read}`);
    for (const n of rec.notes) out.push(`${TAG} note: ${n}`);
    return out;
}

export async function main(argv, io = {}) {
    const cli = parseOrExit("vpxLoopZ", LOOP_Z_SPEC, argv);
    const port = cli.values["--port"] ?? P.DEFAULT_PORT;
    const rec = await runLoopZ({ vpxDir: cli.values["--vpx-dir"] || defaultVpxDir(), port, work: cli.values["--work"] || null, kit: io.kit });
    const out = cli.values["--out"];
    if (out) fs.writeFileSync(out, JSON.stringify(rec, null, 1));
    if (cli.flags.has("--json")) console.log(JSON.stringify(rec));
    else for (const l of formatReportZ(rec)) console.log(l);
    return rec;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main(process.argv.slice(2)).then((rec) => process.exit(rec.rows.find((r) => r.id === "Z0").status === "HELD" ? 0 : 1)).catch((e) => { console.error(`${TAG} ${e.stack || e.message}`); process.exit(1); });
