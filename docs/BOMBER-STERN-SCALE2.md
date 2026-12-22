# Why the jet fails astern at scale 2 (backlog `bomber-stern-scale2`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-PAGE-JET.md`.

## What is known before this round

- **`docs/BOMBER-PAGE-JET.md`** (5801-5832), the default jet astern at scale 2, `regular` gunners:
  - 15 bombers down and 52 of 96 jets lost on the plain fight;
  - 13 down and 61 lost with the line-up.
- **Astern at scale 4,** with the line-up arena (`docs/BOMBER-LEVELBREAK-REACH.md`): 32 of 32 down and 2 jets lost.
- **`docs/BOMBER-SCALE4-STERNLOSS.md`:** at scale 4 jets are lost by exposure. Once inside the gunners' reach (handGunner's default 450 m, not scaled with the bomber), a jet lasts about 5 s.
- **The bomber at scale s** spans about 10.6·s m and cruises at about 30√s m/s: about 43 m/s at scale 2 and 60 at 4. The jet's speed and the gunners' reach do not scale.
- Nothing about the stern attack at scale 2 has been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms, `tools/ship/bomberDefaultFights.mjs`'s plain fight (the jet default, the stern start, `regular` gunners, three fighters, 300 s):
- **STERN-S2:** scale 2
- **STERN-S4:** scale 4

**The fights.** Fresh seeds 5901-5932 (32, fresh in the bomber line). 64 fights.

**What is recorded,** on every tick where a jet and the bomber are both flying and the jet is within **450 m** of the bomber's centre:
- the jet's closing speed;
- whether, after the step, the arena's own trigger fired for that jet (`craft.last.fire`).

Per jet: its seconds within 450 m, its trigger ticks, and whether it was lost to the gunners.

**Check, not a reading.** In each arm, at least 95% of the jets lost to the gunners must have been recorded within 450 m. If not, the round is VOID.

**THE READINGS (fixed now), STERN-S2 against STERN-S4:**
1. **Exposure:** "**IT STAYS LONGER UNDER THE GUNS**" if STERN-S2's median seconds within 450 m per jet are at least twice STERN-S4's. "**NOT SHOWN**" otherwise.
2. **Closing:** "**IT CLOSES TOO SLOWLY**" if STERN-S2's median closing speed within 450 m is at most half of STERN-S4's. "**NOT SHOWN**" otherwise.
3. **Fire:** "**IT FIRES LESS**" if STERN-S2's trigger ticks per second within 450 m are at most half of STERN-S4's. "**NOT SHOWN**" otherwise.

**Also reported:**
- bombers shot down;
- jets lost;
- the median range on trigger ticks;
- the median time to the bomber's loss.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT STAYS LONGER UNDER THE GUNS | 55 |
| Reading 2, IT CLOSES TOO SLOWLY | 15 |
| Reading 3, IT FIRES LESS | 50 |
| Not VOID | 85 |

The reason, written first:
- The slower scale-2 bomber makes the jet close *faster*, not slower, so reading 2 is not expected.
- The smaller bomber is a smaller target for the parts trigger, so the jet may fire less and stay longer.
- These are guesses.

**What it will not say.**
- It covers the stern start, `regular` gunners, the jet default, scales 2 and 4.
- It describes; it changes nothing.

**Cost:** 64 fights. The tool will be `tools/ship/bomberSternScale2.mjs`. Its output, `brain/rig-results/bomber-stern-scale2.json`, is committed unread, then read once with `--read`.
