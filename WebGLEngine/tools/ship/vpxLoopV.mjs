#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopV.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND V, a brain trained on a VPX-shaped simulator flies on VPX (brain/VPX_LOOP_V_WIP.md, registered
// at 9e9425ea9 before this code).
//
//   node tools/ship/vpxLoopV.mjs [--vpx-dir <dir>] [--port <n>] [--work <dir>] [--out <file.json>] [--json]
//
// Round U's command (tools/ship/vpxLoopU.mjs, copied; it is not edited) with what Round V's section 1 changes, and nothing else:
//   * the players are NONE, SCRIPTED and X (round V's champion, brain/pinballXRound.jsonl, checked by its sha), in that lexical order, Round Q's permutations over them;
//   * the dead-ball pulse is Round S's, with the ESCAPE (brain/vpxLoopV.mjs DeadSpotRule): after two attempts there that did not free the ball, the nearer flipper held 1,000 ms, released
//     200 ms, then three presses of 100 ms;
//   * every sample keeps its player, and the measures are taken on VPX's samples and on VX's reference (SCRIPTED on VX audit tables 501 to 512) by brain/vpxLoopV.mjs's measureV (gravity,
//     speed, the strike, the place in VX's playfield); Round U's four measures are kept beside them, against round 6's tables as well;
//   * the rows V0 to VT and the words.
// The play -- the kick (Round U's mended check), the multiball, stage F, the start rule, the launch, the still and stall rules -- is Round U's.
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
import * as R from "../../brain/vpxLoopR.mjs";
import * as S from "../../brain/vpxLoopS.mjs";
import * as T from "../../brain/vpxLoopT.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import { FlightPolicy } from "../../brain/rl/dockPolicy.js";
import { createHash } from "node:crypto";
import { findVpx, findTable, readNewLines, defaultVpxDir } from "./vpxProbe.mjs";
import { LIMITS } from "./vpxLoop.mjs";

const TAG = "[vpxLoopV]";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const LOOP_V_SPEC = Object.freeze({ values: { "--vpx-dir": "path", "--port": "number", "--work": "path", "--out": "path" }, flags: ["--json"] });
/** How long the command waits for the first ball to lie quiet in the lane before stage F, and gives up on stage F (a limit of the command's, not a registered number). */
export const LIMITS_V = Object.freeze({ ...LIMITS, stageFWaitMs: 30000 });

/** X: the champion of brain/pinballXRound.jsonl (round 8's rule: the highest validation mean, a tie to the lower seed), checked against the seed and sha brain/vpxLoopV.mjs pins. */
export function loadX(root = ENG) {
    const lines = fs.readFileSync(path.join(root, VV.X_BRAIN.file), "utf8").trim().split("\n").map((l) => JSON.parse(l)), brains = lines.filter((r) => r && r.kind === "brain");
    let best = null; for (const b of [...brains].sort((x, y) => x.seed - y.seed)) if (!best || b.validReturn > best.validReturn) best = b;
    if (!best) throw new Error(`${TAG} no brain in ${VV.X_BRAIN.file}`);
    const h = createHash("sha256").update(Buffer.from(Float32Array.from(best.weights).buffer)).digest("hex");
    if (best.seed !== VV.X_BRAIN.seed || h !== VV.X_BRAIN.weightsHash) throw new Error(`${TAG} the champion is brain ${best.seed} (${h.slice(0, 16)}...), not the pinned brain ${VV.X_BRAIN.seed} (${String(VV.X_BRAIN.weightsHash).slice(0, 16)}...)`);
    const p = new FlightPolicy({ hidden: VV.X_BRAIN.hidden, obsDim: 6, actDim: 3 }); p.setParams(Float32Array.from(best.weights));
    return { seed: best.seed, weightsHash: h, act: (obs) => p.act(obs) };
}

