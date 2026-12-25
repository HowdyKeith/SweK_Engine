#!/usr/bin/env node
// WebGLEngine/tools/ship/measureTownTable.mjs -- 2026-12-25 -- ASKS THE REAL PROGRAM HOW THE TOWN'S PINBALL TABLE BEHAVES, for vpx/townTableSim.mjs (the same table without Visual Pinball) and for the brain.
//
//     node tools/ship/measureTownTable.mjs --vpx <Visual Pinball's program>              # three minutes: 16 balls shot at the table, eight pulls of the plunger, and the brain's own game for 80 s, four times
//     node tools/ship/measureTownTable.mjs --vpx <...> --write                           # and write what came of it into tools/ship/townTableMeasured.json, which the gate flies and asks again
//
// It puts a few lines of script of its own into copies of the table (never into the table people get). They set a ball somewhere with a speed, press a button at a given moment, and write down where the
// ball and the flippers are; or they switch the brain on and write down what each ball scored, how many decisions a second it got to make, and, of its first ones, what it saw and what it did.
// When a button's flipper really moved is worked out from its angle: the script's clock is up to a hundredth of a second late. `holds` is how long the simulated ball stays within 15 lengths of the
// real one, a third of a ball's width. Two balls that part by a hair part by a table's length a few knocks later, so none of them can hold for ever.
// *** NO EXPORTS ON PURPOSE: a command. The gate is tools/ship/townPlaysPinball-selfcheck.mjs. ***
"use strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs"; import { townTable } from "../../vpx/townTable.mjs"; import { vpxFile } from "../../vpx/vpxFile.mjs"; import { deflate, decodePng } from "../../vpx/pictures.mjs"; import { TableSim, FLIP } from "../../vpx/townTableSim.mjs"; import { COUNT } from "../../brain/townPinball.mjs";

const cli = parseOrExit("measureTownTable", { values: { "--vpx": "string", "--seconds": "string", "--at-once": "string" }, flags: ["--write"] }), at = (p) => fileURLToPath(new URL("../../" + p, import.meta.url)), OUT = at("tools/ship/townTableMeasured.json"), KIT = at("vendor/kenney-city/"), program = cli.values["--vpx"], secs = Number(cli.values["--seconds"] || 80), atOnce = Number(cli.values["--at-once"] || 2);
if (!program || !fs.existsSync(program)) { console.error("measureTownTable: --vpx <path to Visual Pinball's program>"); process.exit(2); }
/** Where a ball starts and how fast (a speed is lengths in a hundredth of a second), for how long, and when a button goes down, up, and down again for a quarter of a second. */
const SHOTS = [[[894, 1925, 0, -46.4], 2600], [[894, 1925, 0, -39.5], 2600], [[437, 1500, -9, -34], 1500], [[437, 1500, 8, -36], 1500], [[330, 1450, 4, -30], 1500], [[560, 1300, -3, -28], 1500], [[150, 1200, 12, 10], 1500], [[740, 900, -14, 6], 1500], [[300, 1700, 0, 5], 3700, "left", [0, 2600, 2940]], [[300, 1700, 0, 5], 3850, "left", [0, 2600, 3100]], [[574, 1700, 0, 5], 3700, "right", [0, 2600, 2940]], [[574, 1700, 0, 5], 3850, "right", [0, 2600, 3100]], [[330, 1600, 0.5, 9], 1400, "left", [205, 380]], [[545, 1600, -0.5, 9], 1400, "right", [215, 390]], [[437, 1600, 0, 6], 1500], [[260, 1500, 2, 4], 2500]];
const PULLS = [300, 450, 500, 550, 600, 700, 800, 1000], NEVER = 999999;

