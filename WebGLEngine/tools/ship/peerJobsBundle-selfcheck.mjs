// WebGLEngine/tools/ship/peerJobsBundle-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/peerJobsBundle-selfcheck.mjs      (real local git repositories and the real command; no network)
//
// THE GATE OF tools/ship/peerJobsBundle.mjs and of `watch --bundles` and `bundle` in tools/ship/peerJobsCmd.mjs: a bundle from the Downloads folder is shown, and pushed on "y".
//   1 WHAT IS OFFERED AND WHAT IS REFUSED   2 THE PUSH   3 THE REAL WATCHER   4 `bundle`
// SABOTAGE LOG (2026-12-28; 22 edits, one at a time, each in a folder of its own, beside a run with no edit that is green): all 22 red by a named check. The module: any branch | writing over not refused |
//   push by force | control characters printed | out of reach is a refusal | done not known | two branches taken | no word on .github | no shared history taken | prerequisites unasked | fetched onto a
//   branch | unread commits offered | newest first (13). The command: pushes on n | any word is an answer | n not remembered | looks without being told | --once does not end | no answer is n | refusals said
//   on every pass | does not ask again | the file removed (9). FIRST PASS: "prerequisites unasked" and "unread commits offered" were 0 red (another check refused the same file in words that were not true:
//   the reason is asked for now), and "--once does not end" hung the gate instead of a red (a command that should end is given 25 s).
// NOT CHECKED, said plainly: Windows, a real browser's download, GitHub itself.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as B from "./peerJobsBundle.mjs";
let bad = 0;
const ok = (name, cond, detail = "") => { if (!cond) bad++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${cond || !detail ? "" : "\n          " + String(detail).slice(0, 1500)}`); };
const CMD = path.join(path.dirname(fileURLToPath(import.meta.url)), "peerJobsCmd.mjs"), T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-bundle-"));
const g = (cwd, ...a) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t.invalid", ...a], { cwd, encoding: "utf8" }); return { ...r, t: String(r.stdout).trim() }; };
const io = { fs, git: (a, o = {}) => { const r = spawnSync("git", a, { cwd: o.cwd, encoding: "utf8" }); return { status: r.status === null ? 1 : r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; } };
const kids = new Set(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const start = (args, env) => { const ch = spawn(process.execPath, [CMD, ...args], { cwd: T, env }), x = { ch, out: "", code: null }; kids.add(ch); for (const s of [ch.stdout, ch.stderr]) s.on("data", (b) => { x.out += b; }); x.done = new Promise((r) => ch.on("close", (c) => { kids.delete(ch); x.code = c; r(x); })); x.ends = (ms = 25000) => { const t = setTimeout(() => ch.kill("SIGKILL"), ms); return x.done.finally(() => clearTimeout(t)); }; return x; };
// SABOTAGED 8 ways for the five rows below (2026-12-30, in worktrees, beside an UNBROKEN control that passed).
// ALL EIGHT RED BY NAME: plain stops replacing control characters; plain stops truncating; plain lets bidi
// overrides through; BRANCH accepts any branch rather than claude/*; BRANCH unanchored at the start; SHOWN
// dropped to 0; look() stops applying BRANCH; one refusal prints git's words unfiltered.
// THE ANCHOR BREAK WENT THROUGH THE FIRST DRAFT, AND THAT WAS A GAP IN THE ROW, NOT A PASS: every case it
// carried lacked the "refs/heads/" substring entirely, so an unanchored pattern rejected them for the wrong
// reason and nothing reached the guarded branch. Two cases that only an anchored pattern refuses were added
// ("not-really/refs/heads/claude/x" and "xrefs/heads/claude/x") and the break then went red.
// 2026-12-30 (release prep): BRANCH, SHOWN and plain are exported by peerJobsBundle.mjs and were named by NO gate,
// so definitionGates counted all three as definitions nobody had looked at (tree-wide 389 -> 391, owned 538 -> 541,
// together with peerJobs.mjs:queueTrouble). They are not incidental spellings. BRANCH is the whole of what stops a
// bundle pushing anywhere but claude/*, and plain is what keeps a hostile bundle's branch names -- and git's own
// words about it -- from carrying terminal escapes or bidi overrides into the rig's console. They are DRIVEN here
// rather than mentioned, and the two rows that follow each one check that look() is the caller, so the rule is not
// advisory. SABOTAGE LOG for these four rows is in the header block at the top of this file.
const SRC = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "peerJobsBundle.mjs"), "utf8");
console.log("0. what a bundle may push to, and what reaches the console");
{
    const m = (r) => { const x = String(r).match(B.BRANCH); return x && x[1]; };
    ok("!! BRANCH takes a whole ref under claude/ and hands back the BRANCH, and takes nothing else",
        m("refs/heads/claude/busy-wozniak-3g5zgb") === "claude/busy-wozniak-3g5zgb" && m("refs/heads/claude/a") === "claude/a"
        && !m("refs/heads/main") && !m("refs/heads/claude") && !m("refs/heads/claude/") && !m("refs/tags/claude/x")
        && !m("refs/heads/claude/.hidden") && !m("refs/heads/claude/-dash") && !m("refs/heads/ccr-ca830954-770ho4")
        && !m("claude/x") && !m("refs/heads/claude/x\nrefs/heads/main")
        && !m("not-really/refs/heads/claude/x") && !m("xrefs/heads/claude/x"),
        [m("refs/heads/claude/busy-wozniak-3g5zgb"), m("refs/heads/main"), m("refs/heads/claude/-dash"), m("refs/heads/claude/x\nrefs/heads/main")].join(" | "));
    ok("...and look() is the caller that applies it, and refuses in its own words",
        /heads\[0\]\[2\]\.match\(BRANCH\)/.test(SRC) && /only a branch under claude\/ is pushed from a bundle/.test(SRC));
    ok("!! plain turns control characters, DEL, bidi overrides and escapes into ? and cuts to its length, so a bundle cannot paint the console",
        B.plain("\u001b[31mred\u001b[0m") === "?[31mred?[0m" && B.plain("a\u202eb") === "a?b" && B.plain("a\u0000b") === "a?b"
        && B.plain("a\u007fb") === "a?b" && B.plain("a\u2066b") === "a?b" && B.plain("one\ntwo") === "one?two"
        && B.plain("x".repeat(300)).length === 160 && B.plain("x".repeat(300), 200).length === 200
        && B.plain(null) === "" && B.plain(undefined) === "" && B.plain(0) === "",
        JSON.stringify([B.plain("\u001b[31mred"), B.plain("a\u202eb"), B.plain("x".repeat(300)).length]));
    ok("...and every word look() prints about a bundle it REFUSES goes through it",
        (SRC.match(/return no\(/g) || []).length >= 4 && !/return no\((?:"[^"]*" \+ )?said\(/.test(SRC)
        && (SRC.match(/plain\(said\(/g) || []).length >= 3);
    ok("!! SHOWN is how many commits an offer lists, and look() asks git for exactly that many",
        B.SHOWN === 20 && Number.isInteger(B.SHOWN) && B.SHOWN > 0 && /-\$\{SHOWN\}/.test(SRC));
}
try {
    const origin = path.join(T, "origin.git"), chat = path.join(T, "chat"), eng = path.join(T, "eng"), down = path.join(T, "My Downloads"); fs.mkdirSync(down);
    g(T, "init", "-q", "--bare", origin); g(T, "init", "-q", "-b", "main", chat);
    const put = (f, t, m) => { fs.mkdirSync(path.dirname(path.join(chat, f)), { recursive: true }); fs.writeFileSync(path.join(chat, f), t); g(chat, "add", "-A"); g(chat, "commit", "-q", "-m", m); return g(chat, "rev-parse", "HEAD").t; };
    const file = (n, ...a) => { const f = path.join(down, n); const r = g(chat, "bundle", "create", f, ...a); if (r.status) throw new Error(r.stderr); return f; };
    put("a.txt", "1", "first"); g(chat, "remote", "add", "origin", origin); g(chat, "push", "-q", "origin", "main"); g(origin, "symbolic-ref", "HEAD", "refs/heads/main");
    g(chat, "checkout", "-q", "-b", "claude/work"); const c1 = put("b.txt", "1", "on github"); g(chat, "push", "-q", "origin", "claude/work"); g(T, "clone", "-q", origin, eng);
    const at = (b) => g(origin, "rev-parse", "-q", "--verify", "refs/heads/" + b).t, all = () => g(origin, "for-each-ref").t, state = () => [g(eng, "status", "--porcelain").t, g(eng, "rev-parse", "HEAD").t, g(eng, "for-each-ref", "refs/heads").t].join("|"), s0 = state(), r0 = all();
    const c2 = put("c.txt", "1", "the fix \u001b[2J\u202e and its subject"), c3 = put("d.txt", "1", "a second one");

    console.log("1. WHAT IS OFFERED AND WHAT IS REFUSED");
    const good = file("work (1).bundle", "claude/work", "^" + c1), halfF = path.join(down, "half.bundle"); fs.writeFileSync(halfF, fs.readFileSync(good).subarray(0, 300)); const half = B.look(io, eng, halfF), o = B.look(io, eng, good);   // the half first: once the whole one was read, nothing is missing
    ok("!! a bundle of two new commits is offered: the branch, both subjects, who, the number of files; control characters in a subject are not printed; the name may hold a space and brackets", o.state === "offer" && o.branch === "claude/work" && o.sha === c3 && /commits {2}2, /.test(o.lines.join("\n")) && /t: a second one/.test(o.lines.join("\n")) && /2 files changed/.test(o.lines.join("\n")) && !/[\u001b\u202e]/.test(o.lines.join("")) && !/CAREFUL|NEW/.test(o.lines.join()), JSON.stringify(o));
    const older = B.look(io, eng, (g(chat, "branch", "-f", "tmp", c1), g(chat, "checkout", "-q", "tmp"), g(chat, "branch", "-m", "claude/work", "keepit"), g(chat, "branch", "-m", "tmp", "claude/work"), file("old.bundle", "claude/work")));
    ok("a bundle whose commit GitHub has already is nothing to do", older.state === "done", JSON.stringify(older));
    // the same branch, grown apart from what GitHub has
    g(chat, "checkout", "-q", "-B", "claude/work", "main"); put("z.txt", "1", "elsewhere"); const apart = B.look(io, eng, file("apart.bundle", "claude/work"));
    ok("!! *** a branch that would write over commits on GitHub is refused, by name ***", apart.state === "no" && /would write over/.test(apart.why), JSON.stringify(apart));
    g(chat, "checkout", "-q", "main"); put("m.txt", "1", "to main"); const mainB = B.look(io, eng, file("main.bundle", "main")); g(chat, "checkout", "-q", "-b", "peer-jobs"); const queue = B.look(io, eng, file("queue.bundle", "peer-jobs"));
    ok("!! *** main and the queue branch are never pushed from a bundle, forward or not ***", mainB.state === "no" && /only a branch under claude/.test(mainB.why) && queue.state === "no" && /only a branch/.test(queue.why), JSON.stringify([mainB, queue]));
    g(chat, "checkout", "-q", "-b", "claude/new"); put(".github/workflows/x.yml", "on: push", "a workflow"); const fresh = B.look(io, eng, file("new.bundle", "claude/new")), two = B.look(io, eng, file("two.bundle", "claude/new", "keepit"));
    ok("!! a new branch is offered and says it is new, and one that changes .github/ says CAREFUL; two branches in one file are refused", fresh.state === "offer" && /\(NEW on origin\)/.test(fresh.lines[0]) && /CAREFUL .*x\.yml/.test(fresh.lines.join("\n")) && two.state === "no" && /2 branches/.test(two.why), JSON.stringify([fresh, two]));
    g(chat, "checkout", "-q", "--orphan", "claude/alien"); g(chat, "commit", "-q", "-m", "no shared history"); const alien = B.look(io, eng, file("alien.bundle", "claude/alien"));
    g(chat, "checkout", "-q", "claude/new"); const gap0 = put("g1", "1", "never handed over"); put("g2", "1", "needs it"); const gap = B.look(io, eng, file("gap.bundle", "claude/new", "^" + gap0));
    fs.writeFileSync(path.join(down, "junk.bundle"), "hello"); const junk = B.look(io, eng, path.join(down, "junk.bundle"));
    ok("a bundle with no shared history, one whose earlier commits are missing here, half a download and a file that is no bundle are refused in words", [alien, gap, half, junk].every((x) => x.state === "no" && x.why.length > 20) && /shares no history/.test(alien.why) && /not a git bundle/.test(junk.why) && /does not fit this checkout/.test(gap.why) && /could not be read/.test(half.why), JSON.stringify([alien, gap, half, junk]));
    g(eng, "remote", "set-url", "origin", "http://127.0.0.1:1/x.git"); const wait = B.look(io, eng, good); g(eng, "remote", "set-url", "origin", origin);
    ok("!! with GitHub out of reach the answer is to wait, not to refuse; and looking at all of these changed nothing on GitHub, and no branch, file or commit of the checkout", wait.state === "wait" && wait.trouble === "network" && all() === r0 && state() === s0, JSON.stringify(wait));
    ok("the newest file does not jump the line, other files are not looked at, and a folder that is not there has none", (() => { const d = path.join(T, "order"); fs.mkdirSync(d); for (const [n, t] of [["b.bundle", 5], ["a.bundle", 9], ["x.zip", 1], ["c.BUNDLE", 7]]) { fs.writeFileSync(path.join(d, n), ""); fs.utimesSync(path.join(d, n), t, t); } fs.mkdirSync(path.join(d, "dir.bundle")); return B.bundlesIn(io, d).map((x) => path.basename(x.file)).join() === "b.bundle,c.BUNDLE,a.bundle" && !B.bundlesIn(io, path.join(T, "none")).length; })());

    console.log("2. THE PUSH");
    const env = (n) => ({ ...process.env, SWEK_HOME: path.join(T, n), SWEK_PEERJOBS_KEY: "k" }), common = ["--name", "rig", "--no-gpu", "--engine-dir", eng, "--url", origin, "--bundles", down];
    g(chat, "push", "-q", origin, c2 + ":refs/heads/claude/raced"); g(chat, "checkout", "-q", "-B", "claude/raced", c1); const r1 = put("r.txt", "1", "raced"), lost = B.send(io, eng, { branch: "claude/raced", sha: (B.look(io, eng, good), c1) });
    ok("!! *** GitHub moved between the question and the answer: the push is refused and what is there stays ***", !lost.ok && at("claude/raced") === c2 && r1 !== c2, JSON.stringify(lost));

    console.log("3. THE REAL WATCHER");
    for (const n of fs.readdirSync(down)) if (!["work (1).bundle", "main.bundle", "new.bundle"].includes(n)) fs.rmSync(path.join(down, n)); fs.utimesSync(good, 1000, 1000); fs.utimesSync(path.join(down, "main.bundle"), 2000, 2000); fs.utimesSync(path.join(down, "new.bundle"), 3000, 3000);
    const w = start(["watch", "--interval", "1", ...common], env("rig")); let late = false; const until = async (f) => { const t = Date.now(); while (Date.now() - t < (late ? 1000 : 25000) && w.code === null) { if (f()) return true; await sleep(50); } late = true; return false; }, says = (re) => (w.out.match(re) || []).length;
    const asked = await until(() => says(/still asking: push claude\/work/g) >= 2), untouched = at("claude/work") === c1;
    ok("!! *** the watcher finds the file, shows it and asks; unanswered it goes on with its passes, asks about ONE at a time, and nothing is pushed ***", asked && untouched && says(/A BUNDLE:/g) === 1 && /a second one/.test(w.out), w.out);
    w.ch.stdin.write("what?\n\n"); await sleep(300); const still = at("claude/work") === c1; w.ch.stdin.write("Y\n"); await until(() => says(/PUSHED to GitHub/g) === 1);
    ok("!! *** only a y pushes (another word does not): the branch is at the commit that was shown, and the file is still there ***", still && at("claude/work") === c3 && fs.existsSync(good), w.out);
    const next = await until(() => says(/A BUNDLE:/g) === 2); w.ch.stdin.write("n\n"); await until(() => says(/not pushed \(to be asked again/g) === 1); await sleep(2500);
    ok("!! then the next: main's is refused once, the new branch is asked about, and on n nothing is pushed and nothing is asked again", next && says(/main\.bundle: NOT pushed/g) === 1 && says(/A BUNDLE:/g) === 2 && !at("claude/new") && at("main") !== g(chat, "rev-parse", "main").t && w.code === null, w.out);
    w.ch.kill("SIGKILL"); await w.done;
    const [once, plainW] = await Promise.all([start(["watch", "--once", ...common], env("rig")).ends(), start(["watch", "--once", ...common.slice(0, -2)], env("other")).ends()]);
    ok("!! a watcher started again does not ask about an answered commit, and ends when it is told to run once; without --bundles it looks at no folder", once.code === 0 && !/A BUNDLE:/.test(once.out) && /nothing to do: claude\/work/.test(once.out) && plainW.code === 0 && !/looking for|A BUNDLE|\.bundle/.test(plainW.out), once.out + plainW.out);

    console.log("4. `bundle`");
    const say1 = async (input, ...a) => { const x = start(["bundle", ...common, ...a], env("rig")); x.ch.stdin.end(input); return x.ends(); };
    const nb = path.join(down, "new.bundle"), none = await say1("", "--file", nb), b0 = at("claude/new"), yes = await say1("y\n", "--file", nb), whole = await say1("");
    ok("!! asked for by name, a bundle that was answered n is asked about again; no answer pushes nothing (exit 1); y pushes it (exit 0); with no --file it goes through the folder", none.code === 1 && !b0 && yes.code === 0 && at("claude/new") === fresh.sha && whole.code === 1 && /main\.bundle: NOT pushed/.test(whole.out) && (whole.out.match(/nothing to do/g) || []).length === 2, none.out + yes.out + whole.out);
    ok("!! after all of it no branch, file or commit of the checkout has changed", state() === s0, state() + "\n" + s0);
} catch (e) { ok("the gate runs to its end", false, e && e.stack); } finally { for (const k of kids) k.kill("SIGKILL"); fs.rmSync(T, { recursive: true, force: true }); }
console.log(bad ? `\n${bad} check(s) FAILED` : "\nall checks pass"); process.exit(bad ? 1 : 0);
