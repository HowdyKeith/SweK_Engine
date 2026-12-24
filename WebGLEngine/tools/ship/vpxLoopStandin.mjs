#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopStandin.mjs -- UNNUMBERED. A STAND-IN for Visual Pinball X for round Q's loop (brain/VPX_LOOP_WIP.md, section 1), so that tools/ship/vpxLoop.mjs can be driven end to end
// in a box that has no VPX.
//
// *** IT IS NOT VPX AND NOTHING IT DOES IS EVIDENCE ABOUT VPX. *** It plays OUR simulator's home table (brain/pinball/pinballVariant.mjs, HOME, PinballSimV) in real time behind the same plumbing the
// loop uses against VPX: it answers round I's 56-byte datagrams (one byte back), it writes VPX's own `Startup done` and `Unpausing Game` lines to vpinball.log in the preferences folder, and it writes
// our script's `rec` line every 10 ms and a `drain` line when a ball ends, in VP units through brain/vpxLoop.mjs's inverse map, into the log file the patched script names.
//
//   node tools/ship/vpxLoopStandin.mjs -v | -ExtractVBS <table> | -Convert <src> <dst> | -Play <table> -Ini <file> -PrefPath <dir>
//
// What it does differently from our simulator, said here so nobody reads it as the sim: a ball waits in the lane (reported at VPX's plunger, X 901, so the loop's lane rule is exercised) until a
// LaunchBall press is RELEASED, then it is launched at strength 0.5 and played; it reports X 901 for as long as the sim says the ball is in the lane. A ball that drains, lies still for 5 s, or runs
// to the sim's own 600 s ends with a `drain` line, and a new ball appears in the lane 0.5 s later. The sim steps a sixtieth of a second at a time with the flippers as the datagrams last left them.
// Modes (SWEK_LOOPSTANDIN_MODE, comma separated), each one a failure a row has to be able to see:
//   nounpause  never writes `Unpausing Game`          noack   never answers a datagram           nolaunch  a LaunchBall never launches
//   noflip     flipper datagrams are ignored          slow    records every 40 ms instead of 10   nodrain   a ball that ends writes no `drain` line (the next ball still comes)
//   noangle    the flippers' angles are written as -999 (as our script does when CurrentAngle cannot be read)
// ROUND R's modes (brain/VPX_LOOP_R_WIP.md section 1); none changes what the modes above do:
//   release    a new ball appears at BallRelease (X 840.88, Y 1844.46) and rolls right into the lane over 0.6 s, as the example table's `BallRelease.Kick 90, 7` is READ to do
//   rollback   each ball's FIRST launch is too weak: the ball leaves the lane, comes back within 1.2 s and lies in the lane again; the next launch is a real one
//   still      a ball in play freezes dead for 15 s after its first 3 s, then plays on       stall   the same, but it never moves again
//   noflipmove flipper datagrams are acknowledged and the flippers never move (the same as noflip, under the name the register gives it)
// In every mode the flippers now move while the ball waits in the lane (before, they were drawn at rest there whatever was held), at the sim's own speed.
// ROUND S's modes (brain/VPX_LOOP_S_WIP.md section 1); none changes what the modes above do:
//   deadspot   a ball in play stops dead after its first 3 s and stays stopped until BOTH flippers are held together, then plays on (once a ball)
//   multiball  once a ball has been in play 4 s a second ball appears high on the table (X 400, from Y 500 down to Y 1100 over 3 s) and drains 3 s later; a drain while two balls are on the
//              table says n=2, and the next ball comes only when both have drained (once a ball)
// The drain line says `n=` (the balls on the table, the draining one included) ONLY when the patched script is Round S's (it has SwekBallsAtDrain), so Rounds Q's and R's lines are as they were.
// ROUND T's mode (brain/VPX_LOOP_T_WIP.md section 1); it changes none of the above:
//   kicker     a ball in play 3 s is caught at Kicker1 (448.67, 959.02) and held there, speed 0, until the ask file our script looks for (the log file's name and `.kick`) appears; then the
//              stand-in deletes it, writes `kick t=... ok=1` (as our script does after calling the table's Gate_Hit) and the ball is kicked down the table (once a ball). It answers the ask
//              only when the patched script is Round T's (it has SwekKickCheck).
// ROUND U's mode (brain/VPX_LOOP_U_WIP.md section 1); it changes none of the above:
//   stickyask  the ask file is never deleted by the stand-in (as on VPX in Round T). When the patched script is Round U's (it has SwekLastStamp) the stand-in answers as that script does:
//              only an ask file whose modified time it has not kicked on, and its kick line adds `del=` (1 when the file is gone afterwards). Round T's script it answers as before.
// ROUND V's mode (brain/VPX_LOOP_V_WIP.md section 1); it changes none of the above:
//   deadleft   a ball in play 3 s is caught at the LEFT flipper's base (289, 1753) and held there; a pulse (both flippers 200 ms) does not free it; the left flipper held 900 ms or more does, and
//              the ball is sent up the table (once a ball). It is still not VPX: the spot's shape on VPX is not known, only where Round U's ball lay.
// ROUND W (brain/VPX_LOOP_W_WIP.md section 1): when the patched script is Round W's (it has SwekAskN) the stand-in answers as that script does: once a second it looks for the ask file of the number it
// waits for (`<log>.kick.<n>`, from 0), goes to the next number and writes `kick t= n= ok=1 err=0`; ask 0 frees nothing. `kicker` then holds the ball, the only one on the table, until an ask of 1 or
// more is answered. *** IT ANSWERS IN OUR SCRIPT'S PLACE, SO IT CANNOT SHOW THAT VPX'S SCRIPT HOST WILL. *** Its modes; none changes the modes above:
//   deafask    no ask is ever answered           deafkick   ask 0 is answered and no other           kickerr    one `kickerr` line in place of every answer, as when FileExists itself fails
//   keepask    every ask file seen is written again whenever it is gone (a file that cannot be deleted)
// ROUND Z's mode (brain/VPX_LOOP_Z_WIP.md section 1); it changes none of the above:
//   newest     the NEWEST datagram only is kept, and it is applied once every 8 ms (as VPX's Remote Control plugin keeps the newest one between two passes of its main loop); every datagram is still
//              acknowledged. 8 ms is Round Z's choice, not VPX's number
//   stickleft  the left flipper's 8th raise, and every later one, is never let go. Not in the register: the gate's way to see a link test fail (its raises come after stage F's five) and a flipper
//              stand up unasked in play
//   In these two modes the sim's own coil timeout (it drops a flipper held for 1.5 s) is switched off: VPX has none, and it hid a stuck flipper from the gate at first.
// ROUND AA's modes (brain/VPX_LOOP_AA_WIP.md section 1); each pauses the game ONCE and none changes the modes above. While it is paused no record is written, nothing on the table moves and no ask is
// answered; datagrams are still acknowledged and still set the buttons, but a LaunchBall let go in a pause launches nothing. `Pausing Game` and `Unpausing Game` are written to vpinball.log. *** WRITTEN
// AFTER VPX'S SOURCE AND ROUND Z'S LOG; IT IS NOT VPX'S PAUSE. ***
//   pauselane  for 25 s, as the second ball's first LaunchBall press arrives: long enough for five presses
//   pauseplay  for 3 s, while the second ball is in play (2 s in, once a flipper is held; 5 s in at the latest); the script's clock runs on by 70 s more, over a ball's 60 s
//   pausetest  for 3 s, at the left flipper's 7th raise: with stage F's five, the link test's second pair
//              With `rollback` it comes 0.4 s into the weak launch, so that a ball that was out of the lane comes back into it
//   Not in the register, for the gate, by environment: SWEK_LOOPSTANDIN_PAUSEMS another length; SWEK_LOOPSTANDIN_PAUSEAT other seconds in play than 2 (and 3 more with no flipper held); SWEK_LOOPSTANDIN_PAUSEBALL another ball than the 2nd; SWEK_LOOPSTANDIN_PAUSERAISES other raises than
//   the 7th ("3,6"), each one a pause; SWEK_LOOPSTANDIN_PAUSELEAD ms in which the game still writes and moves after its `Pausing Game` line (a line read before the last records; no ball is launched in
//   them); SWEK_LOOPSTANDIN_PAUSEQUIET=1 writes neither line, so that only the gap shows
// ROUND BB's modes (brain/VPX_LOOP_BB_WIP.md section 1); none changes the modes above. SWEK_LOOPSTANDIN_AWAYFILE names a file; while it exists the stand-in takes its window for one that is NOT in front
// (there is no window here: the gate writes the file as its false focus window comes up). *** WHAT WINDOWS DOES WITH A WINDOW THAT LOSES THE FOCUS IS NOT IN THIS. ***
//   focuspause while the file exists the game is paused, as on the VPX before 7447       focusslow  while it exists a record comes every 40 ms instead of 10
//   hitch      the whole program stands still once for 0.8 s, from 0.35 s after the left flipper's 7th raise (the link test's second pair): too short for a pause, long enough that no record reads that pair
//   SWEK_LOOPSTANDIN_VERSION, by environment: what `-v` says after the stand-in's own words, for a revision
"use strict";
import fs from "node:fs";
import path from "node:path";
import dgram from "node:dgram";
import { decodeStateMsg, actionBit, MARKER } from "../../brain/vpxProbe.mjs";
import { toVpx, toSim, flipAngle, SCALE } from "../../brain/vpxLoop.mjs";
import { HOME, PinballSimV } from "../../brain/pinball/pinballVariant.mjs";
import { FLIP_REST, FLIP_UP, FLIP_OMEGA, LANE_X, W, R } from "../../brain/pinball/pinballSim.mjs";

