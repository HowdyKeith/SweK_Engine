---
name: ship
description: Ship a numbered SweK_Engine version (vNNNN) -- version bumps, changelog, knowledge index, staleness, claim check, verify, commit, push, fast-forward main. Use when the user says "ship it as vNNNN" or "ship the round".
---

# Ship a SweK_Engine round as vNNNN

The ritual is a fixed sequence. Every step has bitten at least once; the notes beside each one say how.
Run everything from `WebGLEngine/` unless a step says otherwise -- `verify.mjs` resolves paths from cwd
and reports a spurious ENOENT from the repo root.

## 0. Before touching version numbers

- The working tree must contain only this round's work. `git status --short` -- read it, do not skim it.
- Every gate this round added or touched is green: `node tools/ship/<name>-selfcheck.mjs`. Count reds with
  `grep -c '^  FAIL'`, never `grep -c FAIL` -- a PASS line whose detail contains the word FAILURE counts
  as a red under the loose pattern and once made a clean baseline read as 1.
- Every new gate has been SABOTAGED: break the thing it guards, watch it go red BY NAME, restore. A sabotage
  that goes 0 red is a finding, not a pass -- it means the input never reached the guarded branch (v4290's
  eps, v4297's `124\t180031` row and the empty node_modules skip-list). Fix the check, re-sabotage, and log
  each sabotage with its result in the gate's header comment.
- No long-running gate is still in flight: `pgrep -fa "node .*-selfcheck.mjs"`. Gates rewrite
  `knowledge-index.json` and `cloud/swek-rendezvous/rendezvous-state.json` as side effects; a gate finishing
  mid-ritual dirties the tree after you staged it.
- Take the NUMBERS from the tree, never from memory or from main alone (v4871). Several sessions ship at once,
  and a number free on main can be spent on a branch:

      git fetch origin "+refs/heads/*:refs/remotes/origin/*"
      node tools/ship/versionPreflight.mjs --next      # names the next free vNNNN AND the next free gateSweep closing

  Use both: the version for the bump, the closing as the `sinceNNN` key of this round's gateSweep ledger entry.
  `node tools/ship/versionPreflight.mjs vNNNN` refuses a number while ANY branch copy is behind the remote (it names
  the fetch), and refuses a ledger closing another unmerged branch already declares for a different round.
  shipVerdict asks about the label before the pages, again after them and once more after verify, fetching if the view is stale; a label lost in
  that window ends DO NOT SHIP. If it is refused: take the next number `--next` names and re-bump.

## 1. Version bumps (two files, same note)

The round note is one long paragraph -- what was found, what was measured, what was corrected (including
anything YOU said earlier in the round that turned out wrong), what is unchecked and said plainly, and
`The tree stands at NNNN gates.` as the closing sentence. Lead with the correction if there is one.

    node tools/ship/bumpVersion.mjs vNNNN --note <scratch>/note.txt

It writes both lines and puts the ones before them on top of `docs/version-notes-engine.md` and `docs/version-notes-brain.md`. Since
2026-12-30 no old version line stands in the code (3.4 MB of them did); `bumpVersion-selfcheck` goes red when one comes back, which a merge
of an older branch can do: move it to the notes. The two lines, by hand if need be:

- `main.js`: `const ENGINE_VERSION = "vNNNN";   // vNNNN -- <note>`
- `brain/brain.js`: `const BRAIN_BUILD = "vNNNN";   // vNNNN -- <note> Full changelog on docs/CHANGELOG.md.`

Both must agree; verify.mjs checks "brain build vs engine version".

## 2. Changelog entry

Write the entry to a scratch file, ASCII ONLY (`LC_ALL=C grep -nP '[^\x00-\x7F]'` must print nothing;
use `--` not an em dash), with the heading form `## vNNNN -- <title>` and the same paragraph as the note.
It MUST contain the gate count as `NNNN gates` -- claimCheck-selfcheck requires `\b(\d{3,5})\s+gates\b`
in the newest entry and the count must equal the real one (`enumerateGates` in `tools/ship/gateSweep.mjs`,
or the `[knowledge]` line from step 3).

    node tools/ship/changelog.mjs --backlog <scratch>/backlog.md
    rm -f ../docs/CHANGELOG.md.bak          # the tool leaves a backup beside the real file; never commit it

## 3. Derived files

    node tools/ship/recordDrift.mjs                    # FIRST: every derived record this round moved, in milliseconds --
                                                       # the census rows (runtimeGap, assertionShape), closings, the
                                                       # knowledge index, timings. It REPORTS and never writes, on purpose
                                                       # (v3698: a loop that writes a record and grades it can pass its own
                                                       # work); the edits stay by hand, read off its lines.

    node tools/ship/orreryFleetScan.mjs --write        # AFTER the version bump, not before -- see below
    node tools/ship/orreryReachedScan.mjs --write     # same rule, same reason
    node tools/ship/buildKnowledgeIndex.mjs --write    # prints "[knowledge] NNNN gates" -- this is the count
    node tools/ship/observedGates.mjs --write          # v4485 -- merges the LAST sweep's completions into the
                                                       # monotone evidence ledger. Only ever grows; a gate the
                                                       # sweep killed at the cap keeps the time it was seen to
                                                       # take. Without it budgetEvidence goes red about how busy
                                                       # the box was rather than about the tree.
    node tools/ship/staleness.mjs --fix                # rewrites case-study.html's gate count
    node tools/ship/claimCheck-selfcheck.mjs           # must end "all checks pass"

`orrery-fleet.json` (v4329, #68) holds each vendored body's importers with their sizes and last commits, and
main.js is an importer of three. So its byte size changes the moment the version note is written, and baking
it BEFORE the bump leaves orreryFleet-selfcheck red on a size that moved by six hundred bytes. Bake it after
the bump and before the commit: sizes then match at HEAD, and the only thing left behind is each satellite's
commit hash, which the gate reports rather than fails because the commit that ships a round cannot know its
own hash. Re-bake `orrery.json` too (`node tools/ship/orreryBake.mjs --write`) if `vendor/` changed -- it was
left forty-five rounds at v4189 and two gates sat red on the register the whole time saying so.

`orrery-reached.json` (v4332, #48) is the same shape for what SweK read and did NOT take: it holds which
Khronos sample models this tree asks for by name, plus the wide count that measurement rejected. It carries
no byte sizes, so the version bump does not move it -- but it carries the head commit, and its drift check
demands POPULATION currency the same way, so bake it in the same step rather than remembering which of the
two is sensitive to what.

## 3b. Rotate the over-budget pool

    node tools/ship/sweepRotation.mjs --slots 80 --budget-s 300 --write

The quick sweep runs every gate under 3,000 ms and skips the rest. **The rest is 313 gates and no ship-time
step touches them**, so a gate that goes red up there is invisible until somebody looks -- v4460 looked and
found 22, eighteen of them in no register.

The rotation re-times a staleness-ordered slice SERIALLY and writes back what it sees, which is how a gate
that was evicted by a starved 8-way reading gets back in. *** IT IS WORTH RUNNING BECAUSE IT KEEPS PAYING:
the 2026-09-03 run brought 146 of 150 back under budget, median 2.80x faster than the reading that had
evicted them; the v4461 run brought 72 of 80. *** At 80 slots it covers the pool in about 5 rounds.

Two things it will do that are correct and look alarming:

- **It returns RED gates.** Five came back under budget red at v4461, so the next quick sweep reports them as
  NEW reds and the ship goes red. They were red the whole time and nothing could see them. Fix them, or say
  in the round why not -- *do not* register them to get green, and do not budget them back out. Both are
  named in the Never list below.
- **It changes `sweep-timings.json`.** That file ships with the round.

*** AND THE ONE RUN BEFORE v4461 WAS UNDONE INSIDE ITS OWN VERSION. *** All 146 returnees were back at exactly
their pre-rotation readings in the next commit to touch the timings, carrying the pre-v4408 stamp -- a file
read that did not contain the rotation's work. Nothing noticed for 49 versions. `sweepCoverage-selfcheck`
section 10 compares the rotation's own ledger against the timings every run and goes red if that happens
again; it costs a file read.

A step nobody is asked for happens when somebody remembers -- step 7 is the tree's measurement of what
remembering is worth, at 1.1% over 261 rounds. This step is written down for that reason.

## 3c. What a NEW gate or a NEW command-line tool owes (v4833 -- the first verdict of that round said DO NOT SHIP four ways)

- **A tool with exports needs a caller that is not a gate**, or the orphan census (graveyard 188, referenceKind 333) goes up and the verdict goes red. Split it: a library the gate holds (`tools/ship/x.mjs`) and
  an export-free command that imports it (`tools/ship/takeX.mjs`, the way `lagBlameWatch.mjs` has no exports on purpose). Name the library after its gate, or definitionGates calls its exports unnamed.
- **On a box that does not own the shared timing record** (the rotation or verdict prints `NOT writing sweep-timings.json: the record belongs to ...`), a new gate is in no record and the drift pre-flight,
  recordDrift and timingKind go red together. Before the verdict: `node tools/ship/boxTimings.mjs --record <gate>,<gate>` writes this box's tracked per-box record. The sweep also runs far more gates alone on such a
  box (362 at v4833, a 25-minute verdict): that is the box being foreign, not a regression.
- **`[verify] pool (...)` lines** say what the quick sweep did NOT run (the over-budget gates). A recorded red there that no register names fails the ship (tools/ship/poolWatch.mjs); fix it, never register it.

## 3d. Open the pages

    node tools/ship/openPages.mjs; echo "exit=$?"      # the engine page and every page this round touched; a minute or a few
    node tools/ship/openPages.mjs --all                # all of them, about a quarter of an hour: after a change to the bridge, the browser or a module everything loads

v4951 got a SHIP and its engine page could not start: a new route of the bridge answered for two of the files main.js imports, and
nothing in the ritual had ever loaded a page through the bridge. This starts the bridge of this tree on a port and in a folder of its
own, asks it for every script, style sheet and wasm file that any page loads, and opens the pages in a real browser. An uncaught error, a
script that does not arrive as a script, or an engine page that never finishes starting is a fault. The bridge only answers questions
meanwhile (`SWEK_READ_ONLY`), and a page reaches nothing but that bridge, so nothing is installed, saved, started or sent.

`shipVerdict.mjs` runs the first line itself, before verify, and does not ship when it exits 1 (a page has a new fault) or 3 (NOT RUN,
which is not a pass); run it by hand first, so that the verdict is not where you find out. A fault that has to stay goes into
`tools/ship/page-open-known.json` with the reason, never to get green, and never for the engine page.

## 3e. Pick every demo

    node tools/ship/openPages.mjs --demos; echo "exit=$?"               # every demo of the engine page's own menu; four to five minutes
    node tools/ship/openPages.mjs --demos --only maze,world             # only these

A page that starts can still have demos that show nothing: until v4952 a quarter of them did, an empty sky or a panel alone. Run it after a
change to `main.js`, the camera, the renderers, the world, the stage or a demo. An empty picture, an error, a lost camera, another demo
running in its place, or two demos with one name is a fault, and only what is wrong the second time counts. Exit codes, the list of known
faults and what a page may reach are those of 3d. The verdict does not run this one, because of its length. It says that a picture is
not empty, not that it is right: look at the demos that the round changed.

## 4. Verify

    node tools/ship/shipVerdict.mjs --version vNNNN --markers "SweK Dictate,/dictate/type"; echo "exit=$?"

`shipVerdict.mjs` (v4405) runs verify, reads its EXIT STATUS, scans every tracked file for conflict markers,
and prints one last line -- `[ship] SHIP` or `[ship] DO NOT SHIP -- <reason>` -- that is GENERATED FROM the
exit status rather than restated beside it. Ship only on `SHIP`, and never chain the git steps behind a grep
of the log: v4404 was pushed with three conflict markers in it because the chain read a tail that said ALL
GREEN from an earlier run while verify itself had exited 1. A tail that disagrees with the exit status in
EITHER direction is NO VERDICT -- not a pass. If you run verify directly instead, read `$?` and nothing else.

The PASS count is environment-conditional (SwiftShader, Playwright, WASM
availability) and is NOT a number to assert or compare between boxes.

Since v4833 it first asks whether this box can run the browser gates at all -- Playwright resolving, a browser on
disk, and on Windows dxcompiler.dll beside the headless shell -- and if not, prints `[ship] DO NOT SHIP -- NOT RUN`
with the one command that fixes it (`cd tools/render-qa && npm install --no-audit --no-fund`, or
`node tools/ship/ensureDxc.mjs --write`) instead of fifteen minutes of sweep and a hundred reds that are one fact.

Since v4303 verify runs the QUICK SWEEP (`tools/ship/quickSweep.mjs`): every gate under the budget in
`tools/ship/sweep-timings.json` (default 3000 ms), 8-way parallel with reds re-run alone, reconciled against
the red register. A KNOWN red is listed; a NEW red -- one no register names -- fails the ship. Expect it to
add a few minutes. Fix the new red or, if it is a real standing red, record it in `tools/ship/redCensus.mjs`
with a reason; never widen the register to get green. `SWEK_QUICKSWEEP=0` skips it while iterating and is
not a way to ship. The timings file is rewritten by the run and ships with the round (`git add -A WebGLEngine`
covers it). Gates OVER the budget are still only covered by the full two-phase sweep.

## 4a. Read the round's gates as Windows spells paths, before the rig is asked

    git fetch origin main
    node tools/ship/winPathLint.mjs --probe --native --changed --workers 3; echo "exit=$?"

Every gate the round changed (against origin/main), run plain and then under `tools/ship/winPathNative.mjs`, which spells
every path with backslashes. v4951 needed an extra rig verify for twelve gates and a laptop verdict for a thirteenth, all green
here and all red on Windows over a separator or an execute bit; this turns all thirteen red in the sandbox. A gate listed as
RED ONLY UNDER THE WIN32 SPELLING is read by hand: fix it, or say why Windows would not do that. Run it BEFORE main is
fast-forwarded -- afterwards `--changed` has nothing to compare. It is NOT Windows (drive letters, file locks, process.platform,
line endings are not reproduced), so a clean probe does not replace the rig. What it was measured at: brain/WIN_PATH_PROBE_2026-12-22.md.

## 4b. Grade what no ship-time step ran, before the rig is asked

    node tools/ship/afterVerdict.mjs; echo "exit=$?"      # --list prints the plan and runs nothing

*** THE VERDICT RUNS ITS GATES AGAINST THE RECORD FROM BEFORE ITS OWN SWEEP, AND THEN REWRITES THE RECORD. *** The
rig grades the record you COMMIT -- the rewritten one -- so a gate that reads the timing record can be green in the
sandbox's verdict and red on the rig's. v4815 shipped a SHIP verdict whose own write turned sweepCoverage red, and
Keith's rig found it: the sandbox had never run that gate against what it committed. After a SHIP, commit the record,
run this step, and only then hand the rig the command. A red here is fixed before the rig is asked, like any other.

*** AND THE SWEEP NEVER RUNS A GATE OVER ITS 3,000 ms LINE, EVEN WHEN THAT GATE IS A RECORD'S ONLY GUARD. *** v4819
shipped two such gates red past a SHIP verdict -- orreryFleet-selfcheck (the commit belt, 20.9 s) and
universeWire-selfcheck (the key drift, 5.4 s), both moved by the merge's re-vendors. Since v4835 this step is one
command (tools/ship/afterVerdict.mjs) that runs, alone and serially, every gate whose CODE reads the timing record
(the pattern this step used to carry as a one-liner, now held in that file) together with recordReach's `blockers`,
the gates that are a frozen record's only guard and over the line. A mention in a comment selects nothing, so
labResults' fifteen minutes are no longer on the list. It exits 1 on any red, names each one and why it was run, and
writes nothing.

*** A SHALLOW CLONE CANNOT GRADE TWO OF THESE GATES (v4838). *** The route the tree prints clones `--depth 1`. `orreryFleet-selfcheck` reads git history and `budgetExile-selfcheck` runs it live, so on such a clone
both read RED whatever the tree holds (measured on v4837: both exit 1 shallow, both exit 0 after `git fetch --unshallow`). `afterVerdict` now says `NOT GRADED` for them and exits 3 -- run `git fetch --unshallow` and
the command again; do not treat either as a defect in the round, and do not treat exit 3 as a pass.

*** AND TWO MORE KINDS (2026-12-19). *** The plan also holds every gate whose code calls a gate-list walker
(enumerateGates, gateFiles, walkGates, allGates, walkMjs) and sits over the line: a merge that adds gates moves what
those count. And `node tools/ship/afterVerdict.mjs --changed [--base <ref>] [--cap-s N]` ADDS the gates the range itself
touched that the verdict's sweep skipped for being over the line (default base origin/main; use the commit main was at
BEFORE the merge, as origin/main is the commit you are on after a fast-forward). It is opt in because it can cost most of
an hour: v4950's range was 35 gates, 1,513 s recorded and 2,336 s measured (the recorded costs of tree-walking gates run low: orphanScan is recorded at 31.5 s and took 433 s), and all of them read green. It prints the recorded cost first, and says so when a gate runs more than 3x its record. `--cap-s N` leaves
off the gates recorded over N seconds and lists each NOT RUN with its cost -- exit 3, never a pass. A base it cannot
resolve is refused (exit 2); on a shallow clone `--base HEAD` is the answer that always works.

*** THE PLAIN RUN ASKS TWO MORE THINGS (2026-12-23), measured in brain/SHIP_STEPS_2026-12-23.md. *** (1) The slow gates whose code
names a module this range changed, the most particular first, as many as fit in ten minutes of recorded time. It prints how many it
left out and the `--range-min N` that runs them all; read that number after a round that edited many modules. The range starts at
origin/main unless `--base <ref>` says otherwise, so run this BEFORE main moves. (2) Whether the browser's major version is the one the
slow browser gates were last read on (tools/ship/browser-read.json, one entry a platform). If not, the run exits 3 and names the
command: `node tools/ship/afterVerdict.mjs --browser --write`, over an hour, alone on the machine. Run it, mend or explain each red,
and commit the record. A platform with no record is told so and nothing changes; do not start that hour on the rig without asking Keith.

### 4c. Fold the sweep's timings into the monotone ledger -- AFTER verify, not only before (carried from the orrery-seeded branch, where it was numbered 4b; renumbered at its merge into the line that already had a 4b)

    node tools/ship/observedGates.mjs --write          # again; step 3 ran it against the PREVIOUS sweep

*** THE ROUND'S OWN NEW GATES ARE NEVER IN THE LEDGER WHEN VERIFY FIRST RUNS. *** Step 3's call merges the
LAST sweep's completions, which by definition predate the gates this round added, so budgetEvidence-selfcheck
reports them as carrying no evidence and the ship goes red. That is v4485's cause (a) -- correct, and
self-resolving -- and it cost a red first-run on v4486, v4487 and v4488 before anybody wrote this line.

Run it again once verify's sweep has timed them and the red clears without touching a register: at v4488 the
second call read `+3 new` and budgetEvidence went green. Do it BEFORE restoring `sweep-timings.json` if the
rotation left that file dirty -- the ledger reads the scratch file, and reverting first throws away the only
record that this round's gates ever finished.

## 5. Commit and push (from the REPO ROOT, one level above WebGLEngine)

    git add -A WebGLEngine docs/CHANGELOG.md
    git status --short         # only this round's files; no .bak, no stray scratch
    git commit -F <message-file>
    git push -u origin <branch>

The commit subject is `vNNNN: <title>`; the body is three to eight lines of what changed and what it
measured. No model identifiers anywhere in the message or in any file committed. Retry a failed push at
2 s, 4 s, 8 s, 16 s -- and only for network errors.

## 6. Fast-forward main

    git fetch origin main
    git checkout -B main origin/main
    git merge --ff-only <branch>
    git push origin main
    git checkout <branch>

`--ff-only` is not optional. If it refuses, main has moved: stop and say so rather than merge.

## 7. Publish the release -- THE FLEET RUNS releases/latest, NOT main

Since v4450 the whole of this step is on the rig, in the GitHub panel's Releases tab, as a numbered route --
steps 1..6 on screen, with the two shortcuts moved below it under a heading naming which step each one skips.
Press them in order; the CLI below is the same thing without a browser.

    node tools/ship/refreshReleases.mjs            # dry run: what the releases page says right now
    # publish from the RIG: GitHub panel -> Releases. The SAFE route is step 3 then step 4 --
    #   "Clone -> verify" (clones the pushed branch and runs THE CLONE's gates, publishes nothing), then
    #   "Publish the verified clone" (packs the tree that just passed, uploads it, pushes the tag).
    # "Release current engine" is step 4 with step 3 taken out: it zips THIS folder unverified. Faster, and
    # it is the one that can put a tag on a commit the asset was not built from -- see below.
    node tools/ship/refreshReleases.mjs --write    # or the panel's step 5 button, which uses the rig's token
    node tools/ship/releaseLedger-selfcheck.mjs    # or step 6. Must read "THE FLEET RUNS WHAT IS BUILT"
    git add -A WebGLEngine/tools/ship/releases.json && git commit -m "vNNNN: record the release" && git push

*** PUSH BEFORE YOU PUBLISH, AND THE REASON IS IN githubBridge. *** createRelease passes
`target_commitish: target || undefined`, and publishVersion never passes a target -- so GITHUB PUTS THE TAG ON
THE DEFAULT BRANCH'S HEAD while the zip is packed from a LOCAL folder. Those are the same commit only if step 6
of this ritual has already run. Publish from an unpushed tree and the releases page carries a tag naming a
commit that does not contain the code in the asset beside it, and nothing in the panel will say a word.

*** THIS STEP IS WHY THE RITUAL EXISTS AND IT WAS MISSING FOR 261 ROUNDS. *** Measured at v4449 against the
API: 3 of the 261 versions in the changelog were ever published -- 1.1% -- and the fleet's releases/latest sat
at v4438 while the tree built v4448. THE DOWNLOAD CHAIN WAS NEVER BROKEN. fetchEngineBuild, scanDownloads and
the installer have all been complete and gated since v3907; they pulled v4438 because v4438 was the newest
thing anybody published. A step nobody is asked for happens when somebody remembers, and 1.1% is what
remembering looks like over 261 rounds.

*** PUBLISH FROM THE RIG, NOT FROM CI, AND THE REASON IS MEASURED. *** The zip is not byte-reproducible: the
packer walks a live tree, so commit dbc0855 (v4067) produced 26,775,683 bytes on the CI runner, 27,424,068 on
the rig and 27,766,762 in a third checkout. A CI publisher would silently replace the artifact the rig built
and verified with different bytes assembled elsewhere -- see the v4068 note in .github/workflows/release.yml,
which stopped trying after ten red runs. CI verifies the PUBLISHED archive on three platforms; it does not
make one.

`releaseLedger-selfcheck.mjs` enforces a LAG BUDGET: *** main may run at most `lagBudget.maxVersionsBehind`
versions ahead of the releases page. *** It counts versions that reached MAIN (read from `origin/main`'s
changelog), not ones sitting on an unmerged branch, and it excludes the version being shipped -- verify runs
before the commit and the release is published after the tag, so "ENGINE_VERSION has a release" would be red
throughout every correct ship.

*** v4453 REPLACED A HARD ZERO WITH THAT BUDGET, AND THE REASON IS STRUCTURAL. *** v4449's rule was "you may
not ship a new version while the last one is unreleased" -- correct when the ship and the publish happen on
one machine, and unsatisfiable here, because rounds are built where there are no credentials to publish and
the rig publishes afterwards by hand. The previous version was therefore unreleased at EVERY ship, the gate
went red three rounds running, and each time the answer was to raise the baseline. THREE RAISES IN THREE
ROUNDS IS A GATE COLLECTING SIGNATURES. The budget is what the rule actually protected: not zero lag, but a
fleet that does not fall behind.

*** AND THE BUDGET DOES NOT BIND ON A REPUBLISH, WHICH IS A FIX FOR A DEADLOCK THIS SKILL CAUSED. *** The
publish route runs verify -- `Clone -> verify` grades a clone of main, and `Publish the verified clone` refuses
on a red verdict. So once the lag passed the budget, THE GATE THAT EXISTS TO FORCE A PUBLISH LOCKED THE PUBLISH
THAT WOULD CLEAR IT. Found at 7 of 3 with the fleet fourteen versions back. The budget now binds only on a tree
whose ENGINE_VERSION is NOT yet on main -- one that would push main further. A clone republishing what main
already holds can only reduce the lag, so it is let through, and the gate PRINTS the count and the reason it
declined to assert rather than going quiet.

Two floors, and they are deliberately separate. `baseline.throughVersion` forgives versions already gone by
and cannot be back-filled (a zip built today for v4301 would carry bytes v4301 never had); `lagBudget` bounds
how far the NEXT ones may drift. A baseline raise cannot widen the budget -- if one edit did both, the escape
hatch would swallow the rule one level up. Raising either owes a written paragraph the gate checks for.

### 7b. Verifying and publishing on a NON-OWNER rig (Windows, slower) -- what v4906, v4907 and v4908 each cost a verdict to learn

*** A FRESH CLONE ON THE RIG HAS NONE OF THE RIG'S OWN TIMING RECORDS, AND THE SWEEP DECIDES WHICH GATES TO RUN FROM THEM. *** The Linux boxes' per-box records are tracked in git; the rig's `tools/ship/sweep-timings.local.json`, `tools/ship/sweep-rotation.local.json` and `tools/ship/sweep-timings.win32-...json` are NOT (the first is gitignored on purpose), so a clone starts without them. With no rig record the sweep takes its gate list from the Linux owner's (1,585 gates, not the 1,226 the rig's own record names) and runs the three slowest gates ALONE (advisorChipStudy, advisorLlmAudit, trainSubVestibular, 27 to 52 s on the rig against the 20 s cap): `nothing timed out alone under the cap` goes red and nothing else does. THE CURE IS TO COPY `sweep-timings.local.json` AND `sweep-rotation.local.json` (and, for good measure, the `sweep-timings.win32-...json` that `boxTimings.mjs --record <the gates> ` writes) FROM THE LAST VERIFIED CLONE INTO THE NEW ONE BEFORE THE VERDICT. The `boxTimings` file alone is not enough (v4908's second attempt: same three gates capped); the local file is the one that matters. A verdict with the records took 13 to 15 minutes; without them 46 to 55.

Other things the rig needs every time:
- `node tools/ship/ensureBrowserGatesCmd.mjs` and `node tools/ship/ensureDxc.mjs --write` first; a full (not shallow) clone; the verdict then `afterVerdict.mjs`, both read by `%ERRORLEVEL%`.
- A gate that compares wall clock to a budget frozen on another box will go red there however fast the code is (v4907's sweepBudget); fix the gate (assert the claim, keep a loose ceiling), do not register it. A gate that builds a command string from `process.execPath` must quote it and use forward slashes (v4906: `C:\Program Files\nodejs\node.exe`).
- A red recorded from an EARLIER run stays in the rig's record until the gate is run alone again. Since 2026-12-26 verify does that itself (`asked again` lines: up to ten minutes in all, five a gate); what it had no time for it names, and for those it is
  still `node tools\ship\sweepRotation.mjs --gate <gate> --cap-s 300 --write`, after the fix is pulled, not before (v4907 read the same red twice).
- `afterVerdict` runs `budgetExile` (about 9 minutes) and `rtPipeline` (GPU-dependent); if either is red there, run it alone and read its FAIL rows before calling it a defect.

*** PUBLISHING FROM THE RIG. *** The panel's `Clone -> verify` (step 3) clones into a folder named after the version; if the verified clone you made by hand already has that name it refuses ("already exists", nothing changed) -- do not delete the clone. The engine launched by `START_NODE_Engine.bat` FROM THE VERIFIED CLONE is the folder the panel's `Release current engine` zips, which is then exactly the verified tree; that is the safe use of the shortcut the first paragraph of this step warns about (it is unsafe only when the running folder is not the pushed, verified commit). Before pressing it: `git status -sb` shows nothing but the untracked timing file, and any file a gate rewrote during the verdict (v4908: `tools/ship/tsl-emitted-wide.json`, one line) is restored with `git checkout -- <path>` so the zip equals the commit. After it: check the tag points at the ship commit (the releases page, or `get_tag` for the version), then `refreshReleases.mjs --write`, `releaseLedger-selfcheck.mjs`, and commit ONLY `WebGLEngine/tools/ship/releases.json`. The panel's shortcut writes the release body as `Engine build vNNNN`; the notes are edited on the releases page if they matter.

### 7c. The same route from a Command Prompt, without the GitHub panel -- what the v4935 publish cost four attempts to learn

The panel's buttons are these commands. Run them on the rig, in a NEW folder each time (never a clone that has been committed in before):

    cd /d C:\SweK_src
    git clone --branch main https://github.com/HowdyKeith/SweK_Engine.git vNNNNx      & rem full, not --depth 1
    cd /d C:\SweK_src\vNNNNx\WebGLEngine
    git log --oneline -1                                                               & rem must be the commit you mean to ship
    cd tools\render-qa && npm install --no-audit --no-fund && cd ..\..
    node tools/ship/ensureBrowserGatesCmd.mjs
    node tools/ship/ensureDxc.mjs --write
    rem  (since 2026-12-09 shipVerdict, afterVerdict and sweepRotation take both .local.json files from %USERPROFILE%\.swek\peerjobs\box\
    rem   when the clone has none, and save them back there; copy them by hand only if that folder is empty -- the first verdict prints which it used)
    dir %USERPROFILE%\.swek\peerjobs\box\*.local.json                                   & rem BOTH should be listed; else copy from the last verified clone
    node tools/ship/shipVerdict.mjs --version vNNNN --markers "SweK Dictate,/dictate/type"
    echo exit=%ERRORLEVEL%
    node tools/ship/afterVerdict.mjs
    echo exit=%ERRORLEVEL%
    git checkout -- tools/ship/tsl-emitted-wide.json                                   & rem and anything else `git status -s` lists as M
    node tools/ship/packRelease.mjs --out C:\SweK_Engine_release                       & rem outside the clone, or it refuses
    gh release create vNNNN C:\SweK_Engine_release\SweK_Engine_vNNNN.zip --repo HowdyKeith/SweK_Engine --title vNNNN --notes "Engine build vNNNN -- cloned, verified, then published" --target <FULL 40-character SHA>
    node tools/ship/refreshReleases.mjs --write
    node tools/ship/releaseLedger-selfcheck.mjs
    git status -s                                                                      & rem ONLY "M tools/ship/releases.json"
    git add tools/ship/releases.json
    git commit -m "vNNNN: record the release"
    git show --stat HEAD                                                               & rem ONLY that one file, a few lines
    git push origin main

*** THE TWO CHECKS BEFORE THE PUSH ARE THE STEP. *** At v4935 the record commit was made in a clone whose index was empty, and it DELETED ALL 11,562 FILES from main
(`aaaf2ec45`); nothing in the commit command said so. `git show --stat HEAD` would have printed 11562 deletions. Main was reset to the verified commit by Keith's choice, because a
revert on top left five history-reading gates red (`history-gates-content-not-commits` in tools/ship/nextRounds.mjs). If either check shows anything else, do not push.

*** THE OTHER THREE, EACH ONE VERDICT OR ONE RELEASE ATTEMPT. *** (1) Without the two `.local.json` files the verdict took 82 minutes, called 480 gates over budget and capped
duplicateFiles -- the gate list came from the Linux owner's record. (2) `gh release create --target 74ff9896f` was refused with HTTP 422 `target_commitish is invalid`: the API takes
a branch name or the FULL SHA, never a short one (`git rev-parse HEAD` prints it). Pinning the target is the reason to use it: the panel passes none, so GitHub tags whatever main's
head is at that moment. (3) `rtPipeline-selfcheck` went red inside afterVerdict and green alone; re-time it with
`node tools\ship\sweepRotation.mjs --gate physics/render/rtPipeline-selfcheck.mjs --cap-s 300 --write` and run afterVerdict again rather than publishing past a red.

## Never

- Push to any branch other than the designated feature branch and `main` by fast-forward.
- Ship a version and leave the previous one unpublished. The fleet downloads releases/latest; a version that
  reaches main and never reaches the releases page is a version nobody outside this repo will ever run.
- Publish the release from CI or from this sandbox. The rig is the publisher because its zip is the one that
  was verified; a second machine's zip is different bytes for the same commit.
- Open a pull request unless asked in so many words.
- Skip, budget-down, or comment out a red gate to get to ALL GREEN. Record it in redCensus.mjs.
- Run a long sweep as a plain background Bash: it is killed at 10 minutes. Use `setsid nohup <script> &`
  and poll the log; Monitors expire at 30 minutes regardless of `persistent`.
- Ship a number the tree cannot check. "37 red" beside a list of 36 is the v4296 mistake; every count
  in a note should be derivable from a frozen record or the tool output that produced it.
