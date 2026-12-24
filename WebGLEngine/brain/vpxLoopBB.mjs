// WebGLEngine/brain/vpxLoopBB.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND BB, the same match on a VPX that does not pause when its window loses the focus (brain/VPX_LOOP_BB_WIP.md,
// registered at 89b7a6aca, before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopBB.mjs; the gates are
// tools/ship/vpxLoopBB-selfcheck.mjs (pure) and tools/ship/vpxLoopBBRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round AA's is IMPORTED, unchanged: the game's clock, the ball book, the link's verdict, the reading of the pauses, and the readings of ten rows, which this round only names anew. What is new is
// the register's section 1:
//   * the revision read from what the program's own `-v` says;
//   * WHO IS IN FRONT: the samples of the front helper made into stretches, and what is read inside them (the pauses, the record gaps, the pairs, the balls);
//   * the PowerShell texts of the two helpers (text only; the command runs them);
//   * the rows BV, BF and BP, the order of the rows, and the words.
//
// DECIDED WHILE BUILDING, before any run on VPX, and none of it moves a registered number:
//   * A PAUSE THAT COMES INTO THE FOCUS TEST IS ITS ANSWER, so that test is not done again: BF misses, the loop waits for the game as Round AA's does, and the match is played. "A test done again at most
//     twice more" is read as Round AA's two tests, stage F and the link test. Three focus tests that pause would have ended the job with no ball, and the register says that BF stops nothing.
//   * A `-v` that names no revision is asked once more (the first start of a new program can be slow); if it names none again nothing is played, and BV is MISSED: the register asks for a revision to be named.
//   * A sample speaks for the time to the next one, at the longest 2 s: where the helper was silent for longer nobody knows who was in front, and it is not counted as away.
//   * BP counts every pair with its press and its end in the background, the link test's too, should somebody be using the computer then.
//   * The record gaps are on the game's clock, and the gap that a pause leaves is not one of them.
//   * A PAIR OF THE LINK TEST THAT NO RECORD COULD READ IS SENT AGAIN, at most 5 more in all. A pair needs a record 0.4 to 0.6 s after its release; when the machine stops for a moment there is none, and Round
//     AA's loop then had 19 pairs, said that the link test was not run and played nothing. Such a pair is neither good nor lost. BL still asks for 20 that were read. (Found by this round's own Run gate.)
//   * A locked screen, or no window in front at all, is "not in front".
"use strict";
import { BOUNDS, median } from "./vpxLoop.mjs";
import { Z1_WORDS, linkCounts } from "./vpxLoopZ.mjs";
import { PLAYERS_AA, scoreRowsAA, readPauses } from "./vpxLoopAA.mjs";

export const REGISTRATION_BB = Object.freeze({ file: "brain/VPX_LOOP_BB_WIP.md", commit: "89b7a6aca", sha256: "cd86b46b3ef8665706a390f11b0fabb21cc678344339454f295b273c1d5fa978" });
export const VPX_DIR_BB = "vpx7468", REVISION_BB = 7447, OLD_VPX = "the old VPX";
/** windowMs: how long our window stays. pairs: sent during it. settleMs: from the window's coming up to the first pair (the front helper looks twice a second). everyMs, holeMs: the samples. nearMs: BF's 1 s. */
export const FOCUS_BB = Object.freeze({ windowMs: 12000, pairs: 5, settleMs: 1000, everyMs: 500, holeMs: 2000, nearMs: 1000, title: "SweK focus test" });
export const BOUNDS_BB = Object.freeze({ BFms: 25 });
export const AGAIN_BB = 5;   // link-test pairs sent in place of those that could not be read
export const MIN_BB = Object.freeze({ BF: 10, BP: 3 });
export const FORECAST_BB = Object.freeze({ BV: 95, B0: 88, BC: 93, BL: 93, BF: 88, BP: 90, BQ: 90, BU: 90, BN: 82, B1: Object.freeze({ LONGER: 6, CANNOT: 70, SHORTER: 24 }), B2: 90, B3: 15, B4: 10, BR: 90, BT: 92 });
export const ROW_IDS_BB = Object.freeze(["BV", "B0", "BC", "BL", "BF", "BP", "BQ", "BU", "BN", "B1", "B2", "B3", "B4", "BR", "BT"]);
/** The rows whose reading is Round AA's, word for word. */
export const FROM_AA = Object.freeze({ B0: "A0", BC: "AC", BL: "AL", BQ: "AP", BU: "AU", BN: "AN", B1: "A1", B2: "A2", B3: "A3", B4: "A4", BR: "AR", BT: "AT" });

