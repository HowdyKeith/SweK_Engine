// WebGLEngine/ai-bridge/gameKeys.js -- 2026-12-27 -- THE FLY'S KEYS: when its giant fibre fires (ui/flyReact.mjs), a movement key is held for a moment in ONE window that the owner chose.
//
// arm(): after a few seconds, whatever window is in front is remembered; a browser, a terminal, an editor or the file manager is refused. press(keys): only while that same window is in front, only
// w a s d space, at most once in `gap`, and not after `lasts`. Windows (SendInput with scan codes, which games read) and Linux with X (xdotool). Gate: tools/ship/flyKeys-selfcheck.mjs.
"use strict";
const { spawn } = require("child_process");

const KEYS = { w: { scan: 0x11, x: "w" }, a: { scan: 0x1e, x: "a" }, s: { scan: 0x1f, x: "s" }, d: { scan: 0x20, x: "d" }, space: { scan: 0x39, x: "space" } };
const NOT_A_GAME = /^(explorer|cmd|powershell|pwsh|windowsterminal|conhost|openconsole|wt|chrome|msedge|firefox|brave|opera|vivaldi|chromium.*|code|devenv|notepad.*|node|searchhost|startmenuexperiencehost|.*terminal.*|konsole|xterm|alacritty|kitty|nautilus|dolphin|gedit|kate)$/i;
const HOLD = 250;

// One PowerShell that stays: a new one for every jump would take longer than the thing takes to arrive.
const PS = String.raw`
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Fly {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [StructLayout(LayoutKind.Sequential)] public struct KI { public ushort vk; public ushort scan; public uint flags; public uint time; public IntPtr extra; }
  [StructLayout(LayoutKind.Sequential)] public struct MI { public int dx; public int dy; public uint data; public uint flags; public uint time; public IntPtr extra; }
  [StructLayout(LayoutKind.Explicit)] public struct U { [FieldOffset(0)] public MI mi; [FieldOffset(0)] public KI ki; }
  [StructLayout(LayoutKind.Sequential)] public struct IN { public uint type; public U u; }
  [DllImport("user32.dll")] public static extern uint SendInput(uint n, IN[] i, int size);
  public static void Key(ushort scan, bool up) { var a = new IN[1]; a[0].type = 1; a[0].u.ki.scan = scan; a[0].u.ki.flags = up ? 10u : 8u; SendInput(1, a, Marshal.SizeOf(typeof(IN))); }
}
"@
while (($line = [Console]::In.ReadLine()) -ne $null) {
  $p = $line.Split(" "); $h = [Fly]::GetForegroundWindow()
  if ($p[0] -eq "FRONT") { $id = 0; [void][Fly]::GetWindowThreadProcessId($h, [ref]$id); $n = (Get-Process -Id $id -ErrorAction SilentlyContinue).ProcessName; [Console]::Out.WriteLine("$h $n") }
  elseif ($p[0] -eq "PRESS") {
    if ("$h" -ne $p[1]) { [Console]::Out.WriteLine("AWAY") } else { $scans = $p[2].Split(",") | ForEach-Object { [uint16]$_ }; foreach ($s in $scans) { [Fly]::Key($s, $false) }; Start-Sleep -Milliseconds ([int]$p[3]); foreach ($s in $scans) { [Fly]::Key($s, $true) }; [Console]::Out.WriteLine("PRESSED") }
  }
}`;

function windows() {
    let child = null, waiting = [], buf = "";
    const gone = (who) => { if (who && who !== child) return; child = null; for (const w of waiting.splice(0)) w(""); };   // an old helper closing says nothing about the new one
    const ask = (line) => new Promise((done) => {
        if (!child) {
            buf = ""; child = spawn("powershell", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(PS, "utf16le").toString("base64")], { windowsHide: true, stdio: ["pipe", "pipe", "ignore"] });
            const me = child; me.on("error", () => gone(me)); me.on("close", () => gone(me)); me.stdin.on("error", () => {});
            child.stdout.on("data", (d) => { buf += d; let i; while ((i = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, i).trim(); buf = buf.slice(i + 1); const w = waiting.shift(); if (w) w(l); } });
        }
        const me = child, t = setTimeout(() => { if (child === me) { me.stdin.end(); gone(); } }, 15000);   // no answer: it ends when it next reads, and whoever waits is told now
        waiting.push((l) => { clearTimeout(t); done(l); }); child.stdin.write(line + "\n");
    });
    return {
        front: async () => { const [id, ...name] = (await ask("FRONT")).split(" "); return id && id !== "0" ? { id, name: name.join(" ") } : null; },
        press: async (id, keys, ms) => (await ask(`PRESS ${id} ${keys.map((k) => KEYS[k].scan).join(",")} ${ms}`)) === "PRESSED",
        leave() { if (child) { child.stdin.end(); gone(); } },
    };
}

function xorg() {
    const run = (...args) => new Promise((done) => { let out = ""; const p = spawn("xdotool", args); p.stdout.on("data", (d) => { out += d; }); p.on("error", () => done(null)); p.on("close", (c) => done(c === 0 ? out.trim() : null)); });
    const id = () => run("getactivewindow");
    return {
        front: async () => { const i = await id(); if (!i) return null; const name = await run("getwindowclassname", i); return name ? { id: i, name } : null; },
        press: async (want, keys, ms) => { if ((await id()) !== want) return false; const names = keys.map((k) => KEYS[k].x); if ((await run("keydown", ...names)) === null) return false; await new Promise((r) => setTimeout(r, ms)); await run("keyup", ...names); return true; },
        leave() {},
    };
}

function createGameKeys({ platform = process.platform, os = null, wait = 5000, gap = 1000, lasts = 600000, now = Date.now } = {}) {
    const hand = os || (platform === "win32" ? windows() : platform === "linux" ? xorg() : null);
    let armed = null, turn = 0, busy = false, last = 0;
    const off = () => { turn++; armed = null; if (hand) hand.leave(); };
    return {
        status: () => ({ ok: true, can: !!hand, armed: !!armed && now() < armed.until, window: armed ? armed.name : "" }),
        async arm() {
            if (!hand) return { ok: false, error: "keys can be pressed on Windows, and on Linux with xdotool" };
            const n = ++turn; armed = null; await hand.front();   // wakes the helper, so that the wait is the wait
            await new Promise((r) => setTimeout(r, wait)); if (n !== turn) return { ok: false, error: "called off" };
            const f = await hand.front(); if (n !== turn) return { ok: false, error: "called off" };
            if (!f) return { ok: false, error: platform === "linux" ? "no window was found (is xdotool installed?)" : "no window was found" };
            if (!f.name || NOT_A_GAME.test(f.name)) return { ok: false, error: `the window in front was ${f.name || "unknown"}, not a game. Press the button, then click in the game` };
            armed = { id: f.id, name: f.name, until: now() + lasts }; return { ok: true, window: f.name };
        },
        async press(keys) {
            const list = Array.isArray(keys) ? keys : []; if (!list.length || list.length > 2 || !list.every((k) => Object.hasOwn(KEYS, k))) return { ok: false, error: "not a key the fly has" };
            if (!armed || now() >= armed.until) { armed = null; return { ok: false, armed: false, error: "not armed" }; }
            if (busy || now() - last < gap) return { ok: true, pressed: false, why: "too soon" };
            busy = true; last = now(); try { const did = await hand.press(armed.id, list, HOLD); return { ok: true, pressed: did, ...(did ? {} : { why: "the game is not in front" }) }; } finally { busy = false; }
        },
        disarm() { off(); return { ok: true }; },
    };
}

module.exports = { createGameKeys, NOT_A_GAME, PS };
