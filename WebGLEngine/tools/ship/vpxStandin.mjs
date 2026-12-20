#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxStandin.mjs -- UNNUMBERED. A STAND-IN for Visual Pinball X, so that tools/ship/vpxProbe.mjs can be driven end to end in a box that has no VPX (this sandbox, a gate).
//
// *** IT IS NOT VPX AND IT IS NOT EVIDENCE ABOUT VPX. *** It does what my READING of VPX's source (brain/vpxProbe.mjs, header) says VPX does, so a gate can check that the command, the datagram, the
// log reading and the rows work AS DESIGNED against something that obeys the design. Whether VPX obeys it is exactly what the rig's read of the probe finds out; nothing the stand-in does says so.
//
//   node tools/ship/vpxStandin.mjs -v | -ExtractVBS <table> | -Convert <src> <dst> | -Play <table> [-Ini <file>] [-PrefPath <dir>]     (the spelling of VPX's own options; anything else is ignored, as VPX's parser ignores
//   what it does not know)
//
// Modes (environment SWEK_STANDIN_MODE, comma separated), each one the failure a stage of the probe has to be able to see:
//   vexit1      -v exits 1                       noscript   the table script never runs (no line of ours)       nofso   our own file is never written (VPX's log only)    nolog   Debug.Print lines never written
//   noball      the script says hello and never reads a ball           noack      the plugin never answers                 slowack  the plugin answers after 3 s
//   nomove      a press never moves the ball     longpull   LaunchBall moves the ball only if held 1000 ms or more      exitearly  the process ends 2 s after -Play
//   hangv       -v never returns                 nolisten   the plugin is not enabled (the ini is ignored)           packexit   -Play of a pack folder (a .vpz) ends at once with exit 1; a converted .vpx plays
"use strict";
import fs from "node:fs";
import path from "node:path";
import dgram from "node:dgram";
import { decodeStateMsg, actionBit, ACTION_NAMES, MARKER } from "../../brain/vpxProbe.mjs";

const MODES = new Set(String(process.env.SWEK_STANDIN_MODE || "").split(",").map((s) => s.trim()).filter(Boolean));
const args = process.argv.slice(2);
const opt = (name) => { for (let i = 0; i < args.length - 1; i++) if (args[i].toLowerCase() === name.toLowerCase()) return args[i + 1]; return null; };
const has = (name) => args.some((a) => a.toLowerCase() === name.toLowerCase());
const stamp = () => new Date().toISOString().replace("T", " ").replace("Z", "");
const withExt = (p, ext) => path.join(path.dirname(p), path.basename(p, path.extname(p)) + ext);

const CANNED = ["Option Explicit", "Sub Table1_Init()", "    Dim BallRelease", "End Sub", "Sub RollingTimer_Timer()", "    Dim BOT", "End Sub", ""].join("\r\n");

if (has("-v")) {
    if (MODES.has("hangv")) setInterval(() => {}, 1000);
    else { console.log("VPinballX STANDIN 10.8.0 (this is a stand-in program, not Visual Pinball X)"); process.exit(MODES.has("vexit1") ? 1 : 0); }
} else if (has("-ExtractVBS")) {
    const table = opt("-ExtractVBS");
    const inPack = table && fs.existsSync(path.join(table, "script.vbs"));
    fs.writeFileSync(withExt(table, ".vbs"), inPack ? fs.readFileSync(path.join(table, "script.vbs")) : CANNED);
    process.exit(0);
} else if (has("-Convert")) {
    const i = args.findIndex((a) => a.toLowerCase() === "-convert");
    fs.cpSync(args[i + 1], args[i + 2], { recursive: true });
    process.exit(0);
} else if (has("-Play")) play();
else process.exit(0);