// ---- the build -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** What `-v` says -> its revision, or null: "VPX - v10.9.0 Beta (Rev. 7468 (24fe1d6c7), windows BGFX 64bits)". */
export function revisionOf(text) { const m = /\bRev\.\s*(\d+)/.exec(String(text || "")); return m ? Number(m[1]) : null; }

// ---- who is in front -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** samples: [ms, 1 in front | 0 not], in order -> the stretches [from, to] in which VPX was not in front, cut to fromMs..toMs. The last sample speaks for holeMs at the longest, like every other. */
export function awayStretches(samples, fromMs, toMs) {
    const out = [], s = samples || [];
    for (let i = 0; i < s.length; i++) {
        if (s[i][1]) continue;
        const next = i + 1 < s.length ? s[i + 1][0] : toMs, end = Math.min(toMs, Math.min(next, s[i][0] + FOCUS_BB.holeMs)), from = Math.max(fromMs, s[i][0]);
        if (end <= from) continue;
        const last = out[out.length - 1];
        if (last && last[1] === from) last[1] = end; else out.push([from, end]);
    }
    return out;
}
const lengthS = (st) => st.reduce((a, [f, t]) => a + t - f, 0) / 1000, holds = (st, from, to) => st.some(([f, t]) => from >= f && to <= t), touches = (st, from, to) => st.some(([f, t]) => from < t && to > f);
/** From the focus test to the end of the play; null when the flight never came to that test. */
export const awayOf = (rec) => (rec.focus && Number.isFinite(rec.focus.fromMs) ? awayStretches((rec.front || {}).samples, rec.focus.fromMs, rec.endMs) : null);
/** ticks: { ms: [when each record was read], gap: [its gap to the one before, ms] } -> the medians of the gaps read inside the stretches and outside them, from fromMs on. */
export function tickSplit(ticks, stretches, fromMs) {
    const a = [], b = []; let k = 0;
    for (let i = 0; i < ticks.ms.length; i++) {
        const t = ticks.ms[i]; if (t < fromMs) continue;
        while (k < stretches.length && stretches[k][1] <= t) k++;
        (k < stretches.length && t >= stretches[k][0] ? a : b).push(ticks.gap[i]);
    }
    return { away: { n: a.length, medianMs: a.length ? median(a) : null }, front: { n: b.length, medianMs: b.length ? median(b) : null } };
}
/** The pauses that begin while VPX is not in front, or within 1 s of the beginning of such a stretch. */
export const pausesAway = (pauses, stretches) => (pauses || []).filter((p) => stretches.some(([f, t]) => p.fromMs >= f - FOCUS_BB.nearMs && p.fromMs <= t));
/** The pairs whose press, release and end all lie in one stretch. */
export const pairsAway = (pairs, stretches) => (pairs || []).filter((p) => Number.isFinite(p.downMs) && Number.isFinite(p.endMs) && holds(stretches, p.downMs, p.endMs));
/** Described: the counted balls played wholly in front, and those not, by player. b.ms: [from, to] on the loop's clock. */
export function ballsByFront(balls, stretches) {
    const out = {};
    for (const p of PLAYERS_AA) {
        const v = (balls || []).filter((b) => b.player === p && (b.end === "drain" || b.end === "limit") && b.ms), part = (f) => { const s = v.filter(f).map((b) => b.inPlayS); return { n: s.length, median: s.length ? median(s) : null }; };
        out[p] = { front: part((b) => !touches(stretches, b.ms[0], b.ms[1])), not: part((b) => touches(stretches, b.ms[0], b.ms[1])) };
    }
    return out;
}

