# The sub-and-ship co-trainings: what came back

The run-by-run write-ups of `brain/subShipCoTrain.mjs` (moved here from its header on 2026-12-01, word for word; the module's header keeps what it does and how to
run it). None of these runs is a registered study; where a study later read one, its verdict is noted beside it.

```
WHAT CAME BACK (2026-11-29; neither run is registered, so neither is a credited result):
  THE SHIP (brain/shipHedgehogTrained.json, 40 steps): training 0.407 -> 0.544; HELD OUT (1401-1432, 192 paired duels) the default 0.317, trained 0.440, lead +0.124,
    z 2.09. It came from two fights: alone against the trained sub (0.145 -> 0.375) and alone against the screen raider (0.188 -> 0.656). Escorting it is about the same, and
    the wary sub still is never sunk. The trained numbers: ping every 3.4 s (the default is 6), run in at 58 m, evade 38 s, the datum kept 24 s, the hedgehog's window 19.5 s.
  CO-TRAINING (brain/subShipCoTrained.json, 3 rounds of 25 steps each side, 12 training seeds): HELD OUT (1601-1624), the sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3
      sub 0    -0.143   -0.707   -0.533   -0.457
      sub 1    -0.241   -0.290   -0.154   -0.036
      sub 2    -0.031    0.000   -0.031    0.000
      sub 3    -0.110   -0.410   -0.354   -0.265
    The SHIP's side SEEMED to hold up: every trained ship was worse for the opening sub than the default ship on these 24 seeds. WITHDRAWN by the registered study
    (tools/ship/takeSubShipArmsRace3.mjs B, not credited: z 1.37; round 1 z 2.57, rounds 2 and 3 about 0). Nor is the trained hedgehog ship credited (A, z 1.66). The SUB's side did not. Sub 1, trained against ship 0, does WORSE
    against it held out (-0.241 against -0.143): it overfitted the 12 seeds. Sub 2 learned to hide (it neither scores nor loses: about 0 everywhere). Sub 3 went back
    toward attacking. So the race goes round instead of climbing. The table is not transitive, no round's sub beats every ship, and the sub's training fitness (0.22, -0.05,
    0.17) is not its held-out score. Before reading anything into the rounds, the next run wants more seeds per round (as the sub's own second run did).
  THE SECOND CO-TRAINING (brain/subShipCoTrained2.json, co2: 4 rounds of 25 steps each side, 32 training seeds, EACH SIDE AGAINST EVERY EARLIER ONE OF THE OTHER'S;
    held out 2201-2248, 96 duels a cell). The sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3   ship 4
      sub 0    -0.182   -0.650   -0.679   -0.918   -0.966
      sub 1     0.044   -0.460   -0.600   -0.759   -0.775
      sub 2     0.059   -0.515   -0.604   -0.792   -0.967
      sub 3     0.100   -0.320   -0.154   -0.644   -0.839
      sub 4    -0.029   -0.050    0.284   -0.777   -0.780
    This time THE RACE CLIMBS ON THE SHIP'S SIDE: every row falls from left to right, near enough (the round-4 ship holds every sub to -0.78 or worse; the default ship
    let every trained sub score -0.03 to +0.10). On the sub's side it climbs less: against the default ship, subs 1-3 beat the opening sub (0.04-0.10 against -0.18); sub 4 is
    the best against the ships of rounds 1 and 2, but no sub gains on the ships of rounds 3 and 4. So the ships learned faster than the subs. Held out, not
    registered: a study of its own would be needed before any of it is credited.
    CREDITED (2026-11-30, tools/ship/takeSubShipArmsRace4.mjs): the round-4 ship over the default (A, z 6.57), and each round's ship over the one before (B, z 3.70).
  THE THIRD CO-TRAINING (brain/subShipCoTrained3.json, co3: as the second, on seeds 2401-2432, the sub given 60 steps a round to the ship's 25; held out
    2501-2548). The sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3   ship 4
      sub 0    -0.326   -0.658   -0.431   -0.431   -0.295
      sub 1    -0.030   -0.484   -0.546   -0.546   -0.214
      sub 2    -0.031   -0.031   -0.063   -0.063   -0.203
      sub 3    -0.016    0.000    0.000    0.000   -0.188
      sub 4    -0.016    0.000    0.000    0.000   -0.188
    TRAINED HARDER, THE SUB CATCHES UP, AND THEN THE RACE STALLS. Subs 2-4 hold every ship of rounds 0-3 to about 0 (sub 1 lost 0.48-0.55 to ships 1-3); round 3's ship
    found nothing better than round 2's (its column is round 2's), and round 4's sub nothing better than round 3's (its row is round 3's). Round 4's ship is the only
    one that takes anything off the late subs (-0.19), and it gives back what the earlier ships took off subs 0 and 1. So where the second co-training ran to the
    ships, this one ends near even, the late subs mostly scoring 0: a sub that sinks nothing and is not sunk. Held out, not registered.
    REGISTERED (tools/ship/takeSubShipArmsRace5.mjs, 2026-11-30): its last sub CREDITED over the trained sub (z 8.97); not harder for a ship than the wary sub.
  THE FOURTH CO-TRAINING (brain/subShipCoTrained4.json, co4: the third's way on seeds 2601-2632, THE SHIP'S K-GUN ON and its three numbers searched beside its six;
    held out 2701-2748). The sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3   ship 4
      sub 0    -0.336   -0.529   -0.518   -0.487   -0.488
      sub 1     0.207   -0.391   -0.361   -0.384   -0.405
      sub 2     0.072   -0.257   -0.268   -0.308   -0.176
      sub 3     0.088   -0.065   -0.022   -0.098   -0.039
      sub 4     0.066   -0.033   -0.023   -0.088   -0.116
    WITH THE K-GUN THE RACE KEEPS MOVING: every round's ship and every round's sub differ from the last (in the third, round 3's ship and round 4's sub found nothing).
    The subs climb -- against the default ship every trained sub now scores above 0 (round 1's +0.21: it sinks or hurts it), and against the later ships the late
    subs come to -0.02 to -0.12 -- and the later ships keep a small edge over them, round 4's the most (-0.12 against sub 4). Round 4's ship pings every 2 s and
    throws only with the datum close along the beam (kgAlong 6.5 m, kgWindow 16 m). Held out, not registered.

(2026-12-01)
  THE ATTACKER, TRIED (2026-12-01, held out on 2901-2948 against the hard ship, the default with the K-gun and the co4 ship: 288 duels each). Score, damage
    dealt (the fraction of the ship's hit points), duels in which it hurt the ship, duels in which it was sunk:
      from the co3 sub, weight 1:      -0.115  0.000    0  22     (the co3 sub itself:      -0.109  0.000    0  21)
      from the trained sub, weight 4:  -0.753  0.144   58  171    (the trained sub itself:  -0.723  0.155   58  167)
    NEITHER FOUND A SUB THAT BOTH ATTACKS AND SURVIVES: each run stayed where it started -- the hider never comes close enough to hurt, and the attacker is sunk in
    three duels of five. Against these ships, a sub's numbers buy one or the other. Nothing registered; the game's subs are unchanged.

(2026-12-01, the third try: "survival as a rule") from the trained sub, damage counted 4 times over and being sunk costing 3, against the fourth co-training's ships
  of rounds 1-4 (brain/subShipAttacker.json; node brain/subShipCoTrain.mjs attack --start trained --weight 4 --sunk-penalty 3 --ships co4). Held out on
  2901-2948 against those four ships, 384 duels each:
                   score   dealt   hurt the ship   sunk
    the attacker   -0.315  0.267   137             159
    the co3 sub    -0.102  0.000     0              26
    the trained    -0.695  0.186    94             229
  THE FIRST SUB TO DO BETTER THAN THE TRAINED SUB ON BOTH COUNTS: it hurt the ship more often (137 against 94) and was sunk less (159 against 229). It is still sunk
  six times as often as the co3 sub, which never attacks -- an attacker that survives better, not one that attacks and hides. Held out, not registered.

THE MATE TRAINED (2026-12-01, brain/subShipMateTrained.json; node brain/subShipCoTrain.mjs mate): the lead fixed (the hard ship), the mate's place and its hunter's
  six numbers searched, 40 steps on seeds 3201-3216, against the hider, the co3 sub, the trained sub, the screen raider, the wary sub and the attacker.
  HELD OUT (3301-3348, 288 duels): the trained mate less the default +0.123, z 3.08; every sub's lead above 0 (z 0.72 to 2.14: the co3 sub +0.240, the hider +0.161,
  the wary sub +0.128, the screen raider +0.103, the trained sub +0.056, the attacker +0.049).
  The mate it found: 133 m ASTERN and 400 m ABEAM (the edge of its bound: further out may do better), pinging every 4.9 s (6), running in from 19 m (60), keeping a
  datum 19 s (40), evading 4 s (30), the hedgehog's window 6 m (20). Wide out on the sub's side, pinging often and forgetting fast. Held out, not registered.

THE FIFTH CO-TRAINING (2026-12-01, brain/subShipCoTrained5.json, co5: pooled, 3 rounds of 60 steps for the sub and 25 for the ship, ALONE and as a PAIR, from the
  attacker and the hard ship; seeds 3001-3016, held out 3101-3148). The sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3
      sub 0    -0.985   -0.736   -0.420   -0.305
      sub 1    -0.265   -0.268   -0.231   -0.254
      sub 2    -0.171   -0.094   -0.285   -0.306
      sub 3    -0.173   -0.130   -0.415   -0.440
  EVERY ROUND MOVED ON BOTH SIDES. The subs climbed fast from the attacker (-0.985 against the hard ship) to about -0.17 to -0.27 against it in one round. The
  ships answered the later subs -- round 3's holds sub 3 to -0.44, against the hard ship's -0.17 -- but did it by FORGETTING the attacker: each later ship lets the
  attacker score more (-0.985, -0.736, -0.420, -0.305). So no ship here is best against every sub; the hard ship is still the best against the attacker it was
  trained beside. Held out, not registered.

  REGISTERED (tools/ship/takeSubShipMate.mjs, 2026-12-02): the trained mate over the default NOT CREDITED on fresh seeds (+0.052, z 0.89; the trained sub z -2.03).

THE MATE, WIDER (2026-12-02, brain/subShipMateWide.json; node brain/subShipCoTrain.mjs mate --wide): from the first trained mate, allowed out to 800 m abeam on either
  side and 600 m ahead or astern, 40 steps on the same seeds. It came back IN, not out: 142 m astern, 368 m abeam on the sub's side, pinging every 5.2 s. HELD OUT
  (3301-3348): over the default +0.146, z 3.39; over the first trained mate +0.023, z 0.58. So the first mate's 400 m was not a fence it was pushing on. Held out,
  not registered (and the first mate's own study was not credited).

THE SHIP THAT DOES NOT FORGET (2026-12-02, brain/subShipPoolShip.json; node brain/subShipCoTrain.mjs poolship): one ship trained against ALL FOUR of the fifth
  co-training's subs at once (alone and as a pair), 30 steps from the hard ship, seeds 3001-3016. HELD OUT (3101-3148), the value to each ship against each sub:
                  co5 sub 0  co5 sub 1  co5 sub 2  co5 sub 3   worst
    pooled          0.765      0.299      0.488      0.490     0.299
    hard            0.964      0.318      0.269      0.279     0.269
    co5 ship 1      0.776      0.329      0.230      0.258     0.230
    co5 ship 2      0.451      0.234      0.305      0.414     0.234
    co5 ship 3      0.347      0.252      0.322      0.441     0.252
  ITS WORST IS THE BEST OF THE FIVE (0.299): it gives back some of the hard ship's edge against the attacker (sub 0: 0.765 against 0.964) and takes far more off the
  later subs (subs 2 and 3: 0.49 against 0.27-0.28). Held out, not registered: a candidate for the hard ship, if a study credits it.

  REGISTERED (tools/ship/takeSubShipPoolShip.mjs, 2026-12-02): the pooled ship over the hard ship NOT CREDITED on fresh seeds (+0.032, z 1.03).

THE SIXTH CO-TRAINING (2026-12-02, brain/subShipCoTrained6.json, co6: the fifth's way, but every ship trained against EVERY sub FROM ROUND 0 -- the fifth's ships
  were pooled from round 1 and never met the attacker again; seeds 3401-3416, held out 3501-3548). The sub's mean score, round-i sub against round-j ship:
               ship 0   ship 1   ship 2   ship 3
      sub 0    -0.915   -0.905   -0.906   -0.652
      sub 1    -0.238   -0.099   -0.048   -0.261
      sub 2    -0.241   -0.095   -0.047   -0.256
      sub 3    -0.281    0.155    0.069   -0.428
  WITH THE ATTACKER KEPT IN THE POOL THE SHIPS FORGET LESS: ships 1 and 2 hold it as the hard ship does (-0.905, -0.906 against -0.915), and ship 3 lets it score
  -0.652 where the fifth's round-3 ship let it score -0.305. But ships 1 and 2 paid for it against the later subs -- sub 3 scored ABOVE 0 against them (+0.155,
  +0.069) -- and only ship 3 holds every sub below -0.25. Ship 3's worst, from the sub's side, is -0.256 (sub 2); the hard ship's -0.238 (sub 1): about even.
  Held out, not registered.

THE CONVOY SUB (2026-12-02, brain/subShipConvoySub.json; node brain/subShipCoTrain.mjs convoysub): from the attacker, 40 steps, its own score against a freighter with
  ONE hedgehog escort and against a SCREEN of two (both with the K-gun), the escort at the default and at the hard numbers; seeds 3601-3616. HELD OUT (3701-3748,
  48 duels a cell), score / the freighter's damage / sunk:
                    escort, default      escort, hard        screen, default     screen, hard
    the convoy sub  0.643 / 0.719 / 14   -1.284 / 0.042 / 44   0.190 / 0.490 / 17   -1.351 / 0.021 / 46
    the attacker    0.484 / 0.689 / 16   -1.235 / 0.057 / 43  -0.012 / 0.413 / 19   -1.414 / 0.016 / 47
    the raider     -1.084 / 0.109 / 41   -1.370 / 0.026 / 47  -1.189 / 0.016 / 41   -1.385 / 0.042 / 48
    screen raider  -1.042 / 0.120 / 40   -1.370 / 0.026 / 47  -1.190 / 0.078 / 43   -1.278 / 0.057 / 45
  IT IMPROVES ON THE ATTACKER where there is anything to win: against the default escort (+0.16) and most against the default screen (+0.20: the freighter's damage
  0.49 against 0.41). Against the hard escort numbers every sub is sunk in 43-48 duels of 48, and the convoy sub is no better. Held out, not registered.

HOW HARD THE SUB'S MISSIONS ARE (2026-12-02, exploration seeds 2301-2332; the AI subs standing in for a player, each mission set up as sub-vs-ship3d.html sets it):
  missions won of 32 --                 attacker  convoy  trained  co3  screen raider
    sink the freighter                      32       30      29     28       23
    survive the hedgehog (normal)           24       23      25     32       19
    survive the hedgehog (hard: the
      credited ship with the K-gun and
      its mate)                              1        3       2     22        1
    break the screen (two hunters)           5        2       3      0        3
    break the hedgehog screen                4        2       0      0        0
  NO MISSION IS A WALL: each has a sub that wins it. The screens are the hard ones (the best stand-in wins about one in seven) -- the campaign's third and fourth
  stages -- and on hard, surviving the pair is a hider's game (the co3 sub 22 of 32, the attackers 1-3). (On 12-02 the convoy escorts at the hard ship's numbers
  sank every sub almost every time; the page never flies its escorts at those numbers, so that was the training's setting, not the game's.) Nothing changed.

THE HEDGEHOG-SCREEN SUB (2026-12-03, `node brain/subShipCoTrain.mjs hhsub --iterations 60 --out brain/subShipHhSub.json`, 1 min 52 s):
  from the attacker, its score against the page's hedgehog screen (two hedgehog corvettes with the K-gun, default numbers), seeds 3801-3816; fitness 0.497 by step 29.
  held out (3901-3948): score / freighter damage / freighters sunk / sub sunk --
    hedgehog-screen sub   -0.093 / 0.396 / 7 / 16
    attacker              -0.415 / 0.281 / 5 / 26
    convoy sub            -0.347 / 0.301 / 3 / 23
    screen raider         -1.220 / 0.063 / 1 / 43
  Registered (tools/ship/takeSubShipHhSub.mjs) against the attacker on both screens: NOT CREDITED, z 1.97 against the 2 asked (freighters 14 against 6). Asked
  again on 64 new seeds (tools/ship/takeSubShipHhSub2.mjs): CREDITED, z 3.58 (the hedgehog screen z 3.27, 13 against 6). The page's default sub against a screen is
  now the hedgehog-screen sub ("hh-raider").

THE HARD SUB (2026-12-03, `node brain/subShipCoTrain.mjs hardsub --iterations 60 --out brain/subShipHardSub.json`, 3 min 16 s):
  from the co3 sub, its score against the hard ship (the credited numbers with the K-gun) alone and with its mate AHEAD (the fight "pairAhead"), seeds 4001-4016;
  fitness -0.179 to -0.145 in 60 steps (three improvements).
  held out (4101-4148): score / sub sunk / ship sunk --       alone              with the mate ahead
    hard sub                                                 0.000 / 0 / 0      -0.634 / 19 / 0
    co3 sub                                                  0.000 / 0 / 0      -0.779 / 23 / 0
    wary sub                                                 0.000 / 0 / 0      -0.731 / 22 / 0
    attacker                                                -0.568 / 16 / 0     -1.242 / 45 / 1
  Alone, every sub but the attacker keeps away and scores 0; against the pair the hard sub is sunk a little less. On exploration seeds 2301-2332 against the wary
  sub (the page's sub when you play the ship on hard): -0.021, z -0.28 (alone z -1.00; with the mate z 0.04) -- NO BETTER. Not registered: a study would read
  not credited, and nothing in the game would change. The wary sub stays.

THE HARD SUB THAT ATTACKS (2026-12-04, `node brain/subShipCoTrain.mjs hardsub --iterations 60 --attack 1 --sunk-penalty 0.5 --start attacker
  --out brain/subShipHardAttacker.json`, 2 min 19 s): the first hard sub only hid, so this one is paid for the damage it deals and charged for being sunk, from the
  attacker. Fitness -0.907 to -0.886 (two improvements).
  held out (4101-4148): score / damage dealt / sub sunk / ship sunk --   alone                    with the mate ahead
    attacking hard sub                                                  -0.551 / 0.000 / 12 / 0   -1.085 / 0.148 / 42 / 4
    attacker                                                            -0.568 / 0.000 / 16 / 0   -1.242 / 0.097 / 45 / 1
    wary sub                                                             0.000 / 0.000 /  0 / 0   -0.731 / 0.000 / 22 / 0
  It attacks: the most damage to the pair and four ships sunk of 48. But it is sunk 42 times of 48 against the wary sub's 22 -- to a player on hard it would be easier
  prey, not a harder fight. Not registered; the wary sub stays. (Alone, no sub hurts the hard ship at all: it is the mate that gives a sub something to hit.)

THE HARD SUB THAT ATTACKS, CHARGED MORE FOR BEING SUNK (2026-12-04, `node brain/subShipCoTrain.mjs hardsub --iterations 60 --attack 1 --sunk-penalty 2
  --start attacker --out brain/subShipHardAttacker2.json`, 2 min 58 s): the same, with being sunk charged four times as much (2, not 0.5), to look for a sub both
  dangerous and hard to sink. Fitness -1.882 to -1.477 (five improvements).
  held out (4101-4148): score / damage dealt / sub sunk / ship sunk --   alone                    with the mate ahead
    attacking hard sub, sunk charged 2                                  -0.442 / 0.000 / 13 / 0   -1.151 / 0.212 / 46 / 2
    attacker                                                            -0.568 / 0.000 / 16 / 0   -1.242 / 0.097 / 45 / 1
    wary sub                                                             0.000 / 0.000 /  0 / 0   -0.731 / 0.000 / 22 / 0
  The heavier charge did not make it careful: it dealt the most damage yet (0.212) and was sunk 46 times of 48, more than the first (42) and twice the wary sub. On
  16 training seeds a pass that lands one more hit outweighs a sinking it was going to suffer anyway: from the attacker, the search finds bolder, not safer. A sub
  both dangerous and hard to sink was not found this way; it would want a start that already survives (the wary sub) and an attack term it can learn into.
  Not registered; the wary sub stays.

THE CAREFUL HARD SUB, FROM THE CO3 SUB (2026-12-04, `node brain/subShipCoTrain.mjs hardsub --iterations 60 --attack 1 --sunk-penalty 0.5 --start co3
  --out brain/subShipHardCareful.json`, and the same with --attack 2 --sunk-penalty 1): the other way in -- start from a sub that already survives and pay it to
  attack. (The wary sub itself is hand-written, brain/subChargeEvasion.mjs makeWary, not numbers a search can start from; the co3 sub is sunk about as often.)
  Fitness -0.439 to -0.187 (the first) and -0.533 to -0.219 (the second), six improvements each.
  held out (4101-4148): score / damage dealt / sub sunk / ship sunk --   alone                    with the mate ahead
    careful hard sub (either run)                                        0.000 / 0.000 /  0 / 0   -0.817 / 0.000 / 24 / 0
    co3 sub                                                              0.000 / 0.000 /  0 / 0   -0.779 / 0.000 / 23 / 0
    wary sub                                                             0.000 / 0.000 /  0 / 0   -0.731 / 0.000 / 22 / 0
  The two runs found THE SAME SUB, number for number (the second file was a copy and is not kept): from the co3 sub no training fight ever lands a hit, so the
  attack term is zero everywhere the search looks and only the sunk charge steers it -- the same steps, scaled. It never attacks, and is sunk a little more than
  the co3 sub. Not registered; the wary sub stays.
  WHAT THE THREE TRIES SAY: from the attacker the search gets bolder (sunk 42, then 46); from the co3 sub it stays hidden (dealt 0). Neither end moves toward the
  middle: the step from "never in range" to "in range and alive" is not one a small change to the numbers takes. A sub both dangerous and hard to sink would want
  a different shape -- an attack mode switched on only when the mate is out of reach (the wary sub's evasion with the attacker's approach), not a retune of one.

YOUR MATE ABEAM AGAINST THE HIDER (2026-12-04, tools/ship/takeSubShipPairAbeam.mjs, 128 seeds a stand-in): CREDITED, narrowly -- abeam less astern +0.078, z 2.10
  (the default stand-in z 0.30, the credited z 2.66); the hider sunk 76 times abeam against 56 astern, of 256. The 64-seed study's z 0.59 was a small sample of a
  small gain. Ahead (+0.203 there) stays the pair mission's start; abeam is a fair second, as it was for the hard ship's mate.

THE HARD MATE ABEAM AGAINST AHEAD, HEAD TO HEAD (2026-12-04, tools/ship/takeSubShipHardMate.mjs, 128 seeds a sub, five subs): AHEAD CREDITED -- ahead less abeam
  +0.120, z 5.19 (every sub but the trained one leans ahead; the trained sub z -1.68 the other way); the sub sunk 449 times ahead against 372 abeam, of 640.
  Forecast level (z 0.40 on the exploration seeds; 0.007 apart against astern). "A fair second" was too kind for the hard ship's mate: ahead is the station.

THE HARD MATE'S THREE STATIONS AGAIN, ON A FRESH RANGE (2026-12-04, tools/ship/takeSubShipHardMate2.mjs, 128 seeds a sub, five subs): AHEAD AND ABEAM LEVEL --
  ahead less abeam +0.033, z 1.31, not credited (the trained sub z -2.59 the other way). Abeam over astern credited (z 4.22); ahead over astern z 5.25 but not
  credited, the trained sub z -2.67 against it. So the line above was too quick: of four readings of ahead against abeam, one (the head-to-head study) credits
  ahead; three read them level. NOT a change in the simulation -- the mate-station study's rows flown again came back the same, 192 of 192. What every reading
  agrees on: both stations beat astern; ahead gains against most subs and costs against the trained sub, which sinks the lead more often with the mate ahead. The
  page keeps the mate ahead (the head-to-head credit stands as read); abeam is as good a choice, and better against the trained sub.

YOUR MATE AHEAD AGAINST ABEAM IN THE PAIR MISSION (2026-12-04, tools/ship/takeSubShipPairMate.mjs, 128 seeds a stand-in): AHEAD CREDITED -- +0.105, z 2.50 (the
  credited stand-in z 2.76, the default 0.79); the hider sunk 115 times ahead against 88 abeam, of 256. Against the hider ahead is the station; the mate stays ahead.

WHY THE TRAINED SUB IS THE ONE THAT DOES BETTER AGAINST A MATE AHEAD (2026-12-04; diagnostic, not a study -- the fresh-range study's own seeds, 2161001-2161128,
  flown again with who sank the sub and when). The mate's station works through what the SUB does when it meets the mate:
    sub       station   sunk by the lead / by the mate   mean time sunk   lead lost
    trained   astern    112 / 11                          129 s            0
    trained   abeam      85 / 38                          129 s            0
    trained   ahead      55 / 58                          113 s            5
    wary      abeam      38 / 11                          222 s            0
    wary      ahead      64 /  2                          152 s            0
    hider     abeam      44 / 14                          234 s            0
    hider     ahead      57 /  2                          147 s            0
  A CAUTIOUS sub (the wary sub, the hider) backs off from the mate ahead -- into the lead's hedgehog: with the mate ahead the lead sinks it nearly every time, some
  70-90 s sooner. A sub that CHARGES (the trained sub) does not back off: it meets the mate ahead first, which takes half the kills, and on the seeds where it
  gets past it finds the lead with nothing between, and sinks it (5 of 128; 0 at the other stations). How close it gets is not the difference (within 60 m of the
  lead on 23 of 128 seeds abeam and ahead alike); who meets it first is.
  SHOULD THE HARD MATE PICK ITS STATION BY SUB? Not in the game: the hard mate sails when YOU are the sub, and the AI ship cannot know which sub you are. What it
  could know is how you behave -- a mate that drops back abeam once a contact closes fast would cover a player who charges, and stay ahead against one who hides.
  That is a new helm, not a station; noted, not built.

THE TWO-MODE HARD SUB (2026-12-04; explored, not registered). The plan was the wary sub's caution with the attacker's approach, switched by what it hears. The
  contacts carry bearing, elevation and loudness, no ids, so "the mate within reach" is two ships heard at a high elevation. Tried on the training seeds
  (4001-4016): careful (the wary sub) whenever one or two ships were close, at four elevations and two hold times -- EVERY setting that kept it alive dealt
  nothing; the damage comes only from the attacker's close approach. Then FIRE ONCE, THEN HIDE: the attacker until its first torpedo, the wary sub for the rest of
  the game. Held out (4101-4148), with the mate ahead: score -0.653, damage dealt 0.038, sunk 23 of 48 -- against the wary sub's -0.731 / 0.000 / 22 and the
  attacker's -1.242 / 0.097 / 45. The first sub that is both dangerous and nearly as hard to sink as the wary sub, with the better score; but it misses the bar set
  for it (sunk no more than the wary sub) by one, and alone it is sunk as often as the attacker (16 of 48 against 0: its approach is the attacker's). Any retreat
  added to the approach (careful once a ship is close) took all its damage away. Not registered on this; it is the candidate for a registered study against the
  wary sub, on the score.
  BUILT (2026-12-04): brain/subShipFireHide.mjs, with THE FIX FOR ALONE -- careful until it has heard TWO ships at once, so against one ship it is the wary sub,
  game for game (64 of 64 on the exploration seeds). Held out on the hard ship's seeds with the mate ahead: -0.732 against the wary sub's -0.731, dealt 0.038,
  sunk 25 of 48 (the unfixed one: -0.653, 23 -- waiting to hear two ships costs it a little). WHERE THE GAME COULD USE IT: you the ship on hard meet the wary sub,
  and sail alone unless you take your mate -- alone the two play the same game, so the one game it could change is you on hard WITH YOUR MATE. Registered there:
  tools/ship/takeSubShipFireHide.mjs (forecast: not credited, z -1.52 the wrong way).
  READ: NOT CREDITED, +0.170 z 1.81 -- the right way after all, against the forecast, but short. The two stand-ins split: the default z 0.18, the credited hard
  one z 2.28. Sunk 62 against 67 of 128; alone the same game on all 128. The game keeps the wary sub. If it is tried again, it is a new study against the hard
  stand-in alone, on fresh seeds.
  TRIED AGAIN (tools/ship/takeSubShipFireHide2.mjs, the hard stand-in only, seeds 2191001-2191128): NOT CREDITED, +0.034 z 0.39, sunk 61 against 61. The
  lead did not replicate. Closed: the wary sub stays.

THE REACTING MATE (2026-12-04; built, brain/shipHelmReact.mjs, held by brain/shipHelmReact-selfcheck.mjs; NOT in the game). The hedgehog helm, unchanged inside,
  keeping station ahead until it hears a contact closing fast (the loudest boat's level rising 0.2 dB a second, a straight-line fit over 30 s), then abeam. IT
  WORKS AS BUILT -- and in the hard ship's fight it CHANGES NOTHING: on the exploration seeds it reacted in 37 of 64 games against the trained and wary subs and the
  outcome of every one was the plain mate's. The reason is in the helm: a mate keeps station only while it has nothing to hunt, and here it hears the sub from its
  first look (a level near 11 dB) and hunts it from then on -- its station is only where it starts. So no study was registered: two helms that play the same game
  have nothing to decide. What WOULD change the fight is how the mate hunts, not where it waits; the one such reaction tried (not chasing a contact that closes
  fast, holding by the lead) let the cautious subs away more at every setting. SAID PLAINLY, an error found on the way: the first exploration's small differences
  (-0.019) came from a bug in the exploration script -- its mate kept station on the starboard side on every seed, where the scenario mirrors half of them to port --
  not from the reaction; and the first module moved its station point along the wrong sideways axis (its check measured with the same wrong axis). Both fixed; the
  check now measures with the helm's own station-keeping.
```
  RECORDED (2026-12-04): the fight's numbers -- reacted in 17 of 32, the same outcome in all 32 -- are held as MEASURED_REACT_FIGHT in
  tools/ship/shipHelmReactFight.mjs (`node tools/ship/studyCmd.mjs shipHelmReactFight`), re-derived by brain/shipHelmReact-selfcheck.mjs section 3.
  MADE TO MATTER (2026-12-04): THE FAINT HOLD -- while the mate hears one boat quieter than `faint` dB (9), the boat is kept from its helm, so it keeps station
  instead of chasing a far bearing (its fixes still reach it). Now the station decides games: on 2301-2316 the outcome changed in 22 of 32 (it changed in none
  before). The sub's score, reacting less plain: trained +0.031 and wary -0.288 there; on 2317-2364 trained -0.057 (z -0.66), wary -0.058 (z -0.70). At 10.5 dB,
  +0.013 and +0.017. Small and the right way at 9 dB against both subs, not enough to register. Recorded: MEASURED_FAINT_FIGHT, tools/ship/shipHelmReactFight.mjs.
  REGISTERED AFTER ALL (tools/ship/takeSubShipFaintMate.mjs, the hard ship's mate, five subs, seeds 2201001-2201128): NOT CREDITED, +0.019 z 1.34 (the trained
  sub alone z 2.02); sunk 429 against 418 of 640. The AI's mate stays plain. Offered in the game as YOUR mate's experimental helm (sub-vs-ship3d.html mateHelm).
  THE TRAINED-SUB LEAD, ASKED AGAIN (tools/ship/takeSubShipFaintMate2.mjs, 256 fresh seeds): NOT CREDITED, 0.000 z 0.00, sunk 233 against 232. Gone entirely --
  the second part-of-a-reading lead this round not to replicate (the fire-hide sub's hard stand-in was the first). Closed for the AI.
  THE FAINT HOLD RETIRED as a candidate (2026-12-04): still offered to YOUR mate in the game, labelled "experimental, not credited".
  HOLD UNTIL TWO LOOKS AGREE (2026-12-04; brain/shipHelmReact.mjs `agree`, 10 degrees): instead of loudness, a boat is chased only when the look before heard one
  on the same true bearing, within 10 degrees -- a boat heard once, or on a jumping bearing, is not. Same pattern as the faint hold on 2301-2316 (21 of 32 changed;
  MEASURED_AGREE_FIGHT). REGISTERED (tools/ship/takeSubShipAgreeMate.mjs, five subs, seeds 2221001-2221128; forecast z 0.16): NOT CREDITED, +0.027 z 1.56, sunk
  465 against 447 of 640, the right way on four subs of five, none near 2. Both gates on what the mate hears -- how loud, how steady -- come out a little ahead
  and not creditably. The station's value to the hard ship looks small however the mate decides to leave it.
  THE HARD MATE'S STATION, ABEAM AGAINST AHEAD (2026-12-04; tools/ship/takeSubShipMateAbeam.mjs, five subs, seeds 2231001-2231128; astern against ahead was
  decided already, ahead credited z 3.07): NOT CREDITED, THE OTHER WAY -- abeam less ahead -0.073, z -3.14 (the wary sub -3.17, the hider -2.06; the trained sub
  +1.47 the other way); sunk 425 ahead against 375 abeam of 640. Ahead stays, now with direct evidence (the first study chose it over abeam on 0.007). The
  forecast on 32 exploration seeds a sub said z 0.40: one more reading where 32 seeds pointed nowhere and 128 did.
  THE HARD MATE'S STATION, 150 M AGAINST 250 M AHEAD (2026-12-04; tools/ship/takeSubShipMateNear.mjs, five subs, seeds 2241001-2241128): NOT CREDITED, THE
  OTHER WAY -- near less ahead -0.056, z -2.46 (the co3 sub -2.81; the trained sub +1.58 the other way, as it was for abeam); sunk 390 near against 425 at 250 m of
  640. 250 m ahead stays. With abeam (z -3.14) and astern both worse, the credited station looks to be near a local best: nearer, sideways and behind all lose.
  THE HARD MATE'S STATION, 350 M AGAINST 250 M AHEAD (2026-12-04; tools/ship/takeSubShipMateFar.mjs, five subs, seeds 2251001-2251128): NOT CREDITED, THE
  OTHER WAY -- far less ahead -0.091, z -3.78 (the wary sub -2.40, the co3 sub -2.25; no sub better further out); sunk 366 at 350 m against 422 at 250 m of 640.
  250 m ahead is bracketed: 150 m (z -2.46) and 350 m (z -3.78) both lose, as abeam (z -3.14) and astern do. The credited station is a measured local best.
  THE HARD MATE'S STATION, 150 M AGAINST 250 M OFF, 250 M AHEAD (2026-12-04, read 2026-12-05; tools/ship/takeSubShipMateClose.mjs, five subs, seeds
  2261001-2261128): CREDITED -- close less ahead +0.058, z 2.61 (the hider 2.57; the trained sub -0.51, the one sub the other way again, not past -2); sunk 451
  against 414 of 640. The hard ship's mate now keeps station 250 m ahead and 150 m off. After 150 m and 350 m on both lost, the gain was sideways: in closer.
  THE HARD MATE'S STATION, 100 M AGAINST 150 M OFF, 250 M AHEAD (2026-12-05; tools/ship/takeSubShipMateCloser.mjs, five subs, seeds 2271001-2271128): NOT
  CREDITED -- closer less close +0.034, z 1.59 (the trained sub 1.58; the screen raider -0.71); sunk 467 against 447 of 640. The forecast's z 2.24 on 32 a sub shrank.
  THE HARD MATE'S STATION, 200 M AGAINST 250 M AHEAD, 150 M OFF (2026-12-05; tools/ship/takeSubShipMateShort.mjs, five subs, seeds 2281001-2281128, flown with the
  closer study): CREDITED -- short less 250 m +0.052, z 2.31 (the screen raider 2.15; no sub below 0.67); sunk 489 against 457 of 640. The hard ship's mate now
  keeps station 200 m ahead and 150 m off. Last round 150 m ahead lost at 250 m off; at 150 m off, 200 m ahead wins -- the stations interact, so each step is flown
  from the station the game has now.
  THE HARD MATE'S STATION, 100 M AGAINST 150 M OFF, 200 M AHEAD (2026-12-05; tools/ship/takeSubShipMateTight.mjs, five subs, seeds 2291001-2291128): NOT
  CREDITED, BY THE VETO -- tight less now +0.053, pooled z 2.59, but the trained sub -2.59 (the hider and the co3 sub 1.78, the wary sub 2.25); sunk 494 against 461
  of 640. The forecast said level (z 0.29 on 32 a sub). Closer in helps against four subs and hurts against the trained one: a station that suits most subs is not
  taken while one sub is clearly worse off.
  THE HARD MATE'S STATION, 150 M AGAINST 200 M AHEAD, 150 M OFF (2026-12-05; tools/ship/takeSubShipMateShorter.mjs, seeds 2311001-2311128, flown with the tight
  study): NOT CREDITED -- -0.011, z -0.50, every sub within 0.7 of level; sunk 435 against 443. The forecast's z -3.13 on 32 a sub was not borne out. 200 m ahead
  and 150 m off stays the hard ship's mate's station.
  WHY THE TRAINED SUB GAINS WHEN THE MATE IS 100 M OFF (2026-12-05, an analysis of the tight study's own games, not a new reading: its seeds 2291001-2291128 flown
  again with traces, the study's fight at 200 m ahead and 100 or 150 m off):
  - Against the trained sub, closer in never helped: of 128 seeds, 7 went worse at 100 m off and none better (sunk 120 against 127; one lead lost against none).
  - In those games, at 150 m off, ONE hedgehog bomb ends it (30 to 180 s in, five of seven), the first salvo landing 12-19 m from the sub -- inside the pattern's
    15 m outer ring. At 100 m off the same seeds' salvos land 14-33 m off and miss, and the fight runs to the 480 s limit with both ships on top of the sub (2-15 m)
    rolling charges it survives (22-76 hp left). Six draws and one sub win, against seven sinkings.
  - Over all 128 seeds the AIM IS NOT WORSE at 100 m off: the miss median is 17 m at both, and more first salvos land within 15 m (46% against 39%). But fewer
    salvos hit: 0.63 a salvo against 0.72. Nearly every sinking is a hedgehog hit (115 of 120, 121 of 127). Against the hider and the wary sub it goes the other
    way: 0.17 against 0.16, and 0.18 against 0.14 -- which is why closer in led overall.
  - So the trained sub loses less by surviving salvos that were well aimed, not by being aimed at worse; in the games that turn, it closes under the pair, where a
    salvo thrown 200 m ahead cannot bear and the charges do not finish it. The co-trained sub learned to close; a mate 100 m off lets the pair end up over it.
  - What it suggests (not tested): a mate that opens out to 150 m off when the sub is inside, say, 300 m of the lead, and closes to 100 m off otherwise -- the
    closer station's gain against four subs without the close-quarters draw against the fifth. That would be a helm change, flown as its own study.
  THE HARD MATE'S STATION, 125 M AGAINST 150 M OFF, 200 M AHEAD (2026-12-05; tools/ship/takeSubShipMateMid.mjs, five subs, seeds 2321001-2321128, registered
  with the analysis above in hand but before it was finished): CREDITED -- +0.042, z 2.15 (the screen raider 2.14, the co3 sub 1.78; the trained sub -0.28, the
  wary sub -0.15); sunk 478 against 451 of 640. The forecast said level (z 0.16). The hard ship's mate now keeps station 200 m ahead and 125 m off: most of
  100 m off's gain against the four, without the trained sub's close-quarters draws.
  THE HARD MATE'S STATION, 110 M AGAINST 125 M OFF, 200 M AHEAD (2026-12-05; tools/ship/takeSubShipMateNarrow.mjs, five subs, seeds 2341001-2341128): NOT
  CREDITED -- +0.005, z 0.29, every sub within 1.3 of level; sunk 485 against 482, the lead lost 2 against 2. Level, as forecast. 125 m off stays.
  THE MATE THAT OPENS OUT, AGAINST A FIXED 125 M OFF (2026-12-05; tools/ship/takeSubShipMateOpen.mjs, five subs, seeds 2331001-2331128, flown with the narrow study):
  the analysis above's idea, as a helm change (brain/shipHelm.mjs stationNow, opt-in opts.openWhen): the mate keeps 200 m ahead and 100 m off, and 150 m off while
  the ships' newest fix on the boat is within 300 m of the lead. NOT CREDITED -- +0.033, z 1.69 (the hider 1.92, the screen raider 1.00; the trained sub -0.36, no
  sub near the veto); sunk 499 against 481, the lead lost 2 against 5. Short of z 2; 125 m off stays.
  - The opening seldom acts: the helm keeps station only with nothing to hunt, and a boat near the lead is mostly heard by the mate, which then hunts it. In the
    forecast it changed 2 of 160 games, none's outcome. So most of this reading is 100 m off against 125 m off -- and the trained sub's veto at a plain 100 m off
    (-2.59 against 150 m off) is gone against 125 m off (-0.36). Flying 100 m off plain against 125 m off would say whether the opening is doing anything.
  - Found in building it: the scenario put the station on the sub's side (abeam negated) but not the open station, so the mate would have opened across the
    lead's bow. brain/subShipDuel.mjs now puts both on the same side (held in brain/subShipDuel-selfcheck.mjs). Fixed before the study was registered.
  A PLAIN 100 M OFF AGAINST 125 M OFF, 200 M AHEAD (2026-12-05; tools/ship/takeSubShipMateHundred.mjs, five subs, seeds 2351001-2351128): NOT CREDITED -- -0.020,
  z -1.11 (the hider -1.26; the trained sub 0.20); sunk 467 against 481, the lead lost 3 against 4. Asked because the open-out mate's opening seldom acted.
  THE MATE THAT HOLDS THE OPEN STATION EVEN WHILE IT HUNTS (2026-12-05; tools/ship/takeSubShipMateHold.mjs, seeds 2361001-2361128, flown with the plain study;
  brain/shipHelm.mjs openWhen.hold): 100 m off, and 150 m off whatever it hears while the boat is within 300 m of the lead, still firing when the datum lies right.
  NOT CREDITED -- +0.033, z 1.72 (the co3 sub 1.24, the wary sub 1.09; the screen raider -0.45, no sub near the veto); sunk 505 against 483, the lead lost 3 against 2.
  - Read together (each on its own seeds, so a hint, not a finding): a plain 100 m off trails 125 m off (z -1.11), while both mates that open out from 100 m off
    lead it (z 1.69, 1.72) -- though the open-out mate's opening changed only 2 of 160 forecast games. Three readings, none credited; 125 m off stays. The next
    step, if any, is the hold flown again on new seeds, or the hold against the open-out mate, not another station.
  THE HOLDING MATE FLOWN AGAIN (2026-12-05; tools/ship/takeSubShipMateHoldAgain.mjs, seeds 2371001-2371128): NOT CREDITED -- -0.017, z -0.96 (no sub above 0;
  the trained sub -1.00); sunk 477 against 488, the lead lost 2 against 2. The first reading's z 1.72 did not hold up on new seeds.
  THE HOLDING MATE AGAINST THE OPEN-OUT MATE (2026-12-05; tools/ship/takeSubShipMateHoldVsOpen.mjs, seeds 2381001-2381128, flown with the one above): NOT
  CREDITED -- -0.025, z -2.04 (the hider -1.47, the trained sub -1.64); sunk 474 against 490. Holding adds nothing; if anything it costs.
  - Five readings of the hard mate's station since the open-out study, none credited, the one lead not repeated. 125 m off stays, and the station question
    looks spent: the hold and the opening are kept in brain/shipHelm.mjs as options, used by no game.
