# Hand-off: the submarine-navigation realism rounds (series B), written 2026-12-01; UNNUMBERED

Branch `claude/wizardly-einstein-wr30pd`, see `git log` (the last round is FOLLOW-UP 18). **Not on main when this was written.** Another chat publishes next and publishes this branch with it; Keith: "we aren't ready to publish yet, but we will be the next to publish" (this chat does not fast-forward main). Everything below is also in `brain/SUB_FIELD_NAV_WIP.md` (the rounds) and `tools/ship/nextRounds.mjs` (the backlog, entries `nav-*`); this file says where to pick up.

## Where the series stands
Series B rounds 13 to 21 are flown and written up (`[SERIES B]` headings in `brain/SUB_FIELD_NAV_WIP.md`; the numbering collides with main's FOLLOW-UP 6 to 10, which is why the tag exists).
* **16** a current estimated from the difference of ground and water velocity: PARTLY SUPPORTED (the estimate equals the told arm; the told arm did not repeat its FOLLOW-UP 7 gain). **13** the two mission series reconciled (mission length explains the difference): SUPPORTED. **14** ships observed with noise, a Kalman filter against the naive difference: PARTLY SUPPORTED. **15** a per-ship switch between the schedule and the filter by a residual detector: PARTLY SUPPORTED (ties the always-filter arm over three worlds, lags it where ships turn; a perfect detector would add about 5 flights where ships stop and 2 elsewhere).
* **18** where energy binds, a lower fixed speed cap: PARTLY SUPPORTED (designated @1.5 completed 38 of 60 against the reference's 11; Q3 collisions failed by one, 17 against a bar of 16; post hoc @2.5 was best at 44).
* **19** a cap that follows the charge: PARTLY SUPPORTED (37 completed against the best fixed cap's 39, collisions 20 against @1.5's 14; not told apart from the fixed caps; what separates the arms below 2.5 m/s is the ships).
* **20** slow earlier for the ships (yield range 60 m, 1.5 m/s on a 2.5 cap): PARTLY SUPPORTED (collisions 14 against fixed @2.5's 17, bar 5 fewer; completed 44 against 42; not told apart from the fixed caps).
* **21** a wider berth for the ships in the route (ship radius +20 m, 45 s plan horizon, on a 2.5 cap): PARTLY SUPPORTED (collisions 17 against fixed @2.5's 8, completed 40 against 47; DEV's designation did not repeat).
* Data: `brain/subReconcileHeld13.jsonl`, `brain/subNoiseHeld14.jsonl`, `brain/subSwitchHeld15.jsonl`, `brain/subEstCurrentHeld16.jsonl`, `brain/subCrabReplicateHeld17.jsonl`, `brain/subEnergyHeld18.jsonl`, `brain/subEnergyHeld19.jsonl`, `brain/subShipAwareHeld20.jsonl`, `brain/subShipRouteHeld21.jsonl`. **Never re-fly a HELD set**; the study commands refuse a second `--write`.

## Next suggested rounds (the "bigger realism cluster"; register each as a FOLLOW-UP in the WIP file BEFORE any code, as 13 to 15 were)
1. DONE: `nav-current-estimated` (FOLLOW-UP 16, PARTLY SUPPORTED: the estimate costs nothing) and `nav-crab-replicate` (FOLLOW-UP 17, SUPPORTED: the told crab arm repeats, +28/-4 pooled at x1.5). What the crab leaves is the timeout wall at x1.5 (15 to 17 of 120: a 2 m/s current against a 3 m/s cruise): a thrust or lee-taking arm would be a new round.
2. DONE: `nav-mission-energy-binds` (18), `nav-energy-adaptive-cap` (19) and `nav-ship-aware-speed` (20) and `nav-ship-aware-route` (21), all PARTLY SUPPORTED. With energy, speed and berth settled, collisions still end 8 to 17 of every 60 missions at every capped arm and swing by nine between sets; the lever left is a vessel that turns to give way (`nav-avoid-turn-radius`). Use seeds 20,181 or later for a fresh set (20,121 to 20,180 are spent); `brain/subShipRouteNav.mjs` is the loop to extend.
3. **`nav-estimate-filter-variants`**: the filter and detector variants left over from 14 and 15 (the filter's innovation as the detector, a sequential test, un-flagging; other process noise).
4. Others open in the backlog: `nav-fleet-vertical`, `nav-3d-rough-floor`, `nav-avoid-turn-radius`, depth and fleet reconciliation of the two navigation series, bisecting the 8 of 120 flyer differences, time-limit reconciliation, and `name-branch-exports` (debt: three definitionGates ratchets were raised at v4934). `nav-match-consumes-layer` is blocked upstream (needs a space scene with obstacles).

## The pattern of a round (it has held for 13 to 15; keep it)
Register the FOLLOW-UP (tests, bars, predictions with probabilities) before code -> build a new module and a study command (`brain/sub<X>Nav.mjs`, `tools/ship/sub<X>Study.mjs`; do not edit the earlier modules, call them) with gates -> a SERIAL mutation pass on each, rows added for the survivors, the rest declared equivalent or not reached in the gate header's SABOTAGE LOG -> run DEV once and write a DEV NOTE before HELD is touched (DEV is not a result; the bars do not move) -> fly the fresh HELD set once -> RESULT section with the registered tests, predictions scored held or missed, and post hoc statistics labelled post hoc -> update the `nextRounds` entry -> commit and push.

## Things that will bite
* **The container restarts about hourly and kills background jobs between turns** (three mutation passes and two HELD15 flights were lost to it). Start long runs inside a turn and wait on them with an until-loop; a HELD run that dies writes nothing and can be rerun. The mutation tooling (`genx.py`, `runY.mjs`, `runZ.mjs` with a per-mutant checkpoint) lived in `/tmp/claude-0/mut` and is NOT in the repo: if you need it again, rebuild it (one mutant per code line and operator, at most four of each operator on a line; run serially in a throwaway copy of the tree, never in the main tree; delete any file a mutant writes to the held-set path).
* Hand-built expectations in gates have been wrong more often than the code: run the gate once red-by-design before trusting a green.
* Mission-series numbers: main's `navMission` (HELD83: reference completed 5/60, flat 41/60, eco 49/60) is NOT series B's `subMissionNav`; the published v4934 changelog misstates HELD83's reference as 5/60 energy-outs (it completed 5/60); corrected in the WIP file, left as published.

## Owed outside this series (not started)
* The peer queue H83 to H86 needs Keith's signing key, which no chat may touch.
* RESULT sections for rig runs H64 to H86 (disclose the H66 16-versus-17 miscount; H70 replicates H46).
* Remove `docs/SHIP_V4933_RESUME.md` (a stale resume note for a shipped version) and decide whether to disable the scheduled task `trig_01EzvHF23r22tuXMV2u5Zie3`.
* Census repairs owed at the next ship (the three ratchets above; re-derive records, never hand-set).

## Rules that stand
No model identifiers in any commit message or file; ASCII only in changelog entries; never push to `main` from a working branch except by the ship ritual and Keith's explicit approval; never skip, disable or register a test to get green.