const put = (script, a, b) => { if (script.split(a).length !== 2) throw new Error("the table's script has changed; this is not in it once: " + JSON.stringify(a)); return script.replace(a, () => b); }, TESTS = "' ================================================================ the table tests itself\n";
const FILE = (sub) => `    Dim fso\n    Set fso = CreateObject("Scripting.FileSystemObject")\n    Set PF = fso.CreateTextFile(UserDirectory & "probe.txt", True)\n${sub}`;
/** The table with a probe in it that shoots these balls, one after another. */
function shooting(script, shots) {
    const col = (name, f) => `${name} = Array(${shots.map(f).join(", ")})\n`, press = (side, k) => (e) => (e.side === side ? e.press[k] ?? NEVER : NEVER), sides = [["left", "L", "LeftFlipper"], ["right", "R", "RightFlipper"]];
    script = put(script, "    Dim fso, f, n\n    Idle\n", "    Dim fso, f, n\n    ProbeInit\n    Exit Sub\n    Idle\n"); script = put(script, "Sub Drain_Hit()\n    Drain.DestroyBall\n", "Sub Drain_Hit()\n    Drain.DestroyBall\n    Set PB = Plunger.CreateBall\n    ProbeNext\n    Exit Sub\n");
    return put(script, TESTS, `Dim PF, PB, PN, PAt, PDone, PStart, PShot, PX, PY, PVX, PVY, PMS, PPull, PL0, PL1, PL2, PR0, PR1, PR2, PLd, PRd
${col("PShot", (e) => e.i)}${col("PX", (e) => e.from[0])}${col("PY", (e) => e.from[1])}${col("PVX", (e) => e.from[2])}${col("PVY", (e) => e.from[3])}${col("PMS", (e) => e.ms)}${col("PPull", (e) => e.pull || 0)}${sides.flatMap(([s, l]) => [0, 1, 2].map((k) => col(`P${l}${k}`, press(s, k)))).join("")}PN = -1
Sub ProbeInit()
${FILE("    Testing = True\n    Swept = 1\n    Sleep.Enabled = False\n    Set PB = Plunger.CreateBall\n    PStart = GameTime\n    Probe.Enabled = True")}
End Sub
Sub ProbeNext()
    PN = PN + 1
    If PN > UBound(PX) Then
        PF.WriteLine "end"
        PF.Close
        Probe.Enabled = False
        QuitPlayer 2
        Exit Sub
    End If
    LeftFlipper.RotateToStart
    RightFlipper.RotateToStart
    PLd = 0
    PRd = 0
    PAt = -1
    PDone = GameTime
End Sub
Sub Probe_Timer()
    Dim t
    If PN < 0 Then
        If GameTime - PStart > 1500 Then
            ProbeNext
        End If
        Exit Sub
    End If
    If PAt < 0 Then
        PB.X = 80
        PB.Y = 1200
        PB.Z = 25
        PB.VelX = 0
        PB.VelY = 0
        If GameTime - PDone < 260 Then
            Exit Sub
        End If
        PB.X = PX(PN)
        PB.Y = PY(PN)
        PB.VelX = PVX(PN)
        PB.VelY = PVY(PN)
        PB.VelZ = 0
        PB.AngMomX = 0
        PB.AngMomY = 0
        PB.AngMomZ = 0
        PAt = GameTime
        If PPull(PN) > 0 Then
            Plunger.PullBack
        End If
        Exit Sub
    End If
    t = GameTime - PAt
    If PPull(PN) > 0 And t >= PPull(PN) Then
        Plunger.Fire
        PPull(PN) = -1
        PAt = GameTime
        t = 0
    End If
${sides.map(([, l, f]) => `    If P${l}d = 0 And t >= P${l}0(PN) Then\n        ${f}.RotateToEnd\n        P${l}d = 1\n    End If\n    If P${l}d = 1 And t >= P${l}1(PN) Then\n        ${f}.RotateToStart\n        P${l}d = 2\n    End If\n    If P${l}d = 2 And t >= P${l}2(PN) Then\n        ${f}.RotateToEnd\n        P${l}d = 3\n    End If\n    If P${l}d = 3 And t >= P${l}2(PN) + 250 Then\n        ${f}.RotateToStart\n        P${l}d = 4\n    End If`).join("\n")}
    If PPull(PN) <= 0 Then
        PF.WriteLine "f " & PShot(PN) & " " & t & " " & CLng(PB.X * 1000) & " " & CLng(PB.Y * 1000) & " " & CLng(PB.VelY * 10000) & " " & CLng(Abs(LeftFlipper.CurrentAngle) * 1000) & " " & CLng(Abs(RightFlipper.CurrentAngle) * 1000)
    End If
    If t > PMS(PN) And PPull(PN) <= 0 Then
        ProbeNext
    End If
End Sub

${TESTS}`);
}
/** The table with a probe in it that switches the brain on and writes down how it does. log: so many of its decisions come word for word. */
function playing(script, log) {
    script = put(script, "Sub Decide()\n", "Sub Decide()\n    PDecides = PDecides + 1\n"); script = put(script, "    BallIn = False\n    PlaySound \"drain\"\n", "    ProbeBall \"ball\"\n    BallIn = False\n    PlaySound \"drain\"\n"); script = put(script, "    Serve Plunger.CreateBall\n", "    Serve Plunger.CreateBall\n    PScore = Score\n    PFrom = GameTime\n    PCaught = 0\n    PDecides = 0\n"); script = put(script, "    Dim fso, f, n\n    Idle\n", "    Dim fso, f, n\n    ProbeInit\n    Idle\n    Probe.Enabled = True\n");
    script = put(script, "        Fires(i) = v\n    Next\nEnd Sub\n", `        Fires(i) = v\n    Next\n    If PLogged < ${log} And BallIn Then\n        If by > 1450 And bx < 860 Then\n            PLogged = PLogged + 1\n            PText = PText & "d " & GameTime & " " & bx & " " & by & " " & vx & " " & vy & " " & lampA & " " & lampB & " " & upL & " " & upR & " " & Fires(40) & " " & Fires(41) & vbCrLf\n        ElseIf PText <> "" Then\n            PF.Write PText & "gap" & vbCrLf\n            PText = ""\n        End If\n    End If\nEnd Sub\n`);
    return put(script, TESTS, `Dim PF, PDecides, PLogged, PText, PScore, PFrom, PCaught, PWas\nSub ProbeInit()\n${FILE("    PDecides = 0\n    PLogged = 0\n    PText = \"\"\n    PScore = 0\n    PFrom = 0\n    PCaught = 0\n    PWas = \"\"")}\nEnd Sub\nSub ProbeBall(word)\n    PF.WriteLine word & " " & (GameTime - PFrom) & " " & (Score - PScore) & " " & PCaught & " " & PDecides\nEnd Sub\nSub Probe_Timer()\n    If FlyDoes = "caught" And PWas <> "caught" Then\n        PCaught = PCaught + 1\n    End If\n    PWas = FlyDoes\n    If GameTime > 1500 And Not Brains Then\n        BrainOn\n    End If\n    If GameTime > ${secs * 1000} Then\n        If BallIn And Playing Then\n            ProbeBall "last"\n        End If\n        PF.WriteLine "end"\n        PF.Close\n        Probe.Enabled = False\n        QuitPlayer 2\n    End If\nEnd Sub\n\n${TESTS}`);
}

