# SweK peer jobs: a git branch as the queue for long runs

Status: second slice (2026-11-23). The SweK server drives it (below). Library, queue operations, command and gate exist (`WebGLEngine/tools/ship/peerJobs*.mjs`, gate `peerJobs-selfcheck.mjs`, 276 mutants, 7 declared equivalent). A job was run end to end by hand on one machine: submitted, claimed, run in a worktree of its commit, result pushed. **Not built yet:** a second real machine; results larger than a few MB.

## The idea
Keith: push a job file to a git folder; whichever SweK peer is free picks it up, queues it if busy, checks it is still wanted when free, runs it on the box the job asked for (the GPU box, the Intel CPU box), and pushes the result back.

## The folder (branch `peer-jobs`, never the working branch)
| path | what |
|---|---|
| `jobs/<id>.json` | a signed job |
| `requests/<id>.json` | an UNSIGNED request to run one gate or a verify, from a session that holds no key; it runs once approved (signed into `jobs/`), or on a peer that opted in (2026-12-07) |
| `claims/<id>.json` | who is running it, with a heartbeat |
| `cancel/<id>.json` | a request to stop wanting it |
| `results/<id>/` | `done.json` and the result files (`rig-out/*.zip`, `peerjob.log`); a file above 90 MB is left out and named under `skipped` |
| `state/<id>/` | the job's data files (`head-to-head<round>-state-<seed>.json`, `-search.jsonl`, results), shared at every beat so ANY peer can resume it; removed when the job finishes |
| `attempts/<id>.json` | how many times a run failed, by whom, and when |
| `paused/<id>.json` | a job stopped for a run-now job: by which peer, for which job, and when; no attempt is counted, and it goes when the job is taken again or finishes (2026-12-11) |
| `peers/<name>.json` | what each peer is doing now (idle, or the job, round and phase) and when it was last seen |

## A job is not a command
Anyone who can push to the branch could otherwise run anything on every peer. So:
- a job names a **kind** from a closed list (`rounds`, `selftest`, `study`, `gate`, `verify`), round numbers (digits only), a target and a commit; **the peer builds the command line itself** (`argvFor`) and nothing else from the file reaches it;
- an unknown field is refused;
- the job carries an HMAC-SHA256 signature under a secret every peer holds (`~/.swek/peerjobs.key` or `SWEK_PEERJOBS_KEY`); one that does not verify is listed and never run;
- the job runs in a clean `git worktree` of the commit it names, so the code is the code that was reviewed.

## Who runs what
Target: `gpu` any / required / forbidden (forbidden is the CPU-only box), `minCores`, `peers` (names), `cpuMatch` (substring of the CPU model, e.g. `Intel`), `adapter` (a GPU class, below), `platform` (`win32`, `linux` or `darwin`; 2026-12-07). Priority -9..9, then oldest first. `after` lists jobs that must have finished ok; one that failed skips the job. `expires` drops a job nobody got to.

## The claim is the push
A peer writes `claims/<id>.json` and pushes. Two peers cannot both succeed; the refused one syncs, sees the other's claim and moves on (a refusal caused by an unrelated push is retried, 4 times). A claim carries a heartbeat (every 10 min); after 3 missed beats (30 min) it is stale and another peer may take it over. **When a busy peer becomes free it asks again from the top:** done, cancelled, expired, not for it, a predecessor failed, someone else's live claim: all of these are checked before it asks whether it is free, so a job that is no longer needed is never run.