// ---- the helpers' texts --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// PowerShell for `-Command`, with no double quote in it (~ stands for it inside the C#). Both are C# 5, which is what Windows' own PowerShell compiles.
const typed = (cs) => `$ErrorActionPreference='Stop'; Add-Type -TypeDefinition ('${cs.join(" ")}'.Replace('~',[string][char]34));`;
/** Twice a second until process pid is gone (or maxS): `FRONT 1` when the foreground window is that process's, else `FRONT 0`. NOTHING ELSE about the window in front is read: no title, no program. */
export function frontScript(pid, maxS = 3900) {
    if (!Number.isInteger(pid) || pid <= 0) throw new Error("vpxLoopBB: the front helper needs a process id");
    return typed([
        "using System; using System.Diagnostics; using System.Threading; using System.Runtime.InteropServices;",
        "public static class SwekFront {",
        "  [DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow();",
        "  [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);",
        "  public static void Watch(int pid, int everyMs, int maxS) {",
        "    Process q = Process.GetProcessById(pid); Stopwatch w = Stopwatch.StartNew();",
        "    while (!q.HasExited && w.Elapsed.TotalSeconds < maxS) {",
        "      uint f = 0; IntPtr h = GetForegroundWindow(); if (h != IntPtr.Zero) GetWindowThreadProcessId(h, out f);",
        "      Console.Out.WriteLine(f == (uint)pid ? ~FRONT 1~ : ~FRONT 0~); Console.Out.Flush(); Thread.Sleep(everyMs);",
        "    }",
        "  }",
        "}",
    ]) + ` [SwekFront]::Watch(${pid},${FOCUS_BB.everyMs},${maxS})`;
}
/** Our own small window: it comes up, asks for the focus for its first second (it does not take it by any trick), says `FOCUS shown=<0|1> front=<0|1>`, stays ms, closes itself and says `FOCUS closed`. */
export function focusScript(ms = FOCUS_BB.windowMs) {
    if (!Number.isInteger(ms) || ms <= 0 || ms > 60000) throw new Error("vpxLoopBB: the focus window stays between 1 ms and 60 s");
    return "Add-Type -AssemblyName System.Windows.Forms; " + typed([
        "using System; using System.Runtime.InteropServices;",
        "public static class SwekFocus {",
        "  [DllImport(~user32.dll~)] public static extern IntPtr GetForegroundWindow();",
        "  [DllImport(~user32.dll~)] public static extern bool SetForegroundWindow(IntPtr h);",
        "  [DllImport(~user32.dll~)] public static extern bool ShowWindow(IntPtr h, int how);",
        "  [DllImport(~user32.dll~)] public static extern bool IsWindowVisible(IntPtr h);",
        "}",
    ]) + [
        " $f=New-Object System.Windows.Forms.Form;",
        `$f.Text='${FOCUS_BB.title}'; $f.Width=460; $f.Height=140; $f.StartPosition='CenterScreen'; $f.MinimizeBox=$false; $f.MaximizeBox=$false;`,
        `$l=New-Object System.Windows.Forms.Label; $l.Dock='Fill'; $l.TextAlign='MiddleCenter'; $l.Text='SweK is testing whether VPX plays on without the focus. This window closes itself in ${Math.round(ms / 1000)} seconds.'; $f.Controls.Add($l);`,
        "$f.Show(); $h=$f.Handle; [void][SwekFocus]::ShowWindow($h,5); [void][SwekFocus]::ShowWindow($h,5);",   // twice: the first call of a program started hidden is ignored
        "$w=[System.Diagnostics.Stopwatch]::StartNew(); $said=$false;",
        `while (($w.ElapsedMilliseconds -lt ${ms}) -and $f.Visible) {`,
        "[System.Windows.Forms.Application]::DoEvents(); $g=([SwekFocus]::GetForegroundWindow() -eq $h);",
        "if ((-not $said) -and (-not $g)) { $f.Activate(); [void][SwekFocus]::SetForegroundWindow($h); $g=([SwekFocus]::GetForegroundWindow() -eq $h) }",
        "if ((-not $said) -and ($g -or ($w.ElapsedMilliseconds -ge 1000))) { $said=$true; [Console]::Out.WriteLine('FOCUS shown='+[int][SwekFocus]::IsWindowVisible($h)+' front='+[int]$g); [Console]::Out.Flush() }",
        "Start-Sleep -Milliseconds 50 }",
        "$f.Close(); [Console]::Out.WriteLine('FOCUS closed')",
    ].join(" ");
}
/** One line of the front helper -> 1, 0 or null. */
export const frontLine = (line) => { const m = /^FRONT ([01])\s*$/.exec(String(line)); return m ? Number(m[1]) : null; };
/** One line of the window's -> { shown, front }, "closed" or null. */
export const focusLine = (line) => { const m = /^FOCUS shown=([01]) front=([01])\s*$/.exec(String(line)); return m ? { shown: Number(m[1]), front: Number(m[2]) } : /^FOCUS closed\s*$/.test(String(line)) ? "closed" : null; };