const MODES = new Set(String(process.env.SWEK_LOOPSTANDIN_MODE || "").split(",").map((s) => s.trim()).filter(Boolean));
const argv = process.argv.slice(2);
// VPX's own flags (-Play, -Ini, -PrefPath), read as pairs: this program has no command line of ours, it answers the one the loop gives VPX
const opt = (name) => { for (let i = 0; i < argv.length - 1; i++) if (argv[i] === name) return argv[i + 1]; return null; };

if (argv.includes("-v")) { console.log("SweK loop stand-in (NOT VPX): our simulator's home table behind round I's plumbing" + (process.env.SWEK_LOOPSTANDIN_VERSION ? ` ${process.env.SWEK_LOOPSTANDIN_VERSION}` : "")); process.exit(0); }
if (argv.includes("-ExtractVBS")) process.exit(0);   // nothing to extract: the command falls back to the pack folder's script.vbs
if (argv.includes("-Convert")) { const src = opt("-Convert"), dst = argv[argv.indexOf("-Convert") + 2]; try { fs.writeFileSync(dst, `converted from ${src}\n`); process.exit(0); } catch (e) { process.exit(1); } }
const table = opt("-Play");
if (!table) process.exit(0);

const prefDir = opt("-PrefPath") || path.dirname(table), iniFile = opt("-Ini");
const ini = iniFile && fs.existsSync(iniFile) ? fs.readFileSync(iniFile, "utf8") : "";
const port = Number((/^\s*Port\s*=\s*(\d+)/im.exec(ini) || [])[1] || 0);
const sidecar = table.replace(/\.(vpz|vpx)$/i, ".vbs");
const script = fs.existsSync(sidecar) ? fs.readFileSync(sidecar, "utf8") : "";
const logFile = (/OpenTextFile\("((?:[^"]|"")*)"/.exec(script) || [])[1];
const hooked = /SwekTick/.test(script) && /SwekDrain/.test(script) && /SwekInit/.test(script);
const drainN = /SwekBallsAtDrain/.test(script);
const numbered = /SwekAskN/.test(script);   // Round W's numbered asks
const askFile = !numbered && /SwekKickCheck/.test(script) && logFile ? logFile.replace(/""/g, '"') + ".kick" : null;
const stampRule = /SwekLastStamp/.test(script);   // Round U's mended kick check
let lastStamp = null, waitN = 0, nextLook = 0, errSaid = false; const keptAsks = [];
const vlog = path.join(prefDir, "vpinball.log");
fs.mkdirSync(prefDir, { recursive: true });
const t0 = Date.now(), now = () => (Date.now() - t0) / 1000 + jumped;
let jumped = 0;   // Round AA's pauseplay: seconds the script's clock ran on more than the pause was long
const stamp = () => new Date().toISOString().slice(11, 23);
const vpxLine = (s) => fs.appendFileSync(vlog, `${stamp()} I [standin] ${s}\n`);
const ours = (s) => { if (!logFile || !hooked) return; try { fs.appendFileSync(logFile.replace(/""/g, '"'), `${MARKER} ${s}\r\n`); } catch (e) { /* as the script's On Error Resume Next */ } };
const f4 = (v) => (Math.round(v * 1e4) / 1e4).toString();

