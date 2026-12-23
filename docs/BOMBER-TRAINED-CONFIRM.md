# The two fights the page can now set up without good evidence (backlog `bomber-trained-confirm`)

Keith, 2026-12-23: "Register confirmation", after the page paired the gunners trained for this bomber with the green sight and gave the GPU Brain three trainers against them.

## What is known before this round

- **The page now lets a person pick a gunner trained for this bomber and brings the green sight with it.** Both networks are in the list: FLYNET, the fruit fly's, and GPUNET, the GPU Brain's (`docs/BOMBER-TRAINED-GUNNERS.md`).
- **Two jets against FLYNET were fair by one bomber.** From behind, 7 of 64 survived where 6 are needed. By the rule written there, a pass within 2 of a limit should be confirmed on fresh seeds. The same jets against the page's own gunners left 18 of 64 from behind in an earlier round, on other seeds (`docs/BOMBER-JET-FAIR.md`).
- **GPUNET has been flown in one kind of fight only:** the fruit fly's trainers. Four were fair against it and three just missed (61 of 256 down, 64 needed). Against three GPU Brain trainers and against two jets, both of which the page now sets up, there are only practice seeds.

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds), flown for the trained gunners round and shown there. Nothing new was flown for this one. Bombers down of 32, survivors in brackets:

| fight | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| 2 jets, `regular`, the rule (the page) | 11 (21) | 25 (7) | 27 (5) | 22 (10) | 85 |
| 2 jets, `green`, FLYNET | 9 (23) | 23 (9) | 27 (5) | 24 (8) | 83 |
| 2 jets, `green`, GPUNET | 11 (21) | 27 (5) | 27 (5) | 22 (10) | 87 |
| 3 GPU Brain trainers, `green`, GPUNET | 6 (26) | 18 (14) | 19 (12) | 9 (23) | 52 |

- All four are fair by the rule cut in half. The jets are close to a limit from behind and head-on in every one.
- **Whether the trained gunners are worse for the bomber from behind is not clear:** the last two rounds say so (7 surviving against 18, on different seeds), and these seeds, the same for both, do not (9 against 7).

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine or page change.** Every setup is a fight the page flies today, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | fighters | sight | hand |
|---|---|---|---|
| **JETS** | 2 jets | `green` | FLYNET |
| **JETSG** | 2 jets | `green` | GPUNET |
| **BRAING** | 3 GPU Brain trainers | `green` | GPUNET |
| **JETS0** (the page's jets as it opens them) | 2 jets | `regular` | the rule |

- Jets, trainers and hands fly exactly as in the trained gunners round: JETS is that round's JET2 and BRAING is its BRAIN3 with the other network. JETS0 is the jet round's JET2.

**Seeds and size.** Fresh seeds 10401-10528 (128, twice the usual, because the question is on a limit). 16 arms, 2048 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the rounds its gunners fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed), the height round's 4 of 64 doubled.

**FAIR** is the rule of the rounds before, doubled with the seeds: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE TRAINED GUNNERS SUIT THE JETS**" if JETS is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THE GPU BRAIN'S GUNNERS SUIT ITS TRAINERS**" if BRAING is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THE GPU BRAIN'S GUNNERS SUIT THE JETS**" if JETSG is fair. "**NOT SHOWN**" otherwise, naming what fails.
4. "**FROM BEHIND THE JETS WIN MORE AGAINST THEM**" if JETS downs at least 10 more of 128 bombers from behind than JETS0. "**NOT SHOWN**" otherwise, saying both.
5. "**THE PAGE'S JETS STAY FAIR**" if JETS0 is fair. "**NOT SHOWN**" otherwise, naming what fails.