// ---- the rows ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const TO_BB = Object.fromEntries(Object.entries(FROM_AA).map(([b, a]) => [a, b]));
/** rec: Round AA's record with revision, found, front: { samples }, focus: { fromMs, pairs }, awayTick: { n, medianMs }, and each pair of link.mended with downMs and endMs. */
export function scoreRowsBB(rec, B = BOUNDS) {
    const aa = scoreRowsAA(rec, B), rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_BB[id], ...extra });
    const bv = !rec.found ? "NOT READ" : Number.isFinite(rec.revision) && rec.revision >= REVISION_BB ? "HELD" : "MISSED";
    const away = awayOf(rec), awayS = away ? lengthS(away) : 0;
    for (const id of ROW_IDS_BB) {
        if (id === "BV") { row(id, bv, bv === "NOT READ" ? `no VPX in ${VPX_DIR_BB}` : Number.isFinite(rec.revision) ? `revision ${rec.revision}` : "-v named no revision"); continue; }
        if (bv === "MISSED" && id !== "BT") { row(id, "NOT READ", "BV missed"); continue; }
        if (id === "BF") {
            if (!away) { row(id, "NOT READ", "the focus test was not reached"); continue; }
            if (awayS < MIN_BB.BF) { row(id, "NOT READ", `VPX was not in front for ${awayS.toFixed(1)} s only`); continue; }
            const p = pausesAway(rec.pauses, away), t = rec.awayTick || { n: 0, medianMs: null }, slow = !(t.n > 0 && t.medianMs <= BOUNDS_BB.BFms);
            row(id, p.length || slow ? "MISSED" : "HELD", `not in front for ${awayS.toFixed(0)} s: ${p.length} pauses began, median record gap ${t.n ? t.medianMs.toFixed(1) + " ms" : "none"} (${t.n})`);
            continue;
        }
        if (id === "BP") {
            if (!away) { row(id, "NOT READ", "the focus test was not reached"); continue; }
            const all = awayStretches((rec.front || {}).samples, -Infinity, rec.endMs), c = linkCounts(pairsAway([...((rec.link || {}).mended || []), ...(rec.focus.pairs || [])], all));
            row(id, c.complete < MIN_BB.BP ? "NOT READ" : c.faulty ? "MISSED" : "HELD", `${c.faulty} of ${c.complete} pairs in the background lost something (left not UP ${c.noLeft}, right not UP ${c.noRight}; STUCK left ${c.stuckLeft}, right ${c.stuckRight})`);
            continue;
        }
        const from = aa.find((r) => r.id === FROM_AA[id]), read = from.status === "NOT READ" ? from.read.replace(/^A[0-9A-Z](?= )/, (x) => TO_BB[x]) : from.read;
        row(id, from.status, read, from.word ? { word: from.word } : {});
    }
    return rows;
}
/** The words, in the register's order. */
export function wordsBB(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {}, balls = rec.balls || [], counted = (p) => balls.filter((b) => b.player === p && (b.end === "drain" || b.end === "limit")).length;
    if (get("BV").status === "MISSED") return "THE VPX THAT WAS STARTED IS THE OLD ONE; NOTHING WAS PLAYED";
    if (get("B0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("BC").status === "MISSED") return "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED";
    if (get("BL").status === "MISSED") return "THE MENDED LINK LOST A FLIPPER ON THIS VPX; NO BALL WAS PLAYED";
    if (get("BN").status !== "HELD") {
        const paused = readPauses(rec).reduce((a, p) => a + p.s, 0), away = lengthS(awayStretches((rec.front || {}).samples, (rec.startup || {}).unpauseMs ?? 0, rec.endMs));
        return `TOO FEW BALLS WERE PLAYED TO ASK (${PLAYERS_AA.map((p) => `${p} ${counted(p)}`).join(", ")} per player; void: ${balls.filter((b) => b.end === "void").length}; paused for ${paused.toFixed(0)} s; not in front for ${away.toFixed(0)} s; ended: ${rec.ended || "unknown"})`;
    }
    if (get("BQ").status === "MISSED") return "A PAUSE WAS NOT SEEN AS ONE; NO PLAYER WAS JUDGED";
    if (get("BU").status !== "HELD") return "A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED";
    return Z1_WORDS[get("B1").word];
}