const model = async (n) => new Uint8Array(fs.readFileSync(KIT + "models/" + n + ".glb")); model.colours = await decodePng(new Uint8Array(fs.readFileSync(KIT + "models/Textures/colormap.png"))); model.licence = fs.readFileSync(KIT + "LICENSE.md", "utf8");
const top = fs.mkdtempSync(path.join(os.tmpdir(), "town-measure-")), numbers = (await townTable({ model }, { scale: 0.2 })).plan.brain; if (numbers.length !== COUNT) throw new Error("the table has no brain");
async function run(name, change, every) {
    const d = await townTable({ model }, { scale: 0.2 }), dir = path.join(top, name), user = path.join(dir, "user"); d.script = change(d.script); d.parts.push(["timer", { name: "Probe", at: [60, 2140], every, timer: 0 }, undefined]); fs.mkdirSync(user, { recursive: true }); fs.mkdirSync(path.join(dir, "pref")); fs.writeFileSync(path.join(dir, "town.vpx"), await vpxFile(d, { deflate })); fs.writeFileSync(path.join(dir, "vpx.ini"), "[Frontend]\nSetupDone = 1\n\n[Player]\nFullScreen = 0\nWidth = 320\nHeight = 180\nSyncMode = 0\nDisableAO = 1\n");
    await new Promise((done) => { const p = spawn(program, ["-Ini", path.join(dir, "vpx.ini"), "-PrefPath", path.join(dir, "pref"), "-Play", path.join(dir, "town.vpx")], { cwd: path.dirname(path.resolve(program)), stdio: "ignore", timeout: (secs + 40) * 1000 }); p.on("close", done); p.on("error", (e) => { console.error(String(e.message)); done(); }); });
    const file = path.join(user, "probe.txt"), told = fs.existsSync(file) ? fs.readFileSync(file, "latin1").split(/\r?\n/).map((l) => l.trim().split(/\s+/)) : []; if (!told.some((l) => l[0] === "end")) throw new Error(`${name}: the table did not get to the end`); return told;
}
const every = SHOTS.map(([from, ms, side, press], i) => ({ i, from, ms, side, press })).concat(PULLS.map((pull, k) => ({ i: 100 + k, from: [894, 1925, 0, 0], ms: 400, pull }))), jobs = [...Array.from({ length: 2 }, (_, k) => () => run("shots" + k, (s) => shooting(s, every.filter((e, n) => n % 2 === k)), 10)), ...Array.from({ length: 4 }, (_, k) => () => run("brain" + k, (s) => playing(s, k ? 0 : 500), 5))], got = []; let next = 0;
await Promise.all(Array.from({ length: atOnce }, async () => { while (next < jobs.length) { const k = next++; got[k] = await jobs[k](); } })); fs.rmSync(top, { recursive: true, force: true });