vpxLine(`stand-in for VPX, table ${path.basename(table)}, port ${port}`);
ours(`init t=${f4(now())}`);
setTimeout(() => vpxLine("Startup done"), 100);
if (!MODES.has("nounpause")) setTimeout(() => vpxLine("Unpausing Game"), 300);

// ---- the plugin's side of the link
const held = { left: false, right: false, launch: false };
let lastSeq = 0, sim = null, ballNo = 0, nextBallAt = 0, launchPending = false;
const LB = actionBit("LeftFlipper"), RB = actionBit("RightFlipper"), PB = actionBit("LaunchBall");
const sock = dgram.createSocket("udp4");
sock.on("message", (msg, rinfo) => {
    const m = decodeStateMsg(new Uint8Array(msg));
    if (!m || m.version !== 1 || m.sequence <= lastSeq) return;
    lastSeq = m.sequence;
    if (!MODES.has("noack")) sock.send(Buffer.from([1]), rinfo.port, rinfo.address);
    if (MODES.has("newest")) newest = m; else apply(m);
});
let newest = null, lastApply = 0, leftRaises = 0;
const apply = (m) => {
    const st = m.state || m;
    const bit = (b) => ((st.actionMask & b) ? ((st.actionState & b) !== 0n) : null);
    if (!MODES.has("noflip") && !MODES.has("noflipmove")) { const l = bit(LB), r = bit(RB); if (l !== null) { if (l && !held.left) { leftRaises++; if (MODES.has("hitch") && leftRaises === 7) setTimeout(() => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 800), 350); if (MODES.has("pausetest") && PAUSE.raises.includes(leftRaises)) pauseNow(PAUSE.ms ?? 3000); } if (l || !(MODES.has("stickleft") && leftRaises >= 8)) held.left = l; } if (r !== null) held.right = r; }
    const p = bit(PB);
    if (p !== null) { if (held.launch && !p) launchPending = true; if (p && !held.launch && MODES.has("pauselane") && ballNo === PAUSE.ball - 1) pauseOnce(PAUSE.ms ?? 25000); held.launch = p; }
};
// ---- Round AA's pauses
const PAUSE = { lead: Number(process.env.SWEK_LOOPSTANDIN_PAUSELEAD) || 0, at: Number(process.env.SWEK_LOOPSTANDIN_PAUSEAT) || 2, ms: Number(process.env.SWEK_LOOPSTANDIN_PAUSEMS) || null, ball: Number(process.env.SWEK_LOOPSTANDIN_PAUSEBALL) || 2, raises: String(process.env.SWEK_LOOPSTANDIN_PAUSERAISES || "7").split(",").map(Number), quiet: process.env.SWEK_LOOPSTANDIN_PAUSEQUIET === "1" };
let pauseFrom = null, pauseFor = 0, pausedMs = 0, pauseDone = false;   // pausedMs: all pauses so far; the table's clock is the machine's less these
const pauseNow = (ms) => { if (pauseFrom !== null) return; pauseFrom = Date.now() + PAUSE.lead; pauseFor = ms; if (!PAUSE.quiet) vpxLine("Pausing Game"); };
const pauseOnce = (ms) => { if (!pauseDone) { pauseDone = true; pauseNow(ms); } };
if (port) sock.bind(port, "127.0.0.1");