/** The whole loop. o: { vpxDir, port, work }; o.kit (gates only): { exe, exePrefix, tableSrc, env, limits, play, brain, skipStageF }. -> the record. */
export async function runLoopV(o) {
    const kit = o.kit || {};
    const L = { ...LIMITS_V, ...(kit.limits || {}) };
    const PLAY = { ...V.PLAY, ...(kit.play || {}) };
    const clock = () => performance.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const T0 = clock();
    const rec = {
        schema: 1, registration: VV.REGISTRATION_V, platform: process.platform, node: process.version, port: o.port, shortened: !!kit.play, play: PLAY,
        found: false, exe: null, version: null, hook: null, attempt: null, aliveAt15s: false,
        startup: { startupDoneMs: null, unpauseMs: null }, tickGapsMs: [], flips: [], launches: [], balls: [], stageF: [], stageFNote: null, trace: [], holdMsScript: [0, 0], ends: { drain: 0, limit: 0, still: 0, unlaned: 0 }, backs: 0, ratios: [], decisionGapsMs: [],
        sent: { total: 0, flips: 0, launches: 0, keepalives: 0, acked: 0 }, recs: 0, multiBallRecs: 0, emptyRecs: 0, stuck: false, ended: null, notes: [], gameLines: [], maxHeldMs: [0, 0], processGone: null, stalled: false, x: null, escapes: [], measuresU: null, referenceU6: null,
        pulses: [], multiDrains: [], drains: [], pulseSends: 0, asks: [], kicks: [], measures: null, reference: null, samplesDropped: 0,
    };
    const note = (s) => rec.notes.push(String(s).slice(0, 300));
    const finish = () => { rec.jobSeconds = (clock() - T0) / 1000; rec.rows = VV.scoreRowsV(rec); rec.words = VV.wordsV(rec.rows, rec); return rec; };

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
    const prefDir = path.join(work, "pref"), tableDir = path.join(work, "table"), ourFile = path.join(work, "swek-loop.log"), askFile = ourFile + ".kick", iniFile = path.join(work, "loop.ini");
    for (const d of [prefDir, tableDir]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(iniFile, P.iniText({ port: o.port, setupDone: true }));
    fs.writeFileSync(ourFile, "");
    fs.rmSync(askFile, { force: true });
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
        const patched = U.patchLoopScriptU(text, { logFile: ourFile, askFile });   // Round U's script, unchanged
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
                const r = U.lineRecordU(k);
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

        // ---- play (Round R: brain/VPX_LOOP_R_WIP.md section 1; the pulse and the multiball: brain/VPX_LOOP_S_WIP.md section 1)
        let ballIndex = 0, book = new S.BallBookS(), pulse = new VV.DeadSpotRule(), kick = new T.KickRule(), coil = new V.CoilRule(), inputs = new V.InputBuilder(), hold = new R.HoldMeter(), trace = new T.TraceT(), sampler = new VV.VpxSamplerV();
        let askDelete = null;
        let player = null, playerName = null, held = [false, false], launchUpAt = null, firstLaunchMs = null, lastRecT = null, lastDecMs = null, lastEventT = null;
        const pending = [null, null];   // a flipper press in play waiting to read 0.9: { sendMs }
        const heldSince = [null, null];
        const counted = () => Object.fromEntries(VV.PLAYERS_V.map((p) => [p, rec.balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit")).length]));
        const done = () => { const c = counted(); return VV.PLAYERS_V.every((p) => c[p] >= PLAY.perPlayer); };
        const sides = ["LeftFlipper", "RightFlipper"];
        let inPlayPresses = true;   // false during stage F: its presses are read by stage F, not counted as presses in play
        let pulseUntil = null, lastOut = [false, false], lastRecBalls = null, escape = null;   // escape: { atMs, side } while the escape's presses run   // a pulse's end on the loop's clock (ms), and the coil rule's last output, which the loop goes back to when the pulse ends
        const setHeld = (want) => {
            want.forEach((w, i) => {
                if (w === held[i]) return;
                send("press", sides[i], w);
                held[i] = w;
                if (w) { if (inPlayPresses && pulseUntil === null && escape === null) pending[i] = { sendMs: rel() }; heldSince[i] = rel(); return; }
                if (heldSince[i] !== null) { rec.maxHeldMs[i] = Math.max(rec.maxHeldMs[i], Math.round(rel() - heldSince[i])); heldSince[i] = null; }
                if (pending[i]) { if (rel() - pending[i].sendMs >= R.ROWS.rmHeldMs) rec.flips.push({ side: i, fracReachedMs: null, sendMs: Math.round(pending[i].sendMs) }); pending[i] = null; }   // a press released before 250 ms is not counted
            });
        };
        const escapeWant = () => { const h = VV.escapeHeldAt(rel() - escape.atMs); return escape.side === 0 ? [!!h, false] : [false, !!h]; };
        const bookBall = (bk, t) => {
            rec.ends[bk.end] = (rec.ends[bk.end] || 0) + 1;
            lastEventT = t;
            if (bk.end === "unlaned") { rec.balls.push({ i: null, player: null, ...bk }); return; }
            rec.balls.push({ i: ballIndex, player: playerName, ...bk }); ballIndex++;
            player = null;   // NONE plays an ended ball until it drains
        };
        // one record: the book, the trace, the player's want through the coil rule
        const take = (tMs, r, allowPlay) => {
            if (r.kind === "kick") { const kk = kick.onKick(r.t, r.ok); kk.del = r.del; return; }   // our script called the table's Gate_Hit (once per ask, by the file's stamp)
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
            lastRecT = r.t;
            if (lastEventT === null) lastEventT = r.t;
            const st = book.onRec(r);
            trace.push(r, st.state);
            if (st.started) sampler.newBall();
            if (st.launchEpisode) rec.launches.push({ kind: st.launchEpisode.kind, left: true, presses: st.launchEpisode.presses, afterPressMs: st.launchEpisode.lastPressMs !== null ? Math.round(tMs - st.launchEpisode.lastPressMs) : null });
            if (st.started) { playerName = VV.playerOfV(ballIndex); player = VV.playerFnV(playerName, brain.act); inputs.reset(); }
            sampler.push(r, book.playing && player ? playerName : null);   // the lowest ball as a sample, with its player, for the measures
            if (st.ended) bookBall(st.ended, r.t);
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
            if (dz && dz.kind === "pulse") { pulseUntil = tMs + S.PULSE.pressMs; rec.pulseSends++; const lp = pulse.pulse.pulses[pulse.pulse.pulses.length - 1]; lp.sentMs = Math.round(rel()); lp.balls = r.balls.map((b) => [Math.round(b.x), Math.round(b.y)]); setHeld([true, true]); }
            if (dz && dz.kind === "escape") { pulseUntil = null; escape = { atMs: rel(), side: dz.side }; const le = pulse.attempts[pulse.attempts.length - 1]; escape.le = le; le.sentMs = Math.round(rel()); le.balls = r.balls.map((b) => [Math.round(b.x), Math.round(b.y)]); setHeld(escapeWant()); }
            if (kick.step(r)) { try { fs.writeFileSync(askFile, `ask t=${r.t}\r\n`); kick.asks[kick.asks.length - 1].sentMs = Math.round(rel()); } catch (e) { note(`ask file: ${e.message}`); } if (askDelete) clearTimeout(askDelete); const askNow = kick.asks[kick.asks.length - 1]; askDelete = setTimeout(() => { askDelete = null; try { fs.rmSync(askFile, { force: true }); askNow.loopDeletedMs = Math.round(rel()); } catch (e) { /* the script's turn */ } }, U.KICK_U.loopDeletesAfterMs); }
            if (lastDecMs !== null && rec.decisionGapsMs.length < 5000) rec.decisionGapsMs.push(Math.round((tMs - lastDecMs) * 10) / 10);
            lastDecMs = tMs;
            setHeld(escape !== null ? escapeWant() : pulseUntil !== null ? [true, true] : out);
        };

        // ---- stage F: the first ball quiet in the lane, then five presses a flipper, each read against its angle; its time is not play
        if (!kit.skipStageF) {
            const fStart = rel();
            let ready = false;
            while (!ready) {
                poll();
                while (queue.length) { const { tMs, r } = queue.shift(); take(tMs, r, false); }
                if (h.exited) break;
                ready = book.state === "lane" && book.quietSince !== null && book.lastT - book.quietSince >= V.LAUNCH.quietS;
                if (!ready && rel() - fStart >= L.stageFWaitMs) break;
                if (rel() - lastSend >= L.keepAliveMs) send("keepalive", null, false);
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
                        if (rel() - lastSend >= L.keepAliveMs) send("keepalive", null, false);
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
            if (book.state === "lane") book.quietSince = null;   // stage F's time is not counted as the launch's quiet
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
            if (launchUpAt === null && book.wantLaunch(now)) { send("press", "LaunchBall", true); book.pressed(now); launchUpAt = now + V.LAUNCH.holdMs; if (firstLaunchMs === null) firstLaunchMs = now; }
            if (launchUpAt !== null && now >= launchUpAt) { send("press", "LaunchBall", false); launchUpAt = null; }
            if (pulseUntil !== null && now >= pulseUntil) { pulseUntil = null; setHeld(lastOut); }
            if (escape !== null) { if (now - escape.atMs >= VV.ESCAPE_MS) { escape.le.endedMs = Math.round(now); escape = null; setHeld(lastOut); } else setHeld(escapeWant()); }   // the escape's own presses, then back to the coil rule   // the pulse's 200 ms are up: back to what the coil rule last said
            if (now - lastSend >= L.keepAliveMs) send("keepalive", null, false);
            await sleep(L.pollMs);
        }
        rec.holdMsScript = hold.max;
        rec.trace = trace.points;
        rec.pulses = pulse.pulse.pulses.filter((q) => !q.escape); rec.escapes = pulse.escapes;   // a pulse the escape took the place of is kept as the escape only
        rec.asks = kick.asks; rec.kicks = kick.kicks;
        if (askDelete) { clearTimeout(askDelete); askDelete = null; }
        try { fs.rmSync(askFile, { force: true }); } catch (e) { /* the loop's own file, at its end */ }
        rec.samplesDropped = sampler.dropped; rec.sampleNewBalls = sampler.newBalls;
        rec.samplesByPlayer = sampler.samples.reduce((m, x) => { const k = x.p === null ? "none" : x.p; m[k] = (m[k] || 0) + 1; return m; }, {});   // each sample's player (null between balls)
        rec.measures = VV.measureV(sampler.samples, U.vpxPivots);   // VPX's side of round V's yardstick
        rec.reference = VV.referenceMeasuresV();                    // VX's: SCRIPTED on VX audit tables 501 to 512
        rec.measuresU = U.measure(sampler.samples, U.vpxPivots);    // Round U's four measures, described, against round 6's tables too
        rec.referenceU6 = U.referenceMeasures();
        pulseUntil = null; escape = null;
        setHeld([false, false]);
        if (launchUpAt !== null) { send("press", "LaunchBall", false); launchUpAt = null; }   // never leave LaunchBall held as the loop stops
        rec.ackedBeforeWait = rec.sent.acked;
        for (const until = rel() + 500; rec.sent.acked < rec.sent.total && rel() < until;) await sleep(5);   // the last releases' answers, before the socket closes
    } finally {
        if (sock) try { sock.close(); } catch (e) { /* closed */ }
        await stop();
        rec.processGone = !h.child || h.exited;
    }
    rec.ratioMedian = V.median(rec.ratios);
    return finish();
}


/** The report's lines. */
export function formatReportV(rec) {
    const out = [`${TAG} ${rec.exe || "no VPX"}${rec.version ? ` (${String(rec.version.text).split(/\r?\n/)[0]})` : ""}; ended: ${rec.ended}; ${rec.jobSeconds.toFixed(1)} s`];
    const f = rec.stageF || [];
    out.push(`${TAG} stage F: ${f.length ? f.map((x) => `${x.side[0].toUpperCase()}${Number.isFinite(x.reachedMs) ? Math.round(x.reachedMs) : "-"}/${x.maxFrac.toFixed(2)}`).join(" ") : rec.stageFNote || "not run"}`);
    out.push(`${TAG} balls: ${VV.PLAYERS_V.map((p) => { const s = rec.balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit")).map((b) => b.inPlayS); return `${p} ${s.length} (median ${s.length ? V.median(s).toFixed(2) : "-"} s)`; }).join(", ")}; ends ${JSON.stringify(rec.ends)}; back in the lane ${rec.backs}`);
    out.push(`${TAG} escapes ${rec.escapes.length} (freed ${rec.escapes.filter((e) => e.freed === true).length}, not freed ${rec.escapes.filter((e) => e.freed === false).length}, not read ${rec.escapes.filter((e) => e.freed === null).length}): ${rec.escapes.map((e) => `${e.side ? "R" : "L"}@${e.x},${e.y}`).join(" ") || "none"}`);
    out.push(`${TAG} pulses ${rec.pulses.length} (freed ${rec.pulses.filter((p) => p.freed === true).length}, not freed ${rec.pulses.filter((p) => p.freed === false).length}, not read ${rec.pulses.filter((p) => p.freed === null).length}); drains inside a multiball ${rec.multiDrains.length}`);
    out.push(`${TAG} asks ${rec.asks.length}, kicks ${rec.kicks.length} (freed ${rec.kicks.filter((k) => k.freed === true).length}, not freed ${rec.kicks.filter((k) => k.freed === false).length}, not read ${rec.kicks.filter((k) => k.freed === null).length}; ok=0 ${rec.kicks.filter((k) => k.ok === 0).length}); pulses at the kicker ${rec.pulses.filter((p) => T.nearKicker(p.x, p.y)).length}`);
    out.push(`${TAG} records ${rec.recs} (${rec.multiBallRecs} with more than one ball, ${rec.emptyRecs} with none); datagrams ${rec.sent.total}, acknowledged ${rec.sent.acked}; longest coil hold on the script clock ${rec.holdMsScript.join(" / ")} ms; speed ratio median ${Number.isFinite(rec.ratioMedian) ? rec.ratioMedian.toFixed(3) : "-"}; trace ${rec.trace.length} points`);
    const mline = (x) => (x ? `gravity ${x.gravity.g} (${x.gravity.kept} windows); speed median ${x.speed.median}, 90th ${x.speed.p90} (${x.speed.n}); after-strike ${x.strike.median} (${x.strike.n} of ${x.strike.rises} rises); inside VX ${x.place.inside} (${x.place.n})` : "none");
    const uline = (x) => (x ? `gravity ${x.gravity.g}; speed median ${x.speed.median}, 90th ${x.speed.p90}; after-hit ${x.hit.median} (${x.hit.n}); inside ${x.place.inside}, above ${x.place.above}, right ${x.place.right}` : "none");
    out.push(`${TAG} measures VPX: ${mline(rec.measures)}`);
    out.push(`${TAG} measures VX (SCRIPTED, VX audit tables 501 to 512): ${mline(rec.reference)}`);
    out.push(`${TAG} Round U's measures, VPX: ${uline(rec.measuresU)}; round 6's tables: ${uline(rec.referenceU6)}`);
    out.push(`${TAG} kicks' del: ${rec.kicks.map((k) => (k.del === 1 || k.del === 0 ? k.del : "-")).join("") || "none"}`);
    for (const r of rec.rows) out.push(`  ${r.id.padEnd(3)} ${String(r.status).padEnd(8)} ${r.read}   (forecast ${typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast})`);
    out.push(`${TAG} ${rec.words}`);
    for (const n of rec.notes) out.push(`${TAG} note: ${n}`);
    return out;
}

export async function main(argv, io = {}) {
    const cli = parseOrExit("vpxLoopV", LOOP_V_SPEC, argv);
    const port = cli.values["--port"] ?? P.DEFAULT_PORT;
    const rec = await runLoopV({ vpxDir: cli.values["--vpx-dir"] || defaultVpxDir(), port, work: cli.values["--work"] || null, kit: io.kit });
    const out = cli.values["--out"];
    if (out) fs.writeFileSync(out, JSON.stringify(rec, null, 1));
    if (cli.flags.has("--json")) console.log(JSON.stringify(rec));
    else for (const l of formatReportV(rec)) console.log(l);
    return rec;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main(process.argv.slice(2)).then((rec) => process.exit(rec.rows.find((r) => r.id === "V0").status === "HELD" ? 0 : 1)).catch((e) => { console.error(`${TAG} ${e.stack || e.message}`); process.exit(1); });