**What the readings mean (written now):**
- **This is the confirmation.** A pass counts whatever its margin, and the margin is said.
- **1, 2 and 3 shown:** every fight the page sets up with a trained gunner has a fair round behind it, but for three fruit fly trainers against GPUNET, which missed by 3 bombers. Nothing on the page needs to change. It would also remove the one doubt about opening the page with FLYNET for every fight.
- **1 not shown:** the page's pairing gives the jets a one-sided start, which is named. Jets could then keep the page's own gunners when they are picked.
- **2 not shown:** three GPU Brain trainers would be right against FLYNET and not against GPUNET. What fails says whether the number is too high or too low.
- **3 not shown with 1 shown:** FLYNET is the one to use against jets.
- **4** says whether the trained gunners cost the bomber something from behind. It does not decide whether the fight is fair.
- **5 not shown:** the jet round's result would be in doubt, and with it the page's two jets.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; the median length of a fight and the median rounds fired by the gunners.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 80 |
| Reading 2 | 88 |
| Reading 3 | 66 |
| Reading 4 | 55 |
| Reading 5 | 85 |
| If a jet setup fails, it fails with too few surviving, from behind or head-on | 90 |
| No arm unflyable | 95 |

**What it will not say.** It covers scale 2 and the page's own numbers of fighters. The battleship's two networks, and a trained gunner behind any other sight, are not flown.

**Cost:** 2048 fights of up to 300 s. The tool will be `tools/ship/bomberTrainedConfirm.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-trained-confirm.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberTrainedConfirm.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it every setup but BRAING downed the bomber from every start but behind, and BRAING from every start but the beam. Twenty sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable. Four bombers were rammed, all by GPU Brain trainers head-on.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| **JETS: 2 jets, `green`, FLYNET** | 33 (95) | 113 (15) | 114 (14) | 83 (45) | **343** | **yes** |
| **JETSG: 2 jets, `green`, GPUNET** | 36 (92) | 109 (19) | 114 (14) | 88 (40) | **347** | **yes** |
| **BRAING: 3 GPU Brain, `green`, GPUNET** | 25 (103) | 71 (57) | 67 (57) | 36 (92) | **199** | **yes** |
| **JETS0: 2 jets, `regular`, the rule (the page)** | 36 (92) | 99 (29) | 114 (14) | 71 (57) | **320** | **yes** |

**THE READINGS:**
1. **THE TRAINED GUNNERS SUIT THE JETS.** Closest: head-on, 14 surviving where 12 are needed; from behind, 15.
2. **THE GPU BRAIN'S GUNNERS SUIT ITS TRAINERS.** Closest: the beam, 25 down where 12 are needed.
3. **THE GPU BRAIN'S GUNNERS SUIT THE JETS.** Closest: head-on, 14 surviving.
4. **FROM BEHIND THE JETS WIN MORE AGAINST THEM:** 113 of 128 down against FLYNET, 99 against the page's own gunners.
5. **THE PAGE'S JETS STAY FAIR.** Closest: head-on, 14 surviving.

**What it means (per the meaning written first).**
- **1, 2 and 3 are shown:** every fight the page sets up with a trained gunner has a fair round behind it, but for three fruit fly trainers against GPUNET, which missed by 3 bombers of 256. Nothing on the page needs to change. The one doubt about opening the page with FLYNET for every fight is gone.
- **The jets' passes are narrow and hold twice.** From behind against FLYNET, 7 of 64 and now 15 of 128 survive: 22 of 192 in all, about 1 in 9.
- **4 is shown:** the trained gunners cost the bomber something from behind against jets. They do not make that start unfair.

**Worth knowing, not registered: head-on, the gunners do not matter to the jets.** All three kinds end the head-on fight the same way, on the same tick, on every one of the 128 seeds, and not one jet is shot down there in 384 fights. The page's own gunners fire a median of 2 rounds. Head-on is the jets' best start whoever is at the guns, and no change of gunner will move it.

**Expectations against the outcome:**
- Reading 1 (80), 2 (88), 3 (66), 4 (55) and 5 (85): shown.
- If a jet setup fails, how (90): none failed.
- No arm unflyable (95): held.

**Corrected 2026-12-23.** "No change of gunner will move it", said above of the jets' head-on attack, holds only for the engine as it is. The gunners' sight gives up its lead calculation on targets that close at more than about 150 m/s, so their guns stay silent whoever is at them. `docs/BOMBER-JET-HEADON-GUNS.md` has the cause and the round registered on it.