// ---- the balls that were shot
const rows = {}; for (const l of [...got[0], ...got[1]]) if (l[0] === "f") (rows[l[1]] = rows[l[1]] || []).push(l.slice(2).map(Number)); const RAD = Math.PI / 180, one = (v) => Math.round(v * 10) / 10;
const again = (from, press, end) => { const s = new TableSim({ rand: () => 0.5, fly: false }).put(...from), on = (w, t) => !!w && ((t > w[0] && t <= w[1]) || (t > w[2] && t <= w[2] + 250)), out = [null]; for (let t = 1; t <= end && s.ball.in; t++) { s.step(on(press.left, t), on(press.right, t)); out.push([s.ball.x, s.ball.y, s.flips[0].ang / RAD, s.flips[1].ang / RAD]); } return out; };
const flights = SHOTS.map(([from, , side, asked], i) => {
    const r = rows[i], end = r[r.length - 1][0]; let press = asked ? asked.slice() : null; if (press) { const off = (p) => { const s = again(from, { [side]: p }, end); return r.reduce((a, q) => a + (s[q[0]] ? Math.min(4, Math.abs(q[side === "left" ? 4 : 5] / 1000 - s[q[0]][side === "left" ? 2 : 3])) : 0), 0); }; for (let turn = 0; turn < 2; turn++) press.forEach((_, k) => { let best = [1e9, 0]; for (let d = -3; d <= 14; d++) { const p = press.slice(); p[k] += d; const o = off(p); if (o < best[0] - 1e-9) best = [o, d]; } press[k] += best[1]; }); }
    const s = again(from, { [side]: press }, end); let holds = end; for (const q of r) if (!s[q[0]] || Math.hypot(q[1] / 1000 - s[q[0]][0], q[2] / 1000 - s[q[0]][1]) > 15) { holds = q[0] - 10; break; } console.log(`ball ${i} from ${from.join(", ")}${press ? `, ${side} button at ${press.join(", ")}` : ""}: the two keep together for ${holds} of ${end} ms`); return { from, ...(press ? { [side]: press } : {}), holds, was: r.filter((q, k) => k % 2 === 1).map((q) => [q[0], one(q[1] / 1000), one(q[2] / 1000)]) };
});
const pulls = PULLS.map((ms, k) => [ms, +Math.max(...rows[100 + k].filter((q) => q[2] / 1000 > 1500).map((q) => -q[3] / 10000), 0).toFixed(2)]); console.log("a pull of so many ms sends it off at: " + pulls.map((p) => p.join(": ")).join("  "));

