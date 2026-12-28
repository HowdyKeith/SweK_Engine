// WebGLEngine/ai-bridge/gameKeys.js -- 2026-12-27 -- THE FLY'S KEYS: when its giant fibre fires (ui/flyReact.mjs), a movement key is held for a moment in ONE window that the owner chose.
//
// arm(): after a few seconds, whatever window is in front is remembered; a browser, a terminal, an editor or the file manager is refused. press(keys): only while that same window is in front, only
// w a s d space, at most once in `gap`, and not after `lasts`. 2026-12-28 -- go({ hold, turn }): the fly walks about (ui/flyWalk.mjs): holds these keys and no others from now on, and turns the mouse sideways by so many counts (and, for the one that flies, ui/flyGlide.mjs, `tilt`: up or down). It must be said again and
// again: LEASE without a word, another window in front, or the helper's own end, and every key is let go. Windows (SendInput with scan codes, which games read) and Linux with X (xdotool). Gate: tools/ship/flyKeys-selfcheck.mjs.
"use strict";
const { spawn } = require("child_process");

const KEYS = { w: { scan: 0x11, x: "w" }, a: { scan: 0x1e, x: "a" }, s: { scan: 0x1f, x: "s" }, d: { scan: 0x20, x: "d" }, space: { scan: 0x39, x: "space" } };
const NOT_A_GAME = /^(explorer|cmd|powershell|pwsh|windowsterminal|conhost|openconsole|wt|chrome|msedge|firefox|brave|opera|vivaldi|chromium.*|code|devenv|notepad.*|node|searchhost|startmenuexperiencehost|.*terminal.*|konsole|xterm|alacritty|kitty|nautilus|dolphin|gedit|kate)$/i;
const HOLD = 250, LEASE = 700, FARTHEST = 6000;   // milliseconds; counts of the mouse at once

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
  public static void Turn(int dx, int dy) { var a = new IN[1]; a[0].type = 0; a[0].u.mi.dx = dx; a[0].u.mi.dy = dy; a[0].u.mi.flags = 1u; SendInput(1, a, Marshal.SizeOf(typeof(IN))); }
  public static void Key(ushort scan, bool up) { var a = new IN[1]; a[0].type = 1; a[0].u.ki.scan = scan; a[0].u.ki.flags = up ? 10u : 8u; SendInput(1, a, Marshal.SizeOf(typeof(IN))); }
}
"@
$held = @()
function Hold($want) { foreach ($s in $script:held) { if ($want -notcontains $s) { [Fly]::Key($s, $true) } }; foreach ($s in $want) { if ($script:held -notcontains $s) { [Fly]::Key($s, $false) } }; $script:held = @($want) }
try { while (($line = [Console]::In.ReadLine()) -ne $null) {
  $p = $line.Split(" "); $h = [Fly]::GetForegroundWindow()
  if ($p[0] -eq "FRONT") { $id = 0; [void][Fly]::GetWindowThreadProcessId($h, [ref]$id); $n = (Get-Process -Id $id -ErrorAction SilentlyContinue).ProcessName; [Console]::Out.WriteLine("$h $n") }
  elseif ($p[0] -eq "PRESS") {
    if ("$h" -ne $p[1]) { [Console]::Out.WriteLine("AWAY") } else { $scans = $p[2].Split(",") | ForEach-Object { [uint16]$_ }; foreach ($s in $scans) { [Fly]::Key($s, $false) }; Start-Sleep -Milliseconds ([int]$p[3]); foreach ($s in $scans) { [Fly]::Key($s, $true) }; [Console]::Out.WriteLine("PRESSED") }
  }
  elseif ($p[0] -eq "GO") {
    if ("$h" -ne $p[1]) { Hold @(); [Console]::Out.WriteLine("AWAY") } else {
      if ($p[2] -eq "-") { Hold @() } else { Hold @($p[2].Split(",") | ForEach-Object { [uint16]$_ }) }
      $x = [int]$p[3]; $y = [int]$p[4]; $k = [Math]::Min(16, [Math]::Ceiling([Math]::Max([Math]::Abs($x), [Math]::Abs($y)) / 20)); $a = 0; $b = 0
      for ($i = 1; $i -le $k; $i++) { $c = [int][Math]::Truncate($x * $i / $k); $d = [int][Math]::Truncate($y * $i / $k); [Fly]::Turn($c - $a, $d - $b); $a = $c; $b = $d; Start-Sleep -Milliseconds 5 }
      [Console]::Out.WriteLine("WENT")
    }
  }
  elseif ($p[0] -eq "FREE") { Hold @(); [Console]::Out.WriteLine("FREED") }
} } finally { Hold @() }`;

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
        go: async (id, keys, turn, tilt = 0) => (await ask(`GO ${id} ${keys.map((k) => KEYS[k].scan).join(",") || "-"} ${turn} ${tilt}`)) === "WENT",
        free: async () => { if (child) await ask("FREE"); },
        leave() { if (child) { child.stdin.end(); gone(); } },
    };
}

function xorg() {
    const ask = (what, args) => new Promise((done) => { let out = ""; const p = spawn(what, args); p.stdout.on("data", (d) => { out += d; }); p.on("error", () => done(null)); p.on("close", (c) => done(c === 0 ? out.trim() : null)); }), run = (...args) => ask("xdotool", args);
    const id = () => run("getactivewindow"); let held = [];
    const hold = async (want) => { const up = held.filter((k) => !want.includes(k)), down = want.filter((k) => !held.includes(k)); held = [...want]; if (up.length) await run("keyup", ...up.map((k) => KEYS[k].x)); if (down.length) await run("keydown", ...down.map((k) => KEYS[k].x)); };
    return {
        front: async () => { const i = await id(); if (!i) return null; const name = (await run("getwindowclassname", i)) || ((await ask("xprop", ["-id", i, "WM_CLASS"])) || "").split('"')[3]; return name ? { id: i, name } : null; },
        press: async (want, keys, ms) => { if ((await id()) !== want) return false; const names = keys.map((k) => KEYS[k].x); if ((await run("keydown", ...names)) === null) return false; await new Promise((r) => setTimeout(r, ms)); await run("keyup", ...names); return true; },
        go: async (want, keys, turn, tilt = 0) => { if ((await id()) !== want) { await hold([]); return false; } await hold(keys); const k = Math.min(16, Math.ceil(Math.max(Math.abs(turn), Math.abs(tilt)) / 20)); for (let i = 1, a = 0, b = 0; i <= k; i++) { const c = Math.trunc(turn * i / k), d = Math.trunc(tilt * i / k); if ((await run("mousemove_relative", "--", String(c - a), String(d - b))) === null) return false; a = c; b = d; } return true; },
        free: () => hold([]), leave() { hold([]); },
    };
}

function createGameKeys({ platform = process.platform, os = null, wait = 5000, gap = 1000, lasts = 600000, now = Date.now } = {}) {
    const hand = os || (platform === "win32" ? windows() : platform === "linux" ? xorg() : null);
    let armed = null, turn = 0, busy = false, last = 0, lease = null, holds = false, line = Promise.resolve();
    const free = () => { clearTimeout(lease); if (!holds) return; holds = false; line = line.then(() => hand.free()).catch(() => {}); };
    const off = () => { turn++; armed = null; free(); if (hand) { const t = turn; line = line.then(() => { if (turn === t) hand.leave(); }); } };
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
        async go(plan) {
            const keys = plan && Array.isArray(plan.hold) ? plan.hold : null, by = plan ? plan.turn : NaN, tilt = plan && plan.tilt !== undefined ? plan.tilt : 0; if (!keys || keys.length > 2 || new Set(keys).size !== keys.length || !keys.every((k) => Object.hasOwn(KEYS, k)) || !Number.isInteger(by) || Math.abs(by) > FARTHEST || !Number.isInteger(tilt) || Math.abs(tilt) > FARTHEST) return { ok: false, error: "not something the fly does" };
            if (!armed || now() >= armed.until) { armed = null; free(); return { ok: false, armed: false, error: "not armed" }; }
            const mine = turn, id = armed.id; clearTimeout(lease); lease = setTimeout(free, LEASE); if (lease.unref) lease.unref(); holds = true; let did = false; line = line.then(async () => { did = turn === mine && await hand.go(id, keys, by, tilt); }).catch(() => {}); await line; return { ok: true, went: did, ...(did ? {} : { why: "the game is not in front" }) };
        },
        disarm() { off(); return { ok: true }; },
    };
}

module.exports = { createGameKeys, NOT_A_GAME, PS, LEASE };
