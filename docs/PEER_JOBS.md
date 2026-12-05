# SweK peer jobs: a git branch as the queue for long runs

Status: second slice (2026-11-23). The SweK server drives it (below). Library, queue operations, command and gate exist (`WebGLEngine/tools/ship/peerJobs*.mjs`, gate `peerJobs-selfcheck.mjs`, 276 mutants, 7 declared equivalent). A job was run end to end by hand on one machine: submitted, claimed, run in a worktree of its commit, result pushed. **Not built yet:** a second real machine; results larger than a few MB.

## The idea
Keith: push a job file to a git folder; whichever SweK peer is free picks it up, queues it if busy, checks it is still wanted when free, runs it on the box the job asked for (the GPU box, the Intel CPU box), and pushes the result back.

## The folder (branch `peer-jobs`, never the working branch)
| path | what |
|---|---|
| `jobs/<id>.json` | a signed job |
| `claims/<id>.json` | who is running it, with a heartbeat |
| `cancel/<id>.json` | a request to stop wanting it |
| `results/<id>/` | `done.json` and the result files (`rig-out/*.zip`, `peerjob.log`); a file above 90 MB is left out and named under `skipped` |
| `state/<id>/` | the job's data files (`head-to-head<round>-state-<seed>.json`, `-search.jsonl`, results), shared at every beat so ANY peer can resume it; removed when the job finishes |
| `attempts/<id>.json` | how many times a run failed, by whom, and when |
| `peers/<name>.json` | what each peer is doing now (idle, or the job, round and phase) and when it was last seen |

## A job is not a command
Anyone who can push to the branch could otherwise run anything on every peer. So:
- a job names a **kind** from a closed list (`rounds`, `selftest`), round numbers (digits only), a target and a commit; **the peer builds the command line itself** (`argvFor`) and nothing else from the file reaches it;
- an unknown field is refused;
- the job carries an HMAC-SHA256 signature under a secret every peer holds (`~/.swek/peerjobs.key` or `SWEK_PEERJOBS_KEY`); one that does not verify is listed and never run;
- the job runs in a clean `git worktree` of the commit it names, so the code is the code that was reviewed.

## Who runs what
Target: `gpu` any / required / forbidden (forbidden is the CPU-only box), `minCores`, `peers` (names), `cpuMatch` (substring of the CPU model, e.g. `Intel`). Priority -9..9, then oldest first. `after` lists jobs that must have finished ok; one that failed skips the job. `expires` drops a job nobody got to.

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

## Can the registered runs go through the GPU Brain interface? (measured 2026-11-23)
**As peers, yes; as GPU compute, no.** A GPU box is already a peer (`--gpu required` targets it, `--gpu forbidden` keeps a job off it), and its CPU cores run the rounds like any other peer's. Sending the flights themselves to the GPU does not pay, for three measured reasons:
- A head-to-head flight is the tank simulation (`render/subAquariumSim.mjs`, 4800 ticks of 1/30 s for 160 s), not a network. Timed on this machine: 49 ms per flight with a four-weight law and 62 ms with the 963-weight network, so **the network is about 13 ms (21 percent) of a flight and the other 79 percent is the simulation, which the GPU Brain does not touch**. Free inference would save at most about a fifth.
- The network's share is 2.7 microseconds per tick per flight. A WebGPU dispatch and read-back per tick costs far more than that, even batching all 144 flights of a train-set evaluation into one dispatch (the repo's own v4870 round found the same for a two-ship duel: a GPU does not make that kind of loop faster).
- The GPU runs float32; the series' flights are float64 and every round is read against stored results ("byte for byte" the same loop). A GPU path would be a different experiment, not a faster run of this one.
What would help is more CPU cores: the searches are four independent seeds (each can use a core) and every evaluation is 144 independent flights. Porting the whole tank simulation to the GPU would be a project of its own.

## Known limits
- One job at a time per peer; a cancel does not kill a run that has begun.
- Results go back into git: fine for zips of a few MB, not for gigabytes (large files would need LFS or a different store).
- The queue checkout is the peer's own and is reset to the remote at every step; do not keep anything in it.
- A rig that is not allowed to reach the git remote cannot take part.

## In the SweK server (Brain Job Repo Report Runner)
- **Boot Options checkbox** "Brain Job Repo Report Runner", **default off**. Ticked: the server starts the watcher (`peerJobsCmd.mjs watch`) as a child process, now and at every boot (a few seconds after the port is bound). Unticked: no process, no network, nothing fetched.
- **Panel** (chip "Brain Job Runner", filed under System Tools): status, the queue repo address, this peer's name, GPU yes/no/detect, how often to look, an engine repo address (only when this engine is a zip install and not a git checkout, so a job can run at its commit), the **write-only signing key**, Start / Stop, the queue as the command prints it, a submit form and a cancel button, and the watcher's log.
- **Bridge** `ai-bridge/peerJobsBridge.js` (`/peerjobs/*`, **trusted requests only**, every route): config in `~/.voxelbridge/peerjobs.json`, key in `~/.voxelbridge/peerjobs.key` (mode 600; no route returns it), queue checkout in `~/.voxelbridge/peerjobs/queue`. Every command is run with an argument list (no shell) after each field is validated. A watcher that dies is restarted after 30 s; one that keeps dying within 10 s is not restarted after the fifth time. Stopping kills the watcher's whole process tree, so a job in progress goes with it.
- Gates: `peerJobs-selfcheck.mjs` (the queue and the rules), `peerJobsBridge-selfcheck.mjs` (the bridge, its wiring in `server.js` and the checkbox and panel in `server.html`).