## Commands (from `WebGLEngine/`)
```
node tools/ship/peerJobsCmd.mjs init   --url <repo>                    # once per peer
node tools/ship/peerJobsCmd.mjs submit --id h69-search --rounds 69 --gpu any
node tools/ship/peerJobsCmd.mjs submit --id h70-gpu --rounds 70 --gpu required
node tools/ship/peerJobsCmd.mjs submit --id h71-intel --rounds 71 --gpu forbidden --cpu-match Intel
node tools/ship/peerJobsCmd.mjs plan --file tools/ship/rigOrder.json --dry-run   # the whole ordered plan; without --dry-run it submits it
node tools/ship/peerJobsCmd.mjs status                                  # jobs, WHAT RUNS ON WHICH PEER, every peer's state, attempts, results
node tools/ship/peerJobsCmd.mjs watch                                  # on each peer; --once, --dry-run, --interval 120
node tools/ship/peerJobsCmd.mjs cancel --id h69-search
node tools/ship/peerJobsCmd.mjs request --gate tools/ship/mutateIsolated-selfcheck.mjs --platform win32   # a gate request: needs no key
node tools/ship/peerJobsCmd.mjs request --verify --platform win32        # the ship's whole verify at HEAD; --ship-version v4942 to check the marker too
node tools/ship/peerJobsCmd.mjs request --verify --after-verdict --platform win32   # verify, then afterVerdict in the same checkout if ALL GREEN
node tools/ship/peerJobsCmd.mjs request --verify --after-verdict --fresh-clone --platform win32   # the same in a new full clone of origin
node tools/ship/peerJobsCmd.mjs approve                                # show each waiting request; y signs it into a job, r rejects it
node tools/ship/peerJobsCmd.mjs pending --json --no-sync               # every waiting request as JSON, from the queue checkout as it is (what the dock card reads)
node tools/ship/peerJobsCmd.mjs approve --yes --id <id> --digest <hex>  # sign that ONE request, only if it still hashes to the digest that was shown
node tools/ship/peerJobsCmd.mjs result --id <id> --wait               # the verdict and the gate's FAIL rows
```
`submit` pins the job to the current `HEAD` (or `--commit`); push that commit first.