// ---- the table
const frac = (ang) => (ang - FLIP_REST) / (FLIP_UP - FLIP_REST);
const restAt = () => ({ x: (LANE_X + W) / 2, y: 1.5 + R + 0.01 });
let lastStep = Date.now(), lastRec = 0;
const laneFrac = [0, 0];   // the flippers while no ball is in play: toward held at the sim's speed (FLIP_OMEGA over the swing)
const SWING = FLIP_UP - FLIP_REST, REL = { x: 840.88, y: 1844.46 };
let rollFrom = MODES.has("release") ? Date.now() : null, back = null, backDone = 0, playStart = null;
let dlCaught = false, dlDone = false, dlHeldSince = null;
let dead = false, deadDone = false, extra = null, extraDone = false, caught = false, caughtDone = false, lastAskLook = 0;
const KICKER = { x: 448.67, y: 959.02 }, DEADLEFT = { x: 289, y: 1753 };
const drainLine = (n) => { if (!MODES.has("nodrain")) ours(`drain t=${f4(now())}${drainN ? ` n=${n}` : ""}`); };
const nextBall = (tNow) => { nextBallAt = tNow + 500; if (MODES.has("release")) rollFrom = nextBallAt; };
const EXTRA = { x: 400, y0: 500, y1: 1100, ms: 3000 };
const laneY = () => toVpx(restAt().x, restAt().y)[1];
const noCoil = MODES.has("newest") || MODES.has("stickleft");
const AWAYFILE = process.env.SWEK_LOOPSTANDIN_AWAYFILE || null;   // Round BB
let away = false, awayPause = false;
const period = () => (MODES.has("slow") || (away && MODES.has("focusslow")) ? 40 : 10);
const tick = () => {
    if (AWAYFILE) {
        away = fs.existsSync(AWAYFILE);
        if (MODES.has("focuspause")) { if (away && !awayPause && pauseFrom === null) { awayPause = true; pauseNow(Infinity); } else if (!away && awayPause) { awayPause = false; pauseFor = 0; } }
    }
    if (pauseFrom !== null && Date.now() < pauseFrom) launchPending = false;   // the line is written, the game not yet still
    else if (pauseFrom !== null) {
        if (newest) { apply(newest); newest = null; }
        launchPending = false;
        if (Date.now() - pauseFrom < pauseFor) return;
        pausedMs += Date.now() - pauseFrom; pauseFrom = null; if (MODES.has("pauseplay")) jumped += 70;
        if (!PAUSE.quiet) vpxLine("Unpausing Game");
    }
    const tNow = Date.now() - pausedMs;   // the table's clock: it stands still in a pause
    if (newest && tNow - lastApply >= 8) { lastApply = tNow; apply(newest); newest = null; }
    const rolling = rollFrom !== null && tNow - rollFrom < 600;
    if (!sim && !back && !rolling && tNow >= nextBallAt && launchPending && MODES.has("rollback") && backDone !== ballNo + 1 && !MODES.has("nolaunch")) { back = { t0: tNow }; launchPending = false; }
    if (back && tNow - back.t0 >= 400 && MODES.has("pauseplay") && ballNo === PAUSE.ball - 1) pauseOnce(PAUSE.ms ?? 3000);
    if (back && tNow - back.t0 >= 1200) { back = null; backDone = ballNo + 1; }
    if (!sim && !back && !rolling && tNow >= nextBallAt && launchPending && !MODES.has("nolaunch")) { playStart = tNow; ballNo++; sim = new PinballSimV({ table: HOME, seed: 900000 + ballNo, strength: 0.5, timeLimit: 600 }); dead = false; deadDone = false; dlCaught = false; dlDone = false; dlHeldSince = null; extraDone = false; caught = false; caughtDone = false; }
    launchPending = false;
    if (numbered && logFile && tNow >= nextLook && !MODES.has("deafask") && !(MODES.has("deafkick") && waitN > 0)) {
        nextLook = tNow + 1000;
        const base = logFile.replace(/""/g, '"') + ".kick.";
        if (MODES.has("keepask")) for (const f of keptAsks) if (!fs.existsSync(f)) { try { fs.writeFileSync(f, "kept\r\n"); } catch (e) { /* the folder is gone */ } }
        if (MODES.has("kickerr")) { if (!errSaid) { errSaid = true; ours(`kickerr t=${f4(now())} n=${waitN} err=438`); } }
        else if (fs.existsSync(base + waitN)) {
            keptAsks.push(base + waitN); const n = waitN++;
            ours(`kick t=${f4(now())} n=${n} ok=1 err=0`);
            if (n > 0 && caught && sim) { caught = false; caughtDone = true; sim.vx = -1.5; sim.vy = -8; lastStep = tNow; }
        }
    }
    if (sim) {
        let steps = Math.floor((tNow - lastStep) / (1000 / 60));
        if (MODES.has("deadspot") && !deadDone && !dead && !sim.inLane() && tNow - playStart >= 3000) dead = true;
        if (dead && held.left && held.right) { dead = false; deadDone = true; }
        if (MODES.has("deadleft") && !dlDone && !dlCaught && !sim.inLane() && tNow - playStart >= 3000) { dlCaught = true; [sim.x, sim.y] = toSim(DEADLEFT.x, DEADLEFT.y); }
        if (dlCaught) { if (!held.left) dlHeldSince = null; else if (dlHeldSince === null) dlHeldSince = tNow; else if (tNow - dlHeldSince >= 900) { dlCaught = false; dlDone = true; lastStep = tNow; sim.vx = 3; sim.vy = 18; } }
        if (MODES.has("multiball") && !extraDone && !extra && !sim.inLane() && tNow - playStart >= 4000) { extra = { t0: tNow }; extraDone = true; }
        if (MODES.has("kicker") && !caughtDone && !caught && !sim.inLane() && tNow - playStart >= 3000) { caught = true; [sim.x, sim.y] = toSim(KICKER.x, KICKER.y); }
        if (askFile && tNow - lastAskLook >= 200) {
            lastAskLook = tNow;
            let stamp = null; try { stamp = fs.statSync(askFile).mtimeMs; } catch (e) { stamp = null; }
            if (stamp !== null && !(stampRule && stamp === lastStamp)) { lastStamp = stamp; if (!MODES.has("stickyask")) { try { fs.unlinkSync(askFile); } catch (e) { /* as the script's On Error Resume Next */ } } ours(`kick t=${f4(now())} ok=1${stampRule ? ` del=${fs.existsSync(askFile) ? 0 : 1}` : ""}`); if (caught) { caught = false; caughtDone = true; sim.vx = -1.5; sim.vy = -8; lastStep = tNow; } }
        }
        if (MODES.has("pauseplay") && ballNo === PAUSE.ball && !sim.inLane() && tNow - playStart >= (held.left || held.right ? PAUSE.at : PAUSE.at + 3) * 1000) pauseOnce(PAUSE.ms ?? 3000);
        const frozen = caught || dead || dlCaught || ((MODES.has("still") || MODES.has("stall")) && !sim.inLane() && tNow - playStart >= 3000 && (MODES.has("stall") || tNow - playStart < 18000));
        if (frozen) { lastStep = tNow; sim.vx = 0; sim.vy = 0; }
        else if (steps > 0) { lastStep += steps * (1000 / 60); steps = Math.min(steps, 6); for (let k = 0; k < steps && !sim.done; k++) { if (noCoil) for (const f of sim.flip) f.held = 0; sim.tick(held.left, held.right); } }
        if (sim.done) { drainLine(extra ? 2 : 1); sim = null; dead = false; if (extra) nextBallAt = Infinity; else nextBall(tNow); }
    } else {
        const dt = (tNow - lastStep) / 1000; lastStep = tNow;
        [held.left, held.right].forEach((h, i) => { const step = FLIP_OMEGA * dt / SWING; laneFrac[i] = h ? Math.min(1, laneFrac[i] + step) : Math.max(0, laneFrac[i] - step); });
    }
    if (extra && tNow - extra.t0 >= EXTRA.ms) { drainLine(sim ? 2 : 1); extra = null; if (!sim) nextBall(tNow); }
    if (tNow - lastRec >= period()) {
        lastRec = tNow;
        const s = sim, b = s ? { x: s.x, y: s.y, vx: s.vx, vy: s.vy } : { ...restAt(), vx: 0, vy: 0 };
        const lane = !s || s.inLane();
        let [X, Y] = lane ? [901, toVpx(b.x, b.y)[1]] : toVpx(b.x, b.y);
        const la = MODES.has("noangle") ? -999 : flipAngle("left", s ? frac(s.flip[0].ang) : laneFrac[0]), ra = MODES.has("noangle") ? -999 : flipAngle("right", s ? frac(s.flip[1].ang) : laneFrac[1]);
        // VelX, VelY in "VP units a 10 ms" (the stand-in's own choice; VPX's units are not known, and the loop does not use them)
        let vx = (b.vx / SCALE) / 100, vy = -(b.vy / SCALE) / 100;
        if (!s && rollFrom !== null && tNow >= rollFrom && tNow - rollFrom < 600) { const u = (tNow - rollFrom) / 600; X = REL.x + u * (901 - REL.x); Y = REL.y + u * (laneY() - REL.y); vx = (901 - REL.x) / 60; vy = (laneY() - REL.y) / 60; }
        if (!s && back) { const u = (tNow - back.t0) / 1200, k = Math.sin(Math.PI * u); X = 901 - 60 * k; Y = laneY() - 300 * k; vx = -60 * Math.PI * Math.cos(Math.PI * u) / 120; vy = -300 * Math.PI * Math.cos(Math.PI * u) / 120; }
        const bs = [];
        if (tNow >= nextBallAt || s) bs.push([X, Y, vx, vy]);
        if (extra) { const u = Math.min(1, (tNow - extra.t0) / EXTRA.ms); bs.push([EXTRA.x, EXTRA.y0 + u * (EXTRA.y1 - EXTRA.y0), 0, (EXTRA.y1 - EXTRA.y0) / EXTRA.ms * 10]); }
        ours(`rec t=${f4(now())} la=${f4(la)} ra=${f4(ra)} n=${bs.length}` + bs.map((q, i) => ` x${i}=${f4(q[0])} y${i}=${f4(q[1])} vx${i}=${f4(q[2])} vy${i}=${f4(q[3])}`).join(""));
    }
};
setInterval(tick, 2);
setTimeout(() => process.exit(0), 3 * 3600 * 1000);   // never outlive a job by much