function play() {
    const table = opt("-Play"), ini = opt("-Ini"), pref = opt("-PrefPath");
    if (!table || !pref) process.exit(3);
    if (MODES.has("packexit") && /\.vpz$/i.test(table)) process.exit(1);
    fs.mkdirSync(pref, { recursive: true });
    const logPath = path.join(pref, "vpinball.log");
    const side = withExt(table, ".vbs");
    const script = fs.existsSync(side) ? fs.readFileSync(side, "utf8") : "";
    const ours = /OpenTextFile\("((?:[^"]|"")*)"/.exec(script);
    const ourFile = ours ? ours[1].replace(/""/g, '"') : null;
    const initOk = !MODES.has("noscript") && /^\s*SwekInit\s*$/m.test(script), tickOk = initOk && /^\s*SwekTick\s*$/m.test(script);
    const iniText = ini && fs.existsSync(ini) ? fs.readFileSync(ini, "utf8") : "";
    const port = Number((/^\s*Port\s*=\s*(\d+)/im.exec(iniText) || [])[1] || 0);
    const listen = !MODES.has("nolisten") && /Enable\s*=\s*1/i.test(iniText) && /RunMode\s*=\s*2/i.test(iniText) && port > 0;
    const say = (body) => {
        const text = `${MARKER} ${body}`;   // the real script writes Debug.Print "SWEKPROBE " & s, and the same text to its own file
        if (!MODES.has("nolog")) fs.appendFileSync(logPath, `${stamp()} INFO  [1] Script.Print '${text}'\n`);
        if (ourFile && !MODES.has("nofso")) fs.appendFileSync(ourFile, `${text}\n`);
    };
    fs.appendFileSync(logPath, `${stamp()} INFO  [1] stand-in started, table ${path.basename(table)}\n`);

    // the ball: a kick at the start (the example table does it), friction, a launch when LaunchBall is released after a long enough pull
    const ball = { x: 100, y: 500, vx: 0, vy: -7 };
    const t0 = Date.now();
    let pressedAt = null, lastSeq = 0, hello = false;
    const GAME_TICK = 20;
    setInterval(() => {
        ball.x += ball.vx * 0.2; ball.y += ball.vy * 0.2;
        ball.vx *= 0.97; ball.vy *= 0.97;
        if (initOk && !hello && Date.now() - t0 >= 500) { hello = true; say(`init t=${((Date.now() - t0) / 1000).toFixed(3)}`); }
        if (tickOk && hello && !MODES.has("noball")) say(`ball t=${((Date.now() - t0) / 1000).toFixed(3)} n=1 i=0 x=${ball.x.toFixed(4)} y=${ball.y.toFixed(4)} vx=${ball.vx.toFixed(4)} vy=${ball.vy.toFixed(4)}`);
    }, GAME_TICK);
    if (MODES.has("exitearly")) setTimeout(() => process.exit(0), 2000);

    if (listen) {
        const sock = dgram.createSocket("udp4");
        sock.on("message", (msg, rinfo) => {
            const m = decodeStateMsg(new Uint8Array(msg.buffer, msg.byteOffset, msg.length));
            if (!m || m.version !== 1) return;
            if (((m.sequence - lastSeq) | 0) <= 0) return;
            lastSeq = m.sequence;
            const ack = () => sock.send(Buffer.from([0]), rinfo.port, rinfo.address);
            if (!MODES.has("noack")) { if (MODES.has("slowack")) setTimeout(ack, 3000); else ack(); }
            const bit = (name) => (m.actionMask & actionBit(name)) !== 0n;
            const down = (name) => (m.actionState & actionBit(name)) !== 0n;
            if (bit("LaunchBall")) {
                if (down("LaunchBall")) pressedAt = Date.now();
                else if (pressedAt !== null) {
                    const held = Date.now() - pressedAt; pressedAt = null;
                    if (!MODES.has("nomove") && (!MODES.has("longpull") || held >= 1000)) { ball.vx = 0; ball.vy = -14; }
                }
            }
        });
        sock.bind(port, "127.0.0.1");
    }
    process.on("SIGTERM", () => process.exit(0));
    void ACTION_NAMES;
}