// ---- the brain's own games
const balls = [], asked = []; let went = 0; for (const l of got.slice(2).flat()) { if (l[0] === "ball" || l[0] === "last") balls.push({ ms: +l[1], points: +l[2], caught: +l[3], lost: l[0] === "ball" }); if (l[0] === "ball" || l[0] === "last") went += +l[4]; if (l[0] === "d") asked.push(l.slice(1).map(Number)); if (l[0] === "gap") asked.push(null); }
const time = balls.reduce((a, b) => a + b.ms, 0), sum = (f) => balls.reduce((a, b) => a + f(b), 0), brain = { minutes: +(time / 60000).toFixed(2), balls: balls.length, lost: sum((b) => (b.lost ? 1 : 0)), points: sum((b) => b.points), caught: sum((b) => b.caught), aSecond: +(went / time * 1000).toFixed(1) };
console.log(`the brain: ${brain.points} points in ${brain.minutes} minutes with ${brain.balls} balls, ${brain.lost} of them lost; the fly caught ${brain.caught} times; ${brain.aSecond} decisions a second`); console.log("ball by ball: " + balls.map((b) => `${b.points} in ${(b.ms / 1000).toFixed(0)} s${b.lost ? "" : " and still in play"}`).join("; "));
if (cli.flags.has("--write")) { const day = new Date().toISOString().slice(0, 10), kept = []; let had = null; for (const a of asked) { if (a === null) { had = null; continue; } if (had === null || a[0] - had !== 10) kept.push(null); had = a[0]; kept.push([...a.slice(1, 5).map((v) => +v.toPrecision(9)), a[5], a[6], +a[7].toPrecision(9), +a[8].toPrecision(9), +a[9].toPrecision(9), +a[10].toPrecision(9)]); }
    fs.writeFileSync(OUT, `{ "generatedFrom": "tools/ship/measureTownTable.mjs --vpx <Visual Pinball> --write", "about": "What Visual Pinball itself did with the town's table on ${day}, measured by tools/ship/measureTownTable.mjs. flights: a ball set at x, y with a speed, when a button's flipper really moved (ms), where the ball was (ms, x, y), and for how long the simulated one stays within 15 lengths of it. pulls: ms, and the speed the ball leaves with. brain: its own games there. asked: what the brain in the table saw a hundredth of a second apart (x, y, vx, vy, Ada's lamp, Bo's, how far up each flipper is) and how strongly its two Giant Fibers then fired, right and left; null: a new beginning.",\n"day": "${day}",\n"flights": [\n${flights.map((f) => JSON.stringify(f)).join(",\n")}\n],\n"pulls": ${JSON.stringify(pulls)},\n"brain": ${JSON.stringify(brain)},\n"asked": [\n${kept.map((k) => JSON.stringify(k)).join(",\n")}\n]\n}\n`); console.log(`written: ${kept.filter(Boolean).length} decisions, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`); } else console.log("report only: --write keeps it");
