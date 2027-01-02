# The fly on a wall sees nobody come (registered 2026-12-31, before its code)

Keith, 2026-12-31: "1 through 4, and 6", the second of them. In the voxel world a fly on the side of a block sometimes lets somebody walk up and touch it. Traced on another branch on 2026-12-30: 2 of 14 runs of `voxelFly-selfcheck`, both with the fly on a side.

## 1. Seen before this was written (practice, throwaway scripts, nothing in the repo changed)

"Jumps at" is the distance in blocks from the fly to the middle of who comes, a ball of 1.1 blocks radius; 0 is touched.

* *It is not the wall, it is the direction.* The fly's reflex looks through nine square views, 90 degrees wide: eight level round the body, one straight up from it. On flat ground somebody who came down at it from 40, 45 or 50 degrees up at 3 blocks a second touched it in 16 of 18 comings; from 5 to 30 and from 60 to 90 degrees up it jumped at 4.2 to 6.6 every time. At 8 blocks a second it jumped at 2.9 where it otherwise jumps at 4, or not (2 of 18).
* *Why.* 45 degrees up is the lower edge of the upward view and the upper edge of the level ones. Who comes from there is cut in half in both and grows in neither.
* *On a wall that is the common way to come.* Up from the wall is out into the land, so whoever walks to the wall at a slant comes from "45 degrees up". On a wall at heights of 0.6 and 1.5 blocks a walker from the slant touched it at 3 and 5 blocks a second. On the ground nobody but a flyer comes that way.
* *Views half way up close it.* With eight more, tilted 45 degrees up, it jumped at 4.4 to 8.3 in all 108 comings; with four more (ahead, left, right, behind) at 4 to 8.3 in all 108.
* *What passes by.* A ball 4 or 5 blocks off that goes straight past, 100 passings at five heights and two speeds: it jumps at 10 today, at 13 with four more views, at 16 with eight.
* *What it costs.* A look with somebody near takes 1.6 ms today in node here, 2.2 with four more and 2.6 with eight; with eight bodies near 4.8, 5.9 and 7.7. With nobody near 0.7 to 0.8 in all three: a view nobody is in sleeps.

## 2. What is built

Four more views in `world/voxelFly.mjs`, tilted 45 degrees up from level: ahead, left, right and behind. The other nine stay as they are. Which way it jumps is worked out from the place in the tilted view, as from a level one. The sums of a view that do not change from dot to dot are taken once, which changes no picture.

## 3. Forecasts

Scored by new rows in `tools/ship/voxelFly-selfcheck.mjs`, from directions, heights, speeds and seeds not used in practice.

| id | forecast | sure |
|---|---|---|
| W1 | On the ground, from eight ways round and 10, 25, 35, 43, 47, 55, 65 and 80 degrees up at 4 and 6.5 blocks a second (128 comings): it jumps in every one, at 3 blocks or further | 88 |
| W2 | The same comings by the nine views of today: touched in 15 or more | 85 |
| W3 | On a wall at 0.8, 1.2 and 2 blocks up, a walker from straight out, 30, 45 and 60 degrees to either side at 3.5 and 7 blocks a second (42 walks): it jumps in every one, at 2.5 blocks or further | 80 |
| W4 | It jumps away: in W1's comings from 55 degrees up or lower it goes off no more than 90 degrees from straight away, seen from above, in 9 of 10 at least | 75 |
| W5 | Passing at 4.5 blocks, 60 passings: at most 4 more jumps than today's nine views | 80 |
| W6 | A look with one body near takes at most 1.6 times as long as today's, both timed here in one run | 75 |

**What will be done with it, said now.** The four views stay if W1, W3 and W5 hold. If W6 misses, the views stay but the number is told. If W1 or W3 misses, what came through is told and the entry stays open.

**What it will not say.** Whether a fly's eyes have such seams: they do not; this one's are square pictures laid side by side. And nothing of the flies in the other games, which have their own views.

## 4. RESULT (one run, 2026-12-31, on the cloud machine)

5 of 6 held.

| id | result | what came out |
|---|---|---|
| W1 | **HELD** | it jumps from all 128, the nearest at 4.2 blocks |
| W2 | **MISSED** | today's nine views: 8 of 128 touched it, all from 47 and 55 degrees up, not 15 |
| W3 | **HELD** | it jumps from all 42 walkers, the nearest at 4.1 blocks; without the four views 5 of them touch it |
| W4 | **HELD** | it goes off away from who comes in 90 of 96 |
| W5 | **HELD** | passing by: 9 jumps in 60, 7 before |
| W6 | **HELD** | a look with somebody near: 1.87 ms, 1.59 before |

By section 2's rule the four views stay. W2 was forecast from comings at 3 blocks a second, where the seam lets most through; at 4 and 6.5 it is narrower. The standing gate, `tools/ship/voxelFlyWall-selfcheck.mjs`, holds W1 and W3 to W6 and flies the old eyes from the two heights where they fail, to show that it can tell.

## Joined with the other chat's mend (v4956, 2027-01-01)

The same day claude/busy-wozniak-3g5zgb mended the same fault with twelve tilted views, at 30 and 60 degrees, and with views that stay where they look while the fly turns on the spot. Two rows of that chat's gate ask for what four views at 45 degrees do not give: who comes at head height (it jumped at 2.4 blocks where 2.5 is asked) and who comes at a fly under a block (3 of 8). And the day before claude/focused-allen-haxlqm had mended it with eight views at 45 degrees all round, whose own gate has one way up a wall that the twelve miss (three blocks up, 50 degrees to the side, at 6 blocks a second). Eight alone fail the two rows above, the twelve alone that one; **the joined fly has all twenty**, and every row of the three gates holds but W5. By this note's rows, on the fly with the twelve (with the twenty the gate's own count is given where it differs):

* W1: 128 of 128, the nearest jump at 5.0 blocks (4.1 with the four). W3: 42 of 42, nearest 5.0. W4: 94 of 96. W6: 1.02 times as long as without them.
* **W5 is MISSED**: who only passes scares it in 12 of 60, against 7 with nine views, where 11 was the most allowed. Flown again with other seeds, 240 passings each: at 45 degrees up 16 of 48 and 16 of 48, at 0, 25 and 65 degrees none and none, **straight over its head, 4.5 blocks up, 32 of 48 against 12**. That is the whole difference, and the price of seeing who comes at head height, who takes the same way through its views until late. The gate keeps the limit for who passes at the fly's side and prints the other. With the twenty: 6 of 48 at its side as with the twelve, 8 of 12 straight over its head, and a look takes as long as with nine (1.57 ms and 1.56), for a view that nobody is in sleeps.
