// WebGLEngine/tools/ship/peerJobsOutage-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/peerJobsOutage-selfcheck.mjs      (real local git repositories, a web server on 127.0.0.1 that refuses the sign-in as GitHub does; nothing outside this box is asked)
//
// THE GATE OF WHAT A PEER DOES WHEN THE QUEUE CANNOT BE REACHED OR ITS CHECKOUT IS DAMAGED (2026-12-28: tools/ship/peerJobs.mjs queueTrouble; tools/ship/peerJobsQueue.mjs sync, mend, rebuild, settle, keep,
// kept, deliver; tools/ship/peerJobsCmd.mjs watch, run, send). It began with a watcher that ended on "Invalid username or token", and with the question whether a damaged queue has to be deleted by hand.
//   1 THE KINDS OF TROUBLE, from git's own words   2 A DAMAGED CHECKOUT IS MADE AGAIN, whatever is damaged   3 WHAT IS NOT DONE (the remote out of reach, a young lock, a checkout inside another one)
//   4 THE OUTBOX   5 THE REAL WATCHER: refused, let in, cut off while a job runs, let in again   6 run AND send, WITHOUT THE QUEUE
// SABOTAGE LOG (2026-12-28; 41 edits, one at a time, each in a folder of its own, beside a run with no edit that is green): all 41 red by a named check. P = peerJobs.mjs, Q = peerJobsQueue.mjs, C = the command.
//   P: a 401's words unknown | the remote's own words counted | an empty address read as the network | lock, network not known (5).   Q: sync without its look at whose repository it is (the outer checkout's
//   file was really gone) | a refused start makes a branch | a young lock cleared, no lock cleared, a cut rebase left | the damaged folder deleted, its address only from itself, moved aside before the fetch, a
//   half-made copy left | corrupt or unknown trouble never mended, unknown mended at once, the new copy's trouble lost, a bug waited for | a kept result written over, a cut folder counted | the outbox emptied
//   whatever the push said, the queue's own result written over, a request left, the wrong time (20).   C: the watcher ends (the old way), the help on every pass, nothing kept before the push, kept ones never
//   sent, a one-shot command not mending or printing a stack, a kept job run again, git allowed to ask on every pass, a copy left after a good push | run: asks nobody, runs another box's, runs twice, keeps
//   nothing, always exits 0, leaves its folder | send says it worked (16).
//   FIRST PASS: 6 of the 41 were 0 red and 3 ended the gate without naming a check. The 0 reds were rows this gate did not have (a sign-in that may read and not write; who may be asked; a one-shot command on
//   a damaged queue; `cancel`; `send` refused; an ordinary day), now rows. FOUND BY THE FIRST RUN: an emptied settings file was read as "network", so the queue would have been waited for and never mended.
// NOT CHECKED, said plainly: Windows (a folder that another program holds open, git's sign-in window), GitHub itself, a damaged disk.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./peerJobs.mjs";
import * as Q from "./peerJobsQueue.mjs";
let bad = 0;
const ok = (name, cond, detail = "") => { if (!cond) bad++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${cond || !detail ? "" : "\n          " + String(detail).slice(0, 1500)}`); };
const CMD = path.join(path.dirname(fileURLToPath(import.meta.url)), "peerJobsCmd.mjs"), T = fs.mkdtempSync(path.join(os.tmpdir(), "swek-outage-")), NOW = Date.now(), KEY = "outage-key";
const g = (cwd, ...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t.invalid", ...a], { cwd, encoding: "utf8" });
const io = { fs, git: (a, o = {}) => { const r = spawnSync("git", a, { cwd: o.cwd, encoding: "utf8" }); return { status: r.status === null ? 1 : r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), untilT = async (f, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await sleep(100); } return false; };
const read = (f) => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return `(gone: ${e.code})`; } };
const near = (d, re) => fs.readdirSync(path.dirname(d)).filter((n) => n.startsWith(path.basename(d) + ".") && re.test(n));
const kids = new Set();
const start = (args, env, cwd = T) => { const ch = spawn(process.execPath, [CMD, ...args], { cwd, env, stdio: ["pipe", "pipe", "pipe"] }), x = { ch, out: "", code: null }; kids.add(ch); ch.stdout.on("data", (b) => { x.out += b; }); ch.stderr.on("data", (b) => { x.out += b; }); x.done = new Promise((r) => ch.on("close", (c) => { kids.delete(ch); x.code = c; r(x); })); return x; };
const run = (args, env, input, cwd) => { const x = start(args, env, cwd); if (input !== undefined) x.ch.stdin.write(input); x.ch.stdin.end(); return x.done; };

// a host that refuses every sign-in, with GitHub's words
const srv = http.createServer((q, r) => { r.writeHead(401, { "WWW-Authenticate": 'Basic realm="GitHub"', "Content-Type": "text/plain" }); r.end("Invalid username or token. Password authentication is not supported for Git operations.\n"); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const REFUSES = `http://someone:old-token@127.0.0.1:${srv.address().port}/swek/engine.git`, DEAD = "http://127.0.0.1:1/swek/engine.git";
const baseEnv = { ...process.env, NO_PROXY: "127.0.0.1", no_proxy: "127.0.0.1", HTTP_PROXY: "", http_proxy: "", ALL_PROXY: "", all_proxy: "", SWEK_PEERJOBS_KEY: KEY, SWEK_PEERJOBS_HOME: path.join(T, "none") };

try {
    console.log("1. THE KINDS OF TROUBLE");
    const words = [
        ["auth", "remote: Invalid username or token. Password authentication is not supported for Git operations. | fatal: Authentication failed for 'https://github.com/a/b.git/'"],
        ["auth", "fatal: Authentication failed for 'https://github.com/a/b.git/'"], ["auth", "fatal: could not read Username for 'https://github.com': terminal prompts disabled"],
        ["auth", "remote: Repository not found.\nfatal: repository 'https://github.com/a/b.git/' not found"], ["auth", "fatal: unable to access 'https://github.com/a/b/': The requested URL returned error: 403"],
        ["auth", "git@github.com: Permission denied (publickey).\nfatal: Could not read from remote repository."],
        ["network", "fatal: unable to access 'https://github.com/a/b/': Could not resolve host: github.com"], ["network", "fatal: unable to access 'https://github.com/a/b/': Failed to connect to github.com port 443 after 21054 ms: Couldn't connect to server"],
        ["network", "fatal: unable to access 'https://github.com/a/b/': The requested URL returned error: 503"], ["network", "error: RPC failed; curl 56 Recv failure: Connection was reset\nfatal: early EOF"],
        ["disk", "error: file write error: No space left on device\nfatal: unable to write new index file"],
        ["lock", "fatal: Unable to create 'C:/Users/x/.swek/peerjobs/queue/.git/index.lock': File exists.\n\nAnother git process seems to be running in this repository"],
        ["lock", "error: cannot lock ref 'refs/remotes/origin/peer-jobs': Unable to create '/q/.git/refs/remotes/origin/peer-jobs.lock': File exists."],
        ["corrupt", "fatal: not a git repository (or any of the parent directories): .git"], ["corrupt", "error: bad signature 0x00000000\nfatal: index file corrupt"], ["corrupt", "fatal: .git/index: index file smaller than expected"],
        ["corrupt", "error: object file .git/objects/ab/cd is empty\nfatal: loose object abcd (stored in .git/objects/ab/cd) is corrupt"], ["corrupt", "fatal: bad object HEAD"], ["corrupt", "fatal: bad config line 1 in file .git/config"],
        ["corrupt", "fatal: 'origin' does not appear to be a git repository\nfatal: Could not read from remote repository."], ["network", "fatal: 'D:/share/queue.git' does not appear to be a git repository\nfatal: Could not read from remote repository."],
        ["corrupt", "error: https://github.com/a/b.git did not send all necessary objects"], ["other", "fatal: something nobody has seen"], ["other", ""],
        ["network", "remote: fatal: bad object 1234\nfatal: the remote end hung up unexpectedly"],
    ];
    const wrong = words.filter(([k, w]) => P.queueTrouble(w) !== k).map(([k, w]) => `${k} read as ${P.queueTrouble(w)}: ${w}`);
    ok(`git's words, ${words.length} of them, are each the kind of trouble they are (the first is the one the watcher ended on); what the REMOTE says of itself never makes this checkout damaged`, !wrong.length, wrong.join("\n"));

    // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    console.log("2. A DAMAGED CHECKOUT IS MADE AGAIN");
    const remote = path.join(T, "remote.git"); g(T, "init", "-q", "--bare", remote);
    const A = Q.queueOf({ dir: path.join(T, "a", "queue") }); Q.init(io, A, remote);
    const spec = (id, extra = {}) => ({ version: P.VERSION, id, kind: "gate", gate: "tools/ship/good-selfcheck.mjs", target: { gpu: "any" }, created: new Date(NOW).toISOString().replace(/\.\d+Z$/, "Z"), commit: "a".repeat(40), by: "tester", ...extra });
    Q.request(io, A, spec("req-one"));
    const tip = () => g(remote, "rev-parse", "peer-jobs").stdout.trim(), tip0 = tip();
    const obj = (d, what) => { const h = g(d, "rev-parse", what).stdout.trim(); return path.join(d, ".git", "objects", h.slice(0, 2), h.slice(2)); };
    const over = (f, t) => { fs.chmodSync(f, 0o644); fs.writeFileSync(f, t); };
    const damage = {
        "the index cut short": (d) => over(path.join(d, ".git", "index"), "DIRC"), "the index filled with noughts": (d) => over(path.join(d, ".git", "index"), Buffer.alloc(300)),
        "HEAD empty": (d) => over(path.join(d, ".git", "HEAD"), ""), "HEAD gone": (d) => fs.rmSync(path.join(d, ".git", "HEAD")), "the settings file full of noughts (a power cut)": (d) => over(path.join(d, ".git", "config"), Buffer.alloc(200)),
        "the settings file empty (it no longer knows its address)": (d) => over(path.join(d, ".git", "config"), ""), "the objects folder gone": (d) => fs.rmSync(path.join(d, ".git", "objects"), { recursive: true }),
        "the newest commit's object empty": (d) => over(obj(d, "HEAD"), ""), "the newest tree's object empty": (d) => over(obj(d, "HEAD^{tree}"), ""), "a file's object broken": (d) => { over(obj(d, "HEAD:requests/req-one.json"), "junk"); fs.rmSync(path.join(d, "requests", "req-one.json")); },
        "the remote branch's ref full of noughts": (d) => over(path.join(d, ".git", "refs", "remotes", "origin", "peer-jobs"), Buffer.alloc(41)), "the whole .git folder gone": (d) => fs.rmSync(path.join(d, ".git"), { recursive: true }),
    };
    const seen = [];
    let i = 0; for (const [what, breakIt] of Object.entries(damage)) {
        const B = Q.queueOf({ dir: path.join(T, "b" + ++i, "queue") }); Q.init(io, B, remote); fs.writeFileSync(path.join(B.dir, "mine.txt"), "x"); breakIt(B.dir);
        let r, threw = ""; const memo = {}; for (let n = 0; n < Q.OTHER_TRIES; n++) { try { r = Q.settle(io, B, { url: remote, now: NOW + n * 1000, memo }); } catch (e) { threw = e.message; } if (threw || r.ok) break; }
        const back = !threw && r.ok && g(B.dir, "rev-parse", "HEAD").stdout.trim() === tip0 && Q.read(io, B).requests.map((x) => x.spec && x.spec.id).join() === "req-one" && g(B.dir, "fsck", "--full").status === 0, broken = near(B.dir, /\.broken-/), left = near(B.dir, /\.new-/);
        seen.push([what, broken.length]);
        ok(`!! ${what}: the queue can be used again with nobody deleting anything, it is what the remote has, and ${broken.length ? "the damaged folder is kept beside it" : "git mended it in place"}`, back && !left.length && broken.length <= 1 && (!broken.length || fs.existsSync(path.join(path.dirname(B.dir), broken[0], "mine.txt"))), threw || JSON.stringify(r));
    }
    ok("!! most of those were really beyond git's own mending (at least 8 of them were made again), so the rows above are about the repair", seen.filter((x) => x[1]).length >= 8, JSON.stringify(seen));
    {
        const B = Q.queueOf({ dir: path.join(T, "lk", "queue") }); Q.init(io, B, remote); const l = path.join(B.dir, ".git", "index.lock"); fs.writeFileSync(l, "");
        const young = Q.settle(io, B, { url: remote, now: Date.now() }), there = fs.existsSync(l), old = Q.settle(io, B, { url: remote, now: Date.now() + (Q.LOCK_STALE_S + 60) * 1000 });
        ok("!! a YOUNG lock is another command at work: it is left alone and said (\"lock\"), and nothing is made again; the same lock older than ten minutes is cleared, and the queue goes on", !young.ok && young.trouble === "lock" && there && !near(B.dir, /broken/).length && old.ok && /index\.lock/.test(old.did.join()) && !fs.existsSync(l), JSON.stringify([young, there, old]));
        fs.mkdirSync(path.join(B.dir, ".git", "rebase-merge")); fs.writeFileSync(l, ""); const m = Q.mend(io, B, Date.now() + 3600e3);
        ok("a rebase cut in the middle is cleared with the lock", !fs.existsSync(path.join(B.dir, ".git", "rebase-merge")) && !fs.existsSync(l) && m.length === 2, JSON.stringify(m));
    }
    {   // words nobody knows: three passes, then a new copy
        const B = Q.queueOf({ dir: path.join(T, "ot", "queue") }); Q.init(io, B, remote); let odd = true;
        const ioO = { fs, git: (a, o = {}) => (odd && a[0] === "fetch" && o.cwd === B.dir && fs.existsSync(path.join(B.dir, "odd")) ? { status: 1, stdout: "", stderr: "fatal: words nobody knows" } : io.git(a, o)) }; fs.writeFileSync(path.join(B.dir, "odd"), "");
        const memo = {}, r = [1, 2, 3].map((n) => Q.settle(ioO, B, { url: remote, now: NOW + n * 1000, memo }));
        ok("!! words nobody knows: said on the first two passes, and on the third the checkout is made again", !r[0].ok && r[0].trouble === "other" && !r[1].ok && r[2].ok && near(B.dir, /broken/).length === 1, JSON.stringify(r));
    }

    // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    console.log("3. WHAT IS NOT DONE");
    {
        const B = Q.queueOf({ dir: path.join(T, "ur", "queue") }); Q.init(io, B, remote); g(B.dir, "remote", "set-url", "origin", DEAD); fs.writeFileSync(path.join(B.dir, ".git", "index"), "DIRC");
        const dead = Q.settle(io, B, { url: remote, now: NOW }); if (fs.existsSync(B.dir)) fs.writeFileSync(path.join(B.dir, ".git", "HEAD"), ""); const both = Q.settle(io, B, { url: remote, now: NOW });
        ok("!! damaged AND out of reach: nothing is moved or removed (the old copy may be all there is), no half-made copy is left, and the answer is to wait (\"network\")", !dead.ok && dead.trouble === "network" && !both.ok && both.trouble === "network" && !near(B.dir, /broken|new/).length && fs.existsSync(path.join(B.dir, "requests", "req-one.json")), JSON.stringify([dead, both]));
    }
    {
        // the queue inside another checkout whose origin has a queue branch too: git, finding no repository here, would take the one above
        const outer = path.join(T, "outer"); g(T, "clone", "-q", "-b", "peer-jobs", remote, outer); g(outer, "checkout", "-q", "-b", "work"); fs.writeFileSync(path.join(outer, "precious.txt"), "1"); g(outer, "add", "-A"); g(outer, "commit", "-q", "-m", "work"); fs.writeFileSync(path.join(outer, "precious.txt"), "2 not committed");
        const B = Q.queueOf({ dir: path.join(outer, "q", "queue") }); Q.init(io, B, remote); const h = g(outer, "rev-parse", "HEAD").stdout; fs.rmSync(path.join(B.dir, ".git", "HEAD"));
        let threw = null; try { Q.sync(io, B); } catch (e) { threw = e; } const kept1 = read(path.join(outer, "precious.txt")), r = Q.settle(io, B, { url: remote, now: NOW });
        ok("!! *** a broken queue checkout INSIDE another checkout never resets that one ***: sync refuses (\"corrupt\"), the outer checkout's commit and its uncommitted file are as they were, and the queue is made again", !!threw && threw.trouble === "corrupt" && kept1 === "2 not committed" && g(outer, "rev-parse", "HEAD").stdout === h && read(path.join(outer, "precious.txt")) === "2 not committed" && r.ok, JSON.stringify([threw && threw.message, kept1, r]));
    }
    {
        const C = Q.queueOf({ dir: path.join(T, "ini", "queue") }); let e1 = null; try { Q.init(io, C, DEAD); } catch (e) { e1 = e; } const again = Q.init(io, C, remote);
        ok("a first start with the host out of reach makes no queue branch of its own: it is said (\"network\"), and the next start makes the checkout", e1 && e1.queue && e1.trouble === "network" && again.created === false && fs.existsSync(path.join(C.dir, "requests", "req-one.json")), String(e1 && e1.message));
        const D = Q.queueOf({ dir: path.join(T, "bug", "queue") }); Q.init(io, D, remote); let e2 = null; try { Q.settle({ fs, git: () => { throw new TypeError("a bug"); } }, D, { now: NOW }); } catch (e) { e2 = e; }
        ok("an error that is not git's is a bug, and is thrown, not waited for", e2 instanceof TypeError);
    }

    // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    console.log("4. THE OUTBOX");
    {
        const box = path.join(T, "a", "outbox"), log = path.join(T, "x.log"); fs.writeFileSync(log, "the log\n"); const peer = { name: "rig" }, oc = (o = {}) => ({ status: "ok", exit: 0, seconds: 12, note: "n", files: [{ from: log, to: "peerjob.log" }, { from: log, to: "rig-out/a.txt" }], ...o });
        const k1 = Q.keep(io, box, "req-one", peer, oc(), NOW - 5000), k2 = Q.keep(io, box, "req-one", peer, oc({ status: "red" }), NOW), k3 = Q.keep(io, box, "../x", peer, oc(), NOW);
        fs.mkdirSync(path.join(box, "cut-short", "files"), { recursive: true });
        ok("!! a result is kept once: a second of the same id does not write over it, an id that is no id is refused, and a folder cut in the middle of the writing is not a result", k1.ok && !k2.ok && !k3.ok && Q.kept(io, box).length === 1 && Q.kept(io, box)[0].outcome.status === "ok");
        const noPush = { fs, git: (a, o) => (a[0] === "push" ? { status: 1, stdout: "", stderr: "fatal: Authentication failed" } : io.git(a, o)) }, d0 = Q.deliver(noPush, A, box, "req-one");
        ok("!! a push that is refused leaves the result where it is", !d0.ok && !d0.dup && Q.kept(io, box).length === 1 && tip() === tip0, JSON.stringify(d0));
        const d1 = Q.deliver(io, A, box, "req-one"); Q.sync(io, A); const st = Q.read(io, A);
        ok("!! sent: the queue has the result with both files, the peer that ran it and the time it ended, the request is gone, and the outbox is empty", d1.ok && st.done["req-one"].status === "ok" && st.done["req-one"].peer === "rig" && Date.parse(st.done["req-one"].finished) === NOW - 5000 && fs.readFileSync(path.join(A.dir, "results", "req-one", "rig-out", "a.txt"), "utf8") === "the log\n" && !st.requests.length && !Q.kept(io, box).length, JSON.stringify([d1, st.done]));
        Q.keep(io, box, "req-one", peer, oc({ status: "red" }), NOW); const d2 = Q.deliver(io, A, box, "req-one"); Q.sync(io, A);
        ok("!! a second result of an id that has one never replaces it, and is not thrown away: it is moved to outbox-not-sent", !d2.ok && d2.dup === true && Q.read(io, A).done["req-one"].status === "ok" && !Q.kept(io, box).length && fs.readdirSync(box + "-not-sent").length === 1, JSON.stringify(d2));
    }

    // ---------------------------------------------------------------------------------------------------------------------------------------------------------------
    // the engine: a bare origin that holds the code and the queue branch, and the peer's clone of it
    const origin = path.join(T, "origin.git"), seed = path.join(T, "seed"), eng = path.join(T, "eng"), count = path.join(T, "ran.txt"), hold = path.join(T, "hold"); g(T, "init", "-q", "--bare", origin); g(T, "init", "-q", seed);
    const gd = path.join(seed, "WebGLEngine", "tools", "ship"); fs.mkdirSync(gd, { recursive: true });
    fs.writeFileSync(path.join(gd, "good-selfcheck.mjs"), `import fs from "node:fs"; fs.appendFileSync(${JSON.stringify(count)}, "good\\n"); const t = Date.now(); while (fs.existsSync(${JSON.stringify(hold)}) && Date.now() - t < 50000) await new Promise((r) => setTimeout(r, 100)); console.log("  PASS  a good gate");\n`);
    fs.writeFileSync(path.join(gd, "red-selfcheck.mjs"), 'console.log("  FAIL  a red gate"); process.exit(1);\n');
    g(seed, "add", "-A"); g(seed, "commit", "-q", "-m", "engine"); g(seed, "branch", "-M", "main"); g(seed, "push", "-q", origin, "main"); g(origin, "symbolic-ref", "HEAD", "refs/heads/main"); g(T, "clone", "-q", origin, eng);
    const commit = g(eng, "rev-parse", "HEAD").stdout.trim(), envOf = (n) => { const h = path.join(T, n), t = path.join(h, "tmp"); fs.mkdirSync(t, { recursive: true }); return { env: { ...baseEnv, SWEK_HOME: h, TMPDIR: t, TEMP: t, TMP: t }, q: path.join(h, "peerjobs", "queue"), box: path.join(h, "peerjobs", "outbox") }; };
    const S = Q.queueOf({ dir: path.join(T, "s", "queue") }); Q.init(io, S, origin); const ask = (id, gate = "good") => spec(id, { gate: `tools/ship/${gate}-selfcheck.mjs`, commit });
    const res = (id) => g(origin, "show", `peer-jobs:results/${id}/done.json`), aim = (q, url) => g(q, "remote", "set-url", "origin", url);

    const five = (async () => {
        console.log("5. THE REAL WATCHER");
        const e = envOf("rig"), common = ["--name", "rig", "--no-gpu", "--engine-dir", eng, "--url", origin];
        Q.submit(io, S, ask("job-a"), KEY);
        await run(["watch", "--dry-run", ...common], e.env); fs.writeFileSync(path.join(e.q, ".git", "HEAD"), ""); const mended = await run(["status", ...common], e.env);
        ok("!! a one-shot command (`status`) that finds the queue checkout damaged makes it again too, says so and answers", mended.code === 0 && /was damaged/.test(mended.out) && /job-a: RUN/.test(mended.out), mended.out);
        aim(e.q, REFUSES); fs.writeFileSync(hold, "");
        const once = run(["watch", "--once", ...common], e.env), stat = run(["status", ...common], e.env), canc = run(["cancel", "--id", "job-a", ...common], e.env), o1 = await once, o2 = await stat, o3 = await canc;
        ok("!! *** the words that ended the watcher (a real git, a host that answers 401): `watch --once`, `status` and `cancel` say what is wrong and how to sign in, exit 1, and print no stack trace and no token ***", [o1, o2, o3].every((x) => x.code === 1 && /THE QUEUE CANNOT BE USED \(auth\)/.test(x.out) && /To sign in again/.test(x.out) && !/\n\s+at /.test(x.out) && !/old-token/.test(x.out)), o1.out + o2.out + o3.out);
        let late = false;
        // git's own helper hook writes down whether git was allowed to ask somebody: it is called for every refused sign-in
        const asked = path.join(T, "asked.txt"), envW = { ...e.env, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "credential.helper", GIT_CONFIG_VALUE_0: `!echo "gcm=$GCM_INTERACTIVE prompt=$GIT_TERMINAL_PROMPT" >> "${asked.replace(/\\/g, "/")}"; true` }; delete envW.GCM_INTERACTIVE; delete envW.GIT_TERMINAL_PROMPT;   // this box may set them already
        const w = start(["watch", "--interval", "1", ...common], envW), says = (re) => (w.out.match(re) || []).length, until = async (f) => { const r = await untilT(() => w.code !== null || f(), late ? 1000 : 25000); if (!r) late = true; return r; };   // a watcher that has ended is not waited for, and after one wait in vain the others are short
        const up = await until(() => says(/still waiting for the queue \(auth/g) >= 2);
        ok("!! *** the watcher does NOT end: refused three times running it still looks again; the help is said once and the rest is one line a pass ***", up && w.code === null && says(/THE QUEUE CANNOT BE USED/g) === 1, w.out);
        const al = read(asked).trim().split(/\r?\n/), first = al.findIndex((l) => /gcm=never prompt=0/.test(l));
        ok("!! only its FIRST look may open a sign-in window; every later one is told to ask nobody (a window nobody sees would hold the runner for good)", first > 0 && al.slice(first).every((l) => /gcm=never prompt=0/.test(l)) && al.slice(0, first).every((l) => /^gcm= prompt=$/.test(l)), al.join("\n"));
        aim(e.q, origin); const ran = await until(() => says(/running job-a/g) === 1);
        ok("!! let in again it says so and takes the job that was waiting, with no restart", ran && says(/the queue can be used again/g) === 1, w.out);
        await until(() => fs.existsSync(count)); aim(e.q, REFUSES); fs.rmSync(hold);   // the sign-in is lost while the gate runs
        const kept = await until(() => says(/RESULT NOT PUSHED/g) === 1 && says(/still waiting for the queue \(auth|THE QUEUE CANNOT BE USED \(auth\)/g) >= 3);
        ok("!! *** the sign-in is lost WHILE the job runs: its result is kept on this box, with the log, and the watcher goes on waiting ***", kept && w.code === null && /KEPT at/.test(w.out) && fs.existsSync(path.join(e.box, "job-a", "files", "peerjob.log")) && res("job-a").status !== 0, w.out);
        // the queue checkout is damaged on top of it
        fs.writeFileSync(path.join(e.q, ".git", "index"), "DIRC"); aim(e.q, origin);
        const sent = await until(() => says(/its kept result is pushed/g) === 1), d = res("job-a");
        await until(() => says(/job-a: SKIP \(already done\)/g) >= 1);
        ok("!! *** let in again, with the queue checkout damaged meanwhile: it is made again, the kept result is sent, and the job was run ONCE ***", sent && d.status === 0 && JSON.parse(d.stdout).status === "ok" && /was damaged/.test(w.out) && !Q.kept(io, e.box).length && read(count) === "good\n", w.out + d.stderr);
        // a sign-in that may READ and not WRITE: the queue is seen, the job is on it, and the push is refused
        fs.writeFileSync(hold, ""); Q.submit(io, S, ask("job-b"), KEY); await until(() => read(count) === "good\ngood\n"); g(e.q, "remote", "set-url", "--push", "origin", DEAD); fs.rmSync(hold);
        const seenB = await until(() => says(/job-b: ALREADY RUN HERE/g) >= 2), once2 = read(count) === "good\ngood\n";
        g(e.q, "config", "--unset", "remote.origin.pushurl"); await until(() => says(/job-b: SKIP \(already done\)/g) >= 1);
        ok("!! *** the queue can be read but not written: a job that has run is NOT run again while its result waits, pass after pass, and it is sent when writing works ***", seenB && w.code === null && once2 && read(count) === "good\ngood\n" && res("job-b").status === 0 && !Q.kept(io, e.box).length, w.out.slice(-1500) + read(count));
        Q.submit(io, S, ask("job-c"), KEY); await until(() => says(/job-c: SKIP \(already done\)/g) >= 2);
        ok("a job on an ordinary day leaves nothing in the outbox and nothing beside it", res("job-c").status === 0 && !fs.existsSync(path.join(e.box, "job-c")) && !fs.existsSync(e.box + "-not-sent"), w.out.slice(-1500));
        w.ch.kill("SIGKILL"); await w.done;
    })();
    const six = (async () => {
        const e = envOf("off"), common = ["--name", "off", "--no-gpu", "--engine-dir", eng];
        Q.request(io, S, ask("req-red", "red")); Q.request(io, S, ask("req-mac", "red")); Q.request(io, S, { ...ask("req-far", "red"), target: { gpu: "any", platform: process.platform === "darwin" ? "linux" : "darwin" } });
        await run(["status", ...common, "--url", origin], e.env); aim(e.q, DEAD);
        const [no, far, unk, nothing] = await Promise.all([run(["run", "--id", "req-red", ...common], e.env, "n\n"), run(["run", "--id", "req-far", "--yes", ...common], e.env), run(["run", "--id", "req-none", "--yes", ...common], e.env), run(["run", ...common], e.env)]);
        console.log("6. run AND send, WITHOUT THE QUEUE");
        ok("!! run shows what it would run (the gate, the commit) and runs nothing on \"n\"; a request for another kind of box, an id this box does not know, and no id at all are refused in words", no.code === 1 && /red-selfcheck\.mjs/.test(no.out) && no.out.includes(commit.slice(0, 10)) && /not run/.test(no.out) && far.code === 1 && /not for this peer/.test(far.out) && unk.code === 1 && /does not know req-none/.test(unk.out) && nothing.code === 2 && !Q.kept(io, e.box).length, no.out + far.out + unk.out + nothing.out);
        const [r1, r2] = await Promise.all([run(["run", "--id", "req-red", ...common], e.env, "y\n"), run(["run", "--gate", "tools/ship/red-selfcheck.mjs", "--yes", ...common], e.env)]);
        ok("!! *** with the host out of reach a request this box knows runs on \"y\", and any gate runs by its name: the verdict (red) is the exit code, and each log waits in the outbox ***", r1.code === 1 && /req-red: red/.test(r1.out) && r2.code === 1 && Q.kept(io, e.box).length === 2 && fs.readFileSync(path.join(e.box, "req-red", "files", "peerjob.log"), "utf8").includes("FAIL  a red gate") && !fs.readdirSync(path.join(T, "off", "tmp")).some((n) => /^swek-/.test(n)), r1.out + r2.out + fs.readdirSync(path.join(T, "off", "tmp")));
        const again = await run(["run", "--id", "req-red", "--yes", ...common], e.env), s0 = await run(["send", ...common], e.env);
        ok("!! it is not run twice while its result waits, and `send` with the host out of reach sends nothing, loses nothing and says why", again.code === 1 && /has run here already/.test(again.out) && s0.code === 1 && /\(network\)/.test(s0.out) && Q.kept(io, e.box).length === 2 && res("req-red").status !== 0, again.out + s0.out);
        aim(e.q, origin); g(e.q, "remote", "set-url", "--push", "origin", DEAD); const s3 = await run(["send", ...common], e.env); g(e.q, "config", "--unset", "remote.origin.pushurl");
        ok("`send` that can read and not write says both still wait, and exits 1", s3.code === 1 && (s3.out.match(/its result still waits here/g) || []).length === 2 && Q.kept(io, e.box).length === 2, s3.out);
        const s1 = await run(["send", ...common], e.env), d = res("req-red"), gone = g(origin, "cat-file", "-e", "peer-jobs:requests/req-red.json").status !== 0, s2 = await run(["send", ...common], e.env);
        ok("!! reached again, `send` puts both on the queue (the note says it was run by hand), the request is gone, and a second `send` has nothing to do", s1.code === 0 && d.status === 0 && JSON.parse(d.stdout).status === "red" && /run by hand without the queue/.test(JSON.parse(d.stdout).note) && gone && !Q.kept(io, e.box).length && s2.code === 0 && /nothing waits/.test(s2.out), s1.out + d.stderr + s2.out);
    })();
    await Promise.all([five, six]);
} catch (e) { ok("the gate runs to its end", false, e && e.stack); } finally { for (const k of kids) k.kill("SIGKILL"); srv.close(); srv.closeAllConnections(); fs.rmSync(T, { recursive: true, force: true }); }
console.log(bad ? `\n${bad} check(s) FAILED` : "\nall checks pass"); process.exit(bad ? 1 : 0);
