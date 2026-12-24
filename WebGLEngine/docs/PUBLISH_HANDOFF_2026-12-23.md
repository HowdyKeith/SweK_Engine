# The next release, v4952 (2026-12-23, brought up to date the same night)

**This chat publishes it, on Keith's word** ("dory chat is suggesting that you do the publishing when we are ready").
The note below was written for another chat earlier that evening and is kept as it was. What changed since:

- In as well, since that note: this branch's rounds 2 to 4 (a way planned round the ridge, wet ground, coloured metals on the
  graphics card); fly day stage 12b; upscale round 101; NeDO rounds 188 to 190 and the lab's rate slider; the avatars that
  answer the AI, the two that talk, and the rigging page; the plants that wait for their ground; and code-review-nr3a0i at
  `8b0084886`, the commit its own chat named.
- Left out: wizardly-einstein-wr30pd (115 commits, still being worked on), inspiring-mayer's stage 11a (registered, not run),
  and code-review-nr3a0i's three commits after the named one.
- The version marker and the changelog are written. `main` has not moved.

---

## As written earlier: for the chat that publishes the next release (2026-12-23)

Work branch: `claude/sweet-lovelace-8leivh`. Nothing here is published: no version number was chosen, no changelog
entry was written, `main` was not moved, and no peer job was sent. Keith asked for the publish to be done by you.

## What is in it since v4951

- This branch's own rounds: the rainbow; submarines that look 40 m ahead at the sea floor, and that choice on the Sub
  Aquarium page; metals by the exact curve in the path tracer, and that choice on its page; the sprite-stack fixes;
  the fly rounds on sudden darkening and Ir94e; the Windows path probe; the busy-card check for GPU timing runs.
- The fly avatar chat's rounds up to its paint probe (docs/fly-avatar.md, docs/fly-avatar-r.md).
- Seven chat branches, merged: focused-allen-haxlqm, inspiring-mayer-9mdcut, swek-engine-upgrade-ugijhw,
  ccr-6c3eeb7c-pxz6kx, nedo-bodies-gpu (with fly-shiu-predictions and ccr-ca830954-770ho4 inside it),
  tier-2-keys-patch-4lwhzk, busy-wozniak-3g5zgb.

## What was left out, because those chats were still working at 21:27 UTC

- inspiring-mayer-9mdcut: its commits after the merge (stage 12b's run, committed unread, and stage 11a).
- ccr-6c3eeb7c-pxz6kx: one commit (round 101's results, committed unread).
- code-review-nr3a0i and wizardly-einstein-wr30pd: not merged at all.

Ask Keith before taking them: an unread result belongs to the chat that registered it.

## Before you publish

- The merged tree's record checks and the merged branches' own gates were run here, in Linux, one time each. The whole
  tree was NOT run: that is the ship's own verify, and it is yours to do.
- Greener rebooted during an earlier job and Keith has not run the memory test yet. Ask first whether it is to be used.
- Two ratchets moved: definitionGates (exports the merged rounds' files owe a gate row; those files are
  pinned by checksum, so they were not edited) and boundaryLint (seven VPX rounds' kills, each broken once here).
- `fly-gain-hard-lives` is registered and has no result yet. It ships as an open round, not as a finding.
- tools/ship/gpuTimerAuto-selfcheck.mjs had one row red once and green on the next run ("A DRAW DONE ONCE": the
  software renderer timed that draw at 0.02 ms, then at 11 ms). If it is red for you, run it again before you act on it.