## Interruptions, retries and order (2026-11-23)
- **Resume.** A run starts from the furthest copy of each data file of its rounds (a state by its `iter`, a search file by its lines), taken from the queue branch and from this peer's own mirror (`~/.swek/peerjobs/state/<id>/`); it shares them again at every beat (10 min) and when the runner exits. A peer that stops and restarts, or a different peer taking over a claim that missed three beats, therefore loses at most the iterations since the last beat (the searches also save their own state every 50 iterations).
- **Retries.** A failed run counts an attempt and releases its claim; the job is tried again after 10 minutes, from the saved state, up to 3 times; the third failure is the result (`status: failed`).
- **What is running, and where.** `status` (and the Queue button in the SweK server's panel) lists every claimed job with its peer and host and last beat, and every peer: idle, running which job at which round and phase, or not seen for N minutes.
- **Order.** The highest priority is taken first, then the oldest, then the smaller id. `plan` turns a plan file into one job per round with the plan's priorities, so free peers take different rounds at once and a single peer takes them in the plan's order. The order in the repository is `tools/ship/rigOrder.json`; its gate row fails if the order a lone peer takes differs from the one written.

## Studies: reports other than the head-to-head rounds (2026-11-26)
A third job kind, `study`, runs one entry of a closed registry, `WebGLEngine/tools/ship/studyJobs.mjs`. The job carries only the study's NAME. The peer builds `node tools/ship/studyRunner.mjs --study <name> --workers N`, and the runner at the job's commit refuses a name its registry does not hold, so the commands are always the reviewed ones.
- **List them:** `node tools/ship/studyRunner.mjs --list`.
- **Submit one:** `node tools/ship/peerJobsCmd.mjs submit --id rn-c-replay --study rock-nav-c-dev-replay --gpu any`, or fill the panel's study box. A filled box is sent instead of the rounds.
- **Replay studies** fly a registered set again into a scratch folder and compare it row for row with the committed files:
  - The verdict is IDENTICAL, DIFFERS (with the first differing row named) or INCOMPLETE.
  - Timing fields are taken out first.
  - Each row is compared on the committed row's own fields. Fields the code learned to record later are listed, not compared.
  - A difference is a finding, not a failed job.
- **Results** come back like a round's: `rig-out/<study>-report.json`, `rig-out/<study>-part<k>.log`, and each produced file as `rig-out/<study>--<file>`.
- **Registered now:** `rock-nav-a-dev-replay` and `rock-nav-c-dev-replay` (`brain/ROCK_NAV_WIP.md`). The first was run by hand in the cloud session: 70 s on 4 cores, IDENTICAL on all 240 rows.
- **A "fly" study** (a registered round flown for the first time on the rig) is added to the registry in the commit that registers the round.
- **Limits:**
  - A replay study does not resume. A failed run is retried from the start, which is fine for minutes-long studies.
  - The `plan` command still makes only rounds jobs.

## Fly studies: the denoiser and upscaler rounds' harvests (2026-12-05)
Keith: "Can we enable the Brain Job Repo Report Runner to handle these reports?" A **fly** entry of `tools/ship/studyJobs.mjs` runs ONE harvest of a registered round on a peer and hands back the files it wrote.
- **What an entry may be** (`flyProblems`, held by `studyJobs-selfcheck` row 12):
  - one part;
  - its command one of `FLY_COMMANDS` (`tools/denoiseStudy.mjs` only);
  - given `--cache <folder>`;
  - the files it produces, 1 to 4 `render/*.json`.
- **The cache** is outside the job's checkout: `SWEK_STUDY_CACHE/<id>`, else `~/.swek/peerjobs/cache/<id>`. A retried job therefore picks up the sequences it already rendered, as `--cache` does by hand.
- **What comes back:** each produced file as `rig-out/<study>--<file>`, with its size and sha-256 in `rig-out/<study>-report.json`. The verdict is FLOWN only when the harvest exited 0 and every file came back; otherwise INCOMPLETE.
- **The bytes are committed unread,** as with a zip: they come off the queue branch's `results/<job>/rig-out/` and are committed to the working branch before anyone reads them.
- **A round with a training and a test harvest is two entries.** The test job is submitted at the commit that holds the committed training file, so the test reads the bytes that were committed unread.
- **Registered:** none yet. A round adds its entry in the commit that registers it, starting with round 93.

## GPU classes, proven at claim time (2026-12-05)
Keith: "Would we need the peer to report having a gpu before accepting a rig job that requires a gpu?" Yes. `gpu: required` means only that `nvidia-smi -L` lists a card, so:
- the Intel box's integrated GPU reads as none;
- a box can list its card and still fail to run (the 1080's `dxcompiler.dll` error 87).

A target may now name a GPU **class**: `--adapter intel/gen-9`, `--adapter nvidia/pascal`. This is vendor/architecture as the engine's per-adapter tables key it, also in the panel's "GPU class" box.
- **The probe:** a peer runs `tools/ship/gpuProbe.mjs` in its own process, with a 2-minute limit. It does one compute dispatch on the native adapter (Dawn, as the native gates use) and checks all 64 numbers it reads back. A crash or a timeout is a failed probe, not a dead peer.
- **When it runs:** when `watch` starts, whenever its last probe is over 15 minutes old, and **again just before claiming a job that names a class**. If that fresh probe says no, the job is not claimed.
- **What matches:** a probe that ran ok, within 15 minutes, on a hardware adapter of that class. A software adapter (SwiftShader, llvmpipe, WARP) never matches. `--no-gpu` makes the probe fail.
- **`status` shows** each peer's last probe: `probed win32/intel/gen-9`, `software adapter ...`, or `GPU probe failed`.
- **`gpu` is unchanged.** An Intel-box job is `--gpu forbidden --cpu-match Intel --adapter intel/gen-9`.
- **What the probe does not prove:** that a browser on the box reaches the same adapter (a `realGpuRun` job's page). Such a failure fails the job, which is retried up to 3 times, and its log says why.

## Gate jobs, verify jobs and requests (2026-12-07)
Keith: "lets build the gate job kind for the peer runner". The 2026-12-07 publish went red on Windows only: a mutateIsolated row needed a symlink right the account lacks. A cloud session runs Linux and could not see it. Now a session can ask one of Keith's boxes to run a gate and read the answer.
- **A gate job** (kind `gate`) names ONE `*-selfcheck.mjs`, as a plain path under `WebGLEngine/`: no `.` or `..` part, nothing starting with `/` or `-`, no `\`. The peer runs `node <gate>` in a clean worktree of the job's commit, like any job. It takes no rounds, workers or zip.
- **A time limit:** `timeoutS`, 10 to 3600, 600 when not given. At the limit the gate is killed with every process it started (its process group; `taskkill /T` on Windows).
- **The verdict is the result:** `ok` (exit 0), `red` (any other exit; the note counts the FAIL rows and quotes the first), or `timeout`. It is FINAL: a red gate is the answer, not a run to try again. The gate's output is `results/<id>/peerjob.log`. A gate that is not at the commit is a final `failed`.
- **A verify job** (kind `verify`; Keith: "could we also push a Verify request through the peer rig jobs?") runs `node tools/ship/verify.mjs`, the ship's whole hard-fail check, at the job's commit on the peer's box. Its command line is fixed: `--version <v>` is added only when the job names `shipVersion` (v and 3 to 6 digits), and nothing else of verify's options can reach it (never `--skip-qa`). Its limit is 5400 s unless it names one (60 to 14400): Keith's 12-core Windows box took 3025 s for one verify, too near the first default of 3600. Its verdict is final like a gate's: `ok` for ALL GREEN, `red` for DO NOT SHIP (the note counts verify's own `[verify] FAIL` rows and quotes the first), `timeout`.
- **A verify can go on to afterVerdict** (`afterVerdict: true`, `--after-verdict`; Keith: "afterverdict too."). After ALL GREEN, and only then, the peer runs `node tools/ship/afterVerdict.mjs`, the ship's step after `[ship] SHIP`, in the SAME checkout: verify rewrote the timing record that afterVerdict's gates read, so afterVerdict must see the tree verify left. Its output follows verify's in the one log. One limit covers both: 9000 s unless the job names one, and afterVerdict gets what verify left of it (counted from verify's start). The verdict: a verify that is not ALL GREEN is the answer (the note starts "afterVerdict not run"); else afterVerdict's exit decides: 0 `ok`, 1 `red` (the note counts its RED rows and quotes the first), 3 `not-graded` (afterVerdict's own answer on a shallow clone, which cannot grade the gates that read history: never a pass), killed at the limit `timeout`. The job's exit is afterVerdict's. A peer whose engine checkout is shallow (depth 1) will answer `not-graded` from a worktree: `git fetch --unshallow` there once, or ask for a fresh clone.
- **A verify can run in a fresh clone** (`freshClone: true`, `--fresh-clone`; Keith: "we would also want to be able to initiate a new clone for the verdict and afterverdict to use."). In place of a worktree of the peer's engine checkout, the peer makes a NEW, FULL `git clone` of that checkout's `origin` in its temporary folder and checks out the job's commit there: its own `.git`, the whole history whatever the peer's checkout is (so afterVerdict can grade the gates that read history), and nothing of that folder's own state. When the peer's checkout is itself full, its objects are borrowed (`--reference` then `--dissociate`: the new clone keeps its own copy), so the repository (about 1 GB of packs) is not downloaded again; a shallow checkout means a full download. Verify and afterVerdict both run in it, `node_modules` is linked in as for a worktree, the box's sweep timings are carried as before, and the folder is removed after the run. The clone's minutes are not taken from the time limit. A clone that fails is an attempt (tried again); a commit the clone does not have, or a checkout with no `origin`, is a final failure (a checkout that fails with the commit there is tried again: see the next point). Only a verify can ask for one.
- **A fresh clone checks for room first** (2026-12-07, after verify-a7a5c0b5-tpp2r3 on Greener: its clone filled the disk, the checkout failed, and the queue's own git then could not write its index). Before the clone the peer measures the free space where the clone goes and what the clone needs: the peer checkout's packed history, the commit's files, and 2 GB to spare for what the verify writes (`P.cloneRoom`; about 4 GB for this repository). The log says both (`room for a fresh clone: 61.3 GB free, 4.0 GB needed`). Too little room is a failure to try again, not final: make room and the job runs on its next attempt. A checkout that fails with the commit there (a full disk, a name Windows refuses) is also tried again, with git's words and the space left; only a commit the clone does not have is final. A size that cannot be measured blocks nothing, and the log says so.
- **A publish that fails does not lose the run** (the same job). If the queue's git cannot publish the result, the peer still says the outcome and its note, git's own fatal line (its warnings, such as a CRLF note, are left out so the reason shows: `P.gitWords`), and that the claim is still its own; the watch exits 1, and the job's checkout and log are still removed. The peer's next watch resumes its own claim at once and runs the job again.
- **The runner's log is kept beside the job's checkout, not in it** (`<checkout>.log`; the same job: rootLayout went red on "UNJUSTIFIED IN ROOT: peerjob.log"). It is still the result's `peerjob.log`, and it is removed with the checkout.
- **A verify without a version cannot pass:** verify fails its "version marker" row when no `--version` is given, so it is never ALL GREEN and afterVerdict never runs. A verify for a publish needs that publish's version (`--ship-version vNNNN`), which the chat that publishes gives.
- **A verify keeps the box's sweep records** (2026-12-07, both of them, Keith: "are we able to do the verify and afterverdict on the publish we are still doing?"). `tools/ship/sweep-timings.local.json` and `tools/ship/sweep-rotation.local.json` (`P.VERIFY_BOX_FILES`, not tracked) are copied into the job's checkout before the run and back to the box's store (`~/.swek/peerjobs/box/`) after it, so a gate a verify killed alone stays known to the next verify on that box. While the store has none of a file, the verify takes the peer's own engine checkout's copy, which is the record of the last verify run there: the ship skill's "copy from the last verified clone" (7b), done for you. The log's first lines say which: `this box's record`, `seeded from <path>`, or `NONE on this box: the sweep starts without it`. The peer's checkout's copy is never written. The ship skill measured why both matter: v4935's verdict without them took 82 minutes, called 480 gates over budget and capped one.
- **A job's checkout borrows the browser gates' packages** (2026-12-07). Every job's worktree or fresh clone links in `P.LINKED_DIRS` from the peer's own checkout: `WebGLEngine/node_modules` and `WebGLEngine/tools/render-qa/node_modules`, where Playwright is installed (a junction on Windows). Without the second, v4819's clone-verify went DO NOT SHIP on 103 browser gates that were that one fact. So **the peer's own checkout must have run the skill's `npm install` in `tools/render-qa`** (7c), and the box needs `node tools/ship/ensureDxc.mjs --write` once (it writes beside the browser, outside any checkout). Before a checkout is removed the links are taken out as links, so no removal can reach the peer's own folders.
- **A request** is an unsigned gate or verify job in `requests/<id>.json`. `peerJobsCmd request --gate <path>` or `request --verify` writes it with NO key: the gate (or verify.mjs) must be at the commit and the commit on a branch of origin (push it first). Only gates and verifies can be requested.
- **It waits for approval.** On a box that has the key (the command also reads the Brain Job Runner's key in `~/.voxelbridge`), `peerJobsCmd approve` shows each waiting request: the gate and limit, the commit with its subject and the branches that hold it, whether the gate is at that commit, the change since `origin/main`, who asked, the target and the note. `y` signs it into `jobs/<id>.json`, and any peer the target fits runs it. `r` rejects it: its result is `rejected`. Anything else leaves it waiting. What is signed is exactly what was shown: a request that changed in between is refused.
- **The runner says how to approve** (2026-12-08; Keith, of the runner's `request <id>: NOT RUN (waiting for approval ...)` line on Greener: "it could also include the dos command to copy and run, to approve it"). Under each request waiting for approval, `watch` and `status` print the two lines that approve it from the runner's own checkout, the folder of the `peerJobsCmd.mjs` that printed them (`P.approveHint`): `cd /d <that WebGLEngine>` on Windows (plain `cd` elsewhere; the path quoted when it needs it), then `node tools/ship/peerJobsCmd.mjs approve --id <id>`. Keith's approve had run in an older checkout, which has no `approve`. Nothing is printed under a job, under a request whose result is in, or on a peer that opted in. The lines name the folder, not what is in it: a checkout switched to an older branch after the watcher started has no `approve` either.
- **Or a peer opts in.** The Brain Job Runner panel has a box, "run the gate and verify requests sessions push, **without my approval**", OFF by default (`watch --run-requests` on the command line). A peer with it ticked runs valid gate and verify requests unsigned (a verify takes the box for up to an hour and a half by default, two and a half with afterVerdict). Such a box trusts everyone who can push to the repo. It still runs only a commit that is on a branch of origin (a commit fetched by its id alone could be a fork's), with the time limit. A change of the box applies when the runner next starts; the panel says so, and it does not restart the runner for you (that would kill a run in progress).
- **The session reads the answer** with `peerJobsCmd result --id <id> --wait`: the verdict, the log's FAIL rows and its last lines. Exit 0 ok, 1 not ok (red, timeout, not-graded, failed, rejected), 3 no result yet.
- **Which box:** `--platform win32` (or `linux`, `darwin`), `--peers <names>` and the other target fields. Every peer now says its platform, and `status` shows it.
- `request`, `approve`, `reject`, `result`, `status` and `watch` make a queue checkout of their own when `--dir` has none: from `--url`, or else from the engine's `origin`.
- Also fixed in passing: a job's `node_modules` link into its worktree is a junction on Windows (a directory symlink needs the right the publish lacked), and a link that fails is logged, not thrown.
- **Not checked here:** the Windows kill (`taskkill /T`) and the junctions ran on no Windows box (the render-qa junction and its unlinking before removal are held by the gate's source rows); the gate reads them from the source. Neither the real verify.mjs nor the real afterVerdict.mjs ran under the runner here: the gate drives stand-ins that print their rows and exit as they do. The fresh clone was made from a local bare repository, not over the network.

## Approving from the dock (2026-12-08)
Keith: "will i have to approve each new requests manually each time you want to initate a request? In SweK Engine with the main render window, we could have a popup window notification that there was a request waiting for approval [...] through the gauge/avatar mini dock", "with approve and reject buttons on the popup". There are two answers. Every request can still be approved one at a time, and that now happens on a card under the dock, with no command line. Or a box can opt in to run requests without approval (the requests box above).
- **The card.** Every page with a dock starts one asker, whether the render view's (`ui/dockedGauges.js`) or any other page's (`ui/pageGauges.js`). It is `ui/peerRequestNotify.js`, one per page however many docks start it. It asks the server's bridge `GET /peerjobs/requests` once a minute while the page is shown, and again when the page comes back into view. Each waiting request becomes a card hung 8 px under the dock (12 px from the top of the window when there is none), and the dock's robot waves once for each new card. The card's lines are the ones `peerJobsCmd approve` prints: the gate or verify and its limit, the commit, who asked, the target, the note, then the commit's subject, its branches, whether the gate is at that commit, and the change since `origin/main`.
- **Approve** posts `{ id, digest }`. The digest is the SHA-256 of the request exactly as the card shows it (`P.specDigest`, over the canonical spec). The bridge runs `approve --yes --id <id> --digest <digest>`, which signs that one request only while it still hashes to that digest. A request that changed after the card was drawn is refused ("NOT approved: this is not the request that was shown"), and the card stays with those words and its buttons. **Reject** posts `{ id }` and runs `reject --id <id>`. The card shows the command's own outcome line and closes 4 s after an action that went through. A request asked again with different contents is a new card, so an old card never approves new words. The x closes a card unanswered, and that card is not shown again on that page while the request waits.
- **A request that cannot be approved** (it fails the queue's checks, or was cancelled) gets a card with its reasons and Reject alone. A file that is not JSON gets a card with no buttons.
- **What it reads.** The bridge runs `pending --json --no-sync`, which makes no network read. It reads the runner's queue checkout as the watcher last synced it, so a new request shows after the watcher's next look, plus up to a minute for the page and 20 s of the bridge's cache. Each answer carries `asOf`, the time of that checkout's last fetch. An approve or reject clears the cache. Several pages asking at once share one run.
- **When nothing shows.** With the runner off, no queue address, or no signing key on the box, the bridge answers "not active", runs nothing, and the page takes its cards down. The routes are trusted-only like every `/peerjobs/*` route: a page the server does not trust (403), or a server without the bridge (404), asks once and stops for good.
- **Any other notice** can use the same cards. `import { dockNotify } from "/ui/dockNotify.js"` (or `window.swekDockNotify`) gives:
  - `show({ key, title, lines, actions })`, where each action is `{ label, kind: "go" | "stop" | "plain", run: async () => ({ ok, text }) }`. Showing a key that is already up updates that card in place;
  - `withdraw(key)`: the source no longer has it, and it may come back;
  - `dismiss(key)`: gone for good on this page;
  - `keys()`.
- Gate: `ui/dockNotify-selfcheck.mjs` (the card, the words, the docks' hooks, and a live page in Chromium against a stub bridge). The bridge's routes are in `peerJobsBridge-selfcheck.mjs` section 11; `pending` and `approve --digest` are in `peerJobs-selfcheck.mjs`.
- **Not checked here:** the real server's trust decision (a stub answers in the gate) and the real dock's look. A real request approved from a card on a real box has not been tried yet: that is the first approval Keith makes with it.

## Run-now jobs: pre-emption (2026-12-11)
Keith: "Would the rig runner be able to keep polling after taking a job, and if a new rig job came in with a RUN Now priority, such as a publish verify, could it pause current job and pick up the new RUN now job?"
- **Asking for one.**
  - **On the command line:** `submit` or `request` a gate or a verify with `--preempt`.
  - **In the SweK server's panel:** fill the gate box or tick verify (with an optional ship version), then tick **RUN NOW** and Submit.
  - **On the dock's approval card:** a waiting gate or verify request has a **RUN NOW** tick. Ticked, Approve (or Approve for this
    session) signs it as a run-now job (`approve --preempt`). A request that already asked for it shows the tick checked and locked.

  Whichever way it is asked for, the job carries `preempt: true`, and `status` marks it RUN NOW. Only a gate or a verify may pre-empt. Both are short and run under a time limit, so a paused job waits a bounded time. A rounds, selftest or study job with `--preempt` is refused.
- **What a busy peer does.** While it runs a rounds, selftest or study job, `watch` looks at the queue again every `--interval` seconds (120 by default), as well as sending its 10-minute beat. When it finds a run-now job it would run:
  1. It **claims the run-now job first**. If another peer wins that claim, nothing is stopped.
  2. It **stops the running job's whole process tree**: `taskkill /T` on Windows, the process group elsewhere. The job is stopped, not suspended. Running both at once would skew the run-now job's timings (a publish verify records them), and suspending a process is fragile on Windows.
  3. It **pauses the job on the queue**. The claim is released and `paused/<id>.json` is written. **No attempt is counted**, so a pause never uses up one of the three tries.
  4. It **runs the run-now job**, then goes on as usual. The paused job is free again, and whichever peer takes it next resumes it (`status` lists it as paused until then).
- **An idle peer goes first.** When another peer is idle, seen within the last 30 minutes, and not ruled out by the job's target (peers named, platform, GPU), it gets 300 s from when the busy peer first saw the job to take it. Only after that does the busy peer pause its own job. A run-now job that no idle peer can take is handled at the next look.
- **Never paused:** a running gate or verify. Either would start again from nothing.
- **What a pause costs, by kind:**

  | Kind | What is lost |
  |---|---|
  | rounds | The iterations since the last shared state (the beat, every 10 minutes, or the searches' own save every 50 iterations), as after any interruption. |
  | study (fly) | The scenes already rendered stay in the peer's cache (`~/.swek/peerjobs/cache/<id>`, outside the checkout), but the training or test step in progress starts again. A different peer taking it starts with an empty cache. |
  | selftest | Starts again. |

- **A job that ends on its own** with exit 0, just as it is stopped, is its result as ever. The run-now job runs after it.
- `--once` counts the run-now job as its one run, and leaves the paused job for the next watch.
- **Gate:** `peerJobs-selfcheck.mjs` section 17 covers:
  - the field and its kinds;
  - the order (a run-now job comes before every priority);
  - `P.preemptFor`, including the 300 s an idle peer gets;
  - `Q.pause` on a real git repository;
  - the command end to end. A peer runs a selftest whose stand-in hangs with a child of its own. A run-now gate is submitted. The peer stops both processes before the gate begins (the gate checks), pauses the selftest with no attempt counted, and runs the gate. The next watch resumes the selftest to ok.
- **Not checked here:**
  - a real Windows box (`taskkill /T` is checked by source row, as for a gate's time limit);
  - two real peers racing for the run-now job;
  - the real server's trust decision for the panel's and card's routes (a stub answers in the gates) and a person's real click on a real dock.
- **Gates for the ticks:** `peerJobsBridge-selfcheck.mjs` section 12 (the panel's gate and verify jobs, preempt on submit and on approve, the
  form) and `ui/dockNotify-selfcheck.mjs` (a card's ticks, and the peer card's RUN NOW live in Chromium: the tick stays ticked while the card
  is re-drawn each look, and Approve posts preempt).

## Can the registered runs go through the GPU Brain interface? (measured 2026-11-23)
**As peers, yes; as GPU compute, no.** A GPU box is already a peer (`--gpu required` targets it, `--gpu forbidden` keeps a job off it), and its CPU cores run the rounds like any other peer's. Sending the flights themselves to the GPU does not pay, for three measured reasons:
- A head-to-head flight is the tank simulation (`render/subAquariumSim.mjs`, 4800 ticks of 1/30 s for 160 s), not a network. Timed on this machine: 49 ms per flight with a four-weight law and 62 ms with the 963-weight network, so **the network is about 13 ms (21 percent) of a flight and the other 79 percent is the simulation, which the GPU Brain does not touch**. Free inference would save at most about a fifth.
- The network's share is 2.7 microseconds per tick per flight. A WebGPU dispatch and read-back per tick costs far more than that, even batching all 144 flights of a train-set evaluation into one dispatch (the repo's own v4870 round found the same for a two-ship duel: a GPU does not make that kind of loop faster).
- The GPU runs float32; the series' flights are float64 and every round is read against stored results ("byte for byte" the same loop). A GPU path would be a different experiment, not a faster run of this one.
What would help is more CPU cores: the searches are four independent seeds (each can use a core) and every evaluation is 144 independent flights. Porting the whole tank simulation to the GPU would be a project of its own.

## Known limits
- One job at a time per peer; a cancel does not kill a run that has begun. (A run-now gate or verify does stop one, and pauses it: above.)
- Results go back into git: fine for zips of a few MB, not for gigabytes (large files would need LFS or a different store).
- The queue checkout is the peer's own and is reset to the remote at every step; do not keep anything in it.
- A rig that is not allowed to reach the git remote cannot take part.

## In the SweK server (Brain Job Repo Report Runner)
- **Boot Options checkbox** "Brain Job Repo Report Runner", **default off**. Ticked: the server starts the watcher (`peerJobsCmd.mjs watch`) as a child process, now and at every boot (a few seconds after the port is bound). Unticked: no process, no network, nothing fetched.
- **Panel** (chip "Brain Job Runner", filed under System Tools): status, the queue repo address, this peer's name, GPU yes/no/detect, how often to look, an engine repo address (only when this engine is a zip install and not a git checkout, so a job can run at its commit), the **write-only signing key**, the **requests box** (run the gate and verify requests sessions push without approval; off by default), Start / Stop, the queue as the command prints it, a submit form and a cancel button, and the watcher's log.
- **Bridge** `ai-bridge/peerJobsBridge.js` (`/peerjobs/*`, **trusted requests only**, every route): config in `~/.voxelbridge/peerjobs.json`, key in `~/.voxelbridge/peerjobs.key` (mode 600; no route returns it), queue checkout in `~/.voxelbridge/peerjobs/queue`. Every command is run with an argument list (no shell) after each field is validated. A watcher that dies is restarted after 30 s; one that keeps dying within 10 s is not restarted after the fifth time. Stopping kills the watcher's whole process tree, so a job in progress goes with it.
- Gates: `peerJobs-selfcheck.mjs` (the queue and the rules), `peerJobsBridge-selfcheck.mjs` (the bridge, its wiring in `server.js` and the checkbox and panel in `server.html`).

## When GitHub cannot be reached, or the queue checkout is damaged (2026-12-28)

`watch` does not end any more. It says what is wrong and what mends it, waits, and looks again every `--interval` seconds.

| What git says | What the runner does |
|---|---|
| the sign-in is refused | Says how to sign in again and waits. This is the box's own git sign-in, not a chat's GitHub connector. Only the first look may open git's sign-in window. |
| GitHub cannot be reached, or the disk is full | Waits. Nothing is moved or removed. |
| another git holds the checkout | Waits. A lock older than 10 minutes is cleared. |
| the queue checkout is damaged | Fetches a new copy beside it, then swaps the two. The old folder is kept as `queue.broken-<time>`; delete it whenever you like. |
| words the runner does not know | Waits twice, then makes the checkout again as above. |

**Nothing has to be deleted by hand.** A single queue file that is not valid JSON was, and is, listed and never run.

**A finished job's result is not lost.** It is written to `~/.swek/peerjobs/outbox/<id>/` before it is pushed. If the push fails, a later pass sends it, and the job is not run again. If the queue already
has a result of that id, that one stands and this one is moved to `outbox-not-sent/`.

**Running a gate with no queue at all:**

    node tools/ship/peerJobsCmd.mjs run --id <id>
    node tools/ship/peerJobsCmd.mjs run --gate tools/ship/<name>-selfcheck.mjs [--commit <sha>] [--timeout-s N]
    node tools/ship/peerJobsCmd.mjs send

`run --id` takes a job or request the box already knew at its last look. `run` shows what it would run and asks; the person at the box is the approval. The commit has to be in the box's own checkout. The
result waits in the outbox until `send`, or the next `watch`, reaches GitHub.

## Commits handed over as a file (2026-12-28)

    node tools/ship/peerJobsCmd.mjs watch --name greener --bundles
    node tools/ship/peerJobsCmd.mjs bundle

A chat that cannot reach GitHub can hand its commits over as a `*.bundle` file. With `--bundles` the watcher looks in your Downloads folder (or the folder you name after it) on every pass, shows the branch, the
commits and the number of files, and asks. `y` and Enter pushes, `n` leaves it; the runner goes on working meanwhile. `bundle` does the same once.

Only a branch under `claude/` is pushed, only forward (nothing on GitHub is written over), and only the commit that was shown. Your checkout and the file itself are not changed. A bundle that changes `.github/`
says so. The watcher that the SweK server starts does not look for bundles: there is no window to answer in.
